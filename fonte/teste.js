// Robô que prova que cada fase tem solução, sem laranja: node teste.js [fase]
require('./core.js'); require('./levels.js');
const A = [{ r: 1, run: 1 }, { r: 1, run: 1, j: 1 }, { r: 1, j: 1 }, { r: 1 }, {}, { j: 1 }, { l: 1, j: 1 }, { l: 1 }], N = 8;
function clone(w) {
  const c = Object.assign(Object.create(World.prototype), w), m = new Map();
  c.tiles = w.tiles.slice(); c.seeds = w.seeds.slice(); c.crumbs = w.crumbs.map(k => ({ ...k })); c.ev = [];
  c.ents = w.ents.map(e => { const n = { ...e }; m.set(e, n); return n; });
  c.p = { ...w.p, on: m.get(w.p.on) || null }; if (w.boss) c.boss = m.get(w.boss) || w.boss; return c;
}
// busca: sempre expande o estado mais promissor ainda não visto
function search(w0, score, win, cap = 60000) {
  const heap = [[score(w0), w0]], seen = new Set(); let n = 0, best = w0, bs = -1e9;
  const push = x => { let i = heap.push(x) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] >= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] > heap[c][0]) c++; if (heap[c][0] <= heap[i][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
  while (heap.length && n++ < cap) {
    const w = pop()[1];
    for (const a of A) {
      const c = clone(w); for (let k = 0; k < N && !c.dead && !c.done; k++) { c.step(a); }
      if (c.dead) continue; if (win(c)) return { ok: c, n };
      const p = c.p, key = [p.x / 14 | 0, p.y / 14 | 0, p.vx / 2.2 | 0, p.vy / 5 | 0, p.pj, (c.t / 24 | 0) % 12, c.boss ? c.boss.hp : 0].join();
      if (seen.has(key)) continue; seen.add(key);
      const s = score(c); if (s > bs) { bs = s; best = c; } push([s, c]);
    }
  }
  return { n, best };
}
const only = process.argv[2]; let bad = 0;
LEVELS.forEach((L, i) => {
  if (only && +only !== i + 1) return;
  const bossS = w => w.boss && !w.boss.dead ? (w.lock ? 5000 * (w.boss.max - w.boss.hp) + w.boss.arena - Math.abs(w.boss.x + 34 - w.p.x - 12) * .3 - w.t * .05 : w.p.x) : w.p.x + 1e5;
  const r = search(new World(L), w => bossS(w) - w.t * .15, w => w.done);
  if (!r.ok) bad++;
  console.log(i + 1, L.name, 'largura', L.W, r.ok ? `OK ${(r.ok.t / 60).toFixed(1)}s` : `TRAVOU no bloco ${(r.best.p.x / T).toFixed(1)}, altura ${(r.best.p.y / T).toFixed(1)}`, r.n);
  const S = L.ents.filter(e => e.k === 'seed'); if (S.length !== 3) { console.log('  sementes:', S.length); bad++; }
  S.forEach((s, q) => {
    const d = w => { const dx = Math.abs(s.x - w.p.x), dy = Math.abs(s.y - w.p.y); return -(dx > 300 ? dx : 300 * (dx + dy) / 600) - w.t * .02; };
    const r = search(new World(L), d, w => w.seeds[q], 40000);
    if (!r.ok) { bad++; console.log(`  semente ${q + 1} no bloco ${s.x / T | 0} NÃO alcançada; parou em ${(r.best.p.x / T).toFixed(1)}`); }
  });
});
console.log(bad ? bad + ' problema(s)' : 'Tudo alcançável'); process.exit(bad ? 1 : 0);
