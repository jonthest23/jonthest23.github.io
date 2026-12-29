// Escena: al recorrer la linea, arriba se ve cada toma en grande, y el video se abre en ese segundo.
// Los tiempos salen del proyecto de DaVinci: segundo en que empieza cada una de las 22 tomas.
{ // entre llaves, para que sus nombres no choquen con los de la portada
  const TOMAS = [0, 7.76, 14.47, 20.65, 26.65, 29.78, 34.24, 40.96, 42.38, 46.92, 59.18, 67.44, 71.03, 76.2, 79.12, 83.21, 87.8, 91.26, 91.72, 92.72, 94.72, 96.43], LARGO = 106.19;
  const visor = document.querySelector('.visor'), linea = document.querySelector('.linea'), guia = linea.querySelector('input'), hora = visor.querySelector('time');
  visor.fijo = true; // la toma escogida se queda puesta aunque el mouse pase a otra pieza
  let toma = 0, tocado = 0;
  const va = s => {
    toma = TOMAS.filter(t => t <= s).length - 1;
    linea.querySelector('i').hidden = false; linea.style.setProperty('--x', s / LARGO * 100);
    pinta(visor, (toma + .5) / N); hora.textContent = reloj(s); visor.dataset.desde = Math.floor(s);
    guia.value = s; guia.setAttribute('aria-valuetext', `${reloj(s)}, ${toma + 1}/${TOMAS.length}`);
  };
  const apunta = e => { tocado = e.timeStamp; const r = linea.getBoundingClientRect(); va(Math.min(Math.max((e.clientX - r.left) / r.width, 0), .999) * LARGO); };
  linea.addEventListener('pointerdown', apunta);
  linea.addEventListener('pointermove', e => { if (!quieto.matches || e.buttons) apunta(e); }, { passive: true }); // con movimiento reducido, solo si la persona arrastra
  guia.addEventListener('input', e => { if (e.timeStamp - tocado > 500) va(+guia.value); }); // el del mouse y el dedo ya se conto, y con mas precision
  guia.addEventListener('keydown', e => { // las flechas pasan de toma en toma
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); va(TOMAS[Math.min(Math.max(toma + d, 0), TOMAS.length - 1)]);
  });
}
