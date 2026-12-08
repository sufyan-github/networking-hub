{
const { esc, code, store } = UI;
const C = { kdc: '#ffd54a', tkt: '#9be023', req: '#47b9ec', atk: '#ff5a5a', siem: '#ffb74d', smb: '#ce93d8' };
const TOPO = { zones: [{ x: 0.5, z: 0, w: 15, d: 11, color: 0x1d6f99 }], nodes: [
  { id: 'DC01', type: 'server', x: -1, z: -4, sub: 'AD DS · DNS · KDC' },
  { id: 'WS01', type: 'pc', x: -5.5, z: 1, sub: 'alice (corp\\alice)' },
  { id: 'WS02', type: 'attacker', x: -5.5, z: 4.5, sub: 'আক্রান্ত ওয়ার্কস্টেশন' },
  { id: 'Core', type: 'l3', x: -1, z: 1, sub: 'corp.local' },
  { id: 'FS01', type: 'server', x: 4.5, z: -1.5, sub: 'ফাইল সার্ভার (SMB)' },
  { id: 'APP01', type: 'server', x: 4.5, z: 2.5, sub: 'অ্যাপ · svc_sql (SPN)' },
  { id: 'SIEM', type: 'mail', x: 6.5, z: -4.5, sub: 'Wazuh/SIEM' }
], links: [['WS01', 'Core'], ['WS02', 'Core'], ['DC01', 'Core'], ['FS01', 'Core'], ['APP01', 'Core'], ['SIEM', 'Core']] };
const SC = {
 kerb: { name: 'Kerberos লগইন: টিকিট কীভাবে কাজ করে', steps: [
  { title: 'AS-REQ: "আমি alice"', body: '<p>alice পাসওয়ার্ড দিল। PC পাসওয়ার্ড থেকে একটা চাবি বানায় আর বর্তমান সময় সেই চাবিতে এনক্রিপ্ট করে DC-র KDC-তে পাঠায় (pre-authentication)। পাসওয়ার্ড নিজে কখনো নেটওয়ার্কে যায় না।</p><p>DC ও PC-র ঘড়ির পার্থক্য ৫ মিনিটের বেশি হলে লগইন ব্যর্থ — এজন্যই NTP জরুরি।</p>', run: async G => { await G.fly('WS01', 'DC01', { label: 'AS-REQ {সময়}alice-কী', color: C.req }); } },
  { title: 'AS-REP: TGT পাওয়া', body: '<p>DC নিজের কাছে থাকা alice-এর চাবি দিয়ে সময় খুলে যাচাই করে। সফল হলে দেয় <b>TGT</b> (Ticket Granting Ticket) — <code>krbtgt</code> অ্যাকাউন্টের চাবিতে এনক্রিপ্ট করা, যা alice নিজেও খুলতে পারে না। ভেতরে PAC: alice কোন কোন গ্রুপে।</p><p>ইভেন্ট <b>4768</b> (DC-তে)।</p>', run: async G => { await G.fly('DC01', 'WS01', { label: 'TGT (krbtgt দিয়ে সিল)', color: C.tkt }); G.setSub('WS01', 'TGT ✓ (১০ ঘণ্টা)'); } },
  { title: 'TGS-REQ: ফাইল সার্ভারের টিকিট চাই', body: '<p>alice <code>\\\\FS01\\share</code> খুলল। PC TGT দেখিয়ে চায় "cifs/FS01" সার্ভিসের টিকিট — আবার পাসওয়ার্ড লাগে না (Single Sign-On)।</p>', run: async G => { await G.fly('WS01', 'DC01', { label: 'TGS-REQ: TGT + cifs/FS01', color: C.req }); } },
  { title: 'TGS-REP: সার্ভিস টিকিট', body: '<p>DC দেয় সার্ভিস টিকিট — <b>FS01-এর কম্পিউটার অ্যাকাউন্টের চাবিতে</b> এনক্রিপ্ট। ইভেন্ট <b>4769</b>।</p><p>গুরুত্বপূর্ণ: যদি সার্ভিসটা কোনো <i>ইউজার</i> অ্যাকাউন্টে চলে (যেমন svc_sql) আর তার পাসওয়ার্ড দুর্বল হয়, তাহলে এই টিকিট অফলাইনে ভেঙে পাসওয়ার্ড বের করা যায় — Kerberoasting এর ভিত্তি।</p>', run: async G => { await G.fly('DC01', 'WS01', { label: 'টিকিট (FS01-এর চাবিতে)', color: C.tkt }); } },
  { title: 'AP-REQ: সার্ভারে প্রবেশ', body: '<p>PC টিকিট FS01-কে দেখায়। FS01 নিজের চাবিতে খুলে PAC দেখে alice-এর গ্রুপ অনুযায়ী অনুমতি দেয় — DC-কে আর জিজ্ঞেস করতে হয় না। FS01-এ ইভেন্ট <b>4624</b> (Logon Type 3)।</p>', run: async G => { await G.fly('WS01', 'FS01', { label: 'AP-REQ: টিকিট', color: C.smb }); await G.fly('FS01', 'WS01', { label: 'শেয়ার খুলল ✓', color: C.tkt }); } }
 ] },
 ntlm: { name: 'NTLM: পুরনো পদ্ধতি ও কেন দুর্বল', steps: [
  { title: 'NEGOTIATE ও CHALLENGE', body: '<p>Kerberos না চললে (IP দিয়ে সংযোগ, ডোমেইনের বাইরের মেশিন) NTLM। ক্লায়েন্ট বলে "লগইন করব", সার্ভার একটা র‍্যান্ডম সংখ্যা (challenge) দেয়।</p>', run: async G => { await G.fly('WS01', 'FS01', { label: 'NEGOTIATE', color: C.req }); await G.fly('FS01', 'WS01', { label: 'CHALLENGE (র‍্যান্ডম)', color: C.kdc }); } },
  { title: 'AUTHENTICATE', body: '<p>ক্লায়েন্ট পাসওয়ার্ডের <b>হ্যাশ</b> দিয়ে challenge-এর উত্তর বানায়। সার্ভার উত্তরটা DC-কে পাঠিয়ে যাচাই করায় (ইভেন্ট <b>4776</b>)।</p>', run: async G => { await G.fly('WS01', 'FS01', { label: 'উত্তর (হ্যাশ দিয়ে)', color: C.req }); await G.fly('FS01', 'DC01', { label: 'যাচাই করো', color: C.req }); await G.fly('DC01', 'FS01', { label: 'ঠিক আছে', color: C.tkt }); } },
  { title: 'দুর্বলতা', body: '<ul><li><b>হ্যাশই পাসওয়ার্ড</b>: হ্যাশ চুরি হলে পাসওয়ার্ড না জেনেই লগইন (pass-the-hash)</li><li><b>Relay</b>: মাঝখানের কেউ উত্তরটা অন্য সার্ভারে চালিয়ে দিতে পারে (SMB signing না থাকলে)</li><li>NTLMv1 সহজে ভাঙে</li></ul><p>প্রতিরোধ: NTLM ধীরে ধীরে বন্ধ, SMB signing ও LDAP signing বাধ্যতামূলক, Protected Users গ্রুপ, Credential Guard।</p>', run: async G => { await G.fly('WS02', 'FS01', { label: 'চুরি করা হ্যাশ', color: C.atk }); G.mark('FS01', '⚠ pass-the-hash সম্ভব', '#c62828'); } }
 ] },
 gpo: { name: 'Group Policy: কেন্দ্র থেকে সব কম্পিউটার নিয়ন্ত্রণ', steps: [
  { title: 'বুট ও DC খোঁজা', body: '<p>কম্পিউটার চালু হলে DNS-এ SRV রেকর্ড দিয়ে DC খোঁজে (<code>_ldap._tcp.dc._msdcs.corp.local</code>) — এজন্য ক্লায়েন্টের DNS অবশ্যই DC হতে হবে, 8.8.8.8 নয়।</p>', run: async G => { await G.fly('WS01', 'DC01', { label: 'DNS SRV: DC কোথায়?', color: C.req }); } },
  { title: 'কোন পলিসি প্রযোজ্য', body: '<p>LDAP দিয়ে জানে কম্পিউটার আর ইউজার কোন OU-তে, কোন GPO যুক্ত। ক্রম: Local → Site → Domain → OU (পরেরটা আগেরটাকে ছাপিয়ে যায়)।</p>', run: async G => { await G.fly('WS01', 'DC01', { label: 'LDAP: আমার GPO?', color: C.req }); await G.fly('DC01', 'WS01', { label: 'Baseline, Firewall, USB-Block', color: C.kdc }); } },
  { title: 'SYSVOL থেকে নামানো ও প্রয়োগ', body: '<p>পলিসির ফাইল SMB দিয়ে <code>\\\\corp.local\\SYSVOL</code> থেকে নামিয়ে প্রয়োগ: পাসওয়ার্ড নীতি, ফায়ারওয়াল, অডিট সেটিং, সফটওয়্যার নিষেধ। প্রতি ৯০ মিনিটে (±৩০) আবার যাচাই।</p><p><code>gpupdate /force</code> · <code>gpresult /r</code></p>', run: async G => { await G.fly('DC01', 'WS01', { label: 'SYSVOL: policy files', color: C.smb }); G.setSub('WS01', 'পলিসি প্রয়োগ ✓'); await G.fly('DC01', 'FS01', { label: 'GPO', color: C.smb }); await G.fly('DC01', 'APP01', { label: 'GPO', color: C.smb }); } }
 ] },
 attack: { name: 'AD আক্রমণ চেনা ও থামানো (ডিফেন্ডারের চোখে)', steps: [
  { title: '১. পাসওয়ার্ড স্প্রে', body: '<p>আক্রমণকারী অনেক অ্যাকাউন্টে <i>একটাই</i> সাধারণ পাসওয়ার্ড চেষ্টা করে (প্রতি অ্যাকাউন্টে একবার — লকআউট এড়াতে)।</p><p><b>ধরুন:</b> অল্প সময়ে এক উৎস থেকে অনেক ভিন্ন ইউজারে <b>4625</b>/<b>4771</b>। <b>থামান:</b> ফাঁস হওয়া পাসওয়ার্ড নিষেধ (Entra Password Protection বা তালিকা), MFA, লম্বা পাসফ্রেজ।</p>', run: async G => { for (const u of ['bob', 'carol', 'dave']) await G.fly('WS02', 'DC01', { label: u + ' / Summer2026!', color: C.atk, dur: 0.5 }); await G.fly('DC01', 'SIEM', { label: '4771 ×৫০ ভিন্ন ইউজার', color: C.siem }); } },
  { title: '২. Kerberoasting', body: '<p>যেকোনো ডোমেইন ইউজার SPN-যুক্ত সার্ভিসের টিকিট চাইতে পারে, তারপর অফলাইনে সার্ভিস অ্যাকাউন্টের পাসওয়ার্ড ভাঙার চেষ্টা।</p><p><b>ধরুন:</b> <b>4769</b>-এ এনক্রিপশন টাইপ <code>0x17</code> (RC4), এক ইউজারের অনেক সার্ভিস টিকিট। <b>থামান:</b> gMSA (২৪০ অক্ষরের স্বয়ংক্রিয় পাসওয়ার্ড), সার্ভিস অ্যাকাউন্টে AES-only, ২৫+ অক্ষরের পাসওয়ার্ড, হানি-SPN অ্যাকাউন্ট।</p>', run: async G => { await G.fly('WS02', 'DC01', { label: 'TGS-REQ: MSSQLSvc/APP01', color: C.atk }); await G.fly('DC01', 'SIEM', { label: '4769 RC4 (0x17)', color: C.siem }); G.mark('APP01', 'gMSA হলে ভাঙা অসম্ভব', '#2e7d32'); } },
  { title: '৩. ল্যাটারাল মুভমেন্ট', body: '<p>একটা মেশিনের লোকাল অ্যাডমিন পাসওয়ার্ড সব মেশিনে একই হলে এক জায়গার হ্যাশ দিয়ে সবখানে।</p><p><b>ধরুন:</b> ওয়ার্কস্টেশন থেকে ওয়ার্কস্টেশনে <b>4624</b> Logon Type 3 (NTLM), অস্বাভাবিক সময়। <b>থামান:</b> <b>Windows LAPS</b> (প্রতিটার আলাদা, ঘোরানো পাসওয়ার্ড), ওয়ার্কস্টেশন থেকে ওয়ার্কস্টেশনে SMB/RDP বন্ধ (হোস্ট ফায়ারওয়াল GPO), অ্যাডমিন টিয়ারিং।</p>', run: async G => { await G.fly('WS02', 'WS01', { label: 'SMB · একই লোকাল অ্যাডমিন', color: C.atk, path: ['WS02', 'Core', 'WS01'] }); await G.fly('WS01', 'SIEM', { label: '4624 Type 3 WS→WS', color: C.siem, path: ['WS01', 'Core', 'SIEM'] }); } },
  { title: '৪. DCSync', body: '<p>ডোমেইন অ্যাডমিন বা রেপ্লিকেশন অনুমতি পেলে আক্রমণকারী DC-র মতো আচরণ করে সব পাসওয়ার্ড হ্যাশ চেয়ে নেয় — krbtgt সহ (তাহলে নকল TGT বানানো যায়)।</p><p><b>ধরুন:</b> DC নয় এমন মেশিন থেকে রেপ্লিকেশন অনুরোধ — <b>4662</b> (DS-Replication-Get-Changes GUID সহ), নেটওয়ার্কে DRSUAPI। <b>থামান:</b> ডোমেইন অ্যাডমিন সংখ্যা ন্যূনতম, শুধু বিশেষ অ্যাডমিন ওয়ার্কস্টেশন থেকে, রেপ্লিকেশন অনুমতির অডিট।</p>', run: async G => { await G.fly('WS02', 'DC01', { label: 'DRSUAPI GetNCChanges', color: C.atk }); await G.fly('DC01', 'SIEM', { label: '4662 · DC নয় এমন উৎস!', color: C.siem }); G.setSub('SIEM', '🚨 Critical: DCSync সন্দেহ'); } },
  { title: '৫. প্রতিক্রিয়া', body: '<p>WS02 নেটওয়ার্ক থেকে আলাদা (EDR isolate বা সুইচপোর্ট shutdown), সংশ্লিষ্ট অ্যাকাউন্ট নিষ্ক্রিয়, পাসওয়ার্ড রিসেট; DCSync হলে <b>krbtgt দুইবার রিসেট</b> (মাঝে রেপ্লিকেশনের সময় দিয়ে)। প্রমাণ সংরক্ষণ করে তারপর পরিষ্কার।</p>', run: async G => { G.mark('WS02', '⛔ আলাদা করা হলো', '#2e7d32'); await G.fly('SIEM', 'DC01', { label: 'IR: অ্যাকাউন্ট নিষ্ক্রিয়', color: C.tkt, path: ['SIEM', 'Core', 'DC01'] }); } }
 ] }
};
const E = Net3D(document.getElementById('stage'), { theta: 0.3, phi: 0.82 });
E.load(TOPO);
const pick = document.getElementById('scPick');
pick.innerHTML = Object.entries(SC).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
let st = null;
function loadSc(k) { if (!st) { st = Stepper(document.getElementById('stepper'), E, SC[k].steps); st.go(0); } else st.setSteps(SC[k].steps); }
pick.addEventListener('change', () => loadSc(pick.value));
document.getElementById('bReset').addEventListener('click', () => E.reset());
loadSc('kerb');

/* ---------------- event ID lookup ---------------- */
const EV = [
 ['4624', 'সফল লগইন', 'Logon Type দেখুন: 2 কনসোল, 3 নেটওয়ার্ক (SMB), 4 ব্যাচ, 5 সার্ভিস, 7 আনলক, 10 RDP, 11 ক্যাশড। অস্বাভাবিক Type/সময়/উৎস সন্দেহজনক।', 'নিরাপত্তা'],
 ['4625', 'ব্যর্থ লগইন', 'Status/SubStatus বলে কেন: 0xC000006A ভুল পাসওয়ার্ড, 0xC0000064 ইউজার নেই, 0xC0000234 লকড। অনেক = ব্রুট-ফোর্স/স্প্রে।', 'নিরাপত্তা'],
 ['4634 / 4647', 'লগঅফ', 'সেশনের সময়কাল বের করতে 4624-এর Logon ID-র সাথে মেলান।', 'নিরাপত্তা'],
 ['4648', 'স্পষ্ট ক্রেডেনশিয়াল দিয়ে লগইন', 'runas বা অন্যের পাসওয়ার্ড দিয়ে কিছু চালানো — ল্যাটারাল মুভমেন্টে দেখা যায়।', 'নিরাপত্তা'],
 ['4672', 'বিশেষ অধিকারসহ লগইন', 'অ্যাডমিন-সমতুল্য অ্যাকাউন্ট লগইন করল — কারা, কোথায়, নজর রাখুন।', 'নিরাপত্তা'],
 ['4688', 'নতুন প্রসেস', 'কমান্ড লাইন অডিটিং চালু করলে পুরো কমান্ড দেখা যায় (GPO)। Sysmon 1 আরও সমৃদ্ধ।', 'নিরাপত্তা'],
 ['4697 / 7045', 'সার্ভিস ইনস্টল', 'আক্রমণকারী প্রায়ই সার্ভিস বানিয়ে টিকে থাকে বা দূর থেকে কোড চালায়।', 'নিরাপত্তা / System'],
 ['4698', 'শিডিউলড টাস্ক তৈরি', 'টিকে থাকার (persistence) সাধারণ পথ।', 'নিরাপত্তা'],
 ['4720', 'নতুন ইউজার তৈরি', 'অপ্রত্যাশিত অ্যাকাউন্ট = পেছনের দরজা হতে পারে।', 'নিরাপত্তা'],
 ['4724', 'পাসওয়ার্ড রিসেটের চেষ্টা', 'অ্যাডমিন অন্যের পাসওয়ার্ড বদলালো।', 'নিরাপত্তা'],
 ['4728 / 4732 / 4756', 'গ্রুপে সদস্য যোগ', 'Domain Admins, Administrators-এ যোগ হলে সঙ্গে সঙ্গে অ্যালার্ট।', 'নিরাপত্তা'],
 ['4740', 'অ্যাকাউন্ট লকড', 'কোথা থেকে লক হলো (Caller Computer) — পুরনো পাসওয়ার্ড সেভ থাকা ডিভাইস, বা আক্রমণ।', 'নিরাপত্তা (DC)'],
 ['4768', 'Kerberos TGT অনুরোধ', 'Result Code 0x18 = ভুল পাসওয়ার্ড (pre-auth fail)। AS-REP roasting দেখতে Pre-Auth Type 0।', 'নিরাপত্তা (DC)'],
 ['4769', 'Kerberos সার্ভিস টিকিট', 'Ticket Encryption Type 0x17 (RC4) আর অনেক SPN = Kerberoasting সন্দেহ।', 'নিরাপত্তা (DC)'],
 ['4771', 'Kerberos pre-auth ব্যর্থ', 'পাসওয়ার্ড স্প্রের Kerberos রূপ।', 'নিরাপত্তা (DC)'],
 ['4776', 'NTLM যাচাই', 'কোথায় এখনো NTLM চলছে খুঁজে বন্ধ করার পরিকল্পনা।', 'নিরাপত্তা (DC)'],
 ['4662', 'ডিরেক্টরি অবজেক্টে অপারেশন', 'রেপ্লিকেশন GUID সহ DC নয় এমন অ্যাকাউন্ট = DCSync সন্দেহ।', 'নিরাপত্তা (DC)'],
 ['4719 / 1102', 'অডিট নীতি বদল / লগ মোছা', 'চিহ্ন মোছার চেষ্টা — সবসময় উচ্চ গুরুত্ব। লগ কেন্দ্রীয় সার্ভারে থাকলে মোছা লাভ নেই।', 'নিরাপত্তা'],
 ['5140 / 5145', 'শেয়ার অ্যাক্সেস', 'কে কোন ফাইল শেয়ার খুলল — র‍্যানসমওয়্যার ছড়ানো দেখতে।', 'নিরাপত্তা'],
 ['Sysmon 1', 'প্রসেস তৈরি (হ্যাশ, প্যারেন্ট সহ)', 'Word থেকে PowerShell চালু = ম্যাক্রো ম্যালওয়্যার সন্দেহ।', 'Sysmon'],
 ['Sysmon 3', 'নেটওয়ার্ক সংযোগ', 'কোন প্রসেস কোন IP/পোর্টে গেল।', 'Sysmon'],
 ['Sysmon 11', 'ফাইল তৈরি', 'স্টার্টআপ ফোল্ডারে, টেম্পে এক্সিকিউটেবল।', 'Sysmon'],
 ['Sysmon 22', 'DNS প্রশ্ন', 'কোন প্রসেস কোন ডোমেইন খুঁজল — C2 ধরার সোনার খনি।', 'Sysmon']
];
const evIn = document.getElementById('evIn');
function evRender() {
  const q = evIn.value.trim().toLowerCase();
  const rows = EV.filter(e => !q || e.join(' ').toLowerCase().includes(q));
  document.getElementById('evBody').innerHTML = rows.map(e => `<tr><td class="m"><b>${esc(e[0])}</b></td><td>${esc(e[1])}</td><td>${esc(e[2])}</td><td>${esc(e[3])}</td></tr>`).join('') || '<tr><td colspan="4">মেলেনি</td></tr>';
}
evIn.addEventListener('input', evRender); evRender();

/* ---------------- triage drill ---------------- */
const TR = [
 ['08:02:11 DC01 4624 Type 2 user=alice src=WS01', 'n', 'সকালে নিজের ডেস্কে কনসোল লগইন — স্বাভাবিক।'],
 ['02:14:09 DC01 4771 ×63 users from 10.10.10.77 within 3m', 's', 'রাত ২টায় এক IP থেকে ৬৩টা ভিন্ন ইউজারে Kerberos ব্যর্থতা — পাসওয়ার্ড স্প্রে।'],
 ['10:30:45 WS01 Sysmon1 WINWORD.EXE → powershell.exe -enc JABzAD0A…', 's', 'Word থেকে এনকোড করা PowerShell — ম্যাক্রো ম্যালওয়্যারের ক্লাসিক লক্ষণ।'],
 ['11:00:02 FS01 4624 Type 3 user=alice src=WS01', 'n', 'alice নিজের PC থেকে ফাইল শেয়ার খুলল — স্বাভাবিক।'],
 ['14:22:37 DC01 4728 member=helpdesk01 added to "Domain Admins" by=helpdesk01', 's', 'কেউ নিজেকেই Domain Admins-এ যোগ করল — অত্যন্ত সন্দেহজনক, সঙ্গে সঙ্গে তদন্ত।'],
 ['09:15:00 WS05 4740 user=bob locked out caller=BOB-PHONE', 'n', 'পাসওয়ার্ড বদলের পর পুরনোটা ফোনে সেভ — সাধারণত নিরীহ, তবে নিশ্চিত হয়ে নিন।'],
 ['23:47:12 DC01 4769 user=intern3 svc=MSSQLSvc/APP01 enc=0x17 (+14 SPNs)', 's', 'এক ইউজার অনেক সার্ভিস টিকিট RC4-এ — Kerberoasting সন্দেহ।'],
 ['03:05:59 WS02 1102 Security log cleared by=WS02\\Administrator', 's', 'নিরাপত্তা লগ মোছা — চিহ্ন লুকানোর চেষ্টা।']
];
let ans = store.get('triage', {});
function trRender() {
  document.getElementById('trList').innerHTML = TR.map((t, i) => { const a = ans[i]; const right = a && a === t[1]; return `<li><code>${esc(t[0])}</code><div class="tb"><button type="button" data-i="${i}" data-v="n" aria-pressed="${a === 'n'}">স্বাভাবিক</button><button type="button" data-i="${i}" data-v="s" aria-pressed="${a === 's'}">সন্দেহজনক</button></div>${a ? `<p class="${right ? 'r' : 'w'}">${right ? '✓ ঠিক' : '✕ আবার ভাবুন'} — ${esc(t[2])}</p>` : ''}</li>`; }).join('');
  const done = Object.keys(ans).length, ok = TR.filter((t, i) => ans[i] === t[1]).length;
  document.getElementById('trScore').textContent = `${UI.bn(ok)}/${UI.bn(TR.length)} ঠিক · ${UI.bn(done)}টা উত্তর দিয়েছেন`;
}
document.getElementById('trList').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; ans[b.dataset.i] = b.dataset.v; store.set('triage', ans); trRender(); });
document.getElementById('trReset').addEventListener('click', () => { ans = {}; store.set('triage', ans); trRender(); });
trRender();
}
