/* Pixel sprites, all drawn in code. 1 grid cell = 1 canvas pixel; scaled up with nearest-neighbour. */
const Spr = (() => {
  const PAL = {
    angel: { k:'#0d0d14', b:'#22222c', g:'#454b5a', w:'#a9cfe3', p:'#1f3a5a', y:'#f5c518', t:'#b0226a', s:'#eeeeee', h:'#2e2e3a', o:'#f08a24', R:'#ff2a2a' },
    wiz:   { k:'#101018', W:'#ffffff', B:'#29a8e8', r:'#9b1c1c', G:'#4be04b', L:'#d6ffd6', e:'#111111', H:'#55555e', y:'#f5c518' },
    frog:  { k:'#102a10', g:'#5fbf5f', w:'#ffffff', e:'#111111', p:'#f4a6a6', d:'#2f7a2f' }
  };
  const ANGEL = [
    "..h..............h..",
    ".hhh............hhh.",
    ".hhhh..........hhhh.",
    "..hhhh........hhhh..",
    "...hkkkkkkkkkkkkh...",
    "..kggggggggggggggk..",
    "..kggggggggggggggk..",
    "..kgkkkkkggkkkkkgk..",
    "..kgkwwwkggkwwwkgk..",
    "..kgkwpwkggkwpwkgk..",
    "..kgkwwwkggkwwwkgk..",
    "..kgkkkkkggkkkkkgk..",
    "..kggggggggggggggk..",
    "..kbbbbbssssbbbbbk..",
    "..kbbbbbsttsbbbbbk..",
    "..kbbbbbbttbbbbbbk..",
    "..kbbbbbbyybbbbbbk..",
    "..kbbbbbbbbbbbbbbk..",
    "..kbbbbbbyybbbbbbk..",
    "..kbbbbbbbbbbbbbbk..",
    "..kbbbbbbbbbbbbbbk..",
    "..kkkkkkkkkkkkkkkk..",
    "...kbbk......kbbk...",
    "...kkkk......kkkk..."
  ];
  const WIZ = [
    ".......GGLLGG.......",
    "......GGGGGGGG......",
    ".....kkWWWWWWkk.....",
    "....kWWWWWWWWWWk....",
    "....kWWWWWWWWWWk....",
    "....kWeWWWWWWeWk....",
    "....kWeWWWWWWeWk....",
    "....kWWeWWWWeWWk....",
    "....kWWWeeeeWWWk....",
    "....kkkkkkkkkkkk....",
    "...kWWWWBBBBWWWWk...",
    "...kWWWWBBBBWWWWk...",
    "...kWWrWBBBBWWWWk...",
    "...kWWWWBBBBWrrWk...",
    "...kWrrWBBBBWWWWk...",
    "...kWrrWBBBBWWWWk...",
    "...kWWWWBBBBWWrWk...",
    "...kWWWWBBBBWrrWk...",
    "...kWWrWBBBBWWWWk...",
    "...kWWWWBBBBWWWWk...",
    "...kWWWWBBBBWWWWk...",
    "...kkkkkkkkkkkkkk...",
    "....kWWk....kWWk....",
    "....kkkk....kkkk...."
  ];
  const HORNS = [[1,3],[2,3],[3,3],[0,4],[3,4],[0,5],[3,5],[0,6],[3,6],[1,7],[2,7],[3,7]];
  const FROG = [
    ".kkkk......kkkk.",
    "kwwwwk....kwwwwk",
    "kwewwk....kwewwk",
    ".kggggkkkkggggk.",
    "kggggggggggggggk",
    "kggggggggggggggk",
    "kgpggggggggggpgk",
    "kgggdggggggdgggk",
    "kggggddddddggggk",
    ".kggggggggggggk.",
    "..kkkkkkkkkkkk..",
    ".kggk......kggk.",
    ".kkkk......kkkk."
  ];
  const HEART = [".kk.kk.", "kRRkRRk", "kRhRRRk", ".kRRRk.", "..kRk..", "...k..."];
  const CAT_COL = ['#f4a259', '#9aa5b1', '#f3f4f6', '#8e7cc3'];

  const toArr = rows => rows.map(r => r.split(''));
  const toRows = a => a.map(r => r.join(''));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function grid(rows, pal, over) {
    const h = rows.length, w = rows[0].length, c = mk(w, h), x = c.getContext('2d');
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
      const k = rows[y][i]; const col = (over && over[k]) || pal[k];
      if (k !== '.' && col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); }
    }
    return c;
  }
  function angelRows(evil) {
    const a = toArr(ANGEL);
    // little orange snail on the suit (pet from the in-game look)
    [[13,14],[14,14],[13,15],[14,16],[15,16],[15,15]].forEach(([x,y]) => a[y][x] = 'o');
    a[15][14] = 's';
    if (evil) { for (let x = 5; x <= 14; x++) a[12][x] = (x % 2) ? 'k' : 's'; }
    return toRows(a);
  }
  function wizRows() {
    const a = toArr(WIZ);
    HORNS.forEach(([x, y]) => { a[y][x] = 'H'; a[y][19 - x] = 'H'; });
    return a;
  }
  function ghostRows() {
    const a = wizRows();
    for (let y = 5; y <= 8; y++) for (let x = 4; x <= 15; x++) if (a[y][x] === 'e') a[y][x] = 'W';
    [[5,5],[7,5],[6,6],[5,7],[7,7],[12,5],[14,5],[13,6],[12,7],[14,7]].forEach(([x, y]) => a[y][x] = 'e');
    for (let x = 8; x <= 11; x++) a[8][x] = 'e';
    for (let x = 3; x <= 16; x++) if (x % 2) a[21][x] = '.';
    a[22] = a[22].map(() => '.'); a[23] = a[23].map(() => '.');
    const pad = [
      "......yyyyyyyy......".split(''),
      "......y......y......".split(''),
      "......yyyyyyyy......".split('')
    ];
    return pad.concat(a);
  }
  function cat(i) {
    const c = mk(12, 11), x = c.getContext('2d'), col = CAT_COL[i], K = '#14141c';
    const P = (px, py, cc) => { x.fillStyle = cc; x.fillRect(px, py, 1, 1); };
    [2,3,8,9].forEach(a => { P(a, 0, K); P(a, 1, col); });
    [1,4,5,6,7,10].forEach(a => P(a, 1, K));
    for (let y = 2; y <= 9; y++) { P(0, y, K); P(11, y, K); for (let xx = 1; xx <= 10; xx++) P(xx, y, col); }
    for (let xx = 1; xx <= 10; xx++) P(xx, 10, K);
    const pts = (arr, cc) => arr.forEach(([a, b]) => P(a, b, cc));
    if (i === 0) { pts([[3,5],[8,5],[4,7],[5,8],[6,8],[7,7]], K); }                              // happy
    if (i === 1) { pts([[2,4],[3,4],[4,5],[9,4],[8,4],[7,5],[3,6],[8,6],[4,8],[5,7],[6,7],[7,8]], K); } // mad
    if (i === 2) { pts([[2,5],[3,5],[4,5],[7,5],[8,5],[9,5],[5,8],[6,8]], K); }                  // sleepy
    if (i === 3) { pts([[2,4],[3,4],[2,5],[3,5],[8,4],[9,4],[8,5],[9,5]], '#ffffff'); pts([[3,5],[8,5]], K);
                   pts([[5,7],[6,7],[5,8],[6,8],[5,9],[6,9]], K); }                               // shocked
    return c;
  }
  function outline(c) {
    const x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), o = x.createImageData(w, h);
    o.data.set(d.data);
    const a = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d.data[(j * w + i) * 4 + 3] > 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++)
      if (!a(i, j) && (a(i+1, j) || a(i-1, j) || a(i, j+1) || a(i, j-1))) {
        const k = (j * w + i) * 4; o.data[k] = 20; o.data[k+1] = 20; o.data[k+2] = 28; o.data[k+3] = 255;
      }
    x.putImageData(o, 0, 0); return c;
  }
  function food(type) {
    const c = mk(14, 14), x = c.getContext('2d');
    const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    if (type === 0) { // burger
      R(2,2,10,3,'#e8a33d'); R(4,3,1,1,'#fff4c2'); R(7,3,1,1,'#fff4c2'); R(9,3,1,1,'#fff4c2');
      R(1,5,12,1,'#5fbf5f'); R(2,6,10,2,'#6b3b1f'); R(2,8,10,1,'#ffd23f'); R(2,9,10,3,'#e8a33d');
    } else if (type === 1) { // pizza
      R(1,2,12,2,'#e8a33d');
      for (let r = 0; r < 9; r++) R(1 + Math.floor(r * .65), 4 + r, 12 - Math.floor(r * 1.3), 1, '#ffd23f');
      R(4,5,2,2,'#c0392b'); R(8,6,2,2,'#c0392b'); R(6,9,2,2,'#c0392b');
    } else if (type === 2) { // donut
      for (let y = 0; y < 14; y++) for (let i = 0; i < 14; i++) {
        const d = Math.hypot(i - 6.5, y - 6.5);
        if (d <= 6 && d >= 2) R(i, y, 1, 1, d < 4.8 ? '#ff7ab8' : '#e8a33d');
      }
      [[4,4],[9,3],[10,8],[3,8],[7,10]].forEach(([a, b], n) => R(a, b, 1, 1, ['#fff','#29a8e8','#ffd23f','#4be04b','#fff'][n]));
    } else { // fries
      for (let n = 0; n < 5; n++) R(3 + n * 2, 1 + (n % 2), 1, 7, '#ffd23f');
      R(2,7,10,6,'#d6362b'); R(6,8,2,4,'#fff');
    }
    return outline(c);
  }

  const cache = {};
  function build(n) {
    switch (n) {
      case 'angel': return grid(angelRows(false), PAL.angel);
      case 'evil':  return grid(angelRows(true), PAL.angel, { p: '#ff2a2a' });
      case 'wizB':  return grid(toRows(wizRows()), PAL.wiz);
      case 'wizD':  return grid(toRows(wizRows()), PAL.wiz, { G: '#2c8f2c', L: '#9fe09f' });
      case 'ghostB': return grid(toRows(ghostRows()), PAL.wiz);
      case 'ghostD': return grid(toRows(ghostRows()), PAL.wiz, { G: '#2c8f2c', L: '#9fe09f' });
      case 'ribbit': return grid(FROG, PAL.frog);
      case 'heartF': return grid(HEART, { k: '#14141c', R: '#ff3b5c', h: '#ffb3c1' });
      case 'heartE': return grid(HEART, { k: '#14141c', R: '#2a2a3a', h: '#3a3a4a' });
    }
    if (n.startsWith('cat')) return cat(+n.slice(3));
    if (n.startsWith('food')) return food(+n.slice(4));
    throw new Error('unknown sprite ' + n);
  }
  const get = n => cache[n] || (cache[n] = build(n));
  return { get, PAL, ANGEL, WIZ, FROG, HEART, HORNS, CAT_COL };
})();
if (typeof module !== 'undefined') module.exports = Spr;
