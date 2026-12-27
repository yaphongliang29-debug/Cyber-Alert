const STORAGE_KEYS = {
  ALERTS: "cyberguard_alerts_v2",
  ANNOUNCEMENT: "cyberguard_announcement_v2",
  ATTACKS: "cyberguard_attacks_v1",
  MALWARE: "cyberguard_malware_v1",
  AGENCIES: "cyberguard_agencies_v1",
  SESSION: "cyberguard_admin_logged_in",
};

const DEFAULT_ANNOUNCEMENT =
  "ALERT: Fake bank points SMS, Maybank phishing emails & WhatsApp .APK scams are rising in Malaysia. Do not click links or install APK files! Scammed? Call NSRC 997 immediately.";

const DEFAULT_ALERTS = [
  {
    id: "alert-email-phishing-maybank",
    title: "Fake Maybank Security Policy & Account Lock Email",
    category: "phishing",
    riskLevel: "High",
    image: "images/scam-email-phishing.jpg",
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
    image: "images/scam-email-phishing.jpg",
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
    id: "attack-1",
    title: "WannaCry Ransomware Outbreak",
    tag: "Ransomware",
    yearRegion: "2017 - Global",
    image: "images/attack-wannacry.jpg",
    description:
      "Exploited the Windows EternalBlue vulnerability to infect hospitals, enterprises, and government computers across over 150 countries, encrypting files and demanding Bitcoin ransoms.",
    lesson: "Apply security patches promptly and maintain offline backups",
  },
  {
    id: "attack-2",
    title: "SolarWinds Supply Chain Attack",
    tag: "Supply Chain",
    yearRegion: "2020 - US / Global",
    image: "images/attack-solarwinds.jpg",
    description:
      "Attackers breached a software vendor build server and injected the SUNBURST backdoor into legitimate updates, silently compromising major government agencies and tech firms.",
    lesson: "Enforce zero-trust architecture and update integrity checks",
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
  if (!raw) return fallbackMap[category] || "images/scam-email-phishing.jpg";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^images\/[a-zA-Z0-9._-]+$/.test(raw)) return raw;
  return fallbackMap[category] || "images/scam-email-phishing.jpg";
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