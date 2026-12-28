(function () {
  const PAGE_STEP = 60;
  let allItems = [];
  let filteredItems = [];
  let visibleCount = PAGE_STEP;
  let lastUpdated = null;
  let tickerId = null;

  const statusTitle = document.getElementById("feedStatusTitle");
  const statusSub = document.getElementById("feedStatusSub");
  const showingText = document.getElementById("feedShowingText");
  const grid = document.getElementById("feedGrid");
  const loadMoreBtn = document.getElementById("feedLoadMoreBtn");

  const searchInput = document.getElementById("feedSearch");
  const catSelect = document.getElementById("feedCategory");
  const typeSelect = document.getElementById("feedType");
  const sourceSelect = document.getElementById("feedSource");
  const refreshBtn = document.getElementById("feedRefreshBtn");

  if (!grid) return;

  function detectCategory(text) {
    const t = text.toLowerCase();
    if (/scam|phish|fraud|impersonat|smish|vish|money mule|nsrc/.test(t)) return "Scam / Fraud";
    if (/ransomware|malware|trojan|worm|spyware|apk/.test(t)) return "Malware / Ransomware";
    if (/breach|leak|hack|attack|ddos|cyber|zero-day|cve|exploit/.test(t)) return "Cyberattack";
    return "Global News";
  }

  function detectType(text) {
    const t = text.toLowerCase();
    if (/ransomware|extort/.test(t)) return "Ransomware";
    if (/breach|leak|exposed/.test(t)) return "Data Breach";
    if (/phish|smish|vish|scam|fraud/.test(t)) return "Phishing";
    if (/zero-day|cve-|vulnerab|exploit/.test(t)) return "Zero-Day / CVE";
    if (/ddos|denial of service/.test(t)) return "DDoS";
    if (/apk|trojan|malware|spyware/.test(t)) return "APK / Malware";
    return "General";
  }

  function catClass(cat) {
    if (cat === "Cyberattack") return "cyberattack";
    if (cat === "Scam / Fraud") return "scam";
    if (cat === "Malware / Ransomware") return "malware";
    return "global";
  }

  function timeAgo(iso) {
    const ts = new Date(iso).getTime();
    if (Number.isNaN(ts)) return "just now";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return "just now";
    if (diffSec < 60) return `${diffSec} sec ago`;
    const min = Math.floor(diffSec / 60);
    if (min < 60) return `${min} min ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} hr ago`;
    const day = Math.floor(hr / 24);
    if (day < 30) return `${day} d ago`;
    const mo = Math.floor(day / 30);
    return `${mo} mo ago`;
  }

  function updateRelativeTimes() {
    if (lastUpdated) {
      const ago = timeAgo(lastUpdated);
      if (statusSub) statusSub.textContent = `· ${ago}`;
      const shown = Math.min(visibleCount, filteredItems.length);
      if (showingText) {
        showingText.textContent = `Showing ${shown} of ${filteredItems.length} live items · updated ${ago}`;
      }
    }

    const timeEls = grid.querySelectorAll(".feed-time[data-pubdate]");
    timeEls.forEach((el) => {
      el.textContent = timeAgo(el.getAttribute("data-pubdate"));
    });
  }

  function startClock() {
    if (tickerId) clearInterval(tickerId);
    // 每 30 秒自动更新一次页面上所有「几分钟前 / 几小时前」的时间显示
    tickerId = setInterval(updateRelativeTimes, 30000);
  }

  function normalize(item) {
    const text = `${item.title || ""} ${item.description || ""}`;
    return {
      title: item.title || "Untitled",
      link: item.link || "#",
      source: item.source || "Global Feed",
      category: item.category || detectCategory(text),
      type: item.type || detectType(text),
      pubDate: item.pubDate || new Date().toISOString(),
    };
  }

  function populateSources() {
    const current = sourceSelect.value;
    const sources = Array.from(new Set(allItems.map((i) => i.source))).sort();
    sourceSelect.innerHTML =
      `<option value="all">All sources</option>` +
      sources.map((s) => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
    if (sources.includes(current)) sourceSelect.value = current;
  }

  function render() {
    const slice = filteredItems.slice(0, visibleCount);
    const ago = lastUpdated ? `updated ${timeAgo(lastUpdated)}` : "";
    showingText.textContent = `Showing ${slice.length} of ${filteredItems.length} live items${ago ? " · " + ago : ""}`;

    if (!slice.length) {
      grid.innerHTML = `<p style="color:#94a3b8;">No matching news found.</p>`;
      loadMoreBtn.style.display = "none";
      return;
    }

    grid.innerHTML = slice
      .map(
        (item) => `
      <article class="feed-card">
        <div class="feed-card-top">
          <span class="feed-source-name">${escapeHTML(item.source)}</span>
          <span class="feed-cat-pill ${catClass(item.category)}">${escapeHTML(item.category)}</span>
        </div>
        <h3 class="feed-card-title">
          <a href="${sanitizeUrl(item.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.title)}</a>
        </h3>
        <div class="feed-card-bottom">
          <span class="feed-type-tag">${escapeHTML(item.type)}</span>
          <span class="feed-time" data-pubdate="${escapeHTML(item.pubDate)}">${timeAgo(item.pubDate)}</span>
        </div>
      </article>
    `
      )
      .join("");

    loadMoreBtn.style.display = visibleCount < filteredItems.length ? "inline-block" : "none";
  }

  function applyFilters() {
    const q = (searchInput.value || "").trim().toLowerCase();
    const cat = catSelect.value;
    const type = typeSelect.value;
    const src = sourceSelect.value;

    filteredItems = allItems.filter((item) => {
      if (cat !== "all" && item.category !== cat) return false;
      if (type !== "all" && item.type !== type) return false;
      if (src !== "all" && item.source !== src) return false;
      if (q && !`${item.title} ${item.source} ${item.type} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });

    visibleCount = PAGE_STEP;
    render();
  }

  async function loadAll() {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "Refreshing...";
    const map = new Map();
    let newestSync = null;

    // 1) 读取历史存档 (1000+ 条)
    try {
      const res = await fetch("data/news-archive.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.updatedAt) newestSync = data.updatedAt;
        (data.articles || []).forEach((item) => {
          const n = normalize(item);
          if (n.link) map.set(n.link, n);
        });
      }
    } catch {}

    // 2) 合并最新实时新闻 (/api/news)
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        newestSync = new Date().toISOString();
        const list = data.articles || data.items || [];
        list.forEach((item) => {
          const n = normalize(item);
          if (n.link) map.set(n.link, n);
        });
      }
    } catch {}

    allItems = Array.from(map.values()).sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    lastUpdated = newestSync || new Date().toISOString();

    statusTitle.textContent = `Live · ${allItems.length} items`;
    statusSub.textContent = `· ${timeAgo(lastUpdated)}`;

    populateSources();
    applyFilters();
    startClock();

    refreshBtn.disabled = false;
    refreshBtn.innerHTML = "&#8635; Refresh now";
  }

  searchInput.addEventListener("input", applyFilters);
  catSelect.addEventListener("change", applyFilters);
  typeSelect.addEventListener("change", applyFilters);
  sourceSelect.addEventListener("change", applyFilters);
  refreshBtn.addEventListener("click", loadAll);
  loadMoreBtn.addEventListener("click", () => {
    visibleCount += PAGE_STEP;
    render();
  });

  loadAll();
})();