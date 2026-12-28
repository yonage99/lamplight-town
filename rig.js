// Tinker Trail: build a vehicle out of parts, then drive it over hills, gaps, ponds and walls. New parts turn up along the way.
// Saves keep part letters and trail numbers, so only add to the ends of PT and ML.
function makeRig(api){
const R=Math.random,PI=Math.PI,T=10,GW=7,GH=5,GR=300,SUB=1/240,pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// letter: name, weight, what it does, and the numbers the physics uses (b floats that well, r wheel size, mu grip, pw push, th thrust)
const PT={
 s:{n:'Seat',m:1.2,b:1,line:'Your fox sits here. Everything has to join on to it.'},
 w:{n:'Wood block',m:.6,b:1.300,line:'Light and strong. Good for joining parts together.'},
 o:{n:'Wheel',m:.5,b:.3,r:6,mu:1.050,line:'Rolls along. Engines turn every wheel you have.'},
 e:{n:'Engine',m:1.400,b:.3,pw:950,line:'Turns the wheels. Two engines climb steeper hills.'},
 O:{n:'Big wheel',m:.9,b:.6,r:10,mu:1.150,line:'Rolls over bumps and goes a bit faster.'},
 S:{n:'Bouncy wheel',m:.6,b:.4,r:7.500,mu:1.100,soft:1,line:'Soaks up hard landings.'},
 r:{n:'Rocket',m:.8,b:.3,th:2500,line:'Hold Boost to fire it. Tap it on the board to turn it.'},
 u:{n:'Rocket',m:.8,b:.3,th:2500,up:1,hide:1,of:'r',line:'Hold Boost to fire it. Tap it on the board to turn it.'},
 m:{n:'Ram',m:1.200,b:.2,line:'Put it at the front to smash through brick walls.'},
 l:{n:'Float',m:.4,b:6,line:'Keeps you on top of the water.'},
 f:{n:'Fan',m:.7,b:.4,th:800,line:'Pushes you along on land, on water and in the air.'},
 W:{n:'Wing',m:.5,b:.4,line:'Lifts you when you go fast, for long jumps.'},
 G:{n:'Grip wheel',m:.8,b:.4,r:8,mu:1.900,ice:1,line:'Spikes that hold on to ice and steep hills.'},
 c:{n:'Parachute',m:.3,b:.3,line:'Opens when you fall and lets you down gently.'},
 j:{n:'Spring',m:.8,b:.2,line:'Press Jump to hop up high.'},
 b:{n:'Balloon',m:.15,b:1,up:560,line:'Pulls upwards all the time.'},
 a:{n:'Magnet',m:.6,b:.1,line:'Pulls acorns to you.'},
 E:{n:'Big engine',m:2.200,b:.2,pw:2100,line:'Twice the push of an engine.'},
 i:{n:'Iron block',m:2.200,b:.1,line:'Heavy. Put it low down to stop tipping over.'}
};
const LET=Object.keys(PT).filter(k=>!PT[k].hide),base=k=>PT[k].of||k;
const TH=[{n:'Clover hills',sky:'#7fd2f6',fog:'#c8eefa',top:['#7ed05a','#6cc24c'],side:['#c98a52','#8a5636'],tree:'round',leaf:['#5fb850','#f2a84a','#8ad060'],sun:'#fff0c8',far:'#9ad8a0'},{n:'Red canyon',sky:'#ffc48a',fog:'#ffe0b8',top:['#f0a45a','#e8944a'],side:['#d8623e','#9a3f34'],tree:'round',leaf:['#e8c04a','#6ab060','#e87a4a'],sun:'#ffe0a8',far:'#e89a78'},{n:'Blue harbour',sky:'#8ae0ec',fog:'#d0f6f4',top:['#f6dc94','#eed084'],side:['#e0a868','#a87448'],tree:'round',leaf:['#4ab87a','#7ad07a','#f0b84a'],sun:'#fff4d0',far:'#6ac0d0'},{n:'Snowy peaks',sky:'#a8ccf6',fog:'#e4f0fc',top:['#ffffff','#eaf4ff'],side:['#8aa4d8','#5a70ac'],tree:'pine',leaf:['#7ac0c8','#a0d8dc','#6aa8c0'],sun:'#ffeedd',far:'#c0d4f4'}];
/* trails. Ground, left to right: f flat, s slope (length, rise), b bumps (how many, height, length each), g gap, p pond, k step up or down, i ice on or off, W brick wall.
   Things on the way: a acorn (how high), c part crate. give: what finishing it the first time brings. ok: a build that works */
const ML=[
 {n:'First drive',th:0,par:22,say:'Reach the flag at the end of the lane.',g:[['f',170],['s',90,14],['a',14],['f',70],['s',110,-24],['f',60],['a',14],['b',3,5,60],['s',130,36],['f',60],['c',16],['s',120,-26],['a',14],['f',90],['s',140,30],['a',14],['f',60],['b',2,6,60],['s',130,-30],['f',80],['a',14],['f',170]],crate:'w',give:{O:2,w:2},ok:'......./......./..s..../.weww../.o..o..'},
 {n:'Washboard lane',th:0,par:44,say:'A lane full of bumps. Bigger wheels help.',g:[['f',160],['b',4,8,44],['a',16],['f',60],['b',5,10,42],['a',18],['s',120,40],['f',60],['b',4,9,40],['c',20],['f',60],['s',130,-40],['a',14],['b',7,10,42],['f',60],['a',14],['s',120,26],['b',4,11,46],['a',18],['f',170]],crate:'S',give:{e:1,S:2},ok:'......./......./..s..../.weww../.O..O..'},
 {n:'The long climb',th:0,par:28,say:'A steep hill. One engine may not be enough.',g:[['f',170],['s',170,70],['a',14],['f',80],['s',215,140],['a',14],['f',80],['c',18],['s',160,-60],['f',50],['s',240,160],['a',14],['f',80],['s',190,-90],['a',14],['s',150,-50],['f',170]],crate:'e',give:{r:1,w:2},ok:'......./......./..s..../.ewwe../.O..O..'},
 {n:'Mind the gap',th:1,par:20,say:'There is a gap in the road. Go fast, or fire a rocket.',g:[['f',260],['s',80,22],['a',28],['g',95],['f',200],['s',110,-20],['a',14],['f',160],['s',80,24],['a',30],['g',110],['f',130],['c',18],['f',170],['b',3,7,46],['f',160],['s',80,24],['g',95],['a',14],['f',190]],crate:'W',give:{m:1,i:1},ok:'......./......./..s..../rewwe../.O..O..'},
 {n:'Brick by brick',th:1,par:22,say:'Somebody built walls across the road. Smash through.',g:[['f',230],['W'],['f',150],['a',14],['s',120,36],['f',150],['W'],['f',80],['c',16],['a',14],['b',4,8,44],['a',16],['f',130],['W'],['f',110],['W'],['f',90],['s',140,-36],['a',14],['f',130],['W'],['f',180]],crate:'r',give:{l:2,w:2},ok:'......./......./..s..../.ewwem./.O..O..'},
 {n:'Duck pond',th:2,par:40,say:'The road runs into a pond. Can you float?',g:[['f',170],['s',70,-12],['a',14],['p',330],['a',14],['f',90],['c',18],['s',120,40],['f',60],['s',120,-40],['a',14],['p',380],['a',14],['f',80],['b',3,7,44],['p',300],['f',180]],crate:'l',give:{f:1,l:2},ok:'......./......./..s..../wewwew./lO..Ol.'},
 {n:'Harbour crossing',th:2,par:34,say:'A lot of water. Wheels hardly push there, so bring a fan.',g:[['f',150],['p',520],['a',16],['f',90],['W'],['f',100],['c',16],['p',560],['a',14],['f',90],['s',100,26],['W'],['f',60],['s',100,-26],['p',420],['a',14],['f',180]],crate:'f',give:{W:2,G:2},ok:'......./......./.fs..../wewwewm/lO..Ol.'},
 {n:'Icy pass',th:3,par:32,say:'Ice all the way up. Ordinary wheels just spin.',g:[['f',170],['i',1],['s',170,76],['a',14],['f',70],['i',0],['s',130,-40],['a',14],['f',70],['i',1],['s',200,120],['f',60],['c',18],['i',0],['s',160,-80],['a',14],['i',1],['b',4,8,46],['s',190,100],['f',60],['i',0],['a',14],['s',200,-100],['f',180]],crate:'G',give:{c:1,j:1},ok:'......./......./..s..../.ewwe../.G..G..'},
 {n:'Canyon leap',th:1,par:24,say:'Two wide gaps. Wings hold you up when you go fast.',g:[['f',280],['s',90,30],['a',36],['g',150],['f',260],['s',130,-34],['f',160],['c',18],['f',60],['s',90,34],['a',36],['g',165],['f',200],['a',14],['b',3,7,46],['f',200],['s',90,34],['a',36],['g',175],['f',220]],crate:'r',give:{b:2,e:1},ok:'......./......./.WsW.../rewwe../.O..O..'},
 {n:'Giant steps',th:3,par:32,say:'Steps too tall to roll over. Jump, or float up.',g:[['f',180],['k',26],['a',16],['f',150],['k',30],['f',150],['a',16],['k',-46],['f',150],['c',18],['k',30],['f',140],['k',28],['a',14],['f',140],['s',140,-50],['f',120],['k',32],['f',120],['a',14],['s',130,-30],['f',180]],crate:'j',give:{a:1,E:1},ok:'......./......./..s..../.ejwe../.O..O..'},
 {n:'The big drop',th:3,par:34,say:'A very long way down. Land softly, or not at all.',g:[['f',170],['s',100,24],['f',80],['a',14],['k',-235],['f',430],['a',16],['b',3,9,46],['s',190,96],['f',80],['c',18],['k',-250],['f',430],['a',14],['s',160,50],['f',90],['k',-230],['f',420],['a',14],['f',190]],crate:'c',give:{b:1,r:1},ok:'......./..c..../..s..../.ewwe../.S..S..'},
 {n:'The grand trail',th:0,par:60,say:'Hills, water, a wall and a leap, all in one trail.',g:[['f',170],['b',3,8,46],['s',160,66],['a',14],['f',100],['W'],['f',100],['s',150,-66],['p',380],['a',14],['f',240],['s',90,30],['a',32],['g',105],['f',200],['c',18],['k',-70],['f',160],['i',1],['s',190,90],['f',60],['i',0],['a',14],['s',160,-70],['f',120],['W'],['p',300],['b',4,9,44],['f',200]],crate:'E',give:{i:1,a:1,O:2},ok:'......./......./.fs..../rewwEwm/lG..Gl.'}
];
let A,K,S,GE,F={},G=null,view='',cur='w',mi=0,D='',car=null;
const EMPTY=Array(GH).fill('.'.repeat(GW)).join('/');
const fresh=()=>({v:1,at:0,inv:{s:1,w:6,o:4,e:1},st:{},cr:{},op:{},best:{},d:{}}),save=()=>{S.at=Date.now();api.save(S)};
const at=(x,y)=>D[y*(GW+1)+x],put=(x,y,c)=>{const i=y*(GW+1)+x;D=D.slice(0,i)+c+D.slice(i+1)},used=k=>[...D].filter(c=>c!='/'&&c!='.'&&base(c)==k).length,left=k=>(S.inv[k]||0)-used(k),open=i=>!i||(S.st[i-1]||0)>0||S.st[i]>0;
const nextM=()=>{const i=ML.findIndex((_,i)=>!S.st[i]);return i<0?0:i};
// only what joins on to the seat comes along
function joined(d=D){const g=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&d[y*(GW+1)+x]!='.',s=d.replace(/\//g,'').indexOf('s'),on=new Set();if(s<0)return on;const q=[[s%GW,Math.floor(s/GW)]];while(q.length){const[x,y]=q.pop(),i=x+y*GW;if(on.has(i)||!g(x,y))continue;on.add(i);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}return on}

/* ---------- the ground ---------- */
function ground(m){
  let x=-140,y=0,ice=0;const P=[[x-200,120],[x-198,0],[x,0]],o={P,ice:[],pools:[],walls:[],ac:[],cr:null,gaps:[]},to=(dx,ny)=>{x+=dx;y=ny;P.push([x,y])};x=0;P.push([0,0]);
  for(const[c,a,b,l]of m.g){
    if(c=='f')to(a,y);if(c=='s'){const y0=y,x0=x,n=Math.ceil(a/6);for(let i=1;i<=n;i++){x=x0+a*i/n;y=y0+b*(1-Math.cos(PI*i/n))/2;P.push([x,y])}}
    if(c=='b'){const x0=x,y0=y,n=a*8;for(let i=1;i<=n;i++){x=x0+a*l*i/n;P.push([x,y0+b*(1-Math.cos(2*PI*i/8))/2])}y=y0}
    if(c=='g'){const y0=y;o.gaps.push([x,x+a,y]);to(1,y0-420);to(a-2,y0-420);to(1,y0)}
    if(c=='p'){const y0=y,x0=x,n=Math.ceil(a/7);o.pools.push([x+4,x+a-4,y0-5]);for(let i=1;i<=n;i++){const k=i/n,e=Math.min(1,Math.min(k,1-k)*a/95);x=x0+a*k;P.push([x,y0-46*(1-Math.cos(PI*e))/2])}y=y0}
    if(c=='k')to(1,y+a);if(c=='i'){if(a)ice=x;else o.ice.push([ice,x])}if(c=='W')o.walls.push({x:x-4,y,h:52,up:1});if(c=='a')o.ac.push({x,y:y+a});if(c=='c')o.cr={x:x-14,y:y+a}}
  o.end=x-70;o.ey=y;P.push([x+1,y+160],[x+200,y+160]);return o}
const hAt=(P,x)=>{let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m][0]<=x?a=m:b=m}const p=P[a],q=P[b];return p[1]+(q[1]-p[1])*clamp((x-p[0])/(q[0]-p[0]||1),0,1)};
const icy=x=>G.L.ice.some(i=>x>i[0]&&x<i[1]);
// where a round thing touches the ground: the deepest place, and a second one if it faces another way
function touch(cx,cy,r){
  const P=G.L.P;let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m][0]<=cx-r-1?a=m:b=m}const out=[];
  for(let i=a;i<P.length-1&&P[i][0]<=cx+r+1;i++){const p=P[i],q=P[i+1],ex=q[0]-p[0],ey=q[1]-p[1],L=Math.hypot(ex,ey)||1,nx=-ey/L,ny=ex/L,t=clamp(((cx-p[0])*ex+(cy-p[1])*ey)/(L*L),0,1),dx=cx-p[0]-ex*t,dy=cy-p[1]-ey*t,d=Math.hypot(dx,dy),s=dx*nx+dy*ny;
    if(s>=0||d<.001){if(d<r)out.push(d>.001?[r-d,dx/d,dy/d]:[r,nx,ny])}else if(d<r+14&&t>0&&t<1)out.push([r+d,nx,ny])}
  for(const w of G.L.walls)if(w.up&&cy<w.y+w.h&&cx+r>w.x&&cx<w.x+8)out.push([cx+r-w.x,-1,0,w]);
  if(!out.length)return out;out.sort((p,q)=>q[0]-p[0]);const f=out[0],g=out.find(o=>o[1]*f[1]+o[2]*f[2]<.6);return g?[f,g]:[f]}

/* ---------- the vehicle ---------- */
function assemble(d,x0=40){
  const on=joined(d),c={parts:[],wh:[],pts:[],m:0,x:0,y:0,a:0,vx:0,vy:0,w:0,has:{},fuel:0,spin:0,jt:0};
  for(const i of on){const gx=i%GW,gy=Math.floor(i/GW),k=d[gy*(GW+1)+gx],p={k,...PT[k],x:gx*T,y:(GH-1-gy)*T};c.parts.push(p);c.m+=p.m;c.x+=p.x*p.m;c.y+=p.y*p.m;c.has[base(k)]=(c.has[base(k)]||0)+1}
  c.x/=c.m;c.y/=c.m;c.I=0;const cor=new Set();for(const p of c.parts){p.x-=c.x;p.y-=c.y;c.I+=p.m*(p.x*p.x+p.y*p.y+17);if(p.r){p.wy=p.y-(p.r<8?2:0);c.wh.push(p);p.rot=0}else if(p.k!='b')for(const s of[-1,1])for(const q of[-1,1])cor.add(((p.x+s*4.600)).toFixed(1)+','+((p.y+q*4.600)).toFixed(1))}
  c.pts=[...cor].map(s=>s.split(',').map(Number));c.pw=c.parts.reduce((n,p)=>n+(p.pw||0),0);c.fuel=c.full=c.has.r?3:0;c.top=112+Math.min(3,c.pw/950)*22+(c.has.O?18:0);let low=0;for(const p of c.pts)low=Math.min(low,p[1]);for(const p of c.wh)low=Math.min(low,p.wy-p.r);c.ox=c.x;c.oy=c.y;c.x=x0;c.y=.5-low;return c}
function push(c,fx,fy,rx,ry){c.fx+=fx;c.fy+=fy;c.tq+=rx*fy-ry*fx}
function sub(c,h,go,boost){
  const s=Math.sin(c.a),k=Math.cos(c.a),M=c.m,nw=Math.max(1,c.wh.length);c.fx=0;c.fy=-GR*M;c.tq=0;let hit=0,wet=0;
  const press=(o,px,py,n,om,mu,drive,wheel)=>{const[pen,nx,ny,wall]=o,vx=c.vx-c.w*py,vy=c.vy+c.w*px,vn=vx*nx+vy*ny,hard=-(c.vx*nx+c.vy*ny),tx=ny,ty=-nx,vt=vx*tx+vy*ty,ms=M/n;
    if(hard>(c.has.S?375:350)&&ny>.6)c.crash=1;
    if(wall){const fast=Math.hypot(c.vx,c.vy);if(c.has.m||fast>250){smash(wall);c.vx*=.86;return}}
    let N=ms*(om*om*Math.min(pen,6)-1.100*om*vn);if(N<=0)return;hit++;N=Math.min(N,M*GR*5);
    let f;if(wheel){f=drive-ms*(go?.12:1.600)*vt;if(go&&go*vt<-8)f-=ms*4*vt}else f=-ms*7*vt;f=clamp(f,-mu*N,mu*N);push(c,nx*N,ny*N,px,py);const q=wheel?.22:1;c.fx+=tx*f;c.fy+=ty*f;c.tq+=(px*ty*f-py*tx*f)*q;if(wheel)wheel.sl=vt};
  const fv=c.vx*k+c.vy*s,each=c.pw/Math.max(1,c.wh.filter(w=>w.on).length)*go*clamp(1-go*fv/c.top,0,1);
  for(const w of c.wh){const px=w.x*k-w.wy*s,py=w.x*s+w.wy*k,X=c.x+px,Y=c.y+py;w.on=0;for(const o of touch(X,Y,w.r)){w.on=1;const mu=w.mu*(icy(X)?(w.ice?.85:.16):1);press(o,px-o[1]*w.r,py-o[2]*w.r,nw,w.soft?15:24,o[2]<.3?mu*.35:mu,each,w)}}
  for(const p of c.pts){const px=p[0]*k-p[1]*s,py=p[0]*s+p[1]*k;for(const o of touch(c.x+px,c.y+py,.6))press(o,px,py,2.500,26,.18,0,null)}
  c.air=hit?0:(c.air||0)+h;
  for(const p of c.parts){const px=p.x*k-p.y*s,py=p.x*s+p.y*k,X=c.x+px,Y=c.y+py;
    const pool=G.L.pools.find(q=>X>q[0]&&X<q[1]);if(pool&&Y-5<pool[2]){const d=clamp((pool[2]-Y+5)/10,0,1),vx=c.vx-c.w*py,vy=c.vy+c.w*px;wet+=d;push(c,-vx*p.m*.75*d,p.b*GR*d-vy*(p.m+p.b*.6)*3.500*d,px,py);if(p.r)push(c,go*(c.pw?120:0)*d,0,px,py);if(p.k=='s')c.sunk=Y+6<pool[2]?(c.sunk||0)+h:0}
    if(p.k=='f'&&go)push(c,k*p.th*go*clamp(1.150-go*fv/230,0,1),s*p.th*go,px*.3,py*.3);
    if(boost&&c.fuel>0&&p.th&&base(p.k)=='r'){const f=p.th/Math.sqrt(c.has.r);p.up?push(c,-s*f,k*f,px*.35,py*.35):push(c,k*f,s*f,px*.35,py*.35)}
    if(p.k=='b')push(c,-c.vx*.15,p.up-c.vy*.9,px*.5,py*.5);if(p.k=='W'&&fv>60)push(c,0,Math.min(fv*fv*.026,M*GR*.34)-c.vy*1.200,px*.3,py*.3)}
  if(c.has.c&&c.air>.25&&c.vy<-70){push(c,0,Math.min(M*GR*1.500,-c.vy*M*2.900),0,0);c.ch=1}else if(c.vy>-20)c.ch=0;
  if(boost&&c.fuel>0)c.fuel-=h;else if(!boost&&hit)c.fuel=Math.min(c.full,c.fuel+h*.4);
  // in the air it slowly levels out, so a jump is never lost to a bad wobble
  if(c.air>.06&&!wet){const a=Math.atan2(s,k);c.tq+=c.I*(-a*13-c.w*4.500)}if(wet)c.tq+=c.I*(-Math.atan2(s,k)*5-c.w*2.500);
  if(hit)c.tq-=c.I*c.w*3.200;
  c.wet=wet;c.vx+=c.fx/M*h;c.vy+=c.fy/M*h;c.w=clamp(c.w+c.tq/c.I*h,-9,9);const v=Math.hypot(c.vx,c.vy);if(v>420){c.vx*=420/v;c.vy*=420/v}c.x+=c.vx*h;c.y+=c.vy*h;c.a+=c.w*h}
function smash(w){if(!w.up)return;w.up=0;api.fx('slam');for(let i=0;i<5;i++)A.puff(w.x,w.y+8+i*9,0,9,pick(['#d8603f','#f0a080','#ffe0c8']),130,6);G.shake=1}
function drive(dt,go,boost,jump){ // one frame of driving
  const g=G,c=g.car;g.t+=dt;if(jump&&c.has.j&&c.jt<=0&&c.air<.12&&!g.over){c.jt=1.100;const v=Math.min(215,(150+c.has.j*28)*Math.min(1.100,9.500/c.m+.12));c.vx+=-Math.sin(c.a)*v*.4;c.vy=Math.max(c.vy,0)+v;api.fx('spring')}c.jt-=dt;
  for(let n=Math.max(1,Math.round(dt/SUB)),i=0;i<n;i++)sub(c,dt/n,g.over?0:go,boost&&!g.over);
  for(const o of g.L.ac)if(!o.got){let d=Math.hypot(o.x-c.x,o.y-c.y);if(c.has.a&&d<80){o.x+=(c.x-o.x)*dt*5;o.y+=(c.y-o.y)*dt*5}if(d<21){o.got=1;g.ac++;api.fx('coin');A.puff(o.x,o.y,0,12,'#ffd25e',80,5);pills()}}
  const k=g.L.cr;if(k&&!k.got&&!S.cr[mi]&&Math.hypot(k.x-c.x,k.y-c.y)<23){k.got=1;api.fx('chest');A.puff(k.x,k.y,0,22,'#ffe08a',110,6);A.toast('You found a part crate! Reach the flag to keep it.',2200)}
  if(!g.over){if(c.x>g.L.end)return win();if(c.y<hAt(g.L.P,c.x)-60||g.L.gaps.some(q=>c.x>q[0]&&c.x<q[1]&&c.y<q[2]-110))return lose('Down you go!');if((c.sunk||0)>1.100)return lose('Glug, glug! It sank.');if(c.crash)return lose('Ouch! That landing was too hard.');
    if(Math.cos(c.a)<.15&&Math.hypot(c.vx,c.vy)<25){c.tip=(c.tip||0)+dt;if(c.tip>1.200){c.tip=0;c.a=0;c.w=0;c.vx=c.vy=0;c.y+=16;api.fx('jump');A.toast('Back on your wheels!',900)}}else c.tip=0;
    if(go>0&&Math.abs(c.vx)<6&&!c.wet){g.stuck+=dt;if(g.stuck>3.500){g.stuck=-6;A.toast(ML[mi].say+' Tap Rebuild to change your parts.',3200)}}else if(g.stuck>0)g.stuck=0}}

/* ---------- looks ---------- */
const face=(k,x,y,z)=>{for(const q of[-1,1])k.add('q','#1b1120',[x+q*1.500,y,z],.8)};
const LK={
 s(k){k.add('b','#e8604a',[0,-3.600,0],[4.700,1.200,6.500]).add('b','#c8483a',[-4,.5,0],[1,4.500,6]).add('b','#ffd25e',[0,-4.700,0],[5,.5,7])},
 w(k){for(let i=0;i<3;i++)k.add('b',i%2?'#d89a5a':'#eab272',[0,-3.300+i*3.300,0],[4.900,1.550,6]);for(const x of[-3.600,3.600])for(const y of[-3.300,3.300])k.add('q','#8a5a38',[x,y,6.200],.55)},
 i(k){k.add('b','#8a98b0',[0,0,0],[4.900,4.900,6],[0,0,0],.6,.3).add('b','#a8b6cc',[0,0,3.300],[3.300,3.300,3],[0,0,0],.6,.3)},
 e(k){k.add('b','#4a90e0',[0,-1,0],[4.800,3.700,5.500]).add('b','#2f5fa8',[0,3.300,0],[3.300,1.300,4]);for(const x of[-2.200,0,2.200])k.add('c','#ffd25e',[x,4.600,0],[.8,1.200,.8]);k.add('c','#d8e0ea',[-3,-2.500,6.300],[1.100,1.500,1.100],[PI/2,0,0],.7,.25).add('d','#fffaf0',[1.300,-.5,5.700],[2,.5,2],[PI/2,0,0])},
 E(k){k.add('b','#e0483a',[0,-1,0],[4.900,3.800,6.200]).add('b','#ffd25e',[0,3.200,0],[4,1,5]);for(const x of[-2.800,0,2.800])for(const z of[-2.500,2.500])k.add('c','#d8e0ea',[x,5,z],[.9,1.800,.9],[0,0,0],.7,.25);k.add('d','#fffaf0',[0,-1,6.300],[2.700,.5,2.700],[PI/2,0,0]).add('x','#e0483a',[0,-1,7],[1.500,1.500,.6])},
 r(k){k.add('c','#f4f6fa',[-.5,0,0],[2.900,3.600,2.900],[0,0,PI/2]).add('k','#f0503e',[4.400,0,0],[2.900,2.200,2.900],[0,0,-PI/2]).add('c','#ffb030',[-4.300,0,0],[2.300,.9,2.300],[0,0,PI/2]);for(const q of[-1,1])k.add('b','#f0503e',[-3,q*3.200,0],[1.800,1.300,.6]);k.add('d','#6ac8f0',[.6,0,2.700],[1.300,.5,1.300],[PI/2,0,0])},
 m(k){k.add('b','#5a6680',[-2.500,0,0],[2.200,4.600,7]).add('k','#d0d8e6',[2.500,0,0],[4.600,4.500,6],[0,0,-PI/2],.7,.25);for(const z of[-5,5])k.add('k','#ffd25e',[1.500,2,z],[1.300,2.700,1.300],[0,0,-PI/2])},
 l(k){k.add('s','#ff8a4a',[0,0,0],[4.900,4.300,8]).add('b','#fffaf0',[0,0,0],[1.500,4.500,8.200])},
 f(k){k.add('c','#7a5ac8',[0,-3,0],[1.600,2.500,1.600]).add('c','#9a7ae8',[0,.8,0],[2,3,2],[0,0,PI/2]);k.add('o','#d8d0f4',[-3.500,.8,0],[7,7,4],[0,PI/2,0])},
 W(k){k.add('b','#fffaf0',[0,0,0],[5.500,.9,17]).add('b','#4ac0b0',[1.500,.2,0],[2.500,1,17.300]);for(const z of[-14,14])k.add('b','#f0604c',[0,1,z],[4.500,.9,1.500])},
 c(k){k.add('b','#f080b0',[0,-1.500,0],[4.300,3.300,5]).add('b','#ffd0e4',[0,2,0],[3.600,1,4]).add('o','#ffd25e',[0,-1.500,5.300],[2,2,2])},
 j(k){k.add('b','#ffd25e',[0,4,0],[4.800,.9,5.500]).add('b','#e88a2a',[0,-4,0],[4.800,.9,5.500]);for(let i=0;i<4;i++)k.add('o','#c8d0e0',[0,-2.600+i*1.700,0],[3.600,3.600,3.600],[PI/2,0,0],.7,.25)},
 b(k){k.add('s','#ff6a8a',[0,12,0],[8,9,8],[0,0,0],0,.2).add('s','#ffffff',[-3,16,5.500],[1.500,2,.8],[0,0,.4],0,.1,.6).add('k','#ff6a8a',[0,2.800,0],[1.500,1.300,1.500]).add('c','#fff',[0,-.7,0],[.3,3,.3]).add('b','#c89058',[0,-4,0],[3,.9,3])},
 a(k){k.add('o','#f0503e',[0,-.5,0],[6.500,6.500,9]);for(const q of[-1,1])k.add('b','#e8eef6',[q*4.600,-3.500,0],[1.500,1.500,2])},
 wheel(k,r,c,h,sp){k.add('c',c,[0,0,0],[r,2.900,r],[PI/2,0,0],0,.9);for(const z of[-3,3])k.add('d',h,[0,0,z],[r*.62,.4,r*.62],[PI/2,0,0]).add('b','#12283a',[0,0,z*1.120],[r*.5,.7,.3]).add('b','#12283a',[0,0,z*1.120],[.7,r*.5,.3]);if(sp)for(let i=0;i<10;i++)k.add('k','#dfe8f4',[Math.sin(i*.628)*r,Math.cos(i*.628)*r,0],[1.200,1.500,2.300],[0,0,-i*.628],.6,.3)},
 o(k){LK.wheel(k,6,'#4a4458','#ffd25e')},O(k){LK.wheel(k,10,'#3f4a5e','#ff8a4a')},S(k){LK.wheel(k,7.500,'#f06aa0','#fff0f6')},G(k){LK.wheel(k,8,'#3f8f96','#c8f4f0',1)},
 blade(k){for(let i=0;i<3;i++)k.add('b','#ffd25e',[0,Math.cos(i*2.094)*3.400,Math.sin(i*2.094)*3.400],[.5,3.300,1.200],[i*2.094,0,0]);k.add('q','#f0604c',[.5,0,0],1.200)},
 chute(k){k.add('h','#ff7ab0',[0,30,0],[20,12,20],[0,0,0],0,.7);for(let i=0;i<6;i++)k.add('b',i%2?'#fff':'#ffd25e',[Math.sin(i*1.050)*19,30,Math.cos(i*1.050)*19],[3,1,3]);for(const q of[-1,1])k.add('c','#fff',[q*9,15,0],[.25,17,.25],[0,0,-q*.55])},
 ac(k){k.add('s','#ffb43a',[0,-1,0],[3.700,4.500,3.700],[0,0,0],.3,.3,.35).add('s','#a8643a',[0,2.200,0],[4.300,2.300,4.300]).add('c','#7a4628',[0,5,0],[.6,1.400,.6])},
 crate(k){k.add('b','#4ac0b0',[0,0,0],[8,7,7]);for(const q of[-1,1])k.add('b','#ffd25e',[q*6.500,0,0],[1,7.300,7.300]).add('b','#ffd25e',[0,q*5.800,0],[8.200,1,7.300]);k.add('x','#fff',[0,0,7.300],[2.500,3,.8])},
 brick(k){k.add('b','#e0644a',[0,0,0],[4,3.700,14]);k.add('b','#f08a6a',[0,3.500,0],[4.100,.4,14.100])}
};
const kitOf=(id,up)=>{const k=K.kit();LK[id](k);const g=k.mesh();return g};
const partMesh=k=>{const g=kitOf(k=='u'?'r':k);if(k=='u')g.rotation.z=PI/2;const o=new THREE.Group();o.add(g);if(k=='f'){const b=kitOf('blade');b.position.set(-3.500,.8,0);o.add(b);o.blade=b}return o};
const pic=k=>A.shot('rg'+k,()=>partMesh(k),{yaw:k=='W'?1:.45,pitch:.25});
function body(d,all){ // the whole vehicle as one group; wheels and the fan can turn
  const g=new THREE.Group(),on=joined(d),o={g,wh:[],fan:[]};for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const k=d[y*(GW+1)+x];if(k=='.'||!all&&!on.has(x+y*GW))continue;const m=partMesh(k);m.position.set(x*T,(GH-1-y)*T-(k=='o'||k=='S'?2:0),0);if(all&&!on.has(x+y*GW)){m.position.z=9;m.rotation.z=.12;o.loose=1}g.add(m);if(PT[k].r)o.wh.push(m);if(m.blade)o.fan.push(m.blade);if(k=='s'){const w=K.heroRig();w.root.scale.setScalar(.42);w.root.rotation.y=PI/2;w.root.position.set(x*T,(GH-1-y)*T-2,0);g.add(w.root);w.pose({t:0,k:1,snap:1});o.fox=w}}return o}
function land(m){
  const t=TH[m.th],s=A.world({sky:t.sky,fog:[t.fog,900,2600],top:'#fffaf0',low:t.side[0],sun:t.sun,power:2.600,fill:1.350,span:330,fov:30,near:20,far:5000,dir:[.45,1,.7]}),L=ground(m),P=L.P,r=K.rnd(m.n.length*7+m.th);F={p:{},th:t};
  const pos=[],nor=[],col=[],mre=[],q=(v,n,c)=>{for(const i of[0,1,2,0,2,3]){pos.push(...v[i]);nor.push(...n);const w=c[i]||c[0];col.push(w.r,w.g,w.b);mre.push(0,.95,0)}},C=t.top.map(c=>K.C(c)),D0=K.C(t.side[0]),D1=K.C(t.side[1]),lip=K.C(K.mixc(t.top[1],'#ffffff',.35)),IC=[K.C('#a8e4fa'),K.C('#c4f0ff')],Z0=-90,Z1=30;
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l,0],mid=(a[0]+b[0])/2,steep=n[1]<.3,ice=L.ice.some(z=>mid>z[0]&&mid<z[1]),c=steep?D0:(ice?IC:C)[Math.floor(mid/24)&1];q([[a[0],a[1],Z1],[b[0],b[1],Z1],[b[0],b[1],Z0],[a[0],a[1],Z0]],n,[c]);if(!steep){q([[a[0],a[1]-5,Z1+1.500],[b[0],b[1]-5,Z1+1.500],[b[0],b[1],Z1+1.500],[a[0],a[1],Z1+1.500]],[0,.35,.94],[ice?IC[1]:lip]);q([[a[0],a[1]-270,Z1],[b[0],b[1]-270,Z1],[b[0],b[1],Z1],[a[0],a[1],Z1]],[0,.2,.98],[D1,D1,D0,D0])}}
  const g=new THREE.BufferGeometry();for(const[n,a]of[['position',pos],['normal',nor],['color',col],['mre',mre]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),3));const me=new THREE.Mesh(g,K.M.clone());me.material.onBeforeCompile=K.M.onBeforeCompile;me.material.customProgramCacheKey=K.M.customProgramCacheKey;me.material.side=THREE.DoubleSide;me.receiveShadow=true;s.add(me);
  // hills far away, clouds, trees, flowers and stones
  const k=K.kit();for(let i=0;i<16;i++)k.add('s',K.mixc(t.far,'#ffffff',r()*.25),[-300+i*210+r()*80,-150,-620-r()*300],[190+r()*120,190+r()*170,120],[0,0,0],0,1);for(let i=0;i<14;i++){const x=-200+i*220+r()*90,y=210+r()*150;for(let j=0;j<4;j++)k.add('s','#ffffff',[x+j*19,y+Math.sin(j*2)*5,-430],[17+r()*9,12+r()*6,12],[0,0,0],0,1,.75)}
  const flat=x=>!L.pools.some(p=>x>p[0]-14&&x<p[1]+14)&&!L.gaps.some(p=>x>p[0]-14&&x<p[1]+14);for(let x=-120;x<L.end+150;x+=13+r()*22){if(!flat(x))continue;const y=hAt(P,x),z=-34-r()*46,c=pick(['#ff7a9a','#ffd25e','#ffffff','#b08af0']);if(r()<.65)k.add('c','#4fa84a',[x,y+2.500,z],[.4,2.700,.4]).add('q',c,[x,y+6,z],1.800);else k.add('i',K.mixc(t.side[0],'#ffffff',.35),[x,y+1,z],3+r()*4,[r()*3,r(),0],0,1)}
  for(let x=-150;x<L.end+170;x+=9+r()*15){if(L.gaps.some(p=>x>p[0]-12&&x<p[1]+12))continue;const y=hAt(P,x),d=16+r()*r()*190,s=2.500+r()*5;if(hAt(P,x-9)-d>y-9||hAt(P,x+9)<y-d-9)continue;k.add('s',K.mixc(r()<.5?t.side[0]:t.side[1],r()<.6?'#ffffff':'#3a2040',.12+r()*.2),[x,y-d,Z1],[s*1.500,s,1.200],[0,0,r()-.5],0,1)}
  for(const w of L.walls)w.m=[];s.add(k.mesh());const tr=A.pool(K.treeKit(t.tree,r,t.leaf).geo(),70,K.LEAF);for(let x=-130;x<L.end+190;x+=42+r()*50)if(flat(x))tr.put(x,hAt(P,x)-2,-66-r()*18,.62+r()*.35,r()*6);tr.end();
  for(const p of L.pools){const m=new THREE.Mesh(new THREE.BoxGeometry(p[1]-p[0],60,Z1-Z0-2),new THREE.MeshPhysicalMaterial({color:'#3fc0ea',transparent:true,opacity:.62,roughness:.08,depthWrite:false}));m.position.set((p[0]+p[1])/2,p[2]-30,(Z0+Z1)/2);s.add(m)}
  for(const n of['ac','crate','brick'])F.p[n]=A.pool(GE(n),n=='brick'?80:12,K.M);const f=K.kit().add('c','#fffaf0',[0,30,0],[1.300,30,1.300]).add('q','#ffd25e',[0,61,0],2.700);for(let i=0;i<3;i++)for(let j=0;j<4;j++)f.add('b',(i+j)%2?'#fffaf0':'#f0503e',[4+j*6,54-i*5,0],[3,2.500,.6]);f.add('d','#ffd25e',[0,1,0],[12,1,12]);const fm=f.mesh();fm.position.set(L.end+12,L.ey,-14);s.add(fm);return L}

/* ---------- the workshop ---------- */
const BX=0,cell=(sx,sy)=>{const v=new THREE.Vector3(sx/A.W*2-1,1-sy/A.H*2,.5).unproject(A.cam).sub(A.cam.position),t=-A.cam.position.z/v.z,x=A.cam.position.x+v.x*t,y=A.cam.position.y+v.y*t,gx=Math.round(x/T),gy=GH-1-Math.round(y/T);return gx>=0&&gy>=0&&gx<GW&&gy<GH?[gx,gy]:null};
function shed(){
  const s=A.world({sky:'#58c4c0',fog:['#58c4c0',900,2000],top:'#fffaf0',low:'#7ab0c0',sun:'#fff0d0',power:2.300,fill:1.500,span:120,fov:30,near:10,far:3000,dir:[.4,1,.9]});F={p:{}};const k=K.kit(),cx=(GW-1)*T/2,cy=(GH-1)*T/2;k.add('b','#2f6fb0',[cx,cy,-11],[GW*T/2+5,GH*T/2+5,3]).add('b','#ffd25e',[cx,cy,-13],[GW*T/2+8,GH*T/2+8,3]);
  for(let x=0;x<GW;x++)for(let y=0;y<GH;y++)k.add('b',(x+y)%2?'#4a90d0':'#5aa0dc',[x*T,y*T,-7.500],[4.700,4.700,.5],[0,0,0],0,.8);
  k.add('b','#f2a868',[cx,-17,-10],[170,4,60]);for(let i=0;i<12;i++)k.add('b',i%2?'#4ab4b0':'#6acac4',[cx-165+i*30,60,-72],[14.700,90,2]);for(const[x,c]of[[-34,'#f0604c'],[96,'#ffd25e'],[-52,'#8a6ad8']])k.add('b',c,[x,-6,-34],[9,7,8]).add('b','#fffaf0',[x,-6,-25.700],[5,2,.5]);
  for(let i=0;i<5;i++)k.add('c',['#ff8a4a','#8ad06a','#f080b0','#6ac8f0','#ffd25e'][i],[cx-52+i*26,83,-66],[5,5,5]).add('c','#fffaf0',[cx-52+i*26,89,-66],[5.300,1,5.300]);k.add('b','#c8743e',[cx,75,-64],[70,2,9]);s.add(k.mesh());shedCar();shedCam()}
const shedCam=()=>{const p=A.W<A.H,d=p?98/(A.W/A.H)/2/Math.tan(PI/12):250,cx=(GW-1)*T/2;A.cam.position.set(cx+14,p?34:36,d);A.cam.lookAt(cx,p?4:8,0);A.sunAt(cx,0,120)};
function shedCar(){if(F.car)A.scene.remove(F.car.g);F.car=body(D,1);A.scene.add(F.car.g)}
function work(i){mi=i;view='work';G=null;D=S.d[i]||S.last||ML[0].ok;fit();if(!S.inv[cur])cur='w';A.close();shed();pills();wbar();api.music('rig')}
function fit(){ // take off anything there aren't enough parts for
  const n={};for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=at(x,y);if(c=='.')continue;const b=base(c);n[b]=(n[b]||0)+1;if(n[b]>(S.inv[b]||0))put(x,y,'.')}if(!D.includes('s'))put(2,2,'s')}
const whyNot=()=>{const on=joined(),ks=[...on].map(i=>D.replace(/\//g,'')[i]);return!ks.some(k=>PT[k].r)?'It needs wheels before it can roll.':!ks.some(k=>PT[k].pw||PT[k].th)?'It needs an engine to push it.':''};
function wbar(){const c=PT[cur],bad=whyNot();A.bar(`<p class="abn"><b>${c.n}:</b> ${left(cur)>0?c.line:'none left in your box.'} ${F.car?.loose?'<br><b>Parts that stick out are not joined on.</b>':''}</p><div class="arow">${LET.filter(k=>S.inv[k]&&k!='s').map(k=>`<button data-a="part" data-v="${k}" class="${cur==k?'sel':''}" ${left(k)>0?'':'style="opacity:.5"'} aria-label="${PT[k].n}, ${left(k)} left"><img alt="" src="${pic(k)}"><b>${left(k)}</b></button>`).join('')}</div><button data-a="clear">Clear</button><button data-a="help">Build it<br>for me</button><button data-a="more">Get parts</button><button class="big rgo" data-a="drive">Drive</button>`);wbar.bad=bad;const r=document.querySelector('.arow');if(r){r.scrollLeft=wbar.x||0;r.onscroll=()=>wbar.x=r.scrollLeft}}
/* ---------- on the trail ---------- */
function start(){const bad=whyNot();if(bad){api.fx('no');return A.toast(bad,1700)}S.d[mi]=S.last=D;save();view='drive';const L=land(ML[mi]);G={L,car:assemble(D),t:0,ac:0,over:0,stuck:0,go:0,shake:0};F.car=body(D);const c=G.car;F.car.g.children.forEach(m=>{m.position.x-=c.ox;m.position.y-=c.oy});F.root=new THREE.Group();F.root.add(F.car.g);A.scene.add(F.root);if(c.has.c){F.chute=kitOf('chute');F.chute.visible=false;A.scene.add(F.chute)}F.C={x:c.x+40,y:20};view3(1);pills();dbar();api.fx('lamp')}
function dbar(){const h=G.car.has,b=(k,l,x='')=>`<button class="hld ${x}" data-hold="${k}" aria-label="${l[1]}">${l[0]}</button>`,ar=(d)=>`<svg width="34" height="34" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;A.bar(`<div class="rpad"><button data-a="rebuild" class="rtop">Rebuild</button><button data-a="retry" class="rtop">Start again</button><span></span>${b('left',[ar('M17 5 8 14l9 9'),'Go back'])}<span></span>${h.j?b('up',['Jump','Jump'],'rjump'):''}${h.r?b('drift',['Boost<i><i id="rfu"></i></i>','Fire the rocket'],'rboost'):''}${b('right',['Go','Drive forwards'],'rgas')}</div>`)}
const pills=()=>{if(view=='drive'&&G)A.top(`<div class="ap"><span>🌰 ${G.ac} of ${G.L.ac.length}</span></div><div class="ap" style="min-width:66px"><span>${G.t.toFixed(1)}</span></div>`);else if(view=='work')A.top(`<div class="agoal"><b>${ML[mi].n}:</b> ${ML[mi].say}</div>`);else A.top(`<div class="ap"><span>${api.stars(3,16)} ${Object.values(S.st).reduce((a,b)=>a+b,0)} of ${ML.length*3}</span></div>`)};
function view3(k){const c=G.car,p=A.W<A.H,d=p?Math.min(1050,205/(A.W/A.H)/2/Math.tan(PI/12)):560,ahead=clamp(c.vx*.28,-20,62);F.C.x+=(c.x+38+ahead-F.C.x)*Math.min(1,k*4.500);F.C.y+=(c.y-F.C.y)*Math.min(1,k*4);const s=(G.shake||0)*4;A.cam.position.set(F.C.x+30+(R()-.5)*s,F.C.y+(p?150:100)+(R()-.5)*s,d);A.cam.lookAt(F.C.x,F.C.y+(p?52:12),0);A.sunAt(F.C.x+60,0,330)}
function win(){const g=G,m=ML[mi],c=g.car,tm=g.t;g.over=1;const st=1+(g.ac==g.L.ac.length?1:0)+(tm<=m.par?1:0),first=!S.st[mi];S.st[mi]=Math.max(S.st[mi]||0,st);const rec=!S.best[mi]||tm<S.best[mi];if(rec)S.best[mi]=+tm.toFixed(1);const got={};if(first)for(const k in m.give){S.inv[k]=(S.inv[k]||0)+m.give[k];got[k]=m.give[k]}if(g.L.cr?.got)S.cr[mi]=1;save();api.fx('win');api.gain?.(first?20:6);A.bar('');A.puff(c.x,c.y+20,0,50,'#ffd25e',170,6);const w=S.cr[mi]&&!S.op[mi];
  setTimeout(()=>{if(G!=g)return;A.sheet(`<div class="amid">${api.stars(st,34)}<h2 style="margin-top:10px">${m.n} done!</h2><p>${tm.toFixed(1)} seconds${rec&&!first?', your best yet':''}. ${st>2?'Every star!':`${g.ac<g.L.ac.length?'Collect every acorn':''}${g.ac<g.L.ac.length&&tm>m.par?' and finish':tm>m.par?'Finish':''}${tm>m.par?` in ${m.par} seconds`:''} for more stars.`}</p>${Object.keys(got).length?`<h3>New parts</h3>${partsHtml(got)}`:''}${w?A.big('open','Answer to open the crate you found','','plain'):''}${mi<ML.length-1?A.big('go',`Next: ${ML[mi+1].n}`,mi+1):A.big('go','Drive it again',mi)}<div class="two2" style="margin-top:12px">${A.big('retry','Again','','plain')}${A.big('home','All trails','','plain')}</div></div>`)},1300)}
const partsHtml=o=>`<div class="wg">${Object.entries(o).map(([k,n])=>`<div style="background:#fff0b8"><img alt="" src="${pic(k)}"><b>${PT[k].n}${n>1?` ×${n}`:''}</b><small>${PT[k].line}</small></div>`).join('')}</div>`;
function lose(t){const g=G;g.over=1;api.fx('hurt');A.toast(t,1100);setTimeout(()=>{if(G==g){g.n=1;const n=(S.no??={})[mi]=(S.no[mi]||0)+1;n%3==0?A.sheet(`<div class="amid"><h2>Try another build?</h2><p>${ML[mi].say}</p>${A.big('fixgo','Show me a build that works')}${A.big('retry','Try again','','plain')}${A.big('rebuild','Change my parts','','plain')}</div>`):start()}},1200)}
function useOk(){const m=ML[mi];const n={};for(const c of m.ok)if(c!='/'&&c!='.')n[base(c)]=(n[base(c)]||0)+1;let lent=0;for(const k in n)if((S.inv[k]||0)<n[k]){S.inv[k]=n[k];lent=1}D=m.ok;save();return lent}
function menu(){view='menu';G=null;const n=nextM();mi=n;D=S.last||ML[0].ok;fit();shed();A.cam.position.set(110,60,190);A.cam.lookAt(30,A.W<A.H?-16:14,0);pills();A.bar('');api.music('rig');
  A.sheet(`<h2>Tinker Trail</h2><p>Build a vehicle out of parts, then drive it to the flag. Finish trails and find crates to get new parts.</p>${ML.map((m,i)=>`<button class="aco go" data-a="go" data-v="${i}" style="grid-template-columns:1fr auto" ${open(i)?'':'disabled'}><span><b>${i+1}. ${m.n}</b><small>${open(i)?m.say:'Finish the trail before it first'}</small></span>${api.stars(S.st[i]||0,18)}</button>`).join('')}<div class="two2" style="margin-top:12px">${A.big('study','Study for parts','','plain')}${A.big('subj','Choose what it asks','','plain')}</div><div style="position:sticky;bottom:-8px">${A.big('go',`${S.st[n]?'Drive':'Start'}: ${ML[n].n}`,n)}</div>`)}
const css=()=>{if(document.getElementById('rgcss'))return;const e=document.createElement('style');e.id='rgcss';e.textContent='#abar>.rgo{flex:1 0 100%;max-width:460px;margin:0;min-height:60px;background:var(--coral);color:#fff;font-size:22px;border-radius:20px;box-shadow:0 5px 0 #98291a}.rpad{flex:1 0 100%;max-width:640px;display:grid;grid-template-columns:78px 1fr auto auto 104px;gap:10px;align-items:end}.rpad button{border-radius:24px;background:#fffdf8f0;color:var(--ink);font-weight:800;font-size:18px;height:88px;display:grid;place-items:center;align-content:center;gap:6px;box-shadow:0 4px 0 #0a2429aa}.rpad>span:first-of-type{display:none}.rpad .rtop{grid-row:1;height:44px;font-size:14px;border-radius:16px;padding:0 12px}.rpad .rtop:first-child{grid-column:1/3;justify-self:start}.rpad .rtop:nth-child(2){grid-column:3/6;justify-self:end}.rpad .hld{grid-row:2}.rpad .rgas{background:#5fd068;grid-column:5;height:104px;font-size:24px}.rpad .rboost{background:#ff9a4a;width:84px;grid-column:4}.rpad .rjump{background:#ffd25e;width:78px;grid-column:3}.rboost>i{display:block;width:56px;height:8px;border-radius:4px;background:#0003;overflow:hidden}.rboost>i>i{display:block;height:100%;background:#fff}';document.head.append(e)};
const keys=()=>{const h=A.held;return[(h.has('right')?1:0)-(h.has('left')?1:0),h.has('drift'),h.has('up')]};
const game={waits:true,
 start(a){A=a;K=a.K;css();const F0={};for(const n of['ac','crate','brick'])F0[n]=k=>LK[n](k);GE=A.geos(F0);S=api.load(fresh);menu()},
 stop(){G=null;view='';if(S)save();api.music(null)},resize(){if(view=='work')shedCam()},
 tick(dt){
  if(view!='drive'||!G){if(F.car){F.car.fox?.pose({t:A.t,k:.3});F.car.fan.forEach(b=>b.rotation.x+=dt*3)}return}
  const g=G,c=g.car,[go,bo,ju]=keys();if(document.getElementById('asheet').hidden||g.over)drive(dt,go,bo,ju);if(G!=g)return;if(ju)A.held.delete('up');g.shake=Math.max(0,g.shake-dt*3);
  F.root.position.set(c.x,c.y,0);F.root.rotation.z=c.a;c.wh.forEach((w,i)=>{const m=F.car.wh[i];w.rot-=(w.on?w.sl||0:go*c.top*.7)/w.r*dt;if(m)m.rotation.z=w.rot});F.car.fan.forEach(b=>b.rotation.x+=dt*(go?26:4));F.car.fox?.pose({t:A.t,k:.3,mv:false});
  if(bo&&c.fuel>0&&!g.over){const s=Math.sin(c.a),k=Math.cos(c.a);for(const p of c.parts)if(base(p.k)=='r'){const ox=p.x-(p.up?0:6),oy=p.y-(p.up?6:0);A.puff(c.x+ox*k-oy*s,c.y+ox*s+oy*k,2,2,pick(['#ffb02e','#ff7a3a','#ffe08a']),50,6)}if(R()<dt*7)api.fx('roll')}const f=document.getElementById('rfu');if(f)f.style.width=c.fuel/c.full*100+'%';
  if(c.wet&&R()<dt*20)A.puff(c.x-12,c.y-6,10,2,'#c8f0ff',46,4);else if(go&&c.wh.some(w=>w.on)&&Math.abs(c.vx)>50&&R()<dt*12)A.puff(c.x-20,c.y-14,8,1,F.th.top[1],30,4);
  if(F.chute){F.chute.visible=!!c.ch;F.chute.position.set(c.x,c.y+6,0);F.chute.rotation.z=c.a*.3}
  const P=F.p;for(const n in P)P[n].begin();for(const o of g.L.ac)if(!o.got)P.ac.put(o.x,o.y+Math.sin(A.t*3+o.x)*1.500,0,1.250,A.t*2);const k=g.L.cr;if(k&&!k.got&&!S.cr[mi])P.crate.put(k.x,k.y+Math.sin(A.t*2)*1.500,0,.95,A.t);for(const w of g.L.walls)if(w.up)for(let i=0;i<7;i++)for(let z=-1;z<2;z++)P.brick.put(w.x+4,w.y+3.900+i*7.500,z*28+(i%2?7:-7)-8,1);for(const n in P)P[n].end();
  view3(dt);g.pt=(g.pt||0)+dt;if(g.pt>.1&&!g.over){g.pt=0;pills()}},
 draw(c){if(view!='drive'||!G)return;const L=G.L,w=Math.min(200,A.W*.5),x=(A.W-w)/2,y=128;c.fillStyle='#12283a99';c.beginPath();c.roundRect(x,y,w,8,4);c.fill();c.fillStyle='#ffd25e';c.beginPath();c.roundRect(x,y,Math.max(8,w*clamp(G.car.x/L.end,0,1)),8,4);c.fill();if(G.t<5&&!G.over&&Math.abs(G.car.x-40)<8){c.textAlign='center';c.font='800 19px Nunito,system-ui,sans-serif';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#12283a';const m=`Hold Go to drive${G.car.has.r?', and Boost for the rocket':''}`;c.strokeText(m,A.W/2,A.H*.3);c.fillStyle='#fff';c.fillText(m,A.W/2,A.H*.3)}},
 tap(x,y){if(view!='work'||!document.getElementById('asheet').hidden)return;const q=cell(x,y);if(!q)return;const[a,b]=q,o=at(a,b);
  if(o=='s')return A.toast(PT.s.line,1500);if(o=='r'){put(a,b,'u');api.fx('tap')}else if(o!='.'&&(base(o)==cur||left(cur)<1)){put(a,b,'.');api.fx('page')}else{if(left(cur)<1){api.fx('no');return A.toast(`No more ${PT[cur].n.toLowerCase()}s. Take one off, or study to earn parts.`,1700)}put(a,b,cur);api.fx('wood')}shedCar();wbar()},
 closed(){if(view=='work'){pills();wbar()}else if(view=='drive'&&G?.over)work(mi);else if(view!='drive')work(mi)},
 panel(k,v){
  if(k=='go')work(+v);if(k=='home'){A.close();menu()}if(k=='part'){cur=v;wbar()}if(k=='clear'){D=EMPTY;put(2,2,'s');shedCar();wbar()}if(k=='drive')start();if(k=='rebuild')work(mi);if(k=='retry'){A.close();start()}if(k=='subj')api.subjects();
  if(k=='help'){const l=useOk();shedCar();wbar();api.fx('forge');A.toast(l?'This build works here. The parts it was missing are yours to keep.':'This build works here.',2200)}if(k=='fixgo'){useOk();A.close();start()}
  if(k=='open')A.ask({need:1,title:'Open the part crate',end:'Done',each:ok=>{if(!ok)return'';const p=ML[mi].crate;S.op[mi]=1;S.inv[p]=(S.inv[p]||0)+1;save();return`Inside: ${PT[p].n.toLowerCase()}!`},done:()=>{A.close();work(Math.min(ML.length-1,mi+(S.st[mi+1]||!open(mi+1)?0:1)))}});
  if(k=='more'||k=='study'){const b=view;A.ask({free:1,own:1,title:'Studying for parts',each:(ok,st,q)=>{if(!ok)return'';const l=LET.filter(k=>S.inv[k]&&k!='s'),n=1+(q.fast&&R()<.4?1:0)+(st%3==0?1:0),got={};for(let i=0;i<n;i++){const p=pick(l);S.inv[p]++;got[p]=(got[p]||0)+1}save();return Object.entries(got).map(([p,n])=>`<img alt="" src="${pic(p)}" style="width:44px;height:44px"> +${n} ${PT[p].n.toLowerCase()}`).join(' ')},done:()=>{A.close();b=='work'?work(mi):menu()}})}},
 test:{set A(v){A=v},get S(){return S},get G(){return G},get D(){return D},set D(v){D=v},ML,PT,LET,work,start,menu,assemble,ground,
  sim(i,d,bot={}){ // drives a trail without drawing it, to check that it can be finished
   mi=i;const L=ground(ML[i]);G={L,car:assemble(d||ML[i].ok),t:0,ac:0,over:9,stuck:0,shake:0};const c=G.car,g=G;let bad='';for(let n=0;n<60*90;n++){g.over=0;const x=c.x,q=bot.boost?.some(b=>x>b[0]&&x<b[1]),j=bot.jump?.some(b=>x>b-14&&x<b);if(j&&c.has.j&&c.jt<=0&&c.air<.12){c.jt=1.100;c.vy=Math.max(c.vy,0)+Math.min(215,(150+c.has.j*28)*Math.min(1.100,9.500/c.m+.12))}c.jt-=1/60;for(let s=0;s<4;s++)sub(c,SUB,1,q);g.t+=1/60;for(const o of L.ac)if(!o.got&&Math.hypot(o.x-c.x,o.y-c.y)<21){o.got=1;g.ac++}if(L.cr&&Math.hypot(L.cr.x-c.x,L.cr.y-c.y)<23)L.cr.got=1;if(!isFinite(c.x)){bad='nan';break}if(c.x>L.end)break;if(c.y<hAt(L.P,c.x)-60||L.gaps.some(q=>c.x>q[0]&&c.x<q[1]&&c.y<q[2]-110)){bad='fell';break}if((c.sunk||0)>1.100){bad='sank';break}if(c.crash){bad='crash';break}if(Math.cos(c.a)<.15&&Math.hypot(c.vx,c.vy)<25){c.tip=(c.tip||0)+1/60;if(c.tip>1.200){c.tip=0;c.a=0;c.w=0;c.y+=16;g.flip=(g.flip||0)+1}}}
   const r={i,n:ML[i].n,t:+g.t.toFixed(1),par:ML[i].par,x:Math.round(c.x),end:Math.round(L.end),bad:bad||(c.x>L.end?'':'stuck'),miss:L.ac.map((o,i)=>o.got?"":i+":"+Math.round(o.x)).join(" "),ac:g.ac+'/'+L.ac.length,crate:!!L.cr?.got,flips:g.flip||0,m:+c.m.toFixed(1)};G=null;return r}}
};
return game;
}
