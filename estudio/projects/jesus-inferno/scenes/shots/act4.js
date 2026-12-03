// act4.js — CENA 8 (a revelação), CENA 9 (a vitória), CENA 10 (encerramento)
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { JESUS, RP, rpAt, robed, shafts, cloudBank, land, jesus, soul, souls, cavern, gates, tomb, desk, candle, codex, shackle, GOLD, HOLY, SOUL, fade } from '../kit.js';
import { scroll } from './_util.js';

// j27 — "Mas o que isso significa?": silhueta de Jesus no portão aberto, pausa de mistério
registerShot('j27', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.12, 1.18, u), x: lerp(0, -20, u) };
  const { GY, CX } = gates(g, t, cam, { open: 0.8, burst: 0.45, light: 0.4 });
  layer(g, cam, 0.9, g => jesus(g, t, { x: CX, y: GY + 60, s: 1.15, facing: 1, pose: RP.stand, rimC: HOLY, halo: 1 }));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35, speed: 15 });
} });

// j28 — interpretação antiga: Jesus caminha entre a multidão na mansão dos mortos
registerShot('j28', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(u)), x: lerp(-90, 90, ease.inOut(u)) };
  const w = ease.inOut(prog(t, 0, 4));
  const { GY } = cavern(g, t, cam, { seed: 41, warm: 0.3 + 0.3 * w, lx: 0.5, ly: 0.34, gy: 50 });
  souls(g, t, cam, { x0: -150, x1: E.W * 0.36, y: GY + 30, rows: 2, s: 0.8, seed: 31, facing: 1, light: 0.3 + 0.4 * w });
  souls(g, t, cam, { x0: E.W * 0.64, x1: E.W + 150, y: GY + 30, rows: 2, s: 0.8, seed: 33, facing: -1, light: 0.3 + 0.4 * w });
  layer(g, cam, 0.9, g => jesus(g, t, { x: E.W * lerp(0.42, 0.52, u), y: GY + 50, s: 1.2, facing: 1, pose: RP.stand, walk: t * 3.4, halo: 1.3 }));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.3, speed: 15 });
} });

// j29 — anunciar a vitória: Jesus ergue o braço, uma luz celestial intensa surge ao fundo
registerShot('j29', { draw(g, t, info) {
  const u = t / info.dur, burst = ease.out(prog(t, 1.0, 1.8)), cam = { z: lerp(1.08, 1.0, ease.out(u)), y: lerp(20, -10, u) };
  const { GY, lx, ly } = cavern(g, t, cam, { seed: 41, warm: 0.6 + 0.4 * burst, lx: 0.5, ly: 0.3 });
  layer(g, cam, 0.2, g => { glow(g, lx, ly, 600 + 1200 * burst, HOLY, 0.2 + 0.5 * burst); shafts(g, lx, ly, { count: 16, spread: Math.PI * 2, color: GOLD, a: 0.06 + 0.12 * burst, t, len: E.W, seed: 3 }); });
  souls(g, t, cam, { x0: -100, x1: E.W + 100, y: GY + 150, rows: 2, s: 1.0, seed: 51, light: 0.5 + 0.5 * burst, lx: E.W / 2 });
  layer(g, cam, 0.95, g => jesus(g, t, { x: E.W * 0.5, y: GY - 10, s: 1.35, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.9, 'throw']], 0.5), rimC: HOLY, halo: 1 + burst }));
  FX.dust(g, t, { count: 60, color: '#fff2d0', a: 0.4, speed: 25 });
} });

// j30 — libertar os justos: correntes caem, as almas sobem em fila em direção à luz
registerShot('j30', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.06, ease.inOut(u)), y: lerp(30, -40, ease.inOut(u)) };
  const { GY } = cavern(g, t, cam, { seed: 51, warm: 1, lx: 0.72, ly: 0.18 });
  // caminho de luz em diagonal subindo
  layer(g, cam, 0.6, g => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, E.W * 0.1, GY, E.W * 0.75, E.H * 0.18, [alpha(GOLD, 0.05), alpha(HOLY, 0.3)]); g.beginPath(); g.moveTo(E.W * 0.0, GY + 80); g.lineTo(E.W * 0.3, GY + 80); g.lineTo(E.W * 0.76, E.H * 0.2); g.lineTo(E.W * 0.68, E.H * 0.2); g.closePath(); g.fill(); g.restore(); });
  layer(g, cam, 0.8, g => {
    for (let i = 0; i < 9; i++) { const k = ((t * 0.18 + i / 9) % 1), x = lerp(E.W * 0.12, E.W * 0.71, k), y = lerp(GY + 60, E.H * 0.22, k), s = lerp(0.9, 0.15, k);
      soul(g, t, { x, y, s, i: i + 4, facing: 1, pose: RP.lookUp, rim: GOLD, dir: [0.6, -1], a: 0.9 * (1 - k * 0.6) }); }
  });
  // correntes caindo no primeiro plano
  layer(g, cam, 1.1, g => { const r = rng(3); for (let i = 0; i < 5; i++) { const t0 = 0.05 + i * 0.12, lt = Math.max(0, t - t0); const y = E.H * 0.1 + r() * 200 + 900 * lt * lt; shackle(g, E.W * (0.15 + r() * 0.75), Math.min(y, E.H * 0.95), 2.2, r() * 3 + lt * 3, '#8a8090'); } });
  FX.dust(g, t, { count: 60, color: '#fff2d0', a: 0.4, speed: 30 });
} });

// j31 — outras tradições: mesa com vários rolos e códices à luz de velas, câmera desliza
registerShot('j31', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: 1.08, x: lerp(220, -220, ease.inOut(u)) };
  const { TY } = desk(g, t, cam, { ty: 0.4 });
  layer(g, cam, 0.95, g => {
    codex(g, t, E.W * 0.22, TY + 300, 640, { seed: 41 });
    scroll(g, t, E.W * 0.62, TY + 250, 560, 1, { h: 200, seed: 43 });
    scroll(g, t, E.W * 0.95, TY + 380, 420, 0.8, { h: 160, seed: 45 });
    codex(g, t, E.W * 1.25, TY + 300, 520, { seed: 47 });
    for (const [x, s, sd] of [[-0.12, 1.4, 1], [0.42, 1.1, 2], [0.8, 1.6, 3], [1.1, 1.2, 4], [1.45, 1.4, 5]]) candle(g, E.W * x, TY + 170, t, s, sd);
  });
  FX.dust(g, t, { count: 45, color: '#ffd8a8', a: 0.35 });
} });

// j32 — mensagem central: túmulo fechado ao amanhecer, luz nas frestas da pedra
registerShot('j32', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), x: lerp(-30, 0, u) };
  tomb(g, t, cam, { sky: 'dawn', light: lerp(0.3, 0.8, u), sunX: 0.85, sunY: 0.5, inner: lerp(0.2, 1, ease.in(u)) });
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3, speed: 30 });
} });

// j33 — a morte não conseguiu deter Jesus: a pedra rola, raios de luz atravessam a entrada
registerShot('j33', { draw(g, t, info) {
  const u = t / info.dur, roll = ease.inOut(prog(t, 0.0, 1.4)), cam = { z: lerp(1.08, 1.0, ease.out(u)) };
  const [sx, sy] = shake(t, t < 1.4 ? 6 : 6 * (1 - prog(t, 1.4, 2.2)), 8);
  g.save(); g.translate(sx, sy);
  tomb(g, t, cam, { sky: 'dawn', light: 0.8, sunX: 0.85, sunY: 0.5, roll, inner: 0.6 + 0.4 * roll });
  g.restore();
  FX.dust(g, t, { count: 60, color: '#fff2d0', a: 0.4, speed: 40 });
} });

// j34 — Ele entrou no domínio da morte: Jesus caminha na escuridão, sua luz abre caminho
registerShot('j34', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), x: lerp(40, -40, u) };
  const { GY } = cavern(g, t, cam, { seed: 61, warm: 0.15, lx: 0.5, ly: 0.45 });
  veil(g, '#000', 0.35);
  layer(g, cam, 1, g => { glow(g, E.W * 0.5, GY - 150, 700, GOLD, 0.35); jesus(g, t, { x: E.W * 0.5, y: GY + 100, s: 1.6, facing: 1, pose: RP.stand, walk: t * 4, halo: 1.6 }); });
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3, speed: 15 });
} });

// j35 — e ressuscitou vitorioso: Jesus sai do túmulo para uma paisagem majestosa
registerShot('j35', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.15, 1.0, ease.out(u)), y: lerp(40, 0, u) };
  const { GY, tx } = tomb(g, t, cam, { sky: 'dawn', light: 1, sunX: 0.85, sunY: 0.45, roll: 1, inner: 1 });
  layer(g, cam, 0.9, g => jesus(g, t, { x: tx + lerp(-20, 60, ease.out(u)), y: GY - 6, s: 1.25, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.8, 'lookUp']], 0.8), rimC: HOLY, dir: [0.5, -1], halo: 1.6 }));
  if (t < 0.5) veil(g, '#fff6e0', 0.6 * (1 - t / 0.5), 'lighter');
  FX.dust(g, t, { count: 60, color: '#fff2d0', a: 0.4, speed: 40 });
} });

// colina do amanhecer
function dawnHill(g, t, cam, o = {}) {
  const { GY } = land(g, t, cam, { sky: 'golden', light: 1.1, sunX: o.sunX ?? 0.5, sunY: o.sunY ?? 0.52, gy: 60 });
  const hx = E.W * (o.hx ?? 0.5), hy = GY - (o.hh ?? 120);
  layer(g, cam, 0.85, g => { g.fillStyle = '#0c0806'; g.beginPath(); g.moveTo(hx - 1300, E.H + 100); g.quadraticCurveTo(hx, hy - (o.hh ?? 120), hx + 1300, E.H + 100); g.closePath(); g.fill(); g.strokeStyle = alpha(GOLD, 0.35); g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 500, hy + 140); g.quadraticCurveTo(hx, hy - 30, hx + 500, hy + 140); g.stroke(); });
  return { GY, hx, hy: hy + 2 };
}

// j36 — Jesus não foi derrotado: Jesus ressuscitado na colina, sol nascendo
registerShot('j36', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(u)), x: lerp(-60, 0, ease.inOut(u)) };
  const { hx, hy } = dawnHill(g, t, cam, { sunX: 0.55, sunY: lerp(0.6, 0.52, u) });
  layer(g, cam, 0.85, g => jesus(g, t, { x: hx - 20, y: hy, s: 1.0, facing: 1, pose: RP.stand, rimC: HOLY, dir: [0.5, -1], halo: 1.2 }));
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3, speed: 30 });
} });

// j37 — Ele venceu: mais perto, Jesus abre os braços, raios de sol atrás dele
const OPEN = { lean: -0.04, drop: -6, hF: [86, -160], hB: [-70, -160], k: 1 };
registerShot('j37', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), y: lerp(20, -20, u) };
  const sky = lerp(0.55, 0.45, u);
  const { GY } = land(g, t, cam, { sky: 'golden', light: 1.3, sunX: 0.5, sunY: sky, gy: 140 });
  layer(g, cam, 0.5, g => { FX.sun(g, E.W * 0.5, E.H * sky, 70); shafts(g, E.W * 0.5, E.H * sky, { count: 18, spread: Math.PI * 2, color: GOLD, a: 0.1, t, len: E.W, seed: 9 }); });
  const k = ease.inOut(prog(t, 0.3, 1.6));
  layer(g, cam, 1, g => { g.fillStyle = '#0c0806'; g.beginPath(); g.moveTo(-100, E.H + 50); g.quadraticCurveTo(E.W * 0.5, E.H * 0.62, E.W + 100, E.H + 50); g.closePath(); g.fill();
    jesus(g, t, { x: E.W * 0.5, y: E.H * 0.86, s: 1.9, facing: 1, pose: { lean: lerp(0, OPEN.lean, k), drop: lerp(0, OPEN.drop, k), hF: [lerp(16, 86, k), lerp(-104, -160, k)], hB: [lerp(-12, -70, k), lerp(-104, -160, k)], k: 1 }, rimC: HOLY, dir: [0, -1], halo: 1.6 }); });
  if (t > 1.6 && t < 2.2) veil(g, '#fff2d0', 0.15 * (1 - prog(t, 1.6, 2.2)), 'lighter');
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35, speed: 25 });
} });

// j38 — grande plano: horizonte dourado, Jesus pequeno na colina; câmera recua
registerShot('j38', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.15, 1.0, ease.out(u)), x: lerp(0, 30, u) };
  const { hx, hy } = dawnHill(g, t, cam, { sunX: 0.68, sunY: 0.48, hx: 0.36, hh: 70 });
  layer(g, cam, 0.85, g => jesus(g, t, { x: hx, y: hy + 40, s: 0.5, facing: 1, pose: RP.stand, rimC: HOLY, dir: [0.6, -1], halo: 1.2 }));
  FX.dust(g, t, { count: 40, color: '#ffe2b0', a: 0.3, speed: 30 });
} });

// j39 — sol pleno no horizonte, a câmera sobe; final suave
registerShot('j39', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.06, u), y: lerp(0, -80, ease.inOut(u)) };
  const { hx, hy } = dawnHill(g, t, cam, { sunX: 0.5, sunY: lerp(0.48, 0.4, u), hx: 0.5, hh: 90 });
  layer(g, cam, 0.5, g => { FX.sun(g, E.W * 0.5, E.H * lerp(0.48, 0.4, u), 60); });
  layer(g, cam, 0.85, g => jesus(g, t, { x: hx, y: hy + 20, s: 0.75, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.6, 'lookUp']], 1), rimC: HOLY, dir: [0, -1], halo: 1.4 }));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.35, speed: 20 });
} });
