/* GERAK "KIPER DIAM" — GerakBola (dipakai sama persis di lab & adegan). Semua deterministik dari detik s. Lokal tokoh: +z maju, +x = KIRI tokoh.
   tendang(k, t, s, { bola:V, arah })            ancang-ancang lari -> tumpu kiri -> ayun kanan. Bola tersentuh di s = T_TENDANG
   lintas(bola, s, [{ t0, t1, a, b, h }])        bola menempuh ruas-ruas parabola sambil berputar
   kenaDada(k, t, s, o) · peluk(k, t, s, o)      s = 0 saat bola menyentuh dada · mengembalikan titik bola
   injak(k, t, s, o)                             menginjak-injak lumpur sambil bergeser; INJAK.daftar(o) = waktu & posisi hentakan (untuk cipratan)
   terbang(k, t, s, { x0, z, sisi, bola:V })     s = 0 menjejak tepat saat bola ditendang; tangan menyentuh bola di s = T_TEPIS; mendarat di s = T_JATUH
   memohon · corong · tiup · pegangKepala · berlutut · bungkukLihat · Ciprat(scene) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const redam = (u, f, d) => (u <= 0 ? 0 : Math.exp(-d * u) * Math.sin(f * u)), acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // kurva mulus lewat titik [t, v1, v2, ...] (hermite, garis singgung dari tetangga)
  function kurva(K, t) {
    const n = K.length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0; while (t >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u;
    const sg = (j, c) => (j <= 0 || j >= n - 1 ? 0 : (K[j + 1][c] - K[j - 1][c]) / (K[j + 1][0] - K[j - 1][0])), out = [];
    for (let c = 1; c < A.length; c++) out.push((2 * u3 - 3 * u2 + 1) * A[c] + (u3 - 2 * u2 + u) * h * sg(i, c) + (3 * u2 - 2 * u3) * B[c] + (u3 - u2) * h * sg(i + 1, c));
    return out;
  }
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(new V(x, y, z)); }, arahL = (k, x, y, z) => new V(x, y, z).applyQuaternion(k.root.quaternion);
  const tBahu = (k) => k.U.pinggul + 0.03 + k.U.bahuY, pjL = (k) => k.U.lengan[0] + k.U.lengan[1];
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);

  // ================= MENENDANG =================
  const T_TENDANG = 1.25;
  const BADAN = [[0, -2.4], [0.3, -2.18], [0.52, -1.86], [0.78, -1.2], [1.05, -0.36], [1.25, -0.1], [1.5, 0.06], [1.85, 0.3], [2.15, 0.45]];
  const AYUN = [[0.98, -0.95, 0, 0.3], [1.12, -0.62, 0.36, 0.95], [1.2, -0.28, 0.12, 0.6], [1.25, -0.13, 0.05, 0.3], [1.34, 0.34, 0.3, 0], [1.45, 0.56, 0.62, -0.35], [1.62, 0.56, 0.36, -0.15], [1.85, 0.48, 0, 0]];   // kaki kanan: z, y, pitch
  function langkah(L, t) {   // L = [[tAngkat, tMendarat, z0, z1], ...]
    for (const [a, b, z0, z1] of L) { if (t < a) return { z: z0, y: 0, pitch: 0 }; if (t < b) { const u = (t - a) / (b - a); return { z: lerp(z0, z1, ss(u)), y: 0.17 * Math.pow(Math.sin(P * Math.pow(u, 0.85)), 1.3), pitch: 0.75 * ss(u / 0.3) * (1 - ss((u - 0.35) / 0.5)) }; } }
    return { z: L[L.length - 1][3], y: 0, pitch: 0 };
  }
  function tendang(k, t, s, o) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, {}), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, oo)), p = S.pose, TK = T_TENDANG;
    const lari = ss(s / 0.25) * (1 - ss((s - 1.0) / 0.2)), f = P * ((s - 0.08) / 0.235), ay = Math.sin(f), mundur = ss((s - 0.95) / 0.17) * (1 - ss((s - 1.14) / 0.14)), lanjut = ss((s - 1.16) / 0.16) * (1 - ss((s - 1.5) / 0.4));
    S.z = kurva(BADAN, s)[0]; const L = langkah([[0.3, 0.52, -2.4, -1.75], [0.66, 1.05, -1.75, -0.08], [1.86, 2.12, -0.08, 0.5]], s), R = s < 0.98 ? langkah([[0.08, 0.3, -2.4, -2.05], [0.5, 0.74, -2.05, -0.95]], s) : (() => { const [z, y, pt] = kurva(AYUN, s); return { z, y: Math.max(0, y), pitch: pt }; })();
    const dekat = ss((s - 0.7) / 0.35), pulih = ss((s - 1.8) / 0.35), LD = oo.lebarDiam;
    S.kaki.L = Object.assign({ x: lerp(LD, 0.19, dekat * (1 - pulih)), yaw: 0.05 }, L); S.kaki.R = Object.assign({ x: lerp(-LD, -0.03, dekat * (1 - pulih)), yaw: -0.05 - 0.35 * mundur }, R);
    p.pinggulP[0] += 0.09 * dekat * (1 - pulih); p.pinggulP[1] += -0.05 * lari - 0.03 * Math.cos(f) ** 2 * lari - 0.05 * mundur - 0.02 * lanjut;
    p.pinggul[1] += -0.35 * mundur + 0.3 * lanjut; p.perut[0] += 0.2 * lari - 0.12 * mundur + 0.16 * lanjut; p.dada[1] += 0.35 * mundur - 0.4 * lanjut + 0.12 * ay * lari; p.kepala[0] += 0.12 * (mundur + lari * 0.5) - 0.12 * lanjut; p.perut[2] += 0.12 * (mundur + lanjut * 0.6);
    p.lenganL = [0.05 + 0.75 * ay * lari + 0.5 * mundur - 1.05 * lanjut, 0, 0.14 + 1.0 * mundur + 0.5 * lanjut]; p.lenganR = [0.05 - 0.75 * ay * lari - 0.7 * mundur + 0.8 * lanjut, 0, -0.14 - 0.25 * mundur - 0.55 * lanjut];
    p.sikuL[0] -= 0.95 * lari * (1 - mundur) + 0.2 * mundur; p.sikuR[0] -= 0.95 * lari * (1 - lanjut) + 0.3 * mundur;
    Gerak.terapkan(k, S, { asal: [o.bola.x, o.bola.z], arah: o.arah == null ? P : o.arah });
    const b = Math.max(mundur, lanjut); k.tangan("L", "santai", "buka", b); k.tangan("R", "santai", lari > 0.5 ? "genggam" : "buka", Math.max(lari * 0.8, b)); k.lihat(s < TK + 0.15 ? o.bola : (o.ke || o.bola)); return S;
  }
  // ---------- bola ----------
  function lintas(b, s, R) { let r = R[0], putar = 0; for (const q of R) if (s >= q.t0) r = q; for (const q of R) { const u = cl((s - q.t0) / (q.t1 - q.t0), 0, 1); putar += u * q.a.distanceTo(q.b) * (q.putar == null ? 5 : q.putar); }
    const u = cl((s - r.t0) / (r.t1 - r.t0), 0, 1), e = r.lambat ? 1 - (1 - u) * (1 - u) : u; b.visible = true; b.position.copy(r.a).lerp(r.b, e); b.position.y += (r.h || 0) * 4 * u * (1 - u); b.rotation.set(0.4 - putar, 0.6 + putar * 0.15, 0); return b.position; }

  // ================= BEJO: DIAM, KENA DADA, MEMELUK BOLA =================
  const dadaDepan = (k, j) => { k.root.updateMatrixWorld(true); return k.J.perut.localToWorld(new V(0, k.U.bahuY - 0.17, 0.125 + 0.125 + (j || 0))); };
  function kenaDada(k, t, s, o) { Gerak.diam(k, t, o); const h = redam(s, 17, 7), g = ss(s / 0.05) * (1 - ss((s - 0.1) / 0.35)); k.J.perut.rotation.x -= 0.22 * h + 0.1 * g; k.J.kepala.rotation.x += 0.3 * h + 0.1 * g; k.J.lenganL.rotation.x -= 0.45 * h; k.J.lenganR.rotation.x -= 0.45 * h; k.J.lenganL.rotation.z += 0.2 * g; k.J.lenganR.rotation.z -= 0.2 * g; k.root.updateMatrixWorld(true); }
  function peluk(k, t, s, o) {
    Gerak.diam(k, t, o); const h = redam(s, 15, 7), w = ss((s + 0.16) / 0.2), y = tBahu(k), bx = k.U.bahuX; k.J.perut.rotation.x += -0.16 * h + 0.1 * ss(s / 0.3); k.J.kepala.rotation.x += 0.2 * h + 0.12 * ss((s - 0.1) / 0.3); k.root.updateMatrixWorld(true);
    const c = dadaDepan(k), q = (x, yy, z) => c.clone().add(arahL(k, x, yy, z));
    TanganX.telapak(k, "L", q(0.155, 0.03, -0.03), arahL(k, -1, 0, 0), arahL(k, -0.3, -0.05, 1), lok(k, bx + 0.5, y - 0.45, -0.1), w); TanganX.telapak(k, "R", q(-0.135, -0.085, -0.02), arahL(k, 0.8, 0.6, 0), arahL(k, 0.35, -0.05, 1), lok(k, -bx - 0.5, y - 0.5, -0.1), w);
    k.tangan("L", "santai", "buka", w * 0.8); k.tangan("R", "santai", "buka", w * 0.8); return c;
  }

  // ================= MENGINJAK-INJAK LUMPUR (sambil geser sejengkal) =================
  const DI = 0.4, INJAK = { D: DI, daftar(o) { const n = o.n || 6, g = o.geser == null ? -0.2 : o.geser, z = o.asal[1], L = []; for (let i = 0; i < n; i++) { const sx = i % 2 ? 1 : -1; L.push({ t: (i + 0.86) * DI, p: new V(o.asal[0] + g * ss((i + 1) / n) + sx * 0.12, 0, z + 0.04) }); } return L; } };
  function injak(k, t, s, o) {
    Gerak.resetBahu(k); const n = o.n || 6, g = o.geser == null ? -0.2 : o.geser, S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, Gerak.ukuranK(k, {}))), p = S.pose, w = ss(s / 0.25) * (1 - ss((s - n * DI) / 0.35)), i = Math.floor(cl(s / DI, 0, n - 0.001)), u = s < 0 || s >= n * DI ? 1 : s / DI - i;
    const x = (j) => g * ss(cl(j, 0, n) / n), ki = i % 2 ? "L" : "R", pos = { L: 0, R: 0 }; for (const q of ["L", "R"]) { const sx = q === "L" ? 1 : -1, akh = q === ki ? i - 2 : i - 1, dr = akh < 0 ? 0 : x(akh + 1), ke = q === ki && s >= 0 ? x(i + 1) : dr, uu = q === ki ? u : 1; let y = 0;
      if (q === ki && s >= 0 && s < n * DI) y = u < 0.55 ? 0.23 * ss(u / 0.55) : u < 0.86 ? 0.23 * (1 - ((u - 0.55) / 0.31) ** 2) : 0;   // angkat pelan, hentak cepat
      pos[q] = y; S.kaki[q] = { x: sx * 0.12 + lerp(dr, ke, ss(uu / 0.8)), z: 0, y, pitch: y > 0 ? 0.25 * (y / 0.23) : 0, yaw: sx * 0.16 }; }
    const tp = ki === "L" ? -1 : 1, hd = u > 0.86 ? Math.sin(P * (u - 0.86) / 0.14) : 0, up = (pos.L + pos.R) / 0.23, cx = (S.kaki.L.x + S.kaki.R.x) / 2;
    p.pinggulP[0] += cx + 0.05 * tp * up * w; p.pinggulP[1] += -0.03 * w - 0.05 * hd * w; p.pinggul[2] += -0.1 * tp * up * w; p.perut[0] += 0.22 * w; p.dada[2] += 0.1 * tp * up * w; p.kepala[0] += 0.3 * w; p.kepala[2] += 0.06 * tp * up * w;
    p.lenganL = [0.05 - 0.25 * w, 0, 0.1 + (0.45 + 0.15 * hd) * w]; p.lenganR = [0.05 - 0.25 * w, 0, -0.1 - (0.45 + 0.15 * hd) * w]; p.sikuL[0] -= 0.55 * w; p.sikuR[0] -= 0.55 * w;
    Gerak.terapkan(k, S, o); k.tangan("L", "santai", "buka", w * 0.6); k.tangan("R", "santai", "buka", w * 0.6); if (w > 0.3) k.lihat(lok(k, cx, 0, 0.5)); return S;
  }

  // ================= TERBANG MENYAMPING =================
  const T_TEPIS = 0.34, T_JATUH = 0.7, ANCANG = 0.3;
  //           s      x     y(dari tinggi pinggul dlm skala absolut)  miring
  const JALUR = [[-ANCANG, 0, null, 0], [-0.08, 0.06, -0.19, 0.1], [0.02, 0.28, -0.04, 0.42], [0.18, 0.78, 0.26, 0.98], [T_TEPIS, 1.22, 0.36, 1.3], [0.5, 1.5, 0.2, 1.46], [T_JATUH, 1.72, -0.42, 1.56], [0.8, 1.8, -0.385, 1.53], [0.95, 1.9, -0.43, 1.58], [1.25, 1.98, -0.43, 1.58]];
  function terbang(k, t, s, o) {
    Gerak.resetBahu(k); const si = o.sisi || 1, x0 = o.x0 || 0, z0 = o.z || 0, sc = k.D.skala || 1, H = k.U.pinggul, J = JALUR.map((q) => [q[0], q[1], q[2] == null ? -0.012 : q[2], q[3]]), [dx, dy, mr] = kurva(J, s);
    const S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, Gerak.ukuranK(k, {}))), p = S.pose, jk = ss((s + ANCANG) / 0.2) * (1 - ss((s + 0.05) / 0.12)), ud = ss((s + 0.02) / 0.16), lm = ss((s - T_JATUH) / 0.2), rent = ud * (1 - 0.45 * lm);
    p.pinggulP = [0, 0, 0]; p.perut = [0.42 * jk, 0, -si * (0.14 * ud - 0.2 * lm)]; p.dada = [0.12 * jk, 0, -si * 0.12 * ud * (1 - lm)]; p.kepala = [-0.28 * jk - 0.08 * ud, si * 0.25 * ud * (1 - lm), -si * 0.12 * ud * (1 - 2.5 * lm)];
    for (const [q, sx] of [["L", 1], ["R", -1]]) { p["lengan" + q] = [lerp(0.05 + 0.5 * jk, -2.75, rent * ((sx === si) ? 0.4 : 1)), 0, sx * lerp(0.12 + 0.3 * jk, 0.12, ud)]; p["siku" + q] = [lerp(-0.3 - 0.5 * jk, -0.15 - 0.5 * lm, ud), 0, 0];
      if (sx !== si) { const r2 = ss((s + 0.06) / 0.32) * (1 - 0.3 * lm); p["lengan" + q] = [lerp(0.05 + 0.5 * jk, -0.2, r2), 0, sx * lerp(0.12 + 0.3 * jk, 2.6, r2)]; } }   // tangan atas menyapu lewat SAMPING (kepala besar: jangan lewat depan muka)
    k.pose(p); const hip = new V(x0 + si * dx, (H + dy) * sc, z0), q = new T3.Quaternion().setFromAxisAngle(new V(0, 0, 1), -si * mr); k.root.quaternion.copy(q); k.root.position.copy(hip).sub(new V(0, H * sc, 0).applyQuaternion(q)); k.root.updateMatrixWorld(true);
    // kaki: tanah -> terjulur di udara. Kaki terdekat menjejak paling akhir (masih di garis saat bola ditendang)
    const dk = si > 0 ? "L" : "R", jh = si > 0 ? "R" : "L", mk = k.U.mata_kaki * sc;
    for (const [nm, dekat] of [[dk, 1], [jh, 0]]) { const sx = nm === "L" ? 1 : -1, lp = dekat ? ss((s - 0.03) / 0.16) : ss((s + 0.1) / 0.16), buka = dekat ? si * 0.16 * ss((s + ANCANG) / 0.18) : 0, tn = new V(x0 + sx * 0.12 + buka, mk + 0.032 * jk + 0.1 * Math.sin(P * cl((s + ANCANG) / 0.18, 0, 1)) * dekat, z0);
      const tl = dekat ? lok(k, sx * 0.1, 0.06 + 0.06 * lm, -0.06 - 0.1 * lm) : lok(k, sx * (0.12 + 0.06 * ud), 0.2 - 0.06 * lm, -0.2 + 0.14 * lm); k.ik("kaki" + nm, tn.lerp(tl, lp), lok(k, sx * 0.25, 0.55, 1.2)); const jk2 = k.J["kaki" + nm], pw = new T3.Quaternion(); jk2.parent.updateWorldMatrix(true, false); jk2.parent.getWorldQuaternion(pw); jk2.quaternion.copy(pw.invert()).slerp(new T3.Quaternion().setFromEuler(new T3.Euler(0.5, 0, 0)), lp); }   // telapak rata tanah -> ujung kaki terjulur
    if (o.bola) { const w = ss((s - 0.14) / 0.18) * (1 - ss((s - T_TEPIS - 0.12) / 0.3)); if (w > 0) { const c = o.bola, n = new V(si * 0.35, 0.1, 1), jr = new V(si * 0.75, 0.75, 0); k.st.tembus = true; TanganX.telapak(k, jh, c.clone().add(new V(-si * 0.1, -0.1, -0.1)), n, jr, hip.clone().add(new V(0, 1.6, -0.5)), w); k.st.tembus = false;   // tangan ATAS menepis (kepala besar: tangan bawah tak mungkin lewat kepala)
      } const wb = ss((s + 0.05) / 0.3) * (1 - 0.6 * lm); TanganX.telapak(k, dk, hip.clone().add(new V(si * 0.46, -0.4 * (1 - lm) + 0.02 * lm, 0.26 + 0.16 * lm)), new V(0, -1, 0.3), new V(si, -0.1, 0.5), hip.clone().add(new V(si * 0.2, -0.6, 0.5)), wb); k.lihat(o.bola); }
    k.tangan("L", "santai", "buka", ud); k.tangan("R", "santai", "buka", ud); k.J.kepala.updateWorldMatrix(true, true); if (s > T_JATUH - 0.15) Gerak.jagaLantai(k); return hip;
  }

  // ================= EKSPRESI TUBUH TOKOH LAIN =================
  function memohon(k, t, u, o) {   // telapak dirapatkan di depan dada, lutut melemah, badan condong, tangan bergoyang minta
    Gerak.resetBahu(k); const w = ss(u / 0.35), g = Math.sin(u * 8.5) * w, S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, Gerak.ukuranK(k, {}))), p = S.pose, y = tBahu(k);
    p.pinggulP[1] -= (0.07 + 0.012 * g) * w; p.perut[0] += 0.22 * w; p.kepala[0] -= 0.1 * w; p.kepala[2] += 0.1 * w; p.pinggulP[2] -= 0.04 * w; Gerak.terapkan(k, S, o); k.root.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { const c = k.J.perut.localToWorld(new V(sx * 0.022, k.U.bahuY - 0.12 + 0.02 * g, 0.27)); TanganX.telapak(k, s, c, arahL(k, -sx, 0, 0), arahL(k, 0, 1, 0.35), lok(k, sx * 0.55, y - 0.55, 0.05), w); k.tangan(s, "santai", "buka", w); }
    for (const s of ["L", "R"]) k.J["tangan" + s].getObjectByName("telapak" + s).userData.jari.forEach((j) => { j.g1.rotation.z *= 1 - 0.8 * w; });
  }
  function corong(k, t, u, o) {   // teriak: dua tangan di sisi mulut
    Gerak.diam(k, t, o); const w = ss(u / 0.25) * (1 - ss((u - (o.lepas == null ? 99 : o.lepas)) / 0.25)), d = Math.abs(Math.sin(u * 9)) * w, R = k.U.kepalaR, y = tBahu(k); k.J.perut.rotation.x += (-0.12 + 0.28 * ss((u - 0.22) / 0.12)) * w; k.J.kepala.rotation.x += -0.08 * w - 0.05 * d; k.root.updateMatrixWorld(true);
    k.st.tembus = true; for (const [s, sx] of [["L", 1], ["R", -1]]) { const c = k.J.tengkorak.localToWorld(new V(sx * R * 0.62, -R * 0.86, R * 0.98)); TanganX.telapak(k, s, c, arahL(k, -sx, 0, 0.1), arahL(k, -sx * 0.08, 1, 0.62), lok(k, sx * 0.75, y - 0.35, 0.1), w); k.tangan(s, "santai", { jari: [0.12, 0.12, 0.12, 0.12], jempol: 0.2, sebar: 0 }, w); } k.st.tembus = false;
  }
  function tiup(k, t, u, o, peluit) {   // wasit: peluit ke mulut, tangan kiri terangkat memberi aba-aba
    Gerak.diam(k, t, o); const w = ss(u / 0.3), R = k.U.kepalaR, y = tBahu(k), b = ss((u - 0.35) / 0.1); k.J.dada.rotation.x -= 0.08 * b; k.J.kepala.rotation.x -= 0.05 * b; k.root.updateMatrixWorld(true); const m = k.J.tengkorak.localToWorld(new V(0, -R * 0.36, R * 1.0));
    k.st.tembus = true; TanganX.telapak(k, "R", m.clone().add(arahL(k, -0.085, -0.035, 0.055)), arahL(k, 0.5, 0.1, -1), arahL(k, 1, 0.35, 0.1), lok(k, -0.7, y - 0.4, 0.2), w); k.tangan("R", "santai", "cubit", w); k.st.tembus = false;
    tel(k, "L", [k.U.bahuX + 0.3, y + pjL(k) * 0.78, 0.08], [-0.3, 0, 1], [0.1, 1, 0], [0.8, y, -0.3], ss((u - 0.25) / 0.25)); k.tangan("L", "santai", "buka", w);
    if (peluit) { peluit.visible = true; const a = m.clone().add(arahL(k, 0, 0, 0.03)), h = k.posisi("tanganR").add(arahL(k, 0.07, 0.02, 0.02)); peluit.position.copy(h.lerp(a, w)); peluit.quaternion.copy(k.root.quaternion); }
  }
  function berlutut(k, t, u, o) {   // kedua tangan ke kepala, lutut lemas jatuh ke tanah
    Gerak.resetBahu(k); const w = ss(u / 0.35), j = cl((u - 0.75) / 0.42, 0, 1) ** 2, pn = redam(u - 1.17, 16, 7), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, Gerak.ukuranK(k, {}))), p = S.pose, R = k.U.kepalaR, y = tBahu(k), la = k.U.kaki[0];
    p.pinggulP[1] -= (k.U.pinggul - la - 0.1) * j - 0.03 * pn; p.perut[0] += -0.1 * w + 0.28 * j + 0.1 * pn; p.kepala[0] += -0.12 * w + 0.16 * j; for (const s of ["L", "R"]) { const f = S.kaki[s]; f.z = -0.27 * j; f.pitch = 1.25 * j; f.y = 0; } S.poleKaki = { L: [0.06, lerp(0.6, -0.5, j), 1.2], R: [-0.06, lerp(0.6, -0.5, j), 1.2] }; Gerak.terapkan(k, S, o); k.root.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { const c = k.J.tengkorak.localToWorld(new V(sx * R * 1.06, R * 0.5, R * 0.1)); TanganX.telapak(k, s, c, arahL(k, -sx, -0.2, 0), arahL(k, -sx * 0.45, 1, -0.1), lok(k, sx * 1.1, y + 0.1, 0.1), w); k.tangan(s, "santai", "buka", w); } Gerak.jagaLantai(k);
  }
  function bungkukLihat(k, t, u, o) {   // ngeledek: tangan di pinggang, badan condong melongok ke tanah
    Gerak.diam(k, t, o); const w = ss(u / 0.4), g = Math.abs(Math.sin(u * 9)) * ss((u - 0.5) / 0.3), y = tBahu(k); k.J.perut.rotation.x += 0.42 * w; k.J.dada.rotation.y += 0.12 * w; k.J.kepala.rotation.x += -0.1 * w + 0.03 * g; k.J.kepala.rotation.z += 0.16 * w; k.J.bahuL.position.y += 0.014 * g; k.J.bahuR.position.y += 0.014 * g; k.root.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { const c = k.J.pinggul.localToWorld(new V(sx * 0.155, 0.045, 0.02)); TanganX.telapak(k, s, c, arahL(k, -sx, 0, 0), arahL(k, -sx * 0.15, -0.35, 1), lok(k, sx * 0.9, y - 0.25, -0.35), w); k.tangan(s, "santai", "buka", w * 0.5); }
  }

  function sorak(k, t, u, o) {   // sorak melompat halus: lengan terangkat memompa, lompatan kecil berulang (u = detik sejak mulai)
    Gerak.diam(k, t, o); const D = 0.72, q = u / D - Math.floor(u / D), w = ss(u / 0.28), a = cl((q - 0.3) / 0.6, 0, 1), h = 0.2 * 4 * a * (1 - a) * ss(u / 0.4), jk = (q < 0.3 ? Math.sin(P * q / 0.3) ** 2 : q > 0.9 ? 0.6 * Math.sin(P * (q - 0.9) / 0.1) ** 2 : 0) * w, pm = 0.5 - 0.5 * Math.cos(P * 2 * (q - 0.1)), y = tBahu(k), L = pjL(k), d = k.D.skala || 1, g = 1 - 0.09 * jk;
    k.J.kepala.rotation.x -= 0.14 * w * pm; k.root.position.y += h; k.root.scale.set(d / Math.sqrt(g), d * g, d / Math.sqrt(g)); k.root.updateMatrixWorld(true); const up = h / 0.2;
    if (up > 0) for (const [s, sx] of [["L", 1], ["R", -1]]) k.ik("kaki" + s, k.posisi("kaki" + s).add(arahL(k, 0, 0.1 * up, -0.05 * up)), lok(k, sx * 0.25, 0.6, 1));
    for (const [s, sx] of [["L", 1], ["R", -1]]) { tel(k, s, [sx * (k.U.bahuX + 0.2), y + lerp(0.3, 0.97, pm) * L, 0.12], [0, 0, 1], [sx * 0.25, 1, 0.2], [sx * (k.U.bahuX + 0.6), y - 0.2, -0.1], w); k.tangan(s, "santai", "genggam", w); } k.setEkspresiLangsung("senang"); k.st.mulutTambah = (0.25 + 0.45 * pm) * w;
  }

  // ---------- SAMBUNG: pindah gerak A -> B tanpa meloncat (u = detik sejak pindah). A dipanggil pada saat pindah, B dengan waktunya sendiri ----------
  function sambung(k, u, dur, A, B) {
    if (u < 0) return A(); if (u >= dur) return B(); A(); const w = ss(u / dur), q = {}, r = k.root, p = r.position.clone(), rq = r.quaternion.clone(), sk = r.scale.clone(), ph = k.J.pinggul.position.clone(), b = {}; for (const j in k.J) q[j] = k.J[j].quaternion.clone(); for (const s of ["bahuL", "bahuR"]) b[s] = k.J[s].position.clone();
    const amb = () => { const o = {}; r.updateMatrixWorld(true); for (const s of ["L", "R"]) o[s] = [k.posisi("tangan" + s), k.posisi("siku" + s), k.J["tangan" + s].getWorldQuaternion(new T3.Quaternion())].map((v) => v); return o; }, hA = amb();
    B(); const hB = amb(); for (const j in q) k.J[j].quaternion.copy(q[j].slerp(k.J[j].quaternion, w)); for (const s in b) k.J[s].position.copy(b[s].lerp(k.J[s].position, w)); k.J.pinggul.position.copy(ph.lerp(k.J.pinggul.position, w)); r.position.copy(p.lerp(r.position, w)); r.quaternion.copy(rq.slerp(r.quaternion, w)); r.scale.copy(sk.lerp(r.scale, w)); r.updateMatrixWorld(true);
    const tb = k.st.tembus; k.st.tembus = true; for (const s of ["L", "R"]) { const n = "tangan" + s; k.ik(n, hA[s][0].lerp(hB[s][0], w), hA[s][1].lerp(hB[s][1], w)); const pq = new T3.Quaternion(); k.J[n].parent.updateWorldMatrix(true, false); k.J[n].parent.getWorldQuaternion(pq); k.J[n].quaternion.copy(pq.invert().multiply(hA[s][2].slerp(hB[s][2], w))); } k.st.tembus = tb;   // lengan: lewat posisi tangan (slerp sendi bisa terbalik di tengah jalan)
    r.updateMatrixWorld(true); Gerak.jagaLantai(k);
  }
  // ================= CIPRATAN LUMPUR =================
  function Ciprat(scene, N) {
    N = N || 90; const g = new T3.Group(), m = new T3.MeshStandardMaterial({ color: new T3.Color("#5a3a20").convertSRGBToLinear(), roughness: 0.35 }), geo = new T3.SphereGeometry(1, 10, 8), B = []; for (let i = 0; i < N; i++) { const o = new T3.Mesh(geo, m); o.visible = false; o.castShadow = true; g.add(o); B.push(o); } scene.add(g);
    return { grup: g, update(t, D) { B.forEach((b) => (b.visible = false)); let n = 0; (D || []).forEach((e, j) => { const u = t - e.t, J = e.n || 12; if (u < 0 || u > 0.9) return; const r = acak(101 + j * 37); for (let i = 0; i < J && n < N; i++) { const a = r() * P * 2, v = (0.5 + r() * 1.1) * (e.kuat || 1), vy = (1.2 + r() * 1.7) * (e.kuat || 1), b = (0.012 + r() * 0.02) * (e.besar || 1), y = 0.02 + vy * u - 4.9 * u * u; if (y < 0) continue;
          const o = B[n++], q = [Math.cos(a) * v + (e.dorong || 0), vy - 9.8 * u, Math.sin(a) * v]; o.visible = true; o.position.set(e.p.x + q[0] * u, e.p.y + y, e.p.z + q[2] * u); o.scale.set(b, b * 1.7, b); o.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(...q).normalize()); } }); } };
  }
  window.GerakBola = { T_TENDANG, T_TEPIS, T_JATUH, ANCANG, INJAK, kurva, ss, lerp, tendang, lintas, kenaDada, peluk, dadaDepan, injak, terbang, memohon, corong, tiup, berlutut, bungkukLihat, sorak, sambung, Ciprat };
})();
