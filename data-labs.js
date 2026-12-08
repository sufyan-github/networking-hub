/* Hands-on labs. Packet Tracer 9.x device names: 2960-24TT (switch), 3650-24PS (L3 switch), ISR4331 (router), 2911 (router, for VPN), PC-PT, Server-PT.
   Node types for the 3D viewer: router, switch, l3, pc, laptop, server, cloud, ap, firewall, wlc */
window.LABS = [
{
  id: 'l01', n: '01', title: 'প্রথম নেটওয়ার্ক: দুইটা PC আর একটা সুইচ', cert: 'ccna', topic: '1.3, 2.4', lvl: 'সহজ', pt: true,
  goal: 'Packet Tracer চালিয়ে ডিভাইস বসানো, কেবল লাগানো, IP দেওয়া আর ping করা শিখবেন। সুইচ কীভাবে MAC অ্যাড্রেস শেখে সেটাও চোখে দেখবেন।',
  topo: { nodes: [
    { id: 'S1', type: 'switch', x: 0, z: 0, sub: '2960' },
    { id: 'PC1', type: 'pc', x: -4, z: 3, sub: '192.168.1.10' },
    { id: 'PC2', type: 'pc', x: 4, z: 3, sub: '192.168.1.11' }
  ], links: [['PC1', 'S1', 'Fa0/1'], ['PC2', 'S1', 'Fa0/2']] },
  ip: [['PC1', 'NIC', '192.168.1.10/24', 'গেটওয়ে লাগবে না'], ['PC2', 'NIC', '192.168.1.11/24', '']],
  steps: [
    { h: 'ডিভাইস বসান', d: 'নিচের ডিভাইস বার থেকে Switches → 2960 আর End Devices → PC দুইবার টেনে আনুন।' },
    { h: 'কেবল লাগান', d: 'Connections (বিদ্যুতের চিহ্ন) → Copper Straight-Through। PC1-এর FastEthernet0 → S1-এর Fa0/1, PC2 → Fa0/2। লিংকের আলো কমলা থেকে সবুজ হতে ৩০ সেকেন্ডের মতো লাগে (STP)।' },
    { h: 'IP দিন', d: 'PC1-এ ক্লিক → Desktop → IP Configuration → Static → IP 192.168.1.10, Mask 255.255.255.0। PC2-তে 192.168.1.11।' },
    { h: 'Ping করুন', dev: 'PC1 > Desktop > Command Prompt', c: 'ipconfig\nping 192.168.1.11' },
    { h: 'সুইচ কী শিখল দেখুন', dev: 'S1 > CLI', c: 'enable\nshow mac address-table\nshow interfaces status' },
    { h: 'Simulation মোডে প্যাকেট দেখুন', d: 'ডান-নিচে Simulation চাপুন, Event filter-এ শুধু ICMP ও ARP রাখুন, আবার ping করুন আর Capture/Forward চাপুন। প্রথমে ARP ব্রডকাস্ট, তারপর ICMP — প্রতিটা খাম খুলে লেয়ার দেখুন।' }
  ],
  verify: 'show mac address-table',
  check: ['ping-এ Reply from 192.168.1.11 আসবে (প্রথমটা ARP-এর কারণে মিস হতে পারে)', 'MAC টেবিলে Fa0/1 ও Fa0/2-তে দুইটা ডাইনামিক এন্ট্রি'],
  tip: 'লিংক লাল হলে কেবলের ধরন বা পোর্ট ভুল। Crossover লাগে না — আধুনিক সুইচে Auto-MDIX আছে।'
},
{
  id: 'l02', n: '02', title: 'ডিভাইস হার্ডেনিং ও SSH রিমোট অ্যাক্সেস', cert: 'ccna', topic: '4.1, 4.2', lvl: 'সহজ', pt: true,
  goal: 'রাউটারে নাম, পাসওয়ার্ড, ব্যানার আর SSH v2 সেট করবেন; Telnet বন্ধ রাখবেন। প্রতিটা নতুন ডিভাইসে এটাই প্রথম কাজ।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -3, sub: '192.168.10.1' },
    { id: 'S1', type: 'switch', x: 0, z: 0.5, sub: '2960' },
    { id: 'Admin', type: 'laptop', x: 0, z: 4, sub: '192.168.10.50' }
  ], links: [['R1', 'S1', 'G0/0/0 – G0/1'], ['S1', 'Admin', 'Fa0/1']] },
  ip: [['R1', 'G0/0/0', '192.168.10.1/24', ''], ['Admin', 'NIC', '192.168.10.50/24', 'GW 192.168.10.1']],
  steps: [
    { h: 'বেসিক সেটিংস', dev: 'R1', c: 'enable\nconfigure terminal\nhostname R1\nno ip domain-lookup\nenable secret Cisco@123\nservice password-encryption\nbanner motd # Authorized access only #' },
    { h: 'কনসোল লাইন সুরক্ষা', dev: 'R1', c: 'line console 0\n password ConPass1\n login\n exec-timeout 5 0\n logging synchronous\n exit' },
    { h: 'SSH চালু করুন', dev: 'R1', c: 'ip domain-name lab.local\nusername admin privilege 15 secret Admin@123\ncrypto key generate rsa general-keys modulus 2048\nip ssh version 2\nline vty 0 4\n login local\n transport input ssh\n exit' },
    { h: 'ইন্টারফেস চালু ও সেভ', dev: 'R1', c: 'interface g0/0/0\n ip address 192.168.10.1 255.255.255.0\n no shutdown\n end\ncopy running-config startup-config' },
    { h: 'ল্যাপটপ থেকে লগইন', dev: 'Admin > Command Prompt', c: 'ssh -l admin 192.168.10.1\ntelnet 192.168.10.1' }
  ],
  verify: 'show ip ssh\nshow ssh\nshow running-config | section line vty',
  check: ['SSH-এ পাসওয়ার্ড চেয়ে R1# প্রম্পট আসবে', 'telnet প্রত্যাখ্যাত হবে (Connection refused)', 'show ip ssh-এ SSH Enabled - version 2.0'],
  tip: 'RSA কী বানানোর আগে hostname আর ip domain-name দিতেই হবে, নাহলে কমান্ড এরর দেবে। enable password নয়, enable secret ব্যবহার করুন — এটা হ্যাশ হয়ে থাকে।'
},
{
  id: 'l03', n: '03', title: 'সাবনেটিং ও VLSM হাতে-কলমে', cert: 'ccna', topic: '1.3', lvl: 'মাঝারি', pt: true,
  goal: '192.168.50.0/24 কে তিনটা আলাদা সাইজের LAN-এ ভাগ করবেন (১০০, ৫০, ২০ হোস্ট) আর রাউটারে বসিয়ে যাচাই করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -1, sub: 'ISR4331' },
    { id: 'SW-A', type: 'switch', x: -5, z: 2, sub: '.0/25' }, { id: 'SW-B', type: 'switch', x: 0, z: 3, sub: '.128/26' }, { id: 'SW-C', type: 'switch', x: 5, z: 2, sub: '.192/27' },
    { id: 'PC-A', type: 'pc', x: -5, z: 5.5, sub: '.10' }, { id: 'PC-B', type: 'pc', x: 0, z: 6.5, sub: '.140' }, { id: 'PC-C', type: 'pc', x: 5, z: 5.5, sub: '.200' }
  ], links: [['R1', 'SW-A', 'G0/0/0'], ['R1', 'SW-B', 'G0/0/1'], ['R1', 'SW-C', 'G0/0/2'], ['SW-A', 'PC-A'], ['SW-B', 'PC-B'], ['SW-C', 'PC-C']] },
  ip: [['LAN A (১০০ হোস্ট)', 'G0/0/0', '192.168.50.0/25', 'GW .1, ব্রডকাস্ট .127'], ['LAN B (৫০ হোস্ট)', 'G0/0/1', '192.168.50.128/26', 'GW .129, ব্রডকাস্ট .191'], ['LAN C (২০ হোস্ট)', 'G0/0/2', '192.168.50.192/27', 'GW .193, ব্রডকাস্ট .223'], ['ফাঁকা (ভবিষ্যৎ WAN)', '—', '192.168.50.224/30', 'পরের /30 গুলো খালি']],
  steps: [
    { h: 'হিসাবটা আগে খাতায়', d: 'বড় থেকে ছোট সাজান। ১০০ হোস্ট → 2^7−2 = 126 → /25। ৫০ → 2^6−2 = 62 → /26। ২০ → 2^5−2 = 30 → /27। প্রতিটা ব্লক আগেরটার ঠিক পর থেকে শুরু।' },
    { h: 'রাউটারে বসান', dev: 'R1', c: 'enable\nconfigure terminal\ninterface g0/0/0\n ip address 192.168.50.1 255.255.255.128\n no shutdown\ninterface g0/0/1\n ip address 192.168.50.129 255.255.255.192\n no shutdown\ninterface g0/0/2\n ip address 192.168.50.193 255.255.255.224\n no shutdown\n end' },
    { h: 'PC সেট করুন', d: 'PC-A: 192.168.50.10 / 255.255.255.128 / GW 192.168.50.1। PC-B: 192.168.50.140 / 255.255.255.192 / GW .129। PC-C: 192.168.50.200 / 255.255.255.224 / GW .193।' },
    { h: 'ইচ্ছা করে ভুল করুন', d: 'PC-B-এর মাস্ক /24 দিয়ে দেখুন কী হয় — PC-A-কে নিজের সাবনেটে ভেবে ARP করবে, ping ব্যর্থ হবে। এটাই CCNA-র প্রিয় ট্রাবলশুটিং প্রশ্ন।' }
  ],
  verify: 'show ip interface brief\nshow ip route connected',
  check: ['তিনটা C (connected) ও L (local) রুট', 'সব PC সব PC-কে ping করতে পারবে'],
  tip: 'দ্রুত হিসাব: /25 = ১২৮-এর ব্লক, /26 = ৬৪, /27 = ৩২, /28 = ১৬, /29 = ৮, /30 = ৪। ব্লক সাইজ = 256 − মাস্কের শেষ অক্টেট।'
},
{
  id: 'l04', n: '04', title: 'IPv6 অ্যাড্রেসিং, SLAAC ও EUI-64', cert: 'ccna', topic: '1.4', lvl: 'মাঝারি', pt: true,
  goal: 'রাউটারে গ্লোবাল ইউনিকাস্ট ও লিংক-লোকাল অ্যাড্রেস দেবেন, PC-গুলো SLAAC দিয়ে নিজে অ্যাড্রেস নেবে, আর EUI-64 কীভাবে MAC থেকে অ্যাড্রেস বানায় দেখবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -1.5, sub: 'ipv6 routing' },
    { id: 'S1', type: 'switch', x: -4, z: 1.5, sub: '2001:db8:acad:1::/64' }, { id: 'S2', type: 'switch', x: 4, z: 1.5, sub: '2001:db8:acad:2::/64' },
    { id: 'PC1', type: 'pc', x: -4, z: 5, sub: 'SLAAC' }, { id: 'PC2', type: 'pc', x: 4, z: 5, sub: 'SLAAC' }
  ], links: [['R1', 'S1', 'G0/0/0'], ['R1', 'S2', 'G0/0/1'], ['S1', 'PC1'], ['S2', 'PC2']] },
  ip: [['R1', 'G0/0/0', '2001:db8:acad:1::1/64', 'link-local fe80::1'], ['R1', 'G0/0/1', '2001:db8:acad:2::1/64', 'link-local fe80::1'], ['R1', 'G0/0/2', '2001:db8:acad:3::/64 eui-64', 'MAC থেকে হোস্ট অংশ']],
  steps: [
    { h: 'IPv6 রাউটিং চালু', dev: 'R1', c: 'enable\nconfigure terminal\nipv6 unicast-routing' },
    { h: 'অ্যাড্রেস দিন', dev: 'R1', c: 'interface g0/0/0\n ipv6 address 2001:db8:acad:1::1/64\n ipv6 address fe80::1 link-local\n no shutdown\ninterface g0/0/1\n ipv6 address 2001:db8:acad:2::1/64\n ipv6 address fe80::1 link-local\n no shutdown\ninterface g0/0/2\n ipv6 address 2001:db8:acad:3::/64 eui-64\n no shutdown\n end' },
    { h: 'PC-তে SLAAC', d: 'PC → Desktop → IP Configuration → IPv6 Configuration → Automatic। কয়েক সেকেন্ডে 2001:db8:acad:1:… অ্যাড্রেস আর গেটওয়ে fe80::1 চলে আসবে (Router Advertisement থেকে)।' },
    { h: 'যাচাই করুন', dev: 'PC1 > Command Prompt', c: 'ipv6config\nping 2001:db8:acad:2::1' }
  ],
  verify: 'show ipv6 interface brief\nshow ipv6 interface g0/0/2\nshow ipv6 route',
  check: ['G0/0/2-এর অ্যাড্রেসের শেষ ৬৪ বিটের মাঝে FFFE থাকবে আর ৭ম বিট উল্টানো', 'PC1 থেকে PC2 ping সফল'],
  tip: 'EUI-64: MAC 0001.42AB.CDEF → 0001:42FF:FEAB:CDEF → প্রথম বাইটের ৭ম বিট উল্টে 0201:42FF:FEAB:CDEF। ipv6 unicast-routing না দিলে রাউটার RA পাঠায় না, SLAAC কাজ করবে না।'
},
{
  id: 'l05', n: '05', title: 'VLAN তৈরি ও access পোর্ট', cert: 'ccna', topic: '2.2', lvl: 'সহজ', pt: true,
  goal: 'একটা সুইচকে লজিক্যালি দুইটা আলাদা নেটওয়ার্কে (SALES, HR) ভাগ করবেন। একই VLAN-এ ping চলবে, অন্য VLAN-এ চলবে না।',
  topo: { nodes: [
    { id: 'S1', type: 'switch', x: 0, z: 0, sub: 'VLAN 10, 20' },
    { id: 'Sales1', type: 'pc', x: -6, z: 3.5, sub: 'V10 .10.11' }, { id: 'Sales2', type: 'pc', x: -2, z: 4.5, sub: 'V10 .10.12' },
    { id: 'HR1', type: 'pc', x: 2, z: 4.5, sub: 'V20 .20.11' }, { id: 'HR2', type: 'pc', x: 6, z: 3.5, sub: 'V20 .20.12' }
  ], links: [['Sales1', 'S1', 'Fa0/1'], ['Sales2', 'S1', 'Fa0/2'], ['HR1', 'S1', 'Fa0/3'], ['HR2', 'S1', 'Fa0/4']] },
  ip: [['Sales1/2', 'VLAN 10', '192.168.10.11-12/24', 'GW 192.168.10.1 (পরের ল্যাবে)'], ['HR1/2', 'VLAN 20', '192.168.20.11-12/24', 'GW 192.168.20.1']],
  steps: [
    { h: 'VLAN বানান', dev: 'S1', c: 'enable\nconfigure terminal\nvlan 10\n name SALES\nvlan 20\n name HR\n exit' },
    { h: 'পোর্ট অ্যাসাইন', dev: 'S1', c: 'interface range fa0/1 - 2\n switchport mode access\n switchport access vlan 10\ninterface range fa0/3 - 4\n switchport mode access\n switchport access vlan 20\n end' },
    { h: 'অব্যবহৃত পোর্ট বন্ধ (ভালো অভ্যাস)', dev: 'S1', c: 'configure terminal\nvlan 999\n name PARKING\ninterface range fa0/5 - 24\n switchport mode access\n switchport access vlan 999\n shutdown\n end' }
  ],
  verify: 'show vlan brief\nshow interfaces fa0/1 switchport',
  check: ['Sales1 → Sales2 ping সফল', 'Sales1 → HR1 ব্যর্থ (রাউটার নেই)', 'show vlan brief-এ Fa0/1-2 VLAN 10-এ'],
  tip: 'VLAN = আলাদা ব্রডকাস্ট ডোমেইন। আলাদা VLAN-এর মধ্যে কথা বলাতে লেয়ার-৩ ডিভাইস লাগে — ল্যাব ০৭ ও ০৮ দেখুন।'
},
{
  id: 'l06', n: '06', title: '802.1Q ট্রাঙ্ক ও Native VLAN', cert: 'ccna', topic: '2.1', lvl: 'সহজ', pt: true,
  goal: 'দুইটা সুইচের মাঝে একটাই কেবলে একাধিক VLAN পার করাবেন। native VLAN বদলে নিরাপত্তা বাড়াবেন।',
  topo: { nodes: [
    { id: 'S1', type: 'switch', x: -3.5, z: 0, sub: '2960' }, { id: 'S2', type: 'switch', x: 3.5, z: 0, sub: '2960' },
    { id: 'PC-S1', type: 'pc', x: -6, z: 4, sub: 'V10' }, { id: 'PC-H1', type: 'pc', x: -2, z: 4.5, sub: 'V20' },
    { id: 'PC-S2', type: 'pc', x: 2, z: 4.5, sub: 'V10' }, { id: 'PC-H2', type: 'pc', x: 6, z: 4, sub: 'V20' }
  ], links: [['S1', 'S2', 'G0/1 trunk'], ['S1', 'PC-S1'], ['S1', 'PC-H1'], ['S2', 'PC-S2'], ['S2', 'PC-H2']] },
  ip: [['PC-S1 / PC-S2', 'VLAN 10', '192.168.10.11 / .12', ''], ['PC-H1 / PC-H2', 'VLAN 20', '192.168.20.11 / .12', '']],
  steps: [
    { h: 'দুই সুইচেই VLAN', dev: 'S1 ও S2', c: 'enable\nconfigure terminal\nvlan 10\n name SALES\nvlan 20\n name HR\nvlan 99\n name NATIVE\n exit' },
    { h: 'ট্রাঙ্ক কনফিগ', dev: 'S1 ও S2', c: 'interface g0/1\n switchport mode trunk\n switchport trunk native vlan 99\n switchport trunk allowed vlan 10,20,99\n switchport nonegotiate\n end' },
    { h: 'access পোর্ট', d: 'ল্যাব ০৫-এর মতো Fa0/1 → VLAN 10, Fa0/2 → VLAN 20, দুই সুইচেই।' },
    { h: 'ভুল ধরুন', d: 'S2-তে native VLAN 1 রেখে দিন। কনসোলে %CDP-4-NATIVE_VLAN_MISMATCH মেসেজ আসবে — এই লগ চেনা পরীক্ষায় কাজে লাগে।' }
  ],
  verify: 'show interfaces trunk\nshow interfaces g0/1 switchport',
  check: ['show interfaces trunk-এ Mode on, Encapsulation 802.1q, Native vlan 99', 'PC-S1 ↔ PC-S2 ping সফল, PC-S1 ↔ PC-H2 ব্যর্থ'],
  tip: 'DTP (dynamic auto/desirable) প্রোডাকশনে বন্ধ রাখুন — nonegotiate। 3650-এর মতো সুইচে আগে switchport trunk encapsulation dot1q দিতে হতে পারে।'
},
{
  id: 'l07', n: '07', title: 'Router-on-a-Stick দিয়ে Inter-VLAN রাউটিং', cert: 'ccna', topic: '2.1', lvl: 'মাঝারি', pt: true,
  goal: 'একটা রাউটার ইন্টারফেসকে সাব-ইন্টারফেসে ভাগ করে VLAN 10 আর 20-এর মাঝে রাউটিং করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -3.5, sub: 'G0/0/0.10 .20' },
    { id: 'S1', type: 'switch', x: 0, z: 0, sub: 'trunk G0/1' },
    { id: 'PC10', type: 'pc', x: -4, z: 3.5, sub: '192.168.10.11' }, { id: 'PC20', type: 'pc', x: 4, z: 3.5, sub: '192.168.20.11' }
  ], links: [['R1', 'S1', 'G0/0/0 – G0/1 (trunk)'], ['S1', 'PC10', 'Fa0/1 V10'], ['S1', 'PC20', 'Fa0/2 V20']] },
  ip: [['R1', 'G0/0/0.10', '192.168.10.1/24', 'dot1Q 10'], ['R1', 'G0/0/0.20', '192.168.20.1/24', 'dot1Q 20'], ['PC10', 'NIC', '192.168.10.11/24', 'GW .10.1'], ['PC20', 'NIC', '192.168.20.11/24', 'GW .20.1']],
  steps: [
    { h: 'সুইচ', dev: 'S1', c: 'enable\nconfigure terminal\nvlan 10\nvlan 20\ninterface fa0/1\n switchport mode access\n switchport access vlan 10\ninterface fa0/2\n switchport mode access\n switchport access vlan 20\ninterface g0/1\n switchport mode trunk\n end' },
    { h: 'রাউটার সাব-ইন্টারফেস', dev: 'R1', c: 'enable\nconfigure terminal\ninterface g0/0/0\n no shutdown\ninterface g0/0/0.10\n encapsulation dot1Q 10\n ip address 192.168.10.1 255.255.255.0\ninterface g0/0/0.20\n encapsulation dot1Q 20\n ip address 192.168.20.1 255.255.255.0\n end' }
  ],
  verify: 'show ip interface brief\nshow ip route\nshow interfaces trunk',
  check: ['PC10 → PC20 ping সফল', 'tracert 192.168.20.11 দিলে প্রথম হপ 192.168.10.1'],
  tip: 'ফিজিক্যাল ইন্টারফেসে no shutdown ভুলবেন না — সাব-ইন্টারফেস এর ওপর নির্ভর করে। encapsulation দেওয়ার আগে IP দেওয়া যায় না।'
},
{
  id: 'l08', n: '08', title: 'লেয়ার-৩ সুইচে SVI ও routed পোর্ট', cert: 'ccna', topic: '2.1d', lvl: 'মাঝারি', pt: true,
  goal: 'আধুনিক ক্যাম্পাসের মতো Multilayer সুইচে SVI দিয়ে Inter-VLAN রাউটিং আর রাউটারের দিকে routed পোর্ট।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -4, sub: '10.0.0.2' },
    { id: 'CORE', type: 'l3', x: 0, z: -0.5, sub: '3650 ip routing' },
    { id: 'PC10', type: 'pc', x: -4, z: 3.5, sub: 'V10' }, { id: 'PC20', type: 'pc', x: 4, z: 3.5, sub: 'V20' }
  ], links: [['R1', 'CORE', 'G0/0/0 – G1/0/24 routed'], ['CORE', 'PC10', 'G1/0/1'], ['CORE', 'PC20', 'G1/0/2']] },
  ip: [['CORE', 'VLAN 10 SVI', '192.168.10.1/24', ''], ['CORE', 'VLAN 20 SVI', '192.168.20.1/24', ''], ['CORE', 'G1/0/24', '10.0.0.1/30', 'no switchport'], ['R1', 'G0/0/0', '10.0.0.2/30', '']],
  steps: [
    { h: 'পাওয়ার দিন (PT-র ফাঁদ)', d: '3650 বসালে বন্ধ থাকে। Physical ট্যাবে AC-POWER-SUPPLY মডিউল খালি স্লটে টেনে দিন।' },
    { h: 'রাউটিং ও SVI', dev: 'CORE', c: 'enable\nconfigure terminal\nip routing\nvlan 10\nvlan 20\ninterface vlan 10\n ip address 192.168.10.1 255.255.255.0\n no shutdown\ninterface vlan 20\n ip address 192.168.20.1 255.255.255.0\n no shutdown\ninterface g1/0/1\n switchport mode access\n switchport access vlan 10\ninterface g1/0/2\n switchport mode access\n switchport access vlan 20' },
    { h: 'routed পোর্ট ও ডিফল্ট রুট', dev: 'CORE', c: 'interface g1/0/24\n no switchport\n ip address 10.0.0.1 255.255.255.252\n no shutdown\n exit\nip route 0.0.0.0 0.0.0.0 10.0.0.2\n end' },
    { h: 'রাউটারে ফেরার রুট', dev: 'R1', c: 'enable\nconfigure terminal\ninterface g0/0/0\n ip address 10.0.0.2 255.255.255.252\n no shutdown\n exit\nip route 192.168.10.0 255.255.255.0 10.0.0.1\nip route 192.168.20.0 255.255.255.0 10.0.0.1\n end' }
  ],
  verify: 'show ip interface brief\nshow ip route',
  check: ['SVI up/up (VLAN-এ অন্তত একটা সক্রিয় পোর্ট থাকতে হবে)', 'PC10 থেকে 10.0.0.2 ping সফল'],
  tip: 'SVI down থাকার তিন কারণ: VLAN তৈরি হয়নি, ঐ VLAN-এ কোনো up পোর্ট নেই, বা shutdown। ip routing ছাড়া সুইচ রাউট করে না।'
},
{
  id: 'l09', n: '09', title: 'EtherChannel (LACP)', cert: 'ccna', topic: '2.1c', lvl: 'মাঝারি', pt: true,
  goal: 'দুইটা লিংক একসাথে বেঁধে একটা লজিক্যাল লিংক বানাবেন — বেশি ব্যান্ডউইথ আর একটা কেবল কাটলেও সংযোগ থাকবে।',
  topo: { nodes: [
    { id: 'S1', type: 'switch', x: -4, z: 0, sub: 'Po1 active' }, { id: 'S2', type: 'switch', x: 4, z: 0, sub: 'Po1 passive' },
    { id: 'PC1', type: 'pc', x: -4, z: 4, sub: '192.168.1.1' }, { id: 'PC2', type: 'pc', x: 4, z: 4, sub: '192.168.1.2' }
  ], links: [['S1', 'S2', 'Fa0/23'], ['S1', 'S2', 'Fa0/24', 1], ['S1', 'PC1'], ['S2', 'PC2']] },
  ip: [['PC1', 'NIC', '192.168.1.1/24', ''], ['PC2', 'NIC', '192.168.1.2/24', '']],
  steps: [
    { h: 'S1 — LACP active', dev: 'S1', c: 'enable\nconfigure terminal\ninterface range fa0/23 - 24\n channel-group 1 mode active\n exit\ninterface port-channel 1\n switchport mode trunk\n end' },
    { h: 'S2 — LACP passive', dev: 'S2', c: 'enable\nconfigure terminal\ninterface range fa0/23 - 24\n channel-group 1 mode passive\n exit\ninterface port-channel 1\n switchport mode trunk\n end' },
    { h: 'রিডান্ডেন্সি টেস্ট', d: 'PC1 থেকে ping 192.168.1.2 -t চালু রেখে Fa0/23-এর কেবল ডিলিট করুন। ping থামবে না।' }
  ],
  verify: 'show etherchannel summary\nshow interfaces port-channel 1',
  check: ['Po1(SU) এবং দুই পোর্টে (P) ফ্ল্যাগ', 'Protocol কলামে LACP'],
  tip: 'active+active বা active+passive চলে, passive+passive চলে না। দুই পাশে স্পিড, ডুপ্লেক্স, VLAN ও ট্রাঙ্ক সেটিং হুবহু এক হতে হবে, নাহলে (s) suspended।'
},
{
  id: 'l10', n: '10', title: 'Rapid PVST+, PortFast ও BPDU Guard', cert: 'ccna', topic: '2.5', lvl: 'মাঝারি', pt: true,
  goal: 'তিন সুইচের লুপে কোন পোর্ট ব্লক হয় দেখবেন, নিজে root bridge ঠিক করবেন, আর এজ পোর্ট সুরক্ষিত করবেন।',
  topo: { nodes: [
    { id: 'S1', type: 'switch', x: 0, z: -3, sub: 'root V10' }, { id: 'S2', type: 'switch', x: -4, z: 2, sub: 'root V20' }, { id: 'S3', type: 'switch', x: 4, z: 2, sub: '' },
    { id: 'PC1', type: 'pc', x: -4, z: 5.5, sub: 'V10' }, { id: 'PC2', type: 'pc', x: 4, z: 5.5, sub: 'V10' }
  ], links: [['S1', 'S2', 'G0/1'], ['S1', 'S3', 'G0/2'], ['S2', 'S3', 'Fa0/24'], ['S2', 'PC1'], ['S3', 'PC2']] },
  ip: [['PC1/PC2', 'VLAN 10', '192.168.10.1-2/24', 'সুইচ-সুইচ লিংক সব trunk']],
  steps: [
    { h: 'সব সুইচে', dev: 'S1, S2, S3', c: 'enable\nconfigure terminal\nspanning-tree mode rapid-pvst\nvlan 10\nvlan 20' },
    { h: 'রুট বেছে দিন', dev: 'S1', c: 'spanning-tree vlan 10 root primary\nspanning-tree vlan 20 root secondary' },
    { h: '', dev: 'S2', c: 'spanning-tree vlan 20 root primary\nspanning-tree vlan 10 root secondary' },
    { h: 'এজ পোর্ট সুরক্ষা', dev: 'S2 ও S3', c: 'interface fa0/1\n switchport mode access\n switchport access vlan 10\n spanning-tree portfast\n spanning-tree bpduguard enable\n end' },
    { h: 'BPDU Guard পরীক্ষা', d: 'PC1 সরিয়ে S2-এর Fa0/1-এ একটা নতুন সুইচ লাগান। পোর্ট err-disabled হয়ে যাবে। ঠিক করতে: interface fa0/1 → shutdown → no shutdown।' }
  ],
  verify: 'show spanning-tree vlan 10\nshow spanning-tree summary\nshow interfaces status err-disabled',
  check: ['S1-এ "This bridge is the root" (VLAN 10)', 'S3-এর একটা পোর্ট Altn BLK', 'বিভিন্ন VLAN-এ ভিন্ন পোর্ট ব্লক — লোড শেয়ারিং'],
  tip: 'Root নির্বাচন: সবচেয়ে কম Bridge ID (priority + MAC)। root guard চান? রুটের ডাউনলিংকে spanning-tree guard root।'
},
{
  id: 'l11', n: '11', title: 'CDP ও LLDP দিয়ে নেটওয়ার্ক ডকুমেন্টেশন', cert: 'ccna', topic: '2.3', lvl: 'সহজ', pt: true,
  goal: 'অজানা নেটওয়ার্কে ঢুকে শুধু CLI দিয়ে পুরো ডায়াগ্রাম আঁকবেন। আসল কাজে এটাই প্রথম দিনের কাজ।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -3.5, sub: '' }, { id: 'S1', type: 'switch', x: -4, z: 0.5, sub: '' }, { id: 'S2', type: 'switch', x: 4, z: 0.5, sub: '' },
    { id: 'Phone', type: 'pc', x: -4, z: 4.5, sub: 'অজানা' }, { id: 'AP1', type: 'ap', x: 4, z: 4.5, sub: 'অজানা' }
  ], links: [['R1', 'S1', 'G0/0/0'], ['R1', 'S2', 'G0/0/1'], ['S1', 'S2', 'G0/2'], ['S1', 'Phone'], ['S2', 'AP1']] },
  ip: [],
  steps: [
    { h: 'CDP দেখুন', dev: 'S1', c: 'enable\nshow cdp neighbors\nshow cdp neighbors detail' },
    { h: 'LLDP চালু ও দেখুন', dev: 'সব ডিভাইস', c: 'configure terminal\nlldp run\nend\nshow lldp neighbors\nshow lldp neighbors detail' },
    { h: 'এজ পোর্টে বন্ধ (সিকিউরিটি)', dev: 'S1', c: 'configure terminal\ninterface fa0/1\n no cdp enable\n no lldp transmit\n no lldp receive\n end' },
    { h: 'চ্যালেঞ্জ', d: 'কেউ আপনাকে শুধু S1-এর কনসোল দিল। neighbors detail-এর IP দিয়ে SSH করে করে পুরো টপোলজি কাগজে আঁকুন: ডিভাইসের নাম, মডেল, লোকাল ও রিমোট পোর্ট।' }
  ],
  verify: 'show cdp neighbors detail',
  check: ['Device ID, Local Intrfce, Platform, Port ID কলাম চিনতে পারবেন', 'detail-এ নেইবরের IP ও IOS ভার্সন'],
  tip: 'CDP Cisco-র নিজস্ব, LLDP ওপেন স্ট্যান্ডার্ড (802.1AB)। অন্য কোম্পানির ডিভাইস থাকলে LLDP লাগবে।'
},
{
  id: 'l12', n: '12', title: 'স্ট্যাটিক রুট: Default, Network, Host ও Floating', cert: 'ccna', topic: '3.1, 3.2', lvl: 'মাঝারি', pt: true,
  goal: 'তিন রাউটারে চার ধরনের স্ট্যাটিক রুট বসাবেন। মূল লিংক কাটলে floating রুট নিজে থেকেই কাজ শুরু করবে।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -5, z: 0, sub: 'LAN 192.168.1.0' }, { id: 'R2', type: 'router', x: 0, z: -3.5, sub: 'ট্রানজিট' }, { id: 'R3', type: 'router', x: 5, z: 0, sub: 'LAN 192.168.3.0' },
    { id: 'PC1', type: 'pc', x: -5, z: 4, sub: '192.168.1.10' }, { id: 'PC3', type: 'pc', x: 5, z: 4, sub: '192.168.3.10' }
  ], links: [['R1', 'R2', '10.0.12.0/30'], ['R2', 'R3', '10.0.23.0/30'], ['R1', 'R3', '10.0.13.0/30 ব্যাকআপ'], ['R1', 'PC1'], ['R3', 'PC3']] },
  ip: [['R1', 'G0/0/0 / G0/0/1 / G0/0/2', '192.168.1.1 / 10.0.12.1 / 10.0.13.1', ''], ['R2', 'G0/0/0 / G0/0/1', '10.0.12.2 / 10.0.23.1', ''], ['R3', 'G0/0/0 / G0/0/1 / G0/0/2', '192.168.3.1 / 10.0.23.2 / 10.0.13.2', '']],
  steps: [
    { h: 'ইন্টারফেস IP', d: 'টেবিল অনুযায়ী তিন রাউটারে IP দিন, no shutdown।' },
    { h: 'R1: network রুট + floating ব্যাকআপ', dev: 'R1', c: 'configure terminal\nip route 192.168.3.0 255.255.255.0 10.0.12.2\nip route 192.168.3.0 255.255.255.0 10.0.13.2 5' },
    { h: 'R2: দুই LAN-এর রুট', dev: 'R2', c: 'configure terminal\nip route 192.168.1.0 255.255.255.0 10.0.12.1\nip route 192.168.3.0 255.255.255.0 10.0.23.2' },
    { h: 'R3: default + host রুট', dev: 'R3', c: 'configure terminal\nip route 0.0.0.0 0.0.0.0 10.0.23.1\nip route 0.0.0.0 0.0.0.0 10.0.13.1 5\nip route 192.168.1.10 255.255.255.255 10.0.13.1' },
    { h: 'ফেইলওভার টেস্ট', d: 'R1-এ show ip route static দেখুন। তারপর R1–R2 কেবল ডিলিট করে আবার দেখুন — AD 5-এর রুটটা টেবিলে উঠে আসবে।' }
  ],
  verify: 'show ip route\nshow ip route static\ntraceroute 192.168.3.10',
  check: ['স্বাভাবিক অবস্থায় R1-এর টেবিলে [1/0] via 10.0.12.2', 'লিংক কাটার পর [5/0] via 10.0.13.2', 'R3 থেকে PC1-এ যাওয়া ট্রাফিক host রুটের কারণে সরাসরি R1-এ (longest match)'],
  tip: 'রাউটার রুট বাছে এই ক্রমে: (১) সবচেয়ে লম্বা prefix, (২) কম AD, (৩) কম metric। floating রুটের AD মূল রুটের চেয়ে বেশি দিতে হয়।'
},
{
  id: 'l13', n: '13', title: 'IPv6 স্ট্যাটিক রাউটিং', cert: 'ccna', topic: '3.2', lvl: 'মাঝারি', pt: true,
  goal: 'দুই রাউটারের মাঝে IPv6 network ও default রুট, next-hop হিসেবে গ্লোবাল ও লিংক-লোকাল দুইভাবেই।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -3.5, z: 0, sub: '2001:db8:1::/64' }, { id: 'R2', type: 'router', x: 3.5, z: 0, sub: '2001:db8:2::/64' },
    { id: 'PC1', type: 'pc', x: -3.5, z: 4, sub: 'SLAAC' }, { id: 'PC2', type: 'pc', x: 3.5, z: 4, sub: 'SLAAC' }
  ], links: [['R1', 'R2', '2001:db8:12::/64'], ['R1', 'PC1'], ['R2', 'PC2']] },
  ip: [['R1', 'G0/0/0 / G0/0/1', '2001:db8:1::1/64 / 2001:db8:12::1/64', 'link-local fe80::1'], ['R2', 'G0/0/0 / G0/0/1', '2001:db8:2::1/64 / 2001:db8:12::2/64', 'link-local fe80::2']],
  steps: [
    { h: 'দুই রাউটারে', dev: 'R1 ও R2', c: 'configure terminal\nipv6 unicast-routing' },
    { h: 'R1: গ্লোবাল next-hop', dev: 'R1', c: 'ipv6 route 2001:db8:2::/64 2001:db8:12::2' },
    { h: 'R2: লিংক-লোকাল next-hop দিয়ে default', dev: 'R2', c: 'ipv6 route ::/0 g0/0/1 fe80::1' }
  ],
  verify: 'show ipv6 route static\nping 2001:db8:2::1',
  check: ['R1-এ S 2001:DB8:2::/64 [1/0]', 'PC1 থেকে PC2 ping সফল'],
  tip: 'লিংক-লোকাল next-hop দিলে বাইরের ইন্টারফেসের নামও দিতে হয়, কারণ fe80:: প্রতিটা লিংকেই থাকে।'
},
{
  id: 'l14', n: '14', title: 'সিঙ্গেল-এরিয়া OSPFv2', cert: 'ccna', topic: '3.3', lvl: 'মাঝারি', pt: true,
  goal: 'তিন রাউটারে OSPF চালিয়ে রুট নিজে থেকে শেখাবেন; router-id, passive-interface, point-to-point আর ডিফল্ট রুট বিতরণ।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -5, z: 1, sub: 'RID 1.1.1.1' }, { id: 'R2', type: 'router', x: 0, z: -3, sub: 'RID 2.2.2.2' }, { id: 'R3', type: 'router', x: 5, z: 1, sub: 'RID 3.3.3.3' },
    { id: 'ISP', type: 'cloud', x: 0, z: -7, sub: '203.0.113.1' },
    { id: 'PC1', type: 'pc', x: -5, z: 5, sub: '192.168.1.0/24' }, { id: 'PC3', type: 'pc', x: 5, z: 5, sub: '192.168.3.0/24' }
  ], links: [['R1', 'R2', '10.0.12.0/30'], ['R2', 'R3', '10.0.23.0/30'], ['R1', 'R3', '10.0.13.0/30'], ['R2', 'ISP', 'G0/0/2'], ['R1', 'PC1'], ['R3', 'PC3']] },
  ip: [['R1', 'LAN / R2 / R3', '192.168.1.1 / 10.0.12.1 / 10.0.13.1', ''], ['R2', 'R1 / R3 / ISP', '10.0.12.2 / 10.0.23.1 / 203.0.113.2', ''], ['R3', 'LAN / R2 / R1', '192.168.3.1 / 10.0.23.2 / 10.0.13.2', '']],
  steps: [
    { h: 'R1 — network কমান্ড পদ্ধতি', dev: 'R1', c: 'configure terminal\nrouter ospf 1\n router-id 1.1.1.1\n network 192.168.1.0 0.0.0.255 area 0\n network 10.0.12.0 0.0.0.3 area 0\n network 10.0.13.0 0.0.0.3 area 0\n passive-interface g0/0/0\n end' },
    { h: 'R3 — ইন্টারফেস পদ্ধতি', dev: 'R3', c: 'configure terminal\nrouter ospf 1\n router-id 3.3.3.3\n passive-interface g0/0/0\ninterface g0/0/0\n ip ospf 1 area 0\ninterface g0/0/1\n ip ospf 1 area 0\n ip ospf network point-to-point\ninterface g0/0/2\n ip ospf 1 area 0\n ip ospf network point-to-point\n end' },
    { h: 'R2 — ইন্টারনেটের ডিফল্ট রুট বিলি', dev: 'R2', c: 'configure terminal\nip route 0.0.0.0 0.0.0.0 203.0.113.1\nrouter ospf 1\n router-id 2.2.2.2\n network 10.0.12.0 0.0.0.3 area 0\n network 10.0.23.0 0.0.0.3 area 0\n default-information originate\n end' },
    { h: 'নেইবর হওয়ার শর্ত', d: 'একই সাবনেট, একই এরিয়া, Hello/Dead টাইমার মিল, MTU মিল, অথেনটিকেশন মিল, আলাদা router-id। একটা ভেঙে দেখুন কী হয় (যেমন ip ospf hello-interval 5 এক পাশে)।' }
  ],
  verify: 'show ip ospf neighbor\nshow ip route ospf\nshow ip protocols\nshow ip ospf interface brief',
  check: ['প্রতিটা রাউটারে দুইটা নেইবর FULL', 'R1-এ O 192.168.3.0 আর O*E2 0.0.0.0', 'point-to-point লিংকে DR/BDR নেই (FULL/  -)'],
  tip: 'router-id নির্বাচন: হাতে দেওয়া → সবচেয়ে বড় loopback IP → সবচেয়ে বড় সক্রিয় ইন্টারফেস IP। বদলালে clear ip ospf process দিতে হয়।'
},
{
  id: 'l15', n: '15', title: 'OSPF DR/BDR নির্বাচন (Broadcast নেটওয়ার্ক)', cert: 'ccna', topic: '3.3c', lvl: 'মাঝারি', pt: true,
  goal: 'একই সুইচে চারটা রাউটার — কে DR, কে BDR হবে তা priority দিয়ে নিয়ন্ত্রণ করবেন।',
  topo: { nodes: [
    { id: 'SW', type: 'switch', x: 0, z: 0, sub: '192.168.100.0/24' },
    { id: 'R1', type: 'router', x: -5, z: -3, sub: 'prio 255 → DR' }, { id: 'R2', type: 'router', x: 5, z: -3, sub: 'prio 200 → BDR' },
    { id: 'R3', type: 'router', x: -5, z: 3.5, sub: 'prio 1 DROTHER' }, { id: 'R4', type: 'router', x: 5, z: 3.5, sub: 'prio 0 কখনো না' }
  ], links: [['R1', 'SW'], ['R2', 'SW'], ['R3', 'SW'], ['R4', 'SW']] },
  ip: [['R1–R4', 'G0/0/0', '192.168.100.1 – .4/24', 'loopback 1.1.1.1 … 4.4.4.4']],
  steps: [
    { h: 'সব রাউটারে OSPF', dev: 'R1–R4', c: 'configure terminal\ninterface g0/0/0\n ip ospf 1 area 0\n no shutdown' },
    { h: 'priority সেট', dev: 'R1 / R2 / R4', c: '! R1\ninterface g0/0/0\n ip ospf priority 255\n! R2\ninterface g0/0/0\n ip ospf priority 200\n! R4\ninterface g0/0/0\n ip ospf priority 0' },
    { h: 'নির্বাচন আবার করান', dev: 'সব রাউটার', c: 'clear ip ospf process\nyes' }
  ],
  verify: 'show ip ospf neighbor\nshow ip ospf interface g0/0/0',
  check: ['R3 থেকে দেখলে R1 FULL/DR, R2 FULL/BDR, R4 2WAY/DROTHER', 'DROTHER-দের নিজেদের মধ্যে 2WAY — এটা স্বাভাবিক'],
  tip: 'DR নির্বাচন preemptive নয়: পরে বেশি priority-র রাউটার এলেও পুরনো DR থাকে, যতক্ষণ না প্রসেস রিসেট হয়। DROTHER গুলো 224.0.0.6-এ আপডেট পাঠায়, DR সবাইকে 224.0.0.5-এ।'
},
{
  id: 'l16', n: '16', title: 'OSPFv3 (IPv6-এর জন্য OSPF)', cert: 'ccna', topic: '3.3', lvl: 'মাঝারি', pt: true,
  goal: 'ল্যাব ১৩-এর টপোলজিতে স্ট্যাটিক রুট মুছে OSPFv3 চালাবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -3.5, z: 0, sub: 'RID 1.1.1.1' }, { id: 'R2', type: 'router', x: 3.5, z: 0, sub: 'RID 2.2.2.2' },
    { id: 'PC1', type: 'pc', x: -3.5, z: 4, sub: '2001:db8:1::/64' }, { id: 'PC2', type: 'pc', x: 3.5, z: 4, sub: '2001:db8:2::/64' }
  ], links: [['R1', 'R2', '2001:db8:12::/64'], ['R1', 'PC1'], ['R2', 'PC2']] },
  ip: [['R1/R2', 'আগের মতো', 'ল্যাব ১৩ দেখুন', '']],
  steps: [
    { h: 'প্রসেস ও router-id', dev: 'R1 (R2-তে 2.2.2.2)', c: 'configure terminal\nipv6 unicast-routing\nno ipv6 route 2001:db8:2::/64 2001:db8:12::2\nipv6 router ospf 10\n router-id 1.1.1.1\n passive-interface g0/0/0' },
    { h: 'ইন্টারফেসে চালু', dev: 'R1 ও R2', c: 'interface g0/0/0\n ipv6 ospf 10 area 0\ninterface g0/0/1\n ipv6 ospf 10 area 0\n end' }
  ],
  verify: 'show ipv6 ospf neighbor\nshow ipv6 route ospf\nshow ipv6 protocols',
  check: ['নেইবর FULL, নেইবর অ্যাড্রেস লিংক-লোকাল', 'R1-এ O 2001:DB8:2::/64'],
  tip: 'রাউটারে কোনো IPv4 অ্যাড্রেস না থাকলে router-id হাতে না দিলে OSPFv3 চালুই হবে না।'
},
{
  id: 'l17', n: '17', title: 'HSRP — গেটওয়ে রিডান্ডেন্সি', cert: 'ccna', topic: '3.4', lvl: 'মাঝারি', pt: true,
  goal: 'দুইটা রাউটার মিলে একটা ভার্চুয়াল গেটওয়ে (.254)। Active রাউটার বন্ধ হলে Standby কয়েক সেকেন্ডে দায়িত্ব নেবে।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -3.5, z: -3, sub: 'Active prio 110' }, { id: 'R2', type: 'router', x: 3.5, z: -3, sub: 'Standby 100' },
    { id: 'SW', type: 'switch', x: 0, z: 0.5, sub: 'VIP 192.168.1.254' },
    { id: 'PC1', type: 'pc', x: -3, z: 4, sub: 'GW .254' }, { id: 'PC2', type: 'pc', x: 3, z: 4, sub: 'GW .254' }
  ], links: [['R1', 'SW', 'G0/0/0'], ['R2', 'SW', 'G0/0/0'], ['SW', 'PC1'], ['SW', 'PC2']] },
  ip: [['R1', 'G0/0/0', '192.168.1.2/24', ''], ['R2', 'G0/0/0', '192.168.1.3/24', ''], ['VIP', '—', '192.168.1.254', 'PC-গুলোর গেটওয়ে']],
  steps: [
    { h: 'R1 (Active)', dev: 'R1', c: 'configure terminal\ninterface g0/0/0\n ip address 192.168.1.2 255.255.255.0\n standby version 2\n standby 1 ip 192.168.1.254\n standby 1 priority 110\n standby 1 preempt\n no shutdown\n end' },
    { h: 'R2 (Standby)', dev: 'R2', c: 'configure terminal\ninterface g0/0/0\n ip address 192.168.1.3 255.255.255.0\n standby version 2\n standby 1 ip 192.168.1.254\n standby 1 preempt\n no shutdown\n end' },
    { h: 'ফেইলওভার', d: 'PC1-এ ping 192.168.1.254 -t চালিয়ে R1-এর G0/0/0 shutdown করুন। ১-২টা প্যাকেট হারাবে, তারপর R2 Active।' },
    { h: 'VRRP (রেফারেন্স)', dev: 'IOS XE / CML', c: 'interface g0/0/0\n vrrp 1 address-family ipv4\n  address 192.168.1.254 primary\n  priority 110\n  preempt' }
  ],
  verify: 'show standby brief\nshow standby',
  check: ['R1: State Active, R2: State Standby', 'ভার্চুয়াল MAC 0000.0C9F.F001 (HSRPv2 গ্রুপ 1)'],
  tip: 'CCNA v2.0-তে HSRP/VRRP-এর আউটপুট "interpret" করতে হবে। Packet Tracer-এ VRRP সাপোর্ট সীমিত — VRRP অংশ CML-এ বা আউটপুট পড়ে প্র্যাকটিস করুন। VRRP ওপেন স্ট্যান্ডার্ড, ডিফল্টে preempt চালু।'
},
{
  id: 'l18', n: '18', title: 'DHCPv4 সার্ভার, রিলে ও ক্লায়েন্ট', cert: 'ccna', topic: '1.7', lvl: 'মাঝারি', pt: true,
  goal: 'R1 দুইটা LAN-কে IP দেবে — একটা সরাসরি, আরেকটা R2-এর ip helper-address (রিলে) দিয়ে।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -4, z: -1, sub: 'DHCP সার্ভার' }, { id: 'R2', type: 'router', x: 4, z: -1, sub: 'রিলে' },
    { id: 'PC-A', type: 'pc', x: -4, z: 3.5, sub: '192.168.10.x' }, { id: 'PC-B', type: 'pc', x: 4, z: 3.5, sub: '192.168.20.x' }
  ], links: [['R1', 'R2', '10.0.12.0/30'], ['R1', 'PC-A', 'G0/0/0'], ['R2', 'PC-B', 'G0/0/0']] },
  ip: [['R1', 'G0/0/0 / G0/0/1', '192.168.10.1 / 10.0.12.1', ''], ['R2', 'G0/0/0 / G0/0/1', '192.168.20.1 / 10.0.12.2', '']],
  steps: [
    { h: 'পুল তৈরি', dev: 'R1', c: 'configure terminal\nip dhcp excluded-address 192.168.10.1 192.168.10.10\nip dhcp excluded-address 192.168.20.1 192.168.20.10\nip dhcp pool LAN10\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1\n dns-server 8.8.8.8\n domain-name lab.local\nip dhcp pool LAN20\n network 192.168.20.0 255.255.255.0\n default-router 192.168.20.1\n dns-server 8.8.8.8\n exit\nip route 192.168.20.0 255.255.255.0 10.0.12.2' },
    { h: 'রিলে', dev: 'R2', c: 'configure terminal\ninterface g0/0/0\n ip helper-address 10.0.12.1\n exit\nip route 192.168.10.0 255.255.255.0 10.0.12.1' },
    { h: 'ক্লায়েন্ট', d: 'PC → Desktop → IP Configuration → DHCP। রাউটারকেও ক্লায়েন্ট বানানো যায়: interface g0/0/x → ip address dhcp।' }
  ],
  verify: 'show ip dhcp binding\nshow ip dhcp pool\nshow ip dhcp conflict',
  check: ['PC-A পাবে 192.168.10.11, PC-B পাবে 192.168.20.11', 'binding টেবিলে দুইটা এন্ট্রি'],
  tip: 'DORA: Discover → Offer → Request → Ack। Discover ব্রডকাস্ট, রাউটার পার হয় না — তাই রিলে লাগে। PC "169.254.x.x" পেলে মানে DHCP সার্ভার পৌঁছানো যায়নি।'
},
{
  id: 'l19', n: '19', title: 'NAT ও PAT (ইন্টারনেট অ্যাক্সেস)', cert: 'ccna', topic: '4.3', lvl: 'মাঝারি', pt: true,
  goal: 'প্রাইভেট LAN-কে একটা পাবলিক IP দিয়ে ইন্টারনেটে পাঠাবেন (PAT), আর ভেতরের ওয়েব সার্ভারকে static NAT দিয়ে বাইরে থেকে দেখাবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: 0, sub: 'NAT' }, { id: 'ISP', type: 'router', x: 0, z: -4.5, sub: '203.0.113.1' },
    { id: 'Web', type: 'server', x: 5, z: -4.5, sub: '198.51.100.10' },
    { id: 'S1', type: 'switch', x: 0, z: 3, sub: '192.168.1.0/24' },
    { id: 'PC1', type: 'pc', x: -4, z: 5.5, sub: '.10' }, { id: 'Srv', type: 'server', x: 4, z: 5.5, sub: '.100 → .5' }
  ], links: [['R1', 'ISP', '203.0.113.0/29'], ['ISP', 'Web'], ['R1', 'S1', 'inside'], ['S1', 'PC1'], ['S1', 'Srv']] },
  ip: [['R1', 'G0/0/0 inside', '192.168.1.1/24', ''], ['R1', 'G0/0/1 outside', '203.0.113.2/29', ''], ['ISP', 'G0/0/0 / G0/0/1', '203.0.113.1/29 / 198.51.100.1/24', 'বাইরের সার্ভার'], ['Static NAT', '—', '192.168.1.100 ↔ 203.0.113.5', '']],
  steps: [
    { h: 'inside/outside চিহ্নিত', dev: 'R1', c: 'configure terminal\ninterface g0/0/0\n ip nat inside\ninterface g0/0/1\n ip nat outside\n exit' },
    { h: 'PAT (overload)', dev: 'R1', c: 'access-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface g0/0/1 overload\nip route 0.0.0.0 0.0.0.0 203.0.113.1' },
    { h: 'Static NAT', dev: 'R1', c: 'ip nat inside source static 192.168.1.100 203.0.113.5\n end' },
    { h: 'টেস্ট', d: 'PC1 থেকে ping 198.51.100.10 ও ওয়েব ব্রাউজারে http://198.51.100.10। বাইরের সার্ভার থেকে http://203.0.113.5 খুললে ভেতরের Srv-এর পেজ দেখাবে।' }
  ],
  verify: 'show ip nat translations\nshow ip nat statistics\ndebug ip nat',
  check: ['translations-এ inside local 192.168.1.10:পোর্ট → inside global 203.0.113.2:পোর্ট', 'static এন্ট্রি সবসময় থাকে'],
  tip: 'চারটা টার্ম মুখস্থ: inside local, inside global, outside local, outside global। NAT কাজ না করলে আগে দেখুন ip nat inside/outside উল্টো দেওয়া কি না।'
},
{
  id: 'l20', n: '20', title: 'স্ট্যান্ডার্ড ও এক্সটেন্ডেড ACL', cert: 'ccna', topic: '4.6', lvl: 'কঠিন', pt: true,
  goal: 'একটা নির্দিষ্ট PC-কে আটকাবেন (standard), আর পুরো LAN-কে সার্ভারে শুধু ওয়েব দেখার অনুমতি দেবেন (extended named)। VTY অ্যাক্সেসও সীমিত করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -4, z: 0, sub: 'LAN 192.168.1.0' }, { id: 'R3', type: 'router', x: 4, z: 0, sub: 'LAN 192.168.3.0' },
    { id: 'PC1', type: 'pc', x: -6, z: 4, sub: '.1.10 ব্লক' }, { id: 'PC2', type: 'pc', x: -2, z: 4.5, sub: '.1.20' },
    { id: 'WebSrv', type: 'server', x: 4, z: 4.5, sub: '192.168.3.100' }
  ], links: [['R1', 'R3', '10.0.13.0/30'], ['R1', 'PC1'], ['R1', 'PC2'], ['R3', 'WebSrv']] },
  ip: [['R1', 'G0/0/0 / G0/0/1', '192.168.1.1 / 10.0.13.1', ''], ['R3', 'G0/0/0 / G0/0/1', '192.168.3.1 / 10.0.13.2', '']],
  steps: [
    { h: 'Standard ACL — গন্তব্যের কাছে', dev: 'R3', c: 'configure terminal\naccess-list 10 deny host 192.168.1.10\naccess-list 10 permit any\ninterface g0/0/0\n ip access-group 10 out\n end' },
    { h: 'Extended named ACL — উৎসের কাছে', dev: 'R1', c: 'configure terminal\nip access-list extended WEB-ONLY\n remark LAN may only browse the web server\n permit tcp 192.168.1.0 0.0.0.255 host 192.168.3.100 eq www\n permit tcp 192.168.1.0 0.0.0.255 host 192.168.3.100 eq 443\n deny ip 192.168.1.0 0.0.0.255 host 192.168.3.100\n permit ip any any\ninterface g0/0/0\n ip access-group WEB-ONLY in\n end' },
    { h: 'VTY সুরক্ষা', dev: 'R1', c: 'configure terminal\naccess-list 99 permit host 192.168.1.20\nline vty 0 4\n access-class 99 in\n end' },
    { h: 'নিয়ম বদলানো (sequence নম্বর)', dev: 'R1', c: 'configure terminal\nip access-list extended WEB-ONLY\n 25 permit icmp 192.168.1.0 0.0.0.255 host 192.168.3.100 echo\n end' }
  ],
  verify: 'show access-lists\nshow ip interface g0/0/0',
  check: ['PC2 ওয়েব পেজ খুলতে পারবে, কিন্তু সার্ভারে ping যাবে না (sequence 25 যোগ করার আগে)', 'PC1 R3-এর LAN-এ কিছুই পাবে না', 'show access-lists-এ match কাউন্টার বাড়ছে'],
  tip: 'প্রতিটা ACL-এর শেষে অদৃশ্য deny any। উপর থেকে নিচে প্রথম মিলেই থামে। Wildcard = 255.255.255.255 − subnet mask।'
},
{
  id: 'l21', n: '21', title: 'লেয়ার-২ সিকিউরিটি: Port Security, DHCP Snooping, DAI', cert: 'ccna', topic: '4.7', lvl: 'কঠিন', pt: true,
  goal: 'অপরিচিত ডিভাইস, নকল DHCP সার্ভার আর ARP spoofing থেকে সুইচ রক্ষা করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -4, sub: 'আসল DHCP' }, { id: 'S1', type: 'switch', x: 0, z: 0, sub: 'G0/1 trusted' },
    { id: 'PC1', type: 'pc', x: -5, z: 4, sub: 'sticky MAC' }, { id: 'Rogue', type: 'server', x: 0, z: 4.5, sub: 'নকল DHCP' }, { id: 'Hacker', type: 'laptop', x: 5, z: 4, sub: 'ARP spoof' }
  ], links: [['R1', 'S1', 'G0/0/0 – G0/1'], ['S1', 'PC1', 'Fa0/1'], ['S1', 'Rogue', 'Fa0/2'], ['S1', 'Hacker', 'Fa0/3']] },
  ip: [['সব হোস্ট', 'VLAN 10', '192.168.10.0/24', 'R1 থেকে DHCP']],
  steps: [
    { h: 'Port Security', dev: 'S1', c: 'configure terminal\ninterface range fa0/1 - 3\n switchport mode access\n switchport access vlan 10\n switchport port-security\n switchport port-security maximum 2\n switchport port-security mac-address sticky\n switchport port-security violation restrict\n exit' },
    { h: 'DHCP Snooping', dev: 'S1', c: 'ip dhcp snooping\nip dhcp snooping vlan 10\nno ip dhcp snooping information option\ninterface g0/1\n ip dhcp snooping trust\ninterface range fa0/1 - 3\n ip dhcp snooping limit rate 10\n exit' },
    { h: 'Dynamic ARP Inspection ও Storm Control', dev: 'S1', c: 'ip arp inspection vlan 10\ninterface g0/1\n ip arp inspection trust\ninterface range fa0/1 - 3\n storm-control broadcast level 20.00\n end' },
    { h: 'err-disabled থেকে উদ্ধার', dev: 'S1', c: 'configure terminal\nerrdisable recovery cause psecure-violation\nerrdisable recovery interval 60\n end' }
  ],
  verify: 'show port-security\nshow port-security interface fa0/1\nshow ip dhcp snooping binding\nshow ip arp inspection',
  check: ['Rogue সার্ভার চালু করলেও PC-রা শুধু R1 থেকে IP পাবে', 'binding টেবিলে MAC-IP-পোর্ট-VLAN', 'violation হলে কাউন্টার বাড়বে (restrict মোড)'],
  tip: 'violation মোড: protect (চুপচাপ ফেলে দেয়), restrict (ফেলে দেয় + লগ), shutdown (ডিফল্ট, পোর্ট err-disabled)। DAI DHCP snooping-এর binding টেবিল ব্যবহার করে। PT-র কিছু ভার্সনে DAI/storm-control সীমিত — কমান্ড না নিলে CML-এ চেষ্টা করুন।'
},
{
  id: 'l22', n: '22', title: 'AAA: RADIUS ও TACACS+ সার্ভার দিয়ে লগইন', cert: 'ccna', topic: '4.1', lvl: 'কঠিন', pt: true,
  goal: 'রাউটারের লগইন কেন্দ্রীয় সার্ভার দিয়ে যাচাই হবে; সার্ভার না পেলে লোকাল ইউজারে ফিরে যাবে।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: 0, z: -3, sub: 'AAA ক্লায়েন্ট' }, { id: 'S1', type: 'switch', x: 0, z: 0.5, sub: '' },
    { id: 'RADIUS', type: 'server', x: -5, z: 4, sub: '192.168.1.100' }, { id: 'TACACS', type: 'server', x: 0, z: 5, sub: '192.168.1.101' }, { id: 'Admin', type: 'laptop', x: 5, z: 4, sub: '192.168.1.50' }
  ], links: [['R1', 'S1'], ['S1', 'RADIUS'], ['S1', 'TACACS'], ['S1', 'Admin']] },
  ip: [['R1', 'G0/0/0', '192.168.1.1/24', ''], ['RADIUS', '—', '192.168.1.100', 'Services → AAA'], ['TACACS', '—', '192.168.1.101', 'Services → AAA']],
  steps: [
    { h: 'সার্ভার সেটআপ (GUI)', d: 'RADIUS সার্ভার → Services → AAA → On। Network Configuration: Client Name R1, Client IP 192.168.1.1, Secret RadKey123, Server Type Radius → Add। User Setup: netadmin / Net@123 → Add। TACACS সার্ভারে একইভাবে Type Tacacs, Secret TacKey123।' },
    { h: 'লোকাল ব্যাকআপ ইউজার', dev: 'R1', c: 'configure terminal\nusername backup secret Backup@123\naaa new-model' },
    { h: 'RADIUS দিয়ে VTY', dev: 'R1', c: 'radius-server host 192.168.1.100 key RadKey123\naaa authentication login default group radius local\nline vty 0 4\n login authentication default\n transport input ssh telnet\n exit' },
    { h: 'TACACS+ দিয়ে কনসোল', dev: 'R1', c: 'tacacs-server host 192.168.1.101 key TacKey123\naaa authentication login CON group tacacs+ local\nline console 0\n login authentication CON\n end' }
  ],
  verify: 'show running-config | include aaa\ntest aaa group radius netadmin Net@123 legacy',
  check: ['Admin থেকে telnet/ssh 192.168.1.1 → netadmin দিয়ে লগইন সফল', 'RADIUS সার্ভার বন্ধ করলে backup ইউজার দিয়ে ঢোকা যাবে'],
  tip: 'RADIUS: UDP 1812/1813, শুধু পাসওয়ার্ড এনক্রিপ্ট, ওপেন স্ট্যান্ডার্ড — নেটওয়ার্ক অ্যাক্সেসে (802.1X) বেশি। TACACS+: TCP 49, পুরো প্যাকেট এনক্রিপ্ট, কমান্ড-লেভেল অথরাইজেশন — ডিভাইস অ্যাডমিনে বেশি। নতুন IOS XE-তে radius server NAME ব্লক সিনট্যাক্স।'
},
{
  id: 'l23', n: '23', title: 'Syslog, NTP ও SNMP', cert: 'ccna', topic: '5.4, 5.6', lvl: 'মাঝারি', pt: true,
  goal: 'সব ডিভাইসের লগ এক সার্ভারে পাঠাবেন, সঠিক সময় মেলাবেন, আর SNMP দিয়ে মনিটর করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -3.5, z: -2, sub: '' }, { id: 'S1', type: 'switch', x: 3.5, z: -2, sub: '' },
    { id: 'NMS', type: 'server', x: 0, z: 3, sub: '192.168.1.100 Syslog/NTP' }, { id: 'PC', type: 'pc', x: 5, z: 4, sub: 'MIB Browser' }
  ], links: [['R1', 'S1'], ['S1', 'NMS'], ['S1', 'PC']] },
  ip: [['R1', 'G0/0/0', '192.168.1.1/24', ''], ['NMS', '—', '192.168.1.100', 'SYSLOG ও NTP সার্ভিস On']],
  steps: [
    { h: 'NTP', dev: 'R1', c: 'configure terminal\nntp server 192.168.1.100\nclock timezone BST 6\nservice timestamps log datetime msec' },
    { h: 'Syslog', dev: 'R1', c: 'logging host 192.168.1.100\nlogging trap informational\nlogging buffered 16384 debugging' },
    { h: 'SNMPv2c (ল্যাব) ও SNMPv3 (প্রোডাকশন)', dev: 'R1', c: 'snmp-server community LabRO ro\nsnmp-server location Dhaka-Lab\nsnmp-server contact noc@lab.local\n! SNMPv3 (CML / বাস্তব IOS)\nsnmp-server group NOC v3 priv\nsnmp-server user nocuser NOC v3 auth sha AuthPass1 priv aes 128 PrivPass1\n end' },
    { h: 'ইভেন্ট তৈরি করুন', d: 'একটা ইন্টারফেস shutdown/no shutdown করুন, তারপর NMS → Services → SYSLOG-এ মেসেজ দেখুন। PC → Desktop → MIB Browser: Address 192.168.1.1, community LabRO, Get sysUpTime।' }
  ],
  verify: 'show ntp status\nshow ntp associations\nshow logging\nshow snmp',
  check: ['Clock is synchronized', 'syslog-এ %LINK-5-CHANGED / %LINEPROTO-5-UPDOWN'],
  tip: 'Severity মুখস্থ রাখার উপায় (0–7): Every Awesome Cisco Engineer Will Need Ice-cream Daily → Emergency, Alert, Critical, Error, Warning, Notice, Informational, Debug। logging trap 6 মানে 0–6 সব যাবে।'
},
{
  id: 'l24', n: '24', title: 'সাইট-টু-সাইট IPsec VPN', cert: 'ccna', topic: '4.5', lvl: 'কঠিন', pt: true,
  goal: 'দুই অফিসের LAN-কে ইন্টারনেটের ওপর দিয়ে এনক্রিপ্টেড টানেলে জোড়া লাগাবেন (ISAKMP + IPsec, crypto map)।',
  topo: { nodes: [
    { id: 'HQ', type: 'router', x: -5, z: 0, sub: '2911 · 10.0.12.1' }, { id: 'ISP', type: 'cloud', x: 0, z: -3, sub: 'ইন্টারনেট' }, { id: 'Branch', type: 'router', x: 5, z: 0, sub: '2911 · 10.0.23.2' },
    { id: 'PC-HQ', type: 'pc', x: -5, z: 4, sub: '192.168.1.10' }, { id: 'PC-BR', type: 'pc', x: 5, z: 4, sub: '192.168.3.10' }
  ], links: [['HQ', 'ISP', 'G0/1'], ['ISP', 'Branch', 'G0/1'], ['HQ', 'PC-HQ'], ['Branch', 'PC-BR']] },
  ip: [['HQ', 'G0/0 / G0/1', '192.168.1.1 / 10.0.12.1', 'default → 10.0.12.2'], ['ISP (2911)', 'G0/0 / G0/1', '10.0.12.2 / 10.0.23.1', 'LAN রুট জানে না'], ['Branch', 'G0/0 / G0/1', '192.168.3.1 / 10.0.23.2', 'default → 10.0.23.1']],
  steps: [
    { h: 'সিকিউরিটি লাইসেন্স (PT 2911)', dev: 'HQ ও Branch', c: 'configure terminal\nlicense boot module c2900 technology-package securityk9\nyes\nend\ncopy running-config startup-config\nreload' },
    { h: 'ফেজ ১ — ISAKMP', dev: 'HQ', c: 'configure terminal\ncrypto isakmp policy 10\n encryption aes 256\n hash sha\n authentication pre-share\n group 5\n lifetime 86400\n exit\ncrypto isakmp key VpnKey123 address 10.0.23.2' },
    { h: 'ফেজ ২ — IPsec ও crypto map', dev: 'HQ', c: 'crypto ipsec transform-set TS esp-aes 256 esp-sha-hmac\naccess-list 110 permit ip 192.168.1.0 0.0.0.255 192.168.3.0 0.0.0.255\ncrypto map VPN-MAP 10 ipsec-isakmp\n set peer 10.0.23.2\n set transform-set TS\n match address 110\n exit\ninterface g0/1\n crypto map VPN-MAP\n end' },
    { h: 'Branch-এ আয়না', d: 'একই কমান্ড, শুধু peer = 10.0.12.1, key-এর address 10.0.12.1, আর ACL উল্টো: access-list 110 permit ip 192.168.3.0 0.0.0.255 192.168.1.0 0.0.0.255।' },
    { h: 'টানেল জাগান', d: 'PC-HQ থেকে ping 192.168.3.10। প্রথম ১-২টা ব্যর্থ হতে পারে (টানেল তৈরি হচ্ছে)। ISP রাউটার 192.168.x রুট জানে না — তবুও কাজ করছে, কারণ প্যাকেট এনক্যাপসুলেটেড।' }
  ],
  verify: 'show crypto isakmp sa\nshow crypto ipsec sa\nshow crypto map',
  check: ['isakmp sa-তে state QM_IDLE', 'ipsec sa-তে #pkts encaps / decaps বাড়ছে'],
  tip: 'দুই পাশে ফেজ-১ পলিসি ও ফেজ-২ transform-set হুবহু মিলতে হবে, আর ইন্টারেস্টিং-ট্রাফিক ACL একে অপরের আয়না। রিমোট-অ্যাক্সেস VPN (AnyConnect/Secure Client) PT-তে নেই — ধারণাগত।'
},
{
  id: 'l25', n: '25', title: 'ওয়্যারলেস LAN: WLC, Lightweight AP ও WPA2', cert: 'ccna', topic: '1.5, 1.6, 2.2b', lvl: 'মাঝারি', pt: true,
  goal: 'WLC দিয়ে AP ম্যানেজ করবেন, WPA2-PSK SSID বানাবেন, আর ল্যাপটপ যুক্ত করবেন।',
  topo: { nodes: [
    { id: 'WLC', type: 'wlc', x: -4, z: -3, sub: 'WLC-2504 · .1.254' }, { id: 'S1', type: 'switch', x: 0, z: -0.5, sub: 'PoE' }, { id: 'R1', type: 'router', x: 4, z: -3, sub: 'DHCP .1.1' },
    { id: 'LAP', type: 'ap', x: 0, z: 3, sub: 'LAP-PT' }, { id: 'Laptop', type: 'laptop', x: -4, z: 5.5, sub: 'SSID LAB-WIFI' }, { id: 'Phone', type: 'laptop', x: 4, z: 5.5, sub: 'SSID LAB-WIFI' }
  ], links: [['WLC', 'S1'], ['R1', 'S1'], ['S1', 'LAP', 'Fa0/3 (PoE)'], ['LAP', 'Laptop', '~ ওয়্যারলেস', 2], ['LAP', 'Phone', '~ ওয়্যারলেস', 2]] },
  ip: [['R1', 'G0/0/0', '192.168.1.1/24', 'DHCP পুল, option 43 লাগবে না যদি একই সাবনেট'], ['WLC', 'Management', '192.168.1.254/24', '']],
  steps: [
    { h: 'R1-এ DHCP', dev: 'R1', c: 'configure terminal\nip dhcp excluded-address 192.168.1.1 192.168.1.20\nip dhcp excluded-address 192.168.1.254\nip dhcp pool WIFI\n network 192.168.1.0 255.255.255.0\n default-router 192.168.1.1\n end' },
    { h: 'WLC প্রথম সেটআপ', d: 'WLC → Config ট্যাবে Management IP 192.168.1.254/24, GW .1 দিন। একটা PC থেকে ব্রাউজারে https://192.168.1.254 খুলে অ্যাডমিন ইউজার বানান।' },
    { h: 'WLAN তৈরি', d: 'WLANs → Create New → Profile/SSID: LAB-WIFI → Security → Layer 2: WPA2 + AES, Auth Key Mgmt: PSK, Passphrase: Wifi@12345 → Status Enabled → Apply।' },
    { h: 'AP join', d: 'LAP-কে PoE সুইচ পোর্টে লাগান (বা Physical ট্যাবে পাওয়ার অ্যাডাপ্টার)। AP DHCP থেকে IP নিয়ে একই সাবনেটে WLC খুঁজে নেবে; WLC → Wireless-এ AP দেখা যাবে।' },
    { h: 'ক্লায়েন্ট', d: 'Laptop → Physical ট্যাবে বন্ধ করে ইথারনেট কার্ড সরিয়ে WPC300N লাগান → চালু → Desktop → PC Wireless → Connect → LAB-WIFI → পাসফ্রেজ দিন।' }
  ],
  verify: 'show ip dhcp binding',
  check: ['ল্যাপটপ 192.168.1.x পাবে', 'WLC মনিটরে AP ও ক্লায়েন্ট দেখা যাবে'],
  tip: 'CCNA v2.0-তে WLC GUI কনফিগ আলাদা টপিক নয়, কিন্তু ২.২-এ AP পোর্ট আর ১.৫-এ চ্যানেল (2.4 GHz-এ ১, ৬, ১১ নন-ওভারল্যাপিং), WPA2 বনাম WPA3 আছে। বাড়ির মতো সহজ সেটআপ চাইলে Home Router দিয়েও করা যায়।'
},
{
  id: 'l26', n: '26', title: 'ক্যাপস্টোন: পুরো ক্যাম্পাস নেটওয়ার্ক', cert: 'ccna', topic: 'সব ডোমেইন', lvl: 'কঠিন', pt: true,
  goal: 'আগের সব ল্যাব একসাথে: দুই অ্যাক্সেস সুইচ, L3 কোর, এজ রাউটার, ইন্টারনেট, সার্ভার ফার্ম। নিজে প্ল্যান করে নিজে বানাবেন — এটাই আসল পরীক্ষা।',
  topo: { nodes: [
    { id: 'ISP', type: 'cloud', x: 0, z: -8, sub: 'ইন্টারনেট' }, { id: 'EDGE', type: 'router', x: 0, z: -5, sub: 'NAT · OSPF' }, { id: 'FW', type: 'firewall', x: 5, z: -5, sub: 'ঐচ্ছিক ASA' },
    { id: 'CORE1', type: 'l3', x: -3, z: -1.5, sub: 'HSRP Active' }, { id: 'CORE2', type: 'l3', x: 3, z: -1.5, sub: 'HSRP Standby' },
    { id: 'ACC1', type: 'switch', x: -5, z: 2.5, sub: 'VLAN 10/20' }, { id: 'ACC2', type: 'switch', x: 1, z: 2.5, sub: 'VLAN 10/20' }, { id: 'SRVSW', type: 'switch', x: 6, z: 2.5, sub: 'VLAN 50' },
    { id: 'Sales', type: 'pc', x: -6.5, z: 6, sub: 'V10' }, { id: 'HR', type: 'pc', x: -3.5, z: 6, sub: 'V20' }, { id: 'WiFi', type: 'ap', x: 1, z: 6, sub: 'V30' },
    { id: 'DNS-Web', type: 'server', x: 5, z: 6, sub: '.50.10' }, { id: 'Syslog', type: 'server', x: 7.5, z: 6, sub: '.50.20' }
  ], links: [['ISP', 'EDGE'], ['EDGE', 'CORE1'], ['EDGE', 'CORE2'], ['CORE1', 'CORE2', 'Po1 LACP'], ['CORE1', 'ACC1'], ['CORE2', 'ACC1'], ['CORE1', 'ACC2'], ['CORE2', 'ACC2'], ['CORE2', 'SRVSW'], ['ACC1', 'Sales'], ['ACC1', 'HR'], ['ACC2', 'WiFi'], ['SRVSW', 'DNS-Web'], ['SRVSW', 'Syslog'], ['EDGE', 'FW', 'ঐচ্ছিক', 2]] },
  ip: [['VLAN 10 SALES', 'SVI', '10.10.10.0/24', 'VIP .1, CORE1 .2, CORE2 .3'], ['VLAN 20 HR', 'SVI', '10.10.20.0/24', 'একই প্যাটার্ন'], ['VLAN 30 WIFI', 'SVI', '10.10.30.0/24', ''], ['VLAN 50 SERVERS', 'SVI', '10.10.50.0/24', ''], ['VLAN 99 MGMT', 'SVI', '10.10.99.0/24', 'সুইচের SSH'], ['EDGE–CORE', 'routed', '10.0.0.0/30, 10.0.0.4/30', 'OSPF area 0'], ['EDGE–ISP', 'outside', '203.0.113.2/29', 'PAT']],
  steps: [
    { h: 'চেকলিস্ট — নেটওয়ার্ক অ্যাক্সেস', d: 'VLAN 10/20/30/50/99 সব সুইচে (ল্যাব ০৫), অ্যাক্সেস-কোর trunk native 99 (০৬), CORE1–CORE2 LACP (০৯), Rapid PVST+ — CORE1 রুট VLAN 10/30, CORE2 রুট 20/50 (১০), এজ পোর্টে PortFast + BPDU guard।' },
    { h: 'চেকলিস্ট — রাউটিং', d: 'দুই কোরে ip routing + SVI + HSRP (০৮, ১৭), কোর ↔ EDGE routed পোর্ট + OSPF area 0, EDGE থেকে default-information originate (১৪)।' },
    { h: 'চেকলিস্ট — সার্ভিস', d: 'EDGE-এ DHCP পুল + কোর SVI-তে ip helper-address (১৮), PAT (১৯), সব ডিভাইসে NTP + syslog → 10.10.50.20 (২৩)।' },
    { h: 'চেকলিস্ট — সিকিউরিটি', d: 'সব ডিভাইসে SSH-only + local/AAA (০২, ২২), HR VLAN শুধু সার্ভার VLAN-এ যেতে পারবে — extended ACL (২০), অ্যাক্সেস পোর্টে port security + DHCP snooping (২১)।' },
    { h: 'ব্যর্থতা পরীক্ষা', d: 'CORE1 বন্ধ করুন: HSRP CORE2-তে যাবে, STP নতুন পথ নেবে, ইন্টারনেট চলতে থাকবে। একটা ট্রাঙ্ক কাটুন, একটা পোর্ট-চ্যানেলের সদস্য কাটুন — কোথাও যেন সংযোগ না হারায়।' }
  ],
  verify: 'show ip ospf neighbor\nshow standby brief\nshow spanning-tree root\nshow etherchannel summary\nshow ip nat translations\nshow ip dhcp binding',
  check: ['যেকোনো PC থেকে 203.0.113.1 ও সার্ভার পৌঁছানো যায়', 'একটা কোর বন্ধ হলেও সব চলে', 'HR থেকে Sales VLAN-এ ping ব্লক'],
  tip: 'আগে কাগজে IP প্ল্যান আর ডায়াগ্রাম, তারপর লেয়ার ধরে নিচ থেকে ওপরে: ফিজিক্যাল → VLAN/ট্রাঙ্ক → STP → SVI/HSRP → OSPF → সার্ভিস → সিকিউরিটি। প্রতিটা লেয়ারের পর যাচাই।'
},
{
  id: 'l27', n: '27', title: 'Ansible দিয়ে সুইচ কনফিগ (PT-র বাইরে)', cert: 'ccna', topic: '5.5', lvl: 'কঠিন', pt: false,
  goal: 'CCNA v2.0-তে Ansible শুধু জানা নয়, ব্যবহার করতে হবে। একটা Linux মেশিন (বা WSL) থেকে CML-এর IOL/IOSv সুইচে VLAN আর ইন্টারফেস কনফিগ পাঠাবেন।',
  topo: { nodes: [
    { id: 'Ansible', type: 'laptop', x: 0, z: -3.5, sub: 'Ubuntu/WSL' }, { id: 'MGMT', type: 'switch', x: 0, z: 0, sub: '192.168.100.0/24' },
    { id: 'sw1', type: 'switch', x: -4, z: 4, sub: '.11' }, { id: 'sw2', type: 'switch', x: 4, z: 4, sub: '.12' }
  ], links: [['Ansible', 'MGMT', 'SSH'], ['MGMT', 'sw1'], ['MGMT', 'sw2']] },
  ip: [['sw1', 'VLAN 1 / Mgmt', '192.168.100.11', 'SSH চালু (ল্যাব ০২)'], ['sw2', 'VLAN 1 / Mgmt', '192.168.100.12', '']],
  steps: [
    { h: 'ইনস্টল', dev: 'Linux টার্মিনাল', c: 'python3 -m venv ~/ans && source ~/ans/bin/activate\npip install ansible paramiko\nansible-galaxy collection install cisco.ios' },
    { h: 'ইনভেন্টরি — inventory.ini', dev: 'ফাইল', c: '[switches]\nsw1 ansible_host=192.168.100.11\nsw2 ansible_host=192.168.100.12\n\n[switches:vars]\nansible_connection=ansible.netcommon.network_cli\nansible_network_os=cisco.ios.ios\nansible_user=admin\nansible_password=Admin@123\nansible_become=yes\nansible_become_method=enable\nansible_become_password=Cisco@123' },
    { h: 'প্লেবুক — vlans.yml', dev: 'ফাইল', c: '- name: Standard VLANs and access ports\n  hosts: switches\n  gather_facts: no\n  tasks:\n    - name: Create VLANs\n      cisco.ios.ios_vlans:\n        config:\n          - vlan_id: 10\n            name: SALES\n          - vlan_id: 20\n            name: HR\n        state: merged\n\n    - name: Put Gi0/1 in VLAN 10\n      cisco.ios.ios_l2_interfaces:\n        config:\n          - name: GigabitEthernet0/1\n            mode: access\n            access:\n              vlan: 10\n        state: merged\n\n    - name: Save config\n      cisco.ios.ios_config:\n        save_when: modified\n\n    - name: Show VLANs\n      cisco.ios.ios_command:\n        commands: show vlan brief\n      register: out\n\n    - debug: var=out.stdout_lines' },
    { h: 'চালান', dev: 'Linux টার্মিনাল', c: 'ansible-playbook -i inventory.ini vlans.yml --check --diff\nansible-playbook -i inventory.ini vlans.yml' }
  ],
  verify: 'ansible-playbook -i inventory.ini vlans.yml',
  check: ['প্রথমবার changed=…, দ্বিতীয়বার changed=0 (idempotent)', 'debug আউটপুটে VLAN 10, 20'],
  tip: 'Ansible agentless — ডিভাইসে কিছু ইনস্টল লাগে না, SSH দিয়েই কাজ। পাসওয়ার্ড প্লেইন টেক্সটে না রেখে ansible-vault ব্যবহার করুন। ফ্রি ল্যাব: Cisco Modeling Labs Free বা Cisco DevNet Sandbox।'
},

/* ---------------- Beyond CCNA ---------------- */
{
  id: 'p01', n: 'P1', title: 'মাল্টি-এরিয়া OSPF ও সামারাইজেশন', cert: 'ccnp-ent', topic: 'ENCOR 3.2b · ENARSI', lvl: 'মাঝারি', pt: true,
  goal: 'ABR দিয়ে এরিয়া ০ ও ১ জোড়া লাগিয়ে রুট সামারাইজ করবেন।',
  topo: { nodes: [
    { id: 'R1', type: 'router', x: -5, z: 0, sub: 'Area 1 · 172.16.0-3' }, { id: 'ABR', type: 'router', x: 0, z: 0, sub: 'ABR' }, { id: 'R3', type: 'router', x: 5, z: 0, sub: 'Area 0' }
  ], links: [['R1', 'ABR', 'Area 1'], ['ABR', 'R3', 'Area 0']] },
  ip: [['R1', 'Loopback 0-3', '172.16.0.1 – 172.16.3.1 /24', 'ip ospf network point-to-point']],
  steps: [
    { h: 'ABR-এ এরিয়া ও সামারি', dev: 'ABR', c: 'router ospf 1\n router-id 2.2.2.2\n network 10.0.12.0 0.0.0.3 area 1\n network 10.0.23.0 0.0.0.3 area 0\n area 1 range 172.16.0.0 255.255.252.0' }
  ],
  verify: 'show ip route ospf\nshow ip ospf database',
  check: ['R3-এ চারটার বদলে একটা O IA 172.16.0.0/22'],
  tip: 'LSA টাইপ চিনুন: 1 Router, 2 Network, 3 Summary (ABR), 5 External (ASBR)।'
},
{
  id: 'p02', n: 'P2', title: 'eBGP পিয়ারিং', cert: 'ccnp-ent', topic: 'ENCOR 3.2c', lvl: 'মাঝারি', pt: true,
  goal: 'দুই আলাদা AS-এর রাউটারের মাঝে সরাসরি eBGP, নিজের প্রিফিক্স বিজ্ঞাপন।',
  topo: { nodes: [{ id: 'AS65001', type: 'router', x: -4, z: 0, sub: '10.0.0.1' }, { id: 'AS65002', type: 'router', x: 4, z: 0, sub: '10.0.0.2' }], links: [['AS65001', 'AS65002', 'eBGP']] },
  ip: [['AS65001', 'LAN', '192.168.1.0/24', ''], ['AS65002', 'LAN', '192.168.2.0/24', '']],
  steps: [{ h: 'R1', dev: 'AS65001', c: 'router bgp 65001\n bgp router-id 1.1.1.1\n neighbor 10.0.0.2 remote-as 65002\n network 192.168.1.0 mask 255.255.255.0' }],
  verify: 'show ip bgp summary\nshow ip bgp',
  check: ['State/PfxRcd কলামে সংখ্যা (Established)', 'রাউটিং টেবিলে B রুট, AD 20'],
  tip: 'network কমান্ডের প্রিফিক্স রাউটিং টেবিলে হুবহু থাকতে হবে, নাহলে বিজ্ঞাপন হয় না।'
},
{
  id: 'p03', n: 'P3', title: 'GRE টানেল ও GRE over IPsec', cert: 'ccnp-ent', topic: 'ENCOR 2.2b', lvl: 'মাঝারি', pt: true,
  goal: 'দুই সাইটের মাঝে GRE টানেল বানিয়ে তার ওপর OSPF চালাবেন; তারপর IPsec প্রোফাইল দিয়ে এনক্রিপ্ট।',
  topo: { nodes: [{ id: 'HQ', type: 'router', x: -5, z: 0, sub: 'Tu0 172.16.0.1' }, { id: 'NET', type: 'cloud', x: 0, z: -2, sub: '' }, { id: 'BR', type: 'router', x: 5, z: 0, sub: 'Tu0 172.16.0.2' }], links: [['HQ', 'NET'], ['NET', 'BR'], ['HQ', 'BR', 'GRE টানেল', 2]] },
  ip: [],
  steps: [
    { h: 'টানেল', dev: 'HQ', c: 'interface tunnel 0\n ip address 172.16.0.1 255.255.255.252\n tunnel source g0/0/1\n tunnel destination 10.0.23.2\n ip ospf 1 area 0' },
    { h: 'IPsec প্রোফাইল (CML)', dev: 'HQ', c: 'crypto ipsec profile GRE-PROT\n set transform-set TS\ninterface tunnel 0\n tunnel protection ipsec profile GRE-PROT' }
  ],
  verify: 'show interfaces tunnel 0\nshow ip ospf neighbor',
  check: ['Tunnel0 up/up', 'টানেল দিয়ে OSPF নেইবর FULL'],
  tip: 'টানেলের ভেতরের নেটওয়ার্ক যেন টানেল ডেস্টিনেশনের রুট না দেয় — দিলে recursive routing হয়ে টানেল ফ্ল্যাপ করে।'
},
{
  id: 'p04', n: 'P4', title: 'VRF-Lite ও Policy-Based Routing', cert: 'ccnp-ent', topic: 'ENCOR 2.2a, 3.2d', lvl: 'কঠিন', pt: false,
  goal: 'একটা রাউটারে দুই কাস্টমারের আলাদা রাউটিং টেবিল (VRF), আর নির্দিষ্ট ট্রাফিককে ভিন্ন পথে পাঠানো (PBR)।',
  topo: { nodes: [{ id: 'PE', type: 'router', x: 0, z: 0, sub: 'VRF RED/BLUE' }, { id: 'RED', type: 'pc', x: -4, z: 3.5, sub: '10.1.1.0/24' }, { id: 'BLUE', type: 'pc', x: 4, z: 3.5, sub: '10.1.1.0/24 (একই!)' }], links: [['PE', 'RED'], ['PE', 'BLUE']] },
  ip: [],
  steps: [
    { h: 'VRF', dev: 'PE (IOS XE)', c: 'vrf definition RED\n address-family ipv4\nvrf definition BLUE\n address-family ipv4\ninterface g2\n vrf forwarding RED\n ip address 10.1.1.1 255.255.255.0\ninterface g3\n vrf forwarding BLUE\n ip address 10.1.1.1 255.255.255.0' },
    { h: 'PBR', dev: 'R1', c: 'ip access-list extended WEB\n permit tcp 192.168.1.0 0.0.0.255 any eq 443\nroute-map PBR permit 10\n match ip address WEB\n set ip next-hop 10.0.13.2\ninterface g0/0/0\n ip policy route-map PBR' }
  ],
  verify: 'show vrf\nshow ip route vrf RED\nshow route-map\nping vrf RED 10.1.1.10',
  check: ['একই সাবনেট দুই VRF-এ বিরোধ ছাড়া'],
  tip: 'vrf forwarding দিলে ইন্টারফেসের IP মুছে যায় — আবার দিতে হয়।'
},
{
  id: 'p05', n: 'P5', title: 'IP SLA + Track দিয়ে স্মার্ট ফেইলওভার', cert: 'ccnp-ent', topic: 'ENCOR 4.4', lvl: 'কঠিন', pt: false,
  goal: 'ISP-র লিংক up থাকলেও ইন্টারনেট না পেলে ব্যাকআপ রুটে যাবেন।',
  topo: { nodes: [{ id: 'R1', type: 'router', x: 0, z: 0, sub: '' }, { id: 'ISP1', type: 'cloud', x: -4, z: -3.5, sub: 'প্রাইমারি' }, { id: 'ISP2', type: 'cloud', x: 4, z: -3.5, sub: 'ব্যাকআপ' }], links: [['R1', 'ISP1'], ['R1', 'ISP2']] },
  ip: [],
  steps: [{ h: 'SLA ও ট্র্যাক', dev: 'R1', c: 'ip sla 1\n icmp-echo 8.8.8.8 source-interface g0/0/1\n frequency 10\nip sla schedule 1 life forever start-time now\ntrack 1 ip sla 1 reachability\nip route 0.0.0.0 0.0.0.0 203.0.113.1 track 1\nip route 0.0.0.0 0.0.0.0 198.51.100.1 10' }],
  verify: 'show ip sla statistics\nshow track 1',
  check: ['8.8.8.8 না পেলে track Down, ডিফল্ট রুট ব্যাকআপে'],
  tip: 'একই ধারণা HSRP-তেও: standby 1 track 1 decrement 20।'
},
{
  id: 'p06', n: 'P6', title: 'SPAN, Flexible NetFlow ও EEM', cert: 'ccnp-ent', topic: 'ENCOR 4.2, 4.3, 6.6', lvl: 'কঠিন', pt: false,
  goal: 'ট্রাফিক কপি করে Wireshark-এ দেখা, কে কত ট্রাফিক পাঠাচ্ছে মাপা, আর ইভেন্টে স্বয়ংক্রিয় কাজ।',
  topo: { nodes: [{ id: 'SW', type: 'l3', x: 0, z: 0, sub: 'Cat9k' }, { id: 'Sniffer', type: 'laptop', x: 4, z: 3, sub: 'Wireshark' }, { id: 'Collector', type: 'server', x: -4, z: 3, sub: 'NetFlow' }], links: [['SW', 'Sniffer', 'G1/0/10 SPAN'], ['SW', 'Collector']] },
  ip: [],
  steps: [
    { h: 'SPAN', dev: 'SW', c: 'monitor session 1 source interface g1/0/1 both\nmonitor session 1 destination interface g1/0/10' },
    { h: 'Flexible NetFlow', dev: 'R1', c: 'flow record REC\n match ipv4 source address\n match ipv4 destination address\n collect counter bytes\nflow exporter EXP\n destination 192.168.1.200\n transport udp 2055\nflow monitor MON\n record REC\n exporter EXP\ninterface g0/0/0\n ip flow monitor MON input' },
    { h: 'EEM applet', dev: 'R1', c: 'event manager applet LO0-UP\n event syslog pattern "Interface Loopback0, changed state to administratively down"\n action 1.0 cli command "enable"\n action 2.0 cli command "configure terminal"\n action 3.0 cli command "interface loopback0"\n action 4.0 cli command "no shutdown"\n action 5.0 syslog msg "EEM restored Loopback0"' }
  ],
  verify: 'show monitor session 1\nshow flow monitor MON cache\nshow event manager policy registered',
  check: ['Loopback0 shutdown করলে নিজে থেকেই আবার up'],
  tip: 'RSPAN-এ রিমোট VLAN, ERSPAN-এ GRE দিয়ে L3 পার করে কপি যায়।'
},
{
  id: 'p07', n: 'P7', title: 'NETCONF/RESTCONF ও Python', cert: 'ccnp-ent', topic: 'ENCOR 4.6, 6.1-6.5 · CCNA Automation', lvl: 'কঠিন', pt: false,
  goal: 'IOS XE রাউটারকে API দিয়ে পড়বেন ও কনফিগ করবেন — CLI ছাড়াই।',
  topo: { nodes: [{ id: 'Python', type: 'laptop', x: -4, z: 0, sub: 'requests / ncclient' }, { id: 'C8000v', type: 'router', x: 4, z: 0, sub: 'IOS XE' }], links: [['Python', 'C8000v', 'HTTPS 443 / SSH 830']] },
  ip: [],
  steps: [
    { h: 'রাউটারে চালু', dev: 'C8000v', c: 'netconf-yang\nrestconf\nip http secure-server\nip http authentication local\nusername admin privilege 15 secret Admin@123' },
    { h: 'curl দিয়ে পড়া', dev: 'টার্মিনাল', c: 'curl -k -u admin:Admin@123 \\\n  -H "Accept: application/yang-data+json" \\\n  https://10.10.20.48/restconf/data/ietf-interfaces:interfaces' },
    { h: 'Python দিয়ে Loopback তৈরি', dev: 'loopback.py', c: 'import requests, json\nrequests.packages.urllib3.disable_warnings()\n\nurl = "https://10.10.20.48/restconf/data/ietf-interfaces:interfaces"\nhdr = {"Content-Type": "application/yang-data+json",\n       "Accept": "application/yang-data+json"}\nbody = {"ietf-interfaces:interface": {\n    "name": "Loopback100",\n    "type": "iana-if-type:softwareLoopback",\n    "enabled": True,\n    "ietf-ip:ipv4": {"address": [{"ip": "100.100.100.1",\n                                  "netmask": "255.255.255.255"}]}}}\n\nr = requests.post(url, auth=("admin", "Admin@123"), headers=hdr,\n                  data=json.dumps(body), verify=False)\nprint(r.status_code)   # 201 = Created' }
  ],
  verify: 'show netconf-yang status\nshow ip interface brief',
  check: ['201 Created; আবার চালালে 409 Conflict'],
  tip: 'ফ্রি IOS XE: Cisco DevNet Always-On Sandbox (ঠিকানা ও পাসওয়ার্ড sandbox পেজে বদলায়)। 2xx সফল, 4xx ক্লায়েন্টের ভুল, 5xx সার্ভারের ভুল।'
},
{
  id: 'p08', n: 'P8', title: 'ASA ফায়ারওয়াল বেসিক (Packet Tracer)', cert: 'ccnp-sec', topic: 'SCOR 2.1, 2.8', lvl: 'মাঝারি', pt: true,
  goal: 'ASA 5506-X-এ inside/outside জোন, সিকিউরিটি লেভেল, অবজেক্ট NAT আর ICMP ইন্সপেকশন।',
  topo: { nodes: [{ id: 'ASA', type: 'firewall', x: 0, z: 0, sub: '5506-X' }, { id: 'ISP', type: 'cloud', x: 0, z: -4, sub: 'outside' }, { id: 'LAN', type: 'pc', x: 0, z: 4, sub: 'inside 192.168.1.0' }], links: [['ASA', 'ISP', 'G1/1 sec 0'], ['ASA', 'LAN', 'G1/2 sec 100']] },
  ip: [],
  steps: [{ h: 'কনফিগ', dev: 'ASA', c: 'interface g1/1\n nameif outside\n security-level 0\n ip address 203.0.113.2 255.255.255.248\n no shutdown\ninterface g1/2\n nameif inside\n security-level 100\n ip address 192.168.1.1 255.255.255.0\n no shutdown\nroute outside 0.0.0.0 0.0.0.0 203.0.113.1\nobject network LAN\n subnet 192.168.1.0 255.255.255.0\n nat (inside,outside) dynamic interface\nclass-map inspection_default\n match default-inspection-traffic\npolicy-map global_policy\n class inspection_default\n  inspect icmp\nservice-policy global_policy global' }],
  verify: 'show nameif\nshow xlate\nshow conn',
  check: ['inside থেকে বাইরে ping সফল, বাইরে থেকে ভেতরে ব্লক'],
  tip: 'বেশি সিকিউরিটি লেভেল থেকে কমে ডিফল্টে অনুমতি, উল্টো দিকে ACL লাগে। নতুন সিস্টেমে ASA-র জায়গায় FTD (FMC/CDO দিয়ে ম্যানেজ)।'
},
{
  id: 'p09', n: 'P9', title: 'SOC ল্যাব: Wireshark, Zeek ও Security Onion', cert: 'ccna-cyber', topic: 'CCNACBR 2.0, 4.0', lvl: 'মাঝারি', pt: false,
  goal: 'PCAP খুলে আক্রমণ খুঁজবেন, ফাইল বের করবেন, অ্যালার্টকে true/false positive হিসেবে চিহ্নিত করবেন।',
  topo: { nodes: [{ id: 'SecOnion', type: 'server', x: 0, z: -2, sub: 'Security Onion VM' }, { id: 'Analyst', type: 'laptop', x: -4, z: 3, sub: 'Wireshark' }, { id: 'Victim', type: 'pc', x: 4, z: 3, sub: 'Windows VM' }], links: [['SecOnion', 'Analyst'], ['SecOnion', 'Victim', 'TAP']] },
  ip: [],
  steps: [
    { h: 'Wireshark ফিল্টার', dev: 'Wireshark', c: 'ip.addr == 10.0.0.5\ntcp.flags.syn == 1 && tcp.flags.ack == 0\nhttp.request.method == "POST"\ndns.qry.name contains "xyz"\nframe contains "password"' },
    { h: 'ফাইল এক্সট্র্যাক্ট', d: 'File → Export Objects → HTTP → সন্দেহজনক ফাইল সেভ → sha256sum দিয়ে হ্যাশ বের করে থ্রেট-ইন্টেল সাইটে যাচাই।' },
    { h: 'Linux লগ', dev: 'bash', c: 'grep "Failed password" /var/log/auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -rn | head' }
  ],
  verify: '',
  check: ['SYN স্ক্যান, ব্রুট-ফোর্স, DNS টানেলিং আলাদা করে চিনতে পারা'],
  tip: 'বাস্তব PCAP-এর ফ্রি উৎস: malware-traffic-analysis.net-এর অনুশীলনী (শুধু আলাদা VM-এ খুলুন)।'
}
];
