/**
 * kapal-buih.js — buih garis air, gelombang haluan (V), wake buritan, dan percikan haluan
 * untuk kapal utama (window.groupKapalUtama). Muat SETELAH skrip utama kapal:
 *   <script src="kapal-buih.js"></script>
 * Kontrol opsional: KapalBuih.set({ laju: 0..1, aktif: true/false })
 *   laju = seberapa cepat kapal "berlayar" (0 = berlabuh: hanya buih tepi lambung).
 */
(() => {
  "use strict";
  if (window.KapalBuih) return;

  let tries = 0;
  const siap = () =>
    typeof THREE !== "undefined" && window.groupKapalUtama &&
    typeof scene !== "undefined" && scene && scene.isScene;
  (function tunggu() {
    if (siap()) return mulai();
    if (++tries < 200) setTimeout(tunggu, 100);
    else console.error("KapalBuih: kapal/scene tidak ditemukan.");
  })();

  function mulai() {
    const T3 = THREE, ship = window.groupKapalUtama, PI = Math.PI;
    // Dimensi lambung — sama dengan skrip utama (B, L, D, DECK), dengan nilai cadangan
    const HB = typeof B === "number" ? B : 5.4;
    const HL = typeof L === "number" ? L : 40;
    const HD = typeof D === "number" ? D : 4.4;
    const HDECK = typeof DECK === "number" ? DECK : 1.3;
    const bm = (t) => HB * (t < .35 ? .8 + .2 * Math.sin(t / .35 * PI / 2) : Math.pow(Math.cos((t - .35) / .65 * PI / 2), .8));
    const hTop = (t) => 2.4 + 1.3 * t ** 4 + .55 * (1 - t) ** 3;
    const bot = (t) => HDECK - HD * (.88 + .12 * Math.sin(Math.min(t / .35, 1) * PI / 2)) * (1 - .55 * Math.pow(Math.max(0, (t - .5) / .5), 2));
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

    // setengah lebar lambung pada ketinggian lokal y (kebalikan dari fungsi loft hp(t,s) di skrip utama)
    function lebarDi(t, y) {
      const b = bot(t), tp = hTop(t);
      const k = clamp((y - b) / (tp - b), 0, 1);
      const f = Math.acos(1 - k), s = f / (PI / 2);
      return bm(t) * Math.pow(Math.abs(Math.sin(f)), .9) * (1 - .1 * Math.pow(s, 6));
    }
    const tinggiAir = (x, z, t) => (typeof hw === "function" ? hw(x, z, t) : 0);
    const waktu = () => (typeof T === "number" ? T : performance.now() / 1000);

    // ---------- tekstur buih prosedural ----------
    function texBuih(jenis) {
      const c = document.createElement("canvas"); c.width = c.height = 256;
      const g = c.getContext("2d");
      for (let i = 0; i < 320; i++) {
        const x = Math.random() * 256, y = Math.random() * 256, r = 2 + Math.random() * 9;
        g.fillStyle = "rgba(255,255,255," + (0.18 + Math.random() * 0.55) + ")";
        for (const dx of [-256, 0, 256]) { g.beginPath(); g.arc(x + dx, y, r, 0, PI * 2); g.fill(); }
      }
      g.globalCompositeOperation = "destination-in";
      const gv = g.createLinearGradient(0, 256, 0, 0); // v=0 (bawah kanvas) opak -> v=1 transparan
      gv.addColorStop(0, "rgba(0,0,0,1)"); gv.addColorStop(jenis === "cincin" ? 0.55 : 0.8, "rgba(0,0,0,.55)"); gv.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gv; g.fillRect(0, 0, 256, 256);
      if (jenis !== "cincin") {
        const gh = g.createLinearGradient(0, 0, 256, 0);
        gh.addColorStop(0, "rgba(0,0,0,0)"); gh.addColorStop(.25, "rgba(0,0,0,1)");
        gh.addColorStop(.75, "rgba(0,0,0,1)"); gh.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gh; g.fillRect(0, 0, 256, 256);
      }
      const tx = new T3.CanvasTexture(c);
      tx.wrapS = tx.wrapT = T3.RepeatWrapping; tx.encoding = T3.sRGBEncoding;
      return tx;
    }
    const mat = (tx) => new T3.MeshBasicMaterial({
      map: tx, transparent: true, depthWrite: false, side: T3.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: .6
    });

    // ---------- pita (triangle strip) yang bisa diperbarui tiap frame ----------
    function pita(n, tx) {
      const geo = new T3.BufferGeometry();
      const pos = new Float32Array((n + 1) * 2 * 3), uv = new Float32Array((n + 1) * 2 * 2), idx = [];
      for (let i = 0; i <= n; i++) {
        uv.set([i / n, 0, i / n, 1], i * 4);
        if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      geo.setAttribute("position", new T3.BufferAttribute(pos, 3).setUsage(T3.DynamicDrawUsage));
      geo.setAttribute("uv", new T3.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const mesh = new T3.Mesh(geo, mat(tx));
      mesh.frustumCulled = false; mesh.renderOrder = 3;
      return { mesh, pos, n, uv, geo };
    }

    const grup = new T3.Group(); scene.add(grup);
    const texCincin = texBuih("cincin"), texWake = texBuih("wake");
    texCincin.repeat.set(6, 1); // diulang sepanjang lambung
    const N = 48;
    const cincin = [pita(N, texCincin), pita(N, texCincin)]; // kiri, kanan
    const NV = 14, haluanV = [pita(NV, texWake), pita(NV, texWake)];
    const NS = 16, buritan = pita(NS, texWake);
    [...cincin, ...haluanV, buritan].forEach((p) => grup.add(p.mesh));

    // ---------- percikan haluan ----------
    const NP = 120;
    const pp = new Float32Array(NP * 3).fill(0), pv = new Float32Array(NP * 3), pl = new Float32Array(NP);
    for (let i = 0; i < NP; i++) pp[i * 3 + 1] = -999;
    const pg = new T3.BufferGeometry();
    pg.setAttribute("position", new T3.BufferAttribute(pp, 3).setUsage(T3.DynamicDrawUsage));
    const sc = document.createElement("canvas"); sc.width = sc.height = 32;
    const sg = sc.getContext("2d"), rg = sg.createRadialGradient(16, 16, 1, 16, 16, 15);
    rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = rg; sg.fillRect(0, 0, 32, 32);
    const pts = new T3.Points(pg, new T3.PointsMaterial({
      size: .32, map: new T3.CanvasTexture(sc), transparent: true, opacity: .8, depthWrite: false, sizeAttenuation: true
    }));
    pts.frustumCulled = false; pts.renderOrder = 4; grup.add(pts);
    let slot = 0, akum = 0, relLama = null;

    const st = { laju: .5, aktif: true };
    let posLama = null, lajuUkur = 0, tLama = performance.now() / 1000;

    // local (lx,lz) kapal -> dunia (x,z), memakai yaw kapal
    function dunia(lx, lz, sx, sz, c, s) { return [sx + lx * c + lz * s, sz - lx * s + lz * c]; }

    function spawn(n, kuat, sx, sz, c, s, tt) {
      for (let k = 0; k < n; k++) {
        const i = slot; slot = (slot + 1) % NP;
        const sisi = Math.random() < .5 ? -1 : 1;
        const [wx, wz] = dunia(sisi * (.15 + Math.random() * .3), HL / 2 - .5 - Math.random() * 1.2, sx, sz, c, s);
        const lat = sisi * (1.2 + Math.random() * 2.4) * kuat, up = (2 + Math.random() * 3.5) * kuat, bk = -(.5 + Math.random() * 1.6);
        pp[i * 3] = wx; pp[i * 3 + 1] = tinggiAir(wx, wz, tt) + .15; pp[i * 3 + 2] = wz;
        pv[i * 3] = lat * c + bk * s; pv[i * 3 + 1] = up; pv[i * 3 + 2] = -lat * s + bk * c;
        pl[i] = .7 + Math.random() * .6;
      }
    }

    function frame() {
      requestAnimationFrame(frame);
      grup.visible = st.aktif && ship.visible;
      if (!grup.visible) return;
      const now = performance.now() / 1000, dt = Math.min(.05, now - tLama); tLama = now;
      const tt = waktu();
      const v = new T3.Vector3(); ship.getWorldPosition(v);
      const sx = v.x, sz = v.z, yaw = ship.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw);
      if (posLama && dt > 0) lajuUkur += (Math.hypot(sx - posLama[0], sz - posLama[1]) / dt - lajuUkur) * .1;
      posLama = [sx, sz];
      const laju = clamp(Math.max(st.laju, lajuUkur / 8), 0, 1);

      // kecerahan mengikuti cahaya adegan (siang/senja/malam)
      let cerah = 1;
      if (typeof hemi !== "undefined" && typeof sunL !== "undefined") cerah = clamp(.22 + .38 * hemi.intensity + .16 * sunL.intensity, .22, 1);
      const warna = new T3.Color(cerah, cerah, cerah);

      // tinggi air relatif terhadap lunas -> garis air lokal
      const yl = clamp(tinggiAir(sx, sz, tt) - ship.position.y, -1, 1);

      // 1) buih menyusuri garis air lambung
      for (let sd = 0; sd < 2; sd++) {
        const sg2 = sd ? 1 : -1, p = cincin[sd], pos = p.pos;
        for (let i = 0; i <= N; i++) {
          const t = i / N, lz = -HL / 2 + HL * t, w0 = lebarDi(t, yl);
          const noise = .5 + .5 * Math.sin(t * 23 + tt * 1.7 + sd * 2.1);
          const lebar = .3 + .35 * Math.sin(PI * t) + .18 * noise + (t > .85 ? (t - .85) * 3.2 * laju : 0);
          for (let e = 0; e < 2; e++) {
            const lx = sg2 * (w0 + (e ? lebar : -.05));
            const [wx, wz] = dunia(lx, lz, sx, sz, c, s);
            const o = (i * 2 + e) * 3;
            pos[o] = wx; pos[o + 1] = tinggiAir(wx, wz, tt) + .11; pos[o + 2] = wz;
          }
        }
        p.geo.attributes.position.needsUpdate = true;
        p.mesh.material.opacity = .5 + .22 * Math.sin(tt * 1.3 + sd);
        p.mesh.material.color.copy(warna);
      }
      texCincin.offset.x += dt * .12 * (.4 + laju);

      // 2) gelombang haluan berbentuk V (Kelvin ~19 derajat)
      const a = .33, dx = Math.sin(a), dz = -Math.cos(a), panjangV = 18;
      for (let sd = 0; sd < 2; sd++) {
        const sg2 = sd ? 1 : -1, p = haluanV[sd], pos = p.pos;
        for (let i = 0; i <= NV; i++) {
          const u = i / NV, lw = .35 + 1.7 * u;
          const cx = sg2 * dx * u * panjangV, cz = HL / 2 - .3 + dz * u * panjangV;
          const px = -dz * sg2, pz = dx; // tegak lurus arah jalur
          for (let e = 0; e < 2; e++) {
            const m = e ? .5 : -.5;
            const [wx, wz] = dunia(cx + px * lw * m, cz + pz * lw * m * sg2, sx, sz, c, s);
            const o = (i * 2 + e) * 3;
            pos[o] = wx; pos[o + 1] = tinggiAir(wx, wz, tt) + .1; pos[o + 2] = wz;
          }
        }
        p.geo.attributes.position.needsUpdate = true;
        p.mesh.material.opacity = .75 * laju;
        p.mesh.material.color.copy(warna);
      }

      // 3) jejak (wake) di belakang buritan
      {
        const pos = buritan.pos;
        for (let i = 0; i <= NS; i++) {
          const u = i / NS, lz = -HL / 2 - .5 - u * 30, lw = 5 + 11 * u, sway = Math.sin(u * 5 - tt * .6) * 1.2 * u;
          for (let e = 0; e < 2; e++) {
            const [wx, wz] = dunia(sway + (e ? .5 : -.5) * lw, lz, sx, sz, c, s);
            const o = (i * 2 + e) * 3;
            pos[o] = wx; pos[o + 1] = tinggiAir(wx, wz, tt) + .09; pos[o + 2] = wz;
          }
        }
        buritan.geo.attributes.position.needsUpdate = true;
        buritan.mesh.material.opacity = .15 + .5 * laju;
        buritan.mesh.material.color.copy(warna);
      }
      texWake.offset.y -= dt * (.05 + .3 * laju);

      // 4) percikan: terus-menerus sesuai laju + ledakan saat haluan menghunjam ombak
      const bowY = ship.position.y - Math.sin(ship.rotation.x) * HL / 2;
      const [bx, bz] = dunia(0, HL / 2, sx, sz, c, s);
      const rel = bowY - tinggiAir(bx, bz, tt);
      if (relLama !== null && dt > 0) {
        const vRel = (rel - relLama) / dt;
        if (vRel < -1.2) spawn(Math.min(24, Math.floor(-vRel * 5)), clamp(-vRel / 3, .6, 1.6), sx, sz, c, s, tt);
      }
      relLama = rel;
      akum += 16 * laju * dt;
      while (akum >= 1) { akum -= 1; spawn(1, .6 + laju * .5, sx, sz, c, s, tt); }
      for (let i = 0; i < NP; i++) {
        if (pl[i] <= 0) continue;
        pl[i] -= dt;
        pv[i * 3 + 1] -= 9.8 * dt;
        pp[i * 3] += pv[i * 3] * dt; pp[i * 3 + 1] += pv[i * 3 + 1] * dt; pp[i * 3 + 2] += pv[i * 3 + 2] * dt;
        if (pl[i] <= 0 || pp[i * 3 + 1] < tinggiAir(pp[i * 3], pp[i * 3 + 2], tt) - .05) { pl[i] = 0; pp[i * 3 + 1] = -999; }
      }
      pg.attributes.position.needsUpdate = true;
      pts.material.color.copy(warna);
    }
    requestAnimationFrame(frame);

    window.KapalBuih = {
      grup,
      set(o) { if (o) { if (typeof o.laju === "number") st.laju = clamp(o.laju, 0, 1); if (typeof o.aktif === "boolean") st.aktif = o.aktif; } return { ...st }; }
    };
  }
})();
