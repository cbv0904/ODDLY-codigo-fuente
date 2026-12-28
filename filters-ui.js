import { searchCatalog } from "/js/wix/catalog.js";

export function attachFiltersUI({ shop }) {
  const root = document.getElementById("shop-products");
  const stateNode = document.getElementById("shop-state");
  const toggle = document.getElementById("filter-toggle");
  const sort = document.getElementById("shop-sort");
  const toolbar = document.querySelector(".shop-toolbar");
  if (!shop || !root || !stateNode || !toggle || !sort || !toolbar) return;

  const ORDER = [
    "c065cbbb-9dd1-48ba-b4dc-bb2986a88a66",
    "d27a81ad-936e-479e-86e6-086131004513",
    "fe579fb5-13e6-4912-83e9-beea3be76ab6",
    "bf205c31-b806-4932-8cdf-1fba05f2f857",
    "47cab80b-7015-482b-970a-07291a7a8de2"
  ];
  const SORT_OPTIONS = [
    ["featured", "Recomendados"],
    ["priceAsc", "Precio: menor a mayor"],
    ["priceHigh", "Precio: mayor a menor"],
    ["name", "Nombre: A–Z"],
    ["nameDesc", "Nombre: Z–A"]
  ];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const money = value => new Intl.NumberFormat("es-MX", {
    style: "currency", currency: "MXN", maximumFractionDigits: 0
  }).format(Number(value || 0));
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/css/filters-ui.css";
  document.head.append(css);

  const chips = document.createElement("div");
  chips.className = "flt-active-chips";
  chips.hidden = true;
  root.parentNode.insertBefore(chips, root);

  const oldPanel = document.getElementById("shop-filter-panel");
  if (oldPanel) oldPanel.hidden = true;

  const sortLabel = sort.closest("label");
  sort.classList.add("flt-native-select");
  const sortControl = document.createElement("div");
  sortControl.className = "flt-sort";
  sortControl.innerHTML = '<button type="button" class="flt-sort-trigger" aria-haspopup="listbox" aria-expanded="false">Ordenar: <span></span><i aria-hidden="true">⌄</i></button><div class="flt-sort-menu" role="listbox" hidden></div>';
  if (sortLabel) sortLabel.append(sortControl);

  const layer = document.createElement("div");
  layer.className = "flt-layer";
  layer.hidden = true;
  layer.innerHTML =
    '<button type="button" class="flt-veil" data-flt-close aria-label="Cerrar filtros"></button>' +
    '<aside class="flt-drawer" role="dialog" aria-modal="true" aria-labelledby="flt-title" tabindex="-1">' +
      '<header class="flt-head"><div><p>AFINA TU ELECCIÓN</p><h2 id="flt-title">Filtros</h2></div><button type="button" class="flt-close" data-flt-close aria-label="Cerrar filtros">×</button></header>' +
      '<div class="flt-body">' +
        '<details class="flt-section" open><summary>Categoría</summary><div class="flt-category-list"></div></details>' +
        '<details class="flt-section" open><summary>Precio</summary><p class="flt-range-label"></p><div class="flt-price-fields"><label>Mínimo (MXN)<input class="flt-min" type="number" min="0" inputmode="numeric" placeholder="0"></label><label>Máximo (MXN)<input class="flt-max" type="number" min="0" inputmode="numeric" placeholder="Sin límite"></label></div><div class="flt-price-ranges"><button type="button" data-range="500">Hasta $500</button><button type="button" data-range="500-1000">$500 – $1,000</button><button type="button" data-range="1000-2000">$1,000 – $2,000</button><button type="button" data-range="2000+">Más de $2,000</button></div></details>' +
        '<details class="flt-section" open><summary>Disponibilidad</summary><label class="flt-stock"><input type="checkbox" class="flt-stock-input"><span>Solo disponibles</span></label></details>' +
        '<details class="flt-section"><summary>Ordenar</summary><div class="flt-panel-sort"></div></details>' +
      '</div>' +
      '<footer class="flt-foot"><button type="button" class="flt-apply">Ver regalos</button><button type="button" class="flt-clear">Limpiar todo</button></footer>' +
    '</aside>';
  document.body.append(layer);

  const drawer = layer.querySelector(".flt-drawer");
  const categoryList = layer.querySelector(".flt-category-list");
  const minInput = layer.querySelector(".flt-min");
  const maxInput = layer.querySelector(".flt-max");
  const stockInput = layer.querySelector(".flt-stock-input");
  const applyButton = layer.querySelector(".flt-apply");
  const sortMenu = sortControl.querySelector(".flt-sort-menu");
  let lastFocus = null;
  let counts = {};
  let countGeneration = 0;
  let countTimer = 0;
  let menuOpen = false;

  function orderedCategories(s) {
    return ORDER.map(id => s.categories.find(c => c.id === id)).filter(Boolean);
  }

  function closePanel() {
    if (layer.hidden) return;
    layer.hidden = true;
    document.body.classList.remove("flt-lock");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function openPanel() {
    lastFocus = document.activeElement;
    layer.hidden = false;
    document.body.classList.add("flt-lock");
    syncPanel(shop.getState());
    drawer.focus();
    refreshCategoryCounts(shop.getState());
  }

  function closeSort() {
    menuOpen = false;
    sortMenu.hidden = true;
    sortControl.querySelector(".flt-sort-trigger").setAttribute("aria-expanded", "false");
  }

  function openSort() {
    menuOpen = true;
    sortMenu.hidden = false;
    sortControl.querySelector(".flt-sort-trigger").setAttribute("aria-expanded", "true");
  }

  function renderSortMenu() {
    sortMenu.innerHTML = SORT_OPTIONS.map(([key, label]) =>
      '<button type="button" role="option" aria-selected="false" data-sort="' + key + '">' +
      esc(label) + "</button>"
    ).join("");
    const panelSort = layer.querySelector(".flt-panel-sort");
    panelSort.innerHTML = SORT_OPTIONS.map(([key, label]) =>
      '<button type="button" data-panel-sort="' + key + '">' + esc(label) + "</button>"
    ).join("");
  }

  function syncSort(s) {
    const label = SORT_OPTIONS.find(x => x[0] === s.sort)?.[1] || "Recomendados";
    sortControl.querySelector(".flt-sort-trigger span").textContent = label;
    sortMenu.querySelectorAll("[data-sort]").forEach(b => {
      b.setAttribute("aria-selected", String(b.dataset.sort === s.sort));
    });
    layer.querySelectorAll("[data-panel-sort]").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.panelSort === s.sort));
    });
  }

  function syncPanel(s) {
    const active = s.activeCategoryId || "";
    categoryList.innerHTML = '<button type="button" class="flt-category" data-category="" aria-pressed="' +
      String(!active) + '"><span>Ver todas</span><small>' +
      "(" + (counts.__all == null ? "—" : counts.__all) + ")</small></button>" +
      orderedCategories(s).map(c =>
        '<button type="button" class="flt-category" data-category="' + esc(c.id) +
        '" aria-pressed="' + String(active === c.id) + '"><span>' + esc(c.name) +
        '</span><small>' + "(" + (counts[c.id] == null ? "—" : counts[c.id]) + ")</small></button>"
      ).join("");
    minInput.value = s.filters.minPrice ?? "";
    maxInput.value = s.filters.maxPrice ?? "";
    stockInput.checked = !!s.filters.inStockOnly;
    const range = s.priceRange;
    layer.querySelector(".flt-range-label").textContent = range
      ? "Rango disponible: " + money(range.min) + " – " + money(range.max)
      : "Rango de precios disponible: consultando catálogo";
    applyButton.textContent = s.total == null
      ? (s.loading ? "Calculando regalos…" : "Ver regalos")
      : "Ver " + s.total + (s.total === 1 ? " regalo" : " regalos");
    applyButton.disabled = !!s.loading || s.total == null;
    syncSort(s);
  }

  function renderChips(s) {
    const items = [];
    if (s.activeCategoryId) {
      const category = s.categories.find(c => c.id === s.activeCategoryId);
      if (category) items.push({ key:"category", label:category.name });
    }
    if (s.filters.minPrice != null && s.filters.minPrice !== "") {
      items.push({ key:"minPrice", label:"Desde " + money(s.filters.minPrice) + " MXN" });
    }
    if (s.filters.maxPrice != null && s.filters.maxPrice !== "") {
      items.push({ key:"maxPrice", label:"Menos de " + money(s.filters.maxPrice) + " MXN" });
    }
    if (s.filters.inStockOnly) items.push({ key:"stock", label:"Disponibles" });
    if (s.sort !== "featured") {
      const sortName = SORT_OPTIONS.find(x => x[0] === s.sort)?.[1] || s.sort;
      items.push({ key:"sort", label:"Orden: " + sortName });
    }
    chips.innerHTML = items.map(item =>
      '<button type="button" class="flt-chip" data-remove-filter="' + item.key + '">' +
      esc(item.label) + ' <span aria-hidden="true">×</span></button>'
    ).join("") + (items.length > 1
      ? '<button type="button" class="flt-clear-chips">Limpiar todo</button>' : "");
    chips.hidden = items.length === 0;
    const quickMin = document.querySelector("[data-quick=\"min\"]");
    const quickStock = document.querySelector("[data-quick=\"stock\"]");
    if (quickMin) quickMin.setAttribute("aria-pressed", String(s.filters.maxPrice === 500 && !s.filters.minPrice));
    if (quickStock) quickStock.setAttribute("aria-pressed", String(!!s.filters.inStockOnly));
  }

  function refreshCategoryCounts(s) {
    clearTimeout(countTimer);
    const generation = ++countGeneration;
    countTimer = window.setTimeout(async () => {
      const categories = orderedCategories(s);
      const filters = s.filters || {};
      const [results, allCount] = await Promise.all([Promise.all(categories.map(async c => {
        try {
          const r = await searchCatalog({
            limit: 1,
            categoryId: c.id,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            inStockOnly: filters.inStockOnly,
            search: filters.search
          });
          return [c.id, r.total];
        } catch { return [c.id, null]; }
      })), searchCatalog({ limit:1, minPrice:filters.minPrice, maxPrice:filters.maxPrice, inStockOnly:filters.inStockOnly, search:filters.search }).then(r => r.total).catch(() => null)]);
      if (generation !== countGeneration) return;
      counts = Object.fromEntries(results);
      counts.__all = allCount;
      syncPanel(shop.getState());
    }, 180);
  }

  function scrollToGrid() {
    root.scrollIntoView({ behavior:"smooth", block:"start" });
  }

  function pushHistoryStep() {
    const url = location.pathname + location.search + location.hash;
    history.pushState({ ...(history.state || {}), oddlyFilterStep:true }, "", url);
  }

  function restoreFromUrl() {
    const params = new URLSearchParams(location.search);
    const filters = {};
    if (params.has("min")) filters.minPrice = params.get("min");
    if (params.has("max")) filters.maxPrice = params.get("max");
    if (params.get("stock") === "1") filters.inStockOnly = true;
    if (params.has("q")) filters.search = params.get("q");
    const category = params.has("category") ? (params.get("category") || null) : null;
    const selectedSort = params.get("sort");
    const nextSort = SORT_OPTIONS.some(option => option[0] === selectedSort) ? selectedSort : "featured";
    shop.setFilters(filters);
    shop.setActiveCategoryId(category);
    shop.setSort(nextSort);
  }



  function applyPrice(min, max) {
    const next = { ...shop.getState().filters };
    if (min === "" || min == null) delete next.minPrice;
    else next.minPrice = min;
    if (max === "" || max == null) delete next.maxPrice;
    else next.maxPrice = max;
    if (next.minPrice != null && next.maxPrice != null &&
        Number(next.minPrice) > Number(next.maxPrice)) {
      minInput.setCustomValidity("El precio mínimo no puede superar al máximo.");
      minInput.reportValidity();
      return;
    }
    minInput.setCustomValidity("");
    if (JSON.stringify(next) !== JSON.stringify(shop.getState().filters)) pushHistoryStep();
    shop.setFilters(next);
    scrollToGrid();
  }

  function clearAll() {
    const current = shop.getState();
    if (current.hasActiveFilters || current.activeCategoryId || current.sort !== "featured") pushHistoryStep();
    shop.clearFilters();
    shop.setActiveCategoryId(null);
    shop.setSort("featured");
    minInput.value = "";
    maxInput.value = "";
    stockInput.checked = false;
    closeSort();
    scrollToGrid();
  }

  function removeFilter(key) {
    const s = shop.getState();
    pushHistoryStep();
    if (key === "category") shop.setActiveCategoryId(null);
    if (key === "minPrice" || key === "maxPrice") {
      const next = { ...s.filters };
      delete next[key];
      shop.setFilters(next);
    }
    if (key === "stock") shop.setFilters({ ...s.filters, inStockOnly:false });
    if (key === "sort") shop.setSort("featured");
    scrollToGrid();
  }

  function updateSkeletons(s) {
    root.querySelectorAll(".flt-skeleton-card").forEach(el => el.remove());
    if (s.loading) {
      if (s.products === null) root.innerHTML = "";
      const count = s.products === null ? 4 : 2;
      for (let i=0;i<count;i++) {
        const card = document.createElement("article");
        card.className = "flt-skeleton-card";
        card.innerHTML = '<i></i><b></b><em></em>';
        root.append(card);
      }
    } else if (s.loadingMore) {
      for (let i=0;i<2;i++) {
        const card = document.createElement("article");
        card.className = "flt-skeleton-card flt-skeleton-more";
        card.innerHTML = '<i></i><b></b><em></em>';
        root.append(card);
      }
    }
  }

  function renderEmptyState(s) {
    if (!s.products || s.products.length || s.loading || s.error) return;
    stateNode.innerHTML = 'No encontramos regalos con estos filtros. <button type="button" class="flt-empty-clear">Limpiar filtros</button>';
  }

  renderSortMenu();
  toggle.setAttribute("aria-haspopup", "dialog");
  toggle.setAttribute("aria-controls", "flt-dialog");
  drawer.id = "flt-dialog";

  document.addEventListener("click", event => {
    const categoryChip = event.target.closest("[data-cat]");
    if (categoryChip) {
      const nextCategory = categoryChip.dataset.cat || null;
      if (nextCategory !== shop.getState().activeCategoryId) pushHistoryStep();
      return;
    }
    const quick = event.target.closest("[data-quick]");
    if (quick) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const key = quick.dataset.quick;
      const s = shop.getState();
      if (key === "min") {
        const next = { ...s.filters, maxPrice:500 };
        delete next.minPrice;
        if (JSON.stringify(next) !== JSON.stringify(s.filters)) pushHistoryStep();
        shop.setFilters(next);
      }
      if (key === "stock") { pushHistoryStep(); shop.setFilters({ ...s.filters, inStockOnly:!s.filters.inStockOnly }); }
      if (key === "clear") clearAll();
      scrollToGrid();
      return;
    }
    if (event.target.closest("#filter-toggle")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openPanel();
      return;
    }
    if (event.target.closest("[data-flt-close]")) {
      event.preventDefault();
      closePanel();
      return;
    }
    const category = event.target.closest("[data-category]");
    if (category) {
      const nextCategory = category.dataset.category || null;
      if (nextCategory !== shop.getState().activeCategoryId) pushHistoryStep();
      shop.setActiveCategoryId(nextCategory);
      scrollToGrid();
      return;
    }
    const range = event.target.closest("[data-range]");
    if (range) {
      const value = range.dataset.range;
      if (value === "500") applyPrice("", 500);
      if (value === "500-1000") applyPrice(500, 1000);
      if (value === "1000-2000") applyPrice(1000, 2000);
      if (value === "2000+") applyPrice(2000, "");
      return;
    }
    const panelSort = event.target.closest("[data-panel-sort]");
    if (panelSort) {
      if (panelSort.dataset.panelSort !== shop.getState().sort) pushHistoryStep();
      shop.setSort(panelSort.dataset.panelSort);
      return;
    }
    const chip = event.target.closest("[data-remove-filter]");
    if (chip) { removeFilter(chip.dataset.removeFilter); return; }
    if (event.target.closest(".flt-clear-chips,.flt-empty-clear,.flt-clear")) {
      clearAll();
      return;
    }
    const sortPick = event.target.closest("[data-sort]");
    if (sortPick) {
      if (sortPick.dataset.sort !== shop.getState().sort) pushHistoryStep();
      shop.setSort(sortPick.dataset.sort);
      closeSort();
      return;
    }
    if (event.target.closest(".flt-sort-trigger")) {
      if (menuOpen) closeSort(); else openSort();
      return;
    }
    if (menuOpen && !event.target.closest(".flt-sort")) closeSort();
    if (event.target.closest(".flt-apply")) closePanel();
  }, true);

  document.addEventListener("change", event => {
    if (event.target === minInput || event.target === maxInput) {
      applyPrice(minInput.value, maxInput.value);
      return;
    }
    if (event.target === stockInput) {
      if (!!shop.getState().filters.inStockOnly !== stockInput.checked) pushHistoryStep();
      shop.setFilters({ ...shop.getState().filters, inStockOnly:stockInput.checked });
      scrollToGrid();
    }
  }, true);

  document.addEventListener("keydown", event => {
    if (layer.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...drawer.querySelectorAll('button:not(:disabled),input:not(:disabled),summary,[href]')]
      .filter(el => !el.hidden && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }, true);

  window.addEventListener("popstate", restoreFromUrl);

  sort.addEventListener("change", () => {
    if (sort.value !== shop.getState().sort) pushHistoryStep();
    shop.setSort(sort.value);
    syncSort(shop.getState());
  });

  shop.subscribe(s => {
    renderChips(s);
    syncPanel(s);
    updateSkeletons(s);
    renderEmptyState(s);
    refreshCategoryCounts(s);
  });
  renderChips(shop.getState());
  syncPanel(shop.getState());
  refreshCategoryCounts(shop.getState());
}