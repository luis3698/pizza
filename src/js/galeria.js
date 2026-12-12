import { $, $$, escapar } from './util.js';
import { t, idioma } from './i18n.js';
import { abrirDialogo, revelar } from './ui.js';

const FOTOS = [
  { id: 'g1', es: 'Pizza margarita con tomates cherry y romero', en: 'Margherita pizza with cherry tomatoes and rosemary' },
  { id: 'g7', es: 'Pizza de pepperoni sobre tabla de madera', en: 'Pepperoni pizza on a wooden board' },
  { id: 'g5', es: 'Porción de pizza con queso derretido', en: 'Pizza slice with melted cheese' },
  { id: 'g2', es: 'Pizza recién cortada sobre una tabla oscura', en: 'Freshly cut pizza on a dark board' },
  { id: 'g3', es: 'Pizza con albahaca fresca sobre una pala de madera', en: 'Pizza with fresh basil on a wooden peel' },
  { id: 'g4', es: 'Pizza artesanal con hierbas sobre una mesa oscura', en: 'Artisan pizza with herbs on a dark table' },
  { id: 'g6', es: 'Limonada con hierbabuena y limones', en: 'Lemonade with mint and lemons' }
];
const alt = (f) => f[idioma() === 'en' ? 'en' : 'es'];
let actual = 0;

function pintar() {
  $('#galeria-lista').innerHTML = FOTOS.map((f, i) =>
    '<li class="revela"><button class="galeria__item" type="button" data-i="' + i + '" aria-label="' + escapar(t('gal_ver', { n: alt(f) })) + '"><picture>' +
    '<source type="image/avif" srcset="img/galeria/' + f.id + '-600.avif" sizes="(max-width: 600px) 46vw, 360px">' +
    '<img src="img/galeria/' + f.id + '-600.webp" alt="" loading="lazy" decoding="async" width="600" height="450"></picture></button></li>').join('');
  revelar(document);
}

function mostrar(i) {
  actual = (i + FOTOS.length) % FOTOS.length;
  const f = FOTOS[actual], img = $('#gal-img');
  img.src = 'img/galeria/' + f.id + '-1200.webp'; img.alt = alt(f);
  $('#gal-cap').textContent = alt(f) + ' (' + (actual + 1) + '/' + FOTOS.length + ')';
}

export function iniciarGaleria() {
  pintar();
  document.addEventListener('idioma', pintar);
  $('#galeria-lista').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    mostrar(Number(b.dataset.i)); abrirDialogo($('#dlg-galeria'));
  });
  $('#gal-prev').addEventListener('click', () => mostrar(actual - 1));
  $('#gal-next').addEventListener('click', () => mostrar(actual + 1));
  $('#dlg-galeria').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
}
