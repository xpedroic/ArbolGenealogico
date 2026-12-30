# Árbol genealógico

Web interactiva para explorar una familia: personas, documentos, lugares y épocas.
Es una web estática, sin compilación ni servicios de pago, pensada para GitHub Pages.

| Vista | Qué enseña |
| --- | --- |
| Anillos | Los ascendientes como anillos de un tronco, con las novedades de cada versión debajo. El control de año muestra quién vivía en cada momento |
| Árbol | Ascendientes, hermanos, parejas y descendientes de la persona central |
| Tiempo | Todas las vidas en paralelo, con el contexto histórico |
| Mapa | Lugares y movimientos de cada rama |
| Apellidos | Posible origen y rastros históricos de cada apellido, con su fuente |
| Archivo | Partidas, escrituras, prensa y fotos, con transcripción y fuente |

## Publicarla

1. *Settings → General → Danger Zone → Change visibility*: hacer público el repositorio. Con una cuenta gratuita, GitHub Pages lo exige.
2. *Settings → Pages → Build and deployment*: elegir *Deploy from a branch*, la rama con la web y la carpeta `/ (root)`.

La dirección será `https://xpedroic.github.io/ArbolGenealogico/`.

**Al hacerlo público, cualquiera puede leer los datos y su historial**, aunque la web pida a los buscadores que no la indexen.

## Verla en local

    python3 -m http.server 8000

## Datos

Todo está en `datos/familia.json` y las imágenes en `documentos/`. Tras cada cambio:

    node scripts/validar.mjs

Tipografías Grenze Gotisch y Alegreya Sans (licencia OFL), mapa con Leaflet y OpenStreetMap.
