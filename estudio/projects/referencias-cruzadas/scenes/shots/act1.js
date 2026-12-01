// act1.js — CENAS 1–2: o grande mistério e as conexões (0:00–0:26)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, lerp, clamp, glow, alpha, shade, mix, circle, linGrad, radGrad, rng, noise, shake } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { land } from '../sets/sets.js';
import { wt, GOLD, WARM, CREAM, NCH, NT0, ch, PAIRS, chartArcs, chartBars, chartX, hlArc, chartLabel, paintChart, scroll, robed, RP, JESUS, impact, refLabel, shafts } from '../xref.js';

const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const shadeText = (g, y, a = 0.6, h = 320) => { g.save(); g.globalAlpha = a; g.fillStyle = linGrad(g, 0, y - h / 2, 0, y + h / 2, ['rgba(0,0,0,0)', 'rgba(0,0,0,.85)', 'rgba(0,0,0,0)']); g.fillRect(-E.W, y - h / 2, E.W * 3, h); g.restore(); };

// r01 — 3D: o gráfico monumental na escuridão; aproximação lenta
registerShot('r01', {
  kind: '3d',
  init(T) {
    const { THREE } = T; const r = rng(5);
    const st = T.stage({ mood: 'night', fov: 40, fog: [12, 90], fogColor: '#020308', sky: ['#000000', '#03040a', '#080a14'], ambient: 0.2, keyIntensity: 0.3, bloom: 1.1 });
    const tex = T.canvasTex(4096, 2048, paintChart);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    wall.position.set(0, 11 - 22 * 0.14 + 0.6, 0); st.add(wall);
    // reflexo no chão escuro
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false }));
    refl.scale.y = -1; refl.position.set(0, -(11 - 22 * 0.14 + 0.6), 0); st.add(refl);
    // poeira suspensa
    const pts = []; for (let i = 0; i < 900; i++) pts.push((r() - 0.5) * 50, r() * 16, -6 + r() * 50);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.05, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); st.add(dust);
    return { stage: st, dust };
  },
  draw(s, t, info, T) {
    s.dust.rotation.y = t * 0.01; s.dust.position.y = -t * 0.05;
    T.dolly(s.stage.camera, t, [[0, { pos: [-3, 1.2, 46], look: [0, 7.5, 0], fov: 42 }], [info.dur, { pos: [-0.8, 3.6, 22], look: [0, 9.5, 0], fov: 40 }]]);
  },
});

// r02 — close nos arcos; contador até 63.779 + LIGAÇÕES
registerShot('r02', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.1, u), x: lerp(-40, 40, u) };
  backdrop(g, ['#000000', '#03040a', '#080a12']);
  const G = { cx: E.W * 0.52, by: E.H * 1.55, w: E.W * 2.9 };
  layer(g, cam, 0.6, g => { chartArcs(g, G, { a: 1.25 }); });
  FX.dust(g, t, { count: 50, color: '#ffd9a0', a: 0.3 });
  const t0 = wt('63', 4) + 0.05, t1 = wt('ligacoes', 6) - 0.1, k = ease.out(prog(T, t0, t1));
  shadeText(g, E.H * 0.47, 0.75 * ease.out(prog(T, t0 - 0.3, t0 + 0.3)), 420);
  if (T >= t0 - 0.1) {
    const a = ease.out(prog(T, t0 - 0.1, t0 + 0.3)), sc = T > t1 ? lerp(1.1, 1, ease.out(prog(T, t1, t1 + 0.5))) : 1, [sx, sy] = shake(T - t1, T > t1 && T < t1 + 0.35 ? 7 : 0, 12);
    g.save(); g.translate(E.W / 2 + sx, E.H * 0.42 + sy); g.scale(sc, sc); g.globalAlpha = a; g.font = '900 190px "Digits", "Playfair Display"'; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '10px';
    g.shadowColor = alpha('#ffb35a', 0.8); g.shadowBlur = T > t1 ? 50 : 20; g.fillStyle = '#f6e2b0'; g.fillText(fmt(63779 * k), 0, 0); g.restore();
  }
  impact(g, T, { str: 'LIGAÇÕES', at: t1 + 0.05, dur: 1.2, y: E.H * 0.62, size: 86, color: CREAM, rules: true });
} });

// r03 — o gráfico inteiro (recuo); créditos
registerShot('r03', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.35, 1.0, ease.out(u)), y: lerp(-120, 0, ease.out(u)) };
  backdrop(g, ['#000000', '#04050b', '#0a0c14']);
  const G = { cx: E.W / 2, by: E.H * 0.83, w: E.W * 0.9 };
  layer(g, cam, 1, g => {
    glow(g, E.W / 2, E.H * 0.6, 900, '#3a4a8a', 0.12);
    chartArcs(g, G, { a: 1.2 }); chartBars(g, G, { sweep: lerp(-0.1, 1.1, prog(t, 0.2, 2.4)) });
    // pulso de luz que percorre a rede
    const p = prog(t, 0.2, 2.4); if (p > 0 && p < 1) { const x = chartX(G, p * NCH); glow(g, x, G.by - 120, 420, '#ffe6b0', 0.18); }
  });
  FX.dust(g, t, { count: 40, color: '#ffd9a0', a: 0.25 });
  const at = wt('criado', 9) + 0.2, a = ease.out(prog(T, at, at + 0.7)) * (1 - ease.in(prog(t, info.dur - 0.4, info.dur)));
  if (a > 0) { chartLabel(g, 'CHRIS HARRISON  ·  CHRISTOPH RÖMHILD', E.W / 2, E.H * 0.955, a, 30, CREAM); }
} });

// r04 — rasante pela base: 1.189 capítulos
registerShot('r04', { draw(g, t, info) {
  const T = info.globalT, u = t / info.dur, cam = { z: 1.04, r: -0.015, y: lerp(10, -10, u) };
  backdrop(g, ['#000000', '#05060c', '#0e0e16']);
  const G = { cx: lerp(E.W * 1.45, -E.W * 0.45, ease.inOut(u)), by: E.H * 0.5, w: E.W * 3.3 };
  const sweep = (E.W / 2 - (G.cx - G.w / 2)) / G.w;
  layer(g, cam, 1, g => {
    chartArcs(g, G, { a: 0.9 });
    chartBars(g, G, { h: 0.75, sweep, a: 0.8 });
    glow(g, E.W / 2, G.by + 60, 380, '#ffe6b0', 0.16);
    // marcas dos testamentos
    const xn = chartX(G, NT0 - 0.5); g.fillStyle = alpha(GOLD, 0.5); g.fillRect(xn - 1, G.by - 30, 2, 260);
  });
  blurLayer(g, 10, g => { FX.dust(g, t, { count: 30, color: '#ffd9a0', a: 0.4, size: 4 }); });
  const at = wt('1189', 14);
  shadeText(g, E.H * 0.8, 0.7 * ease.out(prog(T, at - 0.2, at + 0.3)), 260);
  impact(g, T, { str: '1.189 CAPÍTULOS', at: at - 0.05, dur: 2.4, y: E.H * 0.8, size: 96, color: '#f6e2b0' });
} });

// r05 — arcos longos acendem em ouro: do Antigo ao Novo Testamento
registerShot('r05', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 1.12, u), y: lerp(0, -30, u) };
  backdrop(g, ['#000000', '#04050b', '#0a0c14']);
  const G = { cx: E.W / 2, by: E.H * 0.8, w: E.W * 0.98 };
  const t0 = wt('ligacoes', 20) - 0.2;
  layer(g, cam, 1, g => {
    chartArcs(g, G, { a: lerp(1.1, 0.4, ease.inOut(prog(T, t0 - 0.8, t0 + 0.4))) }); chartBars(g, G, { a: 0.85 });
    PAIRS.slice(0, 3).forEach((P, i) => hlArc(g, G, P.a, P.b, ease.inOut(prog(T, t0 + i * 0.55, t0 + 1.4 + i * 0.55)), { t: T, w: 3 }));
    const la = ease.out(prog(T, wt('atravessam', 20), wt('atravessam', 20) + 0.6));
    chartLabel(g, 'ANTIGO TESTAMENTO', chartX(G, NT0 / 2), G.by + 105, la, 26); chartLabel(g, 'NOVO TESTAMENTO', Math.min(chartX(G, (NT0 + NCH) / 2), E.W * 0.86), G.by + 105, la, 26, GOLD);
  });
  FX.dust(g, t, { count: 40, color: '#ffd9a0', a: 0.3 });
} });

// r06 — pergaminho (profecia) → luz viaja → silhueta de Jesus (cumprimento)
registerShot('r06', { draw(g, t, info) {
  const T = info.globalT, u = ease.inOut(t / info.dur), cam = { z: lerp(1.06, 1.0, u), x: lerp(-30, 30, u) };
  const { GY, M } = land(g, t, cam, { sky: 'dawn', light: 0.7, sunX: 0.78, sunY: 0.36 });
  const sx = E.W * 0.24, sy = GY - 40, jx = E.W * 0.77;
  layer(g, cam, 0.9, g => {
    g.fillStyle = '#120c0a'; g.fillRect(sx - 230, sy + 40, 460, 160);   // pedra
    scroll(g, sx, sy - 20, 380, 200, t, { light: '#ffd890', seed: 5 });
    robed(g, { x: jx, y: GY + 110, s: 1.9, facing: -1, pose: RP.stand, who: JESUS, rim: { color: '#ffe0a0', dir: [0.6, -1], w: 5 } });
  });
  const p = ease.inOut(prog(T, wt('profecias', 22) - 0.2, wt('jesus', 25) - 0.1));
  layer(g, cam, 0.95, g => { const G = { cx: (sx + jx) / 2, by: GY - 150, w: jx - sx }; hlArc(g, G, 0, NCH - 1, p, { t: T, w: 4 }); if (p >= 1) glow(g, jx, GY - 160, 300, '#ffe0a0', 0.25 + 0.05 * Math.sin(T * 4)); });
  FX.dust(g, t, { count: 50, color: '#ffd9a0', a: 0.35 });
} });
