# ODDLY® — Código fuente

### Regalos con intención. Descubre algo extraordinario.

**ODDLY®** es una experiencia de comercio electrónico diseñada para descubrir, explorar y elegir regalos con personalidad. Una tienda digital donde el diseño, la tecnología y la experiencia de compra se integran en un mismo espacio.

Este repositorio contiene el código fuente que da estructura, apariencia y funcionalidad a la plataforma web de ODDLY®.

---

## La tienda

**Visita ODDLY®:**  
https://headless-vlmwtnmjwhv-carlosbarvela04-140f.wix-site-host.com/

La experiencia está construida alrededor de un catálogo de **100 productos distribuidos en cinco categorías**, con una navegación diseñada para facilitar el descubrimiento y la selección de artículos.

## Tecnologías

La plataforma combina tecnologías web estándar con los servicios de infraestructura y comercio electrónico de Wix.

| Tecnología | Aplicación |
|---|---|
| HTML5 | Estructura y contenido de las páginas. |
| CSS3 | Diseño visual, composición y adaptación de la interfaz. |
| JavaScript ES Modules | Lógica, interacciones y comportamiento de la tienda. |
| Wix Headless | Integración de servicios y funcionalidades comerciales. |
| Wix Stores | Catálogo y administración de productos. |
| Wix eCommerce | Procesos e infraestructura de comercio electrónico. |
| Wix Members | Gestión de cuentas y autenticación de clientes. |
| APIs REST de Wix | Comunicación con los servicios de la plataforma. |

La interfaz está desarrollada sin frameworks de frontend, mediante módulos JavaScript y hojas de estilo independientes.

## Experiencia y funcionalidades

### Descubrimiento de productos
- Página principal con identidad visual, colecciones y productos destacados.
- Catálogo organizado en cinco categorías.
- Buscador de productos.
- Filtros por precio, disponibilidad y categoría.
- Ordenamiento de resultados.
- Carga progresiva de productos.

### Información del producto
- Página individual de detalle.
- Presentación visual y descripción de los artículos.
- Acceso a las acciones de guardado y compra.

### Experiencia de compra
- Bolsa de compras.
- Incorporación y eliminación de productos.
- Modificación de cantidades.
- Nota para la tienda.
- Continuación al proceso de checkout de Wix.

### Cuenta y atención al cliente
- Interfaces de registro e inicio de sesión.
- Funciones de verificación por correo electrónico.
- Sección de productos guardados.
- Canales de contacto mediante WhatsApp, correo electrónico e Instagram.

## Arquitectura del proyecto

La organización del código separa las páginas, los estilos y la lógica funcional para facilitar el mantenimiento y la evolución de la plataforma.

```text
ODDLY-codigo-fuente/
│
├── index.html
├── shop.html
├── product.html
├── saved.html
│
├── oddly.css
│
├── css/
│   ├── account.css
│   ├── bag-skin.css
│   └── otros estilos complementarios
│
├── js/
│   ├── oddly.js
│   ├── header.js
│   ├── shop.js
│   ├── account.js
│   ├── search-ui.js
│   └── otros módulos funcionales
│
├── js/wix/
│   ├── config.js
│   ├── client.js
│   ├── auth.js
│   └── módulos de integración con Wix
│
├── router.js
├── script.js
└── wix-store-sync.js
```

### Organización por responsabilidades

- **Páginas HTML:** estructura de las diferentes secciones de la tienda.
- **Estilos CSS:** identidad visual, presentación y componentes de interfaz.
- **Módulos JavaScript:** navegación, catálogo, búsqueda, bolsa, cuenta e interacciones.
- **Módulos Wix:** configuración y comunicación con los servicios de Wix.
- **Scripts auxiliares:** recursos complementarios y compatibilidad con partes del desarrollo.

## Configuración e integración

La conexión con Wix se encuentra organizada dentro de `js/wix/`.

El archivo `js/wix/config.js` contiene el identificador público de cliente utilizado en la integración. Por su parte, `js/contact-config.js` contiene datos de contacto de ejemplo que deben actualizarse antes de utilizar los canales de comunicación definitivos.

El repositorio no debe contener contraseñas, tokens privados, claves secretas ni credenciales de acceso.

Se excluyeron archivos antiguos que no utiliza ninguna de las páginas actuales: `store.js`, `styles.css` y `js/bag-ui.js`.

## Recursos gráficos

Las fotografías, imágenes de productos, logotipo y demás elementos visuales se encuentran en un repositorio independiente.

**ODDLY — Recursos gráficos:**  
[Consultar repositorio de recursos gráficos](https://github.com/cbv0904/ODDLY-recursos-graficos)

## Identidad de marca

**ODDLY®**  
*Regalos con intención.*

Una propuesta digital que combina descubrimiento, diseño y funcionalidad para convertir la búsqueda de un regalo en una experiencia extraordinaria.

---

**Repositorio:** ODDLY-codigo-fuente  
**Desarrollo web:** HTML · CSS · JavaScript · Wix Headless
