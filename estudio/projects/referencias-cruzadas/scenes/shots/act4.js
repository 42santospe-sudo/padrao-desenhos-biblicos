// act4.js — CENAS 8–9: uma única história; encerramento (1:14–1:39)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { wt, GOLD, WARM, CREAM, NCH, NT0, ch, PAIRS, chartArcs, chartBars, chartX, hlArc, chartLabel, desk, bible, candle, impact, refLabel } from '../xref.js';

const night = (g) => backdrop(g, ['#000000', '#04050b', '#0a0c14']);
const shadeText = (g, y, a = 0.6, h = 300) => { g.save(); g.globalAlpha = a; g.fillStyle = linGrad(g, 0, y - h / 2, 0, y + h / 2, ['rgba(0,0,0,0)', 'rgba(0,0,0,.85)', 'rgba(0,0,0,0)']); g.fillRect(-E.W, y - h / 2, E.W * 3, h); g.restore(); };
const GFULL = () => ({ cx: E.W / 2, by: E.H * 0.83, w: E.W * 0.9 });

// r21 — de volta ao gráfico; a câmera recua
registerShot('r21', { draw(g, t, info) {
  const u = ease.out(t / info.dur), cam = { z: lerp(1.25, 1.0, u), y: lerp(-80, 0, u) }; night(g);
  const G = GFULL();
  layer(g, cam, 1, g => { chartArcs(g, G, { a: 1.15 }); chartBars(g, G, {}); });
  FX.dust(g, t, { count: 40, color: '#ffd9a0', a: 0.25 });
} });

// r22 — os arcos se apagam, os livros se afastam soltos
registerShot('r22', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 0.96, u) }; night(g);
  const G = GFULL(), k = ease.inOut(prog(T, wt('conjunto', 76) - 0.2, wt('desconectadas', 77) + 0.6));
  const flick = k > 0 && k < 1 ? 0.85 + 0.15 * noise(T * 20, 3) : 1;
  layer(g, cam, 1, g => { chartArcs(g, G, { a: 1.15 * (1 - k) * flick }); chartBars(g, G, { gap: 7 * k, drift: 26 * k, a: lerp(1, 0.7, k) }); });
  FX.dust(g, t, { count: 30, color: '#ffd9a0', a: 0.2 });
} });

// r23 — tudo se reconecta em ouro e aponta para um ponto de luz: UMA ÚNICA HISTÓRIA
registerShot('r23', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.1, u), y: lerp(0, -40, u) }; night(g);
  const G = GFULL(), t0 = wt('unica', 79) - 0.3, k = ease.inOut(prog(T, info.shot.start, info.shot.start + 0.6));
  const jx = chartX(G, (ch('Mt', 1) + ch('Jo', 21)) / 2), jt = wt('jesus', 82) - 0.3, j = ease.out(prog(T, jt - 0.6, jt + 0.6));
  layer(g, cam, 1, g => {
    chartArcs(g, G, { a: 0.85, gold: 1, reveal: ease.inOut(prog(T, info.shot.start, t0 + 1.4)) });
    chartBars(g, G, { gap: 7 * (1 - k), drift: 26 * (1 - k), a: 0.9 });
    PAIRS.forEach((P, i) => hlArc(g, G, P.a, P.b, ease.inOut(prog(T, wt('construida', 80) + i * 0.25, wt('construida', 80) + 1.3 + i * 0.25)), { t: T, w: 3 }));
    // o centro: luz sobre os Evangelhos
    if (j > 0) { glow(g, jx, G.by - 20, 900 * j, '#ffe6b0', 0.3 * j); glow(g, jx, G.by - 20, 140, '#fffaf0', 0.8 * j); FX.godRays(g, jx, G.by - 20, { count: 12, angle: -Math.PI / 2, spread: 2.6, len: E.H * 1.2, color: '#ffe2a8', a: 0.07 * j, t: T }); }
  });
  FX.dust(g, t, { count: 50, color: '#ffe0b0', a: 0.35 });
  shadeText(g, E.H * 0.3, 0.7 * ease.out(prog(T, t0, t0 + 0.4)), 300);
  impact(g, T, { str: 'UMA ÚNICA HISTÓRIA', at: t0, dur: 2.6, y: E.H * 0.3, size: 104, color: '#f6e2b0' });
} });

// r24 — Bíblia aberta à luz de vela; uma página vira
registerShot('r24', { draw(g, t, info) {
  const u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.1, u), y: lerp(-20, 20, u) };
  const { TY } = desk(g, t, cam, { ty: 0.55, lightX: 0.25 });
  layer(g, cam, 0.85, g => { candle(g, E.W * 0.16, TY + 140, t, 1.2, 2); bible(g, E.W * 0.55, TY + 210, 1150, t, { turn: ease.inOut(prog(t, 0.7, 2.4)), glow: 0.35 }); });
  FX.dust(g, t, { count: 45, color: '#ffcf9a', a: 0.35 });
} });

// r25 — perto das páginas, a luz sobe do livro: O SEU SIM
registerShot('r25', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.12, u), y: lerp(0, -30, u) };
  const { TY } = desk(g, t, cam, { ty: 0.5, lightX: 0.5 });
  const gl = lerp(0.4, 1.3, ease.inOut(prog(T, info.shot.start, wt('sim', 90))));
  layer(g, cam, 0.9, g => bible(g, E.W * 0.5, E.H * 0.82, 2100, t, { glow: gl, seed: 9 }));
  layer(g, cam, 1.2, g => blurLayer(g, 8, g => candle(g, E.W * 0.06, E.H * 1.05, t, 2.2, 5)));
  FX.dust(g, t, { count: 60, color: '#ffe0b0', a: 0.4, speed: 18 });
  refLabel(g, T, { str: '2 CORÍNTIOS 1:20', at: wt('promessas', 88) - 0.3, dur: 3.0 });
  impact(g, T, { str: 'O SEU SIM', at: wt('sim', 90) - 0.25, dur: 1.4, y: E.H * 0.3, size: 132, color: '#fff0c8', shade: 0.4 });
} });

// r26 — as cinco passagens lado a lado
registerShot('r26', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.08, 1.0, u) };
  blurLayer(g, 12, g => { desk(g, t, cam, { ty: 0.5 }); bible(g, E.W * 0.5, E.H * 0.82, 2100, t, { glow: 0.6, seed: 9 }); });
  veil(g, '#05040a', 0.68);
  const t0 = wt('cinco', 92) - 0.4;
  PAIRS.forEach((P, i) => {
    const at = t0 + i * 0.3, a = ease.out(prog(T, at, at + 0.5)), y = E.H * (0.24 + i * 0.13), dx = lerp(-30, 0, a);
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = '700 46px "Digits", "Playfair Display"'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '8px'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 14;
    g.textAlign = 'right'; g.fillStyle = CREAM; g.fillText(P.A, E.W * 0.43 + dx, y); g.textAlign = 'left'; g.fillStyle = GOLD; g.fillText(P.B, E.W * 0.57 - dx, y); g.restore();
    hlArc(g, { cx: E.W / 2, by: y + 6, w: E.W * 0.1 }, 0, NCH - 1, ease.inOut(prog(T, at + 0.15, at + 0.8)), { t: T, w: 2.5, a });
  });
  FX.dust(g, t, { count: 40, color: '#ffe0b0', a: 0.3 });
} });

// r27 — encerramento: A BÍBLIA CONTA UMA ÚNICA HISTÓRIA. E O CENTRO DELA É JESUS.
registerShot('r27', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.06, u), y: lerp(10, -10, u) };
  const { TY } = desk(g, t, cam, { ty: 0.62, lightX: 0.5 });
  layer(g, cam, 0.85, g => { candle(g, E.W * 0.12, TY + 120, t, 1.1, 7); candle(g, E.W * 0.88, TY + 120, t, 1.1, 9); bible(g, E.W * 0.5, TY + 230, 1250, t, { glow: lerp(0.5, 1.0, u), seed: 4 }); });
  FX.dust(g, t, { count: 50, color: '#ffe0b0', a: 0.35 });
  const s0 = info.shot.start;
  shadeText(g, E.H * 0.3, 0.7 * ease.out(prog(t, 0, 0.6)), 380);
  impact(g, T, { str: 'A BÍBLIA CONTA UMA ÚNICA HISTÓRIA.', at: s0 + 0.25, dur: 5, y: E.H * 0.24, size: 58, color: CREAM, rules: false, track: 0.2 });
  impact(g, T, { str: 'E O CENTRO DELA É JESUS.', at: s0 + 1.7, dur: 4, y: E.H * 0.37, size: 74, color: GOLD, track: 0.2 });
} });
