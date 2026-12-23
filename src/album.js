/* ── Álbum de cromos: tapa, plantilla, una página por jornada y los huecos que faltan. Se pasa con el dedo o con las flechas ── */
const ALB={i:null, pega:null, ocupado:false};
const giroCromo=(a,b)=>(((a*37+b*91)%7)-3)*.55;                     // cada cromo queda pegado un poco torcido, siempre igual
function paginasAlbum(){
  const js=PLAYED.map(m=>m.jornada), falta=UPCOMING.length>0;
  return [{t:"Tapa",f:pagTapa},{t:"Plantilla",f:pagPlantilla},...js.map(j=>({t:"J"+j,j,f:()=>pagJornada(j)})),...(seasonDone()?[{t:"Los 7 mejores",f:()=>pagJornada("T"),j:"T"}]:[]),...(falta?[{t:"Por llegar",f:pagFaltan}]:[])];
}
const totalCartas=()=>sum(P.map(p=>cartasVistas(p).length));
/* Pegar: cada carta nueva llega suelta y se arrastra a su hueco (o se toca). Lo pegado se recuerda en el móvil */
const cartasVistas=p=>p.cards.filter(c=>!CLOUD||!sobreCerrado(c.j));      // lo que hay en un sobre sin abrir no se cuenta en ningún sitio
const pegada=k=>visto("pegada"+k);
const sinPegar=()=>paginasAlbum().filter(p=>p.j&&(p.j==="T"||votesClosed(p.j)&&!sobreCerrado(p.j))).flatMap(p=>entriesFor(p.j).map(r=>p.j+":"+r.p.id)).filter(k=>!pegada(k));
const sobreCerrado=j=>j!=="T"&&PLAYED[PLAYED.length-1].jornada===j&&!visto("cartas"+j);
const pagActual=()=>document.querySelector("#paginas>.hoja");
function repintaPagina(){
  const v=pagActual(); if(!v||ALB.ocupado) return; const t=document.createElement("template"); t.innerHTML=paginasAlbum()[ALB.i].f().trim();
  v.replaceWith(t.content.firstElementChild); hydrateCards(); marcarPagina(); const l=document.querySelector(".hoja .leyendap"); if(l) mover(l,[{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:350});
}
async function pegar(el){
  const k=el.dataset.suelta, s=document.querySelector(`.hoja [data-hueco="${k}"]`); if(!s||el.dataset.va) return; el.dataset.va=1; el.classList.remove("cogida"); s.classList.remove("cerca");
  const a=el.getBoundingClientRect(), b=s.getBoundingClientRect(), t=getComputedStyle(el).transform, m=t==="none"?[0,0]:t.match(/-?[\d.e-]+/g).slice(4).map(Number);
  const x=m[0]+b.left+b.width/2-a.left-a.width/2, y=m[1]+b.top+b.height/2-a.top-a.height/2, e=b.width/el.offsetWidth, g=s.style.getPropertyValue("--g")||"0deg";
  await mover(el,[{transform:t==="none"?"none":t},{transform:`translate(${x}px,${y}px) scale(${e*1.14}) rotate(${g})`,offset:.72},{transform:`translate(${x}px,${y}px) scale(${e}) rotate(${g})`}],{duration:460,easing:"cubic-bezier(.3,.7,.3,1)"});
  marcaVisto("pegada"+k); vibra([14,30,10]); if(!s.isConnected) return;
  s.insertAdjacentHTML("beforeend",hueco(k)); s.classList.remove("vacio"); hydrateCards(s); el.style.visibility="hidden"; el.disabled=true;
  mover(s,[{transform:"scale(1)"},{transform:"scale(.955)"},{transform:"scale(1)"}],{duration:240}); marcarPagina();
  if(!document.querySelector("#paginas [data-suelta]:not(:disabled)")){await pausa(320);repintaPagina()}
}
async function pegarTodas(){
  const aqui=[...document.querySelectorAll("#paginas [data-suelta]:not(:disabled)")], ks=sinPegar(); ks.forEach(k=>marcaVisto("pegada"+k));
  if(aqui.length) for(const e of aqui){pegar(e);await pausa(130)} else repintaPagina();
  marcarPagina(); toast(ks.length===1?"1 carta pegada":ks.length+" cartas pegadas");
}
function cogerCarta(l){                             // arrastrar una carta suelta; si se suelta lejos, vuelve a su sitio
  let el=null,x0,y0,fue=false; const cerca=()=>{const s=l.querySelector(`[data-hueco="${el.dataset.suelta}"]`), a=el.getBoundingClientRect(), b=s.getBoundingClientRect(); return [s,Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)<b.width*.62]};
  l.addEventListener("pointerdown",e=>{const c=e.target.closest("[data-suelta]");if(!c||c.dataset.va||e.button||ALB.ocupado)return;e.stopPropagation();el=c;x0=e.clientX;y0=e.clientY;fue=false;try{c.setPointerCapture(e.pointerId)}catch(_){}},true);
  l.addEventListener("pointermove",e=>{if(!el)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(!fue&&Math.hypot(dx,dy)<7)return;if(!fue){fue=true;el.classList.add("cogida");vibra(8)}el.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;const[s,c]=cerca();s.classList.toggle("cerca",c)});
  const suelta=e=>{if(!el)return;const c=el,[s,ok]=cerca();el=null;if(!fue)return;if(ok&&e.type==="pointerup"){pegar(c);return}
    s.classList.remove("cerca");c.classList.remove("cogida");const t=c.style.transform;c.style.transform="";mover(c,[{transform:t},{transform:"none"}],{duration:300,fill:"none"})};
  l.addEventListener("pointerup",suelta); l.addEventListener("pointercancel",suelta);
  l.addEventListener("click",e=>{const c=e.target.closest("[data-suelta]");if(!c)return;e.stopPropagation();if(fue){fue=false;return}pegar(c)},true);
}
function pagTapa(){
  return `<button class="hoja tapa" data-pag="${paginaUltima()}" aria-label="Abrir el álbum"><span class="lomo"></span><span class="marco">${crest(TEAM_ID,TEAM,132)}<b>Álbum<br>Truskulus</b><i>Temporada 2026/27</i></span><small>Toca para abrirlo</small></button>`;
}
function pagPlantilla(){
  const r=[...P].sort((a,b)=>cartasVistas(b).length-cartasVistas(a).length||(Number(a.num)||999)-(Number(b.num)||999)), n=totalCartas();
  return `<div class="hoja"><div class="faja" style="--fa:var(--cesped);--fb:#fff"><b>LA PLANTILLA</b><span>${n-sinPegar().length+" de "+n+" cartas pegadas"}</span></div>
    <div class="cromitos">${r.map(p=>`<button class="cromito ${cartasVistas(p).length?"":"sin"}" data-player="${p.id}" style="--g:${giroCromo(p.id,3)}deg"><span class="fotoc">${faceOf(p,`<b>${p.num}</b>`)}</span><b>${p.n}</b><span>${cartasVistas(p).length?(cartasVistas(p).length===1?"1 carta":cartasVistas(p).length+" cartas"):"Sin carta"}</span></button>`).join("")}</div></div>`;
}
function pagJornada(j){
  const T=j==="T", m=!T&&matchOf(j), cerrada=T||votesClosed(j), best=cerrada?entriesFor(j):[], sellado=best.length&&sobreCerrado(j), sueltas=sellado?[]:best.map(r=>j+":"+r.p.id).filter(k=>!pegada(k));
  const ed=best.length&&!sellado||T?editionFor(j):null;                        // la edición no se adelanta antes de abrir el sobre
  const hueco2=(n,t)=>`<span class="marca"><b>${n}</b>${t}</span>`, num=T?0:PLAYED.findIndex(x=>x.jornada===j)*2+1;
  const partido=m?`<div class="acta">${crest(m.localId,m.local,34)}<span>${m.local}</span><b>${m.golesLocal}-${m.golesVisitante}</b><span class="d">${m.visitante}</span>${crest(m.visitanteId,m.visitante,34)}</div>`:"";
  let cuerpo, texto;
  if(sellado){cuerpo=`<div class="sobrepag"><button class="espera" data-vercartas="${j}" aria-label="Abrir el sobre de la jornada ${j}">${sobreHtml(j,editionFor(j))}</button></div>`;texto="Abre el sobre para pegar estas cartas en tu álbum."}
  else if(best.length){
    const s=best.map((r,i)=>{const k=j+":"+r.p.id, v=sueltas.includes(k);return `<div class="pegado ${v?"vacio":""}" data-hueco="${k}" style="--g:${giroCromo(r.p.id,T?i:j)}deg">${hueco2(num+i,r.p.n)}${v?"":hueco(k)}</div>`});
    if(best.length===1) s.push(`<div class="pegado">${hueco2(num+1,"Sin carta")}</div>`);
    cuerpo=`<div class="cromos ${T?"siete":""}">${s.join("")}</div>`; texto=porque(j);
  }else if(cerrada){                                                            // nadie sacó carta: el hueco es para todo el equipo
    const js=playedIds(m).map(p=>({p,x:p.log.find(l=>l.m.jornada===j)})).filter(r=>r.x).sort((a,b)=>b.x.pts-a.x.pts);
    cuerpo=`<div class="equipo" style="--g:${giroCromo(j,2)*.5}deg"><div class="eqd"><b class="eqt">EL EQUIPO</b><div class="eqg">${js.map(({p,x})=>`<button data-player="${p.id}"><span class="fotoe">${faceOf(p,`<b>${p.num}</b>`)}</span><b>${p.n}</b><span>${x.pts} pts</span></button>`).join("")}</div><div class="eqp">${crest(TEAM_ID,TEAM,34)}<span>Truskulus FC</span></div></div></div>`;
    texto="<b>Cromo de equipo.</b> En esta jornada nadie llegó a "+CARD_MIN+" puntos, así que no hubo cartas y la página es para los "+js.length+" que jugaron."}
  else{cuerpo=`<div class="cromos">${[0,1].map(i=>`<div class="pegado">${hueco2(num+i,"?")}</div>`).join("")}</div>`;
    texto="Estas cartas salen cuando cierre la votación del MVP: "+fmtClose(j)+"."}
  const hs=best.length&&!sellado&&!T?best.map(r=>[r,hitoDe(r.p,j)]).filter(x=>x[1]):[];
  return `<div class="hoja"><div class="faja" style="${ed?`--fa:linear-gradient(100deg,${ed.franja} 62%,${ed.cielo[1]});--fb:${ed.tinta}`:"--fa:var(--cesped);--fb:#fff"}"><b>${ed?ed.palabra:"JORNADA "+j}</b><span>${T?"Temporada 2026/27":(ed?"Jornada "+j+", ":"")+dfmt(m.fecha,{day:"numeric",month:"long"})}</span></div>
    ${partido}${cuerpo}${sueltas.length?`<div class="bandeja"><p>Arrastra cada carta a su hueco, o tócala para pegarla.</p><div>${sueltas.map((k,i)=>`<button class="suelta" data-suelta="${k}" style="--i:${i}" aria-label="Pegar la carta de ${cartaDe(k).r.p.n}">${hueco(k).replace(/<button class="cardbtn"([^>]*?) aria-label="[^"]*">/,'<span class="cardbtn"$1>').replace("</button>","</span>")}</button>`).join("")}</div></div></div>`:`<div class="leyendap"><p>${ed&&!T?"<b>Por qué esta edición.</b> ":""}${texto}</p>${hs.map(([r,h])=>`<p><b>${r.p.n}, ${h.titulo}.</b> ${porqueHito(h)}</p>`).join("")}</div></div>`}`;
}
function pagFaltan(){
  const base=PLAYED.length*2;
  return `<div class="hoja"><div class="faja" style="--fa:var(--cesped);--fb:#fff"><b>POR LLEGAR</b><span>${UPCOMING.length===1?"Queda 1 jornada":"Quedan "+UPCOMING.length+" jornadas"}</span></div>
    <div class="faltan">${UPCOMING.map((m,i)=>`<div><span class="marca"><b>${base+i*2+1}</b></span><span class="marca"><b>${base+i*2+2}</b></span><small>J${m.jornada}, ${dfmt(m.fecha,{day:"numeric",month:"short"})}</small></div>`).join("")}</div>
    <div class="leyendap"><p>Dos huecos por jornada: el MVP y el destacado del partido. La edición de cada carta es sorpresa.</p></div></div>`;
}
const paginaUltima=()=>{const ps=paginasAlbum();for(let i=ps.length-1;i>0;i--)if(ps[i].j&&votesClosed(ps[i].j)&&entriesFor(ps[i].j).length)return i;return 1};
function viewAlbum(){
  return `<nav class="indice" id="indice" aria-label="Páginas del álbum"></nav>
    <section class="libro" aria-roledescription="álbum" aria-label="Álbum de cartas"><div class="paginas" id="paginas"></div></section>
    <div class="mandos"><button data-pag="-1" aria-label="Página anterior">${FL.a}</button><span id="numpag" aria-live="polite"></span><button data-pag="-2" aria-label="Página siguiente">${FL.s}</button></div>
    <button class="btn ghost" id="pegatodas" data-act="pegartodas" hidden></button>`;
}
const FL={a:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',s:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'};
function montarAlbum(nav){
  const ps=paginasAlbum(), primera=ALB.i===null; ALB.ocupado=false;
  if(primera) ALB.i=ALB.pega?Math.max(1,ps.findIndex(p=>p.j===ALB.pega)):0;
  ALB.i=clamp(ALB.i,0,ps.length-1);
  document.getElementById("indice").innerHTML=ps.map((p,i)=>`<button data-pag="${i}">${p.t}</button>`).join("");
  document.getElementById("paginas").innerHTML=ps[ALB.i].f(); hydrateCards(); marcarPagina(); const l=document.querySelector(".libro"); cogerCarta(l); pasarConDedo(l);
  if(ALB.pega){ALB.pega=null}
  else if(primera&&nav&&!QUIETO.matches) setTimeout(()=>{if(ALB.i===0&&document.getElementById("paginas"))irPagina(paginaUltima())},1100);     // la tapa se abre sola por la última página con cartas
}
function marcarPagina(){
  const ps=paginasAlbum(), ix=document.getElementById("indice"); if(!ix) return;
  document.getElementById("numpag").textContent=ALB.i?`Página ${ALB.i} de ${ps.length-1}`:"Tapa";
  [...ix.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===ALB.i));
  const b=ix.children[ALB.i]; ix.scrollTo({left:b.offsetLeft-(ix.clientWidth-b.offsetWidth)/2,behavior:QUIETO.matches?"auto":"smooth"});
  const n=sinPegar().length, pt=document.getElementById("pegatodas"); pt.hidden=!n; pt.textContent=n===1?"Pegar la carta que falta":`Pegar todas las cartas (${n})`;
  const[a,s]=document.querySelectorAll(".mandos button"); a.disabled=ALB.i===0; s.disabled=ALB.i===ps.length-1;
}
/* Una hoja que gira: hacia delante gira la página actual; hacia atrás vuelve la anterior */
function preparaHoja(a){
  const c=document.getElementById("paginas"), ps=paginasAlbum(), sig=a>ALB.i, aqui=c.firstElementChild;
  const t=document.createElement("template"); t.innerHTML=ps[a].f().trim(); const otra=t.content.firstElementChild;
  const gira=document.createElement("div"); gira.className="gira"; const som=document.createElement("i"); som.className="sombra";
  if(sig){c.prepend(otra);gira.append(aqui)}else gira.append(otra);
  gira.append(som); c.append(gira); c.classList.add("pasando"); hydrateCards(c);
  return {c,a,sig,otra,aqui,gira,som,k:sig?0:1,pon(k){this.k=k;gira.style.transform=`rotateY(${-178*k}deg)`;som.style.opacity=Math.sin(Math.PI*Math.min(1,k))*.55}};
}
function acabaHoja(h,llega){
  return new Promise(res=>{
    const fin=(h.sig?1:0), meta=llega?fin:1-fin, k0=h.k, t0=performance.now(), dur=QUIETO.matches?0:Math.max(180,620*Math.abs(meta-k0));
    (function paso(t){
      const x=dur?clamp((t-t0)/dur,0,1):1, e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2; h.pon(k0+(meta-k0)*e);
      if(x<1&&h.c.isConnected){requestAnimationFrame(paso);return}
      const queda=llega?h.otra:h.aqui; h.c.replaceChildren(queda); h.c.classList.remove("pasando"); ALB.ocupado=false;
      if(llega){ALB.i=h.a;if(h.c.isConnected){marcarPagina();vibra(6)}} res();
    })(t0);
  });
}
function irPagina(a){
  const ps=paginasAlbum(); if(a===-1)a=ALB.i-1; else if(a===-2)a=ALB.i+1;
  if(ALB.ocupado||a<0||a>=ps.length||a===ALB.i) return; ALB.ocupado=true;
  const h=preparaHoja(a); h.pon(h.k); acabaHoja(h,true);
}
function pasarConDedo(l){
  let x0=null,y0,h=null,t0,movio=false;
  l.addEventListener("dragstart",e=>e.preventDefault());
  l.addEventListener("pointerdown",e=>{if(ALB.ocupado||e.button)return;x0=e.clientX;y0=e.clientY;t0=performance.now();h=null;movio=false});
  l.addEventListener("pointermove",e=>{
    if(x0===null) return; const dx=e.clientX-x0, dy=e.clientY-y0;
    if(!h){
      if(Math.abs(dx)<9) return; if(Math.abs(dy)>Math.abs(dx)){x0=null;return}
      const a=ALB.i+(dx<0?1:-1); if(a<0||a>=paginasAlbum().length){x0=null;return}
      ALB.ocupado=true; movio=true; h=preparaHoja(a); try{l.setPointerCapture(e.pointerId)}catch(_){}
    }
    const k=clamp(Math.abs(dx)/(l.clientWidth*.9),0,1), bien=h.sig?dx<0:dx>0; h.pon(h.sig?(bien?k:0):1-(bien?k:0));
  });
  const suelta=e=>{if(x0===null)return;const dx=e.clientX-x0,v=Math.abs(dx)/(performance.now()-t0);x0=null;if(!h)return;const x=h;h=null;acabaHoja(x,e.type==="pointerup"&&(x.sig?dx<0:dx>0)&&(Math.abs(dx)>l.clientWidth*.28||v>.45&&Math.abs(dx)>24))};
  l.addEventListener("pointerup",suelta); l.addEventListener("pointercancel",suelta);
  l.addEventListener("click",e=>{if(movio){e.stopPropagation();e.preventDefault();movio=false}},true);
}
