(function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function getDayLabels() {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const out = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      out.push(days[d.getDay()]);
    }
    return out;
  }

  function computeForecast(feedItems) {
    const now = new Date();
    const daySeed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();

    const vectors = [
      { key: "phishing", name: "Phishing / Social Engineering", score: 78 },
      { key: "ransomware", name: "Ransomware & Extortion", score: 71 },
      { key: "mobile", name: "Fake APK / Mobile Trojans", score: 69 },
      { key: "supply", name: "Supply Chain / API Exploits", score: 62 },
      { key: "ddos", name: "DDoS & Botnet Floods", score: 58 },
    ];

    const keywords = {
      phishing: ["phish", "scam", "credential", "login", "sms", "spoof"],
      ransomware: ["ransomware", "extort", "encrypt", "lockbit", "breach", "leak"],
      mobile: ["android", "apk", "mobile", "ios", "trojan", "spyware"],
      supply: ["supply chain", "zero-day", "cve", "api", "npm", "github", "vulnerability"],
      ddos: ["ddos", "botnet", "flood", "outage", "firewall", "vpn"],
    };

    let liveHits = 0;
    if (Array.isArray(feedItems) && feedItems.length > 0) {
      const combined = feedItems
        .map((i) => `${i.title || ""} ${i.description || ""}`.toLowerCase())
        .join(" ");

      vectors.forEach((v) => {
        const matches = (keywords[v.key] || []).filter((kw) => combined.includes(kw)).length;
        if (matches > 0) {
          liveHits += matches;
          v.score = clamp(v.score + matches * 3, 30, 96);
        }
      });
    }

    vectors.forEach((v, idx) => {
      const drift = ((daySeed + idx * 17) % 9) - 4;
      v.score = clamp(v.score + drift, 35, 95);
    });
    vectors.sort((a, b) => b.score - a.score);

    const avgVector = vectors.reduce((acc, v) => acc + v.score, 0) / vectors.length;
    const globalScore = clamp(avgVector + (liveHits > 0 ? 4 : 0), 40, 96);

    const level = globalScore >= 75 ? "HIGH" : globalScore >= 58 ? "ELEVATED" : "GUARDED";
    const levelClass = globalScore >= 75 ? "high" : "medium";

    const sevenDay = getDayLabels().map((label, i) => {
      const wave = Math.sin((daySeed + i * 1.35) * 0.9) * 8;
      const trend = i < 3 ? 3 : -1;
      return { label, score: clamp(globalScore + wave + trend, 42, 95) };
    });

    const regions = [
      { name: "Southeast Asia / Malaysia", score: clamp(globalScore + 4, 40, 95) },
      { name: "North America", score: clamp(globalScore + 6, 40, 96) },
      { name: "Europe", score: clamp(globalScore + 1, 40, 94) },
      { name: "East Asia", score: clamp(globalScore - 2, 38, 92) },
      { name: "Global Cloud Infrastructure", score: clamp(globalScore + 5, 42, 96) },
    ];

    return {
      globalScore,
      level,
      levelClass,
      vectors,
      sevenDay,
      regions,
      source: liveHits > 0 ? "Live Threat Feed + Baseline Model" : "Baseline Heuristic Model (Offline/Fallback)",
      updatedAt: now.toLocaleString(),
      topVector: vectors[0].name,
    };
  }

  function renderBarList(items) {
    return items
      .map((item) => {
        const cls = item.score >= 75 ? "high" : item.score >= 60 ? "medium" : "";
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${escapeHTML(item.name)}</span>
              <strong>${item.score}%</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${cls}" style="width: ${item.score}%;"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderForecast(container, data) {
    const sparkHtml = data.sevenDay
      .map(
        (d) => `
        <div class="spark-col">
          <span class="spark-val">${d.score}</span>
          <div class="spark-bar ${d.score >= 75 ? "high" : ""}" style="height: ${Math.max(12, d.score * 0.8)}%;"></div>
          <span class="spark-label">${escapeHTML(d.label)}</span>
        </div>
      `
      )
      .join("");

    container.innerHTML = `
      <div class="forecast-grid">
        <div class="forecast-card">
          <h3>Global Threat Index</h3>
          <div class="threat-meter">
            <div class="threat-score">${data.globalScore}<span style="font-size:1rem; color:#94a3b8;">/100</span></div>
            <span class="badge ${data.levelClass}">${escapeHTML(data.level)}</span>
          </div>
          <p style="color:#94a3b8; font-size:0.86rem; margin-bottom:12px;">
            Highest predicted vector: <strong style="color:#f8fafc;">${escapeHTML(data.topVector)}</strong>
          </p>
          <div class="spark-bars" aria-label="7-day risk forecast chart">${sparkHtml}</div>
        </div>
        <div class="forecast-card">
          <h3>Predicted Attack Vectors (7-Day Risk)</h3>
          ${renderBarList(data.vectors)}
        </div>
        <div class="forecast-card">
          <h3>Regional Risk Forecast</h3>
          ${renderBarList(data.regions)}
        </div>
      </div>
      <p class="forecast-note">
        Source: ${escapeHTML(data.source)} &middot; Updated: ${escapeHTML(data.updatedAt)}. Statistical heuristic estimate for awareness and defense planning (not a guaranteed prediction).
      </p>
    `;
  }

  async function loadAndRenderForecast() {
    const containers = document.querySelectorAll("[data-forecast-widget]");
    if (!containers.length) return;

    containers.forEach((el) => renderForecast(el, computeForecast([])));

    try {
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent("https://feeds.feedburner.com/TheHackersNews")}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(apiUrl, { signal: controller.signal, cache: "no-store" });
      clearTimeout(timer);

      if (!res.ok) return;
      const json = await res.json();
      if (json.status === "ok" && Array.isArray(json.items)) {
        const enriched = computeForecast(json.items);
        containers.forEach((el) => renderForecast(el, enriched));
      }
    } catch {
      // Keep baseline forecast rendered cleanly when offline
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadAndRenderForecast();
    document.querySelectorAll("[data-refresh-forecast]").forEach((btn) => {
      btn.addEventListener("click", () => loadAndRenderForecast());
    });
  });
})();