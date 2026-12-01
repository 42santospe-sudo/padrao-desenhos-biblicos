// act1.js — o gancho, o pretório, o silêncio de Jesus, Herodes, a escolha (0:00–0:51)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, lerp, clamp, glow, alpha, shade, mix, circle, poly, seg, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { street } from '../sets/sets.js';
import { wt, PILATE, HEROD, SOLDIER, SERVANT, MOB, JESUS, PRIEST, COLD, WARM, RED, romanHair, helmet, spear, crown, chain, pilateProfile, praetorium, balcony, herodHall, throne, hand, forearm, impact, refLabel, robed, RP, rpAt, profile, torch, shafts, embers } from '../kit.js';

const slow = (t, d, a, b) => lerp(a, b, ease.inOut(clamp(t / d)));
const pil = (g, o) => { const h = robed(g, { who: PILATE, rim: { color: o.rimC || COLD, dir: o.dir || [0.4, -1], w: 5 }, ...o }); romanHair(g, h); return h; };
const sol = (g, o) => { const h = robed(g, { who: SOLDIER, rim: { color: RED, dir: [0, -1], w: 4 }, ...o }); helmet(g, h); if (o.spear) spear(g, o.x + (o.facing ?? 1) * 30 * o.s, o.y, 330 * o.s); return h; };
const jes = (g, o) => robed(g, { who: JESUS, rim: { color: WARM, dir: [0.3, -1], w: 5 }, glowA: 1.1, ...o });

// p01 — gancho: o perfil de Pilatos na penumbra fria
registerShot('p01', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.12), y: slow(t, d, 20, -20) };
  blurLayer(g, 16, g => praetorium(g, t, {}, { torches: false, cold: 1.3 }), cam, 0.4);
  veil(g, '#04060c', 0.45);
  layer(g, cam, 1, g => { glow(g, E.W * 0.85, E.H * 0.3, 700, COLD, 0.18); pilateProfile(g, E.W * 0.44, E.H * 0.42, 220, { rim: COLD, dir: [1, -0.35], rimW: 9, eye: 0.5 }); });
  FX.dust(g, t, { count: 40, color: '#cfd6ff', a: 0.25 });
} });

// p02 — por cima do ombro de Pilatos: Jesus sozinho na luz, lá embaixo
registerShot('p02', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), x: slow(t, d, -20, 20) };
  const { GY } = praetorium(g, t, cam, { cold: 1.2, winX: 0.62 });
  layer(g, cam, 0.8, g => { glow(g, E.W * 0.6, GY + 120, 360, WARM, 0.25); jes(g, { x: E.W * 0.6, y: GY + 230, s: 1.5, facing: -1, pose: RP.stand }); });
  layer(g, cam, 1.15, g => pil(g, { x: E.W * 0.1, y: E.H * 1.12, s: 3.8, facing: 1, pose: RP.sit, shadow: false }));
} });

// p03 — a mão aperta o braço da cadeira; a sombra avança: TARDE DEMAIS
registerShot('p03', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.04, 1.14) };
  layer(g, cam, 0.3, g => { backdrop(g, ['#08060a', '#1a1210']); glow(g, E.W * 0.7, E.H * 0.3, 700, WARM, 0.12); });
  layer(g, cam, 1, g => {
    const ay = E.H * 0.6; // braço da cadeira (madeira com voluta)
    g.fillStyle = linGrad(g, 0, ay - 50, 0, ay + 80, ['#6a4a2e', '#2a1a10']); g.fillRect(-60, ay - 40, E.W * 0.85, 110);
    g.beginPath(); g.arc(E.W * 0.85, ay + 15, 75, 0, Math.PI * 2); g.fill(); g.strokeStyle = alpha('#ffe2b0', 0.25); g.lineWidth = 4; g.beginPath(); g.arc(E.W * 0.85, ay + 15, 50, 0.4, 5.5); g.stroke();
    const curl = ease.inOut(prog(t, 0.5, 2.0));
    forearm(g, -80, ay + 300, E.W * 0.38, ay - 30, 95, COLD, PILATE.mantle);
    hand(g, E.W * 0.38, ay - 30, 0.06, 1.25, 1, COLD, curl * 0.9);
  });
  const sh = ease.inOut(prog(t, 0.2, d)); g.fillStyle = linGrad(g, lerp(-E.W, E.W * 0.6, sh), 0, lerp(-E.W, E.W * 0.6, sh) + 500, 0, ['rgba(0,0,0,.9)', 'rgba(0,0,0,0)']); g.fillRect(0, 0, E.W, E.H);
  impact(g, T, { str: 'TARDE DEMAIS', at: wt('tarde', info.shot.start) - 0.05, dur: 1.8, y: E.H * 0.24, size: 96, color: '#e8e4f0', glowC: '#9fb2e0', shade: 0.6 });
} });

// p04 — o pretório: Pilatos no alto, prisioneiros acorrentados abaixo
registerShot('p04', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.08, 1.0), y: slow(t, d, -60, 0) };
  const { GY } = praetorium(g, t, cam, { seat: { x: E.W * 0.5, y: E.H * 0.42, d: 0.7 } });
  layer(g, cam, 0.7, g => pil(g, { x: E.W * 0.5, y: E.H * 0.42, s: 1.5, facing: 1, pose: RP.sit, rimC: WARM }));
  layer(g, cam, 0.95, g => {
    const ys = E.H * 0.9;
    for (let i = 0; i < 3; i++) { const h = robed(g, { x: E.W * (0.2 + i * 0.27), y: ys + (i % 2) * 40, s: 1.9, facing: -1, pose: RP.bow, who: MOB(i), rim: { color: '#ff9a5a', dir: [0, -1], w: 4 } }); }
    chain(g, [E.W * 0.2 - 30, ys - 230], [E.W * 0.47 - 30, ys - 210], 60, t); chain(g, [E.W * 0.47 - 30, ys - 210], [E.W * 0.74 - 30, ys - 230], 60, t);
    sol(g, { x: E.W * 0.93, y: ys + 60, s: 2.1, facing: -1, pose: RP.stand, spear: true });
  });
  refLabel(g, T, { str: 'MATEUS 27 · LUCAS 23', at: info.shot.start + 0.3, dur: 3.0 });
} });

// p05 — homens de joelhos implorando
registerShot('p05', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), x: slow(t, d, 20, -20) };
  const { GY } = praetorium(g, t, cam, { seat: { x: E.W * 0.5, y: E.H * 0.36, d: 0.55 }, gy: -60 });
  layer(g, cam, 0.55, g => pil(g, { x: E.W * 0.5, y: E.H * 0.36, s: 1.1, facing: 1, pose: RP.sit, rimC: WARM }));
  layer(g, cam, 1, g => { for (let i = 0; i < 3; i++) robed(g, { x: E.W * (0.18 + i * 0.32), y: E.H * (0.96 + (i % 2) * 0.03), s: 2.6, facing: i === 2 ? -1 : 1, pose: rpAt(t + i * 0.3, [[0, 'kneel'], [0.8, 'pray']], 0.6), who: MOB(i + 2), rim: { color: '#ff9a5a', dir: [0, -1], w: 5 } }); });
} });

// p06 — Mas Jesus era diferente
registerShot('p06', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, 30, -10) };
  const { GY } = praetorium(g, t, cam, { cold: 0.4, winX: 0.5, torchX: [0.1, 0.9] });
  layer(g, cam, 0.5, g => shafts(g, E.W * 0.5, -100, { count: 8, spread: 0.35, color: '#ffe8c0', a: 0.1, t, len: E.H * 1.4 }));
  layer(g, cam, 1, g => { glow(g, E.W * 0.5, E.H * 0.55, 600, WARM, 0.25); jes(g, { x: E.W * 0.5, y: E.H * 0.9, s: 3.3, facing: 1, pose: RP.stand }); });
  FX.dust(g, t, { count: 50, color: '#ffe8c0', a: 0.35 });
  impact(g, T, { str: 'DIFERENTE', at: wt('diferente', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.16, size: 104, color: '#f6e6c4', shade: 0.55 });
} });

// p07 — acusações; Jesus em silêncio
const POINT = { lean: 0.06, drop: 0, hF: [96, -150], hB: [-14, -106], k: 1 };
registerShot('p07', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.06) };
  const { GY } = praetorium(g, t, cam, { cold: 0.6 });
  layer(g, cam, 0.85, g => { glow(g, E.W * 0.5, E.H * 0.56, 380, WARM, 0.2); jes(g, { x: E.W * 0.5, y: E.H * 0.78, s: 2.2, facing: 1, pose: RP.stand }); });
  layer(g, cam, 1.05, g => {
    const jab = (k) => Math.max(0, Math.sin(t * 5 + k)) * 0.5;
    robed(g, { x: E.W * 0.08, y: E.H * 1.08, s: 3.0, facing: 1, pose: { ...POINT, lean: POINT.lean + jab(0) * 0.08 }, who: PRIEST, rim: { color: '#ff9a5a', dir: [0.4, -1], w: 5 } });
    robed(g, { x: E.W * 0.94, y: E.H * 1.12, s: 3.2, facing: -1, pose: { ...POINT, lean: POINT.lean + jab(2) * 0.08 }, who: PRIEST, rim: { color: '#ff9a5a', dir: [-0.4, -1], w: 5 } });
  });
  impact(g, T, { str: 'SILÊNCIO', at: wt('silêncio', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.17, size: 104, color: '#f6e6c4', shade: 0.55 });
} });

// p08 — perfil sereno de Jesus
registerShot('p08', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), x: slow(t, d, -10, 10) };
  blurLayer(g, 16, g => praetorium(g, t, {}, { cold: 0.5 }), cam, 0.4);
  veil(g, '#0a0604', 0.35);
  layer(g, cam, 1, g => { glow(g, E.W * 0.75, E.H * 0.35, 700, WARM, 0.22); profile(g, E.W * 0.42, E.H * 0.42, 220, { rim: WARM, mantle: JESUS.mantle, dir: [1, -0.4], rimW: 9, eye: 0.35, drop: 0.22 }); });
  FX.dust(g, t, { count: 40, color: '#ffe8c0', a: 0.3 });
} });

// p09 — interrogatório: frente a frente entre colunas
const ASK = { lean: 0.02, drop: 2, hF: [60, -150], hB: [-14, -104], k: 1 };
registerShot('p09', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.1), y: slow(t, d, 0, -30) };
  const { GY } = praetorium(g, t, cam, { cold: 0.9, winX: 0.5, banners: [0.5] });
  layer(g, cam, 1, g => {
    pil(g, { x: E.W * 0.26, y: E.H * 0.95, s: 2.6, facing: 1, pose: rpAt(t, [[0, 'stand'], [1.2, 'bless'], [2.6, 'stand']], 0.7), rimC: COLD, dir: [0.6, -1] });
    jes(g, { x: E.W * 0.76, y: E.H * 0.97, s: 2.6, facing: -1, pose: RP.stand });
  });
  refLabel(g, T, { str: 'JOÃO 18:38', at: info.shot.start + 0.6, dur: 3.0 });
} });

// p10 — Pilatos dá as costas, tentando escapar da decisão
registerShot('p10', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.06), x: slow(t, d, 0, -60) };
  const { GY } = praetorium(g, t, cam, { cold: 0.8 });
  layer(g, cam, 0.8, g => { glow(g, E.W * 0.8, E.H * 0.6, 300, WARM, 0.2); jes(g, { x: E.W * 0.82, y: E.H * 0.8, s: 1.6, facing: -1, pose: RP.stand }); });
  layer(g, cam, 1, g => pil(g, { x: E.W * 0.5 - ease.in(prog(t, 0.5, d)) * 260, y: E.H * 1.02, s: 3.1, facing: -1, pose: RP.bow, walk: t > 0.5 ? (t - 0.5) * 4 : 0, rimC: COLD, dir: [1, -0.4] }));
} });

// p11 — soldados levam Jesus a Herodes pela rua à noite
registerShot('p11', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.06), x: slow(t, d, 40, -40) };
  const { GY } = street(g, t, cam, { moonX: 0.75 });
  layer(g, cam, 1, g => {
    const x0 = E.W * 0.62 - t * 50;
    sol(g, { x: x0 - 300, y: GY + 300, s: 1.7, facing: -1, pose: RP.stand, walk: t * 4, spear: true });
    jes(g, { x: x0, y: GY + 380, s: 2.0, facing: -1, pose: RP.bow, walk: t * 4 + 1 });
    sol(g, { x: x0 + 300, y: GY + 470, s: 2.4, facing: -1, pose: RP.stand, walk: t * 4 + 2, spear: true });
  });
  refLabel(g, T, { str: 'LUCAS 23:7', at: info.shot.start + 0.4, dur: 3.0 });
} });

// p12 — Herodes no trono; Jesus calado diante dele
registerShot('p12', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08), y: slow(t, d, -30, 10) };
  const { GY } = herodHall(g, t, cam);
  layer(g, cam, 0.75, g => { throne(g, E.W * 0.36, GY - 40, 1.0); const h = robed(g, { x: E.W * 0.36, y: GY - 100, s: 1.7, facing: 1, pose: rpAt(t, [[0, 'sit'], [1.4, 'bless'], [2.6, 'sit']], 0.6), who: HEROD, rim: { color: '#e8b070', dir: [0.4, -1], w: 5 } }); crown(g, h); });
  layer(g, cam, 1, g => jes(g, { x: E.W * 0.74, y: E.H * 1.02, s: 2.8, facing: -1, pose: RP.stand }));
} });

// p13 — zombaria: manto brilhante, risos; devolvido a Pilatos
const MOCK = { lean: -0.1, drop: -6, hF: [50, -230], hB: [-40, -150], k: 1 };
registerShot('p13', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.04, 1.0), x: slow(t, d, -20, 20) };
  const { GY } = herodHall(g, t, cam);
  const robe = ease.out(prog(t, 0.2, 1.0));
  layer(g, cam, 0.85, g => { glow(g, E.W * 0.5, E.H * 0.6, 420, '#fff2d0', 0.15 * robe); jes(g, { x: E.W * 0.5, y: E.H * 0.85, s: 2.4, facing: 1, pose: RP.bow, who: { ...JESUS, robe: mix(JESUS.robe, '#fff6e0', robe), mantle: mix(JESUS.mantle, '#e8dcc0', robe) } }); });
  layer(g, cam, 1.05, g => { for (const [x, f, k] of [[0.08, 1, 0], [0.92, -1, 2]]) { const lp = 0.5 + 0.5 * Math.sin(t * 9 + k); const h = robed(g, { x: E.W * x, y: E.H * 1.1, s: 3.1, facing: f, pose: { ...MOCK, lean: MOCK.lean - lp * 0.06, drop: MOCK.drop + lp * 6 }, who: k ? SOLDIER : HEROD, rim: { color: '#e8b070', dir: [0, -1], w: 5 } }); if (k) helmet(g, h, '#e8b070'); } });
} });

// p14 — o governador, de novo diante de uma escolha (varanda ao amanhecer)
registerShot('p14', { draw(g, t, info) {
  const T = info.globalT, d = info.dur, cam = { z: slow(t, d, 1.0, 1.12), y: slow(t, d, 40, -20) };
  balcony(g, t, cam, { py: 0.56, figs: (g, PY) => pil(g, { x: E.W * 0.5, y: PY + 200, s: 3.0, facing: -1, pose: RP.stand, rimC: WARM, dir: [-0.6, -1] }) });
  layer(g, cam, 1, g => { g.fillStyle = linGrad(g, 0, E.H * 0.78, 0, E.H, ['rgba(10,6,4,0)', 'rgba(10,6,4,.8)']); g.fillRect(0, E.H * 0.76, E.W, E.H * 0.24); });
  impact(g, T, { str: 'ESCOLHA', at: wt('escolha', info.shot.start) - 0.05, dur: 1.6, y: E.H * 0.82, size: 110, color: '#f6e6c4', shade: 0.55 });
} });

// p15 — o recado da esposa chega às mãos de Pilatos
registerShot('p15', { draw(g, t, info) {
  const d = info.dur, cam = { z: slow(t, d, 1.0, 1.08) };
  praetorium(g, t, cam, { cold: 0.6, torchX: [0.5] });
  const give = ease.inOut(prog(t, 0.4, 1.6));
  layer(g, cam, 1, g => {
    const sv = robed(g, { x: E.W * 0.78, y: E.H * 1.0, s: 2.5, facing: -1, pose: { ...RP.give, hF: [lerp(20, 70, give), lerp(-110, -140, give)] }, who: SERVANT, rim: { color: WARM, dir: [-0.4, -1], w: 5 } });
    pil(g, { x: E.W * 0.24, y: E.H * 1.0, s: 2.6, facing: 1, pose: { ...RP.reach, hF: [lerp(16, 64, give), lerp(-104, -140, give)] }, rimC: WARM, dir: [0.4, -1] });
    // pequena tabuinha de cera na mão do servo
    const hx = E.W * 0.78 - lerp(20, 70, give) * 2.5 - 10, hy = E.H * 1.0 - lerp(110, 140, give) * 2.5;
    g.save(); g.translate(hx, hy); g.rotate(-0.2); g.fillStyle = '#c8a878'; g.fillRect(-34, -24, 68, 46); g.strokeStyle = '#5a3a1a'; g.lineWidth = 4; g.strokeRect(-34, -24, 68, 46); g.restore(); glow(g, hx, hy, 80, WARM, 0.25);
  });
} });
