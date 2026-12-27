document.addEventListener("DOMContentLoaded", () => {
  const tickerEl = document.getElementById("tickerText");
  const alertsGrid = document.getElementById("alertsGrid");
  const alertCountEl = document.getElementById("alertCount");
  const highRiskCountEl = document.getElementById("highRiskCount");
  const filterBar = document.getElementById("filterBar");

  let activeCategory = "ALL";

  function renderTicker() {
    if (tickerEl) tickerEl.textContent = getAnnouncement();
  }

  function renderStats(alerts) {
    if (alertCountEl) alertCountEl.textContent = String(alerts.length);
    if (highRiskCountEl) {
      const highCount = alerts.filter((a) => a.riskLevel === "High").length;
      highRiskCountEl.textContent = String(highCount);
    }
  }

  function renderAlerts() {
    if (!alertsGrid) return;
    const allAlerts = getAlerts();
    renderStats(allAlerts);

    const filtered =
      activeCategory === "ALL"
        ? allAlerts
        : allAlerts.filter((a) => a.category === activeCategory);

    if (filtered.length === 0) {
      alertsGrid.innerHTML = `<p style="color:#94a3b8;">No alerts found in this category.</p>`;
      return;
    }

    alertsGrid.innerHTML = filtered
      .map((alert) => {
        const riskClass = alert.riskLevel === "High" ? "high" : "medium";
        const riskLabel = alert.riskLevel === "High" ? "High Risk" : "Medium Risk";
        const safeImg = escapeHTML(sanitizeImagePath(alert.image, alert.category));
        const safeTitle = escapeHTML(alert.title);
        const safeCategory = escapeHTML(getCategoryLabel(alert.category));
        const safeIndicator = escapeHTML(alert.indicator);
        const safeDesc = escapeHTML(alert.description);
        const safeDate = escapeHTML(alert.createdAt || "Latest");

        return `
          <article class="card">
            <img src="${safeImg}" alt="${safeTitle}" loading="lazy" />
            <div class="card-body">
              <div class="badges">
                <span class="badge ${riskClass}">${riskLabel}</span>
                <span class="badge">${safeCategory}</span>
              </div>
              <h3>${safeTitle}</h3>
              <p>${safeDesc}</p>
              <div class="indicator">Indicator: ${safeIndicator}</div>
              <div class="card-meta">Logged: ${safeDate}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  if (filterBar) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeCategory = btn.dataset.category || "ALL";
      filterBar.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderAlerts();
    });
  }

  renderTicker();
  renderAlerts();
});