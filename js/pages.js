document.addEventListener("DOMContentLoaded", () => {
  // Dynamic Global Attacks section
  const attacksGrid = document.getElementById("attacksGrid");
  if (attacksGrid) {
    const attacks = getAttacks();
    if (attacks.length === 0) {
      attacksGrid.innerHTML =
        '<p style="color:#94a3b8;">No attack cases recorded yet. Add one from the Admin Dashboard.</p>';
    } else {
      attacksGrid.innerHTML = attacks
        .map((item) => {
          const safeImg = escapeHTML(sanitizeImagePath(item.image, "attack"));
          const safeTitle = escapeHTML(item.title);
          const safeTag = escapeHTML(item.tag || "Attack");
          const safeYear = escapeHTML(item.yearRegion || "Global");
          const safeDesc = escapeHTML(item.description);
          const safeLesson = escapeHTML(item.lesson || "Stay patched and vigilant.");
          return `
            <article class="card">
              <img src="${safeImg}" alt="${safeTitle}" loading="lazy" />
              <div class="card-body">
                <div class="badges">
                  <span class="badge high">${safeTag}</span>
                  <span class="badge">${safeYear}</span>
                </div>
                <h3>${safeTitle}</h3>
                <p>${safeDesc}</p>
                <div class="indicator">Lesson: ${safeLesson}</div>
              </div>
            </article>
          `;
        })
        .join("");
    }
  }

  // Dynamic Malware Guide section
  const malwareGrid = document.getElementById("malwareGrid");
  if (malwareGrid) {
    const list = getMalware();
    if (list.length === 0) {
      malwareGrid.innerHTML =
        '<p style="color:#94a3b8;">No malware entries yet. Add one from the Admin Dashboard.</p>';
    } else {
      malwareGrid.innerHTML = list
        .map((item) => {
          const riskClass = item.riskLevel === "High" ? "high" : "medium";
          const safeImg = escapeHTML(sanitizeImagePath(item.image, "malware"));
          const safeTitle = escapeHTML(item.title);
          const safeBadge = escapeHTML(item.badge || item.riskLevel || "Threat");
          const safeDesc = escapeHTML(item.description);
          return `
            <article class="card">
              <img src="${safeImg}" alt="${safeTitle}" loading="lazy" />
              <div class="card-body">
                <div class="badges"><span class="badge ${riskClass}">${safeBadge}</span></div>
                <h3>${safeTitle}</h3>
                <p>${safeDesc}</p>
              </div>
            </article>
          `;
        })
        .join("");
    }
  }

  // Dynamic Agencies Directory section
  const agenciesGrid = document.getElementById("agenciesGrid");
  if (agenciesGrid) {
    const list = getAgencies();
    if (list.length === 0) {
      agenciesGrid.innerHTML =
        '<p style="color:#94a3b8;">No agencies listed yet. Add one from the Admin Dashboard.</p>';
    } else {
      agenciesGrid.innerHTML = list
        .map((item) => {
          const badgeClass = item.isHigh ? "badge high" : "badge";
          const btnClass = item.isHigh ? "btn" : "btn btn-outline";
          const safeName = escapeHTML(item.name);
          const safeBadge = escapeHTML(item.badge || "Official Resource");
          const safeDesc = escapeHTML(item.description);
          const safeBtn = escapeHTML(item.buttonText || "Open Website");
          const safeUrl = escapeHTML(sanitizeUrl(item.url));
          return `
            <article class="card">
              <div class="card-body">
                <div class="badges"><span class="${badgeClass}">${safeBadge}</span></div>
                <h3>${safeName}</h3>
                <p>${safeDesc}</p>
                <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="${btnClass}">${safeBtn}</a>
              </div>
            </article>
          `;
        })
        .join("");
    }
  }
});
