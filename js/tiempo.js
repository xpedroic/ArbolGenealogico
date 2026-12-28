// Vidas en paralelo sobre un eje de años, con un cursor que cuenta qué pasaba.
import { D, HOY, HISTORIA, esc, nombre, vida, rama, nace, muere, estadoEn, vivosEn, historiaEn, primerAnio } from './datos.js';

export function tiempo(caja, { ir }) {
  const ini = Math.floor((primerAnio - 5) / 10) * 10, pc = a => (a - ini) / (HOY - ini) * 100;
  const con = D.personas.filter(p => nace(p) || muere(p)).sort((a, b) => (nace(a) ?? muere(a) - 60) - (nace(b) ?? muere(b) - 60));
  const salto = HOY - ini > 300 ? 50 : 20, marcas = [];
  for (let a = Math.ceil(ini / salto) * salto; a < HOY - (HOY - ini) * .05; a += salto) marcas.push(a);
  caja.innerHTML = `<div class="tiempo">
    <div class="ahora"><h2 id="ta"></h2><p id="tt"></p></div>
    <div class="rejilla"><div class="eje">${marcas.map(a => `<span style="left:${pc(a)}%">${a}</span>`).join('')}</div>
    <div class="fondo">${HISTORIA.filter(h => h[0] > ini).map(h => `<i style="left:${pc(h[0])}%"></i>`).join('')}<b id="cursor"></b></div>
    <ol>${con.map(p => {
      const n = nace(p) ?? muere(p) - 60, m = muere(p) ?? (p.vivo ? HOY : Math.min(HOY, n + 80)), x = pc(n), w = pc(m) - x;
      return `<li><button class="${p.vivo || muere(p) ? '' : 'sinfin'} ${nace(p) ? '' : 'sinini'} ${x > (innerWidth < 800 ? 50 : 70) ? 'dcha' : ''}" data-p="${p.id}" style="left:${x}%;width:${w}%;--c:${rama(p.id)}" aria-label="${esc(`${nombre(p)}, ${vida(p)}`)}"><span>${esc(nombre(p))} <small>${esc(vida(p))}</small></span></button></li>`;
    }).join('')}</ol></div></div>`;
  const rej = caja.querySelector('.rejilla'), cur = caja.querySelector('#cursor'), ta = caja.querySelector('#ta'), tt = caja.querySelector('#tt');
  const mover = a => {
    a = Math.round(Math.max(ini, Math.min(HOY, a)));
    cur.style.left = pc(a) + '%'; ta.textContent = a;
    const v = vivosEn(a), h = historiaEn(a);
    const mayor = v.filter(nace).sort((x, y) => nace(x) - nace(y))[0];
    tt.textContent = [`${v.length} ${v.length === 1 ? 'persona viva' : 'personas vivas'}.`, mayor && !mayor.vivo && `${mayor.nombre} tiene ${a - nace(mayor)} años.`, h && `${h[0]}: ${h[1]}.`].filter(Boolean).join(' ');
    rej.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('apagado', estadoEn(D.personas.find(p => p.id === b.dataset.p), a) !== 'vive'));
  };
  rej.addEventListener('pointermove', e => { const r = rej.querySelector('.fondo').getBoundingClientRect(); mover(ini + (e.clientX - r.left) / r.width * (HOY - ini)); });
  rej.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) ir({ persona: b.dataset.p }); });
  mover(Math.round((ini + HOY) / 2));
}
