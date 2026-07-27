/**
 * Dropdown Research — «Наименование бумаги» in a dense order row
 */
(function () {
  const INSTRUMENTS = [
    {
      id: "1",
      code: "159995.SZ",
      name: "China Southern State-Owned Enterprises ETF",
      klass: "XSHE",
      side: "BUY",
      act: "1.64199",
      price: "3.13700",
      qty: "462 100.0 шт.",
      lots: "4 621 лот",
      volume: "1 449 607.70 ¥",
    },
    {
      id: "2",
      code: "515050.SH",
      name: "华夏中证5G通信主题交易型开放式指数证券投资基金",
      klass: "XSHG",
      side: "BUY",
      act: "1.31700",
      price: "1.31700",
      qty: "1 000 000.0 шт.",
      lots: "10 000 лот",
      volume: "1 317 000.00 ¥",
    },
    {
      id: "3",
      code: "SBER",
      name: "Акции обыкновенные Публичного акционерного общества «Сбербанк России»",
      klass: "TQBR",
      side: "SELL",
      act: "312.40",
      price: "312.40",
      qty: "10 000.0 шт.",
      lots: "100 лот",
      volume: "3 124 000.00 ₽",
    },
    {
      id: "4",
      code: "RU000A10BK52",
      name: "Газпром нефть-003Р-12 — биржевые облигации процентные неконвертируемые",
      klass: "TQCB",
      side: "BUY",
      act: "98.45",
      price: "98.50",
      qty: "500.0 шт.",
      lots: "5 лот",
      volume: "49 250.00 ₽",
    },
    {
      id: "5",
      code: "TMOS",
      name: "Паевой инвестиционный фонд рыночных финансовых инструментов «Тинькофф Индекс МосБиржи»",
      klass: "TQTF",
      side: "BUY",
      act: "6.12",
      price: "6.12",
      qty: "50 000.0 шт.",
      lots: "500 лот",
      volume: "306 000.00 ₽",
    },
    {
      id: "6",
      code: "SU26238RMFS4",
      name: "Облигации федерального займа с постоянным купонным доходом, выпуск 26238",
      klass: "TQOB",
      side: "BUY",
      act: "94.20",
      price: "94.20",
      qty: "1 000.0 шт.",
      lots: "10 лот",
      volume: "94 200.00 ₽",
    },
  ];

  const ROW_A = INSTRUMENTS[0];
  const ROW_B = INSTRUMENTS[1];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function filterList(q) {
    const query = (q || "").trim().toLowerCase();
    if (!query) return INSTRUMENTS;
    return INSTRUMENTS.filter(
      (i) =>
        i.name.toLowerCase().includes(query) ||
        i.code.toLowerCase().includes(query) ||
        i.klass.toLowerCase().includes(query)
    );
  }

  function fieldFake(label, value, opts = {}) {
    const cls = ["input"];
    if (opts.chevron) cls.push("has-chevron");
    if (opts.disabled) cls.push("disabled");
    return `
      <div class="field ${opts.fieldClass || ""}">
        <label>${label}</label>
        <div class="${cls.join(" ")}">${esc(value)}</div>
      </div>`;
  }

  function priceField(row) {
    return `
      <div class="field f-price">
        <label>Цена</label>
        <div class="price-wrap">
          <div class="input">${esc(row.price)}</div>
          <span class="icon-btn" title="Отклонение">ℹ</span>
          <span class="icon-btn refresh" title="Обновить">↻</span>
        </div>
      </div>`;
  }

  function metaBlock(row, nameSlot = "") {
    return `
      <div class="order-meta">
        ${nameSlot}
        <div class="meta-row">
          <span class="k">Количество</span>
          <span class="v">${esc(row.qty)}</span>
          <span class="hint">${esc(row.lots)}</span>
        </div>
        <div class="meta-row">
          <span class="k">Объем</span>
          <span class="v">${esc(row.volume)}</span>
        </div>
      </div>`;
  }

  function baseFields(row, extraAfterInstr = "") {
    return `
      ${fieldFake("Договор", "7656833-,", { chevron: true, fieldClass: "f-dogovor" })}
      ${fieldFake("Инструмент", row.code, { chevron: true, fieldClass: "f-instr" })}
      ${extraAfterInstr}
      ${fieldFake("Класс", row.klass, { chevron: true, fieldClass: "f-class" })}
      ${fieldFake("Тип", row.side, { chevron: true, fieldClass: "f-type" })}
      ${fieldFake("Акт. цена", row.act, { disabled: true, fieldClass: "f-act" })}
      ${priceField(row)}`;
  }

  function appShell(ordersHtml) {
    return `
      <div class="app-top">
        <h3 class="app-title">Параметры заявки</h3>
        <div class="app-top-fields">
          <div class="field">
            <label>Тип *</label>
            <div class="input has-chevron">Карманная</div>
          </div>
          <div class="field account">
            <label>Счет</label>
            <div class="input has-chevron">82716</div>
          </div>
        </div>
        <div class="file-chip">
          <span class="xls">xls</span>
          <span>pocket-order-template.xlsx</span>
        </div>
      </div>
      <div class="orders">${ordersHtml}</div>`;
  }

  function orderWrap(mainInner, metaHtml) {
    return `
      <div class="order">
        <div class="order-check" aria-hidden="true"></div>
        <div class="order-main">${mainInner}</div>
        ${metaHtml}
      </div>`;
  }

  /* ---- Variant renderers ---- */

  function renderAsIs() {
    const row = (r) =>
      orderWrap(
        `<div class="order-fields">${baseFields(r)}</div>`,
        metaBlock(r)
      );
    return appShell(row(ROW_A) + row(ROW_B));
  }

  function renderV1() {
    const row = (r) =>
      orderWrap(
        `
        <div class="order-fields">${baseFields(r)}</div>
        <div class="name-under">
          <span class="label">Наименование бумаги</span>
          <span class="value">${esc(r.name)}</span>
        </div>`,
        metaBlock(r)
      );
    return appShell(row(ROW_A) + row(ROW_B));
  }

  function renderV2() {
    const nameField = (r, key) => `
      <div class="field f-name">
        <label>Наименование</label>
        <div class="dd" data-dd="name" data-row="${key}">
          <button type="button" class="dd-trigger" title="${esc(r.name)}">
            <span class="dd-trigger-text">${esc(r.name)}</span>
            <span class="chev"></span>
          </button>
          <div class="dd-panel wide" hidden>
            <div class="dd-search-box">
              <input type="search" class="dd-search-input" placeholder="Поиск по имени или коду…" autocomplete="off" />
            </div>
            <div class="dd-list"></div>
          </div>
        </div>
      </div>`;

    const row = (r, key) =>
      orderWrap(
        `<div class="order-fields">${baseFields(r, nameField(r, key))}</div>`,
        metaBlock(r)
      );
    return appShell(row(ROW_A, "a") + row(ROW_B, "b"));
  }

  function renderV3() {
    const row = (r, key) =>
      orderWrap(
        `<div class="order-fields">${baseFields(r)}</div>`,
        metaBlock(
          r,
          `
          <div class="meta-name">
            <span class="k">Наименование бумаги</span>
            <div class="dd" data-dd="meta" data-row="${key}">
              <button type="button" class="meta-name-btn" title="${esc(r.name)}">
                <span class="dd-trigger-text">${esc(r.name)}</span>
              </button>
              <div class="dd-panel wide right-align" hidden>
                <div class="dd-search-box">
                  <input type="search" class="dd-search-input" placeholder="Поиск…" autocomplete="off" />
                </div>
                <div class="dd-list"></div>
              </div>
            </div>
          </div>`
        )
      );
    return appShell(row(ROW_A, "a") + row(ROW_B, "b"));
  }

  function renderV4() {
    const instrField = (r, key) => `
      <div class="field f-instr wide-instr">
        <label>Инструмент</label>
        <div class="dd" data-dd="modal-trigger" data-row="${key}">
          <button type="button" class="dd-trigger tall" data-open-modal="${key}" title="${esc(r.name)}">
            <span class="dd-trigger-stack">
              <span class="dd-trigger-text code-text">${esc(r.code)}</span>
              <span class="dd-trigger-sub name-text">${esc(r.name)}</span>
            </span>
            <span class="chev"></span>
          </button>
        </div>
      </div>`;

    const fields = (r, key) => `
      ${fieldFake("Договор", "7656833-,", { chevron: true, fieldClass: "f-dogovor" })}
      ${instrField(r, key)}
      ${fieldFake("Класс", r.klass, { chevron: true, fieldClass: "f-class" })}
      ${fieldFake("Тип", r.side, { chevron: true, fieldClass: "f-type" })}
      ${fieldFake("Акт. цена", r.act, { disabled: true, fieldClass: "f-act" })}
      ${priceField(r)}`;

    const row = (r, key) =>
      orderWrap(
        `<div class="order-fields">${fields(r, key)}</div>`,
        metaBlock(r)
      );
    return appShell(row(ROW_A, "a") + row(ROW_B, "b"));
  }

  const RENDERERS = {
    asis: renderAsIs,
    v1: renderV1,
    v2: renderV2,
    v3: renderV3,
    v4: renderV4,
  };

  function renderRichList(listEl, items, selectedId) {
    if (!items.length) {
      listEl.innerHTML = `<div class="dd-empty">Ничего не найдено</div>`;
      return;
    }
    listEl.innerHTML = items
      .map(
        (i) => `
        <button type="button" class="dd-item ${i.id === selectedId ? "is-selected" : ""}" data-id="${i.id}">
          <span class="dd-item-title">${esc(i.name)}</span>
          <span class="dd-item-sub">${esc(i.code)} · ${esc(i.klass)}</span>
        </button>`
      )
      .join("");
  }

  function renderTableList(listEl, items, selectedId) {
    if (!items.length) {
      listEl.innerHTML = `<div class="dd-empty">Ничего не найдено</div>`;
      return;
    }
    listEl.innerHTML = items
      .map(
        (i) => `
        <button type="button" class="dd-item dd-item-table ${i.id === selectedId ? "is-selected" : ""}" data-id="${i.id}">
          <span class="name">${esc(i.name)}</span>
          <span class="code">${esc(i.code)}</span>
          <span class="type">${esc(i.klass)}</span>
        </button>`
      )
      .join("");
  }

  function closeAll(except) {
    document.querySelectorAll(".dd.open").forEach((dd) => {
      if (dd === except) return;
      dd.classList.remove("open");
      const panel = dd.querySelector(".dd-panel");
      if (panel) panel.hidden = true;
    });
  }

  function wireNameDropdowns(root) {
    root.querySelectorAll('.dd[data-dd="name"], .dd[data-dd="meta"]').forEach((dd) => {
      const trigger = dd.querySelector("button");
      const panel = dd.querySelector(".dd-panel");
      const list = dd.querySelector(".dd-list");
      const search = dd.querySelector(".dd-search-input");
      const textEl = dd.querySelector(".dd-trigger-text");
      let selectedId = null;

      const render = () => renderRichList(list, filterList(search?.value), selectedId);

      trigger?.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !dd.classList.contains("open");
        closeAll(dd);
        if (willOpen) {
          dd.classList.add("open");
          panel.hidden = false;
          if (search) {
            search.value = "";
            render();
            requestAnimationFrame(() => search.focus());
          } else render();
        } else {
          dd.classList.remove("open");
          panel.hidden = true;
        }
      });

      search?.addEventListener("input", render);
      search?.addEventListener("click", (e) => e.stopPropagation());

      list?.addEventListener("click", (e) => {
        const btn = e.target.closest(".dd-item");
        if (!btn) return;
        const item = INSTRUMENTS.find((i) => i.id === btn.dataset.id);
        if (!item) return;
        selectedId = item.id;
        if (textEl) {
          textEl.textContent = item.name;
          textEl.classList.remove("is-placeholder");
        }
        trigger.title = item.name;
        dd.classList.remove("open");
        panel.hidden = true;
        // sync sibling instrument code if present in same order
        const order = dd.closest(".order");
        const instr = order?.querySelector(".f-instr .input, .f-instr .dd-trigger-text.code-text");
        if (instr && instr.classList.contains("input")) instr.textContent = item.code;
        render();
      });

      render();
    });
  }

  let modalTarget = null;

  function wireModal(root) {
    const overlay = document.getElementById("pickerModal");
    const list = document.getElementById("modalList");
    const search = document.getElementById("modalSearch");
    const count = document.getElementById("modalCount");
    let selectedId = null;

    const render = () => {
      const items = filterList(search?.value);
      if (count) count.textContent = `Найдено: ${items.length}`;
      renderTableList(list, items, selectedId);
    };

    const open = (btn) => {
      closeAll();
      modalTarget = btn.closest(".dd") || btn;
      overlay.hidden = false;
      if (search) {
        search.value = "";
        requestAnimationFrame(() => search.focus());
      }
      render();
    };

    const close = () => {
      overlay.hidden = true;
      modalTarget = null;
    };

    root.querySelectorAll("[data-open-modal]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        open(btn);
      });
    });

    document.getElementById("closePickerModal")?.addEventListener("click", close);
    document.getElementById("cancelPickerModal")?.addEventListener("click", close);
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    search?.addEventListener("input", render);

    list?.addEventListener("click", (e) => {
      const btn = e.target.closest(".dd-item");
      if (!btn || !modalTarget) return;
      const item = INSTRUMENTS.find((i) => i.id === btn.dataset.id);
      if (!item) return;
      selectedId = item.id;
      const code = modalTarget.querySelector(".code-text");
      const name = modalTarget.querySelector(".name-text");
      if (code) code.textContent = item.code;
      if (name) name.textContent = item.name;
      modalTarget.querySelector("button")?.setAttribute("title", item.name);
      close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay && !overlay.hidden) close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".app-frame[data-demo]").forEach((frame) => {
      const key = frame.dataset.demo;
      const render = RENDERERS[key];
      if (!render) return;
      frame.innerHTML = render();
      wireNameDropdowns(frame);
      if (key === "v4") wireModal(frame);
    });

    document.addEventListener("click", () => closeAll());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });
  });
})();
