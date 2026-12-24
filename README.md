# Línea Vertical — Simulador de Equipamiento de Escalada

Aplicación web interactiva desarrollada como Entrega Final del curso de JavaScript. Simula un circuito comercial completo para equipamiento de escalada: consulta de catálogo, búsqueda en tiempo real, alta y baja de equipos, gestión de carrito con cantidades, cálculo de totales y confirmación de compra.

## Estructura del proyecto

- `index.html`: entrada principal de la aplicación.
- `assets/img/`: recursos multimedia (logotipo de la marca e imágenes de los equipos).
- `css/style.css`: estilos de la interfaz.
- `data/data.json`: base de datos simulada consumida de forma asíncrona.
- `js/storage.js`: persistencia en `localStorage`, normalización de datos y consumo de `data/data.json`.
- `js/main.js`: lógica principal, renderizado del DOM, estado del carrito y eventos.
- `README.md`: documentación del proyecto.

## Características técnicas

- **Consumo asíncrono:** carga de datos desde `data/data.json` mediante `fetch`, `async/await`, `try/catch/finally` y manejo visible de errores.
- **Persistencia (`localStorage`):** guardar, modificar, eliminar y vaciar el estado del catálogo y del carrito.
- **Funciones de orden superior:** uso de `map`, `filter`, `reduce`, `find` y `forEach`.
- **Sintaxis moderna:** destructuring, operador ternario, `||`, `??` y encadenamiento opcional (`?.`).
- **Librerías externas:** Toastify JS para notificaciones no bloqueantes y SweetAlert2 para confirmaciones y comprobantes (sin `alert`, `confirm` ni `prompt` nativos).

## Ejecución local

Por restricciones de CORS al realizar `fetch` sobre un archivo local `.json`, no conviene abrir `index.html` con doble clic (`file://`):

1. Abrí la carpeta del proyecto en Visual Studio Code.
2. Iniciá un servidor local (por ejemplo, con la extensión Live Server).
3. Verificá que las rutas relativas (`./assets/img/...`, `./data/data.json`, `./css/style.css`, `./js/storage.js`, `./js/main.js`) carguen sin errores en la consola.

## Alcance

No incluye registro ni inicio de sesión de usuarios.