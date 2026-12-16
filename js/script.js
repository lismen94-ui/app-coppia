// =========================================================
// script.js — avvio dell'app e cambio delle schermate
// =========================================================

/**
 * Mostra una schermata e nasconde tutte le altre.
 * @param {string} screenId - l'id della schermata da mostrare, es. "screenGame"
 */
function showScreen(screenId) {
  // 1. Prendiamo TUTTE le schermate della pagina
  const allScreens = document.querySelectorAll(".screen");

  // 2. A ognuna togliamo la classe "attiva" (così spariscono tutte)
  allScreens.forEach(function (screen) {
    screen.classList.remove("screen--active");
  });

  // 3. Cerchiamo la schermata che vogliamo mostrare
  const targetScreen = document.getElementById(screenId);

  // Controllo di sicurezza: se l'id è scritto male, avvisiamo in console
  // invece di far "rompere" l'app in silenzio.
  if (targetScreen === null) {
    console.warn("Schermata non trovata:", screenId);
    return;
  }

  // 4. Solo a lei rimettiamo la classe "attiva"
  targetScreen.classList.add("screen--active");

  // Se c'era un fumetto di spiegazione aperto, lo chiudiamo
  hideTooltip(); // sta in ui.js

  // 5. Le schermate partono sempre dall'alto (utile per gli elenchi lunghi)
  window.scrollTo(0, 0);

  // 6. Ogni volta che si torna alla home, aggiorniamo "a che punto siete"
  if (screenId === "screenHome") {
    updateJourneyStatus(); // sta in ui.js
    updateResumeButton();
  } else {
    // Fuori dalla home il tasto "indietro" del telefono non deve chiudere l'app
    armBackGuard();
  }
}

/**
 * Collega tutti i pulsanti che hanno l'attributo data-target
 * alla schermata indicata.
 * Esempio in HTML: <button data-target="screenGame">
 */
function setupNavigationButtons() {
  // [data-target] seleziona tutti gli elementi che hanno quell'attributo
  const navigationButtons = document.querySelectorAll("[data-target]");

  navigationButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      // button.dataset.target legge il valore di data-target
      const targetScreenId = button.dataset.target;
      showScreen(targetScreenId);
    });
  });
}

// =========================================================
// COLORI DEI GIOCATORI
// =========================================================

// La palette tra cui scegliere. È un array di oggetti:
// ogni oggetto ha un codice (id), un nome da mostrare e il colore vero e proprio (hex).
// I colori sono distribuiti lungo tutta la ruota dei colori
// (rosso → giallo → verde → blu → viola), così si distinguono bene tra loro,
// pur restando morbidi sullo sfondo scuro.
const PASTEL_COLORS = [
  { id: "coral", name: t("Corallo"), hex: "#f4a9a2" },
  { id: "honey", name: t("Miele"), hex: "#f3d48c" },
  { id: "pistachio", name: t("Pistacchio"), hex: "#d0e4a2" },
  { id: "sage", name: t("Salvia"), hex: "#a9dbbc" },
  { id: "teal", name: t("Acquamarina"), hex: "#a0dade" },
  { id: "sky", name: t("Cielo"), hex: "#aac5f2" },
  { id: "lavender", name: t("Lavanda"), hex: "#c5b5f0" },
  { id: "orchid", name: t("Orchidea"), hex: "#f0b3d8" },
];

// Qui ricordiamo cosa hanno scelto i due giocatori.
// null vuol dire "non ancora scelto".
// (Nella fase 5 questi dati verranno salvati sul telefono.)
const players = {
  first: null,
  second: null,
};

// I nomi dei giocatori (facoltativi). "" = non scritto: si usa il nome del colore.
const playerNames = {
  first: "",
  second: "",
};

/**
 * Il nome da mostrare per un giocatore: quello scritto, oppure il nome del suo colore.
 * @param {string} playerKey - "first" oppure "second"
 * @returns {string} es. "Giulia" oppure "Salvia"
 */
function getPlayerName(playerKey) {
  const typedName = playerNames[playerKey].trim(); // trim() toglie gli spazi all'inizio e alla fine
  if (typedName !== "") {
    return typedName;
  }
  return findColorById(players[playerKey]).name;
}

// Di chi è il turno adesso: "first" oppure "second"
let currentPlayer = "first";

/**
 * Cerca un colore nella palette partendo dal suo id.
 * @param {string} colorId - es. "coral"
 * @returns {object} l'oggetto colore, es. { id: "coral", name: "Corallo", hex: "#ef8f84" }
 */
function findColorById(colorId) {
  return PASTEL_COLORS.find(function (color) {
    return color.id === colorId;
  });
}

/**
 * Applica i colori del turno a tutta l'app.
 * Modifica due variabili CSS: tutto ciò che le usa
 * (bordo della carta, alone, pulsante principale) si aggiorna da solo.
 * --colorCurrentPlayer → chi ha il telefono adesso
 * --colorOtherPlayer   → l'altra persona (serve per le carte "insieme")
 */
function applyTurnColors(playerKey = currentPlayer) {
  // playerKey: di chi usare il colore. Di solito chi ha il telefono adesso,
  // ma rivedendo una carta precedente usiamo il colore di chi l'aveva letta.
  const otherPlayer = playerKey === "first" ? "second" : "first";

  const currentHex = findColorById(players[playerKey]).hex;
  const otherHex = findColorById(players[otherPlayer]).hex;

  document.documentElement.style.setProperty("--colorCurrentPlayer", currentHex);
  document.documentElement.style.setProperty("--colorOtherPlayer", otherHex);
}

/**
 * Crea i pallini colorati per un giocatore.
 * @param {string} playerKey - "first" oppure "second"
 * @param {string} containerId - l'id del <div> dove mettere i pallini
 */
function renderSwatches(playerKey, containerId) {
  const container = document.getElementById(containerId);

  // Svuotiamo il contenitore, così se la funzione viene richiamata non duplica i pallini
  container.innerHTML = "";

  // Chi è l'altro giocatore? Ci serve per bloccare il colore che ha già preso.
  const otherPlayerKey = playerKey === "first" ? "second" : "first";

  PASTEL_COLORS.forEach(function (color) {
    const swatch = document.createElement("button");
    swatch.className = "swatch";
    swatch.style.backgroundColor = color.hex;
    // aria-label: il nome del colore, letto dagli screen reader per chi non vede
    swatch.setAttribute("aria-label", color.name);

    if (players[playerKey] === color.id) {
      swatch.classList.add("swatch--selected");
    }

    // Se l'altra persona ha già questo colore, il pallino non si può scegliere
    if (players[otherPlayerKey] === color.id) {
      swatch.disabled = true;
    }

    swatch.addEventListener("click", function () {
      selectColor(playerKey, color.id);
    });

    container.appendChild(swatch);
  });
}

/**
 * Ridisegna entrambe le righe di pallini e i testi sotto.
 * La chiamiamo ogni volta che una scelta cambia.
 */
function renderColorPickers() {
  renderSwatches("first", "colorPickerFirst");
  renderSwatches("second", "colorPickerSecond");

  updateChosenColorLabel("first", "chosenColorFirst");
  updateChosenColorLabel("second", "chosenColorSecond");

  // I campi dei nomi mostrano quello che era già stato scritto
  document.getElementById("nameFirst").value = playerNames.first;
  document.getElementById("nameSecond").value = playerNames.second;

  // Il pulsante "Iniziamo" si attiva solo se entrambi hanno scelto
  const startButton = document.getElementById("buttonStartEvening");
  const bothChosen = players.first !== null && players.second !== null;
  startButton.disabled = !bothChosen;
}

/**
 * Scrive sotto ai pallini il nome del colore scelto.
 */
function updateChosenColorLabel(playerKey, labelId) {
  const label = document.getElementById(labelId);

  if (players[playerKey] === null) {
    label.textContent = t("Scegli un colore");
  } else {
    label.textContent = findColorById(players[playerKey]).name;
  }
}

/**
 * Salva la scelta di un giocatore e aggiorna lo schermo.
 */
function selectColor(playerKey, colorId) {
  players[playerKey] = colorId;
  renderColorPickers();
  saveGame(); // sta in storage.js
}

// =========================================================
// TURNI E FLUSSO DELLA SERATA
// =========================================================

/**
 * Pesca la prossima carta e la mostra, con le eventuali "pause" prima:
 * - se dopo il riscaldamento non avete ancora scelto l'intensità → "Come vi sentite stasera?"
 * - se la carta è di un livello nuovo (perché il precedente è finito) → presentazione del livello
 * - se è la prima carta di Radici → "Regole del cuore"
 */
function showNextCard() {
  if (needsMoodChoice()) {
    askEveningMood();
    return;
  }

  const levelBefore = currentLevel;
  const card = drawNextCard();

  // Salviamo a ogni carta: se l'app si chiude adesso, non si perde niente
  saveGame();

  // Il livello è cambiato da solo perché le carte del precedente sono finite
  if (currentLevel !== levelBefore) {
    showLevelIntro(currentLevel, function () {
      showCardWithRulesIfNeeded(card);
    });
    return;
  }

  showCardWithRulesIfNeeded(card);
}

/**
 * Mostra la carta; se è la prima volta in Radici, prima le regole del cuore.
 * @param {object} card
 */
function showCardWithRulesIfNeeded(card) {
  if (needsHeartRules(card)) {
    heartRulesShown = true;
    saveGame();
    showPrompt({
      title: t("Regole del cuore"),
      text:
        t("Ascolta senza difenderti.\n") +
        t("Non esiste una risposta giusta.\n") +
        t("Ogni carta si può mettere in sospeso.\n") +
        t("Quello che viene detto qui, resta qui."),
      buttons: [
        { label: t("Ci siamo"), style: "primary", onClick: function () { displayCard(card); } },
      ],
    });
    return;
  }

  displayCard(card);
}

/**
 * Disegna la carta e mostra la schermata di gioco.
 * @param {object} card
 */
function displayCard(card) {
  // Le carte della serata (non le bonus) entrano nella storia, per poterle rivedere
  if (currentCardSource === "evening" && currentCardKind !== "bonus") {
    const isNewCard = addToEveningHistory(card, currentCardKind, currentPlayer);
    if (isNewCard) {
      currentCardRevealed = false;
    }
  } else if (currentCardSource === "skipped") {
    currentCardRevealed = false;
  }

  renderCard(card, currentCardKind, currentPlayer);

  // Una carta intensa già scoperta resta scoperta, anche se la ridisegniamo
  if (currentCardRevealed) {
    setCardCovered(false);
  }

  updateGoDeeperButton();
  updateGameButtons();
  updateReviewButton();
  renderEveningProgress(); // sta in ui.js
  showScreen("screenGame");

  // Salviamo la serata: se l'app si chiude adesso, si riprende da questa carta
  if (currentCardSource === "evening") {
    awaitingNextCard = false;
    updateSavedEvening();
  }

  // Una sola volta, alla primissima carta: un suggerimento discreto
  showFirstTimeTip();
}

/**
 * Le scritte dei pulsanti di gioco cambiano un po' secondo il tipo di carta:
 * - carta bonus: è una pausa → "Fatto" / "Salta"
 * - carta riaperta dalle domande in sospeso → "Fatto" / "Lasciala in sospeso"
 * - carta normale della serata → "Fatto, passa" / "Metti in sospeso"
 */
function updateGameButtons() {
  const nextButton = document.getElementById("buttonNextTurn");
  const skipButton = document.getElementById("buttonSkipCard");
  const closeButton = document.getElementById("buttonCloseEvening");
  const fromSkipped = currentCardSource === "skipped";

  if (currentCardKind === "bonus") {
    nextButton.textContent = t("Fatto");
    skipButton.textContent = t("Salta");
    closeButton.textContent = t("Chiudi la serata");
  } else if (fromSkipped) {
    nextButton.textContent = t("Fatto");
    skipButton.textContent = t("Lasciala in sospeso");
    closeButton.textContent = t("Torna all'elenco");
  } else {
    nextButton.textContent = t("Fatto, passa");
    skipButton.textContent = t("Metti in sospeso");
    closeButton.textContent = t("Chiudi la serata");
  }

  // "Più a fondo" non serve sulle carte bonus né su quelle riaperte dalle domande in sospeso
  if (currentCardKind === "bonus" || fromSkipped) {
    document.getElementById("buttonGoDeeper").hidden = true;
  }

  // La pausa serve durante la serata (non quando si riapre una carta in sospeso)
  document.getElementById("buttonPause").hidden = fromSkipped;
}

/**
 * Presentazione di un livello (con un solo pulsante per proseguire).
 * @param {number} level
 * @param {Function} onContinue - cosa fare dopo
 */
function showLevelIntro(level, onContinue) {
  showPrompt({
    title: LEVEL_NAMES[level],
    text: LEVEL_DESCRIPTIONS[level],
    buttons: [
      { label: t("Entriamo"), style: "primary", onClick: onContinue },
    ],
  });
}

// ---------------------------------------------------------
// Inizio della serata e del viaggio
// ---------------------------------------------------------

/**
 * "Iniziamo": prima del primo viaggio c'è il patto iniziale;
 * se il viaggio è finito si chiede se ricominciare; altrimenti si parte.
 */
function startEvening() {
  // Sicurezza: se le carte non sono state caricate, non si può giocare
  if (deck.questions.length === 0) {
    alert(t("Le carte non sono ancora pronte. Riprova tra un attimo."));
    return;
  }

  if (!pactAccepted) {
    showInitialPact();
    return;
  }

  if (isJourneyComplete()) {
    askToRestartJourney();
    return;
  }

  beginEvening();
}

/**
 * Azzera la serata e mostra la prima carta, con il colore del primo giocatore.
 */
function beginEvening() {
  startNewEvening();
  currentPlayer = "first";
  applyTurnColors();
  showNextCard();
}

/**
 * Il patto iniziale: da leggere e discutere insieme, una volta sola.
 */
function showInitialPact() {
  showPrompt({
    title: t("Prima di iniziare, parlatene insieme"),
    text:
      t("Perché avete voglia di fare questo viaggio, proprio adesso?\n\n") +
      t("Come sta la vostra coppia in questo periodo: serena, stanca, in difficoltà?\n\n") +
      t("C'è un argomento che per ora preferite lasciare fuori dal gioco?\n\n") +
      t("Cosa farete se una domanda fa male? (fermarvi, abbracciarvi, riprendere un'altra sera…)\n\n") +
      t("Questo gioco può aiutarvi a parlarvi, ma non sostituisce un terapeuta di coppia. ") +
      t("Se state attraversando un momento molto difficile, può essere il momento ") +
      t("di farsi accompagnare da un professionista."),
    buttons: [
      {
        label: t("Ci siamo"),
        style: "primary",
        onClick: function () {
          pactAccepted = true;
          saveGame();
          beginEvening();
        },
      },
      {
        label: t("Ne riparliamo un'altra volta"),
        style: "ghost",
        onClick: function () { showScreen("screenHome"); },
      },
    ],
  });
}

/**
 * "Come vi sentite stasera?": la coppia sceglie insieme l'intensità della serata.
 */
function askEveningMood() {
  // Una piccola funzione "fabbrica": crea la funzione da eseguire per ogni scelta,
  // così non dobbiamo scrivere tre volte lo stesso codice.
  function chooseMood(mood) {
    return function () {
      setEveningMood(mood);
      showNextCard();
    };
  }

  showPrompt({
    title: t("Come vi sentite stasera?"),
    text: t("Parlatene un attimo, e scegliete insieme."),
    buttons: [
      { label: t("🌙 Serata leggera — niente carte intense"), style: "outline", onClick: chooseMood("light") },
      { label: t("🌗 Come viene — il ritmo normale"), style: "outline", onClick: chooseMood("normal") },
      { label: t("🌕 Andiamo a fondo — più carte intense"), style: "outline", onClick: chooseMood("deep") },
    ],
  });
}

// ---------------------------------------------------------
// Durante la serata
// ---------------------------------------------------------

/**
 * "Fatto, passa": la carta è giocata e il telefono passa all'altra persona.
 * Prima della carta successiva, controlliamo se è il momento di una pausa:
 * 1. la fine della serata ("per stasera può bastare")
 * 2. la domanda "volete andare più a fondo?"
 */
function goToNextTurn() {
  // Carta riaperta dalle domande in sospeso: è fatta, si torna all'elenco
  if (currentCardSource === "skipped") {
    answerSkippedCard(currentCard.id);
    saveGame();
    openSkippedScreen();
    return;
  }

  // Carta bonus finita: si riprende la serata da dove era rimasta
  if (currentCardKind === "bonus") {
    continueAfterBonus();
    return;
  }

  // La carta finale chiude il viaggio
  if (currentCard.isFinal) {
    markCurrentCardAsUsed();
    askToRestartJourney();
    return;
  }

  // Ce lo chiediamo PRIMA di segnarla, mentre currentCard è ancora lei
  const wasIntense = isCurrentCardIntense();

  markCurrentCardAsUsed();

  // Dopo una carta intensa: una pausa di calma PRIMA di passare il telefono.
  // La fa chi ha letto la domanda, cioè chi ha appena ascoltato la risposta
  // (es. "Di' all'altro una cosa che ammiri di come ha appena risposto").
  if (wasIntense) {
    showBonusCard("calm", passPhoneAndContinue);
    return;
  }

  passPhoneAndContinue();
}

/**
 * Il telefono passa all'altra persona (cambia il colore) e la serata prosegue.
 */
function passPhoneAndContinue() {
  // Operatore ternario: "se è first, diventa second; altrimenti diventa first"
  currentPlayer = currentPlayer === "first" ? "second" : "first";
  applyTurnColors();

  // La carta è giocata: se l'app si chiude adesso, riprendendo si va avanti (non si rigioca la stessa)
  awaitingNextCard = true;
  updateSavedEvening();

  continueEveningAfterTurn();
}

/**
 * Dopo una carta giocata: è il momento di una pausa (fine serata, "più a fondo?")
 * o si pesca la carta successiva?
 */
function continueEveningAfterTurn() {
  if (isEveningLimitReached()) {
    askToEndEvening();
  } else if (shouldAskToGoDeeper()) {
    askToGoDeeper();
  } else {
    showNextCard();
  }
}

// ---------------------------------------------------------
// Carte bonus
// ---------------------------------------------------------

// Cosa fare quando la carta bonus è finita (una funzione, decisa da chi mostra la bonus)
let afterBonusAction = null;

/**
 * Mostra una carta bonus e ricorda cosa fare dopo.
 * @param {string} type - "calm" o "breath"
 * @param {Function} thenDo - la funzione da eseguire quando la bonus è finita
 */
function showBonusCard(type, thenDo) {
  afterBonusAction = thenDo;
  // Una funzione non si può salvare sul telefono: ne salviamo il "nome"
  afterBonusKey = thenDo === passPhoneAndContinue ? "passPhone" : "next";
  const bonusCard = drawBonusCard(type); // sta in gameEngine.js
  saveGame();
  displayCard(bonusCard);
}

/**
 * La carta bonus è finita (fatta o saltata): eseguiamo l'azione rimasta in attesa.
 */
function continueAfterBonus() {
  const action = afterBonusAction;
  afterBonusAction = null;
  action();
}

/**
 * "Metti in sospeso": la carta va da parte e la STESSA persona
 * riceve un'altra carta (il turno non passa).
 */
function skipCardAndDrawAgain() {
  // Carta bonus: "Salta" vuol dire semplicemente riprendere la serata
  if (currentCardKind === "bonus") {
    continueAfterBonus();
    return;
  }

  // Dalle domande in sospeso: la carta resta lì, si torna all'elenco
  if (currentCardSource === "skipped") {
    openSkippedScreen();
    return;
  }

  // Ce lo chiediamo PRIMA di metterla in sospeso
  const wasQuestion = currentCardKind === "question";

  skipCurrentCard(currentPlayer); // ricordiamo chi la stava leggendo

  // Dopo una domanda saltata: un respiro per sciogliere la tensione, poi si prosegue.
  // (Per il riscaldamento non serve: si pesca semplicemente un'altra carta.)
  if (wasQuestion) {
    showBonusCard("breath", showNextCard);
    return;
  }

  showNextCard();
}

/**
 * "Scopri": toglie la copertura alla carta intensa.
 */
function revealCard() {
  setCardCovered(false);
  currentCardRevealed = true;
  if (currentCardSource === "evening") {
    updateSavedEvening();
  }
}

// La carta intensa sullo schermo è già stata scoperta?
let currentCardRevealed = false;

// ---------------------------------------------------------
// Scendere di livello (sempre insieme)
// ---------------------------------------------------------

/**
 * La domanda che arriva da sola ogni tanto, durante la serata.
 */
function askToGoDeeper() {
  const thisLevelName = LEVEL_NAMES[currentLevel];
  const nextLevelName = LEVEL_NAMES[currentLevel + 1];

  showPrompt({
    title: t("Volete andare più a fondo?"),
    text: t("Siete in ") + thisLevelName + t(". Il prossimo livello è ") + nextLevelName + ".",
    buttons: [
      { label: t("Parliamone"), style: "primary", onClick: askConsentToGoDeeper },
      {
        label: t("Restiamo in ") + thisLevelName,
        style: "ghost",
        onClick: function () {
          stayAtCurrentLevel();
          showNextCard();
        },
      },
    ],
  });
}

/**
 * Prima di scendere: la presentazione del livello e il consenso di entrambi.
 * Si arriva qui dalla domanda automatica oppure dal pulsante "Più a fondo ↓".
 */
function askConsentToGoDeeper() {
  const thisLevelName = LEVEL_NAMES[currentLevel];
  const nextLevel = currentLevel + 1;
  const nextLevelName = LEVEL_NAMES[nextLevel];

  showPrompt({
    title: t("Prima di scendere in ") + nextLevelName,
    text:
      LEVEL_DESCRIPTIONS[nextLevel] + "\n\n" +
      t("Parlatene: è il momento giusto per voi due?\n") +
      t("Se anche solo una persona ha dei dubbi, si resta. Non è una gara."),
    buttons: [
      {
        label: t("Sì, scendiamo insieme"),
        style: "primary",
        onClick: function () {
          goDeeper();
          showNextCard();
        },
      },
      {
        label: t("Restiamo in ") + thisLevelName,
        style: "ghost",
        onClick: function () {
          stayAtCurrentLevel();
          saveGame();
          // Se la carta sullo schermo non è stata giocata, la ritroviamo lì
          displayCard(currentCard);
        },
      },
    ],
  });
}

/**
 * Il pulsante "Più a fondo ↓": la carta sullo schermo non viene giocata
 * (resta disponibile per un'altra volta) e si passa al consenso.
 */
function goDeeperFromButton() {
  askConsentToGoDeeper();
}

// ---------------------------------------------------------
// Fine della serata e del viaggio
// ---------------------------------------------------------

/**
 * "Per stasera può bastare": chiudere o continuare?
 */
function askToEndEvening() {
  showPrompt({
    title: t("Per stasera può bastare"),
    text:
      t("Avete fatto ") + getEveningCardCount() + t(" carte.\n") +
      t("Potete chiudere qui e riprendere un'altra sera, oppure continuare ancora un po'."),
    buttons: [
      { label: t("Chiudiamo qui"), style: "primary", onClick: showClosingRitual },
      {
        label: t("Continuiamo"),
        style: "ghost",
        onClick: function () {
          continueEvening();
          showNextCard();
        },
      },
    ],
  });
}

/**
 * Il rituale di chiusura: si va a dormire più vicini, non più scossi.
 */
function showClosingRitual() {
  showPrompt({
    title: t("Prima di salutarvi"),
    text:
      t("A turno, dite una cosa che avete apprezzato stasera della persona che avete accanto.\n\n") +
      t("Poi, se vi va, un abbraccio."),
    buttons: [
      {
        label: t("Buonanotte 🌙"),
        style: "primary",
        onClick: function () {
          clearSavedEvening(); // la serata è finita: non c'è niente da riprendere
          showScreen("screenHome");
        },
      },
    ],
  });
}

/**
 * "Chiudi la serata": se avete già giocato qualche carta, prima il rituale di chiusura.
 */
function closeEvening() {
  if (currentCardSource === "skipped") {
    openSkippedScreen();
    return;
  }

  if (getEveningCardCount() > 0) {
    showClosingRitual();
  } else {
    showScreen("screenHome");
  }
}

/**
 * Il mazzo è finito: ricominciare da capo o tornare alla home?
 */
function askToRestartJourney() {
  clearSavedEvening();
  showPrompt({
    title: t("Avete completato il viaggio ✨"),
    text:
      t("Avete attraversato tutte le domande.\n") +
      t("Potete ricominciare da capo: le stesse domande, tra qualche mese, possono avere risposte nuove."),
    buttons: [
      {
        label: t("Ricominciamo"),
        style: "primary",
        onClick: function () {
          restartJourney();
          showLevelIntro(currentLevel, beginEvening);
        },
      },
      { label: t("Torna alla home"), style: "ghost", onClick: function () { showScreen("screenHome"); } },
    ],
  });
}

// =========================================================
// DOMANDE IN SOSPESO E PREFERITE
// =========================================================

/**
 * Apre l'elenco delle domande in sospeso.
 */
function openSkippedScreen() {
  // Passiamo a renderSkippedList la funzione da usare quando si sceglie una carta
  renderSkippedList(openSkippedCard);
  showScreen("screenSkipped");
}

/**
 * Riapre una domanda in sospeso e la mostra come una carta normale.
 * @param {object} card
 */
function openSkippedCard(card) {
  currentCard = card;
  currentCardKind = "question";
  currentCardSource = "skipped";

  // La carta si riaccende del colore di chi l'aveva messa in sospeso:
  // è lui o lei che la rilegge all'altro
  if (skippedBy[card.id]) {
    currentPlayer = skippedBy[card.id];
  }

  applyTurnColors();
  displayCard(card);
}

// Il filtro scelto nella pagina delle preferite (si ricorda finché la pagina è aperta)
let currentFavoritesFilter = "all";

/**
 * Apre la pagina delle preferite con il filtro attuale.
 */
function openFavoritesScreen() {
  renderFavoritesList(currentFavoritesFilter);
  showScreen("screenFavorites");
}

/**
 * Tocca il cuore di un giocatore sulla carta attuale.
 * @param {string} playerKey - "first" o "second"
 */
function onHeartClick(playerKey) {
  const shownCard = getShownCard();
  toggleFavorite(shownCard.id, playerKey); // sta in storage.js (e salva)
  updateHearts(shownCard);                 // sta in ui.js
}

/**
 * La carta che si vede adesso: quella del gioco, oppure una precedente che si sta rivedendo.
 * @returns {object}
 */
function getShownCard() {
  if (reviewIndex !== null) {
    return evening.history[reviewIndex].card;
  }
  return currentCard;
}

/**
 * Le pagine "In sospeso" e "Preferite" hanno senso solo se i colori sono già stati scelti.
 * @returns {boolean}
 */
function arePlayersChosen() {
  return players.first !== null && players.second !== null;
}

// =========================================================
// GUIDA "COME SI GIOCA"
// =========================================================

// Le schede della guida aperta (i loro numeri in TUTORIAL_STEPS),
// a che punto siamo, dove tornare alla fine e se si può saltare
let tutorialStepList = [];
let tutorialStepIndex = 0;
let tutorialTotalSteps = 0;
let tutorialReturnScreen = "screenHome";
let tutorialCanSkip = true;

// Cosa fare alla fine della guida, al posto di tornare a una schermata (di solito niente)
let afterTutorialAction = null;

/**
 * Apre la guida dalla prima scheda.
 * @param {string} returnScreen - la schermata da mostrare alla fine (es. "screenSetup")
 * @param {string} mode - "full" = tutta la guida (si può saltare)
 *                        "intro" = le prime 3 schede, obbligatorie (la primissima volta)
 *                        "buttons" = solo la scheda dei pulsanti, obbligatoria
 */
function openTutorial(returnScreen, mode) {
  tutorialStepList = [];
  for (let index = 0; index < TUTORIAL_STEPS.length; index = index + 1) {
    tutorialStepList.push(index);
  }
  tutorialCanSkip = mode !== "intro";
  tutorialStepIndex = 0;
  tutorialTotalSteps = tutorialStepList.length;
  tutorialReturnScreen = returnScreen;
  showTutorialStep();
  showScreen("screenTutorial");
}

/**
 * Disegna la scheda attuale. L'ultimo pulsante cambia scritta
 * a seconda di dove si torna: "Scegliamo i colori", "Torniamo a giocare"…
 */
function showTutorialStep() {
  let lastButtonLabel = t("Ho capito");
  if (tutorialReturnScreen === "screenSetup") {
    lastButtonLabel = t("Scegliamo i colori");
  } else if (tutorialReturnScreen === "screenGame") {
    lastButtonLabel = t("Torniamo a giocare");
  } else if (afterTutorialAction !== null) {
    lastButtonLabel = t("Ho capito, iniziamo");
  }
  const stepNumber = tutorialStepList[tutorialStepIndex];
  renderTutorialStep(stepNumber, tutorialStepIndex, tutorialTotalSteps, lastButtonLabel, tutorialCanSkip); // sta in ui.js
}

/**
 * "Avanti": scheda successiva, oppure fine della guida.
 */
function nextTutorialStep() {
  const isLastStep = tutorialStepIndex === tutorialTotalSteps - 1;
  if (isLastStep) {
    closeTutorial();
    return;
  }
  tutorialStepIndex = tutorialStepIndex + 1;
  showTutorialStep();
  window.scrollTo(0, 0);
}

/**
 * "Indietro": scheda precedente.
 */
function previousTutorialStep() {
  if (tutorialStepIndex > 0) {
    tutorialStepIndex = tutorialStepIndex - 1;
    showTutorialStep();
    window.scrollTo(0, 0);
  }
}

/**
 * Fine della guida (o "Salta"): la segniamo come vista e torniamo dove serve.
 * Se si torna al gioco, la carta è ancora lì, esattamente com'era.
 */
function closeTutorial() {
  tutorialSeen = true;
  // La guida nuova (5 schede illustrate) è stata vista
  markHintAsSeen("guideV2"); // sta in storage.js
  saveGame();

  // C'è qualcosa da fare dopo la guida (per esempio iniziare la serata)?
  if (afterTutorialAction !== null) {
    const action = afterTutorialAction;
    afterTutorialAction = null;
    action();
    return;
  }
  showScreen(tutorialReturnScreen);
}

/**
 * Esce dalla guida obbligatoria senza finirla (tasto "indietro" sulla prima scheda):
 * si torna alla pagina iniziale, e la guida ricomparirà la prossima volta.
 */
function leaveTutorialWithoutFinishing() {
  afterTutorialAction = null;
  showScreen("screenHome");
}

/**
 * "Nuova serata": la primissima volta, prima la guida e poi la scelta dei colori.
 */
function onNewEveningClick() {
  setSetupMode("evening");

  // Avete già giocato, ma la guida nuova non l'avete mai vista:
  // ve la mostriamo una volta (tutta, obbligatoria), poi si prosegue
  const needsNewGuide = tutorialSeen && !seenHints.includes("guideV2");

  // Colori già scelti: si parte subito (si cambiano dalle Impostazioni)
  if (tutorialSeen && arePlayersChosen()) {
    if (needsNewGuide) {
      afterTutorialAction = startEvening;
      openTutorial("screenHome", "intro");
      return;
    }
    startEvening();
    return;
  }

  if (!tutorialSeen || needsNewGuide) {
    openTutorial("screenSetup", "intro"); // la guida completa, obbligatoria
  } else {
    showScreen("screenSetup");
  }
}

// =========================================================
// SALVARE E RIPRENDERE LA SERATA
// =========================================================

// Dopo "Fatto, passa", prima che compaia la carta successiva: true.
// Serve a sapere, riprendendo, se la carta salvata era già stata giocata.
let awaitingNextCard = false;

// Il "nome" di cosa fare dopo una carta bonus ("passPhone" o "next")
let afterBonusKey = null;

/**
 * Fotografa la serata in corso e la salva sul telefono.
 * Le carte vengono ricordate solo con il loro codice (es. "Q017"):
 * riprendendo, le ritroviamo nel mazzo con findAnyCardById().
 */
function updateSavedEvening() {
  // { ...evening } copia tutte le proprietà di evening in un oggetto nuovo
  const eveningCopy = { ...evening };
  eveningCopy.history = evening.history.map(function (entry) {
    return { cardId: entry.card.id, kind: entry.kind, player: entry.player };
  });

  savedEvening = {
    savedAt: Date.now(),
    evening: eveningCopy,
    cardId: currentCard.id,
    cardKind: currentCardKind,
    player: currentPlayer,
    revealed: currentCardRevealed,
    awaitingNextCard: awaitingNextCard,
    afterBonusKey: currentCardKind === "bonus" ? afterBonusKey : null,
  };
  saveGame();
}

/**
 * Sulla home: "Riprendi la serata" compare solo se c'è una serata da riprendere.
 * In quel caso è lui il pulsante principale, e "Nuova serata" diventa secondario.
 */
function updateResumeButton() {
  const canResume = deck.questions.length > 0 && hasResumableEvening();
  document.getElementById("buttonResumeEvening").hidden = !canResume;
  document.getElementById("buttonNewEvening").classList.toggle("button--primary", !canResume);
}

/**
 * "Riprendi la serata": ricostruisce la serata salvata e torna alla stessa carta.
 */
function resumeEvening() {
  const saved = savedEvening;

  // La storia: dai codici torniamo alle carte vere
  const history = saved.evening.history
    .map(function (entry) {
      return { card: findAnyCardById(entry.cardId), kind: entry.kind, player: entry.player };
    })
    .filter(function (entry) {
      return entry.card !== undefined;
    });

  evening = { ...saved.evening, history: history };
  currentCard = findAnyCardById(saved.cardId);
  currentCardKind = saved.cardKind;
  currentCardSource = "evening";
  currentPlayer = saved.player;
  currentCardRevealed = saved.revealed;

  // Se eravamo su una carta bonus, ricostruiamo cosa fare dopo
  if (saved.afterBonusKey === "passPhone") {
    afterBonusAction = passPhoneAndContinue;
  } else if (saved.afterBonusKey === "next") {
    afterBonusAction = showNextCard;
  }

  applyTurnColors();

  if (saved.awaitingNextCard || currentCard === undefined) {
    // La carta era già stata giocata: si va avanti
    continueEveningAfterTurn();
  } else {
    displayCard(currentCard);
  }
}

// =========================================================
// IL TASTO "INDIETRO" DEL TELEFONO
// Su Android, "indietro" in una pagina web torna alla pagina precedente:
// nella nostra app (una pagina sola) vorrebbe dire uscire.
// Trucco: aggiungiamo alla cronologia del browser un "gradino" in più
// (history.pushState). Quando si preme "indietro" si scende di quel gradino,
// il browser ce lo segnala (evento "popstate") e decidiamo noi cosa fare.
// =========================================================

/**
 * Mette il "gradino" nella cronologia, se non c'è già.
 */
function armBackGuard() {
  if (!history.state || history.state.luna !== "guard") {
    history.pushState({ luna: "guard" }, "");
  }
}

/**
 * Qual è la schermata visibile adesso?
 * @returns {string} l'id della schermata, es. "screenGame"
 */
function getActiveScreenId() {
  return document.querySelector(".screen--active").id;
}

/**
 * Si è premuto "indietro": facciamo la cosa più sensata per ogni schermata.
 */
function onBackButton() {
  const activeScreen = getActiveScreenId();

  // Se il menu "⋯" è aperto, "indietro" lo chiude e basta
  if (!document.getElementById("moreMenu").hidden) {
    closeMoreMenu();
    armBackGuard();
    return;
  }

  // Dalla home "indietro" esce davvero dall'app: non facciamo niente
  if (activeScreen === "screenHome") {
    return;
  }

  if (activeScreen === "screenGame") {
    if (reviewIndex !== null) {
      exitReview(); // stavate rivedendo una carta: si torna a quella di adesso
    } else if (currentCardSource === "skipped") {
      openSkippedScreen();
    } else {
      askToLeaveEvening();
    }
  } else if (activeScreen === "screenTutorial") {
    if (tutorialStepIndex > 0) {
      previousTutorialStep();
    } else if (!tutorialCanSkip) {
      leaveTutorialWithoutFinishing(); // la guida obbligatoria non si chiude col tasto indietro
    } else {
      closeTutorial();
    }
  } else if (activeScreen === "screenPause") {
    resumeFromPause();
  } else if (activeScreen === "screenSetup") {
    onSetupBack();
  } else if (activeScreen === "screenPrompt") {
    // Le schermate di messaggio chiedono una scelta: restiamo lì
  } else {
    showScreen("screenHome");
  }

  // Rimettiamo il "gradino" per la prossima volta
  armBackGuard();
}

/**
 * "Indietro" durante la serata: uscire o restare?
 */
function askToLeaveEvening() {
  showPrompt({
    title: t("Volete uscire dalla serata?"),
    text: t("La serata resta salvata: dalla home potete riprenderla dalla stessa carta."),
    buttons: [
      {
        label: t("Continuiamo a giocare"),
        style: "primary",
        onClick: function () { displayCard(currentCard); },
      },
      {
        label: t("Esci"),
        style: "ghost",
        onClick: function () { showScreen("screenHome"); },
      },
    ],
  });
}

// =========================================================
// SPIEGAZIONI A RICHIESTA (fumetti)
// =========================================================

/**
 * Si è toccata una scritta sulla carta: mostriamo il fumetto con la spiegazione.
 * Funziona anche sulle carte precedenti che si stanno rivedendo.
 * @param {string} part - "level", "intensity" o "mode"
 * @param {HTMLElement} element - la scritta toccata
 */
function explainCardPart(part, element) {
  const shownCard = getShownCard();
  const shownKind = reviewIndex !== null ? evening.history[reviewIndex].kind : currentCardKind;

  // Se la scritta è vuota (es. niente pallini sul riscaldamento) non c'è niente da spiegare
  if (element.textContent.trim() === "") {
    return;
  }
  showTooltip(element, getExplanation(part, shownCard, shownKind));
}

/**
 * Alla primissima carta (una volta sola) un fumetto suggerisce
 * che le scritte sulla carta si possono toccare.
 */
function showFirstTimeTip() {
  if (seenHints.includes("tapTip") || currentCardSource !== "evening") {
    return;
  }
  markHintAsSeen("tapTip"); // sta in storage.js

  // Aspettiamo un attimo che la carta sia disegnata, poi mostriamo il fumetto
  setTimeout(function () {
    showTooltip(
      document.getElementById("cardMode"),
      t("Suggerimento: toccate le scritte sulla carta per sapere cosa significano. ") +
      t("Il «?» in alto riapre la guida.")
    );
  }, 600);
}

// =========================================================
// RIVEDERE LE CARTE PRECEDENTI DELLA SERATA
// =========================================================

// Quale carta della storia si sta rivedendo (null = nessuna: si sta giocando)
let reviewIndex = null;

/**
 * Il pulsante "‹" si vede solo se c'è almeno una carta precedente da rivedere.
 */
function updateReviewButton() {
  const canReview = currentCardSource === "evening" && countPreviousCards() > 0;
  document.getElementById("buttonReview").hidden = !canReview;
}

/**
 * "‹": apre l'ultima carta precedente.
 */
function openReview() {
  if (countPreviousCards() === 0) {
    return;
  }
  reviewIndex = countPreviousCards() - 1;
  showReviewCard();
}

/**
 * Mostra la carta della storia indicata da reviewIndex,
 * nel colore di chi l'aveva letta, già scoperta, con i cuori attivi.
 */
function showReviewCard() {
  const entry = evening.history[reviewIndex];

  applyTurnColors(entry.player);
  renderCard(entry.card, entry.kind, entry.player);
  setCardCovered(false); // le carte già giocate si rileggono scoperte
  document.getElementById("card").classList.add("card--review");

  // Al posto dei comandi di gioco, la barra per muoversi tra le carte
  document.getElementById("gameControls").hidden = true;
  document.getElementById("reviewBar").hidden = false;
  document.getElementById("buttonReview").hidden = true;
  document.getElementById("buttonHelp").hidden = true;
  document.getElementById("eveningProgress").innerHTML = ""; // i puntini riguardano la carta di adesso

  document.getElementById("reviewLabel").textContent =
    t("Stasera · carta ") + (reviewIndex + 1) + t(" di ") + countPreviousCards();
  document.getElementById("reviewPrevious").disabled = reviewIndex === 0;
}

/**
 * "‹ Precedente": una carta più indietro.
 */
function reviewPreviousCard() {
  if (reviewIndex > 0) {
    reviewIndex = reviewIndex - 1;
    showReviewCard();
  }
}

/**
 * "Successiva ›": una carta più avanti; dopo l'ultima si torna al gioco.
 */
function reviewNextCard() {
  if (reviewIndex < countPreviousCards() - 1) {
    reviewIndex = reviewIndex + 1;
    showReviewCard();
  } else {
    exitReview();
  }
}

/**
 * "Torna alla carta di adesso": si riprende a giocare da dove eravate.
 */
function exitReview() {
  reviewIndex = null;
  document.getElementById("card").classList.remove("card--review");
  document.getElementById("gameControls").hidden = false;
  document.getElementById("reviewBar").hidden = true;
  document.getElementById("buttonHelp").hidden = false;

  applyTurnColors();
  displayCard(currentCard);
}

// =========================================================
// MENU "⋯ ALTRO"
// =========================================================

function openMoreMenu() {
  document.getElementById("moreMenu").hidden = false;
}

function closeMoreMenu() {
  document.getElementById("moreMenu").hidden = true;
}

// =========================================================
// PAUSA
// =========================================================

function openPause() {
  showScreen("screenPause");
}

function resumeFromPause() {
  // La carta è ancora lì, esattamente com'era
  showScreen("screenGame");
}

function endFromPause() {
  showClosingRitual();
}

// =========================================================
// IMPOSTAZIONI E COLORI
// =========================================================

// La schermata dei colori si usa in due modi:
// "evening" = prima di una serata (pulsante "Iniziamo");
// "settings" = dalle impostazioni, solo per cambiare i colori (pulsante "Salva i colori").
let setupMode = "evening";

/**
 * Prepara la schermata dei colori per uno dei due usi.
 * @param {string} mode - "evening" o "settings"
 */
function setSetupMode(mode) {
  setupMode = mode;
  document.getElementById("buttonStartEvening").textContent =
    mode === "settings" ? t("Salva i colori") : t("Iniziamo");
}

/**
 * Il pulsante principale della schermata dei colori.
 */
function onSetupConfirm() {
  if (setupMode === "settings") {
    saveGame();
    showScreen("screenSettings");
  } else {
    startEvening();
  }
}

/**
 * "Indietro" dalla schermata dei colori: torna da dove si era venuti.
 */
function onSetupBack() {
  showScreen(setupMode === "settings" ? "screenSettings" : "screenHome");
}

function openColorSettings() {
  setSetupMode("settings");
  renderColorPickers();
  showScreen("screenSetup");
}

/**
 * "Rivedi i suggerimenti": i pop-up della prima volta ricompariranno.
 */
function resetHints() {
  seenHints = [];
  saveGame();
  showPrompt({
    title: t("Fatto"),
    text: t("Il suggerimento iniziale ricomparirà alla prossima carta."),
    buttons: [
      { label: t("Ok"), style: "primary", onClick: function () { showScreen("screenSettings"); } },
    ],
  });
}

// =========================================================
// AVVIO
// Grazie a "defer" nell'HTML, quando arriviamo qui la pagina è già pronta.
// =========================================================

/**
 * Carica le carte e scrive sulla home se è andato tutto bene.
 */
async function prepareDeck() {
  const statusLabel = document.getElementById("deckStatus");

  // loadAllCards() sta in gameEngine.js
  const loadedOk = await loadAllCards();

  if (loadedOk) {
    const totalCards = deck.questions.length + deck.warmups.length + deck.bonuses.length;
    statusLabel.textContent = totalCards + t(" carte pronte");
    updateJourneyStatus(); // ora che le carte ci sono, possiamo dire a che punto siete
    updateResumeButton();  // e se c'è una serata da riprendere

    // Controllo dei dati: ci aspettiamo 50 domande per livello
    console.log(
      "Domande per livello →",
      LEVEL_NAMES[1] + ":", countQuestionsByLevel(1),
      "| " + LEVEL_NAMES[2] + ":", countQuestionsByLevel(2),
      "| " + LEVEL_NAMES[3] + ":", countQuestionsByLevel(3)
    );
  } else {
    statusLabel.textContent = t("Non riesco a caricare le carte. L'app è aperta con Live Server?");
    statusLabel.classList.add("deckStatus--error");
  }
}

/**
 * Registra il service worker, il file che fa funzionare l'app offline.
 * Il browser lo accetta solo su siti sicuri (https) o su "localhost":
 * con l'indirizzo 192.168… di Live Server non parte, ed è normale.
 */
function registerServiceWorker() {
  // "serviceWorker" in navigator → il browser sa cosa sono i service worker?
  if (!("serviceWorker" in navigator)) {
    return;
  }

  // Scriviamo nelle Impostazioni quale versione sta usando il telefono
  caches.keys().then(function (cacheNames) {
    const lunaCache = cacheNames.find(function (name) {
      return name.startsWith("luna-");
    });
    if (lunaCache) {
      document.getElementById("appVersion").textContent =
        t("Versione ") + lunaCache.replace("luna-v", "");
    }
  });

  navigator.serviceWorker.register("serviceWorker.js").catch(function (error) {
    console.info("Service worker non attivo (normale in locale):", error.message);
  });
}

// Prima di tutto, rileggiamo i dati salvati sul telefono (storage.js)
loadGame();
registerServiceWorker();

setupNavigationButtons();
renderColorPickers();
startLuna(); // prima controlla l'accesso, poi carica le carte (vedi sotto)

document.getElementById("buttonStartEvening").addEventListener("click", onSetupConfirm);
document.getElementById("buttonSetupBack").addEventListener("click", onSetupBack);
// I nomi: si salvano mentre si scrive ("input" scatta a ogni lettera)
document.getElementById("nameFirst").addEventListener("input", function (event) {
  playerNames.first = event.target.value;
  saveGame();
});
document.getElementById("nameSecond").addEventListener("input", function (event) {
  playerNames.second = event.target.value;
  saveGame();
});

// Cambia lingua: dall'italiano all'inglese e viceversa (setLanguage sta in i18n.js)
document.getElementById("settingsLanguage").addEventListener("click", function () {
  setLanguage(currentLanguage === "it" ? "en" : "it");
});

document.getElementById("buttonNextTurn").addEventListener("click", goToNextTurn);

// --- Swipe sulla carta (la funzione attachSwipe sta in js/swipe.js) ---
// Verso sinistra = "Fatto, passa" (oppure, mentre si rivede, la carta successiva).
// Verso destra = rivedere la carta precedente.
// "Metti in sospeso" resta solo un pulsante: è una scelta, non deve partire per sbaglio.

/**
 * Dice se in questo momento la carta si può far scorrere verso sinistra.
 * @returns {boolean}
 */
function canSwipeCardLeft() {
  if (!document.getElementById("moreMenu").hidden) {
    return false; // il menu "⋯ Altro" è aperto
  }
  if (reviewIndex !== null) {
    return true; // si rivede: si va alla carta successiva (o si torna al gioco)
  }
  // La carta intensa coperta non si passa col dito: prima si sceglie "Scopri" o "Mettila in sospeso"
  return !document.getElementById("gameActions").hidden;
}

/**
 * Dice se in questo momento la carta si può far scorrere verso destra.
 * @returns {boolean}
 */
function canSwipeCardRight() {
  if (!document.getElementById("moreMenu").hidden) {
    return false;
  }
  if (reviewIndex !== null) {
    return reviewIndex > 0;
  }
  return !document.getElementById("buttonReview").hidden;
}

// Per sicurezza: se il file swipe.js non si fosse caricato, l'app funziona lo stesso coi pulsanti
if (typeof attachSwipe === "function") {
  attachSwipe(document.getElementById("card"), {
    onSwipeLeft: function () {
      if (reviewIndex !== null) {
        reviewNextCard();
      } else {
        goToNextTurn();
      }
    },
    onSwipeRight: function () {
      if (reviewIndex !== null) {
        reviewPreviousCard();
      } else {
        openReview();
      }
    },
    canSwipeLeft: canSwipeCardLeft,
    canSwipeRight: canSwipeCardRight,
    thresholdRatio: 1 / 3, // un movimento deciso: almeno un terzo dello schermo
    tilt: true,
  });

  // --- Swipe sulla guida: sinistra = scheda successiva, destra = precedente ---
  attachSwipe(document.getElementById("tutorialBox"), {
    onSwipeLeft: nextTutorialStep,
    onSwipeRight: previousTutorialStep,
    canSwipeLeft: function () {
      return true;
    },
    canSwipeRight: function () {
      return tutorialStepIndex > 0;
    },
    thresholdRatio: 1 / 4,
    tilt: false,
  });
}
document.getElementById("buttonSkipCard").addEventListener("click", skipCardAndDrawAgain);
document.getElementById("buttonRevealCard").addEventListener("click", revealCard);
document.getElementById("buttonSkipCovered").addEventListener("click", skipCardAndDrawAgain);
document.getElementById("buttonGoDeeper").addEventListener("click", goDeeperFromButton);
document.getElementById("buttonCloseEvening").addEventListener("click", closeEvening);

// Fumetti: toccando le scritte della carta
document.getElementById("cardLevel").addEventListener("click", function (event) {
  explainCardPart("level", event.currentTarget);
});
document.getElementById("cardIntensity").addEventListener("click", function (event) {
  explainCardPart("intensity", event.currentTarget);
});
document.getElementById("cardMode").addEventListener("click", function (event) {
  explainCardPart("mode", event.currentTarget);
});

// Toccando un punto qualsiasi fuori dalle scritte, il fumetto si chiude.
// closest() cerca se l'elemento toccato (o un suo "genitore") è una delle scritte.
document.addEventListener("click", function (event) {
  const tappedExplainable = event.target.closest("#cardLevel, #cardIntensity, #cardMode");
  if (!tappedExplainable) {
    hideTooltip();
  }
});

// Menu "⋯ Altro": si apre con il pulsante; si chiude con "Annulla",
// toccando fuori dal pannello, o scegliendo una qualsiasi azione
document.getElementById("buttonMore").addEventListener("click", openMoreMenu);
document.getElementById("buttonMoreCancel").addEventListener("click", closeMoreMenu);
document.getElementById("moreMenu").addEventListener("click", function (event) {
  // event.target è l'elemento toccato: se è lo sfondo scuro (non il pannello), chiudiamo
  if (event.target.id === "moreMenu") {
    closeMoreMenu();
  }
});
["buttonPause", "buttonGoDeeper", "buttonCloseEvening"].forEach(function (buttonId) {
  document.getElementById(buttonId).addEventListener("click", closeMoreMenu);
});

// Riprendere la serata e tasto "indietro" del telefono
document.getElementById("buttonResumeEvening").addEventListener("click", resumeEvening);
window.addEventListener("popstate", onBackButton);

// Carte precedenti
document.getElementById("buttonReview").addEventListener("click", openReview);
document.getElementById("reviewPrevious").addEventListener("click", reviewPreviousCard);
document.getElementById("reviewNext").addEventListener("click", reviewNextCard);
document.getElementById("reviewExit").addEventListener("click", exitReview);

// Pausa
document.getElementById("buttonPause").addEventListener("click", openPause);
document.getElementById("buttonResumeFromPause").addEventListener("click", resumeFromPause);
document.getElementById("buttonEndFromPause").addEventListener("click", endFromPause);

// Impostazioni
document.getElementById("settingsColors").addEventListener("click", openColorSettings);
document.getElementById("settingsTutorial").addEventListener("click", function () {
  openTutorial("screenSettings", "full");
});
document.getElementById("settingsHints").addEventListener("click", resetHints);

// Guida "Come si gioca"
document.getElementById("buttonNewEvening").addEventListener("click", onNewEveningClick);
document.getElementById("buttonOpenTutorial").addEventListener("click", function () {
  openTutorial("screenHome", "full");
});
document.getElementById("buttonHelp").addEventListener("click", function () {
  openTutorial("screenGame", "full");
});
document.getElementById("tutorialNext").addEventListener("click", nextTutorialStep);
document.getElementById("tutorialBack").addEventListener("click", previousTutorialStep);
document.getElementById("tutorialSkip").addEventListener("click", closeTutorial);

// Cuori sulla carta
document.getElementById("heartFirst").addEventListener("click", function () {
  onHeartClick("first");
});
document.getElementById("heartSecond").addEventListener("click", function () {
  onHeartClick("second");
});

// Home: "In sospeso" e "Preferite". Se i colori non sono ancora scelti,
// portiamo prima alla scelta dei colori.
document.getElementById("buttonOpenSkipped").addEventListener("click", function () {
  if (arePlayersChosen()) {
    openSkippedScreen();
  } else {
    showScreen("screenSetup");
  }
});
document.getElementById("buttonOpenFavorites").addEventListener("click", function () {
  if (arePlayersChosen()) {
    openFavoritesScreen();
  } else {
    showScreen("screenSetup");
  }
});

// Filtri delle preferite
document.querySelectorAll(".filterButton").forEach(function (button) {
  button.addEventListener("click", function () {
    currentFavoritesFilter = button.dataset.filter;
    renderFavoritesList(currentFavoritesFilter);
  });
});

// "Ricomincia da zero": chiediamo conferma, perché si perde tutto
document.getElementById("buttonEraseData").addEventListener("click", function () {
  const confirmed = confirm(
    t("Vuoi davvero cancellare tutto? Colori, carte giocate, in sospeso e preferite verranno eliminati.")
  );
  if (confirmed) {
    eraseAllData();
  }
});

// =========================================================
// ACCESSO SU INVITO
// Le funzioni che parlano con Supabase stanno in cloud.js;
// qui decidiamo QUALE schermata mostrare e cosa fanno i pulsanti.
// =========================================================

/**
 * All'avvio decide dove portare la persona:
 *  - nessun accesso                → schermata di accesso
 *  - accesso fatto, accettata      → carica le carte e va alla home
 *  - accesso fatto, in attesa      → schermata "Richiesta inviata"
 *  - niente internet ma carte salvate → si gioca lo stesso (offline)
 */
async function startLuna() {
  const session = readSession(); // cloud.js
  if (!session) {
    showScreen("screenLogin");
    return;
  }
  document.getElementById("accountEmail").textContent = t("Sei dentro come ") + session.email;

  try {
    const access = await getMyAccessStatus(); // cloud.js
    if (access.status !== "accepted") {
      showWaitingScreen(access.status, session.email);
      return;
    }
    // Accettata: se è l'amministratrice, mostriamo il pulsante "Invitati"
    if (access.isAdmin) {
      setupGuestsButton();
    }
  } catch (error) {
    // Niente internet (o Supabase non risponde): se le carte sono già
    // sul telefono si gioca lo stesso, altrimenti torniamo all'accesso
    console.info("Stato non controllato:", error.message);
    if (!hasSavedCards(currentLanguage)) {
      if (!readSession()) {
        showScreen("screenLogin");
        return;
      }
      showScreen("screenHome");
      document.getElementById("deckStatus").textContent = t("Serve internet per scaricare le carte la prima volta.");
      return;
    }
  }

  // Se arriviamo dalla schermata di accesso o di attesa, torniamo alla home
  if (!document.getElementById("screenHome").classList.contains("screen--active")) {
    showScreen("screenHome");
  }
  await prepareDeck();
  // Se si arriva da una notifica ("#invitati"), apriamo subito la pagina degli invitati
  if (location.hash === "#invitati" && !document.getElementById("buttonOpenGuests").hidden) {
    openGuestsScreen();
  }
}

/**
 * La schermata di chi aspetta (o è stato rifiutato).
 * @param {string} status - "pending" oppure "rejected"
 * @param {string} email
 */
function showWaitingScreen(status, email) {
  const title = document.getElementById("waitingTitle");
  const text = document.getElementById("waitingText");
  if (status === "rejected") {
    title.textContent = t("Richiesta non accolta");
    text.textContent = t("Per ora non puoi entrare in Luna. Se pensi sia un errore, scrivi a chi ti ha mandato il link.");
  } else {
    title.textContent = t("Richiesta inviata");
    text.textContent = t("Quando la tua richiesta sarà accolta, potrai iniziare a giocare.");
  }
  document.getElementById("waitingEmail").textContent = email;
  showScreen("screenWaiting");
}

// ---------- Accesso: passo 1, l'email ----------

async function onSendCode() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const message = document.getElementById("loginMessage");
  // Un controllo semplice: ci deve essere una @ e un punto dopo
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    message.textContent = t("Scrivi un'email valida.");
    return;
  }
  message.textContent = t("Invio il codice…");
  try {
    await sendLoginCode(email); // cloud.js
    document.getElementById("loginStepEmail").hidden = true;
    document.getElementById("loginStepCode").hidden = false;
    document.getElementById("loginCodeHint").textContent = t("Abbiamo mandato un codice a ") + email + t(". Controlla anche nello spam.");
    message.textContent = "";
    document.getElementById("loginCode").focus();
  } catch (error) {
    message.textContent = t("Non riesco a mandare il codice: ") + error.message;
  }
}

// ---------- Accesso: passo 2, il codice ----------

async function onVerifyCode() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const code = document.getElementById("loginCode").value.trim();
  const message = document.getElementById("loginMessage");
  // Il codice è fatto solo di numeri: Supabase ne manda 8 (accettiamo da 6 a 8)
  if (!/^\d{6,8}$/.test(code)) {
    message.textContent = t("Scrivi il codice che hai ricevuto per email (solo numeri).");
    return;
  }
  message.textContent = t("Controllo il codice…");
  try {
    await verifyLoginCode(email, code); // cloud.js
    message.textContent = "";
    await startLuna(); // ora che siamo dentro, ripartiamo dall'inizio
  } catch (error) {
    message.textContent = t("Codice non valido o scaduto. Riprova o fatti mandare un codice nuovo.");
  }
}

// Torna al passo 1 per scrivere un'altra email
function onChangeEmail() {
  document.getElementById("loginStepCode").hidden = true;
  document.getElementById("loginStepEmail").hidden = false;
  document.getElementById("loginCode").value = "";
  document.getElementById("loginMessage").textContent = "";
}

// Esce da questo telefono e torna alla schermata di accesso
function onSignOut() {
  signOut(); // cloud.js
  location.hash = "";
  location.reload();
}

// ---------- La pagina "Invitati" (solo amministratrice) ----------

/**
 * Mostra il pulsante "Invitati" sulla home, con il pallino
 * se ci sono richieste in attesa.
 */
async function setupGuestsButton() {
  const button = document.getElementById("buttonOpenGuests");
  button.hidden = false;
  try {
    const guests = await listGuests(); // cloud.js
    updateGuestsBadge(guests);
  } catch (error) {
    console.info("Elenco invitati non disponibile:", error.message);
  }
}

/** Il pallino con il numero di richieste in attesa (sparisce se sono zero). */
function updateGuestsBadge(guests) {
  const waiting = guests.filter(function (guest) {
    return guest.status === "pending";
  }).length;
  const badge = document.getElementById("guestsBadge");
  badge.textContent = waiting;
  badge.hidden = waiting === 0;
}

/** Apre la pagina "Invitati" e la riempie. */
async function openGuestsScreen() {
  showScreen("screenGuests");
  updateNotificationsStatus();
  await renderGuestsList();
}

/**
 * Disegna l'elenco: prima chi aspetta (con Accetta / Rifiuta),
 * poi chi è dentro e chi è stato rifiutato.
 */
async function renderGuestsList() {
  const list = document.getElementById("guestsList");
  list.textContent = t("Carico l'elenco…");
  let guests;
  try {
    guests = await listGuests();
  } catch (error) {
    list.textContent = t("Non riesco a caricare l'elenco. Serve internet.");
    return;
  }
  updateGuestsBadge(guests);
  list.textContent = "";

  const statusLabels = {
    pending: t("⏳ In attesa"),
    accepted: t("✅ Dentro"),
    rejected: t("🚫 Rifiutato"),
  };

  guests.forEach(function (guest) {
    const row = document.createElement("div");
    row.className = "guestRow";

    // Email e stato. textContent (non innerHTML): le email arrivano da fuori,
    // e così il browser le scrive come testo semplice, senza eseguirle.
    const info = document.createElement("div");
    info.className = "guestInfo";
    const email = document.createElement("p");
    email.className = "guestEmail";
    email.textContent = guest.email;
    const state = document.createElement("p");
    state.className = "guestState";
    state.textContent = guest.is_admin ? t("👑 Amministratrice") : statusLabels[guest.status];
    info.append(email, state);
    row.append(info);

    // I pulsanti (mai per l'amministratrice: non può togliersi da sola)
    if (!guest.is_admin) {
      const actions = document.createElement("div");
      actions.className = "guestActions";
      if (guest.status !== "accepted") {
        actions.append(makeGuestButton(t("Accetta"), "button--primary", function () {
          return decideGuest(guest.email, true);
        }));
      }
      if (guest.status === "pending") {
        actions.append(makeGuestButton(t("Rifiuta"), "button--ghost", function () {
          return decideGuest(guest.email, false);
        }));
      }
      if (guest.status === "accepted") {
        actions.append(makeGuestButton(t("Togli"), "button--ghost", function () {
          return decideGuest(guest.email, false);
        }));
      }
      row.append(actions);
    }
    list.append(row);
  });
}

/**
 * Crea un piccolo pulsante per la riga di un invitato.
 * Quando lo premi esegue l'azione e poi ridisegna l'elenco.
 */
function makeGuestButton(label, styleClass, action) {
  const button = document.createElement("button");
  button.className = "button button--small " + styleClass;
  button.textContent = label;
  button.addEventListener("click", async function () {
    button.disabled = true;
    try {
      await action();
    } catch (error) {
      alertSimple(t("Non è andata: ") + error.message);
    }
    await renderGuestsList();
  });
  return button;
}

/** Un avviso semplice (usiamo quello del browser). */
function alertSimple(text) {
  window.alert(text);
}

// ---------- Notifiche ----------

/** Scrive sotto il pulsante se le notifiche sono attive su questo telefono. */
async function updateNotificationsStatus() {
  const status = document.getElementById("notificationsStatus");
  const button = document.getElementById("buttonEnableNotifications");
  if (!arePushNotificationsSupported()) {
    button.hidden = true;
    status.textContent = t("Su questo telefono le notifiche non sono disponibili. Installa Luna sulla schermata Home e riprova.");
    return;
  }
  const active = await arePushNotificationsActive();
  button.hidden = active;
  status.textContent = active ? t("🔔 Notifiche attive su questo telefono.") : "";
}

async function onEnableNotifications() {
  const status = document.getElementById("notificationsStatus");
  status.textContent = t("Attivo le notifiche…");
  try {
    // cloud.js: a ogni passo scriviamo sullo schermo a che punto siamo
    await enablePushNotifications(function (stepText) {
      status.textContent = stepText;
    });
  } catch (error) {
    status.textContent = t("Notifiche non attivate: ") + error.message;
    return;
  }
  updateNotificationsStatus();
}

// ---------- Collegamento dei pulsanti ----------
document.getElementById("buttonSendCode").addEventListener("click", onSendCode);
document.getElementById("buttonVerifyCode").addEventListener("click", onVerifyCode);
document.getElementById("buttonChangeEmail").addEventListener("click", onChangeEmail);
// "Invio" sulla tastiera fa come il pulsante
document.getElementById("loginEmail").addEventListener("keydown", function (event) {
  if (event.key === "Enter") onSendCode();
});
document.getElementById("loginCode").addEventListener("keydown", function (event) {
  if (event.key === "Enter") onVerifyCode();
});
document.getElementById("buttonCheckAgain").addEventListener("click", startLuna);
document.getElementById("buttonSignOutWaiting").addEventListener("click", onSignOut);
document.getElementById("buttonSignOut").addEventListener("click", onSignOut);
document.getElementById("buttonOpenGuests").addEventListener("click", openGuestsScreen);
document.getElementById("buttonEnableNotifications").addEventListener("click", onEnableNotifications);
// Se Luna è già aperta e si tocca la notifica, cambia solo la parte "#invitati"
// dell'indirizzo: ce ne accorgiamo qui e apriamo la pagina degli invitati.
window.addEventListener("hashchange", function () {
  if (location.hash === "#invitati" && !document.getElementById("buttonOpenGuests").hidden) {
    openGuestsScreen();
  }
});

console.log("Luna avviata 🌙");
