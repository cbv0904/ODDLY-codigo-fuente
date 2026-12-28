import {createShopStore,SORTS} from "/js/wix/shop-store.js";
import {addLine} from "/js/wix/cart-store.js";
import {favoriteButton,bindFavoriteButtons} from "/js/wix/favorites.js";
import {attachFiltersUI} from "/js/filters-ui.js";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const root=document.getElementById("shop-products"),count=document.getElementById("shop-count"),state=document.getElementById("shop-state"),sort=document.getElementById("shop-sort"),search=document.getElementById("shop-search"),more=document.getElementById("load-more"),cats=document.getElementById("shop-categories");
Object.entries(SORTS).forEach(([k,v])=>sort.add(new Option(({featured:"Recomendados",priceAsc:"Precio: menor a mayor",priceHigh:"Precio: mayor a menor",name:"Nombre: A–Z",nameDesc:"Nombre: Z–A",newest:"Más recientes"})[k]||v.label,k)));
const params=new URLSearchParams(location.search),initialCategory=params.get("category");
const ODDLY_CATEGORY_ORDER=["c065cbbb-9dd1-48ba-b4dc-bb2986a88a66","d27a81ad-936e-479e-86e6-086131004513","fe579fb5-13e6-4912-83e9-beea3be76ab6","bf205c31-b806-4932-8cdf-1fba05f2f857","47cab80b-7015-482b-970a-07291a7a8de2"];
const shop=createShopStore({pageSize:24,initialCategoryId:initialCategory});
function render(s){
 count.textContent=s.total===null?"Cargando catálogo…":s.total+" regalos";
 if(sort.value!==s.sort)sort.value=s.sort;
 if(search&&search.value!==(s.filters.search||""))search.value=s.filters.search||"";
 more.hidden=!s.hasMore;more.disabled=s.loadingMore;
 state.textContent=s.error?"No pudimos cargar el catálogo. Intenta nuevamente.":"";
 if(s.products===null){root.innerHTML='<p class="loading-note">Cargando productos…</p>';return;}
 root.innerHTML=s.products.map(p=>'<article class="product-card"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'"><img loading="lazy" src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'"><h3>'+esc(p.name)+'</h3><p class="price">'+esc(p.price)+'</p></a>'+favoriteButton(p)+'<div class="card-actions"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'">Ver detalles ↗</a>'+(p.quickAddable?'<button type="button" data-add="'+esc(p.id)+'" data-variant="'+esc(p.minPriceVariantId||"")+'">Agregar a la bolsa</button>':'')+'</div></article>').join("");
 const ordered=ODDLY_CATEGORY_ORDER.map(id=>s.categories.find(c=>c.id===id)).filter(Boolean);cats.innerHTML='<button type="button" data-cat="" aria-pressed="'+(!s.activeCategoryId)+'">Ver todo</button>'+ordered.map(c=>'<button type="button" data-cat="'+esc(c.id)+'" aria-pressed="'+(s.activeCategoryId===c.id)+'">'+esc(c.name)+'</button>').join("");
 if(!s.products.length&&!s.loading)state.textContent="No encontramos productos con esos filtros.";
}
bindFavoriteButtons(root);
shop.subscribe(render);render(shop.getState());attachFiltersUI({shop});shop.start();
sort.addEventListener("change",()=>shop.setSort(sort.value));search?.addEventListener("input",()=>shop.setFilters({...shop.getState().filters,search:search.value}));
document.getElementById("min-price").addEventListener("change",e=>shop.setFilters({...shop.getState().filters,minPrice:e.target.value||undefined}));document.getElementById("max-price").addEventListener("change",e=>shop.setFilters({...shop.getState().filters,maxPrice:e.target.value||undefined}));document.getElementById("stock-only").addEventListener("change",e=>shop.setFilters({...shop.getState().filters,inStockOnly:e.target.checked||undefined}));
more.addEventListener("click",()=>shop.loadMore());document.getElementById("clear-filters").addEventListener("click",()=>{shop.clearFilters();document.getElementById("min-price").value="";document.getElementById("max-price").value="";document.getElementById("stock-only").checked=false;});document.getElementById("filter-toggle").addEventListener("click",()=>{const p=document.getElementById("shop-filter-panel");p.hidden=!p.hidden;});
document.querySelectorAll("[data-quick]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.quick;if(k==="min")shop.setFilters({...shop.getState().filters,maxPrice:500});if(k==="stock")shop.setFilters({...shop.getState().filters,inStockOnly:true});if(k==="clear"){shop.clearFilters();document.getElementById("min-price").value="";document.getElementById("max-price").value="";document.getElementById("stock-only").checked=false;}}));
cats.addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(b)shop.setActiveCategoryId(b.dataset.cat||null);});
root.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addLine(b.dataset.add,b.dataset.variant||null,1).catch(err=>{state.textContent=err.message||"No fue posible agregar el producto.";});});