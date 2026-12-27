(function () {
  const TOPICS = [
    {
      label: "Vulnerability / CVE / Zero-Day",
      keywords: ["cve-", "vulnerability", "zero-day", "patch", "flaw", "exploit"],
      cls: "high",
    },
    {
      label: "Ransomware & Extortion",
      keywords: ["ransomware", "extortion", "lockbit", "encrypt"],
      cls: "high",
    },
    {
      label: "Phishing / Scam / Social Eng.",
      keywords: ["phishing", "scam", "fraud", "sms", "email", "impersonat"],
      cls: "med",
    },
    {
      label: "Data Breach & Leaks",
      keywords: ["breach", "leak", "exposed", "stolen", "hacked"],
      cls: "med",
    },
    {
      label: "Malware / Trojan / APK",
      keywords: ["malware", "trojan", "spyware", "apk", "botnet", "infostealer"],
      cls: "",
    },
  ];

  function renderProgressList(container, rows, suffix = "") {
    if (!container) return;
    if (!rows.length) {
      container.innerHTML = `<p style="color:#94a3b8;font-size:0.9rem;">No data available yet.</p>`;
      return;
    }
    container.innerHTML = rows
      .map(
        (r) => `
      <div class="intel-prog-item">
        <div class="intel-prog-meta">
          <span>${escapeHTML(r.label)}</span>
          <strong>${r.display}${suffix}</strong>
        </div>
        <div class="intel-prog-track">
          <div class="intel-prog-fill ${r.cls || ""}" style="width:${Math.max(4, Math.min(100, r.pct))}%"></div>
        </div>
      </div>`
      )
      .join("");
  }

  function renderDailyBars(container, items) {
    if (!container) return;
    const days = [];
    const now = new Date();
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      days.push({
        label: dayNames[d.getDay()],
        start: d.getTime(),
        end: d.getTime() + 86400000,
        count: 0,
      });
    }

    items.forEach((item) => {
      const ts = Number(item.timestamp) || new Date(item.pubDate || 0).getTime();
      if (!ts) return;
      for (const bucket of days) {
        if (ts >= bucket.start && ts < bucket.end) {
          bucket.count++;
          break;
        }
      }
    });

    const maxCount = Math.max(1, ...days.map((d) => d.count));

    container.innerHTML = days
      .map((d) => {
        const heightPct = Math.round((d.count / maxCount) * 78) + 8;
        const isHot = d.count === maxCount && d.count > 0;
        return `
        <div class="intel-bar-col">
          <span class="intel-bar-count">${d.count}</span>
          <div class="intel-bar-fill ${isHot ? "hot" : ""}" style="height:${heightPct}%"></div>
          <span class="intel-bar-day">${d.label}</span>
        </div>`;
      })
      .join("");
  }

  async function loadIntelOverview() {
    const root = document.getElementById("liveIntelOverview");
    if (!root) return;

    const totalEl = document.getElementById("intelTotalCount");
    const day24El = document.getElementById("intel24hCount");
    const pillEl = document.getElementById("intelStatusPill");
    const barsEl = document.getElementById("intelDailyBars");
    const topicEl = document.getElementById("intelTopicBars");
    const sourceEl = document.getElementById("intelSourceBars");
    const footEl = document.getElementById("intelFootnote");

    if (pillEl) {
      pillEl.textContent = "SYNCING";
      pillEl.className = "intel-pill";
    }

    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];

      if (!items.length) throw new Error("Empty feed");

      const now = Date.now();
      const last24h = items.filter((item) => {
        const ts = Number(item.timestamp) || new Date(item.pubDate || 0).getTime();
        return ts && now - ts <= 86400000;
      }).length;

      if (totalEl) totalEl.textContent = items.length;
      if (day24El) day24El.textContent = last24h;
      if (pillEl) {
        pillEl.textContent = "LIVE DATA";
        pillEl.className = "intel-pill ok";
      }

      renderDailyBars(barsEl, items);

      const topicRows = TOPICS.map((t) => {
        const count = items.filter((item) => {
          const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();
          return t.keywords.some((kw) => text.includes(kw));
        }).length;
        const pct = Math.round((count / items.length) * 100);
        return { label: t.label, count, pct, display: pct, cls: t.cls };
      }).sort((a, b) => b.count - a.count);

      renderProgressList(topicEl, topicRows, "%");

      const sourceMap = {};
      items.forEach((item) => {
        const name = item.source || "Unknown";
        sourceMap[name] = (sourceMap[name] || 0) + 1;
      });
      const maxSource = Math.max(1, ...Object.values(sourceMap));
      const sourceRows = Object.entries(sourceMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([label, count]) => ({
          label,
          display: count,
          pct: Math.round((count / maxSource) * 100),
          cls: "",
        }));

      renderProgressList(sourceEl, sourceRows, " news");

      const updatedStr = new Date().toLocaleTimeString("en-MY", {
        hour: "2-digit",
        minute: "2-digit",
      });
      if (footEl) {
        footEl.textContent = `Source: Live Vercel Serverless Feed (/api/news) · ${data.sourcesCount || Object.keys(sourceMap).length} sources synced · Updated ${updatedStr}`;
      }
    } catch {
      if (pillEl) {
        pillEl.textContent = "OFFLINE";
        pillEl.className = "intel-pill warn";
      }
      if (footEl) {
        footEl.textContent =
          "Could not load /api/news. Make sure api/news.js is deployed in the project root folder on Vercel.";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadIntelOverview();
    const btn = document.getElementById("refreshIntelBtn");
    if (btn) btn.addEventListener("click", loadIntelOverview);
  });
})();