{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const store = {
  get(k, d) { try { const v = localStorage.getItem('ciscoHub.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ciscoHub.' + k, JSON.stringify(v)); } catch (e) {} }
};
const LABS = window.LABS || [], CERTS = window.CERTS || {}, LEVELS = window.LEVELS || [];
let done = new Set(store.get('done', []));
const TYPE_BN = { router: 'রাউটার', switch: 'সুইচ', l3: 'লেয়ার-৩ সুইচ', pc: 'PC', laptop: 'ল্যাপটপ', server: 'সার্ভার', cloud: 'ইন্টারনেট/ক্লাউড', ap: 'অ্যাক্সেস পয়েন্ট', firewall: 'ফায়ারওয়াল', wlc: 'ওয়্যারলেস কন্ট্রোলার' };

/* ---------- facts ---------- */
const certIds = Object.keys(CERTS);
$('#fCerts').textContent = bn(certIds.length);
$('#fLabs').textContent = bn(LABS.length);
$('#fPT').textContent = bn(LABS.filter(l => l.pt).length);
function refreshDone() {
  $('#fDone').textContent = bn(done.size);
  $('#progT').textContent = bn(done.size) + '/' + bn(LABS.length) + ' শেষ';
  $('#progB').style.width = (LABS.length ? done.size / LABS.length * 100 : 0) + '%';
}

/* ---------- roadmap ---------- */
$('#levels').innerHTML = LEVELS.map(L => `<div class="lvl"><div><h3>${esc(L.name)}</h3><small>${esc(L.hint)}</small></div><div class="chips">${
  L.certs.map(id => CERTS[id] ? `<button class="chip" data-cert="${esc(id)}"><b>${esc(CERTS[id].name.replace(/ \(.*\)/, ''))}</b><span>${esc(CERTS[id].code)}</span></button>` : '').join('')}</div></div>`).join('');

/* ---------- curriculum ---------- */
let curCert = store.get('cert', 'ccna');
if (!CERTS[curCert]) curCert = 'ccna';
$('#cpick').innerHTML = certIds.map(id => `<button class="chip" data-cert="${esc(id)}" aria-pressed="false"><b>${esc(CERTS[id].name.replace(/ \(.*\)/, ''))}</b><span>${esc(CERTS[id].code.split(' ')[0])}</span></button>`).join('');
function showCert(id, scroll) {
  const c = CERTS[id]; if (!c) return;
  curCert = id; store.set('cert', id);
  document.querySelectorAll('#cpick .chip, #levels .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.cert === id));
  const labsFor = LABS.filter(l => l.cert === id);
  const hasW = c.domains.some(d => d.w);
  $('#certView').innerHTML = `<div class="cert"><div>
    <h3>${esc(c.name)}</h3><p class="lede" style="margin-bottom:6px">${esc(c.about)}</p>
    ${c.domains.map(d => `<div class="dom"><header><h4>${esc(d.n)}</h4>${d.w ? `<span class="w">${bn(d.w)}%</span>` : ''}</header>
      ${hasW && d.w ? `<div class="bar"><i style="width:${d.w}%"></i></div>` : ''}
      <p>${esc(d.b)}</p><ul>${d.t.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}
    ${c.old ? `<div class="old"><b>v1.1 বনাম v2.0:</b> ${esc(c.old)}</div>` : ''}
    ${c.note ? `<div class="old">${esc(c.note)}</div>` : ''}
  </div>
  <dl class="kv">
    <dt>এক্সাম</dt><dd>${esc(c.code)}</dd>
    ${c.ver ? `<dt>ভার্সন</dt><dd>${esc(c.ver)}</dd>` : ''}
    <dt>সময়</dt><dd>${esc(c.dur)}</dd>
    <dt>ফি (US)</dt><dd>${esc(c.price)}</dd>
    <dt>Packet Tracer</dt><dd>${esc(c.pt)}</dd>
    ${c.conc ? `<dt>Concentration</dt><dd>${c.conc.map(x => esc(x)).join('<br>')}</dd>` : ''}
    <dt>ল্যাব</dt><dd>${labsFor.length ? labsFor.map(l => `<a href="#lab-${esc(l.id)}" data-open="${esc(l.id)}">${esc(l.n)}</a>`).join(', ') : 'নিচের সেটআপ সেকশন দেখুন'}</dd>
    ${c.src ? `<dt>উৎস</dt><dd><a href="${esc(c.src)}" rel="noopener">Cisco exam topics PDF</a></dd>` : ''}
  </dl></div>`;
  const chip = document.querySelector(`#cpick .chip[data-cert="${id}"]`), bar = $('#cpick');
  if (chip) bar.scrollLeft = chip.offsetLeft - bar.offsetLeft - 16;
  if (scroll) $('#curriculum').scrollIntoView();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cert]');
  if (b) { showCert(b.dataset.cert, !!b.closest('#levels')); return; }
  const o = e.target.closest('[data-open]');
  if (o) { e.preventDefault(); openLab(o.dataset.open, true); }
});
showCert(curCert);

/* ---------- labs ---------- */
let filt = 'all';
function codeBlock(c) { return `<div class="cb"><pre><code>${esc(c)}</code></pre><button type="button" data-copy>কপি</button></div>`; }
function labCard(l) {
  const certName = CERTS[l.cert] ? CERTS[l.cert].name.replace(/ \(.*\)/, '') : '';
  return `<details class="lab${done.has(l.id) ? ' done' : ''}" id="lab-${esc(l.id)}" data-id="${esc(l.id)}">
  <summary><span class="num">${esc(l.n)}</span><span><h3>${esc(l.title)}</h3><small><span class="tag">${esc(certName)} · ${esc(l.topic)}</span><span class="tag">${esc(l.lvl)}</span>${l.pt ? '' : '<span class="tag no">Packet Tracer-এ নয়</span>'}</small></span><span class="chev" aria-hidden="true">›</span></summary>
  <div class="lbody">
   <p style="margin:0">${esc(l.goal)}</p>
   <div class="acts"><button class="btn solid" type="button" data-view="${esc(l.id)}">3D-তে টপোলজি দেখুন</button>
    <label class="done-l"><input type="checkbox" data-done="${esc(l.id)}"${done.has(l.id) ? ' checked' : ''}> শেষ করেছি</label></div>
   ${l.ip && l.ip.length ? `<div class="scroll"><table class="stack"><thead><tr><th>ডিভাইস/নেটওয়ার্ক</th><th>ইন্টারফেস</th><th>অ্যাড্রেস</th><th>নোট</th></tr></thead><tbody>${
     l.ip.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="m">${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>` : ''}
   <ol class="steps">${l.steps.map(s => `<li>${s.h ? `<h4>${esc(s.h)}</h4>` : ''}${s.d ? `<p>${esc(s.d)}</p>` : ''}${s.dev ? `<span class="dev">${esc(s.dev)}</span>` : ''}${s.c ? codeBlock(s.c) : ''}</li>`).join('')}</ol>
   ${l.verify ? `<div><h4 style="margin:0 0 4px">যাচাই করার কমান্ড</h4>${codeBlock(l.verify)}</div>` : ''}
   ${l.check && l.check.length ? `<div><h4 style="margin:0 0 4px">সফল হলে যা দেখবেন</h4><ul class="ok">${l.check.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
   ${l.tip ? `<div class="tipbox"><b>মনে রাখুন:</b> ${esc(l.tip)}</div>` : ''}
  </div></details>`;
}
function renderLabs() {
  const q = $('#q').value.trim().toLowerCase();
  const list = LABS.filter(l => {
    if (filt === 'ccna' && l.cert !== 'ccna') return false;
    if (filt === 'pro' && l.cert === 'ccna') return false;
    if (filt === 'pt' && !l.pt) return false;
    if (filt === 'todo' && done.has(l.id)) return false;
    if (!q) return true;
    return (l.title + ' ' + l.topic + ' ' + l.goal + ' ' + l.steps.map(s => (s.h || '') + ' ' + (s.c || '')).join(' ')).toLowerCase().includes(q);
  });
  $('#labList').innerHTML = list.length ? list.map(labCard).join('') : '<div class="empty">এই খোঁজে কোনো ল্যাব পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</div>';
}
$('#q').addEventListener('input', renderLabs);
$('#seg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  filt = b.dataset.f;
  $('#seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  renderLabs();
});
$('#labList').addEventListener('change', e => {
  const id = e.target.dataset.done; if (!id) return;
  e.target.checked ? done.add(id) : done.delete(id);
  store.set('done', [...done]);
  const card = e.target.closest('.lab'); if (card) card.classList.toggle('done', e.target.checked);
  refreshDone();
});
$('#labList').addEventListener('click', e => {
  const cp = e.target.closest('[data-copy]');
  if (cp) {
    const txt = cp.previousElementSibling.textContent;
    const ok = () => { cp.textContent = 'কপি হয়েছে'; setTimeout(() => cp.textContent = 'কপি', 1500); };
    try { navigator.clipboard.writeText(txt).then(ok, () => selectText(cp.previousElementSibling)); } catch (err) { selectText(cp.previousElementSibling); }
    return;
  }
  const v = e.target.closest('[data-view]');
  if (v) { pickLab(v.dataset.view); $('#top').scrollIntoView(); }
});
function selectText(el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function openLab(id, scroll) {
  if (!document.getElementById('lab-' + id)) { filt = 'all'; $('#q').value = ''; $('#seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'all')); renderLabs(); }
  const el = document.getElementById('lab-' + id);
  if (el) { el.open = true; if (scroll) el.scrollIntoView(); }
}
renderLabs(); refreshDone();

/* ---------- plan ---------- */
const PLAN = [
  ['১', 'নেটওয়ার্কিং বেসিক, OSI/TCP-IP, কেবল, Packet Tracer পরিচিতি', '০১, ০২', 'PT-তে স্বচ্ছন্দ; SSH কনফিগ মুখস্থ'],
  ['২', 'IPv4 অ্যাড্রেসিং ও সাবনেটিং', '০৩', 'যেকোনো /২৪–/৩০ সাবনেট ৩০ সেকেন্ডে'],
  ['৩', 'IPv6, ভার্চুয়ালাইজেশন (VM, কন্টেইনার)', '০৪', 'EUI-64 হাতে হিসাব'],
  ['৪', 'VLAN, ট্রাঙ্ক, CDP/LLDP', '০৫, ০৬, ১১', 'অজানা টপোলজি CLI দিয়ে আঁকা'],
  ['৫', 'Inter-VLAN রাউটিং, EtherChannel', '০৭, ০৮, ০৯', 'ROAS আর SVI দুটোই স্মৃতি থেকে'],
  ['৬', 'STP / Rapid PVST+', '১০', 'কোন পোর্ট ব্লক হবে আগে থেকে বলতে পারা'],
  ['৭', 'রাউটিং টেবিল, স্ট্যাটিক রুট (IPv4/IPv6)', '১২, ১৩', 'longest match আর AD দিয়ে রুট বাছাই'],
  ['৮', 'OSPFv2 সিঙ্গেল-এরিয়া, DR/BDR', '১৪, ১৫', 'নেইবর না হওয়ার ৬টা কারণ'],
  ['৯', 'OSPFv3, HSRP/VRRP', '১৬, ১৭', 'show standby আউটপুট পড়া'],
  ['১০', 'DHCP, DNS, NAT/PAT', '১৮, ১৯', 'NAT-এর চারটা টার্ম'],
  ['১১', 'ACL, AAA, SSH/SCP', '২০, ২২', 'wildcard মাস্ক হিসাব; ACL কোথায় বসবে'],
  ['১২', 'L2 সিকিউরিটি, IPsec VPN', '২১, ২৪', 'VPN নিজে থেকে বানানো'],
  ['১৩', 'ওয়্যারলেস, Syslog/SNMP/NTP', '২৫, ২৩', 'severity লেভেল ০–৭'],
  ['১৪', 'AI ও নেটওয়ার্ক অপারেশন, Ansible', '২৭', 'প্লেবুক নিজে লেখা ও চালানো'],
  ['১৫', 'ক্যাপস্টোন + দুর্বল জায়গা', '২৬', 'পুরো ক্যাম্পাস ৩ ঘণ্টায়'],
  ['১৬', 'প্র্যাকটিস এক্সাম, রিভিশন', 'আগের সব (স্মৃতি থেকে)', 'টানা ২টা মক টেস্টে ৮৫%+ হলে বুক করুন']
];
$('#planBody').innerHTML = PLAN.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');

/* ---------- resources ---------- */
const RES = [
  ['CCNA v2.0 exam topics (PDF)', 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf', '৩ ফেব্রুয়ারি ২০২৭ থেকে প্রযোজ্য'],
  ['ENCOR 350-401 v1.2 exam topics', 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-401-ENCORE-v1.2.pdf', 'CCNP/CCIE Enterprise core'],
  ['Packet Tracer — NetAcad Resource Hub', 'https://www.netacad.com/resources/lab-downloads', 'ফ্রি ডাউনলোড (লগইন লাগবে)'],
  ['Packet Tracer কোর্স ক্যাটালগ', 'https://www.cisco.com/web/learning/netacad/course_catalog/PacketTracer.html', 'Getting Started কোর্স ফ্রি'],
  ['CCNA সার্টিফিকেশন পেজ', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html', 'এক্সাম তথ্য ও প্রস্তুতি'],
  ['CCNA Automation', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/automation/ccna-automation/index.html', 'আগের DevNet Associate'],
  ['CCNA Cybersecurity', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/cybersecurity/ccna-cybersecurity/index.html', 'আগের CyberOps Associate'],
  ['CCNP Enterprise এক্সাম ও ট্রেনিং', 'https://cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccnp-enterprise/exams-and-training.html', 'core + concentration'],
  ['CCNP Wireless', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/wireless/ccnp-wireless/index.html', 'নতুন ট্র্যাক, WLCOR'],
  ['CCNP Security এক্সাম ও ট্রেনিং', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/security/ccnp-security/exams-and-training.html', 'SCOR v2.0'],
  ['CCST সার্টিফিকেশন', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/support-technician/index.html', 'এন্ট্রি লেভেল'],
  ['Cisco Certification Roadmaps', 'https://learningnetwork.cisco.com/s/cisco-certification-roadmaps', 'কোন এক্সাম কবে বদলাচ্ছে']
];
$('#resList').innerHTML = RES.map(r => `<li><a href="${esc(r[1])}" rel="noopener">${esc(r[0])}</a><span>${esc(r[2])}</span></li>`).join('');

/* ---------- 3D bench ---------- */
const stage = $('#stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let spin = !reduce, showPkt = !reduce;
$('#bSpin').setAttribute('aria-pressed', spin); $('#bPkt').setAttribute('aria-pressed', showPkt);
const V = { ok: false };

function initThree() {
  if (!window.THREE) return false;
  try {
    const T = THREE;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(38, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xdff4ff, 0x0b2a3d, 0.85));
    const sun = new T.DirectionalLight(0xffffff, 0.85);
    sun.position.set(6, 14, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
    scene.add(sun);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.28 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const grid = new T.GridHelper(40, 40, 0x3aa6d8, 0x1b5f86); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);
    Object.assign(V, { T, renderer, scene, cam, group: null, nodes: {}, labels: [], pkt: null, path: [], t: 0, theta: 0.6, phi: 0.95, dist: 18, center: new T.Vector3(), ok: true });
    return true;
  } catch (e) { return false; }
}

function mat(c, extra) { return new V.T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.15 }, extra || {})); }
function box(w, h, d, c, x, y, z) { const m = new V.T.Mesh(new V.T.BoxGeometry(w, h, d), typeof c === 'number' ? mat(c) : c); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return m; }
function device(type) {
  const T = V.T, g = new T.Group(), add = m => { g.add(m); return m; };
  const led = mat(0x9be023, { emissive: 0x6fb800, emissiveIntensity: 0.9 });
  if (type === 'router') {
    const c = add(new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.5, 40), mat(0x2b8fd6))); c.position.y = 0.25; c.castShadow = true;
    const r = add(new T.Mesh(new T.TorusGeometry(0.5, 0.05, 8, 40), mat(0xeaf6fc))); r.rotation.x = Math.PI / 2; r.position.y = 0.51;
    for (let i = 0; i < 4; i++) { const a = add(box(0.34, 0.04, 0.08, 0xeaf6fc, 0, 0.52, 0)); a.rotation.y = i * Math.PI / 2; a.translateX(0.22); }
  } else if (type === 'switch' || type === 'l3' || type === 'wlc') {
    const col = type === 'l3' ? 0x0e7c86 : type === 'wlc' ? 0xe29a2d : 0x1fa595, h = type === 'l3' ? 0.55 : 0.4;
    add(box(2, h, 1.1, col, 0, h / 2, 0));
    for (let i = 0; i < 8; i++) { add(box(0.16, 0.12, 0.02, 0x0a1a22, -0.8 + i * 0.2, h / 2, 0.56)); if (i % 2 === 0) add(box(0.05, 0.03, 0.02, led, -0.8 + i * 0.2, h / 2 + 0.1, 0.56)); }
    if (type === 'l3') add(box(2.02, 0.06, 1.12, 0x47b9ec, 0, h - 0.04, 0));
  } else if (type === 'pc') {
    add(box(0.9, 0.05, 0.5, 0x22313b, 0, 0.03, 0.1));
    add(box(0.12, 0.45, 0.08, 0x22313b, 0, 0.27, 0));
    add(box(1.15, 0.75, 0.08, 0x22313b, 0, 0.82, 0));
    add(box(1.03, 0.63, 0.01, mat(0x47b9ec, { emissive: 0x1d7fb0, emissiveIntensity: 0.6 }), 0, 0.82, 0.045));
  } else if (type === 'laptop') {
    add(box(1.1, 0.06, 0.75, 0x2c3e4a, 0, 0.03, 0.2));
    const s = add(box(1.1, 0.72, 0.04, 0x2c3e4a, 0, 0.39, -0.17)); s.rotation.x = -0.25;
    const sc = add(box(1, 0.6, 0.01, mat(0x47b9ec, { emissive: 0x1d7fb0, emissiveIntensity: 0.6 }), 0, 0.39, -0.145)); sc.rotation.x = -0.25;
  } else if (type === 'server') {
    add(box(0.85, 1.6, 0.9, 0x34495e, 0, 0.8, 0));
    for (let i = 0; i < 4; i++) { add(box(0.7, 0.05, 0.02, 0x47b9ec, 0, 0.3 + i * 0.35, 0.46)); add(box(0.05, 0.05, 0.02, led, 0.3, 0.42 + i * 0.35, 0.46)); }
  } else if (type === 'cloud') {
    [[0, 0.55, 0, 0.6], [0.6, 0.45, 0.1, 0.45], [-0.6, 0.45, 0, 0.48], [0.2, 0.85, -0.1, 0.45], [-0.25, 0.8, 0.15, 0.4]].forEach(p => {
      const s = add(new T.Mesh(new T.SphereGeometry(p[3], 24, 16), mat(0xe3eef4, { roughness: 0.9 }))); s.position.set(p[0], p[1], p[2]); s.castShadow = true;
    });
  } else if (type === 'ap') {
    const d = add(new T.Mesh(new T.CylinderGeometry(0.5, 0.55, 0.14, 32), mat(0xf2f6f8))); d.position.y = 0.07; d.castShadow = true;
    const l = add(new T.Mesh(new T.SphereGeometry(0.07, 12, 8), led)); l.position.y = 0.16;
    for (let i = 1; i <= 2; i++) { const w = add(new T.Mesh(new T.TorusGeometry(0.25 * i + 0.2, 0.02, 6, 24, Math.PI / 2), mat(0x9be023, { emissive: 0x4f8f00 }))); w.rotation.set(0, Math.PI / 4, Math.PI / 4); w.position.y = 0.35; }
  } else if (type === 'firewall') {
    add(box(1.6, 0.75, 0.9, 0xc4473a, 0, 0.375, 0));
    for (let i = 0; i < 3; i++) add(box(1.62, 0.03, 0.92, 0x8e2c22, 0, 0.18 + i * 0.2, 0));
  }
  return g;
}
function cyl(a, b, r, m) {
  const T = V.T, dir = new T.Vector3().subVectors(b, a), len = dir.length();
  const c = new T.Mesh(new T.CylinderGeometry(r, r, len, 8), m);
  c.position.copy(a).add(b).multiplyScalar(0.5);
  c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return c;
}
function bfs(topo, from, to) {
  const adj = {}; topo.links.forEach(l => { (adj[l[0]] = adj[l[0]] || []).push(l[1]); (adj[l[1]] = adj[l[1]] || []).push(l[0]); });
  const prev = { [from]: null }, q = [from];
  while (q.length) { const n = q.shift(); if (n === to) break; (adj[n] || []).forEach(m => { if (!(m in prev)) { prev[m] = n; q.push(m); } }); }
  if (!(to in prev)) return [from];
  const p = []; for (let n = to; n != null; n = prev[n]) p.unshift(n); return p;
}

function load3D(lab) {
  if (!V.ok) return draw2D(lab);
  const T = V.T, topo = lab.topo;
  if (V.group) { V.scene.remove(V.group); V.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  V.labels.forEach(l => l.el.remove()); V.labels = []; V.nodes = {};
  const g = new T.Group(); V.group = g; V.scene.add(g);
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  topo.nodes.forEach(n => {
    const d = device(n.type); d.position.set(n.x, 0, n.z); d.userData = n; g.add(d); V.nodes[n.id] = d;
    minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x); minZ = Math.min(minZ, n.z); maxZ = Math.max(maxZ, n.z);
    const el = document.createElement('div'); el.className = 'lbl';
    const b = document.createElement('b'); b.textContent = n.id; el.appendChild(b);
    if (n.sub) { const i = document.createElement('i'); i.textContent = n.sub; el.appendChild(i); }
    stage.appendChild(el);
    const top = { router: 0.75, switch: 0.7, l3: 0.85, wlc: 0.7, pc: 1.4, laptop: 0.9, server: 1.8, cloud: 1.35, ap: 0.7, firewall: 1 }[n.type] || 1;
    V.labels.push({ el, pos: new T.Vector3(n.x, top + 0.15, n.z) });
  });
  const wire = mat(0x7fd3f7, { emissive: 0x1d6f99, emissiveIntensity: 0.35 }), wl = mat(0x9be023, { emissive: 0x4f8f00 });
  topo.links.forEach(l => {
    const A = V.nodes[l[0]], B = V.nodes[l[1]]; if (!A || !B) return;
    const a = new T.Vector3(A.position.x, 0.22, A.position.z), b = new T.Vector3(B.position.x, 0.22, B.position.z);
    if (l[3] === 1) { const p = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(0.32); a.add(p); b.add(p); }
    if (l[3] === 2) {
      const n = Math.max(4, Math.round(a.distanceTo(b) / 0.5));
      for (let i = 0; i < n; i += 2) g.add(cyl(a.clone().lerp(b, i / n), a.clone().lerp(b, (i + 1) / n), 0.035, wl));
    } else g.add(cyl(a, b, 0.045, wire));
  });
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, span = Math.max(maxX - minX, maxZ - minZ, 6);
  V.center.set(cx, 0.4, cz); V.dist = (span * 1.55 + 6) * Math.max(1, 1.3 / (V.cam.aspect || 1.6)); V.home = V.dist; V.theta = 0.55; V.phi = 0.92;
  const ends = topo.nodes.filter(n => /pc|laptop|server/.test(n.type));
  const s = ends[0] || topo.nodes[0], e = ends[ends.length - 1] || topo.nodes[topo.nodes.length - 1];
  V.path = bfs(topo, s.id, e.id).map(id => V.nodes[id].position.clone().setY(0.45));
  if (!V.pkt) { V.pkt = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), mat(0x9be023, { emissive: 0x9be023, emissiveIntensity: 1 })); V.scene.add(V.pkt); }
  V.t = 0;
}

function size() {
  if (!V.ok) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  V.renderer.setSize(w, h, false); V.cam.aspect = w / h; V.cam.updateProjectionMatrix();
  V.w = w; V.h = h;
}
let visible = true, last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!V.ok || !visible) return;
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (spin && !V.drag) V.theta += dt * 0.12;
  const sp = Math.sin(V.phi);
  V.cam.position.set(V.center.x + V.dist * sp * Math.sin(V.theta), V.center.y + V.dist * Math.cos(V.phi), V.center.z + V.dist * sp * Math.cos(V.theta));
  V.cam.lookAt(V.center);
  if (V.pkt) {
    V.pkt.visible = showPkt && V.path.length > 1;
    if (V.pkt.visible) {
      const segs = V.path.length - 1; V.t = (V.t + dt * 0.7) % (segs * 2);
      let u = V.t < segs ? V.t : segs * 2 - V.t; const i = Math.min(segs - 1, Math.floor(u)), f = u - i;
      V.pkt.position.copy(V.path[i]).lerp(V.path[i + 1], f);
    }
  }
  V.renderer.render(V.scene, V.cam);
  const v = new V.T.Vector3();
  V.labels.forEach(l => {
    v.copy(l.pos).project(V.cam);
    const hide = v.z > 1;
    l.el.style.display = hide ? 'none' : '';
    l.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * V.w}px,${(-v.y * 0.5 + 0.5) * V.h}px) translate(-50%,-100%)`;
  });
}

/* pointer controls */
const ptrs = new Map(); let pinch0 = 0, moved = 0;
stage.addEventListener('pointerdown', e => { if (e.target.closest('.tools')) return; stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); V.drag = true; moved = 0; if (ptrs.size === 2) { const p = [...ptrs.values()]; pinch0 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); } });
stage.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !V.ok) return;
  const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) { const p = [...ptrs.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (pinch0) V.dist = Math.max(6, Math.min(60, V.dist * pinch0 / d)); pinch0 = d; return; }
  const dx = e.clientX - px, dy = e.clientY - py; moved += Math.abs(dx) + Math.abs(dy);
  V.theta -= dx * 0.008; V.phi = Math.max(0.25, Math.min(1.45, V.phi - dy * 0.006));
});
const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) { V.drag = false; pinch0 = 0; } };
stage.addEventListener('pointerup', e => { if (moved < 6 && !e.target.closest('.tools')) pick(e); up(e); });
stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', e => { if (!V.ok) return; e.preventDefault(); V.dist = Math.max(6, Math.min(60, V.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
function pick(e) {
  if (!V.ok || !V.group) return;
  const r = stage.getBoundingClientRect(), m = new V.T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  const ray = new V.T.Raycaster(); ray.setFromCamera(m, V.cam);
  const hit = ray.intersectObjects(Object.values(V.nodes), true)[0];
  if (!hit) return;
  let o = hit.object; while (o && !o.userData.id) o = o.parent;
  if (o) showInfo(o.userData);
}
function showInfo(n) {
  const lab = LABS.find(l => l.id === curLab); if (!lab) return;
  const links = lab.topo.links.filter(l => l[0] === n.id || l[1] === n.id).map(l => (l[0] === n.id ? l[1] : l[0]) + (l[2] ? ' (' + l[2] + ')' : ''));
  const box = $('#info'); box.textContent = '';
  const b = document.createElement('b'); b.textContent = n.id + ' — ' + (TYPE_BN[n.type] || n.type); box.appendChild(b);
  if (n.sub) box.appendChild(document.createTextNode(' · ' + n.sub));
  const p = document.createElement('div'); p.textContent = 'সংযোগ: ' + (links.join(', ') || 'নেই'); box.appendChild(p);
}

/* 2D fallback when WebGL is unavailable */
function draw2D(lab) {
  const t = lab.topo, xs = t.nodes.map(n => n.x), zs = t.nodes.map(n => n.z);
  const mnx = Math.min(...xs) - 2, mxx = Math.max(...xs) + 2, mnz = Math.min(...zs) - 2, mxz = Math.max(...zs) + 2;
  const W = 100, H = 60, X = x => (x - mnx) / (mxx - mnx) * W, Y = z => (z - mnz) / (mxz - mnz) * H, P = id => t.nodes.find(n => n.id === id);
  let s = `<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%" role="img" aria-label="টপোলজি">`;
  t.links.forEach(l => { const a = P(l[0]), b = P(l[1]); if (a && b) s += `<line x1="${X(a.x)}" y1="${Y(a.z)}" x2="${X(b.x)}" y2="${Y(b.z)}" stroke="#7fd3f7" stroke-width=".5"${l[3] === 2 ? ' stroke-dasharray="1.5 1"' : ''}/>`; });
  t.nodes.forEach(n => { s += `<circle cx="${X(n.x)}" cy="${Y(n.z)}" r="2.4" fill="#2b8fd6" stroke="#eaf6fc" stroke-width=".4"/><text x="${X(n.x)}" y="${Y(n.z) + 5.2}" font-size="2.6" fill="#fff" text-anchor="middle">${esc(n.id)}</text>`; });
  let svg = stage.querySelector('svg'); if (svg) svg.remove();
  stage.insertAdjacentHTML('afterbegin', s + '</svg>');
}

/* lab picker */
let curLab = store.get('lab', 'l14');
$('#labPick').innerHTML = LABS.map(l => `<option value="${esc(l.id)}">${esc(l.n)} · ${esc(l.title)}</option>`).join('');
function pickLab(id) {
  const lab = LABS.find(l => l.id === id) || LABS[0]; if (!lab) return;
  curLab = lab.id; store.set('lab', lab.id); $('#labPick').value = lab.id;
  $('#sTitle').textContent = lab.title;
  const c = CERTS[lab.cert];
  $('#sMeta').innerHTML = `<span class="pill">${esc(c ? c.name.replace(/ \(.*\)/, '') : '')} ${esc(lab.topic)}</span><span class="pill">${esc(lab.lvl)}</span>${lab.pt ? '<span class="pill led">Packet Tracer</span>' : '<span class="pill">CML / অন্য টুল</span>'}`;
  $('#sGoal').textContent = lab.goal;
  $('#info').textContent = 'একটা ডিভাইসে ট্যাপ করলে তার সংযোগ এখানে দেখাবে।';
  load3D(lab);
}
$('#labPick').addEventListener('change', e => pickLab(e.target.value));
$('#sGo').addEventListener('click', () => openLab(curLab, true));
$('#bSpin').addEventListener('click', e => { spin = !spin; e.currentTarget.setAttribute('aria-pressed', spin); });
$('#bPkt').addEventListener('click', e => { showPkt = !showPkt; e.currentTarget.setAttribute('aria-pressed', showPkt); });
$('#bReset').addEventListener('click', () => { if (V.ok) { V.theta = 0.55; V.phi = 0.92; V.dist = V.home || 18; } });

const has3D = initThree();
if (has3D) {
  const ro = new ResizeObserver(size); ro.observe(stage); size();
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(stage);
  requestAnimationFrame(frame);
} else {
  $('#bSpin').hidden = true; $('#bPkt').hidden = true; $('#bReset').hidden = true;
  stage.querySelector('.hint').textContent = 'এই ব্রাউজারে 3D চালু হয়নি — উপর থেকে দেখা ২D টপোলজি দেখাচ্ছে';
}
pickLab(curLab);

/* deep links */
function fromHash() { const h = location.hash.slice(1); if (h.startsWith('lab-')) openLab(h.slice(4), true); }
addEventListener('hashchange', fromHash); fromHash();
}
