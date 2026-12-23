// ==========================================================================
// EFEK-AKSI3D.JS — efek aksi sinematik (pustaka bersama, deterministik dari t). Pasang setelah three.min.js.
//   const W = EfekAksi.waktu([[t, laju], ...])  -> W.tau(t) waktu cerita (slow-mo / speed ramp, laju diinterpolasi linier), W.laju(t)
//   const L = EfekAksi.lumpur(induk, { n, tetes, warna })   L.ledak(asal[], arah V3 maju, o)  lalu tiap frame L.update(dt) (dt = tau - tauBenturan; < 0 sembunyi)
//        bongkah jatuh pakai gravitasi, menempel & memipih di tanah; tetes kecil memanjang searah laju (jejak gerak saat slow-mo)
//   const G = EfekAksi.gelombang(induk, { warna })   G.update(dt, pusat V3)   cincin kejut melebar di tanah
//   EfekAksi.guncang(t, t0, kuat, redam) -> V3 geser kamera (getar meluruh sejak t0)
//   const F = EfekAksi.layar()   F.impak(aktif 0/1)  "impact frame" ala anime: kanvas jadi hitam-putih terbalik kontras tinggi + garis pusat
//   const A = EfekAksi.angin(induk, { n })   A.update(t, asal V3, arah V3, kuat 0..1, lantai)  semburan angin (garis putih memancar + debu tanah tertiup), mis. pentil dikempesin
//   const U = EfekAksi.uang(induk, { n, warna })   U.update(dt, pusat V3)  lembar uang beterbangan lalu jatuh melayang (dt < 0 sembunyi)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function waktu(titik) {
    const dt = 1 / 240, tMax = titik[titik.length - 1][0] + 30, tab = [0];
    const laju = (t) => { if (t <= titik[0][0]) return titik[0][1]; for (let i = 1; i < titik.length; i++) if (t < titik[i][0]) { const [a, la] = titik[i - 1], [b, lb] = titik[i]; return la + (lb - la) * (t - a) / (b - a); } return titik[titik.length - 1][1]; };
    for (let i = 1; i * dt <= tMax; i++) tab.push(tab[i - 1] + laju((i - 0.5) * dt) * dt);
    const tau = (t) => { const f = Math.max(0, t) / dt, i = Math.min(tab.length - 2, Math.floor(f)); return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
    return { tau, laju };
  }

  function lumpur(induk, o) {
    o = o || {}; const n = o.n || 150, nt = o.tetes || 110, g = 9.8;
    const lin = (h) => new T3.Color(h).convertSRGBToLinear(), mB = new T3.MeshStandardMaterial({ color: lin(o.warna || 0x5a3b22), roughness: 0.35, metalness: 0.05 }), mT = new T3.MeshStandardMaterial({ color: lin(o.warnaTetes || 0x7a5534), roughness: 0.25, metalness: 0.05 });
    const geoB = new T3.SphereGeometry(1, 12, 9), geoT = new T3.SphereGeometry(1, 8, 6), grup = new T3.Group(); grup.name = "lumpur aksi"; induk.add(grup);
    const P = [];
    for (let i = 0; i < n + nt; i++) { const tetes = i >= n, m = new T3.Mesh(tetes ? geoT : geoB, tetes ? mT : mB); m.castShadow = !tetes; m.visible = false; grup.add(m); P.push({ m, tetes, r: tetes ? 0.025 + acak(i * 3.1) * 0.035 : 0.05 + acak(i * 1.7) * 0.11, bentuk: new V(1, 0.7 + acak(i * 8.3) * 0.3, 0.8 + acak(i * 9.1) * 0.45) }); }
    // kabut lumpur: kepulan sprite cokelat yang mengembang di titik benturan
    const txK = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T3.CanvasTexture(c); })();
    const KB = []; for (let i = 0; i < 16; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: txK, color: o.warnaKabut || 0x8a6a48, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; grup.add(sp); KB.push(sp); }
    let asal = [], maju = new V(0, 0, -1), lantai = 0;
    const L = {
      grup,
      ledak(titik, arahMaju, oo) { asal = titik.map((p) => p.clone()); maju = arahMaju.clone().setY(0).normalize(); lantai = (oo && oo.lantai) || 0; const K0 = (oo && oo.kuat) || 1, B0 = (oo && oo.besar) || 1;
        const samping = new V(maju.z, 0, -maju.x), tengah = asal.reduce((a, b) => a.add(b), new V()).multiplyScalar(1 / asal.length);
        P.forEach((p, i) => { const a = asal[i % asal.length], sx = a.clone().sub(tengah).dot(samping) >= 0 ? 1 : -1, kuat = (p.tetes ? 1.35 : 1) * K0; p.R = p.r * B0;
          p.o = a.clone().addScaledVector(samping, sx * 0.3).add(new V((acak(i * 5.3) - 0.5) * 0.3, 0.05, (acak(i * 6.1) - 0.5) * 0.3));
          p.v = samping.clone().multiplyScalar(sx * (1.2 + acak(i * 2.3) * 3.2) * kuat).addScaledVector(maju, (0.5 + acak(i * 4.7) * 3.0) * kuat).add(new V(0, (2.6 + acak(i * 7.9) * 4.6) * kuat, 0));
          p.rot = new V(acak(i) * 6, acak(i + 9) * 6, acak(i + 17) * 6); });
      },
      update(dt) {
        const vis = dt >= 0 && asal.length > 0; grup.visible = vis; if (!vis) return;
        const tmp = new V();
        KB.forEach((sp, i) => { const a = asal[i % asal.length], ar = acak(i * 4.4) * Math.PI * 2, d = 1 - Math.exp(-dt * (2.2 + acak(i) * 1.5)), r = 0.8 + acak(i * 2.2) * 1.2;
          sp.visible = dt < 0.9; if (!sp.visible) return; sp.position.set(a.x + Math.cos(ar) * r * d, lantai + 0.3 + (0.4 + acak(i * 3.3) * 1.4) * d, a.z + Math.sin(ar) * r * d); sp.scale.setScalar(0.6 + 2.6 * d); sp.material.opacity = 0.4 * Math.min(1, dt / 0.08) * Math.max(0, 1 - dt / 0.9) ** 1.5; });
        P.forEach((p, i) => { const tL = (p.v.y + Math.sqrt(p.v.y * p.v.y + 2 * g * Math.max(0, p.o.y - lantai))) / g, tt = Math.min(dt, tL), jatuh = dt >= tL;
          p.m.visible = true; p.m.position.copy(p.o).addScaledVector(p.v, tt); p.m.position.y = Math.max(lantai + 0.01, p.o.y + p.v.y * tt - 0.5 * g * tt * tt);
          const muncul = Math.min(1, dt / 0.06);
          if (jatuh) { const r = p.R * (p.tetes ? 1.5 : 1.45), pl = Math.min(1, (dt - tL) / 0.08); p.m.scale.set(r * (0.8 + 0.35 * pl), r * (0.6 - 0.52 * pl), r * (0.8 + 0.35 * pl)); p.m.rotation.set(0, p.rot.y, 0); p.m.position.y = lantai + r * 0.1; }
          else if (p.tetes) { const vy = p.v.y - g * tt; tmp.set(p.v.x, vy, p.v.z); const sp = tmp.length(); p.m.lookAt(p.m.position.clone().add(tmp)); p.m.scale.set(p.R * muncul, p.R * muncul, p.R * (1 + sp * 0.16) * muncul); }
          else { const jl = 1 + 0.18 * Math.sin(tt * 26 + i), b = p.bentuk; p.m.rotation.set(p.rot.x * tt * 2, p.rot.y * tt * 2, p.rot.z * tt * 2); p.m.scale.set(p.R * b.x * jl * muncul, p.R * b.y / jl * muncul, p.R * b.z * jl * muncul); }   // lembek: bergoyang seperti jeli
        });
      }
    };
    return L;
  }

  function gelombang(induk, o) {
    o = o || {}; const m = new T3.Mesh(new T3.RingGeometry(0.86, 1, 64), new T3.MeshBasicMaterial({ color: o.warna || 0xb89a72, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide }));
    const m2 = new T3.Mesh(new T3.RingGeometry(0.7, 1, 64), m.material.clone()); [m, m2].forEach((x) => { x.rotation.x = -Math.PI / 2; x.renderOrder = 4; x.name = "gelombang kejut"; induk.add(x); });
    return { update(dt, pusat) { [[m, 0, 4.2], [m2, 0.1, 2.8]].forEach(([x, tunda, rMax]) => { const d = dt - tunda; x.visible = d >= 0 && d < 1.4; if (!x.visible) return; const r = (0.3 + rMax * (1 - Math.exp(-d * 3.2))) * (o.skala || 1); x.scale.set(r, r, r); x.position.set(pusat.x, pusat.y + 0.03, pusat.z); x.material.opacity = 0.42 * Math.max(0, 1 - d / 1.4) ** 1.5; }); } };
  }

  const guncang = (t, t0, kuat, redam) => { const d = t - t0; if (d < 0) return new V(); const a = kuat * Math.exp(-d * (redam || 5)); return new V(Math.sin(d * 71.3) * a, Math.sin(d * 53.7 + 1.3) * a * 0.8, Math.sin(d * 61.1 + 2.1) * a * 0.5); };

  function layar() {
    const cv = document.getElementById("c"), gar = document.createElement("canvas"); gar.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;display:none"; document.body.appendChild(gar);
    const x = gar.getContext("2d"); let akhir = -1;
    return { impak(w, seed) {
      cv.style.filter = w ? "grayscale(1) invert(1) contrast(3.2) brightness(1.15)" : ""; gar.style.display = w ? "block" : "none"; if (!w || akhir === seed) return; akhir = seed;
      const W = gar.width = innerWidth, H = gar.height = innerHeight, cx = W / 2, cy = H * 0.52; x.clearRect(0, 0, W, H); x.fillStyle = "#000";
      for (let i = 0; i < 70; i++) { const a = acak(i + seed * 13) * Math.PI * 2, r0 = Math.min(W, H) * (0.22 + acak(i * 3 + seed) * 0.2), r1 = Math.hypot(W, H), lb = 0.004 + acak(i * 7 + seed) * 0.012;
        x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a - lb) * r1, cy + Math.sin(a - lb) * r1); x.lineTo(cx + Math.cos(a + lb) * r1, cy + Math.sin(a + lb) * r1); x.closePath(); x.fill(); }
    } };
  }


  const teksturBulat = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T3.CanvasTexture(c); };
  function angin(induk, o) {
    o = o || {}; const n = o.n || 46, grup = new T3.Group(); grup.name = "angin aksi"; induk.add(grup);
    const mG = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), geo = new T3.CylinderGeometry(0.011, 0.026, 1, 6); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 0.5);
    const G = [], tx = teksturBulat(), D = [];
    for (let i = 0; i < n; i++) { const m = new T3.Mesh(geo, mG.clone()); grup.add(m); G.push(m); }
    for (let i = 0; i < 14; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: o.warnaDebu || 0xd8c49a, transparent: true, depthWrite: false, opacity: 0 })); grup.add(sp); D.push(sp); }
    const K = []; for (let i = 0; i < 10; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 })); grup.add(sp); K.push(sp); }   // kabut putih di mulut pentil
    const tmp = new V(), up = new V(0, 1, 0);
    return { grup, update(t, asal, arah, kuat, lantai) {
      grup.visible = kuat > 0.02; if (!grup.visible) return; const a = arah.clone().normalize(), s1 = new V().crossVectors(a, up).normalize(), s2 = new V().crossVectors(s1, a).normalize();
      G.forEach((m, i) => { const f = (t * (3.2 + acak(i) * 2.0) + acak(i * 3.7)) % 1, sp = 0.22 * f, len = (0.04 + 0.1 * acak(i * 5.1)) * (0.5 + kuat);
        tmp.copy(asal).addScaledVector(a, 0.01 + f * 0.32 * (0.6 + kuat)).addScaledVector(s1, (acak(i * 2.9) - 0.5) * sp).addScaledVector(s2, (acak(i * 4.3) - 0.5) * sp);
        m.position.copy(tmp); m.lookAt(tmp.clone().add(a.clone().addScaledVector(s1, (acak(i * 2.9) - 0.5) * 0.5).addScaledVector(s2, (acak(i * 4.3) - 0.5) * 0.5))); m.scale.set(1, 1, len); m.material.opacity = 0.85 * kuat * (1 - f) * Math.min(1, f * 25); });
      K.forEach((sp, i) => { const f = (t * (1.6 + acak(i * 2) * 0.8) + acak(i * 8.8)) % 1; sp.position.copy(asal).addScaledVector(a, 0.02 + f * 0.3).addScaledVector(s1, (acak(i * 3.1) - 0.5) * 0.12 * f); sp.scale.setScalar(0.07 + f * 0.26); sp.material.opacity = 0.65 * kuat * (1 - f) * Math.min(1, f * 12); });
      if (!this.inti) { this.inti = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false })); this.inti.renderOrder = 9; grup.add(this.inti); }
      this.inti.position.copy(asal).addScaledVector(a, 0.03); this.inti.scale.setScalar(0.11 + 0.025 * Math.sin(t * 40)); this.inti.material.opacity = Math.min(1, 1.1 * kuat);   // inti semburan tepat di mulut pentil
      D.forEach((sp, i) => { const f = (t * (0.9 + acak(i) * 0.7) + acak(i * 6.1)) % 1, ar = (acak(i * 1.3) - 0.5) * 1.6; const d = a.clone().setY(0).normalize(); if (d.lengthSq() < 0.01) d.set(1, 0, 0);
        const lat = new V(-d.z, 0, d.x); sp.position.set(asal.x, (lantai != null ? lantai : asal.y - 0.4) + 0.05 + f * 0.25, asal.z).addScaledVector(d, 0.2 + f * 0.9).addScaledVector(lat, ar * f * 0.6); sp.scale.setScalar(0.08 + f * 0.35); sp.material.opacity = 0.45 * kuat * Math.sin(Math.PI * f); });
    } };
  }
  function uang(induk, o) {
    o = o || {}; const n = o.n || 40, grup = new T3.Group(); grup.name = "uang aksi"; induk.add(grup);
    const tx = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"); x.fillStyle = o.warna || "#d8484a"; x.fillRect(0, 0, 128, 64); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 4; x.strokeRect(6, 6, 116, 52); x.fillStyle = "rgba(255,255,255,.85)"; x.font = "bold 26px Arial"; x.fillText("100000", 18, 42); x.fillStyle = "rgba(120,20,20,.5)"; x.beginPath(); x.arc(100, 32, 14, 0, 7); x.fill(); return new T3.CanvasTexture(c); })();
    const mt = new T3.MeshStandardMaterial({ map: tx, side: T3.DoubleSide, roughness: 0.7 }), geo = new T3.PlaneGeometry(0.16, 0.08), L = [];
    for (let i = 0; i < n; i++) { const m = new T3.Mesh(geo, mt); m.castShadow = true; grup.add(m); L.push(m); }
    return { grup, update(dt, pusat) {
      grup.visible = dt >= 0 && dt < 4; if (!grup.visible) return;
      L.forEach((m, i) => { const ar = acak(i) * Math.PI * 2, v = 1.2 + acak(i * 2.1) * 1.6, vy = 2.2 + acak(i * 3.3) * 1.8, tp = Math.min(dt, vy / 9.8), naik = vy * tp - 4.9 * tp * tp, jatuh = Math.max(0, dt - tp);
        const r = v * Math.min(dt, 0.35) + 0.25 * jatuh, sw = Math.sin(dt * (4 + acak(i * 5) * 3) + i) * 0.18 * Math.min(1, jatuh * 2);
        m.position.set(pusat.x + Math.cos(ar) * r + sw, Math.max(pusat.y - 1.0, pusat.y + 0.4 + naik - 0.55 * jatuh), pusat.z + Math.sin(ar) * r);
        m.rotation.set(dt * (3 + acak(i * 7) * 4) + i, ar + Math.sin(dt * 3 + i) * 0.8, dt * (2 + acak(i * 9) * 3)); m.scale.setScalar(Math.min(1, dt / 0.08)); });
    } };
  }
  window.EfekAksi = { waktu, lumpur, gelombang, guncang, layar, angin, uang };
})();
