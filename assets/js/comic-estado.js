/* Índice de capítulos: con sesión y «comic» en la lista del alumno, las filas protegidas se ven igual que las gratis (clase con-acceso: mismo borde, número y color) y la etiqueta pasa a «✓ Alumnos · entrar». Sin acceso se mantienen grises con «🔒 Alumnos». El acceso real lo da el módulo. */
(function () {
  function pintar() {
    var A = window.EdisonAcceso;
    var ok = !!(A && A.tieneSitio && A.tieneSitio('comic') === true);
    document.querySelectorAll('.cap-fila').forEach(function (fila) {
      var e = fila.querySelector('.estado'); if (!e) return;
      var prot = /[🔒✓]\s*Alumnos\s*·\s*entrar/.test(e.textContent);
      if (!prot) return;
      if (ok) {
        if (e.textContent.indexOf('🔒') !== -1) e.textContent = e.textContent.replace('🔒', '✓');
        fila.classList.add('con-acceso');
      } else {
        fila.classList.remove('con-acceso');
        if (e.textContent.indexOf('✓') !== -1) e.textContent = e.textContent.replace('✓', '🔒');
      }
    });
  }
  document.addEventListener('acceso:sitios', pintar); document.addEventListener('acceso:entrada', pintar);
  document.addEventListener('DOMContentLoaded', function () { pintar(); setTimeout(pintar, 1200); setTimeout(pintar, 3500); });
  window.addEventListener('load', pintar);
})();
