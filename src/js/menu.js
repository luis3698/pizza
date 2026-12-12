import { $, $$, escapar, precio, celdaImagen } from './util.js';
import { t, idioma } from './i18n.js';
import { estado, suscribir } from './datos.js';
import { revelar } from './ui.js';

const ETIQUETAS = ['favorita', 'nueva', 'picante', 'vegetariana'];
let pestana = 'pizzas', filtro = '', consulta = '', alAgregar = () => {};

export const nombreDe = (x) => (idioma() === 'en' && x.en && x.en.nombre) || x.nombre;
export const descDe = (x) => (idioma() === 'en' && x.en && x.en.descripcion) || x.descripcion || '';
const plano = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function coincide(x) {
  if (filtro && x.etiquetas.indexOf(filtro) === -1) return false;
  if (!consulta) return true;
  const q = plano(consulta);
  return plano(x.nombre + ' ' + x.descripcion + ' ' + (x.en ? (x.en.nombre || '') + ' ' + (x.en.descripcion || '') : '')).indexOf(q) !== -1;
}

function insignias(x) {
  const e = x.etiquetas.filter((k) => ETIQUETAS.indexOf(k) !== -1);
  if (x.agotado) e.unshift('agotado');
  return e.length ? '<span class="insignias">' + e.map((k) => '<span class="insignia insignia--' + k + '">' + escapar(t('et_' + k)) + '</span>').join('') + '</span>' : '';
}

function tarjetaPizza(x) {
  const foto = x.imagen ? celdaImagen(x.imagen, '(max-width: 600px) 92vw, (max-width: 900px) 46vw, 360px', nombreDe(x)) : '<div class="plato__vacio" aria-hidden="true"></div>';
  return '<li class="plato revela"><div class="plato__foto">' + foto + insignias(x) + '</div>' +
    '<div class="plato__cuerpo"><div class="carta__linea"><h3 class="carta__nombre">' + escapar(nombreDe(x)) + '</h3><span class="carta__precio">' + precio(x.precio) + '</span></div>' +
    (descDe(x) ? '<p class="carta__desc">' + escapar(descDe(x)) + '</p>' : '') +
    '<button class="boton boton--pequeno boton--ancho" type="button" data-agregar="pizza" data-id="' + escapar(x.id) + '"' + (x.agotado ? ' aria-disabled="true"' : '') + '>' + escapar(x.agotado ? t('agotado') : t('personalizar')) + '</button></div></li>';
}

function tarjetaBebida(x) {
  const foto = x.imagen ? celdaImagen(x.imagen, '84px', nombreDe(x), ' class="carta__mini"') : '';
  return '<li class="revela">' + foto + '<div class="carta__cuerpo"><div class="carta__linea"><h3 class="carta__nombre">' + escapar(nombreDe(x)) + '</h3><span class="carta__puntos" aria-hidden="true"></span><span class="carta__precio">' + precio(x.precio) + '</span></div>' +
    (descDe(x) ? '<p class="carta__desc">' + escapar(descDe(x)) + '</p>' : '') + '</div>' +
    '<button class="mas" type="button" data-agregar="bebida" data-id="' + escapar(x.id) + '"' + (x.agotado ? ' aria-disabled="true"' : '') + ' aria-label="' + escapar(t('agregar_a', { n: nombreDe(x) })) + '">' + (x.agotado ? escapar(t('agotado')) : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>') + '</button></li>';
}

function tarjetaPromo(x) {
  const foto = x.imagen ? celdaImagen(x.imagen, '(max-width: 600px) 92vw, 280px', nombreDe(x)) : '';
  const vig = (idioma() === 'en' && x.en && x.en.vigencia) || x.vigencia;
  return '<li class="promo revela">' + (foto ? '<div class="promo__foto">' + foto + '</div>' : '') +
    '<div class="promo__cuerpo">' + (vig ? '<span class="etiqueta">' + escapar(vig) + '</span>' : '') +
    '<h3>' + escapar(nombreDe(x)) + '</h3><p>' + escapar(descDe(x)) + '</p>' +
    '<div class="promo__pie"><strong class="carta__precio">' + precio(x.precio) + '</strong>' +
    '<button class="boton boton--pequeno" type="button" data-agregar="promo" data-id="' + escapar(x.id) + '"' + (x.agotado ? ' aria-disabled="true"' : '') + '>' + escapar(x.agotado ? t('agotado') : t('agregar')) + '</button></div></div></li>';
}

function pintarFiltros() {
  const caja = $('#filtros');
  const hay = ETIQUETAS.filter((k) => estado.pizzas.some((p) => p.etiquetas.indexOf(k) !== -1));
  caja.hidden = pestana !== 'pizzas' || !hay.length;
  if (caja.hidden) return;
  const todas = [''].concat(hay);
  caja.innerHTML = todas.map((k) => '<button type="button" class="chip" data-filtro="' + k + '" aria-pressed="' + (filtro === k) + '">' + escapar(k ? t('et_' + k) : t('todas')) + '</button>').join('');
}

function pintar() {
  if (estado.pizzas.every((p) => p.etiquetas.indexOf(filtro) === -1) && filtro) filtro = '';
  const pz = estado.pizzas.filter(coincide), bb = estado.bebidas.filter(coincide);
  const vacio = '<li class="carta__vacio">' + escapar(t('sin_resultados')) + '</li>';
  $('#menu-pizzas-container').innerHTML = pz.length ? pz.map(tarjetaPizza).join('') : vacio;
  $('#menu-bebidas-container').innerHTML = bb.length ? bb.map(tarjetaBebida).join('') : vacio;
  const sec = $('#promos');
  sec.hidden = !estado.promos.length;
  $('#promos-lista').innerHTML = estado.promos.map(tarjetaPromo).join('');
  pintarFiltros();
  const n = pestana === 'pizzas' ? pz.length : bb.length;
  $('#resultados').textContent = (consulta || filtro) ? t('n_resultados', { n }) : '';
  revelar(document);
}

export function iniciarMenu(agregar) {
  alAgregar = agregar;
  suscribir(pintar);
  document.addEventListener('idioma', pintar);

  const tabs = $$('[role="tab"]');
  const activar = (tab, enfocar) => {
    pestana = tab.id === 'tab-pizzas' ? 'pizzas' : 'bebidas';
    tabs.forEach((x) => {
      const sel = x === tab;
      x.setAttribute('aria-selected', sel); x.tabIndex = sel ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !sel;
    });
    if (enfocar) tab.focus();
    pintarFiltros();
    $('#resultados').textContent = '';
  };
  tabs.forEach((x, i) => {
    x.addEventListener('click', () => activar(x, true));
    x.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') activar(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') activar(tabs[(i - 1 + tabs.length) % tabs.length], true);
      if (e.key === 'Home') activar(tabs[0], true);
      if (e.key === 'End') activar(tabs[tabs.length - 1], true);
    });
  });

  $('#buscar').addEventListener('input', (e) => { consulta = e.target.value.trim(); pintar(); });
  $('#filtros').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtro]'); if (!b) return;
    filtro = b.dataset.filtro; pintar();
    const nuevo = $('[data-filtro="' + filtro + '"]'); if (nuevo) nuevo.focus();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agregar]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') return;
    const tipo = b.dataset.agregar, lista = tipo === 'pizza' ? estado.pizzas : tipo === 'bebida' ? estado.bebidas : estado.promos;
    const item = lista.filter((x) => x.id === b.dataset.id)[0];
    if (item) alAgregar(tipo, item);
  });
}
