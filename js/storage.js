// =========================================================
// storage.js — salvare e ricaricare i dati sul telefono
//
// Usiamo localStorage: un piccolo "cassetto" che il browser tiene
// sul dispositivo, anche dopo aver chiuso l'app o spento il telefono.
// Funziona come un dizionario: si salva un testo sotto un nome (la "chiave").
// I dati restano SOLO su questo telefono: niente server, niente account.
// =========================================================

// Il nome del cassetto. "v1" ci servirà se un giorno cambieremo il formato dei dati.
const STORAGE_KEY = "appCoppia.v1";

// Quante carte di riscaldamento ricordare per non ripeterle subito:
// 15 = le ultime 5 serate (3 carte a sera)
const RECENT_WARMUPS_TO_REMEMBER = 15;

// Le carte con il cuore. È un oggetto così:
// { "Q004": ["first"], "Q017": ["first", "second"] }
// cioè: per ogni carta, chi l'ha messa tra le preferite.
let favorites = {};

// La serata in corso, salvata a ogni carta: se l'app si chiude per sbaglio
// (es. il tasto "indietro" del telefono) si può riprendere dalla stessa carta.
// null = nessuna serata in corso. Il contenuto lo prepara updateSavedEvening() in script.js.
let savedEvening = null;

// Per quante ore una serata interrotta si può ancora riprendere.
// Dopo, si riparte con una serata nuova (e con il riscaldamento).
const RESUME_WINDOW_HOURS = 3;

// La guida "Come si gioca" è già stata vista? (La prima volta si apre da sola.)
let tutorialSeen = false;

// I pop-up "la prima volta che…" già visti, es. ["warmup", "readAloud"]
let seenHints = [];

// I riscaldamenti usciti nelle ultime serate
let recentWarmupIds = [];

// Le carte bonus uscite di recente (per non ripeterle subito)
let recentBonusIds = [];

// Quante carte bonus ricordare: 10 per tipo, cioè circa metà di ciascun mazzetto
const RECENT_BONUSES_TO_REMEMBER = 20;

/**
 * Raccoglie tutto lo stato del gioco in un unico oggetto e lo salva.
 * localStorage accetta solo testo: JSON.stringify trasforma l'oggetto in testo.
 */
function saveGame() {
  const dataToSave = {
    players: players,
    playerNames: playerNames,
    currentLevel: currentLevel,
    questionsInCurrentLevel: questionsInCurrentLevel,
    nextDeeperPromptAt: nextDeeperPromptAt,
    usedCardIds: usedCardIds,
    skippedCardIds: skippedCardIds,
    skippedBy: skippedBy,
    heartRulesShown: heartRulesShown,
    pactAccepted: pactAccepted,
    favorites: favorites,
    recentWarmupIds: recentWarmupIds,
    recentBonusIds: recentBonusIds,
    tutorialSeen: tutorialSeen,
    seenHints: seenHints,
    savedEvening: savedEvening,
  };

  // try/catch: in rari casi (es. memoria piena, navigazione privata)
  // il salvataggio può fallire. Non deve far crollare l'app.
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.warn("Non sono riuscito a salvare:", error);
  }
}

/**
 * Rilegge i dati salvati e rimette ogni valore al suo posto.
 * Se non c'è niente di salvato (prima volta), non fa nulla.
 * @returns {boolean} true se ha trovato dei dati salvati
 */
function loadGame() {
  let savedData = null;

  try {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText === null) {
      return false; // prima volta: niente da caricare
    }
    // JSON.parse fa il contrario di JSON.stringify: da testo a oggetto
    savedData = JSON.parse(savedText);
  } catch (error) {
    console.warn("Dati salvati illeggibili, si riparte da zero:", error);
    return false;
  }

  // Per ogni valore: se c'è nei dati salvati lo usiamo, altrimenti teniamo quello di partenza.
  // L'operatore ?? vuol dire "se il valore a sinistra manca (null/undefined), usa quello a destra".
  players.first = savedData.players?.first ?? null;
  players.second = savedData.players?.second ?? null;
  playerNames.first = savedData.playerNames?.first ?? "";
  playerNames.second = savedData.playerNames?.second ?? "";

  currentLevel = savedData.currentLevel ?? 1;
  questionsInCurrentLevel = savedData.questionsInCurrentLevel ?? 0;
  nextDeeperPromptAt = savedData.nextDeeperPromptAt ?? DEEPER_PROMPT_EVERY;
  heartRulesShown = savedData.heartRulesShown ?? false;
  pactAccepted = savedData.pactAccepted ?? false;
  favorites = savedData.favorites ?? {};
  recentWarmupIds = savedData.recentWarmupIds ?? [];
  recentBonusIds = savedData.recentBonusIds ?? [];
  tutorialSeen = savedData.tutorialSeen ?? false;
  seenHints = savedData.seenHints ?? [];
  savedEvening = savedData.savedEvening ?? null;

  // usedCardIds e skippedCardIds sono "const": non possiamo sostituirli,
  // ma possiamo svuotarli e riempirli di nuovo.
  replaceArrayContent(usedCardIds, savedData.usedCardIds ?? []);
  replaceArrayContent(skippedCardIds, savedData.skippedCardIds ?? []);

  // skippedBy è un oggetto "const": lo riempiamo con Object.assign (copia le chiavi salvate dentro)
  Object.assign(skippedBy, savedData.skippedBy ?? {});

  return true;
}

/**
 * Svuota un array e ci mette dentro gli elementi di un altro.
 * I "..." (spread) passano a push() tutti gli elementi, uno per uno.
 * @param {Array} targetArray
 * @param {Array} newItems
 */
function replaceArrayContent(targetArray, newItems) {
  targetArray.length = 0;
  targetArray.push(...newItems);
}

/**
 * Cancella tutto ciò che è salvato e ricarica la pagina da zero.
 */
function eraseAllData() {
  localStorage.removeItem(STORAGE_KEY);
  savedEvening = null;
  location.reload(); // ricarica la pagina
}

// =========================================================
// RISCALDAMENTI RECENTI
// =========================================================

/**
 * Ricorda un riscaldamento appena giocato, tenendo solo gli ultimi 15.
 * @param {string} warmupId
 */
function rememberWarmup(warmupId) {
  recentWarmupIds.push(warmupId);

  // Se sono troppi, togliamo i più vecchi (quelli all'inizio dell'array).
  // slice(-15) restituisce gli ultimi 15 elementi.
  if (recentWarmupIds.length > RECENT_WARMUPS_TO_REMEMBER) {
    recentWarmupIds = recentWarmupIds.slice(-RECENT_WARMUPS_TO_REMEMBER);
  }
}

/**
 * Ricorda una carta bonus appena uscita, tenendo solo le ultime 20.
 * @param {string} bonusId
 */
function rememberBonus(bonusId) {
  recentBonusIds.push(bonusId);
  if (recentBonusIds.length > RECENT_BONUSES_TO_REMEMBER) {
    recentBonusIds = recentBonusIds.slice(-RECENT_BONUSES_TO_REMEMBER);
  }
}

/**
 * C'è una serata interrotta che si può riprendere?
 * Sì se è stata salvata da meno di RESUME_WINDOW_HOURS ore.
 * Date.now() dà l'ora attuale in millisecondi: 1 ora = 60 × 60 × 1000 millisecondi.
 * @returns {boolean}
 */
function hasResumableEvening() {
  if (savedEvening === null) {
    return false;
  }
  const hoursPassed = (Date.now() - savedEvening.savedAt) / (60 * 60 * 1000);
  return hoursPassed < RESUME_WINDOW_HOURS;
}

/**
 * La serata è finita (o se ne inizia un'altra): non c'è più niente da riprendere.
 */
function clearSavedEvening() {
  savedEvening = null;
  saveGame();
}

/**
 * Segna un pop-up come visto, così non compare più.
 * @param {string} hintKey
 */
function markHintAsSeen(hintKey) {
  if (!seenHints.includes(hintKey)) {
    seenHints.push(hintKey);
    saveGame();
  }
}

// =========================================================
// PREFERITE
// =========================================================

/**
 * Questa carta è tra le preferite di questo giocatore?
 * @param {string} cardId
 * @param {string} playerKey - "first" o "second"
 * @returns {boolean}
 */
function isFavorite(cardId, playerKey) {
  const lovers = favorites[cardId] ?? [];
  return lovers.includes(playerKey);
}

/**
 * Mette o toglie il cuore di un giocatore su una carta.
 * @param {string} cardId
 * @param {string} playerKey
 */
function toggleFavorite(cardId, playerKey) {
  const lovers = favorites[cardId] ?? [];

  if (lovers.includes(playerKey)) {
    // Toglie il cuore: teniamo tutti tranne questo giocatore
    favorites[cardId] = lovers.filter(function (key) {
      return key !== playerKey;
    });
  } else {
    favorites[cardId] = lovers.concat(playerKey);
  }

  // Se nessuno ha più il cuore su questa carta, la togliamo del tutto
  if (favorites[cardId].length === 0) {
    delete favorites[cardId];
  }

  saveGame();
}

/**
 * Restituisce le carte preferite secondo un filtro.
 * @param {string} filter - "first", "second" oppure "all" (tutte: di uno, dell'altro o di entrambi)
 * @returns {Array} le carte (oggetti completi, presi dal mazzo)
 */
function getFavoriteCards(filter) {
  // Object.keys() dà l'elenco delle chiavi dell'oggetto: ["Q004", "Q017", …]
  let favoriteIds = Object.keys(favorites).filter(function (cardId) {
    if (filter === "all") {
      return true; // ogni carta qui dentro ha almeno un cuore
    }
    return favorites[cardId].includes(filter);
  });

  // In cima le carte che piacciono a tutti e due (quelle con 2 cuori).
  // sort() con una funzione di confronto: un numero negativo mette "a" prima di "b".
  favoriteIds = favoriteIds.sort(function (a, b) {
    return favorites[b].length - favorites[a].length;
  });

  return favoriteIds
    .map(findQuestionById)
    .filter(function (card) {
      return card !== undefined; // per sicurezza, se un codice non esiste più
    });
}
