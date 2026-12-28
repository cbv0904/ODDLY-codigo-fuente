import {subscribeMember,getMemberState} from "./member-store.js";
const LEGACY="oddly:favorites:v1",GUEST="oddly:favorites:guest:v1";
let activeKey=GUEST,activeMember=null;
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(v)?v:[]}catch{return[]}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const merge=(...lists)=>{const m=new Map();lists.flat().forEach(p=>{if(p?.id&&!m.has(p.id))m.set(p.id,p)});return[...m.values()]};
const changed=()=>window.dispatchEvent(new CustomEvent("oddly:favorites-change",{detail:{count:read(activeKey).length}}));
if(typeof window!=="undefined"&&localStorage.getItem(LEGACY)&&!localStorage.getItem(GUEST))localStorage.setItem(GUEST,localStorage.getItem(LEGACY));
function scope(s){const id=s.loggedIn&&s.member?.id?s.member.id:null;if(id===activeMember)return;if(id){const key="oddly:favorites:member:"+encodeURIComponent(id);write(key,merge(read(key),read(GUEST)));write(GUEST,[]);activeKey=key;activeMember=id}else{activeKey=GUEST;activeMember=null}changed()}
export const getFavorites=()=>read(activeKey);
export const isFavorite=id=>getFavorites().some(p=>p.id===id);
export function toggleFavorite(p){const old=getFavorites(),exists=old.some(x=>x.id===p.id),next=exists?old.filter(x=>x.id!==p.id):[...old,{id:p.id,slug:p.slug,name:p.name,price:p.price,imageUrl:p.imageUrl}];write(activeKey,next);changed();return!exists}
export function favoriteButton(p){const on=isFavorite(p.id);return '<button class="favorite-button" type="button" data-favorite="'+String(p.id).replace(/["&<>]/g,"")+'" aria-label="'+(on?"Quitar de guardados":"Guardar producto")+'" aria-pressed="'+on+'">'+(on?"♥":"♡")+'</button>'}
export function bindFavoriteButtons(root){root.addEventListener("click",e=>{const b=e.target.closest("[data-favorite]");if(!b)return;const id=b.dataset.favorite,card=b.closest(".product-card"),a=card?.querySelector("a[href*='product.html']"),img=card?.querySelector("img"),name=card?.querySelector("h3"),price=card?.querySelector(".price"),slug=a?new URL(a.href,location.origin).searchParams.get("slug"):"";const on=toggleFavorite({id,slug,name:name?.textContent||"",price:price?.textContent||"",imageUrl:img?.src||""});b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",on?"Quitar de guardados":"Guardar producto");b.textContent=on?"♥":"♡"})}
subscribeMember(scope);scope(getMemberState());