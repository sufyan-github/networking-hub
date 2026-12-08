/* Net3D — a small 3D network stage shared by every module.
   Net3D(stageEl) -> api { load, fly, bits, mark, flash, setSub, clear, reset, guard, ok }
   Falls back to a flat SVG view when WebGL / three.js is unavailable. */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CANCEL = { cancelled: true };
  const TOPS = { router: 0.75, switch: 0.7, l3: 0.85, wlc: 0.7, pc: 1.4, laptop: 0.9, server: 1.8, cloud: 1.35, ap: 0.7, firewall: 1, attacker: 0.9, phone: 0.8, mail: 1.8, dns: 1.8 };

  function Net3D(stage, opts) {
    opts = opts || {};
    const api = { ok: false, gen: 0, speed: 1, nodes: {}, topo: null };
    const T = window.THREE;
    let renderer, scene, cam, group, msgGroup, w = 1, h = 1, center, theta = 0.55, phi = 0.9, dist = 18, home = 18;
    let labels = [], tweens = [], visible = true, last = 0, drag = false;
    const msgLayer = document.createElement('div'); msgLayer.className = 'n3-layer'; stage.appendChild(msgLayer);

    /* ---------- setup ---------- */
    if (T) {
      try {
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
        stage.prepend(renderer.domElement);
        scene = new T.Scene();
        cam = new T.PerspectiveCamera(38, 1, 0.1, 300);
        scene.add(new T.HemisphereLight(0xdff4ff, 0x0b2a3d, 0.85));
        const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(6, 16, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
        Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); scene.add(sun);
        const floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: 0.28 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
        const grid = new T.GridHelper(50, 50, 0x3aa6d8, 0x1b5f86); grid.material.transparent = true; grid.material.opacity = 0.3; scene.add(grid);
        msgGroup = new T.Group(); scene.add(msgGroup);
        center = new T.Vector3();
        api.ok = true;
      } catch (e) { api.ok = false; }
    }
    if (!api.ok) center = { x: 0, y: 0, z: 0 };

    /* ---------- helpers ---------- */
    const V3 = (x, y, z) => api.ok ? new T.Vector3(x, y, z) : { x, y, z };
    function mat(c, extra) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.15 }, extra || {})); }
    function box(wd, ht, dp, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(wd, ht, dp), typeof c === 'number' ? mat(c) : c); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return m; }
    function device(type) {
      const g = new T.Group(), add = m => { g.add(m); return m; };
      const led = mat(0x9be023, { emissive: 0x6fb800, emissiveIntensity: 0.9 });
      const screen = () => mat(0x47b9ec, { emissive: 0x1d7fb0, emissiveIntensity: 0.6 });
      if (type === 'router') {
        const c = add(new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.5, 40), mat(0x2b8fd6))); c.position.y = 0.25; c.castShadow = true;
        const r = add(new T.Mesh(new T.TorusGeometry(0.5, 0.05, 8, 40), mat(0xeaf6fc))); r.rotation.x = Math.PI / 2; r.position.y = 0.51;
        for (let i = 0; i < 4; i++) { const a = add(box(0.34, 0.04, 0.08, 0xeaf6fc, 0, 0.52, 0)); a.rotation.y = i * Math.PI / 2; a.translateX(0.22); }
      } else if (type === 'switch' || type === 'l3' || type === 'wlc') {
        const col = type === 'l3' ? 0x0e7c86 : type === 'wlc' ? 0xe29a2d : 0x1fa595, ht = type === 'l3' ? 0.55 : 0.4;
        add(box(2, ht, 1.1, col, 0, ht / 2, 0));
        for (let i = 0; i < 8; i++) { add(box(0.16, 0.12, 0.02, 0x0a1a22, -0.8 + i * 0.2, ht / 2, 0.56)); if (i % 2 === 0) add(box(0.05, 0.03, 0.02, led, -0.8 + i * 0.2, ht / 2 + 0.1, 0.56)); }
        if (type === 'l3') add(box(2.02, 0.06, 1.12, 0x47b9ec, 0, ht - 0.04, 0));
      } else if (type === 'pc' || type === 'attacker') {
        const body = type === 'attacker' ? 0x3a1414 : 0x22313b;
        add(box(0.9, 0.05, 0.5, body, 0, 0.03, 0.1)); add(box(0.12, 0.45, 0.08, body, 0, 0.27, 0)); add(box(1.15, 0.75, 0.08, body, 0, 0.82, 0));
        add(box(1.03, 0.63, 0.01, type === 'attacker' ? mat(0xff4d4d, { emissive: 0xb01010, emissiveIntensity: 0.7 }) : screen(), 0, 0.82, 0.045));
      } else if (type === 'laptop' || type === 'phone') {
        if (type === 'phone') { add(box(0.45, 0.8, 0.06, 0x22313b, 0, 0.42, 0)); add(box(0.38, 0.68, 0.01, screen(), 0, 0.42, 0.035)); }
        else {
          add(box(1.1, 0.06, 0.75, 0x2c3e4a, 0, 0.03, 0.2));
          const s = add(box(1.1, 0.72, 0.04, 0x2c3e4a, 0, 0.39, -0.17)); s.rotation.x = -0.25;
          const sc = add(box(1, 0.6, 0.01, screen(), 0, 0.39, -0.145)); sc.rotation.x = -0.25;
        }
      } else if (type === 'server' || type === 'mail' || type === 'dns') {
        const col = type === 'mail' ? 0x5b4a8a : type === 'dns' ? 0x2f6e4f : 0x34495e;
        add(box(0.85, 1.6, 0.9, col, 0, 0.8, 0));
        for (let i = 0; i < 4; i++) { add(box(0.7, 0.05, 0.02, 0x47b9ec, 0, 0.3 + i * 0.35, 0.46)); add(box(0.05, 0.05, 0.02, led, 0.3, 0.42 + i * 0.35, 0.46)); }
      } else if (type === 'cloud') {
        [[0, 0.55, 0, 0.6], [0.6, 0.45, 0.1, 0.45], [-0.6, 0.45, 0, 0.48], [0.2, 0.85, -0.1, 0.45], [-0.25, 0.8, 0.15, 0.4]].forEach(p => {
          const s = add(new T.Mesh(new T.SphereGeometry(p[3], 24, 16), mat(0xe3eef4, { roughness: 0.9 }))); s.position.set(p[0], p[1], p[2]); s.castShadow = true;
        });
      } else if (type === 'ap') {
        const d = add(new T.Mesh(new T.CylinderGeometry(0.5, 0.55, 0.14, 32), mat(0xf2f6f8))); d.position.y = 0.07; d.castShadow = true;
        const l = add(new T.Mesh(new T.SphereGeometry(0.07, 12, 8), led)); l.position.y = 0.16;
      } else if (type === 'firewall') {
        add(box(1.6, 0.75, 0.9, 0xc4473a, 0, 0.375, 0));
        for (let i = 0; i < 3; i++) add(box(1.62, 0.03, 0.92, 0x8e2c22, 0, 0.18 + i * 0.2, 0));
      } else {
        add(box(0.8, 0.8, 0.8, 0x888888, 0, 0.4, 0));
      }
      return g;
    }
    function cyl(a, b, r, m) {
      const dir = new T.Vector3().subVectors(b, a), len = dir.length();
      const c = new T.Mesh(new T.CylinderGeometry(r, r, len, 8), m);
      c.position.copy(a).add(b).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      return c;
    }

    /* ---------- 2D projection (fallback) ---------- */
    let b2 = { mnx: -5, mxx: 5, mnz: -5, mxz: 5 };
    function to2D(p) {
      const sx = (w - 40) / (b2.mxx - b2.mnx || 1), sz = (h - 70) / (b2.mxz - b2.mnz || 1), s = Math.min(sx, sz);
      const ox = (w - (b2.mxx - b2.mnx) * s) / 2, oz = (h - (b2.mxz - b2.mnz) * s) / 2;
      return { x: ox + (p.x - b2.mnx) * s, y: oz + (p.z - b2.mnz) * s - (p.y || 0) * 6, z: 0 };
    }
    function toScreen(p) {
      if (!api.ok) return to2D(p);
      const v = new T.Vector3(p.x, p.y, p.z).project(cam);
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, z: v.z };
    }

    /* ---------- load ---------- */
    api.load = function (topo) {
      api.clear(); api.topo = topo; api.nodes = {};
      labels.forEach(l => l.el.remove()); labels = [];
      if (!topo.nodes.length) return;
      const xs = topo.nodes.map(n => n.x), zs = topo.nodes.map(n => n.z);
      const mnx = Math.min(...xs), mxx = Math.max(...xs), mnz = Math.min(...zs), mxz = Math.max(...zs);
      b2 = { mnx: mnx - 1.5, mxx: mxx + 1.5, mnz: mnz - 2, mxz: mxz + 1.5 };
      if (api.ok) {
        if (group) { scene.remove(group); group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
        group = new T.Group(); scene.add(group);
        (topo.zones || []).forEach(zn => {
          const m = new T.Mesh(new T.BoxGeometry(zn.w, 0.04, zn.d), new T.MeshStandardMaterial({ color: zn.color || 0x1d6f99, transparent: true, opacity: 0.32 }));
          m.position.set(zn.x, 0.02, zn.z); group.add(m);
        });
        topo.nodes.forEach(n => {
          const d = device(n.type); d.position.set(n.x, 0, n.z); d.userData = n; group.add(d); api.nodes[n.id] = { obj: d, n };
        });
        const wire = mat(0x7fd3f7, { emissive: 0x1d6f99, emissiveIntensity: 0.35 }), wl = mat(0x9be023, { emissive: 0x4f8f00 }), red = mat(0xff6b6b, { emissive: 0x902020 });
        topo.links.forEach(l => {
          const A = api.nodes[l[0]], B = api.nodes[l[1]]; if (!A || !B) return;
          const a = new T.Vector3(A.n.x, 0.22, A.n.z), b = new T.Vector3(B.n.x, 0.22, B.n.z);
          if (l[3] === 1) { const p = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(0.32); a.add(p); b.add(p); }
          if (l[3] === 2 || l[3] === 3) {
            const n = Math.max(4, Math.round(a.distanceTo(b) / 0.5));
            for (let i = 0; i < n; i += 2) group.add(cyl(a.clone().lerp(b, i / n), a.clone().lerp(b, (i + 1) / n), 0.035, l[3] === 3 ? red : wl));
          } else group.add(cyl(a, b, 0.045, wire));
        });
        const cx = (mnx + mxx) / 2, cz = (mnz + mxz) / 2, span = Math.max(mxx - mnx, mxz - mnz, 6);
        center.set(cx, 0.4, cz);
        home = (span * 1.12 + 5) * Math.max(1, 1.3 / (cam.aspect || 1.6)); dist = home; theta = opts.theta ?? 0.35; phi = opts.phi ?? 0.8;
      } else {
        topo.nodes.forEach(n => { api.nodes[n.id] = { n }; });
        draw2D();
      }
      topo.nodes.forEach(n => {
        const el = document.createElement('div'); el.className = 'n3-lbl';
        const b = document.createElement('b'); b.textContent = n.label || n.id; el.appendChild(b);
        const i = document.createElement('i'); i.textContent = n.sub || ''; el.appendChild(i);
        stage.appendChild(el);
        labels.push({ el, sub: i, id: n.id, pos: V3(n.x, (TOPS[n.type] || 1) + 0.15, n.z) });
      });
      place();
    };
    /* blocks: generic labelled 3D boxes (used for address-space and layer diagrams)
       spec = { boxes:[{x,z,w,d,h,color,label,sub,y}], bounds:{mnx,mxx,mnz,mxz} } */
    api.blocks = function (spec) {
      api.clear(); api.topo = { nodes: [], links: [], boxes: spec.boxes }; api.nodes = {};
      labels.forEach(l => l.el.remove()); labels = [];
      const B = spec.bounds; b2 = { mnx: B.mnx - 1, mxx: B.mxx + 1, mnz: B.mnz - 2, mxz: B.mxz + 1 };
      if (api.ok) {
        if (group) { scene.remove(group); group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
        group = new T.Group(); scene.add(group);
        spec.boxes.forEach(bx => {
          const c = new T.Color(bx.color || '#47b9ec');
          const m = new T.Mesh(new T.BoxGeometry(Math.max(0.05, bx.w), bx.h, bx.d), new T.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.1, transparent: !!bx.ghost, opacity: bx.ghost ? 0.25 : 1 }));
          m.position.set(bx.x + bx.w / 2, (bx.y || 0) + bx.h / 2, bx.z); m.castShadow = !bx.ghost; group.add(m);
        });
        const cx = (B.mnx + B.mxx) / 2, cz = (B.mnz + B.mxz) / 2, span = Math.max(B.mxx - B.mnx, B.mxz - B.mnz, 6);
        center.set(cx, 0.6, cz); home = (span * 1.05 + 4) * Math.max(1, 1.3 / (cam.aspect || 1.6)); dist = home;
        theta = opts.theta ?? 0.35; phi = opts.phi ?? 0.8;
      } else {
        const old = stage.querySelector('svg.n3-svg'); if (old) old.remove();
        let s = `<svg class="n3-svg" width="${w}" height="${h}" style="position:absolute;inset:0" aria-hidden="true">`;
        spec.boxes.forEach(bx => { const a = to2D(V3(bx.x, 0, bx.z - bx.d / 2)), b = to2D(V3(bx.x + bx.w, 0, bx.z + bx.d / 2)); s += `<rect x="${a.x}" y="${a.y}" width="${Math.max(1, b.x - a.x)}" height="${b.y - a.y}" fill="${bx.color || '#47b9ec'}" opacity="${bx.ghost ? 0.25 : 0.9}" stroke="#062a40"/>`; });
        stage.insertAdjacentHTML('afterbegin', s + '</svg>');
      }
      spec.boxes.forEach((bx, k) => {
        if (!bx.label) return;
        const el = document.createElement('div'); el.className = 'n3-lbl';
        const b = document.createElement('b'); b.textContent = bx.label; el.appendChild(b);
        const i = document.createElement('i'); i.textContent = bx.sub || ''; el.appendChild(i);
        stage.appendChild(el);
        labels.push({ el, sub: i, id: 'b' + k, pos: V3(bx.lx ?? (bx.x + bx.w / 2), bx.ly ?? ((bx.y || 0) + bx.h + 0.2), bx.lz ?? bx.z) });
      });
      place();
    };
    function draw2D() {
      if (api.topo && api.topo.boxes) return;
      const old = stage.querySelector('svg.n3-svg'); if (old) old.remove();
      const t = api.topo; if (!t) return;
      const P = id => { const n = t.nodes.find(x => x.id === id); return n ? to2D(V3(n.x, 0, n.z)) : null; };
      let s = `<svg class="n3-svg" width="${w}" height="${h}" style="position:absolute;inset:0" aria-hidden="true">`;
      (t.zones || []).forEach(z => { const a = to2D(V3(z.x - z.w / 2, 0, z.z - z.d / 2)), b = to2D(V3(z.x + z.w / 2, 0, z.z + z.d / 2)); s += `<rect x="${a.x}" y="${a.y}" width="${b.x - a.x}" height="${b.y - a.y}" rx="10" fill="#1d6f99" opacity=".3"/>`; });
      t.links.forEach(l => { const a = P(l[0]), b = P(l[1]); if (a && b) s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${l[3] === 3 ? '#ff6b6b' : '#7fd3f7'}" stroke-width="2"${l[3] >= 2 ? ' stroke-dasharray="6 5"' : ''}/>`; });
      t.nodes.forEach(n => { const p = P(n.id); s += `<rect x="${p.x - 13}" y="${p.y - 13}" width="26" height="26" rx="${n.type === 'router' ? 13 : 5}" fill="${n.type === 'attacker' || n.type === 'firewall' ? '#c4473a' : '#2b8fd6'}" stroke="#eaf6fc" stroke-width="1.5"/>`; });
      stage.insertAdjacentHTML('afterbegin', s + '</svg>');
    }

    /* ---------- messages ---------- */
    function nodePos(id, y) { const n = api.nodes[id]; return n ? V3(n.n.x, y, n.n.z) : V3(0, y, 0); }
    function pathBetween(from, to) {
      const t = api.topo, adj = {};
      t.links.forEach(l => { (adj[l[0]] = adj[l[0]] || []).push(l[1]); (adj[l[1]] = adj[l[1]] || []).push(l[0]); });
      const prev = { [from]: null }, q = [from];
      while (q.length) { const n = q.shift(); if (n === to) break; (adj[n] || []).forEach(m => { if (!(m in prev)) { prev[m] = n; q.push(m); } }); }
      if (!(to in prev)) return [from, to];
      const p = []; for (let n = to; n != null; n = prev[n]) p.unshift(n); return p;
    }
    function makeMsg(label, color) {
      const el = document.createElement('div'); el.className = 'n3-msg'; el.textContent = label || ''; el.style.setProperty('--c', color || '#9be023');
      msgLayer.appendChild(el);
      let mesh = null;
      if (api.ok) {
        const c = new T.Color(color || '#9be023');
        mesh = new T.Mesh(new T.BoxGeometry(0.42, 0.28, 0.42), mat(c, { emissive: c, emissiveIntensity: 0.55 }));
        msgGroup.add(mesh);
      }
      return { el, mesh, p: V3(0, 0, 0) };
    }
    function disposeMsg(m) { m.el.remove(); if (m.mesh) { msgGroup.remove(m.mesh); m.mesh.geometry.dispose(); } }
    const live = new Set();
    /* fly a message along the shortest link path (or explicit via list) */
    api.fly = function (from, to, o) {
      o = o || {};
      const gen = api.gen;
      const ids = o.path || (o.via ? [from, ...o.via, to] : pathBetween(from, to));
      const pts = ids.map(id => nodePos(id, 0.55));
      const m = makeMsg(o.label, o.color); live.add(m);
      const per = RM ? 0.12 : (o.dur || 0.9) / api.speed;
      return new Promise(res => {
        tweens.push({ m, pts, t0: performance.now(), dur: per * 1000 * Math.max(1, pts.length - 1), stopAt: o.stopAt, keep: o.keep, res, gen });
      });
    };
    api.bits = function (from, to, o) {
      o = o || {}; const n = o.count || 8, out = [];
      for (let i = 0; i < n; i++) out.push(new Promise(r => setTimeout(r, (RM ? 10 : 90) * i)).then(() => api.fly(from, to, { label: i % 2 ? '1' : '0', color: o.color || '#ffd54a', dur: o.dur || 0.6, path: [from, to] })));
      return Promise.all(out);
    };
    /* a static marker at a node: kind 'x' (fail), 'ok', or text */
    api.mark = function (id, text, color) {
      const el = document.createElement('div'); el.className = 'n3-mark'; el.textContent = text; el.style.setProperty('--c', color || '#ff5a5a');
      msgLayer.appendChild(el);
      const n = api.nodes[id]; const p = n ? V3(n.n.x, (TOPS[n.n.type] || 1) + 0.9, n.n.z) : V3(0, 1, 0);
      const m = { el, mesh: null, p, fixed: true }; live.add(m); placeMsg(m);
    };
    api.flash = function (id, color) {
      const L = labels.find(l => l.id === id); if (!L) return;
      L.el.style.setProperty('--hl', color || '#9be023'); L.el.classList.add('hl');
    };
    api.setSub = function (id, text) { const L = labels.find(l => l.id === id); if (L) L.sub.textContent = text; };
    api.clear = function () {
      api.gen++;
      tweens.forEach(t => t.res(CANCEL)); tweens = [];
      live.forEach(disposeMsg); live.clear();
      labels.forEach(l => l.el.classList.remove('hl'));
      if (api.topo) api.topo.nodes.forEach(n => api.setSub(n.id, n.sub || ''));
    };
    api.reset = function () { theta = opts.theta ?? 0.35; phi = opts.phi ?? 0.8; dist = home; };
    api.sleep = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 150) : ms / api.speed));
    /* guard: returns a proxy whose async calls reject after the stage is cleared (used by Stepper) */
    api.guard = function () {
      const g = api.gen, chk = p => p.then(v => { if (g !== api.gen || v === CANCEL) throw CANCEL; return v; });
      return {
        fly: (a, b, o) => g !== api.gen ? Promise.reject(CANCEL) : chk(api.fly(a, b, o)),
        bits: (a, b, o) => g !== api.gen ? Promise.reject(CANCEL) : chk(api.bits(a, b, o)),
        sleep: ms => g !== api.gen ? Promise.reject(CANCEL) : chk(api.sleep(ms)),
        all: ps => chk(Promise.all(ps)),
        mark: (...a) => { if (g === api.gen) api.mark(...a); }, flash: (...a) => { if (g === api.gen) api.flash(...a); }, setSub: (...a) => { if (g === api.gen) api.setSub(...a); }
      };
    };
    api.CANCEL = CANCEL;

    /* ---------- loop ---------- */
    function placeMsg(m) {
      const s = toScreen(m.p);
      m.el.style.display = s.z > 1 ? 'none' : '';
      m.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-130%)`;
      if (m.mesh) m.mesh.position.set(m.p.x, m.p.y, m.p.z);
    }
    function place() {
      labels.forEach(l => {
        const s = toScreen(l.pos);
        l.el.style.display = s.z > 1 ? 'none' : '';
        l.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;
      });
      live.forEach(placeMsg);
    }
    function frame(ts) {
      requestAnimationFrame(frame);
      if (!visible) return;
      last = ts;
      const now = performance.now();
      tweens = tweens.filter(t => {
        if (t.gen !== api.gen) return false;
        let u = Math.min(1, (now - t.t0) / t.dur);
        const segs = t.pts.length - 1;
        if (t.stopAt != null) u = Math.min(u, t.stopAt);
        const f = u * segs, i = Math.min(segs - 1, Math.floor(f)), k = f - i;
        const a = t.pts[i], b = t.pts[i + 1] || a;
        t.m.p.x = a.x + (b.x - a.x) * k; t.m.p.z = a.z + (b.z - a.z) * k; t.m.p.y = 0.55 + Math.sin(k * Math.PI) * 0.35;
        const done = (now - t.t0) / t.dur >= (t.stopAt != null ? t.stopAt : 1);
        if (done) {
          if (!t.keep) { live.delete(t.m); disposeMsg(t.m); }
          t.res(true); return false;
        }
        return true;
      });
      if (api.ok) {
        const sp = Math.sin(phi);
        cam.position.set(center.x + dist * sp * Math.sin(theta), center.y + dist * Math.cos(phi), center.z + dist * sp * Math.cos(theta));
        cam.lookAt(center);
        renderer.render(scene, cam);
      }
      place();
    }
    function size() {
      w = stage.clientWidth || 1; h = stage.clientHeight || 1;
      if (api.ok) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      else draw2D();
    }
    new ResizeObserver(size).observe(stage); size();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
    requestAnimationFrame(frame);

    /* ---------- pointer controls ---------- */
    const ptrs = new Map(); let pinch0 = 0;
    stage.addEventListener('pointerdown', e => { if (!api.ok || e.target.closest('button,select,a,input')) return; stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); drag = true; if (ptrs.size === 2) { const p = [...ptrs.values()]; pinch0 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); } });
    stage.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const p = [...ptrs.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (pinch0) dist = Math.max(5, Math.min(70, dist * pinch0 / d)); pinch0 = d; return; }
      theta -= (e.clientX - px) * 0.008; phi = Math.max(0.2, Math.min(1.45, phi - (e.clientY - py) * 0.006));
    });
    const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) { drag = false; pinch0 = 0; } };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { if (!api.ok) return; e.preventDefault(); dist = Math.max(5, Math.min(70, dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
    if (!api.ok) { const h2 = document.createElement('div'); h2.className = 'n3-note'; h2.textContent = 'এই ব্রাউজারে 3D চালু হয়নি — উপর থেকে দেখা ২D দৃশ্য'; stage.appendChild(h2); }
    return api;
  }

  /* ---------- Stepper: drives a sequence of animated steps ---------- */
  function Stepper(root, E, steps, hooks) {
    hooks = hooks || {};
    let i = 0, playing = false, timer = null;
    root.innerHTML = `<div class="st-head"><span class="st-n"></span><h3 class="st-t"></h3></div><div class="st-body"></div>
      <div class="st-ctl"><button type="button" data-a="prev" aria-label="আগের ধাপ">‹ আগে</button><button type="button" data-a="replay">আবার দেখাও</button><button type="button" data-a="play" aria-pressed="false">▶ চালাও</button><button type="button" data-a="next" class="pri">পরের ধাপ ›</button></div>
      <div class="st-dots" role="tablist"></div>`;
    const $ = s => root.querySelector(s);
    function dots() { $('.st-dots').innerHTML = steps.map((s, k) => `<button type="button" role="tab" aria-selected="${k === i}" aria-label="ধাপ ${k + 1}" data-k="${k}"></button>`).join(''); }
    async function go(k) {
      clearTimeout(timer);
      i = Math.max(0, Math.min(steps.length - 1, k));
      const s = steps[i];
      $('.st-n').textContent = (i + 1) + '/' + steps.length;
      $('.st-t').textContent = s.title;
      $('.st-body').innerHTML = s.body || '';
      dots();
      E.clear();
      if (hooks.onStep) hooks.onStep(s, i);
      const G = E.guard();
      try { if (s.run) await s.run(G, E); } catch (err) { if (err !== E.CANCEL) console.error(err); return; }
      if (playing && i < steps.length - 1) timer = setTimeout(() => go(i + 1), 1600);
      else if (playing) setPlay(false);
    }
    function setPlay(v) { playing = v; const b = $('[data-a=play]'); b.setAttribute('aria-pressed', v); b.textContent = v ? '❚❚ থামাও' : '▶ চালাও'; }
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k != null) { setPlay(false); go(+b.dataset.k); return; }
      const a = b.dataset.a;
      if (a === 'next') { setPlay(false); go(i + 1); }
      if (a === 'prev') { setPlay(false); go(i - 1); }
      if (a === 'replay') go(i);
      if (a === 'play') { if (playing) { setPlay(false); clearTimeout(timer); } else { setPlay(true); if (i === steps.length - 1) go(0); else go(i); } }
    });
    root.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { go(i + 1); } if (e.key === 'ArrowLeft') { go(i - 1); } });
    return { go, get i() { return i; }, setSteps(ns) { steps = ns; setPlay(false); go(0); } };
  }

  window.Net3D = Net3D; window.Stepper = Stepper;
})();
