(function () {
  const STORAGE_KEY = "cyberguard_scam_checklist_v1";

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      
    }
  }

  function initChecklist() {
    const container = document.getElementById("checklistItems");
    if (!container) return;

    const checkboxes = Array.from(
      container.querySelectorAll('input[type="checkbox"][data-step]')
    );
    const progressFill = document.getElementById("checklistProgressFill");
    const progressText = document.getElementById("checklistProgressText");
    const resetBtn = document.getElementById("resetChecklistBtn");
    const total = checkboxes.length;

    let state = loadState();

    function updateUI() {
      let completed = 0;
      checkboxes.forEach((cb) => {
        const label = cb.closest(".checklist-item");
        if (cb.checked) {
          completed++;
          if (label) label.classList.add("completed");
        } else {
          if (label) label.classList.remove("completed");
        }
      });

      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) {
        progressText.textContent = `${completed} / ${total} completed`;
      }
    }

    
    checkboxes.forEach((cb) => {
      const key = cb.dataset.step;
      cb.checked = Boolean(state[key]);

      cb.addEventListener("change", () => {
        state[key] = cb.checked;
        saveState(state);
        updateUI();
      });
    });

   
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state = {};
        saveState(state);
        checkboxes.forEach((cb) => {
          cb.checked = false;
        });
        updateUI();
      });
    }

    updateUI();
  }

  document.addEventListener("DOMContentLoaded", initChecklist);
})();