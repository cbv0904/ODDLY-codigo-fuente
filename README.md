# ODDLY® — Código fuente de la tienda virtual

Código fuente del sitio **ODDLY® — Regalos con intención**, una tienda virtual de regalos con 5 categorías y 100 productos.

**Tienda en línea:** https://headless-vlmwtnmjwhv-carlosbarvela04-140f.wix-site-host.com/

## Integrantes del equipo

- Barbosa Velarde Carlos
- Osuna Gutierrez Pedro
- Solis Vazquez Juan Martin
- Tiznado Gallegos Joaquin

## Tecnologías

- HTML, CSS y JavaScript (módulos ES), sin frameworks.
- **Wix Headless**: el sitio está publicado en Wix y consume el catálogo, el carrito, el pago y las cuentas de clientes (Wix Stores, eCommerce y Members) mediante las APIs REST de Wix.

## Funcionalidades

- Página principal con colecciones por categoría y productos destacados.
- Catálogo con buscador, filtros (precio, disponibilidad, categoría), ordenamiento y "Cargar más".
- Página de detalle de producto.
- Guardados (favoritos).
- Bolsa de compras con cantidades, nota para la tienda y continuación al pago seguro de Wix.
- Cuenta de cliente (registro, inicio de sesión y verificación por correo).
- Sección de contacto (WhatsApp, correo e Instagram).

## Estructura de archivos

```
index.html, shop.html, product.html, saved.html   Páginas de la tienda
oddly.css                                         Hoja de estilos principal
css/                                              Estilos de cuenta, bolsa, buscador y filtros
js/                                               Lógica de cada página (inicio, catálogo, producto, bolsa, cuenta, buscador...)
js/wix/                                           Módulos de conexión con Wix (catálogo, carrito, miembros, autenticación)
router.js, script.js, wix-store-sync.js           Scripts auxiliares de versiones anteriores del sitio
```

## Nota sobre la configuración

- `js/wix/config.js` contiene el ID de cliente **público** de Wix (no es una clave secreta).
- `js/contact-config.js` tiene datos de contacto de ejemplo (`521XXXXXXXXXX`, `hola@tudominio.com`) que deben reemplazarse por los reales.
- Este repositorio incluye los archivos que cargan las páginas del sitio. Tres archivos antiguos que ninguna página usa (`store.js`, `styles.css` y `js/bag-ui.js`) no se incluyen.

## Recursos gráficos

Las imágenes del proyecto están en el repositorio de recursos gráficos de ODDLY®.
