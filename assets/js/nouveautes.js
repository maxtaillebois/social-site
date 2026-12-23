/* Site Social. Le panneau « Nouveautés » : les annonces des éditeurs d'IA, rangées par jour.
   Il s'ouvre sur les annonces du jour ou, s'il n'y en a pas, sur le dernier jour qui en compte ;
   « Charger plus » remonte les jours précédents.
   Un petit drapeau dit où l'annonce s'applique (« zone » : france ou ailleurs).
   En bas, la scène « rotative » de bonshommes.js : ce script crée sa toile, il doit donc être chargé avant.
   Les données viennent de nouveautes/annonces.json, mis à jour matin et soir par une tâche planifiée. */
(() => {
  const bouton = document.querySelector('.ouvre-nouveautes');
  if (!bouton || !window.HTMLDialogElement) return;
  const PAR_PAGE = 5;   // « Charger plus » ajoute des jours entiers, jusqu'à atteindre au moins ce nombre d'annonces
  const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte) e.textContent = texte; return e; };
  const jourDe = d => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(d);
  const enLettres = iso => new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')).replace(/ 1 /, ' 1er ');

  const ZONES = { france: 'Disponible en France', ailleurs: 'États-Unis ou reste du monde, pas encore en France' };
  const drapeau = zone => { const d = el('span', `drapeau drapeau-${zone}`); d.setAttribute('aria-hidden', 'true'); return d; };

  const panneau = el('dialog', 'nouveautes clair');
  panneau.id = 'nouveautes';
  panneau.setAttribute('aria-labelledby', 'nouveautes-titre');
  const haut = el('div', 'nouveautes-haut'), titre = el('h2', '', 'Nouveautés'), fermer = el('button', 'nouveautes-fermer', 'Fermer');
  titre.id = 'nouveautes-titre'; fermer.type = 'button';
  haut.append(titre, fermer);
  const corps = el('div', 'nouveautes-corps');
  corps.tabIndex = -1;
  const chapo = el('p', 'nouveautes-chapo', 'Nous suivons chaque jour les annonces des principaux modèles d’IA.');
  const legende = el('ul', 'nouveautes-legende');
  Object.entries(ZONES).forEach(([zone, sens]) => { const li = el('li'); li.append(drapeau(zone), sens); legende.append(li); });
  const liste = el('div'), plus = el('button', 'bouton nouveautes-plus', 'Charger plus'), note = el('p', 'petit nouveautes-note');
  plus.type = 'button'; plus.hidden = true;
  const scene = el('div', 'perche milieu nouveautes-scene'), toile = el('canvas', 'scene-pixels');
  toile.dataset.scene = 'rotative'; toile.dataset.large = ''; toile.width = 200; toile.height = 111;
  toile.setAttribute('role', 'img');
  toile.setAttribute('aria-label', 'Maxime tourne la manivelle d’une rotative. Un journal en sort, Adrien le brandit puis le range dans sa besace.');
  scene.append(toile);
  corps.append(chapo, legende, liste, plus, note, scene);
  panneau.append(haut, corps);
  document.body.append(panneau);

  let reste = [];
  const jour = (iso, annonces, aujourdhui) => {
    const s = el('section', 'nouveautes-jour');
    const date = enLettres(iso);
    s.append(el('h3', '', iso === aujourdhui ? `Aujourd’hui, ${date}` : date[0].toUpperCase() + date.slice(1)));
    const ul = el('ul');
    annonces.forEach(a => {
      const li = el('li'), t = el('p', 'nouveautes-nom');
      const tete = el('div', 'nouveautes-tete');
      tete.append(el('p', 'nouveautes-editeur', a.editeur));
      if (Object.hasOwn(ZONES, a.zone)) {
        const d = drapeau(a.zone);
        d.title = ZONES[a.zone];
        tete.append(d, el('span', 'sr', ZONES[a.zone]));
      }
      li.append(tete);
      if (/^https:\/\//.test(a.lien)) {
        const l = el('a', '', a.titre);
        l.href = a.lien; l.target = '_blank'; l.rel = 'noopener';
        l.append(el('span', 'sr', ' (annonce officielle, nouvel onglet)'));
        t.append(l);
      } else t.textContent = a.titre;
      li.append(t, el('p', '', a.resume));
      ul.append(li);
    });
    s.append(ul);
    return s;
  };
  const suivants = () => {
    let n = 0, premier = null;
    while (reste.length && n < PAR_PAGE) {
      const [iso, annonces] = reste.shift(), s = jour(iso, annonces);
      liste.append(s); n += annonces.length; premier = premier || s;
    }
    plus.hidden = !reste.length;
    return premier;
  };
  const remplir = async () => {
    note.textContent = '';
    try {
      const rep = await fetch('nouveautes/annonces.json', { cache: 'no-cache' });
      if (!rep.ok) throw new Error(rep.status);
      const { maj, annonces } = await rep.json(), aujourdhui = jourDe(new Date()), jours = new Map();
      annonces.forEach(a => jours.set(a.date, [...(jours.get(a.date) || []), a]));
      const duJour = [...jours].filter(([j]) => j >= aujourdhui).flatMap(([, l]) => l);
      reste = [...jours].filter(([j]) => j < aujourdhui).sort((a, b) => (a[0] < b[0] ? 1 : -1));
      if (duJour.length) liste.replaceChildren(jour(aujourdhui, duJour, aujourdhui));
      else liste.replaceChildren(...reste.splice(0, 1).map(([iso, l]) => jour(iso, l)));   // rien aujourd'hui : le dernier jour avec annonces
      plus.hidden = !reste.length;
      toile.dispatchEvent(new CustomEvent('titres', { detail: [...new Set([...liste.querySelectorAll('.nouveautes-editeur')].map(x => x.textContent))] }));
      const quand = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(maj));
      note.textContent = `Dernier relevé : ${quand}. Les résumés sont rédigés par une IA à partir des annonces officielles.`;
    } catch (e) {
      plus.hidden = true;
      toile.dispatchEvent(new CustomEvent('titres', { detail: [] }));   // la une affiche alors « Social »
      liste.replaceChildren(el('p', '', 'Les nouveautés ne se chargent pas. Réessayez dans un instant.'));
    }
  };

  bouton.setAttribute('aria-haspopup', 'dialog');
  bouton.addEventListener('click', () => { corps.scrollTop = 0; remplir(); panneau.showModal(); document.documentElement.classList.add('fige'); });
  fermer.addEventListener('click', () => panneau.close());
  panneau.addEventListener('click', e => { if (e.target === panneau) panneau.close(); });   // clic sur le voile
  panneau.addEventListener('close', () => document.documentElement.classList.remove('fige'));
  plus.addEventListener('click', () => {
    const s = suivants();
    toile.dispatchEvent(new Event('etape'));
    if (s) { const h = s.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
})();
