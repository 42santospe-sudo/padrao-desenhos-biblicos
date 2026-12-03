// act3.js — locadora, videogame, Dia 30, o futuro e a pergunta final (47,2–81,5)
import { E, registerShot, text } from '/engine/core.js';
import * as KT from '../kit.js';
const { THREE, K, person, HERO, POSE, pose, mixPose, addPose, walk, reach, lookAt, blinkAt, ease, clamp, lerp, prog } = KT;
const SZ = KT.STREET_Z;
const V3 = (a) => new THREE.Vector3(...a);

// a15 — fachada da locadora com neon; herói entra
registerShot('a15', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.3, ambient: 1.0 }); KT.aimSun(st, [0, 0, 2], [-0.5, 0.8, 0.7], 18, 60);
    const R = KT.storefront(st); KT.skyline(st, { z0: -120 });
    const hero = person(HERO); st.add(hero);
    const p1 = KT.ped(1), p2 = KT.ped(6); st.add(p1, p2);
    return { stage: st, R, hero, p1, p2 };
  },
  draw(s, t) {
    s.R.palms.forEach(p => p.sway(t)); s.R.sign.children.forEach((c, i) => { if (i > 0) c.visible = !(i % 5 === 0 && Math.sin(t * 23) > 0.6); });
    const h = s.hero; const d = t * 1.4; const pz = 5.2 - d; h.position.set(0.9 - d * 0.25, pz < 1.6 ? 0.15 : 0, pz); h.rotation.y = Math.PI - 0.2;
    h.setPose(walk(d * 4.6, 1)); h.blink(blinkAt(t, 15)); lookAt(h, [0, 3.7, 0], 0.5);
    s.p1.position.set(-9 + t * 1.2, 0.15, 1.3); s.p1.rotation.y = Math.PI / 2; s.p1.setPose(walk(t * 5, 0.9));
    s.p2.position.set(7 - t * 1.1, 0.15, 0.7); s.p2.rotation.y = -Math.PI / 2; s.p2.setPose(walk(t * 4.8 + 2, 0.9));
    KT.cam(s.stage, t, [[0, { pos: [-4.2, 1.5, 11.5], look: [0.3, 2.6, 0], fov: 46 }], [2.4, { pos: [-3.2, 1.55, 9.8], look: [0.3, 2.5, 0], fov: 44 }]]);
  },
});

// a16 — corredor da locadora: pega uma fita VHS
registerShot('a16', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'interiorWarm', key: 0.4, ambient: 0.7, fog: [30, 200], sky: ['#e8e4da', '#e8e4da'] });
    const R = KT.rentalInterior(st); const hero = person(HERO); st.add(hero);
    const box = KT.vhsBox(42); box.castShadow = false;
    return { stage: st, R, hero, box };
  },
  draw(s, t) {
    const h = s.hero; const d = Math.min(t, 1.2) * 1.2; h.position.set(-0.85, 0, 1.4 - d); h.rotation.y = Math.PI;
    const walking = t < 1.2; const turn = ease.inOut(prog(t, 1.1, 1.5));
    h.rotation.y = Math.PI - turn * 0.9;
    h.setPose(walking ? walk(d * 4.6, 1 - prog(t, 0.9, 1.2)) : POSE.stand);
    const shelfPt = [0.33, 1.27, h.position.z - 0.35];
    const grab = ease.inOut(prog(t, 1.3, 1.7)), lift = ease.inOut(prog(t, 1.85, 2.4));
    if (t < 1.85) { if (s.box.parent !== s.stage.scene) { s.stage.scene.add(s.box); } s.box.position.set(0.36, 1.25 + 0.11 - 0.11, shelfPt[2]); s.box.rotation.set(0, -Math.PI / 2, 0); reach(h, 'R', [lerp(-0.4, 0.3, grab), lerp(0.9, 1.27, grab), shelfPt[2] + 0.05], [0, -1, 0.5], Math.max(grab, 0.001)); }
    else { const hp = h.localToWorld(new THREE.Vector3(-0.08, 1.38, 0.42)); const p = V3([0.3, 1.27, shelfPt[2]]).lerp(hp, lift); s.box.position.copy(p); s.box.rotation.set(0, lerp(-Math.PI / 2, h.rotation.y + Math.PI, lift), 0); reach(h, 'R', [p.x - 0.03, p.y - 0.06, p.z], [0, -1, 0.5]); }
    lookAt(h, t < 1.3 ? [0.3, 1.3, -1] : s.box.position.toArray(), 1); h.blink(blinkAt(t, 16)); h.brows(lift);
    KT.cam(s.stage, t, [[0, { pos: [-1.0, 1.65, -2.6], look: [-0.7, 1.35, 1.0], fov: 44 }], [3.05, { pos: [-0.85, 1.6, -1.6], look: [-0.5, 1.35, 0.4], fov: 40 }]]);
  },
});

// a17 — videogame na TV de tubo
registerShot('a17', {
  kind: '3d',
  init() {
    const tvs = KT.screenTex(160, 120);
    const st = KT.world({ mood: 'day', key: 1.6, ambient: 0.65, fog: [60, 400] }); KT.aimSun(st, [0.5, 1, -1], [-0.2, 0.6, -1], 8, 30);
    const R = KT.room90(st, { screens: { tv: tvs.tex } }); KT.heroHouse(st); R.setBlinds(0.4, 0); R.light.intensity = 2.5;
    R.bean.position.set(1.45, 0.27, 0.45);
    const hero = person(HERO); hero.position.set(1.45, 0.47, 0.42); st.add(hero);
    const pad = KT.controller(); st.add(pad);
    const tvL = new THREE.PointLight(0x7ab0ff, 3.5, 4, 1.5); tvL.position.set(1.5, 1.1, 1.75); st.add(tvL);
    return { stage: st, R, hero, pad, tvs, tvL };
  },
  draw(s, t) {
    s.tvs.draw((g, w, h) => KT.drawGame(g, w, h, t));
    s.tvL.intensity = 3 + Math.sin(t * 7) * 0.6;
    const h = s.hero; h.setPose(pose({ ...POSE.sit, py: -0.92, hipL: [-1.2, 0, 0.25], hipR: [-1.2, 0, -0.25], knL: [1.9, 0, 0], knR: [1.9, 0, 0], spine: [0.22 + Math.sin(t * 3) * 0.03, Math.sin(t * 3.2) * 0.05, 0], head: [0.05, 0, 0] }));
    const pp = h.localToWorld(new THREE.Vector3(0, 0.38 + Math.sin(t * 3.2) * 0.02, 0.38)); s.pad.position.copy(pp); s.pad.rotation.set(-0.7, Math.sin(t * 3.2) * 0.15, 0);
    const tap = (k) => Math.abs(Math.sin(t * 14 + k)) * 0.012;
    reach(h, 'L', [pp.x + 0.07, pp.y + tap(0), pp.z - 0.02], [1, -1, -0.5]); reach(h, 'R', [pp.x - 0.07, pp.y + tap(1), pp.z - 0.02], [-1, -1, -0.5]);
    lookAt(h, [1.5, 1.08, 2.05], 1); h.smile(0.5 + 0.3 * Math.sin(t * 2)); h.brows(Math.sin(t * 2.5) > 0.5 ? 1 : 0); h.blink(blinkAt(t, 17));
    KT.cam(s.stage, t, [[0, { pos: [0.75, 1.45, -0.45], look: [1.5, 1.0, 2.05], fov: 40 }], [1.6, { pos: [0.8, 1.38, -0.15], look: [1.5, 1.02, 2.05], fov: 38 }], [2.3, { pos: [2.1, 1.05, 1.65], look: [1.45, 1.0, 0.45], fov: 40 }], [4.15, { pos: [1.95, 1.0, 1.45], look: [1.45, 1.02, 0.45], fov: 37 }]]);
  },
});

// rua ao pôr do sol (Dia 30 e final)
function sunsetStreet(o = {}) {
  const st = KT.world({ mood: 'golden', key: 2.0, ambient: 0.9, keyColor: '#ffb868', fog: [20, 150] });
  KT.aimSun(st, [-3, 0, SZ + 3], [-1, 0.32, -0.25], 22, 70);
  KT.heroHouse(st); const S = KT.street(st, { peds: o.peds ?? 6, seed: o.seed || 30 });
  const sun = KT.sp(9, KT.glow('#ffd89a', 1.3), -140, 22, -40); sun.material.fog = false; st.add(sun);
  return { st, S };
}

// a18 — DIA 30: sentado no capô do carro, refrigerante
registerShot('a18', {
  kind: '3d',
  init() {
    const { st, S } = sunsetStreet({ peds: 6, seed: 31 });
    const c = KT.car({ color: '#5a2a6a' }); c.position.set(-4, 0, SZ + 3.6); st.add(c);
    const hero = person(HERO); hero.position.set(-4 + 2.05, 0.94, SZ + 3.6); hero.rotation.y = Math.PI / 2; st.add(hero);
    const can = KT.soda(); KT.holdIn(hero, 'R', can, 0, -0.08, 0.04); can.rotation.x = Math.PI / 2;
    return { stage: st, S, hero, c };
  },
  draw(s, t) {
    s.S.update(t + 30);
    const h = s.hero; h.setPose(pose({ ...POSE.sit, hipL: [-1.35, 0, 0.12], hipR: [-1.35, 0, -0.12], knL: [1.1, 0, 0], knR: [1.4, 0, 0], spine: [-0.12, 0, 0] }));
    const drink = ease.inOut(prog(t, 2.0, 2.4)) * (1 - ease.inOut(prog(t, 3.1, 3.5)));
    const mouth = h.J.head.localToWorld(new THREE.Vector3(-0.02, 0.05, 0.16)).toArray();
    const rest = h.localToWorld(new THREE.Vector3(-0.25, 0.32, 0.35)).toArray();
    reach(h, 'R', V3(rest).lerp(V3(mouth), drink).toArray(), [-1, -0.8, -0.3]);
    reach(h, 'L', h.localToWorld(new THREE.Vector3(0.32, 0.02, -0.15)).toArray(), [1, -0.2, -0.6]);
    h.J.head.rotation.x -= drink * 0.35; h.smile(0.6 * (1 - drink)); h.blink(drink > 0.5 ? 1 : blinkAt(t, 18));
    KT.cam(s.stage, t, [[0, { pos: [2.6, 1.1, SZ + 0.2], look: [-2.0, 1.3, SZ + 3.6], fov: 40 }], [4.0, { pos: [1.6, 1.2, SZ + 0.8], look: [-2.0, 1.4, SZ + 3.6], fov: 36 }]]);
  },
  overlay(g, t) { KT.dayCard(g, t, 'DIA 30'); },
});

// a19 — "um detalhe impressionante": aproximação no rosto
registerShot('a19', {
  kind: '3d',
  init() {
    const { st, S } = sunsetStreet({ peds: 4, seed: 32 });
    const hero = person(HERO); hero.position.set(-1.4, 0.16, SZ + 6.3); hero.rotation.y = -0.5; st.add(hero);
    return { stage: st, S, hero };
  },
  draw(s, t) {
    s.S.update(t + 40);
    const h = s.hero; h.setPose(addPose(POSE.stand, { head: [0.05, 0.25 - 0.25 * ease.inOut(prog(t, 1.0, 1.5)), 0] }));
    h.brows(1.4 * ease.out(prog(t, 1.25, 1.5))); h.blink(blinkAt(t, 19)); h.smile(-0.2);
    const hp = h.J.head.localToWorld(new THREE.Vector3(0, 0.12, 0)).toArray();
    KT.cam(s.stage, t, [[0, { pos: [hp[0] - 1.2, hp[1] - 0.1, hp[2] + 1.9], look: hp, fov: 38 }], [2.85, { pos: [hp[0] - 0.45, hp[1] - 0.02, hp[2] + 0.75], look: hp, fov: 32 }]], ease.in);
    s.stage.camera.lookAt(...hp);
  },
});

// telhado com a cidade
function roofScene(o = {}) {
  const st = KT.world({ mood: 'golden', key: 2.0, ambient: 0.95, keyColor: '#ffb868', fog: [40, 220], fov: 42 });
  const R = KT.rooftop(st); KT.aimSun(st, [0, R.Y, 0], [-1, 0.32, -0.6], 14, 60);
  const sun = KT.sp(12, KT.glow('#ffd89a', 1.3), -170, 30, -160); sun.material.fog = false; st.add(sun);
  const hero = person(HERO); hero.position.set(-0.5, R.Y, -4.6); hero.rotation.y = Math.PI; st.add(hero);
  return { st, R, hero };
}
// a20 — "Você conhece o futuro!": herói no telhado olhando a cidade
registerShot('a20', {
  kind: '3d',
  init() { const { st, R, hero } = roofScene(); return { stage: st, R, hero }; },
  draw(s, t) {
    const h = s.hero; h.setPose(addPose(POSE.stand, { spine: [-0.05, 0, 0], head: [-0.1, -0.2, 0] }));
    reach(h, 'L', h.localToWorld(new THREE.Vector3(0.22, 0.98, -0.02)).toArray(), [1, 0, -1]); reach(h, 'R', h.localToWorld(new THREE.Vector3(-0.22, 0.98, -0.02)).toArray(), [-1, 0, -1]);
    s.R.traffic.forEach((c, i) => { const dir = i % 2 ? 1 : -1; c.position.z = -20 - i * 12 + dir * t * 8; });
    const Y = s.R.Y; KT.cam(s.stage, t, [[0, { pos: [2.6, Y + 2.6, 0.4], look: [-1.5, Y + 0.2, -30], fov: 44 }], [2.1, { pos: [1.0, Y + 1.9, -2.4], look: [-3, Y - 1, -60], fov: 42 }]]);
  },
});

// estúdio de comparação 1995 x 2026
function compareStage() {
  const st = KT.world({ mood: 'night', key: 0.4, ambient: 0.35, fog: [20, 60], sky: ['#120a1e', '#1a1030', '#0a1420'] });
  const floor = KT.pl(40, 40, KT.tm('#1a1622'), 0, 0, 0); floor.rotation.x = -Math.PI / 2; st.add(floor);
  const mk = (x, warm) => { const g = KT.grp(st, x, 0, 0); g.add(KT.cy(0.55, 0.6, 0.6, warm ? '#3a2a1a' : '#1a2a3a', 0, 0.3, 0, 24)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.02, 6, 40), KT.glow(warm ? '#ffb23a' : '#3ad8ff', 2)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.6; g.add(ring); const L = new THREE.SpotLight(warm ? 0xffc070 : 0x80d8ff, 40, 8, 0.45, 0.6, 1.2); L.position.set(x, 4, 1.5); L.target.position.set(x, 0.8, 0); st.add(L, L.target); const top = KT.grp(g, 0, 0.6, 0); return top; };
  const L = mk(-1.25, true), R = mk(1.25, false);
  const bar = KT.bx(0.03, 3, 0.03, KT.glow('#ffffff', 1.5), 0, 1.5, -1.2); st.add(bar);
  const bgL = KT.pl(30, 12, KT.glow('#3a1e0c', 1), -15, 6, -6); const bgR = KT.pl(30, 12, KT.glow('#0c2236', 1), 15, 6, -6); st.add(bgL, bgR);
  return { st, L, R };
}
const pop = (t, a) => ease.outBack(prog(t, a, a + 0.3));
function yearTags(g, t) { const a = prog(t, 0.1, 0.35); text(g, '1995', E.W * 0.31, E.H * 0.88, { size: 64, font: 'Bungee', weight: 400, color: '#f2c23a', stroke: 10, strokeColor: '#111', alpha: a }); text(g, '2026', E.W * 0.69, E.H * 0.88, { size: 64, font: 'Bungee', weight: 400, color: '#5ad8ff', stroke: 10, strokeColor: '#111', alpha: a }); }

// a21 — TV de tubo → TV fina; tijolão → smartphone
registerShot('a21', {
  kind: '3d',
  init() {
    const { st, L, R } = compareStage(); const fs = KT.screenTex(160, 90, false); const ps = KT.screenTex(90, 190, false);
    const cs0 = KT.screenTex(160, 120); const tv1 = KT.crt({ w: 0.8, screen: cs0.tex }); tv1.position.y = 0; L.add(tv1);
    const tv2 = KT.flatTV({ w: 1.25, screen: fs.tex }); R.add(tv2);
    const ph1 = KT.brickPhone(); ph1.scale.setScalar(3.4); ph1.position.y = 0.75; L.add(ph1);
    const ph2 = KT.smartphone(ps.tex); ph2.scale.setScalar(4); ph2.position.y = 0.55; R.add(ph2);
    return { stage: st, tv1, tv2, ph1, ph2, fs, ps, cs0 };
  },
  draw(s, t) {
    s.fs.draw((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a1a6a'); gr.addColorStop(0.5, '#e8448a'); gr.addColorStop(1, '#3ad8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(w * 0.45, h * 0.35); g.lineTo(w * 0.58, h * 0.5); g.lineTo(w * 0.45, h * 0.65); g.fill(); });
    s.ps.draw((g, w, h) => KT.drawPhone(g, w, h, t + 2)); s.cs0.draw((g, w, h) => KT.drawGame(g, w, h, t + 5));
    const swap = 1.2; const a = t < swap ? pop(t, 0.05) * (1 - ease.in(prog(t, swap - 0.2, swap))) : 0, b = t >= swap ? pop(t, swap) : 0;
    s.tv1.scale.setScalar(Math.max(0.001, a)); s.tv2.scale.setScalar(Math.max(0.001, a)); s.ph1.scale.setScalar(Math.max(0.001, b) * 3.4); s.ph2.scale.setScalar(Math.max(0.001, b) * 4);
    [s.tv1, s.tv2, s.ph1, s.ph2].forEach((o, i) => (o.rotation.y = Math.sin(t * 1.2 + i) * 0.35));
    KT.cam(s.stage, t, [[0, { pos: [0, 1.6, 4.6], look: [0, 1.0, 0], fov: 40 }], [2.35, { pos: [0, 1.45, 4.0], look: [0, 1.0, 0], fov: 40 }]]);
  },
  overlay(g, t) { yearTags(g, t); },
});

// a22 — fita K7 → fone sem fio
registerShot('a22', {
  kind: '3d',
  init() {
    const { st, L, R } = compareStage(); const ps = KT.screenTex(90, 190, false);
    const cs = KT.cassette('#e8443a'); cs.scale.setScalar(7); cs.position.y = 0.55; L.add(cs);
    const wm = KT.boombox(); wm.scale.setScalar(0.9); wm.position.set(0, 0, 0.1); L.add(wm); wm.visible = false;
    const eb = KT.earbuds(); eb.scale.setScalar(6); eb.position.y = 0.5; R.add(eb);
    const ph = KT.smartphone(ps.tex); ph.scale.setScalar(3.2); ph.position.set(0.35, 0.3, -0.25); R.add(ph);
    const notes = []; for (let i = 0; i < 5; i++) { const n = KT.sp(0.05, KT.glow(i % 2 ? '#3ad8ff' : '#ff3ad8', 1.8), 0, 0, 0, 8, 6); R.add(n); notes.push(n); }
    return { stage: st, cs, eb, ph, ps, notes };
  },
  draw(s, t) {
    s.ps.draw((g, w, h) => { g.fillStyle = '#121218'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff3ad8'); gr.addColorStop(1, '#3ad8ff'); g.fillStyle = gr; g.fillRect(w * 0.15, h * 0.15, w * 0.7, w * 0.7); for (let i = 0; i < 12; i++) { const bh = (0.3 + 0.7 * Math.abs(Math.sin(t * 6 + i))) * h * 0.12; g.fillRect(w * 0.12 + i * w * 0.065, h * 0.78 - bh, w * 0.04, bh); } });
    const a = pop(t, 0.05), b = pop(t, 0.55); s.cs.scale.setScalar(Math.max(0.001, a) * 7); s.eb.scale.setScalar(Math.max(0.001, b) * 6); s.ph.scale.setScalar(Math.max(0.001, b) * 3.2);
    s.cs.rotation.y = Math.sin(t * 1.4) * 0.4; s.eb.rotation.y = t * 1.2;
    s.notes.forEach((n, i) => { const u = ((t * 0.6 + i / 5) % 1); n.position.set(Math.sin(u * 6 + i) * 0.4, 0.5 + u * 1.5, 0); n.scale.setScalar(b * (1 - u)); });
    KT.cam(s.stage, t, [[0, { pos: [0, 1.45, 4.0], look: [0, 1.0, 0], fov: 40 }], [1.85, { pos: [0, 1.4, 3.6], look: [0, 1.0, 0], fov: 40 }]]);
  },
  overlay(g, t) { yearTags(g, t); },
});

// a23 — a cidade cresce e vira o futuro
registerShot('a23', {
  kind: '3d',
  init() { const { st, R, hero } = roofScene(); const F = KT.futureTowers(st, 18); return { stage: st, R, hero, F }; },
  draw(s, t) {
    const h = s.hero; h.setPose(addPose(POSE.stand, { head: [-0.12, 0, 0] })); h.rotation.y = Math.PI;
    const k = ease.inOut(prog(t, 0.25, 2.5));
    s.F.forEach((b, i) => { const kk = Math.max(0.001, ease.out(clamp(k * 1.4 - i * 0.03))); b.scale.y = kk; b.position.y = (b.userData.h * kk) / 2; });
    s.R.towers.forEach(b => { b.scale.y = 1 + k * 1.2; b.position.y = (b.userData.h * b.scale.y) / 2; });
    s.stage.hemi.color.set(new THREE.Color('#8a7a90').lerp(new THREE.Color('#6a5aa8'), k));
    s.R.traffic.forEach((c, i) => { const dir = i % 2 ? 1 : -1; c.position.z = -20 - i * 12 + dir * t * 8; });
    const Y = s.R.Y; KT.cam(s.stage, t, [[0, { pos: [-0.2, Y + 1.7, -2.6], look: [-1.5, Y + 4, -70], fov: 46 }], [3.0, { pos: [0.6, Y + 1.5, -1.6], look: [-1, Y + 12, -80], fov: 50 }]]);
  },
});

// a24 — olha direto para a câmera
registerShot('a24', {
  kind: '3d',
  init() { const { st, S } = sunsetStreet({ peds: 6, seed: 34 }); const hero = person(HERO); hero.position.set(-1.4, 0.16, SZ + 6.3); hero.rotation.y = Math.PI * 0.92; st.add(hero); return { stage: st, S, hero }; },
  draw(s, t) {
    s.S.update(t + 50);
    const h = s.hero; h.setPose(addPose(POSE.stand, { spine: [0, 0.05, 0] }));
    reach(h, 'L', h.localToWorld(new THREE.Vector3(0.24, 0.98, 0.02)).toArray(), [1, 0, -1]);
    const hp = h.J.head.localToWorld(new THREE.Vector3(0, 0.12, 0)).toArray();
    KT.cam(s.stage, t, [[0, { pos: [hp[0] + 0.2, hp[1] - 0.15, hp[2] - 2.0], look: [hp[0], hp[1] - 0.15, hp[2]], fov: 36 }], [3.35, { pos: [hp[0] + 0.15, hp[1] - 0.08, hp[2] - 1.35], look: [hp[0], hp[1] - 0.12, hp[2]], fov: 34 }]]);
    lookAt(h, s.stage.camera.position.toArray(), 1); h.brows(t > 1.2 ? 0.8 : 0.3); h.smile(0.35); h.blink(blinkAt(t, 20));
  },
});

// a25 — "ou tentaria voltar para 2026?": recua e mostra a pergunta
registerShot('a25', {
  kind: '3d',
  init() { const { st, S } = sunsetStreet({ peds: 6, seed: 35 }); const hero = person(HERO); hero.position.set(-1.4, 0.16, SZ + 6.3); hero.rotation.y = Math.PI * 0.92; st.add(hero); const low = KT.car({ color: '#a8202a' }); low.position.set(-6.5, 0, SZ + 3.4); st.add(low); return { stage: st, S, hero, low }; },
  draw(s, t) {
    s.S.update(t + 60);
    const h = s.hero; const sh = ease.inOut(prog(t, 0.6, 1.0));
    h.setPose(addPose(POSE.stand, { spine: [0, 0.05, 0] }));
    reach(h, 'L', h.localToWorld(new THREE.Vector3(0.42, 1.05, 0.25)).toArray(), [1, -0.6, -0.3], sh);
    reach(h, 'R', h.localToWorld(new THREE.Vector3(-0.42, 1.05, 0.25)).toArray(), [-1, -0.6, -0.3], sh);
    if (sh > 0) { h.J.haL.rotation.set(-1.2 * sh, 0, 0); h.J.haR.rotation.set(-1.2 * sh, 0, 0); }
    const hp = h.J.head.localToWorld(new THREE.Vector3(0, 0.12, 0)).toArray();
    KT.cam(s.stage, t, [[0, { pos: [hp[0] + 0.15, hp[1] - 0.08, hp[2] - 1.35], look: [hp[0], hp[1] - 0.12, hp[2]], fov: 34 }], [5.2, { pos: [hp[0] + 1.2, hp[1] + 0.4, hp[2] - 6.2], look: [hp[0], hp[1] - 0.2, hp[2]], fov: 40 }]], ease.inOut);
    lookAt(h, s.stage.camera.position.toArray(), 1); h.brows(1); h.smile(0.25); h.blink(blinkAt(t, 21));
  },
  overlay(g, t) { KT.questionCard(g, t, 1.6); },
});
