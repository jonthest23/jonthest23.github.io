// Videos: se abren en grande al hacer clic en una pieza, desde la portada o desde su seccion.
// YouTube e Instagram no cargan nada hasta ese momento. "youtube" es el codigo que va al final del enlace: youtu.be/CODIGO
// "instagram" es el codigo de una publicacion: instagram.com/reel/CODIGO
const VIDEOS = {
  limo: { titulo: 'LIMÓ', forma: 16 / 9, youtube: 'mp8khvpbNlg' },
  rodi: { titulo: 'Rodi', forma: 9 / 16, youtube: '4Kfal9i6Hmo' },
  samuel: { titulo: 'Samuel', instagram: 'DUrCn3TjZJc' },
  votar: { titulo: document.documentElement.lang === 'es' ? 'Antes de votar' : 'Before you vote', instagram: 'DVZpuSyiuMS' },
  democracia: { titulo: document.documentElement.lang === 'es' ? 'Democracia sin enredos' : 'Democracy made simple', instagram: 'DVBjSJEj62-' },
  nfcore: { titulo: 'NF Core', forma: 9 / 16, youtube: 'e8zXHr4cYgs' },
  moneyguy2: { titulo: 'Money_Guy7', forma: 9 / 16, youtube: 'TU-V4oRTojQ' },
  mistake: { titulo: 'Mistake', forma: 9 / 16, youtube: 'YFikxjBo1Sk' },
  accidental: { titulo: 'Accidental Art', forma: 16 / 9, youtube: 'ZvEsjWOAXRo' },
  presentacion: { titulo: document.documentElement.lang === 'es' ? 'La presentación de mi canal' : 'My channel intro', forma: 9 / 16, youtube: 'siz1yHNoN-8', subtitulos: true },
  biomas: { titulo: 'Echo of the Biomes', forma: 16 / 9, youtube: 'TCoTRdZc0lU', subtitulos: true },
  tela: { titulo: document.documentElement.lang === 'es' ? 'Un experimento con tela' : 'A cloth experiment', forma: 9 / 16, youtube: 'BHqlSfCpQCU', bucle: true }, // dura 8 s: vuelve a empezar solo
};
const cine = document.querySelector('.cine'), pantalla = cine.querySelector('.pantalla');
for (const a of document.querySelectorAll('[data-video]')) { const { youtube, instagram } = VIDEOS[a.dataset.video]; if (instagram) a.href = `https://www.instagram.com/reel/${instagram}/`; else if (youtube) a.href = 'https://youtu.be/' + youtube + (+a.dataset.desde ? '?t=' + a.dataset.desde : ''); } // para abrirlo en otra pestana o copiar el enlace

function reproductor(id, v, desde) {
  const f = document.createElement('iframe');
  f.src = v.instagram ? `https://www.instagram.com/reel/${v.instagram}/embed/` : `https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0&playsinline=1${v.subtitulos ? '&cc_load_policy=1&cc_lang_pref=en' : ''}${v.bucle ? '&loop=1&playlist=' + v.youtube : ''}${desde ? '&start=' + desde : ''}`;
  f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  return f;
}

document.addEventListener('click', e => {
  const enlace = e.target.closest('[data-video]'), v = enlace && VIDEOS[enlace.dataset.video];
  if (!(v?.youtube || v?.instagram) || e.ctrlKey || e.metaKey || e.shiftKey) return; // sin codigo todavia, el enlace lleva a la pieza
  e.preventDefault();
  const r = reproductor(enlace.dataset.video, v, +enlace.dataset.desde || 0); r.title = v.titulo;
  cine.querySelector('.nombre').textContent = v.titulo; pantalla.style.setProperty('--forma', v.forma || 9 / 16); pantalla.classList.toggle('post', !!v.instagram);
  pantalla.replaceChildren(r); cine.showModal();
});
cine.addEventListener('click', e => { if (!e.target.closest('.pantalla') && !e.target.closest('.nombre')) cine.close(); });
cine.addEventListener('close', () => { if (!cine.open) pantalla.replaceChildren(); }); // al cerrar se detiene el video
