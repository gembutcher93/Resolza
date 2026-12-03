# FURO – Frades Unidos pro sa Rinàschida de Othieri

Capitolo 1: **Othieri** (Ozieri). "Furo" in sardo vuol dire "rubo": è la citazione di Grand Theft Auto. Altri capitoli verranno in altre zone della Sardegna: il nome del gioco (`GIOCO`) e quello del capitolo (`CAPITOLO`) stanno separati in `tools/build.mjs`. "Resolza" ora è solo il nome dell'arma (il coltello pattadese). Il dominio resolza.pages.dev, il repo e le chiavi di salvataggio (`resolza_*`) restano così.

**Dalla 0.20 la web app è la versione di prova (demo) ed è congelata**: solo correzioni di bug, niente funzioni nuove. Il gioco vero si fa in Godot in un altro repo. Aggiunte grosse dopo il congelamento, chieste da Gem: la 0.21 (ospedale, Rai, il dottor Manunta, Alessia, l'elicottero), la 0.22 (ritratti) e la 0.23 (terreno morbido, alberi per specie, Oschiri con Vicky, codici dal vero con i QR).

Gioco mobile 2D visto dall'alto, stile GTA 1, ambientato nel Logudoro vero (Ozieri, San Nicola, Chilivani, Tula, Nughedu, Ardara, Ploaghe, Mores, Erula, Oschiri). PWA in un unico file HTML, pubblicata su Cloudflare Pages da questo repo.

Autore: Gem (tatuatore e sviluppatore, Ozieri). Parla italiano, tono informale, lo chiama "amico". Testa sul telefono (Realme GT2 Pro, Chrome Android).

## Come si lavora

- **Non modificare mai `index.html` a mano.** Si modificano i file in `src/` e si lancia `node tools/build.mjs`, che scrive nella radice del repo `index.html`, `sw.js`, `manifest.webmanifest`, `_headers`. Cloudflare Pages serve la radice.
- Ogni rilascio: alza `src/version.txt` (es. 0.12 → 0.13). Il build mette la versione nel titolo e nel nome della cache del service worker, così i telefoni scaricano la versione nuova.
- Il build fa il controllo di sintassi (`node --check`) e si ferma se c'è un errore.
- Prova nel browser: `npm i` (installa Playwright) e `npx playwright install chromium` una volta, poi `node tools/smoke.mjs` → screenshot in `tools/shots/` ed errori JS a schermo. Allarga lo smoke test quando aggiungi cose nuove.
- Guarda sempre gli screenshot prima di dire che una cosa grafica è fatta.
- Commit piccoli, uno per blocco di lavoro, messaggi in italiano. Push solo quando Gem dice ok.

## Architettura (src/)

I moduli sono script classici concatenati in quest'ordine dentro un solo `<script>`: `core.js`, `interior.js`, `shops.js`, `story.js`, `intro.js`, `people.js`, `life.js`, `demo.js`, `ospedale.js`, `ritratti.js`, `oschiri.js`, `codici.js`, `impostazioni.js`. Condividono le variabili globali (const/let): un modulo può usare quelle dei precedenti al caricamento, e quelle dei successivi solo dentro funzioni chiamate dopo.

- `data.json` → costante `D`. Mappa da OpenStreetMap, quantizzata a 0,5 m. Unità del mondo: **10 px = 1 m** (`PXM`). `D.P` = punti d'interesse `[cat, x, y, nomeIdx, tipoIdx]` (coordinate × `U`=5 → px). `D.HG` altimetria (griglia 50 m), `D.VG` vegetazione (griglia 50 m), `D.MS` luoghi della missione, `D.L` etichette.
- Proiezione usata per i dati (`tools/prep/prep2.py`): `x_m = (lon − 8.642) · cos(40.65°) · 111320`, `y_m = (40.814 − lat) · 110540`. Px = metri × 10. Serve per piazzare qualunque cosa da coordinate GPS.
- **core.js**: rendering a canvas, strade (grafo `EDGES`/`ADJ`, A* per la polizia), edifici, terreno a pezzi da 64 m a 8 px/m con confini morbidi, texture per materiale e muretti a secco (`groundStep`, `paintMat`), ombreggiatura bicubica (`shadeChunk`), alberi per specie da sprite (`treeSprite`, PNG di Gem in `assets/alberi/`, vedi `docs/alberi.md`) e chioma (il giocatore a piedi passa sotto, buco radiale). Come rifarli in Godot: `docs/terreno-e-alberi.md`, collisioni, auto e traffico, pedoni (`makePed`, `updatePed`, `drawPed`), animali, soldi, minimappa e mappa grande, HUD. Ordine di disegno: terreno → aree → strade/ferrovie → pedoni → storyDraw → porte → auto → edifici → animali → chioma → ombreggiatura colline → giocatore → etichette.
- **interior.js**: sistema degli interni (`INT`, `enterInterior`, `exitInterior`, `renderInterior`), studio di Gem (`STUDIO_INT`), porte sulla mappa (`enterable`, `doorOf`, `nearDoor`, `enterDoor`, `drawDoors`), servizi dentro i locali (`useService`).
- **shops.js**: tipo di locale (`shopKind`: farmacia, tabacchi, abiti, parrucchiere, forno, market, ferramenta, bar, ristorante), interni generati per tipo (`makeShopInterior`), Pizzeria Sanna a due piani con scale (`makePizzeria`, `checkStairs`), arredi (`drawFurniture`), lavoretti (`SIDE`, `startJob`, `sideUpdate`). In cima c'è l'IIFE che aggiunge i locali che OSM non ha (Cantaro): **è il modello da seguire per aggiungere locali mancanti**.
- **story.js**: salvataggio (localStorage), aspetto del personaggio e `drawPerson`, dialoghi (`say`, `SPEAKERS`), telefonate, banner, armi (`WEAPONS`) e `attack`, nemici (`foes`), missione 1 (`M1`), audio sintetizzato WebAudio, menu, creazione personaggio.
- **intro.js**: intro di circa 70 s (sette scene dal 215 a.C. a Othieri oggi), tutta vettoriale. Ogni scena ha una lista di lavori (`jobs`) che disegnano i piani fermi su canvas fuori schermo, uno per fotogramma durante la scena prima; `draw` sposta solo i piani e le figure. Audio dell'intro (launeddas, tamburo, vento) in `IA`. Logo: `assets/logo/` (file separati, nella cache del service worker); lo sfondo grigio dei PNG/WebP si toglie al caricamento (`keyOut`). L'intro parte da sola solo la prima volta (`furo_intro_vista`). Sfondo del menu: gli stessi piani della scena 7 senza bande, a 30 fps (20 dopo 20 s), `menuFrame` in `MB`; si ferma con `hideMenu`. Nello smoke test: `introSeek(t)` e `node tools/smoke.mjs intro` per provare solo intro e menu.
- **life.js**: zaino (`ITEMS`, `addItem`, `removeItem`, `useItem`), ruota delle armi, HUD compatto (riquadro con "i" per i dettagli, obiettivo comprimibile), reazioni dei pedoni (`hitPed`, `pedSpecial`: KO, rissosi che reagiscono, paurosi che scappano).
- **demo.js**: versione di prova. Schermata "Fine della prova" dopo la missione 1 (una volta, `furo_demo_fine`; poi "La demo" in pausa), 20 codici a barre (`CODES`, trovati in `furo_codici`; il 20 è il premio di Sos manifestos, il 5 sta nel parcheggio sotterraneo), griglia "Codici" in pausa, bus ARST come viaggio rapido (`STOPS` da `data/fermate.json`, inclusa nel build come `FERMATE`), quattro secondarie con personaggi inventati (`NPCS`, `startSQ`, `QST`; riusano `SIDE` per obiettivo, timer e anello verde; finite in `furo_secondarie`), notte solo durante Sos manifestos (`NIGHT`, ronde in `GUARDS`). Un solo pulsante azione `#btnAct` (SCANSIONA / ATTACCA / PARLA / BUS, tasto R).
- **ospedale.js** (0.21): ospedale Antonio Segni in via San Michele. Sbarra all'inizio di via Colle Cappuccini (si alza con le auto) con il gabbiotto e **Rai** (guardia giurata, fratello di Gem); ingresso principale col gazebo; interni a 4 piani (`HOSP`, ascensore con menu `openLift`, scale), tetto con l'eliporto (`ROOF`), laboratorio chiuso del **dottor Antonio Manunta** (`LAB`, la forgia "disponibile nel gioco completo"), pronto soccorso separato dal vicolo San Michele (`PSI`: dopo un KO ti risvegli lì), commissariato davanti al Comune (`POLI`: dopo l'arresto ricompari fuori). Missioni: *Sas copuletas* e *Su furbu de sa sbarra* (Rai), *Su moscone* (elicottero, `HELI`, `heliStep`), *Origas longas* (Alessia da Supio, cioè la Pizzeria Sanna del Cantaro: barra del divertimento, sbronza, minigioco delle parole). Ritratti disegnati nei dialoghi (`portrait`, `SPEAKERS[k].por`). Rai, il dottore e Alessia sono persone vere: solo in positivo.
- **ritratti.js** (0.22): ritratti dei dialoghi per tutti i parlanti, disegnati in vettoriale da `src/ritratti.json` (costante `RITRATTI`: viso, pelle, capelli, barba, occhiali, segni, vestiti). Espressioni `normale`/`ride`/`arrabbiato`/`sorpreso` per battuta (terzo elemento o prefisso `[ride]`). Chi parla a sinistra con nome e soprannome, l'altro a destra scurito. Se c'è `assets/ritratti/<id>_<espressione>.png` usa quello (elenco in `docs/ritratti.md`). Gem ha anche `gem_maschera` (parlante `incognito`).
- **oschiri.js** (0.23): Vicky nella piazza del Comune di Oschiri dopo la missione 1 (`talkVicky`) e le missioni delle panadas di Bachisia (inventata): *Su furgone furadu*, *Sas consegnas* (inseguitori `ai:'goon'`, `aiGoon`), *Su magasinu* (interno `MAGI`). Furgone con `keep` (non sparisce) e barra del carico (`oCarico`).
- **codici.js** (0.23): i 10 codici dal vero. Nel gioco solo le impronte SHA-256 col sale (`src/codici-vero.json` → costante `CODVERO`); si sbloccano con `?c=CODICE` o in Pausa → Codici → Dal vero; 5 errori = 30 s di attesa; ricompense cosmetiche sulla Panda di partenza (`PANDA`), sul furgone di Bachisia, su Gem, coppola, graffito. `node tools/qr.mjs` crea QR, cartoline A6 e l'elenco in chiaro in `build/qr/` (fuori da git): l'indirizzo del gioco è in cima allo script.
- **impostazioni.js** (0.24): Pausa o menu → Impostazioni: interruttore "Mostra fps" (`furo_mostra_fps`) e Crediti a scorrimento. Testi dei crediti (ringraziamenti, fonti con licenza e dicitura) in `src/crediti.json` → costante `CREDITI`; `VERSIONE` = src/version.txt. Ogni nuova fonte di dati va aggiunta lì.
- Viaggi rapidi (demo.js): bus ARST tra fermate della stessa linea (`STOPS`, da data/fermate.json; le 5 fermate di Oschiri e la linea "Ozieri – Oschiri" sono aggiunte a mano), treno Chilivani ↔ Oschiri (`STAZ`). Indirizzo del gioco: https://furo.gembutcher.com (`DEMO_URL`, `GAME_URL` in tools/qr.mjs); resolza.pages.dev resta valido.
- `battute.json`: tutte le battute di Rai, del dottore, di Alessia e di Gem e le frasi del minigioco. Gem le rivede con loro: si cambia solo questo file e si rilancia il build (diventa la costante `BATTUTE`).
- `head.html` / `tail.html`: CSS e markup dell'HUD, overlay, menu.

`data/fermate.json`: 111 fermate ARST vere dentro la mappa (dal GTFS ufficiale): `[nome, x_m, y_m, [linee]]`, stessa proiezione (px = metri × 10).

## Regole sul contenuto (non negoziabili)

- I cattivi (i potenti, gli scagnozzi, i tombaroli) sono **inventati**. Nessuna persona reale in ruolo negativo.
- Le attività commerciali vere compaiono solo in modo neutro o positivo.
- Luca (titolare dello studio Podere 173), Vittoria (Vicky) e Aldo (solo "Aldo" o "Aldo Tinks", **mai un cognome**) sono colleghi di Gem, persone vere: solo ruoli positivi. Ufficialmente non c'entrano con la rivolta e restano anonimi; che siano del gruppo si capisce solo da battute e sguardi.
- Non ricalcare immagini di Google Maps nei dati della mappa. Gli screenshot in `docs/riferimenti/` servono solo a capire **dove** sta una cosa (Gem li ha fatti per indicare posizioni); le forme vengono da OpenStreetMap o si disegnano a mano.
- Testi in italiano; nomi in sardo dove Gem li dà (es. "Su punzu de bronzu", con la Z).

## Prestazioni

Si gioca sul telefono: niente allocazioni per frame nei cicli caldi, cache su canvas per ciò che non cambia (come terreno e alberi), griglie spaziali per le ricerche (`grid`, `egrid`, celle `CS`=1000 px). Controlla gli FPS dopo ogni modifica grafica pesante.

## Lavoro da fare

Vedi `docs/TODO.md`. Storia: `docs/bibbia.md` (la esporta Gem). Missioni arcane: `docs/missioni-arcane.md`.
