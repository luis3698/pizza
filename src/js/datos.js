import { leer, guardar } from './util.js';

export const estado = { pizzas: [], bebidas: [], promos: [], resenas: [], firebase: false };
const oyentes = [];
export const suscribir = (fn) => { oyentes.push(fn); };
const avisar = () => oyentes.forEach((fn) => fn(estado));
let db = null;

const ordenar = (lista) => lista.map((x, i) => [x, i]).sort((a, b) => ((a[0].orden != null ? Number(a[0].orden) : 999) - (b[0].orden != null ? Number(b[0].orden) : 999)) || (a[1] - b[1])).map((p) => p[0]);

export function configurado() {
  return typeof firebaseConfig !== 'undefined' && !!firebaseConfig.projectId && String(firebaseConfig.projectId).indexOf('TU_') !== 0;
}

function normalizar(x) {
  const o = Object.assign({}, x);
  o.precio = Number(o.precio) || 0;
  o.etiquetas = Array.isArray(o.etiquetas) ? o.etiquetas : [];
  o.agotado = o.agotado === true;
  return o;
}

function cargar(src) {
  return new Promise((ok, fallo) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = fallo;
    document.head.appendChild(s);
  });
}

function guardarCache() {
  guardar('pizzeria-menu', { pizzas: estado.pizzas, bebidas: estado.bebidas, promos: estado.promos });
}

function escuchar(coleccion, clave, respaldo) {
  db.collection(coleccion).onSnapshot((snap) => {
    const items = [];
    snap.forEach((d) => { items.push(normalizar(Object.assign({ id: d.id }, d.data()))); });
    estado[clave] = items.length ? ordenar(items) : respaldo;
    guardarCache();
    avisar();
  }, () => {});
}

function cargarFirebase() {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const L = window.MENU_LOCAL;
  return cargar(base + 'firebase-app-compat.js')
    .then(() => cargar(base + 'firebase-firestore-compat.js'))
    .then(() => {
      firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
      estado.firebase = true;
      escuchar('menu-pizzas', 'pizzas', L.pizzas.map(normalizar));
      escuchar('menu-bebidas', 'bebidas', L.bebidas.map(normalizar));
      escuchar('promociones', 'promos', []);
      db.collection('resenas').where('aprobada', '==', true).onSnapshot((snap) => {
        const r = [];
        snap.forEach((d) => { r.push(Object.assign({ id: d.id }, d.data())); });
        r.sort((a, b) => ((b.creada && b.creada.seconds) || 0) - ((a.creada && a.creada.seconds) || 0));
        estado.resenas = r.slice(0, 30);
        avisar();
      }, () => {});
      db.collection('mision-vision-valores').onSnapshot((snap) => {
        snap.forEach((d) => { document.dispatchEvent(new CustomEvent('textos', { detail: d.data() })); });
      }, () => {});
    });
}

export function crearResena(r) {
  if (!db) return Promise.reject(new Error('sin-firebase'));
  return db.collection('resenas').add({
    nombre: r.nombre, estrellas: r.estrellas, comentario: r.comentario,
    aprobada: false, creada: firebase.firestore.FieldValue.serverTimestamp()
  });
}

export function iniciarDatos() {
  const L = window.MENU_LOCAL;
  const cache = configurado() ? leer('pizzeria-menu', null) : null;
  const base = cache || { pizzas: L.pizzas, bebidas: L.bebidas, promos: L.promos || [] };
  estado.pizzas = ordenar(base.pizzas.map(normalizar));
  estado.bebidas = ordenar(base.bebidas.map(normalizar));
  estado.promos = ordenar((base.promos || []).map(normalizar));
  estado.resenas = (window.RESENAS_LOCAL || []).slice();
  avisar();
  if (configurado()) cargarFirebase().catch(() => {});
}

export function buscarItem(tipo, id) {
  const lista = tipo === 'pizza' ? estado.pizzas : tipo === 'bebida' ? estado.bebidas : estado.promos;
  for (let i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
  return null;
}
