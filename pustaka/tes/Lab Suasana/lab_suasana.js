/* LAB SUASANA — uji suasana3d.js (preset baru + campur) & suasana-waktu3d.js (hujan, lapisan depan, lampu, jendela).
   Bukan konten. Cek still: node cuplik.js "Lab Suasana/Lab_Suasana.html" LabSuasana 1.5 4.5 7.5 10.5 13.5 16.5 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.32, ambang: 1.35 } }), { T3, ss, lerp, v3, scene, tk } = K;
  const SW = window.SuasanaWaktu;

  // ---------------- SET ----------------
  const J = SetKampung.jalan(scene, v3(0, 0, 0)); J.grup.name = "jalan";
  // lampu jalan: tiang + bohlam di tepi jalan (z = -1,8), menyala otomatis saat malam
  const tiang = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.06, 3.2, 8), new T3.MeshStandardMaterial({ color: "#5a5a5a", roughness: 0.6 }));
  tiang.position.set(1.6, 1.6, -1.75); tiang.name = "tiang lampu"; scene.add(tiang);
  const lengan = new T3.Mesh(new T3.BoxGeometry(0.06, 0.05, 0.6), tiang.material); lengan.position.set(1.6, 3.15, -1.5); scene.add(lengan);
  SW.lampu(scene, v3(1.6, 3.05, -1.25), { warna: "#ffc070", kuat: 1.5, jarak: 7 });
  // jendela bawaan rumah kampung menyala sendiri saat malam (window.JENDELA_MAT di set-kampung3d.js)

  // ---------------- TOKOH ----------------
  const riko = tk("riko"); riko.D.label = "Riko";
  const berdiri = (t, arah) => { riko.root.visible = true; Gerak.diam(riko, t, { asal: [0.4, 0.3], arah: arah == null ? 0.25 : arah }); riko.setEkspresiLangsung("senang"); };

  // kamera: dorongan pelan dari p0 ke p1, tatap l
  const dorong = (p0, p1, l, mm) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l), mm: mm || 40, gg: 0.2 });

  const SHOT = [
    { t: 0, n: "1 SIANG + rumput depan", w: "siang", m: "cerah", depan: "rumput",
      a(s, t) { berdiri(t); }, c: dorong([-1.2, 0.7, 4.6], [-0.9, 0.75, 3.9], [0.4, 1.1, 0.2], 35) },
    { t: 3, n: "2 SIANG -> SENJA UNGU (campur)", w: "siang", w2: "senjaUngu", m: "cerah", m2: "senja",
      a(s, t) { berdiri(t, -0.3); }, c: dorong([3.6, 1.5, 5.2], [3.0, 1.4, 4.6], [0.2, 1.4, -1.5], 28) },
    { t: 6, n: "3 MALAM: lampu & jendela menyala", w: "malam", m: "malam",
      a(s, t) { berdiri(t, 0.5); }, c: dorong([-1.6, 1.0, 4.4], [-1.3, 1.0, 3.9], [1.6, 1.6, -2.4], 26) },
    { t: 9, n: "4 HUJAN + daun depan", w: "hujan", m: "hujan", hujan: 1, depan: "daun",
      a(s, t) { berdiri(t); riko.setEkspresiLangsung("sedih"); }, c: dorong([1.6, 1.4, 3.6], [1.3, 1.4, 3.1], [0.4, 1.3, 0.2], 40) },
    { t: 12, n: "5 SENJA + pagar depan", w: "senja", m: "senja", depan: "pagar",
      a(s, t) { berdiri(t, -0.2); }, c: dorong([-0.4, 0.9, 4.2], [-0.2, 0.95, 3.6], [0.4, 1.2, 0.2], 38) },
    { t: 15, n: "6 PAGI + kusen depan", w: "pagi", m: "cerah", depan: "kusen",
      a(s, t) { berdiri(t, 0.1); }, c: dorong([0.6, 1.5, 5.0], [0.5, 1.45, 4.3], [0.4, 1.2, 0.2], 32) },
  ];

  K.mulai({
    nama: "LabSuasana", DUR: 18, SHOT, BENDA: [],
    env: ["siang", "senjaUngu", "malam", "hujan", "senja", "pagi"],
    setelahAksi(t) { J.update && J.update(t); },
    awal: 0.5
  });
})();
