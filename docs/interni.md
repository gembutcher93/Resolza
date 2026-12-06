# Interni (dalla 0.28)

Gli interni dei locali si generano da soli (`src/interni.js`): la pianta segue il contorno vero dell'edificio nei dati OSM,
con la porta sulla via giusta in basso, le finestre sui lati verso la strada, muri spessi, il retro nei locali grandi,
pavimenti veri e mobili disegnati in codice. Il seme è legato all'edificio: ogni locale resta sempre uguale.
Restano disegnati a mano come prima: studio, Supio (Pizzeria Sanna), Cardinale, Bar Nazionale, La Centrale, Hangar, ospedale, commissariato.

## Scrivere a mano la pianta di un locale

In `src/interni.json` si aggiunge una voce con il **nome del locale come nei dati** (quello che compare sulla porta). Vince sul generatore.
Unità: 17 per metro. L'origine è in alto a sinistra; la porta d'ingresso è sempre sul lato in basso (`y = h`).

| Campo | Cosa | Esempio |
|---|---|---|
| `w`, `h` | larghezza e profondità del rettangolo che contiene la stanza | `130`, `210` |
| `porta` | x del centro della porta (sul lato in basso) | `65` |
| `contorno` | (facoltativo) i vertici del muro esterno, anche storti | `[[0,0],[130,12],[126,210],[0,210]]` |
| `pavimento` | `graniglia`, `cementine`, `piastrelle`, `parquet`, `cotto`, `linoleum` | `"graniglia"` |
| `pareti`, `legno` | colori dell'intonaco e del legno dei mobili | `"#ece4d2"` |
| `muri` | muri interni `[x, y, larghezza, altezza]` (lasciare il buco per le porte) | `[[0,72,52,6]]` |
| `stanze` | nome scritto sul pavimento `[nome, x0, y0, x1, y1]` (Bagno e Cucina hanno le piastrelle) | `[["Magazzino",10,14,120,66]]` |
| `mobili` | `[tipo, x, y, larghezza, altezza, {opzioni}]` | `["bancone",34,96,12,62,{"spina":true}]` |
| `persone` | `[x, y, angolo, seduto]` | `[[22,128,0]]` |
| `servizi` | posizioni dei pulsanti del locale (ORDINA, COMPRA…) nell'ordine di sempre | `[[60,128]]` |
| `luci` | aloni delle lampade `[x, y, raggio]` | `[[60,130,40]]` |

Tipi di mobili (`MOB` in `src/interni.js`): `bancone` (opzioni `spina`, `piano`), `bottiglie`, `sgabello`, `tavolo` (`tondo`, `apparecchiato`, `quadri`, `posti`),
`sedia` (`a` = angolo), `frigoGelati`, `slot`, `balilla`, `fornoLegna`, `cucina`, `lavello`, `frigo`, `scaffale` (`merce`: scatole, abiti, scarpe,
alimentari, farmaci, metallo, pane, fiori, riviste, libri), `gondola`, `stender`, `manichino`, `camerino`, `tavoloScarpe`, `pouf`, `specchio`, `cassa`,
`vetrinaBanco` (`merce`: pane, armeria), `rastrelliera`, `scrivania` (`pc`, `catalogo`, `lampada`), `poltrona`, `divano`, `tavolino` (`fiori`),
`vasoFiori`, `pianta`, `tappeto`, `quadro`, `insegna` (`l` = testo), `sportello`, `eliminacode`, `schedario`, `scatole`, `wc`, `lavatesta`, `bersaglio`.
Con `{"nob": true}` il mobile non blocca il passaggio (tappeti, sgabelli).

C'è un esempio completo in `src/interni.json` sotto `_esempio`. Dopo la modifica: `node tools/build.mjs`.
