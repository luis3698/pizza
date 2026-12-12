import { ahoraNegocio, $, $$ } from './util.js';
import { t, idioma, localeIdioma } from './i18n.js';

const cfg = () => window.NEGOCIO.horario;

export function formatoHora(h) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60), m = mm ? ':' + String(mm).padStart(2, '0') : ':00';
  if (idioma() === 'en') return ((hh % 12) || 12) + m + (hh < 12 || hh === 24 ? ' AM' : ' PM');
  if (hh === 12 && !mm) return '12:00 m.';
  return ((hh % 12) || 12) + m + (hh < 12 ? ' a. m.' : ' p. m.');
}

export function nombreDia(d, largo) {
  return new Intl.DateTimeFormat(localeIdioma(), { weekday: largo === false ? 'short' : 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + d)));
}

export function estadoNegocio(fecha) {
  const a = ahoraNegocio(fecha);
  const tramo = cfg()[a.dia];
  const abierto = !!tramo && a.hora >= tramo[0] && a.hora < tramo[1];
  let proxima = null;
  for (let i = 0; i < 8 && !proxima; i++) {
    const dia = (a.dia + i) % 7, tr = cfg()[dia];
    if (!tr) continue;
    if (i === 0 && a.hora >= tr[0]) continue;
    proxima = { en: i, dia, abre: tr[0] };
  }
  return { abierto, cierra: tramo ? tramo[1] : null, proxima, dia: a.dia };
}

export function cuandoAbre(p) {
  if (!p) return '';
  const h = formatoHora(p.abre);
  if (p.en === 0) return t('abre_hoy', { h });
  if (p.en === 1) return t('abre_manana', { h });
  return t('abre_dia', { dia: nombreDia(p.dia), h });
}

function filas() {
  const orden = [1, 2, 3, 4, 5, 6, 0], grupos = [];
  orden.forEach((d) => {
    const tr = cfg()[d], clave = tr ? tr.join('-') : 'x', ult = grupos[grupos.length - 1];
    if (ult && ult.clave === clave) ult.dias.push(d); else grupos.push({ clave, tr, dias: [d] });
  });
  return grupos.map((g) => {
    const n = g.dias.map((d) => nombreDia(d));
    const nombre = g.dias.length === 1 ? n[0] : g.dias.length === 2 ? n[0] + ' ' + t('y') + ' ' + n[1] : n[0] + ' ' + t('a') + ' ' + n[n.length - 1];
    return { dias: g.dias, nombre: nombre.charAt(0).toUpperCase() + nombre.slice(1), horas: g.tr ? formatoHora(g.tr[0]) + ' ' + t('a') + ' ' + formatoHora(g.tr[1]) : t('cerrado') };
  });
}

export function pintarHorario() {
  const f = filas();
  const tbody = $('.horario tbody');
  if (tbody) {
    tbody.innerHTML = '';
    f.forEach((x) => {
      const tr = document.createElement('tr');
      tr.dataset.dias = x.dias.join(',');
      const th = document.createElement('th'); th.scope = 'row'; th.textContent = x.nombre;
      const td = document.createElement('td'); td.textContent = x.horas;
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });
  }
  const pie = $('#pie-horario');
  if (pie) { pie.innerHTML = ''; f.forEach((x, i) => { if (i) pie.appendChild(document.createElement('br')); pie.appendChild(document.createTextNode(x.nombre + ': ' + x.horas)); }); }
  actualizar();
}

export function actualizar() {
  const e = estadoNegocio();
  const el = $('#estado');
  if (el) {
    el.textContent = e.abierto ? t('abierto', { h: formatoHora(e.cierra) }) : t('cerrado_ahora', { cuando: cuandoAbre(e.proxima) });
    el.classList.toggle('estado--abierto', e.abierto);
  }
  $$('.horario tr').forEach((tr) => tr.classList.toggle('hoy', tr.dataset.dias.split(',').indexOf(String(e.dia)) !== -1));
  document.dispatchEvent(new CustomEvent('horario', { detail: e }));
}

export function iniciarHorario() {
  pintarHorario();
  setInterval(actualizar, 60000);
  document.addEventListener('idioma', pintarHorario);
}
