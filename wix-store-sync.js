import { fetchProducts } from "./js/wix/catalog.js";

const categoryCopy = {
  "01": "Un detalle elegido con intención para hacer sentir especial a alguien.",
  "02": "Objetos con diseño y personalidad para dar vida a los espacios.",
  "03": "Pequeñas curiosidades que despiertan sonrisas y buenos momentos.",
  "04": "Palabras, papel y detalles para guardar lo que importa.",
  "05": "Hallazgos especiales para sorprender de una forma distinta."
};

function toOddlyProduct(p) {
  const filename = p.imageFilename || "";
  const fileMatch = /ODD-(0[1-5])-([0-9]{2})/.exec(filename);
  const sku = p.sku || (fileMatch ? "ODD-" + fileMatch[1] + "-" + fileMatch[2] : "");
  const category = fileMatch?.[1] || /^ODD-(0[1-5])-/.exec(sku)?.[1] || "01";
  const amount = Number(String(p.price || "").replace(/[^0-9.]/g, "")) || 0;
  return { id: p.id, sku, name: p.name, description: p.description || "", longDescription: p.description || "", price: amount, category, imageUrl: p.imageUrl || "", secondaryImageUrl: p.hoverImageUrl || "", productImageUrl: p.imageUrl || "", slug: p.slug, availability: p.availability, ribbon: p.ribbon || "" };
}

try {
  const products = await fetchProducts({ limit: 100 });
  const mapped = products.map(toOddlyProduct).filter(p => p.name && p.price > 0);
  if (!mapped.length) throw new Error("Wix Stores no devolvió productos visibles con precio.");
  if (typeof window.ODDLY_SET_PRODUCTS !== "function") throw new Error("No se encontró el inicializador de la tienda ODDLY.");
  window.ODDLY_SET_PRODUCTS(mapped);
  document.documentElement.dataset.wixCatalog = "connected";
  console.info("ODDLY: catálogo Wix conectado", mapped.length);
} catch (error) {
  document.documentElement.dataset.wixCatalog = "error";
  console.error("ODDLY: no se pudo cargar el catálogo de Wix Stores.", error);
  const grid = document.getElementById("oddlyProducts");
  if (grid) grid.innerHTML = '<p role="alert">No pudimos cargar el catálogo en este momento. Intenta de nuevo más tarde.</p>';
}