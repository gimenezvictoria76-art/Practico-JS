// FUNIONES

class Equipamiento {
  constructor(nombre, stock, caracteristicas, precio) {
    this.nombre = nombre;
    this.stock = stock;
    this.caracteristicas = caracteristicas;
    this.precio = precio;
  }

  aplicarDescuento(porcentaje) {
    const descuento = this.precio * (porcentaje / 100);
    this.precio = this.precio - descuento;
  }
}

const pedulas = new Equipamiento("Pédulas", 6, "Suela Vibram rígida", 120000);
const cuerda = new Equipamiento("Cuerda Dinámica 60m 9.8mm", 2, "Dinámica color rosa", 180000);
const arnes = new Equipamiento("Arnés Deportivo Regulable", 5, "Regulable y ligero", 75000);
const magnesiera = new Equipamiento("Magnesiera + Magnesio 250g", 8, "Marca ProClimb", 18000);

const equipamientoCatalogo = [pedulas, cuerda, arnes, magnesiera];


// FUNCIONES AUXILIARES


function calcularEdad(anioNacimientoText) {
  const anioNacimiento = parseInt(anioNacimientoText, 10);
  const anioActual = 2026;
  return anioActual - anioNacimiento;
}

const calcularDescuento = (monto, porcentaje) => monto * (porcentaje / 100);

function procesarProducto(opcion) {
  let precio = 0;

  switch (opcion) {
    case "1":
      alert("✅ Agregaste: Arnés Deportivo Regulable ($75.000)");
      console.log("Equipo agregado: Arnés Deportivo Regulable ($75.000)");
      precio = 75000;
      break;
    case "2":
      alert("✅ Agregaste: Pédulas ($120.000)");
      console.log("Equipo agregado: Pédulas ($120.000)");
      precio = 120000;
      break;
    case "3":
      alert("✅ Agregaste: Cuerda Dinámica 60m ($180.000)");
      console.log("Equipo agregado: Cuerda Dinámica 60m ($180.000)");
      precio = 180000;
      break;
    case "4":
      alert("✅ Agregaste: Magnesiera + Magnesio 250g ($18.000)");
      console.log("Equipo agregado: Magnesiera + Magnesio 250g ($18.000)");
      precio = 18000;
      break;
    default:
      alert("❌ Opción no válida. Elegí 1, 2, 3, 4 o escribí 'FIN'.");
      console.log("Opción inválida ingresada:", opcion);
      precio = 0;
      break;
  }

  return precio;
}

function mostrarResumen(cliente, edadCliente, cantidadItems, subtotal, totalFinal) {
  alert(
    `🎉 ¡Gracias por tu compra en Línea Vertical, ${cliente}!\n\n` +
    `Llevás ${cantidadItems} ítem(s) de escalada.\n` +
    `Subtotal: $${subtotal}\n` +
    `Total final a pagar: $${totalFinal}`
  );

  console.log("--- RESUMEN DE COTIZACIÓN - LÍNEA VERTICAL ---");
  console.log("Escalador/a:", cliente);
  console.log("Edad:", edadCliente);
  console.log("Cantidad de ítems de escalada:", cantidadItems);
  console.log("Subtotal:", subtotal);
  console.log("Total final abonado:", totalFinal);
}

// ARRAYS Y FUNCIONES DE ORDEN SUPERIOR

function gestionarCatalogo() {
  const catalogoDisponible = ["cuerda", "casco", "cinta express", "magnesio", "arnés"];

  catalogoDisponible.unshift("mosquetón");
  catalogoDisponible.push("magnesiera");
  const equipoAgotado = catalogoDisponible.pop();
  console.log(`Se ha eliminado el elemento por stock agotado: ${equipoAgotado}`);

  const productoIngresado = prompt("¿Qué equipo estás buscando hoy en el catálogo?");

  if (productoIngresado !== null) {
    const productoBuscado = productoIngresado.toLowerCase();

    if (catalogoDisponible.includes(productoBuscado)) {
      const posicion = catalogoDisponible.indexOf(productoBuscado);
      alert(`¡Sí! Encontramos tu producto en la posición N° ${posicion}`);
      console.log(`✅ "${productoBuscado}" está disponible en la posición ${posicion}`);
    } else {
      alert("Disculpa :( este producto no está disponible");
      console.log(`❌ "${productoBuscado}" no se encuentra en stock`);
    }
  } else {
    console.log("El usuario canceló la búsqueda en el catálogo.");
  }

  catalogoDisponible.splice(2, 1, "cuerda pro de 70mts");

  function listarInventario(lista) {
    console.log("--- INVENTARIO ACTUALIZADO DE LÍNEA VERTICAL ---");
    for (const equipo of lista) {
      console.log(`Producto: ${equipo}`);
    }
    console.log(`Total de ítems: ${lista.length}`);
  }

  listarInventario(catalogoDisponible);
}

function consultarCatalogoAvanzado(catalogo) {
  const criterio = prompt(
    "¿Qué querés consultar en el catálogo?\n" +
    "1. Buscar un equipo por nombre (find)\n" +
    "2. Filtrar equipos con stock y precio mínimo (filter)\n" +
    "3. Ver catálogo con 15% OFF simulado (map)\n" +
    "4. Calcular valor total del inventario (reduce)"
  );

  if (criterio === null) {
    console.log("Consulta avanzada cancelada por el usuario.");
    return;
  }

  switch (criterio.trim()) {
    case "1": {
      const nombreBuscado = prompt("Escribí el nombre o parte del equipo (ej: Arnés, Pédulas):");
      if (!nombreBuscado) return;

      const encontrado = catalogo.find(item =>
        item.nombre.toLowerCase().includes(nombreBuscado.toLowerCase())
      );

      if (encontrado) {
        console.log("✅ Equipo encontrado (find):", encontrado);
        alert(`Encontrado: ${encontrado.nombre} - $${encontrado.precio} (Stock: ${encontrado.stock})`);
      } else {
        console.log("❌ No se encontró coincidencia para:", nombreBuscado);
        alert("No encontramos ese equipo en el catálogo.");
      }
      break;
    }

    case "2": {
      const precioMinTexto = prompt("¿Precio mínimo a filtrar? (ej: 70000)");
      const precioMin = Number(precioMinTexto) || 0;

      const filtrados = catalogo.filter(
        item => item.stock > 0 && item.precio >= precioMin
      );

      console.log(`✅ Equipos con stock y precio >= ${precioMin} (filter):`, filtrados);
      alert(`Se encontraron ${filtrados.length} equipo(s). Revisá la consola para el detalle.`);
      break;
    }

    case "3": {
      const catalogoPromo = catalogo.map(item => ({
        nombre: item.nombre,
        stock: item.stock,
        precioOriginal: item.precio,
        precioPromo: Math.round(item.precio * 0.85)
      }));

      console.log("✅ Catálogo transformado con 15% OFF (map):", catalogoPromo);
      alert("Listado promocional generado en consola (sin alterar precios base).");
      break;
    }

    case "4": {
      const valorInventario = catalogo.reduce(
        (acc, item) => acc + (item.precio * item.stock),
        0
      );

      console.log(`✅ Valor total del inventario (reduce): $${valorInventario}`);
      alert(`Valor total en stock: $${valorInventario}`);
      break;
    }

    default:
      alert("Opción no válida en consulta avanzada.");
      console.log("Opción inválida en consultarCatalogoAvanzado:", criterio);
  }
}


// SIMULADOR DE COMPRA


function iniciarSimulador() {
  const nombre = prompt("Ingresá tu nombre");
  const apellido = prompt("Ingresá tu apellido");
  const anioNacimientoTexto = prompt("Ingresá tu año de nacimiento (ej: 1995)");

  if (nombre !== null && apellido !== null && anioNacimientoTexto !== null) {
    const edad = calcularEdad(anioNacimientoTexto);
    const nombreCompleto = `${nombre} ${apellido}`;

    alert(`¡Hola ${nombreCompleto}! Tenés ${edad} años. Bienvenido/a a Línea Vertical - Equipamiento de Escalada 🧗‍♂️`);

    gestionarCatalogo();
    consultarCatalogoAvanzado(equipamientoCatalogo);

    let totalCompra = 0;
    let cantidadProductos = 0;
    let continuar = true;

    while (continuar) {
      const producto = prompt(
        "Seleccioná un equipo ingresando el número:\n" +
        "1. Arnés Deportivo Regulable - $75.000\n" +
        "2. Pédulas - $120.000\n" +
        "3. Cuerda Dinámica 60m 9.8mm - $180.000\n" +
        "4. Magnesiera + Magnesio 250g - $18.000\n" +
        "Escribí 'FIN' para terminar la cotización."
      );

      if (producto === null || producto.toUpperCase() === "FIN") {
        continuar = false;
        break;
      }

      const precioObtenido = procesarProducto(producto);

      if (precioObtenido > 0) {
        totalCompra += precioObtenido;
        cantidadProductos++;
      }
    }

    if (cantidadProductos > 0) {
      const metodoPago = prompt(
        `Subtotal del equipo: $${totalCompra} (${cantidadProductos} ítems)\n\n` +
        "¿Cómo vas a abonar?\n" +
        "1. Efectivo / Transferencia (10% OFF)\n" +
        "2. Tarjeta de Crédito"
      );

      let totalFinal = totalCompra;

      if (metodoPago === "1") {
        const descuento = calcularDescuento(totalCompra, 10);
        totalFinal = totalCompra - descuento;
        alert(`🎉 ¡Tenés un 10% OFF por abonar en efectivo/transferencia!\nAhorraste: $${descuento}`);
      }

      mostrarResumen(nombreCompleto, edad, cantidadProductos, totalCompra, totalFinal);
    } else {
      alert("No seleccionaste ningún equipo. ¡Nos vemos en la roca! 🧗‍♀️");
      console.log("El usuario finalizó sin cotizar productos.");
    }
  } else {
    alert("Operación cancelada. ¡Te esperamos la próxima!");
    console.log("El usuario canceló el inicio de sesión.");
  }
}

iniciarSimulador();


// VERIFICACIÓN DE MÉTODOS


console.log("--- CATÁLOGO INICIAL ---");
console.log(equipamientoCatalogo);

console.log("\n--- APLICANDO DESCUENTOS Y PROBANDO MÉTODOS ---");

pedulas.aplicarDescuento(10);
console.log(`Precio final de ${pedulas.nombre}: $${pedulas.precio}`);

cuerda.aplicarDescuento(20);
console.log(`Precio final de ${cuerda.nombre}: $${cuerda.precio}`);

arnes.aplicarDescuento(15);
console.log(`Precio final de ${arnes.nombre}: $${arnes.precio}`);

magnesiera.aplicarDescuento(5);
console.log(`Precio final de ${magnesiera.nombre}: $${magnesiera.precio}`);