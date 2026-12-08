{
const { esc, code, store } = UI;
const C = { req: '#47b9ec', ok: '#9be023', bad: '#ff5a5a', sys: '#ffd54a', file: '#ce93d8' };
/* ---------------- 3D: inside a Linux server ---------------- */
const SRV = { nodes: [
  { id: 'Client', type: 'laptop', x: -10, z: 0, sub: '192.168.56.1' },
  { id: 'eth0', type: 'switch', x: -6, z: 0, sub: 'NIC · 192.168.56.10' },
  { id: 'nftables', type: 'firewall', x: -2, z: 0, sub: 'ufw/nftables' },
  { id: 'Kernel', type: 'l3', x: 2, z: 0, sub: 'কার্নেল · TCP/IP · সকেট' },
  { id: 'sshd', type: 'server', x: 6.5, z: -4, sub: 'sshd :22 (root)' },
  { id: 'nginx', type: 'server', x: 6.5, z: 0, sub: 'nginx :80 (www-data)' },
  { id: 'Files', type: 'dns', x: 10.5, z: -1.5, sub: '/etc · /var/www · /home' },
  { id: 'Logs', type: 'mail', x: 6.5, z: 4, sub: '/var/log · journald' }
], links: [['Client', 'eth0'], ['eth0', 'nftables'], ['nftables', 'Kernel'], ['Kernel', 'sshd'], ['Kernel', 'nginx'], ['Kernel', 'Logs'], ['sshd', 'Files'], ['nginx', 'Files'], ['sshd', 'Logs'], ['nginx', 'Logs']] };
const AUTO = { nodes: [
  { id: 'Laptop', type: 'laptop', x: -8, z: 0, sub: 'Python · Netmiko' },
  { id: 'MGMT', type: 'switch', x: -3, z: 0, sub: 'ম্যানেজমেন্ট' },
  { id: 'R1', type: 'router', x: 2, z: -3.5, sub: '10.10.99.1' },
  { id: 'R2', type: 'router', x: 2, z: 0, sub: '10.10.99.2' },
  { id: 'SW1', type: 'switch', x: 2, z: 3.5, sub: '10.10.99.11' },
  { id: 'Git', type: 'server', x: -8, z: 4, sub: 'backups/ (Git)' }
], links: [['Laptop', 'MGMT'], ['MGMT', 'R1'], ['MGMT', 'R2'], ['MGMT', 'SW1'], ['Laptop', 'Git']] };
const SC = {
 ssh: { name: 'SSH লগইনের সময় সার্ভারের ভেতরে', topo: SRV, steps: [
  { title: 'প্যাকেট NIC-এ', body: '<p>ক্লায়েন্টের SYN (পোর্ট 22) NIC-এ আসে। NIC হার্ডওয়্যার ইন্টারাপ্ট দিয়ে কার্নেলকে জানায়, ড্রাইভার ফ্রেম মেমরিতে তোলে।</p><p>দেখার কমান্ড: <code>ip -s link show eth0</code> (কতটা প্যাকেট/এরর)</p>', run: async G => { await G.fly('Client', 'eth0', { label: 'SYN :22', color: C.req }); } },
  { title: 'ফায়ারওয়াল (netfilter) যাচাই', body: '<p>কার্নেলের ভেতরের netfilter নিয়মগুলো দেখে — ufw/nftables আসলে এখানেই নিয়ম বসায়। "22 allow from 192.168.56.0/24" থাকায় পার।</p><p><code>sudo ufw status numbered</code> · <code>sudo nft list ruleset</code></p>', run: async G => { await G.fly('eth0', 'nftables', { label: 'চেক: 22 অনুমোদিত?', color: C.sys }); G.setSub('nftables', '✓ allow 22'); } },
  { title: 'কার্নেল → সকেট → প্রসেস', body: '<p>TCP হ্যান্ডশেক কার্নেলই সামলায়। তারপর কার্নেল দেখে পোর্ট 22-এ কোন প্রসেস <b>listen</b> করছে — sshd — আর সংযোগ তার হাতে দেয়।</p><p><code>ss -tlnp</code> → <code>LISTEN 0.0.0.0:22 users:(("sshd",pid=812))</code></p>', run: async G => { await G.fly('nftables', 'Kernel', { label: 'TCP হ্যান্ডশেক', color: C.req }); await G.fly('Kernel', 'sshd', { label: 'accept() → sshd', color: C.req }); } },
  { title: 'sshd কনফিগ ও কী যাচাই', body: '<p>sshd পড়ে <code>/etc/ssh/sshd_config</code> (রুট লগইন? পাসওয়ার্ড চলবে?), তারপর ইউজারের <code>~/.ssh/authorized_keys</code>-এ পাবলিক কী মেলায়। <b>পারমিশন</b> ঢিলা হলে (যেমন authorized_keys 777) sshd কী মানবেই না — সাধারণ সমস্যা।</p>', run: async G => { await G.fly('sshd', 'Files', { label: 'sshd_config · authorized_keys', color: C.file }); await G.fly('Files', 'sshd', { label: 'কী মিলেছে ✓', color: C.ok }); } },
  { title: 'লগে লেখা', body: '<p>সফল বা ব্যর্থ — সব লেখা হয় <code>/var/log/auth.log</code> (Debian/Ubuntu) বা <code>/var/log/secure</code> (RHEL), আর journald-এ।</p><p><code>sudo journalctl -u ssh -n 20</code> · <code>sudo grep "Accepted" /var/log/auth.log</code></p>', run: async G => { await G.fly('sshd', 'Logs', { label: 'Accepted publickey for student', color: C.sys }); } },
  { title: 'শেল চালু', body: '<p>sshd একটা নতুন প্রসেস বানিয়ে (fork) ইউজারের পরিচয়ে (UID 1000) <code>/bin/bash</code> চালায়। প্রসেস ট্রি: <code>systemd → sshd → sshd: student → bash</code>।</p><p><code>ps -ef --forest | grep ssh</code> · <code>who</code></p>', run: async G => { await G.fly('sshd', 'Client', { label: 'student@srv1:~$', color: C.ok }); G.setSub('sshd', 'সেশন: student (bash)'); } }
 ] },
 web: { name: 'ওয়েব রিকোয়েস্ট ও ফাইল পারমিশন (403 এরর)', topo: SRV, steps: [
  { title: 'অনুরোধ nginx-এ', body: '<p>GET / পোর্ট 80 → ফায়ারওয়াল পার → কার্নেল → nginx worker প্রসেস। worker চলে <b>www-data</b> ইউজার হিসেবে — রুট হিসেবে নয় (কম ক্ষমতা = কম ঝুঁকি)।</p>', run: async G => { await G.fly('Client', 'nginx', { label: 'GET /', color: C.req }); } },
  { title: 'ফাইল খোলার চেষ্টা', body: '<p>nginx পড়তে চায় <code>/var/www/html/index.html</code>। কার্নেল পারমিশন দেখে: ফাইলের মালিক student, মোড <code>600</code> (শুধু মালিক পড়বে)। www-data মালিক নয় → <b>Permission denied</b>।</p>', run: async G => { await G.fly('nginx', 'Files', { label: 'open(index.html)', color: C.file }); G.mark('Files', '✕ EACCES: 600, www-data অনুমতি নেই'); } },
  { title: 'ক্লায়েন্ট পায় 403', body: '<p>ব্রাউজারে <b>403 Forbidden</b>। এররের কারণ লেখা থাকে <code>/var/log/nginx/error.log</code>-এ: <code>open() "/var/www/html/index.html" failed (13: Permission denied)</code>। ১৩ = EACCES।</p>', run: async G => { await G.fly('nginx', 'Logs', { label: 'error.log: (13) Permission denied', color: C.bad }); await G.fly('nginx', 'Client', { label: '403 Forbidden', color: C.bad }); } },
  { title: 'সমাধান', body: '<p>ফাইল সবাই পড়তে পারবে, লিখতে নয় (<code>644</code>), ফোল্ডারে ঢোকার অনুমতি (<code>755</code>)। কখনো <code>chmod 777</code> নয় — যে কেউ বদলাতে পারবে।</p>' + code('ls -l /var/www/html/\nsudo chmod 644 /var/www/html/index.html\nsudo chmod 755 /var/www/html\nnamei -l /var/www/html/index.html   # পথের প্রতিটা ধাপের পারমিশন\ncurl -I http://localhost'), run: async G => { await G.fly('nginx', 'Files', { label: 'open() ✓ 644', color: C.ok }); await G.fly('nginx', 'Client', { label: '200 OK', color: C.ok }); } }
 ] },
 block: { name: 'পোর্ট বন্ধ: কোথায় আটকাচ্ছে খোঁজা', topo: SRV, steps: [
  { title: 'লক্ষণ', body: '<p>ক্লায়েন্ট থেকে <code>curl http://192.168.56.10:8080</code> → অনেকক্ষণ ঘুরে timeout। কিন্তু ping চলে।</p>', run: async G => { await G.fly('Client', 'nftables', { label: 'SYN :8080', color: C.req, stopAt: 0.9 }); G.mark('nftables', '? কিছু ফেরত আসে না', '#e29a2d'); } },
  { title: 'timeout বনাম refused', body: '<p><b>Connection timed out</b> = প্যাকেট কেউ নিঃশব্দে ফেলে দিচ্ছে (ফায়ারওয়াল DROP)।<br><b>Connection refused</b> = সার্ভারে পৌঁছেছে, কিন্তু ঐ পোর্টে কেউ শুনছে না (RST)। এই পার্থক্য দেখেই অর্ধেক সমস্যা ধরা যায়।</p>', run: async G => { G.mark('nftables', 'DROP → timeout'); await G.sleep(300); } },
  { title: 'সার্ভারে নিচ থেকে ওপরে যাচাই', body: code('ss -tlnp | grep 8080          # অ্যাপ কি শুনছে? কোন ঠিকানায়?\nsudo ufw status verbose        # ফায়ারওয়াল নিয়ম\nsudo journalctl -k | grep UFW  # ব্লকের লগ\nsudo tcpdump -ni eth0 port 8080  # প্যাকেট আসছে কি না'), run: async G => { G.flash('Kernel', '#ffd54a'); await G.sleep(300); } },
  { title: 'দুই সাধারণ কারণ ও সমাধান', body: '<ul><li>ফায়ারওয়ালে পোর্ট খোলা নেই → <code>sudo ufw allow 8080/tcp</code></li><li>অ্যাপ শুধু <code>127.0.0.1:8080</code>-এ শুনছে (বাইরে থেকে পাওয়া যাবে না) → অ্যাপের কনফিগে <code>0.0.0.0</code> বা সার্ভারের IP</li></ul>', run: async G => { await G.fly('Client', 'nginx', { label: ':8080 ✓', color: C.ok }); } }
 ] },
 py: { name: 'Python দিয়ে সব রাউটারের কনফিগ ব্যাকআপ', topo: AUTO, steps: [
  { title: 'ইনভেন্টরি পড়া', body: '<p>স্ক্রিপ্ট <code>devices.csv</code> থেকে ডিভাইসের তালিকা পড়ে (IP, ধরন)। পাসওয়ার্ড কোডে নয় — environment variable থেকে।</p>', run: async G => { G.flash('Laptop'); await G.sleep(300); } },
  { title: 'প্রতিটায় SSH', body: '<p>Netmiko প্রতিটা ডিভাইসে SSH করে, <code>terminal length 0</code> দিয়ে পুরো আউটপুট একবারে নেয়, তারপর <code>show running-config</code>।</p>', run: async G => { await G.all(['R1', 'R2', 'SW1'].map(d => G.fly('Laptop', d, { label: 'SSH · show run', color: C.req }))); } },
  { title: 'আউটপুট ফেরত ও ফাইলে', body: '<p>প্রতিটা কনফিগ <code>backups/R1.cfg</code> নামে সেভ। একটা ডিভাইস না পেলে স্ক্রিপ্ট থামে না — এরর লিখে পরেরটায় যায় (try/except)।</p>', run: async G => { await G.all(['R1', 'R2', 'SW1'].map(d => G.fly(d, 'Laptop', { label: d + '.cfg', color: C.ok }))); } },
  { title: 'Git-এ কমিট', body: '<p><code>git commit</code> — এখন যেকোনো দিনের কনফিগ দেখা যায়, আর <code>git diff</code> দেখায় কে কী বদলেছে। cron দিয়ে প্রতি রাতে চালান।</p>', run: async G => { await G.fly('Laptop', 'Git', { label: 'git commit -m "nightly"', color: C.sys }); G.setSub('Git', '৩টা ফাইল আপডেট'); } }
 ] }
};

const E = Net3D(document.getElementById('stage'), { theta: 0.25, phi: 0.82 });
const pick = document.getElementById('scPick');
pick.innerHTML = Object.entries(SC).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
let st = null;
function loadSc(k) { const s = SC[k]; E.load(s.topo); if (!st) { st = Stepper(document.getElementById('stepper'), E, s.steps); st.go(0); } else st.setSteps(s.steps); }
pick.addEventListener('change', () => loadSc(pick.value));
document.getElementById('bReset').addEventListener('click', () => E.reset());
loadSc('ssh');

/* ---------------- terminal trainer ---------------- */
const now = 'Dec  8 10:00';
const F = (content, mode = '644', owner = 'student') => ({ t: 'f', mode, owner, content });
const D = (children, mode = '755', owner = 'root') => ({ t: 'd', mode, owner, children });
const authLog = [
  ['09:01:12', 'Failed password for root from 203.0.113.50 port 51234 ssh2'], ['09:01:15', 'Failed password for root from 203.0.113.50 port 51236 ssh2'],
  ['09:01:19', 'Failed password for root from 203.0.113.50 port 51240 ssh2'], ['09:05:02', 'Accepted publickey for student from 192.168.56.1 port 50122 ssh2'],
  ['09:12:44', 'Failed password for admin from 198.51.100.23 port 40022 ssh2'], ['09:12:48', 'Failed password for admin from 198.51.100.23 port 40024 ssh2'],
  ['09:20:31', 'Failed password for root from 203.0.113.50 port 52001 ssh2'], ['09:30:10', 'Accepted password for student from 192.168.56.1 port 50300 ssh2'],
  ['09:41:55', 'Failed password for test from 192.0.2.77 port 33012 ssh2']
].map(l => `Dec  8 ${l[0]} srv1 sshd[${1000 + Math.floor(Math.random() * 900)}]: ${l[1]}`).join('\n');
function freshFS() {
  return D({
    home: D({ student: D({
      'notes.txt': F('আজকের কাজ:\n- ufw চালু করা\n- SSH কী সেটআপ\n- nginx লগ দেখা'),
      lab: D({ 'r1.cfg': F('hostname R1\ninterface g0/0/0\n ip address 10.10.99.1 255.255.255.0\n!\nline vty 0 4\n transport input ssh'), 'r2.cfg': F('hostname R2\ninterface g0/0/0\n ip address 10.10.99.2 255.255.255.0'), 'sw1.cfg': F('hostname SW1\nvlan 10\n name SALES') }, '755', 'student'),
      '.ssh': D({ authorized_keys: F('ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... student@laptop', '600') }, '700', 'student')
    }, '750', 'student') }),
    etc: D({ hostname: F('srv1', '644', 'root'), passwd: F('root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nstudent:x:1000:1000:Student:/home/student:/bin/bash', '644', 'root'), shadow: F('root:$y$j9T$…:20430:0:99999:7:::\nstudent:$y$j9T$…:20430:0:99999:7:::', '640', 'root'),
      ssh: D({ sshd_config: F('Port 22\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes', '644', 'root') }) }),
    var: D({ log: D({ 'auth.log': F(authLog, '640', 'root'), syslog: F('Dec  8 09:00:01 srv1 systemd[1]: Started nginx.service\nDec  8 09:00:02 srv1 kernel: [UFW BLOCK] IN=eth0 SRC=203.0.113.50 DST=192.168.56.10 PROTO=TCP DPT=3306', '640', 'root') }),
      www: D({ html: D({ 'index.html': F('<h1>srv1 কাজ করছে</h1>', '644', 'root') }) }) }),
    tmp: D({}, '777')
  });
}
let FS = store.get('fs', null) || freshFS(), cwd = '/home/student', hist = [];
const term = document.getElementById('term'), tin = document.getElementById('tin'), explain = document.getElementById('explain'), prompt = document.getElementById('prompt');
function norm(p) {
  if (!p || p === '~') p = '/home/student'; else if (p.startsWith('~/')) p = '/home/student/' + p.slice(2);
  if (!p.startsWith('/')) p = cwd + '/' + p;
  const out = []; p.split('/').forEach(s => { if (!s || s === '.') return; if (s === '..') out.pop(); else out.push(s); });
  return '/' + out.join('/');
}
function node(p) { let n = FS; for (const s of norm(p).split('/').filter(Boolean)) { if (n.t !== 'd' || !n.children[s]) return null; n = n.children[s]; } return n; }
function parent(p) { const a = norm(p).split('/').filter(Boolean); const name = a.pop(); return [node('/' + a.join('/')), name]; }
function canRead(n, u) { if (u === 'root') return true; const m = n.mode; return n.owner === u ? +m[0] & 4 : +m[2] & 4; }
function canExec(n, u) { if (u === 'root') return true; const m = n.mode; return n.owner === u ? +m[0] & 1 : +m[2] & 1; }
function canWrite(n, u) { if (u === 'root') return true; const m = n.mode; return n.owner === u ? +m[0] & 2 : +m[2] & 2; }
const sym = (n) => (n.t === 'd' ? 'd' : '-') + n.mode.split('').map(d => ((+d & 4) ? 'r' : '-') + ((+d & 2) ? 'w' : '-') + ((+d & 1) ? 'x' : '-')).join('');
function tokenize(s) {
  const out = []; let cur = '', q = null, any = false;
  for (const ch of s) {
    if (q) { if (ch === q) q = null; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; any = true; continue; }
    if (/\s/.test(ch)) { if (cur || any) out.push(cur); cur = ''; any = false; continue; }
    if (ch === '|' || ch === '>') { if (cur || any) out.push(cur); cur = ''; any = false; if (ch === '>' && out[out.length - 1] === '>') out[out.length - 1] = '>>'; else out.push(ch); continue; }
    cur += ch;
  }
  if (cur || any) out.push(cur);
  return out;
}
const EXPL = {
  ls: 'ফোল্ডারের ভেতরের তালিকা। -l দিলে পারমিশন, মালিক, সাইজ; -a দিলে লুকানো (. দিয়ে শুরু) ফাইলও।', pwd: 'এখন কোন ফোল্ডারে আছেন (print working directory)।', cd: 'ফোল্ডার বদল। cd .. = এক ধাপ ওপরে, cd ~ = নিজের হোম।',
  cat: 'ফাইলের পুরো লেখা দেখায়। বড় ফাইলে less বা head/tail ভালো।', head: 'ফাইলের শুরুর লাইন (ডিফল্ট ১০টা)। -n 3 দিলে ৩টা।', tail: 'ফাইলের শেষের লাইন — লগ দেখতে সবচেয়ে বেশি লাগে। বাস্তবে tail -f দিয়ে লাইভ দেখা যায়।',
  grep: 'লেখা খোঁজে। -i বড়-ছোট হাতের অক্ষর উপেক্ষা, -c শুধু সংখ্যা, -v উল্টো (যেগুলো মেলে না), -n লাইন নম্বর। নিরাপত্তায় লগ ঘাঁটার প্রধান অস্ত্র।',
  wc: 'গণনা। -l = লাইন সংখ্যা। অন্য কমান্ডের আউটপুট পাইপ (|) দিয়ে পাঠিয়ে গোনা যায়।', whoami: 'কোন ইউজার হিসেবে আছেন।', id: 'ইউজার ID, গ্রুপ — পারমিশন বোঝার জন্য জরুরি। sudo গ্রুপে থাকলে অ্যাডমিন কাজ করতে পারবেন।',
  chmod: 'পারমিশন বদল। তিন অঙ্ক = মালিক/গ্রুপ/অন্যরা; r=4, w=2, x=1। 644 = মালিক পড়া-লেখা, বাকিরা শুধু পড়া। নিচের ক্যালকুলেটর দেখুন।',
  sudo: 'একটা কমান্ড রুট (সর্বোচ্চ ক্ষমতা) হিসেবে চালানো। প্রতিটা sudo লগে থাকে। সবসময় রুট হয়ে থাকবেন না।', ip: 'নেটওয়ার্ক তথ্য: ip a = ইন্টারফেস ও IP, ip r = রাউটিং টেবিল (ডিফল্ট গেটওয়ে)। পুরনো ifconfig/route-এর বদলি।',
  ss: 'কোন পোর্টে কোন প্রোগ্রাম শুনছে। -t TCP, -u UDP, -l listening, -n নম্বর, -p প্রসেস। "আমার সার্ভারে কী খোলা আছে" জানার প্রথম কমান্ড।',
  ps: 'চলমান প্রসেস। ps aux সব দেখায়: কোন ইউজার, CPU/মেমরি, কমান্ড।', systemctl: 'সার্ভিস নিয়ন্ত্রণ: status/start/stop/restart/enable। systemd সার্ভিস ম্যানেজার।',
  journalctl: 'systemd-এর লগ। -u ssh = শুধু ssh সার্ভিস, -n 20 = শেষ ২০টা, -f = লাইভ।', ping: 'ICMP দিয়ে পৌঁছানো যায় কি না। Linux-এ থামাতে -c সংখ্যা দিন।',
  awk: "কলাম কেটে নেওয়া: awk '{print $11}' = প্রতিটা লাইনের ১১তম শব্দ। লগ থেকে IP বের করতে খুব কাজের।", sort: 'সাজানো। -n সংখ্যা হিসেবে, -r উল্টো। uniq-এর আগে sort লাগে।', uniq: 'পরপর একই লাইন একবার। -c দিলে কতবার এসেছে তার সংখ্যা — "কোন IP সবচেয়ে বেশি" বের করার কৌশল।',
  mkdir: 'নতুন ফোল্ডার।', touch: 'খালি ফাইল বানানো (বা সময় আপডেট)।', echo: 'লেখা দেখানো; > দিয়ে ফাইলে লেখা (আগেরটা মুছে), >> দিয়ে শেষে যোগ।', ufw: 'Ubuntu-র সহজ ফায়ারওয়াল। status, allow, deny, enable।',
  df: 'ডিস্কে কতটা জায়গা। -h মানুষের পড়ার মতো (G, M)।', free: 'RAM কতটা খালি।', uname: 'কার্নেল ও সিস্টেমের তথ্য।', hostname: 'সার্ভারের নাম।', find: 'ফাইল খোঁজা: find / -name "*.cfg"।', history: 'আগে কী কী কমান্ড দিয়েছেন।', man: 'ম্যানুয়াল — আসল Linux-এ যেকোনো কমান্ডের পূর্ণ ডকুমেন্ট।', clear: 'স্ক্রিন পরিষ্কার।', reset: 'ল্যাবের ফাইল সিস্টেম শুরুর অবস্থায় ফেরত।'
};
function run(line) {
  const toks = tokenize(line.trim()); if (!toks.length) return [];
  const segs = [[]]; let redir = null;
  for (let i = 0; i < toks.length; i++) { if (toks[i] === '|') segs.push([]); else if (toks[i] === '>' || toks[i] === '>>') { redir = [toks[i], toks[i + 1]]; i++; } else segs[segs.length - 1].push(toks[i]); }
  let input = null, out = [];
  for (const seg of segs) { out = exec(seg, input); input = out; if (out.err) break; }
  if (redir && !out.err) {
    const [pn, name] = parent(redir[1]); const user = segs[0][0] === 'sudo' ? 'root' : 'student';
    if (!pn || pn.t !== 'd') return ['bash: ' + redir[1] + ': No such file or directory'];
    const ex = pn.children[name];
    if (ex ? !canWrite(ex, user) : !canWrite(pn, user)) return ['bash: ' + redir[1] + ': Permission denied'];
    const text = out.join('\n');
    if (ex && redir[0] === '>>') ex.content += (ex.content ? '\n' : '') + text; else pn.children[name] = F(text, '644', user);
    save(); return [];
  }
  return out;
}
function err(s) { const a = [s]; a.err = true; return a; }
function readFile(p, user, cmd) {
  const n = node(p); if (!n) return err(`${cmd}: ${p}: No such file or directory`);
  if (n.t === 'd') return err(`${cmd}: ${p}: Is a directory`);
  if (!canRead(n, user)) return err(`${cmd}: ${p}: Permission denied`);
  return n.content.split('\n');
}
function exec(argv, input) {
  let user = 'student';
  if (argv[0] === 'sudo') { user = 'root'; argv = argv.slice(1); if (!argv.length) return err('usage: sudo command'); }
  const [cmd, ...a] = argv, flags = a.filter(x => /^-/.test(x)).join(''), args = a.filter(x => !/^-/.test(x));
  explain.innerHTML = EXPL[cmd] ? `<b>${esc(cmd)}</b> — ${esc(EXPL[cmd])}` : explain.innerHTML;
  switch (cmd) {
    case 'help': return ['চলে এমন কমান্ড: ls cd pwd cat head tail grep wc awk sort uniq whoami id hostname uname', 'chmod mkdir touch echo find sudo ip ss ps systemctl journalctl ufw ping df free history man clear reset', 'পাইপ | আর রিডাইরেক্ট > >> কাজ করে। উদাহরণ: sudo grep Failed /var/log/auth.log | wc -l'];
    case 'pwd': return [cwd];
    case 'whoami': return [user];
    case 'id': return user === 'root' ? ['uid=0(root) gid=0(root) groups=0(root)'] : ['uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)'];
    case 'hostname': return ['srv1'];
    case 'uname': return [/a/.test(flags) ? 'Linux srv1 6.8.0-49-generic #49-Ubuntu SMP x86_64 GNU/Linux' : 'Linux'];
    case 'cd': { const p = norm(args[0] || '~'), n = node(p); if (!n) return err(`bash: cd: ${args[0]}: No such file or directory`); if (n.t !== 'd') return err(`bash: cd: ${args[0]}: Not a directory`); if (!canExec(n, user)) return err(`bash: cd: ${args[0]}: Permission denied`); cwd = p; return []; }
    case 'ls': {
      const p = norm(args[0] || '.'), n = node(p); if (!n) return err(`ls: cannot access '${args[0]}': No such file or directory`);
      if (n.t === 'f') return [/l/.test(flags) ? `${sym(n)} 1 ${n.owner} ${n.owner} ${String(n.content.length).padStart(5)} ${now} ${args[0]}` : args[0]];
      if (!canRead(n, user)) return err(`ls: cannot open directory '${args[0] || '.'}': Permission denied`);
      let names = Object.keys(n.children).sort(); if (!/a/.test(flags)) names = names.filter(x => !x.startsWith('.')); else names = ['.', '..', ...names];
      if (!/l/.test(flags)) return names;
      return ['total ' + names.length * 4, ...names.map(x => { const c = x === '.' || x === '..' ? n : n.children[x]; return `${sym(c)} ${c.t === 'd' ? 2 : 1} ${c.owner.padEnd(8)} ${c.owner.padEnd(8)} ${String(c.t === 'd' ? 4096 : c.content.length).padStart(5)} ${now} ${x}`; })];
    }
    case 'cat': { if (!args.length) return input || []; let o = []; for (const f of args) { const r = readFile(f, user, 'cat'); if (r.err) return r; o = o.concat(r); } return o; }
    case 'head': case 'tail': {
      const ni = a.indexOf('-n'), k = ni >= 0 ? parseInt(a[ni + 1], 10) || 10 : 10, files = args.filter(x => !(ni >= 0 && x === a[ni + 1]));
      const src = files.length ? readFile(files[0], user, cmd) : (input || []); if (src.err) return src;
      return cmd === 'head' ? src.slice(0, k) : src.slice(-k);
    }
    case 'grep': {
      if (!args.length) return err('usage: grep [-icvn] PATTERN [FILE]');
      const pat = args[0], src = args[1] ? readFile(args[1], user, 'grep') : (input || []); if (src.err) return src;
      const i = /i/.test(flags), m = src.map((l, k) => [l, k + 1]).filter(([l]) => { const h = i ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat); return /v/.test(flags) ? !h : h; });
      if (/c/.test(flags)) return [String(m.length)];
      return m.map(([l, k]) => (/n/.test(flags) ? k + ':' : '') + l);
    }
    case 'wc': { const src = args[0] ? readFile(args[0], user, 'wc') : (input || []); if (src.err) return src; return [String(src.length) + (args[0] ? ' ' + args[0] : '')]; }
    case 'awk': { const prog = args[0] || '', mm = prog.match(/print\s+\$(\d+)/); if (!mm) return err("এই ল্যাবে শুধু awk '{print $N}' চলে"); const src = args[1] ? readFile(args[1], user, 'awk') : (input || []); if (src.err) return src; return src.map(l => l.trim().split(/\s+/)[+mm[1] - 1] || ''); }
    case 'sort': { const src = (input || []).slice(); if (/n/.test(flags)) src.sort((x, y) => parseFloat(x) - parseFloat(y)); else src.sort(); if (/r/.test(flags)) src.reverse(); return src; }
    case 'uniq': { const src = input || [], o = []; src.forEach(l => { const last = o[o.length - 1]; if (last && last.v === l) last.n++; else o.push({ v: l, n: 1 }); }); return o.map(x => /c/.test(flags) ? String(x.n).padStart(7) + ' ' + x.v : x.v); }
    case 'echo': return [args.join(' ')];
    case 'mkdir': case 'touch': {
      if (!args[0]) return err(cmd + ': missing operand'); const [pn, name] = parent(args[0]);
      if (!pn || pn.t !== 'd') return err(`${cmd}: cannot create '${args[0]}': No such file or directory`);
      if (pn.children[name]) return cmd === 'mkdir' ? err(`mkdir: cannot create directory '${args[0]}': File exists`) : [];
      if (!canWrite(pn, user)) return err(`${cmd}: cannot create '${args[0]}': Permission denied`);
      pn.children[name] = cmd === 'mkdir' ? D({}, '755', user) : F('', '644', user); save(); return [];
    }
    case 'chmod': {
      const [mode, f] = args; if (!/^[0-7]{3}$/.test(mode || '')) return err('এই ল্যাবে সংখ্যা দিয়ে দিন, যেমন: chmod 600 notes.txt');
      const n = node(f); if (!n) return err(`chmod: cannot access '${f}': No such file or directory`);
      if (user !== 'root' && n.owner !== user) return err(`chmod: changing permissions of '${f}': Operation not permitted`);
      n.mode = mode; save(); return [];
    }
    case 'find': { const name = (a[a.indexOf('-name') + 1] || '').replace(/\*/g, ''), o = []; (function walk(n, p) { if (n.t === 'd') { if (!canRead(n, user)) { o.push(`find: '${p}': Permission denied`); return; } Object.entries(n.children).forEach(([k, c]) => { const cp = (p === '/' ? '' : p) + '/' + k; if (k.includes(name)) o.push(cp); walk(c, cp); }); } })(node(args[0] || '.'), norm(args[0] || '.')); return o; }
    case 'ip': {
      if (/^r/.test(args[0] || '')) return ['default via 192.168.56.1 dev eth0 proto static', '192.168.56.0/24 dev eth0 proto kernel scope link src 192.168.56.10'];
      if (/^a/.test(args[0] || '')) return ['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN', '    inet 127.0.0.1/8 scope host lo', '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP', '    link/ether 08:00:27:3a:5c:10 brd ff:ff:ff:ff:ff:ff', '    inet 192.168.56.10/24 brd 192.168.56.255 scope global eth0', '    inet6 fe80::a00:27ff:fe3a:5c10/64 scope link'];
      return err('ব্যবহার: ip a  অথবা  ip r');
    }
    case 'ss': return ['Netid State  Local Address:Port  Process', 'tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=812))', 'tcp   LISTEN 0.0.0.0:80          users:(("nginx",pid=901))', 'tcp   LISTEN 127.0.0.1:3306      users:(("mysqld",pid=955))', 'udp   UNCONN 127.0.0.53:53       users:(("systemd-resolve",pid=540))'];
    case 'ps': return ['USER       PID %CPU %MEM COMMAND', 'root         1  0.0  0.3 /sbin/init', 'root       812  0.0  0.2 sshd: /usr/sbin/sshd -D', 'root       901  0.0  0.1 nginx: master process', 'www-data   902  0.0  0.2 nginx: worker process', 'mysql      955  0.3  4.1 /usr/sbin/mysqld', 'student   1310  0.0  0.1 -bash'];
    case 'systemctl': { const svc = args[1] || args[0] || 'nginx'; return [`● ${svc}.service - ${svc}`, `     Loaded: loaded (/lib/systemd/system/${svc}.service; enabled)`, '     Active: active (running) since Mon 2026-12-08 09:00:01 +06', '   Main PID: ' + (svc.startsWith('ssh') ? 812 : 901)]; }
    case 'journalctl': return user === 'root' ? readFile('/var/log/auth.log', 'root', 'journalctl').slice(-5) : err('Hint: অন্যদের লগ দেখতে sudo লাগবে (বা adm/systemd-journal গ্রুপ)।');
    case 'ufw': return user === 'root' ? ['Status: active', '', 'To            Action      From', '--            ------      ----', '22/tcp        ALLOW       192.168.56.0/24', '80/tcp        ALLOW       Anywhere'] : err('ERROR: You need to be root to run this script');
    case 'ping': { const h = args[args.length - 1] || 'localhost', k = parseInt(a[a.indexOf('-c') + 1], 10) || 4, o = [`PING ${h} 56(84) bytes of data.`]; for (let i = 1; i <= Math.min(k, 6); i++) o.push(`64 bytes from ${h}: icmp_seq=${i} ttl=64 time=0.${300 + i * 17} ms`); o.push('', `--- ${h} ping statistics ---`, `${k} packets transmitted, ${k} received, 0% packet loss`); return o; }
    case 'df': return ['Filesystem  Size  Used Avail Use% Mounted on', '/dev/sda2    25G  6.1G   18G  26% /'];
    case 'free': return ['        total   used   free  shared  available', 'Mem:    1.9Gi  612Mi  901Mi  12Mi   1.2Gi'];
    case 'history': return hist.map((h, i) => String(i + 1).padStart(4) + '  ' + h);
    case 'man': return [args[0] && EXPL[args[0]] ? args[0] + ': ' + EXPL[args[0]] : 'আসল Linux-এ man ' + (args[0] || 'ls') + ' পূর্ণ ম্যানুয়াল খোলে (q চাপলে বের হয়)।'];
    case 'clear': term.innerHTML = ''; return [];
    case 'reset': FS = freshFS(); cwd = '/home/student'; save(); return ['ল্যাব রিসেট হয়েছে।'];
    default: return err(`${cmd}: command not found  (help লিখে তালিকা দেখুন)`);
  }
}
function save() { store.set('fs', FS); }
function print(text, cls) { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = text; term.appendChild(d); }
function setPrompt() { prompt.textContent = `student@srv1:${cwd.replace('/home/student', '~')}$`; }
const TASKS = [
  ['আপনি কে আর কোন গ্রুপে আছেন দেখুন', h => /^(whoami|id)\b/.test(h)],
  ['নিজের সার্ভারের IP আর ডিফল্ট গেটওয়ে বের করুন', h => /^ip (a|r)/.test(h)],
  ['কোন কোন পোর্ট খোলা (listening) আছে দেখুন', h => /^(sudo )?ss\b/.test(h)],
  ['/var/log/auth.log পড়ার চেষ্টা করুন — কেন হয় না? তারপর sudo দিয়ে', h => /^sudo (cat|tail|head|grep).*auth\.log/.test(h)],
  ['কতবার ব্যর্থ লগইন হয়েছে গুনুন (grep + -c বা wc -l)', h => /grep.*Failed.*auth\.log/.test(h) && (/-c/.test(h) || /wc -l/.test(h))],
  ['কোন IP সবচেয়ে বেশি চেষ্টা করেছে বের করুন (awk + sort + uniq -c)', h => /Failed/.test(h) && /awk/.test(h) && /uniq -c/.test(h)],
  ['notes.txt-কে শুধু নিজের পড়া-লেখার যোগ্য করুন', () => { const n = node('/home/student/notes.txt'); return n && n.mode === '600'; }],
  ['lab ফোল্ডারে কয়টা কনফিগ ফাইল গুনুন', h => /ls.*lab.*\|\s*wc -l/.test(h)],
  ['কোন কনফিগে SSH ছাড়া অন্য কিছু নিষেধ আছে খুঁজুন (grep transport)', h => /grep.*transport/.test(h)],
  ['backup ফোল্ডার বানিয়ে তাতে নিজের নামে একটা ফাইল লিখুন (echo … > backup/…)', () => { const n = node('/home/student/backup'); return n && n.t === 'd' && Object.keys(n.children).length > 0; }]
];
let done = new Set(store.get('tasks', []));
function renderTasks() {
  document.getElementById('tasks').innerHTML = TASKS.map((t, i) => `<li class="${done.has(i) ? 'ok' : ''}">${esc(t[0])}</li>`).join('');
  document.getElementById('tprog').textContent = `${UI.bn(done.size)}/${UI.bn(TASKS.length)}`;
}
function checkTasks(h) { TASKS.forEach((t, i) => { if (!done.has(i)) { try { if (t[1](h)) done.add(i); } catch (e) {} } }); store.set('tasks', [...done]); renderTasks(); }
let hi = -1;
document.getElementById('tform').addEventListener('submit', e => {
  e.preventDefault(); const line = tin.value; tin.value = ''; hi = -1;
  print(prompt.textContent + ' ' + line, 'cmd');
  if (line.trim()) hist.push(line.trim());
  const out = run(line); out.forEach(l => print(l, out.err ? 'er' : ''));
  setPrompt(); checkTasks(line.trim()); term.scrollTop = term.scrollHeight;
});
tin.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); tin.value = hist[hi]; }
  if (e.key === 'ArrowDown' && hi >= 0) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ''; if (hi >= hist.length) hi = -1; }
});
document.querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => { tin.value = b.dataset.try; tin.focus(); }));
document.getElementById('tReset').addEventListener('click', () => { FS = freshFS(); cwd = '/home/student'; done = new Set(); store.set('tasks', []); save(); term.innerHTML = ''; print('ল্যাব রিসেট। help লিখে শুরু করুন।', 'sys'); setPrompt(); renderTasks(); });
print('srv1 ল্যাব টার্মিনাল — আসল Ubuntu-র মতো আচরণ করে (সীমিত কমান্ড)। help লিখুন।', 'sys');
setPrompt(); renderTasks();

/* ---------------- chmod calculator ---------------- */
const grid = document.getElementById('perm');
const who = ['মালিক (u)', 'গ্রুপ (g)', 'অন্যরা (o)'], bits = [['r', 4, 'পড়া'], ['w', 2, 'লেখা'], ['x', 1, 'চালানো/ঢোকা']];
grid.innerHTML = '<span></span>' + bits.map(b => `<b>${b[0]} = ${b[1]}<small>${b[2]}</small></b>`).join('') + who.map((w, i) => `<span>${w}</span>` + bits.map(b => `<label><input type="checkbox" data-w="${i}" data-v="${b[1]}"><span class="sr">${w} ${b[2]}</span></label>`).join('')).join('');
const oct = document.getElementById('oct');
function fromBoxes() {
  const d = [0, 0, 0]; grid.querySelectorAll('input').forEach(c => { if (c.checked) d[+c.dataset.w] += +c.dataset.v; });
  oct.value = d.join(''); showPerm(d);
}
function showPerm(d) {
  const s = d.map(x => ((x & 4) ? 'r' : '-') + ((x & 2) ? 'w' : '-') + ((x & 1) ? 'x' : '-')).join('');
  const warn = d[2] & 2 ? '<p class="note warn">⚠ "অন্যরা" লিখতে পারে — প্রায় কখনো ঠিক নয়।</p>' : '';
  const use = { '600': 'ব্যক্তিগত ফাইল, SSH প্রাইভেট কী, পাসওয়ার্ড ফাইল', '644': 'সাধারণ ফাইল, ওয়েব পেজ, কনফিগ', '700': 'ব্যক্তিগত ফোল্ডার, ~/.ssh', '755': 'সাধারণ ফোল্ডার, স্ক্রিপ্ট/প্রোগ্রাম', '640': 'লগ ফাইল (গ্রুপ পড়তে পারে)', '400': 'শুধু পড়া — যেমন AWS .pem কী', '777': 'বিপজ্জনক — যে কেউ সব পারে' }[d.join('')] || '';
  document.getElementById('permOut').innerHTML = `<p class="big m">-${s}</p><p class="m">chmod ${d.join('')} ফাইল   ·   chmod u=${s.slice(0, 3).replace(/-/g, '')},g=${s.slice(3, 6).replace(/-/g, '')},o=${s.slice(6).replace(/-/g, '')} ফাইল</p>${use ? `<p>সাধারণ ব্যবহার: <b>${use}</b></p>` : ''}${warn}`;
}
function fromOct() { const v = oct.value.replace(/[^0-7]/g, '').slice(0, 3).padEnd(3, '0'), d = v.split('').map(Number); grid.querySelectorAll('input').forEach(c => { c.checked = !!(d[+c.dataset.w] & +c.dataset.v); }); showPerm(d); }
grid.addEventListener('change', fromBoxes); oct.addEventListener('input', fromOct);
oct.value = '644'; fromOct();
}
