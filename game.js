'use strict';
/* Wizard's Birthday Mystery - scenes + puzzles. Texts/answers live in config.js */
const $ = s => document.querySelector(s);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const C = CONFIG;

const game = $('#game'), cv = $('#world'), ctx = cv.getContext('2d'), ui = $('#ui'), fade = $('#fade'), tz = $('#tease');
const flashEl = el('div'); flashEl.id = 'flash'; game.appendChild(flashEl);
const LW = 180; let LH = 320;
const S = { hearts: [0, 0, 0, 0, 0], done: {}, f: {}, cleanup: null };
let W = { draw() {} }, T = 0;
const tweens = [];
const anim = (ms, fn) => new Promise(r => tweens.push({ t0: performance.now(), ms, fn, done: r }));
const ease = p => p * p * (3 - 2 * p);

function fit() {
  const r = game.getBoundingClientRect();
  LH = Math.max(280, Math.min(420, Math.round(LW * r.height / r.width)));
  cv.width = LW; cv.height = LH; ctx.imageSmoothingEnabled = false;
  document.documentElement.style.setProperty('--u', (r.width / 360) + 'px');
}
window.addEventListener('resize', fit);

/* ---------- palettes per scene ---------- */
const PALS = {
  hub:  { wall: '#1a2440', wall2: '#223056', floor: '#10172b', floor2: '#151e38', glow: '#4be0ff', light: '#ff4b6b' },
  p1:   { wall: '#4a3210', wall2: '#5f4216', floor: '#2d1f0a', floor2: '#352410', glow: '#ffc233', light: '#ffec99' },
  p2:   { wall: '#2b1a4d', wall2: '#3a2466', floor: '#190f30', floor2: '#201440', glow: '#c77dff', light: '#4be0ff' },
  p3:   { wall: '#4d1a1a', wall2: '#662424', floor: '#2d0f0f', floor2: '#381414', glow: '#ff5a4b', light: '#ffd23f' },
  p4:   { wall: '#123d3d', wall2: '#1a5252', floor: '#0b2626', floor2: '#103030', glow: '#4be0c8', light: '#ff9ad5' },
  p5:   { wall: '#2d3340', wall2: '#3b4252', floor: '#1b1f29', floor2: '#232833', glow: '#6bd6ff', light: '#ff4b4b' },
  fin:  { wall: '#2a2a6a', wall2: '#3a3a8a', floor: '#1b1b4a', floor2: '#242460', glow: '#ffd23f', light: '#4be04b' }
};
const stars = Array.from({ length: 60 }, () => ({ x: rnd(0, LW), y: rnd(0, 420), s: rnd(2, 14), c: pick(['#fff', '#9fd7ff', '#ffe9a8']) }));

function txt(s, x, y, size, col, align) {
  ctx.font = 'bold ' + size + 'px monospace'; ctx.textAlign = align || 'center'; ctx.fillStyle = '#000'; ctx.fillText(s, x + 1, y + 1);
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function drawShip(P, t, o) {
  o = o || {};
  const fy = o.fy || Math.floor(LH * 0.72);
  ctx.fillStyle = P.wall; ctx.fillRect(0, 0, LW, fy);
  for (let x = 0; x < LW; x += 36) {
    ctx.fillStyle = P.wall2; ctx.fillRect(x + 2, 6, 32, fy - 12);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x + 2, 6, 32, 1);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, 0, 2, fy);
  }
  // window with drifting stars
  const wy = Math.floor(LH * 0.17), wx = 14;
  ctx.fillStyle = '#3a3f55'; ctx.fillRect(wx - 3, wy - 3, 50, 32); ctx.fillStyle = '#02030a'; ctx.fillRect(wx, wy, 44, 26);
  stars.forEach(s => { const x = ((s.x - t * s.s) % 44 + 44) % 44, y = s.y % 26; ctx.fillStyle = s.c; ctx.fillRect(wx + x, wy + y, 1, 1); });
  // glowing panel
  ctx.globalAlpha = .45 + .3 * Math.sin(t * 2); ctx.fillStyle = P.glow; ctx.fillRect(LW - 52, wy, 38, 22); ctx.globalAlpha = 1;
  ctx.fillStyle = '#14141c'; ctx.fillRect(LW - 52, wy + 22, 38, 2);
  // blinking lights
  for (let i = 0; i < 4; i++) { ctx.fillStyle = Math.sin(t * 3 + i * 1.7) > 0 ? P.light : '#222'; ctx.fillRect(70 + i * 7, wy + 6, 3, 3); }
  // vent
  ctx.fillStyle = '#14141c'; ctx.fillRect(LW - 46, fy - 34, 28, 16);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#3a3f55'; ctx.fillRect(LW - 44, fy - 32 + i * 4, 24, 2); }
  // floor tiles
  for (let y = fy, r = 0; y < LH; y += 12, r++) for (let x = (r % 2) * 12 - 12; x < LW; x += 24) {
    ctx.fillStyle = P.floor; ctx.fillRect(x, y, 12, 12); ctx.fillStyle = P.floor2; ctx.fillRect(x + 12, y, 12, 12);
  }
  // hazard stripe
  ctx.fillStyle = '#14141c'; ctx.fillRect(0, fy - 5, LW, 5);
  for (let x = -6; x < LW; x += 12) { ctx.fillStyle = '#f5c518'; ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x + 6, fy); ctx.lineTo(x + 10, fy - 5); ctx.lineTo(x + 4, fy - 5); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, LW, LH);
}
function space(t) {
  ctx.fillStyle = '#05061a'; ctx.fillRect(0, 0, LW, LH);
  ctx.fillStyle = '#14123a'; ctx.fillRect(0, LH * .3, LW, 40); ctx.fillStyle = '#0c0b2a'; ctx.fillRect(0, LH * .55, LW, 30);
  stars.forEach((s, i) => { const sp = s.s * (1 + (i % 3)); const x = ((s.x - t * sp * .5) % LW + LW) % LW; ctx.fillStyle = s.c; ctx.fillRect(x, s.y % LH, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1); });
}

/* ---------- characters ---------- */
function drawSpr(c, cx, by, s, o) {
  o = o || {}; const w = c.width * s * (o.sx || 1), h = c.height * s * (o.sy || 1);
  ctx.save(); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.translate(Math.round(cx), Math.round(by));
  if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(c, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h)); ctx.restore();
}
const wiz = { x: 90, y: 250, tx: 90, scale: 2, alpha: 1, w: 1, face: 1, mode: 'ghost', rot: 0, blood: false, hurt: false, moving: false };
const rib = { x: 60, y: 250, on: true, fx: null, sit: false, hopT: 0, nextHop: 0, next: 0, bub: '', bubT: 0 };
const A = { evil: 0, glitch: 0, hat: false, sing: false, happy: false };

function ribSay(text) { rib.bub = text || 'ribbit'; rib.bubT = T + 1.5; }
function ribHop() { rib.hopT = T; ribSay('ribbit!'); Snd.croak(); }
function drawChars(dt, t) {
  const dx = wiz.tx - wiz.x;
  if (Math.abs(dx) > 1) { wiz.x += Math.sign(dx) * Math.min(Math.abs(dx), 55 * dt); wiz.face = dx > 0 ? 1 : -1; }
  const sc = wiz.scale, floaty = wiz.mode === 'ghost';
  const c = Spr.get((wiz.blood ? 'blood' : 'wiz') + (wiz.hurt ? 'H' : (Math.sin(t * 5) > 0 ? 'B' : 'D')));
  const ph = t * 13, mv = wiz.moving, bob = mv ? Math.abs(Math.sin(ph)) * 3.2 : (floaty ? Math.sin(t * 2.2) * 2.5 : 0), w = c.width * sc * wiz.w, h = c.height * sc;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(Math.round(wiz.x - w / 3), Math.round(wiz.y), Math.round(w * 2 / 3), 3);
  let cx = wiz.x, by = wiz.y - bob;
  if (wiz.rot) { const k = Math.abs(wiz.rot) / (Math.PI / 2); cx += -Math.sign(wiz.rot) * h / 2 * k; by -= w / 2 * k; }
  drawSpr(c, cx, by, sc, { a: wiz.alpha, sx: wiz.w * (mv ? 1 + Math.sin(ph * 2) * .03 : 1), sy: mv ? 1 - Math.sin(ph * 2) * .035 : 1, rot: wiz.rot || (mv ? Math.sin(ph) * .08 : 0), flip: wiz.face > 0 });
  if (rib.on) {
    const rs = Math.max(1, sc - 1) * (rib.k || 1), rc = Spr.get('ribbit'), rw = rc.width * rs, rh = rc.height * rs;
    let fx = rib.fx != null ? rib.fx : wiz.x - wiz.face * (w / 2 + rw / 2 - 2);
    fx = Math.max(rw / 2 + 2, Math.min(LW - rw / 2 - 2, fx));
    rib.x += (fx - rib.x) * Math.min(1, dt * 3); rib.y += (wiz.y - rib.y) * Math.min(1, dt * 3);
    if (t > rib.nextHop) { rib.hopT = t; rib.nextHop = t + rnd(1.8, 4); }
    const hp = t - rib.hopT, hop = wiz.moving ? Math.abs(Math.sin(t * 11 + 1)) * 5 : (hp < .4 ? Math.sin(hp / .4 * Math.PI) * 8 : 0);
    if (t > rib.next) { rib.next = t + rnd(6, 10); ribSay('ribbit'); Snd.croak(); }
    const ry = rib.y - hop - (rib.sit ? 0 : Math.abs(Math.sin(t * 5)) * .8);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(Math.round(rib.x - rw / 3), Math.round(rib.y), Math.round(rw * 2 / 3), 2);
    drawSpr(rc, rib.x, ry, rs);
    if (rib.sit) for (let k = 0; k < 4; k++) {
      const ex = [4, 4, 19, 19][k] + Spr.PAD, drop = ((t * 7 + k * 2.3) % 9), ox = rib.x - rw / 2 + ex * rs, oy = ry - rh + (8 + Spr.PAD + drop) * rs;
      ctx.globalAlpha = 1 - drop / 10; ctx.fillStyle = '#7ec8ff'; ctx.fillRect(Math.round(ox), Math.round(oy), 2 * rs, 3 * rs); ctx.globalAlpha = 1;
    }
    if (t < rib.bubT) {
      const bw = rib.bub.length * 4 + 8, bx = Math.round(Math.max(1, Math.min(LW - bw - 1, rib.x - bw / 2))), byy = Math.round(ry - rh - 12);
      ctx.fillStyle = '#fff'; ctx.fillRect(bx, byy, bw, 10); ctx.fillRect(Math.round(rib.x) - 1, byy + 10, 3, 2);
      ctx.fillStyle = '#14141c'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillText(rib.bub, bx + bw / 2, byy + 8);
    }
  }
}
function drawHat(cx, by, s, c) {
  const hx = Spr.HAT[0], hy = Spr.HAT[1], x0 = cx - c.width * s / 2 + hx * s, y0 = by - c.height * s + hy * s + 2 * s;
  const R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  for (let r = 0; r < 11; r++) { const wd = Math.max(1, Math.round(9 * (r + 1) / 11)); R(x0 - wd * s / 2, y0 - (11 - r) * s, wd * s, s, Math.floor(r / 2) % 2 ? '#ffd23f' : '#ff3b8d'); }
  R(x0 - 1.5 * s, y0 - 13 * s, 3 * s, 3 * s, '#4be0ff'); R(x0 - 5 * s, y0 - 1 * s, 10 * s, s, '#14141c');
}
function drawAngel(cx, by, s, t) {
  const blink = (t % 3.4) < .14, c = Spr.get(A.happy ? 'angelH' : (A.evil ? 'evil' : 'angel') + (blink ? 'K' : '')), w = c.width * s, h = c.height * s;
  if (A.glitch > 0.02) {
    if (Math.random() < .25) return;
    for (let y = 0; y < c.height; y += 2) {
      const dx = (Math.random() - .5) * A.glitch * 14;
      ctx.drawImage(c, 0, y, c.width, 2, Math.round(cx - w / 2 + dx), Math.round(by - h + y * s), w, 2 * s);
    }
    return;
  }
  ctx.save(); ctx.translate(Math.round(cx), Math.round(by));
  if (A.sing) ctx.rotate(Math.sin(t * 5.5) * .07);
  if (A.happy) { ctx.rotate(Math.sin(t * 6) * .06); ctx.translate(0, -Math.abs(Math.sin(t * 6)) * 1.6 * s); }          // sways left and right while singing
  ctx.drawImage(c, Math.round(-w / 2), Math.round(-h), w, h); if (A.hat && !A.evil) drawHat(0, 0, s, c);
  ctx.restore();
}

/* ---------- effects ---------- */
const fx = [];
function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(20, 70); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.7, 1.4), g: 60, c: pick(['#ffd23f', '#ff3b5c', '#4be0ff', '#4be04b', '#fff']), s: 2 }); } }
function confetti(n) { for (let i = 0; i < n; i++) fx.push({ x: rnd(0, LW), y: rnd(-40, 0), vx: rnd(-10, 10), vy: rnd(25, 60), life: 6, g: 0, c: pick(['#ffd23f', '#ff3b5c', '#4be0ff', '#4be04b', '#c77dff']), s: 2 }); }
function fxStep(dt) {
  for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0 || p.y > LH + 5) fx.splice(i, 1); else { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } }
}
function shake(ms) { const t0 = performance.now(); anim(ms, p => { game.style.transform = p < 1 ? `translate(${(Math.random() - .5) * 12 * (1 - p)}px,${(Math.random() - .5) * 12 * (1 - p)}px)` : ''; }); }
function flash(ms) { flashEl.style.transition = 'none'; flashEl.style.opacity = 1; requestAnimationFrame(() => { flashEl.style.transition = 'opacity ' + (ms || 900) + 'ms'; flashEl.style.opacity = 0; }); }

let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T = now / 1000;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], p = Math.min(1, (now - tw.t0) / tw.ms); tw.fn(p); if (p >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
  ctx.clearRect(0, 0, LW, LH); try { W.draw(dt, T); } catch (e) { console.error(e); } fxStep(dt);
  requestAnimationFrame(loop);
}

/* ---------- UI helpers ---------- */
function btn(label, cls, fn) { const b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { Snd.click(); fn && fn(); }); return b; }
function go(fn, ms) {
  ms = ms || 450; fade.style.transition = 'opacity ' + ms + 'ms'; fade.style.opacity = 1;
  setTimeout(() => { if (S.cleanup) { S.cleanup(); S.cleanup = null; } ui.innerHTML = ''; tz.classList.remove('show'); fn(); requestAnimationFrame(() => { fade.style.opacity = 0; }); }, ms);
}
function headCanvas() {
  const ev = A.evil ? 'headE' : 'headA', c = el('canvas'), x = c.getContext('2d'), o = Spr.get(ev);
  c.width = o.width; c.height = o.height; x.drawImage(o, 0, 0);
  const draw = n => { x.clearRect(0, 0, c.width, c.height); x.drawImage(Spr.get(n), 0, 0); };
  const iv = setInterval(() => { if (!c.isConnected) { clearInterval(iv); return; } draw(ev + 'K'); setTimeout(() => draw(ev), 140); }, 2600 + Math.random() * 1400);
  return c;
}
function say(lines, done, hook) {
  const box = el('div', 'dlg'), nm = el('div', 'nm'), tx = el('div', 'tx'), nx = el('div', 'nx', '\u25BC'), pt = el('div', 'pt');
  box.append(pt, nm, tx, nx); ui.append(box);
  let i = 0, pos = 0, typing = false, timer;
  const norm = l => Array.isArray(l) ? l : ['Angel', l];
  function start() {
    const [who, L] = norm(lines[i]); nm.textContent = who; tx.textContent = ''; pos = 0; typing = true; nx.style.visibility = 'hidden';
    pt.innerHTML = ''; const isA = who.indexOf('Angel') === 0; pt.style.display = isA ? 'block' : 'none'; box.classList.toggle('hasp', isA); if (isA) pt.append(headCanvas());
    hook && hook(i);
    timer = setInterval(() => { pos++; tx.textContent = L.slice(0, pos); if (pos % 2 === 0) Snd.blip(); if (pos >= L.length) { clearInterval(timer); typing = false; nx.style.visibility = 'visible'; } }, 26);
  }
  box.addEventListener('pointerdown', e => {
    e.stopPropagation(); Snd.click();
    if (typing) { clearInterval(timer); tx.textContent = norm(lines[i])[1]; typing = false; nx.style.visibility = 'visible'; return; }
    i++; if (i >= lines.length) { clearInterval(timer); box.remove(); done && done(); } else start();
  });
  start();
}
function angelBox(text) {
  const root = el('div', 'abox'), pt = el('div', 'apt'), tx = el('div', 'atx', text); pt.append(headCanvas()); root.append(pt, tx);
  curBox = { root, base: text, set(t, hint) { tx.textContent = t; root.classList.toggle('hint', !!hint); Snd.blip(); } }; return curBox;
}
/* fails 1-2 bully, 3 hint1, 4-5 bully, 6 hint2, then random teases from the big list */
function hintStep(f, bully, hint1, hint2, st, hint3) {
  failFx(); st.hint = true;
  if (f === 3) return hint1; if (f === 6) return hint2; if (f === 9 && hint3) return hint3;
  st.hint = false; if (f > 6) return pick(C.teases);
  let m; do { m = pick(bully); } while (bully.length > 1 && m === st.last); st.last = m; return m;
}
function failFx() { Snd.fail(); setTimeout(() => Snd.croak(), 200); ribSay('ribbit!'); }
let tzTimer, boxTimer, curBox = null;
function tease(msg, isHint) {
  msg = msg || pick(C.teases); Snd.fail(); setTimeout(() => Snd.croak(), 200); ribSay('ribbit!');
  if (curBox && document.body.contains(curBox.root)) {          // Angel is on screen: change his own box, no floating message
    curBox.set(msg, isHint); clearTimeout(boxTimer); const b = curBox; boxTimer = setTimeout(() => { if (document.body.contains(b.root)) b.set(b.base); }, isHint ? 7000 : 4500);
    return;
  }
  tz.textContent = msg; tz.classList.add('show'); clearTimeout(tzTimer); tzTimer = setTimeout(() => tz.classList.remove('show'), 3200);
}
const hudCanvases = [];
function makeHud() {
  const h = el('div', 'hud'); hudCanvases.length = 0;
  for (let i = 0; i < 5; i++) { const c = el('canvas'); c.width = 7; c.height = 6; h.append(c); hudCanvases.push(c); }
  refreshHud(); return h;
}
function refreshHud() { hudCanvases.forEach((c, i) => { const x = c.getContext('2d'); x.clearRect(0, 0, 7, 6); x.drawImage(Spr.get(S.hearts[i] ? 'heartF' : 'heartE'), 0, 0); }); }
function resetChars(o) {
  Object.assign(wiz, { x: 40, tx: 40, y: LH * 0.9, scale: 2, alpha: 1, w: 1, face: 1, mode: 'ghost', rot: 0, blood: false, hurt: false }, o || {});
  Object.assign(rib, { k: 1, x: wiz.x - 25, y: wiz.y, fx: null, sit: false, on: true, next: T + rnd(3, 6) });
}

/* ---------- scene: title ---------- */
function sceneTitle() {
  ui.innerHTML = ''; resetChars({ mode: 'alive', scale: 3, x: LW / 2, tx: LW / 2, y: LH * .88 }); rib.on = false; A.evil = 0; A.glitch = 0; A.hat = false;
  W = { draw(dt, t) {
    space(t); drawChars(dt, t); const tg = C.tags.wizard, top = wiz.y - Spr.get('wizB').height * 3;
    txt(tg.name, LW / 2, top - 10, 9, '#fff'); txt(tg.sub, LW / 2, top - 2, 7, '#b0b0c0');
  } };
  const t = el('div', 'title'); t.append(el('h1', '', C.title), el('p', '', C.subtitle)); ui.append(t);
  const w = el('div', 'startwrap'); w.append(btn(C.startButton, 'big', () => { Snd.unlock(); go(sceneCake); })); ui.append(w);
  w.firstChild.addEventListener('pointerdown', () => Snd.unlock());
}

/* ---------- scene 1: the cake ---------- */
const K = { eaten: 0, lvl: [1, 1, 1, 1, 1], phase: '', an: null, stream: null, ac: null, tap: 0, smoke: [] };
function stopMic() { try { K.stream && K.stream.getTracks().forEach(t => t.stop()); K.ac && K.ac.close(); } catch (e) {} K.stream = K.ac = K.an = null; }
function drawCake(cx, by, t) {
  const c = Spr.get('cake'), s = 1.5, w = c.width * s, h = c.height * s, x0 = cx - w / 2, D = SPRDATA.cake;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 3, by - h - 24, 6 + w * (1 - K.eaten), h + 30); ctx.clip();
  ctx.drawImage(c, Math.round(x0), Math.round(by - h), Math.round(w), Math.round(h));
  D.cand.forEach((cxp, i) => { const l = K.lvl[i]; if (l > 0.03) { const f = l * (0.85 + 0.15 * Math.sin(t * 14 + i)) * 8, fx = Math.round(x0 + (cxp + Spr.PAD) * s) - 1, fy = Math.round(by - h + (Spr.PAD + D.top) * s);
    R_(fx - 1, fy - f, 4, f, '#ff9a2a'); R_(fx, fy - f * .7, 2, f * .7, '#fff3a0'); } });
  ctx.restore();
  K.smoke = K.smoke.filter(s => s.l > 0); K.smoke.forEach(s => { s.l -= .016; s.y -= .5; ctx.globalAlpha = Math.max(0, s.l); R_(s.x + Math.sin(s.y) * 2, s.y, 2, 2, '#aaa'); ctx.globalAlpha = 1; });
}
function roomBG(t, glow) {
  ctx.fillStyle = '#160e1f'; ctx.fillRect(0, 0, LW, LH); const fy = Math.floor(LH * .66);
  ctx.fillStyle = '#1d1229'; for (let x = 0; x < LW; x += 30) ctx.fillRect(x + 1, 10, 28, fy - 20);
  ctx.fillStyle = '#0f0a16'; ctx.fillRect(0, fy, LW, LH - fy);
  ctx.fillStyle = '#02030a'; ctx.fillRect(112, 18, 40, 28); stars.slice(0, 14).forEach(s => { ctx.fillStyle = s.c; ctx.fillRect(112 + ((s.x - t * s.s * .4) % 40 + 40) % 40, 18 + s.y % 28, 1, 1); });
  ctx.fillStyle = Math.sin(t * 3) > 0 ? '#ff4b6b' : '#331018'; ctx.fillRect(160, 52, 4, 4);
  if (glow > 0.05) { const g = ctx.createRadialGradient(62, LH * .45, 4, 62, LH * .45, 95); g.addColorStop(0, `rgba(255,170,60,${.35 * glow})`); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH); }
}
function sceneCake() {
  K.lvl = [1, 1, 1, 1, 1]; K.eaten = 0; K.phase = 'talk'; K.smoke = []; A.evil = 0; A.glitch = 0; A.hat = true;
  resetChars({ mode: 'alive', x: 122, tx: 122, y: LH * .72, scale: 2, face: -1 }); rib.x = 160;
  const tableY = Math.round(LH * .5);
  W = { draw(dt, t) {
    if (K.phase === 'blow' && K.an) {
      const b = new Uint8Array(K.an.fftSize); K.an.getByteTimeDomainData(b); let s = 0; for (let i = 0; i < b.length; i++) { const v = (b[i] - 128) / 128; s += v * v; }
      if (Math.sqrt(s / b.length) > C.cake.blowThreshold) K.tap = Math.max(K.tap, .15);
    }
    const blowing = K.tap > 0; K.tap = Math.max(0, K.tap - dt);
    if (K.phase === 'blow') {
      K.lvl = K.lvl.map((l, i) => blowing ? Math.max(0, l - dt * (1.2 - i * .2)) : Math.min(1, l + dt * .15));
      if (K.lvl.every(l => l <= 0.02)) finishBlow();
    }
    roomBG(t, K.lvl.reduce((a, b) => a + b, 0) / 5);
    drawAngel(58, tableY + 8, 2, t);
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(12, tableY, 92, 6); ctx.fillStyle = '#9a6238'; ctx.fillRect(12, tableY, 92, 1); ctx.fillStyle = '#5a331b'; ctx.fillRect(16, tableY + 6, 84, 34);
    drawCake(58, tableY + 2, t); drawChars(dt, t);
  } };
  sing(() => say([['Angel', C.cake.wish]], micIntro));
}
function sing(done) {
  const NT = [[392,392,440,392,523.25,493.88], [392,392,440,392,587.33,523.25], [392,784,659.25], [523.25,493.88,440], [698.46,698.46,659.25,523.25,587.33,523.25]];
  const DU = [[.32,.2,.5,.5,.5,1], [.32,.2,.5,.5,.5,1], [.4,.5,.9], [.5,.5,1], [.32,.2,.5,.5,.5,1.3]];
  const kb = el('div', 'kbox'), sp = []; C.birthdaySong.forEach((ln, li) => { if (li) kb.append(el('br')); ln.forEach((w, i) => { const e = el('span', 'w', w); kb.append(e); sp.push([e, (NT[li] || [])[i] || 392, (DU[li] || [])[i] || .5]); }); });
  ui.append(kb); let dead = false; A.sing = true;
  const fin = () => { if (dead) return; dead = true; A.sing = false; kb.remove(); done(); };
  kb.addEventListener('pointerdown', e => { e.stopPropagation(); fin(); });
  (async () => { await wait(600); for (const [e, f, d] of sp) { if (dead) return; e.classList.add('sung'); Snd.voice(f, d * 1.1); await wait(d * 1000 + 60); } await wait(500); fin(); })();
}
function micIntro() {
  const p = el('div', 'panel center'); p.append(el('p', '', C.cake.micExplain + '.'));
  p.append(btn(C.cake.micAllow, '', () => { p.remove(); startMic(); }), btn(C.cake.micSkip, 'ghost small', () => { p.remove(); startBlow(false); })); ui.append(p);
}
async function startMic() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no mic');
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const AC = window.AudioContext || window.webkitAudioContext; K.ac = new AC(); K.an = K.ac.createAnalyser(); K.an.fftSize = 1024;
    K.ac.createMediaStreamSource(st).connect(K.an); K.stream = st; startBlow(true);
  } catch (e) { startBlow(false); }
}
function startBlow(mic) {
  K.phase = 'blow'; const p = el('div', 'panel center'); p.id = 'blowp'; p.append(el('p', '', mic ? C.cake.blowNow : C.cake.micExplain + '.')); ui.append(p);
  const addTap = () => { if (p.querySelector('.tb')) return; const b = btn(C.cake.tapBlow, 'tb', () => { K.tap = 1.4; Snd.blow(); }); b.addEventListener('pointerdown', () => { K.tap = 1.4; }); p.append(b); };
  if (!mic) addTap(); else setTimeout(() => { if (K.phase === 'blow') addTap(); }, C.cake.fallbackAfterMs);
}
function finishBlow() {
  if (K.phase !== 'blow') return; K.phase = 'done'; stopMic(); Snd.blow(); const p = $('#blowp'); p && p.remove();
  for (let i = 0; i < 12; i++) K.smoke.push({ x: 48 + rnd(0, 20), y: Math.round(LH * .5) - 50 - rnd(0, 8), l: 1 });
  setTimeout(() => say([['Angel', C.cake.bite]], () => { const p2 = el('div', 'panel center'); p2.append(btn(C.cake.eatButton, 'big', () => { p2.remove(); scenePoison(); })); ui.append(p2); }), 700);
}

/* ---------- scene 2: the poison ---------- */
async function scenePoison() {
  const ty = Math.round(LH * .5) - 26;
  wiz.tx = 108; await wait(700);                                         // walks up to the table
  for (let i = 1; i <= 3; i++) {                                         // three big bites
    Snd.chomp(); K.eaten = i / 3;
    for (let n = 0; n < 10; n++) fx.push({ x: 58 + 25 * (1 - K.eaten) + rnd(-4, 8), y: ty + 14, vx: rnd(-25, 25), vy: rnd(-30, -5), life: rnd(.5, 1), g: 90, c: pick(['#f6b6c8', '#fff', '#e0224a']), s: 2 });
    await anim(220, p => { wiz.rot = -.2 * Math.sin(p * Math.PI); }); wiz.rot = 0; await wait(260);
  }
  wiz.hurt = true; rib.sit = true; rib.fx = wiz.x - 62; shake(700); Snd.fail(); await wait(900);   // eyes squint in pain, frog reacts
  await anim(800, p => { wiz.rot = -p * p * Math.PI / 2; });
  Snd.thud(); shake(600); wiz.blood = true; await wait(700); Snd.croak(true); ribSay('ribbit...'); await wait(900); Snd.croak(true);
  await wait(700); A.evil = 1; Snd.glitch(); await anim(1500, p => { A.glitch = 1 - p * .6; }); A.glitch = 0; Snd.laugh();
  say(C.poison.map(l => ['Angel', l]), () => go(() => sceneHub(true), 900), i => { if (i === 0) Snd.laugh(); });
}

/* ---------- scene 3: hub ---------- */
const NAMES = ['honey', 'guitar', 'fat', 'cats', 'lock'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R_ = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const roomPos = { x: null, y: null };
function stHoney(x, y, t) {
  R_(x - 11, y - 25, 22, 26, '#14141c'); R_(x - 9, y - 23, 18, 22, '#f2a900'); R_(x - 7, y - 21, 2, 14, '#ffe08a'); R_(x - 10, y - 29, 20, 5, '#8b5a2b'); R_(x - 6, y - 14, 12, 7, '#fff7d6'); R_(x - 1, y - 12, 2, 3, '#e0224a');
  R_(x + 5, y - 22, 3, 5 + (Math.sin(t * 2) + 1) * 3, '#f2a900'); R_(x - 14, y + 1, 28, 3, '#2b2b3a');
  for (let i = 0; i < 4; i++) { const a = t * 2.2 + i * 1.6, bx = x + Math.cos(a) * (17 + i * 3), by = y - 34 + Math.sin(a * 1.3) * (8 + i * 2);
    R_(bx, by, 4, 3, '#ffd23f'); R_(bx + 1, by, 1, 3, '#14141c'); R_(bx + 2, by - 1, 2, 1, Math.sin(t * 40 + i) > 0 ? '#fff' : '#9fd7ff'); }
}
function stGuitar(x, y, t) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(-.28);
  R_(-11, -17, 22, 17, '#14141c'); R_(-9, -15, 18, 13, '#c8742f'); R_(-9, -27, 18, 12, '#14141c'); R_(-7, -25, 14, 10, '#c8742f'); R_(-4, -18, 8, 8, '#14141c'); R_(-3, -17, 6, 6, '#2b1a0e');
  R_(-3, -60, 6, 34, '#14141c'); R_(-2, -59, 4, 32, '#7a4a2a'); R_(-4, -68, 8, 9, '#4a2f1a'); R_(0, -56, 1, 40, '#ddd'); ctx.restore();
  const cols = ['#ffd23f', '#4be0ff', '#ff8fc7', '#9dff6b'];
  for (let i = 0; i < 4; i++) { const p = (t * .45 + i * .25) % 1, nx = x - 8 + Math.sin(t * 2 + i * 1.7) * 7 - p * 14, ny = y - 62 - p * 46;
    ctx.globalAlpha = 1 - p; const c = cols[i]; R_(nx, ny + 5, 4, 3, c); R_(nx + 3, ny, 1, 7, c); R_(nx + 3, ny, 4, 1, c); ctx.globalAlpha = 1; }
}
function stKebab(x, y, t) {
  R_(x - 22, y, 44, 7, '#14141c'); R_(x - 21, y + 1, 42, 5, '#3a3f55'); R_(x - 19, y + 1, 38, 2, Math.sin(t * 9) > 0 ? '#ff8a2a' : '#ff4b2a');
  const mc = ['#8b3a1e', '#5fbf5f', '#c0392b', '#e8a33d', '#8b3a1e'];
  for (let k = 0; k < 3; k++) { const sx = x - 12 + k * 12; R_(sx, y - 40, 1, 42, '#c9a66b'); for (let j = 0; j < 5; j++) { R_(sx - 3, y - 36 + j * 7, 7, 7, '#14141c'); R_(sx - 2, y - 35 + j * 7, 5, 5, mc[(j + k) % 5]); } }
  for (let i = 0; i < 3; i++) { const p = (t * .5 + i * .33) % 1; ctx.globalAlpha = .5 * (1 - p); R_(x - 10 + i * 10 + Math.sin(t * 3 + i) * 3, y - 44 - p * 26, 4, 4, '#cfcfcf'); ctx.globalAlpha = 1; }
}
let SX = 1, SY = 1;
const ax = x => x * SX, ay = y => y * SY;
const I = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * SX), Math.round(y * SY), Math.max(1, Math.ceil(w * SX)), Math.max(1, Math.ceil(h * SY))); };
const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * SX, y * SY) : ctx.moveTo(x * SX, y * SY)); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } };
const line = (x1, y1, x2, y2, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw || 1; ctx.beginPath(); ctx.moveTo(x1 * SX, y1 * SY); ctx.lineTo(x2 * SX, y2 * SY); ctx.stroke(); };
function plant(x, y, t, pot) {
  I(x - 55, y - 105, 110, 105, pot); I(x - 55, y - 105, 110, 10, 'rgba(255,255,255,.18)'); I(x - 62, y - 118, 124, 16, '#4be0ff');
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31 + Math.sin(t * 1.4 + i) * .04, len = 120 + (i % 3) * 30; line(x, y - 118, x + Math.sin(a) * len, y - 118 - Math.cos(a) * len, i % 2 ? '#2f9e4a' : '#46c862', 2.2); }
}
function vine(x, y0, len, t) { for (let k = 0; k < len; k += 18) { const xx = x + Math.sin(k * .08 + t * .8) * 6; I(xx, y0 + k * 3.2, 5, 60, '#1f7a38'); I(xx + 4, y0 + k * 3.2 + 20, 18, 10, '#3fc15c'); I(xx - 14, y0 + k * 3.2 + 40, 16, 10, '#2f9e4a'); } }
function pad(x, y, w, col, state, near, t) {
  const c = state === 'done' ? '#4be04b' : state === 'lock' ? '#6b7088' : col, a = Math.min(1, .6 + .25 * Math.sin(t * 3) + (near ? .3 : 0)), hw = w / 2, hh = 40, sk = 14;
  const P = [[x - hw + sk, y - hh], [x + hw + sk, y - hh], [x + hw - sk, y + hh], [x - hw - sk, y + hh]];
  ctx.globalAlpha = .22; poly(P, c); ctx.globalAlpha = a; poly(P, null, c, 2);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; P.forEach(([px, py], i) => { const sx = i % 3 === 0 ? 1 : -1, sy = i < 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo((px + sx * 24) * SX, py * SY); ctx.lineTo(px * SX, py * SY); ctx.lineTo(px * SX, (py + sy * 16) * SY); ctx.stroke(); });
  if (state !== 'lock') { ctx.strokeStyle = c; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo((x - 22) * SX, (y + 8 - k * 18) * SY); ctx.lineTo(x * SX, (y - 10 - k * 18) * SY); ctx.lineTo((x + 22) * SX, (y + 8 - k * 18) * SY); ctx.stroke(); } }
  ctx.globalAlpha = 1;
}
function drawRoomBG(t, open, st, near) {
  I(0, 0, 977, 445, '#121838'); for (let x = 0; x < 977; x += 122) { I(x + 8, 60, 106, 375, '#161d47'); I(x + 8, 60, 106, 6, '#27388a'); I(x, 0, 4, 445, '#0b1028'); }
  I(0, 0, 977, 62, '#0b0f2c'); I(40, 20, 900, 24, '#222d66'); I(40, 20, 900, 6, '#4a5fb8'); for (let x = 80; x < 960; x += 190) I(x, 8, 16, 48, '#33408a');
  [[130, 150], [225, 150], [180, 225], [270, 225], [130, 225]].forEach(([hx, hy], i) => { const pts = []; for (let k = 0; k < 6; k++) pts.push([hx + Math.cos(k * 1.047 + .52) * 52, hy + Math.sin(k * 1.047 + .52) * 52]); ctx.globalAlpha = .6 + .3 * Math.sin(t * 2 + i); poly(pts, null, '#ffd23f', 1.6); ctx.globalAlpha = 1; });
  I(205, 55, 40, 40, '#ffd23f'); ctx.globalAlpha = .08; poly([[215, 95], [235, 95], [330, 330], [120, 330]], '#fff3a8'); ctx.globalAlpha = 1;
  I(40, 268, 272, 166, '#1a2fa0'); I(46, 274, 260, 154, '#0b1450'); I(58, 286, 236, 130, '#02030a');
  stars.forEach(s => I(58 + ((s.x * 1.3 - t * s.s * 1.2) % 236 + 236) % 236, 286 + (s.y * 2.2) % 130, 3, 3, s.c)); I(172, 286, 8, 130, '#2a3fb0');
  ctx.globalAlpha = .5 + .3 * Math.sin(t * 2); poly([[34, 262], [318, 262], [318, 440], [34, 440]], null, '#3a6bff', 2); ctx.globalAlpha = 1;
  I(345, 270, 18, 66, Math.sin(t * 3) > -.8 ? '#ffd23f' : '#8a7a2a'); I(614, 276, 18, 66, '#ffd23f');
  I(655, 232, 205, 14, '#6b3a66'); I(678, 160, 18, 70, '#ff9a2a'); I(700, 175, 70, 55, '#243a8a'); I(716, 140, 40, 40, '#2f9e4a'); I(780, 160, 22, 70, '#c0392b'); I(806, 170, 22, 60, '#3a6bff'); I(836, 186, 20, 44, '#c0392b');
  I(822, 150, 118, 140, '#1a1f6a'); I(828, 156, 106, 128, '#0e1240'); ctx.globalAlpha = .6 + .3 * Math.sin(t * 2); poly([[820, 148], [942, 148], [942, 292], [820, 292]], null, '#7a4bff', 2); ctx.globalAlpha = 1;
  I(860, 190, 10, 62, '#8a5bff'); I(840, 240, 34, 22, '#8a5bff'); I(870, 190, 38, 10, '#8a5bff');
  I(660, 262, 150, 190, '#0c1136'); I(672, 276, 126, 4, '#2a3a8a'); I(672, 300, 126, 150, '#10173f'); I(690, 330, 90, 8, '#1f2a66'); I(690, 360, 90, 8, '#1f2a66');
  vine(55, 10, 22, t); vine(100, 10, 16, t); vine(356, 10, 20, t); vine(655, 10, 18, t);
  I(0, 440, 977, 795, '#16153d');
  for (let y = 440, r = 0; y < 1235; y += 90, r++) { I(0, y, 977, 3, '#26266a'); for (let x = (r % 2) * 80 - 80; x < 977; x += 160) I(x, y, 3, 90, '#20205a'); }
  I(0, 436, 977, 8, '#0b0f2c'); I(0, 300, 12, 900, '#1d3bd0'); I(965, 300, 12, 900, '#1d3bd0'); ctx.globalAlpha = .4; I(12, 300, 8, 900, '#4a6bff'); I(957, 300, 8, 900, '#4a6bff'); ctx.globalAlpha = 1;
  // door
  I(375, 120, 230, 320, '#080b22');
  if (open) { I(395, 140, 190, 290, '#02030a'); stars.slice(0, 12).forEach(s => I(395 + (s.x * 5) % 190, 140 + (s.y * 3) % 150, 3, 3, s.c)); I(395, 330, 190, 100, '#3a3f4a'); for (let i = 0; i < 4; i++) I(486, 340 + i * 24, 8, 12, '#f5c518'); I(395, 140, 34, 290, '#5b6578'); }
  else {
    I(395, 140, 190, 285, '#4a5568'); I(410, 155, 160, 255, '#5b6578'); I(410, 155, 160, 28, '#f5c518'); for (let i = 0; i < 8; i++) I(410 + i * 22, 155, 11, 28, '#14141c');
    I(435, 215, 110, 30, '#0b1030'); I(445, 226, 90, 9, '#4be0ff'); I(468, 236, 10, 52, '#cfd8e3'); I(502, 236, 10, 52, '#cfd8e3'); I(468, 236, 44, 10, '#cfd8e3'); I(452, 285, 76, 66, '#14141c'); I(456, 289, 68, 58, '#ffd23f'); I(484, 306, 12, 24, '#14141c');
  }
  [[355, 430, 275, 24, '#1b2250'], [338, 454, 309, 24, '#161d48'], [322, 478, 341, 24, '#121a40']].forEach(([x, y, w, h, c]) => I(x, y, w, h, c)); [390, 448, 466, 514].forEach(ox => { I(ox + 0, 436, 30, 6, '#ffd23f'); });
  I(560, 436, 30, 6, '#ffd23f'); I(420, 436, 30, 6, '#ffd23f');
  // rug (octagon) + spawn pad
  poly([[330, 650], [650, 650], [790, 735], [790, 920], [650, 1005], [330, 1005], [190, 920], [190, 735]], '#1c1b57', '#3a3a9a', 3); poly([[345, 690], [635, 690], [740, 750], [740, 905], [635, 965], [345, 965], [240, 905], [240, 750]], '#181748', '#2e2e82', 2);
  pad(515, 935, 280, '#4b6bff', 'go', false, t);
  st.forEach(s => pad(s.px, s.py, s.pw, s.col, s.n === 5 && !open ? 'lock' : S.done[s.n] ? 'done' : 'go', near === s, t));
}
function deskItem(t) {
  I(30, 500, 305, 24, '#9a3b66'); I(30, 524, 305, 8, '#5c2540'); I(40, 532, 290, 112, '#0f1540'); I(40, 532, 290, 6, '#2a3a8a');
  [[55, 548], [55, 596]].forEach(([x, y]) => { I(x, y, 125, 36, '#141c52'); I(x + 18, y + 14, 90, 7, '#4be0ff'); }); I(205, 548, 105, 84, '#141c52'); for (let i = 0; i < 3; i++) I(220, 566 + i * 18, 76, 5, '#4be0ff');
  I(98, 440, 36, 36, '#ffd23f'); I(88, 448, 12, 20, '#ffd23f'); I(132, 448, 12, 20, '#ffd23f'); I(108, 476, 16, 14, '#a07a10'); I(96, 488, 40, 14, '#a07a10');
  I(170, 440, 62, 56, '#0b1030'); I(177, 447, 48, 42, '#2a7bff'); I(182, 452, 14, 10, '#9fd0ff');
  stHoney(ax(285), ay(500), t);
}
function guitarItem(t) { I(790, 540, 130, 12, '#2a2f5a'); I(805, 548, 10, 36, '#2a2f5a'); I(895, 548, 10, 36, '#2a2f5a'); stGuitar(ax(858), ay(542), t); }
function tableItem(t) {
  I(55, 990, 300, 30, '#8a5a30'); I(55, 990, 300, 6, '#b07a45'); I(60, 1020, 290, 20, '#5a331b'); I(75, 1040, 26, 105, '#3d2412'); I(315, 1040, 26, 105, '#3d2412');
  [0, 1, 3].forEach((id, k) => ctx.drawImage(Spr.get('food' + id), Math.round(ax(78 + k * 78)), Math.round(ay(990) - 22), 21, 21));
  for (let k = 0; k < 3; k++) { const sx = ax(300 + k * 22); R_(sx, ay(990) - 26, 1, 26, '#c9a66b'); ['#8b3a1e', '#5fbf5f', '#c0392b', '#e8a33d'].forEach((c, j) => { R_(sx - 2, ay(990) - 24 + j * 5, 5, 5, '#14141c'); R_(sx - 1, ay(990) - 23 + j * 5, 3, 3, c); }); }
  for (let i = 0; i < 3; i++) { const p = (t * .5 + i * .33) % 1; ctx.globalAlpha = .5 * (1 - p); R_(ax(120 + i * 70), ay(960) - p * 14, 3, 3, '#ddd'); ctx.globalAlpha = 1; }
}
function catsItem(t) {
  const cx = ax(752), cy = ay(1158); I(620, 1118, 290, 42, '#2a1a5a'); I(625, 1122, 280, 8, '#8a5bff');
  [[1, 2, -10, 1], [0, -22, 0, -1], [2, 5, 1, -1], [3, 24, 0, 1]].forEach(([id, ox, oy, tl]) => {
    const col = Spr.CAT_COL[id], hx = cx + ox, hy = cy + oy - 6 + Math.sin(t * 2 + id) * .5;
    for (let k = 0; k < 6; k++) { const tx = hx + tl * (8 + k * 2), ty = hy + 4 - k * 2.4 + Math.sin(t * 3 + id + k * .5) * .8; R_(tx - 1, ty - 1, 4, 4, '#14141c'); R_(tx, ty, 2, 2, col); }
    R_(hx - 10, hy - 3, 20, 11, '#14141c'); R_(hx - 9, hy - 2, 18, 9, col); R_(hx - 8, hy + 6, 5, 3, col); R_(hx + 3, hy + 6, 5, 3, col);
    ctx.drawImage(Spr.get('cat' + id), Math.round(hx - 9), Math.round(hy - 17), 18, 17);
  });
  for (let i = 0; i < 2; i++) { const p = (t * .35 + i * .5) % 1; ctx.globalAlpha = 1 - p; ctx.drawImage(Spr.get('heartF'), Math.round(cx - 6 + i * 18 + Math.sin(t * 2 + i) * 3), Math.round(cy - 36 - p * 22)); ctx.globalAlpha = 1; }
}
const BOX = [[30, 450, 335, 645], [35, 745, 150, 862], [850, 800, 940, 948], [640, 440, 945, 548], [355, 430, 630, 505], [55, 1000, 355, 1142], [630, 1050, 935, 1168]];
const blocked = (x, y) => BOX.some(b => x > b[0] - 45 && x < b[2] + 45 && y > b[1] && y < b[3]);
function sceneHub(first) {
  if (S.cleanup) { S.cleanup(); S.cleanup = null; }
  resetChars({ mode: 'alive', alpha: 1, scale: 1, blood: true }); A.evil = 0; A.glitch = 0; A.hat = false; A.happy = false; A.sing = false;
  const F1 = Math.round(LH * .74), allFour = [1, 2, 3, 4].every(n => S.done[n]); SX = LW / 977; SY = F1 / 1235;
  const ST = [{ n: 1, px: 230, py: 705, pw: 230, col: '#ffd23f', mx: 285, my: 400 }, { n: 2, px: 855, py: 575, pw: 210, col: '#b04bff', mx: 860, my: 260 }, { n: 3, px: 205, py: 1190, pw: 330, col: '#ffb02e', mx: 200, my: 905 }, { n: 4, px: 780, py: 1196, pw: 300, col: '#c04bff', mx: 780, my: 985 }, { n: 5, px: 490, py: 555, pw: 230, col: '#4b6bff', mx: 490, my: 70 }];
  wiz.scale = 1; rib.k = .68; wiz.x = wiz.tx = roomPos.x == null ? ax(515) : roomPos.x; wiz.y = roomPos.y == null ? ay(935) : roomPos.y; rib.x = wiz.x - 30; rib.y = wiz.y;
  const joy = { x: 0, y: 0 }, keys = { l: 0, r: 0, u: 0, d: 0 }; let near = null, shown = -1;
  const top = el('div', 'top'); top.append(makeHud()); ui.append(top);
  const ctrl = el('div', 'ctrl'); ctrl.style.height = ((LH - F1) / LH * 100) + '%'; ui.append(ctrl);
  const base = el('div', 'joy'), knob = el('div', 'knob'); base.append(knob); ctrl.append(base);
  let act = false;
  const setJ = e => { const r = base.getBoundingClientRect(), m = r.width / 2; let dx = e.clientX - (r.left + m), dy = e.clientY - (r.top + m); const d = Math.hypot(dx, dy); if (d > m) { dx *= m / d; dy *= m / d; } joy.x = dx / m; joy.y = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; };
  base.addEventListener('pointerdown', e => { e.preventDefault(); act = true; base.setPointerCapture(e.pointerId); setJ(e); });
  base.addEventListener('pointermove', e => { if (act) setJ(e); });
  const rel = () => { act = false; joy.x = joy.y = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', rel); base.addEventListener('pointercancel', rel);
  const pb = btn('', 'playbtn', () => {
    if (!near) return; roomPos.x = wiz.x; roomPos.y = wiz.y;
    if (near.n === 5 && !allFour) { tease(C.lockedTease); return; }
    go(() => PUZZLES[near.n - 1]());
  }); pb.classList.add('off'); ctrl.append(pb);
  const kd = (e, v) => { const k = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd' }[e.key]; if (k) { keys[k] = v; e.preventDefault(); } if (v && (e.key === 'Enter' || e.key === ' ') && near) pb.click(); };
  const kdn = e => kd(e, 1), kup = e => kd(e, 0); document.addEventListener('keydown', kdn); document.addEventListener('keyup', kup);
  S.cleanup = () => { document.removeEventListener('keydown', kdn); document.removeEventListener('keyup', kup); };
  W = { draw(dt, t) {
    let jx = joy.x + keys.r - keys.l, jy = joy.y + keys.d - keys.u; const m = Math.hypot(jx, jy); if (m > 1) { jx /= m; jy /= m; }
    if (m > .08) {
      const nx = clamp(wiz.x + jx * 62 * dt, ax(60), ax(917)), ny = clamp(wiz.y + jy * 50 * dt, ay(530), ay(1225));
      if (!blocked(nx / SX, wiz.y / SY)) wiz.x = nx; if (!blocked(wiz.x / SX, ny / SY)) wiz.y = ny;
      if (Math.abs(jx) > .2) wiz.face = jx > 0 ? 1 : -1;
    }
    wiz.moving = m > .08; wiz.tx = wiz.x; roomPos.x = wiz.x; roomPos.y = wiz.y;
    near = null; ST.forEach(s => { if (Math.hypot(wiz.x - ax(s.px), (wiz.y - ay(s.py)) * 1.6) < 26) near = s; });
    drawRoomBG(t, allFour, ST, near);
    const items = [{ y: 645, f: () => deskItem(t) }, { y: 862, f: () => plant(90, 862, t, '#25308a') }, { y: 948, f: () => plant(895, 948, t, '#2a3a9a') }, { y: 548, f: () => guitarItem(t) }, { y: 1142, f: () => tableItem(t) }, { y: 1168, f: () => catsItem(t) }, { y: wiz.y / SY, f: () => drawChars(dt, t) }].sort((a, b) => a.y - b.y);
    items.forEach(it => it.f());
    ST.forEach(s => { const locked = s.n === 5 && !allFour, my = ay(s.my) + (S.done[s.n] ? 0 : Math.sin(t * 5) * 2), mx = ax(s.mx);
      if (S.done[s.n]) { R_(mx - 1, my, 2, 7, '#4be04b'); R_(mx - 4, my + 4, 3, 2, '#4be04b'); R_(mx + 1, my - 3, 3, 2, '#4be04b'); R_(mx + 3, my - 5, 3, 2, '#4be04b'); }
      else if (!locked) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(mx - 5, my); ctx.lineTo(mx + 5, my); ctx.lineTo(mx, my + 6); ctx.fill(); } });
    R_(0, F1, LW, LH - F1, '#0b0f1a'); R_(0, F1, LW, 3, '#f5c518'); R_(0, F1 + 3, LW, 2, '#14141c');
    const id = near ? near.n : 0;
    if (id !== shown) { shown = id; pb.classList.toggle('off', !id); pb.textContent = !id ? 'WALK TO A SPOT' : (near.n === 5 && !allFour) ? 'LOCKED' : (S.done[id] ? 'REPLAY ' : 'PLAY ') + C.puzzles[NAMES[id - 1]].title; }
  } };
  if (first) say([['Angel (voice)', C.hubTaunt]]);
}
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * LW, y = (e.clientY - r.top) / r.height * LH;
  if (rib.on && Math.abs(x - rib.x) < 20 && Math.abs(y - (rib.y - 10)) < 22) ribHop();
});

function shell(n, title, pal, o) {
  o = o || {}; ui.innerHTML = '';
  const top = el('div', 'top'); top.append(btn(C.backButton, 'small', () => go(sceneHub)), makeHud()); ui.append(top);
  const body = el('div', 'pbody'); ui.append(body);
  resetChars({ y: LH * (o.wy || .93), scale: 1, x: LW / 2 + 20, tx: LW / 2 + 20, blood: true }); rib.on = o.chars !== false;
  W = { draw(dt, t) { drawShip(pal, t); if (o.chars !== false) drawChars(dt, t); } };
  body.append(el('div', 'ptitle', 'TASK ' + n + ': ' + title));
  return body;
}
function solve(n) {
  if (S.done[n]) return; S.done[n] = 1; const i = S.hearts.indexOf(0); if (i >= 0) S.hearts[i] = 1; refreshHud(); Snd.heart(); setTimeout(() => Snd.win(), 250);
  burst(LW / 2, LH / 2, 40);
  const ov = el('div', 'overlay'); const cnt = S.hearts.filter(Boolean).length;
  const pr = el('div', 'praise'), pt = el('div', 'apt'); pt.append(headCanvas()); pr.append(pt, el('div', 'msg', C.puzzles[NAMES[n - 1]].win), el('p', '', cnt + ' / 5'));
  ov.append(pr, btn(C.continueButton, 'big', () => go(cnt >= 5 ? sceneFinale : sceneHub))); ui.append(ov);
}

/* ---------- puzzle 1: honey word ---------- */
function p1() {
  const P = C.puzzles.honey; const body = shell(1, P.title, PALS.p1, { chars: false });
  const box = angelBox(P.text); body.append(box.root);
  const val = []; const boxes = el('div', 'boxes'); const bx = [];
  for (let i = 0; i < 5; i++) { const b = el('div', 'lbox'); bx.push(b); boxes.append(b); } body.append(boxes);
  const draw = () => bx.forEach((b, i) => b.textContent = val[i] || '');
  const hb = el('button', 'honey'); hb.type = 'button'; const hc = el('canvas'); hc.width = 48; hc.height = 48; hb.append(hc, el('span', '', 'OK')); body.append(hb);
  const hx = hc.getContext('2d'); let dead = false, raf, fails = 0; const st = {};
  const drips = [0, 1, 2].map(i => ({ x: 14 + i * 10, p: i * 2 }));
  (function hd() {
    if (dead) return; const t = performance.now() / 1000; hx.clearRect(0, 0, 48, 48);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const ax = Math.abs(x - 24), ay = Math.abs(y - 21), r = 21;
      if (ax <= .866 * r && ay + ax * .577 <= r) { const edge = !(ax <= .866 * (r - 2) && ay + ax * .577 <= r - 2); hx.fillStyle = edge ? '#7a4300' : (((x + (Math.floor(y / 6) % 2) * 3) % 6 === 0 || y % 6 === 0) ? '#e08a00' : '#ffb81c'); hx.fillRect(x, y, 1, 1); }
    }
    drips.forEach(d => { const len = 4 + (Math.sin(t * 1.5 + d.p) + 1) * 6; hx.fillStyle = '#ffb81c'; hx.fillRect(d.x, 35, 3, len); hx.fillStyle = '#7a4300'; hx.fillRect(d.x - 1, 35, 1, len); hx.fillRect(d.x + 3, 35, 1, len); hx.fillStyle = '#ffb81c'; hx.fillRect(d.x, 35 + len, 3, 2); });
    raf = requestAnimationFrame(hd);
  })();
  const dripT = setInterval(() => Snd.drip(), 2600);
  const kb = el('div', 'kb'); ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((r, ri) => {
    const row = el('div', 'row'); r.split('').forEach(ch => { const b = el('button', '', ch); b.type = 'button'; b.addEventListener('click', () => press(ch)); row.append(b); });
    if (ri === 2) { const bs = el('button', 'wide', 'DEL'); bs.type = 'button'; bs.addEventListener('click', () => press('<')); row.append(bs); } kb.append(row);
  }); ui.append(kb);
  function press(ch) { Snd.click(); if (ch === '<') val.pop(); else if (val.length < 5) val.push(ch); draw(); }
  function submit() {
    if (val.length < 5) { box.set('5 letters, princess. Count them.'); failFx(); return; }
    const v = val.join('');
    if (v === P.answer) { solve(1); return; }
    fails++; let m = hintStep(fails, P.bully, P.hint, P.hint2, st); if (v === P.near && fails !== 6 && fails < 7) { m = P.nearMsg; st.hint = true; } box.set(m, st.hint);
    val.length = 0; draw();
  }
  hb.addEventListener('click', submit);
  const key = e => { if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase()); else if (e.key === 'Backspace') press('<'); else if (e.key === 'Enter') submit(); };
  document.addEventListener('keydown', key);
  S.cleanup = () => { dead = true; cancelAnimationFrame(raf); clearInterval(dripT); document.removeEventListener('keydown', key); };
}

/* ---------- puzzle 2: guitar (6 picks, 5 karaoke rounds) ---------- */
function p2() {
  const P = C.puzzles.guitar, B = C.guitarButtons; const body = shell(2, P.title, PALS.p2);
  const box = angelBox(P.clue); body.append(box.root);
  const kara = el('div', 'kara'), rl = el('div', 'rl'), words = el('div', 'words'); kara.append(rl, words); body.append(kara);
  const neck = el('div', 'neck'), picks = []; body.append(neck);
  B.forEach((b, i) => { const p = el('button', 'pick'); p.type = 'button'; p.style.setProperty('--c', b.color); const lab = el('span', ''); p.append(lab); p.addEventListener('pointerdown', e => { e.preventDefault(); press(i); }); picks.push({ p, lab }); neck.append(p); });
  let round = 0, pos = 0, fails = 0, busy = false, dead = false;
  S.cleanup = () => { dead = true; };
  const idx = n => B.findIndex(b => b.name === n), seq = () => P.rounds[round].notes.map(idx);
  const lit = (i, ms) => { picks[i].p.classList.add('lit'); Snd.pluck(B[i].freq); setTimeout(() => picks[i].p.classList.remove('lit'), ms); };
  function renderRound() { rl.textContent = P.roundLabel + ' ' + (round + 1) + ' / ' + P.rounds.length; words.innerHTML = ''; P.rounds[round].words.forEach(w => words.append(el('span', 'w', w))); pos = 0; }
  async function demo() {
    busy = true; renderRound();
    for (let k = 0; k < seq().length; k++) { if (dead) return; await wait(500); lit(seq()[k], 500); words.children[k].classList.add('sung'); await wait(500); }
    await wait(500); if (dead) return; renderRound(); busy = false;
  }
  async function press(i) {
    if (busy || dead) return; lit(i, 220);
    const exp = seq();
    if (i === exp[pos]) {
      words.children[pos].classList.add('sung'); pos++;
      if (pos === exp.length) { busy = true; Snd.win(); await wait(1000); if (dead) return; round++; if (round >= P.rounds.length) solve(2); else { renderRound(); busy = false; } }
      return;
    }
    fails++; renderRound();
    if (fails === 3) { picks.forEach((k, j) => k.lab.textContent = B[j].name); tease(P.hint1, true); }
    else if (fails === 6) { tease(P.hint2, true); demo(); }
    else tease();
  }
  renderRound();
}

/* ---------- puzzle 3: fatten up (spam taps) ---------- */
function p3() {
  const P = C.puzzles.fat; const body = shell(3, P.title, PALS.p3);
  body.append(angelBox(P.info).root);
  const timer = el('div', 'timer', String(P.seconds)), count = el('div', 'timer', '0 / ' + P.tapGoal); const row = el('div', 'trow'); row.append(timer, count); body.append(row);
  const bar = el('div', 'bar'), fill = el('div', 'fill'); bar.append(fill); body.append(bar);
  const tapB = el('button', 'tapbtn', P.tapButton); tapB.type = 'button'; body.append(tapB);
  const sb = btn(P.startButton, 'big', start); body.append(sb);
  let taps = 0, left = P.seconds, tickT, dead = false, running = false, lastSnd = 0; wiz.w = 1; const foods = [];
  const base = W.draw;
  W.draw = (dt, t) => {
    base(dt, t);
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i]; f.p += dt * 4; if (f.p >= 1) { foods.splice(i, 1); continue; }
      const x = f.x + (wiz.x - f.x) * f.p, y = f.y + (wiz.y - 30 - f.y) * f.p - Math.sin(f.p * Math.PI) * 14;
      ctx.drawImage(f.c, Math.round(x - 7), Math.round(y - 7));
    }
  };
  S.cleanup = () => { dead = true; clearInterval(tickT); wiz.w = 1; document.removeEventListener('keydown', key); };
  function tap(e) {
    if (!running) return; taps++; wiz.w = Math.min(2.6, 1 + taps * .032); fill.style.width = Math.min(100, taps / P.tapGoal * 100) + '%'; count.textContent = taps + ' / ' + P.tapGoal;
    if (performance.now() - lastSnd > 70) { Snd.chomp(); lastSnd = performance.now(); }
    const r = game.getBoundingClientRect(), cx = e && e.clientX != null ? e.clientX : r.left + r.width / 2, cy = e && e.clientY != null ? e.clientY : r.top + r.height * .6;
    if (foods.length < 12) foods.push({ x: (cx - r.left) / r.width * LW, y: (cy - r.top) / r.height * LH, p: 0, c: Spr.get('food' + Math.floor(Math.random() * 4)) });
    tapB.classList.add('hit'); setTimeout(() => tapB.classList.remove('hit'), 50);
  }
  const key = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) tap(); } };
  document.addEventListener('keydown', key);
  tapB.addEventListener('pointerdown', e => { e.preventDefault(); tap(e); });
  function start() {
    sb.style.display = 'none'; taps = 0; left = P.seconds; wiz.w = 1; running = true; timer.textContent = left; count.textContent = '0 / ' + P.tapGoal; fill.style.width = '0%';
    tickT = setInterval(() => { left -= 0.1; timer.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) end(); }, 100);
  }
  async function end() {
    running = false; clearInterval(tickT); timer.textContent = '0';
    const ov = el('div', 'overlay'); ui.append(ov);
    if (taps < P.tapGoal) {
      Snd.fail(); ribSay('ribbit!'); Snd.croak(); ov.append(el('h2', '', taps + ' / ' + P.tapGoal), el('p', '', P.notEnough));
      ov.append(btn(P.retryButton, 'big', () => { ov.remove(); wiz.w = 1; sb.style.display = ''; timer.textContent = P.seconds; count.textContent = '0 / ' + P.tapGoal; fill.style.width = '0%'; })); return;
    }
    ov.remove(); if (!dead) solve(3);
  }
}

/* ---------- puzzle 4: mijau memory ---------- */
function p4() {
  const P = C.puzzles.cats; const body = shell(4, P.title, PALS.p4);
  const box = angelBox(P.info); body.append(box.root); const grid = el('div', 'cards'); body.append(grid);
  const pairs = Math.max(2, Math.min(6, P.pairs || 6));
  let cards = [], lock = true, first = null, fails = 0, matched = 0, dead = false;
  S.cleanup = () => { dead = true; };
  function deal() {
    const ids = []; for (let i = 0; i < pairs; i++) ids.push(i, i); shuffle(ids); grid.innerHTML = ''; matched = 0; first = null;
    cards = ids.map(id => { const b = el('button', 'card'); b.type = 'button'; const c = el('canvas'); c.width = 12; c.height = 11; c.getContext('2d').drawImage(Spr.get('cat' + id), 0, 0); b.append(c); b.dataset.id = id; b.addEventListener('click', () => tap(b)); grid.append(b); return b; });
  }
  async function showAll(ms, msg, delay) { lock = true; if (msg && !delay) box.set(msg); else if (msg) setTimeout(() => { if (!dead) box.set(msg); }, delay); cards.forEach(c => c.classList.add('up')); await wait(ms); if (dead) return; cards.forEach(c => c.classList.remove('up')); lock = false; }
  async function tap(b) {
    if (lock || b.classList.contains('up')) return; Snd.click(); b.classList.add('up');
    if (!first) { first = b; return; }
    const a = first; first = null; lock = true;
    if (a.dataset.id === b.dataset.id) { a.classList.add('done'); b.classList.add('done'); a.disabled = b.disabled = true; Snd.meow(); matched++; lock = false; if (matched === pairs) setTimeout(() => solve(4), 500); return; }
    fails++; await wait(750); if (dead) return; tease(fails === 3 || fails === 6 ? pick(P.cheers) : pick(P.teases)); deal();
    fails >= P.previewAfterFails ? showAll(P.previewAfterFailsMs, P.lookAgain, 2600) : showAll(P.previewMs, null);
  }
  deal(); showAll(P.previewMs, P.info);
}

/* ---------- puzzle 5: code lock ---------- */
function p5() {
  const P = C.puzzles.lock; const body = shell(5, P.title, PALS.p5);
  const box = angelBox(P.clue); body.append(box.root); const d = [0, 0, 0], lk = el('div', 'lock'), ds = []; body.append(lk);
  for (let i = 0; i < 3; i++) {
    const col = el('div', 'col'), up = el('button', 'arrow up'), dn = el('button', 'arrow dn'), disp = el('div', 'd', '0'); up.type = dn.type = 'button'; ds.push(disp);
    up.addEventListener('click', () => { Snd.click(); d[i] = (d[i] + 1) % 10; disp.textContent = d[i]; }); dn.addEventListener('click', () => { Snd.click(); d[i] = (d[i] + 9) % 10; disp.textContent = d[i]; });
    col.append(up, disp, dn); lk.append(col);
  }
  let fails = 0; const st = {};
  body.append(btn(P.openButton, 'big', () => {
    if (d.join('') === P.answer) { solve(5); return; }
    fails++; { const m = hintStep(fails, P.bully, P.hint, P.hint2, st, P.hint3); box.set(m, st.hint); }
  }));
}
const PUZZLES = [p1, p2, p3, p4, p5];

/* ---------- finale ---------- */
function sceneFinale() {
  ui.innerHTML = ''; resetChars({ mode: 'alive', x: 50, tx: 50, y: LH * .46, scale: 2, blood: false }); A.evil = 0; A.glitch = 0; A.hat = false; rib.on = true; let alive = false;
  W = { draw(dt, t) {
    drawShip(PALS.fin, t); drawAngel(LW * .74, LH * .46, 2, t); drawChars(dt, t);
    if (alive && Math.random() < .03) { burst(rnd(30, LW - 30), rnd(20, LH * .4), 24); Snd.boom(); }
    if (alive && Math.random() < .2) confetti(2);
    if (alive && Math.random() < .03) rib.hopT = t;
  } };
  flash(1400); Snd.jingle(); setTimeout(() => { alive = true; confetti(60); burst(LW / 2, LH / 3, 50); }, 300);
  setTimeout(() => say(C.finale.lines.map(l => ['Angel', l]), showMessage), 1400);
}
function showMessage() {
  A.happy = true;
  const ov = el('div', 'overlay end'); const m = el('div', 'msg', C.finale.message); m.append(el('div', 'sig', '- ' + C.finale.signature));
  ov.append(m, btn(C.finale.playAgain, 'big', () => location.reload())); ui.append(ov);
}

/* ---------- boot ---------- */
$('#mute').addEventListener('click', e => { const m = Snd.toggle(); e.target.textContent = m ? 'SND OFF' : 'SND ON'; });
$('#mute').addEventListener('pointerdown', e => { e.stopPropagation(); Snd.unlock(); });
document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });
fit(); sceneTitle(); requestAnimationFrame(loop);
