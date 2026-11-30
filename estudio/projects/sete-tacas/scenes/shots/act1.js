// act1.js — abertura (7 anjos, 7 taças) e 1ª taça (0:00–0:25)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land, street, groundY } from '../sets/sets.js';
import { profile } from '../cast.js';
import { wt, ANGEL, MAN, WRATH, angel, wings, bowl, stream, sky, bolt, bowlTitle, impact, refLabel, robed, RP, rpAt, shafts, cloudBank, embers } from '../kit.js';

// ===== gerador das cenas de derramamento (usado pelas 7 taças) =====
const HOLD = { lean: 0.0, drop: 2, hF: [84, -192], hB: [-14, -110], k: 1 };
export function pourShot(id, o) {
  registerShot(id, { draw(g, t, info) {
    const T = info.globalT, d = info.dur;
    const cam = { z: lerp(1.0, 1.07, ease.inOut(t / d)), x: lerp(-20, 30, ease.inOut(t / d)), y: lerp(10, -10, t / d) };
    const tip = ease.inOut(prog(t, 0.15, 0.95)), k = ease.in(prog(t, 0.55, 1.5)), hit = prog(t, 1.45, 2.4);
    const mir = !!o.mirror; g.save(); if (mir) { g.translate(E.W, 0); g.scale(-1, 1); }
    // céu
    sky(g, t, cam, { red: o.red ?? 0.35, light: 0.7, lx: 0.3, ly: 0.12, low: false });
    // alvo, visto lá embaixo por uma abertura nas nuvens
    const P = [E.W * (o.tx ?? 0.72), E.H * (o.ty ?? 0.9)];
    layer(g, cam, 0.4, g => o.target(g, t, hit, P, info));
    layer(g, cam, 0.55, g => { cloudBank(g, t, { y: E.H * 0.66, h: 120, count: 10, color: '#14101a', seed: 91, drift: 18, a: 0.7 }); });
    // anjo + taça
    const ax = E.W * 0.27, ay = E.H * 0.97, s = 2.15;
    let hand;
    layer(g, cam, 1, g => {
      glow(g, ax + 60, ay - 460, 700, '#ffe2a8', 0.18);
      hand = angel(g, t, { x: ax, y: ay, s, facing: 1, pose: HOLD, rim: '#ffd890', seed: +id.slice(1) });
      const bx = hand[0] + 40, by = hand[1] - 10;
      bowl(g, bx, by, 92, { tilt: lerp(0.05, o.tilt ?? 1.15, tip), fill: o.fill || WRATH, level: 1 - k * 0.7, t });
      const lip = [bx + Math.cos(lerp(0.05, o.tilt ?? 1.15, tip)) * 88, by + Math.sin(lerp(0.05, o.tilt ?? 1.15, tip)) * 88];
      info._lip = lip;
    });
    // o jorro é desenhado em coordenadas de tela: converte a borda da taça (camada 1) e o alvo (camada 0.4)
    const toScreen = (p, dep) => { const z = 1 + (cam.z - 1) * dep; return [E.W / 2 + (p[0] - E.W / 2 - cam.x * dep) * z, E.H / 2 + (p[1] - E.H / 2 - cam.y * dep) * z]; };
    const A = toScreen(info._lip, 1), B = toScreen(P, 0.4);
    stream(g, A[0], A[1], B[0], B[1], t, { k, w: 30, color: o.fill || WRATH, a: 1 - prog(t, d - 0.3, d) * 0.3, seed: +id.slice(1) });
    // nuvens na frente das pernas do anjo
    layer(g, cam, 1.15, g => cloudBank(g, t, { y: E.H * 1.02, h: 80, count: 12, color: '#16121c', seed: 95, drift: 8, a: 0.95, light: '#ffd890' }));
    FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.3, speed: 20 });
    g.restore();
    if (o.title !== false) bowlTitle(g, T, o.n, o.at ?? (info.shot.start + 0.25), o.ref, mir ? { x: E.W * 0.36 } : {});
    if (o.extra) o.extra(g, t, info, cam);
  } });
}

// ===== s01 — 3D: o templo no céu se abre e os sete anjos avançam com as taças =====
registerShot('s01', {
  kind: '3d',
  init(T) {
    const { THREE } = T;
    const st = T.stage({ mood: 'storm', fov: 38, fog: [14, 60], fogColor: '#1a1622', sky: ['#05060c', '#141020', '#3a2a2a'], keyPos: [0, 9, -20], keyColor: '#ffd890', keyIntensity: 2.6, ambient: 0.4, ambientSky: '#3a3a5a', bloom: 0.55 });
    // chão de nuvens
    const cloudTex = T.canvasTex(512, 512, (g, w, h) => { const r = rng(4); g.fillStyle = '#4a4458'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(220,210,230,.35)'); gr.addColorStop(1, 'rgba(220,210,230,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } }, [6, 6]);
    st.add(T.ground(200, 200, '#6a6278', cloudTex));
    // templo: fachada com colunas e porta de luz
    const stone = T.mat('#8a7e6a'); const gold = T.mat('#c8a050', { metalness: 0.6, roughness: 0.35 });
    st.add(T.box(30, 2, 10, stone, 0, 1, -22), T.box(26, 1, 9, stone, 0, 2.5, -22));
    for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 1) continue; st.add(T.cyl(0.55, 0.65, 11, stone, i * 1.9, 8.5, -18.5, 20)); }
    st.add(T.box(28, 1.6, 4, stone, 0, 14.6, -19), T.cone(15, 4, stone, 0, 17.4, -19, 4));
    const door = T.plane(3.2, 9, T.basic('#fff2c8', { fog: false })); door.position.set(0, 7.5, -20.9); st.add(door);
    const glowL = new THREE.PointLight(0xffd890, 14, 30, 1.6); glowL.position.set(0, 6, -16); st.add(glowL);
    // sete anjos
    const robeM = T.mat('#8a8070', { roughness: 0.85 }), hairM = T.mat('#3a2a1a'), wingM = T.mat('#b8a888', { side: THREE.DoubleSide, emissive: new THREE.Color('#4a3820'), emissiveIntensity: 0.15 });
    const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(0.2, 0.9, 1.4, 1.5); wingShape.quadraticCurveTo(1.7, 1.55, 1.9, 1.45); wingShape.quadraticCurveTo(1.5, 0.9, 1.2, 0.3); wingShape.quadraticCurveTo(0.7, -0.4, 0.15, -0.6); wingShape.closePath();
    const wingGeo = new THREE.ShapeGeometry(wingShape);
    const fireM = T.mat('#ff5a2a', { emissive: new THREE.Color('#ff3a10'), emissiveIntensity: 1.3 });
    const angels = [];
    for (let i = 0; i < 7; i++) {
      const A = new THREE.Group();
      A.add(T.cone(0.42, 1.55, robeM, 0, 0.78, 0, 18));
      A.add(T.cyl(0.13, 0.26, 0.5, robeM, 0, 1.55, 0, 14));
      A.add(T.sphere(0.15, robeM, 0, 1.92, 0.02)); A.add(T.sphere(0.16, hairM, 0, 1.95, -0.05));
      A.add(T.cyl(0.08, 0.06, 0.03, gold, 0, 1.2, 0, 16));
      for (const sd of [-1, 1]) { const w = new THREE.Mesh(wingGeo, wingM); w.position.set(sd * 0.12, 1.55, -0.14); w.rotation.set(0, sd > 0 ? -0.5 : Math.PI + 0.5, 0.15); w.scale.set(0.8, 0.8, 1); w.castShadow = true; A.add(w); }
      // braços e taça
      for (const sd of [-1, 1]) { const a = T.cyl(0.05, 0.06, 0.5, robeM, sd * 0.2, 1.38, 0.2); a.rotation.x = 1.0; A.add(a); }
      A.add(T.cyl(0.26, 0.13, 0.12, gold, 0, 1.3, 0.42, 24)); const top = T.cyl(0.235, 0.235, 0.02, fireM, 0, 1.37, 0.42, 24); A.add(top);
      const L = new THREE.PointLight(0xff5a2a, 1.2, 2.5, 2); L.position.set(0, 1.6, 0.5); A.add(L);
      const x = (i - 3) * 2.05, z = -14 - Math.abs(i - 3) * 0.9; A.position.set(x, 0.05, z); A.userData = { x, z, ph: i * 0.9 };
      st.add(A); angels.push(A);
    }
    return { stage: st, angels };
  },
  draw(s, t, info, T) {
    for (const A of s.angels) { const u = A.userData; A.position.z = u.z + ease.out(clamp(t / 6)) * 4.5 + t * 0.1; A.position.y = 0.05 + Math.sin(t * 1.4 + u.ph) * 0.05; }
    T.dolly(s.stage.camera, t, [[0, { pos: [0, 1.3, 7], look: [0, 4.2, -18], fov: 42 }], [info.dur, { pos: [0, 1.5, 3.2], look: [0, 2.6, -13], fov: 38 }]]);
  },
  overlay(g, t, info) {
    const T = info.globalT;
    FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.3, speed: 12 });
    impact(g, T, { str: '7 TAÇAS', at: wt('taças', 1.5) - 0.1, dur: 2.4, y: E.H * 0.8, size: 128, color: '#f4e2b0', shade: 0.6 });
    refLabel(g, T, { str: 'APOCALIPSE 15 · 16', at: 0.6, dur: 3.6 });
  },
});

// ===== s02 — close da taça nas mãos do anjo =====
function sleeve(g, x, y, ang, s, rimC) {
  const sh = (c) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(-300, -70, -760, -160); g.lineTo(-760, 220); g.quadraticCurveTo(-300, 90, 0, 40); g.closePath(); g.fill(); g.beginPath(); g.ellipse(18, 0, 46, 34, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  sh(rimC); g.save(); g.translate(-4, 6); sh(mix('#d8ccb0', '#000', 0.82)); g.restore();
}
registerShot('s02', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.12, ease.inOut(t / d)), y: lerp(20, -10, t / d) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#0a0608', '#2a1810', '#4a2a14']); glow(g, E.W * 0.5, E.H * 0.35, 900, '#ffb35a', 0.18); });
  blurLayer(g, 14, g => { for (let i = 0; i < 6; i++) { const x = E.W * (0.08 + i * 0.17); g.fillStyle = linGrad(g, x - 60, 0, x + 60, 0, ['#120c0a', '#3a2a1c', '#120c0a']); g.fillRect(x - 60, -100, 120, E.H + 200); } }, cam, 0.35);
  layer(g, cam, 1, g => {
    const bx = E.W * 0.5, by = E.H * 0.6;
    embers(g, t, { count: 60, area: [bx - 300, by - 600, 600, 560], color: '#ff7a3a', speed: 60 });
    bowl(g, bx, by, 310, { tilt: 0.02 * Math.sin(t), fill: WRATH, t });
    sleeve(g, bx - 300, by + 10, -0.12, 1.1, '#ffd890');
    g.save(); g.translate(2 * bx, 0); g.scale(-1, 1); sleeve(g, bx - 300, by + 10, -0.12, 1.1, '#ffd890'); g.restore();
  });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// ===== s03 — a humanidade sob o céu: PUNIÇÃO =====
registerShot('s03', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.08, 1.0, ease.out(t / d)), y: lerp(-30, 0, ease.out(t / d)) };
  const { GY } = land(g, t, cam, { sky: 'storm', city: true, light: 0.3, sunX: 0.5, sunY: 0.15 });
  layer(g, cam, 0.1, g => { glow(g, E.W * 0.5, E.H * 0.1, 700, '#ff3a1a', 0.2 + 0.1 * Math.sin(t * 3)); });
  layer(g, cam, 0.9, g => FX.crowd(g, t, { y: GY - 10, x: E.W * 0.15, w: E.W * 0.7, rows: 3, rowH: 14, size: 0.9, color: '#08080c', flags: 0 }));
  impact(g, T, { str: 'PUNIÇÃO', at: wt('punição', info.shot.start), dur: 1.6, y: E.H * 0.42, size: 132, color: '#f0c8a0', glowC: '#ff5a2a', shade: 0.7 });
} });

// ===== s04 — 1ª taça sobre a Terra =====
function earthBelow(g, t, hit, P) {
  const r = rng(12); g.fillStyle = '#0a0a10'; g.beginPath(); g.moveTo(-E.W, E.H * 2); for (let x = -E.W; x <= E.W * 2; x += 40) g.lineTo(x, P[1] - 30 + Math.sin(x * 0.004) * 30 + noise(x * 0.02, 3) * 10); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill();
  for (let i = 0; i < 60; i++) { const x = E.W * 0.35 + r() * E.W * 0.8, y = P[1] - 20 + r() * 120; circle(g, x, y, 2, alpha('#ffb35a', 0.6 * (1 - hit * 0.6))); }
  if (hit > 0) { glow(g, P[0], P[1], 600 * ease.out(hit), WRATH, 0.35 * hit); FX.rings(g, P[0], P[1], hit, { count: 2, r0: 20, r1: 500, color: '#ff7a4a', a: 0.4 * (1 - hit), speed: 1 }); }
}
pourShot('s04', { n: 1, ref: 'APOCALIPSE 16:2', target: earthBelow });

// ===== s05 — a marca da besta (close de perfil, marca em brasa na testa) =====
registerShot('s05', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), x: lerp(0, 20, t / d) };
  blurLayer(g, 12, g => street(g, t, { x: 300 }, { archOff: 140 }), cam, 0.5);
  veil(g, '#1a0404', 0.45);
  const m = ease.out(prog(info.globalT, wt('marca', info.shot.start) - 0.1, wt('marca', info.shot.start) + 0.6));
  const cx = E.W * 0.42, cy = E.H * 0.44, r = 250;
  layer(g, cam, 0.6, g => glow(g, E.W * 0.85, E.H * 0.4, 520, '#ff5a2a', 0.25));
  layer(g, cam, 1, g => {
    profile(g, cx, cy, r, { rim: '#ff8a5a', mantle: '#2a2228', dir: [1, -0.25], rimW: 9, eye: 0.35, drop: 0.05 });
    const mx = cx + 0.5 * r, my = cy - 0.7 * r;
    glow(g, mx, my, 160 * m, '#ff3a1a', 0.55 * m); glow(g, mx, my, 40 * m, '#ffd0a0', 0.8 * m);
  });
  FX.dust(g, t, { count: 40, color: '#ff9a6a', a: 0.3 });
} });

// ===== s06 — feridas: figuras curvadas de dor, chagas em brasa =====
const SORE = (g, x, y, t, i) => { const p = 0.6 + 0.4 * Math.sin(t * 4 + i); glow(g, x, y, 26, '#ff4a1a', 0.6 * p); circle(g, x, y, 3, alpha('#ffd0a0', 0.8 * p)); };
registerShot('s06', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(t / d)), x: lerp(30, -30, ease.inOut(t / d)) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.2, gy: -20 });
  layer(g, cam, 0.1, g => glow(g, E.W * 0.5, E.H * 0.2, 900, '#ff3a1a', 0.18));
  const figs = [[0.14, 1.1, 0, -1, 'grief'], [0.38, 1.6, 1, 1, 'bow'], [0.64, 2.0, 2, -1, 'grief'], [0.88, 1.3, 3, 1, 'kneel']];
  for (const [fx, s, i, f, pose] of figs) layer(g, cam, 0.7 + s * 0.2, g => {
    const x = E.W * fx, y = GY + s * 110;
    const h = robed(g, { x, y, s, facing: f, pose: rpAt(t + i * 0.3, [[0, 'stand'], [0.5, pose]], 0.8), who: MAN(i), rim: { color: '#ff8a5a', dir: [0, -1], w: 4 } });
    const rr = rng(i + 4); for (let k = 0; k < 4; k++) SORE(g, x + (rr() - 0.5) * 50 * s, y - (60 + rr() * 110) * s, t, k + i);
  });
  impact(g, T, { str: 'FERIDAS', at: wt('feridas', info.shot.start), dur: 1.6, y: E.H * 0.24, size: 120, color: '#f0c8a0', glowC: '#ff5a2a', shade: 0.6 });
  FX.dust(g, t, { count: 40, color: '#ff9a6a', a: 0.25 });
} });

// ===== s07 — O JUÍZO COMEÇA: céu, relâmpago =====
registerShot('s07', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: lerp(1.1, 1.02, ease.out(t / d)), y: lerp(40, 0, ease.out(t / d)) };
  sky(g, t, cam, { red: 0.25, light: 0.8, lx: 0.5, ly: 0.2 });
  const [sx, sy] = shake(t, t < 0.5 ? 10 * (1 - t / 0.5) : 0, 9);
  g.save(); g.translate(sx, sy); bolt(g, t, 0.03, { seed: 4, x1: E.W * 0.62, x2: E.W * 0.55, y2: E.H * 0.95 });
  impact(g, T, { str: 'JUÍZO', at: wt('juízo', info.shot.start) - 0.05, dur: 1.2, y: E.H * 0.5, size: 150, color: '#f4e6c8', shade: 0.7 });
  g.restore();
} });

// ===== s08 — a humanidade sente o peso: figuras ajoelhadas sob nuvens baixas =====
registerShot('s08', { draw(g, t, info) {
  const d = info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), y: lerp(-60, 30, ease.inOut(t / d)) };
  const { GY } = land(g, t, cam, { sky: 'storm', light: 0.25, gy: 10 });
  layer(g, cam, 0.2, g => { cloudBank(g, t, { y: E.H * lerp(0.2, 0.34, t / d), h: 260, count: 18, color: '#0a0c14', seed: 77, drift: 8, a: 0.95 }); glow(g, E.W * 0.5, E.H * 0.1, 700, '#ff3a1a', 0.12); });
  for (let i = 0; i < 7; i++) layer(g, cam, 0.85 + (i % 3) * 0.08, g => {
    const x = E.W * (0.1 + i * 0.135), s = 0.95 + (i % 3) * 0.3;
    robed(g, { x, y: GY + 60 + (i % 3) * 70, s, facing: i % 2 ? 1 : -1, pose: rpAt(t + i * 0.2, [[0, 'bow'], [0.8 + i * 0.15, 'kneel']], 1.0), who: MAN(i), rim: { color: '#c8b0a0', dir: [0, -1], w: 3.5 } });
  });
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.2 });
} });
