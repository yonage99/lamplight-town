// Music and sound effects, all made in the browser. on() and music() say whether each is switched on.
function makeSound(on,music){
let ac=null,mg,sg,echo,noise,desk,timer=0,song=null,next=0,pos=0;
// Every game has a song of its own; the first ten belong to Lantern Quest's districts.
// k key note, sc scale, bpm, m eighth notes in a bar, sw swing, lead/alt who plays the tune, o octave of the tune, comp/how the chords, bass, dr drums, A and B: chords (one a bar) and tune in scale steps, - is a rest
const old=(k,sc,bpm,lead,alt,comp,how,bass,dr,c,t)=>({k,sc,bpm,m:8,lead,alt,o:12,comp,how,bass,dr,A:[c,t]});
const TUNES={
 camp:old(57,'major',84,'piano','flute','guitar','arp','hold','brush',[0,4,5,3],'4-7-9-8-7-4-----2-4-5-7-4-------5-7-9-b-9-7-----4-5-4-2-0-------'),
 market:old(60,'major',104,'guitar','clar','piano','oom','two','brush',[0,3,4,0,5,3,4,0],'0-2-4-4-5-7-5-4-4-2-1-2-4-------7-9-7-5-4-5-4-2-1-2-4-1-0-------'),
 hearth:old(55,'major',92,'clar','piano','guitar','arp','hold','',[0,5,3,4],'4---2-4-7---5-4-5---3-5-4-------4---2-4-7---9-7-5-4-2-1-0-------'),
 scholars:old(57,'dorian',96,'harp','flute','strings','pad','two','brush',[0,3,0,6],'0-4-3-2-4---7---6-5-4-2-3-------0-4-3-2-7---9---8-7-5-4-4-------'),
 harbour:old(62,'mixo',100,'accord','flute','guitar','strum','two','shaker',[0,6,3,0],'0-1-2-4-4---5-4-6-5-4-2-3-------7-6-5-4-5---4-2-3-2-1-0-0-------'),
 wood:old(52,'dorian',88,'flute','harp','strings','pad','hold','',[0,0,3,6],'4---5-4-2---0---3-4-5-7-4-------7---8-7-5---4---3-2-1-2-0-------'),
 star:old(59,'lydian',76,'box','harp','strings','pad','hold','',[0,1,0,4],'4---7---b---9---8---7---4-------3---4---8---7---9---6---7-------'),
 arts:old(57,'minor',108,'marimba','clar','guitar','arp','two','shaker',[0,5,3,4],'0-2-4-7-6-4-2-4-5-3-0-3-4-------7-6-7-9-7-4-2-4-3-2-1-2-0-------'),
 garden:old(54,'major',72,'flute','piano','harp','arp','hold','',[0,5,3,4,0,3,4,0],'2---4---7---5-4-5---4---2-------3---5---9---7-5-4---1---0-------'),
 boss:old(50,'minor',138,'strings','brass','guitar','pulse','pulse','tom',[0,0,5,6],'0-0-4-3-2-0-1-2-0-0-5-4-3-2-1---0-0-4-3-7-6-4-3-5-4-3-2-1-2-4---'),
 // Acorn Cup: a bright fiddle-fair gallop
 kart:{k:60,sc:'major',bpm:156,m:8,lead:'accord',alt:'brass',o:12,comp:'guitar',how:'strum',bass:'walk',dr:'train',A:[[0,0,3,0,4,3,0,4],'4-457-4- 2-4-0--- 5-579-7- 4------- 8-868-4- 5-757-3- 4-2-4-7- 8---4---'],B:[[3,4,0,4],'a-a-9-7- 8-8-6-4- 7-9-7-4- 6-4-6-8-']},
 // Rooftop Run: a chase over the rooftops, big drums and brass, with a guitar to keep it warm
 dash:{k:50,sc:'dorian',bpm:138,m:8,lead:'brass',alt:'guitar',o:12,comp:'strings',how:'pulse',bass:'pulse',dr:'chase',A:[[0,0,6,6,2,3,6,0],'0--0-4-- 7---4--- 8--8-6-- 3---6--- 9--9-b-- a--7-5-- 8-6-3-6- 7-------'],B:[[2,3,6,4],'b--b-9-6 a--a-7-5 8--8-6-3 4-6-8---']},
 // the farm: a slow, sunny shuffle
 farm:{k:55,sc:'major',bpm:98,m:8,sw:.22,lead:'flute',alt:'guitar',o:12,comp:'guitar',how:'strum',bass:'two',dr:'brush',A:[[0,3,0,4,0,3,4,0],'2-4-7-4- 5-3-5-7- 4-2-0-2- 1---4--- 2-4-7-9- a-9-7-5- 6-4-1-4- 0-------'],B:[[5,3,0,4],'9-7-5-7- 5-7-a-7- 9-7-4-2- 4-6-8---']},
 // the jam jars: a marimba waltz
 jam:{k:60,sc:'major',bpm:138,m:6,lead:'marimba',alt:'clar',o:12,comp:'piano',how:'oom',bass:'hold',dr:'brush',A:[[0,5,3,4,0,5,3,0],'4-2-4- 7---5- 3-5-7- 6---4- 4-7-9- c-9-7- 5-7-3- 0-----'],B:[[3,0,1,4],'a-9-a- 9-7-4- 8-5-3- 6-8-b-']},
 // the toy box: a wind-up march
 toys:{k:65,sc:'major',bpm:122,m:8,lead:'box',alt:'marimba',o:12,comp:'pizz',how:'oom',bass:'two',dr:'march',A:[[0,4,0,4,3,0,4,0],'4-4-2-4- 6-4-1-4- 7-7-4-7- 8-6-4--- a-a-7-5- 9-7-4-2- 1-4-6-8- 7-------'],B:[[5,2,3,4],'9-9-7-5- 6-9-b-9- a-7-5-3- 4-6-8---']},
 // the kitchen: cafe swing
 cook:{k:58,sc:'major',bpm:118,m:8,sw:.3,lead:'clar',alt:'piano',o:12,comp:'piano',how:'stab',bass:'walk',dr:'swing',A:[[0,5,1,4,0,5,1,4],'4-7--4-- 5-9--7-- 8-5--3-- 6---4--- 4-7--9-- c--97-5- 3-5--8-- 4-------'],B:[[3,3,0,4],'a--9a-7- 5-7--a-- 9--79-4- 6-8--b--']},
 // building islands: soft piano
 // Tinker Trail: a cheerful workshop tune, clarinet and plucked strings over a walking bass
 rig:{k:55,sc:'major',bpm:112,m:8,sw:.14,lead:'clar',alt:'pizz',o:12,comp:'guitar',how:'pulse',bass:'pulse',dr:'brush',A:[[0,5,3,4,0,5,1,4],'0-2-4--- 5-4-2--- 3-5-7--- 6-4-1--- 4--2-0-- 5-7-9--- 8-6-5-3- 4-------'],B:[[3,0,1,4],'7-5-3-5- 4-2-0-2- 1-3-5-8- 6---4---']},
 cubs:{k:60,sc:'major',bpm:74,m:8,lead:'piano',alt:'harp',o:0,comp:'strings',how:'pad',bass:'hold',dr:'',arp:'piano',A:[[0,2,3,0,5,3,1,4],'4---7--- 6---9--- a---7-5- 4------- 9---7-5- 5---3--- 3---5--- 4-------'],B:[[3,4,2,5],'7---a--- 8---b--- 9---6--- 7-5-----']},
 // moths in the garden: tiptoe strings
 moth:{k:57,sc:'minor',bpm:112,m:8,lead:'pizz',alt:'clar',o:12,comp:'pizz',how:'oom',bass:'two',dr:'shaker',A:[[0,0,3,0,5,3,4,0],'0-2-4-2- 0---4--- 3-5-7-5- 4---2--- 5-7-9-7- 5-3-5-7- 6-4-1-4- 0-------'],B:[[5,6,0,4],'9-7-5-7- a-8-6-8- b-9-7-4- 8-6-4---']},
 // the glass garden: a harp in the moonlight
 glass:{k:62,sc:'lydian',bpm:100,m:6,lead:'box',alt:'flute',o:0,comp:'harp',how:'arp',bass:'hold',dr:'',A:[[0,1,0,1,5,3,1,0],'4---7- 5---8- 7---b- 8----- 9---7- a---7- 8-5-3- 4-----'],B:[[3,0,1,4],'c---a- b---9- a-8-5- 6-----']},
 // the village and its walls: a lute by the fire, then drums on the wall
 hold:{k:50,sc:'dorian',bpm:94,m:8,lead:'harp',alt:'flute',o:12,comp:'guitar',how:'arp',bass:'hold',dr:'hand',A:[[0,6,0,4,0,3,6,0],'0-2-4-2- 1-3-6--- 4-7-4-2- 1---4--- 7-9-7-4- 5-7-5-3- 1-3-1--- 0-------'],B:[[3,0,6,4],'a---9-7- 9---7-4- 8-6-3-6- 4-------']},
 siege:{k:50,sc:'minor',bpm:142,m:8,lead:'brass',alt:'strings',o:12,comp:'strings',how:'pulse',bass:'pulse',dr:'tom',A:[[0,0,5,6,0,3,5,4],'0--0-2-4 4--2-0-- 5--5-7-9 8--6-3-- 7--7-9-b a--7-5-- 9-7-5-7- 8---4---'],B:[[5,6,0,0],'c--9-7-5 d--a-8-6 b--9-7-4 7-------']},
 // the lantern glades, and a match between creatures
 wild:{k:57,sc:'dorian',bpm:100,m:8,lead:'flute',alt:'harp',o:12,comp:'harp',how:'arp',bass:'two',dr:'hand',A:[[0,3,0,3,6,0,3,4],'4-5-7--- 5-3-0--- 4-5-7-9- a------- 8-6-3-6- 7-4-2--- 5-7-a-7- 8---6---'],B:[[2,6,3,0],'9-b-9-6- 8-a-8-6- 7-5-3-5- 4-------']},
 duel:{k:55,sc:'minor',bpm:134,m:8,lead:'strings',alt:'marimba',o:12,comp:'guitar',how:'pulse',bass:'walk',dr:'hand',A:[[0,6,5,4,0,6,5,4],'7-7-4-7- 8---6-3- 7-5-2-5- 6---4--- b-b-9-7- a---8-6- 9-7-5-7- 8-------'],B:[[3,0,3,4],'a-7-5-7- 9-7-4-2- 5-7-a-7- 8-6-4---']},
 // Burrow Lane: the street, a room at home, and up in the clouds
 burrow:{k:60,sc:'major',bpm:104,m:8,sw:.25,lead:'guitar',alt:'accord',o:12,comp:'guitar',how:'strum',bass:'two',dr:'shaker',A:[[0,5,3,4,0,5,3,4],'7--4-5-- 7--9-5-- a--7-5-- 4---1--- 7--4-7-- 9--c-9-- a--9-7-- 8-------'],B:[[3,0,1,4],'5-7-a--- 9-7-4--- 5-8-5-3- 4-6-8---']},
 nook:{k:53,sc:'major',bpm:108,m:6,lead:'piano',alt:'clar',o:12,comp:'guitar',how:'arp',bass:'hold',dr:'',A:[[0,3,0,4,5,3,4,0],'4---2- 5---3- 4-7-9- 8----- 9---7- a-7-5- 6-4-1- 0-----'],B:[[3,0,5,4],'7---a- 9---7- 9-7-5- 6-----']},
 cloud:{k:64,sc:'lydian',bpm:122,m:8,lead:'marimba',alt:'flute',o:0,comp:'harp',how:'arp',bass:'two',dr:'shaker',A:[[0,1,0,1,0,1,4,0],'4-7-9-7- 8-5-8--- b-9-7-4- 5---8--- 4-7-b-9- a-c-a-8- b-8-6-4- 7-------'],B:[[5,1,5,1],'9-c-9-7- a-8-5-8- 9-7-5-7- 8-------']}
};
for(const T of Object.values(TUNES))for(const x of[T.A,T.B])if(x)x[1]=x[1].replace(/ /g,'');
const SCALE={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11]};
function up(){
  if(!ac){ac=new (window.AudioContext||webkitAudioContext)();
    const out=ac.createDynamicsCompressor();out.threshold.value=-20;out.connect(ac.destination);
    mg=ac.createGain();mg.gain.value=.5;sg=ac.createGain();sg.gain.value=.55;kept={};waves={};
    const soft=ac.createBiquadFilter();soft.type='lowpass';soft.frequency.value=8500;soft.connect(out);mg.connect(soft);sg.connect(soft);
    echo=ac.createDelay(1);echo.delayTime.value=.31;const f=ac.createGain(),w=ac.createGain(),lp=ac.createBiquadFilter();f.gain.value=.32;w.gain.value=.26;lp.type='lowpass';lp.frequency.value=1900;echo.connect(lp).connect(f).connect(echo);lp.connect(w).connect(soft);
    const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
    // the band sits in a small wooden room: each player has a place, and the walls answer back
    const sr=ac.sampleRate,im=ac.createBuffer(2,sr*1.700|0,sr);for(let c=0;c<2;c++){const h=im.getChannelData(c);let l=0;for(let i=0;i<h.length;i++){const k=i/h.length;l+=((Math.random()*2-1)-l)*(.65-.5*k);h[i]=i<sr*.012?0:l*(1-k)**3.200}}
    const room=ac.createConvolver();room.buffer=im;const rg=ac.createGain();rg.gain.value=.5;room.connect(rg).connect(mg);const band=ac.createGain();band.gain.value=.9;band.connect(mg);desk={};
    for(const[k,pan,wet]of[['lead',.08,.42],['comp',-.28,.32],['bass',0,.05],['drums',.18,.14]]){const g=ac.createGain(),p=ac.createStereoPanner?.(),w=ac.createGain();w.gain.value=wet;if(p){p.pan.value=pan;g.connect(p).connect(band)}else g.connect(band);g.connect(w).connect(room);desk[k]=g}}
  if(ac.state!='running')ac.resume().catch(()=>{});return ac;
}
const hz=n=>440*2**((n-69)/12);
function note(to,type,f,t,len,v,att=.008,f2=0,wet=0){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g).connect(to);if(wet)g.connect(echo);o.start(t);o.stop(t+len+.03)}
function hiss(to,t,len,v,fr,fr2,q=.8,type='bandpass'){const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(fr,t);b.frequency.exponentialRampToValueAtTime(fr2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*.25);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(b).connect(g).connect(to);s.start(t,Math.random()*.5,len+.05)}
// ---- instruments. Anything struck or plucked is worked out once a note, the way the real thing rings, then kept
const RING={ // partials: [times the note, how loud, seconds to fade]
 piano:[[1,1,1.500],[2.003,.42,1],[3.010,.2,.7],[4.020,.1,.45],[5.040,.05,.3],[1.002,.5,2.200]],
 marimba:[[1,1,.62],[3.930,.2,.14],[9.200,.07,.05]],
 box:[[1,1,1.700],[2.990,.24,.9],[6.250,.12,.35],[1.003,.4,1.900]],
 harp:[[1,1,1.900],[2,.34,1.100],[3.001,.14,.7],[4.002,.06,.4]]};
let kept={};
function ring(kind,n){
  const id=kind+n;if(kept[id])return kept[id];const sr=ac.sampleRate,f=hz(n);let d;
  if(RING[kind]){const P=RING[kind],low=Math.min(1.500,(440/f)**.35);d=new Float32Array(sr*Math.min(3,P[0][2]*1.700*low)|0);
    for(const[m,v,s]of P){const w=2*Math.PI*f*m/sr;if(w>2.800)continue;const r=Math.exp(-3/(s*low*sr)),c=2*r*Math.cos(w),q=r*r;let y1=0,y2=-v*Math.sin(w)/r;for(let i=0;i<d.length;i++){const y=c*y1-q*y2;y2=y1;y1=y;d[i]+=y}}
    if(kind=='piano'||kind=='marimba'){let l=0;for(let i=0;i<sr*.018;i++){l+=((Math.random()*2-1)-l)*.18;d[i]+=l*.5*(1-i/(sr*.018))}}}
  else{ // a plucked string: a burst of noise going round and round, losing its edge each time
    const K={guitar:[.42,.9965,2.200],pizz:[.3,.978,.55],bass:[.16,.9975,1.600]}[kind],L=sr/f,N=Math.floor(L-.5),fr=L-.5-N,b=new Float32Array(N+1);let l=0,m=0;for(let i=0;i<=N;i++){l+=((Math.random()*2-1)-l)*K[0];b[i]=l;m+=l/(N+1)}for(let i=0;i<=N;i++)b[i]-=m;
    d=new Float32Array(sr*K[2]|0);const g=K[1]**(Math.max(1,220/f));for(let i=0;i<d.length;i++){const x=i<=N?b[i]:g*(.5*((1-fr)*(d[i-N]+(d[i-N-1]||0))+fr*((d[i-N-1]||0)+(d[i-N-2]||0))));d[i]=x}}
  let top=0;for(const x of d)top=Math.max(top,Math.abs(x));const a=sr*.0015,z=Math.min(d.length,sr*.06);for(let i=0;i<d.length;i++)d[i]*=(i<a?i/a:1)*Math.min(1,(d.length-i)/z)/top;
  const u=ac.createBuffer(1,d.length,sr);u.getChannelData(0).set(d);return kept[id]=u}
let waves={};
const BLOW={flute:[[1,.16,.05,.012],.07,3200,.0075],clar:[[1,.05,.45,.04,.2,.03,.08],.045,2300,.004],accord:[[1,.55,.38,.24,.2,.1,.08],.05,2600,0],brass:[[1,.8,.62,.42,.26,.16,.1,.06],.055,1900,.004],strings:[[1,.52,.36,.26,.2,.15,.12,.09,.07],.12,2100,.005]};
function blow(to,kind,n,t,len,v){ // anything blown or bowed holds its note, with a little shake in it
  const[h,at,cut,vib]=BLOW[kind],f=hz(n);const w=waves[kind]??=ac.createPeriodicWave(new Float32Array(h.length+1),new Float32Array([0,...h]));const g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=.4;lp.frequency.setValueAtTime(cut*.5+f,t);lp.frequency.linearRampToValueAtTime(cut+f,t+at*2);
  const rel=kind=='strings'?.3:.13,hold=Math.max(at+.02,len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setTargetAtTime(v*.78,t+at,.25);g.gain.setTargetAtTime(0,t+hold,rel/3);
  const two=kind=='strings'||kind=='accord',end=t+hold+rel*2;let sh;if(vib){sh=ac.createOscillator();sh.frequency.value=5.200;const d=ac.createGain();d.gain.setValueAtTime(0,t);d.gain.linearRampToValueAtTime(f*vib,t+Math.min(.45,len));sh.connect(d);sh.start(t);sh.stop(end);sh.d=d}
  for(const c of two?[-6,6]:[0]){const o=ac.createOscillator();o.setPeriodicWave(w);o.frequency.value=f;o.detune.value=c;sh?.d.connect(o.frequency);o.connect(lp);o.start(t);o.stop(end)}
  lp.connect(g).connect(to);if(kind=='flute')hiss(to,t,.09,v*.35,f*2,f*2.500,2)}
const LOUD={piano:.3,marimba:.34,box:.17,harp:.25,guitar:.27,pizz:.32,bass:.5,flute:.13,clar:.11,accord:.062,brass:.075,strings:.055};
function voice(role,kind,n,t,len,v=1){const to=desk[role];v*=LOUD[kind]*(.9+Math.random()*.2);t+=Math.random()*.008;if(BLOW[kind])return blow(to,kind,n,t,len,v);
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ring(kind,n);g.gain.setValueAtTime(v,t);const cut={guitar:len+.5,bass:len}[kind];if(cut){g.gain.setValueAtTime(v,t+cut);g.gain.setTargetAtTime(0,t+cut,.07)}s.connect(g).connect(to);s.start(t);s.stop(t+Math.min(s.buffer.duration,cut?cut+.4:9))}
const kick=(t,v)=>note(desk.drums,'sine',105,t,.2,v*.34,.003,44),brush=(t,v,l=.13)=>hiss(desk.drums,t,l,v*.1,2600,1800,.5),hat=(t,v)=>hiss(desk.drums,t,.045,v*.05,8200,7000,.8),tom=(t,v,f=130)=>{note(desk.drums,'sine',f,t,.26,v*.32,.003,f*.55);hiss(desk.drums,t,.04,v*.05,900,400)};
const DRUM={ // b is the eighth note in the bar, m how many there are
 brush:(b,t,m)=>{if(b==0)kick(t,.6);if(m==6?b==2||b==4:b==2||b==6)brush(t,.75);else if(b%2)brush(t,.25,.07)},
 shaker:(b,t)=>{hat(t,b%2?.65:1);if(b==0||b==5)kick(t,.5)},
 train:(b,t)=>{brush(t,b%4==2?1.100:.4,.08);if(b%4==0)kick(t,.9)},
 four:(b,t)=>{if(b%2==0)kick(t,.8);else hat(t,1);if(b%4==2)brush(t,.9)},
 march:(b,t)=>{if(b%4==0)kick(t,.8);if(b%4==2||b==7)brush(t,.9,.09)},
 swing:(b,t)=>{if(b%2==0||b%4==3)hat(t,b%4==2?1.300:.8);if(b%4==2)brush(t,.45);if(b==0)kick(t,.5)},
 hand:(b,t)=>{if(b==0||b==3)tom(t,.75,105);if(b==2||b==6)tom(t,.4,185);if(b%2)hat(t,.4)},
 chase:(b,t)=>{if(b==0||b==3||b==6)tom(t,b?.7:1,b==6?150:110);if(b%4==0)kick(t,.8);if(b%4==2)brush(t,.6,.09);if(b%2)hat(t,.55)},
 tom:(b,t)=>{if(b%4==0)kick(t,1.100);if(b==3||b==6||b==7)tom(t,.8,b==3?150:115);if(b%4==2)brush(t,.9,.1)}};
function where(T,i){const a=T.A[1].length,b=T.B?T.B[1].length:0,form=T.B?[0,0,1,0]:[0],all=form.reduce((n,x)=>n+(x?b:a),0);let n=i%all,j=0;while(n>=(form[j]?b:a)){n-=form[j]?b:a;j++}const pass=Math.floor(i/all)*form.length+j;return{part:form[j]?T.B:T.A,n,pass,b:form[j]}}
function bar(T,i,t,e){ // one eighth note of the song
  const S=SCALE[T.sc],deg=d=>T.k+12*Math.floor(d/7)+S[((d%7)+7)%7],{part,n,pass,b:mid}=where(T,i),[ch,tune]=part,m=T.m,b=n%m,c=ch[Math.floor(n/m)%ch.length];if(b%2&&T.sw)t+=e*T.sw;const full=pass>0||n>=m*2||m*e*4<4;
  // the tune goes round between two players, so it never wears out its welcome
  if(tune[n]!='-'){let l=1;while(tune[n+l]=='-'&&l<m)l++;voice('lead',(mid||pass%4==3)&&T.alt?T.alt:T.lead,deg(parseInt(tune[n],16))+T.o,t,e*l*.92,b==0?1:.86)}
  // chords sit in the middle, never far from the last one
  const mids=[0,2,4].map(k=>{let x=deg(c+k);while(x>67)x-=12;while(x<54)x+=12;return x}).sort((x,y)=>x-y),how=T.how,C=(l,v,ns=mids,gap=0)=>ns.forEach((x,j)=>voice('comp',T.comp,x,t+j*gap,l,v));
  if(how=='pad'&&b==0)C(e*m*.96,.8);
  if(how=='arp')voice('comp',T.comp,[mids[0],mids[1],mids[2],mids[0]+12,mids[2],mids[1]][m==6?b:[0,1,2,3,2,1,2,1][b]%6],t,e*2,b?.55:.75);
  if(how=='oom'&&(m==6?b==2||b==4:b%4==2))C(e*.7,.5);
  if(how=='strum'&&(b==0||b==3||b==4||b==6||b==7&&pass%2))C(e*(b==0?2:1),b==0?.5:.34,b==3||b==7?[...mids].reverse():mids,.014);
  if(how=='stab'&&(b==1||b==4&&pass%2||b==5))C(e*.8,.42);
  if(how=='pulse')C(e*.55,b%4==0?.6:.38,b%4==0?mids:mids.slice(0,2));
  if(T.arp&&b%2==1)voice('comp',T.arp,mids[(b>>1)%3]+(b>4?12:0),t,e*2,.3);
  let r=deg(c);while(r>47)r-=12;while(r<34)r+=12;const fifth=r+(deg(c+4)-deg(c)),nx=(()=>{let x=deg(ch[(Math.floor(n/m)+1)%ch.length]);while(x>47)x-=12;while(x<34)x+=12;return x})(),B=(x,l,v=1)=>voice('bass','bass',x,t,l,v);
  if(T.bass=='hold'&&b==0)B(r,e*m*.9);if(T.bass=='two'){if(b==0)B(r,e*3);if(b==4)B(fifth>50?fifth-12:fifth,e*2.500,.8)}
  if(T.bass=='walk'&&b%2==0)B([r,r+(deg(c+2)-deg(c)),fifth,nx+(nx>r?-1:1)*(nx==r?-2:1)][b/2],e*1.700,b?.75:.95);
  if(T.bass=='pulse')B(b==7?fifth-12<34?fifth:fifth-12:r,e*.8,b%4?.55:.95);
  if(T.dr&&full)DRUM[T.dr](b,t,m)}
function tick(){if(!song||!ac)return;const T=TUNES[song],e=30/T.bpm;if(next<ac.currentTime-.3)next=ac.currentTime+.08;while(next<ac.currentTime+.35){bar(T,pos++,next,e);next+=e}}
function play(name){ // null stops
  if(!music())name=null;if(name==song)return;song=name;clearInterval(timer);if(!mg&&!name)return;
  try{up();const t=ac.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(.0001,t,.12);if(!name)return;pos=0;next=t+.5;mg.gain.setTargetAtTime(TUNES[name].g||.5,t+.45,.15);timer=setInterval(tick,90)}catch{}
}
// effects: short, soft and a little different every time; the busiest ones can't pile up
const seen={},wait={coin:.07,hit:.05,swing:.09,jump:.08,step:.1,spark:.07};let run=0;
const FX={
 swing:(t,r)=>hiss(sg,t,.13,.1,900*r,2100*r,.9),
 hit:(t,r)=>{note(sg,'sine',190*r,t,.13,.3,.003,70);hiss(sg,t,.06,.12,1500*r,600,.7)},
 crit:(t,r)=>{note(sg,'sine',230*r,t,.2,.34,.003,62);hiss(sg,t,.09,.15,2300,700,.7);note(sg,'sine',1320,t+.02,.3,.05,.004,0,1)},
 hurt:t=>{note(sg,'triangle',240,t,.22,.2,.005,120);hiss(sg,t,.1,.07,700,300)},
 jump:(t,r)=>note(sg,'sine',250*r,t,.13,.075,.01,430*r),
 jump2:(t,r)=>{note(sg,'sine',340*r,t,.15,.075,.01,600*r);hiss(sg,t,.1,.03,2500,3800)},
 spring:t=>note(sg,'sine',200,t,.3,.14,.01,720),
 roll:(t,r)=>hiss(sg,t,.24,.1,500*r,1300*r,.7),
 coin:t=>{const n=[76,79,81,84,86][run++%5];note(sg,'sine',hz(n),t,.22,.055,.003,0,1);note(sg,'sine',hz(n+12),t,.12,.014)},
 heart:t=>{note(sg,'sine',523,t,.25,.09);note(sg,'sine',784,t+.08,.35,.09,.01,0,1)},
 acorn:t=>[72,76,79,84].forEach((n,i)=>note(sg,'sine',hz(n),t+i*.07,.5,.09,.005,0,1)),
 chest:t=>{hiss(sg,t,.12,.1,500,900);[67,72,76,79].forEach((n,i)=>note(sg,'triangle',hz(n),t+.08+i*.07,.5,.08,.005,0,1))},
 wood:(t,r)=>{note(sg,'triangle',170*r,t,.09,.2,.002,90);hiss(sg,t,.05,.1,1100,500)},
 free:t=>[64,67,72,76].forEach((n,i)=>note(sg,'sine',hz(n),t+i*.09,.6,.09,.01,0,1)),
 magic:(t,r)=>{[84,88,91].forEach((n,i)=>note(sg,'sine',hz(n)*r,t+i*.035,.4,.045,.005,0,1));hiss(sg,t,.25,.04,2500,5200)},
 frost:t=>{[96,91,88,84].forEach((n,i)=>note(sg,'sine',hz(n),t+i*.04,.5,.04,.004,0,1));hiss(sg,t,.4,.07,5000,2200)},
 thunder:t=>{hiss(sg,t,.7,.26,420,70,.5,'lowpass');note(sg,'sine',80,t,.6,.3,.01,36)},
 slam:t=>{note(sg,'sine',95,t,.35,.36,.004,38);hiss(sg,t,.2,.12,400,120,.6,'lowpass')},
 throw:(t,r)=>note(sg,'sine',330*r,t,.16,.05,.01,210*r),
 block:t=>{note(sg,'triangle',520,t,.18,.1);note(sg,'sine',780,t,.25,.05,.004,0,1)},
 lamp:t=>[67,71,74].forEach((n,i)=>note(sg,'sine',hz(n),t+i*.1,.8,.07,.02,0,1)),
 yes:t=>{note(sg,'sine',hz(76),t,.3,.13,.008,0,1);note(sg,'sine',hz(83),t+.11,.55,.13,.008,0,1)},
 no:t=>{note(sg,'triangle',hz(57),t,.24,.13,.015);note(sg,'triangle',hz(53),t+.15,.4,.12,.015)},
 level:t=>[60,64,67,72,76,79].forEach((n,i)=>note(sg,'triangle',hz(n),t+i*.075,.7,.08,.006,0,1)),
 win:t=>[67,72,76,79,84].forEach((n,i)=>note(sg,'sine',hz(n),t+i*.11,.9,.1,.01,0,1)),
 buy:t=>{note(sg,'sine',hz(79),t,.18,.08,.004,0,1);note(sg,'sine',hz(84),t+.07,.35,.08,.004,0,1)},
 drink:t=>[0,1,2].forEach(i=>note(sg,'sine',300+i*70,t+i*.09,.09,.1,.01,420+i*80)),
 page:t=>{hiss(sg,t,.16,.12,2200,4200);hiss(sg,t+.12,.12,.08,3000,1800)},
 forge:t=>{note(sg,'triangle',1180,t,.5,.07,.002,0,1);note(sg,'sine',1770,t,.6,.05,.002,0,1);hiss(sg,t,.05,.12,3000,1500)},
 tap:t=>note(sg,'sine',620,t,.07,.05)
};
function fx(name){if(!on()||!FX[name])return;try{up();const t=ac.currentTime;if(t-(seen[name]??-9)<(wait[name]||.03))return;seen[name]=t;FX[name](t+.002,.93+Math.random()*.14)}catch{}}
function tone(...ns){if(!on())return;try{up();const t=ac.currentTime;ns.forEach((f,i)=>note(sg,'sine',f,t+i*.09,.5,.12,.012,0,1))}catch{}}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():song&&ac.resume()});
return{play,fx,tone,refresh(){if(!music()){const s=song;play(null);return s}},get song(){return song},tunes:TUNES,render:async(name,sec)=>{ // for checking the sound without speakers
  const OA=window.OfflineAudioContext,keep=ac;ac=null;const A=window.AudioContext;window.AudioContext=function(){const o=new OA(1,22050*sec,22050);o.resume=()=>Promise.resolve();return o};up();window.AudioContext=A;const o=ac;
  if(TUNES[name]){const T=TUNES[name],e=30/T.bpm;for(let i=0;i*e<sec-.5;i++)bar(T,i,.05+i*e,e)}else FX[name](.02,1);const b=await o.startRendering();ac=keep;mg=null;kept={};waves={};if(keep){ac=null;song=null;clearInterval(timer)}return Array.from(b.getChannelData(0))}};
}
