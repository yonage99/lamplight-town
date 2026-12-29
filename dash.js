// Rooftop Run: an endless dash over the town's rooftops. Swipe to change lane, leap and slide.
function makeDash(api){
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],L=26,FAR=1500,$=i=>document.getElementById(i);
const RUN=[['fox','You','Ready for anything.',0],['Pip','Pip','Coins are worth 10% more.',900],['Marta','Marta','Jumps a little higher.',1600],['Wren','Wren','Gadgets last 20% longer.',2600],['Bram','Bram','Starts every run with a bubble.',4000]];
const UP={mag:['Coin magnet','Pulls coins in from every lane.','#e0484a'],two:['Double coins','Every coin counts twice.','#f2a81e'],shoe:['Spring shoes','Leap right over the tall things.','#5aa84a'],kite:['Kite','Fly above it all through a stream of coins.','#5a8ad0']},LEN=n=>6+n*1.500,UPC=n=>Math.round(120*1.900**n);
const THEME=[{n:'Lantern Lane',sky:'#ffb38a',fog:'#ffc6a0',roof:['#8478cc','#766abf'],wall:'#ffe6c4',trim:'#2f8f96',sun:'#ffc890',low:'#8a6a7a',top:'#ffe0d0',glow:1.300},{n:'Market canopies',sky:'#8fd0e8',fog:'#b8e4ec',roof:['#4a9a90','#418a82'],wall:'#fff0d8',trim:'#c0702f',sun:'#fff0c8',low:'#7a9a8a',top:'#ffffff',glow:1},{n:'Snowy steeples',sky:'#a8c0e0',fog:'#c8d8ec',roof:['#e8f0f8','#d8e4f0'],wall:'#8a98b0',trim:'#5a6a8a',sun:'#ffe8d8',low:'#7a8ab0',top:'#f0f6ff',glow:1.300},{n:'Harbour at night',sky:'#26305e',fog:'#34407a',roof:['#4a5a8a','#42507c'],wall:'#6a7098',trim:'#2a3058',sun:'#a8b8ff',low:'#4a4a7a',top:'#a0b0f0',glow:1.900}];
let A,K,S,GE,G=null,F={},mode='';
const fresh=()=>({v:1,at:0,c:80,best:0,up:{},own:['fox'],who:'fox',bub:1,head:1,runs:0,mult:1,mi:null}),save=()=>{S.at=Date.now();api.save(S)};
const MI=[['run','Run %n m in one run',n=>400+n*250],['coin','Collect %n coins in one run',n=>40+n*25],['jump','Jump %n times in one run',n=>12+n*6],['slide','Slide %n times in one run',n=>8+n*4],['gad','Grab %n gadgets in one run',n=>2+Math.floor(n/2)],['top','Run along %n attics in one run',n=>2+Math.floor(n/2)],['quiz','Answer %n questions right',n=>4+n*2]];
const newMi=()=>{const have=(S.mi||[]).map(m=>m.k),q=pick(MI.filter(m=>!have.includes(m[0])));return{k:q[0],n:q[2](S.mult-1),d:0}},miTxt=m=>MI.find(q=>q[0]==m.k)[1].replace('%n',m.n.toLocaleString('en-US'));
const SH={
 roof(k,c=0){}, crate(k){k.add('b','#b07a48',[0,7,0],[10,7,7]);for(const y of[2,12])k.add('b','#8a5a34',[0,y,7],[10.300,1.300,.7]).add('b','#8a5a34',[0,y,-7],[10.300,1.300,.7]);k.add('b','#8a5a34',[0,7,7.300],[1.200,8,.5],[0,0,.9]).add('i','#f0883a',[-4,16,0],4).add('i','#6ab050',[4,15.500,1],3.500)},
 line(k){for(const s of[-1,1])k.add('c','#7a5038',[s*12,20,0],[1.200,20,1.200]);k.add('b','#f0e8d8',[0,37,0],[12,.4,.4]);[['#e0587a',-7],['#fffaf0',0],['#5a9ad0',7]].forEach(([c,x])=>k.add('b',c,[x,27.500,0],[3.200,9.500,.7],[0,0,.02*x/7]));k.add('b','#c0553f',[0,17.500,0],[12,1,1.200])},
 chim(k){k.add('b','#a8553f',[0,22,0],[10.500,22,8]);for(let i=0;i<5;i++)for(let j=0;j<2;j++)k.add('b',(i+j)%2?'#b8654c':'#98482f',[-5+j*10+(i%2-.5)*2,5+i*8,8.100],[4,3.300,.5]);k.add('b','#7a3a2a',[0,45,0],[12,2.500,9.500]);for(const x of[-4.500,4.500])k.add('t','#d89a5a',[x,51,0],[3,5,3])},
 attic(k){k.add('b','#c88a5a',[0,11,0],[11.500,12,60]);for(let i=0;i<6;i++)k.add('b',i%2?'#a86a42':'#9a6040',[0,24,-50+i*20],[12.500,1.500,10]);for(let i=0;i<4;i++)for(const s of[-1,1])k.add('b','#ffe0a0',[s*11.600,12,-42+i*28],[.5,5,6],[0,0,0],0,.3,1);k.add('b','#7a4a34',[0,12,60],[10,9,.7]).add('b','#ffe0a0',[0,13,60.600],[5,5,.5],[0,0,0],0,.3,1)},
 ramp(k){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(46,0);s.lineTo(0,25);const g=new THREE.ExtrudeGeometry(s,{depth:23,bevelEnabled:false});g.translate(0,0,-11.500);g.rotateY(-1.5708);k.add(g.index?g.toNonIndexed():g,'#b07a48',[0,0,0]);for(let i=0;i<6;i++)k.add('b','#8a5a34',[0,23-i*4,3.500+i*7.300],[11.500,.7,1.200],[.49,0,0])},
 cat(k){k.add('s','#5a5068',[0,8,0],[5,5,9],[0,0,0],0,.9).add('s','#5a5068',[0,14,9],5).add('c','#5a5068',[0,14,-10],[1.500,8,1.500],[-.3,0,0]);for(const s of[-1,1])k.add('k','#5a5068',[s*3,19,9],[1.700,3,1.200]).add('q','#ffe066',[s*2,15,13.500],1.200,[0,0,0],0,.2,1).add('c','#5a5068',[s*3,3,5],[1.300,3,1.300]).add('c','#5a5068',[s*3,3,-5],[1.300,3,1.300])},
 coin(k){k.add('d','#f8c030',[0,0,0],[4.600,1,4.600],[1.570,0,0],.6,.25,.35).add('d','#ffe48a',[0,0,0],[3,1.300,3],[1.570,0,0],.5,.25,.4)},
 mag(k){k.add('a','#e0484a',[0,0,0],[6,6,14],[0,0,3.140]).add('c','#e0484a',[-6,3,0],[1.700,3,1.700]).add('c','#e0484a',[6,3,0],[1.700,3,1.700]).add('c','#f4f4f8',[-6,7,0],[1.800,1.800,1.800]).add('c','#f4f4f8',[6,7,0],[1.800,1.800,1.800])},
 two(k){k.add('d','#f8c030',[-2,-2,0],[6,1.200,6],[1.570,0,0],.6,.25,.4).add('d','#ffe48a',[3,3,2],[6,1.200,6],[1.570,0,0],.6,.25,.5)},
 shoe(k){k.add('s','#5aa84a',[0,1,2],[3.700,3.500,7]).add('c','#5aa84a',[0,5,-2.500],[3.500,4,3.500]).add('b','#fffaf0',[0,-2.500,1.500],[3.800,1.200,7]).add('o','#e8b83a',[0,-5.500,1],[3,5,6],[1.570,0,0],.7,.3)},
 kite(k){k.add('x','#5a8ad0',[0,3,0],[7,10,1.200]).add('x','#ffd25e',[0,3,.7],[3,4.500,1]);for(let i=0;i<3;i++)k.add('b',['#e0587a','#ffd25e','#6ab860'][i],[Math.sin(i)*2,-9-i*4,0],[2.500,1,.5],[0,0,i])},
 bub(k){k.add('s','#a8e8ff',[0,0,0],7,[0,0,0],.1,.05,.35).add('s','#ffffff',[-2.500,3,5.500],[1.700,1.200,.6],[0,0,.5],0,.1,1)},
 side(k){const w='#ffffff';k.add('b',w,[0,-60,0],[38,60,58]).add('y',w,[0,18,0],[56,20,82],[0,.785,0])},
 star(k){k.add('x','#fff2a8',[0,0,0],[1.500,1.500,1.500],[0,0,0],0,.3,2)}
};
const mk=(f)=>{const q=K.kit();f(q);return q.geo()};
function theme(i){
  const t=THEME[i%4],s=A.world({sky:t.sky,fog:[t.fog,520,1420],top:t.top,low:t.low,sun:t.sun,power:2.400,fill:1.400,span:260,fov:52,near:4,far:2400,glow:t.glow,dir:[.55,1,.5]});G.th=i;F={p:{}};
  F.p.roof=A.pool(mk(k=>{for(let i=0;i<5;i++)k.add('b',t.roof[i%2],[0,-3,-40+i*20],[L*1.500+5,3,10],[0,0,0],0,.85);k.add('b',t.wall,[0,-90,0],[L*1.500+2,86,48],[0,0,0],0,.9).add('b',t.trim,[0,-7,50],[L*1.500+7,2.500,1.500]);for(const s of[-1,1]){k.add('b',t.trim,[s*(L*1.500+5.500),1,0],[1.700,3,50]);for(let i=0;i<2;i++)k.add('b','#ffe0a0',[s*(L*1.500+2),-28,-24+i*48],[.8,9,7],[0,0,0],0,.3,1)}for(const x of[-L/2,L/2])k.add('b',K.mixc(t.roof[0],'#ffffff',.25),[x,.1,0],[.6,.3,50])}),24,K.M);
  F.p.side=A.pool(mk(k=>{k.add('b',t.wall,[0,-64,0],[40,64,50]).add('y',t.roof[1],[0,18,0],[58,20,72],[0,.785,0],0,.85).add('b',K.mixc(t.trim,'#ffffff',.1),[14,24,10],[6,16,6]);for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(const s of[-1,1])k.add('b',(i+j)%2?'#ffe0a0':K.mixc(t.wall,'#203040',.4),[s*40.300,-18-j*32,-30+i*30],[.6,9,6],[0,0,0],0,.3,(i+j)%2?1.100:0)}),44,K.M,0);
  for(const k of['crate','line','chim','attic','ramp','cat','coin','mag','two','shoe','kite','bub'])F.p[k]=A.pool(GE(k),k=='coin'?160:20,K.M,k!='coin');
  const w=S.who=='fox'?K.heroRig():K.walker({...K.FOLK[S.who]});F.fox=w;F.fg=K.grp([G.x,G.y,0],w.root);w.root.rotation.y=Math.PI;w.root.scale.setScalar(S.who=='fox'?.52:.55);s.add(F.fg);const g=K.grp([0,0,0],new THREE.Mesh(GE('bub').clone().scale(2.200,2.200,2.200),new THREE.MeshPhysicalMaterial({color:'#bff0ff',transparent:true,opacity:.28,roughness:.05,depthWrite:false})));g.position.y=14;g.visible=false;F.fg.add(g);F.bub=g;const kt=new THREE.Mesh(GE('kite'),K.M);kt.scale.setScalar(1.300);kt.position.set(0,42,6);kt.rotation.x=-.5;kt.visible=false;F.fg.add(kt);F.kite=kt;
}
// what is ahead: roofs with gaps between them, and rows of things to dodge
function lay(){
  while(G.next<G.d+FAR){
    if(G.next>=G.gapAt){const w=52+Math.min(34,G.sp*.09);G.gaps.push([G.next,G.next+w]);for(let i=0;i<5;i++)coinAt(1,G.next-6+i*(w+12)/4,16+Math.sin((i+.5)/5*3.140)*26);if(R()<.4){G.gaps.at(-1)[2]=Math.floor(R()*3)}G.next+=w+86;G.gapAt=G.next+700+R()*900;continue}
    const z=G.next,hard=Math.min(1,G.d/9000);
    if(!G.att&&R()<.26&&z>900&&G.gapAt-z>520){const l=Math.floor(R()*3),n=1+Math.floor(R()*2),r=R()<.62;G.att={l,z1:z+n*120};if(r)G.ob.push({k:'ramp',l,z:z-46,z1:z,h:25});for(let i=0;i<n;i++)G.ob.push({k:'attic',l,z:z+i*120,z1:z+i*120+120,h:25});if(r)for(let i=0;i<n*6;i++)coinAt(l,z+12+i*20,36);G.next+=30;continue}
    const lanes=[0,1,2].filter(l=>!(G.att&&G.att.l==l));let free=pick(lanes);const row=[];
    for(const l of lanes){const q=R();let k='';if(l!=free||R()<.3+hard*.3)k=q<.3+hard*.12?'chim':q<.62?'crate':q<.88?'line':'';if(l==free&&k=='chim')k='crate';row.push([l,k])}if(!G.att&&R()<.13+hard*.1){const k=R()<.5?'crate':'line';row.length=0;for(const l of lanes)row.push([l,k])}else if(!G.att&&z>2600&&R()<.12){G.ob.push({k:'cat',l:1,x:0,z,z1:z+18,h:18,v:pick([-1,1]),t:R()*6});row.length=0}
    for(const[l,k]of row)if(k)G.ob.push({k,l,z,z1:z+(k=='line'?4:14),h:k=='crate'?14:k=='chim'?50:0});
    const cl=free,ck=(row.find(q=>q[0]==cl)||[])[1];if(R()<.72)for(let i=0;i<6;i++){const cz=z-42+i*17,a=ck=='crate'?12+Math.max(0,28*(1-((i-2.700)/2.700)**2)):12;coinAt(cl,cz,a)}else if(R()<.34&&z>500)G.pu.push({k:pick(['mag','two','shoe','kite','bub','mag','two']),l:cl,z:z+44,y:16});
    G.next+=98+G.sp*.36+R()*36;if(G.att&&G.next>G.att.z1-20){G.next=Math.max(G.next,G.att.z1+70);G.att=null}
  }
}
const coinAt=(l,z,y)=>G.co.push({l,x:(l-1)*L,z,y});
function begin(head){
  A.close();mode='run';S.runs++;const st={jump:0,slide:0,coin:0,gad:0,top:0};G={d:0,sp:185,l:1,x:0,y:0,vy:0,sl:0,next:420,gapAt:1500,gaps:[],ob:[],co:[],pu:[],on:{},c:0,st,inv:0,ph:0,lives:0,shake:0,bub:S.who=='Bram'?1:0,t:0,air:0,sq:0};theme(0);if(head){G.on.kite=7;G.sp=260}lay();save();bar();pills();api.music('scholars');if(S.runs<3)A.toast('Swipe left or right to dodge, up to jump, down to slide.',4200);
}
const long=k=>LEN(S.up[k]||0)*(S.who=='Wren'?1.200:1);
function act(k){if(!G||G.dead||G.pause)return;if(k=='left'||k=='right'){const n=Math.max(0,Math.min(2,G.l+(k=='left'?-1:1)));if(n!=G.l){G.l=n;api.fx('swing')}}
  if(k=='up'&&!G.on.kite){if(G.air<.09){G.vy=(G.on.shoe?470:345)*(S.who=='Marta'?1.070:1);G.air=1;G.sl=0;G.st.jump++;api.fx(G.on.shoe?'spring':'jump')}else G.want=.16}
  if(k=='down'&&!G.on.kite){if(G.air>.09)G.vy=-560;G.sl=.72;G.st.slide++;api.fx('roll')}}
function crash(fall){if(G.inv>0||G.on.kite)return fall?(G.vy=360,G.inv=1.500):0;if(G.bub){G.bub--;G.inv=1.700;api.fx('spring');A.puff(G.x,20,0,30,'#c8f4ff',160,6);if(fall){G.vy=420;G.y=2}return}
  G.dead=1;G.dt=0;G.fall=fall;api.fx('slam');G.shake=1;setTimeout(()=>G?.dead&&over(),650)}
function over(){
  G.lives++;const n=G.lives,m=Math.floor(G.d/10);if(n<=3)A.sheet(`<div class="amid"><h2>${G.fall?'Mind the gap!':'Bonk!'}</h2><p>You are ${m.toLocaleString('en-US')} m along, with ${G.c} coins.</p>${A.big('again',n==1?'One right answer: get back up':`${n} right answers: get back up`)}${A.big('done','Finish the run','','plain')}</div>`);else done();
}
function up(){A.close();const z=G.d;G.ob=G.ob.filter(o=>o.z1<z-20||o.z>z+190);G.dead=0;G.y=0;G.vy=0;G.sl=0;G.inv=2.400;G.fall=0;for(const g of G.gaps)if(g[0]<z+140&&g[1]>z-20)g[3]=1;G.sp=Math.max(185,G.sp*.86);bar();api.fx('heart')}
function done(){
  const g=G,m=Math.floor(g.d/10),rec=m>S.best;G=null;mode='';S.best=Math.max(S.best,m);const bonus=Math.round(m/20*S.mult);S.c+=g.c+bonus;S.mi??=[];const out=[];g.st.run=m;g.st.coin=g.c;S.mi=S.mi.map(q=>{if(q.k!='quiz')q.d=Math.max(q.d,g.st[q.k]||0);if(q.d>=q.n){out.push(miTxt(q));return 0}return q}).filter(Boolean);
  if(out.length){S.c+=out.length*60;S.mult=Math.min(30,S.mult+out.length)}while(S.mi.length<3)S.mi.push(newMi());save();api.gain?.(Math.min(30,Math.round(m/50)));api.fx(rec?'win':'level');
  A.sheet(`<div class="amid"><h2>${rec?'Your longest run yet!':'Good run'}</h2><p style="font-size:34px;font-weight:800;margin:6px 0">${m.toLocaleString('en-US')} m</p><p>${A.coin(20)} ${g.c} coins, and ${bonus} more for the distance.</p>${out.map(t=>`<div class="note"><b>Goal done: ${t}</b><p>60 coins, and your distance bonus grew.</p></div>`).join('')}${A.big('go','Run again')}${A.big('home','Back to the start','','plain')}</div>`);A.top('');A.bar('');
}
function menu(){
  mode='menu';G={d:0,sp:0,l:1,x:0,y:0,vy:0,sl:0,next:420,gapAt:9999,gaps:[],ob:[],co:[],pu:[],on:{},st:{},inv:0,ph:0,t:0,air:0,menu:1,bub:0,shake:0};theme(0);S.mi??=[];while(S.mi.length<3)S.mi.push(newMi());pills();A.bar('');api.music('market');
  A.sheet(`<h2>Rooftop Run</h2><p>${S.best?`Your best is <b>${S.best.toLocaleString('en-US')} m</b>.`:'Run, leap and slide as far as you can.'}</p>${A.big('go','Start running')}${S.head?A.big('gohead',`Start with a kite (${S.head} left)`,'','plain'):''}${A.big('study','Study for coins and gear','','plain')}<div class="two2" style="margin-top:12px">${A.big('ups','Gadgets','','plain')}${A.big('who','Runners','','plain')}</div><h3>Goals</h3>${S.mi.map(m=>`<p style="font-weight:700">${miTxt(m)} <small>(${Math.min(m.d,m.n)} of ${m.n})</small></p>`).join('')}<p class="small">Each goal pays 60 coins and grows your distance bonus, now ${S.mult} times.</p>${A.big('subj','Choose what it asks','','plain')}`);
}
const ups=()=>A.sheet(`<h2>Gadgets</h2><p>${A.coin()} <b>${S.c}</b>. You find these on the roofs. Make them last longer.</p>${Object.entries(UP).map(([k,u])=>{const n=S.up[k]||0,c=UPC(n);return A.buy('up1',k,u[0],`${u[1]} ${LEN(n)} seconds.`,`${A.coin(16)} ${c}`,{img:pic(k),own:n>=6?'Full':'',off:S.c<c,lv:[n,6]})}).join('')}${A.buy('bub','','Bubble','Saves you from one bonk. Used by itself at the start of a run.',`${A.coin(16)} 150`,{img:pic('bub'),off:S.c<150})}<p class="small">You have ${S.bub} ${S.bub==1?'bubble':'bubbles'}.</p>${A.big('home','Back','','plain')}`);
const who=()=>A.sheet(`<h2>Runners</h2><p>${A.coin()} <b>${S.c}</b></p>${RUN.map(r=>A.buy('pick',r[0],r[1],r[2],S.own.includes(r[0])?'Choose':`${A.coin(16)} ${r[3]}`,{img:A.shot('dr'+r[0],()=>(r[0]=='fox'?K.heroRig():K.walker({...K.FOLK[r[0]]})).root,{yaw:.4,pitch:.1,pad:1.050}),own:S.who==r[0]?'Running':'',off:!S.own.includes(r[0])&&S.c<r[3]})).join('')}${A.big('home','Back','','plain')}`);
const pic=k=>A.shot('da'+k,()=>new THREE.Mesh(GE(k).clone(),K.M),{yaw:.4,pitch:.15});
const pills=()=>A.top(G&&!G.menu?`<div class="ap"><span>${Math.floor(G.d/10).toLocaleString('en-US')} m</span></div><div class="ap"><span>${A.coin()}${G.c}</span></div>${G.bub?`<div class="ap" style="min-width:54px"><span><em class="spk" style="background:#a8e8ff"></em>${G.bub}</span></div>`:''}`:`<div class="ap"><span>${A.coin()}${S.c}</span></div>`);
const bar=()=>A.bar(`<button class="fin" data-a="pause">Pause</button>`);
let sw=null;
const game={waits:true,
 start(a){A=a;K=a.K;GE=A.geos(SH);S=api.load(fresh);menu()},stop(){G=null;mode='';save();api.music(null)},
 key(k){act(k)},
 drag(dx,dy,ph,x,y){if(!G||G.menu)return;if(ph=='start'){sw=[x,y];return}if(ph=='end'){sw=null;return}if(!sw)return;const a=x-sw[0],b=y-sw[1];if(Math.max(Math.abs(a),Math.abs(b))<24)return;act(Math.abs(a)>Math.abs(b)?a<0?'left':'right':b<0?'up':'down');sw=null},
 tick(dt){
  if(!G||!F.fox)return;const g=G;if(g.pause)dt=0;const live=!g.dead&&!g.menu;g.t+=dt;
  if(live){g.sp=Math.min(410,g.sp+dt*(g.sp<290?2.900:1.300));const v=g.sp*(g.on.kite?1.350:1);g.d+=v*dt;g.ph+=v*dt*.075;for(const k in g.on)if((g.on[k]-=dt)<=0){delete g.on[k];if(k=='kite'){g.inv=Math.max(g.inv,1.600);g.vy=0}}g.inv=Math.max(0,g.inv-dt);g.sl=Math.max(0,g.sl-dt);if(g.want>0)g.want-=dt;
   const tx=(g.l-1)*L,ox=g.x;g.x+=(tx-g.x)*Math.min(1,dt*13);g.lean=(g.x-ox)/Math.max(.001,dt);
   // what is underfoot
   let fl=0,ln=Math.max(0,Math.min(2,Math.round(g.x/L+1)));const gap=g.gaps.find(q=>g.d>q[0]+4&&g.d<q[1]-4&&!q[3]&&!(q[2]==ln));if(gap)fl=-400;
   for(const o of g.ob){if(o.k=='cat'){o.t+=dt;o.x=Math.sin(o.t*1.300)*L;o.l=Math.round(o.x/L+1)}if(o.k!='ramp'&&o.k!='attic')continue;if(o.l!=ln||g.d<o.z-2||g.d>o.z1+4)continue;const h=o.k=='ramp'?Math.min(o.h,(g.d-o.z)/46*o.h):o.h;if(g.y>h-12||o.k=='ramp'){fl=Math.max(fl,h);if(o.k=='attic'&&!o.on&&g.y<h+3){o.on=1;g.st.top++}}}
   if(g.on.kite){g.y+=(92-g.y)*Math.min(1,dt*3.500);g.vy=0;g.air=1}else{g.vy-=(g.sl>0&&g.air>.09?1500:980)*dt;g.y+=g.vy*dt;if(g.y<=fl&&g.y>fl-16){if(g.air>.2){g.sq=1;if(g.vy<-300)A.puff(g.x,fl+1,0,5,'#fff0d8',40,4)}g.y=fl;g.vy=0;g.air=0;if(g.want>0){g.want=0;act('up')}}else g.air+=dt}
   if(g.y<-55)crash(1);
   if(!g.on.kite&&g.inv<=0)for(const o of g.ob){if(o.hit||o.k=='ramp')continue;const x=o.k=='cat'?o.x:(o.l-1)*L;if(Math.abs(g.x-x)>(o.k=='cat'?15:17)||g.d<o.z-5||g.d>o.z1-1)continue;const bad=o.k=='line'?(g.sl<=0&&g.y<34&&g.y+30>17):g.y<o.h-7;if(bad){o.hit=1;if(o.k=='attic'&&Math.abs(g.x-x)>9&&g.d>o.z+14){g.l=Math.round(g.x>x?ln+(ln==o.l?1:0):ln-(ln==o.l?1:0));g.l=Math.max(0,Math.min(2,g.l));o.hit=0;continue}crash();break}}
   if(g.on.kite&&Math.floor(g.d/26)!=g.ks){g.ks=Math.floor(g.d/26);const l=Math.round(Math.sin(g.d/420)+1);g.co.push({l,x:(l-1)*L,z:g.d+520,y:104})}
   const mg=g.on.mag;for(const c of g.co){const dz=c.z-g.d,dy=c.y-g.y-14,dx=c.x-g.x;if(mg&&dz<130&&dz>-10&&Math.abs(dy)<80){const k=Math.min(1,dt*11);c.x-=dx*k;c.y-=dy*k;c.z-=dz*k*.6}if(Math.abs(c.z-g.d)<13&&Math.abs(c.x-g.x)<13&&Math.abs(c.y-g.y-14)<22){c.got=1;const n=(g.on.two?2:1);g.cf=(g.cf||0)+n*(S.who=='Pip'?1.100:1);g.c=Math.floor(g.cf);api.fx('coin')}}
   for(const p of g.pu)if(Math.abs(p.z-g.d)<16&&Math.abs((p.l-1)*L-g.x)<15&&Math.abs(p.y-g.y-12)<34){p.got=1;g.st.gad++;if(p.k=='bub')g.bub=Math.min(3,g.bub+1);else g.on[p.k]=long(p.k);api.fx('magic');A.word(g.x,60,0,p.k=='bub'?'Bubble!':UP[p.k][0]+'!','#fff0a0',20);A.puff(g.x,24,0,18,'#fff0a0',110,5)}
   g.co=g.co.filter(c=>!c.got&&c.z>g.d-40);g.pu=g.pu.filter(c=>!c.got&&c.z>g.d-40);g.ob=g.ob.filter(o=>o.z1>g.d-90);g.gaps=g.gaps.filter(o=>o[1]>g.d-160);lay();const th=Math.floor(g.d/9000);if(th!=g.th){const keep=F.fox;theme(th);A.toast(THEME[th%4].n,2200);api.music(['scholars','market','star','harbour'][th%4])}pills()}
  if(g.dead){g.dt+=dt;if(g.fall)g.y-=260*dt}
  // draw it: the world slides toward you
  const P=F.p,z=q=>g.d-q;for(const k in P)P[k].begin();const c0=Math.floor((g.d-160)/100);for(let i=c0;i<c0+17;i++){const a=i*100,b=a+100;let segs=[[a,b]];for(const q of g.gaps)segs=segs.flatMap(([u,v])=>q[1]<=u||q[0]>=v?[[u,v]]:[[u,Math.max(u,q[0])],[Math.min(v,q[1]),v]].filter(s=>s[1]-s[0]>1));for(const[u,v]of segs)P.roof.put(0,0,z((u+v)/2),[1,1,(v-u)/100])}
  for(const q of g.gaps)if(q[2]!=null)P.roof.put((q[2]-1)*L,.2,z((q[0]+q[1])/2),[.27,.05,(q[1]-q[0])/96]);
  const s0=Math.floor((g.d-200)/130);for(let i=s0;i<s0+13;i++)for(const s of[-1,1]){const h=K.rnd(i*7+(s>0?3:0)+5),a=h(),b=h();P.side.put(s*(118+a*26),-22-b*44,z(i*130+a*20),[1,1,1],s>0?0:3.140);if(i%2)P.side.put(s*(230+b*50),-10-a*40,z(i*130+60),[1.200,1.200,1.100],s>0?0:3.140)}
  for(const o of g.ob){const x=o.k=='cat'?o.x:(o.l-1)*L;if(o.k=='attic')P.attic.put(x,0,z(o.z+60));else if(o.k=='ramp')P.ramp.put(x,0,z(o.z1),1,0);else if(o.k=='cat')P.cat.put(x,Math.abs(Math.sin(o.t*7))*2,z(o.z+7),1,Math.cos(o.t*1.300)>0?1.570:-1.570);else P[o.k].put(x,0,z(o.z+(o.k=='line'?2:7)))}
  for(const c of g.co)P.coin.put(c.x,c.y,z(c.z),1,A.t*4+c.z*.02);for(const p of g.pu)P[p.k].put((p.l-1)*L,p.y+6+Math.sin(A.t*4)*3,z(p.z),1.300,A.t*2);for(const k in P)P[k].end();
  F.fg.position.set(g.x,Math.max(g.y,-300),0);F.fg.visible=!(g.inv>0&&live&&Math.sin(A.t*30)>.55&&!g.on.kite);F.fg.rotation.z=-(g.lean||0)*.0016;F.bub.visible=g.bub>0;F.kite.visible=!!g.on.kite;const sl=g.sl>0&&g.air<.09;g.sq=Math.max(0,(g.sq||0)-dt*6);F.fg.scale.set(1+g.sq*.12,(sl?.62:1)-g.sq*.12,1);F.fg.rotation.x=sl?.75:0;F.fox.pose({t:A.t,mv:live&&g.air<.09,ph:g.ph,k:.4,air:g.air>.09?1:0,vy:-g.vy,roll:0,hurt:g.dead?1:0});if(g.dead&&!g.fall){F.fg.rotation.x=-Math.min(1.300,g.dt*5);F.fg.position.z=Math.min(20,g.dt*60)}
  g.shake=Math.max(0,g.shake-dt*2.500);const p=A.W<A.H,sh=g.shake*6;
  // the camera climbs a little more than the runner does, and tips down, so the roofs ahead always show above their head
  const k9=Math.min(1,dt*9);g.cy=(g.cy||0)+(Math.max(0,g.y)*(g.on.kite?1.750:1.150)-(g.cy||0))*k9;const cy=g.cy;if(g.menu){A.cam.position.set(90,62,170);A.cam.lookAt(0,p?-28:18,-20)}else{A.cam.position.set(g.x*.62+(R()-.5)*sh,(p?118:98)+cy+(R()-.5)*sh,p?150:132);A.cam.lookAt(g.x*.7,(p?8:12)+cy*.3,-130)}A.sunAt(0,-120,260)},
 draw(c){if(!G||G.menu)return;let i=0;for(const k in G.on){const y=112+i*30,w=118,f=G.on[k]/(k=='kite'&&G.on[k]>long(k)?7:long(k));c.fillStyle='#12283ad0';c.beginPath();c.roundRect(12,y,w,24,12);c.fill();c.fillStyle=UP[k][2];c.beginPath();c.roundRect(12,y,Math.max(24,w*Math.min(1,f)),24,12);c.fill();c.fillStyle='#fff';c.font='800 12px Nunito,system-ui,sans-serif';c.textAlign='left';c.fillText(UP[k][0],22,y+16);i++}},
 closed(){if(G?.pause){G.pause=0;return}if(G?.dead&&!G.menu)return done();if(mode!='run'||!G)menu()},
 panel(k,v){
  if(k=='go'||k=='gohead'){const h=k=='gohead'&&S.head;if(h)S.head--;begin(h);if(S.bub){S.bub--;G.bub++;save();pills()}}if(k=='home'){A.close();menu()}if(k=='ups')ups();if(k=='who')who();if(k=='subj')api.subjects();
  if(k=='pause'&&G&&!G.dead){G.pause=1;A.sheet(`<h2>Paused</h2>${A.big('resume','Keep running')}${A.big('done','Finish the run','','plain')}`)}if(k=='resume'){G.pause=0;A.close()}if(k=='done'){done()}
  if(k=='again'){const n=G.lives;let ok=0;A.ask({need:n,title:'Get back up',end:'Run!',each:o=>{if(o)quizd();return o?'You shake it off.':''},done:(r,left)=>{if(r.right>=n)up();else over1()}})}
  if(k=='up1'){const n=S.up[v]||0,c=UPC(n);if(S.c<c||n>=6)return;S.c-=c;S.up[v]=n+1;save();pills();api.fx('level');ups()}if(k=='bub'&&S.c>=150){S.c-=150;S.bub++;save();pills();api.fx('buy');ups()}
  if(k=='pick'){const r=RUN.find(r=>r[0]==v);if(!S.own.includes(v)){if(S.c<r[3])return;S.c-=r[3];S.own.push(v);api.fx('win')}S.who=v;save();pills();who()}
  if(k=='study')A.study({title:'Studying for coins and gear',base:()=>11+Math.min(20,S.best/200),pay:(n,st,q)=>{S.c+=n;quizd();let t='';if(st%3==0||q.fast&&R()<.25){if(R()<.5){S.bub++;t=' and a bubble'}else{S.head++;t=' and a kite start'}}save();pills();return t},done:()=>menu()});
 },
 power(){S.head++;S.bub++;save();setTimeout(()=>{if(document.querySelector('#asheet [data-a=ups]'))menu()},30);return'One kite start and one bubble are waiting for your next run.'},
 test:{get S(){return S},get G(){return G},begin,act,lay,menu,done,crash}
};
const quizd=()=>{for(const m of S.mi||[])if(m.k=='quiz')m.d++},over1=()=>{G.lives--;over()};
return game;
}
