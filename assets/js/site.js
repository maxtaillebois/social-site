/* Site Social. Petites interactions, sans dépendance. Sans ce fichier, tout le contenu reste lisible.
   1. Menu : un point orange glisse d'un lien à l'autre.
   2. Fiche de contact : contrôle des champs, puis ouverture de la messagerie (ou envoi vers data-endpoint).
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
    const viser = lien => {
      if (!lien) { point.style.opacity = 0; return; }
      point.style.transform = `translate(${lien.offsetLeft + lien.offsetWidth / 2 - 4}px, ${lien.offsetTop + lien.offsetHeight + 2 - (menu.offsetHeight - 8)}px)`;
      point.style.opacity = 1;
    };
    tous('a', menu).forEach(a => { sur(a, 'mouseenter', () => viser(a)); sur(a, 'focus', () => viser(a)); });
    sur(menu, 'mouseleave', () => viser(courant));
    sur(menu, 'focusout', () => viser(courant));
    sur(window, 'resize', () => viser(courant));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => viser(courant));
    viser(courant);
  }

  /* 2. La fiche de contact */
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
      const corps = [
        'Nom : ' + (d.get('nom') || ''), 'Organisation : ' + (d.get('organisation') || ''),
        'E-mail : ' + (d.get('email') || ''), 'Téléphone : ' + (d.get('telephone') || ''),
        'Type d\'organisation : ' + (d.get('type') || ''), '', d.get('question') || ''
      ].join('\n');
      const point = fiche.dataset.endpoint;
      if (point) {
        try {
          const rep = await fetch(point, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
          if (!rep.ok) throw new Error(rep.status);
          retour.textContent = 'Votre message est parti. Nous vous répondons vite.';
          fiche.reset();
        } catch (e) {
          retour.textContent = 'L\'envoi n\'a pas abouti. Écrivez-nous directement à ' + fiche.dataset.adresse + '.';
        }
        return;
      }
      location.href = 'mailto:' + fiche.dataset.adresse + '?subject=' + encodeURIComponent('Parlons-nous') + '&body=' + encodeURIComponent(corps);
      retour.textContent = 'Votre messagerie s\'ouvre avec le message prêt à partir. Si rien ne se passe, écrivez-nous à ' + fiche.dataset.adresse + '.';
    });
  });
})();
