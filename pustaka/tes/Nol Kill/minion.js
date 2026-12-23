/* MINION "NOL KILL" (desain sendiri: prajurit kayu berhelm ember) — Minion.buat("biru") -> { g, set({x, z, arah, t, jalan, pukul, kena, hilang}) }. Tinggi ±0,62 m */
(() => {
  "use strict";
  const T3 = THREE, AA = AsetArena, { mk, mat, EMAS } = AA, P = Math.PI;
  function buat(tim) {
    const C = AA.TIM[tim], G = new T3.Group(), B = new T3.Group(), a = mat(C.a, 0.5), b = mat(C.b, 0.6), ky = mat("#e8b884", 0.75), em = EMAS(), ht = mat("#14161c", 0.4), pt = mat("#ffffff", 0.4); G.add(B);
    mk(new T3.CylinderGeometry(0.1, 0.13, 0.2, 16), a, B, 0, 0.2, 0); mk(new T3.TorusGeometry(0.122, 0.018, 8, 24), em, B, 0, 0.15, 0).rotation.x = P / 2; const K = new T3.Group(); K.position.y = 0.4; B.add(K);
    mk(new T3.SphereGeometry(0.135, 24, 18), ky, K); mk(new T3.CylinderGeometry(0.12, 0.155, 0.13, 20), b, K, 0, 0.095, -0.005); mk(new T3.TorusGeometry(0.155, 0.018, 8, 28), em, K, 0, 0.035, -0.005).rotation.x = P / 2; mk(new T3.ConeGeometry(0.035, 0.12, 10), a, K, 0, 0.21, 0);
    for (const s of [-1, 1]) { const m = mk(new T3.SphereGeometry(0.037, 14, 12), pt, K, s * 0.053, -0.015, 0.113); m.scale.z = 0.6; mk(new T3.SphereGeometry(0.018, 12, 10), ht, K, s * 0.05, -0.015, 0.137); } mk(new T3.BoxGeometry(0.06, 0.012, 0.01), ht, K, 0, -0.072, 0.122);
    const kaki = [-1, 1].map((s) => { const q = new T3.Group(); q.position.set(s * 0.06, 0.12, 0); B.add(q); mk(new T3.BoxGeometry(0.07, 0.11, 0.11), b, q, 0, -0.06, 0.015); return q; }), lengan = [-1, 1].map((s) => { const q = new T3.Group(); q.position.set(s * 0.125, 0.27, 0); B.add(q); mk(new T3.CylinderGeometry(0.028, 0.032, 0.15, 10), a, q, 0, -0.06, 0); mk(new T3.SphereGeometry(0.038, 12, 10), ky, q, 0, -0.14, 0); return q; });
    mk(new T3.CylinderGeometry(0.012, 0.012, 0.36, 8), mat("#8a5a34", 0.8), lengan[0], 0, -0.14, 0.1).rotation.x = P / 2; { const u = mk(new T3.ConeGeometry(0.035, 0.1, 4), mat("#e6ecf8", 0.3), lengan[0], 0, -0.14, 0.32); u.rotation.x = P / 2; } { const t = mk(new T3.CylinderGeometry(0.09, 0.09, 0.02, 20), b, lengan[1], 0.03, -0.1, 0.05); t.rotation.set(P / 2, 0, 0); mk(new T3.CylinderGeometry(0.035, 0.035, 0.03, 16), em, lengan[1], 0.03, -0.1, 0.055).rotation.x = P / 2; }
    G.name = "minion"; Rig3D.pasangGarisTepi(G, 0.006); G.visible = false;
    return { g: G, set(o) { const t = o.t || 0, f = (o.x * 7.3) % 6; G.visible = !(o.hilang >= 1); if (!G.visible) return; G.position.set(o.x, o.y || 0, o.z); G.rotation.set(0, o.arah || 0, 0); G.scale.setScalar(1 - (o.hilang || 0)); const w = o.jalan ? Math.sin(t * 15 + f) : 0, p = o.pukul != null ? Math.max(0, Math.sin(((t * 1.5 + f) % 1) * P * 2)) : 0, e = o.kena > 0 ? Math.exp(-o.kena * 6) : 0;
      kaki[0].rotation.x = w * 0.7; kaki[1].rotation.x = -w * 0.7; B.position.y = o.jalan ? 0.03 * Math.abs(w) : 0.008 * Math.sin(t * 4 + f); B.rotation.set((o.pukul != null ? 0.28 * p : o.jalan ? 0.1 : 0) - 0.5 * e, 0, w * 0.07); lengan[0].rotation.x = -0.5 - 0.35 * w - 0.9 * p; lengan[0].position.z = 0.06 * p; lengan[1].rotation.x = -0.5 + 0.3 * w; } };
  }
  window.Minion = { buat };
})();
