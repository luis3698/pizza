import { $, $$, escapar } from './util.js';
import { t } from './i18n.js';

let temporizador;
export function avisar(texto) {
  const el = $('#aviso');
  el.textContent = texto;
  el.classList.add('aviso--ver');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => el.classList.remove('aviso--ver'), 2600);
}

export function abrirDialogo(dlg) {
  if (!dlg.open) dlg.showModal();
  document.documentElement.classList.add('bloqueado');
}

export function iniciarDialogos() {
  $$('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => {
      if (!$$('dialog[open]').length) document.documentElement.classList.remove('bloqueado');
      if (dlg.dataset.ir) { const d = dlg.dataset.ir; delete dlg.dataset.ir; location.hash = d; }
    });
    $$('[data-cerrar]', dlg).forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.ir) dlg.dataset.ir = b.dataset.ir;
      dlg.close();
    }));
  });
}

/* Aparición suave al hacer scroll. Sin JavaScript o con "reducir movimiento" todo se ve de entrada. */
let observador;
export function revelar(raiz) {
  const elementos = $$('.revela:not(.visto)', raiz);
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elementos.forEach((e) => e.classList.add('visto'));
    return;
  }
  if (!observador) {
    observador = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visto'); observador.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  elementos.forEach((e, i) => {
    e.style.setProperty('--retardo', Math.min(i % 6, 5) * 70 + 'ms');
    observador.observe(e);
  });
}

export function iniciarUI() {
  /* Tema */
  $('#tema').addEventListener('click', () => {
    const raiz = document.documentElement;
    const nuevo = raiz.getAttribute('data-theme') === 'horno' ? 'harina' : 'horno';
    raiz.setAttribute('data-theme', nuevo);
    try { localStorage.setItem('pizzeria-tema', nuevo); } catch (e) {}
    const m = $('meta[name="theme-color"]'); if (m) m.content = nuevo === 'horno' ? '#17120f' : '#f7f2e9';
  });

  /* Cabecera que se encoge */
  const barra = $('#barra');
  const alScroll = () => barra.classList.toggle('barra--scroll', scrollY > 24);
  addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  /* Menú móvil */
  const btn = $('#menu-btn'), nav = $('#nav');
  const cerrarMenu = () => { nav.classList.remove('navegacion--abierta'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const abierto = nav.classList.toggle('navegacion--abierta');
    btn.setAttribute('aria-expanded', String(abierto));
    if (abierto) $('a', nav).focus();
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('navegacion--abierta')) { cerrarMenu(); btn.focus(); }
  });

  /* Datos del negocio en la página */
  const N = window.NEGOCIO;
  const wa = 'https://wa.me/' + N.whatsapp + '?text=' + encodeURIComponent('Hola, tengo una pregunta. ');
  $$('[data-whatsapp]').forEach((a) => { a.href = wa; a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  const dir = $('#direccion');
  dir.innerHTML = N.direccion.map(escapar).join('<br>') + '<br><a href="tel:+' + escapar(N.whatsapp) + '">' + escapar(N.telefono) + '</a><br><a href="mailto:' + escapar(N.correo) + '">' + escapar(N.correo) + '</a>';

  const redes = $('#pie-redes'), nombres = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', x: 'X' };
  Object.keys(nombres).forEach((k) => {
    const url = N.redes && N.redes[k];
    if (url && /^https:\/\//i.test(url)) {
      const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = nombres[k];
      redes.appendChild(a); redes.hidden = false;
    }
  });

  /* Mapa: solo si hay dirección real; se carga al pedirlo para no conectar con Google sin necesidad. */
  if (N.mapa) {
    const q = encodeURIComponent(N.mapa);
    const llegar = $('#como-llegar'); llegar.href = 'https://www.google.com/maps/search/?api=1&query=' + q; llegar.hidden = false;
    const caja = $('#visita-mapa'); caja.hidden = false;
    $('#cargar-mapa').addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.title = t('mapa_titulo'); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://www.google.com/maps?q=' + q + '&output=embed';
      caja.innerHTML = ''; caja.appendChild(f); caja.classList.add('visita__mapa--activo');
      $('#visita-foto').hidden = true;
    });
  }

  $('#anio').textContent = new Date().getFullYear();

  /* La pizza se inclina un poco hacia el puntero */
  const vitrina = $('#vitrina');
  if (vitrina && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const giro = $('.horno-vitrina__giro', vitrina);
    addEventListener('pointermove', (e) => {
      const r = vitrina.getBoundingClientRect();
      giro.style.setProperty('--inc-y', (((e.clientX - (r.left + r.width / 2)) / innerWidth) * 14).toFixed(2) + 'deg');
      giro.style.setProperty('--inc-x', ((-(e.clientY - (r.top + r.height / 2)) / innerHeight) * 14).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* Instalable y con respaldo sin conexión */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }

  /* Textos que el administrador puede cambiar desde la base de datos */
  document.addEventListener('textos', (e) => {
    const x = e.detail || {};
    [['mision', 'mision-texto'], ['vision', 'vision-texto'], ['valores', 'valores-texto']].forEach((p) => {
      if (x[p[0]]) { const el = document.getElementById(p[1]); el.textContent = x[p[0]]; el.removeAttribute('data-i18n'); }
    });
  });
}
