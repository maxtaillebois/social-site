/* Site Social. Petites interactions, sans dépendance. Sans ce fichier, tout le contenu reste lisible.
   1. Menu : un point orange glisse d'un lien à l'autre.
   2. Accompagnement : quatre volets numérotés, un seul ouvert ; le numéro suivant s'avance pour inviter à continuer.
   3. Fiche de contact : contrôle des champs, puis ouverture de la messagerie (ou envoi vers data-endpoint).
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

  /* 2. Les volets numérotés */
  tous('.volets').forEach(bloc => {
    const volets = [...bloc.children];
    const rail = document.querySelector('[data-scene="draisine"]');
    const calme = () => document.documentElement.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, rappels = 0, minuteur;
    /* L'invitation revient trois fois au plus, tant que le lecteur n'a rien touché */
    const inviter = delai => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => {
        if (!visible || calme() || rappels >= 3) return;
        rappels++;
        bloc.classList.add('invite');
        setTimeout(() => bloc.classList.remove('invite'), 700);
        inviter(4500);
      }, delai);
    };
    const ouvrir = (n, choisi) => {
      volets.forEach((v, i) => { v.classList.toggle('ouvert', i === n); v.querySelector('.ouvrir').setAttribute('aria-expanded', String(i === n)); });
      if (!choisi) return;
      rappels = 3; clearTimeout(minuteur); bloc.classList.remove('invite');
      if (rail) rail.dispatchEvent(new CustomEvent('etape', { detail: n + 1 }));
      /* Sur téléphone, le volet du dessus se referme : on ramène le nouveau en haut de l'écran s'il en est sorti */
      setTimeout(() => { const y = volets[n].getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 12, behavior: calme() ? 'auto' : 'smooth' }); }, 600);
    };
    volets.forEach((v, i) => {
      sur(v.querySelector('.ouvrir'), 'click', () => ouvrir(i, true));
      const suivant = v.querySelector('.suivant');
      if (suivant) sur(suivant, 'click', () => { ouvrir(i + 1, true); volets[i + 1].querySelector('.ouvrir').focus({ preventScroll: true }); });
    });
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
