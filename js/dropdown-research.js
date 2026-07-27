/**
 * Dropdown Research — layout solutions in a dense form context
 */
(function () {
  const INSTRUMENTS = [
    {
      id: "1",
      name: "Паевой инвестиционный фонд рыночных финансовых инструментов «ДОХОДЪ. Индекс МосБиржи»",
      code: "RU000A103Z18",
      type: "ПИФ",
    },
    {
      id: "2",
      name: "Биржевой паевой инвестиционный фонд рыночных финансовых инструментов «ВИМ — Российские акции»",
      code: "RU000A101QD8",
      type: "БПИФ",
    },
    {
      id: "3",
      name: "Облигации федерального займа с индексируемым номиналом, выпуск 52002",
      code: "SU52002RMFS1",
      type: "ОФЗ",
    },
    {
      id: "4",
      name: "Акции обыкновенные Публичного акционерного общества «Сбербанк России»",
      code: "SBER",
      type: "Акция",
    },
    {
      id: "5",
      name: "Паевой инвестиционный фонд рыночных финансовых инструментов «Тинькофф Индекс МосБиржи»",
      code: "TMOS",
      type: "БПИФ",
    },
    {
      id: "6",
      name: "Еврооблигации Министерства финансов Российской Федерации, выпуск 2030",
      code: "XS0114288789",
      type: "Евробонд",
    },
    {
      id: "7",
      name: "Биржевой паевой инвестиционный фонд «Первая — Фонд Топ Российских акций»",
      code: "SBMX",
      type: "БПИФ",
    },
    {
      id: "8",
      name: "Акции обыкновенные Публичного акционерного общества «Газпром»",
      code: "GAZP",
      type: "Акция",
    },
    {
      id: "9",
      name: "Паевой инвестиционный фонд рыночных финансовых инструментов «Альфа-Капитал Высокодоходные облигации»",
      code: "RU000A1025V3",
      type: "ПИФ",
    },
    {
      id: "10",
      name: "Облигации федерального займа с постоянным купонным доходом, выпуск 26238",
      code: "SU26238RMFS4",
      type: "ОФЗ",
    },
    {
      id: "11",
      name: "Газпром нефть-003Р-12",
      code: "RU000A10BK52",
      type: "Облигация",
    },
    {
      id: "12",
      name: "Россети Ленэнерго привилегированные",
      code: "RU000A0JPEN7",
      type: "Акция",
    },
  ];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function filterList(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return INSTRUMENTS;
    return INSTRUMENTS.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        i.type.toLowerCase().includes(q)
    );
  }

  function closeAll(except) {
    document.querySelectorAll(".dd.open").forEach((dd) => {
      if (dd === except) return;
      dd.classList.remove("open");
      const panel = dd.querySelector(".dd-panel");
      if (panel) panel.hidden = true;
    });
    const popover = document.getElementById("formPopover");
    if (popover && !(except && except.dataset && except.dataset.dd === "popover")) {
      popover.hidden = true;
      document.querySelector('[data-dd="popover"]')?.classList.remove("open");
    }
  }

  function setTrigger(dd, item, mode) {
    const text = dd.querySelector(".dd-trigger-text");
    const sub = dd.querySelector(".dd-trigger-sub");

    if (mode === "code") {
      if (text) {
        text.textContent = item.code;
        text.classList.remove("is-placeholder");
        text.title = item.name;
      }
      const aside = document.querySelector("#codeNameAside .name-aside-value");
      if (aside) {
        aside.textContent = item.name;
        aside.classList.remove("is-empty");
        aside.title = item.name;
      }
      return;
    }

    if (text) {
      text.textContent = item.name;
      text.classList.remove("is-placeholder");
      text.title = item.name;
    }
    if (sub) {
      sub.textContent = item.code;
    }
  }

  function renderProblem(listEl) {
    listEl.innerHTML = INSTRUMENTS.map(
      (i) =>
        `<button type="button" class="dd-item" data-id="${i.id}" title="${esc(i.name)}">
          <span class="dd-item-trunc">${esc(i.name)}</span>
        </button>`
    ).join("");
  }

  function renderRich(listEl, items, selectedId) {
    if (!items.length) {
      listEl.innerHTML = `<div class="dd-empty">Ничего не найдено</div>`;
      return;
    }
    listEl.innerHTML = items
      .map(
        (i) =>
          `<button type="button" class="dd-item ${i.id === selectedId ? "is-selected" : ""}" data-id="${i.id}">
            <span class="dd-item-title">${esc(i.name)}</span>
            <span class="dd-item-sub">${esc(i.code)} · ${esc(i.type)}</span>
          </button>`
      )
      .join("");
  }

  function renderTable(listEl, items, selectedId) {
    if (!items.length) {
      listEl.innerHTML = `<div class="dd-empty">Ничего не найдено</div>`;
      return;
    }
    listEl.innerHTML = items
      .map(
        (i) =>
          `<button type="button" class="dd-item dd-item-table ${i.id === selectedId ? "is-selected" : ""}" data-id="${i.id}">
            <span class="name">${esc(i.name)}</span>
            <span class="code">${esc(i.code)}</span>
            <span class="type">${esc(i.type)}</span>
          </button>`
      )
      .join("");
  }

  function wireDropdown(dd) {
    const kind = dd.dataset.dd;
    if (kind === "popover") return;

    const trigger = dd.querySelector(".dd-trigger");
    const panel = dd.querySelector(".dd-panel");
    const list = dd.querySelector(".dd-list");
    const search = dd.querySelector(".dd-search-input");
    let selectedId = null;

    const mode = kind === "code" ? "code" : kind === "problem" ? "problem" : "rich";

    const render = () => {
      const items = search ? filterList(search.value) : INSTRUMENTS;
      if (mode === "problem") renderProblem(list);
      else renderRich(list, items, selectedId);
    };

    render();

    trigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("open");
      closeAll(dd);
      if (willOpen) {
        dd.classList.add("open");
        if (panel) panel.hidden = false;
        if (search) {
          search.value = "";
          render();
          requestAnimationFrame(() => search.focus());
        }
      } else {
        dd.classList.remove("open");
        if (panel) panel.hidden = true;
      }
    });

    search?.addEventListener("input", render);
    search?.addEventListener("click", (e) => e.stopPropagation());
    search?.addEventListener("keydown", (e) => e.stopPropagation());

    list?.addEventListener("click", (e) => {
      const btn = e.target.closest(".dd-item");
      if (!btn) return;
      const item = INSTRUMENTS.find((i) => i.id === btn.dataset.id);
      if (!item) return;
      selectedId = item.id;
      setTrigger(dd, item, mode === "code" ? "code" : "name");
      dd.classList.remove("open");
      if (panel) panel.hidden = true;
      render();
    });
  }

  function wirePopover() {
    const dd = document.querySelector('[data-dd="popover"]');
    const popover = document.getElementById("formPopover");
    const list = document.getElementById("popoverList");
    const search = document.getElementById("popoverSearch");
    const trigger = dd?.querySelector(".dd-trigger");
    let selectedId = null;

    const render = () => {
      renderTable(list, filterList(search?.value || ""), selectedId);
    };
    render();

    trigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = popover.hidden;
      closeAll(dd);
      if (willOpen) {
        dd.classList.add("open");
        popover.hidden = false;
        if (search) {
          search.value = "";
          render();
          requestAnimationFrame(() => search.focus());
        }
      } else {
        dd.classList.remove("open");
        popover.hidden = true;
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
      setTrigger(dd, item, "name");
      dd.classList.remove("open");
      popover.hidden = true;
      render();
    });

    popover?.addEventListener("click", (e) => e.stopPropagation());
  }

  function wireModal() {
    const overlay = document.getElementById("pickerModal");
    const openBtn = document.getElementById("openPickerModal");
    const closeBtn = document.getElementById("closePickerModal");
    const cancelBtn = document.getElementById("cancelPickerModal");
    const list = document.getElementById("modalList");
    const search = document.getElementById("modalSearch");
    const count = document.getElementById("modalCount");
    const triggerText = document.getElementById("modalTriggerText");
    let selectedId = null;

    const render = () => {
      const items = filterList(search?.value || "");
      if (count) count.textContent = `Найдено: ${items.length}`;
      renderTable(list, items, selectedId);
    };

    const open = () => {
      closeAll();
      overlay.hidden = false;
      if (search) {
        search.value = "";
        requestAnimationFrame(() => search.focus());
      }
      render();
    };

    const close = () => {
      overlay.hidden = true;
    };

    openBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      open();
    });
    closeBtn?.addEventListener("click", close);
    cancelBtn?.addEventListener("click", close);
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    search?.addEventListener("input", render);

    list?.addEventListener("click", (e) => {
      const btn = e.target.closest(".dd-item");
      if (!btn) return;
      const item = INSTRUMENTS.find((i) => i.id === btn.dataset.id);
      if (!item) return;
      selectedId = item.id;
      if (triggerText) {
        triggerText.textContent = `${item.code} · ${item.name}`;
        triggerText.classList.remove("is-placeholder");
        triggerText.title = item.name;
      }
      close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay && !overlay.hidden) close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".dd[data-dd]").forEach(wireDropdown);
    wirePopover();
    wireModal();

    document.addEventListener("click", () => closeAll());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });
  });
})();
