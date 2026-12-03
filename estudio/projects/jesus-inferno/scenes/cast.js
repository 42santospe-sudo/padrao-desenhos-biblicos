// cast.js — robed biblical silhouettes, Judas profile close-up, impact typography, props.
// Characters are silhouettes with rim light (no cartoon faces) for a cinematic, Doré-like look.
import { E, V, S, clamp, lerp, ease, prog, alpha, shade, mix, circle, glow, linGrad, radGrad, rng, noise } from '/engine/core.js';

// ---------- cast ----------
// Judas: dark umber robe + rust-ochre mantle with hood, short dark beard. Same in every shot.
export const JUDAS = { robe: '#0b0a0c', mantle: '#4a2416', hood: true, beard: true };
// Jesus: pale linen robe + deep blue mantle, long hair, no hood, soft inner light.
export const JESUS = { robe: '#cdbf9e', mantle: '#1e2a4a', hood: false, beard: true, hair: true, light: true };
export const DISCIPLE = (i) => ({ robe: '#0b0a0c', mantle: ['#2a2420', '#22262a', '#2c2218', '#1e1e24'][i % 4], hood: i % 3 === 0, beard: true, hair: i % 3 !== 0 });
export const PRIEST = { robe: '#0b0a0c', mantle: '#2a2418', hood: false, beard: true, mitre: true };

// ---------- poses (units: figure height ≈ 230 at s = 1, feet at y = 0, facing +x) ----------
// lean: forward bend (rad), drop: head lowered, hF/hB: near/far hand positions, k: height factor
export const RP = {
  stand:   { lean: 0.0, drop: 0, hF: [16, -104], hB: [-12, -104], k: 1 },
  bow:     { lean: 0.14, drop: 18, hF: [22, -112], hB: [10, -116], k: 0.98 },
  grief:   { lean: 0.2, drop: 26, hF: [30, -176], hB: [22, -180], k: 0.96 },       // hands to face
  reach:   { lean: 0.06, drop: 2, hF: [70, -140], hB: [-12, -104], k: 1 },        // hand out (receive)
  give:    { lean: 0.04, drop: 0, hF: [64, -132], hB: [-14, -106], k: 1 },
  throw:   { lean: -0.06, drop: -4, hF: [74, -170], hB: [-30, -120], k: 1 },
  bless:   { lean: 0.0, drop: 4, hF: [44, -150], hB: [-12, -104], k: 1 },
  sit:     { lean: 0.04, drop: 4, hF: [40, -84], hB: [30, -86], k: 0.62, sit: true },
  sitBow:  { lean: 0.16, drop: 16, hF: [36, -80], hB: [26, -82], k: 0.6, sit: true },
  kneel:   { lean: 0.22, drop: 22, hF: [34, -60], hB: [22, -64], k: 0.66 },
  pray:    { lean: 0.05, drop: 8, hF: [26, -150], hB: [24, -152], k: 0.66 },
  lookUp:  { lean: -0.08, drop: -10, hF: [18, -102], hB: [-14, -104], k: 1 },
};
export const rpMix = (a, b, k) => { const o = {}; for (const key in a) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : typeof a[key] === 'number' ? lerp(a[key], b[key], k) : (k < 0.5 ? a[key] : b[key]); return o; };
export function rpAt(t, keys, blend = 0.5) { let cur = RP[keys[0][1]]; for (let i = 1; i < keys.length; i++) { const [ti, n] = keys[i]; if (t < ti) break; const k = ease.inOut(clamp((t - ti) / blend)); cur = rpMix(cur, RP[n], k); } return cur; }

function robeShape(g, o, P, s) {
  // returns path drawing function in local units (facing +x)
  const H = 230 * P.k, lean = P.lean, walk = o.walk || 0;
  const hipY = -H * 0.45, shY = -H * 0.78, headR = 21;
  const lx = (y) => -y * Math.sin(lean) * 0.9;           // lean offset grows with height
  const sh = [lx(shY) + 2, shY], head = [lx(shY) + 8 + P.drop * 0.35, shY - headR - 6 + P.drop];
  const sway = Math.sin(walk) * 8;
  return { H, sh, head, headR, draw(gg) {
    gg.beginPath();
    // robe: from shoulders flaring to hem
    const hemW = P.sit ? 58 : 44 + Math.abs(sway) * 0.6;
    gg.moveTo(sh[0] - 22, sh[1] + 4);
    gg.quadraticCurveTo(sh[0] - 30, hipY, -hemW + sway, -2);
    gg.lineTo(hemW + sway * 0.6 + (P.sit ? 34 : 0), -2);
    gg.quadraticCurveTo(sh[0] + 30 + (P.sit ? 30 : 0), hipY, sh[0] + 22, sh[1] + 2);
    gg.quadraticCurveTo(sh[0], sh[1] - 8, sh[0] - 22, sh[1] + 4);
    gg.closePath(); gg.fill();
    // feet peeking under hem when walking
    if (o.walk !== undefined && !P.sit) { const f = Math.sin(walk); gg.beginPath(); gg.ellipse(18 + f * 22, -3, 16, 6, 0, 0, Math.PI * 2); gg.ellipse(-10 - f * 22, -3, 14, 5, 0, 0, Math.PI * 2); gg.fill(); }
  } };
}

// draw a robed figure: o = { x, y, s, facing, pose (RP object), who (cast), rim:{color, dir:[dx,dy], w}, dim, alpha, walk (phase), glowA }
export function robed(g, o) {
  const s = o.s ?? 1, f = o.facing ?? 1, P = o.pose || RP.stand, who = o.who || JUDAS;
  const ink = S().ink, rimC = o.rim?.color, dir = o.rim?.dir || [0, -1], rw = (o.rim?.w ?? 4.5) / s;
  const R = robeShape(g, o, P, s);
  const [hx, hy] = R.head, r = R.headR;
  const handF = [P.hF[0] + (P.lean * 40), P.hF[1] * P.k / (P.k < 0.9 ? P.k : 1)];
  const handB = [P.hB[0] + (P.lean * 30), P.hB[1] * P.k / (P.k < 0.9 ? P.k : 1)];
  const sil = (gg, col, mantleCol) => {
    gg.fillStyle = col; gg.strokeStyle = col;
    R.draw(gg);
    // far arm (sleeve)
    gg.lineCap = 'round'; gg.lineJoin = 'round';
    const arm = (h, w) => { const sx = R.sh[0] + (h === handB ? -8 : 10), sy = R.sh[1] + 10; const ex = (sx + h[0]) / 2 + 6, ey = (sy + h[1]) / 2 + 14; gg.lineWidth = w; gg.beginPath(); gg.moveTo(sx, sy); gg.quadraticCurveTo(ex, ey, h[0], h[1]); gg.stroke(); circle(gg, h[0], h[1], 7, col); };
    arm(handB, 17);
    // head
    circle(gg, hx, hy, r, col);
    if (who.beard) { gg.beginPath(); gg.moveTo(hx + r * 0.15, hy + r * 0.3); gg.quadraticCurveTo(hx + r * 1.05, hy + r * 0.6, hx + r * 0.55, hy + r * 1.35); gg.quadraticCurveTo(hx - r * 0.1, hy + r * 1.3, hx - r * 0.3, hy + r * 0.6); gg.closePath(); gg.fill(); }
    if (who.hair) { gg.beginPath(); gg.moveTo(hx - r * 0.2, hy - r * 1.05); gg.quadraticCurveTo(hx - r * 1.6, hy - r * 0.4, hx - r * 1.1, hy + r * 1.7); gg.lineTo(hx - r * 0.2, hy + r * 1.2); gg.closePath(); gg.fill(); }
    if (who.mitre) { gg.beginPath(); gg.moveTo(hx - r * 0.95, hy - r * 0.4); gg.lineTo(hx - r * 0.7, hy - r * 1.9); gg.quadraticCurveTo(hx, hy - r * 2.3, hx + r * 0.7, hy - r * 1.9); gg.lineTo(hx + r * 0.95, hy - r * 0.4); gg.closePath(); gg.fill(); }
    // mantle over shoulders (and hood)
    gg.fillStyle = mantleCol;
    gg.beginPath();
    if (who.hood) {
      gg.moveTo(hx + r * 0.55, hy - r * 1.15);
      gg.quadraticCurveTo(hx - r * 0.6, hy - r * 1.8, hx - r * 1.45, hy - r * 0.2);
      gg.quadraticCurveTo(R.sh[0] - 34, R.sh[1] + 50, R.sh[0] - 30, -R.H * 0.36);
      gg.lineTo(R.sh[0] + 8, -R.H * 0.5);
      gg.quadraticCurveTo(R.sh[0] + 26, R.sh[1] + 10, hx + r * 0.2, hy + r * 0.9);
      gg.quadraticCurveTo(hx - r * 0.25, hy, hx + r * 0.55, hy - r * 1.15);
    } else {
      gg.moveTo(R.sh[0] - 24, R.sh[1] + 2);
      gg.quadraticCurveTo(R.sh[0] - 36, R.sh[1] + 70, R.sh[0] - 26, -R.H * 0.34);
      gg.lineTo(R.sh[0] + 14, -R.H * 0.48);
      gg.quadraticCurveTo(R.sh[0] + 28, R.sh[1] + 12, R.sh[0] + 14, R.sh[1] - 2);
      gg.closePath();
    }
    gg.fill();
    // near arm
    gg.strokeStyle = mantleCol === col ? col : mix(mantleCol, col, 0.35); gg.fillStyle = col;
    arm(handF, 19);
    circle(gg, handF[0], handF[1], 7.5, col);
  };
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  g.translate(o.x, o.y); g.scale(s * f, s);
  // contact shadow
  if (o.shadow !== false) { g.fillStyle = radGrad(g, 0, 0, 0, 80, ['rgba(0,0,0,.55)', 'rgba(0,0,0,0)']); g.save(); g.scale(1, 0.16); g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.fill(); g.restore(); }
  if (who.light && o.glowA !== 0) glow(g, hx, hy, 140, S().ui.gold, 0.22 * (o.glowA ?? 1));
  const dark = (c) => (o.dim ? mix(c, '#000', o.dim) : c);
  const robeC = dark(who.robe === '#0b0a0c' ? ink : who.robe), mantleC = dark(who.mantle);
  if (rimC) {
    sil(g, rimC, rimC);
    g.save(); g.translate(-dir[0] * f * rw, -dir[1] * rw); sil(g, robeC, mantleC); g.restore();
  } else sil(g, robeC, mantleC);
  g.restore();
  return { head: [o.x + hx * s * f, o.y + hy * s], r: r * s };
}

// ---------- Judas profile close-up (faces +x). r ≈ head radius in logical units ----------
const FACE = [[0.42, -0.92], [0.66, -0.62], [0.78, -0.28], [0.72, -0.14], [0.8, -0.02], [1.06, 0.2], [1.02, 0.3], [0.82, 0.32], [0.86, 0.42], [0.8, 0.48], [0.84, 0.56], [0.9, 0.78], [0.78, 1.04], [0.56, 1.22], [0.3, 1.24], [0.2, 1.5]];
export function profile(g, cx, cy, r, o = {}) {
  const ink = S().ink, rimC = o.rim || '#ffb35a', mant = o.mantle || JUDAS.mantle, drop = o.drop || 0, tilt = (o.tilt || 0) + drop * 0.25;
  const shape = (gg, faceCol, hoodCol) => {
    // shoulders / body
    gg.fillStyle = hoodCol; gg.beginPath();
    gg.moveTo(-1.6 * r, 1.0 * r); gg.quadraticCurveTo(-2.6 * r, 1.8 * r, -3.2 * r, 4 * r); gg.lineTo(2.4 * r, 4 * r); gg.quadraticCurveTo(1.8 * r, 1.9 * r, 0.6 * r, 1.4 * r); gg.closePath(); gg.fill();
    gg.save(); gg.rotate(tilt);
    // face + skull
    gg.fillStyle = faceCol; gg.beginPath(); gg.moveTo(-0.2 * r, -1.0 * r);
    for (const [x, y] of FACE) gg.lineTo(x * r, y * r);
    gg.lineTo(-0.5 * r, 1.4 * r); gg.quadraticCurveTo(-1.1 * r, 0.2 * r, -0.2 * r, -1.0 * r); gg.closePath(); gg.fill();
    // hood
    gg.fillStyle = hoodCol === faceCol ? hoodCol : linGrad(gg, -1.5 * r, 0, 0.6 * r, -0.4 * r, [shade(hoodCol, -0.65), hoodCol, shade(hoodCol, 0.12)]); gg.beginPath();
    gg.moveTo(0.62 * r, -1.02 * r); gg.quadraticCurveTo(0.1 * r, -1.55 * r, -0.7 * r, -1.35 * r);
    gg.quadraticCurveTo(-1.55 * r, -0.9 * r, -1.5 * r, 0.3 * r); gg.quadraticCurveTo(-1.5 * r, 1.0 * r, -1.0 * r, 1.6 * r);
    gg.lineTo(0.1 * r, 1.6 * r); gg.quadraticCurveTo(-0.45 * r, 0.6 * r, -0.2 * r, -0.4 * r); gg.quadraticCurveTo(0.05 * r, -0.85 * r, 0.62 * r, -1.02 * r); gg.closePath(); gg.fill();
    if (hoodCol !== faceCol) { gg.strokeStyle = 'rgba(0,0,0,.35)'; gg.lineWidth = r * 0.05; gg.lineCap = 'round'; for (const [a1, b1, a2, b2] of [[-1.1, -0.6, -0.9, 1.1], [-0.7, -1.0, -0.6, 1.3], [-1.35, 0.1, -1.2, 1.4]]) { gg.beginPath(); gg.moveTo(a1 * r, b1 * r); gg.quadraticCurveTo((a1 - 0.15) * r, (b1 + b2) / 2 * r, a2 * r, b2 * r); gg.stroke(); } }
    gg.restore();
  };
  g.save(); g.translate(cx, cy); g.scale(o.facing ?? 1, 1);
  const rw = o.rimW ?? r * 0.035, d = o.dir || [1, -0.3];
  shape(g, rimC, rimC);
  g.save(); g.translate(-d[0] * rw, -d[1] * rw); shape(g, ink, mix(mant, '#000', 0.25)); g.restore();
  // faint wet glint of the eye, catches the light
  g.save(); g.rotate(tilt); const eg = o.eye ?? 0.5; if (eg > 0) { glow(g, 0.6 * r, -0.12 * r + drop * 0.1 * r, r * 0.09, '#ffe6c0', eg * 0.6); circle(g, 0.6 * r, -0.12 * r + drop * 0.1 * r, r * 0.018, alpha('#fff2dc', eg)); } g.restore();
  g.restore();
}

let _oc = null; const _off = () => { const w = Math.round(E.W * E.PX), h = Math.round(E.H * E.PX); if (!_oc) _oc = document.createElement('canvas'); if (_oc.width !== w || _oc.height !== h) { _oc.width = w; _oc.height = h; } return _oc; };
// ---------- cinematic impact word ----------
// impact(g, t (global seconds), { str, at, dur, y, size, color, sub, track })
export function impact(g, T, o) {
  const { str, at, dur = 2.4, y = E.H * 0.5, size = 120, color = S().ui.gold, x = E.W / 2, track = 0.55, weight = 900, glowC = '#ffb35a' } = o;
  const lt = T - at; if (lt < -0.05 || lt > dur + 0.6) return;
  const kin = ease.out(prog(lt, 0, 0.7)), kout = 1 - ease.in(prog(lt, dur, dur + 0.55));
  const a = kin * kout; if (a <= 0.001) return;
  const sc = lerp(1.18, 1, ease.out(prog(lt, 0, 1.4))) * lerp(1, 1.04, prog(lt, 0, dur + 0.6));
  const sp = lerp(size * track, size * 0.12, ease.out(prog(lt, 0, 1.2)));
  const blur = (1 - kin) * 18 + (1 - kout) * 12;
  if (o.shade) { g.save(); g.globalAlpha = a * o.shade; g.fillStyle = radGrad(g, x, y, 0, size * 5, ['rgba(0,0,0,.75)', 'rgba(0,0,0,0)']); g.save(); g.translate(x, y); g.scale(1, 0.28); g.translate(-x, -y); g.beginPath(); g.arc(x, y, size * 5, 0, Math.PI * 2); g.fill(); g.restore(); g.restore(); }
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.font = `${weight} ${size}px "Digits", "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${sp}px`;
  // light sweep mask: a bright band travels across the word once
  g.filter = blur > 0.3 ? `blur(${blur * E.PX}px)` : 'none';
  g.globalAlpha = a * 0.55; g.shadowColor = alpha(glowC, 0.9); g.shadowBlur = 40; g.fillStyle = alpha(glowC, 0.25); g.fillText(str, 0, 0);
  g.shadowBlur = 0; g.globalAlpha = a; g.fillStyle = color; g.fillText(str, 0, 0);
  const w = g.measureText(str).width; const sx = lerp(-w * 0.8, w * 0.8, ease.inOut(prog(lt, 0.15, 1.5)));
  g.restore();
  // light sweep: drawn on an offscreen copy of the word so it only lights the letters
  const oc = _off(); const ox = oc.getContext('2d'); ox.globalCompositeOperation = 'source-over'; ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, oc.width, oc.height);
  ox.setTransform(E.PX, 0, 0, E.PX, 0, 0); ox.translate(x, y); ox.scale(sc, sc);
  ox.font = `${weight} ${size}px "Digits", "Playfair Display"`; ox.textAlign = 'center'; ox.textBaseline = 'middle'; if ('letterSpacing' in ox) ox.letterSpacing = `${sp}px`;
  ox.fillStyle = '#fff'; ox.fillText(str, 0, 0); ox.globalCompositeOperation = 'source-in';
  ox.fillStyle = linGrad(ox, sx - 160, 0, sx + 160, 0, ['rgba(255,250,235,0)', 'rgba(255,250,235,.8)', 'rgba(255,250,235,0)']); ox.fillRect(-w, -size, w * 2, size * 2);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a * (blur < 2 ? 1 : 0.3); g.globalCompositeOperation = 'lighter'; g.drawImage(oc, 0, 0); g.restore();
  // thin rules above/below
  if (o.rules !== false) { const rwid = lerp(0, size * 2.6, ease.out(prog(lt, 0.2, 1.2))) * kout; g.save(); g.globalAlpha = a * 0.7; g.fillStyle = color; g.fillRect(x - rwid / 2, y + size * 0.62, rwid, 2); g.restore(); }
}
// small scripture reference label (e.g. MATEUS 27)
export function refLabel(g, T, o) {
  const { str, at, dur = 2.2, x = V(150, 100), y = V(140, 260), size = 40 } = o;
  const lt = T - at; if (lt < 0 || lt > dur + 0.6) return;
  const a = ease.out(prog(lt, 0, 0.5)) * (1 - ease.in(prog(lt, dur, dur + 0.5)));
  g.save(); g.globalAlpha = a; g.font = `700 ${size}px "Digits", "Playfair Display"`; g.textAlign = 'left'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${size * 0.28}px`;
  g.fillStyle = S().ui.cream; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 16; g.fillText(str, x + lerp(-20, 0, ease.out(prog(lt, 0, 0.8))), y);
  g.shadowBlur = 0; g.fillStyle = S().ui.gold; g.fillRect(x, y + size * 0.75, lerp(0, g.measureText(str).width, ease.out(prog(lt, 0.2, 1.0))), 2);
  g.restore();
}

// ---------- props ----------
export function coin(g, x, y, r, rot = 0, o = {}) {
  const sq = Math.abs(Math.cos(rot)) * 0.85 + 0.15, light = o.light || '#e8e4dc';
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(1, sq);
  g.fillStyle = radGrad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.1, [light, '#9a9490', '#3a3634']); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(40,36,34,.6)'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(0, 0, r * 0.72, 0, Math.PI * 2); g.stroke();
  g.restore();
  if (o.glint) glow(g, x - r * 0.3, y - r * 0.3, r * 1.4, '#fff4e0', o.glint);
}
// scattered coins on the floor (deterministic)
export function coinPile(g, cx, cy, n, spread, t, o = {}) {
  const r = rng(o.seed || 7);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * spread; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.3; coin(g, x, y, (o.size || 14) * (0.8 + r() * 0.4), 1.35 + r() * 0.2, { glint: (Math.sin(t * 2 + i * 1.7) > 0.9 ? 0.35 : 0) }); }
}
// burning torch on a wall (flame flicker), returns flicker 0..1
export function torch(g, x, y, t, s = 1, seed = 1) {
  const fl = 0.75 + 0.25 * noise(t * 7, seed);
  g.fillStyle = '#120c0a'; g.fillRect(x - 5 * s, y, 10 * s, 70 * s);
  glow(g, x, y - 10 * s, 420 * s * fl, '#ff9a3a', 0.28);
  glow(g, x, y - 12 * s, 90 * s, '#ffd080', 0.7 * fl);
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = radGrad(g, x, y - 18 * s, 0, 30 * s, ['rgba(255,240,200,.95)', 'rgba(255,150,50,.6)', 'rgba(255,80,20,0)']);
  g.beginPath(); g.ellipse(x + noise(t * 9, seed + 3) * 4 * s, y - 20 * s, 14 * s, 30 * s * fl, 0, 0, Math.PI * 2); g.fill(); g.restore();
  return fl;
}
// embers rising (lighter blend)
export function embers(g, t, o = {}) {
  const { seed = 21, count = 40, color = '#ffb35a', area = [0, 0, E.W, E.H], speed = 40 } = o; const r = rng(seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) { const x = area[0] + r() * area[2] + Math.sin(t * 0.8 + i) * 20, sp = speed * (0.5 + r()), y = area[1] + area[3] - ((r() * area[3] + t * sp) % area[3]); const s = 1.5 + r() * 2.5; const a = 0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i)); circle(g, x, y, s, alpha(color, a)); }
  g.restore();
}
// volumetric light shafts from a point (above) spreading downward
export function shafts(g, x, y, o = {}) {
  const { count = 6, len = E.H * 1.4, spread = 0.7, color = '#ffe2a8', a = 0.1, t = 0, angle = Math.PI / 2 } = o; const r = rng(o.seed || 31);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) { const an = angle + (r() - 0.5) * spread + Math.sin(t * 0.2 + i) * 0.02, w = 0.03 + r() * 0.06, aa = a * (0.5 + r() * 0.8) * (0.8 + 0.2 * Math.sin(t * 0.7 + i * 2));
    const gr = g.createLinearGradient(x, y, x + Math.cos(an) * len, y + Math.sin(an) * len); gr.addColorStop(0, alpha(color, aa)); gr.addColorStop(1, alpha(color, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - w) * len, y + Math.sin(an - w) * len); g.lineTo(x + Math.cos(an + w) * len, y + Math.sin(an + w) * len); g.closePath(); g.fill(); }
  g.restore();
}
// heavy cloud layer: soft blobs (deterministic), drifting with t
export function cloudBank(g, t, o = {}) {
  const { y = E.H * 0.3, h = 260, count = 14, color = '#1c2236', light = null, seed = 41, drift = 10, a = 0.9 } = o; const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const cx = -200 + r() * (E.W + 400) + t * drift * (0.5 + r()), cy = y + (r() - 0.5) * h, rx = 220 + r() * 320, ry = 70 + r() * 90;
    g.fillStyle = radGrad(g, cx, cy, 0, rx, [alpha(color, a), alpha(color, a * 0.6), alpha(color, 0)]);
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    if (light) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, cx, cy + ry * 0.6, 0, rx * 0.7, [alpha(light, 0.12), alpha(light, 0)]); g.beginPath(); g.ellipse(cx, cy + ry * 0.6, rx * 0.7, ry * 0.5, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  }
}
