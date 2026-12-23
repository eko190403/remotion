// ==========================================================================
// SEKUNDER3D.JS — gerak sekunder (overlap & follow-through) untuk Rig3D. Pasang setelah rig3d.js.
//   const sek = Sekunder.buat(k);                 // memakai daftar TOKOH[..].sekunder
//   tiap frame, SETELAH pose/gerak diterapkan:  sek.update(t, poseDi)
// Tiap bagian = pegas sudut (x pitch, y yaw, z roll + naik-turun) yang digerakkan oleh percepatan & percepatan sudut
// sumbernya (dalam ruang lokal sumber) -> topi tertinggal saat kepala menoleh, terdorong maju saat berhenti mendadak, dst.
// Deterministik: bila t meloncat (seek), status direset lalu "dipanaskan" 1.2 dtk dengan memanggil poseDi(τ) (opsional).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, Q = T3.Quaternion;
  const HZ = 240;   // langkah integrasi internal

  function buat(k) {
    const daftar = (k.D && k.D.sekunder) || [];
    const B = daftar.map((d) => {
      const obj = k.root.getObjectByName(d.nama); if (!obj) return null;
      return { d, obj, dasarR: obj.rotation.clone(), dasarP: obj.position.clone(), sumber: k.J[d.sumber], th: new V(), om: new V(), y: 0, vy: 0 };
    }).filter(Boolean);
    let hist = [], tAkhir = null;
    const _q = new Q(), _q2 = new Q(), _p = new V();

    function sampel(t) {
      k.root.updateMatrixWorld(true);
      return B.map((b) => { b.sumber.updateWorldMatrix(true, false); const p = new V(), q = new Q(); b.sumber.matrixWorld.decompose(p, q, new V()); return { p, q }; });
    }
    function reset() { for (const b of B) { b.th.set(0, 0, 0); b.om.set(0, 0, 0); b.y = 0; b.vy = 0; } hist = []; }
    function terapkan() {
      for (const b of B) {
        const ax = b.d.sumbu; b.obj.rotation.set(b.dasarR.x + b.th.x, b.dasarR.y + (ax ? 0 : b.th.y), b.dasarR.z + (ax ? 0 : b.th.z));
        b.obj.position.copy(b.dasarP); b.obj.position.y += b.y;
      }
    }
    // satu frame: hitung percepatan sumber (lokal) dari 3 sampel terakhir, integrasi pegas
    function langkah(t) {
      const s = sampel(t);
      // deteksi CUT/teleport: sumber berpindah > 0.15 m atau berputar > 60° dalam satu frame -> mulai ulang tanpa lonjakan
      if (hist.length) { const pv = hist[hist.length - 1].s; if (s.some((x, i) => x.p.distanceTo(pv[i].p) > 0.15 || x.q.angleTo(pv[i].q) > 1.05)) reset(); }
      hist.push({ t, s }); if (hist.length > 3) hist.shift();
      if (hist.length < 3) return terapkan();
      const [h0, h1, h2] = hist, dt1 = h1.t - h0.t, dt2 = h2.t - h1.t, dt = (dt1 + dt2) / 2; if (dt1 <= 0 || dt2 <= 0) return terapkan();
      B.forEach((b, i) => {
        const a = h0.s[i], c = h1.s[i], e = h2.s[i], d = b.d;
        // percepatan linear world -> lokal sumber
        const v1 = c.p.clone().sub(a.p).divideScalar(dt1), v2 = e.p.clone().sub(c.p).divideScalar(dt2), acc = v2.clone().sub(v1).divideScalar(dt);
        const inv = _q.copy(e.q).invert(); acc.applyQuaternion(inv);
        // kecepatan sudut lokal dari selisih quaternion
        const w = (qa, qb, h) => { const dq = _q2.copy(qa).invert().multiply(qb); if (dq.w < 0) { dq.x *= -1; dq.y *= -1; dq.z *= -1; dq.w *= -1; } const sn = Math.sqrt(dq.x * dq.x + dq.y * dq.y + dq.z * dq.z), ang = 2 * Math.atan2(sn, dq.w); return sn < 1e-9 ? new V() : new V(dq.x / sn, dq.y / sn, dq.z / sn).multiplyScalar(ang / h); };
        const al = w(c.q, e.q, dt2).sub(w(a.q, c.q, dt1)).divideScalar(dt);
        // gaya: inersia melawan percepatan sumber
        const F = new V(-acc.z * d.gl - al.x * d.ga, -al.y * d.ga * 1.5, acc.x * d.gl - al.z * d.ga);
        const n = Math.max(1, Math.round(dt2 * HZ)), h = dt2 / n;
        for (let j = 0; j < n; j++) {
          for (const ax of ["x", "y", "z"]) { b.om[ax] += (F[ax] - d.K * b.th[ax] - d.C * b.om[ax]) * h; b.th[ax] += b.om[ax] * h; b.th[ax] = Math.max(-d.batas, Math.min(d.batas, b.th[ax])); }
          if (d.naik) { b.vy += (-acc.y * 0.02 - d.K * b.y - d.C * b.vy) * h; b.y += b.vy * h; b.y = Math.max(-d.naik, Math.min(d.naik, b.y)); }
        }
      });
      terapkan();
    }
    function update(t, poseDi) {
      const lompat = tAkhir == null || t <= tAkhir || t - tAkhir > 0.1;
      if (lompat) {
        reset();
        if (poseDi) { for (let tt = Math.max(0, t - 1.2); tt < t - 1e-6; tt += 1 / 60) { poseDi(tt); terapkanDasar(); langkah(tt); } poseDi(t); }
      }
      terapkanDasar(); langkah(t); tAkhir = t;
    }
    // kembalikan bagian sekunder ke posisi dasar sebelum sampling (agar tidak menumpuk)
    function terapkanDasar() { for (const b of B) { b.obj.rotation.copy(b.dasarR); b.obj.position.copy(b.dasarP); } }
    return { update, reset, potong: reset, bagian: B };   // potong(): panggil saat cut kamera/teleport tokoh
  }
  window.Sekunder = { buat };
})();
