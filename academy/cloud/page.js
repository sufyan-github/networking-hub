{
const { esc, bn } = UI;
const C = { req: '#47b9ec', ok: '#9be023', nat: '#ffd54a', vpn: '#ce93d8', atk: '#ff5a5a', log: '#ffb74d', s3: '#80cbc4' };
const TOPO = { zones: [
  { x: -1.6, z: -3, w: 3.8, d: 4.6, color: 0x2e7d32 }, { x: 3.4, z: -3, w: 3.8, d: 4.6, color: 0x1d6f99 },
  { x: -1.6, z: 3, w: 3.8, d: 4.6, color: 0x2e7d32 }, { x: 3.4, z: 3, w: 3.8, d: 4.6, color: 0x1d6f99 }
 ], nodes: [
  { id: 'Internet', type: 'cloud', x: -10, z: -1, sub: 'ইউজার' },
  { id: 'Attacker', type: 'attacker', x: -10, z: -5, sub: 'স্ক্যানার' },
  { id: 'IGW', type: 'router', x: -6, z: -1, sub: 'Internet Gateway' },
  { id: 'NAT-a', type: 'router', x: -2.4, z: -4.2, sub: 'NAT GW · পাবলিক a' },
  { id: 'ALB', type: 'l3', x: -1.2, z: 0, sub: 'লোড ব্যালান্সার (দুই AZ)' },
  { id: 'App-a', type: 'server', x: 3.4, z: -3, sub: '10.0.10.15 · প্রাইভেট a' },
  { id: 'App-b', type: 'server', x: 3.4, z: 3, sub: '10.0.11.22 · প্রাইভেট b' },
  { id: 'RDS', type: 'server', x: 7.6, z: 0, sub: 'ডাটাবেস (Multi-AZ)' },
  { id: 'S3', type: 'cloud', x: 7.6, z: -5.6, sub: 'Gateway endpoint' },
  { id: 'VGW', type: 'firewall', x: -6, z: 5, sub: 'VPN/Transit GW' },
  { id: 'Office', type: 'router', x: -10, z: 5, sub: 'অফিস 172.16.0.0/16' }
 ], links: [['Internet', 'IGW'], ['Attacker', 'IGW', '', 3], ['IGW', 'ALB'], ['IGW', 'NAT-a'], ['ALB', 'App-a'], ['ALB', 'App-b'], ['App-a', 'RDS'], ['App-b', 'RDS'], ['App-a', 'NAT-a'], ['App-b', 'NAT-a', '', 2], ['App-a', 'S3', '', 2], ['Office', 'VGW', 'IPsec', 1], ['VGW', 'App-b', '', 2]] };
const SC = {
 web: { name: '১. ইউজারের অনুরোধ: ইন্টারনেট → ALB → অ্যাপ → ডাটাবেস', steps: [
  { title: 'IGW: দরজা ও ১:১ NAT', body: '<p>ইউজার ALB-র পাবলিক ঠিকানায় HTTPS পাঠায়। <b>Internet Gateway</b> VPC-র দরজা: পাবলিক IP-কে ভেতরের প্রাইভেট IP-তে বদলে দেয় (১:১)। পাবলিক সাবনেট মানে শুধু এটুকু — যার রাউট টেবিলে <code>0.0.0.0/0 → igw</code> আছে।</p>', run: async G => { await G.fly('Internet', 'IGW', { label: 'HTTPS → ALB', color: C.req }); } },
  { title: 'ALB: Security Group যাচাই', body: '<p>ALB-র Security Group: <code>443 from 0.0.0.0/0</code>। মিলেছে, তাই ঢুকল। ALB TLS খুলে দুই AZ-এর সুস্থ অ্যাপ সার্ভারের একটায় পাঠায় — একটা AZ পুরো বন্ধ হলেও সাইট চলে।</p>', run: async G => { await G.fly('IGW', 'ALB', { label: 'SG: 443 ✓', color: C.ok }); G.mark('ALB', 'SG ✓', '#2e7d32'); } },
  { title: 'অ্যাপ: SG কে SG দিয়ে চেনা', body: '<p>অ্যাপের SG-তে IP নয়, লেখা: <code>8080 from sg-alb</code> — "শুধু ALB-র SG-র সদস্যরা"। ALB-র IP বদলালেও নিয়ম ঠিক থাকে। প্রাইভেট সাবনেটে পাবলিক IP নেই, ইন্টারনেট থেকে সরাসরি পথই নেই।</p>', run: async G => { await G.fly('ALB', 'App-a', { label: '8080 from sg-alb ✓', color: C.ok }); } },
  { title: 'ডাটাবেস ও ফেরত', body: '<p>ডাটাবেস SG: <code>5432 from sg-app</code>। উত্তর ফিরে যায় একই পথে — SG <b>stateful</b>, ফেরতের জন্য আলাদা নিয়ম লাগে না।</p>', run: async G => { await G.fly('App-a', 'RDS', { label: '5432 from sg-app', color: C.req }); await G.fly('RDS', 'App-a', { label: 'ফল', color: C.ok }); await G.fly('App-a', 'Internet', { label: '200 OK', color: C.ok, path: ['App-a', 'ALB', 'IGW', 'Internet'] }); } }
 ] },
 egress: { name: '২. প্রাইভেট সার্ভার বাইরে যায়: NAT ও এন্ডপয়েন্ট', steps: [
  { title: 'রাউট টেবিল: 0.0.0.0/0 → NAT', body: '<p>অ্যাপ সার্ভার আপডেট নামাবে। প্রাইভেট সাবনেটের রাউট টেবিল: <code>10.0.0.0/16 → local</code>, <code>0.0.0.0/0 → nat-a</code>। NAT Gateway পাবলিক সাবনেটে থাকে, নিজের Elastic IP দিয়ে বাইরে যায়। বাইরে থেকে কেউ ভেতরে সংযোগ শুরু করতে পারে না।</p>', run: async G => { await G.fly('App-a', 'NAT-a', { label: 'apt update', color: C.nat }); await G.fly('NAT-a', 'Internet', { label: 'SNAT → EIP', color: C.nat, path: ['NAT-a', 'IGW', 'Internet'] }); } },
  { title: 'খরচের ফাঁদ: AZ পার হওয়া', body: '<p>App-b-ও যদি AZ-a-র NAT ব্যবহার করে: প্রতি GB-তে NAT চার্জ + AZ পার হওয়ার চার্জ, আর AZ-a বন্ধ হলে App-b-র ইন্টারনেটও বন্ধ। প্রোডাকশনে <b>প্রতি AZ-এ একটা NAT</b> (বা নতুন Regional NAT Gateway, যার চার্জও প্রতি AZ হিসেবে)। ল্যাবে NAT বাদ দিয়ে টাকা বাঁচান।</p>', run: async G => { await G.fly('App-b', 'NAT-a', { label: 'AZ পার! $', color: C.atk }); G.mark('NAT-a', 'প্রতি ঘণ্টা + প্রতি GB', '#c62828'); } },
  { title: 'S3: Gateway endpoint (বিনামূল্যে)', body: '<p>S3 বা DynamoDB-তে যাওয়ার জন্য NAT লাগে না: <b>Gateway VPC endpoint</b> রাউট টেবিলে একটা প্রিফিক্স-লিস্ট রাউট যোগ করে, ট্রাফিক AWS-এর ভেতরেই থাকে, চার্জ নেই। অন্য সার্ভিসের জন্য Interface endpoint (PrivateLink) — সেটার ঘণ্টাপ্রতি চার্জ আছে।</p>', run: async G => { await G.fly('App-a', 'S3', { label: 'pl-s3 → vpce (ফ্রি)', color: C.s3 }); } }
 ] },
 hybrid: { name: '৩. অফিস ↔ ক্লাউড: Site-to-Site VPN', steps: [
  { title: 'দুইটা IPsec টানেল', body: '<p>AWS প্রতিটা VPN সংযোগে দুইটা টানেল দেয় (দুই আলাদা ঠিকানায়)। অফিসের রাউটারে (Customer Gateway) দুটোই কনফিগার করুন — রক্ষণাবেক্ষণের সময় একটা বন্ধ হয়। AWS কনসোল থেকে Cisco/Fortinet/strongSwan-এর জন্য প্রস্তুত কনফিগ নামানো যায়।</p>', run: async G => { await G.fly('Office', 'VGW', { label: 'IKEv2 · টানেল ১ ও ২', color: C.vpn }); G.setSub('VGW', 'টানেল UP ×২'); } },
  { title: 'BGP: রাউট আদান-প্রদান', body: '<p>Dynamic VPN-এ BGP: অফিস ঘোষণা করে <code>172.16.0.0/16</code>, AWS ঘোষণা করে <code>10.0.0.0/16</code>। VPC রাউট টেবিলে "route propagation" চালু করলে অফিসের রাউট নিজে থেকে আসে।</p><p><b>সবচেয়ে বড় ভুল:</b> অফিস আর VPC-র CIDR একই (দুটোই 10.0.0.0/16) — তখন রাউটিং অসম্ভব। ক্লাউডে যাওয়ার আগে IP পরিকল্পনা (নিচের প্ল্যানার)।</p>', run: async G => { await G.fly('Office', 'VGW', { label: 'BGP: 172.16.0.0/16', color: C.vpn }); await G.fly('VGW', 'Office', { label: 'BGP: 10.0.0.0/16', color: C.vpn }); } },
  { title: 'অফিস থেকে প্রাইভেট সার্ভারে', body: '<p>অ্যাডমিন অফিস থেকে প্রাইভেট IP-তে SSH করে — পাবলিক IP বা bastion ছাড়া। SG-তে <code>22 from 172.16.0.0/16</code>। আরও ভালো: SSH পোর্টই না খুলে AWS Systems Manager Session Manager।</p><p>খরচ: প্রতি VPN সংযোগ ঘণ্টাপ্রতি চার্জ; বেশি ব্যান্ডউইথ ও স্থির লেটেন্সির জন্য Direct Connect।</p>', run: async G => { await G.fly('Office', 'App-b', { label: 'SSH 10.0.11.22', color: C.ok, path: ['Office', 'VGW', 'App-b'] }); } }
 ] },
 sec: { name: '৪. আক্রমণ, ভুল কনফিগ ও লগ', steps: [
  { title: 'স্ক্যান: শুধু 443 খোলা', body: '<p>ইন্টারনেটে সারাক্ষণ স্ক্যান চলে — নতুন পাবলিক IP কয়েক মিনিটেই স্ক্যান হয়। ALB-তে শুধু 443; অ্যাপ সার্ভারের পাবলিক IP নেই।</p>', run: async G => { await G.fly('Attacker', 'ALB', { label: 'scan 22,3389,8080 ✕', color: C.atk, path: ['Attacker', 'IGW', 'ALB'] }); G.mark('ALB', 'শুধু 443', '#2e7d32'); } },
  { title: 'Flow Logs দেখে', body: '<p><b>VPC Flow Logs</b> প্রতিটা সংযোগের সারাংশ রাখে (বিষয়বস্তু নয়): উৎস, গন্তব্য, পোর্ট, ACCEPT/REJECT। এক উৎস থেকে অনেক পোর্টে REJECT = স্ক্যান।</p><p><code>2 1234… eni-0a1 192.0.2.66 10.0.0.20 40112 22 6 1 44 … REJECT OK</code></p>', run: async G => { await G.fly('ALB', 'S3', { label: 'flow log: REJECT', color: C.log, path: ['ALB', 'S3'] }); } },
  { title: 'ভুল: SSH 0.0.0.0/0 আর পাবলিক IP', body: '<p>কেউ "দ্রুত কাজের জন্য" একটা সার্ভারকে পাবলিক সাবনেটে পাবলিক IP দিয়ে SG-তে <code>22 from 0.0.0.0/0</code> খুলল। কয়েক মিনিটেই ব্রুট-ফোর্স শুরু। <b>GuardDuty</b> সতর্ক করে, <b>AWS Config</b>/<b>Security Hub</b> নিয়ম ভঙ্গ দেখায়।</p><p>থামান: SSH-এর বদলে Session Manager, SCP/Config rule দিয়ে 0.0.0.0/0 নিষেধ, IaC-তে রিভিউ।</p>', run: async G => { await G.fly('Attacker', 'App-a', { label: 'SSH brute-force', color: C.atk, path: ['Attacker', 'IGW', 'App-a'] }); G.mark('App-a', '⚠ SG: 22 0.0.0.0/0', '#c62828'); } },
  { title: 'CloudTrail: কে বদলাল', body: '<p>সব API কল (কে SG বদলাল, কখন, কোথা থেকে) <b>CloudTrail</b>-এ। তদন্তে প্রথম প্রশ্নের উত্তর এখানে। ট্রেইলটা আলাদা অ্যাকাউন্টের S3-তে রাখুন যাতে আক্রমণকারী মুছতে না পারে।</p>', run: async G => { G.mark('App-a', 'CloudTrail: AuthorizeSecurityGroupIngress', '#e29a2d'); } }
 ] }
};
const E = Net3D(document.getElementById('stage'), { theta: 0.2, phi: 0.85 });
E.load(TOPO);
const pick = document.getElementById('scPick');
pick.innerHTML = Object.entries(SC).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
let st = null;
function loadSc(k) { if (!st) { st = Stepper(document.getElementById('stepper'), E, SC[k].steps); st.go(0); } else st.setSteps(SC[k].steps); }
pick.addEventListener('change', () => loadSc(pick.value));
document.getElementById('bReset').addEventListener('click', () => E.reset());
loadSc('web');

/* ---------------- IP helpers ---------------- */
const ip2n = s => { const p = s.split('.').map(Number); if (p.length !== 4 || p.some(x => !(x >= 0 && x <= 255) || isNaN(x))) return null; return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]; };
const n2ip = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const parseCidr = s => { const m = String(s).trim().match(/^(\d+\.\d+\.\d+\.\d+)\/(\d{1,2})$/); if (!m) return null; const n = ip2n(m[1]), p = +m[2]; if (n === null || p > 32) return null; const mask = p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0; return { net: (n & mask) >>> 0, p, exact: ((n & mask) >>> 0) === n }; };
const inCidr = (ip, c) => { const x = parseCidr(c); const mask = x.p ? (0xFFFFFFFF << (32 - x.p)) >>> 0 : 0; return ((ip2n(ip) & mask) >>> 0) === x.net; };
const overlap = (a, b) => { const p = Math.min(a.p, b.p); const mask = p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0; return ((a.net & mask) >>> 0) === ((b.net & mask) >>> 0); };

/* ---------------- VPC planner ---------------- */
const TIERS = [['pub', 'পাবলিক (ALB, NAT)'], ['app', 'প্রাইভেট অ্যাপ'], ['db', 'প্রাইভেট ডাটাবেস']];
const $ = id => document.getElementById(id);
function plan() {
  const out = $('pOut'), v = parseCidr($('pVpc').value), sp = +$('pSub').value, az = +$('pAz').value;
  const tiers = TIERS.filter(t => $('pt-' + t[0]).checked);
  const msg = [];
  if (!v) { out.innerHTML = '<p class="bad">VPC CIDR ঠিক নেই — যেমন 10.20.0.0/16</p>'; return; }
  if (!v.exact) msg.push(`নেটওয়ার্ক ঠিকানা হওয়া উচিত ${n2ip(v.net)}/${v.p}`);
  if (v.p < 16 || v.p > 28) { out.innerHTML = '<p class="bad">AWS-এ VPC-র আকার /16 থেকে /28 পর্যন্ত।</p>'; return; }
  const priv = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some(c => overlap(v, parseCidr(c)) && v.p >= parseCidr(c).p);
  if (!priv) msg.push('প্রাইভেট রেঞ্জ (RFC 1918: 10/8, 172.16/12, 192.168/16) ব্যবহার করুন।');
  const op = $('pOn').value.trim().split(/[\s,]+/).filter(Boolean);
  op.forEach(s => { const o = parseCidr(s); if (!o) msg.push(`"${esc(s)}" বোঝা গেল না`); else if (overlap(v, o)) msg.push(`<b>সংঘর্ষ:</b> ${esc(s)} VPC-র সাথে মিলে যায় — VPN/পিয়ারিংয়ে রাউটিং ভাঙবে।`); });
  if (sp < v.p) { out.innerHTML = '<p class="bad">সাবনেট VPC-র চেয়ে বড় হতে পারে না।</p>'; return; }
  const need = tiers.length * az, have = 2 ** (sp - v.p), size = 2 ** (32 - sp);
  if (!tiers.length) { out.innerHTML = '<p>অন্তত একটা স্তর বেছে নিন।</p>'; return; }
  if (need > have) { out.innerHTML = `<p class="bad">/${sp} সাইজের ${bn(need)}টা সাবনেট লাগবে, কিন্তু /${v.p}-এ জায়গা ${bn(have)}টার।</p>`; return; }
  /* leave room to grow: each tier starts on its own aligned group */
  let group = 1; while (group < az) group *= 2; const stride = (tiers.length * group * 2 <= have) ? group * 2 : group;
  const rows = []; tiers.forEach((t, ti) => { for (let a = 0; a < az; a++) { const idx = ti * stride + a; const net = v.net + idx * size; rows.push([`${t[1]}`, 'AZ-' + 'abc'[a], `${n2ip(net)}/${sp}`, size - 5, `${n2ip(net + 4)} – ${n2ip(net + size - 2)}`]); } });
  const used = need * size, total = 2 ** (32 - v.p);
  out.innerHTML = (msg.length ? `<div class="note">${msg.map(m => '<p>' + m + '</p>').join('')}</div>` : '') +
    `<div class="scroll"><table class="stack"><thead><tr><th>স্তর</th><th>AZ</th><th>CIDR</th><th>ব্যবহারযোগ্য</th><th>হোস্ট রেঞ্জ</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="m">${r[1]}</td><td class="m"><b>${r[2]}</b></td><td>${bn(r[3])}</td><td class="m">${r[4]}</td></tr>`).join('')}</tbody></table></div>` +
    `<p class="sm">প্রতি সাবনেটে AWS ৫টা ঠিকানা রাখে: নেটওয়ার্ক, .1 রাউটার, .2 DNS, .3 ভবিষ্যৎ, শেষটা ব্রডকাস্ট। ব্যবহৃত ${bn(Math.round(100 * used / total))}% — বাকিটা নতুন AZ বা স্তরের জন্য। প্রতিটা স্তর আলাদা ব্লক থেকে শুরু, যাতে পরে AZ যোগ করলেও সংখ্যা সাজানো থাকে।</p>`;
}
['pVpc', 'pSub', 'pAz', 'pOn', 'pt-pub', 'pt-app', 'pt-db'].forEach(id => $(id).addEventListener('input', plan));
plan();

/* ---------------- SG vs NACL simulator ---------------- */
const SRC = { user: ['ইন্টারনেট ইউজার', '203.0.113.50', 'net'], atk: ['আক্রমণকারী', '192.0.2.66', 'net'], alb: ['ALB (sg-alb)', '10.0.0.20', 'vpc', 'sg-alb'], office: ['অফিস VPN অ্যাডমিন', '172.16.5.10', 'vpn'] };
function rules(t) {
  const any = t.dflt;
  const pubIn = any ? [[100, 'allow', 'all', '0.0.0.0/0']] : [...(t.deny ? [[90, 'deny', 'all', '192.0.2.0/24']] : []), [100, 'allow', '443', '0.0.0.0/0'], [110, 'allow', '1024-65535', '0.0.0.0/0'], [120, 'allow', '22', '172.16.0.0/12']];
  const pubOut = any ? [[100, 'allow', 'all', '0.0.0.0/0']] : [...(t.eph ? [] : [[100, 'allow', '1024-65535', '0.0.0.0/0']]), [110, 'allow', '8080', '10.0.0.0/16']];
  const prvIn = any ? [[100, 'allow', 'all', '0.0.0.0/0']] : [...(t.deny ? [[90, 'deny', 'all', '192.0.2.0/24']] : []), [100, 'allow', '8080', '10.0.0.0/16'], [110, 'allow', '22', '172.16.0.0/12'], [120, 'allow', '1024-65535', '0.0.0.0/0']];
  const prvOut = any ? [[100, 'allow', 'all', '0.0.0.0/0']] : [[100, 'allow', '1024-65535', '0.0.0.0/0'], [110, 'allow', '443', '0.0.0.0/0']];
  const sgAlb = [['443', '0.0.0.0/0']];
  const sgApp = [['8080', 'sg-alb'], ['22', '172.16.0.0/12'], ...(t.ssh ? [['22', '0.0.0.0/0']] : [])];
  return { pubIn, pubOut, prvIn, prvOut, sgAlb, sgApp };
}
const portOk = (spec, p) => spec === 'all' || (spec.includes('-') ? (p >= +spec.split('-')[0] && p <= +spec.split('-')[1]) : +spec === p);
function nacl(list, ip, port) { for (const r of [...list].sort((a, b) => a[0] - b[0])) if (portOk(r[2], port) && inCidr(ip, r[3])) return { r, ok: r[1] === 'allow' }; return { r: ['*', 'deny', 'all', '0.0.0.0/0'], ok: false }; }
const rtxt = r => `${r[0]} ${r[1].toUpperCase()} ${r[2] === 'all' ? 'সব' : 'TCP ' + r[2]} ${r[3]}`;
function sim() {
  const t = { deny: $('t1').checked, eph: $('t2').checked, ssh: $('t3').checked, pubApp: $('t4').checked, dflt: $('t5').checked };
  const s = SRC[$('sSrc').value], port = +$('sPort').value, tgt = $('sTgt').value, R = rules(t);
  const tgtIp = tgt === 'alb' ? '10.0.0.20' : (t.pubApp ? '10.0.1.30' : '10.0.10.15');
  const pubSub = tgt === 'alb' || t.pubApp;
  const L = []; let ok = true, at = '';
  const step = (good, h, d) => { L.push(`<li class="${good ? 'ok' : 'bad'}"><b>${good ? '✓' : '✕'} ${h}</b><span>${d}</span></li>`); if (!good) ok = false; };
  if ($('sSrc').value === 'alb' && tgt === 'alb') { $('simOut').innerHTML = '<p>উৎস আর গন্তব্য একই — অন্য কিছু বেছে নিন।</p>'; return; }
  /* 1. routing */
  if (s[2] === 'net' && !pubSub) step(false, '১. রাউটিং', 'প্রাইভেট সাবনেটে পাবলিক IP নেই, IGW রাউটও নেই — ইন্টারনেট থেকে পৌঁছানোর পথই নেই। SG পর্যন্ত যাওয়ার আগেই শেষ।');
  else step(true, '১. রাউটিং', s[2] === 'net' ? `IGW → ${pubSub ? 'পাবলিক' : ''} সাবনেট (${tgtIp})` : s[2] === 'vpn' ? 'VPN টানেল → VPC রাউট (172.16.0.0/16 প্রচারিত)' : 'VPC-র ভেতরে local রাউট');
  if (ok) { const n = nacl(pubSub ? R.pubIn : R.prvIn, s[1], port); step(n.ok, `২. NACL ইনবাউন্ড (${pubSub ? 'পাবলিক' : 'প্রাইভেট'} সাবনেট)`, `প্রথম মেলা নিয়ম: <code>${rtxt(n.r)}</code>${n.r[0] === '*' ? ' — কোনো নিয়ম মেলেনি, শেষের ডিফল্ট DENY' : ''}। নিয়মগুলো নম্বর অনুযায়ী, প্রথম মিলেই সিদ্ধান্ত।`); }
  if (ok) { const sg = tgt === 'alb' ? R.sgAlb : R.sgApp; const m = sg.find(r => +r[0] === port && (r[1].startsWith('sg-') ? s[3] === r[1] : inCidr(s[1], r[1]))); step(!!m, `৩. Security Group (${tgt === 'alb' ? 'sg-alb' : 'sg-app'})`, m ? `মিলেছে: <code>${m[0]} from ${m[1]}</code>` : `কোনো allow নিয়ম মেলেনি → নিষেধ (SG-তে শুধু allow লেখা যায়, বাকি সব স্বয়ংক্রিয়ভাবে বন্ধ)।`); }
  if (ok) step(true, '৪. সার্ভার উত্তর দিল; SG ফেরতে', 'SG stateful — অনুমোদিত সংযোগের উত্তর আপনা থেকে বের হয়।');
  if (ok) { const n = nacl(pubSub ? R.pubOut : R.prvOut, s[1], 50000); step(n.ok, '৫. NACL আউটবাউন্ড (ফেরত)', `উত্তর যায় উৎসের ephemeral পোর্টে (যেমন ৫০০০০)। NACL stateless, তাই আলাদা নিয়ম লাগে: <code>${rtxt(n.r)}</code>${n.ok ? '' : ' — ফেরত আটকে গেল! ক্লায়েন্ট টাইমআউট দেখবে, যদিও ইনবাউন্ড সব ঠিক।'}`); }
  const act = ok ? 'ACCEPT' : 'REJECT';
  $('simOut').innerHTML = `<p class="verdict ${ok ? 'ok' : 'bad'}">${ok ? '✓ সংযোগ সফল' : '✕ সংযোগ ব্যর্থ'}</p><ol class="trace">${L.join('')}</ol><p class="sm">Flow Log (আনুমানিক):</p><pre class="mono">2 123456789012 eni-0${tgt === 'alb' ? 'a1b2' : 'c3d4'} ${s[1]} ${tgtIp} 50000 ${port} 6 3 180 1765180800 1765180860 ${act} OK</pre>`;
  if (t.ssh && t.pubApp && !t.dflt && s[2] === 'net' && port === 22) $('simOut').insertAdjacentHTML('beforeend', '<div class="note">লক্ষ্য করুন: SG ভুল হলেও NACL বাঁচিয়ে দিল — একাধিক স্তরের সুবিধা। এখন "ডিফল্ট NACL" চালু করে দেখুন।</div>');
}
['sSrc', 'sPort', 'sTgt', 't1', 't2', 't3', 't4', 't5'].forEach(id => $(id).addEventListener('change', sim));
sim();
}
