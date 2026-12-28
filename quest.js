// Lantern Quest: a platform RPG. index.html hands in what it needs through `api`; the lists live in rpgdata.js.
// Units are world units; y grows downward; a creature's x/y is the middle of its feet.
function makeQuest(api){
const $=i=>document.getElementById(i), cv=$('qcv'), esc=api.esc;
let c=cv.getContext('2d');
const JUMP=700, GRAV=1950, LH=112, HW=12, HH=46;
const FEAT={market:['crates','hill'],hearth:['spring','crates'],scholars:['crumble','crates'],harbour:['move','hill'],wood:['spring','move'],star:['move','crumble'],arts:['spring','crumble'],garden:['spring','move','crumble']};
const SKY={market:['#ff9d7a','#ffe2ab'],hearth:['#f98a6a','#ffd99a'],scholars:['#f5b06a','#fff0bd'],harbour:['#7fb8d6','#ffe0c0'],wood:['#8cc7a4','#fff0c0'],star:['#2d3366','#e59a8c'],arts:['#d96b7a','#ffd3a6'],garden:['#4f8f98','#ffd9b0']};
const COL=['#d8432c','#23636a','#b87410','#5a4fa0','#a83a72'], LET=['A','B','C','D','E'], TRIES=3;
let W=null, run=false, last=0, acc=0, scale=1, vw=420, vh=500, gfx=null, box=null, flat=new Map(), key={}, pics={};

/* ---------- the hero's numbers ---------- */
const R=()=>api.hero(), up=(id)=>R().plus[id]||0;
const need=v=>80+v*70;
const has=k=>!!R().sk[k];
const gemOf=id=>R().sock[id], elPow=g=>g?(.22+.1*g[1])*(has('l2')?1.4:1):0;
function stats(){
  const o=stats0(),b=run&&W?.bl;if(b){o.atk=Math.round(o.atk*(1+(b.atk||0)));o.hp=Math.round(o.hp*(1+(b.hp||0)));o.coin*=1+(b.coin||0);o.soft=1-Math.min(.6,b.def||0)}return o}
function stats0(){
  const r=R(),w=RPG.weapons[r.w]||RPG.weapons.w0,a=RPG.armour[r.a]||RPG.armour.a0,k=r.c,wp=r.path[r.w],ap=r.path[r.a],g=gemOf(r.w),ag=gemOf(r.a);
  return{hp:Math.round((api.kid()?1.5:1)*(90+r.lv*14+a[1]*(1+up(r.a)*.12))*(has('g1')?1.12:1)),def:Math.round(a[2]*(1+up(r.a)*.15)*(ap=='hard'?1.25:1)),atk:Math.round((8+r.lv*2+w[2]*(1+up(r.w)*.18))*(k=='c7'?1.12:1)),
    sp:w[3],rng:w[4],kind:w[1],type:RPG.type[w[1]],col:w[5],crit:.08+(k=='c0'?.12:0)+(has('b2')?.08:0)+(wp=='keen'?.1:0),run:215*(k=='c3'?1.1:1),jump:JUMP*(k=='c3'?1.06:1),coin:k=='c1'?1.3:1,xp:k=='c6'?1.2:1,regen:(k=='c2'?.012:0)+(ag?.[0]=='light'?.004+.003*ag[1]:0),steal:k=='c5'?.04:0,mp:r.w=='w8'?9:5,wise:r.a=='a4'?.55:.35,
    st:100+(has('b3')?30:0)+(ap=='light'?25:0),back:34*(ag?.[0]=='storm'?1.2+ag[1]*.1:1),cost:RPG.stam[w[1]],po:RPG.stag[w[1]]*(wp=='heavy'?1.5:1),el:g?g[0]:'',elp:elPow(g),ael:ag?ag[0]:'',cast:has('l1')?.8:1,spell:has('l5')?1.4:1,win:has('g2')?.32:.2,arm:r.a};
}
const bump=(k,n=1)=>{const r=R();r.ct[k]=(r.ct[k]||0)+n};
function gainXp(n){const r=R();r.xp+=Math.round(n);let g=0;while(r.xp>=need(r.lv)){r.xp-=need(r.lv);r.lv++;g=1}
  if(g){api.fx('level');if(W&&run){W.st=stats();W.hp=W.st.hp;W.mp=100;say(W.fox.x,W.fox.y-80,'Level '+r.lv,'#ffe08a',1.6,22);puff(W.fox.x,W.fox.y-24,36,'#ffe08a',300)}}}
const lvOf=(wi,st)=>1+wi*3+st-1;

/* ---------- building a stage ---------- */
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// the market street at the start of every trail: sign, who keeps it, what the button says, awning
const STAND={potions:['Potions','Marta','Buy potions','#c23a28'],armoury:['Armoury','Pip','Open armoury','#2f6fb8'],forge:['Forge','Bram','Upgrade gear','#a5561b'],skills:['Skills','Wren','Learn skills','#6a4fa0']};
function build(id,stage){
  const wi=api.districts.findIndex(d=>d.id==id), R=rng(wi*97+stage*13+5), pick=a=>a[Math.floor(R()*a.length)], L=lvOf(wi,stage);
  const w={id,stage,wi,L,solids:[],foes:[],sparks:[],acorns:[],lamps:[],shots:[],balls:[],bits:[],txt:[],chests:[],cages:[],puz:[],eyes:[],rings:[],bombs:[],booms:[],bait:null,boss:null,goal:null,low:id=='star'};
  let x=-300,y=0;const ros=RPG.foes[id].slice(0,stage==1?2:9);
  const G=n=>{w.solids.push({x,y,w:n,h:900,k:'ground'});x+=n};
  const P=(px,py,pw,k='plat',o={})=>{const s={x:px,y:py,w:pw,h:16,k,x0:px,...o};w.solids.push(s);return s};
  const S=(sx,sy)=>w.sparks.push({x:sx,y:sy});
  const row=(sx,sy,n,arc=0)=>{for(let i=0;i<n;i++)S(sx+i*34,sy-arc*Math.sin((i+.5)/n*Math.PI))};
  const foe=(a,b,fy,k)=>{k??=pick(ros);const m={blob:1,moth:.7,boar:1.35,imp:.85,golem:2.6}[k],elite=stage>1&&R()<.1,hp=Math.round((20+L*10+L*L*.25)*m*(elite?2:1));
    w.foes.push({k,x:(a+b)/2,y:k=='moth'?fy-74:fy,y0:k=='moth'?fy-74:fy,gy:fy,a,b,d:R()<.5?-1:1,t:R()*4,hp,max:hp,elite,s:'go',c:1+R()*2,po:0,stag:0,burn:0,chill:0,ward:k=='imp'&&L>2?1:0,kx:0,hurt:0,ice:0,sc:(k=='golem'?1.5:1.15)*(elite?1.3:1)})};
  const A={
    hill(){y=Math.max(-150,Math.min(60,y+pick([-60,-45,45,60])));G(240);row(x-160,y-34,3);if(R()<.7)foe(x-200,x-30,y)},
    gap(){const n=85+R()*40;row(x+n/2-51,y-66,4,42);x+=n;G(230);if(R()<.5)foe(x-180,x-30,y)},
    plats(ac){const a=x;G(450);P(a+50,y-84,95);P(a+180,y-156,95);P(a+310,y-84,95);row(a+66,y-110,2);row(a+326,y-110,2);ac?w.acorns.push({x:a+228,y:y-190}):w.chests.push({x:a+228,y:y-156});foe(a+90,a+400,y)},
    crates(){const a=x;G(400);[[120,1],[160,2],[200,1]].forEach(([d,n])=>{for(let i=1;i<=n;i++)w.solids.push({x:a+d,y:y-40*i,w:40,h:40,k:'crate',hp:2})});row(a+130,y-124,3,16);foe(a+262,a+380,y)},
    spring(ac){const a=x;G(400);P(a+70,y-18,46,'spring',{h:18,sq:0});P(a+160,y-230,130);ac?w.acorns.push({x:a+225,y:y-264}):w.chests.push({x:a+225,y:y-230});S(a+93,y-120);S(a+93,y-160);foe(a+190,a+380,y)},
    move(){const n=330;P(x+35,y-4,92,'move',{amp:82,t:R()*6,cx:x+119});row(x+110,y-78,4,20);x+=n;G(200)},
    crumble(){for(let i=0;i<4;i++){P(x+22+i*92,y-(i%2)*24,68,'crumble',{t:0,gone:0});S(x+56+i*92,y-(i%2)*24-34)}x+=386;G(200)},
    puz(){const a=x;G(660);w.puz.push({a,y,gate:a+570,k:id=='market'&&stage==1?'bell':pick(['bell','lever']),done:0,miss:0,at:[a+178,a+262,a+346,a+430]})},
    rock(){const a=x;G(330);const s={x:a+130,y:y-62,w:74,h:62,k:'crate',rock:1,hp:4};w.solids.push(s);w.chests.push({x:a+167,y,inn:s,rich:1})},
    eye(){const a=x;G(400);const e={x:a+150,y:y-218,on:0};w.eyes.push(e);w.chests.push({x:a+290,y,eye:e,rich:1});foe(a+200,a+370,y)},
    ring(){const a=x;G(430);const h={x:a+275,y:y-272,rich:1};w.rings.push({x:a+130,y:y-196,h});P(a+215,y-272,120);w.chests.push(h);row(a+60,y-34,3)},
    ambush(){const a=x;G(520);foe(a+90,a+250,y);foe(a+230,a+390,y);if(stage>1)foe(a+330,a+490,y);R()<.5?w.cages.push({x:a+440,y,hp:3}):w.chests.push({x:a+450,y})}
  };
  G(1260);row(820,-34,4);
  const feats=FEAT[id], common=['hill','gap','plats','ambush','ambush',...feats,...feats];
  const N=stage==3?2:2+stage;
  for(let i=0;i<N;i++){
    let prev='';const plan=[];for(let k=0;k<2+stage+(stage==3?1:0);k++){let t;do t=pick(common);while(t==prev);prev=t;plan.push(t)}
    const n=N==2&&i==0?2:i<3-(N==2?1:0)?1:0;
    for(let k=0;k<n;k++)plan.splice(1+Math.floor(R()*plan.length),0,(R()<.5?'plats':'spring')+'!');
    if(stage==1?i==1:stage==2?i%2==0:i==0)plan.splice(1+Math.floor(R()*(plan.length-1)),0,'puz');
    if(i<3)plan.splice(1+Math.floor(R()*plan.length),0,(k=>k[(i+wi+stage)%k.length])(['eye',...(wi*3+stage>2?['rock']:[]),'ring']));
    plan.forEach(t=>t.endsWith('!')?A[t.slice(0,-1)](1):A[t]());
    const a=x;G(580);w.lamps.push({x:a+60,y,a,gate:a+520,st:0,hang:[]});
  }
  if(stage==3){G(120);const a=x,hp=Math.round((20+L*10+L*L*.25)*16);G(1000);w.boss={id,a,y,x:a+500,by:y,hp,max:hp,st:'wait',t:0,c:0,q:null,hang:[],l:a+70,r:a+640,hit:0,next:.66,d:-1,vx:0,vy:0,stun:0,calm:0};w.goal={x:a+880,y}}
  else{G(560);if(!w.cages.length)w.cages.push({x:x-480,y,hp:3});w.goal={x:x-240,y}}
  w.stalls=Object.keys(STAND).map((k,i)=>({x:170+i*185,y:0,k}));if(w.boss)w.stalls.push({x:w.boss.a+30,y:w.boss.y,k:'potions'});
  G(500);w.end=x-380;
  return w;
}

/* ---------- pictures ---------- */
function pic(svg,vb,wpx,hpx){
  const s=svg.replace(/class="on"/g,'fill="#ffd25e"').replace(/class="off"/g,'fill="#2f5a60"').replace(/<svg[^>]*>/,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${wpx}" height="${hpx}"><defs><radialGradient id="glow"><stop offset="0" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>`);
  const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);return i;
}
function loadPics(){
  const d=api.districts[W.wi];
  pics={h:Object.keys(d.a).map(id=>[pic(api.house(id,0),'0 0 160 142',400,355),pic(api.house(id,5),'0 0 160 142',400,355)])};petPics();
}
function petPics(){const k=api.look();pics.scarf=k.scarf;pics.hat=k.hat?pic('<svg>'+k.hat+'</svg>','20 -4 88 44',264,132):null}
const mixc=(a,b,k)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k)).join()+')';
const el=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
const poly=(f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const rr=(x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function glow(x,y,r,a=.7){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,226,138,${a})`);g.addColorStop(1,'rgba(255,226,138,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function drawFox(f,t){
  c.save();c.translate(f.x,f.y);c.scale(f.face*(1+f.sq*.25),1-f.sq*.3);
  if(f.safe>0&&Math.floor(t*14)%2)c.globalAlpha=.45;
  const mv=Math.abs(f.vx)>20&&f.on, ph=f.run*.075, leg=mv?Math.sin(ph)*9:0, bob=mv?Math.abs(Math.sin(ph))*2.5:Math.sin(t*3)*.8, air=!f.on;
  const sw=Math.sin(t*(mv?10:2.5))*4+(air?-f.vy*.018:0);
  c.lineCap='round';
  c.strokeStyle='#e56a35';c.lineWidth=13;c.beginPath();c.moveTo(-12,-17-bob);c.quadraticCurveTo(-28,-12,-36,-26+sw);c.stroke();
  el(-37,-28+sw,7,6,'#fff6e8',-.6);
  const lg=(x,o,col)=>{c.strokeStyle=col;c.lineWidth=6.5;c.beginPath();c.moveTo(x,-12-bob);c.lineTo(x+(air?o*.9+5:o),air?-3:-2);c.stroke();el(x+(air?o*.9+6:o+1.5),air?-3:-2.5,4.6,3,'#4a2620')};
  lg(-9,-leg,'#c4501f');lg(9,leg,'#c4501f');
  el(0,-18-bob,17,11,'#e56a35');el(3,-13.5-bob,12,6,'#fff6e8');
  lg(-6,leg,'#e56a35');lg(12,-leg,'#e56a35');
  c.translate(0,-bob);
  c.strokeStyle=pics.scarf[1];c.lineWidth=6;c.beginPath();c.moveTo(7,-25);c.quadraticCurveTo(-6,-28+sw*.6,-15-Math.abs(f.vx)*.03,-24+sw);c.stroke();
  poly('#e56a35',7,-44,6,-61,18,-49);poly('#e56a35',18,-48,25,-60,27,-43);poly('#4a2620',9,-47,8.5,-56,15,-49);
  el(17,-37,14.5,13,'#ee7a40');el(23,-32,9.5,7.5,'#fff6e8');el(28,-32,6,4.2,'#fff6e8');el(33,-34,3,2.5,'#2c1a16');
  if(f.joy>0){c.strokeStyle='#2c1a16';c.lineWidth=2.2;c.beginPath();c.arc(22,-38,3.2,Math.PI*1.1,Math.PI*1.9);c.stroke()}
  else{el(22,-39,2.5,Math.sin(t*1.3)>.985?.4:3,'#2c1a16');el(22.8,-40,.9,.9,'#fff')}
  el(15,-31,3,2.3,'#f7a68c');
  rr(4,-28,18,7,3.5,pics.scarf[0]);
  if(pics.hat?.complete&&pics.hat.naturalWidth)c.drawImage(pics.hat,0,-66,35,17.5);
  c.restore();
}
function gloom(x,y,r,t,dir=1,fly=0,ca="#2b2f55",cb="#464c80"){
  c.save();c.translate(x,y);const s=Math.sin(t*5)*.08;c.scale(1+s,1-s);
  c.fillStyle=ca;c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*1.15,-r*1.5,-r*.4,-r*1.9,0,-r*1.75);c.bezierCurveTo(r*.5,-r*2,r*1.15,-r*1.4,r,0);
  for(let i=0;i<4;i++)c.quadraticCurveTo(r-(i+.5)*r/2,r*(fly?.5:.28),r-(i+1)*r/2,0);c.fill();
  if(fly){const f=Math.sin(t*16)*r*.5;c.fillStyle=cb;c.beginPath();c.ellipse(-r*1.05,-r-f*.4,r*.75,r*.38,.5+f*.03,0,7);c.ellipse(r*1.05,-r-f*.4,r*.75,r*.38,-.5-f*.03,0,7);c.fill()}
  el(-r*.32+dir*2,-r*.95,r*.24,r*.3,'#fff');el(r*.36+dir*2,-r*.95,r*.24,r*.3,'#fff');el(-r*.28+dir*4,-r*.9,r*.11,r*.15,'#2b2f55');el(r*.4+dir*4,-r*.9,r*.11,r*.15,'#2b2f55');
  c.restore();
}
function lantern(x,y,col,ch,off,t,i){
  const s=Math.sin(t*2+i)*3;c.strokeStyle='#12383e';c.lineWidth=2;c.beginPath();c.moveTo(x,y-74);c.lineTo(x+s,y-22);c.stroke();
  if(!off)glow(x+s,y,46,.8);
  rr(x+s-19,y-22,38,44,10,off?'#6b7a7c':'#ffd25e');rr(x+s-14,y-27,28,7,3,'#12383e');rr(x+s-14,y+20,28,7,3,'#12383e');
  el(x+s,y,13.5,13.5,off?'#4a5a5c':col);c.fillStyle='#fff';c.font='800 18px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,x+s,y+1);
}
function acorn(x,y,t){y+=Math.sin(t*3)*3;glow(x,y,30,.6);el(x,y+3,9,11,'#f2b23e');el(x+3,y+3,4,8,'#ffe08a');c.fillStyle='#8a5a2c';c.beginPath();c.ellipse(x,y-5,11,7,0,Math.PI,0);c.fill();rr(x-1.5,y-16,3,6,1,'#8a5a2c')}
const ln=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
const arc=(col,w,x,y,r,a,b)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
// a weapon in the hand at 0,0, pointing right
function weapon(kind,col,n=0){
  if(n>=3)glow(24,0,20+n*5,.35+n*.05);
  if(kind=='sword'){poly(col,7,-3.5,31,-3,38,0,31,3,7,3.500);poly('#ffffff88',8,-2.500,31,-2,36,0,8,0);ln('#8a4a2c',4,-3,0,6,0);ln('#f2c24b',4,6,-6.500,6,6.500)}
  if(kind=='rapier'){ln(col,2.800,6,0,44,0);ln('#8a4a2c',4,-3,0,5,0);arc('#f2c24b',3,5,0,6,-1.700,1.700)}
  if(kind=='dagger'){for(const y of[-3,4]){poly(col,5,y-2.500,20,y,5,y+2.500);ln('#3a4f86',3.500,-1,y,5,y)}}
  if(kind=='axe'){ln('#7a4a34',4,-6,0,36,0);c.fillStyle=col;c.beginPath();c.moveTo(25,0);c.quadraticCurveTo(28,-16,42,-17);c.quadraticCurveTo(48,-2,40,9);c.quadraticCurveTo(32,7,25,0);c.fill();arc('#ffffffaa',2,32,-4,13,-1,.700)}
  if(kind=='spear'){ln('#7a4a34',3.800,-24,0,46,0);poly(col,44,-5.500,63,0,44,5.500);ln('#d8432c',4,41,-3,41,4)}
  if(kind=='hammer'){ln('#7a4a34',4.500,-6,0,34,0);rr(27,-15,18,30,4,col);rr(27,-15,6,30,3,'#ffffff66')}
  if(kind=='scythe'){ln('#4a3a5c',4,-14,0,44,0);c.fillStyle=col;c.beginPath();c.moveTo(42,-2);c.quadraticCurveTo(50,22,26,32);c.quadraticCurveTo(40,18,37,2);c.fill()}
}
// h: look and gear. p: pose {run,air,vy,atk 0..1,combo,roll,t,face}
function person(h,p){
  const a=RPG.armour[h.a]||RPG.armour.a0,[,,,m,dk,tr]=a,sk=RPG.skin[h.sk],t=p.t||0;
  const mv=p.mv,ph=(p.run||0)*.06,s=mv?Math.sin(ph):0,bob=mv?Math.abs(Math.cos(ph))*2:Math.sin(t*2.6)*.7,plate=['a3','a5','a6','a7'].includes(h.a);
  c.save();
  if(p.roll>0){c.translate(0,-20);c.rotate((1-p.roll)*6.3);c.translate(0,20);c.scale(1,.86)}
  // cape
  if(h.a!='a0'){const sw=Math.sin(t*(mv?9:2))*3+(p.air?-p.vy*.012:0);c.fillStyle=h.a=='a6'?'#4c5fa5':h.a=='a7'?'#fffdf8':tr=='#ffe2ab'?dk:tr;c.beginPath();c.moveTo(-3,-38-bob);c.quadraticCurveTo(-16-(mv?9:1),-26+sw*.4,-15-(mv?12:0),-8+sw);c.lineTo(-3,-13);c.fill()}
  const leg=(o,col)=>{const kx=o*7,fy=p.air?-4-Math.abs(o)*3:Math.min(0,-Math.max(0,o)*3);ln(col,7,0,-18-bob*.5,kx*.6+(p.air?3:0),-10,kx,fy-3);el(kx+2.500,fy-2.500,5.500,3.200,plate?dk:'#5b3626')};
  leg(p.air?-.9:-s,plate?dk:'#4a3a3a');leg(p.air?.7:s,plate?m:'#5d4a48');
  c.translate(0,-bob);
  // tail
  {const w=Math.sin(t*(mv?8:2))*4;ln(sk,11,-6,-18,-17,-14+w*.4,-25,-25+w);el(-27,-28+w,7,8,'#fff1df',.5)}
  // body
  ln(sk,5.500,-4,-34,-8+s*4,-24,-4+s*7,-18);
  c.fillStyle=m;c.beginPath();c.moveTo(-7,-39);c.lineTo(7,-39);c.lineTo(10,-15);c.quadraticCurveTo(0,-11,-10,-15);c.closePath();c.fill();
  c.fillStyle=dk;c.beginPath();c.moveTo(-7,-39);c.lineTo(-2,-39);c.lineTo(-4,-13);c.lineTo(-10,-15);c.closePath();c.fill();
  ln(tr,2.600,-8,-24,8.500,-24);ln(tr,2,-9.500,-15.500,0,-13,9.700,-15.500);
  if(plate){arc('#ffffff88',2,2,-32,5,-1.200,1.200);el(-1,-38,6,3.800,m)}
  // head
  el(2,-51,11.500,11,sk);el(-1.500,-49,2.200,2.800,sk);
  if(p.hurt>0){ln('#2c1a16',2,5,-52,9,-50);ln('#2c1a16',2,9,-52,5,-50)}else{el(7.500,-51,1.900,p.blink?.4:2.700,'#2c1a16');el(8.100,-52,.7,.7,'#fff')}
  el(5.500,-46,2.500,1.700,'#e8806a66');arc('#8a4032',1.500,9,-47.500,2,.500,2.400);
  poly(sk,-8,-56,-7,-74,2,-61);poly(sk,5,-61,11,-75,13,-56);poly('#4a2620',-6,-60,-6,-70,0,-61);el(9,-47,7,4.500,'#fff1df');el(15,-48.500,2,1.700,'#1b1112');
  if(h.a=='a5'||h.a=='a3')ln('#c9d2d6',3,-10,-56,11,-58);if(h.a=='a7'||h.a=='a6'){ln('#f2c24b',3,-10,-57,12,-59);el(8,-60,2.500,2.500,'#fff6d8')}
  // arm and weapon
  let an=-.95+(mv?s*.2:Math.sin(t*2.6)*.04),re=0;if(p.air)an=-1.250;
  if(p.atk>0){const e=1-(1-p.atk)*(1-p.atk);if(h.kind=='spear'||h.kind=='rapier'){an=.02+(p.combo==2?-.25+e*.4:0);re=Math.sin(e*Math.PI)*15}else an=p.combo==1?1.100-e*2.700:p.combo==2?-2.700+e*4.100:-2.200+e*3.200}
  c.translate(3,-33);c.rotate(an);ln(plate?m:dk,6,0,0,7+re,0);ln(sk,5,8+re,0,12+re,0);
  if(h.kind){c.translate(13+re,0);if(!(p.atk>0)&&h.kind!='dagger')c.rotate(-.25);weapon(h.kind,h.col,h.n)}
  c.restore();
}
const gear=()=>{const r=R(),w=RPG.weapons[r.w]||RPG.weapons.w0;return{...r.look,a:r.a,kind:w[1],col:w[5],n:up(r.w)}};
function hero(f,t){
  c.save();c.translate(f.x,f.y);c.scale(f.face*(1+f.sq*.2),1-f.sq*.25);
  if(f.safe>0&&!f.roll&&Math.floor(t*14)%2)c.globalAlpha=.5;
  person(gear(),{t,mv:Math.abs(f.vx)>20&&f.on,run:f.run,air:!f.on,vy:f.vy,atk:f.atk>0?1-f.atk/f.atkT:0,combo:f.combo,roll:f.roll>0?f.roll/.38:0,hurt:f.ouch,blink:Math.sin(t*1.3)>.985});
  if(f.atk>0&&W.st.kind!='spear'&&W.st.kind!='rapier'){const e=1-f.atk/f.atkT,r=W.st.rng-4,ccw=f.combo==1;c.globalAlpha=Math.sin(e*Math.PI)*.8;const a0=ccw?1:-1.900,a1=ccw?1-e*2.700:-1.900+e*(f.combo==2?3.700:2.900);c.fillStyle=up(R().w)>=3?'#ffe9a3':'#ffffff';c.beginPath();c.arc(4,-28,r,a0,a1,ccw);c.arc(4-3,-28,r*.68,a1,a0,!ccw);c.fill()}
  c.restore();
}
function pet(id,x,y,face,t,mv){
  c.save();c.translate(x,y);c.scale(face,1);
  if(id=='p0'){c.scale(.62,.62);drawFox({x:0,y:0,vx:mv?100:0,vy:0,on:1,face:1,sq:0,run:t*180,safe:0,joy:0},t)}
  if(id=='p1'){y=Math.sin(t*3)*3-34;const f=Math.sin(t*9)*5;c.translate(0,y);el(-9,1+f*.3,5,9,'#7a5a3c',.5+f*.06);el(9,1+f*.3,5,9,'#7a5a3c',-.5-f*.06);el(0,0,10,12,'#a07a52');el(0,4,6.500,7,'#f3dfbf');poly('#7a5a3c',-9,-8,-8,-16,-2,-11);poly('#7a5a3c',9,-8,8,-16,2,-11);el(-4,-4,4.200,4.200,'#fff');el(4,-4,4.200,4.200,'#fff');el(-3.500,-4,2,2.300,'#2c1a16');el(4.500,-4,2,2.300,'#2c1a16');poly('#f2a81e',-2,-1,2,-1,0,3)}
  if(id=='p2'){gloom(0,-4+Math.sin(t*4)*2,11,t,1);el(7,-22,3.500,2.500,'#f28b7a')}
  if(id=='p3'){const s=mv?Math.sin(t*10)*2:0;el(-7+s,-2,3.500,3,'#6f9e58');el(6-s,-2,3.500,3,'#6f9e58');el(14,-9,5.500,5,'#86b86c');el(16,-10,1.200,1.600,'#2c1a16');c.fillStyle='#8a6a3c';c.beginPath();c.ellipse(0,-4,13,13,0,Math.PI,0);c.fill();ln('#c9a25a',2,-7,-8,0,-14,7,-8);ln('#c9a25a',2,-12,-4.500,12,-4.500)}
  if(id=='p4'){const f=Math.sin(t*10)*6;c.translate(0,-30+Math.sin(t*3)*3);poly('#f2a81e',-2,-3,-18,-14+f,-8,3);el(0,3,10,8,'#d8432c');el(1,5,6,5,'#ffd99a');ln('#d8432c',5,-8,5,-16,9);el(9,-6,8,7,'#d8432c');el(14,-4,4.500,3.500,'#e86a50');el(10,-8,1.600,2.200,'#2c1a16');poly('#f2a81e',4,-12,3,-18,8,-13)}
  c.restore();
}
function foeArt(e,t){
  const [ca,cb]=RPG.tint[W.id];c.save();c.translate(e.x,e.y);
  if(e.elite)glow(0,-20*e.sc,52,.45);c.scale(e.sc,e.sc);if(e.s=='warn')c.translate(Math.sin(t*60)*1.500,0);
  const hot=e.hurt>0;if(hot)c.globalAlpha=.65;
  if(e.k=='blob')gloom(0,0,15,e.t,e.d,0,ca,cb);
  if(e.k=='moth')gloom(0,0,12,e.t,e.d,1,ca,cb);
  if(e.k=='boar'){c.scale(e.d,1);const s=Math.sin(e.t*(e.s=='act'?26:9))*4;for(const q of[-10,-4,7,12])ln('#241a20',5,q,-8,q+(q%2?s:-s),-1);el(0,-15,18,11,ca);for(let i=0;i<5;i++)poly(cb,-14+i*6,-22,-13+i*6,-33+Math.abs(i-2),-7+i*6,-22);el(16,-14,9,8,cb);el(23,-12,4,4.500,'#f0b8a0');poly('#fffdf8',19,-9,25,-18,23,-8);el(17,-18,2.200,2.200,e.s=='go'?'#fff':'#ffb020')}
  if(e.k=='imp'){c.scale(e.d,1);poly(ca,-12,0,-7,-26,0,-36,8,-26,12,0);poly(cb,-8,-20,0,-37,9,-20);el(1,-21,6.500,5.500,'#141826');el(-1.500,-21,1.700,2.300,'#ffd25e');el(4,-21,1.700,2.300,'#ffd25e');ln('#7a4a34',3,13,0,13,-32);el(13,-35,e.s=='warn'?7:4.500,e.s=='warn'?7:4.500,e.s=='warn'?'#ffb0f0':'#c98af0')}
  if(e.k=='golem'){c.scale(e.d,1);const u=e.s=='warn'?-16:0;rr(-9,-9,7,9,3,'#4d5561');rr(3,-9,7,9,3,'#4d5561');rr(-15,-34,30,27,9,'#7a8592');rr(-15,-34,11,27,8,'#5f6975');rr(-8,-46,18,14,6,'#8d99a6');el(-1,-39,2,2.500,'#ffd25e');el(6,-39,2,2.500,'#ffd25e');rr(-23,-31+u,10,23,5,'#5f6975');rr(13,-31+u,11,24,5,'#8d99a6');el(-8,-32,6,3,'#6f9e58');el(8,-46,4,2.500,'#6f9e58')}
  c.restore();
  if(e.ice>0){c.fillStyle='rgba(170,225,245,.5)';c.beginPath();c.roundRect(e.x-20*e.sc,e.y-38*e.sc,40*e.sc,40*e.sc,8);c.fill()}
  if(e.hp<e.max){const y=e.y-46*e.sc-(e.k=='golem'?10:0);rr(e.x-18,y,36,5,2.500,'#12383e99');rr(e.x-18,y,Math.max(3,36*e.hp/e.max),5,2.500,'#ff7a5c')}
}
// the eight lost ones, each about 100 tall, facing right
function bossArt(id,t,b={}){
  const s=Math.sin(t*2.4)*2,wn=b.st=='warn',eye=(x,y,r=5)=>{el(x,y,r,r*1.2,'#fff');el(x+r*.3,y,r*.5,r*.65,wn?'#d8432c':'#1c1a2e')};
  if(id=='market'){el(0,-34+s,52,36,'#5f9a55');el(-10,-30+s,40,30,'#4b8045');el(14,-24+s,32,20,'#cfe0a0');for(const x of[4,34]){el(x,-68+s,12,12,'#5f9a55');eye(x+2,-68+s,7)}ln('#2e5230',4,0,-34+s,24,-27+s,48,-36+s);el(-34,-7,18,8,'#4b8045');el(38,-7,17,8,'#5f9a55');for(let i=0;i<5;i++)el(-30+i*13,-4-i%2*4,8,5,'#f2c24b');poly('#8a4a6b',-2,-79+s,4,-100+s,34,-100+s,40,-79+s);rr(-8,-82+s,54,6,3,'#6b3552')}
  if(id=='hearth'){glow(0,-20,80,.4);el(0,-46+s,44,42,'#8d5a4a');el(-12,-46+s,32,36,'#744738');rr(-30,-90+s,60,9,4,'#5a3429');el(0,-95+s,7,6,'#f2c24b');ln('#8d5a4a',13,38,-48+s,62,-66+s);ln('#5a3429',7,-40,-62+s,-60,-46+s,-42,-28+s);eye(6,-54+s,7);eye(26,-54+s,7);c.fillStyle='#ffb040';c.beginPath();c.ellipse(16,-32+s,15,8+Math.abs(s)*2,0,0,7);c.fill();for(let i=0;i<4;i++)poly(i%2?'#ffd25e':'#e8702a',-24+i*16,2,-16+i*16,-18-Math.abs(Math.sin(t*9+i))*12,-8+i*16,2);for(let i=0;i<3;i++)el(66+i*7,-74-i*13+s,6+i*3,6+i*3,'#ffffff88')}
  if(id=='scholars'){c.lineCap='round';for(let i=9;i>=0;i--){const x=-52+i*8,y=-12-Math.sin(i*.7+t*2)*8-i*i*.55;el(x,y,12+i*.8,12+i*.8,i%2?'#26345f':'#33457c')}el(30,-72+s,25,20,'#33457c');el(46,-64+s,17,11,'#4a5f9e');eye(30,-79+s,6);eye(44,-78+s,5);poly('#f4f0e2',38,-57+s,41,-49+s,44,-57+s);poly('#f4f0e2',50,-57+s,53,-50+s,56,-58+s);for(const q of[-1,1]){c.fillStyle='#f4f0e2';c.beginPath();c.moveTo(12,-48);c.quadraticCurveTo(-6+q*14,-96+s*2,-42+q*8,-88+s*3);c.lineTo(-24,-44);c.fill()}ln('#33457c',2,-34,-80+s*3,-10,-54);ln('#33457c',2,-24,-86+s*3,-4,-58);poly('#f2c24b',20,-90+s,26,-106+s,32,-91+s)}
  if(id=='harbour'){ln('#3d2f2a',9,-10,-24,-12,-2);ln('#c9a07a',7,12,-24,13,-2);poly('#2f4a6b',-28,-18,-22,-76+s,24,-76+s,30,-18);poly('#223650',-28,-18,-22,-76+s,-6,-76+s,-10,-18);ln('#f2c24b',4,-22,-44+s,26,-44+s);for(let i=0;i<3;i++)el(6,-66+i*9+s,2.500,2.500,'#f2c24b');el(4,-88+s,19,18,'#bfe0dc');eye(12,-90+s,5);rr(-6,-95+s,11,9,3,'#1c1a2e');c.fillStyle='#e9e4dc';c.beginPath();c.moveTo(-10,-82+s);c.quadraticCurveTo(6,-50+s,24,-80+s);c.fill();poly('#223650',-30,-100+s,-8,-122+s,22,-122+s,38,-100+s);el(6,-109+s,5,5,'#fffdf8');ln('#c9d2d6',5,34,-46+s,66,-66+s+(wn?-24:0));ln('#f2c24b',5,31,-52+s,37,-41+s)}
  if(id=='wood'){for(const x of[-26,-14,18,28])ln('#4a3528',8,x,-34,x+(x%4?3:-3),-2);el(0,-46+s,40,22,'#6d4b35');el(-8,-42+s,30,17,'#553927');ln('#6d4b35',20,30,-54+s,44,-80+s);el(52,-86+s,17,12,'#7d5840');el(65,-82+s,7,6,'#3d2a20');eye(51,-90+s,5);for(const q of[0,1]){ln('#d9c2a0',5,44-q*6,-96+s,34-q*14,-122+s,46-q*22,-140+s);ln('#d9c2a0',4,36-q*12,-118+s,54-q*34,-126+s);}for(let i=0;i<7;i++)poly(i%2?'#2c4a34':'#3f6b48',-38+i*11,-58+s,-34+i*11,-82+s+(i%3)*5,-27+i*11,-58+s);el(-40,-52+s,7,9,'#e9ddc8')}
  if(id=='star'){glow(0,-62,110,.7);c.save();c.translate(0,-62+s*2);c.rotate(Math.sin(t)*.12);const p=[];for(let i=0;i<10;i++){const a=-1.571+i*.6283,r=i%2?24:56;p.push(Math.cos(a)*r,Math.sin(a)*r)}poly('#ffd25e',...p);c.scale(.8,.8);poly('#ffeaa8',...p);c.restore();eye(-8,-66+s*2,6);eye(12,-66+s*2,6);ln('#1c1a2e',3.500,-4,-49+s*2,2,-53+s*2,9,-49+s*2);ln('#b8792a',3,-30,-78,-14,-70);ln('#b8792a',3,22,-40,34,-28)}
  if(id=='arts'){poly('#2a1c33',-34,0,-22,-74+s,22,-74+s,38,0);poly('#7a2f4f',-10,0,-4,-72+s,12,-72+s,18,0);el(2,-90+s,20,22,'#fffdf8');el(2,-90+s,20,22,'#fffdf8');poly('#1c1a2e',2,-112+s,22,-104+s,22,-78+s,2,-68+s);el(-6,-92+s,4,5,'#1c1a2e');el(12,-92+s,4,5,'#ffd25e');arc('#1c1a2e',3,-4,-84+s,7,.3,1.500);c.fillStyle='#2a1c33';c.beginPath();c.moveTo(-22,-98+s);c.quadraticCurveTo(-6,-126+s,24,-104+s);c.quadraticCurveTo(6,-112+s,-22,-98+s);c.fill();ln('#fffdf8',6,26,-58+s,48,-70+s+(wn?-16:0));ln('#c98a56',3,48,-70+s+(wn?-16:0),72,-92+s+(wn?-20:0));for(let i=0;i<3;i++){el(-50+i*48,-120+Math.sin(t*3+i)*7,5,4,'#ffd25e');ln('#ffd25e',2.500,-45+i*48,-120+Math.sin(t*3+i)*7,-45+i*48,-138+Math.sin(t*3+i)*7)}}
  if(id=='garden'){gloom(0,-4,56,t*.6,1);poly('#f2b23e',-26,-92+s,-31,-122+s,-12,-108+s,0,-128+s,12,-108+s,31,-122+s,26,-92+s);for(const q of[-1,1])ln('#2b2f55',10,q*44,-44,q*66,-58+Math.sin(t*3+q)*8-(wn?18:0))}
}
const shots0={};
function portrait(who){ // small pictures for talk and menus
  if(gfx)try{return gfx.portrait(who)}catch(e){console.warn(e)}
  if(who[1]==':')who='p2';
  const k=who+(who=='me'||who=='hero'?JSON.stringify(gear()):RPG.armour[who]?JSON.stringify(R().look):RPG.weapons[who]?up(who):who[0]=='p'&&who[1]<9?JSON.stringify(api.look()):'');if(shots0[k])return shots0[k];
  const o=document.createElement('canvas'),was=c;o.width=o.height=who=='hero'?420:200;c=o.getContext('2d');c.scale(o.width/100,o.width/100);
  if(who=='hero'){c.translate(40,95);c.scale(1.060,1.060);person(gear(),{t:.6})}
  else if(RPG.boss[who]){c.translate(46,94);c.scale(.62,.62);bossArt(who,.4)}
  else if(RPG.pets[who]){if(!pics.scarf)petPics();c.translate(who=='p0'?54:46,who=='p1'||who=='p4'?122:82);c.scale(1.900,1.900);pet(who,0,0,1,.5)}
  else if(RPG.weapons[who]){const lg=['spear','scythe'].includes(RPG.weapons[who][1]),z=lg?1.250:RPG.weapons[who][1]=='dagger'?3:1.900;c.translate(lg?38:22,lg?64:80);c.rotate(-.8);c.scale(z,z);weapon(RPG.weapons[who][1],RPG.weapons[who][5],up(who))}
  else if(RPG.armour[who]){c.translate(50,96);c.scale(1.350,1.350);person({...R().look,a:who},{t:.6})}
  else{c.translate(42,150);c.scale(2,2);person(who=='me'?gear():RPG.folk[who]||RPG.folk.Wren,{t:.6})}
  c=was;flat.set(shots0[k]=o.toDataURL(),who);return shots0[k];
}

// with the 3D picture running, this canvas only carries letters, numbers and health bars
function over(){
  const t=W.t,cam=W.cam;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(scale,0,0,scale,0,0);c.save();c.translate(-cam.x,vh-W.floor-cam.y);
  const tag=(h,i)=>{const x=h.x+Math.sin(t*2+i)*3+(h.bad>0?Math.sin(t*60)*4:0);c.globalAlpha=h.off?.55:1;el(x,h.y,14.500,14.500,'#fffdf8');el(x,h.y,12.500,12.500,h.n?'#23803c':h.bad>0?'#c4311b':h.off?'#6b7a7c':COL[i]);c.fillStyle='#fff';c.font='800 17px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(h.n||LET[i],x,h.y+1);c.globalAlpha=1};
  for(const l of W.lamps)if(l.st==1)l.hang.forEach((h,i)=>{if(h.bad>0)h.bad-=1/60;tag(h,i)});if(W.boss?.st=='ask')W.boss.hang.forEach(tag);
  for(const e of W.foes)if(!e.dead&&e.hp<e.max&&Math.abs(e.x-cam.x-vw/2)<vw){const y=e.y-50*e.sc-(e.k=='golem'?8:0);rr(e.x-20,y,40,6,3,'#12283acc');rr(e.x-19,y+1,Math.max(3,38*e.hp/e.max),4,2,'#ff7a5c');const q=e.stag>0?1:Math.min(1,e.po/(RPG.foe[e.k].po*(e.elite?1.5:1)));rr(e.x-20,y+7,40,3.500,1.700,'#12283acc');if(q>.03)rr(e.x-20,y+7,40*q,3.500,1.700,e.stag>0?'#ffe08a':'#ffb347')}
  for(const e of W.foes)if(!e.dead&&e.stag>0)for(let i=0;i<3;i++)el(e.x+Math.cos(t*5+i*2.1)*17,e.y-46*e.sc+Math.sin(t*5+i*2.1)*5,3,3,'#ffe08a');
  for(const p of W.puz)if(p.clue&&!p.done&&p.k=='bell')p.at.forEach((x,i)=>{const v=p.lab[i],on=p.got.includes(v),cl={Red:'#d8432c',Blue:'#2f6fb8',Gold:'#c98a10',Green:'#2c7a3f'}[v];c.textAlign='center';c.textBaseline='middle';let z=16;do c.font=`800 ${z}px Nunito,sans-serif`;while(c.measureText(v).width>70&&z-->12);const w=Math.max(30,c.measureText(v).width+11);rr(x-w/2,p.y-104,w,26,13,'#fffdf8');rr(x-w/2+2,p.y-102,w-4,22,11,on?'#23803c':cl||'#5a4fa0');c.fillStyle='#fff';c.fillText(v,x,p.y-90.500)});
  for(const q of W.stalls)if(Math.abs(q.x-cam.x-vw/2)<vw){const S=STAND[q.k];c.textAlign='center';c.textBaseline='middle';c.font='800 17px Nunito,sans-serif';const w=c.measureText(S[0]).width+24;rr(q.x-w/2,q.y-150,w,30,10,'#fffdf8');rr(q.x-w/2+2,q.y-148,w-4,26,8,S[3]);c.fillStyle='#fff';c.fillText(S[0],q.x,q.y-134)}
  if(W.fox.full)rr(W.fox.x-3,W.fox.y-84,6,6,3,'#ffe08a')
  c.textBaseline='alphabetic';c.textAlign='center';c.lineJoin='round';for(const q of W.txt){c.globalAlpha=Math.min(1,q.l*2.500);c.font=`800 ${q.z}px Nunito,sans-serif`;c.lineWidth=4;c.strokeStyle='#12283acc';c.strokeText(q.s,q.x,q.y);c.fillStyle=q.c;c.fillText(q.s,q.x,q.y)}c.globalAlpha=1;c.restore();
  if(W.flash>0){c.fillStyle=`rgba(216,67,44,${W.flash*.4})`;c.fillRect(0,0,vw,vh)}
}
function draw(dt=.016){
  if(gfx){try{gfx.frame(W,{vw,vh,floor:W.floor},dt);over();return}catch(e){console.error(e);gfx=null;$('q3d').hidden=true}}
  const t=W.t, f=W.fox, d=api.districts[W.wi], lit=W.lit, cam=W.cam, sh=W.shake>0?W.shake*14:0;
  c.setTransform(scale,0,0,scale,0,0);
  const sk=SKY[W.id], g=c.createLinearGradient(0,0,0,vh*.8);g.addColorStop(0,mixc(sk[0],'#1b2350',.55*(1-lit)));g.addColorStop(1,mixc(sk[1],'#4a4a80',.5*(1-lit)));c.fillStyle=g;c.fillRect(0,0,vw,vh);
  if(W.id=='star'||lit<.5){c.fillStyle='#fff';for(let i=0;i<34;i++){c.globalAlpha=(.35+.3*Math.sin(t*2+i))*(W.id=='star'?1:1-lit*2);c.fillRect((i*97.3)%vw,(i*53.7)%(vh*.5),2,2)}c.globalAlpha=1}
  el(vw*.66,vh*.34,54,54,W.id=='star'?'#fff6d8':'#fff3c9');
  const gy=vh-W.floor, hill=(p,amp,base,len,col)=>{const o=cam.x*p;c.fillStyle=col;c.beginPath();c.moveTo(0,vh);for(let x=0;x<=vw+12;x+=12){const u=x+o;c.lineTo(x,gy-base-cam.y*p-amp*Math.sin(u/len)-amp*.5*Math.sin(u/len*2.3+1))}c.lineTo(vw,vh);c.fill()};
  const dk=.5*(1-lit);
  hill(.12,30,150,170,mixc(mix2(d.c[0],sk[1],.55),'#2b2f60',dk));hill(.28,24,88,130,mixc(mix2(d.c[0],sk[1],.25),'#262b58',dk));
  // the district itself, waking up as lamps are lit
  const p=.5,step=300,o=cam.x*p,n0=Math.floor((o-200)/step);
  for(let n=n0;n*step-o<vw+200;n++){const h=pics.h[((n%pics.h.length)+pics.h.length)%pics.h.length],x=n*step-o,on=lit*8>(((n*5)%8)+8)%8+.5,im=h[on?1:0];if(im.complete&&im.naturalWidth){if(on)glow(x+84,gy-80-cam.y*p,120,.35);c.globalAlpha=.94;c.drawImage(im,x,gy-172-cam.y*p+Math.sin(n*2)*12,190,169);c.globalAlpha=1}}
  hill(.5,8,18,110,mixc(d.c[0],'#1f2650',dk));
  c.save();c.translate(-cam.x+Math.sin(t*90)*sh,gy-cam.y+Math.cos(t*77)*sh);
  const inv=(x,w)=>x+w>cam.x-60&&x<cam.x+vw+60, top=mixc(d.c[0],'#ffffff',.22), body=mixc(d.c[1],'#0d2440',.15+dk*.4), body2=mixc(d.c[1],'#0d2440',.32+dk*.4);
  if(W.id=='harbour'){c.fillStyle='rgba(90,165,200,.75)';c.beginPath();c.moveTo(cam.x,900);for(let x=0;x<=vw+14;x+=14)c.lineTo(cam.x+x,86+Math.sin((x+cam.x)/26+t*2)*4);c.lineTo(cam.x+vw+14,900);c.fill()}
  const gl=W.goal;if(inv(gl.x-90,180)){const im=pics.h[W.stage%pics.h.length][1];glow(gl.x,gl.y-80,150,.5);if(im.complete&&im.naturalWidth)c.drawImage(im,gl.x-105,gl.y-184,210,186)}
  for(const q of W.stalls)if(inv(q.x-70,140)){glow(q.x,q.y-60,95,.5);c.save();c.translate(q.x+4,q.y);c.scale(-1,1);person(RPG.folk[STAND[q.k][1]],{t});c.restore();rr(q.x-50,q.y-26,100,26,4,'#a96c3e');rr(q.x-54,q.y-31,108,8,3,'#c98a56');for(const k of[-48,44])rr(q.x+k,q.y-96,4,70,1,'#6d4433');for(let i=0;i<6;i++){c.fillStyle=i%2?'#fffdf8':STAND[q.k][3];c.beginPath();c.moveTo(q.x-56+i*18.700,q.y-108);c.lineTo(q.x-37.300+i*18.700,q.y-108);c.lineTo(q.x-37.300+i*18.700,q.y-90);c.arc(q.x-46.600+i*18.700,q.y-90,9.300,0,Math.PI);c.fill()}
    [['#e5533b',-32],['#4f97e0',-14],['#e79a1c',24]].forEach(z=>{rr(q.x+z[1]-2,q.y-46,4,6,1,'#a96c3e');el(q.x+z[1],q.y-36,6,6,z[0]);el(q.x+z[1]-2,q.y-38,1.800,1.800,'#fff')})}
  for(const l of W.lamps)if(inv(l.x-60,700)){
    rr(l.x-3.500,l.y-120,7,120,3,'#12383e');rr(l.x-12,l.y-8,24,8,3,'#12383e');if(l.st==2)glow(l.x,l.y-134,110,.85);rr(l.x-11,l.y-150,22,28,5,l.st==2?'#ffd25e':l.st==3?'#8b7f62':'#4b5f63');poly('#12383e',l.x-15,l.y-149,l.x,l.y-163,l.x+15,l.y-149);
    if(l.st==1){rr(l.a+95,l.y-LH-76,l.q?.seq?355:300,5,2,'#6d4433');l.hang.forEach((h,i)=>{if(h.bad>0)h.bad-=1/60;lantern(h.x+(h.bad>0?Math.sin(t*60)*4:0),h.y,h.n?'#23803c':h.bad>0?'#c4311b':COL[i],h.n||LET[i],h.off,t,i)})}
    if(l.st<2&&W.must)fog(l.gate,l.y,t);
  }
  for(const s of W.solids){if(s.gone>0||!inv(s.x,s.w))continue;
    if(s.k=='ground'){c.fillStyle=body;c.beginPath();c.roundRect(s.x,s.y,s.w,s.h,[10,10,0,0]);c.fill();c.fillStyle=body2;for(let x=Math.ceil(s.x/70)*70;x<s.x+s.w-30;x+=70)c.fillRect(x+8,s.y+34+((x/70)%3+3)%3*16,22,7);rr(s.x,s.y,s.w,13,[10,10,5,5],top)}
    else if(s.k=='crate'){rr(s.x+1,s.y+1,38,39,5,'#c98a56');rr(s.x+6,s.y+6,28,29,3,'#a96c3e');ln('#dda56f',4,s.x+9,s.y+32,s.x+31,s.y+9);if(s.hp<2)ln('#5b3626',2,s.x+12,s.y+4,s.x+20,s.y+18,s.x+15,s.y+34)}
    else if(s.k=='spring'){const q=s.sq*8;rr(s.x+17,s.y+4+q,12,s.h-4-q,3,'#fff6e8');c.fillStyle='#d8432c';c.beginPath();c.ellipse(s.x+23,s.y+9+q,25,12,0,Math.PI,0);c.fill();el(s.x+13,s.y+3+q,3.500,2.500,'#fff6e8');el(s.x+29,s.y+2+q,4,2.700,'#fff6e8')}
    else{const j=s.k=='crumble'&&s.t>0?Math.sin(t*60)*2:0;rr(s.x+j,s.y,s.w,14,7,s.k=='crumble'?'#d9a67a':s.k=='move'?'#d8513b':'#8a5a3c');rr(s.x+j,s.y,s.w,6,[7,7,2,2],s.k=='crumble'?'#ffeccf':s.k=='move'?'#ffd25e':top)}}
  for(const h of W.chests)if(inv(h.x-30,60)&&!(h.inn&&!h.inn.gone)){if(!h.open)glow(h.x,h.y-14,34,.5);rr(h.x-17,h.y-16,34,16,3,'#a8643c');rr(h.x-17,h.y-16,34,4,2,'#f2c24b');if(h.open)rr(h.x-17,h.y-34,34,9,[8,8,2,2],'#8a4f2e');else{rr(h.x-17,h.y-28,34,13,[9,9,2,2],'#c07a4a');rr(h.x-4,h.y-20,8,9,2,'#f2c24b')}}
  for(const g of W.cages)if(inv(g.x-40,80)){const j=g.j>0?Math.sin(t*70)*3:0;c.save();c.translate(g.x+j,g.y);if(!g.free||g.free<1.500){if(g.free)c.globalAlpha=Math.max(0,1-g.free/1.500);c.save();c.translate(g.free?g.free*70:0,0);person({...RPG.folk[['Marta','Pip','Bram'][Math.abs(Math.round(g.x))%3]]},{t,mv:g.free,run:t*200});c.restore()}
    if(!g.free){for(let i=-2;i<=2;i++)ln('#3a3f58',4,i*11,0,i*11,-70);rr(-27,-76,54,8,3,'#2b2f45');rr(-27,-5,54,7,3,'#2b2f45')}c.restore()}
  for(const s of W.sparks)if(!s.got&&inv(s.x,1)){const y=s.y+(s.vx==null?Math.sin(t*4+s.x)*2:0);if(s.heart){el(s.x-4,y-3,5,5,'#ff6a5c');el(s.x+4,y-3,5,5,'#ff6a5c');poly('#ff6a5c',s.x-9,y-1,s.x+9,y-1,s.x,y+9)}else{const w=Math.abs(Math.cos(t*4+s.x*.05));el(s.x,y,2+5.500*w,7.500,'#e79a1c');el(s.x,y,1+4*w,5.500,'#ffd25e')}}
  for(const a of W.acorns)if(!a.got&&inv(a.x,1))acorn(a.x,a.y,t);
  for(const p of W.puz)if(inv(p.a,700)){if(!p.done)rr(p.gate-6,p.y-190,12,190,3,'#5a6478');p.at.forEach((x,i)=>{if(p.k=='bell'){rr(x-18,p.y-74,3,74,1,'#7a4a2c');rr(x+15,p.y-74,3,74,1,'#7a4a2c');poly('#e8b23a',x-14,p.y-32,x-8,p.y-66,x+8,p.y-66,x+14,p.y-32);if(p.clue&&!p.done){c.fillStyle='#fffdf8';c.font='800 15px Nunito,sans-serif';c.textAlign='center';c.fillText(p.lab[i],x,p.y-84)}}else{ln('#5a4030',4,x,p.y,x+(p.n%2?8:-8),p.y-34);rr(x-8,p.y-110,16,22,4,p.done||p.lit?.[i]?'#ffd25e':'#4b5f63')}})}
  for(const q of W.eyes)if(inv(q.x,1)){glow(q.x,q.y,40,q.on?.2:.7);poly('#7fe0ff',q.x,q.y-18,q.x+11,q.y,q.x,q.y+18,q.x-11,q.y)}for(const q of W.rings)if(inv(q.x,1))arc('#ffcf4a',5,q.x,q.y,16,0,7);
  for(const q of W.bombs){el(q.x,q.y-8,9,9,'#2f3a5a');el(q.x,q.y-18,3,3,'#ffd25e')}for(const q of W.booms){c.save();c.translate(q.x,q.y);c.rotate(t*20);ln('#c98a3f',5,-13,6,0,-5,13,6);c.restore()}if(W.bait)glow(W.bait.x,W.bait.y-12,50,.9);if(W.line)ln('#5fae4a',3,W.fox.x,W.fox.y-34,W.line.x,W.line.y);if(W.fox.guard>0)arc('#cfe6ff',4,W.fox.x+W.fox.face*8,W.fox.y-28,30,0,7);
  for(const e of W.foes)if(!e.dead&&inv(e.x-40,80)){foeArt(e,t);if(e.ward>0)arc('#cfe6ff',3,e.x,e.y-20*e.sc,28*e.sc,0,7);if(e.stag>0)for(let i=0;i<3;i++)el(e.x+Math.cos(t*5+i*2.1)*17,e.y-46*e.sc,3,3,'#ffe08a')}
  const b=W.boss;if(b&&inv(b.a,1000)){
    if(b.st!='wait'&&b.st!='calm'){fog(b.l-34,b.y,t);fog(b.r+34,b.y,t)}
    if(b.st=='ask'){rr(b.a+120,b.y-LH-76,270,5,2,'#6d4433');b.hang.forEach((h,i)=>lantern(h.x,h.y,COL[i],LET[i],h.off,t,i))}
    if(b.st!='gone'){c.save();c.translate(b.x+(b.st=='warn'||b.hit>0?Math.sin(t*70)*3:0),b.by);c.scale(b.d*(1-b.calm*.35),1-b.calm*.35);if(b.stun>0)c.rotate(Math.sin(t*3)*.05);bossArt(b.id,t,b);c.restore();
      if(b.hit>0){c.globalAlpha=.3;el(b.x,b.by-50,50,50,'#fff');c.globalAlpha=1}
      if(b.st=='ask'){c.globalAlpha=.35+.1*Math.sin(t*5);el(b.x,b.by-52,78,78,'#8fb8ff');c.globalAlpha=1;arc('#dce9ff',4,b.x,b.by-52,78,0,7)}
      if(b.stun>0)for(let i=0;i<4;i++)el(b.x+Math.cos(t*4+i*1.570)*42,b.by-122+Math.sin(t*4+i*1.570)*9,4.500,4.500,'#ffe08a')}}
  for(const s of W.balls){if(s.wave){c.fillStyle='rgba(255,240,200,.85)';c.beginPath();c.ellipse(s.x,s.floor,s.r*1.300,22,0,Math.PI,0);c.fill();continue}if(s.wait>0){c.fillStyle='rgba(216,67,44,.35)';c.fillRect(s.x-9,s.floor-300,18,300);continue}el(s.x,s.y,s.r+4,s.r+4,'rgba(43,47,85,.35)');el(s.x,s.y,s.r,s.r,s.col||'#3a3f70');el(s.x-3,s.y-3,3,3,'#ffffff77')}
  for(const s of W.shots){glow(s.x,s.y,s.pet?18:38,.9);el(s.x,s.y,s.pet?4:8,s.pet?4:7,s.col||'#fff6d8')}
  if(W.ring>0){arc('rgba(190,235,250,'+W.ring*2+')',9,f.x,f.y-24,130*(1-W.ring*2)+10,0,7)}
  if(W.bolt>0)for(const e of W.bolts){ln('#fff6c0',5,e[0],e[1]-420,e[0]+14,e[1]-240,e[0]-12,e[1]-170,e[0],e[1])}
  glow(f.x,f.y-26,90,.25+.25*(1-lit));const pt=W.pet;pet(R().p,pt.x,pt.y,pt.face,t,pt.mv);hero(f,t);
  if(W.guard>=1&&R().p=='p3')arc('rgba(143,200,130,.7)',3,f.x,f.y-28,40,0,7);
  for(const q of W.bits){c.globalAlpha=Math.max(0,Math.min(1,q.l*2));el(q.x,q.y,q.r,q.r,q.c)}c.globalAlpha=1;
  c.textAlign='center';c.lineJoin='round';for(const q of W.txt){c.globalAlpha=Math.min(1,q.l*2.500);c.font=`800 ${q.z}px Nunito,sans-serif`;c.lineWidth=4;c.strokeStyle='#12283acc';c.strokeText(q.s,q.x,q.y);c.fillStyle=q.c;c.fillText(q.s,q.x,q.y)}c.globalAlpha=1;
  c.restore();
  if(lit<1){const x=f.x-cam.x,y=gy-cam.y+f.y-24,v=c.createRadialGradient(x,y,90,x,y,360);v.addColorStop(0,'rgba(14,20,52,0)');v.addColorStop(1,`rgba(14,20,52,${.42*(1-lit)})`);c.fillStyle=v;c.fillRect(0,0,vw,vh)}
  if(W.flash>0){c.fillStyle=`rgba(216,67,44,${W.flash*.5})`;c.fillRect(0,0,vw,vh)}
}
const mix2=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function fog(x,y,t){for(let i=0;i<8;i++)el(x+Math.sin(t*1.5+i*1.7)*7,y-14-i*27,23,21,i%2?'rgba(43,47,85,.85)':'rgba(70,76,128,.8)')}
/* ---------- fighting ---------- */
const puff=(x,y,n,col,s=130)=>{for(let i=0;i<n;i++){const a=Math.random()*7;W.bits.push({x,y,vx:Math.cos(a)*s*Math.random(),vy:Math.sin(a)*s*Math.random()-60,l:.4+Math.random()*.5,r:2+Math.random()*3,c:col})}};
const say=(x,y,s,col='#fff',l=.8,z=17)=>W.txt.push({x,y,s:String(s),c:col,l,z});
const drop=(x,y,n,heart)=>{for(let i=0;i<n;i++)W.sparks.push({x,y:y-12,vx:(Math.random()-.5)*220,vy:-180-Math.random()*160,floor:y-9,v:1});if(heart)W.sparks.push({x,y:y-14,vx:0,vy:-220,floor:y-11,heart:1})};
const foeHit=()=>Math.max(1,8+W.L*2.6);
function hurt(raw,from=0,src=null,kind=''){
  if(api.kid())raw*=.6;raw*=W.st.soft||1;
  const f=W.fox;if(f.safe>0||f.roll>0||W.over)return;
  if(f.guard>0&&(!from||f.face==-from)&&W.stm>0){
    if(f.guard<W.st.win){ // perfect
      f.safe=.35;W.stop=.09;W.stm=Math.min(W.st.st,W.stm+20);W.mp=Math.min(100,W.mp+12);if(has('g3'))W.rip=3;bump('perfect');say(f.x,f.y-76,'Perfect guard!','#ffe08a',1.1,21);puff(f.x+f.face*18,f.y-28,18,'#fff3c4',240);api.fx('block');api.fx('crit');
      if(kind=='ball')send(src);else if(src&&src==W.boss){if(!(src.stun>0)){src.po=(src.po||0)+(RPG.bossRule[src.id].trick=='guard'?90:45);if(src.po>=150)topple(src)}}else if(src){src.po=0;src.stag=2.5;src.s='go';src.kx=-from*160;say(src.x,src.y-60,'Off balance!','#ffe08a',1,17)}hud();return}
    W.stm-=W.st.arm=='a1'?12:24;W.rest=.7;f.safe=.4;const all=W.st.arm=='a5';raw=all?0:raw*.22;say(f.x,f.y-70,'Guarded','#cfe0ff',.7,15);api.fx('block');if(W.stm<=0){W.stm=0;f.guard=0;tired()}if(!raw){hud();return}
  }
  if(R().p=='p3'&&W.guard>=1){W.guard=0;f.safe=.7;say(f.x,f.y-70,'Blocked','#a8dc98');api.fx('block');return}
  const d=Math.round(Math.max(raw*.35,raw-W.st.def*.8)*(.9+Math.random()*.2));W.hp-=d;W.hits++;f.safe=1;f.ouch=.35;f.atk=0;W.shake=.25;W.flash=.5;if(from&&W.st.arm!='a5')f.vx=from*260;if(src&&kind!='ball'&&src!=W.boss){if(W.st.arm=='a3')src.po+=30;if(W.st.ael=='fire')src.burn=3;if(W.st.ael=='frost')src.ice=1}
  say(f.x,f.y-66,'−'+d,'#ff8a74',.8,18);api.fx('hurt');if(W.hp<=0){if(has('g5')&&!W.wind){W.wind=1;W.hp=W.st.hp*.3;f.safe=1.6;say(f.x,f.y-92,'Second wind!','#a8f0b0',1.4,21);puff(f.x,f.y-26,30,'#a8f0b0',260)}else rest()}hud();
}
// which way each kind of damage goes. Finding out writes it in the field guide
function learn(k,t){const n=R().know;(n[k]??={})[t]=1}
function toll(e,boss,o){
  const T=boss?RPG.bossRule[e.id].w:RPG.foe[e.k].w,t=o.type||W.st.type,ph=['slash','pierce','crush'].includes(t);let m=o.type=='blast'?(e.k=='golem'?1.9:1):T[t]??1,lab='';
  if(boss&&e.id=='garden'&&ph)m=t==e.last?.45:1.25;
  if(o.type!='blast'&&!(boss&&e.id=='garden'))learn(boss?e.id:e.k,t);
  if(m>=1.3)lab='Weak!';else if(m<=.7)lab=boss&&e.id=='garden'?'Hardened':'Resists';
  if(!boss){
    const f=W.fox,front=Math.sign(f.x-e.x)==e.d;
    if(e.k=='boar'&&front&&!(e.stag>0)&&ph&&t!='crush'&&!o.any){m*=.4;lab='Thorns'}
    if(!front&&!o.any&&ph&&(W.bait||R().a=='a2')){m*=W.bait?1.6:1.4;lab='From behind'}
    if(e.ward>0){if(o.any||!ph||o.type=='blast'||W.st.el=='light'){e.ward=0;lab='Bubble popped';W.mp=Math.min(100,W.mp+10)}else{e.ward-=.26;m*=.12;lab=e.ward>0?'Warded':'Bubble popped'}}
    if(!e.elite&&W.foes.some(q=>q.elite&&!q.dead&&!(q.stag>0)&&Math.abs(q.x-e.x)<190&&Math.abs(q.gy-e.gy)<90)){m*=.55;lab=lab||'Captain guards'}
  }
  return[m,lab];
}
function strike(e,mult,boss,kx=0,o={}){ // the hero, a friend or a gadget hits something
  if(!boss&&e.dead)return;const S=W.st,own=!o.type&&!o.pet,[m,lab]=toll(e,boss,o),off=boss?e.stun>0:e.stag>0;
  let x=mult*m*(off?(boss?2:1.7)*(has('b4')?1.35:1):boss?.85:1);if(own&&W.rip>0){x*=2.5;W.rip=0;say(e.x,(boss?e.by-140:e.y-66),'Riposte!','#ffd25e',1,20)}
  if(boss&&e.wall>0){x*=.4;if(Math.random()<.4)say(e.x+30,e.by-90,'Shielded','#9cc8f5',.7,14)}
  const cr=Math.random()<S.crit, d=Math.max(1,Math.round(S.atk*(W.pep>0?1.5:1)*x*(cr?1.8:1)*(.92+Math.random()*.16)));
  e.hp-=d;W.stop=cr||o.big?.07:.035;if(S.steal)W.hp=Math.min(S.hp,W.hp+d*S.steal);
  const y=boss?e.by-110:e.y-44*e.sc,hy=boss?e.by-50:e.y-18;say(e.x+(Math.random()-.5)*20,y,d,cr?'#ffd25e':m<=.7?'#b9c4cc':'#fff',.7,cr||m>=1.3?24:m<=.7?14:17);if(lab)say(e.x,y-22,lab,m>=1.3||lab=='Bubble popped'||lab=='From behind'?'#a8f0b0':'#cfd8de',.8,14);
  puff(e.x-kx*8,hy,cr?12:6,'#ffe9b8',190);api.fx(m<=.5&&lab?'block':cr?'crit':'hit');
  // the gem in your weapon
  if(own&&S.el){const em=(boss?RPG.bossRule[e.id].w:RPG.foe[e.k].w)[S.el]??1,ed=Math.max(1,Math.round(S.atk*S.elp*mult*em)),gc=RPG.gems[S.el][1];learn(boss?e.id:e.k,S.el);e.hp-=ed;say(e.x+16,y+10,ed,gc,.7,em>=1.3?19:13);puff(e.x,hy,4,gc,120);
    if(S.el=='fire')e.burn=3;if(S.el=='frost'){e.chill=(e.chill||0)+1;if(!boss&&e.chill>=3){e.chill=0;e.ice=1.7;api.fx('frost')}}if(S.el=='light')W.mp=Math.min(100,W.mp+2);
    if(S.el=='storm'){const q=W.foes.find(q=>q!=e&&!q.dead&&Math.abs(q.x-e.x)<150&&Math.abs(q.y-e.y)<90);if(q){W.bolt=.14;W.bolts=[[q.x,q.y]];hitRaw(q,Math.round(ed*1.5),gc)}}}
  // losing balance
  const po=(o.po??(own?S.po*mult:8))*(m>=1.3?1.5:m<=.5?.5:1);
  if(boss){e.hit=.12;if(!(e.stun>0)){e.po=(e.po||0)+po*.8+(o.type=='frost'&&e.id=='hearth'?45:0);if(e.po>=150)topple(e)}return}
  e.hurt=.14;if(!(e.stag>0)){e.po+=po;if(e.po>=RPG.foe[e.k].po*(e.elite?1.5:1)){e.po=0;e.stag=2.3;e.s='go';e.c=1;say(e.x,y-40,'Off balance!','#ffe08a',1,18);api.fx('block')}}
  if(e.k!='golem'){e.kx=kx*(cr||o.big?330:e.stag>0?120:210);if(e.s!='act'&&!(e.stag>0)){e.s='go';e.c=.6}}
  if(e.hp<=0)fell(e);
}
function hitRaw(e,d,c){if(e.dead)return;e.hp-=d;e.hurt=.1;say(e.x,e.y-50*e.sc,d,c,.6,13);if(e.hp<=0)fell(e)}
function topple(b,t=3.2){b.po=0;b.stun=t;b.st='idle';b.t=-t+.4;b.by=b.y;W.shake=.35;W.balls=W.balls.filter(q=>q.wave);say(b.x,b.by-130,'Off balance!','#ffe08a',1.6,23);puff(b.x,b.by-60,26,'#ffe08a',260);api.fx('slam')}
function fell(e){
  e.dead=1;const n=e.elite?3:1;bump('kills');bump(e.k);gainXp((6+W.L*3)*n*W.st.xp);W.kills++;drop(e.x,e.gy,Math.min(9,2+n*2),Math.random()<(W.st.arm=='a7'&&e.stag>0?.8:.14*n));puff(e.x,e.y-16,18,RPG.tint[W.id][1],220);
  if(e.elite){bump('captain');find(e.x,e.gy-60,1)}else if(e.k=='golem'&&Math.random()<.4)ore(e.x,e.gy-60,1);hud();
}
function ore(x,y,n){R().ore+=n;W.loot.ore+=n;say(x,y,`+${n} star iron`,'#bfe0ff',1.5,17);api.fx('chest')}
function find(x,y,t){const k=['fire','frost','storm','light'][Math.floor(Math.random()*4)],b=R().gem;(b[k]??=[0,0,0])[t-1]++;W.loot.gems.push([k,t]);say(x,y,RPG.gems[k][0]+(t>1?' '+t:''),RPG.gems[k][1],1.8,19);puff(x,y+20,20,RPG.gems[k][1],200);api.fx('acorn');bump('gems')}
const tired=()=>{const f=W.fox;if(!(f.puffed>0)){f.puffed=.8;say(f.x,f.y-72,'Out of breath','#cfe0ff',.8,14)}};
function pay(n){if(W.stm<n*.6){tired();return false}W.stm=Math.max(0,W.stm-n);W.rest=.45;return true}
function swing(){const f=W.fox;if(f.atk>0||f.roll>0||f.slam||W.over||!pay(W.st.cost))return;f.guard=0;f.heavy=0;f.combo=f.chain>0?(f.combo+1)%3:0;f.atkT=W.st.sp*(f.combo==2?1.25:1);f.atk=f.atkT;f.done=new Set();f.chain=0;if(f.on)f.vx=f.face*(f.combo==2?190:110);api.fx('swing')}
function heavy(){const f=W.fox;if(f.roll>0||W.over||!pay(W.st.cost*2))return;f.heavy=1;f.combo=2;f.atkT=W.st.sp*1.5;f.atk=f.atkT;f.done=new Set();f.chain=0;if(f.on)f.vx=f.face*250;W.shake=.12;puff(f.x+f.face*20,f.y-26,14,'#ffe08a',200);api.fx('crit')}
function send(q){const f=W.fox;q.l=0;const b=W.boss,to=q.by&&!q.by.dead?q.by:null,tx=to?to.x-q.x:b&&b.st!='wait'?b.x-q.x:f.face*200,ty=to?to.y-20-q.y:b&&b.st!='wait'?b.by-55-q.y:0,m=Math.hypot(tx,ty)||1;W.shots.push({x:q.x,y:q.y,vx:tx/m*430,vy:ty/m*430,l:1.6,m:1.5,hit:new Set(),col:'#c9a0ff',o:{type:'light',any:1,po:26,ret:1}});say(q.x,q.y-20,'Returned!','#d9c0ff',.9,17);W.mp=Math.min(100,W.mp+6);bump('returned');api.fx('block')}
function hitting(){
  const f=W.fox,e=1-f.atk/f.atkT;if(e<.25||e>.8)return;const wh=f.heavy&&has('b5'),m=f.heavy?2.3:f.combo==2?(has('b1')?2.1:1.5):1,r=W.st.rng+(f.combo==2?8:0)+(wh?26:0),x0=f.face>0&&!wh?f.x-10:f.x-r,x1=f.face>0||wh?f.x+r:f.x+10,O=f.heavy?{po:W.st.po*4,big:1}:{},inb=(x,y,w,h)=>x+w>x0&&x-w<x1&&y>f.y-74&&y-h<f.y+12;
  for(const q of W.foes)if(!q.dead&&!f.done.has(q)&&inb(q.x,q.y,17*q.sc,34*q.sc)){f.done.add(q);strike(q,m,0,Math.sign(q.x-f.x)||f.face,O);W.mp=Math.min(100,W.mp+W.st.mp);hud()}
  const b=W.boss;if(b&&!f.done.has(b)&&inb(b.x,b.by,44,110)&&!['wait','calm','gone'].includes(b.st)){f.done.add(b);if(b.st=='ask'){say(b.x,b.by-120,'Shielded','#cfe0ff');api.fx('block')}else{strike(b,m,1,f.face,O);W.mp=Math.min(100,W.mp+W.st.mp);hud()}}
  for(const q of W.balls)if(!q.wave&&!(q.wait>0)&&q.l>0&&inb(q.x,q.y+q.r,q.r+8,q.r*2+16))send(q);
  for(const p of W.puz)if(!p.done&&!f.done.has(p)){let n=-1;const far=i=>Math.abs(p.at[i]-f.x-f.face*18);p.at.forEach((x,i)=>{if(inb(x,p.y,18,70)&&(n<0||far(i)<far(n)))n=i});if(n>=0){f.done.add(p);poke(p,n)}} // one swing, one bell: the closest
  for(const g of W.cages)if(!g.free&&!f.done.has(g)&&inb(g.x,g.y,24,70)){f.done.add(g);g.hp--;g.j=.2;puff(g.x,g.y-40,6,'#7a80a0');api.fx('wood');if(g.hp<=0){g.free=.01;bump('cages');say(g.x,g.y-86,'Thank you!','#ffe08a',1.4,18);W.coins+=10+W.L*4;gainXp(10+W.L*3);api.fx('free');hud()}}
  for(const s of W.solids)if(s.k=='crate'&&!s.gone&&!f.done.has(s)&&inb(s.x+s.w/2,s.y+s.h,s.w/2,s.h)){f.done.add(s);if(s.rock&&W.st.type!='crush'){say(s.x+s.w/2,s.y-12,'Solid rock','#cfd8de',.8,15);puff(s.x+s.w/2,s.y+30,4,'#c9c4bc');api.fx('block');continue}s.hp-=f.heavy?2:1;puff(s.x+20,s.y+20,7,'#c98a56');api.fx('wood');if(s.hp<=0)smash(s)}
}
function cast(){
  const r=R(),q=RPG.spells[r.sp]||RPG.spells[0],f=W.fox;if(W.over)return;const e=gem2(),need=(e?20:q[1])*W.st.cast;if(W.mp<need){say(f.x,f.y-72,'Low magic. Land hits to refill','#bcd9f5',1.3,16);return}if(e){W.mp-=need;const m=Math.hypot(e.x-f.x,e.y-f.y+30)||1;f.face=Math.sign(e.x-f.x)||f.face;W.shots.push({x:f.x,y:f.y-30,vx:(e.x-f.x)/m*430,vy:(e.y-f.y+30)/m*430,l:1.2,m:1.6*W.st.spell,hit:new Set(),o:{type:'light',po:16}});api.fx('magic');hud();return}
  if(r.sp==1&&W.hp>=W.st.hp)return;W.mp-=q[1]*W.st.cast;
  if(r.sp==1){W.hp=Math.min(W.st.hp,W.hp+W.st.hp*.34);puff(f.x,f.y-30,26,'#a8f0c0',200);say(f.x,f.y-72,'Healed','#a8f0c0');api.fx('heart')}
  else if(r.sp==2){W.ring=.5;for(const e of W.foes)if(!e.dead&&Math.abs(e.x-f.x)<140&&Math.abs(e.y-f.y)<130){strike(e,1.3*W.st.spell,0,0,{type:'frost',po:20});e.ice=2.2}bossMagic(1.3*W.st.spell,150,{type:'frost',po:30});api.fx('frost')}
  else if(r.sp==3){W.bolt=.25;W.bolts=[];W.shake=.3;for(const e of W.foes)if(!e.dead&&e.x>W.cam.x&&e.x<W.cam.x+vw){W.bolts.push([e.x,e.y]);strike(e,2.1*W.st.spell,0,0,{type:'storm',po:30})}if(bossMagic(2.1*W.st.spell,600,{type:'storm',po:30}))W.bolts.push([W.boss.x,W.boss.by]);api.fx('thunder')}
  else{W.shots.push({x:f.x+f.face*20,y:f.y-30,vx:f.face*430,l:1,m:1.6*W.st.spell,hit:new Set(),o:{type:'light',po:16}});api.fx('magic')}
  hud();
}
function bossMagic(m,d,o={type:'light'}){const b=W.boss;if(!b||['wait','calm','gone','ask'].includes(b.st)||Math.abs(b.x-W.fox.x)>d)return 0;strike(b,m,1,0,o);if(o.ret&&RPG.bossRule[b.id].trick=='return'&&!(b.stun>0)&&(b.po+=48)>=150)topple(b);return 1}
function defend(){ // one button: roll while moving, guard while still, crash down from the air
  const f=W.fox;if(W.over)return;if(!f.on&&f.coy<=0){if(has('g4')&&!f.slam&&pay(18)){f.slam=1;f.vy=760;f.vx=0;f.atk=0;api.fx('swing')}else roll();return}
  if(key.l||key.r)return roll();if(W.stm<8)return tired();f.guard=.001;f.atk=0;api.fx('jump')}
function roll(){const f=W.fox;if(f.roll>0||f.cool>0||W.over||!pay(W.st.arm=='a0'?11:22))return;f.guard=0;f.roll=.38;f.cool=.75;f.atk=0;f.rd=key.l?-1:key.r?1:f.face;f.face=f.rd;api.fx('roll')}
// down on the trail: rest at the last lamp for nothing, or answer one to carry on from the very spot
function pop(q,then){ // a question on an ordinary card
  const p=$('qmsg'),t0=performance.now();p.innerHTML=`<h2 style="overflow-wrap:anywhere">${esc(q.q)}</h2><div class="aqo">${q.opts.map((o,i)=>`<button data-o="${i}">${esc(o)}</button>`).join('')}</div>`;p.hidden=false;W.hold=1;release();$('say').textContent=q.q;
  p.querySelectorAll('[data-o]').forEach(b=>b.onclick=e=>{e.stopPropagation();const ok=q.opts[+b.dataset.o]===q.right,ms=performance.now()-t0;api.record(q.src,ok,ms);if(ok){W.good++;bump('right')}W.asks++;W.row=ok?(W.row||0)+1:0;panel(`${api.verdict(ok)}${ok?'':`<p style="font-weight:800">The right answer is: ${esc(q.right)}</p>`}<p>${esc(q.why)}</p>${api.bmw(q.src)}`,()=>then(ok),ok?'Get up':'Next');if(api.guessing(ok)&&!ok)api.cool(p.querySelector('.big'))})}
function rest(){
  if((W.ups||0)>2)return lampRest();const f=W.fox;W.hp=0;hud();
  panel(`<h2>Down you go</h2><p>Answer one question and get up right here with full health, or rest and start again from the last lamp.</p><button class="big" id="qup" style="margin-bottom:10px">Answer one to get up</button>`,lampRest,'Rest at the last lamp');$('qmsg').querySelector(':scope>.big:last-child').className='plain big2';
  $('qup').onclick=e=>{e.stopPropagation();W.ups=(W.ups||0)+1;pop(deal(),ok=>{if(!ok)return lampRest();W.hp=W.st.hp;W.stm=W.st.st;W.balls=[];if(f.y>300)back(W.ok);f.safe=2.500;f.vx=0;puff(f.x,f.y-30,40,'#ffe08a',260);say(f.x,f.y-80,'Back on your feet!','#a8f0b0',1.500,20);api.fx('level');hud()})}
}
function lampRest(){
  W.last=W.fox.x;W.hp=W.st.hp;W.rests++;back(W.home);W.balls=[];W.shots=[];const b=W.boss;if(b&&!['calm','gone'].includes(b.st)&&b.st!='wait'){b.st='wait';b.hang=[];b.x=b.a+500;b.wall=0;b.offer=0;b.by=b.y;b.hp=Math.min(b.max,b.hp+b.max*.15);ask(null)}
  W.foes.forEach(e=>{if(!e.dead){e.hp=e.max;e.po=e.stag=e.burn=0}});W.stm=W.st.st;const near=W.foes.filter(e=>!e.dead&&Math.abs(e.x-W.last)<500)[0],hint=b&&b.met&&b.st!='calm'?RPG.bossRule[b.id].tip:near?RPG.foe[near.k].tip:'';if(b&&b.met)R().know[b.id+'*']=1;else if(near)R().know[near.k+'*']=1;
  panel(`<h2>A rest by the lamp</h2><p>${esc(R().name)} catches a breath. Your health is full again, and you keep every coin and everything you've learned.</p>${hint?`<p style="font-weight:800">Wren says: ${esc(hint)}</p>`:''}`,()=>{});
}
function back(p){const f=W.fox;f.x=p.x;f.y=p.y;f.vx=f.vy=0;f.safe=1.6;f.roll=f.atk=f.guard=f.slam=0;f.hook=null;W.bait=null;W.solids.forEach(s=>{if(s.k=='crumble'){s.gone=0;s.t=0}})}

/* ---------- gadgets and puzzles ---------- */
function smash(s){s.gone=1e9;const x=s.x+s.w/2;W.shake=.2;puff(x,s.y+s.h/2,s.rock?26:12,s.rock?'#b8b2aa':'#c98a56',220);api.fx(s.rock?'slam':'wood');if(!s.rock)drop(x,s.y+s.h-2,2)}
const gem2=()=>W.eyes.find(q=>!q.on&&Math.abs(q.x+60-W.fox.x)<230&&Math.abs(q.y+150-W.fox.y)<230),loop=()=>W.rings.find(q=>!q.h.open&&Math.abs(q.x+20-W.fox.x)<200&&W.fox.y>q.y-60&&W.fox.y<q.y+260),stone=()=>W.solids.find(q=>q.rock&&!q.gone&&Math.abs(q.x+37-W.fox.x)<130&&Math.abs(q.y+62-W.fox.y)<120);
const inHand=()=>{const h=R(),own=k=>h.tools.includes(k);return own('hook')&&loop()?'hook':own('boom')&&gem2()?'boom':own('bomb')&&stone()?'bomb':h.tool};
function gadget(){
  const f=W.fox,k=inHand();if(!k||W.over)return;if(W.tcd>0){say(f.x,f.y-72,'Not ready yet','#cfe0ff',.6,14);return}
  if(k=='bomb')W.bombs.push({x:f.x+f.face*14,y:f.y-34,vx:f.face*190+f.vx*.4,vy:-300,t:1.15,floor:0});
  if(k=='boom'){const T=[...W.eyes.filter(e=>!e.on&&Math.hypot(e.x-f.x,e.y-f.y)<360),...W.foes.filter(e=>!e.dead&&Math.abs(e.x-f.x)<300&&Math.abs(e.y-f.y)<150&&(e.x-f.x)*f.face>-20)];W.booms.push({x:f.x,y:f.y-28,vx:f.face,t:0,to:T[0],hit:new Set(),x0:f.x+f.face*230,y0:f.y-28})}
  if(k=='hook'){const g=loop()||W.rings.filter(q=>Math.hypot(q.x-f.x,q.y-f.y+20)<290).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0],e=W.foes.filter(e=>!e.dead&&(e.x-f.x)*f.face>0&&Math.abs(e.x-f.x)<250&&Math.abs(e.y-f.y)<90).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];
    if(g){f.hook=g;f.on=null;f.atk=0}else if(e){W.line={x:e.x,y:e.y-18,t:.25};if(e.k=='golem'){say(e.x,e.y-70,'Too heavy','#cfd8de',.8,15);f.vx=Math.sign(e.x-f.x)*420}else{strike(e,.4,0,0,{type:'pierce',any:1,po:24});e.x=f.x+f.face*44;e.a=Math.min(e.a,e.x);e.b=Math.max(e.b,e.x)}}else{W.line={x:f.x+f.face*120,y:f.y-90,t:.2};say(f.x,f.y-72,'Nothing to grab','#cfe0ff',.7,14);return}}
  if(k=='bait')W.bait={x:f.x+f.face*60,y:f.y,t:6};
  W.tcd=RPG.tools[k][1]*(has('l3')?.67:1);api.fx(k=='bait'?'magic':k=='hook'?'roll':'throw');
}
function blast(q){
  W.shake=.35;puff(q.x,q.y-10,46,'#ffb347',360);puff(q.x,q.y-10,20,'#fff3c4',220);api.fx('thunder');
  for(const e of W.foes)if(!e.dead&&Math.hypot(e.x-q.x,e.y-20-q.y)<105)strike(e,1.7,0,Math.sign(e.x-q.x)||1,{type:'blast',any:1,po:70,big:1});
  for(const s of W.solids)if(s.k=='crate'&&!s.gone&&Math.abs(s.x+s.w/2-q.x)<105&&Math.abs(s.y+s.h/2-q.y)<100)smash(s);
  const b=W.boss;if(b&&!['wait','calm','gone','ask'].includes(b.st)&&Math.abs(b.x-q.x)<120){strike(b,1.5,1,0,{type:'blast',po:40,big:1});if(b.id=='market'&&(b.st=='warn'||b.st=='act')&&b.p=='lob'){say(b.x,b.by-150,'Gulp!','#ffe08a',1.4,24);topple(b,4.2)}}
}
function flyers(dt){
  const f=W.fox;W.tcd-=dt;W.rip-=dt;if(W.line&&(W.line.t-=dt)<0)W.line=null;if(W.bait&&(W.bait.t-=dt)<0)W.bait=null;
  for(const q of W.bombs){q.t-=dt;q.vy+=900*dt;q.x+=q.vx*dt;let ny=q.y+q.vy*dt;for(const s of W.solids)if(!s.gone&&s.k!='spring'&&q.x>s.x&&q.x<s.x+s.w&&q.y<=s.y+2&&ny>=s.y){ny=s.y;q.vy*=-.35;q.vx*=.5}q.y=ny;const b=W.boss;if(b&&b.id=='market'&&b.st!='wait'&&Math.abs(b.x-q.x)<46&&q.t<.9)q.t=Math.min(q.t,.02);if(q.t<=0)blast(q)}W.bombs=W.bombs.filter(q=>q.t>0);
  for(const q of W.booms){q.t+=dt;const tx=q.t<.55?(q.to?q.to.x:q.x0):f.x,ty=q.t<.55?(q.to?q.to.y-(q.to.k?20:0):q.y0):f.y-28,m=Math.hypot(tx-q.x,ty-q.y)||1;q.x+=(tx-q.x)/m*Math.min(m,620*dt);q.y+=(ty-q.y)/m*Math.min(m,620*dt);
    for(const e of W.foes)if(!e.dead&&!q.hit.has(e)&&Math.abs(e.x-q.x)<24&&Math.abs(e.y-20-q.y)<34){q.hit.add(e);strike(e,.9,0,Math.sign(e.x-f.x),{type:'pierce',any:1,po:20})}
    for(const e of W.eyes)if(!e.on&&Math.hypot(e.x-q.x,e.y-q.y)<28)wake(e);if(W.boss&&!q.hit.has(W.boss)&&Math.abs(W.boss.x-q.x)<44&&q.y>W.boss.by-115){q.hit.add(W.boss);bossMagic(.8,900,{type:'pierce',po:16})}
    for(const s of W.sparks)if(!s.got&&Math.hypot(s.x-q.x,s.y-q.y)<40){s.vx??=0;s.vy??=0;s.floor??=s.y;s.x+=(f.x-s.x)*dt*9;s.y+=(f.y-24-s.y)*dt*9;s.age=1}
    if(q.t>.55&&m<24)q.t=99}W.booms=W.booms.filter(q=>q.t<4);
  if(!f.hook&&!W.over){const g=W.rings.find(q=>!q.h.open&&Math.abs(q.x-f.x)<42&&Math.abs(f.y-36-q.y)<46);if(g&&!f.on){f.hook=g;f.atk=0;f.slam=0;say(g.x,g.y-30,'Got it!','#ffe08a',.9,18)}}
  if(f.hook){const g=f.hook,m=Math.hypot(g.x-f.x,g.y+30-f.y)||1;f.vx=(g.x-f.x)/m*640;f.vy=(g.y+30-f.y)/m*640;f.safe=Math.max(f.safe,.1);W.line={x:g.x,y:g.y,t:.05};if(g.via)W.line={x:g.via.x,y:g.via.y,t:.05};if(m<26){api.fx('jump2');f.two=1;f.boost=1;if(g.h&&!g.h.open)f.hook={x:g.h.x,y:g.h.y-46,via:g};else{f.hook=null;f.vy=g.via?0:-470;f.vx=g.via?0:f.face*130}}}
}
function wake(e){e.on=1;puff(e.x,e.y,30,'#8fe8ff',260);api.fx('lamp');const h=W.chests.find(h=>h.eye==e);if(h){for(let i=0;i<26;i++){const k=i/26;W.bits.push({x:e.x+(h.x-e.x)*k,y:e.y+(h.y-20-e.y)*k,vx:0,vy:-40,l:.35+k*.8,r:4,c:'#8fe8ff'})}puff(h.x,h.y-20,30,'#ffe08a',220);say(h.x,h.y-52,'Chest unlocked!','#ffe08a',2,21)}}
// bells to ring by a clue, or levers that each flip their neighbours too
function riddle(p){
  const mix=api.mix,r=n=>Math.floor(Math.random()*n),pick=a=>a[r(a.length)];
  const hard=W.L>6||R().lv>7,I=(a,b)=>a+r(b-a+1),four=f=>{for(;;){const q=[f(),f(),f(),f()],v=q.map(x=>x[1]).sort((a,b)=>a-b);if(new Set(q.map(x=>x[0])).size==4&&v.every((x,i)=>!i||x-v[i-1]>Math.max(.004,Math.abs(x)*.03))){const n=x=>parseFloat(x[0].replace(/[$(]/g,'')),A=[...q].sort((a,b)=>a[1]-b[1]).map(n);if(A.some((x,i)=>i&&x<A[i-1])&&A.some((x,i)=>i&&x>A[i-1]))return q}}},
    rank=(f,clue,how,down)=>{const q=four(f);return[q.map(x=>x[0]),clue,[...q].sort((a,b)=>down?b[1]-a[1]:a[1]-b[1]).map(x=>x[0]),null,how]};
  if(p.k=='lever'){const n=p.at.length,all=[...Array(1<<n).keys()].filter(m=>[...Array(n).keys()].filter(i=>m>>i&1).length>=(api.kid()?1:hard?3:2)),m=pick(all);p.lit=Array(n).fill(1);for(let i=0;i<n;i++)if(m>>i&1)flip(p,i);p.clue='Light all four. Each lever flips its own lamp and the ones beside it.';p.lab=p.lit.map(()=>'');p.more='The end lamp only listens to two levers. Pulling a lever twice changes nothing, so you never need any lever more than once.';return}
  const T=[
    ()=>rank(()=>{const a=I(4,24)*10,d=pick(hard?[15,20,30,35,40,45,60]:[10,20,25,50]);return[`$${a} -${d}%`,a*(100-d)/100]},'Each price has a discount. Ring the final prices from lowest to highest.','Take 10% of the price first, then scale it up to the discount.'),
    ()=>rank(()=>{const n=I(3,12),c=I(5,30);return[`${n} for $${c}`,c/n]},'Ring the deals from best value to worst.','Divide the price by how many you get.'),
    ()=>rank(()=>{const a=I(2,18)*50,q=pick([4,5,6,8,10,12,15,20]);return[`$${a} ${q}%`,a*q/100]},'Loans for one year. Ring them from least interest to most.','Multiply the amount by the rate. 1% of $400 is $4.'),
    ()=>rank(()=>{const a=I(2,12)*10,b=Math.round(a*I(3,9)/10);return[`$${a}, $${b}`,(a-b)/a]},'Each bell shows price, then cost. Ring them from highest profit margin to lowest.','Margin is the profit divided by the price.',1),
    ()=>rank(()=>{const t=I(2,6),v=I(8,24)*5;return[`${v*t/(hard?2:1)|0}km ${t}h`,(v*t/(hard?2:1)|0)/t]},'Ring the trips from slowest to fastest.','Divide the distance by the hours.'),
    null,
    ()=>rank(()=>{const a=I(2,9),b=I(2,9),c=I(2,6);return pick([()=>[`${a}+${b}×${c}`,a+b*c],()=>[`(${a}+${b})×${c}`,(a+b)*c],()=>[`${a*c}-${b*2}÷2`,a*c-b],()=>[`${a}²-${b}`,a*a-b],()=>[`${b}×${c}-${a}`,b*c-a]])()},'Ring the answers from smallest to largest.','Brackets first, then squares, then times and divide, then plus and minus.'),
    ()=>{for(;;){const n=[I(12,49),I(12,49),I(12,49),I(12,49)];if(new Set(n).size<4)continue;const t=n[0]+n[1]+n[2],k=[];for(let m=1;m<16;m++)if(n.reduce((s,x,i)=>s+(m>>i&1?x:0),0)==t)k.push(m);if(k.length>1)continue;return[mix(n),`Some of these add up to exactly ${t}. Ring only those.`,null,n.slice(0,3),'Add all four, then see how much too big that is.']}},
    ()=>{const g=mix([53,59,61,67,71,73,79,83,89,97]).slice(0,2),b=mix([51,57,63,69,77,81,87,91,93]).slice(0,2);return[mix([...g,...b]),'Ring only the prime numbers.',null,g,'Try dividing by 3 and 7. If the digits add up to a multiple of 3, so does the number.']},
    ()=>{const a=I(2,6),d=I(2,5),k=r(4);let q=[a];while(q.length<7){const i=q.length,x=q[i-1];q.push(k==0?x*2-1:k==1?x+d+i-1:k==2?(i>1?x+q[i-2]:x+d):i%2?x+d:x*2)}const u=q.slice(0,5),A=q[5],B=q[6];if(A==B||A<=q[4])q=null;const o=q?mix([A,B,...mix([A+1,A-1,B-2,B+3,B+1]).filter((x,i,l)=>x!=A&&x!=B&&l.indexOf(x)==i).slice(0,2)]):null;return o&&[o,`${u.join(', ')}, then what? Ring the next two in order.`,[A,B],null,'Look at the gap between each number and the next.']},
    ()=>{const C=['Red','Blue','Gold','Green'],P=[];const go=(l,q)=>{if(!q.length)P.push(l);q.forEach((x,i)=>go([...l,x],q.filter((_,j)=>j!=i)))};go([],C);const N=['first','second','third','last'];
      for(;;){const S=pick(P),K=mix([0,1,2,3].flatMap(i=>[0,1,2,3].filter(j=>j!=i).map(j=>{const a=S[i],b=S[j],t=r(4);return t==0&&i==j+1?[`${a} comes right after ${b}.`,l=>l.indexOf(a)==l.indexOf(b)+1]:t==1&&i>j?[`${a} comes some time after ${b}.`,l=>l.indexOf(a)>l.indexOf(b)]:t==2?[`${a} is not ${N[j]}.`,l=>l.indexOf(a)!=j]:t==3&&Math.abs(i-j)>1&&i>j?[`${a} and ${b} are not next to each other.`,l=>Math.abs(l.indexOf(a)-l.indexOf(b))>1]:null})).filter(Boolean)).slice(0,3);
        if(K.length==3&&P.filter(l=>K.every(k=>k[1](l))).length==1&&K.every((k,i)=>P.filter(l=>K.every((q,j)=>j==i||q[1](l))).length>1))return[mix(C),'Ring all four in order. '+K.map(k=>k[0]).join(' '),S,null,'Find a bell that can only go in one place, and start there.']}}];
  T[5]=()=>rank(()=>{const k=r(3),d=pick([3,5,6,7,8,9]),n=I(1,d-1),h=I(12,88);return k==0?[`${n}/${d}`,n/d]:k==1?['0.'+h,h/100]:[h+'%',h/100]},'Ring them from smallest to largest.','Turn each one into a percent. 1/8 is 12.5%.');
  if(api.kid()){ // gentler bells for children
    const set=f=>{const m=new Map();while(m.size<4){const[a,b]=f();if(![...m.values()].includes(b))m.set(a,b)}return[...m]},line=(f,c)=>{const q=set(f);return[mix(q.map(x=>x[0])),c,[...q].sort((a,b)=>a[1]-b[1]).map(x=>x[0]),null,'Work out each one, then find the smallest.']},big=api.kid()>1;
    const t=pick([()=>line(()=>{const n=I(3,big?99:20);return[''+n,n]},'Ring the numbers from smallest to biggest.'),
      ()=>line(()=>{const a=I(1,big?12:5),b=I(1,big?12:5);return[a+'+'+b,a+b]},'Work out each sum. Ring them from smallest to biggest.'),
      ()=>{const n=big?20:10;for(;;){const a=I(1,n/2-1),o=mix([a,n-a,...mix([...Array(n-1)].map((_,i)=>i+1).filter(x=>x!=a&&x!=n-a)).slice(0,2)]);if(o[0]+o[1]+o[2]+o[3]-n!=n)return[o.map(String),`Ring the two numbers that make ${n}.`,null,[''+a,''+(n-a)],'Pick one, then count up to '+n+'.']}},
      ()=>{const k=big?pick([3,4,5,6]):pick([1,2,5]),a=k*I(1,4),q=[0,1,2,3].map(i=>a+i*k);return[mix(q.map(String)),`Count up by ${k}. Start with ${a}.`,q.map(String),null,`Add ${k} each time.`]},
      ()=>{const C=mix(['Red','Blue','Gold','Green']);return[mix(C),`Ring ${C[0]} first. Then ${C[1]}, then ${C[2]}, then ${C[3]}.`,C,null,'Say the colors out loud first.']}])();
    p.lab=t[0];p.clue=t[1];p.seq=t[2];p.set=t[3];p.got=[];p.more=t[4]+(p.seq?` Start with ${p.seq[0]}.`:` ${p.set[0]} is one of them.`);return}
  const h=R();if(!(h.pt?.length))h.pt=mix(T.map((_,i)=>i));const at=p.type??h.pt.pop();api.save();let t;do t=T[at]();while(!t);
  p.lab=t[0].map(String);p.clue=t[1];p.seq=t[2]?.map(String);p.set=t[3]?.map(String);p.got=[];p.more=t[4]+(p.seq?` Start with ${p.seq[0]}.`:` ${p.set[0]} is one of them.`);
}
function flip(p,i){for(const j of[i-1,i,i+1])if(j>=0&&j<p.at.length)p.lit[j]^=1}
function poke(p,i){
  if(!p.clue)riddle(p);const x=p.at[i];p.jig=[i,.3];api.fx(p.k=='bell'?'lamp':'wood');
  if(p.k=='lever'){flip(p,i);p.n=(p.n||0)+1;if(p.n%7==0)p.miss=3;if(p.lit.every(x=>x))solved(p)}
  else{const v=p.lab[i];if(p.got.includes(v)){tip(p);return}const ok=p.seq?p.seq[p.got.length]==v:p.set.includes(v);
    if(ok){p.got.push(v);say(x,p.y-96,'Correct','#a8f0b0',.9,18);if(p.got.length==(p.seq||p.set).length)solved(p)}else{p.got=[];p.miss++;say(x,p.y-96,'Incorrect. Start again','#ff9a88',1.2,18);api.fx('no')}}
  tip(p);
}
function solved(p){p.done=1;bump('puzzles');W.coins+=12+W.L*4;gainXp(12+W.L*4);say(p.gate-120,p.y-120,'Solved!','#ffe08a',1.6,24);puff(p.gate,p.y-60,40,'#ffe08a',300);api.fx('win');if(Math.random()<.5)ore(p.gate-60,p.y-80,1);hud()}
// a word of help beside anything hidden
function secret(){
  const f=W.fox,h=R(),own=k=>h.tools.includes(k),get=k=>{const d=api.districts.find(d=>d.id==RPG.tools[k][2].slice(0,-1));return` Finish ${d.name}, trail 2 to earn one. It's a bonus, so carry on.`};
  const w=W.chests.find(q=>q.eye&&q.eye.on&&!q.open&&Math.abs(q.x-f.x)<330);if(w)return'Chest unlocked! Walk into it for coins and a gem.';
  if(loop())return own('hook')?'Tap Hook to swing up to the treasure chest.':'Jump twice to grab the ring. It swings you up to the treasure chest.';
  if(gem2()){const m=W.mp>=20*W.st.cast;return own('boom')?'This crystal locks the chest. Tap Throw to hit it.':m?'This crystal locks the chest. Tap Magic to hit it.':'This crystal locks the chest. You need more magic, so land some hits first.'}
  if(stone())return W.st.type=='crush'?'A chest is hidden inside. Your hammer can crack this rock.':own('bomb')?'A chest is hidden inside. Tap Bomb, then step back.':'A chest is hidden in this rock. You need a bomb or a hammer.'+get('bomb');
  return'';
}
function word(t){const e=$('qtip');if(!t){if(!e.hidden)e.hidden=true;return}const h=`<b>${esc(t)}</b>`;if(e.dataset.h!=h){e.dataset.h=h;e.innerHTML=h}e.hidden=false}
function tip(p){const e=$('qtip');if(!p||p.done){e.hidden=true;return}if(!p.clue)riddle(p);const h=`<b>${esc(p.clue)}</b>${p.miss>2?`<span>${esc(p.more)}</span>`:''}${p.k=='bell'&&p.got.length?`<span>Rung so far: ${esc(p.got.join(', '))}</span>`:''}`;if(e.dataset.h!=h){e.dataset.h=h;e.innerHTML=h}e.hidden=false}

/* ---------- questions and talk ---------- */
function ask(q){
  if(q&&W.q!=q)W.qT=0;W.q=q;const p=$('qask');p.hidden=!q;if(!q)return;const t0=performance.now();
  p.className='';p.style.cssText='';p.innerHTML='<div class="qc">'+(api.bm?api.bm(q.src):'')+(api.kid()&&api.speak?'<button data-qc="say" aria-label="Read it to me">🔊</button>':'')+'<button data-qc="read" aria-label="Stop and get help">?</button><button data-qc="fold" aria-label="Hide the question"></button></div>'+`<b>${esc(q.q)}</b>`+(api.cat?api.cat(q.src):'')+(q.seq?'<p id="qtry"></p>':'')+q.opts.map((o,i)=>`<div id="qo${i}"><i style="background:${COL[i]}">${LET[i]}</i><span>${esc(o)}</span></div>`).join('')+(q.seq?`<small>Read them first. Then jump into the lanterns in order, first step first. You can slip twice.</small>`:'<small>Read it first. Then jump into the lantern with your answer.</small>')+'<div id="qtools"></div><button class="big" id="qready" disabled>Ready</button>'+(spot()?.opt?'<button class="plain" id="qskip" style="width:100%;margin-top:9px">Not now</button>':'');tools();if($('qskip'))$('qskip').onclick=notNow;
  if(q.seq)marks(q);
  // everything stands still until Ready, and the lanterns only wake once the hero is back on the ground
  W.hold=1;W.armed=0;release();W.fox.vx=0;W.fox.buf=0;W.fox.atk=0;const b=$('qready'),g=()=>{if(!b.isConnected||!W)return;b.disabled=false;b.focus({preventScroll:true})};setTimeout(g,700);
  b.onclick=()=>{W.qT+=(performance.now()-t0)/1000;b.remove();$('qskip')?.remove();p.className='play';fit();W.hold=0;W.armed=.01;last=0};
  $('say').textContent=q.q+' '+q.opts.map((o,i)=>LET[i]+', '+o).join('. ');
}
// questions on a trail are extras: a reward at a lit lamp, or a quick way through a boss's shield
function bonus(l){
  $('qshop').hidden=true;W.offer=null;api.fx('lamp');
  if(l==W.boss){l.offer=0;l.opt=1;l.st='ask';l.t=0;W.balls=[];l.q=l.kept||deal();l.hang=hang(l.q,l.a,l.y);return ask(l.q)}
  l.free=0;l.opt=1;l.st=1;l.q??=l==W.lamps[1]&&W.ord.length?dealOrder(W.ord[W.ordN]):deal();l.hang=hang(l.q,l.a,l.y);ask(l.q)}
function notNow(){const l=spot();if(!l)return;if(l==W.boss){l.kept=l.q;l.q=null;l.hang=[];l.st='idle';l.t=0;l.offer=l.wall>0?1:0}else{l.st=3;l.free=1;l.hang=[]}ask(null);release();W.hold=0;last=0}
function deal(qs=W.qs,i=W.qi++){if(qs==W.qs&&i>=qs.length)W.qs=qs=[...qs,...api.questions(W.id,6)];const q=qs[i%qs.length];api.asked(q);const tf=q.k=='tf', right=tf?(q.a?'True':'False'):q.a, w=tf?[]:api.mix(q.w).slice(0,R().c=='c4'?1:2);return{src:q,q:q.q,opts:tf?['True','False']:api.mix([right,...w]),right,why:q.why}}
// once play starts, the card shrinks until it sits clear above the lanterns
function fit(){
  const p=$('qask');if(!box||!W.q||!p.classList.contains('play'))return;p.style.cssText='';if(p.classList.contains('fold'))return;
  p.classList.remove('two');const s=box.s,room=(box.wide?box.h-(box.h<500?122:20):box.h*(box.h/s>400?.87:.78)-(LH+42)*s)-p.offsetTop;
  for(const z of[16,15,14,13]){p.style.fontSize=z+'px';if(p.offsetHeight<=room)return}
  p.classList.add('two');if(p.offsetHeight>room)p.style.maxHeight=Math.max(90,room)+'px';
}
// things from the store
const bag=()=>R().bag??={hp:2,mp:1,swap:1,cut:1};
const spot=()=>W.lamps.find(l=>l.st==1&&l.q==W.q)||(W.boss?.q&&W.boss.q==W.q?W.boss:null);
function tools(){const e=$('qtools');if(!e||!W.q)return;const b=bag(),q=W.q,left=q.opts.filter((o,i)=>!q.gone?.includes(i)).length;
  e.innerHTML=['swap','cut','safe'].map(k=>`<button data-u="${k}" ${!b[k]||(k=='cut'&&!q.seq&&left<3)||(k=='safe'&&W.calm)?'disabled':''}>${k=='safe'&&W.calm?'Protected':{swap:'New question',cut:q.seq?'Do a step':'Remove one',safe:'Second chance'}[k]} <b>${b[k]||0}</b></button>`).join('')}
function use(k){
  const b=bag(),f=W.fox;if(!b[k]||W.over)return;
  if(k=='hp'){if(W.hp>=W.st.hp)return'You are already at full health.';W.hp=Math.min(W.st.hp,W.hp+W.st.hp*.5);puff(f.x,f.y-30,20,'#ff9a8a',160);api.fx('drink')}
  else if(k=='mp'){if(W.mp>=100)return'Your magic is already full.';W.mp=100;puff(f.x,f.y-30,20,'#9cc8f5',160);api.fx('drink')}
  else if(k=='atk'){if(W.pep>0)return'The last one is still burning.';W.pep=20;api.fx('drink')}
  else{const l=spot(),q=W.q;if(!l||!q)return'Save that one for a question.';
    if(k=='swap'){const o=q.seq&&W.ord[++W.ordN];l.q=o?dealOrder(o):deal();l.hang=hang(l.q,l==W.boss?l.a:l.a,l.y);b[k]--;api.save();api.fx('page');ask(l.q);return}
    if(k=='cut'){if(q.seq){const i=q.opts.indexOf(q.seq[q.at]);b[k]--;api.save();const st=stepHit(l,i);if(st>1){l.st=st;l.hang=[];W.home={x:l.x+30,y:l.y}}tools();return}
      const bad=q.opts.map((o,i)=>i).filter(i=>q.opts[i]!==q.right&&!q.gone?.includes(i));if(bad.length<2)return'Only one wrong answer is left.';const i=bad[Math.floor(Math.random()*bad.length)];gone(l,i);api.fx('page')}
    if(k=='safe'){if(W.calm)return'You are already protected.';W.calm=1;api.fx('block')}}
  b[k]--;api.save();hud();tools();
}
function gone(l,i){const q=l.q;(q.gone??=[]).push(i);l.hang[i].off=1;$('qo'+i)?.classList.add('out');puff(l.hang[i].x,l.hang[i].y,12,'#7a80b8')}
const flask=k=>{const col=RPG.items[k][3],n='swap cut safe'.includes(k);return`<svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">${n?`<path d="M12 9h26q6 0 6 6H18v28H10V13z" fill="#fff6e0"/><path d="M12 9h24v34H12z" fill="#ffeccf"/><path d="M8 40h28v6H12q-4 0-4-6z" fill="#e0bd8c"/><circle cx="24" cy="24" r="9" fill="${col}"/><path d="${k=='swap'?'M20 24a4 4 0 0 1 7-2m1 2a4 4 0 0 1-7 2':k=='cut'?'M20 20l8 8M28 20l-8 8':'M19.500 24l3.500 3.500 6-7'}" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/>`:`<rect x="20" y="4" width="12" height="8" rx="3" fill="#a96c3e"/><path d="M21 11h10v9c10 4 14 11 12 19-1 6-6 8-17 8S10 45 9 39c-2-8 2-15 12-19z" fill="#e3f4f6"/><path d="M11 32h30q4 13-15 13T11 32z" fill="${col}"/><circle cx="20" cy="37" r="2.500" fill="#fff9"/><circle cx="29" cy="40" r="2" fill="#fff9"/>`}</svg>`};
const purse=()=>R().coins+(run&&W?W.coins:0);
const shelf=mode=>`${mode=='use'?'':`<p class="purse">You have <b>${purse()}</b> coins</p>`}`+Object.entries(RPG.items).map(([k,x])=>{const n=bag()[k]||0;return`<div class="gd">${flask(k)}<div><b>${x[0]}</b><p>${x[2]}</p></div><div class="gb"><small>You have ${n}</small>${mode=='use'?`<button data-u="${k}" ${n?'':'disabled'}>Use</button>`:`<button data-buy="${k}" ${purse()<x[1]||n>=9?'disabled':''}>${n>=9?'Full':x[1]+' coins'}</button>`}</div></div>`}).join('');
function buy(k){const x=RPG.items[k],b=bag();if(purse()<x[1]||(b[k]||0)>=9)return;let c=x[1];if(run&&W){const t=Math.min(c,W.coins);W.coins-=t;c-=t}R().coins-=c;b[k]=(b[k]||0)+1;api.fx('buy');api.save();if(run)hud()}
function visit(k){ // potions open the store, the other stands open a room from the camp
  if(k=='potions')return counter('buy');if(!k||!run||W.over||!$('qmsg').hidden)return;
  const held=W.coins;R().coins+=held;W.coins=0; // everything in the purse can be spent
  panel(`<div id="qst"></div>`,()=>{api.leave();const t=Math.min(held,R().coins);R().coins-=t;W.coins=t;const hp=W.hp/W.st.hp;W.st=stats();W.hp=hp*W.st.hp;W.stm=W.st.st;gfx?.regear?.();hud();api.save()},'Back to the trail');
  api.stand(k,$('qst'));$('qmsg').scrollTop=0;
}
function counter(mode){ // the store or the bag, over the game
  if(!run||W.over||!$('qmsg').hidden)return;const draw=msg=>{const y=$('qmsg').scrollTop;panel(`<h2>${mode=='use'?'Your bag':"Marta's store"}</h2>${msg?`<p style="font-weight:800">${msg}</p>`:''}${mode=='use'&&R().tools.length?`<div class="tg">${R().tools.map(k=>`<button data-tl="${k}" style="${R().tool==k?'background:#ffe08a':''}">${RPG.tools[k][0]}${R().tool==k?'<br>in hand':''}</button>`).join('')}</div>`:''}${shelf(mode)}`,()=>{},'Back to the trail');$('qmsg').scrollTop=y;$('qmsg').onclick=tap};
  const tap=e=>{const u=e.target.closest('[data-u]'),z=e.target.closest('[data-buy]'),tl=e.target.closest('[data-tl]');if(tl){R().tool=tl.dataset.tl;api.save();api.fx('page');hud();draw()}if(z){buy(z.dataset.buy);draw()}if(u){const m=use(u.dataset.u);if(m)draw(m);else if(u.dataset.u=='swap'||$('qmsg').hidden)$('qmsg').hidden=true;else if($('qmsg').querySelector('.gd'))draw()}};
  draw();
}
// step-by-step questions: hit every lantern in the right order, with two slips allowed
function dealOrder(q){api.asked(q);let o=api.mix(q.a);while(o.join()==q.a.join())o=api.mix(q.a);return{src:q,q:q.q,opts:o,seq:q.a,at:0,slip:0,right:q.a.map((x,i)=>`${i+1}. ${x}`).join('  '),why:q.why}}
function marks(q){const n=TRIES-q.slip;$('qtry').innerHTML=`Step ${Math.min(q.at+1,q.seq.length)} of ${q.seq.length}<span>${n==1?'Last try':n+' tries left'}</span>`;q.opts.forEach((o,i)=>{const k=q.seq.indexOf(o);if(k<q.at){const e=$('qo'+i);e.className='did';e.querySelector('i').textContent=k+1}})}
function stepHit(l,i){
  const q=l.q,h=l.hang[i];W.armed=.01;
  if(q.opts[i]===q.seq[q.at]){q.at++;h.n=q.at;puff(h.x,h.y,18,'#a8f0b0',210);say(h.x,h.y-44,'Correct','#a8f0b0',1.1,20);api.fx('yes');if(q.at==q.seq.length)return settle(true,h)?2:3}
  else if(W.calm){W.calm=0;h.bad=.5;say(h.x,h.y-44,'Second chance','#cfe0ff',1.2,20);api.fx('block')}
  else{q.slip++;h.bad=.5;puff(h.x,h.y,12,'#ff8a74');say(h.x,h.y-44,'Incorrect','#ff9a88',1.1,20);api.fx('no');if(q.slip>=TRIES)return settle(false,h)?2:3}
  marks(q);tools();return 1;
}
const hang=(q,a,y)=>q.seq?q.opts.map((o,i)=>({x:a+(q.opts.length>4?120+i*75:q.opts.length>3?130+i*92:150+i*100),y:y-LH,off:0})):q.opts.map((o,i)=>({x:a+(q.opts.length==2?[175,325]:[150,250,350])[i],y:y-LH,off:0}));
function answer(l,i){ // true, false, or null when a second chance is spent
  const q=W.q;if(q.opts[i]!==q.right&&W.calm){W.calm=0;say(l.hang[i].x,l.hang[i].y-44,'Incorrect. Second chance!','#cfe0ff',1.5,18);gone(l,i);api.fx('block');W.armed=.01;tools();return null}
  return settle(q.opts[i]===q.right,l.hang[i])}
function settle(ok,at){
  const q=W.q, f=W.fox;
  const ms=(W.qT||0)*1000,quick=ok&&api.fast(q,ms);api.record(q.src,ok,ms);W.asks++;W.row=ok?(W.row||0)+1:0;
  if(ok){W.good++;bump('right');W.mp=Math.min(100,W.mp+50);W.hp=Math.min(W.st.hp,W.hp+W.st.hp*W.st.wise);gainXp((14+W.L*3)*W.st.xp);W.coins+=3+W.L;puff(at.x,at.y,26,'#ffe08a',240)}else puff(at.x,at.y,14,'#7a80b8');
  ask(null);f.vx=0;f.vy=Math.max(0,f.vy);f.atk=0;
  if(ok)return api.guessing(true),reward(q,quick),hud(),ok;
  panel(`${api.verdict(ok)}${ok?'':`<p style="font-weight:800">The right ${q.seq?'order':'answer'} is: ${esc(q.right)}</p>`}<p>${esc(q.why)}</p>${api.bmw(q.src)}`,()=>{},'Next');if(api.guessing(false))api.cool($('qmsg').querySelector('.big'));
  hud();return ok;
}
// a right answer earns a choice of three rewards. A run of right answers, or a quick one, brings better ones
const RW={
 coins:[t=>`${Math.round((18+W.L*7)*(t?2.4:1)*api.mult(W.row||1))} coins`,'Straight into your purse.',t=>{W.coins+=Math.round((18+W.L*7)*(t?2.4:1)*api.mult(W.row||1))},'<circle cx="23" cy="23" r="15" fill="#f2a81e"/><circle cx="23" cy="23" r="10" fill="#ffd25e"/>'],
 gem:[t=>t?'A fine gem':'A gem','Set it in a weapon or armour at the forge.',t=>find(W.fox.x,W.fox.y-70,t?2:1),'<path d="M10 18 17 9h12l7 9-13 20z" fill="#7a5ac0"/><path d="M10 18h26M17 9l6 29 6-29" stroke="#c9b8ff" stroke-width="2.500" fill="none"/>'],
 ore:[t=>t?'2 star iron':'1 star iron','For forging your best gear.',t=>ore(W.fox.x,W.fox.y-70,t?2:1),'<path d="m23 6 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#8fb0d8"/>'],
 pot:[t=>t?'2 berry potions':'A berry potion','Drink it from your bag to heal.',t=>{bag().hp=(bag().hp||0)+(t?2:1)},'<path d="M18 7h10v9l8 14q2 9-8 9H18q-10 0-8-9l8-14z" fill="#e5533b"/><path d="M18 7h10" stroke="#8a5426" stroke-width="5"/>'],
 help:[t=>t?'3 question helpers':'A second chance','Use it on a hard question.',t=>{bag().safe=(bag().safe||0)+1;if(t){bag().cut=(bag().cut||0)+1;bag().swap=(bag().swap||0)+1}},'<path d="M12 8h22v30l-11-8-11 8z" fill="#2f7a90"/><path d="m17 19 4 4 8-9" stroke="#fff" stroke-width="4" fill="none"/>'],
 atk:[t=>`Sharper blade: ${t?35:18}% more damage`,'Lasts until the end of this trail.',t=>bless('atk',t?.35:.18),'<path d="M36 8 20 24M36 8h-7L16 21l7 7 13-13zM12 24l10 10M17 29l-8 8" stroke="#d8432c" stroke-width="5" fill="none" stroke-linecap="round"/>'],
 def:[t=>`Thicker fur: ${t?30:16}% less harm`,'Lasts until the end of this trail.',t=>bless('def',t?.3:.16),'<path d="M23 6 37 11v12q0 11-14 17Q9 34 9 23V11z" fill="#3a4f86"/>'],
 life:[t=>`Big heart: ${t?35:18}% more health`,'Lasts until the end of this trail.',t=>{bless('hp',t?.35:.18);W.hp=W.st.hp},'<path d="M23 39C6 27 6 16 13 11c5-3 9 0 10 4 1-4 5-7 10-4 7 5 7 16-10 28z" fill="#e5533b"/>'],
 luck:[t=>t?'Triple coins':'Double coins','From every monster until the end of this trail.',t=>bless('coin',t?2:1),'<circle cx="17" cy="26" r="10" fill="#f2a81e"/><circle cx="29" cy="18" r="10" fill="#ffd25e"/>']};
function bless(k,n){(W.bl??={})[k]=(W.bl[k]||0)+n;const h=W.hp/W.st.hp;W.st=stats();W.hp=h*W.st.hp}
function reward(q,quick){
  const up=(W.row>=3?1:0)+(W.row>=5?1:0)+(W.row>=7?1:0)+(quick?1:0),ks=api.mix(Object.keys(RW)).slice(0,3),tier=ks.map((_,i)=>i<up?1:0);let done=0;
  panel(`${api.verdict(true,[quick?'Quick!':'',W.row>1?W.row+' in a row':'',up?'Better rewards':''].filter(Boolean).join(' '))}<p>${esc(q.why)}</p>${api.bmw(q.src)}<h2 style="font-size:21px;margin:12px 0 0">Choose your reward</h2><div class="rw">${ks.map((k,i)=>`<button data-rw="${i}" class="${tier[i]?'r2':''}"><svg viewBox="0 0 46 46" aria-hidden="true">${RW[k][3]}</svg><span><b>${RW[k][0](tier[i])}</b><small>${RW[k][1]}</small></span></button>`).join('')}</div>`,()=>{});
  const p=$('qmsg'),go=p.querySelector('.big');go.hidden=true;p.querySelectorAll('[data-rw]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(done)return;done=1;const i=+b.dataset.rw;RW[ks[i]][2](tier[i]);api.save();api.fx(tier[i]?'chest':'acorn');hud();go.click()});
}
function panel(html,then,btn='Go on'){
  const p=$('qmsg');p.innerHTML=html+`<button class="big">${btn}</button>`;p.hidden=false;$('say').textContent=p.textContent;W.hold=1;release();
  const bt=[...p.querySelectorAll(':scope>.big')].pop();p.onclick=null;bt.onclick=()=>{p.hidden=true;W.hold=$('qready')?1:0;last=0;then()};setTimeout(()=>bt.isConnected&&bt.focus({preventScroll:true}),500);
}
function talk(lines,then){ // [[who, words], ...]
  let i=0;const next=()=>{if(i>=lines.length)return then();const [who,s]=lines[i++],b=RPG.boss[who];panel(`<div class="tk"><img alt="" src="${portrait(who)}"><div><b>${esc(b?b.n:who=='me'?R().name:who)}</b><p>${esc(s.replace(/\{me\}/g,R().name))}</p></div></div>`,next,'Next')};next();
}
function hud(){
  const r=R(),p=(v,m)=>Math.max(0,Math.min(100,v/m*100))+'%';
  $('qhpb').style.width=p(W.hp,W.st.hp);$('qmpb').style.width=p(W.mp,100);$('qstb').style.width=p(W.stm,W.st.st);$('qlv').style.setProperty('--x',p(r.xp,need(r.lv)));$('qlv').textContent=r.lv;$('qhpt').textContent=Math.max(0,Math.round(W.hp))+' / '+W.st.hp;
  $('qcoin').textContent=W.coins;$('qac').textContent=W.acorns.filter(a=>a.got).length+'/3';
  const wq=RPG.weapons[r.w2],tk=inHand(),tq=RPG.tools[tk],low=W.mp<(RPG.spells[r.sp]||RPG.spells[0])[1]*W.st.cast;W.low=low;W.tk=tk;$('qmpt').textContent=low?'Low magic':'';$('qmpt').parentNode.classList.toggle('low',low);$('qmg').innerHTML=low?'Magic<small>low</small>':'Magic';$('qsw').innerHTML=wq?`Swap<small>to ${wq[1]}</small>`:'Swap<small>none yet</small>';$('qtl').innerHTML=tq?({bomb:'Bomb',boom:'Throw',hook:'Hook',bait:'Lure'})[tk]:'Gadget<small>none yet</small>';
  const b=W.boss,on=b&&!['wait','calm','gone'].includes(b.st);$('qboss').hidden=!on;if(on){$('qboss').querySelector('span').textContent=RPG.boss[b.id].n;$('qboss').querySelector('i').style.width=p(b.hp,b.max);$('qbpo').style.width=p(b.po||0,150)}
}

/* ---------- one tick ---------- */
function step(dt){
  const f=W.fox;W.t+=dt;W.shake-=dt;W.flash-=dt*1.5;W.ring-=dt;W.bolt-=dt;W.pep-=dt;flyers(dt);if(W.pep>0&&Math.random()<dt*14)W.bits.push({x:f.x+(Math.random()-.5)*20,y:f.y-20-Math.random()*20,vx:0,vy:-90,l:.5,r:3,c:'#ff9a3c'});
  for(const q of W.bits){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=260*dt}W.bits=W.bits.filter(q=>q.l>0);
  for(const q of W.txt){q.l-=dt;q.y-=38*dt}W.txt=W.txt.filter(q=>q.l>0);
  if(W.stop>0){W.stop-=dt;return}
  if(W.over){W.over+=dt;f.vx=0;W.lit+=(1-W.lit)*dt*3;if(W.over>1.8&&!W.sent){W.sent=1;finish()}}
  if(W.low!=(W.mp<(RPG.spells[R().sp]||RPG.spells[0])[1]*W.st.cast)||W.tk!=inHand())hud();
  if(W.st.regen&&!W.over)W.hp=Math.min(W.st.hp,W.hp+W.st.hp*W.st.regen*dt);
  const low=W.low?.62:1, g=GRAV*low, jv=W.st.jump*(W.low?.84:1);
  for(const s of W.solids){
    if(s.k=='move'){s.t+=dt;const nx=s.cx+Math.sin(s.t*1.1)*s.amp,dx=nx-s.x;s.x=nx;if(f.on==s)f.x+=dx}
    if(s.k=='spring')s.sq=Math.max(0,s.sq-dt*4);
    if(s.k=='crumble'){if(s.t>0&&!s.gone){s.t+=dt;if(s.t>.75){s.gone=2.4;puff(s.x+s.w/2,s.y,8,'#d9a67a')}}else if(s.gone>0){s.gone-=dt;if(s.gone<=0){s.gone=0;s.t=0}}}
  }
  // the hero
  const b0=W.boss;
  const want=W.over?0:(key.r?1:0)-(key.l?1:0);
  W.rest-=dt;f.puffed-=dt;if(W.rest<=0&&!(f.guard>0))W.stm=Math.min(W.st.st,W.stm+W.st.back*dt);if(W.st.arm=='a6')W.mp=Math.min(100,W.mp+dt*2);
  if(f.guard>0){f.guard+=dt;if(!key.d||!f.on||key.l||key.r){f.guard=0}}
  if(key.a&&!(f.atk>0)&&!(f.roll>0)){f.hold=(f.hold||0)+dt;if(f.hold>.4&&!f.full&&W.stm>=W.st.cost){f.full=1;api.fx('lamp')}}
  if(f.slam&&f.on){f.slam=0;W.shake=.3;puff(f.x,f.y,26,'#ffe08a',260);api.fx('slam');for(const e of W.foes)if(!e.dead&&Math.abs(e.x-f.x)<95&&Math.abs(e.y-f.y)<60)strike(e,1.8,0,Math.sign(e.x-f.x)||1,{type:'crush',po:45,big:1});for(const s of W.solids)if(s.rock&&!s.gone&&Math.abs(s.x+37-f.x)<90&&Math.abs(s.y-f.y)<80)smash(s);if(b0&&Math.abs(b0.x-f.x)<90&&!['wait','calm','gone','ask'].includes(b0.st))strike(b0,1.6,1,0,{type:'crush',po:45,big:1})}
  f.coy=f.on?.1:f.coy-dt;f.buf-=dt;f.safe-=dt;f.ouch-=dt;f.cool-=dt;f.chain-=dt;f.sq*=1-Math.min(1,dt*10);
  if(f.roll>0){f.roll-=dt;f.vx=f.rd*380}
  else if(f.atk>0){hitting();f.atk-=dt;f.vx+=((f.on?want*70:want*W.st.run*.85)-f.vx)*Math.min(1,dt*9);if(f.atk<=0)f.chain=.28}
  else if(f.hook||f.slam){}
  else{f.vx+=(want*W.st.run*(f.full?.5:f.guard>0?0:1)-f.vx)*Math.min(1,dt*(f.on?13:8));if(want)f.face=want}
  f.run+=Math.abs(f.vx)*dt;
  if(f.buf>0&&!W.over){if(f.coy>0){f.vy=-jv;f.coy=0;f.buf=0;f.on=null;f.two=1;f.sq=-.5;api.fx('jump')}else if(f.two){f.vy=-jv*.86;f.two=0;f.buf=0;f.sq=-.5;puff(f.x,f.y,6,'#fff6d8',70);api.fx('jump2')}}
  if(!key.j&&f.vy<-230&&!f.boost)f.vy+=g*1.5*dt;if(f.vy>=0)f.boost=0;
  if(!f.hook)f.vy=Math.min(f.slam?900:820,f.vy+g*dt);
  let nx=f.x+f.vx*dt;
  for(const s of W.solids)if((s.k=='ground'||s.k=='crate')&&!s.gone&&nx+HW>s.x&&nx-HW<s.x+s.w&&f.y>s.y+3&&f.y-HH<s.y+s.h){if(f.x<=s.x-HW+4)nx=s.x-HW;else if(f.x>=s.x+s.w+HW-4)nx=s.x+s.w+HW;f.vx=0}
  if(api.must?.())for(const l of W.lamps)if(l.st<2&&nx>l.gate-34&&f.x<=l.gate)nx=l.gate-34;
  let pz=null;for(const p of W.puz){if(!p.done){if(nx>p.gate-34&&f.x<=p.gate)nx=p.gate-34;if(f.x>p.a+20&&f.x<p.gate)pz=p}if(p.jig&&(p.jig[1]-=dt)<0)p.jig=null}W.pzOn=pz;if(pz)tip(pz);else word(!W.q&&!(W.boss&&!['wait','calm','gone'].includes(W.boss.st))?secret():'');
  const b=W.boss;if(b&&!['wait','calm','gone'].includes(b.st))nx=Math.max(b.l,Math.min(b.r,nx));
  f.x=Math.max(-90,Math.min(W.end,nx));
  let ny=f.y+f.vy*dt;const was=f.on;f.on=null;
  for(const s of W.solids){if(s.gone>0||f.x+HW-3<=s.x||f.x-HW+3>=s.x+s.w)continue;
    if(f.vy>=0&&f.y<=s.y+(s.k=='ground'||s.k=='crate'?6:3)&&ny>=s.y){
      if(s.k=='spring'){ny=s.y;f.vy=-jv*1.42;f.boost=1;f.two=1;s.sq=1;f.sq=-.8;api.fx('spring');break}
      ny=s.y;if(!was&&f.vy>300)f.sq=.5;f.vy=0;f.on=s;if(s.k=='crumble'&&!s.t)s.t=.01;
      if(s.k=='ground'&&f.x>s.x+30&&f.x<s.x+s.w-30)W.ok={x:f.x,y:s.y};
    }else if(s.k=='crate'&&f.vy<0&&f.y-HH>=s.y+s.h-4&&ny-HH<s.y+s.h){ny=s.y+s.h+HH;f.vy=0}}
  f.y=ny;
  if(f.y>420){f.safe=0;f.roll=0;hurt(W.st.hp*.14+W.st.def*.8);if(!W.hold)back(W.ok)}
  if(W.hold)return;
  // coins, hearts, acorns, chests
  const mag=R().p=='p1'?120:46;
  for(const s of W.sparks){if(s.got)continue;const dx=f.x-s.x,dy=f.y-24-s.y,m=Math.hypot(dx,dy);
    if(s.vx!=null){s.age=(s.age||0)+dt;s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=1-dt*2;if(s.y>s.floor){s.y=s.floor;s.vy*=-.4}if(s.age<.35)continue}
    if(m<mag*(s.vx!=null?1.8:1)){s.x+=dx/m*420*dt;s.y+=dy/m*420*dt}
    // jumping over a coin collects it: anything in the fox's column, from her head down to ~170px below her feet (owner, Dec 28 2026)
    const over=Math.abs(dx)<30&&s.y>f.y-HH-24&&s.y<f.y+170;
    if(m<26||over){s.got=1;if(s.heart){W.hp=Math.min(W.st.hp,W.hp+W.st.hp*.15);puff(s.x,s.y,8,'#ff9a8a');api.fx('heart')}else{W.coins+=Math.max(1,Math.round((s.v?1+W.L*.35:1)*W.st.coin));api.fx('coin')}hud()}}
  for(const a of W.acorns)if(!a.got&&Math.abs(a.x-f.x)<28&&Math.abs(a.y-f.y+24)<40){a.got=1;bump('acorns');puff(a.x,a.y,20,'#f2b23e',200);api.fx('acorn');hud()}
  for(const h of W.chests)if(!h.open&&!(h.inn&&!h.inn.gone)&&Math.abs(h.x-f.x)<30&&Math.abs(h.y-f.y)<34){if(h.eye&&!h.eye.on){if(!(h.say>W.t)){h.say=W.t+3;say(h.x,h.y-50,'Locked. Hit the crystal','#bff0ff',1.4,16);api.fx('block')}continue}h.open=1;if(h.rich){find(h.x,h.y-74,W.L>12?2:1);ore(h.x,h.y-98,1+(W.L>9?1:0));bump('vaults')}bump('chests');const n=Math.round((16+W.L*7)*W.st.coin);W.coins+=n;say(h.x,h.y-44,'+'+n+' coins','#ffe08a',1.2,19);puff(h.x,h.y-20,22,'#ffd25e',220);api.fx('chest');hud()}
  for(const q of W.cages){if(q.j>0)q.j-=dt;if(q.free)q.free+=dt}
  // monsters
  for(const e of W.foes){if(e.dead)continue;e.hurt-=dt;const lure=W.bait&&Math.abs(W.bait.x-e.x)<320&&!e.pal,gx=lure?W.bait.x:f.x,dx=gx-e.x,ax=Math.abs(dx);if(Math.abs(f.x-e.x)>560)continue;if(e.ice>0){e.ice-=dt;continue}e.t+=dt;e.c-=dt;if(e.burn>0){const a=Math.ceil(e.burn*2);e.burn-=dt;if(Math.ceil(e.burn*2)!=a){hitRaw(e,Math.max(1,Math.round(W.st.atk*.09*(RPG.foe[e.k].w.fire??1))),'#ff9a5a');if(e.dead)continue}}
    if(e.stag>0){e.stag-=dt;e.x+=e.kx*dt;e.kx*=1-dt*7;e.x=Math.max(e.a,Math.min(e.b,e.x));if(e.k=='moth')e.y+=(e.gy-10-e.y)*dt*5;continue}e.po=Math.max(0,e.po-dt*5);
    const near=Math.abs(f.y-e.gy)<130, lim=()=>{if(e.x<e.a){e.x=e.a;e.d=1;return 1}if(e.x>e.b){e.x=e.b;e.d=-1;return 1}};
    if(Math.abs(e.kx)>5){e.x+=e.kx*dt;e.kx*=1-dt*7;lim()}
    if(e.k=='blob'){const v=near&&ax<170?72:36;if(near&&ax<170&&ax>12)e.d=Math.sign(dx);e.x+=e.d*v*dt;lim()}
    if(e.k=='moth'){if(e.s=='go'){e.x+=e.d*52*dt;e.y=e.y0+Math.sin(e.t*2)*20;lim();if(e.c<0&&near&&ax<190){e.s='warn';e.c=.4}}else if(e.s=='warn'){if(e.c<0){e.s='act';e.c=.75;e.vx=Math.max(-260,Math.min(260,dx/.6));e.vy=(f.y-20-e.y)/.4}}else{e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy-=(e.c<.4?900:0)*dt;if(e.y<e.y0||e.c<0){e.s='go';e.c=1.6}e.y=Math.min(e.gy-8,Math.max(e.y0-30,e.y));e.x=Math.max(e.a-90,Math.min(e.b+90,e.x))}}
    if(e.k=='boar'){if(e.s=='go'){e.x+=e.d*40*dt;lim();if(e.c<0&&near&&ax<230){e.d=Math.sign(dx)||1;e.s='warn';e.c=.45}}else if(e.s=='warn'){if(e.c<0){e.s='act';e.c=.85}}else{e.x+=e.d*310*dt;if(lim()||e.c<0){e.s='go';e.c=1.3}}}
    if(e.k=='imp'){e.d=Math.sign(dx)||1;if(e.s=='go'){if(ax<90){e.x-=e.d*50*dt;e.x=Math.max(e.a,Math.min(e.b,e.x))}if(e.c<0&&ax<330&&near){e.s='warn';e.c=.5}}else if(e.c<0){const m=Math.hypot(dx,f.y-24-(e.y-38))||1;W.balls.push({x:e.x+e.d*14,y:e.y-40,vx:dx/m*200,vy:(f.y-24-e.y+38)/m*200,r:7,l:2.4,floor:1e9,fly:1,col:'#a05ad0',by:e});api.fx('throw');e.s='go';e.c=2.1}}
    if(e.k=='golem'){if(e.s=='go'){if(near&&ax<260&&ax>10)e.d=Math.sign(dx);if(ax>40)e.x+=e.d*30*dt;lim();if(e.c<0&&near&&ax<95){e.s='warn';e.c=.65}}else if(e.c<0){W.shake=.2;for(const q of[-1,1])W.balls.push({x:e.x,y:e.gy-8,vx:q*230,vy:0,r:12,wave:1,l:.5,floor:e.gy});api.fx('slam');e.s='go';e.c=1.8}}
    const w=(e.k=='golem'?15:13)*e.sc,h=(e.k=='golem'?42:30)*e.sc;
    const hx=f.x-e.x;if(Math.abs(hx)<w+HW-2&&f.y>e.y-h&&f.y-HH<e.y&&!f.slam){if(f.vy>80&&f.y<e.y-h*.45){f.vy=-jv*.7;f.two=1;f.boost=1;strike(e,.6,0,0,{type:'crush',any:1,po:10})}else hurt(foeHit()*(e.s=='act'?1.3:1),Math.sign(hx)||1,e);if(W.hold)return}}
  // things in the air
  for(const s of W.shots){s.l-=dt;if(s.aim&&!s.aim.dead){const m=Math.hypot(s.aim.x-s.x,s.aim.y-18-s.y)||1;s.vx=(s.aim.x-s.x)/m*300;s.vy=(s.aim.y-18-s.y)/m*300}s.x+=s.vx*dt;s.y+=(s.vy||0)*dt;
    for(const e of W.foes)if(!e.dead&&!s.hit.has(e)&&Math.abs(e.x-s.x)<22*e.sc&&s.y>e.y-46*e.sc&&s.y<e.y+10){s.hit.add(e);strike(e,s.m,0,Math.sign(s.vx),s.o||{pet:1,type:'light',po:6});if(s.pet||s.o?.ret)s.l=0}
    if(!s.pet)for(const e of W.eyes)if(!e.on&&Math.hypot(e.x-s.x,e.y-s.y)<34)wake(e);
    if(b&&!s.hit.has(b)&&Math.abs(b.x-s.x)<42&&s.y>b.by-115){s.hit.add(b);bossMagic(s.m,900,s.o||{type:'light',pet:1,po:5});if(s.pet)s.l=0;hud()}}
  W.shots=W.shots.filter(s=>s.l>0);
  for(const s of W.balls){if(s.wait>0){s.wait-=dt;continue}s.l-=dt;s.x+=s.vx*dt;if(!s.roll&&!s.wave&&!s.fly)s.vy+=700*dt;s.y+=s.vy*dt;if(s.y>s.floor-s.r&&!s.roll&&!s.wave){s.l=0;puff(s.x,s.y,7,'#7a80b8')}
    if(s.l>0&&Math.abs(s.x-f.x)<s.r+10&&(s.wave?f.y>s.floor-20:Math.abs(s.y-f.y+24)<s.r+22)&&f.safe<=0&&!(f.roll>0)){s.l=0;hurt(foeHit()*1.1,Math.sign(s.vx),s.wave?null:s,s.wave?'':'ball');if(W.hold)return}}
  W.balls=W.balls.filter(s=>s.l>0);
  // the pet
  const pt=W.pet,r=R(),tx=f.x-f.face*38,pl=r.pl[r.p]||1;pt.mv=Math.abs(tx-pt.x)>14;pt.x+=(tx-pt.x)*Math.min(1,dt*4.500);pt.y+=((f.on?f.y:Math.min(f.y,pt.y+4))-pt.y)*Math.min(1,dt*7);if(pt.mv)pt.face=Math.sign(tx-pt.x);else pt.face=f.face;pt.c-=dt;W.guard=Math.min(1,(W.guard||0)+dt/Math.max(5,13-pl*.7));
  if(r.p=='p1')W.mp=Math.min(100,W.mp+dt*(.8+pl*.35));
  if(pt.c<0&&['p0','p2','p4'].includes(r.p)){const far=r.p=='p0'?120:270,e=W.foes.filter(e=>!e.dead&&Math.hypot(e.x-pt.x,e.y-pt.y)<far).sort((a,z)=>Math.abs(a.x-pt.x)-Math.abs(z.x-pt.x))[0],boss=b&&!['wait','calm','gone','ask'].includes(b.st)&&Math.abs(b.x-pt.x)<far+40,m=(.3+pl*.06)*(r.p=='p4'?1.700:1);
    if(e||boss){pt.c=r.p=='p4'?2:1.300;if(r.p=='p0'){if(e){pt.x=e.x-Math.sign(e.x-pt.x)*16;strike(e,m,0,Math.sign(e.x-f.x),{pet:1,type:'slash',po:6,any:1})}else{strike(b,m,1,0,{pet:1,type:'slash',po:4});hud()}}else{const q=e||{x:b.x,y:b.by-40},d=Math.hypot(q.x-pt.x,q.y-pt.y)||1;W.shots.push({x:pt.x,y:pt.y-22,vx:(q.x-pt.x)/d*300,vy:(q.y-pt.y)/d*300,aim:e,l:1.300,m,pet:1,hit:new Set(),col:r.p=='p4'?'#ff9a3c':'#8a80d0'})}}}
  // lamps
  if(W.armed&&W.armed<1&&f.on&&(W.armed+=dt)>.2)W.armed=1;
  const touch=hs=>W.armed!==1?-1:hs.findIndex(h=>!h.n&&!h.off&&Math.abs(h.x-f.x)<30&&Math.abs(h.y-(f.y-30))<36);
  for(const l of W.lamps){
    if(l.st==0&&f.x>l.a+70&&f.x<l.gate&&!api.must?.()){l.st=3;l.free=1;W.home={x:l.x+30,y:l.y};W.hp=Math.min(W.st.hp,W.hp+W.st.hp*.25);puff(l.x,l.y-134,24,'#ffe08a',200);say(l.x,l.y-170,'Lamp lit','#ffe08a',1.4,20);api.fx('lamp');hud()}
    if(l.st==0&&f.x>l.a+70&&f.x<l.gate){l.st=1;l.q=l==W.lamps[1]&&W.ord.length?dealOrder(W.ord[W.ordN]):deal();l.hang=hang(l.q,l.a,l.y);ask(l.q);api.fx('lamp');return}
    if(l.st==1){if(l.opt&&(f.x>l.gate+10||f.x<l.a-20)){l.st=3;l.free=1;l.hang=[];ask(null);continue}if(W.q!=l.q&&f.x>l.a+20){ask(l.q);return}const i=touch(l.hang);if(i>=0){const a=l.q.seq?0:answer(l,i);l.st=l.q.seq?stepHit(l,i):a==null?1:a?2:3;if(l.st==1)return;l.hang=[];W.home={x:l.x+30,y:l.y};return}}
  }
  const st=b&&!['wait','calm','gone'].includes(b.st)?null:W.stalls.find(q=>Math.abs(q.x-f.x)<70&&Math.abs(q.y-f.y)<60)||null;const of=W.q?null:b?.offer?b:W.lamps.find(l=>l.free&&f.x>l.a-10&&f.x<l.gate+10)||null;if(st!=W.stand||of!=W.offer){W.stand=st;W.offer=of;const s=$('qshop');s.hidden=!st&&!of;s.style.top=of?of==b?'150px':'178px':'';if(st||of)s.textContent=of?of==b?'Answer to break the shield':'Answer for a reward':STAND[st.k][2]}
  if(b)bossStep(b,f,dt,touch);
  const n=W.lamps.length+(b?2:0),on=W.lamps.reduce((s,l)=>s+(l.st==2?1:l.st==3?.5:0),0)+(b?2*(1-Math.max(0,b.hp)/b.max):0);
  if(!W.over)W.lit+=(on/n*.92-W.lit)*Math.min(1,dt*1.5);
  if(!W.over&&f.x>W.goal.x-14&&(!b||b.st=='calm')&&f.on){W.over=.01;api.fx('win');puff(f.x,f.y-30,40,'#ffe08a',300)}
}
function bossStep(b,f,dt,touch){
  b.t+=dt;b.hit-=dt;b.stun-=dt;const B=RPG.boss[b.id],dx=f.x-b.x,rage=1+(1-b.hp/b.max)*.5;
  if(b.st=='wait'){if(f.x>b.a+150&&f.on){const go=()=>{b.st='idle';b.t=0;hud()};W.home={x:b.a+20,y:b.y};if(b.met)go();else{b.met=1;talk([[b.id,B.pre[0]],['Wren',B.pre[1]]],go)}}return}
  if(b.st=='calm'){b.calm=Math.min(1,b.calm+dt);return}
  if(b.st=='ask'){b.by+=(b.y-b.by)*dt*6;b.x+=(b.a+520-b.x)*dt*3;b.d=-1;const i=touch(b.hang);if(i>=0){const ok=answer(b,i);if(ok==null)return;b.q=null;b.hang=[];b.t=0;if(ok){if(!b.opt)b.next-=.33;b.wall=0;b.offer=0;b.kept=null;b.po=0;if(b.id=='garden')b.last=W.st.type;b.stun=5;b.st='idle';b.t=-4.500;W.shake=.3;say(b.x,b.by-130,'Shield broken!','#ffe08a',1.500,21)}else{if(!b.opt)b.hp=Math.min(b.max,b.hp+b.max*.05);b.kept=null;b.offer=0;b.again=5;b.st='idle'}}return}
  if(b.hp<=0){b.hp=0;b.st='calm';W.balls=[];ask(null);bump('boss');hud();W.shake=.4;for(let k=0;k<5;k++)puff(b.x,b.by-50,18,'#ffe08a',340);api.fx('win');talk(B.post.map((s,i)=>[i==0||B.post.length==2&&b.id!='wood'?b.id:'Wren',s]),()=>{});return}
  if(b.again>0)b.again-=dt;
  if(b.wall>0&&(b.wall-=dt)<=0){b.offer=0;b.kept=null;say(b.x,b.by-130,'The shield fades','#cfe0ff',1.400,19)}
  if(b.hp/b.max<b.next&&b.next>.05&&b.st=='idle'&&!api.must?.()){b.next-=.33;b.wall=12;b.offer=1;b.kept=null;say(b.x,b.by-130,'Shield up!','#9cc8f5',1.500,21);api.fx('block')}
  else if(b.hp/b.max<b.next&&b.next>.05&&b.stun<=0&&!(b.again>0)&&(b.st=='idle')&&b.by>=b.y-2){b.st='ask';b.t=0;W.balls=[];b.q=deal();b.hang=hang(b.q,b.a,b.y);ask(b.q);api.fx('lamp');return}
  if(b.st=='idle'){if(b.stun<=0)b.d=Math.sign(dx)||1;if(b.t>.95/rage){b.st='warn';b.t=0;b.p=B.pat[b.c++%B.pat.length]}}
  else if(b.st=='warn'){if(b.t>.6/rage){b.st='act';b.t=0;b.n=0;b.tx=f.x;if(b.p=='slam'){b.vy=-760;b.vx=Math.max(-330,Math.min(330,dx/.78))}}}
  else{const p=b.p,B1=o=>{W.balls.push({x:b.x+b.d*30,y:b.by-60,r:11,l:3,floor:b.y,...o});api.fx('throw')};let end=.5;
    if(p=='lob'){end=1.100;if(b.n<3&&b.t>b.n*.32){const T=.9;B1({vx:(f.x+(b.n-1)*70-b.x)/T,vy:(40-350*T*T)/T});b.n++}}
    if(p=='roll'){end=.900;if(b.n<2&&b.t>b.n*.500){B1({x:b.x+b.d*40,y:b.y-13,vx:b.d*215,vy:0,r:13,roll:1});b.n++}}
    if(p=='fan'){end=.800;if(b.n<1){for(let i=-2;i<=2;i++){const a=Math.atan2(f.y-24-b.by+60,dx)+i*.24;B1({vx:Math.cos(a)*205,vy:Math.sin(a)*205,fly:1,r:9,l:2.600,floor:b.y+4})}b.n++}}
    if(p=='rain'){end=1.500;if(b.n<5&&b.t>b.n*.200){W.balls.push({x:Math.max(b.l,Math.min(b.r,f.x+(b.n-2)*74+(Math.random()-.5)*20)),y:b.y-330,vx:0,vy:260,r:12,l:3,floor:b.y,wait:.6});b.n++}}
    if(p=='charge'){end=1.100;b.x+=b.d*430*dt;if(b.x<b.l+20||b.x>b.r-20){b.x=Math.max(b.l+20,Math.min(b.r-20,b.x));b.t=9;W.shake=.3;if(RPG.bossRule[b.id].trick=='wall'){topple(b,3.8);return}b.po=(b.po||0)+30}}
    if(p=='slam'){end=9;b.vy+=1950*dt;b.by+=b.vy*dt;b.x=Math.max(b.l+20,Math.min(b.r-20,b.x+b.vx*dt));if(b.by>=b.y){b.by=b.y;W.shake=.3;for(const q of[-1,1])W.balls.push({x:b.x+q*30,y:b.y-8,vx:q*270,vy:0,r:13,wave:1,l:1,floor:b.y});api.fx('slam');b.t=99}}
    if(p=='summon'){end=.6;if(b.n<1){b.n++;if(W.foes.filter(e=>!e.dead&&e.pal).length<2)for(const q of[-1,1]){const hp=Math.round(12+W.L*5);W.foes.push({k:'blob',x:b.x+q*70,y:b.y,y0:b.y,gy:b.y,a:b.l,b:b.r,d:q,t:0,hp,max:hp,s:'go',c:1,kx:0,hurt:0,ice:0,sc:1,pal:1})}}}
    if(b.t>end){b.st='idle';b.t=0}}
  if(Math.abs(dx)<38+HW&&f.y>b.by-88&&b.stun<=0)hurt(foeHit()*(b.st=='act'?1.500:1.100),Math.sign(dx)||1,b);b.po=Math.max(0,(b.po||0)-dt*2.5);if(b.burn>0){const a=Math.ceil(b.burn*2);b.burn-=dt;if(Math.ceil(b.burn*2)!=a&&b.st!='ask')b.hp-=Math.max(1,W.st.atk*.07)}
}
function camera(dt){
  if(box)lens(Math.min(1,dt*3));
  const f=W.fox,wide=vw/vh>1.2;let tx=f.x-vw/2+f.face*vw*.14;
  const l=W.lamps.find(l=>l.st==1&&f.x>l.a);if(W.pzOn&&f.x>W.pzOn.a+90&&f.x<W.pzOn.gate-60)tx=W.pzOn.a+315-vw/2;if(l)tx=wide?l.a+125-vw*.45:l.a+265-vw/2;
  const b=W.boss;if(b&&!['wait','calm','gone'].includes(b.st))tx=b.st=='ask'?(wide?b.a+125-vw*.43:b.a+345-vw/2):Math.max(b.a+20,Math.min(b.a+690-vw,(f.x+b.x)/2-vw/2));
  const ty=Math.min(70,Math.max(-260,f.y+20)),lock=l?l.y:b&&!['wait','calm','gone'].includes(b.st)?b.y:null;
  W.cam.x+=(tx-W.cam.x)*Math.min(1,dt*5);W.cam.y+=((lock??(ty<-70?ty+70:ty>0?ty:0))-W.cam.y)*Math.min(1,dt*4);W.cam.x=Math.max(-140,Math.min(W.end+120-vw,W.cam.x));
}
function finish(){
  const ac=W.acorns.filter(a=>a.got).length,r=R(),x={id:W.id,stage:W.stage,stars:1+(!W.rests||W.asks>2&&W.good==W.asks?1:0)+(ac==3?1:0),coins:W.coins,loot:W.loot,kills:W.kills,good:W.good,asks:W.asks,acorns:ac,L:W.L,lv0:W.lv0,gifts:[]};
  if(!W.hits){bump('clean');x.clean=1}
  r.coins+=W.coins;gainXp((30+W.L*12)*W.st.xp);
  if(W.boss){const B=RPG.boss[W.id];for(const g of[B.gift[1],B.pet,B.armour])if(g&&!r.own.includes(g)){r.own.push(g);if(g[0]=='p')r.pl[g]=1;x.gifts.push(g)}}
  if(W.asks>2&&W.good==W.asks){x.perfect=1;r.ore+=1;x.loot.ore+=1;r.coins+=30+W.L*10;x.coins+=30+W.L*10}
  x.lv=r.lv;stop();api.done(x);
}
function frame(now){
  if(!run)return;requestAnimationFrame(frame);
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  if(!W.hold){acc+=dt;while(acc>1/120&&!W.hold&&run){step(1/120);acc-=1/120}if(!run)return;camera(dt);
api.music(W.boss&&!['wait','calm','gone'].includes(W.boss.st)?'boss':W.id)}
  else{W.t+=dt;acc=0}
  $('qstb').style.width=Math.max(0,W.stm/W.st.st*100)+'%';const ml=$('qdf'),lt=!W.fox.on&&has('g4')?'Slam':key.l||key.r||!W.fox.on?'Roll':'Guard';if(ml.textContent!=lt)ml.textContent=lt;$('qtl').parentNode.style.opacity=W.tcd>0?.5:1;if(W.boss)$('qbpo').style.width=Math.min(100,(W.boss.po||0)/1.5)+'%';
  draw(dt);
}
function size(){
  const r=cv.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1);if(!r.width||!W)return;
  cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);const wide=r.width>r.height*1.2;box={w:r.width,h:r.height,dpr,wide,s:Math.min(r.width/(wide?700:420),r.height/370)};gfx?.size(r.width,r.height);lens(1);fit();
}
// closer while running, wider for questions and bosses
function lens(k){
  const b=W.boss,busy=W.pzOn||W.lamps.some(l=>l.st==1&&W.fox.x>l.a)||(b&&!['wait','calm','gone'].includes(b.st)),z=busy?1:box.wide?1.150:1.360;
  W.zoom=(W.zoom||z)+(z-(W.zoom||z))*k;const s=box.s*W.zoom,o=vw;scale=s*box.dpr;vw=box.w/s;vh=box.h/s;W.floor=vh>400&&!box.wide?vh*.13:vh*.22;if(k<1)W.cam.x+=(o-vw)/2;
}
function start(id,stage,from){
  W=build(id,stage);const st=stats();Object.assign(W,{st,t:0,lit:0,hp:st.hp,mp:50,coins:0,kills:0,hits:0,rests:0,good:0,asks:0,asked:0,qi:0,lv0:R().lv,cam:{x:-140,y:0},hold:0,pause:0,over:0,stop:0,shake:0,flash:0,ring:0,bolt:0,guard:1,pep:0,calm:0,ordN:0,stm:st.st,rest:0,tcd:0,rip:0,line:null,wind:0,last:0,loot:{gems:[],ore:0},q:null,qs:api.questions(id,W.lamps.length+8),ord:api.orders(id),
    fox:{x:0,y:0,vx:0,vy:0,face:1,on:null,coy:0,buf:0,two:1,run:0,sq:0,safe:0,atk:0,atkT:.3,combo:0,chain:0,roll:0,cool:0,ouch:0,done:new Set()},pet:{x:-40,y:0,face:1,c:2}});
  W.home={x:0,y:0};W.ok={x:0,y:0};W.must=!!api.must?.();
  if(from?.lamp?.length){from.lamp.forEach((s,i)=>{const l=W.lamps[i];if(l&&s>1){l.st=s;W.home={x:l.x+30,y:l.y}}});Object.assign(W,from.n);W.acorns.forEach((a,i)=>a.got=from.ac[i]);W.foes.forEach(e=>{if(e.x<W.home.x)e.dead=1});W.chests.forEach(h=>{if(h.x<W.home.x)h.open=1});W.puz.forEach(p=>{if(p.a<W.home.x)p.done=1});W.cages.forEach(h=>{if(h.x<W.home.x)h.free=9});W.ok=W.home;back(W.home)}
  loadPics();key={};acc=0;last=0;run=true;$('qmsg').hidden=true;$('qtip').hidden=true;ask(null);size();hud();requestAnimationFrame(frame);
  const r=R(),k='i'+id;if(!from&&stage==1&&!r.seen[k]){r.seen[k]=1;api.save();const how=!r.seen.how;r.seen.how=1;talk(RPG.intro[id].map(s=>['Wren',s]),()=>{if(how)panel(`<h2>How to fight</h2><p><b>Hit</b> to swing, or hold it and let go for a charged blow. Green is your stamina, so don't just hammer away.</p><p><b>Guard</b> while standing still. Raise it at the last moment for a perfect guard. While moving, the same button rolls.</p><p>Every monster has a weakness. Watch what your hits say, and switch weapons with <b>Swap</b>.</p>`,()=>{})})}
}
const release=()=>{held.clear();for(const k in key)key[k]=false;document.querySelectorAll('#qpad .dn,#qx .dn').forEach(b=>b.classList.remove('dn'))};
function stop(){run=false;key={};$('qshop').hidden=true;$('qtip').hidden=true;if(W){W.stand=null;ask(null)}api.leave()}
const press=(k,on)=>{if(on&&!key[k]&&W&&!W.hold){if(k=='j')W.fox.buf=.13;if(k=='a'){W.fox.hold=0;W.fox.full=0;swing()}if(k=='m')cast();if(k=='s')swapW();if(k=='t')gadget()}const was=key[k];key[k]=on;if(on&&!was&&k=='d'&&W&&!W.hold)defend();if(!on&&was&&k=='a'&&W&&!W.hold){const f=W.fox;if(f.full&&!(f.atk>0))heavy();f.full=0;f.hold=0}};
function swapW(){const r=R(),f=W.fox;if(!r.w2||W.over||f.atk>0)return;[r.w,r.w2]=[r.w2,r.w];const hp=W.hp/W.st.hp;W.st=stats();W.hp=hp*W.st.hp;W.stm=Math.min(W.stm,W.st.st);say(f.x,f.y-76,RPG.weapons[r.w][0],'#ffe08a',1,16);api.fx('page');gfx?.regear?.();hud();api.save()}
const KEYS={q:'s',e:'t',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'j',' ':'j',a:'l',d:'r',w:'j',x:'a',j:'a',c:'m',k:'m',Shift:'d',l:'d',z:'d'};
addEventListener('keydown',e=>{if(!run||W.hold)return;const k=KEYS[e.key]||KEYS[e.key.toLowerCase()];if(k){e.preventDefault();if(!e.repeat)press(k,true)}});
addEventListener('keyup',e=>{const k=KEYS[e.key]||KEYS[e.key.toLowerCase()];if(k&&run)press(k,false)});
// thumbs: several at once, and they may slide from one arrow to the other
const pad=$('qpad'), held=new Map(), upd=()=>{const on=new Set(held.values());for(const k of['l','r','j','a','m','d','s','t'])if(!!key[k]!=on.has(k))press(k,on.has(k));document.querySelectorAll('#qpad button,#qx button').forEach(b=>b.classList.toggle('dn',on.has(b.dataset.k)))};
const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#qpad button,#qx button')?.dataset.k;
for(const pd of[pad,$('qx')])pd.addEventListener('pointerdown',e=>{const k=at(e);if(!k||!run)return;e.preventDefault();e.target.releasePointerCapture?.(e.pointerId);held.set(e.pointerId,k);upd()});
addEventListener('pointermove',e=>{if(!held.has(e.pointerId))return;const k=at(e);if(k&&k!=held.get(e.pointerId)){held.set(e.pointerId,k);upd()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(held.delete(e.pointerId))upd()});
for(const pd of[pad,$('qx')])pd.addEventListener('contextmenu',e=>e.preventDefault());
function pause(){
  if(!W||!run||!$('qmsg').hidden)return;
  panel(`<h2>Paused</h2><div class="tg"><button data-sw="music">Music: ${api.set('music')?'on':'off'}</button><button data-sw="snd">Sounds: ${api.set('snd')?'on':'off'}</button></div>`,()=>{},'Keep playing');
  $('qmsg').onclick=e=>{const b=e.target.closest('[data-sw]');if(b){api.set(b.dataset.sw,1);$('qmsg').hidden=true;pause()}};
}
$('qpause').onclick=pause;$('qbag').onclick=()=>counter('use');$('qshop').onclick=()=>W?.offer?bonus(W.offer):visit(W?.stand?.k);
$('qask').onclick=e=>{const k=e.target.closest('[data-qc]')?.dataset.qc,p=$('qask');if(k=='fold'||p.classList.contains('fold')){p.classList.toggle('fold');fit();return}if(k=='say'&&W.q){const q=W.q;api.speak(q.q+'. '+q.opts.map((o,i)=>LET[i]+'. '+o).join('. '));return}if(k=='read'&&W.q&&!W.hold){const g=W.q.gone||[];ask(W.q);g.forEach(i=>$('qo'+i)?.classList.add('out'));return}const b=e.target.closest('[data-u]');if(b&&!b.disabled)use(b.dataset.u)};
addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(size).observe(cv);
// hand over the 3D painter once its library has arrived
function use3d(make){
  try{gfx=make($('q3d'),api);const a=portrait('hero');$('q3d').hidden=false;if(run)size();document.querySelectorAll('img').forEach(i=>{const w=flat.get(i.src);if(w)i.src=portrait(w)});return !!a}catch(e){console.warn('3D is not available here',e);gfx=null;return false}
}
return{has,find:(...a)=>find(...a),get knowAll(){return has('l4')},use3d,get is3d(){return !!gfx},get art(){return gfx?.kit},shelf,buy,flask,bag,start,stop,stats,need,portrait,lvOf,up,bump,gainXp,deal,bank(){if(W&&run){R().coins+=W.coins;W.coins=0;api.save()}},get running(){return run},
  save:()=>run&&W?{id:W.id,stage:W.stage,from:{lamp:W.lamps.map(l=>l.st),ac:W.acorns.map(a=>!!a.got),n:{coins:W.coins,kills:W.kills,hits:W.hits,good:W.good,asks:W.asks,mp:W.mp,asked:1}}}:null,
  test:{riddle,visit,view:()=>[vw,vh],cam:d=>camera(d),draw:()=>draw(),info:()=>gfx&&[gfx.info.calls,gfx.info.triangles,gfx.level],use,counter,step,build,press,cast,get W(){return W},set run(v){run=v}}};
}
