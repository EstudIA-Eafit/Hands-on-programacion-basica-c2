// ============================================================
// PÁGINA DE LABORATORIO
// Esta página es la misma para todos los laboratorios.
// 1. Lee en la dirección qué laboratorio abrir (?lab=carpeta).
// 2. Carga labs/<carpeta>/lab.json.
// 3. Si el laboratorio tiene varios proyectos, pide elegir uno.
// 4. Carga los archivos de inicio y muestra las tareas,
//    el editor y la vista previa.
// Todo lo que la persona hace se guarda solo en su navegador.
// ============================================================


// ---------- Datos que comparten todas las funciones ----------

let laboratorio = null;   // el contenido de lab.json
let carpeta = "";         // por ejemplo "labs/01-html-basico/"
let carpetaInicio = "";   // carpeta de los archivos de inicio
let proyecto = null;      // el proyecto elegido, si el lab tiene varios
let sistema = "";         // "windows", "macos" o "linux", en el lab 17
let codigoInicial = {};   // nombre de archivo -> código de inicio
let editores = {};        // nombre de archivo -> su cuadro de texto
let espera = null;        // temporizador para no actualizar en cada tecla


// ---------- Guardar en el navegador ----------
// localStorage guarda texto en este navegador. Puede fallar
// (por ejemplo, en una ventana privada), así que siempre
// lo usamos dentro de try/catch para que la página siga funcionando.

// La clave de una parte guardada de un laboratorio, por ejemplo
// "laboratorios:10-validacion:casos".
function claveDe(idLab, parte) {
  return "laboratorios:" + idLab + ":" + parte;
}

function claveGuardado(parte) {
  return claveDe(laboratorio.id, parte);
}

// Lee o guarda una parte de otro laboratorio. Lo usan el lab 16, que
// muestra la tabla de casos del lab 10, y el registro de IA compartido.
function leerGuardadoDe(idLab, parte) {
  try {
    return localStorage.getItem(claveDe(idLab, parte));
  } catch (error) {
    return null;
  }
}

function guardarEn(idLab, parte, valor) {
  try {
    localStorage.setItem(claveDe(idLab, parte), valor);
    return true;
  } catch (error) {
    return false;
  }
}

function leerGuardado(parte) {
  return leerGuardadoDe(laboratorio.id, parte);
}

function guardar(parte, valor) {
  return guardarEn(laboratorio.id, parte, valor);
}

// Lee un texto guardado en formato JSON. Si no hay nada o está dañado,
// devuelve null.
function leerJSONDe(idLab, parte) {
  const texto = leerGuardadoDe(idLab, parte);
  if (!texto) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return null;
  }
}

function borrarGuardado(parte) {
  try {
    localStorage.removeItem(claveGuardado(parte));
  } catch (error) {
    // Si no se puede borrar, no pasa nada grave.
  }
}

// El código de cada archivo se guarda aparte para cada proyecto.
// Así, si la persona cambia de proyecto y vuelve, no pierde su trabajo.
// En los laboratorios sin proyectos la clave es la de siempre.
function parteArchivo(nombre) {
  if (proyecto) {
    return proyecto.id + ":archivo:" + nombre;
  }
  return "archivo:" + nombre;
}

// La elección de proyecto se guarda por "grupo", no por laboratorio.
// Los laboratorios del mismo grupo comparten la elección.
function claveProyecto() {
  const grupo = laboratorio.proyectos.grupo || laboratorio.id;
  return "laboratorios:proyecto:" + grupo;
}

function leerProyectoGuardado() {
  try {
    return localStorage.getItem(claveProyecto());
  } catch (error) {
    return null;
  }
}

function guardarProyecto(id) {
  try {
    localStorage.setItem(claveProyecto(), id);
  } catch (error) {
    // Si no se puede guardar, la persona tendrá que elegir otra vez.
  }
}


// ---------- Datos del laboratorio ----------

function mostrarDatos() {
  document.title = laboratorio.titulo + " · Laboratorios";
  document.getElementById("titulo-lab").textContent = laboratorio.titulo;
  document.getElementById("objetivo-lab").textContent = laboratorio.objetivo;
  document.getElementById("duracion-lab").textContent = laboratorio.duracion;
  document.getElementById("nivel-lab").textContent = laboratorio.nivel;

  // Un aviso corto al inicio, solo si lab.json lo trae. Puede ser un
  // texto o una lista de párrafos, y puede llevar etiquetas como <strong>.
  if (laboratorio.recuadro) {
    const recuadro = document.getElementById("recuadro-lab");
    const parrafos = Array.isArray(laboratorio.recuadro) ? laboratorio.recuadro : [laboratorio.recuadro];
    for (const texto of parrafos) {
      const parrafo = document.createElement("p");
      parrafo.innerHTML = texto;
      recuadro.appendChild(parrafo);
    }
    recuadro.hidden = false;
  }
  mostrarTurnos();
}


// ---------- Turnos (labs 21 a 25) ----------
// En los labs en pareja, cada tarea dice quién la hace con "papel":
// "dueno", "colaborador" o "ambos". La tabla muestra el orden de los
// turnos en dos columnas, con un resumen corto de cada tarea.
// Con "turnos" en lab.json cambia el texto de arriba: lo usan los labs 23
// a 25, donde cada persona avanza en su propio repositorio y nadie espera.

const PAPELES = { dueno: "Dueño", colaborador: "Colaborador", ambos: "Los dos" };

function tieneTurnos() {
  return laboratorio.tareas.some(function (tarea) { return tarea.papel; });
}

// "resumen" puede ser un texto, o uno para cada papel: { "dueno": ..., "colaborador": ... }.
function celdaTurno(tarea, papel, numero) {
  const celda = document.createElement("td");
  if (tarea.papel === papel || tarea.papel === "ambos") {
    const enlace = document.createElement("a");
    enlace.href = "#tarea-" + tarea.id;
    const resumen = tarea.resumen && typeof tarea.resumen === "object" ? tarea.resumen[papel] : tarea.resumen;
    enlace.innerHTML = resumen || ("Tarea " + numero);
    celda.appendChild(enlace);
  } else {
    celda.textContent = laboratorio.turnos ? "—" : "Espera";
    celda.className = "turno-espera";
  }
  return celda;
}

function mostrarTurnos() {
  if (!tieneTurnos()) {
    return;
  }
  if (laboratorio.turnos) {
    document.getElementById("texto-turnos").innerHTML = laboratorio.turnos;
    document.getElementById("cabecera-turno").textContent = "Tarea";
  }
  const cuerpo = document.getElementById("cuerpo-turnos");
  let numero = 1;
  for (const tarea of laboratorio.tareas) {
    if (tarea.reto || !tarea.papel) {
      continue;
    }
    const fila = document.createElement("tr");
    const turno = document.createElement("th");
    turno.scope = "row";
    turno.textContent = numero;
    fila.appendChild(turno);
    fila.appendChild(celdaTurno(tarea, "dueno", numero));
    fila.appendChild(celdaTurno(tarea, "colaborador", numero));
    cuerpo.appendChild(fila);
    numero = numero + 1;
  }
  document.getElementById("seccion-turnos").hidden = false;
}


// ---------- Tareas ----------

function leerTareasHechas() {
  const texto = leerGuardado("tareas");
  if (!texto) {
    return {};
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return {};
  }
}

function actualizarAvance() {
  const casillas = document.querySelectorAll("#lista-tareas input[type=checkbox]");
  let hechas = 0;
  for (const casilla of casillas) {
    if (casilla.checked) {
      hechas = hechas + 1;
    }
  }
  document.getElementById("avance").textContent =
    "Llevas " + hechas + " de " + casillas.length + " tareas.";
}

// Abre o cierra el panel de tareas. Cerrado, el editor y el resultado
// ocupan su espacio y queda una franja con el avance y el botón.
// No se guarda: cada vez que se abre un laboratorio, las tareas se ven.
function mostrarPanelTareas(abrir) {
  const boton = document.getElementById("boton-tareas");
  document.getElementById("contenido-tareas").hidden = !abrir;
  document.getElementById("panel-tareas").classList.toggle("tareas-cerrada", !abrir);
  document.querySelector(".lab-cuerpo").classList.toggle("sin-tareas", !abrir);
  boton.setAttribute("aria-expanded", abrir ? "true" : "false");
  // El botón solo muestra una flecha. Su nombre lo leen los lectores
  // de pantalla (aria-label) y aparece al pasar el mouse (title).
  // La dirección de la flecha la cambia sitio.css según aria-expanded.
  const nombre = abrir ? "Ocultar tareas" : "Mostrar tareas";
  boton.setAttribute("aria-label", nombre);
  boton.title = nombre;
}

function alternarTareas() {
  const abierto = document.getElementById("boton-tareas").getAttribute("aria-expanded") === "true";
  mostrarPanelTareas(!abierto);
}

function guardarTareas() {
  const hechas = {};
  const casillas = document.querySelectorAll("#lista-tareas input[type=checkbox]");
  for (const casilla of casillas) {
    hechas[casilla.dataset.tarea] = casilla.checked;
  }
  guardar("tareas", JSON.stringify(hechas));
  actualizarAvance();
}

// Crea una tarea: casilla, instrucción y, si hay, una pista que se despliega.
// La instrucción y la pista se escriben en lab.json y pueden llevar
// etiquetas sencillas como <code>. Por eso aquí usamos innerHTML.
function crearTarea(tarea, numero, hechas) {
  const elemento = document.createElement("li");
  elemento.className = tarea.reto ? "tarea tarea-reto" : "tarea";

  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.id = "tarea-" + tarea.id;
  casilla.dataset.tarea = tarea.id;
  casilla.checked = hechas[tarea.id] === true;
  casilla.addEventListener("change", guardarTareas);

  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = casilla.id;
  const nombre = tarea.reto ? "Reto." : "Tarea " + numero + ".";
  // Labs 21 y 22: quién hace la tarea.
  const papel = tarea.papel ? "<span class=\"papel papel-" + tarea.papel + "\">" + PAPELES[tarea.papel] + "</span> " : "";
  etiqueta.innerHTML = "<strong>" + nombre + "</strong> " + papel + tarea.texto;

  elemento.appendChild(casilla);
  elemento.appendChild(etiqueta);

  if (tarea.pista) {
    const pista = document.createElement("details");
    const resumen = document.createElement("summary");
    resumen.textContent = "Ver pista";
    const texto = document.createElement("p");
    texto.innerHTML = tarea.pista;
    pista.appendChild(resumen);
    pista.appendChild(texto);
    // Labs 17 a 22: los comandos y lo que responde la terminal, línea por línea.
    // Se escriben con textContent: un <archivo> se ve tal cual.
    if (tarea.terminal) {
      const bloque = document.createElement("pre");
      bloque.className = "ejemplo-terminal";
      bloque.tabIndex = 0;
      const codigo = document.createElement("code");
      codigo.textContent = tarea.terminal.join("\n");
      bloque.appendChild(codigo);
      pista.appendChild(bloque);
    }
    if (tarea.tabla) {
      pista.appendChild(crearTablaPista(tarea.tabla));
    }
    elemento.appendChild(pista);
  }

  // Labs 17 a 22: si la tarea se puede hacer igual en el simulador de Git.
  if (tarea.simulador) {
    const nota = document.createElement("p");
    nota.className = "nota nota-simulador";
    nota.innerHTML = "<strong>En el simulador: " + NIVELES_SIMULADOR[tarea.simulador.nivel] + ".</strong> " +
      (tarea.simulador.nota || "");
    elemento.appendChild(nota);
  }

  // Lab 15: para quien no tiene acceso a una IA, una propuesta ya escrita.
  // El código se escribe con textContent: se ve tal cual, sin convertirse en HTML.
  if (tarea.sugerencia) {
    const sugerencia = document.createElement("details");
    sugerencia.className = "sugerencia";
    const resumen = document.createElement("summary");
    resumen.textContent = "Sin acceso a IA: ver la sugerencia preparada";
    const aviso = document.createElement("p");
    aviso.textContent = "Revísala igual que una respuesta de IA: compárala, explícala y decide. " +
      "En el registro, como herramienta, escribe «sugerencia preparada».";
    const bloque = document.createElement("pre");
    const codigo = document.createElement("code");
    codigo.textContent = tarea.sugerencia.codigo || "";
    bloque.appendChild(codigo);
    const explicacion = document.createElement("p");
    explicacion.innerHTML = tarea.sugerencia.explicacion || "";
    sugerencia.appendChild(resumen);
    sugerencia.appendChild(aviso);
    sugerencia.appendChild(bloque);
    sugerencia.appendChild(explicacion);
    elemento.appendChild(sugerencia);
  }

  return elemento;
}

// Lab 25: una tabla corta dentro de la pista. La primera celda de cada
// fila es su encabezado. Las celdas pueden llevar etiquetas como <code>.
function crearTablaPista(datos) {
  const marco = document.createElement("div");
  marco.className = "tabla-turnos tabla-pista";
  marco.tabIndex = 0;
  marco.setAttribute("role", "region");
  marco.setAttribute("aria-label", datos.titulo);
  const tabla = document.createElement("table");
  const cabeza = tabla.createTHead().insertRow();
  for (const texto of datos.columnas) {
    const celda = document.createElement("th");
    celda.scope = "col";
    celda.innerHTML = texto;
    cabeza.appendChild(celda);
  }
  const cuerpo = tabla.createTBody();
  for (const fila of datos.filas) {
    const renglon = cuerpo.insertRow();
    fila.forEach(function (texto, posicion) {
      const celda = document.createElement(posicion === 0 ? "th" : "td");
      if (posicion === 0) {
        celda.scope = "row";
      }
      celda.innerHTML = texto;
      renglon.appendChild(celda);
    });
  }
  marco.appendChild(tabla);
  return marco;
}

function mostrarTareas() {
  const lista = document.getElementById("lista-tareas");
  lista.innerHTML = "";
  const hechas = leerTareasHechas();
  let numero = 1;
  for (const tarea of laboratorio.tareas) {
    lista.appendChild(crearTarea(tareaParaSistema(tarea), numero, hechas));
    if (!tarea.reto) {
      numero = numero + 1;
    }
  }
  actualizarAvance();
}


// ---------- Sistema operativo ----------
// Solo para laboratorios con "sistemas" en lab.json (lab 17). Las tareas
// son las mismas para todos, pero algunas cambian su texto, su pista o su
// ejemplo: lo que está en tarea.sistemas.<sistema> reemplaza a lo general.

const NIVELES_SIMULADOR = { igual: "igual", parte: "en parte", no: "no se puede" };

function tareaParaSistema(tarea) {
  if (!tarea.sistemas || !tarea.sistemas[sistema]) {
    return tarea;
  }
  return Object.assign({}, tarea, tarea.sistemas[sistema]);
}

function elegirSistema(id) {
  sistema = id;
  guardar("sistema", id);
  const opcion = laboratorio.sistemas.opciones.find(function (una) { return una.id === id; });
  document.getElementById("sistema-actual").textContent = "Pasos para " + opcion.titulo + ".";
  mostrarTareas();
}

// Muestra las opciones con la última elección. La primera vez, la primera.
function mostrarSistemas() {
  if (!laboratorio.sistemas) {
    return;
  }
  const opciones = laboratorio.sistemas.opciones;
  const guardado = leerGuardado("sistema");
  const elegida = opciones.find(function (una) { return una.id === guardado; }) || opciones[0];
  document.getElementById("instrucciones-sistemas").innerHTML = laboratorio.sistemas.instrucciones || "";
  for (const opcion of opciones) {
    const etiqueta = document.createElement("label");
    const boton = document.createElement("input");
    boton.type = "radio";
    boton.name = "sistema";
    boton.value = opcion.id;
    boton.checked = opcion === elegida;
    boton.addEventListener("change", function () {
      elegirSistema(opcion.id);
    });
    etiqueta.appendChild(boton);
    etiqueta.appendChild(document.createTextNode(opcion.titulo));
    document.getElementById("opciones-sistema").appendChild(etiqueta);
  }
  document.getElementById("seccion-sistemas").hidden = false;
  document.getElementById("sistema-actual").hidden = false;
  elegirSistema(elegida.id);
}


// ---------- Simulador de Git y ayuda ----------
// Solo para laboratorios con "simulador" o "ayuda" en lab.json (labs 17 a 22).

function mostrarSimulador() {
  if (!laboratorio.simulador) {
    return;
  }
  document.getElementById("instrucciones-simulador").innerHTML = laboratorio.simulador.instrucciones || "";
  // Labs 20 a 22: otro título y otro texto para el enlace.
  if (laboratorio.simulador.titulo) {
    document.getElementById("titulo-simulador").textContent = laboratorio.simulador.titulo;
  }
  if (laboratorio.simulador.enlace) {
    document.getElementById("enlace-simulador").textContent = laboratorio.simulador.enlace;
  }
  // El simulador usa ?lab= para saber a qué laboratorio volver.
  document.getElementById("enlace-simulador").href = "git/simulador.html?lab=" + encodeURIComponent(laboratorio.id);
  document.getElementById("seccion-simulador").hidden = false;
  document.querySelector(".lab-cuerpo").classList.add("con-terminal");
}

function mostrarAyuda() {
  if (!laboratorio.ayuda) {
    return;
  }
  document.getElementById("instrucciones-ayuda").innerHTML = laboratorio.ayuda.instrucciones || "";
  for (const problema of laboratorio.ayuda.problemas) {
    const bloque = document.createElement("details");
    const resumen = document.createElement("summary");
    resumen.innerHTML = problema.titulo;
    const texto = document.createElement("p");
    texto.innerHTML = problema.texto;
    bloque.appendChild(resumen);
    bloque.appendChild(texto);
    document.getElementById("lista-problemas").appendChild(bloque);
  }
  document.getElementById("seccion-ayuda").hidden = false;
}


// ---------- Evidencia ----------
// Solo para laboratorios con "evidencia" en lab.json (labs 17 a 25). Son
// cuadros para pegar lo que respondió la terminal. Estos laboratorios no
// tienen editor: «Descargar mi trabajo» baja un solo archivo con las
// tareas marcadas y la evidencia.
// Lo guardado tiene esta forma: { "<id del campo>": "texto" }

// Si por algún motivo quedó guardado algo que parece un token, no se usa:
// ni en los cuadros ni en «Descargar mi trabajo».
function leerEvidencia() {
  const guardada = leerJSONDe(laboratorio.id, "evidencia") || {};
  for (const campo in guardada) {
    if (typeof guardada[campo] !== "string" || PARECE_TOKEN.test(guardada[campo])) {
      guardada[campo] = "";
    }
  }
  return guardada;
}

// Un texto que parece un token de GitHub: empieza con ghp_, gho_, ghu_,
// ghs_ o ghr_ seguido de muchas letras, o con github_pat_.
// Un token nunca se guarda: se borra del cuadro y se avisa.
const PARECE_TOKEN = /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{10,}|github_pat_/;

function revisarToken(cuadro) {
  if (!PARECE_TOKEN.test(cuadro.value)) {
    return false;
  }
  cuadro.value = "";
  const aviso = document.getElementById(cuadro.id + "-alerta");
  aviso.textContent = "Eso parece un token y no se guardó. Un token es como una contraseña: " +
    "no lo pegues aquí ni en el chat, Mural o un archivo. Si lo compartiste por error, bórralo en GitHub y crea otro.";
  aviso.hidden = false;
  return true;
}

// Labs 20 a 25: si un enlace no tiene la forma esperada, un aviso suave. Sí
// se guarda. Con tipo "sitio" se espera la dirección de un sitio de GitHub
// Pages; con "enlace", la de una página de github.com.
function revisarEnlace(cuadro) {
  const aviso = document.getElementById(cuadro.id + "-alerta");
  const valor = cuadro.value.trim();
  const esSitio = cuadro.dataset.tipo === "sitio";
  const bien = esSitio ? /^https:\/\/[a-z0-9-]+\.github\.io\//i.test(valor) : valor.startsWith("https://github.com/");
  if (valor && !bien) {
    aviso.textContent = "Revisa el enlace: debería empezar con " +
      (esSitio ? "https://TU-USUARIO.github.io/" : "https://github.com/") +
      ". Cópialo de la barra de direcciones del navegador.";
    aviso.hidden = false;
  } else {
    aviso.hidden = true;
  }
}

function guardarEvidencia(evento) {
  const cuadroCambiado = evento && evento.target;
  if (cuadroCambiado && cuadroCambiado.dataset.campo && !revisarToken(cuadroCambiado)) {
    if (cuadroCambiado.type === "url") {
      revisarEnlace(cuadroCambiado);
    } else if (cuadroCambiado.value) {
      // Ya escribió otra cosa: se quita el aviso del token.
      document.getElementById(cuadroCambiado.id + "-alerta").hidden = true;
    }
  }
  const evidencia = {};
  for (const cuadro of document.querySelectorAll("#campos-evidencia [data-campo]")) {
    // Por si llegó de otra forma: nunca se guarda un token.
    evidencia[cuadro.dataset.campo] = PARECE_TOKEN.test(cuadro.value) ? "" : cuadro.value;
  }
  document.getElementById("estado-evidencia").textContent = guardar("evidencia", JSON.stringify(evidencia))
    ? "Evidencia guardada en este navegador."
    : "No se pudo guardar la evidencia en este navegador. Descarga tu trabajo para no perderla.";
}

function mostrarEvidencia() {
  if (!laboratorio.evidencia) {
    return;
  }
  document.getElementById("instrucciones-evidencia").innerHTML = laboratorio.evidencia.instrucciones || "";
  const guardada = leerEvidencia();
  for (const campo of laboratorio.evidencia.campos) {
    const valor = PARECE_TOKEN.test(guardada[campo.id] || "") ? "" : guardada[campo.id];
    const bloque = crearCampoTexto("evidencia-" + campo.id, campo.etiqueta, campo.ayuda || "",
      valor, guardarEvidencia, campo.tipo);
    const cuadro = bloque.querySelector("input, textarea");
    cuadro.dataset.campo = campo.id;
    // Aviso de token o de enlace: se lee en voz alta cuando aparece.
    const alerta = document.createElement("p");
    alerta.className = "aviso-campo";
    alerta.id = cuadro.id + "-alerta";
    alerta.setAttribute("role", "alert");
    alerta.hidden = true;
    bloque.appendChild(alerta);
    document.getElementById("campos-evidencia").appendChild(bloque);
    if (cuadro.type === "url") {
      revisarEnlace(cuadro);
    }
  }
  document.getElementById("seccion-evidencia").hidden = false;
}

// Quita las etiquetas de un texto de lab.json: deja solo lo que se lee.
function soloTexto(html) {
  const plantilla = document.createElement("template");
  plantilla.innerHTML = html;
  return plantilla.content.textContent;
}

function armarArchivoEvidencia() {
  const hechas = leerTareasHechas();
  const guardada = leerEvidencia();
  let cuerpo = "  <h2>Tareas</h2>\n  <ul>\n";
  for (const original of laboratorio.tareas) {
    const tarea = tareaParaSistema(original);
    cuerpo += "    <li><strong>" + (hechas[tarea.id] ? "Hecha" : "Pendiente") + (tarea.reto ? " (reto)" : "") + ".</strong> " +
      escaparHTML(soloTexto(tarea.texto)) + "</li>\n";
  }
  cuerpo += "  </ul>\n  <h2>Evidencia</h2>\n";
  for (const campo of laboratorio.evidencia.campos) {
    const texto = guardada[campo.id];
    cuerpo += "  <h3>" + campo.etiqueta + "</h3>\n" +
      (texto ? "  <pre>" + escaparHTML(texto) + "</pre>\n" : "  <p><em>(sin escribir)</em></p>\n");
  }
  // Lab 25: la bitácora es parte de la evidencia.
  if (tieneBitacora()) {
    cuerpo += "  <h2>Bitácora de depuración</h2>\n" + armarEntradasBitacora("h3");
  }
  return armarPaginaDescarga("Mi trabajo",
    "    pre { padding: 12px; border: 1px solid #767676; white-space: pre-wrap; overflow-wrap: anywhere; }\n" +
    "    li { margin-bottom: 6px; }\n", cuerpo);
}

function descargarEvidencia() {
  bajarArchivo(armarArchivoEvidencia(), "text/html;charset=utf-8", nombreDescarga());
  document.getElementById("estado-evidencia").textContent =
    "Se descargó " + nombreDescarga() + ". Ábrelo con doble clic para verlo o imprimirlo.";
}


// ---------- Tabla de casos de prueba ----------
// Solo para laboratorios con "casos" en lab.json. Cada fila tiene un caso
// y una entrada sugerida (vienen de lab.json) y dos columnas que escribe
// la persona: el resultado esperado y el observado.
// Se guarda en este navegador, como las tareas: una vez por laboratorio.

function tieneCasos() {
  return Boolean(laboratorio.casos && laboratorio.casos.filas && laboratorio.casos.filas.length);
}

function leerCasos() {
  const texto = leerGuardado("casos");
  if (!texto) {
    return {};
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return {};
  }
}

function guardarCasos() {
  const casos = {};
  for (const cuadro of document.querySelectorAll("#filas-casos textarea")) {
    const fila = cuadro.dataset.fila;
    if (!casos[fila]) {
      casos[fila] = { esperado: "", observado: "" };
    }
    casos[fila][cuadro.dataset.columna] = cuadro.value;
  }
  // Lab 16: la casilla «Es una regresión» de cada fila.
  for (const casilla of document.querySelectorAll("#filas-casos input[type=checkbox]")) {
    casos[casilla.dataset.fila].regresion = casilla.checked;
  }
  const reto = document.getElementById("casos-reto");
  const estado = document.getElementById("estado-casos");
  if (reto) {
    guardar("casos-reto", reto.value);
  }
  if (guardar("casos", JSON.stringify(casos))) {
    estado.textContent = "La tabla se guarda en este navegador y se incluye al descargar tu trabajo.";
  } else {
    estado.textContent = "No se pudo guardar la tabla en este navegador. Descarga tu trabajo para no perderla.";
  }
}

// Crea una celda con un cuadro de texto para una de las dos columnas.
// data-columna da el nombre de la columna cuando la tabla se ve como
// fichas, en pantallas angostas (ver sitio.css).
function crearCeldaCaso(fila, columna, titulo, guardados) {
  const celda = document.createElement("td");
  celda.dataset.columna = titulo;
  const cuadro = document.createElement("textarea");
  cuadro.rows = 2;
  cuadro.dataset.fila = fila.id;
  cuadro.dataset.columna = columna;
  cuadro.setAttribute("aria-label", titulo + ": " + fila.caso);
  if (guardados[fila.id] && guardados[fila.id][columna]) {
    cuadro.value = guardados[fila.id][columna];
  }
  cuadro.addEventListener("input", guardarCasos);
  celda.appendChild(cuadro);
  return celda;
}

// ---------- Opciones de la tabla de casos (lab 16) ----------
// "referencia": muestra, solo para leer, lo que la persona anotó en la
// tabla de casos de otro laboratorio (el lab 10), fila por fila (mismo id).
// "regresion": agrega una casilla «Es una regresión» en cada fila.
// "reto": agrega un cuadro debajo de la tabla.

const TITULO_REGRESION = "¿Es una regresión?";

function tituloReferencia() {
  const numero = /^(\d+)-/.exec(laboratorio.casos.referencia.lab);
  return "Lo que anotaste en el lab " + (numero ? numero[1] : laboratorio.casos.referencia.lab);
}

// Devuelve la tabla guardada del otro laboratorio, o null si no hay
// referencia en lab.json o si este navegador no guardó nada que mostrar.
function leerReferenciaCasos() {
  const referencia = laboratorio.casos.referencia;
  if (!referencia || !referencia.lab) {
    return null;
  }
  const guardados = leerJSONDe(referencia.lab, "casos");
  if (!guardados) {
    return null;
  }
  const algoEscrito = laboratorio.casos.filas.some(function (fila) {
    const datos = guardados[fila.id];
    return datos && ((datos.esperado || "").trim() || (datos.observado || "").trim());
  });
  return algoEscrito ? guardados : null;
}

// Celda de solo lectura con lo esperado y lo observado del otro laboratorio.
// Lo escribió la persona: va con textContent, nunca como HTML.
function crearCeldaReferencia(fila, referencia) {
  const celda = document.createElement("td");
  celda.className = "celda-referencia";
  celda.dataset.columna = tituloReferencia();
  const datos = referencia[fila.id] || {};
  for (const [nombre, valor] of [["Esperado", datos.esperado], ["Observado", datos.observado]]) {
    const parrafo = document.createElement("p");
    const rotulo = document.createElement("strong");
    rotulo.textContent = nombre + ": ";
    parrafo.appendChild(rotulo);
    parrafo.appendChild(document.createTextNode((valor || "").trim() || "(sin anotar)"));
    celda.appendChild(parrafo);
  }
  return celda;
}

function crearCeldaRegresion(fila, guardados, textoCaso) {
  const celda = document.createElement("td");
  celda.className = "celda-regresion";
  celda.dataset.columna = TITULO_REGRESION;
  const rotulo = document.createElement("label");
  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.dataset.fila = fila.id;
  casilla.checked = Boolean(guardados[fila.id] && guardados[fila.id].regresion);
  casilla.addEventListener("change", guardarCasos);
  rotulo.appendChild(casilla);
  rotulo.appendChild(document.createTextNode(" Es una regresión"));
  const oculto = document.createElement("span");
  oculto.className = "texto-oculto";
  oculto.textContent = ": " + textoCaso;
  rotulo.appendChild(oculto);
  celda.appendChild(rotulo);
  return celda;
}

// Agrega una columna al encabezado de la tabla, en la posición indicada.
function agregarColumnaCasos(titulo, posicion) {
  const encabezado = document.querySelector(".tabla-casos thead tr");
  const columna = document.createElement("th");
  columna.scope = "col";
  columna.textContent = titulo;
  encabezado.insertBefore(columna, encabezado.children[posicion] || null);
}

// El caso y la entrada se escriben en lab.json y pueden llevar etiquetas
// sencillas como <code>, igual que las tareas. Por eso usan innerHTML.
function mostrarCasos() {
  const seccion = document.getElementById("seccion-casos");
  if (!tieneCasos()) {
    seccion.hidden = true;
    return;
  }
  document.getElementById("instrucciones-casos").innerHTML = laboratorio.casos.instrucciones || "";
  const cuerpo = document.getElementById("filas-casos");
  cuerpo.innerHTML = "";
  const guardados = leerCasos();
  const referencia = leerReferenciaCasos();
  const conRegresion = laboratorio.casos.regresion === true;
  const tabla = document.querySelector(".tabla-casos");
  if (referencia) {
    agregarColumnaCasos(tituloReferencia(), 2);
    tabla.classList.add("con-referencia");
  }
  if (conRegresion) {
    agregarColumnaCasos(TITULO_REGRESION);
    tabla.classList.add("con-regresion");
  }
  const notaReferencia = document.getElementById("nota-referencia-casos");
  if (laboratorio.casos.referencia && !referencia) {
    notaReferencia.textContent = "Este navegador no tiene guardada tu tabla del lab " +
      tituloReferencia().replace("Lo que anotaste en el lab ", "") +
      ". Si la descargaste, abre ese archivo para comparar. Si no, escribe lo esperado de nuevo.";
    notaReferencia.hidden = false;
  }
  for (const fila of laboratorio.casos.filas) {
    const renglon = document.createElement("tr");
    const caso = document.createElement("th");
    caso.scope = "row";
    caso.innerHTML = fila.caso;
    const entrada = document.createElement("td");
    entrada.dataset.columna = "Entrada sugerida";
    entrada.innerHTML = fila.entrada;
    renglon.appendChild(caso);
    renglon.appendChild(entrada);
    if (referencia) {
      renglon.appendChild(crearCeldaReferencia(fila, referencia));
    }
    renglon.appendChild(crearCeldaCaso(fila, "esperado", "Resultado esperado", guardados));
    renglon.appendChild(crearCeldaCaso(fila, "observado", "Resultado observado", guardados));
    if (conRegresion) {
      renglon.appendChild(crearCeldaRegresion(fila, guardados, caso.textContent));
    }
    cuerpo.appendChild(renglon);
  }
  const reto = document.getElementById("reto-casos");
  reto.innerHTML = "";
  if (laboratorio.casos.reto) {
    reto.className = "reto-tabla";
    reto.appendChild(crearCampoTexto("casos-reto", "<strong>Reto.</strong> " + laboratorio.casos.reto, "",
      leerGuardado("casos-reto"), guardarCasos));
  }
  seccion.hidden = false;
}

// Arma casos-de-prueba.html para la descarga. Lo que escribió la persona
// se escapa con escaparHTML (de resaltado.js): se muestra como texto,
// aunque tenga etiquetas.
function textoEscapado(texto) {
  return escaparHTML(texto || "").replaceAll("\n", "<br>");
}

function armarArchivoCasos() {
  const guardados = leerCasos();
  const referencia = leerReferenciaCasos();
  const conRegresion = laboratorio.casos.regresion === true;
  let filas = "";
  for (const fila of laboratorio.casos.filas) {
    const datos = guardados[fila.id] || {};
    let celdaReferencia = "";
    if (referencia) {
      const anterior = referencia[fila.id] || {};
      celdaReferencia = "      <td><strong>Esperado:</strong> " + textoEscapado(anterior.esperado) +
        "<br><strong>Observado:</strong> " + textoEscapado(anterior.observado) + "</td>\n";
    }
    filas += "    <tr>\n" +
      "      <th scope=\"row\">" + fila.caso + "</th>\n" +
      "      <td>" + fila.entrada + "</td>\n" +
      celdaReferencia +
      "      <td>" + textoEscapado(datos.esperado) + "</td>\n" +
      "      <td>" + textoEscapado(datos.observado) + "</td>\n" +
      (conRegresion ? "      <td>" + (datos.regresion ? "Sí" : "No") + "</td>\n" : "") +
      "    </tr>\n";
  }
  const columnaReferencia = referencia ? "<th scope=\"col\">" + escaparHTML(tituloReferencia()) + "</th>" : "";
  const columnaRegresion = conRegresion ? "<th scope=\"col\">" + TITULO_REGRESION + "</th>" : "";
  const reto = laboratorio.casos.reto ?
    "  <h2>Reto</h2>\n  <p><strong>" + laboratorio.casos.reto + "</strong></p>\n" +
    "  <p>" + (textoEscapado(leerGuardado("casos-reto")) || "<em>(sin escribir)</em>") + "</p>\n" : "";
  const subtitulo = escaparHTML(laboratorio.titulo) +
    (proyecto ? " · Proyecto: " + escaparHTML(proyecto.titulo) : "");
  return "<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n  <meta charset=\"UTF-8\">\n" +
    "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "  <title>Casos de prueba · " + escaparHTML(laboratorio.titulo) + "</title>\n" +
    "  <style>\n" +
    "    body { font-family: Arial, sans-serif; margin: 16px; color: #222222; }\n" +
    "    table { border-collapse: collapse; width: 100%; }\n" +
    "    th, td { border: 1px solid #767676; padding: 8px; text-align: left; vertical-align: top; }\n" +
    "    thead th { background-color: #eeeeee; }\n" +
    "  </style>\n</head>\n<body>\n" +
    "  <h1>Casos de prueba</h1>\n  <p>" + subtitulo + "</p>\n" +
    "  <table>\n    <thead>\n      <tr><th scope=\"col\">Caso</th><th scope=\"col\">Entrada sugerida</th>" + columnaReferencia +
    "<th scope=\"col\">Resultado esperado</th><th scope=\"col\">Resultado observado</th>" + columnaRegresion + "</tr>\n    </thead>\n" +
    "    <tbody>\n" + filas + "    </tbody>\n  </table>\n" + reto + "</body>\n</html>\n";
}


// ---------- Bitácora de depuración ----------
// Solo para laboratorios con "bitacora" en lab.json. Tiene una entrada por
// cada error (vienen de lab.json) y, en cada una, los mismos campos de
// texto que escribe la persona. Si lab.json trae "reto", se agrega al
// final un cuadro para responderlo.
// Se guarda en este navegador, como las tareas: una vez por laboratorio.

const CAMPOS_BITACORA = [
  { id: "esperado", etiqueta: "Síntoma: qué esperabas", ayuda: "Lo que debería pasar." },
  { id: "observado", etiqueta: "Síntoma: qué observaste", ayuda: "Lo que pasa de verdad." },
  { id: "pasos", etiqueta: "Pasos para reproducir", ayuda: "Qué hacer, en orden, para ver el error." },
  { id: "antes", etiqueta: "Mensaje o evidencia antes", ayuda: "Texto copiado de Console, la URL de Network o el valor de una variable." },
  { id: "hipotesis", etiqueta: "Hipótesis", ayuda: "Qué crees que causa el error y por qué." },
  { id: "cambio", etiqueta: "Cambio realizado", ayuda: "Archivo, línea y qué cambiaste." },
  { id: "despues", etiqueta: "Evidencia después", ayuda: "Qué muestran ahora Console, Network o la página." },
  { id: "confirmacion", etiqueta: "Caso que confirma la corrección", ayuda: "Qué probaste para saber que quedó bien." }
];

function tieneBitacora() {
  return Boolean(laboratorio.bitacora && laboratorio.bitacora.entradas && laboratorio.bitacora.entradas.length);
}

// Lo guardado tiene esta forma:
// { entradas: { "<id de la entrada>": { "<id del campo>": "texto" } }, reto: "texto" }
function leerBitacora() {
  const vacia = { entradas: {}, reto: "" };
  const texto = leerGuardado("bitacora");
  if (!texto) {
    return vacia;
  }
  try {
    const datos = JSON.parse(texto);
    return { entradas: datos.entradas || {}, reto: datos.reto || "" };
  } catch (error) {
    return vacia;
  }
}

function guardarBitacora() {
  const bitacora = { entradas: {}, reto: "" };
  let habiaToken = false;
  for (const cuadro of document.querySelectorAll("#entradas-bitacora textarea")) {
    const entrada = cuadro.dataset.entrada;
    // Un token nunca se guarda (ver PARECE_TOKEN, en la evidencia).
    if (PARECE_TOKEN.test(cuadro.value)) {
      cuadro.value = "";
      habiaToken = true;
    }
    if (!entrada) {
      bitacora.reto = cuadro.value;
      continue;
    }
    if (!bitacora.entradas[entrada]) {
      bitacora.entradas[entrada] = {};
    }
    bitacora.entradas[entrada][cuadro.dataset.campo] = cuadro.value;
  }
  const estado = document.getElementById("estado-bitacora");
  if (guardar("bitacora", JSON.stringify(bitacora))) {
    estado.textContent = "La bitácora se guarda en este navegador. Descárgala para entregarla o guardarla.";
  } else {
    estado.textContent = "No se pudo guardar la bitácora en este navegador. Descárgala para no perderla.";
  }
  if (habiaToken) {
    estado.textContent = "Eso parece un token y no se guardó. Un token es como una contraseña: no lo pegues aquí.";
  }
}

// Crea un campo: su etiqueta, una ayuda corta y el cuadro de texto.
// alCambiar se llama con cada letra (guarda lo escrito). Con tipo "linea"
// es un campo de una sola línea; con "codigo", un cuadro con letra de código.
// Lo usan la bitácora, el reto de las tablas y el registro de IA.
function crearCampoTexto(idCuadro, etiqueta, ayuda, valor, alCambiar, tipo) {
  const campo = document.createElement("div");
  campo.className = "campo-bitacora";
  const rotulo = document.createElement("label");
  rotulo.htmlFor = idCuadro;
  rotulo.innerHTML = etiqueta;
  campo.appendChild(rotulo);
  let cuadro;
  if (tipo === "linea") {
    cuadro = document.createElement("input");
    cuadro.type = "text";
  } else if (tipo === "enlace" || tipo === "sitio") {
    // Labs 20 a 25: la dirección de una página de GitHub o de un sitio publicado.
    cuadro = document.createElement("input");
    cuadro.type = "url";
    cuadro.dataset.tipo = tipo;
    cuadro.placeholder = tipo === "sitio" ? "https://TU-USUARIO.github.io/..." : "https://github.com/...";
    cuadro.autocomplete = "off";
    cuadro.spellcheck = false;
  } else {
    cuadro = document.createElement("textarea");
    cuadro.rows = tipo === "codigo" ? 5 : 3;
    if (tipo === "codigo") {
      cuadro.className = "cuadro-codigo";
      cuadro.spellcheck = false;
    }
  }
  cuadro.id = idCuadro;
  if (ayuda) {
    const nota = document.createElement("p");
    nota.className = "nota";
    nota.id = idCuadro + "-ayuda";
    nota.textContent = ayuda;
    campo.appendChild(nota);
    cuadro.setAttribute("aria-describedby", nota.id);
  }
  cuadro.value = valor || "";
  cuadro.addEventListener("input", alCambiar);
  campo.appendChild(cuadro);
  return campo;
}

function crearCampoBitacora(idCuadro, etiqueta, ayuda, valor) {
  return crearCampoTexto(idCuadro, etiqueta, ayuda, valor, guardarBitacora);
}

// Los títulos, las instrucciones y el reto se escriben en lab.json y
// pueden llevar etiquetas sencillas como <code>. Por eso usan innerHTML.
function mostrarBitacora() {
  const seccion = document.getElementById("seccion-bitacora");
  if (!tieneBitacora()) {
    seccion.hidden = true;
    return;
  }
  document.getElementById("instrucciones-bitacora").innerHTML = laboratorio.bitacora.instrucciones || "";
  const contenedor = document.getElementById("entradas-bitacora");
  contenedor.innerHTML = "";
  const guardada = leerBitacora();
  for (const entrada of laboratorio.bitacora.entradas) {
    const ficha = document.createElement("section");
    ficha.className = "entrada-bitacora";
    ficha.setAttribute("aria-labelledby", "bitacora-" + entrada.id);
    const titulo = document.createElement("h3");
    titulo.id = "bitacora-" + entrada.id;
    titulo.innerHTML = entrada.titulo;
    ficha.appendChild(titulo);
    const campos = document.createElement("div");
    campos.className = "campos-bitacora";
    const datos = guardada.entradas[entrada.id] || {};
    for (const campo of CAMPOS_BITACORA) {
      const elemento = crearCampoBitacora("bitacora-" + entrada.id + "-" + campo.id,
        campo.etiqueta, campo.ayuda, datos[campo.id]);
      const cuadro = elemento.querySelector("textarea");
      cuadro.dataset.entrada = entrada.id;
      cuadro.dataset.campo = campo.id;
      campos.appendChild(elemento);
    }
    ficha.appendChild(campos);
    contenedor.appendChild(ficha);
  }
  if (laboratorio.bitacora.reto) {
    const ficha = document.createElement("section");
    ficha.className = "entrada-bitacora";
    ficha.setAttribute("aria-labelledby", "bitacora-titulo-reto");
    const titulo = document.createElement("h3");
    titulo.id = "bitacora-titulo-reto";
    titulo.textContent = "Reto";
    ficha.appendChild(titulo);
    ficha.appendChild(crearCampoBitacora("bitacora-reto", laboratorio.bitacora.reto, "", guardada.reto));
    contenedor.appendChild(ficha);
  }
  seccion.hidden = false;
}

function nombreBitacora() {
  return laboratorio.id + (proyecto ? "-" + proyecto.id : "") + "-bitacora.html";
}

// Arma el archivo de la bitácora para la descarga. Lo que escribió la
// persona se escapa con escaparHTML (de resaltado.js): se muestra como
// texto, aunque tenga etiquetas.
// "titulo" es la etiqueta del título de cada entrada: h2 en el archivo de
// la bitácora, h3 dentro de «Mi trabajo».
function armarEntradasBitacora(titulo) {
  const guardada = leerBitacora();
  const parrafo = function (texto) {
    return texto ? escaparHTML(texto).replaceAll("\n", "<br>") : "<em>(sin escribir)</em>";
  };
  let cuerpo = "";
  for (const entrada of laboratorio.bitacora.entradas) {
    const datos = guardada.entradas[entrada.id] || {};
    cuerpo += "  <section>\n    <" + titulo + ">" + entrada.titulo + "</" + titulo + ">\n    <dl>\n";
    for (const campo of CAMPOS_BITACORA) {
      cuerpo += "      <dt>" + campo.etiqueta + "</dt>\n      <dd>" + parrafo(datos[campo.id]) + "</dd>\n";
    }
    cuerpo += "    </dl>\n  </section>\n";
  }
  if (laboratorio.bitacora.reto) {
    cuerpo += "  <section>\n    <" + titulo + ">Reto</" + titulo + ">\n    <p><strong>" + laboratorio.bitacora.reto + "</strong></p>\n" +
      "    <p>" + parrafo(guardada.reto) + "</p>\n  </section>\n";
  }
  return cuerpo;
}

function armarArchivoBitacora() {
  const cuerpo = armarEntradasBitacora("h2");
  const subtitulo = escaparHTML(laboratorio.titulo) +
    (proyecto ? " · Proyecto: " + escaparHTML(proyecto.titulo) : "");
  return "<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n  <meta charset=\"UTF-8\">\n" +
    "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "  <title>Bitácora de depuración · " + escaparHTML(laboratorio.titulo) + "</title>\n" +
    "  <style>\n" +
    "    body { font-family: Arial, sans-serif; margin: 16px; color: #222222; line-height: 1.5; }\n" +
    "    section { margin-bottom: 24px; padding: 12px; border: 1px solid #767676; }\n" +
    "    h2 { margin-top: 0; }\n" +
    "    dt { font-weight: bold; margin-top: 8px; }\n" +
    "    dd { margin: 0 0 0 16px; }\n" +
    "  </style>\n</head>\n<body>\n" +
    "  <h1>Bitácora de depuración</h1>\n  <p>" + subtitulo + "</p>\n" +
    cuerpo + "</body>\n</html>\n";
}

function descargarBitacora() {
  bajarArchivo(armarArchivoBitacora(), "text/html;charset=utf-8", nombreBitacora());
  document.getElementById("estado-bitacora").textContent =
    "Se descargó " + nombreBitacora() + ". Ábrelo con doble clic para verlo o imprimirlo.";
}

// Arma una página sencilla para descargar: un título, el laboratorio
// y el proyecto, y el contenido. Se puede abrir e imprimir.
function armarPaginaDescarga(titulo, estilos, cuerpo) {
  const subtitulo = escaparHTML(laboratorio.titulo) +
    (proyecto ? " · Proyecto: " + escaparHTML(proyecto.titulo) : "");
  return "<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n  <meta charset=\"UTF-8\">\n" +
    "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "  <title>" + titulo + " · " + escaparHTML(laboratorio.titulo) + "</title>\n" +
    "  <style>\n" +
    "    body { font-family: Arial, sans-serif; margin: 16px; color: #222222; line-height: 1.5; }\n" +
    estilos +
    "  </style>\n</head>\n<body>\n" +
    "  <h1>" + titulo + "</h1>\n  <p>" + subtitulo + "</p>\n" +
    cuerpo + "</body>\n</html>\n";
}

// Lo que escribió la persona, escapado, o «(sin escribir)».
function parrafoDescarga(texto) {
  return texto ? textoEscapado(texto) : "<em>(sin escribir)</em>";
}


// ---------- Tabla de hallazgos ----------
// Solo para laboratorios con "hallazgos" en lab.json (labs 14 y 16).
// Una fila por cada mensaje de un validador. Las filas empiezan vacías:
// la persona agrega y quita las que necesite. Si lab.json trae "reto",
// se agrega un cuadro debajo de la tabla.
// Se guarda en este navegador, como las tareas: una vez por laboratorio.

const COLUMNAS_HALLAZGO = [
  { id: "archivo", titulo: "Archivo" },
  { id: "linea", titulo: "Línea" },
  { id: "mensaje", titulo: "Mensaje del validador" },
  { id: "causa", titulo: "Causa en mis palabras" },
  { id: "correccion", titulo: "Corrección" },
  { id: "resultado", titulo: "Resultado al volver a validar" }
];

function tieneHallazgos() {
  return Boolean(laboratorio.hallazgos);
}

// Lo guardado tiene esta forma:
// { filas: [ { archivo: "", linea: "", mensaje: "", ... } ], reto: "texto" }
// Devuelve null si todavía no hay nada guardado.
function leerHallazgos() {
  const datos = leerJSONDe(laboratorio.id, "hallazgos");
  if (!datos || !Array.isArray(datos.filas)) {
    return null;
  }
  return { filas: datos.filas, reto: datos.reto || "" };
}

function guardarHallazgos() {
  const hallazgos = { filas: [], reto: "" };
  for (const renglon of document.querySelectorAll("#filas-hallazgos tr")) {
    const fila = {};
    for (const cuadro of renglon.querySelectorAll("[data-campo]")) {
      fila[cuadro.dataset.campo] = cuadro.value;
    }
    hallazgos.filas.push(fila);
  }
  const reto = document.getElementById("hallazgos-reto");
  if (reto) {
    hallazgos.reto = reto.value;
  }
  const estado = document.getElementById("estado-hallazgos");
  if (guardar("hallazgos", JSON.stringify(hallazgos))) {
    estado.textContent = "La tabla se guarda en este navegador. Descárgala para entregarla o guardarla.";
  } else {
    estado.textContent = "No se pudo guardar la tabla en este navegador. Descárgala para no perderla.";
  }
}

// El cuadro de una columna: una lista de archivos, una línea de texto
// para el número de línea, o un cuadro de texto para lo demás.
function crearCuadroHallazgo(columna, valor) {
  let cuadro;
  if (columna.id === "archivo") {
    cuadro = document.createElement("select");
    const nombres = laboratorio.archivos.map(function (archivo) {
      return archivo.nombre;
    });
    if (valor && !nombres.includes(valor)) {
      nombres.push(valor);
    }
    cuadro.appendChild(new Option("Elige un archivo", ""));
    for (const nombre of nombres) {
      cuadro.appendChild(new Option(nombre, nombre));
    }
    cuadro.addEventListener("change", guardarHallazgos);
  } else if (columna.id === "linea") {
    cuadro = document.createElement("input");
    cuadro.type = "text";
    cuadro.inputMode = "numeric";
    cuadro.addEventListener("input", guardarHallazgos);
  } else {
    cuadro = document.createElement("textarea");
    cuadro.rows = 2;
    cuadro.addEventListener("input", guardarHallazgos);
  }
  cuadro.dataset.campo = columna.id;
  cuadro.value = valor || "";
  return cuadro;
}

function crearFilaHallazgo(datos) {
  const renglon = document.createElement("tr");
  const numero = document.createElement("th");
  numero.scope = "row";
  renglon.appendChild(numero);
  for (const columna of COLUMNAS_HALLAZGO) {
    const celda = document.createElement("td");
    celda.dataset.columna = columna.titulo;
    celda.appendChild(crearCuadroHallazgo(columna, datos[columna.id]));
    renglon.appendChild(celda);
  }
  const celda = document.createElement("td");
  celda.className = "celda-quitar";
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-secundario";
  boton.addEventListener("click", function () {
    quitarHallazgo(renglon);
  });
  celda.appendChild(boton);
  renglon.appendChild(celda);
  return renglon;
}

// Pone el número de cada fila y los nombres que leen los lectores de
// pantalla («Archivo, hallazgo 2»). Se llama al agregar o quitar una fila.
function numerarHallazgos() {
  const renglones = document.querySelectorAll("#filas-hallazgos tr");
  renglones.forEach(function (renglon, posicion) {
    const numero = posicion + 1;
    renglon.querySelector("th").textContent = "Hallazgo " + numero;
    for (const cuadro of renglon.querySelectorAll("[data-campo]")) {
      const columna = COLUMNAS_HALLAZGO.find(function (c) {
        return c.id === cuadro.dataset.campo;
      });
      cuadro.setAttribute("aria-label", columna.titulo + ", hallazgo " + numero);
    }
    const boton = renglon.querySelector(".celda-quitar button");
    boton.textContent = "Quitar";
    const oculto = document.createElement("span");
    oculto.className = "texto-oculto";
    oculto.textContent = " el hallazgo " + numero;
    boton.appendChild(oculto);
  });
}

function agregarHallazgo() {
  const fila = crearFilaHallazgo({});
  document.getElementById("filas-hallazgos").appendChild(fila);
  numerarHallazgos();
  guardarHallazgos();
  fila.querySelector("select").focus();
}

function quitarHallazgo(renglon) {
  const escrito = Array.from(renglon.querySelectorAll("[data-campo]")).some(function (cuadro) {
    return cuadro.value.trim() !== "";
  });
  const nombre = renglon.querySelector("th").textContent;
  if (escrito && !confirm("¿Quitar el " + nombre.toLowerCase() + "? Se borra lo que escribiste en esa fila.")) {
    return;
  }
  renglon.remove();
  numerarHallazgos();
  guardarHallazgos();
  document.getElementById("estado-hallazgos").textContent = "Se quitó el " + nombre.toLowerCase() + ".";
  document.getElementById("boton-agregar-hallazgo").focus();
}

function mostrarHallazgos() {
  const seccion = document.getElementById("seccion-hallazgos");
  if (!tieneHallazgos()) {
    seccion.hidden = true;
    return;
  }
  document.getElementById("instrucciones-hallazgos").innerHTML = laboratorio.hallazgos.instrucciones || "";
  const cuerpo = document.getElementById("filas-hallazgos");
  cuerpo.innerHTML = "";
  const guardados = leerHallazgos();
  let filas = guardados ? guardados.filas : [];
  if (!guardados) {
    const cuantas = Number.isInteger(laboratorio.hallazgos.filasIniciales) ? laboratorio.hallazgos.filasIniciales : 3;
    filas = Array.from({ length: cuantas }, function () {
      return {};
    });
  }
  for (const fila of filas) {
    cuerpo.appendChild(crearFilaHallazgo(fila));
  }
  numerarHallazgos();
  const reto = document.getElementById("reto-hallazgos");
  reto.innerHTML = "";
  if (laboratorio.hallazgos.reto) {
    reto.className = "reto-tabla";
    reto.appendChild(crearCampoTexto("hallazgos-reto", "<strong>Reto.</strong> " + laboratorio.hallazgos.reto, "",
      guardados ? guardados.reto : "", guardarHallazgos));
  }
  seccion.hidden = false;
}

function nombreHallazgos() {
  return laboratorio.id + (proyecto ? "-" + proyecto.id : "") + "-hallazgos.html";
}

function armarArchivoHallazgos() {
  const guardados = leerHallazgos() || { filas: [], reto: "" };
  let filas = "";
  guardados.filas.forEach(function (fila, posicion) {
    filas += "    <tr>\n      <th scope=\"row\">" + (posicion + 1) + "</th>\n";
    for (const columna of COLUMNAS_HALLAZGO) {
      filas += "      <td>" + textoEscapado(fila[columna.id]) + "</td>\n";
    }
    filas += "    </tr>\n";
  });
  const encabezado = COLUMNAS_HALLAZGO.map(function (columna) {
    return "<th scope=\"col\">" + columna.titulo + "</th>";
  }).join("");
  let cuerpo = "  <table>\n    <thead>\n      <tr><th scope=\"col\">N.º</th>" + encabezado + "</tr>\n    </thead>\n" +
    "    <tbody>\n" + filas + "    </tbody>\n  </table>\n";
  if (laboratorio.hallazgos.reto) {
    cuerpo += "  <h2>Reto</h2>\n  <p><strong>" + laboratorio.hallazgos.reto + "</strong></p>\n" +
      "  <p>" + parrafoDescarga(guardados.reto) + "</p>\n";
  }
  return armarPaginaDescarga("Tabla de hallazgos",
    "    table { border-collapse: collapse; width: 100%; }\n" +
    "    th, td { border: 1px solid #767676; padding: 8px; text-align: left; vertical-align: top; }\n" +
    "    thead th { background-color: #eeeeee; }\n", cuerpo);
}

function descargarHallazgos() {
  bajarArchivo(armarArchivoHallazgos(), "text/html;charset=utf-8", nombreHallazgos());
  document.getElementById("estado-hallazgos").textContent =
    "Se descargó " + nombreHallazgos() + ". Ábrelo con doble clic para verlo o imprimirlo.";
}


// ---------- Registro de IA ----------
// Solo para laboratorios con "registroIA" en lab.json (labs 15 y 16).
// Una entrada por cada sugerencia (vienen de lab.json). El sitio no se
// conecta a ninguna IA y no guarda la conversación: solo lo que escribe
// la persona en estos campos.
// Con "compartidoCon", el registro se guarda con el de otro laboratorio:
// el lab 16 muestra y completa el registro del lab 15.

const CAMPOS_REGISTRO = [
  { id: "herramienta", etiqueta: "Herramienta usada", tipo: "linea",
    ayuda: "El nombre del asistente de IA que usaste, o «sugerencia preparada»." },
  { id: "pedido", etiqueta: "Resumen de lo que pedí", ayuda: "En una o dos frases, con tus palabras. No pegues la conversación." },
  { id: "fragmento", etiqueta: "Fragmento propuesto", tipo: "codigo", ayuda: "Solo el código que te propusieron." },
  { id: "explicacion", etiqueta: "Explicación en mis palabras", ayuda: "Qué cambia y por qué, sin copiar la explicación de la IA." },
  { id: "decision", etiqueta: "Decisión", tipo: "decision" },
  { id: "motivo", etiqueta: "Motivo", ayuda: "Por qué la aceptaste, la cambiaste o la descartaste." },
  { id: "comprobacion", etiqueta: "Cómo lo comprobé", ayuda: "Qué validaste o qué casos probaste, y qué pasó." }
];

const DECISIONES = [
  { id: "aceptada", texto: "Aceptada" },
  { id: "aceptada-con-cambios", texto: "Aceptada con cambios" },
  { id: "descartada", texto: "Descartada" }
];

function tieneRegistro() {
  return Boolean(laboratorio.registroIA && laboratorio.registroIA.entradas && laboratorio.registroIA.entradas.length);
}

// El laboratorio con el que se guarda el registro.
function labDelRegistro() {
  return laboratorio.registroIA.compartidoCon || laboratorio.id;
}

// Lo guardado tiene esta forma:
// { entradas: { "<id de la entrada>": { "<id del campo>": "texto" } } }
function leerRegistro() {
  const datos = leerJSONDe(labDelRegistro(), "registro-ia");
  return { entradas: (datos && datos.entradas) || {} };
}

function guardarRegistro() {
  // Se parte de lo guardado: así no se pierden las entradas que este
  // laboratorio no muestra, si el otro laboratorio tiene más.
  const registro = leerRegistro();
  for (const cuadro of document.querySelectorAll("#entradas-registro [data-campo]")) {
    if (cuadro.type === "radio" && !cuadro.checked) {
      continue;
    }
    const entrada = cuadro.dataset.entrada;
    if (!registro.entradas[entrada]) {
      registro.entradas[entrada] = {};
    }
    registro.entradas[entrada][cuadro.dataset.campo] = cuadro.value;
  }
  const estado = document.getElementById("estado-registro");
  if (guardarEn(labDelRegistro(), "registro-ia", JSON.stringify(registro))) {
    estado.textContent = "El registro se guarda en este navegador. Descárgalo para entregarlo o guardarlo.";
  } else {
    estado.textContent = "No se pudo guardar el registro en este navegador. Descárgalo para no perderlo.";
  }
}

// Las tres decisiones, como botones de opción dentro de un fieldset.
function crearCampoDecision(entrada, valor) {
  const grupo = document.createElement("fieldset");
  grupo.className = "campo-decision";
  const leyenda = document.createElement("legend");
  leyenda.textContent = "Decisión";
  grupo.appendChild(leyenda);
  for (const decision of DECISIONES) {
    const opcion = document.createElement("label");
    const boton = document.createElement("input");
    boton.type = "radio";
    boton.name = "registro-" + entrada.id + "-decision";
    boton.value = decision.id;
    boton.checked = valor === decision.id;
    boton.dataset.entrada = entrada.id;
    boton.dataset.campo = "decision";
    boton.addEventListener("change", guardarRegistro);
    opcion.appendChild(boton);
    opcion.appendChild(document.createTextNode(" " + decision.texto));
    grupo.appendChild(opcion);
  }
  return grupo;
}

// Las instrucciones y los títulos se escriben en lab.json y pueden llevar
// etiquetas sencillas como <code> o una lista. Por eso usan innerHTML.
function mostrarRegistro() {
  const seccion = document.getElementById("seccion-registro");
  if (!tieneRegistro()) {
    seccion.hidden = true;
    return;
  }
  document.getElementById("instrucciones-registro").innerHTML = laboratorio.registroIA.instrucciones || "";
  const contenedor = document.getElementById("entradas-registro");
  contenedor.innerHTML = "";
  const guardado = leerRegistro();
  for (const entrada of laboratorio.registroIA.entradas) {
    const ficha = document.createElement("section");
    ficha.className = "entrada-bitacora";
    ficha.setAttribute("aria-labelledby", "registro-" + entrada.id);
    const titulo = document.createElement("h3");
    titulo.id = "registro-" + entrada.id;
    titulo.innerHTML = entrada.titulo;
    ficha.appendChild(titulo);
    const campos = document.createElement("div");
    campos.className = "campos-bitacora";
    const datos = guardado.entradas[entrada.id] || {};
    for (const campo of CAMPOS_REGISTRO) {
      let elemento;
      if (campo.tipo === "decision") {
        elemento = crearCampoDecision(entrada, datos.decision);
      } else {
        elemento = crearCampoTexto("registro-" + entrada.id + "-" + campo.id, campo.etiqueta, campo.ayuda,
          datos[campo.id], guardarRegistro, campo.tipo);
        const cuadro = elemento.querySelector("input, textarea");
        cuadro.dataset.entrada = entrada.id;
        cuadro.dataset.campo = campo.id;
      }
      campos.appendChild(elemento);
    }
    ficha.appendChild(campos);
    contenedor.appendChild(ficha);
  }
  seccion.hidden = false;
}

function nombreRegistro() {
  return laboratorio.id + (proyecto ? "-" + proyecto.id : "") + "-registro-ia.html";
}

function armarArchivoRegistro() {
  const guardado = leerRegistro();
  let cuerpo = "";
  for (const entrada of laboratorio.registroIA.entradas) {
    const datos = guardado.entradas[entrada.id] || {};
    cuerpo += "  <section>\n    <h2>" + entrada.titulo + "</h2>\n    <dl>\n";
    for (const campo of CAMPOS_REGISTRO) {
      let valor = parrafoDescarga(datos[campo.id]);
      if (campo.tipo === "decision") {
        const decision = DECISIONES.find(function (d) {
          return d.id === datos.decision;
        });
        valor = decision ? decision.texto : "<em>(sin elegir)</em>";
      } else if (campo.tipo === "codigo" && datos[campo.id]) {
        valor = "<pre>" + escaparHTML(datos[campo.id]) + "</pre>";
      }
      cuerpo += "      <dt>" + campo.etiqueta + "</dt>\n      <dd>" + valor + "</dd>\n";
    }
    cuerpo += "    </dl>\n  </section>\n";
  }
  return armarPaginaDescarga("Registro de IA",
    "    section { margin-bottom: 24px; padding: 12px; border: 1px solid #767676; }\n" +
    "    h2 { margin-top: 0; }\n" +
    "    dt { font-weight: bold; margin-top: 8px; }\n" +
    "    dd { margin: 0 0 0 16px; }\n" +
    "    pre { white-space: pre-wrap; background-color: #f3f3f3; padding: 8px; }\n", cuerpo);
}

function descargarRegistro() {
  bajarArchivo(armarArchivoRegistro(), "text/html;charset=utf-8", nombreRegistro());
  document.getElementById("estado-registro").textContent =
    "Se descargó " + nombreRegistro() + ". Ábrelo con doble clic para verlo o imprimirlo.";
}


// ---------- Editor ----------

// ---------- Colores, números de línea y sangría ----------

// Vuelve a pintar los colores y los números de línea de un editor.
// Se llama cada vez que cambia el código.
function pintarEditor(cuadro) {
  const partes = cuadro.parentElement.parentElement;
  const capa = partes.querySelector(".capa-colores code");
  const numeros = partes.querySelector(".numeros-texto");

  // El salto de línea final hace que la última línea tenga altura,
  // igual que en el cuadro de texto.
  capa.innerHTML = resaltarCodigo(cuadro.value, cuadro.dataset.lenguaje) + "\n";

  const lineas = cuadro.value.split("\n").length;
  if (Number(numeros.dataset.lineas) !== lineas) {
    let texto = "";
    for (let numero = 1; numero <= lineas; numero = numero + 1) {
      texto = texto + numero + "\n";
    }
    numeros.textContent = texto;
    numeros.dataset.lineas = lineas;
  }
  seguirDesplazamiento(cuadro);
}

// Cuando el cuadro de texto se desplaza, los colores y los números
// se mueven lo mismo para quedar alineados.
function seguirDesplazamiento(cuadro) {
  const partes = cuadro.parentElement.parentElement;
  const capa = partes.querySelector(".capa-colores code");
  const numeros = partes.querySelector(".numeros-texto");
  capa.style.transform = "translate(" + (-cuadro.scrollLeft) + "px, " + (-cuadro.scrollTop) + "px)";
  numeros.style.transform = "translateY(" + (-cuadro.scrollTop) + "px)";
}

// Escribe un texto en lugar de lo seleccionado.
// execCommand permite deshacer con Ctrl + Z. Si el navegador
// no lo acepta, usamos setRangeText.
function escribirEnCursor(cuadro, texto) {
  const funciono = document.execCommand("insertText", false, texto);
  if (!funciono) {
    cuadro.setRangeText(texto, cuadro.selectionStart, cuadro.selectionEnd, "end");
    cuadro.dispatchEvent(new Event("input"));
  }
}

// Cambia la sangría de las líneas seleccionadas.
// mas = true agrega 2 espacios; mas = false quita hasta 2.
function cambiarSangria(cuadro, mas) {
  const codigo = cuadro.value;
  const inicioSeleccion = cuadro.selectionStart;
  let finSeleccion = cuadro.selectionEnd;
  const variasLineas = codigo.slice(inicioSeleccion, finSeleccion).includes("\n");

  // Tab sin seleccionar varias líneas: escribe 2 espacios donde está el cursor.
  if (mas && !variasLineas) {
    escribirEnCursor(cuadro, "  ");
    return;
  }

  // Si la selección termina justo al empezar una línea, esa línea no cuenta.
  if (variasLineas && codigo[finSeleccion - 1] === "\n") {
    finSeleccion = finSeleccion - 1;
  }
  const inicioLineas = codigo.lastIndexOf("\n", inicioSeleccion - 1) + 1;
  let finLineas = codigo.indexOf("\n", finSeleccion);
  if (finLineas === -1) {
    finLineas = codigo.length;
  }

  const lineas = codigo.slice(inicioLineas, finLineas).split("\n");
  const nuevas = lineas.map(function (linea) {
    if (mas) {
      return "  " + linea;
    }
    return linea.replace(/^ {1,2}/, "");
  });
  const texto = nuevas.join("\n");
  if (texto === lineas.join("\n")) {
    return;
  }

  // Cuánto se movió el inicio de la primera línea, para dejar el cursor bien.
  const cambioPrimera = nuevas[0].length - lineas[0].length;
  cuadro.setSelectionRange(inicioLineas, finLineas);
  escribirEnCursor(cuadro, texto);
  if (variasLineas) {
    cuadro.setSelectionRange(inicioLineas, inicioLineas + texto.length);
  } else {
    const cursor = Math.max(inicioLineas, inicioSeleccion + cambioPrimera);
    cuadro.setSelectionRange(cursor, cursor);
  }
}

// Tab y Mayús + Tab cambian la sangría, como en VS Code.
// Para no dejar atrapado a quien usa solo el teclado:
// después de Esc, la tecla Tab sale del editor como siempre.
function alPulsarTecla(evento) {
  const cuadro = evento.target;
  if (evento.key === "Escape") {
    cuadro.dataset.salir = "si";
    return;
  }
  // Mayús, Ctrl o Alt solos no cuentan como "otra tecla".
  if (["Shift", "Control", "Alt", "Meta"].includes(evento.key)) {
    return;
  }
  const saleDelEditor = cuadro.dataset.salir === "si";
  delete cuadro.dataset.salir;
  if (evento.key !== "Tab" || evento.ctrlKey || evento.altKey || evento.metaKey || saleDelEditor) {
    return;
  }
  evento.preventDefault();
  cambiarSangria(cuadro, !evento.shiftKey);
}

// Al salir del editor, Esc deja de tener efecto.
function alSalirDelEditor(evento) {
  delete evento.target.dataset.salir;
}


// El tipo de código de un archivo, según cómo termina su nombre.
// Sirve para elegir los colores del editor.
function lenguajeDe(nombre) {
  if (nombre.endsWith(".css")) {
    return "css";
  }
  if (nombre.endsWith(".js")) {
    return "js";
  }
  return "html";
}

// Crea un panel con su etiqueta y su editor para un archivo.
// El editor tiene tres partes: números de línea, la capa de
// colores y, encima, el cuadro de texto donde se escribe.
function crearPanel(archivo, posicion) {
  const panel = document.createElement("div");
  panel.className = "panel";
  panel.id = "panel-" + posicion;

  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = "codigo-" + posicion;
  etiqueta.textContent = "Código " + archivo.etiqueta + " (" + archivo.nombre + ")";

  const marco = document.createElement("div");
  marco.className = "marco-codigo";

  // aria-hidden: los lectores de pantalla leen solo el cuadro de texto.
  const numeros = document.createElement("div");
  numeros.className = "numeros";
  numeros.setAttribute("aria-hidden", "true");
  const numerosTexto = document.createElement("div");
  numerosTexto.className = "numeros-texto";
  numeros.appendChild(numerosTexto);

  const area = document.createElement("div");
  area.className = "area-codigo";
  const capa = document.createElement("pre");
  capa.className = "capa-colores";
  capa.setAttribute("aria-hidden", "true");
  capa.appendChild(document.createElement("code"));

  const cuadro = document.createElement("textarea");
  cuadro.id = "codigo-" + posicion;
  cuadro.className = "codigo";
  cuadro.dataset.lenguaje = lenguajeDe(archivo.nombre);
  cuadro.setAttribute("aria-describedby", "ayuda-teclado");
  // Apagamos el corrector y las mayúsculas automáticas:
  // en el código molestan.
  cuadro.spellcheck = false;
  cuadro.setAttribute("autocapitalize", "off");
  cuadro.setAttribute("autocomplete", "off");
  cuadro.setAttribute("autocorrect", "off");
  cuadro.setAttribute("wrap", "off");

  const guardado = leerGuardado(parteArchivo(archivo.nombre));
  cuadro.value = guardado !== null ? guardado : codigoInicial[archivo.nombre];

  // Los colores se pintan en cada tecla, para que no se atrasen.
  // Guardar y actualizar la vista previa espera un momento (alEscribir).
  cuadro.addEventListener("input", function () {
    pintarEditor(cuadro);
    alEscribir();
  });
  cuadro.addEventListener("scroll", function () {
    seguirDesplazamiento(cuadro);
  });
  cuadro.addEventListener("keydown", alPulsarTecla);
  cuadro.addEventListener("blur", alSalirDelEditor);

  area.appendChild(capa);
  area.appendChild(cuadro);
  marco.appendChild(numeros);
  marco.appendChild(area);
  panel.appendChild(etiqueta);
  panel.appendChild(marco);
  editores[archivo.nombre] = cuadro;
  pintarEditor(cuadro);
  return panel;
}

// Crea una pestaña por archivo. Solo se usa si hay más de un archivo.
function crearPestana(archivo, posicion) {
  const pestana = document.createElement("button");
  pestana.type = "button";
  pestana.id = "pestana-" + posicion;
  pestana.className = "pestana";
  pestana.textContent = archivo.etiqueta;
  pestana.setAttribute("role", "tab");
  pestana.setAttribute("aria-controls", "panel-" + posicion);
  pestana.addEventListener("click", function () {
    elegirPestana(posicion);
  });
  pestana.addEventListener("keydown", moverEntrePestanas);
  return pestana;
}

// Muestra el panel elegido y oculta los demás.
function elegirPestana(elegida) {
  const pestanas = document.querySelectorAll(".pestana");
  const paneles = document.querySelectorAll(".panel");
  for (let i = 0; i < pestanas.length; i = i + 1) {
    const activa = i === elegida;
    pestanas[i].setAttribute("aria-selected", activa ? "true" : "false");
    pestanas[i].tabIndex = activa ? 0 : -1;
    paneles[i].hidden = !activa;
  }
}

// Con el teclado: las flechas izquierda y derecha cambian de pestaña.
function moverEntrePestanas(evento) {
  const pestanas = document.querySelectorAll(".pestana");
  const actual = Array.from(pestanas).indexOf(evento.target);
  let nueva = actual;
  if (evento.key === "ArrowRight") {
    nueva = (actual + 1) % pestanas.length;
  } else if (evento.key === "ArrowLeft") {
    nueva = (actual - 1 + pestanas.length) % pestanas.length;
  } else if (evento.key === "Home") {
    nueva = 0;
  } else if (evento.key === "End") {
    nueva = pestanas.length - 1;
  } else {
    return;
  }
  evento.preventDefault();
  elegirPestana(nueva);
  pestanas[nueva].focus();
}

function mostrarEditor() {
  const contenedorPestanas = document.getElementById("pestanas");
  const contenedorPaneles = document.getElementById("paneles");
  const hayVariosArchivos = laboratorio.archivos.length > 1;

  // Si la persona cambió de proyecto, quitamos el editor anterior.
  contenedorPestanas.innerHTML = "";
  contenedorPaneles.innerHTML = "";
  editores = {};

  laboratorio.archivos.forEach(function (archivo, posicion) {
    const panel = crearPanel(archivo, posicion);
    contenedorPaneles.appendChild(panel);
    if (hayVariosArchivos) {
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "pestana-" + posicion);
      contenedorPestanas.appendChild(crearPestana(archivo, posicion));
    }
  });

  if (hayVariosArchivos) {
    contenedorPestanas.hidden = false;
    elegirPestana(0);
  }
}

// Cada vez que la persona escribe, esperamos un momento
// y luego guardamos y actualizamos la vista previa.
// Así no se recalcula todo en cada tecla.
function alEscribir() {
  clearTimeout(espera);
  espera = setTimeout(function () {
    espera = null;
    guardarCodigo();
    actualizarVistaPrevia();
  }, 300);
}

function guardarCodigo() {
  let todoBien = true;
  for (const archivo of laboratorio.archivos) {
    const cambio = guardar(parteArchivo(archivo.nombre), editores[archivo.nombre].value);
    todoBien = todoBien && cambio;
  }
  const estado = document.getElementById("estado-guardado");
  if (todoBien) {
    estado.textContent = "Tus cambios se guardan en este navegador.";
  } else {
    estado.textContent = "No se pudieron guardar tus cambios en este navegador. " +
      "Descarga tu trabajo para no perderlo.";
  }
}


// ---------- Vista previa ----------

function archivoPrincipal() {
  for (const archivo of laboratorio.archivos) {
    if (archivo.principal) {
      return archivo;
    }
  }
  return laboratorio.archivos[0];
}

// Los archivos JavaScript del laboratorio (por ejemplo app.js).
// Los labs 01 a 04 no tienen ninguno.
function archivosJS() {
  return laboratorio.archivos.filter(function (archivo) {
    return lenguajeDe(archivo.nombre) === "js";
  });
}

function tieneJS() {
  return archivosJS().length > 0;
}

// Arma la página completa a partir del HTML principal.
// Si hay archivos CSS, cambia su <link href="estilos.css">
// por una etiqueta <style> con el código que la persona escribió.
// Así la vista previa y la descarga quedan en un solo archivo.
// Los archivos JavaScript no se tocan aquí: ver conectarJS.
function armarPagina() {
  let pagina = editores[archivoPrincipal().nombre].value;

  for (const archivo of laboratorio.archivos) {
    if (archivo.nombre.endsWith(".css")) {
      const nombre = archivo.nombre.replaceAll(".", "\\.");
      const enlace = new RegExp("<link[^>]*href=[\"']?" + nombre + "[\"']?[^>]*>", "gi");
      const estilo = "<style>\n" + editores[archivo.nombre].value + "\n</style>";
      // Usamos una función para que los símbolos $ del CSS no se interpreten.
      pagina = pagina.replace(enlace, function () {
        return estilo;
      });
    }
  }
  return pagina;
}

// Solo para la pestaña nueva. Cada archivo JavaScript se guarda como un
// archivo temporal del navegador (una dirección blob:) y su
// <script src="app.js" defer> pasa a apuntar ahí. No lo copiamos dentro
// de la página porque un <script> con el código adentro no respeta defer:
// se ejecutaría antes de que exista el resto del HTML. Además, así los
// errores de la consola dicen la misma línea que el editor.
// Devuelve la página y las direcciones creadas, para liberarlas después.
function conectarJS(pagina) {
  const direcciones = [];
  if (tieneJS()) {
    pagina = agregarSimulacionDeEnvio(pagina, direcciones);
  }
  for (const archivo of archivosJS()) {
    const codigo = new Blob([editores[archivo.nombre].value], { type: "text/javascript;charset=utf-8" });
    const direccion = URL.createObjectURL(codigo);
    direcciones.push(direccion);
    const nombre = archivo.nombre.replaceAll(".", "\\.");
    const fuente = new RegExp("(<script[^>]*src=)[\"']?" + nombre + "[\"']?", "gi");
    pagina = pagina.replace(fuente, function (completo, inicio) {
      return inicio + '"' + direccion + '"';
    });
  }
  return { pagina: pagina, direcciones: direcciones };
}

// Este código NO se ejecuta en esta página: se copia a la pestaña nueva.
// Imita lo que pasa al enviar un formulario de verdad. Si el código de la
// persona no llamó a evento.preventDefault(), la página se recarga y se
// pierde lo que había cambiado, igual que con un archivo propio.
// Hace falta porque la pestaña nueva no puede enviar formularios
// (form-action 'none') y una dirección blob: no se puede pedir con los
// datos del formulario. El listener está en window: se ejecuta después de
// los listeners del formulario, cuando ya se sabe si llamaron a preventDefault.
function simularEnvioDeFormularios() {
  window.addEventListener("submit", function (evento) {
    if (evento.defaultPrevented) {
      return;
    }
    evento.preventDefault();
    console.info("El formulario se envió sin preventDefault(): la página se recarga.");
    location.reload();
  });
}

// Pone simularEnvioDeFormularios en un archivo temporal y lo conecta al
// inicio de <head>, antes del código de la persona.
function agregarSimulacionDeEnvio(pagina, direcciones) {
  const codigo = "(" + simularEnvioDeFormularios.toString() + ")();\n";
  const direccion = URL.createObjectURL(new Blob([codigo], { type: "text/javascript;charset=utf-8" }));
  direcciones.push(direccion);
  const etiqueta = '<script src="' + direccion + '" defer></script>';
  const inicioHead = /<head[^>]*>/i;
  if (inicioHead.test(pagina)) {
    return pagina.replace(inicioHead, function (inicio) {
      return inicio + etiqueta;
    });
  }
  return etiqueta + pagina;
}

// Los enlaces como href="#lista" deben moverse dentro de la vista previa.
// Esta etiqueta <base>, puesta dentro de <head>, evita que lleven a otra página.
function prepararVistaPrevia(pagina) {
  const base = '<base href="about:srcdoc">';
  const inicioHead = /<head[^>]*>/i;
  if (inicioHead.test(pagina)) {
    return pagina.replace(inicioHead, function (etiqueta) {
      return etiqueta + base;
    });
  }
  return base + pagina;
}

// Antes de cambiar de proyecto o abrir la pestaña nueva,
// guardamos lo que estaba pendiente.
function guardarPendiente() {
  if (espera !== null) {
    clearTimeout(espera);
    espera = null;
    guardarCodigo();
    actualizarVistaPrevia();
  }
}

function actualizarVistaPrevia() {
  const pagina = armarPagina();
  document.getElementById("vista-previa").srcdoc = prepararVistaPrevia(pagina);

  // El <title> no se ve dentro de la vista previa, así que lo mostramos arriba.
  const documento = new DOMParser().parseFromString(pagina, "text/html");
  const titulo = documento.title.trim();
  document.getElementById("titulo-pestana").textContent = titulo || "(sin título)";
}


// ---------- Botones ----------

function nombreDescarga() {
  if (proyecto) {
    return laboratorio.id + "-" + proyecto.id + "-mi-trabajo.html";
  }
  return laboratorio.id + "-mi-trabajo.html";
}

// Descarga un texto como archivo.
function bajarArchivo(texto, tipo, nombre) {
  const archivo = new Blob([texto], { type: tipo });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  // Esperamos un momento antes de liberar la memoria, para que la descarga empiece.
  setTimeout(function () {
    URL.revokeObjectURL(enlace.href);
  }, 10000);
}

function tipoDeArchivo(nombre) {
  const lenguaje = lenguajeDe(nombre);
  if (lenguaje === "css") {
    return "text/css;charset=utf-8";
  }
  if (lenguaje === "js") {
    return "text/javascript;charset=utf-8";
  }
  return "text/html;charset=utf-8";
}

// Sin JavaScript: un solo archivo HTML, con el CSS dentro de <style>.
// Con JavaScript: cada archivo por separado, igual que en el editor,
// porque el <script src="app.js" defer> necesita su archivo al lado.
// Los archivos salen uno tras otro; el navegador puede pedir permiso
// una vez para descargar varios archivos.
// Si el laboratorio tiene tabla de casos, se descarga además
// casos-de-prueba.html. Si tiene bitácora, también su archivo.
function descargarTrabajo() {
  const descargas = [];
  if (!tieneJS()) {
    descargas.push({ texto: armarPagina(), tipo: "text/html;charset=utf-8", nombre: nombreDescarga() });
  } else {
    for (const archivo of laboratorio.archivos) {
      descargas.push({ texto: editores[archivo.nombre].value, tipo: tipoDeArchivo(archivo.nombre), nombre: archivo.nombre });
    }
  }
  if (tieneCasos()) {
    descargas.push({ texto: armarArchivoCasos(), tipo: "text/html;charset=utf-8", nombre: "casos-de-prueba.html" });
  }
  if (tieneBitacora()) {
    descargas.push({ texto: armarArchivoBitacora(), tipo: "text/html;charset=utf-8", nombre: nombreBitacora() });
  }
  if (tieneHallazgos()) {
    descargas.push({ texto: armarArchivoHallazgos(), tipo: "text/html;charset=utf-8", nombre: nombreHallazgos() });
  }
  if (tieneRegistro()) {
    descargas.push({ texto: armarArchivoRegistro(), tipo: "text/html;charset=utf-8", nombre: nombreRegistro() });
  }
  descargas.forEach(function (descarga, posicion) {
    setTimeout(function () {
      bajarArchivo(descarga.texto, descarga.tipo, descarga.nombre);
    }, posicion * 400);
  });
  if (descargas.length > 1) {
    document.getElementById("estado-guardado").textContent =
      "Se descargan " + descargas.length + " archivos. Guárdalos juntos en una misma carpeta.";
  }
}

// La pestaña nueva no tiene la protección del cuadro de vista previa.
// Esta regla de seguridad, puesta al inicio de <head>, hace lo mismo:
// no deja ejecutar scripts ni enviar formularios.
// En los laboratorios con JavaScript solo deja ejecutar los archivos
// temporales (blob:) que arma conectarJS, es decir, el código del editor.
// Un <script> escrito dentro del HTML o un onclick siguen bloqueados.
function protegerPestana(pagina) {
  const scripts = tieneJS() ? "blob:" : "'none'";
  const regla = '<meta http-equiv="Content-Security-Policy" ' +
    'content="script-src ' + scripts + '; object-src \'none\'; form-action \'none\'">';
  const inicioHead = /<head[^>]*>/i;
  if (inicioHead.test(pagina)) {
    return pagina.replace(inicioHead, function (etiqueta) {
      return etiqueta + regla;
    });
  }
  return regla + pagina;
}

// Las direcciones temporales de la última pestaña nueva. Se liberan
// cuando se abre otra, no antes: así la persona puede recargar esa
// pestaña con F5 (por ejemplo, para probar localStorage).
let direccionesPestana = [];

// Abre en otra pestaña el código que está ahora en el editor,
// para usar el inspector y la consola del navegador con más espacio.
// Siempre usa la misma pestaña, así no se acumulan.
function abrirEnPestana() {
  guardarPendiente();
  const conJS = conectarJS(armarPagina());
  const pagina = protegerPestana(conJS.pagina);
  const archivo = new Blob([pagina], { type: "text/html;charset=utf-8" });
  const direccion = URL.createObjectURL(archivo);
  const pestana = window.open(direccion, "vista-previa-laboratorio");
  // La pestaña ya cambió a la página nueva: liberamos la anterior.
  for (const anterior of direccionesPestana) {
    URL.revokeObjectURL(anterior);
  }
  direccionesPestana = conJS.direcciones.concat([direccion]);
  const estado = document.getElementById("estado-pestana");
  if (pestana) {
    estado.textContent = "Tu página se abrió en otra pestaña. " +
      "Si cambias el código, vuelve a pulsar el botón para ver los cambios.";
  } else {
    estado.textContent = "El navegador no dejó abrir la pestaña nueva. " +
      "Revisa si bloqueó las ventanas emergentes de este sitio.";
  }
}

// Las partes que «Volver al código inicial» no borra, en una frase:
// «Las tareas marcadas, la tabla de casos y el registro de IA no cambian.»
function partesQueNoCambian() {
  const partes = ["las tareas marcadas"];
  if (tieneCasos()) {
    partes.push("la tabla de casos");
  }
  if (tieneBitacora()) {
    partes.push("la bitácora");
  }
  if (tieneHallazgos()) {
    partes.push("la tabla de hallazgos");
  }
  if (tieneRegistro()) {
    partes.push("el registro de IA");
  }
  let frase = partes[0];
  if (partes.length > 1) {
    frase = partes.slice(0, -1).join(", ") + " y " + partes[partes.length - 1];
  }
  return frase.charAt(0).toUpperCase() + frase.slice(1) + " no cambian.";
}

function reiniciarCodigo() {
  const seguro = confirm(
    "¿Volver al código inicial?\n\n" +
    "Se borrarán todos tus cambios en el código de este laboratorio. " + partesQueNoCambian());
  if (!seguro) {
    return;
  }
  for (const archivo of laboratorio.archivos) {
    editores[archivo.nombre].value = codigoInicial[archivo.nombre];
    pintarEditor(editores[archivo.nombre]);
    borrarGuardado(parteArchivo(archivo.nombre));
  }
  document.getElementById("estado-guardado").textContent = "Volviste al código inicial.";
  actualizarVistaPrevia();
}

function mostrarDescargas() {
  const lista = document.getElementById("lista-descargas");
  lista.innerHTML = "";
  for (const archivo of laboratorio.archivos) {
    const elemento = document.createElement("li");
    const enlace = document.createElement("a");
    enlace.href = carpetaInicio + archivo.nombre;
    enlace.download = archivo.nombre;
    enlace.textContent = "Descargar " + archivo.nombre;
    elemento.appendChild(enlace);
    lista.appendChild(elemento);
  }
}


// ---------- Página para depurar ----------
// Solo para laboratorios con "pagina" en lab.json (labs 11 a 15, 18 y 19).
// Esos laboratorios no usan el editor: la página con errores se abre
// como un sitio de verdad (inicio/index.html, sin cambios) y la carpeta
// se descarga como .zip para corregirla en el computador.
// Así Network ve un archivo que no existe, y Console y Sources muestran
// los nombres reales de los archivos (app.js, no una dirección blob:).

function tienePagina() {
  return Boolean(laboratorio.pagina);
}

// El lab 17 no tiene archivos: tampoco hay nada que mostrar en el editor.
function sinEditor() {
  return tienePagina() || laboratorio.archivos.length === 0;
}

// Nombre del .zip y de la carpeta que tiene adentro.
// Por ejemplo "11-errores-de-sintaxis" o "13-depurar-el-proyecto-eventos".
// Los labs 18 y 19 le ponen otro nombre con "carpeta" en "pagina".
function nombreZip() {
  if (laboratorio.pagina.carpeta) {
    return laboratorio.pagina.carpeta;
  }
  return laboratorio.id + (proyecto ? "-" + proyecto.id : "");
}

// Oculta lo que no se usa sin editor y muestra la sección de la página.
// Se hace una sola vez, al cargar el laboratorio.
function activarModoPagina() {
  document.querySelector(".lab-cuerpo").classList.add("modo-pagina");
  document.querySelector(".lab-cuerpo > .editor").hidden = true;
  document.querySelector(".lab-cuerpo > .vista").hidden = true;
  document.getElementById("seccion-descargas").hidden = true;
  document.getElementById("nota-editor").hidden = true;
  document.getElementById("seccion-pagina").hidden = !tienePagina();
  document.getElementById("columna-pagina").hidden = false;
}

// Pone el enlace y el nombre del .zip del proyecto elegido.
function mostrarPagina() {
  // Los labs 14 y 15 cambian el título y el texto del enlace: su página no es «con errores».
  document.getElementById("titulo-pagina").textContent = laboratorio.pagina.titulo || "La página para depurar";
  document.getElementById("enlace-pagina").firstChild.nodeValue = laboratorio.pagina.enlace || "Abrir la página con errores";
  document.getElementById("instrucciones-pagina").innerHTML = laboratorio.pagina.instrucciones || "";
  document.getElementById("enlace-pagina").href = carpetaInicio + archivoPrincipal().nombre;
  if (laboratorio.pagina.pasos) {
    document.getElementById("titulo-pasos").textContent = laboratorio.pagina.tituloPasos || "Para trabajar en tu computador";
    document.getElementById("pasos-pagina").innerHTML = "";
    for (const paso of laboratorio.pagina.pasos) {
      const elemento = document.createElement("li");
      elemento.innerHTML = paso;
      document.getElementById("pasos-pagina").appendChild(elemento);
    }
  } else {
    document.getElementById("nombre-zip").textContent = nombreZip() + ".zip";
  }
  document.getElementById("estado-zip").textContent = "";
}

// CRC-32: un número que resume el contenido de un archivo. El formato
// .zip lo pide para comprobar que el archivo llegó completo.
function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let vuelta = 0; vuelta < 8; vuelta++) {
      crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
    }
  }
  return (crc ^ -1) >>> 0;
}

// Arma un .zip sin comprimir (método «stored»), con una carpeta y los
// archivos adentro. No hace falta ninguna librería: el formato .zip es
// una cabecera antes de cada archivo, un índice al final y un cierre.
// Todos los números van en orden «little endian» (true en DataView).
function crearZip(carpetaZip, archivos) {
  const codificador = new TextEncoder();
  const ahora = new Date();
  const hora = (ahora.getHours() << 11) | (ahora.getMinutes() << 5) | Math.floor(ahora.getSeconds() / 2);
  const fecha = ((ahora.getFullYear() - 1980) << 9) | ((ahora.getMonth() + 1) << 5) | ahora.getDate();
  const partes = [];
  const indice = [];
  let posicion = 0;
  let tamanoIndice = 0;

  for (const archivo of archivos) {
    const nombre = codificador.encode(carpetaZip + "/" + archivo.nombre);
    const datos = codificador.encode(archivo.texto);
    const crc = crc32(datos);

    const cabecera = new DataView(new ArrayBuffer(30));
    cabecera.setUint32(0, 0x04034b50, true);   // firma de la cabecera
    cabecera.setUint16(4, 20, true);           // versión necesaria: 2.0
    cabecera.setUint16(6, 0x0800, true);       // nombres en UTF-8
    cabecera.setUint16(8, 0, true);            // sin comprimir
    cabecera.setUint16(10, hora, true);
    cabecera.setUint16(12, fecha, true);
    cabecera.setUint32(14, crc, true);
    cabecera.setUint32(18, datos.length, true);
    cabecera.setUint32(22, datos.length, true);
    cabecera.setUint16(26, nombre.length, true);
    cabecera.setUint16(28, 0, true);
    partes.push(cabecera, nombre, datos);

    const entrada = new DataView(new ArrayBuffer(46));
    entrada.setUint32(0, 0x02014b50, true);    // firma del índice
    entrada.setUint16(4, 20, true);
    entrada.setUint16(6, 20, true);
    entrada.setUint16(8, 0x0800, true);
    entrada.setUint16(10, 0, true);
    entrada.setUint16(12, hora, true);
    entrada.setUint16(14, fecha, true);
    entrada.setUint32(16, crc, true);
    entrada.setUint32(20, datos.length, true);
    entrada.setUint32(24, datos.length, true);
    entrada.setUint16(28, nombre.length, true);
    entrada.setUint32(42, posicion, true);     // dónde empieza su cabecera
    indice.push(entrada, nombre);
    tamanoIndice += 46 + nombre.length;

    posicion += 30 + nombre.length + datos.length;
  }

  const cierre = new DataView(new ArrayBuffer(22));
  cierre.setUint32(0, 0x06054b50, true);       // firma del cierre
  cierre.setUint16(8, archivos.length, true);
  cierre.setUint16(10, archivos.length, true);
  cierre.setUint32(12, tamanoIndice, true);
  cierre.setUint32(16, posicion, true);        // dónde empieza el índice
  return new Blob(partes.concat(indice, [cierre]), { type: "application/zip" });
}

// Descarga la carpeta con los archivos de inicio, tal como están
// publicados (codigoInicial), sin cambios.
function descargarZip() {
  const archivos = laboratorio.archivos.map(function (archivo) {
    return { nombre: archivo.nombre, texto: codigoInicial[archivo.nombre] };
  });
  const zip = crearZip(nombreZip(), archivos);
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(zip);
  enlace.download = nombreZip() + ".zip";
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(function () {
    URL.revokeObjectURL(enlace.href);
  }, 10000);
  document.getElementById("estado-zip").textContent =
    "Se descargó " + nombreZip() + ".zip. Extrae la carpeta antes de abrir index.html.";
}


// ---------- Elegir proyecto ----------
// Solo para laboratorios con "proyectos" en lab.json.

function buscarProyecto(id) {
  for (const opcion of laboratorio.proyectos.opciones) {
    if (opcion.id === id) {
      return opcion;
    }
  }
  return null;
}

// Crea una opción: botón redondo, título y descripción.
function crearOpcion(opcion) {
  const caja = document.createElement("div");
  caja.className = "opcion";

  const boton = document.createElement("input");
  boton.type = "radio";
  boton.name = "proyecto";
  boton.id = "proyecto-" + opcion.id;
  boton.value = opcion.id;
  boton.required = true;

  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = boton.id;
  const titulo = document.createElement("strong");
  titulo.textContent = opcion.titulo;
  etiqueta.appendChild(titulo);
  if (opcion.descripcion) {
    const descripcion = document.createElement("span");
    descripcion.textContent = opcion.descripcion;
    etiqueta.appendChild(descripcion);
  }

  caja.appendChild(boton);
  caja.appendChild(etiqueta);
  return caja;
}

function prepararEleccion() {
  const contenedor = document.getElementById("opciones-proyecto");
  for (const opcion of laboratorio.proyectos.opciones) {
    contenedor.appendChild(crearOpcion(opcion));
  }
  document.getElementById("form-eleccion").addEventListener("submit", function (evento) {
    // Este formulario no se envía a ningún lado: solo leemos la opción marcada.
    evento.preventDefault();
    const marcada = document.querySelector("input[name=proyecto]:checked");
    if (marcada) {
      elegirProyecto(marcada.value);
    }
  });
  document.getElementById("boton-cancelar-eleccion").addEventListener("click", function () {
    mostrarTrabajo();
    document.getElementById("boton-cambiar-proyecto").focus();
  });
  document.getElementById("boton-cambiar-proyecto").addEventListener("click", mostrarEleccion);
}

// Muestra la lista de proyectos y oculta el editor.
// Al cargar la página no movemos el foco; al pulsar "Cambiar de proyecto", sí.
function mostrarEleccion(moverFoco) {
  guardarPendiente();
  for (const boton of document.querySelectorAll("input[name=proyecto]")) {
    boton.checked = proyecto !== null && boton.value === proyecto.id;
  }
  // "Seguir con el proyecto actual" solo tiene sentido si ya hay uno.
  document.getElementById("boton-cancelar-eleccion").hidden = proyecto === null;
  document.getElementById("proyecto-actual").hidden = true;
  document.getElementById("area-trabajo").hidden = true;
  document.getElementById("eleccion-proyecto").hidden = false;
  if (moverFoco !== false) {
    document.getElementById("titulo-eleccion").focus();
  }
}

// Oculta la lista de proyectos y muestra el editor.
function mostrarTrabajo() {
  document.getElementById("eleccion-proyecto").hidden = true;
  document.getElementById("proyecto-actual").hidden = false;
  document.getElementById("area-trabajo").hidden = false;
}

async function elegirProyecto(id) {
  const elegido = buscarProyecto(id);
  if (!elegido) {
    mostrarEleccion();
    return;
  }
  const veniaDeLaLista = !document.getElementById("eleccion-proyecto").hidden;
  try {
    await cargarArchivos(carpeta + "inicio/" + elegido.id + "/");
  } catch (error) {
    console.error(error);
    mostrarError("No se pudieron cargar los archivos del proyecto «" + elegido.titulo + "». " +
      "Prueba con otro proyecto o recarga la página.");
    return;
  }
  proyecto = elegido;
  guardarProyecto(elegido.id);
  document.getElementById("nombre-proyecto").textContent = elegido.titulo;
  document.getElementById("aviso-error").hidden = true;
  document.getElementById("estado-guardado").textContent = "";
  document.getElementById("estado-pestana").textContent = "";
  prepararTrabajo();
  mostrarTrabajo();
  // Si la persona eligió en la lista, llevamos el foco al proyecto elegido.
  if (veniaDeLaLista) {
    document.getElementById("proyecto-actual").focus();
  }
}


// ---------- Cargar todo ----------

function mostrarError(mensaje) {
  const aviso = document.getElementById("aviso-error");
  aviso.textContent = mensaje;
  aviso.hidden = false;
}

async function leerArchivo(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error("No se encontró " + ruta);
  }
  return respuesta.text();
}

// Lee los archivos de inicio de una carpeta. Si falta uno,
// no cambia nada de lo que ya estaba cargado.
async function cargarArchivos(ruta) {
  const leidos = {};
  for (const archivo of laboratorio.archivos) {
    leidos[archivo.nombre] = await leerArchivo(ruta + archivo.nombre);
  }
  carpetaInicio = ruta;
  codigoInicial = leidos;
}

// Arma el editor, las descargas y la vista previa.
function prepararTrabajo() {
  // Sin editor: solo el enlace a la página y el .zip, si los hay.
  if (sinEditor()) {
    if (tienePagina()) {
      mostrarPagina();
    }
    return;
  }
  // El cuadro «Resultado» no ejecuta JavaScript: lo avisamos en los labs que lo usan.
  document.getElementById("aviso-js").hidden = !tieneJS();
  mostrarEditor();
  mostrarDescargas();
  actualizarVistaPrevia();
}

async function cargarLaboratorio() {
  const parametros = new URLSearchParams(window.location.search);
  const nombreCarpeta = parametros.get("lab");

  // Solo aceptamos nombres de carpeta con letras, números, - y _
  if (!nombreCarpeta || !/^[a-z0-9_-]+$/i.test(nombreCarpeta)) {
    mostrarError("No se indicó qué laboratorio abrir. Vuelve a la lista y elige uno.");
    return;
  }
  carpeta = "labs/" + nombreCarpeta + "/";

  try {
    laboratorio = JSON.parse(await leerArchivo(carpeta + "lab.json"));
    // Sin proyectos, los archivos de inicio están directo en inicio/.
    if (!laboratorio.proyectos) {
      await cargarArchivos(carpeta + "inicio/");
    }
  } catch (error) {
    console.error(error);
    mostrarError("No se pudo cargar este laboratorio. Vuelve a la lista y elige otro. " +
      "Si abriste el archivo con doble clic, usa un servidor local como explica el README.md.");
    return;
  }

  mostrarDatos();
  mostrarTareas();
  mostrarSistemas();
  mostrarSimulador();
  mostrarAyuda();
  mostrarEvidencia();
  mostrarCasos();
  mostrarHallazgos();
  mostrarBitacora();
  mostrarRegistro();
  if (sinEditor()) {
    activarModoPagina();
  }

  document.getElementById("boton-zip").addEventListener("click", descargarZip);
  document.getElementById("boton-bitacora").addEventListener("click", descargarBitacora);
  document.getElementById("boton-agregar-hallazgo").addEventListener("click", agregarHallazgo);
  document.getElementById("boton-hallazgos").addEventListener("click", descargarHallazgos);
  document.getElementById("boton-registro").addEventListener("click", descargarRegistro);
  document.getElementById("boton-evidencia").addEventListener("click", descargarEvidencia);
  document.getElementById("boton-descargar").addEventListener("click", descargarTrabajo);
  document.getElementById("boton-reiniciar").addEventListener("click", reiniciarCodigo);
  document.getElementById("boton-pestana").addEventListener("click", abrirEnPestana);
  document.getElementById("boton-tareas").addEventListener("click", alternarTareas);
  mostrarPanelTareas(true);
  document.getElementById("laboratorio").hidden = false;

  if (!laboratorio.proyectos) {
    prepararTrabajo();
    return;
  }

  // Laboratorio con varios proyectos: si ya hay uno elegido, lo abrimos.
  // Si no, mostramos la lista para elegir.
  prepararEleccion();
  const guardado = leerProyectoGuardado();
  if (guardado && buscarProyecto(guardado)) {
    await elegirProyecto(guardado);
  }
  if (proyecto === null) {
    mostrarEleccion(false);
  }
}

cargarLaboratorio();
