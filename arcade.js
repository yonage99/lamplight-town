// What the bigger games share: one 3D stage, touch controls, panels and the question sheet.
// A game is {start(A),stop(),tick(dt),draw(ctx),tap(x,y),drag(dx,dy,phase,x,y),pinch(f),panel(id,value)}.
function makeArcade(api){
const $=id=>document.getElementById(id), esc=api.esc;
let K=null, r3=null, game=null, run=false, last=0, W=0, H=0, px=1, slow=0, scene=null, cam=null, onSheet=null, asking=null;
const cv=()=>$('a3d'), ov=()=>$('a2d');
const A={api,esc,get K(){return K},get r3(){return r3},get scene(){return scene},get cam(){return cam},get W(){return W},get H(){return H},t:0};
// The usual film curve turns bright paint grey-brown. This one keeps each colour as it was painted, softens only the very brightest light, and lifts the shy colours a little
const paint=()=>{THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 c ) {
  c*=toneMappingExposure;float x=min(c.r,min(c.g,c.b));c-=(x<.08?x-6.25*x*x:.04)*.45;float p=max(c.r,max(c.g,c.b));
  if(p>.72){float n=1.-.0784/(p-.44);c*=n/p;c=mix(c,vec3(n),1.-1./(.12*(p-n)+1.));}
  float l=dot(c,vec3(.2126,.7152,.0722)),s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));return clamp(mix(vec3(l),c,1.+.16*(1.-s)),0.,1.);}`);};
function stage(){
  K=api.art();if(!K)return false;
  if(!r3){paint();r3=new THREE.WebGLRenderer({canvas:cv(),antialias:true,powerPreference:'high-performance',stencil:false});r3.shadowMap.enabled=true;r3.shadowMap.type=THREE.PCFSoftShadowMap;r3.toneMapping=THREE.CustomToneMapping;r3.toneMappingExposure=.98;A.env=K.envFor(r3)}
  return true;
}
// a fresh scene with a sky, one sun and soft fill light
A.world=o=>{
  scene?.traverse(x=>{if(x.geometry&&!x.userData.keep)x.geometry.dispose?.()});
  scene=new THREE.Scene();scene.environment=A.env;scene.background=K.C(o.sky);if(o.fog)scene.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2]);
  A.hemi=new THREE.HemisphereLight(o.top||'#fff2dc',o.low||'#5a6a4a',o.fill??1.1);A.sun=new THREE.DirectionalLight(o.sun||'#ffe0b0',o.power??2.6);
  const r=o.span||420;A.sun.castShadow=true;A.sun.shadow.mapSize.setScalar(2048);A.sun.shadow.bias=-.0006;A.sun.shadow.normalBias=1.2;Object.assign(A.sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:50,far:r*5});A.sun.userData.d=o.dir||[-.55,1,.35];A.sunAt(0,0,r);
  scene.add(A.hemi,A.sun,A.sun.target);cam=new THREE.PerspectiveCamera(o.fov||28,W/H||1,o.near||20,o.far||6000);K.uRim.value=K.C(o.rim||o.sun||'#ffe0b0');K.uGlow.value=o.glow??1;return scene;
};
A.sunAt=(x,z,r=420)=>{const d=A.sun.userData.d;A.sun.position.set(x+d[0]*r*2,d[1]*r*2,z+d[2]*r*2);A.sun.target.position.set(x,0,z)};
const _v=()=>new THREE.Vector3();let v1;
A.project=(x,y,z)=>{v1??=_v();v1.set(x,y,z).project(cam);return[(v1.x+1)/2*W,(1-v1.y)/2*H,v1.z<1]};
A.ground=(sx,sy,y=0)=>{v1??=_v();v1.set(sx/W*2-1,1-sy/H*2,.5).unproject(cam).sub(cam.position);const t=(y-cam.position.y)/v1.y;return t>0?[cam.position.x+v1.x*t,cam.position.z+v1.z*t]:null};
A.iso=(x,z,dist,yaw=.785,pitch=.86)=>{cam.position.set(x+Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(x,0,z)};
// a still picture of anything, for buttons and cards
const shots={};
A.shot=(key,make,{size=200,yaw=.6,pitch=.35,pad=1.12}={})=>{
  key+=api.lookKey?.()||'';if(shots[key])return shots[key];if(!r3)return'';
  const s=new THREE.Scene(),o=make();s.environment=A.env;s.add(o);const k=new THREE.DirectionalLight('#ffe2bd',2.8);k.position.set(-50,90,80);s.add(k,new THREE.HemisphereLight('#fff0dc','#4a4468',1));
  const b=new THREE.Box3().setFromObject(o),c=b.getCenter(_v()),q=b.getBoundingSphere(new THREE.Sphere()),cm=new THREE.PerspectiveCamera(24,1,1,20000),d=q.radius/Math.sin(.209)*pad*.86;
  cm.position.set(c.x+Math.sin(yaw)*Math.cos(pitch)*d,c.y+Math.sin(pitch)*d,c.z+Math.cos(yaw)*Math.cos(pitch)*d);cm.lookAt(c);
  const t=r3.getSize(new THREE.Vector2()),p=r3.getPixelRatio();r3.setPixelRatio(1);r3.setSize(size,size,false);r3.setClearColor(0,0);const cc=document.createElement('canvas');cc.width=cc.height=size;r3.shadowMap.enabled=false;r3.render(s,cm);cc.getContext('2d').drawImage(r3.domElement,0,0);r3.shadowMap.enabled=true;r3.setPixelRatio(p);r3.setSize(t.x,t.y,false);
  o.traverse(x=>{if(x.geometry&&!x.userData.keep)x.geometry.dispose?.()});return shots[key]=cc.toDataURL('image/webp',.9);
};
function size(){
  const r=$('astage').getBoundingClientRect();if(!r.width||!r3)return;W=r.width;H=r.height;px=Math.min(2,devicePixelRatio||1)*[1,.75,.55][slow];
  r3.setPixelRatio(px);r3.setSize(W,H,false);const o=ov(),d=Math.min(2,devicePixelRatio||1);o.width=Math.round(W*d);o.height=Math.round(H*d);o.getContext('2d').setTransform(d,0,0,d,0,0);if(cam){cam.aspect=W/H;cam.updateProjectionMatrix()}game?.resize?.();
}
let bad=0,seen=0;
function frame(now){
  if(!run)return;requestAnimationFrame(frame);const raw=Math.min(.25,(now-last)/1000||0);last=now;const dt=Math.min(.05,raw);A.t+=dt;K.uT.value=A.t;
  if(document.hidden)return;seen++;if(seen>60&&slow<2){bad=raw>.034?bad+1:Math.max(0,bad-.5);if(bad>70){slow++;bad=0;seen=0;if(slow>1)A.sun.shadow.mapSize.setScalar(1024),A.sun.shadow.map?.dispose(),A.sun.shadow.map=null;size()}}
  game.tick(froz||asking&&game.waits?0:dt);r3.render(scene,cam);const c=ov().getContext('2d');c.clearRect(0,0,W,H);game.draw?.(c);puffs(c,dt);
}
/* little floating words and sparks, drawn over the picture */
let P=[],F=[];
A.puff=(x,y,z,n=10,col='#ffe08a',v=60,s=5)=>{for(let i=0;i<n&&P.length<260;i++){const a=Math.random()*6.283,u=Math.random();P.push({x,y,z,vx:Math.cos(a)*v*u,vy:v*(.4+Math.random()),vz:Math.sin(a)*v*u,t:0,l:.5+Math.random()*.5,s:s*(.6+Math.random()*.8),c:col})}};
A.word=(x,y,z,t,col='#fff',s=16)=>{if(F.length<40)F.push({x,y,z,t:0,w:t,c:col,s})};
function puffs(c,dt){
  P=P.filter(p=>(p.t+=dt)<p.l);for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=140*dt;const q=A.project(p.x,Math.max(0,p.y),p.z);if(!q[2])continue;c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.beginPath();c.arc(q[0],q[1],p.s*(1-p.t/p.l*.6),0,7);c.fill()}
  F=F.filter(p=>(p.t+=dt)<1.2);c.textAlign='center';c.lineJoin='round';for(const p of F){const q=A.project(p.x,p.y+p.t*26,p.z);c.globalAlpha=Math.min(1,2.4-p.t*2);c.font=`800 ${p.s}px Nunito,system-ui,sans-serif`;c.lineWidth=4;c.strokeStyle='#12283acc';c.strokeText(p.w,q[0],q[1]);c.fillStyle=p.c;c.fillText(p.w,q[0],q[1])}c.globalAlpha=1;
}
/* things most games use: many copies of one shape, a coin, simple icons, buttons that can be held, and studying for pay */
A.pool=(geo,n,mat,sh=1)=>{const m=new THREE.InstancedMesh(geo,mat||K.M,n),o=new THREE.Object3D();m.castShadow=!!sh;m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);let i=0;return{m,begin(){i=0},put(x,y,z,s=1,ry=0,rx=0,rz=0){if(i>=n)return;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);typeof s=='number'?o.scale.setScalar(s):o.scale.set(...s);o.updateMatrix();m.setMatrixAt(i++,o.matrix)},end(){m.count=i;m.instanceMatrix.needsUpdate=true}}};
A.geos=F=>{const G={};return k=>G[k]??=(()=>{const q=K.kit();F[k](q);const g=q.geo();return g})()};
A.coin=(z=18)=>`<svg width="${z}" height="${z}" viewBox="0 0 20 20" style="display:inline;vertical-align:-3px" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="#f2a81e"/><circle cx="10" cy="10" r="5.800" fill="#ffd25e"/></svg>`;
const IC={book:'<path d="M4 5c5-1 8 0 10 2 2-2 5-3 10-2v17c-5-1-8 0-10 2-2-2-5-3-10-2zM14 7v17"/>',shop:'<path d="M5 10h18l-2 14H7zM10 10c0-8 8-8 8 0"/>',up:'<path d="M14 24V5M6 13l8-8 8 8"/>',play:'<path d="M9 5l13 9-13 9z"/>',map:'<path d="m3 7 7-3 8 3 7-3v17l-7 3-8-3-7 3zM10 4v17M18 7v17"/>',cards:'<rect x="4" y="7" width="12" height="17" rx="2"/><path d="m12 4 11 3-4 16"/>',turn:'<path d="M23 8v6h-6M22 14a9 9 0 1 0-2 6"/>',list:'<path d="M10 7h14M10 14h14M10 21h14M4 7h.01M4 14h.01M4 21h.01"/>',home:'<path d="m3 14 11-10 11 10M7 12v12h14V12"/>',star:'<path d="m14 3 3.500 7 7.500 1-5.500 5 1.500 8-7-4-7 4 1.500-8-5.500-5 7.500-1z"/>',bag:'<path d="M7 10h14l2 14H5zM10 10V7a4 4 0 0 1 8 0v3"/>',hammer:'<path d="m13 11 9 9-3 3-9-9M5 11l7-7 6 5-7 7z"/>',pick:'<path d="M5 8c6-5 13-4 18 2M14 8 7 24"/>',bulb:'<path d="M10 20h8M11 24h6M14 3a8 8 0 0 0-5 14c1 1 1 2 1 3h8c0-1 0-2 1-3a8 8 0 0 0-5-14z"/>',eye:'<path d="M3 14c5-8 17-8 22 0-5 8-17 8-22 0z"/><circle cx="14" cy="14" r="3"/>'};
A.ic=k=>`<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||''}</svg>`;
A.big=(a,t,v='',c='big',dis=0)=>`<button class="${c}" data-a="${a}" data-v="${v}" style="width:100%;margin-top:12px" ${dis?'disabled':''}>${t}</button>`;
A.buy=(a,v,t,d,price,{img='',own='',off=0,lv}={})=>`<div class="aco" ${img?'':'style="grid-template-columns:1fr auto"'}>${img?`<img alt="" src="${img}">`:''}<span><b>${t}</b><small>${d}</small>${lv!=null?`<em>${Array.from({length:lv[1]},(_,i)=>`<em class="spk" style="margin:0;background:${i<lv[0]?'#d8901e':'#12383e22'}"></em>`).join('')}</em>`:''}</span><button class="big" data-a="${a}" data-v="${v}" style="padding:8px 14px;font-size:16px;min-height:48px;margin:0" ${own||off?'disabled':''}>${own||price}</button></div>`;
A.study=o=>A.ask({free:1,title:o.title,each:(ok,st,q)=>{if(!ok)return'';const n=Math.max(1,Math.round(o.base()*api.mult(st)*(q.fast?1.5:1))),x=o.pay(n,st,q)||'';return`${o.icon??A.coin(20)} +${n} ${o.unit||'coins'}${x}`},done:o.done||(()=>{})});
A.held=new Set();{const b=$('abar'),off=()=>{A.held.clear();b.querySelectorAll('.dn1').forEach(x=>x.classList.remove('dn1'))},P=new Map(),k={ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',ArrowUp:'up',w:'up',' ':'drift',ArrowDown:'down',s:'down'};A.letgo=()=>{P.clear();off()};
b.addEventListener('pointerdown',e=>{const x=e.target.closest('[data-hold]');if(!x)return;e.preventDefault();P.set(e.pointerId,[x.dataset.hold,x]);A.held.add(x.dataset.hold);x.classList.add('dn1');});
// a thumb that slides from one arrow to the other changes direction without lifting
addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||!['left','right'].includes(p[0]))return;const x=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#abar [data-hold]');if(!x||x==p[1]||!['left','right'].includes(x.dataset.hold))return;p[1].classList.remove('dn1');P.set(e.pointerId,[x.dataset.hold,x]);if(![...P.values()].some(q=>q[0]==p[0]))A.held.delete(p[0]);A.held.add(x.dataset.hold);x.classList.add('dn1')});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(![...P.values()].some(q=>q[0]==p[0]))A.held.delete(p[0]);p[1].classList.remove('dn1')});b.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!run||!$('asheet').hidden||!k[e.key])return;if(!e.repeat)game?.key?.(k[e.key]);A.held.add(k[e.key]);if(e.key==' '||e.key.startsWith('Arrow'))e.preventDefault()});addEventListener('keyup',e=>A.held.delete(k[e.key]));addEventListener('blur',()=>A.letgo())}
/* touch: a tap, a drag, or two fingers to zoom */
const T=new Map();let moved=0,pinch0=0,downAt=0;
const xy=e=>{const r=$('astage').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
$('a2d').addEventListener('pointerdown',e=>{if(!run)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}const p=xy(e);T.set(e.pointerId,p);if(T.size==1){moved=0;downAt=performance.now();game.drag?.(0,0,'start',...p)}else if(game.thumbs?.()){moved=99;game.drag(0,0,'start',...p)}else{moved=99;game.drag?.(0,0,'end',...p);const[a,b]=[...T.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
$('a2d').addEventListener('pointermove',e=>{const o=T.get(e.pointerId);if(!o||!run)return;const p=xy(e),dx=p[0]-o[0],dy=p[1]-o[1];T.set(e.pointerId,p);if(T.size>1&&game.thumbs?.())return;if(T.size==2){const[a,b]=[...T.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch0>10&&d>10)game.pinch?.(pinch0/d);pinch0=d;return}if(T.size>2)return;moved+=Math.hypot(dx,dy);if(moved>9||game.raw?.())game.drag?.(dx,dy,'move',...p)});
for(const n of['pointerup','pointercancel'])$('a2d').addEventListener(n,e=>{if(!T.delete(e.pointerId)||!run)return;const p=xy(e);if(T.size){if(game.thumbs?.())game.drag(0,0,'start',...[...T.values()].at(-1));return}game.drag?.(0,0,'end',...p);if(n=='pointerup'&&moved<=9)game.tap?.(...p)});
$('a2d').addEventListener('wheel',e=>{if(run){e.preventDefault();game.pinch?.(e.deltaY>0?1.1:.9)}},{passive:false});
$('a2d').addEventListener('contextmenu',e=>e.preventDefault());
/* panels */
A.sheet=(html,on)=>{A.letgo();const s=$('asheet');s.innerHTML=`<button class="ax" data-a="close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M4 4 16 16M16 4 4 16"/></svg></button>${html}`;s.hidden=false;s.className='';s.scrollTop=0;onSheet=on||null;$('abar').hidden=true;$('say').textContent='';game?.covered?.(true)};
A.close=()=>{if($('asheet').hidden)return;$('asheet').hidden=true;$('asheet').className='';onSheet=null;asking=null;froz=null;$('abar').hidden=false;game?.covered?.(false)};
$('hopq').onclick=e=>{const b=e.target.closest('[data-h]');if(b&&!b.disabled)game?.test.jump(+b.dataset.h)};
$('asheet').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const k=b.dataset.a;if(froz&&!asking){if(k=='close')return thaw();if(k=='gstudy'){const f=froz;A.ask({free:1,own:1,pw:1,title:'Studying for glints',done:()=>{A.sheet(api.powerHtml(api.power()));froz=f;A.purse()}});return}if(k=='gbuy'){const p=api.power();if(api.glints()<p[2])return;const t=game.power?.()||'!Not in this game yet.';if(t[0]=='!'){thaw();return A.toast(t.slice(1),2600)}api.glintPay(p[2]);thaw();api.fx('win');A.toast(t,3600)}return}if(k=='close'){const a=asking;if(a?.keep)return;A.close();a?.done?.(a.res,true);if(!a?.pw)game?.closed?.();return}api.fx('tap');if(asking?.tap(k))return;(onSheet||game.panel)?.(k,b.dataset.v,b)};
A.bar=html=>{$('abar').innerHTML=html};$('abar').onclick=e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){api.fx('tap');game.panel(b.dataset.a,b.dataset.v,b)}};
A.top=html=>{if($('apills').dataset.h!=html){$('apills').dataset.h=html;$('apills').innerHTML=html}};$('apills').onclick=e=>{const b=e.target.closest('[data-a]');if(b){api.fx('tap');game.panel(b.dataset.a,b.dataset.v,b)}};
// glints: one purse for every game, and one special power in each
let froz=null;const thaw=()=>{const f=froz;froz=null;const s=$('asheet');s.innerHTML=f.h;s.className=f.c;onSheet=f.o;s.hidden=!f.on;$('abar').hidden=f.on;s.scrollTop=f.y;if(!f.on)game?.covered?.(false);A.purse()};
A.purse=()=>{$('aglt').innerHTML=api.glintIc(20)+`<i>${api.glints()}</i>`};
$('aglt').onclick=()=>{if(!run||froz||asking)return;const s=$('asheet'),keep={h:s.innerHTML,c:s.className,o:onSheet,on:!s.hidden,y:s.scrollTop},p=api.power();if(!p)return;A.letgo();api.fx('tap');A.sheet(api.powerHtml(p));froz=keep};
A.top0=1;let tt=0;A.toast=(t,ms=2600)=>{const e=$('atoast');e.textContent=t;e.hidden=!t;$('say').textContent=t;clearTimeout(tt);if(t)tt=setTimeout(()=>e.hidden=true,ms)};
/* questions: n of them, or until `need` are right, or `free` for as many as you like, each paying as it goes. each(ok,streak,k) says what an answer earned */
A.ask=o=>{
  let qs=api.qs(o.need?o.need*3+6:o.free?12:o.n),res={right:0,asked:0,streak:0,best:0};let i=0,q=null,shown=false,t0=0;
  const bar=()=>o.free||o.need==1&&!o.of?'<div class="aq0"></div>':o.need?`<div class="aq0">${Array.from({length:o.of||o.need},(_,k)=>`<i class="${k<(o.of?o.of-o.need:0)+res.right?'y':''}"></i>`).join('')}</div>`:`<div class="aq0">${Array.from({length:o.n},(_,k)=>`<i class="${k<res.log?.length?(res.log[k]?'y':'n'):''}"></i>`).join('')}</div>`;res.log=[];
  const over=()=>o.stop?.()?true:o.free?false:o.need?res.right>=o.need:res.asked>=o.n;
  const finish=()=>{asking=null;A.close();o.done?.(res)};
  const show=()=>{if(i&&i%qs.length==0&&(o.free||o.need)){const m=api.qs(12);if(m.length)qs=m;i=0}q=api.deal(qs[i++%qs.length]);shown=false;A.sheet(`<p class="aqt">${esc(o.title)}${res.streak>1?`<b>${res.streak} in a row</b>`:''}</p>${bar()}<h2 class="aqq">${api.bm(q.src)}${esc(q.q)}</h2>${api.cat(q.src)}${api.kid()&&api.speak?'<button class="plain" data-a="say" style="margin:0 0 10px">Read it to me</button>':''}<div class="aqo">${q.opts.map((x,k)=>`<button data-a="o${k}">${esc(x)}</button>`).join('')}</div><div id="aqr" role="status"></div>`);$('asheet').className='ask';asking=me;t0=performance.now();$('say').textContent=q.q};
  const me={res,pw:o.pw,keep:o.keep,done:(r,left)=>o.done?.(r,left),tap(k){
    if(k=='say'){api.speak(q.q+'. '+q.opts.join('. '));return true}if(k=='afin'){finish();return true}if(k=='anx'){over()?finish():show();return true}
    if(k[0]!='o'||shown)return false;shown=true;const ok=q.opts[+k.slice(1)]===q.right;res.asked++;res.log.push(ok);if(ok){res.right++;res.streak++;res.best=Math.max(res.best,res.streak)}else res.streak=0;const ms=performance.now()-t0,quick=ok&&api.fast(q,ms);res.fast=quick;if(quick)res.quick=(res.quick||0)+1;const g0=api.glints(),pays=api.record(q.src,ok,ms),gl=api.glints()-g0;if(gl)A.purse();
    document.querySelectorAll('#asheet .aqo button').forEach((b,j)=>{b.disabled=true;b.className=q.opts[j]===q.right?'good':j==+k.slice(1)?'bad':'dim'});const got=[o.each?.(ok,res.streak,res),gl?`${api.glintIc(20)} +${gl} glint${gl>1?'s':''}`:''].filter(Boolean).join('<br>');
    document.querySelector('#asheet .aq0')?.replaceWith(document.createRange().createContextualFragment(bar()));
    $('aqr').innerHTML=`${api.verdict(ok,ok&&pays===false?'You knew this one, so no sparks or glints':quick?'Quick! Bonus earned':'')}${ok&&o.free&&!o.own?api.streakLine(res.streak):''}${got?`<p class="agot">${got}</p>`:''}${ok?'':`<p style="font-weight:800">The right answer is: ${esc(q.right)}</p>`}<p>${esc(q.why||'')}</p>${api.bmw(q.src)}<button class="big" data-a="anx" style="width:100%;margin-top:12px">${over()?o.end||'Done':o.need&&!ok?'Try another one':'Next question'}</button>${o.free&&!over()?'<button class="plain" data-a="afin" style="width:100%;margin-top:10px">Stop here</button>':''}`;if(api.guessing(ok))api.cool($('aqr').querySelector('.big'));$('aqr').querySelector('.big').focus({preventScroll:true});$('aqr').scrollIntoView({block:'end'});return true}};
  if(!qs.length){A.toast('No questions are loaded. Pick some from the Quest tab.');return}show();
};
A.asking=()=>!!asking;
A.open=async g=>{
  const box=$('aload');box.hidden=false;box.innerHTML='<h2>Lighting the lanterns</h2><p>One moment while the place is painted.</p>';$('asheet').hidden=true;$('abar').hidden=false;$('abar').innerHTML='';$('apills').innerHTML='';$('apills').dataset.h='';$('atoast').hidden=true;
  await Promise.race([api.load(),new Promise(r=>setTimeout(r,15000))]);if($('arc').hidden)return;
  try{if(!stage())throw 0}catch{box.innerHTML='<h2>This game needs 3D</h2><p>Your browser couldn\'t start it. Try another browser or a newer phone.</p>';return}
  await new Promise(r=>setTimeout(r,30));game=g;P=[];F=[];T.clear();A.game=g;slow=slow||0;size();g.start(A);size();r3.compile(scene,cam);box.hidden=true;run=true;A.purse();last=performance.now();seen=0;bad=0;requestAnimationFrame(frame);
};
A.stop=()=>{if(!run&&!game)return;run=false;A.letgo();A.close();game?.stop?.();game=null;A.game=null};
A.swap=g=>{A.close();game?.stop?.();game=g;A.game=g;P=[];F=[];g.start(A);size()};
new ResizeObserver(()=>{if(run)size()}).observe($('astage'));
Object.defineProperty(A,'running',{get:()=>run});Object.defineProperty(A,'info',{get:()=>r3?.info.render});
return A;
}
