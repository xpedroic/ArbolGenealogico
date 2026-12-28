// Arrastrar, rueda y pellizco sobre un elemento. Llama a pintar(x, y, escala).
export function lienzo(el, pintar, { min = .3, max = 6 } = {}) {
  let x = 0, y = 0, k = 1, movido = 0;
  const dedos = new Map();
  const ver = () => pintar(x, y, k);
  const zoom = (f, cx, cy) => { const n = Math.min(max, Math.max(min, k * f)); x = cx - (cx - x) * n / k; y = cy - (cy - y) * n / k; k = n; ver(); };
  const pos = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...pos(e)); }, { passive: false });
  el.addEventListener('pointerdown', e => { if (e.target.closest('.controles,.modos')) return; if (!dedos.size) movido = 0; dedos.set(e.pointerId, pos(e)); });
  el.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) return;
    const b = pos(e);
    if (dedos.size === 1) { x += b[0] - a[0]; y += b[1] - a[1]; movido += Math.hypot(b[0] - a[0], b[1] - a[1]); ver(); }
    else {
      const o = [...dedos].find(([id]) => id !== e.pointerId)[1];
      movido += 10;
      zoom(Math.hypot(b[0] - o[0], b[1] - o[1]) / (Math.hypot(a[0] - o[0], a[1] - o[1]) || 1), (b[0] + o[0]) / 2, (b[1] + o[1]) / 2);
    }
    if (movido > 5 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, b);
  });
  const soltar = e => dedos.delete(e.pointerId);
  el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar);
  // Tras arrastrar, el clic no debe abrir nada.
  el.addEventListener('click', e => { if (movido > 5) { e.stopPropagation(); e.preventDefault(); movido = 0; } }, true);
  return { poner(a, b, c) { x = a; y = b; k = c; ver(); }, acercar(f) { zoom(f, el.clientWidth / 2, el.clientHeight / 2); } };
}
