/* TANGANX — orientasi telapak, telapak berjelaga, cap tangan. Pasang setelah rig3d.js.
   TanganX.telapak(k, s, pos, normal, jari, pole, w)  pergelangan ke pos (world), telapak menghadap 'normal', jari ke arah 'jari'
   TanganX.jelaga(k) -> { set(v, s?) }  0 bersih .. 1 hitam (hanya sisi telapak)
   TanganX.bersedekap(k, w)  tangan menyilang di dada, jarak mengikuti badan
   TanganX.capBadan(k, {y, sudut, putar}) -> mesh cap tangan di baju (atur .visible) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, cl = (x, a, b) => Math.min(b, Math.max(a, x));
  function telapak(k, s, pos, normal, jari, pole, w) {
    w = cl(w == null ? 1 : w, 0, 1); if (w <= 0) return;
    const th = k.J["tangan" + s], q0 = th.quaternion.clone(), bebas = k.posisi("tangan" + s);
    k.ik("tangan" + s, bebas.lerp(pos, w), pole);
    const Z = normal.clone().normalize(), Y = jari.clone().negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const X = new V().crossVectors(Y, Z);
    const q = new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(X, Y, Z)), tel = th.getObjectByName("telapak" + s);
    q.multiply(tel.quaternion.clone().invert()); const pw = new T3.Quaternion(); th.parent.updateWorldMatrix(true, false); th.parent.getWorldQuaternion(pw);
    th.quaternion.copy(q0).slerp(pw.invert().multiply(q), w);
  }
  function jelaga(k) {
    const kulit = k.J.tengkorak.children.find((c) => c.isMesh).material, U = {};
    for (const s of ["L", "R"]) {
      const u = (U[s] = { value: 0 }), m = kulit.clone();
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uJel = u;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOn; varying vec3 vOp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOn = normal; vOp = position;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uJel; varying vec3 vOn; varying vec3 vOp;")
          .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nfloat nz = sin(vOp.x*210.)*sin(vOp.y*170.+1.3)*.5 + sin(vOp.x*90.+vOp.y*130.)*.5; float jl = smoothstep(-.25,.2, normalize(vOn).z + nz*.18 + .1) * uJel; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.011,.010) * (1. + .6*nz), jl*.96); roughnessFactor = mix(roughnessFactor, .95, jl);");
      };
      m.customProgramCacheKey = () => "jelaga";
      k.J["tangan" + s].getObjectByName("telapak" + s).traverse((o) => { if (o.isMesh && o.material === kulit) o.material = m; });
    }
    return { set(v, s) { if (s) U[s].value = v; else U.L.value = U.R.value = v; } };
  }
  let tx = null;
  function txCap() {
    if (tx) return tx; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = x.strokeStyle = "#12100e"; x.lineCap = "round";
    x.beginPath(); x.ellipse(128, 168, 56, 56, 0, 0, 7); x.fill(); x.lineWidth = 34;
    [[92, 140, 62, 60], [114, 130, 106, 34], [142, 130, 152, 36], [166, 140, 194, 68]].forEach(([a, b, d, e]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); });
    x.lineWidth = 36; x.beginPath(); x.moveTo(90, 178); x.lineTo(42, 138); x.stroke();
    x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 130; i++) { x.globalAlpha = 0.35; x.beginPath(); x.arc((i * 97) % 256, (i * 61) % 256, 1 + (i % 4), 0, 7); x.fill(); }
    tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 8; return tx;
  }
  // radius badan pada ketinggian y (profil lathe)
  const rBadan = (B, y) => { for (let i = 1; i < B.length; i++) if (y <= B[i][0]) { const [y0, r0] = B[i - 1], [y1, r1] = B[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.05; };
  function capBadan(k, o) {
    o = o || {}; const uk = o.ukuran || 0.15, N = 12, g = new T3.PlaneGeometry(uk, uk, N, N), A = g.attributes.position, a0 = o.sudut || 0, y0 = o.y == null ? 0.22 : o.y, rot = o.putar || 0;
    for (let i = 0; i < A.count; i++) {
      const px = A.getX(i), py = A.getY(i), y = y0 + px * Math.sin(rot) + py * Math.cos(rot), lx = px * Math.cos(rot) - py * Math.sin(rot), r = rBadan(k.U.badan, y) + 0.004, a = a0 + lx / r;
      A.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r * k.U.dalam);
    }
    g.computeVertexNormals();
    const m = new T3.Mesh(g, new T3.MeshStandardMaterial({ map: txCap(), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    m.renderOrder = 3; m.receiveShadow = true; k.J.perut.add(m); return m;
  }
  // BERSEDEKAP: lengan kiri menempel dada, lengan kanan menyilang di depannya; tangan kanan memegang lengan kiri, tangan kiri terselip di balik lengan kanan.
  // Jarak ke dada dihitung dari profil badan, jadi tidak tembus (kurus maupun gendut). w 0..1
  function bersedekap(k, w) {
    if (w <= 0) return; k.root.updateMatrixWorld(true);
    const U = k.U, y0 = U.bahuY - 0.135, D = k.J.perut, rl = U.ototLengan[3] + 0.006, T = U.lengan[0] + U.lengan[1];
    const L = (x, y, z) => D.localToWorld(new V(x, y, z)), A = (x, y, z) => new V(x, y, z).transformDirection(D.matrixWorld);
    const zD = Math.max(rBadan(U.badan, y0 - 0.03), rBadan(U.badan, y0 + 0.03)) * U.dalam, z1 = zD + rl, z2 = z1 + rl * 1.75, geser = cl(T * 0.06, 0.02, 0.04);
    telapak(k, "L", L(-geser * 0.4, y0 - 0.005, z1), A(0, -0.1, -1), A(-1, -0.12, -0.12), L(0.75, y0 - 0.55, z1 + 0.15), w);
    telapak(k, "R", L(geser, y0 + 0.012, z2), A(-0.15, -0.25, -1), A(1, 0.08, -0.28), L(-0.75, y0 - 0.55, z2 + 0.15), w);
    k.tangan("L", "santai", { jari: [0.15, 0.15, 0.15, 0.15], jempol: 0.75, sebar: 0 }, w); k.tangan("R", "santai", { jari: [0.28, 0.3, 0.32, 0.34], jempol: 0.75, sebar: 0 }, w);
  }
  window.TanganX = { telapak, jelaga, capBadan, bersedekap };
})();
