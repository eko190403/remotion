// ==========================================================================
// SUASANA-WAKTU3D.JS — perlengkapan suasana bersama (10 Des 2026, dari bedah 44 video referensi; lihat ASET_KEBUTUHAN.md bagian B).
// Pasang setelah three.min.js & suasana3d.js, sebelum kerangka-adegan.js. Kerangka memakainya otomatis lewat kunci SHOT:
//   w: "siang", w2: "senja", wk: (s,u)=>k   -> transisi langit/cahaya halus di dalam shot (tanpa wk: k = u, smoothstep)
//   m: "cerah", m2: "senja"                  -> transisi grade ikut k yang sama
//   hujan: 0..1 | (s,u)=>0..1                -> hujan garis mengikuti kamera
//   depan: "rumput" | "daun" | "pagar" | "kusen" | { jenis, sisi: "kiri"|"kanan"|"bawah", kuat: 0..1 }  -> lapisan depan dekat lensa
// API langsung:
//   SuasanaWaktu.hujan(scene, { n })          -> { set(a), update(t, kamera) }
//   SuasanaWaktu.lapisDepan(scene, kamera)    -> { set(jenis|o|null), update(t) }
//   SuasanaWaktu.lampu(scene, pos, { warna, kuat, jarak, bola, halo })  -> lampu titik + bohlam + halo, menyala otomatis saat malam
//   SuasanaWaktu.jendela(scene, pos, { lebar, tinggi, rotY, warna })   -> bidang jendela bercahaya hangat saat malam
//   SuasanaWaktu.malam(k)  -> set semua lampu/jendela terdaftar (kerangka memanggil tiap frame dari W.malam). Lampu bisa dipaksa: lampu.paksa(0..1|null)
// Semua mesh di sini ditandai userData.lapisDepan / userData.efekSuasana agar diabaikan pemeriksa kamera.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function kanvas(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; }
  const tandai = (o, kunci) => { o.traverse((m) => { m.userData[kunci] = true; m.castShadow = false; m.receiveShadow = false; }); return o; };

  // ---------------- HUJAN ----------------
  // garis hujan dalam kotak 16×11×16 m yang selalu mengelilingi kamera; posisi dihitung dari t (deterministik untuk render ulang)
  function hujan(scene, o) {
    o = o || {}; const N = o.n || 3200, B = { x: 14, y: 10, z: 14 }, cepat = o.cepat || 13, miring = o.miring == null ? 0.12 : o.miring, pj = o.panjang || 0.75;
    const dasar = new Float32Array(N * 3), pos = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) { dasar[i * 3] = rnd(); dasar[i * 3 + 1] = rnd(); dasar[i * 3 + 2] = rnd(); }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.BufferAttribute(pos, 3));
    const m = new T3.LineBasicMaterial({ color: 0xeef4fb, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, fog: true });
    const L = new T3.LineSegments(g, m); L.frustumCulled = false; L.visible = false; tandai(L, "efekSuasana"); scene.add(L);
    let a = 0;
    return {
      obj: L,
      set(x) { a = cl(x || 0, 0, 1); L.visible = a > 0.01; m.opacity = 0.3 + 0.55 * a; },
      update(t, cam) {
        if (!L.visible || !cam) return;
        const c = cam.position, n = Math.floor(N * (0.25 + 0.75 * a));
        for (let i = 0; i < N; i++) {
          const j = i * 6;
          if (i >= n) { pos[j] = pos[j + 3] = c.x; pos[j + 1] = pos[j + 4] = -999; pos[j + 2] = pos[j + 5] = c.z; continue; }
          const fy = ((dasar[i * 3 + 1] - t * cepat / B.y) % 1 + 1) % 1;
          const x = c.x + (dasar[i * 3] - 0.5) * B.x + (fy - 0.5) * B.y * miring, y = c.y - B.y * 0.35 + fy * B.y, z = c.z + (dasar[i * 3 + 2] - 0.5) * B.z;
          pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; pos[j + 3] = x - miring * pj; pos[j + 4] = y - pj; pos[j + 5] = z;
        }
        g.attributes.position.needsUpdate = true;
      }
    };
  }

  // ---------------- LAPISAN DEPAN ----------------
  // kartu tanaman/pagar/kusen yang menempel di ruang kamera (selalu di depan lensa, di tepi bingkai) — "kedalaman" ala Jadi Gini
  const TX = {};
  const texRumput = () => TX.rumput || (TX.rumput = kanvas(512, 256, (c, w, h) => {
    for (let i = 0; i < 140; i++) {
      const x = rnd() * w, tg = h * (0.35 + rnd() * 0.65), lb = 5 + rnd() * 9, cond = (rnd() - 0.5) * 60;
      const gr = c.createLinearGradient(0, h, 0, h - tg); gr.addColorStop(0, "#1d3a12"); gr.addColorStop(1, ["#5c9a2e", "#4f8a28", "#6fae3a", "#3f7a22"][i % 4]);
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - lb / 2, h); c.quadraticCurveTo(x + cond * 0.3, h - tg * 0.6, x + cond, h - tg); c.quadraticCurveTo(x + cond * 0.35 + 2, h - tg * 0.55, x + lb / 2, h); c.fill();
    }
  }));
  const texDaun = () => TX.daun || (TX.daun = kanvas(512, 512, (c, w, h) => {
    c.strokeStyle = "#3b2a18"; c.lineWidth = 9; c.beginPath(); c.moveTo(w, 40); c.quadraticCurveTo(w * 0.55, 120, w * 0.08, 260); c.stroke();
    for (let i = 0; i < 46; i++) {
      const u = rnd(), x = w - u * w * 0.92 + (rnd() - 0.5) * 60, y = 40 + u * 220 + (rnd() - 0.5) * 120, r = 26 + rnd() * 34, a = rnd() * Math.PI;
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = ["#3f7d2a", "#4f9334", "#2f6620", "#5aa23c"][i % 4];
      c.beginPath(); c.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "rgba(20,40,10,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.restore();
    }
  }));
  const texPagar = () => TX.pagar || (TX.pagar = kanvas(256, 512, (c, w, h) => {   // 2 batang bambu + 1 palang, warna redup (benda dekat lensa)
    c.fillStyle = "#4a3820"; c.fillRect(0, h * 0.38, w, 18);
    [[36, 70], [150, 62]].forEach(([x, lb]) => { const gr = c.createLinearGradient(x, 0, x + lb, 0); gr.addColorStop(0, "#3e2e16"); gr.addColorStop(0.45, "#8a6c3c"); gr.addColorStop(1, "#33260f"); c.fillStyle = gr; c.fillRect(x, 0, lb, h);
      c.fillStyle = "rgba(30,20,8,.7)"; for (let k = 1; k < 4; k++) c.fillRect(x - 2, k * h / 4 + (x % 40), lb + 4, 7); });
  }));
  const texKusen = () => TX.kusen || (TX.kusen = kanvas(128, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#2b1c10"); gr.addColorStop(0.7, "#4a3320"); gr.addColorStop(1, "#1c120a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }));

  function lapisDepan(scene, cam) {
    if (!cam.parent) scene.add(cam);
    const G = new T3.Group(); cam.add(G); G.visible = false;
    const mk = (tx, w, h) => { const m = new T3.MeshStandardMaterial({ map: tx, color: 0xb8b8b8, transparent: true, alphaTest: 0.45, side: T3.DoubleSide, roughness: 0.9, depthWrite: true }); const o = new T3.Mesh(new T3.PlaneGeometry(w, h), m); o.renderOrder = 5; tandai(o, "lapisDepan"); o.userData.tanpaTinta = true; G.add(o); return o; };
    const rumput = [mk(texRumput(), 1, 0.5), mk(texRumput(), 1, 0.5), mk(texRumput(), 1, 0.5)], daun = mk(texDaun(), 1, 1), pagar = mk(texPagar(), 0.5, 1), kusen = mk(texKusen(), 0.25, 1);
    const semua = [...rumput, daun, pagar, kusen];
    let J = null, sisi = "kanan", kuat = 1;
    return {
      grup: G,
      set(x) {
        if (!x) { J = null; G.visible = false; return; }
        if (typeof x === "string") x = { jenis: x };
        J = x.jenis; sisi = x.sisi || (J === "rumput" ? "bawah" : "kanan"); kuat = x.kuat == null ? 1 : x.kuat; G.visible = true;
      },
      update(t) {
        if (!J) return;
        semua.forEach((o) => (o.visible = false));
        const d = 0.55, hF = 2 * d * Math.tan((cam.fov * Math.PI / 180) / 2), wF = hF * cam.aspect, sx = sisi === "kiri" ? -1 : 1;
        const goyang = Math.sin(t * 1.3) * 0.012;
        if (J === "rumput") rumput.forEach((o, i) => { o.visible = true; o.scale.set(wF * 0.75, hF * (0.18 + 0.1 * kuat) * (1 - 0.15 * (i % 2)), 1); o.position.set((i - 1) * 0.42 * wF + goyang * (1 + i * 0.5), -hF * 0.5 + o.scale.y * 0.42, -d - (i % 2) * 0.03); o.rotation.z = goyang * 3; });
        if (J === "daun") { daun.visible = true; const s = hF * (0.38 + 0.18 * kuat); daun.scale.set(s * sx, s, 1); daun.position.set(sx * (wF / 2 - s * 0.32), hF / 2 - s * 0.32, -d); daun.rotation.z = goyang * 4 * sx; }
        if (J === "pagar") { pagar.visible = true; const s = hF * 1.15; pagar.scale.set(s * 0.5 * (0.7 + 0.3 * kuat), s, 1); pagar.position.set(sx * (wF / 2 + pagar.scale.x * 0.12), -hF * 0.04, -d); }
        if (J === "kusen") { kusen.visible = true; kusen.scale.set(wF * 0.16 * (0.6 + 0.4 * kuat), hF * 1.05, 1); kusen.position.set(sx * (wF / 2 - kusen.scale.x * 0.42), 0, -d * 0.9); }
      }
    };
  }

  // ---------------- LAMPU & JENDELA MALAM ----------------
  const DAFTAR = [];
  const texHalo = () => TX.halo || (TX.halo = kanvas(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,230,170,.95)"); g.addColorStop(0.25, "rgba(255,200,120,.45)"); g.addColorStop(1, "rgba(255,180,90,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
  function lampu(scene, pos, o) {
    o = o || {}; const warna = lin(o.warna || "#ffcf8a"), G = new T3.Group(); G.position.copy(pos); scene.add(G);
    const pl = new T3.PointLight(warna, 0, o.jarak || 7, 2); G.add(pl);   // mode cahaya lama: redam = (1-d/jarak)^2, jadi kuat >2 menyamai matahari siang (16 Des: G.add dulu tertelan komentar -> lampu tak pernah menyinari)
    let bola = null, halo = null;
    if (o.bola !== false) { bola = new T3.Mesh(new T3.SphereGeometry(o.r || 0.07, 12, 8), new T3.MeshBasicMaterial({ color: warna.clone() })); G.add(bola); }
    if (o.halo !== false) { halo = new T3.Sprite(new T3.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: 0 })); halo.scale.setScalar(o.haloUk || 1.1); G.add(halo); }
    tandai(G, "efekSuasana");
    let paksa = null;
    const L = { grup: G, set(k) { k = paksa == null ? k : paksa; pl.intensity = (o.kuat || 1.6) * k; if (bola) bola.material.color.copy(warna).multiplyScalar(0.25 + 2.6 * k); if (halo) halo.material.opacity = 0.85 * k; }, paksa(x) { paksa = x; } };
    DAFTAR.push(L); L.set(0); return L;
  }
  function jendela(scene, pos, o) {
    o = o || {}; const m = new T3.MeshStandardMaterial({ color: lin("#1b1f2a"), emissive: lin(o.warna || "#ffc675"), emissiveIntensity: 0, roughness: 0.6 });
    const J = new T3.Mesh(new T3.PlaneGeometry(o.lebar || 0.8, o.tinggi || 0.9), m); J.position.copy(pos); J.rotation.y = o.rotY || 0; tandai(J, "efekSuasana"); scene.add(J);
    let paksa = null;
    const L = { obj: J, set(k) { k = paksa == null ? k : paksa; m.emissiveIntensity = 2.6 * k; m.color.copy(lin("#1b1f2a")).lerp(lin("#cfd8e4"), 1 - Math.min(1, k * 1.6)); }, paksa(x) { paksa = x; } };
    DAFTAR.push(L); L.set(0); return L;
  }
  // lampu mulai menyala saat langit sudah agak gelap (malam 0.25 -> 0, 0.8 -> 1)
  const AWAN = new T3.Color(1.15, 1.15, 1.15), AWAN_M = new T3.Color(0.13, 0.15, 0.26);
  const malam = (k) => { const n = cl((k - 0.25) / 0.55, 0, 1); DAFTAR.forEach((L) => L.set(n));
    (window.AWAN_MAT || []).forEach((m) => m.color.copy(AWAN).lerp(AWAN_M, Math.pow(cl(k, 0, 1), 1.2)));
    (window.JENDELA_MAT || []).forEach((m, i) => (m.emissiveIntensity = n * (i % 3 === 2 ? 0 : 2.6))); };   // jendela bawaan rumah kampung: 2 dari 3 rumah menyala (tak serempak)   // awan set-kampung (MeshBasic) ikut gelap

  window.SuasanaWaktu = { hujan, lapisDepan, lampu, jendela, malam, DAFTAR };
})();
