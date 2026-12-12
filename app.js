(function () {
  'use strict';

  var WHATSAPP = '573205574749';
  var MENSAJE = 'Hola, quiero hacer un pedido. ';
  var HORARIO = { // día (0 = domingo) -> [abre, cierra] en horas
    0: [12, 21], 1: [11, 22], 2: [11, 22], 3: [11, 22], 4: [11, 22], 5: [11, 22], 6: [12, 21]
  };

  var peso = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  function escapar(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function precio(v) {
    var n = Number(v);
    return isNaN(n) ? escapar(v) : peso.format(n);
  }

  function tarjeta(p) {
    var img = p.imagen ? '<img src="' + escapar(p.imagen) + '" alt="' + escapar(p.nombre) + '" loading="lazy" width="84" height="84">' : '';
    return '<li>' + img +
      '<div class="carta__cuerpo">' +
        '<div class="carta__linea"><span class="carta__nombre">' + escapar(p.nombre) + '</span>' +
        '<span class="carta__puntos" aria-hidden="true"></span>' +
        '<span class="carta__precio">' + precio(p.precio) + '</span></div>' +
        (p.descripcion ? '<p class="carta__desc">' + escapar(p.descripcion) + '</p>' : '') +
      '</div></li>';
  }

  function foto(p) {
    var img = p.imagen
      ? '<img src="' + escapar(p.imagen) + '" alt="' + escapar(p.nombre) + '" loading="lazy" width="720" height="540">'
      : '<div class="plato__vacio" aria-hidden="true"></div>';
    return '<li class="plato">' + img +
      '<div class="plato__cuerpo">' +
        '<div class="carta__linea"><span class="carta__nombre">' + escapar(p.nombre) + '</span>' +
        '<span class="carta__precio">' + precio(p.precio) + '</span></div>' +
        (p.descripcion ? '<p class="carta__desc">' + escapar(p.descripcion) + '</p>' : '') +
      '</div></li>';
  }

  function pintar(id, items) {
    var cont = document.getElementById(id);
    if (!cont) return;
    var plantilla = cont.classList.contains('carta--fotos') ? foto : tarjeta;
    cont.innerHTML = items.length
      ? items.map(plantilla).join('')
      : '<li class="carta__vacio">Pronto publicaremos esta sección.</li>';
  }

  function pintarTextos(t) {
    if (!t) return;
    if (t.mision) document.getElementById('mision-texto').textContent = t.mision;
    if (t.vision) document.getElementById('vision-texto').textContent = t.vision;
    if (t.valores) document.getElementById('valores-texto').textContent = t.valores;
  }

  /* ---------- Datos: Firestore si está configurado, si no la carta local ---------- */
  function configurado() {
    return typeof firebaseConfig !== 'undefined' && firebaseConfig.projectId && firebaseConfig.projectId.indexOf('TU_') !== 0;
  }

  function usarLocal() {
    pintar('menu-pizzas-container', window.MENU_LOCAL.pizzas);
    pintar('menu-bebidas-container', window.MENU_LOCAL.bebidas);
  }

  function cargar(src) {
    return new Promise(function (ok, fallo) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = fallo;
      document.head.appendChild(s);
    });
  }

  function usarFirebase() {
    var base = 'https://www.gstatic.com/firebasejs/8.8.0/';
    cargar(base + 'firebase-app.js')
      .then(function () { return cargar(base + 'firebase-firestore.js'); })
      .then(function () {
        firebase.initializeApp(firebaseConfig);
        var db = firebase.firestore();
        function escuchar(coleccion, destino, respaldo) {
          db.collection(coleccion).onSnapshot(function (snap) {
            var items = [];
            snap.forEach(function (d) { items.push(d.data()); });
            pintar(destino, items.length ? items : respaldo);
          }, function () { pintar(destino, respaldo); });
        }
        escuchar('menu-pizzas', 'menu-pizzas-container', window.MENU_LOCAL.pizzas);
        escuchar('menu-bebidas', 'menu-bebidas-container', window.MENU_LOCAL.bebidas);
        db.collection('mision-vision-valores').onSnapshot(function (snap) {
          snap.forEach(function (d) { pintarTextos(d.data()); });
        });
      })
      .catch(usarLocal);
  }

  if (configurado()) { usarLocal(); usarFirebase(); } else { usarLocal(); }

  /* ---------- Pestañas de la carta ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function activar(tab) {
    tabs.forEach(function (t) {
      var sel = t === tab;
      t.setAttribute('aria-selected', sel);
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
    });
    tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activar(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') activar(tabs[(i + 1) % tabs.length]);
      if (e.key === 'ArrowLeft') activar(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });

  /* ---------- WhatsApp ---------- */
  var enlace = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(MENSAJE);
  Array.prototype.forEach.call(document.querySelectorAll('[data-whatsapp]'), function (a) {
    a.href = enlace; a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- Abierto / cerrado ---------- */
  function actualizarEstado() {
    var ahora = new Date(), dia = ahora.getDay(), h = ahora.getHours() + ahora.getMinutes() / 60;
    var tramo = HORARIO[dia], abierto = h >= tramo[0] && h < tramo[1];
    var el = document.getElementById('estado');
    el.textContent = abierto ? 'Abierto ahora · cierra a las ' + (tramo[1] > 12 ? tramo[1] - 12 : tramo[1]) + ':00 p. m.' : 'Cerrado ahora · revisa el horario';
    el.classList.toggle('estado--abierto', abierto);
    Array.prototype.forEach.call(document.querySelectorAll('.horario tr'), function (tr) {
      tr.classList.toggle('hoy', tr.getAttribute('data-dias').split(',').indexOf(String(dia)) !== -1);
    });
  }
  actualizarEstado();
  setInterval(actualizarEstado, 60000);

  /* ---------- Tema ---------- */
  document.getElementById('tema').addEventListener('click', function () {
    var raiz = document.documentElement;
    var nuevo = raiz.getAttribute('data-theme') === 'horno' ? 'harina' : 'horno';
    raiz.setAttribute('data-theme', nuevo);
    try { localStorage.setItem('pizzeria-tema', nuevo); } catch (e) {}
  });

  /* ---------- La pizza se inclina un poco hacia el puntero ---------- */
  var vitrina = document.getElementById('vitrina');
  if (vitrina && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    var giro = vitrina.querySelector('.horno-vitrina__giro');
    addEventListener('pointermove', function (e) {
      var r = vitrina.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      var dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      giro.style.setProperty('--inc-y', (dx * 14).toFixed(2) + 'deg');
      giro.style.setProperty('--inc-x', (-dy * 14).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* ---------- Barra con línea al hacer scroll, año del pie ---------- */
  var barra = document.getElementById('barra');
  addEventListener('scroll', function () { barra.classList.toggle('barra--scroll', scrollY > 8); }, { passive: true });
  document.getElementById('anio').textContent = new Date().getFullYear();
})();
