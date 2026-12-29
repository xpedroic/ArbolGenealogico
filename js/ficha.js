import { rastrosDe, DOC, P, D, CERTEZA, esc, nombre, fecha, lugar, vida, rama, anio, parentesco, parejas, hijos, hermanos, union, documentosDe, nace, muere } from './datos.js';
import { tarjeta } from './archivo.js';

export function ficha(el, id, { centro, ir }) {
  const p = P.get(id);
  el.hidden = !p;
  if (!p) { el.innerHTML = ''; return; }
  const h = [], dato = (f, t, l, x, d) => h.push({ f, t, l, x, d }), f = p.sexo === 'M';
  if (!p.vivo) {
    if (p.nacimiento?.fecha || p.nacimiento?.lugar) dato(p.nacimiento.fecha, p.nacimiento.certeza ? 'Nacimiento, sin confirmar' : 'Nacimiento', p.nacimiento.lugar, '', p.nacimiento.documento);
    for (const q of parejas(id)) { const u = union(id, q.id); if (u?.fecha) dato(u.fecha, `Boda con ${nombre(q)}`, u.lugar, '', u.documento); }
    for (const x of hijos(id)) if (!x.vivo && nace(x)) dato(x.nacimiento.fecha, `Nace ${x.sexo === 'M' ? 'su hija' : 'su hijo'} ${x.nombre}`, x.nacimiento.lugar, '', x.nacimiento.documento);
    for (const x of p.hechos ?? []) dato(x.fecha, x.titulo, x.lugar, x.texto, x.documento);
    if (p.defuncion?.fecha || p.defuncion?.lugar) dato(p.defuncion.fecha, 'Defunción', p.defuncion.lugar, nace(p) && muere(p) ? `Con ${/^\d{4}-\d\d-\d\d$/.test(p.nacimiento.fecha) && /^\d{4}-\d\d-\d\d$/.test(p.defuncion.fecha) ? '' : 'unos '}${muere(p) - nace(p) - (/-/.test(p.defuncion.fecha) && /-/.test(p.nacimiento.fecha) && p.defuncion.fecha.slice(5) < p.nacimiento.fecha.slice(5) ? 1 : 0)} años.` : '', p.defuncion.documento);
  }
  const orden = x => x.t === 'Defunción' ? '9999' : !x.f && x.t === 'Nacimiento' ? '0' : (x.f ?? '9998').replace(/^[~<>]/, '');
  h.sort((a, b) => orden(a) < orden(b) ? -1 : 1);
  const gente = (t, v) => v.length ? `<div><dt>${t}</dt><dd>${v.map(q => `<button data-p="${q.id}" style="--c:${rama(q.id)}">${esc(nombre(q))} <small>${esc(vida(q))}</small></button>`).join('')}</dd></div>` : '';
  const docs = documentosDe(id), pend = [...(p.pendientes ?? [])], posibles = p.vivo ? [] : D.documentos.filter(d => d.posible === id), parientes = p.vivo ? [] : D.documentos.filter(d => d.pariente === id);
  const [ap1, ap2, ...mas] = p.apellidos.split(' '), pista = x => x && !mas.length ? ` Primer apellido probable: ${x}.` : '';
  if (!p.padre) pend.push(`Identificar a su padre.${pista(ap1)}`);
  if (!p.madre) pend.push(`Identificar a su madre.${pista(ap2)}`);
  if (!p.vivo) { if (!p.nacimiento?.fecha) pend.push('Averiguar cuándo nació.'); }
  const ra = rastrosDe(p), url = f => /^https?:\/\//.test(f.url ?? '') ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.nombre)}</a>` : esc(f.nombre);
  const rastros = v => { const c = v.filter(x => x.documento), s = v.filter(x => !x.documento); return `${c.length ? `<div class="tira">${c.map(x => tarjeta(DOC.get(x.documento))).join('')}</div>` : ''}${s.length ? `<ul class="pend">${s.map(x => `<li>${x.anio}: ${esc(x.titulo)}. ${url(x.fuente)}</li>`).join('')}</ul>` : ''}`; };
  el.style.setProperty('--c', rama(id));
  el.innerHTML = `<header><button class="cerrar" aria-label="Cerrar ficha">×</button>
      ${p.foto ? `<img class="retrato" src="${esc(p.foto)}" alt="Retrato de ${esc(nombre(p))}">` : ''}
      <p class="paren">${esc(parentesco(id))}</p><h2 tabindex="-1">${esc(p.nombre)}<br>${esc(p.apellidos)}</h2>
      <p>${esc([vida(p), p.oficio].filter(Boolean).join(', '))}</p>
      ${p.vivo ? '' : `<p class="sello ${p.certeza}">${CERTEZA[p.certeza]}</p>`}
      ${id === centro ? '' : `<button class="boton" data-centrar>Poner en el centro</button>`}</header>
    ${p.vivo ? `<p class="privado">Aquí solo se muestran el nombre y el parentesco. Es lo que se hace con las personas vivas y con las que aún no consta si han fallecido.</p>` : ''}
    ${p.biografia ? `<p class="bio">${esc(p.biografia)}</p>` : ''}
    ${p.familysearch && !p.vivo ? `<p><a href="https://www.familysearch.org/es/tree/person/details/${esc(p.familysearch)}" target="_blank" rel="noopener noreferrer">Ver su ficha en FamilySearch</a></p>` : ''}
    ${p.vivo || docs.length ? '' : '<p>El nombre y el parentesco los ha contado la familia. Aún no hay ningún papel suyo.</p>'}
    ${docs.length ? `<h3>Documentos</h3><div class="tira">${docs.map(tarjeta).join('')}</div>` : ''}
    ${parientes.length ? `<h3>Posibles parientes</h3><p>Llevaban los mismos dos apellidos y eran de un pueblo de la familia. Está sin confirmar.</p><div class="tira">${parientes.map(tarjeta).join('')}</div>` : ''}
    ${posibles.length ? `<h3>¿Podría ser esta persona?</h3><p>Recortes de alguien que se llamaba igual. Está sin confirmar.</p><div class="tira">${posibles.map(tarjeta).join('')}</div>` : ''}
    ${h.length ? `<h3>Su vida</h3><ol class="crono">${h.map(x => `<li><time>${esc(fecha(x.f)) || 'sin fecha'}</time><strong>${esc(x.t)}</strong>${x.l ? ` <span>en ${esc(lugar(x.l))}</span>` : ''}${x.x ? `<p>${esc(x.x)}</p>` : ''}${x.d ? `<button class="enlace" data-d="${x.d}">Ver documento</button>` : ''}</li>`).join('')}</ol>` : ''}
    <h3>Familia</h3><dl class="gente">${gente('Padres', [p.padre, p.madre].filter(Boolean).map(x => P.get(x)))}${gente('Pareja', parejas(id))}${gente('Hijos', hijos(id))}${gente('Hermanos', hermanos(p))}</dl>
    ${ra.dos.length ? `<h3>Con sus dos apellidos</h3><p>Podrían ser parientes. Está sin confirmar.</p>${rastros(ra.dos)}` : ''}
    ${ra.uno.length ? `<details class="rastros"><summary>Con uno de sus apellidos <small>${ra.uno.length}</small></summary><p>Compartir un apellido no demuestra parentesco: son pistas.</p>${rastros(ra.uno)}</details>` : ''}
    ${pend.length ? `<h3>Por averiguar</h3><ul class="pend">${pend.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  el.scrollTop = 0;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('cerrar')) ir({ persona: null });
    else if (b.dataset.p) ir({ persona: b.dataset.p });
    else if (b.dataset.d) ir({ doc: b.dataset.d });
    else if ('centrar' in b.dataset) ir({ centro: id === D.meta.raiz ? null : id, persona: matchMedia('(max-width:800px)').matches ? null : id });
  };
}
