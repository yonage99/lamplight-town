// Hearthhold: build a village around the Great Lantern, keep it safe at night, and take light back from the gloom.
// Saves keep the building ids and numbers below, so only add to them.
function makeHold(api){
const N=32, LO=3, HI=29, T=20, esc=api.esc, R=Math.random, pick=a=>a[Math.floor(R()*a.length)];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// name, size, health, gold, stone, how many at each lantern level, what it does
const B={
 hq:{n:'Great Lantern',s:4,hp:900,g:450,st:450,d:'The heart of the village. Raise it to unlock more of everything.'},
 gold:{n:'Gold mine',s:3,hp:300,g:0,st:90,c:[1,2,3,3,4,4,5,5],d:'Digs up gold, even while you are away.'},
 stone:{n:'Quarry',s:3,hp:300,g:90,st:0,c:[1,2,3,3,4,4,5,5],d:'Cuts stone, even while you are away.'},
 store:{n:'Storehouse',s:3,hp:420,g:110,st:110,c:[1,1,2,2,3,3,4,4],d:'Holds more gold and stone.'},
 school:{n:'Schoolhouse',s:3,hp:320,g:180,st:180,c:[0,1,1,1,1,1,1,1],d:'Makes every right answer worth more.'},
 camp:{n:'Camp',s:3,hp:260,g:140,st:60,c:[1,1,2,2,3,3,4,4],d:'Room for more helpers on a raid.'},
 hall:{n:'Training hall',s:3,hp:340,g:160,st:120,c:[1,1,1,1,1,1,1,1],d:'New kinds of helpers, and stronger ones.'},
 bow:{n:'Archer tower',s:2,hp:320,g:60,st:130,c:[1,2,3,4,5,6,7,8],d:'Quick arrows. Hits walkers and flyers.',rng:7,dmg:9,cd:.8,air:1},
 can:{n:'Drum cannon',s:2,hp:420,g:70,st:180,c:[1,2,2,3,4,5,6,7],d:'Heavy shots at walkers.',rng:6,dmg:26,cd:1.3},
 cat:{n:'Pebble thrower',s:3,hp:380,g:160,st:300,c:[0,0,1,1,2,3,3,4],d:'Showers a whole crowd from far away. Misses anyone very close.',rng:9.5,min:3,dmg:30,cd:3.4,spl:1.7},
 star:{n:'Star tower',s:2,hp:340,g:320,st:320,c:[0,0,0,1,2,2,3,4],d:'Star bursts that hit groups, on foot or flying.',rng:5.5,dmg:26,cd:1.4,spl:1.1,air:1},
 frost:{n:'Frost lantern',s:2,hp:330,g:420,st:420,c:[0,0,0,0,1,1,2,2],d:'Slows everything near it.',rng:5,dmg:7,cd:.6,air:1,slow:1},
 wall:{n:'Wall',s:1,hp:260,g:0,st:20,c:[20,35,55,75,95,115,135,150],d:'Makes them go the long way round.'},
 tree:{n:'Maple tree',s:1,hp:1,g:30,st:0,c:[12,16,20,24,28,32,36,40],d:'Just lovely.',deco:1},
 bloom:{n:'Flower bed',s:1,hp:1,g:20,st:0,c:[12,16,20,24,28,32,36,40],d:'Just lovely.',deco:1},
 well:{n:'Wishing well',s:2,hp:1,g:150,st:150,c:[1,1,2,2,2,2,2,2],d:'Just lovely.',deco:1}};
const DEF=['bow','can','cat','star','frost'], RES=['gold','stone','store'];
// name, room, health, damage a hit, seconds a hit, reach, speed, hall level, goes for, note
const U={
 sq:{n:'Squirrel scout',sp:1,hp:52,dmg:9,cd:.8,rng:.7,v:2.7,lv:1,go:'res',d:'Fast. Runs for the gold first.',c:['#c8642e','#f6dcc0']},
 ha:{n:'Hare archer',sp:1,hp:32,dmg:9,cd:.9,rng:3.8,v:2.1,lv:1,d:'Shoots over walls.',c:['#cbb8a0','#fffaf2']},
 ba:{n:'Badger guard',sp:5,hp:420,dmg:18,cd:1.2,rng:.8,v:1.25,lv:2,go:'def',d:'Tough. Heads for the towers and takes the hits.',c:['#5c5a66','#f4f0ea']},
 mo:{n:'Mole digger',sp:2,hp:70,dmg:12,cd:.7,rng:.7,v:2.2,lv:3,go:'wall',d:'Breaks walls twelve times faster.',c:['#5b4a55','#e8a8a0']},
 ow:{n:'Owl mage',sp:4,hp:110,dmg:34,cd:1.3,rng:3.4,v:1.6,lv:4,spl:1.1,d:'Bursts of light that hit everything nearby.',c:['#9a7048','#f3dfbf']},
 cr:{n:'Crow flyer',sp:4,hp:150,dmg:24,cd:.9,rng:.8,v:2.6,lv:5,fly:1,go:'def',d:'Flies over walls. Only some towers can hit it.',c:['#39405e','#8fa0d8']},
 be:{n:'Great bear',sp:12,hp:1500,dmg:70,cd:1.3,rng:1,v:1.1,lv:6,d:'A walking mountain.',c:['#6b4630','#c79a6c']},
 he:{n:'Your hero',sp:0,hp:620,dmg:40,cd:.6,rng:.9,v:2.1,lv:9,d:'',c:['#ee7a40','#fff1df']}};
const MAG={hero:['Call the hero','#ffd25e',1,'Your hero joins the fight.'],heal:['Healing light','#8fe0a8',2,'Heals helpers, or mends buildings at night.'],bolt:['Thunder','#ffe066',3,'A lightning strike where you tap.'],ice:['Deep freeze','#a8e4ff',2,'Stops everything near it for a while.']}; // name, colour, most in one battle, note
const MAX=8, hpOf=(k,l)=>Math.round(B[k].hp*(k=='wall'?1.42:1.24)**(l-1)), dmgOf=(k,l)=>B[k].dmg*1.2**(l-1);
const cost=(k,l)=>{const m=k=='hq'?2.05**(l-1):1.72**(l-1);return[Math.round(B[k].g*m/5)*5,Math.round(B[k].st*m/5)*5]}; // to reach level l+1, or to build when l is 1 for the first time
const asks=()=>1;
// buildings finish by themselves. A right answer takes 30 seconds off, and a glint takes 4 minutes off
const CUT=30,GCUT=240;
const TM=[10,30,90,240,600,1200,2400,3600],job=l=>({need:1,got:0,end:Date.now()+TM[Math.min(7,l)]*1e3}),togo=b=>{const s=Math.max(0,Math.ceil((b.up.end-Date.now())/1e3));return s<60?s+' sec':s<3600?Math.ceil(s/60)+' min':Math.floor(s/3600)+' h '+Math.ceil(s%3600/60)+' min'};
const started=b=>A.toast(`${B[b.k].n}: ready in ${togo(b)}. Tap it to speed it up.`,2600);
const rate=l=>Math.round(160*1.45**(l-1)), full=l=>rate(l)*10;

/* ---------- the save ---------- */
let A,K,S;
const fresh=()=>({v:1,at:0,g:300,st:300,b:[['hq',14,14,1],['gold',9,15,1],['stone',20,15,1],['camp',14,20,1],['bow',11,11,1],['tree',5,6,1],['tree',25,8,1],['bloom',19,12,1],['tree',7,24,1],['tree',24,24,1]].map(([k,x,z,l])=>({k,x,z,l,t:Date.now()-36e5*4})),raid:{},night:0,goal:0,army:{sq:6,ha:6},ans:0,mg:{hero:1,heal:1,bolt:2,ice:1}});
const mg=()=>S.mg??={hero:1,heal:1,bolt:2,ice:1};
const save=()=>{S.at=Date.now();api.save(S)};
const list=(...k)=>S.b.filter(b=>k.includes(b.k)), hq=()=>S.b.find(b=>b.k=='hq').l, lvlOf=k=>Math.max(0,...list(k).filter(b=>!b.up||b.l>0).map(b=>b.l));
const cap=()=>Math.round(700*1.75**(hq()-1)+list('store').reduce((n,b)=>n+(b.l?600*1.7**(b.l-1):0),0));
const room=()=>list('camp').reduce((n,b)=>n+(b.l?15+b.l*5:0),0), hall=()=>Math.max(1,lvlOf('hall')), boost=()=>1+lvlOf('school')*.15;
const prize=()=>Math.round((34+hq()*16)*boost());
const add=(g,st)=>{const c=cap();const a=Math.min(c,S.g+g)-S.g,b=Math.min(c,S.st+st)-S.st;S.g+=Math.max(0,a);S.st+=Math.max(0,b);return[Math.max(0,a),Math.max(0,b)]};
const store=b=>Math.min(full(b.l),Math.floor((Date.now()-b.t)/36e5*rate(b.l)));
const money=n=>n>=1e4?(n/1e3).toFixed(n<1e5?1:0).replace('.0','')+'k':String(Math.round(n));
const gi=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true">${k=='g'?'<circle cx="10" cy="10" r="8.500" fill="#f2a81e"/><circle cx="10" cy="10" r="6" fill="#ffd25e"/>':'<path d="M3 12 6 5l7-2 5 6-2 7H6z" fill="#8fa0ae"/><path d="m6 5 4 4 3-6zM10 9l8 0-2 7z" fill="#c3cfd8"/>'}</svg>`;
const price=([g,s])=>[g?`<span class="pr">${gi('g')}${money(g)}</span>`:'',s?`<span class="pr">${gi('s')}${money(s)}</span>`:''].join('')||'Free';
const can=([g,s])=>S.g>=g&&S.st>=s;
// what to do next, in order. Each one pays
const GOALS=[
 ['Collect from your gold mine and quarry',()=>S.got],['Build a storehouse',()=>lvlOf('store')],['Build a training hall',()=>lvlOf('hall')],['Train helpers, then win your first raid',()=>S.raid[1]],['Raise your archer tower to level 2',()=>lvlOf('bow')>1],
 ['Raise the Great Lantern to level 2',()=>hq()>1],['Build a schoolhouse',()=>lvlOf('school')],['Put up 15 walls',()=>list('wall').length>=15],['Hold the village through a night',()=>S.night],['Build a drum cannon',()=>lvlOf('can')],['Win raid 4',()=>S.raid[4]],
 ['Raise the training hall to level 2',()=>lvlOf('hall')>1],['Raise the Great Lantern to level 3',()=>hq()>2],['Build a pebble thrower',()=>lvlOf('cat')],['Hold on through night 4',()=>S.night>3],['Win raid 8',()=>S.raid[8]],['Raise the Great Lantern to level 4',()=>hq()>3],
 ['Build a star tower',()=>lvlOf('star')],['Raise the schoolhouse to level 3',()=>lvlOf('school')>2],['Win raid 14',()=>S.raid[14]],['Raise the Great Lantern to level 5',()=>hq()>4],['Build a frost lantern',()=>lvlOf('frost')],['Hold on through night 12',()=>S.night>11],['Win raid 22',()=>S.raid[22]],['Raise the Great Lantern to level 6',()=>hq()>5],['Win raid 30',()=>S.raid[30]],['Raise the Great Lantern to level 8',()=>hq()>7]];
function goals(){let g;while((g=GOALS[S.goal])&&g[1]()){S.goal++;const n=100+S.goal*45;add(n,n);A.toast(`Goal reached. ${n} gold and ${n} stone for you.`);api.fx('level');save()}}

/* ---------- shapes ---------- */
const pal=(g,l)=>{const t=Math.min(3,Math.floor((l-1)/2));return g?{t,wall:'#a596c4',wal2:'#7f70a4',roof:'#54408a',beam:'#362a52',wood:'#6a5478',st:['#8a81a8','#7a7299','#69618f','#5a5388'][t],trim:'#a05ad0',glow:'#c46bff',flag:'#8a3fc0',dark:'#1d1730'}:{t,wall:'#fff0d6',wal2:'#f0cfa8',roof:['#d8643c','#c0482f','#2f7a90','#6a4aa0'][t],beam:'#6d4433',wood:'#9a6840',st:['#b8a488','#a3a3a3','#b4c0c8','#e6e9f2'][t],trim:['#c98a4a','#d9a441','#f2c24b','#ffe08a'][t],glow:'#ffcf70',flag:['#d8432c','#d8432c','#2f7a90','#8a4ac0'][t],dark:'#4a3426'}};
function gable(k,c,x,y,z,a,h,d,turn=0){const s=new THREE.Shape();s.moveTo(-a,0);s.quadraticCurveTo(-a*.4,h*.4,0,h);s.quadraticCurveTo(a*.4,h*.4,a,0);s.lineTo(-a,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:1.6,bevelThickness:1.6,bevelSegments:1,curveSegments:5});g.translate(0,0,-d/2);k.add(g.index?g.toNonIndexed():g,c,[x,y,z],1,[0,turn,0],0,.7);for(let i=0;i<3;i++)k.add('b',K.mixc(c,'#000000',.28),[x,y+h*(.2+i*.24),z],turn?[d/2+2,.6,a*(.76-i*.23)]:[a*(.76-i*.23),.6,d/2+2])}
const win=(k,P,x,y,z,s=1,ry=0)=>k.add('b',P.glow,[x,y,z],[2.6*s,3.6*s,.6],[0,ry,0],0,.3,1.5).add('b',P.beam,[x,y,z],[3.4*s,4.4*s,.35],[0,ry,0]);
const pole=(k,P,x,y,z,h,c)=>k.add('c',P.beam,[x,y+h/2,z],[.8,h/2,.8]).add('b',c||P.flag,[x+5.5,y+h-4,z],[5,3.2,.4],[0,0,.05]).add('q',P.trim,[x,y+h,z],1.4,[0,0,0],.8,.3);
const SHAPE={
 hq(k,P,l){const h=34+l*4;k.add('d',P.st,[0,2.5,0],[38,3,38]).add('d',K.mixc(P.st,'#000000',.15),[0,7,0],[31,3,31]);for(let i=0;i<8;i++){const a=i*.785+.39;k.add('b',P.st,[Math.sin(a)*33,8,Math.cos(a)*33],[3.4,6,3.4],[0,a,0]).add('y',P.trim,[Math.sin(a)*33,16,Math.cos(a)*33],[3,3,3],[0,a+.785,0],.4,.4)}
  k.add('t',P.wall,[0,9+h/2,0],[21,h/2,21]).add('o',P.beam,[0,10,0],[21,21,10],[1.5708,0,0]).add('o',P.trim,[0,8+h,0],[14.5,14.5,12],[1.5708,0,0],.6,.35);for(let i=0;i<4;i++){const a=i*1.571;win(k,P,Math.sin(a)*18.4,24,Math.cos(a)*18.4,1.4,a);k.add('b',P.beam,[Math.sin(a+.785)*17,9+h/2,Math.cos(a+.785)*17],[1.4,h/2,1.4],[0,a+.785,0])}
  k.add('b',P.dark,[0,15,20.5],[5.5,8,1]).add('o',P.trim,[0,23,20.5],[5.6,5.6,5],[0,0,0],.5,.4);const y=12+h;k.add('d',P.st,[0,y,0],[16,2,16]);for(let i=0;i<6;i++){const a=i*1.047;k.add('c',P.trim,[Math.sin(a)*12.5,y+11,Math.cos(a)*12.5],[1.1,10,1.1],[0,0,0],.6,.35)}k.add('m',P.glow,[0,y+11,0],[7.5+l*.35,9+l*.35,7.5+l*.35],[0,0,0],0,.2,2.2).add('k',P.roof,[0,y+29,0],[18,9,18]).add('o',P.trim,[0,y+21,0],[16.5,16.5,8],[1.5708,0,0],.6,.35).add('m',P.trim,[0,y+39,0],2.4,[0,0,0],.8,.25,.4);
  if(l>2)for(const s of[-1,1]){k.add('c',P.wall,[s*25,17,-12],[7,12,7]).add('k',P.roof,[s*25,37,-12],[9.5,9,9.5]);win(k,P,s*25,20,-5,.9)}if(l>4)for(const s of[-1,1])pole(k,P,s*27,8,22,30)},
 gold(k,P,l){for(const[x,z,r]of[[-8,-10,17],[10,-12,15],[0,-16,18]])k.add('i',K.mixc('#8a6a4c',P.beam,.2),[x,r*.45,z],[r,r*.95,r*.8],[0,x,0],0,.95);k.add('b',P.dark,[0,10,-1],[8.5,10,3]).add('b',P.wood,[-9.5,10,1],[2,11,2.4]).add('b',P.wood,[9.5,10,1],[2,11,2.4]).add('b',P.wood,[0,21.5,1],[13,2,3]).add('m',P.glow,[0,17,2.5],2.4,[0,0,0],0,.2,1.8);for(const s of[-1,1])k.add('b','#7f8794',[s*3.6,1.4,15],[.7,.7,13],[0,0,0],.7,.4);for(let i=0;i<5;i++)k.add('b',P.wood,[0,.8,5+i*5],[6.5,.6,1]);k.add('b',P.wood,[0,7.5,17],[6.5,4,8]).add('b',P.trim,[0,11.5,17],[7,.7,8.5],[0,0,0],.5,.4);for(let i=0;i<7+l;i++)k.add('i','#ffc93c',[Math.sin(i*2.4)*4,12+i%3*1.3,17+Math.cos(i*2.4)*5.5],2.3,[i,i,0],.7,.25,.25);for(let i=0;i<Math.min(6,l);i++)k.add('x','#ffc93c',[-14+i*5.5,7+i%2*4,-2-i%3*2],[1.6,3,1.6],[.3,i,.3],.6,.2,.5)},
 stone(k,P,l){k.add('d','#8a7a66',[0,.6,0],[28,.8,28],[0,0,0],0,1);for(let i=0;i<7;i++)k.add('i',i%2?'#9aa4ae':'#b5bfc8',[-13+i%3*9,6+(i>3?5:0),-12+Math.floor(i/3)*5],[9,8,8],[i,i*2,0],0,.9);for(let i=0;i<3+Math.min(4,l);i++)k.add('b',i%2?P.st:'#cfd6dc',[12-i%3*8,3+Math.floor(i/3)*6,14],[3.7,3,4.5],[0,i*.1,0],0,.8);k.add('c',P.wood,[16,16,-6],[1.3,16,1.3]).add('c',P.wood,[7,30,-4],[1.2,14,1.2],[0,.3,1.35]).add('c','#e8dcc2',[-3,22,-2],[.35,7,.35]).add('b','#b5bfc8',[-3,13,-2],[4,3,4]).add('b',P.trim,[16,32,-6],[2,1.6,2],[0,0,0],.5,.4);if(l>3)k.add('d','#c3cfd8',[-16,8,14],[8,.9,8],[1.5708,0,0],.8,.3)},
 store(k,P,l){const h=12+l;k.add('b',P.st,[0,2,0],[25,2.5,21]).add('b',P.wal2,[0,4+h,0],[22,h,18]);for(const s of[-1,1])for(const z of[-1,1])k.add('b',P.beam,[s*22,4+h,z*18],[1.5,h,1.5]);gable(k,P.roof,0,4+h*2,0,27,18,40);k.add('b',P.wood,[0,12,18.5],[9,9,1]).add('b',P.beam,[0,12,19.3],[.8,9,.6]).add('b',P.beam,[0,12,19.3],[1,11,.6],[0,0,.8]).add('b',P.beam,[0,12,19.3],[1,11,.6],[0,0,-.8]);win(k,P,0,h*2+10,20.5);k.add('c',P.wood,[-19,5,24],[4,5,4]).add('o',P.trim,[-19,5,24],[4,4,3],[1.5708,0,0],.5,.4).add('b',P.wood,[18,4,24],[4.5,4,4]).add('i','#ffc93c',[18,9,24],2.8,[0,0,0],.7,.25,.2);if(l>2)k.add('s','#d9c09a',[10,4,26],[3.6,4.4,3.4])},
 school(k,P,l){k.add('b',P.st,[0,2,0],[26,2.5,22]).add('b',P.wall,[0,15,-2],[22,12,16]);gable(k,P.roof,0,27,-2,26,14,36);for(const x of[-13,13])win(k,P,x,17,14.5,1.4);k.add('b',P.dark,[0,11,14.5],[4.5,8,1]).add('b',P.wall,[0,41,-2],[6,9,6]).add('k',P.roof,[0,57,-2],[9.5,8,9.5]).add('t',P.trim,[0,43,-2],[3.4,3,3.4],[0,0,0],.8,.25,.2).add('m',P.trim,[0,66,-2],1.6,[0,0,0],.8,.25);k.add('b','#fffaf0',[-4.6,31,17.5],[4.6,3.4,.6],[0,.25,.06]).add('b','#fffaf0',[4.6,31,17.5],[4.6,3.4,.6],[0,-.25,-.06]).add('b',P.flag,[0,30.5,17],[10,4.3,.4]);if(l>2)for(const s of[-1,1])k.add('m','#6f9e58',[s*20,6,20],[5,5,5])},
 camp(k,P,l){k.add('d','#9a8058',[0,.6,0],[28,.8,28],[0,0,0],0,1);const n=Math.min(4,1+Math.ceil(l/2));for(let i=0;i<n;i++){const a=i/n*6.283+.6,x=Math.sin(a)*17,z=Math.cos(a)*17;k.add('y',i%2?P.flag:P.wal2,[x,8.5,z],[10,8.5,10],[0,a+.785,0]).add('b',P.dark,[x-Math.sin(a)*6.4,4.5,z-Math.cos(a)*6.4],[2.4,4.5,.8],[-.5,a,0]).add('q',P.trim,[x,17.5,z],1.3,[0,0,0],.7,.3)}for(let i=0;i<7;i++){const a=i/7*6.283;k.add('i','#8d8478',[Math.sin(a)*5,1.6,Math.cos(a)*5],2)}for(let i=0;i<4;i++)k.add('c',P.beam,[0,3,0],[.9,5,.9],[.9,i*.785,0]);k.add('k','#ff8a2c',[0,6,0],[3.4,5,3.4],[0,0,0],0,.5,2.4).add('k','#ffe08a',[0,5,0],[2,3.5,2],[0,0,0],0,.5,3)},
 hall(k,P,l){k.add('b',P.st,[0,1.5,0],[27,2,27]).add('b','#c9a878',[2,3.6,8],[21,.4,16],[0,0,0],0,1).add('b',P.wal2,[0,15,-15],[23,11,9]);gable(k,P.roof,0,26,-15,26,12,22);win(k,P,-12,15,-5.5,1.1);win(k,P,12,15,-5.5,1.1);k.add('b',P.dark,[0,11,-5.5],[4.5,8,1]);for(const x of[-11,3])k.add('c',P.wood,[x,9,12],[1,8,1]).add('m','#d9b070',[x,14,12],[3.4,4.4,3]).add('c',P.wood,[x,15,12],[.7,6,.7],[0,0,1.57]).add('m','#d9b070',[x,20,12],2.6).add('d','#d8432c',[x,14,15],[2,.4,2],[1.57,0,0]);k.add('d','#fffaf0',[17,12,14],[6,1,6],[1.57,-.5,0]).add('d','#d8432c',[17.4,12,14.8],[4,1,4],[1.57,-.5,0]).add('d','#ffd25e',[17.8,12,15.5],[1.8,1,1.8],[1.57,-.5,0]).add('c',P.wood,[17,6,12],[.8,7,.8]);for(let i=0;i<Math.min(3,Math.ceil(l/2));i++)pole(k,P,-22+i*22,2,-24,40)},
 bow(k,P,l){const h=26+l*2;for(const s of[-1,1])for(const z of[-1,1])k.add('c',l>4?P.st:P.wood,[s*10,h/2,z*10],[1.8,h/2+1,1.8],[z*-.08,0,s*.08]);k.add('b',P.st,[0,1.6,0],[15,2,15]).add('b',P.wood,[0,h*.45,0],[10.5,1,10.5]).add('c',P.beam,[0,h*.5,10],[.8,h*.45,.8],[0,0,.7]).add('c',P.beam,[0,h*.5,-10],[.8,h*.45,.8],[0,0,-.7]).add('b',P.wood,[0,h,0],[14,1.6,14]);for(const s of[-1,1])k.add('b',P.wal2,[s*13,h+4.5,0],[1,4,14]).add('b',P.wal2,[0,h+4.5,s*13],[14,4,1]);for(const s of[-1,1])for(const z of[-1,1])k.add('c',P.beam,[s*12,h+11,z*12],[1,10,1]);k.add('y',P.roof,[0,h+27,0],[21,8,21],[0,.785,0]).add('m',P.trim,[0,h+36,0],1.8,[0,0,0],.8,.3);if(l>2)k.add('m',P.glow,[0,h+18,0],2.4,[0,0,0],0,.2,2)},
 can(k,P,l){k.add('d',P.st,[0,3,0],[17,3.5,17]).add('d',K.mixc(P.st,'#000000',.2),[0,8,0],[13,3,13]);for(let i=0;i<8;i++){const a=i*.785;k.add('b',P.st,[Math.sin(a)*15,8,Math.cos(a)*15],[2.6,3,2.6],[0,a,0])}if(l>3)k.add('o',P.trim,[0,7,0],[16.5,16.5,8],[1.57,0,0],.7,.3)},
 cat(k,P,l){k.add('b',P.st,[0,2,0],[27,2.5,27]).add('b',P.wood,[0,6,0],[17,2,22]);for(const s of[-1,1])k.add('b',P.wood,[s*13,16,0],[2,13,2],[.35,0,0]).add('b',P.wood,[s*13,16,-4],[2,13,2],[-.35,0,0]).add('d',P.beam,[s*18,8,14],[6,1.6,6],[0,0,1.57]).add('d',P.beam,[s*18,8,-14],[6,1.6,6],[0,0,1.57]);k.add('c',P.trim,[0,27,-2],[1.8,15,1.8],[0,0,1.57],.5,.4);for(let i=0;i<5;i++)k.add('i','#9aa4ae',[-20+i*3,5+i%2*4,22],3.6,[i,0,i]);if(l>4)pole(k,P,-22,3,-22,34)},
 star(k,P,l){const h=40+l*2;k.add('d',P.st,[0,2,0],[17,3,17]).add('t',P.wall,[0,h/2,0],[13,h/2,13]).add('o',P.trim,[0,h*.5,0],[10.8,10.8,8],[1.57,0,0],.6,.3).add('d',P.st,[0,h,0],[12.5,2,12.5]);for(let i=0;i<3;i++){const a=i*2.094;win(k,P,Math.sin(a)*10.4,h*.55,Math.cos(a)*10.4,1,a);k.add('k',P.trim,[Math.sin(a+1)*10,h+6,Math.cos(a+1)*10],[2,7,2],[Math.cos(a+1)*.3,0,-Math.sin(a+1)*.3],.7,.3)}},
 frost(k,P,l){k.add('d',P.st,[0,2,0],[17,3,17]);for(let i=0;i<6;i++){const a=i*1.047;k.add('x','#a8e4ff',[Math.sin(a)*12,8,Math.cos(a)*12],[3,8+i%2*3,3],[Math.cos(a)*.3,0,-Math.sin(a)*.3],.1,.1,.4)}k.add('c',P.beam,[0,18,0],[2,16,2]).add('o',P.trim,[0,34,0],[8,8,6],[1.57,0,0],.7,.3).add('o',P.trim,[0,50,0],[7,7,6],[1.57,0,0],.7,.3)},
 wall(k,P,l){k.add('b',P.st,[0,8,0],[7.5,9,7.5]).add('b',K.mixc(P.st,'#ffffff',.18),[0,17.5,0],[8.6,1.8,8.6]);if(P.t==1)k.add('y',P.trim,[0,21,0],[5,3,5],[0,.785,0]);if(P.t==2)k.add('m',P.trim,[0,22,0],3.4,[0,0,0],.7,.3);if(P.t==3)k.add('x',P.glow,[0,24,0],[3,5,3],[0,0,0],.1,.1,1.3)},
 tree(k,P){k.add('t',P.g?P.dark:'#7a4f34',[0,11,0],[2.6,12,2.6]);const c=['#e0843c','#d8692c','#e7a03a'];for(let i=0;i<5;i++)k.add('i',c[i%3],[Math.sin(i*2.4)*(i?6:0),26+i%3*5,Math.cos(i*2.4)*(i?6:0)],[8.5-i*.5,8-i*.4,8.5-i*.5],[i,i*2,0],0,.9)},
 bloom(k){k.add('b','#8a6a4c',[0,1.4,0],[8.5,1.6,8.5]);for(let i=0;i<13;i++){const x=-6+i%4*4+(i%3),z=-6+Math.floor(i/4)*4;k.add('q','#5c8f4a',[x,3.6,z],[1.6,2.2,1.6]).add('i',['#ff8f7a','#ffd25e','#fffaf0','#c9a0ff'][i%4],[x,6.6+i%3,z],2)}},
 well(k,P){k.add('c','#b8a488',[0,6,0],[11,6,11]).add('c','#3f8fb0',[0,11.4,0],[8.5,.8,8.5],[0,0,0],.1,.1,.2).add('o','#cfd6dc',[0,12,0],[10,10,9],[1.57,0,0]);for(const s of[-1,1])k.add('c',P.wood,[s*10,20,0],[1.2,12,1.2]);gable(k,P.roof,0,30,0,15,10,20);k.add('c',P.wood,[0,26,0],[.8,10,.8],[0,0,1.57]).add('t',P.wood,[0,19,0],[2.6,2.4,2.6])}};
// the part of a tower that turns or floats
const TOPS={
 bow:l=>[27+l*2+4,k=>{k.add('b','#7a4a2c',[0,3,2],[1.4,1.2,8]).add('a','#9a6840',[0,3,7],[8,5,6],[1.57,0,0]).add('c','#e8dcc2',[0,4.4,4],[.5,7,.5],[1.57,0,0]).add('k','#c3cfd8',[0,4.4,12],[1.2,2,1.2],[1.57,0,0],.8,.3)}],
 can:l=>[14,k=>{k.add('m','#4a4f58',[0,0,-3],[8.5,8,8.5],[0,0,0],.75,.35).add('t','#565c66',[0,3,9],[6.8,11,6.8],[1.4,0,0],.75,.32).add('o','#d9a441',[0,4.8,18],[5.2,5.2,7],[.17,0,0],.8,.3).add('o','#d9a441',[0,2,3],[7,7,6],[.17,0,0],.8,.3)}],
 cat:l=>[26,k=>{k.add('b','#9a6840',[0,0,-10],[1.6,1.6,20]).add('t','#7a4a2c',[0,2,-30],[6,3.4,6]).add('i','#9aa4ae',[0,6,-30],5).add('b','#7f8794',[0,-3,10],[6,5,5],[0,0,0],.5,.5)}],
 star:l=>[40+l*2+16,k=>{k.add('x','#ffe89a',[0,0,0],[7,11,7],[0,0,0],.1,.1,1.6);for(let i=0;i<3;i++)k.add('x','#fff6d0',[Math.sin(i*2.09)*12,0,Math.cos(i*2.09)*12],[2,3.4,2],[0,0,0],.1,.1,1.8)}],
 frost:l=>[42,k=>{k.add('x','#c8f0ff',[0,0,0],[6,10,6],[0,0,0],.1,.05,1.5)}]};
let GEO={};
const geo=(id,f)=>GEO[id]??=(()=>{const k=K.kit();f(k);const g=k.geo();return g})();
const body=(k,l,g)=>geo(`${k}${k=='hq'||l<3?l:Math.min(8,l)}${g?'g':''}`,q=>SHAPE[k](q,{...pal(g,l),g},l));
const mk=(g,mt)=>{const m=new THREE.Mesh(g,mt||K.M);m.castShadow=m.receiveShadow=true;m.userData.keep=1;return m};
const rubble=s=>geo('rub'+s,k=>{for(let i=0;i<5+s*4;i++)k.add(i%3?'i':'b',i%3?'#8d8478':'#6d4433',[Math.sin(i*2.4)*s*7*((i%4+1)/4),1.5,Math.cos(i*2.4)*s*7*((i%4+1)/4)],[2+i%3*1.4,2+i%2,2.4],[i,i*2,0],0,1)});
const scaf=(s,h)=>geo('scf'+s+h,k=>{const r=s*9;for(const a of[-1,1])for(const b of[-1,1])k.add('c','#c98a4a',[a*r,h/2,b*r],[.9,h/2,.9]);for(let y=12;y<h;y+=16)for(const a of[-1,1])k.add('b','#d9a878',[0,y,a*r],[r,.7,2]).add('b','#d9a878',[a*r,y,0],[2,.7,r]).add('c','#c98a4a',[0,y-6,a*r],[.6,r,.6],[0,0,1.2*a])});
const beast=(k,g)=>geo('u'+k+(g?'g':''),q=>{let[a,b]=U[k].c;if(g){a=K.mixc(a,'#3b2464',.72);b=K.mixc(b,'#a884e8',.6)}const e=g?'#ffd25e':'#1b1112',ge=g?2:0,E=(x,y,z,r=1)=>{for(const s of[-1,1])q.add('q',e,[s*x,y,z],[r,r*1.3,r*.7],[0,0,0],0,.1,ge)};
 const biped=(h=1,w=1,c2)=>q.add('m',a,[0,7*h,0],[4.2*w,5.4*h,3.8*w]).add('m',b,[0,6.4*h,1.8*w],[3*w,4*h,2.4*w]).add('m',c2||'#3a2a24',[-2.2*w,1.4,.8],[1.6*w,1.5,2.2*w]).add('m',c2||'#3a2a24',[2.2*w,1.4,.8],[1.6*w,1.5,2.2*w]).add('m',a,[-4.6*w,8*h,1.4],[1.5*w,3*h,1.5*w],[.5,0,-.4]).add('m',a,[4.6*w,8*h,1.4],[1.5*w,3*h,1.5*w],[.5,0,.4]);
 if(k=='sq'){biped();q.add('m',a,[0,14,.6],[4,3.8,3.8]).add('m',b,[0,13,3],[2.5,2,2]).add('q','#1b1112',[0,13.8,5],.7);E(1.8,14.8,3.8,.8);for(const s of[-1,1])q.add('k',a,[s*2.6,18.4,0],[1.1,2,1]);q.add('m',a,[0,9,-5],[3,5,3],[-.4,0,0]).add('m',K.mixc(a,'#ffffff',.2),[0,16,-6.5],[3.4,4.4,3.2],[.4,0,0]).add('d','#3f8a80',[0,10.6,0],[3.8,1,3.4]).add('y','#d5dee2',[5.6,10.5,4],[1,4,.5],[.9,0,0],.8,.3)}
 if(k=='ha'){biped();q.add('m',a,[0,14,.6],[3.7,3.7,3.6]).add('m',b,[0,13,2.8],[2.4,1.9,2]).add('q','#d88a8a',[0,13.7,4.8],.6);E(1.7,14.8,3.6,.8);for(const s of[-1,1])q.add('p',a,[s*1.7,21,-.6],[1.1,2.2,.8],[-.15,0,-s*.12]).add('p','#eab0aa',[s*1.7,21,.1],[.6,1.7,.5],[-.15,0,-s*.12]);q.add('m','#fffaf2',[0,5,-4],1.9).add('d','#6b7f46',[0,10.6,0],[3.8,1.2,3.4]).add('a','#8a5a38',[-5.5,9,5],[5,4,4],[0,1.57,1.57]).add('c','#fffaf0',[-5.5,9,5],[.2,5,.2])}
 if(k=='ba'){biped(1.25,1.5,'#2a2430');q.add('m',a,[0,18,1],[5.6,5,5.2]).add('m',b,[0,18.6,3.4],[1.8,4.4,3.6]).add('m',b,[0,16,5],[3,2.2,3]).add('q','#1b1112',[0,16.8,8],1);E(3,19,4.8,.9);for(const s of[-1,1])q.add('m',a,[s*4.6,22,-1],1.7);q.add('d','#9aa7b0',[0,12,0],[6.4,2.4,5.6],[0,0,0],.75,.3).add('d','#c0482f',[0,10,8],[6.4,1.2,6.4],[1.57,0,0],.1,.5).add('m','#d9a441',[0,10,9.4],[2,2,1],[0,0,0],.8,.3).add('h','#9aa7b0',[0,20.6,-.6],[5.6,4,5.4],[0,0,0],.75,.3)}
 if(k=='mo'){biped(.85,1.15);q.add('m',a,[0,11,1.6],[4.2,3.8,4.4]).add('k',b,[0,10.4,6.4],[1.7,2.4,1.7],[1.57,0,0]).add('m','#e07a8a',[0,10.4,8.8],1.1).add('h','#ffc93c',[0,12.6,.6],[4.5,3.4,4.5],[0,0,0],.3,.4).add('m','#fff6c0',[0,15,4],1.4,[0,0,0],0,.2,2);E(1.8,12,5,.6);for(const s of[-1,1])q.add('m','#f0c0b8',[s*5.4,5.6,3],[2,2,1.4]);q.add('c','#7a4a2c',[6,8,3],[.6,7,.6],[.5,0,0]).add('b','#c3cfd8',[6,13.6,6],[.7,.8,4.4],[.4,0,0],.8,.3)}
 if(k=='ow'){q.add('m',a,[0,9,0],[5.4,7,5]).add('m',b,[0,8,2.4],[3.8,5,3.2]);for(const s of[-1,1])q.add('m','#fff8e4',[s*2.2,13,4],[2.3,2.4,1.1]).add('m',e,[s*2.2,13,5],[1.1,1.3,.5],[0,0,0],0,.1,ge).add('k',a,[s*3,17.6,.6],[1.2,2.4,1]).add('m',K.mixc(a,'#000000',.2),[s*5.4,8,0],[1.4,5,3.4],[0,0,s*.2]).add('q','#e79a1c',[s*2,1,1.6],[1.4,1,2]);q.add('k','#f2a81e',[0,11.4,5.6],[.8,1.3,.8],[2.5,0,0]).add('k','#4c5fa5',[0,21,-.4],[5,5.5,5],[-.15,0,0]).add('d','#4c5fa5',[0,16.4,0],[6.6,.5,6.6]).add('c','#7a4a2c',[7,10,3],[.6,9,.6]).add('x','#ffe89a',[7,20,3],[1.7,2.6,1.7],[0,0,0],0,.1,2)}
 if(k=='cr'){q.add('m',a,[0,8,0],[4,4.2,6.4]).add('m',a,[0,12,5],[3.4,3.4,3.4]).add('k','#f2b23e',[0,11.4,9.6],[1.3,2.6,1.3],[1.57,0,0]).add('m',b,[0,6.6,1.6],[2.8,3,4]);E(1.7,13,7.4,.8);for(const s of[-1,1])q.add('m',a,[s*9,9.4,0],[7.5,.9,4],[0,0,s*.28]).add('m',b,[s*14.5,11.2,-1],[3.4,.7,3],[0,0,s*.35]);q.add('m',a,[0,8,-7.5],[2.4,.8,4]).add('d','#d8432c',[0,9.4,4],[3.4,.8,3.4],[1,0,0])}
 if(k=='be'){q.add('m',a,[0,17,0],[11,13,10]).add('m',b,[0,15,4.6],[7.6,9,6.4]).add('m',a,[0,33,2],[8,7.4,7.4]).add('m',b,[0,31,7.6],[4.2,3.4,3.6]).add('m','#1b1112',[0,32.6,11],[1.7,1.3,1]);E(3.4,35.4,8.4,1.2);for(const s of[-1,1])q.add('m',a,[s*6,39,0],2.8).add('m',a,[s*12,19,2],[4,9,4.4],[.3,0,s*.35]).add('m','#3a2a24',[s*14.5,10.4,4.6],3.4).add('m',a,[s*5.4,3.6,1],[4.6,4,5.4]);q.add('d','#c0482f',[0,26,1],[8.6,1.8,8.4]).add('b','#f2c24b',[0,24,9.4],[2.4,2.4,.8],[0,0,.78],.8,.3)}
 if(k=='he'){biped(1.2,1.1,'#3a2018');q.add('m',a,[0,17.4,.8],[5,4.6,4.6]).add('m',b,[0,16,4],[3,2.2,3.2]).add('q','#1b1112',[0,17,7],.9);E(2.2,18.4,4.6,1);for(const s of[-1,1])q.add('k',a,[s*3.2,23.4,0],[1.9,3.4,1.4],[0,0,-s*.2]).add('k','#3a2018',[s*3.8,25.8,0],[.8,1.3,.8],[0,0,-s*.2]);q.add('d','#3f8a80',[0,10,0],[5,4,4.4]).add('d','#d8432c',[0,13.4,0],[4.4,1.2,4]).add('m',a,[0,8,-6],[2.8,2.8,5],[.4,0,0]).add('m',b,[0,11,-11],[2.4,2.4,3.4],[.7,0,0]).add('y','#ffe08a',[6.4,15,4],[1.5,8,.6],[.6,0,0],.6,.2,.6).add('b','#d9a441',[6.4,8.6,1],[2.4,.6,1],[.6,0,0],.8,.3)}
});

/* ---------- drawing a village ---------- */
let V=null; // the village on show: {b:[...],gloom,meshes}
const wx=x=>(x-N/2)*T, cx=b=>wx(b.x+B[b.k].s/2), cz=b=>wx(b.z+B[b.k].s/2), topY=b=>({hq:98,bow:72,star:76,school:66,store:52,hall:44,frost:58,cat:44,can:30,wall:22}[b.k]||34);
function world(gloom,night){
  GEO={};const s=A.world(gloom?{sky:'#3a2a5c',fog:['#4a3a70',1100,2600],top:'#a890d8',low:'#3a3050',sun:'#e6ccff',power:2.7,fill:1.9,rim:'#d8b0ff',span:440}:night?{sky:'#26346a',fog:['#34437c',1100,2600],top:'#8fa6e0',low:'#3a4a5a',sun:'#b8c8ff',power:1.7,fill:1.15,rim:'#9ab0ff',span:440,glow:1.6}:{sky:'#a9d8d8',fog:['#bfe0d4',1200,2900],top:'#fff4dc',low:'#6a7a4a',sun:'#ffdca8',power:2.7,span:440}),r=K.rnd(gloom?gloom*7:5);
  const g1=gloom?'#574c7c':'#7fb35c',g2=gloom?'#463c68':'#6da04e',M2=64,sz=M2*T,P=[],C=[],E=[],I=[],c=K.C('#fff'),a=K.C(g1),b=K.C(g2),e=K.C(gloom?'#332a52':'#4f8246');
  for(let i=0;i<=M2;i++)for(let j=0;j<=M2;j++){const x=(i-M2/2)*T,z=(j-M2/2)*T,d=Math.max(Math.abs(x),Math.abs(z)),o=Math.max(0,d-310),n=K.fbm(x*.012+9,z*.012);P.push(x,o?-2+Math.min(46,o*.16)*(n*1.7-.25):0,z);c.copy(a).lerp(b,n*1.3).lerp(e,Math.min(1,o/160)).multiplyScalar(.93+(K.fbm(x*.07,z*.07)-.5)*.22);C.push(c.r,c.g,c.b);E.push(0,.96,0)}
  for(let i=0;i<M2;i++)for(let j=0;j<M2;j++){const q=i*(M2+1)+j;I.push(q,q+1,q+M2+1,q+1,q+M2+2,q+M2+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('mre',new THREE.Float32BufferAttribute(E,3));g.setIndex(I);g.computeVertexNormals();const land=new THREE.Mesh(g,K.LAND);land.receiveShadow=true;s.add(land);
  // the building ground, a shade lighter and faintly squared
  {const k=K.kit(),q=(HI-LO)*T/2;k.add('b',gloom?'#5f5486':'#8abf63',[0,-1.6,0],[q+5,2,q+5],[0,0,0],0,.96);const m=k.mesh();m.castShadow=false;s.add(m);const cs=[];for(let x=LO;x<HI;x++)for(let z=LO;z<HI;z++)if((x+z)%2)cs.push([wx(x+.5),wx(z+.5)]);const t=new THREE.InstancedMesh(new THREE.PlaneGeometry(T,T).rotateX(-1.5708),new THREE.MeshBasicMaterial({color:gloom?'#7a6ea8':'#b4e07a',transparent:true,opacity:.13,depthWrite:false}),cs.length),o=new THREE.Object3D();cs.forEach((p,i)=>{o.position.set(p[0],.55,p[1]);o.updateMatrix();t.setMatrixAt(i,o.matrix)});s.add(t);V={gloom,night,grid:t}}
  // woods and rocks all round
  const tr=[K.treeKit(gloom?'crystal':'round',r,gloom?['#7a5ac0','#5a48a0','#b07ae0']:['#5f9f5a','#e0933c','#86b35a']),K.treeKit('pine',r,gloom?['#4a3f78','#5a4a90']:['#4b8a5a','#3a7850'])].map(k=>k.geo()),put=(ge,mt,l)=>{const m=new THREE.InstancedMesh(ge,mt,l.length),o=new THREE.Object3D();l.forEach((p,i)=>{o.position.set(p[0],p[3]||-1,p[1]);o.rotation.y=p[2]*9;o.scale.setScalar(p[4]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;s.add(m)};
  const L=[[],[]],rk=[];for(let i=0;i<150;i++){const an=r()*6.283,d=350+r()*r()*330,x=Math.sin(an)*d*1.05,z=Math.cos(an)*d*1.05,m=Math.max(Math.abs(x),Math.abs(z));if(m<322)continue;(r()<.2?rk:L[r()<.55?0:1]).push([x,z,r(),Math.min(26,Math.max(0,m-310)*.1),.62+r()*.42])}
  put(tr[0],K.LEAF,L[0]);put(tr[1],K.LEAF,L[1]);put(K.kit().add('i',gloom?'#6a6090':'#9a9a90',[0,7,0],[15,11,13],[0,0,0],0,.95).add('i',gloom?'#5a5080':'#8a8a80',[13,4,5],[8,6,8]).geo(),K.M,rk);
  {const k=K.kit();for(let i=0;i<9;i++)k.add('y',gloom?'#8a78c0':['#7ab050','#90c25c','#6aa048'][i%3],[Math.sin(i*2.4)*3.4,3,Math.cos(i*2.4)*3.4],[.6,3.4+i%3,.35],[Math.cos(i)*.35,i,Math.sin(i)*.35],0,.9);const l=[];for(let i=0;i<150;i++){const x=(r()-.5)*600,z=(r()-.5)*600;l.push([x,z,r(),.2,.7+r()*.6])}const m=new THREE.InstancedMesh(k.geo(),K.GRASS,l.length),o=new THREE.Object3D();l.forEach((p,i)=>{o.position.set(p[0],.2,p[1]);o.rotation.y=p[2]*9;o.scale.setScalar(p[4]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;m.frustumCulled=false;s.add(m)}
  V.b=[];V.g=new THREE.Group();s.add(V.g);V.links=null;return s;
}
function raise(b){ // the picture of one building
  // the 3D parts hang on the building but must never be written into the save: they are megabytes each
  for(const k of['o','m','top'])if(!Object.hasOwn(b,k)||Object.prototype.propertyIsEnumerable.call(b,k)){const v=b[k]?.isObject3D?b[k]:null;Object.defineProperty(b,k,{value:v,writable:true,configurable:true,enumerable:false})}
  if(b.o){V.g.remove(b.o)}const s=B[b.k].s,o=b.o=new THREE.Group(),l=Math.max(1,b.l);o.position.set(cx(b),0,cz(b));V.g.add(o);
  if(b.dead){if(!B[b.k].deco)o.add(mk(rubble(s)));return}
  const m=mk(body(b.k,l,V.gloom));o.add(m);b.m=m;const t=TOPS[b.k];if(t){const[y,f]=t(l);b.top=new THREE.Group();b.top.position.y=y;b.top.add(mk(geo('t'+b.k,f)));o.add(b.top)}
  if(b.up){const p=b.l?.55+.45*b.up.got/b.up.need:.15+.85*b.up.got/b.up.need;o.children.forEach(c=>c.scale.y=p);if(b.top){b.top.visible=!!b.l;b.top.scale.y=1}o.add(mk(scaf(s,Math.round(topY(b)*.72))))}
}
function links(){ // walls that touch join up
  if(V.links){V.g.remove(...V.links)}V.links=[];const w=V.b.filter(b=>b.k=='wall'&&!b.dead),at=new Map(w.map(b=>[b.x+','+b.z,b])),by={};
  for(const b of w)for(const[dx,dz]of[[1,0],[0,1]]){const n=at.get((b.x+dx)+','+(b.z+dz));if(n){const l=Math.min(b.l,n.l);(by[l]??=[]).push([cx(b)+dx*T/2,cz(b)+dz*T/2,dx])}}
  const o=new THREE.Object3D();for(const l in by){const g=geo('lk'+l+(V.gloom?'g':''),k=>{const P=pal(V.gloom,+l);k.add('b',K.mixc(P.st,'#000000',.08),[0,6.5,0],[T/2,7,4.6]).add('b',K.mixc(P.st,'#ffffff',.12),[0,13.6,0],[T/2,1.2,5.4])}),m=new THREE.InstancedMesh(g,K.M,by[l].length);m.userData.keep=1;by[l].forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.y=p[2]?0:1.5708;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;V.g.add(m);V.links.push(m)}
}
const show=l=>{for(const b of V.b)if(b.o)V.g.remove(b.o);V.b=l;l.forEach(raise);links()};

/* ---------- looking around ---------- */
let C={x:0,z:0,d:1150}, fly=null;
const look=()=>{C.d=Math.max(420,Math.min(A.W<A.H?1900:1500,C.d));C.x=Math.max(-300,Math.min(300,C.x));C.z=Math.max(-300,Math.min(300,C.z));A.iso(C.x,C.z,C.d)};
const go=(x,z,d)=>fly={x,z,d:d||C.d};
function glide(dt){if(fly){const k=1-Math.exp(-dt*7);C.x+=(fly.x-C.x)*k;C.z+=(fly.z-C.z)*k;C.d+=(fly.d-C.d)*k;if(Math.abs(fly.x-C.x)+Math.abs(fly.z-C.z)+Math.abs(fly.d-C.d)<2)fly=null}look()}
const tile=(x,y,dy=0)=>{const g=A.ground(x,y,dy);return g?[Math.floor(g[0]/T+N/2),Math.floor(g[1]/T+N/2)]:null};
function under(x,y){ // the building at a point on the screen, helped by its height
  let best=null,bd=1e9;for(const b of V.b){if(b.dead)continue;const s=B[b.k].s,h=topY(b)*.45,p=A.project(cx(b),h,cz(b)),q=A.project(cx(b)+s*T*.55,h,cz(b)-s*T*.55),r=Math.max(16,Math.hypot(q[0]-p[0],q[1]-p[1])),d=Math.hypot(p[0]-x,(p[1]-y)*.8)/r;if(d<1&&d<bd){bd=d;best=b}}return best;
}

/* ---------- the village ---------- */
let mode='home', sel=null, ghost=null, wallMode=0, tt=0, ring=null;
const pills=()=>{const c=cap(),b=(k,n)=>`<div class="ap"><i style="width:${Math.min(100,n/c*100)}%;background:${k=='g'?'#f2b23e':'#9fb0be'}"></i><span>${gi(k)}${money(n)}</span></div>`,g=GOALS[S.goal];A.top(`${b('g',S.g)}${b('s',S.st)}${g?`<button class="agoal" data-a="goal"><b>Next:</b> ${esc(g[0])}</button>`:''}`)};
const ic=(p,c)=>`<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="${c||'currentColor'}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function bar(){A.bar(`<button data-a="study">${ic('<path d="M15 8C12 5 7 5 3 6v17c4-1 9-1 12 2 3-3 8-3 12-2V6c-4-1-9-1-12 2zM15 8v17"/>')}Bonus</button><button data-a="build">${ic('<path d="m5 25 12-12M13 7l4-3 8 8-3 4zM17 4l-6 6"/>')}Build</button><button data-a="army">${ic('<circle cx="10" cy="10" r="4"/><circle cx="21" cy="11" r="3"/><path d="M3 25c0-9 14-9 14 0M18 18c5-2 9 1 9 7"/>')}Train</button><button data-a="raid">${ic('<path d="M5 5l15 15M25 5 10 20M4 20l6 6M26 20l-6 6"/>')}Raid</button><button data-a="night">${ic('<path d="M24 18A10 10 0 1 1 13 6a8 8 0 0 0 11 12z"/>')}Defend</button>`)}
function home(){
  mode='home';sel=ghost=null;wallMode=0;world(0,0);show(S.b);C.d=A.W<A.H?1500:1150;C.x=C.z=0;fly=null;A.close();bar();pills();ring=new THREE.Mesh(new THREE.RingGeometry(.94,1,40).rotateX(-1.5708),new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:.85,depthWrite:false}));ring.visible=false;A.scene.add(ring);api.music('camp');goals();share();news();
}
const free=(k,x,z,me)=>{const s=B[k].s;return x>=LO&&z>=LO&&x+s<=HI&&z+s<=HI&&!S.b.some(b=>b!=me&&x<b.x+B[b.k].s&&x+s>b.x&&z<b.z+B[b.k].s&&z+s>b.z)};
const left=k=>(B[k].c?.[hq()-1]??1)-list(k).length;
function shop(){
  const row=k=>{const n=left(k),c=cost(k,1),d=B[k],lock=d.c&&!d.c[hq()-1]?d.c.findIndex(x=>x)+1:n<1&&d.c?d.c.findIndex(x=>x>list(k).length)+1:0;return`<button class="aco" data-a="put" data-v="${k}" ${n<1?'disabled':''}><img alt="" src="${pic(k)}"><span><b>${d.n}</b><small>${d.d}</small><em>${n<1?(lock?`More at lantern level ${lock}`:'You have them all'):`${price(c)}<i>${n} left</i>`}</em></span></button>`};
  A.sheet(`<h2>Build</h2><h3>Village</h3>${['gold','stone','store','camp','hall','school'].map(row).join('')}<h3>Keep it safe</h3>${[...DEF,'wall'].map(row).join('')}<h3>Make it pretty</h3>${['tree','bloom','well'].map(row).join('')}`);
}
const pic=(k,l=1)=>A.shot('b'+k+l,()=>{const g=new THREE.Group();const q=K.kit();SHAPE[k](q,pal(0,l),l);g.add(new THREE.Mesh(q.geo(),K.M));if(TOPS[k]){const[y,f]=TOPS[k](l),w=K.kit();f(w);const m=new THREE.Mesh(w.geo(),K.M);m.position.y=y;g.add(m)}return g},{yaw:.7,pitch:.45});
const face=(k,g)=>A.shot('u'+k+(g?'g':''),()=>{const m=new THREE.Mesh(beast(k,g).clone(),K.M);return m},{yaw:.5,pitch:.2});
function place(k,b){ // a new building, or an old one being moved
  A.close();const s=B[k].s;let p=b?[b.x,b.z]:null;if(!p){const c=[Math.round(C.x/T+N/2-s/2),Math.round(C.z/T+N/2-s/2)];let bd=1e9;for(let x=LO;x<=HI-s;x++)for(let z=LO;z<=HI-s;z++)if(free(k,x,z)){const d=Math.hypot(x-c[0],z-c[1]);if(d<bd){bd=d;p=[x,z]}}if(!p)return A.toast('There is no room left. Move something first.')}
  sel=null;ghost={k,b,x:p[0],z:p[1],l:b?b.l:1};if(b)b.o.visible=false;ghost.o=new THREE.Group();ghost.o.add(mk(body(k,Math.max(1,ghost.l),0)));if(TOPS[k]){const[y,f]=TOPS[k](Math.max(1,ghost.l)),t=mk(geo('t'+k,f));t.position.y=y;ghost.o.add(t)}ghost.pad=new THREE.Mesh(new THREE.PlaneGeometry(s*T,s*T).rotateX(-1.5708),new THREE.MeshBasicMaterial({color:'#7fe08a',transparent:true,opacity:.55,depthWrite:false}));ghost.pad.position.y=.9;ghost.o.add(ghost.pad);A.scene.add(ghost.o);V.grid.material.opacity=.32;setGhost();
  A.bar(`<p class="abn">${b?'Drag it to a new spot.':`Drag the ${B[k].n.toLowerCase()} where you want it.`}</p><button data-a="no">Cancel</button><button data-a="yes" class="hot">${b?'Put it here':'Build it'}</button>`);go(wx(ghost.x+s/2),wx(ghost.z+s/2));
}
function setGhost(){const g=ghost,s=B[g.k].s;g.ok=free(g.k,g.x,g.z,g.b);g.o.position.set(wx(g.x+s/2),0,wx(g.z+s/2));g.pad.material.color.set(g.ok?'#7fe08a':'#ff6a5a')}
function dropGhost(yes){
  const g=ghost;if(!g)return;if(yes&&!g.ok)return A.toast('Something is in the way there.');A.scene.remove(g.o);ghost=null;V.grid.material.opacity=.13;bar();
  if(g.b){g.b.o.visible=true;if(yes){g.b.x=g.x;g.b.z=g.z;save();api.fx('wood')}raise(g.b);links();return}
  if(!yes)return;const c=cost(g.k,1);if(!can(c))return poor(c);S.g-=c[0];S.st-=c[1];const b={k:g.k,x:g.x,z:g.z,l:B[g.k].deco?1:0,t:Date.now()};if(!B[g.k].deco)b.up=job(0);S.b.push(b);save();raise(b);api.fx('wood');A.puff(cx(b),4,cz(b),16,'#e8d8b0',70,6);pills();if(b.up)started(b);goals();
}
function poor(c){A.sheet(`<h2>Not enough yet</h2><p>You need ${price(c)}. Your mines keep digging, and raids pay well. Or answer a few questions and have it now.</p>${studyHtml()}`)}
const studyHtml=()=>`<div class="two2" style="margin-top:14px"><button class="big" data-a="earn" data-v="g">${gi('g',24)} Study for gold</button><button class="big" data-a="earn" data-v="s">${gi('s',24)} Study for stone</button></div><p class="small">Every right answer earns ${prize()} on the spot, and half as much again if you're quick. The longer your streak, the more it pays, up to three times as much. Every five in a row brings a treasure chest, and each chest is bigger than the last.</p>`;
// magic is earned by studying before a battle, and carried in
const mIcon=k=>({hero:`<img alt="" src="${face('he')}">`,heal:ic('<path d="M15 5v20M5 15h20"/>','#1c5a34'),bolt:ic('<path d="M17 3 7 17h7l-2 10 11-15h-7z"/>','#7a5200'),ice:ic('<path d="M15 3v24M5 9l20 12M25 9 5 21"/>','#1c4f74')})[k];
const magHtml=()=>`<h3>Your magic</h3><div class="mgs">${Object.entries(MAG).map(([k,m])=>`<div style="background:${m[1]}"><span>${mIcon(k)}</span><b>${mg()[k]||0}</b><small>${{hero:'Hero',heal:'Heal',bolt:'Thunder',ice:'Freeze'}[k]}</small></div>`).join('')}</div><div class="two2" style="margin-top:10px"><button class="plain" data-a="magbuy" ${S.g<magCost()?'disabled':''}>Buy one of each <span class="prs">${price([magCost(),0])}</span></button><button class="plain" data-a="magic">Answer for more, free</button></div>`;
const magCost=()=>120+hq()*60;
function earnMagic(){
  const ks=Object.keys(MAG),won=[];A.ask({free:1,own:1,title:'Studying for magic',each:(ok,st,q)=>{if(!ok)return'';const m=mg(),lack=ks.filter(k=>(m[k]||0)<9),l=lack.length?lack:ks,give=()=>{const k=R()<.45?'bolt':pick(l);m[k]=Math.min(20,(m[k]||0)+1);won.push(k);return MAG[k][0]};S.ans++;const a=give(),n=st%5==0?Math.min(4,st/5):0,x=Array.from({length:n+(q.fast&&R()<.5?1:0)},give);save();return`You earned: ${[a,...x].join(', ')}${n?`. ${n} extra for ${st} in a row!`:st>1?`. ${st} in a row: ${5-st%5} more for ${Math.min(4,Math.ceil(st/5))} extra`:''}`},
    done:(r,left)=>{if(left)return goals();if(won.length)api.fx('chest');A.sheet(`<h2>Your magic bag</h2><p>${won.length?`You added ${won.length}. Use them in any raid or night.`:'Nothing new this time. Have another go.'}</p>${magHtml()}<button class="big" data-a="close" style="width:100%;margin-top:12px">Done</button>`);goals()}});
}
function earn(k){ // each question pays the moment it is answered. Carry on for as long as you like
  A.ask({free:1,title:k=='g'?'Studying for gold':'Studying for stone',each:(ok,st,q)=>{if(!ok)return'';const n=Math.round(prize()*api.mult(st)*(q.fast?1.5:1));let[a,b]=add(k=='g'?n:0,k=='g'?0:n),t='';if(st%5==0){const c=prize()*Math.min(8,2+st/5),e=add(c,c);t=` and a treasure chest with ${e[0]} gold and ${e[1]} stone`;api.fx('chest')}S.ans++;save();pills();return a+b||t?`${gi(k)} +${a+b} ${k=='g'?'gold':'stone'}${t}`:'Your storehouse is full. Spend some, or build a bigger one.'},done:()=>goals()});
}
const cut=(b,s)=>{b.up.end=Math.max(Date.now(),b.up.end-s*1e3);save()},ready=b=>!b.up||b.up.end<=Date.now();
function work(b){ // every right answer brings a building 30 seconds closer
  if(!b?.up)return;go(cx(b),cz(b)+60,Math.min(C.d,820));
  A.ask({free:1,own:1,stop:()=>ready(b),title:b.l?`Raising the ${B[b.k].n.toLowerCase()} to level ${b.l+1}`:`Building the ${B[b.k].n.toLowerCase()}`,end:'See it finished',each:ok=>{if(!ok||ready(b))return'';S.ans++;cut(b,CUT);api.fx('forge');A.puff(cx(b),topY(b)*.5,cz(b),14,'#ffe08a',90,5);return ready(b)?'30 seconds off. It is finished!':`30 seconds off. Ready in ${togo(b)}`},
    done:(r,left)=>{if(!b.up)return;if(ready(b))return built(b,0);if(!left)info(b)}});
}
function hurry(b){ // spend a glint
  if(!b?.up||!api.glintBuy(1))return;cut(b,GCUT);api.fx('forge');A.puff(cx(b),topY(b)*.5,cz(b),14,'#7ff0e0',90,5);if(ready(b)){A.close();built(b,0)}else info(b);
}
function built(b,perfect,quiet){const c=cost(b.k,b.k=='hq'?b.l:b.l+1);if(!b.up)return;delete b.up;b.l++;b.t=Date.now();if(perfect){const back=[Math.round(c[0]*.2),Math.round(c[1]*.2)];add(...back);A.toast(`Right first time, so the builders gave back ${back[0]?back[0]+' gold':''}${back[0]&&back[1]?' and ':''}${back[1]?back[1]+' stone':''}.`)}save();if(quiet)return;raise(b);links();api.fx('level');for(let i=0;i<3;i++)A.puff(cx(b),topY(b)*(.3+i*.3),cz(b),18,['#ffe08a','#fffaf0','#ff9a7a'][i],110,6);A.word(cx(b),topY(b)+14,cz(b),'Level '+b.l,'#ffe08a',22);pills();goals()}
const eff=(k,l)=>k=='gold'||k=='stone'?`${rate(l)} an hour, holds ${money(full(l))}`:k=='store'?`Holds ${money(600*1.7**(l-1))} more of each`:k=='camp'?`Room for ${15+l*5}`:k=='school'?`Right answers pay ${l*15}% more`:k=='hall'?`Helpers at level ${l}${Object.values(U).find(u=>u.lv==l&&l>1)?', and unlocks the '+Object.values(U).find(u=>u.lv==l).n.toLowerCase():''}`:DEF.includes(k)?`${Math.round(dmgOf(k,l)/B[k].cd)} damage a second, reach ${B[k].rng}`:k=='hq'?`Unlocks more buildings, and level ${l} for everything`:'';
function info(b){
  sel=b;const d=B[b.k],l=b.l,go1=!d.deco&&l<MAX&&(b.k=='hq'||b.k=='wall'||l<hq()),c=cost(b.k,l+ (b.k=='hq'?0:1)),same=b.k=='wall'?list('wall').filter(w=>w.l==l):[b],cc=b.k=='wall'?[0,Math.round(cost('wall',l+1)[1]*.8)*same.length]:c;
  if(b.up)return A.sheet(`<div class="ahd"><img alt="" src="${pic(b.k,Math.max(1,l))}"><div><h2>${d.n}</h2><p>The builders are at work. Ready in <b>${togo(b)}</b>.</p></div></div><button class="big" data-a="work" style="width:100%;margin-top:14px">Answer a question: 30 seconds off</button><button class="plain" data-a="hurry" style="width:100%;margin-top:12px" ${api.glints()?'':'disabled'}>Use ${api.glintIc(20)} 1 glint: 4 minutes off</button><p class="small">You have ${api.glints()} glint${api.glints()==1?'':'s'}. Every right answer earns one too.</p><button class="plain" data-a="close" style="width:100%;margin-top:12px">Leave them to it</button><button class="plain" data-a="move" style="width:100%;margin-top:12px">Move</button>`);
  A.sheet(`<div class="ahd"><img alt="" src="${pic(b.k,Math.max(1,l))}"><div><h2>${d.n}</h2>${d.deco?'':`<p><b>Level ${l}</b></p>`}<p>${d.d}</p></div></div>${d.deco?'':`<div class="acmp"><div><b>Now</b>${eff(b.k,l)||'Standing guard'}<br>${hpOf(b.k,l)} health</div>${l<MAX?`<div><b>Level ${l+1}</b>${eff(b.k,l+1)||'Standing taller'}<br>${hpOf(b.k,l+1)} health</div>`:''}</div>`}
  ${b.k=='camp'||b.k=='hall'?`<button class="big" data-a="army" style="width:100%;margin-top:12px">Train helpers</button>`:''}
  ${d.deco?'':l>=MAX?'<p class="small">As good as it gets.</p>':b.k=='wall'&&l>=hq()||!go1?`<p class="small">Raise the Great Lantern to go higher.</p>`:`<button class="big" data-a="up" style="width:100%;margin-top:12px">${b.k=='wall'?`Raise all ${same.length} of these walls`:'Raise to level '+(l+1)} <span class="prs">${price(cc)}</span></button>${b.k=='wall'?'':`<p class="small">Takes ${(s=>s<60?s+' seconds':Math.round(s/60)+' minutes')(TM[Math.min(7,l)])}. Each right answer takes off 30 seconds, and each glint 4 minutes.</p>`}`}
  <div class="two2" style="margin-top:10px">${`<button class="plain" data-a="move">Move</button>`}${b.k=='hq'||b.k=='camp'&&list('camp').length<2?'':`<button class="plain" data-a="sell">${d.deco||b.k=='wall'?'Take away':'Take down'}</button>`}</div>`);
}
function upgrade(b){
  if(b.k=='wall'){const same=list('wall').filter(w=>w.l==b.l),c=[0,Math.round(cost('wall',b.l+1)[1]*.8)*same.length];if(!can(c))return poor(c);S.st-=c[1];A.close();same.forEach(w=>{w.l++;raise(w);A.puff(cx(w),16,cz(w),3,'#ffe08a',50,4)});links();save();api.fx('level');pills();return goals()}
  const c=cost(b.k,b.k=='hq'?b.l:b.l+1);if(!can(c))return poor(c);S.g-=c[0];S.st-=c[1];b.up=job(b.l);save();raise(b);pills();A.close();started(b);
}
function collect(b){const n=store(b);if(n<1)return false;const[g,s]=add(b.k=='gold'?n:0,b.k=='stone'?n:0),t=g+s;if(!t){A.toast('Your storehouse is full. Spend some, or build a bigger one.');return true}b.t=Date.now()-(n-t)/rate(b.l)*36e5;S.got=1;save();api.fx('acorn');A.word(cx(b),50,cz(b),'+'+t,b.k=='gold'?'#ffe08a':'#dfe8ee',20);A.puff(cx(b),26,cz(b),12,b.k=='gold'?'#ffd25e':'#c3cfd8',80,5);pills();goals();return true}

/* ---------- raids and nights: one battle, seen from either side ---------- */
let F=null;
const NAMES=['Cobweb Corner','Mothwing Camp','Hollow Stump','Dim Hollow','Inkwell Keep','Thistle Fort','Crooked Mill','Murk Landing','Bramble Yard','Sorrow Spire','Dusty Bridge','Lost Orchard','Gloomwater','Shutter Lane','Night Market'];
const raidName=n=>NAMES[(n-1)%NAMES.length]+(n>15?' '+['II','III','IV'][Math.floor((n-1)/15)-1]:'');
function camp(n){ // a gloom village, the same every time for the same number
  const r=rng(n*977+13),l=Math.min(8,1+Math.floor((n-1)/4.6)),o=[],hit=(k,x,z)=>{const s=B[k].s;return x<LO||z<LO||x+s>HI||z+s>HI||o.some(b=>x<b.x+B[b.k].s+.01&&x+s>b.x&&z<b.z+B[b.k].s&&z+s>b.z)},put=(k,x,z,lv=l)=>{x=Math.round(x);z=Math.round(z);if(hit(k,x,z))return 0;o.push({k,x,z,l:Math.max(1,lv)});return 1};
  put('hq',14,14);const near=(k,a,b,lv)=>{for(let i=0;i<80;i++){const an=r()*6.283,d=a+r()*(b-a);if(put(k,16+Math.sin(an)*d-B[k].s/2,16+Math.cos(an)*d-B[k].s/2,lv))return}};
  const c=k=>B[k].c[l-1],soft=n<4?.5:n<8?.75:1;for(const k of DEF)for(let i=0;i<Math.max(k=='bow'?1:0,Math.round(c(k)*soft*(.75+r()*.3)));i++)near(k,3.8,7+l*.5,l-(r()<.4?1:0));
  for(const k of['gold','stone','store'])for(let i=0;i<Math.max(1,Math.round(c(k)*.8));i++)near(k,5,11);for(const k of['camp','hall','school'])if(l>1||k=='camp')near(k,6,11.5);
  const ring=(q,gap)=>{const w=16+r()*3;for(let i=-q;i<q;i++)for(const[x,z]of[[16+i,16-q],[15-i,15+q],[16-q,15-i],[15+q,16+i]])if(r()>gap)put('wall',x,z,l-(r()<.5?1:0))};if(n>2)ring(n<6?4:3+Math.min(3,Math.ceil(l/2)),n<6?.3:.1);if(l>4)ring(9,.16);
  return o;
}
const loot=n=>Math.round((150+n*42)*1.115**n);
function raids(){
  let top=1;while(S.raid[top])top++;const n=Math.min(40,top),from=Math.max(1,n-6),L=[];for(let i=Math.min(40,n+1);i>=from;i--)L.push(i);
  A.sheet(`<h2>Raids</h2>${api.kid()||!api.net.ok()?'':`<button class="big" data-a="rivals" style="width:100%;margin-top:12px">Raid other players</button>`}<h3>Gloom camps</h3><p>Take light back from the gloom. Three stars means you cleared the lot.</p>${L.map(i=>`<button class="aco ${i>n?'':'go'}" data-a="scout" data-v="${i}" ${i>n?'disabled':''}><span class="anum">${i}</span><span><b>${raidName(i)}</b><small>${i>n?'Win the one before it first.':S.raid[i]?'Won. A smaller prize for doing it again.':`Up to ${money(loot(i))} gold and stone`}</small></span>${api.stars(S.raid[i]||0)}</button>`).join('')}`);
}
// v is the raid, or '' when helpers are picked at home
function armyHtml(v,kind){
  const r=room(),h=hall(),used=()=>Object.entries(S.army).reduce((n,[k,c])=>n+U[k].sp*c,0);
  return`<h2>${v===''?'Train helpers':foe?`Raid ${esc(foe.n)}'s village`:`Raid ${v}: ${raidName(v)}`}</h2>${v===''?'<p>Everyone you train here marches with you in raids. Tap + to add a helper.</p>':'<p>Pick who comes along. '}<b>${used()} of ${r}</b> places filled.${v===''?'':'</p>'}${Object.entries(U).filter(([k])=>k!='he').map(([k,u])=>u.lv>h?`<div class="aun no"><img alt="" src="${face(k)}"><span><b>${u.n}</b><small>${lvlOf('hall')?`Raise your Training hall to level ${u.lv}`:`Build a Training hall, then raise it to level ${u.lv}`}</small></span></div>`:`<div class="aun"><img alt="" src="${face(k)}"><span><b>${u.n}</b><small>${u.d} Takes ${u.sp} ${u.sp==1?'place':'places'}.</small></span><div class="stp"><button data-a="less" data-v="${k}" aria-label="Fewer ${u.n}s" ${S.army[k]?'':'disabled'}>−</button><b>${S.army[k]||0}</b><button data-a="more" data-v="${k}" aria-label="More ${u.n}s" ${used()+u.sp>r?'disabled':''}>+</button></div></div>`).join('')}${v===''?`<p class="small">${used()>=r?'Your camp is full. ':''}Raise the Camp for more places, and the Training hall for new kinds of helper.</p><button class="big" data-a="close" style="width:100%;margin-top:14px;position:sticky;bottom:0">Done</button>`:`${magHtml()}<button class="big" data-a="march" style="width:100%;margin-top:14px;position:sticky;bottom:0" ${used()?'':'disabled'}>March out</button>`}`;
}
let aim=0,foe=null;
function trim(){let n=0;for(const k in S.army){if(!U[k]||U[k].lv>hall()){delete S.army[k];continue}while(S.army[k]>0&&n+U[k].sp*S.army[k]>room())S.army[k]--;n+=U[k].sp*S.army[k]}}
const ent=(b,k=1)=>({...b,b,up:null,o:null,top:null,hp:hpOf(b.k,Math.max(1,b.l))*k,max:hpOf(b.k,Math.max(1,b.l))*k,cd:R()*.8,dead:false,solid:!B[b.k].deco});
function battle(kind,n,foe){
  A.close();mode='fight';sel=null;const def=kind=='night',pvp=kind=='pvp';world(def||pvp?0:n,def);const src=def?S.b.filter(b=>b.l>0):pvp?foe.b:camp(n);
  F={kind,n,b:src.map(b=>ent(b,def||pvp?1:.95+Math.min(.6,n*.035))),foe,hard:def||pvp?1:.9+Math.min(1.1,n*.07),u:[],shots:[],t:def?150:180,on:0,over:0,mag:Object.fromEntries(Object.keys(MAG).map(k=>[k,Math.min(MAG[k][2],mg()[k]||0)])),left:def?{}:{...S.army},pick:def?'':Object.keys(S.army).find(k=>S.army[k]),arm:null,ver:1,fld:new Map(),lvl:hall(),got:0,boom:[]};
  F.total=F.b.filter(b=>b.solid&&b.k!='wall').length;show(F.b);F.cell=new Array(N*N).fill(null);for(const b of F.b)if(b.solid)for(let x=0;x<B[b.k].s;x++)for(let z=0;z<B[b.k].s;z++)F.cell[(b.z+z)*N+b.x+x]=b;
  F.mesh={};if(def){F.waves=waves(n);F.wave=0;F.next=2.5;F.t=999}C.x=C.z=0;C.d=A.W<A.H?1750:1300;fly=null;
  if(!def){const m=new THREE.Mesh(new THREE.PlaneGeometry(T,T).rotateX(-1.5708),0);const no=[];for(let x=0;x<N;x++)for(let z=0;z<N;z++)if(!okDrop(x+.5,z+.5))no.push([x,z]);F.red=new THREE.InstancedMesh(new THREE.PlaneGeometry(T,T).rotateX(-1.5708),new THREE.MeshBasicMaterial({color:'#ff5a7a',transparent:true,opacity:.2,depthWrite:false}),no.length);const o=new THREE.Object3D();no.forEach((p,i)=>{o.position.set(wx(p[0]+.5),1.1,wx(p[1]+.5));o.updateMatrix();F.red.setMatrixAt(i,o.matrix)});A.scene.add(F.red)}
  F.ball=new THREE.InstancedMesh(geo('ball',k=>k.add('m','#ffffff',[0,0,0],1,[0,0,0],0,.3,1.2)),K.M,120);F.ball.userData.keep=1;F.ball.frustumCulled=false;F.ball.castShadow=false;A.scene.add(F.ball);F.ball.setColorAt(0,K.C('#fff'));
  api.music('boss');fbar();A.toast(def?`Night ${n}. Here they come!`:'Tap outside the pink ground to send your helpers in.',3600);
}
const okDrop=(x,z)=>x>.4&&z>.4&&x<N-.4&&z<N-.4&&!F.b.some(b=>b.solid&&x>b.x-1.6&&z>b.z-1.6&&x<b.x+B[b.k].s+1.6&&z<b.z+B[b.k].s+1.6);
function waves(n){const r=rng(n*31+7),w=[],m=1+Math.min(5,Math.floor((n+1)/2)),pw=3+n*4+n*n*.11;for(let i=0;i<m;i++){let p=pw*(.55+.45*(i+1)/m)/m*1.7;const l=[];const ks=Object.keys(U).filter(k=>k!='he'&&U[k].lv<=1+n/2.6);while(p>.5){const c=ks.filter(k=>U[k].sp<=Math.max(1,p)),k=c[Math.floor(r()*c.length)];l.push(k);p-=U[k].sp}w.push({l,side:Math.floor(r()*4)})}return w}
function unit(k,x,z,side,lv){const u=U[k],m=1.17**(lv-1),H=k=='he'?1+(api.hero()-1)*.12:1,o={k,x,z,side,hp:u.hp*m*H,max:u.hp*m*H,dmg:u.dmg*m*H,cd:R()*.4,t:R()*9,a:0,y:0,ang:0,tg:null,hit:0,ice:0,slow:0,o1:(R()-.5)*.5,o2:(R()-.5)*.5};F.u.push(o);A.puff(wx(x),4,wx(z),6,side?'#c9a0ff':'#ffe9b8',50,4);return o}
// steps away from a target for every square, going round walls when that is quicker than breaking them
function field(b,dig){
  const id=b.x+','+b.z+(dig?'d':'');let f=F.fld.get(id);if(f&&f.v==F.ver)return f.d;const d=new Float32Array(N*N).fill(1e9),q=[[],[]],s=B[b.k].s;const H=[];const push=(c,i)=>{let k=H.length;H.push([c,i]);while(k){const p=k-1>>1;if(H[p][0]<=c)break;H[k]=H[p];k=p}H[k]=[c,i]},pop=()=>{const r=H[0],l=H.pop();if(H.length){let k=0;for(;;){let c=2*k+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=l[0])break;H[k]=H[c];k=c}H[k]=l}return r};
  for(let x=0;x<s;x++)for(let z=0;z<s;z++){const i=(b.z+z)*N+b.x+x;d[i]=0;push(0,i)}
  while(H.length){const[c,i]=pop();if(c>d[i])continue;const x=i%N,z=(i-x)/N;for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){if(!dx&&!dz)continue;const a=x+dx,e=z+dz;if(a<0||e<0||a>=N||e>=N)continue;const j=e*N+a,o=F.cell[j],w=o&&o!=b&&!o.dead?(o.k=='wall'?(dig?1.2:7+o.l*2):26):0;if(dx&&dz){const p=F.cell[z*N+a],r=F.cell[e*N+x];if((p&&p!=b&&!p.dead)||(r&&r!=b&&!r.dead))continue}const v=c+(dx&&dz?1.414:1)+w;if(v<d[j]-.001){d[j]=v;push(v,j)}}}
  F.fld.set(id,{v:F.ver,d});return d;
}
const gap=(u,b)=>{const s=B[b.k].s,m=.12,dx=Math.max(b.x+m-u.x,0,u.x-b.x-s+m),dz=Math.max(b.z+m-u.z,0,u.z-b.z-s+m);return Math.hypot(dx,dz)};
function choose(u){
  const g=U[u.k].go,al=F.b.filter(b=>!b.dead&&b.solid),pool=g=='wall'?al.filter(b=>b.k=='wall'&&gap(u,b)<9):g=='def'?al.filter(b=>DEF.includes(b.k)):g=='res'?al.filter(b=>RES.includes(b.k)):[],l=pool.length?pool:al.filter(b=>b.k!='wall');let best=null,bd=1e9;for(const b of l){const d=gap(u,b)+R()*.4;if(d<bd){bd=d;best=b}}return best;
}
function hurtB(b,n,by){if(b.dead)return;b.hp-=n;b.sh=.18;if(b.hp<=0){b.hp=0;b.dead=true;F.ver++;raise(b);if(b.k=='wall')links();api.fx(b.k=='wall'?'wood':'slam');A.puff(cx(b),topY(b)*.4,cz(b),B[b.k].s*9,'#cfc0a8',90,8);A.puff(cx(b),topY(b)*.4,cz(b),B[b.k].s*4,V.gloom?'#c890ff':'#ff9a5a',110,6);if(b.k!='wall'&&b.solid){F.got++;F.shake=b.k=='hq'?.6:.25;if(F.kind!='night')A.word(cx(b),30,cz(b),['gold','stone','store','hq'].includes(b.k)?'Loot!':'','#ffe08a',18);if(b.k=='hq'){F.hq=1;for(let i=0;i<5;i++)A.puff(cx(b),20+i*16,cz(b),22,'#ffe08a',170,7)}}for(const u of F.u)if(u.tg==b)u.tg=null}}
function hurtU(u,n){if(u.hp<=0)return;u.hp-=n;u.hit=.14;if(u.hp<=0){A.puff(wx(u.x),8,wx(u.z),12,u.side?'#b48aff':'#fff0c8',70,6);api.fx('throw')}}
const fireAt=(x,y,z,tx,ty,tz,o)=>F.shots.push({x,y,z,sx:x,sy:y,sz:z,tx,ty,tz,t:0,l:Math.max(.12,Math.hypot(tx-x,tz-z)/o.v),...o});
function sim(dt){
  const def=F.kind=='night';if(F.over){F.over+=dt;return}if(F.on)F.t-=dt;
  if(def){F.next-=dt;const alive=F.u.some(u=>u.side&&u.hp>0);if(F.wave<F.waves.length&&(F.next<=0||F.wave&&!alive&&F.next>1.5)){const w=F.waves[F.wave++],L=1+Math.floor(F.n/3.2);F.on=1;w.l.forEach((k,i)=>{const a=5+R()*22,p=[[a,1],[a,N-1],[1,a],[N-1,a]][w.side];unit(k,p[0],p[1],1,L)});F.next=13;api.fx('slam');fbar()}}
  for(const u of F.u){if(u.hp<=0)continue;u.t+=dt;u.hit-=dt;u.cd-=dt;if(u.ice>0){u.ice-=dt;continue}const d=U[u.k],spd=d.v*(u.slow>0?.5:1);u.slow-=dt;
    if(!u.side!=!def||(def&&!u.side)){ // a defender: my hero in the night
      if(def&&!u.side){let e=null,bd=1e9;for(const o of F.u)if(o.side&&o.hp>0){const q=Math.hypot(o.x-u.x,o.z-u.z);if(q<bd){bd=q;e=o}}if(e){u.ang=Math.atan2(e.x-u.x,e.z-u.z);if(bd>d.rng){u.x+=Math.sin(u.ang)*spd*dt;u.z+=Math.cos(u.ang)*spd*dt;u.mv=1}else{u.mv=0;if(u.cd<=0){u.cd=d.cd;u.a=.25;hurtU(e,u.dmg);api.fx('throw');A.word(wx(e.x),20,wx(e.z),Math.round(u.dmg),'#ffe08a',14)}}}else u.mv=0;continue}}
    if(def&&u.side){const h=F.u.find(o=>!o.side&&o.hp>0&&Math.hypot(o.x-u.x,o.z-u.z)<2.2);if(h){u.ang=Math.atan2(h.x-u.x,h.z-u.z);const q=Math.hypot(h.x-u.x,h.z-u.z);if(q>Math.max(.9,d.rng)){u.x+=Math.sin(u.ang)*spd*dt;u.z+=Math.cos(u.ang)*spd*dt;u.mv=1}else{u.mv=0;if(u.cd<=0){u.cd=d.cd;u.a=.25;hurtU(h,u.dmg*.7)}}continue}}
    if(!u.tg||u.tg.dead){u.tg=choose(u);if(!u.tg){u.mv=0;continue}}let b=u.tg,g=gap(u,b);
    if(g>d.rng){let nx,nz;if(d.fly){const a=Math.atan2(b.x+B[b.k].s/2-u.x,b.z+B[b.k].s/2-u.z);nx=Math.sin(a);nz=Math.cos(a)}else{const f=field(b,d.go=='wall'),x=Math.min(N-1,Math.max(0,Math.floor(u.x))),z=Math.min(N-1,Math.max(0,Math.floor(u.z)));let bv=1e9,bx=x,bz=z;for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){if(!dx&&!dz)continue;const a=x+dx,e=z+dz;if(a<0||e<0||a>=N||e>=N)continue;if(dx&&dz){const p=F.cell[z*N+a],r=F.cell[e*N+x];if((p&&!p.dead)||(r&&!r.dead))continue}const v=f[e*N+a]+(dx&&dz?1.414:1);if(v<bv){bv=v;bx=a;bz=e}}
        const o=F.cell[bz*N+bx];if(o&&!o.dead&&o!=b){b=o;g=0}else{const a=Math.atan2(bx+.5+u.o1-u.x,bz+.5+u.o2-u.z);nx=Math.sin(a);nz=Math.cos(a)}}
      if(nx!=null){u.ang+=Math.atan2(Math.sin(Math.atan2(nx,nz)-u.ang),Math.cos(Math.atan2(nx,nz)-u.ang))*Math.min(1,dt*10);u.x+=nx*spd*dt;u.z+=nz*spd*dt;u.mv=1;continue}}
    u.mv=0;u.ang=Math.atan2(b.x+B[b.k].s/2-u.x,b.z+B[b.k].s/2-u.z);
    if(u.cd<=0){u.cd=d.cd;u.a=.25;const n=u.dmg*(b.k=='wall'&&d.go=='wall'?12:1);if(d.rng>2)fireAt(wx(u.x),12,wx(u.z),cx(b)+(R()-.5)*12,topY(b)*.35,cz(b)+(R()-.5)*12,{v:300,c:d.spl?'#fff0a0':'#f4e6c8',s:d.spl?4:2.2,b,n,spl:d.spl});else{hurtB(b,n);A.puff(wx(u.x)+Math.sin(u.ang)*9,9,wx(u.z)+Math.cos(u.ang)*9,2,'#ffe9c0',36,3)}}}
  // crowds spread out a little
  for(let i=0;i<F.u.length;i++){const a=F.u[i];if(a.hp<=0)continue;for(let j=i+1;j<F.u.length;j++){const b=F.u[j];if(b.hp<=0)continue;const dx=a.x-b.x,dz=a.z-b.z,q=dx*dx+dz*dz;if(q<.16&&q>1e-5){const s=Math.sqrt(q),p=(.4-s)*dt*3/s;a.x+=dx*p;a.z+=dz*p;b.x-=dx*p;b.z-=dz*p}}}
  for(const b of F.b){if(b.dead)continue;if(b.sh>0){b.sh-=dt;b.o.position.x=cx(b)+Math.sin(A.t*70)*b.sh*7;if(b.sh<=0)b.o.position.x=cx(b)}const d=B[b.k];if(!d.dmg)continue;if(b.ice>0){b.ice-=dt;continue}b.cd-=dt;const mx=b.x+d.s/2,mz=b.z+d.s/2;let e=b.e;const ok=u=>u&&u.hp>0&&u.side==(def?1:0)&&(d.air||!U[u.k].fly)&&(q=>q<=d.rng&&q>=(d.min||0))(Math.hypot(u.x-mx,u.z-mz));if(!ok(e)){e=null;let bd=1e9;for(const u of F.u)if(ok(u)){const q=Math.hypot(u.x-mx,u.z-mz);if(q<bd){bd=q;e=u}}b.e=e}
    if(b.top){if(b.k=='star'||b.k=='frost'){b.top.rotation.y+=dt*(e?5:1);b.top.position.y=TOPS[b.k](b.l)[0]+Math.sin(A.t*3)*1.6}else if(e){const a=Math.atan2(e.x-mx,e.z-mz);b.top.rotation.y+=Math.atan2(Math.sin(a-b.top.rotation.y),Math.cos(a-b.top.rotation.y))*Math.min(1,dt*9)}if(b.k=='cat')b.top.rotation.x=b.cd>d.cd-.35?-1.1:Math.max(-1.1,b.top.rotation.x+dt*.6),b.cd<=d.cd-.35&&(b.top.rotation.x=Math.min(0,b.top.rotation.x));if(b.k=='can')b.top.position.y=14-Math.max(0,b.cd-d.cd+.15)*14}
    if(e&&b.cd<=0){b.cd=d.cd;const n=dmgOf(b.k,b.l)*F.hard;if(d.slow){for(const u of F.u)if(ok(u)){u.slow=1.1;hurtU(u,n*.6)}F.boom.push({x:mx,z:mz,r:d.rng,t:0,l:.6,c:'#a8e4ff'});continue}api.fx(b.k=='can'?'block':b.k=='cat'?'slam':'throw');fireAt(wx(mx),topY(b)*.8,wx(mz),wx(e.x),U[e.k].fly?34:8,wx(e.z),{v:b.k=='cat'?150:b.k=='can'?380:340,arc:b.k=='cat'?90:0,c:{bow:'#fff0c8',can:'#3a3f48',cat:'#8a8f98',star:'#ffe27a'}[b.k],s:{bow:2.2,can:4.6,cat:7,star:4.6}[b.k],u:e,n,spl:d.spl});if(b.k=='can')A.puff(wx(mx)+Math.sin(b.top.rotation.y)*24,20,wx(mz)+Math.cos(b.top.rotation.y)*24,5,'#e8e0d8',40,6)}}
  for(const s of F.shots){s.t+=dt;if(s.u&&s.u.hp>0&&!s.arc){s.tx=wx(s.u.x);s.tz=wx(s.u.z)}if(s.t<s.l)continue;s.done=1;if(s.spl){const x=s.tx/T+N/2,z=s.tz/T+N/2;F.boom.push({x,z,r:s.spl,t:0,l:.35,c:s.c=='#8a8f98'?'#e8d8b8':'#ffe27a'});A.puff(s.tx,6,s.tz,8,s.c,80,5);if(s.b)for(const b of F.b){if(!b.dead&&b.solid&&gap({x,z},b)<s.spl)hurtB(b,s.n)}else for(const u of F.u)if(u.side==(def?1:0)&&Math.hypot(u.x-x,u.z-z)<s.spl&&(s.arc?!U[u.k].fly:1))hurtU(u,s.n)}else if(s.b)hurtB(s.b,s.n);else hurtU(s.u,s.n)}
  F.shots=F.shots.filter(s=>!s.done);F.u=F.u.filter(u=>u.hp>0);
  // is it over?
  const pc=F.got/F.total;if(def){if(F.hq)return end();if(F.wave>=F.waves.length){F.dawn=(F.dawn||0)+dt;if(!F.u.some(u=>u.side)||F.dawn>75)end()}}else{if(pc>=1)return end();if(F.on&&F.t<=0)end();if(F.on&&!F.u.length&&!Object.values(F.left).some(x=>x)&&!F.mag.hero&&!F.shots.length)end()}
  F.tk=(F.tk||0)-dt;if(F.tk<0){F.tk=.25;ftop()}
}
const starsNow=()=>{const p=F.got/F.total;return(p>=.5?1:0)+(F.hq?1:0)+(p>=1?1:0)};
function ftop(){if(F.kind=='night'){const n=F.u.filter(u=>u.side).length,h=F.b.find(b=>b.k=='hq');A.top(`<div class="ap w"><i style="width:${h.hp/h.max*100}%;background:#e5533b"></i><span>Great Lantern</span></div><div class="ap"><span>Wave ${F.wave} of ${F.waves.length}</span></div><div class="ap"><span>${n} left</span></div>`)}else A.top(`<div class="ap w"><i style="width:${F.got/F.total*100}%;background:#7fd06a"></i><span>${Math.floor(F.got/F.total*100)}% cleared</span></div><div class="ap"><span>${api.stars(starsNow(),17,1)}</span></div><div class="ap"><span>${Math.floor(Math.max(0,F.t)/60)}:${String(Math.floor(Math.max(0,F.t)%60)).padStart(2,'0')}</span></div>`)}
function fbar(){
  const tr=Object.entries(F.left).filter(([k])=>S.army[k]).map(([k,n])=>`<button data-a="pick" data-v="${k}" class="un ${F.pick==k&&!F.arm?'sel':''}" ${n?'':'disabled'} aria-label="${U[k].n}, ${n} left"><img alt="" src="${face(k)}"><b>${n}</b></button>`).join('');
  A.bar(`${F.arm?`<p class="abn">${F.arm=='hero'?'Tap where your hero should go.':'Tap where you want the '+MAG[F.arm][0].toLowerCase()+'.'}</p>`:''}<div class="arow">${tr}${Object.entries(MAG).map(([k,m])=>`<button data-a="mag" data-v="${k}" class="mg ${F.arm==k?'sel':''}" style="--c:${m[1]}" ${F.mag[k]?'':'disabled'} aria-label="${m[0]}, ${F.mag[k]} ready"><span>${mIcon(k)}</span><small>${{hero:'Hero',heal:'Heal',bolt:'Thunder',ice:'Freeze'}[k]}</small><b>${F.mag[k]}</b></button>`).join('')}</div>${F.on&&F.kind!='night'?'<button data-a="fin" class="fin">End the raid</button>':''}`);
}
function magic(k){ // everything here was earned beforehand, so nothing interrupts a battle
  if(F.arm==k)F.arm=null;else if(F.mag[k])F.arm=k;fbar();
}
function cast(x,z){
  const k=F.arm;F.arm=null;F.mag[k]--;S.mg[k]--;save();const L=F.kind=='night'?hq():Math.max(hall(),hq()),X=wx(x),Z=wx(z),def=F.kind=='night';
  if(k=='hero'){unit('he',x,z,0,1+Math.floor(L/2)).o1=0;const h=F.u.at(-1);h.o2=0;F.on=1;api.fx('level');A.puff(X,10,Z,26,'#ffe08a',130,6)}
  if(k=='heal'){api.fx('free');F.boom.push({x,z,r:4,t:0,l:.9,c:'#8fe0a8'});if(def)for(const b of F.b){if(!b.dead&&gap({x,z},b)<4)b.hp=Math.min(b.max,b.hp+b.max*.5)}else for(const u of F.u)if(Math.hypot(u.x-x,u.z-z)<4)u.hp=Math.min(u.max,u.hp+u.max*.6);A.puff(X,10,Z,22,'#8fe0a8',90,6)}
  if(k=='bolt'){api.fx('thunder');F.shake=.5;F.flash=.25;F.boom.push({x,z,r:2.6,t:0,l:.6,c:'#ffe066',bolt:1});const n=260*1.22**(L-1);if(def)for(const u of F.u){if(u.side&&Math.hypot(u.x-x,u.z-z)<3)hurtU(u,n*.8)}else for(const b of F.b)if(!b.dead&&b.solid&&gap({x,z},b)<2.4)hurtB(b,b.k=='wall'?n*.5:n);A.puff(X,8,Z,26,'#ffe066',150,6)}
  if(k=='ice'){api.fx('frost');F.boom.push({x,z,r:4.6,t:0,l:1,c:'#a8e4ff'});if(def)for(const u of F.u){if(u.side&&Math.hypot(u.x-x,u.z-z)<4.6)u.ice=6}else for(const b of F.b)if(!b.dead&&gap({x,z},b)<4.6)b.ice=8;A.puff(X,10,Z,22,'#d8f4ff',90,6)}
  fbar();
}
function end(){
  if(F.over)return;F.over=.01;F.arm=null;const def=F.kind=='night',st=starsNow(),win=def?!F.hq:st>0,n=F.n;A.bar('');api.fx(win?'win':'no');ftop();
  if(win)for(let i=0;i<6;i++)A.puff((R()-.5)*300,40,(R()-.5)*300,20,pick(['#ffe08a','#ff9a7a','#a8e4ff','#fffaf0']),170,7);
  setTimeout(()=>{if(!F||!A.running)return;if(F.kind=='pvp')return pvpEnd(st);let a=0,first=false;if(def){if(win){first=n>S.night;a=Math.round(loot(n)*(first?1.1:.3));S.night=Math.max(S.night,n)}}else if(st){const was=S.raid[n]||0;first=!was;a=Math.round(loot(n)*(st>was?[0,.6,.8,1][st]-(was?[0,.6,.8,1][was]*.6:0):.2));S.raid[n]=Math.max(was,st)}const[g,s]=add(a,a);let mw='';if(win){const m=mg(),ks=Object.keys(MAG);for(let i=0;i<(first?2:1);i++){const k=pick(ks);m[k]=Math.min(20,(m[k]||0)+1);mw+=(mw?' and ':'')+MAG[k][0]}}save();if(win)api.gain(def?20:st*10);
    A.sheet(`<div class="amid"><div style="margin:4px 0 10px">${def?'':api.stars(st,46)}</div><h2>${def?(win?`Night ${n} is over. The lantern still burns.`:'The lantern went out'):st==3?'Every last bit of gloom is gone':st?'The raid is won':'They held on this time'}</h2><p>${win?`You brought home <b>${money(g)} gold</b> and <b>${money(s)} stone</b>.${g<a?' Your storehouse is full, so some was left behind.':''} You also won magic: ${mw}.`:def?'Nothing in your village is lost. Raise your towers, add walls, or stock up on magic before the next one.':'Your helpers are all safe. Clear half the village for a star. Magic makes a big difference, so stock up first.'}</p><button class="big" data-a="back" style="width:100%;margin-top:16px">Back to the village</button><button class="plain" data-a="again" style="width:100%;margin-top:12px">Try ${win?'it':''} again</button></div>`,k=>{const q=F;if(k=='back'){F=null;home()}if(k=='again'){A.close();F=null;battle(q.kind,q.n,q.foe)}})},win?1500:1100);
}
/* ---------- other players ---------- */
// A village is shared only by someone who chose to join, under the nickname they picked. A raid never knocks anything down for good.
let RV=[];
const packB=()=>S.b.filter(b=>b.l>0).map(b=>[b.k,b.x,b.z,b.l]);
function openB(d){ // a village from somebody else, checked piece by piece
  const o=[];for(const q of Array.isArray(d?.b)?d.b.slice(0,420):[]){if(!Array.isArray(q))continue;const[k,x,z,l]=q;if(!Object.hasOwn(B,k)||![x,z,l].every(Number.isInteger)||l<1||l>MAX)continue;const s=B[k].s;if(x<LO||z<LO||x+s>HI||z+s>HI||o.some(b=>x<b.x+B[b.k].s&&x+s>b.x&&z<b.z+B[b.k].s&&z+s>b.z))continue;o.push({k,x,z,l})}
  if(o.filter(b=>b.k=='hq').length!=1)return null;return{n:String(d.n||'A player').replace(/\s+/g,' ').trim().slice(0,20)||'A player',b:o,l:o.find(b=>b.k=='hq').l,tr:Math.max(0,Math.min(99999,Math.round(+d.tr)||0)),sh:+d.sh||0,id:d.id||'',at:+d.at||0};
}
const cup=(n,z=18)=>`<span class="pr"><svg width="${z}" height="${z}" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2h10v6q0 5-5 6-5-1-5-6zM8 13h4v3h3v2H5v-2h3z" fill="#f2a81e"/><path d="M5 4H2q0 5 4 6M15 4h3q0 5-4 6" fill="none" stroke="#f2a81e" stroke-width="1.800"/></svg>${n}</span>`;
async function share(){if(!S.pub||!api.net.ok())return;const d={n:api.net.name()||S.pn||'A player',b:packB(),tr:S.tr||0,sh:S.sh||0,at:Date.now()},j=JSON.stringify([d.n,d.b,d.tr,d.sh]);if(j==share.j)return;try{await api.net.put({...d,b:JSON.stringify(d.b)});share.j=j}catch{}}
async function news(){ // raids on my village since I last looked
  if(!S.pub||!api.net.ok())return;let l;try{l=await api.net.log()}catch{return}if(mode!='home'||!A.running)return;const mine=l.filter(q=>q.at>(S.seen||0)&&q.at<=Date.now()+6e4&&q.st>=0&&q.st<=3).sort((a,b)=>a.at-b.at).slice(-6);if(!mine.length)return;S.seen=Math.max(...mine.map(q=>q.at));let g=0,s=0,t=0;for(const q of mine)if(q.st>0){const f=[0,.03,.05,.07][q.st];const a=Math.round(S.g*f),b=Math.round(S.st*f);S.g-=a;S.st-=b;g+=a;s+=b;const c=Math.min(S.tr||0,6*q.st);S.tr=(S.tr||0)-c;t-=c}else{S.tr=(S.tr||0)+8;t+=8}if(g)S.sh=Date.now()+288e5;save();pills();share();
  if(document.getElementById('asheet').hidden)A.sheet(`<h2>While you were away</h2>${mine.map(q=>`<div class="aun" style="grid-template-columns:1fr auto"><span><b>${esc(q.n)} raided you</b><small>${q.st?'They got through.':'Your village held them off!'}</small></span>${api.stars(q.st)}</div>`).join('')}<p>${g?`They took ${money(g)} gold and ${money(s)} stone. `:''}${t<0?`You lost ${-t} cups. `:t>0?`You won ${t} cups. `:''}${g?'Nobody can raid you for the next 8 hours.':''}</p><button class="big" data-a="rivals" style="width:100%;margin-top:14px">Raid somebody back</button>`);
}
async function rivals(){
  foe=null;const net=api.net.ok();
  if(!net)return A.sheet(`<h2>Other players</h2><p>You can't raid other players on the website yet. The camps on the raid map are always ready for you.</p>`);
  if(!S.pub)return A.sheet(`<h2>Other players</h2><p>Raid other people's villages, win cups and climb the ranking. They can raid yours while you're away, and take a little gold and stone. Your buildings always come back.</p><label class="lab" for="pnm">Your nickname</label><input class="field" id="pnm" maxlength="20" autocomplete="off" value="${esc(api.net.name()||'')}"><p class="small" style="margin-top:6px">Everyone who can open this game will see your nickname, your village and your cups. Don't use your real name.</p><button class="big" data-a="joinp" style="width:100%;margin-top:12px">Join the players</button>`);
  A.sheet('<h2>Other players</h2><p>Looking for villages.</p>');let l=[];try{l=(await api.net.list()).map(d=>{try{return openB({...d,b:typeof d.b=='string'?JSON.parse(d.b):d.b})}catch{return null}}).filter(Boolean)}catch{}if(mode!='home'||document.getElementById('asheet').hidden)return;
  const now=Date.now(),hit=S.hit||{},ok=l.filter(v=>v.sh<now&&!(hit[v.id]>now-288e5)).sort((a,b)=>Math.abs(a.tr-(S.tr||0))+Math.abs(a.l-hq())*40-Math.abs(b.tr-(S.tr||0))-Math.abs(b.l-hq())*40).slice(0,6);RV=ok;
  A.sheet(`<h2>Other players</h2><p>You have ${cup(S.tr||0)}</p>${ok.map((v,i)=>`<button class="aco go" data-a="fight1" data-v="${i}"><span class="anum" style="background:#c0482f">${v.l}</span><span><b>${esc(v.n)}</b><small>Great Lantern level ${v.l}. Up to ${money(pvpLoot(v))} gold and stone.</small></span>${cup(v.tr)}</button>`).join('')||`<div class="note"><b>Nobody to raid right now</b><p>${l.length?'Everyone nearby was raided a short while ago. Look again later.':'You are the first one here. The camps on the raid map are ready for you.'}</p></div>`}<button class="plain" data-a="rank" style="width:100%;margin-top:12px">See the ranking</button><button class="plain" data-a="leavep" style="width:100%;margin-top:18px">Leave the players</button>`);
}
async function rank(){A.sheet('<h2>Ranking</h2><p>Counting cups.</p>');let l=[];try{l=(await api.net.list(1)).map(d=>({n:String(d.n||'A player').slice(0,20),tr:Math.max(0,Math.round(+d.tr)||0),me:d.me}))}catch{}l.sort((a,b)=>b.tr-a.tr);A.sheet(`<h2>Ranking</h2>${l.slice(0,50).map((v,i)=>`<div class="aun" style="grid-template-columns:46px 1fr auto;${v.me?'background:#ffeeb0;border-radius:16px;padding:6px':''}"><span class="anum">${i+1}</span><b>${esc(v.n)}${v.me?' (you)':''}</b>${cup(v.tr)}</div>`).join('')}<button class="plain" data-a="rivals" style="width:100%;margin-top:14px">Back</button>`)}
async function join(){const n=document.getElementById('pnm').value.replace(/\s+/g,' ').trim().slice(0,20);if(!n)return document.getElementById('pnm').focus();api.net.setName(n);S.pub=1;S.tr??=0;S.seen=Date.now();S.sh=0;save();share.j='';await share();rivals()}
const pvpLoot=v=>Math.round(loot(1+(v.l-1)*4.6)*.55);
function pvpEnd(st){
  const v=F.foe,a=Math.round(pvpLoot(v)*[0,.45,.7,1][st]),[g,s]=add(a,a),df=Math.max(-10,Math.min(10,Math.round((v.tr-(S.tr||0))/40))),real=v.id&&S.pub,t=real?(st?8*st+Math.max(-4,df):-Math.min(S.tr||0,8)):0;if(real){S.tr=Math.max(0,(S.tr||0)+t);(S.hit??={})[v.id]=Date.now();for(const k in S.hit)if(S.hit[k]<Date.now()-6e7)delete S.hit[k];S.sh=0;api.net.say({to:v.id,st,at:Date.now(),n:api.net.name()}).catch(()=>{})}save();if(st)api.gain(10*st);share();
  A.sheet(`<div class="amid"><div style="margin:4px 0 10px">${api.stars(st,46)}</div><h2>${st?`You beat ${esc(v.n)}'s village`:`${esc(v.n)}'s village held on`}</h2><p>${st?`You brought home <b>${money(g)} gold</b> and <b>${money(s)} stone</b>.`:'Your helpers are all safe. Study for some magic, then try again.'}</p>${t?`<p style="font-weight:800">${t>0?'+':''}${t} cups</p>`:''}<button class="big" data-a="back" style="width:100%;margin-top:16px">Back to the village</button>${real?'':'<button class="plain" data-a="again" style="width:100%;margin-top:12px">Try again</button>'}</div>`,k=>{const q=F;if(k=='back'){F=null;home()}if(k=='again'){A.close();F=null;battle('pvp',0,q.foe)}});
}
const O=()=>new THREE.Object3D();let ob;
function troops(){ // every helper is one hopping figure, drawn in groups
  ob??=O();const by={};for(const u of F.u){(by[u.k+(u.side?'g':'')]??=[]).push(u)}for(const id in F.mesh)if(!by[id])F.mesh[id].count=0;
  for(const id in by){let m=F.mesh[id];const k=id.slice(0,2);if(!m){m=F.mesh[id]=new THREE.InstancedMesh(beast(k,id.length>2),K.M,90);m.userData.keep=1;m.castShadow=true;m.frustumCulled=false;m.setColorAt(0,K.C('#fff'));A.scene.add(m)}const l=by[id];m.count=Math.min(90,l.length);for(let i=0;i<m.count;i++){const u=l[i],f=U[k].fly,h=u.ice>0?0:u.mv?Math.abs(Math.sin(u.t*(f?6:9)))*(f?4:k=='be'?3:4.4):f?Math.sin(u.t*4)*2:0,s=(k=='he'?1.25:k=='be'?1:1.1)*(u.side?1:1);u.a=Math.max(0,u.a-.016);ob.position.set(wx(u.x)+Math.sin(u.ang)*u.a*22,(f?30:0)+h,wx(u.z)+Math.cos(u.ang)*u.a*22);ob.rotation.set(u.a*1.6,u.ang,u.mv&&!f?Math.sin(u.t*9)*.09:0);ob.scale.set(s,s*(1+(u.mv?Math.sin(u.t*18)*.05:0)),s);ob.updateMatrix();m.setMatrixAt(i,ob.matrix);const c=m.instanceColor.array,q=u.ice>0?[.55,.9,1.6]:u.hit>0?[2.4,1.5,1.4]:u.slow>0?[.75,.95,1.3]:[1,1,1];c.set(q,i*3)}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  F.ball.count=Math.min(120,F.shots.length);const cc=K.C('#fff');for(let i=0;i<F.ball.count;i++){const s=F.shots[i],p=Math.min(1,s.t/s.l);ob.position.set(s.sx+(s.tx-s.sx)*p,s.sy+(s.ty-s.sy)*p+(s.arc?Math.sin(p*3.14)*s.arc:0),s.sz+(s.tz-s.sz)*p);ob.rotation.set(0,0,0);ob.scale.setScalar(s.s);ob.updateMatrix();F.ball.setMatrixAt(i,ob.matrix);cc.set(s.c);F.ball.setColorAt(i,cc)}F.ball.instanceMatrix.needsUpdate=true;if(F.ball.instanceColor)F.ball.instanceColor.needsUpdate=true;
}
function drop(x,y){
  const g=A.ground(x,y);if(!g||F.over)return;const tx=g[0]/T+N/2,tz=g[1]/T+N/2;if(F.arm&&(F.arm!='hero'||F.kind=='night'||okDrop(tx,tz)))return cast(tx,tz);if(F.arm)return A.toast('Your hero starts outside the pink ground.');if(F.kind=='night')return;
  if(!F.pick||!F.left[F.pick])return A.toast('Pick a helper below first.');if(!okDrop(tx,tz)){F.red.material.opacity=.45;return A.toast('Start outside the pink ground.')}
  F.left[F.pick]--;const u=unit(F.pick,tx,tz,0,F.lvl);u.o1=(R()-.5)*.5;u.o2=(R()-.5)*.5;F.on=1;api.fx('throw');if(!F.left[F.pick])F.pick=Object.keys(F.left).find(k=>F.left[k])||'';fbar();
}
function nights(){const n=S.night+1;A.sheet(`<h2>Defend the village</h2><p>When the sun goes down, the gloom comes for your lantern. Your towers and walls do the fighting, and you help with magic.</p><p>Nothing in your village is ever really lost.</p><button class="big" data-a="hold" data-v="${n}" style="width:100%;margin-top:14px">Hold on through night ${n}</button><p class="small">Up to ${money(loot(n)*1.1)} gold and stone.</p>${magHtml()}${S.night?`<button class="plain" data-a="hold" data-v="${S.night}" style="width:100%">Night ${S.night} again, for a smaller prize</button>`:''}`)}

/* ---------- what the stage calls ---------- */
let hold=0,lastDrop=0;
return{waits:true,
 start(a){A=a;K=a.K;S=api.load(fresh);for(const b of S.b)if(b.up){b.up={need:1,got:0,end:b.up.end||Date.now()+3e4};if(b.up.end<Date.now())built(b,0,1)}GEO={};trim();home()},
 stop(){if(ghost)ghost=null;F=null;save();api.music(null)},
 resize(){if(A?.cam)look()},
 tick(dt){glide(dt);
  if(mode=='home'){tt+=dt;if(tt>1){tt=0;pills();if(!A.asking())for(const b of S.b)if(b.up&&b.up.end<Date.now())built(b,0)}for(const b of V.b)if(b.top){if(b.k=='star'||b.k=='frost'){b.top.rotation.y+=dt;b.top.position.y=TOPS[b.k](Math.max(1,b.l))[0]+Math.sin(A.t*2+b.x)*1.4}else b.top.rotation.y=Math.sin(A.t*.35+b.x*3)*1.3}if(ring){ring.visible=!!sel;if(sel){const r=B[sel.k].rng?B[sel.k].rng*T:B[sel.k].s*T*.72;ring.position.set(cx(sel),1.4,cz(sel));ring.scale.setScalar(r)}}if(ghost)ghost.o.position.y=2+Math.sin(A.t*5)*1.2}
  else if(F){sim(dt);if(F){if(F.red)F.red.material.opacity+=((F.on?.1:.2)-F.red.material.opacity)*dt*2;troops();if(F.shake>0){F.shake-=dt;A.cam.position.x+=Math.sin(A.t*60)*F.shake*9;A.cam.position.y+=Math.cos(A.t*52)*F.shake*9}}}},
 draw(c){
  if(mode=='home'){for(const b of V.b){if(b.up){const p=A.project(cx(b),topY(b)*.72+16,cz(b));tag(c,p,togo(b),'#ffd25e')}else if((b.k=='gold'||b.k=='stone')&&store(b)>=Math.min(20,full(b.l)*.1)){const p=A.project(cx(b),46+Math.sin(A.t*3+b.x)*3,cz(b));c.fillStyle='#fffdf8';c.beginPath();c.arc(p[0],p[1],15,0,7);c.fill();c.beginPath();c.moveTo(p[0]-6,p[1]+12);c.lineTo(p[0],p[1]+22);c.lineTo(p[0]+6,p[1]+12);c.fill();c.fillStyle=b.k=='gold'?'#f2a81e':'#8fa0ae';c.beginPath();c.arc(p[0],p[1],9.5,0,7);c.fill();c.fillStyle=b.k=='gold'?'#ffd25e':'#c3cfd8';c.beginPath();c.arc(p[0]-1,p[1]-1,6,0,7);c.fill()}}return}
  if(!F)return;for(const b of F.boom){b.t+=.016;const p=A.project(wx(b.x),2,wx(b.z)),q=A.project(wx(b.x)+b.r*T*.7071,2,wx(b.z)-b.r*T*.7071),r=Math.hypot(q[0]-p[0],q[1]-p[1]),k=b.t/b.l;c.globalAlpha=Math.max(0,1-k)*.55;c.fillStyle=b.c;c.beginPath();c.ellipse(p[0],p[1],r*(.4+.6*Math.min(1,k*2)),r*.76*(.4+.6*Math.min(1,k*2)),0,0,7);c.fill();if(b.bolt&&k<.6){c.globalAlpha=1-k;c.strokeStyle='#fffbe0';c.lineWidth=5;c.shadowColor='#ffe066';c.shadowBlur=18;c.beginPath();let y=-20,x=p[0]+30;c.moveTo(x,y);while(y<p[1]-10){y+=(p[1]+20)/8;x=p[0]+(R()-.5)*44*(1-y/p[1]);c.lineTo(x,Math.min(y,p[1]))}c.stroke();c.shadowBlur=0}}c.globalAlpha=1;F.boom=F.boom.filter(b=>b.t<b.l);
  if(F.flash>0){F.flash-=.016;c.globalAlpha=F.flash*1.6;c.fillStyle='#fffbe0';c.fillRect(0,0,A.W,A.H);c.globalAlpha=1}
  const hb=(x,y,w,k,col)=>{c.fillStyle='#12283acc';c.fillRect(x-w/2-1,y-1,w+2,6);c.fillStyle=col;c.fillRect(x-w/2,y,w*Math.max(0,k),4)};for(const b of F.b)if(!b.dead&&b.solid&&b.hp<b.max){const p=A.project(cx(b),topY(b)*.8+10,cz(b));hb(p[0],p[1],b.k=='wall'?16:34,b.hp/b.max,V.gloom?'#d88aff':'#7fd06a')}for(const u of F.u)if(u.hp<u.max||u.k=='he'){const p=A.project(wx(u.x),(U[u.k].fly?52:u.k=='be'?48:28),wx(u.z));hb(p[0],p[1],u.k=='be'||u.k=='he'?30:18,u.hp/u.max,u.side?'#c98aff':'#7fd06a')}
 },
 tap(x,y){if(mode=='fight')return drop(x,y);if(ghost){const t=tile(x,y);if(t){const s=B[ghost.k].s;ghost.x=Math.max(LO,Math.min(HI-s,t[0]-Math.floor(s/2)));ghost.z=Math.max(LO,Math.min(HI-s,t[1]-Math.floor(s/2)));setGhost()}return}if(wallMode)return brick(x,y);if(!document.getElementById('asheet').hidden)return;const b=under(x,y);if(!b){sel=null;return}if((b.k=='gold'||b.k=='stone')&&!b.up&&store(b)>=Math.min(20,full(b.l)*.1)&&collect(b))return;api.fx('tap');info(b)},
 drag(dx,dy,ph,x,y){
  if(ph=='start'){hold=0;if(ghost){const g=A.ground(x,y),s=B[ghost.k].s;const p=A.project(wx(ghost.x+s/2),0,wx(ghost.z+s/2));hold=Math.hypot(p[0]-x,p[1]-y)<Math.max(46,s*16)?1:0}else if(wallMode){const t=tile(x,y);hold=t&&(free('wall',...t)||S.b.some(b=>b.k=='wall'&&b.x==t[0]&&b.z==t[1]))?2:0}return}
  if(ph=='end'){hold=0;return}
  if(hold==1){const t=tile(x,y);if(t){const s=B[ghost.k].s;ghost.x=Math.max(LO,Math.min(HI-s,t[0]-Math.floor(s/2)));ghost.z=Math.max(LO,Math.min(HI-s,t[1]-Math.floor(s/2)));setGhost()}return}if(hold==2)return brick(x,y);
  if(mode=='fight'&&!F?.over&&F?.kind=='raid'&&F.on&&!F.arm&&performance.now()-lastDrop>110&&0)return;
  fly=null;const a=A.ground(x-dx,y-dy),b=A.ground(x,y);if(a&&b){C.x-=b[0]-a[0];C.z-=b[1]-a[1];look()}},
 pinch(f){fly=null;C.d*=f;look()},
 closed(){sel=null;goals()},covered(){},
 panel(k,v){
  if(mode=='fight'){if(k=='pick'){F.pick=v;F.arm=null;fbar()}if(k=='mag')magic(v);if(k=='fin')end();return}
  if(k=='study')A.sheet(`<h2>Study to earn</h2><p>A quick way to get more. Right answers pay on the spot, whenever you feel like it.</p>${studyHtml()}${magHtml()}<button class="plain" data-a="subj" style="width:100%;margin-top:6px">Choose what it asks</button>`);
  if(k=='magic')earnMagic();if(k=='subj')api.subjects();if(k=='earn')earn(v);if(k=='build')shop();if(k=='raid'){raids()}if(k=='night')nights();
  if(k=='goal'){const g=GOALS[S.goal];if(g)A.toast(g[0]+'.')}
  if(k=='put'){if(v=='wall'){A.close();wallMode=1;V.grid.material.opacity=.32;return wbar()}const c=cost(v,1);can(c)?place(v):poor(c)}
  if(k=='wdone'){wallMode=0;V.grid.material.opacity=.13;bar();goals()}
  if(k=='yes'||k=='no')dropGhost(k=='yes');
  if(k=='up')upgrade(sel);if(k=='work')work(sel);if(k=='hurry')hurry(sel);if(k=='move'){const b=sel;place(b.k,b)}
  if(k=='sell'){const b=sel,e=document.querySelector('[data-a=sell]');if(e&&!e.dataset.s){e.dataset.s=1;e.textContent='Tap again to be sure';return}S.b=S.b.filter(x=>x!=b);const c=cost(b.k,Math.max(1,b.l));add(c[0]*.5,c[1]*.5);save();show(S.b);sel=null;A.close();pills()}
  if(k=='rivals')rivals();if(k=='fight1'){foe=RV[+v];trim();return A.sheet(armyHtml(0,'raid'))}if(k=='joinp')join();if(k=='leavep'){S.pub=0;save();api.net.drop();rivals()}if(k=='rank')rank();
  if(k=='army'){foe=null;aim='';trim();A.sheet(armyHtml('','home'))}if(k=='magbuy'&&S.g>=magCost()){S.g-=magCost();const m=mg();for(const q in MAG)m[q]=Math.min(20,(m[q]||0)+1);save();pills();api.fx('buy');const e=document.querySelector('.mgs');if(document.querySelector('[data-a=march]'))A.sheet(armyHtml(aim,'raid'));else nights()}if(k=='scout'){foe=null;aim=+v;trim();A.sheet(armyHtml(aim,'raid'))}
  if(k=='more'||k=='less'){S.army[v]=Math.max(0,(S.army[v]||0)+(k=='more'?1:-1));if(!S.army[v])delete S.army[v];const y=document.getElementById('asheet').scrollTop;A.sheet(armyHtml(aim,'raid'));document.getElementById('asheet').scrollTop=y}
  if(k=='march'){save();foe?battle('pvp',0,foe):battle('raid',aim)}if(k=='hold')battle('night',+v);
 },
 // for checks
 power(){if(mode!='home')return'!Go back to your village first.';const l=S.b.filter(b=>b.up),m=mg();for(const q in MAG)m[q]=Math.min(20,(m[q]||0)+2);l.forEach(b=>{cut(b,3600);if(ready(b))built(b,0)});save();pills();return l.length?'An hour off your building work, and you have more magic.':'You have two more of every magic.'},
 test:{hall,get S(){return S},set S(v){S=v},get F(){return F},get C(){return C},B,U,cost,asks,prize,cap,camp,loot,battle,sim,home,unit,hq,room,rate,hpOf,waves,okDrop,cast,info,magic,free,add,save,show,get V(){return V},goalsN:GOALS.length}
};
function wbar(){A.bar(`<p class="abn">Tap or drag to lay walls, ${B.wall.st} stone each. ${left('wall')} left. Tap a wall to take it back.</p><button data-a="wdone" class="hot">Done</button>`)}
function brick(x,y){const t=tile(x,y);if(!t)return;const o=S.b.find(b=>b.k=='wall'&&b.x==t[0]&&b.z==t[1]);if(o){if(hold==2||o.l>1)return;S.b=S.b.filter(b=>b!=o);V.b=S.b;V.g.remove(o.o);links();add(0,B.wall.st);save();pills();return wbar()}if(!free('wall',...t))return;if(left('wall')<1)return A.toast('No more walls until the lantern is higher.');if(S.st<B.wall.st)return A.toast('Out of stone.');S.st-=B.wall.st;const b={k:'wall',x:t[0],z:t[1],l:1,t:0};S.b.push(b);V.b=S.b;raise(b);links();api.fx('wood');save();pills();wbar()}
function tag(c,p,t,col){c.font='800 14px Nunito,system-ui,sans-serif';const w=c.measureText(t).width+18;c.fillStyle='#12283ae6';c.beginPath();c.roundRect(p[0]-w/2,p[1]-12,w,24,12);c.fill();c.fillStyle=col;c.textAlign='center';c.fillText(t,p[0],p[1]+5)}
}
