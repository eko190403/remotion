/* FOTO LAMA BU RINA ("Mirip Mantan"): dirender sekali dari rig 3D ke kanvas.
   FotoMantan.buat(R, GM) -> canvas 640x500: foto pudar hangat berbingkai putih, Joni-mantan (kiri) menyodorkan kopi dengan cengiran
   yang SAMA dengan hook, Rina muda (kanan) tersenyum. Ada garis sobek bergerigi di tengah yang disambung selotip.
   GM = GerakMirip (pose sodorKopi & ekspresi dipakai ulang supaya pose di foto identik dengan shot 1). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  function buat(R, GM) {
    const sc = new T3.Scene(), W = 640, H = 500;
    sc.add(new T3.HemisphereLight(0xfff2dc, 0x8a6a4a, 1.25)); const mt = new T3.DirectionalLight(0xfff0d0, 2.2); mt.position.set(2, 4, 5); sc.add(mt);
    // latar taman sore: dinding hijau + pagar
    const lt = document.createElement("canvas"); lt.width = 512; lt.height = 256; { const c = lt.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#f8d8a0"); g.addColorStop(1, "#8ab878"); c.fillStyle = g; c.fillRect(0, 0, 512, 256); c.fillStyle = "#5a8a4a"; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(i * 40, 120 + (i % 3) * 14, 46, 0, 7); c.fill(); } c.fillStyle = "#f2ecd8"; for (let x = 0; x < 512; x += 28) c.fillRect(x, 170, 10, 86); c.fillRect(0, 186, 512, 8); }
    const tx = new T3.CanvasTexture(lt); tx.encoding = T3.sRGBEncoding; const bg = new T3.Mesh(new T3.PlaneGeometry(9, 4.5), new T3.MeshBasicMaterial({ map: tx })); bg.position.set(0, 1.4, -2.2); sc.add(bg);
    const lantai = new T3.Mesh(new T3.PlaneGeometry(10, 6), new T3.MeshStandardMaterial({ color: 0x9a9a7a, roughness: 1 })); lantai.rotation.x = -Math.PI / 2; sc.add(lantai);
    const mantan = Rig3D.buat("joni_mantan"), muda = Rig3D.buat("bu_rina_muda"); sc.add(mantan.root, muda.root);
    const kopi = Properti.cangkirKopi(); sc.add(kopi);
    Gerak.diam(mantan, 0.4, { asal: [-0.32, 0], arah: 0.12 }); Gerak.diam(muda, 1.1, { asal: [0.3, -0.05], arah: -0.25 });
    GM.sodorKopi(mantan, kopi, 1); GM.muka(mantan, "cengir"); mantan.lihat(new V(0, 1.4, 4));
    GM.muka(muda, "bahagia"); muda.lihat(new V(-0.2, 1.4, 4)); muda.J.kepala.rotation.z -= 0.18; muda.J.perut.rotation.z -= 0.06;
    GM.tel(muda, "R", mantan.posisi("bahuL").add(new V(0.02, -0.04, 0.05)), new V(-1, 0.1, 0), new V(0, 0, -1), "santai", new V(0.4, 0.6, 0.6), 1, 0.06);   // tangan di bahu Joni
    for (const k of [mantan, muda]) { k.st.kedipManual = 0; k.update(0, 1 / 30); }
    const cam = new T3.PerspectiveCamera(30, W / H, 0.05, 50); cam.position.set(0.0, 1.22, 2.7); cam.lookAt(0.0, 1.15, 0);
    const rt = new T3.WebGLRenderTarget(W, H, { encoding: T3.sRGBEncoding }); rt.texture.encoding = T3.sRGBEncoding;
    const lama = R.getRenderTarget(), te = R.toneMapping, cc = R.getClearColor(new T3.Color()).clone(), ca = R.getClearAlpha(); R.setRenderTarget(rt); R.toneMapping = T3.NoToneMapping; R.setClearColor(0xffffff, 1); R.clear(); R.render(sc, cam); R.setRenderTarget(lama); R.toneMapping = te; R.setClearColor(cc, ca);   // kembalikan keadaan renderer
    const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, px); rt.dispose();
    // tempel ke kanvas (balik Y), pudarkan ke hangat, bingkai putih, sobek + selotip
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d"), im = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, o = (y * W + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
      im.data[o] = Math.min(255, r * 0.9 + 30); im.data[o + 1] = Math.min(255, g * 0.86 + 20); im.data[o + 2] = Math.min(255, b * 0.72 + 10); im.data[o + 3] = 255; }
    c.putImageData(im, 0, 0);
    const vg = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 420); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(70,40,10,.35)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#fbf8ee"; c.lineWidth = 36; c.strokeRect(0, 0, W, H);
    c.font = "italic 700 20px Georgia, serif"; c.fillStyle = "#6a4a2a"; c.textAlign = "right"; c.fillText("2014 ♥", W - 30, H - 30);
    // garis sobek bergerigi (putih serat kertas + garis gelap), dari atas ke bawah di tengah
    const titik = []; for (let y = 0, i = 0; y <= H; y += 26, i++) titik.push([W * 0.5 + (i % 2 ? 14 : -12) + ((i * 37) % 11) - 5, y]);
    for (const [w, l] of [["#fffdf4", 9], ["rgba(70,50,30,.75)", 2.5]]) { c.strokeStyle = w; c.lineWidth = l; c.lineJoin = "round"; c.beginPath(); titik.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    // selotip
    c.fillStyle = "rgba(255,250,215,.6)"; c.strokeStyle = "rgba(180,170,120,.6)"; c.lineWidth = 2;
    for (const [y, r] of [[70, -0.12], [250, 0.08], [420, -0.05]]) { c.save(); c.translate(W * 0.5, y); c.rotate(r); c.fillRect(-58, -16, 116, 32); c.strokeRect(-58, -16, 116, 32); c.restore(); }
    return cv;
  }
  window.FotoMantan = { buat };
})();
