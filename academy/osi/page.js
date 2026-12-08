{
const { esc, bn, code } = UI;
/* ---------------- topology ---------------- */
const TOPO = { nodes: [
  { id: 'PC1', type: 'pc', x: -10, z: 2.5, sub: '192.168.1.10' },
  { id: 'PC2', type: 'pc', x: -10, z: -2.5, sub: '192.168.1.11' },
  { id: 'SW1', type: 'switch', x: -6, z: 0, sub: 'L2 সুইচ' },
  { id: 'R1', type: 'router', x: -2, z: 0, sub: 'গেটওয়ে · NAT' },
  { id: 'ISP', type: 'router', x: 2.5, z: 0, sub: 'ইন্টারনেট রাউটার' },
  { id: 'SW2', type: 'switch', x: 6.5, z: 0, sub: '' },
  { id: 'Web', type: 'server', x: 10, z: -2.5, sub: '198.51.100.10' },
  { id: 'DNS', type: 'dns', x: 10, z: 2.5, sub: '198.51.100.53' }
], links: [['PC1', 'SW1', 'Fa0/1'], ['PC2', 'SW1', 'Fa0/2'], ['SW1', 'R1', 'G0/1 – G0/0/0'], ['R1', 'ISP', '203.0.113.0/30'], ['ISP', 'SW2'], ['SW2', 'Web'], ['SW2', 'DNS']] };
const MAC = { PC1: '0050.79aa.0010', PC2: '0050.79aa.0011', R1in: '00d0.ba11.0001', R1out: '00d0.ba11.0002', ISPin: '00e0.f722.0001', ISPout: '00e0.f722.0002', Web: '0060.2f33.0010', DNS: '0060.2f33.0053' };

/* colours per OSI layer for messages */
const C = { app: '#ff8a65', tcp: '#9be023', udp: '#c6f36b', ip: '#47b9ec', eth: '#ffb74d', arp: '#ffd54a', bad: '#ff5a5a', icmp: '#80deea' };

/* PDU builder helpers for the anatomy view */
const eth = (d, s, t) => ({ dst: d, src: s, type: t || '0x0800 (IPv4)' });
const ip = (s, d, ttl, p) => ({ src: s, dst: d, ttl, proto: p });

/* ---------------- scenarios ---------------- */
const SC = {};
SC.web = { name: 'ব্রাউজারে ওয়েবসাইট খোলা (পুরো যাত্রা)', steps: [
 { title: 'শুরু: ব্রাউজারে URL লেখা', layers: [7], dir: 'down', pdu: { app: 'http://www.example.com' },
   body: `<p>আপনি ব্রাউজারে <code>www.example.com</code> লিখে Enter দিলেন। <b>লেয়ার ৭ (Application)</b>-এ ব্রাউজার বুঝল HTTP দিয়ে পেজ আনতে হবে।</p><p>কিন্তু কম্পিউটার নাম চেনে না, চেনে শুধু IP। তাই প্রথম কাজ DNS দিয়ে নাম থেকে IP বের করা। আগে নিজের DNS ক্যাশ দেখে — নেই।</p>`,
   run: async G => { G.flash('PC1'); G.setSub('PC1', 'ব্রাউজার: www.example.com'); await G.sleep(400); } },
 { title: 'সিদ্ধান্ত: গন্তব্য কি আমার নেটওয়ার্কে?', layers: [3], dir: 'down', pdu: { app: 'DNS কোয়েরি তৈরি হচ্ছে' },
   body: `<p>DNS সার্ভার <code>198.51.100.53</code>। PC নিজের মাস্ক দিয়ে দুটো অ্যাড্রেস AND করে মেলায়:</p><p><code>192.168.1.10 AND 255.255.255.0 = 192.168.1.0</code><br><code>198.51.100.53 AND 255.255.255.0 = 198.51.100.0</code></p><p>মিলল না → গন্তব্য বাইরের নেটওয়ার্কে → প্যাকেট যাবে <b>ডিফল্ট গেটওয়ে 192.168.1.1</b>-এ। এই হিসাব ভুল হলেই "ভুল মাস্ক" সমস্যা হয়।</p>`,
   run: async G => { G.flash('PC1'); G.flash('R1', '#ffd54a'); G.setSub('R1', 'গেটওয়ে 192.168.1.1'); await G.sleep(300); } },
 { title: 'ARP: গেটওয়ের MAC অ্যাড্রেস কী?', layers: [2], dir: 'across', pdu: { eth: eth('ffff.ffff.ffff', MAC.PC1, '0x0806 (ARP)'), arp: 'Who has 192.168.1.1? Tell 192.168.1.10' },
   body: `<p>একই LAN-এ ফ্রেম পাঠাতে গন্তব্যের <b>MAC</b> লাগে। PC-র ARP ক্যাশে গেটওয়ের MAC নেই, তাই সবাইকে <b>ব্রডকাস্ট</b> (ffff.ffff.ffff): "192.168.1.1 কার?"</p><p>সুইচ ব্রডকাস্ট সব পোর্টে পাঠায় (flood)। PC2 দেখে IP তার নয় — ফেলে দেয়। R1 নিজের MAC দিয়ে <b>ইউনিকাস্ট উত্তর</b> দেয়। সুইচ একই সাথে শিখে নেয় PC1-এর MAC কোন পোর্টে।</p>`,
   run: async G => {
     await G.fly('PC1', 'SW1', { label: 'ARP ব্রডকাস্ট', color: C.arp });
     G.setSub('SW1', 'শিখল: 0050.79aa.0010 → Fa0/1');
     await G.all([G.fly('SW1', 'PC2', { label: 'ARP', color: C.arp }), G.fly('SW1', 'R1', { label: 'ARP', color: C.arp })]);
     G.mark('PC2', 'আমার নয় — ফেলে দিলাম', '#607d8b');
     await G.fly('R1', 'PC1', { label: 'ARP Reply: 00d0.ba11.0001', color: C.arp });
     G.setSub('PC1', 'ARP: 192.168.1.1 = 00d0.ba11.0001');
   } },
 { title: 'এনক্যাপসুলেশন: স্তরে স্তরে হেডার যোগ', layers: [7, 4, 3, 2], dir: 'down', build: true,
   pdu: { app: 'DNS: A? www.example.com', l4: { type: 'UDP', sp: 50000, dp: 53 }, ip: ip('192.168.1.10', '198.51.100.53', 128, '17 (UDP)'), eth: eth(MAC.R1in, MAC.PC1), fcs: true },
   body: `<p>নিচের "প্যাকেটের ভেতরে" অংশে দেখুন — ওপর থেকে নিচে প্রতিটা লেয়ার নিজের হেডার জুড়ে দিচ্ছে:</p><ul><li><b>L7</b> ডেটা: DNS প্রশ্ন</li><li><b>L4</b> UDP হেডার: সোর্স পোর্ট 50000 (র‍্যান্ডম), ডেস্টিনেশন 53 → এটা হলো <i>সেগমেন্ট/ডেটাগ্রাম</i></li><li><b>L3</b> IP হেডার: উৎস ও গন্তব্য IP, TTL 128 → <i>প্যাকেট</i></li><li><b>L2</b> Ethernet হেডার + FCS: গন্তব্য MAC = <b>গেটওয়ের</b> MAC, সার্ভারের নয় → <i>ফ্রেম</i></li></ul>`,
   run: async G => { G.flash('PC1'); await G.sleep(1200); } },
 { title: 'লেয়ার ১: বিট তারে সিগন্যাল হয়ে যায়', layers: [1], dir: 'across', pdu: { bits: true },
   body: `<p>NIC পুরো ফ্রেমকে ০ আর ১-এ বদলায়, সামনে জোড়ে <b>Preamble</b> (৭ বাইট 10101010…) আর <b>SFD</b> — রিসিভার যেন ঘড়ি মিলিয়ে নিতে পারে।</p><p>কপার কেবলে বিট মানে <b>ভোল্টেজের পরিবর্তন</b>, ফাইবারে <b>আলো জ্বলা-নেভা</b>, Wi-Fi-তে <b>রেডিও তরঙ্গের মডুলেশন</b>। নিচের "সিগন্যাল" অংশে নিজে বিট লিখে তরঙ্গ দেখুন।</p>`,
   run: async G => { await G.bits('PC1', 'SW1', { count: 10 }); } },
 { title: 'সুইচের ভেতরে কী হয়', layers: [2], dir: 'across', pdu: { eth: eth(MAC.R1in, MAC.PC1), ip: ip('192.168.1.10', '198.51.100.53', 128, '17 (UDP)'), l4: { type: 'UDP', sp: 50000, dp: 53 }, app: 'DNS: A? www.example.com', fcs: true },
   body: `<p>সুইচ শুধু <b>লেয়ার ২</b> পড়ে:</p><ul><li>FCS মেলায় — নষ্ট হলে ফ্রেম ফেলে দেয় (<code>show interfaces</code>-এ CRC এরর বাড়ে)</li><li><b>সোর্স MAC শেখে</b>: 0050.79aa.0010 → Fa0/1</li><li><b>গন্তব্য MAC খোঁজে</b>: 00d0.ba11.0001 → G0/1-এ জানা আছে → শুধু সেখানে পাঠায় (forward)</li><li>অজানা হলে সব পোর্টে পাঠাত (unknown unicast flood)</li></ul><p>IP হেডার সুইচ ছোঁয়ও না।</p>`,
   run: async G => { G.setSub('SW1', '00d0.ba11.0001 → G0/1'); await G.fly('SW1', 'R1', { label: 'ফ্রেম → G0/1', color: C.eth }); } },
 { title: 'রাউটারের ভেতরে: রুট, TTL, NAT, নতুন MAC', layers: [3, 2], dir: 'across', pdu: { eth: eth(MAC.ISPin, MAC.R1out), ip: ip('203.0.113.2', '198.51.100.53', 127, '17 (UDP)'), l4: { type: 'UDP', sp: 1025, dp: 53 }, app: 'DNS: A? www.example.com', fcs: true, changed: ['eth', 'ip.src', 'ip.ttl', 'l4.sp'] },
   body: `<p>R1 ফ্রেমের MAC নিজের দেখে ভেতরে নেয়, তারপর:</p><ul><li><b>L2 খুলে ফেলে</b>, IP হেডার পড়ে</li><li><b>রাউটিং টেবিল</b>: 198.51.100.53-এর সবচেয়ে লম্বা মিল <code>0.0.0.0/0 via 203.0.113.1</code></li><li><b>TTL 128 → 127</b> (০ হলে ফেলে দিয়ে ICMP Time Exceeded পাঠায় — traceroute এটাই কাজে লাগায়)</li><li><b>NAT/PAT</b>: সোর্স 192.168.1.10:50000 → 203.0.113.2:1025</li><li><b>নতুন Ethernet হেডার</b>: সোর্স = R1-এর বাইরের MAC, গন্তব্য = ISP-র MAC; নতুন FCS</li></ul><p>হলুদ চিহ্নিত ঘরগুলো এই হপে বদলেছে।</p>`,
   run: async G => { G.setSub('R1', 'NAT 192.168.1.10:50000 → 203.0.113.2:1025'); G.flash('R1'); await G.fly('R1', 'ISP', { label: 'TTL 127 · NAT', color: C.ip }); } },
 { title: 'ইন্টারনেট পার হয়ে সার্ভারে', layers: [3, 2], dir: 'across', pdu: { eth: eth(MAC.DNS, MAC.ISPout), ip: ip('203.0.113.2', '198.51.100.53', 126, '17 (UDP)'), l4: { type: 'UDP', sp: 1025, dp: 53 }, app: 'DNS: A? www.example.com', fcs: true, changed: ['eth', 'ip.ttl'] },
   body: `<p>ISP রাউটার একই কাজ আবার করে: রুট খোঁজে (198.51.100.0/24 সরাসরি যুক্ত), TTL 126, ARP দিয়ে সার্ভারের MAC জানে, নতুন ফ্রেম বানায়।</p><p><b>মূল নিয়ম:</b> প্রতিটা হপে MAC বদলায়, কিন্তু উৎস-গন্তব্য IP একই থাকে (NAT বাদে)।</p>`,
   run: async G => { await G.fly('ISP', 'DNS', { label: 'TTL 126', color: C.ip }); } },
 { title: 'সার্ভারে ডিক্যাপসুলেশন ও উত্তর', layers: [1, 2, 3, 4, 7], dir: 'up', pdu: { app: 'DNS: www.example.com A 198.51.100.10', l4: { type: 'UDP', sp: 53, dp: 1025 }, ip: ip('198.51.100.53', '203.0.113.2', 64, '17 (UDP)'), eth: eth(MAC.ISPout, MAC.DNS), fcs: true },
   body: `<p>সার্ভার নিচ থেকে ওপরে খোলে: L1 বিট → L2 MAC নিজের? হ্যাঁ → L3 IP নিজের? হ্যাঁ → L4 পোর্ট 53 → DNS প্রোগ্রামের হাতে দেয়।</p><p>উত্তর: <code>www.example.com = 198.51.100.10</code>। ফেরার পথে R1 NAT টেবিল দেখে গন্তব্য আবার 192.168.1.10:50000 করে দেয়।</p>`,
   run: async G => { G.flash('DNS'); await G.fly('DNS', 'PC1', { label: 'A 198.51.100.10', color: C.udp }); G.setSub('PC1', 'DNS: www.example.com = 198.51.100.10'); } },
 { title: 'TCP তিন-ধাপ হ্যান্ডশেক', layers: [4], dir: 'across', pdu: { l4: { type: 'TCP', sp: 50001, dp: 80, flags: 'SYN', seq: 1000 }, ip: ip('192.168.1.10', '198.51.100.10', 128, '6 (TCP)'), eth: eth(MAC.R1in, MAC.PC1), fcs: true },
   body: `<p>HTTP চলে TCP-র ওপর, তাই ডেটা পাঠানোর আগে সংযোগ:</p><ul><li><b>SYN</b> seq=1000 — "কথা বলতে চাই"</li><li><b>SYN-ACK</b> seq=5000 ack=1001 — "ঠিক আছে, আমিও"</li><li><b>ACK</b> ack=5001 — "সংযোগ তৈরি"</li></ul><p>SYN পাঠিয়ে উত্তর না এলে: ফায়ারওয়াল ব্লক, পোর্ট বন্ধ (RST আসে), বা ফেরার রুট নেই।</p>`,
   run: async G => {
     await G.fly('PC1', 'Web', { label: 'SYN seq=1000', color: C.tcp });
     await G.fly('Web', 'PC1', { label: 'SYN-ACK ack=1001', color: C.tcp });
     await G.fly('PC1', 'Web', { label: 'ACK ack=5001', color: C.tcp });
     G.setSub('Web', 'TCP :80 ESTABLISHED');
   } },
 { title: 'HTTP অনুরোধ ও উত্তর (সেগমেন্টে ভাগ)', layers: [7, 4], dir: 'across', pdu: { app: 'GET / HTTP/1.1  Host: www.example.com', l4: { type: 'TCP', sp: 50001, dp: 80, flags: 'PSH,ACK', seq: 1001 }, ip: ip('192.168.1.10', '198.51.100.10', 128, '6 (TCP)'), eth: eth(MAC.R1in, MAC.PC1), fcs: true },
   body: `<p>ব্রাউজার পাঠায় <code>GET /</code>। সার্ভারের উত্তর বড় — TCP তাকে <b>MSS (সাধারণত 1460 বাইট)</b> মাপের সেগমেন্টে ভাগ করে, প্রতিটায় sequence নম্বর দেয়। রিসিভার ACK দেয়; কোনোটা হারালে আবার পাঠানো হয় (retransmission)।</p><p>বাস্তবে আজকাল প্রায় সব সাইট HTTPS (পোর্ট 443) — তখন TCP-র পর TLS হ্যান্ডশেক হয় আর ডেটা এনক্রিপ্টেড থাকে।</p>`,
   run: async G => {
     await G.fly('PC1', 'Web', { label: 'GET /', color: C.app });
     for (let k = 1; k <= 3; k++) G.fly('Web', 'PC1', { label: '200 OK ' + k + '/3', color: C.app, dur: 0.8 }).catch(() => {}), await G.sleep(350);
     await G.sleep(2200);
     await G.fly('PC1', 'Web', { label: 'ACK', color: C.tcp, dur: 0.6 });
     G.setSub('PC1', 'পেজ দেখাচ্ছে ✓');
   } },
 { title: 'সারসংক্ষেপ: কী বদলায়, কী বদলায় না', layers: [2, 3, 4], dir: 'across', pdu: { app: 'যে কোনো ডেটা', l4: { type: 'TCP', sp: 'PAT-এ বদলায়', dp: 'একই' }, ip: ip('একই (NAT বাদে)', 'একই', 'প্রতি হপে −১', '—'), eth: eth('প্রতি হপে নতুন', 'প্রতি হপে নতুন'), fcs: true },
   body: `<ul><li><b>MAC (L2)</b>: প্রতিটা হপে নতুন — শুধু এক লিংকের জন্য</li><li><b>IP (L3)</b>: শুরু থেকে শেষ একই; NAT হলে উৎস বদলায়</li><li><b>পোর্ট (L4)</b>: একই; PAT হলে উৎস পোর্ট বদলায়</li><li><b>TTL</b>: প্রতি রাউটারে ১ কমে</li></ul><p>এই চার লাইন বুঝলে ৮০% ট্রাবলশুটিং সহজ হয়ে যায়।</p>`,
   run: async G => {
     const hops = [['PC1', 'SW1', 'MAC: PC1→R1'], ['SW1', 'R1', 'একই ফ্রেম'], ['R1', 'ISP', 'নতুন MAC'], ['ISP', 'SW2', 'নতুন MAC'], ['SW2', 'Web', 'একই ফ্রেম']];
     for (const h of hops) await G.fly(h[0], h[1], { label: h[2], color: C.eth, path: [h[0], h[1]] });
   } },
 { title: 'সংযোগ বন্ধ: FIN', layers: [4], dir: 'across', pdu: { l4: { type: 'TCP', sp: 50001, dp: 80, flags: 'FIN,ACK' }, ip: ip('192.168.1.10', '198.51.100.10', 128, '6 (TCP)'), eth: eth(MAC.R1in, MAC.PC1), fcs: true },
   body: `<p>কাজ শেষে দুই পাশই আলাদা করে বন্ধ করে: FIN → ACK, FIN → ACK (চার ধাপ)। হঠাৎ বন্ধ করতে <b>RST</b> পাঠানো হয়।</p><p>NAT টেবিলের এন্ট্রিও কিছুক্ষণ পর মুছে যায়।</p>`,
   run: async G => {
     await G.fly('PC1', 'Web', { label: 'FIN', color: C.tcp }); await G.fly('Web', 'PC1', { label: 'ACK', color: C.tcp });
     await G.fly('Web', 'PC1', { label: 'FIN', color: C.tcp }); await G.fly('PC1', 'Web', { label: 'ACK', color: C.tcp });
     G.setSub('Web', 'সংযোগ বন্ধ'); G.setSub('R1', 'NAT এন্ট্রি মুছে গেল');
   } }
]};

SC.lan = { name: 'একই LAN-এ ping (ARP + ICMP)', steps: [
 { title: 'ping 192.168.1.11', layers: [3], dir: 'down', pdu: { icmp: 'Echo Request (type 8)', ip: ip('192.168.1.10', '192.168.1.11', 128, '1 (ICMP)') },
   body: `<p>ping পাঠায় <b>ICMP Echo Request</b> (type 8)। ICMP-তে পোর্ট নেই — এটা সরাসরি IP-র ভেতরে (protocol 1)।</p><p>AND করে দেখল 192.168.1.11 একই সাবনেটে → গেটওয়ে লাগবে না, সরাসরি পাঠাবে।</p>`, run: async G => { G.flash('PC1'); await G.sleep(300); } },
 { title: 'ARP: PC2-এর MAC', layers: [2], dir: 'across', pdu: { eth: eth('ffff.ffff.ffff', MAC.PC1, '0x0806 (ARP)'), arp: 'Who has 192.168.1.11?' },
   body: `<p>এবার ARP প্রশ্ন সরাসরি PC2-এর জন্য। এজন্যই প্রথম ping প্রায়ই "Request timed out" দেখায় — ARP শেষ হতে সময় লাগে।</p>`,
   run: async G => { await G.fly('PC1', 'SW1', { label: 'ARP ব্রডকাস্ট', color: C.arp }); await G.all([G.fly('SW1', 'PC2', { label: 'ARP', color: C.arp }), G.fly('SW1', 'R1', { label: 'ARP', color: C.arp })]); G.mark('R1', 'আমার নয়', '#607d8b'); await G.fly('PC2', 'PC1', { label: 'ARP Reply', color: C.arp }); G.setSub('SW1', 'Fa0/1: …0010 · Fa0/2: …0011'); } },
 { title: 'Echo Request যায়', layers: [3, 2, 1], dir: 'across', pdu: { icmp: 'Echo Request id=1 seq=1', ip: ip('192.168.1.10', '192.168.1.11', 128, '1 (ICMP)'), eth: eth(MAC.PC2, MAC.PC1), fcs: true },
   body: `<p>সুইচের MAC টেবিলে এখন দুটোই আছে, তাই ফ্রেম শুধু Fa0/2-এ যায়। রাউটার কিছুই জানে না — একই LAN-এর ট্রাফিক রাউটারে যায় না।</p>`,
   run: async G => { await G.fly('PC1', 'PC2', { label: 'Echo Request', color: C.icmp }); } },
 { title: 'Echo Reply ফেরে', layers: [3], dir: 'up', pdu: { icmp: 'Echo Reply (type 0)', ip: ip('192.168.1.11', '192.168.1.10', 128, '1 (ICMP)'), eth: eth(MAC.PC1, MAC.PC2), fcs: true },
   body: `<p>Reply from 192.168.1.11: bytes=32 time&lt;1ms <b>TTL=128</b>। TTL 128 মানে Windows ডিভাইস আর মাঝখানে কোনো রাউটার নেই (Linux সাধারণত 64, Cisco 255)।</p>`,
   run: async G => { await G.fly('PC2', 'PC1', { label: 'Echo Reply', color: C.icmp }); G.setSub('PC1', 'Reply TTL=128 ✓'); } },
 { title: 'ping-এর ভাষা পড়া', layers: [3], dir: 'across', pdu: { icmp: 'বিভিন্ন উত্তর' },
   body: `<ul><li><b>Reply from …</b> — সব ঠিক</li><li><b>Request timed out</b> — গেছে কিন্তু উত্তর আসেনি: ফায়ারওয়াল, ফেরার রুট নেই, ডিভাইস বন্ধ</li><li><b>Destination host unreachable</b> — নিজের LAN-এ ARP উত্তর পায়নি, বা রাউটার বলছে পৌঁছানো যায় না</li><li><b>TTL expired in transit</b> — রাউটিং লুপ</li><li><b>General failure / Transmit failed</b> — নিজের NIC/IP কনফিগে সমস্যা</li></ul>`,
   run: async G => { await G.sleep(200); } }
]};

/* fault scenarios: symptom → where it stops → diagnose → fix */
function fault(name, f) {
  return { name, steps: [
    { title: 'লক্ষণ', layers: f.layers, dir: 'across', pdu: f.pdu, body: f.symptom, run: async G => { G.flash(f.at, '#ff5a5a'); await G.sleep(300); } },
    { title: 'প্যাকেট কোথায় আটকে যায়', layers: f.layers, dir: 'across', pdu: f.pdu, body: f.where, run: f.anim },
    { title: 'কীভাবে ধরবেন (ডিবাগিং)', layers: f.layers, dir: 'across', pdu: f.pdu, body: f.diag + code(f.cmds), run: async G => { G.mark(f.at, 'এখানে খুঁজুন', '#e29a2d'); await G.sleep(200); } },
    { title: 'সমাধান ও যাচাই', layers: f.layers, dir: 'across', pdu: f.pdu, body: f.fix + code(f.fixCmd), run: f.ok }
  ] };
}
SC.f1 = fault('সমস্যা ১: ভুল ডিফল্ট গেটওয়ে', { at: 'PC1', layers: [3, 2], pdu: { eth: eth('???', MAC.PC1, '0x0806 (ARP)'), arp: 'Who has 192.168.1.254?' },
  symptom: `<p>PC1 থেকে একই LAN-এর PC2 ping হয়, কিন্তু ইন্টারনেট/অন্য নেটওয়ার্ক কিছুই না। PC1-এর গেটওয়ে ভুল করে <code>192.168.1.254</code> দেওয়া, যেখানে কোনো ডিভাইসই নেই।</p>`,
  where: `<p>বাইরের গন্তব্য → PC গেটওয়ে .254-এর MAC চায় → ARP-এর কেউ উত্তর দেয় না → ফ্রেম বানানোই যায় না। প্যাকেট PC1 থেকে বেরই হয় না।</p>`,
  anim: async G => { await G.fly('PC1', 'SW1', { label: 'ARP: .254 কার?', color: C.arp }); await G.all([G.fly('SW1', 'PC2', { label: 'ARP', color: C.arp }), G.fly('SW1', 'R1', { label: 'ARP', color: C.arp })]); G.mark('R1', 'আমি .1, .254 নই', '#607d8b'); G.mark('PC1', '✕ ARP উত্তর নেই'); },
  diag: `<p>PC থেকে ধাপে ধাপে: নিজের IP → গেটওয়ে → বাইরে। ipconfig-এ গেটওয়ে দেখুন; arp -a-তে গেটওয়ের MAC নেই।</p>`,
  cmds: 'ipconfig /all\nping 192.168.1.1\narp -a\ntracert 198.51.100.10',
  fix: `<p>সঠিক গেটওয়ে দিন (রাউটারের LAN ইন্টারফেসের IP)। DHCP হলে রাউটারের পুলে <code>default-router</code> ঠিক আছে কি না দেখুন।</p>`,
  fixCmd: '! PC: Default Gateway = 192.168.1.1\n! DHCP সার্ভারে:\nip dhcp pool LAN\n default-router 192.168.1.1',
  ok: async G => { await G.fly('PC1', 'Web', { label: 'ping ✓', color: C.icmp }); G.mark('Web', '✓ পৌঁছেছে', '#3d8b00'); } });
SC.f2 = fault('সমস্যা ২: ভুল সাবনেট মাস্ক', { at: 'PC1', layers: [3], pdu: { ip: ip('192.168.1.200 /25', '—', 128, '—'), note: 'গেটওয়ে 192.168.1.1 নিজের সাবনেটের বাইরে' },
  symptom: `<p>PC1-কে দেওয়া হয়েছে <code>192.168.1.200</code> মাস্ক <code>255.255.255.128</code>। গেটওয়ে <code>192.168.1.1</code>। কোথাও যাওয়া যাচ্ছে না, কিন্তু কেবল ঠিক, লাইট জ্বলছে।</p>`,
  where: `<p>/25 মানে PC1-এর সাবনেট <b>192.168.1.128 – .255</b>। গেটওয়ে .1 তার নিজের সাবনেটেই নেই! OS গেটওয়েতে পৌঁছাতে পারে না, আর .1–.127-এর হোস্টদের "অন্য নেটওয়ার্ক" ভেবে গেটওয়েতে পাঠাতে চায়।</p>`,
  anim: async G => { await G.fly('PC1', 'SW1', { label: 'GW .1 ? সাবনেটের বাইরে', color: C.bad, stopAt: 0.6 }); G.mark('PC1', '✕ গেটওয়ে অপ্রাপ্য'); },
  diag: `<p>IP আর মাস্ক থেকে নিজের নেটওয়ার্ক, প্রথম-শেষ হোস্ট হিসাব করুন (মডিউল ২-এর ক্যালকুলেটর)। গেটওয়ে সেই রেঞ্জে না থাকলে মাস্ক বা IP ভুল।</p>`,
  cmds: 'ipconfig\n! হিসাব: 192.168.1.200/25 → নেটওয়ার্ক 192.168.1.128, হোস্ট .129–.254\nroute print',
  fix: `<p>পুরো LAN-এ একই মাস্ক ব্যবহার করুন — এখানে /24। রাউটার ইন্টারফেস, DHCP পুল আর স্ট্যাটিক হোস্ট সব মিলিয়ে দেখুন।</p>`,
  fixCmd: '! PC: Subnet Mask = 255.255.255.0\n! রাউটারে যাচাই:\nshow ip interface brief\nshow running-config interface g0/0/0',
  ok: async G => { await G.fly('PC1', 'R1', { label: 'GW ✓', color: C.icmp }); G.mark('R1', '✓', '#3d8b00'); } });
SC.f3 = fault('সমস্যা ৩: রাউটারের ইন্টারফেস বন্ধ', { at: 'R1', layers: [1, 3], pdu: { icmp: 'Destination Unreachable (type 3)', ip: ip('192.168.1.1', '192.168.1.10', 255, '1 (ICMP)') },
  symptom: `<p>পুরো অফিসে ইন্টারনেট নেই। গেটওয়ে ping হয়, বাইরে না। tracert প্রথম হপ 192.168.1.1-এর পর থেমে যায়।</p>`,
  where: `<p>প্যাকেট R1 পর্যন্ত পৌঁছায়। কিন্তু বাইরের ইন্টারফেস G0/0/1 <code>shutdown</code> — তাই ডিফল্ট রুটটা রাউটিং টেবিল থেকেই উধাও। R1 প্যাকেট ফেলে দিয়ে PC-কে ICMP "unreachable" পাঠায়।</p>`,
  anim: async G => { await G.fly('PC1', 'R1', { label: 'ping 198.51.100.10', color: C.icmp }); G.mark('R1', '✕ রুট নেই'); await G.fly('R1', 'PC1', { label: 'ICMP Unreachable', color: C.bad }); },
  diag: `<p>নিচ থেকে ওপরে: ইন্টারফেস স্ট্যাটাস → রাউটিং টেবিল। "administratively down" মানে কেউ shutdown দিয়েছে; "down/down" মানে কেবল/অপর প্রান্ত; "up/down" মানে L2 সমস্যা (এনক্যাপসুলেশন, কিপঅ্যালাইভ)।</p>`,
  cmds: 'show ip interface brief\nshow interfaces g0/0/1\nshow ip route\nshow logging | include changed state',
  fix: `<p>ইন্টারফেস চালু করুন, তারপর রুট ফিরেছে কি না দেখুন।</p>`,
  fixCmd: 'configure terminal\ninterface g0/0/1\n no shutdown\n end\nshow ip route 0.0.0.0',
  ok: async G => { await G.fly('PC1', 'Web', { label: 'ping ✓', color: C.icmp }); G.mark('Web', '✓', '#3d8b00'); } });
SC.f4 = fault('সমস্যা ৪: ফেরার পথ নেই (NAT/রুট ভুল)', { at: 'ISP', layers: [3], pdu: { ip: ip('198.51.100.10', '192.168.1.10', 63, '1 (ICMP)'), note: 'প্রাইভেট গন্তব্য — ইন্টারনেটে রুট নেই' },
  symptom: `<p>R1-এ NAT কনফিগ মুছে গেছে। ping দিলে "Request timed out" — অথচ সার্ভারে Wireshark চালালে অনুরোধ আসছে দেখা যায়!</p>`,
  where: `<p>যাওয়ার সময় সমস্যা নেই (ডিফল্ট রুট আছে)। কিন্তু সার্ভারের উত্তরের গন্তব্য <code>192.168.1.10</code> — প্রাইভেট অ্যাড্রেস, ইন্টারনেটে এর রুট নেই। ISP রাউটার উত্তর ফেলে দেয়।</p><p><b>শিক্ষা:</b> প্রতিটা সংযোগ দুই দিকের রুটের ওপর নির্ভর করে।</p>`,
  anim: async G => { await G.fly('PC1', 'Web', { label: 'Echo Request', color: C.icmp }); G.mark('Web', 'পৌঁছেছে', '#3d8b00'); await G.fly('Web', 'ISP', { label: 'Reply → 192.168.1.10', color: C.bad }); G.mark('ISP', '✕ 192.168.x রুট নেই'); },
  diag: `<p>এক পাশ থেকে নয়, দুই পাশ থেকেই traceroute চালান। NAT টেবিলে এন্ট্রি তৈরি হচ্ছে কি না দেখুন।</p>`,
  cmds: 'show ip nat translations\nshow ip nat statistics\nshow running-config | include ip nat\ndebug ip icmp',
  fix: `<p>PAT আবার বসান (inside/outside ঠিক দিকে)। কোম্পানির ভেতরের দুই সাইট হলে NAT নয়, দুই পাশেই রুট (বা OSPF) লাগবে।</p>`,
  fixCmd: 'access-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface g0/0/1 overload\ninterface g0/0/0\n ip nat inside\ninterface g0/0/1\n ip nat outside',
  ok: async G => { await G.fly('PC1', 'Web', { label: 'NAT → 203.0.113.2', color: C.icmp }); await G.fly('Web', 'PC1', { label: 'Reply ✓', color: C.icmp }); } });
SC.f5 = fault('সমস্যা ৫: ACL ওয়েব ব্লক করছে', { at: 'R1', layers: [4, 3], pdu: { l4: { type: 'TCP', sp: 50001, dp: 80, flags: 'SYN' }, ip: ip('192.168.1.10', '198.51.100.10', 128, '6 (TCP)') },
  symptom: `<p>ping সার্ভারে যায়, কিন্তু ব্রাউজারে পেজ খোলে না — অনেকক্ষণ ঘুরে "connection timed out"।</p>`,
  where: `<p>ICMP যাচ্ছে, কিন্তু TCP 80-এর SYN R1-এর ইনবাউন্ড ACL-এ <code>deny</code> হয়ে যায়। ping কাজ করা মানে "সব ঠিক" নয় — ping শুধু L3 পরীক্ষা করে।</p>`,
  anim: async G => { await G.fly('PC1', 'Web', { label: 'ping ✓', color: C.icmp }); await G.fly('PC1', 'R1', { label: 'SYN :80', color: C.tcp }); G.mark('R1', '✕ ACL deny'); },
  diag: `<p>ACL-এর match কাউন্টার দেখুন — যে লাইনের সংখ্যা বাড়ছে সেটাই দায়ী। কোন ইন্টারফেসে কোন দিকে বসানো তাও দেখুন। PC থেকে পোর্ট টেস্ট করুন।</p>`,
  cmds: 'show access-lists\nshow ip interface g0/0/0 | include access list\n! PC (PowerShell):\nTest-NetConnection 198.51.100.10 -Port 80',
  fix: `<p>সঠিক permit লাইন ঠিক জায়গায় যোগ করুন (deny-এর আগে, sequence নম্বর দিয়ে)।</p>`,
  fixCmd: 'ip access-list extended LAN-IN\n 15 permit tcp 192.168.1.0 0.0.0.255 any eq www\n 16 permit tcp 192.168.1.0 0.0.0.255 any eq 443',
  ok: async G => { await G.fly('PC1', 'Web', { label: 'SYN ✓', color: C.tcp }); await G.fly('Web', 'PC1', { label: 'SYN-ACK', color: C.tcp }); } });
SC.f6 = fault('সমস্যা ৬: DNS কাজ করছে না', { at: 'DNS', layers: [7], pdu: { app: 'DNS: A? www.example.com → কোনো উত্তর নেই', l4: { type: 'UDP', sp: 50000, dp: 53 } },
  symptom: `<p>"ইন্টারনেট নেই" অভিযোগ। কিন্তু <code>ping 198.51.100.10</code> চলে, শুধু নাম দিয়ে কিছু খোলে না।</p>`,
  where: `<p>PC-তে DNS সার্ভার ভুল দেওয়া (যেমন 192.168.1.53 — যেখানে কিছু নেই)। নাম থেকে IP-ই বের হয় না, তাই আসল সংযোগ শুরুই হয় না।</p>`,
  anim: async G => { await G.fly('PC1', 'R1', { label: 'DNS → 192.168.1.53 ?', color: C.bad, stopAt: 0.9 }); G.mark('PC1', '✕ নাম পাওয়া গেল না'); },
  diag: `<p>IP দিয়ে কাজ করে কিন্তু নাম দিয়ে না = প্রায় সবসময় DNS। nslookup দিয়ে নির্দিষ্ট সার্ভারে প্রশ্ন করে দেখুন।</p>`,
  cmds: 'ipconfig /all\nnslookup www.example.com\nnslookup www.example.com 198.51.100.53\nipconfig /flushdns',
  fix: `<p>সঠিক DNS সার্ভার দিন (DHCP পুলে <code>dns-server</code>)। রাউটারে নাম রেজলভ চাইলে <code>ip name-server</code>।</p>`,
  fixCmd: 'ip dhcp pool LAN\n dns-server 198.51.100.53\n! রাউটারের নিজের জন্য:\nip domain-lookup\nip name-server 198.51.100.53',
  ok: async G => { await G.fly('PC1', 'DNS', { label: 'A?', color: C.udp }); await G.fly('DNS', 'PC1', { label: 'A 198.51.100.10 ✓', color: C.udp }); } });
SC.f7 = fault('সমস্যা ৭: ডুপ্লিকেট IP', { at: 'PC2', layers: [2, 3], pdu: { arp: 'দুইটা ভিন্ন MAC একই IP দাবি করছে', eth: eth('—', '0050.79aa.0010 / 0050.79aa.0011', '0x0806 (ARP)') },
  symptom: `<p>PC2-তে কেউ হাতে <code>192.168.1.10</code> বসিয়ে দিয়েছে — PC1-এর IP। দুটো PC-তেই নেট আসে-যায়, Windows "IP address conflict" দেখায়।</p>`,
  where: `<p>গেটওয়ের ARP ক্যাশ একবার PC1-এর MAC, একবার PC2-এর MAC দিয়ে আপডেট হয়। উত্তর কখনো ভুল PC-তে চলে যায় — সংযোগ ছিঁড়ে যায়।</p>`,
  anim: async G => { await G.fly('PC1', 'R1', { label: 'আমি .10', color: C.arp }); await G.fly('PC2', 'R1', { label: 'না, আমি .10!', color: C.bad }); G.setSub('R1', 'ARP .10 → MAC বারবার বদলাচ্ছে'); await G.fly('R1', 'PC2', { label: 'উত্তর ভুল PC-তে', color: C.bad }); G.mark('PC1', '✕ সংযোগ ছিন্ন'); },
  diag: `<p>রাউটারে ARP টেবিল দেখুন — একই IP-র MAC বারবার বদলাচ্ছে কি? MAC দিয়ে সুইচের কোন পোর্ট সেটা বের করুন।</p>`,
  cmds: 'show ip arp 192.168.1.10\nshow mac address-table address 0050.79aa.0011\nshow logging | include DUPADDR\n! PC:\narp -a',
  fix: `<p>ভুল ডিভাইসে DHCP দিন বা অব্যবহৃত IP দিন। সার্ভার/প্রিন্টারের স্ট্যাটিক IP DHCP রেঞ্জের বাইরে রাখুন (<code>ip dhcp excluded-address</code>)। ভবিষ্যতে ঠেকাতে DHCP snooping + DAI (মডিউল ৪)।</p>`,
  fixCmd: 'ip dhcp excluded-address 192.168.1.1 192.168.1.20\n! সুইচে:\nip dhcp snooping\nip arp inspection vlan 1',
  ok: async G => { await G.fly('PC1', 'R1', { label: 'ARP স্থির ✓', color: C.arp }); } });

/* ---------------- anatomy view ---------------- */
const LAYERS = [
  [7, 'অ্যাপ্লিকেশন', 'Application', 'ডেটা', 'app'], [6, 'প্রেজেন্টেশন', 'Presentation', 'ডেটা', 'app'], [5, 'সেশন', 'Session', 'ডেটা', 'app'],
  [4, 'ট্রান্সপোর্ট', 'Transport', 'সেগমেন্ট', 'l4'], [3, 'নেটওয়ার্ক', 'Network', 'প্যাকেট', 'l3'], [2, 'ডেটা লিংক', 'Data Link', 'ফ্রেম', 'l2'], [1, 'ফিজিক্যাল', 'Physical', 'বিট', 'l1']
];
function stackHTML(active, dir) {
  return LAYERS.map(L => `<li class="${L[4]}${active.includes(L[0]) ? ' on' : ''}"><span class="ln">${bn(L[0])}</span><span>${L[1]} <small>${L[2]}</small></span><span class="pdu">${L[3]}</span></li>`).join('') +
    `<li class="dir">${dir === 'down' ? '↓ এনক্যাপসুলেশন (পাঠানো)' : dir === 'up' ? '↑ ডিক্যাপসুলেশন (গ্রহণ)' : '→ পথে ফরওয়ার্ডিং'}</li>`;
}
function anatomyHTML(p, build) {
  const ch = p.changed || [], c = k => ch.includes(k) ? ' chg' : '';
  const blocks = [];
  if (p.bits) return `<div class="bitsrow">${'10101010 10101010 … 10101011 '.split('').map(x => `<span>${x}</span>`).join('')}</div><p class="am">Preamble + SFD, তারপর পুরো ফ্রেম বিট হিসেবে — তারে ভোল্টেজ, ফাইবারে আলো, বাতাসে রেডিও।</p>`;
  if (p.eth) blocks.push(['l2', 'Ethernet হেডার', [['গন্তব্য MAC', p.eth.dst, c('eth')], ['উৎস MAC', p.eth.src, c('eth')], ['Type', p.eth.type, '']]]);
  if (p.arp) blocks.push(['l2b', 'ARP', [['বার্তা', p.arp, '']]]);
  if (p.ip) blocks.push(['l3', 'IP হেডার', [['উৎস IP', p.ip.src, c('ip.src')], ['গন্তব্য IP', p.ip.dst, c('ip.dst')], ['TTL', p.ip.ttl, c('ip.ttl')], ['Protocol', p.ip.proto, '']]]);
  if (p.icmp) blocks.push(['l4', 'ICMP', [['ধরন', p.icmp, '']]]);
  if (p.l4) blocks.push(['l4', p.l4.type + ' হেডার', [['উৎস পোর্ট', p.l4.sp, c('l4.sp')], ['গন্তব্য পোর্ট', p.l4.dp, '']].concat(p.l4.flags ? [['Flags', p.l4.flags, '']] : []).concat(p.l4.seq ? [['Seq', p.l4.seq, '']] : [])]);
  if (p.app) blocks.push(['app', 'ডেটা (L7)', [['বিষয়', p.app, '']]]);
  if (p.fcs) blocks.push(['l2', 'FCS', [['CRC চেক', '4 বাইট', c('eth')]]]);
  if (p.note) blocks.push(['l3', 'নোট', [['', p.note, '']]]);
  return `<div class="frame${build ? ' build' : ''}">${blocks.map((b, k) => `<div class="blk ${b[0]}" style="--d:${build ? (blocks.length - k) * 0.35 : 0}s"><b>${esc(b[1])}</b>${b[2].map(f => `<span class="fld${f[2]}"><i>${esc(f[0])}</i>${esc(f[1])}</span>`).join('')}</div>`).join('')}</div>`;
}

/* ---------------- wire up ---------------- */
const E = Net3D(document.getElementById('stage'), { theta: 0.15, phi: 0.78 });
E.load(TOPO);
const pick = document.getElementById('scPick');
pick.innerHTML = `<optgroup label="প্যাকেটের যাত্রা">${['web', 'lan'].map(k => `<option value="${k}">${esc(SC[k].name)}</option>`).join('')}</optgroup><optgroup label="সমস্যা খুঁজুন (ট্রাবলশুটিং)">${['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'].map(k => `<option value="${k}">${esc(SC[k].name)}</option>`).join('')}</optgroup>`;
const st = Stepper(document.getElementById('stepper'), E, SC.web.steps, {
  onStep(s) {
    document.getElementById('stack').innerHTML = stackHTML(s.layers || [], s.dir);
    document.getElementById('anat').innerHTML = anatomyHTML(s.pdu || {}, s.build);
  }
});
pick.addEventListener('change', () => st.setSteps(SC[pick.value].steps));
document.getElementById('bReset').addEventListener('click', () => E.reset());
st.go(0);

/* ---------------- signal lab ---------------- */
const bitsIn = document.getElementById('bitsIn'), sig = document.getElementById('sig');
function drawSig() {
  const bits = (bitsIn.value.replace(/[^01]/g, '') || '0').slice(0, 24).split('').map(Number);
  const W = sig.clientWidth || 600, rowH = 64, n = bits.length, bw = (W - 110) / n;
  const rows = [
    ['বিট', null], ['NRZ (কপার: ভোল্টেজ লেভেল)', 'nrz'], ['Manchester (মাঝখানে উল্টানো)', 'man'], ['ফাইবার (আলো জ্বলা/নেভা)', 'opt'], ['Wi-Fi (রেডিও তরঙ্গ, ASK ধারণা)', 'rf']
  ];
  let s = `<svg width="${W}" height="${rows.length * rowH}" role="img" aria-label="বিট থেকে সিগন্যাল">`;
  rows.forEach((r, ri) => {
    const y0 = ri * rowH, hi = y0 + 14, lo = y0 + rowH - 18, mid = (hi + lo) / 2, x0 = 104;
    s += `<text x="0" y="${mid + 4}" font-size="12" fill="currentColor" opacity=".75">${esc(r[0])}</text>`;
    if (!r[1]) { bits.forEach((b, i) => s += `<text x="${x0 + i * bw + bw / 2}" y="${mid + 5}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="600" fill="currentColor">${b}</text>`); return; }
    let d = '';
    if (r[1] === 'nrz') bits.forEach((b, i) => { const y = b ? hi : lo; d += (i ? `L${x0 + i * bw},${y}` : `M${x0},${y}`) + `L${x0 + (i + 1) * bw},${y}`; });
    if (r[1] === 'man') bits.forEach((b, i) => { const a = b ? lo : hi, c2 = b ? hi : lo, x = x0 + i * bw; d += (i ? `L${x},${a}` : `M${x},${a}`) + `L${x + bw / 2},${a}L${x + bw / 2},${c2}L${x + bw},${c2}`; });
    if (r[1] === 'opt') { bits.forEach((b, i) => { if (b) s += `<rect x="${x0 + i * bw + 2}" y="${hi}" width="${bw - 4}" height="${lo - hi}" rx="4" fill="#ffd54a" opacity=".85"/>`; else s += `<rect x="${x0 + i * bw + 2}" y="${hi}" width="${bw - 4}" height="${lo - hi}" rx="4" fill="none" stroke="currentColor" opacity=".25"/>`; }); return; }
    if (r[1] === 'rf') { bits.forEach((b, i) => { const amp = b ? (lo - hi) / 2 : (lo - hi) / 8; for (let k = 0; k <= 24; k++) { const x = x0 + i * bw + k * bw / 24, y = mid - Math.sin(k / 24 * Math.PI * 6) * amp; d += (i === 0 && k === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1); } }); }
    s += `<path d="${d}" fill="none" stroke="${r[1] === 'rf' ? '#47b9ec' : '#9be023'}" stroke-width="2.2"/>`;
    s += `<line x1="${x0}" x2="${W}" y1="${lo + 6}" y2="${lo + 6}" stroke="currentColor" opacity=".12"/>`;
  });
  sig.innerHTML = s + '</svg>';
}
bitsIn.addEventListener('input', drawSig);
new ResizeObserver(drawSig).observe(sig);
}
