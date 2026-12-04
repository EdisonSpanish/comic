/* Índice de capítulos: con sesión y «comic» en la lista del alumno, «🔒 Alumnos · entrar» pasa a «✓ Alumnos · entrar» (sin candado). Solo cambia la etiqueta; el acceso real lo da el módulo. */
(function () {
  function pintar() {
    var A = window.EdisonAcceso; if (!A || !A.tieneSitio || A.tieneSitio('comic') !== true) return;
    document.querySelectorAll('.cap-fila .estado').forEach(function (e) {
      if (/🔒\s*Alumnos\s*·\s*entrar/.test(e.textContent)) e.textContent = e.textContent.replace('🔒', '✓');
    });
  }
  document.addEventListener('acceso:sitios', pintar); document.addEventListener('acceso:entrada', pintar);
  document.addEventListener('DOMContentLoaded', function () { pintar(); setTimeout(pintar, 1200); setTimeout(pintar, 3500); });
  window.addEventListener('load', pintar);
})();
