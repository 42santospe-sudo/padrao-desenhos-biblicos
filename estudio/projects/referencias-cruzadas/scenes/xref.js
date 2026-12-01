// xref.js — "Referências cruzadas": o gráfico de arcos (1.189 capítulos, 63.779 ligações), profetas, pergaminhos,
// Belém, jumento, cruz (simbólica, sem violência), Bíblia aberta. Mesmo estilo dore: silhuetas com contorno de luz.
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, profile, impact, refLabel, torch, shafts, cloudBank, embers, JESUS } from './cast.js';
import { oilLamp, houses } from './sets/sets.js';
import { helmet, spear } from './kit.js';
export { robed, RP, rpAt, profile, impact, refLabel, torch, shafts, cloudBank, embers, JESUS, oilLamp, houses, helmet, spear };

const nz = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export function wt(word, after = 0) { const m = nz(word); const w = E.words.find(w => w.start >= after - 0.05 && nz(w.word).startsWith(m)); return w ? w.start : after; }

export const GOLD = '#ffcf7a', WARM = '#ffc06a', COLD = '#9fb2e0', CREAM = '#f4e6c8';
// elenco (sempre as mesmas cores)
export const MARY = { robe: '#0b0a0c', mantle: '#24345a', hood: true, beard: false };
export const JOSEPH = { robe: '#0b0a0c', mantle: '#4a3420', hood: true, beard: true };
export const SOLDIER = { robe: '#0b0a0c', mantle: '#5a1a12', hood: false, beard: false };
export const PEOPLE = (i) => ({ robe: '#0b0a0c', mantle: ['#3a2418', '#22262a', '#2c2218', '#2a1e24', '#1e2420', '#3a2c1a'][i % 6], hood: i % 2 === 0, beard: i % 3 !== 2, hair: i % 2 === 1 });
export const PROPHET = { micah: '#5a3a1e', zech: '#2e3a2a', isaiah: '#263048', peter: '#4a3020', david: '#3a1c2a' };

// ======================= O GRÁFICO DE REFERÊNCIAS CRUZADAS =======================
// 66 livros, capítulos por livro (AT 929 + NT 260 = 1.189)
export const BOOKS = ['Gn', 50, 'Ex', 40, 'Lv', 27, 'Nm', 36, 'Dt', 34, 'Js', 24, 'Jz', 21, 'Rt', 4, '1Sm', 31, '2Sm', 24, '1Rs', 22, '2Rs', 25, '1Cr', 29, '2Cr', 36, 'Ed', 10, 'Ne', 13, 'Et', 10, 'Jó', 42, 'Sl', 150, 'Pv', 31, 'Ec', 12, 'Ct', 8, 'Is', 66, 'Jr', 52, 'Lm', 5, 'Ez', 48, 'Dn', 12, 'Os', 14, 'Jl', 3, 'Am', 9, 'Ob', 1, 'Jn', 4, 'Mq', 7, 'Na', 3, 'Hc', 3, 'Sf', 3, 'Ag', 2, 'Zc', 14, 'Ml', 4,
  'Mt', 28, 'Mc', 16, 'Lc', 24, 'Jo', 21, 'At', 28, 'Rm', 16, '1Co', 16, '2Co', 13, 'Gl', 6, 'Ef', 6, 'Fp', 4, 'Cl', 4, '1Ts', 5, '2Ts', 3, '1Tm', 6, '2Tm', 4, 'Tt', 3, 'Fm', 1, 'Hb', 13, 'Tg', 5, '1Pe', 5, '2Pe', 3, '1Jo', 5, '2Jo', 1, '3Jo', 1, 'Jd', 1, 'Ap', 22];
const BK = []; { let i = 0; for (let k = 0; k < BOOKS.length; k += 2) { BK.push({ name: BOOKS[k], n: BOOKS[k + 1], i0: i }); i += BOOKS[k + 1]; } }
export const NCH = 1189, NT0 = 929;
export const ch = (book, c) => { const b = BK.find(b => b.name === book); return b.i0 + c - 1; };
export const bookOf = (i) => { let k = 0; while (k + 1 < BK.length && BK[k + 1].i0 <= i) k++; return k; };
// "versículos" por capítulo (altura das barras) — representação estilizada, determinística
const VERSES = (() => { const r = rng(77), out = []; for (let i = 0; i < NCH; i++) { const b = BK[bookOf(i)].name; let v = 18 + r() * 26 + 10 * noise(i * 0.13, 4); if (b === 'Sl') v = 6 + r() * 30; if (i === ch('Sl', 119)) v = 176; if (i === ch('Sl', 117)) v = 2; if (b === 'Nm' || b === '1Cr') v += 14; out.push(Math.max(2, v)); } return out; })();

// os 5 pares desta narração (profecia → cumprimento)
export const PAIRS = [
  { a: ch('Mq', 5), b: ch('Mt', 2), A: 'MIQUEIAS 5:2', B: 'MATEUS 2:6' },
  { a: ch('Zc', 9), b: ch('Mt', 21), A: 'ZACARIAS 9:9', B: 'MATEUS 21:5' },
  { a: ch('Sl', 22), b: ch('Jo', 19), A: 'SALMO 22:18', B: 'JOÃO 19:24' },
  { a: ch('Sl', 34), b: ch('Jo', 19), A: 'SALMO 34:20', B: 'JOÃO 19:36' },
  { a: ch('Is', 53), b: ch('1Pe', 2), A: 'ISAÍAS 53:5', B: '1 PEDRO 2:24' },
];

// cache em tela própria: os 63.779 arcos (gerados uma vez por processo)
const CW = 4000, CM = 40, BY = 2010, CH = 2030;
const _cache = {};
function arcsCanvas(kind) {
  if (_cache[kind]) return _cache[kind];
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  g.globalCompositeOperation = 'lighter'; g.lineWidth = kind === 'gold' ? 1.1 : 1.0;
  const r = rng(20251), X = (i) => CM + (CW - 2 * CM) * i / (NCH - 1);
  // "popularidade" de cada livro (mais ligações em Gn, Ex, Sl, Is, Evangelhos, Rm, Hb, Ap)
  const pop = BK.map(b => ({ Gn: 3, Ex: 2.4, Dt: 2, Sl: 2.6, Is: 3.2, Jr: 2, Ez: 2, Dn: 2.2, Mt: 3.2, Mc: 2, Lc: 2.6, Jo: 2.6, At: 2, Rm: 2.6, Hb: 2.6, Ap: 3 }[b.name] || 1) * Math.sqrt(b.n));
  const tot = pop.reduce((a, b) => a + b, 0);
  const pick = () => { let u = r() * tot, k = 0; while (u > pop[k]) { u -= pop[k]; k++; } const b = BK[k]; return b.i0 + Math.floor(r() * b.n); };
  for (let n = 0; n < 63779; n++) {
    const a = pick(); let b;
    const u = r(); if (u < 0.56) b = a + Math.round((r() - 0.5) * 70); else if (u < 0.86) b = a + Math.round((r() - 0.5) * 520); else b = pick();
    b = clamp(b, 0, NCH - 1); if (b === a) continue;
    const d = Math.abs(b - a) / NCH, x0 = X(Math.min(a, b)), x1 = X(Math.max(a, b)), rr = (x1 - x0) / 2;
    if (kind === 'gold') { const l = 52 + 18 * r(); g.strokeStyle = `hsla(${38 + 10 * r()}, 85%, ${l}%, ${0.03 + 0.07 * Math.min(1, d * 2.2)})`; }
    else g.strokeStyle = `hsla(${30 + 250 * Math.sqrt(d)}, 85%, 60%, ${0.028 + 0.075 * Math.min(1, d * 2.2)})`;
    g.beginPath(); g.arc((x0 + x1) / 2, BY, rr, Math.PI, Math.PI * 2); g.stroke();
  }
  return (_cache[kind] = c);
}
// geometria do gráfico na tela: cx (centro), by (linha de base), w (largura do eixo dos capítulos)
export const chartX = (G, i) => G.cx - G.w / 2 + G.w * i / (NCH - 1);
// desenha os arcos. o: { a (alfa), gold (0..1 mistura dourada), reveal (0..1 varre da esquerda) }
export function chartArcs(g, G, o = {}) {
  const k = G.w / (CW - 2 * CM), dx = G.cx - G.w / 2 - CM * k, dy = G.by - BY * k, a = o.a ?? 1, gold = o.gold ?? 0;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (o.reveal !== undefined && o.reveal < 1) { g.beginPath(); g.rect(-E.W * 2, -E.H * 3, (G.cx - G.w / 2 + G.w * o.reveal) + E.W * 2, E.H * 6); g.clip(); }
  if (gold < 1) { g.globalAlpha = a * (1 - gold); g.drawImage(arcsCanvas('rainbow'), dx, dy, CW * k, CH * k); }
  if (gold > 0) { g.globalAlpha = a * gold; g.drawImage(arcsCanvas('gold'), dx, dy, CW * k, CH * k); }
  g.restore();
}
// barras dos capítulos (abaixo da linha de base). o: { a, gap (separação dos livros, px), sweep (posição 0..1 de uma luz) , h (escala) }
export function chartBars(g, G, o = {}) {
  const a = o.a ?? 1, gap = o.gap || 0, hs = (o.h ?? 1) * G.w / 1760, bw = Math.max(0.6, G.w / NCH * 0.72);
  g.save(); g.globalAlpha = a;
  for (let i = 0; i < NCH; i++) {
    const kb = bookOf(i), x = chartX(G, i) + (kb - 32.5) * gap + (o.drift ? Math.sin(kb * 2.1) * o.drift : 0), y = G.by + (o.drift ? Math.cos(kb * 1.3) * o.drift * 0.4 : 0);
    let c = kb % 2 ? '#b8ad98' : '#e8dcc0'; if (i >= NT0) c = kb % 2 ? '#c8b48a' : '#f0dca8';
    if (o.sweep !== undefined) { const d = Math.abs(i / NCH - o.sweep); if (d < 0.06) c = mix(c, '#fff4d8', 1 - d / 0.06); }
    g.fillStyle = c; g.fillRect(x - bw / 2, y + 3 * hs, bw, VERSES[i] * 0.55 * hs);
  }
  g.restore();
}
// um arco destacado (luz dourada que se desenha de a até b, com faísca na ponta). p: 0..1
export function hlArc(g, G, a, b, p, o = {}) {
  if (p <= 0) return; const x0 = chartX(G, a), x1 = chartX(G, b), cx = (x0 + x1) / 2, r = Math.abs(x1 - x0) / 2;
  const dirR = x1 > x0, s0 = dirR ? Math.PI : 0, s1 = dirR ? Math.PI * 2 : Math.PI, e = lerp(s0, s1, clamp(p)), col = o.color || GOLD, w = o.w ?? 3, ccw = !dirR;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const [lw, al] of [[w * 7, 0.08], [w * 3, 0.22], [w, 0.95]]) { g.strokeStyle = alpha(col, al * (o.a ?? 1)); g.lineWidth = lw; g.beginPath(); g.arc(cx, G.by, r, s0, e, ccw); g.stroke(); }
  if (p < 1 || o.spark) { const hx = cx + Math.cos(e) * r, hy = G.by + Math.sin(e) * r; glow(g, hx, hy, 60, '#fff2cc', 0.7 * (o.a ?? 1)); circle(g, hx, hy, 4, '#fffaf0'); }
  glow(g, x0, G.by, 40, col, 0.5 * (o.a ?? 1)); if (p >= 1) glow(g, x1, G.by, 50 + 20 * Math.sin((o.t || 0) * 5), col, 0.6 * (o.a ?? 1));
  g.restore();
}
// rótulos pequenos sob o eixo
export function chartLabel(g, str, x, y, a = 1, size = 26, col = CREAM) {
  g.save(); g.globalAlpha = a; g.font = `700 ${size}px "Digits", "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.3}px`;
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 12; g.fillStyle = col; g.fillText(str, x, y); g.restore();
}
// pinta o gráfico inteiro numa textura (cena 3D): fundo preto, arcos + barras
export function paintChart(g, w, h) {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const G = { cx: w / 2, by: h * 0.86, w: w * 0.94 };
  chartArcs(g, G, { a: 1 }); chartArcs(g, G, { a: 0.35 }); chartBars(g, G, { h: 1.4 });
}

// ======================= PEÇAS =======================
// silhueta com contorno de luz: shape(gg, cor) desenha a forma
export function rimmed(g, rimC, dir, w, shape) { shape(g, rimC); g.save(); g.translate(-dir[0] * w, -dir[1] * w); shape(g, S().ink); g.restore(); }

// pergaminho aberto (rolos nas pontas). reveal 0..1: escrita surge da direita para a esquerda (hebraico)
export function scroll(g, cx, cy, w, h, t, o = {}) {
  const rv = o.reveal ?? 1, light = o.light || WARM, r = rng(o.seed || 12);
  g.save(); g.translate(cx, cy); g.rotate(o.rot || 0);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(0, h * 0.56, w * 0.6, h * 0.12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, ['#5a4228', '#c8ac7a', '#e0c890', '#c8a870', '#6a4c2a']); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.quadraticCurveTo(0, -h / 2 - 12, w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.quadraticCurveTo(0, h / 2 + 10, -w / 2, h / 2); g.closePath(); g.fill();
  // linhas de escrita
  g.save(); g.beginPath(); g.rect(lerp(w / 2, -w / 2, rv), -h / 2, w, h); g.clip();
  const cols = o.cols || 2, cw = (w * 0.8) / cols;
  for (let c = 0; c < cols; c++) for (let l = 0; l < (o.lines || 9); l++) { const y = -h * 0.38 + l * h * 0.085; let x = w * 0.4 - c * (cw + w * 0.04); const x1 = x - cw; g.fillStyle = 'rgba(40,24,12,.75)'; while (x > x1) { const gw = 6 + r() * 12; g.fillRect(x - gw, y, gw, 3 + r() * 3); if (r() < 0.3) g.fillRect(x - gw, y - 5, 3, 8); x -= gw + 3 + r() * 6; if (r() < 0.12) x -= 10; } }
  g.restore();
  for (const sx of [-1, 1]) { const x = sx * w / 2; g.fillStyle = linGrad(g, x - 22, 0, x + 22, 0, ['#2a1a0e', '#8a6a42', '#3a2614']); g.fillRect(x - 22, -h / 2 - 30, 44, h + 60); g.fillStyle = '#1a0e08'; g.fillRect(x - 8, -h / 2 - 60, 16, 30); g.fillRect(x - 8, h / 2 + 30, 16, 30); }
  g.restore();
  glow(g, cx + w * 0.2, cy - h * 0.1, w * 0.7, light, 0.12);
}
// mão com pena de junco escrevendo (silhueta), ponta em (x, y)
export function quill(g, x, y, t, rim = WARM) {
  const wob = Math.sin(t * 9) * 5, x0 = x + wob, y0 = y + Math.abs(Math.sin(t * 9)) * 3;
  rimmed(g, rim, [0.5, -1], 3, (gg, c) => { seg(gg, [[x0, y0], [x0 + 50, y0 - 130]], 4, c); gg.fillStyle = c; gg.beginPath(); gg.ellipse(x0 + 26, y0 - 58, 13, 8, -1.1, 0, Math.PI * 2); gg.fill(); gg.beginPath(); gg.ellipse(x0 + 44, y0 - 52, 30, 22, -0.5, 0, Math.PI * 2); gg.fill(); gg.beginPath(); gg.ellipse(x0 + 34, y0 - 74, 9, 16, -0.3, 0, Math.PI * 2); gg.fill(); gg.beginPath(); gg.moveTo(x0 + 40, y0 - 30); gg.quadraticCurveTo(x0 + 120, y0 + 10, x0 + 260, y0 + 260); gg.lineTo(x0 + 400, y0 + 220); gg.quadraticCurveTo(x0 + 190, y0 - 40, x0 + 70, y0 - 70); gg.closePath(); gg.fill(); });
}
// lira (kinnor) — os salmos
export function lyre(g, x, y, s, rim = WARM) {
  rimmed(g, rim, [0.4, -1], 4, (gg, c) => { gg.save(); gg.translate(x, y); gg.scale(s, s); seg(gg, [[-60, 0], [-80, -220], [-50, -260]], 16, c); seg(gg, [[60, 0], [70, -230], [40, -270]], 16, c); seg(gg, [[-60, -250], [50, -265]], 12, c); gg.fillStyle = c; gg.beginPath(); gg.ellipse(0, -10, 80, 40, 0, 0, Math.PI * 2); gg.fill(); gg.restore(); });
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = alpha(rim, 0.5); g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const sx = -40 + i * 13; g.beginPath(); g.moveTo(sx, -20); g.lineTo(sx + 4, -252 - i * 2); g.stroke(); } g.restore();
}

// interior de pedra com lamparina (estúdio dos profetas)
export function chamber(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = E.H * (o.gy ?? 0.82);
  backdrop(g, ['#0a0706', '#1a120c', '#24180f']);
  layer(g, cam, 0.3, g => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(M.wall, -0.6), shade(M.wall, -0.2)]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let yy = GY - 40; yy > -200; yy -= 70) { g.beginPath(); g.moveTo(-E.W, yy); g.lineTo(E.W * 2, yy); g.stroke(); for (let xx = -E.W + ((yy / 70) % 2) * 80; xx < E.W * 2; xx += 160) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy - 70); g.stroke(); } }
    // janela alta (noite) com luz fria
    const wx = E.W * (o.winX ?? 0.2); g.fillStyle = '#0d1426'; g.fillRect(wx - 60, E.H * 0.1, 120, 200); FX.stars(g, t, { count: 12, area: [wx - 60, E.H * 0.1, 120, 200] }); glow(g, wx, E.H * 0.2, 260, COLD, 0.12 * (o.cold ?? 1));
  });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#2a1c12', '#0a0605']); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  if (o.lamp !== false) layer(g, cam, 0.85, g => { const lx = E.W * (o.lampX ?? 0.74); FX.pool(g, lx, GY + 30, 600, 80, M.practical, 0.25); oilLamp(g, lx, GY + 10, t, 3); glow(g, lx + 18, GY - 20, 900, '#ff9a3a', 0.12); });
  return { GY, M };
}

// Belém: aldeia de pedra numa colina, à noite, estrela
export function bethlehem(g, t, cam, o = {}) {
  const M = mood('night'), GY = E.H * 0.8;
  backdrop(g, ['#04060d', '#0c1324', '#1a2238', '#2a2a3a']);
  layer(g, cam, 0.05, g => { FX.stars(g, t, { count: 220, color: '#dfe4ff', area: [0, 0, E.W, E.H * 0.7] }); const sx = E.W * (o.starX ?? 0.62), sy = E.H * 0.16; glow(g, sx, sy, 380, '#cfd8ff', 0.2); FX.sparkle(g, sx, sy, 46 + 6 * Math.sin(t * 2), '#ffffff', 0.9); if (o.beam) FX.lightCone(g, sx, sy, { angle: Math.PI / 2 + 0.05, spread: 0.12, len: E.H * 0.8, color: '#dfe6ff', a: 0.08 * o.beam }); });
  layer(g, cam, 0.15, g => FX.hills(g, { y: GY - 230, amp: 60, color: '#0e1220', seed: 4, freq: 0.002 }));
  layer(g, cam, 0.3, g => {
    // a colina com as casas
    g.fillStyle = '#121624'; g.beginPath(); g.moveTo(-E.W, E.H); g.quadraticCurveTo(E.W * 0.15, GY - 150, E.W * 0.5, GY - 210); g.quadraticCurveTo(E.W * 0.85, GY - 160, E.W * 2, E.H); g.closePath(); g.fill();
    const r = rng(8); for (let i = 0; i < 26; i++) { const x = E.W * (0.2 + r() * 0.6), d = Math.abs(x - E.W * 0.5) / (E.W * 0.35), base = GY - 210 + d * d * 150 + 20, w = 50 + r() * 70, h = 40 + r() * 60; g.fillStyle = shade('#2a2630', -0.2 + r() * 0.3); g.fillRect(x, base - h, w, h + 30); if (r() < 0.4) { const wx = x + 10 + r() * (w - 25); g.fillStyle = alpha(M.practical, 0.9); g.fillRect(wx, base - h * 0.6, 8, 12); glow(g, wx + 4, base - h * 0.55, 30, M.practical, 0.35); } }
    FX.fog(g, GY - 120, 160, M.fog, 0.3);
  });
  layer(g, cam, 0.6, g => { g.fillStyle = '#07080e'; g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, GY + 40); for (let x = -E.W; x <= E.W * 2; x += 80) g.lineTo(x, GY + 40 + Math.sin(x * 0.003) * 30 + noise(x * 0.01, 3) * 10); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); });
  return { GY, M };
}

// jumento (silhueta). y = chão. walk = fase. Retorna o ponto da sela.
export function donkey(g, x, y, s, f, t, o = {}) {
  const ph = o.walk ?? 0, rimC = o.rim || WARM, dir = o.dir || [0.3, -1];
  const legs = [[-58, 0], [-40, Math.PI], [44, Math.PI * 0.5], [60, Math.PI * 1.5]];
  const shape = (gg, c) => {
    gg.fillStyle = c; gg.strokeStyle = c; gg.lineCap = 'round';
    for (const [lx, p0] of legs) { const sw = Math.sin(ph + p0) * 14; gg.lineWidth = 13; gg.beginPath(); gg.moveTo(lx, -80); gg.quadraticCurveTo(lx + sw * 0.4, -40, lx + sw, -4); gg.stroke(); gg.fillRect(lx + sw - 7, -9, 14, 9); }
    gg.beginPath(); gg.ellipse(0, -100, 86, 36, 0, 0, Math.PI * 2); gg.fill();
    gg.lineWidth = 34; gg.beginPath(); gg.moveTo(62, -108); gg.quadraticCurveTo(92, -140, 104, -168); gg.stroke();
    const nod = Math.sin(ph * 2) * 0.05; gg.save(); gg.translate(112, -168); gg.rotate(0.55 + nod); gg.beginPath(); gg.ellipse(18, 0, 38, 17, 0, 0, Math.PI * 2); gg.fill();
    gg.beginPath(); gg.ellipse(-12, -26, 7, 30, -0.5, 0, Math.PI * 2); gg.fill(); gg.beginPath(); gg.ellipse(-2, -28, 7, 30, -0.25, 0, Math.PI * 2); gg.fill(); gg.restore();
    gg.lineWidth = 6; gg.beginPath(); gg.moveTo(-84, -110); gg.quadraticCurveTo(-104, -80 + Math.sin(t * 3) * 6, -98, -50); gg.stroke();
  };
  g.save(); g.translate(x, y); g.scale(s * f, s);
  g.fillStyle = radGrad(g, 0, 0, 0, 130, ['rgba(0,0,0,.55)', 'rgba(0,0,0,0)']); g.save(); g.scale(1, 0.15); g.beginPath(); g.arc(0, 0, 130, 0, Math.PI * 2); g.fill(); g.restore();
  shape(g, rimC); g.save(); g.translate(-dir[0] * 4 * f, -dir[1] * 4); shape(g, S().ink); g.restore();
  // manto sobre o lombo
  g.fillStyle = '#3a2a18'; g.beginPath(); g.moveTo(-40, -132); g.lineTo(40, -134); g.lineTo(46, -86); g.lineTo(-44, -84); g.closePath(); g.fill();
  g.restore();
  return [x + (-6) * s * f, y - 128 * s];
}
// Jesus montado: jumento + cavaleiro sentado
export function rider(g, x, y, s, f, t, o = {}) {
  const ph = o.walk ?? 0, bob = Math.abs(Math.sin(ph)) * 3 * s, rimC = o.rim || WARM;
  const [sx, sy] = donkey(g, x, y, s, f, t, { walk: ph, rim: rimC });
  // perna/manto caindo pelo lado
  rimmed(g, rimC, [0.3, -1], 3, (gg, c) => { gg.fillStyle = c; gg.beginPath(); gg.moveTo(sx - 30 * s * f, sy - 4 * s); gg.lineTo(sx + 26 * s * f, sy - 4 * s); gg.lineTo(sx + 22 * s * f, sy + 70 * s); gg.lineTo(sx - 12 * s * f, sy + 64 * s); gg.closePath(); gg.fill(); });
  return robed(g, { x: sx, y: sy - bob + 6 * s, s: s * 0.92, facing: f, pose: o.pose || RP.sit, who: JESUS, rim: { color: rimC, dir: [0.2, -1], w: 4.5 }, shadow: false, glowA: o.glowA ?? 1 });
}
// ramo de palmeira
export function palmBranch(g, x, y, len, ang, col = '#1a1c12', t = 0, seed = 1) {
  const sw = Math.sin(t * 2.4 + seed) * 0.12; g.save(); g.translate(x, y); g.rotate(ang + sw);
  g.strokeStyle = col; g.lineWidth = Math.max(2, len * 0.025); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.06, len, len * 0.08); g.stroke();
  g.lineWidth = Math.max(1.5, len * 0.012); for (let i = 3; i < 22; i++) { const u = i / 22, px = len * u, py = -len * 0.06 * Math.sin(u * Math.PI) + len * 0.08 * u * u, l = len * 0.28 * Math.sin(u * Math.PI * 0.95); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + l * 0.4, py + sd * l * 0.5, px + l * 0.6, py + sd * l * 0.9); g.stroke(); } }
  g.restore();
}

// cruz de madeira; fig: desenha a silhueta (simbólica, cabeça inclinada, sem ferimentos)
export function cross(g, x, y, s, o = {}) {
  const rimC = o.rim || WARM, dir = o.dir || [0, -1], H = 640 * s, ay = y - 500 * s, aw = 180 * s;
  const shape = (gg, c) => {
    gg.fillStyle = c; gg.fillRect(x - 15 * s, y - H, 30 * s, H + 40 * s); gg.fillRect(x - aw, ay - 13 * s, aw * 2, 26 * s);
    if (o.fig !== false) {
      const hx = x + 10 * s, hy = ay - 44 * s; circle(gg, hx, hy, 21 * s, c);
      gg.beginPath(); gg.moveTo(hx - 24 * s, hy - 6 * s); gg.quadraticCurveTo(hx - 30 * s, hy + 30 * s, hx - 18 * s, hy + 40 * s); gg.lineTo(hx, hy + 20 * s); gg.closePath(); gg.fill();   // cabelo
      gg.lineCap = 'round'; gg.strokeStyle = c; gg.lineWidth = 15 * s; for (const sd of [-1, 1]) { gg.beginPath(); gg.moveTo(x + sd * 26 * s, ay - 2 * s); gg.quadraticCurveTo(x + sd * 100 * s, ay - 12 * s, x + sd * (aw - 16 * s), ay - 18 * s); gg.stroke(); }
      gg.beginPath(); gg.moveTo(x - 30 * s, ay - 14 * s); gg.lineTo(x + 30 * s, ay - 14 * s); gg.lineTo(x + 20 * s, ay + 150 * s); gg.lineTo(x - 20 * s, ay + 150 * s); gg.closePath(); gg.fill();
      gg.beginPath(); gg.moveTo(x - 26 * s, ay + 140 * s); gg.lineTo(x + 28 * s, ay + 138 * s); gg.lineTo(x + 22 * s, ay + 196 * s); gg.lineTo(x - 24 * s, ay + 192 * s); gg.closePath(); gg.fill();   // pano
      gg.lineWidth = 14 * s; gg.beginPath(); gg.moveTo(x - 8 * s, ay + 190 * s); gg.lineTo(x - 2 * s, ay + 330 * s); gg.moveTo(x + 8 * s, ay + 190 * s); gg.lineTo(x + 4 * s, ay + 330 * s); gg.stroke();
    }
  };
  rimmed(g, rimC, dir, (o.rw ?? 5) * Math.max(0.6, s), shape);
}
// Gólgota ao longe: colina com três cruzes
export function golgotha(g, t, cam, o = {}) {
  const GY = E.H * 0.74;
  layer(g, cam, 0.05, g => { backdrop(g, o.sky || ['#05060a', '#141824', '#2a2a32', '#4a3a30']); if (o.light) { glow(g, E.W * 0.5, E.H * 0.18, 900, '#ffe0a0', 0.25 * o.light); } });
  layer(g, cam, 0.1, g => { cloudBank(g, t, { y: E.H * 0.16, h: 260, count: 16, color: '#0e1018', seed: 51, drift: 8, light: o.light ? '#ffd890' : null }); if (o.light) shafts(g, E.W * 0.5, E.H * 0.1, { count: 9, spread: 0.7, color: '#ffe2a8', a: 0.1 * o.light, t, len: E.H * 1.2 }); });
  layer(g, cam, 0.25, g => FX.hills(g, { y: GY - 60, amp: 50, color: '#101218', seed: 6, freq: 0.0025 }));
  layer(g, cam, 0.4, g => {
    g.fillStyle = '#0a0b10'; g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, GY + 80); g.quadraticCurveTo(E.W * 0.5, GY - 120, E.W * 2, GY + 80); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill();
    for (const [dx, sc] of [[-260, 0.32], [0, 0.38], [260, 0.32]]) cross(g, E.W * 0.5 + dx, GY - 30 + Math.abs(dx) * 0.12, sc, { rim: o.rim || '#e8c090', rw: 3 });
    for (let i = 0; i < 14; i++) { const x = E.W * 0.5 - 420 + i * 62 + Math.sin(i * 3) * 20; robed(g, { x, y: GY + 30 + Math.abs(x - E.W / 2) * 0.12, s: 0.22, facing: i % 2 ? 1 : -1, pose: RP.stand, who: PEOPLE(i), rim: { color: '#c8a070', dir: [0, -1], w: 3 } }); }
    FX.fog(g, GY - 40, 140, '#2a2a34', 0.35);
  });
  return { GY };
}

// Bíblia aberta sobre a mesa. turn: 0..1 (página virando). Retorna o centro das páginas
export function bible(g, cx, cy, w, t, o = {}) {
  const h = w * 0.36, lift = o.lift ?? 1, turn = o.turn ?? -1;
  // capa e espessura
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(cx, cy + h * 0.62, w * 0.6, h * 0.2, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2a120c'; g.beginPath(); g.moveTo(cx - w * 0.53, cy - h * 0.42); g.quadraticCurveTo(cx - w * 0.25, cy - h * 0.58, cx, cy - h * 0.46); g.quadraticCurveTo(cx + w * 0.25, cy - h * 0.58, cx + w * 0.53, cy - h * 0.42); g.lineTo(cx + w * 0.54, cy + h * 0.54); g.quadraticCurveTo(cx + w * 0.25, cy + h * 0.44, cx, cy + h * 0.58); g.quadraticCurveTo(cx - w * 0.25, cy + h * 0.44, cx - w * 0.54, cy + h * 0.54); g.closePath(); g.fill();
  for (let k = 5; k >= 0; k--) { const d = k * 4; g.fillStyle = k ? shade('#c8b48a', -0.12 * k) : '#dccaa0';
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy - h * 0.44 + d); g.quadraticCurveTo(cx + sd * w * 0.22, cy - h * 0.56 - 6 * lift + d, cx + sd * w * 0.5, cy - h * 0.44 + d); g.lineTo(cx + sd * w * 0.5, cy + h * 0.46 + d); g.quadraticCurveTo(cx + sd * w * 0.22, cy + h * 0.38 + d, cx, cy + h * 0.52 + d); g.closePath(); g.fill(); } }
  // sombra da lombada
  g.fillStyle = linGrad(g, cx - w * 0.08, 0, cx + w * 0.08, 0, ['rgba(60,40,20,0)', 'rgba(60,40,20,.45)', 'rgba(60,40,20,0)']); g.fillRect(cx - w * 0.08, cy - h * 0.5, w * 0.16, h);
  // texto (2 colunas por página)
  const r = rng(o.seed || 3); g.fillStyle = 'rgba(60,40,22,.32)';
  for (const sd of [-1, 1]) for (let c = 0; c < 2; c++) for (let l = 0; l < 22; l++) { const x0 = cx + sd * (w * 0.06 + c * w * 0.21), y = cy - h * 0.36 + l * h * 0.037, ll = w * (0.17 - (l === 21 ? 0.08 : r() * 0.02)); const curve = -Math.sin((Math.abs(x0 - cx) / (w * 0.5)) * Math.PI) * 6; g.fillRect(sd > 0 ? x0 : x0 - ll, y + curve, ll, h * 0.008); }
  // página virando
  if (turn >= 0 && turn <= 1) { const k = Math.cos(turn * Math.PI), pw = w * 0.5 * Math.abs(k), sd = k >= 0 ? 1 : -1, ly = -Math.sin(turn * Math.PI) * h * 0.2;
    g.fillStyle = linGrad(g, cx, 0, cx + sd * pw, 0, ['#e8dab8', sd > 0 ? '#f6ecd0' : '#cdbd98']); g.beginPath(); g.moveTo(cx, cy - h * 0.44); g.quadraticCurveTo(cx + sd * pw * 0.5, cy - h * 0.56 + ly, cx + sd * pw, cy - h * 0.46 + ly); g.lineTo(cx + sd * pw, cy + h * 0.46 + ly); g.quadraticCurveTo(cx + sd * pw * 0.5, cy + h * 0.38 + ly, cx, cy + h * 0.52); g.closePath(); g.fill(); }
  // luz que sobe das páginas
  if (o.glow) { glow(g, cx, cy - h * 0.1, w * 0.6, '#ffe6b0', 0.35 * o.glow); g.save(); g.globalCompositeOperation = 'lighter'; FX.godRays(g, cx, cy - h * 0.1, { count: 9, angle: -Math.PI / 2, spread: 1.4, len: E.H * 1.1, color: '#ffe2a8', a: 0.07 * o.glow, t }); g.restore(); }
  return [cx, cy];
}
// mesa de madeira escura + vela
export function desk(g, t, cam, o = {}) {
  const TY = E.H * (o.ty ?? 0.62);
  backdrop(g, ['#050404', '#120c08', '#1e140c']);
  layer(g, cam, 0.2, g => { glow(g, E.W * (o.lightX ?? 0.5), E.H * 0.3, 1100, '#ff9a3a', 0.12); FX.fog(g, E.H * 0.1, E.H * 0.5, '#3a2a1a', 0.25); });
  layer(g, cam, 0.7, g => { g.fillStyle = linGrad(g, 0, TY, 0, E.H + 300, ['#3a2416', '#1a0e08', '#070403']); g.fillRect(-E.W, TY, E.W * 3, E.H * 2); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = TY + 20 + i * i * 6; g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y + 4); g.stroke(); } });
  return { TY };
}
export function candle(g, x, y, t, s = 1, seed = 1) {
  const fl = 0.8 + 0.2 * noise(t * 7, seed);
  g.fillStyle = linGrad(g, x - 18 * s, 0, x + 18 * s, 0, ['#8a7a5a', '#e8dcc0', '#9a8a6a']); g.fillRect(x - 18 * s, y - 160 * s, 36 * s, 160 * s);
  glow(g, x, y - 190 * s, 700 * s * fl, '#ff9a3a', 0.2); glow(g, x, y - 190 * s, 70 * s, '#ffe0a0', 0.8 * fl);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, x, y - 185 * s, 0, 26 * s, ['rgba(255,245,210,.95)', 'rgba(255,160,60,.6)', 'rgba(255,90,20,0)']); g.beginPath(); g.ellipse(x + noise(t * 9, seed) * 3 * s, y - 188 * s, 9 * s, 26 * s * fl, 0, 0, Math.PI * 2); g.fill(); g.restore();
}

// motivo: arco dourado fino atravessando o quadro (a "ligação" profecia → cumprimento), com faísca
export function motifArc(g, T, at, o = {}) {
  const lt = T - at; if (lt < 0) return; const p = ease.inOut(clamp(lt / (o.dur ?? 1.4))), fade = o.fade !== undefined ? clamp(1 - (lt - o.fade) / 0.6) : 1;
  const G = { cx: E.W / 2, by: E.H * (o.by ?? 0.98), w: E.W * (o.w ?? 0.86) };
  hlArc(g, G, o.rev ? NCH - 1 : 0, o.rev ? 0 : NCH - 1, p, { a: 0.55 * fade, w: 2, t: T, color: o.color || GOLD });
}
