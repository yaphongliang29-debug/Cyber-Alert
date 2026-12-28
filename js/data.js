const STORAGE_KEYS = {
  ALERTS: "cyberguard_alerts_v2",
  ANNOUNCEMENT: "cyberguard_announcement_v2",
  ATTACKS: "cyberguard_attacks_v2",
  MALWARE: "cyberguard_malware_v1",
  AGENCIES: "cyberguard_agencies_v1",
  SESSION: "cyberguard_admin_logged_in",
};

const DEFAULT_ANNOUNCEMENT =
  "ALERT: Fake bank points SMS, phishing emails & WhatsApp .APK scams are rising in Malaysia. Do not click links or install APK files! Scammed? Call NSRC 997 immediately.";

const DEFAULT_ALERTS = [
  {
    id: "alert-email-phishing-maybank",
    title: "Fake Maybank Security Policy & Account Lock Email",
    category: "phishing",
    riskLevel: "High",
    image: "images/scam-email-phishing.jpeg",
    indicator: "security@maybank-verify-my[.]com | 72-hour lock threat",
    description:
      "Scammers send fake emails claiming Maybank updated its security policy and your account will be blocked (transfer/withdrawal/payment) unless you verify within 72 hours. Do not click the Login button or suspicious links—always access your bank directly via the official app or website.",
    createdAt: "2026-12-27",
  },
  {
    id: "alert-1",
    title: "Fake Bank Reward Points Phishing SMS",
    category: "phishing",
    riskLevel: "High",
    image: "images/scam-phishing.jpg",
    indicator: "https://maybank2u-reward-my[.]xyz/claim",
    description:
      "Scammers spoof official bank sender IDs claiming reward points are expiring. Clicking the link opens a fake login page designed to steal credentials and TAC/OTP codes.",
    createdAt: "2026-12-20",
  },
  {
    id: "alert-2",
    title: "WhatsApp Fake Wedding Invite / Parcel APK Trojan",
    category: "fake-apk",
    riskLevel: "High",
    image: "images/scam-apk.jpg",
    indicator: "Wedding_Invitation_2026.apk",
    description:
      "Unknown numbers send malicious .apk files disguised as e-invitations or courier receipts. Once installed, the trojan intercepts SMS OTPs and drains bank accounts.",
    createdAt: "2026-12-22",
  },
  {
    id: "alert-3",
    title: "Fake Police & Tax Agency (LHDN) Phone Scam",
    category: "impersonation",
    riskLevel: "High",
    image: "images/scam-police.jpg",
    indicator: "+60 17-XXXX-XXXX (Spoofed Call)",
    description:
      "Callers claim victims are linked to money laundering or unpaid taxes, then demand transfers into a fake 'safe account'. Real authorities never ask for money over the phone.",
    createdAt: "2026-12-24",
  },
  {
    id: "alert-4",
    title: "High-Return Crypto & AI Copy-Trading Group",
    category: "investment",
    riskLevel: "Medium",
    image: "images/scam-invest.jpg",
    indicator: "https://vip-profit-ai-my[.]top",
    description:
      "Social media ads promise guaranteed 10% daily returns. Small early withdrawals build false trust before scammers lock the account after a large deposit.",
    createdAt: "2026-12-25",
  },
];

const DEFAULT_ATTACKS = [
  {
    id: "attack-binance-2026",
    title: "Binance $6.3B Crypto Heist",
    tag: "Supply Chain / Zero-Day",
    yearRegion: "Oct 2026 - Global",
    image: "images/attack-solarwinds.jpg",
    description:
      "The largest cryptocurrency theft in history. Attributed by the FBI to North Korea-linked group TraderTraitor, which targeted software engineers via social engineering and zero-day malware. Binance froze $3B and committed to covering user losses.",
    lesson: "Enforce hardware-backed MFA and strict endpoint isolation for engineers",
  },
  {
    id: "attack-woolworths-2026",
    title: "Woolworths Group Cyberattacks",
    tag: "Data Breach",
    yearRegion: "Dec 2026 - Australia",
    image: "images/attack-wannacry.jpg",
    description:
      "Two consecutive attacks within a week forced Australia's largest supermarket chain to temporarily suspend online shopping and exposed personal records of roughly 14 million customers.",
    lesson: "Segment e-commerce systems and maintain rapid incident response playbooks",
  },
  {
    id: "attack-changi-2026",
    title: "Changi Airport Group Data Breach",
    tag: "Data Breach",
    yearRegion: "Dec 2026 - Singapore",
    image: "images/attack-solarwinds.jpg",
    description:
      "Singapore's airport operator reported unauthorized access resulting in the theft of personal data belonging to 1.7 million passengers.",
    lesson: "Minimize sensitive data retention and monitor third-party vendor access",
  },
  {
    id: "attack-nitori-2026",
    title: "Nitori Holdings Data Breach",
    tag: "Data Breach",
    yearRegion: "Nov 2026 - Japan",
    image: "images/attack-wannacry.jpg",
    description:
      "Unauthorized access to Nitori's systems potentially exposed up to 37.62 million personal information records (excluding passwords and credit card numbers).",
    lesson: "Enforce least-privilege access controls and continuous anomaly detection",
  },
  {
    id: "attack-eu-fridge-2026",
    title: "European Supermarket Refrigeration Attacks",
    tag: "OT / IoT Attack",
    yearRegion: "Oct–Nov 2026 - Europe",
    image: "images/attack-solarwinds.jpg",
    description:
      "Hackers manipulated internet-exposed refrigeration controllers across 700 French sites and stores in nine other European countries, raising temperatures up to 50°C and spoiling food stock.",
    lesson: "Never expose industrial OT/IoT control panels directly to the public internet",
  },
  {
    id: "attack-asos-2026",
    title: "ASOS Customer Data Breach",
    tag: "Extortion / Breach",
    yearRegion: "Oct 2026 - UK / Global",
    image: "images/attack-wannacry.jpg",
    description:
      "Threat actors breached customer account data and sent a rogue push notification directly to mobile app users threatening to leak their information.",
    lesson: "Protect notification APIs and audit customer database access logs",
  },
  {
    id: "attack-change-health-2024",
    title: "Change Healthcare Ransomware",
    tag: "Ransomware",
    yearRegion: "Feb 2024 - United States",
    image: "images/attack-wannacry.jpg",
    description:
      "A ransomware attack on a major healthcare clearinghouse disrupted national medical claims for weeks and exposed sensitive data of 192.7 million individuals.",
    lesson: "Enforce MFA on all remote access portals and test offline recovery plans",
  },
  {
    id: "attack-colonial-2021",
    title: "Colonial Pipeline Ransomware",
    tag: "Critical Infrastructure",
    yearRegion: "May 2021 - United States",
    image: "images/attack-wannacry.jpg",
    description:
      "A single compromised legacy VPN password without MFA allowed attackers to shut down a major U.S. fuel pipeline for days, disrupting fuel supplies across the East Coast.",
    lesson: "Eliminate unused accounts and require MFA on every VPN gateway",
  },
  {
    id: "attack-solarwinds-2020",
    title: "SolarWinds Supply Chain Attack",
    tag: "Supply Chain",
    yearRegion: "2020 - US / Global",
    image: "images/attack-solarwinds.jpg",
    description:
      "Attackers breached a software vendor build server and injected the SUNBURST backdoor into legitimate updates, silently compromising major government agencies and tech firms.",
    lesson: "Enforce zero-trust architecture and update integrity checks",
  },
  {
    id: "attack-equifax-2017",
    title: "Equifax Data Breach",
    tag: "Vulnerability / Breach",
    yearRegion: "Sep 2017 - United States",
    image: "images/attack-solarwinds.jpg",
    description:
      "An unpatched Apache Struts web flaw exposed personal records of 147 million people, resulting in up to $700 million in FTC settlement costs.",
    lesson: "Run automated vulnerability scanning and patch critical CVEs immediately",
  },
  {
    id: "attack-notpetya-2017",
    title: "NotPetya Wiper Attack",
    tag: "Wiper Malware",
    yearRegion: "Jun 2017 - Global",
    image: "images/attack-wannacry.jpg",
    description:
      "Disguised as ransomware, this destructive wiper spread via compromised accounting software updates and caused massive global shipping (Maersk) and corporate disruptions.",
    lesson: "Maintain immutable offline backups and isolate corporate subnets",
  },
  {
    id: "attack-wannacry-2017",
    title: "WannaCry Ransomware Outbreak",
    tag: "Ransomware / Worm",
    yearRegion: "2017 - Global",
    image: "images/attack-wannacry.jpg",
    description:
      "Exploited the Windows EternalBlue vulnerability to infect hospitals, enterprises, and government computers across over 150 countries, encrypting files and demanding Bitcoin ransoms.",
    lesson: "Apply security patches promptly and maintain offline backups",
  },
  {
    id: "attack-yahoo-2013",
    title: "Yahoo Data Breach",
    tag: "Data Breach",
    yearRegion: "2013–2014 - Global",
    image: "images/attack-solarwinds.jpg",
    description:
      "Compromised 3 billion user accounts—still the largest known account breach in history—cutting $350 million off Verizon's acquisition price.",
    lesson: "Use strong password hashing (bcrypt/Argon2) and prompt breach disclosure",
  },
];

const DEFAULT_MALWARE = [
  {
    id: "malware-1",
    title: "Ransomware",
    riskLevel: "High",
    badge: "High Risk",
    image: "images/malware-ransomware.jpg",
    description:
      "Locks or encrypts files on your device and demands cryptocurrency payment to unlock them. Commonly spread through phishing email attachments or unpatched flaws.",
  },
  {
    id: "malware-2",
    title: "Trojan Horse",
    riskLevel: "High",
    badge: "High Risk",
    image: "images/malware-trojan.jpg",
    description:
      "Disguises itself as cracked software, free games, or fake mobile apps (.APK), tricking users into installing it before stealing data or opening a backdoor.",
  },
  {
    id: "malware-3",
    title: "Network Worm",
    riskLevel: "Medium",
    badge: "Self-Spreading",
    image: "images/malware-worm.jpg",
    description:
      "Requires no user click. Once connected to a local network or the internet, it automatically replicates and spreads to vulnerable devices.",
  },
  {
    id: "malware-4",
    title: "Spyware / Keylogger",
    riskLevel: "Medium",
    badge: "Privacy Threat",
    image: "images/malware-spyware.jpg",
    description:
      "Runs silently in the background to record keystrokes, passwords, screenshots, and webcam activity, sending private data back to attackers.",
  },
];

const DEFAULT_AGENCIES = [
  {
    id: "agency-1",
    name: "NSRC 997 (National Scam Response Centre)",
    badge: "24/7 Emergency Hotline",
    isHigh: true,
    description:
      "If you were scammed within the last 24 hours, call 997 immediately so banks and police can attempt to trace and freeze transferred funds.",
    buttonText: "View Official Guide",
    url: "https://www.malaysia.gov.my/en/topics/nsrc-997-hotline",
  },
  {
    id: "agency-2",
    name: "SemakMule (PDRM Mule Account Checker)",
    badge: "Check Before Transfer",
    isHigh: false,
    description:
      "Before transferring money to a stranger, check their bank account number, phone number, or company name against police scam reports.",
    buttonText: "Open SemakMule",
    url: "https://semakmule.rmp.gov.my/",
  },
  {
    id: "agency-3",
    name: "MyCERT / Cyber999",
    badge: "Incident Reporting",
    isHigh: false,
    description:
      "Report hacking, phishing sites, ransomware, or data breaches. Hotline: 1-300-88-2999 (24/7: +6019-266-5850).",
    buttonText: "Visit Cyber999",
    url: "https://www.mycert.org.my/cyber999",
  },
  {
    id: "agency-4",
    name: "NACSA (National Cyber Security Agency)",
    badge: "National Authority",
    isHigh: false,
    description:
      "Malaysia's lead agency coordinating national cybersecurity policy, regulation, and critical information infrastructure protection.",
    buttonText: "Visit NACSA",
    url: "https://www.nacsa.gov.my/",
  },
  {
    id: "agency-5",
    name: "Malaysia.gov.my CyberSafety",
    badge: "Government Portal",
    isHigh: false,
    description:
      "Central government gateway listing official cybersecurity services, public advisories, and victim assistance resources.",
    buttonText: "Open Portal",
    url: "https://www.malaysia.gov.my/en/categories/safety-and-community/cybersecurity",
  },
];

const CATEGORY_LABELS_EN = {
  phishing: "Phishing SMS / Email",
  "fake-apk": "Fake APK",
  impersonation: "Impersonation",
  investment: "Investment Scam",
};

function getCategoryLabel(category) {
  return CATEGORY_LABELS_EN[category] || category;
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(url) {
  const raw = String(url ?? "").trim();
  return /^https?:\/\//i.test(raw) ? raw : "#";
}

function sanitizeImagePath(path, category) {
  const fallbackMap = {
    phishing: "images/scam-phishing.jpg",
    "fake-apk": "images/scam-apk.jpg",
    impersonation: "images/scam-police.jpg",
    investment: "images/scam-invest.jpg",
    attack: "images/attack-wannacry.jpg",
    malware: "images/malware-trojan.jpg",
  };
  const raw = String(path ?? "").trim();
  if (!raw) return fallbackMap[category] || "images/scam-email-phishing.jpeg";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^images\/[a-zA-Z0-9._-]+$/.test(raw)) return raw;
  return fallbackMap[category] || "images/scam-email-phishing.jpeg";
}

function readList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [...fallback];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...fallback];
  } catch {
    return [...fallback];
  }
}

function writeList(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function getAnnouncement() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENT) || DEFAULT_ANNOUNCEMENT;
  } catch {
    return DEFAULT_ANNOUNCEMENT;
  }
}

function saveAnnouncement(text) {
  localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENT, String(text ?? "").trim());
}

function getAlerts() {
  return readList(STORAGE_KEYS.ALERTS, DEFAULT_ALERTS);
}

function saveAlerts(items) {
  writeList(STORAGE_KEYS.ALERTS, items);
}

function getAttacks() {
  return readList(STORAGE_KEYS.ATTACKS, DEFAULT_ATTACKS);
}

function saveAttacks(items) {
  writeList(STORAGE_KEYS.ATTACKS, items);
}

function getMalware() {
  return readList(STORAGE_KEYS.MALWARE, DEFAULT_MALWARE);
}

function saveMalware(items) {
  writeList(STORAGE_KEYS.MALWARE, items);
}

function getAgencies() {
  return readList(STORAGE_KEYS.AGENCIES, DEFAULT_AGENCIES);
}

function saveAgencies(items) {
  writeList(STORAGE_KEYS.AGENCIES, items);
}

function resetDemoData() {
  saveAnnouncement(DEFAULT_ANNOUNCEMENT);
  saveAlerts([...DEFAULT_ALERTS]);
  saveAttacks([...DEFAULT_ATTACKS]);
  saveMalware([...DEFAULT_MALWARE]);
  saveAgencies([...DEFAULT_AGENCIES]);
}

const COMMON_SCAMS = [
  {
    type: "Phishing",
    howItWorks: "Fake emails, websites, or messages impersonating trusted institutions to steal logins, banking credentials, or card details.",
    example: "Fake bank emails or cloned university/portal login pages; phishing dominates fraud reports to MyCERT/Cyber999.",
    risk: "High"
  },
  {
    type: "Smishing & Vishing",
    howItWorks: "Phishing via SMS (smishing) or voice calls (vishing).",
    example: "Fake courier SMS (e.g., J&T, Pos Malaysia) with malicious links, or automated calls claiming overdue tax/legal action.",
    risk: "High"
  },
  {
    type: "Quishing (QR Code Phishing)",
    howItWorks: "Replacing legitimate QR codes with malicious ones that redirect to fake payment or login pages.",
    example: "Tampered QR stickers in public areas, parking lots, or phishing emails targeting e-wallet/banking users.",
    risk: "Medium"
  },
  {
    type: "Impersonation & Job Scams",
    howItWorks: "Scammers pose as authorities (police, banks, court), recruiters, or loved ones to coerce money transfers.",
    example: "\"Macau\" style threat calls, or Telegram/WhatsApp part-time task scams promising quick commissions.",
    risk: "High"
  },
  {
    type: "E-Commerce & Parcel Scams",
    howItWorks: "Fake online sellers or bogus delivery fee notices that vanish once payment is sent.",
    example: "Underpriced concert tickets or gadgets on social media where the seller deletes the post and blocks the buyer after transfer.",
    risk: "Medium"
  },
  {
    type: "Business Email Compromise (BEC)",
    howItWorks: "Hijacking or spoofing corporate email accounts to authorize fraudulent wire transfers or change vendor bank details.",
    example: "An attacker impersonating a company director emailing finance for an \"urgent\" invoice payment.",
    risk: "High"
  },
  {
    type: "Cyber Blackmail / Sextortion",
    howItWorks: "Threatening to leak real or edited intimate photos/videos unless the victim pays.",
    example: "Fake dating profiles luring victims into video calls to record them, or deepfake/edited images used for extortion.",
    risk: "High"
  }
];

const COMMON_CYBERATTACKS = [
  {
    type: "Data Breach",
    howItWorks: "Unauthorized access to and exfiltration of sensitive databases (personal IDs, passwords, medical or financial records).",
    impact: "Identity theft, regulatory fines, and reputational damage."
  },
  {
    type: "Ransomware Attack",
    howItWorks: "Intrusion followed by encrypting critical servers/files and demanding extortion (often paired with data-leak threats).",
    impact: "Operational shutdowns in healthcare, transport, and enterprise infrastructure."
  },
  {
    type: "DoS / DDoS (Denial-of-Service)",
    howItWorks: "Flooding a server or network with massive traffic (often via a botnet) to exhaust bandwidth or CPU resources.",
    impact: "Website or service downtime for legitimate users."
  },
  {
    type: "Man-in-the-Middle (MitM)",
    howItWorks: "Intercepting and potentially altering communication between two parties (e.g., on rogue public Wi-Fi or via ARP/DNS spoofing).",
    impact: "Stolen session tokens, credentials, and manipulated data in transit."
  },
  {
    type: "Injection Attacks (SQLi / XSS / Command Injection)",
    howItWorks: "Inserting malicious code into vulnerable web inputs or APIs to query databases, run scripts in users' browsers, or execute OS commands.",
    impact: "Database dumps, session hijacking, or full server takeover."
  },
  {
    type: "API & Supply Chain Attacks",
    howItWorks: "Exploiting poorly secured APIs or compromising a trusted third-party vendor/software update to infiltrate downstream targets.",
    impact: "Widespread lateral movement and large-scale data exposure."
  },
  {
    type: "Malicious APK / Drive-by Downloads",
    howItWorks: "Tricking mobile or desktop users into sideloading trojanized apps or visiting compromised websites that exploit browser bugs.",
    impact: "Remote device control, OTP interception, and banking fraud."
  },
  {
    type: "Website Defacement",
    howItWorks: "Breaking into a web server to alter the visual appearance of a site, often done by hacktivists.",
    impact: "Public embarrassment, loss of trust, and temporary site unavailability."
  }
];