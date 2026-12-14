// ============================================================
// GIT SIMULADO
// El "motor" del simulador: recibe un comando escrito, cambia el
// estado y devuelve las líneas que se muestran en la terminal.
// También tiene un GitHub simulado, con un compañero simulado.
// No toca la página: de eso se encarga simulador-git.js.
//
// No es Git ni GitHub reales. Imita lo esencial de pocos comandos,
// para que quien no pueda instalar Git o crear una cuenta de GitHub
// practique los labs 18 a 22. No se conecta a internet.
//
// Los mensajes de Git van en inglés, como en Git Bash. Los que
// agrega el simulador van en español y empiezan con "Simulador:".
//
// El estado es un objeto sencillo, que se guarda como JSON:
//   ruta:     la carpeta donde está la terminal
//   carpeta:  la carpeta de trabajo que se ve en la página
//   archivos: los archivos de esa carpeta, { nombre: texto }
//   repo:     su repositorio. null antes de git init. Después:
//     rama:    el nombre de la rama actual
//     ramas:   { nombre de la rama: id de su último commit }
//     commits: { id: { id, orden, padres, mensaje, fecha, rama, archivos } }
//     staging: { nombre: texto }, lo que tendrá el próximo commit
//     remotos, remotas, seguimiento: la conexión con GitHub
//     fusion:  solo durante una integración con conflictos
//   otras:    las demás carpetas de trabajo (los clones), { ruta: { archivos, repo } }
//   orden:    cuántos commits se han creado, para ordenarlos
//   base:     los archivos de práctica, para crear el repositorio del compañero
//   config:   lo que se configuró con git config --global
//   github:   null hasta que se usa el GitHub simulado
// ============================================================


// ---------- Datos fijos ----------

const CASA = "/home/practica";
const CARPETA_REPO = CASA + "/Downloads/lista-de-lectura";

// Las carpetas que siempre existen. Los clones agregan otras.
const CARPETAS = ["/", "/home", CASA, CASA + "/Downloads", CARPETA_REPO];

const PERSONA = { nombre: "Persona de Práctica", correo: "practica@ejemplo.com" };

// Las cuentas del GitHub simulado. Son inventadas.
const USUARIO_GITHUB = "tu-usuario";
const COMPANERO = { usuario: "companero-simulado", nombre: "Compañero Simulado", correo: "companero@ejemplo.com" };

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
  { comando: "git switch -c nombre", para: "Crear una rama y cambiarme a ella" },
  { comando: "git merge nombre", para: "Integrar una rama en la rama actual" },
  { comando: "git merge --abort", para: "Cancelar una integración que tiene conflictos" },
  { comando: "git remote add origin dirección", para: "Conectar el repositorio con uno de GitHub" },
  { comando: "git remote -v", para: "Ver a qué repositorio de GitHub está conectado" },
  { comando: "git remote set-url origin dirección", para: "Corregir la dirección del repositorio remoto" },
  { comando: "git push -u origin rama", para: "Subir una rama por primera vez y recordar adónde va" },
  { comando: "git push", para: "Subir los commits nuevos de la rama actual" },
  { comando: "git pull", para: "Traer los cambios del remoto y unirlos a la rama actual" },
  { comando: "git pull origin main", para: "Traer los cambios de main y unirlos a la rama actual" },
  { comando: "git clone dirección carpeta", para: "Copiar un repositorio de GitHub en una carpeta nueva" },
  { comando: "git config --global pull.rebase false", para: "Pedir que git pull una los cambios con un merge" }
];

const SUBCOMANDOS = ["init", "status", "add", "commit", "diff", "log", "show", "restore", "branch", "switch", "merge",
  "config", "remote", "push", "pull", "clone"];

// Comandos que sí existen en Git, pero que el simulador no tiene.
const GIT_NO_INCLUIDOS = ["checkout", "fetch", "stash", "rebase", "reset", "revert", "rm", "mv", "tag", "help",
  "clean", "blame", "cherry-pick", "reflog", "grep", "bisect", "worktree"];

// Las líneas que Git escribe para marcar un conflicto.
const MARCADOR = /^(<<<<<<<|=======|>>>>>>>)( |$)/m;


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
  return { ruta: CASA, carpeta: CARPETA_REPO, archivos: Object.assign({}, archivos), repo: null, otras: {},
    orden: 0, base: Object.assign({}, archivos), config: {}, github: null };
}

// Completa un estado guardado por una versión anterior del simulador.
function completarEstado(estado, archivos) {
  estado.carpeta = estado.carpeta || CARPETA_REPO;
  estado.otras = estado.otras || {};
  estado.base = estado.base || Object.assign({}, archivos);
  estado.config = estado.config || {};
  estado.github = estado.github || null;
  if (typeof estado.orden !== "number") {
    estado.orden = 0;
    for (const commit of Object.values(estado.repo ? estado.repo.commits : {})) {
      estado.orden = Math.max(estado.orden, commit.orden);
    }
  }
  return estado;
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

// La primera línea del mensaje: la que muestra git log --oneline.
function titulo(commit) {
  return commit.mensaje.split("\n")[0];
}


// ---------- Carpetas de trabajo ----------
// La página muestra una sola carpeta de trabajo: la última donde
// entró la terminal. Las demás se guardan en estado.otras.

function esCarpetaDeTrabajo(estado, ruta) {
  return ruta === estado.carpeta || ruta in estado.otras;
}

function todasLasCarpetas(estado) {
  return CARPETAS.concat(Object.keys(estado.otras), [estado.carpeta]);
}

function activarCarpeta(estado, ruta) {
  if (ruta === estado.carpeta) {
    return;
  }
  estado.otras[estado.carpeta] = { archivos: estado.archivos, repo: estado.repo };
  const nueva = estado.otras[ruta];
  delete estado.otras[ruta];
  estado.archivos = nueva.archivos;
  estado.repo = nueva.repo;
  estado.carpeta = ruta;
}

// El nombre de la carpeta, sin la ruta: "lista-de-lectura".
function nombreCarpeta(ruta) {
  return ruta.slice(ruta.lastIndexOf("/") + 1);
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
  const resumen = { preparados: [], modificados: [], sinSeguimiento: [], ignorados: [], sinResolver: [] };
  if (!repo) {
    return resumen;
  }
  const conflictos = repo.fusion ? repo.fusion.conflictos : {};
  const registrados = archivosDelCommit(ultimoCommit(repo));
  for (const nombre of nombresEnOrden(repo.staging)) {
    if (nombre in conflictos) {
      resumen.sinResolver.push({ nombre: nombre, cambio: conflictos[nombre] });
      continue;
    }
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

// Lo contrario de dividirLineas.
function unirLineas(lineas) {
  return lineas.map(function (una) {
    return una.endsWith("\0") ? una.slice(0, -1) : una + "\n";
  }).join("");
}

// Busca la secuencia común más larga y recorre las dos listas. Devuelve
// los pasos en orden: " " si la línea está en los dos, "-" si solo está
// en a y "+" si solo está en b. Cada paso lleva su posición en a (i) y en b (j).
function recorrerLineas(a, b) {
  // comunes[i][j]: cuántas líneas en común hay desde a[i] y b[j] hasta el final.
  const comunes = [];
  for (let i = a.length; i >= 0; i = i - 1) {
    comunes[i] = new Array(b.length + 1).fill(0);
    for (let j = b.length - 1; j >= 0 && i < a.length; j = j - 1) {
      comunes[i][j] = a[i] === b[j] ? comunes[i + 1][j + 1] + 1 : Math.max(comunes[i + 1][j], comunes[i][j + 1]);
    }
  }
  const pasos = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      pasos.push({ signo: " ", i: i, j: j });
      i = i + 1;
      j = j + 1;
    } else if (i < a.length && (j === b.length || comunes[i + 1][j] >= comunes[i][j + 1])) {
      pasos.push({ signo: "-", i: i });
      i = i + 1;
    } else {
      pasos.push({ signo: "+", j: j });
      j = j + 1;
    }
  }
  return pasos;
}

// Para cada línea de a, la posición de la misma línea en b, o -1 si no está.
function emparejar(a, b) {
  const pareja = new Array(a.length).fill(-1);
  for (const paso of recorrerLineas(a, b)) {
    if (paso.signo === " ") {
      pareja[paso.i] = paso.j;
    }
  }
  return pareja;
}

// Devuelve las líneas de los dos textos en orden, cada una con su signo:
// " " si está en los dos, "-" si solo está en el de antes y "+" si solo
// está en el de después.
function compararLineas(antes, despues) {
  const a = dividirLineas(antes);
  const b = dividirLineas(despues);
  return recorrerLineas(a, b).map(function (paso) {
    return { signo: paso.signo, texto: paso.signo === "+" ? b[paso.j] : a[paso.i] };
  });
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
    const encabezado = titulos.length ? " " + titulos[titulos.length - 1].texto.slice(0, 80).trimEnd() : "";
    salida.push(linea("@@ " + rango("-") + " " + rango("+") + " @@" + encabezado, "tramo"));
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


// ---------- Unir los cambios de dos ramas ----------
// Compara cada rama con el último commit que tienen en común (la base).
// Si solo una cambió un tramo, se queda ese cambio. Si las dos cambiaron
// el mismo tramo de forma distinta, hay un conflicto: Git escribe los
// dos textos entre marcadores y deja que la persona elija.

function mismasLineas(a, b) {
  return a.length === b.length && a.every(function (texto, i) { return texto === b[i]; });
}

// Une tres versiones de un texto. etiqueta va después de >>>>>>>.
function mezclarTexto(base, nuestro, suyo, etiqueta) {
  const lineasBase = dividirLineas(base);
  const lineasA = dividirLineas(nuestro);
  const lineasB = dividirLineas(suyo);
  const parejaA = emparejar(lineasBase, lineasA);
  const parejaB = emparejar(lineasBase, lineasB);
  const salida = [];
  let conflicto = false;
  let o = 0;
  let a = 0;
  let b = 0;
  while (o < lineasBase.length || a < lineasA.length || b < lineasB.length) {
    // Las líneas que nadie cambió.
    while (o < lineasBase.length && parejaA[o] === a && parejaB[o] === b) {
      salida.push(lineasBase[o]);
      o = o + 1;
      a = a + 1;
      b = b + 1;
    }
    // Hasta la próxima línea que está en las tres versiones.
    let k = o;
    while (k < lineasBase.length && (parejaA[k] === -1 || parejaB[k] === -1)) {
      k = k + 1;
    }
    const finA = k < lineasBase.length ? parejaA[k] : lineasA.length;
    const finB = k < lineasBase.length ? parejaB[k] : lineasB.length;
    const tramoBase = lineasBase.slice(o, k);
    const tramoA = lineasA.slice(a, finA);
    const tramoB = lineasB.slice(b, finB);
    if (mismasLineas(tramoA, tramoBase)) {
      salida.push.apply(salida, tramoB);
    } else if (mismasLineas(tramoB, tramoBase) || mismasLineas(tramoA, tramoB)) {
      salida.push.apply(salida, tramoA);
    } else {
      // Las líneas iguales al principio y al final quedan fuera del conflicto.
      let inicio = 0;
      while (inicio < tramoA.length && inicio < tramoB.length && tramoA[inicio] === tramoB[inicio]) {
        inicio = inicio + 1;
      }
      let fin = 0;
      while (fin < tramoA.length - inicio && fin < tramoB.length - inicio &&
        tramoA[tramoA.length - 1 - fin] === tramoB[tramoB.length - 1 - fin]) {
        fin = fin + 1;
      }
      const conSalto = function (lineas) {
        return lineas.map(function (una) { return una.replace("\0", ""); });
      };
      salida.push.apply(salida, tramoA.slice(0, inicio));
      salida.push("<<<<<<< HEAD");
      salida.push.apply(salida, conSalto(tramoA.slice(inicio, tramoA.length - fin)));
      salida.push("=======");
      salida.push.apply(salida, conSalto(tramoB.slice(inicio, tramoB.length - fin)));
      salida.push(">>>>>>> " + etiqueta);
      salida.push.apply(salida, tramoA.slice(tramoA.length - fin));
      conflicto = true;
    }
    o = k;
    a = finA;
    b = finB;
  }
  return { texto: unirLineas(salida), conflicto: conflicto };
}

// Une los archivos de dos commits. Devuelve los archivos unidos, los que
// quedaron en conflicto ({ nombre: "both modified" }) y los que cambiaron
// las dos ramas (Git escribe "Auto-merging" por cada uno).
function mezclarArchivos(base, nuestros, suyos, etiqueta) {
  const archivos = Object.assign({}, nuestros);
  const conflictos = {};
  const mezclados = [];
  for (const nombre of nombresEnOrden(Object.assign({}, base, nuestros, suyos))) {
    const deBase = base[nombre];
    const nuestro = nuestros[nombre];
    const suyo = suyos[nombre];
    if (nuestro === suyo || suyo === deBase) {
      continue;
    }
    if (nuestro === deBase) {
      if (suyo === undefined) {
        delete archivos[nombre];
      } else {
        archivos[nombre] = suyo;
      }
      continue;
    }
    mezclados.push(nombre);
    if (nuestro === undefined || suyo === undefined) {
      conflictos[nombre] = "deleted by " + (nuestro === undefined ? "us" : "them");
      archivos[nombre] = nuestro === undefined ? suyo : nuestro;
      continue;
    }
    const unido = mezclarTexto(deBase === undefined ? "" : deBase, nuestro, suyo, etiqueta);
    archivos[nombre] = unido.texto;
    if (unido.conflicto) {
      conflictos[nombre] = deBase === undefined ? "both added" : "both modified";
    }
  }
  return { archivos: archivos, conflictos: conflictos, mezclados: mezclados };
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
  if (/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{10,}|github_pat_/.test(limpio)) {
    return aviso("eso parece un token. Aquí no hace falta ninguno: el simulador no pide usuario ni contraseña. " +
      "Nunca pegues un token en la terminal como comando, ni en un chat o un archivo.");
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
  if (estado.ruta === estado.carpeta) {
    // Los nombres que empiezan con punto están ocultos, como en una terminal real.
    const visibles = nombresEnOrden(estado.archivos).filter(function (nombre) { return !nombre.startsWith("."); });
    return [linea(visibles.join("  "))];
  }
  const base = estado.ruta === "/" ? "/" : estado.ruta + "/";
  const hijas = todasLasCarpetas(estado).filter(function (carpeta, posicion, todas) {
    return carpeta !== "/" && carpeta.startsWith(base) && !carpeta.slice(base.length).includes("/") &&
      todas.indexOf(carpeta) === posicion;
  }).sort();
  return [linea(hijas.map(function (carpeta) { return carpeta.slice(base.length) + "/"; }).join("  "))];
}

function cambiarCarpeta(estado, resto) {
  if (resto.length > 1) {
    return error("bash: cd: too many arguments")
      .concat(aviso("si el nombre de la carpeta tiene espacios, escríbelo entre comillas."));
  }
  const destino = resto[0] || "~";
  const ruta = resolverRuta(estado.ruta, destino);
  if (todasLasCarpetas(estado).includes(ruta)) {
    estado.ruta = ruta;
    if (esCarpetaDeTrabajo(estado, ruta)) {
      activarCarpeta(estado, ruta);
    }
    return [];
  }
  if (estado.ruta === estado.carpeta && destino in estado.archivos) {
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
  if (estado.ruta === estado.carpeta && nombre in estado.archivos) {
    return estado.archivos[nombre].replace(/\n$/, "").split("\n").map(function (texto) { return linea(texto); });
  }
  if (todasLasCarpetas(estado).includes(resolverRuta(estado.ruta, nombre))) {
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
  if (sub === "fetch") {
    return aviso("git fetch no está en este simulador. Usa «git pull»: trae los cambios y los une.");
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
    return gitConfig(estado, resto);
  }
  if (sub === "init") {
    return gitInit(estado, resto);
  }
  if (sub === "clone") {
    return gitClone(estado, resto);
  }
  if (!estado.repo || estado.ruta !== estado.carpeta) {
    return error("fatal: not a git repository (or any of the parent directories): .git").concat(aviso(
      estado.ruta !== estado.carpeta
        ? "no estás en la carpeta de un repositorio. Escribe «pwd» para ver dónde estás."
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
    case "remote": return gitRemote(estado, resto);
    case "push": return gitPush(estado, resto);
    case "pull": return gitPull(estado, resto);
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

function gitConfig(estado, resto) {
  const opciones = resto.filter(function (palabra) { return palabra !== "--global"; });
  if (opciones.length === 1 && opciones[0] === "user.name") {
    return [linea(PERSONA.nombre)];
  }
  if (opciones.length === 1 && opciones[0] === "user.email") {
    return [linea(PERSONA.correo)];
  }
  if (opciones[0] === "pull.rebase") {
    if (opciones.length === 1) {
      return "pull.rebase" in estado.config ? [linea(estado.config["pull.rebase"])] : [];
    }
    if (opciones.length === 2 && opciones[1] === "false") {
      estado.config["pull.rebase"] = "false";
      return [];
    }
    return aviso("aquí solo se usa «git config --global pull.rebase false»: que git pull una los cambios con un merge.");
  }
  return aviso("aquí puedes leer «git config user.name» y «git config user.email», y escribir " +
    "«git config --global pull.rebase false». El nombre y el correo son inventados y no se cambian.");
}

function gitInit(estado, resto) {
  const opciones = sinOpciones(resto, "git init");
  if (opciones) {
    return opciones;
  }
  if (estado.ruta !== estado.carpeta) {
    return aviso("primero entra en la carpeta lista-de-lectura con «cd». " +
      "Git real sí crearía el repositorio aquí, aunque no sea la carpeta correcta.");
  }
  if (estado.repo) {
    return [linea("Reinitialized existing Git repository in " + estado.carpeta + "/.git/")];
  }
  estado.repo = { rama: "main", ramas: {}, commits: {}, staging: {} };
  return [linea("Initialized empty Git repository in " + estado.carpeta + "/.git/")];
}


// ---------- La rama remota que sigue cada rama ----------

function remotosDe(repo) {
  repo.remotos = repo.remotos || {};
  repo.remotas = repo.remotas || {};
  repo.seguimiento = repo.seguimiento || {};
  return repo.remotos;
}

// "Your branch is up to date with 'origin/main'." y las demás. Si la
// rama no sigue a ninguna, no devuelve nada.
function lineasSeguimiento(repo) {
  remotosDe(repo);
  const remota = repo.seguimiento[repo.rama];
  const actual = ultimoCommit(repo);
  if (!remota || !actual || !(remota in repo.remotas)) {
    return [];
  }
  const deLocal = antecesores(repo, actual.id);
  const deRemota = antecesores(repo, repo.remotas[remota]);
  const adelante = Object.keys(deLocal).filter(function (id) { return !deRemota[id]; }).length;
  const atras = Object.keys(deRemota).filter(function (id) { return !deLocal[id]; }).length;
  const commits = function (cantidad) { return cantidad + (cantidad === 1 ? " commit" : " commits"); };
  if (adelante === 0 && atras === 0) {
    return [linea("Your branch is up to date with '" + remota + "'.")];
  }
  if (atras === 0) {
    return [linea("Your branch is ahead of '" + remota + "' by " + commits(adelante) + "."),
      linea("  (use \"git push\" to publish your local commits)")];
  }
  if (adelante === 0) {
    return [linea("Your branch is behind '" + remota + "' by " + commits(atras) + ", and can be fast-forwarded."),
      linea("  (use \"git pull\" to update your local branch)")];
  }
  return [linea("Your branch and '" + remota + "' have diverged,"),
    linea("and have " + adelante + " and " + atras + " different commits each, respectively."),
    linea("  (use \"git pull\" if you want to integrate the remote branch with yours)")];
}

function gitStatus(estado) {
  const repo = estado.repo;
  const resumen = revisarEstado(estado);
  const hayCommits = ultimoCommit(repo) !== null;
  const salida = [linea("On branch " + repo.rama)];
  const seguimiento = lineasSeguimiento(repo);
  if (seguimiento.length > 0) {
    salida.push.apply(salida, seguimiento.concat([linea("")]));
  }
  if (!hayCommits) {
    salida.push(linea(""), linea("No commits yet"), linea(""));
  }
  if (repo.fusion) {
    if (resumen.sinResolver.length > 0) {
      salida.push(linea("You have unmerged paths."), linea("  (fix conflicts and run \"git commit\")"),
        linea("  (use \"git merge --abort\" to abort the merge)"), linea(""));
    } else {
      salida.push(linea("All conflicts fixed but you are still merging."),
        linea("  (use \"git commit\" to conclude merge)"), linea(""));
    }
  }
  if (resumen.preparados.length > 0) {
    salida.push(linea("Changes to be committed:"));
    if (!repo.fusion) {
      salida.push(linea(hayCommits
        ? "  (use \"git restore --staged <file>...\" to unstage)"
        : "  (use \"git rm --cached <file>...\" to unstage)"));
    }
    for (const archivo of resumen.preparados) {
      salida.push(linea("\t" + (archivo.cambio + ":").padEnd(12) + archivo.nombre, "agregada"));
    }
    salida.push(linea(""));
  }
  if (resumen.sinResolver.length > 0) {
    salida.push(linea("Unmerged paths:"));
    salida.push(linea("  (use \"git add <file>...\" to mark resolution)"));
    for (const archivo of resumen.sinResolver) {
      salida.push(linea("\t" + (archivo.cambio + ":").padEnd(17) + archivo.nombre, "quitada"));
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
    if (resumen.modificados.length > 0 || resumen.sinResolver.length > 0) {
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

function tieneMarcadores(texto) {
  return MARCADOR.test(texto);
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
  const repo = estado.repo;
  const staging = repo.staging;
  // Primero se revisan todos los nombres: si uno falla, no se agrega ninguno.
  for (const nombre of resto) {
    if (nombre !== "." && !(nombre in estado.archivos)) {
      return error("fatal: pathspec '" + nombre + "' did not match any files")
        .concat(aviso("revisa el nombre con «ls»: las mayúsculas y la terminación cuentan."));
    }
  }
  // Durante un conflicto, un archivo con marcadores todavía no está resuelto.
  if (repo.fusion) {
    const nombres = resto.includes(".") ? Object.keys(repo.fusion.conflictos) : resto;
    const conMarcas = nombres.filter(function (nombre) {
      return nombre in repo.fusion.conflictos && tieneMarcadores(estado.archivos[nombre]);
    });
    if (conMarcas.length > 0) {
      return aviso(conMarcas.join(", ") + " todavía tiene marcadores de conflicto (<<<<<<<, ======= o >>>>>>>). " +
        "Ábrelo en el editor, deja el texto acordado, borra las tres líneas de marcadores y guarda. " +
        "Git real sí lo aceptaría con los marcadores, y la página se vería rota: por eso revisa antes de git add.");
    }
  }
  const ignorados = [];
  for (const nombre of resto) {
    const nombres = nombre === "." ? Object.keys(estado.archivos) : [nombre];
    for (const uno of nombres) {
      if (uno in staging || !estaIgnorado(estado, uno)) {
        staging[uno] = estado.archivos[uno];
        if (repo.fusion) {
          delete repo.fusion.conflictos[uno];
        }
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

// Crea un commit en un almacén de commits y lo devuelve.
function fabricarCommit(estado, commits, datos) {
  estado.orden = (estado.orden || 0) + 1;
  const momento = datos.fecha || new Date().toISOString();
  const id = crearId([estado.orden, momento, datos.mensaje, datos.padres.join(),
    JSON.stringify(datos.archivos), Math.random()].join("|"));
  commits[id] = { id: id, orden: estado.orden, padres: datos.padres, mensaje: datos.mensaje, fecha: momento,
    rama: datos.rama, archivos: Object.assign({}, datos.archivos) };
  if (datos.autor) {
    commits[id].autor = datos.autor;
  }
  return commits[id];
}

// Crea un commit con lo que hay en staging y mueve la rama actual.
function crearCommit(estado, mensaje, padres, fecha) {
  const repo = estado.repo;
  const commit = fabricarCommit(estado, repo.commits, { mensaje: mensaje, padres: padres, fecha: fecha,
    rama: repo.rama, archivos: repo.staging });
  repo.ramas[repo.rama] = commit.id;
  return commit;
}

function sinResolver(repo) {
  return repo.fusion ? Object.keys(repo.fusion.conflictos) : [];
}

function errorSinResolver(accion) {
  return error("error: " + accion + " is not possible because you have unmerged files.\n" +
    "hint: Fix them up in the work tree, and then use 'git add/rm <file>'\n" +
    "hint: as appropriate to mark resolution and make a commit.\n" +
    "fatal: Exiting because of an unresolved conflict.");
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
  const repo = estado.repo;
  if (sinResolver(repo).length > 0) {
    return errorSinResolver("Committing").concat(sinResolver(repo).sort().map(function (uno) {
      return linea("U\t" + uno);
    }), aviso("primero resuelve el conflicto: deja el texto acordado, " +
      "borra los marcadores, guarda y escribe git add con el nombre del archivo."));
  }
  if (!repo.fusion && revisarEstado(estado).preparados.length === 0) {
    return gitStatus(estado);
  }
  const mensaje = resto[1].trim();
  if (mensaje === "") {
    return error("Aborting commit due to empty commit message.");
  }
  const anterior = ultimoCommit(repo);
  if (repo.fusion) {
    const commit = crearCommit(estado, mensaje, [anterior.id, repo.fusion.otro]);
    delete repo.fusion;
    return [linea("[" + commit.rama + " " + corto(commit.id) + "] " + mensaje)];
  }
  const commit = crearCommit(estado, mensaje, anterior ? [anterior.id] : []);
  return [linea("[" + commit.rama + (anterior ? " " : " (root-commit) ") + corto(commit.id) + "] " + mensaje)]
    .concat(resumirCambios(archivosDelCommit(anterior), commit.archivos, false));
}

function gitDiff(estado) {
  if (sinResolver(estado.repo).length > 0) {
    return aviso("durante un conflicto, Git real muestra aquí un formato especial. Mira el archivo con «cat " +
      sinResolver(estado.repo)[0] + "» o en el editor: verás los marcadores.");
  }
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
    if (sinResolver(estado.repo).includes(nombre)) {
      return error("error: path '" + nombre + "' is unmerged")
        .concat(aviso("para cancelar toda la integración, escribe «git merge --abort»."));
    }
  }
  for (const nombre of resto) {
    estado.archivos[nombre] = estado.repo.staging[nombre];
  }
  return [];
}


// ---------- Historia ----------

// Todos los commits a los que se llega desde uno, incluido él mismo.
function antecesoresEn(commits, id) {
  const vistos = {};
  const pendientes = id ? [id] : [];
  while (pendientes.length > 0) {
    const actual = pendientes.pop();
    if (!vistos[actual]) {
      vistos[actual] = true;
      pendientes.push.apply(pendientes, commits[actual].padres);
    }
  }
  return vistos;
}

function antecesores(repo, id) {
  return antecesoresEn(repo.commits, id);
}

// El commit más nuevo que tienen en común dos commits, o null.
function baseComun(commits, a, b) {
  const deA = antecesoresEn(commits, a);
  const comunes = Object.keys(antecesoresEn(commits, b)).filter(function (id) { return deA[id]; });
  comunes.sort(function (x, y) { return commits[y].orden - commits[x].orden; });
  return comunes.length ? commits[comunes[0]] : null;
}

// "(HEAD -> main, origin/main, mejora-boton)": las ramas que apuntan a un
// commit. Después de la rama actual, Git escribe las demás en orden
// alfabético inverso de su nombre completo (refs/remotes/... antes de refs/heads/...).
function etiquetasDe(repo, id) {
  const nombres = [];
  for (const rama of Object.keys(repo.ramas)) {
    if (repo.ramas[rama] === id && rama !== repo.rama) {
      nombres.push({ completo: "refs/heads/" + rama, corto: rama });
    }
  }
  const remotas = repo.remotas || {};
  for (const remota of Object.keys(remotas)) {
    if (remotas[remota] === id) {
      nombres.push({ completo: "refs/remotes/" + remota, corto: remota });
    }
  }
  if (repo.cabezaRemota && remotas["origin/" + repo.cabezaRemota] === id) {
    nombres.push({ completo: "refs/remotes/origin/HEAD", corto: "origin/HEAD" });
  }
  nombres.sort(function (a, b) { return a.completo < b.completo ? 1 : -1; });
  const otras = nombres.map(function (uno) { return uno.corto; });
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
    return corto(commit.id) + etiquetasDe(repo, commit.id) + " " + titulo(commit);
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
  const autor = commit.autor || PERSONA;
  let salida = [linea("commit " + commit.id + etiquetasDe(repo, commit.id), "titulo")];
  if (commit.padres.length === 2) {
    salida.push(linea("Merge: " + commit.padres.map(corto).join(" ")));
  }
  salida.push(linea("Author: " + autor.nombre + " <" + autor.correo + ">"));
  salida.push(linea("Date:   " + fechaDeGit(commit.fecha)));
  salida.push(linea(""));
  for (const parte of commit.mensaje.split("\n")) {
    salida.push(linea(parte === "" ? "" : "    " + parte));
  }
  salida.push(linea(""));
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

function nombreDeRamaValido(nombre) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_./-]*$/u.test(nombre) && !nombre.includes("..") && !nombre.endsWith(".");
}

// Crea una rama en el commit actual. Devuelve null si salió bien.
function crearRama(estado, nombre) {
  const repo = estado.repo;
  if (!nombreDeRamaValido(nombre)) {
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
  return null;
}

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
  return crearRama(estado, resto[0]) || [];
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
  const crear = resto[0] === "-c";
  const palabras = crear ? resto.slice(1) : resto;
  if (palabras.length !== 1 || palabras[0].startsWith("-")) {
    return aviso("aquí se usa «git switch nombre», o «git switch -c nombre» para crear la rama y cambiarte a ella.");
  }
  const nombre = palabras[0];
  if (repo.fusion) {
    return error("fatal: cannot switch branch while merging\nConsider \"git merge --quit\" or \"git worktree add\".")
      .concat(aviso(sinResolver(repo).length > 0
        ? "primero resuelve el conflicto y termina la integración con git add y git commit. Para cancelarla, escribe «git merge --abort»."
        : "termina la integración con git commit -m \"mensaje\" antes de cambiar de rama."));
  }
  const antes = [];
  remotosDe(repo);
  if (crear) {
    const problema = crearRama(estado, nombre);
    if (problema) {
      return problema;
    }
  } else if (!(nombre in repo.ramas)) {
    // Si existe en el remoto, Git crea la rama local que la sigue.
    if (repo.remotas["origin/" + nombre]) {
      repo.ramas[nombre] = repo.remotas["origin/" + nombre];
      repo.seguimiento[nombre] = "origin/" + nombre;
      antes.push(linea("branch '" + nombre + "' set up to track 'origin/" + nombre + "'."));
    } else {
      return error("fatal: invalid reference: " + nombre)
        .concat(aviso("esa rama no existe. Escribe «git branch» para ver las que hay."));
    }
  }
  if (nombre === repo.rama) {
    return nombrarPendientes(estado).concat([linea("Already on '" + nombre + "'")], lineasSeguimiento(repo));
  }
  const enPeligro = moverCarpeta(estado, ultimoCommit(repo).archivos, ultimoCommit(repo, nombre).archivos);
  if (enPeligro) {
    if (antes.length) {
      delete repo.ramas[nombre];
      delete repo.seguimiento[nombre];
    }
    if (crear) {
      delete repo.ramas[nombre];
    }
    return explicarPeligro(enPeligro, "checkout", "switch branches");
  }
  repo.rama = nombre;
  if (antes.length) {
    // La rama nueva que sigue a la remota: primero el cambio, después el seguimiento.
    return nombrarPendientes(estado).concat([linea("Switched to a new branch '" + nombre + "'")], antes);
  }
  return nombrarPendientes(estado).concat(
    [linea((crear ? "Switched to a new branch '" : "Switched to branch '") + nombre + "'")], lineasSeguimiento(repo));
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

// Lo que responde git merge o git pull si hay una integración sin terminar.
function integracionPendiente(repo, accion) {
  if (sinResolver(repo).length > 0) {
    return errorSinResolver(accion);
  }
  const texto = accion === "Merging"
    ? "fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge."
    : "error: You have not concluded your merge (MERGE_HEAD exists).\n" +
      "hint: Please, commit your changes before merging.\nfatal: Exiting because of unfinished merge.";
  return error(texto).concat(aviso("termina la integración con git commit -m \"mensaje\"."));
}

function gitMerge(estado, resto) {
  const repo = estado.repo;
  if (resto.length === 1 && resto[0] === "--abort") {
    return cancelarIntegracion(estado);
  }
  if (repo.fusion) {
    return integracionPendiente(repo, "Merging");
  }
  const nombre = resto[0];
  const conMensaje = resto.length === 3 && resto[1] === "-m";
  if (nombre === undefined || nombre.startsWith("-") || (resto.length > 1 && !conMensaje)) {
    return aviso("aquí se usa «git merge nombre» o «git merge nombre -m \"mensaje\"».");
  }
  remotosDe(repo);
  const id = repo.ramas[nombre] || repo.remotas[nombre];
  if (!id) {
    return error("merge: " + nombre + " - not something we can merge")
      .concat(aviso("esa rama no existe. Escribe «git branch» para ver las que hay."));
  }
  const esRemota = !(nombre in repo.ramas);
  return integrar(estado, {
    otro: id,
    etiqueta: nombre,
    mensaje: (esRemota ? "Merge remote-tracking branch '" : "Merge branch '") + nombre + "'" +
      (repo.rama === "main" ? "" : " into " + repo.rama),
    mensajeDado: conMensaje ? resto[2].trim() : null
  });
}

function cancelarIntegracion(estado) {
  const repo = estado.repo;
  if (!repo.fusion) {
    return error("fatal: There is no merge to abort (MERGE_HEAD missing).");
  }
  const actual = ultimoCommit(repo).archivos;
  for (const nombre of repo.fusion.tocados) {
    if (nombre in actual) {
      repo.staging[nombre] = actual[nombre];
      estado.archivos[nombre] = actual[nombre];
    } else {
      delete repo.staging[nombre];
      delete estado.archivos[nombre];
    }
  }
  delete repo.fusion;
  return [];
}

// Integra el commit otro en la rama actual. Lo usan git merge y git pull.
//   opciones.otro:        el id del commit que se integra
//   opciones.etiqueta:    lo que va después de >>>>>>> en un conflicto
//   opciones.mensaje:     el mensaje que escribiría Git
//   opciones.mensajeDado: el que se escribió con -m, o null
//   opciones.antes:       líneas para escribir primero (git pull)
//   opciones.revisar:     se llama si hay que crear un commit de integración;
//                         si devuelve líneas, no se integra
function integrar(estado, opciones) {
  const repo = estado.repo;
  const actual = ultimoCommit(repo);
  const otro = repo.commits[opciones.otro];
  const inicio = opciones.antes || [];
  if (!actual) {
    return inicio.concat(aviso("esta rama todavía no tiene commits. Registra uno antes de integrar."));
  }
  const deActual = antecesores(repo, actual.id);
  const deOtro = antecesores(repo, otro.id);
  if (deActual[otro.id]) {
    return inicio.concat([linea("Already up to date.")]);
  }

  // Avance rápido: la rama actual no tiene commits nuevos. Solo se adelanta.
  if (deOtro[actual.id]) {
    const actualizando = inicio.concat([linea("Updating " + corto(actual.id) + ".." + corto(otro.id))]);
    const enPeligro = moverCarpeta(estado, actual.archivos, otro.archivos);
    if (enPeligro) {
      return actualizando.concat(explicarPeligro(enPeligro, "merge", "merge"));
    }
    repo.ramas[repo.rama] = otro.id;
    return actualizando.concat([linea("Fast-forward" + (opciones.mensajeDado ? " (no commit created; -m option ignored)" : ""))],
      resumirCambios(actual.archivos, otro.archivos, true));
  }

  // Las dos ramas avanzaron. Se compara cada una con el último commit en común.
  if (opciones.revisar) {
    const problema = opciones.revisar();
    if (problema) {
      return inicio.concat(problema);
    }
  }
  if (revisarEstado(estado).preparados.length > 0) {
    return inicio.concat(aviso("tienes cambios preparados sin registrar. Haz un commit antes de integrar."));
  }
  const base = baseComun(repo.commits, actual.id, otro.id);
  const union = mezclarArchivos(base ? base.archivos : {}, actual.archivos, otro.archivos, opciones.etiqueta);
  const enPeligro = moverCarpeta(estado, actual.archivos, union.archivos);
  if (enPeligro) {
    return inicio.concat(explicarPeligro(enPeligro, "merge", "merge"));
  }
  const salida = inicio.slice();
  for (const nombre of union.mezclados) {
    salida.push(linea("Auto-merging " + nombre));
    if (nombre in union.conflictos) {
      const tipo = union.conflictos[nombre] === "both added" ? "add/add" : "content";
      salida.push(linea("CONFLICT (" + tipo + "): Merge conflict in " + nombre, "error"));
    }
  }
  const conflictos = Object.keys(union.conflictos);
  if (conflictos.length > 0) {
    // El staging guarda la versión propia hasta que se resuelva.
    for (const nombre of conflictos) {
      repo.staging[nombre] = actual.archivos[nombre];
    }
    repo.fusion = { otro: otro.id, mensaje: opciones.mensaje, conflictos: union.conflictos,
      tocados: archivosDistintos(actual.archivos, union.archivos) };
    salida.push(linea("Automatic merge failed; fix conflicts and then commit the result.", "error"));
    return salida.concat(aviso("hay un conflicto en " + conflictos.join(", ") + ". Ábrelo en el editor: " +
      "entre <<<<<<< HEAD y ======= está tu versión; entre ======= y >>>>>>> está la otra. " +
      "Deja el texto acordado, borra los marcadores, guarda, y escribe git add " + conflictos[0] +
      " y git commit -m \"mensaje\"."));
  }
  const mensaje = opciones.mensajeDado || opciones.mensaje;
  crearCommit(estado, mensaje, [actual.id, otro.id]);
  salida.push(linea("Merge made by the 'ort' strategy."));
  const final = salida.concat(resumirCambios(actual.archivos, union.archivos, true));
  return opciones.mensajeDado ? final : final.concat(aviso("como no escribiste un mensaje, usé «" + mensaje +
    "». Git real abre un editor de texto para que lo revises."));
}


// ---------- Remotos ----------

// "https://github.com/tu-usuario/lista-de-lectura.git" -> "tu-usuario/lista-de-lectura"
function claveDeUrl(url) {
  const partes = /^https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(\.git)?\/?$/.exec(url);
  return partes ? (partes[1] + "/" + partes[2]).toLowerCase() : null;
}

function urlDe(clave) {
  return "https://github.com/" + clave + ".git";
}

// Como la escribe Git después de "From": sin .git al final.
function urlSinGit(url) {
  return url.replace(/\/$/, "").replace(/\.git$/, "");
}

function errorRemotoDesconocido(nombre) {
  return error("fatal: '" + nombre + "' does not appear to be a git repository\n" +
    "fatal: Could not read from remote repository.\n\n" +
    "Please make sure you have the correct access rights\nand the repository exists.");
}

// Busca el repositorio de GitHub de una dirección. Si no existe,
// devuelve las líneas del error en "problema".
function repoDeUrl(estado, url) {
  const clave = claveDeUrl(url);
  const github = estado.github;
  if (clave && github && github.repos[clave]) {
    return { clave: clave, repo: github.repos[clave] };
  }
  const consejo = clave
    ? "ese repositorio no existe en el GitHub simulado. Revisa la dirección con «git remote -v»; si está mal, " +
      "corrígela con «git remote set-url origin dirección»."
    : "la dirección debe ser como https://github.com/tu-usuario/lista-de-lectura.git. " +
      "Revísala con «git remote -v» y corrígela con «git remote set-url origin dirección».";
  return { problema: error("remote: Repository not found.\nfatal: repository '" + url.replace(/\/$/, "") + "/' not found")
    .concat(aviso(consejo)) };
}

function gitRemote(estado, resto) {
  const repo = estado.repo;
  const remotos = remotosDe(repo);
  if (resto.length === 0) {
    return Object.keys(remotos).sort().map(function (nombre) { return linea(nombre); });
  }
  if (resto.length === 1 && resto[0] === "-v") {
    const salida = [];
    for (const nombre of Object.keys(remotos).sort()) {
      salida.push(linea(nombre + "\t" + remotos[nombre] + " (fetch)"), linea(nombre + "\t" + remotos[nombre] + " (push)"));
    }
    return salida;
  }
  const accion = resto[0];
  const nombre = resto[1];
  const url = resto[2];
  if (accion === "add" && resto.length === 3) {
    if (nombre in remotos) {
      return error("error: remote " + nombre + " already exists.")
        .concat(aviso("para corregir la dirección, escribe «git remote set-url " + nombre + " dirección»."));
    }
    remotos[nombre] = url;
    return claveDeUrl(url) ? [] : aviso("guardé la dirección, pero no parece de GitHub. Debe ser como " +
      "https://github.com/tu-usuario/lista-de-lectura.git. Corrígela con «git remote set-url " + nombre + " dirección».");
  }
  if (accion === "set-url" && resto.length === 3) {
    if (!(nombre in remotos)) {
      return error("error: No such remote '" + nombre + "'");
    }
    remotos[nombre] = url;
    return [];
  }
  if ((accion === "remove" || accion === "rm") && resto.length === 2) {
    if (!(nombre in remotos)) {
      return error("error: No such remote: '" + nombre + "'");
    }
    delete remotos[nombre];
    for (const remota of Object.keys(repo.remotas)) {
      if (remota.startsWith(nombre + "/")) {
        delete repo.remotas[remota];
      }
    }
    for (const rama of Object.keys(repo.seguimiento)) {
      if (repo.seguimiento[rama].startsWith(nombre + "/")) {
        delete repo.seguimiento[rama];
      }
    }
    return [];
  }
  return aviso("aquí se usa «git remote -v», «git remote add origin dirección» o «git remote set-url origin dirección».");
}

// Copia en otro almacén los commits a los que se llega desde id.
function copiarCommits(desde, hacia, id) {
  for (const uno of Object.keys(antecesoresEn(desde, id))) {
    hacia[uno] = desde[uno];
  }
}

// " * [new branch]      main -> main": una línea de push o pull.
function lineaRef(bandera, resumen, origen, destino) {
  return linea(" " + bandera + " " + resumen.padEnd(17) + " " + origen + " -> " + destino);
}

// El aviso sobre el token sale una sola vez.
function avisoCredenciales(estado) {
  if (estado.github.avisoToken) {
    return [];
  }
  estado.github.avisoToken = true;
  return aviso("aquí no se piden usuario ni token. En tu computador, la primera vez que haces push, " +
    "Git pide tu usuario de GitHub y, como contraseña, tu token.");
}

function gitPush(estado, resto) {
  const repo = estado.repo;
  const remotos = remotosDe(repo);
  const opciones = resto.filter(function (palabra) { return palabra.startsWith("-"); });
  const lugares = resto.filter(function (palabra) { return !palabra.startsWith("-"); });
  const recordar = opciones.some(function (opcion) { return opcion === "-u" || opcion === "--set-upstream"; });
  const otras = opciones.filter(function (opcion) { return opcion !== "-u" && opcion !== "--set-upstream"; });
  if (otras.length > 0) {
    return aviso("aquí «git push» no acepta «" + otras[0] + "». Usa «git push» o «git push -u origin rama».");
  }
  if (lugares.length > 2) {
    return aviso("aquí se usa «git push» o «git push -u origin rama».");
  }
  if (lugares.length === 0 && Object.keys(remotos).length === 0) {
    return error("fatal: No configured push destination.\n" +
      "Either specify the URL from the command-line or configure a remote repository using\n\n" +
      "    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n\n" +
      "To push to multiple remotes at once, configure a remote group using\n\n" +
      "    git config remotes.<groupname> \"<remote1> <remote2>\"\n\nand then push using the group name\n\n" +
      "    git push <groupname>\n")
      .concat(aviso("primero conecta el repositorio con «git remote add origin dirección»."));
  }
  let remoto = lugares[0];
  let rama = lugares[1];
  if (!rama) {
    // Sin rama: la rama actual, hacia la rama remota que sigue.
    const sigue = repo.seguimiento[repo.rama];
    if (!sigue || (remoto && !sigue.startsWith(remoto + "/"))) {
      if (remoto && !(remoto in remotos)) {
        return errorRemotoDesconocido(remoto);
      }
      const nombre = remoto || Object.keys(remotos).sort()[0];
      return error("fatal: The current branch " + repo.rama + " has no upstream branch.\n" +
        "To push the current branch and set the remote as upstream, use\n\n" +
        "    git push --set-upstream " + nombre + " " + repo.rama + "\n\n" +
        "To have this happen automatically for branches without a tracking\n" +
        "upstream, see 'push.autoSetupRemote' in 'git help config'.\n")
        .concat(aviso("la primera vez, escribe «git push -u origin " + repo.rama + "»."));
    }
    remoto = sigue.slice(0, sigue.indexOf("/"));
    rama = repo.rama;
  }
  if (!(remoto in remotos)) {
    return errorRemotoDesconocido(remoto);
  }
  const url = remotos[remoto];
  const local = repo.ramas[rama];
  if (!local) {
    return error("error: src refspec " + rama + " does not match any\nerror: failed to push some refs to '" + url + "'")
      .concat(aviso(rama in repo.ramas || rama === repo.rama
        ? "la rama " + rama + " todavía no tiene commits."
        : "no tienes una rama llamada " + rama + ". Escribe «git branch» para ver las que hay."));
  }
  const destino = repoDeUrl(estado, url);
  if (destino.problema) {
    return destino.problema;
  }
  const github = estado.github;
  const gh = destino.repo;
  if (!puedeEscribir(gh, github.usuario)) {
    return error("remote: Permission to " + destino.clave + ".git denied to " + github.usuario + ".\n" +
      "fatal: unable to access '" + urlSinGit(url) + ".git/': The requested URL returned error: 403")
      .concat(aviso("no eres colaborador de ese repositorio. Pide que te inviten, y acepta la invitación en el panel " +
        "«GitHub simulado». Si quieres proponer un cambio sin ser colaborador, haz un fork."));
  }
  const salida = avisoCredenciales(estado);
  const remota = gh.ramas[rama];
  const recordarRama = function () {
    if (!recordar) {
      return [];
    }
    repo.seguimiento[rama] = remoto + "/" + rama;
    return [linea("branch '" + rama + "' set up to track '" + remoto + "/" + rama + "'.")];
  };
  if (remota === local) {
    repo.remotas[remoto + "/" + rama] = local;
    return salida.concat([linea("Everything up-to-date")], recordarRama());
  }
  if (remota && !antecesores(repo, local)[remota]) {
    const motivo = remota in repo.commits ? "non-fast-forward" : "fetch first";
    const consejo = motivo === "fetch first"
      ? "hint: Updates were rejected because the remote contains work that you do not\n" +
        "hint: have locally. This is usually caused by another repository pushing to\n" +
        "hint: the same ref. If you want to integrate the remote changes, use\n" +
        "hint: 'git pull' before pushing again.\n"
      : "hint: Updates were rejected because the tip of your current branch is behind\n" +
        "hint: its remote counterpart. If you want to integrate the remote changes,\n" +
        "hint: use 'git pull' before pushing again.\n";
    return salida.concat([linea("To " + url), linea(" ! " + "[rejected]".padEnd(17) + " " + rama + " -> " + rama + " (" + motivo + ")", "error")],
      error("error: failed to push some refs to '" + url + "'\n" + consejo +
        "hint: See the 'Note about fast-forwards' in 'git push --help' for details."),
      aviso("GitHub tiene commits que tú no tienes. Tráelos con «git pull» y vuelve a hacer push."));
  }
  copiarCommits(repo.commits, gh.commits, local);
  gh.ramas[rama] = local;
  if (!gh.principal || !gh.ramas[gh.principal]) {
    gh.principal = rama;
  }
  repo.remotas[remoto + "/" + rama] = local;
  registrarCommitsEnPRs(estado, destino.clave, rama, remota, local);
  if (!remota && rama !== gh.principal) {
    // GitHub sugiere abrir un pull request para la rama nueva.
    salida.push(linea("remote: "), linea("remote: Create a pull request for '" + rama + "' on GitHub by visiting:"),
      linea("remote:      https://github.com/" + destino.clave + "/pull/new/" + rama), linea("remote: "));
  }
  salida.push(linea("To " + url));
  salida.push(remota ? lineaRef(" ", corto(remota) + ".." + corto(local), rama, rama) : lineaRef("*", "[new branch]", rama, rama));
  return salida.concat(recordarRama());
}

// Trae de GitHub los commits de unas ramas y actualiza origin/<rama>.
// Devuelve las líneas que escribe Git, sin "From".
function traerRamas(estado, remoto, gh, ramas, conFetchHead) {
  const repo = estado.repo;
  const lineas = [];
  // Git alinea la columna con el nombre más largo de las ramas que muestra.
  const mostradas = ramas.filter(function (rama) {
    return conFetchHead || repo.remotas[remoto + "/" + rama] !== gh.ramas[rama];
  });
  const ancho = Math.max.apply(null, [10].concat(mostradas.map(function (rama) { return rama.length; })));
  for (const rama of ramas) {
    const id = gh.ramas[rama];
    const nombre = remoto + "/" + rama;
    const antes = repo.remotas[nombre];
    copiarCommits(gh.commits, repo.commits, id);
    repo.remotas[nombre] = id;
    // Desde Git 2.48, traer cambios también crea origin/HEAD.
    if (!repo.cabezaRemota && gh.ramas[gh.principal]) {
      repo.cabezaRemota = gh.principal;
    }
    if (conFetchHead) {
      lineas.push(linea(" * " + "branch".padEnd(17) + " " + rama.padEnd(ancho) + " -> FETCH_HEAD"));
    }
    if (!antes) {
      lineas.push(linea(" * " + "[new branch]".padEnd(17) + " " + rama.padEnd(ancho) + " -> " + nombre));
    } else if (antes !== id) {
      lineas.push(linea("   " + (corto(antes) + ".." + corto(id)).padEnd(17) + " " + rama.padEnd(ancho) + " -> " + nombre));
    }
  }
  return lineas;
}

function gitPull(estado, resto) {
  const repo = estado.repo;
  const remotos = remotosDe(repo);
  if (repo.fusion) {
    return integracionPendiente(repo, "Pulling");
  }
  const opciones = resto.filter(function (palabra) { return palabra.startsWith("-"); });
  const lugares = resto.filter(function (palabra) { return !palabra.startsWith("-"); });
  const conMerge = opciones.includes("--no-rebase");
  if (opciones.some(function (opcion) { return opcion !== "--no-rebase"; }) || lugares.length > 2) {
    return aviso("aquí se usa «git pull» o «git pull origin rama».");
  }
  let remoto = lugares[0];
  let rama = lugares[1];
  const sigue = repo.seguimiento[repo.rama];
  if (!rama) {
    if (remoto && !(remoto in remotos)) {
      return errorRemotoDesconocido(remoto);
    }
    if (!sigue || (remoto && !sigue.startsWith(remoto + "/"))) {
      return error("There is no tracking information for the current branch.\n" +
        "Please specify which branch you want to merge with.\n" +
        "See git-pull(1) for details.\n\n    git pull <remote> <branch>\n\n" +
        "If you wish to set tracking information for this branch you can do so with:\n\n" +
        "    git branch --set-upstream-to=" + (Object.keys(remotos).length === 1 ? Object.keys(remotos)[0] : "<remote>") +
        "/<branch> " + repo.rama + "\n")
        .concat(aviso(Object.keys(remotos).length === 0
          ? "este repositorio todavía no está conectado con GitHub. Usa «git remote add origin dirección»."
          : "di de dónde traer los cambios, por ejemplo: git pull origin main"));
    }
    remoto = sigue.slice(0, sigue.indexOf("/"));
  }
  if (!(remoto in remotos)) {
    return errorRemotoDesconocido(remoto);
  }
  const url = remotos[remoto];
  const destino = repoDeUrl(estado, url);
  if (destino.problema) {
    return destino.problema;
  }
  const gh = destino.repo;
  let antes;
  let otro;
  if (lugares[1]) {
    if (!gh.ramas[rama]) {
      return error("fatal: couldn't find remote ref " + rama)
        .concat(aviso("esa rama no está en GitHub. Revisa el nombre."));
    }
    antes = [linea("From " + urlSinGit(url))].concat(traerRamas(estado, remoto, gh, [rama], true));
    otro = gh.ramas[rama];
  } else {
    rama = sigue.slice(sigue.indexOf("/") + 1);
    // Git escribe primero la rama que se va a integrar y después las demás.
    const ramas = Object.keys(gh.ramas).sort().filter(function (una) { return una !== rama; });
    const lineas = traerRamas(estado, remoto, gh, gh.ramas[rama] ? [rama].concat(ramas) : ramas, false);
    antes = lineas.length ? [linea("From " + urlSinGit(url))].concat(lineas) : [];
    otro = repo.remotas[sigue];
    if (!otro) {
      return antes.concat(error("Your configuration specifies to merge with the ref 'refs/heads/" + rama + "'\n" +
        "from the remote, but no such ref was fetched."));
    }
  }
  return integrar(estado, {
    otro: otro,
    etiqueta: otro,
    mensaje: "Merge branch '" + rama + "' of " + urlSinGit(url) + (repo.rama === "main" ? "" : " into " + repo.rama),
    mensajeDado: null,
    antes: antes,
    revisar: function () {
      if (conMerge || estado.config["pull.rebase"] === "false") {
        return null;
      }
      return error("hint: You have divergent branches and need to specify how to reconcile them.\n" +
        "hint: You can do so by running one of the following commands sometime before\n" +
        "hint: your next pull:\nhint:\n" +
        "hint:   git config pull.rebase false  # merge\n" +
        "hint:   git config pull.rebase true   # rebase\n" +
        "hint:   git config pull.ff only       # fast-forward only\nhint:\n" +
        "hint: You can replace \"git config\" with \"git config --global\" to set a default\n" +
        "hint: preference for all repositories. You can also pass --rebase, --no-rebase,\n" +
        "hint: or --ff-only on the command line to override the configured default per\n" +
        "hint: invocation.\nfatal: Need to specify how to reconcile divergent branches.")
        .concat(aviso("las dos versiones avanzaron. Escribe una vez «git config --global pull.rebase false» " +
          "(une los cambios con un merge, como en el lab 19) y repite el git pull. En Git for Windows ya viene así."));
    }
  });
}

function gitClone(estado, resto) {
  if (resto.length === 0) {
    return error("fatal: You must specify a repository to clone.")
      .concat(aviso("escribe la dirección, por ejemplo: git clone https://github.com/companero-simulado/lista-de-lectura.git lista-de-mi-pareja"));
  }
  if (resto.length > 2 || resto.some(function (palabra) { return palabra.startsWith("-"); })) {
    return aviso("aquí se usa «git clone dirección» o «git clone dirección carpeta».");
  }
  if (esCarpetaDeTrabajo(estado, estado.ruta)) {
    return aviso("estás dentro de un repositorio. Sal con «cd ..» y clona desde Downloads. " +
      "Git real crearía un repositorio dentro de otro, y eso confunde.");
  }
  const url = resto[0];
  const nombre = resto[1] || urlSinGit(url).slice(urlSinGit(url).lastIndexOf("/") + 1);
  if (!/^[A-Za-z0-9._-]+$/.test(nombre) || /^\.+$/.test(nombre)) {
    return aviso("el nombre de la carpeta debe ir sin espacios, tildes ni barras, por ejemplo: lista-de-mi-pareja");
  }
  const ruta = resolverRuta(estado.ruta, nombre);
  if (todasLasCarpetas(estado).includes(ruta)) {
    return error("fatal: destination path '" + nombre + "' already exists and is not an empty directory.")
      .concat(aviso("ya tienes una carpeta con ese nombre. Elige otro al final, por ejemplo: git clone " + url + " lista-de-mi-pareja"));
  }
  const salida = [linea("Cloning into '" + nombre + "'...")];
  const origen = repoDeUrl(estado, url);
  if (origen.problema) {
    return salida.concat(origen.problema);
  }
  const gh = origen.repo;
  const principal = gh.ramas[gh.principal] ? gh.principal : "main";
  const repo = { rama: principal, ramas: {}, commits: {}, staging: {}, remotos: { origin: url }, remotas: {},
    seguimiento: {}, cabezaRemota: null };
  let archivos = {};
  for (const rama of Object.keys(gh.ramas)) {
    copiarCommits(gh.commits, repo.commits, gh.ramas[rama]);
    repo.remotas["origin/" + rama] = gh.ramas[rama];
  }
  if (gh.ramas[principal]) {
    repo.ramas[principal] = gh.ramas[principal];
    repo.seguimiento[principal] = "origin/" + principal;
    repo.cabezaRemota = principal;
    archivos = Object.assign({}, gh.commits[gh.ramas[principal]].archivos);
    repo.staging = Object.assign({}, archivos);
  } else {
    salida.push(linea("warning: You appear to have cloned an empty repository."));
  }
  estado.otras[ruta] = { archivos: archivos, repo: repo };
  return salida.concat(aviso("se creó la carpeta " + nombre + ". Entra en ella con «cd " + nombre + "»."));
}


// ============================================================
// GITHUB SIMULADO
// Repositorios, colaboradores, pull requests y forks. Cada función
// recibe el estado, lo cambia y devuelve { ok, mensaje }. El mensaje
// va en español y se muestra en el panel.
// ============================================================

function prepararGitHub(estado) {
  if (!estado.github) {
    estado.github = { usuario: USUARIO_GITHUB, repos: {}, prs: [], avisoToken: false };
  }
  return estado.github;
}

function puedeEscribir(gh, usuario) {
  return gh.dueno === usuario || gh.colaboradores.includes(usuario);
}

function resultado(ok, mensaje) {
  return { ok: ok, mensaje: mensaje };
}

// Crea un repositorio en GitHub. Con README, .gitignore o licencia, GitHub
// crea el primer commit: por eso el lab 20 pide el repositorio vacío.
function crearRepositorio(estado, nombre, opciones, dueno) {
  const github = prepararGitHub(estado);
  const propietario = dueno || github.usuario;
  const limpio = (nombre || "").trim();
  if (!/^[A-Za-z0-9._-]+$/.test(limpio) || /^\.+$/.test(limpio)) {
    return resultado(false, "El nombre solo puede tener letras sin tilde, números, puntos, guiones y guiones bajos.");
  }
  const clave = (propietario + "/" + limpio).toLowerCase();
  if (github.repos[clave]) {
    return resultado(false, "Ya tienes un repositorio llamado " + limpio + ".");
  }
  const gh = { dueno: propietario, nombre: limpio, ramas: {}, commits: {}, colaboradores: [], invitaciones: [],
    forkDe: null, principal: "main", pidioAjuste: false };
  const extra = opciones || {};
  const archivos = {};
  if (extra.readme) {
    archivos["README.md"] = "# " + limpio + "\n";
  }
  if (extra.gitignore) {
    archivos[".gitignore"] = "# Archivos que Git no registra\n";
  }
  if (extra.licencia) {
    archivos.LICENSE = "Licencia de ejemplo del simulador (texto inventado).\n";
  }
  if (Object.keys(archivos).length > 0) {
    const commit = fabricarCommit(estado, gh.commits, { mensaje: "Initial commit", padres: [], archivos: archivos,
      rama: "main", autor: propietario === COMPANERO.usuario ? COMPANERO : PERSONA });
    gh.ramas.main = commit.id;
  }
  github.repos[clave] = gh;
  return resultado(true, "Se creó " + clave + (Object.keys(archivos).length > 0
    ? ", con un primer commit. Un repositorio así no está vacío: el push de tu historia será rechazado."
    : ", vacío."));
}

function borrarRepositorio(estado, clave) {
  const github = prepararGitHub(estado);
  const gh = github.repos[clave];
  if (!gh || gh.dueno !== github.usuario) {
    return resultado(false, "Solo puedes borrar tus repositorios.");
  }
  delete github.repos[clave];
  github.prs = github.prs.filter(function (pr) { return pr.base.repo !== clave && pr.cabeza.repo !== clave; });
  return resultado(true, "Se borró " + clave + ". Tu carpeta y su historia siguen en tu computador.");
}

// Solo existe otra cuenta: la del compañero simulado. Él acepta solo.
function invitarColaborador(estado, clave, usuario) {
  const github = prepararGitHub(estado);
  const gh = github.repos[clave];
  const nombre = (usuario || "").trim().toLowerCase();
  if (!gh || gh.dueno !== github.usuario) {
    return resultado(false, "Solo puedes invitar personas a tus repositorios.");
  }
  if (nombre === github.usuario) {
    return resultado(false, "No puedes invitarte a ti: ya eres la dueña o el dueño del repositorio.");
  }
  if (nombre !== COMPANERO.usuario) {
    return resultado(false, "En el simulador solo existe otra cuenta: " + COMPANERO.usuario + ".");
  }
  if (gh.colaboradores.includes(nombre)) {
    return resultado(false, COMPANERO.usuario + " ya es colaborador.");
  }
  gh.colaboradores.push(nombre);
  return resultado(true, "Invitaste a " + COMPANERO.usuario + ". El compañero simulado aceptó la invitación: ya puede hacer push.");
}

function aceptarInvitacion(estado, clave) {
  const github = prepararGitHub(estado);
  const gh = github.repos[clave];
  if (!gh || !gh.invitaciones.includes(github.usuario)) {
    return resultado(false, "No tienes una invitación a ese repositorio.");
  }
  gh.invitaciones = gh.invitaciones.filter(function (uno) { return uno !== github.usuario; });
  gh.colaboradores.push(github.usuario);
  return resultado(true, "Aceptaste la invitación. Ya eres colaborador de " + clave + " y puedes hacer push.");
}

// Una copia del repositorio en tu cuenta, con otro nombre si hace falta.
function hacerFork(estado, clave, nombreNuevo) {
  const github = prepararGitHub(estado);
  const original = github.repos[clave];
  if (!original) {
    return resultado(false, "Ese repositorio no existe.");
  }
  if (original.dueno === github.usuario) {
    return resultado(false, "No puedes hacer fork de tu propio repositorio.");
  }
  if (Object.keys(original.ramas).length === 0) {
    return resultado(false, "Ese repositorio está vacío: no hay nada que copiar.");
  }
  const creado = crearRepositorio(estado, nombreNuevo, {}, github.usuario);
  if (!creado.ok) {
    return resultado(false, creado.mensaje + " Elige otro nombre para el fork, por ejemplo lista-de-lectura-de-mi-pareja.");
  }
  const copia = github.repos[(github.usuario + "/" + nombreNuevo.trim()).toLowerCase()];
  copia.commits = Object.assign({}, original.commits);
  copia.ramas = Object.assign({}, original.ramas);
  copia.principal = original.principal;
  copia.forkDe = clave;
  return resultado(true, "Se creó el fork " + github.usuario + "/" + nombreNuevo.trim() +
    ". Clónalo, cambia algo en una rama, haz push y abre un pull request hacia " + clave + ".");
}


// ---------- Pull requests ----------

function buscarPR(estado, clave, numero) {
  return prepararGitHub(estado).prs.find(function (pr) { return pr.base.repo === clave && pr.numero === numero; }) || null;
}

function prsDe(estado, clave) {
  return prepararGitHub(estado).prs.filter(function (pr) { return pr.base.repo === clave; });
}

// Los commits de la rama que todavía no están en la base.
function commitsNuevos(commits, base, cabeza) {
  const deBase = antecesoresEn(commits, base);
  return Object.keys(antecesoresEn(commits, cabeza))
    .filter(function (id) { return !deBase[id]; })
    .map(function (id) { return commits[id]; })
    .sort(function (a, b) { return a.orden - b.orden; });
}

// Lo que muestra la página de un pull request.
function datosPR(estado, pr) {
  const github = prepararGitHub(estado);
  const base = github.repos[pr.base.repo];
  const cabeza = github.repos[pr.cabeza.repo];
  const commits = Object.assign({}, base ? base.commits : {}, cabeza ? cabeza.commits : {});
  let desde;
  let hasta;
  let conflictos = [];
  let lista = [];
  if (pr.estado === "integrado") {
    desde = commits[pr.comparacion.desde];
    hasta = commits[pr.comparacion.hasta];
  } else {
    const idBase = base && base.ramas[pr.base.rama];
    const idCabeza = cabeza && cabeza.ramas[pr.cabeza.rama];
    if (!idBase || !idCabeza) {
      return { commits: [], archivos: [], conflictos: [], falta: true };
    }
    desde = baseComun(commits, idBase, idCabeza);
    hasta = commits[idCabeza];
    lista = commitsNuevos(commits, idBase, idCabeza);
    if (!antecesoresEn(commits, idCabeza)[idBase]) {
      conflictos = Object.keys(mezclarArchivos(desde ? desde.archivos : {}, commits[idBase].archivos,
        hasta.archivos, "x").conflictos);
    }
  }
  const antes = desde ? desde.archivos : {};
  const archivos = archivosDistintos(antes, hasta.archivos).map(function (nombre) {
    let viejo = 0;
    let nuevo = 0;
    const filas = compararLineas(antes[nombre] || "", hasta.archivos[nombre] || "").map(function (cambio) {
      if (cambio.signo !== "+") {
        viejo = viejo + 1;
      }
      if (cambio.signo !== "-") {
        nuevo = nuevo + 1;
      }
      return { signo: cambio.signo, texto: cambio.texto.replace("\0", ""),
        viejo: cambio.signo === "+" ? null : viejo, nuevo: cambio.signo === "-" ? null : nuevo };
    });
    return { nombre: nombre, filas: filas };
  });
  return { commits: lista, archivos: archivos, conflictos: conflictos, falta: false };
}

function abrirPR(estado, datos) {
  const github = prepararGitHub(estado);
  const base = github.repos[datos.baseRepo];
  const cabeza = github.repos[datos.cabezaRepo];
  const autor = datos.autor || github.usuario;
  if (!base || !cabeza) {
    return resultado(false, "Ese repositorio no existe.");
  }
  if (!cabeza.ramas[datos.rama]) {
    return resultado(false, "La rama " + datos.rama + " no está en GitHub. Súbela antes con git push -u origin " + datos.rama + ".");
  }
  if (!base.ramas[datos.baseRama]) {
    return resultado(false, "La rama " + datos.baseRama + " no está en " + datos.baseRepo + ".");
  }
  if (datos.baseRepo === datos.cabezaRepo && datos.rama === datos.baseRama) {
    return resultado(false, "Elige dos ramas distintas: la base (donde se integra) y la de tus cambios.");
  }
  const commits = Object.assign({}, base.commits, cabeza.commits);
  if (commitsNuevos(commits, base.ramas[datos.baseRama], cabeza.ramas[datos.rama]).length === 0) {
    return resultado(false, "There isn't anything to compare: la rama " + datos.rama + " no tiene commits que " +
      datos.baseRama + " no tenga.");
  }
  if (!(datos.titulo || "").trim()) {
    return resultado(false, "Escribe un título: una frase corta que diga qué cambia.");
  }
  const repetido = github.prs.find(function (pr) {
    return pr.estado === "abierto" && pr.cabeza.repo === datos.cabezaRepo && pr.cabeza.rama === datos.rama &&
      pr.base.repo === datos.baseRepo;
  });
  if (repetido) {
    return resultado(false, "Ya hay un pull request abierto para esa rama: el #" + repetido.numero + ".");
  }
  const pr = {
    numero: prsDe(estado, datos.baseRepo).length + 1,
    base: { repo: datos.baseRepo, rama: datos.baseRama },
    cabeza: { repo: datos.cabezaRepo, rama: datos.rama },
    titulo: datos.titulo.trim(),
    descripcion: (datos.descripcion || "").trim(),
    autor: autor,
    estado: "abierto",
    eventos: []
  };
  // La conversación empieza con los commits de la rama.
  for (const commit of commitsNuevos(commits, base.ramas[datos.baseRama], cabeza.ramas[datos.rama])) {
    pr.eventos.push({ tipo: "commit", autor: (commit.autor && commit.autor.usuario) || github.usuario,
      texto: titulo(commit), id: commit.id });
  }
  github.prs.push(pr);
  return Object.assign(resultado(true, "Se abrió el pull request #" + pr.numero + "."), { pr: pr });
}

// Cuando llegan commits nuevos a una rama con un pull request abierto,
// la conversación los muestra.
function registrarCommitsEnPRs(estado, clave, rama, antes, despues) {
  const github = prepararGitHub(estado);
  const gh = github.repos[clave];
  for (const pr of github.prs) {
    if (pr.estado === "abierto" && pr.cabeza.repo === clave && pr.cabeza.rama === rama && antes) {
      for (const commit of commitsNuevos(gh.commits, antes, despues)) {
        pr.eventos.push({ tipo: "commit", autor: (commit.autor && commit.autor.usuario) || github.usuario,
          texto: titulo(commit), id: commit.id });
      }
    }
  }
}

function comentarPR(estado, pr, datos) {
  const texto = (datos.texto || "").trim();
  if (!texto) {
    return resultado(false, "Escribe el comentario antes de enviarlo.");
  }
  if (pr.estado !== "abierto") {
    return resultado(false, "Este pull request ya se cerró.");
  }
  const evento = { tipo: "comentario", autor: datos.autor || prepararGitHub(estado).usuario, texto: texto };
  if (datos.archivo) {
    evento.archivo = datos.archivo;
    evento.linea = datos.linea;
    evento.codigo = datos.codigo;
  }
  if (typeof datos.respuestaA === "number") {
    evento.respuestaA = datos.respuestaA;
  }
  pr.eventos.push(evento);
  return resultado(true, datos.archivo ? "Se agregó el comentario en " + datos.archivo + ", línea " + datos.linea + "." : "Se agregó el comentario.");
}

function pedirCambiosPR(estado, pr, texto) {
  const github = prepararGitHub(estado);
  if (pr.estado !== "abierto") {
    return resultado(false, "Este pull request ya se cerró.");
  }
  if (pr.autor === github.usuario) {
    return resultado(false, "Quien abre un pull request no puede pedirse cambios. Escribe un comentario.");
  }
  if (!(texto || "").trim()) {
    return resultado(false, "Escribe qué cambio pides.");
  }
  pr.eventos.push({ tipo: "cambios", autor: github.usuario, texto: texto.trim() });
  return resultado(true, "Pediste cambios en el pull request #" + pr.numero + ".");
}

function aprobarPR(estado, pr, quien) {
  const github = prepararGitHub(estado);
  const usuario = quien || github.usuario;
  if (pr.estado !== "abierto") {
    return resultado(false, "Este pull request ya se cerró.");
  }
  if (pr.autor === usuario) {
    return resultado(false, "Quien abre un pull request no puede aprobarlo. Lo revisa la dueña o el dueño del repositorio.");
  }
  if (!puedeEscribir(github.repos[pr.base.repo], usuario)) {
    return resultado(false, "Solo la dueña o el dueño y los colaboradores pueden aprobar.");
  }
  pr.eventos.push({ tipo: "aprobacion", autor: usuario });
  return resultado(true, "Aprobaste el pull request #" + pr.numero + ".");
}

function integrarPR(estado, pr, quien) {
  const github = prepararGitHub(estado);
  const usuario = quien || github.usuario;
  const base = github.repos[pr.base.repo];
  const cabeza = github.repos[pr.cabeza.repo];
  if (pr.estado !== "abierto") {
    return resultado(false, "Este pull request ya se cerró.");
  }
  if (!puedeEscribir(base, usuario)) {
    return resultado(false, "Solo la dueña o el dueño y los colaboradores pueden hacer merge.");
  }
  const datos = datosPR(estado, pr);
  if (datos.falta) {
    return resultado(false, "Falta una de las ramas del pull request.");
  }
  if (datos.conflictos.length > 0) {
    return resultado(false, "This branch has conflicts that must be resolved: hay conflictos en " +
      datos.conflictos.join(", ") + ". Quien abrió el pull request debe resolverlos en su computador.");
  }
  const idBase = base.ramas[pr.base.rama];
  const idCabeza = cabeza.ramas[pr.cabeza.rama];
  copiarCommits(cabeza.commits, base.commits, idCabeza);
  const comun = baseComun(base.commits, idBase, idCabeza);
  const archivos = mezclarArchivos(comun ? comun.archivos : {}, base.commits[idBase].archivos,
    base.commits[idCabeza].archivos, "x").archivos;
  const commit = fabricarCommit(estado, base.commits, {
    mensaje: "Merge pull request #" + pr.numero + " from " + cabeza.dueno + "/" + pr.cabeza.rama + "\n\n" + pr.titulo,
    padres: [idBase, idCabeza], archivos: archivos, rama: pr.base.rama,
    autor: usuario === COMPANERO.usuario ? COMPANERO : PERSONA
  });
  base.ramas[pr.base.rama] = commit.id;
  pr.estado = "integrado";
  pr.comparacion = { desde: comun ? comun.id : null, hasta: idCabeza };
  pr.eventos.push({ tipo: "merge", autor: usuario, id: commit.id });
  return resultado(true, "Se hizo merge del pull request #" + pr.numero + " en " + pr.base.rama + ". " +
    "Para tenerlo en tu computador: git switch " + pr.base.rama + " y git pull.");
}


// ---------- Compañero simulado ----------
// Hace lo que haría tu pareja en los labs 21 y 22. No es una persona.

const REPO_COMPANERO = COMPANERO.usuario + "/lista-de-lectura";
const AUTOR_COMPANERO = { nombre: COMPANERO.nombre, correo: COMPANERO.correo, usuario: COMPANERO.usuario };

// La historia de los labs 18 y 19, hecha con los mismos comandos.
// hasta: "lab19" (dos commits) o "lab20" (el lab 19 completo).
function avanzarHistoria(estado, hasta) {
  estado.ruta = CARPETA_REPO;
  const pasos = function (lista) {
    for (const paso of lista) {
      if (typeof paso === "function") {
        paso();
      } else {
        ejecutarComando(estado, paso);
      }
    }
  };
  const cambiar = function (nombre, antes, despues) {
    return function () { estado.archivos[nombre] = estado.archivos[nombre].replace(antes, despues); };
  };
  pasos(["git init", "git add index.html estilos.css app.js", "git commit -m \"Crea la página de la lista de lectura\"",
    cambiar("index.html", "quiero leer.", "quiero leer este mes."), "git add index.html",
    "git commit -m \"Aclara el texto de introducción\""]);
  if (hasta === "lab19") {
    return;
  }
  pasos(["git branch mejora-boton", "git switch mejora-boton", cambiar("estilos.css", "#555555", "#0b4f8a"),
    "git add estilos.css", "git commit -m \"Cambia el color del botón\"", "git switch main", "git merge mejora-boton",
    function () { estado.archivos[".gitignore"] = "config.local.json\nnotas-personales.txt\n"; },
    "git add .gitignore", "git commit -m \"Ignora los archivos locales\"",
    function () { estado.archivos["ejemplo-secreto.txt"] = "clave=CLAVE-DE-EJEMPLO-NO-REAL\n"; },
    "git add ejemplo-secreto.txt", "git commit -m \"Agrega un archivo de ejemplo\"",
    cambiar(".gitignore", "notas-personales.txt\n", "notas-personales.txt\nejemplo-secreto.txt\n"),
    "git add .gitignore", "git commit -m \"Ignora el archivo de ejemplo\""]);
}

function repoDelCompanero(estado) {
  const github = prepararGitHub(estado);
  if (!github.repos[REPO_COMPANERO]) {
    const temporal = crearEstado(estado.base);
    temporal.orden = estado.orden;
    avanzarHistoria(temporal, "lab20");
    estado.orden = temporal.orden;
    crearRepositorio(estado, "lista-de-lectura", {}, COMPANERO.usuario);
    const gh = github.repos[REPO_COMPANERO];
    for (const commit of Object.values(temporal.repo.commits)) {
      commit.autor = AUTOR_COMPANERO;
    }
    gh.commits = temporal.repo.commits;
    gh.ramas = { main: temporal.repo.ramas.main, "mejora-boton": temporal.repo.ramas["mejora-boton"] };
  }
  return github.repos[REPO_COMPANERO];
}

// Un commit del compañero en una rama de un repositorio de GitHub.
function commitDelCompanero(estado, gh, rama, desde, mensaje, cambiar) {
  const anterior = gh.commits[gh.ramas[rama] || gh.ramas[desde]];
  const archivos = Object.assign({}, anterior.archivos);
  cambiar(archivos);
  const commit = fabricarCommit(estado, gh.commits, { mensaje: mensaje, padres: [anterior.id], archivos: archivos,
    rama: rama, autor: AUTOR_COMPANERO });
  const antes = gh.ramas[rama];
  gh.ramas[rama] = commit.id;
  return { commit: commit, antes: antes };
}

function agregarLibro(texto, libro) {
  const conLista = /(const libros = \[[^\]]*?)\s*\]/;
  return conLista.test(texto)
    ? texto.replace(conLista, "$1, \"" + libro + "\"]")
    : texto + "\n// Otro libro para la lista: " + libro + "\n";
}

function companeroInvita(estado) {
  const github = prepararGitHub(estado);
  const gh = repoDelCompanero(estado);
  if (gh.colaboradores.includes(github.usuario)) {
    return resultado(false, "Ya eres colaborador del repositorio del compañero.");
  }
  if (!gh.invitaciones.includes(github.usuario)) {
    gh.invitaciones.push(github.usuario);
  }
  return resultado(true, "El compañero simulado te invitó a " + REPO_COMPANERO + ". Acéptala con «Accept invitation», en GitHub simulado.");
}

function companeroAbrePR(estado) {
  const github = prepararGitHub(estado);
  const clave = (github.usuario + "/lista-de-lectura").toLowerCase();
  const gh = github.repos[clave];
  if (!gh || !gh.ramas.main) {
    return resultado(false, "Primero crea tu repositorio lista-de-lectura y sube main con git push -u origin main.");
  }
  if (!gh.colaboradores.includes(COMPANERO.usuario)) {
    return resultado(false, "Primero invita a " + COMPANERO.usuario + " como colaborador: abre tu repositorio y ve a Settings > Collaborators.");
  }
  const abierto = github.prs.find(function (pr) { return pr.base.repo === clave && pr.autor === COMPANERO.usuario && pr.estado === "abierto"; });
  if (abierto) {
    return resultado(false, "El compañero ya tiene abierto el pull request #" + abierto.numero + ". Revísalo.");
  }
  let rama = "agrega-libro";
  for (let numero = 2; gh.ramas[rama]; numero = numero + 1) {
    rama = "agrega-libro-" + numero;
  }
  commitDelCompanero(estado, gh, rama, "main", "Agrega un libro a la lista", function (archivos) {
    archivos["app.js"] = agregarLibro(archivos["app.js"] || "", "diario de una semilla");
  });
  const abiertoAhora = abrirPR(estado, { baseRepo: clave, baseRama: "main", cabezaRepo: clave, rama: rama,
    autor: COMPANERO.usuario, titulo: "Agrega un libro a la lista",
    descripcion: "Qué cambió: agregué «diario de una semilla» a la lista de app.js.\n" +
      "Por qué: es un libro que quiero recomendar.\n" +
      "Cómo lo probé: abrí la página, pulsé «Contar libros» y dijo que hay un libro más." });
  return resultado(abiertoAhora.ok, abiertoAhora.ok
    ? "El compañero simulado abrió el pull request #" + abiertoAhora.pr.numero + " en tu repositorio. Revísalo: abre «Files changed»."
    : abiertoAhora.mensaje);
}

// Responde a tu comentario con un commit nuevo en la misma rama.
function companeroResponde(estado) {
  const github = prepararGitHub(estado);
  const pr = github.prs.find(function (uno) {
    return uno.autor === COMPANERO.usuario && uno.estado === "abierto";
  });
  if (!pr) {
    return resultado(false, "El compañero no tiene un pull request abierto en tu repositorio.");
  }
  const ultimoSuyo = pr.eventos.map(function (evento) { return evento.autor; }).lastIndexOf(COMPANERO.usuario);
  const pendiente = pr.eventos.findIndex(function (evento, posicion) {
    return evento.tipo === "comentario" && evento.autor === github.usuario && posicion > ultimoSuyo;
  });
  if (pendiente === -1) {
    return resultado(false, "El compañero espera tu comentario. Déjalo en una línea, en «Files changed», con una petición de ajuste.");
  }
  const gh = github.repos[pr.cabeza.repo];
  const hecho = commitDelCompanero(estado, gh, pr.cabeza.rama, pr.cabeza.rama, "Escribe el título del libro con mayúscula",
    function (archivos) {
      archivos["app.js"] = (archivos["app.js"] || "").replace("diario de una semilla", "Diario de una semilla");
    });
  registrarCommitsEnPRs(estado, pr.cabeza.repo, pr.cabeza.rama, hecho.antes, hecho.commit.id);
  pr.eventos.push({ tipo: "comentario", autor: COMPANERO.usuario, respuestaA: pendiente,
    texto: "Listo: hice el ajuste en un commit nuevo, en la misma rama. Escribí el título con mayúscula inicial." });
  return resultado(true, "El compañero simulado respondió a tu comentario y subió un commit nuevo al pull request #" + pr.numero + ".");
}

// Revisa tu pull request en su repositorio (o desde tu fork).
function companeroRevisa(estado) {
  const github = prepararGitHub(estado);
  const pr = github.prs.find(function (uno) {
    return uno.estado === "abierto" && uno.autor === github.usuario && github.repos[uno.base.repo].dueno === COMPANERO.usuario;
  });
  if (!pr) {
    return resultado(false, "No tienes un pull request abierto en el repositorio del compañero.");
  }
  const datos = datosPR(estado, pr);
  const gh = github.repos[pr.base.repo];
  const comentar = function (texto, archivo) {
    const evento = { tipo: "comentario", autor: COMPANERO.usuario, texto: texto };
    if (archivo) {
      const fila = archivo.filas.find(function (una) { return una.signo === "+"; }) || archivo.filas[0];
      evento.archivo = archivo.nombre;
      evento.linea = fila.nuevo;
      evento.codigo = fila.texto;
    }
    pr.eventos.push(evento);
  };
  if (datos.conflictos.length > 0) {
    comentar("Tu pull request tiene conflictos con main en " + datos.conflictos.join(", ") + ". " +
      "Resuélvelos en tu computador: en tu rama, git pull origin main, elige el texto, borra los marcadores, " +
      "git add, git commit y git push.");
    return resultado(true, "El compañero simulado encontró conflictos y dejó un comentario en el pull request #" + pr.numero + ".");
  }
  const pedido = pr.eventos.findIndex(function (evento) { return evento.autor === COMPANERO.usuario && evento.tipo === "comentario" && evento.archivo; });
  if (!gh.pidioAjuste && pedido === -1) {
    gh.pidioAjuste = true;
    comentar("Gracias, se entiende el cambio. ¿Puedes agregar un libro más en esta misma línea? " +
      "Hazlo con un commit nuevo en tu rama y contesta este comentario.", datos.archivos[0]);
    return resultado(true, "El compañero simulado revisó el pull request #" + pr.numero + " y pidió un ajuste en una línea. Míralo en la conversación.");
  }
  if (pedido !== -1 && !pr.eventos.slice(pedido).some(function (evento) { return evento.tipo === "commit"; })) {
    return resultado(false, "El compañero espera un commit nuevo en tu rama con el ajuste. Haz el cambio, git commit y git push.");
  }
  aprobarPR(estado, pr, COMPANERO.usuario);
  pr.eventos.push({ tipo: "comentario", autor: COMPANERO.usuario, texto: "Revisé con los criterios del laboratorio. Se ve bien: lo integro." });
  const integrado = integrarPR(estado, pr, COMPANERO.usuario);
  return resultado(integrado.ok, integrado.ok
    ? "El compañero simulado aprobó e hizo merge del pull request #" + pr.numero + "."
    : integrado.mensaje);
}

// Cambia el título en su main, para el conflicto del lab 22.
function companeroCambiaTitulo(estado) {
  const gh = repoDelCompanero(estado);
  const actual = gh.commits[gh.ramas.main].archivos["index.html"] || "";
  if (actual.includes("Lecturas para el fin de semana")) {
    return resultado(false, "El compañero ya cambió el título en main.");
  }
  commitDelCompanero(estado, gh, "main", "main", "Cambia el título de la página", function (archivos) {
    archivos["index.html"] = (archivos["index.html"] || "").replace(/<h1>[^<]*<\/h1>/, "<h1>Lecturas para el fin de semana</h1>");
  });
  return resultado(true, "El compañero simulado cambió el título en main y lo subió a GitHub: ahora dice «Lecturas para el fin de semana». " +
    "Tu clon todavía no tiene ese cambio.");
}
