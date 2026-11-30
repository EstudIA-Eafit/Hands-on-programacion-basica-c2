# ============================================================
# REVISAR LABORATORIOS
# Lo ejecuta GitHub antes de publicar el sitio.
# También puedes ejecutarlo en tu computador desde la carpeta
# del proyecto:
#     python .github/scripts/revisar_labs.py
#
# Revisa los errores más comunes al agregar un laboratorio:
# - un archivo JSON mal escrito (una coma de más o de menos);
# - una carpeta del catálogo que no existe;
# - un archivo de "archivos" que no está en inicio/
#   (o en la carpeta de cada proyecto, si el lab tiene varios);
# - datos que faltan o ids repetidos;
# - un archivo .js que el HTML principal no conecta con
#   <script src="app.js" defer>;
# - una tabla de casos de prueba sin filas o con ids repetidos;
# - una bitácora de depuración sin entradas o con ids repetidos.
# No revisa los <link href="..."> a propósito: los labs 12 y 13
# tienen un href roto como parte de la práctica.
# ============================================================

import json
import re
import sys
from pathlib import Path

errores = []


def leer_json(ruta):
    """Lee un archivo JSON. Si está mal escrito, anota el error."""
    try:
        with open(ruta, encoding="utf-8") as archivo:
            return json.load(archivo)
    except FileNotFoundError:
        errores.append(f"{ruta}: el archivo no existe.")
    except json.JSONDecodeError as error:
        errores.append(f"{ruta}, línea {error.lineno}: JSON mal escrito ({error.msg}).")
    return None


def revisar_campos(ruta, datos, campos):
    """Anota los campos que faltan."""
    for campo in campos:
        if campo not in datos:
            errores.append(f'{ruta}: falta el campo "{campo}".')


def revisar_proyectos(ruta, proyectos):
    """Revisa el bloque "proyectos" y devuelve las carpetas de inicio."""
    opciones = proyectos.get("opciones", []) if isinstance(proyectos, dict) else []
    if not opciones:
        errores.append(f'{ruta}: "proyectos" debe tener una lista "opciones" con al menos un proyecto.')
        return []
    carpetas = []
    for opcion in opciones:
        revisar_campos(ruta, opcion, ["id", "titulo"])
        ident = str(opcion.get("id", ""))
        # El id es también el nombre de la carpeta: sin espacios ni tildes.
        if not re.fullmatch(r"[a-z0-9_-]+", ident):
            errores.append(f'{ruta}: el id de proyecto "{ident}" solo puede tener '
                           "letras minúsculas sin tildes, números, - y _.")
            continue
        carpetas.append(f"inicio/{ident}")
    ids = [str(opcion.get("id")) for opcion in opciones]
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay proyectos con el mismo id: {', '.join(sorted(repetidos))}.")
    return carpetas


def revisar_scripts(ruta, carpeta, carpetas_inicio, archivos, principal):
    """Cada archivo .js debe estar conectado en el HTML principal con
    <script src="app.js" defer> para que la pestaña nueva lo ejecute."""
    for archivo in archivos:
        nombre = archivo.get("nombre", "")
        if not nombre.endswith(".js"):
            continue
        etiqueta = re.compile(r"<script[^>]*src=[\"']?" + re.escape(nombre) + r"[\"']?[^>]*\bdefer\b", re.I)
        for carpeta_inicio in carpetas_inicio:
            html = carpeta / carpeta_inicio / principal
            if html.is_file() and not etiqueta.search(html.read_text(encoding="utf-8")):
                errores.append(f'{ruta}: {carpeta_inicio}/{principal} no tiene '
                               f'<script src="{nombre}" defer></script> en el <head>.')


def revisar_casos(ruta, casos):
    """La tabla de casos de prueba: una lista "filas" con id, caso y entrada."""
    filas = casos.get("filas", []) if isinstance(casos, dict) else []
    if not filas:
        errores.append(f'{ruta}: "casos" debe tener una lista "filas" con al menos un caso.')
        return
    for fila in filas:
        revisar_campos(ruta, fila, ["id", "caso", "entrada"])
    ids = [str(fila.get("id")) for fila in filas]
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay casos con el mismo id: {', '.join(sorted(repetidos))}.")


def revisar_bitacora(ruta, bitacora):
    """La bitácora de depuración: una lista "entradas" con id y titulo."""
    entradas = bitacora.get("entradas", []) if isinstance(bitacora, dict) else []
    if not entradas:
        errores.append(f'{ruta}: "bitacora" debe tener una lista "entradas" con al menos una entrada.')
        return
    for entrada in entradas:
        revisar_campos(ruta, entrada, ["id", "titulo"])
        ident = str(entrada.get("id", ""))
        # El id forma parte del id de cada cuadro de texto: sin espacios.
        if not re.fullmatch(r"[a-z0-9_-]+", ident):
            errores.append(f'{ruta}: el id de entrada de bitácora "{ident}" solo puede tener '
                           "letras minúsculas sin tildes, números, - y _.")
    ids = [str(entrada.get("id")) for entrada in entradas]
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay entradas de bitácora con el mismo id: {', '.join(sorted(repetidos))}.")


def revisar_laboratorio(carpeta):
    # as_posix() escribe la ruta con / también en Windows.
    ruta = (carpeta / "lab.json").as_posix()
    lab = leer_json(ruta)
    if lab is None:
        return

    revisar_campos(ruta, lab, ["id", "titulo", "objetivo", "duracion", "nivel", "archivos", "tareas"])

    archivos = lab.get("archivos", [])
    if not archivos:
        errores.append(f'{ruta}: "archivos" no puede estar vacío.')

    # Sin "proyectos", los archivos están en inicio/.
    # Con "proyectos", cada proyecto tiene su carpeta: inicio/<id del proyecto>/.
    carpetas_inicio = ["inicio"]
    if "proyectos" in lab:
        carpetas_inicio = revisar_proyectos(ruta, lab["proyectos"])
    for carpeta_inicio in carpetas_inicio:
        for archivo in archivos:
            nombre = archivo.get("nombre", "")
            if not (carpeta / carpeta_inicio / nombre).is_file():
                errores.append(f"{ruta}: no existe el archivo {carpeta_inicio}/{nombre}.")
    principales = [a for a in archivos if a.get("principal")]
    if len(principales) != 1:
        errores.append(f'{ruta}: debe haber exactamente un archivo con "principal": true.')
    else:
        revisar_scripts(ruta, carpeta, carpetas_inicio, archivos, principales[0].get("nombre", ""))

    if "casos" in lab:
        revisar_casos(ruta, lab["casos"])
    if "bitacora" in lab:
        revisar_bitacora(ruta, lab["bitacora"])
    if "pagina" in lab and not isinstance(lab["pagina"], dict):
        errores.append(f'{ruta}: "pagina" debe ser un bloque {{ "instrucciones": "..." }}.')

    ids = [tarea.get("id") for tarea in lab.get("tareas", [])]
    for tarea in lab.get("tareas", []):
        revisar_campos(ruta, tarea, ["id", "texto"])
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay tareas con el mismo id: {', '.join(sorted(map(str, repetidos)))}.")


def main():
    catalogo = leer_json("labs/labs.json")
    if catalogo is not None:
        revisar_campos("labs/labs.json", catalogo, ["curso", "laboratorios"])
        for entrada in catalogo.get("laboratorios", []):
            revisar_campos("labs/labs.json", entrada,
                           ["id", "titulo", "descripcion", "duracion", "nivel", "carpeta"])
            carpeta = Path("labs") / entrada.get("carpeta", "")
            if not carpeta.is_dir():
                errores.append(f'labs/labs.json: no existe la carpeta {carpeta.as_posix()} de "{entrada.get("titulo")}".')
            else:
                revisar_laboratorio(carpeta)

    # La plantilla no está en el catálogo, pero también debe estar bien.
    revisar_laboratorio(Path("labs/_plantilla"))

    if errores:
        print("Se encontraron problemas:\n")
        for error in errores:
            print(" -", error)
        sys.exit(1)
    print("Todo bien: los laboratorios están listos para publicar.")


main()
