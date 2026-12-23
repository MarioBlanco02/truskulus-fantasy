/* ── Complementos de temporada: se dibujan sobre el pelo, sin tocar la cara. Unidad = ancho de la cabeza; origen = centro del borde del gorro ── */
const volumen=(g,x0,x1,cs)=>{const f=g.createLinearGradient(x0,0,x1,0);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f};
const bola=(g,x,y,r,cs)=>{const f=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
function peluche(g,x0,x1,y,r,comba){                // banda de pelo blanco: muchos mechones suaves
  const z=azar(77), n=30; for(const [d,c] of [[.03,"#c3ccd9"],[0,"#e8edf4"],[-.025,"#ffffff"]]) for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,b=comba*(1-Math.pow(2*t-1,2));g.fillStyle=c;g.beginPath();g.arc(x+(z()-.5)*.03,y+b+d+(z()-.5)*.045,r*(.78+z()*.3),0,TAU);g.fill()}
}
const corazonito=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y+s*.55);g.bezierCurveTo(x-s*1.1,y-s*.15,x-s*.55,y-s*.85,x,y-s*.3);g.bezierCurveTo(x+s*.55,y-s*.85,x+s*1.1,y-s*.15,x,y+s*.55);g.closePath()};
const GORROS={
  navidad(g){g.scale(1,.9);                         // gorro de Papá Noel con la punta caída
    g.beginPath();g.moveTo(-.56,.03);g.bezierCurveTo(-.6,-.42,-.3,-.82,.1,-.8);g.bezierCurveTo(.5,-.78,.78,-.42,.8,.02);g.bezierCurveTo(.74,.06,.68,.05,.64,.0);g.bezierCurveTo(.6,-.2,.52,-.32,.44,-.36);g.bezierCurveTo(.54,-.2,.56,-.1,.56,.03);g.closePath();
    g.fillStyle=volumen(g,-.6,.8,["#8f0a16","#d81a2a","#f0384a","#c81324","#8a0914"]);g.fill();
    g.lineWidth=.022;g.strokeStyle="rgba(90,0,10,.45)";g.lineCap="round";for(const a of [[-.3,-.12,-.26,-.46,-.02,-.62],[.44,-.36,.36,-.5,.22,-.58],[.05,-.14,.12,-.36,.3,-.46]]){g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5]);g.stroke()}
    g.lineWidth=.03;g.strokeStyle="rgba(255,190,190,.35)";g.beginPath();g.moveTo(-.4,-.3);g.quadraticCurveTo(-.28,-.62,.02,-.71);g.stroke();
    bola(g,.74,.1,.135,["#fff","#f4f7fb","#bcc6d4"]); const z=azar(5);for(let i=0;i<26;i++){const a=z()*TAU;g.fillStyle=i%3?"#fff":"#dfe5ee";g.beginPath();g.arc(.74+Math.cos(a)*.11,.1+Math.sin(a)*.11,.035,0,TAU);g.fill()}
    peluche(g,-.56,.56,-.04,.1,.05);
  },
  noche(g){g.scale(.94,.84);                                     // sombrero de bruja con la punta doblada
    g.fillStyle="#120a1f";g.beginPath();g.ellipse(0,.0,1.0,.2,0,0,TAU);g.fill();g.fillStyle=volumen(g,-1,1,["#1b1030","#4a2c78","#2c1a4c","#160c28"]);g.beginPath();g.ellipse(0,-.035,.99,.185,0,0,TAU);g.fill();
    g.beginPath();g.moveTo(-.56,-.05);g.bezierCurveTo(-.42,-.4,-.28,-.72,-.1,-.95);g.bezierCurveTo(.02,-1.08,.24,-1.1,.44,-.94);g.bezierCurveTo(.3,-.96,.22,-.9,.22,-.82);g.bezierCurveTo(.34,-.55,.46,-.3,.56,-.05);g.quadraticCurveTo(0,.12,-.56,-.05);g.closePath();
    g.fillStyle=volumen(g,-.55,.55,["#160c28","#3d2465","#573690","#2a1849","#120a1f"]);g.fill();
    g.lineWidth=.022;g.strokeStyle="rgba(10,4,20,.55)";g.lineCap="round";g.beginPath();g.moveTo(-.2,-.76);g.quadraticCurveTo(.04,-.68,.22,-.82);g.moveTo(-.28,-.62);g.quadraticCurveTo(-.06,-.52,.1,-.6);g.stroke();
    g.beginPath();g.moveTo(-.57,-.05);g.quadraticCurveTo(0,.12,.57,-.05);g.lineTo(.49,-.23);g.quadraticCurveTo(0,-.07,-.49,-.23);g.closePath();g.fillStyle=volumen(g,-.57,.57,["#b84300","#ff8a1c","#ffa53d","#d85a00"]);g.fill();
    g.lineWidth=.045;g.strokeStyle="#ffe08a";g.strokeRect(-.115,-.155,.23,.18);g.lineWidth=.02;g.strokeStyle="rgba(120,60,0,.6)";g.strokeRect(-.14,-.18,.28,.23);
  },
  invierno(g){                                      // gorro de lana
    bola(g,0,-.72,.19,["#fff","#e6f2ff","#9fc4e8"]);const z=azar(9);for(let i=0;i<34;i++){const a=z()*TAU,r=.17+z()*.04;g.strokeStyle=i%2?"#fff":"#c4dcf3";g.lineWidth=.022;g.beginPath();g.moveTo(Math.cos(a)*.09,-.72+Math.sin(a)*.09);g.lineTo(Math.cos(a)*r,-.72+Math.sin(a)*r);g.stroke()}
    const casco=()=>{g.beginPath();g.moveTo(-.57,.0);g.bezierCurveTo(-.6,-.42,-.32,-.64,0,-.64);g.bezierCurveTo(.32,-.64,.6,-.42,.57,0);g.closePath()};
    casco();g.fillStyle=volumen(g,-.58,.58,["#0c3b78","#1f6fc4","#4b9bea","#1c64b4","#0b3468"]);g.fill();g.save();casco();g.clip();g.lineWidth=.05;g.strokeStyle="#fff";g.beginPath();for(let i=0;i<=12;i++)g[i?"lineTo":"moveTo"](-.6+i*.1,i%2?-.38:-.26);g.stroke();
    g.lineWidth=.012;g.strokeStyle="rgba(0,20,60,.28)";for(let i=-6;i<7;i++){g.beginPath();g.moveTo(i*.09,.02);g.quadraticCurveTo(i*.085,-.4,i*.03,-.64);g.stroke()}g.restore();
    g.fillStyle=volumen(g,-.6,.6,["#b9d3ee","#fff","#f4faff","#a9c6e6"]);g.beginPath();g.roundRect(-.61,-.13,1.22,.23,.09);g.fill();g.lineWidth=.014;g.strokeStyle="rgba(40,90,150,.35)";for(let i=-9;i<10;i++){g.beginPath();g.moveTo(i*.062,-.12);g.lineTo(i*.062,.09);g.stroke()}
  },
  corazones(g){                                   // diadema con dos corazones
    g.lineCap="round";g.lineWidth=.06;g.strokeStyle="#8f0f3c";g.beginPath();g.moveTo(-.53,-.08);g.bezierCurveTo(-.5,-.56,.5,-.56,.53,-.08);g.stroke();g.lineWidth=.028;g.strokeStyle="#ff7fa8";g.stroke();
    for(const s of [-1,1]){g.lineWidth=.026;g.strokeStyle="#d9dde6";g.beginPath();for(let i=0;i<=24;i++){const t=i/24;g[i?"lineTo":"moveTo"](s*(.24+t*.13)+Math.sin(t*22)*.03,-.42-t*.28)}g.stroke();
      corazonito(g,s*.39,-.84,.21);const f=g.createRadialGradient(s*.39-.07,-.92,.02,s*.39,-.84,.25);f.addColorStop(0,"#ff9fbe");f.addColorStop(.45,"#f0245f");f.addColorStop(1,"#a80a3a");g.fillStyle=f;g.fill();g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.ellipse(s*.39-.08,-.93,.035,.02,-.6,0,TAU);g.fill()}
  },
  prado(g){                                     // corona de flores
    const z=azar(21), en2=t=>[(-.55+1.1*t),-.06-.2*(1-Math.pow(2*t-1,2))];
    for(let i=0;i<=26;i++){const[x,y]=en2(i/26);g.fillStyle=i%2?"#2f8f3c":"#57b84a";g.beginPath();g.ellipse(x,y+(z()-.5)*.13,.075,.032,z()*TAU,0,TAU);g.fill()}
    const cs=[["#fff","#ffcf3a"],["#ff8fb8","#ffe48a"],["#ffd23f","#c9721a"],["#c79bff","#fff0a8"]];
    for(let i=0;i<9;i++){const[x,y]=en2((i+.5)/9),r=.105+(i%2)*.028,[p,c]=cs[i%4];for(let a=0;a<6;a++){g.save();g.translate(x,y);g.rotate(a*TAU/6+i);g.fillStyle=p;g.beginPath();g.ellipse(0,-r*.62,r*.36,r*.52,0,0,TAU);g.fill();g.lineWidth=.008;g.strokeStyle="rgba(60,30,60,.22)";g.stroke();g.restore()}bola(g,x,y,r*.34,["#fff6c8",c,"#9a5a10"])}
  },
  fiesta(g,ed){
    if(ed===EDITIONS.tots){                          // corona
      const f=volumen(g,-.56,.56,["#a86c0c","#ffd95a","#fff3b8","#f2b423","#9a600a"]);g.beginPath();g.moveTo(-.55,.02);g.lineTo(-.62,-.5);g.lineTo(-.33,-.26);g.lineTo(-.2,-.62);g.lineTo(0,-.3);g.lineTo(.2,-.62);g.lineTo(.33,-.26);g.lineTo(.62,-.5);g.lineTo(.55,.02);g.quadraticCurveTo(0,.14,-.55,.02);g.closePath();g.fillStyle=f;g.fill();g.lineWidth=.018;g.strokeStyle="rgba(110,65,0,.7)";g.stroke();
      [[-.62,-.52],[-.2,-.65],[.2,-.65],[.62,-.52]].forEach(([x,y])=>bola(g,x,y,.055,["#fff","#ffe27a","#b87a10"]));[[-.36,-.04,"#e0213b"],[-.12,.01,"#1f7ae0"],[.12,.01,"#1fa35a"],[.36,-.04,"#e0213b"]].forEach(([x,y,c])=>bola(g,x,y,.055,["#fff",c,c]));return;
    }
    const cono=()=>{g.beginPath();g.moveTo(-.34,-.1);g.lineTo(.02,-.98);g.lineTo(.36,-.1);g.quadraticCurveTo(0,.02,-.34,-.1);g.closePath()};      // gorro de fiesta
    cono();g.fillStyle=volumen(g,-.34,.36,["#0a6b4a","#1fbf86","#3fe0a4","#0c7a55"]);g.fill();g.save();cono();g.clip();g.lineWidth=.09;g.strokeStyle="#ffe27a";for(let i=0;i<4;i++){g.beginPath();g.moveTo(-.5,-.02-i*.27);g.lineTo(.5,-.24-i*.27);g.stroke()}g.restore();
    const z=azar(4);for(let i=0;i<22;i++){const a=z()*TAU;g.strokeStyle=["#ffe27a","#fff","#ff8fa8"][i%3];g.lineWidth=.03;g.lineCap="round";g.beginPath();g.moveTo(.02,-.99);g.lineTo(.02+Math.cos(a)*.14,-.99+Math.sin(a)*.14);g.stroke()}
  }
};
function gorro(g,rec,x,y,k,ed){                      // x,y = esquina del retrato; k = píxeles por unidad del retrato
  const f=GORROS[ed.escena]; if(!f||!rec||!rec.g) return; const [gx,gy,w,a]=rec.g, c=document.createElement("canvas"), u=w*k*.95, esc=Math.abs(g.getTransform().a)||1, L=u*3*esc;
  c.width=c.height=Math.ceil(L); const h=c.getContext("2d"); h.scale(L/3,L/3); h.translate(1.5,1.9); f(h,ed);
  g.save(); g.translate(x+gx*k,y+gy*k); g.rotate(a); g.translate(0,w*k*.055); g.shadowColor="rgba(20,5,10,.5)"; g.shadowBlur=u*.07*esc; g.shadowOffsetY=u*.03*esc; g.drawImage(c,-u*1.5,-u*1.9,u*3,u*3); g.restore();
}
