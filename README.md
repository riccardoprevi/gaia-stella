# Una stella per Gaia ✦

Sito statico responsive realizzato in HTML, CSS e JavaScript vanilla.

## Mappa astronomica

La sezione della mappa incorpora il planetario pubblico **Stellarium Web** tramite iframe (`https://stellarium-web.org/`). La pagina mantiene il modulo per inserire e validare le coordinate RA/DEC, mostrando i valori convertiti nel formato del certificato.

**Limite dell'integrazione iframe:** per motivi di sicurezza del browser, una pagina esterna incorporata non può essere controllata liberamente dal JavaScript di questo sito. Di conseguenza il modulo aggiorna le coordinate visualizzate nel sito, ma non sposta automaticamente la visuale dentro Stellarium. Per farlo serve integrare direttamente Stellarium Web Engine, non il sito web in iframe.

## Integrazione diretta di Stellarium Web Engine

Il vero Stellarium Web Engine è un motore WebGL/WASM open source. Il repository ufficiale documenta la compilazione dei file `stellarium-web-engine.js` e `stellarium-web-engine.wasm` tramite Emscripten e SCons (`make js`), oltre alla configurazione delle sorgenti dati stellari. Non è distribuito dal progetto come un semplice script CDN plug-and-play. Per una successiva integrazione diretta occorre compilare e ospitare questi asset e collegare le coordinate RA/DEC all'API del motore.

Repository ufficiale: https://github.com/Stellarium/stellarium-web-engine

Licenza: AGPL-3.0 oppure licenza commerciale alternativa. Verificare e rispettare i termini prima della distribuzione.

## Anteprima locale

Apri `index.html` oppure avvia un server statico:

```bash
python3 -m http.server 8000
```

Poi visita `http://localhost:8000`.

## Pubblicazione su GitHub Pages

1. Carica i file nella root della repository.
2. Apri **Settings → Pages**.
3. In **Build and deployment**, seleziona **Deploy from a branch**.
4. Seleziona il branch `main` e la cartella `/ (root)`, quindi salva.

## Coordinate preimpostate

- RA: `18 05 48.5`
- DEC: `-30 25 26.7`
