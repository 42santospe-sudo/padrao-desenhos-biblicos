// kit.js — peças 3D "mundo aberto anos 90" (low-poly, cel-shading, contorno preto nos personagens e carros).
// Personagem articulado (mesmo herói em todo o vídeo), casa, rua, carros, palmeiras, orelhão, locadora,
// objetos da época (TV de tubo, PC bege, fita K7, CD, VHS) e objetos modernos para comparação.
import * as K from '/engine/three-kit.js';
import { E, rng, clamp, lerp, ease, key, text, alpha, prog, noise, mood } from '/engine/core.js';
export const THREE = K.THREE;
export { K };

// ---------------------------------------------------------------- materiais
let _grad = null;
function grad() {
  if (_grad) return _grad;
  const d = new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; return _grad;
}
const _mc = new Map();
export function tm(c, o = null) {
  if (!o && _mc.has(c)) return _mc.get(c);
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: grad(), ...(o || {}) });
  if (!o) _mc.set(c, m); return m;
}
export const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
const INK = new THREE.MeshBasicMaterial({ color: 0x0e0e0e, side: THREE.BackSide });
const asM = (m) => (typeof m === 'string' ? tm(m) : m);
const flat = (g) => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };

function mk(geo, m, x = 0, y = 0, z = 0, cast = true) { const me = new THREE.Mesh(geo, Array.isArray(m) ? m.map(asM) : asM(m)); me.position.set(x, y, z); me.castShadow = cast; me.receiveShadow = true; return me; }
export const bx = (w, h, d, m, x, y, z) => mk(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cy = (rt, rb, h, m, x, y, z, seg = 10) => mk(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
export const sp = (r, m, x, y, z, ws = 12, hs = 9) => mk(new THREE.SphereGeometry(r, ws, hs), m, x, y, z);
export const pl = (w, h, m, x, y, z) => { const me = mk(new THREE.PlaneGeometry(w, h), m, x, y, z, false); return me; };
export function rot(m, x = 0, y = 0, z = 0) { m.rotation.set(x, y, z); return m; }
export function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
// contorno de desenho (casca invertida com espessura absoluta)
export function outline(mesh, t = 0.012) {
  const g = mesh.geometry; g.computeBoundingBox(); const s = new THREE.Vector3(), c = new THREE.Vector3(); g.boundingBox.getSize(s); g.boundingBox.getCenter(c);
  const o = new THREE.Mesh(g, INK); o.scale.set(s.x ? (s.x + 2 * t) / s.x : 1, s.y ? (s.y + 2 * t) / s.y : 1, s.z ? (s.z + 2 * t) / s.z : 1);
  o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z)); o.castShadow = false; o.receiveShadow = false; mesh.add(o); return mesh;
}
export const tex = (w, h, draw, repeat = null, nearest = false) => { const t = K.canvasTex(w, h, draw, repeat); if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; } return t; };
// textura dinâmica (telas): devolve {tex, draw(fn)}
export function screenTex(w, h, nearest = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
  return { tex: t, g: c.getContext('2d'), w, h, draw(fn) { fn(this.g, w, h); t.needsUpdate = true; } };
}
function speckle(g, w, h, base, n, cols, size = 2, seed = 3) { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = size * (0.5 + r()); g.fillRect(r() * w, r() * h, s, s); } }
const TX = {};
export const T = {
  stucco: (c) => (TX['st' + c] ||= tex(256, 256, (g, w, h) => speckle(g, w, h, c, 2600, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.08)'], 3, 5), [2, 1])),
  asphalt: () => (TX.asp ||= tex(512, 512, (g, w, h) => { speckle(g, w, h, '#4a4846', 9000, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.07)', 'rgba(120,110,100,.2)'], 3, 7); g.strokeStyle = 'rgba(20,20,20,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 0); g.bezierCurveTo(120, 200, 60, 300, 140, 512); g.stroke(); g.beginPath(); g.moveTo(400, 0); g.bezierCurveTo(330, 150, 450, 330, 380, 512); g.stroke(); }, [12, 2])),
  walk: () => (TX.walk ||= tex(256, 256, (g, w, h) => { speckle(g, w, h, '#bdb6a6', 2000, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.1)'], 3, 9); g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [40, 1])),
  grass: () => (TX.grass ||= tex(256, 256, (g, w, h) => speckle(g, w, h, '#6a9a3e', 6000, ['#5a8a34', '#7aaa4a', '#4e7a2e', '#8ab656'], 3, 11), [8, 8])),
  dirt: () => (TX.dirt ||= tex(256, 256, (g, w, h) => speckle(g, w, h, '#9a8466', 4000, ['#8a7456', '#aa9476', '#7a6446'], 3, 12), [6, 6])),
  planks: (c = '#7a5236') => (TX['pl' + c] ||= tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(4); for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; g.fillRect(x, 0, 32, h); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, 0, 3, h); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(40,20,10,.15)'; g.fillRect(x + 6 + r() * 20, r() * h, 2, 30 + r() * 60); } } }, [3, 1])),
  wallpaper: () => (TX.wp ||= tex(128, 128, (g, w, h) => { g.fillStyle = '#e6d6b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8c49a'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); g.fillStyle = '#c8746a'; for (let y = 16; y < h; y += 64) for (let x = 6; x < w; x += 32) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }, [6, 2])),
  carpet: () => (TX.carp ||= tex(256, 256, (g, w, h) => speckle(g, w, h, '#4a6a8a', 9000, ['#3e5c7a', '#56769a', '#46668a', '#6a5a7a'], 2, 13), [5, 5])),
  tiles: () => (TX.tl ||= tex(256, 256, (g, w, h) => { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { g.fillStyle = '#c8c0b0'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [6, 6])),
  roofTiles: (c) => (TX['rf' + c] ||= tex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 12, w, 4); for (let x = (y / 16) % 2 ? 0 : 8; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, y, 2, 16); } } }, [4, 4])),
  chain: () => (TX.chain ||= (() => { const t = tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#c8ccd0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); }, [20, 3]); return t; })()),
  leaf: () => (TX.leaf ||= tex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#3d6a26'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); for (let x = 6; x < w - 6; x += 9) { const L = (h / 2 - 2) * Math.sin(Math.PI * (0.15 + 0.85 * x / w)); g.strokeStyle = x % 2 ? '#4f8a2e' : '#5e9a36'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 14, h / 2 - L); g.moveTo(x, h / 2); g.lineTo(x + 14, h / 2 + L); g.stroke(); } })),
  leafDead: () => (TX.leafD ||= tex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#7a6236'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); for (let x = 6; x < w - 6; x += 10) { const L = (h / 2 - 4) * Math.sin(Math.PI * (0.2 + 0.8 * x / w)); g.strokeStyle = '#8a7244'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 6, h / 2 + L); g.moveTo(x, h / 2); g.lineTo(x + 2, h / 2 + L * 0.8); g.stroke(); } })),
};

// ---------------------------------------------------------------- personagem
const BASE = { skin: '#c08a60', shirt: '#d04040', sleeve: 'short', bottom: 'jeans', bottomColor: '#3a5a8a', shoes: 'sneakers', shoeColor: '#f0f0f0', hair: 'short', hairColor: '#1a1410', cap: null, moustache: false, goatee: false, watch: false, girth: 1, scale: 1 };
export const HERO = { ...BASE, skin: '#a8673f', shirt: 'hero', bottom: 'shorts', bottomColor: '#f0eee6', shoes: 'slides', shoeColor: '#f4f4f0', hair: 'fade', moustache: true, goatee: true, watch: true };
export const JOINTS = ['pelvis', 'spine', 'head', 'shL', 'elL', 'haL', 'shR', 'elR', 'haR', 'hipL', 'knL', 'ftL', 'hipR', 'knR', 'ftR'];
export function pose(o = {}) { const p = { py: 0 }; for (const j of JOINTS) p[j] = [0, 0, 0]; for (const k in o) p[k] = Array.isArray(o[k]) ? [...o[k]] : o[k]; return p; }
export const POSE = {
  stand: pose({ shL: [0.02, 0, 0.12], shR: [0.02, 0, -0.12], elL: [-0.18, 0, 0], elR: [-0.18, 0, 0], haL: [0, 0, 0], haR: [0, 0, 0] }),
  lie: pose({ py: -0.92, shL: [0, 0, 0.18], shR: [0, 0, -0.18], elL: [-0.2, 0, 0], elR: [-0.2, 0, 0], head: [0, 0.35, 0] }),
  sitBed: pose({ py: -0.92, hipL: [-1.5, 0, 0.06], hipR: [-1.5, 0, -0.06], knL: [0.1, 0, 0], knR: [0.1, 0, 0], shL: [-0.2, 0, 0.25], shR: [-0.2, 0, -0.25], elL: [-0.4, 0, 0], elR: [-0.4, 0, 0], spine: [0.08, 0, 0] }),
  sit: pose({ py: -0.92, hipL: [-1.5, 0, 0.1], hipR: [-1.5, 0, -0.1], knL: [1.5, 0, 0], knR: [1.5, 0, 0], ftL: [0, 0, 0], ftR: [0, 0, 0], shL: [-0.25, 0, 0.15], shR: [-0.25, 0, -0.15], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0] }),
};
export const mixPose = (a, b, k) => { const p = { py: lerp(a.py, b.py, k) }; for (const j of JOINTS) p[j] = a[j].map((v, i) => lerp(v, b[j][i], k)); return p; };
export const addPose = (a, d) => { const p = pose(a); for (const k in d) { if (k === 'py') p.py += d.py; else p[k] = p[k].map((v, i) => v + d[k][i]); } return p; };
// ciclo de caminhada (ph em radianos; amp 1 = passo normal)
export function walk(ph, amp = 1, base = POSE.stand) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return addPose(base, { py: -0.025 * Math.abs(s) * amp + 0.012, hipL: [-0.42 * s * amp, 0, 0], hipR: [0.42 * s * amp, 0, 0], knL: [(0.08 + 0.7 * Math.max(0, c)) * amp, 0, 0], knR: [(0.08 + 0.7 * Math.max(0, -c)) * amp, 0, 0],
    ftL: [-0.15 * Math.max(0, c) * amp, 0, 0], ftR: [-0.15 * Math.max(0, -c) * amp, 0, 0], shL: [0.38 * s * amp, 0, 0], shR: [-0.38 * s * amp, 0, 0], elL: [-0.25 * amp, 0, 0], elR: [-0.25 * amp, 0, 0], spine: [0.04, 0.07 * s * amp, 0], head: [0, -0.06 * s * amp, 0] });
}

function heroShirt(back = false) {
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = '#1c1c20'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2efe6'; g.beginPath();
    if (!back) { g.moveTo(w * 0.62, 0); g.lineTo(w * 0.9, 0); g.lineTo(w * 0.36, h); g.lineTo(w * 0.08, h); }
    else { g.moveTo(w * 0.1, 0); g.lineTo(w * 0.38, 0); g.lineTo(w * 0.92, h); g.lineTo(w * 0.64, h); }
    g.closePath(); g.fill();
    if (!back) { // cruz vermelha no peito
      g.save(); g.translate(w * 0.26, h * 0.3); g.fillStyle = '#c8272d'; const s = 15; g.beginPath(); g.moveTo(-s * 0.3, -s * 0.3); g.lineTo(-s * 0.7, -s); g.lineTo(s * 0.7, -s); g.lineTo(s * 0.3, -s * 0.3); g.lineTo(s, -s * 0.7); g.lineTo(s, s * 0.7); g.lineTo(s * 0.3, s * 0.3); g.lineTo(s * 0.7, s); g.lineTo(-s * 0.7, s); g.lineTo(-s * 0.3, s * 0.3); g.lineTo(-s, s * 0.7); g.lineTo(-s, -s * 0.7); g.closePath(); g.fill(); g.restore();
      // gola V
      g.strokeStyle = '#f2efe6'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, h * 0.16); g.lineTo(w * 0.64, 0); g.stroke();
    }
  });
}
function limb(len, r, segs) {
  const g = new THREE.Group(); let y = 0;
  for (const [f, m, rs = 1] of segs) { const h = len * f; const me = cy(r * rs, r * rs * 0.9, h + 0.004, m, 0, -y - h / 2, 0, 8); outline(me, 0.009); g.add(me); y += h; }
  return g;
}
const fz = (dy) => 0.125 * Math.sqrt(Math.max(0, 1 - (dy / 0.14) ** 2));
function buildHead(h, o, skinM) {
  const hairM = tm(o.hairColor), dark = tm('#1a1410');
  const skull = mk(flat(new THREE.SphereGeometry(0.125, 10, 8)), skinM, 0, 0.13, 0); skull.scale.set(0.9, 1.12, 1); outline(skull, 0.011); h.add(skull);
  const jaw = bx(0.15, 0.06, 0.15, skinM, 0, 0.035, 0.0); h.add(jaw);
  for (const s of [1, -1]) h.add(bx(0.03, 0.06, 0.045, skinM, s * 0.113, 0.13, 0));
  const eyes = grp(h, 0, 0.148, 0); h.userData.eyes = eyes;
  for (const s of [1, -1]) { eyes.add(bx(0.038, 0.022, 0.01, '#f4efe2', s * 0.042, 0, fz(0.018) + 0.002)); eyes.add(bx(0.016, 0.018, 0.006, '#1a120c', s * 0.042, 0, fz(0.018) + 0.008)); }
  const brows = grp(h, 0, 0.18, 0); h.userData.brows = brows;
  for (const s of [1, -1]) { const b = bx(0.056, 0.016, 0.02, o.hairColor, s * 0.044, 0, fz(0.05) + 0.004); b.rotation.z = s * 0.1; brows.add(b); }
  h.add(bx(0.032, 0.055, 0.04, shadeHex(o.skin, -0.12), 0, 0.112, fz(-0.018) + 0.012));
  const mouth = bx(0.05, 0.011, 0.012, '#5a2020', 0, 0.052, fz(-0.078) + 0.004); h.add(mouth); h.userData.mouth = mouth;
  if (o.moustache) { h.add(bx(0.112, 0.026, 0.03, dark, 0, 0.074, fz(-0.056) + 0.008)); for (const s of [1, -1]) h.add(bx(0.022, 0.045, 0.026, dark, s * 0.056, 0.058, fz(-0.07) + 0.006)); }
  if (o.goatee) h.add(bx(0.042, 0.036, 0.03, dark, 0, 0.022, fz(-0.108) + 0.01));
  if (o.hair !== 'bald') {
    const big = o.hair === 'afro' ? 1.22 : 1;
    const hair = mk(flat(new THREE.SphereGeometry(0.131 * big, 10, 6, 0, Math.PI * 2, 0, Math.PI * (o.hair === 'long' ? 0.55 : 0.4))), hairM, 0, 0.13, -0.004); hair.scale.set(0.93, 1.12, 1.02); hair.rotation.x = -0.28; h.add(hair);
    if (o.hair === 'fade') { const fd = mk(flat(new THREE.SphereGeometry(0.128, 10, 6, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.25)), tm(shadeHex(o.skin, -0.35)), 0, 0.13, -0.006); fd.scale.set(0.92, 1.12, 1.01); fd.rotation.x = -0.35; h.add(fd); }
    if (o.hair === 'long') h.add(bx(0.22, 0.26, 0.06, hairM, 0, 0.04, -0.1));
  }
  if (o.cap) { const cm = tm(o.cap); const d = mk(flat(new THREE.SphereGeometry(0.137, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.42)), cm, 0, 0.14, 0); d.scale.set(0.93, 1.1, 1.04); d.rotation.x = -0.12; outline(d, 0.008); h.add(d); const brim = bx(0.2, 0.014, 0.12, cm, 0, 0.2, o.capBack ? -0.17 : 0.17); h.add(brim); }
}
export function shadeHex(c, k) { const a = new THREE.Color(c); const b = new THREE.Color(k < 0 ? '#000' : '#fff'); return '#' + a.lerp(b, Math.abs(k)).getHexString(); }

export function person(opts = HERO) {
  const o = { ...BASE, ...opts }; const gth = o.girth;
  const root = new THREE.Group(), body = grp(root); body.scale.setScalar(o.scale); const J = {};
  const skin = tm(o.skin), botM = tm(o.bottomColor);
  const shirtM = o.shirt === 'hero' ? tm('#1c1c20') : tm(o.shirt);
  const pelvis = (J.pelvis = grp(body, 0, 0.92, 0));
  pelvis.add(outline(bx(0.36 * gth, 0.2, 0.23 * gth, botM, 0, -0.03, 0), 0.01));
  const spine = (J.spine = grp(pelvis, 0, 0.06, 0));
  const tg = new THREE.BoxGeometry(0.46 * gth, 0.54, 0.25 * gth); const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) < 0) { pa.setX(i, pa.getX(i) * 0.82); pa.setZ(i, pa.getZ(i) * 0.92); } tg.computeVertexNormals();
  const front = o.shirt === 'hero' ? tm('#ffffff', { map: heroShirt(false) }) : shirtM, back = o.shirt === 'hero' ? tm('#ffffff', { map: heroShirt(true) }) : shirtM;
  const torso = mk(tg, [shirtM, shirtM, shirtM, shirtM, front, back], 0, 0.27, 0); outline(torso, 0.012); spine.add(torso);
  if (o.stripe) spine.add(bx(0.47 * gth, 0.08, 0.26 * gth, o.stripe, 0, 0.32, 0));
  spine.add(cy(0.055, 0.062, 0.12, skin, 0, 0.58, 0, 8));
  const head = (J.head = grp(spine, 0, 0.6, 0)); buildHead(head, o, skin);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'L' : 'R';
    const sh = (J['sh' + L] = grp(spine, s * 0.265 * gth, 0.47, 0));
    sh.add(sp(0.072 * gth, shirtM, 0, -0.01, 0, 8, 6));
    const long = o.sleeve === 'long';
    sh.add(limb(0.29, 0.05, long ? [[1, shirtM, 1.3]] : [[0.5, shirtM, 1.32], [0.5, skin, 1]]));
    const el = (J['el' + L] = grp(sh, 0, -0.29, 0)); el.add(sp(0.047, long ? shirtM : skin, 0, 0, 0, 8, 6));
    el.add(limb(0.26, 0.044, long ? [[0.85, shirtM, 1.25], [0.15, skin, 1]] : [[1, skin, 1]]));
    if (o.watch && s > 0) el.add(cy(0.05, 0.05, 0.035, '#e2b33a', 0, -0.225, 0, 10));
    const ha = (J['ha' + L] = grp(el, 0, -0.26, 0));
    ha.add(outline(bx(0.065, 0.1, 0.045, skin, 0, -0.05, 0.005), 0.008)); ha.add(bx(0.02, 0.05, 0.02, skin, -s * 0.0, -0.03, 0.035));
  }
  for (const s of [1, -1]) {
    const L = s > 0 ? 'L' : 'R';
    const hp = (J['hip' + L] = grp(pelvis, s * 0.1 * gth, -0.06, 0));
    hp.add(limb(0.42, 0.062, o.bottom === 'shorts' ? [[0.62, botM, 1.55], [0.38, skin, 1]] : [[1, botM, 1.5]]));
    const kn = (J['kn' + L] = grp(hp, 0, -0.42, 0)); kn.add(sp(0.058, o.bottom === 'shorts' ? skin : botM, 0, 0, 0, 8, 6));
    kn.add(limb(0.42, 0.052, o.bottom === 'shorts' ? [[1, skin, 1]] : [[1, botM, 1.45]]));
    const ft = (J['ft' + L] = grp(kn, 0, -0.42, 0));
    if (o.shoes === 'slides') { ft.add(outline(bx(0.1, 0.05, 0.23, skin, 0, 0.0, 0.05), 0.008)); ft.add(outline(bx(0.115, 0.03, 0.26, o.shoeColor, 0, -0.035, 0.05), 0.008)); ft.add(bx(0.12, 0.04, 0.09, o.shoeColor, 0, 0.012, 0.07)); }
    else { ft.add(outline(bx(0.12, 0.09, 0.27, o.shoeColor, 0, -0.01, 0.06), 0.009)); ft.add(bx(0.125, 0.025, 0.28, '#f4f4f0', 0, -0.045, 0.06)); }
  }
  root.J = J; root.opts = o;
  root.setPose = (p) => { for (const j of JOINTS) if (J[j]) J[j].rotation.set(p[j][0], p[j][1], p[j][2]); J.pelvis.position.y = 0.92 + (p.py || 0); return root; };
  root.blink = (k) => { head.userData.eyes.scale.y = Math.max(0.08, 1 - k); };
  root.brows = (k) => { head.userData.brows.position.y = 0.18 + 0.014 * k; };
  root.smile = (k) => { head.userData.mouth.scale.set(1 + 0.3 * k, 1 + 1.4 * Math.max(0, -k), 1); };
  root.setPose(POSE.stand); return root;
}
// piscadas automáticas
export const blinkAt = (t, seed = 1) => { const per = 3.1 + seed * 0.37; const ph = ((t + seed * 1.3) % per) / per; return ph > 0.96 ? 1 : 0; };
// ligar objeto à mão
export function holdIn(ch, side, obj, x = 0, y = -0.1, z = 0.04) { const h = ch.J['ha' + side]; obj.position.set(x, y, z); h.add(obj); return obj; }

// ---------------------------------------------------------------- cenário externo
export function palm(x, z, h = 7, seed = 1) {
  const r = rng(seed); const g = grp(null, x, 0, z); const trunk = tm('#8a6c4c'), ring = tm('#6a5038');
  const n = 9, bend = (r() - 0.5) * 0.35; let px = 0, py = 0, ang = 0;
  for (let i = 0; i < n; i++) { const sh = h / n; const m = cy(0.15 - 0.05 * i / n, 0.19 - 0.05 * i / n, sh * 1.06, i % 2 ? trunk : ring, 0, 0, 0, 7); ang = bend * (i / n); m.position.set(px + Math.sin(ang) * sh / 2, py + sh / 2, 0); m.rotation.z = -ang; g.add(m); px += Math.sin(ang) * sh; py += Math.cos(ang) * sh; }
  const crown = grp(g, px, py, 0); crown.rotation.y = r() * 6; g.userData.crown = crown;
  const leaf = tm('#ffffff', { map: T.leaf(), alphaTest: 0.5, side: THREE.DoubleSide }), dead = tm('#ffffff', { map: T.leafDead(), alphaTest: 0.5, side: THREE.DoubleSide });
  const fronds = [];
  for (let k = 0; k < 11; k++) {
    const f = grp(crown); f.rotation.y = (k / 11) * Math.PI * 2 + r() * 0.3; const isDead = k > 8;
    const a = grp(f); a.rotation.z = isDead ? -1.2 : 0.35 + r() * 0.3;
    const l1 = 1.4 + r() * 0.4; const p1 = pl(l1, 0.6, isDead ? dead : leaf, l1 / 2, 0, 0); p1.rotation.x = -Math.PI / 2 + (r() - 0.5) * 0.5; p1.castShadow = true; a.add(p1);
    const b = grp(a, l1, 0, 0); b.rotation.z = isDead ? -0.2 : -0.75 - r() * 0.35; const l2 = 1.3 + r() * 0.4; const p2 = pl(l2, 0.5, isDead ? dead : leaf, l2 / 2, 0, 0); p2.rotation.x = p1.rotation.x; p2.castShadow = true; b.add(p2);
    fronds.push(a);
  }
  crown.add(sp(0.25, '#6a5a30', 0, 0, 0, 8, 6));
  g.sway = (t) => { crown.rotation.z = Math.sin(t * 0.9 + seed) * 0.04; fronds.forEach((f, i) => (f.rotation.x = Math.sin(t * 1.6 + i + seed) * 0.05)); };
  return g;
}
export function bush(x, z, s = 1, c = '#4f7a30') { const g = grp(null, x, 0, z); const m = tm(c); for (let i = 0; i < 4; i++) { const b = mk(flat(new THREE.IcosahedronGeometry(0.5 * s, 0)), m, (i - 1.5) * 0.45 * s, 0.4 * s, (i % 2) * 0.2 * s); g.add(b); } return g; }

export function house(x, z, o = {}) {
  const { w = 8, d = 7, h = 3.1, color = '#e8c8a0', roof = '#8a4a3a', door = 0.8, rotY = 0, trim = '#f4f0e4', garage = true, bars = true, hipRoof = true } = o;
  const g = grp(null, x, 0, z); g.rotation.y = rotY;
  const st = tm('#ffffff', { map: T.stucco(color) });
  const walls = bx(w, h, d, st, 0, h / 2, 0); g.add(walls);
  g.add(bx(w + 0.04, 0.35, d + 0.04, shadeHex(color, -0.25), 0, 0.17, 0));
  if (hipRoof) { const r = mk(flat(new THREE.ConeGeometry(1, 1, 4)), tm('#ffffff', { map: T.roofTiles(roof) }), 0, h + 0.75, 0); r.rotation.y = Math.PI / 4; r.scale.set((w / Math.SQRT2) * 1.12, 1.5, (d / Math.SQRT2) * 1.12); g.add(r); }
  else { g.add(bx(w + 0.3, 0.25, d + 0.3, shadeHex(color, -0.15), 0, h + 0.12, 0)); }
  g.add(bx(w + 0.5, 0.12, d + 0.5, trim, 0, h + 0.02, 0));
  const fz0 = d / 2 + 0.02;
  // porta
  const dx = door * w / 2 - (garage ? w * 0.18 : 0);
  g.add(bx(1.1, 2.25, 0.1, trim, dx, 1.12, fz0)); const dr = grp(g, dx - 0.47, 0, fz0 + 0.06); dr.add(bx(0.94, 2.1, 0.06, '#6a3e26', 0.47, 1.05, 0)); dr.add(sp(0.035, '#d8b44a', 0.82, 1.0, 0.05)); g.userData.door = dr;
  g.add(bx(1.4, 0.15, 0.9, '#bdb6a6', dx, 0.08, fz0 + 0.45));
  // janelas com grade
  const winX = garage ? [-w * 0.3 + 0.2] : [-w * 0.28, w * 0.05];
  for (const wx of winX) {
    g.add(bx(1.6, 1.3, 0.08, trim, wx, 1.65, fz0)); g.add(bx(1.4, 1.1, 0.06, glow('#2a4058', 1.0), wx, 1.65, fz0 + 0.03));
    if (bars) for (let k = 0; k < 7; k++) g.add(bx(0.03, 1.2, 0.03, '#1e1e1e', wx - 0.62 + k * 0.207, 1.65, fz0 + 0.12));
    if (bars) for (const yy of [1.1, 2.2]) g.add(bx(1.4, 0.03, 0.03, '#1e1e1e', wx, yy, fz0 + 0.12));
  }
  if (garage) { g.add(bx(2.8, 2.3, 0.08, shadeHex(color, -0.1), w * 0.28, 1.15, fz0)); for (let k = 0; k < 5; k++) g.add(bx(2.7, 0.05, 0.04, shadeHex(color, -0.25), w * 0.28, 0.3 + k * 0.45, fz0 + 0.05)); }
  g.add(sp(0.08, glow('#ffe2a8', 1.1), dx + 0.75, 2.1, fz0 + 0.1));
  return g;
}
export function fence(x, z, len, rotY = 0, hgt = 1.1) {
  const g = grp(null, x, 0, z); g.rotation.y = rotY; const t = T.chain().clone(); t.needsUpdate = true; t.repeat.set(len * 4, hgt * 4);
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }); g.add(pl(len, hgt, m, 0, hgt / 2, 0));
  for (let i = 0; i <= Math.ceil(len / 2.5); i++) g.add(cy(0.03, 0.03, hgt + 0.05, '#a8acb0', -len / 2 + Math.min(len, i * 2.5), (hgt + 0.05) / 2, 0, 6));
  g.add(rot(cy(0.025, 0.025, len, '#a8acb0', 0, hgt, 0, 6), 0, 0, Math.PI / 2)); return g;
}
export function pole(x, z, h = 9) { const g = grp(null, x, 0, z); g.add(cy(0.13, 0.16, h, '#6a5640', 0, h / 2, 0, 7)); g.add(bx(2.2, 0.12, 0.12, '#6a5640', 0, h - 0.6, 0)); g.add(bx(1.4, 0.1, 0.1, '#6a5640', 0, h - 1.2, 0)); g.add(cy(0.18, 0.18, 0.5, '#7a7a78', 0.4, h - 1.6, 0.15, 8)); g.userData.top = [x, h - 0.6, z]; return g; }
export function wire(a, b, sag = 0.8, color = '#262626') { const p0 = new THREE.Vector3(...a), p2 = new THREE.Vector3(...b); const mid = p0.clone().add(p2).multiplyScalar(0.5); mid.y -= sag; const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.018, 4), tm(color)); return m; }
export function lamp(x, z, rotY = 0) { const g = grp(null, x, 0, z); g.rotation.y = rotY; g.add(cy(0.08, 0.11, 6.5, '#5a5e62', 0, 3.25, 0, 8)); g.add(bx(1.6, 0.1, 0.1, '#5a5e62', 0.75, 6.4, 0)); g.add(bx(0.6, 0.16, 0.3, '#5a5e62', 1.5, 6.3, 0)); g.add(bx(0.5, 0.04, 0.24, glow('#fff2c8', 1.2), 1.5, 6.21, 0)); return g; }
export function hydrant(x, z) { const g = grp(null, x, 0, z); g.add(outline(cy(0.13, 0.15, 0.6, '#d8c838', 0, 0.3, 0, 8), 0.01)); g.add(sp(0.13, '#d8c838', 0, 0.6, 0, 8, 6)); g.add(rot(cy(0.06, 0.06, 0.4, '#d8c838', 0, 0.42, 0, 6), 0, 0, Math.PI / 2)); return g; }
export function trashcan(x, z, c = '#3a6a3a') { const g = grp(null, x, 0, z); g.add(outline(cy(0.3, 0.27, 0.95, c, 0, 0.48, 0, 10), 0.01)); g.add(cy(0.32, 0.32, 0.06, shadeHex(c, -0.2), 0, 0.98, 0, 10)); return g; }
export function mailbox(x, z, c = '#2a4a8a') { const g = grp(null, x, 0, z); g.add(cy(0.04, 0.04, 1.0, '#5a4a3a', 0, 0.5, 0, 6)); g.add(outline(bx(0.25, 0.25, 0.5, c, 0, 1.1, 0), 0.01)); return g; }

// ---------------------------------------------------------------- carros
export const CAR_COLORS = ['#a8202a', '#2f8a86', '#e8dcb8', '#5a2a6a', '#22262c', '#3a5aa8', '#c87a2a', '#6a8a4a'];
export function car(o = {}) {
  const { color = '#a8202a', rim = '#d8b44a', len = 5.0, wid = 1.9, convertible = false, wagon = false } = o;
  const g = new THREE.Group(), b = grp(g); g.body = b;
  const paint = tm(color), chrome = tm('#dfe4e8'), glass = tm('#2c3e52'), dark = tm('#1a1a1a');
  b.add(outline(bx(len, 0.48, wid, paint, 0, 0.6, 0), 0.015));
  b.add(bx(len * 0.98, 0.05, wid + 0.02, chrome, 0, 0.66, 0));
  if (!convertible) {
    const cl = wagon ? len * 0.62 : len * 0.44, cx = wagon ? -len * 0.12 : -len * 0.06;
    const cab = mk(new THREE.BoxGeometry(cl, 0.5, wid * 0.88), [glass, glass, paint, paint, glass, glass], cx, 1.08, 0); outline(cab, 0.013); b.add(cab);
    for (const px of [-0.5, 0, 0.5].map(k => cx + k * cl * 0.98)) b.add(bx(0.09, 0.5, wid * 0.89, paint, px, 1.08, 0));
    b.add(bx(cl + 0.04, 0.06, wid * 0.9, paint, cx, 1.34, 0));
  } else { b.add(bx(len * 0.36, 0.3, wid * 0.8, '#d8ccb0', -len * 0.08, 0.92, 0)); b.add(bx(0.06, 0.32, wid * 0.82, glass, len * 0.14, 1.0, 0)); }
  for (const s of [1, -1]) { b.add(bx(0.14, 0.18, wid + 0.06, chrome, s * (len / 2 + 0.03), 0.42, 0)); }
  b.add(bx(0.05, 0.26, wid * 0.62, chrome, len / 2 + 0.01, 0.64, 0));
  for (const s of [1, -1]) { b.add(bx(0.05, 0.14, 0.26, glow('#fff6d8', 1.1), len / 2 + 0.02, 0.66, s * wid * 0.38)); b.add(bx(0.05, 0.14, 0.3, glow('#e02a2a', 1.0), -len / 2 - 0.02, 0.64, s * wid * 0.36)); }
  g.wheels = [];
  for (const wx of [len * 0.31, -len * 0.31]) for (const s of [1, -1]) {
    const wg = grp(g, wx, 0.36, s * wid * 0.45); const tire = cy(0.36, 0.36, 0.26, dark, 0, 0, 0, 14); tire.rotation.x = Math.PI / 2; wg.add(tire);
    const ww = cy(0.3, 0.3, 0.265, '#efeee6', 0, 0, 0, 14); ww.rotation.x = Math.PI / 2; wg.add(ww);
    const rr = cy(0.22, 0.22, 0.27, rim, 0, 0, 0, 12); rr.rotation.x = Math.PI / 2; wg.add(rr);
    const hub = bx(0.04, 0.4, 0.272, shadeHex(rim, -0.3), 0, 0, 0); wg.add(hub); g.wheels.push(wg);
  }
  g.roll = (dist) => g.wheels.forEach(w => (w.rotation.z = -dist / 0.36));
  return g;
}

// ---------------------------------------------------------------- pedestres
const PED_STYLES = [
  { skin: '#8a5636', shirt: '#2a9ad8', sleeve: 'long', bottom: 'jeans', bottomColor: '#2a3a6a', shoeColor: '#f0f0f0', cap: '#d83a2a', capBack: true },
  { skin: '#e0b08a', shirt: '#e8448a', bottom: 'jeans', bottomColor: '#4a6aa0', hair: 'long', hairColor: '#6a3a1a', shoeColor: '#ffffff' },
  { skin: '#6a4028', shirt: '#f2c23a', stripe: '#2a2a2a', bottom: 'jeans', bottomColor: '#1e2a48', cap: '#1a1a1a', shoeColor: '#2a2a2a', girth: 1.15 },
  { skin: '#c8946a', shirt: '#4ac88a', sleeve: 'long', stripe: '#8a3ad8', bottom: 'jeans', bottomColor: '#5a5a62', hair: 'afro', shoeColor: '#f0f0f0' },
  { skin: '#a06a46', shirt: '#8a3ad8', bottom: 'shorts', bottomColor: '#2a3a6a', shoeColor: '#f0f0f0', cap: '#f2f2f2' },
  { skin: '#f0c8a0', shirt: '#ff7a3a', bottom: 'jeans', bottomColor: '#3a5a8a', hair: 'long', hairColor: '#e8c070', shoeColor: '#f0f0f0' },
  { skin: '#7a4a30', shirt: '#2ad8c8', sleeve: 'long', stripe: '#f2f2f2', bottom: 'jeans', bottomColor: '#2a2a32', shoeColor: '#d83a2a' },
  { skin: '#b07a52', shirt: '#f2f2f2', bottom: 'shorts', bottomColor: '#3a3a3a', cap: '#2a6ad8', shoeColor: '#1a1a1a', girth: 1.1 },
];
export const ped = (i) => person(PED_STYLES[i % PED_STYLES.length]);

// ---------------------------------------------------------------- cidade ao fundo
export function skyline(st, o = {}) {
  const { z0 = -110, spread = 160, n = 46, seed = 9, hazy = '#a8a69a', lit = 0.08 } = o; const r = rng(seed);
  for (let i = 0; i < n; i++) { const w = 6 + r() * 12, h = 14 + r() * 46 * (1 - Math.abs(i / n - 0.5)), d = 6 + r() * 10; const b = K.building(w, h, d, { color: ['#a49e90', '#9aa0a6', '#b4a690', '#8e9298'][i % 4], win: '#e8e0c8', lit, seed: i + seed }); b.position.x = (r() - 0.5) * spread; b.position.z = z0 - r() * 50; st.add(b); }
  const tower = K.building(12, 85, 12, { color: '#8a929a', win: '#dfe8f0', lit: 0.1, seed: 99 }); tower.position.set(10, 42.5, z0 - 30); st.add(tower);
  for (let i = 0; i < 6; i++) { const hl = mk(flat(new THREE.ConeGeometry(60 + r() * 40, 30 + r() * 25, 6)), tm('#9a9a80'), (i - 2.5) * 70, 12, z0 - 110 - r() * 30, false); st.add(hl); }
}

// ---------------------------------------------------------------- rua (eixo x) — o mundo do herói
// casa do herói na origem, frente para -z. Rua em z = -12. Casas em frente em z = -22.
export const STREET_Z = -16;
export function street(st, o = {}) {
  const { seed = 5, peds = 0, parked = true, sky = true, far = true } = o; const r = rng(seed);
  const asp = tm('#ffffff', { map: T.asphalt() }); const road = pl(260, 10, asp, 0, 0.01, STREET_Z); road.rotation.x = -Math.PI / 2; st.add(road);
  for (let x = -128; x < 128; x += 1) { if (x % 2) continue; }
  st.add(bx(260, 0.012, 0.1, '#e8c23a', 0, 0.02, STREET_Z - 0.1), bx(260, 0.012, 0.1, '#e8c23a', 0, 0.02, STREET_Z + 0.1));
  const walkM = tm('#ffffff', { map: T.walk() });
  for (const s of [1, -1]) { st.add(bx(260, 0.16, 2.6, walkM, 0, 0.08, STREET_Z + s * 6.3)); st.add(bx(260, 0.17, 0.25, '#d8d0c0', 0, 0.085, STREET_Z + s * 5.05)); }
  const grass = tm('#ffffff', { map: T.grass() });
  const g1 = pl(260, 40, grass, 0, 0.0, 11.6); g1.rotation.x = -Math.PI / 2; st.add(g1);
  const g2 = pl(260, 30, grass, 0, 0.0, STREET_Z - 22.6); g2.rotation.x = -Math.PI / 2; st.add(g2);
  // entrada de carro e caminho da casa do herói
  const drive = tm('#c8c0ae'); st.add(bx(1.4, 0.03, 5.8, drive, -1.4, 0.015, -5.5)); st.add(bx(3.4, 0.03, 5.8, drive, 2.2, 0.015, -5.5));
  // casas
  const cols = ['#e8c8a0', '#b8d8c0', '#f0dc98', '#d8b8d8', '#f0b49a', '#c8d8e8', '#e8e0c8'];
  const roofs = ['#8a4a3a', '#6a5a4a', '#9a5a3a', '#5a4a48'];
  for (let i = -5; i <= 5; i++) {
    if (i !== 0) st.add(house(i * 13, 0, { color: cols[(i + 7) % cols.length], roof: roofs[(i + 8) % 4], garage: i % 2 === 0, hipRoof: i % 3 !== 1 }));
    st.add(house(i * 13 + 4, STREET_Z - 13, { rotY: Math.PI, color: cols[(i + 10) % cols.length], roof: roofs[(i + 9) % 4], garage: i % 2 !== 0, hipRoof: i % 3 !== 0 }));
    if (i !== 0) st.add(fence(i * 13 - 1.5, STREET_Z + 7.8, 8, 0, 1.0));
    st.add(fence(i * 13 + 4, STREET_Z - 8.3, 9, 0, 1.0));
  }
  // palmeiras, postes, fios
  const palms = []; const poles = [];
  for (let i = -6; i <= 6; i++) {
    const p = palm(i * 13 + 6.5, STREET_Z + 5.6, 8 + r() * 4, 20 + i); st.add(p); palms.push(p);
    const p2 = palm(i * 13 + 10, STREET_Z - 5.6, 9 + r() * 5, 40 + i); st.add(p2); palms.push(p2);
    if (i % 2 === 0) { const q = pole(i * 13 + 2.5, STREET_Z - 6.9); st.add(q); poles.push(q); }
    if (i % 2 === 0) st.add(lamp(i * 13 - 4, STREET_Z + 5.4, Math.PI / 2));
    st.add(bush(i * 13 - 2.6, -4.1 + (i % 3) * 0.2, 0.8), bush(i * 13 + 3.5, STREET_Z - 9.2, 0.8));
  }
  for (let i = 0; i < poles.length - 1; i++) { const a = poles[i].userData.top, b = poles[i + 1].userData.top; for (const dz of [-0.9, 0, 0.9]) st.add(wire([a[0] + dz, a[1], a[2]], [b[0] + dz, b[1], b[2]], 0.9)); }
  st.add(hydrant(-6, STREET_Z + 5.6), trashcan(4.2, STREET_Z + 5.8), trashcan(4.9, STREET_Z + 5.7, '#4a4a4a'), mailbox(-9.4, STREET_Z + 5.6));
  // carros estacionados
  const cars = [];
  if (parked) { for (const [x, z, ci, ry] of [[-15, STREET_Z + 3.6, 1, 0], [21, STREET_Z - 3.6, 3, Math.PI], [-31, STREET_Z - 3.6, 5, Math.PI], [36, STREET_Z + 3.6, 6, 0], [2.2, -5.6, 0, Math.PI / 2]]) { const c = car({ color: CAR_COLORS[ci] }); c.position.set(x, 0, z); c.rotation.y = ry; st.add(c); cars.push(c); } }
  if (far) skyline(st);
  // pedestres andando na calçada
  const walkers = [];
  for (let i = 0; i < peds; i++) { const p = ped(i); const side = i % 2 ? 1 : -1; p.userData = { z: STREET_Z + side * (6.0 + (i % 3) * 0.35), x0: -26 + r() * 52, v: (0.9 + r() * 0.5) * (r() < 0.5 ? 1 : -1), ph: r() * 6 }; p.rotation.y = p.userData.v > 0 ? Math.PI / 2 : -Math.PI / 2; st.add(p); walkers.push(p); }
  const api = { palms, cars, walkers, poles,
    update(t) { palms.forEach(p => p.sway(t)); walkers.forEach(p => { const u = p.userData; p.position.set(u.x0 + u.v * t, 0, u.z); p.setPose(walk(u.ph + t * Math.abs(u.v) * 4.2, 0.9)); }); } };
  return api;
}
// carro que passa pela rua (lane: +1 = pista perto da casa do herói, -1 = pista do outro lado)
export function driver(st, o = {}) { const { color = '#a8202a', lane = 1, speed = 9, x0 = -40, convertible = false } = o; const c = car({ color, convertible }); const z = STREET_Z + lane * 2.4; c.rotation.y = lane > 0 ? 0 : Math.PI; st.add(c); const dir = lane > 0 ? 1 : -1; c.drive = (t) => { const x = x0 + dir * speed * t; c.position.set(x, 0, z); c.roll(speed * t); c.body.position.y = Math.sin(t * 9) * 0.012; }; c.drive(0); return c; }

// ---------------------------------------------------------------- objetos da época
export function crt(o = {}) { // TV de tubo
  const { w = 0.75, screen = null, color = '#2a2a2e' } = o; const g = new THREE.Group(); const h = w * 0.78, d = w * 0.85;
  g.add(outline(bx(w, h, d * 0.55, color, 0, h / 2, -d * 0.0), 0.01)); g.add(bx(w * 0.8, h * 0.8, d * 0.45, shadeHex(color, -0.15), 0, h / 2, -d * 0.45));
  const sc = pl(w * 0.78, h * 0.72, screen ? new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }) : tm('#1a2420'), -w * 0.04, h * 0.52, d * 0.276); g.add(sc); g.screen = sc;
  for (let i = 0; i < 3; i++) g.add(rot(cy(0.018, 0.018, 0.02, '#8a8a8a', w * 0.42, h * (0.3 + i * 0.12), d * 0.28, 8), Math.PI / 2));
  return g;
}
export function flatTV(o = {}) { const { w = 1.4, screen = null } = o; const g = new THREE.Group(); const h = w * 0.5625; g.add(outline(bx(w, h, 0.04, '#111114', 0, h / 2 + 0.05, 0), 0.008)); const sc = pl(w * 0.97, h * 0.95, screen ? new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }) : glow('#1a2a4a'), 0, h / 2 + 0.05, 0.022); g.add(sc); g.screen = sc; g.add(bx(0.3, 0.02, 0.18, '#222', 0, 0.01, 0)); g.add(bx(0.05, 0.08, 0.03, '#222', 0, 0.05, -0.01)); return g; }
export function pcTower() { const g = new THREE.Group(); g.add(outline(bx(0.2, 0.44, 0.45, '#d8d0b8', 0, 0.22, 0), 0.008)); g.add(bx(0.14, 0.04, 0.01, '#3a3a3a', 0, 0.36, 0.226)); g.add(bx(0.12, 0.012, 0.01, '#3a3a3a', 0, 0.3, 0.226)); g.add(bx(0.02, 0.02, 0.01, glow('#3aff5a'), 0.05, 0.08, 0.226)); return g; }
export function keyboard() { const g = new THREE.Group(); const t = tex(256, 96, (c, w, h) => { c.fillStyle = '#d8d0b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfb79f'; for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) c.fillRect(6 + i * 16, 8 + j * 17, 13, 13); }); g.add(outline(bx(0.46, 0.03, 0.16, [tm('#d8d0b8'), tm('#d8d0b8'), tm('#ffffff', { map: t }), tm('#d8d0b8'), tm('#d8d0b8'), tm('#d8d0b8')], 0, 0.015, 0), 0.006)); return g; }
export function modem() { const g = new THREE.Group(); g.add(outline(bx(0.24, 0.05, 0.16, '#2a2a2e', 0, 0.025, 0), 0.006)); g.leds = []; for (let i = 0; i < 6; i++) { const l = bx(0.012, 0.012, 0.01, glow('#ff3a2a'), -0.08 + i * 0.03, 0.03, 0.082); g.add(l); g.leds.push(l); } return g; }
export function deskPhone(color = '#e2dac4') { const g = new THREE.Group(); g.add(outline(bx(0.2, 0.07, 0.22, color, 0, 0.035, 0), 0.006)); const hs = new THREE.Group(); hs.add(outline(bx(0.06, 0.04, 0.24, color, 0, 0, 0), 0.006)); hs.add(bx(0.07, 0.05, 0.06, color, 0, -0.01, 0.1)); hs.add(bx(0.07, 0.05, 0.06, color, 0, -0.01, -0.1)); hs.position.set(-0.05, 0.1, 0); g.add(hs); g.handset = hs; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.add(bx(0.022, 0.01, 0.018, '#bfb79f', 0.03 + i * 0.03, 0.072, -0.05 + j * 0.03)); return g; }
export function handset(color = '#e2dac4') { const hs = new THREE.Group(); hs.add(outline(bx(0.05, 0.24, 0.045, color, 0, 0, 0), 0.006)); hs.add(bx(0.06, 0.06, 0.07, color, 0, 0.1, 0.02)); hs.add(bx(0.06, 0.06, 0.07, color, 0, -0.1, 0.02)); return hs; }
export function boombox() { const g = new THREE.Group(); const body = outline(bx(0.6, 0.3, 0.16, '#bcc0c4', 0, 0.15, 0), 0.008); g.add(body); for (const s of [1, -1]) { const sp1 = cy(0.095, 0.095, 0.02, '#1e1e22', s * 0.19, 0.14, 0.08, 16); sp1.rotation.x = Math.PI / 2; g.add(sp1); const c1 = cy(0.04, 0.04, 0.025, '#5a5a60', s * 0.19, 0.14, 0.085, 12); c1.rotation.x = Math.PI / 2; g.add(c1); } g.add(bx(0.16, 0.1, 0.02, '#2a2a2e', 0, 0.15, 0.08)); const door = grp(g, 0, 0.1, 0.09); door.add(bx(0.15, 0.09, 0.01, '#3a4048', 0, 0.045, 0)); g.door = door; g.add(bx(0.5, 0.03, 0.03, '#2a2a2e', 0, 0.36, 0)); for (const s of [1, -1]) g.add(bx(0.03, 0.07, 0.03, '#2a2a2e', s * 0.23, 0.32, 0)); for (let i = 0; i < 5; i++) g.add(bx(0.022, 0.012, 0.03, '#2a2a2e', -0.05 + i * 0.025, 0.305, 0.04)); return g; }
export function cassette(label = '#e8443a') { const g = new THREE.Group(); const t = tex(128, 80, (c, w, h) => { c.fillStyle = '#26262a'; c.fillRect(0, 0, w, h); c.fillStyle = label; c.fillRect(8, 6, w - 16, 44); c.fillStyle = '#f2ead0'; c.fillRect(14, 12, w - 28, 10); c.fillStyle = '#26262a'; c.fillRect(30, 26, 68, 20); c.fillStyle = '#f2f2f2'; c.beginPath(); c.arc(44, 36, 7, 0, 7); c.arc(84, 36, 7, 0, 7); c.fill(); c.fillStyle = '#4a3a2a'; c.fillRect(52, 30, 24, 12); }); g.add(outline(bx(0.1, 0.064, 0.012, [tm('#26262a'), tm('#26262a'), tm('#26262a'), tm('#26262a'), tm('#ffffff', { map: t }), tm('#26262a')], 0, 0, 0), 0.003)); return g; }
export function cdDisc() { const t = tex(256, 256, (c, w, h) => { const gr = c.createConicGradient ? c.createConicGradient(0, w / 2, h / 2) : null; if (gr) { ['#e8e8f0', '#9ad8ff', '#f0b0ff', '#fff0a0', '#a0ffd0', '#e8e8f0'].forEach((col, i, a) => gr.addColorStop(i / (a.length - 1), col)); c.fillStyle = gr; } else c.fillStyle = '#d8d8e0'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.fillStyle = '#b8bcc4'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.17, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.06, 0, 7); c.fill(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 40), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })); return m; }
export function discman() { const g = new THREE.Group(); g.add(outline(cy(0.075, 0.075, 0.03, '#a8acb4', 0, 0.015, 0, 28), 0.004)); const lid = grp(g, 0, 0.031, 0); lid.add(cy(0.07, 0.07, 0.004, '#8a9098', 0, 0, 0, 28)); g.add(bx(0.03, 0.006, 0.015, '#3a3a3a', 0.03, 0.032, 0.05)); g.lid = lid; return g; }
const VHS_COLS = ['#d83a2a', '#2a6ad8', '#f2c23a', '#2aa84a', '#8a3ad8', '#e87a2a', '#1a1a1a', '#e8448a', '#2ad8c8'];
export function vhsCover(i) { const r = rng(i * 7 + 1); return tex(64, 112, (c, w, h) => { const a = VHS_COLS[i % VHS_COLS.length], b = VHS_COLS[(i * 3 + 2) % VHS_COLS.length]; c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; const k = i % 4; if (k === 0) { c.beginPath(); c.arc(w / 2, h * 0.45, 20, 0, 7); c.fill(); } else if (k === 1) { c.fillRect(0, h * 0.55, w, h * 0.45); c.fillStyle = '#111'; c.fillRect(w * 0.4, h * 0.25, 12, 40); } else if (k === 2) { c.beginPath(); c.moveTo(0, h); c.lineTo(w / 2, h * 0.3); c.lineTo(w, h); c.fill(); } else { for (let j = 0; j < 5; j++) { c.fillRect(0, j * 24 + 6, w, 8); } } c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(6, 6, w - 12, 8); c.fillRect(10, 18, w - 20, 4); c.fillStyle = '#111'; c.fillRect(0, h - 10, w, 10); }); }
export function vhsBox(i) { const t = vhsCover(i); const side = tm(VHS_COLS[i % VHS_COLS.length]); return bx(0.105, 0.19, 0.03, [side, side, side, side, tm('#ffffff', { map: t }), side], 0, 0, 0); }
export function vhsTape() { const g = new THREE.Group(); g.add(outline(bx(0.19, 0.105, 0.025, '#1c1c1e', 0, 0, 0), 0.004)); g.add(bx(0.08, 0.03, 0.026, '#5a4a3a', 0, 0.01, 0)); g.add(bx(0.12, 0.02, 0.027, '#f2ead0', 0, -0.025, 0)); return g; }
export function brickPhone() { const g = new THREE.Group(); g.add(outline(bx(0.065, 0.22, 0.045, '#2a2a2e', 0, 0, 0), 0.006)); g.add(cy(0.008, 0.008, 0.12, '#1a1a1a', 0.02, 0.17, 0, 6)); g.add(bx(0.045, 0.03, 0.01, glow('#9ad87a', 0.9), 0, 0.07, 0.024)); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.add(bx(0.014, 0.01, 0.006, '#8a8a8a', -0.017 + i * 0.017, 0.02 - j * 0.02, 0.024)); return g; }
export function smartphone(screen = null) { const g = new THREE.Group(); g.add(outline(bx(0.075, 0.155, 0.008, '#151518', 0, 0, 0), 0.004)); const s = pl(0.069, 0.147, screen ? new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }) : glow('#3a6ae8', 1.1), 0, 0, 0.0045); g.add(s); g.screen = s; return g; }
export function earbuds() { const g = new THREE.Group(); g.add(outline(bx(0.06, 0.05, 0.025, '#f4f4f6', 0, 0, 0), 0.004)); for (const s of [1, -1]) { const e = grp(g, s * 0.05, 0.05, 0); e.add(sp(0.012, '#f4f4f6', 0, 0, 0, 10, 8)); e.add(cy(0.004, 0.004, 0.03, '#f4f4f6', 0, -0.02, 0, 6)); } return g; }
export function controller() { const g = new THREE.Group(); g.add(outline(bx(0.15, 0.025, 0.065, '#9a9aa4', 0, 0, 0), 0.004)); for (const s of [1, -1]) g.add(sp(0.032, '#9a9aa4', s * 0.06, 0, -0.01, 8, 6)); g.add(bx(0.03, 0.008, 0.01, '#2a2a2a', -0.05, 0.016, 0)); g.add(bx(0.01, 0.008, 0.03, '#2a2a2a', -0.05, 0.016, 0)); for (const [x, c] of [[0.045, '#d83a2a'], [0.065, '#2a6ad8']]) g.add(cy(0.008, 0.008, 0.01, c, x, 0.016, 0, 8)); return g; }
export function soda() { const g = new THREE.Group(); g.add(outline(cy(0.033, 0.033, 0.12, '#d83a2a', 0, 0, 0, 12), 0.004)); g.add(cy(0.03, 0.033, 0.01, '#c8ccd0', 0, 0.065, 0, 12)); return g; }
// orelhão (telefone público brasileiro)
export function payphone() { const g = new THREE.Group(); g.add(cy(0.06, 0.07, 2.5, '#5a5e62', 0, 1.25, -0.2, 8)); const shell = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 12, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * 0.62), tm('#f08a1a', { side: THREE.DoubleSide })); shell.scale.set(1, 1.15, 0.95); shell.position.set(0, 1.55, 0); shell.castShadow = true; g.add(shell); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 6, 24, Math.PI * 1.76), tm('#d06a10')); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI * 0.62 - Math.PI / 2; rim.position.y = 1.55 - 0.62 * 1.15 * Math.cos(Math.PI * 0.62) * 0; g.add(outline(bx(0.24, 0.42, 0.14, '#c8c8c0', 0, 1.42, -0.42), 0.007)); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.add(bx(0.03, 0.025, 0.01, '#5a5a5a', -0.035 + i * 0.035, 1.38 - j * 0.035, -0.346)); g.add(bx(0.14, 0.04, 0.01, glow('#8ad87a', 0.7), 0, 1.53, -0.346)); const hk = grp(g, -0.09, 1.45, -0.33); const hs = handset('#3a3a3e'); hs.scale.setScalar(0.9); hk.add(hs); g.handset = hs; g.hook = hk; return g; }

// ---------------------------------------------------------------- quarto anos 90 (interior da casa do herói)
// quarto: x ∈ [-3, 3], z ∈ [-2.5, 2.5], janela na parede z = -2.5 (frente da casa, dá para a rua)
export function room90(st, o = {}) {
  const { screens = {} } = o; const H = 2.7; const R = {};
  const carpet = tm('#ffffff', { map: T.carpet() }); const floor = pl(6, 5, carpet, 0, 0.005, 0); floor.rotation.x = -Math.PI / 2; st.add(floor);
  const ceil = pl(6, 5, tm('#e8e0cc'), 0, H, 0); ceil.rotation.x = Math.PI / 2; st.add(ceil);
  const wp = tm('#ffffff', { map: T.wallpaper() }), panel = tm('#ffffff', { map: T.planks('#7a5236') });
  const wall = (w, x, z, ry, hole = null) => { const g = grp(st, x, 0, z); g.rotation.y = ry; const seg = (sx, sw, y0, y1) => { const h = y1 - y0; if (sw <= 0 || h <= 0) return; g.add(bx(sw, Math.min(h, Math.max(0, 1.0 - y0)), 0.06, panel, sx + sw / 2 - w / 2, y0 + Math.min(h, Math.max(0, 1.0 - y0)) / 2, 0)); if (y1 > 1.0) g.add(bx(sw, y1 - Math.max(1.0, y0), 0.06, wp, sx + sw / 2 - w / 2, Math.max(1.0, y0) + (y1 - Math.max(1.0, y0)) / 2, 0)); };
    if (!hole) seg(0, w, 0, H); else { const [hx, hw, hy, hh] = hole; seg(0, hx - hw / 2 + w / 2, 0, H); seg(hx + hw / 2 + w / 2, w / 2 - hx - hw / 2, 0, H); seg(hx - hw / 2 + w / 2, hw, 0, hy); seg(hx - hw / 2 + w / 2, hw, hy + hh, H); }
    g.add(bx(w, 0.08, 0.08, '#5a3a24', 0, 1.0, 0.03)); g.add(bx(w, 0.1, 0.08, '#5a3a24', 0, 0.05, 0.03)); return g; };
  // parede da janela (fica em z=-2.5, olhando para +z)
  wall(6, 0, -2.53, 0, [0.6, 1.7, 0.95, 1.25]);
  wall(5, -3.03, 0, Math.PI / 2); wall(5, 3.03, 0, -Math.PI / 2); wall(6, 0, 2.53, Math.PI);
  // moldura e persiana da janela
  const wf = grp(st, 0.6, 0.95, -2.5); for (const [w, h, x, y] of [[1.85, 0.1, 0, 0], [1.85, 0.1, 0, 1.25], [0.1, 1.35, -0.87, 0.62], [0.1, 1.35, 0.87, 0.62], [0.05, 1.25, 0, 0.62]]) wf.add(bx(w, h, 0.12, '#f2ece0', x, y, 0));
  wf.add(bx(1.9, 0.06, 0.25, '#f2ece0', 0, -0.02, 0.1));
  const blinds = grp(wf, 0, 1.2, 0.09); R.blinds = blinds; R.slats = [];
  for (let i = 0; i < 16; i++) { const s = bx(1.7, 0.012, 0.06, '#efe8d8', 0, -i * 0.075, 0); blinds.add(s); R.slats.push(s); }
  R.setBlinds = (open, raise = 0) => { R.slats.forEach((s, i) => { s.rotation.x = open * 1.3; s.position.y = -i * 0.075 * (1 - raise) ; s.visible = i * 0.075 * (1 - raise) < 1.2 || true; }); blinds.position.y = 1.2; };
  // cama (cabeceira na parede esquerda; corpo ao longo de x)
  const bed = grp(st, -2.0, 0, -1.4); R.bed = bed;
  bed.add(bx(2.1, 0.3, 1.5, '#6a4430', 0, 0.2, 0)); bed.add(bx(0.1, 1.0, 1.55, '#5a3a26', -1.05, 0.5, 0)); bed.add(bx(2.0, 0.22, 1.42, '#f2efe6', 0.02, 0.45, 0));
  const plaid = tex(128, 128, (c, w, h) => { c.fillStyle = '#2a5a9a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(216,58,42,.55)'; for (let i = 0; i < w; i += 32) { c.fillRect(i, 0, 10, h); c.fillRect(0, i, w, 10); } c.fillStyle = 'rgba(242,194,58,.5)'; for (let i = 16; i < w; i += 32) { c.fillRect(i, 0, 3, h); c.fillRect(0, i, w, 3); } }, [2, 2]);
  const blanket = bx(1.35, 0.1, 1.48, tm('#ffffff', { map: plaid }), 0.35, 0.6, 0); R.blanket = blanket; bed.add(blanket);
  bed.add(bx(0.45, 0.12, 0.7, '#f4f2ea', -0.75, 0.62, 0));
  // criado-mudo + despertador + abajur
  const ns = grp(st, -2.6, 0, -0.25); ns.add(bx(0.5, 0.55, 0.45, '#6a4430', 0, 0.275, 0)); ns.add(bx(0.4, 0.15, 0.02, '#5a3a26', 0, 0.38, 0.226)); ns.add(sp(0.02, '#d8b44a', 0, 0.38, 0.24));
  const clockT = tex(128, 64, (c, w, h) => { c.fillStyle = '#141414'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a2a'; c.font = 'bold 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7:00', w / 2, h / 2 + 2); });
  const ck = grp(ns, 0.08, 0.55, 0.05); ck.add(outline(bx(0.2, 0.1, 0.09, '#2a2a2e', 0, 0.05, 0), 0.005)); ck.add(pl(0.16, 0.07, new THREE.MeshBasicMaterial({ map: clockT, toneMapped: false }), 0, 0.05, 0.046)); R.clock = ck;
  ns.add(cy(0.06, 0.08, 0.04, '#d8c8a0', -0.13, 0.57, -0.08, 10), cy(0.012, 0.012, 0.3, '#c8b890', -0.13, 0.72, -0.08, 6), cy(0.08, 0.13, 0.17, '#f2e2c0', -0.13, 0.9, -0.08, 12)); R.ns = ns;
  // escrivaninha com PC (encostada na parede direita, x = 3)
  const desk = grp(st, 2.55, 0, -0.9); R.desk = desk;
  desk.add(bx(0.75, 0.05, 1.5, '#8a6a4a', 0, 0.75, 0)); for (const [dx, dz] of [[-0.33, -0.7], [0.33, -0.7], [-0.33, 0.7], [0.33, 0.7]]) desk.add(bx(0.05, 0.75, 0.05, '#6a4a30', dx, 0.375, dz));
  const mon = crt({ w: 0.5, color: '#d8d0b8', screen: screens.pc }); mon.rotation.y = -Math.PI / 2; mon.position.set(0.1, 0.775, 0.0); desk.add(mon); R.monitor = mon;
  const tw = pcTower(); tw.position.set(0.0, 0.775, -0.55); tw.rotation.y = -Math.PI / 2; desk.add(tw);
  const kb = keyboard(); kb.rotation.y = -Math.PI / 2; kb.position.set(-0.2, 0.775, 0.0); desk.add(kb);
  desk.add(outline(bx(0.06, 0.03, 0.1, '#d8d0b8', -0.2, 0.79, 0.35), 0.004));
  const md = modem(); md.rotation.y = -Math.PI / 2; md.position.set(0.15, 0.775, 0.5); desk.add(md); R.modem = md;
  const ph = deskPhone(); ph.rotation.y = -Math.PI / 2; ph.position.set(-0.05, 0.775, 0.55); desk.add(ph); R.phone = ph;
  const chair = grp(st, 1.75, 0, -0.9); chair.add(bx(0.48, 0.06, 0.48, '#3a3a40', 0, 0.48, 0)); chair.add(bx(0.06, 0.55, 0.45, '#3a3a40', -0.24, 0.8, 0)); chair.add(cy(0.03, 0.03, 0.45, '#5a5a60', 0, 0.24, 0, 6)); chair.add(cy(0.28, 0.28, 0.04, '#5a5a60', 0, 0.03, 0, 5)); R.chair = chair;
  // cômoda + TV de tubo + videocassete + som
  const dr = grp(st, 1.8, 0, 2.15); R.dresser = dr; dr.rotation.y = Math.PI;
  dr.add(bx(1.6, 0.8, 0.5, '#6a4430', 0, 0.4, 0)); for (let i = 0; i < 2; i++) dr.add(bx(1.5, 0.3, 0.02, '#5a3a26', 0, 0.22 + i * 0.36, 0.26));
  const tv = crt({ w: 0.7, screen: screens.tv }); tv.position.set(0.3, 0.8, 0); dr.add(tv); R.tv = tv;
  const vcr = grp(dr, 0.3, 0.8, 0.0); vcr.position.y = 0.8; tv.position.y = 0.88; vcr.add(outline(bx(0.6, 0.08, 0.36, '#1e1e22', 0, 0.04, 0.02), 0.005)); vcr.add(bx(0.24, 0.03, 0.01, '#0a0a0a', -0.08, 0.04, 0.2)); vcr.add(bx(0.08, 0.02, 0.01, glow('#3aff8a', 0.9), 0.18, 0.045, 0.2));
  const bb = boombox(); bb.position.set(-0.45, 0.8, 0.02); dr.add(bb); R.boombox = bb;
  for (let i = 0; i < 4; i++) { const c = cassette(VHS_COLS[i]); c.rotation.x = -Math.PI / 2; c.position.set(-0.45 + (i % 2) * 0.12, 0.81 + Math.floor(i / 2) * 0.013, 0.17); dr.add(c); }
  // pufe
  const bean = sp(0.45, '#b83a3a', 0.4, 0.3, 1.0, 12, 8); bean.scale.set(1, 0.65, 1); st.add(bean); R.bean = bean;
  // pôsteres sem texto
  const poster = (x, z, ry, i) => { const t = tex(128, 180, (c, w, h) => { if (i === 0) { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a6a'); gr.addColorStop(0.6, '#e8705a'); gr.addColorStop(1, '#f2c23a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#f2e8a0'; c.beginPath(); c.arc(w / 2, h * 0.62, 30, 0, 7); c.fill(); c.fillStyle = '#1a1020'; c.fillRect(0, h * 0.72, w, h); c.fillRect(30, h * 0.3, 5, h * 0.5); c.beginPath(); c.ellipse(32, h * 0.3, 26, 8, 0.3, 0, 7); c.fill(); } else if (i === 1) { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8762a'; c.beginPath(); c.arc(w / 2, h / 2, 44, 0, 7); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, h / 2, 44, 0, 7); c.moveTo(w / 2 - 44, h / 2); c.lineTo(w / 2 + 44, h / 2); c.moveTo(w / 2, h / 2 - 44); c.lineTo(w / 2, h / 2 + 44); c.stroke(); } else { c.fillStyle = '#2ad8c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8202a'; c.fillRect(10, 90, 108, 34); c.fillRect(30, 70, 60, 22); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(34, 126, 11, 0, 7); c.arc(94, 126, 11, 0, 7); c.fill(); } c.strokeStyle = '#f4f0e4'; c.lineWidth = 6; c.strokeRect(0, 0, w, h); }); const p = pl(0.6, 0.85, tm('#ffffff', { map: t }), x, 1.75, z); p.rotation.y = ry; st.add(p); };
  poster(-2.99, 1.0, Math.PI / 2, 0); poster(2.99, 1.2, -Math.PI / 2, 1); poster(-1.4, -2.49, 0, 2);
  // luzes internas
  const L = new THREE.PointLight(0xffe2b0, 6, 9, 1.6); L.position.set(0, 2.45, 0); st.add(L); R.light = L;
  st.add(cy(0.25, 0.3, 0.08, glow('#fff0d0', 1.0), 0, H - 0.04, 0, 16));
  return R;
}
// casa do herói vista de fora (casca + telhado + porta na frente z=-2.6)
export function heroHouse(st) {
  const g = grp(st, 0, 0, 0); const stc = tm('#ffffff', { map: T.stucco('#e8c8a0') }); const H = 3.1;
  // paredes externas com abertura da janela e da porta
  g.add(bx(1.5, H, 0.12, stc, -2.55, H / 2, -2.62)); g.add(bx(0.68, H, 0.12, stc, -0.59, H / 2, -2.62)); g.add(bx(1.67, H, 0.12, stc, 2.29, H / 2, -2.62)); g.add(bx(1.7, 0.95, 0.12, stc, 0.6, 0.47, -2.62)); g.add(bx(1.7, H - 2.2, 0.12, stc, 0.6, 2.2 + (H - 2.2) / 2, -2.62));
  g.add(bx(1.2, H - 2.25, 0.12, stc, -1.4, 2.25 + (H - 2.25) / 2, -2.62));
  g.add(bx(0.12, H, 5.4, stc, -3.12, H / 2, 0)); g.add(bx(0.12, H, 5.4, stc, 3.12, H / 2, 0)); g.add(bx(6.4, H, 0.12, stc, 0, H / 2, 2.62));
  g.add(bx(6.5, 0.2, 5.5, '#c09a78', 0, 0.1, 0.0));
  const r = mk(flat(new THREE.ConeGeometry(1, 1, 4)), tm('#ffffff', { map: T.roofTiles('#8a4a3a') }), 0, H + 0.8, 0); r.rotation.y = Math.PI / 4; r.scale.set(6.4 / Math.SQRT2 * 1.14, 1.6, 5.4 / Math.SQRT2 * 1.18); g.add(r);
  g.add(bx(6.9, 0.12, 5.9, '#f4f0e4', 0, H + 0.02, 0));
  // porta (lado esquerdo da fachada, x=-1.4)
  const dr = grp(g, -1.87, 0, -2.66); dr.add(outline(bx(0.94, 2.2, 0.06, '#6a3e26', 0.47, 1.1, 0), 0.008)); dr.add(sp(0.035, '#d8b44a', 0.84, 1.05, -0.04)); g.door = dr;
  g.add(bx(1.4, 0.15, 0.9, '#bdb6a6', -1.4, 0.08, -3.1));
  // grade da janela
  for (let k = 0; k < 8; k++) g.add(bx(0.03, 1.25, 0.03, '#1e1e1e', 0.6 - 0.75 + k * 0.214, 1.57, -2.74));
  for (const yy of [1.0, 2.15]) g.add(bx(1.6, 0.03, 0.03, '#1e1e1e', 0.6, yy, -2.74));
  g.add(sp(0.08, glow('#ffe2a8', 1.1), -0.7, 2.4, -2.72));
  return g;
}

// ---------------------------------------------------------------- quarto moderno (abertura)
export function roomModern(st, o = {}) {
  const R = {}; const H = 2.7;
  const floor = pl(6, 5, tm('#ffffff', { map: T.planks('#b89a7a') }), 0, 0.005, 0); floor.rotation.x = -Math.PI / 2; st.add(floor);
  const ceil = pl(6, 5, tm('#d8d8dc'), 0, H, 0); ceil.rotation.x = Math.PI / 2; st.add(ceil);
  const wm = tm('#9aa0aa');
  st.add(bx(6, H, 0.06, wm, 0, H / 2, -2.53), bx(0.06, H, 5, wm, -3.03, H / 2, 0), bx(0.06, H, 5, wm, 3.03, H / 2, 0), bx(6, H, 0.06, wm, 0, H / 2, 2.53));
  // fita de LED roxa
  st.add(bx(6, 0.03, 0.03, glow('#b44aff', 1.6), 0, H - 0.08, -2.48), bx(0.03, 0.03, 5, glow('#b44aff', 1.6), -2.98, H - 0.08, 0), bx(0.03, 0.03, 5, glow('#4a8aff', 1.6), 2.98, H - 0.08, 0));
  const bed = grp(st, -2.0, 0, -1.4); R.bed = bed; bed.add(bx(2.1, 0.25, 1.5, '#e8e8ec', 0, 0.15, 0)); bed.add(bx(0.08, 0.9, 1.55, '#4a4a52', -1.06, 0.45, 0)); bed.add(bx(2.0, 0.2, 1.42, '#f4f4f6', 0.02, 0.38, 0));
  const blanket = bx(1.35, 0.1, 1.48, '#5a6a8a', 0.35, 0.53, 0); R.blanket = blanket; bed.add(blanket); bed.add(bx(0.45, 0.12, 0.7, '#f4f4f6', -0.75, 0.55, 0));
  const ns = grp(st, -2.6, 0, -0.25); ns.add(bx(0.45, 0.45, 0.4, '#f0f0f2', 0, 0.225, 0)); R.ns = ns;
  const ph = smartphone(o.phoneScreen); ph.rotation.x = -Math.PI / 2; ph.position.set(0.05, 0.456, 0.05); ns.add(ph); R.phone = ph;
  const tv = flatTV({ w: 1.6, screen: o.tvScreen }); tv.position.set(2.95, 1.0, 0.2); tv.rotation.y = -Math.PI / 2; st.add(tv);
  const desk = grp(st, 2.6, 0, -1.6); desk.add(bx(0.6, 0.04, 1.2, '#f0f0f2', 0, 0.75, 0)); desk.add(bx(0.04, 0.75, 1.1, '#d8d8dc', 0.25, 0.375, 0));
  const lap = grp(desk, -0.05, 0.77, 0); lap.add(bx(0.3, 0.015, 0.4, '#b8bcc4', 0, 0.008, 0)); const scr = bx(0.01, 0.26, 0.4, '#b8bcc4', 0.15, 0.14, 0); scr.rotation.z = 0.25; lap.add(scr); lap.add(rot(pl(0.24, 0.36, glow('#6a8ae8', 0.9), 0.14, 0.14, 0), 0, -Math.PI / 2, 0));
  const plant = grp(st, 2.4, 0, 2.1); plant.add(cy(0.18, 0.14, 0.4, '#e8e8ec', 0, 0.2, 0, 12)); for (let i = 0; i < 6; i++) { const l = mk(flat(new THREE.IcosahedronGeometry(0.22, 0)), tm('#3a7a3a'), Math.sin(i) * 0.15, 0.55 + (i % 3) * 0.12, Math.cos(i) * 0.15); plant.add(l); }
  const L = new THREE.PointLight(0x8a6aff, 5, 8, 1.6); L.position.set(0, 2.3, -1); st.add(L); R.light = L;
  const ph2 = new THREE.PointLight(0x8ab0ff, 0.0, 2.2, 2); ph2.position.set(-2.55, 0.7, -0.2); st.add(ph2); R.phoneLight = ph2;
  return R;
}

// ---------------------------------------------------------------- locadora
export function rentalInterior(st) {
  const R = {}; const H = 3.0;
  const floor = pl(14, 12, tm('#ffffff', { map: T.tiles() }), 0, 0.005, 0); floor.rotation.x = -Math.PI / 2; st.add(floor);
  const ceil = pl(14, 12, tm('#e0dcd0'), 0, H, 0); ceil.rotation.x = Math.PI / 2; st.add(ceil);
  st.add(bx(14, H, 0.1, '#c8d8d0', 0, H / 2, -6), bx(0.1, H, 12, '#c8d8d0', -7, H / 2, 0), bx(0.1, H, 12, '#c8d8d0', 7, H / 2, 0), bx(14, H, 0.1, '#c8d8d0', 0, H / 2, 6));
  st.add(bx(14, 0.4, 0.12, '#d83a2a', 0, 2.5, -5.93));
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) st.add(bx(1.2, 0.04, 0.4, glow('#f4fbff', 1.3), i * 2.6, H - 0.03, j * 3.5));
  // prateleiras (corredores ao longo de z)
  const shelf = (x, z, len, ry, k0) => { const g = grp(st, x, 0, z); g.rotation.y = ry; g.add(bx(len, 2.0, 0.3, '#e8e4da', 0, 1.0, 0)); for (let row = 0; row < 5; row++) { g.add(bx(len, 0.03, 0.52, '#c8c4ba', 0, 0.35 + row * 0.36, 0)); for (const side of [1, -1]) for (let i = 0; i < Math.floor(len / 0.125); i++) { const b = vhsBox(k0 + row * 31 + i * 7 + (side > 0 ? 0 : 3)); b.position.set(-len / 2 + 0.07 + i * 0.125, 0.35 + row * 0.36 + 0.11, side * 0.172); b.rotation.y = side > 0 ? 0 : Math.PI; b.rotation.x = side * -0.08; b.castShadow = false; g.add(b); } } return g; };
  R.shelves = [shelf(-2.2, -1, 7, Math.PI / 2, 1), shelf(0.6, -1, 7, Math.PI / 2, 5), shelf(3.4, -1, 7, Math.PI / 2, 9), shelf(-6.7, -1, 8, Math.PI / 2, 13)];
  const cnt = grp(st, 4.8, 0, 4.2); cnt.add(bx(3.2, 1.05, 0.8, '#2a6ad8', 0, 0.52, 0)); cnt.add(bx(3.3, 0.06, 0.9, '#e8e4da', 0, 1.07, 0)); const reg = crt({ w: 0.36, color: '#d8d0b8' }); reg.position.set(-0.6, 1.1, 0); reg.rotation.y = Math.PI; cnt.add(reg);
  const L = new THREE.PointLight(0xf4fbff, 4, 14, 1.4); L.position.set(0, 2.8, 0); st.add(L);
  return R;
}
// fachada da locadora em mini-shopping
export function storefront(st) {
  const R = {}; const g = grp(st, 0, 0, 0);
  const stc = tm('#ffffff', { map: T.stucco('#e8dcc4') });
  g.add(bx(26, 4.2, 10, stc, 0, 2.1, -5.2)); g.add(bx(26.5, 0.5, 10.5, '#c84a2a', 0, 4.35, -5.2));
  g.add(bx(26, 0.3, 2.4, '#c84a2a', 0, 3.2, 1.0)); for (let i = -6; i <= 6; i += 2) g.add(cy(0.1, 0.1, 3.2, '#e8e4da', i * 2, 1.6, 2.0, 8));
  // vitrines
  for (const x of [-8.5, -4.5, 4.5, 8.5]) { g.add(bx(3.4, 2.4, 0.06, glow('#2a3e50', 1.0), x, 1.5, -0.17)); }
  // porta da locadora
  g.add(bx(1.8, 2.5, 0.06, glow('#3a5468', 1.0), 0, 1.25, -0.17)); g.add(bx(0.06, 2.5, 0.08, '#c8ccd0', 0, 1.25, -0.12));
  // pôsteres de filmes na vitrine
  for (let i = 0; i < 6; i++) { const t = vhsCover(i + 20); const p = pl(0.7, 1.1, tm('#ffffff', { map: t }), (i < 3 ? -4.5 : 4.5) + ((i % 3) - 1) * 1.0, 1.55, -0.12); g.add(p); }
  // letreiro neon: fita VHS e claquete (sem texto)
  const neon = (c) => glow(c, 2.2);
  const sign = grp(g, 0, 3.95, 2.3); sign.add(bx(6.4, 0.9, 0.1, '#1a1a22', 0, 0, -0.06));
  for (const [w, h, x, y] of [[2.0, 0.06, -1.6, 0.3], [2.0, 0.06, -1.6, -0.3], [0.06, 0.66, -2.6, 0], [0.06, 0.66, -0.6, 0]]) sign.add(bx(w, h, 0.05, neon('#ff3ad8'), x, y, 0));
  for (const x of [-2.05, -1.15]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 20), neon('#3ad8ff')); ring.position.set(x, 0, 0); sign.add(ring); }
  for (let i = 0; i < 5; i++) sign.add(bx(0.32, 0.06, 0.05, neon(i % 2 ? '#ffe23a' : '#3aff8a'), 0.2 + i * 0.5, 0.0, 0));
  R.sign = sign;
  const lot = pl(60, 30, tm('#ffffff', { map: T.asphalt() }), 0, 0.0, 14); lot.rotation.x = -Math.PI / 2; st.add(lot);
  st.add(bx(60, 0.15, 3.2, tm('#ffffff', { map: T.walk() }), 0, 0.075, 1.0));
  for (let i = -6; i <= 6; i++) st.add(bx(0.12, 0.01, 4.5, '#f2f2f2', i * 3, 0.01, 6));
  const cars = []; for (const [x, c] of [[-7.5, 2], [4.5, 4], [10.5, 6]]) { const k = car({ color: CAR_COLORS[c] }); k.position.set(x, 0, 6); k.rotation.y = Math.PI / 2; st.add(k); cars.push(k); }
  R.palms = [palm(-15, 3, 10, 3), palm(15, 3.4, 11, 4), palm(-22, 8, 9, 5), palm(21, 9, 12, 6)]; R.palms.forEach(p => st.add(p));
  return R;
}

// ---------------------------------------------------------------- telhado (vista da cidade)
export function rooftop(st, o = {}) {
  const R = {}; const Y = 10; const g = grp(st, 0, 0, 0);
  g.add(bx(14, Y, 12, tm('#ffffff', { map: T.stucco('#c8b498') }), 0, Y / 2, 0));
  g.add(bx(14.2, 0.5, 0.3, '#b8a488', 0, Y + 0.25, -6)); g.add(bx(0.3, 0.5, 12, '#b8a488', -7, Y + 0.25, 0)); g.add(bx(0.3, 0.5, 12, '#b8a488', 7, Y + 0.25, 0));
  const top = pl(14, 12, tm('#ffffff', { map: T.dirt() }), 0, Y + 0.01, 0); top.rotation.x = -Math.PI / 2; g.add(top);
  for (const [x, z] of [[4, 2], [5.2, 2]]) { g.add(outline(bx(1.0, 0.8, 1.0, '#b8bcc0', x, Y + 0.4, z), 0.01)); g.add(cy(0.35, 0.35, 0.05, '#5a5e62', x, Y + 0.82, z, 12)); }
  g.add(cy(0.9, 0.9, 1.6, '#8a6a4a', -4.5, Y + 1.8, 3.5, 12)); for (const [x, z] of [[-5.1, 2.9], [-3.9, 2.9], [-5.1, 4.1], [-3.9, 4.1]]) g.add(cy(0.05, 0.05, 1.0, '#5a5e62', x, Y + 0.5, z, 6));
  g.add(cy(0.03, 0.03, 3.5, '#5a5e62', 2, Y + 1.75, 4.5, 6)); for (let i = 0; i < 4; i++) g.add(bx(1.2 - i * 0.2, 0.03, 0.03, '#5a5e62', 2, Y + 2.2 + i * 0.4, 4.5));
  R.Y = Y;
  // cidade à frente (direção -z): bairros baixos, palmeiras, avenida, centro ao fundo
  const r = rng(31); const cols = ['#e8c8a0', '#b8d8c0', '#f0dc98', '#d8b8d8', '#f0b49a', '#c8d8e8'];
  R.blocks = [];
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 150, z = -12 - r() * 85; if (Math.abs(x) < 4 && z > -40) continue; const w = 6 + r() * 6, d = 6 + r() * 5, h = 3 + r() * (z < -60 ? 9 : 4); const b = bx(w, h, d, tm('#ffffff', { map: T.stucco(cols[i % 6]) }), x, h / 2, z); st.add(b); R.blocks.push(b); if (r() < 0.6) st.add(palm(x + w / 2 + 1.5, z + d / 2 + 1, 9 + r() * 6, 50 + i)); }
  const ave = pl(12, 200, tm('#ffffff', { map: T.asphalt() }), 0, 0.02, -60); ave.rotation.x = -Math.PI / 2; st.add(ave);
  const gnd = pl(400, 300, tm('#ffffff', { map: T.dirt() }), 0, 0, -80); gnd.rotation.x = -Math.PI / 2; st.add(gnd);
  R.traffic = []; for (let i = 0; i < 8; i++) { const c = car({ color: CAR_COLORS[i % 8] }); c.rotation.y = Math.PI / 2 * (i % 2 ? 1 : -1); c.position.set(i % 2 ? -2.5 : 2.5, 0, -20 - i * 12); st.add(c); R.traffic.push(c); }
  // centro (pode "crescer" para o futuro)
  R.towers = []; for (let i = 0; i < 26; i++) { const w = 7 + r() * 9, h = 16 + r() * 40; const b = K.building(w, h, 8 + r() * 6, { color: ['#a49e90', '#9aa0a6', '#b4a690'][i % 3], win: '#ffe2a8', lit: 0.25, seed: i + 70 }); b.position.set((r() - 0.5) * 140, h / 2, -110 - r() * 40); b.userData.h = h; st.add(b); R.towers.push(b); }
  return R;
}
// torres do futuro (vidro azul) que surgem
export function futureTowers(st, n = 16, seed = 81) { const r = rng(seed); const list = []; for (let i = 0; i < n; i++) { const w = 7 + r() * 8, h = 80 + r() * 90; const b = K.building(w, h, w, { color: ['#2a4a6a', '#3a5a8a', '#24405a'][i % 3], win: '#aef0ff', lit: 0.75, seed: 200 + i }); b.position.set((r() - 0.5) * 160, 0, -95 - r() * 55); b.userData.h = h; b.scale.y = 0.001; const tip = sp(0.9, glow('#ff4a6a', 2), 0, h / 2 + 0.5, 0, 8, 6); b.add(tip); st.add(b); list.push(b); } return list; }

// ---------------------------------------------------------------- telas animadas
// PC anos 90: conectando (barra de progresso lenta, ampulheta)
export function drawPC(g, w, h, t, prog01 = 0.3, slump = 0) {
  g.fillStyle = '#008080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#c0c0c0'; g.fillRect(8, 10 + i * 26, 16, 14); g.fillStyle = ['#ffff60', '#60a0ff', '#ff6060', '#60ff60'][i]; g.fillRect(11, 13 + i * 26, 10, 8); }
  const x = w * 0.2, y = h * 0.3, ww = w * 0.62, hh = h * 0.42;
  g.fillStyle = '#c0c0c0'; g.fillRect(x, y, ww, hh); g.fillStyle = '#000080'; g.fillRect(x + 2, y + 2, ww - 4, 12); g.fillStyle = '#ffffff'; g.fillRect(x + 6, y + 6, 30, 4); g.fillStyle = '#c0c0c0'; g.fillRect(x + ww - 13, y + 4, 9, 8);
  // telefone + raios (discando)
  g.fillStyle = '#404040'; g.fillRect(x + 10, y + 24, 22, 14); g.fillRect(x + 6, y + 20, 30, 5);
  for (let i = 0; i < 3; i++) { g.fillStyle = (Math.floor(t * 3) % 3) >= i ? '#000080' : '#808080'; g.fillRect(x + 42 + i * 10, y + 28, 6, 6); }
  g.fillStyle = '#404040'; g.fillRect(x + ww - 40, y + 20, 26, 18); g.fillStyle = '#00ff00'; g.fillRect(x + ww - 36, y + 24, 18, 8);
  // barra
  g.fillStyle = '#ffffff'; g.fillRect(x + 8, y + hh - 22, ww - 16, 12); g.fillStyle = '#000080'; const n = Math.floor((ww - 20) / 8 * prog01); for (let i = 0; i < n; i++) g.fillRect(x + 10 + i * 8, y + hh - 20, 6, 8);
  // ampulheta
  const hx = w * 0.58 + Math.sin(t * 0.7) * 6, hy = h * 0.78; g.fillStyle = '#000'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 10, hy); g.lineTo(hx + 5, hy + 7); g.lineTo(hx + 10, hy + 14); g.lineTo(hx, hy + 14); g.lineTo(hx + 5, hy + 7); g.fill();
  g.fillStyle = '#c0c0c0'; g.fillRect(0, h - 12, w, 12); g.fillStyle = '#008000'; g.fillRect(2, h - 10, 26, 8);
}
// jogo de plataforma pixelado na TV
export function drawGame(g, w, h, t) {
  g.fillStyle = '#5c94fc'; g.fillRect(0, 0, w, h); const sc = (t * 34) % 64;
  g.fillStyle = '#fcfcfc'; for (let i = 0; i < 3; i++) { const cx = ((i * 70 - t * 10) % (w + 60) + w + 60) % (w + 60) - 30; g.fillRect(cx, 14 + i * 8, 26, 8); g.fillRect(cx + 6, 10 + i * 8, 14, 4); }
  g.fillStyle = '#00a800'; for (let i = -1; i < 4; i++) { const hx = i * 64 - sc * 0.5; g.beginPath(); g.moveTo(hx, h - 24); g.lineTo(hx + 30, h - 54); g.lineTo(hx + 60, h - 24); g.fill(); }
  for (let i = -1; i < w / 8 + 2; i++) { const x = i * 8 - (sc % 8); g.fillStyle = '#c84c0c'; g.fillRect(x, h - 24, 8, 24); g.fillStyle = '#fca044'; g.fillRect(x + 1, h - 23, 6, 2); }
  for (let i = 0; i < 4; i++) { const x = ((i * 48 + 40 - sc) % (w + 48) + w + 48) % (w + 48) - 24; g.fillStyle = '#fc9838'; g.fillRect(x, h - 64, 10, 10); g.fillStyle = '#000'; g.fillRect(x + 4, h - 62, 2, 6); if (i % 2) { g.fillStyle = '#fcd800'; const by = h - 80 + Math.sin(t * 6 + i) * 3; g.fillRect(x + 2, by, 6, 8); } }
  const jump = Math.max(0, Math.sin(t * 3.2)) * 26; const px = w * 0.3, py = h - 24 - 16 - jump;
  g.fillStyle = '#d82800'; g.fillRect(px, py, 10, 5); g.fillStyle = '#fcb8a0'; g.fillRect(px + 2, py + 5, 8, 5); g.fillStyle = '#2038ec'; g.fillRect(px, py + 10, 10, 6);
  if (Math.floor(t * 2) % 3 === 0) { g.fillStyle = '#e4e4e4'; g.fillRect(w * 0.72, h - 40, 8, 8); }
}
// celular moderno: notificações
export function drawPhone(g, w, h, t) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(1, '#3a6ae8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w * 0.3, h * 0.12, w * 0.4, h * 0.04);
  for (let i = 0; i < 4; i++) { const k = clamp((t - i * 0.6) * 3); if (k <= 0) continue; g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(w * 0.08, h * (0.3 + i * 0.13), w * 0.84, h * 0.1); g.fillStyle = ['#3ad86a', '#e8448a', '#2a2a2a', '#3a8ae8'][i]; g.fillRect(w * 0.12, h * (0.32 + i * 0.13), h * 0.06, h * 0.06); g.fillStyle = '#9a9aa4'; g.fillRect(w * 0.12 + h * 0.08, h * (0.33 + i * 0.13), w * 0.4, h * 0.015); g.fillRect(w * 0.12 + h * 0.08, h * (0.36 + i * 0.13), w * 0.3, h * 0.012); g.globalAlpha = 1; }
}

// ---------------------------------------------------------------- 2D: cartões e efeitos por cima do 3D
export function dayCard(g, lt, label, o = {}) {
  const { t0 = 0.05, hold = 2.0 } = o; const a = prog(lt, t0, t0 + 0.25), b = 1 - prog(lt, t0 + hold, t0 + hold + 0.35); const k = Math.min(a, b); if (k <= 0) return;
  const s = 0.6 + 0.4 * ease.outBack(a), x = E.W / 2, y = E.H * 0.78;
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = k;
  text(g, label, 6, 8, { size: 150, font: 'Bungee', weight: 400, color: 'rgba(0,0,0,.55)' });
  text(g, label, 0, 0, { size: 150, font: 'Bungee', weight: 400, color: '#f2c23a', stroke: 16, strokeColor: '#111' });
  g.restore();
}
export function questionCard(g, lt, t0) {
  const a = prog(lt, t0, t0 + 0.35); if (a <= 0) return; const s = 0.7 + 0.3 * ease.outBack(a);
  g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(s, s); g.globalAlpha = a;
  text(g, 'ANOS 90', -340, 8, { size: 120, font: 'Bungee', weight: 400, color: '#f2c23a', stroke: 16, strokeColor: '#111' });
  text(g, 'OU', 40, 8, { size: 70, font: 'Bungee', weight: 400, color: '#ffffff', stroke: 12, strokeColor: '#111' });
  text(g, '2026?', 390, 8, { size: 120, font: 'Bungee', weight: 400, color: '#5ad8ff', stroke: 16, strokeColor: '#111' });
  g.restore();
}
// fita rebobinando: linhas de tracking + ruído
export function vhsFx(g, lt, amt = 1, seed = 1) {
  if (amt <= 0) return; const r = rng(Math.floor(lt * 24) + seed * 1000); g.save();
  for (let i = 0; i < 7; i++) { const y = (r() * E.H + lt * 900 * (i % 2 ? 1 : -1)) % E.H; g.fillStyle = `rgba(255,255,255,${0.12 * amt * r()})`; g.fillRect(0, y, E.W, 4 + r() * 30); }
  g.fillStyle = `rgba(0,0,0,${0.25 * amt})`; for (let y = 0; y < E.H; y += 4) g.fillRect(0, y, E.W, 1.5);
  const by = (lt * 500) % (E.H + 200) - 100; g.fillStyle = `rgba(255,255,255,${0.18 * amt})`; g.fillRect(0, by, E.W, 60); g.restore();
}
export function rewindIcon(g, lt, amt = 1) { if (amt <= 0) return; g.save(); g.globalAlpha = amt * (Math.floor(lt * 3) % 2 ? 1 : 0.55); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 8; const x = 150, y = 120; for (const dx of [0, 70]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + 70, y - 45); g.lineTo(x + dx + 70, y + 45); g.closePath(); g.stroke(); g.fill(); } g.restore(); }
// ícones genéricos de apps riscados
export function appIcons(g, lt, t0) {
  const kinds = ['chat', 'cam', 'note']; const cx = E.W * 0.68, cy0 = E.H * 0.36;
  kinds.forEach((k, i) => {
    const ti = t0[i]; const a = prog(lt, ti, ti + 0.25); if (a <= 0) return; const s = ease.outBack(a); const x = cx + (i - 1) * 270, y = cy0 + Math.sin(lt * 2 + i) * 8;
    g.save(); g.translate(x, y); g.scale(s * 1.35, s * 1.35); g.fillStyle = ['#3ac86a', '#d84a8a', '#2a2a2a'][i]; g.strokeStyle = '#111'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-80, -80, 160, 160, 36); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 12;
    if (k === 'chat') { g.beginPath(); g.ellipse(0, -6, 48, 38, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-30, 20); g.lineTo(-44, 46); g.lineTo(-6, 28); g.fill(); }
    if (k === 'cam') { g.beginPath(); g.roundRect(-46, -46, 92, 92, 24); g.stroke(); g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); g.beginPath(); g.arc(28, -28, 6, 0, 7); g.fill(); }
    if (k === 'note') { g.beginPath(); g.arc(-18, 30, 18, 0, 7); g.fill(); g.fillRect(-4, -40, 12, 70); g.beginPath(); g.moveTo(8, -40); g.quadraticCurveTo(40, -30, 36, 0); g.quadraticCurveTo(30, -20, 8, -18); g.fill(); }
    const xk = prog(lt, ti + 0.45, ti + 0.65); if (xk > 0) { g.strokeStyle = '#111'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, -70); g.lineTo(-70 + 140 * xk, -70 + 140 * xk); g.stroke(); g.strokeStyle = '#e8242a'; g.lineWidth = 20; g.stroke(); if (xk >= 1) { const x2 = prog(lt, ti + 0.65, ti + 0.85); g.beginPath(); g.moveTo(70, -70); g.lineTo(70 - 140 * x2, -70 + 140 * x2); g.strokeStyle = '#111'; g.lineWidth = 34; g.stroke(); g.strokeStyle = '#e8242a'; g.lineWidth = 20; g.stroke(); } }
    g.restore();
  });
}
// ajusta o sol (sombra) para uma área
export function aimSun(st, center, dir = [-0.5, 1, -0.6], size = 14, dist = 40) { const d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist); st.sun.position.set(center[0] + d.x, center[1] + d.y, center[2] + d.z); st.sun.target.position.set(...center); const c = st.sun.shadow.camera; Object.assign(c, { left: -size, right: size, top: size, bottom: -size, far: dist * 2.5 }); c.updateProjectionMatrix(); }
export function cam(st, t, keys) { K.dolly(st.camera, t, keys); }
// estágio padrão do vídeo
export function world(o = {}) {
  const R = K.getRenderer(); R.toneMapping = THREE.NoToneMapping;
  const st = K.stage({ mood: o.mood || 'day', fov: o.fov || 40, fog: o.fog || [22, 175], fogColor: o.fogColor || mood(o.mood || 'day').fog, bloom: o.bloom ?? 0.25, bloomThreshold: 0.92, ambient: o.ambient ?? 1.0, keyIntensity: o.key ?? 2.2, keyPos: o.keyPos || [-20, 30, -24], sky: o.sky, ambientSky: o.ambientSky, keyColor: o.keyColor, shadowSize: o.shadowSize || 16 });
  st.sun.shadow.mapSize.set(2048, 2048); st.sun.shadow.bias = -0.0006;
  return st;
}
export { key, ease, clamp, lerp, prog, rng, noise };

// ---------------------------------------------------------------- IK de braço e olhar
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
const DOWN = new THREE.Vector3(0, -1, 0);
// faz a mão (side 'L' | 'R') alcançar um ponto do mundo; pole = direção (mundo) para onde o cotovelo aponta
export function reach(ch, side, target, pole = [0, -0.4, -1], k = 1) {
  if (k <= 0) return; ch.updateMatrixWorld(true);
  const J = ch.J, sh = J['sh' + side], el = J['el' + side], spine = J.spine;
  const tl = spine.worldToLocal(new THREE.Vector3(...target)).sub(sh.position);
  const sc = ch.opts.scale; const L1 = 0.29, L2 = 0.31;
  const d = clamp(tl.length() / 1, 0.08, (L1 + L2) * 0.999);
  const dir = tl.clone().normalize();
  const bend = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const q1 = new THREE.Quaternion().setFromUnitVectors(DOWN, dir);
  spine.getWorldQuaternion(_q); const pl = new THREE.Vector3(...pole).normalize().applyQuaternion(_q.clone().invert());
  const pp = pl.clone().sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize();
  const cur = new THREE.Vector3(0, 0, -1).applyQuaternion(q1); const cp = cur.sub(dir.clone().multiplyScalar(cur.dot(dir))).normalize();
  let th = Math.acos(clamp(cp.dot(pp), -1, 1)); if (new THREE.Vector3().crossVectors(cp, pp).dot(dir) < 0) th = -th;
  const qt = new THREE.Quaternion().setFromAxisAngle(dir, th).multiply(q1).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a));
  if (k < 1) sh.quaternion.slerp(qt, k); else sh.quaternion.copy(qt);
  el.rotation.set(lerp(el.rotation.x, -bend, k), 0, 0);
}
export function lookAt(ch, target, k = 1, limit = 1.1) {
  ch.updateMatrixWorld(true); const h = ch.J.head; const p = h.parent.worldToLocal(new THREE.Vector3(...target)).sub(h.position).sub(new THREE.Vector3(0, 0.13, 0));
  const ry = clamp(Math.atan2(p.x, p.z), -limit, limit), rx = clamp(-Math.atan2(p.y, Math.hypot(p.x, p.z)), -0.7, 0.7);
  h.rotation.set(lerp(h.rotation.x, rx, k), lerp(h.rotation.y, ry, k), h.rotation.z);
}
export function placeLying(ch, x, y, z, headDir = -1) { ch.rotation.order = 'YXZ'; ch.rotation.set(-Math.PI / 2, headDir < 0 ? Math.PI / 2 : -Math.PI / 2, 0); ch.position.set(x, y, z); }
