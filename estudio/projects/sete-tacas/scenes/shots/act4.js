// act4.js — 7ª taça: "Está feito!", relâmpagos, terremoto, granizo, a pergunta final (1:49–2:27)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land, groundY } from '../sets/sets.js';
import { wt, MAN, angel, bowl, sky, sea, heaven, throne, city, bolt, crown, bowlTitle, impact, refLabel, robed, RP, rpAt, shafts, cloudBank, embers } from '../kit.js';

const HOLD = { lean: 0.0, drop: 2, hF: [84, -192], hB: [-14, -110], k: 1 };
const LIGHT = '#fff0c0';
const shk = (g, t, amp, f = 9) => { const [sx, sy] = shake(t, amp, f); g.translate(sx, sy); };

// ===== s36 — chega a sétima taça =====
registerShot('s36', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.12, ease.inOut(t / d)), x: lerp(-10, 40, t / d) };
  sky(g, t, cam, { red: 0.15, light: 0.9, lx: 0.4, ly: 0.15, low: false });
  layer(g, cam, 1, g => {
    const h = angel(g, t, { x: E.W * 0.36, y: E.H * 1.1, s: 2.5, facing: 1, pose: HOLD, rim: '#fff2c8', seed: 36 });
    const pulse = 1 + 0.15 * Math.sin(t * 6);
    glow(g, h[0] + 40, h[1] - 10, 600 * pulse, '#fff0c0', 0.3); bowl(g, h[0] + 40, h[1] - 10, 104, { tilt: 0.05, fill: LIGHT, t, glowA: 2 });
  });
  layer(g, cam, 1.15, g => cloudBank(g, t, { y: E.H * 1.04, h: 80, count: 12, color: '#16121c', seed: 95, drift: 8, a: 0.95, light: '#ffd890' }));
  FX.dust(g, t, { count: 50, color: '#fff0d0', a: 0.35 });
  bowlTitle(g, T, 7, wt('sétima', info.shot.start) - 0.1, 'APOCALIPSE 16:17');
} });

// ===== s37 — derramada no ar: o céu ondula =====
registerShot('s37', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.05, ease.out(t / d)) };
  const k = ease.out(prog(t, 0.2, d));
  g.save(); shk(g, t, 4 + 10 * k);
  sky(g, t, cam, { red: 0.2, light: 0.6 + k, lx: 0.5, ly: 0.35, low: true });
  const cx = E.W * 0.5, cy = E.H * 0.35;
  layer(g, cam, 0.5, g => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const u = clamp(k * 1.3 - i * 0.15); if (u <= 0) continue; g.strokeStyle = alpha('#fff0c0', 0.5 * (1 - u)); g.lineWidth = 30 * (1 - u) + 2; g.beginPath(); g.ellipse(cx, cy, u * E.W * 0.9, u * E.H * 0.45, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); glow(g, cx, cy, 500 + 600 * k, '#fff0c0', 0.4 * (1 - k * 0.5)); });
  layer(g, cam, 1, g => { bowl(g, cx, cy - 60 - t * 20, 90, { tilt: lerp(0.3, 2.6, ease.inOut(prog(t, 0, 0.5))), fill: LIGHT, level: 1 - k, t }); });
  g.restore();
} });

// ===== s38 — uma voz poderosa, vinda do trono =====
registerShot('s38', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(40, -20, ease.inOut(t / d)) };
  heaven(g, t, cam, { bright: 0.9, throne: ease.out(prog(t, 0, 1.2)) });
  layer(g, cam, 0.3, g => FX.rings(g, E.W / 2, E.H * 0.6 - 300, t, { count: 3, r0: 200, r1: 900, color: '#fff4d8', a: 0.3, speed: 0.7, w: 4 }));
  refLabel(g, T, { str: 'APOCALIPSE 16:17', at: info.shot.start + 0.3, dur: 2.8 });
} });

// ===== s39 — "ESTÁ FEITO!" =====
registerShot('s39', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.16, 1.02, ease.out(t / d)) };
  g.save(); shk(g, t, t < 0.6 ? 16 * (1 - t / 0.6) : 2);
  heaven(g, t, cam, { bright: 1.2, throne: 1 });
  layer(g, cam, 0.3, g => { const u = ease.out(prog(t, 0, 1.2)); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha('#ffffff', 0.7 * (1 - u)); g.lineWidth = 40 * (1 - u) + 2; g.beginPath(); g.arc(E.W / 2, E.H * 0.6 - 300, u * E.W, 0, Math.PI * 2); g.stroke(); g.restore(); });
  veil(g, '#ffffff', 0.7 * (1 - ease.out(prog(t, 0, 0.5))), 'lighter');
  impact(g, T, { str: 'ESTÁ FEITO!', at: info.shot.start + 0.02, dur: 1.15, y: E.H * 0.8, size: 150, color: '#2a1808', glowC: '#fff4d8', shade: 0 });
  g.restore();
} });

// ===== s40 — relâmpagos e trovões =====
registerShot('s40', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(-20, 20, t / d) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.2, city: true });
  bolt(g, t, 0.02, { seed: 3, x1: E.W * 0.3, x2: E.W * 0.35, y2: GY - 40, w: 4 });
  bolt(g, t, 0.55, { seed: 8, x1: E.W * 0.75, x2: E.W * 0.68, y2: GY - 60, w: 3.5 });
  bolt(g, t, 1.1, { seed: 15, x1: E.W * 0.52, x2: E.W * 0.5, y2: GY - 30, w: 5 });
  FX.rain(g, t, { count: 220, a: 0.18, color: '#aab4d0', angle: 0.2 });
} });

// ===== s41 — terremoto: o chão racha =====
function cracks(g, cx, cy, k, seed = 2) {
  const r = rng(seed); g.save(); g.strokeStyle = '#000'; g.lineCap = 'round';
  for (let j = 0; j < 7; j++) { let x = cx, y = cy, a = (j / 7) * Math.PI * 2 + r() * 0.4; const L = (300 + r() * 600) * k; let done = 0; g.lineWidth = 10 * k + 2; g.beginPath(); g.moveTo(x, y);
    while (done < L) { const st = 40 + r() * 50; a += (r() - 0.5) * 0.8; x += Math.cos(a) * st; y += Math.sin(a) * st * 0.35; done += st; g.lineTo(x, y); }
    g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha('#ff5a1a', 0.35 * k); g.lineWidth = 3; g.stroke(); g.restore(); }
  g.restore();
}
registerShot('s41', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(-20, 20, t / d) };
  g.save(); shk(g, t, 14 + 6 * Math.sin(t * 3), 12);
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.15, gy: -120 });
  layer(g, cam, 0.85, g => { cracks(g, E.W * 0.5, GY + 200, ease.out(prog(t, 0.05, 1.8))); FX.dust(g, t, { count: 80, color: '#a89480', a: 0.35, speed: 50, area: [0, GY - 100, E.W, E.H - GY + 200] }); });
  bolt(g, t, 1.6, { seed: 21, x1: E.W * 0.8, x2: E.W * 0.75, y2: GY - 160, w: 3 });
  g.restore();
} });

// ===== s42 — a grande cidade se divide =====
registerShot('s42', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.05, ease.inOut(t / d)), x: lerp(-30, 30, t / d) };
  g.save(); shk(g, t, 10, 12);
  const sp = ease.inOut(prog(t, 0.1, d));
  const { GY } = city(g, t, cam, { split: sp, redSky: true, noMoon: true, lights: 0.6 });
  layer(g, cam, 0.7, g => { for (const x of [E.W * 0.33 - 40 * sp, E.W * 0.66 + 40 * sp]) { glow(g, x, GY - 100, 300, '#ff5a1a', 0.3 * sp); g.fillStyle = '#000'; g.fillRect(x - 12 * sp, GY - 700, 24 * sp, 900); } FX.dust(g, t, { count: 60, color: '#c8a080', a: 0.3, speed: 40 }); });
  g.restore();
} });
// ===== s43 — cidades desmoronam =====
registerShot('s43', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.04, 1.0, ease.out(t / d)) };
  g.save(); shk(g, t, 9, 12);
  const { GY } = city(g, t, cam, { split: 1, redSky: true, noMoon: true, lights: 0.3 });
  layer(g, cam, 0.75, g => {
    const r = rng(43); for (let i = 0; i < 30; i++) { const x = r() * E.W, y0 = GY - 500 + r() * 300, t0 = r() * 0.8, lt = Math.max(0, t - t0), y = y0 + 500 * lt * lt, s = 18 + r() * 40; if (y > GY + 60) continue; g.save(); g.translate(x, y); g.rotate(lt * (r() - 0.5) * 4); g.fillStyle = '#1a1416'; g.fillRect(-s / 2, -s / 2, s, s * 0.7); g.restore(); }
    for (let i = 0; i < 8; i++) { const x = E.W * (0.08 + i * 0.12), rr = 120 + t * 160; g.fillStyle = radGrad(g, x, GY - 40, 0, rr, [alpha('#6a5048', 0.55), alpha('#6a5048', 0)]); g.beginPath(); g.arc(x, GY - 40, rr, 0, Math.PI * 2); g.fill(); }
  });
  g.restore();
} });
// ===== s44 — ilhas desaparecem =====
registerShot('s44', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(-20, 20, t / d) };
  sky(g, t, cam, { red: 0.2, light: 0.4, lx: 0.6, ly: 0.25, low: false });
  const hy = E.H * 0.6, sink = ease.in(prog(t, 0.1, d));
  layer(g, cam, 0.6, g => { for (const [x, w, h] of [[0.2, 260, 120], [0.52, 380, 170], [0.82, 220, 90]]) { const y = hy + sink * (h + 30); g.fillStyle = '#0c0a0e'; g.beginPath(); g.moveTo(E.W * x - w, y + 10); g.quadraticCurveTo(E.W * x - w * 0.3, y - h, E.W * x, y - h * 1.1); g.quadraticCurveTo(E.W * x + w * 0.4, y - h * 0.8, E.W * x + w, y + 10); g.closePath(); g.fill(); FX.pine(g, E.W * x - 20, y - h * 0.9, 0.5, '#0c0a0e'); } });
  sea(g, t, cam, { hy: 0.6, waves: 28, red: 0 });
  FX.rain(g, t, { count: 120, a: 0.12, color: '#aab4d0', angle: 0.25 });
} });
// ===== s45 — montanhas são abaladas =====
registerShot('s45', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), y: lerp(-10, 10, t / d) };
  g.save(); shk(g, t, 12, 14);
  sky(g, t, cam, { red: 0.25, light: 0.3, lx: 0.5, ly: 0.2, low: false });
  const peaks = (g, base, color, seed, amp) => { const r = rng(seed); g.fillStyle = color; g.beginPath(); g.moveTo(-E.W, E.H * 2); let x = -E.W; g.lineTo(x, base); while (x < E.W * 2) { x += 160 + r() * 200; g.lineTo(x, base - amp * (0.4 + r() * 0.8)); x += 160 + r() * 200; g.lineTo(x, base - amp * 0.1); } g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); };
  layer(g, cam, 0.25, g => peaks(g, E.H * 0.72, '#1a161c', 3, 420));
  layer(g, cam, 0.5, g => { const [x, y] = shake(t, 10, 8, 5); g.translate(x, y); peaks(g, E.H * 0.85, '#100c10', 5, 330); });
  layer(g, cam, 0.8, g => { const r = rng(45); for (let i = 0; i < 16; i++) { const t0 = r() * 1.0, lt = Math.max(0, t - t0), x = E.W * (0.1 + r() * 0.8) + lt * (r() - 0.5) * 300, y = E.H * 0.55 + lt * lt * 400 + r() * 100, s = 10 + r() * 26; if (lt <= 0) continue; circle(g, x, y, s, '#0a0808'); } FX.dust(g, t, { count: 60, color: '#a89480', a: 0.35, speed: 60 }); });
  g.restore();
} });
// ===== s46 — granizo enorme cai do céu =====
registerShot('s46', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(-30, 30, t / d) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.25 });
  const r = rng(46);
  layer(g, cam, 0.9, g => {
    for (let i = 0; i < 26; i++) { const x = r() * E.W * 1.1, t0 = r() * (d - 0.4), sz = 10 + r() * 22, lt = t - t0, fallT = 0.55; if (lt < 0) continue;
      if (lt < fallT) { const u = lt / fallT, y = lerp(-80, GY + 40 + r() * 120, u * u), xx = x - (1 - u) * 120; g.strokeStyle = alpha('#dfe8ff', 0.3); g.lineWidth = sz * 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(xx + 50, y - 160); g.lineTo(xx, y); g.stroke(); circle(g, xx, y, sz, '#e8eef8'); glow(g, xx, y, sz * 3, '#c8d8ff', 0.3); }
      else { const u = clamp((lt - fallT) / 0.6), y = GY + 40 + r() * 120; if (u < 1) { glow(g, x, y, 160 * u + 40, '#dfe8ff', 0.4 * (1 - u)); for (let k = 0; k < 6; k++) { const a = -Math.PI * (k + 0.5) / 6; circle(g, x + Math.cos(a) * 90 * u, y + Math.sin(a) * 60 * u + 80 * u * u, 4 * (1 - u) + 1, alpha('#e8eef8', 1 - u)); } } circle(g, x, y, sz * 0.8, '#b8c4d8'); }
    }
  });
  FX.rain(g, t, { count: 160, a: 0.14, color: '#aab4d0', angle: 0.25 });
  impact(g, T, { str: 'GRANIZO', at: wt('granizo', info.shot.start) - 0.05, dur: 1.5, y: E.H * 0.26, size: 120, color: '#eef2fa', glowC: '#9fb2e0', shade: 0.6 });
} });

// ===== s47 — o mundo chega ao seu limite: ruínas, coroa na poeira =====
registerShot('s47', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.12, ease.inOut(t / d)), x: lerp(40, -20, ease.inOut(t / d)) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.3, sunX: 0.7, sunY: 0.25 });
  layer(g, cam, 0.6, g => { for (const [x, h, a] of [[0.15, 380, 0], [0.24, 220, 0.08], [0.78, 300, -0.05], [0.88, 160, 0]]) { g.save(); g.translate(E.W * x, GY + 20); g.rotate(a); g.fillStyle = linGrad(g, -40, 0, 40, 0, ['#0e0c0e', '#2a2428', '#0e0c0e']); g.fillRect(-40, -h, 80, h); g.beginPath(); g.moveTo(-40, -h); g.lineTo(-20, -h - 30); g.lineTo(10, -h - 8); g.lineTo(40, -h - 40); g.lineTo(40, -h); g.fill(); g.restore(); } });
  layer(g, cam, 1, g => {
    g.fillStyle = linGrad(g, 0, E.H * 0.82, 0, E.H, ['#14100e', '#060404']); g.fillRect(-E.W, E.H * 0.84, E.W * 3, E.H);
    crown(g, [E.W * 0.52, E.H * 0.9], 120, { rot: 1.25, color: '#b08a40' });
  });
  FX.dust(g, t, { count: 60, color: '#c8b8a0', a: 0.3, speed: 15 });
  impact(g, T, { str: 'LIMITE', at: wt('limite', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.3, size: 140, color: '#f0e6d4', shade: 0.6 });
} });

// ===== s48 — as sete taças vazias, cumpridas =====
registerShot('s48', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(-40, 40, ease.inOut(t / d)) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#08070a', '#1a120c', '#2a1a10']); glow(g, E.W / 2, E.H * 0.3, 900, '#ffd890', 0.15); shafts(g, E.W / 2, -60, { count: 8, spread: 0.6, color: '#ffe2a8', a: 0.06, t, len: E.H * 1.2 }); });
  layer(g, cam, 1, g => {
    g.fillStyle = linGrad(g, 0, E.H * 0.66, 0, E.H, ['#2a1e14', '#0a0806']); g.fillRect(-E.W, E.H * 0.66, E.W * 3, E.H);
    g.fillStyle = alpha('#ffd890', 0.2); g.fillRect(-E.W, E.H * 0.66, E.W * 3, 3);
    for (let i = 0; i < 7; i++) { const x = E.W * (0.14 + i * 0.12); bowl(g, x, E.H * 0.62, 70, { tilt: 0, level: 0, t, glowA: 0.4 }); }
  });
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35 });
} });

// ===== s49 — a pergunta: você estaria preparado? =====
registerShot('s49', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(20, -20, ease.inOut(t / d)) };
  const { GY } = land(g, t, cam, { sky: 'dawn', light: lerp(0.6, 1.2, ease.inOut(t / d)), sunX: 0.62, sunY: 0.28, gy: -40 });
  layer(g, cam, 1, g => { g.fillStyle = '#0a0808'; g.beginPath(); g.moveTo(-E.W * 0.1, E.H + 50); g.quadraticCurveTo(E.W * 0.38, GY + 100, E.W * 0.75, E.H + 50); g.closePath(); g.fill();
    robed(g, { x: E.W * 0.38, y: GY + 150, s: 2.0, facing: 1, pose: rpAt(t, [[0, 'stand'], [1.8, 'lookUp']], 1.2), who: MAN(1), rim: { color: '#ffd890', dir: [1, -0.6], w: 5 } }); });
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35 });
  impact(g, T, { str: 'ESTARIA PREPARADO?', at: wt('preparado', info.shot.start) - 0.1, dur: 2.6, y: E.H * 0.82, size: 96, color: '#f6e6c4', shade: 0.6 });
} });
