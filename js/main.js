class Equipamiento {
  constructor(id, nombre, precio, stock, caracteristicas) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.stock = stock;
    this.caracteristicas = caracteristicas;
  }
}

let catalogo = [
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
const contenedorItems = document.getElementById("contenedor-items");
const feedbackMsg = document.querySelector("#feedback-msg");
const resumenTotal = document.querySelector("#resumen-total");

function mostrarFeedback(mensaje, esError = false) {
  feedbackMsg.textContent = mensaje;
  feedbackMsg.style.backgroundColor = esError ? "#fef3f2" : "#ecfdf3";
  feedbackMsg.style.borderColor = esError ? "#fecdca" : "#abefc6";
  feedbackMsg.style.color = esError ? "#b42318" : "#067647";
}

function renderizarCatalogo(lista = catalogo) {
  contenedorItems.innerHTML = "";

  if (lista.length === 0) {
    contenedorItems.innerHTML = `<p>No hay equipos que coincidan con la búsqueda.</p>`;
    resumenTotal.textContent = "Total en catálogo: $0";
    return;
  }

  contenedorItems.innerHTML = lista
    .map(
      (item) => `
        <article class="item-card" data-id="${item.id}">
          <div>
            <h3>${item.nombre}</h3>
            <p>Precio: $${item.precio.toLocaleString("es-AR")} · Stock: ${item.stock} · ${item.caracteristicas}</p>
          </div>
          <button type="button" class="btn-eliminar" data-id="${item.id}">Eliminar</button>
        </article>
      `
    )
    .join("");

  const totalValor = lista.reduce((acc, item) => acc + item.precio * item.stock, 0);
  resumenTotal.textContent = `Total en catálogo: $${totalValor.toLocaleString("es-AR")}`;
}

formEquipo.addEventListener("submit", (event) => {
  event.preventDefault();

  const nombre = inputNombre.value.trim();
  const precio = Number(inputPrecio.value);
  const stock = Number(inputStock.value);
  const caracteristicas = inputCaracteristicas.value.trim() || "Equipamiento de escalada";

  if (!nombre || Number.isNaN(precio) || precio <= 0 || Number.isNaN(stock) || stock < 0) {
    mostrarFeedback("Completá un nombre válido, precio mayor a 0 y stock igual o mayor a 0.", true);
    return;
  }

  const nuevoId = catalogo.length > 0 ? Math.max(...catalogo.map((e) => e.id)) + 1 : 1;
  const nuevoEquipo = new Equipamiento(nuevoId, nombre, precio, stock, caracteristicas);

  catalogo.push(nuevoEquipo);
  renderizarCatalogo(filtrarLista());
  formEquipo.reset();
  inputStock.value = "1";
  mostrarFeedback(`Se agregó "${nuevoEquipo.nombre}" al catálogo.`);
});

function filtrarLista() {
  const termino = inputBusqueda.value.trim().toLowerCase();
  if (!termino) return catalogo;

  return catalogo.filter(
    (item) =>
      item.nombre.toLowerCase().includes(termino) ||
      item.caracteristicas.toLowerCase().includes(termino)
  );
}

inputBusqueda.addEventListener("keyup", () => {
  const filtrados = filtrarLista();
  renderizarCatalogo(filtrados);
  mostrarFeedback(`Mostrando ${filtrados.length} resultado(s) para "${inputBusqueda.value.trim()}".`);
});

contenedorItems.addEventListener("click", (event) => {
  const boton = event.target.closest(".btn-eliminar");
  if (!boton) return;

  const idEliminar = Number(boton.dataset.id);
  const equipoEliminado = catalogo.find((item) => item.id === idEliminar);
  catalogo = catalogo.filter((item) => item.id !== idEliminar);

  renderizarCatalogo(filtrarLista());
  if (equipoEliminado) {
    mostrarFeedback(`Se eliminó "${equipoEliminado.nombre}" del catálogo.`, true);
  }
});

renderizarCatalogo();