// ==========================================================
// LAB 16 · REGRESIÓN
// El resultado del lab 15, con la sugerencia preparada de
// JavaScript aplicada: revisarTitulo y alAgregarTarjeta.
// Si tienes tu propio código del lab 15, pégalo en el editor.
// Después repite los seis casos del lab 10.
//
// Recuerda: la validación del navegador (required, min, max...)
// y la de este archivo ayudan a la persona a escribir bien los
// datos, pero NO protegen un servidor: cualquiera puede saltarlas.
// Un servidor siempre debe revisar los datos otra vez.
// ==========================================================


// ---------- Datos ----------
// En tu proyecto, titulo es el nombre, texto es la descripción, detalle es el
// precio y disponibles son las unidades disponibles.
// id identifica cada tarjeta: cada tarjeta lo guarda en data-id.
const tarjetas = [
  {
    id: 1,
    titulo: "Pan de la casa",
    texto: "Pan fresco, horneado cada mañana.",
    detalle: "$ 3.500",
    disponibles: 20,
    destacado: true
  },
  {
    id: 2,
    titulo: "Huevos",
    texto: "Bandeja de 12 huevos.",
    detalle: "$ 9.000",
    disponibles: 12,
    destacado: false
  },
  {
    id: 3,
    titulo: "Leche entera",
    texto: "Bolsa de 1 litro.",
    detalle: "$ 4.200",
    disponibles: 30,
    destacado: false
  },
  {
    id: 4,
    titulo: "Café molido",
    texto: "Paquete de 500 gramos.",
    detalle: "$ 15.000",
    disponibles: 8,
    destacado: false
  },
  {
    id: 5,
    titulo: "Queso fresco",
    texto: "Bloque de 500 gramos.",
    detalle: "$ 12.000",
    disponibles: 10,
    destacado: false
  },
  {
    id: 6,
    titulo: "Frutas de temporada",
    texto: "Canasta pequeña con frutas variadas.",
    detalle: "$ 10.000",
    disponibles: 6,
    destacado: true
  }
];

// Viene del lab 06: devuelve cuántas tarjetas tiene una lista.
function contarTarjetas(lista) {
  return lista.length;
}


// ---------- Elementos de la página ----------
const contenedor = document.getElementById("lista-tarjetas");
const mensajeTarjetas = document.getElementById("mensaje-tarjetas");
const buscador = document.getElementById("buscador");
const campoOpcion = document.getElementById("producto");   // el select del formulario
const formularioAgregar = document.getElementById("formulario-agregar");
const mensajeAgregar = document.getElementById("mensaje-agregar");
const formulario = document.getElementById("formulario");
const mensaje = document.getElementById("mensaje");


// ---------- Pintar las tarjetas (lab 09) ----------
// Crea un elemento con una clase y un texto. textContent pone el
// texto tal cual: si tiene etiquetas, se ven como texto.
function crearElemento(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.classList.add(clase);
  elemento.textContent = texto;
  return elemento;
}

// Devuelve una tarjeta hecha con createElement, con la misma
// estructura y las mismas clases que antes. No usa innerHTML: los
// datos pueden venir del formulario, y textContent nunca crea etiquetas.
// El <span class="texto-oculto"> no se ve en la pantalla: lo leen
// los lectores de pantalla, para saber de qué tarjeta es cada botón.
function crearTarjeta(tarjeta) {
  const articulo = document.createElement("article");
  articulo.classList.add("tarjeta");
  if (tarjeta.destacado) {
    articulo.classList.add("tarjeta-destacada");
  }
  articulo.dataset.id = tarjeta.id;

  const boton = crearElemento("button", "tarjeta-boton", "Pedir");
  boton.type = "button";
  boton.append(crearElemento("span", "texto-oculto", " " + tarjeta.titulo));

  articulo.append(
    crearElemento("h3", "tarjeta-titulo", tarjeta.titulo),
    crearElemento("p", "tarjeta-texto", tarjeta.texto),
    crearElemento("p", "tarjeta-detalle", tarjeta.detalle),
    crearElemento("p", "tarjeta-disponibles", "Unidades disponibles: " + tarjeta.disponibles),
    boton
  );
  return articulo;
}

// Pone en la página las tarjetas de la lista.
function pintarTarjetas(lista) {
  contenedor.textContent = "";   // vacía la lista
  for (const tarjeta of lista) {
    contenedor.append(crearTarjeta(tarjeta));
  }
}


// ---------- Al cargar la página ----------
pintarTarjetas(tarjetas);
mensajeTarjetas.textContent = `Hay ${contarTarjetas(tarjetas)} productos`;


// ---------- Buscador (lab 08) ----------
// Devuelve las tarjetas cuyo titulo contiene el texto, sin importar
// mayúsculas ni minúsculas.
function filtrarTarjetas(texto) {
  const buscado = texto.toLowerCase();
  return tarjetas.filter(function (tarjeta) {
    return tarjeta.titulo.toLowerCase().includes(buscado);
  });
}

// Se ejecuta con cada letra que se escribe o se borra en el buscador.
function alEscribirBusqueda(evento) {
  const encontradas = filtrarTarjetas(buscador.value);
  pintarTarjetas(encontradas);
  if (buscador.value === "") {
    mensajeTarjetas.textContent = `Hay ${contarTarjetas(tarjetas)} productos`;
  } else if (contarTarjetas(encontradas) === 0) {
    mensajeTarjetas.textContent = `Ningún producto coincide con «${buscador.value}». Prueba con otra palabra.`;
  } else {
    mensajeTarjetas.textContent = `Productos que coinciden: ${contarTarjetas(encontradas)} de ${contarTarjetas(tarjetas)}.`;
  }
}

buscador.addEventListener("input", alEscribirBusqueda);


// ---------- Botones de las tarjetas (lab 08) ----------
// Devuelve la tarjeta del array que tiene ese id.
function buscarTarjetaPorId(id) {
  const encontradas = tarjetas.filter(function (tarjeta) {
    return tarjeta.id === id;
  });
  return encontradas[0];
}

// Delegación: un solo listener en el contenedor escucha los clics de
// todos los botones. Sigue funcionando cuando las tarjetas se vuelven
// a pintar (al buscar o al agregar una), porque el contenedor es
// siempre el mismo: solo cambia lo que tiene adentro.
function alPulsarEnLista(evento) {
  const boton = evento.target.closest(".tarjeta-boton");
  if (boton === null) {
    return;   // el clic no fue en un botón
  }
  const id = Number(boton.closest(".tarjeta").dataset.id);
  const tarjeta = buscarTarjetaPorId(id);
  campoOpcion.value = tarjeta.titulo;
  campoOpcion.focus();   // lleva la vista hasta el formulario
}

contenedor.addEventListener("click", alPulsarEnLista);


// ---------- Mensajes (lab 10) ----------
// Escribe un mensaje y le pone la clase de su tipo: "ok" o "error".
// El texto siempre dice qué pasó y qué hacer: el color solo no alcanza.
function mostrarMensaje(elemento, tipo, texto) {
  elemento.textContent = texto;
  elemento.classList.remove("mensaje-ok", "mensaje-error");
  elemento.classList.add("mensaje-" + tipo);
}

// La validación de abajo ayuda a la persona a escribir bien los datos,
// pero no protege un servidor: un servidor siempre debe revisarlos otra vez.


// ---------- Formulario para agregar ----------
// Agrega una opción al select del formulario, para que el botón de
// una tarjeta nueva también pueda elegirla (reto del lab 09).
function agregarOpcion(titulo) {
  const opcion = document.createElement("option");
  opcion.value = titulo;
  opcion.textContent = titulo;
  campoOpcion.append(opcion);
}

// Dice si ya hay una tarjeta con ese titulo, sin importar mayúsculas.
function existeTitulo(titulo) {
  const iguales = tarjetas.filter(function (tarjeta) {
    return tarjeta.titulo.toLowerCase() === titulo.toLowerCase();
  });
  return iguales.length > 0;
}

// Revisa el nombre de una tarjeta nueva. Devuelve el mensaje de error,
// o un texto vacío ("") si el nombre sirve.
function revisarTitulo(titulo) {
  if (titulo === "") {
    return "No se agregó la tarjeta: falta el nombre. Escribe un nombre con letras, no solo espacios.";
  }
  if (existeTitulo(titulo)) {
    return `No se agregó la tarjeta: ya existe «${titulo}». Usa otro nombre.`;
  }
  return "";
}

function alAgregarTarjeta(evento) {
  evento.preventDefault();
  const titulo = document.getElementById("titulo").value.trim();
  const error = revisarTitulo(titulo);
  if (error !== "") {
    mostrarMensaje(mensajeAgregar, "error", error);
    return;
  }
  const nueva = {
    id: tarjetas.length + 1,
    titulo: titulo,
    texto: document.getElementById("texto").value.trim(),
    detalle: document.getElementById("detalle").value.trim(),
    disponibles: Number(document.getElementById("disponibles").value),
    destacado: document.getElementById("destacado").checked
  };
  tarjetas.push(nueva);
  agregarOpcion(nueva.titulo);
  buscador.value = "";
  pintarTarjetas(tarjetas);
  mensajeTarjetas.textContent = `Hay ${contarTarjetas(tarjetas)} productos`;
  mostrarMensaje(mensajeAgregar, "ok", `Listo: se agregó «${nueva.titulo}» a la lista.`);
  formularioAgregar.reset();
}

formularioAgregar.addEventListener("submit", alAgregarTarjeta);


// ---------- Formulario de pedido ----------
// Cada envío válido se guarda en registros, solo en la memoria.
const registros = [];

function alEnviarFormulario(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("nombre").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const opcion = campoOpcion.value;
  const cantidad = Number(document.getElementById("cantidad").value);
  if (nombre === "") {
    mostrarMensaje(mensaje, "error", "No se guardó el pedido: falta el nombre. Escribe tu nombre completo, no solo espacios.");
    return;
  }
  const repetidos = registros.filter(function (registro) {
    return registro.telefono === telefono && registro.opcion === opcion;
  });
  if (repetidos.length > 0) {
    mostrarMensaje(mensaje, "error", `No se guardó el pedido: el teléfono ${telefono} ya tiene un pedido de «${opcion}». Elige otro producto o usa otro teléfono.`);
    return;
  }
  registros.push({ nombre: nombre, telefono: telefono, opcion: opcion, cantidad: cantidad });
  mostrarMensaje(mensaje, "ok", `Listo. Resumen de tu pedido: ${nombre}, teléfono ${telefono}, ${cantidad} de «${opcion}». ` +
    "Es una simulación: no se envió nada.");
}

formulario.addEventListener("submit", alEnviarFormulario);
