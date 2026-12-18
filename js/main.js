const STORAGE_KEY = "linea_vertical_catalogo_v1";

class Equipamiento {
  constructor(id, nombre, precio, stock, caracteristicas) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.stock = stock;
    this.caracteristicas = caracteristicas;
  }
}

const CATALOGO_INICIAL = [
  new Equipamiento(1, "Arnés Deportivo Regulable", 75000, 5, "Regulable y ligero"),
  new Equipamiento(2, "Pédulas", 120000, 6, "Suela Vibram rígida"),
  new Equipamiento(3, "Cuerda Dinámica 60m 9.8mm", 180000, 2, "Dinámica color rosa"),
  new Equipamiento(4, "Magnesiera + Magnesio 250g", 18000, 8, "Marca ProClimb")
];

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

function mostrarFeedback(mensaje, esError = false) {
  feedbackMsg.textContent = mensaje;
  feedbackMsg.style.backgroundColor = esError ? "#fef3f2" : "#ecfdf3";
  feedbackMsg.style.borderColor = esError ? "#fecdca" : "#abefc6";
  feedbackMsg.style.color = esError ? "#b42318" : "#067647";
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

function leerStorageSeguro() {
  const rawStorage = localStorage.getItem(STORAGE_KEY);
  if (!rawStorage) return null;

  try {
    const parsed = JSON.parse(rawStorage);
    const items = Array.isArray(parsed?.items) ? parsed.items : parsed;
    if (!Array.isArray(items)) return null;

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
  } catch {
    return null;
  }
}

function obtenerCatalogoRemoto(forzarError = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (forzarError) {
        reject(new Error("No se pudo procesar la operación, intentá de nuevo."));
        return;
      }
      resolve(CATALOGO_INICIAL.map((e) => ({ ...e })));
    }, 900);
  });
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

async function cargarCatalogoConAsync(forzarSync = false) {
  operacionEnCurso = true;
  if (btnRecargarAsync) btnRecargarAsync.disabled = true;

  try {
    const desdeStorage = leerStorageSeguro();
    if (desdeStorage && !forzarSync) {
      catalogo = desdeStorage;
      renderizarCatalogo(filtrarLista());
      mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados desde almacenamiento local.`);
      return;
    }

    mostrarFeedback("⏳ Cargando productos...");
    const remotos = await obtenerCatalogoRemoto(false);
    catalogo = remotos.map(
      ({ id, nombre, precio, stock, caracteristicas }) =>
        new Equipamiento(id, nombre, precio, stock, caracteristicas)
    );
    guardarCatalogo(catalogo);
    renderizarCatalogo(filtrarLista());
    mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados.`);
  } catch (error) {
    mostrarFeedback(`⚠️ ${error?.message ?? "No se pudo procesar la operación, intentá de nuevo."}`, true);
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
    mostrarFeedback(`✔️ Se agregó "${nuevoEquipo.nombre}" y se guardó en localStorage.`);
  } catch (error) {
    mostrarFeedback(`⚠️ ${error?.message ?? "No se pudo procesar la operación, intentá de nuevo."}`, true);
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
  mostrarFeedback(textoEstado);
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
      ? `Se eliminó "${equipoEliminado.nombre}" del catálogo y de localStorage.`
      : "Elemento eliminado.";
    mostrarFeedback(mensajeBaja, true);
  } catch {
    mostrarFeedback("⚠️ No se pudo procesar la operación, intentá de nuevo.", true);
  }
});

btnRecargarAsync?.addEventListener("click", () => {
  if (!operacionEnCurso) {
    void cargarCatalogoConAsync(true);
  }
});

// Temporizador asincrónico al ingresar al simulador
setTimeout(() => {
  mostrarAvisoTemporizador("🔔 Tip Línea Vertical: cupón ESCALA10 activo hoy en el simulador.");
}, 2500);

void cargarCatalogoConAsync(false);