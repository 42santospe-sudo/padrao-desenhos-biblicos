// act2.js — véu do templo, terremoto, rochas, sepulcros abertos, santos, Jesus ressuscitado, cidade santa (0:24.6–0:43.9)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, shafts, cloudBank } from '../cast.js';
import { street, land } from '../sets/sets.js';
import { wt, JESUS, MOB, WARM, COLD, GOLD, DAWN, darkSky, sanctuary, boulder, tomb, tombHill, cityGate, saint, jesus } from '../pecas.js';

const slow = (t, d, a, b) => lerp(a, b, ease.inOut(clamp(t / d)));
const quakeCam = (t, amp, base = {}) => { const [x, y] = shake(t, amp, 8, 11); return { ...base, x: (base.x || 0) + x, y: (base.y || 0) + y }; };

// m12 — o véu do templo se rasga de cima a baixo; a luz atravessa
registerShot('m12', { draw(g, t, info) {
  const d = info.dur, T0 = info.shot.start, a = wt('rasga', T0) - T0 - 0.3, b = wt('baixo', T0) - T0 + 0.2;
  const tear = ease.out(prog(t, a, b));
  const cam = quakeCam(t, 5 * (1 - prog(t, 0, 1.2)) + 3 * Math.sin(prog(t, a, b) * Math.PI), { z: slow(t, d, 1.0, 1.1), y: slow(t, d, -30, 40) });
  sanctuary(g, t, cam, tear);
  FX.dust(g, t, { count: 50, color: '#ffe0b0', a: 0.3 });
} });

// m13 — a terra treme: rua de Jerusalém, pó caindo, pessoas assustadas
registerShot('m13', { draw(g, t, info) {
  const cam = quakeCam(t, 16, { z: 1.08 });
  const { GY } = street(g, t, cam, { archOff: 60 });
  veil(g, '#000', 0.3);
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.22, y: GY + 120, s: 2.0, facing: 1, pose: RP.grief, who: MOB(0), rim: { color: '#ff9a5a', dir: [0.4, -1], w: 5 } });
    robed(g, { x: E.W * 0.5, y: GY + 170, s: 2.3, facing: -1, pose: rpAt(t, [[0, 'stand'], [0.3, 'lookUp']], 0.3), who: MOB(3), rim: { color: '#ff9a5a', dir: [-0.4, -1], w: 5 } });
    robed(g, { x: E.W * 0.78, y: GY + 140, s: 2.1, facing: -1, pose: rpAt(t, [[0, 'bow'], [0.4, 'kneel']], 0.4), who: MOB(2), rim: { color: '#ff9a5a', dir: [-0.4, -1], w: 5 } });
  });
  const r = rng(4); for (let i = 0; i < 70; i++) { const x = r() * E.W, y = ((r() * E.H) + t * (300 + r() * 500)) % E.H; circle(g, x, y, 1.5 + r() * 3, alpha('#b8a888', 0.5)); }
  layer(g, cam, 1, g => FX.fog(g, GY - 80, 300, '#8a7a68', 0.25 + 0.1 * Math.sin(t * 9)));
} });

// m14 — uma rocha enorme racha e se parte ao meio
registerShot('m14', { draw(g, t, info) {
  const d = info.dur, crack = ease.out(prog(t, 0.1, 0.45)), k = ease.out(prog(t, 0.45, 1.1));
  const cam = quakeCam(t, 4 + 14 * (prog(t, 0.4, 0.6) - prog(t, 0.6, 1.2)), { z: slow(t, d, 1.0, 1.08) });
  darkSky(g, t, cam, 0.95);
  const GY = E.H * 0.82;
  layer(g, cam, 0.4, g => { FX.hills(g, { y: GY - 80, amp: 60, color: '#0c0d12', seed: 5, freq: 0.004 }); FX.fog(g, GY - 150, 200, '#1a1e2a', 0.4); });
  layer(g, cam, 1, g => {
    g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#16140f', '#050505']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    boulder(g, E.W * 0.5, GY + 30, 860, 560, crack, k, { rim: '#c8d2ea', seed: 8 });
    if (k > 0) { const r = rng(12); for (let i = 0; i < 60; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.4, sp = 300 + r() * 700, tt = t - 0.45; if (tt < 0) break; const x = E.W * 0.5 + Math.cos(a) * sp * tt, y = GY - 250 + Math.sin(a) * sp * tt + 900 * tt * tt; circle(g, x, y, 2 + r() * 6, alpha('#4a443a', 0.8 * (1 - prog(tt, 0.6, 1.4)))); } }
  });
  if (k > 0) layer(g, cam, 1.1, g => FX.fog(g, GY - 200, 300, '#6a6458', 0.35 * ease.out(prog(t, 0.45, 1.0))));
} });

// m15 — as pedras rolam e os sepulcros se abrem
registerShot('m15', { draw(g, t, info) {
  const d = info.dur, cam = quakeCam(t, 6 * (1 - prog(t, 0, 1.6)), { z: slow(t, d, 1.04, 1.12), x: slow(t, d, 20, -20) });
  const open = (i) => ease.inOut(prog(t, 0.05 + i * 0.22, 1.3 + i * 0.22));
  const { GY } = tombHill(g, t, cam, { sky: 'storm', open, inner: (i) => 0.25 * open(i) });
  const r = rng(6); layer(g, cam, 0.9, g => { for (let i = 0; i < 40; i++) { const x = r() * E.W, y = ((r() * E.H) + t * (200 + r() * 300)) % E.H; circle(g, x, y, 1.5 + r() * 2.5, alpha('#8a8070', 0.45)); } });
  layer(g, cam, 1, g => FX.fog(g, GY - 100, 260, '#5a5a62', 0.3 * ease.out(prog(t, 0.3, 1.5))));
} });

// m16 — dentro do túmulo aberto, uma luz suave e dourada
registerShot('m16', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.15, 1.3), x: slow(t, d, 30, -10) };
  const M = mood('storm'), GY = E.H * 0.9;
  backdrop(g, M.sky);
  layer(g, cam, 0.9, g => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#2a2620', '#14120f']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    tomb(g, E.W * 0.42, GY, 2.4, { open: 1, inner: ease.inOut(prog(t, 0, d)) * 0.9 + 0.1, rim: COLD });
    g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#1a1814', '#060605']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    FX.pool(g, E.W * 0.42, GY + 20, 340, 50, GOLD, 0.35 * prog(t, 0, d));
  });
  FX.dust(g, t, { count: 60, color: '#ffe8c0', a: 0.35 });
} });

// m17 — santos de roupas antigas de pé às portas dos sepulcros, em luz reverente
registerShot('m17', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), y: slow(t, d, 20, -10) };
  const { tombs } = tombHill(g, t, cam, { sky: 'storm', open: 1, inner: 0.9, rim: '#c8b890' });
  layer(g, cam, 0.55, g => tombs.forEach(([x, y, s], i) => {
    const appear = ease.out(prog(t, 0.2 + i * 0.35, 1.2 + i * 0.35));
    glow(g, x, y - 120 * s, 260 * s, GOLD, 0.22 * appear);
    saint(g, i, { x: x + 20 * s, y: y - 4, s: 0.62 * s, facing: i % 2 ? -1 : 1, pose: rpAt(t + i, [[0, 'bow'], [1.6 + i * 0.5, 'stand']], 0.8), alpha: appear });
  }));
  layer(g, cam, 0.7, g => shafts(g, E.W * 0.5, -120, { count: 8, spread: 1.1, color: '#ffe8c0', a: 0.05, t, len: E.H * 1.5 }));
  FX.dust(g, t, { count: 50, color: '#ffe8c0', a: 0.3 });
} });

// m18 — depois da ressurreição de Jesus: amanhecer, túmulo aberto e Jesus de pé na luz
registerShot('m18', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), x: slow(t, d, -30, 10) };
  const { GY } = tombHill(g, t, cam, { sky: 'dawn', city: true, open: 1, inner: 0.5, tombs: [[0.3, -20, 1.4]], cliffH: 600 });
  layer(g, cam, 0.7, g => { shafts(g, E.W * 0.8, E.H * 0.1, { count: 9, spread: 1.0, color: DAWN, a: 0.1, t, len: E.H * 1.6, angle: Math.PI * 0.62 }); glow(g, E.W * 0.64, GY - 180, 420, '#fff2d0', 0.3); });
  layer(g, cam, 0.8, g => jesus(g, { x: E.W * 0.64, y: GY + 60, s: 1.9, facing: -1, pose: rpAt(t, [[0, 'stand'], [0.9, 'bless']], 0.8), rimC: '#fff2d0', dir: [-0.6, -1] }));
  FX.dust(g, t, { count: 60, color: '#fff0d0', a: 0.35 });
} });

// m19 — eles entram na cidade santa: os santos passam pela porta de Jerusalém
registerShot('m19', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1) };
  const { GY } = cityGate(g, t, cam);
  layer(g, cam, 0.8, g => { for (let i = 0; i < 4; i++) { const p = t * 0.22 + i * 0.13; saint(g, i, { x: E.W * (0.5 + (i - 1.5) * 0.06), y: GY + 20 + (1 - p) * 140 - i * 6, s: 1.2 - p * 0.5 - i * 0.05, facing: i % 2 ? 1 : -1, pose: RP.stand, walk: t * 4 + i, rimC: DAWN, dir: [0, -1] }); } });
  layer(g, cam, 1, g => { robed(g, { x: E.W * 0.1, y: E.H * 1.04, s: 2.6, facing: 1, pose: RP.reach, who: MOB(1), rim: { color: DAWN, dir: [0.5, -1], w: 5 } }); robed(g, { x: E.W * 0.9, y: E.H * 1.06, s: 2.7, facing: -1, pose: RP.lookUp, who: MOB(4), rim: { color: DAWN, dir: [-0.5, -1], w: 5 } }); });
  FX.dust(g, t, { count: 40, color: '#ffe0b0', a: 0.3 });
} });

// m20 — e aparecem a muitas pessoas: moradores admirados veem os santos passarem
registerShot('m20', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.02, 1.1), x: slow(t, d, -40, 40) };
  const { GY } = street(g, t, cam, { archOff: 200, moonX: 0.2 });
  layer(g, cam, 0.85, g => {
    for (let i = 0; i < 2; i++) { glow(g, E.W * (0.42 + i * 0.16), GY - 40, 220, GOLD, 0.2); saint(g, i + 1, { x: E.W * (0.42 + i * 0.16) + t * 30, y: GY + 90, s: 1.7, facing: 1, pose: RP.stand, walk: t * 4 + i * 2, rimC: GOLD }); }
  });
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.13, y: E.H * 1.02, s: 2.5, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.6, 'reach']], 0.5), who: MOB(0), rim: { color: GOLD, dir: [0.5, -1], w: 5 } });
    robed(g, { x: E.W * 0.86, y: E.H * 1.0, s: 2.4, facing: -1, pose: rpAt(t, [[0, 'stand'], [0.9, 'grief']], 0.6), who: MOB(2), rim: { color: GOLD, dir: [-0.5, -1], w: 5 } });
    robed(g, { x: E.W * 0.97, y: E.H * 1.08, s: 2.6, facing: -1, pose: RP.lookUp, who: MOB(3), rim: { color: GOLD, dir: [-0.5, -1], w: 5 } });
  });
} });
