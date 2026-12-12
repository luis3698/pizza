import { $, escapar, precio, redondear500, celdaImagen } from './util.js';
import { t, idioma } from './i18n.js';
import { abrirDialogo } from './ui.js';
import { nombreDe, descDe } from './menu.js';

export const nombreTam = (x) => (idioma() === 'en' ? ({ personal: 'Personal', mediana: 'Medium', familiar: 'Family' }[x.id] || x.nombre) : x.nombre);
export const nombreExtra = (x) => (idioma() === 'en' ? ({ queso: 'Extra cheese', borde: 'Cheese-stuffed crust', tocineta: 'Bacon', champi: 'Mushrooms', pepperoni: 'Pepperoni' }[x.id] || x.nombre) : x.nombre);

export function precioPizza(item, tamId, extrasIds) {
  const N = window.NEGOCIO;
  const tam = N.tamanos.filter((x) => x.id === tamId)[0] || N.tamanos.filter((x) => x.factor === 1)[0] || N.tamanos[0];
  const ex = N.extras.filter((x) => extrasIds.indexOf(x.id) !== -1).reduce((s, x) => s + x.precio, 0);
  return redondear500(item.precio * tam.factor) + ex;
}

export function abrirProducto(item, alConfirmar) {
  const N = window.NEGOCIO, dlg = $('#dlg-producto'), form = $('#form-producto');
  let cant = 1;
  $('#t-producto').textContent = nombreDe(item);
  const defecto = N.tamanos.filter((x) => x.factor === 1)[0] || N.tamanos[0];
  form.innerHTML =
    '<div class="producto__foto">' + celdaImagen(item.imagen, '(max-width: 600px) 90vw, 480px', nombreDe(item)) + '</div>' +
    '<p class="producto__desc">' + escapar(descDe(item)) + '</p>' +
    '<fieldset class="campo"><legend>' + escapar(t('p_tamano')) + '</legend><div class="opciones opciones--col">' +
    N.tamanos.map((x) => '<label class="opcion"><input type="radio" name="tam" value="' + x.id + '"' + (x.id === defecto.id ? ' checked' : '') + '><span>' + escapar(nombreTam(x)) + ' · ' + x.porciones + ' ' + escapar(t('porciones')) + '</span><strong data-p="' + x.id + '"></strong></label>').join('') +
    '</div></fieldset>' +
    '<fieldset class="campo"><legend>' + escapar(t('p_extras')) + '</legend><div class="opciones opciones--col">' +
    N.extras.map((x) => '<label class="opcion"><input type="checkbox" name="extra" value="' + x.id + '"><span>' + escapar(nombreExtra(x)) + '</span><strong>+' + precio(x.precio) + '</strong></label>').join('') +
    '</div></fieldset>' +
    '<div class="producto__pie"><div class="cantidad" role="group" aria-label="' + escapar(t('cantidad')) + '"><button type="button" data-menos aria-label="' + escapar(t('menos')) + '">−</button><output id="p-cant" aria-live="polite">1</output><button type="button" data-mas aria-label="' + escapar(t('mas')) + '">+</button></div>' +
    '<button class="boton" type="submit" id="p-enviar"></button></div>';

  const seleccion = () => ({
    tam: (form.querySelector('input[name="tam"]:checked') || {}).value,
    extras: Array.prototype.slice.call(form.querySelectorAll('input[name="extra"]:checked')).map((x) => x.value)
  });
  const refrescar = () => {
    const s = seleccion();
    N.tamanos.forEach((x) => { form.querySelector('[data-p="' + x.id + '"]').textContent = precio(precioPizza(item, x.id, s.extras)); });
    $('#p-cant').textContent = cant;
    $('#p-enviar').textContent = t('p_agregar', { total: precio(precioPizza(item, s.tam, s.extras) * cant) });
  };
  form.onchange = refrescar;
  form.onclick = (e) => {
    if (e.target.closest('[data-menos]')) { cant = Math.max(1, cant - 1); refrescar(); }
    if (e.target.closest('[data-mas]')) { cant = Math.min(20, cant + 1); refrescar(); }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const s = seleccion();
    alConfirmar({ tipo: 'pizza', id: item.id, nombre: item.nombre, en: item.en && item.en.nombre, tam: s.tam, extras: s.extras, qty: cant, unit: precioPizza(item, s.tam, s.extras) });
    dlg.close();
  };
  refrescar();
  abrirDialogo(dlg);
}
