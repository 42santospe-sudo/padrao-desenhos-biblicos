// act1.js — CENA 1 (gancho) e CENA 2 (os três dias)
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { JESUS, DISCIPLE, RP, rpAt, robed, shafts, cloudBank, land, oilLamp, jesus, tomb, cross, strata, hideout, desk, candle, codex, GOLD, HOLY, fade } from '../kit.js';
import { scroll } from './_util.js';

// j01 — 3D: portões monumentais de pedra na névoa, Jesus pequeno diante deles, luz celestial distante
registerShot('j01', {
  kind: '3d',
  init(T) {
    const { THREE } = T; const r = rng(23);
    const st = T.stage({ mood: 'night', fov: 34, fog: [24, 130], fogColor: '#121828', sky: ['#04050a', '#0e1424', '#2a3450'], keyPos: [14, 30, 20], keyColor: '#c8d2f0', keyIntensity: 3.2, ambient: 1.4, ambientSky: '#6a7aa8', bloom: 0.8 });
    st.add(T.ground(200, 200, '#14141a'));
    const stone = T.mat('#5a5862'), dark = T.mat('#1e1c22'), iron = T.mat('#2a2a30', { metalness: 0.5, roughness: 0.6 });
    // pilares, arquitrave e folhas do portão
    for (const sd of [-1, 1]) { st.add(T.box(3.2, 22, 3.2, stone, sd * 6.6, 11, -26)); st.add(T.box(4, 1.2, 4, dark, sd * 6.6, 0.6, -26)); st.add(T.box(4, 1.2, 4, dark, sd * 6.6, 22.4, -26)); }
    st.add(T.box(18, 3, 4, stone, 0, 24, -26), T.box(20, 1, 4.6, dark, 0, 22.2, -26));
    for (const sd of [-1, 1]) { const leaf = T.box(5, 19, 0.6, T.mat('#221e24'), sd * 2.52, 9.5, -26); st.add(leaf); for (const y of [2, 7, 12, 17]) st.add(T.box(5, 0.5, 0.75, iron, sd * 2.52, y, -26)); }
    // fresta de luz entre as folhas
    const slit = T.plane(0.08, 18.5, T.basic('#fff2d0', { fog: false })); slit.position.set(0, 9.4, -25.6); st.add(slit);
    // degraus
    for (let i = 0; i < 5; i++) st.add(T.box(22 + i * 3, 0.4, 2, dark, 0, 0.2 + (4 - i) * 0.4 - 1.6 + 1.6, -22.5 + i * 2 - 0.0));
    // rochedos laterais
    for (let i = 0; i < 70; i++) { const sd = i % 2 ? 1 : -1, x = sd * (10 + r() * 22), z = -10 - r() * 50, h = 6 + r() * 26, w = 3 + r() * 7; const b = T.box(w, h, w, dark, x, h / 2, z); b.rotation.y = r() * 3; st.add(b); }
    // luz celestial distante no alto
    const halo = T.sphere(3, T.basic('#fff6e0', { fog: false })); halo.position.set(0, 52, -90); st.add(halo);
    for (let i = 0; i < 5; i++) { const sh = T.shaft(3 + i * 1.2, 60, '#dfe6ff', 0.05); sh.position.set((i - 2) * 2.2, 26, -40); sh.rotation.z = (i - 2) * 0.06; st.add(sh); }
    // Jesus: silhueta (túnica clara, manto azul) de costas para a câmera
    const J = new THREE.Group();
    J.add(T.cone(0.42, 1.5, T.mat('#7a705c'), 0, 0.75, 0, 18)); J.add(T.cyl(0.16, 0.3, 0.5, T.mat(JESUS.mantle), 0, 1.5, 0, 16));
    J.add(T.sphere(0.14, T.mat('#2a2018'), 0, 1.88, 0)); const cape = T.cone(0.46, 1.3, T.mat(JESUS.mantle), 0, 0.95, -0.06, 18); cape.scale.set(1, 1, 0.7); J.add(cape);
    J.position.set(0, 0, -15); J.scale.set(1.5, 1.5, 1.5); st.add(J);
    const jl = new THREE.PointLight(0xffd890, 3, 5, 1.8); jl.position.set(0, 2.2, -14.2); st.add(jl);
    const back = T.plane(3.6, 5, T.basic('#ffe8b8', { fog: false, transparent: true, opacity: 0.0 })); st.add(back);
    const gl = new THREE.PointLight(0xdfe6ff, 60, 50, 1.2); gl.position.set(0, 16, -14); st.add(gl); for (const sd of [-1, 1]) { const tl = new THREE.PointLight(0xff9a4a, 8, 12, 1.8); tl.position.set(sd * 6.6, 4, -22.5); st.add(tl); st.add(T.sphere(0.35, T.basic('#ffd080'), sd * 6.6, 4, -24.2)); }
    return { stage: st, J };
  },
  draw(s, t, info, T) {
    T.dolly(s.stage.camera, t, [[0, { pos: [0, 3.0, 22], look: [0, 10, -26], fov: 40 }], [info.dur, { pos: [0, 2.4, 10], look: [0, 9, -26], fov: 38 }]]);
  },
  overlay(g, t, info) {
    glow(g, E.W / 2, E.H * 0.62, 160, GOLD, 0.25);
    FX.dust(g, t, { count: 60, color: '#cfd6ff', a: 0.3, speed: 14 });
    FX.fog(g, E.H * 0.62, 400, '#2a3248', 0.35);
  },
});

// j02 — cruz vazia no alto da colina ao entardecer
registerShot('j02', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(u)), x: lerp(-40, 30, ease.inOut(u)) };
  const { GY, M } = land(g, t, cam, { sky: 'dawn', light: 0.9, sunX: 0.7, sunY: 0.46, gy: 40 });
  layer(g, cam, 0.8, g => { g.fillStyle = '#0a0808'; g.beginPath(); g.moveTo(E.W * 0.05, E.H + 80); g.quadraticCurveTo(E.W * 0.45, GY - 260, E.W * 0.95, E.H + 80); g.closePath(); g.fill(); });
  layer(g, cam, 0.85, g => { cross(g, E.W * 0.5, GY - 160, 1.25, t, { rim: '#ffb060' }); });
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.3, speed: 60 });
} });

// j03 — túmulo fechado; o céu passa três vezes do dia para a noite
registerShot('j03', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.08, 1.0, ease.out(u)), x: lerp(20, -20, u) };
  const cyc = u * 3, ph = cyc % 1, night = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  tomb(g, t * 6, cam, { sky: 'storm', light: 0.15 + 0.6 * (1 - night), sunX: lerp(0.05, 0.95, ph), sunY: 0.25 + 0.15 * Math.sin(ph * Math.PI) });
  veil(g, '#02030a', 0.45 * night);
  // marcas dos três dias: três pulsos de luz no horizonte
  for (let k = 0; k < 3; k++) if (cyc > k + 0.45 && cyc < k + 0.6) veil(g, '#ffd890', 0.04, 'lighter');
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.25, speed: 80 });
} });

// j04 — discípulos escondidos no quarto escuro, uma lamparina
registerShot('j04', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.02, 1.1, ease.inOut(u)), x: lerp(30, -30, ease.inOut(u)) };
  const { GY } = hideout(g, t, cam);
  layer(g, cam, 1, g => {
    const xs = [0.2, 0.32, 0.45, 0.6, 0.72, 0.84], poses = ['sitBow', 'grief', 'sitBow', 'kneel', 'sitBow', 'grief'];
    xs.forEach((x, i) => robed(g, { x: E.W * lerp(0.5, x, 1.15), y: GY + 190 + (i % 2) * 40, s: 1.75, facing: x < 0.5 ? 1 : -1, pose: RP[poses[i]], who: DISCIPLE(i), rim: { color: i === 3 ? '#ffbe6a' : '#9fb2e0', dir: [x < 0.5 ? 0.6 : -0.6, -1], w: 4 }, dim: 0.15 }));
    oilLamp(g, E.W * 0.52, GY + 170, t, 3);
  });
  FX.dust(g, t, { count: 30, color: '#ffd8a8', a: 0.2 });
} });

// j05 — rolo das Escrituras se abrindo à luz de vela
registerShot('j05', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), r: -0.02 };
  const { TY } = desk(g, t, cam, { ty: 0.5 });
  layer(g, cam, 0.95, g => { scroll(g, t, E.W * 0.48, TY + 200, 1200, lerp(0.12, 1, ease.out(prog(t, 0.05, 1.3))), { h: 330, seed: 5 }); candle(g, E.W * 0.86, TY + 120, t, 1.4, 2); candle(g, E.W * 0.1, TY + 160, t, 1.1, 4); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// j06 — a câmera desce do túmulo para dentro da terra; uma luz fraca lá embaixo
registerShot('j06', { draw(g, t, info) {
  const u = ease.inOut(t / info.dur), cam = { y: lerp(-520, 1700, u), z: lerp(1.0, 1.12, u) };
  g.save(); g.translate(0, -cam.y); g.translate(E.W / 2, E.H / 2); g.scale(cam.z, cam.z); g.translate(-E.W / 2, -E.H / 2);
  strata(g, t, { z: 1 });
  // a luz no fundo
  const ly = 2350; glow(g, E.W / 2, ly, 700, '#8a9ac8', 0.3 + 0.3 * u); glow(g, E.W / 2, ly, 160, HOLY, 0.4 * u);
  g.fillStyle = '#020204'; g.beginPath(); g.ellipse(E.W / 2, ly + 60, 900, 260, 0, Math.PI, 0); g.fill();
  // a luz de Cristo desce à frente da câmera
  const py = lerp(-60, 2250, ease.inOut(clamp(t / info.dur * 1.05))); g.fillStyle = linGrad(g, 0, py - 500, 0, py, ['rgba(255,226,168,0)', 'rgba(255,226,168,.35)']); g.fillRect(E.W / 2 - 6, py - 500, 12, 500); glow(g, E.W / 2, py, 260, GOLD, 0.45); glow(g, E.W / 2, py, 60, HOLY, 0.9);
  g.restore();
  FX.dust(g, t, { count: 40, color: '#cfd6ff', a: 0.25, speed: -60 });
} });
