// act2.js — CENAS 3–4: a profecia de Belém; o rei e o jumentinho (0:26–0:45)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land } from '../sets/sets.js';
import { wt, GOLD, WARM, CREAM, PROPHET, MARY, JOSEPH, PEOPLE, chamber, bethlehem, scroll, rider, palmBranch, motifArc, robed, RP, rpAt, profile, impact, refLabel, shafts, cloudBank, oilLamp, houses, JESUS } from '../xref.js';

// r07 — Miqueias de perfil, lamparina: 700 ANOS
registerShot('r07', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.08, u), x: lerp(-20, 20, u) };
  blurLayer(g, 10, g => chamber(g, t, { x: 0 }, { lampX: 0.8, winX: 0.12 }), cam, 0.4);
  veil(g, '#05040a', 0.25);
  const fl = 0.85 + 0.15 * noise(t * 7, 2);
  layer(g, cam, 0.6, g => { glow(g, E.W * 0.82, E.H * 0.7, 700 * fl, '#ff9a3a', 0.28); glow(g, E.W * 0.82, E.H * 0.7, 80, '#ffe0a0', 0.6 * fl); });
  layer(g, cam, 1, g => profile(g, E.W * 0.4, E.H * 0.46, 230, { rim: mix('#ffb35a', '#ffd890', 0.3 * fl), mantle: PROPHET.micah, dir: [1, -0.2], rimW: 9, eye: 0.5, drop: 0.12 }));
  layer(g, cam, 1.3, g => blurLayer(g, 6, g => scroll(g, E.W * 0.8, E.H * 0.95, 520, 220, t, { rot: -0.08, seed: 8 })));
  FX.dust(g, t, { count: 45, color: '#ffcf9a', a: 0.35 });
  refLabel(g, T, { str: 'MIQUEIAS 5:2', at: info.shot.start + 0.3, dur: info.dur - 0.5 });
  impact(g, T, { str: '700 ANOS', at: wt('700', 26) - 0.05, dur: 2.2, y: E.H * 0.82, size: 104, color: '#f6e2b0', shade: 0.6 });
} });

// r08 — Belém na colina, à noite
registerShot('r08', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.12, 1.0, ease.out(u)), x: lerp(60, -20, u), y: lerp(-40, 0, u) };
  const { GY } = bethlehem(g, t, cam, { starX: 0.6 });
  // pastores e ovelhas no campo em primeiro plano
  layer(g, cam, 0.75, g => { robed(g, { x: E.W * 0.16, y: GY + 120, s: 0.75, facing: 1, pose: RP.lookUp, who: PEOPLE(1), rim: { color: '#c8d2f0', dir: [0.4, -1], w: 3 } }); for (let i = 0; i < 6; i++) { const x = E.W * 0.24 + i * 46, y = GY + 110 + (i % 2) * 14; g.fillStyle = '#c8d2f0'; g.beginPath(); g.ellipse(x, y - 22, 26, 15, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = S().ink; g.beginPath(); g.ellipse(x + 1, y - 21, 25, 14, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x - 15, y - 12, 4, 12); g.fillRect(x + 12, y - 12, 4, 12); } });
  FX.dust(g, t, { count: 30, color: '#cfd6ff', a: 0.25, speed: 10 });
  impact(g, T, { str: 'BELÉM', at: wt('belem', 32) - 0.05, dur: 1.6, y: E.H * 0.62, size: 140, color: '#f6e2b0', shade: 0.5 });
} });

// r09 — a casa em Belém: Maria com o menino, José; luz da estrela
registerShot('r09', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.15, 1.26, u), x: lerp(-40, 10, u), y: 60 };
  const { GY } = chamber(g, t, cam, { lamp: false, winX: 0.7, cold: 2 });
  // feixe da estrela pela janela
  layer(g, cam, 0.4, g => FX.lightCone(g, E.W * 0.7, E.H * 0.18, { angle: Math.PI / 2 + 0.55, spread: 0.3, len: 1100, color: '#dfe6ff', a: 0.16 }));
  layer(g, cam, 0.85, g => { oilLamp(g, E.W * 0.16, GY + 10, t, 2); glow(g, E.W * 0.17, GY - 20, 600, '#ff9a3a', 0.16); FX.pool(g, E.W * 0.45, GY + 40, 700, 90, '#ffc06a', 0.18); });
  const mx = E.W * 0.47, my = GY + 90;
  layer(g, cam, 1, g => {
    robed(g, { x: E.W * 0.32, y: GY + 60, s: 1.75, facing: 1, pose: RP.bow, who: JOSEPH, rim: { color: '#ffb35a', dir: [-0.6, -1], w: 5 } });
    g.strokeStyle = S().ink; g.lineWidth = 9; g.beginPath(); g.moveTo(E.W * 0.36, GY + 60); g.lineTo(E.W * 0.38, GY - 360); g.stroke();
    const h = robed(g, { x: mx, y: my, s: 1.7, facing: 1, pose: { ...RP.sitBow, hF: [44, -96], hB: [38, -100] }, who: MARY, rim: { color: '#dfe6ff', dir: [0.7, -1], w: 5 } });
    // o menino envolto em panos, nos braços de Maria
    const bx = mx + 78 * 1.7, by = my - 98 * 1.7 * 0.6;
    glow(g, bx, by, 220, '#ffe6b0', 0.35 + 0.05 * Math.sin(T * 3)); g.fillStyle = '#f0e2c0'; g.beginPath(); g.ellipse(bx, by, 46, 22, -0.2, 0, Math.PI * 2); g.fill(); circle(g, bx + 40, by - 10, 14, '#e8d6b0');
  });
  FX.dust(g, t, { count: 40, color: '#ffe6c0', a: 0.35 });
  refLabel(g, T, { str: 'MATEUS 2:6', at: wt('mateus', 33), dur: info.dur - 0.6 });
  motifArc(g, T, wt('cumprimento', 34) - 0.2, { by: 0.99, w: 0.9 });
} });

// r10 — Zacarias no monte ao entardecer, aponta para Jerusalém: UM REI
registerShot('r10', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.08, u), x: lerp(40, -10, u) };
  const { GY } = land(g, t, cam, { sky: 'dawn', light: 0.8, city: true, sunX: 0.36, sunY: 0.36 });
  layer(g, cam, 0.9, g => {
    g.fillStyle = '#0a0808'; g.beginPath(); g.moveTo(E.W * 0.55, E.H * 2); g.quadraticCurveTo(E.W * 0.7, GY - 40, E.W * 1.3, GY - 20); g.lineTo(E.W * 1.3, E.H * 2); g.closePath(); g.fill();
    robed(g, { x: E.W * 0.78, y: GY - 10, s: 1.5, facing: -1, pose: rpAt(t, [[0, 'stand'], [0.9, 'give']], 0.8), who: { robe: '#0b0a0c', mantle: PROPHET.zech, hood: true, beard: true }, rim: { color: '#ffc070', dir: [-1, -0.6], w: 5 } });
  });
  FX.dust(g, t, { count: 40, color: '#ffd9a0', a: 0.3 });
  refLabel(g, T, { str: 'ZACARIAS 9:9', at: info.shot.start + 0.3, dur: info.dur - 0.5 });
  impact(g, T, { str: 'UM REI', at: wt('rei', 37) - 0.05, dur: 1.9, y: E.H * 0.22, size: 120, color: '#f6e2b0', shade: 0.5 });
} });

// Jerusalém: muralha com a porta, manhã dourada
function gate(g, t, cam, o = {}) {
  const M = mood('golden'), GY = E.H * (o.gy ?? 0.8), gx = E.W * (o.gateX ?? 0.84);
  layer(g, cam, 0.05, g => { backdrop(g, ['#1a2236', '#5a4a4a', '#c88a50', '#f0c888']); glow(g, E.W * 0.35, E.H * 0.3, 800, '#ffd890', 0.25); });
  layer(g, cam, 0.1, g => cloudBank(g, t, { y: E.H * 0.12, h: 180, count: 10, color: '#3a2a2a', seed: 31, drift: 6, light: '#ffc070', a: 0.6 }));
  layer(g, cam, 0.2, g => houses(g, { y: GY - 330, color: '#4a3a30', win: '#ffd890', seed: 12, hMin: 60, hMax: 200, lit: 0, domes: true }));
  layer(g, cam, 0.45, g => {
    g.fillStyle = linGrad(g, 0, GY - 420, 0, GY, ['#5a4632', '#2a1e16']); g.fillRect(-E.W, GY - 380, E.W * 3, 420);
    for (let x = -E.W; x < E.W * 2; x += 70) g.fillRect(x, GY - 410, 40, 34);   // ameias
    g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(-E.W, GY - 380, E.W * 3, 3);
    // torre e porta em arco
    g.fillStyle = '#3a2c20'; g.fillRect(gx - 220, GY - 560, 440, 600); for (let x = gx - 220; x < gx + 220; x += 70) g.fillRect(x, GY - 590, 40, 34);
    g.fillStyle = '#0c0806'; g.beginPath(); g.moveTo(gx - 110, GY + 10); g.lineTo(gx - 110, GY - 230); g.arc(gx, GY - 230, 110, Math.PI, 0); g.lineTo(gx + 110, GY + 10); g.closePath(); g.fill();
    glow(g, gx, GY - 120, 200, '#ffb35a', 0.15);
  });
  layer(g, cam, 0.8, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H + 200, ['#3a2c20', '#120c08']); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.fog(g, GY - 60, 120, '#c8a070', 0.18); });
  return { GY, M };
}
const crowdRow = (g, t, x0, x1, y, s, seed, rim, palms = 0.5, f = 1) => { const r = rng(seed); for (let x = x0; x < x1; x += 110 * s + r() * 150 * s) { const k = r(), raise = k < palms; const h = robed(g, { x, y: y + r() * 10 * s, s, facing: r() < 0.5 ? f : -f, pose: raise ? { ...RP.bless, hF: [40, -200] } : RP.stand, who: PEOPLE(Math.floor(k * 30)), rim: { color: rim, dir: [-0.6, -1], w: 3.5 } }); if (raise) palmBranch(g, x + (40 * s) * (r() < 0.5 ? f : -f), y - 200 * s, 120 * s, -1.5 + (r() - 0.5) * 0.6, S().ink, t, k * 20); } };

// r11 — plano aberto: Jesus entra pela porta montado num jumento
registerShot('r11', { draw(g, t, info) {
  const T = info.globalT, u = t / info.dur, cam = { z: 1.02, x: lerp(-60, 60, ease.inOut(u)) };
  const { GY } = gate(g, t, cam, {});
  layer(g, cam, 0.7, g => crowdRow(g, t, -200, E.W * 0.72, GY - 4, 0.42, 7, '#ffd08a', 0.6));
  layer(g, cam, 0.85, g => {
    for (let i = 0; i < 7; i++) { const x = E.W * 0.12 + i * 150; g.fillStyle = PEOPLE(i).mantle; g.beginPath(); g.ellipse(x, GY + 70, 70, 10, 0, 0, Math.PI * 2); g.fill(); }   // mantos no caminho
    rider(g, E.W * 0.3 + t * 60, GY + 80, 0.85, 1, t, { walk: t * 4.2, rim: '#ffd08a' });
    for (let i = 0; i < 3; i++) robed(g, { x: E.W * 0.14 + t * 60 - i * 110, y: GY + 84, s: 0.8, facing: 1, pose: RP.stand, who: PEOPLE(i + 3), walk: t * 4 + i, rim: { color: '#ffd08a', dir: [-0.6, -1], w: 3.5 } });
  });
  blurLayer(g, 6, g => crowdRow(g, t, -300, E.W * 1.3, GY + 420, 1.3, 21, '#ffc070', 0.5), cam, 1.1);
  FX.dust(g, t, { count: 40, color: '#ffe0b0', a: 0.35 });
  refLabel(g, T, { str: 'MATEUS 21:5', at: wt('jesus', 41), dur: 3.5 });
} });

// r12 — mais perto: Jesus no jumento passa entre ramos de palmeira
registerShot('r12', { draw(g, t, info) {
  const T = info.globalT, u = t / info.dur, cam = { z: lerp(1.0, 1.06, u), x: t * 40 };
  const { GY } = gate(g, t, { x: 200 + t * 30 }, { gateX: 1.1, gy: 0.86 });
  const y = E.H * 0.97;
  layer(g, cam, 0.6, g => crowdRow(g, t, -200, E.W * 1.4, E.H * 0.84, 0.75, 3, '#ffd08a', 0.7));
  layer(g, cam, 1, g => { for (let i = 0; i < 6; i++) { g.fillStyle = shade(PEOPLE(i).mantle, 0.2); g.beginPath(); g.ellipse(E.W * 0.1 + i * 330, y - 4, 160, 18, 0, 0, Math.PI * 2); g.fill(); } rider(g, E.W * 0.42 + t * 60, y, 1.45, 1, t, { walk: t * 4.4, rim: '#ffd890' }); });
  blurLayer(g, 12, g => { for (let i = 0; i < 6; i++) palmBranch(g, -100 + i * 420 - t * 120, E.H * 1.08, 520, -1.2 - (i % 3) * 0.25, '#0a0a06', t, i * 3); }, null);
  FX.dust(g, t, { count: 40, color: '#ffe0b0', a: 0.35 });
  motifArc(g, T, info.shot.start + 0.3, { by: 1.02, w: 0.9, dur: 1.3 });
} });
