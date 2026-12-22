/* ── La app en el móvil: instalarla en la pantalla de inicio y recibir avisos aunque esté cerrada ── */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
const instalada=()=>matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
const puedeAvisar=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const guardado=(k,v)=>{try{if(v===undefined)return localStorage.getItem("trk-"+k);v===null?localStorage.removeItem("trk-"+k):localStorage.setItem("trk-"+k,v)}catch(e){return null}};
const avisosOn=()=>puedeAvisar()&&Notification.permission==="granted"&&guardado("push")==="1";
let INSTALAR=null, activando=false, falloAvisos="";
addEventListener("beforeinstallprompt",e=>{e.preventDefault();INSTALAR=e;if(document.getElementById("movil"))openMovil()});
addEventListener("appinstalled",()=>{INSTALAR=null;toast("App instalada")});

const pasos=l=>`<ol class="pasos">${l.map(x=>`<li>${x}</li>`).join("")}</ol>`;
const COMPARTIR='<svg class="mini" viewBox="0 0 24 24" aria-label="Compartir"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
function movilHtml(){
  const inst=instalada(), on=avisosOn(), nav=!inst&&IOS;
  const instalar=inst?`<p class="hecho">${IC.ok}La app ya está en tu pantalla de inicio.</p>`
    :INSTALAR?`<p>Se abre a pantalla completa, con su icono, como cualquier otra app.</p><button class="btn" data-act="instalar">Instalar la app</button>`
    :IOS?pasos(["Abre esta página en Safari.",`Toca Compartir ${COMPARTIR}`,"Elige «Añadir a pantalla de inicio» y confirma.","Ábrela desde el icono nuevo y entra con tu PIN."])
    :/Android/.test(navigator.userAgent)?pasos(["Abre esta página en Chrome.","Toca el menú de los tres puntos.","Elige «Añadir a pantalla de inicio» o «Instalar aplicación»."])
    :"<p>Abre esta página en el móvil para instalarla en tu pantalla de inicio.</p>";
  const avisar=on?`<p class="hecho">${IC.ok}Avisos activados en este móvil.</p><button class="btn" data-act="pruebaaviso">Enviarme uno de prueba</button><button class="btn ghost" data-act="quitaravisos">Desactivar los avisos</button>`
    :nav?"<p>En el iPhone, los avisos solo funcionan con la app instalada. Instálala, ábrela desde su icono y actívalos aquí.</p>"
    :!puedeAvisar()?"<p>Este navegador no permite avisos. Prueba con Chrome o con la app instalada.</p>"
    :Notification.permission==="denied"?"<p>Tienes bloqueados los avisos de esta app. Actívalos en los ajustes del móvil, en Notificaciones, y vuelve a entrar.</p>"
    :`<button class="btn" data-act="activaravisos" ${activando?"disabled":""}>${activando?"Activando...":"Activar los avisos"}</button>${falloAvisos?`<p class="neg">No se pudieron activar (${falloAvisos}). Cierra la app, ábrela y prueba otra vez.</p>`:""}`;
  return `<div class="grab"></div><div class="sec"><h2>La app en tu móvil</h2><button class="sub" data-act="close" style="font-weight:700;min-height:44px">Cerrar</button></div>
    <div class="movil" id="movil"><section><h3>Instalar</h3>${instalar}</section><section><h3>Avisos</h3><p>Te avisamos solo de lo que te falta: hacer tu 7 (el día antes y a falta de 3 horas), votar al MVP y cuando se cierra la votación.</p>${avisar}</section></div>`;
}
function openMovil(){sheet(movilHtml())}
/* Al abrir la app ya instalada: enhorabuena y un solo botón. El móvil exige que los avisos se pidan con un toque */
function bienvenida(){
  if(!ME||!instalada()||!puedeAvisar()||Notification.permission==="denied"||avisosOn()||guardado("despues")||document.querySelector("#layer .sheet")) return;
  sheet(`<div class="grab"></div><div class="movil bienv" id="bienvenida">${crest(TEAM_ID,TEAM,96)}<h2>¡Enhorabuena, ya tienes la app!</h2><p>Falta un paso: activa los avisos y te recordaremos hacer tu 7, votar al MVP y abrir tus cartas.</p>
    <button class="btn" data-act="activaravisos">Activar los avisos</button><button class="btn ghost" data-act="luegoavisos">Ahora no</button></div>`);
}
async function pruebaAviso(){
  const{data,error}=await sb.functions.invoke("avisos",{body:{accion:"prueba"}}).catch(e=>({error:e})), ok=!error&&data&&data.enviados;
  toast(ok?"Aviso enviado. Te llega en unos segundos":"No se pudo enviar el aviso de prueba"); return ok;
}
async function instalarApp(){if(!INSTALAR)return;const e=INSTALAR;INSTALAR=null;e.prompt();await e.userChoice.catch(()=>{});openMovil()}
const claveBytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
async function suscribir(){
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,no)=>setTimeout(()=>no(new Error("sin servicio")),10000))]);
  const{data:clave,error}=await sb.rpc("clave_avisos"); if(error||!clave) throw error||new Error("sin clave");
  const o={userVisibleOnly:true,applicationServerKey:claveBytes(clave)}; let s;
  try{s=await reg.pushManager.subscribe(o)}catch(e){if(e.name!=="InvalidStateError")throw e;const v=await reg.pushManager.getSubscription();if(v)await v.unsubscribe();s=await reg.pushManager.subscribe(o)}
  const j=s.toJSON(), r=await sb.rpc("guardar_aviso",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth}); if(r.error) throw r.error;
  guardado("push","1");
}
async function activarAvisos(){
  if(activando) return; activando=true; falloAvisos="";
  try{
    const permiso=await Notification.requestPermission();                      // tiene que pedirse nada más tocar el botón
    if(permiso==="granted"){
      openMovil(); await suscribir(); await pruebaAviso();
    }else toast("No has dado permiso para los avisos");
  }catch(e){console.warn(e);falloAvisos=String(e&&(e.message||e.name)||"error").replace(/[<>&]/g,"").slice(0,90)}
  activando=false; render(); openMovil();
}
async function quitarAvisos(){
  try{const reg=await navigator.serviceWorker.getRegistration(), s=reg&&await reg.pushManager.getSubscription(); if(s){await sb.rpc("quitar_aviso",{p_endpoint:s.endpoint});await s.unsubscribe()}}catch(e){console.warn(e)}
  guardado("push",null);
}
/* El móvil puede renovar la dirección de los avisos: al entrar se vuelve a guardar */
const repasaAvisos=()=>{if(ME&&avisosOn()) suscribir().catch(e=>console.warn(e))};
/* Al tocar un aviso se abre la pantalla que toca */
function abreDesdeAviso(){
  const h=location.hash.slice(1); if(!["siete","voto","cartas"].includes(h)||CLOUD&&!ME) return;
  history.replaceState(null,"",location.pathname+location.search);
  const j=PLAYED.length&&PLAYED[PLAYED.length-1].jornada; sheet("");
  if(h==="siete") tab="lineup"; else if(h==="voto") tab="home"; else {tab="rank";rankView="cards";ALB.i=null;ALB.pega=j||null}
  render(); window.scrollTo(0,0); if(h==="voto"&&j&&voteOpen(j)&&avisos().some(a=>a.i==="voto")) openVote(j);
}
addEventListener("hashchange",abreDesdeAviso);
