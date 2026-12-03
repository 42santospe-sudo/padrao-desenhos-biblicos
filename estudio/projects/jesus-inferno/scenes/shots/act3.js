// act3.js — CENA 5 (espíritos em prisão), CENA 6 (a descida), CENA 7 (as chaves)
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { JESUS, DISCIPLE, RP, rpAt, robed, shafts, oilLamp, jesus, soul, souls, cavern, descent, strata, desk, candle, gates, jesusProfile, keyRing, fist, stoneBars, GOLD, HOLY, SOUL, fade } from '../kit.js';
import { scroll } from './_util.js';

// carta com selo de cera
function letter(g, t, cx, cy, w, open) {
  const h = w * 0.62;
  g.fillStyle = linGrad(g, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, ['#b89460', '#dcc490', '#a88250']); g.fillRect(cx - w / 2, cy - h / 2, w, h);
  g.strokeStyle = alpha('#2a1808', 0.5); g.lineWidth = 3; g.lineCap = 'round'; const r = rng(17);
  for (let row = 0; row < 9; row++) { const y = cy - h / 2 + 60 + row * (h - 100) / 8; let x = cx - w / 2 + 50; const xe = cx - w / 2 + 50 + (w - 100) * clamp(open * 1.4 - row * 0.06); while (x < xe) { const L = 10 + r() * 36; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) g.lineTo(x + k, y + Math.sin(k * 0.7 + row) * 2.5); g.stroke(); x += L + 8 + r() * 6; } }
  // selo de cera rompido
  const sx = cx + w * 0.36, sy = cy + h * 0.3; circle(g, sx, sy, 46, '#7a1a10'); circle(g, sx, sy, 32, '#9a2a18'); g.strokeStyle = '#4a0a06'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx - 20, sy - 30); g.lineTo(sx + 6, sy + 4); g.lineTo(sx - 8, sy + 34); g.stroke();
}

// j16 — 1 Pedro 3: carta antiga com selo, lamparina
registerShot('j16', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.12, ease.inOut(u)), x: lerp(40, -30, ease.inOut(u)), r: 0.02 };
  const { TY } = desk(g, t, cam, { ty: 0.36 });
  layer(g, cam, 0.95, g => { letter(g, t, E.W * 0.47, TY + 330, 1000, ease.out(prog(t, 0, 2.4))); oilLamp(g, E.W * 0.84, TY + 230, t, 6); candle(g, E.W * 0.1, TY + 260, t, 1.4, 2); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// j17 — túnel da caverna: uma luz se aproxima ao longe
registerShot('j17', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.15, ease.in(u)) };
  const { VX, VY } = descent(g, t, cam, { vy: 0.5, light: 0.3 });
  const k = ease.inOut(u), y = lerp(VY + 4, VY + 60, k), s = lerp(0.08, 0.5, k);
  layer(g, cam, 0.8, g => { glow(g, VX, y - 40 * s * 2, lerp(200, 700, k), GOLD, 0.3 + 0.3 * k); jesus(g, t, { x: VX, y, s, facing: 1, pose: RP.stand, walk: t * 3.5, halo: 1.4 }); });
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3, speed: 10 });
} });

// j18 — Jesus sobre uma rocha, mão erguida; figuras humanas ao longe envolvidas por luz suave
registerShot('j18', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.04, 1.12, ease.inOut(u)), x: lerp(-30, 20, u) };
  const { GY } = cavern(g, t, cam, { seed: 3, warm: 0.35, lx: 0.32, ly: 0.35 });
  souls(g, t, cam, { x0: E.W * 0.52, x1: E.W * 1.05, y: GY + 10, rows: 2, s: 0.55, seed: 21, facing: -1, light: 0.35 });
  layer(g, cam, 1, g => { g.fillStyle = '#05060a'; g.beginPath(); g.moveTo(E.W * 0.08, E.H + 40); g.quadraticCurveTo(E.W * 0.26, GY - 40, E.W * 0.44, E.H + 40); g.closePath(); g.fill();
    jesus(g, t, { x: E.W * 0.27, y: GY + 16, s: 1.5, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.3, 'bless']], 0.7), dir: [0.6, -1], halo: 1.3 }); });
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.3, speed: 12 });
} });

// j19 — espíritos atrás de grades de pedra se voltam para a luz
registerShot('j19', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.12, 1.02, ease.out(u)), x: lerp(30, -30, u) };
  const lightK = ease.inOut(prog(t, 0.2, 1.4));
  const { GY } = cavern(g, t, cam, { seed: 14, warm: 0.15 * lightK, lx: 0.5, ly: 0.4, gy: 40 });
  layer(g, cam, 0.9, g => {
    const xs = [0.18, 0.3, 0.42, 0.55, 0.68, 0.8];
    xs.forEach((x, i) => soul(g, t, { x: E.W * x, y: GY + 60, s: 1.25, i: i + 2, facing: i % 2 ? -1 : 1, pose: rpAt(t, [[0, i % 2 ? 'bow' : 'grief'], [0.4 + i * 0.12, 'lookUp']], 0.6), rim: mix(SOUL, GOLD, lightK * 0.7), dir: [-0.6, -1], a: 0.7 }));
  });
  layer(g, cam, 1, g => { stoneBars(g, E.W * 0.05, E.W * 0.95, E.H * 0.12, E.H * 0.98, { n: 11, rim: GOLD, lit: 0.6 + lightK }); });
  glow(g, -100, E.H * 0.4, 900, GOLD, 0.25 * lightK);
  FX.dust(g, t, { count: 40, color: '#b8c6e8', a: 0.25, speed: 10 });
} });

// j20 — Paulo escreve uma carta à luz da lamparina
const PAUL = { robe: '#0b0a0c', mantle: '#3a2a1a', hood: false, beard: true, hair: false };
registerShot('j20', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), x: lerp(-40, 30, ease.inOut(u)) };
  const M = mood('interiorWarm'), GY = E.H * 0.86;
  backdrop(g, [shade(M.dark, -0.5), shade(M.wall, -0.55)]);
  layer(g, cam, 0.4, g => { g.fillStyle = shade(M.wall, -0.55); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.fillStyle = shade(M.wall, -0.75); g.fillRect(E.W * 0.08, E.H * 0.12, 220, 300); FX.lightCone(g, E.W * 0.18, E.H * 0.3, { angle: Math.PI * 0.35, spread: 0.25, len: 900, color: '#9fb2e0', a: 0.05 }); });
  layer(g, cam, 1, g => {
    const ph = Math.sin(t * 9) * 4;
    robed(g, { x: E.W * 0.38, y: GY, s: 2.6, facing: 1, pose: { ...RP.sitBow, hF: [74 + ph, -90], hB: [50, -84] }, who: PAUL, rim: { color: '#ffbe6a', dir: [1, -0.4], w: 5 } });
    g.fillStyle = '#2a1a10'; g.fillRect(E.W * 0.45, GY - 200, 760, 30); g.fillStyle = '#120a06'; g.fillRect(E.W * 0.47, GY - 170, 40, 200); g.fillRect(E.W * 0.82, GY - 170, 40, 200);
    scroll(g, t, E.W * 0.6, GY - 214, 520, 1, { h: 70, seed: 33, lit: 0.6 });
    // pena
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 4; const qx = E.W * 0.38 + 2.6 * (74 + ph + 0.16 * 40) , qy = GY - 2.6 * 90 * 0.6; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + 40, qy - 120); g.stroke();
    oilLamp(g, E.W * 0.76, GY - 210, t, 8);
  });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.3 });
} });

// j21 — Jesus desce por uma imensa passagem de pedra com luz celestial no caminho
registerShot('j21', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.05, 1.18, ease.inOut(u)), y: lerp(-40, 20, u) };
  const { VX, VY } = descent(g, t, cam, { vy: 0.45, light: 1.4, sx: 0 });
  const k = lerp(0.85, 0.6, u), y = lerp(VY, E.H * 1.25, Math.pow(k, 1.6)), s = lerp(0.1, 2.6, Math.pow(k, 1.6));
  layer(g, cam, 0.8, g => jesus(g, t, { x: VX - 60, y, s, facing: 1, pose: RP.stand, walk: t * 4, dir: [0, -1], halo: 1.2 }));
  FX.dust(g, t, { count: 60, color: '#ffe2b0', a: 0.35, speed: 30 });
} });

// j22 — regiões inferiores da Terra: corte das rochas, a luz desce até o fundo
registerShot('j22', { draw(g, t, info) {
  const u = t / info.dur, z = lerp(0.55, 0.48, u), oy = lerp(-200, 300, ease.inOut(u));
  g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.2 + oy * 0 - 0);
  strata(g, t, { z: 1 });
  const py = lerp(0, 1900, ease.inOut(u)); g.fillStyle = linGrad(g, 0, 0, 0, py, ['rgba(255,226,168,.05)', 'rgba(255,226,168,.55)']); g.fillRect(E.W / 2 - 8, 0, 16, py);
  glow(g, E.W / 2, py, 400, GOLD, 0.55); glow(g, E.W / 2, py, 90, HOLY, 0.95);
  glow(g, E.W / 2, 2050, 900, '#6a7aa8', 0.25);
  g.restore();
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2, speed: -40 });
} });

// j23 — Jesus caminha na caverna, a luz dourada se intensifica
registerShot('j23', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), x: lerp(-80, 40, ease.inOut(u)) };
  const w = ease.inOut(u);
  const { GY } = cavern(g, t, cam, { seed: 31, warm: 0.2 + 0.5 * w, lx: 0.6, ly: 0.38 });
  layer(g, cam, 1, g => jesus(g, t, { x: E.W * lerp(0.3, 0.46, u), y: GY + 90, s: 1.7, facing: 1, pose: RP.stand, walk: t * 4.4, dir: [0.7, -1], halo: 0.8 + w }));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.3, speed: 20 });
} });

// j24 — perfil de Jesus em close, luz dourada no rosto
registerShot('j24', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.07, ease.inOut(u)), x: lerp(10, -10, u) };
  backdrop(g, ['#0a0806', '#1a120a']);
  layer(g, cam, 0.3, g => { glow(g, E.W * 0.9, E.H * 0.3, 900, GOLD, 0.35); glow(g, E.W * 0.9, E.H * 0.3, 200, HOLY, 0.5); shafts(g, E.W * 1.05, E.H * 0.1, { count: 7, spread: 0.6, angle: Math.PI * 0.85, color: GOLD, a: 0.08, t }); });
  layer(g, cam, 1, g => jesusProfile(g, E.W * 0.42, E.H * 0.4, 230, { rim: GOLD, dir: [1, -0.2], rimW: 10, eye: 0.7, glowA: 1.2 }));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.4, speed: 15 });
} });

// j25 — "Tenho as chaves": close da mão de Jesus segurando chaves antigas, luz dourada, câmera aproxima
registerShot('j25', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.16, ease.out(u)), y: lerp(0, 20, u) };
  const [sx, sy] = shake(t, t > 0.25 && t < 0.7 ? 7 * (1 - (t - 0.25) / 0.45) : 0, 12);
  g.save(); g.translate(sx, sy);
  backdrop(g, ['#0c0804', '#2a1a0a', '#120a06']);
  layer(g, cam, 0.3, g => { glow(g, E.W * 0.55, E.H * 0.2, 1000, GOLD, 0.3 + 0.3 * ease.out(prog(t, 0.2, 0.8))); shafts(g, E.W * 0.55, -100, { count: 9, spread: 0.9, color: GOLD, a: 0.1, t }); });
  layer(g, cam, 1, g => { keyRing(g, E.W * 0.56, E.H * 0.42, 1.6, t, { sweep: ease.inOut(prog(t, 0.1, 1.3)), shine: 1, glowA: 1.3 }); fist(g, E.W * 0.56, E.H * 0.36, 1.05); });
  g.restore();
  if (t < 0.4) veil(g, '#fff2d0', 0.35 * (1 - t / 0.4) * prog(t, 0.25, 0.3), 'lighter');
  FX.dust(g, t, { count: 60, color: '#ffe2b0', a: 0.45, speed: 15 });
} });

// j26 — "da morte e do inferno": os portões monumentais se abrem com explosão de luz
registerShot('j26', { draw(g, t, info) {
  const u = t / info.dur, op = ease.inOut(prog(t, 0.05, 1.1)), cam = { z: lerp(1.0, 1.1, ease.in(u)) };
  const [sx, sy] = shake(t, 9 * (1 - u), 10);
  g.save(); g.translate(sx, sy);
  const { GY, CX } = gates(g, t, cam, { open: op * 0.8, burst: op, light: 0.6 });
  layer(g, cam, 0.9, g => jesus(g, t, { x: CX, y: GY + 30, s: 1.2, facing: -1, pose: RP.stand, rimC: HOLY, halo: 1.2 }));
  g.restore();
  FX.dust(g, t, { count: 70, color: '#ffe2b0', a: 0.4, speed: 50 });
} });
