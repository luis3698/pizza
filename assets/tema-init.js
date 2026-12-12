/* Se ejecuta antes de pintar: aplica el tema guardado (evita el parpadeo) y marca que hay JavaScript. */
(function () {
  var r = document.documentElement;
  r.classList.add('js');
  try {
    var t = localStorage.getItem('pizzeria-tema');
    if (t === 'horno' || t === 'harina') r.setAttribute('data-theme', t);
  } catch (e) {}
})();
