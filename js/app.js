import { D, P, esc, nombre, vida, rama, buscar, gedcom, nace } from './datos.js';
import { anillos } from './anillos.js';
import { arbol } from './arbol.js';
import { tiempo } from './tiempo.js';
import { mapa } from './mapa.js';
import { archivo, visor } from './archivo.js';
import { apellidos } from './apellidos.js';
import { ficha } from './ficha.js';

const VISTAS = { anillos: ['Anillos', anillos], arbol: ['Árbol', arbol], tiempo: ['Tiempo', tiempo], mapa: ['Mapa', mapa], archivo: ['Archivo', archivo], apellidos: ['Apellidos', apellidos] };
const $ = s => document.querySelector(s);
let antes = {};
// Con menos de tres personas fechadas la línea del tiempo no dice nada: se oculta hasta que haya datos.
if (D.personas.filter(nace).length < 3) delete VISTAS.tiempo;

// Todo el estado vive en la dirección, así cualquier ficha se puede compartir con un enlace.
function leer() {
  const q = new URLSearchParams(location.hash.slice(1));
  return { vista: VISTAS[q.get('vista')] ? q.get('vista') : 'anillos', centro: P.has(q.get('centro')) ? q.get('centro') : D.meta.raiz, persona: P.has(q.get('persona')) ? q.get('persona') : null, doc: q.get('doc') };
}
function ir(cambio) {
  const e = { ...leer(), ...cambio }, q = new URLSearchParams();
  if (e.vista !== 'anillos') q.set('vista', e.vista);
  if (e.centro && e.centro !== D.meta.raiz) q.set('centro', e.centro);
  if (e.persona) q.set('persona', e.persona);
  if (e.doc) q.set('doc', e.doc);
  if (location.hash.slice(1) !== q.toString()) location.hash = q.toString();
}
function pintar() {
  const e = leer(), usaCentro = ['anillos', 'arbol'].includes(e.vista);
  if (e.vista !== antes.vista || (usaCentro && e.centro !== antes.centro)) {
    document.body.dataset.vista = e.vista;
    VISTAS[e.vista][1]($('#vista'), { ...e, ir });
    if (e.vista !== antes.vista) scrollTo(0, 0);
  }
  $('#nav').innerHTML = Object.entries(VISTAS).map(([k, [t]]) => `<button data-v="${k}" ${k === e.vista ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  if (e.persona !== antes.persona || e.centro !== antes.centro) {
    ficha($('#ficha'), e.persona, { ...e, ir });
    if (e.persona && antes.vista) $('#ficha h2').focus({ preventScroll: true });
  }
  document.querySelectorAll('.elegida').forEach(x => x.classList.remove('elegida'));
  if (e.persona) document.querySelectorAll(`#vista [data-p="${CSS.escape(e.persona)}"]`).forEach(x => x.classList.add('elegida'));
  document.body.classList.toggle('con-ficha', !!e.persona);
  if (e.doc !== antes.doc) visor($('#visor'), e.doc, ir);
  document.title = e.persona ? `${nombre(P.get(e.persona))} · ${D.meta.titulo}` : D.meta.titulo;
  antes = e;
}
$('#marca').textContent = D.meta.titulo;
$('#aviso').hidden = !D.meta.ejemplo;
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) ir({ vista: b.dataset.v, persona: null }); });
$('#visor').addEventListener('close', () => ir({ doc: null }));
$('#visor').addEventListener('click', e => { if (e.target === $('#visor')) $('#visor').close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#visor').open && leer().persona) ir({ persona: null }); });

const caja = $('#busca'), res = $('#resultados');
const cerrar = () => { res.hidden = true; };
caja.addEventListener('input', () => {
  const v = caja.value.trim(), r = v ? buscar(v) : [];
  res.hidden = !v;
  res.innerHTML = r.map(p => `<li><button data-p="${p.id}" style="--c:${rama(p.id)}">${esc(nombre(p))} <small>${esc(vida(p))}</small></button></li>`).join('') || '<li class="nada">Nadie coincide con esa búsqueda.</li>';
});
caja.addEventListener('keydown', e => {
  if (e.key === 'Enter') res.querySelector('button')?.click();
  if (e.key === 'ArrowDown') { e.preventDefault(); res.querySelector('button')?.focus(); }
});
res.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { caja.value = ''; cerrar(); ir({ persona: b.dataset.p }); } });
document.addEventListener('click', e => { if (!e.target.closest('.busca')) cerrar(); });

const g = document.createElement('button');
g.className = 'enlace gedcom'; g.textContent = 'Descargar GEDCOM'; g.title = 'Formato que abren los programas de genealogía';
g.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gedcom()], { type: 'text/plain' })); a.download = 'arbol.ged'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); };
document.body.insertBefore(Object.assign(document.createElement('footer'), { className: 'pie' }), $('#ficha')).append(g);

addEventListener('hashchange', pintar);
pintar();
