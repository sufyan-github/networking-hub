/* Cisco certification curriculum data — checked against Cisco exam-topics PDFs, Dec 2026.
   Topic lines are short paraphrases of the official blueprints; always confirm on cisco.com before booking. */
window.LEVELS = [
  { id: 'entry', name: 'এন্ট্রি (Entry)', hint: 'একদম শুরু — কোনো পূর্বশর্ত নেই', certs: ['ccst-net', 'ccst-cyber', 'ccst-it', 'cct'] },
  { id: 'assoc', name: 'অ্যাসোসিয়েট (Associate)', hint: 'চাকরির প্রথম ধাপ — CCNA লেভেল', certs: ['ccna', 'ccna-auto', 'ccna-cyber'] },
  { id: 'prof', name: 'প্রফেশনাল (Professional)', hint: 'Core + ১টা Concentration = CCNP', certs: ['ccnp-ent', 'ccnp-wl', 'ccnp-sec', 'ccnp-cyber', 'ccnp-auto', 'ccnp-dc', 'ccnp-sp', 'ccnp-collab'] },
  { id: 'expert', name: 'এক্সপার্ট (Expert)', hint: 'Core এক্সাম + ৮ ঘণ্টার ল্যাব / ডিজাইন প্র্যাকটিক্যাল', certs: ['ccie', 'ccde'] }
];

window.CERTS = {
  'ccst-net': {
    name: 'CCST Networking', code: '100-150', price: '$125', dur: '৫০ মিনিট (আনুমানিক)', pt: 'পূর্ণ',
    about: 'নেটওয়ার্কিংয়ের একেবারে বেসিক: ডিভাইস, কেবল, IP অ্যাড্রেস, বেসিক ট্রাবলশুটিং। CCNA-র আগে আত্মবিশ্বাস বাড়ানোর জন্য ভালো, তবে বাধ্যতামূলক নয়।',
    domains: [
      { n: 'Standards & Concepts', b: 'OSI/TCP-IP মডেল, ব্যান্ডউইথ, ক্লাউড-বেসিক', t: ['OSI ও TCP/IP লেয়ার', 'LAN, WAN, ক্লাউড ধারণা', 'ব্যান্ডউইথ ও থ্রুপুট'] },
      { n: 'Addressing & Subnet Formats', b: 'IPv4/IPv6 অ্যাড্রেস চেনা', t: ['প্রাইভেট vs পাবলিক IPv4', 'সাবনেট মাস্ক ও CIDR', 'IPv6 অ্যাড্রেস ফরম্যাট'] },
      { n: 'Endpoints & Media', b: 'কেবল, পোর্ট, ওয়্যারলেস', t: ['কপার, ফাইবার, কানেক্টর', 'Wi-Fi বেসিক', 'এন্ডপয়েন্ট সেটিংস যাচাই'] },
      { n: 'Infrastructure', b: 'সুইচ/রাউটার, CLI বেসিক', t: ['ডিভাইসের LED ও পোর্ট স্ট্যাটাস', 'CLI-তে show কমান্ড', 'কনসোল অ্যাক্সেস'] },
      { n: 'Diagnosing Problems', b: 'ping, traceroute, ipconfig', t: ['ট্রাবলশুটিং পদ্ধতি', 'ping / tracert / nslookup', 'ডকুমেন্টেশন'] },
      { n: 'Security', b: 'বেসিক সিকিউরিটি', t: ['পাসওয়ার্ড ও অ্যাক্সেস কন্ট্রোল', 'ফায়ারওয়াল ধারণা', 'ওয়্যারলেস সিকিউরিটি'] }
    ],
    note: 'ডোমেইনগুলো সংক্ষেপে দেওয়া; বিস্তারিত তালিকা NetAcad-এর Network Technician Career Path-এ আছে।'
  },
  'ccst-cyber': {
    name: 'CCST Cybersecurity', code: '100-160', price: '$125', dur: '৫০ মিনিট (আনুমানিক)', pt: 'আংশিক',
    about: 'সাইবার সিকিউরিটির এন্ট্রি লেভেল: থ্রেট, এনক্রিপশন, এন্ডপয়েন্ট সিকিউরিটি, ইনসিডেন্ট হ্যান্ডলিং-এর ধারণা।',
    domains: [
      { n: 'Essential Security Principles', b: 'CIA, থ্রেট, ভালনারেবিলিটি', t: ['CIA ট্রায়াড', 'থ্রেট ও অ্যাটাকের ধরন', 'এনক্রিপশন বেসিক'] },
      { n: 'Network Security Concepts', b: 'ফায়ারওয়াল, VPN, ACL', t: ['TCP/IP দুর্বলতা', 'ফায়ারওয়াল ও ACL', 'ওয়্যারলেস সিকিউরিটি'] },
      { n: 'Endpoint Security', b: 'OS হার্ডেনিং, ম্যালওয়্যার', t: ['প্যাচিং', 'অ্যান্টিম্যালওয়্যার', 'লগ দেখা'] },
      { n: 'Vulnerability & Risk', b: 'রিস্ক ম্যানেজমেন্ট', t: ['CVE/CVSS ধারণা', 'রিস্ক অ্যাসেসমেন্ট'] },
      { n: 'Incident Handling', b: 'ইনসিডেন্ট রেসপন্স', t: ['ইভেন্ট মনিটরিং', 'ইনসিডেন্ট রেসপন্স ধাপ'] }
    ],
    note: 'NetAcad-এর Junior Cybersecurity Analyst Career Path ফ্রি সেলফ-পেসড ট্রেনিং দেয়।'
  },
  'ccst-it': {
    name: 'CCST IT Support', code: '100-140', price: '$125', dur: '৫০ মিনিট (আনুমানিক)', pt: 'নেই',
    about: 'হেল্প ডেস্ক / IT সাপোর্ট রোলের জন্য: হার্ডওয়্যার, OS, ট্রাবলশুটিং, কাস্টমার সার্ভিস।',
    domains: [
      { n: 'Troubleshooting & Support', b: 'হার্ডওয়্যার, OS, নেটওয়ার্ক সমস্যা সমাধান', t: ['ট্রাবলশুটিং মেথডোলজি', 'Windows/macOS/মোবাইল', 'বেসিক নেটওয়ার্ক কানেক্টিভিটি', 'সিকিউরিটি বেসিক'] }
    ]
  },
  'cct': {
    name: 'CCT Field Technician', code: '800-150 FLDTEC', price: '—', dur: '—', pt: 'আংশিক',
    about: 'আগের CCT Routing & Switching, Collaboration ও Data Center মিলে একটাই সার্টিফিকেশন। অন-সাইটে Cisco ডিভাইস বসানো, কেবলিং, রিপ্লেসমেন্ট, TAC-এর সাথে কাজ করা।',
    domains: [
      { n: 'Field Support', b: 'অন-সাইট ইনস্টল ও রিপ্লেসমেন্ট', t: ['Cisco রাউটার/সুইচ/সার্ভার/কোলাবোরেশন ডিভাইস চেনা', 'কেবলিং ও কানেক্টর', 'CLI দিয়ে বেসিক সার্ভিসিং', 'TAC-এর সাথে RMA প্রসেস'] }
    ]
  },

  'ccna': {
    name: 'CCNA', code: '200-301', price: '$300', dur: '১২০ মিনিট', pt: 'পূর্ণ (প্রায় সব)',
    ver: 'v2.0 — প্রথম এক্সাম ৩ ফেব্রুয়ারি ২০২৭',
    about: 'Cisco-র সবচেয়ে জনপ্রিয় সার্টিফিকেশন। সুইচিং, রাউটিং, নেটওয়ার্ক সার্ভিস, সিকিউরিটি আর এখন AI-সহ নেটওয়ার্ক অপারেশন। নতুন v2.0 আগের চেয়ে বেশি প্র্যাকটিক্যাল — কনফিগার আর ট্রাবলশুট করতে পারতে হবে।',
    domains: [
      { n: '1.0 Network Infrastructure and Connectivity', w: 25, b: 'কেবল, IP অ্যাড্রেসিং, সাবনেটিং, IPv6, ওয়্যারলেস, DHCP', t: [
        '1.1 কপার/ফাইবার কেবল ও ইন্টারফেস সমস্যা নির্ণয়', '1.2 হাইপারভাইজার, VM ও কন্টেইনারের ভূমিকা', '1.3 IPv4 অ্যাড্রেসিং ও সাবনেটিং ট্রাবলশুটিং',
        '1.4 IPv6 অ্যাড্রেস, প্রিফিক্স ও EUI-64', '1.5 ওয়্যারলেস: ব্যান্ড/চ্যানেল, RF, সিকিউরিটি প্রোটোকল, ইন্টারফেয়ারেন্স', '1.6 তারযুক্ত ও ওয়্যারলেস ক্লায়েন্ট কানেক্টিভিটি',
        '1.7 IOS-এ DHCPv4 ক্লায়েন্ট, সার্ভার ও রিলে'] },
      { n: '2.0 Switching and Network Access', w: 25, b: 'VLAN, ট্রাঙ্ক, EtherChannel, SVI, STP, CDP/LLDP', t: [
        '2.1 সুইচ-সুইচ ও সুইচ-রাউটার লিংক: L2/L3 ইন্টারফেস, 802.1Q ট্রাঙ্ক, LACP, SVI', '2.2 এজ পোর্ট: PC/প্রিন্টার/IoT, AP, IP ফোন, ভার্চুয়াল হোস্ট',
        '2.3 CDP ও LLDP দিয়ে ডকুমেন্টেশন যাচাই', '2.4 show কমান্ড, ping, traceroute, প্যাকেট ক্যাপচার দিয়ে ট্রাবলশুটিং',
        '2.5 Rapid PVST+: রুট/পোর্ট রোল, স্টেট, PortFast, Root/Loop/BPDU guard'] },
      { n: '3.0 IP Routing', w: 20, b: 'রাউটিং টেবিল, স্ট্যাটিক রুট, OSPFv2/v3, HSRP/VRRP', t: [
        '3.1 রাউটিং টেবিল পড়ে next hop বের করা', '3.2 IPv4/IPv6 স্ট্যাটিক রুট: default, network, host, floating',
        '3.3 সিঙ্গেল-এরিয়া OSPFv2 ও OSPFv3: নেইবর, point-to-point, DR/BDR, router ID', '3.4 HSRP ও VRRP স্ট্যাটাস বোঝা'] },
      { n: '4.0 Network Services and Security', w: 20, b: 'AAA, SCP/SFTP, NAT, DNS, VPN, ACL, L2 সিকিউরিটি', t: [
        '4.1 লোকাল ইউজার ও AAA (TACACS+, RADIUS)', '4.2 SFTP/SCP দিয়ে নিরাপদ ফাইল ট্রান্সফার', '4.3 IOS XE রাউটারে NAT/PAT',
        '4.4 DNS রেকর্ড সমস্যা নির্ণয়', '4.5 IPsec রিমোট-অ্যাক্সেস ও সাইট-টু-সাইট VPN', '4.6 IPv4 ACL',
        '4.7 L2 সিকিউরিটি: DHCP snooping, DAI, storm control, RA guard, port security'] },
      { n: '5.0 AI, and Network Operations and Management', w: 10, b: 'এজেন্টিক AI, প্রম্পট, SNMP, Ansible, syslog', t: [
        '5.1 নেটওয়ার্ক অপারেশনে এজেন্টিক AI-এর ভূমিকা', '5.2 জেনারেটিভ AI-এর জন্য সঠিক প্রম্পট বাছাই', '5.3 নেটওয়ার্ক ম্যানেজমেন্ট পদ্ধতি',
        '5.4 SNMP-এর কাজ', '5.5 Ansible-এর মতো কনফিগারেশন ম্যানেজমেন্ট টুল ব্যবহার', '5.6 syslog মেসেজ, severity লেভেল ও facility'] }
    ],
    old: 'এখন (২ ফেব্রুয়ারি ২০২৭ পর্যন্ত) v1.1 চলছে: ৬টা ডোমেইন — Network Fundamentals 20%, Network Access 20%, IP Connectivity 25%, IP Services 10%, Security Fundamentals 15%, Automation & Programmability 10%। v2.0-তে NTP, QoS, TFTP/FTP, WLC GUI কনফিগ, REST API ও JSON আলাদা টপিক হিসেবে বাদ গেছে; নতুন এসেছে HSRP/VRRP, OSPFv3, AAA, DNS ট্রাবলশুটিং, এজেন্টিক AI আর হাতে-কলমে Ansible। এখন পড়া শুরু করলে v2.0 ধরে প্রস্তুতি নিন।',
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf'
  },
  'ccna-auto': {
    name: 'CCNA Automation (আগের DevNet Associate)', code: '200-901 CCNAAUTO', price: '$300', dur: '১২০ মিনিট', pt: 'আংশিক — Python/API অংশ DevNet Sandbox বা CML-এ', ver: 'v1.1',
    about: '৩ ফেব্রুয়ারি ২০২৬ থেকে DevNet Associate-এর নতুন নাম। Python, REST API, Git, Docker, Ansible/Terraform আর Cisco প্ল্যাটফর্মের API।',
    domains: [
      { n: '1.0 Software Development and Design', w: 15, b: 'JSON/XML/YAML, Git, ডিজাইন প্যাটার্ন', t: ['XML, JSON, YAML তুলনা ও Python-এ পার্স', 'TDD; Agile/Lean/Waterfall', 'ফাংশন, ক্লাস, মডিউল; MVC ও Observer', 'Git: clone, commit, push/pull, branch, merge, diff'] },
      { n: '2.0 Understanding and Using APIs', w: 20, b: 'REST, HTTP কোড, অথেনটিকেশন', t: ['ডকুমেন্টেশন দেখে REST রিকোয়েস্ট', 'Webhook', 'HTTP রেসপন্স কোড ও ট্রাবলশুটিং', 'Basic, টোকেন, API key অথেনটিকেশন', 'REST, RPC, sync/async', 'Python requests দিয়ে API কল'] },
      { n: '3.0 Cisco Platforms and Development', w: 15, b: 'Meraki, Catalyst Center, ACI, Webex, ISE-এর API', t: ['Cisco SDK দিয়ে Python স্ক্রিপ্ট', 'Meraki, Catalyst Center, ACI, SD-WAN, NSO', 'UCS Manager, Intersight', 'Webex ও CUCM API', 'XDR, Firepower, ISE ইত্যাদি সিকিউরিটি API', 'IOS XE / NX-OS ডিভাইস API', 'YANG, RESTCONF, NETCONF'] },
      { n: '4.0 Application Deployment and Security', w: 15, b: 'Docker, CI/CD, OWASP', t: ['এজ কম্পিউটিং; প্রাইভেট/পাবলিক/হাইব্রিড', 'VM, বেয়ার মেটাল, কন্টেইনার', 'CI/CD পাইপলাইন; Python ইউনিট টেস্ট', 'Dockerfile পড়া ও ইমেজ চালানো', 'সিক্রেট সুরক্ষা; OWASP (XSS, SQLi, CSRF)', 'Bash কমান্ড; DevOps নীতি'] },
      { n: '5.0 Infrastructure and Automation', w: 20, b: 'IaC, Ansible, Terraform, pyATS, YANG', t: ['মডেল-ড্রিভেন প্রোগ্রামেবিলিটি', 'কন্ট্রোলার বনাম ডিভাইস-লেভেল ম্যানেজমেন্ট', 'CML ও pyATS', 'Infrastructure as Code', 'Ansible, Terraform, NSO', 'Python/Ansible/Bash ওয়ার্কফ্লো', 'RESTCONF/NETCONF আউটপুট পড়া; YANG', 'unified diff; কোড রিভিউ'] },
      { n: '6.0 Network Fundamentals', w: 15, b: 'MAC, VLAN, IP, পোর্ট নম্বর', t: ['MAC ও VLAN', 'IP, রুট, সাবনেট, গেটওয়ে', 'সুইচ, রাউটার, ফায়ারওয়াল, লোড ব্যালান্সার', 'Management/Data/Control plane', 'DHCP, DNS, NAT, SNMP, NTP', 'SSH, Telnet, HTTP(S), NETCONF পোর্ট', 'কানেক্টিভিটি সমস্যা নির্ণয়'] }
    ],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-901-CCNAAUTO_v.1.1.pdf'
  },
  'ccna-cyber': {
    name: 'CCNA Cybersecurity (আগের CyberOps Associate)', code: '200-201 CCNACBR', price: '$300', dur: '১২০ মিনিট', pt: 'নেই — Wireshark, Security Onion, Linux VM লাগবে', ver: 'v1.2',
    about: 'SOC অ্যানালিস্টের কাজ: মনিটরিং, লগ বিশ্লেষণ, PCAP দেখা, ইনসিডেন্ট রেসপন্স (NIST)।',
    domains: [
      { n: '1.0 Security Concepts', w: 20, b: 'CIA, রিস্ক, অ্যাক্সেস কন্ট্রোল, CVSS', t: ['CIA ট্রায়াড', 'নেটওয়ার্ক/এন্ডপয়েন্ট/SIEM/SOAR/ক্লাউড ডিপ্লয়মেন্ট', 'থ্রেট ইন্টেলিজেন্স, থ্রেট হান্টিং, DevSecOps', 'রিস্ক, থ্রেট, ভালনারেবিলিটি, এক্সপ্লয়েট', 'Defense-in-depth; DAC/MAC/RBAC/ABAC', 'CVSS; 5-tuple দিয়ে আক্রান্ত হোস্ট খোঁজা', 'রুল-বেসড বনাম বিহেভিয়ারাল ডিটেকশন'] },
      { n: '2.0 Security Monitoring', w: 25, b: 'টেলিমেট্রি, অ্যাটাকের ধরন, PKI', t: ['TCPdump, NetFlow, ফায়ারওয়ালের ডেটা', 'NAT/টানেল/Tor/এনক্রিপশন কীভাবে ভিজিবিলিটি কমায়', 'ফুল প্যাকেট ক্যাপচার, সেশন, মেটাডেটা, অ্যালার্ট ডেটা', 'DoS/DDoS, MITM; SQLi, XSS', 'সোশ্যাল ইঞ্জিনিয়ারিং (জেনারেটিভ AI-সহ)', 'র‍্যানসমওয়্যার, C2; ইভেশন', 'সার্টিফিকেট, X.509, সাইফার স্যুট'] },
      { n: '3.0 Host-Based Analysis', w: 20, b: 'এন্ডপয়েন্ট, OS লগ, এভিডেন্স', t: ['HIDS, অ্যান্টিম্যালওয়্যার, হোস্ট ফায়ারওয়াল', 'Windows/Linux কম্পোনেন্ট', 'IOC, IOA, chain of custody', 'এভিডেন্সের ধরন', 'OS/SIEM/SOAR লগ পড়া', 'স্যান্ডবক্স রিপোর্ট', 'হ্যাশ, URL, আর্টিফ্যাক্ট'] },
      { n: '4.0 Network Intrusion Analysis', w: 20, b: 'IDS/IPS, PCAP, Wireshark, regex', t: ['ইভেন্ট → সোর্স টেকনোলজি ম্যাপ', 'True/False positive/negative', 'DPI বনাম স্টেটফুল বনাম প্যাকেট ফিল্টার', 'ইনলাইন বনাম TAP; TAP বনাম NetFlow', 'Wireshark-এ TCP স্ট্রিম থেকে ফাইল বের করা', 'PCAP-এ IP, পোর্ট, পেলোড; হেডার ফিল্ড', 'বেসিক রেগুলার এক্সপ্রেশন'] },
      { n: '5.0 Security Policies and Procedures', w: 15, b: 'NIST 800-61/800-86, Kill Chain', t: ['অ্যাসেট/প্যাচ/ভালনারেবিলিটি ম্যানেজমেন্ট', 'NIST SP 800-61 ইনসিডেন্ট রেসপন্স', 'NIST SP 800-86 ফরেনসিক', 'নেটওয়ার্ক ও সার্ভার প্রোফাইলিং', 'PII, PHI, PSI, IP', 'Cyber Kill Chain ও Diamond Model', 'SOC মেট্রিক্স'] }
    ],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-201-CCNACBR-v1.2_02July2025.pdf'
  },

  'ccnp-ent': {
    name: 'CCNP Enterprise', code: '350-401 ENCOR (core)', price: 'Core $400 · Concentration $300', dur: '১২০ মিনিট', pt: 'আংশিক — বাকি CML/GNS3/EVE-NG-এ', ver: 'ENCOR v1.2 (১৯ মার্চ ২০২৬ থেকে; ওয়্যারলেস বাদ)',
    about: 'এন্টারপ্রাইজ নেটওয়ার্কের মূল: আর্কিটেকচার, ভার্চুয়ালাইজেশন, OSPF/BGP, মাল্টিকাস্ট, অ্যাস্যুরেন্স, সিকিউরিটি, অটোমেশন ও AI। ENCOR পাস করলে CCIE Enterprise ল্যাবেও বসা যায়।',
    domains: [
      { n: '1.0 Architecture', w: 15, b: '২/৩-টিয়ার ডিজাইন, HA, SD-WAN, SD-Access, QoS', t: ['2-tier, 3-tier, fabric, ক্লাউড ডিজাইন', 'রিডান্ডেন্সি, FHRP, SSO', 'Catalyst SD-WAN কন্ট্রোল ও ডেটা প্লেন', 'SD-Access এবং পুরনো ক্যাম্পাসের সাথে ইন্টারঅপ', 'QoS কনফিগারেশন বোঝা'] },
      { n: '2.0 Virtualization', w: 10, b: 'হাইপারভাইজার, VRF, GRE/IPsec, LISP, VXLAN', t: ['Type 1/2 হাইপারভাইজার, VM, ভার্চুয়াল সুইচ', 'VRF', 'GRE ও IPsec টানেল', 'LISP', 'VXLAN'] },
      { n: '3.0 Infrastructure', w: 30, b: 'ট্রাঙ্ক, EtherChannel, RSTP/MST, OSPF, eBGP, PBR, NAT, FHRP, মাল্টিকাস্ট', t: ['স্ট্যাটিক/ডায়নামিক 802.1Q ও EtherChannel ট্রাবলশুট', 'RSTP, MST, root guard, BPDU guard', 'EIGRP বনাম OSPF', 'OSPFv2/v3 কনফিগ', 'সরাসরি সংযুক্ত eBGP', 'Policy-based routing', 'NTP ও PTP', 'NAT/PAT; HSRP/VRRP', 'মাল্টিকাস্ট: RPF, PIM-SM, IGMPv2/v3, SSM, bidir, MSDP'] },
      { n: '4.0 Network Assurance', w: 10, b: 'debug, NetFlow, SPAN, IP SLA, Catalyst Center, NETCONF/RESTCONF', t: ['debug, conditional debug, ping, traceroute, SNMP, syslog', 'Flexible NetFlow', 'SPAN, RSPAN, ERSPAN', 'IP SLA', 'Catalyst Center (প্রচলিত ও AI ওয়ার্কফ্লো)', 'NETCONF ও RESTCONF'] },
      { n: '5.0 Security', w: 20, b: 'AAA, ACL, CoPP, NGFW, TrustSec, MACsec', t: ['লাইন ও লোকাল ইউজার অথেনটিকেশন', 'AAA অথেনটিকেশন ও অথরাইজেশন', 'ACL ও CoPP', 'REST API সিকিউরিটি', 'থ্রেট ডিফেন্স, এন্ডপয়েন্ট সিকিউরিটি, NGFW', 'TrustSec ও MACsec'] },
      { n: '6.0 Automation and Artificial Intelligence', w: 15, b: 'Python, JSON, YANG, API, EEM, Ansible', t: ['Python বেসিক স্ক্রিপ্ট', 'সঠিক JSON লেখা', 'YANG ডেটা মডেলিং', 'Catalyst Center ও SD-WAN Manager API', 'REST রেসপন্স কোড ও পেলোড', 'EEM applet তৈরি', 'Agent বনাম agentless অর্কেস্ট্রেশন টুল'] }
    ],
    conc: ['300-410 ENARSI — অ্যাডভান্সড রাউটিং ও সার্ভিস', '300-415 ENSDWI — SD-WAN', '300-420 ENSLD — ডিজাইন', '300-435 ENAUTO — অটোমেশন (v2.0)', '300-440 ENCC — ক্লাউড কানেক্টিভিটি', '300-445 ENNA — নেটওয়ার্ক অ্যাস্যুরেন্স'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-401-ENCORE-v1.2.pdf'
  },
  'ccnp-wl': {
    name: 'CCNP Wireless (নতুন ট্র্যাক)', code: '350-101 WLCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'আংশিক — WLC/AP বেসিক PT-তে, বাকি Catalyst 9800-CL-এ', ver: 'v1.0 (১৯ মার্চ ২০২৬ থেকে)',
    about: 'ওয়্যারলেস এখন আলাদা ট্র্যাক: RF, 802.11 (Wi-Fi 6/7), Catalyst 9800 WLC, রোমিং, গেস্ট, মনিটরিং আর AI-RRM।',
    domains: [
      { n: '1.0 RF Fundamentals', w: 15, b: 'প্রোপাগেশন, RSSI, SNR, অ্যান্টেনা', t: ['রেডিও তরঙ্গ', 'RSSI, Tx power, sensitivity, SNR', 'ইন্টারফেয়ারেন্স ও rogue AP', 'RF গণিত (dBm, mW)', 'অ্যান্টেনা'] },
      { n: '2.0 802.11 Technology Fundamentals', w: 10, b: 'রেগুলেটর, চ্যানেল, MIMO, MLO', t: ['IEEE, Wi-Fi Alliance, রেগুলেটর', 'EIRP, ব্যান্ড, RRM', 'মডুলেশন, চ্যানেল উইডথ, MU-MIMO, MLO, ফ্রেম'] },
      { n: '3.0 Wireless Network Implementation', w: 10, b: 'Fabric, Mesh, Local, Cloud আর্কিটেকচার', t: ['Cisco ওয়্যারলেস আর্কিটেকচার', 'ফিজিক্যাল কানেকশন', 'AP/WLC/ড্যাশবোর্ড ম্যানেজমেন্ট অ্যাক্সেস'] },
      { n: '4.0 Wireless Network Operation', w: 20, b: 'AP join, AP মোড, WLAN', t: ['প্রাথমিক সেটআপ', 'AP discovery ও join', 'AP মোড', 'ক্লায়েন্টের জন্য WLAN', 'WLC/ISE/Spaces/MDM পলিসি'] },
      { n: '5.0 Client Connectivity Configuration', w: 20, b: '802.1X, PSK, রোমিং, গেস্ট', t: ['কন্ট্রোলারের বাইরে অথেনটিকেশন', 'কন্ট্রোলারে WLAN অথেনটিকেশন', 'বিভিন্ন OS-এ ক্লায়েন্ট', 'রোমিং', 'গেস্ট নেটওয়ার্ক'] },
      { n: '6.0 Wireless Monitoring and Management', w: 15, b: 'মেইনটেন্যান্স ও ট্রাবলশুটিং', t: ['মেইনটেন্যান্স', 'ক্লায়েন্ট মনিটরিং', 'কানেক্টিভিটি ট্রাবলশুটিং', 'প্ল্যাটফর্ম ইন্টিগ্রেশন'] },
      { n: '7.0 Automation and AI', w: 10, b: 'Python, NETCONF, AI-RRM', t: ['Python', 'NETCONF/YANG', 'ওয়্যারলেস API', 'Catalyst Center AI Analytics/Operations', 'AI-RRM'] }
    ],
    conc: ['300-110 WLSD — ওয়্যারলেস ডিজাইন', '300-120 WLSI — অ্যাডভান্সড সলিউশন'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-101-WLCOR-v1.0.pdf'
  },
  'ccnp-sec': {
    name: 'CCNP Security', code: '350-701 SCOR (core)', price: 'Core $400 · Concentration $300', dur: '১২০ মিনিট', pt: 'আংশিক — ASA বেসিক, VPN, ACL PT-তে; FTD/ISE ল্যাবে', ver: 'v2.0 (২৭ আগস্ট ২০২৬ থেকে)',
    about: 'নেটওয়ার্ক, ক্লাউড, SSE, এন্ডপয়েন্ট আর আইডেন্টিটি সিকিউরিটি। নতুন v2.0-তে AI/LLM দুর্বলতা, PQC, Splunk ও Zero Trust এসেছে।',
    domains: [
      { n: '1.0 Security Concepts', w: 20, b: 'থ্রেট, CVE/CVSS, AI/LLM দুর্বলতা, ক্রিপ্টো, VPN, Zero Trust', t: ['অন-প্রেম/হাইব্রিড/ক্লাউড থ্রেট', 'CVE/CVSS অগ্রাধিকার', 'AI/LLM মডেলের দুর্বলতা', 'ফিশিং প্রতিরোধ', 'হ্যাশিং, PKI, TLS, VPN প্রোটোকল, PQC', 'Zero Trust; SAFE', 'সিকিউরিটি API-র Python স্ক্রিপ্ট পড়া'] },
      { n: '2.0 Network Security', w: 25, b: 'IPS/NGFW, হার্ডেনিং, AAA, VPN কনফিগ', t: ['ইনট্রুশন প্রিভেনশন ও ফায়ারওয়াল', 'টেলিমেট্রি', 'সেগমেন্টেশন, port security, DHCP/ARP সুরক্ষা', 'CIS বেঞ্চমার্ক', 'TACACS+/RADIUS ট্রাবলশুট', 'SNMPv3, NETCONF, RESTCONF, NTP auth', 'ফায়ারওয়াল পলিসি, URL ফিল্টার, IPS', 'সাইট-টু-সাইট ও রিমোট VPN কনফিগ ও ট্রাবলশুট'] },
      { n: '3.0 Cloud Security', w: 15, b: 'শেয়ার্ড রেসপন্সিবিলিটি, CASB, Splunk, eBPF', t: ['শেয়ার্ড রেসপন্সিবিলিটি', 'ক্লাউড ফ্রেমওয়ার্ক ও পলিসি', 'ডিপ্লয়মেন্ট/সার্ভিস মডেল, CASB', 'ক্লাউড লগ Splunk-এ', 'ওয়ার্কলোড সিকিউরিটি, eBPF', 'DevSecOps'] },
      { n: '4.0 Secure Service Edge', w: 10, b: 'SSE/SASE, Secure Access', t: ['SSE ও SASE', 'Secure Internet Access', 'Secure Private Access', 'DLP ও AI guardrail', 'Investigate স্কোর'] },
      { n: '5.0 Endpoint Protection and Detection', w: 15, b: 'EPP/EDR, MDM, পোস্টার', t: ['EPP ও EDR', 'MDM ও অ্যাসেট ইনভেন্টরি', 'পোস্টার অ্যাসেসমেন্ট', 'Secure Client ও Malware Analytics', 'অ্যান্টিম্যালওয়্যার', 'Email Threat Defense'] },
      { n: '6.0 Network Access, Visibility, and Enforcement', w: 15, b: 'ISE, 802.1X/MAB, CoA, XDR, Duo', t: ['গেস্ট, প্রোফাইলিং, পোস্টার, BYOD', '802.1X ও MAB (ISE)', 'Change of Authorization', 'ডেটা এক্সফিলট্রেশন', 'XDR, SIEM/SOAR', 'Duo', 'Splunk অর্কেস্ট্রেশন'] }
    ],
    conc: ['300-710 SNCF — ফায়ারওয়াল (FTD)', '300-715 SISE — ISE', '300-740 SSCA — ক্লাউড অ্যাক্সেস (আগের SCAZT)', '300-745 SDSI — সিকিউরিটি ডিজাইন'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-701-SCOR-v2.0.pdf'
  },
  'ccnp-cyber': {
    name: 'CCNP Cybersecurity (আগের CyberOps Professional)', code: '350-201 CBRCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'নেই — SIEM/SOAR ল্যাব লাগবে', ver: 'v1.2',
    about: 'সিনিয়র SOC/ইনসিডেন্ট রেসপন্ডার: প্লেবুক, থ্রেট ইন্টেলিজেন্স, ম্যালওয়্যার অ্যানালিসিস, SOAR অটোমেশন।',
    domains: [
      { n: '1.0 Fundamentals', w: 20, b: 'প্লেবুক, কমপ্লায়েন্স, IR ওয়ার্কফ্লো', t: ['প্লেবুক ও টুল', 'কমপ্লায়েন্স স্ট্যান্ডার্ড', 'সাইবার ইন্স্যুরেন্স', 'রিস্ক অ্যানালিসিস', 'IR ওয়ার্কফ্লো ও মেট্রিক্স', 'IaaS/PaaS সিকিউরিটি অপারেশন'] },
      { n: '2.0 Techniques', w: 30, b: 'হার্ডেনিং, DLP, SIEM, UEBA, TTP', t: ['AI ডেটা অ্যানালিটিক্স', 'ইমেজ হার্ডেনিং ও প্যাচিং', 'সেগমেন্টেশন', 'DevSecOps', 'থ্রেট ইন্টেলিজেন্স প্ল্যাটফর্ম', 'DLP', 'SIEM, SOAR, ড্যাশবোর্ড', 'UEBA', 'PCAP বিশ্লেষণ; ডিটেকশন রুল', 'আক্রমণকারীর TTP'] },
      { n: '3.0 Processes', w: 30, b: 'থ্রেট মডেল, ম্যালওয়্যার অ্যানালিসিস, IOC', t: ['থ্রেট মডেলিং', 'তদন্তের ধাপ', 'স্ট্যাটিক/ডায়নামিক ম্যালওয়্যার অ্যানালিসিস', 'AI ট্রাফিক অ্যানালিসিস', 'এন্ডপয়েন্ট তদন্ত', 'IOC/IOA', 'CVSS দিয়ে ট্রায়াজ'] },
      { n: '4.0 Automation', w: 20, b: 'SOAR, Python, API, CI/CD', t: ['SOAR', 'Python স্ক্রিপ্ট পড়া ও বদলানো', 'JSON/XML/CSV', 'API লিমিট ও রেসপন্স কোড', 'Bash', 'CI/CD, DevOps, IaC'] }
    ],
    conc: ['300-215 CBRFIR — ফরেনসিক ও ইনসিডেন্ট রেসপন্স (নাম/কোড cisco.com-এ মিলিয়ে নিন)'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-201-CBRCOR-v1.2_02July2025.pdf'
  },
  'ccnp-auto': {
    name: 'CCNP Automation (আগের DevNet Professional)', code: '350-901 AUTOCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'নেই — CML, GitLab, Docker লাগবে', ver: 'v2.0',
    about: 'Ansible, Terraform, RESTCONF আর Python দিয়ে নেটওয়ার্ক অটোমেশন; GitLab CI/CD; আর MCP সার্ভার ও LLM এজেন্ট তৈরি।',
    domains: [
      { n: '1. Network Automation', w: 30, b: 'Ansible, Terraform, RESTCONF, Python', t: ['VLAN, OSPF, ইন্টারফেস, ACL-এর জন্য Ansible', 'একই কাজ Terraform দিয়ে', 'YANG থেকে RESTCONF সলিউশন', 'Python সলিউশন', 'IaC বনাম লো-কোড বনাম কাস্টম অ্যাপ', 'পেজিনেশন, রেট লিমিট, এরর হ্যান্ডলিং'] },
      { n: '2. Infrastructure as Code', w: 30, b: 'Git, GitLab CI, CML, Docker Compose', t: ['Git squash, cherry-pick, reset, revert', 'GitLab CE পাইপলাইন তৈরি ও ডিবাগ', 'CML দিয়ে টেস্ট', 'Docker Compose পড়া', 'Source of truth', 'YANG থেকে YAML/JSON কনফিগ'] },
      { n: '3. Operations', w: 20, b: 'টেলিমেট্রি, লগিং, pyATS, TLS', t: ['মডেল-ড্রিভেন টেলিমেট্রি', 'লগিং কৌশল', 'লগ দেখে সমস্যা খোঁজা', 'pyATS দিয়ে যাচাই', 'CA-সাইনড সার্টিফিকেট', 'সিকিউর কোডিং'] },
      { n: '4. AI in Automation', w: 20, b: 'MCP সার্ভার, LLM এজেন্ট', t: ['AI-সহায়ক কোডিংয়ের সুবিধা ও ঝুঁকি', 'AI সলিউশনের সিকিউরিটি ঝুঁকি', 'Python FastMCP দিয়ে MCP সার্ভার', 'LLM কনভারসেশনাল এজেন্ট', 'AI সুপারিশের নির্ভুলতা যাচাই'] }
    ],
    conc: ['300-435 ENAUTO', '300-635 DCNAUTO (v2.0) এবং অন্যান্য অটোমেশন কনসেন্ট্রেশন — বর্তমান তালিকা cisco.com-এ দেখুন'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/350-901-AUTOCOR-v2.0-7-9-2025.pdf'
  },
  'ccnp-dc': {
    name: 'CCNP Data Center', code: '350-601 DCCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'নেই — Nexus 9000v (CML), UCS প্ল্যাটফর্ম এমুলেটর', ver: 'v1.2',
    about: 'ডেটা সেন্টার: Nexus/NX-OS, vPC, VXLAN EVPN, ACI, UCS, Fibre Channel স্টোরেজ, অটোমেশন ও AI।',
    domains: [
      { n: '1.0 Network', w: 25, b: 'OSPF, MP-BGP, PIM, FHRP, vPC, VXLAN EVPN, ACI', t: ['OSPFv2/v3, MP-BGP, PIM, FHRP', 'RSTP, LACP, vPC', 'VXLAN EVPN ওভারলে', 'ACI ধারণা', 'ক্লাউড ও AI ওয়ার্কলোডের নেটওয়ার্ক'] },
      { n: '2.0 Compute', w: 25, b: 'UCS, Intersight', t: ['UCS আর্কিটেকচার', 'সার্ভিস প্রোফাইল', 'Intersight', 'হাইপারভাইজার ইন্টিগ্রেশন'] },
      { n: '3.0 Storage Network', w: 20, b: 'Fibre Channel, FCoE, zoning', t: ['FC ও FCoE', 'VSAN ও zoning', 'NPV/NPIV', 'স্টোরেজ প্রোটোকল'] },
      { n: '4.0 Automation and Artificial Intelligence', w: 15, b: 'API, Ansible, Python, AI মনিটরিং', t: ['NX-OS প্রোগ্রামেবিলিটি', 'Ansible/Terraform', 'Python', 'AI-ভিত্তিক অপারেশন'] },
      { n: '5.0 Security', w: 15, b: 'AAA, RBAC, ACI contract', t: ['AAA ও RBAC', 'ACL ও কন্ট্র্যাক্ট', 'ফার্স্ট-হপ সিকিউরিটি', 'স্টোরেজ সিকিউরিটি'] }
    ],
    conc: ['300-610 DCID — ডিজাইন', '300-615 DCIT — ট্রাবলশুটিং', '300-620 DCACI — ACI', '300-635 DCNAUTO — অটোমেশন'],
    note: 'ডোমেইন ও ওজন অফিসিয়াল v1.2 অনুযায়ী; টপিক লাইনগুলো মূল বিষয়ের সারসংক্ষেপ — পূর্ণ তালিকা Cisco PDF-এ।'
  },
  'ccnp-sp': {
    name: 'CCNP Service Provider', code: '350-501 SPCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'নেই — IOS XRv / XRd (CML/EVE-NG)',
    ver: 'v1.1',
    about: 'ISP/টেলকো নেটওয়ার্ক: IS-IS, BGP, MPLS, Segment Routing, L2/L3 VPN, মাল্টিকাস্ট, QoS, অটোমেশন।',
    domains: [
      { n: '1. Architecture', w: 15, b: 'SP কোর/ট্রান্সপোর্ট/মোবাইল, IOS XR, NFV, QoS, প্লেন সিকিউরিটি', t: ['Metro Ethernet, MPLS, SR, SRv6, xPON, O-RAN', 'IOS, IOS XE, IOS XR', 'NFV ও কন্টেইনার', 'MPLS QoS মডেল', 'CoPP/LPTS, BGP সিকিউরিটি, uRPF, RTBH'] },
      { n: '2. Networking', w: 30, b: 'IS-IS, OSPF, BGP, রুট পলিসি, IPv6 ট্রানজিশন, HA', t: ['IS-IS (IPv4/IPv6)', 'OSPFv2/v3 মাল্টি-এরিয়া', 'BGP best-path, add-path, PIC', 'route-map/RPL', 'NAT64, CGNAT, DS-Lite', 'NSF, NSR, BFD'] },
      { n: '3. MPLS and Segment Routing', w: 20, b: 'LDP, TE, RSVP, SR-TE, TI-LFA', t: ['LDP ও MPLS OAM', 'RSVP-TE ও FRR', 'SR, SR-TE, TI-LFA, Flex-Algo, SRv6'] },
      { n: '4. Services', w: 20, b: 'L3VPN, EVPN, L2VPN, মাল্টিকাস্ট, QoS', t: ['EVPN, Inter-AS, CSC, mVPN', 'E-Line/E-LAN, 802.1ad/ah', 'L3VPN', 'PIM, IGMP, MLD', 'পলিসিং, শেপিং'] },
      { n: '5. Automation and Assurance', w: 15, b: 'NSO, YANG, gNMI, NetFlow, SNMP', t: ['প্রোগ্রামেবল API', 'NSO', 'YANG', 'Ansible/Terraform', 'সিকিউর ZTP', 'gRPC/gNMI টেলিমেট্রি', 'NetFlow/IPFIX, NETCONF/RESTCONF, SNMP'] }
    ]
  },
  'ccnp-collab': {
    name: 'CCNP Collaboration', code: '350-801 CLCOR (core)', price: 'Core $400', dur: '১২০ মিনিট', pt: 'নেই — CUCM ল্যাব / Webex ট্রায়াল', ver: 'v2.0 (৩ ফেব্রুয়ারি ২০২৬ থেকে)',
    about: 'ভয়েস/ভিডিও: CUCM কল রাউটিং, Webex Calling, ভয়েস গেটওয়ে/CUBE, হাইব্রিড ক্লাউড, QoS।',
    domains: [
      { n: '1.0 Infrastructure and Design', w: 15, b: 'অন-প্রেম/হাইব্রিড/ক্লাউড ডিজাইন, Expressway, CUBE', t: ['ডিজাইন এলিমেন্ট', 'Expressway ও CUBE', 'CUCM আপগ্রেড', 'SSO, সার্টিফিকেট, SRTP ট্রাবলশুট', 'DNS/NTP/LDAP/DHCP'] },
      { n: '2.0 Protocols and Endpoints', w: 10, b: 'SIP, এন্ডপয়েন্ট রেজিস্ট্রেশন', t: ['এন্ডপয়েন্ট ডিপ্লয়মেন্ট', 'SIP কল ফ্লো, SDP, DTMF', 'রেজিস্ট্রেশন ট্রাবলশুট'] },
      { n: '3.0 On-Premises Call Control', w: 30, b: 'CUCM ডায়াল প্ল্যান, Unity Connection', t: ['CUCM কল রাউটিং', 'টোল ফ্রড প্রতিরোধ', 'Route pattern, partition, CSS, time-of-day', 'ডায়াল প্ল্যান ট্রাবলশুট', 'CUCM API', 'Unity Connection', 'LDAP sync'] },
      { n: '4.0 Voice Gateways and SBC', w: 10, b: 'dial-peer, translation rule', t: ['গেটওয়ে/SBC কনফিগ', 'IOS XE ডায়াল প্ল্যান', 'মিডিয়া রিসোর্স'] },
      { n: '5.0 Cloud and Hybrid Services', w: 25, b: 'Webex Calling, Meetings, Control Hub', t: ['Webex Suite', 'Webex Calling রাউটিং ও কনফিগ', 'ক্লাউড মিটিং ও মেসেজিং', 'API ও webhook', 'Control Hub, SCIM', 'Cloud Connected UC, Hybrid Services'] },
      { n: '6.0 Media and QoS', w: 10, b: 'অডিও/ভিডিও কোয়ালিটি, LLQ', t: ['one-way/choppy অডিও ট্রাবলশুট', 'ওয়্যারড/ওয়্যারলেস QoS', 'ট্রাস্ট বাউন্ডারি', 'LLQ: class-map, policy-map'] }
    ],
    conc: ['300-815 CLACC — অ্যাডভান্সড কল কন্ট্রোল', '300-820 CLHCT — হাইব্রিড/ক্লাউড', '300-830 CLCCE — কন্টাক্ট সেন্টার', 'নতুন Cloud Customer Experience ও Cloud Hybrid স্পেশালিস্ট এক্সাম'],
    src: 'https://learningcontent.cisco.com/documents/marketing/exam-topics/new-350-801-CLCOR-v2.0.pdf'
  },

  'ccie': {
    name: 'CCIE (Expert)', code: 'Core (350-xxx) + ৮ ঘণ্টার ল্যাব', price: 'ল্যাব ফি অঞ্চলভেদে', dur: '৮ ঘণ্টা ল্যাব', pt: 'নেই — CCIE Practice Labs / CML',
    about: 'প্রতিটা ট্র্যাকের CCNP core এক্সামই CCIE-র qualifying এক্সাম। তারপর ৮ ঘণ্টার প্র্যাক্টিক্যাল ল্যাব (Design → Deploy → Operate → Optimize)। ২০২৬-২৭ থেকে ল্যাবে AI টুল যুক্ত হচ্ছে।',
    domains: [
      { n: 'ট্র্যাকসমূহ', b: 'core এক্সাম → ল্যাব', t: ['CCIE Enterprise Infrastructure — ENCOR', 'CCIE Wireless — WLCOR', 'CCIE Security — SCOR', 'CCIE Data Center — DCCOR', 'CCIE Service Provider — SPCOR', 'CCIE Collaboration — CLCOR', 'CCIE Automation (আগের DevNet Expert) — AUTOCOR'] }
    ]
  },
  'ccde': {
    name: 'CCDE (Design Expert)', code: '400-007 written + practical', price: 'অঞ্চলভেদে', dur: 'প্র্যাক্টিক্যাল ৮ ঘণ্টা', pt: 'নেই — ডিজাইন কেস স্টাডি',
    about: 'কনফিগ নয়, ডিজাইন সিদ্ধান্ত। প্র্যাক্টিক্যালে একটা এলেকটিভ বেছে নিতে হয়।',
    domains: [
      { n: 'এলেকটিভ', b: 'প্র্যাক্টিক্যালের জন্য একটা', t: ['AI Infrastructure', 'Large Scale Networks', 'On-Prem and Cloud Services', 'Workforce Mobility'] }
    ]
  }
};
