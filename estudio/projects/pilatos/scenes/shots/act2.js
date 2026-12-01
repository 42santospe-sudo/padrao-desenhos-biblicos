// act2.js — a esposa, a multidão, Barrabás, o medo, a lavagem das mãos, a pergunta (0:51–1:34)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { upperRoom } from '../sets/sets.js';
import { wt, PILATE, WIFE, BARABBAS, SERVANT, SOLDIER, MOB, JESUS, COLD, WARM, RED, romanHair, helmet, spear, chain, pilateProfile, praetorium, balcony, mob, hand, forearm, basin, water, drops, pitcher, impact, refLabel, robed, RP, rpAt, profile, torch, shafts, embers, oilLamp } from '../kit.js';

const slow = (t, d, a, b) => lerp(a, b, ease.inOut(clamp(t / d)));
const pil = (g, o) => { const h = robed(g, { who: PILATE, rim: { color: o.rimC || WARM, dir: o.dir || [0.4, -1], w: 5 }, ...o }); romanHair(g, h); return h; };
const jes = (g, o) => robed(g, { who: JESUS, rim: { color: WARM, dir: [0.3, -1], w: 5 }, glowA: 1.1, ...o });
const bar = (g, o) => robed(g, { who: BARABBAS, rim: { color: RED, dir: [0, -1], w: 5 }, ...o });
const RAISE = { lean: -0.04, drop: -4, hF: [56, -230], hB: [-14, -104], k: 1 };

// p16 — a esposa, à noite, junto à lamparina: JUSTO
registerShot('p16', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), x: slow(t, d, -10, 10) };
  const { GY } = upperRoom(g, t, cam);
  veil(g, '#04060e', 0.35);
  layer(g, cam, 1, g => { robed(g, { x: E.W * 0.38, y: E.H * 0.99, s: 4.0, facing: 1, pose: RP.sitBow, who: WIFE, rim: { color: WARM, dir: [1, -0.5], w: 5 } }); oilLamp(g, E.W * 0.78, E.H * 0.7, t, 4); g.fillStyle = '#140c08'; g.fillRect(E.W * 0.64, E.H * 0.7 + 6, 300, 30); glow(g, E.W * 0.78, E.H * 0.68, 600, WARM, 0.25); });
  refLabel(g, T, { str: 'MATEUS 27:19', at: info.shot.start + 0.2, dur: 2.4 });
  impact(g, T, { str: 'JUSTO', at: wt('justo', info.shot.start) - 0.05, dur: 1.4, y: E.H * 0.2, size: 116, color: '#f6e6c4', shade: 0.55 });
} });

// p17 — o sonho inquieto: sombras que giram e uma luz distante
registerShot('p17', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.12), r: Math.sin(t * 0.6) * 0.015 };
  layer(g, cam, 0.1, g => { backdrop(g, ['#05040a', '#120c1e', '#1e1228']); });
  blurLayer(g, 18, g => { for (let i = 0; i < 9; i++) { const a = t * 0.35 + i * 0.7, rr = 300 + i * 60; g.fillStyle = alpha(i % 2 ? '#2a1a3a' : '#0a0612', 0.7); g.beginPath(); g.ellipse(E.W / 2 + Math.cos(a) * rr * 0.5, E.H * 0.42 + Math.sin(a) * rr, 260, 120, a, 0, Math.PI * 2); g.fill(); } glow(g, E.W * 0.5, E.H * 0.3, 260, '#ffe8c0', 0.35 + 0.1 * Math.sin(t * 2)); jes(g, { x: E.W * 0.5, y: E.H * 0.42, s: 1.0, facing: 1, pose: RP.stand, alpha: 0.6 }); }, cam, 0.4);
  layer(g, cam, 1, g => robed(g, { x: E.W * 0.5, y: E.H * 1.1, s: 4.4, facing: -1, pose: rpAt(t, [[0, 'sitBow'], [1.2, 'grief']], 0.9), who: WIFE, rim: { color: '#b8a0e0', dir: [0, -1], w: 5 } }));
  veil(g, '#1a0a2a', 0.15, 'lighter');
} });

// p18 — Pilatos sabia: INOCENTE
registerShot('p18', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.04, 1.14) };
  blurLayer(g, 16, g => praetorium(g, t, {}, { cold: 0.4 }), cam, 0.4);
  veil(g, '#0a0604', 0.4);
  layer(g, cam, 1, g => { glow(g, E.W * 0.2, E.H * 0.45, 700, WARM, 0.2); pilateProfile(g, E.W * 0.58, E.H * 0.5, 230, { facing: -1, rim: WARM, dir: [1, -0.35], rimW: 9, eye: 0.45 }); });
  impact(g, T, { str: 'INOCENTE', at: wt('inocente', info.shot.start) - 0.05, dur: 1.5, y: E.H * 0.16, size: 110, color: '#f6e6c4', shade: 0.55 });
} });

// p19 — a multidão exige: CONDENAÇÃO
registerShot('p19', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.06), y: slow(t, d, -20, 20) };
  balcony(g, t, cam, { py: 0.34, sky: 'dark', figs: (g, PY) => pil(g, { x: E.W * 0.5, y: PY + 80, s: 1.3, facing: 1, pose: RP.stand }) });
  mob(g, t, cam, { y: 0.66, fist: ease.out(prog(t, 0.6, 2.2)), torches: true, seed: 3 });
  impact(g, T, { str: 'CONDENAÇÃO', at: wt('condenação', info.shot.start) - 0.05, dur: 1.5, y: E.H * 0.13, size: 92, color: '#f6e6c4', glowC: '#ff6a2a', shade: 0.55 });
} });

// p20 — Pilatos oferece soltar um prisioneiro
registerShot('p20', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.08, 1.0) };
  balcony(g, t, cam, { py: 0.46, sky: 'dark', figs: (g, PY) => {
    jes(g, { x: E.W * 0.2, y: PY + 70, s: 1.6, facing: 1, pose: RP.stand });
    pil(g, { x: E.W * 0.5, y: PY + 80, s: 1.8, facing: 1, pose: rpAt(t, [[0, 'stand'], [0.6, 'bless']], 0.6) });
    const h = bar(g, { x: E.W * 0.8, y: PY + 70, s: 1.6, facing: -1, pose: RP.bow }); chain(g, [E.W * 0.8 - 30, PY - 150], [E.W * 0.8 + 20, PY - 150], 40, t);
  } });
  mob(g, t, cam, { y: 0.78, fist: 0.15, seed: 7, rows: 3 });
} });

// p21 — JESUS ou BARRABÁS (quadro dividido)
registerShot('p21', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.04) };
  const half = E.H / 2;
  g.save(); g.beginPath(); g.rect(0, 0, E.W, half - 3); g.clip();
  layer(g, cam, 0.2, g => { backdrop(g, ['#1a120a', '#4a3018']); glow(g, E.W * 0.5, half * 0.5, 600, WARM, 0.35); shafts(g, E.W * 0.5, -60, { count: 6, spread: 0.3, color: '#ffe8c0', a: 0.1, t, len: half }); });
  layer(g, cam, 1, g => jes(g, { x: E.W * 0.5, y: half + 220, s: 2.6, facing: 1, pose: RP.stand }));
  g.restore();
  g.save(); g.beginPath(); g.rect(0, half + 3, E.W, half); g.clip();
  layer(g, cam, 0.2, g => { backdrop(g, ['#0a0404', '#2a0a06']); glow(g, E.W * 0.5, half * 1.5, 600, RED, 0.25); });
  layer(g, cam, 1, g => { bar(g, { x: E.W * 0.5, y: E.H + 260, s: 3.4, facing: -1, pose: RP.bow }); chain(g, [E.W * 0.3, E.H - 150], [E.W * 0.7, E.H - 140], 60, t, '#a89078'); });
  g.restore();
  g.fillStyle = '#c8a050'; g.fillRect(0, half - 3, E.W, 6);
  impact(g, T, { str: 'JESUS', at: info.shot.start + 0.0, dur: 0.75, y: half * 0.16, size: 96, color: '#f6e6c4', shade: 0.5, rules: false });
  impact(g, T, { str: 'BARRABÁS', at: wt('barrabás', info.shot.start) - 0.05, dur: 0.6, y: half + half * 0.14, size: 96, color: '#f0c8b0', glowC: '#ff4a2a', shade: 0.5, rules: false });
} });

// p22 — Barrabás de perto, correntes
registerShot('p22', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), x: slow(t, d, 10, -10) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#080404', '#1e0806']); glow(g, E.W * 0.85, E.H * 0.35, 700, RED, 0.22); });
  layer(g, cam, 1, g => { profile(g, E.W * 0.42, E.H * 0.42, 220, { rim: '#ff7a4a', mantle: BARABBAS.mantle, dir: [1, -0.3], rimW: 9, eye: 0.4, drop: 0.05 }); chain(g, [E.W * 0.05, E.H * 0.86], [E.W * 0.95, E.H * 0.84], 120, t, '#c8a888'); });
  FX.dust(g, t, { count: 30, color: '#ffb08a', a: 0.25 });
} });

// p23 — E a multidão escolheu BARRABÁS!
registerShot('p23', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.06, 1.0) };
  const roar = ease.out(prog(T, wt('escolheu', info.shot.start) - 0.1, wt('escolheu', info.shot.start) + 0.7));
  g.save(); const [sx, sy] = shake(t, roar * 8, 10); g.translate(sx, sy);
  balcony(g, t, cam, { py: 0.24, sky: 'dark' });
  mob(g, t, cam, { y: 0.5, fist: roar, torches: true, seed: 11, rows: 5 });
  veil(g, '#ff6a2a', 0.08 * roar, 'lighter');
  g.restore();
  impact(g, T, { str: 'BARRABÁS!', at: wt('barrabás', info.shot.start) - 0.05, dur: 1.4, y: E.H * 0.16, size: 110, color: '#f6e6c4', glowC: '#ff4a2a', shade: 0.6 });
} });

// p24 — Pilatos ainda tentou resistir
registerShot('p24', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), y: slow(t, d, 0, -40) };
  balcony(g, t, cam, { py: 0.46, sky: 'dark', figs: (g, PY) => pil(g, { x: E.W * 0.5, y: PY + 160, s: 2.6, facing: 1, pose: (() => { const k = ease.outBack(prog(t, 0.2, 1.0)); return { ...RP.stand, hF: [lerp(16, RAISE.hF[0], k), lerp(-104, RAISE.hF[1], k)], lean: lerp(0, RAISE.lean, k) }; })() }) });
  mob(g, t, cam, { y: 0.8, fist: 0.7, torches: true, seed: 13, rows: 3 });
} });

// p25 — o medo falou mais alto: punhos crescem atrás do perfil
registerShot('p25', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.16) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#0a0404', '#2a0a06', '#4a1608']); glow(g, E.W * 0.5, E.H * 0.9, 900, RED, 0.3); });
  const k = ease.inOut(prog(t, 0.2, d));
  layer(g, cam, 1, g => pilateProfile(g, E.W * 0.42, E.H * 0.28, 170, { rim: '#ffb08a', dir: [1, -0.3], rimW: 9, eye: 0.5, tilt: 0.04 * k }));
  mob(g, t, cam, { y: lerp(1.0, 0.8, k), fist: k, rows: 2, seed: 19, rim: '#ff6a3a' });
  impact(g, T, { str: 'MEDO', at: wt('medo', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.14, size: 130, color: '#f6e6c4', glowC: '#ff4a2a', shade: 0.6 });
} });

// p26 — diante de todos: o servo traz a bacia
registerShot('p26', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.06) };
  const come = ease.out(prog(t, 0, 1.4));
  balcony(g, t, cam, { py: 0.46, sky: 'dark', figs: (g, PY) => {
    pil(g, { x: E.W * 0.4, y: PY + 150, s: 2.4, facing: 1, pose: RP.reach });
    robed(g, { x: lerp(E.W * 1.05, E.W * 0.78, come), y: PY + 140, s: 2.2, facing: -1, pose: RP.give, who: SERVANT, rim: { color: WARM, dir: [-0.4, -1], w: 5 }, walk: (1 - come) * 6 });
  } });
  layer(g, cam, 0.42, g => basin(g, lerp(E.W * 1.0, E.W * 0.66, come), E.H * 0.46 - 70, 70, { t }));
  mob(g, t, cam, { y: 0.84, fist: 0.3 * (1 - come), seed: 17, rows: 2 });
  refLabel(g, T, { str: 'MATEUS 27:24', at: info.shot.start + 0.2, dur: 2.2 });
} });

// p27 — lavou as mãos (close): água do jarro sobre as mãos
function handsOver(g, t, o) {
  const bx = E.W * 0.5, by = E.H * 0.78, rub = o.rub ?? 0;
  basin(g, bx, by, 360, { t, rip: 0.4, water: o.waterCol });
  const wx = Math.sin(t * 7) * 26 * rub, wy = Math.cos(t * 7) * 12 * rub, lift = o.lift || 0, hy = E.H * 0.6 - lift;
  glow(g, E.W * 0.5, hy, 520, '#c8d8f0', 0.16); glow(g, E.W * 0.5, hy - 40, 220, '#e8eeff', 0.12);
  forearm(g, -120, E.H * 1.02, E.W * 0.22 + wx, hy + 60 + wy, 150, COLD, PILATE.mantle);
  forearm(g, E.W + 120, E.H * 1.02, E.W * 0.78 - wx, hy + 60 - wy, 150, COLD, PILATE.mantle);
  hand(g, E.W * 0.22 + wx, hy + 60 + wy, -0.42, 1.9, 1, COLD, 0.25);
  g.save(); g.translate(E.W, 0); g.scale(-1, 1); hand(g, E.W * 0.22 + wx, hy + 60 - wy, -0.42, 1.9, 1, COLD, 0.25); g.restore();
  return [[E.W * 0.46, hy - 10], [E.W * 0.54, hy - 10], [E.W * 0.4, hy + 10], [E.W * 0.6, hy + 10]];
}
registerShot('p27', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#050608', '#141820']); glow(g, E.W * 0.7, E.H * 0.2, 700, '#c8d8f0', 0.15); });
  layer(g, cam, 1, g => {
    handsOver(g, t, { rub: ease.inOut(prog(t, 0.3, 0.9)) });
    const tip = ease.out(prog(t, 0, 0.35)); pitcher(g, E.W * 0.8, E.H * 0.28, 1.6, lerp(-0.2, -1.0, tip), '#c8d8f0');
    if (tip > 0.8) water(g, E.W * 0.62, E.H * 0.33, E.W * 0.5, E.H * 0.78, t, 20);
    drops(g, [[E.W * 0.47, E.H * 0.64], [E.W * 0.53, E.H * 0.64]], t, E.H * 0.78, { n: 3 });
  });
} });
// p28 — tentando se isentar: mãos erguidas, pingando sobre a bacia
registerShot('p28', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.04, 1.16), y: slow(t, d, 0, 30) };
  layer(g, cam, 0.2, g => { backdrop(g, ['#050608', '#121418']); glow(g, E.W * 0.5, E.H * 0.25, 600, '#c8d8f0', 0.12); });
  layer(g, cam, 1, g => { const pts = handsOver(g, t, { lift: ease.out(prog(t, 0, 1.2)) * 160, waterCol: mix('#3a4a5a', '#3a1a18', ease.inOut(prog(t, 0.5, d))) }); drops(g, pts, t, E.H * 0.78, { n: 2, rate: 0.7 }); });
} });

// p29 — a pergunta permanece: a sede vazia, a bacia, a luz
registerShot('p29', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, -20, 20) };
  const { GY } = praetorium(g, t, cam, { seat: { x: E.W * 0.5, y: E.H * 0.5, d: 0.7 }, cold: 1.2, winX: 0.5, torches: false });
  layer(g, cam, 0.7, g => { g.fillStyle = '#1a120c'; g.fillRect(E.W * 0.5 - 90, E.H * 0.5 - 140, 180, 140); g.fillRect(E.W * 0.5 - 110, E.H * 0.5 - 150, 220, 18); g.strokeStyle = alpha('#c8d8f0', 0.35); g.lineWidth = 3; g.strokeRect(E.W * 0.5 - 90, E.H * 0.5 - 140, 180, 140); });
  layer(g, cam, 0.95, g => { basin(g, E.W * 0.68, E.H * 0.62, 110, { t }); g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(E.W * 0.56, E.H * 0.6); g.quadraticCurveTo(E.W * 0.6, E.H * 0.66, E.W * 0.58, E.H * 0.7); g.lineTo(E.W * 0.52, E.H * 0.7); g.quadraticCurveTo(E.W * 0.54, E.H * 0.64, E.W * 0.5, E.H * 0.61); g.closePath(); g.fill(); });
  FX.dust(g, t, { count: 70, color: '#dfe6ff', a: 0.35, speed: 10 });
} });
// p30 — de que adianta lavar as mãos? (mãos na penumbra; depois, silêncio)
registerShot('p30', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.14) };
  const dim = ease.inOut(prog(t, d - 3.2, d - 0.5));
  layer(g, cam, 0.2, g => { backdrop(g, ['#040406', '#0e0e12']); glow(g, E.W * 0.5, E.H * 0.3, 600, '#c8d8f0', 0.1 * (1 - dim)); });
  layer(g, cam, 1, g => { const pts = handsOver(g, t, { lift: 120, waterCol: '#2a1414' }); drops(g, pts, t, E.H * 0.78, { n: 1, rate: 0.5 }); });
  veil(g, '#000', 0.55 * dim);
  impact(g, T, { str: 'DE QUE ADIANTA?', at: wt('adianta', info.shot.start) - 0.1, dur: 5.6, y: E.H * 0.2, size: 92, color: '#f0ece4', glowC: '#9fb2e0', shade: 0.6 });
} });
