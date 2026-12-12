import { $, escapar, limpiar, ahoraNegocio, sumarDias, diaDeSemana } from './util.js';
import { t, localeIdioma } from './i18n.js';
import { formatoHora } from './horario.js';

function error(id, msg) {
  const e = $('#err-' + id), c = $('#' + id);
  if (msg) { e.textContent = msg; e.hidden = false; c.setAttribute('aria-invalid', 'true'); }
  else { e.hidden = true; c.removeAttribute('aria-invalid'); }
}

function horas(iso) {
  const N = window.NEGOCIO, tr = N.horario[diaDeSemana(iso)], ahora = ahoraNegocio();
  if (!tr) return [];
  const lista = [];
  for (let h = tr[0]; h <= tr[1] - 1; h += 0.5) {
    if (iso === ahora.iso && h < ahora.hora + N.reservas.anticipacionMinutos / 60) continue;
    lista.push(h);
  }
  return lista;
}

function llenarHoras() {
  const sel = $('#rsv-hora'), iso = $('#rsv-fecha').value, previo = sel.value;
  const lista = iso ? horas(iso) : [];
  sel.innerHTML = '<option value="">' + escapar(iso ? (lista.length ? t('elige_hora') : t('sin_horas')) : t('elige_fecha_antes')) + '</option>' + lista.map((h) => '<option value="' + h + '">' + escapar(formatoHora(h)) + '</option>').join('');
  if (previo && lista.indexOf(Number(previo)) !== -1) sel.value = previo;
}

export function iniciarReservas() {
  const N = window.NEGOCIO, fecha = $('#rsv-fecha'), a = ahoraNegocio();
  fecha.min = a.iso; fecha.max = sumarDias(a.iso, N.reservas.diasMaximo);
  $('#rsv-personas').max = N.reservas.maxPersonas;
  fecha.addEventListener('change', llenarHoras);
  document.addEventListener('idioma', llenarHoras);
  llenarHoras();

  $('#form-reserva').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = limpiar($('#rsv-nombre').value, 60), personas = Number($('#rsv-personas').value), iso = fecha.value, hora = $('#rsv-hora').value, notas = limpiar($('#rsv-notas').value, 200);
    let primero = null;
    const fallo = (id, msg) => { error(id, msg); if (msg && !primero) primero = $('#' + id); };
    fallo('rsv-nombre', nombre.length < 2 ? t('e_nombre') : '');
    fallo('rsv-personas', !(personas >= 1 && personas <= N.reservas.maxPersonas && Math.floor(personas) === personas) ? t('e_personas', { max: N.reservas.maxPersonas }) : '');
    fallo('rsv-fecha', !iso ? t('e_fecha') : (iso < a.iso || iso > fecha.max) ? t('e_fecha_rango') : '');
    fallo('rsv-hora', iso && !hora ? t('e_hora') : '');
    if (primero) { primero.focus(); return; }
    if (horas(iso).indexOf(Number(hora)) === -1) { fallo('rsv-hora', t('e_hora')); $('#rsv-hora').focus(); return; }

    const dia = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
    const texto = ['Hola, quiero reservar una mesa:', '', 'Nombre: ' + nombre, 'Personas: ' + personas, 'Fecha: ' + dia, 'Hora: ' + formatoHora(Number(hora))].concat(notas ? ['Notas: ' + notas] : []).join('\n');
    const url = 'https://wa.me/' + N.whatsapp + '?text=' + encodeURIComponent(texto);
    $('#rsv-estado').textContent = t('rsv_ok');
    window.open(url, '_blank', 'noopener');
  });
}
