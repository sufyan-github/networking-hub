{
const { esc, store, bn } = UI;
const C = { plain: '#ff8a65', enc: '#9be023', dns: '#47b9ec', vpn: '#ce93d8', tor: '#b39ddb', trk: '#ff5a5a', e2e: '#ffd54a' };
const TOPO = { zones: [{ x: -2.5, z: 0, w: 17, d: 11, color: 0x1d6f99 }], nodes: [
  { id: 'আপনি', type: 'laptop', x: -10, z: 0, sub: 'ব্রাউজার' },
  { id: 'Wi-Fi', type: 'ap', x: -7.5, z: 0, sub: 'ক্যাফের রাউটার' },
  { id: 'ISP', type: 'router', x: -5, z: 0, sub: 'ইন্টারনেট প্রদানকারী' },
  { id: 'ইন্টারনেট', type: 'cloud', x: 0, z: 0, sub: '' },
  { id: 'DNS', type: 'dns', x: 0, z: -4.5, sub: 'রিজলভার' },
  { id: 'VPN', type: 'server', x: -2.5, z: -2.6, sub: 'VPN সার্ভার' },
  { id: 'গার্ড', type: 'router', x: -3.5, z: 3.6, sub: 'Tor নোড ১' },
  { id: 'মিডল', type: 'router', x: -0.5, z: 4.6, sub: 'Tor নোড ২' },
  { id: 'এক্সিট', type: 'router', x: 2.5, z: 3.6, sub: 'Tor নোড ৩' },
  { id: 'সাইট', type: 'server', x: 5, z: 0, sub: 'shop.example' },
  { id: 'ট্র্যাকার', type: 'server', x: 5, z: -4.2, sub: 'বিজ্ঞাপন নেটওয়ার্ক' },
  { id: 'মেসেঞ্জার', type: 'mail', x: 5, z: 4.4, sub: 'মেসেজিং সার্ভার' }
], links: [['আপনি', 'Wi-Fi'], ['Wi-Fi', 'ISP'], ['ISP', 'ইন্টারনেট'], ['ইন্টারনেট', 'DNS'], ['ISP', 'VPN', '', 2], ['VPN', 'ইন্টারনেট', '', 2], ['ISP', 'গার্ড', '', 2], ['গার্ড', 'মিডল', '', 2], ['মিডল', 'এক্সিট', '', 2], ['এক্সিট', 'ইন্টারনেট', '', 2], ['ইন্টারনেট', 'সাইট'], ['ইন্টারনেট', 'ট্র্যাকার'], ['ইন্টারনেট', 'মেসেঞ্জার']] };
const P = { base: ['আপনি', 'Wi-Fi', 'ISP', 'ইন্টারনেট'], vpn: ['আপনি', 'Wi-Fi', 'ISP', 'VPN'], tor: ['আপনি', 'Wi-Fi', 'ISP', 'গার্ড', 'মিডল', 'এক্সিট'] };
const see = (G, id, t, bad) => G.mark(id, t, bad ? '#c62828' : '#2e7d32');
/* matrix columns: IP, domain, content, identity. y = দেখে, p = আংশিক, n = দেখে না, - = প্রযোজ্য নয় */
const SC = {
 http: { name: '১. সাধারণ HTTP (এনক্রিপশন নেই)', m: { 'Wi-Fi মালিক': 'yyyp', 'ISP': 'yyyp', 'DNS রিজলভার': 'yynn', 'VPN / Tor নোড': '----', 'ওয়েবসাইট': 'yyyy', 'ট্র্যাকার': 'yypp' }, steps: [
  { title: 'DNS প্রশ্ন খোলা চিঠিতে', body: '<p>ব্রাউজার জিজ্ঞেস করে "shop.example-এর IP কী?" — সাধারণ DNS (UDP 53) এনক্রিপ্ট হয় না। পথের সবাই, আর রিজলভার (সাধারণত ISP-এর), জানে আপনি কোন সাইটে যাচ্ছেন।</p>', run: async G => { await G.fly('আপনি', 'DNS', { label: 'shop.example?', color: C.plain }); see(G, 'Wi-Fi', 'দেখে: shop.example', 1); see(G, 'DNS', 'জানে: আপনার IP → shop.example', 1); } },
  { title: 'পাতা ও পাসওয়ার্ড খোলা অবস্থায়', body: '<p>HTTP মানে সব লেখা সাধারণ টেক্সটে। ক্যাফের Wi-Fi-তে যে কেউ (বা নকল হটস্পট) Wireshark দিয়ে পাতা, ফর্ম, এমনকি পাসওয়ার্ড পড়তে ও বদলাতে পারে।</p><p>শিক্ষা: আজকাল প্রায় সব সাইট HTTPS — ব্রাউজারে "Not secure" দেখলে লগইন বা কার্ডের তথ্য নয়।</p>', run: async G => { await G.fly('আপনি', 'সাইট', { label: 'POST user=rafi&pass=123', color: C.plain, path: [...P.base, 'সাইট'] }); see(G, 'Wi-Fi', 'পড়তে পারে: পাসওয়ার্ড!', 1); see(G, 'ISP', 'পড়তে পারে: পুরো পাতা', 1); } },
  { title: 'ট্র্যাকার সবখানে', body: '<p>পাতার ভেতরে বিজ্ঞাপন বা অ্যানালিটিক্স স্ক্রিপ্ট আলাদা সার্ভারে যোগাযোগ করে — কুকি আর ব্রাউজার ফিঙ্গারপ্রিন্ট দিয়ে বিভিন্ন সাইটে আপনাকে একই মানুষ হিসেবে চেনে।</p>', run: async G => { await G.fly('আপনি', 'ট্র্যাকার', { label: 'cookie id=8f3a + পাতা', color: C.trk, path: [...P.base, 'ট্র্যাকার'] }); see(G, 'ট্র্যাকার', 'প্রোফাইল: আগ্রহ, সাইট, ডিভাইস', 1); } }
 ] },
 https: { name: '২. HTTPS (আজকের সাধারণ অবস্থা)', m: { 'Wi-Fi মালিক': 'yynn', 'ISP': 'yynn', 'DNS রিজলভার': 'yynn', 'VPN / Tor নোড': '----', 'ওয়েবসাইট': 'yyyy', 'ট্র্যাকার': 'yypp' }, steps: [
  { title: 'DNS এখনো খোলা', body: '<p>HTTPS শুধু ওয়েব সংযোগ এনক্রিপ্ট করে; DNS আলাদা — ডিফল্টে এখনো খোলা।</p>', run: async G => { await G.fly('আপনি', 'DNS', { label: 'shop.example?', color: C.plain }); see(G, 'DNS', 'জানে: shop.example', 1); } },
  { title: 'TLS: বিষয়বস্তু লুকানো, নাম দৃশ্যমান', body: '<p>TLS হ্যান্ডশেকের শুরুতে ব্রাউজার <b>SNI</b> ফিল্ডে সাইটের নাম সাধারণ টেক্সটে বলে (একই সার্ভারে অনেক সাইট থাকে বলে)। এরপর সবকিছু এনক্রিপ্টেড — কোন পাতা (/cart/৪৫), ফর্ম, পাসওয়ার্ড কেউ দেখে না।</p><p>নতুন TLS ফিচার <b>ECH</b> (Encrypted Client Hello) SNI-ও লুকায়, তবে সব সাইট ও ব্রাউজারে এখনো চালু নয়।</p>', run: async G => { await G.fly('আপনি', 'সাইট', { label: 'TLS: SNI=shop.example 🔒', color: C.enc, path: [...P.base, 'সাইট'] }); see(G, 'Wi-Fi', 'দেখে: shop.example (SNI), সময়, পরিমাণ', 1); see(G, 'ISP', 'দেখে: সাইটের নাম ও IP, পাতা নয়'); } },
  { title: 'সাইট নিজে সব জানে', body: '<p>এনক্রিপশন পথের মানুষদের থেকে রক্ষা করে — যার সাথে কথা বলছেন তার থেকে নয়। লগইন করলে সাইট জানে আপনি কে, কী কিনলেন। ট্র্যাকার একইভাবে কাজ করে।</p>', run: async G => { see(G, 'সাইট', 'জানে: আপনি কে, কী দেখলেন', 1); await G.fly('আপনি', 'ট্র্যাকার', { label: 'cookie id=8f3a 🔒', color: C.trk, path: [...P.base, 'ট্র্যাকার'] }); } }
 ] },
 doh: { name: '৩. HTTPS + এনক্রিপ্টেড DNS (DoH/DoT)', m: { 'Wi-Fi মালিক': 'ypnn', 'ISP': 'ypnn', 'DNS রিজলভার': 'yynn', 'VPN / Tor নোড': '----', 'ওয়েবসাইট': 'yyyy', 'ট্র্যাকার': 'yypp' }, steps: [
  { title: 'DNS এনক্রিপ্টেড', body: '<p>DNS over HTTPS (পোর্ট 443) বা DNS over TLS (পোর্ট 853) — প্রশ্নটা এখন তালাবদ্ধ। Wi-Fi ও ISP আর DNS পড়তে পারে না। কিন্তু যে রিজলভার বেছে নিলেন (Cloudflare 1.1.1.1, Quad9, Google) সে সব জানে — বিশ্বাস সরল, মুছে যায়নি।</p>', run: async G => { await G.fly('আপনি', 'DNS', { label: 'DoH 🔒', color: C.dns }); see(G, 'Wi-Fi', 'DNS পড়তে পারে না'); see(G, 'DNS', 'জানে: সব ডোমেইন (আপনার বাছাই করা)', 1); } },
  { title: 'কিন্তু SNI ও IP এখনো', body: '<p>ECH না থাকলে TLS-এর SNI এখনো সাইটের নাম বলে দেয়, আর গন্তব্য IP তো দেখা যায়ই। তাই DoH একা "অদৃশ্য" করে না — DNS-ভিত্তিক নজরদারি ও কারসাজি (DNS spoofing) থেকে রক্ষা করে।</p>', run: async G => { await G.fly('আপনি', 'সাইট', { label: 'TLS: SNI=shop.example', color: C.enc, path: [...P.base, 'সাইট'] }); see(G, 'ISP', 'দেখে: SNI ও IP', 1); } }
 ] },
 vpn: { name: '৪. VPN', m: { 'Wi-Fi মালিক': 'ynnn', 'ISP': 'ynnn', 'DNS রিজলভার': 'nynn', 'VPN / Tor নোড': 'yynp', 'ওয়েবসাইট': 'nyyy', 'ট্র্যাকার': 'nypp' }, steps: [
  { title: 'একটা এনক্রিপ্টেড সুড়ঙ্গ', body: '<p>সব ট্রাফিক (DNS সহ, যদি ঠিকমতো কনফিগার করা) VPN সার্ভার পর্যন্ত এনক্রিপ্টেড। Wi-Fi ও ISP শুধু দেখে "এই ডিভাইস একটা VPN সার্ভারের সাথে কথা বলছে" — কতটা ডাটা, কখন।</p>', run: async G => { await G.fly('আপনি', 'VPN', { label: 'WireGuard 🔒 (সব কিছু)', color: C.vpn, path: P.vpn }); see(G, 'ISP', 'দেখে: শুধু VPN সার্ভারের IP'); see(G, 'Wi-Fi', 'দেখে: শুধু VPN'); } },
  { title: 'VPN প্রদানকারী এখন ISP-এর জায়গায়', body: '<p>সুড়ঙ্গ VPN সার্ভারে শেষ হয়। সেখান থেকে সাধারণ ইন্টারনেট — তাই ISP আগে যা দেখত, এখন VPN প্রদানকারী তা দেখে। বিশ্বাস সরল: লগ-নীতি, স্বাধীন অডিট, কোন দেশের আইনে চলে — দেখে বাছাই করুন। বিনামূল্যের VPN প্রায়ই আপনার ডাটা বিক্রি করেই চলে।</p>', run: async G => { await G.fly('VPN', 'DNS', { label: 'shop.example?', color: C.dns, path: ['VPN', 'ইন্টারনেট', 'DNS'] }); await G.fly('VPN', 'সাইট', { label: 'TLS 🔒', color: C.enc, path: ['VPN', 'ইন্টারনেট', 'সাইট'] }); see(G, 'VPN', 'দেখে: আপনার IP ও সব সাইটের নাম', 1); } },
  { title: 'VPN যা করে না', body: '<p>সাইট দেখে VPN-এর IP, আপনার নয় — কিন্তু লগইন করলে সাইট ঠিকই জানে আপনি কে। ট্র্যাকার কুকি ও ফিঙ্গারপ্রিন্ট দিয়ে এখনো চেনে। ম্যালওয়্যার বা ফিশিং থেকেও রক্ষা করে না।</p><p>ভালো ব্যবহার: পাবলিক Wi-Fi, ISP থেকে লুকানো, অফিস/হোম নেটওয়ার্কে নিরাপদ প্রবেশ (নিজের WireGuard — নিচের ল্যাব)।</p>', run: async G => { await G.fly('VPN', 'ট্র্যাকার', { label: 'cookie id=8f3a (একই!)', color: C.trk, path: ['VPN', 'ইন্টারনেট', 'ট্র্যাকার'] }); see(G, 'ট্র্যাকার', 'এখনো চেনে: কুকি/ফিঙ্গারপ্রিন্ট', 1); } }
 ] },
 tor: { name: '৫. Tor Browser', m: { 'Wi-Fi মালিক': 'ynnn', 'ISP': 'ynnn', 'DNS রিজলভার': 'nynn', 'VPN / Tor নোড': 'ppnn', 'ওয়েবসাইট': 'nyyp', 'ট্র্যাকার': 'nynn' }, steps: [
  { title: 'তিন স্তরের খাম', body: '<p>Tor Browser বার্তাটা তিনবার এনক্রিপ্ট করে (পেঁয়াজের খোসার মতো), প্রতিটা নোড একটা খোসা খোলে। <b>গার্ড</b> জানে আপনার IP কিন্তু গন্তব্য না; <b>মিডল</b> কিছুই জানে না; <b>এক্সিট</b> গন্তব্য জানে কিন্তু আপনাকে না।</p>', run: async G => { await G.fly('আপনি', 'এক্সিট', { label: '🧅🧅🧅', color: C.tor, path: P.tor }); see(G, 'গার্ড', 'জানে: আপনার IP, গন্তব্য না'); see(G, 'এক্সিট', 'জানে: গন্তব্য, আপনাকে না'); } },
  { title: 'এক্সিট থেকে সাইট', body: '<p>সাইট দেখে এক্সিট নোডের IP। DNS-ও এক্সিট করে। HTTPS না হলে এক্সিট নোড বিষয়বস্তু পড়তে পারে — তাই Tor-এও HTTPS জরুরি।</p><p>ISP দেখে আপনি Tor ব্যবহার করছেন (লুকাতে "bridge")।</p>', run: async G => { await G.fly('এক্সিট', 'সাইট', { label: 'TLS 🔒', color: C.enc, path: ['এক্সিট', 'ইন্টারনেট', 'সাইট'] }); see(G, 'ISP', 'দেখে: Tor ব্যবহার, কোথায় যাচ্ছেন না'); } },
  { title: 'সবচেয়ে বড় ফাঁস: আপনি নিজে', body: '<p>Tor-এ নিজের আসল অ্যাকাউন্টে লগইন করলে, নাম দিলে, ব্রাউজারে প্লাগইন যোগ করলে বা ডাউনলোড করা ফাইল বাইরে খুললে নাম-না-জানা অবস্থা শেষ। ধীরও — দৈনন্দিন কাজের জন্য নয়।</p>', run: async G => { see(G, 'সাইট', 'লগইন করলে: জানে আপনি কে', 1); } }
 ] },
 e2e: { name: '৬. এন্ড-টু-এন্ড এনক্রিপ্টেড মেসেজ', m: { 'Wi-Fi মালিক': 'yynn', 'ISP': 'yynn', 'DNS রিজলভার': 'yynn', 'VPN / Tor নোড': '----', 'ওয়েবসাইট': 'y-ny', 'ট্র্যাকার': '----' }, steps: [
  { title: 'চাবি শুধু দুই ফোনে', body: '<p>Signal বা WhatsApp-এ মেসেজ আপনার ফোনেই এনক্রিপ্ট হয়, খোলে শুধু প্রাপকের ফোনে। সার্ভার শুধু পৌঁছে দেয় — পড়তে পারে না।</p><p>এখানে "ওয়েবসাইট" সারিটা মেসেজিং সার্ভার।</p>', run: async G => { await G.fly('আপনি', 'মেসেঞ্জার', { label: '🔒 x9$kQ…', color: C.e2e, path: [...P.base, 'মেসেঞ্জার'] }); see(G, 'মেসেঞ্জার', 'পড়তে পারে না'); } },
  { title: 'মেটাডাটা: কে, কাকে, কখন', body: '<p>বিষয়বস্তু গোপন, কিন্তু সার্ভার জানতে পারে কোন নম্বর কোন নম্বরে কখন মেসেজ দিল, কোন IP থেকে। এটাও অনেক কিছু বলে দেয়। Signal ইচ্ছা করে খুব কম মেটাডাটা রাখে; অনেক অ্যাপ বেশি রাখে।</p><p>দুর্বল জায়গা: ক্লাউড ব্যাকআপ (চালু করলে এনক্রিপশন নিশ্চিত করুন), আনলক করা ফোন, স্ক্রিনশট, আর "ভেরিফাই সেফটি নম্বর" না করা।</p>', run: async G => { see(G, 'মেসেঞ্জার', 'জানে: কে-কাকে-কখন (মেটাডাটা)', 1); } }
 ] }
};
const E = Net3D(document.getElementById('stage'), { theta: 0.25, phi: 0.85 });
E.load(TOPO);
const pick = document.getElementById('scPick');
pick.innerHTML = Object.entries(SC).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
const LBL = { y: ['দেখে', 'y'], p: ['আংশিক', 'p'], n: ['না', 'n'], '-': ['—', 'x'] };
function matrix(k) {
  const m = SC[k].m; document.getElementById('mxName').textContent = SC[k].name;
  document.getElementById('mxBody').innerHTML = Object.entries(m).map(([who, v]) => `<tr><td><b>${esc(who)}</b></td>${[...v].map(c => `<td class="mx"><span class="${LBL[c][1]}">${LBL[c][0]}</span></td>`).join('')}</tr>`).join('');
}
let st = null;
function loadSc(k) { E.clear && E.clear(); if (!st) { st = Stepper(document.getElementById('stepper'), E, SC[k].steps); st.go(0); } else st.setSteps(SC[k].steps); matrix(k); }
pick.addEventListener('change', () => loadSc(pick.value));
document.getElementById('bReset').addEventListener('click', () => E.reset());
loadSc('http');

/* ---------------- threat model ---------------- */
const ADV = [['crim', 'সাধারণ হ্যাকার ও প্রতারক (ফিশিং, OTP চাওয়া, পাসওয়ার্ড চুরি)'], ['track', 'বিজ্ঞাপন কোম্পানি ও ডাটা ব্রোকার'], ['wifi', 'পাবলিক Wi-Fi বা একই নেটওয়ার্কের কেউ'], ['near', 'যার আপনার ফোন/ল্যাপটপে হাত দেওয়ার সুযোগ আছে'], ['theft', 'ডিভাইস হারানো বা চুরি'], ['target', 'আপনাকে আলাদা করে লক্ষ্য করা দক্ষ আক্রমণকারী (সাংবাদিক, অ্যাক্টিভিস্ট, প্রতিষ্ঠানের উচ্চপদস্থ, সিকিউরিটি পেশাজীবী)']];
const AST = [['acc', 'ইমেইল ও সোশ্যাল অ্যাকাউন্ট'], ['money', 'টাকা: ব্যাংক, bKash/Nagad, কার্ড'], ['msg', 'ব্যক্তিগত মেসেজ ও ছবি'], ['loc', 'অবস্থান ও দৈনন্দিন চলাফেরা'], ['work', 'অফিস বা ক্লায়েন্টের ডাটা']];
const REC = [
 [['crim', 'acc', 'money'], 1, 'পাসওয়ার্ড ম্যানেজার + প্রতিটা সাইটে আলাদা পাসওয়ার্ড', 'Bitwarden বা KeePassXC। একটা লম্বা মাস্টার পাসফ্রেজ মনে রাখুন, বাকি সব ম্যানেজার বানাবে।'],
 [['crim', 'acc', 'money', 'target'], 1, 'MFA — সম্ভব হলে পাসকি বা হার্ডওয়্যার কী', 'SMS OTP-ও কিছু না থাকার চেয়ে ভালো, কিন্তু SIM-সোয়াপে ভাঙে। Authenticator অ্যাপ ভালো, পাসকি/FIDO2 কী সবচেয়ে ভালো — ফিশিংয়েও কাজ করে না।'],
 [['crim', 'money'], 1, 'OTP, PIN, পাসওয়ার্ড কাউকে নয়', 'ব্যাংক বা bKash কখনো ফোনে PIN/OTP চায় না। "ভুল করে টাকা পাঠিয়েছি", "অ্যাকাউন্ট বন্ধ হবে" — চাপ দেওয়াই প্রতারণার লক্ষণ। নিজে অফিসিয়াল নম্বরে ফোন করে যাচাই।'],
 [['crim', 'theft', 'near', 'target'], 1, 'সব আপডেট স্বয়ংক্রিয়', 'ফোন, OS, ব্রাউজার, রাউটারের ফার্মওয়্যার। পুরনো ফোন যেটা আর আপডেট পায় না, সেখানে ব্যাংকিং নয়।'],
 [['theft', 'near', 'msg', 'work'], 1, 'ডিভাইস এনক্রিপশন ও শক্ত লক', 'BitLocker (Windows), FileVault (Mac), LUKS (Linux); আধুনিক Android/iPhone লক থাকলেই এনক্রিপ্টেড। ৬+ অঙ্কের PIN বা পাসফ্রেজ, শুধু প্যাটার্ন নয়।'],
 [['theft', 'acc'], 2, 'হারানো ডিভাইস খোঁজা ও মুছে ফেলা চালু', 'Google Find My Device / Apple Find My। রিকভারি কোড প্রিন্ট করে নিরাপদ জায়গায়।'],
 [['near', 'msg', 'loc'], 1, 'অ্যাকাউন্টে কোন কোন ডিভাইস লগইন আছে দেখুন', 'Google, Facebook, WhatsApp (Linked devices)-এ অচেনা সেশন বের করে দিন। লোকেশন শেয়ারিং ও অ্যাপের অনুমতি পর্যালোচনা।'],
 [['near', 'target'], 2, 'নোটিফিকেশনে মেসেজের লেখা লুকান', 'লক স্ক্রিনে বার্তার বিষয়বস্তু না দেখানো; গুরুত্বপূর্ণ অ্যাপে আলাদা লক।'],
 [['wifi'], 1, 'HTTPS-only মোড ও এনক্রিপ্টেড DNS', 'ব্রাউজারে HTTPS-Only চালু, DoH চালু (নিচের ল্যাব)। অচেনা হটস্পটে অ্যাকাউন্ট খোলা এড়ান বা VPN।'],
 [['wifi', 'target'], 2, 'বিশ্বাসযোগ্য VPN বা নিজের WireGuard', 'পাবলিক নেটওয়ার্কে ব্যবহার করুন; মনে রাখুন VPN প্রদানকারী এখন ISP-এর জায়গায়।'],
 [['track', 'loc'], 1, 'ট্র্যাকার ব্লক ও অনুমতি কমানো', 'uBlock Origin বা ব্রাউজারের ট্র্যাকিং সুরক্ষা; ফোনে বিজ্ঞাপন আইডি মুছুন/বন্ধ; অ্যাপকে "শুধু ব্যবহারের সময়" লোকেশন।'],
 [['track', 'loc', 'target'], 2, 'ছবি পোস্টের আগে মেটাডাটা মুছুন', 'ছবির EXIF-এ GPS থাকতে পারে। বাড়ির নম্বর, গাড়ির প্লেট, অফিসের ব্যাজ ছবিতে আছে কিনা দেখুন।'],
 [['msg', 'target'], 1, 'সংবেদনশীল কথা E2E অ্যাপে', 'Signal; ক্লাউড ব্যাকআপ এনক্রিপ্টেড কিনা দেখুন; প্রয়োজনে disappearing messages।'],
 [['work', 'target'], 1, 'অফিস আর ব্যক্তিগত আলাদা', 'অফিসের ডাটা ব্যক্তিগত ক্লাউড/ইমেইলে নয়; আলাদা ব্রাউজার প্রোফাইল; ক্লায়েন্ট ডাটা এনক্রিপ্টেড, কাজ শেষে নিয়ম অনুযায়ী মুছে ফেলা।'],
 [['target'], 2, 'অ্যাকাউন্ট পুনরুদ্ধারের পথ শক্ত করুন', 'রিকভারি ইমেইল/ফোন নিরাপদ কিনা; Google Advanced Protection বা Apple Lockdown Mode বিবেচনা করুন; জনসমক্ষে কম ব্যক্তিগত তথ্য।'],
 [['acc', 'msg', 'work', 'theft'], 2, '৩-২-১ ব্যাকআপ', '৩ কপি, ২ ধরনের মাধ্যমে, ১টা অন্য জায়গায় (অফলাইন বা এনক্রিপ্টেড ক্লাউড)। র‍্যানসমওয়্যার ও হারানোর বিরুদ্ধে।']
];
let tm = store.get('threat', { a: ['crim', 'theft'], s: ['acc', 'money'] });
const chk = (list, key, sel) => list.map(([k, t]) => `<label class="ck"><input type="checkbox" data-g="${key}" value="${k}" ${sel.includes(k) ? 'checked' : ''}> ${esc(t)}</label>`).join('');
document.getElementById('tmAdv').innerHTML = chk(ADV, 'a', tm.a);
document.getElementById('tmAst').innerHTML = chk(AST, 's', tm.s);
function tmRender() {
  const sel = new Set([...tm.a, ...tm.s]);
  const out = REC.map(r => ({ r, n: r[0].filter(x => sel.has(x)).length })).filter(x => x.n).sort((a, b) => a.r[1] - b.r[1] || b.n - a.n);
  document.getElementById('tmOut').innerHTML = out.length ? `<p class="sm">${bn(out.length)}টা পদক্ষেপ, গুরুত্ব অনুযায়ী:</p><ol class="recs">${out.map(({ r }) => `<li class="p${r[1]}"><b>${esc(r[2])}</b>${r[1] === 1 ? ' <span class="tag">আগে</span>' : ''}<p>${esc(r[3])}</p></li>`).join('')}</ol>` : '<p>ওপরে অন্তত একটা বেছে নিন।</p>';
}
document.getElementById('tm').addEventListener('change', e => { const i = e.target; if (!i.dataset.g) return; const arr = tm[i.dataset.g]; if (i.checked) arr.push(i.value); else arr.splice(arr.indexOf(i.value), 1); store.set('threat', tm); tmRender(); });
tmRender();

/* ---------------- personal checklist ---------------- */
const CL = [
 ['অ্যাকাউন্ট', ['পাসওয়ার্ড ম্যানেজার ব্যবহার করি', 'মূল ইমেইলে MFA/পাসকি চালু', 'ব্যাংক/মোবাইল ব্যাংকিংয়ে MFA ও শক্ত PIN', 'Have I Been Pwned-এ ইমেইল যাচাই করেছি', 'রিকভারি কোড নিরাপদ জায়গায়']],
 ['ডিভাইস', ['ফোন ও কম্পিউটার স্বয়ংক্রিয় আপডেট', 'ল্যাপটপে ডিস্ক এনক্রিপশন চালু', 'ফোনে ৬+ অঙ্কের PIN', 'অপ্রয়োজনীয় অ্যাপ মুছেছি, অনুমতি পর্যালোচনা করেছি']],
 ['নেটওয়ার্ক', ['বাসার রাউটারের ডিফল্ট পাসওয়ার্ড বদলেছি', 'রাউটারে WPA3 (বা WPA2-AES), WPS বন্ধ', 'রাউটার ফার্মওয়্যার আপডেট', 'ব্রাউজার/ফোনে এনক্রিপ্টেড DNS']],
 ['ব্রাউজিং ও মেসেজ', ['ব্রাউজারে HTTPS-Only ও ট্র্যাকার ব্লক', 'সংবেদনশীল কথা Signal-এ', 'অচেনা লিংকে লগইন করি না — নিজে ঠিকানা টাইপ করি']],
 ['ব্যাকআপ', ['গুরুত্বপূর্ণ ফাইলের ৩-২-১ ব্যাকআপ', 'একবার রিস্টোর করে দেখেছি কাজ করে']]
];
let done = store.get('privCheck', {});
function clRender() {
  let n = 0, t = 0;
  document.getElementById('clList').innerHTML = CL.map(([g, items], gi) => `<div class="box"><h3>${esc(g)}</h3>${items.map((it, ii) => { const k = gi + '.' + ii; t++; if (done[k]) n++; return `<label class="ck"><input type="checkbox" data-k="${k}" ${done[k] ? 'checked' : ''}> ${esc(it)}</label>`; }).join('')}</div>`).join('');
  document.getElementById('clBar').style.width = (100 * n / t) + '%';
  document.getElementById('clTxt').textContent = `${bn(n)}/${bn(t)} সম্পন্ন`;
}
document.getElementById('clList').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; if (e.target.checked) done[k] = 1; else delete done[k]; store.set('privCheck', done); const n = Object.keys(done).length, t = CL.reduce((s, c) => s + c[1].length, 0); document.getElementById('clBar').style.width = (100 * n / t) + '%'; document.getElementById('clTxt').textContent = `${bn(n)}/${bn(t)} সম্পন্ন`; });
clRender();
}
