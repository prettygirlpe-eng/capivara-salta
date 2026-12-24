// Regras do jogo: física, inimigos e colisões. Não usa a tela, então também roda no teste (teste.js).
const T = 32, ROWS = 15, VH = 480;
const GH = .5, GF = .9, JUMP = 11.8, WALK = 3.4, RUN = 5.2;
const SOLID = new Set([...'#XB?PQU=cD']);
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// tamanho de cada criatura ou objeto criado a partir de uma letra do mapa
const KINDS = {
  g: ['crab', 30, 22], t: ['tatu', 28, 24], k: ['ourico', 28, 22], f: ['fly', 26, 22], p: ['pira', 24, 28],
  h: ['monkey', 28, 32], '!': ['stal', 20, 34], T: ['crush', 60, 60], S: ['spring', 28, 18],
  o: ['fruit', 18, 18], '*': ['seed', 24, 26], C: ['check', 20, 60], G: ['goal', 24, 150]
};

class World {
  constructor(level, o = {}) {
    this.level = level; this.W = level.W; this.tiles = level.tiles.slice();
    this.t = 0; this.ev = []; this.crumbs = []; this.ents = []; this.fruits = 0; this.score = 0;
    this.seeds = (o.seeds || [0, 0, 0]).slice(); this.done = 0; this.dead = 0; this.boss = null; this.lock = 0;
    let s = 0;
    for (const e of level.ents) {
      const n = { ...e, ox: e.x, oy: e.y, vx: 0, vy: 0, st: 0, c: 0, dir: -1, on: 0 };
      if (e.k === 'seed') { n.i = s++; if (this.seeds[n.i]) continue; }
      if (e.k === 'check' && o.check) n.st = 1;
      if (e.k === 'boss') { this.boss = n; n.hp = n.max; }
      this.ents.push(n);
    }
    const c = o.check ? level.ents.find(e => e.k === 'check') : null;
    this.check = !!c;
    this.p = { x: c ? c.x : level.start.x, y: (c ? c.y + c.h : level.start.y + T) - 30, w: 24, h: 30, vx: 0, vy: 0, face: 1, ground: 0, coy: 0, buf: 0, pj: 0, pr: 0, pow: o.pow || 0, inv: 0, cafe: 0, on: null, spr: 0, cool: 0 };
    this.place(0);
  }
  at(cx, cy) { if (cx < 0 || cx >= this.W) return 'X'; if (cy < 0 || cy >= ROWS) return ' '; return this.tiles[cy * this.W + cx]; }
  set(cx, cy, c) { this.tiles[cy * this.W + cx] = c; }
  solid(cx, cy) { return SOLID.has(this.at(cx, cy)); }
  emit(k, x, y, v) { this.ev.push({ k, x, y, v }); }

  // plataformas que se movem seguem o relógio da fase
  place(moved) {
    for (const e of this.ents) if (e.k === 'plat') {
      const a = e.per ? Math.sin(this.t / e.per * 6.2832 + e.ph) : 0, nx = e.ox + e.ax * a, ny = e.oy + e.ay * a;
      e.dx = moved ? nx - e.x : 0; e.dy = moved ? ny - e.y : 0; e.x = nx; e.y = ny;
    }
  }
  // move um corpo e trata as paredes; devolve o que ele tocou
  move(b, player) {
    const r = { wall: 0, floor: 0, head: 0 };
    b.x += b.vx;
    let y0 = Math.floor(b.y / T), y1 = Math.floor((b.y + b.h - .01) / T);
    if (b.vx) {
      const cx = Math.floor((b.vx > 0 ? b.x + b.w - .01 : b.x) / T);
      for (let y = y0; y <= y1; y++) if (this.solid(cx, y)) { b.x = b.vx > 0 ? cx * T - b.w : (cx + 1) * T; r.wall = b.vx > 0 ? 1 : -1; b.vx = 0; break; }
    }
    const old = b.y + b.h; b.y += b.vy;
    const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - .01) / T);
    if (b.vy >= 0) {
      const cy = Math.floor((b.y + b.h - .01) / T);
      for (let x = x0; x <= x1; x++) {
        const c = this.at(x, cy), one = c === '-' && old <= cy * T + .5 && !b.drop;
        if (SOLID.has(c) || one) {
          b.y = cy * T - b.h; r.floor = 1;
          if (player && c === 'c' && !this.crumbs.some(k => k.x === x && k.y === cy)) { this.crumbs.push({ x, y: cy, t: 0 }); this.emit('crack', x * T, cy * T); }
        }
      }
      if (r.floor) b.vy = 0;
    } else {
      const cy = Math.floor(b.y / T); let hitc = 0;
      for (let x = x0; x <= x1; x++) if (this.solid(x, cy)) hitc = 1;
      if (hitc) {
        const mid = Math.floor((b.x + b.w / 2) / T);
        if (player && !this.solid(mid, cy)) { // quina: desliza para o lado livre
          const n = b.x < mid * T ? mid * T : (mid + 1) * T - b.w;
          if (Math.abs(n - b.x) <= 11) { b.x = n; return r; }
        }
        b.y = (cy + 1) * T; r.head = 1; b.vy = 0;
        if (player) this.bump(this.solid(mid, cy) ? mid : (mid === x0 ? x1 : x0), cy);
      }
    }
    return r;
  }
  bump(x, y) {
    const c = this.at(x, y), px = x * T, py = y * T;
    for (const e of this.ents) if ('crab tatu ourico'.includes(e.k) && e.x + e.w > px && e.x < px + T && Math.abs(e.y + e.h - py) < 4) this.kill(e);
    if (c === '?') { this.set(x, y, 'U'); this.fruit(px + 16, py - 10); this.emit('bump', px, py); }
    else if (c === 'P' || c === 'Q') {
      this.set(x, y, 'U'); this.emit('sprout', px, py);
      const it = c === 'Q' ? 'cafe' : this.p.pow ? 'pimenta' : 'laranja';
      this.ents.push({ k: 'item', it, x: px + 4, y: py, w: 24, h: 24, vx: 0, vy: 0, st: 0, c: 0, dir: 1 });
    } else if (c === 'B') {
      if (this.p.pow) { this.set(x, y, ' '); this.emit('brick', px, py); this.score += 10; } else this.emit('bump', px, py);
    } else this.emit('thud', px, py);
  }
  fruit(x, y) { this.fruits++; this.score += 10; this.emit('fruit', x, y); }
  kill(e, pts = 100) { if (e.dead) return; e.dead = 1; this.score += pts; this.emit('poof', e.x + e.w / 2, e.y + e.h / 2, e.k); }
  hurt(p = this.p) {
    if (p.inv || p.cafe || this.done || this.dead) return;
    if (p.pow) { p.pow = 0; p.inv = 100; this.emit('hurt', p.x + 12, p.y); } else this.die();
  }
  die() { if (!this.dead && !this.done) { this.dead = 1; this.emit('die', this.p.x + 12, this.p.y + 15); } }

  step(i) {
    const p = this.p; this.t++;
    if (this.dead) { this.dead++; return; }
    if (this.done) { this.done++; p.vx = 2; p.vy += GF; this.move(p); return; }
    this.place(1);
    const on = p.on;
    if (on) { p.x += on.dx; p.y = on.y - p.h; if (this.inWall(p)) p.x -= on.dx; }
    // correr, parar, deslizar no gelo
    const ice = this.level.ice && p.ground && !on, d = (i.r ? 1 : 0) - (i.l ? 1 : 0), max = i.run || p.cafe ? RUN : WALK;
    const acc = ice ? .13 : p.ground ? .36 : .3, fr = ice ? .05 : p.ground ? .42 : .12;
    if (d) { p.face = d; if (p.vx * d < max) p.vx = Math.min(max, p.vx * d + (p.vx * d < 0 && !ice ? acc * 1.8 : acc)) * d; else p.vx -= Math.sign(p.vx) * fr * .5; }
    else p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr;
    // pulo: tolerância na beirada e no botão apertado cedo
    if (i.j && !p.pj) p.buf = 8; else if (p.buf) p.buf--;
    p.pj = i.j ? 1 : 0; p.coy = p.ground ? 7 : Math.max(0, p.coy - 1);
    if (p.buf && p.coy) { p.vy = -JUMP; p.buf = p.coy = 0; p.ground = 0; p.on = null; p.spr = 0; this.emit('jump', p.x + 12, p.y + 30); }
    p.vy = Math.min(13, p.vy + (p.vy < 0 && (i.j || p.spr) ? GH : GF)); if (p.vy >= 0) p.spr = 0;
    p.drop = i.d;
    if (p.x < this.lock) { p.x = this.lock; if (p.vx < 0) p.vx = 0; }
    const wasAir = !p.ground, feet = p.y + p.h, r = this.move(p, 1);
    p.ground = r.floor; p.on = null;
    if (p.vy >= 0 && !r.floor) for (const e of this.ents) if (e.k === 'plat' && p.x + p.w > e.x && p.x < e.x + e.w && feet <= e.y - Math.min(0, e.dy) + 5 && p.y + p.h >= e.y - 2) {
      p.y = e.y - p.h; p.vy = 0; p.ground = 1; p.on = e;
      if (e.sink) e.st = 1;
    }
    if (p.ground && wasAir) this.emit('land', p.x + 12, p.y + 30);
    if (p.inv) p.inv--; if (p.cafe) p.cafe--; if (p.cool) p.cool--;
    if (i.run && !p.pr && p.pow === 2 && !p.cool) {
      p.cool = 16; this.emit('spit', p.x + 12, p.y);
      this.ents.push({ k: 'shot', x: p.x + (p.face > 0 ? 18 : -6), y: p.y + 8, w: 12, h: 12, vx: p.face * 7.5, vy: 1, dir: p.face, c: 0, st: 0 });
    }
    p.pr = i.run ? 1 : 0;
    this.hazards(p);
    for (const c of this.crumbs) { c.t++; if (c.t === 32) { this.set(c.x, c.y, ' '); this.emit('brick', c.x * T, c.y * T); } if (c.t > 220 && !hit(p, { x: c.x * T, y: c.y * T, w: T, h: T })) { this.set(c.x, c.y, 'c'); c.end = 1; } }
    if (this.crumbs.length) this.crumbs = this.crumbs.filter(c => !c.end);
    const list = this.ents;
    for (const e of list) if (!e.dead) this.think(e, p);
    if (list.some(e => e.dead)) this.ents = this.ents.filter(e => !e.dead);
    if (p.y > VH + 40) this.die();
  }
  inWall(b) { for (let y = Math.floor(b.y / T); y <= Math.floor((b.y + b.h - .01) / T); y++) for (let x = Math.floor(b.x / T); x <= Math.floor((b.x + b.w - .01) / T); x++) if (this.solid(x, y)) return 1; return 0; }
  hazards(p) {
    for (let y = Math.floor(p.y / T); y <= Math.floor((p.y + p.h) / T); y++) for (let x = Math.floor((p.x + 5) / T); x <= Math.floor((p.x + p.w - 5) / T); x++) {
      const c = this.at(x, y);
      if (c === 'L' && p.y + p.h > y * T + 14) return this.die();
      if (c === '^' && p.y + p.h > y * T + 14) this.hurt();
      if (c === 'v' && p.y < y * T + 18) this.hurt();
    }
  }
  walk(e, sp, turnEdge) {
    e.vx = e.dir * sp; e.vy = Math.min(12, e.vy + GF);
    if (turnEdge && e.on) { const fx = Math.floor((e.dir > 0 ? e.x + e.w + 2 : e.x - 2) / T), fy = Math.floor((e.y + e.h + 4) / T), c = this.at(fx, fy); if (!SOLID.has(c) && c !== '-') { e.dir *= -1; e.vx *= -1; } }
    const r = this.move(e); e.on = r.floor; if (r.wall) e.dir = -r.wall;
    if (e.y > VH + 60) e.dead = 1; return r;
  }
  // pisou em cima?
  stomped(p, e) { return p.vy > 0 && p.y + p.h - p.vy <= e.y + e.h * .55 + 3; }
  bounce(p) { p.vy = p.pj ? -JUMP : -7.5; p.ground = 0; p.on = null; }

  think(e, p) {
    const near = Math.abs(e.x - p.x) < 620, touch = hit(e, p), cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    e.c++;
    switch (e.k) {
      case 'fruit': if (touch) { e.dead = 1; this.fruit(cx, cy); } return;
      case 'seed': if (touch) { e.dead = 1; this.seeds[e.i] = 1; this.score += 500; this.emit('seed', cx, cy); } return;
      case 'check': if (touch && !e.st) { e.st = 1; this.check = true; this.emit('check', cx, e.y); } return;
      case 'goal': if (p.x + p.w > e.x + 8) { if (!this.boss || this.boss.dead) { this.done = 1; this.score += 1000; this.emit('goal', cx, e.y + 40); } } return;
      case 'spring': if (e.st) e.st--; if (touch && p.vy > 0) { p.vy = -16.5; p.spr = 1; p.ground = 0; e.st = 14; this.emit('spring', cx, e.y); } return;
      case 'plat':
        if (e.sink) { if (e.st && ++e.st > 34) { e.oy += 4; if (e.st > 240) { e.oy = e.y0; e.st = 0; } } }
        return;
      case 'bar': { const a = this.barAngle(e); for (let n = 1; n <= e.n; n++) { const dx = e.x + Math.cos(a) * n * 21 - (p.x + 12), dy = e.y + Math.sin(a) * n * 21 - (p.y + 15); if (dx * dx + dy * dy < 420) this.hurt(); } return; }
      case 'item':
        if (e.st < 26) { e.st++; e.y -= 1; return; }
        if (e.it !== 'cafe' || 1) this.walk(e, 1.5);
        if (touch) {
          e.dead = 1; this.score += 200;
          if (e.it === 'cafe') { p.cafe = 480; this.emit('cafe', cx, cy); } else { p.pow = e.it === 'pimenta' ? 2 : Math.max(1, p.pow); this.emit('power', cx, cy); }
        } return;
      case 'shot': {
        e.vy = Math.min(9, e.vy + .6); const r = this.move(e); if (r.floor) e.vy = -5.5;
        if (r.wall || r.head || e.c > 90) { e.dead = 1; this.emit('puff', cx, cy); return; }
        for (const o of this.ents) if (!o.dead && hit(e, o)) {
          if ('crab tatu ourico fly pira monkey'.split(' ').includes(o.k)) { this.kill(o); e.dead = 1; return; }
          if (o.k === 'boss' && o.st) { e.dead = 1; this.emit('puff', cx, cy); if (!o.inv && ++o.burn >= 4) { o.burn = 0; this.bossHit(o); } return; }
        } return;
      }
      case 'coco':
        e.x += e.vx; e.y += e.vy; e.vy += e.g; if (touch) this.hurt();
        if (e.c > 260 || e.y > VH + 40 || (e.c > 8 && this.solid(Math.floor(cx / T), Math.floor(cy / T)))) { e.dead = 1; this.emit('puff', cx, cy); } return;
      case 'stal':
        if (!e.st && Math.abs(cx - p.x - 12) < 74 && p.y > e.y) { e.st = 1; this.emit('crack', e.x, e.y); }
        else if (e.st && ++e.st > 24) { e.vy = Math.min(11, e.vy + .55); e.y += e.vy; const ty = Math.floor((e.y + e.h) / T); if (this.solid(Math.floor(cx / T), ty) || e.y > VH) { e.dead = 1; this.emit('brick', e.x, e.y); } }
        if (touch) this.hurt(); return;
      case 'crush': // pilão: cai quando alguém passa perto, sobe devagar
        if (e.st === 0) { if (Math.abs(cx - p.x - 12) < 84 && e.c > 30) { e.st = 1; e.c = 0; } }
        else if (e.st === 1) { if (e.c > 12) { e.vy = Math.min(14, e.vy + 1.1); e.y += e.vy; const ty = Math.floor((e.y + e.h) / T); if (this.solid(Math.floor(cx / T), ty)) { e.y = ty * T - e.h; e.vy = 0; e.st = 2; e.c = 0; if (near) this.emit('slam', cx, e.y + e.h); } } }
        else if (e.st === 2) { if (e.c > 40) { e.y -= 1.6; if (e.y <= e.oy) { e.y = e.oy; e.st = 0; e.c = 0; } } }
        if (hit({ x: e.x + 5, y: e.y + 4, w: e.w - 10, h: e.h - 6 }, p)) this.hurt(); return;
      case 'boss': return this.bossThink(e, p, touch);
    }
    // inimigos comuns
    if (!near && !(e.k === 'tatu' && e.st === 2 && Math.abs(e.x - p.x) < 900)) return;
    if (e.k === 'crab') this.walk(e, 1.1, 1);
    if (e.k === 'ourico') this.walk(e, .9, 1);
    if (e.k === 'fly') { e.x = e.ox + Math.sin(e.c / 70) * 70; e.y = e.oy + Math.sin(e.c / 23) * 22; e.dir = Math.cos(e.c / 70) > 0 ? 1 : -1; }
    if (e.k === 'pira') { const q = (e.c + (e.ox * 7 | 0)) % 150; if (q < 80) { const u = q / 80; e.y = VH + 10 - Math.sin(u * 3.1416) * 300; e.dir = u < .5 ? -1 : 1; } else e.y = VH + 60; }
    if (e.k === 'monkey') { e.dir = p.x > e.x ? 1 : -1; if (e.c % 110 === 70 && Math.abs(e.x - p.x) < 420) { this.ents.push({ k: 'coco', x: cx - 8, y: e.y - 6, w: 16, h: 16, vx: (p.x - e.x) / 62, vy: -7, g: .24, c: 0, st: 0 }); this.emit('throw', cx, e.y); } }
    if (e.k === 'tatu') {
      if (e.st === 0) this.walk(e, 1, 1);
      else if (e.st === 1) { e.vx = 0; this.walk(e, 0); if (e.c > 330) { e.st = 0; } }
      else {
        this.walk(e, 7);
        for (const o of this.ents) if (o !== e && !o.dead && 'crab tatu ourico fly monkey'.split(' ').includes(o.k) && hit(e, o)) this.kill(o, 200);
      }
    }
    if (!hit(e, p) || e.dead) return;
    if (p.cafe) return this.kill(e);
    if (e.k === 'tatu' && e.st === 1) { if (e.c > 8) { e.st = 2; e.c = 0; e.dir = p.x + 12 < cx ? 1 : -1; this.emit('kick', cx, cy); if (this.stomped(p, e)) this.bounce(p); } return; }
    if (e.k !== 'ourico' && this.stomped(p, e)) {
      this.bounce(p); this.emit('stomp', cx, e.y);
      if (e.k === 'tatu') { e.st = 1; e.c = 0; } else this.kill(e);
    } else if (!(e.k === 'tatu' && e.st === 2 && e.c < 12)) this.hurt();
  }
  barAngle(e) { return this.t / e.per * 6.2832 + e.ph; }

  bossHit(e) {
    e.hp--; e.inv = 80; this.emit('bosshit', e.x + e.w / 2, e.y);
    if (e.hp <= 0) { this.kill(e, 3000); this.lock = 0; this.emit('bossdead', e.x + e.w / 2, e.y + 30); for (let k = 0; k < this.tiles.length; k++) if (this.tiles[k] === 'D') this.tiles[k] = ' '; this.ents = this.ents.map(o => { if (o.k === 'coco') o.dead = 1; return o; }); }
  }
  bossThink(e, p, touch) {
    if (!e.st) { if (p.x > e.arena) { e.st = 1; e.c = 0; e.burn = 0; this.lock = e.arena; this.emit('boss', e.x, e.y); } return; }
    const rage = 1 + (e.max - e.hp) * .22, croc = e.type === 'croc';
    if (e.inv) e.inv--;
    e.vy = Math.min(12, e.vy + .6);
    const per = Math.round((croc ? 150 : 170) / rage), q = e.c % per;
    if (e.on) { if (q === 1) e.dir = p.x > e.x + 30 ? 1 : -1; e.vx = q > per - 34 ? 0 : e.dir * (croc ? 1.7 : 1.5) * rage; }
    if (q === per - 1 && e.on) {
      const n = Math.floor(e.c / per) % (croc ? 3 : 2);
      if (n === 0) { e.vy = -12.5; e.vx = Math.max(-4, Math.min(4, (p.x - e.x) / 42)); e.on = 0; this.emit('roar', e.x, e.y); }
      else if (n === 1) { const m = croc ? 3 : 2; for (let k = 0; k < m; k++) this.ents.push({ k: 'coco', fire: croc, x: e.x + 24, y: e.y, w: 16, h: 16, vx: (p.x > e.x ? 1 : -1) * (1.6 + k * 1.5), vy: -7.5, g: .22, c: 0, st: 0 }); this.emit('throw', e.x, e.y); }
      else { const s = p.x > e.x ? 1 : -1; this.ents.push({ k: 'coco', fire: 1, x: e.x + 24, y: e.y + 34, w: 16, h: 16, vx: s * 4.4, vy: 0, g: 0, c: 0, st: 0 }); this.emit('throw', e.x, e.y); }
    }
    const vx = e.vx, air = !e.on, r = this.move(e); e.on = r.floor; if (r.wall) e.dir = -r.wall; else e.vx = vx;
    if (air && r.floor && e.c > 20) this.emit('slam', e.x + e.w / 2, e.y + e.h);
    if (!touch) return;
    if (this.stomped(p, e)) { this.bounce(p); p.vy = -10; p.vx = (p.x + 12 < e.x + e.w / 2 ? -1 : 1) * 5; if (!e.inv) this.bossHit(e); else this.emit('thud', e.x, e.y); }
    else if (!e.inv && hit({ x: e.x + 6, y: e.y + 6, w: e.w - 12, h: e.h - 6 }, p)) this.hurt();
  }
}
if (typeof module !== 'undefined') Object.assign(globalThis, { T, ROWS, VH, SOLID, KINDS, World });
