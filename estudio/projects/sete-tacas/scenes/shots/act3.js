// act3.js — 5ª e 6ª taças, espíritos malignos, Armagedom, a advertência (1:07–1:49)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land, street, upperRoom, oilLamp, groundY } from '../sets/sets.js';
import { wt, MAN, KING, WRATH, angel, bowl, stream, sky, city, plain, army, fire, dragon, beast, smoke, crown, bolt, impact, refLabel, robed, RP, rpAt, shafts, cloudBank, embers } from '../kit.js';
import { pourShot } from './act1.js';

// ===== s22 — 5ª taça sobre o trono da besta =====
function beastThrone(g, t, hit, P) {
  g.fillStyle = '#08060a'; g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, P[1] + 40); g.quadraticCurveTo(P[0], P[1] - 40, E.W * 2, P[1] + 40); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill();
  glow(g, P[0], P[1] - 60, 300, '#8a2a6a', 0.3 * (1 - hit));
  g.fillStyle = '#050406'; g.fillRect(P[0] - 90, P[1] - 30, 180, 30); g.fillRect(P[0] - 60, P[1] - 60, 120, 30);
  g.beginPath(); g.moveTo(P[0] - 50, P[1] - 60); g.lineTo(P[0] - 50, P[1] - 200); g.lineTo(P[0] - 70, P[1] - 250); g.lineTo(P[0] - 30, P[1] - 215); g.lineTo(P[0], P[1] - 260); g.lineTo(P[0] + 30, P[1] - 215); g.lineTo(P[0] + 70, P[1] - 250); g.lineTo(P[0] + 50, P[1] - 200); g.lineTo(P[0] + 50, P[1] - 60); g.closePath(); g.fill();
  g.strokeStyle = alpha('#c84a8a', 0.5 * (1 - hit)); g.lineWidth = 2; g.stroke();
  if (hit > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = radGrad(g, P[0], P[1] - 80, 0, 1400 * ease.out(hit), ['rgba(0,0,0,.9)', 'rgba(0,0,0,.7)', 'rgba(0,0,0,0)']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
}
pourShot('s22', { n: 5, ref: 'APOCALIPSE 16:10', red: 0.2, target: beastThrone, ty: 0.92 });

// ===== s23 — o reino mergulha em trevas: as luzes da cidade se apagam =====
registerShot('s23', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.07, ease.inOut(t / d)), x: lerp(-40, 40, ease.inOut(t / d)) };
  const dk = ease.inOut(prog(info.globalT, wt('trevas', info.shot.start) - 0.8, wt('trevas', info.shot.start) + 0.6));
  city(g, t, cam, { lights: 1 - dk * 0.85 });
  veil(g, '#000', 0.3 * dk);
  impact(g, T, { str: 'TREVAS', at: wt('trevas', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.45, size: 140, color: '#d8cfe0', glowC: '#8a6aa8', shade: 0.6 });
  FX.dust(g, t, { count: 25, color: '#b0a0c8', a: 0.2 });
} });

// ===== s24 — seguidores no escuro, tomados pela dor, blasfemam =====
const FIST = { lean: -0.08, drop: -10, hF: [40, -300], hB: [-14, -104], k: 1 };
registerShot('s24', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.02, 1.1, ease.inOut(t / d)), x: lerp(30, -20, t / d) };
  const { GY } = land(g, t, cam, { sky: 'night', light: 0.15, sunX: 0.5, sunY: 0.15 });
  veil(g, '#020104', 0.2);
  const up = ease.outBack(prog(info.globalT, wt('blasfemar', info.shot.start) - 0.2, wt('blasfemar', info.shot.start) + 0.5));
  for (let i = 0; i < 5; i++) layer(g, cam, 0.9 + (i % 2) * 0.1, g => {
    const base = rpAt(t + i * 0.2, [[0, 'stand'], [0.3, 'grief']], 0.7); const k = clamp(up - (i % 2) * 0.15);
    const P = { ...base, hF: [lerp(base.hF[0], FIST.hF[0], k), lerp(base.hF[1], FIST.hF[1], k)], lean: lerp(base.lean, FIST.lean, k), drop: lerp(base.drop, FIST.drop, k) };
    robed(g, { x: E.W * (0.14 + i * 0.18), y: GY + 90 + (i % 2) * 80, s: 1.2 + (i % 2) * 0.35, facing: i % 2 ? -1 : 1, pose: P, who: MAN(i), rim: { color: '#b8a8d8', dir: [0, -1], w: 5 } });
  });
  bolt(g, t, 2.6, { seed: 12, x1: E.W * 0.7, x2: E.W * 0.65, y2: E.H * 0.4, w: 2.5 });
} });

// ===== s25 — recusam-se a abandonar suas obras: dá as costas à luz =====
registerShot('s25', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(-20, 50, t / d) };
  const { GY } = land(g, t, cam, { sky: 'night', light: 0 });
  layer(g, cam, 0.3, g => { glow(g, E.W * 0.08, E.H * 0.35, 800, '#ffd890', 0.35 * (1 - t / d * 0.5)); shafts(g, E.W * 0.02, E.H * 0.1, { count: 6, spread: 0.6, angle: 0.4, color: '#ffe2a8', a: 0.08, t, len: E.W }); });
  veil(g, '#020104', 0.3);
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.42 + t * 90, y: GY + 60, s: 1.4, facing: 1, pose: RP.bow, who: MAN(2), walk: t * 4.5, rim: { color: '#ffd890', dir: [-1, -0.4], w: 5 } }));
  layer(g, cam, 1.1, g => { g.fillStyle = linGrad(g, E.W * 0.6, 0, E.W, 0, ['rgba(0,0,0,0)', 'rgba(0,0,0,.85)']); g.fillRect(E.W * 0.6, -100, E.W, E.H + 200); });
} });

// ===== s26 — 6ª taça seca o rio Eufrates =====
function euphrates(g, t, hit, P) {
  g.fillStyle = '#100c0a'; g.fillRect(-E.W, P[1] - 70, E.W * 3, E.H);
  const w = 46 * (1 - ease.inOut(hit));
  g.strokeStyle = '#2a2018'; g.lineWidth = 60; g.lineCap = 'round'; g.beginPath(); g.moveTo(-200, E.H * 1.1); g.quadraticCurveTo(E.W * 0.5, P[1] + 60, E.W * 1.2, P[1] - 50); g.stroke();
  if (w > 1) { g.strokeStyle = alpha('#6a8ab8', 0.85); g.lineWidth = w; g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha('#8ab0d8', 0.2); g.lineWidth = w * 2.5; g.stroke(); g.restore(); }
  glow(g, E.W * 1.0, P[1] - 120, 600, '#ffb04a', 0.25);   // nascente (Oriente)
  if (hit > 0) glow(g, P[0], P[1], 400 * hit, '#ffb04a', 0.25 * (1 - hit * 0.5));
}
pourShot('s26', { n: 6, ref: 'APOCALIPSE 16:12', mirror: true, tx: 0.62, ty: 0.9, red: 0.25, target: euphrates });

// ===== s27 — leito seco; reis do Oriente atravessam =====
registerShot('s27', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(30, -30, ease.inOut(t / d)) };
  const GY = groundY();
  layer(g, cam, 0.05, g => { backdrop(g, ['#141420', '#4a2a2a', '#c86a2a', '#ffc070']); glow(g, E.W * 0.92, GY - 180, 900, '#ffb04a', 0.45); FX.sun(g, E.W * 0.92, GY - 150, 80, '#fff2d0', '#ffb04a', 3); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.18, h: 200, count: 12, color: '#2a1a1e', seed: 7, drift: 8, light: '#ffb04a' }));
  layer(g, cam, 0.3, g => FX.hills(g, { y: GY - 120, amp: 50, color: '#1a1010', seed: 4, freq: 0.003 }));
  layer(g, cam, 0.8, g => {
    g.fillStyle = linGrad(g, 0, GY - 40, 0, E.H + 100, ['#3a2a20', '#120c0a']); g.fillRect(-E.W, GY - 40, E.W * 3, E.H);
    const r = rng(14); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2.5; for (let i = 0; i < 70; i++) { let x = -E.W * 0.3 + r() * E.W * 1.6, y = GY - 20 + Math.pow(r(), 0.7) * (E.H - GY + 60); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 140; y += (r() - 0.3) * 30; g.lineTo(x, y); } g.stroke(); }
  });
  for (let i = 0; i < 4; i++) layer(g, cam, 0.9, g => {
    const x = E.W * (1.0 - i * 0.22) - t * 80, s = 1.6 - i * 0.1; const h = robed(g, { x, y: GY + 150 - i * 10, s, facing: -1, pose: RP.stand, who: KING(i), walk: t * 4 + i, rim: { color: '#ffc070', dir: [1, -0.3], w: 5 } });
    crown(g, h.head, h.r);
  });
  FX.dust(g, t, { count: 40, color: '#ffc8a0', a: 0.3, speed: 25 });
} });

// ===== abismo (cenas 28–30) =====
function abyss(g, t, cam) {
  layer(g, cam, 0.05, g => { backdrop(g, ['#050306', '#120610', '#2a0a10']); glow(g, E.W * 0.5, E.H * 0.9, 1000, '#8a1a10', 0.25); });
  layer(g, cam, 0.15, g => { cloudBank(g, t, { y: E.H * 0.3, h: 300, count: 14, color: '#1a0a14', seed: 3, drift: 10, a: 0.8 }); embers(g, t, { count: 40, color: '#ff4a2a', speed: 30, area: [0, E.H * 0.4, E.W, E.H * 0.6] }); });
}
registerShot('s28', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(-30, 20, t / d) };
  abyss(g, t, cam);
  const out = ease.out(prog(info.globalT, wt('saem', info.shot.start) - 0.2, wt('saem', info.shot.start) + 1.6));
  let m;
  layer(g, cam, 1, g => { m = dragon(g, E.W * 0.22, E.H * 0.5, 1.15, t, { mouth: 0.3 + out * 0.5 }); smoke(g, m[0], m[1], t, { k: out, len: 900, rise: -0.25, seed: 4 }); });
  refLabel(g, T, { str: 'APOCALIPSE 16:13', at: info.shot.start + 0.3, dur: 3.0 });
} });
registerShot('s29', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.04, 1.0, ease.out(t / d)), x: lerp(20, -20, t / d) };
  abyss(g, t, cam);
  const k1 = ease.out(prog(t, 0.1, 1.3)), k2 = ease.out(prog(info.globalT, wt('falso', info.shot.start) - 0.2, wt('falso', info.shot.start) + 1.0));
  layer(g, cam, 1, g => {
    const m = beast(g, E.W * 0.2, E.H * 0.62, 1.15, t); smoke(g, m[0], m[1], t, { k: k1, len: 700, rise: -0.35, seed: 6, n: 2 });
    const h = robed(g, { x: E.W * 0.74, y: E.H * 1.02, s: 2.0, facing: -1, pose: RP.bless, who: { robe: '#0b0a0c', mantle: '#3a1a2a', hood: true, beard: true }, rim: { color: '#c84a3a', dir: [0.4, -1], w: 5 } });
    smoke(g, h.head[0] - 20, h.head[1] + 20, t, { k: k2, len: 600, dir: -1, rise: -0.4, seed: 8, n: 2 });
  });
} });
registerShot('s30', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), y: lerp(10, -10, t / d) };
  layer(g, cam, 0.05, g => { backdrop(g, ['#0a0608', '#2a1218', '#4a1a14']); glow(g, E.W * 0.5, E.H * 0.3, 900, '#c83a2a', 0.18); });
  blurLayer(g, 10, g => FX.crowd(g, t, { y: E.H * 0.78, rows: 4, rowH: 18, size: 1.3, color: '#0a0608', flags: 0 }), cam, 0.4);
  for (let i = 0; i < 3; i++) layer(g, cam, 1, g => {
    const x = E.W * (0.25 + i * 0.25), s = i === 1 ? 2.2 : 1.8; const h = robed(g, { x, y: E.H * (i === 1 ? 1.12 : 1.05), s, facing: i === 2 ? -1 : 1, pose: RP.stand, who: KING(i), rim: { color: '#ffb35a', dir: [0, -1], w: 5 } });
    crown(g, h.head, h.r);
    const a = t * 1.8 + i * 2; smoke(g, h.head[0] + Math.cos(a) * 90, h.head[1] + Math.sin(a) * 40, t, { k: 0.5 + 0.2 * Math.sin(t + i), len: 200, rise: -1.2 + i, seed: 20 + i, n: 1 });
  });
} });

// ===== s31 — exércitos se reúnem para a batalha =====
registerShot('s31', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(-60, 30, ease.inOut(t / d)) };
  const { GY } = plain(g, t, cam, {});
  layer(g, cam, 0.5, g => army(g, t, -E.W * 0.2, E.W * 1.2, GY - 60, 0.45, { seed: 3, march: 20, step: 24 }));
  layer(g, cam, 0.7, g => { army(g, t, -E.W * 0.3, E.W * 1.3, GY + 20, 0.75, { seed: 5, march: 30 }); for (let i = 0; i < 6; i++) fire(g, E.W * (0.1 + i * 0.17), GY + 20, t, 1, i); });
  layer(g, cam, 0.95, g => army(g, t, -E.W * 0.4, E.W * 1.4, GY + 130, 1.3, { seed: 7, march: 40, step: 30 }));
  FX.dust(g, t, { count: 50, color: '#ffb07a', a: 0.3, speed: 20 });
} });
// ===== s32 — ARMAGEDOM =====
registerShot('s32', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.1, 1.0, ease.out(t / d)), y: lerp(-40, 0, ease.out(t / d)) };
  const { GY } = plain(g, t, cam, { mount: true });
  layer(g, cam, 0.45, g => { const r = rng(9); for (let i = 0; i < 60; i++) fire(g, E.W * (0.05 + r() * 0.9), GY - 80 + r() * 140, t, 0.5 + r() * 0.5, i); });
  layer(g, cam, 0.9, g => army(g, t, -E.W * 0.3, E.W * 1.3, GY + 120, 0.9, { seed: 11 }));
  refLabel(g, T, { str: 'APOCALIPSE 16:16', at: info.shot.start + 0.2, dur: 2.0 });
  const [sx, sy] = shake(t, t < 0.4 ? 8 * (1 - t / 0.4) : 0, 9);
  g.save(); g.translate(sx, sy); impact(g, T, { str: 'ARMAGEDOM', at: wt('armagedom', info.shot.start) - 0.05, dur: 1.4, y: E.H * 0.3, size: 136, color: '#f6e2b0', glowC: '#ff6a2a', shade: 0.6 }); g.restore();
} });

// ===== s33 — a advertência ecoa na noite =====
registerShot('s33', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(-50, 50, ease.inOut(t / d)) };
  street(g, t, cam, { moonX: 0.7 });
  veil(g, '#03040a', 0.25);
  refLabel(g, T, { str: 'APOCALIPSE 16:15', at: info.shot.start + 0.5, dur: 3.2 });
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2 });
} });
// ===== s34 — "Eis que venho como ladrão!" — porta ao luar, sombra que passa =====
registerShot('s34', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.04, 1.14, ease.inOut(t / d)), x: lerp(20, -20, t / d) };
  const M = mood('night'); const GY = groundY();
  layer(g, cam, 0.1, g => { backdrop(g, M.sky); FX.stars(g, t, { count: 90 }); FX.moon(g, E.W * 0.82, E.H * 0.16, 40, '#e8e4d8'); });
  layer(g, cam, 0.6, g => {
    g.fillStyle = linGrad(g, 0, GY - 700, 0, GY, ['#24232a', '#121116']); g.fillRect(E.W * 0.15, GY - 700, E.W * 0.7, 720);
    g.fillStyle = '#0a090c'; g.fillRect(E.W * 0.43, GY - 360, 220, 360);
    g.fillStyle = '#2a1a10'; g.fillRect(E.W * 0.44, GY - 350, 200, 350);
    g.fillStyle = alpha('#c8d2f0', 0.12); g.fillRect(E.W * 0.15, GY - 700, 6, 720);
    glow(g, E.W * 0.7, GY - 500, 700, '#9aa8d8', 0.14); g.fillStyle = alpha('#000', 0.5); g.beginPath(); g.moveTo(E.W * 0.44, GY); g.lineTo(E.W * 0.44 + 220, GY); g.lineTo(E.W * 0.2, E.H * 1.2); g.lineTo(-E.W * 0.1, E.H * 1.2); g.closePath(); g.fill();
    // janela com lamparina apagada
    g.fillStyle = '#08080c'; g.fillRect(E.W * 0.24, GY - 520, 120, 140);
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#141318', '#050406']); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  // sombra que passa rápida (o ladrão que vem de repente)
  const sx = lerp(-E.W * 0.3, E.W * 1.3, ease.inOut(prog(t, 0.05, 0.6)));
  layer(g, cam, 1.3, g => { g.save(); g.globalAlpha = 0.9; robed(g, { x: sx, y: E.H * 1.4, s: 3.4, facing: 1, pose: RP.bow, who: MAN(3), walk: t * 9, shadow: false }); g.restore(); });
  impact(g, T, { str: 'COMO LADRÃO', at: wt('ladrão', info.shot.start) - 0.4, dur: 1.4, y: E.H * 0.24, size: 116, color: '#e8e4f0', glowC: '#9aa8d8', shade: 0.6 });
} });
// ===== s35 — "Feliz aquele que permanece vigilante" — acordado, lamparina acesa =====
registerShot('s35', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.02, 1.1, ease.inOut(t / d)), x: lerp(-20, 20, t / d) };
  const { GY, M } = upperRoom(g, t, cam);
  layer(g, cam, 1, g => { robed(g, { x: E.W * 0.4, y: GY + 120, s: 1.9, facing: 1, pose: RP.sit, who: MAN(1), rim: { color: '#ffc06a', dir: [1, -0.4], w: 5 } }); oilLamp(g, E.W * 0.58, GY + 30, t, 3); g.fillStyle = '#1a120c'; g.fillRect(E.W * 0.5, GY + 40, 260, 26); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
  impact(g, T, { str: 'VIGILANTE', at: wt('vigilante', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.2, size: 120, color: '#f6e2b0', shade: 0.55 });
} });
