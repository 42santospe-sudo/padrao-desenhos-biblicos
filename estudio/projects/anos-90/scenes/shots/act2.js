// act2.js — Dia 2 (internet, telefone, orelhão) e Dia 7 (fita K7 e CD) — 23,8–47,2
import { E, registerShot } from '/engine/core.js';
import * as KT from '../kit.js';
const { THREE, K, person, HERO, POSE, pose, mixPose, addPose, walk, reach, lookAt, blinkAt, ease, clamp, lerp, prog } = KT;
const SZ = KT.STREET_Z;
const V3 = (a) => new THREE.Vector3(...a);
const headPt = (h, x, y, z) => h.J.head.localToWorld(new THREE.Vector3(x, y, z)).toArray();

// herói sentado na cadeira da escrivaninha (olhando para +x)
function seatHero(st) { const h = person(HERO); h.position.set(1.85, 0.6, -0.9); h.rotation.y = Math.PI / 2; st.add(h); return h; }
const SIT = pose({ ...POSE.sit, hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0] });
function roomDay(o = {}) {
  const st = KT.world({ mood: 'day', key: 2.2, ambient: 0.85, fog: [60, 400] }); KT.aimSun(st, [0.5, 1, -1], [-0.2, 0.6, -1], 8, 30);
  const R = KT.room90(st, o); KT.heroHouse(st); R.setBlinds(1.1, 0.5); return { st, R };
}

// a08 — DIA 2: liga o PC bege
registerShot('a08', {
  kind: '3d',
  init() { const pc = KT.screenTex(160, 120); const { st, R } = roomDay({ screens: { pc: pc.tex } }); const hero = seatHero(st); return { stage: st, R, hero, pc }; },
  draw(s, t) {
    s.pc.draw((g, w, h) => { if (t < 1.25) { g.fillStyle = '#050505'; g.fillRect(0, 0, w, h); } else if (t < 1.9) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0c0c0'; for (let i = 0; i < Math.floor((t - 1.25) * 14); i++) g.fillRect(6, 8 + i * 9, 30 + ((i * 37) % 90), 5); } else KT.drawPC(g, w, h, t, 0.06 * prog(t, 2.2, 3.3)); });
    const h = s.hero; h.setPose(addPose(SIT, { spine: [0.12, 0, 0] }));
    const press = ease.inOut(prog(t, 0.75, 1.1)) * (1 - ease.inOut(prog(t, 1.3, 1.7)));
    reach(h, 'L', press > 0.01 ? V3([2.36, 1.12, -1.45]).lerp(V3([2.3, 0.82, -1.05]), 1 - press).toArray() : [2.3, 0.82 + Math.abs(Math.sin(t * 13)) * 0.02 * (t > 2 ? 1 : 0), -1.0], [-0.2, -1, -0.5]);
    reach(h, 'R', [2.3, 0.82 + Math.abs(Math.sin(t * 11 + 1)) * 0.02 * (t > 2 ? 1 : 0), -0.78], [-0.2, -1, 0.5]);
    lookAt(h, press > 0.3 ? [2.4, 1.0, -1.45] : [2.53, 0.98, -0.92], 1); h.blink(blinkAt(t, 7));
    s.R.modem.leds.forEach((l, i) => (l.visible = t > 2 && Math.sin(t * 20 + i * 2) > 0));
    KT.cam(s.stage, t, [[0, { pos: [0.55, 1.65, 0.75], look: [2.3, 1.0, -0.95], fov: 42 }], [3.3, { pos: [0.95, 1.55, 0.45], look: [2.35, 1.0, -0.95], fov: 39 }]]);
  },
  overlay(g, t) { KT.dayCard(g, t, 'DIA 2'); },
});

// a09 — conectando… a barra não anda; herói desaba na mesa
registerShot('a09', {
  kind: '3d',
  init() { const pc = KT.screenTex(160, 120); const { st, R } = roomDay({ screens: { pc: pc.tex } }); const hero = seatHero(st); return { stage: st, R, hero, pc }; },
  draw(s, t) {
    s.pc.draw((g, w, h) => KT.drawPC(g, w, h, t + 3, 0.08 + 0.04 * prog(t, 0, 3.5)));
    s.R.modem.leds.forEach((l, i) => (l.visible = Math.sin(t * 24 + i * 2.3) > 0));
    const h = s.hero; const sl = ease.inOut(prog(t, 1.7, 2.4));
    h.setPose(addPose(SIT, { spine: [0.12 + 0.55 * sl, 0, 0], head: [0.45 * sl, 0, 0] }));
    reach(h, 'L', V3([2.3, 0.82, -1.0]).lerp(V3([2.18, 0.83, -0.82]), sl).toArray(), [-0.2, -1, -0.5]);
    reach(h, 'R', V3([2.3, 0.82, -0.78]).lerp(V3([2.18, 0.83, -1.0]), sl).toArray(), [-0.2, -1, 0.5]);
    if (sl < 0.5) lookAt(h, [2.53, 0.98, -0.92], 1); h.blink(sl > 0.6 ? 1 : blinkAt(t, 8)); h.brows(-1);
    KT.cam(s.stage, t, [[0, { pos: [2.02, 1.0, -0.88], look: [2.55, 0.98, -0.92], fov: 42 }], [1.5, { pos: [1.95, 1.02, -0.86], look: [2.55, 0.97, -0.92], fov: 40 }], [2.1, { pos: [2.05, 1.45, 0.35], look: [2.0, 0.9, -0.9], fov: 44 }], [3.55, { pos: [2.1, 1.35, 0.15], look: [2.05, 0.92, -0.9], fov: 42 }]]);
  },
});

// a10 — sem WhatsApp, Instagram, TikTok: mão vazia, ícones riscados
export const ICON_T = [0.55, 1.5, 2.35];
registerShot('a10', {
  kind: '3d',
  init() { const { st, R } = roomDay(); const hero = person(HERO); hero.position.set(-0.4, 0, 0.2); hero.rotation.y = 0.35; st.add(hero); return { stage: st, R, hero }; },
  draw(s, t) {
    const h = s.hero; const sh = ease.inOut(prog(t, 2.9, 3.25));
    h.setPose(addPose(POSE.stand, { head: [0.15, 0, 0] }));
    const hp = h.localToWorld(new THREE.Vector3(0.05, 1.12, 0.38)).toArray();
    reach(h, 'L', hp, [1, -0.6, -0.4], ease.out(prog(t, 0.05, 0.45)));
    if (t > 0.05) h.J.haL.rotation.set(-1.2, 0, 0.3);
    reach(h, 'R', h.localToWorld(new THREE.Vector3(-0.45, 1.05, 0.2)).toArray(), [-1, -0.6, -0.4], sh);
    lookAt(h, sh > 0.5 ? s.stage.camera.position.toArray() : hp, 1); h.blink(blinkAt(t, 9)); h.brows(sh * 1.2); h.smile(-0.3);
    KT.cam(s.stage, t, [[0, { pos: [-1.2, 1.55, 2.15], look: [0.25, 1.3, 0.0], fov: 42 }], [3.4, { pos: [-1.0, 1.5, 1.85], look: [0.25, 1.3, 0.0], fov: 40 }]]);
  },
  overlay(g, t) { KT.appIcons(g, t, ICON_T); },
});

// a11 — telefone fixo: tira do gancho e disca
registerShot('a11', {
  kind: '3d',
  init() { const { st, R } = roomDay(); const hero = seatHero(st); const hs = KT.handset(); return { stage: st, R, hero, hs }; },
  draw(s, t) {
    const h = s.hero; h.setPose(addPose(SIT, { spine: [0.08, 0, 0], head: [0, 0, -0.18] }));
    const up = ease.inOut(prog(t, 0.45, 1.0)); const base = [2.5, 0.92, -0.35];
    const ear = headPt(h, -0.17, 0.12, 0.05);
    const pR = V3(base).lerp(V3(ear), up).toArray();
    reach(h, 'R', t < 0.45 ? V3([2.2, 0.82, -0.7]).lerp(V3(base), ease.inOut(prog(t, 0.0, 0.45))).toArray() : pR, [0, -1, 0.6]);
    s.R.phone.handset.visible = t < 0.45;
    if (t >= 0.45 && !s.hs.parent) KT.holdIn(h, 'R', s.hs, 0, -0.07, 0.03);
    if (t < 0.45 && s.hs.parent) s.hs.parent.remove(s.hs);
    const dial = t > 1.1 && t < 2.8; const kx = 2.53 + Math.sin(Math.floor(t * 5) * 1.7) * 0.02, kz = -0.32 + Math.cos(Math.floor(t * 5) * 2.3) * 0.02;
    reach(h, 'L', dial ? [kx, 0.88 + Math.abs(Math.sin(t * Math.PI * 5)) * 0.03, kz] : [2.25, 0.82, -1.0], [-0.2, -1, -0.5], 1);
    lookAt(h, dial ? [2.5, 0.85, -0.3] : [2.6, 1.0, -0.9], 1); h.blink(blinkAt(t, 10));
    KT.cam(s.stage, t, [[0, { pos: [2.25, 1.45, 0.75], look: [1.9, 1.2, -0.85], fov: 42 }], [4.0, { pos: [2.2, 1.42, 0.55], look: [1.9, 1.25, -0.85], fov: 39 }]]);
  },
});

// a12 — orelhão na calçada
registerShot('a12', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.3, ambient: 1.0 }); KT.aimSun(st, [-16, 0, -10], [-0.45, 0.8, -0.6], 16, 60);
    KT.heroHouse(st); const S = KT.street(st, { peds: 8, seed: 12 });
    const ph = KT.payphone(); ph.position.set(-16, 0.16, SZ + 6.3); ph.rotation.y = Math.PI / 2; st.add(ph);
    const c = KT.driver(st, { color: '#3a5aa8', lane: 1, speed: 10, x0: -30 });
    const hero = person(HERO); hero.position.set(-16 + 0.2, 0.16, SZ + 6.3 + 0.08); hero.rotation.y = -0.45; st.add(hero);
    const hs = KT.handset('#3a3a3e'); KT.holdIn(hero, 'L', hs, 0, -0.07, 0.03); ph.handset.visible = false;
    return { stage: st, S, ph, hero, c };
  },
  draw(s, t) {
    s.S.update(t + 14); s.c.drive(t);
    const h = s.hero; h.setPose(addPose(POSE.stand, { head: [0.05, 0, -0.15], spine: [0.05, 0, 0] }));
    reach(h, 'L', headPt(h, 0.17, 0.12, 0.05), [0, -1, -0.6]);
    reach(h, 'R', [-16 - 0.3, 1.45 + (t < 0.45 ? 0.05 : -0.03), SZ + 6.3 - 0.05], [0, -1, -0.5], 1);
    h.blink(blinkAt(t, 11));
    KT.cam(s.stage, t, [[0, { pos: [-14.6, 1.55, SZ + 8.6], look: [-15.95, 1.45, SZ + 6.3], fov: 40 }], [1.55, { pos: [-14.8, 1.55, SZ + 8.75], look: [-15.95, 1.45, SZ + 6.3], fov: 37 }]]);
  },
});

// a13 — DIA 7: andando com o som no ombro
registerShot('a13', {
  kind: '3d',
  init() {
    const st = KT.world({ mood: 'day', key: 2.4, ambient: 1.0 }); KT.aimSun(st, [-14, 0, -10], [-0.45, 0.8, -0.6], 22, 60);
    KT.heroHouse(st); const S = KT.street(st, { peds: 10, seed: 13 });
    const c = KT.driver(st, { color: '#e8dcb8', lane: -1, speed: 8, x0: 10, convertible: true });
    S.walkers.forEach(w => { if (w.userData.z > SZ) w.userData.z -= 12.3; });
    const hero = person(HERO); hero.rotation.y = -Math.PI / 2; st.add(hero);
    const bb = KT.boombox(); bb.position.set(-0.33, 0.6, -0.05); bb.rotation.set(0, -Math.PI / 2, 0.15); hero.J.spine.add(bb);
    return { stage: st, S, hero, c, bb };
  },
  draw(s, t) {
    s.S.update(t + 20); s.c.drive(t);
    const h = s.hero; const x = 1.5 - t * 1.45; h.position.set(x, 0.16, SZ + 6.0);
    h.setPose(addPose(walk(t * 6.6 + 1, 1.05), { spine: [-0.06, 0, 0.08], head: [-0.05, 0, -0.05] }));
    reach(h, 'R', h.J.spine.localToWorld(new THREE.Vector3(-0.33, 0.98, -0.05)).toArray(), [-0.2, -1, 0]);
    lookAt(h, s.stage.camera.position.toArray(), 0.35); h.smile(0.7); h.blink(blinkAt(t, 12));
    KT.cam(s.stage, t, [[0, { pos: [x - 3.6, 1.2, SZ + 3.2], look: [x, 1.4, SZ + 6.0], fov: 40 }]]);
    s.stage.camera.position.set(x - 3.4, 1.15, SZ + 3.1); s.stage.camera.lookAt(x - 0.2, 1.35, SZ + 6.0);
  },
  overlay(g, t) { KT.dayCard(g, t, 'DIA 7'); },
});

// a14 — fita K7 no som; CD no discman
registerShot('a14', {
  kind: '3d',
  init() {
    const { st, R } = roomDay(); R.boombox.visible = false;
    const bb = KT.boombox(); bb.position.set(2.05, 0.8, 2.08); bb.rotation.y = Math.PI; st.add(bb);
    const dm = KT.discman(); dm.position.set(2.5, 0.8, 1.98); st.add(dm); dm.lid.rotation.x = -1.3;
    const cd = KT.cdDisc(); cd.rotation.x = -Math.PI / 2; st.add(cd);
    const cs = KT.cassette('#f2c23a');
    const hero = person(HERO); hero.position.set(1.45, 0, 1.5); hero.rotation.y = 0.55; st.add(hero);
    return { stage: st, R, bb, dm, cd, cs, hero };
  },
  draw(s, t) {
    const h = s.hero; h.setPose(addPose(POSE.stand, { spine: [0.18, 0, 0], head: [0.35, 0, 0] }));
    // fita: na mão → entra no deck
    const ins = ease.inOut(prog(t, 0.2, 0.75));
    const deck = [2.05, 0.95, 2.0];
    const cp = V3([1.95, 1.18, 1.72]).lerp(V3(deck), ins);
    if (t < 0.85) { s.cs.position.copy(cp); s.cs.rotation.set(0, Math.PI, 0); if (!s.cs.parent) s.stage.add(s.cs); reach(h, 'L', [cp.x - 0.04, cp.y - 0.06, cp.z - 0.05], [0.6, -1, -0.3]); }
    else { s.cs.position.set(2.05, 0.95, 2.03); if (t < 2.2) reach(h, 'L', V3([2.02, 0.98, 1.96]).lerp(V3([1.75, 0.9, 1.7]), prog(t, 1.2, 1.8)).toArray(), [0.6, -1, -0.3]); }
    s.bb.door.rotation.x = t < 0.2 ? 0 : t < 0.95 ? -0.5 : -0.5 * (1 - prog(t, 0.95, 1.1));
    // CD: desce girando no discman
    const cdk = ease.inOut(prog(t, 2.5, 3.2)); const cdp = V3([2.42, 1.12, 1.8]).lerp(V3([2.5, 0.84, 1.98]), cdk);
    s.cd.position.copy(cdp); s.cd.rotation.set(-Math.PI / 2 + (1 - cdk) * 0.4, 0, t * 9);
    s.cd.visible = t > 2.2;
    if (t > 2.2) reach(h, 'L', t < 3.3 ? [cdp.x - 0.07, cdp.y + 0.01, cdp.z - 0.03] : V3([2.4, 0.9, 1.85]).lerp(V3([1.75, 0.9, 1.7]), prog(t, 3.3, 3.9)).toArray(), [0.6, -1, -0.3], 1);
    s.dm.lid.rotation.x = -1.3 * (1 - ease.inOut(prog(t, 3.5, 3.9)));
    h.blink(blinkAt(t, 13));
    KT.cam(s.stage, t, [[0, { pos: [2.6, 1.32, 1.2], look: [2.0, 0.98, 2.0], fov: 38 }], [2.2, { pos: [2.65, 1.3, 1.25], look: [2.1, 0.97, 2.0], fov: 36 }], [2.7, { pos: [2.85, 1.45, 1.15], look: [2.45, 0.9, 1.98], fov: 38 }], [4.5, { pos: [2.85, 1.3, 1.35], look: [2.5, 0.86, 1.98], fov: 34 }]]);
  },
});
