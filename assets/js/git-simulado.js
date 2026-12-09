// ============================================================
// GIT SIMULADO
// El "motor" del simulador: recibe un comando escrito, cambia el
// estado y devuelve las líneas que se muestran en la terminal.
// No toca la página: de eso se encarga simulador-git.js.
//
// No es Git real. Imita lo esencial de pocos comandos, para que
// quien no pueda instalar Git practique los labs 18 y 19.
//
// Los mensajes de Git van en inglés, como en Git Bash. Los que
// agrega el simulador van en español y empiezan con "Simulador:".
//
// El estado es un objeto sencillo, que se guarda como JSON:
//   ruta:     la carpeta donde está la terminal
//   archivos: la carpeta de trabajo, { nombre: texto }
//   repo:     null antes de git init. Después:
//     rama:    el nombre de la rama actual
//     ramas:   { nombre de la rama: id de su último commit }
//     commits: { id: { id, orden, padres, mensaje, fecha, rama, archivos } }
//     staging: { nombre: texto }, lo que tendrá el próximo commit
// ============================================================


// ---------- Datos fijos ----------

const CASA = "/home/practica";
const CARPETA_REPO = CASA + "/Downloads/lista-de-lectura";

// Las únicas carpetas que existen en el simulador.
const CARPETAS = ["/", "/home", CASA, CASA + "/Downloads", CARPETA_REPO];

const PERSONA = { nombre: "Persona de Práctica", correo: "practica@ejemplo.com" };

// Lo que acepta el simulador, en el orden en que se enseña.
const COMANDOS = [
  { comando: "pwd", para: "Ver en qué carpeta estoy" },
  { comando: "ls", para: "Ver qué hay en esta carpeta" },
  { comando: "cd carpeta", para: "Entrar en una carpeta. Con cd .. se sale" },
  { comando: "cat archivo", para: "Ver el contenido de un archivo" },
  { comando: "git --version", para: "Ver la versión de Git" },
  { comando: "git config user.name", para: "Ver el nombre configurado" },
  { comando: "git config user.email", para: "Ver el correo configurado" },
  { comando: "git init", para: "Iniciar un repositorio en esta carpeta" },
  { comando: "git status", para: "Ver en qué estado está cada archivo" },
  { comando: "git add archivo", para: "Preparar un archivo. Con git add . se preparan todos" },
  { comando: "git commit -m \"mensaje\"", para: "Registrar una versión con lo preparado" },
  { comando: "git diff", para: "Ver los cambios que todavía no preparé" },
  { comando: "git log --oneline", para: "Ver la historia, un commit por línea" },
  { comando: "git log --oneline --graph", para: "Ver la historia con el dibujo de las ramas" },
  { comando: "git show", para: "Ver el último commit y sus cambios" },
  { comando: "git restore archivo", para: "Descartar los cambios de un archivo" },
  { comando: "git branch", para: "Ver las ramas" },
  { comando: "git branch nombre", para: "Crear una rama" },
  { comando: "git switch nombre", para: "Cambiarme a una rama" },
  { comando: "git merge nombre", para: "Integrar una rama en la rama actual" }
];

const SUBCOMANDOS = ["init", "status", "add", "commit", "diff", "log", "show", "restore", "branch", "switch", "merge", "config"];

// Comandos que sí existen en Git, pero que el simulador no tiene.
const GIT_NO_INCLUIDOS = ["checkout", "push", "pull", "fetch", "clone", "remote", "stash", "rebase", "reset",
  "revert", "rm", "mv", "tag", "help", "clean", "blame", "cherry-pick", "reflog", "grep", "bisect", "worktree"];


// ---------- Líneas de respuesta ----------
// Cada línea tiene un texto y un tipo. El tipo solo sirve para el
// color; el texto siempre se entiende sin él.

function linea(texto, tipo) {
  return { texto: texto, tipo: tipo || "normal" };
}

function error(texto) {
  return texto.split("\n").map(function (parte) {
    return linea(parte, "error");
  });
}

function aviso(texto) {
  return [linea("Simulador: " + texto, "simulador")];
}


// ---------- Estado ----------

// archivos: { nombre: texto }, los del repositorio de práctica.
function crearEstado(archivos) {
  return { ruta: CASA, archivos: Object.assign({}, archivos), repo: null };
}

function nombresEnOrden(archivos) {
  return Object.keys(archivos).sort();
}

function ultimoCommit(repo, rama) {
  return repo.commits[repo.ramas[rama || repo.rama]] || null;
}

// Los archivos del último commit, o ninguno si todavía no hay commits.
function archivosDelCommit(commit) {
  return commit ? commit.archivos : {};
}

// Un identificador de 40 letras y números, parecido a los de Git.
// No es el cálculo de Git (SHA-1): solo tiene que ser distinto cada vez.
function crearId(texto) {
  let id = "";
  for (let parte = 0; parte < 5; parte = parte + 1) {
    let numero = 2166136261 + parte * 977;
    for (let i = 0; i < texto.length; i = i + 1) {
      numero = Math.imul(numero ^ texto.charCodeAt(i), 16777619);
      numero = numero ^ (numero >>> 13);
    }
    id = id + (numero >>> 0).toString(16).padStart(8, "0");
  }
  return id;
}

function corto(id) {
  return id.slice(0, 7);
}


// ---------- Archivos ignorados ----------
// Entiende lo más común de .gitignore: un nombre por línea, el
// asterisco (*.txt) y los comentarios con #.

function estaIgnorado(estado, nombre) {
  const reglas = (estado.archivos[".gitignore"] || "").split("\n");
  return reglas.some(function (regla) {
    const limpia = regla.trim().replace(/^\//, "");
    if (limpia === "" || limpia.startsWith("#")) {
      return false;
    }
    const patron = limpia.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*");
    return new RegExp("^" + patron + "$").test(nombre);
  });
}

// Compara la carpeta de trabajo, el staging y el último commit.
// Lo usan git status, git commit y el esquema de las tres zonas.
function revisarEstado(estado) {
  const repo = estado.repo;
  const resumen = { preparados: [], modificados: [], sinSeguimiento: [], ignorados: [] };
  if (!repo) {
    return resumen;
  }
  const registrados = archivosDelCommit(ultimoCommit(repo));
  for (const nombre of nombresEnOrden(repo.staging)) {
    if (!(nombre in registrados)) {
      resumen.preparados.push({ nombre: nombre, cambio: "new file" });
    } else if (registrados[nombre] !== repo.staging[nombre]) {
      resumen.preparados.push({ nombre: nombre, cambio: "modified" });
    }
    if (estado.archivos[nombre] !== repo.staging[nombre]) {
      resumen.modificados.push(nombre);
    }
  }
  for (const nombre of nombresEnOrden(estado.archivos)) {
    if (!(nombre in repo.staging)) {
      (estaIgnorado(estado, nombre) ? resumen.ignorados : resumen.sinSeguimiento).push(nombre);
    }
  }
  return resumen;
}


// ---------- Comparar dos textos (git diff) ----------

// Divide un texto en líneas. Si la última no termina en salto de línea,
// la marca con \0: así Git distingue "hola" de "hola" + Enter.
function dividirLineas(texto) {
  if (texto === "") {
    return [];
  }
  const lineas = texto.split("\n");
  if (lineas[lineas.length - 1] === "") {
    lineas.pop();
  } else {
    lineas[lineas.length - 1] += "\0";
  }
  return lineas;
}

// Devuelve las líneas de los dos textos en orden, cada una con su signo:
// " " si está en los dos, "-" si solo está en el de antes y "+" si solo
// está en el de después. Busca la secuencia común más larga.
function compararLineas(antes, despues) {
  const a = dividirLineas(antes);
  const b = dividirLineas(despues);
  // comunes[i][j]: cuántas líneas en común hay desde a[i] y b[j] hasta el final.
  const comunes = [];
  for (let i = a.length; i >= 0; i = i - 1) {
    comunes[i] = new Array(b.length + 1).fill(0);
    for (let j = b.length - 1; j >= 0 && i < a.length; j = j - 1) {
      comunes[i][j] = a[i] === b[j] ? comunes[i + 1][j + 1] + 1 : Math.max(comunes[i + 1][j], comunes[i][j + 1]);
    }
  }
  const cambios = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      cambios.push({ signo: " ", texto: a[i] });
      i = i + 1;
      j = j + 1;
    } else if (i < a.length && (j === b.length || comunes[i + 1][j] >= comunes[i][j + 1])) {
      cambios.push({ signo: "-", texto: a[i] });
      i = i + 1;
    } else {
      cambios.push({ signo: "+", texto: b[j] });
      j = j + 1;
    }
  }
  return cambios;
}

function contarCambios(antes, despues) {
  const cambios = compararLineas(antes, despues);
  return {
    mas: cambios.filter(function (cambio) { return cambio.signo === "+"; }).length,
    menos: cambios.filter(function (cambio) { return cambio.signo === "-"; }).length
  };
}

// El diff de un archivo, con 3 líneas de contexto, como lo muestra Git.
// antes es null si el archivo es nuevo.
function mostrarDiff(nombre, antes, despues) {
  const salida = [linea("diff --git a/" + nombre + " b/" + nombre, "titulo")];
  if (antes === null) {
    salida.push(linea("new file mode 100644", "titulo"));
  }
  const idAntes = antes === null ? "0000000" : corto(crearId(antes));
  salida.push(linea("index " + idAntes + ".." + corto(crearId(despues)) + (antes === null ? "" : " 100644"), "titulo"));
  const cambios = compararLineas(antes || "", despues);
  if (cambios.length === 0) {
    return salida;
  }
  salida.push(linea(antes === null ? "--- /dev/null" : "--- a/" + nombre, "titulo"));
  salida.push(linea("+++ b/" + nombre, "titulo"));

  // Agrupa los cambios cercanos en tramos: cada tramo empieza con @@.
  const tramos = [];
  cambios.forEach(function (cambio, posicion) {
    if (cambio.signo === " ") {
      return;
    }
    const desde = Math.max(0, posicion - 3);
    const hasta = Math.min(cambios.length, posicion + 4);
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && desde <= ultimo.hasta) {
      ultimo.hasta = hasta;
    } else {
      tramos.push({ desde: desde, hasta: hasta });
    }
  });

  for (const tramo of tramos) {
    const previas = cambios.slice(0, tramo.desde);
    const parte = cambios.slice(tramo.desde, tramo.hasta);
    const rango = function (signo) {
      const esDeEsteLado = function (cambio) { return cambio.signo === " " || cambio.signo === signo; };
      const cuantas = parte.filter(esDeEsteLado).length;
      const inicio = previas.filter(esDeEsteLado).length + (cuantas === 0 ? 0 : 1);
      return signo + inicio + (cuantas === 1 ? "" : "," + cuantas);
    };
    // Después de @@, Git muestra la última línea anterior que empieza con una letra.
    const titulos = previas.filter(function (cambio) {
      return cambio.signo !== "+" && /^[A-Za-z_$]/.test(cambio.texto);
    });
    const titulo = titulos.length ? " " + titulos[titulos.length - 1].texto.slice(0, 80).trimEnd() : "";
    salida.push(linea("@@ " + rango("-") + " " + rango("+") + " @@" + titulo, "tramo"));
    for (const cambio of parte) {
      const tipo = { "+": "agregada", "-": "quitada", " ": "normal" }[cambio.signo];
      salida.push(linea(cambio.signo + cambio.texto.replace("\0", ""), tipo));
      if (cambio.texto.endsWith("\0")) {
        salida.push(linea("\\ No newline at end of file"));
      }
    }
  }
  return salida;
}

// Los archivos que cambian entre dos commits.
function archivosDistintos(antes, despues) {
  return nombresEnOrden(Object.assign({}, antes, despues)).filter(function (nombre) {
    return antes[nombre] !== despues[nombre];
  });
}

// "1 file changed, 1 insertion(+), 1 deletion(-)" y los archivos nuevos.
// Con detalle, antes va una línea por archivo, como en git merge.
function resumirCambios(antes, despues, conDetalle) {
  const salida = [];
  const nombres = archivosDistintos(antes, despues);
  let mas = 0;
  let menos = 0;
  const cuentas = nombres.map(function (nombre) {
    const cuenta = contarCambios(antes[nombre] || "", despues[nombre] || "");
    mas = mas + cuenta.mas;
    menos = menos + cuenta.menos;
    return cuenta;
  });
  if (conDetalle) {
    const ancho = Math.max.apply(null, nombres.map(function (nombre) { return nombre.length; }));
    const anchoNumero = Math.max.apply(null, cuentas.map(function (c) { return String(c.mas + c.menos).length; }));
    nombres.forEach(function (nombre, posicion) {
      const cuenta = cuentas[posicion];
      salida.push(linea(" " + nombre.padEnd(ancho) + " | " +
        String(cuenta.mas + cuenta.menos).padStart(anchoNumero) + " " +
        "+".repeat(Math.min(cuenta.mas, 30)) + "-".repeat(Math.min(cuenta.menos, 30))));
    });
  }
  const plural = function (cantidad, palabra, signo) {
    return cantidad + " " + palabra + (cantidad === 1 ? "" : "s") + signo;
  };
  let total = " " + nombres.length + (nombres.length === 1 ? " file changed" : " files changed");
  if (mas > 0 || menos === 0) {
    total = total + ", " + plural(mas, "insertion", "(+)");
  }
  if (menos > 0 || mas === 0) {
    total = total + ", " + plural(menos, "deletion", "(-)");
  }
  salida.push(linea(total));
  for (const nombre of nombres) {
    if (!(nombre in antes)) {
      salida.push(linea(" create mode 100644 " + nombre));
    }
  }
  return salida;
}


// ---------- Leer lo que escribió la persona ----------

// Separa un comando en palabras. Lo que va entre comillas es una sola.
function separarPalabras(texto) {
  const palabras = [];
  let actual = null;
  let comilla = "";
  for (const letra of texto) {
    if (comilla) {
      if (letra === comilla) {
        comilla = "";
      } else {
        actual = actual + letra;
      }
    } else if (letra === "\"" || letra === "'") {
      comilla = letra;
      actual = actual || "";
    } else if (/\s/.test(letra)) {
      if (actual !== null) {
        palabras.push(actual);
        actual = null;
      }
    } else if (/[“”«»]/.test(letra)) {
      return { problema: "usa comillas rectas, así: \" \". Las comillas “ ” y « » no sirven en la terminal." };
    } else if (/[;|&<>]/.test(letra)) {
      return { problema: "escribe un solo comando a la vez, sin «" + letra + "». Para cambiar un archivo, usa el editor." };
    } else {
      actual = (actual || "") + letra;
    }
  }
  if (comilla) {
    return { problema: "falta cerrar las comillas. Escribe el comando otra vez, con comillas al principio y al final del mensaje." };
  }
  if (actual !== null) {
    palabras.push(actual);
  }
  return { palabras: palabras };
}

// Cuántas letras hay que cambiar para pasar de una palabra a otra.
function distancia(a, b) {
  let fila = Array.from({ length: b.length + 1 }, function (nada, j) { return j; });
  for (let i = 1; i <= a.length; i = i + 1) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j = j + 1) {
      nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    fila = nueva;
  }
  return fila[b.length];
}

function masParecido(palabra, opciones) {
  const cercanas = opciones.filter(function (opcion) { return distancia(palabra, opcion) <= 2; });
  cercanas.sort(function (a, b) { return distancia(palabra, a) - distancia(palabra, b); });
  return cercanas[0] || "";
}

// Ejecuta una línea. Cambia el estado y devuelve las líneas de la respuesta.
function ejecutarComando(estado, texto) {
  // Si alguien copia una pista con el signo $, no estorba.
  const limpio = texto.trim().replace(/^\$\s+/, "");
  if (limpio === "") {
    return [];
  }
  const leido = separarPalabras(limpio);
  if (leido.problema) {
    return aviso(leido.problema);
  }
  const palabras = leido.palabras;
  const resto = palabras.slice(1);
  switch (palabras[0]) {
    case "pwd": return [linea(estado.ruta)];
    case "ls": return listar(estado, resto);
    case "cd": return cambiarCarpeta(estado, resto);
    case "cat": return mostrarArchivo(estado, resto);
    case "git": return ejecutarGit(estado, resto);
  }
  const salida = error("bash: " + palabras[0] + ": command not found");
  if (["mkdir", "touch", "echo", "rm", "cp", "mv", "nano", "code", "clear", "sudo"].includes(palabras[0])) {
    return aviso("«" + palabras[0] + "» existe en una terminal real, pero no en este simulador. " +
      "Para crear o cambiar un archivo, usa el editor de esta página.");
  }
  const parecido = masParecido(palabras[0], ["pwd", "ls", "cd", "cat", "git"]);
  return salida.concat(aviso(parecido
    ? "¿quisiste decir «" + parecido + "»?"
    : "no conozco ese comando. Mira la lista «Comandos que puedes usar»."));
}


// ---------- Comandos de la terminal ----------

// Convierte lo que se escribe después de cd en una ruta completa.
function resolverRuta(ruta, destino) {
  let completa = destino;
  if (destino === "~" || destino.startsWith("~/")) {
    completa = CASA + destino.slice(1);
  } else if (!destino.startsWith("/")) {
    completa = ruta + "/" + destino;
  }
  const partes = [];
  for (const parte of completa.split("/")) {
    if (parte === "..") {
      partes.pop();
    } else if (parte !== "" && parte !== ".") {
      partes.push(parte);
    }
  }
  return "/" + partes.join("/");
}

function listar(estado, resto) {
  if (resto.length > 0) {
    return aviso("aquí «ls» se usa solo, sin nada más.");
  }
  if (estado.ruta === CARPETA_REPO) {
    // Los nombres que empiezan con punto están ocultos, como en una terminal real.
    const visibles = nombresEnOrden(estado.archivos).filter(function (nombre) { return !nombre.startsWith("."); });
    return [linea(visibles.join("  "))];
  }
  const base = estado.ruta === "/" ? "/" : estado.ruta + "/";
  const hijas = CARPETAS.filter(function (carpeta) {
    return carpeta !== "/" && carpeta.startsWith(base) && !carpeta.slice(base.length).includes("/");
  });
  return [linea(hijas.map(function (carpeta) { return carpeta.slice(base.length) + "/"; }).join("  "))];
}

function cambiarCarpeta(estado, resto) {
  if (resto.length > 1) {
    return error("bash: cd: too many arguments")
      .concat(aviso("si el nombre de la carpeta tiene espacios, escríbelo entre comillas."));
  }
  const destino = resto[0] || "~";
  const ruta = resolverRuta(estado.ruta, destino);
  if (CARPETAS.includes(ruta)) {
    estado.ruta = ruta;
    return [];
  }
  if (estado.ruta === CARPETA_REPO && destino in estado.archivos) {
    return error("bash: cd: " + destino + ": Not a directory")
      .concat(aviso("«" + destino + "» es un archivo. Para verlo, escribe: cat " + destino));
  }
  return error("bash: cd: " + destino + ": No such file or directory")
    .concat(aviso("escribe «ls» para ver qué carpetas hay aquí."));
}

function mostrarArchivo(estado, resto) {
  if (resto.length !== 1) {
    return aviso("escribe un solo nombre de archivo, por ejemplo: cat index.html");
  }
  const nombre = resto[0];
  if (estado.ruta === CARPETA_REPO && nombre in estado.archivos) {
    return estado.archivos[nombre].replace(/\n$/, "").split("\n").map(function (texto) { return linea(texto); });
  }
  if (CARPETAS.includes(resolverRuta(estado.ruta, nombre))) {
    return error("cat: " + nombre + ": Is a directory");
  }
  return error("cat: " + nombre + ": No such file or directory");
}


// ---------- Comandos de Git ----------

function ejecutarGit(estado, palabras) {
  const sub = palabras[0];
  const resto = palabras.slice(1);
  if (sub === undefined) {
    return aviso("escribe qué quieres hacer, por ejemplo: git status");
  }
  if (sub === "--version") {
    return [linea("git version 2.x (simulador)")];
  }
  if (sub === "checkout") {
    return aviso("git checkout no está en este simulador. Para cambiar de rama usa «git switch nombre». " +
      "Para descartar los cambios de un archivo usa «git restore archivo».");
  }
  if (GIT_NO_INCLUIDOS.includes(sub) || sub.startsWith("-")) {
    return aviso("«git " + sub + "» no está en este simulador. Mira la lista «Comandos que puedes usar».");
  }
  if (!SUBCOMANDOS.includes(sub)) {
    const parecido = masParecido(sub, SUBCOMANDOS);
    return error("git: '" + sub + "' is not a git command. See 'git --help'.").concat(aviso(parecido
      ? "¿quisiste decir «git " + parecido + "»?"
      : "mira la lista «Comandos que puedes usar»."));
  }
  if (sub === "config") {
    return gitConfig(resto);
  }
  if (sub === "init") {
    return gitInit(estado, resto);
  }
  if (!estado.repo || estado.ruta !== CARPETA_REPO) {
    return error("fatal: not a git repository (or any of the parent directories): .git").concat(aviso(
      estado.ruta !== CARPETA_REPO
        ? "no estás en la carpeta del repositorio. Escribe «pwd» para ver dónde estás."
        : "esta carpeta todavía no es un repositorio. Empieza con «git init»."));
  }
  switch (sub) {
    case "status": return sinOpciones(resto, "git status") || gitStatus(estado);
    case "add": return gitAdd(estado, resto);
    case "commit": return gitCommit(estado, resto);
    case "diff": return sinOpciones(resto, "git diff") || gitDiff(estado);
    case "log": return gitLog(estado, resto);
    case "show": return sinOpciones(resto, "git show") || gitShow(estado);
    case "restore": return gitRestore(estado, resto);
    case "branch": return gitBranch(estado, resto);
    case "switch": return gitSwitch(estado, resto);
    case "merge": return gitMerge(estado, resto);
  }
  return [];
}

// Para los comandos que aquí se usan solos. Devuelve null si está bien.
function sinOpciones(resto, comando) {
  if (resto.length === 0) {
    return null;
  }
  return aviso("aquí «" + comando + "» se usa solo, sin «" + resto.join(" ") + "».");
}

function gitConfig(resto) {
  if (resto.length === 1 && resto[0] === "user.name") {
    return [linea(PERSONA.nombre)];
  }
  if (resto.length === 1 && resto[0] === "user.email") {
    return [linea(PERSONA.correo)];
  }
  return aviso("aquí solo puedes leer «git config user.name» y «git config user.email». " +
    "El nombre y el correo son inventados y no se cambian.");
}

function gitInit(estado, resto) {
  const opciones = sinOpciones(resto, "git init");
  if (opciones) {
    return opciones;
  }
  if (estado.ruta !== CARPETA_REPO) {
    return aviso("primero entra en la carpeta lista-de-lectura con «cd». " +
      "Git real sí crearía el repositorio aquí, aunque no sea la carpeta correcta.");
  }
  if (estado.repo) {
    return [linea("Reinitialized existing Git repository in " + CARPETA_REPO + "/.git/")];
  }
  estado.repo = { rama: "main", ramas: {}, commits: {}, staging: {} };
  return [linea("Initialized empty Git repository in " + CARPETA_REPO + "/.git/")];
}

function gitStatus(estado) {
  const repo = estado.repo;
  const resumen = revisarEstado(estado);
  const hayCommits = ultimoCommit(repo) !== null;
  const salida = [linea("On branch " + repo.rama)];
  if (!hayCommits) {
    salida.push(linea(""), linea("No commits yet"), linea(""));
  }
  if (resumen.preparados.length > 0) {
    salida.push(linea("Changes to be committed:"));
    salida.push(linea(hayCommits
      ? "  (use \"git restore --staged <file>...\" to unstage)"
      : "  (use \"git rm --cached <file>...\" to unstage)"));
    for (const archivo of resumen.preparados) {
      salida.push(linea("\t" + (archivo.cambio + ":").padEnd(12) + archivo.nombre, "agregada"));
    }
    salida.push(linea(""));
  }
  if (resumen.modificados.length > 0) {
    salida.push(linea("Changes not staged for commit:"));
    salida.push(linea("  (use \"git add <file>...\" to update what will be committed)"));
    salida.push(linea("  (use \"git restore <file>...\" to discard changes in working directory)"));
    for (const nombre of resumen.modificados) {
      salida.push(linea("\tmodified:   " + nombre, "quitada"));
    }
    salida.push(linea(""));
  }
  if (resumen.sinSeguimiento.length > 0) {
    salida.push(linea("Untracked files:"));
    salida.push(linea("  (use \"git add <file>...\" to include in what will be committed)"));
    for (const nombre of resumen.sinSeguimiento) {
      salida.push(linea("\t" + nombre, "quitada"));
    }
    salida.push(linea(""));
  }
  if (resumen.preparados.length === 0) {
    if (resumen.modificados.length > 0) {
      salida.push(linea("no changes added to commit (use \"git add\" and/or \"git commit -a\")"));
    } else if (resumen.sinSeguimiento.length > 0) {
      salida.push(linea("nothing added to commit but untracked files present (use \"git add\" to track)"));
    } else if (hayCommits) {
      salida.push(linea("nothing to commit, working tree clean"));
    } else {
      salida.push(linea("nothing to commit (create/copy files and use \"git add\" to track)"));
    }
  }
  return salida;
}

function gitAdd(estado, resto) {
  if (resto.length === 0) {
    return [linea("Nothing specified, nothing added.")]
      .concat(aviso("escribe el nombre del archivo, por ejemplo: git add index.html"));
  }
  const opcion = resto.find(function (palabra) { return palabra.startsWith("-"); });
  if (opcion) {
    return aviso("aquí «git add» no acepta «" + opcion + "». Usa «git add archivo» o «git add .».");
  }
  const staging = estado.repo.staging;
  // Primero se revisan todos los nombres: si uno falla, no se agrega ninguno.
  for (const nombre of resto) {
    if (nombre !== "." && !(nombre in estado.archivos)) {
      return error("fatal: pathspec '" + nombre + "' did not match any files")
        .concat(aviso("revisa el nombre con «ls»: las mayúsculas y la terminación cuentan."));
    }
  }
  const ignorados = [];
  for (const nombre of resto) {
    const nombres = nombre === "." ? Object.keys(estado.archivos) : [nombre];
    for (const uno of nombres) {
      if (uno in staging || !estaIgnorado(estado, uno)) {
        staging[uno] = estado.archivos[uno];
      } else if (nombre !== ".") {
        ignorados.push(uno);
      }
    }
  }
  if (ignorados.length > 0) {
    return error("The following paths are ignored by one of your .gitignore files:\n" + ignorados.join("\n"))
      .concat(aviso("está en .gitignore, por eso Git no lo agrega."));
  }
  return [];
}

// Crea un commit con lo que hay en staging y mueve la rama actual.
function crearCommit(estado, mensaje, padres, fecha) {
  const repo = estado.repo;
  const orden = Object.keys(repo.commits).length + 1;
  const momento = fecha || new Date().toISOString();
  const id = crearId([orden, momento, mensaje, padres.join(), JSON.stringify(repo.staging), Math.random()].join("|"));
  repo.commits[id] = { id: id, orden: orden, padres: padres, mensaje: mensaje, fecha: momento,
    rama: repo.rama, archivos: Object.assign({}, repo.staging) };
  repo.ramas[repo.rama] = id;
  return repo.commits[id];
}

function gitCommit(estado, resto) {
  if (resto[0] !== "-m" || resto.length < 2) {
    return aviso("escribe el mensaje así: git commit -m \"Aclara el texto\". " +
      "Sin -m, Git real abre un editor de texto para escribirlo.");
  }
  if (resto.length > 2) {
    return error("error: pathspec '" + resto[2] + "' did not match any file(s) known to git")
      .concat(aviso("el mensaje tiene varias palabras: escríbelo entre comillas."));
  }
  if (revisarEstado(estado).preparados.length === 0) {
    return gitStatus(estado);
  }
  const mensaje = resto[1].trim();
  if (mensaje === "") {
    return error("Aborting commit due to empty commit message.");
  }
  const anterior = ultimoCommit(estado.repo);
  const commit = crearCommit(estado, mensaje, anterior ? [anterior.id] : []);
  return [linea("[" + commit.rama + (anterior ? " " : " (root-commit) ") + corto(commit.id) + "] " + mensaje)]
    .concat(resumirCambios(archivosDelCommit(anterior), commit.archivos, false));
}

function gitDiff(estado) {
  let salida = [];
  for (const nombre of revisarEstado(estado).modificados) {
    salida = salida.concat(mostrarDiff(nombre, estado.repo.staging[nombre], estado.archivos[nombre]));
  }
  return salida;
}

function gitRestore(estado, resto) {
  if (resto.length === 0) {
    return error("fatal: you must specify path(s) to restore");
  }
  if (resto[0].startsWith("-") || resto.includes(".")) {
    return aviso("aquí «git restore» solo acepta el nombre de un archivo, por ejemplo: git restore estilos.css");
  }
  for (const nombre of resto) {
    if (!(nombre in estado.repo.staging)) {
      return error("error: pathspec '" + nombre + "' did not match any file(s) known to git");
    }
  }
  for (const nombre of resto) {
    estado.archivos[nombre] = estado.repo.staging[nombre];
  }
  return [];
}


// ---------- Historia ----------

// Todos los commits a los que se llega desde uno, incluido él mismo.
function antecesores(repo, id) {
  const vistos = {};
  const pendientes = id ? [id] : [];
  while (pendientes.length > 0) {
    const actual = pendientes.pop();
    if (!vistos[actual]) {
      vistos[actual] = true;
      pendientes.push.apply(pendientes, repo.commits[actual].padres);
    }
  }
  return vistos;
}

// "(HEAD -> main, mejora-boton)": las ramas que apuntan a un commit.
// Git escribe las demás en orden alfabético inverso.
function etiquetasDe(repo, id) {
  const otras = Object.keys(repo.ramas).sort().reverse().filter(function (rama) {
    return repo.ramas[rama] === id && rama !== repo.rama;
  });
  const etiquetas = repo.ramas[repo.rama] === id ? ["HEAD -> " + repo.rama].concat(otras) : otras;
  return etiquetas.length ? " (" + etiquetas.join(", ") + ")" : "";
}

function gitLog(estado, resto) {
  const opciones = resto.slice().sort().join(" ");
  if (opciones !== "--oneline" && opciones !== "--graph --oneline") {
    return aviso("aquí se usa «git log --oneline» o «git log --oneline --graph».");
  }
  const repo = estado.repo;
  const ultimo = ultimoCommit(repo);
  if (!ultimo) {
    return error("fatal: your current branch '" + repo.rama + "' does not have any commits yet");
  }
  const texto = function (commit) {
    return corto(commit.id) + etiquetasDe(repo, commit.id) + " " + commit.mensaje;
  };
  if (resto.includes("--graph")) {
    return dibujarHistoria(repo, ultimo.id, texto);
  }
  return Object.keys(antecesores(repo, ultimo.id))
    .map(function (id) { return repo.commits[id]; })
    .sort(function (a, b) { return b.orden - a.orden; })
    .map(function (commit) { return linea(texto(commit)); });
}

// El orden de git log --graph: un commit sale cuando ya salieron todos
// sus hijos, y después de una integración sigue primero la rama integrada.
function ordenarParaDibujo(repo, id) {
  const hijos = {};
  for (const uno of Object.keys(antecesores(repo, id))) {
    for (const padre of repo.commits[uno].padres) {
      hijos[padre] = (hijos[padre] || 0) + 1;
    }
  }
  const orden = [];
  const pendientes = [id];
  while (pendientes.length > 0) {
    const commit = repo.commits[pendientes.pop()];
    orden.push(commit);
    for (const padre of commit.padres) {
      hijos[padre] = hijos[padre] - 1;
      if (hijos[padre] === 0) {
        pendientes.push(padre);
      }
    }
  }
  return orden;
}

// Dibuja la historia con *, |, \ y /. Cada columna guarda el id del
// commit que falta por dibujar en ella.
function dibujarHistoria(repo, id, texto) {
  const salida = [];
  let columnas = [id];
  for (const commit of ordenarParaDibujo(repo, id)) {
    const lugar = columnas.indexOf(commit.id);
    const esIntegracion = commit.padres.length === 2;
    const dibujo = columnas.map(function (nada, i) { return i === lugar ? "*" : "|"; }).join(" ");
    salida.push(linea(dibujo + (esIntegracion ? "   " : " ") + texto(commit)));
    columnas.splice.apply(columnas, [lugar, 1].concat(commit.padres));
    if (esIntegracion) {
      // Se abre una columna para la rama integrada.
      salida.push(linea("| ".repeat(lugar) + "|\\" + " \\".repeat(columnas.length - lugar - 2) + "  "));
    }
    // Si dos columnas esperan el mismo commit, se juntan.
    let derecha = columnas.findIndex(function (uno, i) { return columnas.indexOf(uno) < i; });
    while (derecha !== -1) {
      const izquierda = columnas.indexOf(columnas[derecha]);
      salida.push(linea("| ".repeat(izquierda) + "|_".repeat(derecha - izquierda - 1) + "|/" +
        " /".repeat(columnas.length - derecha - 1) + "  "));
      columnas.splice(derecha, 1);
      derecha = columnas.findIndex(function (uno, i) { return columnas.indexOf(uno) < i; });
    }
  }
  return salida;
}

// "Wed Dec 9 16:15:00 2026 -0500", como la escribe Git.
function fechaDeGit(texto) {
  const fecha = new Date(texto);
  const dosCifras = function (numero) { return String(numero).padStart(2, "0"); };
  const partes = fecha.toString().split(" ");   // Wed Dec 09 2026 16:15:00 GMT-0500 ...
  const diferencia = -fecha.getTimezoneOffset();
  const zona = (diferencia < 0 ? "-" : "+") + dosCifras(Math.floor(Math.abs(diferencia) / 60)) + dosCifras(Math.abs(diferencia) % 60);
  return partes[0] + " " + partes[1] + " " + fecha.getDate() + " " + partes[4] + " " + partes[3] + " " + zona;
}

function gitShow(estado) {
  const repo = estado.repo;
  const commit = ultimoCommit(repo);
  if (!commit) {
    return error("fatal: your current branch '" + repo.rama + "' does not have any commits yet");
  }
  let salida = [linea("commit " + commit.id + etiquetasDe(repo, commit.id), "titulo")];
  if (commit.padres.length === 2) {
    salida.push(linea("Merge: " + commit.padres.map(corto).join(" ")));
  }
  salida.push(linea("Author: " + PERSONA.nombre + " <" + PERSONA.correo + ">"));
  salida.push(linea("Date:   " + fechaDeGit(commit.fecha)));
  salida.push(linea(""), linea("    " + commit.mensaje), linea(""));
  // Una integración sin conflictos no muestra cambios propios.
  if (commit.padres.length < 2) {
    const antes = archivosDelCommit(repo.commits[commit.padres[0]]);
    for (const nombre of archivosDistintos(antes, commit.archivos)) {
      salida = salida.concat(mostrarDiff(nombre, nombre in antes ? antes[nombre] : null, commit.archivos[nombre]));
    }
  }
  return salida;
}


// ---------- Ramas ----------

function gitBranch(estado, resto) {
  const repo = estado.repo;
  if (resto.length === 0) {
    return Object.keys(repo.ramas).sort().map(function (rama) {
      return rama === repo.rama ? linea("* " + rama, "agregada") : linea("  " + rama);
    });
  }
  if (resto.length > 1 || resto[0].startsWith("-")) {
    return aviso("aquí se usa «git branch» para ver las ramas o «git branch nombre» para crear una. El nombre va sin espacios.");
  }
  const nombre = resto[0];
  if (!/^[\p{L}\p{N}][\p{L}\p{N}_./-]*$/u.test(nombre)) {
    return error("fatal: '" + nombre + "' is not a valid branch name");
  }
  if (nombre in repo.ramas) {
    return error("fatal: a branch named '" + nombre + "' already exists");
  }
  if (!ultimoCommit(repo)) {
    return error("fatal: not a valid object name: '" + repo.rama + "'")
      .concat(aviso("primero registra un commit: una rama necesita una versión de donde salir."));
  }
  repo.ramas[nombre] = repo.ramas[repo.rama];
  return [];
}

// Pasa la carpeta y el staging de un commit a otro. Conserva los cambios
// sin registrar. Si alguno se perdería, no cambia nada y devuelve la lista.
function moverCarpeta(estado, desde, hasta) {
  const staging = estado.repo.staging;
  const enPeligro = { cambiados: [], sinSeguimiento: [] };
  const distintos = archivosDistintos(desde, hasta);
  for (const nombre of distintos) {
    if (!(nombre in staging) && nombre in estado.archivos) {
      if (!estaIgnorado(estado, nombre)) {
        enPeligro.sinSeguimiento.push(nombre);
      }
    } else if (staging[nombre] !== hasta[nombre] &&
      (staging[nombre] !== desde[nombre] || estado.archivos[nombre] !== staging[nombre])) {
      enPeligro.cambiados.push(nombre);
    }
  }
  if (enPeligro.cambiados.length || enPeligro.sinSeguimiento.length) {
    return enPeligro;
  }
  for (const nombre of distintos) {
    if (staging[nombre] === hasta[nombre]) {
      continue;
    }
    if (nombre in hasta) {
      staging[nombre] = hasta[nombre];
      estado.archivos[nombre] = hasta[nombre];
    } else {
      delete staging[nombre];
      delete estado.archivos[nombre];
    }
  }
  return null;
}

// accion es "checkout" o "merge"; haciendo, lo que se iba a hacer.
function explicarPeligro(enPeligro, accion, haciendo) {
  let texto = "";
  if (enPeligro.cambiados.length) {
    texto = "error: Your local changes to the following files would be overwritten by " + accion + ":\n\t" +
      enPeligro.cambiados.join("\n\t") + "\nPlease commit your changes or stash them before you " + haciendo + ".\n";
  }
  if (enPeligro.sinSeguimiento.length) {
    texto = texto + "error: The following untracked working tree files would be overwritten by " + accion + ":\n\t" +
      enPeligro.sinSeguimiento.join("\n\t") + "\nPlease move or remove them before you " + haciendo + ".\n";
  }
  return error(texto + "Aborting")
    .concat(aviso("no cambió nada. Registra tus cambios con un commit, o descártalos con «git restore», y prueba otra vez."));
}

function gitSwitch(estado, resto) {
  const repo = estado.repo;
  if (resto.length === 0) {
    return error("fatal: missing branch or commit argument");
  }
  if (resto.length > 1 || resto[0].startsWith("-")) {
    return aviso("aquí se usa «git switch nombre». Para una rama nueva, créala antes con «git branch nombre».");
  }
  const nombre = resto[0];
  if (!(nombre in repo.ramas)) {
    return error("fatal: invalid reference: " + nombre)
      .concat(aviso("esa rama no existe. Escribe «git branch» para ver las que hay."));
  }
  if (nombre === repo.rama) {
    return nombrarPendientes(estado).concat([linea("Already on '" + nombre + "'")]);
  }
  const enPeligro = moverCarpeta(estado, ultimoCommit(repo).archivos, ultimoCommit(repo, nombre).archivos);
  if (enPeligro) {
    return explicarPeligro(enPeligro, "checkout", "switch branches");
  }
  repo.rama = nombre;
  return nombrarPendientes(estado).concat([linea("Switched to branch '" + nombre + "'")]);
}

// Al cambiar de rama, los cambios sin registrar siguen en la carpeta.
// Git los nombra: M si el archivo cambió y A si es nuevo.
function nombrarPendientes(estado) {
  const resumen = revisarEstado(estado);
  const pendientes = {};
  for (const archivo of resumen.preparados) {
    pendientes[archivo.nombre] = archivo.cambio === "new file" ? "A" : "M";
  }
  for (const uno of resumen.modificados) {
    pendientes[uno] = pendientes[uno] || "M";
  }
  return nombresEnOrden(pendientes).map(function (uno) { return linea(pendientes[uno] + "\t" + uno); });
}

function gitMerge(estado, resto) {
  const repo = estado.repo;
  const nombre = resto[0];
  const conMensaje = resto.length === 3 && resto[1] === "-m";
  if (nombre === undefined || nombre.startsWith("-") || (resto.length > 1 && !conMensaje)) {
    return aviso("aquí se usa «git merge nombre» o «git merge nombre -m \"mensaje\"».");
  }
  if (!(nombre in repo.ramas)) {
    return error("merge: " + nombre + " - not something we can merge")
      .concat(aviso("esa rama no existe. Escribe «git branch» para ver las que hay."));
  }
  const actual = ultimoCommit(repo);
  const otro = ultimoCommit(repo, nombre);
  const deActual = antecesores(repo, actual.id);
  const deOtro = antecesores(repo, otro.id);
  if (deActual[otro.id]) {
    return [linea("Already up to date.")];
  }

  // Avance rápido: la rama actual no tiene commits nuevos. Solo se adelanta.
  if (deOtro[actual.id]) {
    const inicio = [linea("Updating " + corto(actual.id) + ".." + corto(otro.id))];
    const enPeligro = moverCarpeta(estado, actual.archivos, otro.archivos);
    if (enPeligro) {
      return inicio.concat(explicarPeligro(enPeligro, "merge", "merge"));
    }
    repo.ramas[repo.rama] = otro.id;
    return inicio.concat([linea("Fast-forward" + (conMensaje ? " (no commit created; -m option ignored)" : ""))], resumirCambios(actual.archivos, otro.archivos, true));
  }

  // Las dos ramas avanzaron. Se compara cada una con el último commit en común.
  const comunes = Object.keys(deActual).filter(function (id) { return deOtro[id]; });
  comunes.sort(function (a, b) { return repo.commits[b].orden - repo.commits[a].orden; });
  const base = repo.commits[comunes[0]].archivos;
  const final = Object.assign({}, actual.archivos);
  const enConflicto = [];
  for (const archivo of archivosDistintos(base, otro.archivos)) {
    if (actual.archivos[archivo] === base[archivo]) {
      final[archivo] = otro.archivos[archivo];
    } else if (actual.archivos[archivo] !== otro.archivos[archivo]) {
      enConflicto.push(archivo);
    }
  }
  if (enConflicto.length > 0) {
    return aviso("no se integró nada. Las dos ramas cambiaron el mismo archivo (" + enConflicto.join(", ") +
      ") y este simulador no sabe unir esos cambios. Git real a veces los une solo y a veces pide elegir: eso se llama conflicto.");
  }
  if (revisarEstado(estado).preparados.length > 0) {
    return aviso("tienes cambios preparados sin registrar. Haz un commit antes de integrar.");
  }
  const enPeligro = moverCarpeta(estado, actual.archivos, final);
  if (enPeligro) {
    return explicarPeligro(enPeligro, "merge", "merge");
  }
  const mensaje = conMensaje ? resto[2].trim() : "Merge branch '" + nombre + "'" + (repo.rama === "main" ? "" : " into " + repo.rama);
  crearCommit(estado, mensaje, [actual.id, otro.id]);
  const salida = [linea("Merge made by the 'ort' strategy.")].concat(resumirCambios(actual.archivos, final, true));
  return conMensaje ? salida : salida.concat(aviso("como no escribiste un mensaje, usé «" + mensaje +
    "». Git real abre un editor de texto para que lo revises."));
}
