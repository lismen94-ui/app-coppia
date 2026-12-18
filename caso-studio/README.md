# Caso studio: Luna

Luna è un gioco di carte per **ritrovarsi in coppia**: domande che vanno sempre un po' più a fondo, da fare in due su un solo telefono che passa di mano. Non ci sono punti, vincitori o timer.

In questa pagina racconto come l'ho costruita: i problemi che ho incontrato, le scelte che ho fatto e perché, con il prima e il dopo.

> Gli screenshot usano **carte di esempio**: le domande vere del mazzo sono protette e non compaiono qui.

**In breve**

| | |
|---|---|
| Cos'è | Web app installabile sul telefono (PWA), funziona anche senza internet |
| Tecnologie | HTML, CSS, JavaScript senza librerie esterne, Supabase |
| Strumenti | Antigravity, Claude, Git e GitHub |
| Tempi | prima versione in 4 giorni (27–30 novembre 2026), accesso su invito a dicembre |
| Contenuto | 270 carte scritte apposta, in italiano e in inglese |

---

## 1. Da dove sono partita

Mi ha ispirato un gioco di carte di conversazione per coppie. Volevo qualcosa di simile ma **tutto mio**: con domande originali, un percorso che va piano piano più a fondo e nessuna pressione.

Prima di scrivere codice ho messo per iscritto due documenti:

- **il game design**: come funziona una serata, i livelli (Specchio, Radici, Rifugio), cosa succede con le carte più intense e cosa **non** deve esserci;
- **il piano di sviluppo**, diviso in fasi. Ogni fase si chiude sempre allo stesso modo: scrivo il codice, lo provo, faccio il commit e mi faccio spiegare cosa è stato fatto.

## 2. Come ho lavorato con l'AI

Ho lavorato con un agente AI dentro l'editor. Per non farmi scrivere tutto senza capire, gli ho dato delle **regole scritte** (il file `AGENTS.md`), tra cui:

- chiedere conferma prima di scrivere codice nuovo, e fare una domanda alla volta;
- solo HTML, CSS e JavaScript "puri": **niente framework e niente librerie**, così posso leggere e capire ogni riga;
- nomi chiari in camelCase e commenti in italiano che spiegano il *perché*;
- linguaggio neutro in tutti i testi (vedi la decisione 3).

I 41 commit del repository raccontano il percorso fase per fase.

---

## 3. Le decisioni

### Decisione 1: una serata con un andamento, non carte a caso

**Il problema.** Se le carte escono a caso, può capitare una domanda molto profonda appena ci si siede, quando nessuno è ancora pronto.

**La scelta.** Ogni serata segue una curva, come una conversazione vera:

1. **riscaldamento**: 3 carte leggere per arrivare ("come arrivi stasera?");
2. **"Come vi sentite stasera?"**: la coppia sceglie insieme quanto andare a fondo;
3. **salita, cuore e discesa**: prima le domande più leggere, poi quelle più intense, poi due morbide per chiudere;
4. **un piccolo rituale finale**.

Le domande non si ripetono finché il mazzo non è finito, e si passa al livello successivo solo se lo decidete in due.

<img src="img/serata-come-vi-sentite.jpg" width="260" alt="La schermata Come vi sentite stasera, con tre scelte: serata leggera, come viene, andiamo a fondo">

---

### Decisione 2: le carte intense arrivano coperte

**Il problema.** Alcune domande toccano cose delicate. Leggerle all'improvviso può mettere a disagio.

**La scelta.**

- Le carte intense compaiono **coperte**, con la scritta "Ve la sentite di scoprirla?" e due scelte: **Scopri** oppure **Mettila in sospeso**. Nessuna delle due è sbagliata.
- Le carte messe in sospeso finiscono in un elenco comune, e si possono riprendere quando ve la sentite.
- Dopo una carta intensa arriva **una carta di calma** prima di passare il telefono, per non andare subito alla domanda successiva.

| Coperta | Scoperta | Subito dopo |
|---|---|---|
| <img src="img/carta-intensa-coperta.jpg" width="220" alt="Carta intensa coperta con i pulsanti Scopri e Mettila in sospeso"> | <img src="img/carta-intensa-scoperta.jpg" width="220" alt="La stessa carta scoperta, con la luna piena dietro il testo"> | <img src="img/carta-calma.jpg" width="220" alt="Carta bonus Un momento di calma"> |

---

### Decisione 3: un linguaggio che va bene per ogni coppia

**Il problema.** Nelle prime versioni i testi davano per scontato un "lui" e una "lei", e usavano il maschile per tutti ("l'altro", "pronti tutti e due"). Ma Luna è per **ogni** coppia.

**La scelta.** Ho riscritto tutti i testi in modo neutro e l'ho aggiunta come regola fissa per l'AI, così anche i testi nuovi nascono già giusti.

| Prima | Dopo |
|---|---|
| 🗣️ Leggila all'altro | 🗣️ Leggila all'altra persona |
| 🤝 Rispondete tutti e due | 🤝 Rispondete a turno |
| Siete pronti a scoprirla? | Ve la sentite di scoprirla? |
| Ognuno dica all'altro una cosa che ha apprezzato di lui o di lei stasera. | A turno, dite una cosa che avete apprezzato stasera della persona che avete accanto. |
| Uno chiede, l'altro risponde | Un benvenuto a voi due |

---

### Decisione 4: le spiegazioni solo quando servono

**Il problema.** All'inizio l'app spiegava tutto con dei pop-up che si aprivano da soli durante il gioco. Interrompevano la conversazione proprio mentre si stava parlando.

**La scelta.** Le spiegazioni si aprono **solo se le chiedete**. Basta toccare una scritta sulla carta (il livello, i pallini, l'etichetta) per sapere cosa significa, e il "?" in alto riapre la guida. Alla prima carta compare un solo suggerimento discreto, una volta sola.

**Cosa ho scartato.** I pop-up automatici, anche se "aiutano": in un gioco di conversazione, a guidare devono essere le persone, non l'app.

| Prima | Dopo |
|---|---|
| <img src="img/spiegazioni-prima.jpg" width="260" alt="Un pop-up Si comincia piano copre metà dello schermo"> | <img src="img/spiegazioni-dopo.jpg" width="260" alt="Un piccolo suggerimento sopra la carta, il gioco resta visibile"> |

---

### Decisione 5: la luna dietro la carta (sei tentativi)

**Il problema.** Volevo far capire **quanto va a fondo una domanda** senza scriverlo: una falce per le domande leggere, mezza luna per quelle più personali, la luna piena per quelle intense. Il difficile era trovare l'equilibrio: abbastanza visibile da notarla, ma mai più forte del testo.

**La scelta.** Ci sono voluti sei tentativi, provati ogni volta sul telefono:

![Sei versioni della luna dietro la stessa carta, da sinistra a destra](img/luna-sei-tentativi.jpg)

1. la prima luna: si vedeva appena;
2. più visibile;
3. molto più accesa: si vedeva benissimo, ma rubava la scena alla domanda;
4. senza sfumature: si vedeva su tutti i telefoni, ma era troppo dura;
5. sfumata e leggera, ma visibile;
6. la versione finale: la falce un po' più marcata.

**Cosa ho imparato.** Un dettaglio grafico va provato su più schermi, non solo su quello del computer, e la versione giusta spesso sta a metà tra due tentativi sbagliati.

---

### Decisione 6: la serata non si perde

**Il problema.** Sul telefono capita di chiudere l'app per sbaglio, o di toccare il tasto "indietro". Prima si perdeva la serata e si ripartiva da capo.

**La scelta.**

- La serata si salva **a ogni carta**, sul telefono. Riaprendo l'app compare **"Riprendi la serata"**, che riporta alla stessa carta e allo stesso turno. Vale per 3 ore, poi riparte una serata nuova.
- Il tasto "indietro" del telefono non chiude più l'app: durante il gioco chiede "Volete uscire dalla serata?".

| Prima | Dopo |
|---|---|
| <img src="img/serata-salvata-prima.jpg" width="260" alt="La home senza il pulsante per riprendere"> | <img src="img/serata-salvata-dopo.jpg" width="260" alt="La home con il pulsante Riprendi la serata"> |

---

### Decisione 7: Luna su invito

**Il problema.** Luna è pubblicata con GitHub Pages, che nel piano gratuito funziona solo se il repository è **pubblico**. Ma le carte erano dei file nel repository: chiunque poteva aprirle e leggerle tutte, anche senza giocare.

**Le strade che ho valutato.**

- *Rendere privato il repository*: le carte sarebbero state nascoste, ma l'app avrebbe smesso di funzionare.
- *Lasciare tutto com'era*: le carte, cioè la parte più personale del progetto, restavano visibili a chiunque.

**La scelta.** Ho spostato le carte in un database (Supabase) e reso Luna **su invito**:

1. mando il link; chi lo apre scrive la sua email e riceve un codice;
2. resta in attesa finché **io** non accetto la richiesta dalla pagina "Invitati";
3. il database consegna le carte **solo** alle persone accettate (lo controlla il database stesso, non l'app, quindi non si può aggirare dal browser);
4. a ogni nuova richiesta mi arriva **una notifica sul telefono**.

Per rispettare la regola "niente librerie" l'app parla con Supabase usando solo `fetch()`, in un unico file (`js/cloud.js`) commentato passo per passo.

| Accesso | In attesa | Pagina Invitati |
|---|---|---|
| <img src="img/invito-accesso.jpg" width="220" alt="Schermata di accesso: Luna è un gioco su invito, scrivi la tua email"> | <img src="img/invito-attesa.jpg" width="220" alt="Richiesta inviata, in attesa di essere accolta"> | <img src="img/invito-invitati.jpg" width="220" alt="Elenco degli invitati con i pulsanti Accetta e Rifiuta"> |

*(Le email negli screenshot sono inventate.)*

---

## 4. Risultato

- Una web app che si installa sul telefono e funziona anche offline.
- 270 carte scritte apposta, in italiano e in inglese.
- Accesso solo su invito, con la notifica quando qualcuno chiede di entrare.
- Un codice che posso leggere e spiegare, file per file.

## 5. Prossimi passi

- Giocare un'intera serata in coppia e annotare cosa cambiare.
- Nuove categorie di carte, già previste: "Ci stiamo conoscendo" e "Momento difficile".
