# Árbol genealógico: guía de trabajo

Web estática en español, sin compilación. Los datos viven en `datos/familia.json`; `js/datos.js` deduce lo demás (parentescos, ramas, generaciones). Tras tocar datos: `node scripts/validar.mjs`.

## Formato
- `meta`: `titulo`, `raiz` (id de la persona de partida), `ejemplo` (true muestra el aviso de familia inventada).
- Persona: `id, nombre, apellidos, sexo (H|M), vivo, nacimiento{fecha,lugar,certeza}, defuncion{fecha,lugar}, oficio, padre, madre, foto, biografia, hechos[{fecha,titulo,lugar,texto,documento}], pendientes[], certeza`.
- Fechas: `1893-04-12`, `1893-04`, `1893`, con prefijo `~` (hacia), `<` (antes de) o `>` (después de).
- `nacimiento.certeza` (probable o hipotesis) solo se pone si la persona es segura pero la fecha no: se muestra «¿1884?».
- `lugar` es una clave de `lugares`. `certeza`: confirmado, probable o hipotesis.
- Documento: `id, tipo, titulo, fecha, lugar, personas[], imagen, transcripcion, fuente{nombre,url,signatura}, certeza, posible, pariente, foco`. `foco` (p. ej. `10% 100%`) centra la miniatura en el nombre. `pariente` (id de una persona fallecida) lo muestra en su ficha como posible pariente: mismos dos apellidos y mismo pueblo. `posible` (id de una persona fallecida) muestra el recorte en su ficha como coincidencia de nombre sin confirmar.
- `descartado{persona,motivo}` (en documento): recorte que no puede ser de esa persona. Sale solo en Dudas, con el motivo; no se borra para no volver a investigarlo.
- `nacimiento`, `defuncion` y `uniones[]` llevan `documento` (id) con el papel del que sale el dato. Los recortes de `apellidos` se enlazan solos a la ficha de cada fallecido que comparte uno o los dos apellidos (`rastrosDe`), y al revés en el visor (`relacionadas`).
- `apellidos`: rastros de gente con el mismo apellido, `{nombre, persona, lugar, origen, fuente, menciones[{anio,titulo,texto,fuente,documento}]}`. Nunca se presentan como antepasados.
- La vista Tiempo y el control de año aparecen solos cuando se sabe cuándo nació el 60 % de los fallecidos hasta los bisabuelos (`hayTiempo`).
- `familysearch` (en persona): código de su ficha, se enlaza solo. `preguntas[{persona,texto}]`: lo que hay que preguntar a la familia. La vista Dudas junta las preguntas y todo lo que no está `confirmado`; al confirmar algo, cambiar la `certeza` y quitar la pregunta.

## Reglas
- **No inventar nada.** Cada dato sale de la familia o de una fuente citada. Coincidir en nombre y apellidos no basta: hace falta otro dato (fecha, lugar, cónyuge, padres). Si no, `hipotesis`, y lo que falta va a `pendientes`.
- **Personas vivas:** solo nombre de pila y parentesco: sin apellidos, fechas ni lugares, tampoco en los identificadores (lo pidió la familia). El repositorio puede ser público, así que lo privado no se guarda en ningún archivo ni commit. Si se duda de si alguien vive, se trata como vivo.
- Las capturas son de documentos reales, con enlace y signatura. Respetar las condiciones de cada archivo: si no permite reproducir la imagen, enlazarla y transcribir lo esencial.
- La familia quiere ver todos los recortes hallados con sus apellidos, aunque estén sin confirmar (`hipotesis`), y luego irá quitando. No quiere capturas donde no salga ningún nombre ni apellido suyo.
- Respetar las webs que rechazan visitas automáticas; en esos casos, dar a la familia el enlace y los pasos para buscarlo.

## Acceso a fuentes desde la sesión en la nube (comprobado en diciembre de 2026)
- Responden: BOE y Gaceta histórica, Archive.org, Dokuklik (Euskadi), Arxius en Línia (Cataluña), Cervantes Virtual, API de Europeana (pide clave gratuita).
- **El Pueblo Manchego** (diario de Ciudad Real, 1911-1922) está en Archive.org con búsqueda en el texto: `archive.org/services/search/beta/page_production/?service_backend=fts&user_query=title:"pueblo manchego" AND Noblejas`. Si `total` sale nulo, la consulta ha fallado: repetirla. Hecho: todos los apellidos raros y unos 800 números que nombran Tomelloso.
- Víctimas de la dictadura en CLM (`/buscador-filtros`, una petición cada 10 s): hecho Tomelloso completo y los apellidos raros.
- Gaceta, ayudas a familias numerosas 1927-1933 (456 listas, con nombre, pueblo y calle): revisadas enteras para Tomelloso.
- Rechazan visitas automáticas: PARES, FamilySearch, BNE (Hemeroteca y datos), Prensa Histórica, Hispana, Geneanet, Combatientes.es, CECLM digital (UCLM), entomelloso.com. No se elude el bloqueo: se prepara la búsqueda para que la familia la abra y suba la captura o descarga.
- **El archivo parroquial antiguo de Tomelloso consta como desaparecido** (La Voz de Tomelloso, artículo sobre Ortiz, 2022). La vía principal es el Registro Civil de Tomelloso (desde 1871). El investigador Rafael Olmedo Pérez aporta datos que había en ese archivo.
- Serie útil: «De los apellidos de Tomelloso», de Ángel Martín-Fontecha, en La Voz de Tomelloso.
- FamilySearch lo consulta la familia y pega los resultados. Es un árbol de usuarios: como mucho `probable`, con el código de la ficha.
- Culebras Pérez, de Barrax (Albacete): **confirmado** por la partida de bautismo de Emiliana (5-5-1884, n.º 62), que trae padres, abuelos y, al margen, la boda con Juan José Izquierdo García (Tomelloso, 16-2-1914). Fichas de FamilySearch: Emiliana KGLN-RXC, José M84T-564, Guillerma KGLN-RXD. Siguiente paso: partidas de José (h. 1845) y Guillerma (h. 1847), y la de matrimonio de 1914. Los hermanos siguen en `probable`. Sus antepasados hasta h. 1700 están todos en `datos/familia.json` como `probable`: la familia pidió primero no añadirlos y después tener «la foto de todo» para ir confirmando. En el árbol solo salen al pulsar «Más atrás». En Barrax hay otra familia Culebras Pérez, la de Manuel Nicasio Culebras de Resa e Inés Pérez Díaz, sin relación probada.
- **Las imágenes de libros sacadas de FamilySearch no se publican** (sus condiciones lo prohíben sin permiso del archivo que guarda el libro): se transcriben enteras, sin imagen.
- Miguel Noblejas Lucendo: FamilySearch PDRT-D3L (sin fuentes; pone sexo mujer por error), nacido en Argamasilla de Alba, muerto en Tomelloso en 1987; hija Emilia (PDRT-8FR, m. 2018), que la familia reconoce. Siguiente paso: su partida de defunción.
- Consultado por la familia el 29-12-2026 en CECLM digital, Prensa Histórica, BNE, PARES, Hispana, Combatientes, Geneanet y enTomelloso. Salieron: Anselmo Algaba Sierra, hijo de Luis y Antonia (1943; da a Antonia Sierra como posible madre de Josefa), Tomás e Isabel Noblejas Lucendo, Mª Carmen García Pertusa (m. 16-10-1993) y Juan Antonio Izquierdo Culebras (1988). Sin resultado: Pertusa Picazo, Lozano Chaparro, Noblejas Lozano. Sin revisar enteras en CECLM: «Algaba Tomelloso» (278), «Castellanos Navarro» (42), «Miguel Noblejas» (81).
- Confirmado por la familia (29-12-2026): Carmen García Pertusa murió el 16-10-1993; Juan Antonio donaba sangre; Miguel Noblejas nació en Argamasilla y murió en 1987; su hija Emilia murió en 2018; Francisco Castellanos estuvo preso durante la guerra; Luis Algaba se fue a Francia. Las preguntas que dejaron en blanco siguen abiertas, no son un «no».
- Datos que la familia ha recogido en cementerios y fotos (documento `2026-fechas-cementerios`, sin imagen todavía): Francisco Noblejas Serrano (m. 23-4-1922), Luciana Lucendo Carmona (m. 11-11-1944), su hija Antonia con marido e hijas, Juan Izquierdo Parra (m. 29-3-1918), la muerte de Emiliana (16-7-1957) y la de Josefa Algaba (enero de 2009). Nacimientos calculados con la edad al morir. Los hermanos de Carmen García Pertusa son García Pertusa (confirmado por la familia, que antes los apuntó como «García Ortiz»).
- Los `familia.json` que manda la familia pueden partir de una copia antigua: comparar y sumar solo lo nuevo, nunca sustituir.
- Pistas de origen por confirmar: Noblejas → Manzanares; Lucendo → Argamasilla de Alba; Algaba → Campo de Montiel (Almedina); Pertusa → Vega Baja de Alicante.
- El certificado de nacimiento por internet solo sirve para inscripciones desde 1950; lo anterior se pide en persona o por correo.
- Búsquedas ya hechas en BOE y Gaceta (formulario, frase exacta), sin resultado: Izquierdo Culebras, Pertusa Picazo, Algaba Sierra, Noblejas Lucendo, Lozano Chaparro, Benancio Lozano. Sin resultado en FamilySearch: Algaba Sierra, Algaba en Tomelloso, Juan José Izquierdo García en Tomelloso, Lucendo en Argamasilla. Por confirmar con la familia: un Francisco Castellanos Navarro con molino en Corvera, Murcia (BOE 27-7-1957, p. 3510).
