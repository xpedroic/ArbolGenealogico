// Vista principal: los ascendientes como anillos de un tronco cortado.
import { novedades, ultima } from './novedades.js';
import { D, P, HOY, RAMA, NEUTRO, esc, nombre, vida, ascendientes, rama, estadoEn, vivosEn, historiaEn, primerAnio, generaciones, nace, hayTiempo } from './datos.js';

const R0 = 82, ANCHO = [78, 74, 68, 62, 92], TAU = Math.PI * 2;
const RADIOS = ANCHO.reduce((r, w) => [...r, r.at(-1) + w], [R0]);
// La madera no crece en círculos perfectos: todos los radios comparten esta ondulación.
const onda = t => 1 + .012 * Math.sin(2 * t + .6) + .009 * Math.sin(3 * t + 2) + .004 * Math.sin(7 * t);
const xy = (r, t) => { const k = r * onda(t); return `${(k * Math.cos(t)).toFixed(1)} ${(k * Math.sin(t)).toFixed(1)}`; };
const curva = (r, a, b) => { const n = Math.max(3, Math.ceil(Math.abs(b - a) / .06)); return Array.from({ length: n + 1 }, (_, i) => xy(r, a + (b - a) * i / n)).join('L'); };
const sector = (r1, r2, a, b) => `M${curva(r1, a, b)}L${curva(r2, b, a)}Z`;

let reloj;
export function anillos(caja, { centro, ir }) {
  const c = P.get(centro), sitios = new Map();
  const llenar = (id, g, i) => { if (g > ANCHO.length) return; sitios.set(`${g}/${i}`, id); const p = P.get(id); if (p?.padre) llenar(p.padre, g + 1, i * 2); if (p?.madre) llenar(p.madre, g + 1, i * 2 + 1); };
  llenar(centro, 0, 0);
  // En el móvil se dibujan tres generaciones para que los nombres se lean; el resto se alcanza cambiando el centro.
  const movil = innerWidth <= 800, max = Math.min(movil ? 3 : ANCHO.length, Math.max(2, ...[...sitios.keys()].map(k => +k.split('/')[0] + 1)));
  const fin = RADIOS[max], corteza = fin + 17, L = corteza + 14;

  let celdas = '', caminos = '', textos = '';
  const huecos = [...ascendientes(centro).keys()].reduce((s, id) => s + !P.get(id).padre + !P.get(id).madre, 0);
  for (let g = 1; g <= max; g++) for (let i = 0; i < 2 ** g; i++) {
    const p = P.get(sitios.get(`${g}/${i}`)), hijo = P.get(sitios.get(`${g - 1}/${i >> 1}`));
    if (!p && !hijo) continue;
    const paso = TAU / 2 ** g, a = Math.PI / 2 + i * paso, b = a + paso, m = (a + b) / 2, r1 = RADIOS[g - 1], r2 = RADIOS[g];
    const d = sector(r1, r2, a, b);
    if (!p) {
      celdas += `<path class="hueco" d="${d}" data-ir="${hijo.id}" style="--g:${g}"><title>Falta por encontrar: ${i % 2 ? 'madre' : 'padre'} de ${esc(nombre(hijo))}</title></path>`;
      // Con dos apellidos, el primero de cada progenitor se deduce del hijo.
      const ap = hijo.apellidos.split(' '), [x, y] = xy((r1 + r2) / 2, m).split(' ');
      if (g < 5) textos += `<text class="duda" x="${x}" y="${y}" style="--g:${g}">?${ap.length === 2 ? `<tspan class="l1" x="${x}" dy="19">${esc(ap[i % 2])}</tspan>` : ''}</text>`;
      continue;
    }
    const color = g === 1 && centro === D.meta.raiz ? NEUTRO : centro === D.meta.raiz ? RAMA[i >> (g - 2)] : rama(p.id);
    celdas += `<path class="celda ${p.certeza}" data-p="${p.id}" tabindex="0" role="button" aria-label="${esc(`${nombre(p)}, ${vida(p)}`)}" d="${d}" style="--c:${color};--g:${g}"/>`;
    const lineas = g === 1 ? [p.nombre, p.apellidos, vida(p)] : [p.nombre, g < 4 ? p.apellidos : p.apellidos.split(' ')[0], vida(p)];
    const t = movil ? [25, 17, 14.5] : [g < 3 ? 23 : g === 3 ? 19 : 16, g < 3 ? 16 : g === 3 ? 13.5 : 12.5, g < 4 ? 13 : 11.5];
    if (g < 5) {
      const abajo = Math.sin(m) > .05, r = (r1 + r2) / 2;
      lineas.forEach((s, k) => {
        const sep = [t[0] * .8, -t[0] * .02, -t[0] * .02 - t[1] * 1.12][k], rr = abajo ? r - sep + 9 : r + sep - 4, id = `t${g}-${i}-${k}`;
        caminos += `<path id="${id}" d="M${abajo ? curva(rr, b, a) : curva(rr, a, b)}"/>`;
        textos += `<text class="l${k}" style="font-size:${t[k]}px;--g:${g}" data-de="${p.id}"><textPath href="#${id}" startOffset="50%">${esc(s)}</textPath></text>`;
      });
    } else {
      const izq = Math.cos(m) < 0, gr = m * 180 / Math.PI + (izq ? 180 : 0), [x, y] = xy((r1 + r2) / 2, m).split(' ');
      textos += `<text transform="translate(${x} ${y}) rotate(${gr.toFixed(1)})" style="--g:${g}" data-de="${p.id}"><tspan class="l0" x="0" y="-9" style="font-size:14px">${esc(p.nombre)}</tspan><tspan class="l1" x="0" y="4" style="font-size:11.5px">${esc(p.apellidos.split(' ')[0])}</tspan><tspan class="l2" x="0" y="17" style="font-size:10.5px">${esc(vida(p))}</tspan></text>`;
    }
  }
  let vetas = '';
  for (let r = 14, k = 0; r < fin; k++, r += 6.5 + 3.4 * Math.sin(k * 1.9)) vetas += `<path d="M${curva(r, 0, TAU)}Z" stroke-width="${k % 4 ? .7 : 1.5}"/>`;
  const rugosa = Array.from({ length: 220 }, (_, i) => { const t = i / 220 * TAU; return xy(corteza + 5 * Math.sin(i * 2.4) + 3 * Math.sin(i * .9), t); }).join('L');

  const docs = D.documentos.length, n = D.personas.length;
  caja.innerHTML = `<div class="anillos">
    <section class="intro">
      <h1>${esc(centro === D.meta.raiz ? D.meta.titulo : nombre(c))}</h1>
      <p class="lema">${centro === D.meta.raiz ? 'Cada anillo es una generación. Cuanto más cerca de la corteza, más atrás en el tiempo. Los colores claros están por confirmar.' : `Los ascendientes de ${esc(c.nombre)}. <button class="enlace" data-volver>Volver a ${esc(P.get(D.meta.raiz).nombre)}</button>`}</p>
      <dl class="cifras"><div><dt>personas</dt><dd>${n}</dd></div><div><dt>generaciones</dt><dd>${generaciones}</dd></div><div><dt>documentos</dt><dd>${docs}</dd></div><div><dt>huecos por llenar</dt><dd>${huecos}</dd></div></dl>
      ${centro === D.meta.raiz ? ultima() : ''}
      ${!hayTiempo ? '<div hidden>' : '<div class="crecer">'}
        <button class="boton" id="play">Ver crecer el árbol</button>
        <label for="anio">Año <output id="oanio">${HOY}</output></label>
        <input id="anio" type="range" min="${primerAnio}" max="${HOY}" value="${HOY}">
        <p id="suceso" aria-live="off">Mueve el año para ver quién vivía entonces.</p>
      </div>
    </section>
    <div class="tronco"><svg viewBox="${-L} ${-L} ${2 * L} ${2 * L}" role="group" aria-label="Ascendientes de ${esc(nombre(c))}">
      <defs>${caminos}</defs>
      <path class="corteza" d="M${rugosa}Z"/>
      <path class="madera" d="M${curva(fin, 0, TAU)}Z"/>
      ${celdas}<g class="vetas">${vetas}</g>
      <path class="grieta" d="M${xy(R0 + 6, Math.PI / 2)}L${xy(fin, Math.PI / 2 - .012)}L${xy(corteza + 3, Math.PI / 2)}L${xy(fin, Math.PI / 2 + .014)}Z"/>
      <path class="celda medula" data-p="${c.id}" tabindex="0" role="button" aria-label="${esc(nombre(c))}" d="M${curva(R0, 0, TAU)}Z" style="--c:#17352b;--g:0"/>
      <g class="rotulos">${textos}<g class="yo" data-de="${c.id}"><text class="l0" y="-8">${esc(c.nombre)}</text><text class="l1" y="14">${esc(c.apellidos.split(' ')[0])}</text><text class="l1" y="31">${esc(c.apellidos.split(' ').slice(1).join(' '))}</text></g></g>
    </svg></div></div>${centro === D.meta.raiz ? novedades() : ''}`;

  const svg = caja.querySelector('svg'), ran = caja.querySelector('#anio'), out = caja.querySelector('#oanio'), suc = caja.querySelector('#suceso'), play = caja.querySelector('#play');
  const abrir = e => { const x = e.target.closest('[data-p],[data-ir]'); if (x) ir({ persona: x.dataset.p ?? x.dataset.ir }); };
  svg.addEventListener('click', abrir);
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(e); } });
  caja.querySelector('#novedades')?.addEventListener('click', e => {
    const b = e.target.closest('[data-p],[data-d],[data-v]'); if (!b) return;
    ir(b.dataset.p ? { persona: b.dataset.p } : b.dataset.d ? { doc: b.dataset.d } : { vista: b.dataset.v, persona: null });
  });
  caja.querySelector('[data-novedades]')?.addEventListener('click', () => caja.querySelector('#novedades').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
  caja.querySelector('[data-volver]')?.addEventListener('click', () => ir({ centro: null }));

  function poner(a) {
    out.value = a; ran.value = a;
    const todo = a >= HOY;
    svg.querySelectorAll('[data-p],[data-de]').forEach(x => {
      const id = x.dataset.p ?? x.dataset.de;
      if (todo) delete x.dataset.e; else x.dataset.e = estadoEn(P.get(id), a);
    });
    svg.classList.toggle('en-el-tiempo', !todo);
    if (todo) { suc.textContent = 'Mueve el año para ver quién vivía entonces.'; return; }
    const v = vivosEn(a), h = historiaEn(a), nuevos = D.personas.filter(p => nace(p) === a);
    suc.innerHTML = `<strong>${v.length} ${v.length === 1 ? 'persona viva' : 'personas vivas'}.</strong> ${nuevos.length ? `Nace ${esc(nuevos.map(p => p.nombre).join(' y '))}. ` : ''}${h ? esc(`${h[0]}: ${h[1]}.`) : ''}`;
  }
  const parar = () => { clearInterval(reloj); reloj = null; play.textContent = 'Ver crecer el árbol'; };
  clearInterval(reloj); reloj = null;
  ran.addEventListener('input', () => { parar(); poner(+ran.value); });
  play.addEventListener('click', () => {
    if (reloj) return parar();
    let a = +ran.value >= HOY ? primerAnio : +ran.value;
    play.textContent = 'Pausar'; poner(a);
    reloj = setInterval(() => { if (!play.isConnected) return clearInterval(reloj); poner(++a); if (a >= HOY) parar(); }, 110);
  });
}
