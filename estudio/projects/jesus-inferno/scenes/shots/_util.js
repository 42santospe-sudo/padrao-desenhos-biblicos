// _util.js — utilidades importadas pelas cenas (não é carregado sozinho)
import { linGrad, alpha, glow, rng } from '/engine/core.js';
// rolo de pergaminho aberto (linhas ilegíveis — nunca texto real)
export function scroll(g, t, cx, cy, w, open, o = {}) {
  const h = o.h || 300, lit = o.lit ?? 1, fade = o.fade ?? 1, r = rng(o.seed || 3);
  const W = w * open;
  g.fillStyle = linGrad(g, 0, cy - h / 2, 0, cy + h / 2, ['#8a6a40', '#c8a46a', '#9a7444']); g.fillRect(cx - W / 2, cy - h / 2, W, h);
  g.fillStyle = 'rgba(40,24,10,.25)'; g.fillRect(cx - W / 2, cy - h / 2, W, 10); g.fillRect(cx - W / 2, cy + h / 2 - 10, W, 10);
  g.save(); g.beginPath(); g.rect(cx - W / 2 + 30, cy - h / 2, W - 60, h); g.clip();
  g.strokeStyle = alpha('#2a1808', 0.55 * fade); g.lineWidth = 3; g.lineCap = 'round';
  for (let row = 0; row < 7; row++) { const y = cy - h / 2 + 50 + row * 34; let x = cx - w / 2 + 50; while (x < cx + w / 2 - 50) { const L = 12 + r() * 40; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) g.lineTo(x + k, y + Math.sin(k * 0.7 + row) * 3); g.stroke(); x += L + 10 + r() * 8; } }
  g.restore();
  for (const sx of [-1, 1]) { const x = cx + sx * W / 2; g.fillStyle = linGrad(g, x - 22, 0, x + 22, 0, ['#3a2410', '#7a5428', '#2a1808']); g.fillRect(x - 22, cy - h / 2 - 20, 44, h + 40); g.fillStyle = '#1a0e06'; g.fillRect(x - 10, cy - h / 2 - 46, 20, 30); g.fillRect(x - 10, cy + h / 2 + 16, 20, 30); }
  glow(g, cx, cy, w * 0.6, '#ffc878', 0.18 * lit);
}
