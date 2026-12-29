// Todo lo que falta por confirmar, para repasarlo con la familia.
import { D, P, CERTEZA, esc, nombre, vida, rama, nace, parentesco, generacion, documentosDe, rastrosDe, DESCARTADOS } from './datos.js';

export function dudas(caja, { ir }) {
  const muertos = D.personas.filter(p => !p.vivo), de = c => muertos.filter(p => p.certeza === c), preguntas = D.preguntas ?? [];
  const lejos = p => (generacion(p.id) ?? 0) > 5;
  const papeles = p => { const n = documentosDe(p.id).length, r = rastrosDe(p), k = r.dos.length + D.documentos.filter(d => d.posible === p.id || d.pariente === p.id).length; return [n ? `${n} ${n === 1 ? 'documento' : 'documentos'}` : 'sin documentos', k && `${k} ${k === 1 ? 'pista' : 'pistas'} por confirmar`].filter(Boolean).join(', '); };
  const fila = p => `<li style="--c:${rama(p.id)}"><button data-p="${p.id}"><strong>${esc(nombre(p))}</strong> <small>${esc(`${parentesco(p.id)}, ${vida(p)}`)}</small></button><small class="papeles">${papeles(p)}</small>${p.pendientes?.length ? `<p>${p.pendientes.map(esc).join('<br>')}</p>` : ''}</li>`;
  const grupo = (t, x, v, abierto) => v.length ? `<details ${abierto ? 'open' : ''}><summary>${t} <small>${v.length}</small></summary><p>${x}</p><ul>${v.map(fila).join('')}</ul></details>` : '';
  const pr = de('probable').sort((a, b) => (generacion(a.id) ?? 4) - (generacion(b.id) ?? 4));
  caja.innerHTML = `<div class="dudas"><h1>Por confirmar</h1>
    <p class="lema">Lo que ya es seguro, lo que casi lo es y lo que hay que preguntar en casa.</p>
    <dl class="cifras">${Object.entries(CERTEZA).map(([k, t]) => `<div><dt class="sello ${k}">${t}</dt><dd>${de(k).length}</dd></div>`).join('')}</dl>
    ${preguntas.length ? `<h2>Preguntas para la familia</h2><ol>${preguntas.map(q => `<li>${esc(q.texto)} <button class="enlace" data-p="${q.persona}">Ver ficha</button></li>`).join('')}</ol><button class="boton" data-copiar>Copiar las preguntas</button>` : ''}
    <h2>Personas</h2>
    ${grupo('Hipótesis', 'Encajan, pero falta algo que los una a la familia.', de('hipotesis'), true)}
    ${grupo('Probables', 'Coinciden varios datos. Falta ver la partida.', pr.filter(p => !lejos(p)), true)}
    ${grupo('Probables, más atrás', 'Antepasados de Emiliana en Barrax, según FamilySearch.', pr.filter(lejos), false)}
    ${grupo('Confirmadas, con algo por averiguar', 'Son de la familia. Falta algún dato.', de('confirmado').filter(p => p.pendientes?.length || !nace(p)), false)}
    ${DESCARTADOS.length ? `<h2>Recortes descartados</h2><details><summary>No son de la familia <small>${DESCARTADOS.length}</small></summary><p>Solo coincidía un apellido, o los datos no cuadraban. Ya no salen en el resto de la web.</p><ul>${DESCARTADOS.map(d => `<li style="--c:${rama(d.descartado.persona)}"><button data-d="${d.id}"><strong>${esc(d.titulo)}</strong> <small>${String(d.fecha).match(/\d{4}/)}</small></button><p>${esc(d.descartado.motivo)}</p></li>`).join('')}</ul></details>` : ''}</div>`;
  caja.firstElementChild.addEventListener('click', async e => {
    const d = e.target.closest('[data-d]'); if (d) return ir({ doc: d.dataset.d });
    const b = e.target.closest('[data-p]'); if (b) return ir({ persona: b.dataset.p });
    const c = e.target.closest('[data-copiar]'); if (!c) return;
    try { await navigator.clipboard.writeText(preguntas.map((q, i) => `${i + 1}. ${q.texto}`).join('\n')); c.textContent = 'Copiadas: ya puedes pegarlas'; } catch { c.textContent = 'No se han podido copiar'; }
  });
}
