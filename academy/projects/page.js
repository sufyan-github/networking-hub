{
const { esc, code } = UI;
const PJ = [
{ id: 'soho', name: 'প্রজেক্ট ১: বাসা / SOHO নেটওয়ার্ক', level: 'শুরু', time: '১ সপ্তাহ', tools: 'Packet Tracer → বাস্তব হোম রাউটার', admin: 'Laptop',
  topo: { nodes: [{ id: 'ISP', type: 'cloud', x: -8, z: 0, sub: 'ISP (PPPoE/DHCP)' }, { id: 'Router', type: 'router', x: -3.5, z: 0, sub: 'NAT · DHCP · FW' }, { id: 'Switch', type: 'switch', x: 1, z: 0, sub: '' }, { id: 'AP', type: 'ap', x: 1, z: -4, sub: 'WPA3: Home / Guest' }, { id: 'Laptop', type: 'laptop', x: 5.5, z: -4.5, sub: 'Home' }, { id: 'Phone', type: 'phone', x: 5, z: -1.5, sub: 'Guest' }, { id: 'PC', type: 'pc', x: 5.5, z: 2.5, sub: '192.168.1.20' }, { id: 'NAS', type: 'server', x: 1.5, z: 4, sub: 'NAS 192.168.1.10' }], links: [['ISP', 'Router'], ['Router', 'Switch'], ['Switch', 'AP'], ['AP', 'Laptop', '', 2], ['AP', 'Phone', '', 2], ['Switch', 'PC'], ['Switch', 'NAS']] },
  req: ['ইন্টারনেট শেয়ার (NAT/PAT)', 'বাসার ডিভাইস 192.168.1.0/24, গেস্ট আলাদা 192.168.50.0/24 — গেস্ট বাসার NAS দেখতে পাবে না', 'NAS ও প্রিন্টারের স্থির IP (DHCP রিজার্ভেশন)', 'WPA3 (বা WPA2-AES), WPS বন্ধ, অ্যাডমিন পাসওয়ার্ড বদল', 'রাউটারের ফার্মওয়্যার আপডেট, রিমোট ম্যানেজমেন্ট বন্ধ'],
  ip: [['LAN', '192.168.1.0/24', 'GW .1 · DHCP .100–.200 · NAS .10 · PC .20'], ['Guest', '192.168.50.0/24', 'আলাদা SSID ও VLAN, শুধু ইন্টারনেট'], ['WAN', 'ISP দেয়', 'PPPoE হলে ইউজার/পাস ISP থেকে']],
  build: ['PT: Home Router (WRT300N) বা ISR + সুইচ + WLC-ছাড়া AP', 'WAN-এ DHCP/PPPoE, LAN-এ DHCP পুল', 'দুইটা SSID: Home (WPA2/3-PSK), Guest (আলাদা পাসওয়ার্ড, client isolation)', 'NAS-এর MAC দিয়ে DHCP রিজার্ভেশন', 'বাস্তবে: রাউটারের ওয়েব প্যানেলে একই কাজ — PT-তে বোঝা হলে মেনু দেখে বুঝবেন কী করছেন'],
  tests: [['ইন্টারনেট', 'ping 8.8.8.8, nslookup google.com', 'উত্তর আসে'], ['গেস্ট আইসোলেশন', 'গেস্ট ফোন থেকে ping 192.168.1.10', 'ব্যর্থ হওয়া উচিত'], ['স্থির IP', 'NAS রিস্টার্টের পর ipconfig', 'সবসময় .10'], ['Wi-Fi গতি', 'iperf3 বা speedtest, ঘরের বিভিন্ন কোণে', 'কোথায় দুর্বল জানা']],
  flows: [['PC', 'ISP', 'ইন্টারনেট ✓'], ['Laptop', 'NAS', 'Home → NAS ✓']], fail: ['গেস্ট NAS-এ যেতে চায়', 'Phone', 'NAS', 'Router'],
  pitfalls: ['ISP মডেম নিজেই রাউটার — দুইবার NAT (double NAT) হলে গেম/VPN সমস্যা; মডেম bridge মোডে দিন', 'ডিফল্ট অ্যাডমিন পাসওয়ার্ড রেখে দেওয়া', '2.4 GHz-এ চ্যানেল ১/৬/১১-এর বাইরে বসানো', 'UPnP চালু রেখে দেওয়া — অচেনা পোর্ট খুলে যায়'],
  deliver: ['এক পাতার ডায়াগ্রাম', 'Wi-Fi ও অ্যাডমিন পাসওয়ার্ড নিরাপদ জায়গায়', 'রাউটারের কনফিগ ব্যাকআপ ফাইল'] },

{ id: 'office', name: 'প্রজেক্ট ২: ছোট অফিস (২০–৬০ জন)', level: 'CCNA', time: '২–৩ সপ্তাহ', tools: 'Packet Tracer (পুরোটা)', admin: 'Admin',
  topo: { nodes: [{ id: 'ISP', type: 'cloud', x: -9, z: 0, sub: '' }, { id: 'R1', type: 'router', x: -5, z: 0, sub: 'NAT · DHCP · ACL' }, { id: 'Core', type: 'l3', x: -1, z: 0, sub: 'SVI · ip routing' }, { id: 'SW-A', type: 'switch', x: 3, z: -3, sub: 'Staff/Voice' }, { id: 'SW-B', type: 'switch', x: 3, z: 3, sub: 'Staff/Guest' }, { id: 'WLC', type: 'wlc', x: -1, z: 4, sub: 'WLC' }, { id: 'Staff', type: 'pc', x: 7, z: -4.5, sub: 'VLAN 10' }, { id: 'Phone', type: 'phone', x: 7, z: -1.5, sub: 'VLAN 30 Voice' }, { id: 'AP', type: 'ap', x: 7, z: 2, sub: 'Staff+Guest SSID' }, { id: 'Admin', type: 'laptop', x: 7, z: 5, sub: 'VLAN 99' }, { id: 'Printer', type: 'server', x: -1, z: -4, sub: 'প্রিন্টার/ফাইল .10.10' }], links: [['ISP', 'R1'], ['R1', 'Core'], ['Core', 'SW-A'], ['Core', 'SW-B'], ['Core', 'WLC'], ['Core', 'Printer'], ['SW-A', 'Staff'], ['SW-A', 'Phone'], ['SW-B', 'AP'], ['SW-B', 'Admin']] },
  req: ['VLAN: 10 Staff, 20 Guest, 30 Voice, 99 Management', 'গেস্ট শুধু ইন্টারনেট — অফিসের কোনো সাবনেটে নয়', 'সব ডিভাইস SSH-only, লোকাল ব্যাকআপ ইউজার', 'DHCP রাউটারে, Voice VLAN-এ ফোন', 'syslog + NTP, কনফিগ ব্যাকআপ', 'অ্যাক্সেস পোর্টে port security, BPDU guard, DHCP snooping'],
  ip: [['VLAN 10 Staff', '10.10.10.0/24', 'GW .1 (Core SVI)'], ['VLAN 20 Guest', '10.10.20.0/24', 'ACL: শুধু ইন্টারনেট'], ['VLAN 30 Voice', '10.10.30.0/24', 'switchport voice vlan 30'], ['VLAN 99 Mgmt', '10.10.99.0/24', 'সুইচের SVI, শুধু এখান থেকে SSH'], ['Core–R1', '10.0.0.0/30', 'ডিফল্ট রুট R1-এর দিকে']],
  build: ['হাবের ল্যাব ০৫–০৯ (VLAN, ট্রাঙ্ক, SVI, EtherChannel)', 'ল্যাব ১৮–১৯ (DHCP রিলে, PAT)', 'গেস্ট ACL: deny 10.10.0.0/16, permit any (Core SVI 20-এ in)', 'ল্যাব ০২, ২১, ২৩ (SSH, L2 সিকিউরিটি, syslog/NTP)', 'ল্যাব ২৫ (WLC, দুই SSID)'],
  tests: [['Staff ইন্টারনেট', 'PC থেকে ping 8.8.8.8', '✓'], ['গেস্ট আইসোলেশন', 'Guest থেকে ping 10.10.10.10', '✕ হওয়া উচিত'], ['ম্যানেজমেন্ট', 'Staff থেকে ssh সুইচ', '✕ (শুধু VLAN 99 থেকে ✓)'], ['DHCP', 'প্রতিটা VLAN-এ ipconfig /renew', 'সঠিক সাবনেট'], ['L2 সুরক্ষা', 'অচেনা সুইচ লাগানো', 'পোর্ট err-disabled']],
  flows: [['Staff', 'ISP', 'Staff → ইন্টারনেট ✓'], ['Admin', 'SW-A', 'SSH (VLAN 99) ✓'], ['Staff', 'Printer', 'প্রিন্ট ✓']], fail: ['গেস্ট প্রিন্টারে ঢুকতে চায়', 'AP', 'Printer', 'Core'],
  pitfalls: ['ফোনের পোর্টে voice VLAN না দিয়ে ট্রাঙ্ক দেওয়া', 'WLC ও AP-র VLAN/DHCP option 43 ভুল — AP join হয় না', 'গেস্ট ACL ভুল দিকে বসানো', 'native VLAN 1 রেখে দেওয়া'],
  deliver: ['L2 ও L3 ডায়াগ্রাম', 'IP/VLAN টেবিল', 'সব ডিভাইসের running-config ব্যাকআপ', 'পাসওয়ার্ড ভল্টে', 'টেস্ট রিপোর্ট (ওপরের টেবিল পূরণ করে)'] },

{ id: 'branch', name: 'প্রজেক্ট ৩: HQ + দুই ব্রাঞ্চ (OSPF, VPN, রিডান্ডেন্সি)', level: 'CCNA → CCNP', time: '৩–৪ সপ্তাহ', tools: 'Packet Tracer + CML Free', admin: 'HQ-LAN',
  topo: { nodes: [{ id: 'HQ-R1', type: 'router', x: -4, z: -2, sub: 'ISP-A' }, { id: 'HQ-R2', type: 'router', x: -4, z: 2.5, sub: 'ISP-B (ব্যাকআপ)' }, { id: 'HQ-LAN', type: 'l3', x: -8.5, z: 0, sub: 'HSRP VIP' }, { id: 'Net', type: 'cloud', x: 1, z: 0, sub: 'ইন্টারনেট' }, { id: 'BR-A', type: 'router', x: 6, z: -3.5, sub: 'ব্রাঞ্চ A' }, { id: 'BR-B', type: 'router', x: 6, z: 3.5, sub: 'ব্রাঞ্চ B' }, { id: 'PC-A', type: 'pc', x: 10, z: -3.5, sub: '10.20.0.0/24' }, { id: 'PC-B', type: 'pc', x: 10, z: 3.5, sub: '10.30.0.0/24' }, { id: 'DC', type: 'server', x: -8.5, z: -4, sub: 'DNS/DHCP/ফাইল' }], links: [['HQ-LAN', 'HQ-R1'], ['HQ-LAN', 'HQ-R2'], ['HQ-LAN', 'DC'], ['HQ-R1', 'Net'], ['HQ-R2', 'Net'], ['Net', 'BR-A'], ['Net', 'BR-B'], ['BR-A', 'PC-A'], ['BR-B', 'PC-B'], ['HQ-R1', 'BR-A', 'GRE/IPsec', 2], ['HQ-R1', 'BR-B', 'GRE/IPsec', 2]] },
  req: ['ব্রাঞ্চ থেকে HQ-র সার্ভারে এনক্রিপ্টেড টানেলে (GRE over IPsec বা DMVPN)', 'টানেলের ওপর OSPF — নতুন ব্রাঞ্চ যোগে হাতে রুট লাগবে না', 'HQ-তে দুই ISP: প্রাইমারি ব্যর্থ হলে IP SLA দিয়ে ব্যাকআপে', 'HQ গেটওয়ে HSRP', 'কেন্দ্রীয় DHCP (রিলে) ও DNS', 'সামারাইজেশন: প্রতিটা সাইট একটা /16'],
  ip: [['HQ', '10.10.0.0/16', 'LAN 10.10.10.0/24, সার্ভার 10.10.50.0/24'], ['ব্রাঞ্চ A', '10.20.0.0/16', ''], ['ব্রাঞ্চ B', '10.30.0.0/16', ''], ['টানেল', '172.16.0.0/24', 'প্রতিটা টানেল /30 বা /31'], ['লুপব্যাক', '10.255.255.x/32', 'router-id ও ম্যানেজমেন্ট']],
  build: ['প্রথমে আন্ডারলে: প্রতিটা রাউটারের ইন্টারনেট সংযোগ ও ডিফল্ট রুট', 'GRE টানেল (হাবের ল্যাব P3), তারপর IPsec প্রোফাইল', 'টানেল ও LAN-এ OSPF area 0; LAN-মুখী passive', 'HSRP (ল্যাব ১৭) + IP SLA ট্র্যাক (ল্যাব P5)', 'ব্রাঞ্চে ip helper-address → HQ DHCP', 'CML-এ ৫টা নেটওয়ার্ক নোডের সীমা — একবারে HQ + এক ব্রাঞ্চ, তারপর অন্যটা'],
  tests: [['সাইট-টু-সাইট', 'PC-A থেকে ping DC', '✓, traceroute টানেল দিয়ে'], ['এনক্রিপশন', 'show crypto ipsec sa', 'encaps/decaps বাড়ছে'], ['ISP ফেইলওভার', 'HQ-R1-এর WAN বন্ধ', 'কয়েক সেকেন্ডে HQ-R2 দিয়ে'], ['গেটওয়ে ফেইলওভার', 'HSRP Active বন্ধ', '১–৩টা ping হারানো'], ['DHCP রিলে', 'ব্রাঞ্চ PC ipconfig /renew', '10.20.x পায়']],
  flows: [['PC-A', 'DC', 'টানেলে 🔒 ✓', ['PC-A', 'BR-A', 'HQ-R1', 'HQ-LAN', 'DC']], ['PC-B', 'DC', 'টানেলে 🔒 ✓', ['PC-B', 'BR-B', 'HQ-R1', 'HQ-LAN', 'DC']]], fail: ['HQ-R1 / ISP-A বন্ধ', 'PC-A', 'DC', 'HQ-R1', ['PC-A', 'BR-A', 'Net', 'HQ-R2', 'HQ-LAN', 'DC']],
  pitfalls: ['টানেলের ভেতর দিয়ে টানেলের গন্তব্যের রুট শেখা — recursive routing, টানেল ফ্ল্যাপ', 'MTU: GRE+IPsec-এ প্যাকেট বড় — ip mtu 1400, ip tcp adjust-mss 1360', 'দুই পাশে IPsec প্যারামিটার না মেলা', 'NAT ACL থেকে VPN ট্রাফিক বাদ না দেওয়া'],
  deliver: ['WAN ডায়াগ্রাম (আন্ডারলে + ওভারলে)', 'ফেইলওভার টেস্টের ফল ও সময়', 'নতুন ব্রাঞ্চ যোগের ধাপের নথি (runbook)'] },

{ id: 'dmz', name: 'প্রজেক্ট ৪: ফায়ারওয়াল, DMZ ও রিমোট VPN', level: 'Security', time: '২–৩ সপ্তাহ', tools: 'VirtualBox: pfSense/OPNsense + Ubuntu; বা PT-তে ASA 5506-X', admin: 'Admin',
  topo: { zones: [{ x: -2, z: -4.5, w: 6, d: 4, color: 0xb87a1d }, { x: 5, z: 2.5, w: 7, d: 5, color: 0x1d6f99 }], nodes: [{ id: 'Internet', type: 'cloud', x: -9, z: 0, sub: '' }, { id: 'Remote', type: 'laptop', x: -9, z: 4, sub: 'বাড়ি থেকে VPN' }, { id: 'FW', type: 'firewall', x: -4.5, z: 0, sub: 'pfSense / ASA' }, { id: 'Web', type: 'server', x: -3, z: -5.5, sub: 'nginx 443' }, { id: 'Mail', type: 'mail', x: 0, z: -5.5, sub: 'SMTP 25' }, { id: 'LANsw', type: 'switch', x: 2.5, z: 1.5, sub: '' }, { id: 'Admin', type: 'pc', x: 6, z: 4, sub: 'LAN' }, { id: 'DB', type: 'server', x: 6.5, z: 0, sub: 'ডেটাবেস' }], links: [['Internet', 'FW'], ['Remote', 'Internet'], ['FW', 'Web'], ['FW', 'Mail'], ['FW', 'LANsw'], ['LANsw', 'Admin'], ['LANsw', 'DB']] },
  req: ['তিন জোন: WAN, DMZ, LAN', 'বাইরে থেকে শুধু ওয়েব 443 ও মেইল 25 (Port Forward/স্ট্যাটিক NAT)', 'DMZ → LAN শুধু Web → DB 5432', 'কর্মীদের জন্য রিমোট-অ্যাক্সেস VPN (WireGuard/OpenVPN বা AnyConnect), MFA হলে ভালো', 'IPS (Suricata) WAN-এ, লগ syslog-এ', 'সব নিয়মে বর্ণনা (description) ও লগ'],
  ip: [['WAN', 'ISP/ল্যাবে NAT অ্যাডাপ্টার', 'VirtualBox Adapter 1'], ['DMZ', '10.20.0.0/24', 'Host-only/Internal নেটওয়ার্ক "dmz"'], ['LAN', '10.10.0.0/24', 'Internal নেটওয়ার্ক "lan"'], ['VPN ক্লায়েন্ট', '10.99.0.0/24', 'LAN-এর সাথে রুট']],
  build: ['VirtualBox-এ pfSense VM: ৩টা অ্যাডাপ্টার (NAT, intnet-dmz, intnet-lan), ১ GB RAM', 'DMZ-এ Ubuntu + nginx (প্রোটোকল মডিউলের ল্যাব), LAN-এ Ubuntu + PostgreSQL ও একটা ডেস্কটপ', 'Firewall → Rules: প্রতিটা ইন্টারফেসে মডিউল ৪-এর DMZ সারণি অনুযায়ী', 'NAT → Port Forward: WAN 443 → 10.20.0.10', 'VPN → WireGuard/OpenVPN, ক্লায়েন্ট এক্সপোর্ট', 'Packages → Suricata, প্রথমে IDS মোড'],
  tests: [['প্রকাশিত সেবা', 'বাইরে থেকে https://WAN-IP', 'ওয়েব পেজ ✓'], ['লুকানো সেবা', 'বাইরে থেকে nmap WAN-IP (নিজের ল্যাবে)', 'শুধু 443, 25 খোলা'], ['DMZ সীমা', 'Web VM থেকে ssh Admin', '✕'], ['VPN', 'রিমোট ল্যাপটপ থেকে VPN চালু, DB-তে ping', '✓'], ['IPS', 'ল্যাবে টেস্ট সিগনেচার ট্রিগার', 'অ্যালার্ট দেখা যায়']],
  flows: [['Internet', 'Web', 'HTTPS 443 ✓'], ['Web', 'DB', 'Web → DB 5432 ✓', ['Web', 'FW', 'LANsw', 'DB']], ['Remote', 'Admin', 'VPN 🔒 ✓']], fail: ['DMZ সার্ভার দখল হলো — LAN-এ যেতে চায়', 'Web', 'Admin', 'FW'],
  pitfalls: ['"any any allow" নিয়ম পরীক্ষার জন্য বসিয়ে আর না সরানো', 'নিয়মের ক্রম ভুল — প্রথম মিলে থামে', 'ফায়ারওয়ালের ওয়েব প্যানেল WAN থেকে খোলা', 'IPS সরাসরি ব্লক মোডে — আসল ট্রাফিক আটকে যায়'],
  deliver: ['নিয়মের তালিকা: কেন প্রতিটা আছে', 'VPN ইউজার গাইড', 'কনফিগ ব্যাকআপ (XML)'] },

{ id: 'servers', name: 'প্রজেক্ট ৫: নিজের সার্ভার রুম (DNS, DHCP, মেইল, ওয়েব)', level: 'সিস্টেম + নেটওয়ার্ক', time: '২ সপ্তাহ', tools: 'VirtualBox + Ubuntu Server + CML রাউটার', admin: 'Client',
  topo: { nodes: [{ id: 'R1', type: 'router', x: -4, z: 0, sub: 'CML IOL · helper' }, { id: 'Client', type: 'laptop', x: -8.5, z: 0, sub: 'Windows' }, { id: 'SW', type: 'switch', x: 0, z: 0, sub: '' }, { id: 'DNS', type: 'dns', x: 4, z: -4.5, sub: 'bind9 · .53' }, { id: 'DHCP', type: 'server', x: 5, z: -1.5, sub: 'Kea/dnsmasq · .67' }, { id: 'Mail', type: 'mail', x: 5, z: 1.5, sub: 'Postfix+Dovecot' }, { id: 'Web', type: 'server', x: 4, z: 4.5, sub: 'nginx + TLS' }], links: [['Client', 'R1'], ['R1', 'SW'], ['SW', 'DNS'], ['SW', 'DHCP'], ['SW', 'Mail'], ['SW', 'Web']] },
  req: ['অভ্যন্তরীণ ডোমেইন corp.lab: www, mail, ns1 রেকর্ড', 'অন্য সাবনেটের ক্লায়েন্ট DHCP পাবে (রাউটারে রিলে)', 'মেইল: SMTP 587 (STARTTLS) পাঠানো, IMAP 993 পড়া', 'ওয়েব HTTPS (নিজস্ব CA বা স্ব-স্বাক্ষরিত, শেখার জন্য)', 'সব সার্ভার একই NTP ও syslog-এ'],
  ip: [['সার্ভার সাবনেট', '10.10.50.0/24', 'DNS .53, DHCP .67, Mail .25, Web .80'], ['ক্লায়েন্ট সাবনেট', '10.10.10.0/24', 'R1-এ ip helper-address 10.10.50.67']],
  build: ['এক Ubuntu VM-এ সব, বা আলাদা ছোট VM (প্রতিটা ১ GB) — ১৬ GB-তে আরামে', 'প্রোটোকল মডিউলের DNS, DHCP, SMTP, IMAP, HTTPS অংশের কমান্ড অনুযায়ী', 'CML-এর External Connector দিয়ে VM ও IOL রাউটার এক নেটওয়ার্কে', 'Thunderbird দিয়ে মেইল অ্যাকাউন্ট (IMAP 993, SMTP 587)'],
  tests: [['DNS', 'nslookup www.corp.lab 10.10.50.53', 'সঠিক IP'], ['DHCP রিলে', 'ক্লায়েন্ট ipconfig /renew', '10.10.10.x, DNS = .53'], ['মেইল', 'Thunderbird থেকে নিজেকে মেইল', 'পাঠানো ও পাওয়া ✓; Wireshark-এ এনক্রিপ্টেড'], ['ওয়েব', 'https://www.corp.lab', 'পেজ, সার্টিফিকেট বিবরণ দেখা']],
  flows: [['Client', 'DHCP', 'DORA ✓'], ['Client', 'DNS', 'A? www.corp.lab ✓'], ['Client', 'Mail', 'IMAP 993 🔒 ✓'], ['Client', 'Web', 'HTTPS ✓']], fail: ['DNS সার্ভার বন্ধ', 'Client', 'Web', 'DNS', null, '✕ নাম মেলে না — IP দিয়ে চলে'],
  pitfalls: ['ফায়ারওয়াল (ufw) সার্ভিস পোর্ট বন্ধ রেখে দেওয়া', 'DHCP দুইটা সার্ভার একই সাবনেটে (VirtualBox-এর নিজের DHCP!) — Host-only-তে VirtualBox DHCP বন্ধ করুন', 'মেইলে রিভার্স DNS/হোস্টনেম না মেলা', 'সার্টিফিকেটের নাম আর URL আলাদা'],
  deliver: ['প্রতিটা সার্ভিসের কনফিগ ফাইল Git-এ', 'রিস্টোর প্রক্রিয়া পরীক্ষিত'] },

{ id: 'soc', name: 'প্রজেক্ট ৬: মনিটরিং ও মিনি SOC', level: 'Cybersecurity', time: '২–৩ সপ্তাহ', tools: 'Wazuh বা Security Onion, LibreNMS/Zabbix, CML 2.11-এর Kali', admin: 'SIEM',
  topo: { nodes: [{ id: 'R1', type: 'router', x: -6, z: -2.5, sub: 'syslog · NetFlow' }, { id: 'SW1', type: 'switch', x: -6, z: 2.5, sub: 'SPAN → সেন্সর' }, { id: 'Core', type: 'l3', x: -1.5, z: 0, sub: '' }, { id: 'SIEM', type: 'server', x: 4, z: -3, sub: 'Wazuh/Security Onion' }, { id: 'NMS', type: 'server', x: 4, z: 0.5, sub: 'LibreNMS (SNMPv3)' }, { id: 'Victim', type: 'pc', x: -10, z: 3, sub: 'Windows + এজেন্ট' }, { id: 'Kali', type: 'attacker', x: -10, z: -1, sub: 'ল্যাবের Kali' }], links: [['R1', 'Core'], ['SW1', 'Core'], ['Core', 'SIEM'], ['Core', 'NMS'], ['SW1', 'Victim'], ['SW1', 'Kali']] },
  req: ['সব নেটওয়ার্ক ডিভাইসের syslog ও SNMPv3 এক জায়গায়', 'ইন্টারফেস ডাউন, CPU বেশি, ব্যর্থ লগইনে অ্যালার্ট', 'সুইচের SPAN থেকে IDS সেন্সর', 'Windows/Linux-এ এজেন্ট (Wazuh)', 'মডিউল ৪-এর আক্রমণ ল্যাবে চালিয়ে প্রতিটার অ্যালার্ট দেখা'],
  ip: [['ম্যানেজমেন্ট', '10.10.99.0/24', 'SIEM .20, NMS .21'], ['ইউজার', '10.10.10.0/24', 'Victim, Kali (শুধু ল্যাবে)']],
  build: ['Security Onion বা Wazuh VM — Security Onion ভারী (১২ GB+), ১৬ GB মেশিনে Wazuh ভালো (৪ GB)', 'রাউটার/সুইচে logging host, snmp-server (v3), flow exporter', 'SW1-এ monitor session → সেন্সরের পোর্ট', 'LibreNMS-এ ডিভাইস যোগ (SNMPv3)', 'Kali থেকে শুধু ল্যাবের নিজের VM-এ স্ক্যান ও ব্রুট-ফোর্স'],
  tests: [['লগ আসছে', 'রাউটারে ইন্টারফেস shut/no shut', 'SIEM-এ ১ মিনিটের মধ্যে'], ['ব্রুট-ফোর্স ডিটেকশন', 'ভুল পাসওয়ার্ডে ৫বার SSH', 'অ্যালার্ট'], ['স্ক্যান ডিটেকশন', 'Kali থেকে Victim-এ স্ক্যান', 'IDS অ্যালার্ট'], ['গ্রাফ', 'iperf3 দিয়ে ট্রাফিক', 'NMS গ্রাফে দেখা']],
  flows: [['R1', 'SIEM', 'syslog ✓'], ['SW1', 'NMS', 'SNMP trap ✓'], ['Victim', 'SIEM', 'এজেন্ট ইভেন্ট ✓']], fail: ['Kali স্ক্যান করছে', 'Kali', 'Victim', 'SW1', null, '👁 IDS অ্যালার্ট → SIEM'],
  pitfalls: ['ঘড়ি না মেলা — লগ ক্রম এলোমেলো', 'সব কিছুতে অ্যালার্ট — "অ্যালার্ট ক্লান্তি", আসলটা চোখ এড়ায়', 'SPAN-এ সেন্সরের ব্যান্ডউইথ ছাড়িয়ে যাওয়া', 'ল্যাবের Kali বাসার আসল নেটওয়ার্কে যুক্ত রাখা'],
  deliver: ['অ্যালার্টের তালিকা ও প্রতিটার প্লেবুক (কী করবেন)', 'ড্যাশবোর্ডের স্ক্রিনশট', 'একটা মক ইনসিডেন্ট রিপোর্ট'] },

{ id: 'auto', name: 'প্রজেক্ট ৭: অটোমেশন — NetBox + Ansible + Git', level: 'Automation', time: '২–৩ সপ্তাহ', tools: 'CML Free + Ubuntu (Ansible, NetBox Docker) + Git', admin: 'Ansible',
  topo: { nodes: [{ id: 'Ansible', type: 'laptop', x: -8, z: 0, sub: 'Ubuntu · Ansible' }, { id: 'NetBox', type: 'server', x: -8, z: -4, sub: 'Source of Truth' }, { id: 'Git', type: 'server', x: -8, z: 4, sub: 'Git (ব্যাকআপ)' }, { id: 'MGMT', type: 'switch', x: -3, z: 0, sub: 'OOB 10.10.99.0/24' }, { id: 'R1', type: 'router', x: 2, z: -3.5, sub: 'IOL' }, { id: 'SW1', type: 'switch', x: 3, z: 0, sub: 'IOL-L2' }, { id: 'SW2', type: 'switch', x: 2, z: 3.5, sub: 'IOL-L2' }], links: [['Ansible', 'NetBox'], ['Ansible', 'Git'], ['Ansible', 'MGMT'], ['MGMT', 'R1'], ['MGMT', 'SW1'], ['MGMT', 'SW2']] },
  req: ['সব ডিভাইস, VLAN, IP NetBox-এ — হাতে লেখা স্প্রেডশিট নয়', 'Ansible NetBox থেকে তথ্য পড়ে কনফিগ পাঠাবে', 'প্রতি রাতে সব running-config Git-এ (কী বদলেছে দেখা যায়)', 'পরিবর্তনের আগে --check --diff দিয়ে কী হবে দেখা'],
  ip: [['Out-of-band ম্যানেজমেন্ট', '10.10.99.0/24', 'প্রতিটা ডিভাইসে আলাদা ম্যানেজমেন্ট ইন্টারফেস']],
  build: ['হাবের ল্যাব ২৭ (Ansible বেসিক)', 'NetBox: docker compose দিয়ে, সাইট/ডিভাইস/VLAN যোগ', 'netbox.netbox কালেকশন দিয়ে ডাইনামিক ইনভেন্টরি', 'ব্যাকআপ প্লেবুক নিচে; cron দিয়ে রোজ রাতে', 'CML-এর ৫ নোডে IOL হালকা — আরামে চলে'],
  tests: [['আইডেম্পটেন্সি', 'একই প্লেবুক দুইবার', 'দ্বিতীয়বার changed=0'], ['ড্রাই-রান', '--check --diff', 'কী বদলাবে দেখায়, কিছু বদলায় না'], ['ব্যাকআপ', 'হাতে কনফিগ বদলে ব্যাকআপ চালান', 'git diff-এ পরিবর্তন']],
  flows: [['Ansible', 'NetBox', 'ইনভেন্টরি পড়া ✓'], ['Ansible', 'SW1', 'VLAN কনফিগ ✓'], ['R1', 'Git', 'running-config → Git ✓', ['R1', 'MGMT', 'Ansible', 'Git']]], fail: ['SW2 পৌঁছানো যায় না', 'Ansible', 'SW2', 'SW2', null, 'unreachable — রিপোর্টে আসে, বাকিরা চলে'],
  pitfalls: ['পাসওয়ার্ড প্লেবুকে খোলা — ansible-vault', 'সব ডিভাইসে একসাথে পাঠানো — আগে একটায় (serial: 1)', 'NetBox আর আসল নেটওয়ার্ক মেলে না — হাতে বদল নিষেধ করা'],
  deliver: ['প্লেবুক ও ইনভেন্টরি Git রিপোজিটরিতে', 'README: কীভাবে চালাবেন', 'NetBox-এ পূর্ণ তথ্য'] },

{ id: 'campus', name: 'প্রজেক্ট ৮: ক্যাম্পাস রিডিজাইন ও মাইগ্রেশন (আসল চাকরির মতো)', level: 'CCNP', time: '৪ সপ্তাহ', tools: 'Packet Tracer (ডিজাইন) + CML (যাচাই)', admin: 'Dist1',
  topo: { nodes: [{ id: 'Edge', type: 'router', x: 0, z: -8, sub: 'এজ' }, { id: 'Core1', type: 'l3', x: -3, z: -5, sub: 'কোর' }, { id: 'Core2', type: 'l3', x: 3, z: -5, sub: 'কোর' }, { id: 'Dist1', type: 'l3', x: -4, z: -1, sub: 'ডিস্ট্রিবিউশন' }, { id: 'Dist2', type: 'l3', x: 4, z: -1, sub: 'ডিস্ট্রিবিউশন' }, { id: 'Acc1', type: 'switch', x: -6, z: 3.5, sub: 'অ্যাক্সেস' }, { id: 'Acc2', type: 'switch', x: 0, z: 3.5, sub: 'অ্যাক্সেস' }, { id: 'Acc3', type: 'switch', x: 6, z: 3.5, sub: 'অ্যাক্সেস' }, { id: 'U1', type: 'pc', x: -6, z: 7, sub: '' }, { id: 'U2', type: 'pc', x: 0, z: 7, sub: '' }, { id: 'U3', type: 'laptop', x: 6, z: 7, sub: '' }], links: [['Edge', 'Core1'], ['Edge', 'Core2'], ['Core1', 'Core2', 'L3 Po'], ['Core1', 'Dist1'], ['Core1', 'Dist2'], ['Core2', 'Dist1'], ['Core2', 'Dist2'], ['Dist1', 'Dist2', 'Po'], ['Dist1', 'Acc1'], ['Dist2', 'Acc1'], ['Dist1', 'Acc2'], ['Dist2', 'Acc2'], ['Dist1', 'Acc3'], ['Dist2', 'Acc3'], ['Acc1', 'U1'], ['Acc2', 'U2'], ['Acc3', 'U3']] },
  req: ['পুরনো "সব এক VLAN-এ ফ্ল্যাট" নেটওয়ার্ক থেকে ৩-টিয়ার (বা collapsed core)', 'কোথাও single point of failure নয়', 'ডিস্ট্রিবিউশনে HSRP + STP root একই সুইচে মেলানো', 'কোর-ডিস্ট্রিবিউশন L3 লিংক (OSPF), অ্যাক্সেসে L2', 'কাজের সময় ডাউনটাইম ছাড়া — রাতের মেইনটেন্যান্স উইন্ডোতে ধাপে ধাপে'],
  ip: [['ইউজার VLAN', '10.1.x.0/24 প্রতি বিল্ডিং/ফ্লোর', 'Dist-এ SVI + HSRP'], ['কোর লিংক', '10.0.0.0/24 থেকে /31', 'OSPF point-to-point'], ['লুপব্যাক', '10.255.0.x/32', '']],
  build: ['বর্তমান অবস্থা নথিভুক্ত: show cdp neighbors, show vlan, show mac address-table দিয়ে', 'নতুন ডিজাইন PT-তে, তারপর গুরুত্বপূর্ণ অংশ CML-এ আসল IOS দিয়ে', 'MOP (Method of Procedure) লিখুন: প্রতিটা ধাপ, যাচাই কমান্ড, রোলব্যাক', 'পাইলট: একটা অ্যাক্সেস সুইচ আগে সরান', 'সফল হলে বাকিগুলো, প্রতিটার পর টেস্ট'],
  tests: [['রিডান্ডেন্সি', 'যেকোনো একটা কোর/ডিস্ট্রিবিউশন বন্ধ', 'ইউজার ১–২ সেকেন্ডের বেশি হারায় না'], ['STP', 'show spanning-tree root', 'রুট = HSRP Active সুইচ'], ['রুটিং', 'show ip ospf neighbor', 'সব FULL'], ['আপলিংক কাটা', 'একটা অ্যাক্সেস আপলিংক খুলুন', 'অন্যটা দিয়ে চলে']],
  flows: [['U1', 'Edge', 'ইন্টারনেট ✓', ['U1', 'Acc1', 'Dist1', 'Core1', 'Edge']], ['U3', 'Edge', 'ইন্টারনেট ✓', ['U3', 'Acc3', 'Dist2', 'Core2', 'Edge']]], fail: ['Dist1 ও Core1 বন্ধ', 'U1', 'Edge', 'Dist1', ['U1', 'Acc1', 'Dist2', 'Core2', 'Edge']],
  pitfalls: ['HSRP Active এক সুইচে, STP root আরেকটায় — ট্রাফিক অকারণে ঘুরপথে', 'রোলব্যাক পরিকল্পনা ছাড়া পরিবর্তন', 'কাজের আগে কনফিগ ব্যাকআপ না নেওয়া', 'পুরনো নেটওয়ার্কে কোনো লুকানো স্ট্যাটিক IP ডিভাইস (প্রিন্টার, ক্যামেরা) ভুলে যাওয়া'],
  deliver: ['আগে/পরে ডায়াগ্রাম', 'MOP ও রোলব্যাক নথি', 'টেস্ট রিপোর্ট', 'হ্যান্ডওভার মিটিংয়ের নোট'] }
];

/* phase steps generated from project data */
function phases(p) {
  const ids = p.topo.nodes.map(n => n.id);
  const L = a => '<ul>' + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  return [
    { title: '১. পরিকল্পনা ও প্রয়োজন', body: '<p><b>কী চাই:</b></p>' + L(p.req), run: async G => { for (const id of ids) { G.flash(id); await G.sleep(110); } } },
    { title: '২. সিমুলেশনে বানানো', body: '<p><b>কাজ:</b></p>' + L(p.build), run: async G => { const t = ids.filter(i => i !== p.admin && !/ISP|Internet|Net$/.test(i)); for (const id of t.slice(0, 6)) await G.fly(p.admin, id, { label: 'config', color: '#47b9ec', dur: 0.55 }); } },
    { title: '৩. পরীক্ষা', body: '<p>নিচের টেস্ট টেবিলের প্রতিটা লাইন চালান, ফল লিখে রাখুন।</p>' + L(p.tests.map(t => t[0] + ': ' + t[2])), run: async G => { for (const f of p.flows) { await G.fly(f[0], f[1], { label: f[2], color: '#9be023', path: f[3] }); } } },
    { title: '৪. ব্যর্থতা ও নিরাপত্তা পরীক্ষা', body: `<p><b>${esc(p.fail[0])}</b> — ডিজাইন ঠিক থাকলে ট্রাফিক অন্য পথে যাবে বা নিয়ম তাকে থামাবে। ইচ্ছা করে ভেঙে দেখাই আসল পরীক্ষা।</p><p><b>বাস্তবে সাধারণ ভুল:</b></p>` + L(p.pitfalls),
      run: async G => { const [, from, to, at, alt] = p.fail; if (alt) { G.mark(at, '✕ বন্ধ', '#c62828'); await G.fly(from, to, { label: 'বিকল্প পথে ✓', color: '#9be023', path: alt }); } else { await G.fly(from, at, { label: 'চেষ্টা', color: '#ff5a5a', stopAt: 0.9 }); G.mark(at, p.fail[5] || '✕ থামানো হলো', '#2e7d32'); } } },
    { title: '৫. চালু ও হ্যান্ডওভার', body: '<p><b>যা জমা দেবেন:</b></p>' + L(p.deliver) + '<p>বাস্তব কাজে এই নথিগুলোই আপনার দক্ষতার প্রমাণ — পোর্টফোলিওতে রাখুন (গোপন তথ্য বাদ দিয়ে)।</p>', run: async G => { for (const id of ids) G.setSub(id, '✓'); await G.sleep(200); } }
  ];
}

/* ---------------- render ---------------- */
const E = Net3D(document.getElementById('stage'), { theta: 0.3, phi: 0.8 });
const pick = document.getElementById('pjPick');
pick.innerHTML = PJ.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
let st = null;
function show(id) {
  const p = PJ.find(x => x.id === id) || PJ[0];
  E.load(p.topo);
  const steps = phases(p);
  if (!st) { st = Stepper(document.getElementById('stepper'), E, steps); st.go(0); } else st.setSteps(steps);
  document.getElementById('pjMeta').innerHTML = `<span class="pill">${esc(p.level)}</span><span class="pill">${esc(p.time)}</span><span class="pill">${esc(p.tools)}</span>`;
  document.getElementById('pjDoc').innerHTML = `<div class="wrap"><h2>${esc(p.name)}</h2>
   <div class="pg">
    <div class="box"><h3>প্রয়োজনীয়তা</h3><ul>${p.req.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <div class="box"><h3>অ্যাড্রেস প্ল্যান</h3><div class="scroll"><table class="stack"><thead><tr><th>অংশ</th><th>নেটওয়ার্ক</th><th>নোট</th></tr></thead><tbody>${p.ip.map(r => `<tr><td>${esc(r[0])}</td><td class="m">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="box"><h3>বানানোর ধাপ</h3><ol>${p.build.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>
    <div class="box"><h3>বাস্তবে সাধারণ ভুল</h3><ul>${p.pitfalls.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <div class="box wide"><h3>টেস্ট প্ল্যান (প্রিন্ট করে টিক দিন)</h3><div class="scroll"><table class="stack"><thead><tr><th>টেস্ট</th><th>কীভাবে</th><th>প্রত্যাশিত ফল</th><th>ফল</th></tr></thead><tbody>${p.tests.map(t => `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td><label class="tk"><input type="checkbox" data-t="${esc(p.id + ':' + t[0])}"> পাস</label></td></tr>`).join('')}</tbody></table></div></div>
   </div></div>`;
  document.querySelectorAll('[data-t]').forEach(c => { c.checked = !!UI.store.get('t:' + c.dataset.t, false); });
}
document.getElementById('pjDoc').addEventListener('change', e => { const c = e.target.closest('[data-t]'); if (c) UI.store.set('t:' + c.dataset.t, c.checked); });
pick.addEventListener('change', () => { show(pick.value); history.replaceState(null, '', '#' + pick.value); });
document.getElementById('bReset').addEventListener('click', () => E.reset());
const h0 = location.hash.slice(1);
const first = PJ.some(p => p.id === h0) ? h0 : 'office';
pick.value = first; show(first);
document.getElementById('pjCards').innerHTML = PJ.map(p => `<button type="button" class="pc2" data-p="${p.id}"><span class="lv">${esc(p.level)} · ${esc(p.time)}</span><b>${esc(p.name.replace(/^প্রজেক্ট \S+: /, ''))}</b><span class="tl">${esc(p.tools)}</span></button>`).join('');
document.getElementById('pjCards').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { pick.value = b.dataset.p; show(b.dataset.p); document.getElementById('top').scrollIntoView(); } });
}
