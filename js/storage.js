const STORAGE_CATALOGO_KEY = "linea_vertical_catalogo_v1";
const STORAGE_CARRITO_KEY = "linea_vertical_carrito_v1";
const DATA_URL = "./data/data.json";
const IMG_FALLBACK = "./assets/img/logo-linea-vertical.png";

function inferirImagenPorNombre(nombre = "", imagenActual = "") {
  if (imagenActual && imagenActual.trim()) return imagenActual.trim();

  const texto = nombre.toLowerCase();
  if (texto.includes("cuerda")) return "./assets/img/foto-cuerda.png";
  if (texto.includes("arnes") || texto.includes("arnés")) return "./assets/img/logo-arnes.png";
  if (texto.includes("magnesiera")) return "./assets/img/logo-magnesiera.png";
  if (texto.includes("pedula") || texto.includes("pédula")) return "./assets/img/logo-pedulas.png";
  return IMG_FALLBACK;
}

function normalizarCatalogo(items) {
  if (!Array.isArray(items)) return [];

  return items.map((equipo) => {
    const { id, nombre, precio, stock, caracteristicas, imagen } = equipo ?? {};
    const nombreLimpio = nombre || "Equipo sin nombre";
    return {
      id: Number(id) || Date.now(),
      nombre: nombreLimpio,
      precio: Number(precio) || 0,
      stock: Number(stock) || 0,
      caracteristicas: caracteristicas || "Equipamiento de escalada",
      imagen: inferirImagenPorNombre(nombreLimpio, imagen)
    };
  });
}

function normalizarCarrito(items) {
  if (!Array.isArray(items)) return [];

  return items.map((item) => {
    const { id, nombre, precio, cantidad, imagen } = item ?? {};
    const nombreLimpio = nombre || "Equipo";
    return {
      id: Number(id),
      nombre: nombreLimpio,
      precio: Number(precio) || 0,
      cantidad: Math.max(1, Number(cantidad) || 1),
      imagen: inferirImagenPorNombre(nombreLimpio, imagen)
    };
  });
}

function guardarCatalogoStorage(lista) {
  localStorage.setItem(STORAGE_CATALOGO_KEY, JSON.stringify({ items: lista }));
}

function guardarCarritoStorage(lista) {
  localStorage.setItem(STORAGE_CARRITO_KEY, JSON.stringify({ items: lista }));
}

function leerCatalogoStorage() {
  const raw = localStorage.getItem(STORAGE_CATALOGO_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed?.items) ? parsed.items : parsed;
    const normalizados = normalizarCatalogo(items);
    return normalizados.length > 0 ? normalizados : null;
  } catch {
    return null;
  }
}

function leerCarritoStorage() {
  const raw = localStorage.getItem(STORAGE_CARRITO_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed?.items) ? parsed.items : parsed;
    return normalizarCarrito(items);
  } catch {
    return [];
  }
}

function limpiarCarritoStorage() {
  localStorage.removeItem(STORAGE_CARRITO_KEY);
}

async function fetchCatalogoJson(url = DATA_URL) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al leer el catálogo.`);
  }
  const datos = await response.json();
  return normalizarCatalogo(datos);
}