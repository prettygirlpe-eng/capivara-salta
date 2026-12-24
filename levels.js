// As 12 fases. Cada trecho é acrescentado da esquerda para a direita:
//   g(largura, altura)  chão            v(largura, 'L')  buraco (L = líquido no fundo)
//   a(dx, andar, texto) coloca peças no trecho atual; andar 1 = logo acima do chão
//   mp(dx, andar, largura, vaivémX, vaivémY, período, fase)  plataforma móvel
//   bar(dx, andar, bolas, período)  tocha giratória
// Peças: ? fruta  P laranja/pimenta  Q café  B tijolo  X pedra  - plataforma fina  c tábua que cai  ^ v espinhos
//   o pitanga  * semente de ouro  S mola  C bandeirola  G chegada
//   g caranguejo  t tatu  k ouriço  f mosquito  p piranha  h macaco  ! estalactite  T pilão
function build(name, theme, opt, fn) {
  const cols = [], ents = []; let sx = 0, h = 3, start = { x: 64, y: 0 };
  const lv = { name, theme, ice: 0, ...opt };
  const add = (n, f) => { sx = cols.length; for (let i = 0; i < n; i++) { const c = Array(ROWS).fill(' '); for (let r = 0; r < (b.ceil || 0); r++) c[r] = '#'; f(c); cols.push(c); } };
  const spots = [];
  const b = {
    ceil: 0,
    g(n, nh = 3) { h = nh; add(n, c => { for (let i = 0; i < h; i++) c[ROWS - 1 - i] = '#'; }); return b; },
    v(n, liq) { add(n, c => { if (liq) c[ROWS - 1] = 'L'; }); return b; },
    a(dx, u, s) { [...s].forEach((ch, i) => { if (ch !== ' ' && ch !== '.') spots.push([sx + dx + i, ROWS - h - u, ch]); }); return b; },
    mp(dx, u, w, ax = 0, ay = 0, per = 200, ph = 0) { const y = (ROWS - h - u) * T; ents.push({ k: 'plat', x: (sx + dx) * T, y, y0: y, w: w * T, h: 14, ax: ax * T, ay: ay * T, per, ph }); return b; },
    sink(dx, u, w) { b.mp(dx, u, w, 0, 0, 0); ents[ents.length - 1].sink = 1; return b; },
    bar(dx, u, n, per, ph = 0) { spots.push([sx + dx, ROWS - h - u, 'X']); ents.push({ k: 'bar', x: (sx + dx + .5) * T, y: (ROWS - h - u + .5) * T, w: 1, h: 1, n, per, ph }); return b; },
    boss(type, dx, hp) { ents.push({ k: 'boss', type, max: hp, x: (sx + dx) * T, y: (ROWS - h) * T - 56, w: 68, h: 56, arena: sx * T + 40 }); return b; }
  };
  fn(b);
  const W = cols.length, tiles = Array(W * ROWS).fill(' ');
  cols.forEach((c, x) => c.forEach((ch, y) => tiles[y * W + x] = ch));
  spots.sort((p, q) => p[0] - q[0]);
  for (const [x, y, ch] of spots) {
    if (ch === '@') start = { x: x * T, y: y * T };
    else if (KINDS[ch]) { const [k, w, hh] = KINDS[ch]; const top = ch === '!' || ch === 'T' || 'of*'.includes(ch); ents.push({ k, x: x * T + (ch === 'T' ? 2 : (T - w) / 2), y: ch === '!' || ch === 'T' ? y * T : top ? y * T + (T - hh) / 2 : (y + 1) * T - hh, w, h: hh }); }
    else tiles[y * W + x] = ch;
  }
  return Object.assign(lv, { W, tiles, ents, start });
}

const LEVELS = [
  build('Trilha da mata', 'mata', { tip: 'Segure o pulo para ir mais alto. Pule em cima dos bichos.' }, b => {
    b.g(20).a(3, 1, '@').a(9, 4, '?').a(13, 4, 'B?PB').a(17, 1, 'g');
    b.g(8, 4).a(1, 2, 'ooo').g(7, 5).a(1, 2, 'ooo').a(4, 1, 'g');
    b.v(3).a(0, 3, 'ooo').g(14).a(3, 4, '---').a(4, 5, 'o').a(8, 7, '---').a(9, 8, '*').a(8, 1, 'g');
    b.v(3).a(0, 3, 'ooo').g(16).a(1, 1, 'C').a(5, 4, 'B?B?B').a(6, 8, 'ooo').a(9, 1, 'g..g');
    b.g(3, 4).g(3, 5).g(3, 6).v(3).g(12, 3).a(3, 1, 'oooo').a(9, 4, '?').a(10, 1, 't');
    b.v(4).a(1, 1, '--').a(1, 5, '*').g(16).a(3, 4, 'BPB').a(6, 1, 'g').a(11, 4, '----').a(11, 5, 'oooo').a(13, 1, 'g');
    b.v(3).g(10, 4).a(1, 1, 'S').a(3, 8, '----').a(4, 9, 'o*o').a(6, 1, 'g');
    b.v(3).a(0, 3, 'ooo').g(24).a(3, 1, 'X').a(4, 1, 'X').a(4, 2, 'X').a(5, 1, 'X').a(5, 2, 'X').a(5, 3, 'X').a(15, 1, 'G');
  }),
  build('Cupinzeiros do cerrado', 'cerrado', { tip: 'Pise no tatu e depois chute a bolinha.' }, b => {
    b.g(18).a(3, 1, '@').a(8, 1, 't').a(12, 4, '?P?').a(16, 1, 'X');
    b.g(10).a(2, 1, 'g').a(5, 1, 'g').a(6, 4, 'oo');
    b.g(3, 5).v(3).g(3, 6).a(0, 3, 'o*o').v(3).g(12, 3).a(4, 1, 't').a(5, 4, 'BBQBB').a(5, 8, 'ooooo');
    b.v(4, 'L').a(0, 3, 'oooo').g(5, 4).a(2, 1, 'k').v(4, 'L').g(5, 5).a(2, 1, 'k').v(3, 'L').g(16, 3).a(1, 1, 'C').a(5, 4, '?B?').a(9, 1, 'g.g.g');
    b.g(4, 4).a(1, 6, 'f').g(4, 6).g(4, 8).a(1, 2, 'oo').v(5).a(1, 2, 'f').g(14, 3).a(2, 1, '*').a(1, 4, 'BBB').a(4, 1, 'X').a(4, 2, 'X').a(9, 1, 't').a(10, 4, 'P');
    b.v(3).g(3).a(0, 4, 'ooo').v(4).g(3, 4).v(4).a(0, 3, 'oooo').g(14).a(3, 1, 'g').a(5, 4, '---').a(8, 7, '---').a(11, 10, '--').a(11, 11, '*').a(10, 1, 't');
    b.g(18).a(2, 1, 'X').a(2, 2, 'X').a(10, 1, 'G');
  }),
  build('Gruta das gotas', 'gruta', { tip: 'As estalactites caem quando você passa embaixo.' }, b => {
    b.ceil = 2;
    b.g(18).a(3, 1, '@').a(9, 10, '!').a(12, 4, '?P').a(14, 10, '!').a(15, 1, 'g');
    b.g(8, 4).a(2, 9, '!..!').a(3, 1, 'oo').v(3, 'L').g(8, 4).a(3, 1, '^^').a(3, 4, 'oo');
    b.v(6, 'L').a(2, 1, '--').a(2, 2, 'oo').g(12, 3).a(2, 1, 'S').a(5, 6, '#####').a(6, 7, 'o*o').a(6, 1, 't');
    b.ceil = 5; b.g(16).a(2, 1, 'k').a(6, 7, '!.!.!').a(8, 1, 'k').a(12, 1, '^');
    b.ceil = 2; b.g(8).a(1, 1, 'C').a(4, 4, 'B?B');
    b.v(12, 'L').mp(2, 1, 3, 2, 0, 220).mp(8, 2, 3, 1, 1, 200, 1).a(5, 5, 'oo').g(6, 4).a(3, 1, 'k');
    b.v(9, 'L').a(1, 1, 'ccc').a(5, 2, 'ccc').a(6, 5, '*').g(14, 3).a(3, 4, 'PB').a(7, 1, 'g.t').a(6, 10, '!..!');
    b.g(3, 5).g(3, 7).a(0, 2, 'ooo').v(3).g(3, 7).v(3).g(10, 3).a(3, 1, '^^').a(6, 1, 'S').a(8, 6, '--').a(8, 7, '*');
    b.g(18).a(2, 1, 'g').a(5, 4, '??').a(12, 1, 'G');
  }),
  build('Praia das marés', 'praia', { tip: 'Corra antes de saltar para vencer os vãos largos.' }, b => {
    b.g(16).a(3, 1, '@').a(8, 1, 'g.g').a(9, 4, '?P?');
    b.v(5, 'L').a(0, 3, 'ooooo').a(2, 1, '-').g(6).a(3, 1, 'g').v(11, 'L').mp(1, 1, 3, 1, 0, 240).mp(6, 1, 3, 1.5, 0, 200, 2).a(5, 4, 'o').a(5, 7, '*').a(4, 6, '---');
    b.g(10, 4).a(4, 1, 'g').a(4, 4, 'BBB').a(4, 5, 'ooo').v(4, 'L').g(3, 5).v(5, 'L').a(1, 3, 'f').g(12, 3).a(2, 1, 'C').a(5, 1, 'h').a(9, 1, 'X');
    b.v(14, 'L').mp(1, 1, 3, 0, 2, 180).mp(6, 3, 2, 0, 2, 180, 1.6).mp(10, 2, 3, 0, 2, 200, 3).a(7, 8, '*').a(2, 5, 'oo').a(11, 6, 'oo');
    b.g(14, 4).a(2, 1, 'g').a(4, 4, '?Q?').a(8, 1, 'g.h');
    b.v(5, 'L').a(1, 4, 'ooo').g(2, 4).v(5, 'L').g(2, 5).v(5, 'L').g(12, 3).a(4, 4, 'BPB').a(6, 1, 'k').a(9, 1, 'X').a(9, 2, 'X');
    b.v(8, 'L').mp(2, 1, 4, 1.5, 0, 200).a(3, 4, 'oo').g(8).a(1, 1, 'S').a(3, 8, '---').a(4, 9, '*').g(18).a(2, 1, 'g').a(5, 1, 'g').a(11, 1, 'G');
  }),
  build('Pontes do Pantanal', 'pantanal', { tip: 'Tábuas rachadas caem depois que você pisa.' }, b => {
    b.g(14).a(3, 1, '@').a(8, 4, '?P').a(10, 1, 't');
    b.v(8, 'L').a(0, 1, '--..--..').a(2, 4, 'oo').g(4).v(10, 'L').a(0, 1, 'cccccccccc').a(3, 3, 'oooo').g(5).a(2, 1, 'g');
    b.v(5, 'L').a(2, 1, 'p').a(1, 5, 'ooo').g(4, 4).v(5, 'L').a(2, 1, 'p').g(8, 3).a(3, 4, 'BPB').a(4, 8, '*');
    b.v(14, 'L').a(1, 1, 'ccc').a(5, 1, 'p').a(6, 2, 'cc').a(9, 1, 'p').a(10, 3, 'ccc').a(10, 5, 'ooo').g(12, 4).a(1, 1, 'C').a(5, 1, 'h').a(8, 4, '?').a(9, 1, 't');
    b.v(16, 'L').sink(1, 1, 3).sink(6, 2, 3).sink(11, 2, 3).a(2, 4, 'o').a(7, 5, 'o').a(7, 8, '*').a(12, 5, 'o').a(5, 1, 'p').a(10, 1, 'p');
    b.g(10, 3).a(3, 1, 'g.k').a(5, 4, '?Q').v(5, 'L').a(1, 1, 'p').g(2, 4).v(5, 'L').a(2, 1, 'p').g(3, 5).a(1, 6, 'f').v(4, 'L').g(8, 3).a(4, 1, 't');
    b.v(12, 'L').a(1, 1, 'cc').a(4, 2, 'cc').a(7, 3, 'cc').a(9, 2, 'cc').a(7, 7, '*').a(6, 1, 'p').g(20).a(3, 1, 'g').a(5, 4, 'ooo').a(12, 1, 'G');
  }),
  build('Mangue do Caranguejão', 'mangue', { tip: 'Pule na cabeça do Caranguejão três vezes.' }, b => {
    b.g(14).a(3, 1, '@').a(7, 4, '?P?').a(10, 1, 'g.g');
    b.v(4, 'L').a(1, 1, 'p').g(5, 4).a(2, 1, 'k').v(4, 'L').g(5, 5).a(1, 1, 'h').v(6, 'L').a(2, 1, '--').a(2, 4, '*');
    b.g(12, 3).a(2, 4, 'BBBB').a(3, 5, 'oo').a(5, 1, 'g.g').a(9, 1, 'X').v(10, 'L').mp(1, 1, 3, 1, 0, 200).mp(6, 2, 3, 0, 1.5, 180).a(4, 1, 'p').a(7, 7, '*');
    b.g(10, 4).a(2, 1, '^').a(5, 1, 'h').a(8, 1, '^').v(9, 'L').a(1, 1, 'ccc').a(5, 2, 'ccc').a(4, 1, 'p');
    b.g(12, 3).a(2, 1, 'S').a(5, 8, '---').a(6, 9, '*').a(6, 4, '?P').a(8, 1, 'C');
    b.g(20).a(3, 4, '---').a(14, 4, '---').boss('crab', 13, 3);
    b.g(1); for (let i = 1; i < 13; i++) b.a(0, i, 'D');
    b.g(16).a(2, 1, 'ooooo').a(8, 1, 'G');
  }),
  build('Sol da Caatinga', 'caatinga', { tip: 'Ouriço não se pisa: pule por cima.' }, b => {
    b.g(16).a(3, 1, '@').a(8, 1, 'k').a(10, 4, 'PB?').a(13, 1, '^');
    b.g(10, 4).a(2, 1, '^').a(5, 1, 'k').a(8, 1, '^').v(5).a(1, 3, 'ooo').g(4, 5).v(5).a(2, 3, 'f').g(4, 5).a(1, 1, 'k');
    b.g(14, 3).a(0, 1, '^^^^^^^^^^').a(1, 3, '--').a(5, 4, '--').a(5, 8, '*').a(9, 4, '--').a(2, 4, 'o').a(6, 5, 'o');
    b.v(6).a(2, 2, '--').g(12, 3).a(2, 1, 't').a(5, 4, 'B?QB').a(8, 1, 'k').a(10, 1, 'C');
    b.v(12).a(1, 1, '--').a(4, 3, 'cc').a(7, 5, 'cc').a(9, 2, '--').a(7, 8, '*').a(6, 1, 'f');
    b.g(14, 3).a(3, 1, 'X').a(3, 2, 'X').a(5, 1, 'k.k').a(9, 1, 'X').a(9, 2, 'X').a(5, 4, 'ooo').a(11, 4, 'P');
    b.v(5).a(1, 2, 'f').g(2, 4).v(5).a(1, 2, 'f').g(2, 5).v(5).g(2, 4).a(0, 4, 'oo').v(4).g(12, 3).a(2, 1, '^^').a(6, 1, '^^').a(4, 1, 'o').a(9, 1, 't');
    b.g(8, 3).a(1, 1, 'S').a(3, 8, '--').a(6, 10, '--').a(6, 11, '*').g(18).a(2, 1, 'k.k').a(11, 1, 'G');
  }),
  build('Serra da geada', 'serra', { ice: 1, tip: 'O chão gelado escorrega. Freie antes da beirada.' }, b => {
    b.g(18).a(3, 1, '@').a(8, 4, '?P?').a(12, 1, 'g');
    b.g(8, 4).a(4, 1, 'g').v(4).a(0, 3, 'oooo').g(9, 4).a(4, 1, '^').v(4).g(7, 5).a(3, 1, 'k');
    b.v(5).a(1, 3, 'ooo').g(12, 3).a(3, 1, 't').a(6, 4, 'BBB').a(7, 5, '*').a(10, 1, '^');
    b.g(3, 5).g(3, 7).v(10).mp(1, 1, 3, 1, 0, 220).mp(6, 0, 3, 0, 1.5, 200).a(4, 4, 'oo').g(10, 4).a(1, 1, 'C').a(5, 1, 'h').a(7, 4, 'P');
    b.v(4).g(4, 5).a(1, 6, 'f').v(4).g(4, 6).v(5).g(4, 4).a(1, 1, 'k').v(4).a(1, 7, '--').a(1, 8, '*').a(0, 3, '-').g(14, 3).a(4, 1, 'g').a(5, 4, '?Q?').a(8, 1, 'g').a(11, 1, '^^');
    b.v(12).a(1, 1, 'cc').a(4, 2, 'cc').a(7, 3, 'cc').a(10, 2, 'c').a(4, 5, 'oo').g(10, 3).a(3, 1, 't').a(7, 1, 'S').g(3, 8).a(0, 2, 'o*o').g(20).a(4, 1, 'k').a(7, 4, 'ooo').a(12, 1, 'G');
  }),
  build('Copa das árvores', 'copas', { tip: 'Os macacos jogam coco na sua direção.' }, b => {
    b.g(12).a(3, 1, '@').a(8, 4, 'P').a(9, 1, 'S');
    b.v(14).a(1, 6, '----').a(2, 7, 'oo').a(7, 6, '-----').a(9, 7, 'h').g(4, 7).a(1, 1, 'g');
    b.v(12).a(1, 2, '---').a(5, 4, '---').a(6, 5, 'o').a(9, 2, '---').a(6, 7, '*').a(8, 6, 'f').g(3, 7).v(10).mp(1, 1, 3, 1, 0, 200).mp(6, -1, 3, 0, 2.5, 220).a(3, 4, 'ooo');
    b.g(8, 5).a(3, 1, 'h').a(5, 4, 'B?P').v(5).a(1, 3, 'f').g(5, 6).a(1, 1, 'C');
    b.v(18).a(1, 0, 'ccc').a(5, 2, 'ccc').a(9, 4, '----').a(10, 5, 'h').a(14, 2, 'ccc').a(6, 5, 'o').a(15, 5, 'o').g(4, 6).a(1, 1, 'S').a(2, 8, '*');
    b.v(16).a(1, 3, '---').a(5, 1, '---').a(6, 2, 'g').a(9, 3, '---').a(10, 4, 'k').a(13, 1, '--').a(3, 6, 'oo').a(7, 7, 'f').g(8, 4).a(3, 4, '?Q?').a(5, 1, 't');
    b.v(12).sink(1, 1, 2).sink(5, 2, 2).sink(9, 3, 2).a(5, 6, 'oo').g(4, 6).a(1, 1, 'h').v(5).a(1, 2, 'f').g(8, 3).a(2, 1, 'S').a(4, 8, '---').a(5, 9, '*').g(16).a(3, 1, 'g.g').a(9, 1, 'G');
  }),
  build('Noite de São João', 'junina', { tip: 'Espere a tocha girar e passe pelo vão.' }, b => {
    b.g(18).a(3, 1, '@').a(8, 4, '?P?').bar(14, 4, 3, 170);
    b.g(8, 4).a(3, 1, 'g').a(5, 4, 'oo').v(4).g(12, 3).bar(3, 1, 4, 200).a(6, 4, 'ooo').bar(9, 5, 4, -190);
    b.v(5).a(1, 3, 'ooo').g(5, 4).a(2, 1, 'k').v(9).mp(2, 1, 3, 1.5, 0, 200).bar(4, 7, 3, 160).a(4, 4, '*').g(10, 4).a(2, 1, 'h').a(5, 4, 'BP?').a(8, 1, 'C');
    b.g(16, 3).a(3, 1, 'X').a(3, 2, 'X').bar(6, 4, 3, 150).a(9, 1, 'X').a(9, 2, 'X').bar(12, 4, 3, -150).a(12, 1, 'o');
    b.v(14).a(1, 1, '---').bar(5, 1, 3, 170).a(5, 2, 'o').a(8, 2, '---').a(9, 6, '*').a(12, 1, 'cc').g(6, 4).a(3, 1, 't');
    b.v(5).a(1, 2, 'f').g(10, 5).a(2, 1, '^').a(4, 4, 'QB').a(7, 1, 'k').v(5).bar(2, 1, 2, 130).g(9, 3).a(2, 1, 'g.g').a(7, 1, 'S');
    b.g(3, 9).a(0, 2, 'o*o').g(24, 3).bar(5, 1, 3, 190).a(8, 1, 'h').bar(11, 5, 4, -180).a(10, 1, 'oo').a(17, 1, 'G');
  }),
  build('Fornalha subterrânea', 'fornalha', { tip: 'O pilão cai quando você chega perto. Provoque e recue.' }, b => {
    b.ceil = 2;
    b.g(18).a(3, 1, '@').a(8, 4, '?P').a(13, 10, 'T').a(13, 1, 'oo');
    b.v(5, 'L').a(1, 3, 'ooo').g(12, 3).a(3, 10, 'T').a(6, 1, 'k').a(9, 10, 'T').v(4, 'L').g(3, 4).v(10, 'L').mp(1, 1, 3, 1, 0, 200).mp(6, 2, 3, 0, 1.5, 180, 1).a(4, 6, '*');
    b.g(10, 4).bar(4, 1, 4, 190).a(7, 4, '?B').v(9, 'L').a(1, 1, 'ccc').a(5, 2, 'ccc').a(4, 1, 'p').g(9, 3).a(1, 1, 'C').a(4, 4, 'P').a(6, 1, 't');
    b.ceil = 4; b.g(16, 3).a(2, 8, 'T').a(5, 1, '^').a(8, 8, 'T').a(11, 1, '^').a(12, 8, 'T'); b.ceil = 2;
    b.v(14, 'L').sink(1, 1, 3).sink(6, 2, 2).sink(10, 1, 3).a(6, 7, '*').bar(9, 6, 3, 160).a(5, 1, 'p').g(5, 4).a(2, 1, 'k').v(5, 'L').bar(2, 1, 2, 140);
    b.g(10, 3).a(3, 1, 'S').a(6, 7, '###').a(7, 8, '*').a(6, 1, 'g').a(8, 4, 'Q').v(5, 'L').a(2, 1, 'p').g(3, 5).v(5, 'L').a(2, 1, 'p').g(3, 4).v(4, 'L');
    b.g(24, 3).a(3, 10, 'T').a(7, 1, 't').a(10, 10, 'T').a(9, 1, 'oooo').a(18, 1, 'G');
  }),
  build('Castelo do Jacaré Rei', 'castelo', { tip: 'Cinco pisões derrubam o rei. Fique de olho nas bolas de fogo.' }, b => {
    b.ceil = 1;
    b.g(16).a(3, 1, '@').a(7, 4, '?PB').a(12, 1, 'k').a(9, 1, 'X');
    b.v(5, 'L').g(8, 4).a(3, 10, 'T').a(6, 1, '^').v(5, 'L').bar(2, 1, 2, 140).g(8, 5).a(4, 1, 'h').v(12, 'L').a(1, 1, 'ccc').bar(5, 2, 3, 170).a(7, 1, 'cc').a(10, 0, 'cc').a(5, 6, '*');
    b.g(14, 3).a(2, 1, 'k').a(5, 11, 'T').a(8, 1, 'k').a(11, 11, 'T').a(5, 1, 'oo').g(6, 5).a(1, 1, 'C').a(3, 4, '?P');
    b.v(16, 'L').mp(1, 1, 3, 1, 0, 180).mp(7, 1, 2, 0, 2.5, 180).mp(11, 2, 3, 1, 0, 180, 1.6).a(7, 7, '*').a(5, 1, 'p').a(10, 1, 'p').a(4, 4, 'f');
    b.g(12, 4).a(2, 1, '^').a(4, 1, 't').bar(8, 4, 3, 150).v(5, 'L').a(2, 1, 'p').g(3, 5).v(5, 'L').a(2, 1, 'p');
    b.g(14, 3).a(2, 1, 'S').a(5, 8, '---').a(6, 9, '*').a(5, 4, 'P').a(9, 4, 'P').a(10, 1, 'oo');
    b.g(22).a(3, 4, '---').a(9, 5, '----').a(16, 4, '---').boss('croc', 15, 5);
    b.g(1); for (let i = 1; i < 12; i++) b.a(0, i, 'D');
    b.g(18).a(2, 1, 'oooooo').a(3, 2, 'oooo').a(10, 1, 'G');
  })
];
if (typeof module !== 'undefined') globalThis.LEVELS = LEVELS;
