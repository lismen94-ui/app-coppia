// =========================================================
// SWIPE: far scorrere col dito
// Un unico "aiutante" che serve sia per le carte sia per la guida.
// Usa i pointer events: funzionano con il dito sul telefono
// e con il mouse sul computer, con lo stesso codice.
// =========================================================

/**
 * Rende un elemento "trascinabile" a destra e a sinistra.
 *
 * @param {HTMLElement} element - l'elemento da trascinare (la carta, la scheda della guida…)
 * @param {object} options
 *   - onSwipeLeft: funzione da chiamare quando si fa scorrere verso sinistra
 *   - onSwipeRight: funzione da chiamare quando si fa scorrere verso destra
 *   - canSwipeLeft / canSwipeRight: funzioni che dicono se in questo momento
 *     quella direzione è permessa (true/false)
 *   - thresholdRatio: quanta parte dello schermo bisogna percorrere (es. 1/3)
 *   - tilt: true = mentre si trascina, l'elemento si inclina un poco (come una carta vera)
 */
function attachSwipe(element, options) {
  // Dove è cominciato il tocco, e di quanto ci siamo spostati
  let startX = 0;
  let startY = 0;
  let deltaX = 0;
  let isPointerDown = false;
  let isDragging = false;

  // Serve per ignorare il "click" che il telefono manda subito dopo un trascinamento
  let justDragged = false;

  // Sotto questa distanza (in pixel) è ancora un tocco, non un trascinamento
  const DRAG_START_DISTANCE = 12;

  element.addEventListener("pointerdown", function (event) {
    // Se si tocca un pulsante (i cuori, "Scopri"…) lasciamo fare al pulsante
    if (event.target.closest("button")) {
      return;
    }
    isPointerDown = true;
    isDragging = false;
    startX = event.clientX;
    startY = event.clientY;
    deltaX = 0;
  });

  element.addEventListener("pointermove", function (event) {
    if (!isPointerDown) {
      return;
    }
    deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;

    // Il trascinamento comincia solo se il dito va più di lato che in su/giù:
    // così chi vuole scorrere la pagina in verticale non sposta la carta per sbaglio
    if (!isDragging) {
      const isHorizontal = Math.abs(deltaX) > DRAG_START_DISTANCE && Math.abs(deltaX) > Math.abs(deltaY);
      if (!isHorizontal) {
        return;
      }
      isDragging = true;
      // Se c'era un fumetto di spiegazione aperto, lo chiudiamo (sta in ui.js)
      if (typeof hideTooltip === "function") {
        hideTooltip();
      }
      // "Catturare" il puntatore: continuiamo a ricevere i movimenti anche se il dito esce dall'elemento
      element.setPointerCapture(event.pointerId);
      element.style.transition = "none";
    }

    // Se quella direzione non è permessa, l'elemento si muove poco (come un elastico)
    let shownDelta = deltaX;
    const goingLeft = deltaX < 0;
    const allowed = goingLeft ? options.canSwipeLeft() : options.canSwipeRight();
    if (!allowed) {
      shownDelta = deltaX * 0.2;
    }
    moveElement(shownDelta);
  });

  /**
   * Fine del tocco: se si è andati abbastanza lontano, l'elemento esce dallo schermo
   * e parte l'azione; altrimenti torna al suo posto.
   */
  function onPointerEnd() {
    if (!isPointerDown) {
      return;
    }
    isPointerDown = false;
    if (!isDragging) {
      return;
    }
    isDragging = false;
    justDragged = true;
    setTimeout(function () {
      justDragged = false;
    }, 50);

    const threshold = window.innerWidth * options.thresholdRatio;
    const goingLeft = deltaX < 0;
    const allowed = goingLeft ? options.canSwipeLeft() : options.canSwipeRight();

    if (Math.abs(deltaX) >= threshold && allowed) {
      // L'elemento vola fuori dallo schermo, poi parte l'azione
      element.style.transition = "transform 0.22s ease-in, opacity 0.22s ease-in";
      moveElement(goingLeft ? -window.innerWidth : window.innerWidth);
      element.style.opacity = "0";
      setTimeout(function () {
        resetElement();
        if (goingLeft) {
          options.onSwipeLeft();
        } else {
          options.onSwipeRight();
        }
      }, 220);
    } else {
      // Non abbastanza: torna al suo posto, morbido
      element.style.transition = "transform 0.25s ease-out";
      moveElement(0);
    }
  }

  element.addEventListener("pointerup", onPointerEnd);
  element.addEventListener("pointercancel", onPointerEnd);

  // Dopo un trascinamento il telefono manda anche un "click": lo fermiamo,
  // altrimenti si aprirebbero i fumetti di spiegazione per sbaglio
  element.addEventListener("click", function (event) {
    if (justDragged) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);

  /**
   * Sposta l'elemento di tot pixel (e, se richiesto, lo inclina un poco).
   * @param {number} pixels
   */
  function moveElement(pixels) {
    const rotation = options.tilt ? pixels / 25 : 0;
    element.style.transform = "translateX(" + pixels + "px) rotate(" + rotation + "deg)";
  }

  /**
   * Rimette l'elemento al suo posto, senza animazione,
   * e lo fa ricomparire con una piccola dissolvenza.
   */
  function resetElement() {
    element.style.transition = "none";
    element.style.transform = "";
    element.style.opacity = "0";
    // requestAnimationFrame: aspettiamo che il telefono abbia ridisegnato la pagina,
    // poi facciamo riapparire l'elemento con calma
    requestAnimationFrame(function () {
      element.style.transition = "opacity 0.25s ease-out";
      element.style.opacity = "1";
    });
  }
}
