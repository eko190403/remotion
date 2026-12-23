/* HELM MALING — adegan final (9:16). Shot mengikuti PRA-PRODUKSI.md, waktu dikunci ke vo-helm.m4a (59,55 dtk). s = detik sejak awal shot.
   Satu jalan kampung sepanjang X (kamera dari +Z): rumah Joni x≈-14 · warung Darto x=-9.4 · polisi tidur x=-3 / 3 / 9 · pos ronda x=15. Motor di lajur z=0.35, penumpang menunggu di z=-1.15. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, G = GerakLucu, PR = Properti, GM = GerakMotor, EK = G.EK;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, v3 = (x, y, z) => new V(x, y, z);
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene), S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });
  const ISI = new T3.DirectionalLight(0xffffff, 0); scene.add(ISI, ISI.target);
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), mat = (h, r) => new T3.MeshStandardMaterial({ color: lin(h), roughness: r == null ? 0.85 : r });
  const kotak = (par, w, h, d, m, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

  // ---------------- set ----------------
  const WX = -9.4, WZ = -3.0, PX = 15, ZL = 0.35, ZT = -1.15;
  const gB = SetKampung.jalan(scene, v3(0, 0, 0), { bersih: [[-11.5, -7.3], [12.8, 17.2], [-15.5, -12.5]], celah: [[-11, -7.8], [13.4, 16.6]], rumahZ: -8.6 }), HL = new T3.Group(); scene.add(HL);
  Rincian.batu(HL, [[-5.2, -1.85], [1.4, -1.9, 1.2], [6.4, -1.8], [11.2, -1.9, 1.3], [-12.6, 1.9], [4.6, 2.1, 1.2]]); Rincian.pot(HL, -7.0, -2.5); Rincian.pot(HL, 12.4, -2.5, 0.9);
  Rincian.tiang(HL, -12, -2.4, 5.8); Rincian.tiang(HL, 0, -2.4, 5.8); Rincian.tiang(HL, 12, -2.4, 5.8); for (const q of [-0.4, 0, 0.4]) { Rincian.kabel(HL, v3(-12 + q, 5.6, -2.4), v3(0 + q, 5.6, -2.4), 0.5); Rincian.kabel(HL, v3(0 + q, 5.6, -2.4), v3(12 + q, 5.6, -2.4), 0.5); }
  const PT = [-3, 3, 9].map((x) => { const p = PR.polisiTidur({ panjang: 3.1 }); p.position.set(x, 0, 0); scene.add(p); return p; });
  SetKampung.posRonda(scene, PX, -3.4, 0);
  // warung kopi Darto: lantai semen, 4 tiang, atap seng miring, meja etalase, renceng kopi, papan nama, bangku panjang
  const WR = new T3.Group(); WR.position.set(WX, 0, WZ); scene.add(WR);
  { const kayu = mat("#8a5a32", 0.8), seng = mat("#a8b0b6", 0.45); seng.metalness = 0.35;
    kotak(WR, 3.0, 0.12, 2.0, mat("#b8b0a4", 0.9), 0, 0.06, 0); for (const [x, z] of [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]]) kotak(WR, 0.09, 2.3, 0.09, kayu, x, 1.15, z);
    const at = kotak(WR, 3.4, 0.04, 2.5, seng, 0, 2.35, 0.1); at.rotation.x = 0.12; for (let i = 0; i < 9; i++) { const g = kotak(WR, 0.03, 0.05, 2.5, mat("#8a9298", 0.5), -1.6 + i * 0.4, 2.38, 0.1); g.rotation.x = 0.12; }
    kotak(WR, 2.2, 0.85, 0.5, kayu, 0, 0.55, 0.45); kotak(WR, 2.3, 0.05, 0.6, mat("#d8c8a8", 0.6), 0, 1.0, 0.45);
    ["#e83a3a", "#ffd21a", "#3aa86a", "#3a8ad8"].forEach((w, i) => { const tp = new T3.Mesh(new T3.CylinderGeometry(0.09, 0.09, 0.24, 16), new T3.MeshStandardMaterial({ color: lin(w), roughness: 0.3 })); tp.position.set(-0.75 + i * 0.45, 1.15, 0.45); tp.castShadow = true; WR.add(tp); });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const s = new T3.Mesh(new T3.PlaneGeometry(0.11, 0.13), new T3.MeshStandardMaterial({ color: lin(["#c8201a", "#3a2a1a", "#ffd21a", "#2a7ad8"][r]), roughness: 0.4, side: T3.DoubleSide })); s.position.set(-1.25 + r * 0.16, 2.12 - i * 0.135, 0.95); WR.add(s); }
    const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#1a5aa8"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#fff"; x.font = "900 64px Arial Black, Impact"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("WARUNG KOPI", 256, 66);
    const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; const pl = new T3.Mesh(new T3.PlaneGeometry(1.8, 0.45), new T3.MeshStandardMaterial({ map: tx, roughness: 0.6 })); pl.position.set(0, 2.62, 1.3); pl.rotation.x = -0.05; WR.add(pl);
    kotak(WR, 1.8, 0.06, 0.3, kayu, 0.0, 0.38, 1.25); for (const xx of [-0.8, 0.8]) kotak(WR, 0.06, 0.38, 0.26, kayu, xx, 0.19, 1.25); }
  const BANGKU = v3(WX, 0, WZ + 1.25);

  // ---------------- properti & tokoh ----------------
  const add = (o) => (scene.add(o), o), motor = add(PR.motorRongsok()); motor.add(PR.jokPapan({ panjang: 1.62 }));
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), maling = tk("maling"), darto = tk("pak_darto"), ibu = tk("warga_ibu_ungu"), a1 = tk("anak_sd1"), a2 = tk("anak_sd2"), mbah = tk("mbah_sumi"), W1 = tk("warga_peci"), W2 = tk("warga_ibu_biru"), W3 = tk("warga_topi"), W4 = tk("warga_pemuda"), W5 = tk("warga_ibu_coklat");
  const TOKOH = [joni, maling, darto, ibu, a1, a2, mbah, W1, W2, W3, W4, W5];
  const helm = add(PR.helm({ r: maling.U.kepalaR * 1.12, teks: "OJEK GRATIS", sub: "– JONI –" })), gelas = add(PR.gelasKopi()), kb = Hewan.kambing(); scene.add(kb.root);
  const PROP = [motor, helm, gelas, kb.root], KR = EfekCerita.keringat(scene), AS = EfekCerita.asapKepala(scene), ASAP = PR.asap(scene, { n: 16 }), tmp = new T3.Object3D();
  const RIDER = [[maling, -0.02, "stang", null], [ibu, -0.54, "pinggang", maling], [a1, -0.93, "pangku", ibu], [a2, -1.37, "pangku", a1], [mbah, -1.8, "pinggang", a2]], yJok = (x) => (x < -0.64 ? 0.82 : 0.84);
  const kepala = (k) => k.posisi("kepala"), wajah = (k) => kepala(k).add(v3(0, 0.2 * (k.D.skala || 1), 0)), CAM = () => camera.position.clone();
  const diam = (k, t, x, z, arah, e, lihat) => { k.root.visible = true; Gerak.diam(k, t + x * 1.7, { asal: [x, z], arah }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };

  // ---------------- dialog ----------------
  const KODE = new Map([[darto, 2], [W1, 3]]), BARIS = [[6.33, 12.67, "Hahaha! Motornya dicuri, malingnya dikasih helm. Sekalian bensinnya, Jon!", 2], [47.06, 48.51, "Lho... ini bukan Joni.", 3]];
  const ls = Lipsinkron.buat({ baris: BARIS.map(([t0, t1, teks, siapa]) => ({ t0, t1, teks, siapa })), amplop: window.AMPLOP_HELM || null }), bicara = (k, t) => { const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; };

  // ---------------- pembantu gerak (sama dengan lab) ----------------
  function motorDi(x, t, o) { o = o || {}; motor.visible = true; const g = GM.gundukan(x, o.xh == null ? 99 : o.xh), n = o.n || 1; motor.position.set(x, g.y - 0.006 * n, o.z == null ? ZL : o.z); motor.rotation.set(0, 0, g.angguk + (o.angguk || 0)); motor.scale.set(1, (o.gepeng || 1) - 0.008 * n, 1); motor.userData.hidup(t, o.mesin == null ? 0.55 : o.mesin); motor.userData.putarRoda(x); return g; }
  function tunggang(n, opt) { for (let i = 0; i < n; i++) { const [k, x, tg, dp] = RIDER[i], e = (opt && opt[i]) || {}; if (e.lewat) continue; k.root.visible = true; GM.duduk(k, motor, Object.assign({ x, y: yJok(x), tangan: tg, depan: dp }, e)); } }
  function kambingDiPapan(t, mode, u) { kb.root.visible = true; motor.updateMatrixWorld(true); kb.root.position.copy(motor.localToWorld(v3(-2.17, 0.82, 0))); kb.root.quaternion.copy(motor.quaternion); kb.update(t, { mode, u }); }
  function lambai(k, t, w, s) {
    if (w <= 0.02) return; s = s || "R"; const sx = s === "R" ? -1 : 1, U = k.U, y = U.pinggul + U.bahuY; k.root.updateMatrixWorld(true);
    const a = v3(sx * 0.2, U.pinggul - 0.02, 0.05), b = v3(sx * (0.3 + 0.1 * Math.sin(t * 10)), y + 0.34, 0.12);
    k.ik(s === "R" ? "tanganR" : "tanganL", k.root.localToWorld(a.lerp(b, ss(w))), k.root.localToWorld(v3(sx * 0.7, y - 0.25, -0.1))); k.tangan(s, "santai", "buka", 1);
  }
  function penumpang(k, t, u, i, o) {   // menunggu -> melambai -> melompat naik ke kursi RIDER[i]
    const tH = o.tH, dur = o.dur || 0.5, w = (u - tH) / dur;
    if (w < 0) { k.root.visible = true; Gerak.diam(k, t + i, { asal: o.di, arah: o.arah || 0 }); lambai(k, t + i * 0.3, ss((u - (o.tL || 0)) / 0.3), "R"); k.lihat(kepala(maling)); k.setEkspresiLangsung("senang"); return; }
    const [, x, tg, dp] = RIDER[i]; k.root.visible = true;
    GM.duduk(k, motor, Object.assign({ x, y: yJok(x), tangan: tg, depan: dp, hop: w < 1 ? { w, dari: v3(o.di[0], 0, o.di[1]), rotY: o.arah || 0, tinggi: o.tinggi } : null }, o.ekstra || {}));
    const lw = u - tH - dur; if (lw > 0) G.gepeng(k, 1 - 0.1 * Math.exp(-lw * 10) * Math.cos(lw * 22)); k.setEkspresiLangsung(w < 1 ? "kaget" : "senang");
  }
  const PELAN = [[0, 2.4], [0.6, 2.4], [1.2, 0.45], [2.3, 0.45], [3.0, 1.5], [4, 1.8]], MOGOK = [[0, 1.3], [0.6, 1.3], [0.8, 0.5], [1.0, 1.2], [1.2, 0.4], [1.4, 1.0], [1.6, 0.3], [1.75, 0.8], [1.95, 0.05], [2.0, 0], [9, 0]];
  // satu polisi tidur: motor mendekat & melambat di xh; n0 penumpang sudah duduk; naik = [[idx, {di, tH, ...}]]
  function polisi(t, u, xh, n0, naik, kr) {
    const mx = xh - 3 + GM.jarak(u, PELAN), nN = naik.filter(([, o]) => u > o.tH + (o.dur || 0.5)).length; motorDi(mx, t, { xh, n: n0 + nN });
    tunggang(n0, [{ condong: 0.18, toleh: u > 1.2 && u < 2.4 ? -0.35 : 0 }]); maling.setEkspresiLangsung(u > 2.1 ? "sedih" : "curiga");
    naik.forEach(([i, o]) => penumpang(RIDER[i][0], t, u, i, Object.assign({}, o, { di: [xh + o.di[0], o.di[1]] }))); KR.update(t, maling, kr + (u > 2.2 ? 0.15 : 0)); return mx;
  }
  function kambingNaik(t, u, xh) { const w = (u - 2.05) / 0.55, dari = v3(xh - 2.6, 0, ZT + 0.5); if (w < 0) { kb.root.visible = true; kb.root.position.copy(dari); kb.root.rotation.set(0, 0.6, 0); kb.update(t, { mode: "diam" }); } else if (w < 1) { motor.updateMatrixWorld(true); const ke = motor.localToWorld(v3(-2.17, 0.82, 0)); kb.root.visible = true; kb.root.position.lerpVectors(dari, ke, ss(w)); kb.root.position.y += 0.45 * Math.sin(P * w); kb.root.rotation.set(0, 0.6 * (1 - w), 0); kb.update(t, { mode: "lompat", u: w }); } else kambingDiPapan(t, u > 2.8 && u < 3.5 ? "mbek" : "diam"); }
  // konvoi penuh (5 orang + kambing) di x; o.opsi per penumpang
  function konvoi(t, x, o) { o = o || {}; motorDi(x, t, Object.assign({ n: 6 }, o.motor || {})); tunggang(5, o.opsi); kambingDiPapan(t, o.kambing || "diam"); [ibu, a1, a2, mbah].forEach((k) => { k.setEkspresiLangsung(o.ePenumpang || "senang"); }); }
  const helmDiKepala = (k) => { k.topi(false); PR.tempelHelm(helm, k); helm.visible = true; };

  // ---------------- kamera ----------------
  const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
  const ikut = (fn) => (s, u) => fn(s, u);   // kamera yang dihitung dari posisi tokoh/motor (dipanggil SETELAH aksi)
  const keKepala = (k, o0, o1, mm, oL, gg) => (s, u) => { const h = kepala(k); return { p: h.clone().add(v3(...o0).lerp(v3(...o1), ss(u))), l: h.clone().add(v3(...(oL || [0, 0.1, 0]))), mm, gg: gg == null ? 0.2 : gg }; };

  // ---------------- daftar shot ----------------
  const SHOT = [
    { t: 0, n: "1 HOOK motor melesat", w: "pagi", m: "cerah", teks: [[0, 3.0, "MALINGNYA<br>DIKASIH HELM?!"]], a(s, t) { const mx = -15 + GM.jarak(s + 0.35, [[0, 1.2], [1.0, 4.5], [2, 6]]); motorDi(mx, t, { mesin: 1 }); tunggang(1, [{ condong: 0.3 }]); maling.setEkspresiLangsung("licik"); maling.lihat(CAM()); },
      c: cam([-11.2, 0.22, 1.35], [-11.0, 0.24, 1.3], [-13.6, 0.65, 0.35], [-11.5, 0.75, 0.2], 22, 24, 0.5) },
    { t: 1.7, n: "2 Joni lari membawa helm", w: "pagi", m: "cerah", a(s, t) {
        joni.root.visible = true; Gerak.jalan(joni, s + 0.3, { asal: [-14.2, 1.05], arah: P / 2, gaya: "lari" }); joni.setEkspresiLangsung("senang"); joni.root.updateMatrixWorld(true);
        const hp = joni.root.localToWorld(v3(0, joni.U.pinggul + joni.U.bahuY + 0.05, 0.38)); helm.visible = true; helm.position.copy(hp); helm.quaternion.identity(); helm.scale.setScalar(1); const r = helm.userData.r;
        for (const [q, dx] of [["L", -1], ["R", 1]]) { joni.ik("tangan" + q, hp.clone().add(v3(0, -0.08, dx * r * 0.85)), joni.root.localToWorld(v3(dx === -1 ? 0.7 : -0.7, joni.U.pinggul + 0.4, -0.2))); joni.tangan(q, "santai", "buka", 1); } joni.lihat(v3(-8, 1.2, 0.35)); },
      c: ikut((s, u) => { const j = joni.posisi("pinggul"); return { p: v3(j.x + 0.9, 0.95, 3.4), l: v3(j.x + 0.25, 1.15, 0.9), mm: 30, gg: 0.35 }; }) },
    { t: 3.3, n: "3 Joni memakaikan helm (plok)", w: "pagi", m: "cerah", punch: 0.15, a(s, t) {
        const u = s, mx = -11.4 + GM.jarak(u, [[0, 2.15], [2.6, 2.15], [3.2, 3.6], [4, 4.2]]); motorDi(mx, t);
        const jt = u - 1.95; if (jt > 0) G.gepeng(maling, 1 - 0.12 * Math.exp(-jt * 9) * Math.cos(jt * 20));
        tunggang(1, [{ toleh: u > 0.7 && u < 2.4 ? -0.75 : 0, condong: 0.2 }]); maling.setEkspresiLangsung(jt > 0 && jt < 0.9 ? "kaget" : "licik");
        joni.root.visible = true; Gerak.jalanBerhenti(joni, u, { tBerhenti: 2.55, gaya: "lari", asal: [-11.55, ZL + 0.62], arah: P / 2 }); joni.setEkspresiLangsung("senang"); joni.lihat(kepala(maling)); maling.lihat(u > 0.7 && u < 2.4 ? kepala(joni) : null);
        PR.tempelHelm(tmp, maling); helm.visible = true; joni.root.updateMatrixWorld(true);
        const bawa = joni.root.localToWorld(v3(0.2, joni.U.pinggul + joni.U.bahuY + 0.15, 0.32)), atas = tmp.position.clone().add(v3(0, 0.38, 0));
        const pp = u < 0.9 ? bawa : u < 1.7 ? bawa.lerp(atas, ss((u - 0.9) / 0.8)) : atas.lerp(tmp.position, Math.min(1, ((u - 1.7) / 0.25) ** 2));
        helm.position.copy(pp); helm.quaternion.copy(tmp.quaternion); helm.scale.copy(tmp.scale);
        if (u < 2.05) { const r = helm.userData.r; for (const [q, dx] of [["L", -1], ["R", 1]]) { joni.ik("tangan" + q, pp.clone().add(v3(dx * r * 0.75, -0.02, r * 0.55)), joni.root.localToWorld(v3(dx === -1 ? 0.6 : -0.6, joni.U.pinggul, -0.2))); joni.tangan(q, "santai", "buka", 1); } } },
      c: ikut((s, u) => { const mk = kepala(maling); return { p: v3(mk.x + 2.2 - 0.35 * ss(u), 1.3, 2.3 - 0.4 * ss(u)), l: v3(mk.x - 0.1, 1.1, 0.5), mm: 30, gg: 0.3 }; }) },
    { t: 6.25, n: "4 Darto ngakak di warung", w: "pagi", m: "jemawa", punch: 0.25, a(s, t) { darto.root.visible = true; G.terbungkuk(darto, t, s + 0.05, { asal: [WX + 0.2, -1.2], arah: 0.2 }); bicara(darto, t); },
      c: cam([WX + 0.75, 1.0, 1.15], [WX + 0.6, 0.98, 0.85], [WX + 0.2, 0.85, -1.55], [WX + 0.2, 0.9, -1.55], 30) },
    { t: 7.95, n: "5a Darto menunjuk mengejek", w: "pagi", m: "jemawa", a(s, t) { darto.root.visible = true; G.tunjuk(darto, t, s - 0.25, { asal: [WX + 0.2, -1.2], arah: 0.55, s: "L" }); darto.setEkspresiLangsung("licik"); darto.lihat(CAM()); bicara(darto, t); },
      c: keKepala(darto, [0.55, -0.05, 1.45], [0.45, -0.03, 1.1], 33, [0, 0.05, 0]) },
    { t: 10.9, n: "5b Darto + Joni jempol di latar", w: "pagi", m: "jemawa", a(s, t) { diam(darto, t, WX + 0.2, -1.2, 0.35, "senang", CAM()); G.terbungkuk(darto, t, 1.2 + s * 0.3, { asal: [WX + 0.2, -1.2], arah: 0.35 }); bicara(darto, t);
        diam(joni, t, WX - 1.45, -1.15, 0.5, "senang", wajah(darto)); const y = joni.U.pinggul + joni.U.bahuY; joni.root.updateMatrixWorld(true); joni.ik("tanganR", joni.root.localToWorld(v3(-0.2, y + 0.12, 0.3)), joni.root.localToWorld(v3(-0.6, y - 0.2, 0))); joni.tangan("R", "jempol"); },
      c: cam([WX + 1.15, 1.25, 1.3], [WX + 1.05, 1.22, 1.1], [WX - 0.3, 1.0, -0.9], [WX - 0.35, 1.0, -0.9], 28) },
    { t: 12.75, n: "6 maling kabur (high-angle dari depan)", w: "pagi", m: "cerah", a(s, t) { const mx = -6 + 2.6 * s; motorDi(mx, t); tunggang(1, [{ condong: 0.22 }]); helmDiKepala(maling); maling.setEkspresiLangsung("licik"); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 5.2, 4.3, 3.2), l: v3(x + 0.4, 0.7, ZL), mm: 26, gg: 0.25 }; }) },
    { t: 15.05, n: "7a POV maling: warga melambai", w: "pagi", m: "cerah", a(s, t) { const mx = -8.6 + 2.1 * s; motorDi(mx, t); tunggang(1, [{ condong: 0.2 }]); helmDiKepala(maling);
        [[W1, -4.6, ZT, 0.4], [W2, -3.4, ZT - 0.1, 0.5], [W3, -2.2, ZT, 0.5], [W4, -3.9, 1.5, P - 0.5], [W5, -2.7, 1.45, P - 0.5]].forEach(([k, x, z, a], j) => { diam(k, t + j, x, z, a, null, kepala(maling)); const dk = 1 - Math.min(1, Math.abs(mx + 1.5 - x) / 3); lambai(k, t + j, ss(dk * 1.8 + 0.2), "R"); k.setEkspresiLangsung("senang"); }); },
      c: ikut((s, u) => { const h = kepala(maling).add(v3(0.45, 0.1, 0)); return { p: h, l: h.clone().add(v3(3, -0.4, -0.45 + 0.35 * Math.sin(s * 1.6))), mm: 20, gg: 0.5 }; }) },
    { t: 17.2, n: "7b CU maling bingung", w: "pagi", m: "cerah", a(s, t) { const mx = -4.1 + 1.4 * s; motorDi(mx, t); tunggang(1, [{ condong: 0.15, toleh: 0.45 * Math.sin(s * 3) }]); helmDiKepala(maling); maling.setEkspresiLangsung("curiga"); maling.lihat(v3(mx + 1, 1.2, ZT)); KR.update(t, maling, 0.12); },
      c: keKepala(maling, [1.15, -0.05, 0.75], [0.95, -0.03, 0.62], 32, [0, 0.08, 0]) },
    { t: 18.4, n: "8 insert roda: polisi tidur 1", w: "pagi", m: "cerah", a(s, t) { polisi(t, s, -3, 1, [], 0.12); helmDiKepala(maling); },
      c: cam([-2.35, 0.22, 1.45], [-2.45, 0.24, 1.3], [-3.1, 0.3, ZL], [-3.15, 0.35, ZL], 30, 32, 0.3) },
    { t: 20.15, n: "9 ibu naik", w: "pagi", m: "cerah", a(s, t) { polisi(t, s + 0.85, -3, 1, [[1, { di: [-0.88, ZT], tH: 1.5, tL: 0.4 }]], 0.15); helmDiKepala(maling); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 0.6, 1.35, 4.0), l: v3(x - 0.5, 0.85, ZL - 0.3), mm: 25, gg: 0.25 }; }) },
    { t: 23.05, n: "10 insert roda: polisi tidur 2 (sudut depan)", w: "pagi", m: "cerah", a(s, t) { polisi(t, s + 0.3, 3, 2, [], 0.35); helmDiKepala(maling); },
      c: cam([3.95, 0.3, 1.0], [3.85, 0.3, 0.92], [3.0, 0.35, ZL], [2.9, 0.4, ZL], 28, 30, 0.3) },
    { t: 24.45, n: "11 dua anak naik", w: "pagi", m: "cerah", a(s, t) { polisi(t, s + 0.95, 3, 2, [[2, { di: [-1.28, ZT + 0.03], tH: 1.45, tL: 0.3 }], [3, { di: [-1.67, ZT - 0.07], tH: 1.62, tL: 0.4 }]], 0.4); helmDiKepala(maling); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 1.6, 1.6, 3.5), l: v3(x - 0.95, 0.8, ZL - 0.2), mm: 24, gg: 0.25 }; }) },
    { t: 26.2, n: "12 Ketiga... Mbah menunggu", w: "pagi", m: "cerah", a(s, t) { polisi(t, s, 9, 4, [[4, { di: [-2.1, ZT - 0.03], tH: 1.5, tL: 0.25, dur: 0.6, tinggi: 0.25 }]], 0.6); kambingNaik(t, s, 9); helmDiKepala(maling); mbah.lihat(CAM()); },
      c: ikut((s, u) => { const h = kepala(mbah); return { p: h.clone().add(v3(0.9, -0.05, 0.95 - 0.25 * ss(u))), l: h.clone().add(v3(0, -0.15, 0)), mm: 30, gg: 0.2 }; }) },
    { t: 27.45, n: "13 Mbah melompat lincah", w: "pagi", m: "cerah", a(s, t) { polisi(t, s + 1.25, 9, 4, [[4, { di: [-2.1, ZT - 0.03], tH: 1.5, tL: 0.25, dur: 0.6, tinggi: 0.25 }]], 0.6); kambingNaik(t, s + 1.25, 9); helmDiKepala(maling); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x - 0.2, 1.25, 3.7), l: v3(x - 1.4, 0.85, ZL - 0.4), mm: 25, gg: 0.25 }; }) },
    { t: 28.55, n: "14 CU kambing mbek", w: "pagi", m: "cerah", punch: 0.3, a(s, t) { polisi(t, s + 2.35, 9, 4, [[4, { di: [-2.1, ZT - 0.03], tH: 1.5, dur: 0.6 }]], 0.75); kambingNaik(t, s + 2.35, 9); helmDiKepala(maling); },
      c: ikut((s, u) => { const k = kb.root.position; return { p: v3(k.x + 0.25, k.y + 0.6, k.z + 1.35), l: v3(k.x, k.y + 0.55, k.z), mm: 32, gg: 0.25 }; }) },
    { t: 29.6, n: "15 maling mau marah", w: "pagi", m: "tegang", a(s, t) { marah(t, s); },
      c: ikut((s, u) => { const h = kepala(maling); return { p: h.clone().add(v3(1.2, 0.15, 0.85)), l: h.clone().add(v3(-0.05, 0.02, 0)), mm: 32, gg: 0.25 }; }) },
    { t: 30.7, n: "16 sekampung melihat -> senyum terpaksa", w: "pagi", m: "tegang", a(s, t) { marah(t, s + 1.1); },
      c: ikut((s, u) => { const h = kepala(maling), w = v3(motor.position.x + 0.9, 1.4, ZT - 0.1), k = ss((s - 0.55) / 0.45); return { p: h.clone().add(v3(1.25, 0.12, 0.95)), l: w.lerp(h.clone().add(v3(0, 0.02, 0)), k), mm: lerp(26, 33, k), gg: 0.3 }; }) },
    { t: 32.4, n: "17 REVEAL tulisan belakang helm", w: "pagi", m: "sorot", a(s, t) { konvoi(t, 12.0 + 0.45 * s, { opsi: [{ condong: 0.12 }, { condong: 0.05, pose: { perut: [0.05, 0, -0.5], kepala: [0, 0, -0.25] } }] }); helmDiKepala(maling); maling.setEkspresiLangsung("sedih"); KR.update(t, maling, 1); },
      c: ikut((s, u) => { const hp = kepala(maling).add(v3(0, 0.22, 0)), k = ss(s / 2.9), pu = ss((s - 3.0) / 0.5); return { p: v3(hp.x - lerp(1.7, 0.85, k) + 0.17 * pu, hp.y + lerp(2.4, 0.72, k) - 0.14 * pu, hp.z + 0.1), l: v3(hp.x, hp.y - 0.02, hp.z), mm: lerp(26, 28, k), gg: 0.15 }; }) },
    { t: 36.85, n: "18 kilas balik: Joni mengantar Mbah", w: "pagi", m: "kilas", a(s, t) { const mx = -6 + 1.6 * s; motorDi(mx, t); joni.root.visible = true; GM.duduk(joni, motor, { x: -0.02, tangan: "stang", condong: 0.12 }); helmDiKepala(joni); joni.setEkspresiLangsung("senang"); joni.lihat(v3(mx + 1.5, 1.2, ZT));
        mbah.root.visible = true; GM.duduk(mbah, motor, { x: -0.54, y: 0.84, tangan: "pinggang", depan: joni }); mbah.setEkspresiLangsung("senang");
        [[W2, -3.6, ZT], [W3, -2.4, ZT - 0.1]].forEach(([k, x, z], j) => { diam(k, t + j, x, z, 0, "senang", kepala(joni)); lambai(k, t + j, 1, "R"); }); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 1.9, 1.25, 3.3), l: v3(x - 0.2, 1.0, ZL - 0.3), mm: 27, gg: 0.25 }; }) },
    { t: 39.45, n: "19a kilas: warga lihat helm kuning", w: "pagi", m: "kilas", a(s, t) { const mx = -4.2 + 1.4 * s; motorDi(mx, t); joni.root.visible = true; GM.duduk(joni, motor, { x: -0.02, tangan: "stang" }); helmDiKepala(joni); joni.setEkspresiLangsung("senang");
        diam(W5, t, -1.6, ZT, -0.5, s < 0.6 ? "kalem" : "senang", kepala(joni)); G.toleh(W5, s - 0.3, kepala(joni), {}); lambai(W5, t, ss((s - 0.8) / 0.3), "R"); },
      c: keKepala(W5, [-0.25, -0.05, 1.2], [-0.2, -0.04, 0.95], 32, [0, 0.05, 0]) },
    { t: 41.25, n: "19b kilas: langsung naik", w: "pagi", m: "kilas", a(s, t) { const u = s + 1.0, mx = -3.6 + GM.jarak(u, [[0, 1.2], [1.2, 0.5], [2.2, 0.5], [3, 1.4]]); motorDi(mx, t, { n: 2 }); joni.root.visible = true; GM.duduk(joni, motor, { x: -0.02, tangan: "stang" }); helmDiKepala(joni); joni.setEkspresiLangsung("senang"); joni.lihat(kepala(W5));
        const w = (u - 1.35) / 0.5; W5.root.visible = true; if (w < 0) { Gerak.diam(W5, t, { asal: [-2.2, ZT], arah: 0 }); W5.setEkspresiLangsung("senang"); } else { GM.duduk(W5, motor, { x: -0.54, y: 0.84, tangan: "pinggang", depan: joni, hop: w < 1 ? { w, dari: v3(-2.2, 0, ZT), rotY: 0 } : null }); W5.setEkspresiLangsung(w < 1 ? "kaget" : "senang"); } },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 0.8, 1.3, 3.4), l: v3(x - 0.4, 0.9, ZL - 0.4), mm: 26, gg: 0.25 }; }) },
    { t: 43.25, n: "20 insert ban gepeng tersendat", w: "pagi", m: "cerah", a(s, t) { konvoi(t, 12.3 + GM.jarak(s, MOGOK), { motor: { mesin: 0.9, gepeng: 0.97 } }); helmDiKepala(maling); maling.setEkspresiLangsung("kaget"); KR.update(t, maling, 1); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x + 1.15, 0.28, 1.3), l: v3(x + 0.55, 0.3, ZL), mm: 30, gg: 0.3 }; }) },
    { t: 44.95, n: "21 mogok di depan pos ronda", w: "pagi", m: "cerah", a(s, t) { mogok(t, s + 1.7); },
      c: ikut((s, u) => { const x = motor.position.x; return { p: v3(x - 0.55, 1.2, 3.5), l: v3(x - 0.75, 0.9, -0.2), mm: 24, gg: 0.25 }; }) },
    { t: 47.0, n: "22 helm diangkat: bukan Joni", w: "pagi", m: "cerah", a(s, t) { angkatHelm(t, s + 0.2, 1); bicara(W1, t); },
      c: cam([PX - 0.15, 1.45, 2.3], [PX - 0.2, 1.42, 2.05], [PX - 0.95, 1.18, ZL], [PX - 0.95, 1.2, ZL], 30) },
    { t: 48.6, n: "23 dikasih pilihan (high-angle)", w: "pagi", m: "redup", a(s, t) { angkatHelm(t, 9, 1); maling.setEkspresiLangsung("sedih"); maling.lihat(v3(PX - 1, 3, 1)); [W1, W2, W3, W4].forEach((k) => k.setEkspresiLangsung("curiga")); },
      c: cam([PX - 0.6, 4.2, 1.9], [PX - 0.7, 3.8, 1.6], [PX - 0.95, 0.9, ZL - 0.1], [PX - 0.95, 0.9, ZL - 0.1], 26) },
    { t: 51.15, n: "24 helm dipakaikan lagi: narik ojek", w: "pagi", m: "cerah", a(s, t) { angkatHelm(t, 9, 1 - ss((s - 0.15) / 0.7)); maling.setEkspresiLangsung(s > 0.9 ? "sedih" : "kaget"); [W1, W2, W3, W4].forEach((k) => k.setEkspresiLangsung("senang")); },
      c: keKepala(maling, [0.95, 0.0, 0.85], [0.8, 0.02, 0.72], 32, [0, 0.12, 0]) },
    { t: 53.5, n: "25 Joni ngopi santai (low ringan)", w: "pagi", m: "hangat", a(s, t) { warungAkhir(t, s, { sruput: [0.6, 1.8] }); },
      c: cam([WX + 1.0, 0.72, 0.15], [WX + 0.8, 0.75, -0.15], [WX - 0.15, 1.0, BANGKU.z], [WX - 0.15, 1.02, BANGKU.z], 28, 31) },
    { t: 56.45, n: "26 Darto bengong berasap", w: "pagi", m: "hangat", punch: 0.2, a(s, t) { warungAkhir(t, 2 + s, {}); G.kacamata(darto, G.pegas(s - 0.15, 12, 7)); darto.lihat(CAM()); },
      c: keKepala(darto, [0.1, -0.05, 1.25], [0.08, -0.04, 1.1], 33, [0, 0.08, 0]) },
    { t: 57.85, n: "27 dapat sopir + motor melesat (LOOP)", w: "pagi", m: "hangat", a(s, t) { warungAkhir(t, 4 + s, { angkat: [0.2, 1.3] }); G.kacamata(darto, 1); const mx = -15.6 + 5.2 * s; konvoi(t, mx, { motor: { mesin: 0.6 } }); helmDiKepala(maling); maling.setEkspresiLangsung("sedih"); lambai(maling, t, 0.5, "L"); },
      c: cam([WX + 0.25, 1.0, 2.25], [WX + 0.2, 0.98, 2.05], [WX - 0.05, 0.92, BANGKU.z], [WX - 0.05, 0.92, BANGKU.z], 27) }
  ];
  const DUR = 59.55; SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });

  function marah(t, u) {   // lab kartu 7: u 0..2.7
    const mx = 10.6 + 0.7 * u; konvoi(t, mx, { opsi: [{ condong: 0.08, toleh: u < 0.9 ? -1.1 * ss((u - 0.2) / 0.3) : u < 1.8 ? -0.45 : 0, putar: u < 0.9 ? -0.25 : 0, lepasR: true }] }); helmDiKepala(maling);
    const angkat = ss((u - 0.25) / 0.35) * (1 - ss((u - 1.9) / 0.4)), y = maling.U.pinggul + maling.U.bahuY; maling.root.updateMatrixWorld(true); motor.updateMatrixWorld(true);
    const st = motor.localToWorld(v3(0.31, 1.0, 0.29)), ki = maling.root.localToWorld(v3(-0.2, y + 0.42, 0.05)); maling.ik("tanganR", st.lerp(ki, angkat), maling.root.localToWorld(v3(-0.7, y - 0.1, -0.2))); maling.tangan("R", "santai", angkat > 0.3 ? "kepal" : "genggam", 1);
    maling.setEkspresiLangsung(u < 0.9 ? "marah" : u < 1.8 ? "kaget" : "senang"); maling.st.mulutTambah = u > 2.1 ? 0.15 : 0; [ibu, a1, a2, mbah].forEach((k) => k.lihat(kepala(maling)));
    [[W1, mx + 0.6, ZT - 0.1, 0], [W2, mx + 1.3, ZT, -0.2], [W4, mx + 1.0, 1.75, P]].forEach(([k, x, z, a], j) => diam(k, t + j, x, z, a, "curiga", kepala(maling))); KR.update(t, maling, u < 1.8 ? 0.7 : 1);
  }
  function mogok(t, u) {   // lab kartu 9: berhenti di u = 2.0
    const mx = 12.3 + GM.jarak(u, MOGOK), us = u - 2.0, dorong = (j) => { const v = us - j * 0.07; return v > 0 ? 0.55 * Math.exp(-v * 4.5) * Math.sin(v * 11) : 0.04 * Math.sin(u * 20); };
    konvoi(t, mx, { motor: { mesin: us < 0 ? 0.9 : 0, gepeng: us > 0 ? 0.96 : 0.97, angguk: us > 0 ? -0.07 * Math.exp(-us * 5) * Math.sin(us * 14) : 0 }, opsi: [0, 1, 2, 3, 4].map((j) => ({ condong: 0.12 + dorong(j) })), kambing: us > 0.2 && us < 1.4 ? "mbek" : "diam", ePenumpang: us > 0 ? "kaget" : "senang" });
    if (us > 0) kb.root.position.y += Math.max(0, Math.sin(P * cl(us / 0.4, 0, 1))) * 0.18; helmDiKepala(maling); maling.setEkspresiLangsung(us > 0 ? "sakit" : "kaget");
    motor.updateMatrixWorld(true); ASAP.update(t, motor.localToWorld(v3(-0.85, 0.345, 0.17)), us > 0 ? Math.exp(-us * 1.5) : 0.35); KR.update(t, maling, 1);
    [[W1, PX - 0.6, -2.1, 0.3], [W3, PX + 0.4, -2.2, -0.2], [W4, PX + 1.0, -1.9, -0.5]].forEach(([k, x, z, a], j) => diam(k, t + j, x, z, a, us > 0 ? "kaget" : "kalem", kepala(maling)));
  }
  const MX_STOP = 12.3 + GM.jarak(9, MOGOK);
  function angkatHelm(t, u, naik) {   // lab kartu 10. naik 0..1 (dipaksa) bila u besar
    konvoi(t, MX_STOP, { motor: { mesin: 0, gepeng: 0.96 }, opsi: [{ condong: 0.05 }] }); W1.root.visible = true; Gerak.diam(W1, t, { asal: [MX_STOP + 0.42, ZL - 0.58], arah: -0.35 });
    PR.tempelHelm(tmp, maling); helm.visible = true; const ang = u > 5 ? naik : ss((u - 0.5) / 0.7) * naik;
    helm.position.copy(tmp.position).add(v3(0.05 * ang, 0.42 * ang, -0.25 * ang)); helm.quaternion.copy(tmp.quaternion); helm.scale.copy(tmp.scale);
    const w = u > 5 ? (ang > 0.02 ? 1 : 0) : ss((u - 0.25) / 0.25); if (w > 0) { const r = helm.userData.r; W1.root.updateMatrixWorld(true); for (const [q, dx] of [["L", 1], ["R", -1]]) { const ist = W1.root.localToWorld(v3(dx * 0.2, W1.U.pinggul, 0.05)); W1.ik("tangan" + q, ist.lerp(helm.position.clone().add(v3(dx * r * 0.85, -0.05, 0)), w), W1.root.localToWorld(v3(dx * 0.7, W1.U.pinggul, -0.2))); W1.tangan(q, "santai", "buka", 1); } }
    W1.setEkspresiLangsung(u > 1.3 ? EK.NGERI : "curiga"); W1.lihat(kepala(maling));
    [[W2, MX_STOP - 0.75, ZL + 0.85, 2.6], [W3, MX_STOP + 1.3, ZL - 1.0, -0.3], [W4, MX_STOP - 1.5, ZL - 1.1, 0.4]].forEach(([k, x, z, a], j) => { k.root.visible = true; GerakX.gestur(k, t + j, "melongo", u > 5 ? 1 : ss((u - 1.3 - j * 0.12) / 0.3), { asal: [x, z], arah: a, u }); k.setEkspresiLangsung(u > 1.3 ? "kaget" : "kalem"); k.lihat(kepala(maling)); });
    maling.setEkspresiLangsung(u > 1.2 ? "senang" : "kaget"); maling.st.mulutTambah = u > 1.2 ? 0.12 : 0; maling.lihat(CAM()); [ibu, a1, a2, mbah].forEach((k) => { k.setEkspresiLangsung(u > 1.3 ? "kaget" : "kalem"); k.lihat(kepala(maling)); }); KR.update(t, maling, 1);
  }
  function warungAkhir(t, u, o) {   // Joni duduk di bangku warung menyeruput kopi; Darto berdiri bengong berasap
    joni.root.visible = true; Gerak.duduk(joni, t, { kursi: [BANGKU.x - 0.3, BANGKU.z - 0.05], arah: 0, dudukY: 0.45, tDuduk: -5 }); joni.root.updateMatrixWorld(true);
    const sr = o.sruput ? ss((u - o.sruput[0]) / 0.3) * (1 - ss((u - o.sruput[1]) / 0.3)) : 0, sal = o.angkat ? ss((u - o.angkat[0]) / 0.3) * (1 - ss((u - o.angkat[1]) / 0.3)) : 0, y = joni.U.pinggul + joni.U.bahuY;
    const pangku = joni.posisi("pinggul").add(v3(-0.05, 0.12, 0.28)), mulut = joni.posisi("kepala").add(v3(-0.02, 0.02, 0.24)), angkat = joni.root.localToWorld(v3(-0.32, y + 0.25, 0.25));
    joni.ik("tanganR", pangku.clone().lerp(mulut, sr).lerp(angkat, sal), joni.root.localToWorld(v3(-0.6, joni.U.pinggul, -0.2))); joni.tangan("R", "santai", "genggam", 1);
    gelas.visible = true; gelas.position.copy(joni.posisi("tanganR")).add(v3(0, -0.07, 0.02)); gelas.rotation.set(0, 0, -0.5 * sr);
    joni.setEkspresiLangsung(sr > 0.5 ? EK.KUNYAH : "senang"); joni.lihat(sal > 0.2 ? v3(BANGKU.x + 1, 1.2, ZL) : CAM());
    darto.root.visible = true; GerakX.gestur(darto, t, "melongo", ss((u - 0.3) / 0.4), { asal: [BANGKU.x + 1.0, BANGKU.z + 0.45], arah: -0.45, u }); darto.setEkspresiLangsung(EK.BEKU); darto.lihat(v3(BANGKU.x - 3, 1.1, ZL)); AS.update(t, darto, ss((u - 1.6) / 0.6));
  }

  const JUDUL = []; SHOT.forEach((sh) => (sh.teks || []).forEach(([a, b, h]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h])));
  const KUNING = new Set(["HELM", "DICURI", "MELAMBAI", "PERTAMA", "KEDUA", "KETIGA", "KAMBINGNYA", "MARAH", "MELIHAT", "OJEK", "GRATIS", "JONI", "MOGOK", "HAFAL", "POLISI", "SOPIR", "HAHAHA", "BENSINNYA"]);
  const GRADE = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, jemawa: { sat: 1.16, kon: 1.08, suhu: 0.05, exp: 1, vig: 0.26 }, tegang: { sat: 1.0, kon: 1.12, suhu: -0.02, exp: 0.95, vig: 0.34 }, sorot: { sat: 1.2, kon: 1.1, suhu: 0.06, exp: 1.05, vig: 0.4 }, kilas: { sat: 0.85, kon: 1.0, suhu: 0.22, exp: 1.05, vig: 0.45 }, redup: { sat: 0.95, kon: 1.06, suhu: -0.03, exp: 0.9, vig: 0.34 }, hangat: { sat: 1.14, kon: 1.04, suhu: 0.08, exp: 1.02, vig: 0.22 } };

  // ---------------- overlay ----------------
  const EFEK = EfekKomik.buat(camera, [{ t: 0.3, d: 0.8, jenis: "garis" }, { t: 35.42, d: 0.9, jenis: "garis", warna: EfekKomik.WARNA.kuning }, { t: 45.25, d: 0.75, jenis: "ledak", teks: "BREK!", geser: [0.05, -0.12], besar: 0.22, di: () => motor.position.clone().add(v3(0.4, 0.9, 0)) }]);
  const css = document.createElement("style"); css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
    .sub{bottom:30%;padding:0 15% 0 7%;font-size:min(8vw,4.5vh);letter-spacing:.02em}.sub.k{color:#ffd21a}.judul{top:9%;font-size:min(12.5vw,7.1vh);line-height:1.05;color:#ffd21a}
    .kilas{position:fixed;inset:0;pointer-events:none;z-index:18;box-shadow:inset 0 0 0 min(2.2vw,1.2vh) #f4e4c0, inset 0 0 8vh rgba(80,40,0,.45);opacity:0}`; document.head.appendChild(css);
  const el = (c) => { const d = document.createElement("div"); d.className = "ov " + c; document.body.appendChild(d); return d; }, sub = el("sub"), judul = el("judul"), kilas = document.createElement("div"); kilas.className = "kilas"; document.body.appendChild(kilas);
  const CAP = (window.KATA_HELM || []).map((k) => k.slice()); CAP.forEach((c, i) => { const n = CAP[i + 1]; c[2] = Math.min(c[1] + 0.85, n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4); });
  function overlay(t, sh) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]), c = CAP.find((x) => t >= x[1] && t < x[2]), ts = c ? c[0].replace(/["“”:!?]/g, "").replace(/[.,]+$/, "").replace(/^\.+/, "").replace(/\.+$/, "").toUpperCase() : "";
    if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; sub.classList.toggle("k", KUNING.has(ts)); }
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } judul.style.opacity = 1 - ss((t - (J[1] - 0.12)) / 0.12); judul.style.transform = `scale(${(1 + 0.14 * Math.exp(-t * 6)).toFixed(3)})`; } else judul.style.opacity = 0;
    kilas.style.opacity = sh.m === "kilas" ? 1 : 0;
  }

  // ---------------- update ----------------
  let wS = "", akhir = -1; const ENV = {}; function envL(w) { if (!ENV[w]) { W.set(w, v3(0, 0, 0)); ENV[w] = S.envDariLangit(W.sky); } return ENV[w]; }
  function update(t) {
    t = cl(t, 0, DUR - 0.001); let i = 0; SHOT.forEach((x, j) => { if (t >= x.t0) i = j; }); const sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1);
    for (const k of TOKOH) { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); G.gepeng(k, 1); k.lihat(null); Object.assign(k.st, { kedipManual: null, visem: null, mulutTambah: 0, mulutMaks: 1 }); k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); k.topi(true); }
    maling.topi(t < 5.25); G.kacamata(darto, 0); PROP.forEach((p) => (p.visible = false)); KR.sembunyi(); AS.sembunyi(); ASAP.sembunyi();
    sh.a(s, t); TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30)); gB.update && gB.update(t);
    if (helm.visible && helm.userData.ikut) PR.tempelHelm(helm, helm.userData.ikut);
    const c = sh.c(s, u), px = v3(Math.round(c.l.x / 3) * 3, 0, 0), wk = sh.w + px.x; if (wk !== wS) { wS = wk; scene.environment = envL(sh.w); W.set(sh.w, px); }
    if (sh.punch) c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * (1 - ss(s / 0.28))));
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l); ISI.position.copy(c.l).add(v3(0.8, 1.2, 3)); ISI.target.position.copy(c.l); ISI.target.updateMatrixWorld(); ISI.intensity = sh.m === "redup" ? 0.5 : 0.75; ISI.color.setRGB(1, 0.95, 0.88);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz); camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); W.ikutiKamera(camera);
    const Gd = GRADE[sh.m] || GRADE.cerah; R.toneMappingExposure = Gd.exp; S.P.potong = i !== akhir; akhir = i; S.set({ fokus: 2, bukaan: 0, dof: 0, mblur: 0, saturasi: Gd.sat, kontras: Gd.kon, suhu: Gd.suhu, vignette: Gd.vig }); S.render(t); EFEK.gambar(t); overlay(t, sh); const tm = document.getElementById("time"); if (tm) tm.textContent = t.toFixed(2) + " · " + sh.n;
  }
  const vo = document.getElementById("vo"), adaVO = vo && vo.getAttribute("src"); let main = false, tm = 0, t0 = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (adaVO) { if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); } t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; if (adaVO) vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = adaVO ? vo.currentTime : performance.now() / 1000 - t0; if (tm >= DUR) { main = false; btn.textContent = "▶ Putar"; tm = DUR - 0.01; } seek.value = tm; update(tm); } })();
  ["pagi"].forEach(envL); TOKOH.forEach((k) => (k.root.visible = true)); PROP.forEach((p) => (p.visible = true)); if (R.compile) R.compile(scene, camera); S.render(0);
  window.HelmMaling = { update, render: update, DUR, SHOT, camera, scene }; update(0.4);
})();
