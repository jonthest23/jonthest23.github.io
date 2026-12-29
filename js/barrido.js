// Barrido: el mouse, el dedo o las flechas corren las fronteras entre la maqueta, la imagen y el video de una misma toma.
const etapas = document.querySelector('.etapas'), barrido = etapas.querySelector('.barrido'), control = barrido.querySelector('input');
control.value = getComputedStyle(etapas).getPropertyValue('--x');
function corre(v) { control.value = v; etapas.style.setProperty('--x', v); }
control.addEventListener('input', () => corre(+control.value));
barrido.addEventListener('pointermove', e => {
  if (quieto.matches && !e.buttons) return; // con movimiento reducido, solo si la persona arrastra
  const r = barrido.getBoundingClientRect(); corre((Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * 134 - 17).toFixed(1)); // en los extremos queda una sola etapa
}, { passive: true });
