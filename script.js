(() => {
  "use strict";
  const defaults = {raHours:18,raMinutes:5,raSeconds:48.5,decSign:"-",decDegrees:30,decMinutes:25,decSeconds:26.7};
  const form=document.getElementById("coordinate-form"), error=document.getElementById("form-error");
  const mapStatus=document.getElementById("map-status"), coordinateOutput=document.getElementById("coordinate-output");
  const canvas=document.getElementById("star-map"), ctx=canvas.getContext("2d");
  const get=id=>document.getElementById(id), number=id=>Number.parseFloat(get(id).value);
  let current={ra:271.452083,dec:-30.424083}, zoom=1, stars=[];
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
  function rng(seed){let s=seed>>>0;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
  function makeStars(){const rand=rng(Math.floor((current.ra*1000+(current.dec+90)*10000)>>>0));stars=Array.from({length:270},()=>({x:rand(),y:rand(),r:.35+Math.pow(rand(),3)*1.5,a:.22+rand()*.68,warm:rand()>.83}));}
  function draw(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#080f20");bg.addColorStop(.52,"#0a1428");bg.addColorStop(1,"#070b18");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w*.47,h*.53);ctx.rotate(-.43);const haze=ctx.createRadialGradient(0,0,8,0,0,w*.58);haze.addColorStop(0,"rgba(129,143,177,.15)");haze.addColorStop(.45,"rgba(92,112,151,.09)");haze.addColorStop(1,"rgba(67,83,119,0)");ctx.fillStyle=haze;ctx.fillRect(-w,-h,w*2,h*2);ctx.restore();
    ctx.save();ctx.strokeStyle="rgba(176,190,211,.10)";ctx.lineWidth=1;
    for(let i=1;i<6;i++){let x=w*i/6;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let i=1;i<5;i++){let y=h*i/5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.setLineDash([3,8]);ctx.strokeStyle="rgba(216,189,131,.14)";ctx.beginPath();ctx.ellipse(w/2,h/2,w*.38,h*.32,-.28,0,Math.PI*2);ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(w/2,h*.51);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h*.51);
    stars.forEach(s=>{ctx.globalAlpha=s.a;ctx.fillStyle=s.warm?"#e8d3a4":"#dce6f6";ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill();if(s.r>1.45){ctx.globalAlpha=s.a*.22;ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r*3.4,0,Math.PI*2);ctx.fill();}});
    ctx.globalAlpha=1;
    const paths=[[[.13,.28],[.22,.19],[.31,.25],[.38,.13],[.47,.19]],[[.64,.24],[.73,.32],[.82,.22],[.9,.31]],[[.16,.72],[.25,.62],[.34,.69],[.43,.59]],[[.66,.72],[.74,.61],[.84,.68],[.91,.58]]];
    ctx.lineWidth=1;ctx.strokeStyle="rgba(185,198,219,.28)";
    paths.forEach(points=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0]*w,p[1]*h):ctx.moveTo(p[0]*w,p[1]*h));ctx.stroke();points.forEach(p=>{ctx.fillStyle="rgba(220,228,240,.8)";ctx.beginPath();ctx.arc(p[0]*w,p[1]*h,1.8,0,Math.PI*2);ctx.fill();});});
    const x=w/2,y=h*.51,glow=ctx.createRadialGradient(x,y,1,x,y,46);glow.addColorStop(0,"rgba(255,230,174,.95)");glow.addColorStop(.12,"rgba(242,204,128,.34)");glow.addColorStop(1,"rgba(242,204,128,0)");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,46,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="rgba(242,211,151,.55)";ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#fff0c8";ctx.shadowColor="#f4d28e";ctx.shadowBlur=22;ctx.beginPath();ctx.arc(x,y,4.2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle="rgba(255,238,199,.9)";ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x-7,y);ctx.moveTo(x+7,y);ctx.lineTo(x+14,y);ctx.moveTo(x,y-14);ctx.lineTo(x,y-7);ctx.moveTo(x,y+7);ctx.lineTo(x,y+14);ctx.stroke();ctx.restore();
    const vignette=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.max(w,h)*.72);vignette.addColorStop(0,"rgba(0,0,0,0)");vignette.addColorStop(1,"rgba(0,0,0,.34)");ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
  }
  function update(c){current=toDecimal(c);coordinateOutput.textContent=format(c);makeStars();draw();}
  form.addEventListener("submit",e=>{e.preventDefault();const c=readCoordinates(),msg=validate(c);if(msg){error.textContent=msg;return;}error.textContent="";update(c);document.getElementById("mappa").scrollIntoView({behavior:"smooth",block:"start"});});
  get("center-star").addEventListener("click",()=>{zoom=1;draw();});
  get("zoom-in").addEventListener("click",()=>{zoom=Math.min(zoom*1.25,2.5);draw();});
  get("zoom-out").addEventListener("click",()=>{zoom=Math.max(zoom/1.25,.8);draw();});
  document.querySelectorAll('a[href="#scopri"]').forEach(a=>a.addEventListener("click",()=>update(readCoordinates())));
  current=toDecimal(defaults);coordinateOutput.textContent=format(defaults);makeStars();
  mapStatus.classList.add("is-ready");mapStatus.innerHTML="<i></i> MAPPA PERSONALIZZATA";draw();
  if("ResizeObserver"in window)new ResizeObserver(draw).observe(canvas);else window.addEventListener("resize",draw);
})();