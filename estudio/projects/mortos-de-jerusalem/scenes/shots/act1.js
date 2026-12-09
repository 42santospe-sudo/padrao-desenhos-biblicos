// act1.js — gancho, crucificação, escuridão, morte de Jesus, "tudo desaba" (0:00–0:24.6)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, shafts, cloudBank } from '../cast.js';
import { SOLDIER, helmet, spear } from '../kit.js';
import { wt, JESUS, MOB, WARM, COLD, GOLD, darkSky, cityFar, crucified, golgotha, tomb, tombHill, centurion } from '../pecas.js';

const slow = (t, d, a, b) => lerp(a, b, ease.inOut(clamp(t / d)));
const sol = (g, o) => { const h = robed(g, { who: SOLDIER, rim: { color: o.rimC || COLD, dir: [0.3, -1], w: 4 }, ...o }); helmet(g, h, o.rimC || COLD); if (o.spear) spear(g, o.x + (o.facing ?? 1) * 30 * o.s, o.y, 330 * o.s, o.rimC || COLD); return h; };

// m01 — 3D: vale de sepulcros cavados na rocha, Jerusalém no alto, céu de tempestade
registerShot('m01', {
  kind: '3d',
  init(T) {
    const { THREE } = T; const r = rng(29);
    const st = T.stage({ mood: 'storm', fov: 38, fog: [12, 70], fogColor: '#1a2030', keyPos: [4, 26, 18], keyIntensity: 3.8, ambient: 2.2, ambientSky: '#7a86a8', keyColor: '#b8c4e0' });
    st.add(T.ground(200, 200, '#16140f'));
    const rock = ['#6a6050', '#5a5244', '#756a58', '#524a3e'], black = T.basic('#020203');
    // paredões de rocha irregular dos dois lados do vale, com sepulcros talhados
    const boulder = (rad, color, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), T.mat(color, { flat: true })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = m.receiveShadow = true; return m; };
    for (const side of [-1, 1]) for (let i = 0; i < 22; i++) {
      const z = -3 - i * 3.2; st.add(boulder(3.2 + r() * 1.5, rock[i % 4], side * (9 + r() * 1.5), 2 + r() * 3, z, 1, 1.3 + r() * 0.6, 1.1));
      if (r() < 0.6) st.add(boulder(2 + r(), rock[(i + 1) % 4], side * (8 + r() * 2), 6.5 + r() * 2, z + r() * 2, 1, 1, 1));
      if (i % 3 === 1 && i < 16) {
        const x = side * 6.2; st.add(T.box(0.6, 3.2, 3.0, rock[(i + 2) % 4], x + side * 0.2, 1.6, z));
        const door = T.box(0.08, 1.6, 1.2, black, x - side * 0.12, 0.8, z); st.add(door);
        const stone = T.cyl(1.05, 1.05, 0.4, rock[(i + 1) % 4], x - side * 0.35, 1.05, z + 1.4 + (i === 7 ? 0.9 : 0), 24); stone.rotation.z = Math.PI / 2; st.add(stone);
      }
    }
    // muralha e cidade no alto, ao fundo
    st.add(T.box(60, 6, 3, '#3a362e', 0, 11, -72));
    for (let i = 0; i < 40; i++) { const w = 1.5 + r() * 2.5, h = 1 + r() * 3; st.add(T.box(w, h, 2, '#34302a', (r() - 0.5) * 56, 14 + h / 2, -74 - r() * 6)); }
    st.add(T.box(14, 3, 8, '#4a4438', 6, 15.5, -78), T.box(5, 7, 4, '#5a5244', 6, 20, -78));
    // pedras soltas no chão
    for (let i = 0; i < 30; i++) { const s = 0.2 + r() * 0.7; st.add(T.box(s, s * 0.7, s, rock[i % 4], (r() - 0.5) * 10, s * 0.35, 4 - r() * 50)); }
    for (let i = 0; i < 3; i++) { const L = new THREE.PointLight(0xffb060, 1.6, 6, 2); L.position.set(i % 2 ? 5 : -5, 1.0, -6 - i * 12); st.add(L); }
    return { stage: st };
  },
  draw(s, t, info, T) {
    T.dolly(s.stage.camera, t, [[0, { pos: [0.4, 2.4, 8], look: [0, 3.5, -60], fov: 42 }], [info.dur + 0.5, { pos: [0, 2.8, 2], look: [-1, 4.5, -60], fov: 40 }]]);
  },
});

// m02 — encosta de sepulcros, névoa, composição ampla e misteriosa
registerShot('m02', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), x: slow(t, d, -40, 40) };
  tombHill(g, t, cam, { sky: 'storm', open: (i) => (i === 1 ? 0.18 : 0) });
  layer(g, cam, 1, g => FX.fog(g, E.H * 0.7, 260, '#4a5468', 0.3));
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2 });
} });

// m03 — aproximação de um túmulo entreaberto
registerShot('m03', { draw(g, t, info) {
  const d = info.dur, z = slow(t, d, 1.0, 1.5), cam = { z, x: slow(t, d, 0, 20), y: slow(t, d, 0, 40) };
  const M = mood('storm'), GY = E.H * 0.86;
  backdrop(g, M.sky);
  layer(g, cam, 0.9, g => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#2a2620', '#14120f']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 4; const r = rng(13); for (let i = 0; i < 22; i++) { const x0 = r() * E.W, y0 = r() * GY; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 100 + r() * 260, y0 + (r() - 0.5) * 40); g.stroke(); }
    tomb(g, E.W * 0.46, GY, 2.1, { open: lerp(0.2, 0.24, ease.inOut(prog(t, 0.3, 1.8))), rim: COLD });
    g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#1a1814', '#060605']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    // fresta escura: um fio de luz fria vindo de fora toca a borda da pedra
    glow(g, E.W * 0.58, E.H * 0.6, 420, '#9fb2e0', 0.12);
  });
  layer(g, cam, 1.1, g => FX.fog(g, E.H * 0.65, 400, '#3a4258', 0.35));
  FX.dust(g, t, { count: 50, color: '#cfd6ff', a: 0.25 });
} });

// m04 — do Gólgota: Jerusalém ao fundo, três cruzes em silhueta
registerShot('m04', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.06), x: slow(t, d, 60, -20) };
  golgotha(g, t, cam, { dark: 0.15, hillY: 60, crossS: 0.42, jesusX: 0.72, sideDX: 190, cityY: 80, cityS: 1.1, templeX: 0.32, gy: 40 });
  layer(g, cam, 1, g => { for (let i = 0; i < 3; i++) robed(g, { x: E.W * (0.08 + i * 0.07), y: E.H * 1.02, s: 1.7, facing: 1, pose: i === 1 ? RP.bow : RP.stand, who: MOB(i), rim: { color: '#ffc890', dir: [0.4, -1], w: 4 } }); });
  FX.dust(g, t, { count: 30, color: '#ffe0b0', a: 0.2 });
} });

// m05 — Jesus pregado na cruz; soldados com lanças; pessoas à distância
registerShot('m05', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.05, 1.14), y: slow(t, d, 20, -20) };
  const { GY, top, hx } = golgotha(g, t, cam, { dark: 0.22, hillY: 240, crossS: 0.95, sideDX: 380, city: true, cityY: 40, templeX: 0.18 });
  layer(g, cam, 0.8, g => {
    sol(g, { x: hx - 220, y: top + 200, s: 1.4, facing: 1, pose: RP.stand, spear: true, rimC: '#ffc890' });
    sol(g, { x: hx + 250, y: top + 210, s: 1.45, facing: -1, pose: RP.lookUp, spear: true, rimC: '#ffc890' });
  });
  layer(g, cam, 1, g => { for (let i = 0; i < 3; i++) robed(g, { x: E.W * (0.82 + i * 0.06), y: E.H * 1.0 + i * 8, s: 1.9, facing: -1, pose: i === 0 ? RP.grief : RP.bow, who: MOB(i + 1), rim: { color: '#ffc890', dir: [-0.3, -1], w: 4 } }); });
} });

// m06 — desde o meio-dia: o céu escurece aos poucos sobre a cidade
registerShot('m06', { draw(g, t, info) {
  const d = info.dur, k = slow(t, d, 0.05, 0.95), cam = { z: slow(t, d, 1.0, 1.1) };
  darkSky(g, t * 2.2, cam, k, { sunX: 0.62, sunY: 0.22 });
  const GY = E.H * 0.82;
  layer(g, cam, 0.35, g => { cityFar(g, GY, { color: mix('#2a2826', '#06070a', k), win: '#ffb35a', lit: 0.05 + k * 0.3, s: 1.5, templeX: E.W * 0.45, templeGlow: 0.15 * k }); g.fillStyle = mix('#1a1714', '#040405', k); g.fillRect(-E.W, GY + 40, E.W * 3, E.H); });
  layer(g, cam, 0.5, g => FX.fog(g, GY - 120, 260, mix('#6a5a50', '#141822', k), 0.4));
  veil(g, '#000', 0.25 * k);
} });

// m07 — três da tarde: as três cruzes contra a tempestade
registerShot('m07', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.06), x: slow(t, d, -30, 0) };
  golgotha(g, t, cam, { dark: 0.92, hillY: 180, crossS: 0.8, sideDX: 340, city: false, drop: 0.2 });
  if (t > 0.5 && t < 0.62) veil(g, '#cfd8ff', 0.1, 'lighter');
  FX.dust(g, t, { count: 30, color: '#9fb2e0', a: 0.2 });
} });

// m08 — close: Jesus ergue a cabeça ao céu e dá um grande brado (contraluz, respeitoso)
registerShot('m08', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), y: slow(t, d, 30, 0) };
  darkSky(g, t, cam, 0.9, { sunX: 0.5, sunY: 0.1 });
  layer(g, cam, 0.1, g => { glow(g, E.W * 0.5, E.H * 0.15, 600, '#9fb2e0', 0.18); shafts(g, E.W * 0.5, -80, { count: 6, spread: 0.4, color: '#c8d2f0', a: 0.05, t, len: E.H * 1.2 }); });
  const up = ease.out(prog(t, 0.0, 0.6)) * (1 - ease.inOut(prog(t, d - 0.3, d + 0.3)) * 0.4);
  layer(g, cam, 1, g => crucified(g, E.W * 0.5, E.H * 1.36, 2.6, { jesus: true, rim: '#c8d2f0', dir: [0.5, -1], rimW: 7, up, drop: 0, light: 0.8 }));
  FX.dust(g, t, { count: 40, color: '#c8d2f0', a: 0.25 });
} });

// m09 — entrega o espírito: a cabeça se inclina e a luz se apaga devagar
registerShot('m09', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.08, 1.16), y: slow(t, d, 0, 20) };
  const drop = ease.inOut(prog(t, 0.3, 1.6)), fade = ease.inOut(prog(t, 0.6, d));
  darkSky(g, t, cam, 0.92 + fade * 0.08, { sunX: 0.5, sunY: 0.1 });
  layer(g, cam, 0.1, g => glow(g, E.W * 0.5, E.H * 0.15, 600, '#9fb2e0', 0.18 * (1 - fade)));
  layer(g, cam, 1, g => crucified(g, E.W * 0.5, E.H * 1.36, 2.6, { jesus: true, rim: mix('#c8d2f0', '#4a5470', fade), dir: [0.5, -1], rimW: 7, up: 0.3 * (1 - drop), drop, light: 0.8 * (1 - fade) }));
  veil(g, '#000', 0.35 * fade);
} });

// m10 — naquele exato momento: silêncio; plano geral da cruz, poeira suspensa
registerShot('m10', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.12) };
  golgotha(g, t * 0.2, cam, { dark: 0.97, hillY: 200, crossS: 0.85, sideDX: 340, city: false, drop: 1, light: 0 });
  FX.dust(g, t * 0.2, { count: 60, color: '#9fb2e0', a: 0.25 });
  veil(g, '#000', 0.15);
} });

// m11 — tudo desaba: relâmpago e tremor
registerShot('m11', { draw(g, t, info) {
  const d = info.dur, [sx, sy] = shake(t, 26 * (1 - prog(t, 0.6, d)), 9, 7), cam = { z: 1.12, x: sx, y: sy };
  golgotha(g, t, cam, { dark: 0.97, hillY: 200, crossS: 0.85, sideDX: 340, city: false, drop: 1, light: 0, rim: '#dfe4f0' });
  if (t < 0.5) { FX.lightning(g, { x1: E.W * 0.26, y1: 0, x2: E.W * 0.18, y2: E.H * 0.55, seed: 3, a: 1 - prog(t, 0.1, 0.5) }); veil(g, '#dfe4ff', 0.35 * (1 - prog(t, 0, 0.4)), 'lighter'); }
  layer(g, cam, 1, g => { const r = rng(9); for (let i = 0; i < 40; i++) { const x = r() * E.W, y = (r() * E.H * 0.6 + t * 600 * (0.5 + r())) % E.H; circle(g, x, y, 2 + r() * 3, alpha('#8a8070', 0.6)); } });
} });
