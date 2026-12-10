# Correzioni della mappa (`data/correzioni.json`)

Le correzioni fatte con l'editor (`editor.html`) **non toccano i dati di OpenStreetMap** (`src/data.json`).
Si applicano sopra ogni volta che si costruisce il gioco: se un giorno riscarichiamo i dati, le correzioni restano.

- `src/correzioni.js` gira **prima** di `core.js` e cambia i dati: strade e scale, piazze, edifici, ponti.
- `src/correzioni-dopo.js` gira **dopo** che il mondo è costruito: muri, livelli, porte, attività, oggetti.
- Le **bozze** di Gem stanno sul suo telefono (`localStorage`, chiave `furo_editor_corr`). Valgono solo:
  - nell'editor;
  - nel gioco aperto da "Prova nel gioco" (`index.html?prova=1&x=..&y=..`). In questo modo il gioco parte lì e **non salva niente**.
- Chi gioca normalmente vede solo quello che è in `data/correzioni.json`.

## Formato

JSON semplice, leggibile anche da Godot.

Coordinate in **metri**, nella stessa proiezione dei dati:
- `x_m = (lon − 8.642) · cos(40.65°) · 111320`
- `y_m = (40.814 − lat) · 110540`

Nel gioco web 1 m = 10 px.

```json
{ "versione": 1, "correzioni": [ { "id": "c…", "tipo": "…", "quando": "2026-12-07", "commento": "…", … } ] }
```

Campi comuni:
- `id`: unico;
- `tipo`;
- `quando`: data;
- `commento`: facoltativo;
- `elimina: true`: toglie l'elemento dalla mappa;
- `annullata: true`: la correzione non vale più (resta per la storia).

| tipo | campi | cosa fa |
|---|---|---|
| `strada` | `rif:{nome,a,b}` (estremi della strada OSM, per ritrovarla), oppure `nuova:1`; `punti`, `larghezza` (m), `sensoUnico` (0, 1 nel verso dei punti, −1 al contrario), `carrabile`, `classe` (residential, footway, steps…), `sale` (scale: `a`/`b`, il capo verso cui si sale) | sposta i punti, taglia, cambia larghezza, senso unico, carrabile o pedonale. Le **scalinate** sono strade con `classe:"steps"`. Il grafo di traffico e polizia si rifà lungo i punti nuovi. |
| `area` | `rif:{centro}` o nuova; `poligono`, `pavimento` (lastre, cotto, porfido, asfalto, ghiaia, granito, erba) | piazze e aree pedonali |
| `edificio` | `rif:{centro}` o nuovo; `poligono`, `piani`, `altezza` | aggiunge, sposta gli angoli, cancella (piani e altezza per ora servono solo a Godot) |
| `ponte` | `da`, `a`, `classe`, `ponte` (`ponte` o `sottopasso`), `sopra` (`strada` o `pedoni`) | passaggio sopra (con ringhiere) o sotto |
| `muro` | `punti`, `stile` (muro, muretto, ringhiera, recinzione), `ferma` (`tutti`, `auto`, `pedoni`) | linee che bloccano |
| `livello` | `poligono`, `quota` (`alto`/`basso`), `bordo`, `collegamenti:[[x,y]…]` | zona più alta o più bassa: niente macchine, ombra o luce, muretto sul bordo aperto ai collegamenti |
| `attivita` | `poi:{nome,at}` (quella dei dati) oppure `nuova:{nome,tipo,cat}`; `pos`, `porta`, `nome` | sposta un'attività o la sua porta, ne aggiunge una, la cancella |
| `oggetto` | `cosa` (panchina, lampione, fontana, albero, sbarra, paletti), `pos`, `angolo`, `fine` (sbarra e paletti) | arredi |
| `nota` | `freccia:[[x,y],[x,y]]` o `tratto:[…]` (a mano libera), `testo` | cose che l'editor non sa fare: le leggo e le faccio io |

## Quando arriva un pacchetto (`furo-correzioni-AAAA-MM-GG.zip`)

1. **Leggere:** `leggimi.txt` (l'elenco) e le foto `zona-NN-prima.jpg` / `zona-NN-dopo.jpg`.
2. **Applicare:** copiare `correzioni.json` in `data/correzioni.json` e lanciare `node tools/build.mjs`. Nell'editor, le correzioni che non trovano più il loro elemento sono segnalate in `CORR_ERR` (console).
3. **Fare le note** (tipo `nota`) a mano nel codice; poi toglierle dal file o segnarle `annullata`.
4. **Controllare:**
   - `node tools/strade.mjs --ozieri`: nessuna strada carrabile bloccata;
   - `node tools/smoke.mjs`.
5. **Commit e risposta:** fare il commit e dire a Gem cosa è fatto e cosa no.

## Novità 0.31

- `{tipo:'ogg', ref, v}` / `{tipo:'ogg', ref, elimina:true}`: oggetti messi a mano (elenco in `docs/oggetti.md`, valori in `src/oggetti.json`).
- `{tipo:'ponte', rif:{da,a}, da, a, larghezza, elimina}`: ritocca un ponte dei dati.
- `{tipo:'terreno', cella:2, celle:{"i,j":metri}}`: ritocchi del terreno sommati a `hAt`.
- `livello` con `altezza` (m) e `bordo: muro|scarpata|nessuno`.
