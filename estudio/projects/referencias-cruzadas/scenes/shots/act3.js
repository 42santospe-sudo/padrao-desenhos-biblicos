// act3.js — CENAS 5–7: as vestes, os ossos, as feridas (0:45–1:14). Tudo simbólico, sem violência.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { wt, GOLD, WARM, CREAM, PROPHET, SOLDIER, chamber, desk, scroll, quill, lyre, cross, golgotha, rimmed, motifArc, robed, RP, rpAt, profile, impact, refLabel, shafts, cloudBank, oilLamp, helmet, spear } from '../xref.js';

const PALE = '#e0cfa8';
const sol = (g, o) => { const h = robed(g, { who: SOLDIER, rim: { color: o.rimC || PALE, dir: o.dir || [0, -1], w: 4 }, ...o }); helmet(g, h, o.rimC || PALE); return h; };
const stormSky = (g, t, cam, light = 0) => {
  layer(g, cam, 0.05, g => { backdrop(g, ['#040509', '#10131c', '#22232a', '#3a3028']); if (light) glow(g, E.W * 0.5, E.H * 0.15, 1000, '#ffe0a0', 0.3 * light); });
  layer(g, cam, 0.12, g => { cloudBank(g, t, { y: E.H * 0.14, h: 280, count: 16, color: '#0c0e16', seed: 61, drift: 14, light: light ? '#ffd890' : null }); if (light) shafts(g, E.W * 0.5, E.H * 0.08, { count: 10, spread: 0.8, color: '#ffe2a8', a: 0.11 * light, t, len: E.H * 1.3 }); });
};

// r13 — o pergaminho dos salmos se desenrola ao lado da lira: SALMO 22
registerShot('r13', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.1, u), y: lerp(20, -10, u) };
  const { TY } = desk(g, t, cam, { ty: 0.56, lightX: 0.7 });
  layer(g, cam, 0.9, g => {
    lyre(g, E.W * 0.17, TY + 130, 1.5, '#ffc070');
    scroll(g, E.W * 0.52, TY + 170, lerp(160, 900, ease.out(prog(t, 0.05, 1.6))), 300, t, { reveal: prog(t, 0.6, 2.6), lines: 10, cols: 3, seed: 22 });
    oilLamp(g, E.W * 0.86, TY + 110, t, 4); glow(g, E.W * 0.87, TY + 90, 800, '#ff9a3a', 0.16);
  });
  FX.dust(g, t, { count: 45, color: '#ffcf9a', a: 0.35 });
  impact(g, T, { str: 'SALMO 22', at: wt('salmo', 45) - 0.05, dur: 2.6, y: E.H * 0.24, size: 120, color: '#f6e2b0', shade: 0.4 });
} });

// r14 — soldiers casting lots over the tunic; only the foot of the cross is seen
registerShot('r14', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.2, 1.3, u), x: lerp(-20, 20, u), y: 70 };
  stormSky(g, t, cam, 0.25);
  const GY = E.H * 0.8;
  layer(g, cam, 0.5, g => { FX.hills(g, { y: GY - 80, amp: 40, color: '#12141a', seed: 3, freq: 0.003 }); FX.fog(g, GY - 120, 160, '#2a2a34', 0.35); });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY - 10, 0, E.H + 200, ['#1e1a16', '#08070a']); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  layer(g, cam, 0.9, g => { rimmed(g, PALE, [1, -0.2], 5, (gg, c) => { gg.fillStyle = c; gg.fillRect(E.W * 0.06 - 34, -E.H, 68, E.H + GY + 20); gg.fillRect(E.W * 0.06 - 60, GY - 10, 120, 40); }); });
  const tx = E.W * 0.52, ty = GY + 70;
  layer(g, cam, 1, g => {
    sol(g, { x: E.W * 0.52, y: GY + 10, s: 1.1, facing: -1, pose: RP.kneel, rimC: '#c8b090' });
    // a túnica sem costura estendida no chão
    g.fillStyle = '#5a4a34'; g.beginPath(); g.moveTo(tx - 230, ty); g.quadraticCurveTo(tx - 120, ty - 50, tx, ty - 40); g.quadraticCurveTo(tx + 140, ty - 54, tx + 240, ty - 4); g.quadraticCurveTo(tx + 80, ty + 50, tx - 30, ty + 40); g.quadraticCurveTo(tx - 150, ty + 46, tx - 230, ty); g.closePath(); g.fill();
    g.fillStyle = '#d8c8a0'; g.beginPath(); g.moveTo(tx - 220, ty - 6); g.quadraticCurveTo(tx - 110, ty - 52, tx, ty - 42); g.quadraticCurveTo(tx + 140, ty - 56, tx + 232, ty - 8); g.quadraticCurveTo(tx + 100, ty - 20, tx, ty - 10); g.quadraticCurveTo(tx - 100, ty - 18, tx - 220, ty - 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 3; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(tx + k * 300, ty - 30); g.quadraticCurveTo(tx + k * 260, ty, tx + k * 200, ty + 30); g.stroke(); }
    sol(g, { x: E.W * 0.28, y: GY + 150, s: 1.6, facing: 1, pose: RP.kneel });
    sol(g, { x: E.W * 0.78, y: GY + 160, s: 1.6, facing: -1, pose: rpAt(T, [[0, 'kneel'], [wt('sortes', 50) - 0.5, 'give'], [wt('sortes', 50) + 0.4, 'kneel']], 0.4) });
    spear(g, E.W * 0.92, GY + 170, 560, PALE);
    // os dados lançados
    const t0 = wt('sortes', 50) - 0.1, r = rng(4);
    for (let i = 0; i < 2; i++) { const lt = T - t0 - i * 0.08; if (lt < 0) continue; const k = clamp(lt / 0.55), x = lerp(E.W * 0.7, tx + 40 + i * 50, k), y = lerp(GY - 80, ty - 30 + i * 6, k) - Math.sin(k * Math.PI) * 120; const rot = (1 - k) * 12 + i;
      g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#e8dcc0'; g.fillRect(-12, -12, 24, 24); g.fillStyle = '#2a1e14'; circle(g, -5, -5, 3, '#2a1e14'); circle(g, 5, 5, 3, '#2a1e14'); g.restore(); }
  });
  FX.dust(g, t, { count: 30, color: '#e0d0b0', a: 0.25 });
  refLabel(g, T, { str: 'SALMO 22:18', at: info.shot.start + 0.2, dur: info.dur - 0.4 });
} });

// r15 — Gólgota ao longe: três cruzes
registerShot('r15', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.08, 1.0, u), y: lerp(-20, 0, u) };
  golgotha(g, t, cam, {});
  FX.dust(g, t, { count: 30, color: '#e0d0b0', a: 0.2 });
  refLabel(g, T, { str: 'JOÃO 19:24', at: wt('isso', 53), dur: info.dur - 0.4 });
  motifArc(g, T, wt('crucificacao', 54) - 0.4, { by: 1.0, w: 0.88, dur: 1.0 });
} });

// r16 — a cruz em contra-plongée; nuvens se abrem: NENHUM OSSO QUEBRADO
registerShot('r16', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.08, u), y: lerp(40, -30, u) };
  stormSky(g, t, cam, lerp(0.3, 1, u));
  layer(g, cam, 0.6, g => { g.fillStyle = '#07080c'; g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, E.H * 0.98); g.quadraticCurveTo(E.W * 0.5, E.H * 0.86, E.W * 2, E.H * 0.98); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); });
  layer(g, cam, 0.9, g => cross(g, E.W * 0.5, E.H * 1.32, 1.6, { rim: '#ffe0a8', dir: [0, -1], rw: 7 }));
  FX.dust(g, t, { count: 30, color: '#ffe6c0', a: 0.3 });
  refLabel(g, T, { str: 'SALMO 34:20', at: info.shot.start + 0.4, dur: info.dur - 0.6 });
  impact(g, T, { str: 'NENHUM OSSO QUEBRADO', at: wt('ossos', 57) - 0.05, dur: 1.9, y: E.H * 0.86, size: 80, color: '#f6e2b0', shade: 0.6 });
} });

// r17 — ao pé da cruz, o soldado baixa a lança e se afasta
registerShot('r17', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.02, 1.08, u), x: lerp(0, 40, u) };
  stormSky(g, t, cam, 0.35);
  const GY = E.H * 0.82;
  layer(g, cam, 0.5, g => { FX.hills(g, { y: GY - 60, amp: 30, color: '#12141a', seed: 8, freq: 0.003 }); FX.fog(g, GY - 100, 140, '#3a3438', 0.35); });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#1e1a16', '#08070a']); g.fillRect(-E.W, GY, E.W * 3, E.H); });
  layer(g, cam, 0.95, g => rimmed(g, '#ffd8a0', [-1, -0.3], 6, (gg, c) => { gg.fillStyle = c; gg.fillRect(E.W * 0.3 - 40, -E.H, 80, E.H + GY + 30); gg.beginPath(); gg.moveTo(E.W * 0.3 - 90, GY + 40); gg.lineTo(E.W * 0.3 + 90, GY + 40); gg.lineTo(E.W * 0.3 + 50, GY - 20); gg.lineTo(E.W * 0.3 - 50, GY - 20); gg.closePath(); gg.fill(); }));
  layer(g, cam, 1, g => { const x = E.W * 0.46 + ease.inOut(prog(t, 0.4, info.dur)) * 380, h = sol(g, { x, y: GY + 120, s: 1.35, facing: 1, pose: RP.bow, walk: t > 0.4 ? t * 5 : undefined, rimC: '#ffd8a0', dir: [-1, -0.4] }); const tip = lerp(-1.1, -0.35, ease.inOut(prog(t, 0, 1.2))); g.save(); g.translate(x + 30, GY + 120 - 150 * 1.35); g.rotate(tip); g.fillStyle = S().ink; g.fillRect(-3, -6, 420, 7); g.fillStyle = alpha('#ffd8a0', 0.8); g.beginPath(); g.moveTo(420, -10); g.lineTo(456, -2); g.lineTo(420, 6); g.closePath(); g.fill(); g.restore(); });
  FX.dust(g, t, { count: 30, color: '#ffe6c0', a: 0.25 });
  refLabel(g, T, { str: 'JOÃO 19:36', at: wt('joao', 59), dur: info.dur - 0.5 });
  motifArc(g, T, wt('joao', 59) + 0.2, { by: 0.99, w: 0.88 });
} });

// r18 — Isaías escreve no pergaminho
registerShot('r18', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.05, 1.15, u), x: lerp(20, -20, u) };
  const { TY } = desk(g, t, cam, { ty: 0.5, lightX: 0.8 });
  layer(g, cam, 0.4, g => blurLayer(g, 10, g => profile(g, E.W * 0.22, E.H * 0.3, 160, { rim: '#ffb35a', mantle: PROPHET.isaiah, dir: [1, -0.2], rimW: 6, eye: 0.3, drop: 0.35 })));
  const rv = lerp(0.2, 0.75, prog(t, 0, info.dur)), sw = 1100;
  layer(g, cam, 0.9, g => { scroll(g, E.W * 0.52, TY + 220, sw, 340, t, { reveal: rv, lines: 9, cols: 3, seed: 53 }); oilLamp(g, E.W * 0.88, TY + 120, t, 6); glow(g, E.W * 0.89, TY + 100, 800, '#ff9a3a', 0.18); quill(g, E.W * 0.52 + sw / 2 - sw * rv + 20, TY + 220 - 340 * 0.38 + ((t * 1.2) % 1) * 30, t, '#ffc070'); });
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.35 });
  refLabel(g, T, { str: 'ISAÍAS 53:5', at: info.shot.start + 0.3, dur: info.dur - 0.4 });
} });

// r19 — Jesus na cruz em silhueta; a luz atravessa as nuvens: PELAS SUAS FERIDAS
registerShot('r19', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.12, 1.02, u), y: lerp(-30, 10, u) };
  stormSky(g, t, cam, lerp(0.6, 1.2, u));
  layer(g, cam, 0.3, g => FX.hills(g, { y: E.H * 0.8, amp: 40, color: '#0e1016', seed: 12, freq: 0.002 }));
  layer(g, cam, 0.6, g => { g.fillStyle = '#07080c'; g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, E.H * 0.95); g.quadraticCurveTo(E.W * 0.5, E.H * 0.78, E.W * 2, E.H * 0.95); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); FX.fog(g, E.H * 0.74, 160, '#4a4038', 0.3); });
  layer(g, cam, 0.7, g => { glow(g, E.W * 0.5, E.H * 0.35, 520, '#ffe6b0', 0.22); cross(g, E.W * 0.5, E.H * 0.86, 0.92, { rim: '#fff0c8', dir: [0, -1], rw: 5 }); });
  FX.dust(g, t, { count: 40, color: '#ffe6c0', a: 0.35 });
  refLabel(g, T, { str: 'ISAÍAS 53:5', at: info.shot.start + 0.2, dur: info.dur - 0.4 });
  impact(g, T, { str: 'PELAS SUAS FERIDAS', at: wt('pelas', 65) - 0.05, dur: 1.5, y: E.H * 0.88, size: 78, color: '#f6e2b0', shade: 0.6 });
  impact(g, T, { str: 'SERÍAMOS CURADOS', at: wt('seriamos', 66) - 0.05, dur: 1.0, y: E.H * 0.88, size: 78, color: GOLD, shade: 0.6 });
} });

// r20 — Pedro, já idoso, escreve sua carta; arco dourado do profeta ao apóstolo
registerShot('r20', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.08, u), x: lerp(-30, 10, u) };
  blurLayer(g, 10, g => chamber(g, t, { x: 0 }, { lampX: 0.16, winX: 0.86, cold: 1.8 }), cam, 0.4);
  veil(g, '#05040a', 0.2);
  const fl = 0.85 + 0.15 * noise(t * 7, 5);
  layer(g, cam, 0.6, g => { glow(g, E.W * 0.16, E.H * 0.72, 700 * fl, '#ff9a3a', 0.26); glow(g, E.W * 0.86, E.H * 0.2, 600, '#9fb2e0', 0.16); });
  layer(g, cam, 1, g => profile(g, E.W * 0.6, E.H * 0.44, 220, { facing: -1, rim: mix('#ffb35a', '#ffd890', 0.3 * fl), mantle: PROPHET.peter, dir: [1, -0.15], rimW: 9, eye: 0.45, drop: 0.3 }));
  layer(g, cam, 1.25, g => { scroll(g, E.W * 0.24, E.H * 0.96, 600, 200, t, { rot: 0.06, seed: 31, reveal: 0.6 }); quill(g, E.W * 0.3, E.H * 0.9, t, '#ffc070'); });
  FX.dust(g, t, { count: 40, color: '#ffcf9a', a: 0.35 });
  refLabel(g, T, { str: '1 PEDRO 2:24', at: wt('pedro', 70), dur: info.dur - 1.8 });
  motifArc(g, T, wt('cumprimento', 71) - 0.3, { by: 0.99, w: 0.9 });
} });
