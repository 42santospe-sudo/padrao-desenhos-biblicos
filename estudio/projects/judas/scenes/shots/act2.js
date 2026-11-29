// act2.js — CENA 2: a traição / o arrependimento (0:15–0:30)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { temple, brazier, groundY } from '../sets/sets.js';
import { JUDAS, PRIEST, RP, rpAt, robed, profile, impact, refLabel, coin, coinPile, embers } from '../cast.js';

const WARM = '#ffb35a';

// s07 — temple courtyard establishing; MATEUS 27
registerShot('s07', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.06, ease.inOut(t / info.dur)), x: lerp(-80, 0, ease.inOut(t / info.dur)) };
  const { GY, M, bx } = temple(g, t, cam, { brazierX: 200 });
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.22 + t * 40, y: GY + 60, s: 0.95, facing: 1, pose: RP.bow, who: JUDAS, walk: t * 5, rim: { color: WARM, dir: [1, -0.3] } });
    robed(g, { x: E.W * 0.68, y: GY + 40, s: 0.9, facing: -1, pose: RP.stand, who: PRIEST, rim: { color: WARM, dir: [-1, -0.3] } });
    robed(g, { x: E.W * 0.76, y: GY + 30, s: 0.86, facing: -1, pose: RP.stand, who: PRIEST, rim: { color: WARM, dir: [-1, -0.3] }, dim: 0.2 });
  });
  layer(g, cam, 1, g => embers(g, t, { count: 30, area: [bx - 300, GY - 500, 600, 500], speed: 60 }));
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3 });
  refLabel(g, info.globalT, { str: 'MATEUS 27', at: 16.2, dur: 1.0 });
} });

// s08 — realisation: hands to his face
registerShot('s08', { draw(g, t, info) {
  const cam = { z: lerp(1.05, 1.13, ease.inOut(t / info.dur)), x: 30 };
  const { GY } = temple(g, t, cam, { brazierX: 420, colOff: 120 });
  const T = info.globalT, k = prog(T, 18.3, 18.9);
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.4, y: GY + 210, s: 2.6, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.9, 'grief']], 0.7), who: JUDAS, rim: { color: WARM, dir: [1, -0.4], w: 6 } }));
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3 });
  veil(g, '#000', 0.12 * k);
} });

// s09 — profile close-up, head sinks (angustiado)
registerShot('s09', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.02, 1.1, ease.inOut(t / info.dur)), y: lerp(0, 14, t / info.dur) };
  blurLayer(g, 14, g => temple(g, t, { x: 200 }, { brazierX: 560 }), cam, 0.5);
  veil(g, '#05060a', 0.45);
  const drop = lerp(0.05, 0.42, ease.inOut(prog(T, 20.4, 21.6)));
  layer(g, cam, 1, g => profile(g, E.W * 0.45, E.H * 0.42, 270, { rim: WARM, dir: [1, -0.2], rimW: 9, eye: 0.35, drop }));
  FX.dust(g, t, { count: 30, color: '#ffcf9a', a: 0.3 });
} });

// s10 — the coins thrown: they fly in and scatter on the stone floor; 30 MOEDAS
registerShot('s10', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.0, 1.08, ease.out(t / info.dur)) };
  const [sx, sy] = shake(t, t > 0.55 && t < 0.9 ? 5 : 0, 11);
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.5), shade(M.floor, -0.2)]);
  layer(g, { ...cam, x: sx, y: sy }, 0.9, g => {
    // stone floor in perspective
    const fy = E.H * 0.38; g.fillStyle = linGrad(g, 0, fy, 0, E.H, [shade(M.floor, -0.5), shade(M.floor, 0.1)]); g.fillRect(-E.W, fy, E.W * 3, E.H);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let i = -12; i < 14; i++) { g.beginPath(); g.moveTo(E.W / 2 + i * 70, fy); g.lineTo(E.W / 2 + i * 260, E.H + 100); g.stroke(); }
    for (let j = 0; j < 8; j++) { const y = fy + (E.H - fy) * (j / 8) ** 1.6; g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); }
    FX.pool(g, E.W * 0.55, E.H * 0.72, 700, 180, WARM, 0.22);
    // coins: launched from the left, bounce and spread
    const r = rng(33);
    for (let i = 0; i < 30; i++) {
      const t0 = 0.2 + r() * 0.25, lt = Math.max(0, t - t0);
      const tx = E.W * (0.3 + r() * 0.55), ty = E.H * (0.55 + r() * 0.35);
      const fly = clamp(lt / 0.4), bounce = Math.max(0, lt - 0.4);
      const x = lerp(-150, tx, ease.out(fly)) + bounce * (r() - 0.5) * 60, hgt = fly < 1 ? Math.sin(fly * Math.PI) * 260 : Math.abs(Math.sin(bounce * 9)) * 40 * Math.exp(-bounce * 5);
      if (t < t0) continue;
      coin(g, x, ty - hgt, 19, fly < 1 || bounce < 0.6 ? lt * 16 + i : 1.4, { glint: Math.sin(t * 4 + i) > 0.8 ? 0.4 : 0.05 });
    }
  });
  blurLayer(g, 12, g => { g.fillStyle = alpha(S().ink, 0.92); g.beginPath(); g.ellipse(E.W * 0.95, E.H * 0.1, 420, 300, 0, 0, Math.PI * 2); g.fill(); }, cam, 1.7);
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.35 });
  impact(g, T, { str: '30 MOEDAS', at: 22.75, dur: 1.0, y: E.H * 0.2, size: 120 });
} });

// s11 — before the priests: "traí sangue inocente"
registerShot('s11', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.05, ease.inOut(t / info.dur)), x: lerp(20, -20, t / info.dur) };
  const { GY } = temple(g, t, cam, { brazierX: 60, colOff: -200 });
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.68, y: GY + 90, s: 1.5, facing: -1, pose: RP.stand, who: PRIEST, rim: { color: WARM, dir: [-1, -0.3] } });
    robed(g, { x: E.W * 0.8, y: GY + 70, s: 1.4, facing: -1, pose: RP.stand, who: PRIEST, rim: { color: WARM, dir: [-1, -0.3] }, dim: 0.15 });
    robed(g, { x: E.W * 0.3, y: GY + 110, s: 1.65, facing: 1, pose: rpAt(t, [[0, 'give'], [1.2, 'bow']], 0.8), who: JUDAS, rim: { color: WARM, dir: [1, -0.4], w: 5 } });
  });
  blurLayer(g, 12, g => { g.fillStyle = shade(mood('interiorWarm').wall, -0.6); g.fillRect(-200, -100, 300, E.H + 200); }, cam, 1.6);
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3 });
} });

// s12 — kneeling alone among the coins; ARREPENDIMENTO?
registerShot('s12', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.0, 1.12, ease.inOut(t / info.dur)), y: lerp(0, 20, t / info.dur) };
  const { GY } = temple(g, t, cam, { brazierX: 620, colOff: 300 });
  veil(g, '#05060a', 0.25);
  layer(g, cam, 1, g => {
    coinPile(g, E.W * 0.6, GY + 120, 30, 260, t, { seed: 5, size: 13 });
    robed(g, { x: E.W * 0.42, y: GY + 120, s: 1.5, facing: 1, pose: RP.kneel, who: JUDAS, rim: { color: WARM, dir: [1, -0.5], w: 5 } });
  });
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3 });
  impact(g, T, { str: 'ARREPENDIMENTO?', at: 27.55, dur: 2.3, y: E.H * 0.2, size: 104 });
} });
