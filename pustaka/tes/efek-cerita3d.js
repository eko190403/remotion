// ==========================================================================
// EFEK-CERITA3D.JS — efek yang ikut bercerita, menempel ke kepala tokoh Rig3D (pustaka bersama). Pasang setelah rig3d.js.
//   const kr = EfekCerita.keringat(scene);   kr.update(t, k, level 0..1)  tetes keringat bertambah sesuai level; >0.35 muncul tetes besar gaya komik di pelipis
//   const as = EfekCerita.asapKepala(scene); as.update(t, k, kuat 0..1)   kepulan asap dari ubun-ubun (kepala "panas")
//   .sembunyi() di keduanya. Deterministik dari t.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x === undefined ? 0 : x));
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();

  function keringat(scene) {
    const g = new T3.Group(); scene.add(g);
    const m = new T3.MeshStandardMaterial({ color: lin("#a8e2ff"), roughness: 0.08, emissive: lin("#3a8ac8"), emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
    const tetes = () => { const d = new T3.Group(); d.add(new T3.Mesh(new T3.SphereGeometry(0.02, 14, 10), m)); const c = new T3.Mesh(new T3.ConeGeometry(0.0196, 0.036, 14), m); c.position.y = 0.027; d.add(c); return d; };
    const N = 8, L = []; for (let i = 0; i < N; i++) { const d = tetes(); g.add(d); L.push(d); }
    const besar = tetes(); g.add(besar);
    function update(t, k, level) {
      level = cl(level, 0, 1); g.visible = level > 0.01; if (!g.visible) return;
      const kp = k.J.tengkorak; kp.updateWorldMatrix(true, false); const R = k.U.kepalaR, sk = (k.D.skala || 1);
      const di = (dx, dy, dz, rr) => kp.localToWorld(new V(dx, dy, dz).normalize().multiplyScalar(R * (rr || 1.02)));
      L.forEach((d, i) => {
        const aktif = i < Math.round(level * N); d.visible = aktif; if (!aktif) return;
        const sx = i % 2 ? 1 : -1, f = (t * 0.8 + i * 0.37) % 1, y = 0.45 - 1.1 * f;
        d.position.copy(di(sx * (0.85 + 0.06 * Math.sin(i * 3)), y, 0.5 + 0.1 * Math.cos(i), 1.03)); d.scale.setScalar(sk * (0.7 + 0.5 * level) * (f > 0.85 ? (1 - f) / 0.15 : 1)); d.rotation.z = -sx * 0.25;
      });
      besar.visible = level > 0.35; if (besar.visible) { const p = 1 + 0.08 * Math.sin(t * 9); besar.position.copy(di(0.78, 0.5, 0.38, 1.12)); besar.scale.setScalar(sk * 2.4 * (0.6 + 0.4 * level) * p); besar.rotation.z = -0.35; }
    }
    return { update, sembunyi: () => (g.visible = false) };
  }

  function asapKepala(scene) {
    const g = new T3.Group(); scene.add(g);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const tx = new T3.CanvasTexture(c), N = 12, L = [];
    for (let i = 0; i < N; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: lin("#9a9692"), transparent: true, depthWrite: false })); g.add(s); L.push(s); }
    function update(t, k, kuat) {
      kuat = cl(kuat, 0, 1); g.visible = kuat > 0.01; if (!g.visible) return;
      const kp = k.J.tengkorak; kp.updateWorldMatrix(true, false); const R = k.U.kepalaR, sk = k.D.skala || 1, atas = kp.localToWorld(new V(0, R * 1.05, 0));
      L.forEach((s, i) => { const f = (t * 1.1 + i / N) % 1, a = i * 2.4 + f * 3; s.position.set(atas.x + Math.cos(a) * 0.07 * sk * (0.5 + f), atas.y + f * 0.55 * sk, atas.z + Math.sin(a) * 0.07 * sk * (0.5 + f)); s.scale.setScalar(sk * (0.09 + 0.26 * f)); s.material.opacity = kuat * (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85) * 0.9; });
    }
    return { update, sembunyi: () => (g.visible = false) };
  }

  window.EfekCerita = { keringat, asapKepala };
})();
