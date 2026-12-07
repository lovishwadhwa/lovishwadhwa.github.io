(() => {
  const data = window.RESUME_DATA;
  if (!data) return;

  const allSkills = Array.from(
    new Set(data.experience.flatMap((exp) => exp.skills))
  );
  const maxMonths = Math.max(...data.experience.map((e) => e.durationMonths || 12));

  const state = {
    activeId: data.experience[0].id,
    selectedSkill: null,
    layout: "interactive", // "interactive" | "all"
    paletteIndex: 0,
  };

  const $ = (sel) => document.querySelector(sel);

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("resume-theme", theme);
    const btn = $("#theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function initTheme() {
    const saved = localStorage.getItem("resume-theme");
    if (saved) {
      applyTheme(saved);
    } else {
      const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      applyTheme(prefersLight ? "light" : "dark");
    }
  }

  function renderHero() {
    const p = data.profile;
    $("#profile-name").textContent = p.name;
    $("#profile-headline").textContent = p.headline;
    $("#profile-tagline").textContent = p.tagline;
    $("#profile-exp-years").textContent = p.experienceYears;

    const metaItems = [
      `<span>${p.location}</span>`,
      `<a href="mailto:${p.email}">${p.email}</a>`,
      p.linkedin ? `<a href="${p.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>` : "",
      p.github ? `<a href="${p.github}" target="_blank" rel="noopener">GitHub ↗</a>` : "",
    ].filter(Boolean);
    $("#profile-meta").innerHTML = metaItems.join(' <span aria-hidden="true">·</span> ');
  }

  function matchesSkill(exp) {
    return !state.selectedSkill || exp.skills.includes(state.selectedSkill);
  }

  function selectSkill(skill) {
    state.selectedSkill = state.selectedSkill === skill ? null : skill;
    // If current active role doesn't match the newly selected skill, auto-jump to first matching role
    if (state.selectedSkill) {
      const cur = data.experience.find((e) => e.id === state.activeId);
      if (!cur || !matchesSkill(cur)) {
        const firstMatch = data.experience.find(matchesSkill);
        if (firstMatch) state.activeId = firstMatch.id;
      }
    }
    renderAll();
  }

  function renderRail() {
    const rail = $("#timeline-rail");
    rail.innerHTML = data.experience
      .map((exp) => {
        const isActive = exp.id === state.activeId;
        const isMatch = matchesSkill(exp);
        const pct = Math.max(25, Math.round((exp.durationMonths / maxMonths) * 100));
        return `
      <button type="button" class="rail-item ${isActive ? "active" : ""} ${
          state.selectedSkill && !isMatch ? "dimmed" : ""
        }" data-role-id="${exp.id}">
        <div class="rail-top">
          <span class="rail-company">${exp.company}</span>
          <span class="rail-period">${exp.period}</span>
        </div>
        <div class="rail-role">${exp.role}</div>
        <div class="rail-bar-track" aria-hidden="true">
          <div class="rail-bar-fill" style="width:${pct}%"></div>
        </div>
      </button>`;
      })
      .join("");

    rail.querySelectorAll("[data-role-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeId = btn.getAttribute("data-role-id");
        renderRail();
        renderStage();
      });
    });
  }

  function renderStage() {
    const idx = data.experience.findIndex((e) => e.id === state.activeId);
    const exp = data.experience[idx] || data.experience[0];
    const stage = $("#role-stage");

    stage.innerHTML = `
      <div>
        <div class="stage-top">
          <div>
            <h3 class="stage-role">${exp.role} · <span class="stage-company">${exp.company}</span></h3>
            <div class="stage-meta">${exp.period} · ${exp.location} · ${exp.domain}</div>
          </div>
          <span class="impact-badge">${exp.impactTag}</span>
        </div>
        <ul class="exp-bullets">
          ${exp.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
      </div>
      <div class="stage-footer">
        <div class="chip-list">
          ${exp.skills
            .map(
              (s) => `
            <button type="button" class="chip ${
              state.selectedSkill === s ? "selected" : ""
            }" data-skill="${s}">${s}</button>`
            )
            .join("")}
        </div>
        <div class="stage-nav">
          <button type="button" class="btn btn-sm" id="prev-role" ${idx <= 0 ? "disabled" : ""}>← Prev</button>
          <button type="button" class="btn btn-sm" id="next-role" ${
            idx >= data.experience.length - 1 ? "disabled" : ""
          }>Next →</button>
        </div>
      </div>
    `;

    stage.querySelectorAll("[data-skill]").forEach((btn) => {
      btn.addEventListener("click", () => selectSkill(btn.getAttribute("data-skill")));
    });

    $("#prev-role")?.addEventListener("click", () => stepRole(-1));
    $("#next-role")?.addEventListener("click", () => stepRole(1));
  }

  function stepRole(delta) {
    const idx = data.experience.findIndex((e) => e.id === state.activeId);
    const next = idx + delta;
    if (next >= 0 && next < data.experience.length) {
      state.activeId = data.experience[next].id;
      renderRail();
      renderStage();
    }
  }

  function renderAllRolesList() {
    const list = $("#all-roles-list");
    list.innerHTML = data.experience
      .map((exp) => {
        const isMatch = matchesSkill(exp);
        const cls = state.selectedSkill ? (isMatch ? "highlighted" : "dimmed") : "";
        return `
      <article class="exp-card ${cls}">
        <div class="stage-top">
          <div>
            <h3 class="stage-role">${exp.role} · <span class="stage-company">${exp.company}</span></h3>
            <div class="stage-meta">${exp.period} · ${exp.location}</div>
          </div>
          <span class="impact-badge">${exp.impactTag}</span>
        </div>
        <ul class="exp-bullets">
          ${exp.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
        <div class="chip-list">
          ${exp.skills
            .map(
              (s) => `
            <button type="button" class="chip ${
              state.selectedSkill === s ? "selected" : ""
            }" data-skill="${s}">${s}</button>`
            )
            .join("")}
        </div>
      </article>`;
      })
      .join("");

    list.querySelectorAll("[data-skill]").forEach((btn) => {
      btn.addEventListener("click", () => selectSkill(btn.getAttribute("data-skill")));
    });
  }

  function renderSkillsStrip() {
    const strip = $("#skills-strip");
    strip.innerHTML = allSkills
      .map(
        (s) => `
      <button type="button" class="chip ${
        state.selectedSkill === s ? "selected" : ""
      }" data-skill="${s}">${s}</button>`
      )
      .join("");

    strip.querySelectorAll("[data-skill]").forEach((btn) => {
      btn.addEventListener("click", () => selectSkill(btn.getAttribute("data-skill")));
    });
  }

  function renderFilterBanner() {
    const banner = $("#filter-banner");
    const label = $("#filter-banner-text");
    if (state.selectedSkill) {
      const count = data.experience.filter(matchesSkill).length;
      label.textContent = `Showing roles using ${state.selectedSkill} (${count} of ${data.experience.length})`;
      banner.classList.add("active");
    } else {
      banner.classList.remove("active");
    }
  }

  function renderEducation() {
    const e = data.education;
    $("#edu-card").innerHTML = `
      <div><strong>${e.institution}</strong> · ${e.degree}</div>
      <div class="edu-meta">${e.period} · GPA ${e.gpa}</div>
    `;
  }

  function renderAll() {
    renderFilterBanner();
    renderRail();
    renderStage();
    renderAllRolesList();
    renderSkillsStrip();
  }

  /* Command Palette */
  let paletteItems = [];
  let filteredPalette = [];

  function buildPaletteItems() {
    const items = [
      { label: "Print / Save PDF Resume", type: "Action", run: () => window.print() },
      {
        label: "Copy Email Address",
        type: "Action",
        run: () => {
          navigator.clipboard?.writeText(data.profile.email);
          showToast(`Copied ${data.profile.email}`);
        },
      },
      {
        label: "Toggle Dark / Light Theme",
        type: "Action",
        run: () => {
          const cur = document.documentElement.getAttribute("data-theme");
          applyTheme(cur === "dark" ? "light" : "dark");
        },
      },
    ];

    data.experience.forEach((exp) => {
      items.push({
        label: `${exp.company} — ${exp.role} (${exp.period})`,
        type: "Role",
        run: () => {
          state.activeId = exp.id;
          renderRail();
          renderStage();
          $("#experience")?.scrollIntoView({ behavior: "smooth" });
        },
      });
    });

    allSkills.forEach((skill) => {
      items.push({
        label: `Filter by ${skill}`,
        type: "Skill",
        run: () => {
          selectSkill(skill);
          $("#experience")?.scrollIntoView({ behavior: "smooth" });
        },
      });
    });

    return items;
  }

  function openPalette() {
    paletteItems = buildPaletteItems();
    $("#palette-backdrop").classList.add("open");
    const input = $("#palette-input");
    input.value = "";
    state.paletteIndex = 0;
    renderPalette("");
    setTimeout(() => input.focus(), 10);
  }

  function closePalette() {
    $("#palette-backdrop").classList.remove("open");
  }

  function renderPalette(query) {
    const q = query.trim().toLowerCase();
    filteredPalette = q
      ? paletteItems.filter(
          (i) => i.label.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)
        )
      : paletteItems.slice(0, 10);

    if (state.paletteIndex >= filteredPalette.length) state.paletteIndex = 0;

    const list = $("#palette-list");
    if (filteredPalette.length === 0) {
      list.innerHTML = `<div style="padding:12px; color:var(--text-subtle); font-size:13px;">No matches.</div>`;
      return;
    }

    list.innerHTML = filteredPalette
      .map(
        (item, idx) => `
      <button type="button" class="palette-item ${
        idx === state.paletteIndex ? "selected" : ""
      }" data-pidx="${idx}">
        <span>${item.label}</span>
        <span class="palette-item-type">${item.type}</span>
      </button>`
      )
      .join("");

    list.querySelectorAll("[data-pidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-pidx"));
        closePalette();
        filteredPalette[idx]?.run();
      });
    });
  }

  function wireControls() {
    $("#theme-toggle")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    $("#print-btn")?.addEventListener("click", () => window.print());
    $("#hero-print-btn")?.addEventListener("click", () => window.print());

    $("#copy-email-btn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(data.profile.email);
      showToast(`Copied ${data.profile.email}`);
    });

    $("#clear-filters")?.addEventListener("click", () => {
      state.selectedSkill = null;
      renderAll();
    });

    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.getAttribute("data-layout");
        document.body.classList.toggle("all-roles-mode", state.layout === "all");
        document.querySelectorAll("[data-layout]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
      });
    });

    $("#open-palette")?.addEventListener("click", openPalette);
    $("#palette-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "palette-backdrop") closePalette();
    });

    $("#palette-input")?.addEventListener("input", (e) => {
      state.paletteIndex = 0;
      renderPalette(e.target.value);
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if ($("#palette-backdrop").classList.contains("open")) closePalette();
        else openPalette();
        return;
      }

      if ($("#palette-backdrop").classList.contains("open")) {
        if (e.key === "Escape") closePalette();
        else if (e.key === "ArrowDown") {
          e.preventDefault();
          state.paletteIndex = (state.paletteIndex + 1) % Math.max(filteredPalette.length, 1);
          renderPalette($("#palette-input").value);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          state.paletteIndex =
            (state.paletteIndex - 1 + Math.max(filteredPalette.length, 1)) %
            Math.max(filteredPalette.length, 1);
          renderPalette($("#palette-input").value);
        } else if (e.key === "Enter") {
          e.preventDefault();
          const chosen = filteredPalette[state.paletteIndex];
          closePalette();
          chosen?.run();
        }
        return;
      }

      // Keyboard navigation across timeline roles when not typing in an input
      if (
        state.layout === "interactive" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          stepRole(1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          stepRole(-1);
        }
      }
    });
  }

  initTheme();
  renderHero();
  renderEducation();
  renderAll();
  wireControls();
})();
