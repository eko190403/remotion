/**
 * PUSTAKA ASET 3D EJOOVERSE (lingkungan, terpisah dari karakter)
 * Butuh: THREE (r128) sudah dimuat sebelum file ini.
 * Pakai:  const a = Aset3D.buat('camar');  scene.add(a.obj);  // di loop: a.update(detikBerjalan)
 * Daftar: Aset3D.daftar  -> { kunci: { label, d (jarak kamera ideal), y (tinggi target) } }
 */
(function (G) {
  const T = G.THREE, S = Math.sin, C = Math.cos, PI = Math.PI;
  const col = (c) => new T.Color(c).convertSRGBToLinear();
  const LM = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: col(c) }, o || {}));
  const BM = (c) => new T.MeshBasicMaterial({ color: col(c) });
  const HULL = new T.MeshBasicMaterial({ color: col(0x141414), side: T.BackSide });
  // ob: mesh + garis tepi hitam (inverted hull). s = skala [x,y,z], ol = tebal garis (0 = tanpa)
  const ob = (geo, c, s, ol, mat) => {
    ol = ol === undefined ? 1.06 : ol;
    const m = new T.Group();
    m.add(new T.Mesh(geo, mat || LM(c)));
    if (ol) { const h = new T.Mesh(geo, HULL); h.scale.setScalar(ol); m.add(h); }
    if (s) m.scale.set(s[0], s[1], s[2]);
    return m;
  };
  const sp = (r, c, s, ol, mat) => ob(new T.SphereGeometry(r, 20, 14), c, s, ol, mat);
  const put = (o, x, y, z, p) => { o.position.set(x, y, z); if (p) p.add(o); return o; };

  // ---------- Awan ----------
  function awan(o) {
    const g = new T.Group(), c = o.warna || '#ffffff';
    [[0, 0, 0, .6], [.7, -.05, .1, .45], [-.7, -.08, 0, .5], [.3, .3, 0, .45], [-.3, .35, .1, .4], [1.1, -.15, 0, .3], [-1.1, -.15, 0, .3]]
      .forEach(([x, y, z, r]) => put(sp(r, c, [1, .85, .9]), x, y, z, g));
    let bolt = null;
    if (o.petir) {
      const pts = [[0, -.4], [.12, -.8], [-.05, -1.0], [.15, -1.5], [0, -1.7], [.2, -2.2]].map(([x, y]) => new T.Vector3(x, y, .1));
      bolt = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0), 24, .04, 5), BM('#ffe14d'));
      g.add(bolt);
    }
    return { obj: g, update: (t) => {
      g.position.y = S(t * .7) * .05; g.position.x = S(t * .2) * .3;
      if (bolt) bolt.visible = (t % 3.5) < .18 || ((t % 3.5) > .3 && (t % 3.5) < .4);
    } };
  }

  // ---------- Matahari ----------
  function matahari() {
    const g = new T.Group(), core = sp(.6, '#ffd23f', null, 1.06, BM('#ffd23f')), rays = new T.Group();
    g.add(core); g.add(rays);
    for (let i = 0; i < 12; i++) {
      const r = ob(new T.ConeGeometry(.09, .4, 8), '#ffb703', null, 1.1, BM('#ffb703')), a = i / 12 * PI * 2;
      r.position.set(C(a) * .95, S(a) * .95, 0); r.rotation.z = a - PI / 2; rays.add(r);
    }
    return { obj: g, update: (t) => { rays.rotation.z = t * .3; core.scale.setScalar(1 + S(t * 2) * .03); } };
  }

  // ---------- Bulan & bintang ----------
  function bulan() {
    const g = new T.Group();
    g.add(sp(.6, '#f1f5d9', null, 1.06, BM('#f1f5d9')));
    [[.2, .2, .56, .12], [-.22, -.1, .55, .17], [.25, -.3, .5, .09]].forEach(([x, y, z, r]) => put(sp(r, '#cfd6b0', [1, 1, .3], 0, BM('#cfd6b0')), x, y, z, g));
    const n = 140, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, r = 1.2 + Math.random() * 2.4; pos[i * 3] = C(a) * r; pos[i * 3 + 1] = S(a) * r; pos[i * 3 + 2] = -.5 - Math.random(); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: .06 })); g.add(pts);
    return { obj: g, update: (t) => { pts.material.size = .05 + S(t * 3) * .015; g.rotation.z = S(t * .2) * .05; } };
  }

  // ---------- Camar ----------
  function camarBody() {
    const g = new T.Group();
    put(sp(.14, '#ffffff', [1, .8, 1.9]), 0, 0, 0, g);
    put(sp(.08, '#ffffff'), 0, .07, .25, g);
    put(ob(new T.ConeGeometry(.025, .1, 8), '#f59e0b'), 0, .05, .35, g).rotation.x = PI / 2;
    [-1, 1].forEach((s) => put(sp(.012, '#111111', null, 0), s * .04, .1, .3, g));
    put(ob(new T.ConeGeometry(.07, .2, 6), '#e5e7eb'), 0, 0, -.28, g).rotation.x = -PI / 2;
    g.userData.w = [-1, 1].map((s) => {
      const p = new T.Group(); put(sp(.2, '#ffffff', [1.8, .12, .7], 1.1), s * .28, 0, 0, p);
      const b = new T.Group(); put(sp(.16, '#374151', [1.6, .1, .6], 1.1), s * .25, 0, 0, b); b.position.x = s * .5; p.add(b); p.userData.b = b;
      return put(p, s * .08, .05, 0, g);
    });
    return g;
  }
  const camarUpd = (g, t, a, r, h) => {
    g.position.set(C(a) * r, h + S(t * 2 + a * 3) * .08, S(a) * r); g.rotation.y = -a; g.rotation.z = .15;
    g.userData.w.forEach((p, i) => { const s = i ? 1 : -1; p.rotation.z = s * S(t * 6 + a) * .6; p.userData.b.rotation.z = s * S(t * 6 + a - 1) * .4; });
  };
  function camar(o) {
    const n = o.jumlah || 1, g = new T.Group(), b = [];
    for (let i = 0; i < n; i++) { const c = camarBody(); g.add(c); b.push(c); }
    return { obj: g, update: (t) => b.forEach((c, i) => camarUpd(c, t, t * .7 - i * .22, n > 1 ? 1.5 + (i % 2) * .35 : 1.1, 1 + (n > 1 ? (i % 3) * .15 : 0))) };
  }

  // ---------- Pulau & palem ----------
  function palem(s) {
    const g = new T.Group(), cv = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(.15, .7, 0), new T.Vector3(.3, 1.4, 0));
    g.add(new T.Mesh(new T.TubeGeometry(cv, 12, .07, 8), LM('#8b5a2b')));
    const lv = new T.Group(); lv.position.set(.3, 1.4, 0); g.add(lv);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * PI * 2, d = new T.Vector3(C(a), -.35, S(a)).normalize(), l = ob(new T.ConeGeometry(.12, .9, 6), '#22a352', [1, 1, .25], 1.08);
      l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); l.position.copy(d).multiplyScalar(.45); lv.add(l);
    }
    put(sp(.08, '#5b3a1a'), .05, -.1, .08, lv); put(sp(.08, '#5b3a1a'), -.06, -.12, -.05, lv);
    g.userData.lv = lv; g.scale.setScalar(s); return g;
  }
  function pulau() {
    const g = new T.Group();
    put(ob(new T.CylinderGeometry(1, 1.5, .5, 24), '#e8c985'), 0, .25, 0, g);
    put(sp(.85, '#e8c985', [1, .45, 1], 1.04), 0, .5, 0, g);
    const p = [put(palem(1), .15, .7, 0, g), put(palem(.8), -.55, .62, .3, g)]; p[1].rotation.y = 2.5;
    return { obj: g, update: (t) => p.forEach((q, i) => { q.userData.lv.rotation.z = S(t * 1.5 + i) * .05; q.rotation.z = S(t + i) * .02; }) };
  }

  // ---------- Laut ----------
  function laut(o) {
    const w = o.lebar || 8, geo = new T.PlaneGeometry(w, w, 64, 64); geo.rotateX(-PI / 2);
    const base = geo.attributes.position.array.slice();
    const m = new T.Mesh(geo, LM(o.warna || '#2b8fd6', { flatShading: true, transparent: true, opacity: .93 }));
    return { obj: m, update: (t) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, S(x * 1.2 + t * 1.4) * .12 + C(z * 1.5 + t * 1.1) * .1 + S((x + z) * .6 + t * .8) * .08); }
      p.needsUpdate = true; geo.computeVertexNormals();
    } };
  }

  // ---------- Lumba-lumba / paus (melompat) ----------
  function hewan(paus) {
    const o = new T.Group(), h = new T.Group(); o.add(h); o.rotation.y = PI / 2;
    const c = paus ? '#475569' : '#7aa7c7', L = paus ? 1.6 : .9;
    put(sp(.3 * L, c, [1, .8, 2.3]), 0, 0, 0, h);
    put(sp(.2 * L, '#e2e8f0', [.9, .5, 1.8], 0), 0, -.12 * L, .05 * L, h);
    put(sp(.18 * L, c, [2, .2, .8]), 0, .02, -.85 * L, h);
    put(ob(new T.ConeGeometry(.1 * L, .3 * L, 6), c), 0, .26 * L, -.1 * L, h).rotation.x = -.5;
    [-1, 1].forEach((s) => { put(sp(.035 * L, '#111111', null, 0), s * .2 * L, .1 * L, .5 * L, h); put(sp(.12 * L, c, [.4, .2, 1.3], 1.1), s * .26 * L, -.15 * L, .25 * L, h); });
    if (!paus) put(ob(new T.ConeGeometry(.07, .35, 8), c), 0, -.02, .75 * L, h).rotation.x = PI / 2;
    return { obj: o, update: (t) => {
      const per = paus ? 4 : 3, u = (t % per) / per;
      o.position.set((u - .5) * 3.2, -.5 + S(PI * u) * (paus ? 1.1 : 1.3), 0);
      h.rotation.x = -C(PI * u) * .9; h.children[2].rotation.x = S(t * 8) * .25;
    } };
  }

  // ---------- Bendera Jolly Roger ----------
  function bendera() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 170;
    const k = cv.getContext('2d');
    k.fillStyle = '#111'; k.fillRect(0, 0, 256, 170);
    k.strokeStyle = '#f5f5f5'; k.lineWidth = 12; k.lineCap = 'round';
    k.beginPath(); k.moveTo(60, 125); k.lineTo(196, 155); k.moveTo(196, 125); k.lineTo(60, 155); k.stroke();
    k.fillStyle = '#f5f5f5'; k.beginPath(); k.arc(128, 75, 34, 0, PI * 2); k.fill(); k.fillRect(110, 95, 36, 20);
    k.fillStyle = '#111'; [[116, 70], [140, 70]].forEach(([a, b]) => { k.beginPath(); k.arc(a, b, 8, 0, PI * 2); k.fill(); });
    k.fillRect(125, 82, 6, 8);
    const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding;
    const geo = new T.PlaneGeometry(1.8, 1.2, 30, 20), base = geo.attributes.position.array.slice(), g = new T.Group();
    g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })));
    put(ob(new T.CylinderGeometry(.04, .04, 2.6, 8), '#6b4423'), -.9, -.5, 0, g);
    return { obj: g, update: (t) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3] + .9; p.setZ(i, S(x * 4 - t * 5) * .08 * x); }
      p.needsUpdate = true;
    } };
  }

  // ---------- Peti harta ----------
  function peti() {
    const g = new T.Group();
    put(ob(new T.BoxGeometry(1, .5, .6), '#8b5a2b', null, 1.04), 0, .25, 0, g);
    put(ob(new T.BoxGeometry(1.04, .08, .64), '#fbbf24', null, 1.04, BM('#d4a017')), 0, .5, 0, g);
    put(sp(.42, '#ffd23f', [1.1, .35, .65], 1.03, BM('#ffd23f')), 0, .5, 0, g);
    const lid = new T.Group(); lid.position.set(0, .52, -.3); g.add(lid);
    put(ob(new T.BoxGeometry(1.04, .16, .64), '#a06a35', null, 1.04), 0, .08, .3, lid);
    put(ob(new T.BoxGeometry(.12, .2, .1), '#fbbf24', null, 1.1, BM('#d4a017')), 0, .02, .62, lid);
    const coins = [0, 1, 2, 3, 4].map((i) => put(sp(.06, '#ffd23f', [1, .25, 1], 1.1, BM('#ffd23f')), (i - 2) * .15, .7, 0, g));
    return { obj: g, update: (t) => {
      lid.rotation.x = -(.7 + .5 * S(t * 1.2));
      coins.forEach((c, i) => { c.position.y = .68 + Math.max(0, S(t * 2 + i * 1.3)) * .25; c.rotation.y = t * 4 + i; });
    } };
  }

  // ======== Tambahan v2 ========
  function mercusuar() {
    const g = new T.Group(), rs = [.665, .585, .51];
    put(ob(new T.CylinderGeometry(.45, .7, 2.4, 20), '#f8fafc'), 0, 1.2, 0, g);
    [.5, 1.2, 1.9].forEach((y, i) => put(ob(new T.CylinderGeometry(rs[i], rs[i], .3, 20), '#dc2626', null, 1.03), 0, y, 0, g));
    put(ob(new T.CylinderGeometry(.5, .5, .12, 20), '#374151'), 0, 2.46, 0, g);
    const lamp = put(sp(.28, '#fff3b0', null, 1.05, BM('#fff3b0')), 0, 2.7, 0, g);
    put(ob(new T.ConeGeometry(.42, .4, 20), '#dc2626'), 0, 3.15, 0, g);
    const beam = new T.Mesh(new T.ConeGeometry(.5, 3, 16, 1, true), new T.MeshBasicMaterial({ color: col('#fff7b0'), transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false }));
    const bg = new T.Group(); beam.rotation.z = PI / 2; beam.position.x = 1.5; bg.add(beam); bg.position.y = 2.7; g.add(bg);
    return { obj: g, update: (t) => { bg.rotation.y = t * 1.2; lamp.scale.setScalar(1 + S(t * 6) * .05); } };
  }
  function meriam() {
    const g = new T.Group(), b = new T.Group(); g.add(b); b.position.y = .55;
    put(ob(new T.CylinderGeometry(.18, .25, 1.2, 16), '#374151'), 0, 0, 0, b).rotation.x = PI / 2 - .15;
    put(sp(.25, '#374151'), 0, 0, -.55, b);
    put(ob(new T.BoxGeometry(.8, .18, 1.1), '#8b5a2b', null, 1.04), 0, .2, 0, g);
    [-1, 1].forEach((s) => put(ob(new T.CylinderGeometry(.32, .32, .12, 16), '#6b4423'), s * .42, .32, 0, g).rotation.z = PI / 2);
    const sm = [0, 1, 2, 3].map(() => { const m = sp(.15, '#d1d5db', null, 0); g.add(m); return m; });
    return { obj: g, update: (t) => {
      const u = (t % 3) / 3; b.position.z = -(u < .12 ? (1 - u / .12) * .25 : 0);
      sm.forEach((m, i) => { const k = Math.max(0, u - .05 - i * .04) * 3; m.visible = u < .6 && k > 0; m.position.set(0, .65 + k * .4, .9 + k * 1.2); m.scale.setScalar(.4 + k * 1.5); });
    } };
  }
  function tong() {
    const g = new T.Group(), pts = [[.4, 0], [.5, .2], [.56, .5], [.5, .8], [.4, 1]].map(([x, y]) => new T.Vector2(x, y));
    g.add(ob(new T.LatheGeometry(pts, 24), '#8b5a2b', null, 1.04));
    put(ob(new T.CylinderGeometry(.4, .4, .04, 24), '#a06a35', null, 1.03), 0, 1, 0, g);
    [.15, .85].forEach((y) => put(ob(new T.TorusGeometry(.5, .03, 8, 24), '#374151', null, 1.1), 0, y, 0, g).rotation.x = PI / 2);
    put(sp(.07, '#fbbf24'), 0, .45, .58, g);
    return { obj: g, update: (t) => { g.rotation.z = S(t * 1.3) * .04; } };
  }
  function jangkar() {
    const g = new T.Group(), c = '#4b5563';
    put(ob(new T.CylinderGeometry(.07, .07, 1.8, 10), c), 0, 0, 0, g);
    put(ob(new T.TorusGeometry(.17, .045, 8, 16), c), 0, 1.07, 0, g);
    put(ob(new T.CylinderGeometry(.06, .06, 1, 10), c), 0, .6, 0, g).rotation.z = PI / 2;
    put(ob(new T.TorusGeometry(.65, .07, 8, 20, PI), c), 0, -.25, 0, g).rotation.z = PI;
    [-1, 1].forEach((s) => put(ob(new T.ConeGeometry(.17, .38, 4), c), s * .65, -.22, 0, g).rotation.z = -s * .2);
    return { obj: g, update: (t) => { g.rotation.z = S(t) * .15; } };
  }
  function kemudi() {
    const g = new T.Group(), w = new T.Group(); g.add(w);
    w.add(ob(new T.TorusGeometry(.7, .07, 10, 32), '#8b5a2b'));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * PI; put(ob(new T.CylinderGeometry(.04, .04, 1.6, 8), '#a06a35', null, 1.1), 0, 0, 0, w).rotation.z = a;
      [1, -1].forEach((d) => put(sp(.07, '#a06a35', null, 1.1), -S(a) * .82 * d, C(a) * .82 * d, 0, w));
    }
    put(sp(.15, '#6b4423'), 0, 0, 0, w);
    return { obj: g, update: (t) => { w.rotation.z = S(t * .8) * 1.5; } };
  }
  function kompas() {
    const g = new T.Group(), n = new T.Group();
    put(ob(new T.CylinderGeometry(.7, .7, .14, 32), '#d4a017', null, 1.04), 0, 0, 0, g);
    put(ob(new T.CylinderGeometry(.6, .6, .16, 32), '#fff7e0', null, 0), 0, .01, 0, g);
    [[0, -.5], [0, .5], [.5, 0], [-.5, 0]].forEach(([x, z]) => put(ob(new T.BoxGeometry(.05, .02, .12), '#111111', null, 0), x, .1, z, g));
    put(ob(new T.ConeGeometry(.08, .5, 4), '#dc2626'), 0, .1, .25, n).rotation.x = PI / 2;
    put(ob(new T.ConeGeometry(.08, .5, 4), '#f8fafc'), 0, .1, -.25, n).rotation.x = -PI / 2;
    put(sp(.06, '#374151', null, 0), 0, .12, 0, n); g.add(n); g.rotation.x = 1.2;
    return { obj: g, update: (t) => { n.rotation.y = S(t * 1.2) * 1.2 + S(t * 7) * .05; } };
  }
  function peta() {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 220; const k = cv.getContext('2d');
    k.fillStyle = '#f3dfae'; k.fillRect(0, 0, 320, 220); k.strokeStyle = '#8b5a2b'; k.lineWidth = 6; k.strokeRect(4, 4, 312, 212);
    k.fillStyle = '#c9a86a'; k.beginPath(); k.moveTo(60, 150); k.quadraticCurveTo(80, 70, 150, 90); k.quadraticCurveTo(220, 60, 250, 130); k.quadraticCurveTo(200, 190, 120, 175); k.closePath(); k.fill(); k.lineWidth = 3; k.stroke();
    k.setLineDash([8, 8]); k.strokeStyle = '#5b3a1a'; k.beginPath(); k.moveTo(90, 150); k.bezierCurveTo(120, 100, 170, 160, 200, 110); k.stroke(); k.setLineDash([]);
    k.strokeStyle = '#dc2626'; k.lineWidth = 8; k.lineCap = 'round'; k.beginPath(); k.moveTo(190, 100); k.lineTo(212, 122); k.moveTo(212, 100); k.lineTo(190, 122); k.stroke();
    const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding;
    const geo = new T.PlaneGeometry(1.6, 1.1, 20, 10), base = geo.attributes.position.array.slice(), g = new T.Group();
    g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })));
    [-1, 1].forEach((s) => put(ob(new T.CylinderGeometry(.07, .07, 1.2, 10), '#a06a35'), s * .8, 0, 0, g));
    return { obj: g, update: (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, S(base[i * 3] * 3 + t * 2) * .05 + base[i * 3] * base[i * 3] * .1); p.needsUpdate = true; g.rotation.y = S(t * .5) * .3; } };
  }
  function sekoci() {
    const g = new T.Group(), b = new T.Group(); g.add(b);
    put(ob(new T.SphereGeometry(.8, 24, 12, 0, PI * 2, PI / 2, PI / 2), '#a06a35', [1, .7, 2.2], 1.03, LM('#a06a35', { side: T.DoubleSide })), 0, 0, 0, b);
    [-.4, .4].forEach((z) => put(ob(new T.BoxGeometry(1.2, .08, .18), '#6b4423', null, 1.05), 0, -.1, z, b));
    const oars = [-1, 1].map((s) => { const o = new T.Group(); put(ob(new T.CylinderGeometry(.03, .03, 1.4, 8), '#8b5a2b', null, 1.1), s * .5, 0, 0, o).rotation.z = s * 1.1; put(sp(.12, '#a06a35', [.3, 1, 1.4], 1.05), s * 1.05, -.45, 0, o); o.position.set(s * .5, .15, 0); return o; });
    oars.forEach((o) => { o.children.forEach((c) => c.position.x -= o.position.x); b.add(o); });
    return { obj: g, update: (t) => { b.position.y = S(t * 1.4) * .08; b.rotation.z = S(t * 1.1) * .06; b.rotation.x = C(t * .9) * .04; oars.forEach((o, i) => o.rotation.y = S(t * 2 + i * PI) * .3); } };
  }
  function ikanBody(c) {
    const g = new T.Group(); put(sp(.1, c, [.6, .9, 1.6]), 0, 0, 0, g);
    const tl = put(ob(new T.ConeGeometry(.08, .14, 4), c, [1, 1, .3]), 0, 0, -.2, g); tl.rotation.x = -PI / 2; g.userData.t = tl;
    [-1, 1].forEach((s) => put(sp(.018, '#111111', null, 0), s * .06, .03, .12, g)); return g;
  }
  function ikan() {
    const g = new T.Group(), fs = [...Array(14)].map((_, i) => { const f = ikanBody(['#fb923c', '#38bdf8', '#fde047'][i % 3]); g.add(f); return f; });
    return { obj: g, update: (t) => fs.forEach((f, i) => { const a = t * .8 + i * .45, r = 1 + (i % 3) * .3; f.position.set(C(a) * r, .2 + S(t + i) * .3 + (i % 4) * .2, S(a) * r); f.rotation.y = -a; f.userData.t.rotation.y = S(t * 12 + i) * .6; }) };
  }
  function ubur() {
    const g = new T.Group(), d = new T.Group(), geo = new T.SphereGeometry(.5, 24, 12, 0, PI * 2, 0, PI / 2);
    d.add(new T.Mesh(geo, new T.MeshLambertMaterial({ color: col('#f9a8d4'), transparent: true, opacity: .8, side: T.DoubleSide })));
    const h = new T.Mesh(geo, HULL); h.scale.setScalar(1.05); d.add(h); g.add(d);
    const ts = [...Array(8)].map((_, i) => { const a = i / 8 * PI * 2; return { a, ch: [...Array(5)].map((_, k) => put(sp(.05 - k * .005, '#f472b6', null, 0), C(a) * .35, -.1 - k * .14, S(a) * .35, g)) }; });
    return { obj: g, update: (t) => {
      d.scale.set(1 + S(t * 3) * .08, 1 - S(t * 3) * .12, 1 + S(t * 3) * .08); g.position.y = S(t * 1.2) * .25;
      ts.forEach(({ a, ch }, i) => ch.forEach((m, k) => { m.position.x = C(a) * .35 + S(t * 3 - k * .7 + i) * .06 * k; m.position.z = S(a) * .35 + C(t * 2.5 - k * .7 + i) * .06 * k; }));
    } };
  }
  function kepiting() {
    const g = new T.Group(), c = '#e0452b'; put(sp(.4, c, [1.4, .55, 1]), 0, .35, 0, g);
    [-1, 1].forEach((s) => { put(sp(.04, '#111111', null, 0), s * .2, .7, .3, g); put(ob(new T.CylinderGeometry(.015, .015, .15, 6), c, null, 0), s * .2, .62, .3, g); });
    const cl = [-1, 1].map((s) => { const a = new T.Group(); put(sp(.14, c, [1, .8, 1.2]), 0, 0, 0, a); put(ob(new T.ConeGeometry(.08, .2, 6), c), s * .08, 0, .2, a).rotation.x = PI / 2; return put(a, s * .7, .5, .4, g); });
    const lg = []; [-1, 1].forEach((s) => [-.15, .05, .25].forEach((z, i) => { const l = put(ob(new T.CylinderGeometry(.03, .03, .5, 6), c, null, 0), s * .6, .2, z - .05, g); lg.push([l, s, i]); }));
    return { obj: g, update: (t) => { g.position.x = S(t * .8) * 1.2; cl.forEach((a, i) => a.rotation.z = S(t * 4 + i * PI) * .4); lg.forEach(([l, s, i]) => l.rotation.z = s * (1 + S(t * 10 + i * 2) * .25)); } };
  }
  function kraken() {
    const g = new T.Group(), mt = put(sp(.7, '#7c3aed', [1, 1.25, 1]), 0, 1.2, 0, g);
    [-1, 1].forEach((s) => { put(sp(.17, '#ffffff', null, 0), s * .28, 1.3, .55, g); put(sp(.08, '#111111', null, 0), s * .28, 1.3, .69, g); });
    const te = [...Array(7)].map(() => { const m = new T.Mesh(new T.BufferGeometry(), LM('#8b5cf6')); g.add(m); return m; });
    return { obj: g, update: (t) => {
      mt.position.y = 1.2 + S(t * 1.2) * .12;
      te.forEach((m, i) => { m.geometry.dispose(); const a = i / 7 * PI * 2 + S(t * .5) * .2, pts = [];
        for (let k = 0; k < 7; k++) { const u = k / 6, rr = .45 + u * (1.1 + S(t * 1.5 + i) * .25), y = mt.position.y - .5 + S(u * PI * 1.3 + t * 2 + i) * .35 * u - u * .9; pts.push(new T.Vector3(C(a) * rr, Math.max(.03, y), S(a) * rr * .7)); }
        m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .09, 8); });
    } };
  }
  function pelangi() {
    const g = new T.Group();
    ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#6366f1', '#a855f7'].forEach((c, i) => g.add(new T.Mesh(new T.TorusGeometry(1.9 - i * .17, .09, 8, 48, PI), BM(c))));
    [-1, 1].forEach((s) => { put(sp(.4, '#ffffff', [1.3, .8, .8]), s * 1.65, 0, 0, g); put(sp(.3, '#ffffff', [1.3, .8, .8]), s * 1.3, -.05, .15, g); });
    return { obj: g, update: (t) => { g.rotation.y = S(t * .4) * .25; } };
  }
  function hujan() {
    const g = new T.Group(), a = awan({ warna: '#566070' }), h = new T.Group(); h.add(a.obj); h.position.y = 2.7; g.add(h);
    const n = 500, base = new Float32Array(n * 3), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { base[i * 3] = (Math.random() - .5) * 3; base[i * 3 + 1] = Math.random() * 2.5; base[i * 3 + 2] = (Math.random() - .5) * 2; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.add(new T.Points(geo, new T.PointsMaterial({ color: 0x7dd3fc, size: .05 })));
    return { obj: g, update: (t) => { a.update(t); for (let i = 0; i < n; i++) { pos[i * 3] = base[i * 3]; pos[i * 3 + 1] = (((base[i * 3 + 1] - t * 3) % 2.5) + 2.5) % 2.5; pos[i * 3 + 2] = base[i * 3 + 2]; } geo.attributes.position.needsUpdate = true; } };
  }
  function layar() {
    const g = new T.Group();
    put(ob(new T.CylinderGeometry(.06, .08, 3.2, 10), '#6b4423'), 0, 1.6, 0, g);
    put(ob(new T.CylinderGeometry(.04, .04, 2, 8), '#6b4423'), 0, 2.8, 0, g).rotation.z = PI / 2;
    const geo = new T.PlaneGeometry(1.8, 1.7, 20, 12), base = geo.attributes.position.array.slice();
    const m = new T.Mesh(geo, LM('#f5ecd0', { side: T.DoubleSide })); m.position.set(0, 1.9, .05); g.add(m);
    return { obj: g, update: (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] / .9, y = base[i * 3 + 1] / .85; p.setZ(i, .4 * (1 - x * x) * (1 - y * y * .5) * (1 + S(t * 1.5) * .25)); } p.needsUpdate = true; geo.computeVertexNormals(); g.rotation.y = S(t * .4) * .15; } };
  }
  function lentera() {
    const g = new T.Group(), sw = new T.Group(); g.add(sw); sw.position.y = 1.4;
    put(ob(new T.TorusGeometry(.2, .03, 8, 16, PI), '#374151', null, 1.1), 0, 0, 0, sw);
    const b = put(new T.Group(), 0, -.9, 0, sw);
    put(ob(new T.CylinderGeometry(.3, .35, .12, 12), '#374151'), 0, 0, 0, b);
    put(ob(new T.CylinderGeometry(.3, .3, .55, 12), '#fde68a', null, 1.03, LM('#fde68a', { transparent: true, opacity: .55 })), 0, .33, 0, b);
    put(ob(new T.ConeGeometry(.36, .25, 12), '#374151'), 0, .75, 0, b);
    const fl = put(ob(new T.ConeGeometry(.12, .35, 8), '#fb923c', null, 1.1, BM('#ff9a3c')), 0, .3, 0, b);
    const gl = put(new T.Mesh(new T.SphereGeometry(.55, 16, 12), new T.MeshBasicMaterial({ color: col('#ffd27a'), transparent: true, opacity: .2, depthWrite: false })), 0, .35, 0, b);
    return { obj: g, update: (t) => { sw.rotation.z = S(t * 1.3) * .12; const f = 1 + S(t * 14) * .12 + S(t * 23) * .08; fl.scale.set(f, 1 / f * 1.05, f); gl.material.opacity = .18 + S(t * 9) * .04; } };
  }
  function burung_beo() {
    const g = new T.Group();
    put(ob(new T.CylinderGeometry(.04, .04, 1.2, 8), '#8b5a2b', null, 1.1), 0, 0, 0, g).rotation.z = PI / 2;
    const b = new T.Group(); put(b, 0, .28, 0, g);
    put(sp(.11, '#e11d2e', [1, 1.25, 1]), 0, 0, 0, b); const hd = put(sp(.075, '#e11d2e'), 0, .17, .03, b);
    put(ob(new T.ConeGeometry(.03, .07, 10), '#fbbf24'), 0, -.01, .08, hd).rotation.x = PI / 2;
    [-1, 1].forEach((s) => { put(sp(.018, '#ffffff', null, 0), s * .045, .02, .06, hd); put(sp(.009, '#111111', null, 0), s * .047, .02, .075, hd); });
    put(ob(new T.ConeGeometry(.05, .3, 8), '#2563eb'), 0, -.22, -.06, b).rotation.x = PI + .35;
    const w = [-1, 1].map((s) => { const p = new T.Group(); put(sp(.09, '#16a34a', [.25, 1.3, .6]), 0, -.06, 0, p); return put(p, s * .1, .03, 0, b); });
    return { obj: g, update: (t) => { hd.rotation.z = S(t * 1.5) * .25; hd.rotation.y = S(t * .9) * .5; b.rotation.y = S(t * .5) * .4; w.forEach((p, i) => p.rotation.z = (i ? -1 : 1) * (.2 + Math.pow(Math.max(0, S(t * 2.2)), 10) * .9)); } };
  }

  const L = {
    awan: { label: 'Awan', d: 5, y: 0, make: (o) => awan(o) },
    awan_badai: { label: 'Awan badai + petir', d: 6, y: -.6, make: (o) => awan(Object.assign({ warna: '#566070', petir: true }, o)) },
    matahari: { label: 'Matahari', d: 4.5, y: 0, make: () => matahari() },
    bulan: { label: 'Bulan & bintang', d: 6, y: 0, make: () => bulan() },
    camar: { label: 'Camar (1 ekor)', d: 4.5, y: 1, make: (o) => camar(o) },
    kawanan_camar: { label: 'Kawanan camar', d: 6, y: 1.1, make: (o) => camar(Object.assign({ jumlah: 7 }, o)) },
    pulau: { label: 'Pulau & palem', d: 5, y: .8, make: () => pulau() },
    laut: { label: 'Laut & ombak', d: 9, y: 0, make: (o) => laut(o) },
    lumba: { label: 'Lumba-lumba melompat', d: 6, y: .5, make: () => hewan(false) },
    paus: { label: 'Paus melompat', d: 7, y: .5, make: () => hewan(true) },
    bendera: { label: 'Bendera Jolly Roger', d: 4.5, y: .3, make: () => bendera() },
    peti: { label: 'Peti harta', d: 3.5, y: .5, make: () => peti() }
    ,mercusuar: { label: 'Mercusuar', d: 9, y: 1.6, make: () => mercusuar() },
    meriam: { label: 'Meriam + asap', d: 4.5, y: .5, make: () => meriam() },
    tong_rum: { label: 'Tong rum', d: 3.5, y: .5, make: () => tong() },
    jangkar: { label: 'Jangkar', d: 4.5, y: .1, make: () => jangkar() },
    kemudi: { label: 'Kemudi kapal', d: 4, y: 0, make: () => kemudi() },
    kompas: { label: 'Kompas', d: 3.5, y: 0, make: () => kompas() },
    peta_harta: { label: 'Peta harta', d: 4, y: 0, make: () => peta() },
    sekoci: { label: 'Sekoci (perahu dayung)', d: 6, y: .3, make: () => sekoci() },
    ikan: { label: 'Kawanan ikan', d: 5, y: .6, make: () => ikan() },
    ubur_ubur: { label: 'Ubur-ubur', d: 4, y: 0, make: () => ubur() },
    kepiting: { label: 'Kepiting', d: 4.5, y: .4, make: () => kepiting() },
    kraken: { label: 'Kraken', d: 8, y: 1.2, make: () => kraken() },
    pelangi: { label: 'Pelangi', d: 7, y: .7, make: () => pelangi() },
    hujan: { label: 'Hujan + awan', d: 7, y: 1.2, make: () => hujan() },
    layar: { label: 'Layar & tiang', d: 6, y: 1.5, make: () => layar() },
    lentera: { label: 'Lentera', d: 3.5, y: .8, make: () => lentera() },
    burung_beo: { label: 'Beo bertengger', d: 3.5, y: .2, make: () => burung_beo() }
  };
  G.Aset3D = { daftar: L, buat: (k, o) => L[k].make(o || {}) };
})(window);