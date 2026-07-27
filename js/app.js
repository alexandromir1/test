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

  const INDEXES = ["Мосбиржа", "РТС", "IMOEX", "RGBI"];
  const ASSETS = ["Золото", "Серебро", "Нефть Brent", "USD/RUB"];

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
        })
      );
    });
  }

  function buildDropdownItems(list, selected) {
    return list
      .map((v) => {
        const sel = v === selected ? " selected" : "";
        const check = v === selected
          ? `<svg class="check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l5 5L20 7"/></svg>`
          : "";
        return `<button type="button" class="dropdown-item${sel}" data-value="${v}"><span>${v}</span>${check}</button>`;
      })
      .join("");
  }

  function indexRow(value, pct) {
    return `
      <div class="item-row" data-kind="index">
        <div class="field index-field">
          <span class="field-floating-label">Индекс</span>
          <button type="button" class="field-control"><span class="field-value">${value || ""}</span></button>
          <span class="field-chevron"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
          <div class="dropdown">${buildDropdownItems(INDEXES, value)}</div>
        </div>
        <div class="field pct-field">
          <span class="field-floating-label">Процент</span>
          <input class="field-control pct-input" type="text" value="${pct != null ? pct + "%" : ""}" />
        </div>
        <div class="row-actions">
          <button type="button" class="icon-btn btn-clear" title="Очистить" aria-label="Очистить">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <button type="button" class="icon-btn btn-remove" title="Удалить" aria-label="Удалить">
            <svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </div>`;
  }

  function assetRow(value, pct) {
    return `
      <div class="item-row" data-kind="asset">
        <div class="field asset-field">
          <span class="field-floating-label">Актив</span>
          <button type="button" class="field-control"><span class="field-value">${value || ""}</span></button>
          <span class="field-chevron"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>
          <div class="dropdown">${buildDropdownItems(ASSETS, value)}</div>
        </div>
        <div class="field pct-field">
          <span class="field-floating-label">Процент</span>
          <input class="field-control pct-input" type="text" value="${pct != null ? pct + "%" : ""}" />
        </div>
        <div class="row-actions">
          <button type="button" class="icon-btn btn-clear" title="Очистить" aria-label="Очистить">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <button type="button" class="icon-btn btn-remove" title="Удалить" aria-label="Удалить">
            <svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </div>`;
  }

  function sumPercents() {
    let sum = 0;
    $$(".pct-input").forEach((inp) => {
      const n = parseFloat(String(inp.value).replace("%", "").replace(",", "."));
      if (!isNaN(n)) sum += n;
    });
    return sum;
  }

  function updateStatus() {
    const card = $("#statusCard");
    if (!card) return;
    const sum = Math.round(sumPercents() * 10) / 10;
    const title = $(".status-card-title span", card);
    const fill = $(".status-bar-fill", card);
    if (title) title.textContent = `Распределено ${sum}%`;
    if (fill) fill.style.width = Math.min(sum, 100) + "%";
    card.classList.toggle("warn", sum !== 100);
    card.classList.toggle("hidden", $$(".item-row").length === 0);
  }

  function bindRowList(container) {
    if (!container) return;
    $$(".field", container).forEach(initDropdown);
    container.addEventListener("click", (e) => {
      const remove = e.target.closest(".btn-remove");
      const clear = e.target.closest(".btn-clear");
      if (remove) {
        remove.closest(".item-row").remove();
        updateStatus();
        updateSectionPercents();
      }
      if (clear) {
        const row = clear.closest(".item-row");
        const val = $(".field-value", row);
        const pct = $(".pct-input", row);
        if (val) {
          val.textContent = "";
          val.classList.add("placeholder");
        }
        if (pct) pct.value = "";
        updateStatus();
        updateSectionPercents();
      }
    });
    container.addEventListener("input", (e) => {
      if (e.target.classList.contains("pct-input")) {
        updateStatus();
        updateSectionPercents();
      }
    });
  }

  function updateSectionPercents() {
    const idxSum = $$('[data-kind="index"] .pct-input').reduce((a, el) => {
      const n = parseFloat(String(el.value).replace("%", ""));
      return a + (isNaN(n) ? 0 : n);
    }, 0);
    const astSum = $$('[data-kind="asset"] .pct-input').reduce((a, el) => {
      const n = parseFloat(String(el.value).replace("%", ""));
      return a + (isNaN(n) ? 0 : n);
    }, 0);
    const idxBadge = $("#indexesPct");
    const astBadge = $("#assetsPct");
    if (idxBadge) idxBadge.textContent = Math.round(idxSum) + "%";
    if (astBadge) astBadge.textContent = Math.round(astSum) + "%";
  }

  function setViewMode(on) {
    const root = $("#benchmarkForm");
    if (!root) return;
    root.classList.toggle("is-view", on);
    $$(".field-control, .pct-input, .checkbox-row input, .btn-save, .btn-remove, .btn-clear", root).forEach(
      (el) => {
        el.disabled = on;
        if (el.matches("button.field-control") || el.matches(".btn-save")) {
          el.classList.toggle("disabled", on);
        }
      }
    );
    // В просмотре нет кнопок «добавить», иконки строк остаются (как на макете)
    $$(".add-link", root).forEach((el) => el.classList.toggle("hidden", on));
    const note = $("#viewAnnotation");
    if (note) note.classList.toggle("hidden", !on);
  }

  function setCreateFormula(on) {
    const createBlock = $("#createBlock");
    const formulaField = $("#formulaField");
    if (createBlock) createBlock.classList.toggle("hidden", !on);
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
    }
    updateStatus();
  }

  function applyPreset(name) {
    if (name === "empty") {
      $("#createFormula").checked = false;
      setCreateFormula(false);
      setViewMode(false);
      $("#indexesList").innerHTML = "";
      $("#assetsList").innerHTML = "";
      $("#formulaValue").textContent = "";
      $("#formulaValue").classList.add("placeholder");
      $("#freqValue").textContent = "";
      $("#freqValue").classList.add("placeholder");
      $("#statusCard").classList.add("hidden");
      $("#viewAnnotation").classList.add("hidden");
    } else if (name === "create") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      $("#indexesList").innerHTML = "";
      $("#assetsList").innerHTML = "";
      $("#freqValue").textContent = "Раз в день";
      $("#freqValue").classList.remove("placeholder");
      $$("#freqField .dropdown-item").forEach((i) => {
        i.classList.toggle("selected", i.dataset.value === "Раз в день");
      });
      $("#statusCard").classList.add("hidden");
      $("#viewAnnotation").classList.add("hidden");
      // open freq dropdown to match screenshot
      closeAllDropdowns();
      $("#freqField").classList.add("open");
    } else if (name === "view") {
      $("#createFormula").checked = false;
      setCreateFormula(false);
      $("#formulaValue").textContent = "Мосбиржа_60_РТС_20_Золото_20";
      $("#formulaValue").classList.remove("placeholder");
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 60) + indexRow("РТС", 20);
      $("#assetsList").innerHTML = assetRow("Золото", 20);
      $("#createBlock").classList.remove("hidden");
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      updateSectionPercents();
      updateStatus();
      setViewMode(true);
    } else if (name === "filled") {
      $("#createFormula").checked = true;
      setCreateFormula(true);
      setViewMode(false);
      $("#indexesList").innerHTML = indexRow("Мосбиржа", 60) + indexRow("РТС", 20);
      $("#assetsList").innerHTML = assetRow("Золото", 20);
      $("#freqValue").textContent = "Раз в месяц";
      $("#freqValue").classList.remove("placeholder");
      bindRowList($("#indexesList"));
      bindRowList($("#assetsList"));
      updateSectionPercents();
      updateStatus();
      $("#viewAnnotation").classList.add("hidden");
    }

    $$(".mode-chip").forEach((c) => c.classList.toggle("active", c.dataset.mode === name));
  }

  function initInteractive() {
    // Populate formula & frequency dropdowns
    const formulaMenu = $("#formulaField .dropdown");
    const freqMenu = $("#freqField .dropdown");
    if (formulaMenu) formulaMenu.innerHTML = buildDropdownItems(BENCHMARKS, null);
    if (freqMenu) freqMenu.innerHTML = buildDropdownItems(FREQUENCIES, null);

    $$(".field").forEach(initDropdown);

    document.addEventListener("click", () => closeAllDropdowns());

    const createCb = $("#createFormula");
    if (createCb) {
      createCb.addEventListener("change", () => {
        setCreateFormula(createCb.checked);
        if (createCb.checked) {
          $("#statusCard").classList.toggle("hidden", $$(".item-row").length === 0);
        } else {
          $("#indexesList").innerHTML = "";
          $("#assetsList").innerHTML = "";
          $("#statusCard").classList.add("hidden");
        }
      });
    }

    $("#addIndex")?.addEventListener("click", () => {
      $("#indexesList").insertAdjacentHTML("beforeend", indexRow("", null));
      const row = $("#indexesList .item-row:last-child");
      $$(".field", row).forEach(initDropdown);
      updateStatus();
    });

    $("#addAsset")?.addEventListener("click", () => {
      $("#assetsList").insertAdjacentHTML("beforeend", assetRow("", null));
      const row = $("#assetsList .item-row:last-child");
      $$(".field", row).forEach(initDropdown);
      updateStatus();
    });

    bindRowList($("#indexesList"));
    bindRowList($("#assetsList"));

    $("#formulaField")?.addEventListener("change", (e) => {
      if (e.detail?.value === "Мосбиржа_60_РТС_20_Золото_20") {
        $("#createFormula").checked = false;
        setCreateFormula(false);
        $("#indexesList").innerHTML = indexRow("Мосбиржа", 60) + indexRow("РТС", 20);
        $("#assetsList").innerHTML = assetRow("Золото", 20);
        $("#createBlock").classList.remove("hidden");
        $$("#createBlock .add-link").forEach((el) => el.classList.remove("hidden"));
        bindRowList($("#indexesList"));
        bindRowList($("#assetsList"));
        updateSectionPercents();
        updateStatus();
      }
    });

    $("#btnSave")?.addEventListener("click", () => toast("Сохранено (макет)"));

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

    // default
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
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page === "interactive") initInteractive();
    else initStaticDropdowns();
  });

  window.BenchmarkMock = { applyPreset, FREQUENCIES, BENCHMARKS };
})();
