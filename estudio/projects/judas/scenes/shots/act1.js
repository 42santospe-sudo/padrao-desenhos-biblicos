// act1.js — CENA 1: a grande pergunta (0:00–0:15)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { street, groundY } from '../sets/sets.js';
import { JUDAS, PRIEST, RP, rpAt, robed, profile, impact, coin, torch, embers, shafts, cloudBank } from '../cast.js';

// s01 — 3D: Jerusalem rooftops at night, low glide
registerShot('s01', {
  kind: '3d',
  init(T) {
    const M = mood('night'); const { THREE } = T; const r = rng(17);
    const st = T.stage({ mood: 'night', fov: 40, fog: [20, 95], fogColor: '#0d1426', keyPos: [18, 22, -30], keyIntensity: 2.6, ambient: 1.1, ambientSky: '#5a6a9a', keyColor: '#c8d2f0' });
    st.add(T.ground(200, 200, '#1a1816'));
    const stone = ['#8a8274', '#7a7264', '#9a8e7a', '#6e665a'];
    for (let i = 0; i < 260; i++) {
      const x = (r() - 0.5) * 70, z = -r() * 70 + 6; const w = 1.6 + r() * 2.6, d = 1.6 + r() * 2.6; if (Math.abs(x) - w / 2 < 1.4 && z > -45) continue;     // keep a street open
      if (z + d / 2 > 4) continue; const h = 1.2 + r() * 3.2 + (z < -40 ? 2 : 0);
      st.add(T.box(w, h, d, stone[i % 4], x, h / 2, z));
      if (r() < 0.08) st.add(T.sphere(Math.min(w, d) * 0.45, stone[(i + 1) % 4], x, h, z));
      if (r() < 0.35) { const win = T.windowPane(0.35, 0.5, { glowColor: M.practical, cols: 1, rows: 1, power: 1.25 }); win.position.set(x + (r() - 0.5) * w * 0.5, h * (0.3 + r() * 0.4), z + d / 2 + 0.01); st.add(win); }
    }
    // the temple on its platform in the distance
    st.add(T.box(26, 4, 14, '#5a5246', 0, 2, -58), T.box(10, 9, 8, '#7a6e5c', 0, 8.5, -58));
    for (let i = 0; i < 5; i++) { const L = new THREE.PointLight(0xff9a3a, 2.5, 7, 2); L.position.set((r() - 0.5) * 2, 1.2, -6 - i * 8); st.add(L); }
    const moon = T.sphere(2.6, T.basic('#ece6d6', { fog: false }), 30, 26, -88); st.add(moon);
    return { stage: st };
  },
  draw(s, t, info, T) {
    T.dolly(s.stage.camera, t, [[0, { pos: [-5, 11, 16], look: [0, 4, -58], fov: 40 }], [info.dur, { pos: [-1.5, 8.5, 6], look: [0, 6, -58], fov: 38 }]]);
  },
});

// s02 — Judas profile close-up, torch at right
registerShot('s02', { draw(g, t, info) {
  const cam = { z: 1 + 0.05 * ease.inOut(t / info.dur), x: lerp(0, 18, t / info.dur) };
  blurLayer(g, 12, g => street(g, t, { x: 300 }, { archOff: 140 }), cam, 0.5);
  veil(g, '#05060a', 0.35);
  const fl = 0.85 + 0.15 * noise(t * 7, 2);
  layer(g, cam, 0.6, g => { glow(g, E.W * 0.86, E.H * 0.35, 520 * fl, '#ff9a3a', 0.32); glow(g, E.W * 0.86, E.H * 0.35, 90, '#ffd080', 0.6 * fl); });
  layer(g, cam, 1, g => profile(g, E.W * 0.43, E.H * 0.42, 260, { rim: mix('#ffb35a', '#ffd890', 0.3 * fl), dir: [1, -0.25], rimW: 10, eye: 0.55, drop: 0.08 }));
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.35 });
} });

// s03 — insert: coins poured from a priest's pouch into Judas' open palm
function palm(g, x, y, s, rimC) {
  const sh = (c) => { g.fillStyle = c; g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.ellipse(0, 0, 150, 70, -0.08, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 4; i++) { g.save(); g.translate(110 + i * 4, -30 + i * 24); g.rotate(-0.35 + i * 0.1); g.beginPath(); g.ellipse(70, 0, 80, 20, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.save(); g.translate(-60, -60); g.rotate(-0.9); g.beginPath(); g.ellipse(50, 0, 70, 24, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.beginPath(); g.moveTo(-120, -50); g.quadraticCurveTo(-300, -70, -700, -110); g.lineTo(-700, 160); g.quadraticCurveTo(-300, 110, -110, 60); g.closePath(); g.fill();   // wrist + sleeve
    g.restore(); };
  sh(rimC); g.save(); g.translate(-3, 5); sh(S().ink); g.restore();
  }
registerShot('s03', { draw(g, t, info) {
  const cam = { z: 1 + 0.06 * ease.inOut(t / info.dur), x: 10 * t, y: -6 * t };
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.4), shade(M.wall, -0.4)]);
  layer(g, cam, 0.4, g => { glow(g, E.W * 0.7, E.H * 0.25, 800, '#ff9a3a', 0.22); blurLayer(g, 14, g => torch(g, E.W * 0.72, E.H * 0.3, t, 2, 5)); });
  const px = E.W * 0.47, py = E.H * 0.72;
  layer(g, cam, 1, g => {
    // pouch from the top right
    g.save(); g.translate(E.W * 0.7, E.H * 0.12); g.rotate(0.7 + 0.08 * Math.sin(t * 2));
    g.fillStyle = '#ffb35a'; g.beginPath(); g.ellipse(0, 0, 120, 90, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(-4, 4, 118, 88, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = S().ink; g.fillRect(-60, -200, 120, 140);   // priest's sleeve
    g.restore();
    // coins: emitted from the pouch mouth, fall into the palm
    const mouth = [E.W * 0.62, E.H * 0.26], r = rng(9);
    for (let i = 0; i < 30; i++) {
      const t0 = 0.15 + i * 0.045 + r() * 0.03, lt = t - t0; if (lt < 0) continue;
      const lx = px + 40 + (r() - 0.5) * 150, ly = py - 70 - (i % 6) * 6;
      const fall = Math.min(1, lt / 0.42), x = lerp(mouth[0], lx, fall), y = lerp(mouth[1], ly, fall * fall);
      coin(g, x, y, 16, fall < 1 ? lt * 14 + i : 1.35, { glint: fall >= 1 && Math.sin(t * 3 + i) > 0.85 ? 0.4 : 0.1 });
    }
    palm(g, px, py, 1.1, '#ffb35a');
  });
  blurLayer(g, 10, g => { g.fillStyle = alpha(S().ink, 0.9); g.beginPath(); g.ellipse(E.W * 0.08, E.H * 0.9, 380, 240, 0, 0, Math.PI * 2); g.fill(); }, cam, 1.7);
  FX.dust(g, t, { count: 50, color: '#ffd8a8', a: 0.4 });
} });

// s04 — Judas under a stone arch, head lowered, torch behind
registerShot('s04', { draw(g, t, info) {
  const cam = { z: lerp(1.04, 1.12, ease.inOut(t / info.dur)), x: lerp(-30, 10, t / info.dur) };
  const { GY, M } = street(g, t, cam, { archOff: -60, poolX: -40 });
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.47, y: GY + 150, s: 2.7, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.5, 'bow']], 1.0), who: JUDAS, rim: { color: '#ffb35a', dir: [0.4, -1], w: 5 } }));
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3 });
  blurLayer(g, 12, g => { g.fillStyle = shade(M.wall, -0.6); g.fillRect(E.W * 0.88, -100, 400, E.H + 200); }, cam, 1.6);
} });

// s05 — wide street, Judas walks alone
registerShot('s05', { draw(g, t, info) {
  const cam = { z: 1 + 0.04 * ease.inOut(t / info.dur), x: lerp(-60, 60, ease.inOut(t / info.dur)) };
  const { GY, M } = street(g, t, cam, {});
  const ph = t * Math.PI * 2 * 0.8;
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.3 + t * 95, y: GY + 20, s: 0.85, facing: 1, pose: RP.bow, who: JUDAS, walk: ph, rim: { color: '#ffb35a', dir: [0, -1], w: 4 } }));
  layer(g, cam, 1, g => FX.fog(g, GY - 40, 120, M.fog, 0.3));
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.25, speed: 30 });
} });

// s06 — heaven above, fire below, Judas between: CÉU OU INFERNO?
registerShot('s06', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.08, 1.0, ease.out(t / info.dur)), y: lerp(-20, 0, ease.out(t / info.dur)) };
  const gold = mood('golden');
  layer(g, cam, 0.1, g => {
    g.fillStyle = linGrad(g, 0, -200, 0, E.H + 200, ['#f2d08a', '#b07a3a', '#3a1a10', '#2a0806', '#5a1206']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    cloudBank(g, t, { y: E.H * 0.12, h: 200, count: 12, color: '#fff0c8', a: 0.35, seed: 3, drift: 6 });
    shafts(g, E.W * 0.5, -80, { count: 10, spread: 1.2, color: '#fff2d0', a: 0.12, t, len: E.H * 0.9 });
    glow(g, E.W / 2, E.H + 80, 900, '#ff3a10', 0.45);
  });
  layer(g, cam, 0.6, g => embers(g, t, { count: 90, area: [0, E.H * 0.5, E.W, E.H * 0.55], color: '#ff7a2a', speed: 70 }));
  const GY = E.H * 0.62;
  layer(g, cam, 0.8, g => { g.fillStyle = '#0a0606'; g.beginPath(); g.moveTo(-E.W, GY + 40); g.quadraticCurveTo(E.W * 0.5, GY - 30, E.W * 2, GY + 40); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); });
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.5, y: GY + 4, s: 1.05, facing: -1, pose: rpAt(t, [[0, 'bow'], [0.9, 'lookUp']], 0.9), who: JUDAS, rim: { color: '#ffe0a0', dir: [0, -1], w: 5 } }));
  const [sx, sy] = shake(t, t < 0.4 ? 6 * (1 - t / 0.4) : 0, 9);
  g.save(); g.translate(sx, sy);
  impact(g, T, { str: 'CÉU OU INFERNO?', at: 12.5, dur: 2.0, y: E.H * 0.82, size: 112, color: '#f6e2b0' });
  g.restore();
} });
