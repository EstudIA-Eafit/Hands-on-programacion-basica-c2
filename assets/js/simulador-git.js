// ============================================================
// PÁGINA DEL SIMULADOR DE GIT (git/simulador.html)
// Muestra la terminal, el esquema de las tres zonas, el dibujo
// de las ramas y el editor. Los comandos los ejecuta
// git-simulado.js, que debe cargarse antes.
// Todo se guarda solo en este navegador.
// ============================================================


// ---------- Datos que comparten todas las funciones ----------

const CLAVE_SIMULADOR = "simulador-git:estado";
const MAXIMO_RESPUESTAS = 80;   // cuántas respuestas de la terminal se guardan

// El simulador usa los mismos archivos que se descargan en los labs.
const CARPETA_LAB_18 = "../labs/18-registrar-versiones/inicio/";
const CARPETA_LAB_19 = "../labs/19-ramas-e-ignorar/inicio/";
const ARCHIVOS_PRACTICA = ["index.html", "estilos.css", "app.js", "config.local.json", "notas-personales.txt"];

let archivosLab18 = {};
let archivosLab19 = {};
let estado = null;         // lo que cambia git-simulado.js
let respuestas = [];       // [{ ruta, comando, lineas }], para volver a mostrarlas
let abierto = "";          // el archivo que muestra el editor
let textoAbierto = "";     // su contenido cuando se abrió o se guardó
let posicionHistorial = 0; // para las flechas arriba y abajo

function elemento(id) {
  return document.getElementById(id);
}

function crear(etiqueta, texto, clase) {
  const nuevo = document.createElement(etiqueta);
  if (texto) {
    nuevo.textContent = texto;
  }
  if (clase) {
    nuevo.className = clase;
  }
  return nuevo;
}


// ---------- Guardar en el navegador ----------

function guardarSimulador() {
  respuestas = respuestas.slice(-MAXIMO_RESPUESTAS);
  try {
    localStorage.setItem(CLAVE_SIMULADOR, JSON.stringify({ estado: estado, respuestas: respuestas }));
  } catch (error) {
    // Si no se puede guardar, el simulador sigue hasta cerrar la página.
  }
}

// Devuelve lo guardado, o null si no hay nada o está dañado.
function leerSimulador() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_SIMULADOR));
    if (datos && datos.estado && datos.estado.archivos && Array.isArray(datos.respuestas)) {
      return datos;
    }
  } catch (error) {
    // Se empieza de nuevo.
  }
  return null;
}


// ---------- Terminal ----------

// "/home/practica/Downloads" se muestra como "~/Downloads". Dentro de un
// repositorio se agrega la rama, como en Git Bash.
function textoRuta() {
  const ruta = estado.ruta === CASA || estado.ruta.startsWith(CASA + "/") ? "~" + estado.ruta.slice(CASA.length) : estado.ruta;
  return estado.repo && estado.ruta === CARPETA_REPO ? ruta + " (" + estado.repo.rama + ")" : ruta;
}

// Agrega un comando y su respuesta. Todo se escribe con textContent.
function mostrarRespuesta(respuesta) {
  const bloque = crear("div", "", "terminal-bloque");
  if (respuesta.comando !== null) {
    const orden = crear("p", "", "terminal-orden");
    orden.appendChild(crear("span", respuesta.ruta + " $ ", "terminal-ruta"));
    orden.appendChild(document.createTextNode(respuesta.comando));
    bloque.appendChild(orden);
  }
  for (const una of respuesta.lineas) {
    bloque.appendChild(crear("p", una.texto || " ", "linea-" + una.tipo));
  }
  elemento("salida-terminal").appendChild(bloque);
}

function bajarTerminal() {
  const salida = elemento("salida-terminal");
  salida.scrollTop = salida.scrollHeight;
}

function ejecutar(evento) {
  evento.preventDefault();
  const cuadro = elemento("cuadro-comando");
  const comando = cuadro.value.trim();
  if (comando === "") {
    return;
  }
  const respuesta = { ruta: textoRuta(), comando: comando, lineas: [] };
  if (hayCambiosSinGuardar()) {
    respuesta.lineas.push({ texto: "Simulador: tienes cambios sin guardar en " + abierto +
      ". Pulsa «Guardar archivo»: Git solo ve lo guardado.", tipo: "simulador" });
  }
  respuesta.lineas = respuesta.lineas.concat(ejecutarComando(estado, comando));
  respuestas.push(respuesta);
  cuadro.value = "";
  mostrarRespuesta(respuesta);
  bajarTerminal();
  guardarSimulador();
  posicionHistorial = comandosAnteriores().length;
  mostrarTodo();
}

function comandosAnteriores() {
  return respuestas.map(function (respuesta) { return respuesta.comando; })
    .filter(function (comando) { return comando !== null; });
}

// Flechas arriba y abajo: los comandos anteriores, como en una terminal real.
function moverPorHistorial(evento) {
  if (evento.key !== "ArrowUp" && evento.key !== "ArrowDown") {
    return;
  }
  evento.preventDefault();
  const comandos = comandosAnteriores();
  const paso = evento.key === "ArrowUp" ? -1 : 1;
  posicionHistorial = Math.min(comandos.length, Math.max(0, posicionHistorial + paso));
  const cuadro = elemento("cuadro-comando");
  cuadro.value = comandos[posicionHistorial] || "";
  cuadro.setSelectionRange(cuadro.value.length, cuadro.value.length);
}

function mostrarComandos() {
  for (const uno of COMANDOS) {
    const termino = crear("dt");
    termino.appendChild(crear("code", uno.comando));
    elemento("lista-comandos").appendChild(termino);
    elemento("lista-comandos").appendChild(crear("dd", uno.para));
  }
}


// ---------- Las tres zonas ----------

// Llena una lista. Cada elemento tiene un nombre y, si hace falta, su estado.
function llenarZona(id, elementos, vacia) {
  const lista = elemento(id);
  lista.innerHTML = "";
  if (elementos.length === 0) {
    lista.appendChild(crear("li", vacia, "zona-vacia"));
  }
  for (const uno of elementos) {
    const fila = crear("li", uno.nombre);
    if (uno.estado) {
      fila.appendChild(crear("span", uno.estado, "estado-archivo estado-" + uno.tipo));
    }
    lista.appendChild(fila);
  }
}

function mostrarZonas() {
  const repo = estado.repo;
  const resumen = revisarEstado(estado);
  llenarZona("zona-carpeta", nombresEnOrden(estado.archivos).map(function (nombre) {
    if (!repo) {
      return { nombre: nombre };
    }
    if (resumen.sinSeguimiento.includes(nombre)) {
      return { nombre: nombre, estado: "sin seguimiento (untracked)", tipo: "nuevo" };
    }
    if (resumen.ignorados.includes(nombre)) {
      return { nombre: nombre, estado: "ignorado", tipo: "ignorado" };
    }
    if (resumen.modificados.includes(nombre)) {
      return { nombre: nombre, estado: "modificado", tipo: "nuevo" };
    }
    return { nombre: nombre, estado: "sin cambios nuevos", tipo: "igual" };
  }), "Vacía");

  llenarZona("zona-staging", resumen.preparados.map(function (archivo) {
    return { nombre: archivo.nombre, estado: archivo.cambio === "new file" ? "nuevo" : "modificado", tipo: "preparado" };
  }), repo ? "Nada preparado" : "Aparece después de git init");

  const ultimo = repo ? ultimoCommit(repo) : null;
  llenarZona("zona-repositorio", ultimo ? nombresEnOrden(ultimo.archivos).map(function (nombre) {
    return { nombre: nombre };
  }) : [], repo ? "Todavía no hay commits" : "Aparece después de git init");
  if (ultimo) {
    const total = Object.keys(repo.commits).length;
    elemento("zona-repositorio").prepend(crear("li",
      (total === 1 ? "1 commit" : total + " commits") + ". El último de " + repo.rama + " es «" + ultimo.mensaje + "» y tiene:", "zona-resumen"));
  }
}


// ---------- Dibujo de las ramas ----------
// Una fila por commit, del más nuevo al más antiguo. A la izquierda, un
// dibujo con un círculo por commit y una línea hacia el anterior. A la
// derecha, el texto. Los lectores de pantalla leen solo el texto.

const ALTO_FILA = 52;
const ANCHO_CARRIL = 24;

// En qué columna va cada commit. main va en la primera. Cada rama agrega
// una columna solo si tiene commits que las anteriores no tienen.
function repartirCarriles(repo) {
  const ramas = Object.keys(repo.ramas).sort(function (a, b) {
    return (a === "main" ? 0 : 1) - (b === "main" ? 0 : 1) || (a < b ? -1 : 1);
  });
  const carriles = {};
  let siguiente = 0;
  for (const rama of ramas) {
    let id = repo.ramas[rama];
    let usado = false;
    while (id && !(id in carriles)) {
      carriles[id] = siguiente;
      usado = true;
      id = repo.commits[id].padres[0];
    }
    if (usado) {
      siguiente = siguiente + 1;
    }
  }
  return { carriles: carriles, total: Math.max(1, siguiente) };
}

function crearSVG(etiqueta, atributos) {
  const nuevo = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
  for (const nombre of Object.keys(atributos)) {
    nuevo.setAttribute(nombre, atributos[nombre]);
  }
  return nuevo;
}

function mostrarRamas() {
  const zona = elemento("dibujo-ramas");
  const repo = estado.repo;
  zona.innerHTML = "";
  if (!repo || !ultimoCommit(repo)) {
    elemento("nota-ramas").textContent = repo
      ? "Todavía no hay commits. Estás en la rama " + repo.rama + "."
      : "Todavía no hay repositorio. El dibujo aparece con tu primer commit.";
    return;
  }
  elemento("nota-ramas").textContent = "Estás en la rama " + repo.rama + ". El commit más nuevo va arriba.";

  const commits = Object.values(repo.commits).sort(function (a, b) { return b.orden - a.orden; });
  const reparto = repartirCarriles(repo);
  const ancho = reparto.total * ANCHO_CARRIL + 8;
  const dibujo = crearSVG("svg", { width: ancho, height: commits.length * ALTO_FILA, "aria-hidden": "true", focusable: "false" });
  const lugar = {};
  commits.forEach(function (commit, fila) {
    lugar[commit.id] = { x: reparto.carriles[commit.id] * ANCHO_CARRIL + 14, y: fila * ALTO_FILA + ALTO_FILA / 2 };
  });
  for (const commit of commits) {
    const desde = lugar[commit.id];
    for (const padre of commit.padres) {
      const hasta = lugar[padre];
      const medio = (desde.y + hasta.y) / 2;
      dibujo.appendChild(crearSVG("path", { d: desde.x === hasta.x
        ? "M" + desde.x + " " + desde.y + "V" + hasta.y
        : "M" + desde.x + " " + desde.y + "C" + desde.x + " " + medio + " " + hasta.x + " " + medio + " " + hasta.x + " " + hasta.y }));
    }
  }
  for (const commit of commits) {
    dibujo.appendChild(crearSVG("circle", { cx: lugar[commit.id].x, cy: lugar[commit.id].y, r: 7,
      class: commit.id === repo.ramas[repo.rama] ? "commit-actual" : "" }));
  }

  const lista = crear("ol");
  for (const commit of commits) {
    const fila = crear("li");
    const etiquetas = crear("span", "", "etiquetas-rama");
    for (const rama of Object.keys(repo.ramas).sort()) {
      if (repo.ramas[rama] === commit.id) {
        const actual = rama === repo.rama;
        etiquetas.appendChild(crear("span", actual ? rama + " (estás aquí)" : rama, actual ? "rama rama-actual" : "rama"));
      }
    }
    fila.appendChild(crear("span", commit.mensaje, "mensaje-commit"));
    const detalle = crear("span", "", "detalle-commit");
    detalle.appendChild(crear("code", corto(commit.id)));
    detalle.appendChild(etiquetas);
    fila.appendChild(detalle);
    lista.appendChild(fila);
  }
  zona.appendChild(dibujo);
  zona.appendChild(lista);
}


// ---------- Editor ----------

function hayCambiosSinGuardar() {
  return abierto !== "" && elemento("cuadro-archivo").value !== textoAbierto;
}

function abrirArchivo(nombre) {
  abierto = nombre;
  textoAbierto = estado.archivos[nombre];
  elemento("elegir-archivo").value = nombre;
  elemento("cuadro-archivo").value = textoAbierto;
}

// Actualiza la lista de archivos y, si un comando cambió el que está
// abierto (por ejemplo git restore), muestra el contenido nuevo.
function mostrarArchivos() {
  const lista = elemento("elegir-archivo");
  const nombres = nombresEnOrden(estado.archivos);
  lista.innerHTML = "";
  for (const nombre of nombres) {
    const opcion = crear("option", nombre);
    opcion.value = nombre;
    lista.appendChild(opcion);
  }
  if (!nombres.includes(abierto)) {
    const anterior = abierto;
    abrirArchivo(nombres.includes("index.html") ? "index.html" : nombres[0]);
    if (anterior) {
      elemento("estado-archivo").textContent = anterior + " no está en esta versión de la carpeta. Se abrió " + abierto + ".";
    }
    return;
  }
  lista.value = abierto;
  if (estado.archivos[abierto] !== textoAbierto) {
    abrirArchivo(abierto);
    elemento("estado-archivo").textContent = "El comando cambió " + abierto + ". El editor muestra su contenido nuevo.";
  }
}

function elegirArchivo() {
  const nombre = elemento("elegir-archivo").value;
  if (hayCambiosSinGuardar() && !confirm("Tienes cambios sin guardar en " + abierto + ". ¿Abrir otro archivo y perderlos?")) {
    elemento("elegir-archivo").value = abierto;
    return;
  }
  abrirArchivo(nombre);
  elemento("estado-archivo").textContent = "Se abrió " + nombre + ".";
}

function guardarArchivo() {
  textoAbierto = elemento("cuadro-archivo").value;
  estado.archivos[abierto] = textoAbierto;
  guardarSimulador();
  mostrarTodo();
  elemento("estado-archivo").textContent = "Se guardó " + abierto + ". Mira el cambio con git status o git diff.";
}

function avisarCambios() {
  elemento("estado-archivo").textContent = hayCambiosSinGuardar() ? "Cambios sin guardar en " + abierto + "." : "";
}

function crearArchivo(evento) {
  evento.preventDefault();
  const cuadro = elemento("nombre-nuevo");
  const nombre = cuadro.value.trim();
  const mensaje = elemento("estado-archivo");
  if (!/^[A-Za-z0-9._-]+$/.test(nombre) || /^\.+$/.test(nombre) || nombre === ".git") {
    mensaje.textContent = "No se creó el archivo. Escribe un nombre sin espacios ni tildes, por ejemplo .gitignore";
    return;
  }
  if (nombre in estado.archivos) {
    mensaje.textContent = "No se creó el archivo: ya existe " + nombre + ". Elígelo en la lista «Archivo».";
    return;
  }
  if (hayCambiosSinGuardar() && !confirm("Tienes cambios sin guardar en " + abierto + ". ¿Crear otro archivo y perderlos?")) {
    return;
  }
  estado.archivos[nombre] = "";
  abrirArchivo(nombre);
  guardarSimulador();
  mostrarTodo();
  cuadro.value = "";
  mensaje.textContent = "Se creó " + nombre + ", vacío. Escribe su contenido y pulsa «Guardar archivo».";
  elemento("cuadro-archivo").focus();
}


// ---------- Puntos de partida ----------

// Lab 18: los archivos, sin repositorio. La terminal empieza en la carpeta personal.
function prepararLab18() {
  estado = crearEstado(archivosLab18);
  respuestas = [{ ruta: "", comando: null, lineas: [
    { texto: "Simulador: empiezas en tu carpeta personal. Los archivos están en Downloads/lista-de-lectura.", tipo: "simulador" }] }];
}

// Lab 19: lo mismo que queda al terminar el lab 18, con sus dos commits.
function prepararLab19() {
  estado = crearEstado(archivosLab18);
  estado.ruta = CARPETA_REPO;
  ejecutarComando(estado, "git init");
  ejecutarComando(estado, "git add index.html estilos.css app.js");
  ejecutarComando(estado, "git commit -m \"Crea la página de la lista de lectura\"");
  estado.archivos["index.html"] = archivosLab19["index.html"];
  ejecutarComando(estado, "git add index.html");
  ejecutarComando(estado, "git commit -m \"Aclara el texto de introducción\"");
  respuestas = [{ ruta: "", comando: null, lineas: [
    { texto: "Simulador: ya estás en lista-de-lectura, con los dos commits del lab 18. Escribe git log --oneline para verlos.", tipo: "simulador" }] }];
}

function reiniciar(preparar, nombre) {
  if (!confirm("Se borrará lo que hiciste en el simulador. ¿Empezar de nuevo desde el " + nombre + "?")) {
    return;
  }
  preparar();
  abierto = "";
  guardarSimulador();
  mostrarTerminal();
  mostrarTodo();
  elemento("estado-archivo").textContent = "";
  elemento("estado-reinicio").textContent = "El simulador empezó de nuevo desde el " + nombre + ".";
}


// ---------- Mostrar todo ----------

function mostrarTerminal() {
  elemento("salida-terminal").innerHTML = "";
  respuestas.forEach(mostrarRespuesta);
  posicionHistorial = comandosAnteriores().length;
}

function mostrarTodo() {
  elemento("ruta-terminal").textContent = textoRuta();
  mostrarZonas();
  mostrarRamas();
  mostrarArchivos();
}

// En Windows los archivos pueden terminar cada línea con \r\n.
// El simulador trabaja siempre con \n.
async function leerCarpeta(carpeta) {
  const leidos = {};
  for (const nombre of ARCHIVOS_PRACTICA) {
    const respuesta = await fetch(carpeta + nombre);
    if (!respuesta.ok) {
      throw new Error("No se encontró " + carpeta + nombre);
    }
    leidos[nombre] = (await respuesta.text()).replaceAll("\r\n", "\n");
  }
  return leidos;
}

async function cargarSimulador() {
  // ?lab=19-ramas-e-ignorar: el laboratorio desde donde se abrió.
  const lab = new URLSearchParams(window.location.search).get("lab") || "";
  if (/^[a-z0-9_-]+$/.test(lab)) {
    elemento("enlace-volver").href = "../laboratorio.html?lab=" + lab;
    elemento("enlace-volver").textContent = "← Volver al laboratorio";
  }
  try {
    archivosLab18 = await leerCarpeta(CARPETA_LAB_18);
    archivosLab19 = await leerCarpeta(CARPETA_LAB_19);
  } catch (error) {
    console.error(error);
    elemento("aviso-error").textContent = "No se pudo cargar el simulador. Recarga la página. " +
      "Si abriste el archivo con doble clic, usa un servidor local como explica el README.md.";
    elemento("aviso-error").hidden = false;
    return;
  }

  const guardado = leerSimulador();
  if (guardado) {
    estado = guardado.estado;
    respuestas = guardado.respuestas;
  } else if (lab.startsWith("19")) {
    prepararLab19();
  } else {
    prepararLab18();
  }

  elemento("form-terminal").addEventListener("submit", ejecutar);
  elemento("cuadro-comando").addEventListener("keydown", moverPorHistorial);
  elemento("elegir-archivo").addEventListener("change", elegirArchivo);
  elemento("cuadro-archivo").addEventListener("input", avisarCambios);
  elemento("boton-guardar-archivo").addEventListener("click", guardarArchivo);
  elemento("form-nuevo").addEventListener("submit", crearArchivo);
  elemento("boton-reinicio-18").addEventListener("click", function () { reiniciar(prepararLab18, "lab 18"); });
  elemento("boton-reinicio-19").addEventListener("click", function () { reiniciar(prepararLab19, "lab 19"); });

  mostrarComandos();
  mostrarTerminal();
  mostrarTodo();
  elemento("simulador").hidden = false;
  bajarTerminal();
}

cargarSimulador();
