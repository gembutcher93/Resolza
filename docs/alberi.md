# Alberi disegnati a mano

Se metti un PNG in `assets/alberi/`, il gioco lo usa al posto dell'albero fatto in codice, per quella specie.

- **Vista**: dall'alto, sfondo trasparente.
- **Scala**: 1 m = 40 px. Una sughera con la chioma di 8 m di diametro è larga circa 320 px.
- **Centro**: il centro della tela è il centro del tronco.
- **Luce**: da in alto a sinistra. L'ombra a terra la aggiunge il gioco (la sagoma spostata in basso a destra), quindi non disegnarla.
- **Niente rotazione**: il gioco non ruota i PNG, sennò la luce andrebbe nel verso sbagliato. Cambia solo la grandezza, di ±15 %.
- **Numerazione**: per ogni specie puoi fare più disegni, numerati da 1 senza buchi. Il gioco prova `_1`, poi `_2` solo se c'è `_1`, e così via, e li alterna in base alla posizione.

| Specie | Dove compare | File |
|---|---|---|
| sughera | boschi radi, pascoli | `sughera_1.png`, `sughera_2.png`, … |
| leccio | boschi fitti, qualche albero isolato | `leccio_1.png`, … |
| olivo | campi, orti, paese | `olivo_1.png`, … |
| pino | paese (ombrello) | `pino_1.png`, … |
| cespuglio | macchia (cespugli alti) | `cespuglio_1.png`, … |

Dopo aver aggiunto i file, non serve rifare il build: il gioco li cerca all'avvio.
