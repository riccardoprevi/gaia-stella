(() => {
  "use strict";

  const defaults = { raHours: 18, raMinutes: 5, raSeconds: 48.5, decSign: "-", decDegrees: 30, decMinutes: 25, decSeconds: 26.7 };
  const form = document.getElementById("coordinate-form");
  const error = document.getElementById("form-error");
  const mapLoading = document.getElementById("map-loading");
  const mapStatus = document.getElementById("map-status");
  const coordinateOutput = document.getElementById("coordinate-output");
  const centerButton = document.getElementById("center-star");
  let aladin = null;
  let starCatalog = null;
  let mapReady = false;
  let currentPosition = null;

  const get = id => document.getElementById(id);
  const number = id => Number.parseFloat(get(id).value);

  function readCoordinates() {
    return {
      raHours: number("ra-hours"),
      raMinutes: number("ra-minutes"),
      raSeconds: number("ra-seconds"),
      decSign: get("dec-sign").value,
      decDegrees: number("dec-degrees"),
      decMinutes: number("dec-minutes"),
      decSeconds: number("dec-seconds")
    };
  }

  function validate(c) {
    const values = [c.raHours, c.raMinutes, c.raSeconds, c.decDegrees, c.decMinutes, c.decSeconds];
    if (values.some(v => !Number.isFinite(v))) return "Controlla che tutti i campi siano compilati.";
    if (!Number.isInteger(c.raHours) || c.raHours < 0 || c.raHours > 23) return "Le ore RA devono essere comprese tra 0 e 23.";
    if (!Number.isInteger(c.raMinutes) || c.raMinutes < 0 || c.raMinutes > 59) return "I minuti RA devono essere compresi tra 0 e 59.";
    if (c.raSeconds < 0 || c.raSeconds >= 60) return "I secondi RA devono essere compresi tra 0 e 59,999.";
    if (!Number.isInteger(c.decDegrees) || c.decDegrees < 0 || c.decDegrees > 90) return "I gradi DEC devono essere compresi tra 0 e 90.";
    if (!Number.isInteger(c.decMinutes) || c.decMinutes < 0 || c.decMinutes > 59) return "I primi DEC devono essere compresi tra 0 e 59.";
    if (c.decSeconds < 0 || c.decSeconds >= 60) return "I secondi DEC devono essere compresi tra 0 e 59,999.";
    if (c.decDegrees === 90 && (c.decMinutes !== 0 || c.decSeconds !== 0)) return "A 90 gradi, primi e secondi devono essere zero.";
    return "";
  }

  function toDecimal(c) {
    const ra = (c.raHours + c.raMinutes / 60 + c.raSeconds / 3600) * 15;
    const magnitude = c.decDegrees + c.decMinutes / 60 + c.decSeconds / 3600;
    const dec = magnitude * (c.decSign === "-" ? -1 : 1);
    return { ra, dec };
  }

  function formatCoordinates(c) {
    const raSeconds = c.raSeconds.toFixed(1).padStart(4, "0");
    const decSeconds = c.decSeconds.toFixed(1).padStart(4, "0");
    return `${String(c.raHours).padStart(2, "0")}h ${String(c.raMinutes).padStart(2, "0")}m ${raSeconds}s  /  ${c.decSign}${String(c.decDegrees).padStart(2, "0")}° ${String(c.decMinutes).padStart(2, "0")}′ ${decSeconds}″`;
  }

  function showError(message) {
    error.textContent = message;
  }

  function setStatus(ready, text) {
    mapStatus.classList.toggle("is-ready", ready);
    mapStatus.innerHTML = `<i></i> ${text}`;
  }

  function showMapError(message) {
    mapLoading.classList.remove("is-hidden");
    mapLoading.innerHTML = `<span class="loader-star">✧</span><p>${message}</p>`;
    setStatus(false, "MAPPA NON DISPONIBILE");
  }

  function drawStar(ra, dec) {
    if (!aladin || !window.A) return;
    if (starCatalog) {
      try { aladin.removeCatalog(starCatalog); } catch (_) {}
      starCatalog = null;
    }
    const marker = A.marker(ra, dec, { popupTitle: "La stella di Gaia", popupDesc: "Un piccolo punto nell'universo, con un posto speciale in questa storia." });
    starCatalog = A.catalog({ name: "La stella di Gaia", sourceSize: 22, color: "#f0d9a5", shape: "star", onClick: "showPopup" });
    starCatalog.addSources([marker]);
    aladin.addCatalog(starCatalog);
    aladin.gotoRaDec(ra, dec);
    aladin.setFoV(1.2);
  }

  async function initializeMap() {
    if (mapReady) return true;
    if (!window.A || !A.init) {
      showMapError("La mappa non è riuscita a caricarsi. Riprova tra qualche istante.");
      return false;
    }
    try {
      await A.init;
      const initial = toDecimal(defaults);
      aladin = A.aladin("#aladin-lite-div", {
        target: `${initial.ra} ${initial.dec}`,
        cooFrame: "ICRS",
        survey: "P/DSS2/color",
        fov: 1.2,
        showCooGridControl: true,
        showReticle: false,
        showSimbadPointerControl: true,
        showFullscreenControl: false,
        showLayersControl: true,
        showGotoControl: false,
        showZoomControl: true
      });
      mapReady = true;
      mapLoading.classList.add("is-hidden");
      setStatus(true, "MAPPA ONLINE");
      if (currentPosition) drawStar(currentPosition.ra, currentPosition.dec);
      return true;
    } catch (e) {
      console.error("Aladin Lite initialization:", e);
      showMapError("Impossibile inizializzare la mappa su questo dispositivo.");
      return false;
    }
  }

  function updateMap(c) {
    currentPosition = toDecimal(c);
    coordinateOutput.textContent = formatCoordinates(c);
    if (mapReady) drawStar(currentPosition.ra, currentPosition.dec);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const coordinates = readCoordinates();
    const validationMessage = validate(coordinates);
    if (validationMessage) {
      showError(validationMessage);
      return;
    }
    showError("");
    updateMap(coordinates);
    document.getElementById("mappa").scrollIntoView({ behavior: "smooth", block: "start" });
    const ready = await initializeMap();
    if (ready) drawStar(currentPosition.ra, currentPosition.dec);
  });

  centerButton.addEventListener("click", async () => {
    if (!currentPosition) currentPosition = toDecimal(defaults);
    const ready = await initializeMap();
    if (ready) {
      aladin.gotoRaDec(currentPosition.ra, currentPosition.dec);
      aladin.setFoV(1.2);
    }
  });

  document.querySelectorAll('a[href="#scopri"]').forEach(link => {
    link.addEventListener("click", async () => {
      currentPosition = toDecimal(readCoordinates());
      await initializeMap();
    });
  });

  // Keep the provided certificate coordinates as the initial example.
  currentPosition = toDecimal(defaults);
  coordinateOutput.textContent = formatCoordinates(defaults);
})();
