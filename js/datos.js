// Carga de datos y todo lo que se deduce de ellos: fechas, parentescos, ramas.
export const D = await fetch('datos/familia.json', { cache: 'no-cache' }).then(r => {
  if (!r.ok) throw new Error('No se han podido cargar los datos');
  return r.json();
});
export const P = new Map(D.personas.map(p => [p.id, p]));
export const DOC = new Map(D.documentos.map(d => [d.id, d]));
// Los recortes descartados solo salen en Dudas, con el motivo. En el resto de la web no cuentan.
export const DESCARTADOS = D.documentos.filter(d => d.descartado);
D.documentos = D.documentos.filter(d => !d.descartado);
for (const a of D.apellidos ?? []) a.menciones = a.menciones.filter(m => !DOC.get(m.documento)?.descartado);
export const HOY = new Date().getFullYear();

export const TIPOS = { registro: 'Registro civil', parroquial: 'Libro parroquial', notarial: 'Notaría', prensa: 'Prensa', foto: 'Fotografía', libro: 'Libro', censo: 'Padrón o censo', militar: 'Militar', otro: 'Otros' };
export const CERTEZA = { confirmado: 'Confirmado', probable: 'Probable', hipotesis: 'Hipótesis' };
export const RAMA = ['#b9770e', '#a8383b', '#2a628f', '#457a35'];
export const NEUTRO = '#5d6b62';

export const HISTORIA = [
  [1564, 'El Concilio de Trento obliga a llevar libros de bautismo'], [1701, 'Guerra de Sucesión'], [1752, 'Catastro de Ensenada'],
  [1808, 'Guerra de la Independencia'], [1812, 'Constitución de Cádiz'], [1833, 'Primera guerra carlista'], [1848, 'Primer ferrocarril de la península'],
  [1868, 'La Gloriosa'], [1871, 'Nace el Registro Civil'], [1873, 'Primera República'], [1898, 'Guerra de Cuba'], [1918, 'Gripe de 1918'],
  [1923, 'Dictadura de Primo de Rivera'], [1931, 'Segunda República'], [1936, 'Guerra Civil'], [1939, 'Fin de la Guerra Civil'], [1952, 'Fin del racionamiento'],
  [1977, 'Primeras elecciones tras la dictadura'], [1986, 'España entra en la CEE'], [2002, 'Llega el euro'], [2020, 'Pandemia de covid']
];
export const historiaEn = a => HISTORIA.filter(h => h[0] <= a && a - h[0] <= 3).at(-1);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const nombre = p => `${p.nombre} ${p.apellidos}`.trim();
export const lugar = id => D.lugares[id]?.nombre ?? '';
export const anio = f => f ? +f.match(/\d{4}/)[0] : null;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fecha(f) {
  if (!f) return '';
  const [, s, a, m, d] = f.match(/^([~<>]?)(\d{4})(?:-(\d\d))?(?:-(\d\d))?/);
  const t = d ? `${+d} de ${MESES[m - 1]} de ${a}` : m ? `${MESES[m - 1]} de ${a}` : a;
  return ({ '~': 'hacia ', '<': 'antes de ', '>': 'después de ' }[s] ?? '') + t;
}
const corto = f => f ? (/^[~<>]/.test(f) ? 'h. ' : '') + anio(f) : '?';
export const vida = p => p.vivo ? (p.nacimiento?.fecha ? `años ${anio(p.nacimiento.fecha)}` : '') :
  !p.nacimiento?.fecha && !p.defuncion?.fecha ? 'sin fechas' : `${p.nacimiento?.certeza && p.nacimiento.fecha ? `¿${anio(p.nacimiento.fecha)}?` : corto(p.nacimiento?.fecha)} – ${corto(p.defuncion?.fecha)}`;

export const nace = p => anio(p.nacimiento?.fecha);
export const muere = p => anio(p.defuncion?.fecha);
/** 'nada' si no ha nacido, 'vive', 'quizas' si falta la defunción y pasa de 80 años, 'fue' si ya ha muerto. */
export function estadoEn(p, a) {
  const n = nace(p), m = muere(p);
  if (n ? a < n : !m || a < m - 60) return 'nada';
  if (m) return a <= m ? 'vive' : 'fue';
  if (p.vivo) return 'vive';
  return a - n > 100 ? 'fue' : a - n > 80 ? 'quizas' : 'vive';
}
export const vivosEn = a => D.personas.filter(p => estadoEn(p, a) === 'vive');
export const primerAnio = Math.min(...D.personas.map(nace).filter(Boolean), HOY);

export const hijos = id => D.personas.filter(p => p.padre === id || p.madre === id).sort((a, b) => (nace(a) ?? 0) - (nace(b) ?? 0));
export const hermanos = p => D.personas.filter(q => q !== p && ((p.padre && q.padre === p.padre) || (p.madre && q.madre === p.madre)));
export function parejas(id) {
  const s = new Set();
  for (const u of D.uniones) { if (u.a === id) s.add(u.b); if (u.b === id) s.add(u.a); }
  for (const h of hijos(id)) { const o = h.padre === id ? h.madre : h.padre; if (o) s.add(o); }
  return [...s].map(x => P.get(x));
}
export const union = (a, b) => D.uniones.find(u => (u.a === a && u.b === b) || (u.a === b && u.b === a));
export const documentosDe = id => D.documentos.filter(d => d.personas.includes(id));

// Rastros de apellidos: cada mención aparece una vez, con todos los apellidos a los que pertenece.
const RASTROS = new Map();
for (const a of D.apellidos ?? []) for (const m of a.menciones) {
  const k = m.documento ?? m.titulo;
  if (!RASTROS.has(k)) RASTROS.set(k, { ...m, apellidos: [], personas: [] });
  RASTROS.get(k).apellidos.push(a.nombre); RASTROS.get(k).personas.push(a.persona);
}
const suyos = (p, r) => r.apellidos.filter(a => p.apellidos.split(' ').includes(a)).length;
/** Menciones de gente que comparte los dos apellidos («dos») o solo uno («uno») con una persona fallecida. */
export function rastrosDe(p) {
  const r = { dos: [], uno: [] };
  if (!p.vivo) for (const x of RASTROS.values()) {
    const d = DOC.get(x.documento), n = suyos(p, x);
    if (n && !(d && (d.posible === p.id || d.pariente === p.id || d.personas.includes(p.id)))) r[n > 1 ? 'dos' : 'uno'].push(x);
  }
  return r;
}
/** Personas del árbol con las que puede tener que ver un recorte sin confirmar. */
export function relacionadas(d) {
  const x = RASTROS.get(d.id), s = new Set([d.posible, d.pariente].filter(Boolean));
  if (x) { for (const p of D.personas) if (!p.vivo && suyos(p, x) > 1) s.add(p.id); if (!s.size) for (const i of x.personas) s.add(i); }
  return [...s].filter(i => !d.personas.includes(i)).map(i => P.get(i));
}

/** Mapa de ascendientes: id → [distancia, posición en su generación]. Incluye a la propia persona. */
export function ascendientes(id) {
  const m = new Map(), cola = [[id, 0, 0]];
  for (const [x, g, i] of cola) {
    const p = P.get(x);
    if (!p || m.has(x)) continue;
    m.set(x, [g, i]);
    cola.push([p.padre, g + 1, i * 2], [p.madre, g + 1, i * 2 + 1]);
  }
  return m;
}
const deRaiz = ascendientes(D.meta.raiz);
export const generaciones = Math.max(...[...deRaiz.values()].map(v => v[0])) + 1;

// El paso del tiempo solo se entiende si se sabe cuándo nacieron los más cercanos (hasta los bisabuelos).
const cercanos = [...deRaiz].filter(([id, [g]]) => g <= 3 && !P.get(id).vivo).map(([id]) => P.get(id));
export const hayTiempo = cercanos.filter(nace).length >= Math.max(3, cercanos.length * .6);
export const generacion = id => deRaiz.get(id)?.[0];

const ASC = ['', 'padre|madre', 'abuelo|abuela', 'bisabuelo|bisabuela', 'tatarabuelo|tatarabuela', 'trastatarabuelo|trastatarabuela'];
const DESC = ['', 'hijo|hija', 'nieto|nieta', 'bisnieto|bisnieta', 'tataranieto|tataranieta'];
export function parentesco(id) {
  const p = P.get(id), g = s => s.split('|')[p.sexo === 'M' ? 1 : 0] ?? s;
  if (id === D.meta.raiz) return 'Persona de partida';
  const suyos = ascendientes(id);
  let mejor = null;
  for (const [x, [b]] of suyos) if (deRaiz.has(x)) {
    const a = deRaiz.get(x)[0];
    if (!mejor || a + b < mejor[0] + mejor[1]) mejor = [a, b];
  }
  if (mejor) {
    const [a, b] = mejor;
    if (!b) return g(ASC[a] ?? `antepasado|antepasada`) + (ASC[a] ? '' : ` de hace ${a} generaciones`);
    if (!a) return g(DESC[b] ?? `descendiente de ${b}.ª generación`);
    if (a === 1 && b === 1) { const r = P.get(D.meta.raiz); return g(r.padre === p.padre && r.madre === p.madre ? 'hermano|hermana' : 'medio hermano|media hermana'); }
    if (b === 1) return g(['tío|tía', 'tío abuelo|tía abuela', 'tío bisabuelo|tía bisabuela', 'tío tatarabuelo|tía tatarabuela'][a - 2] ?? 'pariente colateral');
    if (a === 1) return g(['sobrino|sobrina', 'sobrino nieto|sobrina nieta'][b - 2] ?? 'pariente colateral');
    if (a === b) return g(['primo hermano|prima hermana', 'primo segundo|prima segunda', 'primo tercero|prima tercera'][a - 2] ?? 'pariente colateral');
    // Hijos de los hermanos de un antepasado: se dice de quién son primos.
    const x = b === 2 && [...suyos].find(([k, [h]]) => h === 2 && deRaiz.get(k)?.[0] === a), y = x && [...deRaiz].find(([, [h, i]]) => h === a - 2 && i === deRaiz.get(x[0])[1] >> 2);
    return y ? `${g('primo hermano|prima hermana')} de ${P.get(y[0]).nombre}` : `pariente de ${a + b}.º grado`;
  }
  const q = parejas(id).find(x => ascendientes(x.id).size && [...ascendientes(x.id).keys()].some(y => deRaiz.has(y)));
  return q ? `pareja de ${q.nombre}` : 'familiar';
}
/** Color de la rama: uno por cada abuelo de la persona de partida. */
export function rama(id) {
  const s = [...ascendientes(id).keys()].map(x => deRaiz.get(x)).filter(Boolean).filter(v => v[0] >= 2).sort((a, b) => a[0] - b[0]);
  const ramas = new Set(s.map(([g, i]) => i >> (g - 2)));
  return ramas.size === 1 ? RAMA[[...ramas][0]] : NEUTRO;
}
export function buscar(t) {
  const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = n(t).split(/\s+/).filter(Boolean);
  return D.personas.filter(p => {
    const h = n([nombre(p), p.oficio, lugar(p.nacimiento?.lugar), lugar(p.defuncion?.lugar), nace(p), muere(p)].join(' '));
    return q.every(x => h.includes(x));
  }).slice(0, 8);
}
export function gedcom() {
  const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const f = x => { const [, s, a, m, d] = x.match(/^([~<>]?)(\d{4})(?:-(\d\d))?(?:-(\d\d))?/); return ({ '~': 'ABT ', '<': 'BEF ', '>': 'AFT ' }[s] ?? '') + [d && +d, m && M[m - 1], a].filter(Boolean).join(' '); };
  const I = new Map(D.personas.map((p, i) => [p.id, `@I${i + 1}@`])), F = new Map();
  const fam = (h, m) => { const k = `${h ?? ''}|${m ?? ''}`; if (!F.has(k)) F.set(k, { id: `@F${F.size + 1}@`, h, m, c: [] }); return F.get(k); };
  for (const p of D.personas) if (p.padre || p.madre) fam(p.padre, p.madre).c.push(p.id);
  for (const u of D.uniones) { const [h, m] = P.get(u.a).sexo === 'M' ? [u.b, u.a] : [u.a, u.b]; fam(h, m).u = u; }
  const ev = (t, e) => e?.fecha || e?.lugar ? [`1 ${t}`, e.fecha && `2 DATE ${f(e.fecha)}`, e.lugar && `2 PLAC ${lugar(e.lugar)}`] : [];
  const o = ['0 HEAD', '1 SOUR ARBOL', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '1 SUBM @S1@', '0 @S1@ SUBM', '1 NAME Arbol genealogico'];
  for (const p of D.personas) {
    o.push(`0 ${I.get(p.id)} INDI`, `1 NAME ${p.nombre} /${p.apellidos}/`, `1 SEX ${p.sexo === 'M' ? 'F' : 'M'}`, ...ev('BIRT', p.nacimiento), ...ev('DEAT', p.defuncion), p.oficio && `1 OCCU ${p.oficio}`);
    for (const x of F.values()) { if (x.c.includes(p.id)) o.push(`1 FAMC ${x.id}`); if (x.h === p.id || x.m === p.id) o.push(`1 FAMS ${x.id}`); }
  }
  for (const x of F.values()) o.push(`0 ${x.id} FAM`, x.h && `1 HUSB ${I.get(x.h)}`, x.m && `1 WIFE ${I.get(x.m)}`, ...x.c.map(c => `1 CHIL ${I.get(c)}`), ...ev('MARR', x.u));
  return o.concat('0 TRLR').filter(Boolean).join('\r\n') + '\r\n';
}
