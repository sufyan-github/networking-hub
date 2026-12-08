{
const { esc, bn, code, store } = UI;
/* ---------------- IPv4 math ---------------- */
const ip2n = s => { const p = String(s).trim().split('.'); if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return ((+p[0] << 24) | (+p[1] << 16) | (+p[2] << 8) | +p[3]) >>> 0; };
const n2ip = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const pmask = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
const mask2p = m => { const n = ip2n(m); if (n == null) return null; const b = n.toString(2).padStart(32, '0'); return /^1*0*$/.test(b) ? b.indexOf('0') < 0 ? 32 : b.indexOf('0') : null; };
const bin = n => n.toString(2).padStart(32, '0').replace(/(.{8})(?!$)/g, '$1.');
function parseNet(s) {
  s = String(s).trim(); let ip, p;
  if (s.includes('/')) { const [a, b] = s.split('/'); ip = ip2n(a); p = /^\d+$/.test(b) ? +b : mask2p(b); }
  else { const [a, b] = s.split(/\s+/); ip = ip2n(a); p = b ? (/^\d+$/.test(b) ? +b : mask2p(b)) : null; }
  if (ip == null || p == null || p < 0 || p > 32) return null;
  return { ip, p };
}
function info(ip, p) {
  const m = pmask(p), net = (ip & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, size = 2 ** (32 - p);
  const hosts = p >= 31 ? (p === 31 ? 2 : 1) : size - 2;
  return { ip, p, m, net, bc, size, hosts, first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1, wc: (~m) >>> 0 };
}
function kind(n) {
  const a = n >>> 24, b = (n >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return ['প্রাইভেট (RFC 1918)', 'ok'];
  if (a === 127) return ['লুপব্যাক', ''];
  if (a === 169 && b === 254) return ['APIPA / link-local — DHCP পায়নি', 'bad'];
  if (a === 100 && b >= 64 && b <= 127) return ['CGNAT শেয়ার্ড (100.64/10)', ''];
  if (a >= 224 && a <= 239) return ['মাল্টিকাস্ট (ক্লাস D)', ''];
  if (a >= 240) return ['সংরক্ষিত (ক্লাস E)', 'bad'];
  if ((a === 192 && b === 0 && ((n >>> 8) & 255) === 2) || (a === 198 && b === 51) || (a === 203 && b === 0)) return ['ডকুমেন্টেশন/উদাহরণ', ''];
  return ['পাবলিক', ''];
}
const cls = n => { const a = n >>> 24; return a < 128 ? 'A (ডিফল্ট /8)' : a < 192 ? 'B (ডিফল্ট /16)' : a < 224 ? 'C (ডিফল্ট /24)' : a < 240 ? 'D' : 'E'; };

/* ---------------- VLSM ---------------- */
function vlsm(base, reqs) {
  const B = info(base.ip, base.p);
  const sorted = reqs.map((r, i) => ({ ...r, i })).filter(r => r.hosts > 0).sort((a, b) => b.hosts - a.hosts);
  let cur = B.net, out = [], err = null;
  for (const r of sorted) {
    const need = r.hosts === 2 && r.p2p ? 2 : r.hosts + 2;
    let hb = Math.ceil(Math.log2(need)); if (r.p2p && r.hosts <= 2) hb = Math.max(hb, 1);
    const p = 32 - hb, size = 2 ** hb;
    cur = Math.ceil(cur / size) * size;
    if (cur + size - 1 > B.bc || p < base.p) { err = `"${r.name}"-এর জন্য জায়গা নেই — মূল নেটওয়ার্ক ছোট। আরও বড় প্রিফিক্স (যেমন /${Math.max(8, base.p - 1)}) নিন।`; break; }
    const I = info(cur, p);
    out.push({ ...r, ...I, waste: I.hosts - r.hosts });
    cur += size;
  }
  return { B, out, err, used: out.reduce((a, r) => a + r.size, 0) };
}

/* ---------------- 3D address-space view ---------------- */
const COLS = ['#47b9ec', '#9be023', '#ffb74d', '#ff8a65', '#80deea', '#ffd54a', '#a5d6a7', '#f48fb1', '#90caf9', '#ce93d8', '#ffcc80', '#b0bec5'];
const E = Net3D(document.getElementById('stage'), { theta: 0.0, phi: 0.95 });
function show3D(res) {
  const L = 22, total = res.B.size, k = L / total, boxes = [];
  boxes.push({ x: 0, z: 0, w: L, d: 3.2, h: 0.12, color: '#1d6f99', ghost: true, label: n2ip(res.B.net) + '/' + res.B.p, sub: 'মোট ' + total.toLocaleString('en') + ' অ্যাড্রেস', lx: 0, lz: 2.4, ly: 0.2 });
  let end = 0;
  res.out.forEach((r, i) => {
    const x = (r.net - res.B.net) * k, w = r.size * k, small = w < 2.4;
    end = Math.max(end, x + w);
    const hgt = 0.35 + 2.4 * Math.min(1, r.hosts_req / Math.max(1, r.hosts));
    boxes.push({ x, z: 0, w: w * 0.96, d: 2.6, h: 2.75, y: 0.12, color: COLS[i % COLS.length], ghost: true });
    boxes.push({ x, z: 0, w: w * 0.96, d: 2.6, h: hgt, y: 0.12, color: COLS[i % COLS.length], label: r.name, sub: small ? '/' + r.p : n2ip(r.net) + '/' + r.p, ly: 3.1 + (small ? (i % 3) * 0.75 : 0) });
  });
  if (end < L - 0.3) boxes.push({ x: end, z: 0, w: L - end, d: 2.6, h: 0.05, y: 0.12, color: '#9cc7dc', ghost: true, label: 'খালি', sub: Math.round((L - end) / k).toLocaleString('en') + ' অ্যাড্রেস', ly: 0.6 });
  E.blocks({ boxes, bounds: { mnx: 0, mxx: L, mnz: -2, mxz: 2 } });
}

/* ---------------- planner UI ---------------- */
const PRESETS = {
  office: { base: '192.168.10.0/24', rows: [['Sales', 60], ['Engineering', 28], ['HR', 12], ['Servers', 6], ['WAN R1-R2', 2, 1]] },
  campus: { base: '10.20.0.0/22', rows: [['Students-WiFi', 400], ['Staff', 120], ['Labs', 60], ['Voice', 50], ['Printers', 20], ['Mgmt', 14], ['Link-1', 2, 1], ['Link-2', 2, 1]] },
  branch: { base: '172.16.8.0/23', rows: [['HQ-LAN', 200], ['Branch-A', 100], ['Branch-B', 50], ['Guest', 25], ['VPN-Link-A', 2, 1], ['VPN-Link-B', 2, 1]] }
};
const rowsEl = document.getElementById('rows'), baseEl = document.getElementById('base');
function rowHTML(r) { return `<div class="row"><input aria-label="নাম" value="${esc(r[0])}" class="rn"><input aria-label="হোস্ট" type="number" min="1" value="${esc(r[1])}" class="rh" inputmode="numeric"><label class="p2"><input type="checkbox" class="rp"${r[2] ? ' checked' : ''}> লিংক</label><button type="button" class="rx" aria-label="মুছুন">✕</button></div>`; }
function setPreset(k) { const P = PRESETS[k]; baseEl.value = P.base; rowsEl.innerHTML = P.rows.map(rowHTML).join(''); run(); }
function readRows() { return [...rowsEl.querySelectorAll('.row')].map(r => ({ name: r.querySelector('.rn').value.trim() || 'LAN', hosts: Math.max(0, parseInt(r.querySelector('.rh').value, 10) || 0), p2p: r.querySelector('.rp').checked })).map(r => ({ ...r, hosts_req: r.hosts })); }
function run() {
  const base = parseNet(baseEl.value), out = document.getElementById('vout');
  const saved = { base: baseEl.value, rows: readRows().map(r => [r.name, r.hosts, r.p2p ? 1 : 0]) }; store.set('vlsm', saved);
  if (!base) { out.innerHTML = '<p class="err">মূল নেটওয়ার্ক বুঝতে পারিনি। লিখুন যেমন 192.168.10.0/24</p>'; return; }
  const res = vlsm(base, readRows());
  show3D(res);
  const pct = Math.round(res.used / res.B.size * 100);
  out.innerHTML = (res.err ? `<p class="err">${esc(res.err)}</p>` : '') +
    `<p class="sum">ব্যবহার: <b>${bn(pct)}%</b> (${res.used.toLocaleString('en')} / ${res.B.size.toLocaleString('en')} অ্যাড্রেস) · মূল নেটওয়ার্ক <span class="m">${n2ip(res.B.net)}/${res.B.p}</span>${base.ip !== res.B.net ? ' <span class="tag bad">আপনি হোস্ট অ্যাড্রেস দিয়েছেন — নেটওয়ার্ক ধরা হলো</span>' : ''}</p>` +
    `<div class="scroll"><table class="stack"><thead><tr><th>নাম</th><th>চাহিদা</th><th>প্রিফিক্স</th><th>মাস্ক</th><th>নেটওয়ার্ক</th><th>প্রথম হোস্ট (গেটওয়ে)</th><th>শেষ হোস্ট</th><th>ব্রডকাস্ট</th><th>ব্যবহারযোগ্য</th><th>অপচয়</th></tr></thead><tbody>${
      res.out.map((r, i) => `<tr><td><span class="sw" style="--c:${COLS[i % COLS.length]}"></span>${esc(r.name)}</td><td>${r.hosts_req}</td><td class="m">/${r.p}</td><td class="m">${n2ip(r.m)}</td><td class="m">${n2ip(r.net)}</td><td class="m">${n2ip(r.first)}</td><td class="m">${n2ip(r.last)}</td><td class="m">${r.p >= 31 ? '—' : n2ip(r.bc)}</td><td>${r.hosts}</td><td>${r.waste}</td></tr>`).join('')}</tbody></table></div>` +
    (res.out.length ? `<details class="acc" style="margin-top:12px"><summary><b>Cisco কনফিগ (গেটওয়ে ইন্টারফেস)</b></summary><div class="in">${code(res.out.map((r, i) => r.p2p ? `interface g0/0/1\n description ${r.name} (অপর প্রান্তে ${n2ip(r.last)})\n ip address ${n2ip(r.first)} ${n2ip(r.m)}\n no shutdown` : `interface g0/0/0.${(i + 1) * 10}\n description ${r.name}\n encapsulation dot1Q ${(i + 1) * 10}\n ip address ${n2ip(r.first)} ${n2ip(r.m)}`).join('\n!\n'))}</div></details>` : '');
}
rowsEl.addEventListener('input', run);
rowsEl.addEventListener('click', e => { if (e.target.closest('.rx')) { e.target.closest('.row').remove(); run(); } });
baseEl.addEventListener('input', run);
document.getElementById('addRow').addEventListener('click', () => { rowsEl.insertAdjacentHTML('beforeend', rowHTML(['নতুন LAN', 10])); run(); });
document.getElementById('preset').addEventListener('change', e => setPreset(e.target.value));
document.getElementById('bReset').addEventListener('click', () => E.reset());
const sv = store.get('vlsm', null);
if (sv && sv.rows && sv.rows.length) { baseEl.value = sv.base; rowsEl.innerHTML = sv.rows.map(rowHTML).join(''); run(); } else setPreset('office');

/* ---------------- calculator ---------------- */
const cIn = document.getElementById('cIn');
function calc() {
  const r = parseNet(cIn.value), out = document.getElementById('cOut');
  if (!r) { out.innerHTML = '<p class="err">লিখুন যেমন 172.16.45.200/20 বা 172.16.45.200 255.255.240.0</p>'; return; }
  const I = info(r.ip, r.p), k = kind(r.ip), b = bin(r.ip).replace(/\./g, '');
  let bits = ''; for (let i = 0; i < 32; i++) { bits += `<span class="${i < r.p ? 'nb' : 'hb'}">${b[i]}</span>`; if (i % 8 === 7 && i < 31) bits += '<span class="dot">.</span>'; }
  const magicOct = Math.min(3, Math.floor(Math.max(0, r.p - 1) / 8)), magic = 256 - ((I.m >>> (24 - magicOct * 8)) & 255);
  out.innerHTML = `<div class="bits" aria-label="বাইনারি">${bits}</div><p class="bl"><span class="nb">নেটওয়ার্ক অংশ (${bn(r.p)} বিট)</span> <span class="hb">হোস্ট অংশ (${bn(32 - r.p)} বিট)</span></p>
   <dl class="res">
    <dt>নেটওয়ার্ক</dt><dd class="m">${n2ip(I.net)}/${r.p}</dd><dt>সাবনেট মাস্ক</dt><dd class="m">${n2ip(I.m)}</dd>
    <dt>প্রথম হোস্ট</dt><dd class="m">${n2ip(I.first)}</dd><dt>শেষ হোস্ট</dt><dd class="m">${n2ip(I.last)}</dd>
    <dt>ব্রডকাস্ট</dt><dd class="m">${r.p >= 31 ? '— (/31-এ নেই)' : n2ip(I.bc)}</dd><dt>ব্যবহারযোগ্য হোস্ট</dt><dd>${I.hosts.toLocaleString('en')} <small>(2<sup>${32 - r.p}</sup>${r.p < 31 ? ' − 2' : ''})</small></dd>
    <dt>ওয়াইল্ডকার্ড</dt><dd class="m">${n2ip(I.wc)}</dd><dt>ব্লক সাইজ</dt><dd>${r.p === 32 ? 1 : magic} <small>(${bn(magicOct + 1)}ম অক্টেটে)</small></dd>
    <dt>ধরন</dt><dd><span class="tag ${k[1]}">${esc(k[0])}</span></dd><dt>পুরনো ক্লাস</dt><dd>${cls(r.ip)}</dd>
   </dl>
   ${r.ip === I.net && r.p < 31 ? '<p class="note warn">এটা নেটওয়ার্ক অ্যাড্রেস — কোনো ডিভাইসে বসানো যাবে না (IOS বলবে "Bad mask … for address")।</p>' : ''}
   ${r.ip === I.bc && r.p < 31 ? '<p class="note warn">এটা ব্রডকাস্ট অ্যাড্রেস — হোস্টে বসানো যাবে না।</p>' : ''}`;
}
cIn.addEventListener('input', calc); calc();

/* ---------------- equal split ---------------- */
function split() {
  const r = parseNet(document.getElementById('sIn').value), n = Math.max(2, parseInt(document.getElementById('sN').value, 10) || 2), out = document.getElementById('sOut');
  if (!r) { out.innerHTML = '<p class="err">যেমন: 10.1.0.0/16</p>'; return; }
  const bitsNeed = Math.ceil(Math.log2(n)), np = r.p + bitsNeed;
  if (np > 30) { out.innerHTML = '<p class="err">এত ভাগ করলে প্রতিটায় হোস্ট থাকবে না।</p>'; return; }
  const B = info(r.ip, r.p), size = 2 ** (32 - np), cnt = 2 ** bitsNeed, show = Math.min(cnt, 64);
  let rows = ''; for (let i = 0; i < show; i++) { const I = info(B.net + i * size, np); rows += `<tr><td>${i + 1}</td><td class="m">${n2ip(I.net)}/${np}</td><td class="m">${n2ip(I.first)} – ${n2ip(I.last)}</td><td class="m">${n2ip(I.bc)}</td></tr>`; }
  out.innerHTML = `<p class="sum">${bn(n)}টা চাই → ধার করা বিট = ⌈log₂${n}⌉ = <b>${bitsNeed}</b> → নতুন প্রিফিক্স <b>/${np}</b> (${n2ip(pmask(np))}) → মোট <b>${cnt}</b>টা সাবনেট, প্রতিটায় <b>${(size - 2).toLocaleString('en')}</b> হোস্ট, ব্লক সাইজ ${size >= 256 ? size / 256 + ' (৩য় অক্টেটে)' : size}।</p><div class="scroll"><table class="stack"><thead><tr><th>#</th><th>সাবনেট</th><th>হোস্ট রেঞ্জ</th><th>ব্রডকাস্ট</th></tr></thead><tbody>${rows}</tbody></table></div>${cnt > show ? `<p class="sum">… আরও ${cnt - show}টা</p>` : ''}`;
}
['sIn', 'sN'].forEach(id => document.getElementById(id).addEventListener('input', split)); split();

/* ---------------- summarization ---------------- */
function summ() {
  const lines = document.getElementById('mIn').value.split(/[\n,]+/).map(s => s.trim()).filter(Boolean).map(parseNet), out = document.getElementById('mOut');
  if (!lines.length || lines.some(x => !x)) { out.innerHTML = '<p class="err">প্রতি লাইনে একটা নেটওয়ার্ক লিখুন, যেমন 172.16.4.0/24</p>'; return; }
  const nets = lines.map(x => info(x.ip, x.p)), lo = Math.min(...nets.map(n => n.net)), hi = Math.max(...nets.map(n => n.bc));
  let p = 32; while (p > 0 && ((lo & pmask(p)) >>> 0) !== ((hi & pmask(p)) >>> 0)) p--;
  const S = info(lo, p), covered = nets.reduce((a, n) => a + n.size, 0);
  const rows = nets.map(n => `<div class="bits sm"><span class="lab m">${n2ip(n.net)}/${n.p}</span>${bin(n.net).replace(/\./g, '').split('').map((c, i) => `<span class="${i < p ? 'nb' : 'hb'}">${c}</span>${i % 8 === 7 && i < 31 ? '<span class="dot">.</span>' : ''}`).join('')}</div>`).join('');
  out.innerHTML = `${rows}<p class="sum">বাঁ দিক থেকে <b>${p}</b>টা বিট সবার মিলে যায় → সামারি রুট <b class="m">${n2ip(S.net)}/${p}</b> (${n2ip(S.m)})</p>
   ${S.size > covered ? `<p class="note warn">সামারি ${S.size.toLocaleString('en')}টা অ্যাড্রেস ঢাকে, আপনার নেটওয়ার্কগুলো মিলে ${covered.toLocaleString('en')}। বাড়তি অংশে ট্রাফিক এলে black hole হতে পারে — রাউটারে Null0 রুট থাকে বলে লুপ হয় না, কিন্তু অন্য কোথাও ঐ রেঞ্জ থাকলে সমস্যা।</p>` : '<p class="note">নিখুঁত সামারি — কোনো বাড়তি অ্যাড্রেস নেই।</p>'}
   ${code(`! OSPF (ABR-এ)\narea 1 range ${n2ip(S.net)} ${n2ip(S.m)}\n! EIGRP (ইন্টারফেসে)\nip summary-address eigrp 100 ${n2ip(S.net)} ${n2ip(S.m)}\n! স্ট্যাটিক\nip route ${n2ip(S.net)} ${n2ip(S.m)} 10.0.0.2`)}`;
}
document.getElementById('mIn').addEventListener('input', summ); summ();

/* ---------------- wildcard ---------------- */
function wild() {
  const v = document.getElementById('wIn').value.trim(), out = document.getElementById('wOut');
  const r = parseNet(v.includes('/') || v.includes(' ') ? v : v + '/24');
  if (!r) { out.innerHTML = '<p class="err">যেমন: 192.168.16.0/20</p>'; return; }
  const I = info(r.ip, r.p);
  out.innerHTML = `<p class="sum">ওয়াইল্ডকার্ড = 255.255.255.255 − মাস্ক = <b class="m">${n2ip(I.wc)}</b>। বিটে ০ = "মিলতে হবে", ১ = "যা খুশি"।</p>${code(`access-list 10 permit ${n2ip(I.net)} ${n2ip(I.wc)}\nrouter ospf 1\n network ${n2ip(I.net)} ${n2ip(I.wc)} area 0`)}`;
}
document.getElementById('wIn').addEventListener('input', wild); wild();

/* ---------------- IPv6 ---------------- */
function expand6(s) {
  s = s.trim().toLowerCase().split('/')[0]; if (!/^[0-9a-f:]+$/.test(s) || (s.match(/::/g) || []).length > 1) return null;
  let [a, b] = s.split('::'); const A = a ? a.split(':') : [], Bb = b !== undefined ? (b ? b.split(':') : []) : null;
  if (Bb === null && A.length !== 8) return null;
  const fill = Bb === null ? [] : Array(8 - A.length - Bb.length).fill('0');
  const all = Bb === null ? A : [...A, ...fill, ...Bb];
  if (all.length !== 8 || all.some(h => h.length > 4 || h === '')) return null;
  return all.map(h => h.padStart(4, '0'));
}
function compress6(g) {
  const h = g.map(x => x.replace(/^0+(?=.)/, ''));
  let best = [-1, 0], cur = [-1, 0];
  h.forEach((x, i) => { if (x === '0') { if (cur[0] < 0) cur = [i, 1]; else cur[1]++; if (cur[1] > best[1]) best = [...cur]; } else cur = [-1, 0]; });
  if (best[1] < 2) return h.join(':');
  return (h.slice(0, best[0]).join(':') + '::' + h.slice(best[0] + best[1]).join(':'));
}
function type6(g) {
  const f = parseInt(g[0], 16);
  if (g.join('') === '0'.repeat(31) + '1') return 'লুপব্যাক ::1';
  if ((f & 0xffc0) === 0xfe80) return 'লিংক-লোকাল (fe80::/10) — রাউটার পার হয় না';
  if ((f & 0xfe00) === 0xfc00) return 'ইউনিক লোকাল (fc00::/7) — IPv4-এর প্রাইভেটের মতো';
  if ((f & 0xff00) === 0xff00) return 'মাল্টিকাস্ট (ff00::/8)';
  if ((f & 0xe000) === 0x2000) return 'গ্লোবাল ইউনিকাস্ট (2000::/3) — ইন্টারনেটে চলে';
  return 'অন্যান্য/সংরক্ষিত';
}
function v6() {
  const g = expand6(document.getElementById('v6In').value), out = document.getElementById('v6Out');
  if (!g) { out.innerHTML = '<p class="err">যেমন: 2001:db8:acad:1::1/64</p>'; return; }
  out.innerHTML = `<dl class="res"><dt>পূর্ণ রূপ</dt><dd class="m">${g.join(':')}</dd><dt>সংক্ষিপ্ত রূপ</dt><dd class="m">${compress6(g)}</dd><dt>ধরন</dt><dd>${type6(g)}</dd><dt>/64 প্রিফিক্স</dt><dd class="m">${compress6([...g.slice(0, 4), '0', '0', '0', '0'])}/64</dd><dt>ইন্টারফেস ID</dt><dd class="m">${g.slice(4).join(':')}</dd></dl>`;
}
document.getElementById('v6In').addEventListener('input', v6); v6();
function eui() {
  const m = document.getElementById('macIn').value.toLowerCase().replace(/[^0-9a-f]/g, ''), out = document.getElementById('euiOut');
  if (m.length !== 12) { out.innerHTML = '<p class="err">১২ হেক্স সংখ্যার MAC দিন, যেমন 00:1A:2B:3C:4D:5E</p>'; return; }
  const b0 = parseInt(m.slice(0, 2), 16), f = (b0 ^ 2).toString(16).padStart(2, '0');
  const id = f + m.slice(2, 6) + 'fffe' + m.slice(6), grp = id.match(/.{4}/g);
  out.innerHTML = `<ol class="eu"><li>MAC: <span class="m">${m.match(/.{2}/g).join(':')}</span></li><li>মাঝখানে FFFE ঢোকান: <span class="m">${m.slice(0, 6)}<b>fffe</b>${m.slice(6)}</span></li><li>প্রথম বাইট ${m.slice(0, 2)} = ${b0.toString(2).padStart(8, '0')} → ৭ম বিট উল্টে ${(b0 ^ 2).toString(2).padStart(8, '0')} = <b>${f}</b></li><li>ইন্টারফেস ID: <b class="m">${grp.join(':')}</b></li><li>পূর্ণ অ্যাড্রেস (2001:db8:acad:1::/64): <span class="m">${compress6(['2001', '0db8', 'acad', '0001', ...grp])}</span></li></ol>`;
}
document.getElementById('macIn').addEventListener('input', eui); eui();

/* ---------------- practice ---------------- */
let Q = null, score = store.get('score', { ok: 0, all: 0 });
function newQ() {
  const lvl = document.getElementById('qLvl').value;
  const p = lvl === 'easy' ? [24, 25, 26, 27, 28, 29, 30][Math.floor(Math.random() * 7)] : lvl === 'mid' ? 17 + Math.floor(Math.random() * 14) : 9 + Math.floor(Math.random() * 22);
  const first = lvl === 'easy' ? 192 : [10, 172, 192][Math.floor(Math.random() * 3)];
  const ipn = (((first << 24) >>> 0) + Math.floor(Math.random() * 2 ** 24)) >>> 0;
  Q = info(ipn, p);
  document.getElementById('qText').innerHTML = `হোস্ট <b class="m">${n2ip(ipn)}/${p}</b> — নিচের ঘরগুলো পূরণ করুন`;
  document.querySelectorAll('#qForm input').forEach(i => { i.value = ''; i.className = ''; });
  document.getElementById('qFb').innerHTML = '';
}
function checkQ(e) {
  e.preventDefault(); if (!Q) return;
  const want = { net: n2ip(Q.net), bc: n2ip(Q.bc), first: n2ip(Q.first), last: n2ip(Q.last), hosts: String(Q.hosts) };
  let ok = 0;
  Object.keys(want).forEach(k => { const el = document.getElementById('q_' + k), good = el.value.trim() === want[k]; el.className = good ? 'good' : 'wrong'; if (good) ok++; });
  score.all++; if (ok === 5) score.ok++; store.set('score', score);
  const magicOct = Math.floor((Q.p - 1) / 8), blk = 2 ** (32 - Q.p) / (2 ** (8 * (3 - magicOct)));
  document.getElementById('qFb').innerHTML = (ok === 5 ? '<p class="good-t">✓ সব ঠিক!</p>' : `<p>${ok}/5 ঠিক। সঠিক উত্তর: নেটওয়ার্ক <b class="m">${want.net}</b>, প্রথম <b class="m">${want.first}</b>, শেষ <b class="m">${want.last}</b>, ব্রডকাস্ট <b class="m">${want.bc}</b>, হোস্ট <b>${want.hosts}</b></p>`) +
    `<p class="hint2">কৌশল: /${Q.p} → ${magicOct + 1}ম অক্টেটে ব্লক সাইজ ${blk}। ঐ অক্টেটের মান ${(Q.ip >>> (24 - 8 * magicOct)) & 255}-এর নিচের ${blk}-এর গুণিতক = ${(Q.net >>> (24 - 8 * magicOct)) & 255} → নেটওয়ার্ক। পরের গুণিতক − ১ = ব্রডকাস্ট।</p>`;
  document.getElementById('qScore').textContent = `স্কোর: ${bn(score.ok)}/${bn(score.all)}`;
}
document.getElementById('qForm').addEventListener('submit', checkQ);
document.getElementById('qNew').addEventListener('click', newQ);
document.getElementById('qLvl').addEventListener('change', newQ);
document.getElementById('qScore').textContent = `স্কোর: ${bn(score.ok)}/${bn(score.all)}`;
newQ();

/* ---------------- cheat sheet ---------------- */
let cs = ''; for (let p = 8; p <= 32; p++) { const I = info(0x0a000000, p); cs += `<tr><td class="m">/${p}</td><td class="m">${n2ip(I.m)}</td><td class="m">${n2ip(I.wc)}</td><td>${I.size.toLocaleString('en')}</td><td>${I.hosts.toLocaleString('en')}</td><td>${p === 32 ? 'লুপব্যাক/হোস্ট রুট' : p === 31 ? 'পয়েন্ট-টু-পয়েন্ট (RFC 3021)' : p === 30 ? 'পুরনো P2P লিংক' : p === 24 ? 'সাধারণ LAN' : p === 16 ? 'বড় ক্যাম্পাস' : p === 8 ? 'পুরনো ক্লাস A' : ''}</td></tr>`; }
document.getElementById('cheat').innerHTML = cs;
}
