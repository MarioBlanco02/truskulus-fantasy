/* ── Movimiento: transiciones, confeti, sobres y cartas de dos caras. Con "reducir movimiento" activado, todo aparece ya en su sitio ── */
const QUIETO=matchMedia("(prefers-reduced-motion:reduce)");
const pausa=ms=>new Promise(r=>setTimeout(r,QUIETO.matches?0:ms));
const vibra=p=>{try{if(navigator.vibrate&&!QUIETO.matches)navigator.vibrate(p)}catch(e){}};
const mover=(el,k,o)=>QUIETO.matches||!el.animate?Promise.resolve():el.animate(k,{easing:"cubic-bezier(.2,.9,.25,1)",fill:"both",...o}).finished.catch(()=>{});

/* Números que suben hasta su valor al entrar en una pantalla */
function contar(raiz){
  if(QUIETO.matches) return;
  raiz.querySelectorAll(".pts,.podio i,.ficha .med,[data-cuenta]").forEach(el=>{
    const fin=el.textContent.trim(); if(!/^[+-]?\d+$/.test(fin)||Math.abs(+fin)<2) return;
    const b=el.getBoundingClientRect(); if(b.top>innerHeight||b.bottom<0) return;
    const n=+fin, signo=fin[0]==="+", t0=performance.now(), dur=650+Math.min(450,Math.abs(n)*3);
    (function paso(t){
      if(!el.isConnected) return;
      const k=clamp((t-t0)/dur,0,1), v=Math.round(n*(1-Math.pow(1-k,4)));
      el.textContent=k<1?(signo?fmt(v):String(v)):fin; if(k<1) requestAnimationFrame(paso);
    })(t0);
  });
}
/* Cuenta atrás: solo giran las cifras que cambian */
function rodar(el,txt){
  if(el.dataset.t===txt) return;
  const antes=el.dataset.t||el.textContent; el.dataset.t=txt; el.setAttribute("aria-label",txt);
  el.innerHTML=[...txt].map((c,i)=>c===" "?" ":`<span class="cifra ${antes.length===txt.length&&antes[i]!==c?"gira":""}">${c}</span>`).join("");
}
/* Selector: la marca se desliza de una opción a otra */
function medirSegs(){
  const o={};document.querySelectorAll("#app .seg").forEach(s=>{const b=s.querySelector('[aria-pressed="true"]');if(b)o[s.getAttribute("aria-label")]=[b.offsetLeft,b.offsetWidth]});return o;
}
function moverSegs(antes){
  document.querySelectorAll("#app .seg").forEach(s=>{
    const b=s.querySelector('[aria-pressed="true"]'); if(!b) return;
    const i=document.createElement("i"); i.className="corre"; i.style.cssText=`left:${b.offsetLeft}px;width:${b.offsetWidth}px`; s.prepend(i); s.classList.add("listo");
    const a=antes[s.getAttribute("aria-label")];
    if(a&&a[0]!==b.offsetLeft) mover(i,[{left:a[0]+"px",width:a[1]+"px"},{left:b.offsetLeft+"px",width:b.offsetWidth+"px"}],{duration:380,fill:"none"});
  });
}
/* Hojas: se despiden al cerrar y se pueden bajar con el dedo */
function despedir(el){
  if(QUIETO.matches) return;
  el.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id")); el.removeAttribute("data-act"); el.classList.add("fuera");
  document.getElementById("adios").replaceChildren(el); setTimeout(()=>el.remove(),260);
}
function arrastrable(h){
  let y0=null,dy=0,t0=0;
  h.addEventListener("touchstart",e=>{y0=h.scrollTop<=0&&e.touches.length===1&&!e.target.closest(".vitrina,.pases,textarea,select,input")?e.touches[0].clientY:null;dy=0;t0=Date.now()},{passive:true});
  h.addEventListener("touchmove",e=>{
    if(y0===null) return; dy=e.touches[0].clientY-y0;
    if(dy<=0||h.scrollTop>0){h.style.transform="";if(dy<-6)y0=null;dy=0;return}
    e.preventDefault(); h.style.transition="none"; h.style.transform=`translateY(${dy}px)`;
  },{passive:false});
  const fin=()=>{if(y0===null)return;y0=null;h.style.transition="";if(dy>120||(dy>40&&dy/(Date.now()-t0)>.6)){h.style.setProperty("--desde",dy+"px");sheet("")}else h.style.transform=""};
  h.addEventListener("touchend",fin); h.addEventListener("touchcancel",fin);
}

/* Confeti con los colores del equipo, o los de la edición de la carta */
let papel=null;
function confeti({x=.5,y=.5,n=110,colores=["#ffd92e","#ffffff","#19a05a","#0a7a3e","#17140a"],fuerza=1}={}){
  if(QUIETO.matches) return;
  if(!papel){
    const c=document.createElement("canvas"); c.className="confeti"; c.setAttribute("aria-hidden","true"); document.body.append(c);
    papel={c,g:c.getContext("2d"),p:[],viva:false};
  }
  const e=Math.min(2,devicePixelRatio||1), W=innerWidth, H=innerHeight; papel.c.width=W*e; papel.c.height=H*e; papel.g.setTransform(e,0,0,e,0,0);
  for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.5, v=(6+Math.random()*13)*fuerza;
    papel.p.push({x:x*W,y:y*H,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6,vr:(Math.random()-.5)*.35,f:Math.random()*6,c:colores[i%colores.length],t:0,vida:80+Math.random()*60})}
  if(papel.viva) return; papel.viva=true; let ant=performance.now();
  requestAnimationFrame(function paso(t){
    const d=Math.min(2.5,(t-ant)/16.7); ant=t; const g=papel.g; g.clearRect(0,0,innerWidth,innerHeight);
    papel.p=papel.p.filter(q=>q.t<q.vida&&q.y<innerHeight+30);
    papel.p.forEach(q=>{q.t+=d;q.vy+=.38*d;q.vx*=Math.pow(.985,d);q.vy*=Math.pow(.985,d);q.x+=q.vx*d;q.y+=q.vy*d;q.r+=q.vr*d;q.f+=.18*d;
      g.save();g.globalAlpha=clamp((q.vida-q.t)/25,0,1);g.translate(q.x,q.y);g.rotate(q.r);g.scale(1,Math.cos(q.f));g.fillStyle=q.c;g.fillRect(-q.w/2,-q.h/2,q.w,q.h);g.restore()});
    if(papel.p.length) requestAnimationFrame(paso); else {papel.viva=false;g.clearRect(0,0,innerWidth,innerHeight)}
  });
}

/* Mi 7: el fichaje cae en su hueco y, al confirmar, el campo se sella */
function caer(i){const s=document.querySelector(`#app .slot[data-slot="${i}"]`);if(s){s.classList.add("cae");vibra(10)}}
function sellar(){
  const c=document.querySelector("#app .pitch"); if(!c) return;
  c.scrollIntoView({block:"center",behavior:QUIETO.matches?"auto":"smooth"}); c.classList.add("sellado");
  const s=document.createElement("div"); s.className="sello"; s.textContent="7 confirmado"; c.append(s);
  const b=c.getBoundingClientRect(); confeti({x:(b.left+b.width/2)/innerWidth,y:.6,n:130}); vibra([15,50,25]);
  setTimeout(()=>{s.remove();c.classList.remove("sellado")},2400);
}

/* Carta de dos caras: el dedo la inclina y un toque le da la vuelta */
function inclinar(v,gi){
  let ini=null; const pon=(k,x)=>gi.style.setProperty(k,x);
  v.addEventListener("pointerdown",e=>{ini=[e.clientX,e.clientY]});
  v.addEventListener("pointermove",e=>{
    const b=v.getBoundingClientRect(),x=clamp((e.clientX-b.left)/b.width,0,1),y=clamp((e.clientY-b.top)/b.height,0,1);
    pon("--ry",(x-.5)*30+"deg");pon("--rx",(.5-y)*22+"deg");pon("--bx",x*100+"%");pon("--by",y*100+"%");pon("--h",.55);
  });
  const suelta=()=>{pon("--rx","0deg");pon("--ry","0deg");pon("--h",0)};
  v.addEventListener("pointerleave",suelta); v.addEventListener("pointercancel",()=>{ini=null;suelta()});
  v.addEventListener("pointerup",e=>{if(ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<9)voltear();ini=null;if(e.pointerType!=="mouse")suelta()});
}
function voltear(){
  const v=document.getElementById("vitrina"); if(!v) return;
  const r=v.classList.toggle("reves"); vibra(8);
  v.querySelector(".dorso").setAttribute("aria-hidden",!r); v.querySelector(".frente").setAttribute("aria-hidden",r);
  const b=document.querySelector('[data-act="voltear"]'); if(b) b.textContent=r?"Ver la carta":"Ver sus datos";
}
function dorsoHtml(q){
  const p=q.r.p, ed=editionFor(q.j), log=p.log.filter(x=>x.m.jornada>=START_JORNADA), jug=p.log.filter(x=>!x.ausente&&!x.lesion);
  const x=typeof q.j==="number"?p.log.find(l=>l.m.jornada===q.j):null;
  const lin=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  let tit, filas;
  if(x){const[id,rival]=rivalDe(x.m),[gf,gc]=golesDe(x.m); tit=`<span class="cab">${crest(id,rival,32)}<span><b>${gf>gc?"Victoria":gf===gc?"Empate":"Derrota"} ${gf}-${gc}</b>${rival}</span></span>`; filas=x.parts.map(([a,b])=>lin(a,b?fmt(b):"0")).join("")+`<div class="tot"><span>Puntos en la J${q.j}</span><b>${fmt(x.pts)}</b></div>`}
  else {tit=`<span class="cab"><span><b>${ed.titulo}</b>Temporada 2026/27</span></span>`; filas=[...log].sort((a,b)=>b.pts-a.pts).slice(0,5).map(l=>lin("J"+l.m.jornada+" contra "+rivalDe(l.m)[1],fmt(l.pts))).join("")+`<div class="tot"><span>Puntos en total</span><b>${fmt(p.fant)}</b></div>`}
  // puntos de las últimas jornadas; la de esta carta, resaltada. Si el desglose es largo, se deja sitio al desglose
  const ult=log.slice(-8), max=Math.max(6,...ult.map(l=>l.pts)), h=hitoDe(p,q.j), renglones=(filas.match(/<div/g)||[]).length;
  const barras=ult.length>1&&renglones<(h?4:5)?`<div class="barras" aria-label="Puntos por jornada">${ult.map(l=>`<div class="${l.m.jornada===q.j?"esta":""}"><b>${l.lesion?"":l.pts}</b><i style="height:calc(${Math.round(clamp(l.pts,0,max)/max*36)+3}*var(--u))"></i><span>J${l.m.jornada}</span></div>`).join("")}</div>`:"";
  const fo=(h||ed).foil, dato=(a,b)=>`<div><b>${a}</b><span>${b}</span></div>`;
  return `<div class="cara dorso" aria-hidden="true" style="--f1:${fo[1]};--f2:${fo[2]};--f3:${fo[3]};--fr:${ed.franja};--ti:${ed.tinta}"><div class="dentro">
    <div class="quien"><b>${p.n}</b><span>Dorsal ${p.num}, ${p.pos.map(k=>POS[k].toLowerCase()).join(" y ")}</span></div>
    ${h?`<span class="disti" style="background:${h.franja};color:${h.tinta};border-color:${h.foil[1]}">${h.titulo}: ${listaES(h.js.map(n=>"J"+n))}</span>`:""}${tit}<div class="lineasd" style="--pl:${renglones>6?1.2:3}">${filas}</div>${barras}
    <div class="datos">${dato(jug.length,"Partidos")}${dato(sum(jug.map(l=>l.goles||0)),"Goles")}${dato(sum(jug.map(l=>l.asist||0)),"Asistencias")}${dato(p.avg.toFixed(1).replace(".",","),"Media de puntos")}${dato(p.value.toFixed(1).replace(".",","),"Valor en M€")}${dato(p.cards.length,p.cards.length===1?"Carta":"Cartas")}</div></div></div>`;
}

/* El sobre de la jornada: se rasga y las cartas salen de una en una; la del MVP, al final */
function sobreHtml(j,ed){
  const c=`<div class="impreso"><span class="sj">Jornada ${j}</span>${crest(TEAM_ID,TEAM,96)}<b style="font-size:calc(var(--w)*${(1.75/Math.max(6,ed.palabra.length)).toFixed(3)})">${ed.palabra}</b><span class="sj">Truskulus FC</span></div>`;
  return `<span class="sobre" style="--c1:${ed.cielo[0]};--c2:${ed.cielo[1]};--c3:${ed.cielo[2]};--rt:${ed.rotulo}"><span class="trozo cuerpo">${c}</span><span class="trozo tira">${c}</span></span>`;
}
function cerrarSobre(){
  const s=document.getElementById("sobre"); if(!s) return;
  s.removeAttribute("id"); s.fin=true; s.dispatchEvent(new Event("sigue")); s.classList.add("fuera"); document.documentElement.classList.remove("abierta");
  setTimeout(()=>s.remove(),QUIETO.matches?0:260); render();
}
async function abrirSobre(j){
  const best=bestOfRound(j); if(!best.length||document.getElementById("sobre")) return;
  sheet("");
  const ed=editionFor(j), claves=[...best].reverse().map(r=>j+":"+r.p.id);
  const cartas=claves.map(k=>({k,q:cartaDe(k)})).filter(c=>c.q), listas=cartas.map(()=>null);
  const s=document.createElement("div"); s.id="sobre"; s.className="ritual"; s.tabIndex=-1; s.setAttribute("role","dialog"); s.setAttribute("aria-modal","true"); s.setAttribute("aria-label","Sobre de la jornada "+j);
  s.style.setProperty("--luz",ed.luz);
  s.innerHTML=`<div class="rayos"></div><button class="saltar" data-sobre="saltar">Saltar</button><div class="tablado"><div class="cae1">${sobreHtml(j,ed)}</div></div><div class="pieS" aria-live="polite"><b>Sobre de la J${j}</b><span>Toca para abrirlo</span></div>`;
  document.body.append(s); document.documentElement.classList.add("abierta"); s.focus({preventScroll:true});
  const mesa=s.querySelector(".tablado"), pie=s.querySelector(".pieS");
  let salta=false; const toque=()=>new Promise(r=>s.addEventListener("sigue",r,{once:true}));
  s.addEventListener("click",e=>{
    e.stopPropagation(); const b=e.target.closest("[data-sobre],[data-card]"), a=b&&b.dataset.sobre;
    if(b&&b.dataset.card){const k=b.dataset.card;cerrarSobre();openCard(k);return}
    if(a==="cerrar"){cerrarSobre();return}
    if(a==="album"){ALB.i=null;ALB.pega=j;tab="rank";rankView="cards";cerrarSobre();window.scrollTo(0,0);return}
    if(a==="saltar") salta=true; s.dispatchEvent(new Event("sigue"));
  });
  s.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target===s){e.preventDefault();s.dispatchEvent(new Event("sigue"))}});
  let reverso=""; const cargar=(async()=>{reverso=(await reversoCarta(j)).url;for(let i=0;i<cartas.length;i++){listas[i]=(await cardImage(cartas[i].q.r,cartas[i].q.j,1)).url;await new Promise(r=>setTimeout(r))}})();
  await toque(); if(s.fin) return;
  marcaVisto("cartas"+j); await cargar; if(s.fin) return;
  if(!salta){
    const so=s.querySelector(".sobre"), ti=s.querySelector(".tira"), cu=s.querySelector(".cuerpo"); pie.innerHTML="";
    if(!QUIETO.matches){
      vibra([20,30,20,30,40]);
      await mover(so,[0,-3,3,-4,4,-5,5,0].map(a=>({transform:`rotate(${a}deg) scale(${1+Math.abs(a)/60})`})),{duration:620,easing:"linear"}); if(s.fin) return;
      s.classList.add("rasga"); confeti({y:.32,n:60,colores:[...ed.foil,"#ffffff"],fuerza:.8});
      mover(ti,[{transform:"none",opacity:1},{transform:"translate(70%,-190%) rotate(48deg)",opacity:0}],{duration:560});
      await mover(cu,[{transform:"none",opacity:1},{transform:"translateY(14px)",opacity:1,offset:.35},{transform:"translateY(125%) scale(.92)",opacity:0}],{duration:720,easing:"cubic-bezier(.5,0,.8,.4)"}); if(s.fin) return;
    }
    // Cada carta sale boca abajo y espera tu toque. La cara no está en la página hasta media vuelta: así ningún navegador la enseña antes
    for(let i=0;i<cartas.length&&!salta;i++){
      const{q,k}=cartas[i], h=hitoDe(q.r.p,j), mvp=k===j+":"+best[0].p.id;
      s.classList.remove("brilla");
      mesa.innerHTML=`<div class="flota"><button class="naipe" aria-label="Dar la vuelta a la carta ${i+1} de ${cartas.length}"><img src="${reverso}" alt=""></button></div>`;
      const n=mesa.querySelector(".naipe"), im=n.firstElementChild;
      pie.innerHTML=`<b>${cartas.length>1?`Carta ${i+1} de ${cartas.length}`:"Tu carta"}</b><span>¿Quién será?</span><small>Toca para darle la vuelta</small>`;
      await mover(n,[{transform:"translateY(70%) scale(.35)",opacity:0},{transform:"none",opacity:1}],{duration:560}); if(s.fin) return;
      await toque(); if(s.fin) return; if(salta) break;
      n.parentElement.classList.add("quieta"); pie.innerHTML=""; vibra(12);
      if(mvp) await mover(n,[0,2,-2,3,-3,0].map(a=>({transform:`rotateZ(${a}deg)`})),{duration:560,easing:"linear"}); if(s.fin) return;
      await mover(n,[{transform:"rotateY(0) scale(1)"},{transform:"rotateY(90deg) scale(1.12)"}],{duration:mvp?380:280,easing:"cubic-bezier(.5,0,.9,.6)"}); if(s.fin) return;
      im.src=listas[i]; im.alt="Carta de "+q.r.p.n; n.setAttribute("aria-label",im.alt); await im.decode().catch(()=>{}); if(s.fin) return;
      s.classList.add("brilla"); vibra(mvp?[30,40,60]:20); confeti({y:.45,n:mvp?170:90,colores:[...(h||ed).foil,...ed.cielo.slice(1)],fuerza:mvp?1.15:.9});
      await mover(n,[{transform:"rotateY(-90deg) scale(1.12)"},{transform:"rotateY(0) scale(1)"}],{duration:mvp?620:480}); if(s.fin) return;
      pie.innerHTML=`<b>${q.r.p.n}</b><span>${h?`¡${h.titulo}! `:""}${motivo(q.r,mvp?0:1,j)}. Media ${ovrAt(q.r.p,q.j)}</span><small>Toca para ${i<cartas.length-1?"ver la siguiente":"terminar"}</small>`;
      await toque(); if(s.fin) return;
      if(!salta) await mover(n,[{transform:"none",opacity:1},{transform:"translateY(-30%) scale(.7)",opacity:0}],{duration:260}); if(s.fin) return;
    }
  }
  s.classList.add("brilla","final"); s.style.setProperty("--luz",ed.luz);
  mesa.innerHTML=`<div class="mano ${cartas.length===1?"una":""}">${[...cartas.keys()].reverse().map((i,n)=>`<button data-card="${cartas[i].k}" style="--i:${n}" aria-label="Ver la carta de ${cartas[i].q.r.p.n}"><img src="${listas[i]}" alt=""></button>`).join("")}</div>`;
  pie.innerHTML=`<b>Ya están en tu álbum</b><span>Toca una carta para verla de cerca y darle la vuelta.</span><div class="dosb"><button class="btn" data-sobre="cerrar">Listo</button><button class="btn claro" data-sobre="album">Ver el álbum</button></div>`;
  s.querySelector(".saltar").remove();
}
