(() => {
  "use strict";
  const defaults = {raHours:18,raMinutes:5,raSeconds:48.5,decSign:"-",decDegrees:30,decMinutes:25,decSeconds:26.7};
  const form=document.getElementById("coordinate-form"), error=document.getElementById("form-error");
  const mapStatus=document.getElementById("map-status"), coordinateOutput=document.getElementById("coordinate-output");
  const get=id=>document.getElementById(id), number=id=>Number.parseFloat(get(id).value);
  function readCoordinates(){return {raHours:number("ra-hours"),raMinutes:number("ra-minutes"),raSeconds:number("ra-seconds"),decSign:get("dec-sign").value,decDegrees:number("dec-degrees"),decMinutes:number("dec-minutes"),decSeconds:number("dec-seconds")};}
  function validate(c){
    const vals=[c.raHours,c.raMinutes,c.raSeconds,c.decDegrees,c.decMinutes,c.decSeconds];
    if(vals.some(v=>!Number.isFinite(v)))return "Controlla che tutti i campi siano compilati.";
    if(!Number.isInteger(c.raHours)||c.raHours<0||c.raHours>23)return "Le ore RA devono essere comprese tra 0 e 23.";
    if(!Number.isInteger(c.raMinutes)||c.raMinutes<0||c.raMinutes>59)return "I minuti RA devono essere compresi tra 0 e 59.";
    if(c.raSeconds<0||c.raSeconds>=60)return "I secondi RA devono essere compresi tra 0 e 59,999.";
    if(!Number.isInteger(c.decDegrees)||c.decDegrees<0||c.decDegrees>90)return "I gradi DEC devono essere compresi tra 0 e 90.";
    if(!Number.isInteger(c.decMinutes)||c.decMinutes<0||c.decMinutes>59)return "I primi DEC devono essere compresi tra 0 e 59.";
    if(c.decSeconds<0||c.decSeconds>=60)return "I secondi DEC devono essere compresi tra 0 e 59,999.";
    if(c.decDegrees===90&&(c.decMinutes!==0||c.decSeconds!==0))return "A 90 gradi, primi e secondi devono essere zero.";
    return "";
  }
  function toDecimal(c){return {ra:(c.raHours+c.raMinutes/60+c.raSeconds/3600)*15,dec:(c.decDegrees+c.decMinutes/60+c.decSeconds/3600)*(c.decSign==="-"?-1:1)};}
  function format(c){return `${String(c.raHours).padStart(2,"0")}h ${String(c.raMinutes).padStart(2,"0")}m ${c.raSeconds.toFixed(1).padStart(4,"0")}s  /  ${c.decSign}${String(c.decDegrees).padStart(2,"0")}° ${String(c.decMinutes).padStart(2,"0")}′ ${c.decSeconds.toFixed(1).padStart(4,"0")}″`;}
  function update(c){coordinateOutput.textContent=format(c);}
  form.addEventListener("submit",e=>{e.preventDefault();const c=readCoordinates(),msg=validate(c);if(msg){error.textContent=msg;return;}error.textContent="";update(c);document.getElementById("mappa").scrollIntoView({behavior:"smooth",block:"start"});});
  document.querySelectorAll('a[href="#scopri"]').forEach(a=>a.addEventListener("click",()=>update(readCoordinates())));
  coordinateOutput.textContent=format(defaults);
  mapStatus.classList.add("is-ready");
  mapStatus.innerHTML="<i></i> STELLARIUM WEB";
})();
