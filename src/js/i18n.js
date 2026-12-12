import { ES, EN } from './textos.js';
import { $$, guardar, leer } from './util.js';

let lang = 'es';
const originales = new WeakMap();

export const idioma = () => lang;

export function t(clave, vars) {
  let s = lang === 'en' ? EN[clave] : ES[clave];
  if (s == null) s = ES[clave] != null ? ES[clave] : (EN[clave] != null ? EN[clave] : clave);
  return vars ? s.replace(/\{(\w+)\}/g, (m, n) => (vars[n] != null ? vars[n] : m)) : s;
}

/* Los textos en español viven en el propio HTML; aquí solo se guardan para poder volver a ellos. */
export function aplicar(raiz) {
  $$('[data-i18n]', raiz).forEach((el) => {
    if (!originales.has(el)) originales.set(el, { texto: el.textContent });
    const o = originales.get(el);
    el.textContent = lang === 'en' && EN[el.dataset.i18n] != null ? EN[el.dataset.i18n] : o.texto;
  });
  $$('[data-i18n-attr]', raiz).forEach((el) => {
    const o = originales.get(el) || {};
    el.dataset.i18nAttr.split(';').forEach((par) => {
      const i = par.indexOf(':');
      const attr = par.slice(0, i), clave = par.slice(i + 1);
      if (!(attr in o)) o[attr] = el.getAttribute(attr) || '';
      el.setAttribute(attr, lang === 'en' && EN[clave] != null ? EN[clave] : o[attr]);
    });
    originales.set(el, Object.assign(originales.get(el) || {}, o));
  });
}

const meta = {};
export function setIdioma(l, guardarEleccion) {
  lang = l === 'en' ? 'en' : 'es';
  document.documentElement.lang = lang === 'en' ? 'en' : 'es-CO';
  if (guardarEleccion !== false) guardar('pizzeria-idioma', lang);
  if (!meta.titulo) { meta.titulo = document.title; meta.desc = document.querySelector('meta[name="description"]').content; }
  document.title = lang === 'en' ? EN.meta_titulo : meta.titulo;
  document.querySelector('meta[name="description"]').content = lang === 'en' ? EN.meta_desc : meta.desc;
  aplicar(document);
  const btn = document.getElementById('idioma');
  if (btn) { btn.textContent = lang === 'en' ? 'ES' : 'EN'; btn.lang = lang === 'en' ? 'es' : 'en'; }
  document.dispatchEvent(new CustomEvent('idioma'));
}

export function iniciarIdioma() {
  const g = leer('pizzeria-idioma', null);
  const nav = (navigator.language || 'es').toLowerCase();
  setIdioma(g || (nav.indexOf('en') === 0 ? 'en' : 'es'), false);
  const btn = document.getElementById('idioma');
  if (btn) btn.addEventListener('click', () => setIdioma(lang === 'en' ? 'es' : 'en'));
}

export const localeIdioma = () => (lang === 'en' ? 'en-US' : 'es-CO');
