/* Panel de administración. Requiere Firebase (config.js), un usuario en Authentication
   y un documento en la colección "admins" con el UID de ese usuario. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var configurado = typeof firebaseConfig !== 'undefined' && firebaseConfig.projectId && String(firebaseConfig.projectId).indexOf('TU_') !== 0;
  if (!configurado) { $('#sin-config').hidden = false; return; }

  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth(), db = firebase.firestore(), storage = firebase.storage();

  var TITULOS = { 'menu-pizzas': 'Pizzas', 'menu-bebidas': 'Bebidas', 'promociones': 'Promociones' };
  var seccion = 'menu-pizzas', items = [], editando = null, desuscribir = null, desuscribirRes = null, archivoNuevo = null, imagenActual = '';
  var temporizador;

  function mensaje(texto, mal) {
    var m = $('#mensaje');
    m.textContent = texto; m.hidden = false; m.classList.toggle('aviso-admin--mal', !!mal);
    clearTimeout(temporizador); temporizador = setTimeout(function () { m.hidden = true; }, 3500);
  }
  function mostrarSolo(id) {
    ['login', 'sin-permiso', 'panel'].forEach(function (x) { $('#' + x).hidden = x !== id; });
  }
  function limpiar(t, max) { return String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  var peso = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  /* ---------- Sesión ---------- */
  auth.onAuthStateChanged(function (u) {
    if (desuscribir) { desuscribir(); desuscribir = null; }
    if (desuscribirRes) { desuscribirRes(); desuscribirRes = null; }
    $('#usuario').hidden = !u; $('#salir').hidden = !u;
    if (!u) { mostrarSolo('login'); return; }
    $('#usuario').textContent = u.email;
    db.collection('admins').doc(u.uid).get().then(function (d) {
      if (!d.exists) { $('#uid').textContent = u.uid; mostrarSolo('sin-permiso'); return; }
      mostrarSolo('panel'); abrirSeccion(seccion);
    }).catch(function () { $('#uid').textContent = u.uid; mostrarSolo('sin-permiso'); });
  });

  $('#salir').addEventListener('click', function () { auth.signOut(); });
  $('#form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#login-error'); err.hidden = true;
    var correo = $('#correo').value.trim(), clave = $('#clave').value;
    if (!correo || !clave) { err.textContent = 'Escribe tu correo y tu contraseña.'; err.hidden = false; return; }
    auth.signInWithEmailAndPassword(correo, clave).catch(function () {
      err.textContent = 'No pudimos iniciar sesión. Revisa el correo y la contraseña.'; err.hidden = false;
    });
  });

  /* ---------- Secciones ---------- */
  var tabs = $$('[role="tab"]');
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { abrirSeccion(t.dataset.sec, true); });
    t.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
      if (j >= 0) { abrirSeccion(tabs[j].dataset.sec, true); }
    });
  });

  function abrirSeccion(s, enfocar) {
    seccion = s;
    tabs.forEach(function (t) {
      var sel = t.dataset.sec === s;
      t.setAttribute('aria-selected', sel); t.tabIndex = sel ? 0 : -1;
      if (sel && enfocar) t.focus();
    });
    if (desuscribir) { desuscribir(); desuscribir = null; }
    if (desuscribirRes) { desuscribirRes(); desuscribirRes = null; }
    var esRes = s === 'resenas';
    $('#sec-items').hidden = esRes; $('#sec-resenas').hidden = !esRes;
    if (esRes) { escucharResenas(); return; }
    $('#titulo-sec').textContent = TITULOS[s];
    desuscribir = db.collection(s).onSnapshot(function (snap) {
      items = [];
      snap.forEach(function (d) { items.push(Object.assign({ id: d.id }, d.data())); });
      items.sort(function (a, b) { return (Number(a.orden != null ? a.orden : 999) - Number(b.orden != null ? b.orden : 999)) || String(a.nombre).localeCompare(String(b.nombre)); });
      pintarTabla();
    }, function () { mensaje('No se pudo leer la carta. Revisa las reglas de Firestore.', true); });
  }

  function pintarTabla() {
    var tb = $('#tabla tbody'); tb.innerHTML = '';
    $('#vacio').hidden = items.length > 0;
    items.forEach(function (x) {
      var tr = document.createElement('tr');
      var td = function (c) { var e = document.createElement('td'); if (c) e.appendChild(c); tr.appendChild(e); return e; };
      var img = document.createElement('img'); img.alt = ''; img.width = 64; img.height = 48;
      if (/^https:\/\//.test(x.imagen || '')) img.src = x.imagen;
      td(img);
      var n = td(); n.textContent = x.nombre || '';
      var p = td(); p.textContent = peso.format(Number(x.precio) || 0);
      var o = td(); o.textContent = x.orden != null ? x.orden : '';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = x.agotado === true;
      cb.setAttribute('aria-label', 'Agotado: ' + (x.nombre || ''));
      cb.addEventListener('change', function () {
        db.collection(seccion).doc(x.id).update({ agotado: cb.checked }).then(function () { mensaje(cb.checked ? 'Marcado como agotado' : 'Disponible de nuevo'); }, function () { cb.checked = !cb.checked; mensaje('No se pudo actualizar.', true); });
      });
      td(cb);
      var acc = document.createElement('div'); acc.className = 'acc';
      var ed = document.createElement('button'); ed.type = 'button'; ed.className = 'enlace-boton'; ed.textContent = 'Editar'; ed.setAttribute('aria-label', 'Editar ' + (x.nombre || ''));
      ed.addEventListener('click', function () { abrirFormulario(x); });
      var el = document.createElement('button'); el.type = 'button'; el.className = 'enlace-boton enlace-boton--peligro'; el.textContent = 'Eliminar'; el.setAttribute('aria-label', 'Eliminar ' + (x.nombre || ''));
      el.addEventListener('click', function () { eliminar(x); });
      acc.appendChild(ed); acc.appendChild(el); td(acc);
      tb.appendChild(tr);
    });
  }

  function eliminar(x) {
    if (!confirm('¿Eliminar «' + x.nombre + '»? Esta acción no se puede deshacer.')) return;
    db.collection(seccion).doc(x.id).delete().then(function () {
      mensaje('Eliminado');
      if (/^https:\/\/firebasestorage\.googleapis\.com/.test(x.imagen || '')) storage.refFromURL(x.imagen).delete().catch(function () {});
    }, function () { mensaje('No se pudo eliminar.', true); });
  }

  /* ---------- Formulario ---------- */
  var dlg = $('#dlg-item');
  $('#nuevo').addEventListener('click', function () { abrirFormulario(null); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  $('[data-cerrar]', dlg).addEventListener('click', function () { dlg.close(); });

  function abrirFormulario(x) {
    editando = x; archivoNuevo = null; imagenActual = (x && x.imagen) || '';
    $('#t-item').textContent = x ? 'Editar ' + x.nombre : 'Agregar a ' + TITULOS[seccion].toLowerCase();
    $('#i-nombre').value = x ? x.nombre || '' : '';
    $('#i-desc').value = x ? x.descripcion || '' : '';
    $('#i-precio').value = x ? x.precio : '';
    $('#i-orden').value = x && x.orden != null ? x.orden : '';
    $('#i-vigencia').value = x ? x.vigencia || '' : '';
    $('#i-agotado').checked = !!(x && x.agotado);
    $('#i-en-nombre').value = x && x.en ? x.en.nombre || '' : '';
    $('#i-en-desc').value = x && x.en ? x.en.descripcion || '' : '';
    $$('input[name="etq"]').forEach(function (c) { c.checked = !!(x && (x.etiquetas || []).indexOf(c.value) !== -1); });
    $('#f-etiquetas').hidden = seccion !== 'menu-pizzas';
    $('#f-vigencia').hidden = seccion !== 'promociones';
    $('#i-imagen').value = '';
    var pv = $('#i-previa'); pv.hidden = !/^https:\/\//.test(imagenActual); if (!pv.hidden) pv.src = imagenActual;
    $('#item-error').hidden = true;
    dlg.showModal();
  }

  $('#i-imagen').addEventListener('change', function (e) {
    var f = e.target.files[0], err = $('#item-error'); err.hidden = true;
    if (!f) { archivoNuevo = null; return; }
    if (['image/jpeg', 'image/png', 'image/webp'].indexOf(f.type) === -1) { err.textContent = 'La foto debe ser JPG, PNG o WebP.'; err.hidden = false; e.target.value = ''; return; }
    if (f.size > 10 * 1024 * 1024) { err.textContent = 'La foto pesa más de 10 MB.'; err.hidden = false; e.target.value = ''; return; }
    archivoNuevo = f;
    var pv = $('#i-previa'); pv.src = URL.createObjectURL(f); pv.hidden = false;
  });

  function reducir(archivo) {
    return new Promise(function (ok, fallo) {
      var img = new Image(), url = URL.createObjectURL(archivo);
      img.onload = function () {
        var k = Math.min(1, 1200 / img.width), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : fallo(new Error('blob')); }, 'image/webp', 0.82);
      };
      img.onerror = function () { fallo(new Error('imagen')); };
      img.src = url;
    });
  }

  $('#form-item').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#item-error'); err.hidden = true;
    var nombre = limpiar($('#i-nombre').value, 80), precio = Number($('#i-precio').value);
    if (nombre.length < 2) { err.textContent = 'Escribe el nombre.'; err.hidden = false; $('#i-nombre').focus(); return; }
    if (!(precio >= 0) || $('#i-precio').value === '') { err.textContent = 'Escribe un precio válido.'; err.hidden = false; $('#i-precio').focus(); return; }
    var datos = {
      nombre: nombre, descripcion: limpiar($('#i-desc').value, 200), precio: precio,
      agotado: $('#i-agotado').checked, imagen: imagenActual
    };
    var orden = $('#i-orden').value; if (orden !== '') datos.orden = Number(orden); else if (editando) datos.orden = firebase.firestore.FieldValue.delete();
    if (seccion === 'menu-pizzas') datos.etiquetas = $$('input[name="etq"]:checked').map(function (c) { return c.value; });
    if (seccion === 'promociones') datos.vigencia = limpiar($('#i-vigencia').value, 60);
    var en = { nombre: limpiar($('#i-en-nombre').value, 80), descripcion: limpiar($('#i-en-desc').value, 200) };
    if (en.nombre || en.descripcion) datos.en = en; else if (editando) datos.en = firebase.firestore.FieldValue.delete();

    var btn = $('#guardar'); btn.disabled = true; btn.textContent = 'Guardando…';
    var subida = archivoNuevo ? reducir(archivoNuevo).then(function (blob) {
      var ref = storage.ref('menu/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.webp');
      return ref.put(blob, { contentType: 'image/webp' }).then(function () { return ref.getDownloadURL(); });
    }).then(function (url) { datos.imagen = url; }) : Promise.resolve();

    subida.then(function () {
      var col = db.collection(seccion);
      return editando ? col.doc(editando.id).update(datos) : col.add(datos);
    }).then(function () {
      if (archivoNuevo && editando && /^https:\/\/firebasestorage\.googleapis\.com/.test(imagenActual)) storage.refFromURL(imagenActual).delete().catch(function () {});
      dlg.close(); mensaje('Guardado');
    }).catch(function () {
      err.textContent = 'No se pudo guardar. Revisa tu conexión y los permisos.'; err.hidden = false;
    }).then(function () { btn.disabled = false; btn.textContent = 'Guardar'; });
  });

  /* ---------- Reseñas ---------- */
  function escucharResenas() {
    desuscribirRes = db.collection('resenas').onSnapshot(function (snap) {
      var lista = [];
      snap.forEach(function (d) { lista.push(Object.assign({ id: d.id }, d.data())); });
      lista.sort(function (a, b) { return (a.aprobada === true) - (b.aprobada === true) || ((b.creada && b.creada.seconds) || 0) - ((a.creada && a.creada.seconds) || 0); });
      var ul = $('#lista-resenas'); ul.innerHTML = '';
      $('#vacio-res').hidden = lista.length > 0;
      lista.forEach(function (r) {
        var li = document.createElement('li');
        var meta = document.createElement('div'); meta.className = 'meta';
        var chip = document.createElement('span'); chip.className = 'estado-chip' + (r.aprobada ? ' estado-chip--ok' : ''); chip.textContent = r.aprobada ? 'Publicada' : 'Pendiente';
        meta.appendChild(chip);
        meta.appendChild(document.createTextNode(' ' + (r.nombre || '') + ' · ' + (r.estrellas || 0) + ' de 5' + (r.creada && r.creada.seconds ? ' · ' + new Date(r.creada.seconds * 1000).toLocaleDateString('es-CO') : '')));
        var p = document.createElement('p'); p.textContent = r.comentario || '';
        var acc = document.createElement('div'); acc.className = 'acc';
        var a = document.createElement('button'); a.type = 'button'; a.className = 'enlace-boton'; a.textContent = r.aprobada ? 'Ocultar' : 'Publicar';
        a.addEventListener('click', function () { db.collection('resenas').doc(r.id).update({ aprobada: !r.aprobada }).then(function () { mensaje(r.aprobada ? 'Reseña oculta' : 'Reseña publicada'); }, function () { mensaje('No se pudo actualizar.', true); }); });
        var d = document.createElement('button'); d.type = 'button'; d.className = 'enlace-boton enlace-boton--peligro'; d.textContent = 'Eliminar';
        d.addEventListener('click', function () { if (confirm('¿Eliminar esta reseña?')) db.collection('resenas').doc(r.id).delete().then(function () { mensaje('Eliminada'); }, function () { mensaje('No se pudo eliminar.', true); }); });
        acc.appendChild(a); acc.appendChild(d);
        li.appendChild(meta); li.appendChild(p); li.appendChild(acc); ul.appendChild(li);
      });
    }, function () { mensaje('No se pudieron leer las reseñas.', true); });
  }
})();
