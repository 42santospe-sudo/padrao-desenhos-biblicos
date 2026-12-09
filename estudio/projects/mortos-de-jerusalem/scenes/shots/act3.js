// act3.js — o centurião, o mistério (só Mateus conta), encerramento ao amanhecer (0:43.9–fim)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, shafts, cloudBank } from '../cast.js';
import { land, oilLamp } from '../sets/sets.js';
import { wt, JESUS, MOB, WARM, COLD, GOLD, DAWN, darkSky, cityFar, crucified, golgotha, tombHill, centurion, centurionProfile, scroll, jesus } from '../pecas.js';

const slow = (t, d, a, b) => lerp(a, b, ease.inOut(clamp(t / d)));
const desk = (g, t, cam) => {
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.4), shade(M.wall, -0.5)]);
  layer(g, cam, 0.4, g => glow(g, E.W * 0.84, E.H * 0.6, 700, '#ff9a3a', 0.16));
  layer(g, cam, 0.9, g => { g.fillStyle = linGrad(g, 0, E.H * 0.5, 0, E.H, [shade(M.wall, -0.55), shade(M.wall, -0.8)]); g.fillRect(-E.W, E.H * 0.52, E.W * 3, E.H); oilLamp(g, E.W * 0.86, E.H * 0.8, t, 4); });
};

// m21 — o centurião ao pé da cruz, olhando para cima
registerShot('m21', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, -20, 20) };
  const { top, hx } = golgotha(g, t, cam, { dark: 0.85, hillY: 300, crossS: 1.0, sideDX: 420, city: false, drop: 1, light: 0.2, jesusX: 0.6 });
  layer(g, cam, 1, g => centurion(g, { x: E.W * 0.2, y: E.H * 1.04, s: 2.9, facing: 1, pose: RP.lookUp, spear: true, rimC: '#c8d2ea', dir: [0.6, -1] }));
  FX.dust(g, t, { count: 40, color: '#c8d2ea', a: 0.22 });
} });

// m22 — close do perfil do centurião: espanto e reverência
registerShot('m22', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), x: slow(t, d, -10, 10) };
  blurLayer(g, 14, g => golgotha(g, t, {}, { dark: 0.85, hillY: 300, crossS: 1.0, sideDX: 420, city: false, drop: 1, jesusX: 0.78 }), cam, 0.4);
  veil(g, '#04060c', 0.4);
  layer(g, cam, 1, g => { glow(g, E.W * 0.85, E.H * 0.25, 700, '#9fb2e0', 0.2); centurionProfile(g, E.W * 0.4, E.H * 0.46, 210, { rim: '#c8d2ea', dir: [1, -0.5], rimW: 9, tilt: lerp(-0.05, -0.16, ease.inOut(prog(t, 0.2, 1.6))), eye: 0.7 }); });
  FX.dust(g, t, { count: 40, color: '#cfd6ff', a: 0.25 });
} });

// m23 — "verdadeiramente este era": Jesus na cruz em contraluz; uma fresta de luz abre nas nuvens
registerShot('m23', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, 20, -10) }, open = ease.inOut(prog(t, 0.2, d));
  darkSky(g, t, cam, 0.92 - open * 0.12, { sunX: 0.5, sunY: 0.05 });
  layer(g, cam, 0.1, g => { glow(g, E.W * 0.5, E.H * 0.05, 700, GOLD, 0.25 * open); shafts(g, E.W * 0.5, -100, { count: 9, spread: 0.6, color: '#ffe8c0', a: 0.08 * open, t, len: E.H * 1.4 }); });
  layer(g, cam, 1, g => crucified(g, E.W * 0.5, E.H * 1.36, 2.6, { jesus: true, rim: mix('#c8d2f0', '#ffe0b0', open), dir: [0, -1], rimW: 6, drop: 1, light: 0.4 + open * 0.5 }));
  FX.dust(g, t, { count: 40, color: '#ffe8c0', a: 0.25 });
} });

// m24 — "Filho de Deus": o centurião baixa a lança e a cabeça diante da cruz
registerShot('m24', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.06, 1.12) }, k = ease.inOut(prog(t, 0.1, 1.2));
  golgotha(g, t, cam, { dark: 0.78, hillY: 280, crossS: 1.0, sideDX: 420, city: false, drop: 1, light: 0.5, jesusX: 0.58, rim: '#e8d8b8' });
  layer(g, cam, 1, g => centurion(g, { x: E.W * 0.24, y: E.H * 1.03, s: 2.8, facing: 1, pose: rpAt(t, [[0, 'lookUp'], [0.3, 'bow']], 0.9), spear: true, spearLean: -0.5 * k, rimC: '#e8d8b8', dir: [0.6, -1] }));
} });

// m25 — só o Evangelho de Mateus conta essa história: pergaminho aberto à luz da lamparina
registerShot('m25', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.12), r: -0.03, x: slow(t, d, 0, 40) };
  desk(g, t, cam);
  layer(g, cam, 0.9, g => scroll(g, t, E.W * 0.47, E.H * 0.62, 1300, lerp(0.12, 1, ease.out(prog(t, 0.05, 1.4))), { h: 340, seed: 27 }));
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// m26 — quem eram essas pessoas? os túmulos abertos, à noite, na névoa
registerShot('m26', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), x: slow(t, d, 40, -40) };
  const { GY } = tombHill(g, t, cam, { sky: 'night', open: 1, inner: 0 });
  layer(g, cam, 1, g => FX.fog(g, GY - 160, 320, '#3a4258', 0.4));
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2 });
} });

// m27 — o que aconteceu com elas depois? Jerusalém adormecida ao longe, névoa sobre o vale
registerShot('m27', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.08, 1.0), y: slow(t, d, 0, -20) };
  const { GY } = land(g, t, cam, { sky: 'night' });
  layer(g, cam, 0.3, g => cityFar(g, GY - 120, { color: '#0e1018', win: '#ffb35a', lit: 0.18, s: 1.1, templeX: E.W * 0.55, towers: [0.15, 0.85] }));
  layer(g, cam, 0.5, g => FX.fog(g, GY - 120, 300, '#2a3248', 0.5));
  FX.dust(g, t, { count: 20, color: '#cfd6ff', a: 0.15 });
} });

// m28 — a Bíblia não diz: o pergaminho se enrola devagar; a lamparina tremula
registerShot('m28', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.12, 1.18), r: -0.03, x: 40 };
  desk(g, t, cam);
  layer(g, cam, 0.9, g => scroll(g, t, E.W * 0.47, E.H * 0.62, 1300, lerp(1, 0.08, ease.inOut(prog(t, 0.2, d))), { h: 340, seed: 27, lit: 1 - prog(t, 0, d) * 0.6 }));
  veil(g, '#000', 0.3 * prog(t, 0.5, d));
} });

// m29 — se você crê que Jesus venceu a morte: amanhecer nas colinas, Jesus ressuscitado
registerShot('m29', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, 20, -10) };
  const { GY, sunX, sunY } = land(g, t, cam, { sky: 'dawn', light: 1.2, sunX: 0.68, sunY: 0.42, city: true });
  layer(g, cam, 0.8, g => { glow(g, E.W * 0.42, GY - 120, 360, '#fff2d0', 0.25); jesus(g, { x: E.W * 0.42, y: GY + 40, s: 1.7, facing: 1, pose: rpAt(t, [[0, 'stand'], [1.0, 'bless']], 0.9), rimC: '#fff2d0', dir: [0.7, -1] }); });
  FX.dust(g, t, { count: 60, color: '#fff0d0', a: 0.35 });
} });

// m30 — Jesus contra o sol nascente, raios de luz; fim em esperança
registerShot('m30', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.14), y: slow(t, d, 0, -30) };
  const { GY } = land(g, t, cam, { sky: 'dawn', light: 1.5, sunX: 0.5, sunY: 0.5, gy: 60 });
  layer(g, cam, 0.5, g => shafts(g, E.W * 0.5, E.H * 0.5, { count: 14, spread: 6.28, color: '#ffe8b0', a: 0.07, t, len: E.H * 1.2 }));
  layer(g, cam, 0.9, g => jesus(g, { x: E.W * 0.5, y: GY + 70, s: 2.1, facing: 1, pose: RP.stand, rimC: '#fff4dc', dir: [0, -1], glowA: 2 }));
  FX.dust(g, t, { count: 70, color: '#fff0d0', a: 0.35 });
  veil(g, '#ffe8c0', 0.08 * prog(t, 2, d), 'lighter');
} });
