// kit.js — peças do vídeo "O que Jesus foi fazer no inferno?"
// Jesus é sempre o mesmo (JESUS de cast.js: túnica de linho claro, manto azul profundo, cabelo longo, barba, luz própria).
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { JESUS, DISCIPLE, RP, rpAt, robed, shafts, cloudBank, embers, torch } from './cast.js';
import { land, oilLamp, groundY } from './sets/sets.js';

export { JESUS, DISCIPLE, RP, rpAt, robed, shafts, cloudBank, embers, torch, land, oilLamp, groundY };
export const GOLD = '#ffd890', HOLY = '#fff2d0', COLD = '#9fb2e0', SOUL = '#b8c6e8', EMBER = '#ff5a2a';
export const SOULW = (i) => ({ robe: '#0b0a0c', mantle: ['#1e2230', '#22262e', '#1a1e2a', '#262630'][i % 4], hood: i % 3 === 0, beard: i % 2 === 0, hair: i % 3 !== 0 });
export const fade = (t, a, b) => ease.inOut(prog(t, a, b));

// ---------- Jesus de corpo inteiro: robed + halo suave ----------
export function jesus(g, t, o) {
  const halo = o.halo ?? 1;
  if (halo > 0) { const hy = o.y - 205 * (o.s ?? 1) * (o.pose?.k ?? 1); glow(g, o.x, hy, 520 * (o.s ?? 1) * halo, GOLD, 0.16 * halo); glow(g, o.x, hy, 120 * (o.s ?? 1), HOLY, 0.28 * halo); }
  const h = robed(g, { who: JESUS, rim: { color: o.rimC || GOLD, dir: o.dir || [0, -1], w: o.rw || 5 }, glowA: 1.6 * halo, ...o });
  // cabeça em silhueta escura (cabelo longo e barba) com contorno de luz — sem rosto de desenho
  const [hx, hy] = h.head, r = h.r, f = o.facing ?? 1, d = o.dir || [0, -1], rw = Math.max(1.2, r * 0.12);
  const head = (c) => { g.fillStyle = c; g.beginPath(); g.arc(hx, hy, r * 1.02, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(hx + f * r * 0.1, hy - r * 1.05); g.quadraticCurveTo(hx - f * r * 1.5, hy - r * 0.5, hx - f * r * 1.15, hy + r * 1.9); g.lineTo(hx - f * r * 0.2, hy + r * 1.3); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(hx + f * r * 0.2, hy + r * 0.3); g.quadraticCurveTo(hx + f * r * 1.05, hy + r * 0.65, hx + f * r * 0.5, hy + r * 1.4); g.quadraticCurveTo(hx - f * r * 0.1, hy + r * 1.3, hx - f * r * 0.3, hy + r * 0.6); g.closePath(); g.fill(); };
  head(o.rimC || GOLD); g.save(); g.translate(-d[0] * f * rw, -d[1] * rw); head('#120e0c'); g.restore();
  return h;
}

// ---------- alma / espírito: silhueta translúcida com contorno frio ----------
export function soul(g, t, o) {
  const i = o.i || 0, a = (o.a ?? 0.75) * (0.85 + 0.15 * Math.sin(t * 1.3 + i * 1.7));
  robed(g, { x: o.x + Math.sin(t * 0.6 + i) * 3, y: o.y, s: o.s, facing: o.facing ?? 1, pose: o.pose || (i % 3 === 0 ? RP.bow : i % 3 === 1 ? RP.stand : RP.grief), who: SOULW(i), rim: { color: alpha(o.rim || SOUL, 0.35 + 0.5 * a), dir: o.dir || [0, -1], w: 3.5 }, alpha: 1, dim: o.dim ?? 0.2, shadow: false });
}

// ---------- perfil de Jesus (olha para +x): cabelo longo, barba, manto azul ----------
const FACE = [[0.42, -0.92], [0.66, -0.62], [0.78, -0.28], [0.72, -0.14], [0.8, -0.02], [1.06, 0.2], [1.02, 0.3], [0.82, 0.32], [0.86, 0.42], [0.8, 0.48], [0.84, 0.56], [0.9, 0.78]];
export function jesusProfile(g, cx, cy, r, o = {}) {
  const ink = S().ink, rimC = o.rim || GOLD, tilt = o.tilt || 0;
  const shape = (gg, faceCol, cloakCol, robeCol) => {
    // ombros: túnica clara por baixo, manto azul por cima
    gg.fillStyle = robeCol; gg.beginPath(); gg.moveTo(-0.9 * r, 1.3 * r); gg.quadraticCurveTo(-2.6 * r, 1.8 * r, -3.4 * r, 5.2 * r); gg.lineTo(-3.6 * r, 9 * r); gg.lineTo(3.0 * r, 9 * r); gg.lineTo(2.6 * r, 5.2 * r); gg.quadraticCurveTo(1.9 * r, 2.0 * r, 0.4 * r, 1.5 * r); gg.closePath(); gg.fill();
    gg.fillStyle = cloakCol; gg.beginPath(); gg.moveTo(-1.0 * r, 1.25 * r); gg.quadraticCurveTo(-2.8 * r, 1.7 * r, -3.6 * r, 5.2 * r); gg.lineTo(-3.8 * r, 9 * r); gg.lineTo(0.4 * r, 9 * r); gg.quadraticCurveTo(-0.2 * r, 4 * r, 1.6 * r, 2.4 * r); gg.quadraticCurveTo(0.8 * r, 1.6 * r, -1.0 * r, 1.25 * r); gg.closePath(); gg.fill();
    gg.save(); gg.rotate(tilt);
    gg.fillStyle = faceCol; gg.beginPath(); gg.moveTo(-0.2 * r, -1.0 * r); for (const [x, y] of FACE) gg.lineTo(x * r, y * r);
    // barba cheia até o queixo
    gg.quadraticCurveTo(0.95 * r, 1.05 * r, 0.62 * r, 1.42 * r); gg.quadraticCurveTo(0.3 * r, 1.62 * r, -0.05 * r, 1.45 * r);
    gg.lineTo(-0.5 * r, 1.5 * r); gg.quadraticCurveTo(-1.2 * r, 0.6 * r, -1.05 * r, -0.3 * r); gg.quadraticCurveTo(-0.8 * r, -1.1 * r, -0.2 * r, -1.0 * r); gg.closePath(); gg.fill();
    // cabelo longo caindo atrás até os ombros
    gg.beginPath(); gg.moveTo(0.46 * r, -0.95 * r); gg.quadraticCurveTo(0.1 * r, -1.32 * r, -0.6 * r, -1.16 * r); gg.quadraticCurveTo(-1.35 * r, -0.7 * r, -1.3 * r, 0.4 * r);
    gg.quadraticCurveTo(-1.35 * r, 1.4 * r, -1.0 * r, 2.3 * r); gg.lineTo(-0.35 * r, 2.0 * r); gg.quadraticCurveTo(-0.6 * r, 1.0 * r, -0.45 * r, 0.1 * r); gg.quadraticCurveTo(-0.35 * r, -0.75 * r, 0.46 * r, -0.95 * r); gg.closePath(); gg.fill();
    gg.restore();
  };
  g.save(); g.translate(cx, cy); g.scale(o.facing ?? 1, 1);
  glow(g, 0.2 * r, -0.2 * r, r * 4.5, rimC, 0.12 * (o.glowA ?? 1));
  const rw = o.rimW ?? r * 0.04, d = o.dir || [1, -0.3];
  shape(g, rimC, rimC, rimC);
  g.save(); g.translate(-d[0] * rw, -d[1] * rw); shape(g, ink, mix(JESUS.mantle, '#000', 0.15), mix(JESUS.robe, '#000', 0.72)); g.restore();
  // dobras do manto
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = r * 0.05; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-1.8 * r + k * 0.7 * r, 1.9 * r); g.quadraticCurveTo(-2.0 * r + k * 0.8 * r, 3.2 * r, -2.3 * r + k * r, 4.6 * r); g.stroke(); }
  // brilho úmido do olho
  g.save(); g.rotate(tilt); const eg = o.eye ?? 0.6; if (eg > 0) { glow(g, 0.6 * r, -0.12 * r, r * 0.1, '#fff2d8', eg * 0.7); circle(g, 0.6 * r, -0.12 * r, r * 0.02, alpha('#fffaf0', eg)); } g.restore();
  g.restore();
}

// ---------- chave antiga (cabo em argola trabalhada, haste longa, dentes) ----------
function keyShape(g, L, w) {
  g.beginPath(); g.arc(0, 0, w * 2.4, 0, Math.PI * 2); g.arc(0, 0, w * 1.35, 0, Math.PI * 2, true); g.fill('evenodd');
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; circle(g, Math.cos(a) * w * 2.5, Math.sin(a) * w * 2.5, w * 0.7, g.fillStyle); }
  g.fillRect(w * 2.2, -w * 0.45, L, w * 0.9);
  g.fillRect(w * 3.2, -w * 0.8, w * 0.6, w * 1.6); g.fillRect(w * 4.2, -w * 0.8, w * 0.6, w * 1.6);
  g.fillRect(w * 2.2 + L - w * 2.2, w * 0.4, w * 0.8, w * 2.0); g.fillRect(w * 2.2 + L - w * 1.0, w * 0.4, w * 0.8, w * 1.4); g.fillRect(w * 2.2 + L - w * 3.4, w * 0.4, w * 0.6, w * 1.2);
}
export function key(g, x, y, s, rot, o = {}) {
  const L = 260, w = 14, shine = o.shine ?? 1;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#1a1006'; g.save(); g.translate(3, 4); keyShape(g, L, w); g.restore();
  g.fillStyle = linGrad(g, 0, -w * 2.5, 0, w * 2.5, ['#fff0b8', '#e0b458', '#8a5a18', '#c8902a', '#5a3a10']); keyShape(g, L, w);
  // faixa de reflexo que corre pela haste
  const sx = lerp(-40, L + 60, (o.sweep ?? 0.5));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, sx - 60, 0, sx + 60, 0, ['rgba(255,250,220,0)', alpha('#fff8e0', 0.7 * shine), 'rgba(255,250,220,0)']); g.fillRect(w * 2.2, -w * 0.45, L, w * 0.5); g.restore();
  g.restore();
}
// molho de chaves numa argola
export function keyRing(g, x, y, s, t, o = {}) {
  const sw = Math.sin(t * 1.4) * 0.04;
  glow(g, x, y + 80 * s, 520 * s, GOLD, 0.22 * (o.glowA ?? 1));
  g.save(); g.translate(x, y); g.rotate(sw);
  g.strokeStyle = '#c8902a'; g.lineWidth = 9 * s; g.beginPath(); g.arc(0, 0, 46 * s, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = alpha('#fff0c0', 0.6); g.lineWidth = 3 * s; g.beginPath(); g.arc(0, 0, 46 * s, -2.4, -0.9); g.stroke();
  key(g, -20 * s, 40 * s, s * 1.1, 1.75, { sweep: o.sweep, shine: o.shine });
  key(g, 10 * s, 42 * s, s * 0.95, 1.25, { sweep: (o.sweep ?? 0.5) - 0.2, shine: o.shine });
  g.restore();
}
// mão fechada segurando a argola (vista lateral), manga do manto azul vindo da esquerda
export function fist(g, x, y, s, rimC = GOLD) {
  const sh = (c, sleeve) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = sleeve; g.beginPath(); g.moveTo(-90, -70); g.quadraticCurveTo(-400, -90, -900, -40); g.lineTo(-900, 260); g.quadraticCurveTo(-400, 160, -80, 70); g.closePath(); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 105, 82, -0.1, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(70 - i * 8, -46 + i * 32, 42, 22, 0.25, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.ellipse(40, -70, 60, 24, -0.35, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  sh(rimC, rimC); g.save(); g.translate(-4, 6); sh(S().ink, mix(JESUS.mantle, '#000', 0.2)); g.restore();
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(60 - i * 8, -30 + i * 32); g.lineTo(100 - i * 8, -20 + i * 32); g.stroke(); } g.restore();
}

// ---------- portões monumentais do Hades ----------
// o.open 0..1 (as folhas se afastam), o.light 0..1 (luz celestial distante no alto), o.burst 0..1 (luz saindo da fresta)
export function gates(g, t, cam, o = {}) {
  const M = mood('night'), GY = E.H * 0.84, CX = E.W / 2, open = o.open || 0, burst = o.burst || 0, lt = o.light ?? 1;
  backdrop(g, ['#04050a', '#0a0e1a', '#141a2a']);
  layer(g, cam, 0.05, g => { glow(g, CX + (o.lx || 0), E.H * 0.02, 900, '#c8d2f0', 0.22 * lt); glow(g, CX + (o.lx || 0), -60, 260, HOLY, 0.45 * lt); shafts(g, CX + (o.lx || 0), -120, { count: 9, spread: 0.55, color: '#dfe6ff', a: 0.09 * lt, t, len: E.H * 1.5 }); });
  layer(g, cam, 0.15, g => cloudBank(g, t, { y: E.H * 0.12, h: 220, count: 12, color: '#0e1220', seed: 61, drift: 8, a: 0.85 }));
  // rochedos de cada lado
  layer(g, cam, 0.3, g => { g.fillStyle = '#07080e'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(CX + sd * 520, E.H * 1.2); g.lineTo(CX + sd * 560, E.H * 0.3); g.lineTo(CX + sd * 700, E.H * 0.05); g.lineTo(CX + sd * 900, -100); g.lineTo(CX + sd * 1600, -100); g.lineTo(CX + sd * 1600, E.H * 1.2); g.closePath(); g.fill(); } FX.fog(g, E.H * 0.45, 400, M.fog, 0.3); });
  layer(g, cam, 0.55, g => {
    const gw = 640, gh = 820, top = GY - gh;
    // fresta / abertura com luz
    const gap = open * gw * 0.95;
    if (open > 0.001 || burst > 0) {
      g.save(); g.beginPath(); g.rect(CX - gap / 2, top + 40, gap, gh - 40); g.clip();
      backdrop(g, ['#fff6dc', '#ffd890', '#c88a3a'], [CX - gw, top, gw * 2, gh]);
      g.restore();
      glow(g, CX, GY - gh * 0.45, 400 + 1400 * burst, HOLY, 0.35 + 0.5 * burst);
      shafts(g, CX, GY - gh * 0.45, { count: 14, spread: Math.PI * 2, color: GOLD, a: 0.12 * (0.3 + burst), t, len: E.W, seed: 77 });
    }
    // pilares e arco
    for (const sd of [-1, 1]) {
      const px = CX + sd * (gw / 2 + 90);
      g.fillStyle = linGrad(g, px - 110, 0, px + 110, 0, sd < 0 ? ['#1a1a22', '#3a3640', '#121218'] : ['#121218', '#2e2a34', '#1a1a22']);
      g.fillRect(px - 110, top - 160, 220, gh + 200);
      g.fillStyle = '#0c0c12'; g.fillRect(px - 140, top - 200, 280, 60); g.fillRect(px - 140, GY - 40, 280, 60);
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; for (let yy = top - 120; yy < GY; yy += 90) { g.beginPath(); g.moveTo(px - 110, yy); g.lineTo(px + 110, yy); g.stroke(); }
      g.fillStyle = alpha('#c8d2f0', 0.10 * lt); g.fillRect(px + (sd < 0 ? 90 : -110), top - 160, 20, gh + 200);
    }
    g.fillStyle = linGrad(g, 0, top - 260, 0, top, ['#0c0c12', '#24222a']); g.fillRect(CX - gw / 2 - 250, top - 260, gw + 500, 130);
    g.fillStyle = '#0a0a10'; g.fillRect(CX - gw / 2 - 270, top - 140, gw + 540, 30);
    // folhas do portão: madeira escura com faixas de ferro e cravos
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? CX - gw / 2 - gap / 2 : CX + gap / 2, w = gw / 2;
      g.fillStyle = linGrad(g, x0, 0, x0 + w, 0, sd < 0 ? ['#141216', '#221e22'] : ['#221e22', '#141216']); g.fillRect(x0, top, w, gh);
      g.fillStyle = '#0a0a0c'; for (const yy of [0.12, 0.4, 0.68, 0.9]) g.fillRect(x0, top + gh * yy, w, 26);
      for (const yy of [0.12, 0.4, 0.68, 0.9]) for (let k = 0; k < 6; k++) circle(g, x0 + 30 + k * (w - 60) / 5, top + gh * yy + 13, 6, alpha('#8a8aa0', 0.35));
      g.fillStyle = alpha('#c8d2f0', 0.06 * lt); g.fillRect(x0, top, w, 6);
      // borda da folha pega a luz da fresta
      if (open > 0.001) { g.fillStyle = alpha(GOLD, 0.5 + 0.4 * burst); g.fillRect(sd < 0 ? x0 + w - 6 : x0, top, 6, gh); }
    }
    // degraus
    g.fillStyle = '#0c0c12'; g.fillRect(CX - gw, GY, gw * 2, 30); g.fillStyle = '#101018'; g.fillRect(CX - gw * 1.3, GY + 30, gw * 2.6, 40);
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY + 60, 0, E.H + 200, ['#0e1018', '#030306']); g.fillRect(-E.W, GY + 60, E.W * 3, E.H); FX.pool(g, CX, GY + 70, 700, 60, burst > 0 ? GOLD : '#c8d2f0', 0.15 + 0.3 * burst); });
  layer(g, cam, 0.9, g => FX.fog(g, GY - 120, 260, M.fog, 0.4));
  return { GY: GY + 70, CX };
}

// ---------- caverna da mansão dos mortos ----------
// o.depth: quantas camadas de arcos rochosos, o.glow: luz distante (cor), o.warm 0..1 (esperança dourada entra)
export function cavern(g, t, cam, o = {}) {
  const GY = groundY() + (o.gy || 0), warm = o.warm || 0, lc = mix('#6a7aa8', GOLD, warm), lx = E.W * (o.lx ?? 0.5), ly = E.H * (o.ly ?? 0.42);
  backdrop(g, [mix('#05060c', '#1a1208', warm), mix('#0c1020', '#3a2a18', warm), mix('#121828', '#5a4024', warm)]);
  layer(g, cam, 0.06, g => { glow(g, lx, ly, 1200, lc, 0.35 + 0.25 * warm); shafts(g, lx, ly - 500, { count: 7, spread: 0.5, color: lc, a: 0.06 + 0.08 * warm, t, len: E.H * 1.4, seed: 19 }); glow(g, lx, ly, 200, mix('#c8d2f0', HOLY, warm), 0.3 + 0.4 * warm); });
  const r = rng(o.seed || 5);
  // arcos rochosos em profundidade (de trás para a frente)
  const layers = [[0.12, 0.25, '#0e1220'], [0.25, 0.45, '#0b0e18'], [0.45, 0.7, '#080a12'], [0.7, 0.95, '#05060c']];
  for (let li = 0; li < layers.length; li++) {
    const [d, k, col] = layers[li]; const c = mix(col, '#1a1208', warm * 0.6);
    layer(g, cam, d, g => {
      g.fillStyle = c; const span = 900 + li * 420, cy = ly - 120 + li * 30, top = cy - 360 - li * 140;
      g.beginPath(); g.moveTo(-E.W, -E.H); g.lineTo(E.W * 2, -E.H); g.lineTo(E.W * 2, E.H * 2); g.lineTo(lx + span * 0.5, E.H * 2);
      for (let k2 = 0; k2 <= 16; k2++) { const a = k2 / 16, ang = Math.PI * a; const xx = lx + Math.cos(ang) * span * 0.5 * (1 + 0.08 * noise(k2 * 1.3, li + 3)), yy = GY + 40 - Math.sin(ang) * (GY + 40 - top) * (1 + 0.1 * noise(k2 * 2.1, li + 9)); g.lineTo(xx, yy); }
      g.lineTo(lx - span * 0.5, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill();
      // estalactites
      for (let s2 = 0; s2 < 7; s2++) { const xx = lx + (r() - 0.5) * span * 0.8, yy = top + 10 + r() * 60, L = 40 + r() * 120; poly(g, [[xx - 16, yy - 40], [xx + 16, yy - 40], [xx + 2, yy + L]], c); }
      // contorno de luz no arco
      g.strokeStyle = alpha(lc, 0.08 + 0.05 * (3 - li)); g.lineWidth = 3; g.beginPath(); for (let k2 = 0; k2 <= 16; k2++) { const a = k2 / 16, ang = Math.PI * a; const xx = lx + Math.cos(ang) * span * 0.5 * (1 + 0.08 * noise(k2 * 1.3, li + 3)), yy = GY + 40 - Math.sin(ang) * (GY + 40 - top) * (1 + 0.1 * noise(k2 * 2.1, li + 9)); k2 ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
      FX.fog(g, GY - 200 - li * 40, 260, mix('#2a3248', '#6a4a30', warm), 0.22);
    });
  }
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY - 10, 0, E.H + 200, [mix('#141824', '#2a2014', warm), '#030306']); g.beginPath(); g.moveTo(-E.W, GY); for (let x = -E.W; x <= E.W * 2; x += 80) g.lineTo(x, GY + noise(x * 0.004, 3) * 14); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); FX.pool(g, lx, GY + 20, 800, 70, lc, 0.12 + 0.2 * warm); });
  return { GY, lx, ly, lc };
}

// ---------- túmulo escavado na rocha com a pedra redonda ----------
// o.roll 0..1 pedra rola para a direita; o.inner 0..1 luz saindo; o.sky 'storm'|'dawn'|'dusk'
export function tomb(g, t, cam, o = {}) {
  const sky = o.sky || 'storm', GY = groundY(), roll = o.roll || 0, inner = o.inner || 0;
  const { M } = land(g, t, cam, { sky: sky === 'dawn' ? 'golden' : sky, light: o.light ?? 0.4, sunX: o.sunX ?? 0.2, sunY: o.sunY ?? 0.3 });
  const tx = E.W * (o.tx ?? 0.5), ty = GY - 10;
  layer(g, cam, 0.85, g => {
    // rochedo
    g.fillStyle = linGrad(g, tx - 600, 0, tx + 700, 0, ['#16161c', '#3a3640', '#24222a']); g.beginPath();
    g.moveTo(tx - 800, ty + 60); g.quadraticCurveTo(tx - 700, ty - 520, tx - 200, ty - 600); g.quadraticCurveTo(tx + 300, ty - 680, tx + 650, ty - 420); g.quadraticCurveTo(tx + 850, ty - 200, tx + 900, ty + 60); g.closePath(); g.fill();
    g.strokeStyle = alpha(M.rim || GOLD, 0.45); g.lineWidth = 5; g.beginPath(); g.moveTo(tx - 700, ty - 300); g.quadraticCurveTo(tx - 650, ty - 520, tx - 200, ty - 600); g.quadraticCurveTo(tx + 300, ty - 680, tx + 650, ty - 420); g.stroke();
    // entrada
    const ew = 230, eh = 300;
    g.fillStyle = '#020204'; g.beginPath(); g.moveTo(tx - ew / 2, ty); g.lineTo(tx - ew / 2, ty - eh + ew / 2); g.arc(tx, ty - eh + ew / 2, ew / 2, Math.PI, 0); g.lineTo(tx + ew / 2, ty); g.closePath(); g.fill();
    if (inner > 0) { g.save(); g.clip(); backdrop(g, ['#fff6dc', '#ffd890', '#b07a3a'], [tx - ew, ty - eh, ew * 2, eh]); g.restore(); glow(g, tx, ty - eh * 0.45, 300 + 900 * inner, HOLY, 0.5 * inner); shafts(g, tx, ty - eh * 0.4, { count: 12, spread: 1.4, angle: Math.PI * 0.42, color: GOLD, a: 0.16 * inner, t, len: E.H * 1.2, seed: 5 }); }
    // pedra redonda
    const sr = 190, sx = tx + roll * 380, rot = roll * 2.0;
    g.save(); g.translate(sx, ty - sr + 10); g.rotate(rot);
    g.fillStyle = radGrad(g, -sr * 0.3, -sr * 0.3, sr * 0.1, sr * 1.1, ['#6a6470', '#3a3640', '#16161c']); g.beginPath(); g.arc(0, 0, sr, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, sr * 0.72, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(-sr * 0.3, -sr * 0.5); g.lineTo(sr * 0.2, sr * 0.1); g.stroke();
    g.restore();
    if (inner > 0 && roll < 0.05) { // luz vazando pelas frestas
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(HOLY, 0.8 * inner); g.lineWidth = 5; g.beginPath(); g.arc(sx, ty - sr + 10, sr + 3, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); g.restore();
      glow(g, sx, ty - sr, sr * 1.6, GOLD, 0.35 * inner);
    }
    g.strokeStyle = alpha(M.rim || GOLD, 0.35); g.lineWidth = 4; g.beginPath(); g.arc(sx, ty - sr + 10, sr, -Math.PI * 0.9, -Math.PI * 0.4); g.stroke();
  });
  layer(g, cam, 0.95, g => { g.fillStyle = linGrad(g, 0, ty, 0, E.H + 200, ['#0e0c10', '#030304']); g.fillRect(-E.W, ty + 10, E.W * 3, E.H); });
  return { GY: ty + 10, tx, M };
}

// ---------- cruz vazia no alto da colina ----------
export function cross(g, x, y, s, t, o = {}) {
  const rimC = o.rim || '#ffb060';
  const draw = (c) => { g.fillStyle = c; g.fillRect(x - 14 * s, y - 420 * s, 28 * s, 420 * s); g.fillRect(x - 120 * s, y - 330 * s, 240 * s, 24 * s); };
  g.save(); draw(rimC); g.translate(-3, 3); draw(S().ink); g.restore();
  // pano de linho preso à trave, ao vento
  const wv = Math.sin(t * 2.2) * 10 * s;
  g.fillStyle = alpha('#d8c8a8', 0.85); g.beginPath(); g.moveTo(x + 30 * s, y - 318 * s); g.quadraticCurveTo(x + 70 * s + wv, y - 260 * s, x + 60 * s + wv * 1.6, y - 200 * s); g.lineTo(x + 92 * s + wv * 1.8, y - 210 * s); g.quadraticCurveTo(x + 100 * s + wv, y - 270 * s, x + 90 * s, y - 318 * s); g.closePath(); g.fill();
}

// ---------- mesa de madeira com velas (escritório do escriba) ----------
export function candle(g, x, y, t, s = 1, seed = 1) {
  const fl = 0.8 + 0.2 * noise(t * 8, seed);
  g.fillStyle = linGrad(g, x - 12 * s, 0, x + 12 * s, 0, ['#8a7a5a', '#e8dcc0', '#9a8a6a']); g.fillRect(x - 12 * s, y - 90 * s, 24 * s, 90 * s);
  glow(g, x, y - 110 * s, 420 * s * fl, '#ff9a3a', 0.2); glow(g, x, y - 110 * s, 60 * s, '#ffe0a0', 0.8 * fl);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, x, y - 106 * s, 0, 22 * s, ['rgba(255,250,220,.95)', 'rgba(255,170,60,.6)', 'rgba(255,90,20,0)']); g.beginPath(); g.ellipse(x + noise(t * 9, seed + 3) * 2 * s, y - 108 * s, 7 * s, 20 * s * fl, 0, 0, Math.PI * 2); g.fill(); g.restore();
  return fl;
}
export function desk(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), TY = E.H * (o.ty ?? 0.58);
  backdrop(g, [shade(M.dark, -0.55), shade(M.wall, -0.6)]);
  layer(g, cam, 0.4, g => { g.fillStyle = shade(M.wall, -0.6); g.fillRect(-E.W, -E.H, E.W * 3, TY + E.H); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; for (let yy = TY - 700; yy < TY; yy += 80) { g.beginPath(); g.moveTo(-E.W, yy); g.lineTo(E.W * 2, yy); g.stroke(); } });
  layer(g, cam, 0.9, g => {
    g.fillStyle = linGrad(g, 0, TY, 0, E.H + 200, ['#4a3020', '#2a1a10', '#0a0604']); g.fillRect(-E.W, TY, E.W * 3, E.H);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(-E.W, TY + 30 + i * i * 6); g.lineTo(E.W * 2, TY + 30 + i * i * 6 + 8); g.stroke(); }
  });
  return { TY, M };
}
// códice aberto (páginas com linhas ilegíveis). turn 0..1 = uma página virando; hi = linha que brilha (índice), hiA 0..1
export function codex(g, t, cx, cy, w, o = {}) {
  const h = w * 0.66, r = rng(o.seed || 3), fadeA = o.fade ?? 1;
  g.fillStyle = '#1a0e06'; g.fillRect(cx - w / 2 - 20, cy - h / 2 - 14, w + 40, h + 34);
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? cx - w / 2 : cx;
    g.fillStyle = linGrad(g, x0, 0, x0 + w / 2, 0, sd < 0 ? ['#a88654', '#d8bc88', '#b89460'] : ['#b89460', '#d8bc88', '#a88654']);
    g.beginPath(); g.moveTo(x0, cy - h / 2); g.quadraticCurveTo(x0 + w / 4, cy - h / 2 - 16, x0 + w / 2, cy - h / 2); g.lineTo(x0 + w / 2, cy + h / 2); g.quadraticCurveTo(x0 + w / 4, cy + h / 2 - 12, x0, cy + h / 2); g.closePath(); g.fill();
    g.strokeStyle = alpha('#2a1808', 0.55 * fadeA); g.lineWidth = 3; g.lineCap = 'round';
    for (let row = 0; row < 12; row++) { const y = cy - h / 2 + 50 + row * (h - 90) / 11; let x = x0 + 40; const isHi = o.hi === row + (sd > 0 ? 12 : 0);
      if (isHi && (o.hiA || 0) > 0) { glow(g, x0 + w / 4, y, w * 0.3, GOLD, 0.35 * o.hiA); g.strokeStyle = mix('#2a1808', '#ffe2a0', o.hiA); }
      while (x < x0 + w / 2 - 40) { const L = 10 + r() * 36; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) g.lineTo(x + k, y + Math.sin(k * 0.7 + row) * 2.5); g.stroke(); x += L + 8 + r() * 6; }
      if (isHi) g.strokeStyle = alpha('#2a1808', 0.55 * fadeA); }
    // letra capitular vermelha
    if (sd < 0) { g.fillStyle = alpha('#8a1a10', 0.8 * fadeA); g.fillRect(x0 + 40, cy - h / 2 + 34, 34, 40); }
  }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx - 4, cy - h / 2, 8, h);
  // página virando
  const tn = o.turn ?? -1; if (tn > 0.02 && tn < 0.98) { const ang = Math.PI * ease.inOut(tn), pw = Math.cos(ang) * w / 2; g.fillStyle = linGrad(g, cx, 0, cx + pw, 0, ['#8a6a40', '#e8d0a0']); g.beginPath(); g.moveTo(cx, cy - h / 2); g.quadraticCurveTo(cx + pw / 2, cy - h / 2 - 30 * Math.sin(ang), cx + pw, cy - h / 2 - 10 * Math.sin(ang)); g.lineTo(cx + pw, cy + h / 2 - 10 * Math.sin(ang)); g.quadraticCurveTo(cx + pw / 2, cy + h / 2 - 20 * Math.sin(ang), cx, cy + h / 2); g.closePath(); g.fill(); }
  glow(g, cx, cy, w * 0.6, '#ffc878', 0.14);
}

// ---------- escadaria/passagem de pedra que desce ----------
export function descent(g, t, cam, o = {}) {
  const VX = E.W * (o.vx ?? 0.5), VY = E.H * (o.vy ?? 0.62), lt = o.light ?? 1;
  backdrop(g, ['#020206', '#06080e']);
  // fundo: escuridão com névoa fria lá embaixo
  layer(g, cam, 0.2, g => { glow(g, VX, VY, 500, '#3a4a6a', 0.35); FX.fog(g, VY - 120, 260, '#2a3248', 0.5); });
  // paredes e teto em perspectiva (degraus convergindo ao ponto de fuga)
  layer(g, cam, 0.6, g => {
    const N = 26;
    for (let i = N; i >= 0; i--) {
      const k = Math.pow(i / N, 1.6), k2 = Math.pow((i + 1) / N, 1.6);
      const w1 = lerp(60, E.W * 1.5, k), w2 = lerp(60, E.W * 1.5, k2);
      const y1 = lerp(VY, E.H * 1.25, k), y2 = lerp(VY, E.H * 1.25, k2);
      const c = mix('#05060a', '#2a2830', k * 0.9);
      g.fillStyle = c; g.fillRect(VX - w2 / 2, y1, w2, y2 - y1 + 1);
      g.fillStyle = alpha(GOLD, 0.06 * lt * k); g.fillRect(VX - w1 / 2, y1, w1, 3);
    }
    // paredes
    for (const sd of [-1, 1]) { g.fillStyle = linGrad(g, VX, 0, VX + sd * E.W, 0, ['#05060a', '#1a1a22']); g.beginPath(); g.moveTo(VX + sd * 30, VY - 40); g.lineTo(VX + sd * E.W * 1.2, -E.H * 0.6); g.lineTo(VX + sd * E.W * 1.2, E.H * 1.3); g.lineTo(VX + sd * 30, VY); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; for (let j = 1; j < 9; j++) { const k = j / 9; g.beginPath(); g.moveTo(VX + sd * lerp(30, E.W * 1.2, k), lerp(VY - 40, -E.H * 0.6, k)); g.lineTo(VX + sd * lerp(30, E.W * 1.2, k), lerp(VY, E.H * 1.3, k)); g.stroke(); } }
    g.fillStyle = '#030306'; g.beginPath(); g.moveTo(VX - 30, VY - 40); g.lineTo(VX + 30, VY - 40); g.lineTo(VX + E.W * 1.2, -E.H * 0.6); g.lineTo(VX - E.W * 1.2, -E.H * 0.6); g.closePath(); g.fill();
  });
  // luz celestial vindo de cima/trás
  layer(g, cam, 0.9, g => { shafts(g, VX + (o.sx || -200), -200, { count: 8, spread: 0.35, angle: Math.PI * 0.5 + 0.12, color: '#ffe8b8', a: 0.1 * lt, t, len: E.H * 1.6, seed: 13 }); });
  return { VX, VY };
}

// ---------- grades de pedra (prisão dos espíritos) ----------
export function stoneBars(g, x0, x1, top, bot, o = {}) {
  const n = o.n || 9, rimC = o.rim || SOUL;
  g.fillStyle = '#06070c'; g.fillRect(x0 - 40, top - 60, x1 - x0 + 80, 70); g.fillRect(x0 - 40, bot - 10, x1 - x0 + 80, 70);
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); g.fillStyle = linGrad(g, x - 16, 0, x + 16, 0, ['#0a0a10', '#22222c', '#08080c']); g.fillRect(x - 16, top, 32, bot - top); g.fillStyle = alpha(rimC, 0.15 * (o.lit ?? 1)); g.fillRect(x - 16, top, 4, bot - top); }
}
export function shackle(g, x, y, s, rot, col = '#6a6470') {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = 6 * s;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(i * 22 * s, 0, 14 * s, 8 * s, i % 2 ? Math.PI / 2 : 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}

// ---------- multidão de almas na penumbra (fileiras em profundidade) ----------
export function souls(g, t, cam, o = {}) {
  const { x0 = 0, x1 = E.W, y = groundY(), rows = 3, s = 0.6, seed = 9, facing = 0, light = 0, lx = E.W / 2 } = o; const r = rng(seed);
  for (let row = rows - 1; row >= 0; row--) {
    const sc = s * (1 - row * 0.22), yy = y - row * 60 * s, gap = 130 * sc;
    layer(g, cam, 0.7 + (rows - row) * 0.08, g => {
      for (let x = x0 + (row % 2) * gap * 0.5; x < x1; x += gap * (0.8 + r() * 0.5)) {
        const i = Math.floor(r() * 97); const f = facing || (x < lx ? 1 : -1);
        const rimC = mix(SOUL, GOLD, light); const look = light > 0.4 ? (i % 2 ? RP.lookUp : RP.stand) : (i % 4 === 0 ? RP.sitBow : i % 3 === 0 ? RP.grief : RP.bow);
        soul(g, t, { x, y: yy + (r() - 0.5) * 20, s: sc, i, facing: f, pose: look, rim: rimC, a: 0.55 + 0.3 * light + 0.15 * (rows - row) / rows, dir: [x < lx ? 0.6 : -0.6, -1] });
      }
    });
  }
}

// ---------- corte da terra (camadas de rocha) ----------
export function strata(g, t, cam, o = {}) {
  backdrop(g, ['#0a0c14', '#1a1a20']);
  const cols = ['#2a2018', '#22201c', '#1a1816', '#14141a', '#0e0e14', '#08080c', '#050508'];
  layer(g, cam, 0.8, g => {
    // superfície e céu no topo
    g.fillStyle = linGrad(g, 0, -E.H, 0, 0, ['#2a3242', '#0c1020']); g.fillRect(-E.W, -E.H * 2, E.W * 3, E.H * 2);
    let y = 0; for (let i = 0; i < 14; i++) { const h = 180 + (i * 37) % 120; g.fillStyle = cols[Math.min(i, cols.length - 1)]; g.beginPath(); g.moveTo(-E.W, y + noise(0, i) * 20); for (let x = -E.W; x <= E.W * 2; x += 60) g.lineTo(x, y + noise(x * 0.003, i + 2) * 30); g.lineTo(E.W * 2, y + h + 40); g.lineTo(-E.W, y + h + 40); g.closePath(); g.fill(); y += h; }
    // pedras incrustadas
    const r = rng(4); for (let i = 0; i < 140; i++) { const x = -E.W * 0.5 + r() * E.W * 2, yy = 40 + r() * 2400, rr2 = 6 + r() * 26; g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(x, yy, rr2 * 1.4, rr2, r() * 3, 0, Math.PI * 2); g.fill(); }
    // túmulo na superfície (pequeno)
    g.fillStyle = '#0a0a0e'; g.beginPath(); g.moveTo(E.W * 0.38, 0); g.quadraticCurveTo(E.W * 0.5, -150, E.W * 0.62, 0); g.closePath(); g.fill();
  });
}

// ---------- quarto escuro dos discípulos ----------
export function hideout(g, t, cam) {
  const M = mood('night');
  backdrop(g, ['#040508', '#0a0c14']);
  layer(g, cam, 0.4, g => { g.fillStyle = '#0c0e16'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 2.6);
    // janela estreita com luar
    const wx = E.W * 0.78, wy = E.H * 0.22; g.fillStyle = M.sky[2]; g.fillRect(wx, wy, 90, 220); g.fillStyle = '#0c0e16'; g.fillRect(wx + 40, wy, 10, 220); g.fillRect(wx, wy + 100, 90, 10);
    FX.lightCone(g, wx + 45, wy + 110, { angle: Math.PI * 0.72, spread: 0.28, len: 1100, color: '#9fb2e0', a: 0.07 }); });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, groundY(), 0, E.H + 200, ['#12141c', '#040408']); g.fillRect(-E.W, groundY(), E.W * 3, E.H); });
  return { GY: groundY(), M };
}
