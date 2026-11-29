// act3.js — CENA 3: as palavras de Jesus (0:30–0:50)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { upperRoom, table, oilLamp, street, groundY } from '../sets/sets.js';
import { JUDAS, JESUS, DISCIPLE, RP, rpAt, robed, profile, impact, refLabel, embers, shafts } from '../cast.js';

const WARM = '#ffbe6a', COLD = '#9fb2e0';

// seated row behind the table: returns nothing; jesusPose lets him gesture
function supper(g, t, GY, o = {}) {
  const M = mood('interiorWarm'), s = o.s || 0.85, cx = o.cx ?? E.W / 2, gap = o.gap || 150, ty = GY - 70 * s;
  const seats = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  for (const i of seats) {
    const x = cx + i * gap * s / 0.85, isJ = i === 0, isJudas = i === 6;
    const who = isJ ? JESUS : isJudas ? JUDAS : DISCIPLE(i + 5);
    const facing = isJ ? 1 : i < 0 ? 1 : -1;
    const pose = isJ ? (o.jesusPose || RP.sit) : isJudas ? RP.sitBow : (i % 2 ? RP.sit : RP.sitBow);
    robed(g, { x, y: GY - 20 * s, s, facing, pose, who, rim: { color: isJudas ? COLD : WARM, dir: isJudas ? [1, -0.5] : [0, -1] }, dim: isJudas ? 0.3 : 0, glowA: isJ ? 1.6 : 0 });
  }
  table(g, cx - 6.3 * gap * s / 0.85, cx + 6.6 * gap * s / 0.85, ty, t, M);
  for (const i of [-4, -1.5, 1.5, 4]) oilLamp(g, cx + i * gap * s / 0.85, ty - 2, t, i * 3 + 7);
}

// s13 — the upper room establishing; MATEUS 26:24
registerShot('s13', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.07, ease.inOut(t / info.dur)), x: lerp(-40, 0, ease.inOut(t / info.dur)) };
  const { GY } = upperRoom(g, t, cam);
  layer(g, cam, 1, g => supper(g, t, GY + 40, { s: 0.75 }));
  FX.dust(g, t, { count: 50, color: '#ffd8a8', a: 0.3 });
  refLabel(g, info.globalT, { str: 'MATEUS 26:24', at: 30.7, dur: 1.4 });
} });

// s14 — Jesus at the centre speaks among the disciples
registerShot('s14', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.02, 1.1, ease.inOut(t / info.dur)), y: -10 };
  const { GY } = upperRoom(g, t, { x: 0, z: 1.15 });
  layer(g, cam, 1, g => supper(g, t, GY + 230, { s: 1.45, gap: 190, jesusPose: rpAt(t, [[0, 'sit'], [0.4, 'bless'], [3.2, 'sit']], 0.6) }));
  layer(g, cam, 1, g => { glow(g, E.W / 2, GY - 250, 360, '#ffe2a8', 0.16); shafts(g, E.W / 2, -100, { count: 5, spread: 0.3, color: '#ffe2a8', a: 0.06, t, len: E.H * 1.2 }); });
  FX.dust(g, t, { count: 50, color: '#ffd8a8', a: 0.35 });
} });

// s15 — Judas at the end of the table, half in shadow; Jesus soft in the background
registerShot('s15', { draw(g, t, info) {
  const cam = { z: lerp(1.04, 1.12, ease.inOut(t / info.dur)), x: lerp(0, 30, t / info.dur) };
  blurLayer(g, 10, g => { const { GY } = upperRoom(g, t, { x: -300, z: 1.1 }); supper(g, t, GY + 120, { s: 1.0, cx: E.W * 0.15, gap: 160 }); }, cam, 0.5);
  veil(g, '#05060a', 0.35);
  const GY = groundY();
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.62, y: GY + 80, s: 2.4, facing: -1, pose: RP.sitBow, who: JUDAS, rim: { color: COLD, dir: [1, -0.6], w: 6 } });
    g.fillStyle = shade(mood('interiorWarm').wall, -0.7); g.fillRect(E.W * 0.2, GY + 70, E.W, 40); g.fillStyle = alpha('#e8d6b0', 0.1); g.fillRect(E.W * 0.2, GY + 70, E.W, 4);
    oilLamp(g, E.W * 0.4, GY + 68, t, 9);
  });
  FX.dust(g, t, { count: 40, color: '#cfd6ff', a: 0.25 });
} });

// s16 — insert: a scroll unrolls by lamplight; JOÃO 17:12
export function scroll(g, t, cx, cy, w, open, o = {}) {
  const h = o.h || 300, lit = o.lit ?? 1, fade = o.fade ?? 1, r = rng(o.seed || 3);
  const W = w * open;
  g.fillStyle = linGrad(g, 0, cy - h / 2, 0, cy + h / 2, ['#8a6a40', '#c8a46a', '#9a7444']); g.fillRect(cx - W / 2, cy - h / 2, W, h);
  g.fillStyle = 'rgba(40,24,10,.25)'; g.fillRect(cx - W / 2, cy - h / 2, W, 10); g.fillRect(cx - W / 2, cy + h / 2 - 10, W, 10);
  // script lines (illegible strokes — never real text)
  g.save(); g.beginPath(); g.rect(cx - W / 2 + 30, cy - h / 2, W - 60, h); g.clip();
  g.strokeStyle = alpha('#2a1808', 0.55 * fade); g.lineWidth = 3; g.lineCap = 'round';
  for (let row = 0; row < 7; row++) { const y = cy - h / 2 + 50 + row * 34; let x = cx - w / 2 + 50; while (x < cx + w / 2 - 50) { const L = 12 + r() * 40; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) g.lineTo(x + k, y + Math.sin(k * 0.7 + row) * 3); g.stroke(); x += L + 10 + r() * 8; } }
  g.restore();
  for (const sx of [-1, 1]) { const x = cx + sx * W / 2; g.fillStyle = linGrad(g, x - 22, 0, x + 22, 0, ['#3a2410', '#7a5428', '#2a1808']); g.fillRect(x - 22, cy - h / 2 - 20, 44, h + 40); g.fillStyle = '#1a0e06'; g.fillRect(x - 10, cy - h / 2 - 46, 20, 30); g.fillRect(x - 10, cy + h / 2 + 16, 20, 30); }
  glow(g, cx, cy, w * 0.6, '#ffc878', 0.18 * lit);
}
registerShot('s16', { draw(g, t, info) {
  const cam = { z: lerp(1.0, 1.08, ease.inOut(t / info.dur)), r: -0.03 };
  const M = mood('interiorWarm');
  backdrop(g, [shade(M.dark, -0.4), shade(M.wall, -0.5)]);
  layer(g, cam, 0.9, g => { g.fillStyle = shade(M.wall, -0.65); g.fillRect(-E.W, E.H * 0.55, E.W * 3, E.H); scroll(g, t, E.W * 0.5, E.H * 0.6, 1100, lerp(0.15, 1, ease.out(prog(t, 0.05, 1.2))), { h: 320 }); oilLamp(g, E.W * 0.86, E.H * 0.78, t, 4); });
  FX.dust(g, t, { count: 40, color: '#ffd8a8', a: 0.35 });
  refLabel(g, info.globalT, { str: 'JOÃO 17:12', at: 40.4, dur: 1.2, y: E.H * 0.18, x: E.W * 0.5 - 140 });
} });

// s17 — isolated close-up, deep red rim; FILHO DA PERDIÇÃO
registerShot('s17', { draw(g, t, info) {
  const T = info.globalT, cam = { z: lerp(1.0, 1.1, ease.inOut(t / info.dur)), r: lerp(0, -0.02, t / info.dur) };
  backdrop(g, ['#050304', '#120606', '#1e0806']);
  layer(g, cam, 0.5, g => { glow(g, E.W * 0.85, E.H * 0.55, 900, '#a0200c', 0.35); embers(g, t, { count: 40, color: '#ff5a2a', speed: 30, area: [E.W * 0.5, 0, E.W * 0.5, E.H] }); });
  const [sx, sy] = shake(t, T > 43.68 && T < 44.1 ? 5 : 0, 10);
  layer(g, { ...cam, x: sx, y: sy }, 1, g => profile(g, E.W * 0.36, E.H * 0.42, 280, { rim: '#e0482a', dir: [1, -0.1], rimW: 8, eye: 0.3, drop: 0.12 }));
  impact(g, T, { str: 'FILHO DA PERDIÇÃO', at: 43.62, dur: 1.6, x: E.W * 0.62, y: E.H * 0.5, size: 92, color: '#f0d0a8', glowC: '#e0482a', track: 0.4 });
} });

// s18 — he leaves through the door into the night
registerShot('s18', { draw(g, t, info) {
  const cam = { z: lerp(1.02, 1.08, ease.inOut(t / info.dur)), x: lerp(20, -60, ease.inOut(t / info.dur)) };
  const { GY, M } = street(g, t, cam, { archOff: 500, moonX: 0.2 });
  const dx = E.W * 0.6;
  layer(g, cam, 0.6, g => {
    g.fillStyle = shade(M.wall, -0.25); g.fillRect(dx - 340, GY - 560, 680, 600);
    g.fillStyle = linGrad(g, 0, GY - 330, 0, GY, ['#ffd890', '#ff9a3a']); g.beginPath(); g.moveTo(dx - 90, GY); g.lineTo(dx - 90, GY - 250); g.arc(dx, GY - 250, 90, Math.PI, 0); g.lineTo(dx + 90, GY); g.closePath(); g.fill();
    glow(g, dx, GY - 160, 520, '#ffb050', 0.3);
  });
  layer(g, cam, 0.85, g => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, GY, 0, E.H, ['rgba(255,170,80,.35)', 'rgba(255,170,80,0)']); g.beginPath(); g.moveTo(dx - 90, GY + 2); g.lineTo(dx + 90, GY + 2); g.lineTo(dx + 400, E.H + 100); g.lineTo(dx - 500, E.H + 100); g.closePath(); g.fill(); g.restore(); });
  const k = ease.inOut(prog(t, 0.2, info.dur)), x = lerp(dx, E.W * 0.28, k), s = lerp(0.9, 1.5, k), y = lerp(GY + 6, GY + 190, k);
  layer(g, cam, 1, g => robed(g, { x, y, s, facing: -1, pose: RP.bow, who: JUDAS, walk: t * 5.2, rim: { color: '#ffb050', dir: [1, -0.3], w: 5 } }));
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.22 });
} });
