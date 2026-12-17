# Una stella per Gaia ✦

Sito statico responsive, realizzato con HTML, CSS e JavaScript vanilla. La mappa è un cielo illustrativo personalizzato disegnato in Canvas, senza librerie esterne.

## Anteprima locale

Apri `index.html` nel browser. Per un'esperienza più affidabile puoi avviare un server statico locale dalla cartella:

```bash
python3 -m http.server 8000
```

Poi visita `http://localhost:8000`.

## Pubblicazione su GitHub Pages

1. Carica tutti i file e la cartella `assets` nella root della repository.
2. Apri **Settings → Pages**.
3. In **Build and deployment**, seleziona **Deploy from a branch**.
4. Seleziona il branch `main` e la cartella `/ (root)`, quindi salva.
5. Attendi il completamento della pubblicazione: GitHub mostrerà l'indirizzo del sito nella stessa sezione.

La repository è pubblica, quindi anche il sito pubblicato sarà accessibile a chiunque.

## Coordinate preimpostate

- RA: `18 05 48.5` (ore, minuti, secondi)
- DEC: `-30 25 26.7` (gradi, primi, secondi)

La conversione in gradi decimali avviene nel browser. Per RA si moltiplicano le ore decimali per 15; DEC conserva il segno.

## Personalizzazione

- Testi e dedica: `index.html`
- Colori, layout e responsive: `styles.css`
- Coordinate iniziali e validazione: oggetto `defaults` in `script.js`

## Note

- La mappa personalizzata è un'illustrazione interattiva: stelle e costellazioni decorative non provengono da un catalogo astronomico e non sono una rappresentazione scientifica in scala.
- Le coordinate inserite sono mostrate come riferimento del regalo; il punto dorato evidenzia simbolicamente la stella di Gaia.
