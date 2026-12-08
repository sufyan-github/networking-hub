{
const { esc, code } = UI;
const C = { atk: '#ff5a5a', ok: '#9be023', req: '#47b9ec', alert: '#ffd54a', mail: '#ce93d8' };
/* ---------------- topology with zones ---------------- */
const TOPO = { zones: [
  { x: -10, z: 1, w: 5, d: 10, color: 0x8e2c22 },   // internet
  { x: -2, z: -6, w: 7, d: 5, color: 0xb87a1d },    // DMZ
  { x: 5.5, z: 4.5, w: 9, d: 6.5, color: 0x1d6f99 }, // LAN
  { x: 6.5, z: -2.5, w: 7, d: 3.5, color: 0x2f6e4f } // servers
], nodes: [
  { id: 'Attacker', type: 'attacker', x: -11, z: 4, sub: 'ইন্টারনেট' },
  { id: 'Internet', type: 'cloud', x: -10, z: -1.5, sub: '' },
  { id: 'EdgeFW', type: 'firewall', x: -5.5, z: 0, sub: 'NGFW · IPS' },
  { id: 'DMZsw', type: 'switch', x: -2, z: -4.5, sub: 'DMZ' },
  { id: 'Web', type: 'server', x: -4, z: -7.2, sub: 'ওয়েব (DMZ)' },
  { id: 'Mail', type: 'mail', x: 0, z: -7.2, sub: 'মেইল (DMZ)' },
  { id: 'Core', type: 'l3', x: 0, z: 1.5, sub: 'কোর · ACL' },
  { id: 'AccSW', type: 'switch', x: 4, z: 4, sub: 'অ্যাক্সেস সুইচ' },
  { id: 'PC1', type: 'pc', x: 2, z: 7, sub: 'ইউজার' },
  { id: 'AP', type: 'ap', x: 6.5, z: 2.2, sub: 'Wi-Fi' },
  { id: 'Laptop', type: 'laptop', x: 6, z: 7, sub: 'Wi-Fi ইউজার' },
  { id: 'Insider', type: 'attacker', x: 9.3, z: 5.5, sub: 'ভেতরের আক্রমণকারী' },
  { id: 'DC', type: 'server', x: 4.5, z: -2.5, sub: 'ফাইল/AD সার্ভার' },
  { id: 'SIEM', type: 'server', x: 8.5, z: -2.5, sub: 'SIEM · Syslog' }
], links: [['Attacker', 'Internet'], ['Internet', 'EdgeFW'], ['EdgeFW', 'DMZsw'], ['DMZsw', 'Web'], ['DMZsw', 'Mail'], ['EdgeFW', 'Core'], ['Core', 'AccSW'], ['AccSW', 'PC1'], ['AccSW', 'AP'], ['AP', 'Laptop', '', 2], ['AccSW', 'Insider'], ['Core', 'DC'], ['Core', 'SIEM']] };

/* attack template: how → impact → detect → prevent */
function A(d) {
  return { ...d, steps: [
    { title: 'আক্রমণ কীভাবে হয়', body: d.how, run: d.howAnim },
    { title: 'ক্ষতি ও লক্ষণ', body: d.impact, run: d.impactAnim || (async G => { G.mark(d.victim, '⚠ ক্ষতিগ্রস্ত', '#c62828'); await G.sleep(300); }) },
    { title: 'কীভাবে ধরবেন', body: d.detect + code(d.detectCmd), run: async G => { G.flash(d.sensor || d.victim, '#ffd54a'); await G.fly(d.sensor || d.victim, 'SIEM', { label: '⚠ অ্যালার্ট', color: C.alert }); G.setSub('SIEM', d.alertText || 'অ্যালার্ট!'); } },
    { title: 'প্রতিরোধ', body: d.prevent + code(d.cfg), run: d.blockAnim }
  ] };
}
const ATT = [
A({ id: 'macflood', group: 'L2', name: 'MAC ফ্লাডিং (CAM টেবিল ভরে ফেলা)', layer: 'লেয়ার ২', victim: 'AccSW', sensor: 'AccSW', pt: 'আংশিক (port security পুরো)', alertText: 'PSECURE_VIOLATION',
  how: '<p>আক্রমণকারী সেকেন্ডে হাজার হাজার <b>নকল উৎস MAC</b> দিয়ে ফ্রেম পাঠায়। সুইচের MAC টেবিল (CAM) সীমিত — ভরে গেলে নতুন গন্তব্য সে আর চেনে না।</p>',
  howAnim: async G => { for (let i = 0; i < 5; i++) G.fly('Insider', 'AccSW', { label: 'src MAC ' + (1000 + i * 137).toString(16), color: C.atk, dur: 0.5 }).catch(() => {}), await G.sleep(220); await G.sleep(700); G.setSub('AccSW', 'CAM টেবিল ১০০% ভরা'); },
  impact: '<p>টেবিল ভরা সুইচ অজানা ইউনিকাস্ট <b>সব পোর্টে পাঠায়</b> — হাবের মতো। এখন PC1-এর ট্রাফিক আক্রমণকারীও পায়, পাসওয়ার্ড শুঁকে নিতে পারে। লক্ষণ: নেটওয়ার্ক ধীর, CPU বেশি, MAC টেবিলে এক পোর্টে হাজারো MAC।</p>',
  impactAnim: async G => { await G.fly('PC1', 'AccSW', { label: 'PC1 → DC', color: C.req }); await G.all([G.fly('AccSW', 'Core', { label: 'flood', color: C.req }), G.fly('AccSW', 'Insider', { label: 'কপি পেল!', color: C.atk }), G.fly('AccSW', 'AP', { label: 'flood', color: C.req })]); },
  detect: '<p>এক পোর্টে অস্বাভাবিক সংখ্যক MAC, বা port security violation লগ।</p>', detectCmd: 'show mac address-table count\nshow mac address-table interface fa0/24\nshow port-security interface fa0/24\nshow logging | include PSECURE',
  prevent: '<p><b>Port security</b>: প্রতিটা অ্যাক্সেস পোর্টে সর্বোচ্চ ১–২টা MAC। বেশি এলে ফ্রেম ফেলে দেয় বা পোর্ট বন্ধ। আরও ভালো: <b>802.1X</b> — অনুমোদিত ডিভাইস ছাড়া পোর্টই খোলে না।</p>',
  cfg: 'interface range fa0/1 - 24\n switchport mode access\n switchport port-security\n switchport port-security maximum 2\n switchport port-security mac-address sticky\n switchport port-security violation restrict\n!\nerrdisable recovery cause psecure-violation\nerrdisable recovery interval 300',
  blockAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'নকল MAC #3', color: C.atk, stopAt: 0.85 }); G.mark('AccSW', '✕ port security: ফেলে দিলাম', '#2e7d32'); } }),
A({ id: 'arp', group: 'L2', name: 'ARP স্পুফিং / ম্যান-ইন-দ্য-মিডল', layer: 'লেয়ার ২', victim: 'PC1', sensor: 'AccSW', pt: 'হ্যাঁ (DAI)', alertText: 'DAI: Invalid ARP',
  how: '<p>আক্রমণকারী PC1-কে বলে "গেটওয়ের (.1) MAC আমার", আর গেটওয়েকে বলে "PC1-এর MAC আমার" — <b>মিথ্যা ARP উত্তর</b>। ARP-এ যাচাই নেই, তাই দুজনই বিশ্বাস করে।</p>',
  howAnim: async G => { await G.all([G.fly('Insider', 'PC1', { label: 'আমি .1 (গেটওয়ে)', color: C.atk }), G.fly('Insider', 'Core', { label: 'আমি PC1', color: C.atk })]); G.setSub('PC1', 'ARP: .1 → আক্রমণকারীর MAC'); },
  impact: '<p>PC1-এর সব ট্রাফিক আগে আক্রমণকারীর কাছে যায়, তারপর আসল গেটওয়েতে — PC1 কিছুই টের পায় না। পাসওয়ার্ড, কুকি চুরি; HTTP পেজে কোড ঢোকানো।</p>',
  impactAnim: async G => { await G.fly('PC1', 'Insider', { label: 'লগইন তথ্য', color: C.req, path: ['PC1', 'AccSW', 'Insider'] }); G.mark('Insider', '👁 পড়ে নিল', '#c62828'); await G.fly('Insider', 'Core', { label: 'ফরওয়ার্ড', color: C.req, path: ['Insider', 'AccSW', 'Core'] }); },
  detect: '<p>গেটওয়ের MAC হঠাৎ বদলানো, একই MAC অনেক IP দাবি করছে, DAI ড্রপ লগ। PC-তে <code>arp -a</code>-য় গেটওয়ের MAC আর আক্রমণকারীর MAC এক।</p>', detectCmd: 'show ip arp inspection statistics vlan 10\nshow logging | include DHCP_SNOOPING|ARP\n! PC\narp -a',
  prevent: '<p><b>DHCP snooping</b> একটা তালিকা বানায় (কোন পোর্টে কোন MAC-কে কোন IP দেওয়া হয়েছে)। <b>Dynamic ARP Inspection</b> প্রতিটা ARP এই তালিকার সাথে মেলায় — মিথ্যা হলে ফেলে দেয়। স্ট্যাটিক IP-র ডিভাইসের জন্য ARP ACL। সাথে HTTPS ব্যবহারে চুরি করা ডেটা পড়া যায় না।</p>',
  cfg: 'ip dhcp snooping\nip dhcp snooping vlan 10,20\nno ip dhcp snooping information option\nip arp inspection vlan 10,20\nip arp inspection validate src-mac dst-mac ip\ninterface g0/1\n description Uplink-to-Core\n ip dhcp snooping trust\n ip arp inspection trust',
  blockAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'আমি .1 (মিথ্যা)', color: C.atk, stopAt: 0.85 }); G.mark('AccSW', '✕ DAI: binding মেলেনি', '#2e7d32'); } }),
A({ id: 'dhcp', group: 'L2', name: 'DHCP স্টারভেশন ও নকল DHCP সার্ভার', layer: 'লেয়ার ২/৭', victim: 'PC1', sensor: 'AccSW', pt: 'হ্যাঁ (DHCP snooping)', alertText: 'DHCP_SNOOPING_UNTRUSTED',
  how: '<p>প্রথমে হাজারো নকল MAC দিয়ে DHCP Discover পাঠিয়ে আসল সার্ভারের সব IP দখল (starvation)। তারপর নিজেই DHCP সার্ভার সাজে।</p>',
  howAnim: async G => { for (let i = 0; i < 4; i++) G.fly('Insider', 'Core', { label: 'DISCOVER (নকল MAC)', color: C.atk, dur: 0.7 }).catch(() => {}), await G.sleep(260); await G.sleep(800); G.setSub('Core', 'DHCP পুল শেষ'); },
  impact: '<p>নতুন PC আসল সার্ভার থেকে কিছু পায় না, পায় আক্রমণকারীর Offer — গেটওয়ে আর DNS হিসেবে আক্রমণকারীর IP। এখন সব ট্রাফিক আর DNS তার নিয়ন্ত্রণে (MITM, নকল ওয়েবসাইট)।</p>',
  impactAnim: async G => { await G.fly('PC1', 'AccSW', { label: 'DISCOVER', color: C.req }); await G.fly('Insider', 'PC1', { label: 'OFFER: GW/DNS = আমি', color: C.atk }); G.setSub('PC1', 'গেটওয়ে = আক্রমণকারী!'); },
  detect: '<p>DHCP পুল হঠাৎ ভরে যাওয়া, অচেনা DHCP সার্ভারের ঠিকানা (ipconfig /all-এ "DHCP Server"), snooping লগ।</p>', detectCmd: 'show ip dhcp pool\nshow ip dhcp snooping statistics\nshow ip dhcp snooping binding',
  prevent: '<p><b>DHCP snooping</b>: শুধু আপলিংক (trusted) পোর্ট থেকে Offer/Ack চলবে — অ্যাক্সেস পোর্ট থেকে সার্ভারের বার্তা ফেলে দেয়। <b>Rate limit</b> দিয়ে Discover বন্যা ঠেকায়, port security নকল MAC।</p>',
  cfg: 'ip dhcp snooping\nip dhcp snooping vlan 10\ninterface g0/1\n ip dhcp snooping trust\ninterface range fa0/1 - 24\n ip dhcp snooping limit rate 10\n switchport port-security maximum 2',
  blockAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'OFFER (নকল)', color: C.atk, stopAt: 0.85 }); G.mark('AccSW', '✕ untrusted পোর্টে Offer নিষেধ', '#2e7d32'); } }),
A({ id: 'vlanhop', group: 'L2', name: 'VLAN হপিং (DTP ও ডাবল ট্যাগিং)', layer: 'লেয়ার ২', victim: 'DC', sensor: 'AccSW', pt: 'হ্যাঁ (কনফিগ)', alertText: 'DTP/ট্রাঙ্ক অস্বাভাবিক',
  how: '<p><b>Switch spoofing</b>: অ্যাক্সেস পোর্ট DTP-তে "dynamic" থাকলে আক্রমণকারী নিজেকে সুইচ বলে ট্রাঙ্ক বানিয়ে নেয় — সব VLAN পায়। <b>Double tagging</b>: native VLAN-এর সাথে মিল রেখে দুইটা 802.1Q ট্যাগ লাগায়; প্রথম সুইচ বাইরেরটা খুলে ফেলে, ভেতরেরটা দিয়ে ফ্রেম অন্য VLAN-এ চলে যায়।</p>',
  howAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'DTP: আমি সুইচ, ট্রাঙ্ক করো', color: C.atk }); G.setSub('AccSW', 'Fa0/24 → trunk!'); await G.fly('Insider', 'DC', { label: '[ট্যাগ 1][ট্যাগ 50]', color: C.atk }); },
  impact: '<p>ইউজার VLAN থেকে সার্ভার VLAN-এ রাউটার/ফায়ারওয়াল এড়িয়ে পৌঁছে যায় — ACL-এর কোনো মানে থাকে না।</p>',
  detect: '<p>অ্যাক্সেস পোর্টে ট্রাঙ্ক তৈরি হওয়া, native VLAN-এ ইউজার ট্রাফিক।</p>', detectCmd: 'show interfaces trunk\nshow interfaces fa0/24 switchport\nshow dtp interface fa0/24',
  prevent: '<p>সব ইউজার পোর্ট <b>স্থায়ী access</b>, DTP বন্ধ; ট্রাঙ্কে native VLAN একটা অব্যবহৃত VLAN (কোনো ইউজার নেই), allowed VLAN তালিকা সীমিত; অব্যবহৃত পোর্ট বন্ধ করে "black hole" VLAN-এ।</p>',
  cfg: 'vlan 999\n name BLACKHOLE\ninterface range fa0/1 - 24\n switchport mode access\n switchport nonegotiate\ninterface g0/1\n switchport mode trunk\n switchport nonegotiate\n switchport trunk native vlan 999\n switchport trunk allowed vlan 10,20,50\ninterface range fa0/20 - 23\n switchport access vlan 999\n shutdown\n! কিছু প্ল্যাটফর্মে: vlan dot1q tag native',
  blockAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'DTP', color: C.atk, stopAt: 0.85 }); G.mark('AccSW', '✕ nonegotiate: access-ই থাকবে', '#2e7d32'); } }),
A({ id: 'stp', group: 'L2', name: 'STP ম্যানিপুলেশন (রুট দখল)', layer: 'লেয়ার ২', victim: 'Core', sensor: 'AccSW', pt: 'হ্যাঁ', alertText: 'BPDU guard err-disable',
  how: '<p>আক্রমণকারী সর্বনিম্ন priority (0) দিয়ে BPDU পাঠায় — নিজেকে root bridge বানায়। পুরো নেটওয়ার্কের পথ তার দিকে ঘুরে যায়।</p>',
  howAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'BPDU priority 0', color: C.atk }); await G.fly('AccSW', 'Core', { label: 'নতুন root?', color: C.atk }); G.setSub('AccSW', 'root = আক্রমণকারী'); },
  impact: '<p>ট্রাফিক আক্রমণকারীর ধীর লিংক দিয়ে যায় (MITM), বা বারবার টপোলজি বদলে নেটওয়ার্ক অচল (DoS)।</p>',
  detect: '<p>root bridge হঠাৎ বদলানো, অনেক টপোলজি চেঞ্জ।</p>', detectCmd: 'show spanning-tree root\nshow spanning-tree detail | include changes|from\nshow logging | include SPANTREE',
  prevent: '<p>অ্যাক্সেস পোর্টে <b>BPDU guard</b> (BPDU এলেই পোর্ট বন্ধ), কোর থেকে নিচের দিকে <b>root guard</b>, আর কোরে root priority নিজে ঠিক করে দেওয়া।</p>',
  cfg: 'spanning-tree mode rapid-pvst\nspanning-tree vlan 1-4094 root primary   ! কোর সুইচে\nspanning-tree portfast default\nspanning-tree portfast bpduguard default\ninterface g0/2\n description to-access (কোর-এ)\n spanning-tree guard root',
  blockAnim: async G => { await G.fly('Insider', 'AccSW', { label: 'BPDU', color: C.atk, stopAt: 0.85 }); G.mark('AccSW', '✕ BPDU guard: পোর্ট err-disabled', '#2e7d32'); } }),
A({ id: 'spoof', group: 'L3/L4', name: 'IP স্পুফিং', layer: 'লেয়ার ৩', victim: 'EdgeFW', sensor: 'EdgeFW', pt: 'আংশিক (ACL হ্যাঁ)', alertText: 'anti-spoof ACL hit',
  how: '<p>ইন্টারনেট থেকে আসা প্যাকেটের উৎস হিসেবে ভেতরের প্রাইভেট IP (10.10.10.5) বসানো — যেন "ভেতরের" ট্রাফিক মনে হয় আর বিশ্বাসভিত্তিক নিয়ম পার হয়। DDoS-এও উৎস লুকাতে এটা ব্যবহার হয়।</p>',
  howAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'src 10.10.10.5 (মিথ্যা)', color: C.atk }); },
  impact: '<p>দুর্বল ACL ("10.0.0.0/8 থেকে সব অনুমোদিত") পার হয়ে যায়; reflection/amplification আক্রমণে নির্দোষ সার্ভার দিয়ে অন্যকে আঘাত।</p>',
  detect: '<p>বাইরের ইন্টারফেসে প্রাইভেট/বগন উৎস — ACL hit কাউন্টার।</p>', detectCmd: 'show access-lists ANTI-SPOOF-IN\nshow ip interface g0/0/1 | include verify|drops\nshow ip traffic | include RPF',
  prevent: '<p>বাইরের ইন্টারফেসে ঢোকার মুখে প্রাইভেট, লুপব্যাক, মাল্টিকাস্ট ও নিজের পাবলিক রেঞ্জ উৎস হিসেবে ফেলে দিন (RFC 2827/BCP 38)। <b>uRPF</b>: উৎসের দিকে ফেরার রুট এই ইন্টারফেসেই কি না যাচাই।</p>',
  cfg: 'ip access-list extended ANTI-SPOOF-IN\n deny ip 10.0.0.0 0.255.255.255 any log\n deny ip 172.16.0.0 0.15.255.255 any log\n deny ip 192.168.0.0 0.0.255.255 any log\n deny ip 127.0.0.0 0.255.255.255 any\n deny ip 0.0.0.0 0.255.255.255 any\n deny ip 224.0.0.0 31.255.255.255 any\n permit ip any any\ninterface g0/0/1\n ip access-group ANTI-SPOOF-IN in\n ip verify unicast source reachable-via rx',
  blockAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'src 10.x', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ anti-spoof ACL', '#2e7d32'); } }),
A({ id: 'scan', group: 'L3/L4', name: 'পোর্ট স্ক্যানিং ও রিকনেসান্স', layer: 'লেয়ার ৩–৪', victim: 'Web', sensor: 'EdgeFW', pt: 'আংশিক', alertText: 'IPS: port sweep',
  how: '<p>আক্রমণের আগে খোঁজ: কোন IP জীবিত (ping sweep), কোন পোর্ট খোলা (SYN scan — SYN পাঠিয়ে SYN-ACK এলে খোলা, RST এলে বন্ধ), কোন সফটওয়্যার ও ভার্সন চলছে।</p>',
  howAnim: async G => { for (const p of [22, 23, 80, 443, 3389]) G.fly('Attacker', 'Web', { label: 'SYN :' + p, color: C.atk, dur: 0.6 }).catch(() => {}), await G.sleep(250); await G.sleep(1200); },
  impact: '<p>খোলা পুরনো সার্ভিস (Telnet, পুরনো SSH, RDP) মানেই পরের ধাপের দরজা। স্ক্যান নিজে ক্ষতি না করলেও প্রায় সব আক্রমণ এখান থেকে শুরু।</p>',
  detect: '<p>অল্প সময়ে এক উৎস থেকে অনেক পোর্ট/IP — IPS সিগনেচার, ফায়ারওয়াল লগে অনেক deny।</p>', detectCmd: '! ফায়ারওয়াল/রাউটার লগ\nshow logging | include denied\n! নিজের সার্ভারে খোলা পোর্ট দেখুন (নিজের সিস্টেমে)\nss -tulpn\nnetstat -ano',
  prevent: '<p>ডিফল্টে সব বন্ধ, শুধু দরকারি পোর্ট খোলা (default deny)। অব্যবহৃত সার্ভিস বন্ধ, ব্যানারে ভার্সন লুকানো, IPS-এ স্ক্যান ডিটেকশন, আর নিয়মিত নিজের নেটওয়ার্ক নিজে স্ক্যান করে দেখা (অনুমতি সহ)।</p>',
  cfg: '! রাউটার/সুইচে অপ্রয়োজনীয় সার্ভিস বন্ধ\nno ip http server\nno service tcp-small-servers\nno service udp-small-servers\nno ip source-route\ninterface g0/0/1\n no ip unreachables\n no ip proxy-arp\n no cdp enable\n! ফায়ারওয়ালে শুধু DMZ ওয়েব 443\naccess-list OUTSIDE-IN extended permit tcp any host 203.0.113.10 eq 443\naccess-list OUTSIDE-IN extended deny ip any any log',
  blockAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'SYN :23', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ default deny + IPS ব্লক', '#2e7d32'); } }),
A({ id: 'syn', group: 'L3/L4', name: 'SYN ফ্লাড ও DDoS', layer: 'লেয়ার ৪ (এবং ৩/৭)', victim: 'Web', sensor: 'EdgeFW', pt: 'না (ধারণা)', alertText: 'embryonic conn limit',
  how: '<p>হাজারো SYN, প্রায়ই মিথ্যা উৎস দিয়ে। সার্ভার প্রত্যেকটার জন্য SYN-ACK পাঠিয়ে অর্ধেক-খোলা সংযোগ মনে রাখে — শেষ ACK আর আসে না। DDoS-এ হাজারো বট একসাথে।</p>',
  howAnim: async G => { for (let i = 0; i < 6; i++) G.fly('Attacker', 'Web', { label: 'SYN', color: C.atk, dur: 0.6 }).catch(() => {}), await G.sleep(180); await G.sleep(1000); G.setSub('Web', 'half-open টেবিল ভরা'); },
  impact: '<p>আসল ইউজারের সংযোগের জায়গা থাকে না — সাইট বন্ধ। বড় DDoS লাইনের ব্যান্ডউইথই ভরে দেয়, তখন নিজের ফায়ারওয়াল দিয়ে কিছু হয় না।</p>',
  detect: '<p>অসংখ্য SYN_RECV অবস্থা, ব্যান্ডউইথ হঠাৎ পূর্ণ, NetFlow-এ অস্বাভাবিক উৎস।</p>', detectCmd: '# সার্ভারে\nss -s\nss -tan state syn-recv | wc -l\n! ASA\nshow conn count\nshow threat-detection rate',
  prevent: '<p><b>SYN cookies</b> (সার্ভার মেমরি খরচ না করে), ফায়ারওয়ালে embryonic সংযোগের সীমা ও TCP intercept, rate limiting, আর বড় আক্রমণের জন্য ISP-র scrubbing বা CDN/অ্যান্টি-DDoS সার্ভিস।</p>',
  cfg: '# Linux সার্ভার\nsysctl -w net.ipv4.tcp_syncookies=1\nsysctl -w net.ipv4.tcp_max_syn_backlog=4096\n! ASA: সংযোগের সীমা\nclass-map WEB\n match port tcp eq 443\npolicy-map OUTSIDE-POLICY\n class WEB\n  set connection embryonic-conn-max 500 per-client-embryonic-max 20\nservice-policy OUTSIDE-POLICY interface outside',
  blockAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'SYN ×10000', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ সীমা ছাড়ালে ড্রপ · SYN cookie', '#2e7d32'); await G.fly('Internet', 'Web', { label: 'আসল ইউজার ✓', color: C.ok }); } }),
A({ id: 'ospf', group: 'L3/L4', name: 'রাউটিং প্রোটোকলে নকল রুট (OSPF)', layer: 'লেয়ার ৩', victim: 'Core', sensor: 'Core', pt: 'হ্যাঁ (MD5)', alertText: 'OSPF auth mismatch',
  how: '<p>ইউজার VLAN-এ OSPF চালু থাকলে আক্রমণকারী নিজের ল্যাপটপে রাউটার সফটওয়্যার চালিয়ে নেইবর হয়ে যায়, তারপর "0.0.0.0/0 আমার কাছে" বিজ্ঞাপন দেয়।</p>',
  howAnim: async G => { await G.fly('Insider', 'Core', { label: 'OSPF Hello', color: C.atk }); await G.fly('Insider', 'Core', { label: 'LSA: default → আমি', color: C.atk }); G.setSub('Core', 'O*E2 0.0.0.0 via আক্রমণকারী'); },
  impact: '<p>পুরো কোম্পানির ইন্টারনেট ট্রাফিক আক্রমণকারীর দিকে (MITM বা ব্ল্যাকহোল)।</p>',
  detect: '<p>অচেনা OSPF নেইবর, রুট হঠাৎ বদল।</p>', detectCmd: 'show ip ospf neighbor\nshow ip route 0.0.0.0\nshow logging | include OSPF',
  prevent: '<p>ইউজার-মুখী ইন্টারফেস <b>passive</b> (Hello পাঠায় না, নেয়ও না), আর রাউটারদের মধ্যে <b>অথেনটিকেশন</b> — কী না মিললে নেইবর হয় না। নতুন IOS-এ MD5-এর বদলে HMAC-SHA key chain।</p>',
  cfg: 'router ospf 1\n passive-interface default\n no passive-interface g0/0/1\n area 0 authentication message-digest\ninterface g0/0/1\n ip ospf message-digest-key 1 md5 OspfKey#2026\n! IOS XE (SHA-256)\nkey chain OSPF-KEYS\n key 1\n  key-string OspfKey#2026\n  cryptographic-algorithm hmac-sha-256\ninterface g0/0/1\n ip ospf authentication key-chain OSPF-KEYS',
  blockAnim: async G => { await G.fly('Insider', 'Core', { label: 'OSPF Hello', color: C.atk, stopAt: 0.9 }); G.mark('Core', '✕ passive · auth মেলেনি', '#2e7d32'); } }),
A({ id: 'dns', group: 'L7', name: 'DNS স্পুফিং, পয়জনিং ও টানেলিং', layer: 'লেয়ার ৭', victim: 'PC1', sensor: 'EdgeFW', pt: 'আংশিক', alertText: 'DNS অস্বাভাবিক',
  how: '<p><b>Spoofing/poisoning</b>: রিজলভারের ক্যাশে মিথ্যা উত্তর ঢোকানো — bank.com-এর IP হয় আক্রমণকারীর। <b>Tunneling</b>: চুরি করা ডেটা DNS প্রশ্নের নামের ভেতরে লুকিয়ে বাইরে পাঠানো (যেমন <code>c2VjcmV0.evil.com</code>), কারণ অনেক ফায়ারওয়াল DNS আটকায় না।</p>',
  howAnim: async G => { await G.fly('PC1', 'Internet', { label: 'A? bank.com', color: C.req }); await G.fly('Attacker', 'PC1', { label: 'A = আক্রমণকারীর IP (মিথ্যা)', color: C.atk }); },
  impact: '<p>ইউজার আসল ঠিকানা লিখেও নকল সাইটে যায়, পাসওয়ার্ড দিয়ে ফেলে। টানেলিং-এ ডেটা ধীরে ধীরে চুরি হয়, চোখে পড়ে না।</p>',
  detect: '<p>অস্বাভাবিক লম্বা/র‍্যান্ডম সাবডোমেইন, এক হোস্ট থেকে প্রচুর DNS, ভেতরের রিজলভার ছাড়া বাইরের DNS সার্ভারে সরাসরি প্রশ্ন।</p>', detectCmd: '# Wireshark\ndns.qry.name.len > 50\n! রাউটারে বাইরের DNS-এ যাওয়া ক্লায়েন্ট\nshow access-lists LAN-OUT',
  prevent: '<p>শুধু নিজের অনুমোদিত DNS সার্ভার বাইরে প্রশ্ন করতে পারবে, ক্লায়েন্টরা নয়। রিজলভারে <b>DNSSEC যাচাই</b>, DNS ফিল্টারিং/নিরাপত্তা সার্ভিস (Umbrella ইত্যাদি), সংবেদনশীল সাইটে HTTPS + HSTS (নকল সাইটে সার্টিফিকেট মেলে না)।</p>',
  cfg: 'ip access-list extended LAN-OUT\n permit udp host 10.10.50.10 any eq domain\n permit tcp host 10.10.50.10 any eq domain\n deny udp any any eq domain log\n deny tcp any any eq domain log\n deny tcp any any eq 853 log\n permit ip any any\n# BIND রিজলভারে\noptions { dnssec-validation auto; allow-recursion { 10.10.0.0/16; }; };',
  blockAnim: async G => { await G.fly('Insider', 'Core', { label: 'DNS → 1.2.3.4 সরাসরি', color: C.atk, stopAt: 0.9 }); G.mark('Core', '✕ শুধু অভ্যন্তরীণ DNS অনুমোদিত', '#2e7d32'); } }),
A({ id: 'phish', group: 'L7', name: 'ইমেইল স্পুফিং ও ফিশিং', layer: 'লেয়ার ৭ + মানুষ', victim: 'PC1', sensor: 'Mail', pt: 'না (ধারণা)', alertText: 'DMARC fail',
  how: '<p>"From: ceo@yourcompany.com" লিখে মেইল — SMTP নিজে কিছু যাচাই করে না। অথবা প্রায়-একই ডোমেইন (yourc0mpany.com)। ভেতরে জরুরি ভাষা আর লিংক/অ্যাটাচমেন্ট। জেনারেটিভ AI দিয়ে এখন নিখুঁত ভাষায় লেখা।</p>',
  howAnim: async G => { await G.fly('Attacker', 'Mail', { label: 'From: ceo@ (নকল)', color: C.mail }); await G.fly('Mail', 'PC1', { label: 'জরুরি: লিংকে লগইন করুন', color: C.atk }); },
  impact: '<p>পাসওয়ার্ড চুরি, ম্যালওয়্যার, ভুয়া টাকা পাঠানো (Business Email Compromise)। বেশিরভাগ বড় সাইবার ঘটনা শুরু হয় একটা ফিশিং মেইল দিয়ে।</p>',
  detect: '<p>মেইল হেডারে spf=fail / dkim=fail / dmarc=fail, Reply-To আলাদা, লিংকের আসল ঠিকানা মেলে না।</p>', detectCmd: '# মেইল হেডার\nAuthentication-Results: spf=fail; dkim=none; dmarc=fail\n# নিজের ডোমেইন যাচাই\ndig TXT yourcompany.com +short\ndig TXT _dmarc.yourcompany.com +short',
  prevent: '<p>নিজের ডোমেইনে <b>SPF + DKIM + DMARC p=reject</b> (অন্যরা আপনার নামে পাঠাতে পারবে না), মেইল সিকিউরিটি গেটওয়ে (লিংক/অ্যাটাচমেন্ট স্যান্ডবক্স), বাইরের মেইলে "[EXTERNAL]" ট্যাগ, সব অ্যাকাউন্টে <b>MFA</b>, আর নিয়মিত ইউজার ট্রেনিং।</p>',
  cfg: 'yourcompany.com.        TXT "v=spf1 mx include:_spf.mailprovider.com -all"\nsel1._domainkey         TXT "v=DKIM1; k=rsa; p=MIIBIjAN..."\n_dmarc                  TXT "v=DMARC1; p=reject; rua=mailto:dmarc@yourcompany.com; adkim=s; aspf=s"',
  blockAnim: async G => { await G.fly('Attacker', 'Mail', { label: 'From: ceo@ (নকল)', color: C.mail, stopAt: 0.9 }); G.mark('Mail', '✕ DMARC reject', '#2e7d32'); } }),
A({ id: 'brute', group: 'L7', name: 'ব্রুট-ফোর্স লগইন (SSH/RDP/VPN)', layer: 'লেয়ার ৭', victim: 'EdgeFW', sensor: 'EdgeFW', pt: 'হ্যাঁ (login block-for)', alertText: 'LOGIN_FAILED ×50',
  how: '<p>স্বয়ংক্রিয় স্ক্রিপ্ট সাধারণ ইউজারনেম (admin, root) আর ফাঁস হওয়া পাসওয়ার্ডের তালিকা দিয়ে মিনিটে শত শত চেষ্টা করে। ইন্টারনেটে খোলা SSH/RDP পোর্ট প্রতিদিন হাজারবার এমন চেষ্টা পায়।</p>',
  howAnim: async G => { for (const pw of ['admin', '123456', 'cisco', 'P@ssw0rd']) await G.fly('Attacker', 'EdgeFW', { label: 'ssh admin / ' + pw, color: C.atk, dur: 0.5 }); },
  impact: '<p>একবার মিললে পুরো ডিভাইসের নিয়ন্ত্রণ — কনফিগ বদল, পেছনের দরজা, র‍্যানসমওয়্যার।</p>',
  detect: '<p>অল্প সময়ে অনেক ব্যর্থ লগইন।</p>', detectCmd: 'show logging | include LOGIN_FAILED\nshow login failures\n# Linux\ngrep "Failed password" /var/log/auth.log | tail',
  prevent: '<p>ম্যানেজমেন্ট শুধু ভেতরের নির্দিষ্ট সাবনেট/VPN থেকে (কখনো সরাসরি ইন্টারনেটে নয়), কয়েকবার ভুলে কিছুক্ষণ লগইন বন্ধ, শক্ত পাসওয়ার্ড বা কী-ভিত্তিক লগইন, AAA + MFA।</p>',
  cfg: 'ip access-list standard MGMT-ONLY\n permit 10.10.99.0 0.0.0.255\nlogin block-for 120 attempts 3 within 60\nlogin quiet-mode access-class MGMT-ONLY\nlogin on-failure log\nlogin on-success log\nsecurity passwords min-length 12\nline vty 0 4\n access-class MGMT-ONLY in\n transport input ssh\n exec-timeout 5 0\n# Linux সার্ভারে\nsudo apt install fail2ban',
  blockAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'ssh চেষ্টা #4', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ quiet-mode: ১২০ সেকেন্ড বন্ধ', '#2e7d32'); } }),
A({ id: 'web', group: 'L7', name: 'ওয়েব আক্রমণ: SQL ইনজেকশন ও XSS', layer: 'লেয়ার ৭', victim: 'Web', sensor: 'EdgeFW', pt: 'না (ধারণা)', alertText: 'WAF: SQLi signature',
  how: '<p>ফর্মে নাম/পাসওয়ার্ডের বদলে কোডের টুকরো পাঠানো। অ্যাপ যদি ইনপুট সরাসরি ডেটাবেস কোয়েরিতে জোড়ে, আক্রমণকারী কোয়েরির মানেই বদলে দেয় (SQLi)। XSS-এ পেজে স্ক্রিপ্ট ঢুকিয়ে অন্য ইউজারের ব্রাউজারে চালায়।</p>',
  howAnim: async G => { await G.fly('Attacker', 'Web', { label: "user=' OR 1=1 --", color: C.atk }); },
  impact: '<p>পুরো ইউজার ডেটাবেস চুরি, লগইন ছাড়াই ঢোকা, অন্য ইউজারের সেশন চুরি। DMZ সার্ভার দখল হলে সেখান থেকে ভেতরে ঢোকার চেষ্টা।</p>',
  detect: '<p>ওয়েব লগে অদ্ভুত অক্ষর (\', --, &lt;script&gt;), অ্যাপে অনেক 500 এরর, WAF অ্যালার্ট।</p>', detectCmd: "grep -Ei \"(union.*select|or 1=1|<script)\" /var/log/nginx/access.log",
  prevent: '<p>মূল সমাধান কোডে: <b>প্যারামিটারাইজড কোয়েরি</b>, ইনপুট যাচাই, আউটপুট এনকোডিং। সাথে <b>WAF</b> (OWASP Core Rule Set), ডেটাবেস ইউজারকে ন্যূনতম অনুমতি, আর DMZ থেকে ভেতরে শুধু দরকারি পোর্ট।</p>',
  cfg: '# ভুল (কখনো না):\ncur.execute("SELECT * FROM users WHERE name = \'" + name + "\'")\n# সঠিক:\ncur.execute("SELECT * FROM users WHERE name = %s", (name,))\n# Nginx + ModSecurity + OWASP CRS\nmodsecurity on;\nmodsecurity_rules_file /etc/nginx/modsec/main.conf;',
  blockAnim: async G => { await G.fly('Attacker', 'EdgeFW', { label: "' OR 1=1 --", color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ WAF/IPS ব্লক', '#2e7d32'); } }),
A({ id: 'ransom', group: 'L7', name: 'র‍্যানসমওয়্যার ও ল্যাটারাল মুভমেন্ট', layer: 'সব লেয়ার', victim: 'DC', sensor: 'Core', pt: 'আংশিক (ACL সেগমেন্টেশন)', alertText: 'EDR: ransomware behavior',
  how: '<p>ফিশিং থেকে একটা PC সংক্রমিত → সে নেটওয়ার্কে অন্য PC আর সার্ভার খোঁজে (SMB 445, RDP 3389), চুরি করা পাসওয়ার্ডে ছড়ায় → শেষে ফাইল সার্ভার আর ব্যাকআপ এনক্রিপ্ট করে টাকা দাবি।</p>',
  howAnim: async G => { G.mark('PC1', '☣ সংক্রমিত', '#c62828'); await G.fly('PC1', 'Laptop', { label: 'SMB 445', color: C.atk, path: ['PC1', 'AccSW', 'AP', 'Laptop'] }); await G.fly('PC1', 'DC', { label: 'SMB 445 · চুরি করা পাসওয়ার্ড', color: C.atk }); },
  impact: '<p>সব ফাইল অপঠনযোগ্য, ব্যবসা বন্ধ, ডেটা ফাঁসের হুমকি। ব্যাকআপ একই নেটওয়ার্কে থাকলে সেটাও যায়।</p>',
  detect: '<p>এক PC থেকে অনেক হোস্টে SMB, হঠাৎ প্রচুর ফাইল নাম বদল, EDR আচরণ-ভিত্তিক সতর্কতা।</p>', detectCmd: '! NetFlow/ACL লগে ইউজার→ইউজার 445\nshow access-lists USERS-IN\nshow flow monitor MON cache | include 445',
  prevent: '<p><b>সেগমেন্টেশন</b>: ইউজার থেকে ইউজারে SMB/RDP বন্ধ, সার্ভারে শুধু দরকারি পোর্ট। <b>EDR</b>, নিয়মিত প্যাচ, অ্যাডমিন অ্যাকাউন্টে MFA, আর <b>৩-২-১ ব্যাকআপ</b> (৩ কপি, ২ মিডিয়া, ১টা অফলাইন/অপরিবর্তনীয়) — নিয়মিত রিস্টোর পরীক্ষা সহ।</p>',
  cfg: 'ip access-list extended USERS-IN\n permit tcp 10.10.10.0 0.0.0.255 host 10.10.50.5 eq 445\n deny   tcp 10.10.10.0 0.0.0.255 10.10.0.0 0.0.255.255 eq 445 log\n deny   tcp 10.10.10.0 0.0.0.255 10.10.0.0 0.0.255.255 eq 3389 log\n permit ip any any\ninterface vlan 10\n ip access-group USERS-IN in\n! একই VLAN-এর ভেতরে: Private VLAN বা হোস্ট ফায়ারওয়াল',
  blockAnim: async G => { await G.fly('PC1', 'Core', { label: 'SMB → অন্য সাবনেট', color: C.atk, stopAt: 0.9 }); G.mark('Core', '✕ সেগমেন্টেশন ACL', '#2e7d32'); } }),
A({ id: 'wifi', group: 'ওয়্যারলেস', name: 'Evil Twin ও Deauth (ওয়্যারলেস)', layer: 'লেয়ার ১–২ (রেডিও)', victim: 'Laptop', sensor: 'AP', pt: 'না (ধারণা)', alertText: 'WIPS: rogue AP',
  how: '<p>আক্রমণকারী একই নামের (SSID) একটা নকল AP চালায়, আর আসল AP থেকে ক্লায়েন্টদের জোর করে বিচ্ছিন্ন করে (deauth ফ্রেম — পুরনো Wi-Fi-তে এগুলো যাচাই হয় না)। ক্লায়েন্ট আবার যুক্ত হতে গিয়ে নকলটায় চলে যায়।</p>',
  howAnim: async G => { await G.fly('Insider', 'Laptop', { label: 'Deauth (মিথ্যা)', color: C.atk, path: ['Insider', 'Laptop'] }); await G.fly('Laptop', 'Insider', { label: 'নকল "Office-WiFi"-তে যুক্ত', color: C.req, path: ['Laptop', 'Insider'] }); },
  impact: '<p>সব ট্রাফিক আক্রমণকারীর হাতে; PSK নেটওয়ার্কে হ্যান্ডশেক ধরে পরে পাসওয়ার্ড ভাঙার চেষ্টা; ক্যাপটিভ পোর্টাল সাজিয়ে পাসওয়ার্ড চুরি।</p>',
  detect: '<p>WLC/WIPS-এ একই SSID-এর অচেনা BSSID, প্রচুর deauth।</p>', detectCmd: '! WLC: Monitor → Rogues\nshow wireless wps rogue ap summary\nshow wireless wps rogue client summary',
  prevent: '<p><b>WPA3</b> (বা WPA2/3 transition), <b>PMF/802.11w বাধ্যতামূলক</b> (deauth জাল করা যায় না), কর্পোরেটে <b>802.1X (WPA-Enterprise)</b> + সার্ভার সার্টিফিকেট যাচাই, WLC-তে rogue detection/containment, গেস্ট আলাদা VLAN।</p>',
  cfg: '! Catalyst 9800 WLC (WLAN প্রোফাইল)\nwlan CORP 1 CORP\n security wpa wpa3\n security wpa akm dot1x-sha256\n security pmf mandatory\n no shutdown',
  blockAnim: async G => { await G.fly('Insider', 'Laptop', { label: 'Deauth', color: C.atk, path: ['Insider', 'Laptop'], stopAt: 0.85 }); G.mark('Laptop', '✕ PMF: অস্বীকৃত ফ্রেম উপেক্ষা', '#2e7d32'); } })
];

/* firewall & design scenarios */
const FW = [
 { id: 'stateful', group: 'ফায়ারওয়াল', name: 'স্টেটলেস বনাম স্টেটফুল ফায়ারওয়াল', layer: 'লেয়ার ৩–৪', pt: 'হ্যাঁ (ACL বনাম ZBF)', steps: [
   { title: 'স্টেটলেস (সাধারণ ACL)', body: '<p>প্রতিটা প্যাকেট আলাদাভাবে দেখে — উৎস, গন্তব্য, পোর্ট। আগের কিছু মনে রাখে না। PC1 বাইরে গেলে ফেরার উত্তরের জন্য আলাদা নিয়ম লাগে, যেমন "উৎস পোর্ট 443 থেকে আসা সব ঢুকতে দাও" — আক্রমণকারী উৎস পোর্ট 443 বসিয়ে সেটা কাজে লাগাতে পারে।</p>', run: async G => { await G.fly('PC1', 'Internet', { label: 'GET :443', color: C.req }); await G.fly('Internet', 'PC1', { label: 'উত্তর (নিয়ম লাগবে)', color: C.ok }); await G.fly('Attacker', 'EdgeFW', { label: 'src port 443 (চালাকি)', color: C.atk }); G.mark('EdgeFW', '⚠ ঢুকে গেল!', '#c62828'); } },
   { title: 'স্টেটফুল: সংযোগের টেবিল', body: '<p>ভেতর থেকে সংযোগ শুরু হলে ফায়ারওয়াল টেবিলে লেখে: <code>10.10.10.5:51000 ↔ 93.184.215.14:443 ESTABLISHED</code>। শুধু এই সংযোগের উত্তর ঢুকতে দেয় — আলাদা নিয়ম লাগে না।</p>', run: async G => { await G.fly('PC1', 'Internet', { label: 'SYN :443', color: C.req }); G.setSub('EdgeFW', 'conn: PC1:51000 ↔ :443'); await G.fly('Internet', 'PC1', { label: 'SYN-ACK (টেবিলে আছে ✓)', color: C.ok }); } },
   { title: 'অযাচিত ট্রাফিক বাতিল', body: '<p>বাইরে থেকে কেউ নিজে সংযোগ শুরু করলে টেবিলে মিল নেই → ড্রপ। এটাই আজকের সব ফায়ারওয়ালের ভিত্তি। NAT-ও একই টেবিল ব্যবহার করে।</p>', run: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'SYN → 10.10.10.5', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ টেবিলে নেই — ড্রপ', '#2e7d32'); } },
   { title: 'Cisco ZBF দিয়ে স্টেটফুল', body: '<p>IOS রাউটারে Zone-Based Firewall: জোন বানান, কোন ট্রাফিক "inspect" হবে বলুন — ফেরার পথ নিজে খুলে যায়। Packet Tracer-এ ISR4331 + securityk9 লাইসেন্সে চলে।</p>' + code('zone security INSIDE\nzone security OUTSIDE\nclass-map type inspect match-any WEB\n match protocol http\n match protocol https\n match protocol dns\n match protocol icmp\npolicy-map type inspect IN-TO-OUT\n class type inspect WEB\n  inspect\n class class-default\n  drop log\nzone-pair security IN-OUT source INSIDE destination OUTSIDE\n service-policy type inspect IN-TO-OUT\ninterface g0/0/0\n zone-member security INSIDE\ninterface g0/0/1\n zone-member security OUTSIDE\n! যাচাই\nshow policy-map type inspect zone-pair sessions'), run: async G => { G.flash('EdgeFW'); await G.sleep(300); } }
 ] },
 { id: 'dmz', group: 'ফায়ারওয়াল', name: 'DMZ ও জোন ডিজাইন', layer: 'আর্কিটেকচার', pt: 'হ্যাঁ (ASA 5506-X বা ZBF)', steps: [
   { title: 'তিনটা জোন', body: '<p><b>বাইরে</b> (বিশ্বাস ০), <b>DMZ</b> (বাইরের মানুষ যেসব সার্ভার ব্যবহার করে: ওয়েব, মেইল), <b>ভেতরে</b> (ইউজার, ডেটাবেস, ফাইল — বিশ্বাস সবচেয়ে বেশি)। মেঝের রঙ দেখুন: লাল = ইন্টারনেট, কমলা = DMZ, নীল = LAN, সবুজ = সার্ভার।</p>', run: async G => { G.flash('Web'); G.flash('Mail'); G.flash('DC'); await G.sleep(300); } },
   { title: 'বাইরে → DMZ: শুধু নির্দিষ্ট সেবা', body: '<p>ইন্টারনেট থেকে শুধু ওয়েবে 443 আর মেইলে 25। আর কিছু না।</p>', run: async G => { await G.fly('Internet', 'Web', { label: 'HTTPS 443 ✓', color: C.ok }); await G.fly('Internet', 'Mail', { label: 'SMTP 25 ✓', color: C.ok }); } },
   { title: 'বাইরে → ভেতরে: সব নিষেধ', body: '<p>ইন্টারনেট থেকে LAN বা সার্ভার জোনে সরাসরি কোনো সংযোগ নয়।</p>', run: async G => { await G.fly('Attacker', 'EdgeFW', { label: '→ DC', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ নিষেধ', '#2e7d32'); } },
   { title: 'DMZ → ভেতরে: প্রায় নিষেধ', body: '<p>DMZ সার্ভার দখল হতে পারে ধরে নিয়েই ডিজাইন: সেখান থেকে ভেতরে শুধু একদম নির্দিষ্ট পোর্ট (যেমন ওয়েব → ডেটাবেস 5432), বাকি সব বন্ধ। তাহলে ওয়েব হ্যাক হলেও ক্ষতি সীমিত।</p>', run: async G => { await G.fly('Web', 'EdgeFW', { label: 'Web → DC SMB', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ DMZ→LAN বন্ধ', '#2e7d32'); await G.fly('PC1', 'Web', { label: 'LAN → DMZ ✓', color: C.ok }); } },
   { title: 'নিয়মের সারণি', body: '<table><tr><th>থেকে → যাবে</th><th>নিয়ম</th></tr><tr><td>ভেতর → বাইরে</td><td>অনুমোদিত (inspect), সম্ভব হলে URL/অ্যাপ ফিল্টার</td></tr><tr><td>ভেতর → DMZ</td><td>অনুমোদিত (ম্যানেজমেন্ট শুধু অ্যাডমিন সাবনেট)</td></tr><tr><td>বাইরে → DMZ</td><td>শুধু প্রকাশিত সেবা</td></tr><tr><td>DMZ → ভেতর</td><td>নিষেধ, নির্দিষ্ট ব্যতিক্রম</td></tr><tr><td>বাইরে → ভেতর</td><td>সব নিষেধ (VPN বাদে)</td></tr></table>', run: async G => { await G.sleep(200); } }
 ] },
 { id: 'ngfw', group: 'ফায়ারওয়াল', name: 'NGFW, IPS ও TLS ইন্সপেকশন', layer: 'লেয়ার ৩–৭', pt: 'না (FTD/FMC বা pfSense+Suricata-তে)', steps: [
   { title: 'অ্যাপ চেনা', body: '<p>পুরনো ফায়ারওয়াল শুধু পোর্ট দেখে — "443 = ওয়েব"। NGFW প্যাকেটের ভেতর দেখে চেনে এটা আসলে কোন অ্যাপ (YouTube, BitTorrent, টানেল), আর ইউজার কে (AD থেকে)। নিয়ম হয়: "HR গ্রুপ Facebook দেখতে পারবে, ফাইল আপলোড না"।</p>', run: async G => { await G.fly('PC1', 'EdgeFW', { label: ':443 → BitTorrent?', color: C.req, stopAt: 0.95 }); G.mark('EdgeFW', 'অ্যাপ: BitTorrent → ব্লক', '#e29a2d'); } },
   { title: 'IPS: আক্রমণের সিগনেচার', body: '<p>অনুমোদিত পোর্টেও আক্রমণ আসে (যেমন ওয়েব সার্ভারের দুর্বলতা কাজে লাগানো)। IPS প্যাকেটকে হাজারো পরিচিত আক্রমণের প্যাটার্নের সাথে মেলায় আর আচরণ দেখে — ইনলাইনে থেকে সাথে সাথে ব্লক। IDS শুধু সতর্ক করে, ব্লক করে না।</p>', run: async G => { await G.fly('Attacker', 'EdgeFW', { label: ':443 exploit payload', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ IPS সিগনেচার মিলেছে', '#2e7d32'); await G.fly('EdgeFW', 'SIEM', { label: 'IPS event', color: C.alert }); } },
   { title: 'TLS ইন্সপেকশন', body: '<p>আজ বেশিরভাগ ট্রাফিক এনক্রিপ্টেড — ভেতরে কী আছে ফায়ারওয়াল দেখতে পায় না। TLS ইন্সপেকশনে ফায়ারওয়াল মাঝখানে বসে খুলে দেখে আবার এনক্রিপ্ট করে (PC-তে কোম্পানির CA সার্টিফিকেট বসাতে হয়)। ব্যাংক/স্বাস্থ্য সাইট সাধারণত বাদ রাখা হয় — গোপনীয়তা ও আইনের কারণে।</p>', run: async G => { await G.fly('PC1', 'EdgeFW', { label: '🔒 TLS', color: C.req }); G.setSub('EdgeFW', 'খুলে দেখা → আবার এনক্রিপ্ট'); await G.fly('EdgeFW', 'Internet', { label: '🔒 TLS (নতুন)', color: C.req }); } },
   { title: 'URL ও ফাইল ফিল্টার', body: '<p>ঝুঁকিপূর্ণ ক্যাটাগরির সাইট ব্লক, ডাউনলোড করা ফাইল স্যান্ডবক্সে চালিয়ে দেখা (malware analysis), ডেটা ফাঁস ঠেকাতে DLP।</p>', run: async G => { await G.fly('PC1', 'EdgeFW', { label: 'malware.exe ডাউনলোড', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ স্যান্ডবক্স: ক্ষতিকর', '#2e7d32'); } }
 ] },
 { id: 'depth', group: 'ফায়ারওয়াল', name: 'ডিফেন্স-ইন-ডেপথ: স্তরে স্তরে বাধা', layer: 'সব লেয়ার', pt: 'আংশিক', steps: [
   { title: 'এক স্তরে ভরসা নয়', body: '<p>প্রতিটা নিয়ন্ত্রণ কোনো না কোনোদিন ব্যর্থ হবে। তাই একের পর এক স্তর — একটা ফসকালে পরেরটা ধরবে। দেখুন একটা আক্রমণ কতগুলো দেয়ালে আটকায়।</p>', run: async G => { await G.sleep(200); } },
   { title: 'স্তর ১: এজ ফায়ারওয়াল', body: '<p>স্ক্যান আর অযাচিত সংযোগ বাইরেই থামে।</p>', run: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'স্ক্যান', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ ১', '#2e7d32'); } },
   { title: 'স্তর ২: মেইল সিকিউরিটি', body: '<p>ফিশিং মেইল গেটওয়েতে আটকায় — কিন্তু ধরুন একটা পার হয়ে গেল…</p>', run: async G => { await G.fly('Attacker', 'Mail', { label: 'ফিশিং', color: C.mail }); await G.fly('Mail', 'PC1', { label: 'একটা পার হলো', color: C.atk }); } },
   { title: 'স্তর ৩: ইউজার ও MFA', body: '<p>ইউজার লিংকে ক্লিক করে পাসওয়ার্ডও দিল — কিন্তু MFA থাকায় আক্রমণকারী শুধু পাসওয়ার্ড দিয়ে ঢুকতে পারে না।</p>', run: async G => { await G.fly('Attacker', 'EdgeFW', { label: 'চুরি করা পাসওয়ার্ডে VPN', color: C.atk, stopAt: 0.9 }); G.mark('EdgeFW', '✕ ৩: MFA নেই', '#2e7d32'); } },
   { title: 'স্তর ৪–৫: EDR ও সেগমেন্টেশন', body: '<p>অ্যাটাচমেন্ট চালালে EDR সন্দেহজনক আচরণ থামায়; তবু ছড়াতে চাইলে সেগমেন্টেশন ACL সার্ভারে যেতে দেয় না।</p>', run: async G => { G.mark('PC1', 'EDR: থামানো ✓', '#2e7d32'); await G.fly('PC1', 'Core', { label: '→ DC 445', color: C.atk, stopAt: 0.9 }); G.mark('Core', '✕ ৫', '#2e7d32'); } },
   { title: 'স্তর ৬: লগ ও প্রতিক্রিয়া', body: '<p>প্রতিটা স্তর SIEM-এ লগ পাঠায়। একসাথে দেখলে বোঝা যায় এটা একটা পরিকল্পিত আক্রমণ — দল ইনসিডেন্ট রেসপন্স শুরু করে (NIST: প্রস্তুতি → শনাক্ত → নিয়ন্ত্রণ → নির্মূল → পুনরুদ্ধার → শিক্ষা)।</p>', run: async G => { await G.all(['EdgeFW', 'Mail', 'Core', 'PC1'].map(n => G.fly(n, 'SIEM', { label: 'লগ', color: C.alert }))); G.setSub('SIEM', '⚠ সংযুক্ত ঘটনা — IR শুরু'); } }
 ] }
];
const ALL = [...ATT, ...FW];

/* ---------------- render ---------------- */
const E = Net3D(document.getElementById('stage'), { theta: 0.35, phi: 0.78 });
E.load(TOPO);
const pick = document.getElementById('aPick');
const groups = [...new Set(ALL.map(a => a.group))];
pick.innerHTML = groups.map(g => `<optgroup label="${esc(g === 'ফায়ারওয়াল' ? 'ফায়ারওয়াল ও ডিজাইন' : 'আক্রমণ · ' + g)}">${ALL.filter(a => a.group === g).map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</optgroup>`).join('');
let st = null;
function show(id) {
  const a = ALL.find(x => x.id === id) || ALL[0];
  if (!st) { st = Stepper(document.getElementById('stepper'), E, a.steps); st.go(0); } else st.setSteps(a.steps);
  document.getElementById('aMeta').innerHTML = `<span class="pill">${esc(a.layer)}</span><span class="pill">Packet Tracer: ${esc(a.pt)}</span>`;
  const d = document.getElementById('dossier');
  if (a.cfg) d.innerHTML = `<div class="wrap"><h2>${esc(a.name)}</h2><div class="dg">
    <div class="box"><h3>কীভাবে হয়</h3>${a.how}</div><div class="box"><h3>ক্ষতি</h3>${a.impact}</div>
    <div class="box"><h3>শনাক্ত করা</h3>${a.detect}${code(a.detectCmd)}</div><div class="box ok"><h3>প্রতিরোধের কনফিগ</h3>${a.prevent}${code(a.cfg)}</div></div></div>`;
  else d.innerHTML = `<div class="wrap"><h2>${esc(a.name)}</h2><p class="lede">ওপরের ধাপগুলো চালিয়ে দেখুন। প্রতিটা ধাপের ব্যাখ্যা প্যানেলে, আর কনফিগ নিচের "ফায়ারওয়ালের ধরন" ও "কনফিগ" অংশে।</p></div>`;
}
pick.addEventListener('change', () => { show(pick.value); history.replaceState(null, '', '#' + pick.value); });
document.getElementById('bReset').addEventListener('click', () => E.reset());
const h0 = location.hash.slice(1);
const first = ALL.some(a => a.id === h0) ? h0 : 'arp';
pick.value = first; show(first);
document.getElementById('atkGrid').innerHTML = ATT.map(a => `<button type="button" class="ac" data-a2="${a.id}"><span class="lay">${esc(a.layer)}</span><b>${esc(a.name)}</b></button>`).join('');
document.getElementById('atkGrid').addEventListener('click', e => { const b = e.target.closest('[data-a2]'); if (b) { pick.value = b.dataset.a2; show(b.dataset.a2); document.getElementById('top').scrollIntoView(); } });
}
