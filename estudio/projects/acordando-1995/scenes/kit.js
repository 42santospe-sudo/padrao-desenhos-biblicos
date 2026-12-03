// kit.js — peças 3D low poly no visual de jogo de mundo aberto do início dos anos 2000.
// Personagem fixo (Bigode da Colina), pedestres, carros dos anos 90, casas, palmeiras, postes, morro,
// quartos (2026 e 1995), PC bege, TV de tubo, som, orelhão, locadora, laje.
// 1 unidade = 1 metro. Personagens olham para +z; o lado ESQUERDO do personagem é +x.
import { rng, shade, clamp, lerp, ease, key, noise } from '/engine/core.js';
import * as T from '/engine/three-kit.js';
const { THREE } = T;
export { THREE };

// ---------- materiais / texturas de "jogo antigo" ----------
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const C = (c) => new THREE.Color(c);
// sombreamento em 3 tons (cel shading) + contorno preto: visual de "arte de capa"
let _grad = null;
function gradMap() { if (_grad) return _grad; const d = new Uint8Array([72, 72, 72, 255, 160, 160, 160, 255, 255, 255, 255, 255]); _grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; return _grad; }
const NOLINE = { visible: false };
export const lam = (c, o = {}) => { const { flatShading, line, roughness, metalness, ...rest } = o; const m = new THREE.MeshToonMaterial({ color: C(c), gradientMap: gradMap(), ...rest }); if (line) m.userData.outlineParameters = line; return m; };
export const shiny = (c, o = {}) => lam(c, o);
export const glowMat = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k) }); m.userData.outlineParameters = NOLINE; return m; };
export const basicNL = (o) => { const m = new THREE.MeshBasicMaterial(o); m.userData.outlineParameters = NOLINE; return m; };
export const noLine = (m) => { [].concat(m.material || m).forEach(x => x.userData.outlineParameters = NOLINE); return m; };
// troca o RenderPass do palco por um que desenha contornos (OutlineEffect)
export function ink(st, thickness = 0.0075) {
  const fx = new OutlineEffect(st.composer.renderer, { defaultThickness: thickness, defaultColor: [0.05, 0.035, 0.03], defaultKeepAlive: true });
  const pass = st.composer.passes[0]; pass.render = function (renderer, writeBuffer, readBuffer) { renderer.setRenderTarget(this.renderToScreen ? null : readBuffer); renderer.clear(); fx.render(st.scene, st.camera); };
  return st;
}
// textura em pixels (filtro "nearest", cara de textura de baixa resolução)
export function ptex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (o.pixel) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; }
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  t.canvas = c; t.g = g; return t;
}
export const tmat = (tex, o = {}) => lam('#ffffff', { map: tex, ...o });
function speckle(g, w, h, base, amt = 0.08, n = 0.5, seed = 1) { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h * n / 4; i++) { g.fillStyle = shade(base, (r() - 0.5) * amt * 2); g.fillRect((r() * w) | 0, (r() * h) | 0, 2, 2); } }
const prep = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
export function mesh(geo, m, x = 0, y = 0, z = 0) { const o = prep(new THREE.Mesh(geo, typeof m === 'string' ? lam(m) : m)); o.position.set(x, y, z); return o; }
export const bx = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cy = (rt, rb, h, m, x, y, z, s = 8) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), m, x, y, z);
function taper(geo, kx = 0.85, kz = 1, below = 0) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < below) { p.setX(i, p.getX(i) * kx); p.setZ(i, p.getZ(i) * kz); } p.needsUpdate = true; geo.computeVertexNormals(); return geo; }
export function group(...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; }
export function at(o, x = 0, y = 0, z = 0, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; return o; }

// ---------- rostos e roupas (texturas em estilo ilustração) ----------
const SKIN = '#c4865a';
// textura "equirretangular" da cabeça (esfera): rosto centrado em u=0.25 (x=64 de 256), olhos ~ y 60
function headTex(o = {}) {
  const { skin = SKIN, hair = '#1e140e', hero = false, female = false, shades = false, seed = 1 } = o;
  return ptex(256, 128, (g) => {
    g.fillStyle = skin; g.fillRect(0, 0, 256, 128);
    // cabelo (degradê nas laterais e atrás; régua reta na frente)
    const fade = g.createLinearGradient(0, 18, 0, 62); fade.addColorStop(0, hair); fade.addColorStop(0.45, 'rgba(30,20,14,.55)'); fade.addColorStop(1, 'rgba(30,20,14,0)');
    g.fillStyle = fade; g.fillRect(0, 0, 256, 64); g.fillStyle = hair; g.fillRect(0, 0, 256, female ? 46 : 26);
    g.fillStyle = skin; g.fillRect(36, 26, 56, 40);                       // testa livre
    g.fillStyle = hair; g.fillRect(38, 22, 52, 7); g.fillRect(36, 26, 4, 10); g.fillRect(88, 26, 4, 10);   // linha da régua
    if (female) { g.fillStyle = hair; g.fillRect(0, 0, 30, 128); g.fillRect(98, 0, 158, 128); }
    const X = 64;
    // sombra das bochechas / mandíbula
    g.fillStyle = shade(skin, -0.12); g.beginPath(); g.ellipse(X, 102, 34, 16, 0, 0, Math.PI * 2); g.fill();
    if (hero) { const r2 = rng(9); g.fillStyle = 'rgba(40,26,18,.18)'; for (let i = 0; i < 260; i++) { const a = r2() * Math.PI, rr = 0.55 + r2() * 0.45; g.fillRect(X + Math.cos(a) * 34 * rr, 92 + Math.sin(a) * 16 * rr, 1.2, 1.2); } }
    // sobrancelhas grossas
    g.fillStyle = hair; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + s * 6, 52); g.quadraticCurveTo(X + s * 14, 46, X + s * 24, 50); g.lineTo(X + s * 24, 53); g.quadraticCurveTo(X + s * 14, 50, X + s * 6, 56); g.closePath(); g.fill(); }
    // olhos amendoados
    if (shades) { g.fillStyle = '#121214'; g.fillRect(X - 26, 56, 22, 10); g.fillRect(X + 4, 56, 22, 10); g.fillRect(X - 4, 58, 8, 3); }
    else for (const s of [-1, 1]) {
      const ex = X + s * 15; g.fillStyle = '#f6f0e6'; g.beginPath(); g.ellipse(ex, 61, 7.5, 3.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a2212'; g.beginPath(); g.arc(ex + s * 0.6, 61, 3.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#0a0604'; g.beginPath(); g.arc(ex + s * 0.6, 61, 1.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#140c08'; g.lineWidth = 2; g.beginPath(); g.ellipse(ex, 61.4, 7.8, 3.8, 0, Math.PI, Math.PI * 2); g.stroke();
      g.strokeStyle = shade(skin, -0.3); g.lineWidth = 1; g.beginPath(); g.ellipse(ex, 62, 7, 4.5, 0, 0.2, Math.PI - 0.2); g.stroke();
    }
    // nariz
    g.strokeStyle = shade(skin, -0.38); g.lineWidth = 1.6; g.beginPath(); g.moveTo(X - 2, 62); g.lineTo(X - 4, 76); g.quadraticCurveTo(X, 80, X + 5, 77); g.stroke();
    g.fillStyle = shade(skin, -0.45); g.beginPath(); g.ellipse(X - 4, 78, 2, 1.2, 0, 0, 7); g.ellipse(X + 4, 78, 2, 1.2, 0, 0, 7); g.fill();
    if (hero) {
      // bigode fino
      g.fillStyle = '#140c08'; g.beginPath(); g.moveTo(X - 16, 88); g.quadraticCurveTo(X - 8, 81, X, 82.5); g.quadraticCurveTo(X + 8, 81, X + 16, 88); g.lineTo(X + 14, 88.6); g.quadraticCurveTo(X, 85.5, X - 14, 88.6); g.closePath(); g.fill();
      // sorriso com aparelho
      g.fillStyle = '#7a3a2e'; g.beginPath(); g.moveTo(X - 11, 89); g.quadraticCurveTo(X, 97, X + 11, 89); g.quadraticCurveTo(X, 91, X - 11, 89); g.fill();
      g.fillStyle = '#f8f4ec'; g.beginPath(); g.moveTo(X - 9, 89.6); g.quadraticCurveTo(X, 94, X + 9, 89.6); g.quadraticCurveTo(X, 90.6, X - 9, 89.6); g.fill();
      g.strokeStyle = '#8a94a0'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(X - 8, 91); g.quadraticCurveTo(X, 92.8, X + 8, 91); g.stroke();
      g.fillStyle = '#6a7480'; for (let k = -3; k <= 3; k++) g.fillRect(X + k * 2.4 - 0.6, 90.4 + Math.abs(k) * -0.2 + 0.8, 1.2, 1.2);
      g.strokeStyle = '#5a2a20'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X - 6, 96); g.quadraticCurveTo(X, 98, X + 6, 96); g.stroke();
      // cavanhaque ralo
      g.fillStyle = 'rgba(26,16,10,.85)'; const r = rng(5); for (let i = 0; i < 46; i++) { const a = r() * Math.PI, rr = r(); g.fillRect(X + Math.cos(a) * 7 * rr - 0.6, 99 + Math.sin(a) * 9 * rr, 1.3, 1.3); }
      g.fillRect(X - 1.5, 97.5, 3, 3);
    } else { g.strokeStyle = female ? '#a8323a' : '#5a2a20'; g.lineWidth = female ? 3 : 2; g.beginPath(); g.moveTo(X - 8, 90); g.quadraticCurveTo(X, 93, X + 8, 90); g.stroke(); }
    // orelhas sugeridas (sombra) nas laterais
    g.fillStyle = shade(skin, -0.2); g.fillRect(0, 56, 4, 20); g.fillRect(124, 56, 6, 20);
  }, { smooth: true });
}
// camisa preta com faixa diagonal e cruz (textura em volta do tronco: frente = metade central)
export function vascoWrap() {
  return ptex(512, 256, (g) => {
    g.fillStyle = '#131316'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#1e1e24'; for (let y = 0; y < 256; y += 10) g.fillRect(0, y, 512, 2);
    // frente (x 128..384): faixa do ombro direito da imagem até o quadril esquerdo da imagem
    g.fillStyle = '#f2f1ec'; g.beginPath(); g.moveTo(300, 0); g.lineTo(356, 0); g.lineTo(196, 256); g.lineTo(138, 256); g.closePath(); g.fill();
    g.fillStyle = '#c8c6c0'; g.beginPath(); g.moveTo(352, 0); g.lineTo(356, 0); g.lineTo(196, 256); g.lineTo(190, 256); g.closePath(); g.fill();
    // costas (x 384..512 e 0..128): faixa continua
    g.fillStyle = '#f2f1ec'; g.beginPath(); g.moveTo(420, 0); g.lineTo(470, 0); g.lineTo(512, 70); g.lineTo(512, 150); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 150); g.lineTo(0, 70); g.lineTo(90, 256); g.lineTo(40, 256); g.closePath(); g.fill();
    // cruz pátea vermelha sobre a faixa
    const cx = 298, cy = 78; g.fillStyle = '#d0141e';
    for (const r of [0, 1, 2, 3]) { g.save(); g.translate(cx, cy); g.rotate(r * Math.PI / 2); g.beginPath(); g.moveTo(-3, 0); g.lineTo(-11, -20); g.lineTo(-3.5, -17); g.lineTo(0, -21); g.lineTo(3.5, -17); g.lineTo(11, -20); g.lineTo(3, 0); g.closePath(); g.fill(); g.restore(); }
    // gola V
    g.fillStyle = '#f2f1ec'; g.beginPath(); g.moveTo(222, 0); g.lineTo(256, 44); g.lineTo(290, 0); g.lineTo(280, 0); g.lineTo(256, 32); g.lineTo(232, 0); g.closePath(); g.fill();
    g.fillStyle = '#f2f1ec'; g.fillRect(400, 0, 112, 7); g.fillRect(0, 0, 112, 7);
  }, { smooth: true });
}
function shirtWrap(o) { const { a = '#2ec4b6', b = '#ff3fa4', c = '#ffd23a', style = 'block' } = o; return ptex(256, 128, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 128);
  if (style === 'block') { g.fillStyle = b; g.fillRect(0, 44, 256, 34); g.fillStyle = c; g.fillRect(0, 78, 256, 10); }
  if (style === 'stripes') { g.fillStyle = b; for (let y = 4; y < 128; y += 18) g.fillRect(0, y, 256, 8); }
  if (style === 'zig') { g.fillStyle = b; for (let x = -10; x < 270; x += 24) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 12, 44); g.lineTo(x + 24, 60); g.lineTo(x + 12, 76); g.fill(); } g.fillStyle = c; g.fillRect(0, 96, 256, 8); }
}, { smooth: true }); }

// ---------- personagem (formas arredondadas, cel shading, contorno) ----------
// person({ hero, skin, hair, shirt:{a,b,c,style}, legs:'shorts'|'pants', legColor, shoes, cap, female, afro, shades, s })
const sph = (rx, ry, rz, m, x = 0, y = 0, z = 0, seg = 16) => { const o = mesh(new THREE.SphereGeometry(1, seg, Math.max(8, seg * 0.6)), m, x, y, z); o.scale.set(rx, ry, rz); return o; };
const cap = (r, len, m, x = 0, y = 0, z = 0) => mesh(new THREE.CapsuleGeometry(r, len, 4, 10), m, x, y, z);
export function person(o = {}) {
  const hero = !!o.hero, skin = o.skin || SKIN, hair = o.hair || '#1e140e', sk = lam(skin), r = rng(o.seed || 3);
  const shirtTex = hero ? vascoWrap() : o.shirt ? shirtWrap(o.shirt) : null;
  const shirtM = shirtTex ? tmat(shirtTex) : lam(o.shirtColor || '#111114'), sleeveM = lam(hero ? '#131316' : (o.shirt?.a || o.shirtColor || '#111114'));
  const legC = o.legColor || (hero ? '#f1f0ea' : '#3a4a7a'), legM = lam(legC), shoeM = lam(o.shoes || (hero ? '#f6f6f2' : '#e8e4dc'));
  const root = new THREE.Group(), J = {};
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; root.add(pelvis); J.pelvis = pelvis;
  const hipM = mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.24, 16), legM, 0, 0, 0); hipM.scale.z = 0.66; pelvis.add(hipM);
  if (hero) pelvis.add(cap(0.006, 0.09, lam('#151515'), 0.022, 0.0, 0.142), cap(0.006, 0.08, lam('#151515'), -0.018, 0.005, 0.142));
  for (const s of [1, -1]) {
    const side = s > 0 ? 'L' : 'R', long = o.legs === 'pants';
    const hip = new THREE.Group(); hip.position.set(s * 0.1, -0.05, 0); pelvis.add(hip); J['leg' + side] = hip;
    hip.add(mesh(new THREE.CylinderGeometry(0.105, long ? 0.085 : 0.095, 0.44, 12), legM, 0, -0.2, 0));
    const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee); J['knee' + side] = knee;
    knee.add(long ? mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.44, 10), legM, 0, -0.21, 0) : cap(0.052, 0.34, sk, 0, -0.21, 0));
    if (!long && !o.female) knee.add(sph(0.058, 0.06, 0.06, sk, 0, 0, 0.005, 10));
    const ank = new THREE.Group(); ank.position.y = -0.44; knee.add(ank); J['ankle' + side] = ank;
    if (hero) { ank.add(sph(0.055, 0.032, 0.115, sk, 0, 0.005, 0.06, 12)); ank.add(bx(0.125, 0.035, 0.29, shoeM, 0, -0.03, 0.05)); ank.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.11, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), shoeM, 0, -0.012, 0.09)); }
    else ank.add(sph(0.07, 0.05, 0.14, shoeM, 0, -0.01, 0.05, 12));
  }
  const spine = new THREE.Group(); spine.position.y = 0.08; pelvis.add(spine); J.spine = spine;
  const torso = mesh(new THREE.CylinderGeometry(o.female ? 0.19 : 0.215, o.female ? 0.17 : 0.19, 0.58, 20).rotateY(Math.PI), shirtM, 0, 0.29, 0); torso.scale.z = 0.64; spine.add(torso);
  spine.add(sph(o.female ? 0.19 : 0.215, 0.07, 0.138, shirtTex ? lam(hero ? '#131316' : o.shirt.a) : shirtM, 0, 0.58, 0));
  spine.add(mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 10), sk, 0, 0.64, 0));
  const headJ = new THREE.Group(); headJ.position.y = 0.66; spine.add(headJ); J.head = headJ;
  const headGeo = new THREE.SphereGeometry(1, 24, 16); { const p = headGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { p.setX(i, p.getX(i) * (1 + y * 0.18)); p.setZ(i, p.getZ(i) * (1 + y * 0.05)); } } headGeo.computeVertexNormals(); }
  const head = mesh(headGeo, tmat(headTex({ skin, hair, hero, female: o.female, shades: o.shades })), 0, 0.15, 0); head.scale.set(0.112, 0.138, 0.125); headJ.add(head);
  headJ.add(sph(0.022, 0.026, 0.02, sk, 0, 0.13, 0.12, 8));      // nariz
  for (const s of [1, -1]) headJ.add(sph(0.016, 0.03, 0.022, sk, s * 0.11, 0.15, -0.005, 8));
  const hairM = lam(hair);
  if (hero) { const hc = mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.3), hairM, 0, 0.152, -0.006); hc.scale.set(0.115, 0.142, 0.13); headJ.add(hc); }
  if (o.female) { const hc = mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM, 0, 0.16, -0.01); hc.scale.set(0.125, 0.15, 0.135); headJ.add(hc); headJ.add(sph(0.11, 0.16, 0.06, hairM, 0, 0.05, -0.09)); }
  if (o.afro) headJ.add(sph(0.15, 0.13, 0.15, hairM, 0, 0.25, -0.02, 10));
  if (o.cap) { const cm = lam(o.cap); const dome = mesh(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), cm, 0, 0.19, 0); dome.scale.set(0.122, 0.11, 0.132); headJ.add(dome); headJ.add(bx(0.17, 0.016, 0.12, cm, 0, 0.2, o.capBack ? -0.16 : 0.16)); }
  for (const s of [1, -1]) {
    const side = s > 0 ? 'L' : 'R';
    const sh = new THREE.Group(); sh.position.set(s * 0.25, 0.52, 0); spine.add(sh); J['arm' + side] = sh;
    sh.add(sph(0.085, 0.085, 0.085, sleeveM, 0, 0, 0, 12));
    const longS = o.longSleeves;
    sh.add(mesh(new THREE.CylinderGeometry(0.078, 0.07, 0.17, 12), sleeveM, s * 0.01, -0.08, 0));
    if (hero) sh.add(mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.025, 12), lam('#f1f0ea'), s * 0.01, -0.165, 0));
    sh.add(cap(0.05, 0.2, longS ? sleeveM : sk, s * 0.01, -0.17, 0));
    const el = new THREE.Group(); el.position.set(s * 0.01, -0.3, 0); sh.add(el); J['elbow' + side] = el;
    el.add(cap(0.046, 0.2, longS ? sleeveM : sk, 0, -0.13, 0));
    const gold = lam('#f0bc2a', { emissive: C('#6a4400') });
    if (hero && s < 0) { el.add(mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.045, 12), gold, 0, -0.235, 0)); el.add(cy(0.026, 0.026, 0.015, lam('#2a2a2a'), 0, -0.235, 0.05, 10).rotateX(Math.PI / 2)); }
    if (hero && s > 0) el.add(mesh(new THREE.TorusGeometry(0.048, 0.01, 6, 14).rotateX(Math.PI / 2), gold, 0, -0.245, 0));
    const wr = new THREE.Group(); wr.position.y = -0.27; el.add(wr); J['wrist' + side] = wr;
    wr.add(sph(0.042, 0.065, 0.03, sk, 0, -0.06, 0, 10)); wr.add(cap(0.014, 0.04, sk, -s * 0.035, -0.04, 0.02));
    if (s < 0) { const sk2 = group(cap(0.016, 0.05, sk, 0, -0.03, 0.05), cap(0.014, 0.05, sk, 0, -0.12, -0.03)); sk2.children[0].rotation.x = 0.6; sk2.children[1].rotation.x = -0.6; sk2.visible = false; wr.add(sk2); J.shaka = sk2; }
  }
  root.J = J; root.base = { pelvisY: 0.95 }; root.scale.setScalar(o.s || 1);
  rest(root); return root;
}
export const hero = (o = {}) => person({ hero: true, ...o });
// pedestres coloridos dos anos 90
const PEDS = [
  { shirt: { a: '#2ec4b6', b: '#ff3fa4', c: '#ffd23a', style: 'block' }, legs: 'pants', legColor: '#2c3e78', skin: '#c98d62', cap: '#e83030', capBack: true },
  { shirt: { a: '#ffd23a', b: '#7a3cff', style: 'zig', c: '#20c060' }, legs: 'pants', legColor: '#5a7ab0', skin: '#6a3e26', afro: true, female: false },
  { shirt: { a: '#ff5a8a', b: '#ffffff', style: 'stripes' }, legColor: '#1e3a6a', skin: '#e0b090', female: true, hair: '#4a2a18' },
  { shirt: { a: '#3a7aff', b: '#ff8a2a', c: '#ffffff', style: 'block' }, legs: 'pants', legColor: '#d8d0b8', skin: '#a8704a', cap: '#ffffff' },
  { shirt: { a: '#9be040', b: '#1a1a1a', style: 'stripes' }, legColor: '#2a2a2a', skin: '#5a3420', hair: '#0e0a08', female: true },
  { shirt: { a: '#ff7a1a', b: '#ffe04a', c: '#2a2a8a', style: 'zig' }, legs: 'pants', legColor: '#3a3a4a', skin: '#d8a078' },
];
export const pedestrian = (i, o = {}) => person({ ...PEDS[i % PEDS.length], seed: 10 + i, ...o });

// ---------- poses ----------
const JN = ['spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'legL', 'legR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];
export function rest(p) { const J = p.J; if (J.shaka) J.shaka.visible = false; for (const n of JN) J[n].rotation.set(0, 0, 0); J.pelvis.rotation.set(0, 0, 0); J.pelvis.position.set(0, p.base.pelvisY, 0); J.armL.rotation.z = 0.08; J.armR.rotation.z = -0.08; J.elbowL.rotation.x = -0.15; J.elbowR.rotation.x = -0.15; return p; }
// pose(p, {armL:[x,y,z], elbowL:x, head:[x,y], ...}) — valores somados à pose de descanso
export function pose(p, o = {}) {
  rest(p); const J = p.J;
  for (const [k, v] of Object.entries(o)) {
    if (k === 'pelvisY') { J.pelvis.position.y = v; continue; }
    if (k === 'pelvis') { J.pelvis.rotation.set(...v); continue; }
    if (k === 'shaka') { if (J.shaka) J.shaka.visible = !!v; continue; }
    const j = J[k]; if (!j) continue;
    if (typeof v === 'number') j.rotation.x += v; else { j.rotation.x += v[0] || 0; j.rotation.y += v[1] || 0; j.rotation.z += v[2] || 0; }
  }
  return p;
}
export const mixPose = (a, b, k) => { const o = {}; for (const kk of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[kk] ?? (Array.isArray(b[kk]) ? [0, 0, 0] : 0), vb = b[kk] ?? (Array.isArray(va) ? [0, 0, 0] : 0); o[kk] = Array.isArray(va) || Array.isArray(vb) ? [0, 1, 2].map(i => lerp((Array.isArray(va) ? va[i] : 0) || 0, (Array.isArray(vb) ? vb[i] : 0) || 0, k)) : lerp(va, vb, k); } return o; };
// ciclo de caminhada (fase em ciclos); swagger = balanço de ombros de "malandro"
export function walkPose(ph, o = {}) {
  const { amp = 1, swagger = 0.4, extra = {} } = o; const a = ph * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  const P = {
    pelvisY: 0.95 - 0.03 + Math.abs(c) * 0.035 * amp, pelvis: [0, s * 0.12 * amp * swagger, 0],
    spine: [0.04, -s * 0.18 * amp * swagger, 0], head: [0, s * 0.12 * amp * swagger, 0],
    legL: -s * 0.5 * amp, legR: s * 0.5 * amp,
    kneeL: Math.max(0, Math.sin(a + 1.2)) * 0.9 * amp + 0.06, kneeR: Math.max(0, Math.sin(a + Math.PI + 1.2)) * 0.9 * amp + 0.06,
    ankleL: -Math.max(0, -s) * 0.2, ankleR: -Math.max(0, s) * 0.2,
    armL: [s * 0.45 * amp, 0, 0.06], armR: [-s * 0.45 * amp, 0, -0.06], elbowL: -0.35 - Math.max(0, s) * 0.3, elbowR: -0.35 - Math.max(0, -s) * 0.3,
  };
  return { ...P, ...extra };
}
export const POSE = {
  idle: (t = 0) => ({ spine: [0.02 + Math.sin(t * 1.6) * 0.01, 0, 0], head: [Math.sin(t * 0.9) * 0.02, Math.sin(t * 0.5) * 0.06, 0], armL: [0, 0, 0.05], armR: [0, 0, -0.05] }),
  hangLoose: (k = 1) => ({ shaka: false, armR: [-1.05 * k, 0.5 * k, -0.25 * k], elbowR: -1.25 * k, wristR: [0, 1.2 * k, 0], armL: [0.12 * k, 0, 0.12 * k], elbowL: -0.55 * k, head: [-0.06 * k, 0, -0.1 * k], spine: [-0.04 * k, 0, 0] }),
  pockets: (k = 1) => ({ armL: [0.12 * k, 0, 0.12 * k], armR: [0.12 * k, 0, -0.12 * k], elbowL: -0.55 * k, elbowR: -0.55 * k, wristL: [0, 0, -0.2 * k], wristR: [0, 0, 0.2 * k] }),
  phoneEar: (k = 1) => ({ armR: [-0.6 * k, 0.3 * k, -0.7 * k], elbowR: -2.3 * k, head: [0, 0, -0.15 * k] }),
  sitChair: { pelvisY: 0.5, legL: -1.45, legR: -1.45, kneeL: 1.45, kneeR: 1.45, spine: [-0.08, 0, 0], armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], elbowL: -0.6, elbowR: -0.6 },
  sitFloor: { pelvisY: 0.16, legL: [-1.45, 0, 0.5], legR: [-1.45, 0, -0.5], kneeL: 2.3, kneeR: 2.3, spine: [0.12, 0, 0], armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1], elbowL: -1.0, elbowR: -1.0 },
  sitBed: { pelvisY: 0.56, legL: -1.5, legR: -1.5, kneeL: 1.5, kneeR: 1.5, spine: [0.0, 0, 0] },
  lie: { armL: [0, 0, 0.12], armR: [0.4, 0, -0.5], elbowR: -1.5, head: [0, 0.4, 0] },
};
export const setPose = (p, P) => pose(p, P);

// ---------- carros dos anos 90 ----------
function carSideTex(body, glassCol = '#2a3a4e') { return ptex(64, 16, (g) => { g.fillStyle = body; g.fillRect(0, 0, 64, 16); g.fillStyle = glassCol; g.fillRect(4, 2, 26, 12); g.fillRect(33, 2, 25, 12); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(6, 3, 10, 3); g.fillRect(35, 3, 10, 3); }); }
export function car(o = {}) {
  const { color = '#2a8a8a', len = 4.3, w = 1.7, kind = 'sedan', two = null } = o;
  const G = new THREE.Group(), body = lam(color), chrome = shiny('#d8dce0'), dark = lam('#141418');
  if (kind === 'van') {
    const top = lam(two || '#f2efe6'); G.add(bx(len, 0.85, w, body, 0, 0.78, 0)); G.add(bx(len - 0.05, 0.75, w - 0.02, top, -0.02, 1.58, 0));
    const st = carSideTex(two || '#f2efe6'); const sm = tmat(st);
    const side = mesh(new THREE.PlaneGeometry(len - 0.4, 0.55), sm, 0, 1.6, w / 2 + 0.006); const side2 = side.clone(); side2.position.z = -w / 2 - 0.006; side2.rotation.y = Math.PI; G.add(side, side2);
    G.add(bx(0.03, 0.55, w - 0.3, lam('#2a3a4e'), len / 2 + 0.005, 1.6, 0));
    G.add(mesh(new THREE.CircleGeometry(0.28, 12), lam('#e8e0d0'), len / 2 + 0.01, 1.05, 0).rotateY(Math.PI / 2));
  } else {
    G.add(bx(len, 0.55, w, body, 0, 0.62, 0));
    const cab = mesh(taper(new THREE.BoxGeometry(2.1, 0.55, w - 0.12), 1, 1, 10), [tmat(carSideTex(color)), tmat(carSideTex(color)), body, body, lam('#2a3a4e'), lam('#2a3a4e')], -0.25, 1.17, 0);
    const p = cab.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.78 - 0.05); p.needsUpdate = true; cab.geometry.computeVertexNormals();
    // a caixa do carro mapeia faces [+x,-x,+y,-y,+z,-z]: laterais do carro são +z/-z
    cab.material = [lam('#2a3a4e'), lam('#2a3a4e'), body, body, tmat(carSideTex(color)), tmat(carSideTex(color))];
    G.add(cab);
  }
  const yb = kind === 'van' ? 0.42 : 0.4;
  G.add(bx(0.12, 0.16, w + 0.04, chrome, len / 2 + 0.02, yb, 0), bx(0.12, 0.16, w + 0.04, chrome, -len / 2 - 0.02, yb, 0));
  for (const s of [1, -1]) {
    G.add(bx(0.05, 0.14, 0.32, glowMat('#fff2c8', 1.4), len / 2 + 0.01, kind === 'van' ? 0.85 : 0.68, s * (w / 2 - 0.25)));
    G.add(bx(0.05, 0.14, 0.3, glowMat('#ff2a1a', 1.1), -len / 2 - 0.01, kind === 'van' ? 0.85 : 0.68, s * (w / 2 - 0.25)));
    for (const xx of [len / 2 - 0.85, -len / 2 + 0.8]) {
      const wh = cy(0.33, 0.33, 0.24, dark, xx, 0.33, s * (w / 2 - 0.08), 10); wh.rotation.x = Math.PI / 2; G.add(wh);
      const hub = cy(0.2, 0.2, 0.02, chrome, xx, 0.33, s * (w / 2 + 0.05), 10); hub.rotation.x = Math.PI / 2; G.add(hub);
    }
  }
  G.add(bx(len * 0.95, 0.04, 0.02, chrome, 0, 0.6, w / 2 + 0.005), bx(len * 0.95, 0.04, 0.02, chrome, 0, 0.6, -w / 2 - 0.005));
  return G;
}
export const CAR_COLORS = ['#1f8a8a', '#8a1f2e', '#e8e2d0', '#d8a020', '#2a3a8a', '#5a8a3a', '#c85a1a'];

// ---------- cidade ----------
export function asphalt(w, d, o = {}) {
  const t = ptex(128, 128, (g, W, H) => { speckle(g, W, H, '#4a464c', 0.12, 1.2, 5); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 60, W, 8); }, { repeat: [w / 8, d / 8] });
  const m = mesh(new THREE.PlaneGeometry(w, d), tmat(t), 0, 0, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false;
  const G = group(m);
  if (o.line !== false) for (let x = -w / 2; x < w / 2; x += 4) { const l = mesh(new THREE.PlaneGeometry(2, 0.14), lam('#e8c23a'), x, 0.01, 0); l.rotation.x = -Math.PI / 2; l.castShadow = false; G.add(l); }
  return G;
}
export function sidewalk(w, d, x = 0, z = 0) { const t = ptex(64, 64, (g, W, H) => { speckle(g, W, H, '#b4aca0', 0.06, 1, 7); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, 2); g.fillRect(0, 0, 2, H); }, { repeat: [w / 1.5, d / 1.5] }); const s = mesh(new THREE.BoxGeometry(w, 0.16, d), [lam('#8a847a'), lam('#8a847a'), tmat(t), lam('#8a847a'), lam('#9a9488'), lam('#9a9488')], x, 0.08, z); return s; }
function houseTex(o) { const { wall = '#e8b48a', w = 6, h = 3, door = true, seed = 1, gate = false, graffiti = false } = o; const r = rng(seed); const px = 24; return ptex(Math.round(w * px), Math.round(h * px), (g, W, H) => {
  speckle(g, W, H, wall, 0.07, 0.6, seed); g.fillStyle = shade(wall, -0.25); g.fillRect(0, H - 8, W, 8);
  const win = (x, y, ww, hh) => { g.fillStyle = shade(wall, -0.35); g.fillRect(x - 2, y - 2, ww + 4, hh + 4); g.fillStyle = '#2a3446'; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,220,160,.22)'; g.fillRect(x, y, ww, hh / 3); g.fillStyle = '#2a2a2a'; for (let k = x + 5; k < x + ww; k += 7) g.fillRect(k, y, 2, hh); };
  const nW = Math.max(1, Math.floor(w / 2.4));
  for (let i = 0; i < nW; i++) { const x = (W / (nW + 1)) * (i + 1) - 18; if (door && i === 0) { g.fillStyle = shade(wall, -0.45); g.fillRect(x - 4, H * 0.32 - 2, 34, H * 0.68 - 6); g.fillStyle = r() < 0.5 ? '#6a3a20' : '#2a5a6a'; g.fillRect(x - 2, H * 0.32, 30, H * 0.68 - 8); g.fillStyle = '#d8b04a'; g.fillRect(x + 22, H * 0.62, 3, 3); } else win(x, H * 0.3, 36, 30); }
  if (gate) { g.fillStyle = '#3a3a3a'; g.fillRect(W - 80, H * 0.3, 70, H * 0.7 - 8); g.fillStyle = '#6a6a6a'; for (let k = W - 78; k < W - 12; k += 5) g.fillRect(k, H * 0.3, 2, H * 0.7 - 8); }
  if (graffiti) { const cols = ['#ff3fa4', '#2ec4b6', '#ffd23a', '#7a3cff']; for (let k = 0; k < 4; k++) { g.strokeStyle = cols[k]; g.lineWidth = 4; g.beginPath(); let xx = 20 + k * 30; g.moveTo(xx, H - 20); for (let s = 0; s < 6; s++) g.lineTo(xx += 8, H - 20 - r() * 26); g.stroke(); } }
}); }
// casa térrea de bairro com laje, platibanda e caixa d'água
export function house(o = {}) {
  const { w = 6, d = 6, h = 3.2, wall = '#e8b48a', seed = 1, tank = true, x = 0, z = 0, ry = 0, door = true, gate = false, graffiti = false, floors = 1 } = o;
  const H = h * floors, ft = houseTex({ wall, w, h: H, door, seed, gate, graffiti }), side = tmat(houseTex({ wall, w: d, h: H, door: false, seed: seed + 5 })), wm = lam(wall);
  const G = new THREE.Group(); G.add(bx(w, H, d, [side, side, lam(shade(wall, -0.3)), wm, tmat(ft), wm], 0, H / 2, 0));
  G.add(bx(w + 0.15, 0.3, 0.15, lam(shade(wall, -0.1)), 0, H + 0.15, d / 2), bx(w + 0.15, 0.3, 0.15, lam(shade(wall, -0.1)), 0, H + 0.15, -d / 2), bx(0.15, 0.3, d, lam(shade(wall, -0.1)), w / 2, H + 0.15, 0), bx(0.15, 0.3, d, lam(shade(wall, -0.1)), -w / 2, H + 0.15, 0));
  if (tank) { G.add(cy(0.55, 0.45, 0.8, lam('#2a6ab8'), w * 0.25, H + 0.4, -d * 0.2, 10)); G.add(cy(0.58, 0.58, 0.08, lam('#3a7ac8'), w * 0.25, H + 0.84, -d * 0.2, 10)); }
  G.position.set(x, 0, z); G.rotation.y = ry; return G;
}
export const WALLS = ['#e8b48a', '#f2d27a', '#a8d0c0', '#f0a08a', '#d8c8e8', '#f4e6c8', '#8ac0e0', '#e88a6a'];
// muro pichado com "VASCO" e a cruz
export function graffitiWall(w = 6, h = 2.2) {
  const t = ptex(Math.round(w * 32), Math.round(h * 32), (g, W, H) => {
    speckle(g, W, H, '#d8d0c0', 0.08, 0.6, 9); g.fillStyle = '#8a8478'; g.fillRect(0, H - 6, W, 6);
    const r = rng(4); const cols = ['#ff3fa4', '#2ec4b6', '#ffd23a', '#7a3cff', '#ff7a1a']; for (let k = 0; k < 9; k++) { g.strokeStyle = cols[k % 5]; g.lineWidth = 3; g.beginPath(); let xx = r() * W, yy = 10 + r() * (H - 20); g.moveTo(xx, yy); for (let s = 0; s < 5; s++) g.lineTo(xx += 6 + r() * 8, yy + (r() - 0.5) * 20); g.stroke(); }
    const bx0 = W * 0.28, by0 = H * 0.2, bw = W * 0.44, bh = H * 0.56; g.fillStyle = '#111'; g.fillRect(bx0, by0, bw, bh);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(bx0, by0); g.lineTo(bx0 + bw * 0.18, by0); g.lineTo(bx0 + bw, by0 + bh * 0.82); g.lineTo(bx0 + bw, by0 + bh); g.closePath(); g.fill();
    g.font = `900 ${Math.round(bh * 0.42)}px "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#111'; g.strokeText('VASCO', bx0 + bw / 2, by0 + bh / 2); g.fillStyle = '#fff'; g.fillText('VASCO', bx0 + bw / 2, by0 + bh / 2);
    const cx = bx0 + bw * 0.12, cy0 = by0 + bh * 0.25; g.fillStyle = '#d0141e'; for (const k of [0, 1, 2, 3]) { g.save(); g.translate(cx, cy0); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(-2, 0); g.lineTo(-8, -11); g.lineTo(8, -11); g.lineTo(2, 0); g.fill(); g.restore(); }
  });
  return bx(w, h, 0.25, [lam('#c8c0b0'), lam('#c8c0b0'), lam('#b8b0a0'), lam('#b8b0a0'), tmat(t), lam('#c8c0b0')], 0, h / 2, 0);
}
export function palm(h = 6, seed = 1) {
  const r = rng(seed), G = new THREE.Group(), trunk = lam('#8a6a48'); let x = 0, y = 0; const lean = (r() - 0.5) * 0.5;
  for (let i = 0; i < 7; i++) { const sh = h / 7; const seg = cy(0.17 - i * 0.012, 0.2 - i * 0.012, sh, i % 2 ? trunk : lam('#7a5c3e'), x, y + sh / 2, 0, 6); seg.rotation.z = -lean * 0.3; G.add(seg); x += lean * sh * 0.25; y += sh; }
  const leafM = lam('#3e8a3a', { side: THREE.DoubleSide }), leafM2 = lam('#2e6e30', { side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const geo = new THREE.PlaneGeometry(2.6, 0.55, 6, 1); const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = (p.getX(k) + 1.3) / 2.6; p.setY(k, p.getY(k) * (1 - u * 0.85)); p.setZ(k, -u * u * 1.2); } geo.translate(1.3, 0, 0); geo.rotateX(Math.PI / 2); geo.computeVertexNormals();
    const leaf = mesh(geo, i % 2 ? leafM : leafM2, x, y, 0); leaf.rotation.y = (i / 9) * Math.PI * 2 + r() * 0.3; leaf.rotation.z = 0.25 + r() * 0.2; leaf.castShadow = true; G.add(leaf);
  }
  G.add(mesh(new THREE.IcosahedronGeometry(0.25, 0), lam('#5a4a2a'), x, y - 0.1, 0));
  return G;
}
export function pole(h = 7) { const G = group(cy(0.1, 0.13, h, lam('#9a958a'), 0, h / 2, 0, 6), bx(1.6, 0.1, 0.1, lam('#6a5a4a'), 0, h - 0.4, 0)); G.top = [[-0.7, h - 0.35], [0, h - 0.35], [0.7, h - 0.35]]; return G; }
export function wires(points, color = '#151515') { const G = new THREE.Group(); const m = new THREE.LineBasicMaterial({ color: C(color) }); m.userData.outlineParameters = NOLINE; for (let i = 0; i < points.length - 1; i++) { const a = points[i], b = points[i + 1], pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 0.6, lerp(a[2], b[2], u))); } G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); } return G; }
// rua inteira ao longo do eixo x: asfalto, calçadas, casas dos dois lados, palmeiras, postes, fios
export function street(o = {}) {
  const { len = 120, seed = 3, x0 = -60, far = true, near = false, wall = true } = o; const r = rng(seed); const G = new THREE.Group();
  G.add(asphalt(len, 9)); G.add(sidewalk(len, 3, 0, -6), sidewalk(len, 3, 0, 6));
  const ground = mesh(new THREE.PlaneGeometry(400, 400), lam('#7a6a50'), 0, -0.02, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; G.add(ground);
  const poles = [];
  for (const side of [-1, 1]) { if (side > 0 && !near) continue; if (side < 0 && !far) continue; let x = x0; let i = 0;
    while (x < x0 + len) { const w = 5 + r() * 4, d = 6 + r() * 3, fl = r() < 0.25 ? 2 : 1; const hh = house({ w, d, h: 3 + r() * 0.6, floors: fl, wall: WALLS[(i + seed) % WALLS.length], seed: i + seed * 7, x: x + w / 2, z: side * (7.6 + d / 2), ry: side > 0 ? Math.PI : 0, gate: r() < 0.4, graffiti: r() < 0.3, tank: r() < 0.7 }); G.add(hh); x += w + 0.3 + (r() < 0.2 ? 2.5 : 0); i++; }
  }
  for (let x = x0 + 4; x < x0 + len; x += 14) { const pl = palm(5.5 + r() * 2.5, Math.round(x)); pl.position.set(x + r() * 2, 0.16, -5.6); G.add(pl); if (near) { const p2 = palm(5.5 + r() * 2, Math.round(x) + 3); p2.position.set(x + 7, 0.16, 5.6); G.add(p2); } }
  for (let x = x0 + 10; x < x0 + len; x += 18) { const p = pole(7.5); p.position.set(x, 0.16, -4.9); G.add(p); poles.push(x); }
  for (const k of [-0.7, 0, 0.7]) G.add(wires(poles.map(x => [x + k, 7.3, -4.9])));
  return G;
}
// morro ao fundo com casinhas coloridas e a estátua no alto
export function morro(o = {}) {
  const { x = 0, z = -120, s = 1, seed = 5, statue = false } = o; const G = new THREE.Group(); const r = rng(seed);
  const hill = mesh(new THREE.ConeGeometry(70 * s, 38 * s, 9, 3), lam('#4a6a3a'), 0, 19 * s, 0); hill.scale.z = 0.5; hill.castShadow = false; G.add(hill);
  const p = hill.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 18 * s) { p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.15)); } p.needsUpdate = true; hill.geometry.computeVertexNormals();
  const geo = new THREE.BoxGeometry(1, 1, 1); const inst = new THREE.InstancedMesh(geo, lam('#ffffff'), 360); const m4 = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
  for (let i = 0; i < 2000 && n < 360; i++) { const u = r() * 2 - 1, v = r(); const yy = v * 26 * s; const halfW = (1 - yy / (38 * s)) * 70 * s * 0.9; const xx = u * halfW; const zz = (1 - yy / (38 * s)) * 35 * s * 0.95 + 0.5; if (Math.abs(xx) > halfW) continue;
    const ww = (1.6 + r() * 1.4) * s; m4.compose(new THREE.Vector3(xx, yy + ww * 0.4, zz), new THREE.Quaternion(), new THREE.Vector3(ww, ww * (0.8 + r() * 0.5), ww)); inst.setMatrixAt(n, m4); inst.setColorAt(n, col.set(['#d88a5a', '#e8c89a', '#c85a3a', '#a8a090', '#e8e0d0', '#8ab0c8', '#f0b070'][Math.floor(r() * 7)])); n++; }
  inst.count = n; G.add(inst);
  if (statue) { const sm = lam('#d8d0c0'); const st = group(cy(0.6 * s, 0.8 * s, 1.6 * s, sm, 0, 0.8 * s, 0, 6), bx(0.9 * s, 4.2 * s, 0.7 * s, sm, 0, 3.6 * s, 0), bx(5 * s, 0.6 * s, 0.5 * s, sm, 0, 5 * s, 0), mesh(new THREE.IcosahedronGeometry(0.45 * s, 0), sm, 0, 6 * s, 0)); st.position.set(0, 38 * s - 1, 0); G.add(st); }
  G.position.set(x, 0, z); return G;
}
export function sunDisc(x, y, z, r = 6, col = '#ffd890') { return mesh(new THREE.CircleGeometry(r, 24), basicNL({ color: C(col).multiplyScalar(1.6), fog: false }), x, y, z); }
// palco externo padrão: fim de tarde dourado
export function cityStage(o = {}) {
  const st = T.stage({ mood: 'golden', fov: o.fov || 42, sky: o.sky || ['#5aa6dc', '#8cc4e6', '#cfe2e6', '#f4e0b4'], fog: o.fog || [26, 150], fogColor: o.fogColor || '#dcd6bc', keyColor: '#ffc88a', keyIntensity: o.key ?? 2.8, keyPos: o.keyPos || [34, 22, 14], ambient: o.ambient ?? 1.25, ambientSky: '#ffe0c8', shadowSize: o.shadowSize || 26, bloom: o.bloom ?? 0.45, bloomThreshold: 0.82 });
  st.sun.target.position.set(o.target?.[0] || 0, 0, o.target?.[2] || 0);
  if (o.ink !== false) ink(st, o.inkW);
  return st;
}

// ---------- interiores ----------
function wallpaperTex(base, stripe, seed) { return ptex(64, 64, (g, W, H) => { speckle(g, W, H, base, 0.04, 0.3, seed); g.fillStyle = stripe; for (let x = 0; x < W; x += 16) g.fillRect(x, 0, 3, H); }, { repeat: [4, 2] }); }
function panelTex(seed) { return ptex(64, 64, (g, W, H) => { speckle(g, W, H, '#8a5a34', 0.1, 0.8, seed); g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < W; x += 8) g.fillRect(x, 0, 1, H); }, { repeat: [6, 1.5] }); }
export function room(o = {}) {
  const { w = 6, d = 5, h = 2.8, wall = null, floor = '#7a5a3a', tiles = false, modern = false, panel = false, seed = 1 } = o; const G = new THREE.Group();
  const ft = tiles ? ptex(64, 64, (g, W, H) => { g.fillStyle = '#c8b8a0'; g.fillRect(0, 0, W, H); g.fillStyle = '#a89880'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); }, { repeat: [w / 1.2, d / 1.2] }) : ptex(64, 64, (g, W, H) => { speckle(g, W, H, floor, 0.1, 0.8, seed); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 1); }, { repeat: [w / 2, d / 2] });
  const f = mesh(new THREE.PlaneGeometry(w, d), tmat(ft), 0, 0, 0); f.rotation.x = -Math.PI / 2; G.add(f);
  const wm = modern ? lam(wall || '#5a5e6a') : tmat(wallpaperTex(wall || '#e8c8a0', shade(wall || '#e8c8a0', -0.08), seed));
  const back = mesh(new THREE.PlaneGeometry(w, h), wm, 0, h / 2, -d / 2); G.add(back);
  const L = mesh(new THREE.PlaneGeometry(d, h), wm, -w / 2, h / 2, 0); L.rotation.y = Math.PI / 2; G.add(L);
  const R = mesh(new THREE.PlaneGeometry(d, h), wm, w / 2, h / 2, 0); R.rotation.y = -Math.PI / 2; G.add(R);
  if (panel) { const pm = tmat(panelTex(seed)); const pb = mesh(new THREE.PlaneGeometry(w, 1.0), pm, 0, 0.5, -d / 2 + 0.01); G.add(pb); const pl = mesh(new THREE.PlaneGeometry(d, 1.0), pm, -w / 2 + 0.01, 0.5, 0); pl.rotation.y = Math.PI / 2; G.add(pl); const pr = pl.clone(); pr.position.x = w / 2 - 0.01; pr.rotation.y = -Math.PI / 2; G.add(pr); }
  const ceil = mesh(new THREE.PlaneGeometry(w, d), lam(modern ? '#3a3e48' : '#e8dcc8'), 0, h, 0); ceil.rotation.x = Math.PI / 2; G.add(ceil);
  G.add(bx(w, 0.1, 0.03, lam(modern ? '#2a2c34' : '#5a3a22'), 0, 0.05, -d / 2 + 0.015));
  return G;
}
export function bed(o = {}) {
  const { blanket = '#3a6ab8', pattern = 'stripes', modern = false } = o; const G = new THREE.Group();
  G.add(bx(1.5, 0.35, 2.1, lam(modern ? '#2a2c32' : '#6a4228'), 0, 0.18, 0));
  if (!modern) G.add(bx(1.55, 0.9, 0.08, lam('#5a3620'), 0, 0.45, -1.06));
  else G.add(bx(1.6, 1.0, 0.12, lam('#3a3e48'), 0, 0.5, -1.08));
  G.add(bx(1.45, 0.2, 2.0, lam('#f0ece4'), 0, 0.45, 0));
  const bt = ptex(32, 32, (g, W, H) => { g.fillStyle = blanket; g.fillRect(0, 0, W, H); g.fillStyle = shade(blanket, pattern === 'modern' ? -0.1 : 0.35); if (pattern === 'stripes') for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 3); if (pattern === 'squares') for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 * 8; x < W; x += 16) g.fillRect(x, y, 8, 8); });
  G.add(bx(1.5, 0.1, 1.45, tmat(bt), 0, 0.58, 0.3));
  G.add(bx(0.6, 0.14, 0.35, lam('#f6f2ea'), -0.32, 0.62, -0.75), bx(0.6, 0.14, 0.35, lam('#f6f2ea'), 0.32, 0.62, -0.75));
  return G;
}
export function nightstand(modern = false) { const m = lam(modern ? '#e8e8ea' : '#7a4a2a'); return group(bx(0.5, 0.55, 0.42, m, 0, 0.275, 0), bx(0.42, 0.02, 0.02, lam('#2a1a10'), 0, 0.36, 0.215)); }
export function smartphone() { const scr = ptex(18, 36, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#3a6aff'); gr.addColorStop(1, '#b04aff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) g.fillRect(2 + i * 4, 8 + j * 5, 3, 3); g.fillRect(4, 3, 10, 2); }, { smooth: true }); const G = group(bx(0.08, 0.008, 0.16, lam('#111'), 0, 0.004, 0)); const s = mesh(new THREE.PlaneGeometry(0.072, 0.15), basicNL({ map: scr, color: C('#ffffff').multiplyScalar(1.5) }), 0, 0.0095, 0); s.rotation.x = -Math.PI / 2; G.add(s); return G; }
export function flatTV(w = 1.5) { const G = group(bx(w, w * 0.57, 0.05, lam('#0c0c10'), 0, 0, 0)); G.add(mesh(new THREE.PlaneGeometry(w * 0.96, w * 0.54), shiny('#0a0e18', { roughness: 0.15 }), 0, 0, 0.027)); return G; }
export function ledStrip(len, col = '#a04aff') { const m = bx(len, 0.03, 0.03, glowMat(col, 2.2), 0, 0, 0); m.castShadow = false; return m; }
// TV de tubo: screenTex opcional (CanvasTexture dinâmica)
export function crtTV(o = {}) {
  const { w = 0.7, color = '#2a2a2e', screen = null, power = 1.2 } = o; const h = w * 0.78, G = new THREE.Group();
  G.add(bx(w, h, w * 0.75, lam(color), 0, h / 2, 0)); G.add(mesh(taper(new THREE.BoxGeometry(w * 0.7, h * 0.7, w * 0.45), 1, 1, 10), lam(shade(color, -0.1)), 0, h / 2, -w * 0.55));
  const sm = screen ? basicNL({ map: screen, color: C('#ffffff').multiplyScalar(power) }) : shiny('#1a2a2a', { roughness: 0.2 });
  const s = mesh(new THREE.PlaneGeometry(w * 0.72, h * 0.7), sm, -w * 0.06, h / 2 + 0.02, w * 0.376); s.castShadow = false; G.add(s);
  for (let i = 0; i < 3; i++) G.add(cy(0.022, 0.022, 0.02, lam('#888'), w * 0.38, h * 0.65 - i * 0.08, w * 0.38, 8).rotateX(Math.PI / 2));
  G.screen = s; return G;
}
export function crtMonitor(screen) {
  const beige = lam('#d8cfb4'), G = new THREE.Group();
  G.add(bx(0.42, 0.36, 0.4, beige, 0, 0.22, 0)); G.add(mesh(taper(new THREE.BoxGeometry(0.32, 0.28, 0.2), 1, 1, 10), beige, 0, 0.22, -0.28)); G.add(bx(0.24, 0.04, 0.22, beige, 0, 0.02, 0));
  const s = mesh(new THREE.PlaneGeometry(0.33, 0.26), basicNL({ map: screen, color: C('#ffffff').multiplyScalar(1.15) }), 0, 0.225, 0.202); s.castShadow = false; G.add(s);
  return G;
}
export function pcTower() { const beige = lam('#d8cfb4'); return group(bx(0.2, 0.42, 0.42, beige, 0, 0.21, 0), bx(0.14, 0.03, 0.01, lam('#3a3a3a'), 0, 0.33, 0.211), bx(0.14, 0.03, 0.01, lam('#3a3a3a'), 0, 0.28, 0.211), cy(0.012, 0.012, 0.01, glowMat('#3aff4a', 1.5), 0.06, 0.12, 0.212, 6).rotateX(Math.PI / 2)); }
export function keyboard() { return group(bx(0.46, 0.03, 0.16, lam('#d0c8ae'), 0, 0.015, 0), bx(0.42, 0.012, 0.12, tmat(ptex(42, 12, (g) => { g.fillStyle = '#b8b098'; g.fillRect(0, 0, 42, 12); g.fillStyle = '#e8e0c8'; for (let y = 0; y < 12; y += 3) for (let x = 0; x < 42; x += 3) g.fillRect(x, y, 2, 2); })), 0, 0.034, 0)); }
export function desk(w = 1.4) { const m = lam('#9a6a3e'); return group(bx(w, 0.05, 0.7, m, 0, 0.74, 0), bx(0.05, 0.74, 0.65, m, -w / 2 + 0.03, 0.37, 0), bx(0.05, 0.74, 0.65, m, w / 2 - 0.03, 0.37, 0), bx(w - 0.1, 0.5, 0.02, m, 0, 0.45, -0.32)); }
export function clockRadio() { const t = ptex(32, 12, (g) => { g.fillStyle = '#0a0606'; g.fillRect(0, 0, 32, 12); g.fillStyle = '#ff2a1a'; const D = { 0: [1, 1, 1, 0, 1, 1, 1], 7: [1, 0, 1, 0, 0, 1, 0] }; const seg = (x, d) => { const s = D[d]; if (s[0]) g.fillRect(x + 1, 1, 4, 1); if (s[1]) g.fillRect(x, 2, 1, 4); if (s[2]) g.fillRect(x + 5, 2, 1, 4); if (s[3]) g.fillRect(x + 1, 6, 4, 1); if (s[4]) g.fillRect(x, 7, 1, 3); if (s[5]) g.fillRect(x + 5, 7, 1, 3); if (s[6]) g.fillRect(x + 1, 10, 4, 1); }; seg(2, 0); seg(9, 7); g.fillRect(16, 4, 1, 1); g.fillRect(16, 8, 1, 1); seg(19, 0); seg(26, 0); });
  const G = group(bx(0.26, 0.1, 0.12, lam('#3a3a3e'), 0, 0.05, 0)); const s = mesh(new THREE.PlaneGeometry(0.17, 0.06), basicNL({ map: t, color: C('#ffffff').multiplyScalar(1.6) }), -0.03, 0.055, 0.061); G.add(s); return G; }
export function cassette(o = {}) { const { label = '#ff8a3a' } = o; const t = ptex(40, 26, (g) => { g.fillStyle = '#1a1a1e'; g.fillRect(0, 0, 40, 26); g.fillStyle = label; g.fillRect(3, 3, 34, 12); g.fillStyle = '#fff3e0'; g.fillRect(3, 6, 34, 4); g.fillStyle = '#2a2a2e'; g.fillRect(9, 15, 22, 7); g.fillStyle = '#f0f0f0'; g.beginPath(); g.arc(14, 18.5, 2.5, 0, 7); g.arc(26, 18.5, 2.5, 0, 7); g.fill(); g.fillStyle = '#5a3a2a'; g.fillRect(16, 17, 8, 3); });
  return bx(0.1, 0.012, 0.064, [lam('#222'), lam('#222'), tmat(t), lam('#222'), lam('#222'), lam('#222')], 0, 0.006, 0); }
export function boombox() {
  const G = new THREE.Group(), body = lam('#2a2a30'), chrome = shiny('#b8bcc4');
  G.add(bx(0.7, 0.32, 0.18, body, 0, 0.16, 0)); G.add(bx(0.5, 0.03, 0.03, chrome, 0, 0.36, -0.03), bx(0.03, 0.06, 0.03, chrome, -0.24, 0.33, -0.03), bx(0.03, 0.06, 0.03, chrome, 0.24, 0.33, -0.03));
  for (const s of [-1, 1]) { const sp = cy(0.1, 0.1, 0.02, lam('#141416'), s * 0.22, 0.15, 0.09, 14); sp.rotation.x = Math.PI / 2; G.add(sp); const c2 = cy(0.04, 0.04, 0.025, chrome, s * 0.22, 0.15, 0.092, 10); c2.rotation.x = Math.PI / 2; G.add(c2); }
  G.add(bx(0.2, 0.12, 0.01, lam('#0e0e10'), 0, 0.14, 0.091)); G.add(bx(0.2, 0.025, 0.01, glowMat('#3affd0', 1.3), 0, 0.27, 0.091));
  G.deck = [0, 0.14, 0.095]; return G;
}
export function cdDisc(r = 0.06) { const t = ptex(64, 64, (g, W, H) => { const gr = g.createConicGradient ? g.createConicGradient(0, 32, 32) : null; if (gr) { ['#e8e8f0', '#9af0ff', '#ff9af0', '#fff09a', '#9affb0', '#e8e8f0'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; } else g.fillStyle = '#ddd'; g.beginPath(); g.arc(32, 32, 32, 0, 7); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(32, 32, 5, 0, 7); g.fill(); }, { smooth: true });
  const m = mesh(new THREE.CircleGeometry(r, 32), lam('#ffffff', { map: t, transparent: true, side: THREE.DoubleSide }), 0, 0, 0); m.rotation.x = -Math.PI / 2; return m; }
export function cdPlayer() { const G = group(cy(0.075, 0.075, 0.03, lam('#b8bcc4'), 0, 0.015, 0, 20), cy(0.068, 0.068, 0.005, lam('#5a5e66'), 0, 0.032, 0, 20)); return G; }
export function walkmanPhones() { const m = lam('#e8b81a'), G = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.15, 0.012, 4, 12, Math.PI), lam('#c0c0c0'), 0, 0, 0); G.add(band); for (const s of [-1, 1]) { const p = cy(0.045, 0.045, 0.03, m, s * 0.15, -0.01, 0, 10); p.rotation.z = Math.PI / 2; G.add(p); } return G; }
// orelhão (cúpula laranja)
export function orelhao() {
  const G = new THREE.Group(); G.add(cy(0.06, 0.07, 2.0, lam('#7a7a7a'), 0, 1.0, -0.15, 6));
  const shell = mesh(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), lam('#f07a1a', { side: THREE.DoubleSide }), 0, 1.65, 0.05); shell.scale.set(1, 1.25, 0.9); G.add(shell);
  const cut = mesh(new THREE.SphereGeometry(0.71, 12, 8, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.2, Math.PI * 0.6), lam('#f07a1a', { side: THREE.DoubleSide }), 0, 1.65, 0.05);
  shell.geometry = new THREE.SphereGeometry(0.7, 12, 8, Math.PI * 0.32, Math.PI * 1.36, 0, Math.PI * 0.62); shell.geometry.rotateY(Math.PI * 0.5);
  const phone = group(bx(0.24, 0.36, 0.1, lam('#c8c8c4'), 0, 0, 0), bx(0.18, 0.14, 0.01, lam('#3a3a3a'), 0, -0.05, 0.051), bx(0.06, 0.2, 0.06, lam('#2a2a2a'), -0.15, 0.02, 0.03)); phone.position.set(0, 1.35, -0.48); G.add(phone);
  G.handset = [-0.15, 1.37, -0.45]; return G;
}
export function chair(color = '#f2f2ee') { const m = lam(color); return group(bx(0.48, 0.05, 0.46, m, 0, 0.44, 0), bx(0.48, 0.5, 0.05, m, 0, 0.72, -0.22), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cy(0.02, 0.025, 0.44, m, a * 0.21, 0.22, b * 0.2, 5))); }
export function poster(w, h, cols, seed = 1) { const r = rng(seed); const t = ptex(24, 32, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = cols[2] || '#fff'; g.beginPath(); g.arc(12, 13, 6 + r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(3, 24, 18, 3); }); return mesh(new THREE.PlaneGeometry(w, h), tmat(t), 0, 0, 0); }
// prateleira de fitas VHS (capas coloridas)
export function vhsShelf(w = 3, seed = 1) {
  const r = rng(seed), G = new THREE.Group(), wood = lam('#6a4a2e'); G.add(bx(w, 2.1, 0.06, wood, 0, 1.05, -0.2));
  const covers = ['#e83030', '#2a5ae8', '#f0c020', '#1a1a1a', '#30a050', '#e870a0', '#ff7a1a', '#7a3cff', '#e8e8e8'];
  for (let row = 0; row < 5; row++) { const y = 0.12 + row * 0.42; G.add(bx(w, 0.03, 0.3, wood, 0, y, -0.06));
    let x = -w / 2 + 0.06; while (x < w / 2 - 0.12) { const c = covers[Math.floor(r() * covers.length)]; const t = ptex(8, 14, (g) => { g.fillStyle = c; g.fillRect(0, 0, 8, 14); g.fillStyle = shade(c, r() < 0.5 ? 0.45 : -0.45); g.fillRect(0, 3 + Math.floor(r() * 4), 8, 2); g.fillRect(1, 9, 6, 1); g.fillStyle = '#fff'; g.fillRect(1, 11, 4, 1); });
      const box = bx(0.1, 0.19, 0.03, [lam(c), lam(c), lam(c), lam(c), tmat(t), lam(c)], x + 0.05, y + 0.11, 0.02 + r() * 0.01); box.rotation.z = (r() - 0.5) * 0.04; G.add(box); x += 0.112; } }
  G.add(bx(0.05, 2.1, 0.34, wood, -w / 2, 1.05, -0.06), bx(0.05, 2.1, 0.34, wood, w / 2, 1.05, -0.06));
  return G;
}
export function vhsTape(c = '#e83030') { const t = ptex(10, 18, (g) => { g.fillStyle = c; g.fillRect(0, 0, 10, 18); g.fillStyle = '#fff'; g.fillRect(1, 2, 8, 3); g.fillStyle = shade(c, -0.4); g.fillRect(0, 8, 10, 4); }); return bx(0.1, 0.19, 0.03, [lam(c), lam(c), lam(c), lam(c), tmat(t), tmat(t)], 0, 0, 0); }
export function sofa(color = '#8a3a2a') { const m = lam(color); return group(bx(2.0, 0.42, 0.85, m, 0, 0.21, 0), bx(2.0, 0.55, 0.22, m, 0, 0.6, -0.33), bx(0.22, 0.6, 0.85, m, -1.0, 0.3, 0), bx(0.22, 0.6, 0.85, m, 1.0, 0.3, 0)); }
export function consoleBox() { const G = group(bx(0.32, 0.07, 0.24, lam('#5a5a60'), 0, 0.035, 0), bx(0.12, 0.02, 0.1, lam('#3a3a40'), 0.05, 0.08, 0), cy(0.012, 0.012, 0.01, glowMat('#ff2a2a', 1.4), -0.12, 0.05, 0.121, 6).rotateX(Math.PI / 2)); return G; }
export function gamepad() { return group(bx(0.16, 0.03, 0.07, lam('#4a4a50'), 0, 0, 0), bx(0.03, 0.015, 0.01, lam('#2a2a2a'), -0.04, 0.02, 0), bx(0.01, 0.015, 0.03, lam('#2a2a2a'), -0.04, 0.02, 0), cy(0.008, 0.008, 0.012, lam('#e83030'), 0.04, 0.02, 0, 6), cy(0.008, 0.008, 0.012, lam('#2a5ae8'), 0.06, 0.02, -0.01, 6)); }
export function brickPhone() { return group(bx(0.06, 0.2, 0.04, lam('#2a2a2a'), 0, 0.1, 0), bx(0.04, 0.03, 0.005, glowMat('#9af07a', 1.2), 0, 0.16, 0.021), cy(0.006, 0.006, 0.1, lam('#1a1a1a'), 0.018, 0.25, 0, 5), ...[0, 1, 2, 3].map(i => bx(0.04, 0.012, 0.004, lam('#5a5a5a'), 0, 0.12 - i * 0.022, 0.021))); }
export function earbuds() { const w = lam('#f4f4f6'); return group(bx(0.06, 0.045, 0.025, w, 0, 0.0225, 0), mesh(new THREE.IcosahedronGeometry(0.014, 1), w, -0.02, 0.07, 0), cy(0.004, 0.004, 0.03, w, -0.02, 0.05, 0, 5), mesh(new THREE.IcosahedronGeometry(0.014, 1), w, 0.02, 0.07, 0), cy(0.004, 0.004, 0.03, w, 0.02, 0.05, 0, 5)); }
export function globe(o = {}) { const { col = '#3a8ac8', land = '#6ab04a', wire = false } = o; const t = ptex(64, 32, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); const r = rng(8); g.fillStyle = land; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(r() * W, 6 + r() * (H - 12), 3 + r() * 7, 2 + r() * 5, 0, 0, 7); g.fill(); } if (wire) { g.strokeStyle = 'rgba(120,240,255,.9)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(r() * W, r() * H); g.lineTo(r() * W, r() * H); g.stroke(); } } });
  return mesh(new THREE.IcosahedronGeometry(0.2, 2), lam('#ffffff', { map: t, emissive: wire ? C('#0a3a4a') : C('#000') }), 0, 0, 0); }

// ---------- telas dinâmicas ----------
// tela de PC antigo: "discando", barra de progresso lenta, ampulheta
export function pcScreen() { return ptex(160, 120, () => {}); }
export function drawPcScreen(tex, p, blink = 0) {
  const g = tex.g, W = 160, H = 120; g.fillStyle = '#0a7a7a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c0c0c0'; g.fillRect(0, H - 10, W, 10); g.fillStyle = '#e0e0e0'; g.fillRect(2, H - 9, 22, 8);
  for (let i = 0; i < 3; i++) { g.fillStyle = '#e8e8e8'; g.fillRect(6, 6 + i * 20, 12, 10); g.fillStyle = '#2a5ae8'; g.fillRect(8, 8 + i * 20, 8, 4); }
  const bx0 = 30, by0 = 34, bw = 104, bh = 50; g.fillStyle = '#c0c0c0'; g.fillRect(bx0, by0, bw, bh); g.fillStyle = '#0a1a8a'; g.fillRect(bx0 + 2, by0 + 2, bw - 4, 8); g.fillStyle = '#fff'; g.fillRect(bx0 + 4, by0 + 4, 30, 3);
  g.fillStyle = '#2a2a2a'; g.fillRect(bx0 + 30, by0 + 16, 50, 2); g.fillRect(bx0 + 30, by0 + 21, 36, 2);
  // telefone + computador ligados por pontos piscando (conexão discada)
  g.fillStyle = '#5a5a5a'; g.fillRect(bx0 + 6, by0 + 14, 14, 12); g.fillStyle = '#2a8a2a'; g.fillRect(bx0 + 8, by0 + 16, 10, 7);
  g.fillStyle = '#ffd23a'; for (let k = 0; k < 4; k++) if (Math.floor(blink * 4) % 5 > k) g.fillRect(bx0 + 24 + k * 4, by0 + 30, 2, 2);
  g.fillStyle = '#fff'; g.fillRect(bx0 + 8, by0 + 36, bw - 16, 8); g.fillStyle = '#0a1a8a'; const n = Math.floor(clamp(p) * 14); for (let k = 0; k < n; k++) g.fillRect(bx0 + 9 + k * 6, by0 + 37, 5, 6);
  // ampulheta
  g.fillStyle = '#fff'; g.fillRect(118, 70, 8, 2); g.fillRect(118, 80, 8, 2); g.fillRect(120, 72, 4, 8); g.fillStyle = '#ffd23a'; g.fillRect(121, 74 + (blink * 3 % 4), 2, 2);
  tex.needsUpdate = true;
}
// tela da TV: joguinho de plataforma em pixels (original)
export function gameScreen() { return ptex(128, 96, () => {}); }
export function drawGameScreen(tex, t) {
  const g = tex.g, W = 128, H = 96; const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a4ae8'); sky.addColorStop(1, '#8ad0ff'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const off = (t * 30) % 32; g.fillStyle = '#ffffff'; for (let i = -1; i < 6; i++) { const x = i * 32 - (t * 8) % 32; g.fillRect(x, 14, 14, 5); g.fillRect(x + 3, 11, 8, 3); }
  g.fillStyle = '#3aa03a'; for (let i = -1; i < 8; i++) { const x = i * 24 - (t * 14) % 24; g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 12, 52); g.lineTo(x + 24, 70); g.fill(); }
  g.fillStyle = '#c86a2a'; g.fillRect(0, 78, W, 18); g.fillStyle = '#e8903a'; for (let i = -1; i < 10; i++) { g.fillRect(i * 16 - off % 16, 78, 15, 2); g.fillRect(i * 16 + 8 - off % 16, 86, 15, 2); }
  g.fillStyle = '#f0c020'; for (let i = 0; i < 4; i++) { const x = ((i * 40 - t * 30) % 160 + 160) % 160 - 16; g.fillRect(x, 54 - (i % 2) * 10, 5, 5); }
  const jy = Math.max(0, Math.sin(t * 3.2)) * 18; g.fillStyle = '#e83030'; g.fillRect(36, 64 - jy, 10, 8); g.fillStyle = '#f2c08a'; g.fillRect(37, 58 - jy, 8, 6); g.fillStyle = '#2a2ae8'; g.fillRect(36, 72 - jy, 10, 6);
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
  tex.needsUpdate = true;
}
// ícones genéricos de "apps" (sem marcas): balão de conversa, câmera, nota musical
export function appIcon(kind) {
  const sh = new THREE.Shape();
  if (kind === 'chat') { sh.absarc(0, 0, 0.3, 0, Math.PI * 2, false); const tail = new THREE.Shape(); tail.moveTo(-0.2, -0.15); tail.lineTo(-0.36, -0.36); tail.lineTo(-0.02, -0.26); tail.closePath(); return group(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), lam('#f4f4f4')), mesh(new THREE.ExtrudeGeometry(tail, { depth: 0.08, bevelEnabled: false }), lam('#f4f4f4'))); }
  if (kind === 'cam') { const r = 0.08, w = 0.6, h = 0.5; sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const hole = new THREE.Path(); hole.absarc(0, 0, 0.13, 0, Math.PI * 2, true); sh.holes.push(hole); return group(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), lam('#f4f4f4'))); }
  const n = group(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 12).rotateX(Math.PI / 2), lam('#f4f4f4'), -0.08, -0.22, 0.04), bx(0.05, 0.5, 0.08, lam('#f4f4f4'), 0.03, 0.03, 0.04), bx(0.2, 0.07, 0.08, lam('#f4f4f4'), 0.12, 0.25, 0.04)); return n;
}
