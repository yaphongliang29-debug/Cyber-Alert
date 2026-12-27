(function () {
  const RSS_FEEDS = [
    
    {
      name: "The Hacker News",
      url: "https://feeds.feedburner.com/TheHackersNews",
    },
    {
      name: "BleepingComputer",
      url: "https://www.bleepingcomputer.com/feed/",
    },
    {
      name: "SecurityWeek",
      url: "https://www.securityweek.com/feed/",
    },
    {
      name: "Dark Reading",
      url: "https://www.darkreading.com/rss.xml",
    },
    {
      name: "The Record (Recorded Future)",
      url: "https://therecord.media/feed",
    },
    {
      name: "Krebs on Security",
      url: "https://krebsonsecurity.com/feed/",
    },
    // 2. 美国网络安全官方机构 (CISA)
    {
      name: "CISA Advisories",
      url: "https://www.cisa.gov/cybersecurity-advisories/all.xml",
    },
    // 3. Google News 全网实时聚合（覆盖全球主流媒体：BBC, Reuters, 本地新闻等）
    {
      name: "Global News Wire",
      url: "https://news.google.com/rss/search?q=cyberattack+OR+ransomware+OR+data+breach+OR+cybersecurity&hl=en-US&gl=US&ceid=US:en",
    },
  ];

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = String(html || "");
    return (tmp.textContent || tmp.innerText || "").trim();
  }

  function truncate(text, maxLen = 150) {
    const clean = String(text || "").trim();
    if (clean.length <= maxLen) return clean;
    return `${clean.slice(0, maxLen).trim()}...`;
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "Latest";
    return d.toLocaleString("en-MY", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function fetchSingleFeed(feed, timeoutMs = 7000) {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(apiUrl, { signal: controller.signal, cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status !== "ok" || !Array.isArray(data.items)) return [];

      return data.items.map((item) => ({
        title: stripHtml(item.title),
        link: /^https?:\/\//i.test(item.link || "") ? item.link : "#",
        source: feed.name,
        pubDate: item.pubDate || "",
        timestamp: new Date(item.pubDate || 0).getTime() || 0,
        description: truncate(stripHtml(item.description), 150),
      }));
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchAllGlobalNews() {
    const results = await Promise.all(RSS_FEEDS.map((f) => fetchSingleFeed(f)));
    const combined = results.flat();

    // 按标题去重
    const seen = new Set();
    const unique = [];
    for (const item of combined) {
      const key = item.title.toLowerCase();
      if (!item.title || seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
    }

    // 按发布时间从新到旧排序
    unique.sort((a, b) => b.timestamp - a.timestamp);
    return unique;
  }

  function renderNewsCards(container, items, emptyMessage) {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = `<p style="color:#94a3b8;">${escapeHTML(emptyMessage)}</p>`;
      return;
    }

    container.innerHTML = items
      .map((item) => {
        const safeTitle = escapeHTML(item.title);
        const safeLink = escapeHTML(item.link);
        const safeSource = escapeHTML(item.source);
        const safeDesc = escapeHTML(
          item.description || "Click to read the full global security report."
        );
        const safeDate = escapeHTML(formatDate(item.pubDate));

        return `
          <article class="card">
            <div class="card-body">
              <div class="badges">
                <span class="badge high">LIVE</span>
                <span class="badge">${safeSource}</span>
              </div>
              <h3>${safeTitle}</h3>
              <p>${safeDesc}</p>
              <div class="card-meta" style="margin-bottom: 12px;">Published: ${safeDate}</div>
              <a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                Read Full Report
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setStatus(el, text, ok = true) {
    if (!el) return;
    const dotStyle = ok
      ? ""
      : 'style="background:#fbbf24; box-shadow:0 0 8px #fbbf24;"';
    el.innerHTML = `<span class="live-dot" ${dotStyle}></span>${escapeHTML(text)}`;
  }

  async function loadLiveCyberNews() {
    const attacksGrid = document.getElementById("liveAttacksGrid");
    const attacksStatus = document.getElementById("liveAttacksStatus");
    const malwareGrid = document.getElementById("liveMalwareGrid");
    const malwareStatus = document.getElementById("liveMalwareStatus");
    const homeLiveGrid = document.getElementById("homeLiveNewsGrid");
    const homeLiveStatus = document.getElementById("homeLiveNewsStatus");

    if (!attacksGrid && !malwareGrid && !homeLiveGrid) return;

    const allNews = await fetchAllGlobalNews();

    if (allNews.length === 0) {
      const msg =
        "Live feed temporarily unavailable (rate-limited or offline). Please refresh later.";
      setStatus(attacksStatus, msg, false);
      setStatus(malwareStatus, msg, false);
      setStatus(homeLiveStatus, msg, false);
      renderNewsCards(attacksGrid, [], msg);
      renderNewsCards(malwareGrid, [], msg);
      renderNewsCards(homeLiveGrid, [], msg);
      return;
    }

    const timeLabel = new Date().toLocaleTimeString("en-MY", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (attacksGrid) {
      setStatus(
        attacksStatus,
        `Live global cyber news synced (${allNews.length} articles) · Updated ${timeLabel}`,
        true
      );
      renderNewsCards(attacksGrid, allNews.slice(0, 15), "No live cyber news found.");
    }

    if (malwareGrid) {
      setStatus(
        malwareStatus,
        `Live global threat news synced (${allNews.length} articles) · Updated ${timeLabel}`,
        true
      );
      renderNewsCards(malwareGrid, allNews.slice(0, 12), "No live threat news found.");
    }

    if (homeLiveGrid) {
      setStatus(
        homeLiveStatus,
        `Live global cyberattacks news · Updated ${timeLabel}`,
        true
      );
      renderNewsCards(homeLiveGrid, allNews.slice(0, 6), "No live news found.");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadLiveCyberNews();
    setInterval(loadLiveCyberNews, 5 * 60 * 1000);
  });
})();