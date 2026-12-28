import { searchCatalog, fetchCategories } from "/js/wix/catalog.js";

const input = document.getElementById("oddly-search");
const form = document.getElementById("oddly-search-form");
const box = document.getElementById("oddly-suggestions");
const host = document.querySelector(".predictive");
if (!input || !form || !box || !host) {
  // No header search on this page.
} else {
  const CACHE_KEY = "oddly:search-index:v1";
  const RECENT_KEY = "oddly:search-recent:v1";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  let index = [];
  let categories = [];
  let indexReady = false;
  let fallback = false;
  let loading = false;
  let timer = 0;
  let active = -1;
  let currentResults = [];
  let requestId = 0;
  let recent = readRecent();

  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/css/search-ui.css";
  document.head.append(css);

  box.id = "oddly-suggestions";
  box.classList.add("srch-panel");
  box.setAttribute("role", "listbox");
  box.setAttribute("aria-label", "Sugerencias de búsqueda");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", box.id);
  input.setAttribute("aria-haspopup", "listbox");

  const live = document.createElement("span");
  live.className = "srch-live";
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");
  host.append(live);

  let clear = form.querySelector(".srch-clear");
  if (!clear) {
    clear = document.createElement("button");
    clear.type = "button";
    clear.className = "srch-clear";
    clear.setAttribute("aria-label", "Borrar búsqueda");
    clear.textContent = "×";
    form.append(clear);
    clear.hidden = true;
  }

  function readRecent() {
    try {
      const value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return Array.isArray(value) ? value.filter(x => typeof x === "string").slice(0, 5) : [];
    } catch { return []; }
  }

  function saveRecent(value) {
    const q = String(value || "").trim();
    if (!q) return;
    recent = [q, ...recent.filter(x => normalize(x) !== normalize(q))].slice(0, 5);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch {}
  }

  async function buildIndex() {
    if (loading || indexReady || fallback) return;
    loading = true;
    try {
      try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
        if (cached && Date.now() - cached.savedAt < 30 * 60 * 1000 &&
            Array.isArray(cached.items) && Array.isArray(cached.categories)) {
          index = cached.items;
          categories = cached.categories;
          indexReady = true;
          loading = false;
          return;
        }
      } catch {}

      const [first, categoryRows] = await Promise.all([
        searchCatalog({ limit: 100 }),
        fetchCategories()
      ]);
      const products = [...(first.products || [])];
      let cursor = first.nextCursor;
      while (products.length < 100 && cursor) {
        const next = await searchCatalog({ limit: Math.min(100 - products.length, 100), cursor });
        products.push(...(next.products || []));
        cursor = next.nextCursor;
      }
      categories = categoryRows || [];
      const byId = new Map(categories.map(c => [c.id, c.name]));
      index = products.slice(0, 100).map(p => ({
        id: p.id,
        name: p.name || "",
        categoryId: p.categoryId || "",
        category: byId.get(p.categoryId) || "",
        price: p.price || "",
        image: p.imageUrl || "",
        url: "/product.html?slug=" + encodeURIComponent(p.slug || "")
      })).filter(p => p.id && p.name && p.url !== "/product.html?slug=");
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({
          savedAt: Date.now(), items: index, categories
        }));
      } catch {}
      indexReady = true;
    } catch (error) {
      fallback = true;
      console.warn("ODDLY search index unavailable; using the existing catalog search.", error);
    } finally {
      loading = false;
    }
  }

  function setOpen(open) {
    box.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (!open) {
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }
  }

  function highlight(name, query) {
    const source = String(name || "");
    const normalized = normalize(source);
    const needle = normalize(query);
    const at = normalized.indexOf(needle);
    if (at < 0 || !needle) return esc(source);
    return esc(source.slice(0, at)) + "<strong>" + esc(source.slice(at, at + needle.length)) +
      "</strong>" + esc(source.slice(at + needle.length));
  }

  function score(item, q) {
    const name = normalize(item.name);
    const category = normalize(item.category);
    if (name.startsWith(q)) return 0;
    if (name.split(/\s+/).some(word => word.startsWith(q))) return 1;
    if (name.includes(q) || category.includes(q)) return 2;
    return 9;
  }

  function skeleton() {
    box.innerHTML = '<div class="srch-heading">Buscando en ODDLY</div>' +
      '<div class="srch-skeleton-list">' +
      Array.from({ length: 4 }, () => '<div class="srch-skeleton-row"><i></i><span><b></b><em></em></span></div>').join("") +
      "</div>";
    setOpen(true);
  }

  function renderEmpty() {
    const recents = recent.map((q, i) =>
      '<div class="srch-recent-row"><button type="button" class="srch-recent-query" data-recent="' +
      i + '">' + esc(q) + '</button><button type="button" class="srch-remove-recent" data-remove-recent="' +
      i + '" aria-label="Quitar búsqueda reciente">×</button></div>'
    ).join("");
    if (!recents) {
      box.innerHTML = "";
      live.textContent = "";
      setOpen(false);
      return;
    }
    box.innerHTML = '<section class="srch-section"><h3>Búsquedas recientes</h3>' + recents + "</section>";
    live.textContent = "";
    setOpen(true);
  }

  function renderResults(query) {
    const q = normalize(query);
    const matches = index.map(item => ({ item, rank: score(item, q) }))
      .filter(x => x.rank < 9)
      .sort((a, b) => a.rank - b.rank || normalize(a.item.name).localeCompare(normalize(b.item.name)))
      .slice(0, 6).map(x => x.item);
    currentResults = matches;
    active = -1;
    if (!matches.length) {
      box.innerHTML = '<section class="srch-empty"><p>No encontramos "' + esc(query) +
        '". Prueba con otra palabra.</p></section>';
    } else {
      box.innerHTML = '<div class="srch-results">' + matches.map((p, i) =>
        '<a class="srch-option" id="srch-option-' + i + '" role="option" aria-selected="false" href="' +
        esc(p.url) + '" data-result="' + i + '"><img src="' + esc(p.image) +
        '" alt="" loading="lazy"><span class="srch-product-copy"><strong>' +
        highlight(p.name, query) + '</strong><small>' + esc(p.category.toUpperCase()) +
        '</small></span><b class="srch-price">' + esc(p.price) + "</b></a>"
      ).join("") + "</div>";
    }
    box.insertAdjacentHTML("beforeend", '<a class="srch-all" href="/shop.html?q=' +
      encodeURIComponent(query) + '">Ver todos los resultados para "' + esc(query) + '" <span>→</span></a>');
    live.textContent = matches.length + (matches.length === 1 ? " sugerencia" : " sugerencias");
    setOpen(true);
  }

  function positionPanel() {
    if (!window.matchMedia("(max-width: 700px)").matches) return;
    const rect = input.getBoundingClientRect();
    const top = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 180));
    host.style.setProperty("--srch-panel-top", top + "px");
  }

  function update() {
    if (fallback) return;
    positionPanel();
    const query = input.value.trim();
    clear.hidden = !query;
    if (!query) {
      currentResults = [];
      renderEmpty();
      return;
    }
    if (!indexReady) {
      skeleton();
      return;
    }
    renderResults(query);
  }

  function chooseResult(indexValue) {
    const item = currentResults[indexValue];
    if (!item) return;
    saveRecent(input.value);
    location.href = item.url;
  }

  function acceptFirst() {
    const first = currentResults[0];
    if (!first) return false;
    input.value = first.name;
    input.setSelectionRange(input.value.length, input.value.length);
    renderResults(input.value);
    return true;
  }

  function navigateCatalog() {
    const query = input.value.trim();
    if (!query) return;
    saveRecent(query);
    location.href = "/shop.html?q=" + encodeURIComponent(query);
  }

  // Capture phase takes precedence over the previous remote-search listeners without changing them.
  input.addEventListener("focus", () => {
    if (fallback) return;
    positionPanel();
    buildIndex().then(() => { positionPanel(); update(); });
    update();
  }, true);
  input.addEventListener("input", event => {
    if (fallback) return;
    event.stopImmediatePropagation();
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!indexReady) skeleton();
      else update();
    }, 120);
  }, true);
  form.addEventListener("submit", event => {
    if (fallback) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    navigateCatalog();
  }, true);
  input.addEventListener("keydown", event => {
    if (fallback) return;
    if (event.key === "Escape") {
      event.stopImmediatePropagation();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const options = [...box.querySelectorAll(".srch-option")];
      if (!options.length) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      active = event.key === "ArrowDown"
        ? (active + 1) % options.length
        : (active - 1 + options.length) % options.length;
      options.forEach((option, i) => option.setAttribute("aria-selected", String(i === active)));
      input.setAttribute("aria-activedescendant", options[active].id);
      options[active].scrollIntoView({ block: "nearest" });
      return;
    }
    if (event.key === "ArrowRight" || event.key === "Tab") {
      if (currentResults.length && acceptFirst()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (active >= 0) chooseResult(active);
      else navigateCatalog();
    }
  }, true);

  clear.addEventListener("click", () => {
    input.value = "";
    input.focus();
    update();
  });
  box.addEventListener("click", event => {
    const recentButton = event.target.closest("[data-recent]");
    const removeButton = event.target.closest("[data-remove-recent]");
    if (removeButton) {
      recent.splice(Number(removeButton.dataset.removeRecent), 1);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch {}
      renderEmpty();
      return;
    }
    if (recentButton) {
      input.value = recent[Number(recentButton.dataset.recent)] || "";
      input.focus();
      update();
      return;
    }
    const result = event.target.closest("[data-result]");
    if (result || event.target.closest(".srch-all")) saveRecent(input.value);
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".predictive")) setOpen(false);
  }, true);
  window.addEventListener("resize", positionPanel);
  window.visualViewport?.addEventListener("resize", positionPanel);
  buildIndex();
}