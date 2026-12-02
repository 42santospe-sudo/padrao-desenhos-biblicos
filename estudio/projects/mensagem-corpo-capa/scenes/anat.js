// anat.js — "Deus deixou uma mensagem no seu corpo?": anatomia em holograma de luz (corpo, coluna,
// costelas, coração, cérebro, nervo vago, órgãos, lágrima) + peças bíblicas (túmulo, cruz, tendas, Nova Jerusalém).
// Mesmo estilo dore: fundo azul-escuro, luz dourada; a anatomia brilha em azul-gelo como num documentário.
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, ring, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, profile, impact, refLabel, shafts, cloudBank, embers, JESUS } from './cast.js';

const nz = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export function wt(word, after = 0) { const m = nz(word); const w = E.words.find(w => w.start >= after - 0.05 && nz(w.word).startsWith(m)); return w ? w.start : after; }

export const ICE = '#9fd4ff', ICE2 = '#5a9ad8', GOLD = '#ffd890', WARM = '#ffbe6a', BLOOD = '#c8302a';
export const PERSON = { robe: '#0b0a0c', mantle: '#3a3a4a', hood: true, beard: false };
export const MAN = (i) => ({ robe: '#0b0a0c', mantle: ['#2a2420', '#22262a', '#2c2218', '#1e1e24', '#3a2418', '#2a1e24'][i % 6], hood: i % 3 === 0, beard: true, hair: i % 3 !== 0 });
export const PRAY = { lean: 0.04, drop: 10, hF: [30, -150], hB: [26, -152], k: 0.64, sit: true };
export const OPEN = { lean: -0.04, drop: -6, hF: [70, -170], hB: [-60, -168], k: 1 };

// fundo de documentário: vazio azul-escuro com grade sutil e poeira de luz
export function labVoid(g, t, cam, o = {}) {
  const c = o.color || ICE2;
  layer(g, cam, 0.05, g => { backdrop(g, ['#03060c', '#07101e', '#0a1424']); glow(g, E.W * (o.lx ?? 0.5), E.H * (o.ly ?? 0.45), 1100, c, 0.16 * (o.light ?? 1)); });
  if (o.grid !== false) layer(g, cam, 0.15, g => {
    g.save(); g.strokeStyle = alpha(c, 0.05); g.lineWidth = 1;
    for (let x = -E.W; x < E.W * 2; x += 80) { g.beginPath(); g.moveTo(x, -E.H); g.lineTo(x, E.H * 2); g.stroke(); }
    for (let y = -E.H; y < E.H * 2; y += 80) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); }
    g.restore();
  });
  layer(g, cam, 0.4, g => FX.dust(g, t, { count: 70, color: o.dust || '#cfe6ff', a: 0.3, seed: o.seed || 3 }));
}

// ---------- polilinha suave e desenho parcial ----------
export function smooth(g, pts, close = false) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const L = pts[pts.length - 1]; g.lineTo(L[0], L[1]); if (close) g.closePath();
}
const plen = (p) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
export function partial(pts, k) {
  if (k >= 1) return pts; if (k <= 0) return [pts[0], pts[0]];
  const tot = plen(pts) * k; let acc = 0; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= tot) { const u = (tot - acc) / d; out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); return out; } acc += d; out.push(pts[i]); }
  return out;
}
export function pointAt(pts, k) { const p = partial(pts, clamp(k, 0.001, 1)); return p[p.length - 1]; }
// traço luminoso (núcleo claro + halo)
export function neon(g, pts, w, col, a = 1, core = '#ffffff') {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = alpha(col, 0.18 * a); g.lineWidth = w * 5; smooth(g, pts); g.stroke();
  g.strokeStyle = alpha(col, 0.55 * a); g.lineWidth = w * 2; smooth(g, pts); g.stroke();
  g.strokeStyle = alpha(core, 0.8 * a); g.lineWidth = w * 0.7; smooth(g, pts); g.stroke();
  g.restore();
}

// ---------- corpo humano de frente (unidades u = altura/8; topo da cabeça em y=0) ----------
const BODY_R = [[0.17, 0.95], [0.2, 1.25], [0.55, 1.38], [0.95, 1.5], [1.1, 1.8], [1.12, 2.4], [1.18, 3.0], [1.25, 3.6], [1.32, 4.1], [1.33, 4.45], [1.25, 4.65], [1.12, 4.5], [1.08, 4.1], [1.0, 3.6], [0.92, 3.0], [0.8, 2.45], [0.74, 2.3], [0.7, 2.7], [0.62, 3.2], [0.7, 3.7], [0.78, 4.2], [0.74, 4.9], [0.62, 5.6], [0.56, 6.1], [0.52, 6.8], [0.44, 7.6], [0.52, 7.9], [0.42, 8.0], [0.18, 7.98], [0.17, 7.6], [0.16, 6.8], [0.14, 6.1], [0.12, 5.4], [0.06, 4.6], [0, 4.45]];
export function bodyPts(cx, top, u) {
  const R = BODY_R.map(([x, y]) => [cx + x * u, top + y * u]);
  const L = BODY_R.slice(0, -1).reverse().map(([x, y]) => [cx - x * u, top + y * u]);
  return [...R, ...L];
}
export function bodyGhost(g, cx, top, u, o = {}) {
  const c = o.color || ICE, a = o.a ?? 1;
  g.save(); g.globalAlpha *= a;
  const pts = bodyPts(cx, top, u);
  g.fillStyle = linGrad(g, cx - u, 0, cx + u, 0, [alpha(c, 0.16), alpha(c, 0.05), alpha(c, 0.16)]); smooth(g, pts, true); g.fill();
  g.beginPath(); g.ellipse(cx, top + 0.5 * u, 0.36 * u, 0.48 * u, 0, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'lighter';
  g.shadowColor = alpha(c, 0.9); g.shadowBlur = 24 * E.PX; g.strokeStyle = alpha(c, 0.7); g.lineWidth = 2.2;
  smooth(g, pts, true); g.stroke(); g.beginPath(); g.ellipse(cx, top + 0.5 * u, 0.36 * u, 0.48 * u, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}
// varredura (scanner) que desce pelo corpo; k 0..1
export function scanLine(g, cx, top, u, k, c = ICE) {
  const y = top + k * 8.1 * u; g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, 0, y - 60, 0, y + 4, [alpha(c, 0), alpha(c, 0.25), alpha('#ffffff', 0.7)]); g.fillRect(cx - 1.7 * u, y - 60, 3.4 * u, 64);
  g.restore(); FX.lensStreak(g, cx, y, 3.6 * u, c, 0.6, 2);
}

// coluna em perfil lateral (curva em S): 33 vértebras; lit = quantas acesas (float)
export function spineSide(g, x, top, h, lit = 33, o = {}) {
  const c = o.color || ICE, lc = o.lit || GOLD; const n = 33;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), y = top + k * h;
    const sx = x + Math.sin(k * Math.PI * 2.1 + 0.3) * h * 0.045 + (k > 0.8 ? (k - 0.8) * h * 0.25 : 0);
    const big = i < 7 ? 0.7 + i * 0.03 : i < 19 ? 0.9 + (i - 7) * 0.02 : i < 24 ? 1.25 : i < 29 ? 1.1 - (i - 24) * 0.12 : 0.45 - (i - 29) * 0.07;
    const w = h * 0.045 * big, hh = h / n * 0.62, on = clamp(lit - i);
    const col = mix(c, lc, on);
    g.save(); g.globalCompositeOperation = 'lighter';
    glow(g, sx, y, w * 2.6, col, 0.12 + 0.35 * on);
    g.fillStyle = alpha(col, 0.35 + 0.5 * on); g.beginPath(); g.ellipse(sx, y, w, hh, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = alpha(col, 0.5 + 0.5 * on); g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx - w * 0.6, y); g.lineTo(sx - w * 1.9, y + hh * 0.9); g.stroke();
    g.restore();
  }
}

// caixa torácica de frente: 12 pares; lit 0..12 (float) acende par a par
const RIBW = [0.36, 0.46, 0.55, 0.61, 0.65, 0.68, 0.69, 0.68, 0.66, 0.62, 0.5, 0.4];
export function ribcage(g, cx, top, u, lit = 0, o = {}) {
  const c = o.color || ICE, lc = o.lit || GOLD, t = o.t || 0;
  // coluna atrás
  for (let i = 0; i < 17; i++) { const y = top + (1.6 + i * 0.105) * u; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha(c, 0.25); g.beginPath(); g.ellipse(cx, y, 0.06 * u, 0.04 * u, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  // esterno
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha(c, 0.35); g.beginPath(); g.ellipse(cx, top + 2.15 * u, 0.07 * u, 0.48 * u, 0, 0, Math.PI * 2); g.fill(); g.restore();
  for (let i = 0; i < 12; i++) {
    const y0 = top + (1.66 + i * 0.112) * u, w = RIBW[i] * u, on = clamp(lit - i), col = mix(c, lc, on);
    const float = i >= 10;
    for (const sd of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const q = k / 16; // da coluna, abrindo para fora e descendo para a frente
        const ang = q * Math.PI * (float ? 0.7 : 0.95);
        const x = cx + sd * (0.05 * u + Math.sin(ang) * w * (1 - (float ? 0 : q * q * 0.75)));
        const y = y0 + (1 - Math.cos(ang)) * (0.16 + i * 0.012) * u + q * q * (float ? 0.05 : 0.18 + i * 0.03) * u;
        pts.push([x, y]);
      }
      neon(g, pts, 2.2 + on * 1.6, col, 0.45 + 0.55 * on);
    }
    if (on > 0.05 && on < 1) { glow(g, cx - w, y0 + 0.2 * u, 0.4 * u, lc, 0.3 * (1 - on)); glow(g, cx + w, y0 + 0.2 * u, 0.4 * u, lc, 0.3 * (1 - on)); }
  }
}

// batida dupla (tum-tum) 0..1 ; bpm ~ 66
export function beat(t, bpm = 66, off = 0) { const ph = ((t - off) * bpm / 60) % 1; const b = (x, c, w) => Math.exp(-((x - c) ** 2) / (2 * w * w)); return Math.max(b(ph, 0.04, 0.035), 0.7 * b(ph, 0.2, 0.04)); }
// coração anatômico (vista frontal), s=1 ≈ 300 px de altura
export function heart(g, x, y, s, t, o = {}) {
  const pb = o.pulse ?? beat(t), sc = s * (1 + 0.07 * pb), holo = o.holo || 0;
  g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate(-0.12);
  const red = mix('#7a1a18', ICE2, holo), hi = mix('#e8604a', ICE, holo);
  // vasos (atrás)
  g.lineCap = 'round';
  const vessel = (pts, w, col) => { g.strokeStyle = shade(col, -0.35); g.lineWidth = w + 6; smooth(g, pts); g.stroke(); g.strokeStyle = col; g.lineWidth = w; smooth(g, pts); g.stroke(); g.strokeStyle = alpha('#ffffff', 0.15); g.lineWidth = w * 0.25; smooth(g, pts); g.stroke(); };
  vessel([[-62, -40], [-64, -120], [-62, -190]], 34, mix('#3a4a8a', ICE2, holo));           // veia cava
  vessel([[4, -50], [0, -130], [30, -175], [80, -160], [96, -110], [96, -40]], 40, mix('#b0302a', ICE, holo)); // aorta
  for (const bx of [10, 34, 58]) vessel([[bx + 8, -165], [bx + 4, -215]], 12, mix('#b0302a', ICE, holo));
  vessel([[30, -40], [10, -100], [-40, -120], [-90, -110]], 30, mix('#4a5aa0', ICE2, holo)); // tronco pulmonar
  // átrios
  g.fillStyle = shade(red, 0.1); g.beginPath(); g.ellipse(-58, -50, 48, 38, -0.3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(62, -58, 40, 32, 0.3, 0, Math.PI * 2); g.fill();
  // ventrículos
  g.fillStyle = radGrad(g, -20, -10, 10, 180, [hi, red, shade(red, -0.5)]);
  g.beginPath(); g.moveTo(-90, -30); g.bezierCurveTo(-130, 50, -40, 130, 30, 165); g.bezierCurveTo(80, 120, 125, 30, 98, -42); g.bezierCurveTo(70, -85, -50, -85, -90, -30); g.closePath(); g.fill();
  // sulco + coronárias
  g.strokeStyle = alpha(mix('#ffcf9a', '#ffffff', holo), 0.55); g.lineWidth = 4;
  smooth(g, [[20, -60], [10, 0], [18, 70], [30, 150]]); g.stroke();
  g.lineWidth = 2.5; smooth(g, [[10, 0], [-30, 30], [-60, 40]]); g.stroke(); smooth(g, [[18, 70], [50, 80], [80, 60]]); g.stroke();
  // brilho na contração
  g.restore();
  glow(g, x, y + 20 * s, 380 * s, holo ? ICE : '#ff4a2a', 0.12 + 0.28 * pb);
}

// cérebro de perfil (frente para +x); R ≈ meio-comprimento; sparks 0..1
export function brain(g, x, y, R, t, o = {}) {
  const c = o.color || '#b8c8ff', sp = o.sparks ?? 1, r = rng(o.seed || 12);
  const shape = (gg) => { gg.beginPath(); for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, sy = Math.sin(a) > 0 ? 0.62 : 0.92; const bump = 1 + 0.04 * Math.sin(a * 7) + (Math.sin(a) > 0 && Math.cos(a) > 0.2 ? 0.08 : 0); gg.lineTo(x + Math.cos(a) * R * 1.2 * bump, y + Math.sin(a) * R * sy * bump); } gg.closePath(); };
  g.save();
  // tronco + cerebelo
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = alpha(c, 0.16); g.beginPath(); g.moveTo(x - R * 0.35, y + R * 0.4); g.quadraticCurveTo(x - R * 0.28, y + R * 1.0, x - R * 0.36, y + R * 1.35); g.lineTo(x - R * 0.12, y + R * 1.35); g.quadraticCurveTo(x - R * 0.1, y + R * 0.9, x - R * 0.05, y + R * 0.45); g.closePath(); g.fill();
  g.fillStyle = alpha(c, 0.22); g.beginPath(); g.ellipse(x - R * 0.72, y + R * 0.6, R * 0.42, R * 0.26, 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = alpha(c, 0.4); g.lineWidth = 1.4; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x - R * 0.72, y + R * 0.6, R * (0.38 - k * 0.05), R * (0.22 - k * 0.03), 0.2, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
  // hemisfério
  g.fillStyle = radGrad(g, x + R * 0.2, y - R * 0.2, R * 0.1, R * 1.3, [alpha(c, 0.32), alpha(c, 0.14), alpha(c, 0.06)]); shape(g); g.fill();
  g.shadowColor = alpha(c, 0.9); g.shadowBlur = 20 * E.PX; g.strokeStyle = alpha(c, 0.8); g.lineWidth = 2.5; shape(g); g.stroke(); g.shadowBlur = 0;
  // giros (sulcos)
  shape(g); g.clip();
  g.strokeStyle = alpha(c, 0.42); g.lineWidth = 2;
  for (let k = 0; k < 46; k++) { let px = x + (r() - 0.5) * R * 2.3, py = y + (r() - 0.6) * R * 1.5, a = r() * Math.PI * 2; g.beginPath(); g.moveTo(px, py); for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 2.2; px += Math.cos(a) * R * 0.07; py += Math.sin(a) * R * 0.07; g.lineTo(px, py); } g.stroke(); }
  g.restore();
  // sinapses: pontos que piscam e impulsos entre eles
  if (sp > 0) {
    const N = 46, P = []; const r2 = rng(77);
    for (let i = 0; i < N; i++) { const a = r2() * Math.PI * 2, d = Math.sqrt(r2()); P.push([x + Math.cos(a) * d * R * 1.05, y + Math.sin(a) * d * R * 0.6 - R * 0.05, r2()]); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) { const j = (i * 7 + 3) % N; const [ax, ay] = P[i], [bx, by] = P[j]; if (Math.hypot(ax - bx, ay - by) > R * 0.9) continue; g.strokeStyle = alpha('#d8e4ff', 0.12 * sp); g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); const q = (t * (0.8 + P[i][2]) + P[i][2]) % 1; circle(g, lerp(ax, bx, q), lerp(ay, by, q), 2.5, alpha('#ffffff', 0.8 * sp)); glow(g, lerp(ax, bx, q), lerp(ay, by, q), 16, GOLD, 0.5 * sp); }
    for (const [px, py, ph] of P) { const f = Math.max(0, Math.sin(t * (3 + ph * 4) + ph * 20)) ** 6; glow(g, px, py, 40 * f + 6, f > 0.5 ? GOLD : c, (0.3 + 0.7 * f) * sp); }
    g.restore();
  }
}

// órgãos internos (holograma) no corpo de frente
export function organs(g, cx, top, u, o = {}) {
  const c = o.color || ICE, a = o.a ?? 1, hl = o.hl || {};
  const blob = (x, y, rx, ry, rot, key) => { const h = hl[key] || 0, col = mix(c, GOLD, h); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha(col, (0.08 + 0.25 * h) * a); g.strokeStyle = alpha(col, (0.35 + 0.5 * h) * a); g.lineWidth = 1.6 + h * 2; g.beginPath(); g.ellipse(cx + x * u, top + y * u, rx * u, ry * u, rot, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); if (h > 0) glow(g, cx + x * u, top + y * u, Math.max(rx, ry) * u * 2, GOLD, 0.25 * h); };
  blob(-0.36, 2.25, 0.27, 0.55, 0.08, 'lungL'); blob(0.36, 2.25, 0.27, 0.55, -0.08, 'lungR');
  blob(-0.28, 2.95, 0.34, 0.18, -0.2, 'liver'); blob(0.3, 3.0, 0.22, 0.14, 0.4, 'stomach');
  // intestinos: serpentina
  const h = hl.gut || 0, col = mix(c, GOLD, h); const pts = []; for (let i = 0; i <= 60; i++) { const q = i / 60; pts.push([cx + Math.sin(q * Math.PI * 9) * 0.32 * u * (1 - Math.abs(q - 0.5)), top + (3.3 + q * 0.75) * u]); }
  neon(g, pts, 1.6 + h * 1.5, col, (0.35 + 0.6 * h) * a);
  if (h > 0) glow(g, cx, top + 3.65 * u, 0.7 * u, GOLD, 0.25 * h);
}
// caminhos do nervo vago (dos dois lados), do tronco cerebral aos órgãos
export function vagusPaths(cx, top, u) {
  const P = (arr) => arr.map(([x, y]) => [cx + x * u, top + y * u]);
  return {
    left: P([[-0.04, 0.88], [-0.1, 1.1], [-0.12, 1.45], [-0.14, 1.8], [-0.2, 2.05], [-0.3, 2.2], [-0.16, 2.5], [-0.1, 2.8], [-0.22, 2.95], [-0.08, 3.25], [0, 3.55]]),
    right: P([[0.04, 0.88], [0.1, 1.1], [0.12, 1.45], [0.13, 1.85], [0.12, 2.15], [0.24, 2.3], [0.14, 2.55], [0.2, 2.8], [0.3, 3.0], [0.12, 3.3], [0.04, 3.6]]),
    lungL: P([[-0.14, 1.85], [-0.36, 2.0], [-0.44, 2.3]]), lungR: P([[0.13, 1.9], [0.36, 2.05], [0.44, 2.3]]),
    heart: P([[0.12, 2.1], [0.16, 2.3], [0.1, 2.42]]),
  };
}
// sistema nervoso: medula + nervos periféricos (finos) ; k 0..1 = revelação
export function nerves(g, cx, top, u, k = 1, o = {}) {
  const c = o.color || ICE, r = rng(5);
  neon(g, partial([[cx, top + 0.9 * u], [cx, top + 2.5 * u], [cx, top + 4.3 * u]], k), 1.8, c, 0.6);
  const branches = [];
  for (const sd of [-1, 1]) {
    branches.push([[0, 1.5], [0.6, 1.55], [0.95, 1.85], [1.05, 2.6], [1.15, 3.3], [1.25, 4.0], [1.28, 4.5]]);
    branches.push([[0, 4.2], [0.25, 4.6], [0.45, 5.4], [0.42, 6.3], [0.36, 7.2], [0.32, 7.9]]);
    for (let i = 0; i < 10; i++) { const y = 1.9 + i * 0.22; branches.push([[0, y], [0.35, y + 0.08], [0.62 - Math.abs(i - 4) * 0.02, y + 0.2]]); }
    branches.forEach(b => b.side = b.side ?? sd);
  }
  for (const b of branches) { const pts = b.map(([x, y]) => [cx + b.side * x * u, top + y * u]); neon(g, partial(pts, clamp(k * 1.4 - 0.2)), 0.9, c, 0.3); }
}

// ---------- lágrima ----------
export function tearDrop(g, x, y, r, o = {}) {
  const a = o.a ?? 1, st = o.stretch ?? 1;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1, st);
  g.beginPath(); g.moveTo(0, -r * 2.1); g.bezierCurveTo(r * 0.5, -r * 1.2, r, -r * 0.4, r, r * 0.15); g.arc(0, r * 0.15, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.4, -r * 0.5, -r * 1.2, 0, -r * 2.1); g.closePath();
  g.fillStyle = radGrad(g, -r * 0.3, 0, r * 0.1, r * 1.4, ['rgba(255,250,240,.55)', 'rgba(170,200,240,.22)', 'rgba(60,90,140,.5)']); g.fill();
  g.strokeStyle = 'rgba(235,245,255,.75)'; g.lineWidth = Math.max(1, r * 0.06); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * 0.38, -r * 0.2, r * 0.16, r * 0.32, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = alpha(o.warm || WARM, 0.55); g.beginPath(); g.ellipse(r * 0.3, r * 0.55, r * 0.35, r * 0.18, 0, 0, Math.PI * 2); g.fill();
  g.restore(); glow(g, x, y, r * 3, '#dfeaff', 0.25 * a);
}

// ---------- peças bíblicas ----------
// túmulo escavado na rocha; open 0..1 = pedra rolada; light 0..1
export function tomb(g, x, y, s, t, o = {}) {
  const open = o.open ?? 1, L = o.light ?? 1, M = mood('dusk');
  g.save(); g.translate(x, y); g.scale(s, s);
  // rocha
  g.fillStyle = linGrad(g, 0, -520, 0, 0, ['#2a2420', '#14100e']); g.beginPath(); g.moveTo(-760, 0); g.bezierCurveTo(-720, -380, -420, -560, -40, -540); g.bezierCurveTo(360, -560, 640, -420, 720, 0); g.closePath(); g.fill();
  g.strokeStyle = alpha(M.rim, 0.35); g.lineWidth = 4; g.beginPath(); g.moveTo(-760, 0); g.bezierCurveTo(-720, -380, -420, -560, -40, -540); g.bezierCurveTo(360, -560, 640, -420, 720, 0); g.stroke();
  // entrada + luz
  g.fillStyle = '#050304'; g.beginPath(); g.moveTo(-110, 0); g.lineTo(-110, -200); g.arc(0, -200, 110, Math.PI, 0); g.lineTo(110, 0); g.closePath(); g.fill();
  if (L > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, 0, -150, 10, 260, [alpha('#fffaf0', 0.95 * L), alpha('#ffe2a8', 0.6 * L), alpha('#ffb860', 0)]); g.beginPath(); g.moveTo(-110, 0); g.lineTo(-110, -200); g.arc(0, -200, 110, Math.PI, 0); g.lineTo(110, 0); g.closePath(); g.fill(); g.restore();
    glow(g, 0, -150, 700, '#ffe2a8', 0.35 * L); shafts(g, 0, -150, { count: 10, spread: 1.6, angle: Math.PI / 2, color: '#ffe8b8', a: 0.12 * L, t, len: 1200 }); }
  // pedra redonda
  const sx = lerp(0, 290, ease.inOut(open)), rot = open * 2.2;
  g.save(); g.translate(sx, -150); g.rotate(rot); g.fillStyle = radGrad(g, -40, -40, 10, 180, ['#4a4038', '#2a2420', '#120e0c']); g.beginPath(); g.arc(0, 0, 160, 0, Math.PI * 2); g.fill();
  g.strokeStyle = alpha('#000', 0.4); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 120, 0.4, 2.2); g.stroke(); g.restore();
  g.strokeStyle = alpha('#ffe2a8', 0.5 * L); g.lineWidth = 3; g.beginPath(); g.arc(sx, -150, 160, -2.3, -0.6); g.stroke();
  g.restore();
}
// cruz de madeira em silhueta
export function cross(g, x, y, h, rim = GOLD) {
  const w = h * 0.07, arm = h * 0.62, ay = y - h * 0.72;
  for (const [c, d] of [[rim, 0], ['#0a0806', 3]]) { g.fillStyle = c; g.fillRect(x - w / 2 + d * 0.3, y - h + d, w - d * 0.6, h); g.fillRect(x - arm / 2 + d * 0.3, ay - w / 2 + d, arm - d * 0.6, w - d * 0.6); }
}
// tenda do deserto com fogueira
export function tent(g, x, y, s, t, seed = 1, col = '#2a2018') {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col; g.beginPath(); g.moveTo(-120, 0); g.lineTo(-90, -110); g.lineTo(0, -140); g.lineTo(90, -110); g.lineTo(120, 0); g.closePath(); g.fill();
  g.strokeStyle = alpha(WARM, 0.35); g.lineWidth = 3; g.beginPath(); g.moveTo(-120, 0); g.lineTo(-90, -110); g.lineTo(0, -140); g.lineTo(90, -110); g.lineTo(120, 0); g.stroke();
  g.fillStyle = '#0a0606'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(0, -80); g.lineTo(26, 0); g.closePath(); g.fill();
  const fl = 0.8 + 0.2 * noise(t * 8, seed);
  glow(g, 0, -14, 140 * fl, '#ff9a3a', 0.35); g.fillStyle = 'rgba(255,220,150,.9)'; g.beginPath(); g.ellipse(0, -10, 10, 18 * fl, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}
// muralha da Nova Jerusalém com 12 portas de pérola (3 por lado; vemos uma fachada com 12 em perspectiva)
export function newJerusalem(g, t, cam, o = {}) {
  const k = o.glow ?? 1, GY = E.H * 0.76;
  layer(g, cam, 0.05, g => { backdrop(g, ['#2a2016', '#8a6a3a', '#f2d498', '#fff4d8']); glow(g, E.W / 2, E.H * 0.42, 1100, '#fff0c8', 0.5); });
  layer(g, cam, 0.12, g => { shafts(g, E.W / 2, E.H * 0.3, { count: 16, spread: Math.PI * 1.2, color: '#fff4d8', a: 0.07, t, len: E.H * 1.4 }); cloudBank(g, t, { y: E.H * 0.18, h: 200, count: 10, color: '#fff0c8', a: 0.35, seed: 3, drift: 6 }); });
  layer(g, cam, 0.5, g => {
    const x0 = E.W * 0.02, x1 = E.W * 0.98, top = GY - 300;
    g.fillStyle = linGrad(g, 0, top, 0, GY, ['#d8b878', '#8a6a3a']); g.fillRect(x0, top, x1 - x0, 300);
    for (let i = 0; i <= 40; i++) g.fillRect(x0 + i * (x1 - x0) / 40 - 10, top - 26, 22, 28);
    for (let i = 0; i < 12; i++) {
      const gx = lerp(x0 + 70, x1 - 70, i / 11), on = clamp((o.lit ?? 12) - i);
      const col = mix('#3a2a18', '#fffaf0', on);
      g.fillStyle = col; g.beginPath(); g.moveTo(gx - 34, GY); g.lineTo(gx - 34, GY - 120); g.arc(gx, GY - 120, 34, Math.PI, 0); g.lineTo(gx + 34, GY); g.closePath(); g.fill();
      if (on > 0) { glow(g, gx, GY - 90, 160, '#fff4d8', 0.45 * on * k); }
    }
  });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#a88048', '#3a2a18']); g.fillRect(-E.W, GY, E.W * 3, E.H); cloudBank(g, t, { y: E.H * 0.95, h: 160, count: 12, color: '#f2d8a0', a: 0.7, seed: 17, drift: 10 }); });
}
// colina ao amanhecer com sol (fechamento)
export function dawnHill(g, t, cam, o = {}) {
  const G = mood('golden'), L = o.light ?? 1, GY = E.H * (o.gy ?? 0.74), sx = E.W * (o.sunX ?? 0.5), sy = E.H * (o.sunY ?? 0.5);
  layer(g, cam, 0.04, g => { backdrop(g, ['#1a2236', '#5a4a52', '#d8925a', '#ffd898']); glow(g, sx, sy, 1200, '#ffd890', 0.4 * L); glow(g, sx, sy, 180, '#fffaf0', 0.8 * L); circle(g, sx, sy, 64, alpha('#fff8e8', 0.9 * L)); });
  layer(g, cam, 0.1, g => { cloudBank(g, t, { y: E.H * 0.24, h: 220, count: 14, color: '#3a3040', light: '#ffd890', seed: 41, drift: 10, a: 0.8 }); shafts(g, sx, sy, { count: 14, spread: Math.PI * 1.6, color: '#ffe8b8', a: 0.07 * L, t, len: E.H * 1.5, angle: Math.PI / 2 }); });
  layer(g, cam, 0.25, g => FX.hills(g, { y: GY - 90, amp: 70, color: '#3a2e30', seed: 3, freq: 0.003 }));
  layer(g, cam, 0.45, g => { FX.hills(g, { y: GY - 20, amp: 50, color: '#241c1e', seed: 7, freq: 0.004 }); FX.fog(g, GY - 120, 180, '#e8a868', 0.28); });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#16100e', '#050304']); g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, GY + 120); g.quadraticCurveTo(E.W * 0.5, GY - 70, E.W * 2, GY + 120); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); g.strokeStyle = alpha('#ffd890', 0.4); g.lineWidth = 3; g.beginPath(); g.moveTo(-E.W, GY + 120); g.quadraticCurveTo(E.W * 0.5, GY - 70, E.W * 2, GY + 120); g.stroke(); });
  return { GY: GY + 30, sx, sy };
}
// número dourado flutuante
export function bigNum(g, str, x, y, size, a = 1, o = {}) {
  g.save(); g.globalAlpha *= a; g.font = `900 ${size}px "Digits", "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = alpha(o.glow || '#ffb35a', 0.9); g.shadowBlur = size * 0.35 * E.PX; g.fillStyle = o.color || S().ui.gold; g.fillText(str, x, y); g.shadowBlur = 0; g.restore();
}
export { robed, RP, rpAt, profile, impact, refLabel, shafts, cloudBank, embers, JESUS };
