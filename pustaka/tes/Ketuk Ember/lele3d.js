/* LELE 3D — kawanan lele + riak + percikan (konten Ketuk Ember). Semua posisi dihitung langsung dari t (bisa di-seek, tanpa simulasi).
   const L = Lele.buat(scene, { n: 260 })
   L.atur([ { mode, n, pusat: V | (t)=>V, r, y (muka air), batas: [x0,x1,z0,z1], kuat, gendut }, ... ])   kelompok berurutan memakai indeks ikan berikutnya
     mode: "tenang"   berenang pelan di bawah permukaan (samar)
           "berebut"  kepala menyembul berebut di sekitar pusat (pelet), riak rapat
           "bergolak" seperti berebut tapi lebar & ganas, sebagian melompat keluar air, percikan banyak
           "ngekor"   mengekor titik pusat(t) yang bergerak (orang berjalan di tepi kolam)
   L.update(t)  — panggil tiap frame SETELAH atur(). Ikan tak terpakai disembunyikan. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const hs = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), frac = (x) => x - Math.floor(x);

  function buat(scene, o) {
    o = o || {}; const N = o.n || 260, g = new T3.Group(); scene.add(g);
    const LELE = o.kumis !== false;   // lele: badan panjang ramping, sirip punggung panjang, mulut lebar
    const kulit = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: LELE ? 0.4 : 0.22, metalness: LELE ? 0 : 0.1, envMapIntensity: LELE ? 0.4 : 1 });
    const im = (geo, n, m) => { const x = new T3.InstancedMesh(geo, m || kulit, n); x.frustumCulled = false; x.castShadow = true; x.receiveShadow = true; x.userData.tanpaTinta = true; g.add(x); return x; };
    // badan memanjang (sumbu +Z = depan), kepala pipih lebar, sirip ekor, sirip punggung, 2 kumis panjang + 2 pendek
    const gBadan = new T3.SphereGeometry(1, 18, 12), gKepala = new T3.SphereGeometry(1, 16, 10), gEkor = new T3.ConeGeometry(1, 1, 4), gKumis = new T3.CylinderGeometry(0.0045, 0.0009, 1, 6);
    gKumis.translate(0, 0.5, 0);
    // badan meruncing ke ekor + perut rata; warna vertex: punggung gelap, perut terang (lele dumbo)
    const bentuk = (geo, runcing, pipih) => { const p = geo.attributes.position, col = [];
      for (let v = 0; v < p.count; v++) { let x = p.getX(v), y = p.getY(v), z = p.getZ(v);
        if (z < 0) { const f = 1 - runcing * Math.pow(-z, LELE ? 2.4 : 1.6); x *= f; y *= f; } else if (LELE) { const f = 1 - 0.18 * z * z; x *= f; }
        if (y < 0) y *= pipih; p.setXYZ(v, x, y, z);
        const u = cl((y + 0.25) / 0.7, 0, 1), k = LELE ? 1.55 - 1.25 * u : 1.75 - 1.2 * u; col.push(k, k * 0.98, k * 0.92); }
      geo.setAttribute("color", new T3.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); };
    bentuk(gBadan, LELE ? 0.7 : 0.62, 0.7); bentuk(gKepala, 0, 0.55); kulit.vertexColors = true;
    const BADAN = im(gBadan, N), KEPALA = im(gKepala, N), EKOR = im(gEkor, N), KUMIS = im(gKumis, N * 4, new T3.MeshStandardMaterial({ color: lin("#4a4234"), roughness: 0.45 }));
    const SDADA = im(new T3.SphereGeometry(1, 8, 6), N * 2, new T3.MeshStandardMaterial({ color: lin("#4e4838"), roughness: 0.5 }));   // sirip dada
    const SIRIP = im(new T3.BoxGeometry(1, 1, 1), N, new T3.MeshStandardMaterial({ color: lin("#4a4434"), roughness: 0.5 }));
    const MULUT = im(new T3.SphereGeometry(1, 12, 8), N, new T3.MeshStandardMaterial({ color: lin("#16100c"), roughness: 0.6 }));
    const MATA = im(new T3.SphereGeometry(1, 8, 6), N * 2, new T3.MeshStandardMaterial({ color: lin(o.mata || (LELE ? "#5a5240" : "#c8b880")), roughness: 0.15, metalness: 0.2 }));
    const WARNA = (o.warna || ["#4c483a", "#544e3e", "#46423a", "#5a5242"]).map(lin), PERUT = lin(o.perut || "#c8bca0"), BENTUK = o.bentuk || { badan: [0.031, 0.03, 0.23], kepala: [0.04, 0.024, 0.07], ekor: [0.006, 0.07, 0.042] };
    const BL = BENTUK.badan[2], ZK = -0.02 + BL * 0.88 - 0.02, ZE = -0.02 - BL * 1.12, KP = BENTUK.kepala;
    for (let i = 0; i < N; i++) { const c = WARNA[i % 4].clone().multiplyScalar(0.85 + hs(i + 3) * 0.3); BADAN.setColorAt(i, c); KEPALA.setColorAt(i, c.clone().multiplyScalar(0.9)); EKOR.setColorAt(i, c.clone().lerp(PERUT, 0.15)); }
    // riak cincin di permukaan & percikan tetes
    const NR = 48, NT = 180;
    const cincinM = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
    const RING = []; for (let i = 0; i < NR; i++) { const m = new T3.Mesh(new T3.RingGeometry(0.9, 1, 32), cincinM.clone()); m.rotation.x = -P / 2; m.renderOrder = 4; m.visible = false; g.add(m); RING.push(m); }
    const TETES = im(new T3.SphereGeometry(1, 6, 5), NT, new T3.MeshPhysicalMaterial({ color: lin("#dfe6da"), roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.42 }));
    const D = new T3.Object3D(), M = new T3.Matrix4(), Q = new T3.Quaternion(), E = new T3.Euler();
    let KEL = [];

    // tulis satu ikan: posisi p (pusat badan), arah hadap yaw, kemiringan pitch (+ = kepala naik), ukuran s, lenggok ekor w
    function tulis(i, p, yaw, pitch, s, w, roll, buka) {
      E.set(-pitch, yaw, roll || 0, "YXZ"); Q.setFromEuler(E);
      const set = (X, k, lp, sc, rq) => { D.position.copy(lp).multiplyScalar(s).applyQuaternion(Q).add(p); D.quaternion.copy(Q); if (rq) D.quaternion.multiply(rq); D.scale.copy(sc).multiplyScalar(s); D.updateMatrix(); X.setMatrixAt(k, D.matrix); };
      set(BADAN, i, new V(0, 0, -0.02), new V(...BENTUK.badan));
      set(KEPALA, i, new V(0, -0.002, ZK), new V(...KP));
      const qe = new T3.Quaternion().setFromEuler(new T3.Euler(-P / 2, w, 0)); set(EKOR, i, new V(Math.sin(w) * 0.012, 0, ZE), new V(...BENTUK.ekor), qe);
      if (LELE) { set(SIRIP, i, new V(Math.sin(w) * 0.006, BENTUK.badan[1] * 0.8, -0.05), new V(0.004, 0.012, BL * 1.15));
        const bk = buka || 0; set(MULUT, i, new V(0, -0.009, ZK + KP[2] * 0.88), new V(KP[0] * 0.66, 0.003 + 0.011 * bk, 0.011)); }
      else { set(SIRIP, i, new V(0, -50, 0), new V(0.0001, 0.0001, 0.0001)); set(MULUT, i, new V(0, -50, 0), new V(0.0001, 0.0001, 0.0001)); }
      if (LELE) for (let k = 0; k < 2; k++) { const sx = k ? 1 : -1, qd = new T3.Quaternion().setFromEuler(new T3.Euler(0.2, sx * 0.5, sx * (0.35 + 0.25 * Math.sin(w * 3 + k)), "YXZ")); set(SDADA, i * 2 + k, new V(sx * KP[0] * 1.05, -0.012, ZK - KP[2] * 0.55), new V(0.012, 0.0022, 0.018), qd); }
      else for (let k = 0; k < 2; k++) set(SDADA, i * 2 + k, new V(0, -50, 0), new V(0.0001, 0.0001, 0.0001));
      for (let k = 0; k < 4; k++) { const sx = k % 2 ? 1 : -1, pj = k < 2 ? 0.055 : 0.028, qk = new T3.Quaternion().setFromEuler(new T3.Euler(P / 2 + 0.25 - (k < 2 ? 0 : 0.5), sx * (0.32 + (k < 2 ? 0.16 : 0)), 0, "YXZ"));
        set(KUMIS, i * 4 + k, new V(sx * KP[0] * 0.55, -0.008, ZK + KP[2] * 0.7), o.kumis === false ? new V(0.0001, 0.0001, 0.0001) : new V(1, pj, 1), qk); }
      for (let k = 0; k < 2; k++) set(MATA, i * 2 + k, new V((k ? 1 : -1) * KP[0] * 0.78, 0.01, ZK + 0.012), new V(LELE ? 0.0042 : 0.0055, LELE ? 0.0042 : 0.0055, LELE ? 0.0042 : 0.0055));
    }
    function sembunyi(i) { D.position.set(0, -50, 0); D.scale.setScalar(0.0001); D.updateMatrix(); BADAN.setMatrixAt(i, D.matrix); KEPALA.setMatrixAt(i, D.matrix); EKOR.setMatrixAt(i, D.matrix); for (let k = 0; k < 4; k++) KUMIS.setMatrixAt(i * 4 + k, D.matrix); MATA.setMatrixAt(i * 2, D.matrix); MATA.setMatrixAt(i * 2 + 1, D.matrix); SDADA.setMatrixAt(i * 2, D.matrix); SDADA.setMatrixAt(i * 2 + 1, D.matrix); SIRIP.setMatrixAt(i, D.matrix); MULUT.setMatrixAt(i, D.matrix); }
    const dalamBatas = (x, z, b, m) => b ? [cl(x, b[0] + m, b[1] - m), cl(z, b[2] + m, b[3] - m)] : [x, z];

    function update(t) {
      let i = 0, ri = 0, ti = 0;
      for (const k of KEL) {
        const n = k.n, y = k.y, kuat = k.kuat == null ? 1 : k.kuat, s0 = (k.gendut ? 1.22 : 1) * (k.skala || 1.05), r = k.r || 0.6;
        const pz = typeof k.pusat === "function" ? k.pusat(t) : k.pusat;
        for (let j = 0; j < n && i < N; j++, i++) {
          const a = hs(i * 7.1), b = hs(i * 3.3 + 1), c = hs(i * 1.7 + 2), s = s0 * (0.8 + 0.45 * c), w = Math.sin(t * (6 + 5 * a) + i) * 0.35;
          if (k.mode === "tenang") {
            const ang = t * (0.15 + 0.2 * a) * (b > 0.5 ? 1 : -1) + a * P * 2, rr = r * (0.3 + 0.7 * Math.sqrt(b));
            let x = pz.x + Math.cos(ang) * rr, z = pz.z + Math.sin(ang) * rr * 0.75; [x, z] = dalamBatas(x, z, k.batas, 0.2);
            tulis(i, new V(x, y - 0.14 - 0.18 * c, z), Math.atan2(-Math.sin(ang), Math.cos(ang)) * (b > 0.5 ? 1 : -1) + (b > 0.5 ? 0 : P), 0, s, w * 0.5);
          } else if (k.mode === "datang") {   // datang dari jauh menuju pusat (dipanggil bunyi), lalu berputar mengerumuni
            const u = cl((t - (k.tAwal || 0)) / (k.durasi || 4) - a * 0.35, 0, 1), e = u * u * (3 - 2 * u), arah0 = (k.arah || 0) + (b - 0.5) * 1.6, R0 = (k.jauh || 6) * (0.7 + 0.6 * c);
            const ang = a * P * 2 + t * 0.5, rr = r * (0.35 + 0.65 * Math.sqrt(b)), sx = pz.x + Math.sin(arah0) * R0, sz = pz.z + Math.cos(arah0) * R0, ex = pz.x + Math.cos(ang) * rr, ez = pz.z + Math.sin(ang) * rr;
            const x = sx + (ex - sx) * e + Math.sin(t * 3 + i) * 0.05, z = sz + (ez - sz) * e + Math.cos(t * 2.6 + i) * 0.05, dx = (ex - sx) * (1 - e) + -Math.sin(ang) * rr * 0.3 * e, dz = (ez - sz) * (1 - e) + Math.cos(ang) * rr * 0.3 * e;
            tulis(i, new V(x, y - (k.dalam || 0.5) * (0.4 + 0.6 * c), z), Math.atan2(dx, dz), 0, s, w * 1.3);
          } else if (k.mode === "titik") {   // posisi diberikan langsung: k.daftar[j] = { p: V, yaw, pitch, kibas }
            const d = k.daftar[j]; if (!d) { sembunyi(i); continue; }
            tulis(i, d.p, d.yaw || 0, d.pitch || 0, s, Math.sin(t * 16 + i) * (d.kibas == null ? 0.6 : d.kibas), Math.sin(t * 11 + i) * 0.3 * (d.kibas == null ? 1 : d.kibas));
          } else if (k.mode === "ngekor") {
            const lag = 0.12 + j * 0.022 + a * 0.15, p0 = k.pusat(t - lag), p1 = k.pusat(t - lag + 0.05), yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z) || 0;
            let x = p0.x + (a - 0.5) * 0.45 + Math.sin(t * 2 + i) * 0.04, z = p0.z + (b - 0.5) * 0.35; [x, z] = dalamBatas(x, z, k.batas, 0.12);
            tulis(i, new V(x, y - 0.026 - 0.018 * c, z), yaw, 0.02, s, w, 0);
          } else {   // berebut / bergolak
            const golak = k.mode === "bergolak", R0 = r * Math.sqrt((j + 0.6) / n) * (golak ? 1 : 0.9) + 0.03 * Math.sin(t * 2.3 + i), ang = j * 2.39996 + t * (golak ? 0.35 : 0.18) + Math.sin(t * 3 + i) * 0.07;   // bunga matahari: tiap ikan punya slot, tak saling tumpuk
            let x = pz.x + Math.cos(ang) * R0 + Math.sin(t * 7 + i * 2.3) * 0.025, z = pz.z + Math.sin(ang) * R0 * 0.8 + Math.cos(t * 6 + i) * 0.025; [x, z] = dalamBatas(x, z, k.batas, 0.12);
            const yaw = Math.atan2(pz.x - x, pz.z - z) + (a - 0.5) * (golak ? 1.4 : 0.7), naik = Math.max(0, Math.sin(t * (golak ? 7 : 5) * (0.7 + 0.6 * a) + i * 1.9));
            let py = y - 0.05 - 0.035 * c + naik * 0.03 * kuat, pitch = 0.12 + naik * 0.38 * kuat, buka = naik * kuat;
            // lompat keluar air (bergolak): tiap ikan ke-4, busur 0,45 dtk
            if (golak && i % 6 === 0) { const u = frac(t * 0.8 + a * 3); if (u < 0.36) { const v = u / 0.36; py = y + Math.sin(v * P) * (0.14 + 0.12 * b) * kuat; pitch = (0.5 - v) * 2.2; } }
            tulis(i, new V(x, py, z), yaw, pitch, s, w * 1.6, Math.sin(t * 9 + i) * 0.25, buka);
          }
        }
        // riak & percikan untuk kelompok aktif
        if (k.mode === "berebut" || k.mode === "bergolak" || k.mode === "ngekor") {
          const golak = k.mode === "bergolak", nr = Math.round((golak ? 22 : 12) * kuat * (k.mode === "ngekor" ? 0.5 : 1));
          for (let q = 0; q < nr && ri < NR; q++, ri++) {
            const m = RING[ri], u = frac(t * (0.9 + hs(q) * 0.8) + hs(q + 9)), aa = hs(q + 4) * P * 2, rr = r * Math.sqrt(hs(q + 7)) * (golak ? 1 : 0.7);
            const c0 = k.mode === "ngekor" ? k.pusat(t - 0.4 - hs(q) * 0.8) : pz;
            m.visible = true; m.position.set(c0.x + Math.cos(aa) * rr, y + 0.004, c0.z + Math.sin(aa) * rr * 0.8); m.scale.setScalar(0.04 + u * (golak ? 0.32 : 0.22)); m.material.opacity = 0.55 * (1 - u) * (1 - u);
          }
          if (k.mode !== "ngekor") { const nt = Math.round((golak ? 160 : 50) * kuat);
            for (let q = 0; q < nt && ti < NT; q++, ti++) {
              const per = 0.5 + hs(q + 11) * 0.35, u = frac(t / per + hs(q + 13)), aa = hs(q + 17 + Math.floor(t / per)) * P * 2, rr = r * Math.sqrt(hs(q + 19 + Math.floor(t / per))) * (golak ? 1 : 0.7);
              const h = (golak ? 0.32 : 0.14) * (0.4 + hs(q + 23)) * kuat, x = pz.x + Math.cos(aa) * rr + Math.cos(aa) * u * 0.12, z = pz.z + Math.sin(aa) * rr * 0.8 + Math.sin(aa) * u * 0.1, yy = y + 4 * h * u * (1 - u);
              D.position.set(x, yy, z); D.quaternion.identity(); const rs = 0.0028 + 0.0045 * hs(q + 29); D.scale.set(rs, rs * 1.6, rs); D.updateMatrix(); TETES.setMatrixAt(ti, D.matrix);
            } }
        }
      }
      for (; i < N; i++) sembunyi(i);
      for (; ri < NR; ri++) RING[ri].visible = false;
      for (; ti < NT; ti++) { D.position.set(0, -50, 0); D.scale.setScalar(0.0001); D.updateMatrix(); TETES.setMatrixAt(ti, D.matrix); }
      for (const X of [BADAN, KEPALA, EKOR, KUMIS, MATA, TETES, SIRIP, MULUT, SDADA]) X.instanceMatrix.needsUpdate = true;
      for (const X of [BADAN, KEPALA, EKOR]) if (X.instanceColor) X.instanceColor.needsUpdate = true;
    }
    return { grup: g, atur(list) { KEL = list || []; }, update };
  }
  window.Lele = { buat };
})();
