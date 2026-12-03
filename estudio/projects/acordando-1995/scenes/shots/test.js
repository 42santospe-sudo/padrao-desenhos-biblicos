import { registerShot } from '/engine/core.js';
import * as K from '../kit.js';
registerShot('t1', { kind: '3d', init(T) {
  const st = K.cityStage({ fov: 30 }); st.add(K.street({ len: 140, x0: -70, seed: 4 }));
  const w = K.graffitiWall(5, 2.2); w.position.set(-3.2, 0.16, -6.6); st.add(w);
  const h = K.hero(); K.pose(h, K.POSE.pockets()); h.rotation.y = 0.15; st.add(h);
  const h2 = K.hero(); K.pose(h2, K.POSE.hangLoose()); h2.position.set(1.3, 0, 0.2); h2.rotation.y = -0.4; st.add(h2);
  for (let i = 0; i < 3; i++) { const p = K.pedestrian(i); p.position.set(3.5 + i, 0.16, -5.5); st.add(p); }
  const v = K.car({ color: '#3a8a7a' }); v.position.set(5.5, 0, -2.6); st.add(v);
  st.add(K.morro({ z: -150, statue: true }));
  return { stage: st };
}, draw(s, t) { const c = s.stage.camera; c.position.set(0.6, 1.3, 4.6); c.lookAt(0.5, 1.15, 0); } });
registerShot('t2', { kind: '3d', init(T) {
  const st = K.cityStage({ fov: 24 }); st.add(K.street({ len: 60, x0: -30 }));
  const h = K.hero(); K.pose(h, K.POSE.hangLoose()); h.rotation.y = -0.2; st.add(h); return { stage: st };
}, draw(s, t) { const c = s.stage.camera; c.position.set(0.1, 1.65, 2.2); c.lookAt(0, 1.55, 0); } });
