#!/usr/bin/env python3
"""
Panneau « Nouveautés » du site Social : relève les annonces de sept éditeurs d'IA.

  python3 nouveautes/relever.py relever               lit les pages, écrit a-trier.json
  python3 nouveautes/relever.py publier choix.json    ajoute les annonces retenues à annonces.json
                          [--alerte-envoyee]          les pannes de ce relevé ont été signalées par mail

choix.json : [{"id": 3, "zone": "france", "titre": "…", "resume": "…"}], en français. « zone » vaut "france"
(utilisable au moins en France) ou "ailleurs" (États-Unis ou reste du monde, sans la France). La date, l'éditeur et le lien
viennent toujours du relevé, jamais du choix. Un choix vide ([]) est normal.

Fichiers : annonces.json (lu par le site), suivi.json (annonces déjà vues, pannes en cours),
a-trier.json (relevé du moment, non suivi par git). Sans module à installer.
"""
import html, json, re, ssl, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ICI = Path(__file__).resolve().parent
ANNONCES, SUIVI, TRI = ICI / "annonces.json", ICI / "suivi.json", ICI / "a-trier.json"
PARIS = ZoneInfo("Europe/Paris")
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/140.0 Safari/537.36")
JOURS_MAX = 10        # une annonce jamais vue mais plus vieille n'est pas une nouveauté
JOURS_PREMIER = 30    # premier relevé, sans suivi.json
TEXTE_MAX = 3000      # les pays concernés sont souvent donnés à la fin du texte
ZONES = ("france", "ailleurs")
GARDEES = 400         # annonces conservées dans annonces.json

PAGES = {
    "Claude": "https://claude.com/changelog",
    "ChatGPT": "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    "Gemini": "https://gemini.google/fr/release-notes/",
    "Mistral": "https://docs.mistral.ai/resources/release-notes",
    "DeepSeek": "https://api-docs.deepseek.com/updates",
    "Kimi": "https://www.kimi.com/en/blog/",
    "GLM": "https://docs.z.ai/release-notes/new-released",
}
MOIS = {m: i for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split(), 1)}

TLS = ssl.create_default_context()
if Path("/etc/ssl/cert.pem").is_file():
    TLS.load_verify_locations(cafile="/etc/ssl/cert.pem")


def lire(url, essais=3):
    for n in range(essais):
        try:
            r = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en,fr;q=0.8"})
            with urllib.request.urlopen(r, timeout=30, context=TLS) as f:
                return f.read().decode("utf-8", "replace")
        except Exception:
            if n == essais - 1:
                raise
            time.sleep(4 * (n + 1))


def texte(h):
    h = re.sub(r"(?s)<(script|style|svg)\b.*?</\1>", " ", h)
    h = re.sub(r"<(br|/p|/li|/h\d)[^>]*>", "\n", h)
    h = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return re.sub(r"\s*\n\s*", "\n", re.sub(r"[ \t\u00a0\u200b]+", " ", h)).strip()


def date_en(s):
    m = re.match(r"\s*([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})", s)
    return date(int(m[3]), MOIS[m[1].lower()], int(m[2])) if m and m[1].lower() in MOIS else None


# Chaque lecteur rend des (date, titre, lien, texte).
def claude():
    liens = set()
    for bloc in re.split(r'(?=<[a-z]+ [^>]*data-post="")', lire(PAGES["Claude"]))[1:]:
        d = re.search(r"postDate[^>]*>([^<]+)<", bloc)
        t = re.search(r'<h2[^>]*>\s*<a href="(/changelog/[^"]+)"[^>]*>(.*?)</a>', bloc, re.S)
        if d and t:
            r = re.search(r'__summary">(.*?)</div>', bloc, re.S)
            liens.add("https://claude.com" + t[1])
            yield date_en(d[1]), texte(t[2]), "https://claude.com" + t[1], texte(r[1]) if r else ""
    for item in re.findall(r"(?s)<item>(.*?)</item>", lire(PAGES["Claude"] + "/rss.xml")):
        t, u, d = (re.search(rf"(?s)<{b}>(.*?)</{b}>", item) for b in ("title", "link", "pubDate"))
        if t and u and d and u[1].strip() not in liens:
            yield parsedate_to_datetime(d[1]).astimezone(PARIS).date(), texte(html.unescape(t[1])), u[1].strip(), ""


def chatgpt():
    h = lire(PAGES["ChatGPT"])
    i, jour = h.find("article-content"), None
    morceaux = re.split(r"(?s)(<h[12][^>]*>.*?</h[12]>)", h[i:] if i >= 0 else "")
    for titre, corps in zip(morceaux[1::2], morceaux[2::2]):
        t = texte(titre)
        if date_en(t):
            jour = date_en(t)
        elif jour and titre.startswith("<h2") and t:
            yield jour, t, PAGES["ChatGPT"], texte(corps)


def gemini():
    for bloc in re.split(r'(?=<h2 class="_releaseNoteCardTitle)', lire(PAGES["Gemini"]))[1:]:
        d = re.search(r">\s*(\d{4})\.(\d{2})\.(\d{2})\s*<", bloc)
        for f in re.split(r'(?=<h3 class="_featureTitle)', bloc)[1:] if d else []:
            t, _, corps = f.partition("</h3>")
            yield date(int(d[1]), int(d[2]), int(d[3])), texte(t), PAGES["Gemini"], texte(corps)


def mistral():
    motif = (r'href="(/resources/release-notes/[^"#?]+)"(?:(?!href=).)*?'
             r"</svg>([A-Z][a-z]+ \d{1,2}, \d{4})</p>"
             r'(?:(?!href=).)*?<p class="text-body-large">(.*?)</p>')
    for lien, d, t in re.findall(motif, lire(PAGES["Mistral"]), re.S):
        yield date_en(d), texte(t), "https://docs.mistral.ai" + lien, ""


def deepseek():
    for bloc in re.split(r"(?m)^## Date: *(?=\d{4}-)", lire(PAGES["DeepSeek"] + ".md"))[1:]:
        jour = date.fromisoformat(bloc[:10])
        for partie in re.split(r"(?m)^### ", bloc)[1:]:
            t, _, corps = partie.partition("\n")
            yield jour, t.strip(), f"{PAGES['DeepSeek']}#date-{jour}", corps.strip()


def kimi():
    motif = (r'<a href="(/en/blog/[^"]+)" aria-label="([^"]+)"(?:(?!<a href).)*?'
             r'class="card-date[^>]*>\s*(\d{4})[-/](\d{2})[-/](\d{2})')
    for lien, t, a, m, j in re.findall(motif, lire(PAGES["Kimi"]), re.S):
        yield date(int(a), int(m), int(j)), html.unescape(t), "https://www.kimi.com" + lien, ""


def glm():
    morceaux = re.split(r"(?m)^\*\*(\d{4}-\d{2}-\d{2})\*\*\s*$", lire(PAGES["GLM"] + ".md"))
    for jour, corps in zip(morceaux[1::2], morceaux[2::2]):
        t, _, suite = corps.strip().partition("\n")
        yield date.fromisoformat(jour), t.strip(), f"{PAGES['GLM']}#{jour}", suite.strip()


LECTEURS = {"Claude": claude, "ChatGPT": chatgpt, "Gemini": gemini, "Mistral": mistral,
            "DeepSeek": deepseek, "Kimi": kimi, "GLM": glm}


def detail(url, titre):
    """Corps de la fiche, quand la liste ne donne qu'un titre."""
    try:
        h = lire(url, 2)
    except Exception:
        return ""
    m = re.search(r"(?s)<main\b.*?</main>", h) or re.search(r"(?s)<article\b.*?</article>", h)
    t = re.split(r"\n\s*Earlier updates\s*\n", texte(m[0] if m else h))[0]
    i = t.rfind(titre)
    return t[i if i >= 0 and len(t) - i > 200 else 0:]


def ouvrir(chemin, defaut):
    return json.loads(chemin.read_text("utf-8")) if chemin.exists() else defaut


def ecrire(chemin, contenu):
    chemin.write_text(json.dumps(contenu, ensure_ascii=False, indent=1) + "\n", "utf-8")


def lecture(nom):
    try:
        entrees = [x for x in LECTEURS[nom]() if x[0] and x[1]]
        return entrees, None if entrees else "page lue, mais aucune annonce reconnue : sa mise en page a dû changer"
    except Exception as ex:
        return [], f"page illisible ({type(ex).__name__} : {str(ex)[:150]})"


def relever():
    suivi = ouvrir(SUIVI, None)
    vues = set(suivi["vues"]) if suivi else set()
    pannes = suivi["pannes"] if suivi else {}
    maintenant = datetime.now(PARIS)
    seuil = maintenant.date() - timedelta(days=JOURS_MAX if suivi else JOURS_PREMIER)
    a_trier, cles, encours, bilan = [], [], {}, {}
    with ThreadPoolExecutor(7) as pool:
        for nom, (entrees, erreur) in zip(PAGES, pool.map(lecture, PAGES)):
            if erreur:
                avant = pannes.get(nom, {})
                encours[nom] = {"depuis": avant.get("depuis", maintenant.isoformat(timespec="minutes")),
                                "motif": erreur, "signalee": avant.get("signalee", False)}
                continue
            bilan[nom] = {"lues": len(entrees), "derniere": max(x[0] for x in entrees).isoformat()}
            for d, titre, lien, corps in entrees:
                cle = f"{nom}|{d}|{titre}"
                if cle in cles:
                    continue
                cles.append(cle)
                if d >= seuil and cle not in vues:
                    a_trier.append({"date": d.isoformat(), "editeur": nom, "titre": titre, "lien": lien, "texte": corps})
        courts = [x for x in a_trier if len(x["texte"]) < 300 and x["editeur"] in ("Claude", "Mistral", "Kimi")]
        for x, plus in zip(courts, pool.map(lambda x: detail(x["lien"], x["titre"]), courts)):
            x["texte"] = (x["texte"] + "\n" + plus).strip()
    a_trier.sort(key=lambda x: x["date"], reverse=True)
    for n, x in enumerate(a_trier, 1):
        x["texte"] = x["texte"][:TEXTE_MAX]
        a_trier[n - 1] = {"id": n, **x}
    ecrire(TRI, {"releve_le": maintenant.isoformat(timespec="minutes"), "a_trier": a_trier, "cles": cles, "pannes": encours})
    print(json.dumps({
        "a_trier": len(a_trier), "bilan": bilan,
        "pannes_a_signaler": {n: {**p, "page": PAGES[n]} for n, p in encours.items() if not p["signalee"]},
        "pannes_deja_signalees": [n for n, p in encours.items() if p["signalee"]],
        "retablies": [n for n in pannes if n not in encours]}, ensure_ascii=False, indent=1))


def publier(chemin, alerte):
    tri = json.loads(TRI.read_text("utf-8"))
    par_id = {x["id"]: x for x in tri["a_trier"]}
    donnees = ouvrir(ANNONCES, {"annonces": []})
    deja = {(x["editeur"], x["date"], x["titre"]) for x in donnees["annonces"]}
    fautes, neuves = [], []
    for c in json.loads(Path(chemin).read_text("utf-8")):
        titre, resume = str(c.get("titre", "")).strip(), str(c.get("resume", "")).strip()
        if c.get("id") not in par_id:
            fautes.append(f"id inconnu : {c.get('id')}")
        elif c.get("zone") not in ZONES:
            fautes.append(f"id {c['id']} : zone à préciser, \"france\" ou \"ailleurs\" (voir CONSIGNES.md)")
        elif not 5 <= len(titre) <= 90 or not 30 <= len(resume) <= 260 or not resume.endswith("."):
            fautes.append(f"id {c['id']} : titre de 5 à 90 signes, résumé de 30 à 260 signes fini par un point")
        elif re.search(r"[<>—–]|https?:|www\.", titre + resume):
            fautes.append(f"id {c['id']} : ni balise, ni lien, ni tiret long")
        else:
            x = par_id[c["id"]]
            if (x["editeur"], x["date"], titre) not in deja:
                neuves.append({"date": x["date"], "editeur": x["editeur"], "zone": c["zone"],
                               "titre": titre, "resume": resume, "lien": x["lien"]})
    if fautes:
        sys.exit("Rien n'est publié :\n" + "\n".join(fautes))
    toutes = sorted(neuves + donnees["annonces"], key=lambda x: x["date"], reverse=True)[:GARDEES]
    ecrire(ANNONCES, {"maj": tri["releve_le"], "annonces": toutes})
    vues = ouvrir(SUIVI, {"vues": []})["vues"]
    if alerte:
        for p in tri["pannes"].values():
            p["signalee"] = True
    ecrire(SUIVI, {"pannes": tri["pannes"], "vues": sorted(set(vues) | set(tri["cles"]))})
    print(json.dumps({"publiees": len(neuves), "total": len(toutes)}))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["relever"]:
        relever()
    elif len(a) >= 2 and a[0] == "publier":
        publier(a[1], "--alerte-envoyee" in a[2:])
    else:
        sys.exit(__doc__)
