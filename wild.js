// Wildlight: walk the glades, earn the trust of shy creatures by studying, and light duels against the shades.
// Everything here is original to Lamplight. Saves keep creature ids, so only add to the end of SP.
function makeWild(api){
const esc=api.esc,R=Math.random,pick=a=>a[Math.floor(R()*a.length)],clamp=(a,b,c)=>Math.max(a,Math.min(b,c));
// moods run in a ring: each one is strong against the next
const MOOD={sun:['Sunny','#f2a81e'],moss:['Mossy','#5f9f4a'],stone:['Stony','#9a8a78'],gale:['Breezy','#7fb8d8'],dusk:['Dusky','#8a6ad0'],tide:['Tidal','#3f8fc0']},RING=Object.keys(MOOD);
const beats=(a,b)=>RING[(RING.indexOf(a)+1)%6]==b?1.5:RING[(RING.indexOf(b)+1)%6]==a?.7:1;
const RAR=[['Common','#6f8f7a',1],['Unusual','#3f7fb0',1],['Rare','#8a5ac0',2],['Legend','#d08a1a',3]];
const GL=[
 ['Buttercup Rise','Soft hills and a slow stream.','market',['#8ec965','#6aad52'],['#a9dcd8','#ffe6b0']],['Fernhollow','Tall ferns and taller secrets.','wood',['#4f9a58','#357a4a'],['#7fc0a0','#e8f4c0']],['Shellbank','Warm sand and tide pools.','harbour',['#e4cf98','#c9ab6c'],['#8fd8e8','#fff0cc']],
 ['Copperleaf Wood','It is always autumn here.','hearth',['#c98f45','#a56a34'],['#ffc890','#ffe8c0']],['Windcomb Heights','The grass never stops moving.','scholars',['#9fbf6a','#7a9f58'],['#a8d0f0','#f4f8ff']],['Glimmer Caves','Crystals that hum at night.','star',['#5a64a4','#444c88'],['#3c4684','#9a86d8']],
 ['Snowmantle','Quiet, white, and full of eyes.','scholars',['#e2ecf4','#bfd2e4'],['#b0c8e8','#f0f6ff']],['The Last Meadow','Where the oldest lights live.','arts',['#c89ac0','#a87aa8'],['#f0a8b8','#ffe0c8']]];
// id, name, mood, rarity, glade, shape, main, second, accent, ears, tail, extra, gift, a line about it
const SP=[
 ['tuf','Tufflo','sun',0,0,'round','#f4c95a','#fff3cf','#e0803a','round','puff','leaf','heal','Naps in the exact middle of sunny patches.'],
 ['bri','Brambit','moss',0,0,'long','#8a6a48','#e8d6b0','#5f9f4a','long','puff','spines','guard','Collects one perfect berry a day.'],
 ['dri','Dribbet','tide',1,0,'round','#5ab0c8','#dff6f4','#2f7a9a','fin','fin','drop','sweep','Its hiccups make tiny rainbows.'],
 ['sol','Solmane','sun',2,0,'long','#e8963a','#ffe9b8','#d8482c','point','brush','mane','burst','Waits for dawn on the highest hill.'],
 ['fen','Fennick','moss',0,1,'long','#6fa05a','#e4f0c0','#3f6f3a','point','leaf','leaf','heal','Its tail is a real fern.'],
 ['cap','Caplet','dusk',0,1,'round','#c86a5a','#fff0e0','#8a3a3a','none','none','cap','stun','Hums when it rains.'],
 ['mos','Mossback','moss',1,1,'turtle','#5a8a4a','#c8d890','#7a5a3a','none','nub','bush','guard','Birds nest on it, and it lets them.'],
 ['owl','Hushwing','dusk',2,1,'bird','#6a5a8a','#e0d4f0','#f2c24b','tuft','none','moon','sweep','Nobody has ever heard it land.'],
 ['peb','Pebblin','stone',0,2,'turtle','#a89880','#e8dcc0','#c86a4a','none','nub','shell','guard','Swaps shells with friends.'],
 ['ski','Skimmer','tide',0,2,'bird','#f0f4f4','#ffffff','#3f8fc0','none','fork','none','burst','Can skip across water nine times.'],
 ['jel','Lumoon','tide',1,2,'float','#c89ae0','#f8e8ff','#7a5ad0','none','ribbons','none','heal','Glows brighter when you tell it a secret.'],
 ['cor','Coralope','tide',2,2,'long','#f08a7a','#fff0e4','#e8506a','point','fin','antler','sweep','Its antlers sing in the tide.'],
 ['ash','Emberoo','sun',0,3,'long','#d8623a','#ffe0b8','#5a2a20','long','brush','none','burst','Leaves warm footprints.'],
 ['aco','Acornut','stone',0,3,'round','#9a6a3a','#f0d8a8','#6a4428','round','curl','cap','guard','Has never once found its first acorn.'],
 ['mar','Marrowl','gale',1,3,'bird','#b87a4a','#f6e0c0','#d8482c','tuft','fork','leaf','stun','Reads falling leaves like letters.'],
 ['gri','Grizzlemop','stone',2,3,'round','#7a5a44','#d8b890','#e0a03a','round','puff','mane','guard','Gives hugs that last an hour.'],
 ['whi','Whistlet','gale',0,4,'bird','#8ac0d8','#f4fcff','#e8a03a','tuft','fork','none','heal','Knows the first half of every song.'],
 ['kit','Kitelope','gale',0,4,'long','#c0d8a0','#fbfff0','#5a9ac0','long','ribbons','antler','sweep','Sleeps standing up, facing the wind.'],
 ['pin','Pinwhirl','gale',1,4,'float','#f0b8c8','#fff4f8','#d8506a','none','ribbons','petals','burst','Spins faster when it is happy.'],
 ['sto','Stormane','gale',2,4,'long','#5a6a9a','#dfe8ff','#ffe066','point','brush','horn','stun','Thunder is just it stretching.'],
 ['gem','Geodillo','stone',0,5,'turtle','#7a6a9a','#c8b8e8','#6ae0d8','none','nub','crystal','guard','Rolls into a ball that chimes.'],
 ['bat','Nibbat','dusk',0,5,'bird','#4a4478','#b8a8e8','#f08ab0','big','none','none','burst','Hangs upside down to think.'],
 ['glo','Wispurr','dusk',1,5,'long','#8a7ad8','#efe8ff','#7af0d8','point','flame','none','heal','Purrs in the dark so you can find it.'],
 ['dra','Prismoth','dusk',2,5,'float','#6ad0e0','#f0ffff','#c86ae0','none','ribbons','crystal','sweep','Made of light that forgot to leave.'],
 ['sno','Snorrel','tide',0,6,'round','#e8f0f8','#ffffff','#8ab0d8','round','puff','none','heal','Snores snowflakes.'],
 ['ice','Icicub','stone',0,6,'long','#a8c8e8','#f4faff','#4a7ab0','round','brush','horn','burst','Its nose is always cold. Always.'],
 ['pol','Polarch','tide',1,6,'bird','#4a5a7a','#f8fbff','#f2b23e','none','nub','scarf','guard','Slides everywhere, on principle.'],
 ['aur','Aurelk','gale',2,6,'long','#d0e0f8','#ffffff','#7ae0c0','long','ribbons','antler','stun','The northern lights follow it around.'],
 ['ros','Rosabelle','moss',0,7,'round','#e88aa8','#fff0f4','#5f9f4a','round','leaf','petals','heal','Blooms when somebody is kind.'],
 ['lan','Lanternaut','sun',0,7,'float','#f8d070','#fffbe0','#d8803a','none','flame','none','burst','Steps on starlight, never on grass.'],
 ['vel','Velvane','dusk',1,7,'long','#7a4a7a','#f0d0e8','#f2a8c0','big','brush','moon','sweep','Walks through dreams with muddy paws.'],
 ['old','Oldenbough','moss',2,7,'turtle','#6a5a3a','#d8c890','#f09ab8','none','leaf','bush','guard','Remembers when the hills were small.'],
 ['ela','Elderglow','sun',3,0,'long','#fff0c0','#ffffff','#f2a81e','point','flame','antler','heal','The first light anyone ever followed home.'],
 ['aby','Tidemother','tide',3,2,'float','#2f6a9a','#bff0ff','#7af0ff','none','ribbons','crystal','sweep','The sea holds its breath when she turns.'],
 ['zep','Skyhusk','gale',3,4,'bird','#4a7ac0','#f0f8ff','#ffe066','tuft','fork','horn','burst','Its shadow is a weather forecast.'],
 ['noc','Umbrielle','dusk',3,7,'long','#2f2a5a','#c8b8ff','#f0b8ff','big','flame','moon','stun','Carries the night on her back, gently.']
].map(a=>Object.fromEntries(['id','n','mood','r','gl','sh','a','b','c','ear','tail','ex','gift','line'].map((k,i)=>[k,a[i]])));
const BY=Object.fromEntries(SP.map(s=>[s.id,s]));
const GIFT={heal:['Kind glow','Heals your whole team.'],guard:['Stand firm','Shields your whole team this round.'],burst:['Bright burst','One huge hit.'],sweep:['Wide shine','Hits every shade.'],stun:['Lullaby','Hits, and makes one shade miss its turn.']};
const HIT={sun:'Sunbeam',moss:'Vine tap',stone:'Pebble toss',gale:'Gust',dusk:'Moonbeam',tide:'Splash'};
// gear: name, what it does, prices
const GEAR={lamp:['Lantern',l=>`Rare creatures come ${l*20}% more often.`],boots:['Boots',l=>`Walk ${l*12}% faster, and ${l} more ${l==1?'creature visits':'creatures visit'} each glade.`],satchel:['Satchel',l=>`Your team has ${l*8}% more health in duels.`],bell:['Trust bell',l=>`${l*12}% chance that a right answer counts twice with a shy creature.`]};
const gearCost=l=>Math.round(90*1.9**l);

let A,K,S,mode='',W=null;
const fresh=()=>({v:1,at:0,p:60,own:{tuf:{lv:3,xp:0,n:1}},team:['tuf'],seen:{tuf:1},gear:{lamp:0,boots:0,satchel:0,bell:0},open:0,gl:0,shr:{},wins:0});
const save=()=>{S.at=Date.now();api.save(S)};
const need=l=>Math.round(16+l*l*1.7+l*7);
const stat=(s,l,g)=>({hp:Math.round((34+s.r*7+l*(5.5+s.r*.8))*(s.gift=='guard'?1.25:s.gift=='heal'?1.08:1)*(g?1.12:1)),pow:Math.round((8+s.r*1.8+l*(1.55+s.r*.22))*(s.gift=='burst'?1.18:1)*(g?1.12:1))});
const stage=l=>l>=24?2:l>=12?1:0;
const feed=(id,n)=>{const o=S.own[id];o.xp+=n;let up=0;while(o.lv<40&&o.xp>=need(o.lv)){o.xp-=need(o.lv);o.lv++;up++}return up};
const petal=(z=18)=>`<svg width="${z}" height="${z}" viewBox="0 0 20 20" aria-hidden="true">${[0,72,144,216,288].map(a=>`<ellipse cx="10" cy="5.200" rx="3.200" ry="4.500" fill="#e8709a" transform="rotate(${a} 10 10)"/>`).join('')}<circle cx="10" cy="10" r="2.800" fill="#ffd25e"/></svg>`;
const tagM=m=>`<span class="wm" style="background:${MOOD[m][1]}">${MOOD[m][0]}</span>`, tagR=r=>`<span class="wm" style="background:${RAR[r][1]}">${RAR[r][0]}</span>`;

/* ---------- creatures, built from their description ---------- */
function critter(s,st=0,gold=0,shade=0,fluffy=1){
  const {kit,grp,mixc,M,HALF}=K,root=new THREE.Group(),g=grp([0,0,0]);root.add(g);let a=s.a,b=s.b,c=s.c;if(gold){a=mixc(a,'#ffd860',.62);b=mixc(b,'#fffbe0',.5);c='#ffb020'}if(shade){a=mixc(a,'#1c1636',.8);b=mixc(b,'#4a3a80',.75);c='#c46bff'}
  const F=kit(),k=kit(),fl=fluffy&&!shade?1.5:0,P=[],leg=[],wing=[];const add=(...q)=>{q[4]??=[0,0,0];F.add(q[0],q[1],q[2],q[3],q[4],0,.9,fl)};
  const eye=(x,y,z,r)=>{for(const i of[-1,1]){if(shade)k.add('m','#ffd25e',[i*x,y,z],[r,r*1.2,r*.6],[0,0,0],0,.1,2.4);else k.add('s','#1b1220',[i*x,y,z],[r,r*1.25,r*.7],[0,i*.3,0],0,.05).add('q','#ffffff',[i*x-r*.3,y+r*.45,z+r*.55],r*.36,[0,0,0],0,.1,1).add('q',mixc(c,'#ffffff',.2),[i*x+r*.2,y-r*.45,z+r*.55],r*.26,[0,0,0],0,.1,.6);if(!shade)k.add('m',mixc(a,'#ff7a8a',.45),[i*x*1.5,y-r*1.7,z-r*.5],[r*.75,r*.45,r*.3])}};
  let H=[0,24,0],hr=12,tl=[0,12,-12];
  if(s.sh=='round'){add('s',a,[0,17,0],[17,15.5,15.5]);add('s',b,[0,13,6],[12.5,11,11.5]);H=[0,20,0];hr=15.5;tl=[0,13,-15];for(const i of[-1,1])leg.push(grp([i*7.5,4,4],kit().add('m',c,[0,-1,1],[4.4,3.2,5.6]).mesh()));eye(6,21,14.2,2.7);k.add('m',mixc(c,'#1b1220',.35),[0,17,16.2],[1.8,1.3,1.2])}
  if(s.sh=='long'){add('s',a,[0,17,-3],[9.5,9.5,14.5]);add('s',b,[0,15.5,5],[7.5,8.5,8]);add('s',a,[0,29,10],[10.5,9.8,9.8]);add('s',b,[0,26,15.5],[6.4,5,6]);H=[0,29,10];hr=10;tl=[0,20,-15];for(const[x,z]of[[-5,6],[5,6],[-5,-11],[5,-11]])leg.push(grp([x,12,z],kit().add('p',mixc(a,c,.35),[0,-5.5,0],[2.5,2.6,2.5]).add('m',mixc(c,'#2a1a20',.35),[0,-10.8,.8],[2.9,1.9,3.5]).mesh()));eye(5,30.5,18.3,2.3);k.add('m','#1b1220',[0,27.6,21.3],[1.6,1.2,1])}
  if(s.sh=='bird'){add('s',a,[0,17,0],[11.5,13,11]);add('s',b,[0,15,4.4],[8.6,10,8]);add('s',a,[0,29.5,2],[9.4,8.8,8.8]);H=[0,30,2];hr=9;tl=[0,14,-10];eye(4.3,31,9.4,2.3);k.add('k','#f2a030',[0,27.6,12],[2,3.6,1.7],[1.75,0,0]);for(const i of[-1,1]){leg.push(grp([i*4.4,5,1],kit().add('c','#e09030',[0,-2,0],[.9,3,.9]).add('m','#e09030',[0,-4.6,1.6],[2.4,.8,3.4]).mesh()));const w=grp([i*10.5,20,0],kit().add('m',mixc(a,c,.25),[i*4,-3,-2],[7,2,6.5],[0,0,-i*.6]).add('m',c,[i*9,-7.5,-3.5],[4.6,1.6,5],[0,0,-i*.8]).mesh());g.add(w);wing.push(w)}}
  if(s.sh=='turtle'){k.add('h',mixc(a,'#000000',.1),[0,8,-3],[17,17,18.5],[0,0,0],0,.6).add('d',mixc(a,b,.4),[0,8,-3],[18,2,19.5],[0,0,0],0,.7).add('m',b,[0,6,-3],[14,4.5,15.5]);for(let i=0;i<7;i++){const q=i/6*6.283;k.add('m',i?mixc(a,b,.35):mixc(a,b,.5),i?[Math.sin(q)*10.5,17,-3+Math.cos(q)*11.5]:[0,24,-3],[4.6,2.4,4.6],[0,0,0],0,.6)}add('s',b,[0,15,18],[8,7.6,7.6]);H=[0,15.5,18];hr=8;tl=[0,8,-21];eye(3.8,16.5,24.2,2);k.add('m','#1b1220',[0,13.7,25.6],[1.1,.8,.6]);for(const[x,z]of[[-11,9],[11,9],[-11,-14],[11,-14]])leg.push(grp([x,6,z],kit().add('m',b,[0,-2.6,0],[4.4,4,5]).mesh()))}
  if(s.sh=='float'){add('s',a,[0,30,0],[13.5,13.5,12.5]);add('s',b,[0,27,5],[9.8,9.6,8.4]);H=[0,30,0];hr=13;tl=[0,20,0];eye(4.9,31,11.6,2.5);k.add('a',mixc(c,'#1b1220',.3),[0,27.4,12.6],[1.7,1.2,1.2],[0,0,3.14]);for(let i=0;i<5;i++){const q=i/5*6.283,p=grp([Math.sin(q)*7,18,Math.cos(q)*6.5],kit().add('p',i%2?a:b,[0,-6,0],[2.1,3.8,2.1]).add('m',c,[0,-12.5,0],[2.1,2.6,2.1],[0,0,0],0,.3,.5).mesh());P.push(p)}}
  const[hx,hy,hz]=H,E=s.ear;
  for(const i of[-1,1]){if(E=='round'){add('s',a,[i*hr*.72,hy+hr*.82,hz-1],[4.4,4.4,2.6]);k.add('m',mixc(b,'#e89aa0',.5),[i*hr*.72,hy+hr*.8,hz+.9],[2.6,2.6,1.2])}
   if(E=='point'){add('k',a,[i*hr*.6,hy+hr*1.1,hz-1],[4.2,7,2.6],[0,0,-i*.28]);k.add('k',c,[i*hr*.6,hy+hr*1.05,hz+.7],[2.4,4.8,1.4],[0,0,-i*.28])}
   if(E=='long'){add('p',a,[i*hr*.5,hy+hr*1.45,hz-2],[2.9,5.2,1.8],[-.2,0,-i*.3]);k.add('p',mixc(b,c,.3),[i*hr*.5,hy+hr*1.45,hz-.6],[1.5,4.2,.9],[-.2,0,-i*.3])}
   if(E=='big')k.add('m',a,[i*hr*1.05,hy+hr*.95,hz-2],[6.6,8.4,1.6],[0,0,-i*.6]).add('m',c,[i*hr*1.05,hy+hr*.95,hz-1],[4.4,6.2,1.2],[0,0,-i*.6]);
   if(E=='fin')k.add('k',c,[i*hr*.98,hy+hr*.35,hz],[4.4,7,1.3],[0,0,-i*1.25],0,.5).add('k',mixc(c,'#ffffff',.3),[i*hr*.92,hy+hr*.05,hz],[3,5,1],[0,0,-i*1.65],0,.5);
   if(E=='tuft')add('k',mixc(a,c,.4),[i*hr*.66,hy+hr*1.02,hz-1],[2.2,5.6,2],[-.25,0,-i*.55])}
  // tails swing on a chain
  const T=[];{let p=grp(tl);g.add(p);const bead=(r,col,st,n,f=0,e=0)=>{for(let i=0;i<n;i++){const q=kit(),rr=r(i);q.add('s',typeof col=='function'?col(i):col,[0,0,-rr*.4],[rr,rr,rr*1.1],[0,0,0],0,.9,f||e);const m=f?q.fur():q.mesh();const o=grp([0,0,i?-st:0],m);p.add(o);p=o;T.push(o)}};
   if(s.tail=='puff')bead(()=>5.4,b,0,1,fl);if(s.tail=='nub')bead(i=>3-i,mixc(a,b,.4),3,2);if(s.tail=='brush')bead(i=>[3,4.6,5.6,4.6,2.6][i],i=>i>2?b:a,4.6,5,fl);if(s.tail=='curl')bead(i=>[3,4.2,5,5.2,4.2][i],i=>i>3?b:a,4.4,5,fl);
   if(s.tail=='flame')for(let i=0;i<4;i++){const o=grp([0,i?4.6:0,i?-2.4:0],kit().add('k',i%2?'#fff0b0':c,[0,3,-1],[4.2-i*.8,7-i,4.2-i*.8],[-.4,0,0],0,.4,1.5).mesh(M,0));p.add(o);p=o;T.push(o)}
   if(s.tail=='leaf')for(let i=0;i<4;i++){const o=grp([0,i?1.6:0,i?-5:0],kit().add('m','#5f9f4a',[-3.8,0,-2],[4,.7,1.9],[0,.6,.25]).add('m','#7ab85a',[3.8,0,-2],[4,.7,1.9],[0,-.6,-.25]).add('c','#4a7a3a',[0,0,-2],[.8,3,.8],[HALF,0,0]).mesh());p.add(o);p=o;T.push(o)}
   if(s.tail=='fin'||s.tail=='fork'){const o=grp([0,0,0],kit().add('k',c,[-3.4,1.5,-6],[3,8.5,1.3],[-1.45,-.35,0],0,.5).add('k',s.tail=='fork'?a:mixc(c,'#ffffff',.3),[3.4,1.5,-6],[3,8.5,1.3],[-1.45,.35,0],0,.5).mesh());p.add(o);T.push(o)}
   if(s.tail=='ribbons'&&s.sh!='float')for(const i of[-1,1]){let q=p;for(let j=0;j<5;j++){const o=grp([j?0:i*2,0,j?-5:0],kit().add('b',j%2?c:mixc(c,'#ffffff',.4),[0,0,-2.6],[2-j*.25,.4,3],[0,0,0],0,.4,.3).mesh());q.add(o);q=o;T.push(o)}}}
  const top=[hx,hy+hr*.95,hz],X=s.ex,sz=1+st*.28;
  if(X=='leaf')k.add('c','#4a7a3a',[0,top[1]+2,hz],[.7,3,.7],[0,0,.15]).add('m','#6fb04a',[3.6,top[1]+5.5,hz],[4.4*sz,.9,2.5*sz],[0,0,.5]).add('m','#8ac85a',[-3,top[1]+5,hz],[3.6*sz,.8,2.1*sz],[0,0,-.6]);
  if(X=='drop')k.add('m',mixc(c,'#ffffff',.4),[0,top[1]+4,hz],[3*sz,3.4*sz,3*sz],[0,0,0],.1,.08,.4).add('k',mixc(c,'#ffffff',.4),[0,top[1]+8*sz,hz],[2.3*sz,3.6*sz,2.3*sz],[0,0,0],.1,.08,.4);
  if(X=='spines')for(let i=0;i<9;i++)k.add('k',i%2?c:mixc(c,'#ffffff',.3),[(i%3-1)*5,25-Math.abs(i%3-1)*2,3-i*2],[1.6,4.6*sz,1.6],[-.7,0,-(i%3-1)*.5]);
  if(X=='mane')for(let i=0;i<13;i++){const q=i/13*6.283;add('k',i%2?c:mixc(c,'#ffd860',.45),[hx+Math.sin(q)*hr*.98,hy+Math.cos(q)*hr*.98,hz-hr*.42],[3.6*sz,6.4*sz,3],[0,0,-q])}
  if(X=='cap'){k.add('h',c,[0,top[1]-4,hz],[hr*1.12*sz,hr*.8*sz,hr*1.12*sz],[0,0,0],0,.45).add('d',b,[0,top[1]-4,hz],[hr*1.02*sz,1,hr*1.02*sz]);for(let i=0;i<6;i++)k.add('m','#fff6e0',[Math.sin(i*1.05)*hr*.72,top[1]-4+hr*.5*sz,hz+Math.cos(i*1.05)*hr*.72],[2.2,1.4,2.2])}
  if(X=='bush'){for(let i=0;i<7+st*3;i++)k.add('i',i%3?'#5f9f4a':'#7ab85a',[Math.sin(i*2.4)*9,24+i%3*4,-3+Math.cos(i*2.4)*9],[6*sz,5*sz,6*sz],[i,i,0],0,.95);for(let i=0;i<5;i++)k.add('i',s.r>1?c:'#ffe08a',[Math.sin(i*1.7)*10,31+i%2*4,-3+Math.cos(i*1.7)*9],1.9)}
  if(X=='shell'){k.add('m',c,[0,24,-3],[6,2.4,6],[0,0,0],0,.4);for(let i=0;i<5;i++)k.add('b',c,[Math.sin(i*1.257)*9,19,-3+Math.cos(i*1.257)*10],[1.2,1,6],[.5,i*1.257,0],0,.4)}
  if(X=='antler')for(const i of[-1,1]){k.add('c',c,[i*5,top[1]+4*sz,hz-2],[1,5.5*sz,1],[-.15,0,-i*.45],0,.35,s.r>2?.9:.25).add('c',c,[i*9.4,top[1]+10*sz,hz-2],[.85,4.4*sz,.85],[0,0,i*.2],0,.35,s.r>2?.9:.25).add('c',c,[i*11,top[1]+7*sz,hz-2],[.7,3.2*sz,.7],[0,0,-i*1.1],0,.35,.25);if(st)k.add('m','#fff6d0',[i*9,top[1]+15*sz,hz-2],2,[0,0,0],0,.2,1.8)}
  if(X=='horn')k.add('k',c,[0,top[1]+5*sz,hz+3],[2,8*sz,2],[.35,0,0],.2,.25,.5);
  if(X=='moon')k.add('o',c,[0,hy+hr*.5,hz+hr*.86],[2.4*sz,2.4*sz,2.5],[0,0,0],0,.2,1.5);
  if(X=='petals')for(let i=0;i<7;i++){const q=i/7*6.283;k.add('m',i%2?c:mixc(c,'#ffffff',.4),[hx+Math.sin(q)*hr*.8,top[1]+1,hz+Math.cos(q)*hr*.8],[4*sz,1.3,3.2*sz],[Math.cos(q)*.45,q,-Math.sin(q)*.45])}
  if(X=='crystal'){const y=s.sh=='turtle'?24:top[1]+3,z0=s.sh=='turtle'?-3:hz-2;for(let i=0;i<5+st*2;i++)k.add('x',i%2?c:mixc(c,'#ffffff',.5),[Math.sin(i*2.4)*(i?7:0),y+(i?0:3),z0+Math.cos(i*2.4)*(i?6:0)],[2.4*sz,(6.5-i*.5)*sz,2.4*sz],[Math.cos(i)*.4,i,Math.sin(i)*.4],.1,.08,.8)}
  if(X=='scarf')k.add('o','#d8432c',[0,23,2],[8.4,8,11],[HALF,0,0]).add('b','#d8432c',[-5,18,9],[2.2,5.5,.9],[-.2,0,.15]);
  if(st>0&&!shade){k.add('o',c,[0,s.sh=='float'?18:s.sh=='turtle'?6:hy-hr*.95,s.sh=='turtle'?-3:hz-1],[hr*.86,hr*.8,6],[HALF,0,0],.6,.3,.25)}
  g.add(fl?F.fur():F.mesh());if(k.L.length)g.add(k.mesh());leg.forEach(l=>g.add(l));P.forEach(l=>g.add(l));
  const base=(.82+s.r*.07)*(1+st*.2);root.scale.setScalar(base);
  let hop=0;return{root,g,s,h:(hy+hr)*base,base,tick(t,o={}){ // o: mv walking, act 0..1 leaping, hurt, sad
    const bt=s.sh=='float'||(s.sh=='bird'&&o.fly);const w=o.mv?1:0;g.position.y=(bt?Math.sin(t*2.2)*2.6+(s.sh=='bird'?12:0):0)+(w?Math.abs(Math.sin(t*10))*4:0)+(o.act?Math.sin(o.act*3.14)*20:0);g.scale.set(1+Math.sin(t*2.6)*.012,1-Math.sin(t*2.6)*.016,1);g.rotation.x=o.act?Math.sin(o.act*3.14)*.35:o.sad?.14:0;g.rotation.z=o.hurt?Math.sin(t*46)*.13:w?Math.sin(t*10)*.05:0;
    leg.forEach((l,i)=>l.rotation.x=w?Math.sin(t*10+(i%3?0:3.14))*.7:0);wing.forEach((q,i)=>q.rotation.z=(i?1:-1)*(o.act||w||o.fly?Math.sin(t*20)*.9+.4:Math.sin(t*2)*.06));P.forEach((q,i)=>{q.rotation.x=Math.sin(t*2.4+i)*.22;q.rotation.z=Math.cos(t*2+i*1.3)*.22});T.forEach((q,i)=>{q.rotation.y=Math.sin(t*(w?9:2.6)-i*.6)*(w?.22:.17);q.rotation.x=(i?s.tail=='curl'?.55:.09:s.tail=='flame'?0:.35)+Math.sin(t*2-i*.7)*.06})}};
}
const face=(id,st=0,g=0,sh=0)=>A.shot(['w',id,st,g,sh].join(),()=>{const m=critter(BY[id],st,g,sh,0);m.tick(.4);return m.root},{yaw:.5,pitch:.12,pad:1.02});
const faceOf=id=>{const o=S.own[id];return face(id,o?stage(o.lv):0,o?.gold||0)};

/* ---------- a glade to walk in ---------- */
let fox=null, C={d:610};
function land(gi,arena){
  const L=GL[gi],night=gi==5,r=K.rnd(gi*71+9),th=K.TH[L[2]],s=A.world({sky:L[4][0],fog:[L[4][1],arena?700:900,arena?1900:2300],top:L[4][1],low:L[3][1],sun:night?'#c0c8ff':'#ffdfae',power:night?1.8:2.7,fill:night?1.5:1.15,span:arena?240:400,glow:night?1.6:1,fov:32});
  const n=60,z=2600,P=[],CO=[],E=[],I=[],c=K.C('#fff'),a=K.C(L[3][0]),b=K.C(L[3][1]);
  const hgt=(x,q)=>{const d=Math.hypot(x,q),e=Math.max(0,d-470);return e?Math.min(170,e*.3)*(K.fbm(x*.006+gi*3,q*.006)*1.5-.1):(K.fbm(x*.01+gi,q*.01)-.5)*5};
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=(i/n-.5)*z,q=(j/n-.5)*z;P.push(x,hgt(x,q)-2,q);const f=K.fbm(x*.012+4,q*.012);c.copy(a).lerp(b,f*1.35).multiplyScalar(.92+(K.fbm(x*.06,q*.06)-.5)*.2);CO.push(c.r,c.g,c.b);E.push(0,.96,0)}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=i*(n+1)+j;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(CO,3));G.setAttribute('mre',new THREE.Float32BufferAttribute(E,3));G.setIndex(I);G.computeVertexNormals();const m=new THREE.Mesh(G,K.LAND);m.receiveShadow=true;s.add(m);
  const o=new THREE.Object3D(),many=(ge,mt,l,sh=1)=>{const q=new THREE.InstancedMesh(ge,mt,Math.max(1,l.length));l.forEach((p,i)=>{o.position.set(p[0],hgt(p[0],p[1])-3,p[1]);o.rotation.set(0,p[2]*9,0);o.scale.setScalar(p[3]);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.count=l.length;q.castShadow=!!sh;q.receiveShadow=true;q.frustumCulled=false;s.add(q)};
  const kinds=[['round','tall'],['giant','pine'],['willow','round'],['round','tall'],['tall','pine'],['crystal','crystal'],['pine','pine'],['blossom','willow']][gi],leaf=gi==6?['#e8f2fa','#c8dcec','#a8c4dc']:th.leaf,TR=kinds.map(q=>K.treeKit(q,r,leaf).geo()),t=[[],[]],rk=[],gr=[],fl=[];
  const block=[];const rim=arena?300:455;
  for(let i=0;i<(arena?60:95);i++){const q=r()*6.283,d=rim+20+r()*r()*420;if(Math.cos(q)*d>(arena?-40:250))continue;t[i%2].push([Math.sin(q)*d,Math.cos(q)*d,r(),.8+r()*.65])}
  if(!arena)for(let i=0;i<16;i++){const q=r()*6.283,d=120+r()*290,x=Math.sin(q)*d,y=Math.cos(q)*d;if(Math.hypot(x-190,y+170)<90||Math.hypot(x,y-60)<70||y>250)continue;t[i%2].push([x,y,r(),.62+r()*.3]);block.push([x,y,20])}
  many(TR[0],K.LEAF,t[0]);many(TR[1],K.LEAF,t[1]);for(let i=0;i<34;i++){const q=r()*6.283,d=80+r()*640;const p=[Math.sin(q)*d,Math.cos(q)*d,r(),.3+r()*.7];if(arena&&d<250)continue;rk.push(p);if(p[3]>.55&&d<440)block.push([p[0],p[1],p[3]*17])}
  many(K.kit().add('i',gi==5?'#6a70b0':gi==6?'#dfe8f0':'#9a978c',[0,6,0],[15,11,13],[0,0,0],0,.92).add('i',gi==5?'#7af0e0':'#7f9a5a',[-5,14,2],gi==5?[3,8,3]:[8,3,7],[0,0,0],0,.9,gi==5?.9:0).geo(),K.M,rk);
  const bl=K.kit();for(let i=0;i<11;i++)bl.add('y',i%3?L[3][0]:K.mixc(L[3][0],'#ffffff',.22),[Math.sin(i*2.4)*5,gi==1?9:6,Math.cos(i*2.4)*5],[.75,(gi==1?10:gi==4?9:5.5)+i%3*1.6,.4],[Math.cos(i)*.4,i,Math.sin(i)*.4],0,.9);for(let i=0;i<(arena?160:300);i++){const q=r()*6.283,d=30+r()*620;gr.push([Math.sin(q)*d,Math.cos(q)*d,r(),.7+r()*.9])}many(bl.geo(),K.GRASS,gr,0);
  const f=K.kit();for(let i=0;i<4;i++)f.add('c','#5f8f4a',[Math.sin(i*2.4)*5,3.5,Math.cos(i*2.4)*5],[.4,4,.4]).add('i',th.fl[i%2],[Math.sin(i*2.4)*5,8,Math.cos(i*2.4)*5],2.5,[0,0,0],0,.6,gi==5?.7:.1);for(let i=0;i<60;i++){const q=r()*6.283,d=40+r()*480;fl.push([Math.sin(q)*d,Math.cos(q)*d,r(),.8+r()*.7])}many(f.geo(),K.GRASS,fl,0);
  // a pond, or its like
  if(!arena){const p=new THREE.Mesh(new THREE.CircleGeometry(72,40).rotateX(-1.5708),K.SEA);p.position.set(-210,3.2,-120);s.add(p);const e=K.kit();for(let i=0;i<22;i++){const q=i/22*6.283;e.add('i',gi==2?'#d8c08a':'#a5a294',[-210+Math.sin(q)*74,3,-120+Math.cos(q)*74],[9+i%3*3,5+i%2*3,8],[i,i,0],0,.95)}s.add(e.mesh());block.push([-210,-120,82])}
  // drifting lights
  W.fly=Array.from({length:26},()=>{const h=K.halo(night?'#a8f0ff':'#fff0b0',9+R()*9,.7);h.userData.p=[(R()-.5)*760,14+R()*70,(R()-.5)*760,R()*9];s.add(h);return h});W.hgt=hgt;W.block=block;return s;
}
// loose petals to gather while you walk: one more every fifteen seconds, up to twelve
function scatter(){W.pt=[];const n=Math.min(12,Math.floor((Date.now()-(S.pt||0))/15e3)),g=K.kit().add('s','#ff9ac0',[0,0,0],[7,2.500,5],[.3,0,.3],0,.5,.5).add('s','#ffd0e0',[4,2,2],[4,1.500,3],[0,1,.4],0,.5,.5).mesh();for(let i=0;i<n;i++){const q=R()*6.283,d=70+R()*300,x=Math.sin(q)*d,z=Math.cos(q)*d;if(W.block.some(b=>Math.hypot(x-b[0],z-b[1])<b[2]+14))continue;const m=g.clone();m.position.set(x,W.hgt(x,z)+9,z);A.scene.add(m);W.pt.push({m,x,z})}}
function gather(){for(const p of W.pt||[])if(!p.got){p.m.rotation.y=A.t*1.500+p.x;if(Math.hypot(p.x-W.x,p.z-W.z)<34){p.got=1;p.m.visible=false;S.pt=Date.now()-W.pt.filter(q=>!q.got).length*15e3;const n=2+Math.floor(S.gl/2);S.p+=n;save();pills();api.fx('coin');A.word(p.x,30,p.z,'+'+n,'#ffc0d8',18)}}}
const flies=()=>{for(const h of W.fly){const p=h.userData.p,t=A.t*.4+p[3];h.position.set(p[0]+Math.sin(t)*40,p[1]+Math.sin(t*1.7)*12,p[2]+Math.cos(t*.8)*40);h.material.opacity=.35+Math.sin(t*3)*.3}};
function roll(gi){ // who is visiting: rarer with a better lantern, and after perfect study at the stone
  const pool=SP.filter(s=>s.gl==gi),lk=1+S.gear.lamp*.2+(W?.lure||0),w=pool.map(s=>[58,30,9*lk,(S.shr[gi]>=LEG?1.6:0)*lk][s.r]);let q=R()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++)if((q-=w[i])<0)return pool[i];return pool[0];
}
function glade(gi,keepPos){
  A.close();mode='walk';S.gl=gi;const pos=keepPos?[W.x,W.z]:[0,60],lure=keepPos?W.lure:0;const old=keepPos?W.vis:null;W={x:pos[0],z:pos[1],to:null,ang:3.14,ph:0,vis:[],lure};land(gi);
  const s=A.scene;fox=K.heroRig();fox.root.scale.setScalar(.82);W.fx=K.grp([0,0,0],fox.root);s.add(W.fx);W.lamp=K.halo('#ffd890',130,.2);W.lamp.material.depthTest=false;s.add(W.lamp);
  // the study stone, the way on, and visitors
  const k=K.kit().add('d','#b8b4a8',[0,3,0],[26,4,26],[0,0,0],0,.9).add('b','#a8a498',[0,30,0],[15,28,6],[-.06,0,0],0,.85).add('h','#a8a498',[0,56,-1],[15,10,6],[-.06,0,0],0,.85).add('o','#ffe08a',[0,38,6.5],[8,8,6],[-.06,0,0],0,.3,1.6).add('x','#fff6d0',[0,38,7],[3,5,2],[0,0,0],0,.2,2.2);for(const i of[-1,1])k.add('t','#8a8678',[i*20,8,10],[4,6,4]).add('k','#ff9a3c',[i*20,19,10],[3,6,3],[0,0,0],0,.4,2.4);const st=K.grp([190,W.hgt(190,-170),-170],k.mesh());st.rotation.y=-.75;s.add(st);W.block.push([190,-170,27]);
  W.spots=[{k:'stone',x:190,z:-170,r:62,n:'Study stone',h:88}];
  const sh=()=>{for(let i=0;i<60;i++){const q=R()*6.283,d=130+R()*250,x=Math.sin(q)*d,z=Math.cos(q)*d;if(!W.block.some(b=>Math.hypot(x-b[0],z-b[1])<b[2]+24)&&Math.hypot(x-W.x,z-W.z)>110&&!W.vis.some(v=>Math.hypot(x-v.x,z-v.z)<90))return[x,z]}return[-60,-240]};W.free=sh;
  for(let i=0;i<4+Math.min(4,S.gear.boots);i++)visitor();shade();scatter();save();bar();pills();cam(1);api.music(['market','wood','harbour','hearth','scholars','star','scholars','arts'][gi]);
}
function visitor(sp){const s=sp||roll(S.gl),[x,z]=W.free(),gold=R()<.03+S.gear.lamp*.006?1:0,m=critter(s,0,gold,0,1),h=K.halo(gold?'#ffd860':RAR[s.r][1],s.r>1||gold?110:70,s.r>1||gold?.7:.3);h.material.depthTest=false;A.scene.add(m.root,h);W.vis.push({s,x,z,hx:x,hz:z,m,h,gold,t:R()*9,a:R()*6,go:0,lv:Math.max(1,Math.round(2+S.gl*4.4+R()*3+s.r))})}
function shade(){const[x,z]=W.free(),s=pick(SP.filter(q=>q.gl==S.gl&&q.r<3)),m=critter(s,1,0,1,0),h=K.halo('#8a3ad8',130,.6);h.material.depthTest=false;A.scene.add(m.root,h);W.vis.push({s,x,z,hx:x,hz:z,m,h,shade:1,t:0,a:0,go:0})}
function cam(k=.12){const y=S.gl==5?0:0;C.x??=W.x;C.z??=W.z;if(k==1){C.x=W.x;C.z=W.z}C.x+=(W.x-C.x)*k;C.z+=(W.z-C.z)*k;const d=C.d*(A.W<A.H?1:.82);A.cam.position.set(C.x,d*.68,C.z+d*.8);A.cam.lookAt(C.x,26,C.z-26);A.sunAt(C.x,C.z,400)}
const pills=()=>A.top(`<div class="ap"><span>${petal()}${S.p}</span></div>${mode=='walk'?`<button class="agoal" data-a="map"><b>${GL[S.gl][0]}</b></button>`:''}`);
const ic=p=>`<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function bar(near){
  const act=near?.k=='stone'?['study','Study here']:near?.shade?['duel','Light duel']:near?['meet','Say hello']:null;const h=(act?`<button data-a="${act[0]}" class="hot" style="flex:1 0 100%;max-width:none;min-height:58px;font-size:18px">${act[1]}${near.s&&!near.shade?` to ${S.seen[near.s.id]?near.s.n:'the shy one'}`:''}</button>`:'')+`<button data-a="team">${ic('<circle cx="9" cy="10" r="4"/><circle cx="19" cy="10" r="4"/><path d="M3 23c1-5 11-5 12 0M15 20c2-3 9-2 10 3"/>')}Team</button><button data-a="book">${ic('<path d="M5 4h14a4 4 0 0 1 4 4v16H9a4 4 0 0 1-4-4zM10 10h8M10 15h6"/>')}Almanac</button><button data-a="gear">${ic('<path d="M9 9V7a5 5 0 0 1 10 0v2M6 9h16l-1 14H7zM14 13v5"/>')}Gear</button><button data-a="map">${ic('<path d="m3 7 7-3 8 3 7-3v17l-7 3-8-3-7 3zM10 4v17M18 7v17"/>')}Map</button>`;if(W.bh!=h){W.bh=h;A.bar(h)}
}

/* ---------- earning trust ---------- */
const woo=s=>10+S.gl*3+s.r*4; // petals for each bit of trust
function meet(v){
  const s=v.s,first=!S.own[s.id],n=RAR[s.r][2]+(v.gold?1:0);S.seen[s.id]=1;save();W.meet=v;
  let bell=0;const total=n;
  A.sheet(`<div class="ahd"><img alt="" src="${face(s.id,0,v.gold)}"><div><h2>${v.gold?'Golden ':''}${s.n}</h2><p>${tagM(s.mood)} ${tagR(s.r)}</p><p>${esc(s.line)}</p></div></div><p style="margin-top:12px">It's watching you from a safe distance. Get <b>${n==1?'one':n} right</b> to earn its trust. Two misses and it slips away. Or win it over slowly with petals.</p>${first?'':`<p class="small">You already know one, so this one will help yours grow.</p>`}<button class="big" data-a="hello" style="width:100%;margin-top:14px">Answer for its trust, free</button><button class="plain" data-a="treats" style="width:100%;margin-top:10px" ${S.p<n*woo(s)?'disabled':''}>Offer ${n*woo(s)} petals</button><p class="small">You have ${S.p} petals. Duels and friends bring more, and so do the ones that drift by.</p>`,k=>{if(k=='treats'&&S.p>=n*woo(s)){S.p-=n*woo(s);save();pills();v.m.happy=1;A.close();return join(v)}if(k!='hello')return;
    let got=0,bad=0;const go=()=>A.ask({n:1,title:`${s.n}${n>1?`: ${got} of ${n} trust`:''}${bad?', one more miss and it goes':''}`,end:'Go on',each:(ok,st,r)=>{if(ok){got++;if(R()<S.gear.bell*.12&&got<n){got++;bell=1;return'Your trust bell rings, so that counts twice.'}v.m.happy=1;return got>=n?'It comes right up to you.':'It takes a step closer.'}bad++;return bad>1?'It bolts into the grass.':'It flinches, but it stays.'},done:(r,left)=>{if(left){W.meet=null;return}if(got>=n)return join(v);if(bad>1){W.meet=null;flee(v);A.toast(`${s.n} slipped away. Another will visit soon.`);return}go()}});go()});
}
function flee(v){v.gone=.01;api.fx('throw')}
function join(v){
  const s=v.s,o=S.own[s.id],xp=20+v.lv*5;let msg;W.meet=null;S.wins=(S.wins||0)+0;A.puff(v.x,30,v.z,30,v.gold?'#ffd860':'#fff0b0',120,6);api.fx(s.r>1||v.gold?'win':'level');api.gain(5+s.r*5);
  if(!o){S.own[s.id]={lv:v.lv,xp:0,n:1,...(v.gold?{gold:1}:{})};if(S.team.length<3)S.team.push(s.id);msg=`${v.gold?'A golden '+s.n:s.n} is your friend now${S.team.includes(s.id)?', and joined your team':''}.`}else{o.n++;if(v.gold)o.gold=1;const was=stage(o.lv),up=feed(s.id,xp*1.6);msg=`Your ${s.n} learned a lot from its friend.${up?` It grew to level ${o.lv}.`:''}${stage(o.lv)>was?' It blossomed!':''}`}
  bumpPath(2);const p=8+s.r*12+(v.gold?40:0);S.p+=p;save();pills();v.gone=.01;setTimeout(()=>{if(W&&mode=='walk'&&A.running){W.lure=Math.max(0,W.lure-.5);visitor()}},9000);
  A.sheet(`<div class="amid"><img alt="" src="${faceOf(s.id)}" style="width:190px;height:190px"><h2>${msg}</h2><p>${tagM(s.mood)} ${tagR(s.r)} Level ${S.own[s.id].lv}</p><p>You also found ${p} petals.</p><button class="big" data-a="close" style="width:100%;margin-top:14px">Wonderful</button></div>`);
}
const bumpPath=n=>{const g=S.gl,a=S.shr[g]||0;S.shr[g]=a+n;if(a<WAKE&&a+n>=WAKE&&g==S.open&&g<7)setTimeout(()=>A.running&&A.toast(`The path to ${GL[g+1][0]} is waking up. Look at the map!`,2600),900)}; // friends, duels and answers all wake the next path
const WAKE=6, LEG=12; // right answers at a study stone before the next path wakes, and before a legend may visit
function study(){ // every right answer pays at once, and may bring somebody out of the grass
  const gi=S.gl;A.ask({free:1,title:'The study stone',each:(ok,st,r)=>{if(!ok)return'';const n=Math.round((6+gi*2)*api.mult(st)*(r.fast?1.5:1));S.p+=n;S.shr[gi]=(S.shr[gi]||0)+1;for(const id of S.team)feed(id,3+gi*2);let t=`${petal(20)} ${n} petals`;const live=W.vis.filter(v=>!v.gone).length;
    if(st%3==0||r.fast&&R()<.4){const l=SP.filter(s=>s.gl==gi&&(s.r==2||s.r==3&&S.shr[gi]>=LEG&&R()<.35));visitor(pick(l));t+='. Something rare is stirring nearby!';api.fx('lamp')}else if(R()<.45&&live<11){visitor();t+='. Somebody new wandered in'}
    if(S.shr[gi]==WAKE&&gi==S.open&&gi<7)t+=`. The path to ${GL[gi+1][0]} is waking up. Look at the map!`;save();pills();return t}});
}

/* ---------- light duels ---------- */
let D=null;const view=()=>{const p=A.W<A.H;A.cam.position.set(0,p?250:170,p?455:330);A.cam.lookAt(0,p?-14:6,p?26:0)};
function duel(kind,lvl,back){
  A.close();mode='duel';const gi=S.gl,team=S.team.filter(i=>S.own[i]).slice(0,3),pool=SP.filter(s=>s.gl==gi&&s.r<3),n=kind=='gate'?3:Math.min(3,team.length,1+Math.floor(gi/2+R()*1.3));W={...W,x0:W.x,z0:W.z};land(gi,1);D={kind,back,q:0,spark:0,round:0,busy:0,me:[],em:[],proj:[]};
  const add=(l,s,lv,i,m,foe,gold)=>{const st=stat(s,lv,gold),k=foe?(kind=='gate'?1.05:.82):1+S.gear.satchel*.08,mm=critter(s,foe?kind=='gate'?1:0:stage(lv),gold,foe,!foe||n<2),x=(i-(m-1)/2)*46+(foe?14:-14)*(m<3),z=(foe?-74:58)+(i%2&&m>2?(foe?-26:18):0);mm.root.position.set(x,0,z);mm.root.rotation.y=foe?-.25:2.55;A.scene.add(mm.root);l.push({s,lv,m:mm,foe,x:mm.root.position.x,z,hp:Math.round(st.hp*k),max:Math.round(st.hp*k),pow:st.pow*(foe?.8:1),act:0,hurt:0,sh:0,st:0,done:0,i})};
  team.forEach((id,i)=>add(D.me,BY[id],S.own[id].lv,i,team.length,0,S.own[id].gold));const base=lvl??Math.max(1,Math.round(2+gi*4.4+R()*2));for(let i=0;i<n;i++)add(D.em,pick(pool),base+(kind=='gate'?2:0),i,n,1);plan();
  view();api.music('boss');A.toast(kind=='gate'?`The shades guard the path to ${GL[gi+1][0]}.`:'The shades want your light!');dtop();turn();
}
const alive=l=>l.filter(c=>c.hp>0);
function plan(){for(const e of alive(D.em)){const r=R();e.plan=r<.2&&D.round?'big':r<.34?'all':'hit';e.at=pick(alive(D.me))}}
function dtop(){A.top(`<div class="ap"><span>Round ${D.round||1}</span></div><div class="ap"><span>${Array.from({length:8},(_,i)=>`<em class="spk ${i<D.spark?'on':''}"></em>`).join('')}</span></div>`)}
function turn(){ // four sparks a round. One question, if you like, brings more
  D.round++;D.sel=null;D.asked=0;for(const c of[...D.me,...D.em]){c.done=0}for(const c of D.me)c.sh=0;D.spark=Math.min(8,D.spark+4);
  setTimeout(()=>{if(!D||!A.running)return;dtop();D.sel=alive(D.me)[0];moves()},D.round==1?900:300);
}
function extra(){if(D.asked)return;A.ask({n:1,title:'One right answer for extra sparks',end:'Back to the duel',each:(ok,st,r)=>{D.asked=1;D.run=ok?(D.run||0)+1:0;if(!ok)return'';const n=2+(r.fast?1:0)+(D.run>2?1:0);D.spark=Math.min(8,D.spark+n);dtop();return`${n} extra sparks`},done:()=>moves()})}
function moves(){
  const c=D.sel;if(!c||c.hp<=0){D.sel=alive(D.me).find(x=>!x.done);if(!D.sel)return foes();return moves()}const left=alive(D.me).filter(x=>!x.done);
  A.bar(`<p class="abn"><b>${c.s.n}</b>: pick a move, or tap another friend.</p><button data-a="mv" data-v="nudge"><b>Nudge</b><small>Free</small></button><button data-a="mv" data-v="hit" style="background:${K.mixc(MOOD[c.s.mood][1],'#ffffff',.55)}" ${D.spark<2?'disabled':''}><b>${HIT[c.s.mood]}</b><small>2 sparks</small></button><button data-a="mv" data-v="gift" class="hot" ${D.spark<4?'disabled':''}><b>${GIFT[c.s.gift][0]}</b><small>4 sparks</small></button>${D.asked||D.spark>7?'':`<button data-a="xsp" class="fin w">Answer one for extra sparks</button>`}<button data-a="endt" class="fin w">End my turn${left.length>1?` (${left.length} can still act)`:''}</button>`);
}
function dmg(a,t,k){const m=beats(a.s.mood,t.s.mood);let n=a.pow*k*m*(.92+R()*.16);if(t.sh)n*=.4;n=Math.max(1,Math.round(n));t.hp=Math.max(0,t.hp-n);t.hurt=.35;api.fx(m>1?'slam':'throw');A.word(t.x,t.m.h+10,t.z,(m>1?'Strong! ':m<1?'Weak ':'')+n,t.foe?'#ffe08a':'#ffb0a0',m>1?22:17);A.puff(t.x,24,t.z,m>1?22:12,MOOD[a.s.mood][1],110,5);if(!t.hp){A.puff(t.x,20,t.z,26,t.foe?'#b48aff':'#fff0d0',120,7);t.fall=.01;if(D.tg==t)D.tg=null}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function act(c,k){
  if(D.busy)return;const co={nudge:0,hit:2,gift:4}[k];if(D.spark<co||c.done)return;D.busy=1;D.spark-=co;c.done=1;dtop();A.bar('');const t=D.tg&&D.tg.hp>0?D.tg:alive(D.em).sort((a,b)=>beats(c.s.mood,b.s.mood)-beats(c.s.mood,a.s.mood)||a.hp-b.hp)[0],g=c.s.gift;c.act=.01;await wait(330);if(!D)return;
  if(k=='nudge')dmg(c,t,.5);if(k=='hit')dmg(c,t,1.25);
  if(k=='gift'){api.fx('magic');if(g=='heal')for(const m of alive(D.me)){const n=Math.round(c.pow*1.7+m.max*.12);m.hp=Math.min(m.max,m.hp+n);A.word(m.x,m.m.h+8,m.z,'+'+n,'#a8f0b8',18);A.puff(m.x,20,m.z,14,'#8fe0a8',80,5)}if(g=='guard')for(const m of alive(D.me)){m.sh=1;A.puff(m.x,24,m.z,14,'#a8d8ff',70,5);A.word(m.x,m.m.h+8,m.z,'Shielded','#cfe8ff',16)}if(g=='burst')dmg(c,t,2.7);if(g=='sweep')for(const e of alive(D.em))dmg(c,e,1.35);if(g=='stun'){dmg(c,t,1.5);if(t.hp>0){t.st=1;A.word(t.x,t.m.h+26,t.z,'Asleep','#d8c8ff',18)}}}
  await wait(480);if(!D)return;D.busy=0;if(!alive(D.em).length)return over(true);const n=alive(D.me).find(x=>!x.done);if(!n)return foes();D.sel=n;moves();
}
async function foes(){
  if(D.busy)return;D.busy=1;D.sel=null;A.bar('<p class="abn">The shades take their turn.</p>');await wait(350);
  for(const e of alive(D.em)){if(!D)return;if(e.st){e.st=0;A.word(e.x,e.m.h+10,e.z,'Zzz','#d8c8ff',20);await wait(420);continue}const me=alive(D.me);if(!me.length)break;e.act=.01;await wait(330);if(!D)return;if(e.plan=='all')for(const m of alive(D.me))dmg(e,m,.6);else dmg(e,e.at?.hp>0?e.at:pick(me),e.plan=='big'?1.8:1);await wait(430)}
  if(!D)return;D.busy=0;if(!alive(D.me).length)return over(false);plan();turn();
}
function over(win){
  const d=D,gi=S.gl;D.busy=1;A.bar('');api.fx(win?'win':'no');const xp=win?Math.round(d.em.reduce((n,e)=>n+9+e.lv*4.2,0)*(d.kind=='gate'?1.5:1)):6+gi*3,p=win?Math.round((14+gi*8)*d.em.length*(d.kind=='gate'?2:1)):0,ups=[];
  setTimeout(()=>{if(D!=d||!A.running)return;if(win)S.wins++;S.p+=p;for(const id of S.team){const o=S.own[id],st=stage(o.lv),u=feed(id,xp);if(u)ups.push([id,o.lv,stage(o.lv)>st])}let open='';if(win&&d.kind=='gate'&&S.open==gi&&gi<7){S.open=gi+1;open=`<p style="font-weight:800">The path to ${GL[gi+1][0]} is open!</p>`}save();if(win)api.gain(15);
    A.sheet(`<div class="amid"><h2>${win?'The light wins':'Your team needs a rest'}</h2>${win?`<p>${petal(20)} ${p} petals, and ${xp} experience for each friend.</p>`:'<p>They will be fine by morning. Give your friends treats, or bring ones whose moods are strong against theirs.</p>'}${open}${ups.map(([id,l,b])=>`<div class="aun"><img alt="" src="${faceOf(id)}"><span style="text-align:left"><b>${BY[id].n} is level ${l}</b><small>${b?'It blossomed into a new form!':'Stronger and a bit prouder.'}</small></span></div>`).join('')}<button class="big" data-a="home" style="width:100%;margin-top:16px">Back to the glade</button></div>`,k=>{if(k=='home')home()})},1100);
}
const home=()=>{D=null;A.close();const x=W.x0,z=W.z0;W=null;C.x=C.z=undefined;glade(S.gl);if(x!=null){W.x=x*.6;W.z=z*.6;cam(1)}};

/* ---------- books and bags ---------- */
function team(){
  const own=Object.keys(S.own).sort((a,b)=>S.own[b].lv-S.own[a].lv);A.sheet(`<h2>Your team</h2><p>Three friends walk with you. Tap one below to swap it in or out.</p><div class="wt">${[0,1,2].map(i=>{const id=S.team[i];return id?`<button data-a="one" data-v="${id}"><img alt="" src="${faceOf(id)}"><b>${BY[id].n}</b><small>Level ${S.own[id].lv}</small></button>`:'<div>Empty</div>'}).join('')}</div><h3>Everyone you know</h3><div class="wg">${own.map(id=>`<button data-a="one" data-v="${id}" class="${S.team.includes(id)?'on':''}"><img alt="" src="${faceOf(id)}"><b>${BY[id].n}</b><small>Level ${S.own[id].lv}</small></button>`).join('')}</div>`);
}
function one(id){
  const s=BY[id],o=S.own[id],q=stat(s,o.lv,o.gold),inT=S.team.includes(id),st=stage(o.lv),tc=20+o.lv*4,i=RING.indexOf(s.mood);
  A.sheet(`<div class="ahd"><img alt="" src="${faceOf(id)}"><div><h2>${o.gold?'Golden ':''}${s.n}</h2><p>${tagM(s.mood)} ${tagR(s.r)}</p><p><b>Level ${o.lv}</b></p><div class="track" style="height:9px"><i style="width:${o.lv>39?100:o.xp/need(o.lv)*100}%"></i></div></div></div><p>${esc(s.line)}</p><div class="acmp"><div><b>${q.hp} health</b>${q.pow} glow</div><div><b>${GIFT[s.gift][0]}</b>${GIFT[s.gift][1]}</div></div><p class="small">Strong against ${MOOD[RING[(i+1)%6]][0].toLowerCase()} ones. Careful around ${MOOD[RING[(i+5)%6]][0].toLowerCase()} ones. ${st<2?`Blossoms at level ${st?24:12}.`:'Fully blossomed.'}</p>
  <button class="big" data-a="swap" data-v="${id}" style="width:100%;margin-top:12px" ${inT&&S.team.length<2?'disabled':''}>${inT?'Rest at home':S.team.length>2?'Bring along, in place of '+BY[S.team[2]].n:'Bring along'}</button><button class="plain" data-a="lesson" data-v="${id}" style="width:100%;margin-top:10px">Study together to help it grow</button><button class="plain" data-a="treat" data-v="${id}" style="width:100%;margin-top:10px" ${S.p<tc||o.lv>39?'disabled':''}>Give a treat: ${tc} petals</button><button class="plain" data-a="team" style="width:100%;margin-top:10px">Back</button>`);
}
const almanac=()=>A.sheet(`<h2>Almanac</h2><p>${Object.keys(S.own).length} of ${SP.length} are your friends.</p>${GL.map((g,i)=>`<h3>${i<=S.open?g[0]:'Somewhere further on'}</h3><div class="wg">${SP.filter(s=>s.gl==i).map(s=>S.own[s.id]?`<button data-a="one" data-v="${s.id}"><img alt="" src="${faceOf(s.id)}"><b>${s.n}</b><small>${RAR[s.r][0]}</small></button>`:`<div class="un"><img alt="" src="${face(s.id)}" style="filter:brightness(0) opacity(${i<=S.open?.4:.16})"><b>${S.seen[s.id]?s.n:'?'}</b><small>${RAR[s.r][0]}</small></div>`).join('')}</div>`).join('')}`);
const gear=()=>A.sheet(`<h2>Gear</h2><p>You have <b>${S.p} petals</b>. Light duels, new friends and the study stone bring more.</p>${Object.entries(GEAR).map(([k,g])=>{const l=S.gear[k],c=gearCost(l);return`<div class="aco" style="grid-template-columns:1fr auto"><span><b>${g[0]}${l?` ${l}`:''}</b><small>${l?g[1](l):'Plain, for now.'}</small>${l<6?`<small style="color:#1c6a34;font-weight:800">Next: ${g[1](l+1)}</small>`:''}</span>${l<6?`<button class="big" data-a="buyg" data-v="${k}" style="padding:8px 14px;font-size:16px;min-height:48px" ${S.p<c?'disabled':''}>${c}</button>`:'<b>Finest</b>'}</div>`}).join('')}`);
const map=()=>A.sheet(`<h2>Where to?</h2>${GL.map((g,i)=>{const ok=i<=S.open,next=i==S.open+1,rd=next&&(S.shr[S.open]||0)>=WAKE,h=SP.filter(s=>s.gl==i),n=h.filter(s=>S.own[s.id]).length;return`<button class="aco" data-a="${ok?'go':'gate'}" data-v="${i}" ${ok||rd?'':'disabled'} style="grid-template-columns:52px 1fr auto"><span style="width:52px;height:52px;border-radius:15px;background:linear-gradient(${g[4][0]},${g[4][1]} 55%,${g[3][0]} 56%)"></span><span><b>${ok||next?g[0]:'Unknown path'}</b><small>${ok?g[1]:rd?'The shades are blocking the path. Win a light duel to open it.':next?`Make friends, win duels or answer at the stone in ${GL[S.open][0]} first (${Math.min(WAKE,S.shr[S.open]||0)} of ${WAKE}).`:'Further on.'}</small></span><b>${ok?`${n}/${h.length}`:rd?'Duel':''}</b></button>`}).join('')}`);

return{waits:false,
 start(a){A=a;K=a.K;S=api.load(fresh);S.team=S.team.filter(i=>BY[i]&&S.own[i]);if(!S.team.length)S.team=[Object.keys(S.own)[0]];C.x=C.z=undefined;W=null;glade(Math.min(S.gl,S.open));if(!S.hi){S.hi=1;save();A.sheet(`<div class="amid"><img alt="" src="${faceOf('tuf')}" style="width:170px;height:170px"><h2>This is Tufflo</h2><p>It followed your lantern home. There are more shy creatures out here, and they are waiting to be won over.</p><p>Tap the ground to walk. Go up to a creature to say hello, or answer at the glowing stone to bring rare ones.</p><button class="big" data-a="close" style="width:100%;margin-top:14px">Let's go</button></div>`)}},
 stop(){D=null;save();api.music(null)},resize(){if(!A?.cam)return;if(mode=='walk'&&W)cam(1);if(mode=='duel'){view()}},
 tick(dt){if(!W)return;flies();
  if(mode=='walk'){const sheet=!document.getElementById('asheet').hidden,sp=118*(1+S.gear.boots*.12);let mv=false;if(W.to&&!sheet){let dx=W.to[0]-W.x,dz=W.to[1]-W.z,d=Math.hypot(dx,dz);if(d<5)W.to=null;else{mv=true;dx/=d;dz/=d;for(const b of W.block){const ex=W.x-b[0],ez=W.z-b[1],q=Math.hypot(ex,ez),r=b[2]+13;if(q<r+6){const o=dx*-ez/q+dz*ex/q,sg=o>=0?1:-1,k=clamp((r+6-q)/8,0,1);dx+=ex/q*k+(-ez/q)*sg*k;dz+=ez/q*k+(ex/q)*sg*k}}const n=Math.hypot(dx,dz)||1;W.x+=dx/n*sp*dt;W.z+=dz/n*sp*dt;for(const b of W.block){const ex=W.x-b[0],ez=W.z-b[1],q=Math.hypot(ex,ez),r=b[2]+11;if(q<r){W.x=b[0]+ex/q*r;W.z=b[1]+ez/q*r}}W.z=Math.min(W.z,330);const e=Math.hypot(W.x,W.z);if(e>440){W.x*=440/e;W.z*=440/e;W.to=null}const a=Math.atan2(dx,dz);W.ang+=Math.atan2(Math.sin(a-W.ang),Math.cos(a-W.ang))*Math.min(1,dt*10);W.ph+=sp*dt*.075;if(W.last&&Math.hypot(W.x-W.last[0],W.z-W.last[1])<sp*dt*.15){W.stk=(W.stk||0)+dt;if(W.stk>.7)W.to=null,W.stk=0}else W.stk=0;W.last=[W.x,W.z]}}
   gather();W.fx.position.set(W.x,W.hgt(W.x,W.z)-1,W.z);W.fx.rotation.y=W.ang;fox.pose({t:A.t,mv,ph:W.ph,k:.38});W.lamp.position.set(W.x,40,W.z);
   let near=null,nd=66;for(const v of W.vis){v.t+=dt;const d=Math.hypot(v.x-W.x,v.z-W.z);let m=false;if(v.gone){v.gone+=dt;const a=Math.atan2(v.x-W.x,v.z-W.z);v.a=a;v.x+=Math.sin(a)*190*dt;v.z+=Math.cos(a)*190*dt;m=true;v.m.root.scale.setScalar(v.m.base*Math.max(.01,1-v.gone))}else if(W.meet==v||d<72){v.a+=Math.atan2(Math.sin(Math.atan2(W.x-v.x,W.z-v.z)-v.a),Math.cos(Math.atan2(W.x-v.x,W.z-v.z)-v.a))*Math.min(1,dt*6)}else{v.go-=dt;if(v.go<0){v.go=2+R()*4;const q=R()*6.283;v.tx=v.hx+Math.sin(q)*46;v.tz=v.hz+Math.cos(q)*46;v.rest=R()<.45}if(!v.rest&&v.tx!=null){const q=Math.atan2(v.tx-v.x,v.tz-v.z);if(Math.hypot(v.tx-v.x,v.tz-v.z)>4){v.a+=Math.atan2(Math.sin(q-v.a),Math.cos(q-v.a))*Math.min(1,dt*5);v.x+=Math.sin(v.a)*26*dt;v.z+=Math.cos(v.a)*26*dt;m=true}}}
    v.m.root.position.set(v.x,W.hgt(v.x,v.z)-1,v.z);v.m.root.rotation.y=v.a;v.m.tick(v.t,{mv:m,fly:m});v.h.position.set(v.x,24,v.z);v.h.material.opacity=(v.shade?.5:v.s.r>1||v.gold?.6:.25)*(.8+Math.sin(v.t*3)*.2)*(v.gone?Math.max(0,1-v.gone):1);if(!v.gone&&d<nd){nd=d;near=v}}
   for(const v of W.vis.filter(v=>v.gone>1))A.scene.remove(v.m.root,v.h);W.vis=W.vis.filter(v=>!(v.gone>1));for(const p of W.spots){const d=Math.hypot(p.x-W.x,p.z-W.z);if(d<p.r&&!near)near=p}W.near=near;if(!sheet)bar(near);cam(Math.min(1,dt*4))}
  if(mode=='duel'&&D){for(const c of[...D.me,...D.em]){if(c.act>0){c.act+=dt*2.6;if(c.act>=1)c.act=0}c.hurt-=dt;const k=c.act>0?Math.sin(c.act*3.14):0;c.m.root.position.z=c.z+(c.foe?1:-1)*k*46;if(c.fall){c.fall=Math.min(1,c.fall+dt*1.6);c.m.root.scale.setScalar(c.m.base*Math.max(.001,1-c.fall))}c.m.tick(A.t+c.i,{act:c.act||0,hurt:c.hurt>0,sad:c.hp<c.max*.3})}}},
 draw(c){
  if(mode=='walk'&&W){const lab=(x,y,z,t,col)=>{const p=A.project(x,y,z);if(!p[2])return;c.font='800 14px Nunito,system-ui,sans-serif';c.textAlign='center';const w=c.measureText(t).width+18;c.fillStyle='#12283ad9';c.beginPath();c.roundRect(p[0]-w/2,p[1]-13,w,25,12);c.fill();c.fillStyle=col;c.fillText(t,p[0],p[1]+5)};for(const p of W.spots)lab(p.x,p.h,p.z,p.n,'#ffe08a');for(const v of W.vis)if(!v.gone&&(v==W.near||v.s.r>1||v.gold||v.shade))lab(v.x,v.m.h+14,v.z,v.shade?'Shade':S.seen[v.s.id]?v.s.n:'?',v.shade?'#d8a8ff':v.gold?'#ffd860':['#fff','#a8d8ff','#dcc0ff','#ffd07a'][v.s.r]);if(W.to){const p=A.project(W.to[0],2,W.to[1]);c.strokeStyle='#fff6d0';c.lineWidth=3;c.globalAlpha=.8;c.beginPath();c.ellipse(p[0],p[1],11+Math.sin(A.t*6)*2,7,0,0,7);c.stroke();c.globalAlpha=1}return}
  if(!D)return;for(const u of[...D.me,...D.em]){if(u.hp<=0)continue;const p=A.project(u.x,u.m.h+16,u.z),w=62;c.fillStyle='#12283ae0';c.beginPath();c.roundRect(p[0]-w/2-3,p[1]-22,w+6,27,9);c.fill();c.font='800 12px Nunito,system-ui,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(`${u.s.n}`,p[0],p[1]-10,w);c.fillStyle='#ffffff30';c.fillRect(p[0]-w/2+2,p[1]-5,w-4,6);c.fillStyle=u.foe?'#c98aff':'#7fd06a';c.fillRect(p[0]-w/2+2,p[1]-5,(w-4)*u.hp/u.max,6);c.fillStyle=MOOD[u.s.mood][1];c.beginPath();c.arc(p[0]-w/2-3,p[1]-20,6,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();if(u.sh){c.fillStyle='#a8d8ff';c.fillRect(p[0]-w/2+2,p[1]+3,w-4,2)}
   if(u.foe&&u.plan){c.font='800 12px Nunito,system-ui,sans-serif';c.fillStyle=u.plan=='big'?'#ff9a8a':'#e8d8ff';c.strokeStyle='#12283a';c.lineWidth=3;const t=u.st?'Asleep':u.plan=='big'?'Charging!':u.plan=='all'?'Hits everyone':'';if(t){c.strokeText(t,p[0],p[1]-28);c.fillText(t,p[0],p[1]-28)}}
   if(u==D.sel||u==D.tg){const q=A.project(u.x,1,u.z);c.strokeStyle=u.foe?'#ff8a7a':'#ffe08a';c.lineWidth=4;c.beginPath();c.ellipse(q[0],q[1],36,15,0,0,7);c.stroke()}}},
 tap(x,y){if(mode=='walk'){if(!document.getElementById('asheet').hidden)return;let hit=null,bd=52;for(const v of W.vis){if(v.gone)continue;const p=A.project(v.x,20,v.z),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;hit=v}}const sp=W.spots.find(p=>{const q=A.project(p.x,34,p.z);return Math.hypot(q[0]-x,q[1]-y)<56});if(hit&&hit==W.near)return hit.shade?duel('wild'):meet(hit);if(!hit&&sp&&sp==W.near)return study();const t=hit||sp;if(t){const a=Math.atan2(W.x-t.x,W.z-t.z),r=t.r?46:40;W.to=[t.x+Math.sin(a)*r,t.z+Math.cos(a)*r];return}const g=A.ground(x,y);if(g){const d=Math.hypot(...g),k=d>430?430/d:1;W.to=[g[0]*k,g[1]*k]}return}
  if(D&&!D.busy&&!A.asking()){let b=null,bd=60;for(const u of[...alive(D.me),...alive(D.em)]){const p=A.project(u.x,22,u.z),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;b=u}}if(!b)return;api.fx('tap');if(b.foe)D.tg=b;else if(!b.done){D.sel=b;moves()}}},
 drag(dx,dy,ph,x,y){if(mode=='walk'&&ph=='move'&&document.getElementById('asheet').hidden){const g=A.ground(x,y);if(g){const d=Math.hypot(...g),k=d>430?430/d:1;W.to=[g[0]*k,g[1]*k]}}},pinch(f){C.d=clamp(C.d*f,360,820)},
 closed(){if(W)W.meet=null},
 panel(k,v){if(mode=='duel'){if(k=='mv'&&D.sel)act(D.sel,v);if(k=='endt'&&!D.busy)foes();if(k=='home')home();return}
  if(k=='xsp'&&D)extra();if(k=='study')study();if(k=='meet'&&W.near?.s)meet(W.near);if(k=='duel')duel('wild');if(k=='team')team();if(k=='book')almanac();if(k=='gear')gear();if(k=='map')map();if(k=='one')one(v);
  if(k=='swap'){const i=S.team.indexOf(v);if(i>=0)S.team.splice(i,1);else if(S.team.length>2)S.team[2]=v;else S.team.push(v);save();team()}
  if(k=='treat'){const o=S.own[v],c=20+o.lv*4;if(S.p>=c){S.p-=c;feed(v,Math.round(need(o.lv)*.6));save();api.fx('level');pills();one(v)}}
  if(k=='lesson'){A.ask({free:1,title:`Studying with ${BY[v].n}`,each:(ok,st,r)=>{if(!ok)return'';const n=Math.round((9+S.own[v].lv*2.6)*api.mult(st)*(r.fast?1.5:1)),u=feed(v,n);save();return`+${n} experience${u?`. ${BY[v].n} is level ${S.own[v].lv}!`:''}`},done:()=>one(v)})}
  if(k=='buyg'){const c=gearCost(S.gear[v]);if(S.p>=c){S.p-=c;S.gear[v]++;save();api.fx('forge');pills();gear()}}
  if(k=='go'){C.x=C.z=undefined;glade(+v)}if(k=='gate'){if(S.gl!=S.open){C.x=undefined;glade(S.open)}duel('gate',Math.round(2+(S.open+1)*4.1))}},
 power(){if(mode!='walk')return'!Finish the duel first.';S.p+=40;visitor(pick(SP.filter(q=>q.gl==S.gl&&q.r>1)));save();pills();return'A rare creature has come to the glade, and you have 40 more petals.'},
 test:{get S(){return S},get W(){return W},get D(){return D},glade,duel,visitor,SP,critter,face,stat,feed,meet,join,act,foes,home,BY,beats,moves,get C(){return C}}
};
}
