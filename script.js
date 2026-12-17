(() => {
  "use strict";

  const defaults = {
    raHours: 18, raMinutes: 5, raSeconds: 48.5,
    decSign: "-", decDegrees: 30, decMinutes: 25, decSeconds: 26.7
  };

  const form = document.getElementById("coordinate-form");
  const error = document.getElementById("form-error");
  const mapStatus = document.getElementById("map-status");
  const coordinateOutput = document.getElementById("coordinate-output");
  const loading = document.getElementById("engine-loading");
  const targetLabel = document.getElementById("engine-target-label");
  const canvas = document.getElementById("stellarium-canvas");
  const recenterButton = document.getElementById("map-recenter");
  const get = id => document.getElementById(id);
  const number = id => Number.parseFloat(get(id).value);
  let engine = null;
  let targetLayer = null;
  let targetStar = null;
  let engineReady = false;

  function readCoordinates() {
    return {
      raHours: number("ra-hours"), raMinutes: number("ra-minutes"), raSeconds: number("ra-seconds"),
      decSign: get("dec-sign").value, decDegrees: number("dec-degrees"),
      decMinutes: number("dec-minutes"), decSeconds: number("dec-seconds")
    };
  }

  function validate(c) {
    const vals = [c.raHours, c.raMinutes, c.raSeconds, c.decDegrees, c.decMinutes, c.decSeconds];
    if (vals.some(v => !Number.isFinite(v))) return "Controlla che tutti i campi siano compilati.";
    if (!Number.isInteger(c.raHours) || c.raHours < 0 || c.raHours > 23) return "Le ore RA devono essere comprese tra 0 e 23.";
    if (!Number.isInteger(c.raMinutes) || c.raMinutes < 0 || c.raMinutes > 59) return "I minuti RA devono essere compresi tra 0 e 59.";
    if (c.raSeconds < 0 || c.raSeconds >= 60) return "I secondi RA devono essere compresi tra 0 e 59,999.";
    if (!Number.isInteger(c.decDegrees) || c.decDegrees < 0 || c.decDegrees > 90) return "I gradi DEC devono essere compresi tra 0 e 90.";
    if (!Number.isInteger(c.decMinutes) || c.decMinutes < 0 || c.decMinutes > 59) return "I primi DEC devono essere compresi tra 0 e 59.";
    if (c.decSeconds < 0 || c.decSeconds >= 60) return "I secondi DEC devono essere compresi tra 0 e 59,999.";
    if (c.decDegrees === 90 && (c.decMinutes !== 0 || c.decSeconds !== 0)) return "A 90 gradi, primi e secondi devono essere zero.";
    return "";
  }

  // Stellarium Web Engine's star model accepts equatorial RA/Dec in degrees.
  function toDecimal(c) {
    return {
      ra: (c.raHours + c.raMinutes / 60 + c.raSeconds / 3600) * 15,
      dec: (c.decDegrees + c.decMinutes / 60 + c.decSeconds / 3600) * (c.decSign === "-" ? -1 : 1)
    };
  }

  function format(c) {
    return `${String(c.raHours).padStart(2, "0")}h ${String(c.raMinutes).padStart(2, "0")}m ${c.raSeconds.toFixed(1).padStart(4, "0")}s  /  ${c.decSign}${String(c.decDegrees).padStart(2, "0")}° ${String(c.decMinutes).padStart(2, "0")}′ ${c.decSeconds.toFixed(1).padStart(4, "0")}″`;
  }

  function setStatus(label, ready = false) {
    mapStatus.classList.toggle("is-ready", ready);
    mapStatus.innerHTML = `<i></i> ${label}`;
  }

  function updateCoordinateText(c) {
    coordinateOutput.textContent = format(c);
  }

  function focusTarget(c) {
    if (!engineReady || !engine) return;
    const position = toDecimal(c);

    // Remove the previous marker before creating the updated target.
    if (targetLayer && targetStar) targetLayer.remove(targetStar);
    if (!targetLayer) targetLayer = engine.createLayer({ id: "gaia-target-layer", z: 20, visible: true });

    targetStar = engine.createObj("star", {
      id: "gaia-coordinate-target",
      names: ["La stella di Gaia"],
      model_data: { ra: position.ra, de: position.dec, vmag: 0.2 }
    });
    targetStar.update();
    targetLayer.add(targetStar);
    engine.core.selection = targetStar;
    engine.pointAndLock(targetStar, 1.0, 12 * engine.D2R);
    targetLabel.hidden = false;
    updateCoordinateText(c);
  }

  function showEngineError(message) {
    loading.textContent = message;
    loading.classList.add("is-error");
    setStatus("ERRORE DI CARICAMENTO");
  }

  function initEngine() {
    if (typeof window.StelWebEngine !== "function") {
      showEngineError("Il motore astronomico non è ancora stato compilato. Pubblica il progetto tramite il workflow GitHub Actions descritto nel README.");
      return;
    }

    setStatus("CARICAMENTO MOTORE");
    window.StelWebEngine({
      wasmFile: "assets/stellarium/stellarium-web-engine.wasm",
      canvas,
      onReady: stel => {
        engine = stel;
        engineReady = true;

        // Load the sample sky catalogues shipped with the official engine source.
        // These files are copied into assets/stellarium/skydata by the build workflow.
        const skyDataBase = new URL("assets/stellarium/skydata/", document.baseURI).href;
        const core = engine.core;
        try {
          core.stars.addDataSource({ url: `${skyDataBase}stars` });
          core.skycultures.addDataSource({ url: `${skyDataBase}skycultures/western`, key: "western" });
          core.dsos.addDataSource({ url: `${skyDataBase}dso` });
          core.milkyway.addDataSource({ url: `${skyDataBase}surveys/milkyway` });
          core.landscapes.addDataSource({ url: `${skyDataBase}landscapes/guereins`, key: "guereins" });
          core.planets.addDataSource({ url: `${skyDataBase}surveys/sso/moon`, key: "moon" });
          core.planets.addDataSource({ url: `${skyDataBase}surveys/sso/sun`, key: "sun" });
          core.planets.addDataSource({ url: `${skyDataBase}surveys/sso/moon`, key: "default" });
        } catch (dataError) {
          console.warn("Stellarium sky catalogues could not be loaded:", dataError);
        }

        loading.hidden = true;
        setStatus("MOTORE ATTIVO", true);

        // The custom target is a real Stellarium Engine sky object.
        // The engine build is generated from Stellarium's official source repository.
        focusTarget(readCoordinates());
      },
      onError: errorInfo => {
        console.error("Stellarium Web Engine:", errorInfo);
        showEngineError("Non è stato possibile avviare il planetario. Controlla che i file JS e WASM siano stati pubblicati.");
      }
    });
  }

  recenterButton.addEventListener("click", () => {
    if (!engineReady) return;
    focusTarget(readCoordinates());
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const coordinates = readCoordinates();
    const message = validate(coordinates);
    if (message) {
      error.textContent = message;
      return;
    }
    error.textContent = "";
    updateCoordinateText(coordinates);
    if (engineReady) focusTarget(coordinates);
    document.getElementById("mappa").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.querySelectorAll('a[href="#scopri"]').forEach(link => {
    link.addEventListener("click", () => updateCoordinateText(readCoordinates()));
  });

  updateCoordinateText(defaults);
  initEngine();
})();
