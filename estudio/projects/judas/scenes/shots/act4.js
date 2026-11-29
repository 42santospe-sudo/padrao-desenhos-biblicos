// act4.js — CENAS 4–6: o mistério, a reflexão, a pergunta (0:50–1:35)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land, oilLamp, groundY } from '../sets/sets.js';
import { JUDAS, RP, rpAt, robed, profile, impact, embers, shafts, cloudBank } from '../cast.js';
import { scroll } from './act3.js';

// dramatic sky only (clouds + piercing light); o.warm 0..1 moves from storm to gold
function sky(g, t, cam, o = {}) {
  const S1 = mood('storm'), G = mood('golden'), w = o.warm || 0;
  const cols = S1.sky.map((c, i) => mix(c, G.sky[Math.min(i + 1, G.sky.length - 1)], w));
  layer(g, cam, 0.05, g => { backdrop(g, cols); glow(g, E.W * (o.lx ?? 0.55), E.H * (o.ly ?? 0.25), 900, mix('#c8d2ea', '#ffd890', w), 0.3 * (o.light ?? 1)); glow(g, E.W * (o.lx ?? 0.55), E.H * (o.ly ?? 0.25), 200, '#fff6e0', 0.45 * (o.light ?? 1)); });
  layer(g, cam, 0.15, g => { cloudBank(g, t, { y: E.H * 0.1, h: 300, count: 18, color: mix('#121826', '#6a4a3a', w), seed: 51, drift: 14, light: mix('#c8d2ea', '#ffd890', w) }); shafts(g, E.W * (o.lx ?? 0.55), E.H * (o.ly ?? 0.25), { count: 12, spread: 1.1, color: mix('#dfe6ff', '#ffe2a8', w), a: 0.1 * (o.light ?? 1), t, len: E.H * 1.6 }); });
  layer(g, cam, 0.35, g => { cloudBank(g, t, { y: E.H * 0.55, h: 300, count: 16, color: mix('#0c101c', '#3a2a24', w), seed: 57, drift: 26, a: 0.95 }); cloudBank(g, t, { y: E.H * 0.95, h: 200, count: 14, color: mix('#080a12', '#2a1e1a', w), seed: 59, drift: 34, a: 1 }); });
}

// s19 — lone walk on a stormy ridge
registerShot('s19', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.05, ease.inOut(t / info.dur)), x: lerp(-40, 40, ease.inOut(t / info.dur)) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.35, sunX: 0.75, sunY: 0.2 });
  if (t > 0.5 && t < 0.62) veil(g, '#cfd8ff', 0.12, 'lighter');
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.25 + t * 70, y: GY + 32, s: 0.8, facing: 1, pose: RP.bow, who: JUDAS, walk: t * 4.6, rim: { color: '#c8d2ea', dir: [1, -0.6], w: 4 } }));
  FX.rain(g, t, { count: 120, a: 0.12, color: '#aab4d0', angle: 0.25 });
} });

// s20 — dense clouds, light tears through; O MISTÉRIO
registerShot('s20', { draw(g, t, info) {
  const cam = { z: lerp(1.08, 1.0, ease.out(t / info.dur)), y: lerp(60, -20, ease.inOut(t / info.dur)) };
  sky(g, t, cam, { warm: 0.05, light: lerp(0.4, 1, ease.inOut(prog(t, 0, 2.5))) });
  impact(g, info.globalT, { str: 'O MISTÉRIO', at: 54.2, dur: 2.8, y: E.H * 0.66, size: 124, color: '#e8e0cc', glowC: '#9fb2e0', shade: 0.7 });
} });

// s21 — standing on the hill, looking up into the wind
registerShot('s21', { draw(g, t, info) {
  const cam = { z: lerp(1.04, 1.12, ease.inOut(t / info.dur)), x: lerp(30, -20, t / info.dur) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.7, sunX: 0.62, sunY: 0.24, gy: -40 });
  layer(g, cam, 1, g => { g.fillStyle = shade(mood('storm').dark, -0.4); g.beginPath(); g.moveTo(E.W * 0.2, E.H + 50); g.quadraticCurveTo(E.W * 0.42, GY - 10, E.W * 0.7, E.H + 50); g.closePath(); g.fill();
    robed(g, { x: E.W * 0.44, y: GY + 18, s: 1.35, facing: 1, pose: rpAt(t, [[0, 'bow'], [1.0, 'lookUp']], 1.0), who: JUDAS, rim: { color: '#dfe6ff', dir: [0.6, -1], w: 5 } }); });
  FX.dust(g, t, { count: 40, color: '#cfd6ff', a: 0.25, speed: 120 });
} });

// s22 — the Scripture by lamplight; the lines fade (it does not describe)
registerShot('s22', { draw(g, t, info) {
  const cam = { z: lerp(1.05, 1.15, ease.inOut(t / info.dur)), r: 0.02 };
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.5), shade(M.wall, -0.6)]);
  layer(g, cam, 0.9, g => { g.fillStyle = shade(M.wall, -0.7); g.fillRect(-E.W, E.H * 0.5, E.W * 3, E.H); scroll(g, t, E.W * 0.46, E.H * 0.58, 1300, 1, { h: 360, seed: 8, fade: lerp(1, 0.15, ease.inOut(prog(t, 0.6, 2.0))), lit: 0.8 }); oilLamp(g, E.W * 0.12, E.H * 0.8, t, 2); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// s23 — empty sky, beams of light; SEU DESTINO?
registerShot('s23', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.06, ease.inOut(t / info.dur)), x: lerp(-30, 30, t / info.dur) };
  sky(g, t, cam, { warm: 0.25, light: 0.9, lx: 0.5, ly: 0.18 });
  impact(g, info.globalT, { str: 'SEU DESTINO?', at: 65.45, dur: 1.7, y: E.H * 0.66, size: 120, color: '#f4e6c8', shade: 0.7 });
} });

// s24 — contemplative dawn over the hills and the distant city
registerShot('s24', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.05, ease.inOut(t / info.dur)), x: lerp(-50, 20, ease.inOut(t / info.dur)) };
  land(g, t, cam, { sky: 'dawn', light: 0.8, sunX: 0.7, sunY: 0.42, city: true });
  FX.dust(g, t, { count: 30, color: '#ffd8a8', a: 0.2 });
} });

// s25 — Judas seated on a rock, watching the dawn
registerShot('s25', { draw(g, t, info) {
  const cam = { z: lerp(1.02, 1.08, ease.inOut(t / info.dur)), x: lerp(0, -30, t / info.dur) };
  const { GY, M } = land(g, t, cam, { sky: 'dawn', light: 0.9, sunX: 0.25, sunY: 0.4, city: false });
  layer(g, cam, 1, g => { g.fillStyle = shade(M.dark, -0.5); g.beginPath(); g.moveTo(E.W * 0.5, E.H + 60); g.quadraticCurveTo(E.W * 0.52, GY + 70, E.W * 0.64, GY + 60); g.quadraticCurveTo(E.W * 0.78, GY + 60, E.W * 0.84, E.H + 60); g.closePath(); g.fill();
    robed(g, { x: E.W * 0.66, y: GY + 64, s: 2.0, facing: -1, pose: RP.sitBow, who: JUDAS, rim: { color: '#ffc070', dir: [-1, -0.5], w: 6 } }); });
  FX.dust(g, t, { count: 30, color: '#ffd8a8', a: 0.22 });
} });

// s26 / s27 — close-up: cold guilt, then warm mercy
function closeBg(g, t, cam, warm) {
  backdrop(g, [mix('#05070c', '#1a1008', warm), mix('#0c1220', '#3a2210', warm)]);
  layer(g, cam, 0.4, g => { glow(g, E.W * 0.86, E.H * 0.3, 1000, mix('#5a72b0', '#ffc878', warm), 0.25 + 0.2 * warm); shafts(g, E.W * 0.95, -80, { count: 7, spread: 0.6, angle: Math.PI * 0.7, color: mix('#9fb2e0', '#ffe2a8', warm), a: 0.05 + 0.08 * warm, t, len: E.H * 1.8 }); });
}
registerShot('s26', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.0, 1.07, ease.inOut(t / info.dur)) };
  closeBg(g, t, cam, 0);
  layer(g, cam, 1, g => profile(g, E.W * 0.4, E.H * 0.43, 270, { rim: '#9fb2e0', dir: [1, -0.3], rimW: 7, eye: 0.3, drop: lerp(0.1, 0.32, ease.inOut(prog(T, 77.2, 78.4))) }));
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.22 });
  impact(g, T, { str: 'CULPA', at: 78.05, dur: 1.2, x: E.W * 0.72, y: E.H * 0.55, size: 130, color: '#dfe6f0', glowC: '#6a82c0' });
} });
registerShot('s27', { draw(g, t, info) {
  const T = info.globalT, w = ease.inOut(prog(t, 0, 1.6)), cam = { z: lerp(1.07, 1.12, ease.inOut(t / info.dur)) };
  closeBg(g, t, cam, w);
  layer(g, cam, 1, g => profile(g, E.W * 0.4, E.H * 0.43, 270, { rim: mix('#9fb2e0', '#ffd27a', w), dir: [1, -0.3], rimW: lerp(7, 11, w), eye: lerp(0.3, 0.7, w), drop: lerp(0.32, 0.0, ease.inOut(prog(t, 0.2, 2.0))) }));
  layer(g, cam, 1.2, g => glow(g, E.W * 0.62, E.H * 0.3, 700, '#ffd890', 0.22 * w));
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3 });
  impact(g, T, { str: 'MISERICÓRDIA', at: 79.95, dur: 2.2, x: E.W * 0.74, y: E.H * 0.86, size: 84, color: '#f6e2b0', shade: 0.6 });
} });

// s28 — golden clouds, the camera rises; E VOCÊ?
registerShot('s28', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.06, ease.inOut(t / info.dur)), y: lerp(80, -40, ease.inOut(t / info.dur)) };
  sky(g, t, cam, { warm: 0.85, light: 0.75, lx: 0.5, ly: 0.18 });
  impact(g, info.globalT, { str: 'E VOCÊ?', at: 83.45, dur: 4.4, y: E.H * 0.64, size: 140, color: '#fff0cc', shade: 0.8 });
} });

// s29 — finale: golden light over the ancient city; AMÉM; fade out
registerShot('s29', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.08, ease.inOut(t / info.dur)), y: lerp(0, -20, t / info.dur) };
  land(g, t, cam, { sky: 'golden', light: 1.1, sunX: 0.5, sunY: 0.3, city: true });
  impact(g, info.globalT, { str: 'AMÉM', at: 90.55, dur: 3.2, y: E.H * 0.7, size: 160, color: '#fff0cc', track: 0.7, shade: 0.7 });
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3 });
} });
