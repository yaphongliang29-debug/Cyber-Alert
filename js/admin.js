const DEMO_ADMIN = {
  username: "Tony",
  password: "2630132",
};

function isLoggedIn() {
  return sessionStorage.getItem(STORAGE_KEYS.SESSION) === "true";
}

function showStatus(containerId, message) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `<div class="toast">${escapeHTML(message)}</div>`;
  setTimeout(() => {
    if (el.innerHTML.includes(escapeHTML(message))) {
      el.innerHTML = "";
    }
  }, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
  // Login page logic
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    if (isLoggedIn()) {
      window.location.href = "admin.html";
      return;
    }

    const passwordInput = document.getElementById("password");
    const togglePasswordBtn = document.getElementById("togglePasswordBtn");
    const errorEl = document.getElementById("loginError");

    if (togglePasswordBtn && passwordInput) {
      togglePasswordBtn.addEventListener("click", () => {
        const isHidden = passwordInput.type === "password";
        passwordInput.type = isHidden ? "text" : "password";
        togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
        togglePasswordBtn.setAttribute(
          "aria-label",
          isHidden ? "Hide password" : "Show password"
        );
      });
    }

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const password = passwordInput ? passwordInput.value : "";

      if (username === DEMO_ADMIN.username && password === DEMO_ADMIN.password) {
        if (errorEl) errorEl.textContent = "";
        sessionStorage.setItem(STORAGE_KEYS.SESSION, "true");
        window.location.href = "admin.html";
      } else if (errorEl) {
        errorEl.textContent = "Invalid username or password. Please try again.";
        if (passwordInput) {
          passwordInput.value = "";
          passwordInput.focus();
        }
      }
    });
    return;
  }

  // Admin dashboard logic
  const adminTableBody = document.getElementById("adminTableBody");
  if (!adminTableBody) return;

  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  const announcementForm = document.getElementById("announcementForm");
  const announcementInput = document.getElementById("announcementInput");
  const alertForm = document.getElementById("alertForm");
  const attackForm = document.getElementById("attackForm");
  const malwareForm = document.getElementById("malwareForm");
  const agencyForm = document.getElementById("agencyForm");
  const attacksTableBody = document.getElementById("attacksTableBody");
  const malwareTableBody = document.getElementById("malwareTableBody");
  const agenciesTableBody = document.getElementById("agenciesTableBody");
  const resetDemoBtn = document.getElementById("resetDemoBtn");

  // Admin content manager tabs
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".admin-tab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      document.querySelectorAll(".admin-tab-pane").forEach((pane) => {
        pane.classList.toggle("active", pane.id === target);
      });
    });
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION);
      window.location.href = "login.html";
    });
  }

  if (announcementInput) {
    announcementInput.value = getAnnouncement();
  }

  if (announcementForm) {
    announcementForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = announcementInput.value.trim();
      if (!val) return;
      saveAnnouncement(val);
      showStatus("announcementStatus", "Top banner announcement updated.");
    });
  }

  function renderAdminTable() {
    const alerts = getAlerts();
    if (alerts.length === 0) {
      adminTableBody.innerHTML =
        '<tr><td colspan="4" style="color:#94a3b8; text-align:center;">No alerts available.</td></tr>';
      return;
    }

    adminTableBody.innerHTML = alerts
      .map((alert, index) => {
        const riskClass = alert.riskLevel === "High" ? "high" : "medium";
        return `
          <tr>
            <td>${escapeHTML(alert.title)}</td>
            <td><span class="badge">${escapeHTML(getCategoryLabel(alert.category))}</span></td>
            <td><span class="badge ${riskClass}">${escapeHTML(alert.riskLevel)}</span></td>
            <td>
              <button class="btn btn-danger btn-sm" data-delete-alert="${index}" type="button">Delete</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAttacksTable() {
    if (!attacksTableBody) return;
    const list = getAttacks();
    if (list.length === 0) {
      attacksTableBody.innerHTML =
        '<tr><td colspan="4" style="color:#94a3b8; text-align:center;">No attack cases available.</td></tr>';
      return;
    }
    attacksTableBody.innerHTML = list
      .map(
        (item, index) => `
        <tr>
          <td>${escapeHTML(item.title)}</td>
          <td><span class="badge high">${escapeHTML(item.tag)}</span></td>
          <td>${escapeHTML(item.yearRegion)}</td>
          <td><button class="btn btn-danger btn-sm" data-delete-attack="${index}" type="button">Delete</button></td>
        </tr>
      `
      )
      .join("");
  }

  function renderMalwareTable() {
    if (!malwareTableBody) return;
    const list = getMalware();
    if (list.length === 0) {
      malwareTableBody.innerHTML =
        '<tr><td colspan="4" style="color:#94a3b8; text-align:center;">No malware entries available.</td></tr>';
      return;
    }
    malwareTableBody.innerHTML = list
      .map((item, index) => {
        const cls = item.riskLevel === "High" ? "high" : "medium";
        return `
          <tr>
            <td>${escapeHTML(item.title)}</td>
            <td><span class="badge ${cls}">${escapeHTML(item.badge || item.riskLevel)}</span></td>
            <td>${escapeHTML(item.riskLevel)}</td>
            <td><button class="btn btn-danger btn-sm" data-delete-malware="${index}" type="button">Delete</button></td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAgenciesTable() {
    if (!agenciesTableBody) return;
    const list = getAgencies();
    if (list.length === 0) {
      agenciesTableBody.innerHTML =
        '<tr><td colspan="4" style="color:#94a3b8; text-align:center;">No agencies available.</td></tr>';
      return;
    }
    agenciesTableBody.innerHTML = list
      .map(
        (item, index) => `
        <tr>
          <td>${escapeHTML(item.name)}</td>
          <td><span class="badge ${item.isHigh ? "high" : ""}">${escapeHTML(item.badge)}</span></td>
          <td style="font-size:0.82rem; color:#94a3b8;">${escapeHTML(item.url)}</td>
          <td><button class="btn btn-danger btn-sm" data-delete-agency="${index}" type="button">Delete</button></td>
        </tr>
      `
      )
      .join("");
  }

  function renderAllTables() {
    renderAdminTable();
    renderAttacksTable();
    renderMalwareTable();
    renderAgenciesTable();
  }

  // Delete handlers
  adminTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delete-alert]");
    if (!btn) return;
    const index = Number(btn.dataset.deleteAlert);
    const list = getAlerts();
    if (!Number.isNaN(index) && index >= 0 && index < list.length) {
      list.splice(index, 1);
      saveAlerts(list);
      renderAdminTable();
    }
  });

  if (attacksTableBody) {
    attacksTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-delete-attack]");
      if (!btn) return;
      const index = Number(btn.dataset.deleteAttack);
      const list = getAttacks();
      if (!Number.isNaN(index) && index >= 0 && index < list.length) {
        list.splice(index, 1);
        saveAttacks(list);
        renderAttacksTable();
      }
    });
  }

  if (malwareTableBody) {
    malwareTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-delete-malware]");
      if (!btn) return;
      const index = Number(btn.dataset.deleteMalware);
      const list = getMalware();
      if (!Number.isNaN(index) && index >= 0 && index < list.length) {
        list.splice(index, 1);
        saveMalware(list);
        renderMalwareTable();
      }
    });
  }

  if (agenciesTableBody) {
    agenciesTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-delete-agency]");
      if (!btn) return;
      const index = Number(btn.dataset.deleteAgency);
      const list = getAgencies();
      if (!Number.isNaN(index) && index >= 0 && index < list.length) {
        list.splice(index, 1);
        saveAgencies(list);
        renderAgenciesTable();
      }
    });
  }

  // Add Scam Alert
  if (alertForm) {
    alertForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("title").value.trim();
      const category = document.getElementById("category").value;
      const riskLevel = document.getElementById("riskLevel").value;
      const imagePath = document.getElementById("imagePath").value.trim();
      const indicator = document.getElementById("indicator").value.trim();
      const description = document.getElementById("description").value.trim();

      if (!title || !indicator || !description) return;

      const list = getAlerts();
      const today = new Date().toISOString().slice(0, 10);
      list.unshift({
        id: `alert-${Date.now()}`,
        title,
        category,
        riskLevel,
        image: imagePath || undefined,
        indicator,
        description,
        createdAt: today,
      });
      saveAlerts(list);
      alertForm.reset();
      renderAdminTable();
      showStatus("alertFormStatus", "New alert published to homepage.");
    });
  }

  // Add Global Attack Case
  if (attackForm) {
    attackForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("attackTitle").value.trim();
      const tag = document.getElementById("attackTag").value.trim();
      const yearRegion = document.getElementById("attackYearRegion").value.trim();
      const image = document.getElementById("attackImage").value.trim();
      const lesson = document.getElementById("attackLesson").value.trim();
      const description = document.getElementById("attackDesc").value.trim();

      if (!title || !tag || !description) return;

      const list = getAttacks();
      list.unshift({
        id: `attack-${Date.now()}`,
        title,
        tag,
        yearRegion: yearRegion || "Global",
        image: image || "images/attack-wannacry.jpg",
        lesson: lesson || "Keep systems patched and backed up.",
        description,
      });
      saveAttacks(list);
      attackForm.reset();
      renderAttacksTable();
      showStatus("attackFormStatus", "New attack case added to Global Attacks page.");
    });
  }

  // Add Malware Entry
  if (malwareForm) {
    malwareForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("malwareTitle").value.trim();
      const riskLevel = document.getElementById("malwareRisk").value;
      const badge = document.getElementById("malwareBadge").value.trim();
      const image = document.getElementById("malwareImage").value.trim();
      const description = document.getElementById("malwareDesc").value.trim();

      if (!title || !description) return;

      const list = getMalware();
      list.unshift({
        id: `malware-${Date.now()}`,
        title,
        riskLevel,
        badge: badge || (riskLevel === "High" ? "High Risk" : "Medium Risk"),
        image: image || "images/malware-trojan.jpg",
        description,
      });
      saveMalware(list);
      malwareForm.reset();
      renderMalwareTable();
      showStatus("malwareFormStatus", "New malware entry added to Malware Guide page.");
    });
  }

  // Add Agency Entry
  if (agencyForm) {
    agencyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("agencyName").value.trim();
      const badge = document.getElementById("agencyBadge").value.trim();
      const isHigh = document.getElementById("agencyPriority").value === "high";
      const url = document.getElementById("agencyUrl").value.trim();
      const buttonText = document.getElementById("agencyBtnText").value.trim();
      const description = document.getElementById("agencyDesc").value.trim();

      if (!name || !url || !description) return;

      const list = getAgencies();
      list.unshift({
        id: `agency-${Date.now()}`,
        name,
        badge: badge || "Official Agency",
        isHigh,
        url,
        buttonText: buttonText || "Open Website",
        description,
      });
      saveAgencies(list);
      agencyForm.reset();
      renderAgenciesTable();
      showStatus("agencyFormStatus", "New agency added to MY Agencies page.");
    });
  }

  if (resetDemoBtn) {
    resetDemoBtn.addEventListener("click", () => {
      resetDemoData();
      if (announcementInput) announcementInput.value = getAnnouncement();
      renderAllTables();
      showStatus("alertFormStatus", "All default sample data restored.");
    });
  }

  renderAllTables();
});