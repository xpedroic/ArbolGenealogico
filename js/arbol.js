// Árbol clásico: ascendientes arriba, hermanos a los lados, parejas y descendientes debajo.
import { P, esc, nombre, vida, rama, hijos, hermanos, parejas } from './datos.js';
import { lienzo } from './lienzo.js';

// «directa»: cinco generaciones de antepasados, hermanos y tíos. «toda»: además, los hermanos de cada antepasado, con sus parejas y descendientes. «atras»: todos los antepasados.
let modo = 'directa';
const W = 172, H = 74, SX = 22, SY = 66;

/** Toda la familia: cada antepasado con sus hermanos al lado y las familias de estos debajo, sin que nada se pise. */
function todaLaFamilia(c, tope) {
  const paso = W + SX, alto = H + SY;
  const mover = (b, dx) => { b.n.forEach(n => n.x += dx); b.l.forEach(l => { for (let i = 0; i < l.p.length; i += 2) l.p[i] += dx; }); return b; };
  // Lo que ocupa un bloque en cada fila: [izquierda, derecha].
  const filas = b => { const f = new Map(); for (const { x, y } of b.n) { const v = f.get(y); f.set(y, v ? [Math.min(v[0], x), Math.max(v[1], x)] : [x, x]); } return f; };
  // Lleva el bloque b al lado de a (dir -1, izquierda; 1, derecha) hasta que no se toquen en ninguna fila.
  const arrimar = (a, b, dir, aire = paso) => {
    const A = filas(a), B = filas(b); let dx = 0;
    for (const [y, [i, d]] of B) if (A.has(y)) dx = dir > 0 ? Math.max(dx, A.get(y)[1] + aire - i) : Math.min(dx, A.get(y)[0] - aire - d);
    return mover(b, dx);
  };
  const unir = (a, b) => { a.n.push(...b.n); a.l.push(...b.l); return a; };
  const baja = (p, y, cl, dir = 1) => {
    const b = { n: [{ p, x: 0, y, cl }], l: [] }, pj = parejas(p.id);
    pj.forEach((q, i) => { const x = dir * (i + 1) * paso; b.n.push({ p: q, x, y, cl: 'pareja' }); b.l.push({ p: [x - dir * (W / 2 + SX), y, x - dir * W / 2, y] }); });
    const hs = hijos(p.id); if (!hs.length) return b;
    const f = { n: [], l: [] }; for (const h of hs) unir(f, arrimar(f, baja(h, y + alto, ''), 1));
    const xs = hs.map(h => f.n.find(n => n.p === h).x), medio = dir * pj.length * paso / 2;
    mover(f, medio - (Math.min(...xs) + Math.max(...xs)) / 2);
    for (const h of hs) {
      const x = f.n.find(n => n.p === h).x, k = pj.findIndex(q => q.id === (h.padre === p.id ? h.madre : h.padre));
      b.l.push({ c: 1, p: [k < 0 ? 0 : dir * (k + .5) * paso, k < 0 ? y + H / 2 : y, x, y + alto - H / 2] });
    }
    return unir(b, f);
  };
  const sube = (p, g, dir) => {
    const y = -g * alto, b = g ? { n: [{ p, x: 0, y, cl: '' }], l: [] } : baja(p, 0, 'foco');
    for (const h of hermanos(p)) {
      unir(b, arrimar(b, baja(h, y, 'hermano', dir), dir));
      const x = b.n.find(n => n.p === h).x, a = y - H / 2; b.l.push({ p: [0, a, 0, a - 16, x, a - 16, x, a] });
    }
    if (g >= tope) return b;
    const lados = [[p.padre, -1], [p.madre, 1]].filter(([i]) => i), ocupado = { n: [...b.n], l: [] };
    const padres = lados.map(([i, d]) => {
      const s = sube(P.get(i), g + 1, d); mover(s, (lados.length > 1 ? d * paso / 2 : 0) - s.n[0].x);
      unir(ocupado, { n: arrimar(ocupado, s, d).n, l: [] }); return s;
    });
    // La persona y sus hermanos se deslizan hacia el centro de sus padres, hasta donde quepan.
    const suyas = filas(b); let min = -Infinity, max = Infinity;
    padres.forEach((s, k) => { for (const [y, [i, d]] of filas(s)) if (suyas.has(y)) lados[k][1] < 0 ? min = Math.max(min, d + paso - suyas.get(y)[0]) : max = Math.min(max, i - paso - suyas.get(y)[1]); });
    if (padres.length) mover(b, Math.max(min, Math.min(max, padres.reduce((a, s) => a + s.n[0].x, 0) / padres.length)));
    const x = b.n[0].x;
    for (const s of padres) { b.l.push({ c: 1, p: [s.n[0].x, y - alto + H / 2, x, y - H / 2] }); unir(b, s); }
    return b;
  };
  const b = sube(c, 0, -1); return mover(b, -b.n[0].x);
}
export function arbol(caja, { centro, ir }) {
  const nodos = [], lineas = [], c = P.get(centro);
  const poner = (p, x, y, cl = '') => nodos.push({ p, x, y, cl });
  const codo = (x1, y1, x2, y2) => { const m = (y1 + y2) / 2; lineas.push(`M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`); };

  const tope = modo === 'atras' ? 99 : 5;
  if (modo === 'toda') {
    const b = todaLaFamilia(c, tope); nodos.push(...b.n);
    for (const { c, p } of b.l) if (c) codo(...p); else lineas.push('M' + p.reduce((s, v, i) => s + (i && i % 2 === 0 ? 'L' : i ? ' ' : '') + v, ''));
  } else {
  const anchoA = (p, g = 0) => { const q = g >= tope ? [] : [p.padre, p.madre].filter(Boolean).map(i => anchoA(P.get(i), g + 1)); return Math.max(W + SX, q.reduce((a, b) => a + b, 0)); };
  (function sube(p, x, y, g) {
    const q = g >= tope ? [] : [p.padre, p.madre].filter(Boolean).map(i => P.get(i)), an = q.map(r => anchoA(r, g + 1));
    let izq = x - an.reduce((a, b) => a + b, 0) / 2;
    q.forEach((r, i) => { const px = izq + an[i] / 2, py = y - H - SY; izq += an[i]; poner(r, px, py); codo(px, py + H / 2, x, y - H / 2); sube(r, px, py, g + 1); });
  })(c, 0, 0, 0);

  const fila = p => 1 + parejas(p.id).length;
  const anchoD = p => Math.max(fila(p) * (W + SX), hijos(p.id).reduce((a, h) => a + anchoD(h), 0));
  (function baja(p, x, y, foco) {
    const pj = parejas(p.id), x0 = foco ? x : x - pj.length * (W + SX) / 2;
    poner(p, x0, y, foco ? 'foco' : '');
    pj.forEach((q, i) => { const qx = x0 + (i + 1) * (W + SX); poner(q, qx, y, 'pareja'); lineas.push(`M${qx - W / 2 - SX} ${y}H${qx - W / 2}`); });
    const hs = hijos(p.id), total = hs.reduce((a, h) => a + anchoD(h), 0);
    let izq = x0 + pj.length * (W + SX) / 2 - total / 2;
    for (const h of hs) {
      const w = anchoD(h), hx = izq + w / 2, hy = y + H + SY; izq += w;
      const o = h.padre === p.id ? h.madre : h.padre, k = pj.findIndex(q => q.id === o);
      codo(k < 0 ? x0 : x0 + (k + .5) * (W + SX), k < 0 ? y + H / 2 : y, hx - parejas(h.id).length * (W + SX) / 2, hy - H / 2);
      baja(h, hx, hy);
    }
  })(c, 0, 0, true);
  // Hermanos: los de la persona central y los del padre hacia la izquierda, los de la madre hacia la derecha.
  const lado = (p, x, y, dir) => {
    let k = 0;
    for (const h of hermanos(p)) {
      const hx = x + dir * ++k * (W + SX);
      poner(h, hx, y, 'hermano'); lineas.push(`M${x} ${y - H / 2}V${y - H / 2 - 16}H${hx}V${y - H / 2}`);
    }
  };
  lado(c, 0, 0, -1);
  for (const [id, dir] of [[c.padre, -1], [c.madre, 1]]) { const n = nodos.find(n => n.p.id === id); if (n) lado(n.p, n.x, n.y, dir); }
  }

  const xs = nodos.map(n => n.x), ys = nodos.map(n => n.y);
  const x0 = Math.min(...xs) - W, x1 = Math.max(...xs) + W, y0 = Math.min(...ys) - H, y1 = Math.max(...ys) + H;
  caja.innerHTML = `<div class="arbol"><svg width="100%" height="100%" aria-label="Árbol de ${esc(nombre(c))}"><g>
    <g class="ramas">${lineas.map(d => `<path d="${d}"/>`).join('')}</g>
    ${nodos.map(({ p, x, y, cl }) => `<g class="nodo ${cl} ${p.certeza}" data-p="${p.id}" tabindex="0" role="button" aria-label="${esc(`${nombre(p)}, ${vida(p)}`)}" transform="translate(${x - W / 2} ${y - H / 2})" style="--c:${rama(p.id)}">
      <rect width="${W}" height="${H}" rx="5"/><text class="l0" x="12" y="27"${p.nombre.length > 17 ? ` textLength="${W - 24}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(p.nombre)}</text><text class="l1" x="12" y="45">${esc(p.apellidos)}</text><text class="l2" x="12" y="62">${esc(vida(p))}${p.certeza === 'confirmado' ? '' : p.certeza === 'probable' ? ' · probable' : ' · hipótesis'}</text></g>`).join('')}
  </g></svg>
  <div class="modos" role="group" aria-label="Quién se muestra"><button data-m="directa" aria-pressed="${modo === 'directa'}">Familia directa</button><button data-m="toda" aria-pressed="${modo === 'toda'}">Toda la familia</button><button data-m="atras" aria-pressed="${modo === 'atras'}">Más atrás</button></div>
  <div class="controles"><button data-z="1.3" aria-label="Acercar">+</button><button data-z="0.77" aria-label="Alejar">−</button><button data-z="0">Ver todo</button></div>
  <p class="pista">Arrastra para moverte. Pulsa una tarjeta para abrir su ficha.</p></div>`;
  const el = caja.firstElementChild, g = el.querySelector('svg > g');
  const l = lienzo(el, (x, y, k) => g.setAttribute('transform', `translate(${x} ${y}) scale(${k})`), { min: .05, max: 3 });
  const encajar = () => { const k = Math.min(1.15, el.clientWidth / (x1 - x0), el.clientHeight / (y1 - y0)); l.poner(el.clientWidth / 2 - (x0 + x1) / 2 * k, el.clientHeight / 2 - (y0 + y1) / 2 * k, k); };
  const alto = nodos.reduce((a, b) => b.y < a.y ? b : a);
  if (modo === 'atras') l.poner(el.clientWidth / 2 - alto.x * .8, el.clientHeight * .3 - alto.y * .8, .8); else
  // En pantallas estrechas el árbol entero sería ilegible: se empieza por la persona central.
  if (el.clientWidth / (x1 - x0) < .5) l.poner(el.clientWidth / 2, el.clientHeight * (innerWidth < 800 ? .7 : .84), innerWidth < 800 ? .8 : .72); else encajar();
  el.addEventListener('click', e => {
    const o = e.target.closest('[data-m]'); if (o) { modo = o.dataset.m; arbol(caja, { centro, ir }); caja.querySelector(`[data-m=${modo}]`).focus(); return; }
    const b = e.target.closest('[data-z]'); if (b) return +b.dataset.z ? l.acercar(+b.dataset.z) : encajar();
    const n = e.target.closest('[data-p]'); if (n) ir({ persona: n.dataset.p });
  });
  el.addEventListener('keydown', e => { const n = e.target.closest('[data-p]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ir({ persona: n.dataset.p }); } });
}
