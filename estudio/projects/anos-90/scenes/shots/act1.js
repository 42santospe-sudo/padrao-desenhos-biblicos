// act1.js — O despertar e o Dia 1 (0:00–23,8)
import { E, registerShot, text } from '/engine/core.js';
import * as KT from '../kit.js';
const { THREE, K, person, HERO, POSE, pose, mixPose, addPose, walk, reach, lookAt, placeLying, blinkAt, key, ease, clamp, lerp, prog } = KT;
const SZ = KT.STREET_Z;

// a01 — quarto moderno, noite, herói dormindo, celular vibrando
registerShot('a01', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'night', ambient: 0.7, key: 0.3, fog: [30, 90] });
    const phone = KT.screenTex(90, 190, false);
    const R = KT.roomModern(st, { phoneScreen: phone.tex });
    const hero = person(HERO); placeLying(hero, -2.0, 0.6, -1.4); hero.setPose(pose({ ...POSE.lie, head: [0, 0.45, 0.1] })); hero.blink(1); st.add(hero);
    R.blanket.position.y = 0.6; R.blanket.scale.set(1.12, 1.6, 1.0); R.blanket.position.x = 0.45;
    return { stage: st, R, hero, phone };
  },
  draw(s, t) {
    const buzz = (t > 1.2 && t < 1.7) || (t > 2.6 && t < 3.1);
    s.phone.draw((g, w, h) => KT.drawPhone(g, w, h, t - 1.1));
    s.R.phone.position.x = 0.05 + (buzz ? Math.sin(t * 90) * 0.006 : 0);
    s.R.phoneLight.intensity = t > 1.15 ? 2.2 + (buzz ? 1.2 : 0) : 0.2;
    s.hero.J.head.rotation.y = 0.45 + Math.sin(t * 0.8) * 0.03;
    KT.cam(s.stage, t, [[0, { pos: [-0.2, 1.75, 0.6], look: [-2.3, 0.6, -1.1], fov: 42 }], [4.45, { pos: [-1.75, 1.1, -0.55], look: [-2.75, 0.62, -1.35], fov: 36 }]]);
  },
});

// a02 — túnel do tempo (2026 → 1995) e chegada ao quarto dos anos 90
registerShot('a02', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 1.5, ambient: 0.75, fog: [60, 400] });
    KT.aimSun(st, [0, 1, -1], [-0.3, 0.55, -1], 8, 30);
    const R = KT.room90(st); KT.heroHouse(st); R.setBlinds(0.9);
    const hero = person(HERO); placeLying(hero, -2.0, 0.68, -1.4); hero.setPose(pose({ ...POSE.lie, head: [0, 0.4, 0.1] })); hero.blink(1); st.add(hero);
    R.blanket.position.y = 0.66; R.blanket.scale.set(1.12, 1.6, 1.0); R.blanket.position.x = 0.45;
    // túnel
    const tun = KT.grp(st, 0, 200, 0); const cols = ['#ffd23a', '#ff3ad8', '#3ad8ff', '#ffffff'];
    for (let i = 0; i < 60; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(cols[i % 4]).multiplyScalar(1.6), fog: false, toneMapped: false })); ring.position.z = -i * 2.2; tun.add(ring); }
    const objs = [KT.cassette('#e8443a'), KT.vhsTape(), KT.brickPhone(), KT.boombox(), KT.cassette('#2a6ad8'), KT.crt({ w: 0.6 }), KT.controller(), KT.vhsTape()];
    objs.forEach((o, i) => { o.position.set(Math.sin(i * 2.1) * 1.6, Math.cos(i * 1.7) * 1.2, -8 - i * 14); o.scale.setScalar(i === 3 || i === 5 ? 1.4 : 4); tun.add(o); });
    return { stage: st, R, hero, tun, objs };
  },
  draw(s, t) {
    const cam = s.stage.camera;
    if (t < 1.9) {
      const k = t / 1.9; cam.position.set(Math.sin(t * 3) * 0.3, 200, 6 - ease.in(k) * 125); cam.up.set(Math.sin(t * 2.2), Math.cos(t * 2.2), 0); cam.lookAt(0, 200, cam.position.z - 10); cam.fov = 70 + k * 25; cam.updateProjectionMatrix();
      s.objs.forEach((o, i) => { o.rotation.set(t * (1 + i * 0.3), t * 2, t * 0.7); });
    } else {
      cam.up.set(0, 1, 0); const u = t - 1.9;
      KT.cam(s.stage, u, [[0, { pos: [2.4, 1.8, 2.1], look: [-1.6, 0.7, -1.2], fov: 46 }], [1.95, { pos: [1.7, 1.6, 1.4], look: [-1.8, 0.7, -1.3], fov: 42 }]]);
    }
  },
  overlay(g, t) {
    if (t < 1.95) {
      KT.vhsFx(g, t, 1 - prog(t, 1.6, 1.95)); KT.rewindIcon(g, t, 1 - prog(t, 1.5, 1.8));
      const yr = Math.round(lerp(2026, 1995, ease.inOut(prog(t, 0.15, 1.6))));
      const a = prog(t, 0.05, 0.25) * (1 - prog(t, 1.65, 1.9));
      text(g, String(yr), E.W / 2 + 6, E.H / 2 + 10, { size: 230, font: 'Bungee', weight: 400, color: 'rgba(0,0,0,.5)', alpha: a });
      text(g, String(yr), E.W / 2, E.H / 2, { size: 230, font: 'Bungee', weight: 400, color: yr > 2010 ? '#5ad8ff' : '#f2c23a', stroke: 18, strokeColor: '#111', alpha: a });
    }
  },
});

// a03 — DIA 1: acorda e senta na cama, espreguiça
registerShot('a03', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.2, ambient: 0.85, fog: [60, 400] });
    KT.aimSun(st, [-1, 1, -1], [0.25, 0.6, -1], 8, 30);
    const R = KT.room90(st); KT.heroHouse(st); R.setBlinds(0.9);
    const hero = person(HERO); st.add(hero); hero.rotation.order = 'YXZ'; hero.position.set(-2.0, 0.68, -1.4);
    R.blanket.position.set(0.45, 0.66, 0); R.blanket.scale.set(1.12, 1.6, 1.0);
    return { stage: st, R, hero };
  },
  draw(s, t) {
    const h = s.hero, k = ease.inOut(prog(t, 0.45, 1.5));
    h.rotation.set(lerp(-Math.PI / 2, 0, k), Math.PI / 2, 0);
    let p = mixPose(pose({ ...POSE.lie, head: [0, 0.4, 0.1] }), POSE.sitBed, k);
    const sk = ease.inOut(prog(t, 1.75, 2.35)) * (1 - ease.inOut(prog(t, 2.95, 3.5)));
    p = mixPose(p, addPose(POSE.sitBed, { shL: [-2.55, 0, 0.2], shR: [-2.55, 0, -0.2], elL: [0.25, 0, 0], elR: [0.25, 0, 0], spine: [-0.18, 0, 0], head: [-0.25, 0, 0] }), sk);
    h.setPose(p); h.blink(t < 0.9 ? 1 : blinkAt(t, 2)); h.smile(-sk);
    s.R.blanket.position.x = 0.45 + k * 0.25;
    KT.cam(s.stage, t, [[0, { pos: [0.4, 1.45, 0.9], look: [-2.0, 0.85, -1.4], fov: 40 }], [3.55, { pos: [-0.2, 1.4, 0.4], look: [-2.0, 1.05, -1.4], fov: 37 }]]);
  },
  overlay(g, t) { KT.dayCard(g, t, 'DIA 1'); },
});

// a04 — tateia o criado-mudo: o celular sumiu
registerShot('a04', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.2, ambient: 0.85, fog: [60, 400] });
    KT.aimSun(st, [-1, 1, -1], [0.25, 0.6, -1], 8, 30);
    const R = KT.room90(st); KT.heroHouse(st); R.setBlinds(0.9); R.blanket.position.set(0.6, 0.6, 0.0);
    const hero = person(HERO); st.add(hero); hero.position.set(-1.75, 0.64, -0.72);
    return { stage: st, R, hero };
  },
  draw(s, t) {
    const h = s.hero; h.setPose(pose({ ...POSE.sit, hipL: [-1.25, 0, 0.12], hipR: [-1.25, 0, -0.12], knL: [1.25, 0, 0], knR: [1.25, 0, 0], spine: [0.1, 0, 0.32], shL: [0, 0, 0.2], elL: [-0.3, 0, 0] }));
    const pat = Math.abs(Math.sin(t * 7)) * 0.05; const sx = lerp(-2.35, -2.75, prog(t, 0.1, 1.3));
    if (t < 1.45) reach(h, 'R', [sx, 0.6 + pat, -0.12 - 0.08 * Math.sin(t * 3)], [0.3, 0.6, 1]);
    else reach(h, 'R', [-2.3, 0.85, 0.0], [0.3, -0.5, 1], 1);
    const lk = prog(t, 1.35, 1.75);
    lookAt(h, lk < 1 ? [-2.55, 0.55, -0.2] : [-0.4, 1.5, 1.4], lk < 1 ? 1 : 1);
    if (lk > 0) lookAt(h, [-0.4, 1.4, 1.4], ease.inOut(lk));
    h.brows(ease.out(prog(t, 1.4, 1.7)) * 1.2); h.blink(blinkAt(t, 3));
    KT.cam(s.stage, t, [[0, { pos: [-0.75, 1.35, 1.25], look: [-2.3, 0.78, -0.35], fov: 40 }], [2.3, { pos: [-0.85, 1.4, 1.05], look: [-2.0, 1.05, -0.55], fov: 38 }]]);
  },
});

// a05 — pela janela: persiana abre, carros antigos na rua
registerShot('a05', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.3, ambient: 0.95 });
    KT.aimSun(st, [0, 0, -10], [-0.45, 0.8, -0.6], 24, 60);
    const R = KT.room90(st); KT.heroHouse(st);
    const S = KT.street(st, { peds: 8, seed: 5 });
    const c1 = KT.driver(st, { color: '#2f8a86', lane: 1, speed: 8, x0: -16 }); const c2 = KT.driver(st, { color: '#e8dcb8', lane: -1, speed: 7, x0: 12, convertible: true });
    const hero = person(HERO); hero.position.set(0.3, 0, -1.85); hero.rotation.y = Math.PI; st.add(hero);
    return { stage: st, R, S, hero, c1, c2 };
  },
  draw(s, t) {
    s.S.update(t + 3); s.c1.drive(t); s.c2.drive(t);
    const open = ease.inOut(prog(t, 0.15, 0.6)); s.R.setBlinds(1.25 * open + 0.0, ease.inOut(prog(t, 0.2, 0.75)) * 0.92);
    const h = s.hero; h.setPose(POSE.stand); reach(h, 'R', [0.3, 1.6 + 0.4 * prog(t, 0.2, 0.75), -2.35], [-0.6, -0.4, 0.4], 1 - prog(t, 0.8, 1.2));
    lookAt(h, [lerp(-4, 6, prog(t, 1.0, 3.1)), 1.0, -16], 1, 0.8); h.blink(blinkAt(t, 4));
    KT.cam(s.stage, t, [[0, { pos: [1.15, 1.95, -0.55], look: [0.2, 1.45, -6], fov: 46 }], [3.15, { pos: [1.05, 1.92, -0.8], look: [-0.2, 1.2, -14], fov: 42 }]]);
  },
});

// a06 — a rua dos anos 90: herói sai de casa
registerShot('a06', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.3, ambient: 1.0 });
    KT.aimSun(st, [-2, 0, -8], [-0.45, 0.8, -0.6], 26, 60);
    KT.room90(st); const H = KT.heroHouse(st);
    const S = KT.street(st, { peds: 12, seed: 6 });
    const c1 = KT.driver(st, { color: '#a8202a', lane: -1, speed: 9, x0: 26 }); const c2 = KT.driver(st, { color: '#5a2a6a', lane: 1, speed: 8, x0: -34 });
    const hero = person(HERO); st.add(hero);
    return { stage: st, S, H, hero, c1, c2 };
  },
  draw(s, t) {
    s.S.update(t + 6); s.c1.drive(t); s.c2.drive(t);
    s.H.door.rotation.y = -1.6 * ease.out(prog(t, 0.1, 0.7));
    const h = s.hero; const d = Math.max(0, (t - 0.35) * 1.35); h.position.set(-1.4, 0, -2.4 - d); h.rotation.y = Math.PI;
    h.setPose(walk(d * 4.6, clamp(d * 3))); lookAt(h, [lerp(-8, 4, prog(t, 1, 3.5)), 1.4, -16], 0.8, 0.9); h.blink(blinkAt(t, 5));
    KT.cam(s.stage, t, [[0, { pos: [-3.2, 1.6, -17.5], look: [-1.4, 1.3, -3.5], fov: 30 }], [4.05, { pos: [-2.8, 1.6, -16.3], look: [-1.4, 1.2, -6], fov: 30 }]]);
  },
});

// a07 — "Você está nos anos 90!": plano heroico, lowrider pulando ao fundo
registerShot('a07', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.4, ambient: 1.0 });
    KT.aimSun(st, [-1.4, 0, -12], [-0.45, 0.8, -0.6], 22, 60);
    KT.heroHouse(st); const S = KT.street(st, { peds: 8, seed: 7 });
    const low = KT.car({ color: '#a8202a' }); low.position.set(-6, 0, SZ - 3.0); low.rotation.y = Math.PI; st.add(low);
    const hero = person(HERO); hero.position.set(-1.4, 0.16, SZ + 6.3); st.add(hero);
    return { stage: st, S, hero, low };
  },
  draw(s, t) {
    s.S.update(t + 9);
    const hop = (u) => (u > 0 && u < 0.5 ? Math.sin((u / 0.5) * Math.PI) : 0);
    const a = hop(t - 0.9) * 0.9, b = hop(t - 1.6) * 0.7; s.low.body.position.y = (a + b) * 0.55; s.low.body.rotation.z = -(a + b) * 0.25;
    const h = s.hero; h.setPose(addPose(POSE.stand, { spine: [-0.04, 0.1, 0], head: [-0.06, 0.12, 0] }));
    reach(h, 'R', [-1.4 - 0.2, 0.16 + 1.42, SZ + 6.3 + 0.38], [-1, -0.6, -0.2], ease.outBack(prog(t, 0.15, 0.55)));
    if (t > 0.15) { h.J.haR.rotation.set(-0.2, 0, 1.3); }
    reach(h, 'L', [-1.4 + 0.2, 0.16 + 0.95, SZ + 6.3 + 0.05], [1, -0.2, -1], 1);
    lookAt(h, s.stage.camera.position.toArray(), 0.9); h.smile(0.6); h.blink(blinkAt(t, 6));
    K.orbit(s.stage.camera, t, { target: [-1.4, 1.3, SZ + 6.3], radius: [3.4, 3.0], height: [0.45, 0.75], from: -0.75, to: 0.25, dur: 2.5, e: ease.out });
    s.stage.camera.fov = 44; s.stage.camera.updateProjectionMatrix();
  },
});
