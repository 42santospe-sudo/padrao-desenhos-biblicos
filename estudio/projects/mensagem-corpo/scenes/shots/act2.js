// act2.js — coração, cérebro, lágrima, obra da criação, nervo vago, templo (0:26–0:52)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, ring, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { wt, ICE, ICE2, GOLD, WARM, PERSON, PRAY, labVoid, bodyGhost, bodyPts, spineSide, ribcage, heart, beat, brain, organs, vagusPaths, nerves, neon, partial, pointAt, tearDrop, robed, RP, profile, impact, refLabel, shafts, cloudBank, embers } from '../anat.js';

// m10 — o coração bate sozinho
registerShot('m10', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, pb = beat(t, 66, 0.1), cam = { z: lerp(1.05, 1.16, ease.inOut(t / d)) + 0.01 * pb, x: lerp(-20, 20, t / d) };
  labVoid(g, t, cam, { color: '#8a2a2a', dust: '#ffd0c0', grid: false, light: 0.8 + pb });
  layer(g, cam, 0.5, g => { g.save(); g.globalAlpha = 0.5; FX.rings(g, E.W * 0.5, E.H * 0.52, t, { count: 3, r0: 260, r1: 620, color: '#ff8a6a', a: 0.15, speed: 66 / 60 }); g.restore(); });
  layer(g, cam, 1, g => heart(g, E.W * 0.5, E.H * 0.56, 1.45, t, { pulse: pb }));
  // traçado de ECG no rodapé
  g.save(); g.globalCompositeOperation = 'lighter'; const pts = [];
  for (let x = 0; x <= E.W; x += 6) { const tt = t - (E.W - x) / 900; const b = beat(tt, 66, 0.1); pts.push([x, E.H * 0.9 - b * 90 + (b > 0.5 ? Math.sin(x) * 6 : 0)]); }
  neon(g, pts, 1.8, '#ff7a5a', 0.7); g.restore();
} });

// m11 — o cérebro continua trabalhando
registerShot('m11', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.14, ease.inOut(t / d)), x: lerp(30, -20, t / d), y: lerp(10, -10, t / d) };
  labVoid(g, t, cam, { color: '#4a5ab8', light: 1.2 });
  layer(g, cam, 1, g => brain(g, E.W * 0.5, E.H * 0.47, 330, t, { sparks: ease.out(prog(t, 0.1, 1)) }));
} });

// m12 — enquanto você dorme: pessoa deitada à luz da lua, a mente acesa
registerShot('m12', { draw(g, t, info) {
  const d = info.dur, M = mood('night'), cam = { z: lerp(1.35, 1.48, ease.inOut(t / d)), x: lerp(-330, -300, t / d), y: lerp(-30, -50, t / d) };
  backdrop(g, [shade(M.dark, -0.3), shade(M.wall, -0.25)]);
  // janela com lua
  layer(g, cam, 0.4, g => { const wx = E.W * 0.78, wy = E.H * 0.3; g.save(); g.beginPath(); g.rect(wx - 140, wy - 180, 280, 360); g.clip(); backdrop(g, M.sky); FX.stars(g, t, { count: 40, area: [wx - 140, wy - 180, 280, 360] }); FX.moon(g, wx + 40, wy - 60, 46); g.restore(); g.strokeStyle = shade(M.wall, -0.6); g.lineWidth = 14; g.strokeRect(wx - 140, wy - 180, 280, 360); g.beginPath(); g.moveTo(wx, wy - 180); g.lineTo(wx, wy + 180); g.stroke(); FX.lightCone(g, wx, wy, { angle: Math.PI * 0.78, spread: 0.6, len: 1400, color: '#a8b8ff', a: 0.14 }); });
  // cama: pessoa deitada de lado sob o cobertor, cabeça no travesseiro; a mente segue acesa
  layer(g, cam, 1, g => {
    const by = E.H * 0.74, hx = E.W * 0.3, hy = by - 120, br = Math.sin(t * 1.3) * 4, rim = '#a8b8ff';
    g.fillStyle = '#0a0b14'; g.fillRect(-200, by, E.W + 400, 500);
    g.fillStyle = '#20233a'; g.beginPath(); g.ellipse(hx - 30, by - 40, 190, 60, -0.05, 0, Math.PI * 2); g.fill();
    g.strokeStyle = alpha(rim, 0.35); g.lineWidth = 3; g.beginPath(); g.ellipse(hx - 30, by - 40, 190, 60, -0.05, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    // cabeça + cabelo
    circle(g, hx, hy, 78, alpha(rim, 0.55)); circle(g, hx + 3, hy + 4, 76, '#07080e');
    g.fillStyle = '#07080e'; g.beginPath(); g.ellipse(hx - 40, hy - 10, 70, 82, 0.3, 0, Math.PI * 2); g.fill();
    // cobertor
    const blanket = (gg) => { gg.beginPath(); gg.moveTo(hx + 40, by + 20); gg.quadraticCurveTo(hx + 40, hy + 40, hx + 140, hy + 20 - br); gg.quadraticCurveTo(E.W * 0.55, hy - 40 - br, E.W * 0.72, hy + 10); gg.quadraticCurveTo(E.W * 0.9, hy + 30, E.W * 1.1, hy + 50); gg.lineTo(E.W * 1.1, by + 40); gg.closePath(); };
    g.fillStyle = linGrad(g, 0, hy - 60, 0, by, ['#2c3254', '#121428']); blanket(g); g.fill();
    g.strokeStyle = alpha(rim, 0.5); g.lineWidth = 3; blanket(g); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; for (const k of [0.3, 0.5, 0.7]) { g.beginPath(); g.moveTo(E.W * (0.35 + k * 0.5), hy + 10); g.quadraticCurveTo(E.W * (0.38 + k * 0.5), by - 60, E.W * (0.34 + k * 0.5), by + 20); g.stroke(); }
    // a mente acesa, em holograma sobre a cabeça
    brain(g, hx - 6, hy - 6, 56, t, { color: '#c8d4ff', sparks: 1 });
    glow(g, hx, hy, 220, '#8fa8ff', 0.18 + 0.06 * Math.sin(t * 3));
  });
} });

// m13 — e até suas lágrimas: uma lágrima escorre no rosto
registerShot('m13', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(-10, 20, t / d) };
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.4), shade(M.wall, -0.3)]);
  layer(g, cam, 0.4, g => { glow(g, E.W * 0.85, E.H * 0.3, 700, '#ffb35a', 0.25); });
  const cx = E.W * 0.42, cy = E.H * 0.42, r = 270;
  layer(g, cam, 1, g => {
    profile(g, cx, cy, r, { rim: '#ffd09a', dir: [1, -0.3], rimW: 10, mantle: '#3a3a4a', eye: 0.8, drop: 0.05 });
    const path = [[0.62, -0.08], [0.74, 0.05], [0.8, 0.3], [0.86, 0.6], [0.84, 0.95], [0.78, 1.08]].map(([x, y]) => [cx + x * r, cy + y * r]);
    const k = ease.inOut(prog(t, 0.2, d - 0.1)), p = pointAt(path, k);
    neon(g, partial(path, k), 2, '#e8f2ff', 0.45);
    tearDrop(g, p[0], p[1], 14, { stretch: 1.2 });
  });
} });

// m14 — câmera lenta: a lágrima cai (composição muda com a emoção)
registerShot('m14', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.06, t / d) };
  backdrop(g, ['#05060c', '#0e1020', '#1a1424']);
  layer(g, cam, 0.3, g => { const r = rng(8); for (let i = 0; i < 16; i++) { const x = r() * E.W, y = r() * E.H, s = 30 + r() * 90; glow(g, x, y, s, [WARM, ICE, '#ff9a8a'][i % 3], 0.12 + 0.08 * Math.sin(t + i)); } });
  const y = lerp(E.H * 0.18, E.H * 0.62, ease.inOut(t / d)), x = E.W * 0.5;
  layer(g, cam, 1, g => {
    tearDrop(g, x, y, 90, { stretch: 1.06 + 0.04 * Math.sin(t * 3) });
    // cristais (a composição muda)
    g.save(); g.globalCompositeOperation = 'lighter'; const r = rng(3);
    for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, dd = r() * 55, px = x + Math.cos(a) * dd, py = y + 10 + Math.sin(a) * dd * 0.8; const f = 0.5 + 0.5 * Math.sin(t * 2 + i); FX.sparkle(g, px, py, 6 + 6 * f, i % 2 ? '#ffffff' : GOLD, 0.5 * f); }
    g.restore();
  });
  // superfície embaixo: anéis quando a gota se aproxima
  const sy = E.H * 0.86; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, sy - 4, 0, E.H, [alpha(ICE, 0.12), alpha(ICE, 0)]); g.fillRect(0, sy, E.W, E.H - sy); g.restore();
  if (t > d - 0.9) { const k = (t - (d - 0.9)) / 0.9; for (let i = 0; i < 3; i++) { const q = clamp(k - i * 0.2); if (q <= 0) continue; g.save(); g.strokeStyle = alpha('#dfeaff', 0.5 * (1 - q)); g.lineWidth = 2; g.beginPath(); g.ellipse(x, sy, 40 + q * 400, 8 + q * 60, 0, 0, Math.PI * 2); g.stroke(); g.restore(); } }
} });

// m15 — seu corpo é uma verdadeira obra da criação (SALMO 139:14)
registerShot('m15', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.15, 1.0, ease.out(t / d)), y: lerp(-30, 0, t / d) };
  labVoid(g, t, cam, { color: '#8a6a3a', dust: '#ffe8c8', light: 1.3 });
  const u = 112, cx = E.W * 0.5, top = E.H * 0.5 - 4 * u;
  layer(g, cam, 0.3, g => { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(GOLD, 0.25); g.lineWidth = 2; g.beginPath(); g.arc(cx, top + 4 * u, 4.6 * u, 0, Math.PI * 2 * ease.inOut(prog(t, 0, 2))); g.stroke(); g.strokeRect(cx - 4 * u, top - 0.2 * u, 8 * u * ease.inOut(prog(t, 0.4, 2)), 8.4 * u); g.restore(); });
  layer(g, cam, 1, g => {
    bodyGhost(g, cx, top, u, { color: mix(ICE, GOLD, 0.6) });
    organs(g, cx, top, u, { color: mix(ICE, GOLD, 0.5), a: 0.7 });
    ribcage(g, cx, top, u, 12, { color: ICE, lit: GOLD });
    heart(g, cx + 0.12 * u, top + 2.35 * u, 0.12, t, { holo: 0.6 });
    brain(g, cx, top + 0.42 * u, 0.32 * u, t, { color: '#e8d8b8', sparks: 0.6 });
  });
  impact(g, T, { str: 'OBRA DA CRIAÇÃO', at: wt('obra', 37), dur: 1.4, y: E.H * 0.86, size: 80, shade: 0.6 });
  refLabel(g, T, { str: 'SALMOS 139:14', at: info.shot.start + 0.3, dur: 2.2 });
} });

// m16 — o nervo vago: do cérebro aos órgãos
registerShot('m16', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.35, ease.inOut(t / d)), y: lerp(-80, 40, ease.inOut(t / d)) };
  labVoid(g, t, cam, {});
  const u = 118, cx = E.W * 0.5, top = E.H * 0.5 - 4 * u;
  layer(g, cam, 1, g => {
    bodyGhost(g, cx, top, u, { a: 0.8 });
    nerves(g, cx, top, u, ease.out(prog(t, 0, 1.4)));
    organs(g, cx, top, u, { a: 0.6 });
    brain(g, cx, top + 0.42 * u, 0.32 * u, t, { sparks: 0.8 });
    const V = vagusPaths(cx, top, u), k = ease.inOut(prog(t, wt('vago', 40) - info.shot.start - 0.3, d - 0.4));
    for (const p of [V.left, V.right]) neon(g, partial(p, k), 3.2, GOLD, 1);
    for (const p of [V.lungL, V.lungR, V.heart]) neon(g, partial(p, clamp(k * 2 - 1)), 2.2, GOLD, 0.9);
    const tip = pointAt(V.right, k); glow(g, tip[0], tip[1], 40, '#fff2c8', 0.8);
  });
  impact(g, T, { str: 'NERVO VAGO', at: wt('nervo', 40), dur: 2.2, y: E.H * 0.42, size: 84, x: E.W * 0.22 });
} });

// m17 — ajuda a controlar funções importantes: impulsos chegam a cada órgão
registerShot('m17', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(2.0, 2.15, ease.inOut(t / d)), y: lerp(-40, 20, t / d) };
  labVoid(g, t, cam, {});
  const u = 118, cx = E.W * 0.5, top = E.H * 0.5 - 4 * u;
  const hb = beat(t, 66), hl = { lungL: 0.4 + 0.4 * Math.sin(t * 1.6), lungR: 0.4 + 0.4 * Math.sin(t * 1.6), stomach: clamp((t - 1.0) * 2) * 0.8, gut: clamp((t - 1.6) * 2) * 0.7, liver: clamp((t - 2.0) * 2) * 0.6 };
  layer(g, cam, 1, g => {
    bodyGhost(g, cx, top, u, { a: 0.6 });
    organs(g, cx, top, u, { hl });
    heart(g, cx + 0.12 * u, top + 2.35 * u, 0.12, t, { holo: 0.3, pulse: hb });
    const V = vagusPaths(cx, top, u);
    for (const p of [V.left, V.right, V.lungL, V.lungR, V.heart]) neon(g, p, 2.6, GOLD, 0.8);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [p, sp, n] of [[V.left, 0.5, 3], [V.right, 0.55, 3], [V.lungL, 1.2, 1], [V.lungR, 1.2, 1], [V.heart, 1.4, 1]]) for (let i = 0; i < n; i++) { const q = (t * sp + i / n) % 1, P = pointAt(p, q); glow(g, P[0], P[1], 22, '#fff4d8', 0.9); }
    g.restore();
  });
} });

// m18 — o corpo é templo do Espírito Santo: pessoa em oração na luz da janela
registerShot('m18', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, M = mood('interiorWarm'), cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(-30, 10, t / d) };
  backdrop(g, [shade(M.dark, -0.3), shade(M.wall, -0.15)]);
  const GY = E.H * 0.8, wx = E.W * 0.7, wy = E.H * 0.3;
  layer(g, cam, 0.5, g => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(M.wall, -0.5), shade(M.wall, 0)]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    g.save(); g.beginPath(); g.moveTo(wx - 120, wy + 200); g.lineTo(wx - 120, wy - 100); g.arc(wx, wy - 100, 120, Math.PI, 0); g.lineTo(wx + 120, wy + 200); g.closePath(); g.clip(); backdrop(g, ['#ffe8c0', '#ffd090', '#f0b070']); glow(g, wx, wy, 300, '#ffffff', 0.6); g.restore();
    g.fillStyle = shade(M.wall, -0.6); g.fillRect(wx - 6, wy - 220, 12, 420); g.fillRect(wx - 120, wy + 40, 240, 10);
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0.1), shade(M.floor, -0.6)]); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.pool(g, E.W * 0.42, GY + 30, 420, 60, '#ffd890', 0.25); });
  shafts(g, wx, wy - 40, { count: 7, spread: 0.32, angle: Math.PI * 0.72, color: '#ffe2a8', a: 0.12, t, len: E.H * 1.3 });
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.4, y: GY + 10, s: 2.0, facing: 1, pose: PRAY, who: PERSON, rim: { color: '#ffd890', dir: [1, -0.6], w: 5 } });
    glow(g, E.W * 0.4 + 30, GY - 210, 220, GOLD, 0.25 * ease.inOut(prog(t, 1.5, 2.5)));
  });
  FX.dust(g, t, { count: 70, color: '#ffe2b8', a: 0.4, area: [E.W * 0.3, 0, E.W * 0.6, E.H] });
  impact(g, T, { str: 'TEMPLO', at: wt('templo', 48), dur: 1.4, y: E.H * 0.16, size: 110, x: E.W * 0.36 });
  refLabel(g, T, { str: '1 CORÍNTIOS 6:19', at: info.shot.start + 0.4, dur: 2.6 });
} });
