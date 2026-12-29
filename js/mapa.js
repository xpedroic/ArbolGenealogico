// Dónde ocurrió todo. Las líneas unen el lugar de nacimiento de cada padre o madre con el de su hijo.
import { D, P, esc, nombre, fecha, rama, nace } from './datos.js';

let cargando;
const leaflet = () => cargando ??= new Promise((ok, mal) => {
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="vendor/leaflet/leaflet.css">');
  const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js'; s.onload = () => ok(window.L); s.onerror = mal; document.head.append(s);
});
export async function mapa(caja, { ir }) {
  const sitios = new Map();
  const add = (l, p, que, f) => { if (D.lugares[l]) { if (!sitios.has(l)) sitios.set(l, []); sitios.get(l).push({ p, que, f }); } };
  for (const p of D.personas) {
    add(p.nacimiento?.lugar, p, p.sexo === 'M' ? 'nacida' : 'nacido', p.nacimiento?.fecha);
    add(p.defuncion?.lugar, p, p.sexo === 'M' ? 'fallecida' : 'fallecido', p.defuncion?.fecha);
    for (const h of p.hechos ?? []) add(h.lugar, p, h.titulo.toLowerCase(), h.fecha);
  }
  for (const u of D.uniones) if (u.lugar) for (const x of [u.a, u.b]) { const p = P.get(x); add(u.lugar, p, p.sexo === 'M' ? 'casada' : 'casado', u.fecha); }
  const cuna = (D.apellidos ?? []).filter(a => D.lugares[a.lugar]);
  const gente = v => new Set(v.map(x => x.p.id)).size;
  const orden = [...sitios].sort((a, b) => gente(b[1]) - gente(a[1]));
  caja.innerHTML = `<div class="mapa"><div id="plano"></div><section class="lugares"><h2>Lugares</h2>${orden.length ? '' : '<p>Aún no se sabe dónde nació ninguno de los antepasados.</p>'}<ul>${orden.map(([l, v]) => `<li><button data-l="${l}">${esc(D.lugares[l].nombre)} <small>${gente(v)}</small></button></li>`).join('')}</ul>${orden.length > 1 ? '<p>Las líneas siguen a cada familia desde donde nacieron los padres hasta donde nacieron los hijos.</p>' : ''}${cuna.length ? `<h3>Posible origen de los apellidos</h3><ul>${cuna.map(a => `<li><button data-l="${a.lugar}">${esc(D.lugares[a.lugar].nombre)}</button></li>`).join('')}</ul>` : ''}</section></div>`;
  const plano = caja.querySelector('#plano');
  const L = await leaflet().catch(() => null);
  if (!plano.isConnected) return;
  if (!L) { plano.innerHTML = '<p class="vacio">No se ha podido cargar el mapa. Recarga la página para intentarlo otra vez.</p>'; return; }
  const m = L.map(plano, { scrollWheelZoom: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© colaboradores de OpenStreetMap' }).addTo(m);
  const ll = l => [D.lugares[l].lat, D.lugares[l].lon], vistas = new Map();
  for (const p of D.personas) for (const k of [p.padre, p.madre]) {
    const a = P.get(k)?.nacimiento?.lugar, b = p.nacimiento?.lugar;
    if (!a || !b || a === b || vistas.has(`${a}${b}${rama(k)}`)) continue;
    vistas.set(`${a}${b}${rama(k)}`, 1);
    const [y1, x1] = ll(a), [y2, x2] = ll(b), cx = (x1 + x2) / 2 + (y2 - y1) * .18, cy = (y1 + y2) / 2 - (x2 - x1) * .18;
    L.polyline(Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [u * u * y1 + 2 * u * t * cy + t * t * y2, u * u * x1 + 2 * u * t * cx + t * t * x2]; }), { color: rama(k), weight: 3, opacity: .8, dashArray: '2 7' }).addTo(m);
  }
  const marcas = new Map(orden.map(([l, v]) => [l, L.circleMarker(ll(l), { radius: 7 + Math.sqrt(v.length) * 3, color: '#fff', weight: 2, fillColor: '#17352b', fillOpacity: .9 }).addTo(m)
    .bindPopup(`<h3>${esc(D.lugares[l].nombre)}</h3><ul>${v.sort((a, b) => (nace(a.p) ?? 0) - (nace(b.p) ?? 0)).map(x => `<li><button data-p="${x.p.id}">${esc(nombre(x.p))}</button> ${esc(x.que)}${x.f ? `, ${fecha(x.f)}` : ''}</li>`).join('')}</ul>`, { maxHeight: 260 })]));
  for (const a of cuna) if (!marcas.has(a.lugar)) marcas.set(a.lugar, L.circleMarker(ll(a.lugar), { radius: 9, color: rama(a.persona), weight: 3, fillColor: '#fff', fillOpacity: .9 }).addTo(m).bindPopup(`<h3>${esc(a.nombre)}</h3><p>${esc(a.origen)}</p>`));
  // Lugares sin personas todavía, pero con documentos en el archivo.
  for (const l of new Set(D.documentos.map(d => d.lugar))) if (D.lugares[l] && !marcas.has(l)) marcas.set(l, L.circleMarker(ll(l), { radius: 10, color: '#fff', weight: 2, fillColor: '#17352b', fillOpacity: .9 }).addTo(m)
    .bindPopup(`<h3>${esc(D.lugares[l].nombre)}</h3><ul>${D.documentos.filter(d => d.lugar === l).map(d => `<li><button data-d="${d.id}">${esc(d.titulo)}</button></li>`).join('')}</ul>`));
  const casa = orden.filter(([, v]) => v.length > 1);
  if (marcas.size) m.fitBounds([...(casa.length ? casa : orden).map(([l]) => l), ...marcas.keys()].map(ll), { padding: [60, 60], maxZoom: 10 }); else m.setView([40.2, -3.7], 6);
  caja.querySelector('.mapa').addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) return ir({ persona: p.dataset.p });
    const d = e.target.closest('[data-d]'); if (d) return ir({ doc: d.dataset.d });
    const l = e.target.closest('[data-l]'); if (l) { m.setView(ll(l.dataset.l), Math.max(m.getZoom(), 7)); marcas.get(l.dataset.l).openPopup(); }
  });
}
