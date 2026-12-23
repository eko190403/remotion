/* SET LELANG — balai RT siang + panggung lelang. SetLelang.buat(scene, asalV3) -> { balai, meja, alas, palu, uang, papan, aturan, titik } (lokal: meja di x 0, warga di halaman z 3..6) */
window.SetLelang = { buat(scene, A) {
  const V = THREE.Vector3, P = Properti, add = (o, x, y, z, ry) => { o.position.set(A.x + x, A.y + y, A.z + z); o.rotation.y = ry || 0; scene.add(o); return o; };
  const balai = SetKampung.balaiRT(scene, A, { siang: true });
  const meja = add(P.meja({ lebar: 1.15, dalam: 0.5, tinggi: 0.72 }), 0, 0, 0.75), ya = 0.738;
  const alas = add(P.alasPalu(), -0.32, ya, 0.75), palu = add(P.paluLelang(), -0.15, ya + 0.05, 0.62); palu.rotation.set(0, 0.3, -Math.PI / 2);
  const uang = add(P.uangPajang(), 0.2, ya, 0.8);
  const papan = add(P.papanTawaran({ lebar: 1.15, tinggi: 0.85, kaki: 0.95 }), 0.98, 0, -0.1, -0.12);
  const aturan = add(P.papanTulisan({ baris: [["ATURAN", 190, "#c8201a"], ["1. TERTINGGI: DAPAT UANG", 120, "#1a6a2a"], ["2. KEDUA: TETAP BAYAR!", 120, "#c8201a"]], latar: "#fff8e4", bingkai: "#8a5a2a", lebar: 1.15, tinggi: 0.72, tiang: 0.95 }), -0.98, 0, -0.1, 0.12);
  const isi = new THREE.PointLight(new THREE.Color(1, 0.93, 0.82), 1.6, 6, 1.4); isi.position.set(A.x + 0.5, A.y + 1.9, A.z + 2.6); scene.add(isi);   // cahaya isi: wajah di bawah atap tetap terang
  const W = (x, y, z) => new V(A.x + x, A.y + y, A.z + z);
  return { balai, meja, alas, palu, uang, papan, aturan, ya, titik: { joni: W(0, 0, 0.25), alas: W(-0.32, ya + 0.036, 0.75), uang: W(0.2, ya + 0.115, 0.8), papan: W(0.98, 1.38, -0.1), aturan: W(-0.98, 1.31, -0.1) }, update(t) { balai.update(t); } };
} };
