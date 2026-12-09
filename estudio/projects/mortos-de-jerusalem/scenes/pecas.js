// pecas.js — "Os mortos de Jerusalém ressuscitaram?" (Mateus 27:45-54; 28:1-10)
// Gólgota e cruzes, céu que escurece, túmulos cavados na rocha com pedra de rolar, véu do templo,
// rocha que se parte, centurião, santos ressuscitados, Jesus ressuscitado, pergaminho. Estilo dore.
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, profile, torch, shafts, cloudBank, embers, JESUS } from './cast.js';
import { houses, groundY, oilLamp } from './sets/sets.js';
import { SOLDIER, helmet, spear, RED, WARM, COLD, MOB } from './kit.js';
export { wt } from './kit.js';
export { JESUS, MOB, WARM, COLD };

export const GOLD = '#ffd890', DAWN = '#ffc878';
// santos ressuscitados: roupas antigas claras e gastas, luz própria suave (manto nunca azul: o azul é de Jesus)
export const SAINT = (i) => ({ robe: ['#a89c80', '#9a8e74', '#b0a486', '#948a72'][i % 4], mantle: ['#5a4e3c', '#4a4a50', '#6a5a40', '#504438'][i % 4], hood: i % 2 === 0, beard: i % 3 !== 2, hair: i % 2 === 1, light: true });
export const CENTURION = { robe: '#0b0a0c', mantle: '#6a1a12', hood: false, beard: false };

// ---------- céu que escurece: k = 0 (tarde nublada) → 1 (trevas) ----------
export function darkSky(g, t, cam, k, o = {}) {
  const day = ['#28303e', '#5a5a5e', '#a08a6a'], dark = ['#020306', '#080b12', '#121620'];
  backdrop(g, day.map((c, i) => mix(c, dark[i], k)));
  const sx = E.W * (o.sunX ?? 0.7), sy = E.H * (o.sunY ?? 0.2);
  layer(g, cam, 0.04, g => { const a = 1 - ease.inOut(clamp(k * 1.15)); if (a > 0.01) { glow(g, sx, sy, 700, '#ffd8a0', 0.3 * a); glow(g, sx, sy, 120, '#fff2d0', 0.8 * a); } });
  layer(g, cam, 0.1, g => {
    cloudBank(g, t, { y: E.H * 0.12, h: 220, count: 16, color: mix('#3a3a44', '#05070c', k), seed: 51, drift: 14 + k * 20, a: 0.55 + k * 0.4 });
    cloudBank(g, t, { y: E.H * 0.32, h: 180, count: 12, color: mix('#4a4448', '#0a0c12', k), seed: 53, drift: 22 + k * 20, a: 0.4 + k * 0.5 });
    if (k > 0.3) cloudBank(g, t, { y: sy, h: 160, count: 8, color: '#04060a', seed: 57, drift: 30, a: clamp((k - 0.3) * 1.6) });
  });
}

// ---------- silhueta de Jerusalém distante: muralha com ameias, casas, templo no alto ----------
export function cityFar(g, y, o = {}) {
  const col = o.color || '#14141a', win = o.win || '#ffb35a', x0 = o.x0 ?? -E.W * 0.5, x1 = o.x1 ?? E.W * 1.5, tx = o.templeX ?? E.W * 0.38, s = o.s ?? 1;
  houses(g, { y: y - 40 * s, color: shade(col, 0.06), win, seed: o.seed || 13, hMin: 30 * s, hMax: 110 * s, lit: o.lit ?? 0.1, x0, x1 });
  // templo: plataforma, pórticos e o santuário alto
  g.fillStyle = mix(col, '#8a8070', 0.08); g.fillRect(tx - 260 * s, y - 120 * s, 520 * s, 120 * s);
  for (let i = 0; i < 14; i++) g.fillRect(tx - 250 * s + i * 37 * s, y - 150 * s, 14 * s, 32 * s);
  g.fillRect(tx - 260 * s, y - 158 * s, 520 * s, 10 * s);
  g.fillStyle = mix(col, '#8a8070', 0.14); g.fillRect(tx - 70 * s, y - 300 * s, 140 * s, 180 * s); g.fillRect(tx - 110 * s, y - 230 * s, 220 * s, 110 * s);
  if (o.templeGlow) glow(g, tx, y - 260 * s, 160 * s, '#e8c27a', o.templeGlow);
  // muralha com ameias
  g.fillStyle = col; g.fillRect(x0, y - 50 * s, x1 - x0, 400);
  for (let x = x0; x < x1; x += 26 * s) g.fillRect(x, y - 64 * s, 14 * s, 16 * s);
  for (const fx of o.towers || [0.1, 0.62, 0.9]) { g.fillRect(E.W * fx - 40 * s, y - 110 * s, 80 * s, 400); for (let k = 0; k < 3; k++) g.fillRect(E.W * fx - 40 * s + k * 30 * s, y - 124 * s, 18 * s, 16 * s); }
}

// ---------- crucificado (x, y = pé da cruz no chão; s = escala; frente para a câmera) ----------
// o: { jesus, drop 0..1 (cabeça inclinada), up 0..1 (cabeça erguida ao céu), rim, dir, wood, titulus }
export function crucified(g, x, y, s, o = {}) {
  const ink = S().ink, rimC = o.rim || WARM, d = o.dir || [0.3, -1], rw = (o.rimW ?? 4) / s;
  const drop = o.drop || 0, up = o.up || 0, J = !!o.jesus;
  const wood = (gg, c) => {
    gg.fillStyle = c; gg.fillRect(-15, -540, 30, 560); gg.fillRect(-190, -432, 380, 28);
    if (o.titulus !== false && J) gg.fillRect(-34, -585, 68, 36);
  };
  const hx = drop * 10, hy = -388 + drop * 26 - up * 8;
  const body = (gg, c, cloth) => {
    gg.fillStyle = c; gg.strokeStyle = c; gg.lineCap = 'round';
    // braços ao longo da trave
    gg.lineWidth = 17; for (const sx of [-1, 1]) { gg.beginPath(); gg.moveTo(sx * 30, -352); gg.quadraticCurveTo(sx * 100, -372 - drop * 4, sx * 168, -414); gg.stroke(); circle(gg, sx * 172, -416, 9, c); }
    // tronco e pernas
    gg.beginPath(); gg.moveTo(-36, -356); gg.lineTo(36, -356); gg.quadraticCurveTo(30, -300, 24, -250); gg.lineTo(28, -214);
    gg.quadraticCurveTo(26, -170, 22, -150); gg.lineTo(12, -98); gg.lineTo(-4, -98); gg.lineTo(-12, -150); gg.quadraticCurveTo(-24, -180, -28, -214); gg.lineTo(-24, -250); gg.quadraticCurveTo(-30, -300, -36, -356); gg.closePath(); gg.fill();
    // cabeça (com cabelo comprido e barba se for Jesus)
    circle(gg, hx, hy, 22, c);
    if (J) { gg.beginPath(); gg.moveTo(hx - 22, hy - 8); gg.quadraticCurveTo(hx - 30, hy + 20, hx - 26, hy + 46); gg.lineTo(hx - 10, hy + 30); gg.lineTo(hx + 10, hy + 30); gg.lineTo(hx + 26, hy + 46); gg.quadraticCurveTo(hx + 30, hy + 20, hx + 22, hy - 8); gg.closePath(); gg.fill();
      gg.beginPath(); gg.moveTo(hx - 13, hy + 10); gg.quadraticCurveTo(hx, hy + 44, hx + 13, hy + 10); gg.closePath(); gg.fill(); }
    // pano na cintura
    if (cloth) { gg.fillStyle = cloth; gg.beginPath(); gg.moveTo(-28, -252); gg.lineTo(28, -252); gg.lineTo(32, -206); gg.quadraticCurveTo(8, -192, 4, -176); gg.lineTo(-30, -204); gg.closePath(); gg.fill(); }
  };
  g.save(); g.translate(x, y); g.scale(s, s);
  wood(g, rimC); g.save(); g.translate(-d[0] * rw, -d[1] * rw); wood(g, o.wood || '#3a2818'); g.restore();
  if (J && o.light) glow(g, hx, hy - 10, 260, GOLD, 0.35 * o.light);
  body(g, rimC, null); g.save(); g.translate(-d[0] * rw * 0.9, -d[1] * rw * 0.9); body(g, ink, mix('#cdbf9e', '#000', J ? 0.62 : 0.8)); g.restore();
  g.restore();
  return { head: [x + hx * s, y + hy * s] };
}

// ---------- Gólgota: colina com três cruzes e a cidade ao fundo ----------
// o: { dark 0..1, hillY, cityY, crossS, jesusX, drop, up, people, soldiers, rim }
export function golgotha(g, t, cam, o = {}) {
  const k = o.dark ?? 0.3, GY = groundY() + (o.gy || 0);
  darkSky(g, t, cam, k, o);
  const rimC = o.rim || mix('#ffc890', '#9fb2e0', k);
  if (o.city !== false) layer(g, cam, 0.22, g => { cityFar(g, GY - (o.cityY ?? 130), { color: mix('#262428', '#0c0d12', k), win: '#ffb35a', lit: 0.05 + k * 0.12, s: o.cityS ?? 0.8, templeX: E.W * (o.templeX ?? 0.3) }); FX.fog(g, GY - 200, 220, mix('#6a5a50', '#1a1e2a', k), 0.4); });
  const hx = E.W * (o.jesusX ?? 0.5), top = GY - (o.hillY ?? 120), cs = o.crossS ?? 0.75;
  layer(g, cam, 0.6, g => {
    // a colina
    g.fillStyle = linGrad(g, 0, top - 40, 0, E.H + 200, [mix('#2a2420', '#0c0b0e', k), mix('#120e0c', '#040406', k)]);
    g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, GY + 120); for (let x = -E.W; x <= E.W * 2; x += 40) { const u = (x - hx) / (E.W * 0.55); g.lineTo(x, GY + 120 - (top < GY ? (GY + 120 - top) * Math.exp(-u * u * 2.2) : 0) + noise(x * 0.02, 3) * 10); } g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill();
    g.strokeStyle = alpha(rimC, 0.25); g.lineWidth = 3; g.beginPath(); for (let x = hx - 500; x <= hx + 500; x += 40) { const u = (x - hx) / (E.W * 0.55); const yy = GY + 120 - (GY + 120 - top) * Math.exp(-u * u * 2.2) + noise(x * 0.02, 3) * 10; x === hx - 500 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
    if (o.crosses !== false) {
      const side = o.sideDX ?? 330;
      for (const sx of [-1, 1]) crucified(g, hx + sx * side, top + 30, cs * 0.82, { rim: rimC, dir: [-sx * 0.4, -1], drop: 0.6 });
      crucified(g, hx, top + 6, cs, { jesus: true, rim: rimC, dir: [0.3, -1], drop: o.drop ?? 0.2, up: o.up || 0, light: o.light ?? (1 - k) });
    }
  });
  return { GY, top, hx, rimC, k };
}

// ---------- túmulo cavado na rocha: porta baixa + pedra redonda num sulco ----------
// x, y = base da porta; s = escala; o.open 0..1 (pedra rola para a direita), o.inner = luz de dentro, o.rim
export function tomb(g, x, y, s, o = {}) {
  const open = clamp(o.open ?? 0), rimC = o.rim || COLD, rock = o.rock || '#2a2622';
  g.save(); g.translate(x, y); g.scale(s, s);
  // moldura talhada (recuo)
  g.fillStyle = shade(rock, -0.25); g.fillRect(-120, -230, 240, 230);
  g.fillStyle = shade(rock, 0.15); g.fillRect(-120, -236, 240, 8); g.fillRect(-126, -230, 8, 230);
  // a porta escura
  g.fillStyle = '#030304'; g.fillRect(-62, -150, 124, 150);
  if (o.inner) { glow(g, 0, -70, 220, o.innerC || GOLD, 0.35 * o.inner); g.fillStyle = linGrad(g, 0, -150, 0, 0, [alpha(o.innerC || GOLD, 0.25 * o.inner), alpha(o.innerC || GOLD, 0.6 * o.inner)]); g.fillRect(-62, -150, 124, 150); }
  // sulco da pedra
  g.fillStyle = shade(rock, -0.5); g.fillRect(-150, -8, 420, 14);
  // a pedra de rolar
  const sx = lerp(0, 196, ease.inOut(open)), rot = sx / 100;
  g.save(); g.translate(sx, -102); g.rotate(rot);
  g.restore();
  // contorno de luz só do lado iluminado (sem girar com a pedra), corpo da pedra com manchas
  g.save(); g.translate(sx, -102);
  g.save(); g.globalAlpha *= 0.8; circle(g, 3, -4, 104, rimC); g.restore(); circle(g, 0, 0, 102, shade(rock, -0.08));
  g.save(); g.rotate(rot); const rr = rng(19); for (let i = 0; i < 14; i++) { const a = rr() * 6.28, dd = rr() * 80; g.fillStyle = alpha(rr() < 0.5 ? '#000000' : '#ffffff', 0.04 + rr() * 0.05); g.beginPath(); g.ellipse(Math.cos(a) * dd, Math.sin(a) * dd, 12 + rr() * 22, 8 + rr() * 14, rr() * 3, 0, 6.28); g.fill(); } g.restore();
  g.fillStyle = radGrad(g, -30, -40, 10, 120, [alpha('#ffffff', 0.05), alpha('#000000', 0.45)]); g.beginPath(); g.arc(0, 0, 102, 0, Math.PI * 2); g.fill();
  g.restore();
  g.restore();
}

// ---------- encosta de sepulcros: penhasco com túmulos, céu e cidade ao fundo ----------
// o: { sky:'storm'|'night'|'dawn', open (n ou fn(i)), inner, tombs:[[xFrac, yOff, s]], city, rim, quake }
export function tombHill(g, t, cam, o = {}) {
  const which = o.sky || 'storm', M = mood(which === 'dawn' ? 'dusk' : which), GY = groundY() + (o.gy || 0);
  const rimC = o.rim || (which === 'dawn' ? DAWN : COLD);
  backdrop(g, M.sky);
  layer(g, cam, 0.05, g => { if (which === 'night') { FX.stars(g, t, { count: 90, color: '#cfd6ff' }); FX.moon(g, E.W * 0.82, E.H * 0.14, 30, '#d8dcea'); } if (which === 'dawn') glow(g, E.W * 0.7, E.H * 0.3, 800, DAWN, 0.3); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.16, h: 200, count: 12, color: shade(M.sky[0], 0.06), seed: 61, drift: 10, a: 0.8 }));
  if (o.city !== false) layer(g, cam, 0.2, g => cityFar(g, E.H * 0.36, { color: shade(M.dark, 0.12), win: M.practical, s: 0.5, lit: 0.12, templeX: E.W * 0.62, towers: [0.2, 0.8] }));
  layer(g, cam, 0.25, g => FX.fog(g, E.H * 0.3, 240, M.fog, 0.45));
  const cliffTop = GY - (o.cliffH ?? 520), rock = o.rockC || mix('#3a342c', M.wall, 0.5);
  const tombs = o.tombs || [[0.12, -150, 0.85], [0.4, -20, 1.25], [0.7, -110, 1.0], [0.95, -30, 1.15]];
  layer(g, cam, 0.55, g => {
    // penhasco com topo irregular e camadas
    g.fillStyle = linGrad(g, 0, cliffTop, 0, GY, [shade(rock, 0.05), shade(rock, -0.45)]);
    g.beginPath(); g.moveTo(-E.W, GY + 40); g.lineTo(-E.W, cliffTop); for (let x = -E.W; x <= E.W * 2; x += 50) g.lineTo(x, cliffTop + noise(x * 0.004, 7) * 70 + noise(x * 0.02, 9) * 14); g.lineTo(E.W * 2, GY + 40); g.closePath(); g.fill();
    g.strokeStyle = alpha(rimC, 0.35); g.lineWidth = 3; g.beginPath(); for (let x = -E.W; x <= E.W * 2; x += 50) { const yy = cliffTop + noise(x * 0.004, 7) * 70 + noise(x * 0.02, 9) * 14; x === -E.W ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; const r = rng(71);
    for (let i = 0; i < 26; i++) { const x0 = -200 + r() * (E.W + 400), y0 = cliffTop + 60 + r() * (GY - cliffTop - 80); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 80 + r() * 200, y0 + (r() - 0.5) * 30); g.stroke(); }
    tombs.forEach(([fx, yo, s], i) => tomb(g, E.W * fx, GY + yo, s, { open: typeof o.open === 'function' ? o.open(i) : (o.open ?? 0), inner: typeof o.inner === 'function' ? o.inner(i) : (o.inner || 0), rim: rimC, rock }));
  });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0.12), shade(M.floor, -0.5)]); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.fog(g, GY - 120, 200, M.fog, 0.3); });
  return { GY, M, rimC, tombs: tombs.map(([fx, yo, s]) => [E.W * fx, GY + yo, s]) };
}

// ---------- santuário do templo com o véu: tear 0..1 = quanto já rasgou (de cima para baixo) ----------
export function sanctuary(g, t, cam, tear, o = {}) {
  const M = mood('interiorWarm'), top = -60, bot = E.H * 0.86, cx = E.W * 0.5, half = E.W * 0.27;
  backdrop(g, ['#0a0604', '#1a110a']);
  layer(g, cam, 0.5, g => {
    // paredes de pedra dourada escura e duas colunas
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#120c08', '#2a1e14']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    for (const sx of [-1, 1]) { const x = cx + sx * (half + 150); g.fillStyle = linGrad(g, x - 80, 0, x + 80, 0, ['#0c0806', '#4a3620', '#0c0806']); g.fillRect(x - 80, -200, 160, E.H + 400); g.fillStyle = '#1a120a'; g.fillRect(x - 100, bot - 30, 200, 60); }
    g.fillStyle = shade(M.floor, -0.2); g.fillRect(-E.W, bot, E.W * 3, E.H);
  });
  const tearY = lerp(top, bot, ease.inOut(clamp(tear)));
  const jag = (y) => Math.sin(y * 0.045) * 14 + noise(y * 0.03, 4) * 22;
  const gapW = (y) => y >= tearY ? 0 : 150 * Math.pow((tearY - y) / Math.max(1, tearY - top), 0.8) * ease.out(clamp(tear * 1.4));
  layer(g, cam, 0.8, g => {
    // luz do Santo dos Santos atrás do véu
    glow(g, cx, E.H * 0.45, 900, '#ffe6b0', 0.35 * clamp(tear * 2));
    // o véu (azul, púrpura e carmesim; dobras verticais)
    const bands = ['#1a2448', '#3a1a40', '#5a1418', '#3a1a40', '#1a2448'];
    for (const side of [-1, 1]) {
      g.save(); g.beginPath();
      if (side < 0) { g.moveTo(cx - half, top); for (let y = top; y <= bot; y += 12) g.lineTo(cx + jag(y) - gapW(y) / 2, y); g.lineTo(cx - half, bot); }
      else { g.moveTo(cx + half, top); for (let y = top; y <= bot; y += 12) g.lineTo(cx + jag(y) + gapW(y) / 2, y); g.lineTo(cx + half, bot); }
      g.closePath(); g.clip();
      const x0 = cx - half, w = half * 2;
      for (let i = 0; i < 40; i++) { const xx = x0 + (i / 40) * w; const b = bands[Math.floor((i / 40) * bands.length)]; g.fillStyle = linGrad(g, xx, 0, xx + w / 40, 0, [shade(b, -0.35), shade(b, 0.18), shade(b, -0.3)]); g.fillRect(xx - side * (gapW(top + 1) * 0.15), top, w / 40 + 1, bot - top); }
      // bordado (querubins sugeridos por losangos dourados apagados)
      g.strokeStyle = alpha('#c8a050', 0.18); g.lineWidth = 3; for (let yy = top + 120; yy < bot; yy += 170) for (let xx = x0 + 90; xx < x0 + w; xx += 180) { g.beginPath(); g.moveTo(xx, yy - 40); g.lineTo(xx + 34, yy); g.lineTo(xx, yy + 40); g.lineTo(xx - 34, yy); g.closePath(); g.stroke(); }
      g.fillStyle = linGrad(g, 0, top, 0, bot, ['rgba(0,0,0,.55)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)']); g.fillRect(x0, top, w, bot - top);
      g.restore();
    }
    // a fenda iluminada e as fibras
    if (tear > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.beginPath(); for (let y = top; y <= tearY; y += 10) g.lineTo(cx + jag(y) - gapW(y) / 2, y); for (let y = tearY; y >= top; y -= 10) g.lineTo(cx + jag(y) + gapW(y) / 2, y); g.closePath();
      g.fillStyle = linGrad(g, 0, top, 0, tearY + 1, ['rgba(255,244,214,.95)', 'rgba(255,214,150,.8)']); g.fill();
      g.restore();
      shafts(g, cx, E.H * 0.25, { count: 9, spread: 1.2, color: '#ffe6b0', a: 0.08 * clamp(tear * 1.5), t, len: E.H * 1.3 });
      glow(g, cx + jag(tearY), tearY, 70, '#fff2d0', 0.7 * (tear < 1 ? 1 : 0));
    }
    // a grande barra de onde pende o véu
    g.fillStyle = '#2a1a0c'; g.fillRect(cx - half - 60, top - 20, half * 2 + 120, 34); g.fillStyle = alpha('#e8c27a', 0.4); g.fillRect(cx - half - 60, top + 10, half * 2 + 120, 3);
  });
  // candelabro de sete lâmpadas à esquerda
  layer(g, cam, 0.95, g => menorah(g, E.W * 0.12, bot + 10, 0.9, t));
  return { tearY, cx, top, bot };
}
export function menorah(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#8a6a30'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -300); g.stroke(); g.fillStyle = '#5a4420'; g.fillRect(-50, -12, 100, 16);
  for (const k of [1, 2, 3]) { g.beginPath(); g.moveTo(-k * 42, -300); g.quadraticCurveTo(-k * 42, -300 + k * 60, 0, -300 + k * 60); g.quadraticCurveTo(k * 42, -300 + k * 60, k * 42, -300); g.stroke(); }
  for (let k = -3; k <= 3; k++) { const fl = 0.75 + 0.25 * noise(t * 8, k + 9); glow(g, k * 42, -318, 110 * fl, '#ff9a3a', 0.25); glow(g, k * 42, -318, 20, '#ffe0a0', 0.9 * fl); }
  g.restore();
}

// ---------- rocha que se parte: k = 0 inteira → 1 separada; crack 0..1 = rachadura correndo ----------
export function boulder(g, x, y, w, h, crack, k, o = {}) {
  const rimC = o.rim || COLD, r = rng(o.seed || 5), pts = [];
  for (let i = 0; i < 18; i++) { const a = Math.PI + (i / 17) * Math.PI; pts.push([Math.cos(a) * w / 2 * (0.85 + r() * 0.2), Math.sin(a) * h * (0.8 + r() * 0.25)]); }
  pts.push([w / 2, 0], [-w / 2, 0]);
  const line = []; for (let i = 0; i <= 12; i++) { const yy = -h * 1.05 + (i / 12) * h * 1.1; line.push([(r() - 0.5) * w * 0.14, yy]); }
  const shape = (gg, fill) => { gg.fillStyle = fill; gg.beginPath(); pts.forEach(([px, py], i) => (i ? gg.lineTo(px, py) : gg.moveTo(px, py))); gg.closePath(); gg.fill(); };
  g.save(); g.translate(x, y);
  for (const side of [-1, 1]) {
    g.save(); g.translate(side * k * w * 0.16, k * 10); g.rotate(side * k * 0.07);
    g.beginPath(); g.moveTo(side * w, -h * 2); line.forEach(([lx, ly]) => g.lineTo(lx, ly)); g.lineTo(side * w, h); g.closePath(); g.clip();
    shape(g, rimC); g.save(); g.translate(-0.4 * 6, 6); shape(g, linGrad(g, 0, -h, 0, 0, ['#3a3630', '#14120f'])); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-w * 0.4 + i * w * 0.2, -h * 0.2 - i * 10); g.lineTo(-w * 0.3 + i * w * 0.2, -h * 0.55); g.stroke(); }
    g.restore();
  }
  // rachadura correndo de cima para baixo antes de separar
  if (crack > 0 && k < 0.05) { const n = Math.floor(line.length * clamp(crack)); g.strokeStyle = '#000'; g.lineWidth = 7; g.beginPath(); line.slice(0, Math.max(2, n)).forEach(([lx, ly], i) => (i ? g.lineTo(lx, ly) : g.moveTo(lx, ly))); g.stroke(); }
  g.restore();
}

// ---------- centurião: figura inteira e perfil com elmo de crista transversal ----------
export function centurion(g, o) {
  const h = robed(g, { who: CENTURION, rim: { color: o.rimC || COLD, dir: o.dir || [0.4, -1], w: 5 }, ...o });
  helmet(g, h, o.rimC || COLD);
  if (o.spear) { const f = o.facing ?? 1, lean = o.spearLean || 0; g.save(); g.translate(o.x + f * 34 * o.s, o.y); g.rotate(lean * f); spear(g, 0, 0, 360 * o.s, o.rimC || COLD); g.restore(); }
  return h;
}
const FACE = [[0.42, -0.92], [0.66, -0.62], [0.78, -0.28], [0.72, -0.14], [0.8, -0.02], [1.06, 0.2], [1.02, 0.3], [0.82, 0.32], [0.86, 0.42], [0.8, 0.48], [0.84, 0.56], [0.9, 0.78], [0.78, 1.04], [0.56, 1.22], [0.3, 1.24], [0.2, 1.5]];
export function centurionProfile(g, cx, cy, r, o = {}) {
  const ink = S().ink, rimC = o.rim || COLD, tilt = o.tilt || 0;
  const shape = (gg, faceCol, metal, cloak) => {
    gg.fillStyle = cloak; gg.beginPath(); gg.moveTo(-1.2 * r, 1.25 * r); gg.quadraticCurveTo(-2.8 * r, 1.7 * r, -3.6 * r, 5.2 * r); gg.lineTo(-3.8 * r, 9 * r); gg.lineTo(3.0 * r, 9 * r); gg.lineTo(2.7 * r, 5.2 * r); gg.quadraticCurveTo(2.0 * r, 2.0 * r, 0.5 * r, 1.5 * r); gg.closePath(); gg.fill();
    gg.save(); gg.rotate(tilt);
    gg.fillStyle = faceCol; gg.beginPath(); gg.moveTo(-0.2 * r, -1.0 * r); for (const [x, y] of FACE) gg.lineTo(x * r, y * r);
    gg.lineTo(-0.5 * r, 1.5 * r); gg.quadraticCurveTo(-1.2 * r, 0.6 * r, -1.05 * r, -0.3 * r); gg.quadraticCurveTo(-0.8 * r, -1.1 * r, -0.2 * r, -1.0 * r); gg.closePath(); gg.fill();
    // elmo: calota, protetor de nuca, aba da face e crista transversal
    gg.fillStyle = metal; gg.beginPath(); gg.moveTo(0.62 * r, -0.62 * r); gg.quadraticCurveTo(0.45 * r, -1.45 * r, -0.4 * r, -1.38 * r); gg.quadraticCurveTo(-1.25 * r, -1.1 * r, -1.25 * r, -0.2 * r);
    gg.lineTo(-1.6 * r, 0.25 * r); gg.lineTo(-1.0 * r, 0.3 * r); gg.lineTo(-0.7 * r, -0.2 * r); gg.lineTo(-0.1 * r, -0.25 * r); gg.lineTo(0.05 * r, 0.75 * r); gg.lineTo(0.35 * r, 0.7 * r); gg.lineTo(0.3 * r, -0.4 * r); gg.lineTo(0.68 * r, -0.5 * r); gg.closePath(); gg.fill();
    gg.beginPath(); gg.moveTo(-0.15 * r, -1.36 * r); gg.quadraticCurveTo(-0.35 * r, -2.1 * r, -0.05 * r, -2.05 * r); gg.lineTo(0.15 * r, -2.0 * r); gg.quadraticCurveTo(0.22 * r, -1.6 * r, 0.12 * r, -1.36 * r); gg.closePath(); gg.fill();
    gg.restore();
  };
  g.save(); g.translate(cx, cy); g.scale(o.facing ?? 1, 1);
  const rw = o.rimW ?? r * 0.035, d = o.dir || [1, -0.3];
  shape(g, rimC, rimC, rimC);
  g.save(); g.translate(-d[0] * rw, -d[1] * rw); shape(g, ink, '#14161c', mix(CENTURION.mantle, '#000', 0.3)); g.restore();
  // crista vermelha (lateral) e reflexo do metal
  g.save(); g.rotate(tilt); g.fillStyle = alpha('#8a1a10', 0.85); g.beginPath(); g.ellipse(0.02 * r, -1.62 * r, 0.13 * r, 0.42 * r, 0.05, 0, Math.PI * 2); g.fill();
  g.strokeStyle = alpha(rimC, 0.5); g.lineWidth = r * 0.03; g.beginPath(); g.arc(-0.3 * r, -0.55 * r, 0.82 * r, -1.9, -0.6); g.stroke();
  const eg = o.eye ?? 0.6; if (eg > 0) { glow(g, 0.6 * r, -0.12 * r, r * 0.1, '#e8eeff', eg * 0.7); circle(g, 0.6 * r, -0.12 * r, r * 0.022, alpha('#ffffff', eg)); }
  g.restore();
  g.restore();
}

// ---------- pergaminho (traços ilegíveis, nunca texto real) ----------
export function scroll(g, t, cx, cy, w, open, o = {}) {
  const h = o.h || 300, lit = o.lit ?? 1, fade = o.fade ?? 1, r = rng(o.seed || 3);
  const Wd = w * open;
  g.fillStyle = linGrad(g, 0, cy - h / 2, 0, cy + h / 2, ['#8a6a40', '#c8a46a', '#9a7444']); g.fillRect(cx - Wd / 2, cy - h / 2, Wd, h);
  g.fillStyle = 'rgba(40,24,10,.25)'; g.fillRect(cx - Wd / 2, cy - h / 2, Wd, 10); g.fillRect(cx - Wd / 2, cy + h / 2 - 10, Wd, 10);
  g.save(); g.beginPath(); g.rect(cx - Wd / 2 + 30, cy - h / 2, Math.max(0, Wd - 60), h); g.clip();
  g.strokeStyle = alpha('#2a1808', 0.55 * fade); g.lineWidth = 3; g.lineCap = 'round';
  for (let col = 0; col < 3; col++) for (let row = 0; row < 7; row++) { const y = cy - h / 2 + 50 + row * 34; let x = cx - w / 2 + 50 + col * (w / 3); const xe = x + w / 3 - 70; while (x < xe) { const L = 12 + r() * 40; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) g.lineTo(x + k, y + Math.sin(k * 0.7 + row) * 3); g.stroke(); x += L + 10 + r() * 8; } }
  g.restore();
  for (const sx of [-1, 1]) { const x = cx + sx * Wd / 2; g.fillStyle = linGrad(g, x - 22, 0, x + 22, 0, ['#3a2410', '#7a5428', '#2a1808']); g.fillRect(x - 22, cy - h / 2 - 20, 44, h + 40); g.fillStyle = '#1a0e06'; g.fillRect(x - 10, cy - h / 2 - 46, 20, 30); g.fillRect(x - 10, cy + h / 2 + 16, 20, 30); }
  glow(g, cx, cy, w * 0.6, '#ffc878', 0.18 * lit);
}

// ---------- porta da cidade (arco na muralha), vista de fora ----------
export function cityGate(g, t, cam, o = {}) {
  const M = mood(o.sky === 'night' ? 'night' : 'dusk'), GY = groundY();
  backdrop(g, M.sky);
  layer(g, cam, 0.06, g => { glow(g, E.W * 0.5, E.H * 0.42, 900, DAWN, 0.25); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.15, h: 200, count: 12, color: shade(M.sky[1], -0.1), light: DAWN, seed: 81, drift: 8, a: 0.7 }));
  layer(g, cam, 0.5, g => {
    const wallTop = GY - 640, gx = E.W * 0.5, gw = 300, gh = 470;
    g.fillStyle = linGrad(g, 0, wallTop, 0, GY, [shade(M.wall, 0.2), shade(M.wall, -0.35)]); g.fillRect(-E.W, wallTop, E.W * 3, GY - wallTop + 40);
    for (let x = -E.W; x < E.W * 2; x += 60) g.fillRect(x, wallTop - 36, 34, 40);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let y = wallTop + 50; y < GY; y += 60) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); }
    for (const tx of [gx - 330, gx + 330]) { g.fillStyle = shade(M.wall, -0.05); g.fillRect(tx - 110, wallTop - 140, 220, GY - wallTop + 180); for (let k = 0; k < 4; k++) g.fillRect(tx - 110 + k * 60, wallTop - 176, 40, 40); }
    // o arco aberto mostra a rua iluminada lá dentro
    g.save(); g.beginPath(); g.moveTo(gx - gw / 2, GY); g.lineTo(gx - gw / 2, GY - gh + gw / 2); g.arc(gx, GY - gh + gw / 2, gw / 2, Math.PI, 0); g.lineTo(gx + gw / 2, GY); g.closePath(); g.clip();
    g.fillStyle = linGrad(g, 0, GY - gh, 0, GY, ['#6a4a30', '#c8945a']); g.fillRect(gx - gw, GY - gh - 20, gw * 2, gh + 40);
    houses(g, { y: GY - 60, color: '#3a2a1e', win: '#ffd890', seed: 23, hMin: 80, hMax: 260, lit: 0.3, x0: gx - gw, x1: gx + gw });
    glow(g, gx, GY - 120, 300, DAWN, 0.4); g.restore();
    g.strokeStyle = alpha(DAWN, 0.5); g.lineWidth = 4; g.beginPath(); g.moveTo(gx - gw / 2, GY); g.lineTo(gx - gw / 2, GY - gh + gw / 2); g.arc(gx, GY - gh + gw / 2, gw / 2, Math.PI, 0); g.lineTo(gx + gw / 2, GY); g.stroke();
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0.15), shade(M.floor, -0.5)]); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.pool(g, E.W * 0.5, GY + 30, 500, 70, DAWN, 0.25); });
  return { GY, M };
}

// figura ressuscitada / Jesus com luz própria
export const saint = (g, i, o) => robed(g, { who: SAINT(i), rim: { color: o.rimC || GOLD, dir: o.dir || [0.3, -1], w: 4 }, glowA: 0.8, ...o });
export const jesus = (g, o) => robed(g, { who: JESUS, rim: { color: o.rimC || GOLD, dir: o.dir || [0.3, -1], w: 5 }, glowA: o.glowA ?? 1.3, ...o });
