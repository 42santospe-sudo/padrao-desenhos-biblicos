// act2.js — CENA 3 (o Credo) e CENA 4 (o detalhe: Hades / Sheol)
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { JESUS, DISCIPLE, RP, rpAt, robed, shafts, cloudBank, embers, oilLamp, jesus, soul, souls, cavern, descent, desk, candle, codex, GOLD, HOLY, SOUL, EMBER, fade } from '../kit.js';

// j07 — manuscrito antigo aberto sobre mesa de madeira, velas
registerShot('j07', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.12, ease.inOut(u)), x: lerp(-30, 10, u), r: 0.015 };
  const { TY } = desk(g, t, cam, { ty: 0.42 });
  layer(g, cam, 0.95, g => { codex(g, t, E.W * 0.47, TY + 290, 1040, { seed: 11, turn: lerp(1, 0, ease.out(prog(t, 0, 1.1))) }); candle(g, E.W * 0.13, TY + 250, t, 1.5, 1); candle(g, E.W * 0.86, TY + 210, t, 1.7, 7); candle(g, E.W * 0.92, TY + 260, t, 1.2, 9); });
  FX.dust(g, t, { count: 45, color: '#ffd8a8', a: 0.35 });
} });

// j08 — catacumba: fiéis encapuzados em oração, lamparinas e fileiras de velas
registerShot('j08', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.04, 1.0, ease.out(u)), x: lerp(50, -30, ease.inOut(u)) };
  const M = mood('interiorWarm'), GY = E.H * 0.8;
  backdrop(g, ['#0a0604', '#1e140c']);
  layer(g, cam, 0.4, g => {
    g.fillStyle = '#2a1e16'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    // nichos em arco na parede
    for (let i = -3; i < 9; i++) { const x = i * 300 + 60; g.fillStyle = '#120c08'; g.beginPath(); g.moveTo(x - 90, GY - 140); g.lineTo(x - 90, GY - 380); g.arc(x, GY - 380, 90, Math.PI, 0); g.lineTo(x + 90, GY - 140); g.closePath(); g.fill(); oilLamp(g, x - 18, GY - 160, t, i + 20); }
  });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#2a1c12', '#060402']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    for (let i = 0; i < 22; i++) candle(g, E.W * 0.08 + i * 82, GY + 40 + (i % 2) * 14, t, 0.55, i + 3); });
  layer(g, cam, 1, g => { [0.2, 0.36, 0.52, 0.68, 0.84].forEach((x, i) => robed(g, { x: E.W * x, y: E.H + 120, s: 2.0, facing: i < 2 ? 1 : -1, pose: i % 2 ? RP.pray : RP.bow, who: DISCIPLE(i + 1), rim: { color: '#ffbe6a', dir: [0, -1], w: 5 }, dim: 0.1 })); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.3 });
} });

// j09 — Jesus desce a escadaria de pedra para a névoa da mansão dos mortos
registerShot('j09', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.1, ease.inOut(u)), y: lerp(-30, 30, u) };
  const { VX, VY } = descent(g, t, cam, { vy: 0.58, light: 1 });
  const k = lerp(0.62, 0.3, ease.inOut(u)), y = lerp(VY, E.H * 1.25, Math.pow(k, 1.6)), s = lerp(0.1, 2.6, Math.pow(k, 1.6));
  layer(g, cam, 0.8, g => jesus(g, t, { x: VX + 20, y, s, facing: -1, pose: RP.stand, walk: t * 4.2, rimC: GOLD, dir: [0.3, -1] }));
  layer(g, cam, 0.9, g => FX.fog(g, VY - 60, 300, '#2a3248', 0.45));
  FX.dust(g, t, { count: 50, color: '#ffe2b0', a: 0.3, speed: 20 });
} });

// j10 — close: páginas antigas virando, chama de vela
registerShot('j10', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.25, 1.4, ease.inOut(u)), x: lerp(60, -40, u), r: -0.03 };
  const { TY } = desk(g, t, cam, { ty: 0.3 });
  layer(g, cam, 0.95, g => { codex(g, t, E.W * 0.5, TY + 360, 1200, { seed: 21, fade: 0.9, turn: (t * 0.9) % 1 }); });
  blurLayer(g, 10, g => candle(g, E.W * 0.12, E.H * 0.95, t, 3.2, 5), cam, 1.4);
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// j11 — "desceu ao inferno": abismo escuro, brilho vermelho distante, a câmera mergulha
registerShot('j11', { draw(g, t, info) {
  const u = t / info.dur, z = lerp(1.0, 1.5, ease.in(u));
  const [sx, sy] = shake(t, t < 0.5 ? 10 * (1 - t / 0.5) : 2, 11);
  g.save(); g.translate(sx, sy);
  backdrop(g, ['#020103', '#0a0204', '#2a0806']);
  g.save(); g.translate(E.W / 2, E.H * 0.6); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.6);
  glow(g, E.W / 2, E.H * 0.95, 900, '#ff3a10', 0.35); glow(g, E.W / 2, E.H * 0.95, 260, '#ff8a3a', 0.4);
  // paredes do abismo em anéis
  for (let i = 0; i < 9; i++) { const k = i / 8, rx = lerp(1400, 160, k), ry = lerp(700, 70, k), y = lerp(E.H * 0.2, E.H * 0.92, Math.pow(k, 0.8)); g.strokeStyle = alpha(mix('#2a1a1a', '#ff5a2a', k * 0.6), 0.5); g.lineWidth = lerp(60, 6, k); g.beginPath(); g.ellipse(E.W / 2, y, rx, ry, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
  embers(g, t, { count: 70, area: [0, 0, E.W, E.H], color: '#ff7a2a', speed: -90 });
  g.restore();
  veil(g, '#000', 0.25 * (1 - u));
} });

// j12 — "um detalhe": a câmera aproxima de uma linha do manuscrito que brilha em dourado
registerShot('j12', { draw(g, t, info) {
  const u = t / info.dur, z = lerp(1.0, 2.0, ease.inOut(u));
  const tx = E.W * 0.67, ty = E.H * 0.5;
  const cam = { z, x: lerp(0, (tx - E.W / 2) * 0.9, ease.inOut(u)), y: lerp(0, 30, u) };
  const { TY } = desk(g, t, cam, { ty: 0.22 });
  layer(g, cam, 1, g => codex(g, t, E.W * 0.5, E.H * 0.6, 1300, { seed: 31, hi: 16, hiA: ease.inOut(prog(t, 0.6, 1.6)) }));
  layer(g, cam, 1, g => candle(g, E.W * 0.1, E.H * 0.45, t, 1.4, 3));
  veil(g, '#000', 0.25 * ease.inOut(prog(t, 0.8, 2.4)));
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
} });

// j13 — chamas vermelhas que esfriam e viram névoa azul-cinza ("não necessariamente castigo eterno")
registerShot('j13', { draw(g, t, info) {
  const u = t / info.dur, cool = ease.inOut(prog(t, 1.6, 3.8)), cam = { z: lerp(1.08, 1.0, ease.out(u)), y: lerp(20, -20, u) };
  backdrop(g, [mix('#1a0402', '#06080e', cool), mix('#3a0a04', '#121828', cool), mix('#6a1a08', '#2a3248', cool)]);
  layer(g, cam, 0.3, g => { glow(g, E.W / 2, E.H, 1100, mix('#ff3a10', '#6a7aa8', cool), 0.35); });
  layer(g, cam, 0.6, g => {
    const r = rng(7);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const x = r() * E.W * 1.2 - E.W * 0.1, h = (180 + r() * 320) * (1 - cool * 0.85), wv = noise(t * 3 + i, i) * 30, a = (0.35 + 0.3 * r()) * (1 - cool * 0.7);
      const c1 = mix('#ffd080', '#c8d2f0', cool), c2 = mix('#ff4a10', '#3a4a6a', cool);
      g.fillStyle = radGrad(g, x, E.H, 0, h, [alpha(c1, a), alpha(c2, a * 0.6), alpha(c2, 0)]); g.beginPath(); g.ellipse(x + wv, E.H - h * 0.3, 60 + r() * 50, h, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    for (let i = 0; i < 4; i++) FX.fog(g, E.H * (0.45 + i * 0.12), 260, '#6a7aa8', 0.28 * cool);
  });
  layer(g, cam, 0.9, g => { g.fillStyle = '#030204'; g.beginPath(); g.moveTo(-E.W, E.H); for (let x = -E.W; x <= E.W * 2; x += 60) g.lineTo(x, E.H * 0.9 + noise(x * 0.005, 2) * 30); g.lineTo(E.W * 2, E.H * 2); g.lineTo(-E.W, E.H * 2); g.closePath(); g.fill(); });
  embers(g, t, { count: Math.round(80 * (1 - cool)), color: '#ff7a2a', speed: 90 });
  FX.dust(g, t, { count: Math.round(60 * cool), color: '#c8d2f0', a: 0.3, speed: 20 });
} });

// j14 — o Hades / Sheol: reino subterrâneo imenso, cavernas, névoa, silhuetas ao longe
registerShot('j14', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: lerp(1.0, 1.08, ease.inOut(u)), x: lerp(-60, 40, ease.inOut(u)) };
  const { GY } = cavern(g, t, cam, { seed: 5, ly: 0.4 });
  souls(g, t, cam, { x0: E.W * 0.2, x1: E.W * 0.82, y: GY - 40, rows: 3, s: 0.42, seed: 4, lx: E.W * 0.5 });
  FX.dust(g, t, { count: 50, color: '#b8c6e8', a: 0.25, speed: 12 });
} });

// j15 — a morada dos mortos: panorâmica lenta sobre almas que esperam
registerShot('j15', { draw(g, t, info) {
  const u = t / info.dur, cam = { z: 1.05, x: lerp(120, -120, ease.inOut(u)) };
  const { GY } = cavern(g, t, cam, { seed: 8, gy: 60, ly: 0.32, lx: 0.6 });
  souls(g, t, cam, { x0: -200, x1: E.W + 200, y: GY + 120, rows: 3, s: 0.95, seed: 12, lx: E.W * 0.6 });
  layer(g, cam, 1, g => FX.fog(g, GY - 100, 300, '#2a3248', 0.35));
  FX.dust(g, t, { count: 50, color: '#b8c6e8', a: 0.25, speed: 10 });
} });
