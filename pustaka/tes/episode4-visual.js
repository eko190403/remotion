/* ==========================================================================
   EPISODE 4 — VISUAL 3D TAMBAHAN (patroli, auditor, meja, buku besar, koin, logo)
   Dimuat SETELAH animasi_ep4.js + skrip aset Episode 4 di Kapal_Bajak_Laut_3D.html.
   Karakter diambil dari rig karakter-3d (Karakter3D di bawah = port dari karakter-3d.html).
   Semua gerak dihitung dari waktu audio narator (deterministik, aman untuk seek).
   ========================================================================== */
(() => {
  "use strict";
  if (typeof THREE === "undefined" || typeof EjooverseCharacter === "undefined" ||
      typeof ship === "undefined" || typeof scene === "undefined") {
    console.error("Episode4Visual: THREE / EjooverseCharacter / ship belum tersedia."); return;
  }
  const T3 = THREE, V = T3.Vector3, E = EjooverseCharacter, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const angLerp = (a, b, k) => { const d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * k; };
  const faceTo = (dx, dz) => Math.atan2(dx, dz);
  const DK = typeof DECK === "number" ? DECK : 1.3;
  const TZ = -6.4, TOP = DK + 1.07;                       // meja kontrak (koordinat lokal kapal)
  const audioEl = () => document.getElementById("vo-narator");
  const hostT = () => (typeof T === "number" ? T : 0);
  const mat = (c, r = .7, m = 0, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o || {}));
  const box = (w, h, d, m, x = 0, y = 0, z = 0, par) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; if (par) par.add(o); return o; };
  const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, par, seg = 12) => { const o = new T3.Mesh(new T3.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = true; if (par) par.add(o); return o; };
  const cvTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; t.userData = { c }; return t; };

  /* ---------- Benda baru untuk rig 2D (dipakai tangan karakter 3D) ---------- */
  E.PROPS.stempel_sita = () => `
    <rect x="-9" y="-34" width="18" height="7" rx="3.5" fill="#6D3028" stroke="#141414" stroke-width="2"/>
    <rect x="-3.5" y="-28" width="7" height="16" fill="#8D6E63" stroke="#141414" stroke-width="2"/>
    <rect x="-17" y="-13" width="34" height="13" rx="3" fill="#C62828" stroke="#141414" stroke-width="2.6"/>
    <rect x="-13" y="-1" width="26" height="5" rx="1.5" fill="#7F1414" stroke="#141414" stroke-width="1.6"/>`;
  E.PROPS.dokumen_tebal = () => `
    <rect x="-20" y="-20" width="44" height="54" fill="#CDBB8C" stroke="#141414" stroke-width="2.4"/>
    <rect x="-23" y="-23" width="44" height="54" fill="#E4D5AA" stroke="#141414" stroke-width="2.4"/>
    <rect x="-26" y="-26" width="44" height="54" fill="#F3E8C8" stroke="#141414" stroke-width="2.4"/>
    <path d="M -20 -14 L 12 -14 M -20 -6 L 12 -6 M -20 2 L 6 2 M -20 10 L 12 10" stroke="#6D5A3A" stroke-width="2" stroke-linecap="round"/>
    <rect x="-8" y="16" width="22" height="9" fill="#C62828" stroke="#141414" stroke-width="1.6"/>`;

  /* =====================================================================
     KARAKTER 3D — port dari karakter-3d.html (build + frame), jadi pabrik
     ===================================================================== */
  const S = .01, G = 128;
  const BLK = new T3.MeshBasicMaterial({ color: new T3.Color(0x141414).convertSRGBToLinear() });
  const texFrom = (c) => { const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; };
  const rast = (inner, x, y, w, h, px) => new Promise((res) => {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${px}" height="${Math.round(px * h / w)}">${inner}</svg>`;
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); res(c); };
    im.onerror = () => res(null);
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  });
  const uvMap = (g, fx) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = fx(p.getX(i) / S, p.getY(i) / S); uv.setXY(i, a[0], a[1]); } uv.needsUpdate = true; return g; };
  const decal = (side) => new T3.MeshLambertMaterial({ transparent: true, alphaTest: .04, side: side || T3.FrontSide });
  const setTex = (m, c) => { if (!c) return; if (m.map) m.map.dispose(); m.map = texFrom(c); m.needsUpdate = true; };
  const ARM = /<path d="M\s*(-?[\d.]+)\s+(-?[\d.]+)\s+Q\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)"\s+stroke="#141414"\s+stroke-width="5\.5"[^>]*\/>/g;
  const HND = /<circle cx="(-?[\d.]+)"\s+cy="(-?[\d.]+)"\s+r="6(?:\.5)?"\s+fill="#141414"\s*\/>/g;
  const parseArms = (s) => { const arms = [], hands = []; const rest = s.replace(ARM, (m, ...a) => { arms.push(a.slice(0, 6).map(Number)); return ""; }).replace(HND, (m, x, y) => { hands.push([+x, +y]); return ""; }); return { arms, hands, rest }; };
  const kill = (o) => o.traverse((n) => { if (n.geometry) n.geometry.dispose(); });
  const PUCAT = new T3.Color(0xdcebe6).convertSRGBToLinear(), tmpC = new T3.Color();

  function Karakter3D(opt) {
    const st = { e: "kalem", p: "idle", m: "napas", b: "", bk: "", f: "", tE: 0, fT: performance.now() / 1000, pucat: 0, talk: false };
    const root = new T3.Group(), ch = new T3.Group(); root.add(ch); root.scale.setScalar(opt.scale || .95);
    const Pt = (x, y, z = 0) => new V(x * S, (G - y) * S, z * S);
    const tube = (pts, r, m) => new T3.Mesh(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(pts[0], pts[1], pts[2]), 14, r * S, 6), m);
    const addTube = (pts, m, r) => { const o = tube(pts, r, m); ch.add(o); return o; };
    let K = {}, ver = 0, tPropLast = -9;

    function build() {
      while (ch.children.length) { const c = ch.children[0]; ch.remove(c); kill(c); }
      const o = E.OUTFITS[opt.outfit], w = o.bodyWidth, h = o.bodyHeight, ww = o.waistWidth || w;
      const legLen = o.legLength || (G - h), neck = o.neck == null ? 8 : o.neck;
      const skin = o.skin || "#FFFFFF", shoe = o.shoe || "#141414", limb = o.limbColor || null;
      const D = Math.max(10, Math.min(w, 60) * .42), headY = -(44 + neck) + 4, hipX = Math.max(10, ww * .26);
      K = { o, w, h, ww, legLen, neck, D, headY, hipX, ver: ++ver, faceKey: "", propKey: "", propBusy: false };
      const X0 = -w / 2 - 45, Wt = w + 90, Y0 = -10, Hh = h + 20;
      const bm = decal(T3.FrontSide);
      const bg = uvMap(new T3.SphereGeometry(w / 2 * .98 * S, 32, 24), (x, y) => [(x - X0) / Wt, 1 - ((h / 2 - y) - Y0) / Hh]);
      bg.scale(1, h / w * .98, D / (w / 2 * .98));
      uvMap(bg, (x, y) => [(x - X0) / Wt, 1 - ((h / 2 - y / (h / w * .98)) - Y0) / Hh]);
      K.bodyG = new T3.Group(); ch.add(K.bodyG);
      const bmesh = new T3.Mesh(bg, bm); bm.side = T3.DoubleSide; K.bodyG.add(bmesh);
      const slab = new T3.Mesh(new T3.PlaneGeometry(Wt * S, Hh * S), bm); slab.position.set((X0 + Wt / 2) * S, -(Y0 + Hh / 2 - h / 2) * S, 0); K.bodyG.add(slab);
      K.neckM = new T3.Mesh(new T3.CylinderGeometry(3.5 * S, 3.5 * S, (neck + 6) * S, 8), BLK); ch.add(K.neckM);
      const hp = new T3.Group(); ch.add(hp); K.hp = hp; const hc = new T3.Group(); hc.position.y = 40 * S; hp.add(hc); K.hc = hc;
      K.headCol = new T3.MeshLambertMaterial(); K.headCol.color.set(o.headFill || "#FFFFFF").convertSRGBToLinear();
      hc.add(new T3.Mesh(new T3.SphereGeometry(44 * S, 48, 32), K.headCol));
      hc.add(new T3.Mesh(new T3.SphereGeometry(44 * S * 1.055, 32, 24), new T3.MeshBasicMaterial({ color: new T3.Color(0x141414).convertSRGBToLinear(), side: T3.BackSide })));
      const hu = (x, y) => [(x + 70) / 140, (y + 70) / 140];
      K.faceMat = decal(); K.backMat = decal(); K.gearMat = decal(T3.DoubleSide);
      hc.add(new T3.Mesh(uvMap(new T3.SphereGeometry(44.6 * S, 48, 32, 0, PI), hu), K.faceMat));
      hc.add(new T3.Mesh(uvMap(new T3.SphereGeometry(44.6 * S, 48, 32, PI, PI), hu), K.backMat));
      hc.add(new T3.Mesh(new T3.PlaneGeometry(140 * S, 140 * S), K.gearMat));
      K.legs = [0, 1].map(() => ({ tube: null, shoe: new T3.Mesh(new T3.SphereGeometry(8 * S, 16, 12), new T3.MeshLambertMaterial({ color: new T3.Color(o.barefoot ? skin : shoe).convertSRGBToLinear() })) }));
      K.legs.forEach((l) => { l.shoe.scale.set(.9, .6, 1.7); ch.add(l.shoe); });
      K.legMat = o.barefoot ? new T3.MeshLambertMaterial({ color: new T3.Color(skin).convertSRGBToLinear() }) : BLK;
      K.armMat = limb ? new T3.MeshLambertMaterial({ color: new T3.Color(limb).convertSRGBToLinear() }) : BLK;
      K.hands = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(6.5 * S, 14, 10), K.armMat); m.visible = false; ch.add(m); return m; });
      K.armMeshes = [];
      K.propMat = decal(T3.DoubleSide); K.propMesh = new T3.Mesh(new T3.PlaneGeometry(220 * S, 220 * S), K.propMat);
      K.propMesh.position.set(0, 0, (D + 12) * S); K.propMesh.visible = false; ch.add(K.propMesh);
      const at = (o.atributBawaan || []).filter((k) => E.ATRIBUT[k] && E.ATRIBUT[k].lapis === "badan").map((k) => E.ATRIBUT[k].render(w, h)).join("");
      let inner = ""; try { inner = o.renderBody(w, h, o, 0, "napas", 1) + at; } catch (e) {}
      const v = K.ver; rast(inner, X0, Y0, Wt, Hh, 640).then((c) => { if (v === K.ver) setTex(bm, c); });
    }

    function faceTex(blink) {
      const o = K.o, ex = E.EXPRESSIONS[st.e], reda = ex.reda && st.tE >= (ex.lamaMelotot || .5);
      const key = st.e + blink + reda; if (key === K.faceKey) return; K.faceKey = key;
      const ats = (o.atributBawaan || []).map((k) => E.ATRIBUT[k]).filter(Boolean);
      const A = (l) => ats.filter((a) => a.lapis === l).map((a) => a.render()).join("");
      const face = reda ? ex.reda(blink) : ex.renderFace(blink);
      let gear = ""; try { gear = o.renderHeadGear(.3, "napas", 1); } catch (e) {}
      let back = ""; try { back = o.renderHairBack ? o.renderHairBack(.3, "napas", 1) : ""; } catch (e) {}
      const v = K.ver, k = key;
      rast(A("bawahWajah") + face + gear + A("kepala"), -70, -70, 140, 140, 512).then((c) => { if (v === K.ver && k === K.faceKey) { setTex(K.faceMat, c); setTex(K.gearMat, c); } });
      rast(back, -70, -70, 140, 140, 384).then((c) => { if (v === K.ver) setTex(K.backMat, c); });
    }

    function update(t, dt) {
      const { o, w, h, legLen, D, headY, hipX, neck } = K, m = st.m;
      const walking = m === "jalan" || m === "lari", run = m === "lari", float = m === "melayang" || o.alwaysFloat;
      const ph = t * PI * 2 * (run ? 1.7 : 1), stride = run ? Math.min(28, legLen * .3) : Math.min(18, legLen * .2), lift = run ? Math.min(24, legLen * .24) : Math.min(14, legLen * .14);
      const hop = m === "lompat" ? Math.abs(Math.sin(t * 5)) * 22 : m === "joget" ? Math.abs(Math.sin(t * 4)) * 8 : 0, hover = float ? 24 + Math.sin(t * 2) * 6 : 0;
      const bob = walking ? -(1 - Math.abs(Math.sin(ph))) * (run ? 7 : 3.5) : 0, breathe = walking || float ? 0 : Math.sin(t * 3.2) * 2.5;
      const shake = m === "getar_marah" ? Math.sin(t * 35) * 2.5 : 0;
      const crouch = m === "lompat" ? (1 - Math.min(1, Math.abs(Math.sin(t * 5)) * 3)) * 6 : 0;
      const bodyTop = G - legLen - h + bob + crouch, lean = run ? 10 : walking ? 3 : 0;
      ch.position.set(shake * S, (hover + hop) * S, 0); ch.rotation.y = m === "joget" ? Math.sin(t * 4) * .45 : 0;
      K.bodyG.position.copy(Pt(0, bodyTop + breathe + h / 2)); K.bodyG.rotation.x = lean * PI / 180;
      st.tE += dt;
      const ex = E.EXPRESSIONS[st.e], b = ex.kepala || {}, pg = 1 - Math.exp(-st.tE * 9) * Math.cos(st.tE * 22);
      const sx = 1 + ((b.sx || 1) - 1) * pg, sy = 1 + ((b.sy || 1) - 1) * pg, hy = bodyTop + breathe + headY;
      K.hp.position.copy(Pt(0, hy + 40, lean * .5)); K.hp.rotation.z = -((b.miring || 0) * pg) * PI / 180;
      // Bicara: kepala mengangguk-angguk ritmis (deterministik dari waktu) sebagai pengganti lip-sync
      const tk = st.talk ? Math.abs(Math.sin(t * 11)) : 0;
      K.hc.position.set(0, (40 - tk * 1.2) * S, 0); K.hc.scale.set(sx * (1 + tk * .018), sy * (1 - tk * .05), sx);
      K.hp.rotation.x = st.talk ? Math.sin(t * 5.5) * .05 : 0;
      K.neckM.position.copy(Pt(0, bodyTop + breathe - neck / 2));
      faceTex((t % 3.4) > 3.22 ? 1 : 0);
      tmpC.set(ex.tint || o.headFill || "#FFFFFF").convertSRGBToLinear().lerp(PUCAT, st.pucat); K.headCol.color.copy(tmpC);
      const hipY = bodyTop + h - 4;
      [-1, 1].forEach((sd, i) => {
        const L = K.legs[i]; if (L.tube) { ch.remove(L.tube); kill(L.tube); }
        const ph2 = ph + (sd > 0 ? 0 : PI);
        const fz = walking ? Math.sin(ph2) * stride : float ? Math.sin(t * 2 + i * 1.6) * 3 : 0, lf = walking ? Math.max(0, Math.cos(ph2)) * lift : (m === "lompat" ? hop * .45 : 0);
        const fy = G - lf, kneeZ = 8 + lf * .6;
        L.tube = addTube([Pt(sd * hipX, hipY, 0), Pt(sd * (hipX + 4), (hipY + fy) / 2, kneeZ + fz * .5), Pt(sd * (hipX + 2), fy - 3, fz)], K.legMat, o.barefoot ? 3.6 : 2.75);
        L.shoe.position.copy(Pt(sd * (hipX + 2), fy - 4, fz + 6)); L.shoe.rotation.x = -lf * .02;
      });
      const ps = E.ARM_POSES[st.p] || E.ARM_POSES.idle, ao = o.armOffset || { x: 0, y: 0 }; let pr = { arms: [], hands: [], rest: "" };
      try { pr = parseArms(ps.render(w + 2 * ao.x, t, walking ? Math.sin(ph) * (run ? 18 : 10) : 0, { dir: 1, pegang: st.b || undefined, pegangKiri: st.bk || undefined })); } catch (e) {}
      K.armMeshes.forEach((a) => { ch.remove(a); kill(a); }); K.armMeshes = [];
      const zf = (x) => { const q = Math.max(0, 1 - (x / (w / 2)) ** 2); return D * Math.sqrt(q) + 5; };
      pr.arms.forEach((a) => { const y0 = bodyTop + breathe + ao.y, pt = (x, y) => Pt(x, y0 + y, zf(x)); K.armMeshes.push(addTube([pt(a[0], a[1]), pt(a[2], a[3]), pt(a[4], a[5])], K.armMat, 2.75)); });
      K.hands.forEach((hm, i) => { const hd = pr.hands[i]; hm.visible = !!hd; if (hd) hm.position.copy(Pt(hd[0], bodyTop + breathe + ao.y + hd[1], zf(hd[0]) + 2)); });
      if (opt.lite) return;
      const anNow = pr.hands.length ? [pr.hands.reduce((s, q) => s + q[0], 0) / pr.hands.length, pr.hands.reduce((s, q) => s + q[1], 0) / pr.hands.length] : [0, 0];
      const hasProp = /<(path|rect|circle|ellipse|polygon|line|g\s)/.test(pr.rest);
      if (!K.propBusy && t - tPropLast > .09 && (hasProp || st.f)) {
        let ov = ""; try { ov = o.renderOverArms ? o.renderOverArms(w, h, o, t, "napas", 1) : ""; } catch (e) {}
        const tA = (performance.now() / 1000 - st.fT) % 2.2;
        const fx = st.f && E.EFEK[st.f] ? (() => { const e = E.EFEK[st.f]; let s = ""; try { s = e.render(tA, w, 0, tA); } catch (x) {} return e.lapis === "kepala" ? `<g transform="translate(0,${headY})">${s}</g>` : e.lapis === "lantai" ? `<g transform="translate(0,${G - bodyTop})">${s}</g>` : s; })() : "";
        const inner = `<g transform="translate(0,${ao.y})">${pr.rest}</g>` + ov + fx, bs = (G - (bodyTop + breathe) - 40) * S, v = K.ver;
        tPropLast = t; K.propBusy = true;
        rast(inner, -110, -70, 220, 220, 384).then((c) => { K.propBusy = false; if (v === K.ver) { setTex(K.propMat, c); K.dispAn = anNow; K.dispBase = bs; } });
      }
      K.propMesh.visible = (hasProp || !!st.f) && !!K.propMat.map;
      if (K.dispAn) K.propMesh.position.set((anNow[0] - K.dispAn[0]) * S, K.dispBase - (anNow[1] - K.dispAn[1]) * S, (D + 7) * S);
    }

    build();
    return {
      obj: root, head: () => K.hc, st,
      set(s) {
        if (s.e && s.e !== st.e) { st.e = s.e; st.tE = 0; }
        ["p", "m", "b", "bk"].forEach((k) => { if (s[k] !== undefined) st[k] = s[k]; });
        if (s.f !== undefined && s.f !== st.f) { st.f = s.f; st.fT = performance.now() / 1000; }
        if (s.pucat !== undefined) st.pucat = s.pucat;
        if (s.talk !== undefined) st.talk = !!s.talk;
      },
      update
    };
  }

  /* =====================================================================
     PANGGUNG: kapal patroli (auditor), lampu sorot, dermaga darurat, meja
     ===================================================================== */
  const grp = new T3.Group(), deck = new T3.Group(); grp.visible = deck.visible = false;
  scene.add(grp); ship.add(deck);

  // --- Kapal patroli Angkatan Laut berkecepatan tinggi ---
  const patrol = new T3.Group(); grp.add(patrol);
  const mHull = mat(0x14233f, .55, .1), mWhite = mat(0xe8ecf2, .6), mGold = mat(0xffd700, .3, .8), mDeckP = mat(0x8a6038, .9), mDark = mat(0x0d0d10, .5, .6);
  box(5.4, 2.6, 18, mHull, 0, .9, 0, patrol);
  { const g = new T3.ConeGeometry(3.82, 7, 4); g.rotateY(PI / 4); g.rotateX(PI / 2); const bow = new T3.Mesh(g, mHull); bow.scale.set(1, .48, 1); bow.position.set(0, .9, 12.5); patrol.add(bow); }
  box(5.45, .25, 18.1, mGold, 0, 1.55, 0, patrol); box(5.45, .22, 18.1, mat(0xa3141a, .6), 0, -.15, 0, patrol);
  box(5.0, .12, 17.4, mDeckP, 0, 2.24, 0, patrol);
  [-1, 1].forEach((sd) => { // pagar geladak (sisi kanan diberi celah tangga papan)
    if (sd < 0) box(.14, .9, 17, mHull, -2.65, 2.7, 0, patrol);
    else { box(.14, .9, 7.7, mHull, 2.65, 2.7, -4.6, patrol); box(.14, .9, 7.7, mHull, 2.65, 2.7, 4.6, patrol); }
  });
  box(3.4, 1.8, 4.2, mWhite, 0, 3.1, -4.2, patrol); box(3.5, .5, 4.3, mat(0x1a1d26, .7), 0, 4.15, -4.2, patrol);
  box(3.45, .45, 4.25, mat(0xffe39a, .4, 0, { emissive: 0xffc860, emissiveIntensity: .8 }), 0, 3.35, -4.2, patrol);
  cyl(.12, .16, 7, mat(0x3a2e2b), 0, 6.3, -3.5, patrol, 8);
  { const fl = new T3.Mesh(new T3.PlaneGeometry(2.2, 1.4), typeof navyFlag !== "undefined" ? navyFlag : mat(0x10306a)); fl.position.set(1.15, 9, -3.5); patrol.add(fl); patrol.userData.flag = fl; }
  { const gun = cyl(.2, .26, 2.2, mDark, 0, 2.75, 5.2, patrol); gun.rotation.x = PI / 2 - .1; cyl(.55, .6, .5, mDark, 0, 2.5, 4.4, patrol); }
  cyl(.5, .6, .5, mDark, 0, 2.6, 8.2, patrol);                              // dudukan lampu sorot
  const lampHead = cyl(.45, .45, .7, mat(0xfff6dc, .2, 0, { emissive: 0xfff2c0, emissiveIntensity: 1.4 }), 0, 3.2, 8.5, patrol); lampHead.rotation.x = PI / 2;
  const LAMP = new V(0, 3.2, 9), AUD_P = new V(1.2, 2.3, 3.2);
  const wake = new T3.Mesh(new T3.PlaneGeometry(6, 26).rotateX(-PI / 2), new T3.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending }));
  wake.position.set(0, .35, -5); patrol.add(wake);
  // sorot lampu: SpotLight + kerucut cahaya + silau
  const spot = new T3.SpotLight(0xfff4d6, 3, 170, .13, .55, 1); grp.add(spot, spot.target);
  const beamG = new T3.ConeGeometry(.12, 1, 28, 1, true); beamG.translate(0, -.5, 0); beamG.rotateX(-PI / 2);
  const beam = new T3.Mesh(beamG, new T3.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: .16, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, fog: false })); grp.add(beam);
  const glare = (() => { const t = cvTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,240,190,.55)"); r.addColorStop(1, "rgba(255,230,160,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); grp.add(s); return s; })();

  // --- Perlengkapan merapat (papan titian, fender, tali) — koordinat lokal kapal utama ---
  const dock = new T3.Group(); deck.add(dock);
  { const pl = box(1.55, .08, 1.15, mat(0x7a5530, .9), -5.05, 1.63, TZ, dock); pl.rotation.z = -.405;
    [-.5, .5].forEach((z) => { const r = cyl(.025, .025, 1.6, mat(0x8a7352, 1), -5.05, 2.2, TZ + z, dock, 5); r.rotation.z = PI / 2 - .405; });
    [-9.2, -6.4, -3.6].forEach((z) => { const f = new T3.Mesh(new T3.SphereGeometry(.34, 10, 8), mat(0x1a1a1a, .9)); f.position.set(-5.2, 1.2, z); dock.add(f); });
    [-10.5, -2.4].forEach((z) => { const d = new V(-7.2, 2.4, z).sub(new V(-4.7, 2.2, z + (z < -6 ? .6 : -.6))), r = cyl(.07, .07, d.length(), mat(0x8a7352, 1), 0, 0, 0, dock, 5);
      r.position.set(-5.95, 2.3, z + (z < -6 ? .3 : -.3)); r.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); }); }
  dock.visible = false;

  // --- Meriam putar di haluan (dari Aset3D) ---
  const swivel = typeof Aset3D !== "undefined" ? Aset3D.buat("meriam") : null;
  if (swivel) { swivel.obj.position.set(0, 2.35, 7); swivel.obj.scale.setScalar(1.15); deck.add(swivel.obj); }
  const lantern = new T3.PointLight(0xffc880, 0, 20, 1.6); lantern.position.set(0, 4.6, TZ); deck.add(lantern);

  // --- Buku besar 500 halaman ---
  const ledger = new T3.Group(); deck.add(ledger); ledger.visible = false;
  const sideTex = cvTex(64, 64, (g, w, h) => { g.fillStyle = "#efe2bd"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(90,60,30,.35)"; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); });
  const cover = mat(0x6d2020, .6), pageM = mat(0xf2e6c4, .9, 0, { side: T3.DoubleSide });
  const coverTop = cvTex(256, 190, (g, w, h) => { g.fillStyle = "#6d2020"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e0a43a"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#e0a43a"; g.textAlign = "center"; g.font = "bold 24px Georgia"; g.fillText("BUKU BESAR", w / 2, 78); g.font = "bold 16px Georgia"; g.fillText("500 HALAMAN · ARSIP SAMUDRA", w / 2, 108); g.font = "46px Georgia"; g.fillText("⚓", w / 2, 156); });
  box(1.46, .3, 1.02, new T3.MeshStandardMaterial({ map: sideTex, roughness: .9 }), 0, 0, 0, ledger);
  box(1.54, .05, 1.08, cover, 0, -.175, 0, ledger); box(.07, .4, 1.08, cover, -.77, 0, 0, ledger);
  const cov = new T3.Group(); cov.position.set(-.77, .175, 0); ledger.add(cov);
  box(1.54, .05, 1.08, [cover, cover, new T3.MeshStandardMaterial({ map: coverTop, roughness: .6 }), cover, cover, cover], .77, 0, 0, cov);
  const REK = [["Kepala Pelabuhan", 9800000], ["Pengawas Pajak", 14250000], ["Asisten Laksamana", 31000000], ["Auditor Kepala", 77500000], ["Inspektur Samudra", 120400000]];
  const rupiah = (n) => "Rp " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  // p: 0..1 angka berhitung naik per baris · st: 0..1 stempel TERBUKTI menghantam (membesar -> pas)
  const drawReveal = (g, w, h, p, st) => {
    g.fillStyle = "#f5ebcc"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a1d0a"; g.textAlign = "center"; g.font = "bold 26px Georgia"; g.fillText("REKENING RAHASIA", w / 2, 40); g.font = "bold 18px Georgia"; g.fillText("PEJABAT PUSAT", w / 2, 64);
    g.font = "16px Courier New";
    REK.forEach(([a, b], i) => {
      const y = 108 + i * 38, k = 1 - Math.pow(1 - cl(p * 1.6 - i * .14, 0, 1), 3);
      g.textAlign = "left"; g.fillStyle = "#3a1d0a"; g.fillText(a, 30, y); g.textAlign = "right"; g.fillText(rupiah(b * k), w - 30, y);
      g.fillStyle = "rgba(60,40,20,.5)"; g.fillRect(30, y + 8, w - 60, 1.5);
    });
    if (st > 0) { const sc = lerp(2.2, 1, st); g.save(); g.globalAlpha = st; g.translate(w - 110, h - 60); g.rotate(-.25); g.scale(sc, sc); g.strokeStyle = "#b01818"; g.lineWidth = 4; g.strokeRect(-70, -22, 140, 44); g.fillStyle = "#b01818"; g.font = "bold 22px Georgia"; g.textAlign = "center"; g.fillText("TERBUKTI", 0, 8); g.restore(); }
  };
  let revDone = -1;
  const revealTex = cvTex(512, 350, (g, w, h) => drawReveal(g, w, h, 0, 0));
  { const g = new T3.PlaneGeometry(1.46, 1.0); g.rotateX(-PI / 2); const rv = new T3.Mesh(g, new T3.MeshStandardMaterial({ map: revealTex, roughness: .9 })); rv.position.set(0, .152, 0); ledger.add(rv); }
  const flips = [0, 1, 2, 3, 4, 5].map((i) => { const pv = new T3.Group(); pv.position.set(-.73, .16 + i * .004, 0); ledger.add(pv); const g = new T3.PlaneGeometry(1.46, 1.0); g.rotateX(-PI / 2); g.translate(.73, 0, 0); pv.add(new T3.Mesh(g, pageM)); return pv; });

  // --- Stempel sita (jatuh saat dibatalkan), dokumen perjanjian + pena, koin suap ---
  const stampM = new T3.Group(); deck.add(stampM); stampM.visible = false;
  box(.42, .12, .3, mat(0xc62828, .5), 0, .06, 0, stampM); cyl(.05, .06, .26, mat(0x8d6e63), 0, .25, 0, stampM, 8); cyl(.1, .1, .08, mat(0x6d3028), 0, .42, 0, stampM, 10);
  const sigTex = cvTex(256, 160, () => {}), sigC = sigTex.userData.c; let sigDone = -1;
  const drawSheet = (p) => { const g = sigC.getContext("2d"), w = 256, h = 160; g.fillStyle = "#f1e6c4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6b4a22"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#3a1d0a"; g.textAlign = "center"; g.font = "bold 13px Georgia"; g.fillText("BERITA ACARA DAMAI ADMINISTRASI", w / 2, 28); g.fillStyle = "rgba(40,28,14,.7)"; for (let y = 42; y < 98; y += 9) g.fillRect(22, y, w - 44 - (y % 3) * 24, 2.5);
    g.fillStyle = "#9a1414"; g.beginPath(); g.arc(w - 48, 120, 18, 0, PI * 2); g.fill(); g.fillStyle = "#3a1d0a"; g.font = "italic 11px Georgia"; g.textAlign = "left"; g.fillText("Tanda tangan auditor:", 22, 112);
    g.strokeStyle = "#141a4a"; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); const n = Math.floor(60 * p); for (let i = 0; i <= n; i++) { const u = i / 60, x = 26 + u * 120, y = 132 + Math.sin(u * 22) * 9 * Math.sin(u * 3.1) - u * 4; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); sigTex.needsUpdate = true; };
  drawSheet(0);
  const sheet = new T3.Mesh(new T3.PlaneGeometry(.95, .6).rotateX(-PI / 2), new T3.MeshStandardMaterial({ map: sigTex, roughness: 1, side: T3.DoubleSide })); sheet.visible = false; deck.add(sheet);
  const quill = new T3.Group(); deck.add(quill); quill.visible = false;
  { const q = cyl(.012, .02, .75, mat(0xf4f1ea, .8), 0, .35, 0, quill, 6); q.rotation.z = .5; q.position.x = .16; cyl(.012, .003, .1, mat(0x111111), 0, 0, 0, quill, 6); }
  const coinG = new T3.CylinderGeometry(.1, .1, .03, 16), coinM = mat(0xffc72a, .3, .85, { emissive: 0x7a5200, emissiveIntensity: .35 });
  const coins = [...Array(40)].map((_, i) => { const c = new T3.Mesh(coinG, coinM); c.visible = false; c.userData = { t0: 47.7 + i * .085, x: -.9 + ((i * 37) % 19) / 19 * 1.8, z: TZ - .55 + ((i * 53) % 13) / 13 * 1.1, y0: TOP + 3.8 + (i % 5) * .25, r: (i % 7) * .6 }; deck.add(c); return c; });
  const coinY = (y0, fl, tau, g = 9) => { const t1 = Math.sqrt(2 * (y0 - fl) / g); if (tau < t1) return [y0 - .5 * g * tau * tau, 1]; tau -= t1; let v = g * t1 * .35; for (let k = 0; k < 4; k++) { const tb = 2 * v / g; if (tau < tb) return [fl + v * tau - .5 * g * tau * tau, 1]; tau -= tb; v *= .35; } return [fl, 0]; };

  // --- Logo penutup ---
  const logo = document.createElement("div"); logo.id = "logo-arsip-samudra";
  logo.style.cssText = "position:fixed;left:50%;top:36%;transform:translate(-50%,-50%) scale(.9);text-align:center;pointer-events:none;z-index:13;opacity:0;display:none;font-family:Georgia,'Times New Roman',serif;color:#f4d98a;text-shadow:0 3px 14px rgba(0,0,0,.85)";
  logo.innerHTML = `<svg width="92" height="92" viewBox="0 0 100 100" style="filter:drop-shadow(0 3px 8px #000)"><circle cx="50" cy="50" r="44" fill="rgba(8,18,34,.72)" stroke="#e0a43a" stroke-width="4"/><g fill="none" stroke="#f4d98a" stroke-width="5" stroke-linecap="round"><circle cx="50" cy="24" r="6"/><path d="M50 30V74M36 44H64M24 58Q28 76 50 78Q72 76 76 58"/></g><path d="M10 84Q22 78 34 84T58 84T82 84T94 82" fill="none" stroke="#7cc4e8" stroke-width="3"/></svg><div style="font-size:clamp(30px,8vw,54px);letter-spacing:.2em;font-weight:700;margin-top:6px">ARSIP</div><div style="font-size:clamp(20px,5.4vw,34px);letter-spacing:.5em;margin-top:-4px">SAMUDRA</div>`;
  document.body.appendChild(logo);

  /* =====================================================================
     Pemeran (karakter dari rig 3D)
     ===================================================================== */
  const aud = Karakter3D({ outfit: "hakim_militer" });
  const clk = Karakter3D({ outfit: "juru_tulis" });
  const cap = Karakter3D({ outfit: "kapten_bajak_laut" });
  const crew = [0, 1, 2].map(() => Karakter3D({ outfit: "kru_bajak_laut", lite: true, scale: .9 }));
  [aud, clk, cap, ...crew].forEach((c) => deck.add(c.obj));
  const HOME = { aud: new V(-2.55, DK, TZ), cap: new V(2.55, DK, TZ + .85), clk: new V(2.55, DK, TZ - .85) };
  const CREW_HOME = [new V(-1.7, DK, TZ - 2.6), new V(0, DK, TZ - 2.9), new V(1.7, DK, TZ - 2.6)];
  const runPos = (i, t, o) => { const k = t * o.sp + i * 1.9, k2 = k * .73 + i; return { x: o.bx + o.ax * Math.sin(k), z: o.bz + o.az * Math.sin(k2), vx: o.ax * o.sp * Math.cos(k), vz: o.az * o.sp * .73 * Math.cos(k2) }; };
  function runner(c, i, t, o) {
    const r = runPos(i, t, o), k = ss(o.t0, o.t1, t), x = lerp(r.x, o.home.x, k), z = lerp(r.z, o.home.z, k), moving = t < o.t1 - .1;
    const heading = k < .03 ? faceTo(r.vx, r.vz) : faceTo(o.home.x - x, o.home.z - z);
    c.obj.position.set(x, DK, z); c.obj.rotation.y = moving ? angLerp(heading, o.ry, ss(o.t1 - .7, o.t1, t)) : o.ry;
    return moving ? (t < o.t1 - .9 ? "lari" : "jalan") : "napas";
  }
  const WP = [[7.6, -7.25, 1.93, -3.2], [8.4, -6.2, 1.93, TZ], [9.0, -5.05, 1.67, TZ], [9.4, -4.35, 1.37, TZ], [9.7, -3.6, 1.3, TZ], [10.3, -2.55, 1.3, TZ]];
  const _q = new T3.Euler(), _v = new V();
  function stepAudit(t, patYaw) {
    const o = aud.obj;
    if (t < WP[0][0]) {
      _v.copy(AUD_P); patrol.localToWorld(_v); ship.worldToLocal(_v); o.position.copy(_v); o.rotation.y = patYaw - ship.rotation.y + PI / 2; return "napas";
    }
    if (t >= WP[WP.length - 1][0]) { o.position.set(-2.55, DK, TZ); o.rotation.y = PI / 2; return "napas"; }
    let i = 0; while (i < WP.length - 2 && t > WP[i + 1][0]) i++;
    const a = WP[i], b = WP[i + 1], u = ss(a[0], b[0], t);
    o.position.set(lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)); o.rotation.y = faceTo(b[1] - a[1], b[3] - a[3]);
    return "jalan";
  }

  /* ---------- Balon dialog (DOM, menempel di kepala pembicara) ----------
     Format: [mulai, selesai, "aud"|"clk"|"cap", teks]. Ubah isinya bebas; waktu mengikuti audio narator. */
  const DIALOG = [
    [0.8, 3.2, "cap", "Auditor datang! Semua siaga!"],
    [3.6, 5.8, "clk", "Habislah kita...!"],
    [7.8, 10.2, "aud", "Mana setoran pajaknya?!"],
    [10.6, 14.0, "aud", "Kapal ini akan kami sita!"],
    [16.2, 19.0, "clk", "Silakan periksa buku ini."],
    [22.0, 26.5, "clk", "Rekening rahasia pejabat pusat."],
    [27.2, 31.0, "aud", "I-itu... bukan..."],
    [37.0, 40.2, "aud", "Stempel sita... dibatalkan."],
    [46.6, 49.6, "clk", "Tanda tangan di sini, Tuan."],
    [50.6, 53.6, "cap", "Hahaha! Untung besar!"]
  ];
  const dialogAktif = (t) => DIALOG.find((d) => t >= d[0] && t < d[1]) || null;
  const balon = document.createElement("div"); balon.id = "ep4-balon";
  { const css = document.createElement("style");
    css.textContent = "#ep4-balon{position:fixed;left:0;top:0;z-index:13;pointer-events:none;display:none;max-width:min(56vw,320px);padding:6px 12px;border:3px solid #111;border-radius:14px;background:#fff;color:#1a1206;font:900 clamp(13px,2.6vw,22px)/1.15 Impact,'Arial Black',sans-serif;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.45)}" +
      "#ep4-balon::after{content:'';position:absolute;left:50%;bottom:-12px;margin-left:-8px;border:8px solid transparent;border-top:12px solid #111;border-bottom:0}";
    document.head.appendChild(css); document.body.appendChild(balon); }
  let balonTeks = "";
  const sembunyiBalon = () => { balon.style.display = "none"; balonTeks = ""; };
  const _bp = new V();
  function updateBalon(d, t) {
    if (!d) { sembunyiBalon(); return; }
    const c = { aud, clk, cap }[d[2]]; if (!c) { sembunyiBalon(); return; }
    camera.updateMatrixWorld(true);
    c.head().getWorldPosition(_bp); _bp.y += .62; _bp.project(camera);
    if (_bp.z > 1 || Math.abs(_bp.x) > 1.2 || Math.abs(_bp.y) > 1.2) { sembunyiBalon(); return; }
    if (balonTeks !== d[3]) { balon.textContent = d[3]; balonTeks = d[3]; }
    balon.style.display = "block";
    const x = cl((_bp.x * .5 + .5) * innerWidth, 90, innerWidth - 90), y = Math.max(balon.offsetHeight + 16, (-_bp.y * .5 + .5) * innerHeight);
    balon.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    balon.style.opacity = String(ss(d[0], d[0] + .2, t) * (1 - ss(d[1] - .2, d[1], t)));
  }

  const once = {}, fire =(k, cond, fn) => { if (!cond) { once[k] = false; return; } if (!once[k]) { once[k] = true; fn(); } };
  const sfx = (n) => { try { window.Episode4Animation && window.Episode4Animation.playSFX(n); } catch (e) {} };
  const W = (x, y, z) => ship.localToWorld(new V(x, y, z));
  let endNow = null, aktif = false, lastNow = performance.now() / 1000, prevTod = 0, hidden = [], patYaw = 0;

  function setAktif(on) {
    aktif = on; grp.visible = deck.visible = on;
    if (typeof armadaMusuh !== "undefined" && !on) armadaMusuh.visible = true;
    if (on) {
      if (!hidden.length) ship.children.forEach((m) => { if (m.geometry && m.position.y > 1.4 && m.position.y < 2.1 && [[3, -5.5], [-3.2, -6]].some(([x, z]) => Math.abs(m.position.x - x) < .02 && Math.abs(m.position.z - z) < .02)) hidden.push(m); });
      hidden.forEach((m) => (m.visible = false));
      if (api.paksaMalam !== false && typeof tb !== "undefined" && tb[2] && typeof tod === "number") { prevTod = tod; tb[2].click(); }
    } else {
      sembunyiBalon(); hidden.forEach((m) => (m.visible = true)); ship.position.x = 0; logo.style.display = "none"; logo.style.opacity = 0;
      if (api.paksaMalam !== false && typeof tb !== "undefined" && tb[prevTod]) tb[prevTod].click();
    }
  }

  function frame() {
    const a = audioEl(), on = !!a && (a.currentTime > .02 || !a.paused);
    if (on !== aktif) setAktif(on);
    if (!aktif) return;
    if (performance.now() < Math.max(window.__episode4HitStopUntil || 0, window.__episode5HitStopUntil || 0)) return; // hit-stop: bekukan pose & properti
    const t = a.currentTime, now = performance.now() / 1000, dt = cl(now - lastNow, 0, .05); lastNow = now;
    // setelah narasi selesai (60s) animasi karakter tetap hidup, supaya reaksi pilihan penonton terlihat
    if (t >= 59.9) { if (endNow == null) endNow = now; } else endNow = null;
    const tc = endNow == null ? t : t + (now - endNow), pl = t >= 54 ? api.pilihan : null;
    if (window.EpisodeMode !== 5) {
      ["main-char", "second-char"].forEach((id) => { const el = document.getElementById(id); if (el) el.style.display = "none"; });
    }
    if (typeof armadaMusuh !== "undefined") armadaMusuh.visible = false;

    // 1) Kapal utama panik: bergeser, oleng, meriam berputar
    const pan = ss(.4, 1.2, t) * (1 - ss(5.2, 7.2, t));
    ship.position.x = 3 * ss(.5, 2.4, t);
    ship.rotation.y += Math.sin(t * 3.3) * .07 * pan; ship.rotation.z += Math.sin(t * 5.1) * .025 * pan;
    ship.updateMatrixWorld(true);

    // 2) Kapal patroli melaju dari kejauhan lalu merapat broadside
    const dockW = W(-8.45, -.3, TZ), start = new V(ship.position.x - 60, -.3, ship.position.z - 110);
    const u = cl(t / 7.4, 0, 1), e = 1 - Math.pow(1 - u, 2.6);
    patrol.position.lerpVectors(start, dockW, e);
    if (u < 1) patrol.position.y = hostT() > 0 && typeof hw === "function" ? hw(patrol.position.x, patrol.position.z, hostT()) * .7 - .3 : -.3;
    const yawA = faceTo(dockW.x - start.x, dockW.z - start.z);
    _q.set(0, yawA, Math.sin(t * 2.2) * .03 * (1 - u), "YXZ"); patrol.quaternion.setFromEuler(_q); patrol.quaternion.slerp(ship.quaternion, ss(.55, 1, u));
    patYaw = new T3.Euler().setFromQuaternion(patrol.quaternion, "YXZ").y;
    patrol.updateMatrixWorld(true);
    wake.material.opacity = .5 * (1 - ss(.7, 1, u)); wake.scale.set(1, 1, .6 + (1 - u));
    if (patrol.userData.flag) patrol.userData.flag.rotation.y = Math.sin(t * 6) * .3;
    dock.visible = t > 7.3; dock.scale.setScalar(ss(7.2, 7.8, t) || .001);

    // 3) Lampu sorot besar: menyapu kapal, lalu mengunci meja
    const sw = 1 - ss(3, 6, t), aim = t < 9.5
      ? W(Math.sin(t * 1.9) * 4 * sw, 3, 6 + Math.sin(t * 1.2) * 9 * sw)
      : W(0, TOP, TZ), power = lerp(1, .35, ss(9.5, 11, t)), lampW = patrol.localToWorld(LAMP.clone());
    beam.position.copy(lampW); beam.lookAt(aim); beam.scale.setScalar(Math.max(1, lampW.distanceTo(aim)));
    beam.material.opacity = (.13 + Math.sin(t * 30) * .01) * power;
    spot.position.copy(lampW); spot.target.position.copy(aim); spot.intensity = 3.2 * power;
    glare.position.copy(lampW); glare.scale.setScalar((5 + Math.sin(t * 7) * .5) * (.6 + power * .6)); glare.material.opacity = power;

    // 4) Meriam putar mengikuti patroli + tembakan peringatan
    if (swivel) {
      const lp = ship.worldToLocal(patrol.position.clone()), ry = faceTo(lp.x, lp.z - 7);
      swivel.obj.rotation.y = lerp(ry, 0, ss(7.5, 9.5, t)) + Math.sin(t * 5) * .08 * pan; swivel.update(t * .3 + .4);
    }
    fire("cannon", t >= 4.2 && t < 4.9, () => { if (typeof asapMeriam === "function") asapMeriam(W(0, 3.2, 8.6)); sfx("meriam"); });

    // 5) Pemeran
    const sM = ss(5, 7, t);
    const mClk = runner(clk, 0, t, { bx: .2, bz: 1, ax: 1.8, az: 8, sp: 2.2, t0: 5, t1: 7, home: HOME.clk, ry: faceTo(-1, .3) });
    const mCap = runner(cap, 1, t, { bx: .4, bz: 7, ax: 1.6, az: 2.2, sp: 2, t0: 5, t1: 7.4, home: HOME.cap, ry: faceTo(-1, -.3) });
    crew.forEach((c, i) => {
      const mc = runner(c, i + 2, t, { bx: 0, bz: 5, ax: 2.4, az: 8, sp: 2.1, t0: 5.5, t1: 8.5, home: CREW_HOME[i], ry: 0 });
      const cheer = t > 46.4 && pl !== "a", jump = t > 47.6 && pl !== "a";
      c.set({ e: cheer ? "girang" : t > 15 ? (t > 32 ? "datar" : "kaget") : t < 6 ? "takut" : "waspada", p: cheer ? "angkat_tangan" : t < 6 ? "angkat_tangan" : "idle", m: jump ? "lompat" : mc });
      c.update(tc + i * .37, dt);
    });
    const mAud = stepAudit(t, patYaw);

    // 5a) Juru tulis
    clk.set(t < 5 ? { e: "takut", p: "catat_buku", m: mClk, f: "keringat" }
      : t < 13.85 ? { e: "waspada", p: "catat_buku", m: mClk, f: "" }
      : t < 15 ? { e: "pede", p: "angkat_tangan", m: "napas", f: "" }
      : t < 32 ? { e: "pede", p: "tunjuk_jelaskan", m: "napas", f: "seru" }
      : t < 46 ? { e: "girang", p: "tangan_pinggang", m: "napas", f: "" }
      : t < 54 ? { e: "ketawa", p: "tangan_pinggang", m: t > 49 ? "joget" : "napas", f: "" }
      : { e: "pede", p: "tangan_pinggang", m: "napas", f: "" });
    // 5b) Kapten
    cap.set(t < 6 ? { e: "teriak", p: "angkat_tangan", m: mCap, f: "seru" }
      : t < 10 ? { e: "waspada", p: "tangan_pinggang", m: mCap, f: "" }
      : t < 15 ? { e: "takut", p: "angkat_tangan", m: "getar_marah", f: "keringat" }
      : t < 32 ? { e: "kaget", p: "garuk_kepala", m: "napas", f: "" }
      : t < 46 ? { e: "ketawa", p: "tangan_pinggang", m: "napas", f: "" }
      : { e: "girang", p: "angkat_tangan", m: t > 47.6 ? "lompat" : "napas", f: "" });
    // 5c) Auditor: marah -> kaget -> pucat -> pasrah -> menandatangani
    const puc = ss(32, 35, t) * (1 - .6 * ss(48, 52, t));
    aud.set(t < 7.6 ? { e: "marah", p: "tunjuk_jelaskan", m: "napas", f: "" }
      : t < 10.3 ? { e: "marah", p: "catat_buku", b: "stempel_sita", bk: "dokumen_tebal", m: mAud, f: "" }
      : t < 15 ? { e: "marah", p: "tunjuk_jelaskan", m: "getar_marah", f: "" }
      : t < 17 ? { e: "kaget", p: "angkat_tangan", m: "napas", f: "" }
      : t < 32 ? { e: "takut", p: "tutup_mulut", m: "napas", f: t > 21 ? "keringat" : "" }
      : t < 35 ? { e: "syok", p: "catat_buku", b: "stempel_sita", bk: "dokumen_tebal", m: "napas", f: "keringat" }
      : t < 38.5 ? { e: "syok", p: "garuk_kepala", m: "napas", f: "keringat" }
      : t < 46 ? { e: "datar", p: "idle", m: "napas", f: "keringat" }
      : t < 54 ? { e: t < 51 ? "datar" : "kalem", p: "catat_buku", b: "pena_bulu", bk: "dokumen_tebal", m: "napas", f: "" }
      : { e: "kalem", p: "tangan_pinggang", m: "napas", f: "" });
    aud.st.pucat = puc;
    // Reaksi pilihan penonton (A: penegak hukum miskin · B: mitra strategis makmur)
    if (pl) {
      const B = pl === "b";
      aud.set(B ? { e: "ketawa", p: "angkat_tangan", m: "napas", f: "" } : { e: "pede", p: "tangan_pinggang", m: "napas", f: "" });
      clk.set(B ? { e: "ketawa", p: "angkat_tangan", m: "joget", f: "" } : { e: "waspada", p: "tangan_pinggang", m: "napas", f: "" });
      cap.set(B ? { e: "girang", p: "angkat_tangan", m: "lompat", f: "" } : { e: "kaget", p: "garuk_kepala", m: "napas", f: "keringat" });
    }
    const dlg = dialogAktif(t);
    aud.set({ talk: !!dlg && dlg[2] === "aud" }); clk.set({ talk: !!dlg && dlg[2] === "clk" }); cap.set({ talk: !!dlg && dlg[2] === "cap" });
    [aud, clk, cap].forEach((c, i) => c.update(tc + i * .5, dt));
    updateBalon(window.EpisodeMode === 5 ? null : dlg, t);

    // 6) Buku besar: diangkat -> DIBANTING (15.0) -> terbuka -> halaman rekening rahasia
    ledger.visible = t >= 13.9;
    if (ledger.visible) {
      const k = cl((t - 13.9) / 1.1, 0, 1), kk = Math.pow(k, 2.2);
      ledger.position.set(lerp(2.5, 0, k) + 1.75 * ss(31.8, 33.2, t), lerp(DK + 1.9, TOP + .17, kk) + Math.sin(PI * k) * 1.8 * (1 - kk * .2), lerp(TZ - .85, TZ, k));
      ledger.rotation.set((1 - k) * .5, (1 - k) * .6, (1 - k) * .5);
      cov.rotation.z = PI * .93 * ss(15.7, 16.6, t) * (1 - ss(30.5, 31.8, t)); // menutup lagi sebelum adegan stempel
      flips.forEach((f, i) => (f.rotation.z = PI * .96 * ss(16.8 + i * .13, 17.4 + i * .13, t) * (1 - ss(30.3 + i * .04, 31.5, t))));
    }
    { // angka rekening berhitung naik (18.4-21.6s), lalu stempel TERBUKTI menghantam (21.6-21.85s)
      const rp = ss(18.4, 21.6, t), rs = ss(21.6, 21.85, t), rk = Math.round(rp * 48) * 100 + Math.round(rs * 8);
      if (rk !== revDone) { revDone = rk; drawReveal(revealTex.userData.c.getContext("2d"), 512, 350, rp, rs); revealTex.needsUpdate = true; }
    }
    fire("slam", t >= 15 && t < 15.6, () => { if (typeof fxAdd === "function") fxAdd(W(0, TOP + .05, TZ), 0xdddddd, .4, 2.4, .55, 1); });

    // 7) Stempel jatuh (35.0), dokumen + pena (46+), koin suap (47.7+)
    stampM.visible = t >= 35;
    if (stampM.visible) { const [y] = coinY(TOP + 1.6, TOP, t - 35, 11); stampM.position.set(-1.9, y, TZ + .5); stampM.rotation.set(0, .6, Math.min(1, (t - 35) * 2) * .06); }
    const sh = ss(45.6, 46.4, t); sheet.visible = sh > 0;
    if (sheet.visible) { sheet.position.set(-1.75, lerp(TOP + .9, TOP + .015, sh), TZ + (1 - sh) * .5); sheet.rotation.y = (1 - sh) * 1.2;
      const p = ss(47, 52.5, t), q = Math.round(p * 30); if (q !== sigDone) { sigDone = q; drawSheet(q / 30); } }
    quill.visible = t > 46.6 && t < 53;
    if (quill.visible) { const p = ss(47, 52.5, t); quill.position.set(-1.98 + p * .72 + Math.sin(t * 9) * .02, TOP + .04 + Math.abs(Math.sin(t * 9)) * .02, TZ + 0.12 + Math.cos(t * 13) * .03); quill.rotation.y = -.5; }
    coins.forEach((c) => { const d = c.userData, tau = t - d.t0; c.visible = tau >= 0; if (!c.visible) return;
      const onT = Math.abs(d.x) < 2.1 && Math.abs(d.z - TZ) < .9, [y, fall] = coinY(d.y0, onT ? TOP + .02 : DK + .02, tau);
      c.position.set(d.x, y, d.z); c.rotation.set(fall ? tau * 11 + d.r : 0, d.r, fall ? tau * 5 : 0); });
    [48.4, 49.0, 49.7, 50.4].forEach((ts, i) => fire("ping" + i, t >= ts && t < ts + .5, () => sfx("koin")));
    lantern.intensity = (t > 9 ? 2.2 : 1.2) + Math.sin(t * 11) * .12;

    // 8) Logo Arsip Samudra
    const lg = ss(54.6, 56.4, t); logo.style.display = lg > 0 ? "block" : "none"; logo.style.opacity = lg; logo.style.transform = `translate(-50%,-50%) scale(${.9 + .1 * lg})`;
  }

  /* =====================================================================
     Kamera sinematik (dipanggil oleh want() di Kapal_Bajak_Laut_3D.html)
     Return: p (posisi), t (bidikan), f (FOV), k, r (roll/dutch, rad), hh (handheld halus)
     22 Patroli Mendekat (wide)   23 Merapat Broadside      24 Zoom Meja & Buku
     25 Wajah Auditor             26 Laut Lepas Sinematik   27 Meja Tanda Tangan
     28 Insert Stempel Jatuh      29 Reaksi Juru Tulis OTS  30 ECU Auditor Pasrah
     31 Insert Rekening Rahasia   32 Low Angle Auditor      33 Medium Wide Meja
     34 Kru Bersorak Wide         35 Patroli Menyerbu (POV) 36 High Angle Auditor
     ===================================================================== */
  const headW = () => aud.head().getWorldPosition(new V());
  const audAxes = () => { const q = aud.obj.getWorldQuaternion(new T3.Quaternion()); return { fw: new V(0, 0, 1).applyQuaternion(q), rt: new V(1, 0, 0).applyQuaternion(q) }; };

  let camEndT = null;
  const endExtra = (t) => { if (t >= 59.9) { if (camEndT == null) camEndT = hostT(); return hostT() - camEndT; } camEndT = null; return 0; };

  function camRaw(mode, short) {
    const a = audioEl(), t = a ? a.currentTime : 0, f8 = short ? 9 : 0;
    switch (mode) {
      case 35: { const u = ss(0, 3.4, t); // POV rendah dari buritan: patroli membesar dari gelap
        return { p: W(-2.4, short ? 4.2 : 3.4, -9.4), t: patrol.position.clone().add(new V(0, 3.2 - u, 0)), f: 34 + 12 * u + f8, k: 3, r: 0, hh: .03 }; }
      case 22: { const u = ss(3.4, 6.5, t);
        return { p: short ? W(22, 12, 28) : W(14 - 4 * u, 8 - u, 26 - 2 * u), t: W(-3, 3, -8).lerp(patrol.position.clone().add(new V(0, 3, 0)), .3 + .45 * u), f: short ? 60 : 48 - 4 * u, k: 3, r: 0, hh: .03 }; }
      case 23: { const u = ss(6, 10.5, t);
        return { p: W(lerp(17, 8.5, u), lerp(5, 3.7, u), lerp(-1.2, -8.2, u)), t: W(lerp(-6, -.6, u), 2.7, TZ), f: lerp(46, 40, u) + f8, k: 3, r: 0, hh: .02 }; }
      case 32: { const u = ss(10.5, 14, t), hd = headW(); // low angle + dutch: auditor mengancam
        return { p: W(-1.6, DK + .2, TZ + lerp(2.4, 1.7, u)), t: hd.add(new V(0, .05, 0)), f: lerp(42, 36, u) + f8, k: 3, r: .06, hh: .015 }; }
      case 24: { const u = cl((t - 14) / 4.5, 0, 1), ez = 1 - Math.pow(1 - u, 3); // tiba di meja saat buku dibanting (15.0)
        return { p: W(lerp(1.7, .25, ez), lerp(3.7, 2.95, ez), lerp(-1.5, -3.7, ez)), t: W(lerp(0, .1, ez), 2.5, TZ), f: lerp(54, 36, ez) + f8, k: 3, r: 0, hh: .012 }; }
      case 31: { const u = ss(19, 22.5, t); // top-down: halaman rekening rahasia (halaman terbuka di y = TOP+.32)
        return { p: W(lerp(.1, 0, u), TOP + lerp(2.3, 1.7, u), TZ + lerp(1.9, 1.2, u)), t: W(0, TOP + .32, TZ - .05), f: lerp(30, 25, u) + f8, k: 3, r: 0, hh: .008 }; }
      case 36: { const u = ss(22.5, 27, t), hd = headW(); // high angle: auditor mengecil
        return { p: W(-.9, DK + 3, TZ + 1.6), t: hd.add(new V(0, -.25, 0)), f: lerp(40, 36, u) + f8, k: 3, r: -.05, hh: .015 }; }
      case 33: { const u = ss(27, 32, t); // medium wide: auditor - buku - kapten/juru tulis
        return { p: W(lerp(3.8, 2.4, u), TOP + lerp(1.5, 1.2, u), TZ + lerp(3.6, 3, u)), t: W(lerp(-.4, -.2, u), TOP + .5, TZ - .1), f: lerp(48, 44, u) + f8, k: 3, r: 0, hh: .02 }; }
      case 25: { const hd = headW(), { fw, rt } = audAxes(), u = ss(32, 35.2, t); // close-up wajah pucat (dipercepat)
        return { p: hd.clone().addScaledVector(fw, lerp(2.7, 1.5, u) + (short ? .5 : 0)).addScaledVector(rt, .3).add(new V(0, .1, 0)), t: hd.clone().add(new V(0, -.05, 0)), f: lerp(36, 27, u) + f8, k: 3, r: 0, hh: .01 }; }
      case 28: { const u = ss(34.8, 36.8, t), [sy] = coinY(TOP + 1.6, TOP, Math.max(0, t - 35), 11); // insert: ikuti stempel jatuh
        return { p: W(-.7, TOP + lerp(.55, .3, u), TZ + lerp(2.2, 1.7, u)), t: W(-1.9, TOP + .2 + (sy - TOP) * .65, TZ + .5), f: lerp(38, 32, u) + f8, k: 3, r: 0, hh: .01 }; }
      case 29: { const u = ss(36.8, 40.5, t), hd = headW(); // over-the-shoulder juru tulis -> auditor
        return { p: W(lerp(5, 4.4, u), DK + 1.9, TZ - 2.6), t: hd.add(new V(0, -.15, 0)), f: lerp(40, 34, u) + f8, k: 3, r: 0, hh: .015 }; }
      case 30: { const hd = headW(), { fw, rt } = audAxes(), u = ss(40.5, 46, t); // ECU dari atas: pasrah
        return { p: hd.clone().addScaledVector(fw, lerp(1.35, 1.05, u) + (short ? .4 : 0)).addScaledVector(rt, .15).add(new V(0, .28, 0)), t: hd.clone().add(new V(0, -.12, 0)), f: lerp(30, 23, u) + f8, k: 3, r: 0, hh: .008 }; }
      case 27: { const u = ss(46, 50, t);
        return { p: W(lerp(2.4, -.2, u), lerp(3.8, 3.2, u), lerp(-3, -3.6, u)), t: W(lerp(-.9, -1.5, u), lerp(2.7, 2.8, u), TZ - .1), f: lerp(50, 44, u) + f8, k: 3, r: 0, hh: .012 }; }
      case 34: { const u = ss(50, 54, t); // pull-back: kru melompat + koin berjatuhan masuk frame
        return { p: W(lerp(1, -.5, u), lerp(3.6, 4.2, u), lerp(-.9, -.3, u)), t: W(0, DK + 1, TZ - 1.2), f: lerp(50, 56, u) + f8, k: 3, r: 0, hh: .025 }; }
      case 26: { const e = ss(54, 60, t), ex = endExtra(t), th = lerp(-2.5, -.6, e) + ex * .05, r = lerp(13, 34, e) + (short ? 6 : 0) + Math.sin(ex * .35) * 1.5, c = W(0, 6, -4), o = new V(Math.sin(th), 0, Math.cos(th)); // orbit terus berputar pelan saat poll tampil
        const p = c.clone().addScaledVector(o, r); p.y = lerp(4.5, 11, e) + Math.sin(ex * .3) * .6;
        return { p, t: c.clone().addScaledVector(o, -lerp(0, 70, ss(56, 60, t))).setY(lerp(5, 2.5, e)), f: lerp(50, 58, e), k: 3, r: 0, hh: .02 }; }
    }
    return null;
  }

  // Selama hit-stop kamera ikut membeku (pose terakhir dipakai ulang)
  const lastCam = {};
  function cam(mode, short) {
    if (performance.now() < (window.__episode4HitStopUntil || 0) && lastCam[mode]) return lastCam[mode];
    const r = camRaw(mode, short); if (r) lastCam[mode] = r; return r;
  }

  /* Alat uji kamera (jalankan di console browser):
       Episode4Visual.pantauKamera()      -> log peringatan bila ada benda solid di antara kamera dan target
       Episode4Visual.pantauKamera(false) -> berhenti
       Episode4Visual.cekKamera()         -> cek sekali (koordinat 'lokal' = sistem W(x,y,z) di cam())    */
  const rc = new T3.Raycaster();
  function cekKamera() {
    if (typeof camera === "undefined" || typeof ct === "undefined") return null;
    const a = audioEl(), dir = ct.clone().sub(camera.position), jarak = dir.length(); dir.normalize();
    rc.set(camera.position.clone(), dir); rc.far = jarak;
    const hits = rc.intersectObjects(scene.children, true).filter((h) => {
      const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
      return h.object.visible && !h.object.isSprite && m && !m.transparent && m.blending !== T3.AdditiveBlending && h.distance > .15 && h.distance < jarak - .6;
    }).slice(0, 4).map((h) => { const l = ship.worldToLocal(h.point.clone()); return { jarak: +h.distance.toFixed(2), objek: h.object.geometry ? h.object.geometry.type : h.object.type, lokal: `(${l.x.toFixed(1)}, ${l.y.toFixed(1)}, ${l.z.toFixed(1)})` }; });
    return { waktu: a ? +a.currentTime.toFixed(2) : 0, mode: typeof mode === "number" ? mode : -1, jarakKeTarget: +jarak.toFixed(2), terhalang: hits };
  }
  let pantauId = 0;
  function pantauKamera(on = true) {
    clearInterval(pantauId); pantauId = 0;
    if (!on) return "pemantauan kamera dimatikan";
    pantauId = setInterval(() => { const r = cekKamera(); if (r && r.terhalang.length) console.warn(`[Ep4] t=${r.waktu}s cam${r.mode} terhalang:`, r.terhalang); }, 400);
    return "memantau kamera tiap 0,4 dtk — hanya mencetak bila ada penghalang";
  }

  const api = { cam, update: frame, paksaMalam: true, karakter: { aud, clk, cap, crew }, Karakter3D, get aktif() { return aktif; }, cekKamera, pantauKamera, pilihan: null, setPilihan(p) { api.pilihan = p || null; }, reset() { api.pilihan = null; if (aktif) setAktif(false); } };
  window.Episode4Visual = api;
  const prev = window.__episode4AssetsUpdate;
  window.__episode4AssetsUpdate = (w) => { if (typeof prev === "function") prev(w); frame(); };
})();