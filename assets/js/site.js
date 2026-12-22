/* Site Social, v7. Mouvement et petites interactions.
   Aucune dépendance. Sans ce fichier, tout le contenu reste lisible.
   1. Notes de relecture : un interrupteur les affiche ou les masque sur tout le site.
   2. Menu : un seul point orange glisse d'un lien à l'autre.
   3. Surlignages et points : ils se déclenchent quand le lecteur arrive dessus.
   4. Livrable annoté : le défilement fait apparaître les notes une à une, reliées au texte par un trait.
   5. Pile de chemises : les niveaux s'empilent, les onglets restent visibles et cliquables.
   6. Fiche de contact : contrôle des champs, puis ouverture de la messagerie (ou envoi vers data-endpoint). */
(() => {
  const html = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const large = matchMedia('(min-width: 940px) and (min-height: 620px)');
  const sur = (cible, type, fn, opt) => cible.addEventListener(type, fn, opt);
  const tous = (sel, racine = document) => [...racine.querySelectorAll(sel)];

  /* 1. Notes de relecture */
  const bascule = document.querySelector('.bascule-notes');
  if (bascule) {
    let masquees = false;
    try { masquees = localStorage.getItem('social-notes') === 'masquees'; } catch (e) {}
    const appliquer = () => {
      html.classList.toggle('sans-notes', masquees);
      bascule.setAttribute('aria-pressed', String(!masquees));
    };
    appliquer();
    sur(bascule, 'click', () => {
      masquees = !masquees;
      try { localStorage.setItem('social-notes', masquees ? 'masquees' : 'affichees'); } catch (e) {}
      appliquer();
    });
  }

  /* 2. Le point du menu */
  const menu = document.querySelector('.menu');
  if (menu) {
    const point = document.createElement('span');
    point.className = 'menu-point';
    menu.appendChild(point);
    const courant = menu.querySelector('[aria-current="page"]');
    const viser = lien => {
      if (!lien) { point.style.opacity = 0; return; }
      const x = lien.offsetLeft + lien.offsetWidth / 2 - 4;
      const y = lien.offsetTop + lien.offsetHeight + 2 - (menu.offsetHeight - 8);
      point.style.transform = `translate(${x}px, ${y}px)`;
      point.style.opacity = 1;
    };
    tous('a', menu).forEach(a => {
      sur(a, 'mouseenter', () => viser(a));
      sur(a, 'focus', () => viser(a));
    });
    sur(menu, 'mouseleave', () => viser(courant));
    sur(menu, 'focusout', () => viser(courant));
    sur(window, 'resize', () => viser(courant));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => viser(courant));
    viser(courant);
  }

  /* 3. Surlignages et points, à l'arrivée dans l'écran */
  const aVoir = tous('.hl, .points');
  if ('IntersectionObserver' in window) {
    const veille = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vu'); veille.unobserve(e.target); }
    }), { threshold: .6, rootMargin: '0px 0px -8% 0px' });
    aVoir.forEach(el => veille.observe(el));
  } else aVoir.forEach(el => el.classList.add('vu'));
  tous('.points').forEach(p => tous('i.retenu', p).forEach((i, k) => i.style.setProperty('--k', k)));

  /* 4. Le livrable annoté */
  tous('.scene').forEach(scene => {
    const fixe = scene.querySelector('.scene-fixe');
    const svg = scene.querySelector('.traits');
    const notes = tous('.annotations li', scene);
    const temoins = tous('.avancee i', scene);
    const lettres = notes.map(n => n.dataset.note);
    const reperes = lettres.map(l => scene.querySelector(`.repere[data-note="${l}"]`));
    const traits = lettres.map(() => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('pathLength', '1');
      if (svg) svg.appendChild(p);
      return p;
    });
    let etape = -1;

    const tracer = () => {
      if (!svg || !scene.classList.contains('epinglee')) return;
      const base = fixe.getBoundingClientRect();
      lettres.forEach((l, k) => {
        const rects = reperes[k] ? reperes[k].getClientRects() : [];
        const pastille = notes[k].querySelector('.lettre');
        if (!rects.length || !pastille) return;
        const r = rects[rects.length - 1], c = pastille.getBoundingClientRect();
        const x1 = r.right - base.left + 4, y1 = r.top + r.height / 2 - base.top;
        const x2 = c.left - base.left - 3, y2 = c.top + c.height / 2 - base.top;
        const feuille = scene.querySelector('.document').getBoundingClientRect();
        const xm = feuille.right - base.left + (x2 - (feuille.right - base.left)) / 2;
        traits[k].setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)} H${xm.toFixed(1)} V${y2.toFixed(1)} H${x2.toFixed(1)}`);
      });
    };

    const avancer = () => {
      if (!scene.classList.contains('epinglee')) return;
      const r = scene.getBoundingClientRect();
      const course = r.height - innerHeight;
      const p = course > 0 ? Math.min(Math.max(-r.top / course, 0), 1) : 1;
      const n = p < .1 ? 0 : Math.min(lettres.length, 1 + Math.floor((p - .1) / (.82 / lettres.length)));
      if (n === etape) return;
      etape = n;
      lettres.forEach((l, k) => {
        const actif = k < n;
        notes[k].classList.toggle('actif', actif);
        if (reperes[k]) reperes[k].classList.toggle('actif', actif);
        traits[k].classList.toggle('actif', actif);
        if (temoins[k]) temoins[k].classList.toggle('actif', actif);
      });
    };

    const regler = () => {
      const epingler = large.matches && !calme;
      scene.classList.toggle('epinglee', epingler);
      etape = -1;
      if (epingler) { tracer(); avancer(); }
    };
    regler();
    sur(large, 'change', regler);
    sur(window, 'resize', () => { tracer(); });
    sur(window, 'scroll', avancer, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(tracer);
  });

  /* 5. La pile de chemises */
  tous('.pile-chemises').forEach(pile => {
    const chemises = tous('.chemise', pile);
    if (calme) { chemises[0] && chemises.forEach(c => c.classList.add('dessus')); return; }
    pile.classList.add('empilee');
    const hautsNaturels = () => {
      const ecart = parseFloat(getComputedStyle(pile).rowGap) || 0;
      let y = pile.getBoundingClientRect().top + scrollY;
      return chemises.map(c => { const h = y; y += c.offsetHeight + ecart; return h; });
    };
    const collage = () => parseFloat(getComputedStyle(chemises[0]).top) || 0;
    const suivre = () => {
      const hauts = hautsNaturels(), seuil = scrollY + collage() + 2;
      let dessus = 0;
      hauts.forEach((h, k) => { if (h <= seuil) dessus = k; });
      chemises.forEach((c, k) => c.classList.toggle('dessus', k === dessus));
    };
    chemises.forEach((c, k) => {
      const onglet = c.querySelector('.onglet');
      if (onglet) sur(onglet, 'click', () => {
        if (getComputedStyle(c).position !== 'sticky') { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        scrollTo({ top: hautsNaturels()[k] - collage(), behavior: 'smooth' });
      });
    });
    sur(window, 'scroll', suivre, { passive: true });
    sur(window, 'resize', suivre);
    suivre();
  });

  /* 6. La fiche de contact */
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
          retour.textContent = 'Votre message est parti. Nous vous répondons sous 48 heures.';
          fiche.reset();
        } catch (e) {
          retour.textContent = 'L\'envoi n\'a pas abouti. Écrivez-nous directement à ' + fiche.dataset.adresse + '.';
        }
        return;
      }
      location.href = 'mailto:' + fiche.dataset.adresse + '?subject=' + encodeURIComponent('Demande de diagnostic flash') + '&body=' + encodeURIComponent(corps);
      retour.textContent = 'Votre messagerie s\'ouvre avec le message prêt à partir. Si rien ne se passe, écrivez-nous à ' + fiche.dataset.adresse + '.';
    });
  });
})();
