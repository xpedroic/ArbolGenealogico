// Documentos: galería con filtro y visor ampliable.
import { relacionadas, D, P, DOC, TIPOS, CERTEZA, esc, nombre, fecha, lugar, anio } from './datos.js';
import { lienzo } from './lienzo.js';

export const tarjeta = d => `<button class="doc" data-d="${d.id}">${d.imagen ? `<img src="${esc(d.imagen)}" alt="" loading="lazy"${d.foco ? ` style="object-position:${esc(d.foco)}"` : ''}>` : `<span class="sinimg">${esc((d.transcripcion || d.contexto || 'Sin imagen').slice(0, 90))}</span>`}<strong>${esc(d.titulo)}</strong><small>${esc([TIPOS[d.tipo], fecha(d.fecha)].filter(Boolean).join(', '))}</small></button>`;

export function archivo(caja, { ir }) {
  const hay = Object.keys(TIPOS).filter(t => D.documentos.some(d => d.tipo === t));
  const lista = t => D.documentos.filter(d => !t || d.tipo === t).sort((a, b) => (anio(a.fecha) ?? 0) - (anio(b.fecha) ?? 0)).map(tarjeta).join('') || '<p class="vacio">Todavía no hay documentos. Aparecerán aquí según se vayan encontrando.</p>';
  caja.innerHTML = `<div class="archivo"><h1>Archivo familiar</h1>${D.documentos.some(d => !d.personas.length) ? '<p class="lema">Recortes con los apellidos de la familia. <strong>Están sin confirmar:</strong> pueden ser de otras personas que se llamaban igual.</p>' : ''}<div class="filtros"><button aria-pressed="true" data-t="">Todo</button>${hay.map(t => `<button aria-pressed="false" data-t="${t}">${TIPOS[t]}</button>`).join('')}</div><div class="galeria">${lista('')}</div></div>`;
  caja.firstElementChild.addEventListener('click', e => {
    const d = e.target.closest('[data-d]'); if (d) return ir({ doc: d.dataset.d });
    const t = e.target.closest('[data-t]'); if (!t) return;
    caja.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b === t));
    caja.querySelector('.galeria').innerHTML = lista(t.dataset.t);
  });
}
export function visor(dlg, id, ir) {
  const d = DOC.get(id);
  if (!d) { if (dlg.open) dlg.close(); return; }
  const url = /^https?:\/\//.test(d.fuente?.url ?? '') ? d.fuente.url : '';
  dlg.classList.toggle('sinfoto', !d.imagen);
  dlg.innerHTML = `<div class="lamina">${d.imagen ? `<img src="${esc(d.imagen)}" alt="${esc(d.titulo)}" draggable="false"><div class="controles"><button data-z="1.4" aria-label="Acercar">+</button><button data-z="0.7" aria-label="Alejar">−</button></div>` : ''}</div>
    <div class="datos"><button class="cerrar" aria-label="Cerrar">×</button><h2>${esc(d.titulo)}</h2><p>${esc([TIPOS[d.tipo], fecha(d.fecha), lugar(d.lugar)].filter(Boolean).join(', '))}</p>
    ${d.transcripcion ? `<h3>Transcripción</h3><blockquote>${esc(d.transcripcion)}</blockquote>` : ''}
    ${d.contexto ? `<h3>Contexto</h3><p>${esc(d.contexto)}</p>` : ''}
    ${d.descartado ? `<h3>Descartado</h3><p>${esc(d.descartado.motivo)}</p><ul class="gente"><li><button data-p="${d.descartado.persona}">${esc(nombre(P.get(d.descartado.persona)))}</button></li></ul>` : ''}
    ${!d.personas.length ? '' : `<h3>Personas</h3><ul class="gente">${d.personas.map(x => `<li><button data-p="${x}">${esc(nombre(P.get(x)))}</button></li>`).join('')}</ul>`}
    ${(r => r.length ? `<h3>Puede tener que ver con</h3><ul class="gente">${r.map(p => `<li><button data-p="${p.id}">${esc(nombre(p))}</button></li>`).join('')}</ul>` : '')(d.certeza === 'hipotesis' && !d.descartado ? relacionadas(d) : [])}
    <h3>Fuente</h3><p>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(d.fuente.nombre)}</a>` : esc(d.fuente.nombre)}${d.fuente.signatura ? `, ${esc(d.fuente.signatura)}` : ''}</p><p class="sello ${d.certeza}">${d.descartado ? 'Descartado' : CERTEZA[d.certeza]}</p></div>`;
  if (!dlg.open) dlg.showModal();
  const im = dlg.querySelector('.lamina img');
  if (im) {
    const z = lienzo(dlg.querySelector('.lamina'), (x, y, k) => { im.style.transform = `translate(${x}px,${y}px) scale(${k})`; }, { min: 1, max: 8 });
    dlg.querySelectorAll('[data-z]').forEach(b => b.onclick = () => z.acercar(+b.dataset.z));
  }
  dlg.querySelector('.cerrar').onclick = () => dlg.close();
  dlg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => ir({ doc: null, persona: b.dataset.p }));
}
