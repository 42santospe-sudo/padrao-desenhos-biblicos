// kit.js — peças do vídeo "As 7 taças": anjos com asas, taças de ouro, derramamento,
// mar, céu de tempestade, céu de glória, dragão/besta, exércitos, cidade, sincronização por palavra.
import { E, V, S, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { robed, RP, rpAt, impact, refLabel, shafts, cloudBank, embers } from './cast.js';
import { houses, groundY } from './sets/sets.js';

// ---------- tempo das palavras (com acentos) ----------
const nz = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export function wt(word, after = 0) { const m = nz(word); const w = E.words.find(w => w.start >= after - 0.05 && nz(w.word).startsWith(m)); return w ? w.start : after; }

// ---------- elenco ----------
// Anjos: linho claro e cinto de ouro (Ap 15:6), sem rosto, luz própria.
export const ANGEL = { robe: '#0b0a0c', mantle: '#6a5430', hood: false, hair: true, light: true };
export const MAN = (i) => ({ robe: '#0b0a0c', mantle: ['#3a2418', '#22262a', '#2c2218', '#2a1e24', '#1e2420'][i % 5], hood: i % 2 === 0, beard: i % 3 !== 2, hair: i % 2 === 1 });
export const KING = (i) => ({ robe: '#0b0a0c', mantle: ['#3a1c28', '#2a2440', '#3a2a14'][i % 3], hood: false, beard: true, crown: true });
export const WRATH = '#e0402a';   // brasa vermelha do conteúdo das taças

// asas (atrás do corpo). x,y = pés; s = escala; f = direção
export function wings(g, x, y, s, f, t, o = {}) {
  const rimC = o.rim || '#ffd890', open = o.open ?? 1, flap = Math.sin(t * 1.6 + (o.seed || 0)) * 0.05;
  const wing = (gg, col, ang, k) => {
    gg.save(); gg.translate(4, -182); gg.rotate(0.25 + ang + flap); gg.scale(k, k * (0.8 + 0.2 * open));
    gg.fillStyle = col; gg.beginPath();
    gg.moveTo(0, 0); gg.quadraticCurveTo(-40, -120, -150, -190); gg.quadraticCurveTo(-210, -215, -250, -200);
    // pontas das penas (borda inferior recortada)
    const tips = [[-250, -200], [-238, -150], [-222, -112], [-200, -78], [-172, -48], [-140, -22], [-104, 0], [-66, 16], [-30, 22]];
    for (let i = 1; i < tips.length; i++) { const [ax, ay] = tips[i - 1], [bx, by] = tips[i]; gg.quadraticCurveTo(ax + 8, ay + 34, bx, by); }
    gg.quadraticCurveTo(-8, 18, 0, 0); gg.closePath(); gg.fill();
    gg.restore();
  };
  g.save(); g.translate(x, y); g.scale(s * f, s);
  glow(g, -80, -260, 300, o.glowC || '#ffe2a8', 0.16 * (o.glowA ?? 1));
  const ink = S().ink, dark = mix('#2a2418', ink, 0.6);
  // asa de trás (mais escura, mais aberta)
  wing(g, alpha(rimC, 0.55), 0.35, 0.92); g.save(); g.translate(5, 4); wing(g, dark, 0.35, 0.92); g.restore();
  // asa da frente
  wing(g, rimC, 0.05, 1); g.save(); g.translate(5, 5); wing(g, shade(ink, 0.06), 0.05, 1); g.restore();
  // penas (linhas douradas suaves)
  g.save(); g.translate(4, -182); g.rotate(0.3 + flap); g.strokeStyle = alpha(rimC, 0.16); g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const k = i / 6; g.beginPath(); g.moveTo(-20 - k * 30, -10 - k * 40); g.quadraticCurveTo(-120 - k * 40, -60 - k * 80, -200 - k * 40, -100 - k * 90 + i * 22); g.stroke(); }
  g.restore();
  g.restore();
}

// taça de ouro rasa. tilt em rad (positivo = inclina para a frente). fill = cor do conteúdo
export function bowl(g, x, y, r, o = {}) {
  const { tilt = 0, fill = WRATH, level = 1, glowA = 1, t = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(tilt);
  glow(g, 0, -r * 0.1, r * 3.2, fill, 0.22 * glowA * level);
  // conteúdo (elipse do topo) em brasa
  if (level > 0.02) { g.fillStyle = radGrad(g, 0, -r * 0.08, 0, r, [mix(fill, '#ffe0b0', 0.55), fill, shade(fill, -0.45)]); g.beginPath(); g.ellipse(0, -r * 0.08, r * 0.92, r * 0.22, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const px = Math.sin(t * 1.3 + i * 2.1) * r * 0.5, pa = 0.25 + 0.2 * Math.sin(t * 3 + i); g.fillStyle = alpha('#ffd8a0', pa * level); g.beginPath(); g.ellipse(px, -r * 0.08, r * 0.12, r * 0.04, 0, 0, Math.PI * 2); g.fill(); } g.restore(); }
  // corpo da taça
  g.fillStyle = linGrad(g, -r, 0, r, 0, ['#5a3a10', '#e8c070', '#fff0c0', '#c8902a', '#3a2408']);
  g.beginPath(); g.moveTo(-r, -r * 0.08); g.quadraticCurveTo(-r * 0.9, r * 0.55, 0, r * 0.6); g.quadraticCurveTo(r * 0.9, r * 0.55, r, -r * 0.08); g.closePath(); g.fill();
  // borda
  g.strokeStyle = '#ffe6a8'; g.lineWidth = Math.max(1.5, r * 0.05); g.beginPath(); g.ellipse(0, -r * 0.08, r, r * 0.24, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke();
  // pé
  g.fillStyle = '#7a5418'; g.beginPath(); g.moveTo(-r * 0.14, r * 0.58); g.lineTo(r * 0.14, r * 0.58); g.lineTo(r * 0.3, r * 0.82); g.lineTo(-r * 0.3, r * 0.82); g.closePath(); g.fill();
  g.restore();
}

// anjo completo: asas + corpo; devolve a posição da mão da frente (onde a taça fica)
export function angel(g, t, o) {
  const s = o.s ?? 1, f = o.facing ?? 1, P = o.pose || RP.give;
  wings(g, o.x, o.y, s, f, t, { rim: o.rim, seed: o.seed, glowA: o.glowA });
  robed(g, { x: o.x, y: o.y, s, facing: f, pose: P, who: ANGEL, rim: { color: o.rim || '#ffd890', dir: o.dir || [0.3, -1], w: 5 }, shadow: false, glowA: 1.2, walk: o.walk });
  const hx = (P.hF[0] + P.lean * 40), hy = P.hF[1] * P.k / (P.k < 0.9 ? P.k : 1);
  return [o.x + hx * s * f, o.y + hy * s];
}

// jorro que cai da taça (parábola), k = quanto já desceu (0..1)
export function stream(g, x0, y0, x1, y1, t, o = {}) {
  const { w = 26, color = WRATH, k = 1, a = 1, seed = 3 } = o; if (k <= 0) return;
  const N = 40, P = []; for (let i = 0; i <= N; i++) { const u = (i / N) * k; P.push([lerp(x0, x1, Math.sin(u * Math.PI / 2)), lerp(y0, y1, u * u * 0.4 + u * 0.6)]); }
  const band = (wd, col, op) => { g.save(); g.globalCompositeOperation = op || 'source-over'; g.fillStyle = col; g.beginPath();
    for (let i = 0; i <= N; i++) { const [x, y] = P[i], ww = wd * (0.55 + 0.45 * (1 - i / N)) * (1 + 0.15 * Math.sin(t * 9 - i * 0.7 + seed)); i ? g.lineTo(x - ww / 2, y) : g.moveTo(x - ww / 2, y); }
    for (let i = N; i >= 0; i--) { const [x, y] = P[i], ww = wd * (0.55 + 0.45 * (1 - i / N)) * (1 + 0.15 * Math.sin(t * 9 - i * 0.7 + seed)); g.lineTo(x + ww / 2, y); }
    g.closePath(); g.fill(); g.restore(); };
  g.save(); g.globalAlpha *= a;
  band(w * 3.2, alpha(color, 0.18), 'lighter');
  band(w, shade(color, -0.15)); band(w * 0.45, alpha(mix(color, '#ffe8c0', 0.6), 0.9), 'lighter');
  // gotas soltas
  const r = rng(seed); for (let i = 0; i < 24; i++) { const u = ((r() + t * 0.9) % 1) * k; const x = lerp(x0, x1, Math.sin(u * Math.PI / 2)) + (r() - 0.5) * w * 2.4, y = lerp(y0, y1, u * u * 0.4 + u * 0.6); circle(g, x, y, 2 + r() * 4, alpha(mix(color, '#ffd0a0', 0.4), 0.8)); }
  g.restore();
  if (k >= 0.98) { glow(g, x1, y1, 320, color, 0.35 * a); glow(g, x1, y1, 90, '#ffe0b0', 0.4 * a); }
}

// ---------- céus ----------
// céu de tempestade (o.warm leva para dourado, o.red para vermelho)
export function sky(g, t, cam, o = {}) {
  const S1 = mood('storm'), G = mood('golden'), w = o.warm || 0, rd = o.red || 0;
  const cols = S1.sky.map((c, i) => mix(mix(c, G.sky[Math.min(i + 1, G.sky.length - 1)], w), ['#1a0606', '#4a0e08', '#7a1a0c'][i] || '#7a1a0c', rd));
  const lx = E.W * (o.lx ?? 0.55), ly = E.H * (o.ly ?? 0.25), lc = mix(mix('#c8d2ea', '#ffd890', w), '#ff6a3a', rd);
  layer(g, cam, 0.05, g => { backdrop(g, cols); glow(g, lx, ly, 900, lc, 0.3 * (o.light ?? 1)); glow(g, lx, ly, 200, '#fff6e0', 0.4 * (o.light ?? 1)); });
  layer(g, cam, 0.15, g => { cloudBank(g, t, { y: E.H * 0.1, h: 300, count: 18, color: mix(mix('#121826', '#6a4a3a', w), '#3a0c08', rd), seed: 51, drift: 14, light: lc }); shafts(g, lx, ly, { count: 12, spread: 1.1, color: lc, a: 0.09 * (o.light ?? 1), t, len: E.H * 1.6 }); });
  if (o.low !== false) layer(g, cam, 0.35, g => { cloudBank(g, t, { y: E.H * 0.6, h: 300, count: 16, color: mix(mix('#0c101c', '#3a2a24', w), '#200606', rd), seed: 57, drift: 26, a: 0.95 }); });
}
// relâmpago forte com clarão do céu (flash 0..1)
export function bolt(g, t, at, o = {}) {
  const lt = t - at; if (lt < 0 || lt > 0.45) return 0; const a = lt < 0.06 ? 1 : Math.max(0, 1 - (lt - 0.06) / 0.39) * (Math.sin(lt * 70) > -0.3 ? 1 : 0.3);
  FX.lightning(g, { seed: o.seed || 9, x1: o.x1 ?? E.W * 0.6, y1: -20, x2: o.x2 ?? E.W * 0.5, y2: o.y2 ?? E.H * 0.7, a, w: o.w || 4, jag: 70 });
  veil(g, '#cfd8ff', 0.18 * a, 'lighter'); return a;
}

// céu de glória (trono de luz, nuvens douradas). o.throne 0..1
export function heaven(g, t, cam, o = {}) {
  const k = o.bright ?? 1;
  layer(g, cam, 0.05, g => { backdrop(g, ['#3a2a1a', '#a87a3a', '#f2d498', '#fff2d0']); glow(g, E.W / 2, E.H * 0.42, 1100, '#fff0c8', 0.5 * k); });
  layer(g, cam, 0.12, g => { shafts(g, E.W / 2, E.H * 0.38, { count: 18, spread: Math.PI * 2, color: '#fff4d8', a: 0.08 * k, t, len: E.H * 1.4 }); cloudBank(g, t, { y: E.H * 0.2, h: 200, count: 12, color: '#fff0c8', a: 0.4, seed: 3, drift: 6 }); });
  if (o.throne) layer(g, cam, 0.3, g => throne(g, E.W / 2, E.H * 0.6, 1.0, o.throne, t));
  layer(g, cam, 0.5, g => { cloudBank(g, t, { y: E.H * 0.78, h: 220, count: 16, color: '#e8c890', a: 0.85, seed: 13, drift: 10, light: '#fff4d8' }); cloudBank(g, t, { y: E.H * 1.0, h: 200, count: 14, color: '#b08048', a: 0.9, seed: 17, drift: 16 }); });
}
// trono de luz (sem figura humana): degraus, espaldar, auréola
export function throne(g, x, y, s, a, t) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  glow(g, 0, -260, 700, '#fff4d8', 0.55); glow(g, 0, -260, 220, '#ffffff', 0.7);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.strokeStyle = alpha('#fff0c0', 0.35 - i * 0.08); g.lineWidth = 6; g.beginPath(); g.arc(0, -300, 180 + i * 46 + Math.sin(t + i) * 4, 0, Math.PI * 2); g.stroke(); } g.restore();
  const gold = linGrad(g, -200, 0, 200, 0, ['#8a6a30', '#fff2c8', '#e8c070', '#fff2c8', '#8a6a30']);
  g.fillStyle = gold; g.fillRect(-240, -20, 480, 40); g.fillRect(-200, -60, 400, 40); g.fillRect(-160, -100, 320, 40);
  g.beginPath(); g.moveTo(-120, -100); g.lineTo(-120, -420); g.quadraticCurveTo(0, -520, 120, -420); g.lineTo(120, -100); g.closePath(); g.fill();
  g.fillStyle = alpha('#ffffff', 0.85); g.beginPath(); g.moveTo(-80, -140); g.lineTo(-80, -390); g.quadraticCurveTo(0, -460, 80, -390); g.lineTo(80, -140); g.closePath(); g.fill();
  g.restore();
}

// ---------- mar ----------
// horizonte em hy; red 0..1 tinge a água a partir de x0 (onda de sangue); waves = altura
export function sea(g, t, cam, o = {}) {
  const hy = E.H * (o.hy ?? 0.55), red = o.red ?? 0, x0 = o.x0 ?? E.W * 0.6;
  const blue = ['#0c1a2a', '#08121e', '#04080e'], blood = ['#5a0c08', '#3a0604', '#1a0202'];
  layer(g, cam, 0.85, g => {
    const r = rng(o.seed || 71);
    for (let i = 0; i < 46; i++) {
      const v = i / 45, y = hy + Math.pow(v, 1.8) * (E.H * 1.1 - hy), amp = 2 + v * (o.waves ?? 14);
      g.beginPath(); g.moveTo(-E.W, E.H * 2);
      for (let x = -E.W; x <= E.W * 2; x += 30) g.lineTo(x, y + Math.sin(x * (0.012 - v * 0.008) + t * (1.4 + v) + i) * amp);
      g.lineTo(E.W * 2, E.H * 2); g.closePath();
      // tinta de sangue por distância de x0 (a onda espalha com red)
      const base = mix(blue[0], blue[2], v);
      if (red > 0) { const reach = red * E.W * 1.6, gr = g.createLinearGradient(x0 - reach, 0, x0 + reach, 0); const bc = mix(blood[0], blood[2], v); gr.addColorStop(0, base); gr.addColorStop(0.15, mix(base, bc, red > 0.95 ? 1 : 0.5)); gr.addColorStop(0.5, bc); gr.addColorStop(0.85, mix(base, bc, red > 0.95 ? 1 : 0.5)); gr.addColorStop(1, base); g.fillStyle = red > 0.98 ? bc : gr; }
      else g.fillStyle = base;
      g.fill();
      // cristas com brilho
      if (i % 3 === 0) { g.strokeStyle = alpha(red > 0.5 ? '#ff7a4a' : (o.crest || '#8aa4c8'), 0.08 + v * 0.06); g.lineWidth = 1 + v * 2; g.beginPath(); for (let x = -E.W; x <= E.W * 2; x += 30) { const yy = y + Math.sin(x * (0.012 - v * 0.008) + t * (1.4 + v) + i) * amp - 1; x === -E.W ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
    }
  });
  return { hy };
}

// ---------- terra / lugares ----------
// planície ao entardecer escuro (exércitos, Armagedom). o.mount: monte ao fundo
export function plain(g, t, cam, o = {}) {
  const M = mood('dusk'), GY = groundY() + (o.gy || 0);
  layer(g, cam, 0.05, g => { backdrop(g, ['#0a0a12', '#2a1a1e', '#6a2a1a', '#a84a20']); glow(g, E.W * 0.5, GY - 260, 900, '#ff6a2a', 0.22); });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.2, h: 260, count: 16, color: '#1a1014', seed: 61, drift: 10, light: '#ff8a4a' }));
  if (o.mount) layer(g, cam, 0.25, g => { g.fillStyle = '#140c0e'; g.beginPath(); g.moveTo(E.W * 0.2, GY - 120); g.quadraticCurveTo(E.W * 0.5, GY - 420, E.W * 0.82, GY - 120); g.closePath(); g.fill(); g.fillRect(-E.W, GY - 125, E.W * 3, 20); });
  layer(g, cam, 0.3, g => FX.hills(g, { y: GY - 110, amp: 60, color: '#120a0c', seed: 5, freq: 0.003 }));
  layer(g, cam, 0.45, g => FX.fog(g, GY - 150, 200, '#6a3a2a', 0.3));
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY - 40, 0, E.H + 200, ['#120a0a', '#050304']); g.fillRect(-E.W, GY - 40, E.W * 3, E.H); });
  return { GY, M };
}
// fileira de soldados com lanças (silhuetas) — x0..x1 na linha y, escala s
export function army(g, t, x0, x1, y, s, o = {}) {
  const r = rng(o.seed || 81), ink = S().ink, rim = o.rim || '#ff8a4a', step = (o.step || 26) * s;
  for (let x = x0; x < x1; x += step * (0.8 + r() * 0.5)) {
    const h = (70 + r() * 14) * s, bob = Math.sin(t * 5 + x * 0.05) * (o.march ? 2 * s : 0), xx = x + (o.march ? t * o.march : 0);
    g.fillStyle = ink; g.beginPath(); g.ellipse(xx, y - h * 0.45 + bob, 9 * s, h * 0.42, 0, 0, Math.PI * 2); g.fill(); circle(g, xx, y - h * 0.9 + bob, 6.5 * s, ink);
    seg(g, [[xx + 8 * s, y + bob], [xx + 12 * s, y - h * 1.6 + bob]], 2 * s, ink); poly(g, [[xx + 12 * s, y - h * 1.6 - 10 * s + bob], [xx + 15 * s, y - h * 1.6 + bob], [xx + 9 * s, y - h * 1.6 + bob]], alpha(rim, 0.8));
    g.fillStyle = alpha(rim, 0.35); g.fillRect(xx - 9 * s, y - h * 0.86 + bob, 2.2 * s, h * 0.8);
  }
}
// tocha de acampamento (pequena)
export function fire(g, x, y, t, s = 1, seed = 1) {
  const fl = 0.8 + 0.2 * noise(t * 7, seed); glow(g, x, y - 10 * s, 160 * s * fl, '#ff8a2a', 0.3); glow(g, x, y - 12 * s, 30 * s, '#ffe0a0', 0.8 * fl);
}

// cidade de pedra; o.lights 0..1 (apagar), o.split desloca blocos (terremoto)
export function city(g, t, cam, o = {}) {
  const M = mood('night'), GY = groundY();
  layer(g, cam, 0.05, g => { backdrop(g, o.redSky ? ['#0a0406', '#2a0a08', '#5a1a0c'] : M.sky); if (!o.noMoon) { glow(g, E.W * 0.8, E.H * 0.18, 260, '#9aa8d8', 0.2 * (o.lights ?? 1)); } });
  layer(g, cam, 0.12, g => cloudBank(g, t, { y: E.H * 0.18, h: 220, count: 14, color: o.redSky ? '#2a0a08' : '#101626', seed: 33, drift: 12 }));
  const L = o.lights ?? 1, sp = o.split || 0;
  for (const [d, seed, hy, hmin, hmax, sh] of [[0.25, 5, -230, 60, 200, -0.3], [0.45, 7, -120, 90, 280, -0.15], [0.7, 9, 0, 120, 360, 0]]) {
    layer(g, cam, d, g => {
      g.save();
      if (sp) { // fendas: cada terço desliza e afunda
        for (let p = 0; p < 3; p++) { g.save(); const cx0 = -E.W + p * E.W * 1.33, cx1 = cx0 + E.W * 1.33; g.beginPath(); g.rect(cx0, -E.H, cx1 - cx0, E.H * 4); g.clip(); g.translate((p - 1) * 40 * sp, (p === 1 ? 50 : -10 + p * 30) * sp); g.rotate((p - 1) * 0.02 * sp);
          houses(g, { y: GY + hy, color: shade(M.wall, sh - 0.1), win: M.practical, seed, hMin: hmin, hMax: hmax, lit: 0.22 * L }); g.restore(); }
      } else houses(g, { y: GY + hy, color: shade(M.wall, sh - 0.1), win: M.practical, seed, hMin: hmin, hMax: hmax, lit: 0.22 * L });
      g.restore();
    });
  }
  layer(g, cam, 0.85, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, [shade(M.floor, 0), shade(M.floor, -0.6)]); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  return { GY, M };
}

// ---------- seres das trevas (silhuetas) ----------
// cabeça de dragão de perfil voltada para +x; mouth 0..1 abre a mandíbula
export function dragon(g, x, y, s, t, o = {}) {
  const ink = S().ink, rim = o.rim || '#c83a2a', m = o.mouth ?? 0.5;
  const shape = (col) => { g.fillStyle = col; g.beginPath();
    g.moveTo(-700, 420); g.quadraticCurveTo(-520, 120, -300, 40); // pescoço
    g.quadraticCurveTo(-220, -60, -140, -110); g.lineTo(-180, -250); g.lineTo(-90, -130); g.lineTo(-60, -300); g.lineTo(-20, -130); // chifres
    g.quadraticCurveTo(120, -110, 300, -40); g.lineTo(330, -10 - m * 10); // focinho superior
    g.lineTo(120, 10 + m * 20); g.lineTo(300, 40 + m * 90); g.quadraticCurveTo(120, 120 + m * 70, -80, 120); // mandíbula
    g.quadraticCurveTo(-200, 220, -360, 420); g.closePath(); g.fill(); };
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(rim); g.save(); g.translate(-6, 6); shape(ink); g.restore();
  // dentes e olho
  g.fillStyle = alpha('#e8d6b0', 0.5); for (let i = 0; i < 6; i++) poly(g, [[140 + i * 30, 14 + m * 22 + i * 3], [152 + i * 30, 34 + m * 22], [162 + i * 30, 16 + m * 24 + i * 3]], alpha('#e8d6b0', 0.4));
  glow(g, 60, -70, 60, '#ff3a1a', 0.8); circle(g, 60, -70, 10, '#ffd0a0');
  g.restore();
  return [x + 320 * s, y + (20 + m * 50) * s];   // boca
}
// besta com chifres (silhueta de fera) — cabeça voltada para +x
export function beast(g, x, y, s, t, o = {}) {
  const ink = S().ink, rim = o.rim || '#c83a2a';
  const shape = (col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-380, 300); g.quadraticCurveTo(-300, -40, -80, -60); g.lineTo(-60, -200); g.lineTo(-30, -70); g.lineTo(10, -230); g.lineTo(30, -70); g.lineTo(80, -190); g.lineTo(90, -60); g.quadraticCurveTo(220, -40, 250, 20); g.lineTo(150, 60); g.quadraticCurveTo(60, 140, 40, 300); g.closePath(); g.fill(); };
  g.save(); g.translate(x, y); g.scale(s, s); shape(rim); g.save(); g.translate(-5, 5); shape(ink); g.restore(); glow(g, 150, -10, 40, '#ff3a1a', 0.8); circle(g, 150, -10, 7, '#ffd0a0'); g.restore();
  return [x + 245 * s, y + 30 * s];
}
// espírito maligno: fumaça escura que serpenteia da boca (k = quanto saiu)
export function smoke(g, x, y, t, o = {}) {
  const { k = 1, dir = 1, len = 600, color = '#3a5a2a', seed = 5, rise = -0.4, n = 3 } = o; const r = rng(seed);
  for (let j = 0; j < n; j++) {
    const ph = r() * 6, amp = 40 + r() * 50, ang = rise + (j - (n - 1) / 2) * 0.35;
    for (let i = 0; i < 36; i++) { const u = (i / 35) * k; if (u <= 0) continue; const d = u * len, px = x + Math.cos(ang) * d * dir + Math.sin(u * 6 + t * 2 + ph) * amp * u, py = y + Math.sin(ang) * d + Math.cos(u * 5 + t * 1.6 + ph) * amp * 0.6 * u;
      const rad = 14 + u * 50; g.fillStyle = radGrad(g, px, py, 0, rad, [alpha('#050806', 0.55 * (1 - u * 0.6)), alpha(color, 0.16 * (1 - u * 0.5)), alpha(color, 0)]); g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill(); }
    // "olho" frio na ponta
    const u = k, d = u * len, px = x + Math.cos(ang) * d * dir + Math.sin(u * 6 + t * 2 + ph) * amp * u, py = y + Math.sin(ang) * d + Math.cos(u * 5 + t * 1.6 + ph) * amp * 0.6 * u;
    if (k > 0.4) glow(g, px, py, 30, '#9aff6a', 0.25 * k);
  }
}
// coroa sobre a cabeça de um robed (head = [x,y], r)
export function crown(g, head, r, o = {}) {
  const [x, y] = head, c = o.color || '#e8c070'; g.save(); g.translate(x, y - r * 0.85); if (o.rot) g.rotate(o.rot);
  poly(g, [[-r * 0.85, 0], [-r * 0.85, -r * 0.7], [-r * 0.45, -r * 0.3], [0, -r * 0.9], [r * 0.45, -r * 0.3], [r * 0.85, -r * 0.7], [r * 0.85, 0]], c);
  glow(g, 0, -r * 0.4, r * 1.6, c, 0.25); g.restore();
}

// letreiro de taça: "1ª TAÇA" + referência
export function bowlTitle(g, T, n, at, ref, o = {}) {
  impact(g, T, { str: `${n}ª TAÇA`, at, dur: o.dur ?? 1.9, x: o.x ?? E.W * 0.68, y: o.y ?? E.H * 0.2, size: o.size ?? 104, color: '#f4e2b0', shade: 0.6 });
  refLabel(g, T, { str: ref, at: at + 0.2, dur: o.refDur ?? 2.2, x: (o.x ?? E.W * 0.68) - 190, y: (o.y ?? E.H * 0.2) + 105, size: 34 });
}

export { impact, refLabel, robed, RP, rpAt, shafts, cloudBank, embers };
