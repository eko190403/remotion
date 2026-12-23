/* ==========================================================================
   PURA-PURA SAKIT v2 — gaya 3D baru (rig3d + gerak3d + lip-sync + set kampung skala meter)
   Mengikuti PRA-PRODUKSI-v2.md: 17 shot, VO tetap (vo-pura-jeda.m4a, 32.8 dtk). Semua = fungsi waktu (aman seek/rekam).
   Set: A rumah Joni (x=0) · B jalan kampung (x=100) · C halaman Pak Darto (x=200).
   ========================================================================== */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 35.1;   // DUR = waktu cerita (VO asli 32.8 + penutup loop)
  // peta waktu keluaran -> waktu cerita: potong hook lama (0-1.3) & sisa lari (20.3-21.1), lalu dipercepat KEC (audio-v3 memakai peta yang sama)
  const KEC = 1.1, POTONG = [[0, 1.3], [20.3, 21.1]];
  const cerita = (tau) => { let t = tau * KEC; for (const [a, b] of POTONG) if (t >= a) t += b - a; return t; };
  const DUR_OUT = (DUR - POTONG.reduce((s, [a, b]) => s + b - a, 0)) / KEC;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.2)) * (1 - ss((t - b) / (r || 0.2)));

  // ---------------- renderer, langit, cahaya ----------------
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 1.0;
  const scene = new T3.Scene(); scene.fog = new T3.Fog(new T3.Color(0.72, 0.84, 0.96).convertSRGBToLinear(), 60, 260);   // kabut tipis untuk kedalaman
  const camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();
  const sky = new T3.Mesh(new T3.SphereGeometry(400, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, fog: false, uniforms: { sunDir: { value: new V(-0.4, 0.7, 0.6).normalize() } },
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 sunDir;varying vec3 d;void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.78,.9,1.05),vec3(.2,.46,.92),pow(y,.38));c=mix(vec3(.62,.78,.92),c,smoothstep(-.02,.05,d.y));float s=max(dot(d,sunDir),0.);c+=vec3(1.4,1.2,.9)*pow(s,300.)*3.+vec3(.3,.25,.15)*pow(s,8.);gl_FragColor=vec4(c,1.);}" }));
  scene.add(sky);
  const hemi = new T3.HemisphereLight(new T3.Color(0.78, 0.85, 1.0), new T3.Color(0.55, 0.45, 0.35), 0.6); scene.add(hemi);
  const sun = new T3.DirectionalLight(new T3.Color(1.0, 0.92, 0.8), 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 40 }); scene.add(sun, sun.target);
  const isi = new T3.PointLight(new T3.Color(1.0, 0.85, 0.65), 0.0, 9, 2); scene.add(isi);
  // tanpa blur: DOF, motion blur & aberasi kromatik dimatikan (bikin pusing di HP)
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.5, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.25, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.1 });
  S.envDariLangit(sky);

  // ---------------- set ----------------
  const A0 = new V(0, 0, 0), B0 = new V(100, 0, 0), C0 = new V(200, 0, 0);
  const setA = SetKampung.rumahDalam(scene, A0), setB = SetKampung.jalan(scene, B0), setC = SetKampung.halamanPesta(scene, C0);
  const KS = setA.titik.kasur, KASUR_T = 0.13;
  const kasur = Properti.kasur({ tebal: KASUR_T }); kasur.position.copy(KS); scene.add(kasur);
  const selimut = Properti.selimut({ lebar: 1.0, panjang: 0.95, tinggi: 0.14 }); selimut.position.set(KS.x, KASUR_T + 0.01, KS.z + 0.57); scene.add(selimut);
  const bantal = Properti.bantal(); bantal.scale.set(1.15, 1.7, 1.1); scene.add(bantal);

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), ijah = tk("mak_ijah"), rt = tk("pak_rt"), darto = tk("pak_darto"), nenek = tk("nenek");
  const WARGA = ["warga_caping", "warga_ibu_ungu", "warga_pemuda", "warga_sarung", "warga_kakek", "warga_peci"].map(tk);
  joni.topi(false);
  const kucing = Hewan.kucing(); scene.add(kucing.root);
  const ayam = [Hewan.ayam({ fase: 0 }), Hewan.ayam({ warna: "#b8642a", ekor: "#2a1a10", fase: 0.6 })]; ayam.forEach((a) => scene.add(a.root));
  const ikan = Properti.ikanAsin(); ikan.scale.setScalar(1.3); scene.add(ikan);
  const buku = Properti.bukuCatatan(["Absen kerja bakti", "Pak Udin - hadir", "JONI →", "PASTI PURA-PURA", "SAKIT ✔"]); buku.scale.setScalar(1.15); scene.add(buku);
  const cangkul = Properti.cangkul(); scene.add(cangkul);
  // pemakan di tikar (urut x): Mak Ijah paling kiri (callback), Pak Darto di tengah
  const PEMAKAN = [[ijah, -2.85], [WARGA[0], -2.05], [WARGA[1], -1.25], [WARGA[2], -0.45], [darto, 0.4], [WARGA[3], 1.25], [WARGA[4], 2.05], [WARGA[5], 2.85]];
  const piring = PEMAKAN.map(() => { const p = Properti.piringNasi(); scene.add(p); return p; });
  PEMAKAN.forEach(([k]) => { const s = Properti.sendok(); k.J.tanganR.getObjectByName("telapakR").add(s); s.position.set(0, -0.055, 0.02); s.rotation.set(-0.5, 0, 0); s.name = "sendokMakan"; });

  // ---------------- dialog & lip-sync ----------------
  const BARIS = [
    { t0: 0.0, t1: 0.98, teks: "Kerja bakti!", siapa: 3 }, { t0: 1.32, t1: 2.29, teks: "Kerja bakti!", siapa: 3 },
    { t0: 2.73, t1: 4.3, teks: "Mak, bilang aku sakit.", siapa: 0 }, { t0: 4.72, t1: 6.2, teks: "Joni mana? Kerja bakti!", siapa: 2 },
    { t0: 6.46, t1: 9.11, teks: "Joni demam, Pak. Parah banget.", siapa: 1 }, { t0: 9.42, t1: 11.46, teks: "Uhuk... uhuk... aduh...", siapa: 0 },
    { t0: 11.64, t1: 12.41, teks: "Wah, sayang.", siapa: 2 }, { t0: 12.72, t1: 13.88, teks: "Padahal kerja baktinya...", siapa: 2 },
    { t0: 14.31, t1: 17.1, teks: "...diganti makan-makan gratis.", siapa: 2 }, { t0: 17.48, t1: 18.32, teks: "Di rumah Pak Darto.", siapa: 2 },
    { t0: 18.58, t1: 19.58, teks: "Saya sembuh, Pak!", siapa: 0 }, { t0: 22.22, t1: 23.55, teks: "Mana makanannya?", siapa: 0 },
    { t0: 24.31, t1: 26.86, teks: "Yang sakit nggak boleh makan berat, Jon.", siapa: 2 }, { t0: 27.45, t1: 28.21, teks: "Nyangkul aja,", siapa: 2 }, { t0: 28.45, t1: 29.19, teks: "biar keringetan.", siapa: 2 },
    { t0: 34.0, t1: 34.98, teks: "Kerja bakti!", siapa: 2 }   // penutup loop: potongan VO 0-0.98 diputar ulang di 34.0
  ];
  // amplop VO diperpanjang sampai DUR, potongan 0-0.98 disalin ke 33.1 (sama dengan audio-v3)
  const AMP = (() => { const A = window.AMPLOP_PURA, d = A.data.slice(), n = Math.ceil(DUR * A.hz); while (d.length < n) d.push(0); const o = Math.round(34.0 * A.hz); for (let i = 0; i < Math.round(0.98 * A.hz); i++) d[o + i] = Math.max(d[o + i] || 0, A.data[i]); return { hz: A.hz, durasi: DUR, data: d }; })();
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: AMP });

  // ---------------- alat tata gerak ----------------
  // jalan dari 'dari' ke 'ke' mulai t0 lalu berhenti tepat di 'ke' (posisi asal dihitung mundur dari jumlah langkah)
  function jalanKe(k, t, t0, dari, ke, gaya) {
    const G = Gerak.GAYA_JALAN[gaya || "santai"], s = (k.U.kaki[0] + k.U.kaki[1]) / 0.58, Ls = G.v * s * G.siklus;
    const dx = ke[0] - dari[0], dz = ke[1] - dari[1], D = Math.hypot(dx, dz), arah = Math.atan2(dx, dz), n = Math.max(1, Math.round(D / Ls - 0.3)), tot = Ls * (n + 0.3);
    const asal = [ke[0] - Math.sin(arah) * tot, ke[1] - Math.cos(arah) * tot];
    if (t < t0) Gerak.diam(k, t, { asal, arah }); else Gerak.jalanBerhenti(k, t - t0, { gaya, tBerhenti: (n - 0.5) * G.siklus, asal, arah });
    return { arah, tiba: t0 + n * G.siklus + 0.6 };
  }
  const kepalaW = (k) => k.J.tengkorak.getWorldPosition(new V());
  const dahi = () => joni.J.tengkorak.localToWorld(new V(0.0, 0.15, 0.245));
  const tampil = (arr, v) => arr.forEach((k) => (k.root.visible = v));
  const bicara = (k, t, siapa) => { k.st.visem = ls.visem(t, siapa); };
  const BARING = { pos: [KS.x - 0.18, KS.z + 0.35], arah: 0, kasurY: KASUR_T, batuk: [9.45, 10.1, 10.75] };
  // bantal di bawah kepala (sekali)
  Gerak.berbaring(joni, 0, BARING); joni.root.updateMatrixWorld(true); { const h = kepalaW(joni); bantal.position.set(h.x, KASUR_T - 0.02, h.z + 0.02); }
  // garis tepi kartun untuk properti utama (senada dengan tokoh)
  [kasur, bantal, cangkul, ikan, buku, kucing.root, ...ayam.map((x) => x.root), ...piring].forEach((o) => Rig3D.pasangGarisTepi(o, 0.005));
  const IKAN_LANTAI = new V(KS.x - 0.62, 0.006, KS.z - 0.2), T_LONCAT = 18.5;
  let ikanTerbang = null;

  // ================= ADEGAN A: RUMAH JONI (0 - 19.7) =================
  function adeganA(t) {
    tampil([joni, ijah, rt], true); tampil([darto, nenek, ...WARGA], false);
    // ---- JONI ----
    joni.topi(false); joni.lihat(null); joni.st.kedipManual = null; joni.st.mulutTambah = 0;
    const toleh = 0.6 * jendela(t, 2.6, 4.5) + 0.55 * jendela(t, 5.0, 6.4) + 0.5 * jendela(t, 7.95, 8.6, 0.1) + 0.5 * jendela(t, 11.7, 14.2) + 0.35 * jendela(t, 14.55, 18.5, 0.12);
    const o = Object.assign({}, BARING, { tolehKepala: toleh, ke: [KS.x + 0.95, KS.z + 0.45] });
    if (t < T_LONCAT) {
      Gerak.berbaring(joni, t, o);
      const hang = joni.posisi("tanganR");
      // tampar ikan asin ke dahi (1.3 - 2.3)
      if (t >= 1.25 && t < 2.35) {
        const naik = ss((t - 1.25) / 0.45), turun = ss((t - 1.95) / 0.35), d = dahi();
        const tg = (t < 1.95 ? IKAN_LANTAI.clone().add(new V(0, 0.05, 0)).lerp(d, naik) : d.clone().lerp(hang, turun));
        joni.ik("tanganR", tg, new V(KS.x - 1.2, 0.9, KS.z)); joni.tangan("R", "santai", "cubit", 1 - turun);
        if (t > 1.75 && t < 2.05) joni.J.kepala.rotation.x += Math.sin(P * (t - 1.75) / 0.3) * 0.18;   // hentakan tamparan
      }
      // bisik: tangan kiri menutup sisi mulut
      const bs = jendela(t, 2.65, 4.45); if (bs > 0) { const m = joni.J.tengkorak.localToWorld(new V(0.16, -0.2, 0.26)); joni.ik("tanganL", joni.posisi("tanganL").lerp(m, bs), new V(KS.x + 1, 0.8, KS.z - 0.5)); joni.tangan("L", "santai", "buka", bs); }
      // ekspresi Joni
      let e = "sakit";
      if (t < 0.12) { e = "kalem"; joni.st.kedipManual = 1; } else if (t < 1.3) e = "kaget"; else if (t < 2.0) e = "kaget";
      else if (t < 2.65) e = "sakit"; else if (t < 4.45) e = "licik"; else if ((t > 5.0 && t < 6.4) || (t > 7.95 && t < 8.6)) e = "intip";   // 6b: mengintip saat Mak bilang "parah banget" else if (t > 11.7 && t < 14.3) e = "intip";
      else if (t >= 14.55 && t < 15.6) e = "kaget"; else if (t >= 15.6) e = "senang";
      joni.setEkspresiLangsung(e, t); if (e === "intip") joni.lihat(rt.posisi("kepala"));
      if (t >= 8.6 && t < 11.5) joni.setEkspresiLangsung("sakit", t);
    } else {
      Gerak.bangunMeloncat(joni, t, T_LONCAT, o); joni.setEkspresiLangsung(t < T_LONCAT + 0.12 ? "kaget" : "senang", t);
      // "Saya sembuh, Pak!": mendarat lalu pose menang (kepalan di samping kepala) menghadap RT, baru lari setelah kalimat selesai
      const fl = jendela(t, 18.85, 19.58, 0.12);
      if (fl > 0 && t < 19.6) { joni.lihat(kepalaW(rt)); joni.root.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) { const tg = joni.J.tengkorak.localToWorld(new V(sx * 0.36, 0.0 + 0.04 * Math.sin(t * 14 + sx), 0.06)); joni.ik("tangan" + s, joni.posisi("tangan" + s).lerp(tg, fl), joni.posisi("bahu" + s).add(new V(0, -0.5, -0.4))); joni.tangan(s, "kepal"); } }
      if (t > 19.6) { const ld = o.ke, tujuan = [setA.titik.pintu.x + 0.3, setA.titik.pintu.z]; const ar = Math.atan2(tujuan[0] - ld[0], tujuan[1] - ld[1]);
        Gerak.jalan(joni, t - 19.6, { gaya: "lari", asal: ld, arah: ar }); joni.tangan("L", "kepal"); joni.tangan("R", "kepal"); }
    }
    bicara(joni, t, 0); Akting.bicara(joni, t, joni.st.visem, { kuat: 0.8, fase: 1 });
    if (t > 4.6 && t < 18.4 && !(joni.st.visem && joni.st.visem.bicara > 0)) Akting.dengar(joni, t, { kuat: 0.35, fase: 0.4 });
    // ---- MAK IJAH ----
    const M0 = [0.45, -0.35], M1 = [2.3, -0.08], M2 = [1.55, -1.35];   // M2: minggir ke dekat meja setelah bicara (membuka garis pandang pintu)
    ijah.lihat(null); ijah.st.kedipManual = null;
    if (t < 4.45) { Gerak.diam(ijah, t, { asal: M0, arah: -P / 2 }); ijah.setEkspresiLangsung(t < 2.6 ? "kaget" : "curiga", t); Akting.lirik(ijah, t, kepalaW(joni), { fase: 0.3 }); }
    else { if (t < 9.35) jalanKe(ijah, t, 4.45, M0, M1, "semangat"); else { const j2 = jalanKe(ijah, t, 9.35, M1, M2, "santai"); if (t > j2.tiba) Gerak.diam(ijah, t, { asal: M2, arah: lerp(j2.arah, 1.2, ss((t - j2.tiba) / 0.5)) }); } ijah.setEkspresiLangsung(t > 6.3 && t < 9.3 ? "sedih" : t > 18.55 ? "kaget" : "curiga", t);
      const dada = jendela(t, 6.4, 9.2); if (dada > 0) { ijah.ik("tanganR", ijah.posisi("tanganR").lerp(ijah.J.dada.localToWorld(new V(-0.06, 0.15, 0.2)), dada), ijah.posisi("bahuR").add(new V(0, -0.5, -0.5))); ijah.tangan("R", "santai", "buka", dada); ijah.J.kepala.rotation.z += 0.18 * dada; }
      if (t > 18.55) { Gerak.menoleh(ijah, t, [{ t0: 18.6, yaw: 1.4 }]); }
    }
    ijah.tangan("L", "santai"); if (t < 6.4 || t > 9.2) ijah.tangan("R", "santai");
    bicara(ijah, t, 1); Akting.bicara(ijah, t, ijah.st.visem, { tangan: "L", kuat: 1.15, fase: 2 });
    if ((t < 4.4 && t > 2.6) || (t > 4.7 && t < 6.3) || (t > 11.6 && t < 18.4)) Akting.dengar(ijah, t, { kuat: 0.8, fase: 0.9 });
    // ---- PAK RT (di luar pintu, memegang buku catatan) ----
    rt.root.visible = t >= 4.35; rt.lihat(null); rt.st.kedipManual = null;
    Gerak.diam(rt, t, { asal: [setA.titik.luarPintu.x, setA.titik.luarPintu.z], arah: -P / 2 });
    const tgBuku = rt.J.dada.localToWorld(new V(0.12, -0.02, 0.3)); rt.ik("tanganL", tgBuku, rt.posisi("bahuL").add(new V(0.4, -0.5, 0))); rt.tangan("L", "santai", "genggam", 0.6); rt.tangan("R", "santai");
    const lirik = jendela(t, 12.0, 12.75, 0.08);
    rt.setEkspresiLangsung(lirik > 0.5 ? "licik" : t > 14.3 ? "kalem" : t > 18.5 ? "licik" : "datar", t);
    if (lirik > 0.5) rt.lihat(camera.position.clone()); else Akting.lirik(rt, t, t > 6.4 && t < 9.2 ? kepalaW(ijah) : kepalaW(joni), { fase: 1.1 });
    if (lirik > 0) rt.J.kepala.rotation.y += -0.35 * lirik;
    bicara(rt, t, 2); Akting.bicara(rt, t, rt.st.visem, { tangan: lirik > 0 ? null : "R", kuat: 0.9, fase: 3 });
    if (t > 6.4 && t < 9.2) Akting.dengar(rt, t, { kuat: 0.6, fase: 0.2 });
    // buku catatan di tangan kiri RT; terbuka saat insert (5.3-6.1)
    rt.root.updateMatrixWorld(true); const tl = rt.J.tanganL.getObjectByName("telapakL"); tl.updateWorldMatrix(true, false);
    buku.position.copy(tl.localToWorld(new V(0, -0.06, 0.05))); buku.quaternion.copy(tl.getWorldQuaternion(new T3.Quaternion())); buku.rotateX(-P / 2); buku.rotateZ(P);
    buku.userData.buka(jendela(t, 5.25, 6.5, 0.15)); buku.visible = t >= 4.35;
    // ---- kucing di ujung kasur: tidur, kabur saat Joni meloncat ----
    kucing.root.visible = true; kucing.update(t, { mode: "kabur", tAwal: T_LONCAT + 0.15, arah: 2.4 }); kucing.root.position.set(KS.x + 0.15, KASUR_T, KS.z + 0.95).add(kucing.root.userData.geser); kucing.root.rotation.y = t > T_LONCAT + 0.15 ? 2.4 : 0.6;
    if (t > T_LONCAT + 0.35) kucing.root.position.y = Math.max(0, KASUR_T - (t - T_LONCAT - 0.35) * 2);
    // ---- ikan asin: di lantai -> di tangan -> di dahi -> terbang ke kamera ----
    ikan.visible = true;
    if (t < 1.4) { ikan.position.copy(IKAN_LANTAI); ikan.rotation.set(-P / 2, 0, 0.6); }
    else if (t < 1.75) { const tl2 = joni.J.tanganR.getObjectByName("telapakR"); joni.root.updateMatrixWorld(true); ikan.position.copy(tl2.localToWorld(new V(0, -0.07, 0.03))); ikan.quaternion.copy(tl2.getWorldQuaternion(new T3.Quaternion())); }
    else if (t < T_LONCAT + 0.12) { joni.root.updateMatrixWorld(true); ikan.position.copy(dahi()); ikan.quaternion.copy(joni.J.tengkorak.getWorldQuaternion(new T3.Quaternion())); ikan.rotateX(-0.35); ikan.rotateZ(0.15); ikanTerbang = { p: ikan.position.clone(), q: ikan.quaternion.clone() }; }
    else if (ikanTerbang) { const s = t - T_LONCAT - 0.12, tuju = new V(1.15, 0.55, 1.7), p = ikanTerbang.p.clone().lerp(tuju, ss(s / 0.55)); p.y += Math.sin(P * cl(s / 0.55, 0, 1)) * 0.5; ikan.position.copy(p); ikan.quaternion.copy(ikanTerbang.q); ikan.rotateX(s * 16); ikan.rotateY(s * 9); ikan.visible = s < 0.62; }
    ayam.forEach((a) => (a.root.visible = false)); cangkul.visible = false; piring.forEach((p) => (p.visible = false));
  }

  // ================= ADEGAN B: JALAN KAMPUNG (19.7 - 21.1) =================
  function adeganB(t) {
    tampil([joni, nenek], true); tampil([ijah, rt, darto, ...WARGA], false); joni.topi(false);
    const u = t - 19.7; Gerak.jalan(joni, u, { gaya: "lari", asal: [B0.x - 3.2, 0.2], arah: P / 2 }); joni.tangan("L", "kepal"); joni.tangan("R", "kepal"); joni.setEkspresiLangsung("senang", t); joni.lihat(null); joni.st.visem = null;
    const te = setB.titik.teras; Gerak.diam(nenek, t, { asal: [te.x, te.z], arah: 0 }); nenek.setEkspresiLangsung(u > 0.45 ? "kaget" : "kalem", t); nenek.lihat(kepalaW(joni)); nenek.tangan("L", "santai"); nenek.tangan("R", "santai");
    if (u > 0.5) { nenek.ik("tanganR", nenek.J.tengkorak.localToWorld(new V(-0.05, -0.15, 0.3)), nenek.posisi("bahuR").add(new V(-0.4, -0.5, 0))); nenek.tangan("R", "santai", "buka", 1); }
    ayam.forEach((a, i) => { a.root.visible = true; const ar = -0.8 - i * 0.9; a.update(t, { mode: "lari", tAwal: 20.15 + i * 0.12, arah: ar }); a.root.position.set(B0.x + 0.6 + i * 0.5, 0, -0.4 - i * 0.3).add(a.root.userData.geser); a.root.rotation.y = t > 20.15 ? ar : 0.8; });
    kucing.root.visible = false; ikan.visible = false; buku.visible = false; cangkul.visible = false; piring.forEach((p) => (p.visible = false));
  }

  // ================= ADEGAN C: HALAMAN PAK DARTO (21.1 - 32.8) =================
  const J1 = [C0.x - 0.95, 1.05], R1 = [C0.x + 0.1, 0.95];
  function adeganC(t) {
    tampil([joni, rt, darto, ijah, ...WARGA], true); nenek.root.visible = false; joni.topi(false);
    // ---- pemakan di tikar ----
    const tawa = ss((t - 29.45) / 0.3);
    PEMAKAN.forEach(([k, x], j) => {
      k.lihat(null); k.st.kedipManual = null; k.st.visem = null;
      const inf = Gerak.bersila(k, t, { asal: [C0.x + x, C0.z - 1.62], arah: 0, lantaiY: 0.002, fase: j * 0.77, lahap: k === darto ? 1.7 : 1, makan: tawa < 0.5 });
      piring[j].visible = true; piring[j].position.copy(inf.piring).setY(inf.piring.y - 0.012);
      if (tawa > 0) { k.J.perut.rotation.x += Math.sin(t * 17 + j) * 0.05 * tawa - 0.06 * tawa; k.J.kepala.rotation.x -= 0.15 * tawa; k.st.mulutTambah = (0.35 + Math.abs(Math.sin(t * 13 + j)) * 0.35) * tawa; k.lihat(kepalaW(joni)); }
      k.setEkspresiLangsung(tawa > 0.5 ? "senang" : k === darto ? "senang" : ["kalem", "senang", "kalem", "curiga"][j % 4], t);
    });
    // callback Mak Ijah: Joni menoleh padanya (30.3), ia memalingkan muka pura-pura tak kenal (30.6) sambil mengunyah
    if (t > 30.5) { const pl = ss((t - 30.55) / 0.25); ijah.J.kepala.rotation.y -= 1.0 * pl; ijah.J.leher.rotation.y -= 0.3 * pl; ijah.setEkspresiLangsung("datar", t); ijah.lihat(null); ijah.st.mulutTambah = Math.abs(Math.sin(t * 10)) * 0.25; }
    // ---- JONI datang berlari, berhenti, lalu menerima cangkul ----
    joni.lihat(null); joni.st.kedipManual = null; joni.st.mulutTambah = 0;
    const jl = jalanKe(joni, t, 21.1, [C0.x - 3.4, 1.05], J1, "lari");
    if (t > jl.tiba) { Gerak.diam(joni, t, { asal: J1, arah: lerp(jl.arah, 0.85, ss((t - jl.tiba) / 0.45)) }); }   // cheat: setengah menghadap kamera
    joni.tangan("L", "santai"); joni.tangan("R", "santai");
    const mana = jendela(t, 22.25, 23.7, 0.2);
    if (mana > 0) for (const [s, sx] of [["L", 1], ["R", -1]]) { joni.ik("tangan" + s, joni.posisi("tangan" + s).lerp(joni.J.dada.localToWorld(new V(sx * 0.32, -0.25, 0.3)), mana), joni.posisi("bahu" + s).add(new V(sx * 0.6, -0.5, -0.4))); joni.tangan(s, "santai", "buka", mana); }
    let ej = t < 22.2 ? "senang" : t < 24.3 ? "senang" : t < 26.85 ? "curiga" : t < 27.3 ? "kaget" : t > 32.95 && t < 34.0 ? "sedih" : "datar";   // 32.95-34: lirikan putus asa ke kamera
    joni.setEkspresiLangsung(ej, t);
    if (t < 22.0) joni.lihat(setC.titik.tikar.clone().add(new V(0.4, 0.4, 0))); else if (t < 24.3) joni.lihat(kepalaW(rt));   // bicara ke arah RT (wajah ke kamera)
    else if (t < 29.3) { Akting.lirik(joni, t, kepalaW(rt), { fase: 0.5 }); if (t < 26.85) Akting.dengar(joni, t, { kuat: 0.6, fase: 0.3 }); }
    else { Gerak.menoleh(joni, t, [{ t0: 29.35, yaw: -0.9, pitch: 0 }, { t0: 30.25, yaw: -1.5, pitch: 0.05 }, { t0: 31.1, yaw: -0.9 }]); if (t < 30.25 || t > 31.1) joni.lihat(camera.position.clone()); else joni.lihat(kepalaW(ijah)); }
    bicara(joni, t, 0); Akting.bicara(joni, t, joni.st.visem, { kuat: 1, fase: 1 });
    // ---- PAK RT berjalan masuk dengan cangkul, lalu menyodorkannya ----
    rt.lihat(kepalaW(joni)); rt.st.kedipManual = null; rt.st.mulutTambah = 0;
    const rj = jalanKe(rt, t, 21.2, [C0.x + 2.9, 0.55], R1, "semangat");
    if (t > rj.tiba) Gerak.diam(rt, t, { asal: R1, arah: lerp(rj.arah, -0.85, ss((t - rj.tiba) / 0.45)) });
    if (t > 31.25) rt.lihat(camera.position.clone());   // penutup: RT memamerkan bukti lalu berteriak ke kamera
    rt.tangan("L", "santai"); rt.setEkspresiLangsung(t < 26.9 ? "datar" : t > 33.95 ? "marah" : "licik", t); bicara(rt, t, 2); Akting.bicara(rt, t, rt.st.visem, { tangan: t > 31.25 && t < 32.95 ? null : "L", kuat: 0.9, fase: 3 });
    // cangkul: di tangan kanan RT -> disodorkan (27.3-27.95) -> dipegang Joni
    rt.root.updateMatrixWorld(true); joni.root.updateMatrixWorld(true);
    const sodor = ss((t - 27.3) / 0.45), pindah = ss((t - 27.75) / 0.25);
    const tangRT = rt.posisi("tanganR");
    if (sodor > 0 && pindah < 1) { const tuju = joni.J.dada.localToWorld(new V(0, -0.05, 0.4)); rt.ik("tanganR", tangRT.clone().lerp(tuju, sodor), rt.posisi("bahuR").add(new V(-0.3, -0.6, 0.3))); }
    rt.tangan("R", "santai", "genggam", 1); rt.root.updateMatrixWorld(true);
    const pegRT = rt.J.tanganR.getObjectByName("telapakR").localToWorld(new V(0, -0.045, 0.035));
    // pose cangkul dipegang RT: tegak sedikit miring, titik gagang 'bawah' di genggaman
    const qRT = new T3.Quaternion().setFromEuler(new T3.Euler(0.1 - 1.2 * sodor, 0, -0.12 + 0.4 * sodor)), gp = cangkul.userData.gagang;
    const posRT = pegRT.clone().sub(gp.bawah.clone().add(new V(0, 0.1, 0)).applyQuaternion(qRT));
    // pose cangkul dipegang Joni (relatif Joni, seperti Lab Kontak)
    const ar = joni.root.rotation.y, qJ = new T3.Quaternion().setFromEuler(new T3.Euler(0.26, 0.25, 0.2)).premultiply(new T3.Quaternion().setFromAxisAngle(new V(0, 1, 0), ar));
    const posJ = joni.root.position.clone().add(new V(0.0, 0.3, 0.22).applyAxisAngle(new V(0, 1, 0), ar));   // cangkul diangkat sedikit agar genggaman bawah terjangkau
    cangkul.visible = true; cangkul.position.copy(posRT.lerp(posJ, pindah)).add(new V(Math.sin(ar), 0, Math.cos(ar)).multiplyScalar(0.3 * Math.sin(Math.PI * pindah))); cangkul.quaternion.copy(qRT.clone().slerp(qJ, pindah)); cangkul.updateMatrixWorld(true);
    // Joni meraih & menggenggam (bahu lemas diterapkan dulu agar genggaman tetap tepat di gagang)
    if (t > 28.0) { const lm = ss((t - 28.6) / 0.6); joni.J.bahuL.rotation.z -= 0.08 * lm; joni.J.bahuR.rotation.z += 0.08 * lm; }
    const raih = ss((t - 27.5) / 0.4);
    if (raih > 0) { const a = cangkul.localToWorld(gp.atas.clone()), b = cangkul.localToWorld(gp.bawah.clone()), sumbu = a.clone().sub(b).normalize();
      for (const [s, sx, titik] of [["L", 1, a], ["R", -1, b]]) { const bahu = joni.posisi("bahu" + s), pole = bahu.clone().add(new V(sx * 0.6, -0.5, -0.3).applyAxisAngle(new V(0, 1, 0), ar));
        if (raih >= 0.999 && pindah > 0.99) joni.genggamBatang(s, titik, sumbu, titik.clone().sub(bahu).normalize(), pole, 1); else { joni.ik("tangan" + s, joni.posisi("tangan" + s).lerp(titik, raih), pole); joni.tangan(s, "santai", "buka", raih); } } }
    kucing.root.visible = false; ayam.forEach((a) => (a.root.visible = false)); ikan.visible = false; buku.visible = false;
    // bukti (payoff setup shot 5): RT mengangkat buku catatan "JONI → PASTI PURA-PURA SAKIT ✔" (31.25-33.0)
    const bk = jendela(t, 31.25, 32.95, 0.2);
    if (bk > 0) { rt.ik("tanganL", rt.posisi("tanganL").lerp(rt.J.dada.localToWorld(new V(0.12, -0.02, 0.3)), bk), rt.J.dada.localToWorld(new V(0.6, -0.5, -0.2))); rt.tangan("L", "santai", "genggam", 0.6); rt.root.updateMatrixWorld(true);
      const tl = rt.J.tanganL.getObjectByName("telapakL"); tl.updateWorldMatrix(true, false);
      buku.position.copy(tl.localToWorld(new V(0, -0.06, 0.05))); buku.quaternion.copy(tl.getWorldQuaternion(new T3.Quaternion())); buku.rotateX(-P / 2); buku.rotateZ(P);
      buku.userData.buka(jendela(t, 31.4, 32.85, 0.15)); buku.visible = true; }
  }

  // ================= DAFTAR SHOT (kamera) =================
  // tiap shot: fungsi (u = progres 0..1 bergaya sinema, t) -> { p, l, mm, f (fokus, opsional), bk (bukaan), gg (genggam) }
  const sin = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const SHOT = [
    { t0: 0.0, n: "1 CU wajah Joni terbelalak", c: (u) => { const h = kepalaW(joni); return { p: h.clone().add(new V(0.15, lerp(1.6, 1.32, u), 0.75)), l: h.clone().add(new V(0.02, 0.0, 0.12)), mm: 70, bk: 6 }; } },
    { t0: 2.0, n: "2 High angle kasur", c: (u) => ({ p: new V(KS.x + 0.9, lerp(2.5, 2.05, u), KS.z + 1.5), l: new V(KS.x - 0.15, 0.3, KS.z - 0.15), mm: 28, bk: 2 }) },
    { t0: 2.7, n: "3 OTS dari Mak Ijah", c: (u) => { const m = ijah.posisi("kepala"); return { p: new V(m.x + 0.25, 1.36, m.z + 0.75 - u * 0.12), l: kepalaW(joni).add(new V(0.15, 0, 0)), mm: 45, bk: 3.5 }; } },
    { t0: 4.4, n: "4 Low angle pintu: Pak RT", c: (u) => ({ p: new V(lerp(0.9, 1.1, u), 0.4, 0.9), l: new V(3.4, 1.35, -0.4), mm: 32, bk: 2 }) },
    { t0: 5.4, n: "5 Insert buku catatan", c: () => { const b = buku.getWorldPosition(new V()); const nrm = new V(0, 1, 0).applyQuaternion(buku.getWorldQuaternion(new T3.Quaternion())); const atas = new V(0, 0, -1).applyQuaternion(buku.getWorldQuaternion(new T3.Quaternion())); return { p: b.clone().add(nrm.multiplyScalar(0.38)), l: b, up: atas, mm: 60, bk: 5 }; } },
    { t0: 6.45, n: "6a OTS Pak RT -> wajah Mak Ijah bicara", c: (u) => { const r = kepalaW(rt), m = kepalaW(ijah); return { p: r.clone().add(new V(0.55, 0.08, 0.5 - u * 0.06)), l: m.clone().add(new V(0, -0.12, 0)), mm: 45, f: r.clone().add(new V(0.55, 0.08, 0.5)).distanceTo(m), bk: 4 }; } },
    { t0: 7.9, n: "6b Cutaway: Joni mengintip lalu pura-pura merem", c: (u) => { const h = kepalaW(joni); return { p: new V(KS.x + lerp(0.45, 0.35, u), 1.05, KS.z + 1.95), l: h.clone().add(new V(0.1, -0.15, 0.3)), mm: 40, bk: 3 }; } },
    { t0: 9.2, n: "7 CU Joni batuk", c: (u) => { const h = kepalaW(joni); return { p: h.clone().add(new V(0.85, 0.75, 0.85).multiplyScalar(lerp(1, 0.8, u))), l: h.clone().add(new V(0, -0.08, 0.1)), mm: 50, bk: 4, gg: 1.3 }; } },
    { t0: 11.6, n: "8 MCU Pak RT low-angle push-in", c: (u) => { const h = kepalaW(rt), d = new V(2.3, h.y, 0.33).sub(h).multiplyScalar(lerp(1, 0.8, u)); return { p: h.clone().add(d).add(new V(0, -0.32, 0)), l: h.clone().add(new V(0, -0.02, 0)), mm: 50, bk: 4 }; } },
    { t0: 14.3, n: "9 Push-in cepat ke Joni (twist 1)", c: (u, t) => { const r = kepalaW(rt), j = kepalaW(joni), p0 = r.clone().add(new V(0.62, 0.12, 0.55)); const fk = Sinematik.ease.keluar(cl((t - 14.85) / 0.35, 0, 1)); return { p: p0.clone().lerp(j.clone().add(new V(0.9, 0.6, 0.5)), fk * 0.55), l: j.clone().add(new V(0, 0.1, 0)), mm: lerp(50, 70, fk), bk: 3 }; } },
    { t0: 17.1, n: "10 CU Joni berbinar", c: (u) => { const h = kepalaW(joni); return { p: h.clone().add(new V(lerp(0.85, 0.7, u), lerp(1.0, 0.85, u), lerp(0.8, 0.65, u))), l: h.clone().add(new V(0, 0, 0.1)), mm: 85, bk: 6 }; } },
    { t0: 18.5, n: "11 Wide low: meloncat bangun", c: () => ({ p: new V(1.25, 0.38, 1.85), l: new V(-0.5, 0.75, -0.25), mm: 24, bk: 1.5 }) },
    { t0: 18.95, n: "11b MCU Joni pose menang: Saya sembuh, Pak!", c: (u) => { const h = kepalaW(joni), f = joni.J.tengkorak.localToWorld(new V(0, 0, 1)).sub(h).setY(0).normalize(); return { p: h.clone().add(f.multiplyScalar(lerp(1.5, 1.25, u))).add(new V(0, -0.28, 0)), l: h.clone().add(new V(0, -0.12, 0)), mm: 32, bk: 3 }; } },
    { t0: 19.7, n: "12 Tracking lari di kampung", c: () => { const j = joni.root.position; return { p: new V(j.x + 0.4, 0.55, j.z + 3.1), l: new V(j.x + 0.3, 0.85, j.z), mm: 28, bk: 1.5 }; } },
    { t0: 21.1, n: "13 Crane reveal pesta", c: (u) => ({ p: new V(C0.x - 2.4 + u * 0.8, lerp(1.0, 5.2, u), lerp(5.2, 8.0, u)), l: new V(C0.x - 0.3, lerp(1.0, 0.2, u), -1.2), mm: lerp(24, 20, u), bk: 1 }) },
    { t0: 22.2, n: "14 MCU Joni: Mana makanannya?", c: (u) => { const h = kepalaW(joni); return { p: h.clone().add(new V(lerp(1.35, 1.2, u), -0.02, lerp(0.85, 0.75, u))), l: h.clone().add(new V(0.05, -0.18, 0)), mm: 50, bk: 3.5 }; } },
    { t0: 23.6, n: "15a Two-shot Joni-RT", c: (u) => { const a = kepalaW(joni), b = kepalaW(rt), m = a.clone().lerp(b, 0.5); return { p: new V(m.x, 1.35, m.z + lerp(3.4, 2.8, u)), l: m.clone().add(new V(0, -0.2, 0)), mm: 35, bk: 2.5 }; } },
    { t0: 24.3, n: "15b CU Pak RT low-angle push-in", c: (u) => { const a = kepalaW(joni), r = kepalaW(rt), d = a.clone().sub(r).setY(0).normalize().multiplyScalar(0.6).add(new V(0, 0, 0.8)).multiplyScalar(lerp(1.6, 1.35, u)); return { p: r.clone().add(d).add(new V(0, -0.3, 0)), l: r.clone().add(new V(0, -0.02, 0)), mm: 50, bk: 3.5 }; } },
    { t0: 27.3, n: "16a Low-angle: cangkul berpindah tangan", c: (u) => { const a = joni.J.dada.getWorldPosition(new V()), b = rt.J.dada.getWorldPosition(new V()), m = a.clone().lerp(b, 0.5); const sisi = new V(-(b.z - a.z), 0, b.x - a.x).normalize(); if (sisi.z < 0) sisi.negate(); const c = cangkul.getWorldPosition(new V()); return { p: m.clone().add(sisi.multiplyScalar(lerp(1.9, 1.55, u))).add(new V(0, -0.55, 0)), l: m.clone().lerp(c, 0.5).add(new V(0, 0.2, 0)), mm: 24, bk: 3 }; } },
    { t0: 28.3, n: "16b CU Pak RT low-angle: biar keringetan", c: (u) => { const a = kepalaW(joni), r = kepalaW(rt), d = a.clone().sub(r).setY(0).normalize().multiplyScalar(0.2).add(new V(0, 0, 0.8)).multiplyScalar(lerp(2.1, 1.85, u)); return { p: r.clone().add(d).add(new V(0, -0.3, 0)), l: r.clone().add(new V(0, -0.02, 0)), mm: 50, bk: 3.5 }; } },
    { t0: 29.3, n: "17 Pull-back: Joni datar, warga tertawa", c: (u) => { const h = kepalaW(joni); return { p: new V(h.x + lerp(0.35, 0.8, u), lerp(1.45, 2.0, u), h.z + lerp(1.6, 5.4, u)), l: h.clone().add(new V(0, lerp(-0.1, -0.55, u), lerp(0, -1.2, u))), mm: 35, bk: 2 }; } },
    { t0: 31.3, n: "18 Insert bukti: buku catatan RT", c: () => { const b = buku.getWorldPosition(new V()), q = buku.getWorldQuaternion(new T3.Quaternion()); return { p: b.clone().add(new V(0, 1, 0).applyQuaternion(q).multiplyScalar(0.42)), l: b, up: new V(0, 0, -1).applyQuaternion(q), mm: 55, bk: 5 }; } },
    { t0: 32.95, n: "19 CU Joni pasrah menatap kamera", c: (u) => { const h = kepalaW(joni), f = joni.J.tengkorak.localToWorld(new V(0, 0, 1)).sub(h).setY(0).normalize(); return { p: h.clone().add(f.multiplyScalar(lerp(1.0, 0.8, u))).add(new V(0, -0.04, 0)), l: h.clone().add(new V(0, -0.06, 0)), mm: 45, bk: 4 }; } },
    { t0: 34.0, n: "20 Low-angle RT: Kerja bakti! (loop)", c: (u) => { const a = kepalaW(joni), r = kepalaW(rt), d = a.clone().sub(r).setY(0).normalize().multiplyScalar(0.2).add(new V(0, 0, 0.8)).multiplyScalar(lerp(2.0, 1.7, u)); return { p: r.clone().add(d).add(new V(0, -0.3, 0)), l: r.clone().add(new V(0, -0.02, 0)), mm: 50, bk: 3.5 }; } }
  ];
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };

  // ================= TEKS LAYAR + EFEK KOMIK (lapisan 2D, deterministik dari t) =================
  const css = document.createElement("style");
  css.textContent = `
    .ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20}
    .judul{font:900 clamp(30px,10vw,78px)/1.02 Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:3px #000;text-shadow:0 6px 0 #000,0 12px 24px rgba(0,0,0,.45);letter-spacing:1px;padding:0 8%}
    .judul .k{color:#ffd21a}.judul .m{color:#ff4a3a}.judul .h{color:#5aff7a}
    .sub{font:900 clamp(18px,5.6vw,42px)/1.18 'Arial Black',Impact,sans-serif;color:#fff;-webkit-text-stroke:1.4px #000;text-shadow:0 3px 0 #000}
    .sub b{color:#ffd21a}
    .sub span{display:inline-block;background:rgba(0,0,0,.5);border-radius:.35em;padding:.12em .45em .18em;-webkit-text-stroke:1.8px #000}
    #wm{position:fixed;left:5%;top:9%;z-index:21;font:900 clamp(16px,5.2vw,40px) 'Arial Black',Impact,system-ui;color:#ffd21a;-webkit-text-stroke:1.5px #000;text-shadow:0 3px 0 #000;background:rgba(0,0,0,.45);border-radius:.4em;padding:.1em .45em .16em;letter-spacing:.5px;pointer-events:none}
    #fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15}`;
  document.head.appendChild(css);
  const el = (id, cls, html, style) => { const d = document.createElement("div"); if (id) d.id = id; if (cls) d.className = cls; d.innerHTML = html || ""; if (style) d.style.cssText += style; document.body.appendChild(d); return d; };
  el("wm", "", "Arsip Samudra");
  const judul = el("", "ov judul", "", "top:14.5%;opacity:0"), sub = el("", "ov sub", "", "bottom:28%;opacity:0;padding:0 15% 0 7%");   // aman-shorts: bawah 25% tertutup UI
  const fxc = document.createElement("canvas"); fxc.id = "fx"; document.body.appendChild(fxc); const fx = fxc.getContext("2d");
  const JUDUL = [[1.15, 2.7, "PURA-PURA<br><span class='m'>SAKIT?</span>"], [15.1, 16.6, "MAKAN<br><span class='k'>GRATIS?!</span>"], [18.55, 19.7, "<span class='h'>SEMBUH!</span>"],
    [21.15, 22.2, "<span class='k'>PESTA!</span>"], [27.55, 28.9, "<span class='m'>NYANGKUL!</span>"], [29.45, 31.25, "KENA<br><span class='m'>JEBAK!</span>"], [34.02, 35.1, "KERJA<br><span class='k'>BAKTI!</span>"]];
  const WARNA_SUB = ["#ffffff", "#ffb0d8", "#a8e6ff", "#ffe08a"];
  const SOROT = { "makan-makan gratis": 1, "Saya sembuh, Pak!": 1, "Nyangkul aja,": 1 };
  const layar = (v) => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * fxc.width, y: (1 - p.y) / 2 * fxc.height, depan: p.z < 1 }; };
  const atasKepala = (k, n) => kepalaW(k).add(new V(0, k.U.kepalaR + (n || 0.12), 0));
  const mataW = (k, sx) => k.J.tengkorak.localToWorld(new V(sx * 0.095, 0.04, k.U.kepalaR * 0.92));
  const skala = () => fxc.height / 1920 * 2;   // ukuran relatif tinggi layar
  function bintang(x, y, r, rot, warna, a) { fx.save(); fx.globalAlpha = a; fx.translate(x, y); fx.rotate(rot); fx.fillStyle = warna; fx.strokeStyle = "#141414"; fx.lineWidth = r * 0.12; fx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.32 : r; fx.lineTo(Math.cos(i * Math.PI / 4) * rr, Math.sin(i * Math.PI / 4) * rr); } fx.closePath(); fx.fill(); fx.stroke(); fx.restore(); }
  function seru(k, t, t0, d) {   // tanda kaget: "!" + 3 garis memancar di atas kepala
    const u = (t - t0) / d; if (u < 0 || u > 1) return; const p = layar(atasKepala(k, 0.1)); if (!p.depan) return; const s = skala() * 60, pop = Math.min(1, u * 6) * (1 - Math.max(0, (u - 0.8) / 0.2));
    fx.save(); fx.globalAlpha = pop; fx.translate(p.x, p.y - s * 0.3); fx.scale(0.6 + 0.4 * Math.min(1, u * 5), 0.6 + 0.4 * Math.min(1, u * 5));
    fx.strokeStyle = "#141414"; fx.lineCap = "round"; fx.lineWidth = s * 0.14; for (const a of [-0.55, 0, 0.55]) { fx.beginPath(); fx.moveTo(Math.sin(a) * s * 0.7, -Math.cos(a) * s * 0.7); fx.lineTo(Math.sin(a) * s * 1.2, -Math.cos(a) * s * 1.2); fx.stroke(); }
    fx.font = `900 ${s * 1.3}px Impact, 'Arial Black'`; fx.textAlign = "center"; fx.fillStyle = "#ff3a2a"; fx.lineWidth = s * 0.12; fx.strokeText("!", s * 1.0, s * 0.35); fx.fillText("!", s * 1.0, s * 0.35); fx.restore();
  }
  function kilauMata(k, t, a, b) { if (t < a || t > b) return; for (const sx of [1, -1]) { const p = layar(mataW(k, sx)); if (!p.depan) continue; const s = skala() * 26, f = Math.sin((t - a) * 9 + sx); bintang(p.x + sx * s * 0.9, p.y - s * 0.8, s * (0.7 + 0.3 * f), t * 2, "#fff6a0", Math.min(1, (t - a) * 5) * Math.min(1, (b - t) * 5)); } }
  function ledakan(w, t, t0, warna) { const u = (t - t0) / 0.35; if (u < 0 || u > 1) return; const p = layar(w); if (!p.depan) return; const s = skala() * 110 * (0.4 + u); bintang(p.x, p.y, s, 0.3, warna || "#ffe14a", 1 - u); bintang(p.x, p.y, s * 0.55, 0.7, "#ffffff", 1 - u); }
  function debu(w, t, t0) { const u = (t - t0) / 0.6; if (u < 0 || u > 1) return; const p = layar(w); if (!p.depan) return; const s = skala() * 40; for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5) * Math.PI, r = s * (0.6 + u * 2.2); fx.globalAlpha = (1 - u) * 0.75; fx.fillStyle = "#e8dcc8"; fx.beginPath(); fx.arc(p.x + Math.cos(a) * r * 1.6, p.y + Math.sin(a) * r * 0.4 - u * s * 0.5, s * (0.45 + u * 0.6), 0, Math.PI * 2); fx.fill(); } fx.globalAlpha = 1; }
  function tetes(x, y, s, warna, a) { fx.save(); fx.globalAlpha = a; fx.fillStyle = warna; fx.strokeStyle = "#141414"; fx.lineWidth = s * 0.12; fx.beginPath(); fx.moveTo(x, y - s); fx.quadraticCurveTo(x + s * 0.7, y + s * 0.2, x, y + s * 0.6); fx.quadraticCurveTo(x - s * 0.7, y + s * 0.2, x, y - s); fx.fill(); fx.stroke(); fx.fillStyle = "rgba(255,255,255,.8)"; fx.beginPath(); fx.arc(x - s * 0.18, y, s * 0.15, 0, Math.PI * 2); fx.fill(); fx.restore(); }
  function garisCepat(t, a, b) { if (t < a || t > b) return; const W = fxc.width, H = fxc.height, k = Math.min(1, (t - a) * 4) * Math.min(1, (b - t) * 4); fx.strokeStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 14; i++) { const y = ((i * 0.137 + 0.05) % 1) * H, x = ((i * 0.31 - t * 2.6) % 1 + 1) % 1 * W * 1.4 - W * 0.2, L = W * (0.15 + (i % 3) * 0.08); fx.globalAlpha = k * (0.4 + (i % 2) * 0.3); fx.lineWidth = skala() * (3 + (i % 3) * 2); fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x + L, y); fx.stroke(); } fx.globalAlpha = 1; }
  function efek(t) {
    if (fxc.width !== innerWidth * devicePixelRatio) { fxc.width = innerWidth * devicePixelRatio; fxc.height = innerHeight * devicePixelRatio; }
    fx.clearRect(0, 0, fxc.width, fxc.height);
    // teks hantaman
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]);
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.15)) / 0.15)); judul.style.opacity = k.toFixed(2); judul.style.transform = `scale(${(0.6 + 0.4 * Sinematik.ease.keluar(u) + 0.06 * Math.max(0, 1 - (t - J[0]) * 5)).toFixed(3)}) rotate(-3deg)`; } else judul.style.opacity = 0;
    // subtitle (warna per penutur)
    const B = (t >= 5.4 && t < 6.45) || t >= 34.0 ? null : BARIS.find((x) => t >= x.t0 && t < x.t1);   // insert buku: subtitle disembunyikan agar petunjuk terbaca; teriakan penutup memakai teks hantaman
    if (B) { const h = SOROT[B.teks] ? `<b>${B.teks}</b>` : B.teks.replace("makan-makan gratis", "<b>makan-makan gratis</b>"); if (sub.dataset.k !== h) { sub.dataset.k = h; sub.innerHTML = `<span>"${h}"</span>`; sub.style.color = WARNA_SUB[B.siapa]; } sub.style.opacity = (ss((t - B.t0) / 0.08) * (1 - ss((t - (B.t1 - 0.06)) / 0.06))).toFixed(2); } else sub.style.opacity = 0;
    // efek komik per adegan
    if (t < 19.7) {
      seru(joni, t, 0.12, 0.8); ledakan(dahi(), t, 1.74); seru(joni, t, 14.9, 0.7); kilauMata(joni, t, 15.6, 18.45); seru(ijah, t, 18.55, 0.7);
      if (t > 6.5 && t < 7.9) for (const sx of [1, -1]) { const p = layar(mataW(ijah, sx)); if (!p.depan) continue; const s = skala() * 16, f = ((t * 1.6 + (sx > 0 ? 0 : 0.5)) % 1); tetes(p.x + sx * s * 0.4, p.y + s * 1.2 + f * s * 6, s, "#7ad0ff", 1 - f); }
      if (t > 19.05) debu(joni.root.position.clone(), t, 19.07);
      garisCepat(t, 19.6, 19.7);
    } else if (t < 21.1) garisCepat(t, 19.7, 21.1);
    else {
      garisCepat(t, 21.1, 22.15); debu(new V(J1[0] + 0.3, 0.02, J1[1]), t, 22.2); kilauMata(joni, t, 22.25, 23.5); seru(joni, t, 26.86, 0.7);
      ledakan(joni.J.dada.localToWorld(new V(0, -0.05, 0.35)), t, 27.62, "#ff8a3a");
      if (t > 29.4) { const p = layar(joni.J.tengkorak.localToWorld(new V(-0.22, 0.12, 0.16))); if (p.depan) { const s = skala() * 22, f = Math.min(1, (t - 29.4) / 0.4); tetes(p.x, p.y + f * s * 1.5, s, "#9ad8ff", Math.min(1, (t - 29.4) * 4)); } }
    }
  }

  // ================= UPDATE =================
  let shotAkhir = -1;
  function update(tau) {
    const t = cl(cerita(cl(tau, 0, DUR_OUT)), 0, DUR - 0.001);
    const adegan = t < 19.7 ? "A" : t < 21.1 ? "B" : "C";
    setA.grup.visible = adegan === "A"; setB.grup.visible = adegan === "B"; setC.grup.visible = adegan === "C"; [kasur, selimut, bantal].forEach((o) => (o.visible = adegan === "A"));
    PEMAKAN.forEach(([k]) => { const sd = k.J.tanganR.getObjectByName("sendokMakan"); if (sd) sd.visible = adegan === "C"; });   // sendok hanya di adegan pesta
    if (adegan === "A") adeganA(t); else if (adegan === "B") adeganB(t); else adeganC(t);
    [joni, ijah, rt, darto, nenek, ...WARGA].forEach((k) => k.root.visible && k.update(t, 1 / 30));
    setA.update(t); setB.update(t); setC.update(t);
    // cahaya per adegan
    const pusat = adegan === "A" ? A0 : adegan === "B" ? joni.root.position.clone() : C0.clone().add(new V(0, 0, -0.5));
    S.set({ suhu: adegan === "A" ? 0.05 : 0.07, saturasi: 1.14 });
    if (adegan === "A") { sun.color.setRGB(1.0, 0.92, 0.8); hemi.color.setRGB(0.78, 0.85, 1.0); hemi.groundColor.setRGB(0.55, 0.45, 0.35); sun.position.set(-7.5, 4.2, 2.2); sun.intensity = 3.2; hemi.intensity = 0.42; isi.intensity = 0.6; isi.position.set(1.5, 2.4, 1.5); R.toneMappingExposure = 1.05; }
    else { sun.position.copy(pusat).add(new V(-8, 7.5, 7)); sun.color.setRGB(1.0, 0.86, 0.68); sun.intensity = 3.0; hemi.color.setRGB(0.7, 0.82, 1.0); hemi.groundColor.setRGB(0.66, 0.52, 0.36); hemi.intensity = 0.8; isi.intensity = 0; R.toneMappingExposure = 1.02; }   // matahari pagi rendah & hangat, pantulan tanah hangat
    sun.target.position.copy(pusat); sun.target.updateMatrixWorld();
    // kamera
    const i = shotDi(t), sh = SHOT[i], t1 = i + 1 < SHOT.length ? SHOT[i + 1].t0 : DUR, u = sin(cl((t - sh.t0) / (t1 - sh.t0), 0, 1));
    [joni, ijah, rt, darto, ...WARGA].forEach((k) => k.root.updateMatrixWorld(true));
    const c = sh.c(u, t);
    camera.position.copy(c.p); if (c.up) camera.up.copy(c.up); else camera.up.set(0, 1, 0); camera.lookAt(c.l);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.45 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix();
    sky.position.copy(camera.position);   // langit selalu mengelilingi kamera (set ada di x=0/100/200)
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.f || c.p.distanceTo(c.l), bukaan: c.bk || 3 });
    S.render(t); efek(t);
    const b = BARIS.find((x) => t >= x.t0 && t < x.t1); document.getElementById("time").textContent = tau.toFixed(2) + " (cerita " + t.toFixed(2) + ") · shot " + sh.n;
  }

  // ---------------- pemutar (audio VO sinkron) ----------------
  const vo = document.getElementById("vo"); let main = false, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR_OUT.toFixed(2);
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => { tm = +seek.value; vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.PuraV2 = { update, render: update, DUR: DUR_OUT, DUR_CERITA: DUR, cerita, SHOT, joni, rt, cangkul, WARGA };
  update(0.6);
})();
