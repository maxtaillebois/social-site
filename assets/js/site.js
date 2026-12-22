/* Site Social. Petites interactions, sans dépendance. Sans ce fichier, tout le contenu reste lisible.
   1. Menu : un point orange saute d'un lien à l'autre et devient le point du « i » ou du « j », sinon il se pose sous le mot.
   2. Accueil et Accompagnement : des volets numérotés, un seul ouvert ; le numéro suivant s'avance pour inviter à continuer.
   3. Fiche de contact : contrôle des champs, puis envoi vers data-endpoint.
   Les bonshommes en pixels sont dans bonshommes.js. */
(() => {
  const sur = (cible, type, fn, opt) => cible.addEventListener(type, fn, opt);
  const tous = (sel, racine = document) => [...racine.querySelectorAll(sel)];

  /* Sécurité : si le navigateur n'a pas joué l'ouverture de l'accueil, le titre s'affiche quand même */
  setTimeout(() => document.getAnimations && document.getAnimations().forEach(a => { if (a.animationName && !a.currentTime) a.finish(); }), 3000);

  /* 1. Le point du menu */
  const menu = document.querySelector('.menu');
  if (menu) {
    const point = document.createElement('span');
    point.className = 'menu-point';
    menu.appendChild(point);
    const courant = menu.querySelector('[aria-current="page"]');
    const immobile = () => document.documentElement.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* La lettre qui prête son point : le dernier « i » du mot, sinon son « j » */
    const lettres = new Map();
    tous('a', menu).forEach(a => {
      const mot = a.textContent, n = mot.lastIndexOf('i') + 1 || mot.lastIndexOf('j') + 1;
      if (!n) return;
      const l = document.createElement('span');
      l.className = 'lettre';
      l.textContent = mot[n - 1];
      a.setAttribute('aria-label', mot);
      a.replaceChildren(mot.slice(0, n - 1), l, mot.slice(n));
      lettres.set(a, l);
    });
    const crayon = document.createElement('canvas').getContext('2d');
    const place = lien => {
      const m = menu.getBoundingClientRect(), r = lien.getBoundingClientRect(), l = lettres.get(lien);
      if (!l) return [r.left + r.width / 2 - m.left - 4, r.bottom - m.top - 2];
      const c = getComputedStyle(l), b = l.getBoundingClientRect();
      crayon.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      const x = crayon.measureText('x'), h = x.fontBoundingBoxAscent + x.fontBoundingBoxDescent;
      const haut = (b.height - h) / 2 + x.fontBoundingBoxAscent - x.actualBoundingBoxAscent; /* haut du fût, sans le point */
      l.style.setProperty('--coupe', `${haut - 1}px`);
      const axe = l.textContent === 'j' ? .56 : .5;
      return [b.left + b.width * axe - m.left - 4, b.top + haut - m.top - 11.5];
    };
    let vise = null;
    const viser = (lien, saut = true) => {
      if (saut && lien === vise) return;
      lettres.forEach((l, a) => l.classList.toggle('sans-point', a === lien));
      const visible = vise !== null;
      vise = lien;
      if (!lien) { point.style.opacity = 0; return; }
      const m = menu.getBoundingClientRect(), d = point.getBoundingClientRect(), [x, y] = place(lien);
      point.getAnimations().forEach(a => a.effect.getKeyframes && a.id === 'saut' && a.cancel());
      point.style.transform = `translate(${x}px, ${y}px)`;
      point.style.opacity = 1;
      if (saut && visible && !immobile()) {
        point.animate([
          { transform: `translate(${d.left - m.left}px, ${d.top - m.top}px)`, translate: '0 0' },
          { translate: '0 -9px', offset: .5 },
          { transform: `translate(${x}px, ${y}px)`, translate: '0 0' }
        ], { duration: 420, easing: 'cubic-bezier(.4, 0, .2, 1)', id: 'saut' });
      }
    };
    tous('a', menu).forEach(a => { sur(a, 'mouseenter', () => viser(a)); sur(a, 'focus', () => viser(a)); });
    sur(menu, 'mouseleave', () => viser(courant));
    sur(menu, 'focusout', () => viser(courant));
    sur(window, 'resize', () => viser(courant, false));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => viser(courant, false));
    viser(courant, false);
  }

  /* 2. Les volets numérotés */
  tous('.volets').forEach(bloc => {
    const volets = [...bloc.children];
    const scene = bloc.closest('section').querySelector('canvas.scene-pixels');   // les bonshommes réagissent au volet ouvert
    const calme = () => document.documentElement.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, rappels = 0, courant = 0, minuteur;
    /* L'invitation : trois fois au plus à l'arrivée, deux fois après chaque changement d'étape, jamais sur la dernière */
    const inviter = delai => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => {
        if (!visible || calme() || rappels >= 3 || courant === volets.length - 1) return;
        rappels++;
        bloc.classList.add('invite');
        setTimeout(() => bloc.classList.remove('invite'), 700);
        inviter(4500);
      }, delai);
    };
    const ouvrir = (n, choisi) => {
      courant = n;
      volets.forEach((v, i) => { v.classList.toggle('ouvert', i === n); v.querySelector('.ouvrir').setAttribute('aria-expanded', String(i === n)); });
      if (!choisi) return;
      rappels = 1; bloc.classList.remove('invite'); inviter(6000);
      if (scene) scene.dispatchEvent(new CustomEvent('etape', { detail: n + 1 }));
      /* Sur téléphone, le volet du dessus se referme : on ramène le nouveau en haut de l'écran s'il en est sorti */
      setTimeout(() => { const y = volets[n].getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 12, behavior: calme() ? 'auto' : 'smooth' }); }, 600);
    };
    volets.forEach((v, i) => sur(v.querySelector('.ouvrir'), 'click', () => ouvrir(i, true)));
    ouvrir(0);
    new IntersectionObserver(l => { visible = l[l.length - 1].isIntersecting; if (visible) inviter(1800); else clearTimeout(minuteur); }, { threshold: .35 }).observe(bloc);
  });

  /* 3. La fiche de contact */
  tous('form.fiche').forEach(fiche => {
    const retour = fiche.querySelector('.retour-fiche');
    sur(fiche, 'submit', async ev => {
      ev.preventDefault();
      let premier = null;
      tous('[required]', fiche).forEach(champ => {
        const vide = !champ.value.trim();
        const faux = !vide && champ.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(champ.value.trim());
        const zone = document.getElementById(champ.id + '-erreur');
        champ.setAttribute('aria-invalid', String(vide || faux));
        if (zone) zone.textContent = vide ? 'Ce champ est nécessaire pour vous répondre.' : faux ? 'Cette adresse semble incomplète, par exemple nom@organisation.fr.' : '';
        if ((vide || faux) && !premier) premier = champ;
      });
      if (premier) { premier.focus(); return; }
      const d = new FormData(fiche);
      const point = fiche.dataset.endpoint;
      if (point) {
        try {
          const rep = await fetch(point, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
          if (!rep.ok) throw new Error(rep.status);
          retour.textContent = 'Votre message est parti. Nous vous répondons vite.';
          fiche.reset();
        } catch (e) {
          retour.textContent = 'L\'envoi n\'a pas abouti. Votre texte est toujours là : réessayez dans un instant.';
        }
        return;
      }
      /* Tant que data-endpoint est vide, rien ne part : le visiteur doit le savoir */
      retour.textContent = 'Ce formulaire n\'est pas encore en service : votre message n\'est pas parti.';
    });
  });
})();
