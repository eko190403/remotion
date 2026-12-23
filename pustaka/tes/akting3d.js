// ==========================================================================
// AKTING3D.JS — lapisan akting untuk Rig3D (pustaka bersama). Dipanggil SETELAH pose/gerak, SEBELUM k.update().
//   Akting.bicara(k, t, visem, { tangan: "R"|"L"|null, kuat })  gestur saat bicara: angguk penekanan, alis naik, condong,
//                                                              tangan "beat" mengikuti suku kata bertekanan (bila tangan bebas)
//   Akting.dengar(k, t, { kuat, fase })                       pendengar aktif: angguk kecil berkala, kepala miring, napas
//   Akting.lirik(k, t, target, { fase, lebar })                lirikan mata hidup: saccade kecil di sekitar target (berganti tiap ~0.6 dtk)
// Semua deterministik dari t.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const acak = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function bicara(k, t, v, o) {
    o = o || {}; const b = v ? v.bicara || 0 : 0; k.st.alisTambah = 0; if (b <= 0) return;
    const kuat = o.kuat == null ? 1 : o.kuat, e = (v.energi || 0) * b;
    // tekanan: energi di atas rata-rata -> angguk & alis naik
    const tekan = Math.max(0, e - 0.45) * 1.8;
    k.J.kepala.rotation.x += (e * 0.05 + tekan * 0.06) * kuat;
    k.J.kepala.rotation.y += Math.sin(t * 2.3 + (o.fase || 0)) * 0.05 * b * kuat;
    k.J.kepala.rotation.z += Math.sin(t * 1.7 + (o.fase || 0)) * 0.04 * b * kuat;
    k.J.dada.rotation.x += 0.03 * b * kuat;
    k.st.alisTambah = (0.004 + tekan * 0.01) * kuat;
    if (o.tangan) {   // tangan "beat": lengan bawah naik, telapak terbuka, ikut tekanan suku kata
      const s = o.tangan, sx = s === "L" ? 1 : -1, ang = b * (0.55 + tekan * 0.35) * kuat;
      k.J["lengan" + s].rotation.x -= 0.32 * ang; k.J["lengan" + s].rotation.z += sx * 0.12 * ang;
      k.J["siku" + s].rotation.x -= 0.9 * ang; k.J["tangan" + s].rotation.x -= 0.25 * ang;
      k.tangan(s, "santai", "buka", ss(ang * 1.4));
    }
  }
  function dengar(k, t, o) {
    o = o || {}; const kuat = o.kuat == null ? 1 : o.kuat, f = o.fase || 0, per = 1.7;
    const u = ((t + f) % per) / per, angguk = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0;
    k.J.kepala.rotation.x += angguk * 0.07 * kuat; k.J.kepala.rotation.z += Math.sin(t * 0.8 + f) * 0.05 * kuat;
  }
  function lirik(k, t, target, o) {
    o = o || {}; if (!target) { k.lihat(null); return; } const f = o.fase || 0, l = o.lebar == null ? 0.08 : o.lebar, n = Math.floor((t + f) / 0.65);
    const d = new V((acak(n) - 0.5) * 2 * l, (acak(n + 7.3) - 0.5) * l, 0); k.lihat(target.clone().add(d));
  }
  window.Akting = { bicara, dengar, lirik };
})();
