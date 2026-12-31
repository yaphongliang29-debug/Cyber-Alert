(function () {
  const PAGE_STEP = 60;
  let allItems = [];
  let filteredItems = [];
  let visibleCount = PAGE_STEP;
  let activeRegion = "all"; 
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
  const regionToggleBar = document.getElementById("regionToggleBar");

  if (!grid) return;

  const MY_REGEX =
    /\b(malaysia|malaysian|kuala lumpur|putrajaya|selangor|penang|johor|sabah|sarawak|nacsa|mycert|cybersecurity malaysia|pdrm|bukit aman|bnm|bank negara|mcmc|nsrc|cyber997|maybank|cimb|rhb|public bank|hong leong|touch 'n go|tng|ringgit)\b/i;

  const SEA_REGEX =
    /\b(malaysia|malaysian|singapore|indonesia|indonesian|thailand|thai|vietnam|vietnamese|philippines|filipino|brunei|myanmar|cambodia|laos|asean|southeast asia|sea region|jakarta|bangkok|manila|hanoi|ho chi minh)\b/i;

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

  function matchesRegion(item, region) {
    if (region === "all") return true;
    const text = `${item.title || ""} ${item.source || ""} ${item.description || ""}`;
    if (region === "my") return MY_REGEX.test(text);
    if (region === "sea") return SEA_REGEX.test(text);
    return true;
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
    tickerId = setInterval(updateRelativeTimes, 30000);
  }

  function normalize(item) {
    const text = `${item.title || ""} ${item.description || ""}`;
    return {
      title: item.title || "Untitled",
      link: item.link || "#",
      source: item.source || "Global Feed",
      description: item.description || "",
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
      const regionEmpty =
        activeRegion === "my"
          ? "No recent Malaysia-specific headlines in the latest global feed. Try switching to Southeast Asia or Global (All)."
          : activeRegion === "sea"
          ? "No recent Southeast Asia headlines matched. Try switching to Global (All)."
          : "No matching news found.";

      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding: 28px; color: #94a3b8; border: 1px dashed #334155; border-radius: 10px;">
          ${escapeHTML(regionEmpty)}
        </div>
      `;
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

    const remaining = filteredItems.length - visibleCount;
    if (remaining > 0) {
      loadMoreBtn.style.display = "inline-block";
      loadMoreBtn.textContent = `Load more (${remaining} remaining)`;
    } else {
      loadMoreBtn.style.display = "none";
    }
  }

  function applyFilters() {
    const q = (searchInput.value || "").trim().toLowerCase();
    const cat = catSelect.value;
    const type = typeSelect.value;
    const src = sourceSelect.value;

    filteredItems = allItems.filter((item) => {
      if (!matchesRegion(item, activeRegion)) return false;
      if (cat !== "all" && item.category !== cat) return false;
      if (type !== "all" && item.type !== type) return false;
      if (src !== "all" && item.source !== src) return false;
      if (q && !`${item.title} ${item.source} ${item.type} ${item.category} ${item.description}`.toLowerCase().includes(q)) return false;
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

  if (regionToggleBar) {
    regionToggleBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".region-btn");
      if (!btn) return;
      activeRegion = btn.dataset.region || "all";
      regionToggleBar.querySelectorAll(".region-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      applyFilters();
    });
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