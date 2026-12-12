import { $, escapar, limpiar, leer, guardar } from './util.js';
import { t, localeIdioma } from './i18n.js';
import { estado, suscribir, crearResena } from './datos.js';
import { revelar } from './ui.js';

const estrella = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5L2.6 9.6l6.5-.9z"/></svg>';
const fila = (n) => '<span class="estrellas-vista" role="img" aria-label="' + escapar(t('n_estrellas', { n })) + '">' + [1, 2, 3, 4, 5].map((i) => '<span class="' + (i <= n ? 'on' : '') + '">' + estrella + '</span>').join('') + '</span>';

function pintar() {
  const r = estado.resenas, ul = $('#resenas-lista');
  if (!r.length) {
    ul.innerHTML = '<li class="carta__vacio">' + escapar(t('res_vacio')) + '</li>';
    $('#resenas-resumen').textContent = t('res_p');
  } else {
    const prom = r.reduce((s, x) => s + (Number(x.estrellas) || 0), 0) / r.length;
    $('#resenas-resumen').textContent = t('res_resumen', { p: prom.toLocaleString(localeIdioma(), { maximumFractionDigits: 1, minimumFractionDigits: 1 }), n: r.length });
    ul.innerHTML = r.map((x) => {
      const f = x.creada && x.creada.seconds ? new Date(x.creada.seconds * 1000).toLocaleDateString(localeIdioma(), { year: 'numeric', month: 'long' }) : '';
      return '<li class="resena revela">' + fila(Math.max(1, Math.min(5, Number(x.estrellas) || 0))) + '<p>' + escapar(x.comentario) + '</p><footer><strong>' + escapar(x.nombre) + '</strong>' + (f ? ' · ' + escapar(f) : '') + '</footer></li>';
    }).join('');
  }
  revelar(document);
}

function error(id, msg) {
  const e = $('#err-' + id), c = $('#' + id);
  if (msg) { e.textContent = msg; e.hidden = false; if (c) c.setAttribute('aria-invalid', 'true'); }
  else { e.hidden = true; if (c) c.removeAttribute('aria-invalid'); }
}

function pintarEstrellas() {
  const caja = $('#res-estrellas'), sel = (caja.querySelector('input:checked') || {}).value;
  caja.innerHTML = [5, 4, 3, 2, 1].map((i) => '<input type="radio" name="estrellas" id="est-' + i + '" value="' + i + '"' + (String(i) === sel ? ' checked' : '') + '><label for="est-' + i + '" title="' + escapar(t('n_estrellas', { n: i })) + '">' + estrella + '<span class="solo-lectores">' + escapar(t('n_estrellas', { n: i })) + '</span></label>').join('');
}

export function iniciarResenas() {
  pintarEstrellas();
  suscribir(pintar);
  document.addEventListener('idioma', () => { pintarEstrellas(); pintar(); });
  pintar();

  $('#form-resena').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = limpiar($('#res-nombre').value, 40), texto = limpiar($('#res-texto').value, 300);
    const n = Number((document.querySelector('input[name="estrellas"]:checked') || {}).value || 0);
    let primero = null;
    const fallo = (id, msg, foco) => { error(id, msg); if (msg && !primero) primero = $('#' + (foco || id)); };
    fallo('res-nombre', nombre.length < 2 ? t('e_nombre') : '');
    fallo('res-estrellas', !n ? t('e_estrellas') : '', 'est-1');
    fallo('res-texto', texto.length < 10 ? t('e_comentario') : '');
    if (primero) { primero.focus(); return; }
    if ($('#res-web').value) { $('#res-estado').textContent = t('res_ok'); return; }
    const ult = leer('pizzeria-resena', 0);
    if (Date.now() - ult < 60000) { $('#res-estado').textContent = t('res_espera'); return; }
    guardar('pizzeria-resena', Date.now());

    if (estado.firebase) {
      crearResena({ nombre, estrellas: n, comentario: texto })
        .then(() => { $('#form-resena').reset(); $('#res-estado').textContent = t('res_ok'); })
        .catch(() => { $('#res-estado').textContent = t('res_fallo'); });
    } else {
      const N = window.NEGOCIO;
      const msg = 'Hola, quiero dejar una reseña:\nNombre: ' + nombre + '\nCalificación: ' + n + ' de 5\nComentario: ' + texto;
      $('#res-estado').textContent = t('res_wa');
      window.open('https://wa.me/' + N.whatsapp + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    }
  });
}
