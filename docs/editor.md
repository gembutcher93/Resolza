# L'editor della mappa

Indirizzo: **https://furo.gembutcher.com/editor.html** (vale anche `resolza.pages.dev/editor.html`).
Non è collegato dal gioco e chi gioca non lo vede. Le modifiche restano sul telefono di chi lo usa finché non le esporta.

La mappa si disegna con lo stesso codice del gioco. Dopo una modifica tocca **⟳** (Aggiorna): la pagina si ricarica e i dati
vengono rifatti con le correzioni, così vedi esattamente il gioco. Prima di Aggiorna la modifica si vede disegnata sopra, tratteggiata.

## Dal telefono

- **Muoversi:**
  - un dito sposta la mappa;
  - due dita zoomano;
  - un tocco seleziona.
- **Modificare quello che c'è** (strumento **Seleziona**): tocca una scala, una strada, un edificio, una piazza o un'attività, poi trascina le maniglie:
  - bianche: i punti;
  - blu ✥: sposta tutto;
  - viola ⟲: gira;
  - gialla: l'attività;
  - verde: la porta.

  Il pannello in basso ha:
  - larghezza, senso unico, carrabile;
  - ✂ Taglia dove finisce;
  - ＋/− punto;
  - pavimento, piani;
  - commento, Elimina, Com'era.
- **Aggiungere** dalla barra in basso:
  - Scalinata, Strada, Piazza, Edificio, Ponte, Muro, Livello, Attività, Oggetto;
  - Nota (freccia + testo) e A mano (disegno libero), per le cose che gli strumenti non sanno fare.

## Pulsanti in alto

- **Cerca** una via o un posto.
- **↶ ↷** annulla e ripeti.
- **🧲** aggancio agli angoli, ai bordi e agli assi (15°).
- **☰** livelli:
  - si possono spegnere strade, marciapiedi, scale, edifici, ponti, verde, attività;
  - si possono accendere muri e ringhiere, collisioni (rosso = si blocca chiunque, arancio = solo le macchine) e livelli di altezza.
- **⟳** Aggiorna.
- **▶ Prova** apre il gioco nel punto che guardi, con le tue correzioni. In prova il gioco non salva niente.
- **⬇ Zip** esporta il pacchetto da mandare a Claude: `correzioni.json`, l'elenco e le foto prima e dopo di ogni zona toccata, fatte da sole.
- **⬆** importa un `correzioni.json` (o lo zip) per continuare a lavorarci.

## Dal PC

- Mouse: trascina per spostare, rotellina per lo zoom.
- Tastiera:
  - Ctrl+Z / Ctrl+Y annulla e ripete;
  - Canc elimina;
  - Invio finisce un disegno;
  - Esc annulla;
  - le frecce spostano la mappa.

Formato del file e come si applica: `docs/correzioni.md`. Collaudo completo: `node tools/editor-collaudo.mjs`.

## Editor v2 (0.31)

- `editor.html` è un guscio: dentro c'è `editor-app.html` (gioco + editor). Dopo ogni modifica la mappa si rifà da sola e riprende camera, selezione, strumento, annulla/ripeti.
- Seleziona prende tutto: correzioni, oggetti messi a mano (◆, da `src/oggetti.json`, correzione `ogg`), ponti dei dati (correzione `ponte` con `rif`), strade, edifici, piazze, attività. Più cose sotto il dito → lista per scegliere.
- Maniglie: punti, ✥ sposta, ⟲ gira, ◢ ridimensiona. Pannello con le proprietà numeriche, ⧉ Duplica, 🗑 Togli, ↺ Com'era.
- Strumento ⛰ Terreno: alza, abbassa, spiana a quota, ammorbidisci, rampa tra due punti (raggio, forza). Correzione `terreno` a celle da 2 m; `livello` con `altezza` e bordo `muro`/`scarpata`.
- Livelli nuovi: oggetti, ritocchi del terreno, pendenze delle vie (verde → rosso).
- Test: `node tools/editor-test.mjs` sposta ogni tipo di 5 m e controlla in Prova.
