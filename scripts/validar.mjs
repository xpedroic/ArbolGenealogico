// Comprueba datos/familia.json. Uso: node scripts/validar.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const D = JSON.parse(fs.readFileSync(new URL('../datos/familia.json', import.meta.url)));
const errores = [];
const e = m => errores.push(m);
const FECHA = /^[~<>]?\d{4}(-\d{2}(-\d{2})?)?$/;
const CERTEZA = ['confirmado', 'probable', 'hipotesis'];
const TIPOS = ['registro', 'parroquial', 'notarial', 'prensa', 'foto', 'libro', 'censo', 'militar', 'otro'];
const P = new Map(D.personas.map(p => [p.id, p]));
const docs = new Set(D.documentos.map(d => d.id));
const fecha = (f, q) => { if (f && !FECHA.test(f)) e(`${q}: fecha no válida «${f}»`); };
const lugar = (l, q) => { if (l && !D.lugares[l]) e(`${q}: el lugar «${l}» no existe`); };

if (P.size !== D.personas.length) e('Hay identificadores de persona repetidos');
if (docs.size !== D.documentos.length) e('Hay identificadores de documento repetidos');
if (!P.has(D.meta.raiz)) e(`La persona raíz «${D.meta.raiz}» no existe`);

for (const p of D.personas) {
  if (!p.nombre) e(`${p.id}: falta el nombre`);
  if (!['H', 'M'].includes(p.sexo)) e(`${p.id}: sexo debe ser H o M`);
  if (!CERTEZA.includes(p.certeza)) e(`${p.id}: certeza no válida`);
  for (const [k, s] of [['padre', 'H'], ['madre', 'M']]) if (p[k]) {
    if (!P.has(p[k])) e(`${p.id}: ${k} «${p[k]}» no existe`);
    else if (P.get(p[k]).sexo !== s) e(`${p.id}: ${k} «${p[k]}» tiene otro sexo`);
  }
  for (const k of ['nacimiento', 'defuncion']) { fecha(p[k]?.fecha, p.id); lugar(p[k]?.lugar, p.id); }
  for (const h of p.hechos ?? []) {
    fecha(h.fecha, p.id); lugar(h.lugar, p.id);
    if (h.documento && !docs.has(h.documento)) e(`${p.id}: documento «${h.documento}» no existe`);
  }
  if (p.nacimiento?.certeza && !['probable', 'hipotesis'].includes(p.nacimiento.certeza)) e(`${p.id}: certeza del nacimiento no válida`);
  const n = +p.nacimiento?.fecha?.match(/\d{4}/)?.[0], d = +p.defuncion?.fecha?.match(/\d{4}/)?.[0];
  if (n && d && (d < n || d - n > 112)) e(`${p.id}: vida imposible (${n}–${d})`);
  for (const k of ['padre', 'madre']) {
    const a = +P.get(p[k])?.nacimiento?.fecha?.match(/\d{4}/)?.[0];
    if (a && n && !P.get(p[k]).vivo && (n - a < 12 || n - a > 75)) e(`${p.id}: diferencia de edad improbable con ${p[k]}`);
  }
  for (const k of ['nacimiento', 'defuncion']) if (p[k]?.documento && !docs.has(p[k].documento)) e(`${p.id}: documento de ${k} no existe`);
  // Privacidad: de las personas vivas solo se publica el nombre de pila y el parentesco.
  if (p.vivo) {
    if (p.defuncion) e(`${p.id}: está marcada como viva y tiene defunción`);
    if (p.apellidos || p.nacimiento?.fecha || p.nacimiento?.lugar) e(`${p.id}: persona viva, solo se publica el nombre de pila`);
    if (p.oficio || p.biografia || p.hechos?.length || p.foto) e(`${p.id}: persona viva con datos personales`);
  } else if (!p.defuncion && n > 1910) e(`${p.id}: sin defunción y nacida después de 1910: márcala como viva`);
}
for (const p of D.personas) { // ciclos
  const pila = [[p.id, 0]];
  while (pila.length) {
    const [id, g] = pila.pop();
    if (g > 40) { e(`${p.id}: es ascendiente de sí misma`); break; }
    const q = P.get(id);
    for (const k of [q?.padre, q?.madre]) if (k) pila.push([k, g + 1]);
  }
}
for (const u of D.uniones) {
  for (const x of [u.a, u.b]) if (!P.has(x)) e(`Unión: «${x}» no existe`);
  if (u.fecha && (P.get(u.a)?.vivo || P.get(u.b)?.vivo)) e(`Unión ${u.a}–${u.b}: no se publica la fecha de boda de personas vivas`);
  if (u.documento && !docs.has(u.documento)) e(`Unión ${u.a}–${u.b}: documento no existe`);
  fecha(u.fecha, 'Unión'); lugar(u.lugar, 'Unión');
}
for (const d of D.documentos) {
  if (!TIPOS.includes(d.tipo)) e(`${d.id}: tipo no válido`);
  if (!CERTEZA.includes(d.certeza)) e(`${d.id}: certeza no válida`);
  if (!d.fuente?.nombre) e(`${d.id}: falta la fuente`);
  if (d.imagen && !fs.existsSync(new URL('../' + d.imagen, import.meta.url))) e(`${d.id}: no existe ${d.imagen}`);
  for (const x of d.personas) {
    if (!P.has(x)) e(`${d.id}: persona «${x}» no existe`);
    else if (P.get(x).vivo) e(`${d.id}: documento de una persona viva (${x})`);
  }
  for (const x of [d.posible, d.pariente]) if (x && (!P.has(x) || P.get(x).vivo || d.certeza !== 'hipotesis')) e(`${d.id}: «posible» o «pariente» debe ser una persona fallecida y el documento, hipótesis`);
  if (d.descartado && (!P.has(d.descartado.persona) || !d.descartado.motivo || d.personas.length || d.posible || d.pariente)) e(`${d.id}: un descartado lleva persona y motivo, y no se enlaza a nadie más`);
  fecha(d.fecha, d.id); lugar(d.lugar, d.id);
}
for (const q of D.preguntas ?? []) if (!P.has(q.persona) || !q.texto) e(`Pregunta sin persona o sin texto: ${q.persona}`);
for (const a of D.apellidos ?? []) {
  if (!P.has(a.persona)) e(`Apellido ${a.nombre}: persona «${a.persona}» no existe`);
  lugar(a.lugar, a.nombre);
  for (const m of a.menciones) if (!m.anio || !m.fuente?.nombre) e(`Apellido ${a.nombre}: mención sin año o sin fuente`); else if (m.documento && !docs.has(m.documento)) e(`Apellido ${a.nombre}: documento «${m.documento}» no existe`);
}
// Novedades: de la más nueva a la más antigua, sin saltos, y una versión nueva en cada subida.
const N = D.novedades ?? [], VISTAS = ['arbol', 'mapa', 'archivo', 'apellidos', 'dudas'];
N.forEach((n, i) => {
  if (n.version !== N.length - i) e(`Novedades: la versión ${n.version} está fuera de orden`);
  if (!/^\d{4}-\d\d-\d\d$/.test(n.fecha) || (i && n.fecha > N[i - 1].fecha)) e(`Novedades ${n.version}: fecha no válida`);
  if (!n.titulo || !n.texto) e(`Novedades ${n.version}: falta el título o el texto`);
  for (const x of n.enlaces ?? []) if (!x.texto || !(P.has(x.persona) || docs.has(x.doc) || VISTAS.includes(x.vista))) e(`Novedades ${n.version}: enlace no válido «${x.texto}»`);
});
try {
  const raiz = new URL('..', import.meta.url), git = (...a) => execFileSync('git', a, { cwd: raiz, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });
  const cambios = git('diff', '--name-only', '@{u}', '--', 'datos', 'js', 'css', 'documentos'), publicadas = JSON.parse(git('show', '@{u}:datos/familia.json')).novedades?.length ?? 0;
  if (cambios && N.length <= publicadas) e(`Hay cambios sin contar: añade la versión ${publicadas + 1} al principio de «novedades»`);
} catch { /* sin git o sin rama publicada no se puede comparar */ }
// Versión de los archivos en index.html: cambia sola cuando cambia el código.
const js = fs.readdirSync(new URL('../js/', import.meta.url)).filter(f => f.endsWith('.js')).sort(), h = createHash('sha256');
for (const f of [...js.map(f => 'js/' + f), 'css/estilo.css']) h.update(fs.readFileSync(new URL('../' + f, import.meta.url)));
const v = h.digest('hex').slice(0, 8), indice = new URL('../index.html', import.meta.url), antes = fs.readFileSync(indice, 'utf8');
const ahora = antes.replace(/(css\/estilo\.css|js\/app\.js)\?v=\w+/g, `$1?v=${v}`)
  .replace(/(<script type="importmap">).*?(<\/script>)/, (_, a, b) => a + JSON.stringify({ imports: Object.fromEntries(js.map(f => [`./js/${f}`, `./js/${f}?v=${v}`])) }) + b);
if (ahora !== antes) { fs.writeFileSync(indice, ahora); console.log(`Versión ${v} escrita en index.html.`); }
if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
console.log(`Datos correctos: ${P.size} personas, ${docs.size} documentos.`);
