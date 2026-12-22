/* Les bonshommes de Social : Maxime et Adrien en pixels, dessinés par le code, sans image ni dépendance.
   Usage : <canvas class="scene-pixels" data-scene="rouages" role="img" aria-label="…"></canvas>
   - Chaque scène est une fonction de SCENES. Elle reçoit l'état : t (secondes), p (avancée dans l'écran, 0 à 1),
     r (chemin parcouru au défilement, adouci), n (étape), mot (texte composé à l'imprimerie).
   - Ajouter un personnage : une tête dans TETES, des couleurs dans TEINTES (Guillaume viendra ici).
   - Animations coupées (interrupteur du menu ou préférence du système) : une seule image fixe est dessinée. */
(() => {
  const H = 111, SOL = 110, LMAX = 1600;           // hauteur d'une scène et sol, en pixels de dessin
  let L = 200;                                     // largeur de la scène en cours (data-large : toute la largeur de la page)
  const NOIR = '#16262b', CANARD = '#0f4f5c', CANARD2 = '#2b7482', CLAIR = '#cfe0e3', ORANGE = '#eaa23a', OR2 = '#c27c1c',
        BLANC = '#ffffff', GRIS = '#b2b2b2', GRIS2 = '#7f8a8d', BOIS = '#a9713f', BOIS2 = '#7d4f2a', BOIS3 = '#c98f57', PAPIER = '#f6f3ea';

  const TETES = {
    max: [
      '.....h..hh.h........', '...hhHhhhHhhHh......', '..hHHhhHHHhhhHHh....', '.hHHHhHHHHHhHHHHh...', '.HHHHHHHHHHHHHHHHh..',
      '.dHHHHdHLLLHLLHHHH..', '.dHHHdLLLLLLLLLLHd..', '.dHHdSLLLLLLLLLLLd..', '.dHHdSLLLLLLLLLLLL..', '.dHdSSSnnnSLLLnnnL..',
      '.sSdSSSSSSSLLLSSSL..', 'sSLsSSSWESSSLLWESL..', 'sSLsSSSWESSSLLWESS..', 'sSsBSSSSSSSSLLLSSS..', '.sSBbSppSSSSLLLpSS..',
      '..sBbbSSSSSsssSSSb..', '...BbbbrrrrrrrrrrB..', '...BbbrrrrrrrrrrrB..', '...BBbbrrWWWWWrrbB..', '...BBbbbrrmmmrrbb...',
      '....BBbbbrrrrrbbb...', '....BBbbbbrrrbbb....', '.....BBbbbbbbbb.....', '.......BBBbbb.......'],
    adr: [
      '....................', '.......hhhhhh.......', '.....hhHHhhHHhh.....', '....hHHHhhHHHHHh....', '...hHHHHHHHHHHHHh...',
      '..hHHHHHHHddHHHHd...', '..dHHHHdSLLLLLHHd...', '..dHHHdSLLLLLLLLd...', '..ddHHdSLLLLLLLLL...', '..ddHdSSnnnnSLnnnn..',
      '..sSdSSSSSSSLLSSSS..', '.sSLsSSSWESSLLWESS..', '.sSLsSSSWESSLLWESS..', '.sSsBSSSSSSSLLLSSS..', '..sSBSSpSSSSLLLSSS..',
      '...sBbSSSSSsssSSSb..', '....BbbSBbbbbbbBSb..', '....BbbbbSSSSSSbbb..', '....BbbbSSmmmmSbb...', '.....BbbbSSSSSSbb...',
      '.....BbbbbbBBbbb....', '......BBbbbbbbb.....', '........BBbbb.......', '....................'],
    ced: [
      '....................', '.......hhhhhh.......', '.....hhHHhhHHhh.....', '....hHHHhhHHHHHh....', '...hHHHHHHHHHHHHh...', '..hHHHHHHHddHHHHd...', '..dHHHHdSLLLLLHHd...', '..dHHHdSLLLLLLLLd...', '..ddHHdSLLLLLLLLL...', '..ddHdSSnnnnSLnnnn..', '..sSdSSSSSSSLLSSSS..', '.sSLsSSSWESSLLWESS..', '.sSLsSSSWESSLLWESS..', '.sSsSSSSSSSSLLLSSS..', '..sSSSSpSSSSLLLSSp..', '...sSSSSSSsssSSSS...', '....SSSSSSSSSSSSS...', '....SSSmWWWWWmSS....', '....sSSSmWWWmSSS....', '.....sSSSSSSSSS.....', '.....ssSSSSSSSs.....', '......sssSSSss......', '........sss.........', '....................']
  };
  const PEAU = { S: '#efb594', L: '#fbcfb2', s: '#d18e6e', p: '#ee9f86', W: '#ffffff', m: '#a34a42' };
  const TEINTES = {
    max: { ...PEAU, H: '#b07f4e', h: '#d6a870', d: '#85592f', n: '#96622f', E: '#3f6d8f', b: '#bb5420', B: '#8d3a12', r: '#dc7634',
           haut: '#cdd1d4', haut2: '#a3a9ae', haut3: '#e4e7e8', bas: '#33436b', bas2: '#232f4e', signe: '#2456b8' },
    adr: { ...PEAU, S: '#e9ab87', L: '#f6c6a6', H: '#6b4327', h: '#8f6038', d: '#472a17', n: '#3d2415', E: '#3a6485', b: '#5a3b28', B: '#3b2417', r: '#6b4327',
           haut: '#1f5c3b', haut2: '#143f28', haut3: '#2f7a50', bas: '#33436b', bas2: '#232f4e', signe: '#2f9e55' },
    ced: { ...PEAU, S: '#d99b74', L: '#ebb891', s: '#b87a56', p: '#d08a68', H: '#2b2220', h: '#4a3d38', d: '#1a1413', n: '#2b2220', E: '#2b1c14',
           haut: '#2a3145', haut2: '#1b2030', haut3: '#434c66', bas: '#2a3145', bas2: '#1b2030' }
  };

  /* ---------- outils de dessin ---------- */
  const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };
  const R = Math.round, borne = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), doux = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  const couche = toile(LMAX, H), ombre = toile(LMAX, H), masse = toile(LMAX, H);
  const c = couche.getContext('2d'), o = ombre.getContext('2d'), m = masse.getContext('2d');
  let fils = GRIS2;                                 // teinte des rails et des fils, plus claire sur le fond bleu
  let g;                                            // contexte de la scène en cours
  const pt = (x, y, l, h, teinte) => { c.fillStyle = teinte; c.fillRect(R(x), R(y), l, h); };
  const ligne = (x0, y0, x1, y1, e, teinte) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), d = e / 2;
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n - d + .5, y0 + (y1 - y0) * i / n - d + .5, e, e, teinte);
  };
  const disque = (x, y, r, teinte) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - j * j)); if (w >= 0) pt(R(x) - w, R(y) + j, 2 * w + 1, 1, teinte); } };
  const cercle = (x, y, r, teinte) => { for (let a = 0; a < 6.283; a += .5 / r) pt(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, teinte); };
  /* tout ce qui est dessiné dans fn reçoit un contour sombre d'un pixel */
  const objet = (fn, bord = NOIR) => {
    c.clearRect(0, 0, L, H); fn();
    if (bord) {
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, L, H); o.drawImage(couche, 0, 0);
      o.globalCompositeOperation = 'source-in'; o.fillStyle = bord; o.fillRect(0, 0, L, H);
      for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.drawImage(ombre, x, y); m.drawImage(ombre, x, y); }
    }
    g.drawImage(couche, 0, 0);
  };
  /* sur le fond bleu, un liseré clair d'un pixel détache les silhouettes, comme une vignette découpée */
  const lisere = () => {
    m.globalCompositeOperation = 'source-in'; m.fillStyle = '#edf3f4'; m.fillRect(0, 0, L, H); m.globalCompositeOperation = 'source-over';
    g.globalCompositeOperation = 'destination-over';
    for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(masse, x, y);
    g.globalCompositeOperation = 'source-over';
  };
  const coude = (ax, ay, bx, by, l, sens) => {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
    if (d > 2 * l) { bx = ax + dx / d * 2 * l; by = ay + dy / d * 2 * l; dx = bx - ax; dy = by - ay; d = 2 * l; }
    const h = Math.sqrt(Math.max(l * l - d * d / 4, 0)) * sens;
    return [(ax + bx) / 2 - dy / d * h, (ay + by) / 2 + dx / d * h, bx, by];
  };

  /* ---------- un bonhomme ----------
     q : f sens du regard (1 droite, -1 gauche), hanche (hauteur au-dessus du sol), pieds [[dx,dy],[dx,dy]], main / main2 (absolues),
         tenue ('labo', 'tablier'), penche (décalage du buste), regard (sens de la tête, sinon f), tete [dx,dy], clin, chapeau */
  const bonhomme = (qui, x, q = {}) => {
    const T = TEINTES[qui], f = q.f || 1, sol = q.sol ?? SOL, hy = sol - (q.hanche ?? 24), pen = q.penche || 0;
    const ex = x + pen, ey = hy - 18, labo = q.tenue === 'labo';
    const M = labo ? ['#f4f7f8', '#c3d0d4', '#ffffff'] : [T.haut, T.haut2, T.haut3];
    const pieds = q.pieds || [[-4, 0], [5, 0]];
    const bras = (sx, sy, m, loin) => {
      const [cx, cy, mx, my] = coude(sx, sy, m[0], m[1], 11, f * (q.coude ?? 1));
      ligne(sx, sy, cx, cy, 6, M[1]); ligne(cx, cy, mx, my, 5, M[1]);
      ligne(sx, sy, cx, cy, 4, loin ? M[1] : M[0]); ligne(cx, cy, mx, my, 3, loin ? M[1] : M[0]);
      pt(mx - 2, my - 2, 4, 4, T.S); pt(mx - 2, my + 1, 4, 1, T.s);
      return [mx, my];
    };
    const jambe = (dx, dy, loin) => {
      const px = x + dx * f, py = sol + dy - 2, hx = x + (loin ? 2 : -2) * f;
      const [cx, cy, bx, by] = coude(hx, hy, px, py, q.assis ? 13 : 11.4, -f);
      ligne(hx, hy, cx, cy, 6, T.bas2); ligne(cx, cy, bx, by, 5, T.bas2);
      if (!loin) { ligne(hx, hy, cx, cy, 4, T.bas); ligne(cx, cy, bx, by, 3, T.bas); }
      const sx = R(f > 0 ? bx - 2 : bx - 5), sy = R(by) - 1, s = d => sx + (f > 0 ? d : 7 - d);
      if (qui === 'ced') { pt(sx, sy, 8, 3, '#4b3325'); pt(sx, sy + 2, 8, 1, NOIR); return; }   // souliers
      pt(sx, sy, 8, 3, BLANC); pt(sx, sy + 2, 8, 1, '#c9d1d4');          // baskets blanches, semelle grise
      if (qui === 'max') { pt(s(2), sy, 1, 1, T.signe); pt(s(3), sy + 1, 1, 1, T.signe); pt(s(4), sy, 1, 1, T.signe); }   // un V
      else { pt(s(2), sy + 1, 1, 1, T.signe); pt(s(3), sy + 1, 1, 1, T.signe); pt(s(4), sy, 1, 1, T.signe); }
    };
    objet(() => {
      bras(ex + 5 * f, ey + 2, q.main2 || [ex + 8 * f, hy + 3], true);
      jambe(pieds[1][0], pieds[1][1], true); jambe(pieds[0][0], pieds[0][1], false);
      /* buste */
      for (let j = 0; j < 20; j++) {
        const cx = mix(ex, x, j / 19), w = j < 2 ? 12 : j < 9 ? 15 : 13;
        pt(cx - w / 2, ey - 1 + j, w, 1, M[0]);
        pt(f > 0 ? cx - w / 2 : cx + w / 2 - 3, ey - 1 + j, 3, 1, M[1]);
      }
      const av = (d, y, l, h, t) => pt(f > 0 ? ex + d : ex - d - l, ey + y, l, h, t);   // vers l'avant du buste
      if (qui === 'max') { av(-2, -1, 7, 2, T.haut3); if (labo) { av(0, 0, 5, 9, T.haut); av(2, 9, 1, 11, M[1]); } else { pt(x - 6, hy, 13, 1, T.haut2); } }
      else if (qui === 'ced') { av(-1, -1, 7, 12, BLANC); av(2, 1, 2, 10, '#2f4a7d'); av(-2, 0, 2, 9, M[1]); av(6, 0, 1, 9, M[1]); av(1, 11, 3, 8, M[1]); }   // costume, chemise, cravate
      else {                                         // pull vert sapin, col et bas en côtes
        av(-2, 0, 9, 3, T.haut3); if (labo) { av(-1, 3, 7, 6, T.haut); av(2, 9, 1, 11, M[1]); } else pt(x - 6, hy, 13, 1, T.haut2);
      }
      if (labo) { pt(x - 7, hy + 1, 14, 9, M[0]); pt(f > 0 ? x - 7 : x + 4, hy + 1, 3, 9, M[1]); pt(x + (f > 0 ? 2 : -3), hy + 1, 1, 9, M[1]); av(-4, 7, 3, 1, ORANGE); }
      if (q.tenue === 'tablier') { av(-3, 5, 10, 14, BOIS); av(-3, 5, 10, 1, BOIS3); pt(x - 5, hy, 11, 11, BOIS); pt(x - 5, hy + 10, 11, 1, BOIS2); av(0, 1, 1, 4, BOIS2); av(5, 1, 1, 4, BOIS2); av(0, 13, 5, 3, BOIS2); }
      /* tête */
      const ft = q.regard || f, [tx, ty] = q.tete || [0, 0], hx = R(ex + tx + (ft > 0 ? -9 : -11)), hyy = R(ey - 21 + ty), map = TETES[qui];
      pt(ex - 3 + tx, ey - 3, 7, 4, T.s);
      map.forEach((rang, j) => [...rang].forEach((k, i) => {
        if (k === '.') return;
        if (q.clin && (k === 'E' || k === 'W') && (j === 11 || j === 12)) k = j === 12 ? 's' : 'S';
        pt(hx + (ft > 0 ? i : 20 - i), hyy + j, 1, 1, T[k]);
      }));
      if (q.chapeau) q.chapeau(hx, hyy, f);
    });
    let tenu;                                       // position réelle de la main, bras tendu compris
    objet(() => { tenu = bras(ex - 4 * f, ey + 3, q.main || [ex - 7 * f, hy + 3], false); });
    return tenu;
  };
  const clin = (t, d) => (t + d) % 4.3 < .16;
  const phase = (t, a, b) => doux(borne((t - a) / (b - a)));   // passe de 0 à 1 entre les instants a et b
  const marche = ph => { const a = Math.sin(ph), b = Math.cos(ph); return [[a * 8, -Math.max(0, b) * 4], [-a * 8, -Math.max(0, -b) * 4]]; };

  /* ---------- accessoires ---------- */
  const roue = (x, y, r, dents, a, t1, t2) => objet(() => {
    for (let k = 0; k < dents; k++) { const b = a + k * 6.2832 / dents; ligne(x + Math.cos(b) * (r - 2), y + Math.sin(b) * (r - 2), x + Math.cos(b) * (r + 3), y + Math.sin(b) * (r + 3), r > 14 ? 4 : 3, t1); }
    disque(x, y, r, t1); cercle(x, y, r - 1, t2); disque(x, y, R(r * .68), t2);
    for (let k = 0; k < 5; k++) { const b = a + k * 1.2566; ligne(x, y, x + Math.cos(b) * r * .7, y + Math.sin(b) * r * .7, r > 14 ? 4 : 2, t1); }
    disque(x, y, R(r * .24), t1); pt(x - 1, y - 1, 3, 3, NOIR);
  });
  const horloge = (x, y, h) => objet(() => {
    disque(x, y, 13, BOIS); disque(x, y, 11, PAPIER);
    for (let k = 0; k < 12; k++) pt(x + Math.cos(k * .5236) * 9, y + Math.sin(k * .5236) * 9, 1, 1, NOIR);
    ligne(x, y, x + Math.sin(h) * 5, y - Math.cos(h) * 5, 2, CANARD); ligne(x, y, x + Math.sin(h * 12) * 8, y - Math.cos(h * 12) * 8, 1, NOIR); pt(x - 1, y - 1, 3, 3, ORANGE);
  });
  const parquet = () => {};                          // le sol, c'est la page : un filet ou le bord d'un bloc
  const vapeur = (x, y, t, teinte = GRIS) => { g.fillStyle = teinte; for (let k = 0; k < 3; k++) { const v = (t * .5 + k / 3) % 1; if (v < .85) g.fillRect(R(x + Math.sin(v * 6 + k) * 2), R(y - v * 14), v < .5 ? 2 : 1, 2); } };
  const casque = (hx, hy, f) => { pt(hx + (f > 0 ? 2 : 1), hy + 1, 17, 5, ORANGE); pt(hx + 5, hy - 1, 11, 3, ORANGE); pt(hx + (f > 0 ? 3 : 0), hy + 6, 18, 2, OR2); pt(hx + 9, hy - 2, 3, 7, '#ffc46b'); };
  const lunettes = (hx, hy, f) => { for (const d of f > 0 ? [7, 14] : [2, 9]) { pt(hx + d - 1, hy + 10, 5, 1, NOIR); pt(hx + d - 1, hy + 13, 5, 1, NOIR); pt(hx + d - 2, hy + 11, 1, 2, NOIR); pt(hx + d + 3, hy + 11, 1, 2, NOIR); } };

  /* alphabet de plomb, 3 × 5 */
  const ABC = {};                                   // cinq rangées de trois bits par lettre
  Object.entries({ A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
    0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71122', 8: '75757', 9: '75716', '-': '00700', '\'': '22000', '.': '00002', '&': '25257', '?': '61202' }).forEach(([k, v]) => ABC[k] = v);
  const lettre = (k, x, y, teinte, z = 1) => { const m = ABC[k]; if (m) [...m].forEach((r, j) => { for (let i = 0; i < 3; i++) if (+r & (4 >> i)) pt(x + i * z, y + j * z, z, z, teinte); }); };

  /* Le robot que peint Adrien : dessin original, aux couleurs de Social */
  const ROBOT = [
    '....................',
    '...OO..........OO...',
    '...OO..........OO...',
    '....N..........N....',
    '....NN........NN....',
    '..NNNNNNNNNNNNNNNN..',
    '.NttttttttttttttttN.',
    '.NtTTTTTTTTTTTTTTTN.',
    '.NTTBBBBTTTTBBBBTTN.',
    '.NTBBBBBBTTBBBBBBTN.',
    '.NTBBNNBBTTBBNNBBTN.',
    '.NTBBNNBBTTBBNNBBTN.',
    '.NTBBBBBBTTBBBBBBTN.',
    '.NTTBBBBTTTTBBBBTTN.',
    '.NTTTTTTTTTTTTTTTTN.',
    '.NTOOTNTTTTTTNTOOTN.',
    '.NTOOTTNNNNNNTTOOTN.',
    '.NTTTTTTTTTTTTTTTTN.',
    '..NNNNNNNNNNNNNNNN..',
    '........NGGN........',
    '......NNNNNNNN......',
    '.....NOOOOOOOON.....',
    '....NOOOBBBBOOON....',
    '....NOOOBBBBOOON....'
  ];

  /* Place de chaque panneau de gare le long de la ligne, de 0 (gauche) à 1 (droite) : écarts inégaux, exprès */
  const GARES = [.08, .33, .7, 1], gare = (l, n) => R(118 + (l - 140) * GARES[n - 1]);

  /* ---------- les scènes ---------- */
  const SCENES = {
    /* Accueil : la machine à retrouver le temps. Le défilement tourne la manivelle et remonte l'horloge. */
    rouages(e) {
      const a = e.r * .011, monte = borne(e.p * 2.1 - .95), hy = 66 - monte * 40 - 6;
      parquet(4, 196);
      objet(() => { pt(62, 40, 5, 70, BOIS2); pt(104, 26, 5, 84, BOIS2); pt(58, 106, 56, 4, BOIS); });
      objet(() => { pt(150, 4, 4, 106, BOIS2); pt(122, 4, 60, 4, BOIS); pt(126, 8, 2, 4, GRIS2); pt(172, 8, 2, 4, GRIS2); });
      objet(() => { ligne(127, 15, 127, hy - 13, 1, BOIS3); ligne(127, 12, 173, 12, 1, BOIS3); disque(127, 12, 3, GRIS); disque(173, 12, 3, GRIS); }, null);
      horloge(127, hy, a * .35);
      roue(64, 66, 22, 12, a, CANARD, CANARD2);
      roue(98, 49, 13, 8, -a * 1.5 + .2, ORANGE, OR2);
      roue(101, 81, 10, 7, -a * 1.72, GRIS, GRIS2);
      const mx = 48 + Math.cos(a) * 8, my = 72 + Math.sin(a) * 8;
      objet(() => { disque(48, 72, 4, GRIS2); ligne(48, 72, mx, my, 3, GRIS); pt(mx - 2, my - 2, 4, 4, BOIS); });
      bonhomme('max', 26, { f: 1, main: [mx, my], main2: [mx + 1, my - 2], penche: 2 + Math.cos(a) * 2, pieds: [[-7, 0], [6, 0]], clin: clin(e.t, 0), coude: 1 });
      const tire = Math.sin(a * 1.2) * 6, m1 = 58 + tire, m2 = 58 - tire;
      objet(() => ligne(173, 14, 173, SOL - 3, 1, BOIS3), null);
      objet(() => { cercle(177, SOL - 3, 4, BOIS3); cercle(177, SOL - 2, 5, BOIS2); }, null);
      bonhomme('adr', 185, { f: -1, main: [173, m1 + 14], main2: [173, m2 + 6], penche: tire * .4, pieds: [[-7, 0], [6, 0]], clin: clin(e.t, 2), tete: [0, 0] });
    },
    /* Bas de l'accueil : la machine tourne, ils ont le temps d'un café. */
    pause(e) {
      const boit = (d) => doux(borne(Math.sin(e.t * .7 + d) * 3 - 1.6));
      parquet(4, 196);
      objet(() => { pt(64, 72, 112, 4, BOIS3); pt(64, 79, 112, 4, BOIS3); pt(68, 72, 3, 38, BOIS2); pt(168, 72, 3, 38, BOIS2); });
      const un = (qui, x, f, d) => {
        const b = boit(d), mx = x + f * mix(15, 11, b), my = mix(80, 63, b);
        const [ux, uy] = bonhomme(qui, x, { f, hanche: 21, assis: true, pieds: [[12, 0], [16, 0]], main: [mx, my], main2: [x + f * 11, 86], clin: clin(e.t, d) || b > .8 });
        objet(() => { pt(ux - 3, uy - 6, 6, 6, BLANC); pt(ux - 3, uy - 2, 6, 2, ORANGE); });
        if (b < .3) vapeur(ux - 1, uy - 9, e.t + d);
      };
      objet(() => pt(62, 90, 116, 5, BOIS));
      un('max', 92, 1, 0); un('adr', 148, -1, 2.6);
      objet(() => { pt(117, 76, 7, 14, CANARD); pt(117, 80, 7, 2, CANARD2); pt(118, 72, 5, 4, ORANGE); });
    },
    /* Accompagnement : la draisine. Elle roule jusqu'à la gare de l'étape ouverte. */
    draisine(e) {
      const P = gare(L, e.n), x = e.anime ? e.x : P - 74;
      g.fillStyle = BOIS2; for (let k = 4; k < L; k += 12) g.fillRect(k, 110, 6, 1);
      g.fillStyle = fils; g.fillRect(0, 108, L, 2);
      for (let n = 1; n <= 4; n++) {                // sur téléphone, seule la gare de l'étape ouverte tient sur la ligne
        const ici = n === e.n, q = gare(L, n); if (!ici && L < 600) continue;
        objet(() => { pt(q - 1, 70, 3, 38, BOIS2); pt(q - 13, 52, 27, 20, ici ? ORANGE : CANARD); pt(q - 11, 54, 23, 16, ici ? OR2 : CANARD2); pt(q - 10, 55, 21, 14, ici ? ORANGE : CANARD); lettre(String(n), q - 3, 57, ici ? NOIR : BLANC, 2); });
      }
      const a = Math.sin(x * .055) * .42, gx = x - Math.cos(a) * 15, gy = 68 - Math.sin(a) * 15, dx = x + Math.cos(a) * 15, dy = 68 + Math.sin(a) * 15;
      const plie = y => 24 - Math.max(0, (y - 66) * .6);
      bonhomme('max', x - 27, { f: 1, sol: 93, hanche: plie(gy), penche: 2 + (gy - 68) * .3, main: [gx, gy], main2: [gx + 1, gy - 1], pieds: [[-5, 0], [5, 0]], clin: clin(e.t, 0) });
      bonhomme('adr', x + 27, { f: -1, sol: 93, hanche: plie(dy), penche: -2 - (dy - 68) * .3, main: [dx, dy], main2: [dx - 1, dy - 1], pieds: [[-5, 0], [5, 0]], clin: clin(e.t, 2) });
      objet(() => { ligne(x - 8, 92, x, 69, 3, CANARD); ligne(x + 8, 92, x, 69, 3, CANARD); });
      objet(() => { ligne(gx, gy, dx, dy, 3, ORANGE); pt(gx - 2, gy - 2, 4, 5, BOIS2); pt(dx - 2, dy - 2, 4, 5, BOIS2); pt(x - 1, 67, 3, 3, NOIR); });
      objet(() => { pt(x - 38, 93, 76, 5, BOIS); pt(x - 38, 93, 76, 1, BOIS3); });
      for (const d of [-22, 22]) objet(() => { disque(x + d, 101, 6, GRIS2); disque(x + d, 101, 4, '#d5dadb'); for (let k = 0; k < 3; k++) { const b = x / 6 + k * 1.047; ligne(x + d - Math.cos(b) * 4, 101 - Math.sin(b) * 4, x + d + Math.cos(b) * 4, 101 + Math.sin(b) * 4, 1, NOIR); } disque(x + d, 101, 1, ORANGE); });
    },
    /* Missions : le laboratoire. */
    labo(e) {
      const b = e.t * 1.6, verse = doux(borne(Math.sin(e.t * .8) * 2)), niveau = 4 + R(borne(e.p * 1.4 - .2) * 11);
      parquet(4, 196);
      const [vx, vy] = bonhomme('max', 50, { f: 1, tenue: 'labo', main: [68, 60 - verse * 3], main2: [70, 82], penche: verse * 2, chapeau: lunettes, clin: clin(e.t, 0) });
      const secoue = Math.sin(e.t * 9) * (Math.sin(e.t * .8 + 2.4) > .2 ? 1.6 : 0);
      const [wx, wy] = bonhomme('adr', 158, { f: -1, tenue: 'labo', main: [140 + secoue, 66], main2: [144, 82], chapeau: lunettes, clin: clin(e.t, 2) });
      objet(() => { pt(56, 86, 92, 4, BOIS3); pt(56, 89, 92, 2, BOIS2); pt(60, 91, 4, 19, BOIS2); pt(140, 91, 4, 19, BOIS2); pt(64, 98, 76, 2, BOIS); });
      /* bécher */
      objet(() => { pt(76, 68, 18, 18, '#e8f3f5'); pt(77, 85 - niveau, 16, niveau, ORANGE); pt(77, 85 - niveau, 16, 1, '#ffd28c'); pt(74, 67, 22, 1, CLAIR); pt(78, 70, 1, 12, BLANC); });
      g.fillStyle = '#ffe1ae'; for (let k = 0; k < 5; k++) { const w = (b * .5 + k * .37) % 1; g.fillRect(R(79 + k * 3), R(84 - w * (niveau - 1)), 1, 1); }
      /* éprouvette tenue par Maxime */
      objet(() => { ligne(vx - 1, vy - 3, vx + 6 + verse * 6, vy - 11 + verse * 11, 4, '#e8f3f5'); ligne(vx, vy - 4, vx + 3 + verse * 5, vy - 7 + verse * 8, 2, CANARD2); });
      if (verse > .7) { g.fillStyle = CANARD2; for (let y = vy + 2; y < 84 - niveau; y += 3) g.fillRect(R(vx + 13), R(y + (e.t * 20) % 3), 2, 2); }
      /* ballon sur le brûleur */
      objet(() => { pt(112, 58, 5, 10, '#e8f3f5'); disque(114, 72, 7, '#e8f3f5'); for (let j = 1; j < 6; j++) { const w = Math.floor(Math.sqrt(44 - j * j)); pt(114 - w, 72 + j, 2 * w + 1, 1, CANARD2); } pt(110, 57, 9, 1, CLAIR); });
      objet(() => { pt(106, 80, 17, 1, GRIS2); pt(107, 81, 1, 5, GRIS2); pt(121, 81, 1, 5, GRIS2); });
      g.fillStyle = ORANGE; g.fillRect(113, R(82 - Math.abs(Math.sin(e.t * 9)) * 1.5), 3, 4);
      vapeur(114, 54, e.t, GRIS); vapeur(116, 50, e.t + 1.3, CLAIR);
      /* fiole d'Adrien */
      objet(() => { const x = wx - 3, y = wy - 9; pt(x, y - 4, 4, 7, '#e8f3f5'); for (let j = 0; j < 8; j++) pt(x - j * .7, y + 3 + j, 4 + j * 1.4, 1, j > 2 ? ORANGE : '#e8f3f5'); });
    },
    /* Contact : l'atelier de composition. Les lettres tapées dans la fiche se posent en plomb. */
    imprimerie(e) {
      const mot = e.mot, n = Math.min(Math.floor(e.v), mot.length), ph = e.actif ? (e.t * 1.5) % 1 : 0, va = Math.sin(ph * Math.PI);
      parquet(4, 196);
      const casse = (x, s) => objet(() => { for (let j = 0; j < 14; j++) pt(x - 17 + s * j * .4, 90 - j, 34, 1, j % 5 === 0 ? BOIS2 : BOIS3); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) pt(x - 14 + i * 5 + s * j * 2, 87 - j * 5, 3, 2, (i + j) % 3 ? GRIS2 : NOIR); pt(x - 16, 91, 32, 3, BOIS); pt(x - 14, 94, 3, 16, BOIS2); pt(x + 11, 94, 3, 16, BOIS2); pt(x - 14, 101, 28, 2, BOIS2); });
      const [lx, ly] = bonhomme('max', 30, { f: 1, tenue: 'tablier', main: [mix(48, 60, va), mix(80, 46, va)], main2: [mix(50, 46, va), 82], penche: va * 3, clin: clin(e.t, 0), tete: [0, 0] });
      bonhomme('adr', 170, { f: -1, tenue: 'tablier', main: [mix(150, 136, 1 - va), mix(82, 50, e.actif ? 1 - va : 0)], main2: [148, 82], clin: clin(e.t, 2) });
      casse(56, 1); casse(144, -1);
      /* la forme : une ligne de caractères en plomb */
      const pas = 9, larg = Math.max(mot.length, 1) * pas, x0 = R(100 - larg / 2);
      objet(() => { pt(x0 - 4, 18, larg + 7, 20, BOIS2); pt(x0 - 2, 20, larg + 3, 16, NOIR); pt(98, 38, 4, 72, BOIS2); pt(90, 107, 20, 3, BOIS); });
      objet(() => { for (let i = 0; i < n; i++) if (mot[i] !== ' ') { const y = 21; pt(x0 + i * pas, y, 8, 14, i === n - 1 && e.actif ? ORANGE : '#d5dadb'); lettre(mot[i], x0 + 1 + i * pas, y + 2, NOIR, 2); } }, null);
      if (va > .15 && e.actif) objet(() => { pt(lx + 1, ly - 6, 4, 6, '#d5dadb'); });
    },
    /* Équipe, Maxime : il allume un iMac G3. L'écran l'éclaire, et la coque change de couleur à chaque tour. */
    ordinateur(e) {
      const D = 15, t = e.anime ? e.t % D : 7, tour = e.anime ? Math.floor(e.t / D) : 0;
      const COQUES = [['#2aa5b8', '#7fd3dc', '#167585'], ['#f08a24', '#ffc07a', '#b85f0e'], ['#7dbb2e', '#bfe384', '#558518'], ['#8a62c4', '#c0a5e6', '#5f3f92'], ['#e0446a', '#f79bb0', '#a4264a']];
      const [k1, k2, k3] = COQUES[tour % COQUES.length], ix = 50;
      const presse = Math.max(phase(t, 1.6, 2.3) - phase(t, 2.7, 3.3), phase(t, 13.4, 14) - phase(t, 14.3, 14.9));
      const eclat = t > 2.5 && t < 14.1 ? (t < 2.7 ? .35 : t < 3 ? .1 : borne((t - 3) / .8)) * (.93 + Math.sin(e.t * 5) * .04 + Math.sin(e.t * 13) * .03) : 0;
      const tape = eclat > .5 && t > 5 && t < 12.6 && Math.sin(e.t * 1.6) > -.5 ? (Math.sin(e.t * 11) > 0 ? 1 : 0) : 0;
      objet(() => { pt(9, 70, 3, 28, BOIS2); pt(9, 95, 22, 4, BOIS); pt(11, 99, 3, 11, BOIS2); pt(27, 99, 3, 11, BOIS2); });
      objet(() => { pt(33, 84, 66, 4, BOIS3); pt(37, 88, 3, 22, BOIS2); pt(92, 88, 3, 22, BOIS2); });
      objet(() => {                                  // la coque ronde et translucide, la poignée, le pied
        for (let i = 0; i < 28; i++) { const v = i / 27, h = 17 - 9 * v * v - (i > 25 ? 2 : 0), cy = 65 + v * 3; pt(ix + 13 + i, cy - h, 1, 2 * h, k1); pt(ix + 13 + i, cy - h + 2, 1, 3, k2); pt(ix + 13 + i, cy + h - 5, 1, 5, k3); }
        for (let i = 0; i < 4; i++) pt(ix + 22 + i * 4, 58 + i, 1, 13 - i * 2, k2);
        pt(ix + 20, 49, 10, 2, k3); pt(ix + 12, 81, 18, 3, k3);
      });
      objet(() => {                                  // la façade blanche, vue de trois quarts
        for (let i = 0; i < 14; i++) { const y = 49 - i * .25; pt(ix + i, y, 1, 84 - y, i < 13 ? BLANC : '#d9e0e2'); pt(ix + i, 76, 1, 8, i % 3 ? k2 : k1); }
        for (let i = 0; i < 10; i++) pt(ix + 2 + i, 52 - i * .25, 1, 21 + i * .25, '#20343b');
        if (eclat > .05) { g.globalAlpha = 1; for (let i = 0; i < 10; i++) pt(ix + 2 + i, 52 - i * .25, 1, 21 + i * .25, eclat > .6 ? '#d8f3ff' : '#7fb4c6'); }
        if (eclat > .6) { pt(ix + 4, 58, 1, 3, CANARD); pt(ix + 9, 57, 1, 3, CANARD); pt(ix + 4, 65, 6, 1, CANARD); pt(ix + 3, 64, 1, 1, CANARD); pt(ix + 10, 64, 1, 1, CANARD); }
        pt(ix + 2, 79, 2, 2, eclat > .05 ? ORANGE : GRIS2);
      });
      bonhomme('max', 24, { f: 1, hanche: 19, assis: true, pieds: [[11, 0], [15, 0]], penche: 1 + presse * 3, main: [mix(41, 50, presse), mix(81 - tape, 79, presse)], main2: [40, 82 - (tape ? 0 : 1)], clin: clin(e.t, 0) || (t > 2.5 && t < 2.75), tete: [0, 0] });
      objet(() => { pt(36, 82, 11, 2, k2); pt(37, 82, 9, 1, BLANC); });
      if (eclat > 0) {                               // la lumière : sur lui d'abord, puis dans l'air
        const l = g.createLinearGradient(ix, 0, 6, 0); l.addColorStop(0, `rgba(190,238,255,${.55 * eclat})`); l.addColorStop(.45, `rgba(150,222,255,${.34 * eclat})`); l.addColorStop(.8, 'rgba(150,222,255,0)');
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = l; g.fillRect(0, 40, ix, 62);
        g.globalCompositeOperation = 'destination-over';
        for (let x = 0; x < ix; x += 2) { const v = 1 - x / ix, h = 11 + v * 24; g.fillStyle = `rgba(190,238,255,${(.34 * eclat * (1 - v * .92)).toFixed(3)})`; g.fillRect(x, R(63 - h), 2, R(Math.min(63 + h, 84) - R(63 - h))); }
        g.globalCompositeOperation = 'source-over';
      }
    },
    /* Équipe, Adrien : le téléphone à cadran sonne sur sa desserte, il va décrocher, il parle, il raccroche. */
    telephone(e) {
      const D = 19, t = e.anime ? e.t % D : 9, tx = Math.min(L - 26, 158), a = 22, b = tx - 23;
      const va = borne((t - 3.4) / 2.6), vient = borne((t - 14) / 2.6), x = R(mix(a, b, va) - (b - a) * vient);
      const marcheur = (va > 0 && va < 1) || (vient > 0 && vient < 1), f = t < 2.9 || t > 13.7 ? -1 : 1;
      const sonne = e.anime && t > 1.8 && t < 6.6 && (t - 1.8) % 1.5 < 1, pris = t > 6.6 && t < 13;
      const tend = phase(t, 6, 6.5) - phase(t, 6.7, 7.4) + phase(t, 12.3, 12.9) - phase(t, 13.1, 13.5), oreille = phase(t, 6.7, 7.4) - phase(t, 12.3, 12.9);
      const s = sonne ? (Math.floor(e.t * 15) % 2 ? 1 : -1) : 0;
      objet(() => { pt(tx - 15, 78, 32, 3, BOIS3); pt(tx - 12, 81, 2, 26, BOIS2); pt(tx + 12, 81, 2, 26, BOIS2); pt(tx - 12, 96, 26, 2, BOIS); disque(tx - 11, 108, 1, GRIS2); disque(tx + 13, 108, 1, GRIS2); });
      objet(() => { pt(tx - 3, 91, 13, 5, PAPIER); pt(tx - 3, 93, 13, 1, GRIS); });
      const combine = (x, y) => { pt(x - 11, y, 23, 3, ORANGE); pt(x - 11, y, 23, 1, '#f7c873'); pt(x - 12, y + 1, 6, 5, OR2); pt(x + 7, y + 1, 6, 5, OR2); };
      objet(() => {
        for (let j = 0; j < 12; j++) { const w = 6 + j * .55; pt(tx + s * .5 - w, 66 + j, 2 * w + 1, 1, j > 9 ? OR2 : ORANGE); }
        pt(tx - 6, 64, 3, 3, OR2); pt(tx + 4, 64, 3, 3, OR2);
        disque(tx, 72, 5, PAPIER); disque(tx, 72, 1, OR2); for (let k = 0; k < 8; k++) { const r = k * .72 + .6; pt(tx + Math.cos(r) * 3.6, 72 + Math.sin(r) * 3.6, 1, 1, NOIR); }
      });
      if (!pris) objet(() => combine(tx + s, 60 - (s ? 1 : 0)));
      if (sonne) { g.fillStyle = ORANGE; for (const d of [-1, 1]) for (const [r, h] of [[17, 3], [21, 5]]) for (let k = -h; k <= h; k++) g.fillRect(R(tx + d * (r - k * k * .12)), 60 + k, 1, 1); }
      const parle = oreille > .95 && Math.sin(e.t * 2.1) > -.2 ? Math.abs(Math.sin(e.t * 6)) : 0;
      const m0 = [x - 7 * f, SOL - 21], me = [x - 4, 65], mt = [tx - 4, 62];
      const main = tend > .02 && oreille < .02 ? [mix(m0[0], mt[0], tend), mix(m0[1], mt[1], tend)] : oreille > 0 ? [mix(mt[0], me[0], oreille), mix(mt[1], me[1], oreille)] : m0;
      const ph = x * .2 * f;
      const [ux, uy] = bonhomme('adr', x, { f, pieds: marcheur ? marche(ph) : [[-5, 0], [5, 0]], main: marcheur ? [x - 4 * f + Math.sin(ph) * 7, SOL - 23] : main, main2: marcheur ? [x + 5 * f - Math.sin(ph) * 7, SOL - 23] : oreille > .95 ? [x + 13, SOL - 34 - parle * 5] : undefined,
        penche: tend * 2, tete: [0, sonne && t < 2.9 ? -1 : parle * .8], clin: clin(e.t, 2) });
      if (pris) {
        const hx = ux + oreille, hy = uy - 2;
        objet(() => { for (let k = 0; k <= 24; k++) { const v = k / 24; pt(mix(hx + 3, tx - 9, v), mix(hy + 8, 76, v) + Math.sin(v * Math.PI) * 9 + (k % 2), 1, 1, OR2); } }, null);
        if (oreille < .6) objet(() => combine(hx, hy)); else objet(() => { for (let k = 0; k < 17; k++) pt(hx - 3 + k * .45, hy - 8 + k, 3, 1, ORANGE); pt(hx - 3, hy - 9, 5, 5, OR2); pt(hx + 4, hy + 6, 5, 4, OR2); });
        objet(() => { pt(hx - 2, hy, 4, 4, '#e9ab87'); pt(hx - 2, hy + 3, 4, 1, '#d18e6e'); });
      }
    },
    /* Équipe, Cédric O : caché derrière un grand journal, il le baisse, regarde autour de lui, le remonte. */
    journal(e) {
      const D = 13, t = e.anime ? (e.t + 1) % D : 6.5, x = 42, bas = phase(t, 5, 5.9) - phase(t, 9.6, 10.4);
      const regard = t < 6.9 ? -1 : t < 8.3 ? 1 : -1, souffle = e.anime ? Math.sin(e.t * 1.4) * .6 * (1 - bas) : 0;
      const haut = R(mix(45, 78, bas) + souffle), h = R(mix(47, 21, bas)), CUIR = '#9a5230', CUIR2 = '#6f371d', CUIR3 = '#bd7148';
      objet(() => { pt(x - 25, 56, 51, 46, CUIR); pt(x - 22, 54, 45, 3, CUIR); pt(x - 22, 55, 45, 1, CUIR3); for (const d of [-13, 0, 13]) for (const y of [63, 73]) pt(x + d, y, 2, 2, CUIR2); pt(x - 28, 106, 4, 4, BOIS2); pt(x + 25, 106, 4, 4, BOIS2); pt(x - 26, 94, 53, 12, CUIR2); });
      const my = haut + R(h * .55);
      bonhomme('ced', x, { f: -1, regard, hanche: 19, assis: true, pieds: [[7, 0], [13, 0]], main: [x + 24, my], main2: [x - 25, my], clin: clin(e.t, 1) || (t > 8.2 && t < 8.35), tete: [0, bas > .9 ? -1 : 0] });
      objet(() => { for (const d of [-33, 24]) { pt(x + d, 80, 10, 26, CUIR); pt(x + d + 1, 78, 8, 3, CUIR3); pt(x + d, 103, 10, 3, CUIR2); } });
      objet(() => {
        const page = (y, l, d, w, teinte) => { if (y + l <= h - 1) pt(x + d, haut + y, w, l, teinte); };
        for (let j = 0; j < h; j++) { const p = j === 0 ? 1 : 0; pt(x - 28 + p, haut + j, 57 - 2 * p, 1, PAPIER); }
        pt(x, haut, 1, h, '#c9c2ad'); pt(x - 1, haut, 1, h, '#e2dcc9');
        [...'SOCIAL'].forEach((k, i) => lettre(k, x + 3 + i * 4, haut + 3, NOIR));
        page(9, 1, 3, 24, NOIR); page(11, 9, 3, 13, GRIS2); page(13, 4, 6, 6, CLAIR);
        for (let k = 0; k < 5; k++) page(11 + k * 2, 1, 18, 9, GRIS);
        page(3, 2, -25, 22, NOIR); page(7, 1, -25, 16, NOIR);
        for (let k = 0; k < 17; k++) { const y = 10 + k * 2; for (const d of [-25, -17, -9]) page(y, 1, d, k % 6 === 5 ? 4 : 6, GRIS); if (y > 21) for (const d of [3, 11, 19]) page(y, 1, d, k % 5 === 4 ? 4 : 6, GRIS); }
      });
      objet(() => { for (const [d, i] of [[-30, 0], [26, 1]]) { pt(x + d, my - 2, 5, 5, '#d99b74'); pt(x + d + (i ? 0 : 3), my, 2, 1, '#b87a56'); } });
    },
    /* Accueil : la rue. Un bâtiment par public, à gauche de sa colonne ; seul celui que l'on choisit s'allume. */
    rue(e) {
      const col = L / 5, w = Math.min(104, Math.floor(col) - 6), n = e.n || 1, PIERRE = '#efe6d2', PIERRE2 = '#cfc3a6', ARDOISE = '#4a6b78', BRIQUE = '#b9603f', BRIQUE2 = '#8f4329', NUIT = '#2a4650';
      const mot = (s, cx, y, teinte) => [...s].forEach((k, i) => lettre(k, R(cx - s.length * 2 + .5) + i * 4, y, teinte));
      const rangee = (x, l, pas, fn) => { const nb = Math.max(1, Math.floor(l / pas)), d = (l - nb * pas) / 2; for (let i = 0; i < nb; i++) fn(R(x + d + i * pas), i); };
      const drapeau = (x, y, tons, k) => { pt(x, y, 1, 14, GRIS2); for (let i = 0; i < 9; i++) pt(x + 1 + i, y + 1 + (e.anime ? R(Math.sin(e.t * 5 - i * .8 + k) * .8) : 0), 1, 6, tons[Math.floor(i / 9 * tons.length)]); };
      const porte = (x, l, h, teinte, on) => { pt(x, SOL - h, l, h, on ? '#ffe3a3' : teinte); if (!on) pt(x + l - 3, SOL - R(h / 2), 1, 2, ORANGE); else pt(x + l - 2, SOL - h, 2, h, teinte); };
      const DESSINS = [
        (x, on, V) => {                              // la mairie
          const cx = x + w / 2;
          objet(() => { drapeau(cx - 1, 6, ['#2456b8', BLANC, '#c8402f'], 0); });
          objet(() => { pt(cx - 8, 30, 16, 24, PIERRE); pt(cx - 10, 28, 20, 3, PIERRE2); for (let j = 0; j < 9; j++) pt(cx - 1 - j, 19 + j, 2 + 2 * j, 1, ARDOISE); disque(cx, 38, 5, BLANC); cercle(cx, 38, 5, PIERRE2); pt(cx, 35, 1, 4, NOIR); pt(cx, 38, 3, 1, NOIR); });
          objet(() => { pt(x + 1, 58, w - 2, 52, PIERRE); for (let j = 0; j < 8; j++) pt(x + 3 + j * .5, 57 - j, w - 6 - j, 1, ARDOISE); pt(x, 58, w, 3, PIERRE2); pt(x + 1, 82, w - 2, 2, PIERRE2); pt(x + 1, 106, w - 2, 4, PIERRE2);
            rangee(x + 3, w - 6, 14, a => { pt(a + 3, 66, 7, 12, V); pt(a + 3, 72, 7, 1, PIERRE); });
            const c1 = (w - 26) / 2; for (const a of [x + 2, x + w - 2 - c1]) rangee(a, c1, 12, b => pt(b + 3, 90, 6, 12, V));
            porte(R(cx) - 5, 10, 19, CANARD, on); mot('MAIRIE', cx, 84, NOIR); });
        },
        (x, on, V) => {                              // l'immeuble du bailleur
          const l = Math.min(w, 70);
          objet(() => { pt(x + 8, 10, 12, 8, GRIS2); pt(x + l - 14, 6, 1, 12, GRIS); pt(x + l - 17, 8, 7, 1, GRIS); });
          objet(() => { pt(x + 1, 17, l - 2, 93, '#dfe5e6'); pt(x, 15, l, 3, GRIS); pt(x + 1, 92, l - 2, 2, GRIS);
            for (let j = 0; j < 5; j++) rangee(x + 2, l - 4, 15, (a, i) => { const y = 22 + j * 14; pt(a + 3, y, 9, 8, on && (i * 3 + j * 5) % 7 < 5 ? V : NUIT); pt(a + 2, y + 7, 11, 3, j % 2 ? ORANGE : CANARD2); });
            porte(R(x + l / 2) - 5, 10, 14, CANARD, on); });
        },
        (x, on, V) => {                              // la maison des associations
          const l = Math.min(w, 80), cx = x + l / 2;
          objet(() => { pt(x + l - 14, 44, 7, 16, BRIQUE2); });
          objet(() => { pt(x + 4, 72, l - 8, 38, '#f3d9a4'); for (let j = 0; j < 24; j++) { const d = (l / 2) * (j + 1) / 24; pt(cx - d, 48 + j, 2 * d, 1, j % 4 === 3 ? BRIQUE2 : BRIQUE); } disque(cx, 64, 3, V);
            mot('ASSO', cx, 75, CANARD); const c1 = l / 2 - 13; for (const a of [x + 6, x + l - 6 - c1]) rangee(a, c1, 12, b => { pt(b + 1, 86, 9, 9, V); pt(b + 5, 86, 1, 9, BLANC); pt(b, 96, 11, 3, '#5d9b4b'); });
            porte(R(cx) - 5, 10, 21, CANARD, on); });
          objet(() => { const y0 = 82; for (let i = 6; i < l - 6; i++) { const y = y0 + Math.sin((i - 6) / (l - 12) * Math.PI) * 3; pt(x + i, y, 1, 1, NOIR); if (i % 7 < 4) pt(x + i, y + 1, 1, 3 - Math.abs(i % 7 - 1.5), [ORANGE, '#c8402f', CANARD2][Math.floor(i / 7) % 3]); } }, null);
        },
        (x, on, V) => {                              // le siège de la fédération
          const cx = x + w / 2;
          objet(() => { for (let j = 0; j < 14; j++) pt(x + 7 - j * .4, 32 + j, w - 14 + j * .8, 1, ARDOISE); rangee(x + 6, w - 12, 16, a => { pt(a + 4, 35, 8, 9, PIERRE); pt(a + 6, 37, 4, 7, V); }); });
          objet(() => { pt(x + 1, 47, w - 2, 63, '#e8dcc3'); pt(x, 45, w, 3, PIERRE2); pt(x + 1, 88, w - 2, 2, PIERRE2);
            for (const y of [52, 70]) rangee(x + 2, w - 4, 13, a => { pt(a + 3, y, 7, 12, V); pt(a + 2, y + 12, 9, 2, NOIR); });
            const c1 = (w - 26) / 2; for (const a of [x + 2, x + w - 2 - c1]) rangee(a, c1, 13, b => pt(b + 3, 94, 7, 10, V));
            porte(R(cx) - 5, 10, 18, BOIS2, on); });
          objet(() => { const T = [[CANARD2, ORANGE], ['#c8402f', BLANC], ['#5d9b4b', BLANC]]; rangee(x + 4, w - 8, 15, (a, i) => drapeau(a + 2, 82, T[i % 3], i)); });
        },
        (x, on, V) => {                              // l'atelier de la coopérative
          const nb = Math.max(2, Math.round(w / 26)), s = w / nb;
          objet(() => { pt(x + w - 15, 28, 9, 50, BRIQUE); pt(x + w - 16, 26, 11, 4, BRIQUE2); pt(x + w - 15, 36, 9, 2, BRIQUE2); });
          if (on) vapeur(x + w - 12, 22, e.t, CLAIR);
          objet(() => { for (let i = 0; i < nb; i++) for (let k = 0; k < s; k++) { const y = 56 + k / s * 16; pt(x + i * s + k, y, 1, 74 - y, k < 2 ? GRIS : ARDOISE); if (k > 2 && k < s * .5) pt(x + i * s + k, y + 4, 1, 5, V); }
            pt(x, 73, w, 37, BRIQUE); for (let j = 0; j < 9; j++) for (let k = (j % 2) * 4; k < w - 3; k += 9) pt(x + k, 75 + j * 4, 3, 1, BRIQUE2);
            const q = R(x + w / 2); pt(q - 11, 76, 22, 8, PAPIER); mot('COOP', q, 78, CANARD); porte(q - 8, 16, 20, CANARD2, on); if (!on) pt(q, 90, 1, 20, NOIR);
            const c1 = w / 2 - 12; if (c1 > 11) for (const a of [x + 2, x + w - 2 - c1]) rangee(a, c1, 15, b => { pt(b + 2, 90, 11, 9, V); pt(b + 7, 90, 1, 9, BRIQUE2); }); });
        }
      ];
      if (col > 150) for (let i = 0; i < 5; i++) {    // un arbre ou un réverbère entre deux façades
        const x = R(i * col + w + (col - w) * .42);
        if (i % 2) objet(() => { pt(x - 1, 64, 2, 46, GRIS2); pt(x - 4, 58, 8, 7, '#ffe3a3'); pt(x - 5, 56, 10, 2, GRIS2); pt(x - 3, 107, 6, 3, GRIS2); });
        else objet(() => { pt(x - 2, 84, 4, 26, BOIS2); disque(x, 72, 13, '#4d8a50'); disque(x - 6, 78, 8, '#4d8a50'); disque(x + 7, 78, 8, '#3d7243'); disque(x - 4, 67, 5, '#6aa863'); });
      }
      DESSINS.forEach((d, i) => { if (i !== n - 1) d(R(i * col) + 1, false, NUIT); });
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,92,106,.72)'; g.fillRect(0, 0, L, H); g.globalCompositeOperation = 'source-over';
      m.clearRect(0, 0, L, H);                       // le liseré clair n'entoure que le bâtiment allumé
      DESSINS[n - 1](R((n - 1) * col) + 1, true, '#ffd98a');
    },
    /* Accueil : les géomètres. Adrien vise dans la lunette, Maxime porte la mire d'une étape à l'autre. */
    geometres(e) {
      const ax = 20, lx = ax + 25, x = lx + 62 + Math.min(L - lx - 84, TRAJET) * (e.anime ? e.q : .6), h = e.bouge ? Math.abs(Math.sin(x * .2)) * 1.5 : 0;
      const f = e.anime ? e.sens : -1, mx = x + f * 13;
      g.fillStyle = ORANGE; for (let k = lx + 13; k < mx - 5; k += 6) g.fillRect(k, 58, 3, 1);
      bonhomme('adr', ax, { f: 1, penche: 2, tete: [0, 0], main: [lx - 3, 65], main2: [lx - 5, 68], clin: false });
      objet(() => { ligne(lx + 1, 66, lx - 9, 109, 2, BOIS); ligne(lx + 1, 66, lx + 11, 109, 2, BOIS); ligne(lx + 1, 66, lx + 2, 107, 2, BOIS2); });
      objet(() => { pt(lx - 3, 64, 9, 3, GRIS2); pt(lx - 1, 60, 5, 5, CANARD); pt(lx - 8, 56, 17, 5, CANARD); pt(lx - 8, 56, 17, 1, CANARD2); pt(lx + 9, 55, 3, 7, ORANGE); pt(lx - 10, 57, 2, 3, NOIR); });
      objet(() => { for (let k = 0; k < 10; k++) pt(mx - 2, 26 + k * 8 - h, 5, 8, k % 2 ? BLANC : ORANGE); pt(mx - 2, 106 - h, 5, 3, NOIR); });
      bonhomme('max', x, { f, main: [mx, 76 - h], main2: [mx, 66 - h], pieds: e.bouge ? marche(x * .2 * f) : [[-5, 0], [5, 0]], clin: clin(e.t, 0) });
    },
    /* Nos principes : la salle des coffres. */
    coffre(e) {
      const a = e.r * .012;
      parquet(4, 196);
      objet(() => { pt(76, 26, 74, 84, GRIS2); pt(80, 30, 66, 80, '#97a2a5'); for (let k = 0; k < 6; k++) { pt(77, 34 + k * 13, 2, 2, NOIR); pt(147, 34 + k * 13, 2, 2, NOIR); } });
      objet(() => { disque(113, 68, 31, CANARD); cercle(113, 68, 28, CANARD2); cercle(113, 68, 27, CANARD2); for (let k = 0; k < 8; k++) disque(113 + Math.cos(k * .785) * 24, 68 + Math.sin(k * .785) * 24, 1, CLAIR); });
      objet(() => { for (let k = 0; k < 3; k++) { const b = a + k * 1.047; ligne(113 - Math.cos(b) * 15, 68 - Math.sin(b) * 15, 113 + Math.cos(b) * 15, 68 + Math.sin(b) * 15, 3, ORANGE); } cercle(113, 68, 13, ORANGE); cercle(113, 68, 14, OR2); disque(113, 68, 4, OR2); });
      const m = [113 + Math.cos(a % 1.047 + 2.6) * 14, 68 + Math.sin(a % 1.047 + 2.6) * 14];
      bonhomme('max', 82, { f: 1, main: [m[0], m[1]], main2: [m[0] + 4, m[1] - 7], penche: 1 + Math.sin(a * 3), clin: clin(e.t, 0), pieds: [[-7, 0], [6, 0]] });
      const h = Math.sin(e.t * 1.4) * .6;
      bonhomme('adr', 172, { f: -1, main: [162, 84 + h], main2: [157, 84 + h], clin: clin(e.t, 2) });
      objet(() => { pt(148, 68 + h, 19, 15, BOIS3); pt(148, 68 + h, 19, 4, BOIS); pt(154, 74 + h, 7, 4, PAPIER); });
      objet(() => { pt(161, 82 + h, 4, 4, TEINTES.adr.S); }, null);
      objet(() => { pt(14, 60, 34, 50, BOIS); for (let k = 0; k < 3; k++) { pt(17, 64 + k * 15, 28, 12, BOIS3); pt(27, 69 + k * 15, 8, 2, NOIR); } });
    },
    /* Comment ce site est fait : le portrait au pixel. */
    peintres(e) {
      const ENCRES = { '.': CLAIR, N: NOIR, T: CANARD, t: CANARD2, O: ORANGE, B: BLANC, G: GRIS };
      const map = ROBOT, tot = 24 * 20, n = Math.floor(borne(e.v / 100) * tot);
      parquet(4, 196);
      objet(() => { ligne(98, 20, 82, 109, 3, BOIS2); ligne(112, 20, 130, 109, 3, BOIS2); pt(76, 84, 60, 4, BOIS); });
      objet(() => { pt(77, 24, 58, 60, BLANC); });
      objet(() => { let k = 0; for (let j = 23; j >= 0; j--) for (let i = 0; i < 20; i++, k++) if (k < n) { const q = map[j][i]; pt(86 + i * 2, 30 + j * 2, 2, 2, ENCRES[q]); } }, null);
      const k = Math.min(n, tot - 1), px = 86 + (k % 20) * 2, py = 30 + (23 - Math.floor(k / 20)) * 2, fini = n >= tot;
      const haut = borne((78 - py) / 48) * 22;
      objet(() => { ligne(140, 109, 152, 58, 2, BOIS2); ligne(168, 109, 158, 58, 2, BOIS2); for (let j = 0; j < 5; j++) pt(142 + j * 2.2, 100 - j * 9, 25 - j * 4, 2, BOIS3); });
      const main = fini ? [142, 74] : [Math.max(px + 14, 133), py + 4];
      bonhomme('adr', 153, { f: -1, sol: R(SOL - haut), main, main2: [146, 84 - haut], clin: clin(e.t, 2) });
      if (!fini) objet(() => { ligne(main[0], main[1], px + 3, py + 1, 1, BOIS); pt(px + 1, py, 3, 2, ORANGE); });
      bonhomme('max', 34, { f: 1, main: [40, 88], main2: [48, 88], pieds: [[-5, 0], [7, 0]], clin: clin(e.t, 0), tete: [0, Math.sin(e.t * 1.5) * .6] });
    },
    /* Accessibilité : on pose la rampe à côté des marches. */
    rampe(e) {
      const u = doux(borne((e.p - .2) / .35)), a = mix(-1.35, -.37, u), x0 = 72, l = 84;
      objet(() => { for (let k = 0; k < 4; k++) { pt(136 + k * 13, 99 - k * 9, 59 - k * 13, 11 + k * 9, k % 2 ? '#97a2a5' : GRIS); pt(136 + k * 13, 99 - k * 9, 59 - k * 13, 2, '#d5d9da'); } });
      parquet(4, 196);
      const x1 = x0 + Math.cos(a) * l, y1 = SOL - 2 + Math.sin(a) * l;
      objet(() => { ligne(x0, SOL - 3, x1, y1 - 1, 5, ORANGE); ligne(x0, SOL - 5, x1, y1 - 3, 1, '#ffc46b'); });
      const h = u < 1 ? .34 : .2, mx = x0 + Math.cos(a) * l * h, my = SOL - 3 + Math.sin(a) * l * h;
      bonhomme('max', mx - 16, { f: 1, main: [mx, my], main2: [mx + 5, my - 4], hanche: u > .8 ? 19 : 24, pieds: [[-8, 0], [6, 0]], chapeau: casque, clin: clin(e.t, 0), penche: 3 });
      bonhomme('adr', 28, { f: 1, main: [40, 72 - (u >= 1 && e.anime ? Math.abs(Math.sin(e.t * 5)) * 3 : 0)], main2: [44, 76], chapeau: casque, clin: clin(e.t, 2) });
      objet(() => { pt(38, 66, 14, 10, PAPIER); pt(40, 69, 8, 1, CANARD); pt(40, 72, 6, 1, CANARD); }, NOIR);
    },
    /* Mentions légales : la plume et le tampon. */
    scribes(e) {
      const v = (e.t * .7) % 1, tape = e.anime ? doux(borne(Math.sin(v * 6.283) * 1.6)) : 0, ecrit = e.anime ? Math.sin(e.t * 6) * 3 : 0;
      parquet(4, 196);
      const [sx, sy] = bonhomme('max', 42, { f: 1, main: [62, mix(58, 73, tape)], main2: [56, 80], clin: clin(e.t, 0), penche: tape * 2 });
      bonhomme('adr', 160, { f: -1, main: [142 + ecrit, 77], main2: [146, 80], clin: clin(e.t, 2), tete: [-1, 1] });
      objet(() => { pt(48, 84, 104, 4, BOIS3); pt(48, 87, 104, 2, BOIS2); pt(54, 89, 5, 21, BOIS2); pt(141, 89, 5, 21, BOIS2); });
      objet(() => { pt(54, 81, 18, 3, PAPIER); pt(76, 72, 18, 12, PAPIER); for (let k = 0; k < 4; k++) pt(76, 74 + k * 3, 18, 1, GRIS); });
      objet(() => { pt(128, 81, 20, 3, PAPIER); pt(112, 78, 7, 6, CANARD); pt(114, 75, 3, 3, CANARD2); });
      objet(() => { pt(sx - 1, sy - 2, 4, 5, BOIS); pt(sx - 4, sy + 3, 10, 3, ORANGE); });
      objet(() => { ligne(140 + ecrit, 79, 146 + ecrit, 62, 1, GRIS); ligne(143 + ecrit, 70, 148 + ecrit, 58, 3, BLANC); });
    },
    /* Page introuvable : la lanterne et la carte. */
    perdus(e) {
      const ph = e.anime ? e.t * 5 : .8, h = Math.abs(Math.sin(ph)) * 1;
      parquet(4, 196);
      g.fillStyle = '#fbe6c4'; for (let j = -24; j <= 24; j++) { const w = Math.floor(Math.sqrt(576 - j * j)); g.fillRect(142 - w, 68 + j, 2 * w, 1); }
      bonhomme('adr', 74, { f: 1, main: [92, 74], main2: [88, 72], pieds: marche(ph + 1), clin: clin(e.t, 2), tete: [0, 1] });
      objet(() => { pt(85, 62, 20, 13, PAPIER); ligne(88, 71, 95, 66, 1, ORANGE); ligne(95, 66, 101, 70, 1, ORANGE); pt(100, 69, 2, 2, CANARD); pt(94, 62, 1, 13, GRIS); });
      bonhomme('max', 122, { f: 1, main: [142, 60 - h], main2: [128, 86], pieds: marche(ph), clin: clin(e.t, 0) });
      objet(() => { pt(141, 58 - h, 2, 4, GRIS2); pt(138, 62 - h, 8, 2, NOIR); pt(138, 64 - h, 8, 9, '#ffd06f'); pt(138, 73 - h, 8, 2, NOIR); pt(141, 67 - h, 2, 4, ORANGE); });
    }
  };

  /* ---------- moteur ---------- */
  const TRAJET = 380;                              // distance que parcourt le géomètre, en pixels
  const TAILLE = 1;                                // un pixel de dessin = un pixel de page : un bonhomme mesure 66 px
  const html = document.documentElement, systeme = matchMedia('(prefers-reduced-motion: reduce)');
  let coupe = false; try { coupe = localStorage.getItem('social-animations') === 'coupees'; } catch (e) {}
  const anime = () => !coupe && !systeme.matches;
  const plombs = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, '\'').toUpperCase().replace(/[^A-Z0-9'.&? -]/g, '');
  const scenes = [...document.querySelectorAll('canvas.scene-pixels')].filter(k => SCENES[k.dataset.scene]).map(k => {
    k.width = L; k.height = H;
    const n = +(k.dataset.n || 0);
    return { k, fonce: !k.closest('.clair'), L: 200, sens: 1, nom: k.dataset.scene, x: k.getContext('2d'), vu: false, t: Math.random() * 3, r: 0, cible: 0, q: 0, v: 0, n, p: 0, mot: plombs(k.dataset.mot || ''), touche: -9 };
  });
  if (!scenes.length) return;

  const tailler = () => scenes.forEach(s => {
    const dpr = devicePixelRatio || 1, e = Math.max(Math.round(TAILLE * dpr), 1) / dpr;
    if ('large' in s.k.dataset) { s.L = Math.min(Math.floor(s.k.parentElement.clientWidth / e), LMAX); if (s.k.width !== s.L) s.k.width = s.L; }
    s.k.style.width = s.L * e + 'px'; s.k.style.height = H * e + 'px';
  });
  const avance = s => { const b = s.k.getBoundingClientRect(); s.p = borne((innerHeight - b.top) / (innerHeight + b.height)); };
  const peindre = s => {
    g = s.x; L = s.L; g.clearRect(0, 0, L, H); m.clearRect(0, 0, L, H); fils = s.fonce ? CLAIR : GRIS2;
    const fixe = !anime();
    if (fixe) { s.p = .75; s.v = s.nom === 'peintres' ? 100 : s.nom === 'imprimerie' ? s.mot.length : s.v; }
    SCENES[s.nom]({ t: fixe ? .9 : s.t, p: s.p, q: s.q, x: s.pos ?? -60, r: fixe ? 60 : s.r, v: s.v, n: s.n, mot: s.mot, anime: !fixe, sens: s.sens, bouge: !fixe && s.bouge, actif: !fixe && (s.v < s.mot.length || s.t - s.touche < 1.2) });
    if (s.fonce) lisere();
  };
  /* La draisine rejoint sa gare et le géomètre marche, à vitesse plafonnée, même si on défile vite.
     Le géomètre n'avance que pendant le défilement et s'arrête avec lui : aucun rattrapage.
     Vitesses en pixels par image, à quinze images par seconde. */
  const suivre = (s, dy) => {
    if (s.nom === 'draisine') {
      if (s.pos === undefined) s.pos = -60;
      s.pos += borne((gare(s.L, s.n) - 74 - s.pos) * .22, -4, 4);
      return;
    }
    if (s.nom !== 'geometres') return;
    const pas = borne(dy * .4, -3, 3) / Math.max(Math.min(s.L - 129, TRAJET), 60), q = borne(s.q + pas);
    s.bouge = q !== s.q; s.q = q;
  };
  let avant = 0, dernierY = scrollY, tourne = false;
  const boucle = m => {
    if (!anime() || !scenes.some(s => s.vu)) { tourne = false; return; }
    requestAnimationFrame(boucle);
    if (m - avant < 66) return;                    // quinze images par seconde, comme un vieux jeu
    const d = Math.min((m - avant) / 1000, .2); avant = m;
    const dy = scrollY - dernierY; dernierY = scrollY;
    scenes.forEach(s => {
      if (!s.vu) return;
      if (s.elan > 0) { s.elan -= 9; s.cible += 9; }
      s.t += d; s.cible += dy; if (dy) s.sens = dy > 0 ? 1 : -1; s.r += (s.cible - s.r) * .28; avance(s); suivre(s, dy);
      if (s.nom === 'imprimerie') s.v = Math.min(s.mot.length, s.v + d * 4);
      if (s.nom === 'peintres') s.v = Math.min(100, s.v + d * 9 + Math.abs(dy) * .02);
      peindre(s);
    });
  };
  const lancer = () => { if (!tourne && anime()) { tourne = true; dernierY = scrollY; requestAnimationFrame(boucle); } };
  const tout = () => { tailler(); scenes.forEach(s => { avance(s); peindre(s); }); lancer(); };
  const veille = new IntersectionObserver(l => { l.forEach(x => { scenes.find(q => q.k === x.target).vu = x.isIntersecting; }); lancer(); }, { rootMargin: '60px' });
  scenes.forEach(s => veille.observe(s.k));
  addEventListener('resize', tout); systeme.addEventListener('change', tout);
  tout();

  /* L'interrupteur « Animations » du menu */
  const bascule = document.querySelector('.bascule');
  if (bascule) {
    const dire = () => { bascule.setAttribute('aria-pressed', String(!coupe)); html.classList.toggle('calme', coupe); };
    dire();
    bascule.addEventListener('click', () => { coupe = !coupe; try { localStorage.setItem('social-animations', coupe ? 'coupees' : 'actives'); } catch (e) {} dire(); tout(); });
  }

  /* Accompagnement : ouvrir un volet envoie la draisine à la gare du même numéro */
  scenes.filter(s => s.nom === 'draisine').forEach(s => s.k.addEventListener('etape', ev => { s.n = ev.detail; if (!anime()) peindre(s); }));

  /* Accueil : le public choisi allume son bâtiment, et passer sur un bâtiment choisit son public */
  scenes.filter(s => s.nom === 'rue').forEach(s => {
    const ou = ev => Math.min(5, Math.floor(ev.offsetX / s.k.clientWidth * 5) + 1);
    s.k.addEventListener('etape', ev => { s.n = ev.detail; peindre(s); });
    for (const type of ['pointermove', 'click']) s.k.addEventListener(type, ev => { const n = ou(ev); if (n !== s.n && n > 0) s.k.dispatchEvent(new CustomEvent('batiment', { detail: n })); });
  });

  /* Accueil : ouvrir un volet donne un tour de manivelle */
  scenes.filter(s => s.nom === 'rouages').forEach(s => s.k.addEventListener('etape', () => { s.elan = 260; }));

  /* Contact : ce que l'on tape est composé en plomb (rien ne quitte la page) */
  const presse = scenes.find(s => s.nom === 'imprimerie');
  if (presse) {
    const defaut = presse.mot;
    document.querySelectorAll('.fiche [data-plomb]').forEach(ch => ch.addEventListener('input', () => {
      const m = plombs(ch.value).slice(-16) || defaut; if (m === presse.mot) return;
      presse.v = m === defaut ? 0 : Math.max(0, Math.min(presse.v, m.length - 1)); presse.mot = m; presse.touche = presse.t; if (!anime()) peindre(presse);
    }));
  }
  if (window.BONSHOMMES_TEST) window.BONSHOMMES_TEST({ scenes, peindre, SCENES });
})();
