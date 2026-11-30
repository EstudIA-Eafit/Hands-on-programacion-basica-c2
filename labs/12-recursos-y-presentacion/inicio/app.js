// ==========================================================
// LAB 12 · RECURSOS Y PRESENTACIÓN
// Este archivo está bien: no lo tienes que cambiar.
// ==========================================================

// Cuenta las recetas de la página y escribe el total.
const recetas = document.querySelectorAll("#lista-recetas article");
const mensajeRecetas = document.getElementById("mensaje-recetas");
mensajeRecetas.textContent = `Hay ${recetas.length} recetas.`;
