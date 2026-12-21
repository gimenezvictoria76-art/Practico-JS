const STORAGE_KEY = "linea_vertical_catalogo_v1";
const DATA_URL = "./data.json";

class Equipamiento {
  constructor(id, nombre, precio, stock, caracteristicas) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.stock = stock;
    this.caracteristicas = caracteristicas;
  }
}

const formEquipo = document.querySelector("#form-equipo");
const inputNombre = document.querySelector("#input-nombre");
const inputPrecio = document.querySelector("#input-precio");
const inputStock = document.querySelector("#input-stock");
const inputCaracteristicas = document.querySelector("#input-caracteristicas");
const inputBusqueda = document.querySelector("#input-busqueda");
const btnRecargarAsync = document.querySelector("#btn-recargar-async");
const contenedorItems = document.getElementById("contenedor-items");
const feedbackMsg = document.querySelector("#feedback-msg");
const avisoAsync = document.querySelector("#aviso-async");
const resumenTotal = document.querySelector("#resumen-total");

let catalogo = [];
let operacionEnCurso = false;

function notificar(mensaje, tipo = "ok") {
  const colores = {
    ok: "#067647",
    info: "#175cd3",
    error: "#b42318"
  };

  if (typeof Toastify === "function") {
    Toastify({
      text: mensaje,
      duration: 3000,
      gravity: "top",
      position: "right",
      style: {
        background: colores[tipo] ?? colores.info,
        borderRadius: "8px",
        fontWeight: "600"
      }
    }).showToast();
  }
}

function mostrarFeedback(mensaje, tipo = "ok") {
  const estilos = {
    ok: { bg: "#ecfdf3", border: "#abefc6", color: "#067647" },
    info: { bg: "#eff8ff", border: "#b2ddff", color: "#175cd3" },
    error: { bg: "#fef3f2", border: "#fecdca", color: "#b42318" }
  };
  const estilo = estilos[tipo] ?? estilos.info;

  feedbackMsg.textContent = mensaje;
  feedbackMsg.style.backgroundColor = estilo.bg;
  feedbackMsg.style.borderColor = estilo.border;
  feedbackMsg.style.color = estilo.color;
}

function mostrarAvisoTemporizador(mensaje) {
  if (!avisoAsync) return;
  avisoAsync.hidden = false;
  avisoAsync.textContent = mensaje;
  avisoAsync.style.backgroundColor = "#eff8ff";
  avisoAsync.style.borderColor = "#b2ddff";
  avisoAsync.style.color = "#175cd3";
}

function guardarCatalogo(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: lista }));
}

function normalizarItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => {
    const { id, nombre, precio, stock, caracteristicas } = item ?? {};
    return new Equipamiento(
      Number(id) || Date.now(),
      nombre ?? "Equipo sin nombre",
      Number(precio) || 0,
      Number(stock) || 0,
      caracteristicas ?? "Equipamiento de escalada"
    );
  });
}

function leerStorageSeguro() {
  const rawStorage = localStorage.getItem(STORAGE_KEY);
  if (!rawStorage) return null;

  try {
    const parsed = JSON.parse(rawStorage);
    const items = Array.isArray(parsed?.items) ? parsed.items : parsed;
    const normalizados = normalizarItems(items);
    return normalizados.length > 0 ? normalizados : null;
  } catch {
    return null;
  }
}

async function obtenerCatalogoDesdeJson(url = DATA_URL) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al cargar el catálogo.`);
  }
  const data = await response.json();
  return normalizarItems(data);
}

function filtrarLista() {
  const termino = (inputBusqueda?.value ?? "").trim().toLowerCase();
  if (!termino) return catalogo;

  return catalogo.filter((item) => {
    const { nombre, caracteristicas } = item;
    return (
      nombre.toLowerCase().includes(termino) ||
      (caracteristicas ?? "").toLowerCase().includes(termino)
    );
  });
}

function renderizarCatalogo(lista = catalogo) {
  if (lista.length === 0) {
    contenedorItems.innerHTML = `<p>No hay equipos que coincidan con la búsqueda.</p>`;
    resumenTotal.textContent = "Total en catálogo: $0";
    return;
  }

  contenedorItems.innerHTML = lista
    .map((item) => {
      const { id, nombre, precio, stock, caracteristicas } = item;
      const detalle = caracteristicas ?? "Sin detalle";
      return `
        <article class="item-card" data-id="${id}">
          <div>
            <h3>${nombre}</h3>
            <p>Precio: $${precio.toLocaleString("es-AR")} · Stock: ${stock} · ${detalle}</p>
          </div>
          <button type="button" class="btn-eliminar" data-id="${id}">Eliminar</button>
        </article>
      `;
    })
    .join("");

  const totalValor = lista.reduce((acc, { precio, stock }) => acc + precio * stock, 0);
  resumenTotal.textContent = `Total en catálogo: $${totalValor.toLocaleString("es-AR")}`;
}

async function cargarCatalogoConFetch(forzarSync = false) {
  operacionEnCurso = true;
  if (btnRecargarAsync) btnRecargarAsync.disabled = true;
  mostrarFeedback("⏳ Cargando productos...", "info");

  try {
    const desdeStorage = leerStorageSeguro();
    if (desdeStorage && !forzarSync) {
      catalogo = desdeStorage;
      renderizarCatalogo(filtrarLista());
      mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados desde almacenamiento local.`, "ok");
      notificar("Productos cargados con éxito", "ok");
      return;
    }

    const remotos = await obtenerCatalogoDesdeJson(DATA_URL);
    catalogo = remotos;
    guardarCatalogo(catalogo);
    renderizarCatalogo(filtrarLista());
    mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados desde data.json.`, "ok");
    notificar("Productos cargados con éxito", "ok");
  } catch (error) {
    const respaldo = leerStorageSeguro();
    if (respaldo) {
      catalogo = respaldo;
      renderizarCatalogo(filtrarLista());
    }
    const msg = error?.message ?? "No se pudo cargar el catálogo.";
    mostrarFeedback(`⚠️ ${msg}`, "error");
    notificar(msg, "error");
  } finally {
    operacionEnCurso = false;
    if (btnRecargarAsync) btnRecargarAsync.disabled = false;
  }
}

formEquipo.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const nombre = inputNombre.value.trim();
    const precio = Number(inputPrecio.value);
    const stock = Number(inputStock.value);
    const caracteristicas = inputCaracteristicas.value.trim() || "Equipamiento de escalada";

    if (!nombre || Number.isNaN(precio) || precio <= 0 || Number.isNaN(stock) || stock < 0) {
      throw new Error("Completá un nombre válido, precio mayor a 0 y stock igual o mayor a 0.");
    }

    const nuevoId = catalogo.length > 0 ? Math.max(...catalogo.map(({ id }) => id)) + 1 : 1;
    const nuevoEquipo = new Equipamiento(nuevoId, nombre, precio, stock, caracteristicas);

    catalogo = [...catalogo, nuevoEquipo];
    guardarCatalogo(catalogo);
    renderizarCatalogo(filtrarLista());

    formEquipo.reset();
    inputStock.value = "1";
    mostrarFeedback(`✔️ Se agregó "${nuevoEquipo.nombre}".`, "ok");
    notificar(`Agregado: ${nuevoEquipo.nombre}`, "ok");
  } catch (error) {
    const msg = error?.message ?? "No se pudo agregar el equipo.";
    mostrarFeedback(`⚠️ ${msg}`, "error");
    notificar(msg, "error");
  } finally {
    inputNombre.focus();
  }
});

inputBusqueda.addEventListener("keyup", () => {
  const filtrados = filtrarLista();
  renderizarCatalogo(filtrados);
  const termino = inputBusqueda.value.trim();
  const textoEstado = termino
    ? `Mostrando ${filtrados.length} resultado(s) para "${termino}".`
    : `Mostrando todo el catálogo (${filtrados.length} equipo(s)).`;
  mostrarFeedback(textoEstado, "info");
});

contenedorItems.addEventListener("click", (event) => {
  const boton = event.target.closest(".btn-eliminar");
  if (!boton) return;

  try {
    const idEliminar = Number(boton.dataset.id);
    const equipoEliminado = catalogo.find(({ id }) => id === idEliminar);
    catalogo = catalogo.filter(({ id }) => id !== idEliminar);

    guardarCatalogo(catalogo);
    renderizarCatalogo(filtrarLista());

    const mensajeBaja = equipoEliminado
      ? `Se eliminó "${equipoEliminado.nombre}" del catálogo.`
      : "Elemento eliminado.";
    mostrarFeedback(mensajeBaja, "error");
    notificar(mensajeBaja, "error");
  } catch {
    const msg = "No se pudo eliminar el equipo.";
    mostrarFeedback(`⚠️ ${msg}`, "error");
    notificar(msg, "error");
  }
});

btnRecargarAsync?.addEventListener("click", () => {
  if (!operacionEnCurso) {
    void cargarCatalogoConFetch(true);
  }
});

setTimeout(() => {
  mostrarAvisoTemporizador("🔔 Tip Línea Vertical: cupón ESCALA10 activo hoy en el simulador.");
}, 2500);

void cargarCatalogoConFetch(false);