// ==========================================================================
// EPISODE 1 — VISUAL 3D: "Kenapa bajak laut paling ditakuti justru yang paling demokratis?"
// Dimuat SETELAH mesin kapal utama (ship, scene, scene2, camera) + karakter-rig.js.
// Isi: pemeran 3D (Kamu berkaus kuning, Kapten berjenggot panjang, 5 kru berikat kepala merah),
//      panggung per adegan (geladak malam, papan loncat, kontrak, voting, tiang asuransi, bendera,
//      ruang makan gelap, kapal dagang, peti, kabin), dan kamera khusus mode 60-69.
// Properti besar (kontrak, papan asuransi, bendera, peti, kapal dagang, voting, koin) = aset
// bawaan kapal utama, digerakkan lewat objek status ST dari animasi_ep1.js.
// Semua posisi = fungsi waktu audio (deterministik, aman untuk seek).
// ==========================================================================
(() => {
  "use strict";
  if (typeof THREE === "undefined" || typeof EjooverseCharacter === "undefined" ||
      typeof ship === "undefined" || typeof scene === "undefined" || typeof scene2 === "undefined" || typeof camera === "undefined") {
    console.error("Episode1Visual: THREE / EjooverseCharacter / ship / scene / scene2 belum tersedia."); return;
  }
  const T3 = THREE, V = T3.Vector3, E = EjooverseCharacter, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const DK = typeof DECK === "number" ? DECK : 1.3;
  const VCZ = typeof VC === "number" ? VC : 7;               // pusat lingkaran voting di haluan
  const audioEl = () => document.getElementById("vo-narator");
  const jam = (cad) => (typeof window.EpisodeVT === "number" && Number.isFinite(window.EpisodeVT)) ? window.EpisodeVT : (audioEl() ? audioEl().currentTime : cad || 0);   // Episode 2 memasang EpisodeVT
  const hostT = () => (typeof T === "number" ? T : 0);

  // ---- Pakaian turunan (kaus kuning + ikat kepala merah; kru berkaping untuk pengintai) ----
  E.OUTFITS.kamu_ep1 = Object.assign({}, E.OUTFITS.biasa, { label: "Kamu (juru tulis baru)", atributBawaan: ["ikat_kepala"] });
  E.OUTFITS.pengintai_ep1 = Object.assign({}, E.OUTFITS.kru_bajak_laut, { label: "Pengintai", atributBawaan: ["caping"] });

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
    const st = { e: "kalem", p: "idle", m: "napas", b: "", bk: "", f: "", tE: 0, fT: performance.now() / 1000, pucat: 0, talk: false, nohat: false };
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

    function faceTex(blink, mouth = 0) {
      const o = K.o, ex = E.EXPRESSIONS[st.e], reda = ex.reda && st.tE >= (ex.lamaMelotot || .5);
      const key = st.e + blink + reda + "m" + mouth + (st.nohat ? "h" : ""); if (key === K.faceKey) return; K.faceKey = key;
      const ats = (o.atributBawaan || []).map((k) => E.ATRIBUT[k]).filter(Boolean);
      const A = (l) => ats.filter((a) => a.lapis === l).map((a) => a.render()).join("");
      let face = reda ? ex.reda(blink) : ex.renderFace(blink);
      if (mouth > 0) { const hf = o.headFill || "#FFFFFF", ry = [0, 2.5, 5, 7.5][mouth];
        face += `<ellipse cx="0" cy="15" rx="14" ry="${ry + 3.5}" fill="${hf}"/><ellipse cx="0" cy="16" rx="8.5" ry="${ry}" fill="#141414"/>` + (mouth > 1 ? `<ellipse cx="0" cy="${16 + ry * .5}" rx="5" ry="${ry * .4}" fill="#d8667a"/>` : ""); }
      let gear = ""; try { gear = st.nohat ? "" : o.renderHeadGear(.3, "napas", 1); } catch (e) {}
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
      { const q = Math.floor(t * 9), rr = Math.abs(Math.sin(q * 12.9898 + 1.7) * 43758.5453) % 1, lv = rr < .15 ? 0 : rr < .45 ? 1 : rr < .8 ? 2 : 3;
        faceTex((t % 3.4) > 3.22 ? 1 : 0, st.talk ? lv : 0); }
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
      if (opt.lite && !st.b) return;      // kru "lite" tidak menggambar properti, kecuali sedang memegang senjata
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
        if (s.nohat !== undefined) st.nohat = !!s.nohat;
      },
      update
    };
  }

  /* =====================================================================
     PEMERAN
     ===================================================================== */
  const kamu = Karakter3D({ outfit: "kamu_ep1", scale: 0.9 });
  const kap = Karakter3D({ outfit: "kapten_bajak_laut", scale: 1.03 });
  const kru = [0, 1, 2, 3, 4].map(() => Karakter3D({ outfit: "kru_bajak_laut", lite: true, scale: 0.92 }));
  // Awak kapal dagang (pakaian pedagang) — induknya kapal dagang baru (KapalDagang.grup), bukan kapal bajak laut
  const dg = [0, 1, 2, 3, 4].map(() => Karakter3D({ outfit: "pedagang", lite: true, scale: 0.92 }));
  const ACTORS = { kamu, kap, kru0: kru[0], kru1: kru[1], kru2: kru[2], kru3: kru[3], kru4: kru[4], dg0: dg[0], dg1: dg[1], dg2: dg[2], dg3: dg[3], dg4: dg[4] };
  Object.values(ACTORS).forEach((c) => { c.obj.visible = false; ship.add(c.obj); });

  // posisi/arah/keadaan satu pemeran. par: "deck" (koordinat lokal kapal) atau "room" (scene2, koordinat dunia)
  function P(c, x, z, face, st, opt) {
    opt = opt || {};
    const par = opt.par || (opt.room ? scene2 : ship);
    if (c.obj.parent !== par) par.add(c.obj);
    c.obj.visible = true;
    c.obj.position.set(x, (opt.y != null ? opt.y : (opt.room ? 0 : DK)) + (opt.dy || 0), z);
    c.obj.rotation.y = Array.isArray(face) ? Math.atan2(face[0] - x, face[1] - z) : face;
    c.set(st || {});
  }
  const hideAll = () => { Object.values(ACTORS).forEach((c) => { c.obj.visible = false; }); topiTerbang.visible = false; ulatGrup.visible = false; kabinGrup.visible = false; };
  const KD = () => window.KapalDagang;
  // koordinat lokal kapal dagang: opsi penempatan pemeran di geladaknya
  const DG = () => ({ par: KD().grup, y: KD().DKM });

  // Topi tricorn kapten yang terlempar saat ia dipecat (aset 3D terpisah; topi di kepala dilepas lewat st.nohat)
  const topiTerbang = (() => {
    const g = new T3.Group(), m = new T3.MeshLambertMaterial({ color: 0x141414 });
    const a = new T3.Mesh(new T3.CylinderGeometry(.34, .34, .06, 3), m); a.scale.set(1.15, 1, 1); g.add(a);
    const b = new T3.Mesh(new T3.CylinderGeometry(.2, .26, .16, 3), m); b.position.y = .1; g.add(b);
    const c = new T3.Mesh(new T3.SphereGeometry(.05, 10, 8), new T3.MeshBasicMaterial({ color: 0xffd54f })); c.position.set(0, .12, .2); g.add(c);
    g.visible = false; ship.add(g); return g;
  })();

  // Biskuit besar penuh ulat (close-up ruang makan, scene2 kamar c2): patah dua, ulat menggeliat keluar
  const ulatGrup = new T3.Group(); ulatGrup.position.set(40.44, 1.2, -0.1); ulatGrup.visible = false; scene2.add(ulatGrup);
  const bMat = new T3.MeshStandardMaterial({ color: 0x9a7a4a, roughness: .85, emissive: 0x3a2a14 }), lMat = new T3.MeshBasicMaterial({ color: 0x1c140a }), wMat = new T3.MeshStandardMaterial({ color: 0xeee6c8, roughness: .5, emissive: 0x6a6450 });
  const biskuit = [-1, 1].map((sd) => {
    const h = new T3.Mesh(new T3.BoxGeometry(.24, .09, .46), bMat); ulatGrup.add(h);
    [[-.05, -.15], [.04, -.05], [-.06, .1], [.05, .17], [.0, .0]].forEach(([x, z]) => { const d = new T3.Mesh(new T3.CylinderGeometry(.025, .025, .012, 8), lMat); d.position.set(x, .048, z); h.add(d); });
    return h;
  });
  const ulat = [...Array(8)].map((_, i) => ({ x0: (i - 3.5) * .028, z0: ((i * 37) % 7 - 3) * .06, ph: i * 1.3, segs: [...Array(7)].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(.017, 8, 6), wMat); ulatGrup.add(m); return m; }) }));
  // Meja kabin: tumpukan koin & rumah mungil ("pensiun kaya raya") di kiri; model kapal ("gas berlayar lagi") di kanan. Menyala sesuai pilihan.
  const kabinGrup = new T3.Group(); kabinGrup.visible = false; scene2.add(kabinGrup);
  const mStd = (c, e) => new T3.MeshStandardMaterial({ color: c, roughness: .6, emissive: e || 0x000000 });
  const emisKab = [];
  { const emas = mStd(0xe0b030, 0x4a3500);
    [[.11, 0], [.09, 1], [.07, 2], [.05, 3]].forEach(([r, k]) => { const c = new T3.Mesh(new T3.CylinderGeometry(r, r, .03, 14), emas); c.position.set(.15, 1.3 + k * .03, -1.25); kabinGrup.add(c); });
    [[.32, -1.2], [.0, -1.05], [.25, -1.05]].forEach(([x, z], i) => { const c = new T3.Mesh(new T3.CylinderGeometry(.035, .035, .008, 10), emas); c.position.set(x, 1.282 + i * .002, z); c.rotation.x = i * .2; kabinGrup.add(c); });
    const rm = mStd(0xe9dcb0), at = mStd(0xb3261e), rumah = new T3.Group();
    const bd = new T3.Mesh(new T3.BoxGeometry(.26, .18, .22), rm); bd.position.y = .09; rumah.add(bd);
    const ap = new T3.Mesh(new T3.ConeGeometry(.21, .15, 4), at); ap.position.y = .255; ap.rotation.y = PI / 4; rumah.add(ap);
    rumah.position.set(.85, 1.275, -1.85); kabinGrup.add(rumah); emisKab.push(rm, at);
    const kb = mStd(0x7a4a22), ly = mStd(0xf5ecd0), kapalM = new T3.Group();
    const lb = new T3.Mesh(new T3.BoxGeometry(.4, .08, .13), kb); lb.position.y = .05; kapalM.add(lb);
    const ts = new T3.Mesh(new T3.CylinderGeometry(.008, .008, .3, 5), kb); ts.position.y = .22; kapalM.add(ts);
    const sl = new T3.Mesh(new T3.PlaneGeometry(.22, .2), new T3.MeshStandardMaterial({ color: 0xf5ecd0, roughness: 1, side: T3.DoubleSide, emissive: 0x000000 })); sl.position.set(0, .24, 0); kapalM.add(sl);
    kapalM.position.set(-1.35, 1.275, -1.85); kabinGrup.add(kapalM); emisKab.push(kb, sl.material);
    kabinGrup.userData.kapal = kapalM; kabinGrup.userData.rumah = rumah; }
  function animKabin(t) {
    kabinGrup.visible = true;
    const a = t >= 70.7 && t < 72.7, b = t >= 72.7, p = .5 + .5 * Math.sin(t * 6);
    [[0, 1], [2, 3]].forEach(() => {});
    emisKab[0].emissive.setScalar(a ? .25 + .2 * p : 0); emisKab[1].emissive.setRGB(a ? .5 + .3 * p : 0, 0, 0);
    emisKab[2].emissive.setScalar(b ? .25 + .2 * p : 0); emisKab[3].emissive.setScalar(b ? .35 + .25 * p : 0);
    kabinGrup.userData.kapal.rotation.z = Math.sin(t * 1.6) * .06; kabinGrup.userData.kapal.position.y = 1.275 + Math.sin(t * 1.6) * .01;
  }
  function animUlat(t) {
    const buka = ss(39.95, 40.4, t), g = ss(40.0, 40.9, t);
    biskuit.forEach((h, i) => { const sd = i ? 1 : -1; h.position.set(sd * (.12 + buka * .09), buka * .015, 0); h.rotation.z = -sd * buka * .28; });
    ulat.forEach((w) => w.segs.forEach((m, k) => {
      m.position.set(w.x0 + Math.sin(t * 7 + w.ph + k * .8) * .014 * k * g, .05 + k * .024 * g + Math.abs(Math.sin(t * 3 + w.ph)) * .01 * k * g, w.z0 + Math.cos(t * 6 + w.ph + k * .8) * .014 * k * g);
    }));
  }

  /* =====================================================================
     PANGGUNG (adegan). Tiap fungsi menerima (u = 0..1 kemajuan beat, t = detik audio)
     Sumbu geladak: +z = haluan, -z = buritan, +x = kanan. Meja kontrak z=-6.4, peti z=-0.8,
     tiang utama z=1, lingkaran voting z=7.
     ===================================================================== */
  const ST0 = { e: "kalem", p: "idle", m: "napas", b: "", bk: "", f: "", talk: false, nohat: false };
  const KS = (o) => Object.assign({}, ST0, o);

  // Kru berbaris di sisi kiri (latar) menghadap tengah — dipakai adegan "dikepung"
  function barisKru(u, st, dari) {
    const zs = [-4.9, -3.7, -2.5, -1.3, -0.1];
    kru.forEach((c, i) => {
      const x = lerp(-3.0, -2.2, u) + (i % 2) * 0.35;
      P(c, x, zs[i] + lerp(0, 0.35, u) * (i - 2) * -0.4, [0.6, -2.4], Array.isArray(st) ? st[i] : st);
    });
  }

  const SET = {
    // 0-4.75: Kamu dikepung. Awalnya kru melompat/berayun naik dari rel lalu merapat membentuk lingkaran; kapten menodongkan pedang
    kepung(u, t, o) {
      const nodong = o && o.nodong, naik = o && o.naik, cx = 0, cz = -3.4, e = naik ? ss(0, 0.8, u) : 1;
      P(kap, 0.0, lerp(-0.9, -1.35, ss(0, 1, u)), PI, KS({ e: nodong ? "seram" : "marah", p: "tusuk", b: "gladius", m: "getar_marah" }));
      P(kamu, cx, cz, 0, KS({ e: "takut", p: "angkat_tangan", m: "napas", f: nodong ? "keringat" : "garis_kaget" }));
      [48, 98, 178, 262, 312].forEach((dg, i) => {
        const a = dg * PI / 180, r = 2.5 * (1 + 1.3 * (1 - e));
        P(kru[i], cx + Math.sin(a) * r, cz + Math.cos(a) * r, [cx, cz],
          KS({ e: "seram", p: i % 2 === 0 ? "tusuk" : "tangan_pinggang", b: i % 2 === 0 ? "gladius" : "", m: e < 1 ? "lari" : "napas" }), { dy: naik ? Math.sin(PI * e) * 0.9 : 0 });
      });
    },
    // 4.75: "bergabung," — kapten menunjuk barisan kru
    gabung(u) {
      P(kap, 0.0, -1.4, [0.3, -3.3], KS({ e: "pede", p: "tunjuk_jelaskan" }));
      P(kamu, 0.0, -3.4, 0, KS({ e: "bingung", p: "garuk_kepala", f: "tanya" }));
      barisKru(1, KS({ e: "ketawa", p: "tangan_pinggang" }));
    },
    // 5.8: "atau lompat ke laut!" — ujung pedang ke papan loncat (x=+5.4, z=-5.7)
    papan(u) {
      P(kap, 0.9, lerp(-5.2, -5.4, u), [5.4, -5.7], KS({ e: "seram", p: "tusuk", b: "gladius", m: "getar_marah" }));
      P(kamu, 2.2, -5.7, PI / 2, KS({ e: "takut", p: "angkat_tangan", f: "keringat" }));
      kru.forEach((c, i) => P(c, -1.6 - (i % 2) * 0.5, -4.2 - i * 0.55 + (i > 2 ? 2.2 : 0), [2.2, -5.7], KS({ e: "ketawa", p: "tangan_pinggang" })));
    },
    // 7.1: "Demi nyawa, kamu pilih bergabung."
    terima(u, t) {
      P(kap, 0.0, -1.4, [0, -3.3], KS({ e: "pede", p: "tangan_pinggang" }));
      P(kamu, 0.0, -3.4, 0, KS({ e: u < 0.5 ? "takut" : "kalem", p: u < 0.5 ? "angkat_tangan" : "lambai", m: "napas", f: u < 0.5 ? "keringat" : "" }));
      barisKru(1, KS({ e: "ketawa", p: "tangan_pinggang" }));
    },
    // 9.7: "Tapi anehnya,"
    anehnya(u) {
      P(kap, 0.0, -1.4, [0, -3.3], KS({ e: "kalem", p: "tangan_pinggang" }));
      P(kamu, 0.0, -3.4, 0, KS({ e: "bingung", p: "garuk_kepala", f: "tanya" }));
      barisKru(1, KS({ e: "kalem", p: "tangan_pinggang" }));
    },
    // 11: kontrak digelar di meja (z=-6.4). Kapten & Kamu berdiri DI BELAKANG meja (sisi buritan) mengapit tiang, menghadap kamera;
    // kru di ujung meja. Tidak ada tokoh di antara kamera (dari haluan) dan kontrak.
    kontrak(u) {
      P(kap, -1.8, -8.1, [0.3, -6.4], KS({ e: "pede", p: "tunjuk_jelaskan", m: "napas" }));
      P(kamu, 1.8, -8.1, [-0.3, -6.4], KS(u < 0.5 ? { e: u < 0.3 ? "kaget" : "fokus", p: "tutup_mulut", f: u < 0.3 ? "garis_kaget" : "" } : { e: "fokus", p: "catat_buku", b: "pena_bulu", bk: "" }));   // u>=.5: Kamu membubuhkan tanda tangan
      [[-3.0, -7.0], [3.0, -7.0], [-3.0, -9.1], [3.0, -9.1], [-3.1, -5.3]].forEach(([x, z], i) => P(kru[i], x, z, [0, -6.4], KS({ e: "kalem", p: "idle" })));
    },
    // 14.5: voting — kru melingkar di haluan (busur terbuka ke buritan = ke arah kamera), angkat tangan
    voting(u, t, o) {
      const angkat = o && o.angkat;
      const R = 2.6, cz = VCZ;
      const ring = [kru[0], kru[1], kru[2], kru[3], kru[4], kamu];
      ring.forEach((c, i) => {
        const a = (i / (ring.length - 1) - 0.5) * PI * 1.5;
        const isKamu = c === kamu;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0, cz], KS({ e: isKamu ? "fokus" : "girang", p: angkat ? "angkat_tangan" : "tangan_pinggang", m: angkat ? "lompat" : "napas" }));
      });
      P(kap, -0.8, cz - 0.7, [0, cz + 3], KS({ e: o && o.curiga ? "curiga" : "kalem", p: "tangan_pinggang" }));
    },
    // 21: di bawah tiang asuransi (papan di z=1). Kru berdiri DI BELAKANG tokoh utama (sisi haluan) agar tidak menutupi kamera dari buritan
    tiang(u, t, o) {
      const hmm = o && o.hmm;
      const asu = o && o.asuransi;
      P(kap, -0.9, -1.3, [0.5, -1.3], KS(asu && hmm ? { e: "pede", p: "catat_buku", b: "pena_bulu", bk: "buku_besar" } : { e: hmm ? "pede" : "curiga", p: hmm ? "tunjuk_jelaskan" : "tangan_pinggang" }));
      P(kamu, 0.9, -1.3, [-0.5, -1.3], KS({ e: "fokus", p: "idle" }));
      [[-2.7, 0.0], [-1.8, 0.9], [1.8, 0.9], [2.7, 0.0], [2.9, -1.6]].forEach(([x, z], i) => {
        // adegan asuransi: dua kru maju menunjuk harga di papan (tangan putus 600, mata 300); pencatatan oleh kapten
        if (asu && i === 0) P(kru[0], -1.7, 0.2, [0, 1.0], KS({ e: "ketawa", p: "tunjuk_jelaskan", f: hmm ? "seru" : "" }));
        else if (asu && i === 3) P(kru[3], 1.7, 0.2, [0, 1.0], KS({ e: "kaget", p: "tunjuk_jelaskan" }));
        else P(kru[i], x, z, [0, -1.3], KS({ e: "kalem", p: "idle" }));
      });
    },
    // bendera: tokoh tetap di geladak (kamera di puncak tiang)
    bendera(u) { SET.tiang(u, 0, { hmm: false }); },
    // 18.5-21.2: PEMECATAN KAPTEN. Kru menunjuk & berteriak "COPOT!", topi kapten terlempar, ia digiring keluar lingkaran
    pecat(u, t, o) {
      const R = 2.6, cz = VCZ, ring = [kru[0], kru[1], kru[2], kru[3], kru[4], kamu], jalan = ss(0.62, 1, u), lepas = t >= 19.9;
      ring.forEach((c, i) => {
        const a = (i / (ring.length - 1) - 0.5) * PI * 1.5, isKamu = c === kamu;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0, cz + 0.2], KS({ e: isKamu ? "fokus" : "teriak", p: u < 0.25 ? "angkat_tangan" : "tunjuk_jelaskan", m: isKamu ? "napas" : "lompat" }));
      });
      const kz = lerp(cz + 0.2, cz - 2.6, jalan);
      P(kap, lerp(0, -0.5, jalan), kz, PI, KS({ e: u < 0.3 ? "kaget" : u < 0.6 ? "syok" : "datar", p: u < 0.6 ? "tangan_pinggang" : "tutup_mulut", m: "napas", nohat: lepas, f: u > 0.3 && u < 0.6 ? "keringat" : "" }));
      if (lepas) {                              // topi terlempar membentuk busur lalu jatuh di geladak
        const uh = cl((t - 19.9) / 1.0, 0, 1), sx = 0, sz = cz + 0.2;
        topiTerbang.visible = true;
        topiTerbang.position.set(sx + 1.8 * uh, Math.max(DK + 0.07, DK + 1.9 + 2.2 * uh - 4.6 * uh * uh), sz + 0.6 * uh);
        topiTerbang.rotation.set(0.5 * (1 - uh), uh * 10, 0.4 * (1 - uh));
      }
    },
    // 36.6-44.9: ruang makan gelap (scene2, kamar c2 berpusat x=40)
    mess(u, t, o) {
      const R = { room: true, dy: 0.12 }, lihat = !!(o && o.ulat) && t >= 39.5;
      ulatGrup.visible = lihat; if (lihat) animUlat(t);
      P(kamu, 41.6, -1.75, [41.6, 2], KS({ e: o && o.mual ? (t < 42.3 ? "merem" : "ngeden") : "kalem", p: "idle" }), R);
      kru.slice(0, 4).forEach((c, i) => P(c, 37.4 + i * 1.5 + (i > 1 ? 0.2 : 0), -1.75, [40, 2], KS({ e: "kalem", p: "idle" }), R));
      P(kap, 43.4, -1.75, [40, 2], KS({ e: "kalem", p: "idle" }), R);
    },
    // 44.9-51: kapal dagang mendekat lalu menyerah. Bajak laut di haluan sisi kanan menghadap kapal dagang;
    // awak dagang panik di geladaknya sendiri (kapal dagang baru), lalu angkat tangan setelah layar diturunkan.
    dagang(u, t, o) {
      const gampang = o && o.gampang, kd = KD(), mp = ship.worldToLocal(kd.pos().clone()), hadap = [mp.x, mp.z];
      P(kap, 2.6, 7.4, hadap, KS({ e: gampang ? "ketawa" : "pede", p: gampang ? "tangan_pinggang" : "tunjuk_jelaskan", m: gampang ? "joget" : "napas" }));
      P(kamu, 1.2, 6.2, hadap, KS({ e: gampang ? "girang" : "kaget", p: gampang ? "angkat_tangan" : "idle", m: gampang ? "lompat" : "napas" }));
      [[-.6, 9.2], [1.6, 9.6], [3.6, 9.4], [-1.8, 7.4], [-1.6, 5.2]].forEach(([x, z], i) =>
        P(kru[i], x, z, hadap, KS({ e: gampang ? "girang" : "waspada", p: gampang ? "angkat_tangan" : "idle", m: gampang ? "lompat" : "napas" })));
      const R = DG(), nyerah = t >= 48.2;
      [[2.6, -3.2], [2.3, -.6], [1.2, 2.4], [-.4, -6.0], [0, 8.0]].forEach(([x, z], i) =>
        P(dg[i], x, z, [9, z + (i - 2) * .3], KS(i === 0 && nyerah ? { e: "takut", p: "serahkan", b: "kantong_koin", m: "napas" }
          : { e: nyerah ? "takut" : "kaget", p: "angkat_tangan", m: nyerah ? "napas" : "lompat", f: nyerah ? "keringat" : "garis_kaget" }), R));
    },
    // 47.15-50.1: SERBUAN. Tembakan peringatan; bajak laut berlari ke rel kanan dengan pedang terhunus & tali kait dilempar;
    // awak dagang panik lalu mengangkat tangan (t>=48.2) -> menyerah tanpa perlawanan, sebelum peti diambil.
    serbu(u, t, o) {
      const kd = KD(), mp = ship.worldToLocal(kd.pos().clone()), hadap = [mp.x, mp.z], R = DG(), nyerah = t >= 48.2, maju = ss(0.05, 0.9, u);
      P(kap, lerp(1.4, 3.1, maju), 7.4, hadap, KS({ e: "seram", p: "tusuk", b: "gladius", m: "lari" }));
      P(kamu, 0.9, lerp(5.0, 5.8, maju), hadap, KS({ e: "kaget", p: "tutup_mulut", m: "napas" }));
      [[-0.2, 9.0], [1.4, 9.8], [2.2, 8.6], [-1.2, 6.8], [0.2, 5.0]].forEach(([x, z], i) =>
        P(kru[i], Math.min(3.3, x + maju * (i < 3 ? 1.6 : 1.0)), z, hadap, KS({ e: "seram", p: "angkat_tangan", m: "lari" })));
      [[2.6, -3.2], [2.3, -.6], [1.2, 2.4], [-.4, -6.0], [0, 8.0]].forEach(([x, z], i) =>
        P(dg[i], x, z, [9, z + (i - 2) * .3], KS(i === 0 && nyerah ? { e: "takut", p: "serahkan", b: "kantong_koin", m: "napas" }
          : { e: nyerah ? "takut" : "kaget", p: "angkat_tangan", m: nyerah ? "napas" : "lompat", f: nyerah ? "keringat" : "garis_kaget" }), R));
    },
    // 51-52.3: PERAMPASAN. Papan titian terpasang; dua bajak laut memikul peti dari kapal dagang ke kapal bajak laut,
    // dua lagi mengancam awak dagang dengan pedang; kapten & Kamu menunggu di sisi kapal sendiri.
    rampas(u, t, o) {
      const kd = KD(), jl = kd.jalurPeti(u), R = DG(), W0 = { par: scene, y: 0 }, d = jl.dir;
      const kiri = jl.p.clone().addScaledVector(d, 1.15), kanan = jl.p.clone().addScaledVector(d, -1.15);
      [[kru[0], kiri], [kru[1], kanan]].forEach(([c, q]) => P(c, q.x, q.z, jl.yaw, KS({ e: "ngeden", p: "angkat_tangan", m: "jalan" }), { par: scene, y: q.y }));
      P(kru[2], 3.0, 2.6, [9, 1.0], KS({ e: "seram", p: "tusuk", b: "gladius", m: "getar_marah" }), R);
      P(kru[3], 3.2, -4.4, [9, -2.0], KS({ e: "seram", p: "tusuk", b: "gladius", m: "getar_marah" }), R);
      P(kap, 2.7, 6.0, [5.4, 7.4], KS({ e: "ketawa", p: "tunjuk_jelaskan", m: "joget" }));
      P(kamu, 1.1, 5.0, [5.4, 7.4], KS({ e: "girang", p: "angkat_tangan", m: "lompat" }));
      [[1.3, -.8], [1.0, 1.0], [.4, -3.2], [1.2, 3.8]].forEach(([x, z], i) =>
        P(dg[i], x, z, [9, z], KS({ e: i === 0 ? "syok" : "takut", p: i === 1 ? "tutup_mulut" : "angkat_tangan", m: "napas", f: i === 2 ? "keringat" : "" }), R));
    },
    // 51-59: peti (z=-0.8). Semua tokoh di sisi haluan peti, menghadap peti, supaya kamera dari buritan melihat peti + wajah mereka
    peti(u, t, o) {
      const mode = (o && o.mode) || "tutup";
      const sedih = mode === "sedih" || mode === "dokumen";
      const E1 = { tutup: "girang", buka: "kaget", sedih: "takut", dokumen: "syok" }[mode];
      // Semua di sisi peti / sebelum papan asuransi (papan menggantung di z=1) agar tidak menembus papan
      P(kap, 1.5, -0.8, [0, -0.8], KS({ e: sedih ? "syok" : "ketawa", p: sedih ? "garuk_kepala" : "angkat_tangan", m: sedih ? "napas" : "lompat", f: sedih ? "keringat" : "" }));
      P(kamu, -1.5, -0.8, [0, -0.8], KS({ e: sedih ? "bingung" : "girang", p: sedih ? "tangan_pinggang" : "angkat_tangan", m: sedih ? "napas" : "lompat", f: sedih ? "tanya" : "" }));
      [[-2.6, -1.9], [2.6, -1.9], [-2.7, 0.0], [2.7, 0.0], [2.1, -3.0]].forEach(([x, z], i) => {
        P(kru[i], x, z, [0, -0.8], KS({ e: E1, p: sedih ? "tutup_mulut" : "angkat_tangan", m: sedih ? "napas" : "lompat", f: sedih && i === 0 ? "keringat" : "" }));
      });
    },
    // 59-68.9: perayaan di lingkaran voting + tumpukan koin (busur kru di haluan, Kamu menghadap buritan/kamera)
    rayakan(u, t, o) {
      const R = 2.6, cz = VCZ;
      kru.forEach((c, i) => {
        const a = (i / (kru.length - 1) - 0.5) * PI * 1.5;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0, cz], KS({ e: "girang", p: "angkat_tangan", m: "lompat" }));
      });
      P(kamu, 0.5, cz - 1.0, PI, KS({ e: o && o.pede ? "pede" : "kaget", p: o && o.pede ? "pegang_benda" : "idle", b: o && o.pede ? "kantong_koin" : "", m: "napas" }));
      P(kap, -1.1, cz - 1.4, PI, KS({ e: "ketawa", p: "tangan_pinggang", m: "joget" }));
    },
    // 59-60.5: awak dagang selamat (tidak disakiti), kapal dagang berlayar pergi
    pergi(u, t, o) {
      const R = DG();
      [[2.2, -4.0], [1.4, -1.8], [2.4, 0.8], [1.6, 2.9], [2.3, 5.2]].forEach(([x, z], i) =>
        P(dg[i], x, z, [9, z], KS([{ e: "kalem", p: "lambai", m: "napas" }, { e: "girang", p: "lambai", m: "lompat" }, { e: "ketawa", p: "angkat_tangan", m: "lompat" }, { e: "girang", p: "lambai", m: "napas" }, { e: "kalem", p: "tangan_pinggang", m: "napas" }][i]), R));
    },
    // 61.8-64.8: kru bingung menatap dokumen, hanya Kamu yang bisa membacanya
    baca(u, t, o) {
      const R = 2.6, cz = VCZ;
      kru.forEach((c, i) => {
        const a = (i / (kru.length - 1) - 0.5) * PI * 1.5;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0.5, cz - 1.0], KS({ e: "bingung", p: "garuk_kepala", m: "napas", f: i % 2 ? "tanya" : "" }));
      });
      P(kamu, 0.5, cz - 1.0, PI, KS({ e: "pede", p: "catat_buku", m: "napas" }));
      P(kap, -1.1, cz - 1.4, PI, KS({ e: "bingung", p: "garuk_kepala", m: "napas", f: "tanya" }));
    },
    // 64.8-66.9: porsi jarahan terbesar untuk Kamu, sesuai kontrak
    jarahan(u, t, o) {
      const R = 2.6, cz = VCZ;
      kru.forEach((c, i) => {
        const a = (i / (kru.length - 1) - 0.5) * PI * 1.5;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0.5, cz - 1.0], KS({ e: i % 2 ? "kalem" : "curiga", p: "tangan_pinggang", m: "napas" }));
      });
      P(kamu, 0.5, cz - 1.0, PI, KS({ e: "pede", p: "pegang_benda", b: "kantong_koin", m: "napas" }));
      P(kap, -1.1, cz - 1.4, PI, KS({ e: "ketawa", p: "tunjuk_jelaskan", m: "napas" }));
    },
    // 66.9-68.9: kru voting (AYE) mengangkat Kamu jadi juru tulis tetap; kapten menyerahkan buku besar
    angkat(u, t, o) {
      const R = 2.6, cz = VCZ, terima = u > 0.4;
      kru.forEach((c, i) => {
        const a = (i / (kru.length - 1) - 0.5) * PI * 1.5;
        P(c, Math.sin(a) * R * 0.9, cz + Math.cos(a) * R, [0.5, cz - 1.0], KS({ e: "girang", p: "angkat_tangan", m: "lompat" }));
      });
      P(kamu, 0.5, cz - 1.0, PI, KS(terima ? { e: "girang", p: "catat_buku", b: "pena_bulu", bk: "buku_besar", m: "napas" } : { e: "kaget", p: "idle", m: "napas" }));
      P(kap, -1.1, cz - 1.4, PI, KS({ e: "ketawa", p: terima ? "tangan_pinggang" : "serahkan", b: terima ? "" : "buku_besar", m: "napas" }));
    },
    // 68.9-74.6: kabin kapten (scene2 kamar c1). Mereka berdiri di belakang meja (y dinaikkan agar tampak duduk)
    kabin(u, t, o) {
      const R = { room: true, dy: 0.55 };
      animKabin(t);
      P(kamu, -0.7, -2.8, 0.45, KS({ e: o && o.pilih ? "curiga" : "kalem", p: "idle", m: "napas" }), R);
      P(kap, 2.2, -2.9, -0.3, KS({ e: "pede", p: "tangan_pinggang", bk: "buku_besar" }), R);
    }
  };

  /* =====================================================================
     KAMERA khusus mode 60-69 (dipanggil lewat want() -> Episode1Visual.cam)
     ===================================================================== */
  const W = (x, y, z) => { ship.updateMatrixWorld(true); return ship.localToWorld(new V(x, y, z)); };
  const hd = (c) => c.head().getWorldPosition(new V());
  const AKTOR = Object.values(ACTORS);
  // Bingkai otomatis: jarak dihitung dari sebaran titik & rasio layar (aman untuk potret)
  function bingkai(pts, dirLokal, o) {
    o = o || {};
    const c = new V(); pts.forEach((p) => c.add(p)); c.multiplyScalar(1 / pts.length);
    let r = 0; pts.forEach((p) => { r = Math.max(r, p.distanceTo(c)); });
    const as = camera.aspect || 1.78;
    // Portrait: dulu jarak dibagi rasio layar (0.56) -> kamera mundur 1.8x, naik menembus layar kapal & tokoh jadi kecil.
    // Sekarang lensa dilebarkan sedikit dan pembagi rasio dilunakkan (as^0.65), jarak ~40% lebih dekat.
    const f = as < 1 ? Math.min(70, (o.f || 46) * 1.28) : (o.f || 46), th = Math.tan(f * PI / 360);
    const dist = Math.max(o.min || 2.6, (r + (o.pad == null ? 1.0 : o.pad)) / (th * (as < 1 ? Math.pow(as, 0.65) : 1)));
    ship.updateMatrixWorld(true);
    const o0 = ship.localToWorld(new V(0, 0, 0)), d = ship.localToWorld(new V(dirLokal[0], dirLokal[1], dirLokal[2])).sub(o0).normalize();
    const tgt = c.clone().add(new V(0, o.lift || 0, 0));
    return { p: tgt.clone().addScaledVector(d, dist), t: tgt, f, k: 3, r: o.roll || 0, hh: 0.012, fokus: o.fokus || [] };
  }
  // Arah menghadap wajah (koordinat lokal kapal) + sedikit geser samping/atas
  // dorong/tarik kamera sepanjang garis pandang mengikuti jam audio asli (a..b detik): k0 -> k1 = pengali jarak
  const dolly = (r, a, b, k0, k1) => { const au = audioEl(), ta = au && Number.isFinite(au.currentTime) ? au.currentTime : a, k = lerp(k0, k1, ss(a, b, ta)); r.p = r.t.clone().add(r.p.clone().sub(r.t).multiplyScalar(k)); return r; };
  const depan = (c, yaw, naik) => { const a = c.obj.rotation.y + (yaw || 0); return [Math.sin(a), naik == null ? 0.12 : naik, Math.cos(a)]; };
  const SIDE = [1, 0.35, 0.12];

  /* ---- Penghindar halangan: uji garis pandang target->kamera terhadap benda solid & tokoh lain; bila terhalang coba sudut lain ---- */
  const ray = new T3.Raycaster(), YAXIS = new V(0, 1, 0);
  const isAktor = (o) => { while (o) { if (AKTOR.some((c) => c.obj === o)) return true; o = o.parent; } return false; };
  const tebal = (o) => {                      // tali/kabel tipis dilewati; layar (bidang tipis tapi lebar) tetap dianggap penghalang
    if (o.userData.__solid != null) return o.userData.__solid;
    let ok = true;
    try { const g = o.geometry; if (g) { if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, d = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z].sort((x, y) => x - y); ok = d[1] > 0.14; } } catch (e) {}
    o.userData.__solid = ok; return ok;
  };
  function jelas(p, t, fokus) {
    const dir = p.clone().sub(t), dist = dir.length(); dir.normalize();
    ray.set(t.clone(), dir); ray.far = dist;
    let hits = []; try { hits = ray.intersectObjects(scene.children, true); } catch (e) {}
    for (const h of hits) {
      const o = h.object, m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!o.visible || o.isSprite || !m || m.transparent || m.blending === T3.AdditiveBlending || isAktor(o) || !tebal(o)) continue;
      if (h.distance > 0.35 && h.distance < dist - 0.3) return false;
    }
    for (const c of AKTOR) {
      if (!c.obj.visible || fokus.indexOf(c) >= 0) continue;
      const hp = hd(c), v = hp.clone().sub(t), s = cl(v.dot(dir), 0, dist);
      if (s > 0.4 && s < dist - 0.15 && hp.distanceTo(t.clone().addScaledVector(dir, s)) < 0.9) return false;
    }
    return true;
  }
  const pilih = {};
  const CAND = [[0, 0], [0.45, 0], [-0.45, 0], [0.9, 0], [-0.9, 0], [0, 0.4], [0.5, 0.4], [-0.5, 0.4], [1.4, 0.35], [-1.4, 0.35], [2.0, 0.35], [-2.0, 0.35], [PI, 0.4]];
  function bebas(mode, res) {
    const now = performance.now() / 1000, base = res.p.clone().sub(res.t), d = base.length(), c0 = pilih[mode];
    const posisi = (yaw, up) => { const v = base.clone().normalize().applyAxisAngle(YAXIS, yaw); v.y += up; return res.t.clone().addScaledVector(v.normalize(), d); };
    if (!(c0 && now - c0.at < 0.35)) {
      let best = null;
      const urut = c0 ? [[c0.yaw, c0.up]].concat(CAND) : CAND;
      for (const [yaw, up] of urut) { if (jelas(posisi(yaw, up), res.t, res.fokus)) { best = { yaw, up }; break; } }
      pilih[mode] = Object.assign(best || { yaw: 0, up: 0.3 }, { at: now });
    }
    const c = pilih[mode]; res.p = posisi(c.yaw, c.up); return res;
  }

  const sh = () => { const d = window.__shotDur || 1, u = (window.__shotU || 0) / d; return Math.min(1, Math.max(0, u)); };   // progres shot 0..1 (Episode 3)
  function camRaw(mode, short) {
    const as = camera.aspect || 1.78;
    switch (mode) {
      case 60: return bingkai([hd(kap), hd(kamu), hd(kru[0]), hd(kru[2])], SIDE, { f: 50, pad: 1.7, lift: -0.15, fokus: [kap, kamu, kru[0], kru[2]] });   // Wide malam: kepungan
      case 61: return bingkai([hd(kap), hd(kamu)], [0.9, 0.2, -0.5], { f: 42, pad: 1.0, lift: -0.2, fokus: [kap, kamu] });                                       // Medium: pedang menodong
      case 62: return bingkai([hd(kamu)], depan(kamu, 0.4, 0.1), { f: 40, pad: 1.0, min: 2.4, lift: -0.05, fokus: [kamu] });                                      // Close wajah Kamu
      case 63: return bingkai([hd(kap), hd(kamu)], [-0.8, 0.3, -0.6], { f: 46, pad: 1.2, fokus: [kap, kamu] });                                                   // Dua-shot sisi lain
      case 64: return bingkai([hd(kap)], depan(kap, 0.35, 0.1), { f: 40, pad: 1.0, min: 2.4, fokus: [kap] });                                                     // Close wajah Kapten
      case 65: return bingkai([hd(kap), hd(kamu)], [0, 0.22, -1], { f: 46, pad: 1.2, fokus: [kap, kamu] });                                                       // Dua-shot di bawah tiang
      case 70: return bingkai([hd(kap), hd(kamu), hd(kru[0]), hd(kru[2]), hd(kru[4])], [0, 0.6, -1], { f: 54, pad: 1.7, lift: -0.2, fokus: AKTOR });              // Lingkaran voting / perayaan (wide)
      case 71: return bingkai([hd(kamu)], depan(kamu, 0.25, 0.12), { f: 42, pad: 1.0, min: 2.6, lift: -0.05, fokus: [kamu] });                                    // Close Kamu menghadap kamera
      case 72: return bingkai([W(0, DK + 0.7, -0.8), hd(kamu), hd(kap)], [0.1, 0.8, -1], { f: 50, pad: 1.5, fokus: [kamu, kap] });                                // Peti dari buritan, tokoh di belakang peti
      case 76: { // kapal dagang mendekat dari kejauhan, tampak buritan berjendela & layar penuh (dari haluan kapal bajak laut)
        const kd = KD(), c = kd.pos(); return { p: W(2.2, 5.6, 15.5), t: c.clone().add(new V(-1, 7, 0)), f: short ? 58 : 50, k: 3, r: 0, hh: 0.012 }; }
      case 107: { // kapal dagang mendekat: bentang samping dari atas haluan kiri kapal bajak laut, kapal dagang utuh tanpa terhalang layar
        const kd = KD(), c = kd.pos(); return { p: new V(3.0, 3.6, 27), t: c.clone().add(new V(0, 5.0, 0)), f: short ? 66 : 58, k: 3, r: 0, hh: 0.012 }; }
      case 77: { // bentang luas dari luar: layar turun, bendera putih naik, jangkar jatuh (sisi luar kapal dagang)
        const kd = KD(); return { p: kd.W(-24, 8.0, 14), t: kd.W(-1, 8.5, 1.5), f: short ? 66 : 50, k: 3, r: 0, hh: 0.012 }; }
      case 78: { // perampasan: papan titian & peti dipikul menyeberang (dilihat dari sisi buritan celah antar kapal, agak tinggi)
        const kd = KD(), jl = kd.jalurPeti(cl(jam(51) - 51, 0, 1.3) / 1.3), c = jl.p.clone().add(new V(0, .9, 0));
        return { p: new V(8.4, 5.7, 19.8), t: new V(9.3, 3.5, 7.4), f: short ? 58 : 44, k: 3, r: 0, hh: 0.014 }; }
      case 79: { // serbuan: dari belakang barisan bajak laut di rel kanan, menatap kapal dagang; kilat meriam di sisi
        return { p: W(-1.6, 3.8, 3.6), t: W(7.5, 3.1, 8.4), f: short ? 64 : 52, k: 3, r: 0, hh: 0.012 }; }
      case 80: { // kapal dagang jauh yang melihat bendera hitam & tetap mendekat (dilihat dari haluan kapal bajak laut)
        const q = KD().jauhPos(); return { p: W(8.5, 5.2, 12.5), t: q.add(new V(0, 5, 0)), f: short ? 60 : 46, k: 3, r: 0, hh: 0.012 }; }
      case 81: // close-up biskuit patah penuh ulat di atas meja (scene2)
        return { p: new V(40.55, 1.5, 1.0), t: new V(40.44, 1.2, -0.1), f: as < 1 ? 50 : 38, k: 3, r: 0, hh: 0.006 };
      case 82: { // awak dagang di geladak kapal yang berlayar pergi (kamera menempel di sisi kapal dagang)
        const kd = KD(); return { p: kd.W(12, 6, 0), t: kd.W(0, 3, 0.5), f: short ? 62 : 52, k: 3, r: 0, hh: 0.01 }; }
      case 75: {
        // Portrait: rumus bingkai mendorong kamera 11 m ke atas menembus layar kapal -> dua-shot rendah & dekat di depan meja
        if (as < 1) return { p: W(2.7, DK + 2.5, -3.2), t: W(0.2, DK + 1.55, -7.5), f: 64, k: 3, r: 0, hh: 0.012, fokus: [kap, kamu] };   // portrait: dari sisi kanan meja, bebas dari tiang & layar
        return bingkai([hd(kap), hd(kamu)], [0, 0.45, 1], { f: 46, pad: 1.7, lift: -0.35, fokus: [kap, kamu] }); }           // Dua-shot kapten & Kamu di balik meja kontrak
      case 74: { // Kontrak digelar: dari haluan, agak tinggi, perlahan mendorong masuk mengikuti kontrak membuka
        const tt = jam(0), u = ss(12.4, 14.55, tt);
        if (as < 1) { const d = lerp(3.3, 2.8, u), tz = -6.4; return { p: W(1.5 - 0.3 * u, DK + lerp(2.3, 2.05, u), tz + d), t: W(0.1, DK + 1.0, tz), f: 58, k: 3, r: 0, hh: 0.01 }; }   // portrait: di bawah layar kapal, dekat meja
        const th = Math.tan(46 * PI / 360), jauh = Math.max(4.6, 2.55 / (th * Math.min(1, as))), dekat = jauh * 0.82;
        const d = lerp(jauh, dekat, u), tz = -6.4;
        return { p: W(0.5 - 0.3 * u, DK + lerp(3.0, 2.5, u), tz + d), t: W(0, DK + 1.15, tz), f: 46, k: 3, r: 0, hh: 0.01 }; }
      // ---- Episode 2: demokrasi & rapat darurat. Dibingkai otomatis dari kepala tokoh + properti (timbangan z=VC+2.45, meja z=VC+0.5, papan z=VC+2.9), lalu didorong pelan (dolly) searah gerak adegan.
      case 83: { // timbangan suara + kapten: dorong masuk saat surat suara berdatangan
        const r = bingkai([hd(kap), W(0, DK + 2.75, VCZ + 2.45), W(1.2, DK + 2.0, VCZ + 2.45), W(-1.2, DK + 1.7, VCZ + 2.45)], [0.12, 0.42, -1], { f: 46, pad: 0.9, min: 3.4, lift: 0.1, fokus: [kap] });
        return dolly(r, 36.4, 38.9, 1.12, 0.88); }
      case 84: { // papan presentasi (+ Kamu di sisinya): mendekat perlahan ke papan
        const r = bingkai([W(-1.1, DK + 2.7, VCZ + 2.9), W(1.1, DK + 2.7, VCZ + 2.9), W(-1.1, DK + 1.2, VCZ + 2.9), W(1.1, DK + 1.2, VCZ + 2.9), hd(kamu)], [-0.18, 0.12, -1], { f: as < 1 ? 60 : 42, pad: 0.35, min: 3.0, fokus: [] });
        return dolly(r, 42.0, 47.0, 1.1, 0.9); }
      case 86: { // meja rapat: palu, kertas resolusi, kotak suara (dari samping-atas)
        const r = bingkai([W(-0.7, DK + 1.15, VCZ + 0.55), W(0.05, DK + 0.9, VCZ + 0.5), W(0.62, DK + 1.3, VCZ + 0.45)], as < 1 ? [1.0, 0.95, 0.25] : [0.35, 0.75, -1], { f: 44, pad: 0.7, min: as < 1 ? 2.0 : 2.6, fokus: [] });   // portrait: dari samping-atas meja, tidak di atas kepala kapten
        return dolly(r, 41.6, 43.0, 1.0, 0.9); }
      case 87: { // wide demokrasi: lingkaran kru + timbangan + kapten
        return bingkai([hd(kap), hd(kamu), hd(kru[0]), hd(kru[2]), hd(kru[4]), W(0, DK + 2.8, VCZ + 2.45)], [0, 0.55, -1], { f: 54, pad: 1.3, lift: 0.1, fokus: AKTOR }); }
      case 88: { // wide rapat: kru + meja + papan presentasi
        return bingkai([hd(kap), hd(kamu), hd(kru[0]), hd(kru[2]), hd(kru[3]), W(0, DK + 2.8, VCZ + 2.9), W(0, DK + 0.85, VCZ + 0.5)], [0.1, 0.55, -1], { f: 54, pad: 1.2, lift: 0.0, fokus: AKTOR }); }
      // ---- Episode 2: gudang bawah dek (scene2 x=200; Kamu = tokoh, tangga di x+4..6, meja stok di x-0.6)
      case 89: return { p: new V(196.2, 2.0, 3.5), t: new V(202.6, 1.5, -1.0), f: as < 1 ? 74 : 58, k: 3, r: 0, hh: 0.01 };          // gudang wide: palka & tangga
      case 90: { const h = hd(kamu); return { p: new V(Math.max(193.6, h.x - 2.3), cl(1.5 + 0.3 * (h.y - 1.2), 1.4, 2.3), Math.min(3.5, h.z + 2.9)), t: new V(h.x - 0.4, h.y - 0.15, h.z), f: as < 1 ? 70 : 52, k: 3, r: 0, hh: 0.012 }; }   // mengikuti Kamu
      case 91: return { p: new V(201.9, 1.6, 3.2), t: new V(199.4, 1.15, 0.7), f: as < 1 ? 70 : 46, k: 3, r: 0, hh: 0.01 };           // meja stok, Kamu & lentera (portrait FOV 62→70: Kamu tidak terpotong kanan)
      case 92: return { p: new V(199.51, 1.5, 1.7), t: new V(199.4, 1.2, 0.6), f: as < 1 ? 50 : 38, k: 3, r: 0, hh: 0.006 };          // close-up biskuit berulat
      // ---- Episode 2: pelabuhan angkatan laut (scene2 x=300; dermaga z -4..4, tiang gantungan di x+4)
      case 93: return { p: new V(296.5, 2.3, 8.2), t: new V(300.6, 1.2, -0.8), f: as < 1 ? 76 : 60, k: 3, r: 0, hh: 0.01 };            // dermaga wide: prajurit menyerbu
      case 94: { const h = hd(kamu); return { p: new V(h.x + (as < 1 ? 2.7 : -2.2), as < 1 ? 2.1 : 1.5, h.z + (as < 1 ? 1.1 : 3.4)), t: new V(h.x - (as < 1 ? 0.2 : -0.3), h.y - (as < 1 ? 0.25 : 0.15), h.z), f: as < 1 ? 66 : 48, k: 3, r: 0, hh: 0.012, fokus: [kamu] }; }   // medium: Kamu digiring (portrait: dari samping kanan, menghindar halangan otomatis)
      case 95: return { p: new V(303.4, 2.1, 7.0), t: new V(304.0, 1.8, 0.2), f: as < 1 ? 86 : 56, k: 3, r: 0, hh: 0.01 };              // tiang gantungan wide (portrait FOV 72→86: Kamu tidak terpotong kiri)
      case 96: return { p: new V(304.3, 1.5, 3.4), t: new V(304.0, 2.2, 0.4), f: as < 1 ? 58 : 42, k: 3, r: 0, hh: 0.008 };            // tali gantungan di atas kepala Kamu
      // ---- Episode 2: dek kapal dagang (scene2 x=500) & persimpangan penutup (scene2 x=400)
      case 97: return { p: new V(-126.4, 3.3, 7.4), t: new V(-124.0, 1.8, 1.2), f: as < 1 ? 78 : 62, k: 3, r: 0, hh: 0.01 };                 // dek dagang wide: bajak laut naik lewat papan
      case 98: { const h = hd(kamu); return { p: new V(Math.min(h.x + 0.2, -117.8), 2.35, h.z + 3.9), t: new V(Math.min(h.x + 1.3, -117.0), h.y - 0.2, h.z - 0.2), f: as < 1 ? 66 : 50, k: 3, r: 0, hh: 0.012 }; }   // mengikuti Kamu menyeberang
      case 99: return { p: new V(-118.2, 2.6, 5.2), t: new V(-117.0, 2.2, 1.2), f: as < 1 ? 80 : 52, k: 3, r: 0, hh: 0.008 };                 // meja: dokumen dicap (portrait FOV 66→80: Kamu tidak terpotong kiri)
      case 100: return { p: new V(-124.4, 3.5, 7.0), t: new V(-124.8, 1.9, 0.8), f: as < 1 ? 74 : 56, k: 3, r: 0, hh: 0.01 };               // peti diangkut ke papan titian
      case 101: return { p: new V(-120.0, 2.8, 8.4), t: new V(-120.0, 2.5, 0.8), f: as < 1 ? 78 : 56, k: 3, r: 0, hh: 0.01 };               // dua tumpukan koin
      case 102: return { p: new V(-119.6, 3.3, 8.6), t: new V(-119.6, 3.5, -1.0), f: as < 1 ? 80 : 56, k: 3, r: 0, hh: 0.01 };              // polis asuransi
      case 103: return { p: new V(120.0, 3.1, 6.6), t: new V(120.0, 2.6, -4.0), f: as < 1 ? 76 : 60, k: 3, r: 0, hh: 0.01 };               // persimpangan wide
      case 104: return { p: new V(118.0, 2.6, 3.8), t: new V(115.4, 2.3, -3.2), f: as < 1 ? 66 : 48, k: 3, r: 0, hh: 0.01 };              // sisi kantor
      case 105: return { p: new V(122.0, 2.6, 3.8), t: new V(123.8, 2.5, -3.4), f: as < 1 ? 66 : 48, k: 3, r: 0, hh: 0.01 };              // sisi kapal
      case 106: { const h = hd(kamu); return { p: new V(h.x, h.y + 0.05, h.z + 3.3), t: new V(h.x, h.y - 0.08, h.z), f: as < 1 ? 56 : 40, k: 3, r: 0, hh: 0.008 }; }   // close Kamu menghadap penonton
      case 66: return { p: new V(40.2, 1.75, 3.0), t: new V(40, 1.15, -1.1), f: as < 1 ? 78 : 58, k: 3, r: 0, hh: 0.01 };            // Ruang makan (scene2)
      case 69: return { p: new V(3.1, 2.15, 2.5), t: new V(0.45, 1.5, -2.5), f: as < 1 ? 70 : 54, k: 3, r: 0, hh: 0.008 };          // Kabin (scene2)
      // ---- Episode 3: dermaga pengadilan (scene2 x=400) ----
      case 108: { const u = sh(); return { p: new V(401.0 - u * 0.5, 1.75, -3.4), t: new V(401.6, 1.0, 2.0), f: as < 1 ? 70 : 54, k: 3, r: 0, hh: 0.01 }; }   // sudut balik dari pintu pengadilan: kru digiring, wajah terlihat
      case 109: { const h = hd(kamu); return h ? { p: new V(h.x + 1.5, h.y + 0.3, h.z + 3.0), t: new V(h.x, h.y - 0.1, h.z), f: as < 1 ? 60 : 44, k: 3, r: 0, hh: 0.01 } : { p: new V(402.0, 2.0, 4.0), t: new V(400.0, 1.2, 0.0), f: as < 1 ? 60 : 44, k: 3, r: 0, hh: 0.01 }; }   // close kapten & Kamu ditangkap
      case 110: return { p: new V(400.0, 3.5, 6.0), t: new V(400.0, 2.5, -6.0), f: as < 1 ? 70 : 54, k: 3, r: 0, hh: 0.01 };       // ext pengadilan: pintu masuk
      // ---- Episode 3: ruang sidang (scene2 x=500) ----
      case 111: { const u = sh(); return { p: new V(500.0 + Math.sin(u * 1.2) * 0.4, 2.9 - u * 0.25, 6.6 - u * 1.3), t: new V(500.0, 2.15, -2.0), f: as < 1 ? 74 : 58, k: 3, r: 0, hh: 0.01 }; }   // wide sidang + push-in pelan
      case 112: { const u = sh(); return { p: new V(497.6 + u * 0.8, 2.0, 2.2), t: new V(499.0 + u * 0.4, 1.6, -1.2), f: as < 1 ? 64 : 48, k: 3, r: 0, hh: 0.01 }; }   // close terdakwa: truck pelan
      case 113: { const h = hd(kamu); return h ? { p: new V(h.x - 0.5, h.y + 0.1, h.z + 3.0), t: new V(h.x, h.y - 0.05, h.z), f: as < 1 ? 54 : 40, k: 3, r: 0, hh: 0.008 } : { p: new V(500.0, 2.2, 2.5), t: new V(500.0, 1.8, -1.0), f: as < 1 ? 54 : 40, k: 3, r: 0, hh: 0.008 }; }   // close Kamu
      case 114: return { p: new V(503.4, 2.7, 1.5), t: new V(503.9, 1.5, -1.3), f: as < 1 ? 64 : 50, k: 3, r: 0, hh: 0.01 };       // meja bukti: Kamu buka buku (kamera di depan galeri)
      case 115: { const u = sh(); return { p: new V(504.3, 3.3 - u * 0.2, 0.55 - u * 0.25), t: new V(504.14, 1.8, -1.0), f: as < 1 ? 54 : 42, k: 3, r: 0, hh: 0.006 }; }       // close dari atas: lembaran buku membalik, stempel TERBUKTI SUAP
      case 132: { const u = sh(); return { p: new V(601.95 - u * 0.1, 2.45, 3.45 - u * 0.25), t: new V(601.2, 2.1, 1.6), f: as < 1 ? 56 : 44, k: 3, r: 0, hh: 0.005 }; }   // gembok KLIK terkunci, buku sitaan terlihat di balik jeruji
      case 133: { const u = sh(); return { p: new V(599.0, 2.35, 0.1 + u * 0.3), t: new V(598.3, 2.25, 3.4), f: as < 1 ? 64 : 48, k: 3, r: 0, hh: 0.008 }; }   // dari dalam sel menembus jeruji: hakim mengintip berkeringat
      case 134: { const M = window.__ep3Markas, h = M && M.hakim ? M.hakim.obj.position : new V(700.3, 0, 0.2), u = sh(); return { p: new V(h.x + 0.15, 1.5, h.z + 2.6 - u * 1.3), t: new V(h.x, 1.42, h.z), f: as < 1 ? 52 - u * 10 : 40 - u * 8, k: 3, r: 0.03, hh: 0.004 }; }   // ZOOM cepat wajah hakim tersenyum
      case 135: { const u = sh(); return { p: new V(797.3 - u * 0.4, 1.75, -0.9 - u * 0.6), t: new V(796.05, 1.05, -4.7), f: as < 1 ? 62 : 48, k: 3, r: 0, hh: 0.01 }; }   // BIROKRAT: kantor pajak, tumpukan berkas
      case 136: { const u = sh(); return { p: new V(796.55, 1.75 - u * 0.05, -2.0 + u * 0.2), t: new V(796.0, 1.4, -4.7), f: as < 1 ? 56 - u * 6 : 42 - u * 4, k: 3, r: 0.02, hh: 0.006 }; }   // close: menstempel berkas, mengantuk
      case 137: { const u = sh(); return { p: new V(806.6 - u * 0.4, 1.7, -0.6 - u * 0.5), t: new V(805.0, 1.15, -5.2), f: as < 1 ? 64 : 50, k: 3, r: 0, hh: 0.01 }; }   // PENSIUN: pantai senja
      case 138: { const u = sh(); return { p: new V(805.4, 1.72, -1.85 + u * 0.2), t: new V(804.7, 1.42, -4.3), f: as < 1 ? 54 - u * 6 : 42 - u * 4, k: 3, r: -0.02, hh: 0.006 }; }   // close: santai, melambai
      case 139: { const u = sh(); return { p: new V(800.0, 1.85, 7.0 - u * 0.8), t: new V(800.0, 1.85, -0.8), f: as < 1 ? 66 : 50, k: 3, r: 0, hh: 0.008 }; }   // persimpangan: Kamu + papan panah utuh
      case 129: { const u = sh(); return { p: W(1.9 - u * 0.3, DK + 3.9 - u * 0.3, 18.4 - u * 0.5), t: W(-0.3, DK + 0.9, 12.6), f: as < 1 ? 70 : 52, k: 3, r: 0, hh: 0.012 }; }   // dek kapal dari atas haluan: kru tertangkap & penjaga AL (scene utama)
      case 130: { const u = sh(); return { p: new V(701.7 - u * 0.3, 1.85, 3.7 - u * 0.4), t: new V(699.85, 1.25, 0.95), f: as < 1 ? 60 : 46, k: 3, r: 0, hh: 0.01 }; }   // hakim menyodorkan surat kerja sama ke Kamu
      case 131: { const u = sh(); return { p: new V(700.0 + Math.sin(u * 1.4) * 0.3, 1.95, 4.3 - u * 0.5), t: new V(699.95, 1.2, 0.9), f: as < 1 ? 62 : 48, k: 3, r: 0, hh: 0.01 }; }   // stempel DISETUJUI & jabat tangan
      case 127: { const u = sh(); return { p: new V(501.3 - u * 0.4, 2.65, -0.3 + u * 0.4), t: new V(498.3, 1.85, 2.9), f: as < 1 ? 70 : 54, k: 3, r: 0, hh: 0.012 }; }   // sudut balik: galeri kiri marah menghadap kamera
      case 116: { const u = sh(); return as < 1 ? { p: new V(500.5, 3.95 - u * 0.1, 0.0 - u * 0.6), t: new V(500.0, 3.35, -3.85), f: 54 - u * 8, k: 3, r: 0, hh: 0.006 }
                              : { p: new V(500.6, 4.0, 0.6 - u * 0.6), t: new V(500.0, 3.45, -3.85), f: 44 - u * 6, k: 3, r: 0, hh: 0.006 }; }     // close hakim dari atas kepala terdakwa + push-in
      case 117: { const u = sh(); return { p: new V(501.3, 3.6, -1.35), t: new V(500.35, 3.35, -3.55), f: (as < 1 ? 60 : 46) - u * 5, k: 3, r: -0.04, hh: 0.004 }; }     // high-front: palu di depan, hakim panik di belakang
      // ---- Episode 3: penjara (scene2 x=600) ----
      case 118: return { p: new V(600.0, 2.8, 6.0), t: new V(600.0, 1.5, 0.0), f: as < 1 ? 72 : 56, k: 3, r: 0, hh: 0.01 };        // wide penjara
      case 128: { const u = sh(); return { p: new V(601.1 + u * 0.2, 2.65, 4.7), t: new V(601.8, 1.75, -1.2), f: as < 1 ? 60 : 44, k: 3, r: 0, hh: 0.008 }; }       // pintu sel dibanting (KLANG!) dilihat dari kiri, sipir keluar ke kanan
      case 119: return { p: new V(600.7, 2.0, 3.6), t: new V(601.2, 1.5, -1.8), f: as < 1 ? 52 : 40, k: 3, r: 0, hh: 0.008 };       // close jeruji: buku sitaan di atas peti
      // ---- Episode 3: markas besar (scene2 x=700) ----
      case 120: { const u = sh(); return { p: new V(700.0, 2.2 + u * 0.3, 7.6 - u * 0.6), t: new V(700.0, 3.0, -2.0), f: as < 1 ? 78 : 62, k: 3, r: 0, hh: 0.01 }; }       // wide markas: langit, awan & burung terlihat, kru bersorak
      case 121: { const u = sh(); return { p: new V(700.05, 1.5 - u * 0.08, 1.95 - u * 0.1), t: new V(699.85, 0.82, 1.05), f: as < 1 ? 54 : 42, k: 3, r: 0, hh: 0.008 }; }       // close meja: tanda tangan surat perjanjian + koin setoran
      case 122: { const h = hd(kap); return h ? { p: new V(h.x + 2.0, h.y + 0.2, h.z + 3.0), t: new V(h.x, h.y - 0.1, h.z), f: as < 1 ? 60 : 44, k: 3, r: 0, hh: 0.01 } : { p: new V(698.0, 2.0, 5.0), t: new V(698.0, 1.5, 2.0), f: as < 1 ? 60 : 44, k: 3, r: 0, hh: 0.01 }; }   // medium kapten
      // ---- Episode 3: persimpangan penutup (scene2 x=800) ----
      case 123: { const u = sh(); return { p: new V(800.0, 4.6 - u * 1.4, 8.0 - u * 1.5), t: new V(800.0, 1.7, -3.0), f: as < 1 ? 76 : 60, k: 3, r: 0, hh: 0.01 }; }       // wide persimpangan: crane turun
      case 124: { const u = sh(); return { p: new V(802.4 - u * 0.3, 2.6, 2.8), t: new V(796.0, 1.5, -7.6), f: as < 1 ? 62 : 46, k: 3, r: 0, hh: 0.01 }; }       // over-shoulder: dunia birokrat (kantor pajak)
      case 125: { const u = sh(); return { p: new V(797.6 + u * 0.3, 2.6, 2.8), t: new V(804.5, 1.4, -7.0), f: as < 1 ? 62 : 46, k: 3, r: 0, hh: 0.01 }; }       // over-shoulder: dunia pensiun (pantai senja)
      case 126: { const h = hd(kamu); return h ? { p: new V(h.x, h.y + 0.05, h.z + 3.3), t: new V(h.x, h.y - 0.08, h.z), f: as < 1 ? 56 : 40, k: 3, r: 0, hh: 0.008 } : { p: new V(800.0, 2.0, 4.0), t: new V(800.0, 1.5, 1.0), f: as < 1 ? 56 : 40, k: 3, r: 0, hh: 0.008 }; }   // close Kamu menghadap penonton
    }
    return null;
  }
  const lastCam = {};
  const BEBAS = [60, 61, 62, 63, 64, 65, 70, 71, 72, 75, 83, 84, 86, 87, 88, 94];
  function cam(mode, short) {
    let r = camRaw(mode, short);
    if (r && BEBAS.indexOf(mode) >= 0) r = bebas(mode, r);
    if (r) lastCam[mode] = r;
    return r || lastCam[mode] || null;
  }

  /* =====================================================================
     UPDATE tiap frame
     ===================================================================== */
  let aktif = false, adeganSkr = "", optSkr = null, tPrev = performance.now() / 1000, adeganMulai = 0, adeganDur = 1;
  function pasang(nama, u, t, opt) {
    aktif = true; adeganSkr = nama; optSkr = opt || null;
    hideAll();
    if (SET[nama]) SET[nama](cl(u, 0, 1), t, opt || {});
  }
  function bicara(daftar) {                       // daftar: ["kap","kamu",...] yang mulutnya bergerak
    Object.keys(ACTORS).forEach((k) => ACTORS[k].set({ talk: daftar.indexOf(k) >= 0 }));
  }
  function frame() {
    requestAnimationFrame(frame);
    const now = performance.now() / 1000, dt = Math.min(0.05, now - tPrev); tPrev = now;
    if (!aktif) return;
    const t = hostT();
    Object.values(ACTORS).forEach((c) => { if (c.obj.visible) c.update(t, dt); });
  }
  requestAnimationFrame(frame);

  function reset() { aktif = false; hideAll(); adeganSkr = ""; }
  const posKepala = (k) => { const c = ACTORS[k]; return c && c.obj.visible ? hd(c) : null; };

  window.Episode1Visual = Object.freeze({
    cam, pasang, bicara, reset, posKepala, roomModes: [66, 69, 81, 89, 90, 91, 92, 93, 94, 95, 96], ulat: { grup: ulatGrup, anim: animUlat }, actors: ACTORS, Karakter3D,
    get adegan() { return adeganSkr; }
  });
})();