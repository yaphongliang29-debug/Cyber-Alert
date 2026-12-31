(function () {
  const MY_KEYWORDS = [
    "malaysia",
    "malaysian",
    "kuala lumpur",
    "putrajaya",
    "nacsa",
    "mycert",
    "cybersecurity malaysia",
    "pdrm",
    "bukit aman",
    "bnm",
    "bank negara",
    "mcmc",
    "nsrc",
    "cyber997",
    "maybank",
    "cimb",
    "touch 'n go",
    "tng",
  ];

  let cachedNews = [];
  let activeScope = "global"; 

  function isMalaysiaRelated(item) {
    const text = `${item.title || ""} ${item.description || ""} ${item.source || ""}`.toLowerCase();
    return MY_KEYWORDS.some((kw) => text.includes(kw));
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

  function renderNewsCards(container, items, emptyMessage) {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding: 28px; color: #94a3b8; border: 1px dashed #334155; border-radius: 10px;">
          ${escapeHTML(emptyMessage)}
        </div>
      `;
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
        const isMy = isMalaysiaRelated(item);

        return `
          <article class="card">
            <div class="card-body">
              <div class="badges">
                <span class="badge high">LIVE</span>
                ${isMy ? '<span class="badge" style="border-color:#38bdf8; color:#38bdf8;">MALAYSIA</span>' : ""}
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

  function renderAllViews(timeLabel) {
    const attacksGrid = document.getElementById("liveAttacksGrid");
    const attacksStatus = document.getElementById("liveAttacksStatus");
    const malwareGrid = document.getElementById("liveMalwareGrid");
    const malwareStatus = document.getElementById("liveMalwareStatus");
    const homeLiveGrid = document.getElementById("homeLiveNewsGrid");
    const homeLiveStatus = document.getElementById("homeLiveNewsStatus");
    const malaysiaGrid = document.getElementById("liveMalaysiaGrid");
    const malaysiaStatus = document.getElementById("liveMalaysiaStatus");

    const myNews = cachedNews.filter(isMalaysiaRelated);
    const displayList = activeScope === "malaysia" ? myNews : cachedNews;
    const scopeLabel = activeScope === "malaysia" ? "Malaysia Only" : "Global";
    const emptyMsg =
      activeScope === "malaysia"
        ? "No recent Malaysia-specific headlines in the latest global feed. Switch back to All Global or check MY Agencies."
        : "No live cyber news found.";

    if (attacksGrid) {
      setStatus(
        attacksStatus,
        `${scopeLabel} cyber news synced (${displayList.length} articles) · Updated ${timeLabel}`,
        displayList.length > 0
      );
      renderNewsCards(attacksGrid, displayList.slice(0, 15), emptyMsg);
    }

    if (malwareGrid) {
      setStatus(
        malwareStatus,
        `${scopeLabel} threat news synced (${displayList.length} articles) · Updated ${timeLabel}`,
        displayList.length > 0
      );
      renderNewsCards(malwareGrid, displayList.slice(0, 12), emptyMsg);
    }

    if (homeLiveGrid) {
      setStatus(
        homeLiveStatus,
        `Live ${scopeLabel.toLowerCase()} cyberattacks news · Updated ${timeLabel}`,
        displayList.length > 0
      );
      renderNewsCards(homeLiveGrid, displayList.slice(0, 6), emptyMsg);
    }

    if (malaysiaGrid) {
      setStatus(
        malaysiaStatus,
        `Malaysia threat filter (${myNews.length} matched) · Updated ${timeLabel}`,
        myNews.length > 0
      );
      renderNewsCards(
        malaysiaGrid,
        myNews,
        "No recent Malaysia-specific headlines in the latest global feed. Try checking Global Attacks or the official MY Agencies page."
      );
    }
  }

  async function loadLiveCyberNews() {
    const attacksGrid = document.getElementById("liveAttacksGrid");
    const attacksStatus = document.getElementById("liveAttacksStatus");
    const malwareGrid = document.getElementById("liveMalwareGrid");
    const malwareStatus = document.getElementById("liveMalwareStatus");
    const homeLiveGrid = document.getElementById("homeLiveNewsGrid");
    const homeLiveStatus = document.getElementById("homeLiveNewsStatus");
    const malaysiaGrid = document.getElementById("liveMalaysiaGrid");
    const malaysiaStatus = document.getElementById("liveMalaysiaStatus");

    if (!attacksGrid && !malwareGrid && !homeLiveGrid && !malaysiaGrid) return;

    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const allNews = Array.isArray(data.items) ? data.items : [];

      if (!allNews.length) throw new Error("No articles returned");

      cachedNews = allNews;
      const timeLabel = new Date().toLocaleTimeString("en-MY", {
        hour: "2-digit",
        minute: "2-digit",
      });
      renderAllViews(timeLabel);
    } catch {
      const msg = "Live feed temporarily unavailable. Please refresh later.";
      setStatus(attacksStatus, msg, false);
      setStatus(malwareStatus, msg, false);
      setStatus(homeLiveStatus, msg, false);
      setStatus(malaysiaStatus, msg, false);
      renderNewsCards(attacksGrid, [], msg);
      renderNewsCards(malwareGrid, [], msg);
      renderNewsCards(homeLiveGrid, [], msg);
      renderNewsCards(malaysiaGrid, [], msg);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    
    document.querySelectorAll("[data-news-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeScope = btn.dataset.newsScope === "malaysia" ? "malaysia" : "global";
        document.querySelectorAll("[data-news-scope]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        if (cachedNews.length) {
          const timeLabel = new Date().toLocaleTimeString("en-MY", {
            hour: "2-digit",
            minute: "2-digit",
          });
          renderAllViews(timeLabel);
        }
      });
    });

    loadLiveCyberNews();
    setInterval(loadLiveCyberNews, 5 * 60 * 1000);
  });
})();