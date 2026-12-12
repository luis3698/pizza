export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

export function escapar(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Solo rutas del propio sitio o https: nada de javascript: ni data: que vengan de la base de datos. */
export function urlSegura(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^https:\/\//i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith('//')) return '';
  return s;
}

/* Texto libre que se va a enviar por WhatsApp: sin caracteres de control ni marcas
   de formato (*, _, ~, `), espacios colapsados y con tope de longitud. */
export function limpiar(texto, max) {
  return String(texto == null ? '' : texto)
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max || 200);
}

const peso = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export function precio(v) {
  const n = Number(v);
  return isNaN(n) ? escapar(v) : peso.format(n);
}
export const redondear500 = (n) => Math.round(n / 500) * 500;

/* Fecha y hora en la zona horaria del negocio, no la del visitante. */
export function ahoraNegocio(fecha) {
  const zona = (window.NEGOCIO && window.NEGOCIO.zonaHoraria) || 'America/Bogota';
  const p = {};
  new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })
    .formatToParts(fecha || new Date()).forEach((x) => { p[x.type] = x.value; });
  const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dia: dias[p.weekday], hora: Number(p.hour) + Number(p.minute) / 60, iso: p.year + '-' + p.month + '-' + p.day };
}

export function sumarDias(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function diaDeSemana(iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); }

export function guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {} }
export function leer(clave, defecto) {
  try { const v = localStorage.getItem(clave); return v ? JSON.parse(v) : defecto; } catch (e) { return defecto; }
}
export function quitar(clave) { try { localStorage.removeItem(clave); } catch (e) {} }

export function celdaImagen(base, ancho, alt, extra) {
  /* base sin extensión del sitio -> <picture> con AVIF/WebP y dos tamaños; URL https -> <img> simple. */
  const a = escapar(alt || '');
  if (!base) return '';
  const seg = urlSegura(base);
  if (!seg) return '';
  if (/^https:\/\//i.test(seg) || /\.(webp|avif|jpe?g|png)(\?|$)/i.test(seg)) {
    return '<img src="' + escapar(seg) + '" alt="' + a + '" loading="lazy" decoding="async" width="720" height="540"' + (extra || '') + '>';
  }
  const set = (ext) => escapar(seg) + '-360.' + ext + ' 360w, ' + escapar(seg) + '-720.' + ext + ' 720w';
  const sizes = escapar(ancho || '(max-width: 600px) 92vw, 360px');
  return '<picture><source type="image/avif" srcset="' + set('avif') + '" sizes="' + sizes + '">' +
    '<img src="' + escapar(seg) + '-720.webp" srcset="' + set('webp') + '" sizes="' + sizes + '" alt="' + a + '" loading="lazy" decoding="async" width="720" height="540"' + (extra || '') + '></picture>';
}
