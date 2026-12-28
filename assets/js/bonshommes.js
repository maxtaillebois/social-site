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
      '...sBSSSSSSsssSSSS..', '....BbSSSbbbbbbSSb..', '....BbSSbSSSSSSbSb..', '....BbSSSSmmmmSSb...', '.....BbSSSSSSSSbb...',
      '.....BbbSSbbSSbb....', '......BbbbbbbbB.....', '....................', '....................'],
    ced: [
      '....................', '.......hhhhhh.......', '.....hhHHhhHHhh.....', '....hHHHhhHHHHHh....', '...hHHHHHHHHHHHHh...', '..hHHHHHHHddHHHHd...', '..dHHHHdSLLLLLHHd...', '..dHHHdSLLLLLLLLd...', '..ddHHdSLLLLLLLLL...', '..ddHdSSnnnnSLnnnn..', '..sSdSSSSSSSLLSSSS..', '.sSLsSSSWESSLLWESS..', '.sSLsSSSWESSLLWESS..', '.sSsSSSSSSSSLLLSSS..', '..sSSSSpSSSSLLLSSp..', '...sSSSSSSsssSSSS...', '....SSSSSSSSSSSSS...', '....SSSmWWWWWmSS....', '....sSSSmWWWmSSS....', '.....sSSSSSSSSS.....', '.....ssSSSSSSSs.....', '......sssSSSss......', '........sss.........', '....................']
  };
  /* Les visages, d'après les photos : grille de pixels fins (une case = CASE pixel de dessin), de trois quarts, tournés vers la droite */
  const FINES = {
    max: { peau: '#ffc7b7', yeux: [[25, 14, 17], [25, 25, 28]], pal: { a: '#ffcebf', b: '#ffc7b7', c: '#ffc6b7', d: '#ffc6b6', e: '#ffc6b5', f: '#ffc5b5', g: '#ffc3b4', h: '#f3c7b0', i: '#e7a486', j: '#ee8a80', k: '#be8060', l: '#d05a35', m: '#cf5631', n: '#bf6444', o: '#944c44', p: '#a9342c', q: '#482831', r: '#40252e', s: '#3f242d' }, rangs: [
      '..................i.............', '..................rki...........', '..............iiiikokk...i......', '...........iiikkkkkkkkk.ri......',
      '........kiiiiiiiiikkkokkoki.....', '.......iiiiiiikkkkkkkkokkoi.kk..', '.....kiiiikkiiiikkoookkokokoo...', '....iiiiiiiikkkkiiikosokoooor...',
      '...iikiikiiikorqokkkkoqrororoo..', '...ikiikiiioqqqokoqrqqqrqqrrokk.', '..ikikkiikqrroooooojjjjjjorrqkk.', '..kkkkiinsrnjjfccfbbcfcbgjnqook.',
      '.kkkkikoqrjbbffffdeddccddbbnsoik', '.kkkkoqqqjffbaffdedffceeccfgrroi', '.ikkookqqbbdaaafdddfcdecffdbjrok', 'kikkkkoojbbaaabeeddfcdefffdbjsok',
      'ikkikkkoffcaaffdfffdcdffdcccgnqk', 'kiikikokbffaadffffdeddfdeddfbjqo', 'kkiikkkkgddaaddfffdeffdddddcbjro', 'okkikikkjcbfffcfeefdfdeedfcbbjo.',
      '.okkkkikjdbbaffeefffddededcbfjq.', '.kkokkkkffdaaacccggedddfddbfbjq.', '.oookoofcfdaaikkoookdddfdkokkir.', '.ooookofdcdakooooooojccdjooooo..',
      '..rqooobddbkifbbjjjjjdbjjjjbek..', '.babrooddddbfbrsrrjjjbfnjrrrrg..', '.jnfeooddbbfnsakrknjbfbnnakrkn..', '.jjnboofdbjjbfababjbdbdcnjbbaj..',
      '.jfjnomdbefbjbjjjjbdcdbdnjjjjf..', '.bannmmbdbjbbfbccbbcdccbnjbbfbj.', '.bbngmmfcfbaabbbcbbbdbbddnbeebb.', '..bnblmjdcdaecdbdbfjbbbbfcnfbbd.',
      '..bbjmmldcbdcdcdbjjcfbdacfpbbbf.', '...bbpmmbbdcdbdbjbjfbjbgbjnjfbb.', '...bdpmmjcbcbdjjbfbnoojjnogfjcj.', '.....plmjbjbdbpmmlmlmppppmlpjcj.',
      '......pmmjjfbpmllmjmlmlplmmlpip.', '......pllmjjbmmpspppppppppsmljp.', '......ppmmmjglpgjqhaaaaahqjmmjp.', '......pmpmmmjmmdbjnnaaaaojbpmpp.',
      '.......ppmmmmmmjbfdjjjjjjfcpmm..', '.......ppmpmmmmmgbbbdggbbfjplp..', '........pplmpmmmmbblmlmmjbmpmp..', '........ppmpmljmlljmplpmmjmmp...',
      '.........ppmlpmljmmlmpmplmllp...', '..........ppmpmmmlmmmmmmmmmpp...', '...........ppplpmmjmmmmmmpmp....', '............pppmmmlpmmmmmmpp....',
      '.............ppmpmppmpmpmpp.....', '...............ppppmplpppp......', '.................ppppppp........'] },
    adr: { peau: '#fccca3', yeux: [[25, 14, 19], [25, 26, 29]], pal: { a: '#fad4b1', b: '#fccda4', c: '#fdcca4', d: '#fccca3', e: '#fccca2', f: '#fbcca3', g: '#f4b792', h: '#e79c7c', i: '#e69b7a', j: '#cf7d67', k: '#a6665a', l: '#8d503e', m: '#61372f', n: '#5f362e', o: '#5e362e', p: '#3d2529', q: '#322028', r: '#312027', s: '#301f27', t: '#301e26' }, rangs: [
      '..............mnmllknomo.........', '...........mlkkkkkkkkkkolk.......', '.........omonmmqsqmokkllmll......', '.......mnnomnmnmmqrqmnkkonkl.....',
      '......ommmtmklllllmqnqmllqlnk....', '.....mmosqssqommolllqmsnlqkmk....', '....omsqssrssqrsqmolqnsmmsmnk....', '...mommnmmqsqnoqqqsmmsrqoqnpmm...',
      '...mmoqsnmnmosqqsrqqnmqsqqmkmnm..', '..onqssqsqssqskkkkqsqmomrkbbkqm..', '..mnqnnsqqkkkhiiiiiiinnmhbbbbkom.', '..nmomqqqkihiebfdddddbbdddbbbdom.',
      '.nmnnsmrkhhhbffddbbcbdbbbbbbbbipl', '.omqqmnmihhhfffdddddbbdcbbbbbbbpk', '.orqmmmkhihedddfddddddcdbdcdbbdhn', '.nqqmnniiihbddffdddfddcdddccbddfm',
      '.rsmsnnkihhhdffffdeddddddddbbbbbq', '.srosnoohhihbdffdbdddfbdddbbbbbbs', '.srsqonmkihhedddddddddcddbbdbbbbq', '.srrqsomkiihhddffddddccdbbcdbbdd.',
      '.sssrrqqihhhhdffdddddddbbdbbfddb.', '.srrrqrihhhhhksqsrstkebbbbekqsqk.', '.srrqqrhhhhhsrqsqrsqqifbbbkrqqsq.', 'ebeqqqrhihhkkiihiikkkkbbdhkkkiih.',
      'ikebtsqiihhhiikqqqrkkkhbbkkqrshh.', 'iikejqsiihhhhkqkkqkqkkibbkqkqkpi.', 'ihikiqsihhihhhiakkaaikhbbkakkaif.', 'igkkhqqhiihffdbfbfdhihibdihbebbb.',
      '.hkkhhqiihbfdddbhhhhbhhhbdihhbbb.', '.hhkhhqkihedddddfdbbdhhhdbhebbbb.', '..hhkimmhiifffdddbbdbhhhbdibbbbb.', '..ihihomiihdfddddddbbihhbehbbbbb.',
      '...ihiomkhhheddddddejjhheadhbbbb.', '.....qqomhhifdffddhhkhhheabkbbbh.', '......smmmihheffehebkjjhbddkhbdh.', '......smnmkiiibbhfedhmsqiimhdhb..',
      '.......nmmmkhheiolllmomqsqmnnhb..', '........mnnlmignoonmommonmnmmni..', '........nnnloijoqtkiiikkkiiqnml..', '........qonnomjnielllllllllbko...',
      '.......ksnnonnomiedbiiiiiibfmn...', '.........qononnnnebeeiiiiifbo....', '........hssmtmnnmieehnomnieko....', '.........kqsqntmmmieelmnmgio.....',
      '..........k.srqqmmmllllllnlo.....', '............k.sqqmnoolmolmo......', '................qqqnmmnnmnq......', '..................qqsmqmot.......'] },
    ced: { peau: '#f3b58b', yeux: [[23, 15, 19], [23, 26, 29]], pal: { a: '#f5c49f', b: '#f3b68b', c: '#f2b68b', d: '#f3b58b', e: '#f2b58b', f: '#f2b58a', g: '#f3b48a', h: '#e39874', i: '#dd8c6b', j: '#dd8b6a', k: '#dc8b6a', l: '#d07a62', m: '#b05a4f', n: '#6f403a', o: '#312027', p: '#2c1e27', q: '#2b1f26', r: '#2b1e26', s: '#2b1e25', t: '#2b1d26', u: '#2a1d25' }, rangs: [
      '............tppnnnnnnnp.........', '.........rptrprrptrppnnnn.......', '.......pqprprnurrprprpqpnnn.....', '......rpprunnptnnrptnrnprnnn....',
      '.....pruppnttpnrpnnnptpprpnnn...', '....urrtntptptrpptpttpttppurnn..', '...rqrpnprtptptpmmmjjjjijmpppn..', '...rqrtrrrpprmmmjicecccefckprpn.',
      '..rrrrrrrtmmijjbbddeceedbbegmrp.', '..rttrrtpmikiefdegdeeggebbddfmp.', '..rrrrrtmkiijfcegffedgdcbdcbbctp', '.urrrrttmiiiccceeffeecccccccbblp',
      '.trrrrtmkiiicfeecffecceecccedbbr', '.rrrttrmikiieggeeegfeeeeccddeccp', '.rrptrrmkkiigeffggfefggecedecedk', '.rrrrrpmkkiieffggffeeecceefceedk',
      '.trqrrrpkijiccffffceefceeccceccb', '.trrrtrrikkifeeeffgeffdedceeecbb', '.trttrrtjjijigefeggeeggdeeggfcbd', '.rttrrpmkkijjbfeggeeggdbddgbbdgb',
      '.trrqrriiiiijnnnnnnnhdcdebbnnnnh', '.tprrruiiiijnnnnputtmifdegmptonn', 'ccfpprrjjjimmjjijjmmmmgdbmmmiiim', 'kmectrpijiikjjmoooommmjbbmmpptii',
      'ikmgipujiiiimouaooapmmibbmaosaoi', 'ijjmippiiiijijcgbcdckmibblcgdbbi', 'kgmmmkmkkijcccgiiiibjijbbldiiibb', 'ihmmkiiijjceeedcdgdeijibblbdbbbd',
      '.hmmikikkiceeeceddcbjijbblgccddb', '.iimkiiikieecccedccdijibbgmccbbc', '..iimkikkidccbbbbcbimcbbacmbbbbc', '..iijiikjjkddddbdbkmhfbbggmmdbbb',
      '...jimkkkkjiddbbdjbmkoojjmobidbi', '......jkkkkjjfbbmfbbmmmmmmfbmjbi', '......kkkkkkmcjmbcbdfbijjbbbbmc.', '......mkkkkdmbmbbbgdbbgbbffbfmf.',
      '.......kjkkbmdmbommmmmmmmmmobmg.', '.......mkkibmbibloaaaaaaaaolfbi.', '........kkkgkbbbbkmmaaaaamlbbf..', '........mkkibidbbcdklllklkcbbk..',
      '.........mjiijdbcbdbdddggcbdc...', '..........mjjdkgdgdbcmmmmddgk...', '...........mjkkkdcecbdcceddc....', '............mkjkbcceecccedfk....',
      '..............mjjcdefcdddbc.....', '................mijdggggggi.....', '..................mjiijjij......'] }
  };
  const CASE = .57, D = 4;                         // CASE règle la taille des têtes ; D, la finesse de la toile
  const PEAU = { S: '#efb594', L: '#fbcfb2', s: '#d18e6e', p: '#ee9f86', W: '#ffffff', m: '#a34a42' };
  const TEINTES = {
    max: { ...PEAU, S: '#f3b5a4', s: '#d98877', H: '#b07f4e', h: '#d6a870', d: '#85592f', n: '#96622f', E: '#3f6d8f', b: '#bb5420', B: '#8d3a12', r: '#dc7634',
           haut: '#cdd1d4', haut2: '#a3a9ae', haut3: '#e4e7e8', bas: '#33436b', bas2: '#232f4e', signe: '#2456b8' },
    adr: { ...PEAU, S: '#e9ab87', L: '#f6c6a6', H: '#6b4327', h: '#8f6038', d: '#472a17', n: '#3d2415', E: '#3a6485', b: '#5a3b28', B: '#3b2417', r: '#6b4327',
           haut: '#1f5c3b', haut2: '#143f28', haut3: '#2f7a50', bas: '#33436b', bas2: '#232f4e', signe: '#2f9e55' },
    ced: { ...PEAU, S: '#d99b74', L: '#ebb891', s: '#b87a56', p: '#d08a68', H: '#2b2220', h: '#4a3d38', d: '#1a1413', n: '#2b2220', E: '#2b1c14',
           haut: '#2a3145', haut2: '#1b2030', haut3: '#434c66', bas: '#2a3145', bas2: '#1b2030' }
  };

  /* ---------- outils de dessin ---------- */
  const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };
  const R = Math.round, borne = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), doux = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  const couche = toile(LMAX * D, H * D), ombre = toile(LMAX * D, H * D), masse = toile(LMAX * D, H * D);
  const c = couche.getContext('2d'), o = ombre.getContext('2d'), m = masse.getContext('2d');
  for (const k of [c, o, m]) { k.scale(D, D); k.imageSmoothingEnabled = false; }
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
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, L, H); o.drawImage(couche, 0, 0, L * D, H * D, 0, 0, L, H);
      o.globalCompositeOperation = 'source-in'; o.fillStyle = bord; o.fillRect(0, 0, L, H);
      for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.drawImage(ombre, 0, 0, L * D, H * D, x, y, L, H); m.drawImage(ombre, 0, 0, L * D, H * D, x, y, L, H); }
    }
    g.drawImage(couche, 0, 0, L * D, H * D, 0, 0, L, H);
  };
  /* sur le fond bleu, un liseré clair d'un pixel détache les silhouettes, comme une vignette découpée */
  const lisere = () => {
    m.globalCompositeOperation = 'source-in'; m.fillStyle = '#edf3f4'; m.fillRect(0, 0, L, H); m.globalCompositeOperation = 'source-over';
    g.globalCompositeOperation = 'destination-over';
    for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(masse, 0, 0, L * D, H * D, x, y, L, H);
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
         tenue ('labo', 'tablier'), penche (décalage du buste), regard (sens de la tête, sinon f), tete [dx,dy], clin, chapeau, genoux (les deux genoux à terre) */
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
      if (q.genoux) { const tx = R(f > 0 ? bx - 4 : bx + 1); pt(tx, sy - 4, 3, 7, BLANC); pt(f > 0 ? tx : tx + 2, sy - 4, 1, 7, '#c9d1d4'); pt(tx + 1, sy - 1, 1, 1, T.signe); return; }   // à genoux, le pied est dressé sur sa pointe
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
      const F = FINES[qui];
      if (F) {
        const lg = F.rangs[0].length, ht = F.rangs.length, x0 = ex + tx - lg * CASE / 2, y0 = Math.round((ey + 2 + ty - ht * CASE) * D) / D;
        const px = Math.round(x0 * D) / D, cale = v => Math.round(v * CASE * D) / D;   // bords calés sur la toile, sans flou
        const u = (i, j, n, teinte) => { const a = ft > 0 ? i : lg - i - n, xa = cale(a), ya = cale(j); c.fillStyle = teinte; c.fillRect(px + xa, y0 + ya, cale(a + n) - xa, cale(j + 1) - ya); };
        F.rangs.forEach((rang, j) => [...rang].forEach((k, i) => { if (k !== '.') u(i, j, 1, F.pal[k]); }));
        if (q.clin) F.yeux.forEach(([j, a, b]) => { u(a, j, b - a + 1, F.peau); u(a, j + 1, b - a + 1, '#3a2226'); });
        if (q.chapeau) q.chapeau.fin(u, lg, F.yeux);
      } else map.forEach((rang, j) => [...rang].forEach((k, i) => {
        if (k === '.') return;
        if (q.clin && (k === 'E' || k === 'W') && (j === 11 || j === 12)) k = j === 12 ? 's' : 'S';
        pt(hx + (ft > 0 ? i : 20 - i), hyy + j, 1, 1, T[k]);
      }));
      if (q.chapeau && !F) q.chapeau(hx, hyy, f);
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
  const parquet = () => {};                          // le sol, c'est la page : un filet ou le bord d'un bloc
  const vapeur = (x, y, t, teinte = GRIS) => { g.fillStyle = teinte; for (let k = 0; k < 3; k++) { const v = (t * .5 + k / 3) % 1; if (v < .85) g.fillRect(R(x + Math.sin(v * 6 + k) * 2), R(y - v * 14), v < .5 ? 2 : 1, 2); } };
  const lunettes = (hx, hy, f) => { for (const d of f > 0 ? [7, 14] : [2, 9]) { pt(hx + d - 1, hy + 10, 5, 1, NOIR); pt(hx + d - 1, hy + 13, 5, 1, NOIR); pt(hx + d - 2, hy + 11, 1, 2, NOIR); pt(hx + d + 3, hy + 11, 1, 2, NOIR); } };

  /* les mêmes accessoires sur les visages fins : u(colonne, rang, longueur, teinte) */
  lunettes.fin = (u, lg, yeux) => {
    yeux.forEach(([j, a, b]) => { u(a - 2, j - 2, b - a + 5, NOIR); u(a - 2, j + 3, b - a + 5, NOIR); for (let k = -1; k < 3; k++) { u(a - 2, j + k, 1, NOIR); u(b + 2, j + k, 1, NOIR); } });
    u(yeux[0][2] + 2, yeux[0][0], yeux[1][1] - yeux[0][2] - 4, NOIR); u(5, yeux[0][0], yeux[0][1] - 7, NOIR);
  };

  /* alphabet de plomb, 3 × 5 */
  const ABC = {};                                   // cinq rangées de trois bits par lettre
  Object.entries({ A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
    0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71122', 8: '75757', 9: '75716', '-': '00700', '\'': '22000', '.': '00002', '&': '25257', '?': '61202' }).forEach(([k, v]) => ABC[k] = v);
  const lettre = (k, x, y, teinte, z = 1) => { const m = ABC[k]; if (m) [...m].forEach((r, j) => { for (let i = 0; i < 3; i++) if (+r & (4 >> i)) pt(x + i * z, y + j * z, z, z, teinte); }); };

  /* Le robot que peint Adrien, d'après la photo fournie par Maxime : une case = .75 pixel de dessin */
  const ROBOT = [
    '....................................................................', '.............................iiiiiiiii..............................',
    '.........................iiiiiiiiiiiiiiii...........................', '.......................iiiiiiihhhhhhhhiiiii.........................',
    '.....................iiiiiiihhhhhhhhhhhhiiii........................', '....................iiiiiiihhhhhhhhhhhhhhhiii.......................',
    '...................iiiiiihhhhhhhhhhhhhhhhhhhii......................', '..................iiiiiihhhhhhhhhhhhhhhhhhhhhii.....................',
    '.................iiiiiihhhhhhhhhhhhhhhhhhhhhhhhh....................', '.................iiiihhhhhhhhhhhhhhhhhhhhhhhhhggf...................',
    '................hiiihhhhhhhhhhhhhhhhhghhhhhhhhgff...................', '................iihiiihhhhhhhhhggggggghhhhhhhggfee..................',
    '................iihiiihhhhhhhgggggggggggghhhhhgfee..................', '................iihhhhhhhhggggggggggggggghhihhgfeee.................',
    '...............iihhhhihhhhggggggggffffggghiihhgfeee.................', '...............iihhhiihhggggggggffffffffghiiihfgede.................',
    '...............iihhhhhggggggfffffffffffefhiiihggfdee................', '...............iihhhhhggggggffffgggffffeegiiihgggdee................',
    '...............iihihhgggfggffffgggfffffeeghiihfggeee................', '...............iihhhhgggffffffggggffffeeeghiihffgdee................',
    '...............iihhhgggfffffffffffffeeeeegggihfffefed...............', '...............ihghhgffffeeeeeefffffeeeeefffhifffffee...............',
    '...............ihghgffeeeeeeeeeffeeeeeeeeffegigfffffe...............', '...............igfggfeeeedeeeffffeeeeeeeeeeeehhgffffe...............',
    '...............hgfffeeeeddeeeeeeeeeddddddddeeeggffffe...............', '...............ggffededdddddddddeeedddddccdddefggfffe...............',
    '...............gffedccccccddddddddddcccccddddddfggffe...............', '...............gfeddcbbbbccddddddddcccbcbbbbfddeggffe...............',
    '..............igfebbbbbaabccdededddccbcgyyiggedeggffe...............', '..............iggegyigcbaabcdeeddddccbggyaaggfdeggfeec..............',
    '..............hgegyaaygcbbbcdefeeedddccgyyygffeefffedc..............', '..............hgdggyyggcbbbcdefeggfgeddeeeegffeefffede..............',
    '..............igdddcccdcccccdfffhhhgddeefffffffffffedgf.............', '..............igeddddedccdccdfffhhhfdeeefffffffgfffechh.............',
    '..............igfeddddddddccdfffhhheeeeffffffffgfffedig.............', '..............igfeddddddddccefffhhheeeeeeffffffggffedig.............',
    '..............igffeeedddddcdeffgihifeeeeeffffffgggfeei..............', '..............igffeeeeedddcdfggghhhfeeeeeefffffggffefi..............',
    '...............gfffeeeddddcefgghhggfeeeeeeeffffgfffefi..............', '...............ggffeeeddddcfgggghgffeeeffffffffffffegi..............',
    '...............hggfeedddddcggggghgffeeeefggffffffgfdhi..............', '...............iggffeeedddchhhghhhgfeeeefffffffffgedi...............',
    '...............hfffeeedddcehgghhihheeffffffeeeefffeeh...............', '................gfeeeddddcegggghgggeeefffffeeeefgfef................',
    '................gffedddddddefffgedfeeefffeeeeefgffec................', '................fffedddddddbbdffdceffffffeeeeefgfee.................',
    '.................feedddddddddccddeefffffeeeeefggfee.................', '.................ffeddddddddddddeffffffeeeeeefggfee.................',
    '.................efeddddddddeeffgfffffeeeeeeeggffed.................', '..................ffeccddddeefgggfffffeeedeefggfee..................',
    '..................efedccdddefggggffffeeeedeefggfee..................', '...................ffdccdddeeeefeeeeeebbdddeggfee...................',
    '...................efeddcbbbbddedbbbbbbcdddfggede...................', '....................ffddcccbbbbbbbcdeeedddeggfee....................',
    '....................dfeddddeeffffeeeeeeeddfhged.....................', '.....................deeddddeffffeeeeeeddeghfed.....................',
    '......................eeeddddddeeeedeeeeeghgde......................', '......................ceeeddddddddddeeeefhhfe.......................',
    '.......................deedddddededddeefhhfde.......................', '........................ddddddeeeeeedeefhheda.......................',
    '........................cddeddeeefeeeefhgfeaaa......................', '.........................dddddefeeeeefghgebaaaa.....................',
    '........................caddddeeeeeeeeffeaiicaa.....................', '........................baaddddddddddefdaadgifaa....................',
    '.......................daaaacddddddddebaahddhidaa...................', '.......................aaaafabddddddcaaabidchghba...................',
    '......................gaaaeibaaaaabbbaaaceddiffhba..................', '......................eaabiieaaaaabbdaaaabeihifeiaf.................',
    '.....................iaaciihgbdaaaaafbbaabefiihffgb.................', '.....................cagiiihgddbaaaafcaabdefiiigffdd................',
    '....................ebhiiihgfgccdccecbcccddeghhhgffcf...............', '...................giiiiiggfffddcccebbcccddeghgfffffdii.............',
    '..................iiiiiiiihffgfdcccfccccdddeefffeffeefhi............'
  ];

  /* Place de chaque panneau de gare le long de la ligne, de 0 (gauche) à 1 (droite) : écarts inégaux, exprès */
  const GARES = [.08, .33, .7, 1], gare = (l, n) => R(118 + (l - 140) * GARES[n - 1]);

  /* ---------- les scènes ---------- */
  const SCENES = {
    /* Accueil : la grande horloge. Chacun tourne la manivelle d'un rouage ; les deux entraînent la couronne dentée,
       donc l'aiguille, et le temps gagné se colore en orange. Elle tourne seule, et plus vite quand on fait défiler. */
    rouages(e) {
      const A = -1.5708 + (e.anime ? e.t * .42 + e.r * .004 : .75), cx = 100, cy = 53, py = 70;
      const tour = ((A + 1.5708) % 6.2832 + 6.2832) % 6.2832;
      const engrene = x => { const b = Math.atan2(py - cy, x - cx); return -3 * A + 4 * b + Math.PI * 7 / 8; };   // dents dans les creux
      const ga = engrene(47), da = engrene(153);
      objet(() => { pt(83, 84, 5, 23, BOIS2); pt(112, 84, 5, 23, BOIS2); pt(74, 106, 52, 4, BOIS); pt(45, py, 5, 40, BOIS2); pt(151, py, 5, 40, BOIS2); pt(40, 107, 15, 3, BOIS); pt(146, 107, 15, 3, BOIS); });
      objet(() => {                                  // la couronne et ses vingt-quatre dents
        for (let k = 0; k < 24; k++) { const b = A + k * .2618; ligne(cx + Math.cos(b) * 37, cy + Math.sin(b) * 37, cx + Math.cos(b) * 42, cy + Math.sin(b) * 42, 4, CANARD2); }
        disque(cx, cy, 39, CANARD2); disque(cx, cy, 35, CANARD);
      });
      objet(() => {                                  // le cadran, et la part de temps gagnée
        disque(cx, cy, 32, PAPIER);
        for (let y = -27; y <= 27; y++) for (let x = -27; x <= 27; x++) if (x * x + y * y < 740 && ((Math.atan2(y, x) + 1.5708 + 6.2832) % 6.2832) < tour) pt(cx + x, cy + y, 1, 1, '#f6cd8b');
        for (let k = 0; k < 12; k++) { const b = k * .5236, gros = k % 3 === 0; pt(cx + Math.cos(b) * 28 - (gros ? 1 : 0), cy + Math.sin(b) * 28 - (gros ? 1 : 0), gros ? 3 : 2, gros ? 3 : 2, NOIR); }
        const h = A / 12 - 2.2; ligne(cx, cy, cx + Math.cos(h) * 15, cy + Math.sin(h) * 15, 4, CANARD);
        ligne(cx, cy, cx + Math.cos(A) * 24, cy + Math.sin(A) * 24, 3, NOIR); disque(cx, cy, 3, ORANGE);
      });
      roue(47, py, 13, 8, ga, ORANGE, OR2); roue(153, py, 13, 8, da, ORANGE, OR2);
      const tourner = (qui, x, f, rx, a, d) => {
        const mx = rx + Math.cos(a) * 8, my = py + Math.sin(a) * 8;
        objet(() => { ligne(rx, py, mx, my, 3, GRIS); disque(rx, py, 2, GRIS2); pt(mx - 2, my - 2, 5, 5, BOIS); });
        bonhomme(qui, x, { f, main: [mx, my], main2: [mx - f, my - 2], penche: f * (2 + Math.cos(a) * f * 2), pieds: [[-7, 0], [6, 0]], clin: clin(e.t, d), coude: 1 });
      };
      tourner('max', 24, 1, 47, ga, 0); tourner('adr', 176, -1, 153, da, 2);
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
    /* Contact : la machine à composer de Church (1822). Clavier à trois rangs, deux magasins de caractères inclinés,
       leviers et contrepoids. Chaque lettre frappée monte se poser dans le cartouche. */
    imprimerie(e) {
      const mot = e.mot, n = borne(Math.floor(e.v), 0, mot.length), f = borne(e.v - n), ph = e.actif ? e.t * 9 : 0, va = e.actif ? Math.max(0, Math.sin(ph)) : 0, vb = e.actif ? Math.max(0, -Math.sin(ph)) : 0;
      const NUIT = '#3b2618', PLOMB = '#d5dadb', bal = e.actif ? Math.sin(e.t * 4) * 2 : 0;
      const pas = 9, larg = Math.max(mot.length * pas, 54), cl = larg + 9, x0 = R(100 - mot.length * pas / 2), c0 = R(100 - cl / 2);
      /* bâti : traverses, montants, patins */
      objet(() => { pt(66, 98, 68, 4, BOIS2); pt(60, 27, 80, 6, BOIS); pt(60, 27, 80, 1, BOIS3); for (const x of [62, 131]) { pt(x, 33, 7, 72, BOIS2); pt(x, 33, 2, 72, BOIS); } });
      for (const x of [65, 134]) objet(() => { pt(x - 6, 101, 13, 3, BOIS); pt(x - 11, 104, 23, 6, BOIS2); pt(x - 11, 104, 23, 1, BOIS3); });
      /* contrepoids */
      objet(() => { pt(91, 88, 18, 8, GRIS2); pt(100 + bal * .3, 96, 1, 6, BOIS3); pt(98 + bal * .5, 100, 6, 7, NOIR); pt(99 + bal * .5, 101, 1, 5, GRIS2); });
      /* les deux magasins, leurs rainures et le plomb qui baisse */
      for (const [x, g0] of [[72, 0], [101, 5]]) objet(() => {
        for (let j = 0; j < 46; j++) { const d = R(j * .06); pt(x + d, 36 + j, 25, 1, PAPIER); pt(x + d, 36 + j, 1, 1, BOIS); pt(x + d + 24, 36 + j, 1, 1, BOIS); for (let k = 0; k < 7; k++) pt(x + d + 3 + k * 3, 36 + j, 1, 1, j > 9 + ((k + g0) * 5) % 9 + R(n * .4) ? NOIR : '#cbbf9f'); }
      });
      /* coulisse, leviers et couloir courbe */
      objet(() => { pt(69, 60, 62, 4, BOIS); pt(69, 60, 62, 1, BOIS3); });
      objet(() => { ligne(84, 33, 78 + bal, 60, 2, GRIS2); ligne(116, 33, 122 + bal, 60, 2, GRIS2); disque(84, 33, 2, ORANGE); disque(116, 33, 2, ORANGE); });
      objet(() => { for (let k = 0; k <= 12; k++) { const v = k / 12 * 1.571; pt(94 + Math.sin(v) * 14, 76 - Math.cos(v) * 0 - (1 - Math.cos(v)) * 13, 4, 3, ORANGE); } });
      if (e.actif) objet(() => { const v = (e.t * 3 % 1) * 1.571; pt(94 + Math.cos(v) * 14, 76 - (1 - Math.sin(v)) * 13, 3, 3, BLANC); });
      /* clavier à trois rangs */
      objet(() => { for (let r = 0; r < 3; r++) { pt(74 - r * 2, 81 + r * 4, 52 + r * 4, 4, r % 2 ? BOIS : BOIS2); } pt(68, 92, 64, 2, BOIS3); });
      objet(() => { for (let r = 0; r < 3; r++) for (let k = 0; k < 13 + r; k++) { const bas = e.actif && (k * 7 + r * 5 + Math.floor(e.t * 7)) % 11 === 0 ? 1 : 0; pt(76 - r * 2 + k * 3.85, 79 + r * 4 + bas, 2, 2, bas ? ORANGE : BLANC); } }, null);
      /* le cartouche, posé sur la traverse */
      objet(() => { for (const x of [84, 113]) pt(x, 22, 3, 6, OR2); });
      objet(() => { pt(c0 + 2, 1, cl - 4, 22, ORANGE); pt(c0, 3, cl, 18, ORANGE); pt(c0 + 2, 1, cl - 4, 1, '#ffc46b'); pt(c0 - 3, 9, 3, 6, OR2); pt(c0 + cl, 9, 3, 6, OR2); pt(c0 + 2, 3, cl - 4, 18, NUIT); for (const [x, y] of [[2, 3], [cl - 4, 3], [2, 19], [cl - 4, 19]]) pt(c0 + x, y, 2, 2, ORANGE); });
      const plomb = (i, y, t) => { pt(x0 + i * pas, y, 8, 14, t); lettre(mot[i], x0 + 1 + i * pas, y + 2, NOIR, 2); };
      objet(() => { for (let i = 0; i < n; i++) if (mot[i] !== ' ') plomb(i, 5, PLOMB); }, null);
      if (n < mot.length && e.v > 0 && mot[n] !== ' ') objet(() => plomb(n, mix(30, 5, doux(f)), ORANGE));
      bonhomme('max', 49, { f: 1, tenue: 'tablier', penche: 3, main: [70, 83 - va * 5], main2: [77, 80 - vb * 5], pieds: [[-6, 0], [4, 0]], clin: clin(e.t, 0), tete: [0, 0] });
      bonhomme('adr', 151, { f: -1, tenue: 'tablier', penche: -3, main: [130, 83 - vb * 5], main2: [123, 80 - va * 5], pieds: [[-6, 0], [4, 0]], clin: clin(e.t, 2) });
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
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = l; g.fillRect(0, 30, ix, 72);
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
      const m0 = [x - 7 * f, SOL - 21], me = [x - 9, 66], mt = [tx - 4, 62];
      const main = tend > .02 && oreille < .02 ? [mix(m0[0], mt[0], tend), mix(m0[1], mt[1], tend)] : oreille > 0 ? [mix(mt[0], me[0], oreille), mix(mt[1], me[1], oreille)] : m0;
      const ph = x * .2 * f;
      const [ux, uy] = bonhomme('adr', x, { f, pieds: marcheur ? marche(ph) : [[-5, 0], [5, 0]], main: marcheur ? [x - 4 * f + Math.sin(ph) * 7, SOL - 23] : main, main2: marcheur ? [x + 5 * f - Math.sin(ph) * 7, SOL - 23] : oreille > .95 ? [x + 13, SOL - 34 - parle * 5] : undefined,
        coude: oreille > .5 ? -1 : 1, penche: tend * 2, tete: [0, sonne && t < 2.9 ? -1 : parle * .8], clin: clin(e.t, 2) });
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
      const haut = R(mix(39, 78, bas) + souffle), h = R(mix(53, 21, bas)), CUIR = '#9a5230', CUIR2 = '#6f371d', CUIR3 = '#bd7148';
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
    /* Nos principes : la salle des coffres. Adrien tourne le volant, tire la porte, la repousse et la verrouille ;
       Maxime, à genoux, glisse un dossier dans un carton et le referme. Le défilement fait avancer la scène. */
    coffre(e) {
      const D = 16, u = e.t + e.r / 200, t = e.anime ? (u % D + D) % D : 5.8;
      const ouvre = phase(t, 3.6, 5.6) - phase(t, 9, 11), a = (phase(t, .6, 3.4) - phase(t, 11.2, 14)) * 5;
      parquet(4, 196);
      objet(() => { pt(14, 60, 34, 50, BOIS); for (let k = 0; k < 3; k++) { pt(17, 64 + k * 15, 28, 12, BOIS3); pt(27, 69 + k * 15, 8, 2, NOIR); } });
      objet(() => { pt(76, 26, 74, 84, GRIS2); pt(80, 30, 66, 80, '#97a2a5'); for (let k = 0; k < 6; k++) { pt(77, 34 + k * 13, 2, 2, NOIR); pt(147, 34 + k * 13, 2, 2, NOIR); } });
      /* l'intérieur : trois étagères de boîtes et de classeurs */
      objet(() => {
        disque(113, 68, 31, GRIS2); disque(113, 68, 28, '#0b2c34');
        for (const [y, w] of [[60, 26], [78, 26], [91, 15]]) pt(113 - w, y, 2 * w + 1, 2, GRIS2);
        for (const [x, y, l, h, t1, t2] of [[99, 49, 13, 11, BOIS3, BOIS], [114, 47, 4, 13, ORANGE, OR2], [119, 47, 4, 13, CANARD2, CANARD], [124, 50, 4, 10, PAPIER, GRIS],
          [92, 66, 4, 12, CANARD2, CANARD], [97, 66, 4, 12, PAPIER, GRIS], [103, 67, 14, 11, BOIS3, BOIS], [119, 67, 14, 11, BOIS3, BOIS], [103, 83, 9, 8, BOIS3, BOIS], [114, 82, 4, 9, ORANGE, OR2], [119, 82, 4, 9, PAPIER, GRIS]]) {
          pt(x, y, l, h, t1); pt(x, y, l, 2, t2); if (l > 8) pt(x + R(l / 2) - 2, y + 5, 5, 2, PAPIER);
        }
      });
      /* la porte pivote sur son bord gauche : k est sa largeur apparente, s son épaisseur visible */
      const k = Math.cos(ouvre * 1.33), s = Math.sin(ouvre * 1.33), px = 82 + 31 * k;
      const ovale = (x, r, teinte) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - j * j) * k); pt(R(x) - w, 68 + j, 2 * w + 1, 1, teinte); } };
      objet(() => { for (let d = R(6 * s); d > 0; d--) ovale(px + d, 31, d > 4 ? GRIS2 : GRIS); ovale(px, 31, CANARD); ovale(px, 28, CANARD2); ovale(px, 26, CANARD);
        for (let n = 0; n < 8; n++) { const b = n * .785; if (k > .5) disque(px + Math.cos(b) * 23 * k, 68 + Math.sin(b) * 23, 1, CLAIR); else pt(px + Math.cos(b) * 23 * k, 67 + Math.sin(b) * 23, 1, 3, CLAIR); } });
      const vx = px - 4 * s, vol = (b, r) => [vx + Math.cos(b) * r * k, 68 + Math.sin(b) * r];
      objet(() => {
        if (s > .3) ligne(px, 68, vx, 68, 4, OR2);
        for (let n = 0; n < 3; n++) { const b = a + n * 1.047; ligne(...vol(b, -15), ...vol(b, 15), 3, ORANGE); }
        for (let b = 0; b < 6.283; b += .04) { pt(...vol(b, 14), 1, 1, OR2); pt(...vol(b, 13), 1, 1, ORANGE); }
        ovale(vx, 4, OR2);
      });
      const tourne = (t > .6 && t < 3.4) || (t > 11.2 && t < 14), bouge = ouvre > .01 && ouvre < .99, x = 82 - 17 * ouvre;
      const b = (a % 1.047 + 1.047) % 1.047 + 2.6, m1 = vol(b, 14), m2 = vol(b + .55, 14);
      bonhomme('adr', x, { f: 1, main: m1, main2: m2, penche: 1 + (tourne ? Math.sin(a * 3) : 0) + (bouge ? (t < 7 ? -2 : 2) : 0), clin: clin(e.t, 2), pieds: bouge ? marche((82 - x) * .37).map(([dx, dy]) => [dx * .8, dy * .7]) : [[-7, 0], [6, 0]] });

      /* le carton de Maxime : bx son bord gauche, by son bord haut ; rd et rg, les rabats droit et gauche (0 ouvert, 1 fermé) */
      const bx = 151, by = 95, lb = 20, rouvre = phase(t, 14.4, 15.5);
      const rd = phase(t, 3.4, 4.6) - rouvre, rg = phase(t, 5, 6.4) - rouvre;
      const bout = (h, sens, v) => { const w = mix(-.9, Math.PI, v); return [h - sens * Math.cos(w) * 9, by - Math.abs(Math.sin(w)) * 9]; };   // du dehors vers le dedans
      const D1 = bout(bx + lb, -1, rd), G1 = bout(bx, 1, rg);
      const cherche = phase(t, .2, 1.1) - phase(t, 1.2, 2), plonge = phase(t, 2, 2.8), porte = t > 1.1 && t < 2.8;
      const lache = phase(t, 2.8, 3.4), appuie = phase(t, 6.6, 7.2) - phase(t, 13.6, 14.4);
      const tape = appuie * Math.max(0, Math.sin(e.t * 5)) * (t < 9.6 ? 2 : 0), souffle = Math.sin(e.t * 1.4) * .5;
      const haut = [164, mix(80, 90, plonge)], repos = [168, 92];
      let main = t < 2.8 ? [mix(haut[0], 190, cherche), mix(haut[1], 96, cherche)] : [mix(mix(haut[0], D1[0], lache), repos[0], phase(t, 4.6, 5.2)), mix(mix(haut[1], D1[1], lache), repos[1], phase(t, 4.6, 5.2))];
      const revient = phase(t, 15.4, 16);
      if (t > 6.6) main = [mix(mix(repos[0], D1[0], rouvre), 164, revient), mix(mix(repos[1] - tape, D1[1], rouvre), 80, revient)];
      const tient = phase(t, 4.4, 5), pousse = tient - phase(t, 6.4, 7) + phase(t, 13.8, 14.4) * (1 - phase(t, 15.5, 16));
      const main2 = [mix(158, G1[0], pousse), mix(92 - tape, G1[1], pousse)];
      if (porte) objet(() => { const [dx, dy] = main; pt(dx - 9, dy - 3, 11, 13, ORANGE); pt(dx - 9, dy - 3, 11, 2, OR2); pt(dx - 7, dy + 1, 6, 2, PAPIER); });
      objet(() => {
        pt(bx, by, lb, 110 - by, BOIS3); pt(bx, by, lb, 2, BOIS); pt(bx + 6, by + 6, 8, 4, PAPIER);
        ligne(bx + lb - 1, by - 1, D1[0], D1[1], 2, BOIS); ligne(bx, by - 1, G1[0], G1[1], 2, BOIS);
      });
      bonhomme('max', 181, { f: -1, genoux: true, hanche: 14, pieds: [[-11, 0], [-8, 0]], main, main2, penche: -2 - 4 * pousse - 2 * appuie + 3 * cherche, tete: [0, 1 + souffle * .5 + tape * .4], clin: clin(e.t, 0) });
    },
    /* Comment ce site est fait : le portrait au pixel. */
    peintres(e) {
      const ENCRES = { '.': CANARD, a: NOIR, b: '#35474d', c: '#566a70', d: '#75898e', e: '#93a5a9', f: '#afbfc2', g: '#cbd7d9', h: '#e6eded', i: BLANC, y: '#3f8fc4' };
      const Z = .75, B = 3, lg = ROBOT[0].length, ht = ROBOT.length, tot = Math.ceil(ht / B) * lg, n = Math.floor(borne(e.v / 100) * tot);   // des touches hautes de B cases, en aller-retour, de bas en haut
      parquet(4, 196);
      objet(() => { ligne(98, 20, 82, 109, 3, BOIS2); ligne(112, 20, 130, 109, 3, BOIS2); pt(76, 84, 60, 4, BOIS); });
      objet(() => { pt(77, 24, 58, 60, BLANC); });
      objet(() => ROBOT.forEach((rang, j) => { const b = Math.floor((ht - 1 - j) / B); for (let i = 0; i < lg; i++) if (b * lg + (b % 2 ? lg - 1 - i : i) < n) { c.fillStyle = ENCRES[rang[i]]; c.fillRect(80.5 + i * Z, 26.5 + j * Z, Z, Z); } }), null);
      const k = Math.min(n, tot - 1), b = Math.floor(k / lg), px = 80 + (b % 2 ? lg - 1 - k % lg : k % lg) * Z, py = 26 + Math.max(ht - (b + 1) * B, 0) * Z, fini = n >= tot;
      const haut = borne((78 - py) / 48) * 22;
      objet(() => { ligne(140, 109, 152, 58, 2, BOIS2); ligne(168, 109, 158, 58, 2, BOIS2); for (let j = 0; j < 5; j++) pt(142 + j * 2.2, 100 - j * 9, 25 - j * 4, 2, BOIS3); });
      const main = fini ? [142, 74] : [Math.max(px + 14, 133), py + 4];
      bonhomme('adr', 153, { f: -1, sol: R(SOL - haut), main, main2: [146, 84 - haut], clin: clin(e.t, 2) });
      if (!fini) objet(() => { ligne(main[0], main[1], px + 3, py + 1, 1, BOIS); pt(px + 1, py, 3, 2, ORANGE); });
      bonhomme('max', 34, { f: 1, main: [40, 88], main2: [48, 88], pieds: [[-5, 0], [7, 0]], clin: clin(e.t, 0), tete: [0, Math.sin(e.t * 1.5) * .6] });
    },
    /* Accessibilité : le pneumatique. La capsule file dans le tube, de Maxime à Adrien, puis revient. */
    pneumatique(e) {
      const D = 17, t = e.anime ? e.t % D : 4.3, xa = 58, xb = 142, yh = 20, yb = 76, LT = 2 * (yb - yh) + xb - xa;
      const pose = phase(t, .8, 1.7), va = borne((t - 2) / 3.4), prendA = phase(t, 5.6, 6.4), litA = phase(t, 6.4, 7) - phase(t, 8.4, 9), rendA = phase(t, 9, 9.8), re = borne((t - 10.1) / 3.4), prendM = phase(t, 13.7, 14.5), litM = phase(t, 14.5, 15.1) - phase(t, 16.4, 17);
      const chemin = v => { const d = v * LT; return d < yb - yh ? [xa, yb - d, 0] : d < yb - yh + xb - xa ? [xa + d - (yb - yh), yh, 1] : [xb, yh + d - (yb - yh) - (xb - xa), 0]; };
      const chezM = t < 1.7 || t > 13.7, chezA = t > 5.6 && t < 9.8, km = t < 1.7 ? pose : 1 - prendM, ka = t < 9 ? 1 - prendA : rendA;
      const mm = chezM ? [mix(47, 52, km), mix(84, 77, km)] : [43, 88], ma = chezA ? [mix(153, 148, ka), mix(84, 77, ka)] : [157, 88];
      objet(() => { pt(xa, yh - 5, xb - xa, 11, '#a9cdd4'); for (const x of [xa, xb]) { pt(x - 5, yh, 11, yb - yh - 6, '#a9cdd4'); disque(x, yh, 5, '#a9cdd4'); } pt(xa, yh - 3, xb - xa, 2, BLANC); for (const x of [xa, xb]) pt(x - 3, yh + 2, 2, yb - yh - 10, BLANC); });
      if (!chezM && !chezA) {
        const v = t < 5.6 ? va : 1 - re, [x, y, h] = chemin(v);
        g.fillStyle = BLANC; if (v > 0 && v < 1) for (let k = 1; k < 4; k++) { const [q, z] = chemin(borne(v - (t < 5.6 ? 1 : -1) * (.03 + k * .025))); g.fillRect(R(q), R(z), 2, 2); }
        objet(() => { if (h) { pt(x - 6, y - 3, 13, 7, ORANGE); pt(x - 6, y - 3, 2, 7, OR2); pt(x + 5, y - 3, 2, 7, OR2); } else { pt(x - 3, y - 6, 7, 13, ORANGE); pt(x - 3, y - 6, 7, 2, OR2); pt(x - 3, y + 5, 7, 2, OR2); } });
      }
      for (const x of [xa + 14, 100, xb - 14]) objet(() => { pt(x - 1, yh - 7, 3, 15, OR2); });
      for (const x of [xa, xb]) objet(() => { pt(x - 7, yb - 8, 15, 4, ORANGE); pt(x - 7, yb + 8, 15, 26, CANARD); pt(x - 8, yb + 7, 17, 3, ORANGE); pt(x - 4, yb + 15, 9, 9, PAPIER); ligne(x, yb + 19, x + (t % .4 > .2 && !chezM && !chezA ? 2 : -2), yb + 17, 1, NOIR); pt(x - 8, 107, 17, 3, CANARD2); });
      const feuille = (x, y) => objet(() => { pt(x - 6, y - 12, 13, 14, PAPIER); for (let k = 0; k < 4; k++) pt(x - 4, y - 10 + k * 3, k === 3 ? 5 : 9, 1, CANARD); });
      const tient = (x, y) => objet(() => { pt(x - 3, y - 7, 7, 12, ORANGE); pt(x - 3, y - 7, 7, 2, OR2); pt(x - 3, y + 4, 7, 2, OR2); });
      const [ax, ay] = bonhomme('max', 30, { f: 1, main: mm, main2: [mix(38, 48, litM), mix(89, 68, litM)], penche: chezM ? km * 2 : 0, clin: clin(e.t, 0) });
      const [bx, by] = bonhomme('adr', 170, { f: -1, main: ma, main2: [mix(162, 152, litA), mix(89, 68, litA)], penche: chezA ? -ka * 2 : 0, clin: clin(e.t, 2) });
      if (chezM) tient(ax + 1, ay); if (chezA) tient(bx - 1, by);
      if (litM > .5) feuille(50, 66); if (litA > .5) feuille(150, 66);
    },
    /* Nouveautés : la rotative. Maxime tourne la manivelle, le journal sort, Adrien le brandit puis le range dans sa besace.
       Le titre de une est l'éditeur d'une annonce affichée (e.mot : noms séparés par « & »). « Charger plus » accélère tout (e.r). */
    rotative(e) {
      const D = 15, X = R(L / 2 - 103), u = e.anime ? e.t + e.r / 65 : 7, t = u % D, A = u * .9;
      const noms = e.mot.split('&').filter(Boolean), nom = (noms[Math.floor(u / D) % noms.length] || 'SOCIAL').slice(0, 9);
      const py = 72, CUIR = '#9a5230', CUIR2 = '#6f371d';
      const texte = (x, y, l) => pt(x, y, l, 1, GRIS2);
      /* bâti */
      objet(() => { pt(X + 70, 101, 74, 9, CANARD); pt(X + 70, 101, 74, 1, CANARD2); pt(X + 72, 22, 6, 80, CANARD); pt(X + 124, 22, 6, 80, CANARD); pt(X + 72, 22, 1, 80, CANARD2); pt(X + 124, 22, 1, 80, CANARD2); pt(X + 69, 19, 64, 5, CANARD); pt(X + 69, 19, 64, 1, CANARD2); });
      objet(() => { pt(X + 77, 37, 12, 3, GRIS2); pt(X + 111, 46, 14, 3, GRIS2); pt(X + 111, 71, 14, 3, GRIS2); });   // axes
      /* bobine, puis la bande de papier : blanche avant les cylindres, imprimée après */
      objet(() => { pt(X + 98, 37, 3, 24, PAPIER); pt(X + 98, 58, 36, 3, PAPIER); });
      const file = (u * 9) % 6;
      objet(() => { for (let x = 112 + file; x < 132; x += 6) pt(X + x, 59, 3, 1, NOIR); }, null);
      objet(() => { const x = X + 88, y = 38; disque(x, y, 12, PAPIER); cercle(x, y, 9, '#d9d2bd'); cercle(x, y, 6, '#d9d2bd'); disque(x, y, 3, BOIS2); for (const k of [0, 3.1416]) pt(x + Math.cos(A + k) * 7, y + Math.sin(A + k) * 7, 2, 2, GRIS); });
      /* les deux cylindres */
      for (const [y, c1, c2, s] of [[47, ORANGE, OR2, 1], [72, CANARD2, CANARD, -1]]) objet(() => {
        const x = X + 111; disque(x, y, 10, c1); cercle(x, y, 9, c2); for (let k = 0; k < 6; k++) { const b = s * A * 1.4 + k * 1.0472; pt(x + Math.cos(b) * 6 - 1, y + Math.sin(b) * 6 - 1, 2, 2, c2); } disque(x, y, 2, NOIR);
      });
      /* plieuse et table de sortie */
      objet(() => { pt(X + 132, 52, 14, 20, ORANGE); pt(X + 132, 52, 14, 2, '#f6cd8b'); pt(X + 135, 58, 8, 5, OR2); pt(X + 142, 68, 4, 4, NOIR); });
      objet(() => { pt(X + 148, 87, 26, 3, BOIS3); pt(X + 148, 89, 26, 1, BOIS2); pt(X + 151, 90, 3, 20, BOIS2); pt(X + 168, 90, 3, 20, BOIS2); });
      /* engrenages et manivelle */
      roue(X + 75, py, 10, 8, -A * 1.25 + .2, CANARD2, CANARD); roue(X + 47, py, 13, 10, A, ORANGE, OR2);
      objet(() => { pt(X + 44, py + 16, 6, 22, BOIS2); pt(X + 39, 107, 16, 3, BOIS); });
      const mx = X + 47 + Math.cos(A) * 8, my = py + Math.sin(A) * 8;
      objet(() => { ligne(X + 47, py, mx, my, 3, GRIS); disque(X + 47, py, 2, GRIS2); pt(mx - 2, my - 2, 5, 5, BOIS); });
      const fier = t > 5.4 && t < 9.4;
      bonhomme('max', X + 24, { f: 1, main: [mx, my], main2: [mx - 1, my - 2], penche: 2 + Math.cos(A) * 2, pieds: [[-7, 0], [6, 0]], clin: clin(e.t, 0), tete: [0, fier ? -1 : 0] });
      /* le journal plié glisse sur la table */
      const plie = (x, y) => objet(() => { pt(x - 9, y - 5, 18, 5, PAPIER); pt(x - 7, y - 4, 10, 1, NOIR); texte(x - 7, y - 2, 13); });
      const sort = phase(t, 1.2, 2.8);
      if (t > 1.2 && t < 4) plie(X + mix(150, 162, sort), mix(75, 87, sort));
      /* Adrien : tend la main, lève le journal, l'agite, le range */
      const prend = phase(t, 2.8, 4), leve = phase(t, 4, 5.4), range = phase(t, 9.6, 11.2), repos = phase(t, 11.4, 12.4);
      const agite = e.anime && fier ? Math.sin((t - 5.4) * 3.1) * phase(t, 5.4, 6) * (1 - phase(t, 8.8, 9.4)) : 0;
      const P = [[182, 89], [170, 83], [172, 54], [197, 83], [182, 89]];
      let hx = P[0][0], hy = P[0][1];
      [prend, leve, range, repos].forEach((v, i) => { hx = mix(hx, P[i + 1][0], i === 2 ? v * v * v : v); hy = mix(hy, P[i + 1][1], v); });
      hx += X + agite * 1.5; hy += agite;
      const ax = X + 190, crie = fier && Math.sin((t - 5.4) * 6.2) > -.2;
      bonhomme('adr', ax, { f: -1, main2: [hx, hy], main: [ax + 9, 88], penche: -3 * prend * (1 - leve), clin: clin(e.t, 2), tete: [0, crie ? -1 : 0] });
      /* le journal en main : plié, puis ouvert */
      if (t >= 4 && t <= 11.2) {
        const v = phase(t, 4.5, 5.4) * (1 - phase(t, 9.6, 10.5)), l = R(mix(18, 38, v)), h = R(mix(6, 30, v)), x = R(hx + mix(3 - l, -l / 2, range ** 3)), y = R(hy + 2 - h);
        objet(() => {
          pt(x, y, l, h, PAPIER);
          if (v < .95) { pt(x + 2, y + 1, l - 6, 1, NOIR); return; }
          const z = nom.length * 4 - 1; [...nom].forEach((k, i) => lettre(k, x + R((l - z) / 2) + i * 4, y + 3, NOIR));
          pt(x + 2, y + 10, l - 4, 1, NOIR); pt(x + 3, y + 13, 14, 10, CLAIR); disque(x + 10, y + 18, 3, ORANGE);
          for (let k = 0; k < 6; k++) texte(x + 20, y + 13 + k * 2, k % 3 === 2 ? 9 : 15);
          texte(x + 3, y + 25, 14); texte(x + 3, y + 27, 10); texte(x + 20, y + 25, 15); texte(x + 20, y + 27, 11);
        });
        if (range < .6) objet(() => pt(hx - 1, hy - 1, 4, 4, '#e9ab87'));
      }
      /* besace */
      if (t > 11.2 || t < 2.8) objet(() => { pt(ax + 3, 82, 9, 4, PAPIER); texte(ax + 4, 84, 6); });
      objet(() => { ligne(ax - 5, 70, ax + 6, 88, 2, CUIR2); pt(ax + 1, 86, 14, 11, CUIR); pt(ax + 1, 86, 14, 4, CUIR2); pt(ax + 7, 89, 2, 3, ORANGE); });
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
    k.width = L * D; k.height = H * D;
    const n = +(k.dataset.n || 0);
    return { k, fonce: !k.closest('.clair'), L: 200, sens: 1, nom: k.dataset.scene, x: k.getContext('2d'), vu: false, t: Math.random() * 3, r: 0, cible: 0, q: 0, v: 0, n, p: 0, mot: plombs(k.dataset.mot || ''), touche: -9 };
  });
  if (!scenes.length) return;
  scenes.forEach(s => { if (s.nom === 'imprimerie') s.v = -2.5; });   // une seconde d'attente avant la première lettre

  const tailler = () => scenes.forEach(s => {
    const dpr = devicePixelRatio || 1, e = Math.max(Math.round(TAILLE * dpr), 1) / dpr;
    if ('large' in s.k.dataset) { s.L = Math.min(Math.floor(s.k.parentElement.clientWidth / e) || 200, LMAX); if (s.k.width !== s.L * D) s.k.width = s.L * D; }
    s.k.style.width = s.L * e + 'px'; s.k.style.height = H * e + 'px';
  });
  const avance = s => { const b = s.k.getBoundingClientRect(); s.p = borne((innerHeight - b.top) / (innerHeight + b.height)); };
  const peindre = s => {
    g = s.x; L = s.L; g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, L, H); m.clearRect(0, 0, L, H); fils = s.fonce ? CLAIR : GRIS2;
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
      if (s.nom === 'imprimerie') s.v = Math.min(s.mot.length, s.v + d * 2.6);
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

  /* Accueil : ouvrir un volet accélère la grande horloge */
  scenes.filter(s => s.nom === 'rouages').forEach(s => s.k.addEventListener('etape', () => { s.elan = 260; }));

  /* Nouveautés : la une porte le nom des éditeurs affichés ; « Charger plus » accélère la rotative */
  scenes.filter(s => s.nom === 'rotative').forEach(s => {
    s.t = 0;
    s.k.addEventListener('titres', ev => { s.mot = ev.detail.map(x => plombs(x).replace(/&/g, '')).join('&'); s.t = 0; s.r = s.cible = 0; tailler(); peindre(s); });
    s.k.addEventListener('etape', () => { s.elan = 260; });
  });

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
