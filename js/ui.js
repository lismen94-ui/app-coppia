// =========================================================
// ui.js — come si disegnano le cose sullo schermo
// Qui non c'è logica di gioco: solo "prendo una carta e la mostro".
// =========================================================

// I cuori. Il carattere invisibile \uFE0E dice al telefono: "disegnalo come testo,
// non come emoji". Senza, alcuni Android lo mostrano sempre rosso, ignorando il colore.
const HEART_FULL = "♥\uFE0E";
const HEART_EMPTY = "♡\uFE0E";

// Le scritte sotto le domande (e il riscaldamento).
// Regola del gioco: chi tiene il telefono LEGGE la carta ad alta voce all'altro.
// La chiave (self, together, guessOther) è quella scritta nei file JSON.
const MODE_LABELS = {
  // Etichette corte (una riga): i dettagli li spiegano i pop-up e la guida
  self: t("🗣️ Leggila all'altra persona"),
  together: t("🤝 Rispondete a turno"),
  guessOther: t("🔮 Fai indovinare la tua risposta"),
};

// Le carte bonus invece sono azioni per chi tiene il telefono
const BONUS_MODE_LABELS = {
  self: t("🎯 Tocca a te"),
  together: "🤝 Insieme",
  guessOther: "🤝 Insieme",
};

// Il nome di ogni intensità, scritto piccolo in alto a destra sulla carta
const INTENSITY_NAMES = {
  1: t("leggera"),
  2: t("media"),
  3: t("intensa"),
};

/**
 * Trasforma l'intensità (1, 2, 3) in una parola: leggera, media, intensa.
 * @param {number} intensity
 * @returns {string}
 */
function formatIntensity(intensity) {
  return INTENSITY_NAMES[intensity];
}

/**
 * Disegna la luna dietro la carta.
 * 1 = falce sottile, 2 = mezza luna, 3 = luna piena. 0 = niente luna.
 * Il disegno è un SVG (un'immagine fatta di forme) scritto come testo.
 * @param {number} intensity
 */
function drawCardMoon(intensity) {
  const moonBox = document.getElementById("cardMoon");
  moonBox.className = "cardMoon";

  if (intensity === 0) {
    moonBox.innerHTML = "";
    return;
  }
  moonBox.classList.add("cardMoon--phase" + intensity);

  moonBox.innerHTML = createMoonSvg(intensity);
}

/**
 * Crea il disegno della luna come testo SVG (serve sia alla carta sia alla guida).
 * Colore avorio a tinta unita: niente sfumature o "maschere" collegate con url(#nome),
 * perché su alcuni telefoni non vengono disegnate e resterebbe solo il contorno.
 * @param {number} intensity - 1 falce, 2 mezza luna, 3 luna piena
 * @returns {string}
 */
function createMoonSvg(intensity) {
  const moonColor = "#f6ead4";

  let shape = "";
  if (intensity === 1) {
    // Falce: l'arco esterno del cerchio, poi un arco più largo che torna su
    shape = '<path d="M150 30 A120 120 0 0 1 150 270 A150 150 0 0 0 150 30 Z" fill="' + moonColor + '"/>';
  } else if (intensity === 2) {
    // Mezzo cerchio: un arco da sopra a sotto, chiuso con una linea dritta
    shape = '<path d="M150 30 A120 120 0 0 1 150 270 Z" fill="' + moonColor + '"/>';
  } else {
    shape = '<circle cx="150" cy="150" r="120" fill="' + moonColor + '"/>';
  }

  // Il contorno appena visibile del disco intero: si intuisce la luna anche quando è falce
  const outline = '<circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,245,225,0.18)" stroke-width="2"/>';

  return '<svg viewBox="0 0 300 300">' + outline + shape + "</svg>";
}

/**
 * Sceglie la scritta in alto a sinistra sulla carta.
 * @param {object} card
 * @param {string} kind - "warmup" o "question"
 * @returns {string}
 */
function getCardHeaderLabel(card, kind) {
  if (kind === "warmup") {
    // Es. "Riscaldamento · 1 di 3": si capisce quanto manca all'inizio vero
    return t("Riscaldamento · ") + (evening.warmupsDone + 1) + t(" di ") + WARMUP_CARDS_PER_EVENING;
  }
  if (kind === "bonus") {
    return card.type === "calm" ? t("🌙 Un momento di calma") : t("☀️ Un respiro");
  }
  if (card.isFinal) {
    return t("✨ Carta finale");
  }
  return LEVEL_NAMES[card.level];
}

/**
 * Mostra una carta sullo schermo.
 * @param {object} card - una carta domanda o di riscaldamento
 * @param {string} kind - "warmup" o "question"
 */
function renderCard(card, kind, readerKey) {
  const cardElement = document.getElementById("card");

  document.getElementById("cardLevel").textContent = getCardHeaderLabel(card, kind);

  // Le carte di riscaldamento e la carta finale non mostrano l'intensità né la luna
  const showsIntensity = kind === "question" && !card.isFinal;
  document.getElementById("cardIntensity").textContent = showsIntensity
    ? formatIntensity(card.intensity)
    : "";
  drawCardMoon(showsIntensity ? card.intensity : 0);

  // textContent (e non innerHTML) inserisce il testo così com'è:
  // è più sicuro, perché non interpreta eventuali simboli come codice HTML.
  document.getElementById("cardText").textContent = card.text;
  // Chi legge e chi risponde, con i nomi nei vostri colori
  renderWhoDoesWhat(card, kind, readerKey);

  // Se si risponde insieme, la carta prende i colori di entrambi.
  // classList.toggle(classe, condizione) aggiunge la classe se la condizione è vera,
  // e la toglie se è falsa: una riga invece di un if/else.
  cardElement.classList.toggle("card--together", card.mode === "together");

  // Le carte bonus hanno un aspetto un po' diverso: sono una pausa, non una domanda
  cardElement.classList.toggle("card--bonus", kind === "bonus");

  // Ogni volta che si disegna una carta si toglie l'aspetto "rivista":
  // lo rimette showReviewCard() quando serve
  cardElement.classList.remove("card--review");

  // Le carte intense arrivano coperte, con l'avvertimento
  const isIntense = showsIntensity && card.intensity === 3;
  setCardCovered(isIntense);

  // I cuori ci sono solo sulle domande (non sul riscaldamento)
  document.getElementById("cardHearts").hidden = kind !== "question";
  updateHearts(card);
}

/**
 * Disegna i due cuori della carta: pieno (♥) se è tra le preferite
 * di quel giocatore, vuoto (♡) se no. Ognuno nel colore del suo giocatore.
 * @param {object} card
 */
function updateHearts(card) {
  drawHeart("heartFirst", card.id, "first");
  drawHeart("heartSecond", card.id, "second");
}

/**
 * Scrive sulla carta chi legge e chi risponde, per esempio
 * "Giulia legge · Marco risponde", con i nomi nei rispettivi colori.
 * Usiamo textContent e non innerHTML: i nomi li scrive l'utente,
 * e così qualsiasi carattere viene mostrato come semplice testo.
 * @param {object} card
 * @param {string} kind - "warmup", "question" o "bonus"
 * @param {string} readerKey - chi legge: "first" o "second"
 */
function renderWhoDoesWhat(card, kind, readerKey) {
  const line = document.getElementById("cardMode");
  line.innerHTML = "";
  const otherKey = readerKey === "first" ? "second" : "first";

  // Un pezzo di frase: il nome colorato
  function addName(playerKey) {
    const name = document.createElement("span");
    name.className = "modeName";
    name.textContent = getPlayerName(playerKey); // sta in script.js
    name.style.color = findColorById(players[playerKey]).hex;
    line.appendChild(name);
  }
  // Un pezzo di frase: testo normale
  function addText(text) {
    line.appendChild(document.createTextNode(text));
  }

  if (kind === "bonus") {
    if (card.mode === "self") {
      // L'ordine delle parole cambia con la lingua: "Tocca a Giulia" / "Giulia's turn"
      if (currentLanguage === "en") {
        addName(readerKey);
        addText("'s turn");
      } else {
        addText("Tocca a ");
        addName(readerKey);
      }
    } else {
      addText(t("Insieme"));
    }
    return;
  }

  addName(readerKey);
  if (card.mode === "together") {
    addText(t(" legge · rispondete a turno"));
  } else if (card.mode === "guessOther") {
    addText(t(" legge · "));
    addName(otherKey);
    addText(t(" indovina"));
  } else {
    addText(t(" legge · "));
    addName(otherKey);
    addText(t(" risponde"));
  }
}

/**
 * Disegna un singolo cuore.
 * @param {string} buttonId
 * @param {string} cardId
 * @param {string} playerKey - "first" o "second"
 */
function drawHeart(buttonId, cardId, playerKey) {
  const heartButton = document.getElementById(buttonId);
  const playerColor = findColorById(players[playerKey]); // sta in script.js

  heartButton.textContent = isFavorite(cardId, playerKey) ? HEART_FULL : HEART_EMPTY;
  heartButton.style.color = playerColor.hex;
  heartButton.setAttribute("aria-label", t("Preferita di ") + getPlayerName(playerKey));
}

/**
 * Copre o scopre la carta.
 * Quando è coperta, nascondiamo anche i pulsanti di gioco:
 * prima si sceglie "Scopri" o "Mettila in sospeso".
 * @param {boolean} isCovered
 */
function setCardCovered(isCovered) {
  document.getElementById("card").classList.toggle("card--covered", isCovered);
  document.getElementById("gameActions").hidden = isCovered;
}

/**
 * Mostra la schermata dei messaggi con titolo, testo e uno o più pulsanti.
 *
 * Riceve un oggetto con le "istruzioni", per esempio:
 * {
 *   title: "Volete andare più a fondo?",
 *   text: "…",
 *   buttons: [
 *     { label: "Sì", style: "primary", onClick: function () { … } },
 *     { label: "No", style: "ghost",   onClick: function () { … } },
 *   ],
 * }
 * onClick è una funzione: la eseguiamo quando si preme quel pulsante.
 * style può essere "primary" (pieno, colorato) o "ghost" (solo testo).
 *
 * @param {object} options
 */
function showPrompt(options) {
  document.getElementById("promptTitle").textContent = options.title;
  document.getElementById("promptText").textContent = options.text;

  const buttonsContainer = document.getElementById("promptButtons");

  // Svuotiamo i pulsanti del messaggio precedente
  buttonsContainer.innerHTML = "";

  // E creiamo quelli nuovi, uno per ogni elemento dell'array "buttons"
  options.buttons.forEach(function (buttonInfo) {
    const button = document.createElement("button");
    button.className = "button button--" + buttonInfo.style;
    button.textContent = buttonInfo.label;
    button.addEventListener("click", buttonInfo.onClick);
    buttonsContainer.appendChild(button);
  });

  showScreen("screenPrompt");
}

/**
 * Mostra il pulsante "Più a fondo ↓" solo quando ha senso:
 * durante le domande (non nel riscaldamento) e se esiste un livello più profondo.
 */
function updateGoDeeperButton() {
  const isQuestion = currentCardKind === "question";
  document.getElementById("buttonGoDeeper").hidden = !(isQuestion && canGoDeeper());
}

// =========================================================
// ELENCHI
// =========================================================

/**
 * Crea il riquadro di una carta per gli elenchi.
 * @param {object} card
 * @param {string} [colorHex] - facoltativo: il colore del bordo (es. di chi l'ha messa in sospeso)
 * @returns {HTMLElement} l'elemento pronto da inserire nella pagina
 */
function createListItem(card, colorHex) {
  const item = document.createElement("article");
  item.className = "listItem";

  if (colorHex) {
    item.classList.add("listItem--colored");
    item.style.setProperty("--itemColor", colorHex);
  }

  const meta = document.createElement("p");
  meta.className = "listItemMeta";
  meta.textContent = LEVEL_NAMES[card.level] + " · " + formatIntensity(card.intensity);

  const text = document.createElement("p");
  text.className = "listItemText";
  text.textContent = card.text;

  item.appendChild(meta);
  item.appendChild(text);
  return item;
}

/**
 * Mostra un messaggio al posto dell'elenco, quando è vuoto.
 * @param {HTMLElement} container
 * @param {string} message
 */
function showEmptyMessage(container, message) {
  const emptyMessage = document.createElement("p");
  emptyMessage.className = "emptyListMessage";
  emptyMessage.textContent = message;
  container.appendChild(emptyMessage);
}

/**
 * Disegna l'elenco delle domande in sospeso.
 * @param {Function} onOpenCard - cosa fare quando si sceglie una carta (riceve la carta)
 */
function renderSkippedList(onOpenCard) {
  const container = document.getElementById("skippedList");
  container.innerHTML = "";

  if (skippedCardIds.length === 0) {
    showEmptyMessage(container, t("Nessuna domanda in sospeso."));
    return;
  }

  skippedCardIds.forEach(function (cardId) {
    const card = findQuestionById(cardId);
    if (card === undefined) {
      return; // per sicurezza: codice sconosciuto, lo saltiamo
    }

    // Il colore di chi l'ha messa in sospeso (se lo sappiamo)
    const ownerKey = skippedBy[card.id];
    const ownerColor = ownerKey ? findColorById(players[ownerKey]) : null;
    const item = createListItem(card, ownerColor ? ownerColor.hex : null);

    // Una riga che dice chi la stava leggendo
    if (ownerColor) {
      const owner = document.createElement("p");
      owner.className = "listItemMeta";
      owner.textContent = t("Messa in sospeso da ") + getPlayerName(ownerKey);
      owner.style.color = ownerColor.hex;
      item.appendChild(owner);
    }

    const openButton = document.createElement("button");
    openButton.className = "button button--outline listItemAction";
    openButton.textContent = t("Rispondiamo adesso");
    openButton.addEventListener("click", function () {
      onOpenCard(card);
    });

    item.appendChild(openButton);
    container.appendChild(item);
  });
}

/**
 * Disegna l'elenco delle preferite, secondo il filtro scelto.
 * @param {string} filter - "first", "second" o "all"
 */
function renderFavoritesList(filter) {
  // Etichette dei filtri: i nomi dei colori dei giocatori
  document.getElementById("filterFirst").textContent = HEART_FULL + " " + getPlayerName("first");
  document.getElementById("filterSecond").textContent = HEART_FULL + " " + getPlayerName("second");

  // Evidenziamo il filtro attivo
  document.querySelectorAll(".filterButton").forEach(function (button) {
    button.classList.toggle("filterButton--active", button.dataset.filter === filter);
  });

  const container = document.getElementById("favoritesList");
  container.innerHTML = "";

  const cards = getFavoriteCards(filter);

  if (cards.length === 0) {
    showEmptyMessage(container, t("Ancora nessuna carta con il cuore qui."));
    return;
  }

  cards.forEach(function (card) {
    const item = createListItem(card);

    // Sotto il testo, i cuori di chi l'ha scelta
    const hearts = document.createElement("p");
    hearts.className = "listItemMeta";
    ["first", "second"].forEach(function (playerKey) {
      if (isFavorite(card.id, playerKey)) {
        const heart = document.createElement("span");
        heart.textContent = HEART_FULL + " ";
        heart.style.color = findColorById(players[playerKey]).hex;
        hearts.appendChild(heart);
      }
    });

    item.appendChild(hearts);
    container.appendChild(item);
  });
}

/**
 * Scrive sulla home a che punto è il viaggio.
 */
function updateJourneyStatus() {
  const label = document.getElementById("journeyStatus");

  if (usedCardIds.length === 0) {
    label.textContent = "";
    return;
  }

  const progress = getJourneyProgress();
  label.textContent =
    t("Siete in ") + LEVEL_NAMES[currentLevel] +
    " · " + progress.played + t(" domande su ") + progress.total;
}

// =========================================================
// GUIDA "COME SI GIOCA"
// 5 schede, ognuna con un disegno e poche frasi brevi.
// Il disegno lo crea la funzione indicata in "visual" (vedi più sotto).
// Il testo è HTML scritto da noi: <b> serve per le parole importanti.
// =========================================================
const TUTORIAL_STEPS = [
  {
    title: t("Come si gioca"),
    visual: "players",
    html:
      t("Un solo telefono per due.<br><br>") +
      t("Chi lo tiene in mano <b>legge la domanda ad alta voce</b>. ") +
      t("L'altra persona <b>risponde</b>.<br><br>") +
      t("Poi il telefono passa di mano."),
  },
  {
    title: t("Com'è fatta una carta"),
    visual: "card",
    html: "",
  },
  {
    title: t("La luna dietro la carta"),
    visual: "moons",
    html:
      t("Le carte <b>intense</b> arrivano girate.<br>") +
      t("Decidete voi se scoprirle o metterle da parte.<br><br>") +
      t("<b>Nessuna domanda è obbligatoria.</b>"),
  },
  {
    title: t("Andare avanti"),
    visual: "controls",
    html: "",
  },
  {
    title: t("Una serata"),
    visual: "evening",
    html: t("Circa <b>30–45 minuti</b>.<br>Potete fermarvi quando volete."),
  },
];

// La prima volta si vedono tutte e 5, senza poterle saltare
const INTRO_STEP_COUNT = TUTORIAL_STEPS.length;

/**
 * Prende i colori da mostrare negli esempi della guida:
 * quelli scelti dai giocatori, oppure salvia e orchidea se non li hanno ancora scelti.
 * @returns {object} { first: {name, hex}, second: {name, hex} }
 */
function getTutorialColors() {
  if (players.first !== null && players.second !== null) {
    return { first: findColorById(players.first), second: findColorById(players.second) };
  }
  return {
    first: findColorById("sage"),
    second: findColorById("orchid"),
  };
}

/**
 * Un numerino rosa nel cerchio (per collegare il disegno alla legenda).
 * @param {string} label - "1", "2"…
 * @param {string} extraClass - una classe in più per posizionarlo
 * @returns {string}
 */
/**
 * Rende "innocuo" un testo scritto dall'utente prima di metterlo in un HTML:
 * per esempio "<" diventa "&lt;", così non viene interpretato come codice.
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  const box = document.createElement("div");
  box.textContent = text;
  return box.innerHTML;
}

/**
 * La riga "Salvia legge · Orchidea risponde" per gli esempi della guida.
 * @returns {string} HTML
 */
function guideWhoLine() {
  const colors = getTutorialColors();
  const firstName = players.first !== null ? getPlayerName("first") : colors.first.name;
  const secondName = players.second !== null ? getPlayerName("second") : colors.second.name;
  return (
    '<b style="color:' + colors.first.hex + '">' + escapeHtml(firstName) + t("</b> legge · ") +
    '<b style="color:' + colors.second.hex + '">' + escapeHtml(secondName) + t("</b> risponde")
  );
}

function guideBadge(label, extraClass) {
  return '<span class="guideBadge ' + (extraClass || "") + '">' + label + "</span>";
}

/**
 * Una riga della legenda: numerino + spiegazione.
 * @returns {string}
 */
function guideLegendRow(label, text) {
  return '<div class="guideLegendRow">' + guideBadge(label) + "<div>" + text + "</div></div>";
}

/**
 * Una carta in miniatura, uguale a quelle del gioco.
 * @returns {string}
 */
function guideMiniCard(hex, intensity, levelLabel, intensityLabel, modeLabel, question, badges) {
  return (
    '<div class="guideCardWrap">' +
    '<div class="guideCard" style="--guideColor:' + hex + '">' +
    '<div class="guideCardHead"><span>' + levelLabel + "</span><b>" + intensityLabel + "</b></div>" +
    '<span class="guideCardMode">' + modeLabel + "</span>" +
    '<div class="guideCardMoon guideCardMoon--phase' + intensity + '">' + createMoonSvg(intensity) + "</div>" +
    '<p class="guideCardText">' + question + "</p>" +
    '<div class="guideCardHearts">♡ ♡</div>' +
    "</div>" + (badges || "") + "</div>"
  );
}

/**
 * Crea il disegno di una scheda della guida.
 * @param {string} visual - "players", "card", "moons", "controls", "evening"
 * @returns {string} HTML
 */
function createGuideVisual(visual) {
  const colors = getTutorialColors();
  const first = colors.first.hex;
  const second = colors.second.hex;

  if (visual === "players") {
    return (
      '<div class="guidePlayers">' +
      '<div class="guidePerson"><span class="guideCircle" style="--guideColor:' + first + '">📱</span>' + t("Legge") + "</div>" +
      '<span class="guideArrow">➜</span>' +
      '<div class="guidePerson"><span class="guideCircle" style="--guideColor:' + second + '">💬</span>' + t("Risponde") + "</div>" +
      "</div>"
    );
  }

  if (visual === "card") {
    const dot = '<span class="guideColorDot" style="background:' + first + '"></span>';
    return (
      guideMiniCard(first, 2, t("Specchio").toUpperCase(), t("Media").toUpperCase(), guideWhoLine(), t("Cosa ti fa ridere di me?"),
        guideBadge("1", "guideBadge--level") + guideBadge("2", "guideBadge--depth") +
        guideBadge("3", "guideBadge--border") + guideBadge("4", "guideBadge--mode") +
        guideBadge("5", "guideBadge--hearts")) +
      '<div class="guideLegend" data-title="' + t("Legenda") + '">' +
      guideLegendRow("1", t("Il <b>livello</b> del viaggio")) +
      guideLegendRow("2", t("Quanto è <b>profonda</b> (anche la luna)")) +
      guideLegendRow("3", t("Il <b>colore</b> ") + dot + t("è di chi tiene il telefono: <b>tocca a questa persona leggere</b>")) +
      guideLegendRow("4", t("<b>Chi legge e chi risponde</b> (a volte rispondete a turno, o si prova a indovinare)")) +
      guideLegendRow("5", t("Il <b>cuore</b>: salvate le carte che vi piacciono")) +
      "</div>"
    );
  }

  if (visual === "moons") {
    const moon = function (intensity, name, note) {
      return (
        '<div class="guideMoonCol"><div class="guideMoonBig">' + createMoonSvg(intensity) + "</div>" +
        "<b>" + name + "</b><small>" + note + "</small></div>"
      );
    };
    return (
      '<div class="guideMoons">' +
      moon(1, t("Leggera"), t("per scaldarsi")) +
      moon(2, t("Media"), t("più personale")) +
      moon(3, t("Intensa"), t("arriva coperta")) +
      "</div>"
    );
  }

  if (visual === "controls") {
    return (
      '<div class="guideControls">' +
      '<div class="guideSwipeCard">' +
      guideMiniCard(first, 1, t("Specchio").toUpperCase(), t("Leggera").toUpperCase(), guideWhoLine(), t("Qual è il tuo ricordo più bello di noi?"), "") +
      '<span class="guideFinger">👆</span><span class="guideSwipeArrow">⟵</span>' +
      guideBadge("1", "guideBadge--swipe") +
      "</div>" +
      '<div class="guideFakeButtons">' +
      '<span class="guideFakeButton">' + t("Metti in sospeso") + guideBadge("3", "guideBadge--onButtonLeft") + "</span>" +
      '<span class="guideFakeButton guideFakeButton--primary">' + t("Fatto, passa") + guideBadge("2", "guideBadge--onButtonRight") + "</span>" +
      "</div>" +
      '<div class="guideFakeMore">' + t("⋯ Altro") + " " + guideBadge("4", "guideBadge--inline") + "</div>" +
      "</div>" +
      '<div class="guideLegend" data-title="' + t("Legenda") + '">' +
      guideLegendRow("1", t("<b>Scorri la carta a sinistra</b>…")) +
      guideLegendRow("2", t("…oppure tocca <b>Fatto, passa</b>: il telefono passa all'altra persona")) +
      guideLegendRow("3", t("<b>Metti in sospeso</b>: una domanda per un'altra sera")) +
      guideLegendRow("4", t("<b>Altro</b>: pausa, più a fondo, chiudere la serata")) +
      "</div>"
    );
  }

  if (visual === "evening") {
    const stage = function (icon, title, note) {
      return (
        '<div class="guideStage"><span class="guideStageIcon">' + icon + "</span>" +
        "<div><b>" + title + "</b><small>" + note + "</small></div></div>"
      );
    };
    const line = '<div class="guideStageLine"></div>';
    return (
      '<div class="guideTimeline">' +
      stage("☕", t("Riscaldamento"), t("3 carte leggere")) + line +
      stage("🌗", t("Come vi sentite?"), t("scegliete insieme quanto andare a fondo")) + line +
      stage("💬", t("Le domande"), t("10 carte: salgono piano e poi scendono")) + line +
      stage("🌙", t("Buonanotte"), t("un piccolo saluto per chiudere")) +
      "</div>"
    );
  }
  return "";
}

/**
 * Disegna una scheda della guida.
 * @param {number} stepIndex - quale scheda di TUTORIAL_STEPS (0 = la prima)
 * @param {number} position - a che punto della guida aperta siamo (0 = la prima)
 * @param {number} totalSteps - quante schede ha la guida aperta
 * @param {string} lastButtonLabel - la scritta del pulsante nell'ultima scheda
 * @param {boolean} canSkip - true = si vede "Salta la spiegazione"
 */
function renderTutorialStep(stepIndex, position, totalSteps, lastButtonLabel, canSkip) {
  const step = TUTORIAL_STEPS[stepIndex];
  const isFirst = position === 0;
  const isLast = position === totalSteps - 1;

  document.getElementById("tutorialCounter").textContent =
    (position + 1) + t(" di ") + totalSteps;
  document.getElementById("tutorialTitle").textContent = step.title;

  // Il disegno e il testo (HTML scritto da noi, nessun testo arriva dall'esterno)
  document.getElementById("tutorialVisual").innerHTML = createGuideVisual(step.visual);
  document.getElementById("tutorialText").innerHTML = step.html;

  // I puntini: uno per scheda, quello attuale acceso
  const dots = document.getElementById("tutorialDots");
  dots.innerHTML = "";
  for (let index = 0; index < totalSteps; index = index + 1) {
    const dot = document.createElement("span");
    dot.className = "tutorialDot";
    if (index === position) {
      dot.classList.add("tutorialDot--active");
    }
    dots.appendChild(dot);
  }

  // "Indietro" non serve sulla prima scheda; "Salta" non serve sull'ultima.
  // visibility (e non hidden) per non far spostare l'altro pulsante.
  document.getElementById("tutorialBack").style.visibility = isFirst ? "hidden" : "visible";
  document.getElementById("tutorialSkip").style.visibility =
    (isLast || !canSkip) ? "hidden" : "visible";
  document.getElementById("tutorialNext").textContent = isLast ? lastButtonLabel : t("Avanti");

  // Ogni scheda riparte dall'alto (su telefoni piccoli la pagina può scorrere)
  window.scrollTo(0, 0);
}

// =========================================================
// FUMETTI DI SPIEGAZIONE (a richiesta)
// Toccando una scritta sulla carta compare un piccolo fumetto con una frase.
// Niente si apre da solo: la spiegazione arriva solo quando la chiedete voi.
// =========================================================

// Cosa dicono i fumetti per ogni modalità (la chiave è quella dei file JSON)
const MODE_EXPLANATIONS = {
  self: t("Leggi la domanda ad alta voce: risponde l'altra persona. Poi «Fatto, passa»."),
  together: t("Leggi la domanda: poi rispondete a turno, una persona alla volta."),
  guessOther: t("Leggi la domanda: l'altra persona prova a indovinare cosa risponderesti tu. Poi le dici se ci ha preso."),
};

const BONUS_MODE_EXPLANATIONS = {
  self: t("Questa la fa chi tiene il telefono."),
  together: t("Questa la fate insieme."),
  guessOther: t("Questa la fate insieme."),
};

// Una frase per livello, per il fumetto sul nome del livello
const LEVEL_SHORT_EXPLANATIONS = {
  1: t("Specchio, il primo livello: come ti vedo, come mi vedi."),
  2: t("Radici, il secondo livello: sogni, paure, cose non dette."),
  3: t("Rifugio, il terzo livello: sentirsi al sicuro, prendersi cura a vicenda."),
};

// Per far sparire il fumetto da solo dopo qualche secondo
let tooltipTimer = null;

/**
 * Sceglie la frase del fumetto per una parte della carta.
 * @param {string} part - "level", "intensity" o "mode"
 * @param {object} card - la carta mostrata
 * @param {string} kind - "warmup", "question" o "bonus"
 * @returns {string}
 */
function getExplanation(part, card, kind) {
  if (part === "intensity") {
    return t("La luna dietro la carta dice quanto va a fondo la domanda: falce = leggera, mezza luna = più personale, luna piena = intensa.");
  }

  if (part === "mode") {
    return kind === "bonus" ? BONUS_MODE_EXPLANATIONS[card.mode] : MODE_EXPLANATIONS[card.mode];
  }

  // part === "level": dipende dal tipo di carta
  if (kind === "warmup") {
    return t("Riscaldamento: 3 carte leggere per arrivare alla serata e raccontarvi la giornata.");
  }
  if (kind === "bonus") {
    return t("Una pausa: un gesto o un respiro, per restare in contatto. Fatela o saltatela, come vi va.");
  }
  if (card.isFinal) {
    return t("L'ultima carta del viaggio.");
  }
  return LEVEL_SHORT_EXPLANATIONS[card.level];
}

/**
 * Mostra il fumetto appena sotto un elemento.
 * @param {HTMLElement} element - la scritta toccata
 * @param {string} text - la spiegazione
 */
function showTooltip(element, text) {
  const tooltip = document.getElementById("tooltip");
  document.getElementById("tooltipText").textContent = text;
  tooltip.hidden = false;

  // getBoundingClientRect() dice dove si trova l'elemento sullo schermo:
  // mettiamo il fumetto 10 pixel più sotto, centrato e senza uscire dai bordi.
  const box = element.getBoundingClientRect();
  const tooltipWidth = tooltip.offsetWidth;
  const left = Math.min(
    Math.max(12, box.left + box.width / 2 - tooltipWidth / 2),
    window.innerWidth - tooltipWidth - 12
  );
  tooltip.style.left = left + "px";
  tooltip.style.top = (box.bottom + 10) + "px";

  // Sparisce da solo dopo 5 secondi (se ne apriamo un altro, ricominciamo il conto)
  clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(hideTooltip, 5000);
}

function hideTooltip() {
  document.getElementById("tooltip").hidden = true;
}

// =========================================================
// A CHE PUNTO DELLA SERATA
// Una fila di puntini in alto: uno per ogni carta della serata.
// Quelli già giocati sono più chiari, quello di adesso ha il colore di chi legge.
// =========================================================

/**
 * Disegna i puntini della serata.
 * Serata normale: 3 di riscaldamento + 10 domande = 13 puntini.
 * Dopo "Continuiamo": un nuovo giro più corto (7 puntini).
 */
function renderEveningProgress() {
  const container = document.getElementById("eveningProgress");
  container.innerHTML = "";

  // Solo durante la serata (non quando si riapre una carta in sospeso)
  if (currentCardSource !== "evening") {
    return;
  }

  let totalDots;
  let doneDots;
  if (evening.isContinuation) {
    totalDots = getSegmentLength();
    doneDots = evening.questionsDone - evening.segmentStart;
  } else {
    totalDots = WARMUP_CARDS_PER_EVENING + getSegmentLength();
    doneDots = evening.warmupsDone + evening.questionsDone;
  }

  // Durante una carta bonus nessun puntino è "quello di adesso": è una pausa
  const isOnRegularCard = currentCardKind !== "bonus";

  for (let index = 0; index < totalDots; index = index + 1) {
    const dot = document.createElement("span");
    dot.className = "progressDot";
    if (index < doneDots) {
      dot.classList.add("progressDot--done");
    } else if (index === doneDots && isOnRegularCard) {
      dot.classList.add("progressDot--current");
    }
    container.appendChild(dot);
  }
}
