# Una stella per Gaia ✦

Sito statico responsive realizzato in HTML, CSS e JavaScript vanilla.

## Stellarium Web Engine (integrazione diretta)

La mappa usa il vero **Stellarium Web Engine**, il renderer astronomico WebGL/WebAssembly ufficiale, non un iframe verso Stellarium Web. Il workflow GitHub Actions in `.github/workflows/deploy-pages.yml` scarica il repository ufficiale, compila il motore con Emscripten e pubblica i file JavaScript e WebAssembly insieme al sito.

Quando il motore è pronto, `script.js` carica i cataloghi di cielo di esempio distribuiti con il repository ufficiale (stelle, costellazioni, oggetti deep-sky, Via Lattea e pianeti), crea un oggetto stellare nel motore usando le coordinate RA/DEC del modulo, lo seleziona e centra la visuale con `pointAndLock`. La stella è un target personalizzato alle coordinate del certificato: non è una certificazione che esista un oggetto catalogato con quel nome.

### Pubblicazione su GitHub Pages

1. Carica tutti i file di questo ZIP nella root della repository, mantenendo la cartella `.github`.
2. Apri **Settings → Pages** nella repository GitHub.
3. In **Build and deployment → Source**, seleziona **GitHub Actions**.
4. Fai un commit/push sul branch `main` oppure avvia manualmente il workflow da **Actions → Build Stellarium Engine and deploy site → Run workflow**.
5. Attendi che il workflow termini. La prima compilazione può richiedere alcuni minuti.

Il workflow deve poter accedere a GitHub e scaricare il repository ufficiale Stellarium durante la build. I file `.js` e `.wasm` generati vengono creati durante l'azione: non sono inclusi nello ZIP sorgente.

### Test locale

Per testare il sito in locale occorre prima compilare il motore seguendo le istruzioni ufficiali Stellarium Web Engine (`make js`) e copiare `build/stellarium-web-engine.js` e `build/stellarium-web-engine.wasm` in `assets/stellarium/`. Poi avvia un server statico dalla root:

```bash
python3 -m http.server 8000
```

Apri `http://localhost:8000`. Non aprire `index.html` direttamente con `file://`, perché il browser blocca il caricamento WASM.

## Coordinate preimpostate

- RA: `18 05 48.5`
- DEC: `-30 25 26.7`

## Licenza e attribuzione

Stellarium Web Engine è distribuito secondo i termini della **GNU AGPL v3** oppure con licenza commerciale alternativa. Il workflow copia nel sito anche il file di licenza ufficiale. Prima della pubblicazione, verifica che l'uso e la distribuzione del motore siano compatibili con i termini AGPL; se necessario, consulta Stellarium per una licenza commerciale.

Repository ufficiale: https://github.com/Stellarium/stellarium-web-engine
