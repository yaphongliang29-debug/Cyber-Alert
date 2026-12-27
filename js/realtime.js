(function () {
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

    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const allNews = Array.isArray(data.items) ? data.items : [];

      if (!allNews.length) {
        throw new Error("No articles returned");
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
    } catch {
      const msg = "Live feed temporarily unavailable. Please refresh later.";
      setStatus(attacksStatus, msg, false);
      setStatus(malwareStatus, msg, false);
      setStatus(homeLiveStatus, msg, false);
      renderNewsCards(attacksGrid, [], msg);
      renderNewsCards(malwareGrid, [], msg);
      renderNewsCards(homeLiveGrid, [], msg);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadLiveCyberNews();
    setInterval(loadLiveCyberNews, 5 * 60 * 1000);
  });
})();