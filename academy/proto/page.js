{
const { esc, code } = UI;
const C = { req: '#47b9ec', rep: '#9be023', bc: '#ffd54a', sec: '#ff8a65', bad: '#ff5a5a', tcp: '#c6f36b' };
/* ---------------- topologies ---------------- */
const TP = {
  lan: srv => ({ nodes: [{ id: 'Client', type: 'laptop', x: -7, z: 1, sub: '192.168.1.10' }, { id: 'SW', type: 'switch', x: -3, z: 0, sub: '' }, { id: 'R1', type: 'router', x: 1, z: 0, sub: '192.168.1.1' }, { id: 'Server', type: srv || 'server', x: 6, z: 0, sub: '' }], links: [['Client', 'SW'], ['SW', 'R1'], ['R1', 'Server']] }),
  arp: { nodes: [{ id: 'PC1', type: 'pc', x: -6, z: 2, sub: '192.168.1.10' }, { id: 'PC2', type: 'pc', x: -6, z: -2.5, sub: '192.168.1.11' }, { id: 'SW', type: 'switch', x: -1, z: 0, sub: '' }, { id: 'PC3', type: 'pc', x: 4, z: -2.5, sub: '192.168.1.12' }, { id: 'R1', type: 'router', x: 4, z: 2, sub: '192.168.1.1' }], links: [['PC1', 'SW'], ['PC2', 'SW'], ['PC3', 'SW'], ['R1', 'SW']] },
  dhcp: { nodes: [{ id: 'PC-A', type: 'pc', x: -8, z: 2, sub: '0.0.0.0' }, { id: 'PC-B', type: 'laptop', x: -8, z: -2, sub: '' }, { id: 'SW', type: 'switch', x: -4, z: 0, sub: 'VLAN 10' }, { id: 'R1', type: 'router', x: 0, z: 0, sub: 'রিলে · helper' }, { id: 'DHCP', type: 'server', x: 5, z: 0, sub: '10.0.0.5' }], links: [['PC-A', 'SW'], ['PC-B', 'SW'], ['SW', 'R1'], ['R1', 'DHCP']] },
  dns: { nodes: [{ id: 'Client', type: 'laptop', x: -9, z: 1, sub: 'stub resolver' }, { id: 'R1', type: 'router', x: -5, z: 0, sub: '' }, { id: 'Resolver', type: 'dns', x: -1, z: 0, sub: 'ISP/8.8.8.8 (ক্যাশ)' }, { id: 'Net', type: 'cloud', x: 3, z: 0, sub: 'ইন্টারনেট' }, { id: 'Root', type: 'dns', x: 8, z: -4.5, sub: '. (রুট)' }, { id: 'TLD', type: 'dns', x: 8.5, z: 0, sub: '.com' }, { id: 'Auth', type: 'dns', x: 8, z: 4.5, sub: 'example.com' }], links: [['Client', 'R1'], ['R1', 'Resolver'], ['Resolver', 'Net'], ['Net', 'Root'], ['Net', 'TLD'], ['Net', 'Auth']] },
  mail: { nodes: [{ id: 'Alice', type: 'laptop', x: -10, z: 2, sub: 'alice@a.com' }, { id: 'MailA', type: 'mail', x: -5, z: 0, sub: 'smtp.a.com' }, { id: 'Net', type: 'cloud', x: 0, z: 0, sub: 'ইন্টারনেট' }, { id: 'DNS', type: 'dns', x: 0, z: -4.5, sub: 'MX/SPF/DKIM' }, { id: 'MailB', type: 'mail', x: 5, z: 0, sub: 'mx.b.com' }, { id: 'Bob', type: 'phone', x: 10, z: 2, sub: 'bob@b.com' }], links: [['Alice', 'MailA'], ['MailA', 'Net'], ['Net', 'DNS'], ['Net', 'MailB'], ['MailB', 'Bob']] },
  mgmt: { nodes: [{ id: 'R1', type: 'router', x: -6, z: -2.5, sub: '10.1.1.1' }, { id: 'SW1', type: 'switch', x: -6, z: 2.5, sub: '10.1.1.2' }, { id: 'Core', type: 'l3', x: -1, z: 0, sub: '' }, { id: 'NMS', type: 'server', x: 4.5, z: 2.5, sub: 'SNMP/Syslog 10.9.9.9' }, { id: 'NTP', type: 'server', x: 4.5, z: -2.5, sub: 'NTP 10.9.9.1' }], links: [['R1', 'Core'], ['SW1', 'Core'], ['Core', 'NMS'], ['Core', 'NTP']] },
  trace: { nodes: [{ id: 'PC', type: 'pc', x: -10, z: 0, sub: '' }, { id: 'R1', type: 'router', x: -5.5, z: 0, sub: 'হপ ১' }, { id: 'R2', type: 'router', x: -1.5, z: -1.5, sub: 'হপ ২' }, { id: 'R3', type: 'router', x: 2.5, z: 1.5, sub: 'হপ ৩' }, { id: 'Dst', type: 'server', x: 7, z: 0, sub: '8.8.8.8' }], links: [['PC', 'R1'], ['R1', 'R2'], ['R2', 'R3'], ['R3', 'Dst']] }
};
/* ---------------- protocols ---------------- */
const P = [
{ id: 'arp', name: 'ARP', full: 'Address Resolution Protocol', layer: 'L2/L3 সংযোগ', port: 'EtherType 0x0806 (পোর্ট নেই)', topo: TP.arp,
  what: 'IP জানা আছে, MAC জানা নেই — ARP একই LAN-এ জিজ্ঞেস করে "এই IP কার?" উত্তর ARP ক্যাশে কয়েক মিনিট থাকে। অন্য নেটওয়ার্কের জন্য PC গেটওয়ের MAC খোঁজে, গন্তব্যেরটা নয়। IPv6-এ এর কাজ করে NDP (ICMPv6 Neighbor Solicitation/Advertisement)।',
  steps: [
   { title: 'ক্যাশ দেখা', body: '<p>PC1 192.168.1.12-কে পাঠাতে চায়। আগে নিজের ARP টেবিল দেখে (<code>arp -a</code>) — নেই।</p>', run: async G => { G.flash('PC1'); await G.sleep(300); } },
   { title: 'ARP Request (ব্রডকাস্ট)', body: '<p>গন্তব্য MAC <code>ffff.ffff.ffff</code>, Opcode 1: "Who has 192.168.1.12? Tell 192.168.1.10"। সাথে নিজের MAC দেয়, যাতে উত্তরদাতা জানে কোথায় পাঠাবে। সুইচ সব পোর্টে পাঠায়।</p>', run: async G => { await G.fly('PC1', 'SW', { label: 'Who has .12?', color: C.bc }); await G.all(['PC2', 'PC3', 'R1'].map(d => G.fly('SW', d, { label: 'ARP', color: C.bc }))); G.mark('PC2', 'আমার নয়', '#607d8b'); G.mark('R1', 'আমার নয়', '#607d8b'); } },
   { title: 'ARP Reply (ইউনিকাস্ট)', body: '<p>শুধু PC3 উত্তর দেয়, Opcode 2: "192.168.1.12 is at 0050.79aa.0012"। সরাসরি PC1-কে। দুই পাশেই ARP ক্যাশে এন্ট্রি বসে।</p>', run: async G => { await G.fly('PC3', 'PC1', { label: '.12 = 0050.79aa.0012', color: C.rep }); G.setSub('PC1', 'ARP ক্যাশ: .12 → …0012'); } },
   { title: 'Gratuitous ARP', body: '<p>ডিভাইস চালু হলে বা IP বদলালে নিজেই ঘোষণা দেয় "আমার IP = এই MAC"। ডুপ্লিকেট IP ধরা পড়ে এভাবেই। HSRP ফেইলওভারেও এটা দিয়ে সুইচের MAC টেবিল আপডেট হয়।</p>', run: async G => { await G.fly('R1', 'SW', { label: 'Gratuitous: .1 = আমি', color: C.bc }); await G.all(['PC1', 'PC2', 'PC3'].map(d => G.fly('SW', d, { label: 'GARP', color: C.bc }))); } }
  ],
  fields: [['Opcode', '1 = Request, 2 = Reply'], ['Sender MAC/IP', 'প্রশ্নকারীর ঠিকানা'], ['Target MAC/IP', 'Request-এ MAC 0000…'], ['EtherType', '0x0806']],
  pt: ['Simulation মোডে ফিল্টারে শুধু ARP রাখুন', 'PC1 থেকে PC3 ping দিন', 'খাম ক্লিক করে Opcode ও MAC দেখুন', 'PC-তে arp -a, রাউটারে show ip arp'],
  linux: 'ip neigh show\narp -a\nsudo ip neigh flush all\n# Cisco\nshow ip arp\nclear ip arp 192.168.1.12', ws: 'arp || arp.duplicate-address-detected',
  errors: [['"Destination host unreachable" একই LAN-এ', 'ARP উত্তর নেই: হোস্ট বন্ধ, ভুল VLAN, ফায়ারওয়াল', 'arp -a-তে incomplete; show vlan brief'], ['IP conflict বার্তা', 'দুই ডিভাইসে একই IP', 'show ip arp-এ MAC বদলাচ্ছে'], ['MITM সন্দেহ', 'ARP spoofing — গেটওয়ের MAC হঠাৎ বদলে গেছে', 'DAI চালু করুন (মডিউল ৪)']],
  secure: 'ARP-এ কোনো অথেনটিকেশন নেই — যে কেউ মিথ্যা উত্তর দিতে পারে। সুরক্ষা: DHCP snooping + Dynamic ARP Inspection, স্ট্যাটিক ARP (ছোট জায়গায়), প্রাইভেট VLAN।' },

{ id: 'dhcp', name: 'DHCP', full: 'Dynamic Host Configuration Protocol', layer: 'L7 (UDP)', port: 'UDP 67 সার্ভার / 68 ক্লায়েন্ট', topo: TP.dhcp,
  what: 'নতুন ডিভাইসকে স্বয়ংক্রিয়ভাবে IP, মাস্ক, গেটওয়ে, DNS আর লিজের সময় দেয়। চার ধাপ — DORA। সার্ভার অন্য সাবনেটে থাকলে রাউটারে রিলে (ip helper-address) লাগে, কারণ Discover ব্রডকাস্ট রাউটার পার হয় না।',
  steps: [
   { title: 'D — Discover', body: '<p>PC-A-র কোনো IP নেই। পাঠায় উৎস <code>0.0.0.0:68</code> → গন্তব্য <code>255.255.255.255:67</code>, সাথে নিজের MAC। LAN-এর সবাই পায়।</p>', run: async G => { await G.fly('PC-A', 'SW', { label: 'DISCOVER (ব্রডকাস্ট)', color: C.bc }); await G.all([G.fly('SW', 'PC-B', { label: 'bc', color: C.bc }), G.fly('SW', 'R1', { label: 'bc', color: C.bc })]); } },
   { title: 'রিলে: ব্রডকাস্ট → ইউনিকাস্ট', body: '<p>R1-এর LAN ইন্টারফেসে <code>ip helper-address 10.0.0.5</code>। R1 ব্রডকাস্টকে ইউনিকাস্ট বানিয়ে সার্ভারে পাঠায়, আর <b>giaddr</b> ঘরে নিজের LAN IP (192.168.10.1) লিখে দেয় — এটা দেখেই সার্ভার বোঝে কোন পুল থেকে দিতে হবে।</p>', run: async G => { G.setSub('R1', 'giaddr = 192.168.10.1'); await G.fly('R1', 'DHCP', { label: 'DISCOVER (ইউনিকাস্ট)', color: C.req }); } },
   { title: 'O — Offer', body: '<p>সার্ভার পুল থেকে একটা খালি IP বেছে (আগে ping করে দেখে কেউ ব্যবহার করছে কি না) প্রস্তাব দেয়: 192.168.10.11, মাস্ক, গেটওয়ে, DNS, লিজ ১ দিন।</p>', run: async G => { await G.fly('DHCP', 'R1', { label: 'OFFER .11', color: C.rep }); await G.fly('R1', 'PC-A', { label: 'OFFER .11', color: C.rep }); } },
   { title: 'R — Request', body: '<p>PC-A আবার ব্রডকাস্ট করে "আমি .11 নিচ্ছি" — যাতে অন্য কোনো DHCP সার্ভার (যদি থাকে) জানে তাদের প্রস্তাব নেওয়া হয়নি।</p>', run: async G => { await G.fly('PC-A', 'R1', { label: 'REQUEST .11', color: C.bc }); await G.fly('R1', 'DHCP', { label: 'REQUEST', color: C.req }); } },
   { title: 'A — Acknowledge', body: '<p>সার্ভার নিশ্চিত করে, বাইন্ডিং টেবিলে লেখে। PC-A এখন IP ব্যবহার করতে পারে। লিজের ৫০% সময়ে সে সরাসরি সার্ভারকে নবায়ন অনুরোধ পাঠায় (T1), ৮৭.৫%-এ যেকোনো সার্ভারকে (T2)।</p>', run: async G => { await G.fly('DHCP', 'R1', { label: 'ACK', color: C.rep }); await G.fly('R1', 'PC-A', { label: 'ACK', color: C.rep }); G.setSub('PC-A', '192.168.10.11 ✓'); } }
  ],
  fields: [['op / xid', 'অনুরোধ/উত্তর, লেনদেনের নম্বর'], ['ciaddr / yiaddr', 'ক্লায়েন্টের বর্তমান / প্রস্তাবিত IP'], ['giaddr', 'রিলে এজেন্টের IP'], ['chaddr', 'ক্লায়েন্টের MAC'], ['Options', '1 মাস্ক, 3 গেটওয়ে, 6 DNS, 51 লিজ, 53 মেসেজ টাইপ, 43 WLC অ্যাড্রেস (AP-র জন্য)']],
  pt: ['রাউটারে ip dhcp pool বানান (হাবের ল্যাব ১৮)', 'অথবা Server-PT → Services → DHCP → পুল দিন', 'PC → IP Configuration → DHCP', 'Simulation-এ DHCP ফিল্টার দিয়ে চার ধাপ দেখুন'],
  linux: '# dnsmasq দিয়ে ছোট DHCP সার্ভার\nsudo apt install dnsmasq\n# /etc/dnsmasq.conf\ninterface=eth1\ndhcp-range=192.168.10.100,192.168.10.200,255.255.255.0,12h\ndhcp-option=option:router,192.168.10.1\ndhcp-option=option:dns-server,192.168.10.53\n# ক্লায়েন্টে\nsudo dhclient -v eth0\n# Windows\nipconfig /release && ipconfig /renew', ws: 'dhcp || bootp',
  errors: [['169.254.x.x', 'সার্ভারে পৌঁছায়নি: রিলে নেই, ভুল VLAN, সার্ভার বন্ধ', 'show ip dhcp pool; debug ip dhcp server events'], ['কিছু PC পায়, নতুনরা পায় না', 'পুল শেষ', 'show ip dhcp pool (Leased addresses)'], ['ভুল গেটওয়ে পাচ্ছে', 'নকল DHCP সার্ভার (হোম রাউটার কেউ লাগিয়েছে)', 'ipconfig /all-এ DHCP Server ঠিকানা; DHCP snooping']],
  secure: 'DHCP-তে অথেনটিকেশন নেই। ঝুঁকি: নকল সার্ভার (MITM), starvation (সব IP দখল)। সুরক্ষা: DHCP snooping (শুধু trusted পোর্টে সার্ভার), rate limit, port security।' },

{ id: 'dns', name: 'DNS', full: 'Domain Name System', layer: 'L7', port: 'UDP/TCP 53 · DoT 853 · DoH 443', topo: TP.dns,
  what: 'নাম থেকে IP। ক্লায়েন্ট শুধু একটা রিকার্সিভ রিজলভারকে জিজ্ঞেস করে; রিজলভার রুট → TLD → authoritative সার্ভার ঘুরে উত্তর আনে আর TTL পর্যন্ত ক্যাশে রাখে।',
  steps: [
   { title: 'ক্লায়েন্টের প্রশ্ন (recursive)', body: '<p>OS ক্যাশ ও hosts ফাইলে নেই। রিজলভারকে পাঠায়: "www.example.com-এর A রেকর্ড দাও" — RD (Recursion Desired) ফ্ল্যাগ সহ।</p>', run: async G => { await G.fly('Client', 'Resolver', { label: 'A? www.example.com', color: C.req }); } },
   { title: 'রুট সার্ভার (iterative)', body: '<p>রিজলভারের ক্যাশে নেই। রুট সার্ভার (১৩টা নাম, শত শত কপি) উত্তর জানে না, কিন্তু বলে দেয় <b>.com</b>-এর সার্ভার কারা (referral)।</p>', run: async G => { await G.fly('Resolver', 'Root', { label: 'A? www.example.com', color: C.req }); await G.fly('Root', 'Resolver', { label: '.com NS → a.gtld…', color: C.sec }); } },
   { title: 'TLD সার্ভার', body: '<p>.com সার্ভার বলে example.com-এর authoritative নেম সার্ভার কোনটা।</p>', run: async G => { await G.fly('Resolver', 'TLD', { label: 'A? www.example.com', color: C.req }); await G.fly('TLD', 'Resolver', { label: 'NS ns1.example.com', color: C.sec }); } },
   { title: 'Authoritative উত্তর', body: '<p>example.com-এর নিজের সার্ভার আসল উত্তর দেয়, AA (Authoritative Answer) ফ্ল্যাগ সহ: <code>www.example.com. 3600 IN A 93.184.215.14</code>।</p>', run: async G => { await G.fly('Resolver', 'Auth', { label: 'A? www.example.com', color: C.req }); await G.fly('Auth', 'Resolver', { label: 'A 93.184.215.14 TTL 3600', color: C.rep }); G.setSub('Resolver', 'ক্যাশ: ১ ঘণ্টা'); } },
   { title: 'ক্লায়েন্টে উত্তর ও ক্যাশ', body: '<p>রিজলভার ক্লায়েন্টকে দেয় এবং ৩৬০০ সেকেন্ড মনে রাখে। পরের কেউ জিজ্ঞেস করলে সঙ্গে সঙ্গে উত্তর — এজন্য DNS বদলালে "প্রোপাগেশন" সময় লাগে (পুরনো ক্যাশ শেষ হওয়া পর্যন্ত)।</p>', run: async G => { await G.fly('Resolver', 'Client', { label: 'A 93.184.215.14', color: C.rep }); G.setSub('Client', 'www → 93.184.215.14'); } }
  ],
  fields: [['A / AAAA', 'নাম → IPv4 / IPv6'], ['CNAME', 'উপনাম (www → example.com)'], ['MX', 'মেইল সার্ভার, অগ্রাধিকার সহ'], ['NS / SOA', 'ডোমেইনের নেম সার্ভার / জোনের মূল তথ্য'], ['PTR', 'IP → নাম (রিভার্স)'], ['TXT', 'SPF, DKIM, DMARC, যাচাই'], ['TTL', 'কত সেকেন্ড ক্যাশ']],
  pt: ['Server-PT → Services → DNS → On', 'Name: www.lab.local, Type A, Address দিন → Add', 'PC-তে DNS Server = ঐ সার্ভার', 'Web Browser-এ http://www.lab.local; Simulation-এ DNS দেখুন'],
  linux: '# প্রশ্ন করা\ndig www.example.com\ndig +trace www.example.com\ndig MX gmail.com +short\ndig -x 8.8.8.8\nnslookup -type=TXT example.com\n# BIND জোন ফাইলের নমুনা (/etc/bind/db.lab.local)\n$TTL 3600\n@   IN SOA ns1.lab.local. admin.lab.local. (2026120801 3600 900 604800 300)\n    IN NS  ns1.lab.local.\n    IN MX 10 mail.lab.local.\nns1 IN A   192.168.10.53\nwww IN A   192.168.10.80\nmail IN A  192.168.10.25', ws: 'dns || udp.port == 53',
  errors: [['IP দিয়ে চলে, নাম দিয়ে না', 'DNS সার্ভার ভুল/অপ্রাপ্য', 'nslookup নাম সার্ভার'], ['NXDOMAIN', 'রেকর্ড নেই বা বানান ভুল', 'dig +trace'], ['SERVFAIL', 'authoritative সার্ভার উত্তর দিচ্ছে না বা DNSSEC ব্যর্থ', 'dig @authoritative'], ['বদলানোর পরও পুরনো IP', 'ক্যাশ/TTL', 'ipconfig /flushdns; TTL দেখুন']],
  secure: 'ঝুঁকি: cache poisoning, spoofing, DNS tunneling দিয়ে ডেটা পাচার, amplification DDoS। সুরক্ষা: DNSSEC (উত্তরে ডিজিটাল সই), DoT/DoH (এনক্রিপশন), রিকার্সন শুধু নিজের ক্লায়েন্টের জন্য, Cisco Umbrella/DNS ফিল্টারিং।' },

{ id: 'icmp', name: 'ICMP · ping · traceroute', full: 'Internet Control Message Protocol', layer: 'L3', port: 'IP protocol 1 (পোর্ট নেই)', topo: TP.trace,
  what: 'এরর আর ডায়াগনস্টিক বার্তা। ping = Echo Request/Reply। traceroute = TTL ১, ২, ৩… করে পাঠিয়ে প্রতিটা রাউটারের "Time Exceeded" বার্তা থেকে পথ বের করা।',
  steps: [
   { title: 'ping: Echo Request/Reply', body: '<p>type 8 যায়, type 0 ফেরে। সময় (RTT) আর TTL দেখায়। ৫টার মধ্যে ৫টা = !!!!! (Cisco), . = টাইমআউট, U = unreachable।</p>', run: async G => { await G.fly('PC', 'Dst', { label: 'Echo Request', color: C.req }); await G.fly('Dst', 'PC', { label: 'Echo Reply TTL=117', color: C.rep }); } },
   { title: 'traceroute: TTL = 1', body: '<p>প্রথম রাউটার TTL ১ থেকে ০ করে, প্যাকেট ফেলে দেয় আর ফেরত পাঠায় ICMP type 11 "Time Exceeded" — নিজের IP সহ। হপ ১ জানা গেল।</p>', run: async G => { await G.fly('PC', 'R1', { label: 'TTL=1', color: C.req }); G.mark('R1', 'TTL 0 → ফেলে দিলাম', '#e29a2d'); await G.fly('R1', 'PC', { label: 'Time Exceeded', color: C.sec }); } },
   { title: 'TTL = 2, 3…', body: '<p>প্রতিবার TTL এক করে বাড়ে, পরের রাউটার উত্তর দেয়। Windows tracert ICMP পাঠায়; Linux traceroute ডিফল্টে UDP উঁচু পোর্টে, Cisco-ও UDP।</p>', run: async G => { await G.fly('PC', 'R2', { label: 'TTL=2', color: C.req }); await G.fly('R2', 'PC', { label: 'Time Exceeded', color: C.sec }); await G.fly('PC', 'R3', { label: 'TTL=3', color: C.req }); await G.fly('R3', 'PC', { label: 'Time Exceeded', color: C.sec }); } },
   { title: 'গন্তব্যে পৌঁছানো', body: '<p>শেষে গন্তব্য উত্তর দেয় (Echo Reply বা UDP-তে Port Unreachable) — traceroute থামে। কোনো হপে <code>* * *</code> মানে ঐ রাউটার ICMP উত্তর দেয় না — সবসময় সমস্যা নয়।</p>', run: async G => { await G.fly('PC', 'Dst', { label: 'TTL=4', color: C.req }); await G.fly('Dst', 'PC', { label: 'Echo Reply ✓', color: C.rep }); } }
  ],
  fields: [['Type 0 / 8', 'Echo Reply / Request'], ['Type 3', 'Unreachable (code 0 নেট, 1 হোস্ট, 3 পোর্ট, 4 MTU, 13 ACL)'], ['Type 11', 'Time Exceeded'], ['Type 5', 'Redirect']],
  pt: ['ping ও tracert PC-র Command Prompt-এ', 'রাউটারে ping / traceroute, extended ping (শুধু ping লিখে Enter)', 'Simulation-এ ICMP ফিল্টার'],
  linux: 'ping -c 4 8.8.8.8\nping -M do -s 1472 8.8.8.8   # MTU পরীক্ষা (DF সেট)\ntraceroute 8.8.8.8\nmtr 8.8.8.8\n# Windows\nping -f -l 1472 8.8.8.8\ntracert -d 8.8.8.8\npathping 8.8.8.8', ws: 'icmp || icmpv6',
  errors: [['Request timed out', 'ফায়ারওয়াল ICMP ব্লক বা ফেরার রুট নেই', 'অন্য প্রোটোকলে (TCP) পরীক্ষা'], ['TTL expired in transit', 'রাউটিং লুপ', 'traceroute-এ একই হপ ঘুরছে'], ['বড় প্যাকেটে ব্যর্থ, ছোটয় সফল', 'MTU সমস্যা (VPN/PPPoE)', 'DF সহ ping, ip tcp adjust-mss 1360']],
  secure: 'পুরো ICMP ব্লক করবেন না — Path MTU Discovery ভেঙে যায়। শুধু echo সীমিত করুন, rate-limit দিন (ICMP flood ঠেকাতে), বাইরে থেকে redirect বন্ধ।' },

{ id: 'https', name: 'HTTP ও HTTPS (TLS)', full: 'HyperText Transfer Protocol + Transport Layer Security', layer: 'L7 (+L6 এনক্রিপশন)', port: 'TCP 80 · TCP 443 (HTTP/3: UDP 443)', topo: TP.lan('server'),
  what: 'ওয়েবের ভাষা: অনুরোধ (GET, POST…) আর উত্তর (200, 301, 404, 500…)। HTTPS = HTTP-এর নিচে TLS: সার্ভারের সার্টিফিকেট যাচাই, তারপর এনক্রিপ্টেড চ্যানেল।',
  steps: [
   { title: 'TCP হ্যান্ডশেক', body: '<p>SYN → SYN-ACK → ACK, পোর্ট 443।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'SYN', color: C.tcp }); await G.fly('Server', 'Client', { label: 'SYN-ACK', color: C.tcp }); await G.fly('Client', 'Server', { label: 'ACK', color: C.tcp }); } },
   { title: 'ClientHello', body: '<p>ক্লায়েন্ট জানায় কোন TLS ভার্সন ও সাইফার পারে, একটা র‍্যান্ডম সংখ্যা, <b>SNI</b> (কোন সাইট চাই — এটা এখনো খোলা থাকে), আর নিজের key share (ECDHE)।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'ClientHello · SNI', color: C.sec }); } },
   { title: 'ServerHello + সার্টিফিকেট', body: '<p>সার্ভার সাইফার বেছে নেয়, নিজের key share দেয়, আর পাঠায় <b>সার্টিফিকেট</b> (ডোমেইন নাম, পাবলিক কী, CA-র সই)। TLS 1.3-এ এখান থেকেই বাকিটা এনক্রিপ্টেড।</p>', run: async G => { await G.fly('Server', 'Client', { label: 'ServerHello · Cert · Finished', color: C.sec }); } },
   { title: 'যাচাই ও চাবি', body: '<p>ব্রাউজার যাচাই করে: সই কি বিশ্বস্ত CA-র? নাম কি মেলে? মেয়াদ আছে? তারপর দুই পাশে ECDHE দিয়ে একই সেশন কী বের হয় — কী কখনো তারে যায় না।</p>', run: async G => { G.setSub('Client', 'সার্টিফিকেট ✓ · সেশন কী তৈরি'); await G.fly('Client', 'Server', { label: 'Finished', color: C.sec }); } },
   { title: 'এনক্রিপ্টেড HTTP', body: '<p><code>GET / HTTP/1.1</code> → <code>200 OK</code>। Wireshark-এ শুধু "Application Data" দেখবেন — বিষয়বস্তু পড়া যায় না।</p>', run: async G => { await G.fly('Client', 'Server', { label: '🔒 GET /', color: C.req }); await G.fly('Server', 'Client', { label: '🔒 200 OK', color: C.rep }); } }
  ],
  fields: [['মেথড', 'GET পড়া, POST পাঠানো, PUT/PATCH বদলানো, DELETE'], ['স্ট্যাটাস', '2xx সফল, 3xx রিডাইরেক্ট, 4xx ক্লায়েন্টের ভুল (401, 403, 404), 5xx সার্ভারের ভুল (500, 502, 503)'], ['হেডার', 'Host, User-Agent, Cookie, Content-Type, Strict-Transport-Security'], ['TLS', 'ভার্সন (1.2/1.3), সাইফার স্যুট, সার্টিফিকেট চেইন']],
  pt: ['Server-PT → HTTP/HTTPS On, index.html এডিট করুন', 'PC → Web Browser → http:// বা https://সার্ভার-IP', 'Simulation-এ HTTP ও TCP ফিল্টার'],
  linux: 'curl -v http://example.com\ncurl -vI https://example.com\nopenssl s_client -connect example.com:443 -servername example.com\n# সার্টিফিকেটের মেয়াদ\necho | openssl s_client -connect example.com:443 2>/dev/null | openssl x509 -noout -dates\n# Nginx চালু\nsudo apt install nginx && sudo systemctl status nginx', ws: 'http || tls.handshake.type == 1',
  errors: [['ERR_CERT_DATE_INVALID / NET::ERR_CERT', 'মেয়াদোত্তীর্ণ বা ভুল নামের সার্টিফিকেট, ঘড়ি ভুল (NTP!)', 'openssl x509 -dates; PC-র সময়'], ['502 Bad Gateway', 'প্রক্সি/লোড ব্যালান্সার পেছনের সার্ভারে পৌঁছাতে পারছে না', 'ব্যাকএন্ড সার্ভিস ও পোর্ট'], ['Connection timed out', 'ফায়ারওয়াল/ACL 443 ব্লক', 'Test-NetConnection -Port 443']],
  secure: 'HTTP-তে সব প্লেইন টেক্সট — পাসওয়ার্ড চুরি যায়। শুধু HTTPS, TLS 1.2+ (ভালো হয় 1.3), HSTS হেডার, Let\'s Encrypt দিয়ে ফ্রি সার্টিফিকেট, WAF দিয়ে SQLi/XSS ঠেকানো।' },

{ id: 'smtp', name: 'SMTP (ইমেইল পাঠানো)', full: 'Simple Mail Transfer Protocol', layer: 'L7', port: 'TCP 25 (সার্ভার↔সার্ভার) · 587 (ক্লায়েন্ট, STARTTLS) · 465 (TLS)', topo: TP.mail,
  what: 'মেইল "ঠেলে দেওয়ার" প্রোটোকল। Alice-এর অ্যাপ নিজের সার্ভারে জমা দেয় (587), সার্ভার DNS-এ প্রাপকের MX খুঁজে সেই সার্ভারে পৌঁছে দেয় (25)। প্রাপক সার্ভার SPF/DKIM/DMARC দেখে ঠিক করে আসল না নকল।',
  steps: [
   { title: 'জমা দেওয়া (Submission, 587)', body: '<p>Alice-এর মেইল অ্যাপ (MUA) smtp.a.com:587-এ সংযোগ করে, <code>EHLO</code>, তারপর <code>STARTTLS</code> দিয়ে এনক্রিপশন চালু, তারপর <code>AUTH</code> (ইউজার/পাসওয়ার্ড) — শুধু নিজের ইউজাররাই পাঠাতে পারে।</p>', run: async G => { await G.fly('Alice', 'MailA', { label: 'EHLO · STARTTLS · AUTH', color: C.sec }); await G.fly('Alice', 'MailA', { label: 'MAIL FROM · RCPT TO · DATA', color: C.req }); G.setSub('MailA', 'কিউতে রাখা হলো'); } },
   { title: 'MX খোঁজা', body: '<p>সার্ভার DNS-কে জিজ্ঞেস করে: b.com-এর মেইল কোন সার্ভার নেয়? <code>b.com MX 10 mx.b.com</code>। তারপর mx.b.com-এর A রেকর্ড।</p>', run: async G => { await G.fly('MailA', 'DNS', { label: 'MX? b.com', color: C.req }); await G.fly('DNS', 'MailA', { label: 'MX 10 mx.b.com', color: C.rep }); } },
   { title: 'সার্ভার থেকে সার্ভার (25)', body: '<p>smtp.a.com → mx.b.com:25। সংলাপ:</p><p><code>220 mx.b.com ESMTP</code> · <code>EHLO smtp.a.com</code> · <code>MAIL FROM:&lt;alice@a.com&gt;</code> · <code>RCPT TO:&lt;bob@b.com&gt;</code> · <code>DATA</code> … <code>.</code> · <code>250 OK queued</code></p>', run: async G => { await G.fly('MailA', 'MailB', { label: 'SMTP :25 (STARTTLS)', color: C.req }); } },
   { title: 'আসল কি না যাচাই', body: '<ul><li><b>SPF</b>: a.com-এর TXT রেকর্ডে কি এই সার্ভারের IP অনুমোদিত?</li><li><b>DKIM</b>: মেইলের ডিজিটাল সই a.com-এর পাবলিক কী দিয়ে মেলে?</li><li><b>DMARC</b>: ব্যর্থ হলে কী করতে হবে (none/quarantine/reject), আর From ঠিকানার সাথে মিল আছে কি না</li></ul><p>ব্যর্থ হলে স্প্যাম বা বাতিল।</p>', run: async G => { await G.fly('MailB', 'DNS', { label: 'TXT? SPF · DKIM · DMARC', color: C.req }); await G.fly('DNS', 'MailB', { label: 'v=spf1 … p=reject', color: C.rep }); G.setSub('MailB', 'SPF pass · DKIM pass ✓'); } },
   { title: 'মেইলবক্সে জমা', body: '<p>mx.b.com মেইলটা Bob-এর মেইলবক্সে রাখে। এবার Bob <b>IMAP বা POP3</b> দিয়ে পড়বে — SMTP-র কাজ শেষ।</p>', run: async G => { G.mark('MailB', '📥 Bob-এর ইনবক্সে', '#5b4a8a'); await G.sleep(300); } }
  ],
  fields: [['কমান্ড', 'EHLO, STARTTLS, AUTH, MAIL FROM, RCPT TO, DATA, QUIT'], ['উত্তর কোড', '220 প্রস্তুত, 250 ঠিক আছে, 354 ডেটা দিন, 421/450 সাময়িক (পরে চেষ্টা), 550 স্থায়ী প্রত্যাখ্যান, 535 অথেনটিকেশন ব্যর্থ'], ['এনভেলপ বনাম হেডার', 'MAIL FROM (এনভেলপ) আর মেইলের From: আলাদা হতে পারে — স্পুফিং এখানেই'], ['DNS রেকর্ড', 'MX, SPF (TXT), DKIM (selector._domainkey TXT), DMARC (_dmarc TXT), PTR']],
  pt: ['Server-PT → EMAIL → Domain: lab.local, ইউজার বানান', 'DNS-এ mail.lab.local A রেকর্ড', 'PC → Desktop → Email: Incoming/Outgoing server = mail.lab.local', 'মেইল পাঠিয়ে Simulation-এ SMTP দেখুন (PT-তে POP3 আছে, IMAP নেই)'],
  linux: '# Postfix ইনস্টল (Internet Site)\nsudo apt install postfix mailutils\n# পরীক্ষা: হাতে SMTP\nopenssl s_client -starttls smtp -connect mail.lab.local:587 -crlf\n# swaks দিয়ে টেস্ট মেইল\nswaks --to bob@lab.local --server mail.lab.local --port 587 --auth LOGIN --tls\n# DNS রেকর্ড দেখা\ndig MX gmail.com +short\ndig TXT _dmarc.gmail.com +short\n# কিউ ও লগ\nmailq\nsudo tail -f /var/log/mail.log', ws: 'smtp || tcp.port in {25 587 465}',
  errors: [['550 5.7.1 Relaying denied', 'অথেনটিকেশন ছাড়া অন্য ডোমেইনে পাঠানোর চেষ্টা', 'ক্লায়েন্টে 587 + AUTH'], ['মেইল সরাসরি স্প্যামে', 'SPF/DKIM/DMARC নেই বা ভুল, PTR নেই', 'মেইলের হেডারে Authentication-Results'], ['Connection timed out :25', 'ISP আউটবাউন্ড 25 ব্লক করে (বাসার লাইনে সাধারণ)', 'রিলে সার্ভিস বা 587 ব্যবহার'], ['421 Try again later', 'গ্রেলিস্টিং/রেট লিমিট', 'কিউ নিজে থেকে আবার চেষ্টা করবে']],
  secure: 'SMTP-তে নিজে থেকে কোনো যাচাই নেই — যে কেউ From: বানাতে পারে। সুরক্ষা: SPF + DKIM + DMARC (p=reject পর্যন্ত), STARTTLS/MTA-STS, ওপেন রিলে বন্ধ, Email Threat Defense/স্প্যাম ফিল্টার, ক্লায়েন্টে MFA।' },

{ id: 'imap', name: 'IMAP (ইমেইল পড়া)', full: 'Internet Message Access Protocol', layer: 'L7', port: 'TCP 143 (STARTTLS) · 993 (IMAPS)', topo: TP.mail,
  what: 'মেইল সার্ভারেই থাকে, আপনি সব ডিভাইস থেকে একই ফোল্ডার, একই "পড়া/না-পড়া" দেখেন। POP3 মেইল নামিয়ে সাধারণত সার্ভার থেকে মুছে দেয় — এক ডিভাইসের জন্য।',
  steps: [
   { title: 'TLS সংযোগ (993)', body: '<p>Bob-এর ফোন mx.b.com:993-এ সরাসরি TLS দিয়ে সংযোগ করে। সার্ভার: <code>* OK IMAP4rev1 ready</code></p>', run: async G => { await G.fly('Bob', 'MailB', { label: 'TLS :993', color: C.sec }); await G.fly('MailB', 'Bob', { label: '* OK ready', color: C.rep }); } },
   { title: 'লগইন', body: '<p>প্রতিটা কমান্ডের আগে একটা ট্যাগ: <code>a1 LOGIN bob ****</code> → <code>a1 OK</code>। বড় সার্ভিসে (Gmail, Microsoft 365) পাসওয়ার্ডের বদলে OAuth2 টোকেন।</p>', run: async G => { await G.fly('Bob', 'MailB', { label: 'a1 LOGIN', color: C.req }); await G.fly('MailB', 'Bob', { label: 'a1 OK', color: C.rep }); } },
   { title: 'ফোল্ডার ও ইনবক্স', body: '<p><code>a2 LIST "" "*"</code> → INBOX, Sent, Spam…<br><code>a3 SELECT INBOX</code> → <code>* 12 EXISTS</code>, <code>* 1 RECENT</code></p>', run: async G => { await G.fly('Bob', 'MailB', { label: 'a3 SELECT INBOX', color: C.req }); await G.fly('MailB', 'Bob', { label: '12 EXISTS · 1 RECENT', color: C.rep }); } },
   { title: 'শুধু হেডার, পরে বডি', body: '<p><code>a4 FETCH 12 (FLAGS BODY.PEEK[HEADER])</code> — শুধু বিষয় ও প্রেরক আনে, দ্রুত। খুললে বডি। পড়লে সার্ভারে <code>\\Seen</code> ফ্ল্যাগ বসে — ল্যাপটপেও "পড়া" দেখাবে।</p>', run: async G => { await G.fly('Bob', 'MailB', { label: 'FETCH header', color: C.req }); await G.fly('MailB', 'Bob', { label: 'From: alice · Subject', color: C.rep }); G.setSub('Bob', 'নতুন মেইল: Alice'); } },
   { title: 'IDLE: সাথে সাথে নোটিফিকেশন', body: '<p><code>a5 IDLE</code> দিয়ে সংযোগ খোলা রাখে; নতুন মেইল এলে সার্ভার নিজেই জানায় <code>* 13 EXISTS</code>। POP3-তে এটা নেই — বারবার জিজ্ঞেস করতে হয়।</p>', run: async G => { await G.fly('Bob', 'MailB', { label: 'IDLE', color: C.req }); await G.sleep(400); await G.fly('MailB', 'Bob', { label: '* 13 EXISTS (নতুন!)', color: C.rep }); } }
  ],
  fields: [['IMAP কমান্ড', 'LOGIN, LIST, SELECT, FETCH, STORE (ফ্ল্যাগ), SEARCH, IDLE, LOGOUT'], ['ফ্ল্যাগ', '\\Seen, \\Answered, \\Flagged, \\Deleted'], ['POP3 কমান্ড', 'USER, PASS, STAT, LIST, RETR, DELE, QUIT (পোর্ট 110 / 995)'], ['IMAP বনাম POP3', 'IMAP: সার্ভারে থাকে, বহু ডিভাইস। POP3: নামিয়ে আনে, অফলাইন, সার্ভারে জায়গা বাঁচায়']],
  pt: ['PT-তে IMAP নেই — POP3 দিয়ে একই ধারণা: PC Email-এ Incoming = POP3 সার্ভার', 'IMAP-এর জন্য Linux VM-এ Dovecot (নিচের কমান্ড) আর Thunderbird ক্লায়েন্ট'],
  linux: '# Dovecot IMAP সার্ভার\nsudo apt install dovecot-imapd\n# /etc/dovecot/conf.d/10-ssl.conf: ssl = required\n# হাতে IMAP পরীক্ষা\nopenssl s_client -connect mail.lab.local:993 -crlf -quiet\na1 LOGIN bob Passw0rd\na2 LIST "" "*"\na3 SELECT INBOX\na4 FETCH 1 (BODY.PEEK[HEADER.FIELDS (FROM SUBJECT)])\na5 LOGOUT', ws: 'imap || tcp.port in {143 993}',
  errors: [['AUTHENTICATIONFAILED', 'ভুল পাসওয়ার্ড বা অ্যাপ পাসওয়ার্ড/OAuth লাগে', 'সার্ভার লগ /var/log/mail.log'], ['সার্টিফিকেট সতর্কতা', 'স্ব-স্বাক্ষরিত বা নাম মেলে না', 'openssl s_client'], ['ফোনে পড়া মেইল ল্যাপটপে না-পড়া', 'একটা ডিভাইস POP3-তে সেট', 'সব ডিভাইসে IMAP']],
  secure: 'প্লেইন 143/110-তে পাসওয়ার্ড খোলা যায় — শুধু 993/995 বা STARTTLS বাধ্যতামূলক। MFA/OAuth2, ব্রুট-ফোর্স ঠেকাতে fail2ban, পুরনো ক্লায়েন্টের "less secure apps" বন্ধ।' },

{ id: 'ssh', name: 'SSH · Telnet', full: 'Secure Shell', layer: 'L7', port: 'TCP 22 (Telnet 23)', topo: TP.lan('router'),
  what: 'ডিভাইসে নিরাপদ রিমোট লগইন ও ফাইল ট্রান্সফার (SCP/SFTP)। Telnet একই কাজ করে কিন্তু সব প্লেইন টেক্সটে — পাসওয়ার্ড Wireshark-এ সরাসরি পড়া যায়।',
  steps: [
   { title: 'ভার্সন ও কী বিনিময়', body: '<p>TCP 22-এর পর দুই পাশ ভার্সন জানায় (SSH-2.0)। তারপর Diffie-Hellman দিয়ে সেশন কী তৈরি — তারে কী যায় না।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'SSH-2.0 · KEX init', color: C.sec }); await G.fly('Server', 'Client', { label: 'KEX reply · host key', color: C.sec }); } },
   { title: 'হোস্ট কী যাচাই', body: '<p>প্রথমবার: "The authenticity of host … can\'t be established" — ফিঙ্গারপ্রিন্ট মিলিয়ে yes। পরে বদলে গেলে বড় সতর্কবার্তা (MITM সন্দেহ)।</p>', run: async G => { G.setSub('Client', 'known_hosts-এ সেভ'); await G.sleep(500); } },
   { title: 'ইউজার অথেনটিকেশন', body: '<p>পাসওয়ার্ড বা (ভালো) পাবলিক কী। Cisco-তে <code>login local</code> বা AAA।</p>', run: async G => { await G.fly('Client', 'Server', { label: '🔒 user admin · key/pass', color: C.req }); await G.fly('Server', 'Client', { label: '🔒 R1#', color: C.rep }); } },
   { title: 'তুলনা: Telnet', body: '<p>একই লগইন Telnet-এ — প্রতিটা অক্ষর আলাদা প্যাকেটে খোলা অবস্থায়। Wireshark → Follow TCP Stream দিলে পাসওয়ার্ড দেখা যায়।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'P a s s w o r d (খোলা!)', color: C.bad }); G.mark('SW', '👁 যে কেউ পড়তে পারে', '#c62828'); } }
  ],
  fields: [['লেয়ার', 'Transport (এনক্রিপশন), User auth, Connection (চ্যানেল)'], ['কী', 'ed25519 বা RSA 2048+'], ['SCP/SFTP', 'একই SSH-এর ওপর ফাইল']],
  pt: ['হাবের ল্যাব ০২ (রাউটারে SSH)', 'PC → Command Prompt: ssh -l admin 192.168.10.1'],
  linux: 'ssh-keygen -t ed25519\nssh-copy-id admin@192.168.10.5\nssh -v admin@192.168.10.5\nscp running-config.txt admin@192.168.10.5:/tmp/\n# Cisco-তে SCP সার্ভার\nip scp server enable\n# /etc/ssh/sshd_config হার্ডেনিং\nPermitRootLogin no\nPasswordAuthentication no', ws: 'ssh || telnet',
  errors: [['Connection refused', 'SSH চালু নেই, transport input ssh নেই', 'show ip ssh; show run | s line vty'], ['% No RSA keys found', 'crypto key generate rsa দেওয়া হয়নি', 'show crypto key mypubkey rsa'], ['পুরনো ডিভাইসে "no matching key exchange"', 'পুরনো অ্যালগরিদম', 'ক্লায়েন্টে -oKexAlgorithms=+… (সাময়িক), IOS আপগ্রেড']],
  secure: 'Telnet বন্ধ (transport input ssh), SSH v2, শক্ত পাসওয়ার্ড বা কী, VTY-তে access-class দিয়ে শুধু ম্যানেজমেন্ট সাবনেট, login block-for দিয়ে ব্রুট-ফোর্স ঠেকানো।' },

{ id: 'ftp', name: 'FTP · SFTP · TFTP', full: 'File Transfer Protocols', layer: 'L7', port: 'FTP 20/21 · SFTP 22 · TFTP UDP 69', topo: TP.lan('server'),
  what: 'FTP দুইটা সংযোগ ব্যবহার করে — কন্ট্রোল (21) আর ডেটা (active-এ 20, passive-এ সার্ভারের উঁচু পোর্ট)। ফায়ারওয়াল আর NAT-এর সাথে ঝামেলা এখান থেকেই। TFTP সবচেয়ে সরল (কোনো লগইন নেই) — IOS ও কনফিগ কপির জন্য।',
  steps: [
   { title: 'কন্ট্রোল চ্যানেল (21)', body: '<p><code>USER</code>, <code>PASS</code> (খোলা!), <code>PASV</code>।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'USER · PASS · PASV', color: C.req }); await G.fly('Server', 'Client', { label: '227 Entering Passive (…,195,80)', color: C.rep }); } },
   { title: 'ডেটা চ্যানেল (আলাদা পোর্ট)', body: '<p>Passive মোডে ক্লায়েন্ট সার্ভারের দেওয়া পোর্টে (195×256+80 = 50000) দ্বিতীয় সংযোগ খোলে, তারপর <code>RETR file</code>। ফায়ারওয়ালে ঐ পোর্ট রেঞ্জ খোলা না থাকলে লগইন হয় কিন্তু ফাইল আসে না।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'TCP :50000 · RETR', color: C.req }); await G.fly('Server', 'Client', { label: 'ফাইলের ডেটা', color: C.rep }); } },
   { title: 'TFTP: রাউটারের কনফিগ ব্যাকআপ', body: '<p><code>copy running-config tftp:</code> — UDP 69, ব্লক ধরে ধরে পাঠায়, প্রতিটার ACK। দ্রুত ও সরল, কিন্তু কোনো এনক্রিপশন বা লগইন নেই — শুধু নিরাপদ ম্যানেজমেন্ট নেটওয়ার্কে।</p>', run: async G => { await G.fly('Client', 'Server', { label: 'WRQ config', color: C.req }); for (let i = 1; i <= 3; i++) { await G.fly('Client', 'Server', { label: 'DATA #' + i, color: C.req, dur: 0.5 }); await G.fly('Server', 'Client', { label: 'ACK #' + i, color: C.rep, dur: 0.5 }); } } }
  ],
  fields: [['FTP কোড', '220 প্রস্তুত, 230 লগইন সফল, 530 লগইন ব্যর্থ, 425 ডেটা সংযোগ খোলা যায়নি, 226 ট্রান্সফার শেষ'], ['Active বনাম Passive', 'Active: সার্ভার ক্লায়েন্টে সংযোগ খোলে (NAT-এ ভাঙে)। Passive: ক্লায়েন্ট খোলে (আজকের ডিফল্ট)']],
  pt: ['Server-PT → FTP/TFTP On, ইউজার বানান', 'রাউটারে: copy running-config tftp: → সার্ভারের IP', 'PC: ftp 192.168.1.100'],
  linux: 'sftp admin@192.168.1.100\n# TFTP সার্ভার\nsudo apt install tftpd-hpa\n# Cisco-তে ব্যাকআপ\ncopy running-config tftp://192.168.1.100/R1-backup.cfg\ncopy running-config scp://admin@192.168.1.100/R1.cfg', ws: 'ftp || ftp-data || tftp',
  errors: [['লগইন হয়, ls/ফাইল আসে না', 'ডেটা চ্যানেলের পোর্ট ফায়ারওয়ালে বন্ধ', 'passive মোড, পোর্ট রেঞ্জ খুলুন'], ['%Error opening tftp://… (Timed out)', 'TFTP সার্ভারে পৌঁছায় না বা UDP 69 ব্লক', 'ping, সার্ভারে ফোল্ডার পারমিশন']],
  secure: 'FTP ও TFTP প্লেইন টেক্সট — ইন্টারনেটে কখনো নয়। SFTP/SCP (SSH-এর ওপর) বা FTPS ব্যবহার করুন। Cisco কনফিগ ব্যাকআপে scp: ।' },

{ id: 'ntp', name: 'NTP', full: 'Network Time Protocol', layer: 'L7', port: 'UDP 123', topo: TP.mgmt,
  what: 'সব ডিভাইসের ঘড়ি মিলিয়ে রাখে। ঘড়ি ভুল হলে লগ মেলানো যায় না, সার্টিফিকেট "মেয়াদোত্তীর্ণ" দেখায়, Kerberos/AAA ব্যর্থ হয়। স্তর (stratum): ০ = পারমাণবিক ঘড়ি/GPS, ১ = তার সাথে সরাসরি যুক্ত সার্ভার, এভাবে নিচে।',
  steps: [
   { title: 'ক্লায়েন্টের অনুরোধ', body: '<p>R1 পাঠায় নিজের পাঠানোর সময় (T1)।</p>', run: async G => { await G.fly('R1', 'NTP', { label: 'T1', color: C.req }); } },
   { title: 'সার্ভারের উত্তর', body: '<p>সার্ভার যোগ করে পাওয়ার সময় (T2) আর পাঠানোর সময় (T3)। R1 পাওয়ার সময় T4 নোট করে। অফসেট = ((T2−T1)+(T3−T4))/2, দেরি = (T4−T1)−(T3−T2)। পথের দেরি বাদ দিয়ে ঘড়ি ঠিক করে।</p>', run: async G => { await G.fly('NTP', 'R1', { label: 'T2 · T3 · stratum 2', color: C.rep }); G.setSub('R1', 'synchronized · stratum 3'); } },
   { title: 'বাকিরা R1 থেকে', body: '<p>সুইচগুলো R1-কে সার্ভার বানায় (stratum 4) — বাইরের সার্ভারে সবার যাওয়ার দরকার নেই।</p>', run: async G => { await G.fly('SW1', 'R1', { label: 'NTP', color: C.req }); await G.fly('R1', 'SW1', { label: 'stratum 3', color: C.rep }); } }
  ],
  fields: [['Stratum', '১–১৫; ১৬ মানে অসিঙ্ক্রোনাইজড'], ['Mode', 'client, server, peer, broadcast'], ['Reference ID', 'কোথা থেকে সময় নিচ্ছে']],
  pt: ['Server-PT → Services → NTP On', 'রাউটারে ntp server <IP>', 'show ntp status, show clock'],
  linux: '# Cisco\nntp server 10.9.9.1 prefer\nclock timezone BST 6\nntp authentication-key 1 md5 NtpKey1\nntp authenticate\nntp trusted-key 1\nshow ntp associations\n# Linux (chrony)\nchronyc sources -v\ntimedatectl', ws: 'ntp',
  errors: [['Clock is unsynchronized', 'সার্ভারে পৌঁছায় না, UDP 123 ব্লক, অথেনটিকেশন মেলেনি', 'show ntp associations detail'], ['সার্টিফিকেট/VPN হঠাৎ ব্যর্থ', 'ঘড়ি অনেক পিছিয়ে', 'show clock']],
  secure: 'NTP অথেনটিকেশন (কী), শুধু বিশ্বস্ত সার্ভার, ইন্টারনেট থেকে নিজের NTP সার্ভারে প্রশ্ন বন্ধ (amplification ঠেকাতে), নতুন সিস্টেমে NTS।' },

{ id: 'snmp', name: 'SNMP', full: 'Simple Network Management Protocol', layer: 'L7', port: 'UDP 161 (প্রশ্ন) · 162 (trap)', topo: TP.mgmt,
  what: 'মনিটরিং সার্ভার (NMS) ডিভাইসের CPU, ইন্টারফেস, ট্রাফিক জিজ্ঞেস করে (GET/WALK); ডিভাইস কিছু ঘটলে নিজে জানায় (TRAP)। তথ্য সাজানো থাকে MIB-এ, প্রতিটার একটা OID নম্বর।',
  steps: [
   { title: 'GET অনুরোধ', body: '<p>NMS → R1:161 — "sysUpTime (1.3.6.1.2.1.1.3.0) কত?" v2c-তে community স্ট্রিং খোলা অবস্থায়, v3-তে ইউজার + অথেনটিকেশন + এনক্রিপশন।</p>', run: async G => { await G.fly('NMS', 'R1', { label: 'GET sysUpTime', color: C.req }); await G.fly('R1', 'NMS', { label: 'Response: 3d 4h', color: C.rep }); } },
   { title: 'WALK: পুরো টেবিল', body: '<p>GETNEXT/GETBULK দিয়ে একটার পর একটা — যেমন সব ইন্টারফেসের নাম ও ট্রাফিক কাউন্টার। গ্রাফ এভাবেই বানানো হয়।</p>', run: async G => { for (let i = 0; i < 3; i++) { await G.fly('NMS', 'SW1', { label: 'GETNEXT ifTable', color: C.req, dur: 0.6 }); await G.fly('SW1', 'NMS', { label: 'Gi0/' + (i + 1) + ' in/out', color: C.rep, dur: 0.6 }); } } },
   { title: 'TRAP: ডিভাইস নিজেই জানায়', body: '<p>SW1-এর একটা পোর্ট ডাউন — সাথে সাথে UDP 162-এ linkDown trap। (INFORM হলে NMS প্রাপ্তি নিশ্চিত করে।)</p>', run: async G => { G.flash('SW1', '#ff5a5a'); await G.fly('SW1', 'NMS', { label: 'TRAP linkDown Gi0/5', color: C.bad }); G.setSub('NMS', '⚠ SW1 Gi0/5 down'); } }
  ],
  fields: [['ভার্সন', 'v1/v2c: community স্ট্রিং (পাসওয়ার্ডের মতো, খোলা)। v3: noAuthNoPriv, authNoPriv, authPriv'], ['অপারেশন', 'GET, GETNEXT, GETBULK, SET, TRAP, INFORM'], ['OID উদাহরণ', '1.3.6.1.2.1.1.5.0 = sysName']],
  pt: ['রাউটারে snmp-server community LabRO ro', 'PC → Desktop → MIB Browser → Advanced: IP, community → Get/Walk'],
  linux: '# Cisco SNMPv3\nsnmp-server view ALL iso included\nsnmp-server group NOC v3 priv read ALL\nsnmp-server user noc NOC v3 auth sha AuthPass123 priv aes 128 PrivPass123\nsnmp-server host 10.9.9.9 version 3 priv noc\nsnmp-server enable traps snmp linkdown linkup\n# Linux থেকে\nsnmpwalk -v3 -l authPriv -u noc -a SHA -A AuthPass123 -x AES -X PrivPass123 10.1.1.1 ifDescr', ws: 'snmp',
  errors: [['Timeout', 'ভুল community/ইউজার, ACL, UDP 161 ব্লক', 'show snmp; debug snmp packets'], ['trap আসে না', 'snmp-server host বা enable traps নেই', 'show snmp host']],
  secure: 'v1/v2c-এর "public/private" ডিফল্ট community বিপজ্জনক — RW থাকলে কেউ কনফিগ বদলাতে পারে। শুধু SNMPv3 authPriv, ACL দিয়ে শুধু NMS-এর IP, RW দরকার না হলে দেবেন না।' },

{ id: 'syslog', name: 'Syslog', full: 'System Logging Protocol', layer: 'L7', port: 'UDP 514 · TCP/TLS 6514', topo: TP.mgmt,
  what: 'সব ডিভাইসের লগ এক কেন্দ্রীয় সার্ভারে। প্রতিটা মেসেজে facility (কোন অংশ) আর severity (০–৭) থাকে। সমস্যা হলে প্রথম যেটা খুলবেন — যদি সময় ঠিক থাকে (NTP)।',
  steps: [
   { title: 'ইভেন্ট ঘটে', body: '<p>R1-এ কেউ ভুল পাসওয়ার্ড দিল: <code>%SEC_LOGIN-4-LOGIN_FAILED</code> — এখানে ৪ = Warning।</p>', run: async G => { G.flash('R1', '#ffd54a'); await G.sleep(300); } },
   { title: 'সার্ভারে পাঠানো', body: '<p>logging trap লেভেল পর্যন্ত (যেমন 6 = informational ও তার ওপরের) সব যায়। UDP-তে নিশ্চয়তা নেই — গুরুত্বপূর্ণ জায়গায় TCP/TLS।</p>', run: async G => { await G.fly('R1', 'NMS', { label: '<164> LOGIN_FAILED', color: C.req }); await G.fly('SW1', 'NMS', { label: '<189> LINEPROTO-5-UPDOWN', color: C.req }); G.setSub('NMS', 'লগ জমা হচ্ছে'); } }
  ],
  fields: [['ফরম্যাট', 'seq: timestamp: %FACILITY-SEVERITY-MNEMONIC: বার্তা'], ['Severity', '0 Emergency · 1 Alert · 2 Critical · 3 Error · 4 Warning · 5 Notice · 6 Informational · 7 Debug'], ['PRI', '<facility×8 + severity> — যেমন local4 (20) ×8 + 4 = 164']],
  pt: ['Server-PT → SYSLOG On', 'রাউটারে logging host <IP>', 'ইন্টারফেস shut/no shut করে সার্ভারে লগ দেখুন'],
  linux: '# Cisco\nservice timestamps log datetime msec localtime show-timezone\nlogging host 10.9.9.9\nlogging trap informational\nlogging source-interface Loopback0\n# Linux rsyslog গ্রহণ (/etc/rsyslog.d/10-net.conf)\nmodule(load="imudp")\ninput(type="imudp" port="514")\n$template Net,"/var/log/network/%HOSTNAME%.log"\n*.* ?Net', ws: 'syslog',
  errors: [['লগ সার্ভারে আসে না', 'logging host/trap নেই, UDP 514 ব্লক, সার্ভারে লিসেনার নেই', 'show logging (Trap logging লাইন)'], ['লগের সময় অদ্ভুত', 'NTP নেই', 'show clock; show ntp status']],
  secure: 'লগে সংবেদনশীল তথ্য থাকে — আলাদা ম্যানেজমেন্ট নেটওয়ার্ক, TLS (6514), সার্ভারে লগ পরিবর্তন-রোধ, SIEM-এ (Splunk/Wazuh) পাঠিয়ে অ্যালার্ট।' }
];

/* ---------------- render ---------------- */
const E = Net3D(document.getElementById('stage'), { theta: 0.2, phi: 0.8 });
const pick = document.getElementById('pPick');
pick.innerHTML = P.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
let st = null;
function showProto(id) {
  const p = P.find(x => x.id === id) || P[0];
  E.load(p.topo);
  if (!st) { st = Stepper(document.getElementById('stepper'), E, p.steps); st.go(0); } else st.setSteps(p.steps);
  document.getElementById('pMeta').innerHTML = `<span class="pill">${esc(p.layer)}</span><span class="pill">${esc(p.port)}</span>`;
  document.getElementById('detail').innerHTML = `<div class="wrap">
   <h2>${esc(p.name)} <small>${esc(p.full)}</small></h2>
   <p class="lede">${esc(p.what)}</p>
   <div class="dgrid">
    <div class="box"><h3>গুরুত্বপূর্ণ ঘর ও কোড</h3><table><tbody>${p.fields.map(f => `<tr><th scope="row">${esc(f[0])}</th><td>${esc(f[1])}</td></tr>`).join('')}</tbody></table></div>
    <div class="box"><h3>Packet Tracer-এ</h3><ol>${p.pt.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h3 style="margin-top:12px">Wireshark ফিল্টার</h3>${code(p.ws)}</div>
    <div class="box wide"><h3>বাস্তব ল্যাব (Linux / Cisco / Windows)</h3>${code(p.linux)}</div>
    <div class="box wide"><h3>সাধারণ সমস্যা</h3><div class="scroll"><table class="stack"><thead><tr><th>লক্ষণ</th><th>কারণ</th><th>যাচাই / সমাধান</th></tr></thead><tbody>${p.errors.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="box wide sec"><h3>🔒 নিরাপত্তা ও নিরাপদ বিকল্প</h3><p>${esc(p.secure)}</p></div>
   </div></div>`;
}
pick.addEventListener('change', () => { showProto(pick.value); if (location.hash !== '#' + pick.value) history.replaceState(null, '', '#' + pick.value); });
document.getElementById('bReset').addEventListener('click', () => E.reset());
document.getElementById('cards').innerHTML = P.map(p => `<button type="button" class="pc" data-p="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.port)}</span></button>`).join('');
document.getElementById('cards').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { pick.value = b.dataset.p; showProto(b.dataset.p); document.getElementById('top').scrollIntoView(); } });
const h0 = location.hash.slice(1);
const first = P.some(p => p.id === h0) ? h0 : 'dns';
pick.value = first; showProto(first);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (P.some(p => p.id === h)) { pick.value = h; showProto(h); } });
}
