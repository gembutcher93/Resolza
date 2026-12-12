# Oggetti della mappa (`src/oggetti.json`)

Prima erano scritti a mano nel codice; dalla 0.31 il gioco li legge da `src/oggetti.json` (`P('nome')` in `src/oggetti.js`) e l'editor li prende, sposta, cancella.
Elenco generato da `src/oggetti.json` (137 oggetti).

## Aviosuperficie

- `avio.pista` — Aviosuperficie di Chilivani: centro della pista, lunghezza, larghezza

## Cantareddu (piazza Carlo Alberto)

- `cantareddu.aiuola` — Aiuola della piazzetta [x, y, larghezza, altezza, angolo]
- `cantareddu.area_disegno` — Cantareddu: il riquadro disegnato in un'immagine
- `cantareddu.chiosco` — Chiosco delle scale pedonali del parcheggio [x, y, larghezza, altezza]
- `cantareddu.chiosco_porta` — Porta del chiosco (si scende a piedi al parcheggio)
- `cantareddu.fine_strada_bnl` — Dove finisce la strada della BNL (inizio rampa)
- `cantareddu.fine_via_eritrea` — Dove finisce via Eritrea per le auto
- `cantareddu.fioriera` — Fioriera tonda [x, y, raggio]
- `cantareddu.gazebo` — Gazebo di legno coi tavolini [x, y, larghezza, profondità, angolo]
- `cantareddu.livello_basso` — Cantareddu: il livello basso (uovo)
- `cantareddu.livello_mezzo` — Cantareddu: la piazzetta di mezzo (Bar Italia)
- `cantareddu.mezzaluna` — Centro della mezzaluna
- `cantareddu.muretti` — Cantareddu: muretti e ringhiere tra i livelli
- `cantareddu.palazzo_canalis` — Palazzo di Canalis Sport
- `cantareddu.paletti_via_eritrea` — Paletti alla fine di via Eritrea
- `cantareddu.passaggio_canalis` — Passaggio a piedi attorno al palazzo di Canalis
- `cantareddu.piazza_punto` — Un punto dentro la piazza alta (OSM)
- `cantareddu.rampa` — Rampa del parcheggio: dove comincia e dove entra sotto la soletta
- `cantareddu.scala_piz_stop` — Cantareddu: la scala accanto all'aiuola verso il Piz Stop
- `cantareddu.scalinata_larga` — Cantareddu: la scalinata larga (scende verso i primi due punti)
- `cantareddu.strettoia` — Strettoia di Canalis: paletti dal palazzo alla rampa
- `cantareddu.tavolini_bar_italia` — Tavolini del Bar Italia
- `cantareddu.uovo` — Cantareddu: l'uovo [x, y, raggi, angolo]
- `cantareddu.viale` — Il viale in salita

## Codici a barre

- `codice.01` — Codice 1 · Centro, in alto
- `codice.02` — Codice 2 · Centro, sotto qualcosa
- `codice.03` — Codice 3 · Centro, tra le scale
- `codice.04` — Codice 4 · Piazza Garibaldi
- `codice.06` — Codice 6 · Vicino allo studio
- `codice.07` — Codice 7 · Campagna verso ovest
- `codice.08` — Codice 8 · Campagna verso Tula
- `codice.10` — Codice 10 · Un parco
- `codice.11` — Codice 11 · San Nicola
- `codice.12` — Codice 12 · Chilivani
- `codice.13` — Codice 13 · Chilivani, fuori
- `codice.14` — Codice 14 · Campagna di Buttule
- `codice.15` — Codice 15 · Nughedu San Nicolò
- `codice.16` — Codice 16 · Ittireddu
- `codice.17` — Codice 17 · Centro, una piazza
- `codice.18` — Codice 18 · Campagna verso Pattada
- `codice.19` — Codice 19 · Centro, dove partono i bus

## Commissariato

- `comm.porta` — Commissariato: ingresso

## Locali messi a mano

- `loc.bar_il_cantaro` — Bar Il Cantaro
- `loc.bar_nazionale` — Bar Nazionale
- `loc.cardinale_caffe` — Cardinale caffè
- `loc.hangar` — Hangar 07014: un punto dentro il capannone ([x, y, angolo se non c'è il capannone])
- `loc.l_isola_fiorita_di_pietro_amati` — L'Isola fiorita di Pietro Amati
- `loc.la_centrale` — La Centrale
- `loc.pizzeria_sanna` — Pizzeria Sanna
- `loc.rosso_27` — Rosso 27
- `loc.tabaccheria_il_mago_di_oz` — Tabaccheria Il Mago di Oz
- `loc.tabacchi_46` — Tabacchi 46

## Missioni

- `mis.ape_checkpoint` — S'Ape de tziu Bachis: i checkpoint
- `mis.consolle_furgone` — Sa consolle: il furgone in panne
- `mis.imbriagos_zona` — Sos imbriagos: dove stanno i due ubriachi
- `mis.manifesti_muri` — Sos manifestos: i muri dei manifesti
- `mis.moscone_tappe` — Su moscone: le tappe del volo
- `mis.stazione_piazzale` — Missione 1: la stazione e il piazzale di Chilivani

## Oschiri

- `osc.casa` — Oschiri: la casa
- `osc.consegna1` — Sas consegnas: Tziu Gavinu
- `osc.consegna2` — Sas consegnas: la festa di Santo Stefano
- `osc.consegna3` — Sas consegnas: Tzia Maddalena
- `osc.consegna4` — Sas consegnas: il viaggiatore
- `osc.gomme` — Su furgone furadu: il gommista
- `osc.lab` — Oschiri: il laboratorio delle panadas
- `osc.magazzino` — Su magasinu: il magazzino in campagna
- `osc.panada` — Su furgone furadu: il furgone

## Ospedale e strade dell'ospedale

- `osp.bollardi_pedonale` — Bollardi del passaggio pedonale di Rai
- `osp.cancello_ps` — Cancello del pronto soccorso
- `osp.discesa` — Corridoio della discesa (lato ovest, solo in uscita)
- `osp.eliporto` — Eliporto sul tetto dell'ospedale
- `osp.gabbiotto` — Gabbiotto di Rai ([x, y, angolo])
- `osp.muraglione` — Muraglione dell'ospedale
- `osp.muro_sbarra_fine` — Muro dopo la sbarra di Rai (fino al palazzo)
- `osp.paletti_uscita` — Paletti che si abbassano per chi esce (lato ovest): [punto, verso, mezza larghezza]
- `osp.piazzetta` — Piazzetta di Santi Cosma e Damiano
- `osp.porta_piazzetta` — Ospedale: ingresso della piazzetta
- `osp.porta_principale` — Ospedale: ingresso principale
- `osp.porta_ps` — Pronto Soccorso: ingresso
- `osp.posti_auto` — 10 posti auto lungo il muraglione ([x, y, angolo])
- `osp.recinto_parcheggio` — Recinto del parcheggio grande (solo auto)
- `osp.salita` — La salitina (via San Michele)
- `osp.sbarra_inizio_blocco` — Sbarra di Rai: inizio del tratto chiuso alle auto
- `osp.sbarra_parcheggio` — Sbarra a pagamento del parcheggio grande
- `osp.sbarra_rai` — Sbarra di Rai (perno)

## Parco del Cantaro

- `cantaro.asfalto_parcheggi` — Cantaro: asfalto sotto i parcheggi
- `cantaro.gradinata` — Cantaro: la gradinata
- `cantaro.parcheggino` — Cantaro: il piccolo parcheggio nell'angolo
- `cantaro.parco` — Parco del Cantaro: il contorno (dal 7° lato in poi è scarpata)
- `cantaro.raccordo` — Cantaro: il raccordo con la via a est
- `cantaro.stalli` — Cantaro: le file di parcheggi a spina di pesce [inizio, fine, verso, da, a, salti]
- `cantaro.strada_est` — Cantaro: la strada lungo il lato est
- `cantaro.strada_taglio` — Cantaro: la strada che taglia il parco
- `cantaro.strisce_pedonali` — Cantaro: strisce pedonali [x, y, verso, lunghezza]
- `cantaro.vialetti` — Cantaro: i vialetti pedonali [punti, larghezza in m]
- `cantaro.aiuole` — Cantaro: aiuole con la siepe intorno, non ci si entra (le due grandi a nord, quella stretta, le fasce lungo i bordi est, sud e ovest)
- `cantaro.prati` — Cantaro: prati con la siepe intorno e l'apertura [contorno, apertura: punto sul bordo]
- `cantaro.anfiteatro` — Cantaro: anfiteatro [centro, verso in gradi (dove guarda), raggio dentro, raggio fuori, gradini, alzata di un gradino in m]
- `cantaro.palco` — Cantaro: palco a D [centro del lato dritto, verso in gradi, mezza larghezza, profondità, quota in m]
- `cantaro.giochi` — Cantaro: parco giochi [tipo, x, y, angolo in gradi]
- `cantaro.alberi` — Cantaro: alberi (file tra i vialetti a sud, nelle aiuole, nei prati)
- `cantaro.tavolini` — Cantaro: i tavolini d'estate sul vialetto a sud [estate: 1 accesi / 0 tolti, locali: nome, da, a, ombrelloni, tavoli]
- `cantaro.valle` — Cantaro: la valle in discesa
- `cantaro.varchi` — Cantaro: i varchi nei muretti

## Personaggi fissi

- `npc.annetta` — Secondaria: annetta
- `npc.antoni` — Secondaria: antoni
- `npc.bachis` — Secondaria: bachis
- `npc.bonaria` — Secondaria: bonaria
- `npc.gavinu` — Tziu Gavinu
- `npc.larentu` — Secondaria: larentu
- `npc.peppina` — Secondaria: peppina
- `npc.rai` — Rai alla sbarra
- `npc.spacciatori` — I 5 spacciatori (inventati)
- `npc.vicky` — Vicky a Oschiri

## Piazza Garibaldi

- `garibaldi.aiuola` — Aiuola lunga con gli alberi (lato est)
- `garibaldi.alberi_panchine` — Alberi e panchine sui due bracci dell'anello: [x, y, direzione, verso, lunghezza]
- `garibaldi.fontana` — Fontana a raso di piazza Garibaldi
- `garibaldi.gazebo_cardinale` — Gazebo del Cardinale
- `garibaldi.portico` — Portico di piazza Garibaldi: inizio, fine della facciata, dentro, fuori, pilastri
- `garibaldi.statua` — Statua di Garibaldi sulla seduta di pietra ([x, y, angolo])
- `garibaldi.torino` — Caffè Torino: punto della porta sul muro e verso ([x, y, angolo])

## Porte spostate

- `porta.armeria` — Porta di Armeria (sotto i portici)
- `porta.caffe_torino` — Porta di Caffè Torino
- `porta.farmacia_bogliolo` — Porta di Farmacia Bogliolo
- `porta.manunta_sport_calzature` — Porta di Manunta Sport Calzature (sotto i portici)

## Scale

- `scala.vicolo_studio` — Scalinata del vicolo sotto lo studio: [x, y, mezza larghezza in px]

## Scritte sulla mappa

- `etichetta.pattada` — Scritta PATTADA sulla mappa grande
- `etichetta.stazione_oschiri` — Scritta Stazione di Oschiri

## Stazione di Chilivani

- `staz.binario_recinzione` — Binario lungo cui corre la recinzione (4,5 m verso il piazzale)
- `staz.porta` — Stazione di Chilivani: porta sul piazzale ([x, y, verso x, verso y])

## Studio di Gem

- `studio.graffito` — Graffito FURO vicino allo studio
- `studio.porta` — Studio Podere 173: il portone ([x, y, verso])

## Treno

- `treno.chilivani` — Treno: fermata Stazione di Chilivani
- `treno.oschiri` — Treno: fermata Stazione di Oschiri

## Zone

- `zona.il46` — Il 46: la strada della zona

## Piazza San Sebastiano (0.32)

- `sseb.pullman` — Piazza San Sebastiano: pullman fermi [x, y, angolo]
- `sseb.pensilina` — Piazza San Sebastiano: pensilina della fermata [x, y, angolo, lunghezza]
