{
const { esc, code } = UI;
const C = { scan: '#ff8a65', atk: '#ff5a5a', ok: '#9be023', info: '#47b9ec', alert: '#ffd54a' };
const TOPO = { zones: [{ x: 1.5, z: 0.5, w: 15, d: 11, color: 0x2f6e4f }], nodes: [
  { id: 'Kali', type: 'attacker', x: -5, z: 0, sub: 'আপনার Kali · .56.5' },
  { id: 'LabSW', type: 'switch', x: -1, z: 0, sub: 'Host-only 192.168.56.0/24' },
  { id: 'Meta2', type: 'server', x: 4, z: -4, sub: 'Metasploitable2 .56.101' },
  { id: 'Juice', type: 'server', x: 7, z: -1, sub: 'Juice Shop/DVWA .56.102' },
  { id: 'WinVM', type: 'pc', x: 7, z: 2.5, sub: 'Windows eval .56.103' },
  { id: 'SIEM', type: 'server', x: 3.5, z: 4.5, sub: 'Wazuh/Suricata (ডিফেন্ডার)' },
  { id: 'Internet', type: 'cloud', x: -9.5, z: -4, sub: 'স্কোপের বাইরে' }
], links: [['Kali', 'LabSW'], ['LabSW', 'Meta2'], ['LabSW', 'Juice'], ['LabSW', 'WinVM'], ['LabSW', 'SIEM'], ['Kali', 'Internet', '', 3]] };
const STEPS = [
 { title: '০. লিখিত অনুমতি ও স্কোপ', body: '<p>পেনটেস্ট আর অপরাধের পার্থক্য একটাই: <b>লিখিত অনুমতি</b>। কোন IP/ডোমেইন স্কোপে, কোনগুলো নয়, কোন সময়ে, কোন কৌশল নিষেধ (যেমন DoS), জরুরি অবস্থায় কাকে ফোন করবেন — সব লেখা থাকতে হবে (Rules of Engagement)।</p><p>এই ল্যাবে স্কোপ শুধু সবুজ মেঝে — host-only নেটওয়ার্ক। ইন্টারনেট স্কোপের বাইরে।</p>', run: async G => { ['Meta2', 'Juice', 'WinVM'].forEach(n => G.flash(n)); G.mark('Internet', '✕ স্কোপের বাইরে', '#c62828'); await G.sleep(300); } },
 { title: '১. তথ্য সংগ্রহ (Reconnaissance)', body: '<p><b>প্যাসিভ</b>: লক্ষ্যকে না ছুঁয়ে — পাবলিক DNS, ওয়েবসাইট, চাকরির বিজ্ঞাপন (কোন প্রযুক্তি চালায়), সার্টিফিকেট লগ। <b>অ্যাক্টিভ</b>: সরাসরি প্রশ্ন — কোন হোস্ট জীবিত।</p><p>ল্যাবে: <code>nmap -sn 192.168.56.0/24</code> — ARP/ping দিয়ে জীবিত হোস্টের তালিকা।</p>', run: async G => { await G.all(['Meta2', 'Juice', 'WinVM', 'SIEM'].map(n => G.fly('Kali', n, { label: 'আছো?', color: C.scan, dur: 0.7 }))); ['Meta2', 'Juice', 'WinVM'].forEach(n => G.setSub(n, 'জীবিত ✓')); } },
 { title: '২. স্ক্যানিং ও এনুমারেশন', body: '<p>কোন পোর্ট খোলা, তাতে কোন সফটওয়্যার কোন ভার্সন: <code>nmap -sV -sC -oA meta2 192.168.56.101</code>। তারপর প্রতিটা সার্ভিস আলাদা করে খুঁটিয়ে দেখা (এনুমারেশন) — ওয়েবসাইটের পেজ, শেয়ার করা ফোল্ডার, ব্যানার।</p><p>এখানেই পেনটেস্টের ৭০% সময় যায়। ভালো এনুমারেশন = ভালো ফলাফল।</p>', run: async G => { for (const p of [21, 22, 80, 139, 3306]) await G.fly('Kali', 'Meta2', { label: 'SYN :' + p, color: C.scan, dur: 0.45 }); G.setSub('Meta2', 'FTP, SSH, HTTP, SMB, MySQL — পুরনো ভার্সন'); } },
 { title: '৩. দুর্বলতা বিশ্লেষণ', body: '<p>পাওয়া ভার্সনগুলো পরিচিত দুর্বলতার (CVE) সাথে মেলানো: NVD ডেটাবেস, Greenbone/OpenVAS স্ক্যানার, Nmap-এর vuln স্ক্রিপ্ট। প্রতিটার গুরুত্ব <b>CVSS</b> দিয়ে (নিচের ক্যালকুলেটর)।</p><p>স্ক্যানারের ফল অন্ধভাবে বিশ্বাস নয় — ভুল পজিটিভ থাকে, হাতে যাচাই করতে হয়।</p>', run: async G => { await G.fly('Kali', 'Meta2', { label: 'vuln scan', color: C.scan }); G.mark('Meta2', 'CVE: Critical ×3 · High ×5', '#e29a2d'); } },
 { title: '৪. এক্সপ্লয়টেশন (ধারণা)', body: '<p>অনুমোদিত সীমার ভেতরে দেখানো যে দুর্বলতা আসলেই কাজে লাগানো যায় — <b>প্রমাণ</b> হিসেবে, ক্ষতি করার জন্য নয়। ল্যাবে Metasploit Framework দিয়ে Metasploitable-এর পুরনো সার্ভিসে এটা অনুশীলন করা হয় (TryHackMe-র নির্দেশিত রুমে ধাপ আছে)।</p><p>বাস্তব কাজে: প্রোডাকশন সিস্টেম ক্র্যাশ হতে পারে এমন কিছু ক্লায়েন্টের অনুমতি ছাড়া নয়।</p>', run: async G => { await G.fly('Kali', 'Meta2', { label: 'অনুমোদিত পরীক্ষা', color: C.atk }); G.mark('Meta2', 'প্রাথমিক অ্যাক্সেস (সাধারণ ইউজার)', '#c62828'); } },
 { title: '৫. প্রিভিলেজ এস্কেলেশন (ধারণা)', body: '<p>সাধারণ ইউজার থেকে root/Administrator — সাধারণত <b>ভুল কনফিগারেশন</b> দিয়ে: অতিরিক্ত sudo অনুমতি, ভুল SUID প্রোগ্রাম, সবার লেখার যোগ্য cron স্ক্রিপ্ট, পুরনো কার্নেল, পাসওয়ার্ড ফাইলে খোলা অবস্থায়।</p><p>ডিফেন্ডার হিসেবে নিজের সার্ভারে এগুলো অডিট করুন: <code>sudo -l</code> · <code>find / -perm -4000 2&gt;/dev/null</code> · <code>ls -l /etc/cron*</code></p>', run: async G => { G.mark('Meta2', 'root ✓ (ভুল কনফিগের কারণে)', '#c62828'); await G.sleep(300); } },
 { title: '৬. ল্যাটারাল মুভমেন্ট (ধারণা)', body: '<p>একটা মেশিন থেকে পাওয়া তথ্য (একই পাসওয়ার্ড অন্য জায়গায়, শেয়ার করা কী) দিয়ে অন্য মেশিনে যাওয়া। এজন্যই <b>পাসওয়ার্ড পুনর্ব্যবহার</b> আর <b>ফ্ল্যাট নেটওয়ার্ক</b> সবচেয়ে বিপজ্জনক — সেগমেন্টেশন আর ইউনিক পাসওয়ার্ড এটা থামায় (মডিউল ৪)।</p>', run: async G => { await G.fly('Meta2', 'WinVM', { label: 'একই পাসওয়ার্ড?', color: C.atk, path: ['Meta2', 'LabSW', 'WinVM'] }); G.mark('WinVM', 'পুনর্ব্যবহৃত পাসওয়ার্ড → অ্যাক্সেস', '#c62828'); } },
 { title: '৭. ডিফেন্ডার কী দেখল (পার্পল টিম)', body: '<p>প্রতিটা ধাপ লগ রেখে যায়: স্ক্যানে IDS অ্যালার্ট, ব্যর্থ লগইন, নতুন প্রসেস। কোনটা ধরা পড়ল, কোনটা পড়ল না — সেটাই ক্লায়েন্টের জন্য সবচেয়ে মূল্যবান তথ্য। রেড আর ব্লু একসাথে বসে এটা মেলানো = পার্পল টিমিং।</p>', run: async G => { await G.all(['Meta2', 'WinVM', 'LabSW'].map(n => G.fly(n, 'SIEM', { label: 'অ্যালার্ট', color: C.alert }))); G.setSub('SIEM', 'স্ক্যান ✓ ধরা · প্রিভ-এস্ক ✕ ধরা পড়েনি'); } },
 { title: '৮. রিপোর্ট ও পরিষ্কার', body: '<p>যা বানিয়েছেন (ফাইল, অ্যাকাউন্ট) সব সরান। তারপর রিপোর্ট: ম্যানেজমেন্টের জন্য এক পাতার সারাংশ, প্রতিটা দুর্বলতার প্রমাণ, ঝুঁকি (CVSS), আর <b>কীভাবে ঠিক করবেন</b>। রিপোর্টই আপনার আসল পণ্য — নিচে টেমপ্লেট আছে।</p>', run: async G => { ['Meta2', 'Juice', 'WinVM'].forEach(n => G.setSub(n, 'পরিষ্কার ✓')); await G.fly('Kali', 'SIEM', { label: '📄 রিপোর্ট', color: C.ok, path: ['Kali', 'LabSW', 'SIEM'] }); } }
];
const E = Net3D(document.getElementById('stage'), { theta: 0.3, phi: 0.8 });
E.load(TOPO);
Stepper(document.getElementById('stepper'), E, STEPS).go(0);
document.getElementById('bReset').addEventListener('click', () => E.reset());

/* ---------------- CVSS v3.1 base score ---------------- */
const M = {
  AV: ['Attack Vector · কোথা থেকে', [['N', 'নেটওয়ার্ক (ইন্টারনেট)', .85], ['A', 'একই LAN', .62], ['L', 'লোকাল (লগইন লাগে)', .55], ['P', 'শারীরিক স্পর্শ', .2]]],
  AC: ['Attack Complexity · কতটা কঠিন', [['L', 'সহজ', .77], ['H', 'বিশেষ শর্ত লাগে', .44]]],
  PR: ['Privileges Required · আগে কতটা অ্যাক্সেস', [['N', 'কিছুই না', .85], ['L', 'সাধারণ ইউজার', .62], ['H', 'অ্যাডমিন', .27]]],
  UI: ['User Interaction · কাউকে ক্লিক করাতে হয়?', [['N', 'না', .85], ['R', 'হ্যাঁ', .62]]],
  S: ['Scope · অন্য সিস্টেমেও প্রভাব?', [['U', 'না', 0], ['C', 'হ্যাঁ', 1]]],
  C: ['Confidentiality · তথ্য ফাঁস', [['H', 'সব', .56], ['L', 'কিছুটা', .22], ['N', 'না', 0]]],
  I: ['Integrity · তথ্য বদলানো', [['H', 'সব', .56], ['L', 'কিছুটা', .22], ['N', 'না', 0]]],
  A: ['Availability · সেবা বন্ধ', [['H', 'পুরো', .56], ['L', 'কিছুটা', .22], ['N', 'না', 0]]]
};
const PRESET = { 'রিমোট কোড এক্সিকিউশন (লগইন ছাড়া)': 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', 'SQL ইনজেকশন (ডেটাবেস পড়া)': 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N', 'Stored XSS': 'AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N', 'লোকাল প্রিভিলেজ এস্কেলেশন': 'AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H', 'DoS (সার্ভিস বন্ধ)': 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H' };
const sel = { AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H' };
const box = document.getElementById('cvss');
box.innerHTML = Object.entries(M).map(([k, [lab, opts]]) => `<fieldset><legend>${esc(lab)}</legend>${opts.map(o => `<label><input type="radio" name="${k}" value="${o[0]}"${sel[k] === o[0] ? ' checked' : ''}><span>${esc(o[1])}</span></label>`).join('')}</fieldset>`).join('');
document.getElementById('cvPreset').innerHTML = '<option value="">উদাহরণ বাছুন…</option>' + Object.keys(PRESET).map(k => `<option>${esc(k)}</option>`).join('');
const roundup = x => { const i = Math.round(x * 100000); return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10; };
function score() {
  const w = k => M[k][1].find(o => o[0] === sel[k])[2], changed = sel.S === 'C';
  let pr = w('PR'); if (changed && sel.PR === 'L') pr = .68; if (changed && sel.PR === 'H') pr = .5;
  const iss = 1 - (1 - w('C')) * (1 - w('I')) * (1 - w('A'));
  const imp = changed ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
  const ex = 8.22 * w('AV') * w('AC') * pr * w('UI');
  const s = imp <= 0 ? 0 : roundup(Math.min(changed ? 1.08 * (imp + ex) : imp + ex, 10));
  const sev = s === 0 ? ['None', '#90a4ae'] : s < 4 ? ['Low', '#9be023'] : s < 7 ? ['Medium', '#ffd54a'] : s < 9 ? ['High', '#ff8a65'] : ['Critical', '#ff5252'];
  const vec = 'CVSS:3.1/' + Object.keys(M).map(k => k + ':' + sel[k]).join('/');
  document.getElementById('cvOut').innerHTML = `<div class="score" style="--c:${sev[1]}"><b>${s.toFixed(1)}</b><span>${sev[0]}</span></div><p class="m vec">${vec}</p><p class="sm">Exploitability ${ex.toFixed(2)} · Impact ${Math.max(0, imp).toFixed(2)}</p><p class="sm">প্যাচের অগ্রাধিকার: ${s >= 9 ? 'সঙ্গে সঙ্গে (২৪–৭২ ঘণ্টা)' : s >= 7 ? 'দ্রুত (এক-দুই সপ্তাহ)' : s >= 4 ? 'পরের নিয়মিত প্যাচ চক্রে' : 'সুযোগমতো'}। আসল ঝুঁকি নির্ভর করে সিস্টেমটা কতটা গুরুত্বপূর্ণ আর ইন্টারনেটে খোলা কি না তার ওপরও।</p>`;
}
box.addEventListener('change', e => { if (e.target.name) { sel[e.target.name] = e.target.value; score(); } });
document.getElementById('cvPreset').addEventListener('change', e => { const v = PRESET[e.target.value]; if (!v) return; v.split('/').forEach(p => { const [k, val] = p.split(':'); sel[k] = val; }); box.querySelectorAll('input').forEach(i => { i.checked = sel[i.name] === i.value; }); score(); });
score();

/* ---------------- MITRE ATT&CK tactics ---------------- */
const TAC = [
 ['TA0043', 'Reconnaissance', 'তথ্য সংগ্রহ', 'T1595 Active Scanning · T1593 Search Open Websites', 'পাবলিক তথ্য কমানো, স্ক্যান ডিটেকশন (IDS)'],
 ['TA0042', 'Resource Development', 'অস্ত্র জোগাড়', 'T1583 Acquire Infrastructure (নকল ডোমেইন)', 'নিজের নামের মতো ডোমেইন নজরদারি'],
 ['TA0001', 'Initial Access', 'প্রথম প্রবেশ', 'T1566 Phishing · T1190 Exploit Public-Facing App · T1078 Valid Accounts', 'মেইল ফিল্টার, প্যাচ, MFA, WAF'],
 ['TA0002', 'Execution', 'কোড চালানো', 'T1059 Command & Scripting Interpreter (PowerShell)', 'স্ক্রিপ্ট লগিং, অ্যাপ্লিকেশন অনুমতি তালিকা, EDR'],
 ['TA0003', 'Persistence', 'টিকে থাকা', 'T1053 Scheduled Task · T1136 Create Account', 'নতুন টাস্ক/অ্যাকাউন্টে অ্যালার্ট'],
 ['TA0004', 'Privilege Escalation', 'ক্ষমতা বাড়ানো', 'T1068 Exploitation for Priv Esc · T1548 Abuse Elevation Control', 'প্যাচ, সর্বনিম্ন অনুমতি, sudo অডিট'],
 ['TA0005', 'Defense Evasion', 'লুকানো', 'T1070 Indicator Removal (লগ মোছা) · T1562 Impair Defenses', 'লগ কেন্দ্রীয় সার্ভারে, EDR ট্যাম্পার সুরক্ষা'],
 ['TA0006', 'Credential Access', 'পাসওয়ার্ড চুরি', 'T1110 Brute Force · T1003 OS Credential Dumping', 'MFA, লকআউট, Credential Guard, LAPS'],
 ['TA0007', 'Discovery', 'ভেতরের খোঁজ', 'T1046 Network Service Discovery · T1087 Account Discovery', 'অভ্যন্তরীণ স্ক্যান ডিটেকশন, হানিপট'],
 ['TA0008', 'Lateral Movement', 'পাশের মেশিনে', 'T1021 Remote Services (RDP/SMB/SSH)', 'সেগমেন্টেশন, ইউনিক পাসওয়ার্ড, অ্যাডমিন টিয়ারিং'],
 ['TA0009', 'Collection', 'তথ্য জড়ো', 'T1005 Data from Local System · T1114 Email Collection', 'DLP, ফাইল অ্যাক্সেস অডিট'],
 ['TA0011', 'Command and Control', 'দূর থেকে নিয়ন্ত্রণ', 'T1071 Application Layer Protocol (HTTPS/DNS)', 'DNS/প্রক্সি লগ, অস্বাভাবিক বাইরের সংযোগ'],
 ['TA0010', 'Exfiltration', 'তথ্য পাচার', 'T1041 Exfiltration Over C2 Channel · T1048 Alternative Protocol', 'আউটবাউন্ড ফিল্টার, DLP, NetFlow'],
 ['TA0040', 'Impact', 'ক্ষতি', 'T1486 Data Encrypted for Impact (র‍্যানসমওয়্যার) · T1498 Network DoS', 'অফলাইন ব্যাকআপ, IR পরিকল্পনা']
];
document.getElementById('attack').innerHTML = TAC.map((t, i) => `<details class="acc"><summary><span><span class="tid m">${t[0]}</span> <b>${i + 1}. ${esc(t[1])}</b> — ${esc(t[2])}</span></summary><div class="in"><p><b>উদাহরণ কৌশল:</b> <span class="m">${esc(t[3])}</span></p><p><b>প্রতিরোধ ও শনাক্ত:</b> ${esc(t[4])}</p></div></details>`).join('');
}
