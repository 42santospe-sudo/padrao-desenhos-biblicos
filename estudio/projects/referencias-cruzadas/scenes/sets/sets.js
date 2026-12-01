// sets.js — reusable biblical locations. Each returns { GY, M } (ground line + mood colours).
import { E, V, S, mood, layer, blurLayer, veil, backdrop, alpha, shade, mix, glow, linGrad, radGrad, circle, poly, rng, noise, fillRect } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { torch, cloudBank, shafts } from '../cast.js';

const CX = () => E.W / 2;
export const groundY = () => E.H * V(0.8, 0.68);

// flat-roofed stone houses (Jerusalem skyline)
export function houses(g, o) {
  const { y, color, win, seed = 3, count = 18, hMin = 80, hMax = 240, x0 = -E.W, x1 = E.W * 2, lit = 0.25, domes = true } = o; const r = rng(seed);
  let x = x0;
  while (x < x1) {
    const w = 90 + r() * 170, h = hMin + r() * (hMax - hMin);
    g.fillStyle = color; g.fillRect(x, y - h, w + 2, h + 400);
    if (r() < 0.25) { g.fillRect(x + w * 0.2, y - h - 18, w * 0.6, 20); }
    if (domes && r() < 0.12) { g.beginPath(); g.arc(x + w / 2, y - h, w * 0.35, Math.PI, 0); g.fill(); }
    for (let i = 0; i < 3; i++) if (r() < lit) { const wx = x + 14 + r() * (w - 40), wy = y - h + 26 + r() * (h * 0.5); g.fillStyle = alpha(win, 0.85); g.fillRect(wx, wy, 10, 16); glow(g, wx + 5, wy + 8, 36, win, 0.25); g.fillStyle = color; }
    x += w + r() * 10;
  }
}
function arch(g, x, y, w, h, color, inner) {
  g.fillStyle = inner; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath(); g.fill();
}

// ---- Jerusalem street at night: stone wall with arches, torches, skyline + moon
export function street(g, t, cam, o = {}) {
  const M = mood('night'), GY = groundY();
  backdrop(g, M.sky);
  layer(g, cam, 0.08, g => { FX.stars(g, t, { count: 120, color: '#cfd6ff' }); FX.moon(g, E.W * (o.moonX ?? 0.78), E.H * 0.2, 42, '#e8e4d8'); glow(g, E.W * (o.moonX ?? 0.78), E.H * 0.2, 260, '#9aa8d8', 0.25); });
  layer(g, cam, 0.25, g => houses(g, { y: GY - 200, color: shade(M.wall, -0.35), win: M.practical, seed: 5, hMin: 60, hMax: 200, lit: 0.18 }));
  layer(g, cam, 0.3, g => FX.fog(g, GY - 260, 200, M.fog, 0.35));
  layer(g, cam, 0.55, g => {
    // stone wall with arches
    g.fillStyle = linGrad(g, 0, GY - 520, 0, GY, [shade(M.wall, -0.1), shade(M.wall, -0.45)]); g.fillRect(-E.W, GY - 520, E.W * 3, 600);
    for (let i = -3; i < 8; i++) { const ax = CX() + (i - 2) * 420 + (o.archOff || 0); arch(g, ax, GY + 4, 220, 400, M.wall, shade(M.dark, -0.4)); }
    // block lines
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let yy = GY - 500; yy < GY; yy += 56) { g.beginPath(); g.moveTo(-E.W, yy); g.lineTo(E.W * 2, yy); g.stroke(); }
    for (let i = -3; i < 8; i++) torch(g, CX() + (i - 2) * 420 + 210 + (o.archOff || 0), GY - 330, t, 1, i + 11);
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY - 10, 0, E.H + 200, [shade(M.floor, 0.05), shade(M.floor, -0.5)]); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.pool(g, CX() + (o.poolX || 0), GY + 20, 520, 70, '#ff9a3a', 0.18); });
  return { GY, M };
}

// ---- Temple courtyard: huge columns, brazier fire, priests' space
export function temple(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = groundY();
  backdrop(g, [shade(M.dark, -0.5), shade(M.wall, -0.3), shade(M.wall, -0.1)]);
  layer(g, cam, 0.3, g => { for (let i = -4; i < 10; i++) { const x = CX() + (i - 3) * 300; g.fillStyle = shade(M.wall, -0.35); g.fillRect(x - 40, GY - 900, 80, 900); g.fillRect(x - 56, GY - 920, 112, 40); } FX.fog(g, GY - 400, 400, M.fog, 0.18); });
  layer(g, cam, 0.6, g => {
    for (let i = -3; i < 8; i++) { const x = CX() + (i - 2) * 560 + (o.colOff || 0); g.fillStyle = linGrad(g, x - 70, 0, x + 70, 0, [shade(M.wall, -0.6), shade(M.wall, 0.12), shade(M.wall, -0.5)]); g.fillRect(x - 70, GY - 1100, 140, 1100); g.fillStyle = shade(M.wall, -0.4); g.fillRect(x - 90, GY - 40, 180, 40); g.fillRect(x - 90, GY - 1000, 180, 50); }
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0.1), shade(M.floor, -0.6)]); g.fillRect(-E.W, GY, E.W * 3, E.H); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (let i = -10; i < 20; i++) { g.beginPath(); g.moveTo(CX() + i * 160, GY); g.lineTo(CX() + i * 420, E.H + 200); g.stroke(); } });
  const bx = CX() + (o.brazierX ?? 260);
  layer(g, cam, 0.9, g => brazier(g, bx, GY + 30, t, M));
  return { GY, M, bx };
}
export function brazier(g, x, y, t, M) {
  const fl = 0.8 + 0.2 * noise(t * 6, 4);
  FX.pool(g, x, y + 10, 700, 110, M.practical, 0.25 * fl);
  g.fillStyle = '#120c0a'; g.beginPath(); g.moveTo(x - 60, y - 120); g.lineTo(x + 60, y - 120); g.lineTo(x + 40, y - 80); g.lineTo(x - 40, y - 80); g.closePath(); g.fill(); g.fillRect(x - 8, y - 80, 16, 80); g.fillRect(x - 40, y - 6, 80, 8);
  glow(g, x, y - 150, 700 * fl, '#ff8a2a', 0.22); glow(g, x, y - 150, 160, '#ffd080', 0.6 * fl);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const fx = x - 36 + i * 18 + noise(t * 8, i) * 6, h = 60 + 30 * Math.abs(noise(t * 5, i + 7)); g.fillStyle = radGrad(g, fx, y - 130, 0, h, ['rgba(255,240,200,.9)', 'rgba(255,140,40,.5)', 'rgba(255,60,10,0)']); g.beginPath(); g.ellipse(fx, y - 120 - h * 0.4, 14, h * 0.7, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---- Upper room: long table, oil lamps, arched window on a night sky
export function upperRoom(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), N = mood('night'), GY = groundY();
  backdrop(g, [shade(M.dark, -0.3), shade(M.wall, -0.2)]);
  layer(g, cam, 0.5, g => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(M.wall, -0.5), shade(M.wall, -0.05)]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    // arched windows with the night sky
    for (const wx of [CX() - 560, CX(), CX() + 560]) { g.save(); g.beginPath(); g.moveTo(wx - 110, GY - 300); g.lineTo(wx - 110, GY - 600); g.arc(wx, GY - 600, 110, Math.PI, 0); g.lineTo(wx + 110, GY - 300); g.closePath(); g.clip(); backdrop(g, N.sky); FX.stars(g, t, { count: 60, area: [wx - 110, GY - 720, 220, 420] }); g.restore(); g.strokeStyle = shade(M.wall, -0.6); g.lineWidth = 14; g.beginPath(); g.moveTo(wx, GY - 710); g.lineTo(wx, GY - 300); g.stroke(); }
  });
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0.05), shade(M.floor, -0.6)]); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  return { GY, M };
}
// the table (drawn in front of seated figures' legs). y = table top
export function table(g, x0, x1, y, t, M) {
  g.fillStyle = shade(M.wall, -0.55); g.fillRect(x0, y, x1 - x0, 26); g.fillStyle = shade(M.dark, -0.3); g.fillRect(x0 + 10, y + 26, x1 - x0 - 20, 140);
  g.fillStyle = alpha('#e8d6b0', 0.14); g.fillRect(x0, y, x1 - x0, 5);
}
export function oilLamp(g, x, y, t, seed = 1) {
  const fl = 0.8 + 0.2 * noise(t * 8, seed);
  g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(x, y, 26, 10, 0, 0, Math.PI * 2); g.fill();
  glow(g, x + 18, y - 14, 320 * fl, '#ff9a3a', 0.2); glow(g, x + 18, y - 14, 40, '#ffe0a0', 0.9 * fl);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,170,.95)'; g.beginPath(); g.ellipse(x + 18, y - 16, 5, 12 * fl, 0, 0, Math.PI * 2); g.fill(); g.restore();
}

// ---- open land: hills under a sky. o.sky: 'night'|'storm'|'dawn'|'golden'
export function land(g, t, cam, o = {}) {
  const which = o.sky || 'storm', M = mood(which === 'dawn' ? 'dusk' : which), GY = groundY() + (o.gy || 0);
  backdrop(g, M.sky);
  const sunX = E.W * (o.sunX ?? 0.62), sunY = E.H * (o.sunY ?? 0.32);
  layer(g, cam, 0.06, g => {
    if (which === 'night') FX.stars(g, t, { count: 160 });
    if (o.light) { glow(g, sunX, sunY, 900, M.key, 0.28 * o.light); glow(g, sunX, sunY, 220, '#fff2d0', 0.5 * o.light); }
  });
  layer(g, cam, 0.12, g => {
    cloudBank(g, t, { y: E.H * 0.18, h: 260, count: 16, color: shade(M.sky[0], 0.05), light: o.light ? M.key : null, seed: 41, drift: 12 });
    cloudBank(g, t, { y: E.H * 0.38, h: 160, count: 10, color: shade(M.sky[1] || M.sky[0], -0.25), seed: 43, drift: 20, a: 0.7 });
    if (o.light) shafts(g, sunX, sunY, { count: 9, spread: 0.9, color: M.key, a: 0.09 * o.light, t, len: E.H * 1.6 });
  });
  if (o.city) layer(g, cam, 0.25, g => houses(g, { y: GY - 210, color: shade(M.dark, 0.1), win: M.practical, seed: 9, hMin: 30, hMax: 110, lit: 0.12, x0: E.W * 0.1, x1: E.W * 0.7 }));
  layer(g, cam, 0.3, g => FX.hills(g, { y: GY - 150, amp: 90, color: shade(M.dark, 0.18), seed: 3, freq: 0.003 }));
  layer(g, cam, 0.45, g => { FX.hills(g, { y: GY - 60, amp: 70, color: shade(M.dark, 0.06), seed: 7, freq: 0.004 }); FX.fog(g, GY - 120, 160, M.fog, 0.25); });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY - 30, 0, E.H + 200, [shade(M.dark, 0.02), shade(M.dark, -0.6)]); g.beginPath(); g.moveTo(-E.W, GY + 30); for (let x = -E.W; x <= E.W * 2; x += 60) g.lineTo(x, GY + Math.sin(x * 0.002 + 1) * 24 + noise(x * 0.01, 5) * 8); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); });
  return { GY, M, sunX, sunY };
}
