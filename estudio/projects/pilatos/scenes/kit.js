// kit.js — "Pilatos": elenco romano, pretório, varanda com multidão, palácio de Herodes, mãos e bacia.
// Formato vertical (1080×1920). Mesmo estilo dore: silhuetas com contorno de luz, sem rostos de desenho.
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, profile, impact, refLabel, torch, shafts, cloudBank, embers, JESUS, PRIEST } from './cast.js';
import { groundY, oilLamp } from './sets/sets.js';

const nz = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export function wt(word, after = 0) { const m = nz(word); const w = E.words.find(w => w.start >= after - 0.05 && nz(w.word).startsWith(m)); return w ? w.start : after; }

// ---------- elenco (sempre as mesmas cores) ----------
export const PILATE = { robe: '#0b0a0c', mantle: '#7a1a14', hood: false, beard: false };          // manto vermelho romano, sem barba
export const HEROD = { robe: '#0b0a0c', mantle: '#4a1a5a', hood: false, beard: true, hair: true }; // púrpura, coroa
export const WIFE = { robe: '#0b0a0c', mantle: '#2a3a5a', hood: true, beard: false };              // véu azul-escuro
export const BARABBAS = { robe: '#0b0a0c', mantle: '#3a2418', hood: false, beard: true, hair: true };
export const SOLDIER = { robe: '#0b0a0c', mantle: '#5a1a12', hood: false, beard: false };
export const SERVANT = { robe: '#0b0a0c', mantle: '#2a2620', hood: false, beard: false };
export const MOB = (i) => ({ robe: '#0b0a0c', mantle: ['#3a2418', '#22262a', '#2c2218', '#2a1e24', '#1e2420'][i % 5], hood: i % 2 === 0, beard: i % 3 !== 2, hair: i % 2 === 1 });
export { JESUS, PRIEST };
export const PURPLE = '#c8a0e8', RED = '#ff6a3a', WARM = '#ffc06a', COLD = '#9fb2e0';

// cabelo curto romano (calota) para quem não tem capuz/cabelo — h = retorno de robed()
export function romanHair(g, h, col = '#0b0a0c') { const [x, y] = h.head, r = h.r; g.fillStyle = col; g.beginPath(); g.arc(x - r * 0.05, y - r * 0.15, r * 1.04, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); }
// elmo romano com crista
export function helmet(g, h, rim = RED) {
  const [x, y] = h.head, r = h.r; const sh = (c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y - r * 0.1, r * 1.15, Math.PI, 0); g.lineTo(x + r * 1.2, y + r * 0.2); g.lineTo(x - r * 1.2, y + r * 0.2); g.closePath(); g.fill(); g.beginPath(); g.ellipse(x, y - r * 1.35, r * 1.1, r * 0.35, 0, 0, Math.PI * 2); g.fill(); };
  sh(rim); g.save(); g.translate(-2, 2); sh(S().ink); g.restore();
  g.fillStyle = alpha('#8a1a10', 0.9); g.beginPath(); g.ellipse(x, y - r * 1.4, r * 1.0, r * 0.26, 0, 0, Math.PI * 2); g.fill();
}
// lança
export function spear(g, x, y, h, rim = RED) { seg(g, [[x, y], [x, y - h]], 4, S().ink); poly(g, [[x - 7, y - h], [x, y - h - 34], [x + 7, y - h]], alpha(rim, 0.8)); }
// coroa (Herodes)
export function crown(g, h, c = '#e8c070') { const [x, y] = h.head, r = h.r; g.save(); g.translate(x, y - r * 0.85); poly(g, [[-r * 0.85, 0], [-r * 0.85, -r * 0.7], [-r * 0.45, -r * 0.3], [0, -r * 0.9], [r * 0.45, -r * 0.3], [r * 0.85, -r * 0.7], [r * 0.85, 0]], c); glow(g, 0, -r * 0.4, r * 1.6, c, 0.25); g.restore(); }
// correntes nos pulsos (arco pendente entre dois pontos)
export function chain(g, a, b, sag, t, col = '#8a7a6a') { g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag + Math.sin(t * 3) * 3, ...b); g.stroke(); g.setLineDash([]); }

// perfil de Pilatos: sem capuz, cabelo curto, manto vermelho preso no ombro por uma fíbula
const FACE = [[0.42, -0.92], [0.66, -0.62], [0.78, -0.28], [0.72, -0.14], [0.8, -0.02], [1.06, 0.2], [1.02, 0.3], [0.82, 0.32], [0.86, 0.42], [0.8, 0.48], [0.84, 0.56], [0.9, 0.78], [0.78, 1.04], [0.56, 1.22], [0.3, 1.24], [0.2, 1.5]];
export function pilateProfile(g, cx, cy, r, o = {}) {
  const ink = S().ink, rimC = o.rim || COLD, mant = o.mantle || PILATE.mantle, tilt = o.tilt || 0;
  const shape = (gg, faceCol, cloakCol) => {
    gg.fillStyle = cloakCol; gg.beginPath(); gg.moveTo(-1.2 * r, 1.25 * r); gg.quadraticCurveTo(-2.8 * r, 1.7 * r, -3.6 * r, 5.2 * r); gg.lineTo(-3.8 * r, 9 * r); gg.lineTo(3.0 * r, 9 * r); gg.lineTo(2.7 * r, 5.2 * r); gg.quadraticCurveTo(2.0 * r, 2.0 * r, 0.5 * r, 1.5 * r); gg.closePath(); gg.fill();
    gg.save(); gg.rotate(tilt);
    gg.fillStyle = faceCol; gg.beginPath(); gg.moveTo(-0.2 * r, -1.0 * r); for (const [x, y] of FACE) gg.lineTo(x * r, y * r);
    gg.lineTo(-0.5 * r, 1.5 * r); gg.quadraticCurveTo(-1.2 * r, 0.6 * r, -1.05 * r, -0.3 * r); gg.quadraticCurveTo(-0.8 * r, -1.1 * r, -0.2 * r, -1.0 * r); gg.closePath(); gg.fill();
    // cabelo curto (calota) e orelha
    gg.beginPath(); gg.moveTo(0.42 * r, -0.92 * r); gg.quadraticCurveTo(0.1 * r, -1.28 * r, -0.55 * r, -1.12 * r); gg.quadraticCurveTo(-1.18 * r, -0.75 * r, -1.08 * r, -0.05 * r); gg.lineTo(-0.85 * r, 0.05 * r); gg.quadraticCurveTo(-0.6 * r, -0.85 * r, 0.42 * r, -0.92 * r); gg.closePath(); gg.fill();
    gg.restore();
  };
  g.save(); g.translate(cx, cy); g.scale(o.facing ?? 1, 1);
  const rw = o.rimW ?? r * 0.035, d = o.dir || [1, -0.3];
  shape(g, rimC, rimC);
  g.save(); g.translate(-d[0] * rw, -d[1] * rw); shape(g, ink, mix(mant, '#000', 0.2)); g.restore();
  // dobras do manto e fíbula dourada
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = r * 0.05; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-1.6 * r + k * 0.9 * r, 1.6 * r); g.quadraticCurveTo(-1.8 * r + k * r, 3 * r, -2.0 * r + k * 1.2 * r, 4.2 * r); g.stroke(); }
  glow(g, -0.6 * r, 1.65 * r, r * 0.4, '#e8c070', 0.35); circle(g, -0.6 * r, 1.65 * r, r * 0.12, '#c8a050');
  g.save(); g.rotate(tilt); const eg = o.eye ?? 0.5; if (eg > 0) { glow(g, 0.6 * r, -0.12 * r, r * 0.09, '#e8eeff', eg * 0.6); circle(g, 0.6 * r, -0.12 * r, r * 0.018, alpha('#ffffff', eg)); } g.restore();
  g.restore();
}

// ---------- cenários ----------
// Pretório: salão romano de pedra, colunas com capitéis, estandartes vermelhos, luz alta de janela.
// o.seat: {x, y} desenha o estrado com a cadeira de juiz; o.warm: 0..1 (tochas) ; o.cold: luz fria da janela
export function praetorium(g, t, cam, o = {}) {
  const GY = groundY() + (o.gy || 0), wall = '#3a2e26', dark = '#120c0a';
  layer(g, cam, 0.1, g => { backdrop(g, ['#0a0808', '#1e1612', '#2e221a']); });
  // janela alta com feixe frio
  layer(g, cam, 0.2, g => {
    const wx = E.W * (o.winX ?? 0.72), wy = E.H * 0.12; g.fillStyle = alpha('#c8d4f0', 0.5); g.fillRect(wx - 70, wy, 140, 260); g.beginPath(); g.arc(wx, wy, 70, Math.PI, 0); g.fill();
    glow(g, wx, wy + 100, 400, '#b8c8f0', 0.25 * (o.cold ?? 1));
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, wx, wy, wx - 380, GY, [alpha('#c8d4f0', 0.16 * (o.cold ?? 1)), alpha('#c8d4f0', 0)]); g.beginPath(); g.moveTo(wx - 70, wy); g.lineTo(wx + 70, wy); g.lineTo(wx - 200, GY + 80); g.lineTo(wx - 620, GY + 80); g.closePath(); g.fill(); g.restore();
  });
  // colunas ao fundo
  layer(g, cam, 0.35, g => { for (let i = -3; i < 7; i++) { const x = E.W * 0.5 + (i - 1.5) * 330 + (o.colOff || 0); g.fillStyle = linGrad(g, x - 46, 0, x + 46, 0, [shade(wall, -0.6), shade(wall, -0.15), shade(wall, -0.55)]); g.fillRect(x - 46, GY - 1250, 92, 1250); g.fillStyle = shade(wall, -0.3); g.fillRect(x - 64, GY - 1270, 128, 36); g.fillRect(x - 60, GY - 30, 120, 30); }
    FX.fog(g, GY - 500, 500, '#3a2a22', 0.3); });
  // estandartes vermelhos (sem letras)
  layer(g, cam, 0.45, g => { for (const bx of o.banners || [0.18, 0.82]) { const x = E.W * bx, y = GY - 1150; g.fillStyle = '#5a120c'; g.beginPath(); g.moveTo(x - 70, y); g.lineTo(x + 70, y); g.lineTo(x + 70, y + 420); g.lineTo(x, y + 470 + Math.sin(t * 1.2 + bx * 9) * 6); g.lineTo(x - 70, y + 420); g.closePath(); g.fill(); g.strokeStyle = alpha('#e8c070', 0.5); g.lineWidth = 3; g.beginPath(); g.arc(x, y + 170, 40, 0, Math.PI * 2); g.stroke(); seg(g, [[x - 90, y], [x + 90, y]], 6, '#2a1a10'); } });
  // estrado e cadeira de juiz
  if (o.seat) layer(g, cam, o.seat.d ?? 0.7, g => {
    const { x, y } = o.seat; g.fillStyle = linGrad(g, 0, y, 0, y + 200, ['#4a3a2e', '#1a1210']); g.fillRect(x - 330, y, 660, 60); g.fillRect(x - 400, y + 60, 800, 60); g.fillRect(x - 470, y + 120, 940, 900);
    g.fillStyle = alpha('#ffe2b0', 0.12); g.fillRect(x - 330, y, 660, 4); g.fillRect(x - 400, y + 60, 800, 4); g.fillRect(x - 470, y + 120, 940, 4);
  });
  // chão de pedra
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#2a201a', '#0a0706']); g.fillRect(-E.W, GY, E.W * 3, E.H); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(E.W / 2 + i * 120, GY); g.lineTo(E.W / 2 + (i - 7) * 420, E.H + 200); g.stroke(); } for (let y = GY + 40, k = 1; y < E.H + 200; y += 30 * k, k *= 1.35) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); } });
  if (o.torches !== false) layer(g, cam, 0.6, g => { for (const tx of o.torchX || [0.08, 0.92]) torch(g, E.W * tx, GY - 620, t, 1.1, tx * 31); });
  return { GY };
}

// Varanda do palácio vista de baixo, multidão em primeiro plano. o.sky: 'dawn' | 'dark'
export function balcony(g, t, cam, o = {}) {
  const PY = E.H * (o.py ?? 0.42), wall = '#3a2e26';
  layer(g, cam, 0.05, g => { backdrop(g, o.sky === 'dark' ? ['#06060a', '#141220', '#2a1a1a'] : ['#141420', '#4a2a2a', '#b8682a', '#f0b060']); glow(g, E.W * 0.7, E.H * 0.12, 700, o.sky === 'dark' ? '#5a4a6a' : '#ffb35a', 0.3); });
  layer(g, cam, 0.1, g => cloudBank(g, t, { y: E.H * 0.06, h: 200, count: 10, color: o.sky === 'dark' ? '#0a0a12' : '#2a1a1e', seed: 21, drift: 10, light: o.sky === 'dark' ? null : '#ffb04a' }));
  // fachada com arcadas e varanda
  layer(g, cam, 0.4, g => {
    g.fillStyle = linGrad(g, 0, E.H * 0.1, 0, E.H, [shade(wall, -0.2), shade(wall, -0.65)]); g.fillRect(-E.W, E.H * 0.16, E.W * 3, E.H);
    for (let i = -2; i < 5; i++) { const ax = E.W * 0.5 + (i - 1) * 380; g.fillStyle = '#0c0908'; g.beginPath(); g.moveTo(ax - 120, PY - 40); g.lineTo(ax - 120, PY - 380); g.arc(ax, PY - 380, 120, Math.PI, 0); g.lineTo(ax + 120, PY - 40); g.closePath(); g.fill(); }
    if (o.figs) o.figs(g, PY);
    // varanda (parapeito) e colunas pequenas
    g.fillStyle = linGrad(g, 0, PY - 40, 0, PY + 70, ['#5a4636', '#24180f']); g.fillRect(-E.W, PY - 40, E.W * 3, 110);
    for (let x = -E.W; x < E.W * 2; x += 60) { g.fillStyle = '#1a120e'; g.fillRect(x, PY - 10, 22, 70); }
    g.fillStyle = alpha('#ffe2b0', 0.18); g.fillRect(-E.W, PY - 40, E.W * 3, 4);
    for (const tx of [0.05, 0.95]) torch(g, E.W * tx, PY - 300, t, 1, tx * 7);
  });
  return { PY };
}
// multidão em primeiro plano (cabeças e ombros), punhos opcionais (fist 0..1), tochas
export function mob(g, t, cam, o = {}) {
  const y0 = E.H * (o.y ?? 0.78), fist = o.fist ?? 0, r = rng(o.seed || 5), rows = o.rows ?? 4, ink = S().ink, rim = o.rim || '#ff9a5a';
  for (let row = 0; row < rows; row++) layer(g, cam, 0.6 + row * 0.13, g => {
    const s = 0.75 + row * 0.35, y = y0 + row * 110 * s, n = 9 - row;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * E.W * 1.2 - E.W * 0.1 + (r() - 0.5) * 60 + Math.sin(t * 2 + i + row) * 4 * fist, bob = Math.sin(t * (3 + fist * 5) + i * 1.7) * (2 + 8 * fist);
      g.fillStyle = alpha(rim, 0.55); g.beginPath(); g.ellipse(x, y + bob, 72 * s, 120 * s, 0, Math.PI, Math.PI * 2); g.fill(); circle(g, x + 2, y - 120 * s + bob, 36 * s, alpha(rim, 0.55));
      g.fillStyle = ink; g.beginPath(); g.ellipse(x + 3, y + 3 + bob, 70 * s, 118 * s, 0, Math.PI, Math.PI * 2); g.fill(); circle(g, x + 5, y - 117 * s + bob, 35 * s, ink);
      g.fillRect(x - 70 * s, y + bob, 140 * s, 300);
      const k = clamp(fist * 1.4 - r() * 0.6); if (k > 0) { const ax = x + (r() > 0.5 ? 40 : -40) * s, top = y - (120 + 160 * k) * s + bob; seg(g, [[ax, y - 60 * s + bob], [ax + 10 * s, top]], 22 * s, ink); circle(g, ax + 10 * s, top - 8 * s, 17 * s, ink); }
      if (o.torches && r() < 0.18) torch(g, x + 50 * s, y - 220 * s, t, 0.8 * s, i + row * 7);
    }
  });
}
// palácio de Herodes: púrpura e ouro, muitas tochas
export function herodHall(g, t, cam, o = {}) {
  const GY = groundY() + (o.gy || 0);
  layer(g, cam, 0.1, g => { backdrop(g, ['#0a060c', '#1e0e22', '#3a1a2e']); glow(g, E.W * 0.5, GY - 600, 900, '#ff9a4a', 0.18); });
  layer(g, cam, 0.35, g => { for (let i = -2; i < 6; i++) { const x = E.W * 0.5 + (i - 1.5) * 300; g.fillStyle = linGrad(g, x - 40, 0, x + 40, 0, ['#140a10', '#4a2a2a', '#140a10']); g.fillRect(x - 40, GY - 1200, 80, 1200); g.fillStyle = '#8a6a30'; g.fillRect(x - 56, GY - 1220, 112, 24); } });
  layer(g, cam, 0.45, g => { for (const bx of [0.2, 0.8]) { const x = E.W * bx; g.fillStyle = '#3a0e3e'; g.beginPath(); g.moveTo(x - 90, GY - 1150); g.lineTo(x + 90, GY - 1150); g.quadraticCurveTo(x + 60 + Math.sin(t + bx) * 6, GY - 600, x + 100, GY - 250); g.lineTo(x - 100, GY - 250); g.quadraticCurveTo(x - 60, GY - 600, x - 90, GY - 1150); g.closePath(); g.fill(); g.strokeStyle = alpha('#e8c070', 0.35); g.lineWidth = 3; g.stroke(); } });
  layer(g, cam, 0.6, g => { for (const tx of [0.06, 0.32, 0.68, 0.94]) torch(g, E.W * tx, GY - 560, t, 1.1, tx * 13); });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#2a1420', '#08040a']); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.pool(g, E.W * 0.5, GY + 60, 600, 80, '#ff9a4a', 0.15); });
  return { GY };
}
// trono com degraus
export function throne(g, x, y, s, rim = '#e8c070') { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#100a0c'; g.fillRect(-170, -30, 340, 40); g.fillRect(-130, -60, 260, 30); g.beginPath(); g.moveTo(-110, -60); g.lineTo(-110, -420); g.quadraticCurveTo(0, -500, 110, -420); g.lineTo(110, -60); g.closePath(); g.fill(); g.strokeStyle = alpha(rim, 0.6); g.lineWidth = 4; g.stroke(); g.restore(); }

// ---------- mãos, jarro, bacia ----------
// mão em silhueta com contorno (palma para baixo). x,y = punho; ang = direção dos dedos; s escala; f espelha
export function hand(g, x, y, ang, s, f, rim, curl = 0) {
  const sh = (c) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s * f); g.fillStyle = c; g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(70, -52, 120, -40); g.lineTo(120, 40); g.quadraticCurveTo(60, 50, 0, 40); g.closePath(); g.fill();
    const fingers = [[-30, 62], [-10, 70], [10, 66], [30, 56]]; for (const [fy, L] of fingers) { const l = L * (1 - curl * 0.5); g.beginPath(); g.ellipse(120 + l / 2, fy, l / 2 + 8, 11, curl * 0.4, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.ellipse(70, -52, 42, 14, -0.6, 0, Math.PI * 2); g.fill(); g.restore(); };
  sh(rim); g.save(); g.translate(-5, 5); sh('#3a2a1e'); g.restore();
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s * f); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, 60, -30, 0, 110, [alpha(rim, 0.22), alpha(rim, 0)]); g.beginPath(); g.ellipse(70, -10, 90, 40, 0, 0, Math.PI * 2); g.fill(); g.restore();
}
// antebraço com manga (de baixo da tela até o punho)
export function forearm(g, x0, y0, x1, y1, w, rim, sleeve) {
  const sh = (c, ww) => { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = ww; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  sh(rim, w + 10); sh('#2e2018', w);
  if (sleeve) { const mx = lerp(x0, x1, 0.25), my = lerp(y0, y1, 0.25); g.strokeStyle = sleeve; g.lineWidth = w * 1.7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(mx, my); g.stroke(); }
}
// bacia de bronze (vista de lado, um pouco de cima)
export function basin(g, x, y, w, o = {}) {
  const h = w * 0.32; g.fillStyle = linGrad(g, x - w, 0, x + w, 0, ['#2a1a0c', '#a8783a', '#e8c080', '#7a5420', '#1a1008']);
  g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.9, y + h * 1.6, x, y + h * 1.7); g.quadraticCurveTo(x + w * 0.9, y + h * 1.6, x + w, y); g.closePath(); g.fill();
  g.fillStyle = radGrad(g, x, y, 0, w, [o.water || '#3a4a5a', '#141a22']); g.beginPath(); g.ellipse(x, y, w * 0.95, h * 0.5, 0, 0, Math.PI * 2); g.fill();
  if (o.t != null) FX.rings(g, x, y, o.t, { count: 3, r0: 10, r1: w * 0.8, color: '#c8d8f0', a: (o.rip ?? 0.3), speed: 1.4 });
  g.strokeStyle = '#f0d090'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, w, h * 0.52, 0, Math.PI * 0.02, Math.PI * 0.98); g.stroke();
}
// fio de água (do jarro às mãos/bacia)
export function water(g, x0, y0, x1, y1, t, w = 18, a = 1) {
  g.save(); g.globalAlpha *= a; const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24; P.push([lerp(x0, x1, Math.sin(u * Math.PI / 2)) + Math.sin(t * 14 + i) * 1.5, lerp(y0, y1, u * u * 0.5 + u * 0.5)]); }
  for (const [ww, c, op] of [[w * 2.6, alpha('#c8d8f0', 0.12), 'lighter'], [w, alpha('#a8c0e0', 0.75), 'source-over'], [w * 0.35, alpha('#ffffff', 0.7), 'lighter']]) { g.globalCompositeOperation = op; g.strokeStyle = c; g.lineWidth = ww; g.lineCap = 'round'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  g.restore();
}
// gotas que caem (de pontos dados), com brilho
export function drops(g, pts, t, y1, o = {}) { const r = rng(o.seed || 3); for (const [x, y] of pts) for (let k = 0; k < (o.n || 2); k++) { const ph = r(), u = ((t * (o.rate || 0.9) + ph) % 1), yy = lerp(y, y1, u * u); g.fillStyle = alpha('#d8e8ff', 0.85 * (1 - u * 0.4)); g.beginPath(); g.ellipse(x + (r() - 0.5) * 10, yy, 5, 9, 0, 0, Math.PI * 2); g.fill(); glow(g, x, yy, 18, '#c8d8f0', 0.3); } }
// jarro de barro (silhueta com borda)
export function pitcher(g, x, y, s, tilt, rim = WARM) {
  const sh = (c) => { g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(-40, -150); g.lineTo(40, -150); g.quadraticCurveTo(30, -110, 70, -60); g.quadraticCurveTo(110, 40, 40, 90); g.lineTo(-40, 90); g.quadraticCurveTo(-110, 40, -70, -60); g.quadraticCurveTo(-30, -110, -40, -150); g.closePath(); g.fill(); g.beginPath(); g.moveTo(40, -150); g.lineTo(80, -170); g.lineTo(50, -135); g.fill(); g.lineWidth = 16; g.strokeStyle = c; g.beginPath(); g.moveTo(-60, -110); g.quadraticCurveTo(-150, -60, -80, 20); g.stroke(); g.restore(); };
  sh(rim); g.save(); g.translate(-3, 3); sh(S().ink); g.restore();
}

// título curto + referência (no topo, formato vertical)
export { impact, refLabel, robed, RP, rpAt, profile, torch, shafts, cloudBank, embers, oilLamp };
