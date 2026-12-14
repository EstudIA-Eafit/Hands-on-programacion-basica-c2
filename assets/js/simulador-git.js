// ============================================================
// PÁGINA DEL SIMULADOR DE GIT (git/simulador.html)
// Muestra la terminal, el esquema de las tres zonas, el dibujo
// de las ramas, el editor, el GitHub simulado y el compañero
// simulado. Los comandos y las acciones de GitHub los ejecuta
// git-simulado.js, que debe cargarse antes.
// Todo se guarda solo en este navegador.
// ============================================================


// ---------- Datos que comparten todas las funciones ----------

const CLAVE_SIMULADOR = "simulador-git:estado";
const MAXIMO_RESPUESTAS = 80;   // cuántas respuestas de la terminal se guardan

// El simulador usa los mismos archivos que se descargan en los labs.
// La historia de los labs 19 a 22 se crea con comandos (avanzarHistoria).
const CARPETA_LAB_18 = "../labs/18-registrar-versiones/inicio/";
const ARCHIVOS_PRACTICA = ["index.html", "estilos.css", "app.js", "config.local.json", "notas-personales.txt"];

let archivosLab18 = {};
let estado = null;         // lo que cambia git-simulado.js
let respuestas = [];       // [{ ruta, comando, lineas }], para volver a mostrarlas
let abierto = "";          // el archivo que muestra el editor
let textoAbierto = "";     // su contenido cuando se abrió o se guardó
let carpetaAbierta = "";   // la carpeta de ese archivo
let posicionHistorial = 0; // para las flechas arriba y abajo

// Lo que muestra el panel de GitHub. No se guarda.
//   tipo: "inicio", "nuevo", "repo", "nuevoPR" o "pr"
let vista = { tipo: "inicio" };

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

function crearBoton(texto, alPulsar, clase) {
  const boton = crear("button", texto, clase);
  boton.type = "button";
  boton.addEventListener("click", alPulsar);
  return boton;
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
// repositorio se agrega la rama, como en Git Bash. Durante un conflicto,
// Git Bash agrega |MERGING.
function textoRuta() {
  const ruta = estado.ruta === CASA || estado.ruta.startsWith(CASA + "/") ? "~" + estado.ruta.slice(CASA.length) : estado.ruta;
  if (!estado.repo || estado.ruta !== estado.carpeta) {
    return ruta;
  }
  return ruta + " (" + estado.repo.rama + (estado.repo.fusion ? "|MERGING" : "") + ")";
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
    bloque.appendChild(crear("p", una.texto || " ", "linea-" + una.tipo));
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
  // Un token nunca se guarda: ni siquiera el comando donde se pegó.
  if (/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{10,}|github_pat_/.test(comando)) {
    respuesta.comando = "(se borró lo que escribiste)";
  }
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
  const enConflicto = resumen.sinResolver.map(function (archivo) { return archivo.nombre; });
  elemento("carpeta-actual").textContent = "Carpeta: ~" + estado.carpeta.slice(CASA.length) +
    (Object.keys(estado.otras).length > 0 ? ". Con «cd» puedes pasar a otra carpeta de trabajo." : ".");
  llenarZona("zona-carpeta", nombresEnOrden(estado.archivos).map(function (nombre) {
    if (!repo) {
      return { nombre: nombre };
    }
    if (enConflicto.includes(nombre)) {
      return { nombre: nombre, estado: "en conflicto: elige el texto y borra los marcadores", tipo: "conflicto" };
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
  }).concat(resumen.sinResolver.map(function (archivo) {
    return { nombre: archivo.nombre, estado: "sin resolver: falta git add", tipo: "conflicto" };
  })), repo ? "Nada preparado" : "Aparece después de git init");

  const ultimo = repo ? ultimoCommit(repo) : null;
  llenarZona("zona-repositorio", ultimo ? nombresEnOrden(ultimo.archivos).map(function (nombre) {
    return { nombre: nombre };
  }) : [], repo ? "Todavía no hay commits" : "Aparece después de git init");
  if (ultimo) {
    const total = Object.keys(antecesores(repo, ultimo.id)).length;
    elemento("zona-repositorio").prepend(crear("li",
      (total === 1 ? "1 commit" : total + " commits") + " en " + repo.rama + ". El último es «" + titulo(ultimo) + "» y tiene:", "zona-resumen"));
  }
}


// ---------- Dibujo de las ramas ----------
// Una fila por commit, del más nuevo al más antiguo. A la izquierda, un
// dibujo con un círculo por commit y una línea hacia el anterior. A la
// derecha, el texto. Los lectores de pantalla leen solo el texto.

const ALTO_FILA = 52;
const ANCHO_CARRIL = 24;

// Las ramas locales y las remotas (origin/main), con el commit al que apuntan.
function todasLasRamas(repo) {
  const lista = Object.keys(repo.ramas).sort(function (a, b) {
    return (a === "main" ? 0 : 1) - (b === "main" ? 0 : 1) || (a < b ? -1 : 1);
  }).map(function (rama) { return { nombre: rama, id: repo.ramas[rama], remota: false }; });
  for (const remota of Object.keys(repo.remotas || {}).sort()) {
    lista.push({ nombre: remota, id: repo.remotas[remota], remota: true });
  }
  return lista;
}

// En qué columna va cada commit. main va en la primera. Cada rama agrega
// una columna solo si tiene commits que las anteriores no tienen.
function repartirCarriles(repo) {
  const carriles = {};
  let siguiente = 0;
  for (const rama of todasLasRamas(repo)) {
    let id = rama.id;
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
  elemento("nota-ramas").textContent = "Estás en la rama " + repo.rama + ". El commit más nuevo va arriba." +
    (Object.keys(repo.remotas || {}).length > 0 ? " Las etiquetas con borde punteado (origin/...) muestran dónde estaba GitHub la última vez que hablaste con él." : "");

  const reparto = repartirCarriles(repo);
  const commits = Object.values(repo.commits).filter(function (commit) { return commit.id in reparto.carriles; })
    .sort(function (a, b) { return b.orden - a.orden; });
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
      if (!hasta) {
        continue;
      }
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
  const ramas = todasLasRamas(repo);
  for (const commit of commits) {
    const fila = crear("li");
    const etiquetas = crear("span", "", "etiquetas-rama");
    for (const rama of ramas) {
      if (rama.id === commit.id) {
        const actual = !rama.remota && rama.nombre === repo.rama;
        etiquetas.appendChild(crear("span", actual ? rama.nombre + " (estás aquí)" : rama.nombre,
          actual ? "rama rama-actual" : rama.remota ? "rama rama-remota" : "rama"));
      }
    }
    fila.appendChild(crear("span", titulo(commit), "mensaje-commit"));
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
  return abierto !== "" && carpetaAbierta === estado.carpeta && elemento("cuadro-archivo").value !== textoAbierto;
}

function abrirArchivo(nombre) {
  abierto = nombre || "";
  carpetaAbierta = estado.carpeta;
  textoAbierto = abierto ? estado.archivos[abierto] : "";
  elemento("elegir-archivo").value = abierto;
  elemento("cuadro-archivo").value = textoAbierto;
  elemento("cuadro-archivo").disabled = !abierto;
  avisarMarcadores();
}

// Si el archivo abierto tiene marcadores de conflicto, lo dice.
function avisarMarcadores() {
  const conMarcas = abierto && tieneMarcadores(elemento("cuadro-archivo").value);
  elemento("aviso-marcadores").hidden = !conMarcas;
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
  elemento("carpeta-editor").textContent = "Archivos de ~" + estado.carpeta.slice(CASA.length) + ".";
  if (carpetaAbierta !== estado.carpeta) {
    const habia = carpetaAbierta !== "";
    abrirArchivo(nombres.includes("index.html") ? "index.html" : nombres[0]);
    if (habia) {
      elemento("estado-archivo").textContent = "Entraste en otra carpeta. El editor muestra sus archivos.";
    }
    return;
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
  if (!abierto) {
    return;
  }
  textoAbierto = elemento("cuadro-archivo").value;
  estado.archivos[abierto] = textoAbierto;
  guardarSimulador();
  mostrarTodo();
  elemento("estado-archivo").textContent = "Se guardó " + abierto + ". Mira el cambio con git status o git diff.";
}

function avisarCambios() {
  elemento("estado-archivo").textContent = hayCambiosSinGuardar() ? "Cambios sin guardar en " + abierto + "." : "";
  avisarMarcadores();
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


// ---------- GitHub simulado ----------
// El panel se vuelve a dibujar después de cada acción y de cada comando.
// Los botones y textos de GitHub van en inglés, como en github.com.

function avisarGitHub(resultado) {
  elemento("estado-github").textContent = resultado.mensaje;
  elemento("estado-github").className = resultado.ok ? "nota estado-ok" : "nota estado-problema";
}

// Cambia lo que muestra el panel y pone el foco en su título.
function irA(nueva) {
  vista = nueva;
  mostrarGitHub();
  const titulo = elemento("vista-github").querySelector("h3");
  if (titulo) {
    titulo.tabIndex = -1;
    titulo.focus();
  }
}

function despuesDeAccion(resultado, nueva) {
  avisarGitHub(resultado);
  guardarSimulador();
  if (nueva) {
    irA(nueva);
  }
  mostrarTodo();
}

function crearCampo(etiqueta, control, ayuda) {
  const campo = crear("div", "", "campo-github");
  const rotulo = crear("label", etiqueta);
  control.id = control.id || "campo-" + Math.random().toString(36).slice(2, 9);
  rotulo.htmlFor = control.id;
  campo.appendChild(rotulo);
  if (ayuda) {
    const nota = crear("p", ayuda, "nota");
    nota.id = control.id + "-ayuda";
    control.setAttribute("aria-describedby", nota.id);
    campo.appendChild(nota);
  }
  campo.appendChild(control);
  return campo;
}

function crearSelect(opciones, elegida) {
  const lista = crear("select");
  for (const opcion of opciones) {
    const una = crear("option", opcion.texto || opcion);
    una.value = opcion.valor || opcion;
    lista.appendChild(una);
  }
  if (elegida) {
    lista.value = elegida;
  }
  return lista;
}

function reposVisibles() {
  const github = prepararGitHub(estado);
  return Object.keys(github.repos).sort(function (a, b) {
    const propio = function (clave) { return github.repos[clave].dueno === github.usuario ? 0 : 1; };
    return propio(a) - propio(b) || (a < b ? -1 : 1);
  });
}

function mostrarGitHub() {
  const github = prepararGitHub(estado);
  const zona = elemento("vista-github");
  zona.innerHTML = "";

  // Arriba, siempre: los repositorios y las invitaciones.
  const barra = crear("div", "", "github-barra");
  const lista = crear("ul", "", "github-repos");
  for (const clave of reposVisibles()) {
    const fila = crear("li");
    const boton = crearBoton(clave, function () { irA({ tipo: "repo", repo: clave, pestana: "code" }); }, "enlace-boton");
    if (vista.repo === clave && vista.tipo !== "inicio") {
      boton.setAttribute("aria-current", "true");
    }
    fila.appendChild(boton);
    if (github.repos[clave].forkDe) {
      fila.appendChild(crear("span", " (fork de " + github.repos[clave].forkDe + ")", "nota"));
    }
    lista.appendChild(fila);
  }
  if (reposVisibles().length === 0) {
    lista.appendChild(crear("li", "Todavía no hay repositorios.", "zona-vacia"));
  }
  barra.appendChild(crear("p", "Repositorios", "github-etiqueta"));
  barra.appendChild(lista);
  barra.appendChild(crearBoton("New repository", function () { irA({ tipo: "nuevo" }); }, "boton-secundario"));
  zona.appendChild(barra);

  for (const clave of reposVisibles()) {
    if (github.repos[clave].invitaciones.includes(github.usuario)) {
      const invitacion = crear("div", "", "github-invitacion");
      invitacion.appendChild(crear("p", github.repos[clave].dueno + " te invitó a colaborar en " + clave + "."));
      invitacion.appendChild(crearBoton("Accept invitation", function () {
        despuesDeAccion(aceptarInvitacion(estado, clave), { tipo: "repo", repo: clave, pestana: "code" });
      }));
      zona.appendChild(invitacion);
    }
  }

  const cuerpo = crear("div", "", "github-vista");
  zona.appendChild(cuerpo);
  if (vista.tipo === "nuevo") {
    mostrarNuevoRepo(cuerpo);
  } else if (vista.tipo === "repo" && github.repos[vista.repo]) {
    mostrarRepo(cuerpo);
  } else if (vista.tipo === "fork" && github.repos[vista.repo]) {
    mostrarFork(cuerpo);
  } else if (vista.tipo === "nuevoPR" && github.repos[vista.repo]) {
    mostrarNuevoPR(cuerpo);
  } else if (vista.tipo === "pr" && buscarPR(estado, vista.repo, vista.numero)) {
    mostrarPR(cuerpo);
  } else {
    cuerpo.appendChild(crear("h3", "Inicio"));
    cuerpo.appendChild(crear("p", "Elige un repositorio, o crea uno con «New repository». " +
      "Para conectar tu carpeta con un repositorio, usa en la terminal git remote add origin y la dirección que aparece en él."));
  }
}

function mostrarNuevoRepo(cuerpo) {
  cuerpo.appendChild(crear("h3", "Create a new repository"));
  const formulario = crear("form");
  const nombre = crear("input");
  nombre.type = "text";
  nombre.value = "lista-de-lectura";
  nombre.autocomplete = "off";
  nombre.spellcheck = false;
  formulario.appendChild(crearCampo("Repository name", nombre, "Usa el mismo nombre que tu carpeta: lista-de-lectura."));

  const visibilidad = crear("fieldset", "", "github-opciones");
  visibilidad.appendChild(crear("legend", "Visibility"));
  const publico = crear("label");
  const radio = crear("input");
  radio.type = "radio";
  radio.name = "visibilidad";
  radio.checked = true;
  publico.appendChild(radio);
  publico.appendChild(document.createTextNode(" Public: cualquiera en internet puede verlo. Tú eliges quién puede cambiarlo."));
  visibilidad.appendChild(publico);
  visibilidad.appendChild(crear("p", "Private no está en el simulador: en el curso se usa Public.", "nota"));
  formulario.appendChild(visibilidad);

  const iniciar = crear("fieldset", "", "github-opciones");
  iniciar.appendChild(crear("legend", "Initialize this repository with:"));
  const casillas = {};
  for (const opcion of [["readme", "Add a README file"], ["gitignore", "Add .gitignore"], ["licencia", "Add a license"]]) {
    const etiqueta = crear("label");
    const casilla = crear("input");
    casilla.type = "checkbox";
    casillas[opcion[0]] = casilla;
    etiqueta.appendChild(casilla);
    etiqueta.appendChild(document.createTextNode(" " + opcion[1]));
    iniciar.appendChild(etiqueta);
  }
  iniciar.appendChild(crear("p", "Para el lab 20, deja las tres sin marcar: tu historia ya está en tu computador.", "nota"));
  formulario.appendChild(iniciar);
  const acciones = crear("div", "", "acciones");
  const enviar = crear("button", "Create repository");
  enviar.type = "submit";
  acciones.appendChild(enviar);
  formulario.appendChild(acciones);
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const hecho = crearRepositorio(estado, nombre.value, {
      readme: casillas.readme.checked, gitignore: casillas.gitignore.checked, licencia: casillas.licencia.checked
    });
    const clave = (prepararGitHub(estado).usuario + "/" + nombre.value.trim()).toLowerCase();
    despuesDeAccion(hecho, hecho.ok ? { tipo: "repo", repo: clave, pestana: "code" } : null);
  });
  cuerpo.appendChild(formulario);
}

function crearPestanas(opciones, actual, alElegir) {
  const lista = crear("div", "", "github-pestanas");
  for (const opcion of opciones) {
    const boton = crearBoton(opcion.texto, function () { alElegir(opcion.id); }, "boton-pestana");
    boton.setAttribute("aria-pressed", opcion.id === actual ? "true" : "false");
    lista.appendChild(boton);
  }
  return lista;
}

function mostrarRepo(cuerpo) {
  const github = prepararGitHub(estado);
  const gh = github.repos[vista.repo];
  const esDueno = gh.dueno === github.usuario;
  const ramas = Object.keys(gh.ramas).sort();
  cuerpo.appendChild(crear("h3", vista.repo));
  const datos = crear("p", "", "nota");
  datos.textContent = "Public. " + (esDueno ? "Es tuyo." : gh.colaboradores.includes(github.usuario)
    ? "Eres colaborador: puedes hacer push." : "No eres colaborador: puedes clonarlo, pero no hacer push.");
  cuerpo.appendChild(datos);

  // La dirección para git remote add o git clone.
  const direccion = crear("div", "", "github-direccion");
  direccion.appendChild(crear("span", "HTTPS "));
  direccion.appendChild(crear("code", urlDe(vista.repo)));
  direccion.appendChild(crearBoton("Copiar dirección", function () {
    copiarTexto(urlDe(vista.repo));
  }, "boton-secundario"));
  cuerpo.appendChild(direccion);

  if (!esDueno) {
    cuerpo.appendChild(crearBoton("Fork", function () { irA({ tipo: "fork", repo: vista.repo }); }, "boton-secundario"));
  }

  // Banner "Compare & pull request" para las ramas sin pull request abierto.
  for (const rama of ramas) {
    const conPR = github.prs.some(function (pr) {
      return pr.estado === "abierto" && pr.cabeza.repo === vista.repo && pr.cabeza.rama === rama;
    });
    if (rama !== gh.principal && !conPR && ramaConCambios(gh, rama)) {
      const banner = crear("div", "", "github-banner");
      banner.appendChild(crear("p", rama + " had recent pushes."));
      banner.appendChild(crearBoton("Compare & pull request", function () {
        irA({ tipo: "nuevoPR", repo: gh.forkDe || vista.repo, desde: vista.repo, rama: rama });
      }));
      cuerpo.appendChild(banner);
    }
  }

  const pestanas = [{ id: "code", texto: "Code" }, { id: "commits", texto: "Commits" }, { id: "branches", texto: "Branches" },
    { id: "pulls", texto: "Pull requests (" + prsDe(estado, vista.repo).filter(function (pr) { return pr.estado === "abierto"; }).length + ")" }];
  if (esDueno) {
    pestanas.push({ id: "settings", texto: "Settings" });
  }
  cuerpo.appendChild(crearPestanas(pestanas, vista.pestana, function (id) {
    irA({ tipo: "repo", repo: vista.repo, pestana: id, rama: vista.rama });
  }));

  if (ramas.length === 0 && (vista.pestana === "code" || vista.pestana === "commits" || vista.pestana === "branches")) {
    cuerpo.appendChild(crear("h4", "Quick setup"));
    cuerpo.appendChild(crear("p", "El repositorio está vacío. Para subir la historia de tu carpeta, en la terminal:"));
    const pasos = crear("pre", "", "ejemplo-terminal");
    pasos.appendChild(crear("code", "git remote add origin " + urlDe(vista.repo) + "\ngit push -u origin main"));
    cuerpo.appendChild(pasos);
    return;
  }
  const rama = ramas.includes(vista.rama) ? vista.rama : gh.principal in gh.ramas ? gh.principal : ramas[0];

  if (vista.pestana === "code" || vista.pestana === "commits") {
    const elegir = crearSelect(ramas, rama);
    elegir.addEventListener("change", function () {
      irA({ tipo: "repo", repo: vista.repo, pestana: vista.pestana, rama: elegir.value });
    });
    cuerpo.appendChild(crearCampo("Branch", elegir));
  }
  const commit = gh.commits[gh.ramas[rama]];
  if (vista.pestana === "code") {
    const archivos = crear("ul", "", "github-archivos");
    for (const nombre of nombresEnOrden(commit.archivos)) {
      const fila = crear("li");
      fila.appendChild(crearBoton(nombre, function () {
        vista.archivo = nombre;
        vista.rama = rama;
        mostrarGitHub();
        elemento("contenido-github").focus();
      }, "enlace-boton"));
      archivos.appendChild(fila);
    }
    cuerpo.appendChild(crear("p", "Último commit en " + rama + ": «" + titulo(commit) + "» (" + corto(commit.id) + ")."));
    cuerpo.appendChild(archivos);
    if (vista.archivo && vista.archivo in commit.archivos) {
      cuerpo.appendChild(crear("h4", vista.archivo));
      const contenido = crear("pre", "", "github-codigo");
      contenido.id = "contenido-github";
      contenido.tabIndex = 0;
      contenido.appendChild(crear("code", commit.archivos[vista.archivo]));
      cuerpo.appendChild(contenido);
    }
  } else if (vista.pestana === "commits") {
    const lista = crear("ol", "", "github-commits");
    const historia = Object.keys(antecesoresEn(gh.commits, commit.id)).map(function (id) { return gh.commits[id]; })
      .sort(function (a, b) { return b.orden - a.orden; });
    for (const uno of historia) {
      const fila = crear("li");
      fila.appendChild(crear("span", titulo(uno), "mensaje-commit"));
      fila.appendChild(crear("span", (uno.autor || PERSONA).nombre + " · " + corto(uno.id), "detalle-commit"));
      lista.appendChild(fila);
    }
    cuerpo.appendChild(lista);
  } else if (vista.pestana === "branches") {
    const lista = crear("ul", "", "github-ramas");
    for (const una of ramas) {
      const fila = crear("li");
      fila.appendChild(crear("code", una));
      fila.appendChild(crear("span", una === gh.principal ? " (default)" : " · último commit: «" + titulo(gh.commits[gh.ramas[una]]) + "»"));
      if (una !== gh.principal) {
        fila.appendChild(crearBoton("New pull request", function () {
          irA({ tipo: "nuevoPR", repo: gh.forkDe || vista.repo, desde: vista.repo, rama: una });
        }, "boton-secundario"));
      }
      lista.appendChild(fila);
    }
    cuerpo.appendChild(lista);
  } else if (vista.pestana === "pulls") {
    cuerpo.appendChild(crearBoton("New pull request", function () {
      irA({ tipo: "nuevoPR", repo: vista.repo, desde: vista.repo });
    }, "boton-secundario"));
    const lista = crear("ul", "", "github-prs");
    const prs = prsDe(estado, vista.repo).slice().reverse();
    for (const pr of prs) {
      const fila = crear("li");
      fila.appendChild(crearBoton("#" + pr.numero + " " + pr.titulo, function () {
        irA({ tipo: "pr", repo: pr.base.repo, numero: pr.numero, pestana: "conversacion" });
      }, "enlace-boton"));
      fila.appendChild(crear("span", " · " + (pr.estado === "abierto" ? "Open" : "Merged") + " · abierto por " + pr.autor, "nota"));
      lista.appendChild(fila);
    }
    if (prs.length === 0) {
      lista.appendChild(crear("li", "No hay pull requests.", "zona-vacia"));
    }
    cuerpo.appendChild(lista);
  } else if (vista.pestana === "settings" && esDueno) {
    cuerpo.appendChild(crear("h4", "Collaborators"));
    const lista = crear("ul");
    for (const persona of gh.colaboradores) {
      lista.appendChild(crear("li", persona));
    }
    if (gh.colaboradores.length === 0) {
      lista.appendChild(crear("li", "Todavía no hay colaboradores.", "zona-vacia"));
    }
    cuerpo.appendChild(lista);
    const formulario = crear("form");
    const usuario = crear("input");
    usuario.type = "text";
    usuario.autocomplete = "off";
    usuario.spellcheck = false;
    formulario.appendChild(crearCampo("Add people: usuario de GitHub", usuario, "En el simulador, tu pareja es " + COMPANERO.usuario + "."));
    const acciones = crear("div", "", "acciones");
    const enviar = crear("button", "Add people");
    enviar.type = "submit";
    acciones.appendChild(enviar);
    formulario.appendChild(acciones);
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      despuesDeAccion(invitarColaborador(estado, vista.repo, usuario.value), { tipo: "repo", repo: vista.repo, pestana: "settings" });
    });
    cuerpo.appendChild(formulario);
    cuerpo.appendChild(crear("h4", "Danger Zone"));
    cuerpo.appendChild(crear("p", "Borra el repositorio de GitHub. Tu carpeta y su historia siguen en tu computador.", "nota"));
    cuerpo.appendChild(crearBoton("Delete this repository", function () {
      if (confirm("¿Borrar " + vista.repo + " del GitHub simulado?")) {
        despuesDeAccion(borrarRepositorio(estado, vista.repo), { tipo: "inicio" });
      }
    }, "boton-secundario"));
  }
}

// Una rama tiene algo que proponer si tiene commits que la principal no tiene.
function ramaConCambios(gh, rama) {
  const github = prepararGitHub(estado);
  const destino = gh.forkDe ? github.repos[gh.forkDe] : gh;
  if (!destino || !destino.ramas[destino.principal]) {
    return false;
  }
  const commits = Object.assign({}, destino.commits, gh.commits);
  return commitsNuevos(commits, destino.ramas[destino.principal], gh.ramas[rama]).length > 0;
}

function mostrarFork(cuerpo) {
  cuerpo.appendChild(crear("h3", "Create a new fork"));
  cuerpo.appendChild(crear("p", "Un fork es una copia del repositorio en tu cuenta. Sirve para proponer cambios sin ser colaborador."));
  const formulario = crear("form");
  const nombre = crear("input");
  nombre.type = "text";
  nombre.value = "lista-de-lectura-de-mi-pareja";
  nombre.spellcheck = false;
  formulario.appendChild(crearCampo("Repository name", nombre, "Ya tienes un lista-de-lectura: la copia necesita otro nombre."));
  const acciones = crear("div", "", "acciones");
  const enviar = crear("button", "Create fork");
  enviar.type = "submit";
  acciones.appendChild(enviar);
  acciones.appendChild(crearBoton("Cancel", function () { irA({ tipo: "repo", repo: vista.repo, pestana: "code" }); }, "boton-secundario"));
  formulario.appendChild(acciones);
  const original = vista.repo;
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const hecho = hacerFork(estado, original, nombre.value);
    const clave = (prepararGitHub(estado).usuario + "/" + nombre.value.trim()).toLowerCase();
    despuesDeAccion(hecho, hecho.ok ? { tipo: "repo", repo: clave, pestana: "code" } : null);
  });
  cuerpo.appendChild(formulario);
}

function mostrarNuevoPR(cuerpo) {
  const github = prepararGitHub(estado);
  const base = github.repos[vista.repo];
  const desde = github.repos[vista.desde] ? vista.desde : vista.repo;
  const cabeza = github.repos[desde];
  cuerpo.appendChild(crear("h3", "Open a pull request"));
  if (desde !== vista.repo) {
    cuerpo.appendChild(crear("p", "Desde tu fork " + desde + " hacia " + vista.repo + " (compare across forks)."));
  }
  const formulario = crear("form");
  const baseRama = crearSelect(Object.keys(base.ramas).sort(), base.principal);
  formulario.appendChild(crearCampo("base: la rama donde se integra, en " + vista.repo, baseRama));
  const opciones = Object.keys(cabeza.ramas).sort().filter(function (rama) { return desde !== vista.repo || rama !== base.principal; });
  const compara = crearSelect(opciones, vista.rama);
  formulario.appendChild(crearCampo("compare: la rama con tus cambios, en " + desde, compara));
  const titulo = crear("input");
  titulo.type = "text";
  formulario.appendChild(crearCampo("Add a title", titulo, "Una frase corta: qué cambia."));
  const descripcion = crear("textarea");
  descripcion.rows = 5;
  descripcion.value = "Qué cambió: \nPor qué: \nCómo lo probé: ";
  formulario.appendChild(crearCampo("Add a description", descripcion, "Qué cambió, por qué y cómo lo probaste."));
  const acciones = crear("div", "", "acciones");
  const enviar = crear("button", "Create pull request");
  enviar.type = "submit";
  acciones.appendChild(enviar);
  formulario.appendChild(acciones);
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const hecho = abrirPR(estado, { baseRepo: vista.repo, baseRama: baseRama.value, cabezaRepo: desde, rama: compara.value,
      titulo: titulo.value, descripcion: descripcion.value });
    despuesDeAccion(hecho, hecho.ok ? { tipo: "pr", repo: vista.repo, numero: hecho.pr.numero, pestana: "conversacion" } : null);
  });
  cuerpo.appendChild(formulario);
}

function textoEvento(evento, pr) {
  if (evento.tipo === "commit") {
    return evento.autor + " agregó un commit: «" + evento.texto + "»";
  }
  if (evento.tipo === "aprobacion") {
    return evento.autor + " aprobó estos cambios (approved).";
  }
  if (evento.tipo === "cambios") {
    return evento.autor + " pidió cambios (requested changes): " + evento.texto;
  }
  if (evento.tipo === "merge") {
    return evento.autor + " hizo merge en " + pr.base.rama + ".";
  }
  return evento.texto;
}

function mostrarPR(cuerpo) {
  const github = prepararGitHub(estado);
  const pr = buscarPR(estado, vista.repo, vista.numero);
  const datos = datosPR(estado, pr);
  cuerpo.appendChild(crear("h3", pr.titulo + " #" + pr.numero));
  cuerpo.appendChild(crear("p", (pr.estado === "abierto" ? "Open" : "Merged") + " · " + pr.autor + " quiere integrar " +
    pr.cabeza.repo + ":" + pr.cabeza.rama + " en " + pr.base.repo + ":" + pr.base.rama + ".", "github-estado-pr"));
  cuerpo.appendChild(crearPestanas([{ id: "conversacion", texto: "Conversation" },
    { id: "archivos", texto: "Files changed (" + datos.archivos.length + ")" }], vista.pestana, function (id) {
    irA({ tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: id });
  }));

  if (vista.pestana === "archivos") {
    mostrarCambiosPR(cuerpo, pr, datos);
    return;
  }

  const conversacion = crear("ol", "", "github-conversacion");
  const descripcion = crear("li");
  descripcion.appendChild(crear("p", pr.autor + " escribió:", "github-autor"));
  descripcion.appendChild(crear("p", pr.descripcion || "(sin descripción)", "github-texto"));
  conversacion.appendChild(descripcion);
  pr.eventos.forEach(function (evento, posicion) {
    const fila = crear("li", "", evento.tipo === "comentario" ? "" : "github-evento");
    if (evento.tipo === "comentario") {
      let autor = evento.autor + " comentó";
      if (evento.archivo) {
        autor = autor + " en " + evento.archivo + ", línea " + evento.linea;
      }
      if (typeof evento.respuestaA === "number") {
        autor = autor + " (respuesta al comentario de " + pr.eventos[evento.respuestaA].autor + ")";
      }
      fila.appendChild(crear("p", autor + ":", "github-autor"));
      if (evento.codigo !== undefined) {
        fila.appendChild(crear("pre", "", "github-linea")).appendChild(crear("code", evento.codigo));
      }
      fila.appendChild(crear("p", evento.texto, "github-texto"));
      if (pr.estado === "abierto" && evento.autor !== github.usuario && typeof evento.respuestaA !== "number") {
        fila.appendChild(formularioRespuesta(pr, posicion));
      }
    } else {
      fila.textContent = textoEvento(evento, pr);
    }
    conversacion.appendChild(fila);
  });
  cuerpo.appendChild(conversacion);

  if (pr.estado !== "abierto") {
    cuerpo.appendChild(crear("p", "Pull request successfully merged and closed. Para tenerlo en tu computador: git switch " +
      pr.base.rama + " y git pull.", "github-banner"));
    return;
  }

  // Revisar: comentar, aprobar o pedir cambios.
  const revision = crear("form", "", "github-revision");
  revision.appendChild(crear("h4", "Review changes"));
  const texto = crear("textarea");
  texto.rows = 3;
  revision.appendChild(crearCampo("Comentario", texto, "Para comentar una línea concreta, usa «Files changed»."));
  const tipos = crear("fieldset", "", "github-opciones");
  tipos.appendChild(crear("legend", "Tipo de revisión"));
  const opciones = [["comentario", "Comment"], ["aprobacion", "Approve"], ["cambios", "Request changes"]];
  for (const opcion of opciones) {
    const etiqueta = crear("label");
    const radio = crear("input");
    radio.type = "radio";
    radio.name = "tipo-revision";
    radio.value = opcion[0];
    radio.checked = opcion[0] === "comentario";
    etiqueta.appendChild(radio);
    etiqueta.appendChild(document.createTextNode(" " + opcion[1]));
    tipos.appendChild(etiqueta);
  }
  revision.appendChild(tipos);
  const acciones = crear("div", "", "acciones");
  const enviar = crear("button", "Submit review");
  enviar.type = "submit";
  acciones.appendChild(enviar);
  revision.appendChild(acciones);
  revision.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const tipo = revision.querySelector("input[name=tipo-revision]:checked").value;
    let hecho;
    if (tipo === "aprobacion") {
      hecho = aprobarPR(estado, pr);
      if (hecho.ok && texto.value.trim()) {
        comentarPR(estado, pr, { texto: texto.value });
      }
    } else if (tipo === "cambios") {
      hecho = pedirCambiosPR(estado, pr, texto.value);
    } else {
      hecho = comentarPR(estado, pr, { texto: texto.value });
    }
    despuesDeAccion(hecho, hecho.ok ? { tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "conversacion" } : null);
  });
  cuerpo.appendChild(revision);

  // Merge.
  const integrar = crear("div", "", datos.conflictos.length ? "github-merge github-merge-conflicto" : "github-merge");
  if (datos.conflictos.length) {
    integrar.appendChild(crear("p", "This branch has conflicts that must be resolved", "github-autor"));
    integrar.appendChild(crear("p", "Hay conflictos en " + datos.conflictos.join(", ") + ". Quien abrió el pull request los resuelve en su " +
      "computador: en su rama, git pull origin " + pr.base.rama + ", elige el texto, borra los marcadores, git add, git commit y git push."));
  } else {
    integrar.appendChild(crear("p", "This branch has no conflicts with the base branch", "github-autor"));
    const aprobado = pr.eventos.some(function (evento) { return evento.tipo === "aprobacion"; });
    integrar.appendChild(crear("p", aprobado ? "Ya tiene una aprobación." : "Todavía nadie lo aprobó. En el curso, se aprueba antes de hacer merge.", "nota"));
    if (vista.confirmar) {
      integrar.appendChild(crearBoton("Confirm merge", function () {
        despuesDeAccion(integrarPR(estado, pr), { tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "conversacion" });
      }));
      integrar.appendChild(crearBoton("Cancel", function () {
        irA({ tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "conversacion" });
      }, "boton-secundario"));
    } else {
      integrar.appendChild(crearBoton("Merge pull request", function () {
        const puede = puedeEscribir(github.repos[pr.base.repo], github.usuario);
        if (!puede) {
          avisarGitHub({ ok: false, mensaje: "Solo la dueña o el dueño y los colaboradores de " + pr.base.repo + " pueden hacer merge." });
          return;
        }
        irA({ tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "conversacion", confirmar: true });
      }));
    }
  }
  cuerpo.appendChild(integrar);
}

function formularioRespuesta(pr, posicion) {
  const detalles = crear("details", "", "github-responder");
  detalles.appendChild(crear("summary", "Reply"));
  const formulario = crear("form");
  const texto = crear("textarea");
  texto.rows = 2;
  formulario.appendChild(crearCampo("Tu respuesta", texto));
  const acciones = crear("div", "", "acciones");
  const enviar = crear("button", "Comment");
  enviar.type = "submit";
  acciones.appendChild(enviar);
  formulario.appendChild(acciones);
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    despuesDeAccion(comentarPR(estado, pr, { texto: texto.value, respuestaA: posicion }),
      { tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "conversacion" });
  });
  detalles.appendChild(formulario);
  return detalles;
}

// Los cambios del pull request, línea por línea. Cada línea nueva o sin
// cambios tiene un botón para comentarla.
function mostrarCambiosPR(cuerpo, pr, datos) {
  if (datos.archivos.length === 0) {
    cuerpo.appendChild(crear("p", "No hay cambios."));
    return;
  }
  cuerpo.appendChild(crear("p", "Para comentar una línea, pulsa el botón + de esa línea.", "nota"));
  for (const archivo of datos.archivos) {
    cuerpo.appendChild(crear("h4", archivo.nombre));
    const tabla = crear("div", "", "github-diff");
    tabla.setAttribute("role", "list");
    for (const fila of archivo.filas) {
      const linea = crear("div", "", "github-diff-fila diff-" + ({ "+": "agregada", "-": "quitada", " ": "igual" }[fila.signo]));
      linea.setAttribute("role", "listitem");
      const numero = fila.nuevo !== null ? fila.nuevo : fila.viejo;
      linea.appendChild(crear("span", String(numero), "diff-numero"));
      linea.appendChild(crear("span", fila.signo === " " ? "" : fila.signo, "diff-signo"));
      linea.appendChild(crear("code", fila.texto || " ", "diff-codigo"));
      if (fila.nuevo !== null && pr.estado === "abierto") {
        const boton = crearBoton("+", function () {
          vista.lineaComentario = archivo.nombre + ":" + fila.nuevo;
          mostrarGitHub();
          const cuadro = elemento("cuadro-comentario-linea");
          if (cuadro) {
            cuadro.focus();
          }
        }, "diff-comentar");
        boton.setAttribute("aria-label", "Comentar la línea " + fila.nuevo + " de " + archivo.nombre);
        boton.title = "Comentar esta línea";
        linea.insertBefore(boton, linea.firstChild);
      }
      tabla.appendChild(linea);
      for (const evento of pr.eventos) {
        if (evento.archivo === archivo.nombre && evento.linea === fila.nuevo && fila.nuevo !== null) {
          tabla.appendChild(crear("p", evento.autor + ": " + evento.texto, "diff-nota"));
        }
      }
      if (vista.lineaComentario === archivo.nombre + ":" + fila.nuevo) {
        const formulario = crear("form", "", "diff-formulario");
        const texto = crear("textarea");
        texto.rows = 2;
        texto.id = "cuadro-comentario-linea";
        formulario.appendChild(crearCampo("Comentario en la línea " + fila.nuevo + " de " + archivo.nombre, texto,
          "Pide un ajuste concreto. Ejemplo: «¿Puedes escribir el título con mayúscula inicial?»"));
        const acciones = crear("div", "", "acciones");
        const enviar = crear("button", "Comment");
        enviar.type = "submit";
        acciones.appendChild(enviar);
        acciones.appendChild(crearBoton("Cancel", function () {
          vista.lineaComentario = "";
          mostrarGitHub();
        }, "boton-secundario"));
        formulario.appendChild(acciones);
        formulario.addEventListener("submit", function (evento) {
          evento.preventDefault();
          vista.lineaComentario = "";
          despuesDeAccion(comentarPR(estado, pr, { texto: texto.value, archivo: archivo.nombre, linea: fila.nuevo, codigo: fila.texto }),
            { tipo: "pr", repo: vista.repo, numero: vista.numero, pestana: "archivos" });
        });
        tabla.appendChild(formulario);
      }
    }
    cuerpo.appendChild(tabla);
  }
}

function copiarTexto(texto) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(texto).then(function () {
      avisarGitHub({ ok: true, mensaje: "Se copió la dirección. Pégala en la terminal." });
    }, function () {
      avisarGitHub({ ok: false, mensaje: "No se pudo copiar. Selecciona la dirección y cópiala con Ctrl + C." });
    });
  } else {
    avisarGitHub({ ok: false, mensaje: "No se pudo copiar. Selecciona la dirección y cópiala con Ctrl + C." });
  }
}


// ---------- Compañero simulado ----------

const ACCIONES_COMPANERO = {
  invita: companeroInvita,
  abrePR: companeroAbrePR,
  responde: companeroResponde,
  revisa: companeroRevisa,
  titulo: companeroCambiaTitulo
};

function usarCompanero(evento) {
  const accion = ACCIONES_COMPANERO[evento.currentTarget.dataset.accion];
  const hecho = accion(estado);
  elemento("estado-companero").textContent = hecho.mensaje;
  elemento("estado-companero").className = hecho.ok ? "nota estado-ok" : "nota estado-problema";
  guardarSimulador();
  mostrarTodo();
}


// ---------- Puntos de partida ----------

function mensajeInicial(texto) {
  respuestas = [{ ruta: "", comando: null, lineas: [{ texto: "Simulador: " + texto, tipo: "simulador" }] }];
}

// Lab 18: los archivos, sin repositorio. La terminal empieza en la carpeta personal.
function prepararLab18() {
  estado = crearEstado(archivosLab18);
  mensajeInicial("empiezas en tu carpeta personal. Los archivos están en Downloads/lista-de-lectura.");
}

// Lab 19: lo mismo que queda al terminar el lab 18, con sus dos commits.
function prepararLab19() {
  estado = crearEstado(archivosLab18);
  avanzarHistoria(estado, "lab19");
  mensajeInicial("ya estás en lista-de-lectura, con los dos commits del lab 18. Escribe git log --oneline para verlos.");
}

// Lab 20: lo que queda al terminar el lab 19, sin conexión con GitHub.
function prepararLab20() {
  estado = crearEstado(archivosLab18);
  avanzarHistoria(estado, "lab20");
  mensajeInicial("ya estás en lista-de-lectura, con la historia del lab 19. Escribe git log --oneline para verla. " +
    "Tu cuenta de GitHub simulada es tu-usuario: crea el repositorio en el panel «GitHub simulado».");
}

// Labs 21 y 22: el lab 20 hecho. El repositorio ya está en GitHub.
function prepararLab21() {
  estado = crearEstado(archivosLab18);
  avanzarHistoria(estado, "lab20");
  crearRepositorio(estado, "lista-de-lectura", {});
  ejecutarComando(estado, "git remote add origin " + urlDe(USUARIO_GITHUB + "/lista-de-lectura"));
  ejecutarComando(estado, "git push -u origin main");
  ejecutarComando(estado, "git push origin mejora-boton");
  estado.archivos["estilos.css"] = estado.archivos["estilos.css"].replace("/* Componentes */", "h1 {\n  color: #0b4f8a;\n}\n\n/* Componentes */");
  ejecutarComando(estado, "git add estilos.css");
  ejecutarComando(estado, "git commit -m \"Da color al título\"");
  ejecutarComando(estado, "git push");
  mensajeInicial("ya estás en lista-de-lectura, conectada con tu repositorio de GitHub (el lab 20 hecho). " +
    "Usa los botones del «Compañero simulado» para hacer los labs 21 y 22.");
}

function reiniciar(preparar, nombre) {
  if (!confirm("Se borrará lo que hiciste en el simulador. ¿Empezar de nuevo desde el " + nombre + "?")) {
    return;
  }
  preparar();
  abierto = "";
  carpetaAbierta = "";
  vista = { tipo: "inicio" };
  guardarSimulador();
  mostrarTerminal();
  mostrarTodo();
  elemento("estado-archivo").textContent = "";
  elemento("estado-github").textContent = "";
  elemento("estado-companero").textContent = "";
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
  mostrarGitHub();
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
  } catch (error) {
    console.error(error);
    elemento("aviso-error").textContent = "No se pudo cargar el simulador. Recarga la página. " +
      "Si abriste el archivo con doble clic, usa un servidor local como explica el README.md.";
    elemento("aviso-error").hidden = false;
    return;
  }

  const guardado = leerSimulador();
  if (guardado) {
    estado = completarEstado(guardado.estado, archivosLab18);
    respuestas = guardado.respuestas;
  } else if (lab.startsWith("19")) {
    prepararLab19();
  } else if (lab.startsWith("20")) {
    prepararLab20();
  } else if (lab.startsWith("21") || lab.startsWith("22")) {
    prepararLab21();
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
  elemento("boton-reinicio-20").addEventListener("click", function () { reiniciar(prepararLab20, "lab 20"); });
  elemento("boton-reinicio-21").addEventListener("click", function () { reiniciar(prepararLab21, "lab 21"); });
  for (const boton of document.querySelectorAll("[data-accion]")) {
    boton.addEventListener("click", usarCompanero);
  }

  mostrarComandos();
  mostrarTerminal();
  mostrarTodo();
  elemento("simulador").hidden = false;
  bajarTerminal();
}

cargarSimulador();
