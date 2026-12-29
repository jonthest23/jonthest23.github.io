// Tiras: cada video tiene una hoja con 24 cuadros, de principio a fin. Al pasar el mouse se recorre,
// como en el panel de medios de un programa de edicion. Las usan la portada y los cortos.
const quieto = matchMedia('(prefers-reduced-motion: reduce)'), N = 24;
const base = (document.currentScript.src || '').replace(/js\/[^/]*$/, ''); // la version en espanol vive en es/ y usa las mismas imagenes
const saludo = document.querySelector('[data-tira="saludo"] img');
const tipo = () => /^data:image\/avif|\.avif$/.test(saludo.currentSrc) ? 'avif' : 'webp'; // el que el navegador ya eligio para el saludo
async function abre(m) { // se abre aparte para que la pagina no se trabe; desde un archivo local, como imagen normal
  const url = `${base}img/${m.dataset.tira}_tira.${tipo()}`;
  try { if (location.protocol === 'file:') throw 0; m.hoja = await createImageBitmap(await (await fetch(url)).blob()); }
  catch { try { const i = new Image(); i.src = url; await i.decode(); m.hoja = i; } catch { m.pedida = null; } }
}
const hoja = m => m.pedida ??= abre(m);
function pinta(m, p) {
  const i = m.hoja; m.p = p;
  if (!i) { hoja(m).then(() => { if ((m === actual || m.fijo) && m.hoja) pinta(m, m.p); }); return; }
  if (!m.lienzo) { m.lienzo = document.createElement('canvas'); m.lienzo.setAttribute('aria-hidden', 'true'); m.firstElementChild.after(m.lienzo); }
  const c = m.lienzo, n = Math.floor(Math.min(Math.max(p, 0), .9999) * N), d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(m.clientWidth * d), h = Math.round(m.clientHeight * d);
  if (c.n === n && c.width === w && !c.hidden) return;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const cols = +m.dataset.cols || 8, filas = +m.dataset.filas || 3, an = i.width / cols, al = i.height / filas, x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(i, (n % cols) * an, Math.floor(n / cols) * al, an, al, 0, 0, w, h);
  c.n = n; c.hidden = false;
}

let actual = null, alCortar = () => {};
function recorre(m, p) {
  if (m !== actual) {
    if (actual?.lienzo) actual.lienzo.hidden = true;
    actual = m; if (m) alCortar();
  }
  if (m) pinta(m, p);
}

/* Cortos en grande: mientras se recorre, la caja azul muestra el segundo que se esta viendo */
const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const grandes = [...document.querySelectorAll('.ver[data-tira]:not(.visor)')]; // la escena se recorre desde su linea, en escena.js
for (const m of grandes) {
  const hora = m.querySelector('time'), total = hora.textContent, [min, seg] = total.split(':').map(Number), largo = min * 60 + seg;
  m.addEventListener('pointermove', e => {
    if (quieto.matches || e.pointerType === 'touch') return;
    const r = m.getBoundingClientRect(), p = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1); recorre(m, p); hora.textContent = reloj(p * largo);
  }, { passive: true });
  m.addEventListener('pointerleave', () => { if (actual === m) recorre(null); hora.textContent = total; });
}
if (matchMedia('(hover: hover)').matches && !quieto.matches) { // la hoja se pide cuando el corto ya se ve, no antes
  const ve = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { hoja(e.target); ve.unobserve(e.target); } });
  document.querySelectorAll('.ver[data-tira]').forEach(m => ve.observe(m));
}
