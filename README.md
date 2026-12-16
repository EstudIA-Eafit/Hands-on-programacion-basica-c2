# Laboratorios prácticos · Programación Básica - C2

Sitio web con laboratorios de programación para principiantes.
Cada laboratorio tiene tareas cortas, un editor de código y una vista
previa que se actualiza mientras la persona escribe.

- No hay que instalar nada para usarlo: funciona en el navegador.
- Es un sitio estático: solo HTML, CSS y JavaScript, sin librerías externas.
- No recoge datos. El avance de cada persona se guarda solo en su navegador.

---

## Contenido

1. [Cómo está organizado](#cómo-está-organizado)
2. [Probar el sitio en tu computador](#probar-el-sitio-en-tu-computador)
3. [Publicar en GitHub Pages](#publicar-en-github-pages)
4. [Agregar un laboratorio nuevo](#agregar-un-laboratorio-nuevo)
5. [Formato de lab.json](#formato-de-labjson)
6. [Laboratorios con varios proyectos](#laboratorios-con-varios-proyectos)
7. [Contrato para JavaScript (labs 03 a 10)](#contrato-para-javascript-labs-03-a-10)
8. [Laboratorios con JavaScript (labs 05 a 10)](#laboratorios-con-javascript-labs-05-a-10)
9. [Tabla de casos de prueba](#tabla-de-casos-de-prueba)
10. [Laboratorios de depuración (labs 11 a 13)](#laboratorios-de-depuración-labs-11-a-13)
11. [Bitácora de depuración](#bitácora-de-depuración)
12. [Laboratorios de validación y revisión (labs 14 a 16)](#laboratorios-de-validación-y-revisión-labs-14-a-16)
13. [Tabla de hallazgos](#tabla-de-hallazgos)
14. [Registro de IA](#registro-de-ia)
15. [Para el profesor: los errores puestos a propósito](#para-el-profesor-los-errores-puestos-a-propósito)
16. [Laboratorios de Git (labs 17 a 19)](#laboratorios-de-git-labs-17-a-19)
17. [Laboratorios de GitHub (labs 20 a 22)](#laboratorios-de-github-labs-20-a-22)
18. [Laboratorios de publicación (labs 23 a 25)](#laboratorios-de-publicación-labs-23-a-25)
19. [Simulador de Git y GitHub](#simulador-de-git-y-github)
20. [Trabajo final](#trabajo-final)
21. [Formato de labs/labs.json](#formato-de-labslabsjson)
22. [Editor con colores y tema claro u oscuro](#editor-con-colores-y-tema-claro-u-oscuro)
23. [Límites conocidos](#límites-conocidos)

---

## Cómo está organizado

```
/
├── index.html              Portada: muestra la lista de laboratorios
├── laboratorio.html        Página de laboratorio, la misma para todos
├── git/simulador.html       Simulador de Git y GitHub (enlazado desde los labs 17 a 22)
├── trabajo-final/
│   ├── index.html          Indicaciones del trabajo final (enlazada desde la portada)
│   └── plantillas/         README.md, PRUEBAS.md, BITACORA.md e IA.md para descargar
├── README.md               Este archivo
├── .nojekyll               Archivo vacío para GitHub Pages (ver abajo)
├── .github/
│   ├── workflows/publicar.yml   Publica el sitio al subir cambios a main
│   └── scripts/revisar_labs.py  Revisa los laboratorios antes de publicar
├── assets/
│   ├── css/sitio.css       Estilos de todo el sitio
│   └── js/
│       ├── tema.js         Tema claro u oscuro y su botón (todas las páginas)
│       ├── curso.js        Escribe el nombre del curso en todas las páginas
│       │                   (busca labs.json desde su propia carpeta)
│       ├── portada.js      Arma la lista de la portada
│       ├── resaltado.js    Pinta de colores el código HTML, CSS y JS del editor
│       ├── laboratorio.js  Tareas, editor, vista previa y botones
│       ├── git-simulado.js   Simulador: los comandos y sus respuestas
│       └── simulador-git.js  Simulador: terminal, esquema, dibujo y editor
├── labs/
│   ├── labs.json           Catálogo: la lista de laboratorios
│   ├── _plantilla/         Laboratorio vacío para copiar (con dos proyectos)
│   ├── 01-html-basico/
│   │   ├── lab.json        Datos y tareas del laboratorio
│   │   └── inicio/         Archivos con los que empieza la práctica
│   ├── 02-html-css/
│   │   ├── lab.json
│   │   └── inicio/
│   ├── 03-modelo-de-cajas/ Laboratorio con tres proyectos para elegir
│   │   ├── lab.json
│   │   └── inicio/
│   │       ├── eventos/    Una carpeta por proyecto,
│   │       ├── tienda/     cada una con los mismos archivos
│   │       └── servicios/
│   ├── 04-flexbox-grid/    Sigue con el proyecto elegido en el 03
│   │   ├── lab.json
│   │   └── inicio/
│   │       ├── eventos/
│   │       ├── tienda/
│   │       └── servicios/
│   ├── 05-datos/           Encuentro 3: JavaScript. Los mismos tres proyectos,
│   ├── 06-funciones/       cada uno con index.html, estilos.css y app.js
│   ├── 07-dom/
│   ├── 08-eventos/         Encuentro 4: eventos, formularios y validación.
│   ├── 09-formularios/     Los mismos tres proyectos y los mismos archivos
│   ├── 10-validacion/      Su lab.json trae una tabla de casos de prueba
│   ├── 11-errores-de-sintaxis/      Encuentro 5: depuración con DevTools.
│   ├── 12-recursos-y-presentacion/  Sin editor: inicio/ es una página con
│   ├── 13-depurar-el-proyecto/      errores que se abre y se descarga como .zip
│   ├── 14-validar-html-y-css/       Encuentro 6: validación, IA y regresión.
│   ├── 15-revisar-sugerencias-de-ia/  El 14 y el 15 sin editor, como el 11 al 13.
│   ├── 16-regresion/                Con editor y la tabla de casos del lab 10
│   ├── 17-instalar-git/             Encuentro 7: Git. Solo lab.json, sin archivos
│   ├── 18-registrar-versiones/      inicio/ es el repositorio de práctica (.zip)
│   ├── 19-ramas-e-ignorar/          Los mismos archivos, como quedan tras el 18
│   ├── 20-cuenta-token-push/        Encuentro 8: GitHub. Solo lab.json, sin archivos
│   ├── 21-colaborar-pull-request/   En pareja: tabla de turnos
│   ├── 22-conflictos/               En pareja: el conflicto y el fork
│   ├── 23-ordenar-y-documentar/     Encuentro 9: carpetas, rutas y README
│   ├── 24-publicar-github-pages/    Solo lab.json, como el 23
│   └── 25-local-frente-a-publicado/ Con bitácora y extras/Portada.png, la imagen
│                                    que se descarga (con P mayúscula a propósito)
└── material/               Plantillas originales de clase
```

Cómo funciona:

- La **portada** (`index.html`) lee `labs/labs.json` y muestra una tarjeta por
  cada laboratorio.
- Cada tarjeta lleva a `laboratorio.html?lab=NOMBRE-DE-CARPETA`. Esa página lee
  `labs/NOMBRE-DE-CARPETA/lab.json` y los archivos de `inicio/`, y arma todo.
- Si el laboratorio ofrece varios proyectos, la página primero pide elegir uno
  y después lee los archivos de `inicio/NOMBRE-DEL-PROYECTO/`.

Por eso, para agregar un laboratorio **no hace falta tocar HTML ni JavaScript**:
solo carpetas y archivos JSON.

> **¿Por qué el archivo `.nojekyll`?** Con la publicación por GitHub Actions
> no hace falta. Se deja por si alguien publica con la opción
> **Deploy from a branch**: en ese modo GitHub ignora las carpetas que
> empiezan con guion bajo, como `_plantilla`, y este archivo vacío lo impide.

---

## Probar el sitio en tu computador

El sitio **no funciona si abres `index.html` con doble clic**. El navegador no
deja leer los archivos JSON desde el disco. Necesitas un servidor local, que es
un programa pequeño que sirve las páginas como lo haría internet.

### Opción A: con Python

1. Instala Python desde <https://www.python.org/downloads/> si no lo tienes.
   En Windows, marca la casilla **"Add Python to PATH"** al instalar.
2. Abre una terminal en la carpeta del proyecto:
   - **Windows:** abre la carpeta en el Explorador, escribe `cmd` en la barra
     de direcciones y pulsa Enter.
   - **macOS o Linux:** abre la Terminal y escribe `cd ` seguido de la ruta de
     la carpeta.
3. Escribe este comando y pulsa Enter:

   ```
   python -m http.server 8000
   ```

   En macOS o Linux puede ser `python3` en lugar de `python`.
4. Abre el navegador en <http://localhost:8000/>.
5. Para apagar el servidor, vuelve a la terminal y pulsa `Ctrl + C`.

### Opción B: con Visual Studio Code

1. Instala la extensión **Live Server**.
2. Abre la carpeta del proyecto en VS Code.
3. Haz clic derecho en `index.html` y elige **Open with Live Server**.

### Qué revisar antes de publicar

- La portada muestra todos los laboratorios.
- Cada laboratorio abre, muestra sus tareas y la vista previa.
- Al escribir en el editor, la vista previa cambia y el código se ve de colores.
- En el editor, Tab agrega 2 espacios. Esc y después Tab sale del editor.
- La flecha junto al título **Tareas** cierra el panel de tareas y el editor
  y el resultado se hacen más anchos. En pantalla grande la flecha apunta a
  la izquierda (‹) con el panel abierto y a la derecha (›) cerrado; cerrado,
  queda solo una franja con la flecha. En celular y pantallas medianas apunta
  hacia arriba (˄) abierto y hacia abajo (˅) cerrado. Al pasar el mouse dice
  «Ocultar tareas» o «Mostrar tareas». Al abrir de nuevo un laboratorio, las
  tareas se ven.
- El botón **Cambiar a tema oscuro / claro** de la cabecera cambia los colores
  de todo el sitio, y el tema se mantiene al pasar a otra página.
- El botón **Abrir vista previa en pestaña nueva** muestra el código del
  editor, con tus cambios.
- Los enlaces de "Descargar" bajan los archivos de inicio.
- En los labs 03 a 07: el proyecto que eliges en el 03 aparece ya elegido
  en los demás, y el botón **Cambiar de proyecto** funciona.
- En los labs 05 a 07: hay una pestaña **JS**. Al pulsar **Abrir vista
  previa en pestaña nueva**, el código JS del editor se ejecuta en esa
  pestaña y lo que muestra `console.log` aparece en su consola (F12 >
  Consola). En el lab 07, con las tareas resueltas, aparecen las 6 tarjetas
  con los estilos del lab 04.
- En los labs 08 a 10, en la pestaña nueva: el buscador filtra las tarjetas,
  el botón de cada tarjeta elige su opción en el formulario y el formulario
  para agregar crea la tarjeta sin recargar. En el lab 09, si un formulario se
  envía sin `preventDefault()`, la pestaña se recarga.
- En el lab 10: la tabla de casos de prueba aparece debajo del editor, lo que
  escribes sigue ahí al recargar y **Descargar mi trabajo** baja también
  `casos-de-prueba.html`.
- En los labs 11 a 13: no hay editor. **Abrir la página con errores** abre
  `inicio/index.html` (en el 13, la del proyecto elegido) y sus errores se
  ven en Chrome (F12). **Descargar la carpeta (.zip)** baja un .zip que se
  extrae con clic derecho > Extraer todo. La bitácora aparece debajo de las
  tareas, sigue ahí al recargar y **Descargar mi bitácora** baja su archivo.
- En los labs 14 y 15: tampoco hay editor. **Abrir la página** y el `.zip`
  funcionan igual que en los labs 11 a 13. En el 14, la tabla de hallazgos
  agrega y quita filas, y lo escrito sigue ahí al recargar. En el 15, cada
  pedido tiene su pista y su sugerencia preparada, y el registro de IA se
  guarda.
- En el lab 16: hay editor. Si el navegador tiene la tabla de casos del lab
  10, aparece la columna «Lo que anotaste en el lab 10». El registro de IA es
  el mismo del lab 15. **Descargar mi trabajo** baja también la tabla de
  casos, la de hallazgos y el registro.
- En el lab 17: al elegir Windows, macOS o Linux cambian los pasos, y la
  elección sigue ahí al recargar.
- En los labs 18 y 19: el `.zip` trae la carpeta con cinco archivos.
- En los labs 17 a 25: la evidencia se guarda y **Descargar mi trabajo** baja
  un archivo con las tareas y la evidencia. En los labs 17 a 22, **Abrir el
  simulador** funciona, y el simulador vuelve al laboratorio. Los labs 23 a 25
  no tienen simulador.
- En los labs 20 a 22: si pegas en la evidencia algo que empieza con `ghp_`
  seguido de muchas letras, el cuadro se borra y sale un aviso. En los labs 21
  a 25, la tabla «Quién hace qué» lleva a cada tarea.
- En el lab 25: **Portada.png** se descarga con la P mayúscula, la bitácora
  tiene dos hallazgos y **Descargar mi trabajo** la incluye.
- En la portada, el recuadro **Trabajo final** abre `trabajo-final/index.html`.
  Ahí el índice lleva a cada sección, el pie muestra el nombre del curso y
  las cuatro plantillas se descargan.
- Prueba la página a lo ancho de un celular (375 px) con el modo de
  dispositivo del inspector (`Ctrl + Mayús + M` en Chrome, Edge o Firefox).

---

## Publicar en GitHub Pages

Solo se hace una vez. Después, cada cambio que subas a la rama `main` se
publica solo en uno o dos minutos.

1. Crea una cuenta en <https://github.com> si no la tienes.
2. Crea un repositorio nuevo: botón **New**, ponle un nombre (por ejemplo
   `laboratorios`) y elige **Public**. No marques ninguna casilla de
   archivos iniciales.
3. Sube el proyecto. Desde una terminal en la carpeta del proyecto:

   ```
   git remote add origin https://github.com/USUARIO/NOMBRE-DEL-REPO.git
   git push -u origin main
   ```

   Cambia `USUARIO` y `NOMBRE-DEL-REPO` por los tuyos.
4. En GitHub, entra al repositorio y ve a **Settings → Pages**.
5. En **Build and deployment**, en **Source**, elige **GitHub Actions**.
   No hace falta elegir nada más: el proyecto ya trae las instrucciones de
   publicación en `.github/workflows/publicar.yml`.
6. Ve a la pestaña **Actions** del repositorio. Si la publicación no empezó
   sola, entra en **Publicar en GitHub Pages** y pulsa **Run workflow**.
7. Cuando termine (marca verde ✓), la dirección del sitio aparece en
   **Settings → Pages** y en el resultado de la publicación. Tiene esta forma:

   ```
   https://USUARIO.github.io/NOMBRE-DEL-REPO/
   ```

### Qué pasa en cada publicación

Cada vez que subes cambios a `main`, GitHub hace dos pasos (los ves en la
pestaña **Actions**):

1. **Revisar laboratorios.** Ejecuta `.github/scripts/revisar_labs.py`, que
   busca los errores más comunes: un JSON mal escrito, una carpeta que no
   existe, un archivo de inicio que falta o tareas con el mismo `id`.
2. **Publicar sitio.** Solo si la revisión salió bien.

Si la revisión encuentra un problema, aparece una marca roja ✗ y **el sitio
no se actualiza**: sigue en línea la versión anterior. Entra en la ejecución
fallida, abre el paso **Revisar labs.json y cada lab.json** y lee la lista de
problemas. Cada uno dice el archivo y, si es un JSON mal escrito, la línea.

Puedes hacer la misma revisión en tu computador antes de subir los cambios:

```
python .github/scripts/revisar_labs.py
```

Todas las rutas del sitio son relativas, así que funciona dentro de esa
subcarpeta sin cambiar nada.

---

## Agregar un laboratorio nuevo

Ejemplo: vamos a crear el laboratorio `08-listas`.

### Paso 1. Copia la plantilla

Copia la carpeta `labs/_plantilla/` y pega la copia dentro de `labs/` con el
nombre nuevo:

```
labs/08-listas/
├── lab.json
└── inicio/
    ├── proyecto-a/
    │   └── index.html
    └── proyecto-b/
        └── index.html
```

Reglas para el nombre de la carpeta: solo letras minúsculas sin tildes,
números y guiones. Sin espacios. Empieza con un número para que queden en orden.

La plantilla viene con **dos proyectos para elegir**. Decide ahora cuál de
estos dos casos es el tuyo:

- **Un solo proyecto** (como los labs 01 y 02): todas las personas trabajan
  con los mismos archivos.
  1. Mueve los archivos de `inicio/proyecto-a/` a `inicio/`.
  2. Borra las carpetas `inicio/proyecto-a/` e `inicio/proyecto-b/`.
  3. En `lab.json`, borra todo el bloque `"proyectos": { ... },` con su coma.

  Queda así:

  ```
  labs/08-listas/
  ├── lab.json
  └── inicio/
      └── index.html
  ```

- **Varios proyectos para elegir** (como los labs 03 y 04): cada persona elige
  un proyecto. Todos tienen las mismas tareas; solo cambia el contenido.
  Deja la estructura como está y lee la sección
  [Laboratorios con varios proyectos](#laboratorios-con-varios-proyectos).

### Paso 2. Pon los archivos de inicio

Los archivos de inicio son los archivos con los que empieza la persona.
Van en `inicio/` o, si hay varios proyectos, en la carpeta de cada proyecto.
Reemplaza `index.html` por el tuyo.

- Si el laboratorio usa CSS, agrega también el archivo `.css` (por ejemplo
  `estilos.css`). El HTML debe enlazarlo con
  `<link rel="stylesheet" href="estilos.css">`.
- Los archivos deben guardarse con codificación **UTF-8**.

### Paso 3. Edita `lab.json`

Abre `labs/08-listas/lab.json` y cambia los textos entre corchetes. El formato
completo está en la sección [Formato de lab.json](#formato-de-labjson).

### Paso 4. Agrega el laboratorio al catálogo

Abre `labs/labs.json` y agrega una entrada al final de la lista
`"laboratorios"`. **Ojo con la coma** entre una entrada y la siguiente:

```json
    {
      "id": "07-dom",
      ...
      "carpeta": "07-dom"
    },
    {
      "id": "08-listas",
      "titulo": "Listas en HTML",
      "descripcion": "Crea listas ordenadas y no ordenadas.",
      "duracion": "30 minutos",
      "nivel": "Básico",
      "carpeta": "08-listas"
    }
  ]
}
```

### Paso 5. Prueba

Ejecuta la revisión automática desde la carpeta del proyecto:

```
python .github/scripts/revisar_labs.py
```

Después abre el sitio con el servidor local y revisa que el laboratorio
aparece en la portada y que abre bien. Si ves el mensaje "No se pudo cargar", lo más común es:

- una coma de más o de menos en un archivo JSON;
- comillas que faltan alrededor de un texto;
- el nombre de `"carpeta"` no coincide con el nombre real de la carpeta;
- un archivo de `"archivos"` no existe dentro de `inicio/`;
- con varios proyectos: el `"id"` de un proyecto no coincide con el nombre de
  su carpeta, o a un proyecto le falta uno de los archivos.

Para encontrar errores en un JSON, puedes pegarlo en un validador de JSON
o abrirlo en VS Code, que marca los errores en rojo.

---

## Formato de lab.json

JSON no admite comentarios. Por eso el ejemplo de abajo está comentado con
`//` solo para explicarlo: **en tu archivo no escribas los comentarios**.

```jsonc
{
  // Identificador único. Se usa para guardar el avance en el navegador.
  // Usa el mismo nombre de la carpeta. Si lo cambias después,
  // las personas pierden su avance guardado.
  "id": "02-html-css",

  // Título que se ve arriba de la página.
  "titulo": "HTML con CSS",

  // Una o dos frases: qué va a aprender la persona.
  "objetivo": "Cambiar la apariencia de una página con reglas de CSS.",

  // Texto libre. Se muestra tal cual.
  "duracion": "60 minutos",
  "nivel": "Básico",

  // Los archivos que se editan. Cada uno debe existir en la carpeta inicio/.
  // - "nombre": nombre exacto del archivo.
  // - "etiqueta": texto de la pestaña del editor.
  // - "principal": true en el archivo HTML que se ve en la vista previa.
  //   Solo uno lo lleva.
  // Si hay un solo archivo, no se muestran pestañas.
  // Un archivo que termina en .js es JavaScript: tiene su pestaña y sus
  // colores, y se ejecuta en la pestaña nueva. Ejemplo:
  // { "nombre": "app.js", "etiqueta": "JS" }
  // Ver "Laboratorios con JavaScript".
  "archivos": [
    { "nombre": "index.html",  "etiqueta": "HTML", "principal": true },
    { "nombre": "estilos.css", "etiqueta": "CSS" }
  ],

  // OPCIONAL. Solo si el laboratorio ofrece varios proyectos para elegir.
  // Si no lo escribes, los archivos están directo en inicio/.
  // La explicación completa está en "Laboratorios con varios proyectos".
  "proyectos": {
    "grupo": "encuentro-2",
    "opciones": [
      { "id": "eventos", "titulo": "Inscripción a eventos culturales",
        "descripcion": "Seis eventos del barrio y un formulario para inscribirse." }
    ]
  },

  // Las tareas, en el orden en que se muestran.
  "tareas": [
    {
      // Identificador corto y único dentro del laboratorio, sin espacios.
      // Sirve para recordar si la casilla está marcada. No lo cambies
      // después de publicar: puedes cambiar el orden o el texto sin problema.
      "id": "fondo",

      // La instrucción. Puede llevar <code> para mostrar código.
      // Para mostrar una etiqueta como texto, escribe &lt; en vez de <
      // y &gt; en vez de >. Ejemplo: <code>&lt;h1&gt;</code>
      // Las comillas dentro del texto se escriben \"
      "texto": "Cambia el color de fondo del <code>body</code>.",

      // Pista opcional. Si no hay, deja "" y no se muestra.
      "pista": "Busca la regla <code>body</code> en la pestaña CSS.",

      // true si es un reto: se muestra como "Reto." en vez de "Tarea N."
      "reto": false

      // OPCIONAL (lab 15). Una sugerencia preparada, para quien no tiene
      // acceso a una IA. Se muestra en otro bloque que se despliega.
      // "codigo" se muestra tal cual, como texto. "explicacion" puede
      // llevar <code>. Ejemplo:
      // "sugerencia": { "codigo": "<button>Agregar</button>",
      //                 "explicacion": "Quité el <code>div</code>..." }
    },
    {
      "id": "footer",
      "texto": "Escribe desde cero una regla para <code>footer</code>.",
      "pista": "",
      "reto": true
    }
  ],

  // OPCIONAL. Una tabla de casos de prueba debajo del editor.
  // La explicación completa está en "Tabla de casos de prueba".
  "casos": {
    "instrucciones": "Prueba cada caso y escribe qué esperas y qué pasó.",
    "filas": [
      { "id": "agregar-vacio", "caso": "Agregar tarjeta: nombre vacío",
        "entrada": "En el nombre, escribe solo espacios." }
    ]
  },

  // OPCIONAL. El laboratorio no usa el editor: inicio/ se abre como una
  // página de verdad y se descarga como .zip.
  // "titulo" y "enlace" son opcionales: cambian el título de la sección
  // («La página para depurar») y el texto del enlace («Abrir la página
  // con errores»). Los usan los labs 14 y 15.
  // Ver "Laboratorios de depuración".
  "pagina": {
    "instrucciones": "Abre la página para ver el síntoma. Después descarga la carpeta.",
    "titulo": "Tu proyecto para validar",
    "enlace": "Abrir la página"
  },

  // OPCIONAL. Una tabla de hallazgos de los validadores.
  // Ver "Tabla de hallazgos".
  "hallazgos": {
    "instrucciones": "Una fila por cada hallazgo.",
    "filasIniciales": 3,
    "reto": "¿Por qué el primer error producía varios mensajes?"
  },

  // OPCIONAL. Un registro de las sugerencias de IA, una entrada por sugerencia.
  // Ver "Registro de IA".
  "registroIA": {
    "instrucciones": "<p>Llena una entrada por cada sugerencia.</p>",
    "entradas": [
      { "id": "html", "titulo": "Sugerencia 1 · HTML" }
    ]
  },

  // OPCIONALES, para los labs de Git: "recuadro", "sistemas", "simulador",
  // "ayuda" y "evidencia", y en cada tarea "terminal", "simulador",
  // "sistemas", "papel" y "resumen". Ver "Laboratorios de Git" y
  // "Laboratorios de GitHub". También "turnos" y, en cada tarea, "tabla":
  // ver "Laboratorios de publicación".

  // OPCIONAL. Una bitácora de depuración, con una entrada por error.
  // Ver "Bitácora de depuración".
  "bitacora": {
    "instrucciones": "Llena una entrada por cada error.",
    "entradas": [
      { "id": "sintaxis", "titulo": "Error 1 · La lista no aparece" }
    ],
    "reto": "¿Por qué el segundo error no se veía hasta corregir el primero?"
  }
}
```

---

## Laboratorios con varios proyectos

Un laboratorio puede ofrecer varios proyectos para elegir. Por ejemplo, en
los labs 03 y 04 cada persona elige entre un catálogo de tienda, una agenda de
eventos o un directorio de servicios. **Las tareas son las mismas para todos
los proyectos.** Solo cambian los archivos de inicio.

### Qué cambia en lab.json

Se agrega el bloque `"proyectos"`:

```jsonc
"proyectos": {
  // Los laboratorios con el mismo "grupo" comparten la elección:
  // lo que la persona elige en uno aparece ya elegido en los otros.
  // Los labs 03 a 07 usan "encuentro-2". Los labs 05 a 07 son del
  // Encuentro 3, pero usan el mismo grupo a propósito: así la persona
  // sigue con el proyecto que eligió en el lab 03. No lo cambies.
  // Si no escribes "grupo", la elección vale solo para este laboratorio.
  "grupo": "encuentro-2",

  // Un elemento por proyecto, en el orden en que se muestran.
  "opciones": [
    {
      // Es también el NOMBRE DE LA CARPETA: inicio/eventos/
      // Solo letras minúsculas sin tildes, números y guiones.
      // No lo cambies después de publicar: el trabajo guardado depende de él.
      "id": "eventos",

      // Lo que se ve en la lista para elegir.
      "titulo": "Inscripción a eventos culturales",
      "descripcion": "Seis eventos del barrio y un formulario para inscribirse."
    },
    {
      "id": "tienda",
      "titulo": "Catálogo de una tienda de barrio",
      "descripcion": "Seis productos y un formulario para hacer un pedido."
    }
  ]
}
```

### Qué cambia en las carpetas

Cada proyecto tiene su carpeta dentro de `inicio/`, con el mismo nombre que su
`"id"`. **Todas las carpetas deben tener los mismos archivos**, los de la lista
`"archivos"`:

```
labs/03-modelo-de-cajas/
├── lab.json
└── inicio/
    ├── eventos/
    │   ├── index.html
    │   └── estilos.css
    ├── tienda/
    │   ├── index.html
    │   └── estilos.css
    └── servicios/
        ├── index.html
        └── estilos.css
```

La revisión automática (`revisar_labs.py`) avisa si a un proyecto le falta un
archivo.

### Qué ve la persona

- La primera vez, antes del editor, aparece la lista de proyectos para elegir.
- Después, arriba de las tareas dice el proyecto elegido y hay un botón
  **Cambiar de proyecto**.
- La elección se guarda en el navegador. Si otro laboratorio tiene el mismo
  `"grupo"`, se abre directamente con ese proyecto.
- El código se guarda aparte para cada proyecto. Si la persona cambia de
  proyecto y vuelve, encuentra su trabajo como lo dejó.
- Las tareas marcadas son del laboratorio, no del proyecto: no se borran al
  cambiar de proyecto.

---

## Contrato para JavaScript (labs 03 a 10)

Desde el lab 05, los estudiantes usan JavaScript para pintar las tarjetas,
leer los formularios y agregar tarjetas a la lista. Ese código busca los
elementos por su `id` y su clase. Por eso, **en los laboratorios futuros que
sigan con estos proyectos, no cambies estos nombres**. Son los mismos en los
tres proyectos, así que el mismo código de JavaScript sirve para todos. El
Encuentro 5 (depuración con DevTools) trabaja sobre este código.

### Estructura de la página

| Qué es | Nombre | Desde | Notas |
|---|---|---|---|
| Sección de tarjetas | `id="seccion-tarjetas"` | lab 03 | El menú enlaza aquí. |
| Buscador | `id="buscador"` (y `name`) | lab 08 | Un `<input type="search">` con su `<label>`, dentro de un `<div class="campo campo-buscar">`, encima de las tarjetas. No está dentro de un formulario. |
| Mensajes de la lista | `id="mensaje-tarjetas"` | lab 08 | Un `<p>` con `aria-live="polite"`: «Hay 6 eventos», cuántas coinciden con la búsqueda… |
| Contenedor de tarjetas | `id="lista-tarjetas"` | lab 03 | Desde el lab 07 está vacío: JavaScript pinta las tarjetas aquí. Tiene el único listener de clic de las tarjetas (delegación). |
| Cada tarjeta | `class="tarjeta"` | lab 03 | Siempre un `<article>` con la estructura de abajo. |
| Sección para agregar | `id="seccion-agregar"` | lab 08 | Va después de las tarjetas. El menú no enlaza aquí: sigue con tres enlaces. |
| Formulario para agregar | `id="formulario-agregar"` | lab 08 | Sus campos están más abajo. |
| Botón para agregar | `id="boton-agregar"` | lab 08 | `type="submit"`. |
| Mensajes para agregar | `id="mensaje-agregar"` | lab 08 | Un `<p>` con `aria-live="polite"`. |
| Sección del formulario | `id="seccion-formulario"` | lab 03 | El menú enlaza aquí. |
| Formulario de inscripción, pedido o solicitud | `id="formulario"` | lab 03 | |
| Cada campo con su etiqueta | `class="campo"` | lab 03 | Un `<div>` con un `<label>` y su campo. Con una casilla, `class="campo campo-casilla"`: la casilla va primero. |
| Botón del formulario | `id="boton-enviar"` | lab 03 | Hasta el lab 07 es `type="button"`. Desde el lab 08 es `type="submit"`. |
| Mensajes del formulario | `id="mensaje"` | lab 03 | Un `<p>` con `aria-live="polite"`. Muestra el resumen de la simulación. |
| Pie de página | `id="acerca"` | lab 03 | El menú enlaza aquí. |
| Menú | `class="menu"` | lab 03 | Un `<nav>` con tres enlaces. |
| Zona de práctica | `id="seccion-prueba"`, `id="texto-prueba"`, `id="boton-prueba"` | solo lab 08 | Para las tareas 1 y 2. No pasa a los labs siguientes. |
| Avisos de práctica | `id="aviso-agregar"`, `id="aviso-formulario"` | lab 14 | Los dos `<p class="aviso-practica">`. Ningún código los usa: los trae el hallazgo del `id` repetido del lab 14, ya corregido desde el lab 15. |

### Estructura de cada tarjeta

Todas las tarjetas son iguales. Una tarjeta nueva creada con JavaScript debe
tener exactamente esta forma. Hasta el lab 07 solo tiene las tres primeras
partes; desde el lab 08 tiene las cinco:

```html
<article class="tarjeta" data-id="1">
  <h3 class="tarjeta-titulo">Concierto de música andina</h3>
  <p class="tarjeta-texto">Sábado 6 de diciembre, 7:00 p. m.</p>
  <p class="tarjeta-detalle">Parque principal</p>
  <p class="tarjeta-disponibles">Cupos: 40</p>
  <button type="button" class="tarjeta-boton">Inscribirme<span class="texto-oculto"> en Concierto de música andina</span></button>
</article>
```

| Parte | Eventos | Tienda | Servicios |
|---|---|---|---|
| `data-id` | El `id` de la tarjeta en el array | igual | igual |
| `tarjeta-titulo` | Nombre del evento | Nombre del producto | Oficio |
| `tarjeta-texto` | Fecha | Descripción | Descripción |
| `tarjeta-detalle` | Lugar | Precio | Horario |
| `tarjeta-disponibles` | «Cupos: 40» | «Unidades disponibles: 20» | «Turnos por semana: 10» |
| `tarjeta-boton` | «Inscribirme» | «Pedir» | «Solicitar» |

- **El texto oculto.** El `<span class="texto-oculto">` no se ve en la
  pantalla, pero los lectores de pantalla sí lo leen. Así, en vez de oír
  «Inscribirme» seis veces, se oye «Inscribirme en Concierto de música
  andina». El texto del `span` empieza con un espacio, y en eventos lleva
  «en».
- **Al pulsar el botón.** Como el `span` está dentro del botón, un clic puede
  caer en el `span`. Por eso la delegación usa
  `evento.target.closest(".tarjeta-boton")`.
- **La clase `tarjeta-destacada`.** La reciben las tarjetas con
  `destacado: true`. Su estilo está en el CSS desde el lab 08.

### Campos de los formularios

En cada campo, el `id` y el `name` son iguales, y el `<label>` tiene un `for`
con ese mismo nombre.

**Formulario de inscripción, pedido o solicitud (`#formulario`):**

| Proyecto | Campos (`id` y `name`) |
|---|---|
| Eventos | `nombre` (text), `correo` (email), `evento` (select), `acompanantes` (number) |
| Tienda | `nombre` (text), `telefono` (tel), `producto` (select), `cantidad` (number), `comentarios` (textarea) |
| Servicios | `nombre` (text), `correo` (email), `servicio` (select), `fecha` (date), `descripcion` (textarea) |

**Formulario para agregar (`#formulario-agregar`, desde el lab 08).** Sus
campos se llaman igual que las propiedades de una tarjeta en el array. No
chocan con los del otro formulario:

| Campo (`id` y `name`) | Tipo | Eventos | Tienda | Servicios |
|---|---|---|---|---|
| `titulo` | text | Nombre del evento | Nombre del producto | Oficio |
| `texto` | text | Fecha | Descripción | Descripción |
| `detalle` | text | Lugar | Precio | Horario |
| `disponibles` | number | Cupos | Unidades disponibles | Turnos por semana |
| `destacado` | checkbox | Destacado | Destacado | Destacado |

El `id` de la tarjeta no es un campo: lo calcula JavaScript.

Las opciones del `select` tienen como `value` el mismo texto del título de
cada tarjeta. Cuando se agrega una tarjeta, `agregarOpcion` suma su opción al
`select` (reto del lab 09).

- **Hasta el lab 07** la página dice: «Este formulario todavía no guarda ni
  envía datos.»
- **Desde el lab 08** dice: «Este formulario es una simulación: no guarda ni
  envía datos.» El resumen que muestra `#mensaje` dice siempre «Es una
  simulación: no se envió nada.» **Nunca** debe decir «enviado» ni
  «recibimos».

### Clases de los mensajes

Desde el lab 10, `mostrarMensaje` pone la clase `mensaje-ok` o
`mensaje-error`, que cambian el color. El color nunca va solo: cada mensaje
empieza con palabras («Listo.», «No se agregó la tarjeta:») y dice qué
hacer.

---

## Laboratorios con JavaScript (labs 05 a 10)

### Cómo se conecta el JavaScript

Basta con agregar el archivo a `"archivos"` en `lab.json`:

```json
"archivos": [
  { "nombre": "index.html",  "etiqueta": "HTML", "principal": true },
  { "nombre": "estilos.css", "etiqueta": "CSS" },
  { "nombre": "app.js",      "etiqueta": "JS" }
]
```

El HTML lo enlaza en el `<head>`, siempre de la misma forma:

```html
<script src="app.js" defer></script>
```

`defer` hace que el código se ejecute cuando la página ya cargó. Así
`document.getElementById("lista-tarjetas")` encuentra el elemento.
`revisar_labs.py` avisa si a un HTML le falta esa línea.

### Dónde se ve el resultado

- **El cuadro «Resultado» no ejecuta JavaScript.** Se vuelve a armar con cada
  tecla. Con código a medio escribir llenaría la consola de errores, y un
  bucle que nunca termina congelaría el editor. En los labs con JS, una nota
  lo avisa.
- **La pestaña nueva sí lo ejecuta.** El botón **Abrir vista previa en
  pestaña nueva** guarda el código JS del editor como un archivo temporal del
  navegador (una dirección `blob:`). El `<script src="app.js" defer>` pasa a
  apuntar ahí. Por eso `defer` funciona igual que con un archivo de verdad, y
  los errores de la consola dicen la misma línea que el editor.
- La regla de seguridad de esa pestaña solo deja ejecutar esos archivos
  temporales. Un `<script>` escrito dentro del HTML o un `onclick` siguen
  bloqueados. En los labs sin JS, la pestaña sigue sin ejecutar nada.
- En los labs 05 y 06 todo se revisa con `console.log` en la consola de esa
  pestaña (F12 > Consola). La primera tarea de cada uno explica cómo abrirla.

### Formularios en la pestaña nueva: la recarga simulada

Un formulario que se envía sin `evento.preventDefault()` recarga la página.
La tarea 1 del lab 09 muestra justamente eso. Pero la pestaña nueva no puede
enviar formularios de verdad: su regla de seguridad lo impide
(`form-action 'none'`), y una dirección `blob:` no se puede pedir con los
datos del formulario.

Por eso, en los labs con JavaScript, el sitio agrega a la pestaña nueva un
script propio y pequeño: `simularEnvioDeFormularios`, en
`assets/js/laboratorio.js`. Ese script escucha `submit` en `window`, es decir,
después de los listeners del formulario. Si nadie llamó a `preventDefault()`,
recarga la página. Se pierde lo que había cambiado, igual que al enviar un
formulario de verdad. En la consola deja el mensaje «El formulario se envió
sin preventDefault(): la página se recarga.», que se ve si está activo
«Conservar registro» (Preserve log).

Los archivos temporales de la pestaña nueva se liberan cuando se vuelve a
pulsar el botón, ya no al minuto. Así la persona puede recargar esa pestaña
con F5, por ejemplo en el reto de `localStorage` del lab 10.

### Datos de las tarjetas

En los tres proyectos, cada tarjeta es un objeto con las mismas propiedades.
Se llaman como las clases del HTML, así el mismo código sirve para todos:

```js
{
  id: 1,                                      // desde el lab 08: va en data-id
  titulo: "Concierto de música andina",       // va en .tarjeta-titulo
  texto: "Sábado 6 de diciembre, 7:00 p. m.", // va en .tarjeta-texto
  detalle: "Parque principal",                // va en .tarjeta-detalle
  disponibles: 40,                            // desde el lab 08: número, va en .tarjeta-disponibles
  destacado: true                             // booleano del reto del lab 05
}
```

Son las mismas 6 tarjetas ficticias del HTML de los labs 03 y 04. En cada
proyecto, 2 tienen `destacado: true`.

- **`id`:** un número del 1 al 6. Una tarjeta nueva recibe
  `tarjetas.length + 1`. Como `data-id` siempre es texto, se compara con
  `Number(...dataset.id)`.
- **`disponibles`:** según el proyecto, son cupos, unidades disponibles o
  turnos por semana. Existe para que el formulario para agregar tenga un
  número de verdad que convertir con `Number()` (lab 09), y donde usar `min`
  y `max` (lab 10).

### Nombres que reutiliza el Encuentro 4

El `app.js` del lab 07 trae estos nombres. El código del Encuentro 4 los va a
usar, así que **no los cambies**:

| Nombre | Qué es |
|---|---|
| `tarjetas` | El array con los datos de todas las tarjetas. |
| `crearTarjeta(tarjeta)` | Recibe un objeto y devuelve con `return` el HTML de una tarjeta, con la estructura del contrato. |
| `pintarTarjetas(lista)` | Junta el HTML de todas las tarjetas de `lista` y lo pone en `#lista-tarjetas` con `innerHTML`, una sola vez. |
| `contarTarjetas(lista)` | Devuelve cuántas tarjetas tiene `lista`. Viene del lab 06. |
| `contenedor` | El elemento `#lista-tarjetas` (tarea 2 del lab 07). |

Para agregar una tarjeta desde el Encuentro 4, basta con agregarla al array y
volver a llamar `pintarTarjetas(tarjetas)`.

### Nombres que reutiliza el Encuentro 5

El Encuentro 5 (depuración con DevTools) trabaja sobre el código de los labs
08 a 10. Estos nombres son los mismos en los tres proyectos. **No los
cambies:**

| Nombre | Desde | Qué es |
|---|---|---|
| `tarjetas`, `contarTarjetas`, `contenedor` | lab 07 | Siguen igual. |
| `crearTarjeta(tarjeta)` | lab 07 | Hasta la tarea 6 del lab 09 devuelve un texto con HTML. Desde ahí devuelve un `<article>` hecho con `createElement` y `textContent`, con la estructura del contrato. |
| `pintarTarjetas(lista)` | lab 07 | Pinta las tarjetas de `lista` en `#lista-tarjetas`. En el lab 08 también vuelve a poner `tarjeta-destacada`. Desde el lab 09 vacía el contenedor con `textContent = ""` y agrega cada tarjeta con `append`. |
| `crearElemento(etiqueta, clase, texto)` | lab 09 | Ayuda de `crearTarjeta`: crea un elemento con su clase y su texto. |
| `mensajeTarjetas`, `buscador`, `campoOpcion` | lab 08 | Los elementos `#mensaje-tarjetas`, `#buscador` y el `select` del formulario (`#evento`, `#producto` o `#servicio`). |
| `filtrarTarjetas(texto)` | lab 08 | Devuelve las tarjetas cuyo `titulo` contiene el texto, sin importar mayúsculas (`filter`, `includes`, `toLowerCase`). No cambia `tarjetas`. |
| `alEscribirBusqueda(evento)` | lab 08 | Listener de `input` del buscador: pinta las que coinciden y escribe cuántas son. |
| `buscarTarjetaPorId(id)` | lab 08 | Devuelve la tarjeta con ese `id` (número), con `filter(...)[0]`. |
| `alPulsarEnLista(evento)` | lab 08 | El único listener de clic de `#lista-tarjetas` (delegación). Con `closest(".tarjeta-boton")` y `data-id` sabe qué tarjeta se pulsó. Elige su opción en `campoOpcion` y le pone el foco. |
| `formularioAgregar`, `mensajeAgregar`, `formulario`, `mensaje` | lab 09 | Los elementos de los dos formularios y sus mensajes. |
| `alAgregarTarjeta(evento)` | lab 09 | Listener de `submit` de `#formulario-agregar`: lee los campos, hace `push`, vuelve a pintar y limpia con `reset()`. En el lab 10 también valida. |
| `agregarOpcion(titulo)` | lab 09 | Agrega una `<option>` al `select`, para que el botón de una tarjeta nueva también funcione. |
| `alEnviarFormulario(evento)` | lab 09 | Listener de `submit` de `#formulario`: muestra el resumen de la simulación con `textContent`. En el lab 10 también valida. |
| `registros` | lab 10 | Array en memoria con los envíos válidos de `#formulario`. Se vacía al recargar. |
| `mostrarMensaje(elemento, tipo, texto)` | lab 10 | Escribe un mensaje y le pone la clase `mensaje-ok` o `mensaje-error`. |
| `existeTitulo(titulo)` | lab 10 | Dice si ya hay una tarjeta con ese título (`filter` y `length`). Es el nombre que usa la solución de referencia; la tarea 4 se puede resolver sin esta función. |
| `"tarjetas-agregadas"` | lab 10 | Clave de `localStorage` del reto. |

### Nombres que agrega el Encuentro 6

| Nombre | Desde | Qué es |
|---|---|---|
| `revisarTitulo(titulo)` | lab 16 | Viene de la sugerencia preparada de JavaScript del lab 15. Devuelve el mensaje de error del nombre de una tarjeta nueva (vacío o repetido), o `""` si el nombre sirve. `alAgregarTarjeta` la usa. Quien escribió su propia versión con una IA puede tener otros nombres. |

### Seguridad: innerHTML

`innerHTML` convierte un texto en HTML.

- **En los labs 07 y 08** se usa porque los datos son propios del archivo
  `app.js`: nadie de afuera los escribe.
- **En el lab 09** los datos vienen del formulario. Por eso la tarea 5 hace
  ver el riesgo: se agrega una tarjeta llamada `<h1>Hola</h1>`, y con
  `innerHTML` aparece como un título. Las instrucciones usan solo etiquetas
  inofensivas como `<h1>` o `<b>`.
- **En la tarea 6 del lab 09** `crearTarjeta` cambia a `createElement` y
  `textContent`, y entonces `<h1>Hola</h1>` se ve como texto.
- Desde ahí, los datos que escribe la persona **nunca** pasan por
  `innerHTML`. Lo único que queda es `contenedor.textContent = ""` para
  vaciar la lista, y no lleva datos.

### Validación

En el lab 10 la validación se hace en dos lugares:

- **El navegador:** con `required`, `type="email"`, `min`, `max` y
  `maxlength`, frena el envío y muestra su propio mensaje.
- **JavaScript:** rechaza los nombres que solo tienen espacios (`trim`), un
  título repetido y el mismo correo (o teléfono, en la tienda) con la misma
  opción (`filter` y `length`).

> **La validación del navegador ayuda a la persona, pero no protege un
> servidor.** Cualquiera puede saltarla, por ejemplo con DevTools. Si algún
> día los datos van a un servidor, el servidor debe revisarlos otra vez. El
> código de inicio del lab 10 tiene el mismo aviso en un comentario.

### Temas de cada laboratorio

- **Lab 05:** `let`, `const`, textos, números, booleanos, `typeof`, arrays
  (índice y `length`), objetos con punto y array de objetos.
- **Lab 06:** declarar y llamar funciones, parámetros, `return`, funciones
  flecha, `for...of` y `forEach`. El reto presenta `if`.
- **Lab 07:** `getElementById`, `querySelector`, `textContent`, `classList`,
  plantillas literales e `innerHTML`. La tarea 6 usa `querySelectorAll` y la
  posición que da `forEach`.
- En los labs 05 a 07 no se usan eventos, formularios, `map`, `filter`,
  `reduce`, clases, módulos ni `fetch`. Todo se ejecuta al cargar la página.
- **Lab 08:** `addEventListener`, `click`, `input`, el objeto del evento,
  `event.target`, `closest`, `data-*`, `filter`, `includes`, `toLowerCase` y
  delegación. También aparecen `Number()` (para leer `data-id`), `focus()` y
  `else if`.
- **Lab 09:** `submit`, `preventDefault`, `.value` (y `.checked` en la
  casilla), `Number()`, `push`, volver a pintar, `reset()`, el riesgo de
  `innerHTML`, `createElement`, `textContent` y `append`.
- **Lab 10:** `required`, `type="email"`, `min`, `max`, `maxlength`, `trim`,
  `filter` y `length` para encontrar repetidos, `&&` y mensajes con texto.
  El reto usa `localStorage`, `JSON.stringify` y `JSON.parse`.
- En los labs 08 a 10 no se usan `fetch`, servidores, `map`, `reduce`,
  clases, módulos ni frameworks. `localStorage` solo aparece en el reto del
  lab 10.

### Archivos de inicio

- **Labs 05 y 06:** el resultado del lab 04. El HTML es el mismo: solo cambia
  el comentario de arriba y se agrega el `<script>`. El CSS queda ordenado
  por secciones, con el menú en fila, la cuadrícula y las `@media`.
- **Lab 07:** el mismo HTML, pero `#lista-tarjetas` está vacío. El CSS es el
  mismo de los labs 05 y 06. El `app.js` trae el array completo.
- **Lab 08:**
  - **HTML:** el del lab 07, más el buscador, `#mensaje-tarjetas`, el
    formulario para agregar, la zona de práctica y los botones
    `type="submit"`.
  - **CSS:** el del lab 07, con `.tarjeta-destacada` y estilos para las
    partes nuevas.
  - **app.js:** la solución del lab 07, con `id`, `disponibles` y el botón en
    cada tarjeta, sin listeners.
- **Lab 09:** la solución del lab 08, sin la zona de práctica.
- **Lab 10:** la solución del lab 09, con el reto incluido (`agregarOpcion`).
  El HTML todavía no tiene `required`, `min`, `max` ni `maxlength`: eso lo
  agregan las tareas 1 y 2.

---

## Tabla de casos de prueba

Un laboratorio puede mostrar, debajo del editor y del resultado, una tabla
para planear y anotar pruebas. Hoy la usa el lab 10. Se activa con el bloque
opcional `"casos"` en su `lab.json`:

```jsonc
"casos": {
  // Texto de arriba de la tabla. Puede llevar <code>, como las tareas.
  "instrucciones": "Prueba cada caso en la pestaña nueva...",

  // Una fila por caso, en el orden en que se muestran.
  "filas": [
    {
      // Corto, único y sin espacios. Sirve para guardar lo que escribe la
      // persona: no lo cambies después de publicar.
      "id": "agregar-vacio",
      // Qué se prueba. Puede llevar <code>.
      "caso": "Agregar tarjeta: nombre vacío",
      // Qué escribir para probarlo. Puede llevar <code>.
      "entrada": "En el nombre, escribe solo espacios."
    }
  ]
}
```

- **Columnas:** son siempre cuatro. Caso y Entrada sugerida vienen de
  `lab.json`. **Resultado esperado** y **Resultado observado** las escribe la
  persona.
- **Guardado:** se guarda en el navegador, por laboratorio, junto al avance
  de las tareas, con la clave `laboratorios:<id del lab>:casos`. **Volver al
  código inicial** no la borra.
- **Descarga:** **Descargar mi trabajo** baja además `casos-de-prueba.html`,
  una tabla que se puede abrir e imprimir. Lo que escribió la persona va
  escapado: si escribe etiquetas, se ven como texto.
- **En celular:** cada fila se ve como una ficha, con el nombre de cada
  columna encima de su valor.
- **Revisión:** `revisar_labs.py` revisa que cada fila tenga `id`, `caso` y
  `entrada`, y que los `id` no se repitan.
- **Labs sin `"casos"`:** no muestran la tabla y no cambian.

### Opciones de la tabla (lab 16)

El lab 16 repite los casos del lab 10 y usa tres claves más. Son
opcionales: el lab 10 no las tiene y no cambia.

```jsonc
"casos": {
  // Muestra, solo para leer, lo que la persona escribió en la tabla de
  // otro laboratorio. Las filas se juntan por su id: usa los mismos.
  "referencia": { "lab": "10-validacion" },
  // Agrega en cada fila la casilla «Es una regresión».
  "regresion": true,
  // Agrega un cuadro debajo de la tabla para responder el reto.
  "reto": "Un caso nuevo que hubiera detectado antes el cambio más riesgoso...",
  "filas": [ /* los mismos id del lab 10 */ ]
}
```

- **Referencia:** se lee de `laboratorios:10-validacion:casos`, sin
  cambiarla. La columna se llama «Lo que anotaste en el lab 10» y muestra
  lo esperado y lo observado. Si este navegador no tiene nada escrito en esa
  tabla, la columna no aparece y una nota lo explica.
- **Regresión:** se guarda en la misma tabla, como `"regresion": true` en la
  fila. En la descarga sale «Sí» o «No».
- **Reto:** se guarda aparte, en `laboratorios:<id del lab>:casos-reto`.
- **Descarga:** `casos-de-prueba.html` lleva también estas columnas y el
  reto. El texto de la referencia va escapado, como el resto.

---

## Laboratorios de depuración (labs 11 a 13)

Los labs del Encuentro 5 enseñan a usar DevTools en Chrome: Console
(Consola), Network (Red), Elements (Elementos) y Sources (Fuentes).

| Lab | Página | Errores |
|---|---|---|
| 11 · Errores de sintaxis | Muestra: una lista de libros | Un `SyntaxError` y un `ReferenceError` en `app.js` |
| 12 · Recursos y presentación | Muestra: cuatro recetas | Un `href` roto (404) y una clase del HTML que no coincide con la del CSS |
| 13 · Depurar el proyecto | El proyecto elegido en el lab 03, con el resultado del lab 10 | Recurso, sintaxis y lógica (el buscador) |

### Por qué no usan el editor del sitio

El editor no puede reproducir estos errores igual que una página de verdad:

- **El `href` roto no da 404.** La pestaña nueva del editor es una dirección
  `blob:`, y el editor pone el CSS dentro de la página. Con un `href` mal
  escrito, el navegador ni siquiera pide el archivo: Network no muestra
  nada.
- **Los nombres de archivo no se ven.** En la pestaña nueva, Console y
  Sources nombran el código como `blob:http://.../3f2a...`, no `app.js`.

Por eso, en estos labs, el bloque `"pagina"` de `lab.json` apaga el editor.
La página del laboratorio muestra en su lugar:

- **Abrir la página con errores:** un enlace a `inicio/index.html` (en el
  lab 13, `inicio/<proyecto>/index.html`), que se abre en otra pestaña. Es
  el archivo publicado tal cual, sin la regla de seguridad ni el script que
  agrega el editor.
- **Descargar la carpeta (.zip):** un `.zip` con una carpeta adentro, por
  ejemplo `13-depurar-el-proyecto-eventos/`, con los mismos tres archivos
  publicados. `laboratorio.js` lo arma en el navegador (`crearZip`), sin
  librerías. Es un `.zip` y no tres descargas sueltas porque en Descargas
  suelen quedar el `index.html` y el `app.js` de los labs 08 a 10. Chrome
  guardaría `app (1).js`, y el `index.html` abriría el viejo.
- Los pasos para extraer la carpeta, abrir `index.html` con doble clic y
  corregir en un editor propio.

Al cambiar los archivos de `inicio/`, el `.zip` cambia solo: no hay que
regenerar nada.

### Página publicada y archivos descargados

Se probó en Chrome que los errores salen igual por las dos vías: los mismos
mensajes, en las mismas líneas y con los mismos síntomas. Hay una sola
diferencia:

- **Network:** en la página publicada, el archivo que falta tiene estado
  `404`. Abierto con doble clic no hay servidor, así que Network muestra
  `(failed)` y Console dice `net::ERR_FILE_NOT_FOUND`. Las tareas piden
  buscar el 404 en la página publicada y lo explican.

Los breakpoints y `debugger` se usan sobre los archivos descargados. La
página publicada no se puede corregir, y con el error de sintaxis del lab 13
`filtrarTarjetas` nunca se ejecuta.

### Otros detalles

- **Sin favicon.** Las páginas con errores tienen
  `<link rel="icon" href="data:,">`. Así el navegador no pide
  `favicon.ico`, y ese pedido no aparece como un segundo 404 que confunda.
- **Datos en los formularios del lab 13.** Mientras el error de sintaxis
  siga ahí, ningún listener llama a `preventDefault()`. Si la persona envía
  el formulario, el navegador lo envía de verdad a la misma página, con los
  datos en la dirección (`index.html?nombre=...`). Por eso el lab pide usar
  datos inventados.
- **El lab 13 no trae el reto del lab 10.** No usa `localStorage`: la clave
  `"tarjetas-agregadas"` es la misma para todo el sitio. Con el reto, las
  tarjetas agregadas en el lab 10 aparecerían en el lab 13 y cambiarían los
  conteos.
- **No incluyen** el validador del W3C ni ejercicios con IA: son del
  Encuentro 6.

---

## Bitácora de depuración

Un laboratorio puede mostrar, debajo de las tareas, una bitácora con una
entrada por cada error. La usan los labs 11 a 13 y 25. Se activa con el bloque
opcional `"bitacora"` en su `lab.json`:

```jsonc
"bitacora": {
  // Texto de arriba. Puede llevar <code>.
  "instrucciones": "Llena una entrada por cada error.",

  // Una entrada por error, en el orden en que se muestran.
  "entradas": [
    {
      // Corto, único y sin espacios (letras minúsculas sin tildes,
      // números, - y _). Sirve para guardar lo que escribe la persona:
      // no lo cambies después de publicar.
      "id": "sintaxis",
      // Título de la entrada. Puede llevar <code>.
      "titulo": "Error 1 · La lista de libros no aparece"
    }
  ],

  // OPCIONAL. Una pregunta, con un cuadro al final para responderla.
  "reto": "¿Por qué el segundo error no se veía hasta corregir el primero?"
}
```

- **Campos de cada entrada:** son siempre los mismos ocho, todos de texto,
  cada uno con su `<label>` y una ayuda corta (`CAMPOS_BITACORA` en
  `laboratorio.js`):
  - síntoma (qué esperabas);
  - síntoma (qué observaste);
  - pasos para reproducir;
  - mensaje o evidencia antes;
  - hipótesis;
  - cambio realizado;
  - evidencia después;
  - caso que confirma la corrección.
- **Guardado:** se guarda en el navegador, por laboratorio, junto al avance
  de las tareas, con la clave `laboratorios:<id del lab>:bitacora`. No se
  borra al cambiar de proyecto.
- **Descarga:** **Descargar mi bitácora** baja `<id del lab>-bitacora.html`
  (en el lab 13, `13-depurar-el-proyecto-<proyecto>-bitacora.html`). Es una
  página que se puede abrir e imprimir. Lo que escribió la persona va
  escapado. En un laboratorio con editor o con evidencia, **Descargar mi
  trabajo** también la incluye.
- **Tokens:** si un texto parece un token de GitHub, se borra y sale un
  aviso, igual que en la evidencia.
- **Sin capturas ni archivos subidos:** solo texto.
- **Revisión:** `revisar_labs.py` revisa que cada entrada tenga `id` y
  `titulo`, y que los `id` no se repitan.
- **Labs sin `"bitacora"`:** no la muestran y no cambian.

---

## Laboratorios de validación y revisión (labs 14 a 16)

Los labs del Encuentro 6 siguen con el proyecto del lab 03:

| Lab | Cómo se abre | Archivos de inicio | Qué activa |
|---|---|---|---|
| 14 · Validar HTML y CSS | Sin editor: página publicada y `.zip` | El lab 13 corregido, con cinco hallazgos puestos a propósito | Tabla de hallazgos |
| 15 · Revisar sugerencias de IA | Sin editor: página publicada y `.zip` | El resultado esperado del lab 14: solo queda el hallazgo del botón | Registro de IA y sugerencias preparadas |
| 16 · Regresión | Con editor | El resultado esperado del lab 15, con la sugerencia preparada de JavaScript aplicada | Tabla de casos con la referencia del lab 10, tabla de hallazgos y el registro de IA del lab 15 |

- **Validadores.** Los labs 14 a 16 enlazan a
  [validator.w3.org](https://validator.w3.org/) y a
  [jigsaw.w3.org/css-validator](https://jigsaw.w3.org/css-validator/). Se
  usan en su propio sitio: el sitio de laboratorios no les envía nada. En
  los labs 14 y 15 la persona sube los archivos de la carpeta descargada
  («Validate by File Upload» y «By file upload»). En el lab 16 copia el
  código del editor («Validate by Direct Input» y «By direct input»). Las
  instrucciones avisan que subir un archivo es enviarlo al W3C, y que estos
  archivos solo tienen datos inventados.
- **Inteligencia artificial.** El sitio no se conecta a ninguna IA ni nombra
  una en particular. Cada persona usa el asistente que tenga, en su propio
  sitio. El lab 15 muestra reglas de uso (solo el fragmento necesario, sin
  datos personales, contraseñas ni datos de otras personas) y un ejemplo de
  pedido en la pista de cada pedido.
- **Sin acceso a IA.** Cada pedido del lab 15 trae una **sugerencia
  preparada** que se revisa igual: comparar, explicar y decidir. En el
  registro, la herramienta es «sugerencia preparada». Las dos sugerencias son
  correcciones razonables, sin errores puestos a propósito:
  - **HTML:** quitar el `<div>` de dentro del botón para agregar.
  - **JavaScript:** separar las dos revisiones del nombre de
    `alAgregarTarjeta` en una función nueva, `revisarTitulo`, que devuelve el
    mensaje de error. Los mensajes y el orden de las revisiones no cambian.
    La sugerencia muestra solo la primera parte de la función, porque el
    resto tiene una palabra distinta en cada proyecto («eventos»,
    «productos» o «servicios»).
- **Se probó** que la sugerencia de JavaScript aplicada da los mismos
  resultados en los seis casos del lab 10, en los tres proyectos.
- **Sin Git:** los labs no usan Git. Es del Encuentro 7.

---

## Tabla de hallazgos

Un laboratorio puede mostrar, debajo de las tareas, una tabla para anotar
los mensajes de los validadores. La usan los labs 14 y 16. Se activa con el
bloque opcional `"hallazgos"` en su `lab.json`:

```jsonc
"hallazgos": {
  // Texto de arriba de la tabla. Puede llevar <code>.
  "instrucciones": "Una fila por cada hallazgo...",
  // OPCIONAL. Cuántas filas vacías se muestran la primera vez. Si no lo
  // escribes, son 3. Un número entero de 0 a 20.
  "filasIniciales": 3,
  // OPCIONAL. Una pregunta, con un cuadro debajo de la tabla.
  "reto": "¿Por qué el primer error producía varios mensajes?"
}
```

- **Columnas:** son siempre las mismas: Archivo (una lista con los archivos
  del laboratorio), Línea, Mensaje del validador, Causa en mis palabras,
  Corrección y Resultado al volver a validar (`COLUMNAS_HALLAZGO` en
  `laboratorio.js`).
- **Filas:** empiezan vacías, para no adelantar las respuestas.
  **Agregar un hallazgo** suma una fila y **Quitar** borra la suya (pide
  confirmar si tiene algo escrito). Las filas se numeran solas.
- **En pantalla:** es una tabla en pantallas de 80rem o más. En pantallas
  más angostas, cada fila se ve como una ficha, como la tabla de casos.
- **Guardado:** se guarda en el navegador, por laboratorio, con la clave
  `laboratorios:<id del lab>:hallazgos`, así:
  `{ "filas": [ { "archivo": "", "linea": "", ... } ], "reto": "" }`.
- **Descarga:** **Descargar mi tabla de hallazgos** baja
  `<id del lab>-<proyecto>-hallazgos.html`, con el texto escapado. En un
  laboratorio con editor, **Descargar mi trabajo** también la incluye.
- **Revisión:** `revisar_labs.py` revisa que `"hallazgos"` sea un bloque y
  que `filasIniciales` sea un número entero de 0 a 20.

---

## Registro de IA

Un laboratorio puede mostrar un registro de las sugerencias de IA, con una
entrada por sugerencia. Lo usan los labs 15 y 16. Se activa con el bloque
opcional `"registroIA"` en su `lab.json`:

```jsonc
"registroIA": {
  // Texto de arriba. Puede llevar <code>, párrafos y listas (<ul>).
  "instrucciones": "<p><strong>Reglas de uso</strong></p><ul>...</ul>",
  // OPCIONAL. Guarda el registro con el de otro laboratorio: el lab 16
  // muestra y completa el registro del lab 15.
  "compartidoCon": "15-revisar-sugerencias-de-ia",
  // Una entrada por sugerencia. El id: letras minúsculas sin tildes,
  // números, - y _. No lo cambies después de publicar.
  "entradas": [
    { "id": "html", "titulo": "Sugerencia 1 · HTML: el <code>div</code> dentro del botón" },
    { "id": "js", "titulo": "Sugerencia 2 · JavaScript: <code>alAgregarTarjeta</code>" }
  ]
}
```

- **Campos de cada entrada** (`CAMPOS_REGISTRO` en `laboratorio.js`), cada
  uno con su `<label>` y una ayuda corta:
  - herramienta usada (el nombre del asistente o «sugerencia preparada»);
  - resumen de lo que pedí;
  - fragmento propuesto (con letra de código);
  - explicación en mis palabras;
  - decisión: aceptada, aceptada con cambios o descartada (tres botones de
    opción en un `fieldset`);
  - motivo;
  - cómo lo comprobé.
- **No guarda la conversación** con la IA: solo lo que la persona escribe en
  estos campos.
- **Guardado:** con la clave `laboratorios:<id del lab>:registro-ia` (con
  `compartidoCon`, la del otro laboratorio), así:
  `{ "entradas": { "html": { "herramienta": "", "decision": "aceptada", ... } } }`.
- **Descarga:** **Descargar mi registro de IA** baja
  `<id del lab>-<proyecto>-registro-ia.html`, con el texto escapado. En un
  laboratorio con editor, **Descargar mi trabajo** también lo incluye.
- **Revisión:** `revisar_labs.py` revisa las entradas (id y titulo, sin
  repetir) y que el laboratorio de `compartidoCon` exista.

---

## Para el profesor: los errores puestos a propósito

Esta tabla no aparece en ninguna página del sitio. Pero ojo: este README sí
se publica (en `.../README.md`) y el repositorio es público.

Cada página tiene exactamente estos errores y nada más. Las líneas son las
de los archivos de `inicio/`. En el lab 13, los tres proyectos tienen los
errores en las mismas líneas.

| Lab | Archivo | Línea | Error | Síntoma | Corrección |
|---|---|---|---|---|---|
| 11 | `app.js` | 37 (falta) | Falta la llave `}` que cierra `pintarLibros` | La lista no aparece. Console: `Uncaught SyntaxError: Unexpected end of input` en `app.js:42`, la línea vacía del final, porque el navegador llegó al final del archivo buscando la llave | Agregar `}` en la línea 37, después del `}` del `for` |
| 11 | `app.js` | 41 (42 después de la primera corrección) | `mensajeLibro` en vez de `mensajeLibros` | Solo aparece al corregir la llave: la lista sale, pero falta «Hay 5 libros en la lista.». Console: `Uncaught ReferenceError: mensajeLibro is not defined` en `app.js:42` | `mensajeLibros.textContent = ...` |
| 12 | `index.html` | 9 | `href="estilo.css"`, pero el archivo es `estilos.css` | La página sale sin estilos. Network: `estilo.css` con 404 (`(failed)` con doble clic). Console solo muestra `Failed to load resource` | `href="estilos.css"` |
| 12 | `estilos.css` | 45 | El selector es `.tarjeta-recetas`, pero el HTML (líneas 29, 34, 39 y 44) dice `class="tarjeta-receta"` | Las recetas salen sin borde ni fondo blanco. En Elements, Styles no muestra la regla. Console no dice nada | `.tarjeta-receta {` en la línea 45 (o cambiar los cuatro `class`) |
| 13 | `index.html` | 9 | `href="estilos.ccs"` | La página sale sin colores ni cuadrícula. Network: `estilos.ccs` con 404 | `href="estilos.css"` |
| 13 | `app.js` | 182 | En `alPulsarEnLista`, falta un `)`: `Number(boton.closest(".tarjeta").dataset.id;` | No aparece ninguna tarjeta, y el buscador y los botones no hacen nada. Los formularios se envían de verdad a la misma página. Console: `Uncaught SyntaxError: missing ) after argument list` en `app.js:182` | `Number(boton.closest(".tarjeta").dataset.id);` |
| 13 | `app.js` | 144 | En `filtrarTarjetas`, `return tarjeta.titulo.includes(buscado);`: solo `buscado` pasa por `toLowerCase` | Al buscar «concierto», «huevos» o «plomería», no aparece ninguna tarjeta. Sí funciona con una parte que ya está en minúsculas: «música», «molido», «ería». Tampoco encuentra nada si se escribe con mayúscula («Concierto»), porque `buscado` se pasa a minúsculas. Console no dice nada | `return tarjeta.titulo.toLowerCase().includes(buscado);` |

En el lab 13, con el breakpoint en la línea 144: Scope muestra `tarjeta` en
Local y `buscado` en Closure. En Watch,
`tarjeta.titulo.includes(buscado)` da `false` para «Concierto de música
andina» con «concierto». Step over se detiene en la misma línea con la
tarjeta siguiente después de una o dos pulsaciones.

Con los tres errores corregidos, cada proyecto del lab 13 funciona como el
resultado del lab 10 (sin su reto). Se probó con el buscador, el botón de
cada tarjeta y los casos vacío, válido y repetido de los dos formularios.

### Labs 14 y 15: los hallazgos del validador

Las líneas son las de los archivos de `inicio/` del lab 14, y son las mismas
en los tres proyectos. Los mensajes son los que dieron los validadores del
W3C (validator.w3.org y jigsaw.w3.org/css-validator), en el orden en que
salen. En `index.html` falta una línea, así que desde la línea 52 todo está
una línea más arriba que en el lab 13.

| Lab | Archivo | Línea | Hallazgo | Mensaje del validador | Corrección |
|---|---|---|---|---|---|
| 14 | `index.html` | 52 y 50 | Falta el `</div>` que cierra `#lista-tarjetas`, dentro de `#seccion-tarjetas` | Dos mensajes: `Error: End tag "section" seen, but there were open elements.` (línea 52) y `Error: Unclosed element "div".` (línea 50) | Agregar `</div>` antes de `</section>`. Desaparecen los dos mensajes |
| 14 → 15 | `index.html` | 86 (87 después de agregar el `</div>`) | `<button type="submit" id="boton-agregar"><div>Agregar evento</div></button>` (o «producto», «servicio») | `Error: Element "div" not allowed as child of element "button" in this context. (Suppressing further errors from this subtree.)` | **Se deja para el lab 15.** Quitar el `<div>`: `<button type="submit" id="boton-agregar">Agregar evento</button>` |
| 14 | `index.html` | 97 (98 después) | Los dos `<p class="aviso-practica">` tienen `id="aviso-agregar"` (el primero en la línea 57) | `Error: Duplicate ID "aviso-agregar".` y `Warning: The first occurrence of ID "aviso-agregar" was here.` (línea 57) | `id="aviso-formulario"` en el segundo |
| 14 | `estilos.css` | 68 | En `header`, `padding: 16 px;` | `only "0" can be a "unit". You must put a unit after your number`, con el contexto `header` | `padding: 16px;` |
| 14 | `estilos.css` | 96 | En `.tarjeta`, `backgroud-color: white;` | `Property "backgroud-color" doesn't exist. The closest matching property name is "background-color"`, con el contexto `.tarjeta` | `background-color: white;` |

- **Conteo en el lab 14.** Al subir `index.html` salen 4 errores y 1 aviso.
  Con el `</div>` agregado, quedan 2 errores y 1 aviso (tarea 4 y reto: el
  validador nota que falta algo recién al llegar a `</section>`, y el mismo
  olvido da dos mensajes). Con el `id` corregido queda 1 error: el del botón.
  `estilos.css` tiene 2 errores.
- **Qué cambia en la página.** El `</div>` que falta no cambia nada: el
  navegador lo cierra solo al llegar a `</section>`. El `<div>` del botón y
  el `id` repetido tampoco se ven. Los dos errores de CSS sí: el encabezado
  pierde su espacio interior y las tarjetas pierden el fondo blanco. El
  JavaScript funciona igual, y ningún hallazgo toca los `id` del contrato.
- **Comprobado.** Los archivos corregidos de los labs 14, 15 y 16 no tienen
  errores ni avisos en los dos validadores, en los tres proyectos.

Si cambias una de estas páginas, revisa que las líneas de esta tabla y de
las pistas de su `lab.json` sigan siendo las mismas.

---

## Laboratorios de Git (labs 17 a 19)

Los labs del Encuentro 7 se hacen con Git real, en Git Bash (Windows) o
Terminal (macOS y Linux). Quien no pueda instalarlo usa el
[simulador](#simulador-de-git-y-github). Todo es local: GitHub, `remote`, `push`
y los pull request son del Encuentro 8.

| Lab | Archivos | Qué tiene |
|---|---|---|
| 17 · Instalar y configurar Git | Ninguno (`"archivos": []`) | Pasos por sistema operativo, «Si algo falla» y evidencia |
| 18 · Registrar versiones | El repositorio de práctica | `.zip`, simulador y evidencia |
| 19 · Ramas e ignorar archivos | Los mismos, con el cambio del segundo commit del lab 18 | `.zip` (para quien no tenga la carpeta del 18), simulador y evidencia |

### Bloques de lab.json

Todos son opcionales. Los labs que no los tienen no cambian.

```jsonc
// Los archivos pueden ser [] si el laboratorio no tiene editor ni página.
"archivos": [],

// Un aviso corto al inicio. Un texto o una lista de párrafos; puede llevar
// etiquetas como <strong>. Lo usan los labs 18 y 20 a 25.
"recuadro": "Todo lo que haces hoy queda en tu repositorio local...",

// Opciones al inicio. La elección se guarda en el navegador.
"sistemas": {
  "instrucciones": "Elige uno y sigue solo sus pasos.",
  "opciones": [ { "id": "windows", "titulo": "Windows" } ]
},

"tareas": [
  {
    "id": "instalar",
    "texto": "Instala Git.",
    "pista": "...",
    // Comandos y respuestas, una línea por elemento. Se muestran dentro de
    // la pista, como texto: aquí < y > se escriben tal cual.
    "terminal": ["$ git --version", "git version 2.xx.x"],
    // Si se puede hacer en el simulador: "igual", "parte" o "no".
    "simulador": { "nivel": "no", "nota": "El simulador no necesita instalación." },
    // Lo que cambia según el sistema: reemplaza texto, pista o terminal.
    "sistemas": { "windows": { "texto": "...", "pista": "..." } },
    "reto": false
  }
],

// Un recuadro con el enlace al simulador. "titulo" y "enlace" son
// opcionales: cambian el título del recuadro y el texto del botón.
"simulador": { "instrucciones": "Usa el simulador...", "titulo": "¿Sin cuenta de GitHub?" },

// «Si algo falla»: problemas que se despliegan.
"ayuda": {
  "instrucciones": "Si el problema sigue...",
  "problemas": [ { "titulo": "No tengo permisos", "texto": "..." } ]
},

// Cuadros para pegar la salida de la terminal. "tipo": "codigo" usa letra
// de código; "linea", una sola línea; "enlace", una dirección (avisa si no
// empieza con https://github.com/); "sitio", la dirección de un sitio
// publicado (https://….github.io/…). Solo para laboratorios sin editor.
"evidencia": {
  "instrucciones": "Copia lo que respondió la terminal.",
  "campos": [ { "id": "log", "etiqueta": "Salida de <code>git log</code>", "ayuda": "", "tipo": "codigo" } ]
},

// En "pagina": el nombre del .zip y de su carpeta, y los pasos propios.
"pagina": { "carpeta": "lista-de-lectura", "tituloPasos": "Para trabajar en tu computador", "pasos": ["..."] }
```

- **Guardado:** la evidencia va en `laboratorios:<id del lab>:evidencia` y el
  sistema elegido en `laboratorios:<id del lab>:sistema`.
- **Descarga:** **Descargar mi trabajo** baja `<id del lab>-mi-trabajo.html`,
  con cada tarea (hecha o pendiente) y la evidencia, con el texto escapado.
- **Tokens:** ningún cuadro de evidencia guarda un texto que parezca un
  token de GitHub (`ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_` con 10 letras o más,
  o `github_pat_`). Se borra, sale un aviso y tampoco va en la descarga.
- **Revisión:** `revisar_labs.py` revisa estos bloques y los archivos del
  simulador, y falla si algún lab.json tiene un texto que parezca un token.

### El repositorio de práctica

Es una lista de lectura: `index.html`, `estilos.css`, `app.js`,
`config.local.json` (con `CLAVE-DE-EJEMPLO-NO-REAL`) y `notas-personales.txt`.
Los dos últimos no se registran: en el lab 19 van a `.gitignore`. No trae
carpeta `.git`, porque la crea cada persona con `git init`.

**Si cambias estos archivos, revisa las pistas:** los labs piden cambiar
textos exactos, y las salidas cuentan líneas («59 insertions»). Los de
`labs/19-ramas-e-ignorar/inicio/` deben ser iguales a los del lab 18, salvo la
línea «Libros que quiero leer este mes.».

### Para el profesor

- **Las salidas de las pistas son reales.** Se hicieron los dos labs con Git
  en Windows. Los identificadores (como `7cf9f90`) son distintos en cada
  computador.
- **El dibujo del lab 19 es una línea recta.** `git merge mejora-boton` es un
  avance rápido, porque `main` no tiene commits nuevos. La bifurcación se ve
  en el reto, que agrega un commit en `main` antes de integrar.
- **`.gitignore` (tarea 8).** Hay que cambiar `ejemplo-secreto.txt` después de
  ignorarlo: si no cambia, `git status` no lo muestra.
- **En Windows**, `git add` y `git diff` pueden mostrar avisos sobre LF y
  CRLF. Son normales.
- **`git switch` y `git restore`** existen desde Git 2.23, y
  `init.defaultBranch` desde 2.28. Por eso el lab 17 pide 2.28 o posterior.
  `git checkout` también cambia de rama; una pista lo menciona.
- **La instalación** se revisó con las páginas de
  [git-scm.com](https://git-scm.com/install/) y con los textos del instalador
  de Git for Windows. Si el instalador cambia, revisa la tarea 3.

---

## Laboratorios de GitHub (labs 20 a 22)

Los labs del Encuentro 8 suben el repositorio de práctica de los labs 18 y 19
a GitHub. Se hacen con Git real y una cuenta de GitHub. Quien no pueda o no
quiera crear una cuenta hace todo en el
[simulador](#simulador-de-git-y-github), que no pide cuenta ni token.

| Lab | Cómo se trabaja | Qué tiene |
|---|---|---|
| 20 · Cuenta, token y primer push | Individual | Pasos del push por sistema operativo, «Si algo falla» y evidencia (enlace al repositorio) |
| 21 · Colaborador, pull request y revisión | En pareja | Tabla de turnos, criterios de revisión y evidencia (enlace al pull request) |
| 22 · Conflicto entre compañeros | En pareja | Tabla de turnos, dos retos (cambiar de papel y fork) y evidencia (enlace y texto) |

Los tres tienen `"archivos": []`: no traen editor ni `.zip`.

### Bloques nuevos de lab.json

```jsonc
"tareas": [
  {
    "id": "invitar",
    // Quién hace la tarea: "dueno", "colaborador" o "ambos". La tarea
    // muestra una etiqueta, y aparece la tabla «Quién hace qué».
    "papel": "dueno",
    // El texto corto de la tabla. Con "ambos" puede ser uno por papel:
    // { "dueno": "Aprueba e integra", "colaborador": "Trae los cambios" }
    "resumen": "Invita a tu pareja",
    "texto": "...",
    "reto": false
  }
],
"evidencia": {
  "campos": [ { "id": "pr", "etiqueta": "Dirección del pull request", "tipo": "enlace" } ]
}
```

- **La tabla de turnos** tiene una fila por tarea con `papel` (sin los retos).
  Quien no hace la tarea ve «Espera». Si son tres, cada persona es dueña de
  su repositorio y colaboradora en el de la siguiente.
- **Los marcadores de los ejemplos:** `TU-TOKEN-AQUI`, `TU-USUARIO` y
  `USUARIO-DE-TU-PAREJA`. Ningún ejemplo muestra un token, ni uno parecido.
- **El sitio no se conecta a GitHub** ni guarda tokens. La evidencia guarda
  solo direcciones públicas y texto.

### Para el profesor

- **El token es clásico, con `public_repo` y 7 días.** El de grano fino
  (*fine-grained*) no sirve para subir a un repositorio de otra persona
  cuando eres colaborador, y eso pide el lab 21. Si «7 days» no aparece, la
  pista dice que se elija *Custom*.
- **Las salidas de las pistas son reales**, de Git 2.56, con un remoto local
  (`git init --bare`) en lugar de GitHub y dos carpetas: dueño y
  colaborador. La dirección se cambió por la de GitHub. Las líneas que
  empiezan con `remote:` y las ventanas para pedir el token son de GitHub y
  de Git Credential Manager: no se pudieron reproducir sin cuenta, y se
  escribieron según su documentación. En una terminal de verdad también salen
  líneas de avance («Enumerating objects…»); las pistas las resumen.
- **`git config --global pull.rebase false` (lab 22).** Sin ese ajuste, las
  versiones recientes de Git se niegan a hacer un pull cuando las dos ramas
  avanzaron.
  Git for Windows ya lo trae. El lab lo pide igual, para que todos vean lo
  mismo.
- **El marcador de `git pull`** termina con el identificador completo del
  commit (40 caracteres). El de `git merge` termina con el nombre de la rama.
- **En Windows**, Git Credential Manager abre la ventana «Connect to GitHub».
  Las pistas piden la pestaña «Token»; entrar con el navegador también sirve.
  Las credenciales guardadas se borran en el Administrador de credenciales de
  Windows o en el Llavero de macOS (lo explica «Si algo falla»).
- **Lo que depende de github.com** (menús, botones, plazos de la verificación
  en dos pasos, edad mínima) se revisó con la documentación oficial en
  diciembre de 2026. Si GitHub cambia sus pantallas, revisa las pistas.

---

## Laboratorios de publicación (labs 23 a 25)

Los labs del Encuentro 9 ordenan, documentan y publican el repositorio
`lista-de-lectura` del Encuentro 8. Se hacen con Git real y una cuenta de
GitHub: **no tienen simulador**. Las parejas son las del lab 21.

| Lab | Qué se hace | Evidencia |
|---|---|---|
| 23 · Ordenar y documentar | Carpetas `css/` y `js/` con `git mv`, rutas relativas, README y pull request revisado | Enlace al pull request |
| 24 · Publicar en GitHub Pages | Settings > Pages, comparación con la versión local y enlace en el README | Dirección del sitio |
| 25 · Local frente a publicado | Dos errores publicados a propósito, su diagnóstico con Network y su corrección | Bitácora, nota de la pareja y corrección del README |

Cada persona trabaja en su repositorio, como dueña, y revisa el de su pareja,
como colaboradora. Las dos avanzan a la vez. Todos los cambios se hacen en el
computador, en una rama, y se integran con un pull request.

### Bloques nuevos de lab.json

```jsonc
// Cambia el texto de «Quién hace qué» cuando nadie espera turno. La primera
// columna dice «Tarea» y las celdas vacías muestran «—» en vez de «Espera».
"turnos": "Cada persona trabaja en su propio repositorio...",

"tareas": [
  {
    "id": "observar",
    // Una tabla corta dentro de la pista. Cada fila tiene tantas celdas como
    // columnas. "titulo" la describe. Las celdas pueden llevar <code>.
    "tabla": {
      "titulo": "Qué se ve con doble clic",
      "columnas": ["Sistema", "Estilos", "Imagen"],
      "filas": [["Windows", "No carga", "Sí se ve"]]
    }
  }
]
```

- **Archivos para descargar.** Un archivo suelto va en `extras/` y la tarea lo
  enlaza con `<a href="labs/.../extras/Portada.png" download>`.
  `revisar_labs.py` comprueba que exista con el nombre exacto, letra por
  letra, aunque la revisión se haga en Windows.

### Para el profesor

- **Los dos errores del lab 25 son a propósito.** Se publican en la tarea 5 y
  se corrigen en la tarea 8:

  | Ruta con error | Pedido en el sitio publicado | Por qué da 404 | Corrección |
  |---|---|---|---|
  | `/css/estilos.css` | `https://TU-USUARIO.github.io/css/estilos.css` | La barra inicial lleva a la raíz del dominio, fuera del proyecto | `css/estilos.css` |
  | `img/portada.png` | `https://TU-USUARIO.github.io/lista-de-lectura/img/portada.png` | El archivo se llama `Portada.png` | `img/Portada.png` |

- **No cambies el nombre de `extras/Portada.png`.** Sin la P mayúscula, el
  segundo error desaparece. La imagen se hizo para este curso.
- **Con doble clic**, los estilos no cargan en ningún sistema. La imagen sí se
  ve en Windows y macOS, y no en Linux.
- **Las esperas.** Publicar puede tardar hasta 10 minutos. En el lab 25 hay dos
  esperas, y se usan para la bitácora y para la prueba de la pareja.
- **El token del lab 20 dura 7 días.** Puede estar vencido en este encuentro:
  «Si algo falla» explica cómo crear otro.
- **Quien no pudo publicar** deja en su README el procedimiento y el pendiente
  (lo explica «Si algo falla»), y mira los errores en el sitio de su pareja.
- **`ejemplo-secreto.txt` queda publicado** y cualquiera puede leerlo. El lab 24
  lo usa para mostrar que publicar es hacer público. Solo tiene texto inventado.
- **Qué se comprobó.** Los tres labs, con Git real y un remoto local en lugar
  de GitHub. El doble clic, en Chrome para Windows. Los dos 404 y su
  corrección, con un servidor local que sirve el proyecto dentro de
  `/lista-de-lectura/` y distingue mayúsculas. En Linux, solo qué archivos
  existen, sin navegador.
- **Qué no se comprobó.** macOS y todo lo que depende de github.com: las
  pantallas de Pages y Actions, y los tiempos. Eso se revisó con la
  documentación oficial en diciembre de 2026. Haz el lab 24 con una cuenta
  real antes de la clase.

---

## Simulador de Git y GitHub

`git/simulador.html` imita una terminal con pocos comandos y un GitHub
simulado, para quien no pueda instalar Git o no quiera crear una cuenta.
**No es Git ni GitHub reales**, y la página lo dice siempre arriba. No se
conecta a internet y no pide cuenta ni token.

- **Comandos:** `pwd`, `ls`, `cd`, `cat`, `git --version`,
  `git config user.name` y `user.email` (solo lectura, inventados), `git init`,
  `status`, `add`, `commit -m`, `diff`, `log --oneline` (con o sin `--graph`),
  `show`, `restore`, `branch`, `switch` (también `-c`), `merge` (con o sin
  `-m`, y `--abort`), `remote` (`add`, `-v`, `set-url`), `push` (con o sin
  `-u`), `pull` (con o sin `origin <rama>`), `clone` y
  `git config --global pull.rebase false`. Para los demás, explica que no
  están. Si se pega algo que parece un token, avisa.
- **Idioma:** las respuestas de Git van en inglés, como en Git Bash. Lo que
  agrega el simulador va en español y empieza con «Simulador:».
- **Archivos:** lee los de `inicio/` del lab 18. Si cambian, el simulador
  cambia solo. Los nombres están en `ARCHIVOS_PRACTICA`. Los demás puntos de
  partida se arman con los mismos comandos de los labs.
- **Cuatro puntos de partida:** desde el lab 18 (sin repositorio), el lab 19
  (con dos commits), el lab 20 (con el lab 19 hecho) y el lab 21 (con el
  repositorio ya subido a GitHub).
- **GitHub simulado:** la cuenta ficticia es `tu-usuario`. Se puede crear un
  repositorio (público), ver sus archivos, commits y ramas, invitar
  colaboradores, borrar el repositorio y hacer fork. Los pull request tienen
  descripción, conversación, «Files changed» con comentarios por línea,
  revisión (Comment, Approve, Request changes) y merge con confirmación. Los
  botones están en inglés, como en github.com.
- **Compañero simulado:** la cuenta `companero-simulado`, marcada siempre como
  «No es una persona». Cinco botones hacen lo que haría la pareja: invitar,
  abrir un pull request en tu repositorio, responder a tu comentario, revisar
  tu pull request (pide un ajuste una vez, avisa si hay conflictos, aprueba e
  integra) y cambiar el título en su `main` para provocar el conflicto del
  lab 22.
- **Conflictos:** `merge` y `pull` unen línea por línea, como Git. Si las dos
  ramas cambian la misma línea, el archivo queda con los marcadores
  `<<<<<<<`, `=======` y `>>>>>>>`, el editor lo avisa y el prompt dice
  `MERGING`.
- **Dos archivos de JavaScript:** `git-simulado.js` ejecuta los comandos y no
  toca la página. `simulador-git.js` muestra todo.
- **Guardado:** en el navegador, con la clave `simulador-git:estado`.
- **Se comparó con Git real:** las mismas órdenes en los dos, primero las de
  los labs y después miles al azar, con los mismos resultados salvo detalles
  de mensajes poco comunes. Para los labs 20 a 22, con un dueño, un
  colaborador y un remoto local: push, pull, clone, conflictos, status y
  merge `--abort` dan lo mismo.

**Lo que no hace:**

- No abre la página: en esas tareas se usa `cat`.
- **`git add` no acepta un archivo que todavía tiene marcadores de
  conflicto.** Git real sí lo acepta; el simulador lo frena para que la
  página no quede rota, y lo explica.
- **El dibujo de `git log --graph`** puede ser distinto del de Git real
  cuando las ramas se cruzan varias veces (por ejemplo, `* |` en vez de
  `* /`). Los commits y su orden son los mismos. Por eso el lab 22 usa
  `git log --oneline`.
- No hay `rebase`, `stash`, `fetch` suelto, SSH ni repositorios privados. El
  GitHub simulado no tiene Actions, Pages ni el botón para resolver
  conflictos en el navegador.
- No borra archivos, no tiene subcarpetas en el repositorio y de
  `.gitignore` solo entiende nombres, `*` y comentarios.

---

## Trabajo final

La página `trabajo-final/index.html` tiene las indicaciones del proyecto
que cada estudiante expone en el Encuentro 10. No es un laboratorio: no
tiene tareas, editor ni guardado, y **no está en `labs/labs.json`**. La
portada la enlaza con el recuadro **Trabajo final**, entre «Cómo funciona»
y la lista de laboratorios.

- **HTML fijo.** El texto está escrito en la página: para cambiarlo, edita
  `trabajo-final/index.html`. Solo carga `tema.js` y `curso.js`.
- **Rutas con `../`.** La página está en una subcarpeta, así que la hoja de
  estilos y los scripts se enlazan con `../assets/...`. `curso.js` busca
  `labs/labs.json` a partir de su propia ubicación, por eso el nombre del
  curso aparece también en esta página.
- **Datos para completar.** En la sección **Entrega** hay dos marcadores,
  `[canal de entrega]` y `[fecha y hora]`, con un borde punteado. Cámbialos
  por los datos reales antes de publicar, y quita la clase `marcador` si ya
  no quieres el borde.
- **Plantillas.** `trabajo-final/plantillas/` tiene `README.md`,
  `PRUEBAS.md`, `BITACORA.md` e `IA.md`. Se descargan con el atributo
  `download`. Los ejemplos van en comentarios `<!-- … -->`, que no se ven
  cuando GitHub muestra el archivo. `BITACORA.md` repite los campos de la
  bitácora del lab 13, y `IA.md` los del registro de IA del lab 15: si
  cambias esos campos en `laboratorio.js`, cámbialos también aquí.
- **Revisión.** `revisar_labs.py` revisa que existan la página y las cuatro
  plantillas.

---

## Formato de labs/labs.json

```jsonc
{
  // Nombre del curso. Se muestra en la portada y en el pie de todas las páginas.
  // Este es el ÚNICO lugar donde se escribe: cámbialo aquí y listo.
  "curso": "Programación Básica - C2",

  // Nombre de la institución. Se muestra en el pie de todas las páginas.
  "institucion": "[Nombre de la institución]",

  // Un elemento por laboratorio, en el orden en que aparecen en la portada.
  "laboratorios": [
    {
      "id": "01-html-basico",         // igual al "id" de su lab.json
      "titulo": "HTML básico",        // título de la tarjeta
      "descripcion": "Edita tu primera página web.",  // una o dos frases
      "duracion": "45 minutos",
      "nivel": "Básico",
      "carpeta": "01-html-basico"     // nombre exacto de la carpeta en labs/
    }
  ]
}
```

La carpeta `_plantilla` no está en el catálogo a propósito, para que no se vea
en la portada. Puedes verla en `laboratorio.html?lab=_plantilla`.

---

## Editor con colores y tema claro u oscuro

### Colores del código

El editor pinta de colores el HTML, el CSS y el JavaScript, parecido a Visual
Studio Code: etiquetas, atributos, valores, comentarios, selectores,
propiedades, números, palabras clave de JS (`let`, `function`, `return`...)
y textos entre comillas, también en las plantillas literales.
También tiene números de línea.

Cómo funciona, por si hay que arreglar algo:

- El cuadro de texto donde se escribe tiene la **letra transparente**.
- Debajo hay una copia del código pintada de colores (`assets/js/resaltado.js`).
  Se vuelve a pintar en cada tecla.
- Las dos capas usan la misma letra, el mismo tamaño y los mismos espacios.
  **Si cambias la letra, el tamaño o el `padding` del editor en
  `assets/css/sitio.css`, cámbialos en la regla compartida
  `.numeros, .capa-colores, .codigo`**, o el color dejará de coincidir con
  el texto.

### Teclado en el editor

- **Tab** agrega 2 espacios. Con varias líneas seleccionadas, las mueve a la
  derecha.
- **Mayús + Tab** quita hasta 2 espacios al inicio de cada línea seleccionada.
- **Esc y después Tab** sale del editor. Así, quien usa solo el teclado no
  queda atrapado. La página lo explica debajo del editor.
- **Ctrl + Z** deshace, también los cambios de Tab.

### Tema claro u oscuro

- La primera vez, el sitio usa el tema del sistema (computador o celular).
- El botón de la cabecera lo cambia. La elección se guarda en el navegador y
  vale para todas las páginas del sitio.
- El cuadro **Resultado** siempre muestra la página del estudiante con sus
  propios colores, también en el tema oscuro.

Los colores de los dos temas están al principio de `assets/css/sitio.css`, en
variables: el bloque `:root` es el tema claro y el bloque
`:root[data-tema="oscuro"]` es el oscuro. Los colores del código empiezan con
`--c-`. Todas las combinaciones de texto y fondo tienen un contraste de al
menos 4.5 a 1; si cambias un color, revisa que siga así.

---

## Límites conocidos

- **El avance vive en un solo navegador.** Si la persona cambia de computador,
  usa una ventana privada o borra los datos del navegador, pierde el avance.
  Por eso hay un botón para descargar el trabajo.
- **El cuadro «Resultado» no ejecuta JavaScript ni envía formularios.** Los
  formularios de ejemplo son solo de práctica: no guardan ni envían datos.
  La vista previa en pestaña nueva ejecuta JavaScript solo en los labs que
  tienen un archivo `.js`, y solo ese archivo.
- **La pestaña nueva se puede recargar con F5** mientras el laboratorio siga
  abierto. Si cierras el laboratorio o vuelves a pulsar el botón, la página
  anterior ya no se puede recargar: pulsa el botón otra vez.
- **Los formularios de la pestaña nueva no envían nada.** Si el código no
  llama a `preventDefault()`, el sitio recarga la página para imitar un envío
  (ver «Formularios en la pestaña nueva»). Con los archivos descargados, el
  navegador sí envía el formulario a la misma página y la recarga.
- **`localStorage` de la pestaña nueva es el del sitio.** Lo que guarda el
  reto del lab 10 (`"tarjetas-agregadas"`) queda en el mismo navegador y para
  la misma dirección que el avance de los laboratorios. No los mezcla porque
  usa otra clave. Se borra con
  `localStorage.removeItem("tarjetas-agregadas")` en la consola de esa
  pestaña.
- **La pestaña nueva es una foto del código.** Muestra el código del momento
  en que se pulsó el botón. Si la persona cambia el código, debe pulsar el
  botón otra vez. Si el navegador bloquea las ventanas emergentes, la página
  lo avisa debajo del botón.
- **HTML, CSS y JS.** El editor acepta un archivo HTML principal, archivos
  CSS y archivos JS. Los CSS se conectan a la vista previa solo si el HTML
  los enlaza con `<link ... href="nombre.css">`. Los JS, solo si el HTML los
  enlaza con `<script src="nombre.js" defer>`.
- **La descarga del trabajo.** Sin JavaScript es un solo archivo HTML, con el
  CSS dentro de una etiqueta `<style>`. Con JavaScript se descargan los
  archivos por separado (`index.html`, `estilos.css` y `app.js`), iguales a
  los del editor. Si el laboratorio tiene tabla de casos, se agrega
  `casos-de-prueba.html`; si tiene bitácora, tabla de hallazgos o registro de
  IA, también sus archivos. El navegador puede pedir permiso una vez para
  descargar varios archivos. Los archivos de inicio siempre se descargan por
  separado.
- **Los labs 11 a 13 no tienen editor.** Se corrigen en el computador, con
  los archivos del `.zip`. Si la persona abre `index.html` sin extraer el
  `.zip`, Windows no encuentra los otros dos archivos y salen errores que no
  son los de la práctica. Los pasos de la página lo advierten.
- **Los labs 14 y 15 tampoco tienen editor.** Por la misma razón, y porque
  los validadores piden subir el archivo. Los validadores son sitios
  externos: si cambian sus textos, las pistas pueden quedar distintas.
- **El registro de IA del lab 16 es el del lab 15.** Vive en el mismo
  navegador. Si la persona hizo el lab 15 en otro computador, el lab 16
  empieza con el registro vacío. Lo mismo pasa con la referencia del lab 10.
- **Los labs 23 a 25 necesitan una cuenta de GitHub.** No tienen simulador.
- **El simulador no es Git ni GitHub.** Solo reconoce algunos comandos (ver
  «Simulador de Git y GitHub»). Lo que se hace ahí vive en un solo
  navegador y no pasa al computador.
- **El editor no es VS Code.** Pinta colores, muestra números de línea y
  maneja Tab, pero no autocompleta, no cierra etiquetas solo y no marca
  errores. Si el código tiene un error, los colores pueden verse raros; el
  código no cambia.
- **El tema se guarda en un solo navegador**, igual que el avance.
- **Las plantillas del trabajo final son archivos de texto (`.md`).** Si un
  navegador las abre en vez de descargarlas, se guardan con clic derecho >
  **Guardar enlace como**.
