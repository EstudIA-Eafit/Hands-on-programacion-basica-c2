// ============================================================
// NOMBRE DEL CURSO
// Lee el nombre del curso y de la institución en labs/labs.json
// y los escribe en todos los elementos con estas clases:
//   class="nombre-curso"
//   class="nombre-institucion"
// Así el nombre se cambia en un solo lugar: labs/labs.json.
//
// La ruta de labs.json se calcula desde este archivo, y no desde
// la página: así funciona también en páginas que están en una
// subcarpeta, como trabajo-final/index.html.
// ============================================================

// document.currentScript es esta misma etiqueta <script>. Solo
// existe mientras el archivo se carga, por eso se lee aquí arriba.
const RUTA_CATALOGO = new URL("../../labs/labs.json", document.currentScript.src);

function escribirEnTodos(clase, texto) {
  const elementos = document.querySelectorAll("." + clase);
  for (const elemento of elementos) {
    elemento.textContent = texto;
  }
}

async function mostrarNombreCurso() {
  try {
    const respuesta = await fetch(RUTA_CATALOGO);
    const catalogo = await respuesta.json();
    escribirEnTodos("nombre-curso", catalogo.curso);
    escribirEnTodos("nombre-institucion", catalogo.institucion);
  } catch (error) {
    // Si no se puede leer, los espacios quedan vacíos.
    // La portada ya muestra un aviso en ese caso.
    console.error(error);
  }
}

mostrarNombreCurso();
