/**
 * Dropdown Research — interactive demos
 */
(function () {
  const INSTRUMENTS = [
    { name: "Газпром нефть-003Р-12", code: "RU000A10BK52", type: "bond" },
    { name: "Алроса-3027", code: "RU000A108T26", type: "bond" },
    { name: "МТС-001Р-15", code: "RU000A101N52", type: "bond" },
    { name: "RUB Deposit Центрального Банка РФ", code: "RUDEP-CBR-ON", type: "deposit" },
    { name: "Россети Ленэнерго привилегированные", code: "RU000A0JPEN7", type: "equity" },
    { name: "Норильский никель выпуск БО-001Р-06", code: "RU000A105XX0", type: "bond" },
    { name: "Сбербанк обыкновенные", code: "SBER", type: "equity" },
    { name: "Яндекс N.V.", code: "YDEX", type: "equity" },
    { name: "Газпром обыкновенные акции", code: "GAZP", type: "equity" },
    { name: "Лукойл обыкновенные", code: "LKOH", type: "equity" },
    { name: "Роснефть обыкновенные", code: "ROSN", type: "equity" },
    { name: "ВТБ Банк ПАО привилегированные", code: "VTBR", type: "equity" },
    { name: "Московская биржа обыкновенные", code: "MOEX", type: "equity" },
    { name: "Полюс золото обыкновенные", code: "PLZL", type: "equity" },
    { name: "Татнефть привилегированные", code: "TATNP", type: "equity" },
    { name: "Северсталь обыкновенные", code: "CHMF", type: "equity" },
    { name: "ОФЗ-ПД 26238 15.05.2041", code: "SU26238RMFS5", type: "bond" },
    { name: "ОФЗ-ПК 29014 25.12.2030", code: "SU29014RMFS9", type: "bond" },
    { name: "РЖД-001Р-32R", code: "RU000A106YF8", type: "bond" },
    { name: "АФК Система-001Р-21", code: "RU000A105QD0", type: "bond" },
    { name: "XPeng Inc. ADR", code: "XPEV", type: "other" },
    { name: "Semiconductor Manufacturing International Corp", code: "688351.SH", type: "equity" },
    { name: "Депозит с ЦБ овернайт", code: "RU000A101NXX", type: "deposit" },
    { name: "Россети Московский регион обыкновенные", code: "MSRS", type: "equity" },
  ];

  const TYPE_LABEL = {
    bond: "Облигация",
    equity: "Акция",
    deposit: "Депозит",
    other: "Прочее",
  };

  const TYPE_GROUP = {
    bond: "Облигации",
    equity: "Акции",
    deposit: "Депозиты",
    other: "Прочее",
  };

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlight(text, query) {
    if (!query) return escapeHtml(text);
    const q = query.trim();
    if (!q) return escapeHtml(text);
    const lower = text.toLowerCase();
    const qi = lower.indexOf(q.toLowerCase());
    if (qi < 0) return escapeHtml(text);
    return (
      escapeHtml(text.slice(0, qi)) +
      `<mark class="hl">${escapeHtml(text.slice(qi, qi + q.length))}</mark>` +
      escapeHtml(text.slice(qi + q.length))
    );
  }

  function filterList(list, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return list.slice();
    return list.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        TYPE_LABEL[i.type].toLowerCase().includes(q)
    );
  }

  function closeAll(except) {
    document.querySelectorAll(".dd.open").forEach((dd) => {
      if (dd !== except) closeDd(dd);
    });
  }

  function closeDd(dd) {
    dd.classList.remove("open");
    const trigger = dd.querySelector(".dd-trigger");
    const panel = dd.querySelector(".dd-panel");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    if (panel) panel.hidden = true;
  }

  function openDd(dd) {
    closeAll(dd);
    dd.classList.add("open");
    const trigger = dd.querySelector(".dd-trigger");
    const panel = dd.querySelector(".dd-panel");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    if (panel) panel.hidden = false;
    const search = dd.querySelector(".dd-search-input");
    if (search) {
      search.value = "";
      setTimeout(() => search.focus(), 0);
    }
  }

  function setSelected(dd, item) {
    dd._selected = item;
    const text = dd.querySelector(".dd-trigger-text");
    if (text) {
      text.textContent = item.name;
      text.classList.remove("is-placeholder");
      text.title = `${item.name} · ${item.code}`;
    }
    closeDd(dd);
  }

  function bindKeyboard(dd, getItems) {
    const trigger = dd.querySelector(".dd-trigger");
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!dd.classList.contains("open")) openDd(dd);
        focusItem(dd, 0);
      }
    });

    dd.addEventListener("keydown", (e) => {
      if (!dd.classList.contains("open")) return;
      const items = Array.from(dd.querySelectorAll(".dd-item:not([hidden])"));
      const active = dd.querySelector(".dd-item.is-active");
      let idx = items.indexOf(active);

      if (e.key === "Escape") {
        e.preventDefault();
        closeDd(dd);
        trigger.focus();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusItem(dd, Math.min(idx + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        focusItem(dd, Math.max(idx - 1, 0));
      } else if (e.key === "Enter" && active) {
        e.preventDefault();
        active.click();
      }
    });
  }

  function focusItem(dd, index) {
    const items = Array.from(dd.querySelectorAll(".dd-item:not([hidden])"));
    items.forEach((el) => el.classList.remove("is-active"));
    const el = items[index];
    if (!el) return;
    el.classList.add("is-active");
    el.focus({ preventScroll: false });
    el.scrollIntoView({ block: "nearest" });
  }

  /* ===== Renderers ===== */

  function renderWide(list, selected) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-2line${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="dd-item-title">${escapeHtml(i.name)}</span>
        <span class="dd-item-sub">${escapeHtml(i.code)}</span>
      </button>`
      )
      .join("");
  }

  function renderCols(list, selected) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-cols${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="dd-item-title" title="${escapeHtml(i.name)}">${escapeHtml(i.name)}</span>
        <span class="dd-item-code">${escapeHtml(i.code)}</span>
      </button>`
      )
      .join("");
  }

  function renderTrunc(list, selected) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="dd-item-trunc" data-tip="${escapeHtml(i.name + " · " + i.code)}">${escapeHtml(i.name)}</span>
      </button>`
      )
      .join("");
  }

  function renderTable(list, selected, withType) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-table${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="name">${escapeHtml(i.name)}</span>
        <span class="code">${escapeHtml(i.code)}</span>
        ${withType ? `<span class="type">${TYPE_LABEL[i.type]}</span>` : ""}
      </button>`
      )
      .join("");
  }

  function renderFixed(list, selected) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-fixed${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="name">${escapeHtml(i.name)}</span>
        <span class="code">${escapeHtml(i.code)}</span>
      </button>`
      )
      .join("");
  }

  function renderGrouped(list, selected) {
    const order = ["bond", "equity", "deposit", "other"];
    let html = "";
    order.forEach((type) => {
      const items = list.filter((i) => i.type === type);
      if (!items.length) return;
      html += `<div class="dd-group-label">${TYPE_GROUP[type]}</div>`;
      html += renderWide(items, selected);
    });
    return html;
  }

  function renderHighlight(list, selected, query) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-2line${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="dd-item-title">${highlight(i.name, query)}</span>
        <span class="dd-item-sub">${highlight(i.code, query)}</span>
      </button>`
      )
      .join("");
  }

  function renderChips(list, selected) {
    return list
      .map(
        (i) => `
      <button type="button" class="dd-item dd-item-chip${selected && selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
        <span class="name">${escapeHtml(i.name)}</span>
        <span class="dd-chips-row">
          <span class="chip code">${escapeHtml(i.code)}</span>
          <span class="chip type-${i.type}">${TYPE_LABEL[i.type]}</span>
        </span>
      </button>`
      )
      .join("");
  }

  function wireListClicks(dd, listEl, sourceList) {
    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".dd-item");
      if (!btn) return;
      const item = sourceList.find((i) => i.code === btn.dataset.code);
      if (item) setSelected(dd, item);
    });
  }

  function initSimple(dd, renderFn, data) {
    const panel = dd.querySelector(".dd-panel");
    let listEl = panel.querySelector(".dd-list");
    if (!listEl) {
      listEl = document.createElement("div");
      listEl.className = "dd-list";
      panel.appendChild(listEl);
    }
    const paint = () => {
      listEl.innerHTML = renderFn(data, dd._selected) || `<div class="dd-empty">Ничего не найдено</div>`;
    };
    paint();
    wireListClicks(dd, listEl, data);
    dd.querySelector(".dd-trigger").addEventListener("click", () => {
      if (dd.classList.contains("open")) closeDd(dd);
      else {
        paint();
        openDd(dd);
      }
    });
    bindKeyboard(dd);
  }

  function initSearchable(dd, renderFn, opts) {
    opts = opts || {};
    const panel = dd.querySelector(".dd-panel");
    const listEl = panel.querySelector(".dd-list");
    const search = panel.querySelector(".dd-search-input");
    const countEl = panel.querySelector(".dd-count");
    const data = opts.data || INSTRUMENTS;

    const paint = (q) => {
      const filtered = filterList(data, q);
      listEl.innerHTML =
        filtered.length === 0
          ? `<div class="dd-empty">Ничего не найдено</div>`
          : renderFn(filtered, dd._selected, q);
      if (countEl) {
        countEl.textContent =
          filtered.length === data.length
            ? `${data.length} инструментов`
            : `${filtered.length} из ${data.length}`;
      }
    };

    paint("");
    wireListClicks(dd, listEl, data);

    search?.addEventListener("input", () => paint(search.value));
    search?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusItem(dd, 0);
      }
    });

    dd.querySelector(".dd-trigger").addEventListener("click", () => {
      if (dd.classList.contains("open")) closeDd(dd);
      else {
        paint("");
        openDd(dd);
      }
    });
    bindKeyboard(dd);
  }

  /* Virtual list */
  function buildLargeDataset() {
    const base = INSTRUMENTS.slice();
    const out = [];
    for (let n = 0; n < 10; n++) {
      base.forEach((i, idx) => {
        out.push({
          name: n === 0 ? i.name : `${i.name} · серия ${n + 1}`,
          code: n === 0 ? i.code : `${i.code}-${n}`,
          type: i.type,
        });
      });
    }
    return out;
  }

  function initVirtual(dd) {
    const ALL = buildLargeDataset();
    const panel = dd.querySelector(".dd-panel");
    const viewport = panel.querySelector(".dd-virt-viewport");
    const spacer = panel.querySelector(".dd-virt-spacer");
    const windowEl = panel.querySelector(".dd-virt-window");
    const search = panel.querySelector(".dd-search-input");
    const countEl = panel.querySelector(".dd-count");
    const ROW = 56;
    let filtered = ALL.slice();

    function paint() {
      const total = filtered.length;
      spacer.style.height = total * ROW + "px";
      const scrollTop = viewport.scrollTop;
      const viewH = viewport.clientHeight;
      const start = Math.max(0, Math.floor(scrollTop / ROW) - 3);
      const visible = Math.ceil(viewH / ROW) + 6;
      const end = Math.min(total, start + visible);
      const slice = filtered.slice(start, end);

      windowEl.style.transform = `translateY(${start * ROW}px)`;
      windowEl.innerHTML = slice
        .map(
          (i) => `
        <button type="button" class="dd-item dd-item-2line${dd._selected && dd._selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1" style="height:${ROW}px">
          <span class="dd-item-title">${escapeHtml(i.name)}</span>
          <span class="dd-item-sub">${escapeHtml(i.code)}</span>
        </button>`
        )
        .join("");

      if (countEl) {
        countEl.textContent =
          filtered.length === ALL.length
            ? `${ALL.length} инструментов (виртуализация)`
            : `${filtered.length} из ${ALL.length}`;
      }
    }

    windowEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".dd-item");
      if (!btn) return;
      const item = filtered.find((i) => i.code === btn.dataset.code) || ALL.find((i) => i.code === btn.dataset.code);
      if (item) setSelected(dd, item);
    });

    viewport.addEventListener("scroll", () => paint(), { passive: true });
    search.addEventListener("input", () => {
      filtered = filterList(ALL, search.value);
      viewport.scrollTop = 0;
      paint();
    });

    dd.querySelector(".dd-trigger").addEventListener("click", () => {
      if (dd.classList.contains("open")) closeDd(dd);
      else {
        filtered = filterList(ALL, "");
        search.value = "";
        openDd(dd);
        paint();
      }
    });
    bindKeyboard(dd);
  }

  /* Sticky table (2 cols) */
  function initSticky(dd) {
    const panel = dd.querySelector(".dd-panel");
    const listEl = panel.querySelector(".dd-list");
    const search = panel.querySelector(".dd-search-input");

    const paint = (q) => {
      const filtered = filterList(INSTRUMENTS, q);
      listEl.innerHTML =
        filtered.length === 0
          ? `<div class="dd-empty">Ничего не найдено</div>`
          : filtered
              .map(
                (i) => `
        <button type="button" class="dd-item dd-item-table${dd._selected && dd._selected.code === i.code ? " is-selected" : ""}" data-code="${escapeHtml(i.code)}" tabindex="-1">
          <span class="name">${escapeHtml(i.name)}</span>
          <span class="code">${escapeHtml(i.code)}</span>
        </button>`
              )
              .join("");
    };

    paint("");
    wireListClicks(dd, listEl, INSTRUMENTS);
    search.addEventListener("input", () => paint(search.value));
    dd.querySelector(".dd-trigger").addEventListener("click", () => {
      if (dd.classList.contains("open")) closeDd(dd);
      else {
        paint("");
        openDd(dd);
      }
    });
    bindKeyboard(dd);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSimple(document.querySelector('[data-dd="wide"]'), renderWide, INSTRUMENTS);
    initSimple(document.querySelector('[data-dd="cols"]'), renderCols, INSTRUMENTS);
    initSearchable(document.querySelector('[data-dd="search"]'), (list, sel) => renderWide(list, sel));
    initSearchable(document.querySelector('[data-dd="pro"]'), (list, sel) => renderWide(list, sel));
    initSimple(document.querySelector('[data-dd="tooltip"]'), renderTrunc, INSTRUMENTS);
    initSimple(document.querySelector('[data-dd="table"]'), (list, sel) => renderTable(list, sel, true), INSTRUMENTS);
    initSimple(document.querySelector('[data-dd="fixed"]'), renderFixed, INSTRUMENTS);
    initSticky(document.querySelector('[data-dd="sticky"]'));
    initSimple(document.querySelector('[data-dd="group"]'), renderGrouped, INSTRUMENTS);
    initSearchable(document.querySelector('[data-dd="highlight"]'), renderHighlight);
    initVirtual(document.querySelector('[data-dd="virtual"]'));
    initSimple(document.querySelector('[data-dd="chips"]'), renderChips, INSTRUMENTS);

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dd")) closeAll();
    });
  });
})();
