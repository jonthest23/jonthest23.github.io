// Apertura: el personaje es el cabezal de la tira, como en un programa de edicion.
// Con mouse acompana al cursor. En el celular se queda quieto y la tira pasa por debajo.
// Con "reducir movimiento" activado no se mueve nada.
const mesa = document.querySelector('.mesa'), tira = mesa.querySelector('.tira'), personaje = mesa.querySelector('.personaje');
const marcos = [...tira.querySelectorAll('[data-tira]')];

/* El personaje */
let x = 0, meta = 0, antes = 0, marcha = 0, abajo = 0, parpado = 0;
function parpadea() {
  personaje.style.setProperty('--abre', .06); clearTimeout(parpado);
  parpado = setTimeout(() => personaje.style.removeProperty('--abre'), 95);
}
alCortar = parpadea; // un parpadeo por cada corte de una pieza a otra
function pon(v) { x = v; personaje.style.transform = `translate3d(${v.toFixed(1)}px,0,0)`; }
function anda(t) {
  const falta = meta - x; pon(Math.abs(falta) < .5 ? meta : x + falta * (1 - Math.exp(-Math.min(t - antes, 50) / 40))); antes = t;
  marcha = x === meta ? 0 : requestAnimationFrame(anda);
}
function va(clientX) { // cerca, camina; lejos, se agacha y sale donde esta el cursor
  const r = mesa.getBoundingClientRect(), a = personaje.firstElementChild.offsetWidth;
  meta = Math.min(Math.max(clientX - r.left, a * .92), r.width - a * .92) - personaje.offsetLeft;
  if (abajo) return;
  if (Math.abs(meta - x) > a * 2) {
    personaje.classList.add('agachado');
    abajo = setTimeout(() => { abajo = 0; pon(meta); personaje.classList.remove('agachado'); }, 100);
  } else if (!marcha) { antes = performance.now(); marcha = requestAnimationFrame(anda); }
}
let puntero = null, mirando = 0; const personajes = document.querySelectorAll('.personaje'); // el de la portada y el del contacto
function mira() {
  mirando = 0;
  for (const p of personajes) {
    const r = p.getBoundingClientRect(), a = p.firstElementChild.offsetWidth, dx = puntero.clientX - r.left, dy = puntero.clientY - (r.top - a * .2), d = Math.hypot(dx, dy) || 1, f = Math.min(d / a, 1);
    p.style.setProperty('--mira-x', (dx / d * f).toFixed(2)); p.style.setProperty('--mira-y', (dy / d * f * .9).toFixed(2));
  }
}

/* Mouse, o dedo en pantallas donde la tira cabe completa */
const seDesliza = () => tira.scrollWidth > tira.clientWidth + 1;
tira.addEventListener('pointermove', e => {
  const dedo = e.pointerType === 'touch'; if (quieto.matches || (dedo && seDesliza())) return;
  const m = (dedo ? document.elementFromPoint(e.clientX, e.clientY) : e.target)?.closest?.('[data-tira]'); if (!m) return;
  const r = m.getBoundingClientRect(); recorre(m, (e.clientX - r.left) / r.width); va(e.clientX);
}, { passive: true });
tira.addEventListener('pointerleave', () => { if (!vivo) recorre(null); });
for (const t of ['pointermove', 'pointerdown']) addEventListener(t, e => {
  if (quieto.matches) return; puntero = e; if (!mirando) mirando = requestAnimationFrame(mira);
}, { passive: true });

/* Al senalar una palabra de la frase, sale en el grupo de piezas que la prueba */
for (const a of document.querySelectorAll('.caja')) for (const t of ['pointerenter', 'focus']) a.addEventListener(t, e => {
  if (quieto.matches || e.pointerType === 'touch' || seDesliza()) return;
  const r = tira.querySelector(`[data-grupo="${a.dataset.grupo}"]`).getBoundingClientRect(); va(r.left + r.width / 2);
});

/* Teclado: la pieza enfocada muestra la mitad del video */
tira.addEventListener('focusin', e => {
  const m = e.target.closest('[data-tira]'); if (quieto.matches || !m?.matches(':focus-visible')) return;
  if (seDesliza()) return arranca(); const r = m.getBoundingClientRect(); recorre(m, .5); va(r.left + r.width / 2);
});
tira.addEventListener('focusout', () => { if (!vivo) recorre(null); });

/* Celular: mientras la tira se desliza, se recorre la pieza que pasa bajo el personaje.
   Se lee la posicion solo durante el gesto y su inercia, sin escuchar cada evento de scroll. */
let vivo = 0, dedo = false, quietos = 0, ultimo = -1;
function sigue() {
  if (tira.scrollLeft !== ultimo) {
    ultimo = tira.scrollLeft; quietos = 0; const c = personaje.getBoundingClientRect().left;
    for (const m of marcos) { const r = m.getBoundingClientRect(); if (c >= r.left && c < r.right) { recorre(m, (c - r.left) / r.width); break; } }
  } else quietos++;
  vivo = dedo || quietos < 20 ? requestAnimationFrame(sigue) : 0;
}
function arranca() { if (quieto.matches || !seDesliza()) return; quietos = 0; if (!vivo) vivo = requestAnimationFrame(sigue); }
tira.addEventListener('touchstart', () => { dedo = true; arranca(); }, { passive: true });
for (const t of ['touchend', 'touchcancel']) tira.addEventListener(t, () => { dedo = false; }, { passive: true });
tira.addEventListener('wheel', arranca, { passive: true });

/* Ventana angosta con mouse: la tira se arrastra, como una linea de tiempo */
let agarre = null, arrastro = false;
tira.addEventListener('pointerdown', e => { arrastro = false; if (e.pointerType === 'mouse' && e.button === 0 && seDesliza()) agarre = { x: e.clientX, desde: tira.scrollLeft }; });
addEventListener('pointermove', e => {
  if (!agarre) return; const d = agarre.x - e.clientX; if (Math.abs(d) > 4) arrastro = true;
  if (arrastro) tira.scrollTo({ left: agarre.desde + d, behavior: 'instant' });
}, { passive: true });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { agarre = null; });
tira.addEventListener('dragstart', e => e.preventDefault());
tira.addEventListener('click', e => { if (arrastro) { e.preventDefault(); e.stopPropagation(); arrastro = false; } }, true);

/* Si cambia el tamano de la ventana, vuelve a su sitio */
new ResizeObserver(() => { cancelAnimationFrame(marcha); marcha = 0; meta = 0; pon(0); }).observe(mesa);

/* Las hojas se piden de a una, cuando la pagina ya cargo y no hay nada mas que hacer.
   Con ahorro de datos o red muy lenta, solo al tocar cada pieza */
const luego = window.requestIdleCallback || (f => setTimeout(f, 300));
function pide(k = 0) { if (k < marcos.length) hoja(marcos[k]).then(() => luego(() => pide(k + 1))); }
const red = navigator.connection;
if (!quieto.matches && !red?.saveData && !/[23]g/.test(red?.effectiveType || '')) addEventListener('load', () => luego(() => pide()));
