import { getFavorites, bindFavoriteButtons } from "/js/wix/favorites.js";
const root = document.getElementById("saved-products");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render() {
  const items = getFavorites();
  document.getElementById("saved-count").textContent = items.length + " guardados";
  root.innerHTML = items.length ? items.map(p => '<article class="product-card"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'"><img loading="lazy" src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'"><h3>'+esc(p.name)+'</h3><p class="price">'+esc(p.price)+'</p></a><button class="favorite-button" type="button" data-favorite="'+esc(p.id)+'" aria-pressed="true" aria-label="Quitar de guardados">♥</button><div class="card-actions"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'">Ver detalles ↗</a></div></article>').join("") : '<p class="loading-note">Todavía no has guardado productos. Explora la tienda y toca ♡ en tus favoritos.</p>';
}
bindFavoriteButtons(root);
root.addEventListener("click", event => { if (event.target.closest("[data-favorite]")) setTimeout(render, 0); });
window.addEventListener("oddly:favorites-change", render);
render();