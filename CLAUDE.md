# Árbol genealógico: guía de trabajo

Web estática en español, sin compilación. Los datos viven en `datos/familia.json`; `js/datos.js` deduce lo demás (parentescos, ramas, generaciones). Tras tocar datos: `node scripts/validar.mjs`.

## Formato
- `meta`: `titulo`, `raiz` (id de la persona de partida), `ejemplo` (true muestra el aviso de familia inventada).
- Persona: `id, nombre, apellidos, sexo (H|M), vivo, nacimiento{fecha,lugar}, defuncion{fecha,lugar}, oficio, padre, madre, foto, biografia, hechos[{fecha,titulo,lugar,texto,documento}], pendientes[], certeza`.
- Fechas: `1893-04-12`, `1893-04`, `1893`, con prefijo `~` (hacia), `<` (antes de) o `>` (después de).
- `lugar` es una clave de `lugares`. `certeza`: confirmado, probable o hipotesis.
- Documento: `id, tipo, titulo, fecha, lugar, personas[], imagen, transcripcion, fuente{nombre,url,signatura}, certeza, posible`. `posible` (id de una persona fallecida) muestra el recorte en su ficha como coincidencia de nombre sin confirmar.
- `apellidos`: rastros de gente con el mismo apellido, `{nombre, persona, lugar, origen, fuente, menciones[{anio,titulo,texto,fuente,documento}]}`. Nunca se presentan como antepasados.
- La vista Tiempo y el control de año aparecen solos cuando hay al menos tres personas con fecha de nacimiento.

## Reglas
- **No inventar nada.** Cada dato sale de la familia o de una fuente citada. Coincidir en nombre y apellidos no basta: hace falta otro dato (fecha, lugar, cónyuge, padres). Si no, `hipotesis`, y lo que falta va a `pendientes`.
- **Personas vivas:** solo nombre de pila y parentesco: sin apellidos, fechas ni lugares, tampoco en los identificadores (lo pidió la familia). El repositorio puede ser público, así que lo privado no se guarda en ningún archivo ni commit. Si se duda de si alguien vive, se trata como vivo.
- Las capturas son de documentos reales, con enlace y signatura. Respetar las condiciones de cada archivo: si no permite reproducir la imagen, enlazarla y transcribir lo esencial.
- La familia quiere ver todos los recortes hallados con sus apellidos, aunque estén sin confirmar (`hipotesis`), y luego irá quitando. No quiere capturas donde no salga ningún nombre ni apellido suyo.
- Respetar las webs que rechazan visitas automáticas; en esos casos, dar a la familia el enlace y los pasos para buscarlo.

## Acceso a fuentes desde la sesión en la nube (comprobado en diciembre de 2026)
- Responden: BOE y Gaceta histórica, Archive.org, Dokuklik (Euskadi), Arxius en Línia (Cataluña), Cervantes Virtual, API de Europeana (pide clave gratuita).
- Rechazan visitas automáticas: PARES, FamilySearch, BNE (Hemeroteca y datos), Prensa Histórica, Hispana, Geneanet. No se elude el bloqueo: se prepara la búsqueda para que la familia la abra y suba la captura o descarga.
- **El archivo parroquial antiguo de Tomelloso consta como desaparecido** (La Voz de Tomelloso, artículo sobre Ortiz, 2022). La vía principal es el Registro Civil de Tomelloso (desde 1871). El investigador Rafael Olmedo Pérez aporta datos que había en ese archivo.
- Serie útil: «De los apellidos de Tomelloso», de Ángel Martín-Fontecha, en La Voz de Tomelloso.
- Búsquedas ya hechas en BOE y Gaceta (formulario, frase exacta), sin resultado: Izquierdo Culebras, Pertusa Picazo, Algaba Sierra, Noblejas Lucendo. Por confirmar con la familia: un Francisco Castellanos Navarro con molino en Corvera, Murcia (BOE 27-7-1957, p. 3510).
