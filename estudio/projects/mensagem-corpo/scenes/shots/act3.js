// act3.js — ressurreição, números, propósito, cruz e Jesus Cristo (0:52–1:21)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { wt, ICE, ICE2, GOLD, WARM, PERSON, OPEN, labVoid, bodyGhost, bodyPts, spineSide, ribcage, heart, brain, organs, vagusPaths, nerves, neon, smooth, tomb, cross, dawnHill, bigNum, robed, RP, impact, refLabel, shafts, cloudBank, embers, JESUS } from '../anat.js';

// m19 — Jesus ressuscitou ao terceiro dia: a pedra rola, a luz sai do túmulo
registerShot('m19', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(0, -20, t / d) };
  const D = mood('dusk');
  layer(g, cam, 0.05, g => { backdrop(g, ['#0a1020', '#2a2a3e', '#6a4a40', '#b07a4a']); glow(g, E.W * 0.8, E.H * 0.62, 600, '#ffb870', 0.25); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.2, h: 200, count: 12, color: '#1a1a28', seed: 7, drift: 8 }));
  const open = ease.inOut(prog(t, 0.1, 1.6)), L = ease.inOut(prog(t, 0.4, 1.8));
  layer(g, cam, 0.7, g => { tomb(g, E.W * 0.45, E.H * 0.86, 0.95, t, { open, light: L }); });
  layer(g, cam, 0.9, g => { g.fillStyle = '#0a0806'; g.fillRect(-E.W, E.H * 0.86, E.W * 3, E.H); FX.pool(g, E.W * 0.45, E.H * 0.87, 500, 50, '#ffe2a8', 0.4 * L); for (let i = 0; i < 14; i++) FX.tree(g, -60 + i * (E.W + 120) / 13 + (i % 2) * 30, E.H * 0.98, 0.5 + (i % 3) * 0.15, '#06050a'); });
  if (t < 1.8) veil(g, '#fff0d0', 0.08 * Math.sin(prog(t, 0.4, 1.8) * Math.PI), 'lighter');
  impact(g, T, { str: '3º DIA', at: wt('terceiro', 52), dur: 1.0, y: E.H * 0.16, size: 120 });
  refLabel(g, T, { str: 'MATEUS 28:6', at: info.shot.start + 0.3, dur: 1.8 });
} });

// m20 — a morte não tem a palavra final: Jesus de pé diante do túmulo aberto, na luz
registerShot('m20', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.12, 1.0, ease.out(t / d)), x: lerp(30, 0, t / d) };
  layer(g, cam, 0.05, g => { backdrop(g, ['#1a2236', '#6a5a5a', '#d8a060', '#f6d898']); glow(g, E.W * 0.5, E.H * 0.6, 900, '#ffd890', 0.35); });
  layer(g, cam, 0.12, g => { cloudBank(g, t, { y: E.H * 0.2, h: 200, count: 12, color: '#3a3040', light: '#ffd890', seed: 9, drift: 8 }); shafts(g, E.W * 0.5, E.H * 0.05, { count: 8, spread: 0.6, color: '#fff0c8', a: 0.08, t }); });
  layer(g, cam, 0.5, g => tomb(g, E.W * 0.74, E.H * 0.9, 0.7, t, { open: 1, light: 0.7 }));
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, E.H * 0.86, 0, E.H, ['#1a120e', '#050304']); g.fillRect(-E.W, E.H * 0.86, E.W * 3, E.H); });
  layer(g, cam, 1, g => { glow(g, E.W * 0.38, E.H * 0.55, 520, '#fff2d0', 0.3); robed(g, { x: E.W * 0.38, y: E.H * 0.9, s: 2.5, facing: 1, pose: RP.bless, who: JESUS, rim: { color: '#fff2d0', dir: [0, -1], w: 6 }, glowA: 2.2 }); });
  FX.dust(g, t, { count: 60, color: '#fff0c8', a: 0.4 });
} });

// números dourados flutuando no cosmos (m21 e m25); fade = dissolver em luz
function numbers(g, t, d, o = {}) {
  const items = [['33', 0.26, 0.42, 230, 0.4], ['12', 0.72, 0.34, 190, 0.7], ['3', 0.52, 0.7, 160, 1.0]];
  for (const [s, x, y, sz, ph] of items) {
    const a = ease.out(prog(t, ph * 0.6, ph * 0.6 + 0.8)) * (1 - (o.fade || 0)), dx = Math.sin(t * 0.5 + ph * 7) * 20, dy = Math.cos(t * 0.4 + ph * 5) * 14 - t * 8;
    bigNum(g, s, E.W * x + dx, E.H * y + dy, sz, a);
    if (o.fade) { const r = rng(ph * 100); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const k = o.fade, px = E.W * x + (r() - 0.5) * sz + dx, py = E.H * y + (r() - 0.5) * sz * 0.6 + dy - k * (80 + r() * 260); circle(g, px, py, 1.5 + r() * 2.5, alpha(GOLD, (1 - k) * 0.9 * Math.min(1, k * 4))); } g.restore(); }
  }
}
// m21 — talvez esses números sejam coincidências
registerShot('m21', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.08, t / d) };
  layer(g, cam, 0.05, g => { backdrop(g, ['#02040a', '#070d1c', '#0c1428']); FX.stars(g, t, { count: 260, area: [0, 0, E.W, E.H], seed: 13 }); });
  layer(g, cam, 0.6, g => numbers(g, t, d));
} });

// m22 — mas existe algo que não podemos ignorar: as estrelas formam um corpo humano
registerShot('m22', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.08, 1.16, t / d) };
  layer(g, cam, 0.05, g => { backdrop(g, ['#02040a', '#070d1c', '#0c1428']); FX.stars(g, t, { count: 260, area: [0, 0, E.W, E.H], seed: 13 }); glow(g, E.W / 2, E.H / 2, 700, '#3a5a9a', 0.2); });
  const u = 112, cx = E.W / 2, top = E.H / 2 - 4 * u, pts = bodyPts(cx, top, u), k = ease.inOut(prog(t, 0.2, d - 0.3));
  layer(g, cam, 1, g => {
    const n = Math.floor(pts.length * k); const sub = pts.slice(0, Math.max(2, n));
    neon(g, sub, 1.2, ICE, 0.6);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i += 2) { circle(g, pts[i][0], pts[i][1], 3, '#ffffff'); glow(g, pts[i][0], pts[i][1], 16, ICE, 0.6); } g.restore();
    if (k > 0.8) { g.save(); g.globalAlpha = (k - 0.8) * 5; g.strokeStyle = alpha(ICE, 0.6); g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, top + 0.5 * u, 0.36 * u, 0.48 * u, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
  });
  impact(g, info.globalT, { str: 'NÃO PODEMOS IGNORAR', at: wt('ignorar', 59) - 0.3, dur: 0.9, y: E.H * 0.9, size: 60 });
} });

// m23 — a beleza e a complexidade da criação: todos os sistemas acesos juntos
registerShot('m23', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.25, 1.0, ease.out(t / d)) };
  labVoid(g, t, cam, { color: '#6a5a3a', dust: '#ffe8c8', light: 1.4, grid: false });
  layer(g, cam, 0.06, g => FX.stars(g, t, { count: 160, area: [0, 0, E.W, E.H], seed: 2 }));
  const u = 112, cx = E.W / 2, top = E.H / 2 - 4 * u;
  layer(g, cam, 1, g => {
    bodyGhost(g, cx, top, u, { color: mix(ICE, GOLD, 0.5) });
    nerves(g, cx, top, u, 1, { color: ICE });
    organs(g, cx, top, u, { a: 0.7 });
    ribcage(g, cx, top, u, 12, {});
    heart(g, cx + 0.12 * u, top + 2.35 * u, 0.12, t, { holo: 0.4 });
    brain(g, cx, top + 0.42 * u, 0.32 * u, t, { color: '#e8d8b8', sparks: 0.8 });
    const V = vagusPaths(cx, top, u); for (const p of [V.left, V.right]) neon(g, p, 2.4, GOLD, 0.8);
  });
} });

// m24 — você não foi criado sem propósito: pessoa no monte ao amanhecer
registerShot('m24', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(-30, 10, t / d) };
  const { GY } = dawnHill(g, t, cam, { sunX: 0.66, sunY: 0.56, light: ease.out(prog(t, 0, 1.5)) });
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.4, y: GY - 10, s: 1.5, facing: 1, pose: RP.lookUp, who: PERSON, rim: { color: '#ffd890', dir: [1, -0.4], w: 5 } }));
  FX.dust(g, t, { count: 40, color: '#ffe2b8', a: 0.35 });
  impact(g, T, { str: 'PROPÓSITO', at: wt('proposito', 65), dur: 1.0, y: E.H * 0.2, size: 110 });
} });

// m25 — a maior mensagem não está nos números: os números se desfazem em luz
registerShot('m25', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, t / d) };
  layer(g, cam, 0.05, g => { backdrop(g, ['#02040a', '#0a0e1c', '#1a1424']); FX.stars(g, t, { count: 200, area: [0, 0, E.W, E.H], seed: 13 }); glow(g, E.W / 2, E.H * 1.1, 900, '#ffb870', 0.25 * ease.inOut(t / d)); });
  layer(g, cam, 0.6, g => numbers(g, t + 2, d, { fade: ease.inOut(prog(t, 0.8, d - 0.2)) }));
} });

// m26 — revelada no amor daquele que entregou a própria vida: a cruz ao amanhecer
registerShot('m26', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.14, ease.inOut(t / d)), y: lerp(0, -20, t / d) };
  const { GY, sx, sy } = dawnHill(g, t, cam, { sunX: 0.5, sunY: 0.5, light: lerp(0.6, 1, t / d) });
  layer(g, cam, 0.9, g => { glow(g, E.W / 2, GY - 260, 500, '#fff2d0', 0.25); cross(g, E.W / 2, GY - 40, 560, '#ffe2a8'); });
  FX.dust(g, t, { count: 50, color: '#ffe2b8', a: 0.4 });
  refLabel(g, T, { str: 'JOÃO 15:13', at: wt('entregou', 72), dur: 2.0 });
} });

// m27 — Jesus Cristo: em pé no monte iluminado, braços abertos; título final
registerShot('m27', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.12, 1.0, ease.out(t / d)), y: lerp(-20, 10, t / d) };
  const { GY } = dawnHill(g, t, cam, { sunX: 0.5, sunY: 0.44, light: 1, gy: 0.78 });
  const op = ease.inOut(prog(t, 0.2, 1.6));
  layer(g, cam, 1, g => {
    glow(g, E.W / 2, GY - 300, 700, '#fff4d8', 0.3);
    robed(g, { x: E.W / 2, y: GY - 10, s: 1.9, facing: 1, pose: { ...RP.stand, hF: [lerp(16, 70, op), lerp(-104, -170, op)], hB: [lerp(-12, -60, op), lerp(-104, -168, op)], lean: -0.04 * op, drop: -6 * op }, who: JESUS, rim: { color: '#fff2d0', dir: [0, -1], w: 6 }, glowA: 2.4 });
  });
  FX.dust(g, t, { count: 70, color: '#fff0c8', a: 0.45 });
  embers(g, t, { count: 30, color: '#ffe2a8', speed: 25 });
  impact(g, T, { str: 'JESUS CRISTO', at: wt('jesus', 75), dur: d - 1.0, y: E.H * 0.2, size: 120, shade: 0.4 });
} });
