// Between the Lines: a motorcycle ride through busy traffic. Hold a side of the screen to lean. The closer you pass, the more it pays.
// Saves keep the ids of bikes and roads, so only add to the ends.
function makeMoto(api){
const R=Math.random,PI=Math.PI,pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),LN=34,W2=LN*2,FAR=1700,SEG=50,fmt=n=>Math.round(n).toLocaleString('en-US'),$=i=>document.getElementById(i);
// id, name, words, price, top speed, handling, balance, colours
const BIKES=[['wasp','Paper Wasp','Light, friendly and always starts first time.',0,480,1,1,'#f2b23e','#2a2d3a'],['fern','Green Heron','Turns the moment you think of it.',900,505,1.28,1,'#3fa87a','#fff4dc'],['brick','Brickwork','Heavy and calm. It holds a wheelie all day.',2200,530,1.05,1.7,'#c0482f','#e8dcc2'],['owl','Midnight Owl','Quiet, quick and good at dark roads.',4500,570,1.25,1.25,'#4a4fa8','#c8d4ff'],['comet','Copper Comet','The fastest thing on two wheels.',9000,630,1.42,1.4,'#e0784a','#ffe9a8']];
const UP={eng:['Engine','A higher top speed'],tyr:['Tyres','Sharper turning'],brk:['Brakes','Slows down faster'],hel:['Lucky helmet','Longer safe time after a fall']},UPC=n=>Math.round(140*1.8**n);
const ROAD=[{id:'coast',n:'Sunset coast',need:0,sky:'#ffb48a',fog:'#ffcba4',top:'#ffe8d8',low:'#8a6a7a',sun:'#ffd09a',gr:['#d8b878','#cfae6c'],rd:'#5b5566',ln:'#fff4dc',glow:1.1,m:'harbour'},{id:'wood',n:'Green valley',need:2500,sky:'#9ad4ee',fog:'#cfe8ea',top:'#ffffff',low:'#7a9a6a',sun:'#fff0c8',gr:['#86b85e','#7bad55'],rd:'#5a5f68',ln:'#ffffff',glow:.9,m:'market'},{id:'city',n:'Lantern city',need:7000,sky:'#1d2450',fog:'#2c356e',top:'#a8b8ff',low:'#3a3a6a',sun:'#b8c4ff',gr:['#2c3358','#283052'],rd:'#343a55',ln:'#ffe9a8',glow:1.9,m:'arts'},{id:'snow',n:'Snowy pass',need:14000,sky:'#b4cdea',fog:'#dce8f4',top:'#ffffff',low:'#a8bcdc',sun:'#ffe8d0',gr:['#f0f6fc','#e4eef8'],rd:'#68707e',ln:'#fff4dc',glow:1,m:'star'}];
const MI=[['close','Pass %n cars closely in one ride',n=>8+n*5],['split','Slip between two cars %n times in one ride',n=>1+n],['dist','Ride %n m in one go',n=>1200+n*700],['wh','Hold wheelies for %n seconds in one ride',n=>4+n*3],['combo','Reach a streak of %n',n=>4+n*2],['coin','Pick up %n coins in one ride',n=>12+n*8]];
let A,K,S,GE,G=null,F={},mode='',OV=null;
const fresh=()=>({v:1,at:0,n:0,c:60,best:0,far:0,tot:0,own:['wasp'],bike:'wasp',road:'coast',two:0,up:{},lv:1,mi:null,runs:0}),save=()=>{S.at=Date.now();api.save(S)};
const BK=()=>BIKES.find(b=>b[0]==S.bike)||BIKES[0],newMi=()=>{const h=(S.mi||[]).map(m=>m.k),q=pick(MI.filter(m=>!h.includes(m[0])));return{k:q[0],n:q[2](S.lv)}},miTxt=m=>MI.find(q=>q[0]==m.k)[1].replace('%n',fmt(m.n));
/* the shapes. Everything faces away from you, down the road (-z) */
const wheel=(k,x,z,r,w=2.4)=>k.add('c','#22242c',[x,r,z],[r,w,r],[0,0,PI/2],0,.8).add('c','#b8bec8',[x,r,z],[r*.5,w+.25,r*.5],[0,0,PI/2],.6,.35);
const lights=(k,w,y,z,c='#ff5a4a')=>{for(const s of[-1,1])k.add('b',c,[s*w,y,z],[1.8,1.1,.5],[0,0,0],0,.3,1.5)};
const CAR={
 car(k,c){k.add('b',c,[0,6.4,0],[9.8,3.6,20],[0,0,0],.15,.35).add('b',c,[0,8.6,-2],[9.2,1.6,17],[0,0,0],.15,.35).add('b','#2a3648',[0,12.4,1.5],[7.9,3.3,9.5],[0,0,0],.2,.15).add('b',c,[0,15.5,1.5],[7.6,.9,8.6],[0,0,0],.15,.35).add('b','#d8dce4',[0,4.4,20.2],[8.8,1.1,.8],[0,0,0],.5,.4);lights(k,7.4,8,20.1);lights(k,7,7.2,-20.2,'#fff4c8');for(const x of[-9,9])for(const z of[-12,12])wheel(k,x,z,3.9)},
 van(k,c){k.add('b',c,[0,13,2],[10.4,9.6,20],[0,0,0],.05,.5).add('b',c,[0,8,-20],[10,5,5],[0,0,0],.05,.5).add('b','#2a3648',[0,17,-17.6],[9,4,1.4],[-.3,0,0],.2,.15).add('b','#ffffff',[0,14,22.2],[.4,8,.3]).add('b','#2a3648',[-5,17.5,22.1],[3.6,3,.4],[0,0,0],.2,.15).add('b','#2a3648',[5,17.5,22.1],[3.6,3,.4],[0,0,0],.2,.15);lights(k,8.6,7,22.3);for(const x of[-9.4,9.4])for(const z of[-14,13])wheel(k,x,z,4.2)},
 truck(k,c){k.add('b','#e8e2d6',[0,19,10],[11.6,14,31],[0,0,0],0,.6).add('b',c,[0,19,10],[11.8,3,31.2],[0,0,0],0,.5).add('b',c,[0,14,-33],[10.6,11,8],[0,0,0],.1,.4).add('b','#2a3648',[0,19,-41],[9,4.5,.6],[0,0,0],.2,.15).add('b','#4a4f5a',[0,4,4],[8,2,38]).add('c','#a8aeb8',[0,19,41.4],[.5,12,.5],[0,0,0],.6,.3);lights(k,9.6,6.8,41.4);for(const x of[-9.8,9.8])for(const z of[-32,14,28])wheel(k,x,z,5)},
 bus(k,c){k.add('b',c,[0,17,0],[11.6,13.4,39],[0,0,0],.05,.45).add('b','#fff8e8',[0,31,0],[11,1.2,37]).add('b','#2a3648',[0,21,39.1],[9,4.6,.5],[0,0,0],.2,.15).add('b','#ffe08a',[0,28,39.2],[7,1.5,.4],[0,0,0],0,.3,1.2);for(const s of[-1,1])for(let i=0;i<6;i++)k.add('b','#2a3648',[s*11.6,20.5,-31+i*12.4],[.4,4.4,5],[0,0,0],.2,.15);lights(k,9.6,8,39.3);for(const x of[-9.8,9.8])for(const z of[-24,24])wheel(k,x,z,5)}};
const VT=[['car',10,20],['car',10,20],['car',10,20],['van',10.6,25],['truck',12,41],['bus',12,39]],COL=['#d8513b','#4a8ac0','#f2ecdc','#5aa884','#e8a83a','#8a6ab8'];
const bikeKit=b=>{const k=K.kit(),c=b[7],d=b[8];wheel(k,0,13,6.6,2.2);k.add('b','#3a3f4a',[0,8,2],[2.6,3,8],[0,0,0],.6,.35).add('s','#8a919c',[0,8,-1],[4,4,5],[0,0,0],.7,.3).add('s',c,[0,14,-4.5],[4.2,4,8],[-.12,0,0],.25,.25).add('b',d,[0,15.4,8],[3.2,1.4,8],[.14,0,0],0,.7).add('b',c,[0,16.6,16],[3,1.5,5],[.4,0,0],.25,.3).add('b','#ff5a4a',[0,16.4,20.4],[2.4,1,.5],[0,0,0],0,.3,2).add('s',c,[0,17,-13],[4.4,5,5],[0,0,0],.25,.25).add('b','#bfe4f4',[0,22,-13],[3.2,3,.5],[-.6,0,0],.1,.1,.2).add('c','#a8aeb8',[4.4,8,12],[1.5,7,1.5],[1.5,0,0],.8,.25).add('c','#a8aeb8',[-4.4,8,12],[1.5,7,1.5],[1.5,0,0],.8,.25).add('b','#ffffff',[0,11,21],[2.6,1.8,.4]);k.add('c','#2a2d3a',[0,20.5,-9.5],[.8,9.5,.8],[0,0,PI/2]);for(const s of[-1,1])k.add('c','#3a3f4a',[s*8.6,20.4,-9.3],[1.2,2,1.2],[0,0,PI/2]).add('c','#3a3f4a',[s*7,24,-10.4],[.4,3.5,.4]).add('s','#c8dcec',[s*7,27,-10.2],[2.6,1.7,.8],[0,0,0],.5,.15);return k};
const frontKit=b=>{const k=K.kit();wheel(k,0,-17,6.6,1.8);for(const s of[-1,1])k.add('c','#c8ced8',[s*2.4,12.5,-14.6],[.7,7,.7],[.32,0,0],.8,.25);k.add('b',b[7],[0,13.6,-17],[2.2,.7,5],[0,0,0],.25,.3).add('q','#fff4c8',[0,17.5,-18],2.6,[0,0,0],0,.2,2);return k};
const SIDE={
 coast(k){k.add('t','#a8764a',[0,26,0],[2.4,28,2.4],[0,0,.09]);for(let i=0;i<8;i++){const a=i/8*6.283;k.add('s',i%2?'#4f9a5a':'#6ab068',[2-Math.sin(a)*13,54,Math.cos(a)*13],[13,1.6,4.4],[0,a+PI/2,-.35])}k.add('s','#8a5a34',[3,51,2],2.8).add('i','#c8a468',[15,2,8],[8,4,6])},
 wood(k){k.add('t','#7a5038',[0,14,0],[4,15,4]);for(let i=0;i<5;i++)k.add('i',['#5f9e4a','#74b35a','#8cc46a'][i%3],[Math.sin(i*2.4)*11,34+i*5,Math.cos(i*2.4)*10],[17-i,14,16-i]);k.add('i','#6aa84f',[20,5,9],[9,7,8])},
 city(k){k.add('b','#3a4478',[0,75,0],[28,75,26],[0,0,0],0,.6).add('b','#4a558e',[0,152,0],[30,3,28]);for(let i=0;i<8;i++)for(let j=0;j<3;j++)if((i*7+j*5)%4)for(const s of[-1,1])k.add('b',(i+j)%3?'#ffd880':'#ffb86a',[s*28.3,14+i*17,-16+j*16],[.5,5,4.4],[0,0,0],0,.3,1.4);for(let i=0;i<8;i++)for(let j=0;j<3;j++)if((i*5+j*3)%4)k.add('b','#ffd880',[-17+j*17,14+i*17,26.300],[4.4,5,.5],[0,0,0],0,.3,1.3);k.add('b',['#ff8aa0','#6ad8d0'][0],[0,40,27],[16,6,1],[0,0,0],0,.3,1.5)},
 snow(k){k.add('t','#6b4632',[0,9,0],[3.6,10,3.6]);for(let i=0;i<4;i++)k.add('k','#3f7a72',[0,20+i*13,0],[21-i*4.4,11,21-i*4.4]).add('k','#ffffff',[0,24+i*13,0],[15-i*3.4,7.5,15-i*3.4]);k.add('s','#ffffff',[18,2,8],[13,6,10])}};
const SH={
 coin(k){k.add('d','#f8c030',[0,0,0],[5,1.1,5],[1.57,0,0],.6,.25,.35).add('d','#ffe48a',[0,0,0],[3.3,1.4,3.3],[1.57,0,0],.5,.25,.4)},
 blink(k){k.add('q','#ffb02e',[0,0,0],2.6,[0,0,0],0,.2,2.6)},
 post(k){k.add('c','#5a6474',[0,31,0],[1.3,31,1.3],[0,0,0],.5,.4).add('c','#5a6474',[10,61,0],[.9,11,.9],[0,0,1.4],.5,.4).add('b','#ffe9a8',[19,62,0],[5,1.3,2.6],[0,0,0],0,.3,1.9)},
 cone(k){k.add('k','#f0703a',[0,6,0],[3.6,6.5,3.6]).add('b','#f0703a',[0,.6,0],[5,.7,5]).add('t','#ffffff',[0,6,0],[2.2,1.4,2.2])}};
const geoOf=f=>{const q=K.kit();f(q);return q.geo()};
/* the road bends and rolls away from you, but is always straight under the wheels */
const C=z=>Math.sin(z/1500)*260+Math.sin(z/640+1)*46,C1=z=>Math.cos(z/1500)*.1733+Math.cos(z/640+1)*.0719,Hh=z=>Math.sin(z/1100+2)*62+Math.sin(z/470)*9,H1=z=>Math.cos(z/1100+2)*.0564+Math.cos(z/470)*.0191;
const at=(z,o=0,y=0)=>{const q=z-G.d;return[C(z)-C(G.d)-C1(G.d)*q+o,Hh(z)-Hh(G.d)-H1(G.d)*q+y,-q]},yaw=z=>-(C1(z)-C1(G.d)),tilt=z=>H1(z)-H1(G.d);
function world(){
  const t=ROAD.find(r=>r.id==S.road)||ROAD[0],s=A.world({sky:t.sky,fog:[t.fog,560,FAR-90],top:t.top,low:t.low,sun:t.sun,power:2.4,fill:1.45,span:230,fov:56,near:3,far:2600,glow:t.glow,dir:[.5,1,.35]});F={p:{},t};
  const seg=(a,i)=>geoOf(k=>{k.add('b',t.gr[i],[0,-3.2,0],[1100,2.4,SEG*.66],[0,0,0],0,1).add('b',t.rd,[0,-2.400,0],[W2+16,2.500,SEG*.66],[0,0,0],0,.9);for(const s of[-1,1])k.add('b',t.ln,[s*(W2+3),.12,0],[1,.12,SEG*.66],[0,0,0],0,.6,.15).add('b','#c8ced8',[s*(W2+15),8,0],[.8,2.200,SEG*.66],[0,0,0],.5,.4).add('b','#8a919c',[s*(W2+15),3.500,0],[.9,4,1.200],[0,0,0],.4,.5);
    for(const x of[-LN,0,LN])if(x==0&&S.two)for(const o of[-1.700,1.700])k.add('b','#ffd25e',[o,.12,0],[.8,.12,SEG*.66],[0,0,0],0,.6,.25);else if(a)k.add('b',t.ln,[x,.12,0],[.9,.12,13],[0,0,0],0,.6,.15)});
  F.p.s0=A.pool(seg(1,0),44);F.p.s1=A.pool(seg(1,1),44);F.p.side=A.pool(geoOf(SIDE[t.id]),64);for(const k in SH)F.p[k]=A.pool(GE(k),k=='coin'?70:30,K.M,k!='coin');
  F.v={};for(const k in CAR)for(let i=0;i<COL.length;i++)F.v[k+i]=null;
  const b=BK();F.bike=K.grp([0,0,0]);F.lean=K.grp([0,0,0]);F.wh=K.grp([0,0,13]);const inn=K.grp([0,0,-13]);F.bike.add(F.lean);F.lean.add(F.wh);F.wh.add(inn);inn.add(bikeKit(b).mesh(),F.fr=K.grp([0,0,0],frontKit(b).mesh()));
  F.rig=K.heroRig();const m=F.rig.root;m.rotation.y=PI;m.scale.setScalar(.52);m.position.set(0,4,6);F.man=K.grp([0,0,0],m);inn.add(F.man);seat(0);s.add(F.bike);const h=K.halo('#fff0c0',90,.32);h.position.set(0,14,-34);inn.add(h);F.halo=h;api.music(t.m);
}
// sit the rider on the saddle: knees up, hands on the bars, sword left at home
function seat(t){F.rig.pose({t,mv:false,ph:0,k:1,guard:1});const b=F.rig.body;b.rotation.x=.32;for(const l of b.children){if(l.position.y==0&&Math.abs(Math.abs(l.position.x)-3.600)<.01){l.rotation.set(-1.300,0,Math.sign(l.position.x)*.42);for(const q of l.children)if(q.position.y<-10)q.rotation.x=1.750}}if(!F.nw){F.nw=1;b.traverse(q=>{if(q.isGroup&&q.position.y==-7.800&&q.position.z==1)q.visible=false})}}
const vpool=(k,i)=>F.v[k+i]??=A.pool(geoOf(q=>CAR[k](q,COL[i])),14);
/* traffic */
function begin(){
  A.close();mode='ride';S.runs++;OV=null;G={d:0,x:LN*.5,vx:0,v:260,wh:0,wt:0,wo:0,t:0,score:0,c:0,combo:0,ct:0,best:0,close:0,split:0,wsec:0,veh:[],co:[],next:520,cnext:380,inv:1.200,falls:0,shake:0,hd:null,msg:[],line:[]};world();cam(1);save();bar();hud();if(S.runs<3)A.toast('Hold the left or right side to lean. Squeeze past the traffic to score!',4200)}
function lay(){
  const hard=Math.min(1,G.d/26000);while(G.next<G.d+FAR){const n=R()<.3+hard*.35?2:R()<.12+hard*.12?3:1,l=[0,1,2,3].sort(()=>R()-.5).slice(0,n);
    for(const i of l){const q=VT[Math.floor(R()*(G.d<2500?4:6))],on=S.two&&i<2;G.veh.push({k:q[0],hw:q[1],hl:q[2],c:Math.floor(R()*COL.length),l:i,o:(i-1.500)*LN+(R()-.5)*5,z:G.next+(R()-.5)*70,v:on?-(120+R()*50):150+i*12+R()*46+hard*30,on,sw:!on&&R()<.1+hard*.22?1.500+R()*5:0,ph:R()*9})}G.next+=210-hard*62+R()*110}
  while(G.cnext<G.d+FAR){const o=pick([-LN,0,LN,-LN*1.500,-LN*.5,LN*.5,LN*1.500]);for(let i=0;i<5;i++)G.co.push({o,z:G.cnext+i*26});G.cnext+=520+R()*620}}
const say=(t,c='#ffe08a',s=22)=>{G.msg.push({t,c,s,a:0});if(G.msg.length>3)G.msg.shift()};
function reward(n,t,c,s){G.combo++;G.ct=3.600;G.best=Math.max(G.best,G.combo);const m=Math.min(8,1+Math.floor(G.combo/3))*(S.two?2:1),p=Math.round(n*m);G.score+=p;say(`${t} +${p}`,c,s)}
function fall(v){
  if(G.inv>0||G.dn)return;G.dn=1;G.dt=0;G.fv=G.v*.8;G.fr=R()<.5?-1:1;G.shake=1;G.wh=0;api.fx('slam');api.fx('hurt');A.letgo();for(let i=0;i<3;i++)A.puff(G.x,14,-8,18,['#ffd25e','#ffffff','#ff8a5c'][i],170,6)}
function down(){G.falls++;const n=G.falls,st=`${fmt(G.score)} points and ${G.c} coins so far.`;G.pause=1;if(n<=3)A.sheet(`<div class="amid"><h2>Down you go!</h2><p>The helmet did its job. ${st}</p>${A.big('up',n==1?'Answer one to get back on':`${n} right answers: get back on`)}${A.big('done','Finish the ride','','plain')}</div>`);else done()}
function up(){A.close();G.pause=0;G.dn=0;G.x=clamp(G.x,-W2+10,W2-10);if(S.two&&G.x<0)G.x=LN;G.vx=0;G.v=260;G.combo=0;G.inv=2.600+(S.up.hel||0)*.6;G.veh=G.veh.filter(q=>q.z<G.d-30||q.z>G.d+330);api.fx('level');bar()}
function done(){
  if(!G||mode=='end')return;const g=G,m=Math.floor(g.d/10),pay=g.c+Math.round(g.score/45),rec=g.score>S.best,out=[];S.best=Math.max(S.best,Math.round(g.score));S.far=Math.max(S.far,m);S.tot+=g.close;const V={close:g.close,split:g.split,dist:m,wh:g.wsec,combo:g.best,coin:g.c};S.mi=S.mi.map(q=>{if(V[q.k]>=q.n){out.push(miTxt(q));S.c+=70;S.lv++;return newMi()}return q});S.c+=pay;OV={n:pay,rec,g:{s:g.score,m,close:g.close,split:g.split,best:g.best},out};mode='end';G.pause=1;const was=S.seen||0,op=ROAD.filter(r=>r.need&&r.need<=S.best&&r.need>was);S.seen=Math.max(was,S.best);OV.op=op;save();api.gain?.(Math.min(12,4+Math.floor(g.score/600)));api.fx('win');endUi()}
function endUi(){const o=OV,g=o.g;A.top('');A.bar('');A.sheet(`<div class="amid"><h2>${o.rec&&g.s?'Your best ride yet!':'Good ride'}</h2><p style="font-size:34px;font-weight:800;margin:6px 0">${fmt(g.s)} points</p><p>${fmt(g.m)} m, ${g.close} close ${g.close==1?'pass':'passes'}, ${g.split} ${g.split==1?'split':'splits'}, best streak ${g.best}.</p><p style="font-weight:800;font-size:20px">${A.coin(22)} +${o.dbl?o.n*2:o.n} coins</p>${o.out.map(t=>`<div class="note"><b>Goal done: ${t}</b><p>+70 coins</p></div>`).join('')}${o.op.map(r=>`<div class="note"><b>New road open: ${r.n}</b></div>`).join('')}${A.big('go','Ride again')}${o.dbl||o.no||!o.n?'':A.big('dbl',`Answer one to win ${o.n} more`,'','plain')}${A.big('home','Back to the garage','','plain')}</div>`)}
/* the garage */
function menu(){
  mode='menu';G={d:0,x:LN*.5,vx:0,v:0,wh:0,veh:[],co:[],msg:[],inv:0,shake:0,next:260,cnext:9e9,t:0,menu:1};world();cam(1);A.bar('');A.top(`<div class="ap"><span>${A.coin(18)} ${fmt(S.c)}</span></div>`);const b=BK();
  A.sheet(`<h2>Between the Lines</h2><p>${S.best?`Your best is <b>${fmt(S.best)} points</b>.`:'Weave through the traffic. The closer you pass, the more it pays.'}</p>${A.big('go','Ride')}<div class="two2" style="margin-top:12px">${A.big('bikes','Bikes','','plain')}${A.big('ups','Upgrades','','plain')}</div>
  <h3>Road</h3><div class="two2">${ROAD.map(r=>`<button class="plain" data-a="road" data-v="${r.id}" ${S.best<r.need?'disabled':''} style="${S.road==r.id?'box-shadow:0 0 0 3px var(--coral)':''}">${r.n}${S.best<r.need?`<br><small>Score ${fmt(r.need)}</small>`:''}</button>`).join('')}</div>
  <h3>Traffic</h3><div class="two2"><button class="plain" data-a="two" data-v="0" style="${S.two?'':'box-shadow:0 0 0 3px var(--coral)'}">One way</button><button class="plain" data-a="two" data-v="1" style="${S.two?'box-shadow:0 0 0 3px var(--coral)':''}">Both ways<br><small>double points</small></button></div>
  <h3>Goals</h3>${S.mi.map(m=>`<p style="font-weight:700">${miTxt(m)} <span class="small">${A.coin(14)} 70</span></p>`).join('')}${A.big('study','Answer questions for coins','','plain')}<p class="small">This is only a game. On a real road, leave plenty of space.</p>`)}
const pic=b=>A.shot('moto'+b[0],()=>{const g=K.grp([0,0,0],bikeKit(b).mesh(),frontKit(b).mesh());return g},{yaw:2.2,pitch:.22,pad:1.05}),bars=(n,a,b)=>`<span style="display:block;height:7px;border-radius:5px;background:#12383e1f;margin-top:3px"><span style="display:block;height:7px;border-radius:5px;background:#e09a1c;width:${clamp((n-a)/(b-a)*100,8,100)}%"></span></span>`;
const bikes=()=>A.sheet(`<h2>Bikes</h2><p>${A.coin()} <b>${fmt(S.c)}</b></p>${BIKES.map(b=>A.buy('bike',b[0],b[1],`${b[2]}<br>Speed${bars(b[4],440,630)}Turning${bars(b[5],.8,1.42)}Balance${bars(b[6],.7,1.7)}`,S.own.includes(b[0])?'Choose':`${A.coin(16)} ${fmt(b[3])}`,{img:pic(b),own:S.bike==b[0]?'Riding':'',off:!S.own.includes(b[0])&&S.c<b[3]})).join('')}${A.big('home','Back','','plain')}`);
const ups=()=>A.sheet(`<h2>Upgrades</h2><p>${A.coin()} <b>${fmt(S.c)}</b>. These work on every bike.</p>${Object.entries(UP).map(([k,u])=>{const n=S.up[k]||0,c=UPC(n);return A.buy('up1',k,u[0],u[1]+'.',`${A.coin(16)} ${fmt(c)}`,{own:n>=6?'Full':'',off:S.c<c,lv:[n,6]})}).join('')}${A.big('home','Back','','plain')}`);
/* riding */
const bar=()=>A.bar(`<button data-hold="down">Brake</button><button data-a="pause">Pause</button><button data-hold="up" class="hot">Wheelie</button>`),hud=()=>A.top(`<div class="ap"><span>${fmt(G.score)}</span></div><div class="ap"><span>${Math.round(G.v*.3)} km/h</span></div><div class="ap"><span>${A.coin(16)} ${G.c}</span></div>${G.combo>1?`<div class="ap" style="background:#d8513b"><span>Streak ${G.combo}, x${Math.min(8,1+Math.floor(G.combo/3))}</span></div>`:''}`);
function cam(k){const p=A.W<A.H,sp=G.menu?0:clamp((G.v-250)/420,0,1),f=(p?58:46)+sp*13;F.cx=(F.cx??G.x)+(G.x*.86-(F.cx??G.x))*k;const sh=G.shake*5;A.cam.fov=f;A.cam.updateProjectionMatrix();if(G.menu){A.cam.position.set(G.x+(p?74:52),30,p?104:66);A.cam.lookAt(G.x+(p?2:-16),p?-34:6,-4)}else{A.cam.position.set(F.cx+(R()-.5)*sh,(p?72:52)-sp*8+(R()-.5)*sh,(p?116:92)-sp*8);A.cam.lookAt(F.cx+(G.x-F.cx)*.4,p?10:14,-92);A.cam.rotation.z-=G.vx*.00034}A.sunAt(G.x,-120,230)}
const maxV=()=>BK()[4]*(1+(S.up.eng||0)*.028);
function drive(dt){
  const g=G,b=BK();g.t+=dt;g.inv=Math.max(0,g.inv-dt);g.shake=Math.max(0,g.shake-dt*2.200);
  if(g.dn){g.dt+=dt;g.fv*=1-dt*1.300;g.v=g.fv;g.d+=g.v*dt;g.x=clamp(g.x+g.fr*dt*24,-W2-6,W2+6);if(R()<dt*30&&g.dt<1.200)A.puff(g.x,3,0,2,'#ffe0a0',90,4);if(g.dt>1.500)down();return}
  const h=g.hd,k=(h?h.x>A.W/2?1:-1:0)||((A.held.has('right')?1:0)-(A.held.has('left')?1:0)),br=A.held.has('down'),turn=b[5]*(1+(S.up.tyr||0)*.05)*(g.wh>.15?.55:1);g.vx+=(k*132*turn-g.vx)*Math.min(1,dt*7.500);g.x+=g.vx*dt;const lim=W2+9;if(Math.abs(g.x)>lim){g.x=Math.sign(g.x)*lim;g.vx*=-.3;if(!g.rub){g.rub=.5;g.v*=.86;g.combo=0;g.shake=.35;api.fx('block');A.puff(g.x,10,0,10,'#ffe08a',110,4)}}g.rub=Math.max(0,(g.rub||0)-dt);
  const top=maxV()*(.74+Math.min(.26,g.d/36000*.26));g.v+=br?-(300+(S.up.brk||0)*50)*dt*(g.v>170?1:0):(top-g.v)*dt*.42;g.d+=g.v*dt;
  // a wheelie doubles nothing by itself: it pays by the second, until the balance runs out
  const want=A.held.has('up')&&!br&&g.wo<=0;g.wo=Math.max(0,g.wo-dt);g.wh+=((want?1:0)-g.wh)*Math.min(1,dt*(want?4:7));if(want){g.wt+=dt;g.wsec+=dt;g.wp=(g.wp||0)+dt;if(g.wp>.5){g.wp=0;g.score+=12*(S.two?2:1)}if(g.wt>2.600*b[6]){g.wt=0;g.wo=1.300;g.wb=1;api.fx('no');say('Too far back!','#ffd0c0',19)}}else g.wt=Math.max(0,g.wt-dt*1.500);g.wb=Math.max(0,(g.wb||0)-dt);
  lay();if(g.ct>0&&(g.ct-=dt)<=0)g.combo=0;
  let L=0,Rr=0;for(const q of g.veh){q.z+=q.v*dt;if(q.sw>0&&(q.sw-=dt)<=0){const n=q.l+(q.l==0?1:q.l==3?-1:pick([-1,1]));if(!(S.two&&n<2)&&!g.veh.some(o=>o!=q&&o.l==n&&Math.abs(o.z-q.z)<110)){q.nl=n;q.bl=1.100}}if(q.bl>0&&(q.bl-=dt)<=0){q.l=q.nl;q.mv=1}if(q.mv){const w=(q.l-1.500)*LN,e=w-q.o;q.o+=clamp(e,-34*dt,34*dt);if(Math.abs(e)<1)q.mv=0}
    if(!q.on)for(const o of g.veh)if(o!=q&&!o.on&&o.z>q.z&&o.z-q.z<q.hl+o.hl+26&&Math.abs(o.o-q.o)<18)q.v=Math.min(q.v,o.v);
    const dz=q.z-g.d,dx=q.o-g.x,gap=Math.abs(dx)-q.hw-2.800;if(Math.abs(dz)<q.hl+10){if(gap<0)fall(q);else if(gap<11){if(dx<0)L=1;else Rr=1;q.near=Math.min(q.near??99,gap)}}if(!q.ps&&dz<-q.hl-8){q.ps=1;if(q.near!=null&&!g.dn&&g.v>q.v){g.close++;const c=q.near<3.500;api.fx(c?'acorn':'coin');reward((c?60:30)+(q.on?25:0),c?'Whisker!':'Close!',c?'#ff9a7a':'#ffe08a',c?25:21);hud()}}}
  if(L&&Rr&&!g.sp2){g.split++;api.fx('yes');reward(120,'Split!','#8ae8ff',30);G.shake=.18}g.sp2=L&&Rr?.7:Math.max(0,(g.sp2||0)-dt);
  g.veh=g.veh.filter(q=>q.z>g.d-240);for(const c of g.co)if(!c.got&&Math.abs(c.z-g.d)<14&&Math.abs(c.o-g.x)<10){c.got=1;g.c++;api.fx('coin');A.puff(g.x,16,-8,5,'#ffd25e',70,4)}g.co=g.co.filter(c=>!c.got&&c.z>g.d-60);g.score+=g.v*dt*.016;
  if((g.hu=(g.hu||0)-dt)<0){g.hu=.12;hud()}}
function show(dt){
  const g=G,P=F.p;for(const n in P)P[n].begin();for(const n in F.v)F.v[n]?.begin();const s0=Math.floor((g.d-150)/SEG);for(let i=0;i<37;i++){const n=s0+i,z=(n+.5)*SEG,p=at(z);P[((n%2)+2)%2?'s1':'s0'].put(p[0],p[1],p[2],1,yaw(z),tilt(z))}
  const t=F.t.id,gp=t=='city'?74:t=='coast'?96:62,a=Math.floor((g.d-120)/gp);for(let i=0;i<Math.ceil(FAR/gp)+2;i++)for(const s of[-1,1]){const n=a+i,z=n*gp+(s>0?gp/2:0),r=Math.abs(Math.sin(n*12.98+s*4.1)*437)%1,p=at(z,s*(W2+(t=='city'?62:38+r*70)),-1);P.side.put(p[0],p[1],p[2],t=='city'?[1,.6+r*.8,1]:.8+r*.55,t=='city'?(s>0?0:PI):r*6)}
  for(let i=0;i<8;i++){const n=Math.floor(g.d/230)+i,z=n*230,s=n%2?1:-1,p=at(z,s*(W2+20));P.post.put(p[0],p[1],p[2],1,s>0?PI:0)}
  for(const c of g.co){const p=at(c.z,c.o,12);P.coin.put(...p,1,A.t*3+c.z)}
  for(const q of g.veh){const p=at(q.z,q.o),e=q.mv?clamp((q.l-1.500)*LN-q.o,-1,1)*-.09:0;vpool(q.k,q.c).put(p[0],p[1]+Math.sin(A.t*11+q.ph)*.18,p[2],1,yaw(q.z)+(q.on?PI:0)+e,tilt(q.z)*(q.on?-1:1));if((q.bl>0||q.mv)&&Math.sin(A.t*20)>-.2){const s=q.bl>0?Math.sign(q.nl-q.l):Math.sign((q.l-1.5)*LN-q.o);for(const e of[-1,1])P.blink.put(p[0]+s*(q.hw-1),p[1]+9,p[2]+e*(q.hl+1),1)}}for(const n in P)P[n].end();for(const n in F.v)F.v[n]?.end();
  F.bike.position.set(g.x,0,0);F.bike.visible=!(g.inv>0&&!g.menu&&Math.sin(A.t*28)<-.35);if(g.dn){const q=Math.min(1,g.dt*3.500);F.lean.rotation.z=g.fr*-1.450*q;F.lean.position.y=2*q;F.bike.rotation.y=g.dt*g.fr*Math.max(0,3.500-g.dt*2);F.wh.rotation.x=0;F.man.position.set(g.fr*-g.dt*26,Math.sin(Math.min(1,g.dt)*PI)*16,g.dt*14);F.man.rotation.x=g.dt*7}
  else{F.lean.rotation.z=-g.vx*.0034+(g.wb>0?Math.sin(A.t*24)*.12:0);F.lean.position.y=0;F.bike.rotation.y=-g.vx*.0011;F.wh.rotation.x=g.wh*.62+(g.wt>0?Math.sin(A.t*9)*.03:0);F.man.position.set(g.vx*.012,0,0);F.man.rotation.x=0;F.fr.rotation.z=0;seat(A.t)}F.halo.visible=!g.dn;
}
const game={waits:true,
 start(a){A=a;K=a.K;GE=A.geos(SH);S=api.load(fresh);S.up??={};S.mi??=(S.mi=[],S.mi.push(newMi()),S.mi.push(newMi()),S.mi.push(newMi()),S.mi);menu()},
 stop(){if(mode=='ride'&&G&&!G.menu){S.best=Math.max(S.best,Math.round(G.score));S.c+=G.c+Math.round(G.score/45);S.far=Math.max(S.far,Math.floor(G.d/10))}G=null;mode='';if(S)save();api.music(null)},
 resize(){if(G)cam(1)},
 tick(dt){if(!G)return;if(!G.pause&&mode=='ride')drive(dt);if(!G)return;for(const m of G.msg)m.a+=dt;G.msg=G.msg.filter(m=>m.a<1.150);show(dt);cam(Math.min(1,dt*7))},
 draw(c){if(!G||G.menu||mode!='ride')return;const w=A.W,h=A.H,sp=clamp((G.v-380)/260,0,1);if(sp>0&&!G.dn){c.lineCap='round';c.strokeStyle=`rgba(255,255,255,${.34*sp})`;c.lineWidth=2.200;const cx=w/2,cy=h*.42;for(let i=0;i<16;i++){const a=i*.3927+Math.floor(A.t*14+i*.37)*1.700,r=Math.max(w,h)*(.42+((A.t*2.600+i*.21)%1)*.3);c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(cx+Math.cos(a)*r*1.120,cy+Math.sin(a)*r*1.120);c.stroke()}}
  c.textAlign='center';c.lineJoin='round';G.msg.forEach((m,i)=>{const y=h*.33-(G.msg.length-1-i)*34-m.a*14;c.globalAlpha=Math.min(1,(1.150-m.a)*3);c.font=`800 ${m.s*(1+Math.max(0,.16-m.a)*2)}px Nunito,system-ui,sans-serif`;c.lineWidth=6;c.strokeStyle='#12283ad8';c.strokeText(m.t,w/2,y);c.fillStyle=m.c;c.fillText(m.t,w/2,y)});c.globalAlpha=1;
  if(G.wt>.05){const q=clamp(G.wt/(2.600*BK()[6]),0,1),x=w-92,y=h-118;c.fillStyle='#12283ac0';c.beginPath();c.roundRect(x-44,y,108,12,6);c.fill();c.fillStyle=q>.75?'#ff6a4a':'#ffd25e';c.beginPath();c.roundRect(x-42,y+2,104*q,8,4);c.fill()}},
 thumbs:()=>mode=='ride',covered(on){if(on&&G)G.hd=null},
 drag(dx,dy,ph,x,y){if(mode!='ride'||!G)return;G.hd=ph=='end'?null:{x}},tap(){},
 closed(){if(mode=='end'||mode=='menu')return mode=='end'?menu():begin();if(G?.dn)return done();if(G?.pause){G.pause=0}},
 panel(k,v){
  if(k=='go')begin();if(k=='home')menu();if(k=='bikes')bikes();if(k=='ups')ups();if(k=='road'){S.road=v;save();menu()}if(k=='two'){S.two=+v;save();menu()}
  if(k=='pause'&&G&&!G.dn){G.pause=1;A.sheet(`<h2>Paused</h2>${A.big('resume','Keep riding')}${A.big('done','Finish the ride','','plain')}`)}if(k=='resume'){G.pause=0;A.close()}if(k=='done')done();
  if(k=='up'){const n=G.falls;A.ask({need:n,title:'Get back on the bike',end:'Ride!',each:o=>o?'You dust yourself off.':'',done:r=>{if(r.right>=n)up();else done()}})}
  if(k=='dbl')A.ask({n:1,title:`Win ${OV.n} more coins`,end:'Done',each:o=>{if(!o){OV.no=1;return''}OV.dbl=1;S.c+=OV.n;save();return`${A.coin(20)} +${OV.n} coins`},done:()=>endUi()});
  if(k=='bike'){const b=BIKES.find(b=>b[0]==v);if(!S.own.includes(v)){if(S.c<b[3])return;S.c-=b[3];S.own.push(v);api.fx('buy')}S.bike=v;save();bikes()}
  if(k=='up1'){const n=S.up[v]||0;if(S.c<UPC(n)||n>=6)return;S.c-=UPC(n);S.up[v]=n+1;save();api.fx('forge');ups()}
  if(k=='study')A.study({title:'Answering for coins',base:()=>12,pay:n=>{S.c+=n;save();return''},done:()=>menu()})},
 test:{get S(){return S},get G(){return G},get mode(){return mode},begin,menu,done,fall,up,bikes,LN}
};
return game;
}
