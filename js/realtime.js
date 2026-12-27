function stripTags(html) {
  const div = document.createElement("div");
  div.innerHTML = String(html ?? "");
  return (div.textContent || div.innerText || "").trim();
}

const FALLBACK_ATTACKS = [
  {
    title: "CISA Alert: Active Exploitation of Critical Edge Network Vulnerabilities",
    description:
      "Security agencies warn organizations to patch internet-facing VPN and firewall appliances targeted by ransomware affiliates.",
    pubDate: "Recent Intel - CISA",
    link: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    tag: "Edge / VPN",
  },
  {
    title: "Supply Chain Attack Targets Open-Source CI/CD Build Pipelines",
    description:
      "Attackers compromise maintainer tokens to inject credential-stealing scripts into widely used software packages.",
    pubDate: "Recent Intel - Supply Chain",
    link: "https://thehackernews.com/",
    tag: "Supply Chain",
  },
  {
    title: "Large-Scale DDoS Botnets Leverage Unsecured IoT Devices",
    description:
      "Record-breaking HTTP/2 rapid-reset and UDP floods continue disrupting regional cloud and financial services.",
    pubDate: "Recent Intel - DDoS",
    link: "https://www.mycert.org.my/",
    tag: "DDoS",
  },
];

const FALLBACK_MALWARE = [
  {
    title: "Android Banking Trojan Uses Fake Accessibility Prompts",
    description:
      "New APK variants impersonate delivery and banking apps to intercept OTP SMS and overlay fake login screens.",
    pubDate: "Recent Intel - Mobile",
    link: "https://www.mycert.org.my/",
    tag: "Android Trojan",
  },
  {
    title: "InfoStealer Malware Spread via Fake Browser Update Pop-ups",
    description:
      "Compromised websites display fake Chrome/Edge update banners delivering password-harvesting binaries.",
    pubDate: "Recent Intel - InfoStealer",
    link: "https://thehackernews.com/",
    tag: "InfoStealer",
  },
  {
    title: "Ransomware-as-a-Service Groups Shift to Data Extortion",
    description:
      "Threat actors increasingly exfiltrate sensitive databases first and threaten public leaks even without encrypting files.",
    pubDate: "Recent Intel - Ransomware",
    link: "https://www.cisa.gov/",
    tag: "Ransomware",
  },
];

function renderFeedCards(gridEl, items) {
  gridEl.innerHTML = items
    .slice(0, 6)
    .map((item) => {
      const title = escapeHTML(item.title);
      const desc = escapeHTML(stripTags(item.description).slice(0, 140)) + "...";
      const date = escapeHTML(item.pubDate || "Latest");
      const tag = escapeHTML(item.tag || "Threat Intel");
      const link = escapeHTML(sanitizeUrl(item.link));

      return `
        <article class="card">
          <div class="card-body">
            <div class="badges">
              <span class="badge high">${tag}</span>
              <span class="badge">${date}</span>
            </div>
            <h3>${title}</h3>
            <p>${desc}</p>
            <a href="${link}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Read Source Report</a>
          </div>
        </article>
      `;
    })
    .join("");
}

// 接口1: rss2json (带 no-store 防缓存)
async function fetchViaRss2Json(rssUrl, tagLabel) {
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(apiUrl, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error("rss2json failed");
    const data = await res.json();
    if (data.status !== "ok" || !Array.isArray(data.items) || !data.items.length) {
      throw new Error("Empty feed");
    }
    return data.items.slice(0, 6).map((item) => ({
      title: item.title,
      description: item.description,
      pubDate: item.pubDate ? item.pubDate.slice(0, 10) : "Latest",
      link: item.link,
      tag: tagLabel,
    }));
  } finally {
    clearTimeout(timer);
  }
}

// 接口2: allorigins 备用代理直接解析 XML
async function fetchViaXmlProxy(rssUrl, tagLabel) {
  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(proxyUrl, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error("proxy failed");
    const text = await res.text();
    const doc = new DOMParser().parseFromString(text, "text/xml");
    const nodes = Array.from(doc.querySelectorAll("item")).slice(0, 6);
    if (!nodes.length) throw new Error("No XML items");

    return nodes.map((n) => ({
      title: n.querySelector("title")?.textContent || "Untitled",
      description: n.querySelector("description")?.textContent || "",
      pubDate: (n.querySelector("pubDate")?.textContent || "Latest").slice(0, 16),
      link: n.querySelector("link")?.textContent || "#",
      tag: tagLabel,
    }));
  } finally {
    clearTimeout(timer);
  }
}

async function loadLiveFeed({ gridId, statusId, rssUrl, fallback, tagLabel }) {
  const gridEl = document.getElementById(gridId);
  const statusEl = document.getElementById(statusId);
  if (!gridEl) return;

  try {
    let items;
    try {
      items = await fetchViaRss2Json(rssUrl, tagLabel);
    } catch {
      items = await fetchViaXmlProxy(rssUrl, tagLabel);
    }
    renderFeedCards(gridEl, items);
    if (statusEl) {
      statusEl.innerHTML = `<span class="live-dot"></span>Live feed synced (${new Date().toLocaleTimeString()})`;
    }
  } catch {
    renderFeedCards(gridEl, fallback);
    if (statusEl) {
      statusEl.innerHTML = `<span class="live-dot" style="background:#fbbf24; box-shadow:0 0 8px #fbbf24;"></span>Offline or restricted network mode. Showing curated threat intelligence.`;
    }
  }
}

function initLiveFeeds() {
  loadLiveFeed({
    gridId: "liveAttacksGrid",
    statusId: "liveAttacksStatus",
    rssUrl: "https://feeds.feedburner.com/TheHackersNews",
    fallback: FALLBACK_ATTACKS,
    tagLabel: "Live Attack Intel",
  });

  loadLiveFeed({
    gridId: "liveMalwareGrid",
    statusId: "liveMalwareStatus",
    rssUrl: "https://www.bleepingcomputer.com/feed/",
    fallback: FALLBACK_MALWARE,
    tagLabel: "Live Malware News",
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initLiveFeeds();
  // 每 5 分钟自动刷新一次实时威胁情报
  setInterval(initLiveFeeds, 5 * 60 * 1000);
});