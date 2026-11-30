// ==========================================================
// LAB 11 · ERRORES DE SINTAXIS
// Este archivo tiene errores puestos a propósito.
// Abre la página en Chrome y busca los mensajes en
// Console (Consola): F12 > Console.
// ==========================================================


// ---------- Datos ----------
const libros = [
  { titulo: "Don Quijote de la Mancha", autor: "Miguel de Cervantes", anio: 1605 },
  { titulo: "María", autor: "Jorge Isaacs", anio: 1867 },
  { titulo: "Platero y yo", autor: "Juan Ramón Jiménez", anio: 1914 },
  { titulo: "La vorágine", autor: "José Eustasio Rivera", anio: 1924 },
  { titulo: "El principito", autor: "Antoine de Saint-Exupéry", anio: 1943 }
];


// ---------- Elementos de la página ----------
const listaLibros = document.getElementById("lista-libros");
const mensajeLibros = document.getElementById("mensaje-libros");


// ---------- Funciones ----------
// Devuelve un elemento <li> con los datos de un libro.
function crearLibro(libro) {
  const elemento = document.createElement("li");
  elemento.textContent = `${libro.titulo}, de ${libro.autor} (${libro.anio})`;
  return elemento;
}

// Pone en la página todos los libros de la lista.
function pintarLibros(lista) {
  for (const libro of lista) {
    listaLibros.append(crearLibro(libro));
  }


// ---------- Al cargar la página ----------
pintarLibros(libros);
mensajeLibro.textContent = `Hay ${libros.length} libros en la lista.`;
