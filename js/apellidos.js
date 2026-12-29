// Los apellidos de los abuelos: de dónde pueden venir y qué rastros dejaron en el pueblo.
import { D, P, DOC, esc, nombre, rama } from './datos.js';

const enlace = f => !f ? '' : /^https?:\/\//.test(f.url ?? '') ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.nombre)}</a>` : esc(f.nombre);
export function apellidos(caja, { ir }) {
  const todos = D.apellidos ?? [], lista = todos.filter(a => a.origen || a.menciones.length), vacios = todos.filter(a => !lista.includes(a));
  caja.innerHTML = `<div class="apellidos"><h1>Tus apellidos</h1>
    <p class="lema">Rastros de gente que se llamaba igual. Compartir apellido <strong>no demuestra parentesco</strong>: son pistas para seguir buscando.</p>
    ${lista.map(a => `<section style="--c:${rama(a.persona)}"><header><h2>${esc(a.nombre)}</h2><button class="enlace" data-p="${esc(a.persona)}">por ${esc(nombre(P.get(a.persona)))}</button></header>
      <div>${a.origen ? `<p>${esc(a.origen)}</p>${a.fuente ? `<p class="fuente">${enlace(a.fuente)}</p>` : ''}` : ''}
      ${a.menciones.length ? `<ol class="crono">${a.menciones.map(m => `<li><time>${m.anio}${m.dudoso ? ' (fecha dudosa)' : ''}</time><strong>${esc(m.titulo)}</strong><p>${esc(m.texto)}</p>${DOC.get(m.documento)?.imagen ? `<button class="recorte" data-d="${esc(m.documento)}" aria-label="Ampliar el recorte: ${esc(m.titulo)}"><img src="${esc(DOC.get(m.documento).imagen)}" alt="" loading="lazy"></button>` : ''}<p class="fuente">${enlace(m.fuente)}</p></li>`).join('')}</ol>` : ''}</div></section>`).join('') || '<p class="vacio">Todavía no hay apellidos investigados.</p>'}${vacios.length ? `<p class="lema">Todavía sin rastros: ${esc([...new Set(vacios.map(a => a.nombre))].join(', '))}.</p>` : ''}</div>`;
  caja.firstElementChild.addEventListener('click', e => { const b = e.target.closest('[data-p],[data-d]'); if (b) ir(b.dataset.d ? { doc: b.dataset.d } : { persona: b.dataset.p }); });
}
