// act2.js — 2ª, 3ª e 4ª taças: mar, rios e fontes, sol (0:25–1:07)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land, groundY } from '../sets/sets.js';
import { wt, ANGEL, MAN, WRATH, angel, wings, bowl, stream, sky, sea, heaven, bolt, bowlTitle, impact, refLabel, robed, RP, rpAt, shafts, cloudBank, embers } from '../kit.js';
import { pourShot } from './act1.js';

const ID = { x: 0, y: 0, z: 1 };

// ===== s09 — 2ª taça sobre o mar =====
pourShot('s09', { n: 2, mirror: true, ref: 'APOCALIPSE 16:3', ty: 0.86, target: (g, t, hit, P) => { sea(g, t, ID, { hy: 0.8, red: hit * 0.8, x0: P[0], waves: 8 }); } });

// ===== s10 — as águas se transformam em sangue =====
registerShot('s10', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(-30, 30, ease.inOut(t / d)) };
  sky(g, t, cam, { red: 0.3, light: 0.5, lx: 0.5, ly: 0.18, low: false });
  const red = ease.inOut(prog(t, 0.1, d * 0.85));
  sea(g, t, cam, { hy: 0.46, red, x0: E.W * 0.5, waves: 22 });
  layer(g, cam, 0.85, g => { glow(g, E.W * 0.5, E.H * 0.5, 600, WRATH, 0.25 * red); });
  impact(g, T, { str: 'SANGUE', at: wt('sangue', info.shot.start) - 0.05, dur: 1.4, y: E.H * 0.26, size: 140, color: '#f0c0a0', glowC: '#ff3a1a', shade: 0.6 });
} });

// ===== s11 — sob a água vermelha, os peixes afundam sem vida =====
function fish(g, x, y, s, rot, col) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(-10, -32, 50, -6); g.lineTo(80, -26); g.lineTo(72, 0); g.lineTo(80, 26); g.lineTo(50, 6); g.quadraticCurveTo(-10, 32, -60, 0); g.closePath(); g.fill();
  g.restore();
}
registerShot('s11', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), y: lerp(-30, 30, t / d) };
  layer(g, cam, 0.1, g => { backdrop(g, ['#7a1a10', '#3a0806', '#140202']); });
  layer(g, cam, 0.2, g => shafts(g, E.W * 0.55, -100, { count: 10, spread: 0.8, color: '#ff8a5a', a: 0.08, t, len: E.H * 1.5 }));
  const r = rng(31);
  for (let i = 0; i < 16; i++) { const dep = 0.4 + r() * 0.7, x = r() * E.W, y0 = r() * E.H * 0.6, s = 0.5 + dep * 0.9, sp = 25 + r() * 30;
    layer(g, cam, dep, g => { const yy = y0 + t * sp; fish(g, x + Math.sin(t * 0.5 + i) * 10, yy, s, 0.3 + r() * 0.3 + t * 0.12 + (i % 2 ? Math.PI : 0), alpha('#0c0204', 0.6 + dep * 0.35)); }); }
  layer(g, cam, 0.9, g => { const rr = rng(5); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = rr() * E.W, y = E.H - ((rr() * E.H + t * (20 + rr() * 30)) % E.H); circle(g, x, y, 1 + rr() * 2.5, alpha('#ff9a7a', 0.25)); } g.restore(); });
  veil(g, '#1a0202', 0.15);
} });

// ===== s12 — a praia: barcos quebrados, mar de sangue imóvel: DESTRUIÇÃO =====
function boat(g, x, y, s, rot, rim) {
  const sh = (c) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(-160, -40); g.quadraticCurveTo(-120, 30, 0, 34); g.quadraticCurveTo(120, 30, 170, -50); g.lineTo(150, -46); g.lineTo(-140, -36); g.closePath(); g.fill(); g.fillRect(-6, -230, 9, 200); g.beginPath(); g.moveTo(3, -220); g.lineTo(90, -120); g.lineTo(3, -110); g.closePath(); g.fill(); g.restore(); };
  sh(rim); g.save(); g.translate(-3, 3); sh(S().ink); g.restore();
}
registerShot('s12', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(40, -40, ease.inOut(t / d)) };
  sky(g, t, cam, { red: 0.45, light: 0.45, lx: 0.7, ly: 0.3, low: false });
  sea(g, t, cam, { hy: 0.52, red: 1, waves: 6 });
  layer(g, cam, 0.9, g => { g.fillStyle = linGrad(g, 0, E.H * 0.74, 0, E.H, ['#1a1010', '#060404']); g.beginPath(); g.moveTo(-E.W, E.H * 0.82); for (let x = -E.W; x <= E.W * 2; x += 60) g.lineTo(x, E.H * 0.78 + Math.sin(x * 0.003 + 1) * 30); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); });
  layer(g, cam, 0.95, g => { boat(g, E.W * 0.3, E.H * 0.8, 1.2, -0.35, '#ff8a5a'); boat(g, E.W * 0.72, E.H * 0.86, 0.8, 0.5, '#ff8a5a'); const r = rng(8); for (let i = 0; i < 9; i++) fish(g, E.W * (0.1 + r() * 0.8), E.H * (0.84 + r() * 0.1), 0.35, r() * 0.4 - 0.2, '#0a0606'); });
  FX.dust(g, t, { count: 30, color: '#ffb08a', a: 0.25 });
  impact(g, T, { str: 'DESTRUIÇÃO', at: wt('destruição', info.shot.start) - 0.05, dur: 1.5, y: E.H * 0.3, size: 118, color: '#f0c8a0', glowC: '#ff3a1a', shade: 0.6 });
} });

// ===== s13 — 3ª taça sobre rios e fontes =====
function rivers(g, t, hit, P) {
  g.fillStyle = '#0a0a0e'; g.fillRect(-E.W, P[1] - 60, E.W * 3, E.H);
  const paths = [[[E.W * 0.35, E.H * 1.1], [E.W * 0.55, P[1] + 40], [E.W * 0.72, P[1] - 40]], [[E.W * 1.2, E.H * 1.05], [E.W * 0.9, P[1] + 30], [P[0], P[1]]], [[E.W * 0.5, P[1] - 50], [E.W * 0.62, P[1] - 20], [E.W * 0.95, P[1] - 55]]];
  paths.forEach((pp, i) => { const c = mix('#6a8ab8', '#d02a1a', ease.inOut(clamp(hit * 1.4 - i * 0.2))); g.strokeStyle = alpha(c, 0.8); g.lineWidth = 10 - i * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pp[0]); g.quadraticCurveTo(...pp[1], ...pp[2]); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(c, 0.25); g.lineWidth = 30; g.stroke(); g.restore(); });
  if (hit > 0) glow(g, P[0], P[1], 500 * hit, WRATH, 0.3 * hit);
}
pourShot('s13', { n: 3, ref: 'APOCALIPSE 16:4', target: rivers });

// ===== s14 — a fonte de pedra: a água que corre fica vermelha =====
registerShot('s14', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.04, 1.14, ease.inOut(t / d)), x: lerp(-20, 20, t / d) };
  const M = mood('night'); const turn = ease.inOut(prog(info.globalT, wt('sangue', info.shot.start) - 1.0, wt('sangue', info.shot.start) + 0.3));
  const water = mix('#8ab0d8', '#c8201a', turn);
  layer(g, cam, 0.1, g => { backdrop(g, M.sky); FX.stars(g, t, { count: 80 }); glow(g, E.W * 0.2, E.H * 0.15, 400, '#9aa8d8', 0.2); });
  layer(g, cam, 0.6, g => {
    // muro de pedra com bica
    g.fillStyle = linGrad(g, 0, E.H * 0.18, 0, E.H * 0.8, ['#2a2a30', '#141418']); g.fillRect(E.W * 0.22, E.H * 0.18, E.W * 0.56, E.H * 0.7);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let y = E.H * 0.22; y < E.H * 0.8; y += 62) { g.beginPath(); g.moveTo(E.W * 0.22, y); g.lineTo(E.W * 0.78, y); g.stroke(); }
    g.fillStyle = '#3a3a40'; g.fillRect(E.W * 0.47, E.H * 0.38, 90, 30);
    // fio de água
    const x0 = E.W * 0.47 + 85, y0 = E.H * 0.4 + 6, y1 = E.H * 0.72;
    g.fillStyle = alpha(water, 0.85); g.beginPath(); g.moveTo(x0 - 4, y0); g.quadraticCurveTo(x0 + 22, y0 + 20, x0 + 26 + Math.sin(t * 9) * 2, y1); g.lineTo(x0 + 44, y1); g.quadraticCurveTo(x0 + 30, y0 + 10, x0 + 6, y0); g.closePath(); g.fill();
    glow(g, x0 + 30, y1, 160, water, 0.25);
    // bacia
    g.fillStyle = '#1e1e24'; g.fillRect(E.W * 0.3, E.H * 0.72, E.W * 0.4, E.H * 0.12); g.fillStyle = alpha(water, 0.7); g.fillRect(E.W * 0.31, E.H * 0.72, E.W * 0.38, 14);
    FX.rings(g, x0 + 34, E.H * 0.725, t, { count: 3, r0: 6, r1: 120, color: water, a: 0.3, speed: 1.2 });
  });
  layer(g, cam, 1, g => { // cântaro de barro em primeiro plano
    g.fillStyle = S().ink; g.beginPath(); g.moveTo(E.W * 0.12, E.H * 1.05); g.quadraticCurveTo(E.W * 0.05, E.H * 0.7, E.W * 0.14, E.H * 0.6); g.lineTo(E.W * 0.13, E.H * 0.54); g.lineTo(E.W * 0.2, E.H * 0.54); g.lineTo(E.W * 0.19, E.H * 0.6); g.quadraticCurveTo(E.W * 0.28, E.H * 0.7, E.W * 0.22, E.H * 1.05); g.closePath(); g.fill();
    g.strokeStyle = alpha('#c8d2f0', 0.5); g.lineWidth = 3; g.beginPath(); g.moveTo(E.W * 0.2, E.H * 0.6); g.quadraticCurveTo(E.W * 0.27, E.H * 0.7, E.W * 0.22, E.H * 1.0); g.stroke();
  });
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2 });
} });

// ===== s15 — uma voz declara: os juízos de Deus são justos =====
registerShot('s15', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), y: lerp(30, -20, ease.inOut(t / d)) };
  heaven(g, t, cam, { bright: 0.8 });
  layer(g, cam, 0.8, g => angel(g, t, { x: E.W * 0.3, y: E.H * 1.08, s: 1.9, facing: 1, pose: RP.bless, rim: '#fff2c8', dir: [0.6, -1], seed: 15 }));
  layer(g, cam, 1, g => cloudBank(g, t, { y: E.H * 1.0, h: 90, count: 12, color: '#c89a5a', seed: 19, drift: 6, a: 0.95, light: '#fff4d8' }));
  refLabel(g, T, { str: 'APOCALIPSE 16:5', at: info.shot.start + 0.3, dur: 2.6 });
  impact(g, T, { str: 'JUSTOS', at: wt('justos', info.shot.start) - 0.05, dur: 1.2, x: E.W * 0.66, y: E.H * 0.46, size: 140, color: '#fff4d8', glowC: '#ffd890', shade: 0.35 });
} });

// ===== s16 — santos e profetas (lembrança em névoa dourada) =====
registerShot('s16', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.06, 1.0, ease.out(t / d)), x: lerp(-30, 20, t / d) };
  const { GY } = land(g, t, cam, { sky: 'dawn', light: 0.8, sunX: 0.5, sunY: 0.3 });
  for (let i = 0; i < 3; i++) layer(g, cam, 0.9 + (i % 2) * 0.1, g => robed(g, { x: E.W * (0.24 + i * 0.26), y: GY + 210 + (i % 2) * 60, s: 2.1 + (i % 2) * 0.5, facing: i < 2 ? 1 : -1, pose: RP.pray, who: MAN(i + 1), rim: { color: '#ffd890', dir: [0, -1], w: 4 }, alpha: 0.9 }));
  veil(g, '#ffd8a0', 0.12, 'lighter');
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35 });
  refLabel(g, T, { str: 'APOCALIPSE 16:6', at: info.shot.start + 0.3, dur: 2.8 });
} });

// ===== s17 — cálice que se enche de sangue =====
registerShot('s17', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(10, -10, t / d) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#08060a', '#1a0c0a']); glow(g, E.W * 0.5, E.H * 0.6, 700, '#ff5a2a', 0.15); });
  const lvl = ease.out(prog(t, 0.2, d * 0.9));
  layer(g, cam, 1, g => {
    const cx = E.W * 0.5, rimY = E.H * 0.5, rw = 230;
    // jorro
    if (t < d - 0.2) { g.fillStyle = alpha('#a01810', 0.95); g.beginPath(); g.moveTo(cx - 10, -40); g.quadraticCurveTo(cx - 14, rimY * 0.6, cx - 8 + Math.sin(t * 8) * 2, rimY + 60); g.lineTo(cx + 12, rimY + 60); g.quadraticCurveTo(cx + 8, rimY * 0.6, cx + 12, -40); g.closePath(); g.fill(); glow(g, cx, rimY + 40, 120, '#ff3a1a', 0.3); }
    // cálice (silhueta com borda)
    const cup = (c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - rw, rimY); g.quadraticCurveTo(cx - rw * 0.95, rimY + 260, cx - 30, rimY + 300); g.lineTo(cx - 24, rimY + 420); g.lineTo(cx - 140, rimY + 460); g.lineTo(cx + 140, rimY + 460); g.lineTo(cx + 24, rimY + 420); g.lineTo(cx + 30, rimY + 300); g.quadraticCurveTo(cx + rw * 0.95, rimY + 260, cx + rw, rimY); g.closePath(); g.fill(); };
    cup('#ffb35a'); g.save(); g.translate(-5, 4); cup(S().ink); g.restore();
    // superfície do líquido
    const sy = rimY + lerp(250, 30, lvl), sw = lerp(rw * 0.55, rw * 0.97, lvl);
    g.fillStyle = radGrad(g, cx, sy, 0, sw, ['#e0402a', '#8a1008', '#3a0404']); g.beginPath(); g.ellipse(cx, sy, sw, 24, 0, 0, Math.PI * 2); g.fill();
    FX.rings(g, cx, sy, t, { count: 2, r0: 10, r1: sw * 0.8, color: '#ff8a5a', a: 0.25, speed: 1.5 });
  });
  FX.dust(g, t, { count: 30, color: '#ffb08a', a: 0.25 });
} });

// ===== s18 — 4ª taça sobre o sol =====
function sunBelow(g, t, hit, P) {
  const r = lerp(110, 190, ease.out(hit)), fl = 1 + 0.05 * Math.sin(t * 9);
  glow(g, P[0], P[1], r * 5 * fl, '#ff6a1a', 0.35 + 0.3 * hit); FX.sun(g, P[0], P[1], r, mix('#fff2d0', '#ffb04a', hit), '#ff8a2a', 3);
  if (hit > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 0.4, L = r * (1.4 + 0.6 * noise(t * 3, i)) * (1 + hit); g.strokeStyle = alpha('#ffb04a', 0.35 * hit); g.lineWidth = 10; g.beginPath(); g.moveTo(P[0] + Math.cos(a) * r, P[1] + Math.sin(a) * r); g.lineTo(P[0] + Math.cos(a) * L, P[1] + Math.sin(a) * L); g.stroke(); } g.restore(); }
}
pourShot('s18', { n: 4, mirror: true, ref: 'APOCALIPSE 16:8', red: 0.55, tx: 0.74, ty: 0.74, target: sunBelow });

// ===== deserto em chamas (cenas 19–21) =====
function scorched(g, t, cam, o = {}) {
  const GY = groundY() + (o.gy || 0), sx = E.W * (o.sunX ?? 0.6), sy = E.H * (o.sunY ?? 0.28);
  layer(g, cam, 0.05, g => { backdrop(g, ['#3a0a04', '#8a2a0a', '#e07a2a', '#ffc070']); glow(g, sx, sy, 1100, '#ffb04a', 0.5); FX.sun(g, sx, sy, o.sunR ?? 170, '#fff4d8', '#ffb04a', 3.5); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.12, h: 140, count: 10, color: '#5a1a08', seed: 23, drift: 10, a: 0.55 }));
  layer(g, cam, 0.3, g => { g.fillStyle = '#3a1408'; g.beginPath(); g.moveTo(-E.W, E.H * 2); for (let x = -E.W; x <= E.W * 2; x += 20) g.lineTo(x, GY - 90 + Math.sin(x * 0.003) * 40 + Math.sin(x * 0.05 + t * 6) * 2.5); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY - 30, 0, E.H + 200, ['#2a0e06', '#0a0302']); g.beginPath(); g.moveTo(-E.W, GY + 20); for (let x = -E.W; x <= E.W * 2; x += 40) g.lineTo(x, GY + Math.sin(x * 0.002) * 16 + Math.sin(x * 0.04 + t * 7) * 1.5); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); });
  // calor tremendo
  layer(g, cam, 0.9, g => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const y = GY - 140 + i * 18; g.strokeStyle = alpha('#ffb04a', 0.05); g.lineWidth = 6; g.beginPath(); for (let x = -100; x <= E.W + 100; x += 20) { const yy = y + Math.sin(x * 0.02 + t * 5 + i) * 5; x === -100 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); } g.restore(); });
  return { GY };
}
registerShot('s19', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(-40, 30, ease.inOut(t / d)) };
  const { GY } = scorched(g, t, cam, { sunR: lerp(150, 230, ease.in(t / d)) });
  const figs = [[0.16, 1.2, -1], [0.38, 1.7, 1], [0.66, 1.4, -1], [0.86, 1.0, 1]];
  figs.forEach(([fx, s, f], i) => layer(g, cam, 0.85 + s * 0.1, g => robed(g, { x: E.W * fx, y: GY + 20 + s * 90, s, facing: f, pose: rpAt(t + i * 0.25, [[0, 'stand'], [0.6, 'grief']], 0.8), who: MAN(i), rim: { color: '#ffc070', dir: [0.2, -1], w: 5 } })));
  embers(g, t, { count: 50, color: '#ffb04a', speed: 80 });
  impact(g, T, { str: 'QUEIMADOS', at: wt('queimados', info.shot.start) - 0.05, dur: 1.2, y: E.H * 0.24, size: 124, color: '#fff0d0', glowC: '#ff8a2a', shade: 0.55 });
} });
// s20 — mesmo diante do sofrimento, não se arrependem: um homem firme, sem se curvar
registerShot('s20', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.02, 1.14, ease.inOut(t / d)), x: lerp(20, -10, t / d) };
  const { GY } = scorched(g, t, cam, { sunX: 0.66, sunY: 0.3, sunR: 200 });
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.42, y: GY + 170, s: 2.4, facing: 1, pose: RP.stand, who: MAN(0), rim: { color: '#ffc070', dir: [0.6, -1], w: 6 } }));
  embers(g, t, { count: 40, color: '#ffb04a', speed: 70 });
} });
// s21 — blasfemam contra Deus: punhos erguidos contra o céu
const FIST = { lean: -0.08, drop: -10, hF: [40, -300], hB: [-14, -104], k: 1 };
registerShot('s21', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.08, 1.0, ease.out(t / d)), y: lerp(-30, 10, ease.out(t / d)) };
  const { GY } = scorched(g, t, cam, { sunX: 0.5, sunY: 0.22, sunR: 150 });
  layer(g, cam, 0.06, g => cloudBank(g, t, { y: E.H * 0.1, h: 200, count: 12, color: '#1a0604', seed: 29, drift: 16, a: 0.7 }));
  for (let i = 0; i < 6; i++) layer(g, cam, 0.85 + (i % 3) * 0.06, g => {
    const k = ease.outBack(prog(t, 0.2 + i * 0.12, 0.8 + i * 0.12)); const P = { ...RP.stand, hF: [lerp(16, FIST.hF[0], k), lerp(-104, FIST.hF[1], k)], lean: lerp(0, FIST.lean, k), drop: lerp(0, FIST.drop, k) };
    robed(g, { x: E.W * (0.12 + i * 0.155), y: GY + 30 + (i % 3) * 40, s: 0.85 + (i % 3) * 0.22, facing: i % 2 ? -1 : 1, pose: P, who: MAN(i), rim: { color: '#ffc070', dir: [0, -1], w: 4.5 } });
  });
  bolt(g, t, 0.18, { seed: 6, x1: E.W * 0.3, x2: E.W * 0.38, y2: E.H * 0.45, w: 3 });
  impact(g, T, { str: 'BLASFEMAM', at: wt('blasfemam', info.shot.start) - 0.05, dur: 1.5, y: E.H * 0.52, size: 124, color: '#fff0d0', glowC: '#ff5a2a', shade: 0.8 });
} });
