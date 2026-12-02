// capa.js — capa vertical (1080×1920) para Reels: corpo em holograma com a coluna (33) e as costelas (12) acesas,
// cruz de luz atrás, título em Playfair. Texto principal dentro da área central 4:5 (y 285–1635) que aparece no perfil.
import { E, S, registerShot, glow, alpha, linGrad, radGrad, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { ICE, ICE2, GOLD, labVoid, bodyGhost, spineSide, ribcage, heart, brain, organs, vagusPaths, neon, bigNum } from '../anat.js';

function title(g, str, y, size, o = {}) {
  g.save(); g.font = `${o.weight || 900} ${size}px "Digits", "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${o.spacing ?? size * 0.08}px`;
  g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 30 * E.PX; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(str, E.W / 2, y + 4);
  g.shadowColor = alpha(o.glow || '#ffb35a', 0.8); g.shadowBlur = (o.blur ?? 36) * E.PX; g.fillStyle = o.color || S().ui.gold; g.fillText(str, E.W / 2, y);
  g.shadowBlur = 0; g.fillStyle = linGrad(g, 0, y - size / 2, 0, y + size / 2, o.grad || ['#fff4d8', o.color || S().ui.gold, '#c8903a']); g.fillText(str, E.W / 2, y);
  g.restore();
}

registerShot('capa', { draw(g, t) {
  const cam = { z: 1 };
  labVoid(g, 0.7, cam, { color: ICE2, light: 1.1, ly: 0.36 });
  // cruz de luz atrás do corpo
  const cx = E.W / 2, u = 175, top = 330;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['rgba(255,216,144,0)', 'rgba(255,216,144,.22)', 'rgba(255,216,144,0)']); g.fillRect(cx - 34, 0, 68, E.H);
  g.fillStyle = linGrad(g, 0, 0, E.W, 0, ['rgba(255,216,144,0)', 'rgba(255,216,144,.2)', 'rgba(255,216,144,0)']); g.fillRect(0, top + 1.9 * u - 30, E.W, 60);
  g.restore();
  glow(g, cx, top + 2.2 * u, 700, '#ffd890', 0.22);
  // corpo
  bodyGhost(g, cx, top, u, { color: ICE });
  organs(g, cx, top, u, { a: 0.5 });
  ribcage(g, cx, top, u, 0, { color: '#f0d49a' });
  // coluna: 33 vértebras douradas, finas (sem halo grande)
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 33; i++) { const k = i / 32, y = top + (0.95 + k * 3.35) * u, w = (i < 7 ? 9 : i < 24 ? 11 + (i - 7) * 0.35 : 15 - (i - 24) * 1.4);
    g.fillStyle = alpha(GOLD, 0.85); g.beginPath(); g.ellipse(cx, y, Math.max(3, w), 3.35 * u / 33 * 0.34, 0, 0, Math.PI * 2); g.fill(); }
  g.restore(); glow(g, cx, top + 2.6 * u, 260, GOLD, 0.12);
  heart(g, cx + 0.14 * u, top + 2.35 * u, 0.17, 0, { pulse: 1, holo: 0.2 });
  brain(g, cx, top + 0.42 * u, 0.32 * u, 1.3, { color: '#e8d8b8', sparks: 1 });
  const V = vagusPaths(cx, top, u); for (const p of [V.left, V.right]) neon(g, p, 2.4, GOLD, 0.7);
  FX.dust(g, 0.5, { count: 90, color: '#ffe8c8', a: 0.45 });
  // números com legendas
  bigNum(g, '33', E.W * 0.17, top + 1.55 * u, 150);
  bigNum(g, '12', E.W * 0.83, top + 2.55 * u, 150);
  const small = (s, x, y) => { g.save(); g.font = `700 28px "Playfair Display"`; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillStyle = S().ui.cream; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 12; g.fillText(s, x, y); g.restore(); };
  small('VÉRTEBRAS', E.W * 0.17, top + 1.55 * u + 100); small('COSTELAS', E.W * 0.83, top + 2.55 * u + 100);
  // sombra para o título embaixo
  g.fillStyle = linGrad(g, 0, E.H * 0.6, 0, E.H, ['rgba(3,6,12,0)', 'rgba(3,6,12,.85)', 'rgba(3,6,12,.95)']); g.fillRect(0, E.H * 0.6, E.W, E.H * 0.4);
  // topo: chamada curta
  title(g, 'DEUS DEIXOU', 1290, 84, { color: '#f4e6c8', grad: ['#ffffff', '#f4e6c8', '#c8b490'], glow: '#9fd4ff', blur: 24 });
  title(g, 'UMA MENSAGEM', 1395, 84, { color: '#f4e6c8', grad: ['#ffffff', '#f4e6c8', '#c8b490'], glow: '#9fd4ff', blur: 24 });
  title(g, 'NO SEU CORPO?', 1530, 100, { spacing: 4 });
  g.fillStyle = alpha(GOLD, 0.7); g.fillRect(E.W / 2 - 200, 1610, 400, 3);
} });
