import {WHATSAPP_NUMBER,CONTACT_EMAIL,INSTAGRAM_URL} from "/js/contact-config.js";
 const icon=(name)=>name==="whatsapp" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.6a8.2 8.2 0 0 1-12.1 7.2L4 20l1.2-3.7A8.2 8.2 0 1 1 20 11.6Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.2 8.1c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.6 1 1.4 1.7 2.4 2.2.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .4-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.5-1-.1-2.2-.6-3.5-1.7-1.1-.9-2-2.1-2.4-3.1-.4-.9-.4-1.6-.1-2.2Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : name==="mail" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17.6" cy="6.8" r="1" fill="currentColor"/></svg>';
 const cleanNumber=String(WHATSAPP_NUMBER||"").replace(/\D/g,"");
 const whatsappUrl="https://wa.me/"+cleanNumber+"?text="+encodeURIComponent("Hola ODDLY, busco el detalle perfecto y me gustaría recibir ayuda para elegir.");
 const section=document.createElement("section");
 section.className="oddly-contact";
 section.id="contacto";
 section.setAttribute("aria-labelledby","oddly-contact-title");
 section.innerHTML='<div class="oddly-contact-inner"><div class="oddly-contact-copy"><p class="eyebrow">CONTACTO</p><h2 id="oddly-contact-title">¿Buscas el detalle perfecto?</h2><p class="oddly-contact-intro">Cuéntanos a quién quieres sorprender y te ayudamos a elegir.</p><div class="oddly-contact-links"><a class="oddly-contact-whatsapp" href="'+whatsappUrl+'" target="_blank" rel="noopener noreferrer">'+icon("whatsapp")+'<span>Escríbenos por WhatsApp</span><span aria-hidden="true">↗</span></a><a href="mailto:'+CONTACT_EMAIL+'">'+icon("mail")+'<span>'+CONTACT_EMAIL+'</span></a><a href="'+INSTAGRAM_URL+'" target="_blank" rel="noopener noreferrer">'+icon("instagram")+'<span>Instagram</span><span aria-hidden="true">↗</span></a></div></div><form class="oddly-contact-form" novalidate><label for="oddly-contact-name">Nombre</label><input id="oddly-contact-name" name="name" autocomplete="name" required maxlength="100"><label for="oddly-contact-email">Correo electrónico</label><input id="oddly-contact-email" name="email" type="email" autocomplete="email" required maxlength="160"><label for="oddly-contact-message">Mensaje</label><textarea id="oddly-contact-message" name="message" rows="4" required maxlength="2000"></textarea><button type="submit">Enviar</button><p class="oddly-contact-status" role="status" aria-live="polite"></p></form></div>';
 const footer=document.querySelector(".oddly-shared-footer");
 if(footer && !document.getElementById("contacto")) footer.parentNode.insertBefore(section,footer);
 const form=section.querySelector("form");
 const status=form.querySelector(".oddly-contact-status");
 form.addEventListener("submit",(event)=>{
  event.preventDefault();
  const name=form.elements.name.value.trim();
  const email=form.elements.email.value.trim();
  const message=form.elements.message.value.trim();
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if(!name||!email||!message){status.textContent="Completa tu nombre, correo y mensaje.";status.dataset.state="error";return;}
  if(!validEmail){status.textContent="Escribe un correo electrónico válido.";status.dataset.state="error";form.elements.email.focus();return;}
  if(!CONTACT_EMAIL||CONTACT_EMAIL==="hola@tudominio.com"){status.textContent="Configura CONTACT_EMAIL en js/contact-config.js antes de enviar.";status.dataset.state="error";return;}
  const subject=encodeURIComponent("Mensaje de contacto ODDLY");
  const body=encodeURIComponent("Nombre: "+name+"\nCorreo: "+email+"\n\nMensaje:\n"+message);
  status.textContent="Se abrirá tu aplicación de correo para que envíes el mensaje. No se ha guardado en Wix.";
  status.dataset.state="success";
  window.location.href="mailto:"+CONTACT_EMAIL+"?subject="+subject+"&body="+body;
 });
 document.querySelectorAll('a[href="#contacto"]').forEach(a=>a.addEventListener("click",()=>{const target=document.getElementById("contacto");if(target)target.scrollIntoView({behavior:"smooth"});}));
