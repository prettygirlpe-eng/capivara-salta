// Todos os desenhos do jogo, feitos com formas no canvas. A luz vem sempre de cima, à esquerda.
const TH = {
  mata:     { sky: ['#1f9fd0', '#8fdcd8', '#fff0b8'], sun: '#fff6cf', far: '#7cc9b4', mid: '#3f9f7c', near: '#1f6f52', m: ['round', 'palm', 'round'], g: ['#7ccb3a', '#b6ea5a', '#a8623a', '#7d4327', '#5a2d1c'], liq: '#2aa7c9', deco: 'flower' },
  cerrado:  { sky: ['#f0884a', '#fbc06a', '#fff0b0'], sun: '#fffbe0', far: '#e39a63', mid: '#b8653b', near: '#7d3d2a', m: ['ipe', 'mound', 'ipe'], g: ['#d9a93a', '#f6d36a', '#c4552f', '#96381f', '#6b2516'], liq: '#3a9aa8', deco: 'grass' },
  gruta:    { sky: ['#1b1440', '#352a6e', '#5b4a9c'], far: '#463a86', mid: '#30265f', near: '#1f1845', m: ['stalag', 'crystal', 'stalag'], g: ['#8a7cd0', '#b9aef0', '#5a4c96', '#41356f', '#2c2350'], liq: '#28d0c0', deco: 'shroom', cave: 1 },
  praia:    { sky: ['#0f8fdc', '#6fd0f0', '#ffe9c4'], sun: '#ffffff', far: '#5fb9d8', mid: '#2f9fb0', near: '#d8a24e', m: ['sugar', 'boat', 'palm'], g: ['#ffe29a', '#fff4cc', '#e8b765', '#c48f45', '#95672f'], liq: '#13a5c4', deco: 'shell' },
  pantanal: { sky: ['#e8617a', '#f9a76c', '#ffe6a0'], sun: '#fff0b0', far: '#d9857a', mid: '#8a5570', near: '#4c3a58', m: ['round', 'palm', 'reed'], g: ['#8fb83c', '#c5dd62', '#7a5a48', '#5a3f38', '#3d2a2a'], liq: '#c0567a', deco: 'grass' },
  mangue:   { sky: ['#0f5f66', '#3f9c8c', '#c8e0a0'], sun: '#f4ffd8', far: '#3a8a80', mid: '#1f6560', near: '#124548', m: ['mangrove', 'mangrove', 'mangrove'], g: ['#5a8f5a', '#90c078', '#5c4a4a', '#43353a', '#2c2229'], liq: '#2f7f6a', deco: 'grass' },
  caatinga: { sky: ['#1fb0e0', '#a8e4e4', '#ffe0a0'], sun: '#ffffff', far: '#e0b080', mid: '#c98a50', near: '#7f8a3a', m: ['mesa', 'cactus', 'cactus'], g: ['#efc27a', '#ffe0a4', '#d88a4a', '#ad6232', '#7e4322'], liq: '#c86a30', deco: 'stone' },
  serra:    { sky: ['#5f8fd8', '#b4d0f4', '#ffe4ee'], sun: '#ffffff', far: '#a4bde4', mid: '#6484b8', near: '#35507f', m: ['peak', 'arau', 'arau'], g: ['#f4fbff', '#ffffff', '#6f8fc4', '#50699c', '#374a75'], liq: '#7fd0f0', deco: 'snow', fx: 'snow' },
  copas:    { sky: ['#0c7a6a', '#4fc08a', '#e8f59a'], sun: '#fbffd0', far: '#4fae78', mid: '#22805a', near: '#0f553f', m: ['round', 'liana', 'round'], g: ['#58c050', '#a0e870', '#8a5a38', '#653e28', '#44281a'], liq: '#2a9a8a', deco: 'flower', fx: 'leaf' },
  junina:   { sky: ['#1a1450', '#4a2a80', '#d0567a'], moon: 1, far: '#4a3488', mid: '#33246a', near: '#211748', m: ['round', 'house', 'flags'], g: ['#e2704a', '#ffa070', '#7a3c5a', '#592844', '#3b1a30'], liq: '#e05a3a', deco: 'grass', stars: 1 },
  fornalha: { sky: ['#2a0c1c', '#6e1a24', '#e0552a'], far: '#7a2028', mid: '#4c1420', near: '#2c0c18', m: ['stalag', 'pipe', 'pipe'], g: ['#8a5a58', '#c08a78', '#583238', '#3e2029', '#28131b'], liq: '#ff7a1c', deco: 'stone', cave: 1, fx: 'ember', lava: 1 },
  castelo:  { sky: ['#14203a', '#2f4a5c', '#7fae7a'], moon: 1, far: '#33566a', mid: '#20394e', near: '#122336', m: ['tower', 'tower', 'column'], g: ['#7f9a86', '#b4ccac', '#4d6468', '#374a50', '#223038'], liq: '#ff7a1c', deco: 'stone', cave: 1, fx: 'ember', lava: 1 }
};
const R = seed => () => ((seed = (seed * 16807) % 2147483647) & 0xffff) / 65536;
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function mix(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const disc = (c, x, y, r, f, ry) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); c.fill(); };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

// ---- cenário de fundo ----
const MOTIF = {
  round(c, x, y, s, f, d, r) { box(c, x - 4 * s, y - 60 * s, 8 * s, 70 * s, 2, d); for (const [a, b, q] of [[-24, -66, 24], [22, -70, 26], [0, -92, 30]]) disc(c, x + a * s, y + b * s, q * s, d); for (const [a, b, q] of [[-27, -70, 20], [18, -76, 20], [-5, -98, 24]]) disc(c, x + a * s, y + b * s, q * s, f); },
  palm(c, x, y, s, f, d, r) { const k = (r() - .5) * 34 * s, ty = y - 105 * s; c.strokeStyle = d; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 8); c.quadraticCurveTo(x + k * .1, y - 60 * s, x + k, ty); c.stroke(); for (let i = 0; i < 7; i++) { const a = -3.5 + i * .62, l = 46 * s; c.fillStyle = i % 2 ? f : d; c.beginPath(); c.moveTo(x + k, ty); c.quadraticCurveTo(x + k + Math.cos(a) * l * .7, ty + Math.sin(a) * l * .7 - 14 * s, x + k + Math.cos(a) * l, ty + Math.sin(a) * l * .6 + 14 * s); c.quadraticCurveTo(x + k + Math.cos(a) * l * .5, ty + Math.sin(a) * l * .4, x + k, ty + 6 * s); c.fill(); } },
  ipe(c, x, y, s, f, d, r) { line(c, d, 6 * s, x, y + 8, x + 4 * s, y - 40 * s, x - 14 * s, y - 72 * s); line(c, d, 5 * s, x + 4 * s, y - 40 * s, x + 22 * s, y - 74 * s); const q = r() < .5 ? '#ffd23e' : '#f0779a'; for (const [a, b, z] of [[-22, -80, 17], [2, -92, 20], [26, -82, 18]]) { disc(c, x + a * s, y + b * s, z * s, mix(q, d, .45)); disc(c, x + (a - 3) * s, y + (b - 4) * s, z * s * .8, mix(q, f, .18)); } },
  mound(c, x, y, s, f, d) { c.fillStyle = f; c.beginPath(); c.moveTo(x - 30 * s, y + 8); c.bezierCurveTo(x - 24 * s, y - 50 * s, x - 12 * s, y - 78 * s, x, y - 80 * s); c.bezierCurveTo(x + 16 * s, y - 76 * s, x + 22 * s, y - 40 * s, x + 32 * s, y + 8); c.fill(); c.fillStyle = d; c.beginPath(); c.moveTo(x + 4 * s, y - 79 * s); c.bezierCurveTo(x + 18 * s, y - 70 * s, x + 22 * s, y - 40 * s, x + 32 * s, y + 8); c.lineTo(x + 8 * s, y + 8); c.quadraticCurveTo(x + 14 * s, y - 40 * s, x + 4 * s, y - 79 * s); c.fill(); },
  stalag(c, x, y, s, f, d) { poly(c, f, x - 26 * s, y + 8, x - 5 * s, y - 110 * s, x + 2 * s, y - 112 * s, x + 28 * s, y + 8); poly(c, d, x + 2 * s, y - 112 * s, x + 28 * s, y + 8, x + 6 * s, y + 8); poly(c, d, x + 30 * s, y - 330, x + 72 * s, y - 330, x + 50 * s, y - 330 + 110 * s); },
  crystal(c, x, y, s, f, d) { for (const [a, h, w] of [[-14, 46, 9], [2, 74, 12], [18, 38, 8]]) { poly(c, mix('#6fe8e0', f, .45), x + (a - w) * s, y + 8, x + (a - w) * s, y - h * s, x + a * s, y - (h + 14) * s, x + a * s, y + 8); poly(c, mix('#6fe8e0', d, .75), x + a * s, y + 8, x + a * s, y - (h + 14) * s, x + (a + w) * s, y - h * s, x + (a + w) * s, y + 8); } },
  sugar(c, x, y, s, f, d) { c.fillStyle = f; c.beginPath(); c.moveTo(x - 80 * s, y + 8); c.bezierCurveTo(x - 50 * s, y - 40 * s, x - 40 * s, y - 135 * s, x, y - 140 * s); c.bezierCurveTo(x + 44 * s, y - 130 * s, x + 40 * s, y - 40 * s, x + 90 * s, y + 8); c.fill(); c.fillStyle = d; c.beginPath(); c.moveTo(x + 6 * s, y - 139 * s); c.bezierCurveTo(x + 44 * s, y - 128 * s, x + 40 * s, y - 40 * s, x + 90 * s, y + 8); c.lineTo(x + 28 * s, y + 8); c.quadraticCurveTo(x + 26 * s, y - 90 * s, x + 6 * s, y - 139 * s); c.fill(); },
  boat(c, x, y, s, f, d) { poly(c, '#fff4dc', x, y - 70 * s, x, y - 16 * s, x - 34 * s, y - 16 * s); poly(c, '#ff8a5c', x + 4 * s, y - 60 * s, x + 4 * s, y - 16 * s, x + 26 * s, y - 16 * s); poly(c, '#a04a34', x - 38 * s, y - 12 * s, x + 32 * s, y - 12 * s, x + 20 * s, y + 6, x - 26 * s, y + 6); },
  reed(c, x, y, s, f, d, r) { for (let i = 0; i < 9; i++) { const a = (i - 4) * 7 * s, h = (50 + r() * 50) * s; line(c, i % 2 ? f : d, 3 * s, x + a * .5, y + 8, x + a, y - h); if (i % 3 === 0) box(c, x + a - 4 * s, y - h - 18 * s, 8 * s, 24 * s, 4 * s, d); } },
  mangrove(c, x, y, s, f, d) { for (const a of [-34, -20, -8, 10, 22, 36]) { c.strokeStyle = d; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, y - 48 * s); c.quadraticCurveTo(x + a * s, y - 40 * s, x + a * s, y + 10); c.stroke(); } line(c, d, 9 * s, x, y - 44 * s, x - 4 * s, y - 90 * s); for (const [a, b, q] of [[-30, -92, 24], [26, -90, 26], [0, -112, 30]]) { disc(c, x + a * s, y + b * s, q * s, d, q * s * .75); disc(c, x + (a - 4) * s, y + (b - 6) * s, q * s * .8, f, q * s * .56); } },
  mesa(c, x, y, s, f, d) { poly(c, f, x - 100 * s, y + 8, x - 66 * s, y - 96 * s, x + 60 * s, y - 102 * s, x + 104 * s, y + 8); poly(c, d, x + 24 * s, y - 100 * s, x + 60 * s, y - 102 * s, x + 104 * s, y + 8, x + 40 * s, y + 8); },
  cactus(c, x, y, s, f, d) { const arm = (o, w, col) => { line(c, col, w * s, x + o, y + 8, x + o, y - 88 * s); line(c, col, w * .8 * s, x + o, y - 34 * s, x + o - 26 * s, y - 38 * s, x + o - 26 * s, y - 68 * s); line(c, col, w * .8 * s, x + o, y - 48 * s, x + o + 24 * s, y - 52 * s, x + o + 24 * s, y - 82 * s); }; arm(0, 15, d); arm(-2 * s, 8, f); disc(c, x, y - 97 * s, 5 * s, '#ff5a7a'); },
  peak(c, x, y, s, f, d) { poly(c, f, x - 120 * s, y + 8, x - 10 * s, y - 150 * s, x + 130 * s, y + 8); poly(c, d, x - 10 * s, y - 150 * s, x + 130 * s, y + 8, x + 24 * s, y + 8, x + 6 * s, y - 70 * s); poly(c, '#ffffff', x - 42 * s, y - 104 * s, x - 10 * s, y - 150 * s, x + 28 * s, y - 107 * s, x + 8 * s, y - 116 * s, x - 6 * s, y - 100 * s, x - 22 * s, y - 116 * s); },
  arau(c, x, y, s, f, d) { box(c, x - 4 * s, y - 104 * s, 8 * s, 112 * s, 2, d); for (let i = 0; i < 3; i++) { const w = (22 + i * 12) * s, yy = y - (62 + (2 - i) * 0 + i * 20) * s; c.strokeStyle = d; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x - w, yy - 12 * s); c.quadraticCurveTo(x, yy + 14 * s, x + w, yy - 12 * s); c.stroke(); for (const q of [-1, -.55, 0, .55, 1]) { disc(c, x + q * w, yy - (Math.abs(q) * 14 - 1) * s, 11 * s, d, 7 * s); disc(c, x + q * w - 2, yy - (Math.abs(q) * 14 + 3) * s, 10 * s, f, 5 * s); disc(c, x + q * w - 3, yy - (Math.abs(q) * 14 + 7) * s, 7 * s, '#f2f8ff', 2.4 * s); } } },
  liana(c, x, y, s, f, d) { box(c, x - 12 * s, y - 420, 24 * s, 440, 0, f); box(c, x + 3 * s, y - 420, 9 * s, 440, 0, d); c.strokeStyle = d; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 300); c.quadraticCurveTo(x + 70 * s, y - 170, x + 130 * s, y - 330); c.stroke(); },
  house(c, x, y, s, f, d) { box(c, x - 38 * s, y - 52 * s, 76 * s, 62 * s, 0, f); poly(c, d, x - 48 * s, y - 50 * s, x - 26 * s, y - 84 * s, x + 26 * s, y - 84 * s, x + 48 * s, y - 50 * s); box(c, x - 24 * s, y - 36 * s, 18 * s, 20 * s, 2, '#ffd36a'); box(c, x + 8 * s, y - 36 * s, 18 * s, 44 * s, 2, '#ffae4a'); },
  flags(c, x, y, s, f, d) { box(c, x - 4, y - 170, 8, 180, 2, f); box(c, x + 176, y - 170, 8, 180, 2, f); c.strokeStyle = '#ffe9c0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 164); c.quadraticCurveTo(x + 90, y - 100, x + 180, y - 164); c.stroke(); for (let i = 1; i < 10; i++) { const t = i / 10, px = x + 180 * t, py = y - 164 + 128 * t * (1 - t); poly(c, ['#ff5a5a', '#ffd23e', '#4ad0b0', '#5a9aff', '#ff8ac0'][i % 5], px - 6, py, px + 6, py, px + 6, py + 17, px, py + 11, px - 6, py + 17); } },
  pipe(c, x, y, s, f, d) { box(c, x - 16 * s, y - 210 * s, 32 * s, 230 * s, 0, f); box(c, x + 5 * s, y - 210 * s, 11 * s, 230 * s, 0, d); box(c, x - 21 * s, y - 216 * s, 42 * s, 14 * s, 3, f); box(c, x - 60 * s, y - 60 * s, 60 * s, 24 * s, 3, f); disc(c, x, y - 120 * s, 11 * s, d); disc(c, x, y - 120 * s, 7 * s, '#ffb04a'); },
  tower(c, x, y, s, f, d) { box(c, x - 34 * s, y - 170 * s, 68 * s, 190 * s, 0, f); box(c, x + 10 * s, y - 170 * s, 24 * s, 190 * s, 0, d); for (let i = 0; i < 4; i++) box(c, x + (-40 + i * 22) * s, y - 190 * s, 14 * s, 26 * s, 0, i > 1 ? d : f); box(c, x - 40 * s, y - 172 * s, 80 * s, 10 * s, 0, f); box(c, x - 16 * s, y - 132 * s, 14 * s, 26 * s, 7 * s, '#ffcf6a'); box(c, x - 16 * s, y - 78 * s, 14 * s, 26 * s, 7 * s, d); },
  column(c, x, y, s, f, d) { box(c, x - 15 * s, y - 420, 30 * s, 440, 0, f); box(c, x + 5 * s, y - 420, 10 * s, 440, 0, d); poly(c, '#b8324a', x + 40 * s, y - 330, x + 84 * s, y - 330, x + 84 * s, y - 220, x + 62 * s, y - 240, x + 40 * s, y - 220); disc(c, x + 62 * s, y - 285, 11 * s, '#ffd23e'); }
};
const BW = 1280, BH = 560; // tamanho de uma camada de fundo, que se repete na horizontal
function layer(th, i, S) {
  const t = TH[th], cv = document.createElement('canvas'); cv.width = Math.ceil(BW * S); cv.height = Math.ceil(BH * S);
  const c = cv.getContext('2d'), r = R(th.length * 991 + i * 77 + th.charCodeAt(1)), f = [t.far, t.mid, t.near][i], d = mix(f, t.g[4], .3), base = [400, 440, 490][i];
  c.scale(cv.width / BW, cv.height / BH);
  const a = 6.2832 / BW, p = r() * 6, hill = x => base - 26 * Math.sin(a * 2 * x + p) - 14 * Math.sin(a * 5 * x + p * 2);
  const n = [6, 8, 6][i], fn = MOTIF[t.m[i]];
  for (let k = 0; k < n; k++) { const x = (k + .2 + r() * .5) * BW / n, s = [.75, .85, 1.25][i] * (.8 + r() * .5), q = r() * 1e6 | 0; for (const o of [-BW, 0, BW]) fn(c, x + o, hill(x) + 6, s, f, d, R(q + 1)); }
  c.fillStyle = f; c.beginPath(); c.moveTo(0, BH); for (let x = 0; x <= BW; x += 16) c.lineTo(x, hill(x)); c.lineTo(BW, BH); c.fill();
  c.fillStyle = d; c.globalAlpha = .35; c.beginPath(); c.moveTo(0, BH); for (let x = 0; x <= BW; x += 16) c.lineTo(x, hill(x) + 34 + 10 * Math.sin(a * 4 * x + p)); c.lineTo(BW, BH); c.fill();
  return cv;
}
const BG = {};
function drawBack(c, th, cam, vw, vh, oy, S, time) {
  const t = TH[th], key = th + Math.round(S * 100); let L = BG[key];
  if (!L) { for (const k in BG) if (Object.keys(BG).length > 2) delete BG[k]; L = BG[key] = [0, 1, 2].map(i => layer(th, i, Math.min(S, 1.6))); }
  const g = c.createLinearGradient(0, 0, 0, oy + 440); t.sky.forEach((s, i) => g.addColorStop([0, .55, 1][i], s)); c.fillStyle = g; c.fillRect(0, 0, vw, vh);
  if (t.stars) for (let i = 0; i < 60; i++) disc(c, hash(i, 3) * vw, hash(i, 9) * (oy + 260), .8 + hash(i, 5) * 1.3, '#fff6d8');
  const sx = vw * .74, sy = Math.max(96, oy * .5 + 96);
  if (t.sun) { c.globalAlpha = .22; disc(c, sx, sy, 92, t.sun); c.globalAlpha = .35; disc(c, sx, sy, 66, t.sun); c.globalAlpha = 1; disc(c, sx, sy, 44, t.sun); }
  if (t.moon) { c.globalAlpha = .16; disc(c, sx, sy, 84, '#fff2c8'); c.globalAlpha = 1; disc(c, sx, sy, 44, '#fff2c8'); disc(c, sx + 12, sy + 8, 9, '#ecd9a4'); disc(c, sx - 16, sy - 10, 6, '#ecd9a4'); disc(c, sx - 8, sy + 18, 5, '#ecd9a4'); }
  if (!t.cave && !t.stars) for (let i = 0; i < 6; i++) { const w = 60 + hash(i, 1) * 60, x = ((hash(i, 2) * (vw + 400) - cam * .06 + time * .1 * (1 + i % 3)) % (vw + 400) + vw + 400) % (vw + 400) - 200, y = 30 + hash(i, 4) * (oy + 170); c.globalAlpha = .75; c.fillStyle = mix('#ffffff', t.sky[1], .15); c.beginPath(); c.ellipse(x, y, w * .5, 13, 0, 0, 7); c.ellipse(x - w * .16, y - 11, w * .22, 15, 0, 0, 7); c.ellipse(x + w * .14, y - 8, w * .18, 11, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  L.forEach((cv, i) => { const v = [.15, .32, .55][i]; let x = -((cam * v) % BW); if (x > 0) x -= BW; for (; x < vw; x += BW) c.drawImage(cv, x, oy - 70, BW + 1, BH); });
  if (oy + 480 < vh) { c.fillStyle = mix(t.near, t.g[4], .25); c.fillRect(0, oy + 488, vw, vh); }
}

// ---- terreno: blocos fixos vão para faixas guardadas em memória ----
const CH = 8;
function chunk(w, i, S, th) {
  const cv = document.createElement('canvas'), pad = 1; cv.width = Math.ceil((CH * T + pad) * S); cv.height = Math.ceil(VH * S);
  const c = cv.getContext('2d'), t = TH[th], [top, hi, body, dark, deep] = t.g, at = (x, y) => x < 0 || x >= w.W ? '#' : y < 0 ? (w.at(x, 0) === '#' ? '#' : ' ') : y >= ROWS ? '#' : w.at(x, y);
  c.scale(S, S); c.translate(-i * CH * T, 0);
  const each = f => { for (let x = i * CH - 2; x < i * CH + CH + 2; x++) if (x >= 0 && x < w.W) for (let y = 0; y < ROWS; y++) f(x, y, w.at(x, y), x * T, y * T); };
  each((x, y, s, X, Y) => { // enfeites atrás
    if (s !== '#' || y < 2 || at(x, y - 1) !== ' ') return; const h = hash(x, y * 7);
    if (t.deco === 'flower' || t.deco === 'grass') { if (h < .16) { for (const [a, b, q] of [[-10, -8, 13], [10, -8, 13], [0, -17, 15]]) disc(c, X + 16 + a, Y + b, q, mix(top, dark, .35)); for (const [a, b, q] of [[-12, -11, 9], [8, -11, 9], [-3, -21, 10]]) disc(c, X + 16 + a, Y + b, q, mix(top, dark, .1)); } }
  });
  each((x, y, s, X, Y) => {
    if (s === '#') {
      const g = Math.min(1, y / ROWS); c.fillStyle = mix(body, dark, Math.max(0, g - .72) * 2.2); c.fillRect(X, Y, T + .6, T + .6);
      const h = hash(x, y);
      if (h < .3) { box(c, X + 5 + h * 30, Y + 10, 13, 8, 4, dark); box(c, X + 4 + h * 30, Y + 8, 12, 7, 4, mix(body, hi, .28)); }
      else if (h > .78) { disc(c, X + 9, Y + 20, 2.4, dark); disc(c, X + 21, Y + 12, 3, dark); }
      if (at(x - 1, y) !== '#') { c.fillStyle = mix(body, hi, .3); c.fillRect(X, Y, 4, T); }
      if (at(x + 1, y) !== '#') { c.fillStyle = dark; c.fillRect(X + T - 6, Y, 6, T); }
      if (at(x, y + 1) !== '#') { c.fillStyle = dark; c.fillRect(X, Y + T - 6, T, 6); }
    }
    if (s === 'X') { box(c, X, Y, T, T, 4, deep); box(c, X + 1, Y + 1, T - 3, T - 4, 4, mix(body, '#8a8a94', .45)); box(c, X + 1, Y + 1, T - 3, 5, 3, mix(hi, '#c0c0c8', .4)); box(c, X + 8, Y + 11, 15, 11, 3, mix(body, '#5a5a66', .5)); }
    if (s === '-') { const l = at(x - 1, y) !== '-', r = at(x + 1, y) !== '-'; c.fillStyle = '#5c3420'; c.fillRect(X, Y + 3, T, 11); c.fillStyle = '#b87840'; c.fillRect(X, Y, T, 9); c.fillStyle = '#e6ab66'; c.fillRect(X, Y, T, 3); if (l) disc(c, X + 3, Y + 6, 5, '#8a5230', 7); if (r) disc(c, X + T - 3, Y + 6, 5, '#e0b078', 7); if (at(x, y - 1) === ' ' && hash(x, y) < .5) line(c, top, 3, X + 10, Y + 13, X + 9, Y + 19); }
    if (s === '^' || s === 'v') for (let k = 0; k < 3; k++) { const a = X + k * 10.6, u = s === '^' ? Y + T : Y, v = s === '^' ? Y + 7 : Y + T - 7; poly(c, '#5b6474', a, u, a + 5.3, v, a + 10.6, u); poly(c, '#e9eef6', a + 1, u, a + 5.3, v, a + 5.6, u); }
  });
  each((x, y, s, X, Y) => { // cobertura de grama, areia ou neve
    if (s !== '#' || at(x, y - 1) === '#') return; const L = at(x - 1, y) !== '#' || at(x - 1, y - 1) === '#', RR = at(x + 1, y) !== '#' || at(x + 1, y - 1) === '#';
    const l = L && at(x - 1, y) !== '#' ? -4 : 0, r = RR && at(x + 1, y) !== '#' ? 4 : 0;
    c.fillStyle = mix(top, dark, .45); c.beginPath(); c.roundRect(X + l, Y - 1, T + r - l, 13, [l ? 6 : 0, r ? 6 : 0, 0, 0]); for (let k = 0; k < 4; k++) c.ellipse(X + 4 + k * 8, Y + 12, 4.4, 5 + hash(x * 4 + k, y) * 5, 0, 0, 7); c.fill();
    c.fillStyle = top; c.beginPath(); c.roundRect(X + l, Y - 2, T + r - l, 11, [l ? 6 : 0, r ? 6 : 0, 0, 0]); for (let k = 0; k < 4; k++) c.ellipse(X + 4 + k * 8, Y + 8, 4.2, 4 + hash(x * 4 + k, y) * 5, 0, 0, 7); c.fill();
    c.fillStyle = hi; c.fillRect(X + l + (l ? 3 : 0), Y - 2, T + r - l - (l ? 3 : 0) - (r ? 5 : 0), 3.4);
    const h = hash(x * 3, y); if (at(x, y - 1) !== ' ') return;
    if (t.deco === 'flower' && h < .22) { line(c, mix(top, dark, .3), 2, X + 16, Y, X + 17, Y - 12); for (let k = 0; k < 5; k++) disc(c, X + 17 + Math.cos(k * 1.257) * 4, Y - 14 + Math.sin(k * 1.257) * 4, 3, h < .1 ? '#ff6f91' : '#fff3c4'); disc(c, X + 17, Y - 14, 2.4, '#ffb52e'); }
    if ((t.deco === 'grass' || t.deco === 'flower') && h > .6) for (let k = 0; k < 4; k++) line(c, k % 2 ? hi : top, 2.4, X + 8 + k * 5, Y, X + 5 + k * 6.5, Y - 8 - (k % 3) * 3);
    if (t.deco === 'shroom' && h < .2) { box(c, X + 13, Y - 11, 6, 12, 2, '#e8dcff'); c.fillStyle = '#3ff0d8'; c.beginPath(); c.arc(X + 16, Y - 10, 10, 3.1416, 0); c.fill(); disc(c, X + 12, Y - 14, 2, '#e0fffa'); }
    if (t.deco === 'shell' && h < .15) { c.fillStyle = '#ff9a8a'; c.beginPath(); c.arc(X + 16, Y, 7, 3.1416, 0); c.fill(); for (const k of [-4, 0, 4]) line(c, '#fff0e0', 1.2, X + 16, Y - 1, X + 16 + k, Y - 6); }
    if (t.deco === 'stone' && h < .18) { disc(c, X + 14, Y - 1, 9, dark, 7); disc(c, X + 12, Y - 3, 7, mix(body, hi, .5), 5); }
    if (t.deco === 'snow' && h < .2) disc(c, X + 14, Y - 1, 13, '#ffffff', 7);
  });
  return cv;
}
function drawDyn(c, w, s, X, Y, time) {
  if (s === '?' || s === 'P' || s === 'Q') {
    const col = s === '?' ? ['#ffc52e', '#ffe58a', '#c9791a'] : s === 'P' ? ['#ff8a2a', '#ffc27a', '#b84d12'] : ['#a8643c', '#dba274', '#6b3a20'];
    box(c, X, Y, T, T, 6, col[2]); box(c, X + 1, Y + 1, T - 3, T - 5, 6, col[0]); box(c, X + 4, Y + 3, T - 11, 4, 2, col[1]);
    const q = 1 + Math.sin(time / 14) * .06; c.save(); c.translate(X + 15.5, Y + 17); c.scale(q, q); if (s === '?') poly(c, '#fff8dc', 0, -9, 2.6, -3, 9, -2.4, 4, 2, 5.6, 8.4, 0, 5, -5.6, 8.4, -4, 2, -9, -2.4, -2.6, -3); else if (s === 'P') { disc(c, 0, 1, 7, '#fff2d8'); disc(c, 0, 1, 5, '#ffa53a'); poly(c, '#5fb53a', 0, -5, 7, -10, 5, -4); } else { box(c, -7, -4, 11, 11, 2, '#fff2d8'); c.strokeStyle = '#fff2d8'; c.lineWidth = 2; c.beginPath(); c.arc(5, 1, 3, -1.5, 1.5); c.stroke(); } c.restore();
  } else if (s === 'U') { box(c, X, Y, T, T, 6, '#4f3a34'); box(c, X + 1, Y + 1, T - 3, T - 5, 6, '#8d7268'); for (const [a, b] of [[7, 7], [24, 7], [7, 22], [24, 22]]) disc(c, X + a, Y + b, 2, '#5f4840'); }
  else if (s === 'B') { box(c, X, Y, T, T, 3, '#7a2c1c'); for (const [a, b, u] of [[1, 1, 14], [17, 1, 13], [1, 11.5, 6], [9, 11.5, 14], [25, 11.5, 5], [1, 22, 14], [17, 22, 13]]) { box(c, X + a, Y + b, u, 8.5, 2, '#d8653a'); c.fillStyle = '#f59a6a'; c.fillRect(X + a + 1, Y + b, u - 2, 2.4); } }
  else if (s === 'c') { const k = w.crumbs.find(k => k.x * T === X && k.y * T === Y), sh = k ? Math.sin(time * 1.4) * 2 : 0; X += sh; box(c, X + 1, Y + 1, T - 2, 15, 3, '#6e4526'); box(c, X + 1, Y, T - 2, 11, 3, '#d6a05a'); line(c, '#6e4526', 1.8, X + 9, Y + 1, X + 13, Y + 6, X + 10, Y + 11); line(c, '#6e4526', 1.8, X + 22, Y + 1, X + 19, Y + 7, X + 23, Y + 11); }
  else if (s === 'D') { box(c, X + 3, Y, 26, T + 1, 0, '#4a2f2a'); c.fillStyle = '#a87850'; c.fillRect(X + 5, Y, 9, T + 1); c.fillStyle = '#8a5c3c'; c.fillRect(X + 17, Y, 9, T + 1); c.fillStyle = '#c9ccd6'; c.fillRect(X + 3, Y + 12, 26, 5); }
}
function drawLiquid(c, w, th, x0, x1, vh, time) {
  const t = TH[th];
  for (let x = x0; x <= x1; x++) if (w.at(x, ROWS - 1) === 'L') { let e = x; while (e <= x1 && w.at(e, ROWS - 1) === 'L') e++;
    const X = x * T, E = e * T, y = (ROWS - 1) * T + 10; c.globalAlpha = t.lava ? 1 : .8; c.fillStyle = t.liq; c.beginPath(); c.moveTo(X, vh); for (let q = X; q <= E; q += 8) c.lineTo(q, y + Math.sin(q / 19 + time / 22) * 3); c.lineTo(E, vh); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = t.lava ? '#ffe07a' : mix(t.liq, '#ffffff', .65); c.lineWidth = 3; c.beginPath(); for (let q = X; q <= E; q += 8) c.lineTo(q, y + Math.sin(q / 19 + time / 22) * 3); c.stroke();
    for (let q = x; q < e; q++) { const h = hash(q, 1), k = ((time / 90 + h * 5) % 2); if (t.lava) { if (k < 1) disc(c, q * T + h * 30, y + 14 - k * 10, 3 * (1 - k) + 1, '#ffd24a'); } else if (h < .4) line(c, mix(t.liq, '#ffffff', .4), 2, q * T + 4 + Math.sin(time / 40 + h * 9) * 5, y + 14, q * T + 18 + Math.sin(time / 40 + h * 9) * 5, y + 14); }
    x = e; }
}

// ---- personagens ----
const INK = '#3a2018';
function orange(c, x, y, r) { disc(c, x, y, r + 1.4, '#8a3d0c'); disc(c, x, y, r, '#ff9a1f'); disc(c, x - r * .35, y - r * .35, r * .35, '#ffd08a'); poly(c, '#3f9a34', x, y - r, x + r * 1.1, y - r * 1.7, x + r * .8, y - r * .8); }
function pepper(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#e0202c'; c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(0, -9, 6, -4); c.quadraticCurveTo(8, 8, -4, 13); c.quadraticCurveTo(1, 6, -6, -4); c.fill(); line(c, '#ff9a90', 1.6, -2, -2, 0, 4); line(c, '#3f9a34', 3, 0, -7, 3, -12); c.restore(); }
// capivara olhando para a direita, com os pés em (0, 0)
function capy(c, o) {
  const run = o.run || 0, a = Math.sin(run) * 6, b = Math.sin(run + 3.14) * 6, bob = o.air ? 0 : Math.abs(Math.cos(run)) * 1.4 * (o.run ? 1 : 0), fur = '#b87342', sh = '#8d5230', lt = '#dba06a';
  const legs = (x, d, col) => { const lift = Math.max(0, -d) * .5; line(c, INK, 8.6, x, -9, x + (o.air ? d * .9 : d), -3.6 - lift); line(c, col, 6, x, -9, x + (o.air ? d * .9 : d), -4 - lift); };
  const A = o.air ? -6 : a, B = o.air ? 6 : b;
  legs(-8, B, sh); legs(6, A, sh); c.save(); c.translate(0, -bob);
  const bodyP = () => { c.beginPath(); c.ellipse(-3, -14, 14.5, 10.5, -.06, 0, 7); }, headP = () => { c.beginPath(); c.roundRect(-2, -33, 21, 18.5, [9, 8, 7, 8]); };
  c.lineWidth = 3; c.strokeStyle = INK; bodyP(); c.stroke(); disc(c, -.5, -32, 4.6, INK); headP(); c.stroke();
  bodyP(); c.fillStyle = fur; c.fill(); c.save(); bodyP(); c.clip(); disc(c, 0, -4, 15, sh, 7); disc(c, -7, -22, 9, lt, 4); c.restore();
  disc(c, -.5, -32, 3.2, sh); headP(); c.fillStyle = fur; c.fill(); c.save(); headP(); c.clip(); c.fillStyle = sh; c.fillRect(-2, -18.5, 22, 5); disc(c, 6, -33, 8, lt, 3); box(c, 13.5, -29, 7, 9, 3, '#6d3c26'); c.restore();
  if (o.sad) { line(c, INK, 2, 5, -28, 9, -24); line(c, INK, 2, 9, -28, 5, -24); } else if (o.blink) line(c, INK, 2, 5, -25.5, 9.5, -25.5); else { disc(c, 7.4, -26, 2.9, INK, 3.3); disc(c, 8.3, -27.2, 1.1, '#fff'); }
  line(c, INK, 1.6, 11, -18.4, 15, -17.6, 18, -19); disc(c, 4.5, -20.4, 2.3, '#e88a6a', 1.5);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-6, -18.5, 16.5, 7, 3.5); c.fill(); box(c, -5, -17.5, 14.5, 5, 2.5, '#e8303f'); const f = o.air ? -4 : Math.sin(run * .7) * 2; poly(c, INK, -4, -18.5, -16.5, -19 + f, -14, -10.5 + f); poly(c, '#e8303f', -4, -16.8, -14.6, -17.5 + f, -13, -12.5 + f);
  legs(-11, A, fur); legs(4, B, fur);
  if (o.pow === 1) orange(c, 7, -38.5, 5.6); if (o.pow === 2) pepper(c, 7, -36, .8);
  c.restore();
}
const eye = (c, x, y, r = 3.6, dx = 1) => { disc(c, x, y, r, '#fff'); disc(c, x + dx, y + .6, r * .5, '#1a1420'); };
const DRAW = {
  crab(c, e, t) { const w = Math.sin(t / 4) * 2; for (const s of [-1, 1]) { for (const k of [6, 10]) line(c, '#8f1f2a', 3, s * k, -7, s * (k + 5), -1 + (k === 6 ? w : -w) * .6); line(c, '#8f1f2a', 4, s * 11, -12, s * 17, -17); disc(c, s * 17, -20, 6, '#8f1f2a'); disc(c, s * 16.5, -20.6, 4.6, '#ff6a4e'); poly(c, '#8f1f2a', s * 17, -20, s * 14, -27, s * 20, -27); line(c, '#8f1f2a', 2.4, s * 4.5, -17, s * 5, -23); } disc(c, 0, -11, 14, '#8f1f2a', 9.5); disc(c, 0, -11.6, 12.5, '#f2452f', 8); disc(c, -4, -15, 6, '#ff8a68', 2.4); eye(c, -5, -24, 3.8); eye(c, 5, -24, 3.8); line(c, '#8f1f2a', 1.6, -3, -7.5, 0, -6.4, 3, -7.5); },
  tatu(c, e, t) { if (e.st) { c.save(); c.translate(0, -12); c.rotate(e.st === 2 ? t / 3 * e.dir : e.c > 260 ? Math.sin(t) * .15 : 0); disc(c, 0, 0, 13.5, '#4a3a34'); disc(c, 0, 0, 12, '#c79a6a'); for (const a of [0, 1.05, 2.1]) line(c, '#7d5a40', 2, Math.cos(a) * 11, Math.sin(a) * 11, -Math.cos(a) * 11, -Math.sin(a) * 11); disc(c, -4, -5, 4, '#edcb9a', 2.6); c.restore(); return; } const w = Math.sin(t / 5) * 3; line(c, '#4a3a34', 5, -6, -5, -6 + w, -2); line(c, '#4a3a34', 5, 6, -5, 6 - w, -2); line(c, '#4a3a34', 4, -12, -7, -19, -3); c.fillStyle = '#4a3a34'; c.beginPath(); c.roundRect(7, -16, 14, 10, 5); c.fill(); box(c, 8, -15, 12, 8, 4, '#e0b48a'); line(c, '#4a3a34', 4, 10, -15, 9, -21); line(c, '#e0b48a', 2, 10, -15, 9, -20); disc(c, 14.5, -12, 1.6, '#1a1420'); c.fillStyle = '#4a3a34'; c.beginPath(); c.ellipse(-1, -7, 14.5, 17, 0, 3.1416, 0); c.fill(); c.fillStyle = '#c79a6a'; c.beginPath(); c.ellipse(-1, -7.5, 13, 15, 0, 3.1416, 0); c.fill(); for (const k of [-7, -1, 5]) line(c, '#7d5a40', 2, k, -8, k - 1, -20 + Math.abs(k + 1) * .6); disc(c, -6, -17, 4, '#edcb9a', 2); },
  ourico(c, e, t) { for (let i = 0; i < 9; i++) { const a = 3.3 + i * .32; poly(c, i % 2 ? '#fff0c8' : '#2e2438', Math.cos(a - .2) * 9 - 2, Math.sin(a - .2) * 9 - 7, Math.cos(a) * 21 - 2, Math.sin(a) * 19 - 7, Math.cos(a + .2) * 9 - 2, Math.sin(a + .2) * 9 - 7); } disc(c, -1, -8, 13, '#2e2438', 9); disc(c, -2, -9, 10, '#5a4870', 6.5); c.fillStyle = '#2e2438'; c.beginPath(); c.ellipse(10, -7, 8.5, 6.5, .2, 0, 7); c.fill(); disc(c, 10, -7, 7, '#d8a880', 5); disc(c, 17, -6, 2.4, '#1a1420'); disc(c, 10.5, -9, 1.6, '#1a1420'); line(c, '#1a1420', 1.6, 7.5, -13, 12, -11.6); const w = Math.sin(t / 5) * 2; line(c, '#2e2438', 4, -6, -2, -6 + w, -1); line(c, '#2e2438', 4, 6, -2, 6 - w, -1); },
  fly(c, e, t) { const f = Math.sin(t * 1.3); c.globalAlpha = .7; for (const s of [-1, 1]) { c.fillStyle = '#d8f4ff'; c.beginPath(); c.ellipse(-3 + s * 5, -19, 4.5, 11, s * .5 + f * .4, 0, 7); c.fill(); } c.globalAlpha = 1; for (const k of [-6, 0, 5]) line(c, '#2c2440', 1.8, k, -7, k - 3, -1); disc(c, -5, -10, 10.5, '#2c2440', 6.5); disc(c, -5, -10.5, 9, '#7a5ac8', 5); for (const k of [-9, -4]) line(c, '#ffd24a', 2.6, k, -14.5, k, -6.5); disc(c, 7, -13, 7, '#2c2440'); disc(c, 7, -13, 5.6, '#a080ea'); eye(c, 9, -14, 3.6); line(c, '#2c2440', 2.2, 13, -11, 20, -6); },
  pira(c, e) { c.save(); c.translate(0, -14); c.rotate(e.dir < 0 ? -1.57 : 1.57); poly(c, '#16365a', -9, 0, -21, -10, -18, 0, -21, 10); disc(c, 0, 0, 15.5, '#16365a', 12.5); disc(c, 0, 0, 14, '#2f86c8', 11); c.fillStyle = '#ff6a4a'; c.beginPath(); c.ellipse(0, 1, 13, 9.5, 0, .1, 3.04); c.fill(); poly(c, '#16365a', -4, -11, 2, -19, 7, -10); poly(c, '#4a1020', 15, -3, 5, 2, 14, 7); for (const k of [7, 10, 13]) { poly(c, '#fff', k, k * -.4 + 3.6, k + 3, k * -.4 + 2.6, k + 1.6, 3.6); } eye(c, 6, -5, 3.6); c.restore(); },
  monkey(c, e, t) { const up = e.c % 110 > 45 && e.c % 110 < 72; c.strokeStyle = '#3c2418'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, -6); c.quadraticCurveTo(-24, -4, -20, -20); c.stroke(); line(c, '#3c2418', 6, -5, -5, -7, -2); line(c, '#3c2418', 6, 5, -5, 7, -2); disc(c, 0, -12, 10.5, '#3c2418', 11.5); disc(c, 1, -11, 7, '#c98f5e', 8); line(c, '#3c2418', 5.5, 8, -16, up ? 13 : 13, up ? -34 : -7); if (up) DRAW.coco(c, { x0: 1 }, 0, 13, -40); disc(c, -11, -27, 5, '#3c2418'); disc(c, 11, -27, 5, '#3c2418'); disc(c, -11, -27, 2.8, '#e8b48a'); disc(c, 11, -27, 2.8, '#e8b48a'); disc(c, 0, -27, 11.5, '#6e4428', 10.5); disc(c, 1, -25.5, 8.4, '#f0c49a', 7.6); eye(c, -2.4, -28, 2.9); eye(c, 5, -28, 2.9); line(c, '#3c2418', 1.8, -2, -21.6, 2, -20.4, 6, -21.8); },
  coco(c, e, t, x = 0, y = -8) { if (e.fire) { disc(c, x, y, 11, '#e0381c'); disc(c, x, y, 8, '#ff9a1f'); disc(c, x - 1, y - 1, 4.4, '#fff0a0'); return; } disc(c, x, y, 9, '#3f2616'); disc(c, x, y, 7.4, '#8a5a34'); disc(c, x - 2.6, y - 2.8, 2.4, '#c08a58'); for (const [a, b] of [[1, 0], [4, 1], [2, 3.6]]) disc(c, x + a, y + b, 1.1, '#3f2616'); },
  stal(c, e, t, th) { const s = e.st && !e.vy ? Math.sin(t * 1.5) * 1.6 : 0, g = TH[th].g; poly(c, g[4], -11 + s, -35, 11 + s, -35, 1 + s, 1); poly(c, mix(g[2], g[1], .6), -9 + s, -34, 3 + s, -34, s, -3); poly(c, g[3], 3 + s, -34, 9 + s, -34, 1 + s, -3); },
  crush(c, e, t, th) { const s = e.st === 1 && !e.vy ? Math.sin(t * 1.6) * 1.8 : 0; box(c, -7, -400, 14, 350, 0, '#5a3a2c'); c.fillStyle = '#8a5c40'; c.fillRect(-6, -400, 5, 350); c.save(); c.translate(s, 0); box(c, -31, -61, 62, 61, 6, '#26202e'); box(c, -29, -59, 57, 54, 5, '#7a7488'); box(c, -29, -59, 57, 8, 4, '#b0aabc'); c.fillStyle = '#57516a'; c.fillRect(18, -51, 10, 46); for (let k = 0; k < 4; k++) poly(c, '#d8d6e2', -28 + k * 14.4, -6, -21 + k * 14.4, 0, -14 + k * 14.4, -6); disc(c, -11, -35, 7, '#26202e'); disc(c, 11, -35, 7, '#26202e'); disc(c, -11, -34, 3.6, '#ff5a3c'); disc(c, 11, -34, 3.6, '#ff5a3c'); line(c, '#26202e', 4, -20, -46, -5, -41); line(c, '#26202e', 4, 20, -46, 5, -41); line(c, '#26202e', 4, -12, -18, 12, -18); c.restore(); },
  spring(c, e) { const h = e.st > 7 ? 26 : e.st ? 12 : 18; for (let k = 0; k < 3; k++) line(c, k % 2 ? '#8a94a8' : '#d8deea', 3.4, -9, -3 - k * (h - 6) / 3, 9, -3 - (k + .7) * (h - 6) / 3); box(c, -14, -4, 28, 4, 2, '#4a3a5a'); c.fillStyle = '#8a1f2e'; c.beginPath(); c.ellipse(0, -h + 4, 17, 8, 0, 3.14, 0); c.fill(); c.fillStyle = '#ff4a5a'; c.beginPath(); c.ellipse(0, -h + 3, 15.6, 7, 0, 3.14, 0); c.fill(); disc(c, -6, -h, 3, '#fff', 1.8); disc(c, 5, -h - .6, 2.4, '#fff', 1.5); },
  fruit(c, e, t) { const b = Math.sin(t / 16 + (e.ox || 0) / 40) * 1.6; c.save(); c.translate(0, -9 + b); disc(c, 0, 0, 9.4, '#7d0f22'); for (const k of [-5, 0, 5]) disc(c, k, .4, 3.8, k ? '#e8203a' : '#ff4a4a', 7.4); disc(c, -4, -3.4, 1.8, '#ffd0c4', 2.6); poly(c, '#4fae3a', -5, -8, 0, -6, 5, -8, 1.6, -11, 0, -14, -1.6, -11); c.restore(); },
  seed(c, e, t) { const q = Math.cos(t / 22), y = -14 + Math.sin(t / 20) * 2.5; c.save(); c.translate(0, y); c.globalAlpha = .3; disc(c, 0, 0, 20, '#fff2a0'); c.globalAlpha = 1; c.scale(.35 + .65 * Math.abs(q), 1); c.fillStyle = '#9a5a08'; c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(14, -4, 13, 14, 0, 15); c.bezierCurveTo(-13, 14, -14, -4, 0, -16); c.fill(); c.fillStyle = '#ffc61e'; c.beginPath(); c.moveTo(0, -13); c.bezierCurveTo(11, -3, 11, 12, 0, 13); c.bezierCurveTo(-11, 12, -11, -3, 0, -13); c.fill(); c.fillStyle = '#fff2a8'; c.beginPath(); c.ellipse(-3.4, 1, 2.6, 6.5, .2, 0, 7); c.fill(); c.restore(); },
  item(c, e, t) { if (e.it === 'laranja') orange(c, 0, -11, 10); else if (e.it === 'pimenta') pepper(c, 0, -13, 1.25); else { box(c, -10, -17, 18, 17, 4, '#5a3020'); box(c, -8.6, -15.6, 15, 14, 3, '#fff6e4'); c.strokeStyle = '#5a3020'; c.lineWidth = 3; c.beginPath(); c.arc(9, -9, 4, -1.5, 1.5); c.stroke(); disc(c, -1, -15, 7, '#5a2c14', 2.2); for (const k of [-4, 2]) line(c, '#fff', 1.8, k, -20, k + Math.sin(t / 9 + k) * 2, -24, k, -28); } },
  shot(c) { disc(c, 0, -6, 7, '#e0381c'); disc(c, 0, -6, 4, '#ffd24a'); },
  check(c, e, t) { box(c, -3, -62, 6, 62, 2, '#5c3420'); c.fillStyle = '#c08050'; c.fillRect(-2, -61, 2, 60); disc(c, 0, -63, 4.4, '#ffd24a'); const f = Math.sin(t / 9) * 3, col = e.st ? '#2fbf7a' : '#c9b8a8'; c.fillStyle = e.st ? '#15643f' : '#7a6a60'; c.beginPath(); c.moveTo(3, -60); c.quadraticCurveTo(17, -64 + f, 33, -57 + f); c.lineTo(25, -47 + f * .6); c.lineTo(33, -36 + f); c.quadraticCurveTo(17, -42 + f, 3, -37); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(3, -58); c.quadraticCurveTo(17, -62 + f, 29, -56 + f); c.lineTo(22, -47 + f * .6); c.lineTo(29, -39 + f); c.quadraticCurveTo(17, -44 + f, 3, -39.5); c.fill(); },
  goal(c, e, t) { // arco de festa com bandeirinhas
    for (const s of [0, 92]) { box(c, s - 5, -132, 10, 132, 2, '#5c3420'); c.fillStyle = '#c08050'; c.fillRect(s - 3.6, -132, 3.6, 132); disc(c, s, -134, 8, '#8a5a10'); disc(c, s, -134.5, 6.4, '#ffd24a'); }
    c.strokeStyle = '#5c3420'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -124); c.quadraticCurveTo(46, -96, 92, -124); c.stroke(); for (let i = 1; i < 7; i++) { const q = i / 7, x = 92 * q, y = -124 + 56 * q * (1 - q), f = Math.sin(t / 10 + i) * 1.5; poly(c, ['#ff5a5a', '#ffd23e', '#2fc09a', '#4a8aff'][i % 4], x - 5.4, y, x + 5.4, y, x + 5.4 + f, y + 18, x + f, y + 12, x - 5.4 + f, y + 18); }
    box(c, 15, -92, 62, 24, 4, '#5c3420'); box(c, 17, -90, 58, 19, 3, '#fff0cc'); c.fillStyle = '#8a2432'; c.font = '700 14px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('Chegada', 46, -75.5); },
  boss(c, e, t) {
    if (e.inv && e.inv % 10 > 5) c.globalAlpha = .45; const hop = e.on ? Math.sin(t / 5) * 2 : 0;
    if (e.type === 'crab') { for (const s of [-1, 1]) { for (const k of [14, 22, 30]) line(c, '#5e1230', 6, s * k, -14, s * (k + 9), -2 + (k === 22 ? hop : -hop)); line(c, '#5e1230', 10, s * 26, -26, s * 42, -38 + hop); disc(c, s * 44, -48 + hop, 17, '#5e1230'); disc(c, s * 43, -49 + hop, 14, '#ff5a3a'); poly(c, '#5e1230', s * 44, -46 + hop, s * 36, -68 + hop, s * 54, -68 + hop); disc(c, s * 39, -54 + hop, 4, '#ffa080'); line(c, '#5e1230', 6, s * 11, -42, s * 12, -58); } disc(c, 0, -25, 37, '#5e1230', 24); disc(c, 0, -26, 34, '#e23a34', 21); disc(c, -10, -37, 17, '#ff8a68', 6); disc(c, 0, -14, 20, '#ffb890', 8); eye(c, -12, -62, 9, e.dir * 3); eye(c, 12, -62, 9, e.dir * 3); line(c, '#5e1230', 5, -23, -74, -5, -66); line(c, '#5e1230', 5, 23, -74, 5, -66); line(c, '#5e1230', 3, -10, -18, 0, -14, 10, -18); return; }
    c.save(); c.scale(e.dir, 1); const D = '#0f3d2c', M = '#3f9f4e', H = '#8fd860';
    c.fillStyle = D; c.beginPath(); c.moveTo(-20, -30); c.quadraticCurveTo(-58, -20, -60, -2 + hop); c.quadraticCurveTo(-36, 2, -14, -4); c.fill(); c.fillStyle = M; c.beginPath(); c.moveTo(-20, -26); c.quadraticCurveTo(-52, -18, -55, -4 + hop); c.quadraticCurveTo(-36, -1, -14, -6); c.fill();
    line(c, D, 15, -11, -10, -12 + hop * 2, -7); line(c, D, 15, 13, -10, 14 - hop * 2, -7); poly(c, '#6a1030', -20, -46, -40 - hop, -4, 4, -8); poly(c, '#c42848', -18, -44, -34 - hop, -8, 2, -11);
    disc(c, 0, -27, 25, D, 25); disc(c, 0, -27, 22, M, 22); disc(c, 6, -23, 14, '#e8f0a8', 17); for (const k of [-30, -22, -14]) line(c, '#b8c878', 2, -4, k, 16, k);
    c.fillStyle = D; c.beginPath(); c.roundRect(-14, -72, 62, 30, 13); c.fill(); box(c, -11, -69, 56, 14, 9, M); box(c, -8, -53, 52, 8, 5, H); box(c, -4, -68, 40, 4, 2, H); for (let k = 0; k < 6; k++) poly(c, '#fff', 8 + k * 6, -56, 14 + k * 6, -56, 11 + k * 6, -50); disc(c, 42, -65, 2, D);
    disc(c, 4, -73, 10.5, D); eye(c, 4, -73, 8.6, 3); line(c, D, 5, -6, -84, 12, -79); poly(c, '#9a5a08', -18, -80, -20, -104, -10, -93, -4, -107, 2, -93, 12, -102, 10, -80); poly(c, '#ffc61e', -15, -82, -17, -98, -9.6, -89, -4, -102, 1.6, -89, 9, -96, 7.6, -82); disc(c, -4, -87, 3, '#e8303f');
    line(c, D, 9, 16, -34, 28, -28 + hop); c.restore();
  }
};
function drawEnt(c, e, w, th, time) {
  if (e.k === 'plat') { const sh = e.sink && e.st ? Math.sin(time) * 1.4 : 0; c.save(); c.translate(e.x + sh, e.y); if (!e.sink && e.per) { box(c, e.w / 2 - 9, 10, 18, 9, 4, '#3a2a44'); disc(c, e.w / 2, 16, 4, '#ffd24a'); } box(c, 0, 1, e.w, 17, 7, '#4a2a1c'); box(c, 1, 0, e.w - 2, 13, 6, e.sink ? '#7fb84a' : '#c88848'); box(c, 4, 1, e.w - 10, 3.6, 2, e.sink ? '#c4ea7c' : '#f2c07c'); for (let x = 24; x < e.w - 8; x += 24) line(c, e.sink ? '#4c8030' : '#8a5230', 2, x, 3, x, 11); c.restore(); return; }
  if (e.k === 'bar') { const a = w.barAngle(e); for (let n = 1; n <= e.n; n++) { const x = e.x + Math.cos(a) * n * 21, y = e.y + Math.sin(a) * n * 21; disc(c, x, y, 11 + Math.sin(time / 4 + n), '#e0381c'); disc(c, x, y, 7.6, '#ff9a1f'); disc(c, x, y, 3.8, '#fff0a0'); } disc(c, e.x, e.y, 7, '#3a2420'); disc(c, e.x, e.y, 4, '#ffb04a'); return; }
  c.save(); c.translate(e.x + (e.k === 'goal' ? 12 : e.w / 2), e.y + e.h); if ('tatu ourico fly monkey'.includes(e.k) && e.dir < 0 && e.st !== 2) c.scale(-1, 1);
  DRAW[e.k](c, e, time, e.k === 'coco' ? 0 : th, e.k === 'coco' ? -8 : undefined); c.restore();
}
