// Portada: qué se ha añadido o confirmado en cada versión de la web, por fechas.
import { D, esc, fecha } from './datos.js';

const V = D.novedades ?? [];
const dia = f => fecha(f).replace(/ de \d{4}$/, '');

/** Aviso corto, junto al título, con lo último que se ha publicado. */
export const ultima = () => V.length ? `<p class="ultima"><strong>Novedades del ${dia(V[0].fecha)}</strong>${V.slice(0, 2).filter(n => n.fecha === V[0].fecha).map(n => `${esc(n.titulo)}.`).join(' ')} <button class="enlace" data-novedades>Ver qué hay de nuevo</button></p>` : '';

const entrada = n => `<article><h4>${esc(n.titulo)} <small>Versión ${n.version}</small></h4><p>${esc(n.texto)}</p>${n.enlaces ? `<p class="ir">${n.enlaces.map(e => `<button class="enlace" ${e.persona ? `data-p="${e.persona}"` : e.doc ? `data-d="${e.doc}"` : `data-v="${e.vista}"`}>${esc(e.texto)}</button>`).join('')}</p>` : ''}</article>`;

/** Lista completa: el último día a la vista y los anteriores plegados. */
export function novedades() {
  if (!V.length) return '';
  const dias = new Map();
  for (const n of V) dias.set(n.fecha, [...(dias.get(n.fecha) ?? []), n]);
  return `<section class="novedades" id="novedades" aria-labelledby="t-novedades">
    <div><h2 id="t-novedades">Novedades</h2><p>Lo que se añade, se confirma o se descarta cada vez que se actualiza la web. Esta es la versión ${V[0].version}.</p></div>
    <div>${[...dias].map(([f, v], i) => i ? `<details><summary>${fecha(f)} <small>${v.length} ${v.length === 1 ? 'versión' : 'versiones'}</small></summary>${v.map(entrada).join('')}</details>` : `<h3>${fecha(f)}</h3>${v.map(entrada).join('')}`).join('')}</div>
  </section>`;
}
