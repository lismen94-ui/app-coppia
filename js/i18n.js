// =========================================================
// i18n.js — le lingue di Luna (italiano e inglese)
//
// "i18n" è un'abbreviazione inglese di "internationalization"
// (tra la i e la n ci sono 18 lettere).
//
// Come funziona: l'app è scritta in italiano. Ogni frase che si vede
// passa dalla funzione t() ("translate"): se la lingua scelta è l'inglese,
// t() cerca la frase nel dizionario EN e restituisce la traduzione.
// Se una frase manca nel dizionario, resta in italiano (così non si rompe niente).
//
// Questo file va caricato PRIMA di tutti gli altri (vedi index.html).
// =========================================================

// Dove ricordiamo la lingua scelta (un cassetto a parte, così cambiare lingua
// non tocca le partite salvate)
const LANGUAGE_KEY = "luna.language";

/**
 * Sceglie la lingua all'avvio:
 * 1. quella scelta nelle Impostazioni, se c'è;
 * 2. altrimenti la lingua del telefono: italiano se è italiano, inglese in tutti gli altri casi.
 * @returns {string} "it" oppure "en"
 */
function detectLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "it" || saved === "en") {
      return saved;
    }
  } catch (error) {
    // il cassetto non è disponibile: andiamo avanti con la lingua del telefono
  }
  // navigator.language è la lingua del telefono, es. "it-IT" oppure "en-AU"
  const phoneLanguage = (navigator.language || "it").toLowerCase();
  return phoneLanguage.startsWith("it") ? "it" : "en";
}

// La lingua di questa sessione
const currentLanguage = detectLanguage();

// Il dizionario: frase italiana → frase inglese
const EN = {
  // --- Accesso su invito (cloud.js, script.js, index.html) ---
  "Luna è un gioco su invito. Entra con la tua email: ti mandiamo un codice.": "Luna is invite-only. Sign in with your email: we'll send you a code.",
  "La tua email": "Your email",
  "Mandami il codice": "Send me the code",
  "Il codice dell'email": "The code from the email",
  "Entra": "Sign in",
  "Cambia email": "Change email",
  "Scrivi un'email valida.": "Please enter a valid email.",
  "Invio il codice…": "Sending the code…",
  "Abbiamo mandato un codice a ": "We sent a code to ",
  ". Controlla anche nello spam.": ". Check your spam folder too.",
  "Non riesco a mandare il codice: ": "I couldn't send the code: ",
  "Scrivi il codice che hai ricevuto per email (solo numeri).": "Type the code you received by email (numbers only).",
  "Controllo il codice…": "Checking the code…",
  "Codice non valido o scaduto. Riprova o fatti mandare un codice nuovo.": "Invalid or expired code. Try again or ask for a new one.",
  "Richiesta inviata": "Request sent",
  "Quando la tua richiesta sarà accolta, potrai iniziare a giocare.": "When your request is accepted, you can start playing.",
  "Richiesta non accolta": "Request not accepted",
  "Per ora non puoi entrare in Luna. Se pensi sia un errore, scrivi a chi ti ha mandato il link.": "For now you can't join Luna. If you think this is a mistake, write to whoever sent you the link.",
  "Controlla di nuovo": "Check again",
  "Esci": "Sign out",
  "Esci da questo telefono": "Sign out on this phone",
  "Sei dentro come ": "Signed in as ",
  "Serve internet per scaricare le carte la prima volta.": "You need the internet to download the cards the first time.",
  "Invitati": "Guests",
  "👥 Invitati": "👥 Guests",
  "Chi chiede di entrare compare qui. Accetta o rifiuta: solo chi accetti vede le carte.": "People asking to join appear here. Accept or decline: whoever is accepted sees the cards.",
  "🔔 Avvisami quando qualcuno chiede di entrare": "🔔 Notify me when someone asks to join",
  "Carico l'elenco…": "Loading the list…",
  "Non riesco a caricare l'elenco. Serve internet.": "I can't load the list. You need the internet.",
  "⏳ In attesa": "⏳ Waiting",
  "✅ Dentro": "✅ In",
  "🚫 Rifiutato": "🚫 Declined",
  "👑 Amministratrice": "👑 Admin",
  "Accetta": "Accept",
  "Rifiuta": "Decline",
  "Togli": "Remove",
  "Non è andata: ": "It didn't work: ",
  "Su questo telefono le notifiche non sono disponibili. Installa Luna sulla schermata Home e riprova.": "Notifications aren't available on this phone. Install Luna on the Home screen and try again.",
  "🔔 Notifiche attive su questo telefono.": "🔔 Notifications are on for this phone.",
  "Attivo le notifiche…": "Turning on notifications…",
  "Notifiche non attivate: ": "Notifications not turned on: ",

  "🗣️ Leggila all'altra persona": "🗣️ Read it to the other person",
  "🤝 Rispondete a turno": "🤝 Take turns answering",
  "🔮 Fai indovinare la tua risposta": "🔮 Let them guess your answer",
  "🎯 Tocca a te": "🎯 Your turn",
  "Riscaldamento · ": "Warm-up · ",
  " di ": " of ",
  "🌙 Un momento di calma": "🌙 A calm moment",
  "☀️ Un respiro": "☀️ A breath",
  "✨ Carta finale": "✨ Final card",
  "Insieme": "Together",
  " legge · rispondete a turno": " reads · take turns answering",
  " legge · ": " reads · ",
  " risponde": " answers",
  " indovina": " guesses",
  "Preferita di ": "Favourite of ",
  "Nessuna domanda in sospeso.": "No questions set aside.",
  "Messa in sospeso da ": "Set aside by ",
  "Rispondiamo adesso": "Let's answer it now",
  "Ancora nessuna carta con il cuore qui.": "No hearted cards here yet.",
  "Siete in ": "You're in ",
  " domande su ": " questions out of ",
  "Come si gioca": "How to play",
  "Un solo telefono per due.<br><br>": "One phone for two.<br><br>",
  "Chi lo tiene in mano <b>legge la domanda ad alta voce</b>. ": "Whoever is holding it <b>reads the question out loud</b>. ",
  "L'altra persona <b>risponde</b>.<br><br>": "The other person <b>answers</b>.<br><br>",
  "Poi il telefono passa di mano.": "Then the phone changes hands.",
  "Com'è fatta una carta": "What a card looks like",
  "La luna dietro la carta": "The moon behind the card",
  "Le carte <b>intense</b> arrivano girate.<br>": "<b>Intense</b> cards arrive face down.<br>",
  "Decidete voi se scoprirle o metterle da parte.<br><br>": "You decide whether to turn them over or set them aside.<br><br>",
  "<b>Nessuna domanda è obbligatoria.</b>": "<b>No question is compulsory.</b>",
  "Andare avanti": "Moving on",
  "Una serata": "An evening",
  "Circa <b>30–45 minuti</b>.<br>Potete fermarvi quando volete.": "About <b>30–45 minutes</b>.<br>You can stop whenever you like.",
  "</b> legge · ": "</b> reads · ",
  "</b> risponde": "</b> answers",
  "Cosa ti fa ridere di me?": "What makes you laugh about me?",
  "Il <b>livello</b> del viaggio": "The <b>level</b> of the journey",
  "Quanto è <b>profonda</b> (anche la luna)": "How <b>deep</b> it goes (so does the moon)",
  "Il <b>colore</b> ": "The <b>colour</b> ",
  "è di chi tiene il telefono: <b>tocca a questa persona leggere</b>": "belongs to whoever holds the phone: <b>it's their turn to read</b>",
  "<b>Chi legge e chi risponde</b> (a volte rispondete a turno, o si prova a indovinare)": "<b>Who reads and who answers</b> (sometimes you take turns, or one of you guesses)",
  "Il <b>cuore</b>: salvate le carte che vi piacciono": "The <b>heart</b>: save the cards you love",
  "Leggera": "Light",
  "per scaldarsi": "to warm up",
  "Media": "Medium",
  "più personale": "more personal",
  "Intensa": "Intense",
  "arriva coperta": "arrives face down",
  "Qual è il tuo ricordo più bello di noi?": "What's your favourite memory of us?",
  "<b>Scorri la carta a sinistra</b>…": "<b>Swipe the card to the left</b>…",
  "…oppure tocca <b>Fatto, passa</b>: il telefono passa all'altra persona": "…or tap <b>Done, pass it</b>: the phone goes to the other person",
  "<b>Metti in sospeso</b>: una domanda per un'altra sera": "<b>Set aside</b>: a question for another night",
  "<b>Altro</b>: pausa, più a fondo, chiudere la serata": "<b>More</b>: pause, go deeper, end the evening",
  "Riscaldamento": "Warm-up",
  "3 carte leggere": "3 light cards",
  "Come vi sentite?": "How are you feeling?",
  "scegliete insieme quanto andare a fondo": "choose together how deep to go",
  "Le domande": "The questions",
  "10 carte: salgono piano e poi scendono": "10 cards: they slowly go deeper, then ease off",
  "Buonanotte": "Goodnight",
  "un piccolo saluto per chiudere": "a small goodbye to close",
  "Avanti": "Next",
  "Leggi la domanda ad alta voce: risponde l'altra persona. Poi «Fatto, passa».": "Read the question out loud: the other person answers. Then tap “Done, pass it”.",
  "Leggi la domanda: poi rispondete a turno, una persona alla volta.": "Read the question: then take turns answering, one at a time.",
  "Leggi la domanda: l'altra persona prova a indovinare cosa risponderesti tu. Poi le dici se ci ha preso.": "Read the question: the other person tries to guess your answer. Then tell them if they got it right.",
  "Questa la fa chi tiene il telefono.": "This one is for whoever holds the phone.",
  "Questa la fate insieme.": "You do this one together.",
  "Specchio, il primo livello: come ti vedo, come mi vedi.": "Mirror, the first level: how I see you, how you see me.",
  "Radici, il secondo livello: sogni, paure, cose non dette.": "Roots, the second level: dreams, fears, things left unsaid.",
  "Rifugio, il terzo livello: sentirsi al sicuro, prendersi cura a vicenda.": "Shelter, the third level: feeling safe, caring for each other.",
  "La luna dietro la carta dice quanto va a fondo la domanda: falce = leggera, mezza luna = più personale, luna piena = intensa.": "The moon behind the card shows how deep the question goes: crescent = light, half moon = more personal, full moon = intense.",
  "Riscaldamento: 3 carte leggere per arrivare alla serata e raccontarvi la giornata.": "Warm-up: 3 light cards to settle into the evening and share your day.",
  "Una pausa: un gesto o un respiro, per restare in contatto. Fatela o saltatela, come vi va.": "A pause: a gesture or a breath, to stay connected. Do it or skip it, as you like.",
  "L'ultima carta del viaggio.": "The last card of the journey.",
  "Corallo": "Coral",
  "Miele": "Honey",
  "Pistacchio": "Pistachio",
  "Salvia": "Sage",
  "Acquamarina": "Aquamarine",
  "Cielo": "Sky",
  "Lavanda": "Lavender",
  "Orchidea": "Orchid",
  "Scegli un colore": "Pick a colour",
  "Regole del cuore": "Rules of the heart",
  "Ascolta senza difenderti.\n": "Listen without defending yourself.\n",
  "Non esiste una risposta giusta.\n": "There's no right answer.\n",
  "Ogni carta si può mettere in sospeso.\n": "Any card can be set aside.\n",
  "Quello che viene detto qui, resta qui.": "What's said here stays here.",
  "Ci siamo": "We're ready",
  "Fatto": "Done",
  "Salta": "Skip",
  "Chiudi la serata": "End the evening",
  "Lasciala in sospeso": "Leave it set aside",
  "Torna all'elenco": "Back to the list",
  "Fatto, passa": "Done, pass it",
  "Metti in sospeso": "Set aside",
  "Entriamo": "Let's go in",
  "Le carte non sono ancora pronte. Riprova tra un attimo.": "The cards aren't ready yet. Try again in a moment.",
  "Prima di iniziare, parlatene insieme": "Before you start, talk it over",
  "Perché avete voglia di fare questo viaggio, proprio adesso?\n\n": "Why do you want to take this journey, right now?\n\n",
  "Come sta la vostra coppia in questo periodo: serena, stanca, in difficoltà?\n\n": "How is your relationship doing at the moment: calm, tired, going through a rough patch?\n\n",
  "C'è un argomento che per ora preferite lasciare fuori dal gioco?\n\n": "Is there a topic you'd rather leave out of the game for now?\n\n",
  "Cosa farete se una domanda fa male? (fermarvi, abbracciarvi, riprendere un'altra sera…)\n\n": "What will you do if a question hurts? (stop, hug, pick it up another night…)\n\n",
  "Questo gioco può aiutarvi a parlarvi, ma non sostituisce un terapeuta di coppia. ": "This game can help you talk, but it's not a substitute for a couples therapist. ",
  "Se state attraversando un momento molto difficile, può essere il momento ": "If you're going through a really hard time, it may be the moment ",
  "di farsi accompagnare da un professionista.": "to get support from a professional.",
  "Ne riparliamo un'altra volta": "Let's talk about it another time",
  "Come vi sentite stasera?": "How are you feeling tonight?",
  "Parlatene un attimo, e scegliete insieme.": "Talk about it for a moment, and choose together.",
  "🌙 Serata leggera — niente carte intense": "🌙 A light night — no intense cards",
  "🌗 Come viene — il ritmo normale": "🌗 Go with the flow — the usual pace",
  "🌕 Andiamo a fondo — più carte intense": "🌕 Let's go deep — more intense cards",
  "Volete andare più a fondo?": "Do you want to go deeper?",
  ". Il prossimo livello è ": ". The next level is ",
  "Parliamone": "Let's talk about it",
  "Restiamo in ": "Let's stay in ",
  "Prima di scendere in ": "Before going down into ",
  "Parlatene: è il momento giusto per voi due?\n": "Talk it over: is this the right time for both of you?\n",
  "Se anche solo una persona ha dei dubbi, si resta. Non è una gara.": "If even one of you has doubts, you stay. It's not a race.",
  "Sì, scendiamo insieme": "Yes, let's go down together",
  "Per stasera può bastare": "That might be enough for tonight",
  "Avete fatto ": "You've played ",
  " carte.\n": " cards.\n",
  "Potete chiudere qui e riprendere un'altra sera, oppure continuare ancora un po'.": "You can stop here and pick up another night, or keep going a little longer.",
  "Chiudiamo qui": "Let's stop here",
  "Continuiamo": "Let's keep going",
  "Prima di salutarvi": "Before you say goodnight",
  "A turno, dite una cosa che avete apprezzato stasera della persona che avete accanto.\n\n": "Take turns saying one thing you appreciated tonight about the person next to you.\n\n",
  "Poi, se vi va, un abbraccio.": "Then, if you feel like it, a hug.",
  "Buonanotte 🌙": "Goodnight 🌙",
  "Avete completato il viaggio ✨": "You've completed the journey ✨",
  "Avete attraversato tutte le domande.\n": "You've gone through every question.\n",
  "Potete ricominciare da capo: le stesse domande, tra qualche mese, possono avere risposte nuove.": "You can start again from the beginning: in a few months, the same questions may have new answers.",
  "Ricominciamo": "Let's start again",
  "Torna alla home": "Back to home",
  "Ho capito": "Got it",
  "Scegliamo i colori": "Let's pick our colours",
  "Torniamo a giocare": "Back to the game",
  "Ho capito, iniziamo": "Got it, let's start",
  "Volete uscire dalla serata?": "Do you want to leave the evening?",
  "La serata resta salvata: dalla home potete riprenderla dalla stessa carta.": "The evening stays saved: you can resume it from the same card on the home screen.",
  "Continuiamo a giocare": "Keep playing",
  "Esci": "Leave",
  "Suggerimento: toccate le scritte sulla carta per sapere cosa significano. ": "Tip: tap the words on the card to see what they mean. ",
  "Il «?» in alto riapre la guida.": "The “?” at the top opens the guide again.",
  "Stasera · carta ": "Tonight · card ",
  "Salva i colori": "Save colours",
  "Iniziamo": "Let's start",
  "Il suggerimento iniziale ricomparirà alla prossima carta.": "The starting tip will show up again on the next card.",
  "Ok": "OK",
  " carte pronte": " cards ready",
  "Non riesco a caricare le carte. L'app è aperta con Live Server?": "I can't load the cards. Is the app open with Live Server?",
  "Versione ": "Version ",
  "Vuoi davvero cancellare tutto? Colori, carte giocate, in sospeso e preferite verranno eliminati.": "Do you really want to delete everything? Colours, played cards, set-aside cards and favourites will be erased.",
  "Specchio": "Mirror",
  "Radici": "Roots",
  "Rifugio": "Shelter",
  "Prima di guardarvi dentro, guardatevi.\n": "Before looking inside, look at each other.\n",
  "Qui scoprite come vi vede l'altra persona: le piccole cose che nota, ": "Here you discover how the other person sees you: the little things they notice, ",
  "quello che dà per scontato, quello che non vi ha mai detto.": "what they take for granted, what they've never told you.",
  "Qui si scende sotto la superficie: sogni messi da parte, paure, rinunce, cose non dette.\n": "Here you go below the surface: dreams put aside, fears, sacrifices, things left unsaid.\n",
  "Alcune domande saranno intense. Andate piano: non c'è fretta e non c'è una risposta giusta.": "Some questions will be intense. Go slowly: there's no rush and no right answer.",
  "Dopo aver visto le radici, si costruisce il rifugio: ": "Once you've seen the roots, you build the shelter: ",
  "cosa vi fa sentire al sicuro, di cosa avete bisogno, ": "what makes you feel safe, what you need, ",
  "come prendervi cura a vicenda.": "how to take care of each other.",
  "leggera": "light",
  "media": "medium",
  "intensa": "intense",
  "Legge": "Reads",
  "Risponde": "Answers",
  "⋯ Altro": "⋯ More",
  "Un gioco per ritrovarsi": "A game to find each other again",
  "Sto preparando le carte…": "Getting the cards ready…",
  "Riprendi la serata": "Resume the evening",
  "Nuova serata": "New evening",
  "In sospeso": "Set aside",
  "Preferite": "Favourites",
  "⚙️ Impostazioni": "⚙️ Settings",
  "© 2026 Luna · Tutti i diritti riservati": "© 2026 Luna · All rights reserved",
  "Scegliete colori e nomi": "Pick your colours and names",
  "Durante il gioco la carta si colora di chi tiene il telefono: è il suo turno di leggere la domanda all'altra persona.": "During the game, the card takes the colour of whoever holds the phone: it's their turn to read the question to the other person.",
  "Tu": "You",
  "Il tuo nome (facoltativo)": "Your name (optional)",
  "L'altra persona": "The other person",
  "Il suo nome (facoltativo)": "Their name (optional)",
  "Indietro": "Back",
  "Carte precedenti": "Previous cards",
  "Preferita (primo colore)": "Favourite (first colour)",
  "Preferita (secondo colore)": "Favourite (second colour)",
  "Carta intensa": "Intense card",
  "Ve la sentite di scoprirla?": "Do you feel like turning it over?",
  "Scopri": "Turn over",
  "Mettila in sospeso": "Set it aside",
  "‹ Precedente": "‹ Previous",
  "Successiva ›": "Next ›",
  "Torna alla carta di adesso": "Back to the current card",
  "⏸ Facciamo una pausa": "⏸ Let's take a break",
  "↓ Più a fondo": "↓ Go deeper",
  "Annulla": "Cancel",
  "Facciamo una pausa": "Let's take a break",
  "Inspira": "Breathe in",
  "Espira": "Breathe out",
  "Va bene fermarsi. Quando una conversazione si scalda, il corpo ha bisogno di tempo per calmarsi: di solito almeno venti minuti.": "It's okay to stop. When a conversation heats up, the body needs time to calm down: usually at least twenty minutes.",
  "Prima di allontanarvi, ditevi quando riprendete. Nel frattempo fate qualcosa che vi calma, senza ripensare alla discussione.": "Before you step away, agree on when you'll come back. In the meantime, do something that calms you, without going over the argument.",
  "Quando tornate, ripartite dalla stessa carta.": "When you come back, start again from the same card.",
  "Riprendiamo": "Let's carry on",
  "Chiudiamo per stasera": "Let's stop for tonight",
  "Impostazioni": "Settings",
  "🎨 Cambia i vostri colori": "🎨 Change your colours",
  "📖 Come si gioca": "📖 How to play",
  "💡 Rivedi il suggerimento iniziale": "💡 Show the starting tip again",
  "Zona delicata": "Careful zone",
  "Cancella colori, carte giocate, in sospeso e preferite. Non si può annullare.": "Deletes colours, played cards, set-aside cards and favourites. This can't be undone.",
  "Ricomincia da zero": "Start from scratch",
  "Scorri col dito o tocca «Avanti»": "Swipe or tap “Next”",
  "Salta la spiegazione": "Skip the explanation",
  "Le domande che avete messo da parte. Riapritele quando ve la sentite.": "The questions you've set aside. Open them again when you feel ready.",
  "Tutte": "All",
  "Luna": "Luna",
  "✦ Work in progress": "✦ Work in progress",
  "Legenda": "Legend",
  "1 di 3 · Chiedo il permesso: rispondi \"Consenti\" (a volte la domanda è in alto, piccola)": "1 of 3 · Asking for permission: tap \"Allow\" (sometimes the question is small, at the top)",
  "Il telefono non ha mostrato la domanda sul permesso. Prova dalle impostazioni del browser: Notifiche → consenti per questo sito.": "The phone didn't show the permission question. Try from the browser settings: Notifications → allow for this site.",
  "Permesso per le notifiche non concesso (si può cambiare nelle impostazioni del browser)": "Notification permission not granted (you can change it in the browser settings)",
  "2 di 3 · Preparo il telefono…": "2 of 3 · Getting the phone ready…",
  "L'app non è pronta. Chiudi Luna del tutto, riaprila e riprova.": "The app isn't ready. Close Luna completely, reopen it and try again.",
  "Il telefono non ha risposto mentre attivavo le notifiche. Riprova tra poco.": "The phone didn't respond while turning on notifications. Try again shortly.",
  "3 di 3 · Salvo su Luna…": "3 of 3 · Saving to Luna…",
  "Supabase non ha risposto. Controlla la connessione e riprova.": "Supabase didn't respond. Check your connection and try again.",
  "Lingua": "Language",
  "🌐 Lingua: Italiano": "🌐 Language: English"
};

/**
 * Traduce una frase nella lingua scelta.
 * @param {string} italianText - la frase in italiano (com'è scritta nel codice)
 * @returns {string} la frase tradotta, oppure quella italiana se manca la traduzione
 */
function t(italianText) {
  if (currentLanguage === "en" && EN[italianText] !== undefined) {
    return EN[italianText];
  }
  return italianText;
}

/**
 * Cambia lingua: la salva e ricarica l'app (così tutto, carte comprese, riparte nella lingua nuova).
 * @param {string} language - "it" oppure "en"
 */
function setLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.warn("Non sono riuscito a salvare la lingua:", error);
  }
  location.reload();
}

/**
 * Traduce le scritte già presenti in index.html (titoli, pulsanti, testi).
 * Passa in rassegna tutti i pezzi di testo della pagina e li sostituisce se sono nel dizionario.
 * Traduce anche i suggerimenti dentro i campi (placeholder) e le etichette per chi non vede (aria-label).
 */
function translatePage() {
  document.documentElement.lang = currentLanguage;
  if (currentLanguage === "it") {
    return; // la pagina è già in italiano
  }

  // TreeWalker: un "segugio" che visita uno per uno tutti i pezzi di testo della pagina
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node !== null) {
    // Togliamo spazi e a capo in più, solo per cercare nel dizionario
    const cleanText = node.nodeValue.replace(/\s+/g, " ").trim();
    if (cleanText !== "" && EN[cleanText] !== undefined) {
      node.nodeValue = EN[cleanText];
    }
    node = walker.nextNode();
  }

  document.querySelectorAll("[placeholder], [aria-label], [title]").forEach(function (element) {
    ["placeholder", "aria-label", "title"].forEach(function (attribute) {
      const value = element.getAttribute(attribute);
      if (value !== null && EN[value] !== undefined) {
        element.setAttribute(attribute, EN[value]);
      }
    });
  });
}

translatePage();
