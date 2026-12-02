// act1.js — 33 vértebras / 33 anos, 12 costelas / 12 apóstolos, tribos, portas (0:00–0:26)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { upperRoom, table, oilLamp, land } from '../sets/sets.js';
import { DISCIPLE } from '../cast.js';
import { wt, ICE, ICE2, GOLD, WARM, MAN, labVoid, bodyGhost, scanLine, spineSide, ribcage, tent, newJerusalem, bigNum, robed, RP, impact, refLabel, shafts, cloudBank, embers, JESUS } from '../anat.js';

// m01 — 3D: a coluna vertebral girando no escuro; as 33 vértebras acendem uma a uma
registerShot('m01', {
  kind: '3d',
  init(T) {
    const { THREE } = T;
    const st = T.stage({ mood: 'void', fov: 32, sky: ['#02040a', '#060c18', '#0a1424'], fog: [10, 40], fogColor: '#04080f', keyPos: [4, 8, 6], keyIntensity: 1.6, keyColor: '#cfe6ff', ambient: 0.5, ambientSky: '#3a5a8a', bloom: 0.55, bloomThreshold: 0.8 });
    const verts = [], n = 33, H = 7.2;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), y = H / 2 - k * H;
      const z = Math.sin(k * Math.PI * 2.1 + 0.3) * 0.32 + (k > 0.8 ? -(k - 0.8) * 1.6 : 0);
      const big = i < 7 ? 0.62 + i * 0.03 : i < 19 ? 0.85 + (i - 7) * 0.025 : i < 24 ? 1.2 : i < 29 ? 1.05 - (i - 24) * 0.12 : 0.42 - (i - 29) * 0.07;
      const m = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8cdb8'), roughness: 0.55, metalness: 0.05, emissive: new THREE.Color('#ffc870'), emissiveIntensity: 0 });
      const g = new THREE.Group();
      const r = 0.2 * big, h = H / n * 0.62;
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 24), m));
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.07 * big, h * 0.7, 0.42 * big), m); sp.position.set(0, -h * 0.25, -0.3 * big); sp.rotation.x = -0.5; g.add(sp);
      if (i < 29) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.62 * big, h * 0.45, 0.08), m); tr.position.set(0, 0, -0.14 * big); g.add(tr); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, 0.03 * big, 8, 20), m); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0, -0.2 * big); g.add(ring);
      g.position.set(0, y, z); st.add(g); verts.push({ g, m });
      if (i < n - 1) { const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, H / n * 0.3, 20), new THREE.MeshStandardMaterial({ color: '#6a8ab8', transparent: true, opacity: 0.35, emissive: new THREE.Color('#3a6ab8'), emissiveIntensity: 0.4 })); disc.position.set(0, y - H / n * 0.5, z); st.add(disc); }
    }
    // poeira de luz
    const pg = new THREE.BufferGeometry(), r = rng(5), pos = [];
    for (let i = 0; i < 600; i++) pos.push((r() - 0.5) * 14, (r() - 0.5) * 10, (r() - 0.5) * 10 - 2);
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    st.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#9fd4ff', size: 0.03, transparent: true, opacity: 0.7 })));
    const rim = new THREE.PointLight(0x7fb8ff, 30, 20, 2); rim.position.set(-3, 2, -3); st.add(rim);
    return { stage: st, verts };
  },
  draw(s, t, info, T) {
    const d = info.dur, lit = clamp((t - 0.45) / 2.0) * 33;
    s.verts.forEach((v, i) => { const on = clamp(lit - i); v.m.emissiveIntensity = on * 0.8; v.g.rotation.y = t * 0.35; });
    const a = lerp(-0.9, 0.5, ease.inOut(t / d));
    const R = lerp(12.5, 10.5, ease.inOut(t / d)); s.stage.camera.position.set(Math.sin(a) * R + 1.4, lerp(1.6, -0.4, ease.inOut(t / d)), Math.cos(a) * R);
    s.stage.camera.lookAt(1.4, lerp(0.6, -0.2, ease.inOut(t / d)), 0);
  },
  overlay(g, t, info) {
    const lit = Math.min(33, Math.floor(clamp((t - 0.45) / 2.0) * 33 + 0.001));
    const a = ease.out(prog(t, 0.3, 0.8));
    if (lit > 0) bigNum(g, String(lit), E.W * 0.76, E.H * 0.5, 230, a);
    g.save(); g.globalAlpha = a * 0.8; g.font = `700 34px "Playfair Display"`; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '10px'; g.fillStyle = S().ui.cream; g.fillText('VÉRTEBRAS', E.W * 0.76, E.H * 0.5 + 150); g.restore();
  },
});

// m02 — a coluna de luz vira a silhueta de Jesus no monte: 33 ANOS
registerShot('m02', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.08, 1.0, ease.out(t / d)), y: lerp(-20, 0, t / d) };
  const { GY } = land(g, t, cam, { sky: 'night', light: 0.5, sunX: 0.5, sunY: 0.22 });
  const m = ease.inOut(prog(t, 0.2, 1.6));
  const x = E.W / 2, top = GY - 560;
  layer(g, cam, 1, g => {
    glow(g, x, GY - 300, 520, GOLD, 0.25 * m);
    g.save(); g.globalAlpha = 1 - m; spineSide(g, x, top, 560, 33, {}); g.restore();
    robed(g, { x, y: GY, s: 2.2, facing: 1, pose: RP.stand, who: JESUS, rim: { color: '#ffe2a8', dir: [0, -1], w: 5 }, alpha: m, glowA: 1.6 });
  });
  FX.dust(g, t, { count: 50, color: '#ffe2a8', a: 0.35 });
  impact(g, T, { str: '33 ANOS', at: wt('33', 4), dur: 1.4, y: E.H * 0.2, size: 110 });
} });

// m03 — será que existe uma mensagem? Jesus pequeno no cume sob o céu estrelado
registerShot('m03', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.12, ease.inOut(t / d)), x: lerp(-30, 30, t / d) };
  const { GY } = land(g, t, cam, { sky: 'night', light: 0.8, sunX: 0.62, sunY: 0.16 });
  layer(g, cam, 0.06, g => { FX.stars(g, t, { count: 220, area: [0, 0, E.W, E.H * 0.7], seed: 9 }); });
  layer(g, cam, 0.5, g => { shafts(g, E.W * 0.62, -40, { count: 5, spread: 0.18, color: '#ffe8c0', a: 0.12, t, len: E.H * 1.2 }); });
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.62, y: GY - 40, s: 0.9, facing: -1, pose: RP.lookUp, who: JESUS, rim: { color: '#ffe2a8', dir: [0, -1] }, glowA: 2 }));
  impact(g, T, { str: 'UMA MENSAGEM?', at: wt('mensagem', 6), dur: 1.8, y: E.H * 0.3, size: 96, x: E.W * 0.36 });
} });

// m04 — pode parecer coincidência: o corpo em holograma, varredura de cima a baixo
registerShot('m04', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), y: lerp(20, -20, t / d) };
  labVoid(g, t, cam, {});
  const u = 118, cx = E.W * 0.62, top = E.H * 0.5 - 4 * u;
  layer(g, cam, 1, g => {
    bodyGhost(g, cx, top, u, { a: ease.out(prog(t, 0, 0.8)) });
    spineSide(g, cx, top + 0.95 * u, 3.4 * u, 33 * ease.inOut(prog(t, 0.6, 3)), { color: ICE2 });
    scanLine(g, cx, top, u, (t / d * 1.3) % 1);
  });
  impact(g, T, { str: 'COINCIDÊNCIA?', at: wt('coincid', 10), dur: 1.6, y: E.H * 0.42, size: 86, x: E.W * 0.3 });
} });

// m05 — 12 pares de costelas: o tórax acende par a par
registerShot('m05', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.1, ease.inOut(t / d)), x: lerp(20, -20, t / d) };
  labVoid(g, t, cam, { ly: 0.4 });
  const u = 300, cx = E.W * 0.42, top = E.H * 0.5 - 2.2 * u;
  const t0 = wt('12', 15) - info.shot.start, lit = 12 * ease.inOut(prog(t, t0 - 0.2, t0 + 1.4));
  layer(g, cam, 1, g => { bodyGhost(g, cx, top, u, { a: 0.6 }); ribcage(g, cx, top, u, lit, { t }); });
  const n = Math.round(lit);
  if (n > 0) { bigNum(g, String(n), E.W * 0.8, E.H * 0.46, 220, ease.out(prog(t, t0 - 0.2, t0 + 0.3))); g.save(); g.globalAlpha = 0.8; g.font = `700 32px "Playfair Display"`; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '9px'; g.fillStyle = S().ui.cream; g.fillText('PARES DE COSTELAS', E.W * 0.8, E.H * 0.46 + 140); g.restore(); }
} });

// m06 — o número 12 na Bíblia: Jesus e os 12 apóstolos reunidos
function twelve(g, t, GY, s) {
  const M = mood('interiorWarm'), cx = E.W / 2, gap = 128, ty = GY - 70 * s;
  for (let i = -6; i <= 6; i++) {
    const x = cx + i * gap * s, isJ = i === 0, who = isJ ? JESUS : DISCIPLE(i + 6), facing = isJ ? 1 : i < 0 ? 1 : -1;
    robed(g, { x, y: GY - 20 * s, s, facing, pose: isJ ? RP.bless : (i % 2 ? RP.sit : RP.sitBow), who, rim: { color: WARM, dir: [0, -1] }, glowA: isJ ? 1.8 : 0 });
  }
  table(g, cx - 6.6 * gap * s, cx + 6.6 * gap * s, ty, t, M);
  for (const i of [-4.5, -1.5, 1.5, 4.5]) oilLamp(g, cx + i * gap * s, ty - 2, t, i * 3 + 9);
}
registerShot('m06', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.12, 1.0, ease.inOut(t / d)), y: lerp(-30, 0, ease.inOut(t / d)) };
  const { GY } = upperRoom(g, t, cam);
  layer(g, cam, 1, g => twelve(g, t, GY + 40, 0.82));
  FX.dust(g, t, { count: 50, color: '#ffd8a8', a: 0.3 });
  impact(g, T, { str: '12', at: wt('12', 17), dur: 2.2, y: E.H * 0.2, size: 150 });
  refLabel(g, T, { str: 'MATEUS 10:2-4', at: wt('apost', 20) - 0.3, dur: 1.2 });
} });

// m07 — as 12 tribos de Israel acampadas no deserto à noite
registerShot('m07', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.06, t / d), x: lerp(-40, 20, t / d) };
  const { GY } = land(g, t, cam, { sky: 'night', light: 0.25 });
  layer(g, cam, 0.06, g => FX.stars(g, t, { count: 180, seed: 4 }));
  layer(g, cam, 0.7, g => { for (let i = 0; i < 12; i++) { const row = i % 2, x = E.W * (0.06 + i * 0.08), y = GY + 40 + row * 70, s = 0.6 + row * 0.15; tent(g, x, y, s, t, i + 1, ['#2a2018', '#241c16', '#30241a'][i % 3]); if (clamp((t - 0.1) * 9 - i) > 0) glow(g, x, y - 150 * s, 30, GOLD, 0.5 * clamp((t - 0.1) * 9 - i)); } });
  embers(g, t, { count: 30, area: [0, E.H * 0.5, E.W, E.H * 0.5], speed: 30 });
  refLabel(g, T, { str: 'GÊNESIS 49:28', at: info.shot.start + 0.15, dur: 1.0 });
} });

// m08 — as 12 portas da Nova Jerusalém
registerShot('m08', { draw(g, t, info) {
  const d = info.dur, T = info.globalT, cam = { z: lerp(1.0, 1.08, ease.inOut(t / d)), y: lerp(10, -10, t / d) };
  newJerusalem(g, t, cam, { lit: 12 * ease.inOut(prog(t, 0.2, 1.5)) });
  refLabel(g, T, { str: 'APOCALIPSE 21:12', at: info.shot.start + 0.2, dur: 1.4 });
} });

// m09 — "mas não para por aí": mergulho no peito do holograma
registerShot('m09', { draw(g, t, info) {
  const d = info.dur, k = ease.in(t / d), cam = { z: lerp(1.0, 3.6, k), y: lerp(0, -140, k), x: lerp(0, 60, k) };
  labVoid(g, t, cam, {});
  const u = 110, cx = E.W / 2, top = E.H * 0.5 - 4 * u;
  layer(g, cam, 1, g => { bodyGhost(g, cx, top, u, {}); ribcage(g, cx, top, u, 12, { t }); glow(g, cx + 0.15 * u, top + 2.35 * u, 0.6 * u, '#ff5a3a', 0.4 + 0.3 * Math.sin(t * 7)); });
  FX.speedLines(g, t, { a: 0.25 * k, color: '#cfe6ff' });
} });
