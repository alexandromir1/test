/**
 * Shared UI logic for Benchmark mockups
 */
(function () {
  const FREQUENCIES = [
    "Раз в день",
    "Раз в неделю",
    "Раз в месяц",
    "Раз в квартал",
    "Раз в полгода",
    "Раз в год",
  ];

  const BENCHMARKS = [
    "Мосбиржа_60_РТС_20_Золото_20",
    "Мосбиржа_100",
    "РТС_50_Золото_50",
    "Мосбиржа_40_РТС_40_Золото_20",
  ];

  // Known formulas: order-independent match by name+weight
  const KNOWN_FORMULAS = [
    {
      name: "Мосбиржа_60_РТС_20_Золото_20",
      parts: [
        { kind: "index", name: "Мосбиржа", pct: 60 },
        { kind: "index", name: "РТС", pct: 20 },
        { kind: "asset", name: "Золото", pct: 20 },
      ],
    },
  ];

  const INDEXES = ["Мосбиржа", "РТС", "IMOEX", "RGBI"];
  const ASSETS = ["Золото", "Серебро", "Нефть Brent", "USD/RUB"];

  let matchLocked = false; // save disabled when match found until applied/dismissed

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function toast(msg) {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function closeAllDropdowns(except) {
    $$(".field.open").forEach((f) => {
      if (f !== except) f.classList.remove("open");
    });
  }

  function initDropdown(field) {
    const control = $(".field-control", field);
    const menu = $(".dropdown", field);
    const valueEl = $(".field-value", field);
    if (!control || !menu) return;
    if (field.dataset.ddInit) return;
    field.dataset.ddInit = "1";

    control.addEventListener("click", (e) => {
      if (control.disabled || control.classList.contains("disabled")) return;
      e.stopPropagation();
      const willOpen = !field.classList.contains("open");
      closeAllDropdowns();
      if (willOpen) field.classList.add("open");
    });

    menu.addEventListener("click", (e) => {
      const item = e.target.closest(".dropdown-item");
      if (!item) return;
      $$(".dropdown-item", menu).forEach((i) => i.classList.remove("selected"));
      item.classList.add("selected");
      if (valueEl) {
        valueEl.textContent = item.dataset.value || item.textContent.trim();
        valueEl.classList.remove("placeholder");
      }
      field.classList.remove("open");
      field.dispatchEvent(
        new CustomEvent("change", {
          detail: { value: item.dataset.value || item.textContent.trim() },
          bubbles: true,
        })
      );
      checkMatch();
    });
  }

  function buildDropdownItems(list, selected) {
    return list
      .map((v) => {
        const sel = v === selected ? " selected" : "";
        const check =
          v === selected
            ? `<svg class="check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l5 5L20 7"/></svg>`
            : "";
        return `<button type="button" class="dropdown-item${sel}" data-value="${v}"><span>${v}</span>${check}</button>`;
      })
      .join("");
  }

  function indexRow(value, pct, readonly) {
    const pctVal = pct != null ? pct + "%" : "";
    const dis = readonly ? " disabled" : "";
    const dcls = readonly ? " disabled" : "";
    return `
      <div class="item-row" data-kind="index">
        <div class="field index-field has-ext-label">
          <span class="field-ext-label">Индекс</span>
          <div class="field-box">
            <button type="button" class="field-control${dcls}"${dis}><span class="field-value${value ? "" : " placeholder"}">${value || ""}</span></button>
            <span class="field-chevron"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            <div class="dropdown">${buildDropdownItems(INDEXES, value)}</div>
          </div>
        </div>
        <div class="field pct-field has-ext-label">
          <span class="field-ext-label">Процент</span>
          <div class="field-box">
            <input class="field-control pct-input" type="text" value="${pctVal}"${dis} />
          </div>
        </div>
        <div class="row-actions">
          <button type="button" class="icon-btn btn-clear" title="Очистить" aria-label="Очистить"${dis}>
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <button type="button" class="icon-btn btn-remove" title="Удалить" aria-label="Удалить"${dis}>
            <svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </div>`;
  }

  function assetRow(value, pct, readonly) {
    const pctVal = pct != null ? pct + "%" : "";
    const dis = readonly ? " disabled" : "";
    const dcls = readonly ? " disabled" : "";
    return `
      <div class="item-row" data-kind="asset">
        <div class="field asset-field has-ext-label">
          <span class="field-ext-label">Актив</span>
          <div class="field-box">
            <button type="button" class="field-control${dcls}"${dis}><span class="field-value${value ? "" : " placeholder"}">${value || ""}</span></button>
            <span class="field-chevron"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
            <div class="dropdown">${buildDropdownItems(ASSETS, value)}</div>
          </div>
        </div>
        <div class="field pct-field has-ext-label">
          <span class="field-ext-label">Процент</span>
          <div class="field-box">
            <input class="field-control pct-input" type="text" value="${pctVal}"${dis} />
          </div>
        </div>
        <div class="row-actions">
          <button type="button" class="icon-btn btn-clear" title="Очистить" aria-label="Очистить"${dis}>
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <button type="button" class="icon-btn btn-remove" title="Удалить" aria-label="Удалить"${dis}>
            <svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </div>`;
  }

  function parsePct(el) {
    const n = parseFloat(String(el.value).replace("%", "").replace(",", "."));
    return isNaN(n) ? 0 : n;
  }

  function sumPercents() {
    return $$(".pct-input").reduce((a, el) => a + parsePct(el), 0);
  }

  function collectParts() {
    return $$(".item-row")
      .map((row) => {
        const name = ($(".field-value", row)?.textContent || "").trim();
        const pct = parsePct($(".pct-input", row) || { value: "" });
        return { kind: row.dataset.kind, name, pct };
      })
      .filter((p) => p.name && p.pct > 0);
  }

  function signature(parts) {
    return parts
      .map((p) => `${p.kind}:${p.name}:${p.pct}`)
      .sort()
      .join("|");
  }

  function findMatchingFormula() {
    const parts = collectParts();
    if (parts.length === 0) return null;
    const sig = signature(parts);
    return KNOWN_FORMULAS.find((f) => signature(f.parts) === sig) || null;
  }

  function updateStatus() {
    const card = $("#statusCard");
    if (!card) return;
    const sum = Math.round(sumPercents() * 10) / 10;
    const titleEl = $("#statusTitle", card) || $(".status-card-title span", card);
    const subEl = $("#statusSub", card);
    const fill = $(".status-bar-fill", card);

    card.classList.remove("ok", "under", "over", "warn", "hidden");

    if ($$(".item-row").length === 0 && sum === 0) {
      card.classList.add("hidden");
      return;
    }

    if (fill) fill.style.width = Math.min(sum, 100) + "%";

    if (sum === 100) {
      card.classList.add("ok");
      if (titleEl) titleEl.textContent = "Распределено 100%";
      if (subEl) subEl.classList.add("hidden");
    } else if (sum < 100) {
      const left = Math.round((100 - sum) * 10) / 10;
      card.classList.add("under");
      if (titleEl) titleEl.textContent = `Распределите ${left}%`;
      if (subEl) {
        subEl.textContent = `Распределено ${sum}%`;
        subEl.classList.remove("hidden");
      }
      if (fill) fill.style.width = sum + "%";
    } else {
      const over = Math.round((sum - 100) * 10) / 10;
      card.classList.add("over");
      if (titleEl) titleEl.textContent = `Уменьшите ${over}%`;
      if (subEl) {
        subEl.textContent = `Распределено ${sum}%`;
        subEl.classList.remove("hidden");
      }
      if (fill) fill.style.width = "100%";
    }

    updateSaveButton();
  }

  function updateSaveButton() {
    const btn = $("#btnSave");
    if (!btn) return;
    const sum = Math.round(sumPercents() * 10) / 10;
    const createOn = $("#createFormula")?.checked;
    const freq = ($("#freqValue")?.textContent || "").trim();
    const formula = ($("#formulaValue")?.textContent || "").trim();
    const view = $("#benchmarkForm")?.classList.contains("is-view");

    let ok = false;
    if (view) {
      ok = false; // disabled in view on some mocks — keep enabled yellow in view for apply flow; actually view shows yellow save
      ok = true;
    } else if (createOn) {
      ok = sum === 100 && !!freq && !matchLocked;
    } else {
      ok = !!formula && !!freq;
    }

    // In view mode keep button enabled visually (as on screenshot)
    if (view) {
      btn.disabled = false;
      btn.classList.remove("disabled");
      return;
    }

    btn.disabled = !ok;
    btn.classList.toggle("disabled", !ok);
  }

  function showMatchBanner(formula) {
    const banner = $("#matchBanner");
    if (!banner) return;
    if (!formula) {
      banner.classList.add("hidden");
      matchLocked = false;
      updateSaveButton();
      return;
    }
    const link = $("#matchLink", banner);
    if (link) {
      link.textContent = formula.name;
      link.dataset.formula = formula.name;
    }
    banner.classList.remove("hidden");
    matchLocked = true;
    updateSaveButton();
  }

  function checkMatch() {
    if (!$("#createFormula")?.checked) {
      showMatchBanner(null);
      return;
    }
    const found = findMatchingFormula();
    showMatchBanner(found);
  }

  function setRowsEditable(editable) {
    const root = $("#createBlock");
    if (!root) return;
    $$(".field-control, .pct-input, .btn-remove, .btn-clear", root).forEach((el) => {
      el.disabled = !editable;
      if (el.matches("button.field-control") || el.matches("button.icon-btn")) {
        el.classList.toggle("disabled", !editable);
      }
    });
    $$(".add-link", root).forEach((el) => el.classList.toggle("hidden", !editable));
  }

  function bindRowList(container) {
    if (!container) return;
    if (container.dataset.bound) {
      $$(".field", container).forEach(initDropdown);
      return;
    }
    container.dataset.bound = "1";
    $$(".field", container).forEach(initDropdown);
    container.addEventListener("click", (e) => {
      const remove = e.target.closest(".btn-remove");
      const clear = e.target.closest(".btn-clear");
      if (remove && !remove.disabled) {
        remove.closest(".item-row").remove();
        refreshAll();
      }
      if (clear && !clear.disabled) {
        const row = clear.closest(".item-row");
        const val = $(".field-value", row);
        const pct = $(".pct-input", row);
        if (val) {
          val.textContent = "";
          val.classList.add("placeholder");
        }
        if (pct) pct.value = "";
        refreshAll();
      }
    });
    container.addEventListener("input", (e) => {
      if (e.target.classList.contains("pct-input")) refreshAll();
    });
  }

  function refreshAll() {
    updateSectionPercents();
    updateStatus();
    checkMatch();
  }

  function updateSectionPercents() {
    const idxSum = $$('[data-kind="index"] .pct-input').reduce((a, el) => a + parsePct(el), 0);
    const astSum = $$('[data-kind="asset"] .pct-input').reduce((a, el) => a + parsePct(el), 0);
    const idxBadge = $("#indexesPct");
    const astBadge = $("#assetsPct");
    if (idxBadge) {
      idxBadge.textContent = Math.round(idxSum) + "%";
      idxBadge.classList.toggle("hidden", idxSum === 0 && $$('[data-kind="index"]').length === 0);
    }
    if (astBadge) {
      astBadge.textContent = Math.round(astSum) + "%";
      astBadge.classList.toggle("hidden", astSum === 0 && $$('[data-kind="asset"]').length === 0);
    }
  }

  function setViewMode(on) {
    const root = $("#benchmarkForm");
    if (!root) return;
    root.classList.toggle("is-view", on);
    setRowsEditable(!on && !!$("#createFormula")?.checked);
    const formulaControl = $("#formulaField .field-control");
    if (formulaControl && on) {
      formulaControl.disabled = false;
      formulaControl.classList.remove("disabled");
    }
    const cb = $("#createFormula");
    if (cb) cb.disabled = false;
    updateSaveButton();
  }

  function setCreateFormula(on) {
    const createBlock = $("#createBlock");
    const formulaField = $("#formulaField");
    if (formulaField) {
      const control = $(".field-control", formulaField);
      if (control) {
        control.disabled = on;
        control.classList.toggle("disabled", on);
      }
    }
    if (on) {
      const val = $("#formulaValue");
      if (val) {
        val.textContent = "";
        val.classList.add("placeholder");
      }
      if (createBlock) createBlock.classList.remove("hidden");
      setRowsEditable(true);
      showMatchBanner(null);
    } else {
      showMatchBanner(null);
      const hasFormula = !!($("#formulaValue")?.textContent || "").trim();
      if (createBlock) {
        createBlock.classList.toggle("hidden", !hasFormula && $$(".item-row").length === 0);
      }
      setRowsEditable(false);
    }
    const root = $("#benchmarkForm");
    if (root) root.classList.toggle("is-view", !on && !!($("#formulaValue")?.textContent || "").trim());
    refreshAll();
  }

  function openModal(formulaName) {
    const overlay = $("#benchmarkModal");
    if (!overlay) return;
    const f = KNOWN_FORMULAS.find((x) => x.name === formulaName) || KNOWN_FORMULAS[0];
    $("#modalSubtitle").textContent = f.name;
    const idxBody = $("#modalIndexes");
    const astBody = $("#modalAssets");
    const indexes = f.parts.filter((p) => p.kind === "index");
    const assets = f.parts.filter((p) => p.kind === "asset");
    const idxPct = indexes.reduce((a, p) => a + p.pct, 0);
    const astPct = assets.reduce((a, p) => a + p.pct, 0);
    $("#modalIndexesPct").textContent = idxPct + "%";
    $("#modalAssetsPct").textContent = astPct + "%";
    idxBody.innerHTML = indexes
      .map(
        (p) => `
      <div class="modal-row">
        <div class="field has-ext-label">
          <span class="field-ext-label">Индекс</span>
          <div class="field-box"><div class="field-control disabled"><span class="field-value">${p.name}</span></div></div>
        </div>
        <div class="field pct-field has-ext-label">
          <span class="field-ext-label">Процент</span>
          <div class="field-box"><div class="field-control disabled"><span class="field-value">${p.pct}</span></div></div>
        </div>
      </div>`
      )
      .join("");
    astBody.innerHTML = assets
      .map(
        (p) => `
      <div class="modal-row">
        <div class="field has-ext-label">
          <span class="field-ext-label">Актив</span>
          <div class="field-box"><div class="field-control disabled"><span class="field-value">${p.name}</span></div></div>
        </div>
        <div class="field pct-field has-ext-label">
          <span class="field-ext-label">Процент</span>
          <div class="field-box"><div class="field-control disabled"><span class="field-value">${p.pct}</span></div></div>
        </div>
      </div>`
      )
      .join("");
    overlay.classList.add("open");
    overlay.dataset.formula = f.name;
  }

  function closeModal() {
    $("#benchmarkModal")?.classList.remove("open");
  }

  function applyMatchedFormula(name) {
    const f = KNOWN_FORMULAS.find((x) => x.name === name) || KNOWN_FORMULAS[0];
    $("#createFormula").checked = false;
    $("#formulaValue").textContent = f.name;
    $("#formulaValue").classList.remove("placeholder");
    const indexes = f.parts.filter((p) => p.kind === "index");
    const assets = f.parts.filter((p) => p.kind === "asset");
    resetLists();
    $("#indexesList").innerHTML = indexes.map((p) => indexRow(p.name, p.pct, true)).join("");
    $("#assetsList").innerHTML = assets.map((p) => assetRow(p.name, p.pct, true)).join("");
    $("#createBlock").classList.remove("hidden");
    bindRowList($("#indexesList"));
    bindRowList($("#assetsList"));
    matchLocked = false;
    showMatchBanner(null);
    setCreateFormula(false);
    setRowsEditable(false);
    refreshAll();
    closeModal();
    toast("Формула применена");
  }

  function resetLists() {
    const il = $("#indexesList");
    const al = $("#assetsList");
    if (il) {
      il.innerHTML = "";
      delete il.dataset.bound;
    }
    if (al) {
      al.innerHTML = "";
      delete al.dataset.bound;
    }
  }

  function applyPreset(name) {
    matchLocked = false;
    closeModal();
    $("#tooltipFormula")?.classList.remove("show");
    showMatchBanner(null);

    if (name === "empty") {
      $("#createFormula").checked = false;
      setCreateFormula(false);
      setViewMode(false);
      resetLists();
      $("#formulaValue").textContent = "";
      $("#formulaValue").classList.add("placeholder");
      $("#freqValue").textContent = "";
      $("#freqValue").classList.add("placeholder");
      $("#statusCard").classList.add("hidden");
    } else if (name === "create") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      resetLists();
      $("#indexesList").innerHTML = indexRow("", null);
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      refreshAll();
    } else if (name === "underfill") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      resetLists();
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 35) + indexRow("РТС", 20);
      $("#assetsList").innerHTML = assetRow("Золото", 20);
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      $("#tooltipFormula")?.classList.add("show");
      refreshAll();
    } else if (name === "filled") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      resetLists();
      // 100%, но веса ≠ известному бенчмарку → без баннера совпадения
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 70) + indexRow("РТС", 10);
      $("#assetsList").innerHTML = assetRow("Золото", 20);
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      refreshAll();
    } else if (name === "match") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      resetLists();
      // other order — still matches
      $("#indexesList").innerHTML = indexRow("РТС", 20) + indexRow("Мосбиржа", 60);
      $("#assetsList").innerHTML = assetRow("Золото", 20);
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      refreshAll();
    } else if (name === "overfill") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      resetLists();
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 60) + indexRow("РТС", 20);
      $("#assetsList").innerHTML = assetRow("Золото", 45);
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      refreshAll();
      showMatchBanner(null);
      matchLocked = false;
      updateSaveButton();
    } else if (name === "view") {
      $("#createFormula").checked = false;
      $("#formulaValue").textContent = "Мосбиржа_60_РТС_20_Золото_20";
      $("#formulaValue").classList.remove("placeholder");
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      resetLists();
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 60, true) + indexRow("РТС", 20, true);
      $("#assetsList").innerHTML = assetRow("Золото", 20, true);
      $("#createBlock").classList.remove("hidden");
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      setCreateFormula(false);
      setRowsEditable(false);
      refreshAll();
    } else if (name === "modal") {
      applyPreset("match");
      openModal("Мосбиржа_60_РТС_20_Золото_20");
    }

    $$(".mode-chip").forEach((c) => c.classList.toggle("active", c.dataset.mode === name));
  }

  function initInteractive() {
    const formulaMenu = $("#formulaField .dropdown");
    const freqMenu = $("#freqField .dropdown");
    if (formulaMenu) formulaMenu.innerHTML = buildDropdownItems(BENCHMARKS, null);
    if (freqMenu) freqMenu.innerHTML = buildDropdownItems(FREQUENCIES, null);

    $$(".field").forEach(initDropdown);
    document.addEventListener("click", () => closeAllDropdowns());

    const createCb = $("#createFormula");
    if (createCb) {
      createCb.addEventListener("change", () => {
        if (createCb.checked) {
          resetLists();
          setCreateFormula(true);
          $("#indexesList").innerHTML = indexRow("", null);
          bindRowList($("#indexesList"));
          bindRowList($("#assetsList"));
          refreshAll();
        } else {
          setCreateFormula(false);
          resetLists();
          $("#createBlock").classList.add("hidden");
          $("#statusCard").classList.add("hidden");
          updateSaveButton();
        }
      });
    }

    $("#addIndex")?.addEventListener("click", () => {
      $("#indexesList").insertAdjacentHTML("beforeend", indexRow("", null));
      const row = $("#indexesList .item-row:last-child");
      $$(".field", row).forEach(initDropdown);
      refreshAll();
    });

    $("#addAsset")?.addEventListener("click", () => {
      $("#assetsList").insertAdjacentHTML("beforeend", assetRow("", null));
      const row = $("#assetsList .item-row:last-child");
      $$(".field", row).forEach(initDropdown);
      refreshAll();
    });

    bindRowList($("#indexesList"));
    bindRowList($("#assetsList"));

    $("#formulaField")?.addEventListener("change", (e) => {
      const v = e.detail?.value;
      if (!v) return;
      const f = KNOWN_FORMULAS.find((x) => x.name === v);
      if (f) {
        $("#createFormula").checked = false;
        $("#formulaValue").textContent = f.name;
        $("#formulaValue").classList.remove("placeholder");
        resetLists();
        $("#indexesList").innerHTML = f.parts
          .filter((p) => p.kind === "index")
          .map((p) => indexRow(p.name, p.pct, true))
          .join("");
        $("#assetsList").innerHTML = f.parts
          .filter((p) => p.kind === "asset")
          .map((p) => assetRow(p.name, p.pct, true))
          .join("");
        $("#createBlock").classList.remove("hidden");
        bindRowList($("#indexesList"));
        bindRowList($("#assetsList"));
        setCreateFormula(false);
        setRowsEditable(false);
        refreshAll();
      }
    });

    $("#freqField")?.addEventListener("change", () => updateSaveButton());

    $("#btnSave")?.addEventListener("click", () => {
      if ($("#btnSave").disabled) return;
      toast("Сохранено (макет)");
    });

    $("#matchLink")?.addEventListener("click", () => {
      openModal($("#matchLink").dataset.formula || KNOWN_FORMULAS[0].name);
    });

    $("#btnApplyMatch")?.addEventListener("click", () => {
      openModal($("#matchLink")?.dataset.formula || KNOWN_FORMULAS[0].name);
    });

    $("#modalCancel")?.addEventListener("click", closeModal);
    $("#modalClose")?.addEventListener("click", closeModal);
    $("#modalApply")?.addEventListener("click", () => {
      applyMatchedFormula($("#benchmarkModal").dataset.formula);
    });
    $("#benchmarkModal")?.addEventListener("click", (e) => {
      if (e.target === $("#benchmarkModal")) closeModal();
    });

    $$(".mode-chip").forEach((chip) => {
      chip.addEventListener("click", () => applyPreset(chip.dataset.mode));
    });

    $$(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        if (tab.dataset.tab !== "benchmark") {
          toast("Вкладка «" + tab.textContent.trim() + "» — заглушка");
        }
      });
    });

    applyPreset("empty");
  }

  function initStaticDropdowns() {
    $$(".field").forEach(initDropdown);
    document.addEventListener("click", () => closeAllDropdowns());
    $("#btnSave")?.addEventListener("click", () => toast("Сохранено (макет)"));
    $$(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
      });
    });
    $("#matchLink")?.addEventListener("click", () => openModal($("#matchLink").dataset.formula || KNOWN_FORMULAS[0].name));
    $("#btnApplyMatch")?.addEventListener("click", () => openModal($("#matchLink")?.dataset.formula || KNOWN_FORMULAS[0].name));
    $("#modalCancel")?.addEventListener("click", closeModal);
    $("#modalClose")?.addEventListener("click", closeModal);
    $("#modalApply")?.addEventListener("click", () => {
      closeModal();
      toast("Формула применена (макет)");
    });
    $("#benchmarkModal")?.addEventListener("click", (e) => {
      if (e.target.id === "benchmarkModal") closeModal();
    });
    if (document.body.dataset.openModal === "1") {
      openModal(KNOWN_FORMULAS[0].name);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page === "interactive") initInteractive();
    else initStaticDropdowns();
  });

  window.BenchmarkMock = { applyPreset, openModal, closeModal, FREQUENCIES, BENCHMARKS };
})();
