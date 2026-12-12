import { $, $$, escapar, precio, limpiar, leer, guardar } from './util.js';
import { t, idioma } from './i18n.js';
import { buscarItem, suscribir } from './datos.js';
import { abrirDialogo, avisar } from './ui.js';
import { nombreDe } from './menu.js';
import { precioPizza, nombreTam, nombreExtra, abrirProducto } from './producto.js';
import { estadoNegocio, cuandoAbre } from './horario.js';

const CLAVE = 'pizzeria-carrito', CLIENTE = 'pizzeria-cliente', ULTIMO = 'pizzeria-ultimo';
let lineas = leer(CLAVE, []);
let enviadoUrl = '';

const clave = (l) => [l.tipo, l.id, l.tam || '', (l.extras || []).slice().sort().join('+')].join('|');
const plano = (s) => String(s).replace(/\u00a0/g, ' ');

/* Precio y nombre vigentes: si cambió la carta, se recalculan; si el producto ya no existe, se conserva lo guardado. */
function vivo(l) {
  const item = buscarItem(l.tipo, l.id);
  const r = { l, item, unit: l.unit, nombre: l.nombre, agotado: false, existe: !!item };
  if (item) {
    r.nombre = nombreDe(item);
    r.agotado = !!item.agotado;
    r.unit = l.tipo === 'pizza' ? precioPizza(item, l.tam, l.extras || []) : item.precio;
  } else if (idioma() === 'en' && l.en) r.nombre = l.en;
  return r;
}

function detalle(l) {
  const N = window.NEGOCIO, partes = [];
  if (l.tam) { const x = N.tamanos.filter((z) => z.id === l.tam)[0]; if (x) partes.push(nombreTam(x)); }
  (l.extras || []).forEach((id) => { const x = N.extras.filter((z) => z.id === id)[0]; if (x) partes.push(nombreExtra(x)); });
  return partes.join(' · ');
}

function guardarLineas() { guardar(CLAVE, lineas.map((l) => ({ tipo: l.tipo, id: l.id, nombre: l.nombre, en: l.en, tam: l.tam, extras: l.extras, qty: l.qty, unit: vivo(l).unit }))); }

export function agregar(tipo, item) {
  if (tipo === 'pizza') return abrirProducto(item, meter);
  const linea = { tipo, id: item.id, nombre: item.nombre, en: item.en && item.en.nombre, qty: 1, unit: item.precio };
  meter(linea);
}
export function meter(linea) {
  const k = clave(linea), ya = lineas.filter((l) => clave(l) === k)[0];
  if (ya) ya.qty = Math.min(20, ya.qty + linea.qty); else lineas.push(linea);
  guardarLineas(); pintar();
  avisar(t('agregado', { n: linea.nombre }));
  const u = leer(ULTIMO, null);
  if (u) pintarRepetir();
}

const sinAgotados = () => lineas.map(vivo).filter((v) => v.agotado);

function totales() {
  const N = window.NEGOCIO, v = lineas.map(vivo);
  const sub = v.reduce((s, x) => s + x.unit * x.l.qty, 0);
  const tipo = ($('input[name="tipo"]:checked') || {}).value || 'domicilio';
  let dom = 0, pendiente = false, zona = null;
  if (tipo === 'domicilio') {
    zona = N.zonas.filter((z) => z.id === $('#ped-zona').value)[0] || null;
    if (!zona) pendiente = true;
    else if (zona.costo == null) pendiente = true;
    else dom = (N.domicilioGratisDesde > 0 && sub >= N.domicilioGratisDesde) ? 0 : zona.costo;
  }
  return { sub, dom, pendiente, zona, tipo, total: sub + dom, gratis: tipo === 'domicilio' && zona && zona.costo > 0 && dom === 0 };
}

function pintarTotales() {
  const T = totales();
  $('#tot-sub').textContent = precio(T.sub);
  const d = $('#tot-dom');
  d.textContent = T.tipo === 'recoger' ? t('no_aplica') : T.pendiente ? t('por_confirmar') : (T.dom === 0 ? t('gratis') : precio(T.dom));
  $('#tot-total').textContent = precio(T.total) + (T.pendiente && T.tipo === 'domicilio' ? ' ' + t('mas_dom') : '');
}

function pintarLineas() {
  const ul = $('#pedido-lineas');
  ul.innerHTML = lineas.map((l, i) => {
    const v = vivo(l), det = detalle(l);
    return '<li class="linea"><div class="linea__info"><strong>' + escapar(v.nombre) + '</strong>' + (det ? '<span class="linea__det">' + escapar(det) + '</span>' : '') +
      (v.agotado ? '<span class="linea__alerta">' + escapar(t('agotado_linea')) + '</span>' : '') + '</div>' +
      '<div class="linea__acc"><div class="cantidad" role="group" aria-label="' + escapar(t('cantidad_de', { n: v.nombre })) + '"><button type="button" data-menos="' + i + '" aria-label="' + escapar(t('menos')) + '">−</button><output>' + l.qty + '</output><button type="button" data-mas="' + i + '" aria-label="' + escapar(t('mas')) + '">+</button></div>' +
      '<span class="linea__precio">' + precio(v.unit * l.qty) + '</span>' +
      '<button class="enlace-boton" type="button" data-quitar="' + i + '" aria-label="' + escapar(t('quitar_a', { n: v.nombre })) + '">' + escapar(t('quitar')) + '</button></div></li>';
  }).join('');
}

function pintarRepetir() {
  const u = leer(ULTIMO, null);
  const n = u ? u.lineas.reduce((s, l) => s + l.qty, 0) : 0;
  [$('#repetir-hero'), $('#repetir-vacio')].forEach((b) => {
    if (!b) return;
    b.hidden = !(u && n && !lineas.length);
    if (!b.hidden) b.textContent = t('repetir', { n });
  });
}

function pintarEstado() {
  const e = estadoNegocio(), aviso = $('#pedido-cerrado'), btn = $('#enviar-pedido');
  aviso.hidden = e.abierto;
  if (!e.abierto) aviso.textContent = t('cerrado_pedido', { cuando: cuandoAbre(e.proxima) });
  btn.setAttribute('aria-disabled', String(!e.abierto));
}

export function pintar() {
  const n = lineas.reduce((s, l) => s + l.qty, 0);
  $('#contador').textContent = n; $('#contador').classList.toggle('contador--ver', n > 0);
  $('#contador-sr').textContent = n ? t('n_en_pedido', { n }) : '';
  const vacio = !lineas.length, enviado = !$('#pedido-enviado').hidden;
  $('#pedido-vacio').hidden = !vacio || enviado;
  $('#form-pedido').hidden = vacio || enviado;
  $('#pedido-lineas').hidden = enviado;
  pintarLineas(); pintarTotales(); pintarEstado(); pintarRepetir();
}

/* ---------- Formulario ---------- */
function error(id, msg) {
  const e = $('#err-' + id), c = $('#' + id);
  if (msg) { e.textContent = msg; e.hidden = false; c.setAttribute('aria-invalid', 'true'); }
  else { e.hidden = true; c.removeAttribute('aria-invalid'); }
}

function cargarCliente() {
  const c = leer(CLIENTE, {});
  if (c.nombre) $('#ped-nombre').value = c.nombre;
  if (c.direccion) $('#ped-direccion').value = c.direccion;
  if (c.zona) $('#ped-zona').value = c.zona;
  if (c.pago) $('#ped-pago').value = c.pago;
  if (c.tipo) { const r = $('input[name="tipo"][value="' + c.tipo + '"]'); if (r) r.checked = true; }
}

function alternarEntrega() {
  const dom = $('input[name="tipo"]:checked').value === 'domicilio';
  $('#campo-zona').hidden = !dom; $('#campo-direccion').hidden = !dom;
  pintarTotales();
}

function mensaje(T, c) {
  const v = lineas.map(vivo);
  const l = ['Hola, quiero hacer un pedido:', '', '*Pedido*'];
  v.forEach((x) => {
    const det = detalle(x.l);
    l.push('- ' + x.l.qty + ' x ' + limpiar(x.l.nombre, 60) + (det ? ' (' + det.replace(/ · /g, ' + ') + ')' : '') + ': ' + plano(precio(x.unit * x.l.qty)));
  });
  l.push('', 'Subtotal: ' + plano(precio(T.sub)));
  if (T.tipo === 'domicilio') l.push('Domicilio' + (T.zona ? ' (' + T.zona.nombre + ')' : '') + ': ' + (T.pendiente ? 'por confirmar' : plano(precio(T.dom))));
  l.push('*Total' + (T.pendiente && T.tipo === 'domicilio' ? ' (sin domicilio)' : '') + ': ' + plano(precio(T.total)) + '*', '', '*Datos*', 'Nombre: ' + c.nombre);
  l.push(T.tipo === 'domicilio' ? 'Entrega: domicilio - ' + c.direccion : 'Entrega: recoge en el local');
  l.push('Pago: ' + c.pago);
  if (c.notas) l.push('Notas: ' + c.notas);
  return l.join('\n');
}

function enviar(e) {
  e.preventDefault();
  const N = window.NEGOCIO, T = totales();
  const resumen = $('#pedido-error'); resumen.hidden = true;
  const est = estadoNegocio();
  if (!est.abierto) { resumen.textContent = t('cerrado_pedido', { cuando: cuandoAbre(est.proxima) }); resumen.hidden = false; return; }
  if (!lineas.length) return;
  if (sinAgotados().length) { resumen.textContent = t('quita_agotados'); resumen.hidden = false; return; }

  const c = { nombre: limpiar($('#ped-nombre').value, 60), direccion: limpiar($('#ped-direccion').value, 120), notas: limpiar($('#ped-notas').value, 200), pago: limpiar($('#ped-pago').value, 30), zona: $('#ped-zona').value, tipo: T.tipo };
  let primero = null;
  const fallo = (id, msg) => { error(id, msg); if (msg && !primero) primero = $('#' + id); };
  fallo('ped-nombre', c.nombre.length < 2 ? t('e_nombre') : '');
  fallo('ped-zona', T.tipo === 'domicilio' && !T.zona ? t('e_zona') : '');
  fallo('ped-direccion', T.tipo === 'domicilio' && c.direccion.length < 5 ? t('e_direccion') : '');
  if (primero) { primero.focus(); return; }

  const texto = mensaje(T, c);
  const url = 'https://wa.me/' + N.whatsapp + '?text=' + encodeURIComponent(texto);
  if (url.length > 1900) { resumen.textContent = t('e_largo'); resumen.hidden = false; return; }

  guardar(CLIENTE, { nombre: c.nombre, direccion: c.direccion, zona: c.zona, pago: c.pago, tipo: c.tipo });
  guardar(ULTIMO, { lineas: lineas.map((l) => ({ tipo: l.tipo, id: l.id, nombre: l.nombre, en: l.en, tam: l.tam, extras: l.extras, qty: l.qty, unit: l.unit })) });
  lineas = []; guardar(CLAVE, []);
  enviadoUrl = url;
  $('#reabrir-wa').href = url;
  $('#pedido-enviado').hidden = false;
  pintar();
  window.open(url, '_blank', 'noopener');
}

export function abrirPedido() {
  $('#pedido-enviado').hidden = true;
  $('#pedido-error').hidden = true;
  pintar();
  abrirDialogo($('#dlg-pedido'));
}

export function iniciarCarrito() {
  const N = window.NEGOCIO;
  const zona = $('#ped-zona');
  const llenarZonas = () => {
    const sel = zona.value;
    zona.innerHTML = '<option value="">' + escapar(t('elige_zona')) + '</option>' + N.zonas.map((z) => '<option value="' + z.id + '">' + escapar(z.nombre + (z.costo == null ? '' : z.costo === 0 ? ' · ' + t('gratis') : ' · ' + plano(precio(z.costo)))) + '</option>').join('');
    zona.value = sel;
  };
  llenarZonas();
  $('#ped-pago').innerHTML = N.pagos.map((p) => '<option>' + escapar(p) + '</option>').join('');
  cargarCliente();
  alternarEntrega();

  $('#abrir-pedido').addEventListener('click', abrirPedido);
  [$('#repetir-hero'), $('#repetir-vacio')].forEach((b) => b.addEventListener('click', () => {
    const u = leer(ULTIMO, null); if (!u) return;
    lineas = u.lineas.filter((l) => buscarItem(l.tipo, l.id)).map((l) => Object.assign({}, l));
    if (!lineas.length) { avisar(t('repetir_vacio')); return; }
    guardarLineas(); abrirPedido();
  }));
  $('#form-pedido').addEventListener('submit', enviar);
  $('#form-pedido').addEventListener('change', (e) => { if (e.target.name === 'tipo') alternarEntrega(); pintarTotales(); });
  $('#vaciar-pedido').addEventListener('click', () => { lineas = []; guardar(CLAVE, []); pintar(); });
  $('#enviar-pedido').addEventListener('click', (e) => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') { e.preventDefault(); const est = estadoNegocio(); const r = $('#pedido-error'); r.textContent = t('cerrado_pedido', { cuando: cuandoAbre(est.proxima) }); r.hidden = false; } });
  $('#pedido-lineas').addEventListener('click', (e) => {
    const m = e.target.closest('[data-menos],[data-mas],[data-quitar]'); if (!m) return;
    const i = Number(m.dataset.menos != null ? m.dataset.menos : m.dataset.mas != null ? m.dataset.mas : m.dataset.quitar);
    if (m.dataset.menos != null) lineas[i].qty = Math.max(1, lineas[i].qty - 1);
    else if (m.dataset.mas != null) lineas[i].qty = Math.min(20, lineas[i].qty + 1);
    else lineas.splice(i, 1);
    guardarLineas(); pintar();
    if (m.dataset.quitar != null) { const f = $('#pedido-lineas button') || $('#t-pedido'); if (f.focus) { if (f.id) f.tabIndex = -1; f.focus(); } }
  });
  suscribir(pintar);
  document.addEventListener('horario', pintarEstado);
  document.addEventListener('idioma', () => { llenarZonas(); pintar(); });
  pintar();
}
