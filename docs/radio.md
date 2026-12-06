# Radio di FURO: come mettere la musica vera

Ogni stazione della radio (in macchina, elicottero e aereo) suona **musica generata dal gioco** (audio.js → `STY`), originale e senza diritti.
Se nella sua cartella ci sono dei file audio, la stazione suona **quelli**, in ordine casuale, al posto della musica generata.

## Cartelle

| Stazione | Cartella |
|---|---|
| Radio Nuraghe | `assets/radio/nuraghe/` |
| Bassa Frequenza | `assets/radio/bassa/` |
| Strada 07014 | `assets/radio/strada/` |
| Reggaeton Logudoro | `assets/radio/reggaeton/` |
| Martello | `assets/radio/martello/` |
| Radio Hangar (Luciennn) | `assets/radio/hangar/` |

L'`id` della stazione (il nome della cartella) sta in `src/radio.json`.

## Formato

- **mp3** (128–192 kbps) oppure **ogg/opus** (96–128 kbps). Vanno anche `.m4a`.
- Durata consigliata: **2–4 minuti** a brano, al massimo 5–6 MB a file: si scaricano mentre giochi, dal telefono.
- Volume già normalizzato (circa −14 LUFS), così le stazioni hanno tutte lo stesso volume.
- Nomi dei file senza spazi strani, per esempio `01-luciennn-titolo.mp3`. Il nome non compare nel gioco.

## Come si aggiungono

1. Copia i file nella cartella della stazione.
2. Lancia `node tools/build.mjs`: il build legge le cartelle e scrive l'elenco nel gioco (`RADIO_FILES`).
3. Prova, fai il commit e il push.

I file non entrano nella cache del service worker all'installazione: si scaricano solo quando la stazione suona.
Il volume della radio è quello di **Musica** (Impostazioni → Audio).

## Permessi

Solo brani di cui abbiamo il **permesso scritto** dell'artista (per esempio i pezzi di Luciennn per Radio Hangar).
Quando ci sono brani veri, aggiungi l'artista nei crediti: `src/crediti.json` → `musica`.

## Testi dei DJ e pubblicità

Stanno in `src/radio.json`: nomi delle stazioni, DJ, frasi e pubblicità finte (tutte inventate, niente marchi veri).
Si cambia solo quel file e si rilancia il build.
