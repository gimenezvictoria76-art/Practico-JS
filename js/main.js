const formEquipo = document.querySelector("#form-equipo");
const inputNombre = document.querySelector("#input-nombre");
const inputPrecio = document.querySelector("#input-precio");
const inputStock = document.querySelector("#input-stock");
const inputCaracteristicas = document.querySelector("#input-caracteristicas");
const inputBusqueda = document.querySelector("#input-busqueda");
const btnRecargarAsync = document.querySelector("#btn-recargar-async");
const contenedorItems = document.getElementById("contenedor-items");
const contenedorCarrito = document.getElementById("contenedor-carrito");
const btnVaciarCarrito = document.querySelector("#btn-vaciar-carrito");
const btnConfirmarCompra = document.querySelector("#btn-confirmar-compra");
const feedbackMsg = document.querySelector("#feedback-msg");
const avisoAsync = document.querySelector("#aviso-async");
const resumenTotal = document.querySelector("#resumen-total");
const totalCarritoEl = document.querySelector("#total-carrito");

const LOGO_FALLBACK = "./assets/img/logo-linea-vertical.png";

let catalogo = [];
let carrito = [];
let operacionEnCurso = false;

function notificarToast(mensaje, tipo = "ok") {
  const colores = {
    ok: "#067647",
    info: "#175cd3",
    error: "#b42318"
  };

  if (typeof Toastify === "function") {
    Toastify({
      text: mensaje,
      duration: 2800,
      gravity: "top",
      position: "right",
      style: {
        background: colores[tipo] || colores.info,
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
  const estilo = estilos[tipo] || estilos.info;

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

function filtrarCatalogo() {
  const termino = (inputBusqueda?.value ?? "").trim().toLowerCase();
  if (!termino) return catalogo;

  return catalogo.filter(({ nombre, caracteristicas }) => {
    const textoNombre = (nombre || "").toLowerCase();
    const textoDetalle = (caracteristicas || "").toLowerCase();
    return textoNombre.includes(termino) || textoDetalle.includes(termino);
  });
}

function renderizarCatalogo(lista = catalogo) {
  if (lista.length === 0) {
    contenedorItems.innerHTML = `<p>No hay equipos que coincidan con la búsqueda.</p>`;
    resumenTotal.textContent = "Valor stock: $0";
    return;
  }

  contenedorItems.innerHTML = lista
    .map(({ id, nombre, precio, stock, caracteristicas, imagen }) => {
      const sinStock = stock <= 0;
      const etiquetaStock = sinStock ? "Sin stock" : `Stock: ${stock}`;
      const rutaImagen = inferirImagenPorNombre(nombre, imagen);

      return `
        <article class="item-card" data-id="${id}">
          <img
            src="${rutaImagen}"
            alt="${nombre}"
            class="item-img"
            loading="lazy"
            onerror="this.onerror=null;this.src='${LOGO_FALLBACK}';"
          />
          <div>
            <h3>${nombre}</h3>
            <p>Precio: $${precio.toLocaleString("es-AR")} · ${etiquetaStock} · ${caracteristicas}</p>
          </div>
          <div class="actions">
            <button type="button" class="btn-primary btn-comprar" data-id="${id}" ${sinStock ? "disabled" : ""}>
              ${sinStock ? "Agotado" : "Agregar al carrito"}
            </button>
            <button type="button" class="btn-eliminar btn-borrar-catalogo" data-id="${id}">
              Eliminar
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  const valorStock = catalogo.reduce((acc, { precio, stock }) => acc + precio * stock, 0);
  resumenTotal.textContent = `Valor stock: $${valorStock.toLocaleString("es-AR")}`;
}

function renderizarCarrito() {
  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = `<p>Tu carrito está vacío. Seleccioná un equipo del catálogo.</p>`;
    totalCarritoEl.textContent = "Total a pagar: $0";
    return;
  }

  const filas = [];
  carrito.forEach(({ id, nombre, precio, cantidad, imagen }) => {
    const subtotal = precio * cantidad;
    const rutaImagen = inferirImagenPorNombre(nombre, imagen);

    filas.push(`
      <article class="item-card" data-id="${id}">
        <img
          src="${rutaImagen}"
          alt="${nombre}"
          class="item-img"
          loading="lazy"
          onerror="this.onerror=null;this.src='${LOGO_FALLBACK}';"
        />
        <div>
          <h3>${nombre}</h3>
          <p>$${precio.toLocaleString("es-AR")} c/u · Subtotal: $${subtotal.toLocaleString("es-AR")}</p>
        </div>
        <div class="actions">
          <button type="button" class="btn-primary btn-restar" data-id="${id}">-</button>
          <span>${cantidad}</span>
          <button type="button" class="btn-primary btn-sumar" data-id="${id}">+</button>
          <button type="button" class="btn-eliminar btn-quitar-carrito" data-id="${id}">Quitar</button>
        </div>
      </article>
    `);
  });

  contenedorCarrito.innerHTML = filas.join("");

  const totalPagar = carrito.reduce((acc, { precio, cantidad }) => acc + precio * cantidad, 0);
  totalCarritoEl.textContent = `Total a pagar: $${totalPagar.toLocaleString("es-AR")}`;
}

function agregarAlCarrito(idEquipo) {
  const equipo = catalogo.find(({ id }) => id === idEquipo);
  if (!equipo || equipo.stock <= 0) return;

  const rutaImagen = inferirImagenPorNombre(equipo.nombre, equipo.imagen);
  const existente = carrito.find(({ id }) => id === idEquipo);

  carrito = existente
    ? carrito.map((item) =>
        item.id === idEquipo
          ? { ...item, cantidad: item.cantidad + 1, imagen: inferirImagenPorNombre(item.nombre, item.imagen || rutaImagen) }
          : item
      )
    : [
        ...carrito,
        {
          id: equipo.id,
          nombre: equipo.nombre,
          precio: equipo.precio,
          cantidad: 1,
          imagen: rutaImagen
        }
      ];

  catalogo = catalogo.map((item) =>
    item.id === idEquipo ? { ...item, stock: Math.max(0, item.stock - 1) } : item
  );

  guardarCarritoStorage(carrito);
  guardarCatalogoStorage(catalogo);
  renderizarCatalogo(filtrarCatalogo());
  renderizarCarrito();
  notificarToast(`Agregado al carrito: ${equipo.nombre}`, "ok");
}

function ajustarCantidadCarrito(idEquipo, delta) {
  const itemCarrito = carrito.find(({ id }) => id === idEquipo);
  const itemCatalogo = catalogo.find(({ id }) => id === idEquipo);
  if (!itemCarrito) return;

  if (delta > 0) {
    if (!itemCatalogo || itemCatalogo.stock <= 0) {
      notificarToast("No hay más stock disponible para este equipo", "error");
      return;
    }
    carrito = carrito.map((item) =>
      item.id === idEquipo ? { ...item, cantidad: item.cantidad + 1 } : item
    );
    catalogo = catalogo.map((item) =>
      item.id === idEquipo ? { ...item, stock: item.stock - 1 } : item
    );
  } else {
    const nuevaCantidad = itemCarrito.cantidad - 1;
    carrito =
      nuevaCantidad <= 0
        ? carrito.filter(({ id }) => id !== idEquipo)
        : carrito.map((item) =>
            item.id === idEquipo ? { ...item, cantidad: nuevaCantidad } : item
          );

    if (itemCatalogo) {
      catalogo = catalogo.map((item) =>
        item.id === idEquipo ? { ...item, stock: item.stock + 1 } : item
      );
    }
  }

  guardarCarritoStorage(carrito);
  guardarCatalogoStorage(catalogo);
  renderizarCatalogo(filtrarCatalogo());
  renderizarCarrito();
}

function quitarDelCarrito(idEquipo) {
  const itemCarrito = carrito.find(({ id }) => id === idEquipo);
  if (!itemCarrito) return;

  catalogo = catalogo.map((item) =>
    item.id === idEquipo ? { ...item, stock: item.stock + itemCarrito.cantidad } : item
  );
  carrito = carrito.filter(({ id }) => id !== idEquipo);

  guardarCarritoStorage(carrito);
  guardarCatalogoStorage(catalogo);
  renderizarCatalogo(filtrarCatalogo());
  renderizarCarrito();
  notificarToast(`Quitado del carrito: ${itemCarrito.nombre}`, "info");
}

async function vaciarCarritoConConfirmacion() {
  if (carrito.length === 0) {
    notificarToast("El carrito ya está vacío", "info");
    return;
  }

  const confirmacion =
    typeof Swal === "function"
      ? await Swal.fire({
          title: "¿Vaciar carrito?",
          text: "Se devolverán las unidades reservadas al stock del catálogo.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, vaciar",
          cancelButtonText: "Cancelar"
        })
      : { isConfirmed: true };

  if (!confirmacion.isConfirmed) return;

  carrito.forEach(({ id, cantidad }) => {
    catalogo = catalogo.map((item) =>
      item.id === id ? { ...item, stock: item.stock + cantidad } : item
    );
  });

  carrito = [];
  limpiarCarritoStorage();
  guardarCatalogoStorage(catalogo);
  renderizarCatalogo(filtrarCatalogo());
  renderizarCarrito();
  notificarToast("Carrito vaciado", "info");
}

async function confirmarCompra() {
  if (carrito.length === 0) {
    notificarToast("Agregá al menos un equipo antes de confirmar", "error");
    return;
  }

  const total = carrito.reduce((acc, { precio, cantidad }) => acc + precio * cantidad, 0);
  const resumen =
    typeof Swal === "function"
      ? await Swal.fire({
          title: "Confirmar compra",
          html: `Total a abonar: <strong>$${total.toLocaleString("es-AR")}</strong>`,
          icon: "question",
          showCancelButton: true,
          confirmButtonText: "Confirmar pedido",
          cancelButtonText: "Seguir editando"
        })
      : { isConfirmed: true };

  if (!resumen.isConfirmed) return;

  carrito = [];
  limpiarCarritoStorage();
  renderizarCarrito();
  mostrarFeedback(`✔️ Compra confirmada por $${total.toLocaleString("es-AR")}.`, "ok");

  if (typeof Swal === "function") {
    await Swal.fire({
      title: "¡Pedido confirmado!",
      text: `Comprobante generado por $${total.toLocaleString("es-AR")}.`,
      icon: "success"
    });
  }
}

async function iniciarAplicacion(forzarFetch = false) {
  operacionEnCurso = true;
  if (btnRecargarAsync) btnRecargarAsync.disabled = true;
  mostrarFeedback("⏳ Cargando catálogo...", "info");

  try {
    carrito = leerCarritoStorage();
    const desdeStorage = leerCatalogoStorage();

    if (desdeStorage && !forzarFetch) {
      catalogo = desdeStorage;
      renderizarCatalogo(filtrarCatalogo());
      renderizarCarrito();
      mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados desde almacenamiento local.`, "ok");
      return;
    }

    const datosJson = await fetchCatalogoJson(DATA_URL);
    catalogo = datosJson;
    guardarCatalogoStorage(catalogo);
    renderizarCatalogo(filtrarCatalogo());
    renderizarCarrito();
    mostrarFeedback(`✔️ ${catalogo.length} equipo(s) cargados desde data.json.`, "ok");
    notificarToast("Catálogo sincronizado con éxito", "ok");
  } catch (error) {
    const respaldo = leerCatalogoStorage();
    if (respaldo) {
      catalogo = respaldo;
      renderizarCatalogo(filtrarCatalogo());
      renderizarCarrito();
    }
    const mensaje = error?.message || "No se pudo cargar el catálogo.";
    mostrarFeedback(`⚠️ ${mensaje}`, "error");
    notificarToast(mensaje, "error");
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
      throw new Error("Completá nombre, precio mayor a 0 y stock válido.");
    }

    const nuevoId = catalogo.length > 0 ? Math.max(...catalogo.map(({ id }) => id)) + 1 : 1;
    const nuevoEquipo = {
      id: nuevoId,
      nombre,
      precio,
      stock,
      caracteristicas,
      imagen: inferirImagenPorNombre(nombre)
    };

    catalogo = [...catalogo, nuevoEquipo];
    guardarCatalogoStorage(catalogo);
    renderizarCatalogo(filtrarCatalogo());

    formEquipo.reset();
    inputStock.value = "1";
    mostrarFeedback(`✔️ Se agregó "${nombre}" al catálogo.`, "ok");
    notificarToast(`Agregado: ${nombre}`, "ok");
  } catch (error) {
    const mensaje = error?.message || "No se pudo agregar el equipo.";
    mostrarFeedback(`⚠️ ${mensaje}`, "error");
    notificarToast(mensaje, "error");
  } finally {
    inputNombre.focus();
  }
});

inputBusqueda.addEventListener("keyup", () => {
  const filtrados = filtrarCatalogo();
  renderizarCatalogo(filtrados);
  const termino = inputBusqueda.value.trim();
  const texto = termino
    ? `Mostrando ${filtrados.length} resultado(s) para "${termino}".`
    : `Mostrando todo el catálogo (${filtrados.length} equipo(s)).`;
  mostrarFeedback(texto, "info");
});

contenedorItems.addEventListener("click", (event) => {
  const btnComprar = event.target.closest(".btn-comprar");
  if (btnComprar) {
    agregarAlCarrito(Number(btnComprar.dataset.id));
    return;
  }

  const btnBorrar = event.target.closest(".btn-borrar-catalogo");
  if (!btnBorrar) return;

  const idBorrar = Number(btnBorrar.dataset.id);
  const equipo = catalogo.find(({ id }) => id === idBorrar);
  catalogo = catalogo.filter(({ id }) => id !== idBorrar);
  carrito = carrito.filter(({ id }) => id !== idBorrar);

  guardarCatalogoStorage(catalogo);
  guardarCarritoStorage(carrito);
  renderizarCatalogo(filtrarCatalogo());
  renderizarCarrito();

  const mensaje = equipo ? `Eliminado: ${equipo.nombre}` : "Equipo eliminado";
  mostrarFeedback(`⚠️ ${mensaje}.`, "error");
  notificarToast(mensaje, "error");
});

contenedorCarrito.addEventListener("click", (event) => {
  const target = event.target;
  const btnSumar = target.closest(".btn-sumar");
  if (btnSumar) {
    ajustarCantidadCarrito(Number(btnSumar.dataset.id), 1);
    return;
  }

  const btnRestar = target.closest(".btn-restar");
  if (btnRestar) {
    ajustarCantidadCarrito(Number(btnRestar.dataset.id), -1);
    return;
  }

  const btnQuitar = target.closest(".btn-quitar-carrito");
  if (btnQuitar) {
    quitarDelCarrito(Number(btnQuitar.dataset.id));
  }
});

btnVaciarCarrito?.addEventListener("click", () => {
  void vaciarCarritoConConfirmacion();
});

btnConfirmarCompra?.addEventListener("click", () => {
  void confirmarCompra();
});

btnRecargarAsync?.addEventListener("click", () => {
  if (!operacionEnCurso) {
    void iniciarAplicacion(true);
  }
});

setTimeout(() => {
  mostrarAvisoTemporizador("🔔 Utilizá el código NOELESCALA para acceder a un descuento exclusivo.");
}, 2500);

void iniciarAplicacion(false);