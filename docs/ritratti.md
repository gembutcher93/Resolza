# Ritratti dei dialoghi

Ogni personaggio che parla ha un ritratto disegnato dal gioco in vettoriale (`src/ritratti.js`, dati in `src/ritratti.json`).
Per sostituirlo con un disegno fatto a mano basta mettere un PNG in `assets/ritratti/` con il nome giusto:

- formato **512 × 512 px**, sfondo trasparente, testa e spalle centrate;
- nome: `<id>_<espressione>.png`, espressioni: `normale`, `ride`, `arrabbiato`, `sorpreso`;
- se manca un'espressione si usa `<id>_normale.png`; se manca anche quello, il disegno vettoriale;
- il protagonista (`tu`) si disegna sempre dal suo aspetto, non usa PNG.

Nei dialoghi l'espressione si sceglie battuta per battuta: terzo elemento (`['rai','Testo','ride']`) oppure prefisso nel testo (`"[ride] Testo"`, vale anche in `src/battute.json`). Senza indicazione: `normale`.

## Ritratti disegnati (0.32)

Gem, Luca, Vicky, Rai, il dottor Manunta e Alessia hanno `<id>_normale.png`, ritagliato (testa e spalle) dalle tavole di Gem in `C:/Progetti/furo-godot/docs/riferimenti/personaggi/` (le tavole intere non vanno su git). Le altre espressioni usano lo stesso disegno. Godot li prende da `assets/ritratti/` di questo repo.

## Altezze

Ogni personaggio fisso ha `altezza` in metri in `src/ritratti.json` (Gem = 1,80). In 2D sprite e ombra sono scalati di `altezza / 1,72` (un pedone qualunque); Godot usa i metri per i modelli 3D.

## Nomi dei file

| id | personaggio | file |
|---|---|---|
| `gem` | Gem · GemButcher | `gem_normale.png`, `gem_ride.png`, `gem_arrabbiato.png`, `gem_sorpreso.png` |
| `gem_maschera` | Gem · in incognito | `gem_maschera_normale.png`, `gem_maschera_ride.png`, `gem_maschera_arrabbiato.png`, `gem_maschera_sorpreso.png` |
| `luca` | Luca | `luca_normale.png`, `luca_ride.png`, `luca_arrabbiato.png`, `luca_sorpreso.png` |
| `vicky` | Vicky · Vittoria | `vicky_normale.png`, `vicky_ride.png`, `vicky_arrabbiato.png`, `vicky_sorpreso.png` |
| `aldo` | Aldo | `aldo_normale.png`, `aldo_ride.png`, `aldo_arrabbiato.png`, `aldo_sorpreso.png` |
| `rai` | Rai · lo sbirro | `rai_normale.png`, `rai_ride.png`, `rai_arrabbiato.png`, `rai_sorpreso.png` |
| `manunta` | Dott. Antonio Manunta | `manunta_normale.png`, `manunta_ride.png`, `manunta_arrabbiato.png`, `manunta_sorpreso.png` |
| `alessia` | Alessia | `alessia_normale.png`, `alessia_ride.png`, `alessia_arrabbiato.png`, `alessia_sorpreso.png` |
| `supio` | Supio | `supio_normale.png`, `supio_ride.png`, `supio_arrabbiato.png`, `supio_sorpreso.png` |
| `commendatore` | Il Commendatore | `commendatore_normale.png`, `commendatore_ride.png`, `commendatore_arrabbiato.png`, `commendatore_sorpreso.png` |
| `sucorvu` | Su Corvu | `sucorvu_normale.png`, `sucorvu_ride.png`, `sucorvu_arrabbiato.png`, `sucorvu_sorpreso.png` |
| `corvo` | Scagnozzo · dei Corvos | `corvo_normale.png`, `corvo_ride.png`, `corvo_arrabbiato.png`, `corvo_sorpreso.png` |
| `anziano` | Anziano | `anziano_normale.png`, `anziano_ride.png`, `anziano_arrabbiato.png`, `anziano_sorpreso.png` |
| `anziano_coppola` | Anziano | `anziano_coppola_normale.png`, `anziano_coppola_ride.png`, `anziano_coppola_arrabbiato.png`, `anziano_coppola_sorpreso.png` |
| `anziana` | Anziana | `anziana_normale.png`, `anziana_ride.png`, `anziana_arrabbiato.png`, `anziana_sorpreso.png` |
| `anziana_occhiali` | Anziana | `anziana_occhiali_normale.png`, `anziana_occhiali_ride.png`, `anziana_occhiali_arrabbiato.png`, `anziana_occhiali_sorpreso.png` |
| `giovane_m` | Ragazzo | `giovane_m_normale.png`, `giovane_m_ride.png`, `giovane_m_arrabbiato.png`, `giovane_m_sorpreso.png` |
| `giovane_f` | Ragazza | `giovane_f_normale.png`, `giovane_f_ride.png`, `giovane_f_arrabbiato.png`, `giovane_f_sorpreso.png` |
| `adulto_m` | Uomo | `adulto_m_normale.png`, `adulto_m_ride.png`, `adulto_m_arrabbiato.png`, `adulto_m_sorpreso.png` |
| `adulta_f` | Donna | `adulta_f_normale.png`, `adulta_f_ride.png`, `adulta_f_arrabbiato.png`, `adulta_f_sorpreso.png` |
| `marilena` | Marilena | `marilena_normale.png`, `marilena_ride.png`, `marilena_arrabbiato.png`, `marilena_sorpreso.png` |
| `timpanari` | Timpanari | `timpanari_normale.png`, `timpanari_ride.png`, `timpanari_arrabbiato.png`, `timpanari_sorpreso.png` |
| `bonaria` | Tzia Bonaria | `bonaria_normale.png`, `bonaria_ride.png`, `bonaria_arrabbiato.png`, `bonaria_sorpreso.png` |
| `annetta` | Tzia Annetta | `annetta_normale.png`, `annetta_ride.png`, `annetta_arrabbiato.png`, `annetta_sorpreso.png` |
| `peppina` | Tzia Peppina | `peppina_normale.png`, `peppina_ride.png`, `peppina_arrabbiato.png`, `peppina_sorpreso.png` |
| `bachis` | Tziu Bachis | `bachis_normale.png`, `bachis_ride.png`, `bachis_arrabbiato.png`, `bachis_sorpreso.png` |
| `larentu` | Tziu Larentu | `larentu_normale.png`, `larentu_ride.png`, `larentu_arrabbiato.png`, `larentu_sorpreso.png` |
| `antoni` | Antoni | `antoni_normale.png`, `antoni_ride.png`, `antoni_arrabbiato.png`, `antoni_sorpreso.png` |
| `furbu` | Il furbo della sbarra | `furbu_normale.png`, `furbu_ride.png`, `furbu_arrabbiato.png`, `furbu_sorpreso.png` |
| `agente` | Agente allo sportello | `agente_normale.png`, `agente_ride.png`, `agente_arrabbiato.png`, `agente_sorpreso.png` |
| `infermiera` | Infermiera | `infermiera_normale.png`, `infermiera_ride.png`, `infermiera_arrabbiato.png`, `infermiera_sorpreso.png` |

## Chi usa quale ritratto

Il parlante del dialogo (chiave in `SPEAKERS`) → id del ritratto, sezione `parlanti` di `src/ritratti.json`:

- `gem` → `gem`
- `incognito` → `gem_maschera`
- `luca` → `luca`
- `vicky` → `vicky`
- `aldo` → `aldo`
- `rai` → `rai`
- `manunta` → `manunta`
- `radio` → `manunta`
- `alessia` → `alessia`
- `suppio` → `supio`
- `marilena` → `marilena`
- `timpanari` → `timpanari`
- `corvo` → `corvo`
- `commendatore` → `commendatore`
- `sucorvu` → `sucorvu`
- `bonaria` → `bonaria`
- `annetta` → `annetta`
- `peppina` → `peppina`
- `bachis` → `bachis`
- `larentu` → `larentu`
- `antoni` → `antoni`
- `furbu` → `furbu`
- `agente` → `agente`
- `infermiera` → `infermiera`
- `tu` → `tu`

I generici (`anziano`, `anziano_coppola`, `anziana`, `anziana_occhiali`, `giovane_m`, `giovane_f`, `adulto_m`, `adulta_f`) servono per le comparse: un personaggio nuovo può partire da uno di questi con `"base"` e cambiare solo colori e dettagli.
