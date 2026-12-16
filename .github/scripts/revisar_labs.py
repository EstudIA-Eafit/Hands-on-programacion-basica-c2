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
# - una bitácora de depuración sin entradas o con ids repetidos;
# - una tabla de hallazgos o un registro de IA mal escritos;
# - un laboratorio de referencia o compartido que no existe;
# - una sugerencia preparada sin código;
# - una página o una plantilla del trabajo final que falta;
# - los bloques de los labs de Git y GitHub (17 a 25) mal escritos, y un
#   archivo del simulador que falta.
# No revisa los <link href="..."> a propósito: los labs 12 y 13
# tienen un href roto como parte de la práctica. Tampoco valida el
# HTML: los labs 14 y 15 tienen hallazgos puestos a propósito.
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
    referencia = casos.get("referencia")
    if referencia is not None:
        if not isinstance(referencia, dict) or "lab" not in referencia:
            errores.append(f'{ruta}: "referencia" de "casos" debe ser un bloque {{ "lab": "..." }}.')
        else:
            revisar_otro_lab(ruta, "referencia", referencia["lab"])
    ids = [str(fila.get("id")) for fila in filas]
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay casos con el mismo id: {', '.join(sorted(repetidos))}.")


def revisar_bitacora(ruta, bitacora):
    """La bitácora de depuración: una lista "entradas" con id y titulo."""
    entradas = bitacora.get("entradas", []) if isinstance(bitacora, dict) else []
    revisar_entradas(ruta, "bitacora", entradas)


def revisar_entradas(ruta, nombre, entradas):
    """Las entradas de la bitácora o del registro de IA: id y titulo."""
    if not entradas:
        errores.append(f'{ruta}: "{nombre}" debe tener una lista "entradas" con al menos una entrada.')
        return
    for entrada in entradas:
        revisar_campos(ruta, entrada, ["id", "titulo"])
        ident = str(entrada.get("id", ""))
        # El id forma parte del id de cada cuadro de texto: sin espacios.
        if not re.fullmatch(r"[a-z0-9_-]+", ident):
            errores.append(f'{ruta}: el id de entrada "{ident}" de "{nombre}" solo puede tener '
                           "letras minúsculas sin tildes, números, - y _.")
    ids = [str(entrada.get("id")) for entrada in entradas]
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f'{ruta}: hay entradas de "{nombre}" con el mismo id: {", ".join(sorted(repetidos))}.')


def revisar_otro_lab(ruta, campo, ident):
    """Un laboratorio nombrado en lab.json (referencia o compartidoCon) debe existir."""
    if not re.fullmatch(r"[a-z0-9_-]+", str(ident)) or not (Path("labs") / str(ident) / "lab.json").is_file():
        errores.append(f'{ruta}: "{campo}" nombra el laboratorio "{ident}", que no existe en labs/.')


def revisar_hallazgos(ruta, hallazgos):
    """La tabla de hallazgos: un bloque con, si se quiere, filasIniciales."""
    if not isinstance(hallazgos, dict):
        errores.append(f'{ruta}: "hallazgos" debe ser un bloque {{ "instrucciones": "..." }}.')
        return
    filas = hallazgos.get("filasIniciales", 3)
    if not isinstance(filas, int) or isinstance(filas, bool) or not 0 <= filas <= 20:
        errores.append(f'{ruta}: "filasIniciales" de "hallazgos" debe ser un número entero entre 0 y 20.')


def revisar_registro(ruta, registro):
    """El registro de IA: entradas con id y titulo, y quizás compartidoCon."""
    if not isinstance(registro, dict):
        errores.append(f'{ruta}: "registroIA" debe ser un bloque con una lista "entradas".')
        return
    revisar_entradas(ruta, "registroIA", registro.get("entradas", []))
    if "compartidoCon" in registro:
        revisar_otro_lab(ruta, "compartidoCon", registro["compartidoCon"])


# Un texto que parece un token de GitHub (el mismo patrón que laboratorio.js).
PARECE_TOKEN = re.compile(r"\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{10,}|github_pat_")


def revisar_bloques_git(ruta, lab):
    """Los labs 17 a 25: sistemas, simulador, ayuda, evidencia, recuadro y turnos."""
    sistemas = []
    if "sistemas" in lab:
        sistemas = [str(opcion.get("id")) for opcion in lab["sistemas"].get("opciones", [])]
        if not sistemas:
            errores.append(f'{ruta}: "sistemas" debe tener una lista "opciones" con al menos una.')
        for opcion in lab["sistemas"].get("opciones", []):
            revisar_campos(ruta, opcion, ["id", "titulo"])
    if "ayuda" in lab:
        for problema in lab["ayuda"].get("problemas", []):
            revisar_campos(ruta, problema, ["titulo", "texto"])
        if not lab["ayuda"].get("problemas"):
            errores.append(f'{ruta}: "ayuda" debe tener una lista "problemas" con al menos uno.')
    if "evidencia" in lab:
        campos = lab["evidencia"].get("campos", [])
        if not campos:
            errores.append(f'{ruta}: "evidencia" debe tener una lista "campos" con al menos uno.')
        for campo in campos:
            revisar_campos(ruta, campo, ["id", "etiqueta"])
        ids = [str(campo.get("id")) for campo in campos]
        if len(set(ids)) != len(ids):
            errores.append(f'{ruta}: hay campos de "evidencia" con el mismo id.')
        if lab.get("archivos") and "pagina" not in lab:
            errores.append(f'{ruta}: "evidencia" es solo para laboratorios sin editor (con "pagina" o sin archivos).')
    if "recuadro" in lab and not isinstance(lab["recuadro"], (str, list)):
        errores.append(f'{ruta}: "recuadro" debe ser un texto o una lista de textos.')
    for campo in lab.get("evidencia", {}).get("campos", []):
        if campo.get("tipo", "texto") not in ("texto", "linea", "codigo", "enlace", "sitio"):
            errores.append(f'{ruta}: el campo "{campo.get("id")}" de "evidencia" tiene un tipo que no es linea, codigo, enlace ni sitio.')
    # Ningún ejemplo puede mostrar algo parecido a un token de GitHub.
    if PARECE_TOKEN.search(json.dumps(lab, ensure_ascii=False)):
        errores.append(f'{ruta}: hay un texto que parece un token de GitHub. Usa TU-TOKEN-AQUI.')
    # Archivos que un texto ofrece para descargar. Se comparan con los nombres
    # reales, letra por letra: en GitHub Pages, Portada.png no es portada.png.
    for enlace in re.findall(r'href=\\"(labs/[^"\\]+)', json.dumps(lab, ensure_ascii=False)):
        archivo = Path(enlace)
        if not archivo.parent.is_dir() or archivo.name not in [uno.name for uno in archivo.parent.iterdir()]:
            errores.append(f'{ruta}: enlaza {enlace}, pero ese archivo no existe con ese nombre exacto.')
    for tarea in lab.get("tareas", []):
        nombre = f'la tarea "{tarea.get("id")}"'
        if "tabla" in tarea:
            revisar_campos(ruta, tarea["tabla"], ["titulo", "columnas", "filas"])
            columnas = tarea["tabla"].get("columnas", [])
            if any(len(fila) != len(columnas) for fila in tarea["tabla"].get("filas", [])):
                errores.append(f'{ruta}: en la "tabla" de {nombre}, una fila no tiene {len(columnas)} celdas.')
        # Labs 21 a 25: quién hace cada tarea.
        if "papel" in tarea and tarea["papel"] not in ("dueno", "colaborador", "ambos"):
            errores.append(f'{ruta}: {nombre} tiene un "papel" que no es dueno, colaborador ni ambos.')
        if isinstance(tarea.get("resumen"), dict) and tarea.get("papel") != "ambos":
            errores.append(f'{ruta}: {nombre} tiene un "resumen" por papel, pero su papel no es "ambos".')
        if "simulador" in tarea and tarea["simulador"].get("nivel") not in ("igual", "parte", "no"):
            errores.append(f'{ruta}: {nombre} tiene un "simulador" con un nivel que no es igual, parte o no.')
        for variante in [tarea, *tarea.get("sistemas", {}).values()]:
            if not isinstance(variante.get("terminal", []), list):
                errores.append(f'{ruta}: "terminal" de {nombre} debe ser una lista de líneas.')
        for sistema in tarea.get("sistemas", {}):
            if sistema not in sistemas:
                errores.append(f'{ruta}: {nombre} nombra el sistema "{sistema}", que no está en "sistemas".')


def revisar_laboratorio(carpeta):
    # as_posix() escribe la ruta con / también en Windows.
    ruta = (carpeta / "lab.json").as_posix()
    lab = leer_json(ruta)
    if lab is None:
        return

    revisar_campos(ruta, lab, ["id", "titulo", "objetivo", "duracion", "nivel", "archivos", "tareas"])

    archivos = lab.get("archivos", [])
    # Solo un laboratorio sin editor ni página, como el 17, puede no tener archivos.
    sin_archivos = archivos == [] and "evidencia" in lab and "pagina" not in lab
    if not archivos and not sin_archivos:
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
    if sin_archivos:
        pass
    elif len(principales) != 1:
        errores.append(f'{ruta}: debe haber exactamente un archivo con "principal": true.')
    else:
        revisar_scripts(ruta, carpeta, carpetas_inicio, archivos, principales[0].get("nombre", ""))

    if "casos" in lab:
        revisar_casos(ruta, lab["casos"])
    if "bitacora" in lab:
        revisar_bitacora(ruta, lab["bitacora"])
    if "hallazgos" in lab:
        revisar_hallazgos(ruta, lab["hallazgos"])
    if "registroIA" in lab:
        revisar_registro(ruta, lab["registroIA"])
    if "pagina" in lab and not isinstance(lab["pagina"], dict):
        errores.append(f'{ruta}: "pagina" debe ser un bloque {{ "instrucciones": "..." }}.')
    revisar_bloques_git(ruta, lab)

    ids = [tarea.get("id") for tarea in lab.get("tareas", [])]
    for tarea in lab.get("tareas", []):
        revisar_campos(ruta, tarea, ["id", "texto"])
        sugerencia = tarea.get("sugerencia")
        if sugerencia is not None and not (isinstance(sugerencia, dict) and str(sugerencia.get("codigo", "")).strip()):
            errores.append(f'{ruta}: la tarea "{tarea.get("id")}" tiene una "sugerencia" sin "codigo".')
    repetidos = {i for i in ids if ids.count(i) > 1}
    if repetidos:
        errores.append(f"{ruta}: hay tareas con el mismo id: {', '.join(sorted(map(str, repetidos)))}.")


# La página del trabajo final y las plantillas que enlaza para descargar.
ARCHIVOS_TRABAJO_FINAL = [
    "trabajo-final/index.html",
    "trabajo-final/plantillas/README.md",
    "trabajo-final/plantillas/PRUEBAS.md",
    "trabajo-final/plantillas/BITACORA.md",
    "trabajo-final/plantillas/IA.md",
]


def revisar_trabajo_final():
    """La portada enlaza la página del trabajo final, y esa página
    enlaza cuatro plantillas: si falta una, el enlace queda roto."""
    for archivo in ARCHIVOS_TRABAJO_FINAL:
        if not Path(archivo).is_file():
            errores.append(f"{archivo}: el archivo no existe.")


# El simulador de Git y GitHub. Los archivos del lab 18, que carga,
# se revisan con su lab.json.
ARCHIVOS_SIMULADOR = [
    "git/simulador.html",
    "assets/js/git-simulado.js",
    "assets/js/simulador-git.js",
    "labs/19-ramas-e-ignorar/extras/ejemplo-secreto.txt",
]


def revisar_simulador():
    for archivo in ARCHIVOS_SIMULADOR:
        if not Path(archivo).is_file():
            errores.append(f"{archivo}: el archivo no existe.")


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

    revisar_trabajo_final()
    revisar_simulador()

    if errores:
        print("Se encontraron problemas:\n")
        for error in errores:
            print(" -", error)
        sys.exit(1)
    print("Todo bien: los laboratorios están listos para publicar.")


main()
