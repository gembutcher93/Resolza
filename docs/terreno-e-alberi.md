# Terreno e alberi (web 0.23) – come rifarli uguali in Godot

Tutto il codice sta in `src/core.js`, nelle sezioni "vegetazione", "terreno" e "alberi e cespugli".
Unità: 10 px del mondo = 1 m. La luce viene sempre da **in alto a sinistra**: le ombre cadono in basso a destra.

## 1. Dati di partenza

- `D.VG`: griglia della vegetazione con celle da 50 m (1096 × 713). Ogni byte contiene due valori:
  - i 4 bit alti sono la densità del bosco (0–15);
  - i 4 bit bassi sono la classe: 0 pascolo, 1 campo, 2 macchia, 3 paese, 4 acqua, 5 orti/giardini, 6 bosco.
  - Il nodo `(i, j)` della griglia sta a `(i·500, j·500)` px.
- `D.HG`: altimetria con la stessa griglia da 50 m.

## 2. Classi con i bordi morbidi (`vegScores`, `vegC`)

Per un punto `(x, y)` in px:

1. **Deformazione del dominio**. Prima di leggere la griglia, il punto si sposta di ±180 px:
   - `wx = x + (vnoise(x/900, y/900) − .5)·360`
   - `wy = y + (vnoise(x/900+31, y/900+17) − .5)·360`
2. **Peso di ogni classe**. Si leggono le 4 celle intorno con i pesi bilineari: ogni cella dà il suo peso alla propria classe. La classe 6 conta come 2, così bosco e macchia hanno un confine solo.
3. **Rumore per classe**. Solo se le classi sono più di una, a ogni classe `c` si aggiunge
   `(vnoise(x/240 + c·13.1, y/240 + c·7.7) − .5)·.62 + (vnoise(x/55 + c·5.3, y/55 + c·3.1) − .5)·.26`.
   Le due scale sono 24 m e 5,5 m: il bordo si piega in curve larghe con piccole frastagliature, come disegnato a mano.
4. **Classe del punto**. `vegC` restituisce la classe col punteggio più alto: è quella che usano gioco, alberi e animali.
5. **Pesi per il disegno**. Il terreno invece usa pesi morbidi: `softmax(punteggi·22)`.

`vnoise` è un value noise: hash per intero (`h2`) e interpolazione smoothstep.

**Bosco**. `forestV = vegF + (vnoise(x/260+7, y/260) − .5)·.5 + (vnoise(x/70, y/70+3) − .5)·.2`, dove `vegF` è la densità interpolata bilineare / 15.
- Dove `forestV > .5` ci sono gli alberi del bosco.
- Sul terreno, il materiale "bosco" prende la quota `f = clamp((forestV − .5)·7 + .5, 0, 1)` del peso di ogni classe, tranne paese e acqua.

## 3. Pezzi di terreno

- **Dimensioni**
  - Un pezzo è un quadrato di 64 m (640 px del mondo).
  - È disegnato su una tela di 512 × 512 pixel, cioè 8 pixel per metro.
  - Dentro ogni pezzo ci sono 33 × 33 campioni, uno ogni 2 m.
- **Preparazione**: `pumpGround` lavora al massimo 6 ms per fotogramma e prepara prima i pezzi più vicini alla camera. Ogni pezzo passa per quattro fasi:
  1. calcolo dei campioni, 11 righe per passo;
  2. scelta dei materiali presenti;
  3. le tele che mancano, una per passo;
  4. montaggio.
- **Cache**: tiene almeno 30 pezzi, oppure tutti quelli visibili più un bordo. I pezzi più vecchi tornano in una riserva di tele riusate, così non si alloca di continuo.
- **Pezzi non ancora pronti**: al loro posto si vede la mappa (`mapImg`) ingrandita.

### Campioni (ogni 2 m)

- **Pesi degli 8 materiali**:
  - 0 pascolo, 1 campo (stoppie), 2 macchia, 3 paese, 4 acqua, 5 orti, 6 bosco;
  - 7 è la riva, cioè il bordo dell'acqua, ricavato dal peso dell'acqua.
- **Tono** (in soft-light, dove 128 = neutro): `(vnoise(x/420+5, y/420+9) − .5)·26 + (vnoise(x/130, y/130+4) − .5)·12`.
- **Appezzamenti**:
  - Sono un Voronoi con un seme per cella da 170 m (`parcelSeed`).
  - Ogni appezzamento prende una tinta RGB da `PTINT`, pesata da campo + ½ pascolo:
    - `[22, 12, −18]`, `[30, 26, 14]`, `[−16, −24, −30]`, `[10, 4, −10]`, `[−24, −8, 0]`, `[0, 0, 0]`, `[−34, −38, −34]`.
- **Mescola tra le due tele dello stesso materiale**: `clamp((vnoise(x/330+11, y/330+2) − .5)·3 + .5, 0, 1)`.

### Montaggio

1. **Ordine fisso**: paese, pascolo, orti, campo, macchia, bosco. Un materiale entra nel pezzo se in almeno un campione pesa più di 0,002.
2. **Ogni materiale**:
   - la tela B passa dalla maschera di mescola e si mette sopra la tela A;
   - il risultato passa dalla maschera di alfa "a coda": `peso_i / (somma dei pesi dei materiali da i in poi)`.

   Questo dà la media pesata esatta, ed è identica ai due lati del confine tra due pezzi: niente righe.
3. **Maschere**: sono tele 33 × 33 ingrandite di 16 volte con lo smoothing bilineare. La transizione tra materiali è larga circa 2 m e già irregolare per il rumore dei punteggi.
4. **Acqua**, sopra il resto:
   - la riva con alfa `peso·2.6`;
   - l'acqua con alfa `(peso − .42)·2.4`.
5. **Tono**: si stende in modalità soft-light.
6. **Muretti a secco**:
   - **dove stanno**: sui confini di Voronoi degli appezzamenti, una coppia su due (hash < .55). Il confine si calcola esatto come bisettrice tagliata dai semipiani dei semi vicini. Si disegnano solo i tratti da 2 m dove pascolo + campo + orti pesano più di 0,8.
   - **come sono fatti** (in pixel del pezzo):
     - ombra spostata di (+1.4, +1.8), `rgba(30,25,15,.35)`, larga 6;
     - base `#857e70`, larga 5;
     - pietre: tratteggio 2.6/1.4 `#c2bba9`, largo 3, spostato di (−.6, −.6).

### Le tele dei materiali (`paintMat`)

- **Dimensioni**: A è 384 × 384 e B è 320 × 320; per paese, acqua e riva 256 e 192. A 8 px/m sono 48 m e 40 m.
- **Allineamento**: sono allineate al mondo, con lo scostamento del pattern pari a `(cx·512) mod T`.
- **Ripetizione**: con due periodi diversi e la mescola a macchie di ~33 m la ripetizione non si nota.
- **Bordi delle tele**: ogni elemento che tocca un bordo si ridisegna anche dall'altra parte (`tileWrap`), così la tela si ripete senza giunte.

| Materiale | Fondo | Contenuto |
|---|---|---|
| campo | `#c4aa66` | Macchie larghe (10–40 px, alfa .22). Righe di raccolta ogni 16 px (alfa .08). 4600 pennellate corte (3–8 px, di traverso alle righe, alfa .6) in `#e2cf90 #a68c4c #bda15c #d8c07a`. Pietrisco chiaro (700 punti) e scuro (240). 14 sassi. |
| pascolo | `#8e9d57` | 6400 fili d'erba (2–5 px) in `#a8b46c #728244 #98a45e #b4b878`. Fiorellini `#e9e4c6`. Qualche sasso. |
| orti | `#7d9b4f` | Come il pascolo, ma più verde. |
| macchia | `#97865e` (terra) | Circa T²/430 cespugli da 6–15 px, ognuno di 3–5 ciuffi. Prima tutte le ombre (+.38r, +.48r), poi i cespugli dall'alto in basso: scuro spostato (+.12, +.16), corpo .86r, luce (−.3, −.32) .42r. Palette lentisco / cisto / mirto / secco (`BUSH_COLS`). |
| bosco | `#4b4a2f` (lettiera) | Puntini marroni e scuri, sottobosco fitto più scuro (T²/600 cespugli). |
| paese | `#9d9a84` | Grana fine. |
| acqua | `#3f7fa6` | Macchie leggere e increspature chiare e scure. |
| riva | `#a89870` | Sabbia bagnata e ciottoli. |

## 4. Ombreggiatura delle colline

- **Valore per nodo** (`SHN`): normale con esagerazione 3.4 e luce `(−.5, −.5, .707)`. Il valore è `((−dx·Lx − dy·Ly + Lz)/|n| − Lz)`, moltiplicato per .35 dove l'altimetria non è valida.
- **Interpolazione**: Catmull-Rom bicubica (`shadeAt`). È liscia, senza scalini né rombi.
- **Tela per pezzo**: per ogni pezzo c'è una tela 33 × 33 (`shadeChunk`, cache di 90). Dove il valore è sotto zero è nera con alfa `min(95, −v·300)`, sopra zero è bianca con alfa `min(70, v·240)`.
- **Disegno**: ogni fotogramma, sopra alberi ed edifici come prima, con il rettangolo sorgente spostato di mezzo pixel per allinearsi ai campioni.

## 5. Mappa grande e minimappa (`vegMiniCanvas`)

- **Risoluzione**: un pixel ogni 25 m.
- **Classificazione**: la stessa, ma con il rumore preso da una tabella 256 × 256 già calcolata, più veloce, e con i pesi morbidi `softmax·5`. Il colore è la media pesata di `MAPCOL`:
  - pascolo `[146,160,92]`, campo `[200,176,106]`, macchia `[112,120,70]`, paese `[170,168,150]`, acqua `[63,127,166]`, orti `[124,152,78]`, bosco `[52,84,40]`.
- **Bosco**: si sfuma con la densità.
- **Rilievo**: sopra va la vecchia ombreggiatura (`shadeCv`).

## 6. Acqua delle aree OSM (laghi e fiumi)

Si disegna in quest'ordine:
1. la riva: tratto `rgba(168,152,112,.9)`, largo 30 px;
2. il riempimento `#3f7fa6`;
3. le increspature (pattern `PAT.water`);
4. un riflesso chiaro lungo il bordo: `rgba(180,220,240,.3)`, largo 12;
5. una linea scura sottile.

Per i fiumi: riva più larga di 20 px, poi l'acqua, poi una riga chiara al centro.

## 7. Alberi

**Posizioni** (come prima, celle da 100 m, griglia di 5,2 m con scarto casuale):
- **bosco**: dove `forestV > .5`, alberi di raggio 3–5,2 m;
- **macchia**: cespugli di raggio 1,3–2,9 m;
- **alberi sparsi**: nei pascoli, nei campi, negli orti e in paese;
- **alberi veri di OSM** (`D.T`), in paese.

**Specie** (`treeSpecies`, con `q` = hash della posizione):

| Dove | Specie |
|---|---|
| bosco | leccio se `vnoise(x/1600+3, y/1600) + (vegF − .5)·.7 > .56`, altrimenti sughera |
| paese e alberi OSM | pino 38 %, olivo 37 %, leccio 25 % |
| campi e orti | olivo 72 %, sughera 28 % |
| pascoli | sughera 76 %, leccio 24 % (pascoli arborati) |
| macchia | cespuglio |

**Sprite** (`treeSprite`): ogni specie ha 3 varianti di colore × 8 rotazioni, disegnate una volta su una tela 108 × 108 (raggio di riferimento R = 40). Il disegno segue questi passi:
1. **Ciuffi**: da `n` a `n'`, con raggio e distanza dal centro presi dalla tabella sotto. L'angolo è `rot + k/n·2π ± .6`. Si disegnano prima quelli esterni.
2. **Ogni ciuffo**:
   - cerchio scuro spostato di (+.14r, +.18r);
   - corpo .88r;
   - luce .46r spostata di (−.3r, −.33r), alfa .85.
3. **Foglie**: 70 puntini chiari e scuri (alfa .45).
4. **Cupola**: gradiente radiale centrato in (−.4R, −.4R). Si schiarisce del 16 % al centro e si scurisce del 34 % al bordo opposto.
5. **Buchi** (`destination-out`), poi **rami e tronco disegnati dietro** (`destination-over`): si vedono solo dai buchi.
6. **Rotazione**: ruota la disposizione dei ciuffi, non la luce. La luce resta sempre in alto a sinistra.
7. **Ombra a terra**: è la sagoma dei ciuffi, spostata di (+.32r, +.42r), alfa .3. Le ombre di una cella si disegnano tutte prima delle chiome.

| Specie | Ciuffi | Raggio ciuffo | Distanza | Buchi | Colori (scuro, corpo, luce) |
|---|---|---|---|---|---|
| sughera | 9–12 | .30–.42 R | .18–.68 R | 3, tronco rossiccio `#8a4b2c` | `#33432a #4f6039 #7b8a5c` |
| leccio | 15–19 | .24–.33 R | 0–.64 R | 1 | `#1d321b #2c4625 #4a6836` |
| olivo | 8–11 | .17–.27 R | .22–.74 R | 5, rami `#6b5a48` | `#4f5b45 #76846a #a9b597` |
| pino | anello di 9–11 + 3 al centro | .27–.31 R | anello a .62 R | 0 | `#253f22 #3a5a2e #5f8744`, con un disco sotto a .7 R |
| cespuglio | 4–6 | .40–.52 R | .10–.45 R | 0 | palette della macchia |

**Variazioni sempre uguali**: variante = `hash(x·7, y·3)·3`, rotazione = `hash(x+5, y·11)·8`, grandezza = raggio della posizione. A parità di posto l'albero è sempre lo stesso.

**PNG di Gem**: vedi `docs/alberi.md`.
