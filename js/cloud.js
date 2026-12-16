// =========================================================
// cloud.js — il collegamento tra Luna e Supabase
//
// Le carte non stanno più nella cartella data/ (che era pubblica su GitHub):
// stanno nel database di Supabase, e Supabase le consegna SOLO a chi
// ha fatto l'accesso ed è stato accettato da Lisa.
//
// Cosa c'è in questo file:
//   1. Indirizzo e chiave di Supabase
//   2. L'accesso: email → codice di 6 cifre → dentro
//   3. Le "chiamate" al database (funzioni e tabelle)
//   4. Lo stato della persona: in attesa, accettata, rifiutata
//   5. Le carte: scaricate da Supabase e salvate sul telefono per l'offline
//   6. La pagina "Invitati" (solo per l'amministratrice)
//   7. Le notifiche sul telefono dell'amministratrice
//
// Niente librerie esterne: parliamo con Supabase usando solo fetch(),
// come per qualsiasi altro sito. Supabase ha degli indirizzi pronti:
//   /auth/v1/...   → l'accesso
//   /rest/v1/...   → le tabelle e le funzioni del database
// =========================================================


// ---------------------------------------------------------
// 1. INDIRIZZO E CHIAVE DI SUPABASE
// ---------------------------------------------------------

// L'indirizzo del progetto Supabase (lo stesso di Vicini di Banco:
// le tabelle di Luna iniziano tutte con "luna_" e sono separate).
const SUPABASE_URL = "https://pkhudyumweosjvziamac.supabase.co";

// La chiave "pubblicabile": può stare nel codice pubblico, perché da sola
// non apre niente. Quello che ognuno può vedere lo decidono le regole
// di sicurezza (RLS) nel database.
const SUPABASE_KEY = "sb_publishable_4uo3TIKUdE9Y3WKy-dDMIQ_SssXrj7Z";

// La chiave pubblica per le notifiche (la stessa di Vicini di Banco)
const PUSH_PUBLIC_KEY = "BImK8UHtdZ5AQPVRawoAStY3GVmIoVLLvkv4EGYgTbcwJc1Ba_Xaim1_R3lKlUfLkiATZFpnWoGcMDNjZwm00QE";

// I "cassetti" del telefono (localStorage) dove salviamo le cose
const SESSION_KEY = "luna.session";          // l'accesso fatto
const CARDS_KEY_PREFIX = "luna.cards.";      // le carte: luna.cards.it, luna.cards.en


// ---------------------------------------------------------
// 2. L'ACCESSO
// ---------------------------------------------------------

/**
 * Legge l'accesso salvato sul telefono.
 * @returns {object|null} { accessToken, refreshToken, expiresAt, email } oppure null
 */
function readSession() {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

/**
 * Salva l'accesso sul telefono, a partire dalla risposta di Supabase.
 * @param {object} answer - la risposta di Supabase (access_token, refresh_token, expires_in, user)
 */
function saveSession(answer) {
  const session = {
    accessToken: answer.access_token,
    refreshToken: answer.refresh_token,
    // expires_in è in secondi: calcoliamo il momento esatto della scadenza
    expiresAt: Date.now() + answer.expires_in * 1000,
    email: answer.user ? answer.user.email : (readSession() || {}).email,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/**
 * Esce: cancella l'accesso e le carte salvate su questo telefono.
 */
function signOut() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(CARDS_KEY_PREFIX + "it");
  localStorage.removeItem(CARDS_KEY_PREFIX + "en");
}

/**
 * Passo 1 dell'accesso: Supabase manda un'email con un codice di 6 cifre.
 * @param {string} email
 */
async function sendLoginCode(email) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
    // create_user: true → se è la prima volta, Supabase crea l'account
    body: JSON.stringify({ email: email, create_user: true }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
}

/**
 * Passo 2 dell'accesso: controlliamo il codice. Se è giusto, siamo dentro.
 * @param {string} email
 * @param {string} code - le 6 cifre ricevute per email
 */
async function verifyLoginCode(email, code) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
    body: JSON.stringify({ type: "email", email: email, token: code }),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  return saveSession(await response.json());
}

/**
 * L'accesso dura circa un'ora: poi va "rinnovato" con il refreshToken,
 * senza chiedere di nuovo il codice. Questa funzione restituisce sempre
 * un accesso valido (rinnovandolo se serve), oppure null.
 */
async function getValidAccessToken() {
  const session = readSession();
  if (!session) {
    return null;
  }

  // Se mancano più di 60 secondi alla scadenza, va bene così
  if (session.expiresAt - Date.now() > 60 * 1000) {
    return session.accessToken;
  }

  // Altrimenti chiediamo a Supabase un accesso nuovo
  const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
    body: JSON.stringify({ refresh_token: session.refreshToken }),
  });
  if (!response.ok) {
    // 400/401 = il rinnovo non è più valido: bisogna rifare l'accesso
    if (response.status === 400 || response.status === 401) {
      localStorage.removeItem(SESSION_KEY);
    }
    return null;
  }
  return saveSession(await response.json()).accessToken;
}

/**
 * Trasforma un errore di Supabase in un messaggio leggibile.
 */
async function readErrorMessage(response) {
  try {
    const body = await response.json();
    return body.msg || body.message || body.error_description || body.error || ("Errore " + response.status);
  } catch (error) {
    return "Errore " + response.status;
  }
}


// ---------------------------------------------------------
// 3. LE CHIAMATE AL DATABASE
// ---------------------------------------------------------

/**
 * Le intestazioni (headers) da mandare a ogni richiesta:
 * la chiave del progetto + il "pass" della persona che ha fatto l'accesso.
 */
async function authorizedHeaders() {
  const accessToken = await getValidAccessToken();
  if (!accessToken) {
    throw new Error("Serve l'accesso");
  }
  return {
    "Content-Type": "application/json",
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + accessToken,
  };
}

/**
 * Chiama una funzione del database (in Supabase si chiamano "RPC").
 * Esempio: callDatabaseFunction("luna_my_status")
 * @param {string} functionName
 * @param {object} [parameters]
 */
async function callDatabaseFunction(functionName, parameters) {
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/" + functionName, {
    method: "POST",
    headers: await authorizedHeaders(),
    body: JSON.stringify(parameters || {}),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  // Alcune funzioni non restituiscono niente (risposta vuota)
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}


// ---------------------------------------------------------
// 4. LO STATO DELLA PERSONA
// ---------------------------------------------------------

/**
 * Chiede a Supabase: "a che punto è questa persona?"
 * Se non ha mai chiesto di entrare, la richiesta parte adesso
 * (e a Lisa arriva la notifica).
 * @returns {Promise<{status: string, isAdmin: boolean}>}
 *          status: "pending" (in attesa), "accepted" (dentro), "rejected" (rifiutata)
 */
async function getMyAccessStatus() {
  const status = await callDatabaseFunction("luna_my_status");
  if (status) {
    return status;
  }
  return await callDatabaseFunction("luna_request_access");
}


// ---------------------------------------------------------
// 5. LE CARTE
// ---------------------------------------------------------

/**
 * Scarica le carte di una lingua da Supabase.
 * Le regole del database le consegnano solo a chi è accettato:
 * per tutti gli altri l'elenco arriva vuoto.
 * @param {string} language - "it" oppure "en"
 */
async function downloadCards(language) {
  // L'indirizzo dice: dalla tabella luna_cards, prendi deck e card,
  // solo della lingua scelta, in ordine di posizione.
  const address = SUPABASE_URL + "/rest/v1/luna_cards" +
    "?select=deck,card&lang=eq." + language + "&order=position.asc";
  const response = await fetch(address, { headers: await authorizedHeaders() });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  const rows = await response.json();

  // Dividiamo le righe nei tre mazzi, come facevano i file JSON
  const cards = { questions: [], warmups: [], bonuses: [] };
  rows.forEach(function (row) {
    cards[row.deck].push(row.card);
  });
  return cards;
}

/**
 * Restituisce le carte per il gioco:
 *  - con internet: le scarica da Supabase e ne salva una copia sul telefono;
 *  - senza internet: usa l'ultima copia salvata.
 * @param {string} language
 */
async function getCards(language) {
  const storageKey = CARDS_KEY_PREFIX + language;
  try {
    const cards = await downloadCards(language);
    if (cards.questions.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(cards));
      return cards;
    }
  } catch (error) {
    console.info("Carte non scaricate, uso la copia sul telefono:", error.message);
  }

  const saved = localStorage.getItem(storageKey);
  if (saved) {
    return JSON.parse(saved);
  }
  throw new Error("Nessuna carta disponibile");
}

/**
 * C'è una copia delle carte su questo telefono? (serve per giocare offline)
 */
function hasSavedCards(language) {
  return localStorage.getItem(CARDS_KEY_PREFIX + language) !== null;
}


// ---------------------------------------------------------
// 6. LA PAGINA "INVITATI" (solo per l'amministratrice)
// ---------------------------------------------------------

/** L'elenco di tutte le persone: in attesa, dentro, rifiutate. */
async function listGuests() {
  return await callDatabaseFunction("luna_list_players");
}

/** Accetta (true) o rifiuta (false) una persona. */
async function decideGuest(email, accept) {
  await callDatabaseFunction("luna_decide", { p_email: email, p_accept: accept });
}

/** Toglie una persona dalla lista. */
async function removeGuest(email) {
  await callDatabaseFunction("luna_remove", { p_email: email });
}


// ---------------------------------------------------------
// 7. LE NOTIFICHE SUL TELEFONO DELL'AMMINISTRATRICE
// ---------------------------------------------------------

/**
 * Le notifiche funzionano solo se il browser le supporta
 * e se l'app ha un service worker attivo.
 */
function arePushNotificationsSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

/**
 * La chiave delle notifiche è scritta in "base64"; il browser la vuole
 * come elenco di numeri (Uint8Array). Questa funzione la converte.
 */
function base64ToBytes(base64Text) {
  const padding = "=".repeat((4 - (base64Text.length % 4)) % 4);
  const standard = (base64Text + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(standard);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i);
  }
  return bytes;
}

/**
 * Aspetta una "promessa" al massimo per un certo tempo.
 * Se non arriva risposta in tempo, si ferma con un errore invece di restare bloccata.
 * @param {Promise} promise - l'operazione da aspettare
 * @param {number} seconds - quanti secondi aspettare al massimo
 * @param {string} message - il messaggio da mostrare se il tempo scade
 */
function waitAtMost(promise, seconds, message) {
  return new Promise(function (resolve, reject) {
    const timer = setTimeout(function () {
      reject(new Error(message));
    }, seconds * 1000);
    promise.then(
      function (value) { clearTimeout(timer); resolve(value); },
      function (error) { clearTimeout(timer); reject(error); }
    );
  });
}

/**
 * Attiva le notifiche su questo telefono, in 3 passi:
 * 1. chiede il permesso (il telefono mostra "Consenti notifiche?");
 * 2. il browser crea un "indirizzo" a cui mandare le notifiche;
 * 3. lo salviamo su Supabase, così la funzione luna-notifica-richiesta sa dove mandarle.
 * @param {function} [onStep] - viene chiamata con il testo del passo in corso,
 *                              così sullo schermo si vede a che punto siamo
 */
async function enablePushNotifications(onStep) {
  const showStep = onStep || function () {};

  // Passo 1: il permesso.
  // Se è già stato dato (anche a mano, dalle impostazioni del telefono)
  // non lo chiediamo di nuovo: andiamo avanti subito.
  showStep(t("1 di 3 · Chiedo il permesso: rispondi \"Consenti\" (a volte la domanda è in alto, piccola)"));
  let permission = Notification.permission;
  if (permission === "default") {
    // Alcuni browser rispondono con una "promessa", altri chiamano una funzione:
    // gestiamo tutti e due i modi. Se non risponde, dopo 30 secondi ci fermiamo.
    permission = await waitAtMost(new Promise(function (resolve) {
      const answer = Notification.requestPermission(resolve);
      if (answer && answer.then) {
        answer.then(resolve);
      }
    }), 30, t("Il telefono non ha mostrato la domanda sul permesso. Prova dalle impostazioni del browser: Notifiche → consenti per questo sito.") +
      " [" + Notification.permission + "]");
  }
  if (permission !== "granted") {
    throw new Error(t("Permesso per le notifiche non concesso (si può cambiare nelle impostazioni del browser)") +
      " [" + permission + "]");
  }

  // Passo 2: l'indirizzo per le notifiche
  showStep(t("2 di 3 · Preparo il telefono…"));
  const registration = await waitAtMost(navigator.serviceWorker.ready, 15,
    t("L'app non è pronta. Chiudi Luna del tutto, riaprila e riprova."));
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await waitAtMost(registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64ToBytes(PUSH_PUBLIC_KEY),
    }), 30, t("Il telefono non ha risposto mentre attivavo le notifiche. Riprova tra poco."));
  }

  // Passo 3: salviamo l'indirizzo su Supabase
  showStep(t("3 di 3 · Salvo su Luna…"));
  const details = subscription.toJSON();
  const headers = await authorizedHeaders();
  // "resolution=merge-duplicates": se questo telefono era già salvato, lo aggiorna
  headers.Prefer = "resolution=merge-duplicates";
  const response = await waitAtMost(fetch(SUPABASE_URL + "/rest/v1/luna_push_subscriptions?on_conflict=endpoint", {
    method: "POST",
    headers: headers,
    body: JSON.stringify({
      // in minuscolo, come lo controlla la regola del database
      email: (readSession().email || "").toLowerCase(),
      endpoint: details.endpoint,
      p256dh: details.keys.p256dh,
      auth: details.keys.auth,
    }),
  }), 20, t("Supabase non ha risposto. Controlla la connessione e riprova."));
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
}

/**
 * Le notifiche sono già attive su questo telefono?
 */
async function arePushNotificationsActive() {
  if (!arePushNotificationsSupported() || Notification.permission !== "granted") {
    return false;
  }
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = registration && await registration.pushManager.getSubscription();
  return Boolean(subscription);
}
