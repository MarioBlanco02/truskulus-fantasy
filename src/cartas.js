/* ── Cartas y publicaciones: cada edición tiene su propia escena dibujada en canvas ── */
const FT='"Titulos","Arial Narrow",Impact,sans-serif', FB='"Texto",-apple-system,"Helvetica Neue",Arial,sans-serif';
// cielo: degradado de la escena · franja/tinta: bloque inferior y su texto · foil: borde metálico · luz: brillo · palabra: rótulo gigante
const EDITIONS = {
  if:        {label:"IF", palabra:"EN FORMA", titulo:"Los mejores de la jornada", cielo:["#ffd54a","#f5a800","#b86a00"], franja:"#14110a", tinta:"#ffd54a", foil:["#fff6cf","#e2a91c","#8a5a00","#ffe48a"], luz:"255,236,160", rotulo:"#14110a", escena:"rayos"},
  halloween: {label:"HALLOWEEN", palabra:"HALLOWEEN", titulo:"Cartas de Halloween", cielo:["#2a0b45","#b5380c","#ff9a1f"], franja:"#ff7a00", tinta:"#1d0630", foil:["#ffe0b0","#ff8a1f","#5b1a80","#ffb35c"], luz:"255,170,60", rotulo:"#fff0cf", escena:"noche"},
  navidad:   {label:"NAVIDAD", palabra:"NAVIDAD", titulo:"Cartas de Navidad", cielo:["#7a0618","#d3122f","#f0545f"], franja:"#0a4a33", tinta:"#ffe9b8", foil:["#fff8df","#e8bd55","#a4701a","#ffe9ae"], luz:"255,225,150", rotulo:"#fff3dc", escena:"navidad"},
  blackfriday:{label:"BLACK FRIDAY", palabra:"BLACK FRIDAY", titulo:"Cartas Black Friday", cielo:["#050505","#1b1b1b","#3a3a3a"], franja:"#ffdf00", tinta:"#0a0a0a", foil:["#fffbd0","#ffdf00","#5e5200","#fff07a"], luz:"255,223,0", rotulo:"#ffdf00", escena:"rebajas"},
  invierno:  {label:"INVIERNO", palabra:"INVIERNO", titulo:"Cartas de invierno", cielo:["#08335e","#2f8fd0","#c4ecff"], franja:"#062747", tinta:"#dff5ff", foil:["#ffffff","#9fdcff","#2f7fb8","#e6f8ff"], luz:"220,245,255", rotulo:"#ffffff", escena:"invierno"},
  sanvalentin:{label:"SAN VALENTÍN", palabra:"SAN VALENTÍN", titulo:"Cartas de San Valentín", cielo:["#ff8fb4","#ff4f86","#c1124e"], franja:"#7d0633", tinta:"#ffd9e6", foil:["#fff0f5","#ff8fb4","#a30f45","#ffc9db"], luz:"255,220,232", rotulo:"#ffffff", escena:"corazones"},
  primavera: {label:"PRIMAVERA", palabra:"PRIMAVERA", titulo:"Cartas de primavera", cielo:["#38b6ff","#9be3ff","#fff3c4"], franja:"#167a3a", tinta:"#fff6cf", foil:["#ffffff","#ffd34d","#2f9a4a","#fff0a8"], luz:"255,250,210", rotulo:"#ffffff", escena:"prado"},
  goleada:   {label:"GOLEADA", palabra:"GOLEADA", titulo:"Cartas de goleada", cielo:["#3d0505","#d42a05","#ffb300"], franja:"#1a0503", tinta:"#ffc21a", foil:["#fff0c0","#ff7a1a","#8f1d02","#ffc65c"], luz:"255,190,70", rotulo:"#ffd45c", escena:"fuego"},
  granduelo: {label:"GRAN DUELO", palabra:"GRAN DUELO", titulo:"Cartas del gran duelo", cielo:["#0a1530","#25488f","#86b3ff"], franja:"#e8eefc", tinta:"#0a1530", foil:["#ffffff","#aebfe0","#44547a","#e6edfb"], luz:"200,222,255", rotulo:"#ffffff", escena:"tormenta"},
  revancha:  {label:"REVANCHA", palabra:"REVANCHA", titulo:"Cartas de la revancha", cielo:["#16001f","#6a0f8f","#ff3d7f"], franja:"#d8ff2e", tinta:"#1d0029", foil:["#f6ffd0","#d8ff2e","#6a0f8f","#eaff8a"], luz:"255,120,190", rotulo:"#d8ff2e", escena:"zarpazo"},
  cierre:    {label:"FIN DE TEMPORADA", palabra:"FIN DE TEMPORADA", titulo:"Cartas de fin de temporada", cielo:["#02222b","#04706b","#3fe0b0"], franja:"#04252b", tinta:"#ffe28a", foil:["#fff6d0","#ffcf4a","#0b6f63","#ffe9a0"], luz:"255,230,150", rotulo:"#ffe28a", escena:"fiesta"},
  tots:      {label:"EQUIPO DE LA TEMPORADA", palabra:"LOS 7 MEJORES", titulo:"Equipo de la temporada", cielo:["#04104a","#1238c8","#5fa0ff"], franja:"#ffd24a", tinta:"#04104a", foil:["#fffbe0","#ffd24a","#a06a00","#fff0a8"], luz:"190,215,255", rotulo:"#ffd24a", escena:"fiesta"},
};
// Al llegar a 2, 3 y 4 cartas en la temporada, la carta de esa jornada sale en versión especial: marco propio y distintivo
const HITOS = {
  2:{label:"DOBLE IF", titulo:"Doble IF", franja:"#012a30", tinta:"#8dfff0", foil:["#ffffff","#6ff5e4","#0a7f86","#d5fff8"]},
  3:{label:"TRIPLE IF", titulo:"Triple IF", franja:"#24054d", tinta:"#ffd0f4", foil:["#fff4ff","#ff8ae6","#5a2bd6","#ffe0a8"]},
  4:{label:"LEYENDA", titulo:"Leyenda", franja:"#141006", tinta:"#ffe59a", foil:["#fff6d2","#e9bd4c","#7a5510","#ffe59a"]}
};
const golesDe=m=>m.esLocal?[m.golesLocal,m.golesVisitante]:[m.golesVisitante,m.golesLocal];
const rivalDe=m=>m.esLocal?[m.visitanteId,m.visitante]:[m.localId,m.local];
const puestoRival=m=>m.puestoRival||(standOf(rivalDe(m)[0])||{pos:99}).pos;      // el puesto que tenía al jugarse el partido
function editionFor(j){
  if(j==="T") return EDITIONS.tots;
  const m=matchOf(j), md=m.fecha.slice(5,10), [gf,gc]=golesDe(m), rid=rivalDe(m)[0];
  // por fecha: solo las que coinciden con jornadas del calendario
  if(md>="10-24"&&md<="11-01") return EDITIONS.halloween;
  if(md>="11-23"&&md<="11-30") return EDITIONS.blackfriday;
  if(md>="12-01"&&md<="12-31") return EDITIONS.navidad;
  if(md>="02-10"&&md<="02-16") return EDITIONS.sanvalentin;
  if(md>="05-01"&&md<="06-30") return EDITIONS.cierre;
  // por lo que pasa en el campo
  const ida=PLAYED.find(x=>x.jornada<j&&rivalDe(x)[0]===rid);
  if(gf!=null&&gf>gc&&ida&&golesDe(ida)[0]<golesDe(ida)[1]) return EDITIONS.revancha;   // ganar a quien nos ganó en la ida
  if(gf!=null&&gf>=6) return EDITIONS.goleada;
  if(puestoRival(m)<=3) return EDITIONS.granduelo;
  if(md>="01-08"&&md<="02-09") return EDITIONS.invierno;
  if(md>="03-20"&&md<="04-20") return EDITIONS.primavera;
  return EDITIONS.if;
}
/* Por qué existe cada edición, con los datos del partido */
function porque(j){
  if(j==="T") return "Los 7 jugadores con más puntos del fantasy en toda la temporada.";
  const m=matchOf(j), [gf]=golesDe(m), rival=rivalDe(m)[1], fecha=dfmt(m.fecha,{day:"numeric",month:"long"}), e=editionFor(j);
  switch(e){
    case EDITIONS.if: return "IF viene de «in form»: en forma. Es la carta clásica, para los mejores de una jornada normal.";
    case EDITIONS.halloween: return "Jugamos el "+fecha+", en plena semana de Halloween. Por eso hay murciélagos y luna llena.";
    case EDITIONS.blackfriday: return "Jugamos el "+fecha+", la semana del Black Friday: cartas de oferta limitada.";
    case EDITIONS.navidad: return "Las cartas de diciembre celebran la Navidad. Este partido fue el "+fecha+".";
    case EDITIONS.sanvalentin: return "Jugamos el "+fecha+", la semana de San Valentín: cartas para quien se dejó el corazón.";
    case EDITIONS.cierre: return "Las últimas cartas del curso: las de los partidos de mayo.";
    case EDITIONS.revancha: {const i=PLAYED.find(x=>x.jornada<j&&rivalDe(x)[0]===rivalDe(m)[0]); return rival+" nos ganó en la J"+i.jornada+" por "+golesDe(i).reverse().join("-")+". Esta vez ganamos nosotros."}
    case EDITIONS.goleada: return "Sale cuando metemos 6 goles o más. Contra "+rival+" fueron "+gf+".";
    case EDITIONS.granduelo: return "Sale cuando jugamos contra uno de los 3 primeros de la liga. "+rival+" iba "+puestoRival(m)+".º.";
    case EDITIONS.invierno: return "La edición de los partidos de enero y principios de febrero, los más fríos del año.";
    case EDITIONS.primavera: return "Jugamos el "+fecha+": cartas para celebrar la primavera.";
  }
}
const cuantas=(p,j)=>j==="T"?p.cards.length:p.cards.filter(c=>c.j<=j).length;      // cartas que tenía al conseguir esta
const hitoDe=(p,j)=>{if(j==="T")return null;const n=cuantas(p,j);return n>=2&&p.cards.some(c=>c.j===j)?{...HITOS[Math.min(4,n)],n,js:p.cards.slice(0,n).map(c=>c.j)}:null};
const porqueHito=h=>`Es su ${h.n}.ª carta de la temporada (${listaES(h.js.map(n=>"J"+n))})${h.n<4?`. Con la siguiente será ${HITOS[h.n+1].titulo}.`:": ya es historia del equipo."}`;
function porqueJugador(r,j){
  if(j==="T") return "Sumó "+r.x.pts+" puntos en la temporada.";
  const i=entriesFor(j).findIndex(e=>e.p.id===r.p.id), pts="sumó "+r.x.pts+" puntos", vb=voteBonus(j);
  if(r.x.ev.includes("MVP")) return ([...(vb?vb.values():[])].filter(v=>v.lugar===1).length>1?"Compartió el primer puesto en la votación":"Fue el más votado por el equipo")+" y "+pts+".";
  return i===0&&!voteTally(j).length?"No hubo votos, así que decidió el rendimiento: "+pts+".":"Destacó en el partido: "+pts+".";
}
function cartaDe(key){
  const [js,pid]=key.split(":"), j=js==="T"?"T":+js, r=entriesFor(j).find(x=>x.p.id===+pid); return r?{r,j}:null;
}
const OVR_MAX=99;
const ovrAt=(p,j)=>Math.min(OVR_MAX,OVR_BASE+cuantas(p,j)+(j==="T"?2:0));   // la carta de una jornada ya incluye el punto que gana
const ovrNow=p=>Math.min(OVR_MAX,OVR_BASE+p.cards.length);
// por qué tiene la carta: "MVP" solo si fue el más votado o, sin votos, el primero por rendimiento
const motivo=(r,i,j)=>r.x.ev.includes("MVP")?"MVP según el equipo":i===0?(voteTally(j).length?"Carta de la jornada":"MVP del partido"):"Destacado del partido";
const entriesFor=j=>j==="T"?bestOfSeason():bestOfRound(j);
const loadImg=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
const fuentes=()=>Promise.all([document.fonts.load('900 60px "Titulos"'),document.fonts.load('700 30px "Texto"')]).catch(()=>{});

/* ── Dibujo ── */
const TAU=Math.PI*2;
function azar(seed){let a=(seed*7919+104729)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const grad=(g,x0,y0,x1,y1,cs)=>{const q=g.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));return q};
const halo=(g,x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const poli=(g,pts,c)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}};
const en=(g,x,y,rot,s,f)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);f();g.restore()};
function rayos(g,x,y,R,n,c,giro=0){g.fillStyle=c;for(let i=0;i<n;i++){const a=giro+i*TAU/n,b=a+TAU/n/2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);g.lineTo(x+Math.cos(b)*R,y+Math.sin(b)*R);g.closePath();g.fill()}}
function estrella(g,x,y,R,n,c,r=.45,rot=-Math.PI/2){poli(g,Array.from({length:n*2},(_,i)=>{const q=i%2?R*r:R,a=rot+i*Math.PI/n;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}),c)}
function corazon(g,x,y,s,c,rot=0){en(g,x,y,rot,s,()=>{g.fillStyle=c;g.beginPath();g.moveTo(0,.95);g.bezierCurveTo(-1.5,-.05,-1,-1.15,0,-.45);g.bezierCurveTo(1,-1.15,1.5,-.05,0,.95);g.fill()})}
function abeto(g,x,y,h,c,luz,nieve){                 // tres faldas con el lado iluminado y nieve en los bordes
  g.fillStyle="#3a1d12";g.fillRect(x-h*.035,y-h*.1,h*.07,h*.1);
  for(let i=0;i<4;i++){const t=y-h*.08-i*h*.2,w=h*(.33-i*.062),a=t-h*.36;
    poli(g,[[x-w,t],[x,a],[x+w,t],[x+w*.5,t-h*.025],[x,t+h*.015],[x-w*.5,t-h*.025]],c);poli(g,[[x-w,t],[x,a],[x-w*.18,t-h*.01]],luz);
    if(nieve)poli(g,[[x-w*.42,t-h*.21],[x,a],[x+w*.42,t-h*.21],[x+w*.2,t-h*.185],[x,t-h*.22],[x-w*.22,t-h*.18]],nieve)}
}
function copo(g,x,y,r,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";for(let i=0;i<6;i++)en(g,x,y,i*Math.PI/3,1,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(0,-r*.55);g.lineTo(r*.28,-r*.82);g.moveTo(0,-r*.55);g.lineTo(-r*.28,-r*.82);g.moveTo(0,-r*.3);g.lineTo(r*.2,-r*.48);g.moveTo(0,-r*.3);g.lineTo(-r*.2,-r*.48);g.stroke()})}
function balon(g,x,y,r){circ(g,x,y,r,"#fff");g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();estrella(g,x,y,r*.42,5,"#15181c",.81);for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;estrella(g,x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95,r*.38,5,"#15181c",.81,a);g.strokeStyle="#15181c";g.lineWidth=r*.05;g.beginPath();g.moveTo(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4);g.lineTo(x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65);g.stroke()}g.fillStyle="rgba(0,0,0,.18)";g.beginPath();g.arc(x+r*.35,y+r*.4,r*1.05,0,TAU);g.rect(x+2*r,y-2*r,-4*r,4*r);g.fill("evenodd");g.restore()}
function murcielago(g,x,y,s,c){en(g,x,y,0,s,()=>{g.fillStyle=c;g.beginPath();g.moveTo(0,-.25);g.lineTo(.12,-.5);g.lineTo(.2,-.2);g.quadraticCurveTo(.7,-.75,1.6,-.5);g.quadraticCurveTo(1.2,-.1,1.25,.25);g.quadraticCurveTo(.95,0,.75,.3);g.quadraticCurveTo(.5,.05,.28,.3);g.lineTo(0,.62);g.lineTo(-.28,.3);g.quadraticCurveTo(-.5,.05,-.75,.3);g.quadraticCurveTo(-.95,0,-1.25,.25);g.quadraticCurveTo(-1.2,-.1,-1.6,-.5);g.quadraticCurveTo(-.7,-.75,-.2,-.2);g.lineTo(-.12,-.5);g.closePath();g.fill()})}
function calabaza(g,x,y,s){en(g,x,y,0,s,()=>{const e=(cx,rx,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(cx,0,rx,.78,0,0,TAU);g.fill()};
  g.fillStyle="#3f5a16";g.fillRect(-.1,-1.05,.2,.4);e(-.55,.5,"#c94f00");e(.55,.5,"#a83c00");e(-.25,.5,"#ec6a00");e(.28,.5,"#d65800");e(0,.42,"#ff8316");
  const f="#ffe04d";poli(g,[[-.55,-.05],[-.3,-.45],[-.1,-.05]],f);poli(g,[[.55,-.05],[.3,-.45],[.1,-.05]],f);poli(g,[[-.65,.2],[-.4,.32],[-.28,.2],[-.1,.36],[.1,.2],[.28,.36],[.4,.2],[.65,.2],[.35,.58],[-.35,.58]],f)})}
function rama(g,x,y,a,l,w,rnd,c){if(l<14)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)/2+(rnd()-.5)*l*.4,(y+Y)/2+(rnd()-.5)*l*.4,X,Y);g.stroke();rama(g,X,Y,a-.3-rnd()*.5,l*.7,w*.65,rnd,c);rama(g,X,Y,a+.25+rnd()*.5,l*.66,w*.6,rnd,c)}
function rayo(g,x,y,s,c,rot=0){en(g,x,y,rot,s,()=>poli(g,[[.25,-2],[-.62,.12],[-.08,.12],[-.35,2],[.66,-.35],[.1,-.35],[.6,-2]],c))}
function flor(g,x,y,s,c,rot=0){en(g,x,y,rot,s,()=>{for(let i=0;i<6;i++)en(g,0,0,i*TAU/6,1,()=>{g.fillStyle=c;g.beginPath();g.ellipse(0,-.62,.33,.52,0,0,TAU);g.fill()});circ(g,0,0,.33,"#ffc51f");circ(g,.08,.08,.2,"#e79a00")})}
function llamas(g,W,base,alto,n,c,rnd){g.fillStyle=c;g.beginPath();g.moveTo(-20,base+400);g.lineTo(-20,base);const p=(W+40)/n;for(let i=0;i<n;i++){const x=-20+i*p,h=alto*(.45+rnd()*.55);g.bezierCurveTo(x+p*.05,base-h*.45,x+p*.65,base-h*.4,x+p*.42,base-h);g.bezierCurveTo(x+p*1.05,base-h*.6,x+p*.75,base-h*.2,x+p,base)}g.lineTo(W+20,base+400);g.closePath();g.fill()}
function focos(g,x,y,s,rgb){en(g,x,y,0,s,()=>{g.fillStyle="#0b0f18";g.fillRect(-.09,0,.18,7);g.fillRect(-1.35,-.75,2.7,1.5);for(let i=0;i<4;i++)for(let k=0;k<2;k++)circ(g,-1+i*.66,-.35+k*.7,.25,"#fff")});halo(g,x,y,s*6,rgb,.55)}
function grada(g,W,y,h,rnd,c1,c2){g.fillStyle=c1;g.fillRect(0,y,W,h+400);const r=W/70;for(let f=0;f<5;f++)for(let x=-r;x<W+r;x+=r*1.9){if(rnd()<.1)continue;g.globalAlpha=.35+rnd()*.5;circ(g,x+rnd()*r*.6+(f%2)*r,y+f*h/5+rnd()*r*.4,r*.72,c2)}g.globalAlpha=1}

/* Escena completa de una edición. hz = altura a la que nace el suelo. */
function escena(g,W,H,ed,seed,hz=H*.62){
  const rnd=azar(seed+7), cx=W/2, u=W/1000, cy=hz*.56, L=ed.luz;
  g.fillStyle=grad(g,0,0,0,hz*1.15,ed.cielo);g.fillRect(0,0,W,H);
  const S={
    rayos(){rayos(g,cx,cy,H*1.2,22,"rgba(255,246,200,.42)",.06);halo(g,cx,cy,620*u,"255,250,215",.85);
      g.strokeStyle="rgba(20,17,10,.9)";g.lineWidth=9*u;g.beginPath();g.arc(cx,cy,372*u,0,TAU);g.stroke();
      grada(g,W,hz*.93,120*u,rnd,"#3a2300","#8a5a00");
      for(let i=0;i<26;i++)estrella(g,rnd()*W,rnd()*hz*.85,(5+rnd()*13)*u,4,rnd()<.5?"#fff8d8":"#14110a",.25)},
    navidad(){rayos(g,cx,cy,H,28,"rgba(255,190,150,.13)");halo(g,cx,cy,560*u,"255,205,120",.6);
      estrella(g,cx,cy,430*u,8,"rgba(255,221,140,.34)",.4,0);estrella(g,cx,cy,390*u,16,"rgba(255,240,196,.32)",.5,.1);
      [[.02,.96,.5],[.98,.98,.54],[.2,.97,.36],[.82,.965,.34]].forEach(([x,y,h])=>abeto(g,W*x,hz*y,H*h*.8,"#7d0a1c","#94142a",null));   // pinos lejanos
      g.fillStyle="#fbe9e4";g.beginPath();g.moveTo(0,hz*.95);g.bezierCurveTo(W*.3,hz*.86,W*.6,hz*1.03,W,hz*.9);g.lineTo(W,H);g.lineTo(0,H);g.fill();
      [[.05,1.08,.56],[.95,1.1,.6],[.21,1.09,.3],[.79,1.1,.3]].forEach(([x,y,h])=>abeto(g,W*x,hz*y,H*h*.8,"#06402c","#12694a","#fff"));
      g.fillStyle="#fff";g.beginPath();g.moveTo(0,hz*1.05);g.bezierCurveTo(W*.35,hz*1.12,W*.65,hz*1,W,hz*1.08);g.lineTo(W,H);g.lineTo(0,H);g.fill();
      const cols=["#ffd34d","#2fd08a","#fff3dc","#4fb4ff"];                                          // guirnalda de luces
      [[-.03,.045,.36],[.33,.05,.7],[.67,.05,1.03]].forEach(([a,y,b],k)=>{const f=t=>[W*(a+(b-a)*t),hz*(.02+.13*4*t*(1-t))];g.strokeStyle="#4a0510";g.lineWidth=5*u;g.beginPath();for(let t=0;t<=1.001;t+=.05){const[x,Y]=f(t);t?g.lineTo(x,Y):g.moveTo(x,Y)}g.stroke();
        for(let i=1;i<7;i++){const[x,Y]=f(i/7),c=cols[(i+k)%4];halo(g,x,Y+16*u,48*u,"255,230,150",.6);g.fillStyle="#4a0510";g.fillRect(x-6*u,Y-3*u,12*u,11*u);g.fillStyle=c;g.beginPath();g.ellipse(x,Y+20*u,11*u,16*u,0,0,TAU);g.fill()}});
      for(let i=0;i<120;i++){g.globalAlpha=.45+rnd()*.55;circ(g,rnd()*W,rnd()*H,(2+rnd()*rnd()*11)*u,"#fff")}g.globalAlpha=1;
      for(let i=0;i<7;i++)copo(g,rnd()*W,rnd()*hz*.8,(20+rnd()*22)*u,"rgba(255,255,255,.75)",3.5*u)},
    noche(){circ(g,cx,cy,390*u,"#ffd98a");circ(g,cx-120*u,cy-120*u,60*u,"rgba(214,140,50,.35)");circ(g,cx+190*u,cy+60*u,84*u,"rgba(214,140,50,.3)");circ(g,cx+40*u,cy-250*u,38*u,"rgba(214,140,50,.3)");halo(g,cx,cy,760*u,L,.55);
      rama(g,-10,hz*1.05,-1.25,250*u,40*u,rnd,"#160422");rama(g,W+10,hz*1.05,-1.9,250*u,40*u,rnd,"#160422");
      g.fillStyle="#160422";g.beginPath();g.moveTo(0,hz*.98);g.bezierCurveTo(W*.3,hz*.9,W*.7,hz*1.04,W,hz*.95);g.lineTo(W,H);g.lineTo(0,H);g.fill();
      for(let i=0;i<11;i++)murcielago(g,W*(.04+rnd()*.92),hz*(.05+rnd()*.66),(24+rnd()*46)*u,"#160422");
      calabaza(g,W*.13,hz*.99,96*u);calabaza(g,W*.89,hz*1,82*u);calabaza(g,W*.28,hz*1.04,54*u)},
    rebajas(){halo(g,cx,cy,720*u,L,.42);
      g.globalAlpha=.16;for(let i=0;i<9;i++)for(let x=(i%2)*90*u;x<W+100*u;x+=180*u)circ(g,x,i*hz/8,(5+i*3.4)*u,"#ffdf00");g.globalAlpha=1;
      const cinta=(y,rot,c,t)=>en(g,cx,y,rot,1,()=>{g.fillStyle=c;g.fillRect(-W,-38*u,2*W,76*u);g.fillStyle=t;g.font=`900 ${64*u}px ${FT}`;g.textAlign="center";g.textBaseline="middle";g.fillText("BLACK FRIDAY   ★   ".repeat(9),0,5*u)});
      cinta(hz*.6,-.2,"#ffdf00","#0a0a0a");cinta(hz*.74,.15,"#f4f4f4","#0a0a0a");cinta(hz*.96,-.07,"#ffdf00","#0a0a0a");g.textBaseline="alphabetic"},
    invierno(){halo(g,cx,cy,680*u,"255,255,255",.8);
      const mon=(x,h,w,c,s,n)=>{poli(g,[[x-w,hz*1.02],[x,hz*1.02-h],[x+w,hz*1.02]],c);poli(g,[[x,hz*1.02-h],[x+w,hz*1.02],[x+w*.12,hz*1.02]],s);poli(g,[[x-w*.3,hz*1.02-h*.7],[x,hz*1.02-h],[x+w*.3,hz*1.02-h*.7],[x+w*.12,hz*1.02-h*.76],[x,hz*1.02-h*.64],[x-w*.14,hz*1.02-h*.77]],n)};
      mon(W*.12,hz*.6,W*.42,"#5aa9dc","#3f8fc6","#eaf8ff");mon(W*.92,hz*.68,W*.46,"#5aa9dc","#3f8fc6","#eaf8ff");mon(W*.5,hz*.4,W*.4,"#7fc4ec","#66b1de","#fff");
      g.fillStyle="#f2fbff";g.beginPath();g.moveTo(0,hz*.96);g.bezierCurveTo(W*.3,hz*.88,W*.7,hz*1.03,W,hz*.93);g.lineTo(W,H);g.lineTo(0,H);g.fill();
      [[.04,1.06,.42],[.96,1.07,.46],[.17,1.07,.25],[.84,1.08,.24]].forEach(([x,y,h])=>abeto(g,W*x,hz*y,H*h*.8,"#0c4a74","#1d6a9b","#fff"));
      for(let i=0;i<16;i++)copo(g,rnd()*W,rnd()*hz*.9,(18+rnd()*50)*u,"rgba(255,255,255,.8)",(2.5+rnd()*2.5)*u);
      for(let i=0;i<90;i++){g.globalAlpha=.5+rnd()*.5;circ(g,rnd()*W,rnd()*H,(2+rnd()*6)*u,"#fff")}g.globalAlpha=1},
    corazones(){rayos(g,cx,cy,H,20,"rgba(255,255,255,.12)");
      corazon(g,cx,cy+20*u,560*u,"rgba(125,6,51,.35)");corazon(g,cx,cy,520*u,"#ffe3ec");corazon(g,cx,cy,462*u,"#e8286a");corazon(g,cx-10*u,cy-14*u,430*u,"#ff5c93");
      for(let i=0;i<34;i++){const s=(14+rnd()*rnd()*64)*u,x=rnd()*W,y=rnd()*hz,c=["#fff0f5","#ffc0d5","#c1124e","#ff2f74"][Math.floor(rnd()*4)],r=(rnd()-.5)*.9;corazon(g,x+5*u,y+8*u,s,"rgba(90,0,35,.28)",r);corazon(g,x,y,s,c,r);circ(g,x-s*.45,y-s*.4,s*.12,"rgba(255,255,255,.7)")}},
    prado(){rayos(g,cx,cy,H,24,"rgba(255,255,255,.2)");halo(g,cx,cy,640*u,"255,246,190",.95);circ(g,cx,cy,330*u,"#ffd84a");circ(g,cx,cy,296*u,"#ffe680");
      const nube=(x,y,s)=>{[[0,0,1],[1.1,.15,.8],[-1.1,.2,.75],[.45,-.55,.85]].forEach(([a,b,r])=>circ(g,x+a*s,y+b*s,r*s,"#fff"));g.fillRect(x-1.7*s,y+.2*s,3.5*s,.75*s)};nube(W*.14,hz*.2,42*u);nube(W*.87,hz*.3,50*u);nube(W*.08,hz*.56,30*u);
      [["#7fd06a",.86,.8],["#4fb556",.93,.86],["#2f9a4a",1,.95]].forEach(([c,a,b])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,hz*a);g.bezierCurveTo(W*.3,hz*(b-.08),W*.65,hz*(a+.08),W,hz*b);g.lineTo(W,H);g.lineTo(0,H);g.fill()});
      const cs=["#ff5c93","#fff","#ff8a3d","#b06bff","#ff3d5a"];for(let i=0;i<44;i++){const y=hz*(.88+rnd()*.3);flor(g,rnd()*W,y,(14+(y/hz-.88)*130)*u,cs[i%5],rnd()*6)}
      for(let i=0;i<18;i++)en(g,rnd()*W,rnd()*hz*.8,rnd()*6,1,()=>{g.fillStyle=cs[i%3];g.beginPath();g.ellipse(0,0,15*u,7*u,0,0,TAU);g.fill()})},
    fuego(){rayos(g,cx,cy,H,26,"rgba(255,200,60,.16)");halo(g,cx,hz*.8,820*u,"255,225,110",.9);
      g.strokeStyle="rgba(255,240,205,.3)";g.lineWidth=3*u;for(let k=-14;k<30;k++){g.beginPath();g.moveTo(k*70*u,0);g.lineTo(k*70*u+hz*.55,hz);g.moveTo(k*70*u,0);g.lineTo(k*70*u-hz*.55,hz);g.stroke()}   // red de la portería
      llamas(g,W,hz*1.02,hz*.72,6,"#a31602",rnd);llamas(g,W,hz*1.05,hz*.56,8,"#e8400a",rnd);llamas(g,W,hz*1.08,hz*.4,9,"#ff8c1a",rnd);llamas(g,W,hz*1.1,hz*.25,11,"#ffd23d",rnd);
      for(let i=0;i<70;i++){g.globalAlpha=.4+rnd()*.6;circ(g,rnd()*W,rnd()*hz*.9,(2+rnd()*6)*u,rnd()<.5?"#ffd23d":"#ff8c1a")}g.globalAlpha=1;balon(g,W*.13,hz*.34,66*u);balon(g,W*.89,hz*.55,48*u)},
    tormenta(){halo(g,cx,cy,720*u,L,.7);poli(g,[[0,0],[W*.56,0],[W*.38,H],[0,H]],"rgba(4,10,30,.42)");
      focos(g,W*.12,hz*.36,56*u,L);focos(g,W*.88,hz*.36,56*u,L);grada(g,W,hz*.86,130*u,rnd,"#071026","#3c5da8");
      rayo(g,W*.5,hz*.44,330*u,"rgba(255,255,255,.95)",.1);rayo(g,W*.5+12*u,hz*.44+8*u,290*u,"#86b3ff",.1);rayo(g,W*.17,hz*.66,110*u,"#fff",-.2);rayo(g,W*.85,hz*.7,120*u,"#fff",.25);
      g.strokeStyle="rgba(220,232,255,.35)";g.lineWidth=2.5*u;for(let i=0;i<90;i++){const x=rnd()*W*1.2,y=rnd()*hz;g.beginPath();g.moveTo(x,y);g.lineTo(x-16*u,y+62*u);g.stroke()}},
    zarpazo(){halo(g,cx,cy,720*u,L,.65);const ln=(o,w,c)=>poli(g,[[W*(.78+o),-20],[W*(.78+o)+w*u,-20],[W*(.22+o)+w*.35*u,H],[W*(.22+o)-10*u,H]],c);
      g.globalAlpha=.9;[-.44,-.2,.04,.28].forEach((o,i)=>{ln(o,120,"#1d0029");ln(o+.018,56,i%2?"#d8ff2e":"#ff5c9a")});g.globalAlpha=1;
      for(let i=0;i<46;i++){const x=rnd()*W,y=rnd()*hz,s=(6+rnd()*24)*u;en(g,x,y,rnd()*6,s,()=>poli(g,[[0,-1],[.8,.6],[-.5,.8]],["#d8ff2e","#ff5c9a","#fff"][i%3]))}},
    fiesta(){halo(g,cx,cy,700*u,L,.7);const fu=(x,y,R,c)=>{g.strokeStyle=c;g.lineWidth=5*u;g.lineCap="round";for(let i=0;i<22;i++){const a=i*TAU/22,r=R*(.8+rnd()*.3);g.globalAlpha=.95;g.beginPath();g.moveTo(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.3);g.lineTo(x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86);g.stroke();circ(g,x+Math.cos(a)*r,y+Math.sin(a)*r,5.5*u,c)}g.globalAlpha=1};
      fu(W*.17,hz*.3,190*u,"#ffe28a");fu(W*.85,hz*.25,210*u,"#fff");fu(W*.1,hz*.66,120*u,ed.cielo[2]);fu(W*.92,hz*.63,130*u,"#ffe28a");
      focos(g,W*.05,hz*.5,40*u,L);focos(g,W*.95,hz*.5,40*u,L);grada(g,W,hz*.87,130*u,rnd,ed.cielo[0],ed.cielo[1]);
      const cs=["#ffe28a","#fff",ed.cielo[2],"#ff5c7a"];for(let i=0;i<120;i++)en(g,rnd()*W,rnd()*H,rnd()*6,u,()=>{g.fillStyle=cs[i%4];g.fillRect(-11,-5,22,10)})},
   // corona de laurel
  };
  S[ed.escena]();
}
function textura(g,W,H,seed){                      // grano fino de impresión
  const rnd=azar(seed);for(let i=0;i<4200;i++){g.fillStyle=rnd()>.5?"rgba(255,255,255,.04)":"rgba(0,0,0,.05)";g.fillRect(rnd()*W,rnd()*H,2,2)}
}
function destello(g,W,H,f){g.save();g.globalCompositeOperation="soft-light";const q=g.createLinearGradient(0,0,W,H*.8);[[0,0],[.3,0],[.4,1],[.46,.15],[.53,.7],[.62,0],[1,0]].forEach(([o,a])=>q.addColorStop(o,`rgba(255,255,255,${a*f})`));g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}
// ajusta un texto a un ancho y alto máximos y devuelve el tamaño de letra
function ajusta(g,t,w,max,peso=900,min=20){let s=max;g.font=`${peso} ${s}px ${FT}`;const m=g.measureText(t).width;if(m>w)s=Math.max(min,Math.floor(s*w/m));g.font=`${peso} ${s}px ${FT}`;return s}
function rotulo(g,t,cx,top,w,maxH,color,sombra){    // rótulo gigante de la edición
  g.textAlign="center";g.textBaseline="alphabetic";const s=ajusta(g,t,w,maxH/.72),y=top+s*.72;
  g.fillStyle=sombra;g.fillText(t,cx+s*.022,y+s*.028);g.fillStyle=color;g.fillText(t,cx,y);
}
const recorteDe=p=>!S.photos[p.id]&&typeof RECORTES!=="undefined"&&RECORTES[p.id]||null;
async function retrato(p){const r=recorteDe(p);if(r)return{im:await loadImg(r.u),rec:r};return{im:await loadImg(S.photos[p.id]||(DATA.fotos&&DATA.fotos[p.id])),rec:null}}
/* Jugador en grande: recorte si lo hay; si subió su foto, medallón; si no hay foto, su dorsal */
function jugador(g,p,ft,cx,base,s,ed){
  if(ft.im&&ft.rec){g.save();g.shadowColor="rgba(0,0,0,.45)";g.shadowBlur=s*.05;g.shadowOffsetX=s*.018;g.shadowOffsetY=s*.012;g.drawImage(ft.im,cx-s/2,base-s,s,s);g.restore();gorro(g,ft.rec,cx-s/2,base-s,s/560,ed);return}
  const r=s*.36,cy=base-s*.47;
  g.save();g.shadowColor="rgba(0,0,0,.4)";g.shadowBlur=s*.05;g.shadowOffsetY=s*.02;circ(g,cx,cy,r*1.07,grad(g,cx-r,cy-r,cx+r,cy+r,ed.foil));g.restore();
  g.save();g.beginPath();g.arc(cx,cy,r,0,TAU);g.clip();g.fillStyle=ed.franja;g.fillRect(cx-r,cy-r,2*r,2*r);
  if(ft.im){const k=Math.max(2*r/ft.im.width,2*r/ft.im.height);g.drawImage(ft.im,cx-ft.im.width*k/2,cy-ft.im.height*k/2,ft.im.width*k,ft.im.height*k)}
  else{g.fillStyle=ed.tinta;g.textAlign="center";g.textBaseline="middle";ajusta(g,String(p.num),r*1.5,r*1.7);g.fillText(String(p.num),cx,cy+r*.06);g.textBaseline="alphabetic"}
  g.restore();
}
function silueta(g,W,H,k){                         // esquinas opuestas cortadas: la forma propia de los cromos del Truskulus
  const c=118-k*.6,r=Math.max(8,46-k);g.beginPath();g.moveTo(k+r,k);g.lineTo(W-k-c,k);g.lineTo(W-k,k+c);g.lineTo(W-k,H-k-r);g.quadraticCurveTo(W-k,H-k,W-k-r,H-k);g.lineTo(k+c,H-k);g.lineTo(k,H-k-c);g.lineTo(k,k+r);g.quadraticCurveTo(k,k,k+r,k);g.closePath();
}
const CW=1000,CH=1400,R4K=2.16;      // R4K: carta de 2160×3024 y carrusel de 2160×2700
const claveCarta=(r,j,escala)=>{const p=r.p,f=S.photos[p.id]||(recorteDe(p)||{u:""}).u,h=hitoDe(p,j);return ["c9",escala,j,p.id,r.x.pts,r.x.goles,r.x.asist,f.length+f.slice(-24),p.value,p.pj,editionFor(j).label,ovrAt(p,j),h?h.n:0,p.cards.length].join("|")};
async function cardImage(r,j,escala=1){
  const {p,x}=r, ed=editionFor(j), ovr=ovrAt(p,j);
  const key=claveCarta(r,j,escala), hito=hitoDe(p,j);
  if(CARDS.has(key)) return CARDS.get(key);
  const tarea=(async()=>{
    const [ft,cr]=await Promise.all([retrato(p),loadImg(DATA.escudos&&DATA.escudos[TEAM_ID]),fuentes()]);
    const W=CW,H=CH,c=document.createElement("canvas");c.width=Math.round(W*escala);c.height=Math.round(H*escala);const g=c.getContext("2d");g.scale(escala,escala);g.imageSmoothingQuality="high";
    const base=930, fo=(hito||ed).foil, metal=grad(g,0,0,W,H,[fo[0],fo[1],fo[3],fo[2],fo[1],fo[0],fo[2]]), borde=hito?38:24;
    silueta(g,W,H,0);g.fillStyle=metal;g.fill();
    g.save();silueta(g,W,H,borde);g.clip();
    escena(g,W,H,ed,p.id%997+(+j||5)*31,base);
    rotulo(g,ed.palabra,W/2,140,W-110,205,ed.rotulo,ed.escena==="rayos"?"rgba(255,255,255,.5)":"rgba(0,0,0,.45)");
    // cabecera: escudo y jornada
    if(cr){g.save();g.beginPath();g.arc(96,96,44,0,TAU);g.clip();g.drawImage(cr,50,50,92,92);g.restore();g.strokeStyle=metal;g.lineWidth=5;g.beginPath();g.arc(96,96,45,0,TAU);g.stroke()}
    g.textBaseline="alphabetic";g.textAlign="right";g.font=`800 54px ${FT}`;const cab=j==="T"?"TEMPORADA 26/27":"JORNADA "+j;
    const cw=g.measureText(cab).width;g.fillStyle=ed.franja;g.beginPath();g.roundRect(W-160-cw-44,52,cw+44,70,35);g.fill();g.fillStyle=ed.tinta;g.fillText(cab,W-160-22,105);
    destello(g,W,H,.5);
    jugador(g,p,ft,W/2+30,base+42,ft.rec&&GORROS[ed.escena]?690:770,ed);
    // franja inferior en diagonal
    g.save();g.shadowColor="rgba(0,0,0,.4)";g.shadowBlur=30;g.shadowOffsetY=-8;poli(g,[[0,base+44],[W,base-64],[W,H],[0,H]],ed.franja);g.restore();
    poli(g,[[0,base+44],[W,base-64],[W,base-46],[0,base+62]],metal);
    // media y posición
    g.save();g.shadowColor="rgba(0,0,0,.35)";g.shadowBlur=18;g.fillStyle=grad(g,58,base-80,290,base+226,[ed.foil[0],ed.foil[3],ed.foil[1]]);g.beginPath();g.moveTo(58,base-60);g.lineTo(290,base-85);g.lineTo(290,base+226);g.lineTo(58,base+226);g.closePath();g.fill();g.restore();
    g.fillStyle="#120d05";g.textAlign="center";g.font=`900 226px ${FT}`;g.fillText(String(ovr),174,base+118);g.font=`800 74px ${FT}`;g.fillText(POS_CORTO[p.pos[0]],174,base+194);
    if(hito){                                        // distintivo de Doble IF, Triple IF o Leyenda
      g.font=`900 82px ${FT}`;const hw=g.measureText(hito.label).width+64;
      en(g,58,base-92,-.107,1,()=>{g.save();g.shadowColor="rgba(0,0,0,.45)";g.shadowBlur=22;g.shadowOffsetY=6;poli(g,[[0,-104],[hw,-104],[hw+30,-74],[hw+30,0],[0,0]],metal);g.restore();
        poli(g,[[6,-98],[hw-3,-98],[hw+24,-71],[hw+24,-6],[6,-6]],hito.franja);g.textAlign="left";g.fillStyle=hito.tinta;g.fillText(hito.label,34,-23)});
    }
    // nombre y motivo
    const nx=326,nw=W-nx-64,nm=p.n.toUpperCase();g.textAlign="left";g.fillStyle=ed.tinta;const s=ajusta(g,nm,nw,196);g.fillText(nm,nx,base+44+s*.36+38);
    const mot=j==="T"?"Equipo de la temporada":motivo(r,entriesFor(j).findIndex(e=>e.p.id===p.id),j);
    g.font=`700 38px ${FB}`;g.globalAlpha=.92;g.fillText(mot,nx,base+206);g.globalAlpha=1;
    // estadísticas
    const st=[[x.pts,"PTS"],[x.goles,"GOL"],[x.asist,"ASIST"],[p.pj,"PJ"],[cuantas(p,j),"CARTAS"],[p.value.toFixed(1).replace(".",","),"VALOR"]], x0=58,sw=(W-x0*2)/6;
    g.fillStyle=ed.tinta;g.globalAlpha=.3;g.fillRect(x0,base+252,W-2*x0,3);for(let k=1;k<6;k++)g.fillRect(x0+sw*k-1,base+276,2,120);g.globalAlpha=1;
    g.textAlign="center";st.forEach(([v,l],k)=>{const X=x0+sw*(k+.5);g.fillStyle=ed.tinta;g.font=`900 96px ${FT}`;g.fillText(String(v),X,base+345);g.font=`700 27px ${FB}`;g.globalAlpha=.85;g.fillText(l,X,base+388);g.globalAlpha=1});
    textura(g,W,H,p.id);g.restore();
    silueta(g,W,H,borde);g.lineWidth=3;g.strokeStyle="rgba(0,0,0,.35)";g.stroke();silueta(g,W,H,3);g.strokeStyle="rgba(255,255,255,.55)";g.stroke();
    return {get url(){return this._u||(this._u=c.toDataURL("image/png"))},canvas:c};
  })();
  CARDS.set(key,tarea); return tarea;
}

/* Reverso: la misma forma y los mismos colores que la carta, sin ninguna pista de a quién le ha tocado */
async function reversoCarta(j){
  const ed=editionFor(j), key="reverso|"+j+"|"+ed.label; if(CARDS.has(key)) return CARDS.get(key);
  const [cr]=await Promise.all([loadImg(DATA.escudos&&DATA.escudos[TEAM_ID]),fuentes()]);
  const W=CW,H=CH,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingQuality="high";
  const metal=grad(g,0,0,W,H,[ed.foil[0],ed.foil[1],ed.foil[3],ed.foil[2],ed.foil[1],ed.foil[0],ed.foil[2]]), cx=W/2, cy=690;
  silueta(g,W,H,0);g.fillStyle=metal;g.fill();g.save();silueta(g,W,H,24);g.clip();
  escena(g,W,H,ed,j*53+11,1130);
  g.fillStyle=ed.franja;g.globalAlpha=.45;g.fillRect(0,0,W,H);g.globalAlpha=1;
  g.save();g.translate(cx,cy);g.rotate(-.107);g.textAlign="center";g.textBaseline="middle";g.font=`900 118px ${FT}`;g.lineWidth=3;g.strokeStyle=ed.foil[1];g.globalAlpha=.24;      // el nombre del equipo, repetido de fondo
  for(let i=-8;i<=8;i++) for(let k=-1;k<=1;k++) g.strokeText("TRUSKULUS",k*560+(i%2?280:0),i*124);
  g.restore();g.textBaseline="alphabetic";
  silueta(g,W,H,58);g.lineWidth=5;g.strokeStyle=metal;g.stroke();
  rotulo(g,ed.palabra,cx,118,W-200,190,ed.rotulo,"rgba(0,0,0,.45)");
  g.save();g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=50;g.shadowOffsetY=16;circ(g,cx,cy,308,metal);g.restore();circ(g,cx,cy,286,ed.franja);circ(g,cx,cy,266,metal);
  if(cr){g.save();g.beginPath();g.arc(cx,cy,256,0,TAU);g.clip();g.drawImage(cr,cx-256,cy-256,512,512);g.restore()}
  poli(g,[[0,1158],[W,1050],[W,H],[0,H]],ed.franja);poli(g,[[0,1158],[W,1050],[W,1068],[0,1176]],metal);
  g.textAlign="center";g.fillStyle=ed.tinta;g.font=`900 132px ${FT}`;g.fillText("JORNADA "+j,cx,1262);g.font=`700 40px ${FB}`;g.globalAlpha=.92;g.fillText("Temporada 2026/27",cx,1326);g.globalAlpha=1;
  destello(g,W,H,.6);textura(g,W,H,j);g.restore();
  silueta(g,W,H,24);g.lineWidth=3;g.strokeStyle="rgba(0,0,0,.35)";g.stroke();silueta(g,W,H,3);g.strokeStyle="rgba(255,255,255,.55)";g.stroke();
  const o={url:c.toDataURL("image/webp",.92),canvas:c};CARDS.set(key,o);return o;
}

/* ── Publicación de Instagram: carrusel 4:5 ── */
const PW=1080,PH=1350;
function lienzo(){const c=document.createElement("canvas");c.width=PW*2;c.height=PH*2;const g=c.getContext("2d");g.scale(2,2);g.imageSmoothingQuality="high";return[c,g]}
const cerrar=(c,key)=>{const o={url:c.toDataURL("image/jpeg",.95),canvas:c};CARDS.set(key,o);return o};
async function escudoEn(g,id,nombre,cx,cy,r){
  const im=await loadImg(DATA.escudos&&DATA.escudos[id]);g.save();g.shadowColor="rgba(0,0,0,.35)";g.shadowBlur=18;circ(g,cx,cy,r,"#fff");g.restore();
  if(im){g.save();g.beginPath();g.arc(cx,cy,r*.93,0,TAU);g.clip();g.drawImage(im,cx-r*.93,cy-r*.93,r*1.86,r*1.86);g.restore()}
  else{g.fillStyle="#111";g.textAlign="center";g.textBaseline="middle";g.font=`900 ${r}px ${FT}`;g.fillText(initials(nombre),cx,cy+r*.05);g.textBaseline="alphabetic"}
}
function pie(g,ed,c){g.fillStyle=c;g.font=`700 30px ${FB}`;g.textBaseline="alphabetic";g.textAlign="left";g.fillText(TEAM+" Fantasy",64,PH-44);g.textAlign="right";g.fillText("Temporada 2026/27",PW-64,PH-44)}
async function instaImage(j){                       // portada: los protagonistas y el marcador
  const best=entriesFor(j), ed=editionFor(j), m=matchOf(j), key="portada2|"+j+"|"+best.map(r=>r.p.id+":"+r.x.pts).join(",")+"|"+ed.label;
  if(CARDS.has(key)) return CARDS.get(key);
  const fts=await Promise.all(best.map(r=>retrato(r.p)));await fuentes();
  const [c,g]=lienzo(), hz=915;
  escena(g,PW,PH,ed,j*131+5,hz);
  rotulo(g,ed.palabra,PW/2,90,PW-100,270,ed.rotulo,ed.escena==="rayos"?"rgba(255,255,255,.5)":"rgba(0,0,0,.42)");
  if(best.length>1){jugador(g,best[1].p,fts[1],PW*.73,hz+20,620,ed);jugador(g,best[0].p,fts[0],PW*.32,hz+44,700,ed)}
  else if(best.length) jugador(g,best[0].p,fts[0],PW/2,hz+44,760,ed);
  g.save();g.shadowColor="rgba(0,0,0,.4)";g.shadowBlur=30;poli(g,[[0,hz+50],[PW,hz-40],[PW,PH],[0,PH]],ed.franja);g.restore();
  poli(g,[[0,hz+50],[PW,hz-40],[PW,hz-20],[0,hz+70]],grad(g,0,0,PW,0,ed.foil));
  g.fillStyle=ed.tinta;g.textAlign="left";
  best.forEach((r,i)=>{const w=PW/2-90,X=i?PW/2+26:64,Y=hz+150-(i?40:0);const s=ajusta(g,r.p.n.toUpperCase(),w,112);g.fillText(r.p.n.toUpperCase(),X,Y);g.font=`700 30px ${FB}`;g.globalAlpha=.85;g.fillText(motivo(r,i,j),X+2,Y+42);g.globalAlpha=1});
  const y=hz+292;await escudoEn(g,m.localId,m.local,120,y,56);await escudoEn(g,m.visitanteId,m.visitante,PW-120,y,56);
  g.fillStyle=ed.tinta;g.textAlign="center";g.font=`900 150px ${FT}`;g.fillText(m.golesLocal+" - "+m.golesVisitante,PW/2,y+50);
  g.textAlign="left";ajusta(g,m.local.toUpperCase(),210,46,800);g.fillText(m.local.toUpperCase(),192,y+15);
  g.textAlign="right";ajusta(g,m.visitante.toUpperCase(),210,46,800);g.fillText(m.visitante.toUpperCase(),PW-192,y+15);
  textura(g,PW,PH,j);pie(g,ed,ed.tinta);return cerrar(c,key);
}
async function cardPost(r,j){                      // una carta: el nombre en grande repetido y la carta inclinada encima
  const ed=editionFor(j), key="post5|"+j+"|"+r.p.id+"|"+ovrAt(r.p,j)+"|"+ed.label+"|"+r.x.pts+"|"+r.p.value;
  if(CARDS.has(key)) return CARDS.get(key);
  const cd=await cardImage(r,j,R4K), [c,g]=lienzo(), nm=r.p.n.toUpperCase();
  g.fillStyle=grad(g,0,0,PW,PH,[ed.cielo[1],ed.cielo[1],ed.cielo[0]]);g.fillRect(0,0,PW,PH);rayos(g,PW/2,PH*.48,1300,20,`rgba(${ed.luz},.12)`,.1);
  g.textAlign="center";g.textBaseline="alphabetic";const s=ajusta(g,nm,PW-70,460),n=Math.ceil(PH/(s*.8))+1;
  g.lineWidth=3;for(let k=0;k<n;k++){g.globalAlpha=.55;g.strokeStyle=ed.rotulo;g.strokeText(nm,PW/2,s*.74+36+k*s*.8)}g.globalAlpha=1;g.fillStyle=ed.rotulo;g.fillText(nm,PW/2,s*.74+36);
  poli(g,[[0,PH-190],[PW,PH-270],[PW,PH],[0,PH]],ed.franja);poli(g,[[0,PH-190],[PW,PH-270],[PW,PH-252],[0,PH-172]],grad(g,0,0,PW,0,ed.foil));
  g.save();g.translate(PW/2,PH*.53);g.rotate(-.045);g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=60;g.shadowOffsetY=30;const h=1010,w=h*CW/CH;g.drawImage(cd.canvas,-w/2,-h/2,w,h);g.restore();
  textura(g,PW,PH,r.p.id+3);pie(g,ed,ed.tinta);return cerrar(c,key);
}
async function resumenPost(j){                     // cierre del carrusel: el partido en datos del acta
  const ed=editionFor(j), m=matchOf(j), key="res|"+j+"|"+ed.label+"|"+P.map(p=>p.fant).join();
  if(CARDS.has(key)) return CARDS.get(key);
  await fuentes();const [c,g]=lienzo();
  g.fillStyle=ed.franja;g.fillRect(0,0,PW,PH);g.save();poli(g,[[0,0],[PW,0],[PW,470],[0,560]]);g.clip();escena(g,PW,PH,ed,j*77,520);g.fillStyle="rgba(0,0,0,.45)";g.fillRect(0,0,PW,PH);g.restore();
  poli(g,[[0,560],[PW,470],[PW,490],[0,580]],grad(g,0,0,PW,0,ed.foil));
  await escudoEn(g,m.localId,m.local,180,240,104);await escudoEn(g,m.visitanteId,m.visitante,PW-180,240,104);
  g.fillStyle="#fff";g.textAlign="center";g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=20;g.font=`900 290px ${FT}`;g.fillText(m.golesLocal+" - "+m.golesVisitante,PW/2,335);
  for(const[t,x]of[[m.local,180],[m.visitante,PW-180]]){ajusta(g,t.toUpperCase(),310,60,800);g.fillText(t.toUpperCase(),x,410)}
  g.font=`700 34px ${FB}`;g.fillText("Jornada "+j,PW/2,90);g.shadowBlur=0;g.shadowColor="transparent";
  const rows=P.map(p=>({p,x:p.log.find(l=>l.m.jornada===j)})).filter(r=>r.x&&!r.x.ausente&&!r.x.lesion).sort((a,b)=>b.x.pts-a.x.pts||b.x.goles-a.x.goles).slice(0,6);
  g.fillStyle=ed.tinta;g.textAlign="left";g.font=`900 84px ${FT}`;g.fillText("LOS QUE MÁS SUMARON",64,690);
  const fts=await Promise.all(rows.map(r=>retrato(r.p)));
  rows.forEach((r,i)=>{const X=i%2?PW/2+16:64,Y=740+Math.floor(i/2)*166,w=PW/2-80;g.fillStyle=ed.tinta;g.globalAlpha=.12;g.beginPath();g.roundRect(X,Y,w,146,22);g.fill();g.globalAlpha=1;
    avatarEn(g,r.p,fts[i],X+78,Y+73,56,ed);
    g.fillStyle=ed.tinta;g.textAlign="left";ajusta(g,r.p.n.toUpperCase(),w-255,58);g.fillText(r.p.n.toUpperCase(),X+150,Y+74);g.font=`600 27px ${FB}`;g.globalAlpha=.85;const d=[r.x.goles?r.x.goles+(r.x.goles>1?" goles":" gol"):"",r.x.asist?r.x.asist+" asist.":""].filter(Boolean).join(" · ")||"Jugó el partido";g.fillText(d,X+150,Y+110);g.globalAlpha=1;
    g.textAlign="right";g.font=`900 92px ${FT}`;g.fillText(String(r.x.pts),X+w-24,Y+104)});
  const sig=UPCOMING.find(x=>x.jornada>j);
  if(sig&&PH){g.textAlign="left";g.fillStyle=ed.tinta;g.font=`700 30px ${FB}`;g.fillText("Siguiente: J"+sig.jornada+" contra "+rivalDe(sig)[1]+", "+dfmt(sig.fecha,{day:"numeric",month:"long"}),64,PH-88)}
  textura(g,PW,PH,j+9);pie(g,ed,ed.tinta);return cerrar(c,key);
}
function avatarEn(g,p,ft,cx,cy,r,ed){
  g.save();g.beginPath();g.arc(cx,cy,r,0,TAU);g.clip();g.fillStyle=grad(g,cx,cy-r,cx,cy+r,[ed.cielo[2],ed.cielo[1]]);g.fillRect(cx-r,cy-r,2*r,2*r);
  if(ft.im&&ft.rec){const k=2*r*.84/ft.rec.h,s=560*k;g.drawImage(ft.im,cx-s/2,cy-r+2*r*.1-ft.rec.t*k,s,s)}
  else if(ft.im){const k=Math.max(2*r/ft.im.width,2*r/ft.im.height);g.drawImage(ft.im,cx-ft.im.width*k/2,cy-ft.im.height*k/2,ft.im.width*k,ft.im.height*k)}
  else{g.fillStyle=ed.franja;g.textAlign="center";g.textBaseline="middle";g.font=`900 ${r*1.05}px ${FT}`;g.fillText(String(p.num),cx,cy+r*.06);g.textBaseline="alphabetic"}
  g.restore();
}
/* Carrusel completo: portada, una imagen por carta y resumen del partido */
function carrusel(j){
  const s=t=>norm(t).replace(/\W+/g,"-"), out=[["portada",()=>instaImage(j)]];
  entriesFor(j).forEach(r=>out.push(["carta-"+s(r.p.n),()=>cardPost(r,j)]));
  out.push(["resumen",()=>resumenPost(j)]);
  return out.map(([n,f],i)=>({nombre:`instagram-J${j}-${i+1}-${n}.jpg`,f}));
}
