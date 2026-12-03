// hud.js — camada 2D sobre as cenas: cartões de DIA (título de missão), mini-mapa, efeito de viagem no tempo, cartão final.
import { E, clamp, ease, prog, lerp, text, alpha, glow, rng, noise } from '/engine/core.js';

const DAYS = [['DIA 1', 8.42], ['DIA 2', 23.95], ['DIA 7', 39.62], ['DIA 30', 56.85]];
export function missionText(g, str, x, y, size, o = {}) {
  const { color = '#ffd23a', a = 1, sc = 1, stroke = size * 0.16 } = o;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sc, sc);
  text(g, str, 6, 8, { size, font: 'Playfair Display', weight: 900, color: 'rgba(0,0,0,.55)', stroke: stroke, strokeColor: 'rgba(0,0,0,.55)', spacing: 4 });
  text(g, str, 0, 0, { size, font: 'Playfair Display', weight: 900, color, stroke, strokeColor: '#0a0a0a', spacing: 4 });
  g.restore();
}
export function dayCard(g, T) {
  for (const [label, t0] of DAYS) {
    const lt = T - t0; if (lt < 0 || lt > 1.55) continue;
    const kin = ease.outBack(prog(lt, 0, 0.32)), kout = ease.in(prog(lt, 1.2, 1.55));
    g.save(); g.fillStyle = `rgba(0,0,0,${0.28 * (1 - kout) * prog(lt, 0, 0.2)})`; g.fillRect(0, E.H * 0.36, E.W, E.H * 0.2); g.restore();
    missionText(g, label, E.W / 2 - kout * 260, E.H * 0.46, 190, { sc: lerp(1.6, 1, kin), a: clamp(prog(lt, 0, 0.15)) * (1 - kout) });
  }
}
// mini-mapa (sem texto): ruas girando, seta do jogador no centro
export function minimap(g, t, rot = 0, a = 1) {
  const cx = 170, cy = E.H - 170, R = 112; g.save(); g.globalAlpha *= a;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.closePath(); g.fillStyle = 'rgba(20,24,22,.72)'; g.fill(); g.save(); g.clip();
  g.translate(cx, cy); g.rotate(rot + t * 0.05); g.translate(0, (t * 14) % 60);
  g.fillStyle = 'rgba(150,150,140,.85)'; for (let i = -4; i <= 4; i++) { g.fillRect(i * 60 - 5, -260, 10, 520); g.fillRect(-260, i * 60 - 5, 520, 10); }
  g.fillStyle = 'rgba(90,140,80,.7)'; g.fillRect(25, -95, 30, 30); g.fillRect(-95, 25, 30, 30);
  g.fillStyle = 'rgba(80,150,220,.7)'; g.fillRect(-160, -160, 70, 50);
  g.restore();
  g.lineWidth = 7; g.strokeStyle = '#0a0a0a'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(cx, cy, R - 5, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 17); g.lineTo(cx + 12, cy + 13); g.lineTo(cx, cy + 6); g.lineTo(cx - 12, cy + 13); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(cx + R * Math.sin(1.1 + rot), cy - R * Math.cos(1.1 + rot), 9, 0, 7); g.fill(); g.stroke();
  g.restore();
}
// linhas de velocidade radiais (viagem no tempo)
export function warp(g, t, k = 1, col = '#ffd8a0') {
  const r = rng(7); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, sp = 0.6 + r() * 1.4, ph = (r() + t * sp) % 1; const d0 = 80 + ph * ph * 1400, d1 = d0 + 40 + ph * 260 * k;
    g.strokeStyle = alpha(i % 3 ? col : '#9ad8ff', 0.5 * k * ph); g.lineWidth = 2 + ph * 5; g.beginPath(); g.moveTo(E.W / 2 + Math.cos(a) * d0, E.H / 2 + Math.sin(a) * d0); g.lineTo(E.W / 2 + Math.cos(a) * d1, E.H / 2 + Math.sin(a) * d1); g.stroke(); }
  g.restore();
}
export function flashOut(g, lt, dur, len = 0.45) { const k = prog(lt, dur - len, dur); if (k > 0) { g.save(); g.fillStyle = `rgba(255,248,230,${k * k})`; g.fillRect(0, 0, E.W, E.H); g.restore(); } }
// cartão final "ANOS 90 OU 2026?"
export function finalCard(g, T) {
  const a1 = prog(T, 75.55, 75.85), a2 = prog(T, 76.4, 76.6), a3 = prog(T, 77.9, 78.2);
  if (a1 <= 0) return; const y = E.H * 0.8;
  g.save(); g.fillStyle = `rgba(0,0,0,${0.35 * a1})`; g.fillRect(0, y - 130, E.W, 250); g.restore();
  missionText(g, 'ANOS 90', E.W * 0.27, y, 150, { color: '#ff9a2a', a: a1, sc: lerp(1.4, 1, ease.outBack(a1)) });
  if (a2 > 0) missionText(g, 'OU', E.W * 0.5, y, 110, { color: '#ffffff', a: a2, sc: lerp(1.5, 1, ease.outBack(a2)) });
  if (a3 > 0) missionText(g, '2026?', E.W * 0.73, y, 150, { color: '#5ae0ff', a: a3, sc: lerp(1.4, 1, ease.outBack(a3)) });
}
export function hud(g, info, o = {}) {
  const T = info.globalT;
  if (o.map) minimap(g, T, o.mapRot || 0, o.mapA ?? 1);
  dayCard(g, T);
}
