// ==========================================================================
// KERANGKA-ADEGAN.JS — kerangka bersama adegan final 9:16 (pustaka bersama). Pasang SETELAH efek-komik.js, SEBELUM file adegan.
//   const K = Kerangka.buat();            -> { R, scene, camera, W, S, ISI, add, tk, TOKOH, kepala, CAM, RL, cam, ikut, keKepala, v3, ss, cl, lerp }
//   ... bangun set, tokoh (K.tk("nama") otomatis masuk K.TOKOH), properti, daftar SHOT ...
//   K.mulai({ nama: "JudulAnimasi", DUR, SHOT, BENDA, reset(t), GRADE, KUNING, KATA, PIL, EFEK, label, flash, env })
//   Gaya @jadi_gini_ya: LUNCUR: 0.55 (kamera meluncur antar-shot; sh.luncur angka/false, sh.luncurKeluar false), geserLuncur(pv, sh) -> V3 koreksi dunia,
//   SUB: { kata: 2, kapital: false } (subtitle dua kata huruf biasa, kuning bila ada kata di KUNING)
// SHOT: { t, n, w (preset langit), w2 + wk(s,u) (transisi langit ke preset lain, suasana3d.js), m (grade), m2 (transisi grade), hujan (0..1|fn), depan ("rumput"|"daun"|"pagar"|"kusen"|{jenis,sisi,kuat}; butuh suasana-waktu3d.js), a(s, t) aksi, c(s, u) kamera -> {p, l, mm, gg}, teks:[[a,b,html,kelas]], punch, isi,
//         hitam, hpf, foto, blur(s, u, c) -> {dof, fokus, bukaan, mblur} (blur ringan per shot, default 0), kabut:[dekat,jauh] (jarak kabut, juga di cfg untuk seluruh adegan; cfg.pusatZ = pusat bayangan ikut z), label:[a,b], labelTeks (html kartu label khusus shot ini), subjek: () => tokoh, bicara: () => tokoh, lebar: true (boleh tokoh kecil), sisip: true (insert benda, tanpa subjek wajah),
//         belah: { a(s, t), c(s, u), w, ubah: {properti shot lain utk panel atas} } -> PANEL TERBELAH atas/bawah: panel ATAS = belah.a/belah.c, panel BAWAH = a/c shot. Tiap panel = pita tengah setengah tinggi bingkai (bingkai kamera 2× tinggi panel) }
// Pemeriksa kamera: window[nama].cek(t) -> daftar masalah (dipakai cek-kamera.js).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, v3 = (x, y, z) => new V(x, y, z);
  const GRADE_DASAR = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, hangat: { sat: 1.1, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.22 }, redup: { sat: 0.95, kon: 1.06, suhu: 0, exp: 0.95, vig: 0.3 },
    dingin: { sat: 0.82, kon: 1.08, suhu: -0.06, exp: 0.92, vig: 0.36 }, tegang: { sat: 0.9, kon: 1.12, suhu: -0.03, exp: 0.95, vig: 0.38 }, sedih: { sat: 0.72, kon: 1.06, suhu: -0.05, exp: 0.9, vig: 0.42 },
    kilas: { sat: 0.85, kon: 1.0, suhu: 0.22, exp: 1.05, vig: 0.45 }, sorot: { sat: 1.2, kon: 1.1, suhu: 0.06, exp: 1.05, vig: 0.4 },
    senja: { sat: 1.14, kon: 1.06, suhu: 0.14, exp: 1.02, vig: 0.3 }, malam: { sat: 0.92, kon: 1.08, suhu: -0.07, exp: 0.98, vig: 0.4 }, hujan: { sat: 0.8, kon: 1.03, suhu: -0.05, exp: 0.98, vig: 0.34 } };

  function buat(o) {
    o = o || {};
    const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, 4));   // maks 4: render super-HD (rekam.js cfg.hd) R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
    const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
    const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
    const W = Suasana.buat(scene), S = Sinematik(R, scene, camera, Object.assign({ bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.1 }, o.sinematik || {}));
    const ISI = new T3.DirectionalLight(0xffffff, 0); scene.add(ISI, ISI.target);
    const TOKOH = [], add = (x, nama) => { if (nama) x.name = nama; scene.add(x); return x; }, tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); TOKOH.push(k); return k; };
    const kepala = (k) => k.posisi("kepala").add(v3(0, 0.2 * (k.D.skala || 1), 0)), CAM = () => camera.position.clone(), RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
    const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
    const ikut = (fn) => (s, u) => fn(s, u);
    const keKepala = (k, o0, o1, mm, oL, gg) => (s, u) => { const h = kepala(k); return { p: h.clone().add(v3(...o0).lerp(v3(...o1), ss(u))), l: h.clone().add(v3(...(oL || [0, 0, 0]))), mm, gg: gg == null ? 0.2 : gg }; };
    // KAMERA GAYA SIASAT (frontal, sejajar mata, lensa agak tele, tanpa distorsi; garis tegak tetap tegak):
    //   K.frontal(target|fn, { tinggi: tinggi bingkai (m), tinggi1 (push-in), yaw: arah datang kamera (0 = dari +Z), naik: rad (+ = dari atas), mm, gg })
    //   K.potret(tokoh, "penuh"|"sedang"|"dekat"|"wajah", { sudut: rad dari arah hadap tokoh, yawAbs, dengan: V|fn|tokoh (bingkai dua subjek), naik, mm, lantai })
    const frontal = (tgt, o) => (s, u) => { o = o || {}; const T = typeof tgt === "function" ? tgt(s, u) : tgt.clone(), mm = o.mm || 50, h = o.tinggi1 != null ? lerp(o.tinggi || 1.6, o.tinggi1, ss(u)) : (o.tinggi || 1.6), d = (h / 2) / (18 / mm), yaw = o.yaw || 0, nk = o.naik || 0;
      return { p: T.clone().add(v3(Math.sin(yaw) * Math.cos(nk), Math.sin(nk), Math.cos(yaw) * Math.cos(nk)).multiplyScalar(d)), l: T, mm, gg: o.gg == null ? 0.08 : o.gg }; };
    const hadap = (k) => { const f = v3(0, 0, 1).applyQuaternion(k.root.quaternion); return Math.atan2(f.x, f.z); };
    const potret = (k, uk, o) => { o = o || {}; return (s, u) => {
      const kp = kepala(k), g = o.lantai != null ? o.lantai : k.root.position.y, H = Math.max(0.6, kp.y - g + 0.42), B = { wajah: [0.75, kp.y + 0.02], dekat: [1.05, kp.y - 0.08], sedang: [H * 0.95, g + H * 0.56], penuh: [H * 1.25, g + H * 0.5] }[uk || "sedang"];   // H = lantai s/d puncak kepala + ruang atas
      let T = v3(kp.x, B[1], kp.z), h = B[0];
      if (o.dengan) { const d0 = typeof o.dengan === "function" ? o.dengan() : o.dengan.root ? kepala(o.dengan) : o.dengan, jarakX = Math.hypot(d0.x - kp.x, d0.z - kp.z); T = v3((kp.x + d0.x) / 2, B[1], (kp.z + d0.z) / 2); h = Math.max(h, (jarakX + 0.6) * 16 / 9); }
      return frontal(T, { tinggi: h * (o.skala || 1), yaw: o.yawAbs != null ? o.yawAbs : hadap(k) + (o.sudut || 0), naik: o.naik || 0, mm: o.mm || 50, gg: o.gg })(s, u); }; };
    const K = { T3, V, cl, ss, lerp, v3, R, scene, camera, W, S, ISI, TOKOH, add, tk, kepala, CAM, RL, cam, ikut, keKepala, frontal, potret, hadap };
    K.mulai = (cfg) => mulai(K, cfg);
    return K;
  }

  // ---------------- overlay (subtitle, judul, pil, kartu label, lapisan) ----------------
  function pasangOverlay() {
    const css = document.createElement("style"); css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
      .sub{bottom:24%;padding:0 15% 0 7%;font-size:min(6.4vw,3.6vh);letter-spacing:.02em}.ov.ov.sub{left:46%!important;right:auto!important;transform:translateX(-50%);width:max-content;max-width:76%;padding:.28em .6em .36em!important;background:rgba(12,10,22,.85);border-radius:.45em;box-shadow:0 .08em 0 #000}.ov.sub:empty{display:none}.sub.k{color:#ffd21a}.judul{top:9%;font-size:min(12vw,6.8vh);line-height:1.05;color:#ffd21a}.tahun{top:8%;font-size:min(7vw,4vh);color:#fff;letter-spacing:.06em}
      .pil{position:fixed;top:9.5%;left:50%;transform:translateX(-50%);pointer-events:none;z-index:21;white-space:nowrap;padding:.7vh 2.2vh .8vh;border-radius:5vh;border:.35vh solid #111;box-shadow:0 .5vh 0 #111;font:900 min(4.6vw,2.6vh) system-ui,Arial,sans-serif;letter-spacing:.04em;opacity:0}
      .label{top:9%;left:8%;right:8%;padding:1.4vh 0 1.6vh;background:#fff7e0;border:0.5vh solid #111;border-radius:1.4vh;box-shadow:0 0.8vh 0 #111;color:#111;-webkit-text-stroke:0;text-shadow:none;font-size:min(8.5vw,4.8vh);line-height:1.1;opacity:0}
      .label small{display:block;font:700 min(4.4vw,2.5vh) system-ui,Arial,sans-serif;margin-top:.8vh;color:#5a3a1a}
      .lyr{position:fixed;inset:0;pointer-events:none;opacity:0}.hitam{background:#000;z-index:30}.flash{background:#fff;z-index:19}
      .hpf{z-index:17;border:min(3vw,1.7vh) solid #111;border-radius:4vh;margin:5vh 6vw 13vh}.hpf::after{content:"● FOTO";position:absolute;top:2vh;left:4vw;font:800 2.2vh system-ui;color:#ff3a3a}
      .foto{z-index:17;box-shadow:inset 0 0 0 min(4vw,2.3vh) #fff,inset 0 0 0 min(4.6vw,2.6vh) #ddd}
      .kilas{z-index:18;box-shadow:inset 0 0 0 min(2.2vw,1.2vh) #f4e4c0, inset 0 0 8vh rgba(80,40,0,.45)}`; document.head.appendChild(css);
    const el = (c) => { const d = document.createElement("div"); d.className = c; document.body.appendChild(d); return d; };
    return { pil: el("pil"), sub: el("ov sub"), judul: el("ov judul"), label: el("ov label"), hitam: el("lyr hitam"), flash: el("lyr flash"), hpf: el("lyr hpf"), foto: el("lyr foto"), kilas: el("lyr kilas") };
  }
  const WARNA_PIL = { hijau: "#1f9a4a", merah: "#d8281e", kuning: "#ffd21a", putih: "#ffffff" };

  function mulai(K, cfg) {
    const { R, scene, camera, W, S, ISI, TOKOH } = K, G = window.GerakLucu, DUR = cfg.DUR, SHOT = cfg.SHOT, BENDA = cfg.BENDA || [];
    SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });
    const GRADE = Object.assign({}, GRADE_DASAR, cfg.GRADE || {}), KUNING = cfg.KUNING || new Set(), PIL = (cfg.PIL || []).map(([a, b, h, w]) => [a, b, h, WARNA_PIL[w] || w]);
    const JUDUL = []; SHOT.forEach((sh) => (sh.teks || []).forEach(([a, b, h, c]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h, c || "judul"])));
    const EFEK = EfekKomik.buat(camera, cfg.EFEK || []), O = pasangOverlay(); if (cfg.label) O.label.innerHTML = cfg.label;
    // subtitle: default 1 kata KAPITAL. cfg.SUB = { kata: 2, kapital: false } -> potongan 2 kata huruf biasa ala @jadi_gini_ya (putus di tanda baca / ganti baris)
    const SUB = cfg.SUB || {}, NK = SUB.kata || 1, bersih = (w) => w.replace(/["“”:!?…]/g, "").replace(/[.,]+$/, "").replace(/^\.+/, "");
    const CAP = []; (cfg.KATA || []).forEach((k, i, A) => { const c = CAP[CAP.length - 1], p = A[i - 1]; if (c && c.n < NK && p && p[3] === k[3] && !/[.,?!…]["”]?$/.test(p[0])) { c[0] += " " + k[0]; c[2] = k[2]; c.n++; c.kt.push(bersih(k[0]).toUpperCase()); } else { const b = [k[0], k[1], k[2]]; b.n = 1; b.kt = [bersih(k[0]).toUpperCase()]; CAP.push(b); } });
    CAP.forEach((c, i) => { const n = CAP[i + 1], lim = c.n > 1 ? Math.max(0.85 + (c.n - 1) * 0.6, c[2] - c[1] + 0.1) : 0.85; c[2] = Math.min(c[1] + lim, n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4); });
    const FLASH = cfg.flash || [];

    function overlay(t, sh, s) {
      const J = JUDUL.find((j) => t >= j[0] && t < j[1]), c = sh.tanpaSub ? null : CAP.find((x) => t >= x[1] && t < x[2]), ts = c ? (SUB.kapital === false ? c[0].split(" ").map(bersih).join(" ") : bersih(c[0]).toUpperCase()) : "";
      if (O.sub.dataset.k !== ts) { O.sub.dataset.k = ts; O.sub.textContent = ts; O.sub.classList.toggle("k", !!c && c.kt.some((w) => KUNING.has(w))); }
      const sy = sh.subY != null ? sh.subY + "%" : ""; if (O.sub.dataset.y !== sy) { O.sub.dataset.y = sy; if (sy) O.sub.style.setProperty("bottom", sy, "important"); else O.sub.style.removeProperty("bottom"); }   // subY: posisi subtitle per shot (% dari bawah) agar tak menimpa tulisan penting
      if (J) { if (O.judul.dataset.k !== J[2]) { O.judul.dataset.k = J[2]; O.judul.innerHTML = J[2]; O.judul.className = "ov " + J[3]; } O.judul.style.opacity = 1 - ss((t - (J[1] - 0.12)) / 0.12); O.judul.style.transform = `scale(${(1 + 0.14 * Math.exp(-(t - J[0]) * 6)).toFixed(3)})`; } else O.judul.style.opacity = 0;
      if (sh.labelTeks && O.label.dataset.k !== sh.labelTeks) { O.label.dataset.k = sh.labelTeks; O.label.innerHTML = sh.labelTeks; }
      const lb = sh.label ? ss((s - sh.label[0]) / 0.15) * (1 - ss((s - sh.label[1] + 0.1) / 0.1)) : 0; /* fade cepat: tanpa teks bayangan */ O.label.style.opacity = lb; O.label.style.transform = `scale(${(0.85 + 0.15 * lb).toFixed(3)})`;
      const pq = PIL.find((x) => t >= x[0] && t < x[1]);
      if (pq) { if (O.pil.dataset.k !== pq[2]) { O.pil.dataset.k = pq[2]; O.pil.textContent = pq[2]; O.pil.style.background = pq[3]; O.pil.style.color = pq[3] === WARNA_PIL.hijau || pq[3] === WARNA_PIL.merah ? "#fff" : "#111"; }
        const w = ss((t - pq[0]) / 0.12) * (1 - ss((t - pq[1] + 0.12) / 0.12)); O.pil.style.opacity = w; O.pil.style.transform = `translateX(-50%) scale(${(0.7 + 0.3 * w + 0.12 * Math.exp(-(t - pq[0]) * 9) * Math.sin((t - pq[0]) * 18)).toFixed(3)})`; } else O.pil.style.opacity = 0;
      const fl = FLASH.find(([a, d]) => t > a && t < a + d); O.flash.style.opacity = fl ? (1 - (t - fl[0]) / fl[1]) * 0.85 : 0;
      O.hitam.style.opacity = sh.hitam ? 1 : 0; O.hpf.style.opacity = sh.hpf ? 1 : 0; O.foto.style.opacity = sh.foto ? 1 : 0; O.kilas.style.opacity = sh.m === "kilas" ? 1 : 0;
    }

    let wS = "", akhir = -1, shotKini = null, HJ = null, LD = null; const ENV = {}; function envL(w) { if (!ENV[w]) { W.set(w, v3(0, 0, 0)); ENV[w] = S.envDariLangit(W.sky); } return ENV[w]; }
    // panel terbelah: kanvas 2D di atas kanvas 3D (di bawah teks), diisi pita tengah dua render
    let BL = null; const kanvasBelah = () => { if (BL) return BL; const c = document.createElement("canvas"); c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;display:none"; document.body.appendChild(c); BL = { c, x: c.getContext("2d") }; return BL; };
    function salinPita(atas) { const b = kanvasBelah(), src = R.domElement, w = src.width, h = src.height; if (b.c.width !== w || b.c.height !== h) { b.c.width = w; b.c.height = h; } b.x.drawImage(src, 0, h / 4, w, h / 2, 0, atas ? 0 : h / 2, w, h / 2);
      if (!atas) { b.x.fillStyle = "#fff"; b.x.fillRect(0, h / 2 - h * 0.004, w, h * 0.008); b.x.fillStyle = "#111"; b.x.fillRect(0, h / 2 - h * 0.0065, w, h * 0.0025); b.x.fillRect(0, h / 2 + h * 0.004, w, h * 0.0025); } }
    function pose(sh, aksi, s, t) {
      for (const k of TOKOH) { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); G.gepeng(k, 1); k.lihat(null); Object.assign(k.st, { kedipManual: null, visem: null, mulutTambah: 0, mulutMaks: 1, simbolMata: null, simbolMulut: null }); k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); }
      BENDA.forEach((p) => (p.visible = false)); if (cfg.reset) cfg.reset(t, sh);
      aksi(s, t); TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30)); if (cfg.setelahAksi) cfg.setelahAksi(t, sh);
    }
    const rcL = new T3.Raycaster(); rcL.camera = camera;
    function jalurBebas(f, g) {   // true bila jalur kamera f(e), e 0..1, tak menembus/menyerempet permukaan, dan arah pandang g(e) tak terhalang dari dekat
      const ok = (o) => { if (!o.isMesh || o === W.sky || (o.material && o.material.transparent && o.material.opacity < 0.5)) return false; while (o) { if (!o.visible) return false; o = o.parent; } return true; };
      const kena = (a, d, far) => { rcL.set(a, d); rcL.far = far; return rcL.intersectObjects(scene.children, true).some((h) => ok(h.object)); }, AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((x) => v3(...x));
      for (let j = 0; j < 12; j++) { const a = f(j / 12), b = f((j + 1) / 12), d = b.clone().sub(a), n = d.length(); if (n > 1e-4 && kena(a, d.normalize(), n + 0.25)) return false;
        if (j > 0 && AX.some((x) => kena(a, x, 0.45))) return false;   // ruang bebas 0,45 m di sekeliling jalur (kamera tak boleh menyerempet permukaan)
        if (g && j > 0) { const v = g(j / 12).sub(a), m = v.length(); if (m > 1e-3 && kena(a, v.normalize(), Math.min(6, m * 0.8))) return false; } }   // pandangan tak tertutup benda dekat
      return true;
    }
    function update(t) {
      t = cl(t, 0, DUR - 0.001); let i = 0; SHOT.forEach((x, j) => { if (t >= x.t0) i = j; }); const sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1); shotKini = sh;
      if (sh.belah) { const shB = Object.assign({}, sh, sh.belah.w ? { w: sh.belah.w } : {}, sh.belah.ubah || {}); pose(shB, sh.belah.a, s, t); kameraRender(shB, sh.belah.c(s, u), s, i, t, true); salinPita(true); }
      if (BL) BL.c.style.display = sh.belah ? "block" : "none";
      // KAMERA MELUNCUR ala @jadi_gini_ya (cfg.LUNCUR = detik, sh.luncur = angka/false): awal shot, kamera terbang dari pose akhir shot sebelumnya
      // ke pose shot ini (melengkung naik sedikit, ease cepat). Otomatis potong keras bila waktu/cuaca (w) beda, panel terbelah, atau jarak > 30 m.
      const pv = SHOT[i - 1], L = sh.luncur != null ? sh.luncur : (cfg.LUNCUR || 0); let c0 = null;
      if (L > 0 && pv && s < L && pv.luncurKeluar !== false && !sh.belah && !pv.belah && !pv.hitam && pv.w === sh.w) {
        const tp = sh.t0 - 0.001; pose(pv, pv.a, pv.d - 0.001, tp); const c = pv.c(pv.d - 0.001, 1); c0 = { p: c.p.clone(), l: c.l.clone(), mm: c.mm };
        if (cfg.geserLuncur) { const g = cfg.geserLuncur(pv, sh); c0.p.add(g); c0.l.add(g); }
      }
      pose(sh, sh.a, s, t);
      let cK = sh.c(s, u);
      const jalurL = (e, a, b) => { const jr = a.p.distanceTo(b.p), p = a.p.clone().lerp(b.p, e); p.y += Math.sin(e * Math.PI) * Math.min(1.6, jr * 0.12); return p; };
      if (c0 && c0.p.distanceTo(cK.p) < 30 && sh._lunBebas == null) { const cE = sh.c(L, cl(L / sh.d, 0, 1)); sh._lunBebas = jalurBebas((e) => jalurL(e, c0, cE), (e) => c0.l.clone().lerp(cE.l, e)); }   // sekali per shot: jalur menembus benda -> potong keras
      if (c0 && c0.p.distanceTo(cK.p) < 30 && sh._lunBebas) {
        const w = s / L, e = w < 0.5 ? 4 * w * w * w : 1 - Math.pow(-2 * w + 2, 3) / 2;
        cK = Object.assign({}, cK, { p: jalurL(e, c0, cK), l: c0.l.clone().lerp(cK.l, e), mm: lerp(c0.mm, cK.mm, e), gg: 0 });
      }
      kameraRender(sh, cK, s, i, t, !!sh.belah); if (sh.belah) salinPita(false);
      EFEK.gambar(t); overlay(t, sh, s); const tm = document.getElementById("time"); if (tm) tm.textContent = t.toFixed(2) + " · " + sh.n;
    }
    function kameraRender(sh, c, s, i, t, potong) {
      const px = v3(Math.round(c.l.x / 3) * 3, 0, cfg.pusatZ ? Math.round(c.l.z / 3) * 3 : 0), wk = sh.w + px.x + "," + px.z;   // cfg.pusatZ: pusat bayangan ikut z kamera (dunia luas)
      if (sh.w2) { const uu = cl(s / sh.d, 0, 1), k = sh.wk ? cl(sh.wk(s, uu), 0, 1) : ss(uu); scene.environment = envL(k < 0.5 ? sh.w : sh.w2); W.campur(sh.w, sh.w2, k, px); wS = ""; sh._k = k; }   // transisi suasana di dalam shot (suasana3d.js W.campur)
      else if (wk !== wS) { wS = wk; scene.environment = envL(sh.w); W.set(sh.w, px); }
      { const kb = sh.kabut || cfg.kabut; if (kb && scene.fog) { scene.fog.near = kb[0]; scene.fog.far = kb[1]; } }   // jarak kabut [dekat, jauh] per shot / per adegan (dunia luas)
      if (sh.punch) c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * (1 - ss(s / 0.28))));
      camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
      // lampu isi datang dari arah kamera (wajah tak pernah hitam walau membelakangi matahari)
      ISI.position.copy(c.p).add(c.p.clone().sub(c.l).setY(0).normalize().multiplyScalar(2)).add(v3(0.6, 1.4, 0)); ISI.target.position.copy(c.l); ISI.target.updateMatrixWorld();
      ISI.intensity = sh.isi || (sh.m === "malam" ? 0.28 : sh.m === "hujan" ? 0.5 : /pucat|sedih|dingin/.test(sh.m) ? 0.45 : 0.75); ISI.color.setRGB(1, 0.95, 0.88);
      const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz); camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); W.ikutiKamera(camera);
      let Gd = GRADE[sh.m] || GRADE.cerah;
      if (sh.m2) { const G2 = GRADE[sh.m2] || GRADE.cerah, k = sh._k != null ? sh._k : ss(cl(s / sh.d, 0, 1)); Gd = { sat: lerp(Gd.sat, G2.sat, k), kon: lerp(Gd.kon, G2.kon, k), suhu: lerp(Gd.suhu, G2.suhu, k), exp: lerp(Gd.exp, G2.exp, k), vig: lerp(Gd.vig, G2.vig, k) }; }
      if (window.SuasanaWaktu) {   // suasana-waktu3d.js: hujan, lapisan depan dekat lensa, lampu/jendela menyala otomatis saat gelap
        const SW = window.SuasanaWaktu, uu = cl(s / sh.d, 0, 1), hj = typeof sh.hujan === "function" ? sh.hujan(s, uu) : (sh.hujan || 0);
        if (hj > 0 && !HJ) HJ = SW.hujan(scene); if (HJ) { HJ.set(hj); HJ.update(t, camera); }
        if (sh.depan && !LD) LD = SW.lapisDepan(scene, camera); if (LD) { if (LD._sh !== sh) { LD._sh = sh; LD.set(sh.depan || null); } LD.update(t); }
        SW.malam(W.malam || 0);
      }
      R.toneMappingExposure = Gd.exp; S.P.potong = potong || i !== akhir; akhir = i; S.set(Object.assign({ fokus: 2, bukaan: 0, dof: 0, mblur: 0, saturasi: Gd.sat, kontras: Gd.kon, suhu: Gd.suhu, vignette: Gd.vig }, sh.blur ? sh.blur(s, cl(s / sh.d, 0, 1), c) : {}));   // blur hanya per shot bila perlu (sh.blur -> {dof, fokus, bukaan, mblur}), default 0
      S.render(t);
    }

    // ---------------- PEMERIKSA KAMERA ----------------
    const rc = new T3.Raycaster(), langit = W.sky; rc.camera = camera;
    const namaObj = (o) => { while (o && !o.name && o.parent) o = o.parent; return (o && o.name) || "benda"; };
    const milik = (o, k) => { while (o) { if (o === k.root) return true; o = o.parent; } return false; };
    const tokohDari = (o) => TOKOH.find((k) => milik(o, k));
    function cek(t) {
      update(t); const sh = shotKini, M = [], cp = camera.position.clone(); if (sh.hitam) return M;
      const ganda = []; scene.traverse((m) => { if (m.isMesh && m.material && !Array.isArray(m.material) && m.material.side !== T3.DoubleSide) { ganda.push([m.material, m.material.side]); m.material.side = T3.DoubleSide; } });
      const hit = (dari, arah, jauh) => { rc.set(dari, arah); rc.far = jauh || 50; return rc.intersectObjects(scene.children, true).filter((h) => h.object.visible && h.object !== langit && !h.object.userData.lapisDepan && !h.object.userData.efekSuasana && h.object.isMesh && !h.object.userData.garisTepi && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.5) && visibleRantai(h.object)); };
      // 1. kamera di dalam benda: arah sinar pertama mengenai sisi belakang permukaan
      let dalam = 0, siapa = ""; for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const dv = v3(...d), h = hit(cp, dv, 3)[0]; if (h && h.face) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(dv) > 0) { dalam++; siapa = namaObj(h.object); } } }
      if (dalam >= 4) M.push(`kamera di dalam "${siapa}"`);
      // 2. subjek: ditentukan shot, atau tokoh terbesar di bingkai
      const proj = (p) => p.clone().project(camera), tampil = TOKOH.filter((k) => k.root.visible && k.J.tengkorak);
      const info = tampil.map((k) => { k.root.updateMatrixWorld(true); const c = new V().setFromMatrixPosition(k.J.tengkorak.matrixWorld), r = k.U.kepalaR * (k.D.skala || 1), a = proj(c), b = proj(c.clone().add(v3(0, r, 0))), tinggi = Math.abs(b.y - a.y), depan = a.z < 1 && Math.abs(a.x) < 1.05 && Math.abs(a.y) < 1.05; return { k, c, r, a, tinggi, depan }; });
      const pilih = (fn) => { const k = fn && fn(); return k && info.find((x) => x.k === k); };
      const sub = pilih(sh.subjek) || (sh.sisip ? null : info.filter((x) => x.depan).sort((x, y) => y.tinggi - x.tinggi)[0]), bic = pilih(sh.bicara);   // sisip: true = shot sisipan benda, tanpa subjek wajah
      for (const x of [sub, bic].filter((v, j, A) => v && A.indexOf(v) === j)) {
        const nm = x.k.D.label || "tokoh";
        if (!x.depan) { M.push(`${nm} di luar bingkai`); continue; }
        const fwd = v3(0, 0, 1).applyQuaternion(x.k.J.kepala.getWorldQuaternion(new T3.Quaternion())), muka = x.c.clone().add(fwd.clone().multiplyScalar(x.r * 0.9)), ke = cp.clone().sub(muka), jarak = ke.length();
        const hs = hit(cp, ke.clone().negate().normalize(), jarak), hal = hs.find((h) => h.distance < jarak - 0.04 && !milik(h.object, x.k));
        if (hal) { const tk2 = tokohDari(hal.object); M.push(`wajah ${nm} tertutup ${tk2 ? (tk2.D.label || "tokoh") : `"${namaObj(hal.object)}"`}`); }
        const hadap = fwd.dot(ke.normalize());
        if (x === bic && hadap < 0.2) M.push(`penutur ${nm} membelakangi kamera (${hadap.toFixed(2)})`);
        if (x.tinggi > 0.72) M.push(`${nm} terlalu dekat (kepala ${(x.tinggi * 100).toFixed(0)}% layar)`);
        if (!sh.lebar && x.tinggi < 0.02) M.push(`${nm} terlalu kecil (kepala ${(x.tinggi * 100).toFixed(1)}% layar)`);
      }
      // 3. tangan menembus kepala: titik lengan bawah, pergelangan & ujung jari tiap tokoh diuji ke bola kepala semua tokoh (geometri, tak bergantung mata)
      const kepalaS = tampil.map((k) => ({ k, c: new V().setFromMatrixPosition(k.J.tengkorak.matrixWorld), r: k.U.kepalaR * (k.D.skala || 1) }));
      for (const k of tampil) for (const sd of ["L", "R"]) { const si = k.J["siku" + sd], tg = k.J["tangan" + sd]; if (!si || !tg) continue;
        const a0 = new V().setFromMatrixPosition(si.matrixWorld), a1 = new V().setFromMatrixPosition(tg.matrixWorld), dir = a1.clone().sub(a0).normalize(), sk = k.D.skala || 1;
        const titik = [a0.clone().lerp(a1, 0.55), a1, a1.clone().addScaledVector(dir, 0.045 * sk), a1.clone().addScaledVector(dir, 0.085 * sk)];
        for (const h of kepalaS) { const d = Math.min(...titik.map((q) => q.distanceTo(h.c))), masuk = 1 - d / h.r;
          if (masuk > 0.1) { const nm = k.D.label || "tokoh", nk = h.k === k ? "kepalanya sendiri" : `kepala ${h.k.D.label || "tokoh"}`; M.push(`tangan ${sd} ${nm} menembus ${nk} (${Math.round(masuk * 100)}% jari-jari)`); break; } } }
      ganda.forEach(([m, sd]) => (m.side = sd)); return M;
    }
    const visibleRantai = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };

    // ---------------- pemutar ----------------
    const vo = document.getElementById("vo"), adaVO = vo && vo.getAttribute("src"); let main = false, tm = 0, t0 = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
    if (seek) seek.max = DUR;
    if (btn) btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (adaVO) { if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); } t0 = performance.now() / 1000 - tm; };
    if (seek) seek.oninput = () => { tm = +seek.value; if (adaVO) vo.currentTime = tm; update(tm); };
    (function loop() { requestAnimationFrame(loop); if (main) { tm = adaVO ? vo.currentTime : performance.now() / 1000 - t0; if (tm >= DUR) { main = false; btn.textContent = "▶ Putar"; tm = DUR - 0.01; } if (seek) seek.value = tm; update(tm); } })();
    (cfg.env || ["pagi"]).forEach(envL); TOKOH.forEach((k) => (k.root.visible = true)); BENDA.forEach((p) => (p.visible = true)); if (R.compile) R.compile(scene, camera); S.render(0);
    const API = { update, render: update, cek, DUR, SHOT, camera, scene }; window[cfg.nama] = API; update(cfg.awal == null ? 0.4 : cfg.awal); return API;
  }

  window.Kerangka = { buat, GRADE_DASAR, WARNA_PIL };
})();
