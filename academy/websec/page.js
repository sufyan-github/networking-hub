{
const { esc, code } = UI;
const C = { req: '#47b9ec', ok: '#9be023', atk: '#ff5a5a', db: '#ce93d8', info: '#ffd54a' };
const TOPO = { nodes: [
  { id: 'User', type: 'laptop', x: -10, z: 2.5, sub: 'ব্রাউজার (alice)' },
  { id: 'Attacker', type: 'attacker', x: -10, z: -2.5, sub: 'আক্রমণকারী' },
  { id: 'WAF', type: 'firewall', x: -5.5, z: 0, sub: 'CDN · WAF · TLS' },
  { id: 'Web', type: 'server', x: -1.5, z: 0, sub: 'nginx (রিভার্স প্রক্সি)' },
  { id: 'App', type: 'server', x: 2.5, z: 0, sub: 'অ্যাপ (Node/Python)' },
  { id: 'DB', type: 'dns', x: 6.5, z: -2, sub: 'ডেটাবেস' },
  { id: 'Logs', type: 'mail', x: 6.5, z: 2.5, sub: 'লগ · অ্যালার্ট' },
  { id: 'Registry', type: 'cloud', x: 2.5, z: -5, sub: 'npm / PyPI প্যাকেজ' }
], links: [['User', 'WAF'], ['Attacker', 'WAF'], ['WAF', 'Web'], ['Web', 'App'], ['App', 'DB'], ['App', 'Logs'], ['Registry', 'App', '', 2]] };
const T = (from, to, label, color, o) => G => G.fly(from, to, Object.assign({ label, color }, o || {}));
const OW = [
 { id: 'A01', name: 'Broken Access Control', bn: 'অ্যাক্সেস নিয়ন্ত্রণ ভাঙা', lab: 'PortSwigger: Access control, SSRF',
   what: 'লগইন করা ইউজার এমন কিছু দেখতে/করতে পারে যা তার অনুমতির বাইরে — অন্যের অর্ডার, অ্যাডমিন পাতা। সবচেয়ে সাধারণ রূপ IDOR: URL বা API-তে শুধু নম্বর বদলে অন্যের তথ্য। এখন SSRF-ও এখানে (সার্ভারকে দিয়ে ভেতরের ঠিকানায় অনুরোধ করানো)।',
   steps: [['স্বাভাবিক', '<p>alice নিজের অর্ডার দেখে: <code>GET /api/orders/1001</code> → তার অর্ডার।</p>', async G => { await G.fly('User', 'App', { label: 'GET /api/orders/1001', color: C.req }); await G.fly('App', 'DB', { label: 'SELECT … id=1001', color: C.db }); await G.fly('App', 'User', { label: 'alice-এর অর্ডার ✓', color: C.ok }); }],
     ['দুর্বলতা', '<p>অ্যাপ শুধু দেখে "লগইন করা আছে কি না", দেখে না "অর্ডারটা কি এই ইউজারের"। নম্বর 1002 করলে অন্যের ঠিকানা, ফোন নম্বর চলে আসে।</p>', async G => { await G.fly('Attacker', 'App', { label: 'GET /api/orders/1002', color: C.atk }); await G.fly('App', 'Attacker', { label: 'অন্যের তথ্য!', color: C.atk }); G.mark('App', '✕ মালিকানা যাচাই নেই'); }],
     ['প্রতিরোধ', '<p>প্রতিটা অনুরোধে <b>সার্ভারে</b> যাচাই: এই রেকর্ডের মালিক কি এই ইউজার? ডিফল্টে সব নিষেধ, ভূমিকাভিত্তিক অনুমতি, অনুমান করা যায় না এমন ID (UUID) — তবে ID লুকানো একা সমাধান নয়।</p>', async G => { await G.fly('Attacker', 'App', { label: 'GET /api/orders/1002', color: C.atk, stopAt: 0.95 }); G.mark('App', '403: আপনার অর্ডার নয়', '#2e7d32'); }]],
   bad: "// দুর্বল\napp.get('/api/orders/:id', auth, async (req, res) => {\n  const o = await db.orders.findById(req.params.id);\n  res.json(o);\n});", good: "// নিরাপদ\napp.get('/api/orders/:id', auth, async (req, res) => {\n  const o = await db.orders.findOne({ id: req.params.id, userId: req.user.id });\n  if (!o) return res.status(404).end();   // অন্যেরটা হলে নেই বলে দাও\n  res.json(o);\n});" },
 { id: 'A02', name: 'Security Misconfiguration', bn: 'ভুল নিরাপত্তা কনফিগারেশন', lab: 'PortSwigger: Information disclosure',
   what: 'ডিফল্ট পাসওয়ার্ড, খোলা অ্যাডমিন প্যানেল, ডিরেক্টরি লিস্টিং চালু, প্রোডাকশনে ডিবাগ মোড, বিস্তারিত এরর বার্তা, ক্লাউড স্টোরেজ সবার জন্য খোলা, নিরাপত্তা হেডার নেই।',
   steps: [['দুর্বলতা', '<p>আক্রমণকারী সাধারণ পথ চেষ্টা করে: <code>/admin</code>, <code>/.git/</code>, <code>/phpinfo.php</code>। ডিবাগ মোডের এরর পেজ ফ্রেমওয়ার্ক ভার্সন আর ফাইলের পথ দেখিয়ে দেয়।</p>', async G => { await G.fly('Attacker', 'Web', { label: 'GET /.git/config', color: C.atk }); await G.fly('Web', 'Attacker', { label: '200 — সোর্স কোড!', color: C.atk }); G.mark('Web', '✕ .git প্রকাশ্য'); }],
     ['প্রতিরোধ', '<p>হার্ডেনিং চেকলিস্ট, ডিফল্ট অ্যাকাউন্ট বন্ধ, প্রোডাকশনে ডিবাগ বন্ধ, অপ্রয়োজনীয় ফিচার মুছে ফেলা, নিরাপত্তা হেডার — নিচের হেডার চেকারে নিজের সাইট পরীক্ষা করুন। কনফিগ কোডে রেখে স্বয়ংক্রিয়ভাবে যাচাই।</p>', async G => { await G.fly('Attacker', 'Web', { label: 'GET /.git/config', color: C.atk, stopAt: 0.95 }); G.mark('Web', '404 · লুকানো ফাইল বন্ধ', '#2e7d32'); }]],
   bad: '# nginx — দুর্বল\nautoindex on;\nserver_tokens on;\n# Flask/Django প্রোডাকশনে\nDEBUG = True', good: '# nginx — নিরাপদ\nautoindex off;\nserver_tokens off;\nlocation ~ /\\. { deny all; }   # .git, .env লুকাও\nadd_header X-Content-Type-Options nosniff always;\n# অ্যাপ\nDEBUG = False' },
 { id: 'A03', name: 'Software Supply Chain Failures', bn: 'সফটওয়্যার সাপ্লাই চেইন', lab: 'নিজের প্রজেক্টে npm audit / pip-audit',
   what: 'আপনার কোড নিরাপদ হলেও যে লাইব্রেরি ব্যবহার করছেন তাতে দুর্বলতা বা ইচ্ছাকৃত ক্ষতিকর কোড থাকতে পারে — পুরনো প্যাকেজ, নকল নামের প্যাকেজ (typosquatting), দখল হয়ে যাওয়া রক্ষণাবেক্ষণকারী, আক্রান্ত বিল্ড সিস্টেম।',
   steps: [['দুর্বলতা', '<p>ডেভেলপার <code>npm install reqeusts</code> (বানান ভুল) — আক্রমণকারীর বানানো প্যাকেজ ইনস্টলের সময়ই সার্ভারের গোপন চাবি পাঠিয়ে দেয়।</p>', async G => { await G.fly('Registry', 'App', { label: 'ক্ষতিকর প্যাকেজ', color: C.atk }); await G.fly('App', 'Attacker', { label: '.env চাবি পাচার', color: C.atk, path: ['App', 'Web', 'WAF', 'Attacker'] }); }],
     ['প্রতিরোধ', '<p>লকফাইল (package-lock.json, poetry.lock) কমিট করুন, নির্ভরতা স্ক্যান (Dependabot, npm audit, pip-audit), নতুন প্যাকেজ যোগের আগে যাচাই, SBOM রাখুন, বিল্ড সার্ভার আলাদা ও সীমিত, সাইন করা রিলিজ।</p>', async G => { await G.fly('Registry', 'App', { label: 'প্যাকেজ', color: C.atk, stopAt: 0.9 }); G.mark('App', 'CI: অডিট ব্যর্থ — মার্জ বন্ধ', '#2e7d32'); }]],
   bad: '# দুর্বল অভ্যাস\nnpm install some-package      # যাচাই ছাড়া, লকফাইল কমিট নেই\n"dependencies": { "lib": "*" }', good: 'npm ci                        # লকফাইল মেনে ঠিক একই ভার্সন\nnpm audit --audit-level=high\npip-audit -r requirements.txt\n# GitHub: Settings → Code security → Dependabot alerts চালু' },
 { id: 'A04', name: 'Cryptographic Failures', bn: 'ক্রিপ্টোগ্রাফির ভুল', lab: 'নিজের সাইটে SSL Labs পরীক্ষা',
   what: 'পাসওয়ার্ড খোলা অবস্থায় বা দ্রুত হ্যাশে (MD5/SHA1) রাখা, HTTP দিয়ে সংবেদনশীল তথ্য, দুর্বল TLS, কোডে এনক্রিপশন কী, নিজে বানানো এনক্রিপশন।',
   steps: [['দুর্বলতা', '<p>ডেটাবেস ফাঁস হলো। পাসওয়ার্ড MD5-এ — আধুনিক GPU সেকেন্ডে কোটি কোটি অনুমান করে, বেশিরভাগ পাসওয়ার্ড কয়েক ঘণ্টায় বেরিয়ে যায়।</p>', async G => { await G.fly('DB', 'Attacker', { label: 'ফাঁস: md5 হ্যাশ', color: C.atk, path: ['DB', 'App', 'Web', 'WAF', 'Attacker'] }); G.mark('Attacker', 'পাসওয়ার্ড উদ্ধার', '#c62828'); }],
     ['প্রতিরোধ', '<p>পাসওয়ার্ডে ধীর, লবণযুক্ত হ্যাশ: <b>Argon2id</b> বা bcrypt। সব জায়গায় TLS 1.2+ (ভালো হয় 1.3) ও HSTS। চাবি কোডে নয় — সিক্রেট ম্যানেজারে। প্রমাণিত লাইব্রেরি ব্যবহার, নিজে বানানো নয়।</p>', async G => { await G.fly('DB', 'Attacker', { label: 'argon2id হ্যাশ', color: C.atk, path: ['DB', 'App', 'Web', 'WAF', 'Attacker'] }); G.mark('Attacker', 'উদ্ধার কার্যত অসম্ভব', '#2e7d32'); }]],
   bad: "import hashlib\nh = hashlib.md5(password.encode()).hexdigest()   # কখনো না", good: "# pip install argon2-cffi\nfrom argon2 import PasswordHasher\nph = PasswordHasher()\nh = ph.hash(password)          # সংরক্ষণ\nph.verify(h, attempt)          # লগইনে যাচাই (ভুল হলে exception)" },
 { id: 'A05', name: 'Injection', bn: 'ইনজেকশন (SQL, কমান্ড, XSS)', lab: 'PortSwigger: SQL injection, XSS, OS command injection',
   what: 'ব্যবহারকারীর দেওয়া লেখা যখন কোড হিসেবে চলে — ডেটাবেস কোয়েরিতে (SQLi), শেল কমান্ডে, বা ব্রাউজারে HTML/JavaScript হিসেবে (XSS)। নিচের "ইনজেকশন বোঝা" টুলে নিরাপদে দেখুন।',
   steps: [['দুর্বলতা', "<p>লগইনের ইউজারনেমে উদ্ধৃতিচিহ্নসহ লেখা দিলে কোয়েরির গঠনই বদলে যায় — শর্ত সবসময় সত্য, পাসওয়ার্ড ছাড়াই ঢোকা।</p>", async G => { await G.fly('Attacker', 'App', { label: "user = ' OR '1'='1", color: C.atk }); await G.fly('App', 'DB', { label: 'কোয়েরির মানে বদলে গেল', color: C.atk }); G.mark('DB', '✕ সব ইউজারের তথ্য'); }],
     ['প্রতিরোধ', '<p><b>প্যারামিটারাইজড কোয়েরি</b> — ইনপুট সবসময় ডেটা, কখনো কোড নয়। HTML-এ দেখানোর আগে এনকোড (টেমপ্লেট ইঞ্জিন স্বয়ংক্রিয় করে), CSP হেডার, শেল কমান্ডে ইনপুট দেবেন না। WAF বাড়তি স্তর, মূল সমাধান কোড।</p>', async G => { await G.fly('Attacker', 'App', { label: "' OR '1'='1", color: C.atk }); await G.fly('App', 'DB', { label: 'প্যারামিটার: শুধু লেখা', color: C.db }); G.mark('DB', 'এমন নামের ইউজার নেই ✓', '#2e7d32'); }]],
   bad: "q = \"SELECT * FROM users WHERE name='\" + name + \"'\"\ncur.execute(q)\n# টেমপ্লেটে\nres.send('<p>' + req.query.q + '</p>')", good: "cur.execute(\"SELECT * FROM users WHERE name = %s\", (name,))\n# টেমপ্লেট ইঞ্জিন (Jinja/EJS ইত্যাদি) ডিফল্টে এনকোড করে: {{ q }}\n# হেডার\nContent-Security-Policy: default-src 'self'" },
 { id: 'A06', name: 'Insecure Design', bn: 'নিরাপত্তাহীন নকশা', lab: 'নিজের অ্যাপের থ্রেট মডেল (STRIDE)',
   what: 'কোড নিখুঁত, কিন্তু নকশাতেই ফাঁক — যেমন পাসওয়ার্ড রিসেটে সীমাহীন চেষ্টা, কুপন বারবার ব্যবহার, ব্যাংক ট্রান্সফারে নেতিবাচক পরিমাণ। কোডিংয়ের আগে "কীভাবে অপব্যবহার হতে পারে" ভাবা হয়নি।',
   steps: [['দুর্বলতা', '<p>পাসওয়ার্ড রিসেটে ৪ অঙ্কের কোড, চেষ্টার কোনো সীমা নেই — স্বয়ংক্রিয়ভাবে ১০,০০০টা চেষ্টা কয়েক মিনিটে।</p>', async G => { for (let i = 0; i < 4; i++) await G.fly('Attacker', 'App', { label: 'code=' + (1000 + i * 1234), color: C.atk, dur: 0.4 }); G.mark('App', '✕ সীমা নেই'); }],
     ['প্রতিরোধ', '<p>নকশার সময় থ্রেট মডেলিং (STRIDE), অপব্যবহারের গল্প (abuse cases), রেট লিমিট, লম্বা র‍্যান্ডম টোকেন, মেয়াদ, ব্যবসায়িক নিয়ম সার্ভারে যাচাই।</p>', async G => { await G.fly('Attacker', 'App', { label: 'চেষ্টা #6', color: C.atk, stopAt: 0.95 }); G.mark('App', '429 Too Many Requests', '#2e7d32'); }]],
   bad: '# ৪ অঙ্কের কোড, মেয়াদ নেই, চেষ্টার সীমা নেই\ncode = random.randint(1000, 9999)', good: 'import secrets\ntoken = secrets.token_urlsafe(32)   # অনুমান অসম্ভব\n# মেয়াদ ১৫ মিনিট, একবার ব্যবহারযোগ্য, প্রতি IP/অ্যাকাউন্টে রেট লিমিট' },
 { id: 'A07', name: 'Authentication Failures', bn: 'অথেনটিকেশনের ব্যর্থতা', lab: 'PortSwigger: Authentication',
   what: 'দুর্বল পাসওয়ার্ড চলে, ব্রুট-ফোর্স/credential stuffing ঠেকানো নেই (অন্য সাইটের ফাঁস হওয়া পাসওয়ার্ড দিয়ে চেষ্টা), MFA নেই, সেশন আইডি URL-এ বা লগআউটে মোছে না।',
   steps: [['দুর্বলতা', '<p>অন্য সাইটের ফাঁস হওয়া লাখো ইমেইল-পাসওয়ার্ড জোড়া স্বয়ংক্রিয়ভাবে চেষ্টা — যারা একই পাসওয়ার্ড ব্যবহার করে তাদের অ্যাকাউন্ট দখল।</p>', async G => { for (let i = 0; i < 3; i++) await G.fly('Attacker', 'App', { label: 'login user' + i, color: C.atk, dur: 0.45 }); G.mark('User', '✕ alice-এর অ্যাকাউন্ট দখল'); }],
     ['প্রতিরোধ', '<p><b>MFA/passkey</b>, ফাঁস হওয়া পাসওয়ার্ডের তালিকার সাথে মিলিয়ে নিষেধ, রেট লিমিট ও সন্দেহজনক লগইনে যাচাই, নিরাপদ সেশন কুকি (Secure, HttpOnly, SameSite), লগইনের পর নতুন সেশন ID।</p>', async G => { await G.fly('Attacker', 'App', { label: 'সঠিক পাসওয়ার্ড', color: C.atk, stopAt: 0.95 }); G.mark('App', 'MFA কোড চাই → থামল', '#2e7d32'); }]],
   bad: 'Set-Cookie: session=abc123', good: 'Set-Cookie: __Host-session=…; Secure; HttpOnly; SameSite=Lax; Path=/' },
 { id: 'A08', name: 'Software or Data Integrity Failures', bn: 'সফটওয়্যার/ডেটার অখণ্ডতা', lab: 'PortSwigger: Insecure deserialization',
   what: 'যাচাই ছাড়া কোড বা ডেটাকে বিশ্বাস: সই ছাড়া আপডেট, CDN থেকে স্ক্রিপ্ট integrity যাচাই ছাড়া, ক্লায়েন্টের পাঠানো সিরিয়ালাইজড অবজেক্ট সরাসরি খোলা (insecure deserialization)।',
   steps: [['দুর্বলতা', '<p>কুকিতে সিরিয়ালাইজড অবজেক্ট <code>{"role":"user"}</code> — সই নেই। বদলে "admin" করলেই অ্যাডমিন।</p>', async G => { await G.fly('Attacker', 'App', { label: 'cookie role=admin', color: C.atk }); G.mark('App', '✕ যাচাই ছাড়া বিশ্বাস'); }],
     ['প্রতিরোধ', '<p>ক্লায়েন্টের ডেটায় ভূমিকা রাখবেন না, রাখলে সার্ভারে সই (HMAC/JWT সঠিকভাবে) যাচাই। বাইরের স্ক্রিপ্টে <code>integrity</code> (SRI), সাইন করা আপডেট, CI/CD পাইপলাইনে অনুমতি সীমিত।</p>', async G => { await G.fly('Attacker', 'App', { label: 'cookie role=admin', color: C.atk, stopAt: 0.95 }); G.mark('App', 'সই মেলেনি — বাতিল', '#2e7d32'); }]],
   bad: '<script src="https://cdn.example.com/lib.js"></script>\nimport pickle; obj = pickle.loads(request.cookies["data"])   # বিপজ্জনক', good: '<script src="https://cdn.example.com/lib.js"\n  integrity="sha384-…" crossorigin="anonymous"></script>\n# ক্লায়েন্টের ডেটা JSON হিসেবে পড়ুন, pickle নয়; সই করা টোকেন' },
 { id: 'A09', name: 'Logging & Alerting Failures', bn: 'লগ ও অ্যালার্টের ব্যর্থতা', lab: 'নিজের অ্যাপের লগ Wazuh-এ পাঠানো',
   what: 'লগইন ব্যর্থতা, অনুমতি অস্বীকার, ইনপুট যাচাই ব্যর্থতা লেখা হয় না; লেখা হলেও কেউ দেখে না, অ্যালার্ট নেই। গড়ে আক্রমণ ধরা পড়তে মাসের পর মাস লাগে এ কারণেই।',
   steps: [['দুর্বলতা', '<p>হাজারো ব্যর্থ লগইন, তারপর একটা সফল — কোনো লগ নেই, কেউ জানল না।</p>', async G => { await G.fly('Attacker', 'App', { label: '১০০০ চেষ্টা', color: C.atk }); G.setSub('Logs', 'খালি…'); G.mark('Logs', '✕ কেউ জানে না'); }],
     ['প্রতিরোধ', '<p>নিরাপত্তা ঘটনার কাঠামোবদ্ধ লগ (কে, কখন, কোথা থেকে, কী) — পাসওয়ার্ড বা টোকেন কখনো লগে নয়। কেন্দ্রীয় সংগ্রহ, অ্যালার্টের নিয়ম, পরীক্ষিত ইনসিডেন্ট রেসপন্স।</p>', async G => { await G.fly('App', 'Logs', { label: 'auth.failed ×1000', color: C.info }); G.setSub('Logs', '⚠ অ্যালার্ট: brute force'); }]],
   bad: "except Exception:\n    pass          # এরর গিলে ফেলা, কোনো লগ নেই", good: "log.warning('auth.failed', extra={'user': username, 'ip': ip, 'reason': 'bad_password'})\n# কখনো: log.info(f'password={password}')" },
 { id: 'A10', name: 'Mishandling of Exceptional Conditions', bn: 'ব্যতিক্রমী অবস্থার ভুল সামলানো', lab: 'নিজের অ্যাপে এরর পরিস্থিতি পরীক্ষা',
   what: 'অপ্রত্যাশিত অবস্থায় (ডেটাবেস বন্ধ, টাইমআউট, ভুল ইনপুট) অ্যাপ ভুল আচরণ করে — অনুমতি যাচাই ব্যর্থ হলে "অনুমতি দিয়ে দেয়" (fail open), স্ট্যাক ট্রেস দেখায়, অর্ধেক কাজ করে থেমে যায়।',
   steps: [['দুর্বলতা', '<p>অনুমতি সার্ভিস টাইমআউট → কোডের catch ব্লক ভুল করে অনুরোধ চালিয়ে দেয়। আক্রমণকারী ইচ্ছা করে টাইমআউট ঘটায়।</p>', async G => { await G.fly('Attacker', 'App', { label: 'ভারী অনুরোধ → টাইমআউট', color: C.atk }); G.mark('App', '✕ fail-open: অনুমতি দিল'); }],
     ['প্রতিরোধ', '<p><b>Fail closed</b>: সন্দেহে নিষেধ। ইউজারকে সাধারণ বার্তা, বিস্তারিত শুধু লগে। লেনদেন সম্পূর্ণ বা পুরো বাতিল (transaction rollback)। এরর পথগুলোও টেস্ট করুন।</p>', async G => { await G.fly('Attacker', 'App', { label: 'টাইমআউট', color: C.atk, stopAt: 0.95 }); G.mark('App', '503 · অনুমতি নিষেধ (fail closed)', '#2e7d32'); }]],
   bad: "try:\n    allowed = authz.check(user, resource)\nexcept Exception:\n    allowed = True       # fail open!", good: "try:\n    allowed = authz.check(user, resource)\nexcept Exception:\n    log.exception('authz.error')\n    allowed = False      # fail closed\nif not allowed:\n    abort(403)" }
];
const E = Net3D(document.getElementById('stage'), { theta: 0.3, phi: 0.82 });
E.load(TOPO);
const pick = document.getElementById('oPick');
pick.innerHTML = OW.map(o => `<option value="${o.id}">${o.id}:2025 — ${esc(o.bn)}</option>`).join('');
let st = null;
function show(id) {
  const o = OW.find(x => x.id === id);
  const steps = o.steps.map(s => ({ title: s[0], body: s[1], run: s[2] }));
  if (!st) { st = Stepper(document.getElementById('stepper'), E, steps); st.go(0); } else st.setSteps(steps);
  document.getElementById('oDoc').innerHTML = `<div class="wrap"><h2>${o.id}:2025 · ${esc(o.name)} <small>${esc(o.bn)}</small></h2><p class="lede">${esc(o.what)}</p>
   <div class="cmp"><div class="box bad"><h3>✕ দুর্বল কোড/কনফিগ</h3>${code(o.bad)}</div><div class="box good"><h3>✓ নিরাপদ</h3>${code(o.good)}</div></div>
   <p class="note">অনুশীলন: <b>${esc(o.lab)}</b></p></div>`;
}
pick.addEventListener('change', () => { show(pick.value); history.replaceState(null, '', '#' + pick.value); });
document.getElementById('bReset').addEventListener('click', () => E.reset());
const h0 = location.hash.slice(1); const first = OW.some(o => o.id === h0) ? h0 : 'A01';
pick.value = first; show(first);
document.getElementById('owGrid').innerHTML = OW.map(o => `<button type="button" class="oc" data-o="${o.id}"><span class="m">${o.id}:2025</span><b>${esc(o.bn)}</b><span class="en">${esc(o.name)}</span></button>`).join('');
document.getElementById('owGrid').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) { pick.value = b.dataset.o; show(b.dataset.o); document.querySelector('header').scrollIntoView(); } });

/* ---------------- header checker ---------------- */
const BAD = `HTTP/1.1 200 OK
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express
Content-Type: text/html
Set-Cookie: session=8f3a2c; Path=/`;
const GOOD = `HTTP/2 200
Content-Type: text/html; charset=utf-8
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Set-Cookie: __Host-session=8f3a2c; Path=/; Secure; HttpOnly; SameSite=Lax`;
const hIn = document.getElementById('hIn');
function checkHeaders() {
  const lines = hIn.value.split(/\r?\n/), H = {}, cookies = [];
  lines.forEach(l => { const i = l.indexOf(':'); if (i > 0 && !/^HTTP\//i.test(l)) { const k = l.slice(0, i).trim().toLowerCase(), v = l.slice(i + 1).trim(); if (k === 'set-cookie') cookies.push(v); else H[k] = v; } });
  const R = [];
  const add = (ok, name, msg, fix) => R.push({ ok, name, msg, fix });
  const hsts = H['strict-transport-security'];
  add(hsts ? (/max-age=(\d+)/.exec(hsts) && +/max-age=(\d+)/.exec(hsts)[1] >= 15552000 ? 'ok' : 'warn') : 'bad', 'Strict-Transport-Security', hsts ? 'আছে' + (+(/max-age=(\d+)/.exec(hsts) || [0, 0])[1] < 15552000 ? ' — কিন্তু max-age ৬ মাসের কম' : '') : 'নেই — ব্রাউজারকে HTTPS বাধ্য করা হচ্ছে না', 'add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;');
  const csp = H['content-security-policy'];
  add(csp ? (/unsafe-inline|unsafe-eval|\*/.test(csp) ? 'warn' : 'ok') : 'bad', 'Content-Security-Policy', csp ? (/unsafe-inline|unsafe-eval|\*/.test(csp) ? "আছে, তবে 'unsafe-inline'/'*' দুর্বল করছে" : 'আছে') : 'নেই — XSS-এর বিরুদ্ধে বড় স্তর অনুপস্থিত', "add_header Content-Security-Policy \"default-src 'self'; frame-ancestors 'none'\" always;");
  add(/nosniff/i.test(H['x-content-type-options'] || '') ? 'ok' : 'bad', 'X-Content-Type-Options', H['x-content-type-options'] ? 'আছে' : 'নেই — ব্রাউজার ফাইলের ধরন অনুমান করতে পারে', 'add_header X-Content-Type-Options nosniff always;');
  const fr = H['x-frame-options'] || (csp && /frame-ancestors/.test(csp));
  add(fr ? 'ok' : 'bad', 'ক্লিকজ্যাকিং সুরক্ষা', fr ? 'X-Frame-Options বা frame-ancestors আছে' : 'নেই — অন্য সাইট আপনার পেজ লুকিয়ে ফ্রেমে বসাতে পারে', "CSP-তে frame-ancestors 'none' (বা X-Frame-Options DENY)");
  add(H['referrer-policy'] ? 'ok' : 'warn', 'Referrer-Policy', H['referrer-policy'] ? 'আছে' : 'নেই — পুরো URL অন্য সাইটে যেতে পারে', 'add_header Referrer-Policy strict-origin-when-cross-origin always;');
  add(H['permissions-policy'] ? 'ok' : 'warn', 'Permissions-Policy', H['permissions-policy'] ? 'আছে' : 'নেই — ক্যামেরা/মাইক্রোফোনের মতো ফিচার সীমিত করা হয়নি', 'add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;');
  const srv = H['server'] || '', pw = H['x-powered-by'];
  add(/\d/.test(srv) || pw ? 'warn' : 'ok', 'সংস্করণ প্রকাশ', (/\d/.test(srv) ? `Server: ${srv} ` : '') + (pw ? `X-Powered-By: ${pw}` : '') || 'ভার্সন লুকানো', 'nginx: server_tokens off;  Express: app.disable("x-powered-by")');
  cookies.forEach(ck => { const name = ck.split('=')[0], miss = ['Secure', 'HttpOnly', 'SameSite'].filter(f => !new RegExp(f, 'i').test(ck)); add(miss.length ? 'bad' : 'ok', 'কুকি: ' + name, miss.length ? 'অনুপস্থিত: ' + miss.join(', ') : 'Secure, HttpOnly, SameSite সব আছে', `Set-Cookie: ${name}=…; Secure; HttpOnly; SameSite=Lax`); });
  const sc = R.filter(r => r.ok === 'ok').length;
  document.getElementById('hOut').innerHTML = `<p class="hs">স্কোর: <b>${sc}/${R.length}</b></p><ul class="hres">${R.map(r => `<li class="${r.ok}"><b>${esc(r.name)}</b> — ${esc(r.msg)}${r.ok !== 'ok' ? `<code>${esc(r.fix)}</code>` : ''}</li>`).join('')}</ul>`;
}
hIn.addEventListener('input', checkHeaders);
document.getElementById('hBad').addEventListener('click', () => { hIn.value = BAD; checkHeaders(); });
document.getElementById('hGood').addEventListener('click', () => { hIn.value = GOOD; checkHeaders(); });
hIn.value = BAD; checkHeaders();

/* ---------------- injection visualiser (text only, never rendered) ---------------- */
const iIn = document.getElementById('iIn');
function inj() {
  const v = iIn.value;
  const sqlBad = "SELECT * FROM users WHERE name = '" + v + "' AND pass = '…'";
  const htmlBad = '<p>খুঁজেছেন: ' + v + '</p>';
  const htmlGood = '<p>খুঁজেছেন: ' + esc(v) + '</p>';
  const broke = /'/.test(v), tag = /[<>]/.test(v);
  document.getElementById('iOut').innerHTML = `
   <div class="ib"><h4>SQL — জোড়া লাগানো স্ট্রিং ${broke ? '<span class="tag bad">কোয়েরির গঠন ভেঙেছে</span>' : ''}</h4><pre class="mono">${esc(sqlBad)}</pre></div>
   <div class="ib"><h4>SQL — প্যারামিটারাইজড <span class="tag ok">নিরাপদ</span></h4><pre class="mono">SELECT * FROM users WHERE name = $1   -- $1 = ${esc(JSON.stringify(v))}</pre><p class="sm">ইনপুট আলাদা পাঠানো হয় — ডেটাবেস কখনো এটাকে কোড হিসেবে পড়ে না।</p></div>
   <div class="ib"><h4>HTML — এনকোড ছাড়া ${tag ? '<span class="tag bad">ব্রাউজার একে ট্যাগ হিসেবে পড়বে</span>' : ''}</h4><pre class="mono">${esc(htmlBad)}</pre></div>
   <div class="ib"><h4>HTML — এনকোড করা <span class="tag ok">নিরাপদ</span></h4><pre class="mono">${esc(htmlGood)}</pre><p class="sm">&lt; আর &gt; হয়ে যায় &amp;lt; ও &amp;gt; — ব্রাউজার শুধু লেখা দেখায়।</p></div>`;
}
iIn.addEventListener('input', inj);
document.querySelectorAll('[data-inj]').forEach(b => b.addEventListener('click', () => { iIn.value = b.dataset.inj; inj(); }));
inj();
}
