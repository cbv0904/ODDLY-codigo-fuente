import {fetchCategories,fetchProducts} from "/js/wix/catalog.js";
import {favoriteButton,bindFavoriteButtons} from "/js/wix/favorites.js";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const collections=document.getElementById("home-collections"),products=document.getElementById("home-products");
const categoryPresentation=[{"prefix":"01","kicker":"PARA CONECTAR","name":"Regalos con intención","id":"c065cbbb-9dd1-48ba-b4dc-bb2986a88a66"},{"prefix":"02","kicker":"PARA DISFRUTAR","name":"Destellos & Detalles","id":"d27a81ad-936e-479e-86e6-086131004513"},{"prefix":"03","kicker":"PARA COMPARTIR","name":"Ternura & Curiosidades","id":"fe579fb5-13e6-4912-83e9-beea3be76ab6"},{"prefix":"04","kicker":"PARA CONSENTIR","name":"Notas & Rincón","id":"bf205c31-b806-4932-8cdf-1fba05f2f857"},{"prefix":"05","kicker":"PARA SORPRENDER","name":"Esenciales & Curiosidades","id":"47cab80b-7015-482b-970a-07291a7a8de2"}];
try{
 const [cats,items]=await Promise.all([fetchCategories(),fetchProducts({limit:8})]);
 const byId=new Map(cats.map(c=>[c.id,c]));
 collections.innerHTML=categoryPresentation.map((item,i)=>{const c=byId.get(item.id);if(!c)return '<div class="collection-card collection-card-'+(i+1)+' collection-card-unavailable"><small>'+item.prefix+' / '+item.kicker+'</small><strong>'+item.name+'</strong></div>';return '<a class="collection-card collection-card-'+(i+1)+'" href="/shop.html?category='+encodeURIComponent(c.id)+'" '+(c.imageUrl?'style="--collection-image:url(&quot;'+esc(c.imageUrl)+'&quot;)"':'')+'><small>'+item.prefix+' / '+item.kicker+'</small><strong>'+item.name+'</strong><span>Explorar colección ↗</span></a>';}).join("");

 products.innerHTML=items.length?items.map(p=>'<article class="product-card"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'"><img loading="lazy" src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'"><h3>'+esc(p.name)+'</h3><p class="price">'+esc(p.price)+'</p></a>'+favoriteButton(p)+'<div class="card-actions"><a href="/product.html?slug='+encodeURIComponent(p.slug)+'">Ver detalles ↗</a></div></article>').join(""):'<p class="loading-note">No hay productos disponibles en este momento.</p>';
 bindFavoriteButtons(products);
}catch(e){collections.textContent="No fue posible cargar las colecciones.";products.textContent="No fue posible cargar los productos.";console.error("ODDLY home catalog:",e);}
