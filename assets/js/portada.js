// ============================================================
// PORTADA
// Lee el catálogo labs/labs.json y muestra una tarjeta
// por cada laboratorio. Para agregar un laboratorio no hay
// que tocar este archivo: basta con editar labs/labs.json.
// ============================================================

const lista = document.getElementById("lista-laboratorios");

// Crea un elemento HTML con su texto. Usamos textContent
// (y no innerHTML) para que el texto se muestre tal cual.
function crearElemento(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  if (texto) {
    elemento.textContent = texto;
  }
  return elemento;
}

// El número del laboratorio sale del inicio del nombre de su
// carpeta: "01-html-basico" es el lab 01. Si la carpeta no
// empieza con un número, se usa el lugar del lab en la lista.
function numeroDeLab(lab, posicion) {
  const inicio = /^(\d+)-/.exec(lab.carpeta || "");
  if (inicio) {
    return inicio[1];
  }
  return String(posicion).padStart(2, "0");
}

// Arma la tarjeta de un laboratorio: número y título con
// enlace, descripción, duración y nivel.
function crearTarjeta(lab, posicion) {
  const tarjeta = crearElemento("li");
  tarjeta.className = "tarjeta";

  // El número va dentro del enlace: así un lector de pantalla
  // lee "Lab 01 HTML básico" al recorrer los enlaces.
  const titulo = crearElemento("h3");
  const enlace = crearElemento("a");
  enlace.href = "laboratorio.html?lab=" + encodeURIComponent(lab.carpeta);
  const numero = crearElemento("span", "Lab " + numeroDeLab(lab, posicion));
  numero.className = "numero-lab";
  const nombre = crearElemento("span", lab.titulo);
  nombre.className = "nombre-lab";
  enlace.appendChild(numero);
  enlace.appendChild(nombre);
  titulo.appendChild(enlace);

  const descripcion = crearElemento("p", lab.descripcion);

  const datos = crearElemento("dl");
  datos.className = "datos";
  datos.appendChild(crearElemento("dt", "Duración"));
  datos.appendChild(crearElemento("dd", lab.duracion));
  datos.appendChild(crearElemento("dt", "Nivel"));
  datos.appendChild(crearElemento("dd", lab.nivel));

  tarjeta.appendChild(titulo);
  tarjeta.appendChild(descripcion);
  tarjeta.appendChild(datos);
  return tarjeta;
}

function mostrarError() {
  lista.innerHTML = "";
  const aviso = crearElemento("li",
    "No se pudo cargar la lista de laboratorios. " +
    "Si abriste el archivo con doble clic, usa un servidor local " +
    "como explica el archivo README.md.");
  aviso.className = "aviso";
  lista.appendChild(aviso);
}

async function cargarPortada() {
  try {
    const respuesta = await fetch("labs/labs.json");
    if (!respuesta.ok) {
      throw new Error("No se encontró labs/labs.json");
    }
    const catalogo = await respuesta.json();

    lista.innerHTML = "";
    catalogo.laboratorios.forEach(function (lab, indice) {
      lista.appendChild(crearTarjeta(lab, indice + 1));
    });
  } catch (error) {
    console.error(error);
    mostrarError();
  }
}

cargarPortada();
