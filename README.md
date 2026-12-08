# Networking Hub — Cisco সার্টিফিকেশন ও 3D নেটওয়ার্কিং একাডেমি

বাংলায় একটা ইন্টারঅ্যাকটিভ স্টাডি সাইট: Cisco-র সব সার্টিফিকেশনের সিলেবাস, ধাপে ধাপে Packet Tracer ল্যাব, আর এগারোটা 3D মডিউল — নেটওয়ার্কের ভেতর, সাবনেটিং, প্রোটোকল, নিরাপত্তা, Linux, এথিক্যাল হ্যাকিং, ওয়েব সিকিউরিটি, ব্লু টিম, প্রাইভেসি ও ক্লাউড।

## কী আছে

| পেজ | বিষয় |
|---|---|
| [`index.html`](index.html) | **সার্টিফিকেশন ল্যাব হাব** — CCST থেকে CCIE/CCDE পর্যন্ত সিলেবাস, ৩৬টা ল্যাব, 3D টপোলজি, ১৬ সপ্তাহের প্ল্যান |
| [`academy/osi/`](academy/osi/index.html) | **মডিউল ১: প্যাকেটের যাত্রা** — OSI/TCP-IP লেয়ার বাই লেয়ার, হেডার X-ray, ৭টা ট্রাবলশুটিং দৃশ্য, সিগন্যাল ল্যাব |
| [`academy/subnet/`](academy/subnet/index.html) | **মডিউল ২: IP, সাবনেটিং ও VLSM** — 3D VLSM প্ল্যানার, ক্যালকুলেটর, সামারাইজেশন, IPv6, প্র্যাকটিস ড্রিল |
| [`academy/proto/`](academy/proto/index.html) | **মডিউল ৩: প্রোটোকল ভেতর থেকে** — ARP, DHCP, DNS, ICMP, HTTPS, SMTP, IMAP, SSH, FTP, NTP, SNMP, Syslog |
| [`academy/security/`](academy/security/index.html) | **মডিউল ৪: আক্রমণ, প্রতিরোধ ও ফায়ারওয়াল** — ১৫টা আক্রমণ ও প্রতিরোধ কনফিগ, DMZ, NGFW, হার্ডেনিং |
| [`academy/projects/`](academy/projects/index.html) | **মডিউল ৫: রিয়েল প্রজেক্ট ও টুল** — ৮টা প্রজেক্ট, ১৬ GB ল্যাব সেটআপ, MOP, পথনকশা |
| [`academy/linux/`](academy/linux/index.html) | **মডিউল ৬: Linux ও Python** — সার্ভারের ভেতরে 3D, ব্রাউজারে টার্মিনাল ল্যাব ও চ্যালেঞ্জ, পারমিশন, Bash ও Python স্ক্রিপ্ট |
| [`academy/hacking/`](academy/hacking/index.html) | **মডিউল ৭: এথিক্যাল হ্যাকিং** — পেনটেস্টের ধাপ 3D-তে, আইন ও স্কোপ, CVSS ক্যালকুলেটর, MITRE ATT&CK, রিপোর্ট টেমপ্লেট, বৈধ ল্যাব |
| [`academy/websec/`](academy/websec/index.html) | **মডিউল ৮: ওয়েব সিকিউরিটি** — OWASP Top 10:2025 3D-তে, দুর্বল বনাম নিরাপদ কোড, হেডার চেকার, ইনজেকশন বোঝা, Burp ও Juice Shop ল্যাব |
| [`academy/blueteam/`](academy/blueteam/index.html) | **মডিউল ৯: Active Directory ও ব্লু টিম** — Kerberos/NTLM/GPO-র ভেতর 3D-তে, AD আক্রমণ ডিফেন্ডারের চোখে, ইভেন্ট আইডি, Sysmon+Wazuh, Sigma রুল, ট্রায়াজ, IR প্লেবুক, ফরেনসিক |
| [`academy/privacy/`](academy/privacy/index.html) | **মডিউল ১০: প্রাইভেসি ও OPSEC** — কে কী দেখে (HTTP, HTTPS, DoH, VPN, Tor, E2E) 3D-তে, থ্রেট মডেল, চেকলিস্ট, প্রতিষ্ঠানের প্রাইভেসি, বাংলাদেশের ব্যক্তিগত তথ্য সুরক্ষা আইন, পেশাজীবীর OPSEC |
| [`academy/cloud/`](academy/cloud/index.html) | **মডিউল ১১: ক্লাউড নেটওয়ার্কিং** — AWS VPC 3D-তে (IGW, NAT, ALB, এন্ডপয়েন্ট, VPN), Azure/GCP তুলনা, CIDR প্ল্যানার, SG বনাম NACL সিমুলেটর, খরচের ফাঁদ, Terraform, হাইব্রিড |

## চালানো

কোনো বিল্ড লাগে না — পুরোটা স্ট্যাটিক HTML/JS।

- **লোকালি:** ফোল্ডারে `python3 -m http.server 8000` চালিয়ে ব্রাউজারে `http://localhost:8000` খুলুন (বা সরাসরি `index.html` ডাবল-ক্লিক)।
- **অনলাইনে (GitHub Pages):** Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save।

3D দৃশ্যের জন্য ইন্টারনেট লাগে (three.js ও ফন্ট CDN থেকে আসে)। WebGL না থাকলে নিজে থেকেই ২D দৃশ্য দেখায়।

## গঠন

```
index.html, app.js, data-certs.js, data-labs.js   ← সার্টিফিকেশন হাব
academy/shared/   net3d.js (3D ইঞ্জিন + স্টেপার), ui.js, common.css
academy/<module>/ index.html + page.js
```

## নোট

- সিলেবাস ডিসেম্বর ২০২৬-এ Cisco-র অফিসিয়াল exam topics থেকে মেলানো। পরীক্ষা বুক করার আগে cisco.com-এ সর্বশেষ সংস্করণ দেখে নিন।
- কনফিগ ও কমান্ড শেখার জন্য — প্রোডাকশনে বসানোর আগে নিজের ল্যাবে পরীক্ষা করুন।
- নিরাপত্তা অংশের আক্রমণ শুধু নিজের বিচ্ছিন্ন ল্যাবে; অনুমতি ছাড়া অন্যের নেটওয়ার্কে নয়।
- এটা অনানুষ্ঠানিক শিক্ষা উপকরণ, Cisco-র সাথে যুক্ত নয়।
