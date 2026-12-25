// Music and sound effects, all made in the browser. on() and music() say whether each is switched on.
function makeSound(on,music){
let ac=null,mg,sg,echo,noise,timer=0,song=null,next=0,pos=0;
const TUNES={ // key note, scale, beats a minute, lead voice, chords (one a bar), tune in eighth notes: scale steps, - is a rest
 camp:[57,'major',84,'bell',[0,4,5,3],'4-7-9-8-7-4-----2-4-5-7-4-------5-7-9-b-9-7-----4-5-4-2-0-------'],
 market:[60,'major',104,'pluck',[0,3,4,0,5,3,4,0],'0-2-4-4-5-7-5-4-4-2-1-2-4-------7-9-7-5-4-5-4-2-1-2-4-1-0-------'],
 hearth:[55,'major',92,'flute',[0,5,3,4],'4---2-4-7---5-4-5---3-5-4-------4---2-4-7---9-7-5-4-2-1-0-------'],
 scholars:[57,'dorian',96,'bell',[0,3,0,6],'0-4-3-2-4---7---6-5-4-2-3-------0-4-3-2-7---9---8-7-5-4-4-------'],
 harbour:[62,'mixo',100,'flute',[0,6,3,0],'0-1-2-4-4---5-4-6-5-4-2-3-------7-6-5-4-5---4-2-3-2-1-0-0-------'],
 wood:[52,'dorian',88,'flute',[0,0,3,6],'4---5-4-2---0---3-4-5-7-4-------7---8-7-5---4---3-2-1-2-0-------'],
 star:[59,'lydian',76,'bell',[0,1,0,4],'4---7---b---9---8---7---4-------3---4---8---7---9---6---7-------'],
 arts:[57,'minor',108,'pluck',[0,5,3,4],'0-2-4-7-6-4-2-4-5-3-0-3-4-------7-6-7-9-7-4-2-4-3-2-1-2-0-------'],
 garden:[54,'major',72,'flute',[0,5,3,4,0,3,4,0],'2---4---7---5-4-5---4---2-------3---5---9---7-5-4---1---0-------'],
 boss:[50,'minor',138,'pluck',[0,0,5,6],'0-0-4-3-2-0-1-2-0-0-5-4-3-2-1---0-0-4-3-7-6-4-3-5-4-3-2-1-2-4---']};
const SCALE={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11]};
function up(){
  if(!ac){ac=new (window.AudioContext||webkitAudioContext)();
    const out=ac.createDynamicsCompressor();out.threshold.value=-20;out.connect(ac.destination);
    mg=ac.createGain();mg.gain.value=.5;sg=ac.createGain();sg.gain.value=.55;
    const soft=ac.createBiquadFilter();soft.type='lowpass';soft.frequency.value=5200;soft.connect(out);mg.connect(soft);sg.connect(soft);
    echo=ac.createDelay(1);echo.delayTime.value=.31;const f=ac.createGain(),w=ac.createGain(),lp=ac.createBiquadFilter();f.gain.value=.32;w.gain.value=.26;lp.type='lowpass';lp.frequency.value=1900;echo.connect(lp).connect(f).connect(echo);lp.connect(w).connect(soft);
    const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b}
  if(ac.state!='running')ac.resume().catch(()=>{});return ac;
}
const hz=n=>440*2**((n-69)/12);
function note(to,type,f,t,len,v,att=.008,f2=0,wet=0){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g).connect(to);if(wet)g.connect(echo);o.start(t);o.stop(t+len+.03)}
function hiss(to,t,len,v,fr,fr2,q=.8,type='bandpass'){const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(fr,t);b.frequency.exponentialRampToValueAtTime(fr2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*.25);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(b).connect(g).connect(to);s.start(t,Math.random()*.5,len+.05)}
function bar(T,i,t,e){ // one eighth note of the song
  const [key,sc,,lead,ch,tune]=T,S=SCALE[sc],deg=d=>key+12*Math.floor(d/7)+S[((d%7)+7)%7],n=i%tune.length,loop=Math.floor(i/tune.length),c=ch[Math.floor(i/8)%ch.length],b=i%8,boss=T==TUNES.boss;
  const m=tune[n];
  // every fourth time round the tune rests, so it never wears out its welcome
  if(m!='-'&&loop%4!=3){let l=1;while(tune[n+l]=='-'&&l<6)l++;const f=hz(deg(parseInt(m,16))+12),len=Math.min(2.2,e*l+.35);
    if(lead=='bell'){note(mg,'sine',f,t,len+.5,.11,.006,0,1);note(mg,'sine',f*3,t,.35,.018)}
    if(lead=='flute'){note(mg,'triangle',f/2*2,t,len,.085,.05,0,1);note(mg,'sine',f*2,t,len*.7,.012,.06)}
    if(lead=='pluck'){note(mg,'triangle',f,t,.42,.12,.004,0,1);note(mg,'sine',f*2,t,.2,.025)}}
  if(b==0){for(const k of[0,2,4])note(mg,'triangle',hz(deg(c+k)),t,e*8.4,.026,e*1.4);note(mg,'sine',hz(deg(c)-12),t,e*3.6,.15,.015)}
  if(b==4)note(mg,'sine',hz(deg(c+(i%16<8?4:0))-12),t,e*3,.11,.015);
  if(b%2==1||boss)note(mg,'sine',hz(deg(c+[0,2,4,7,4,2,4,2][b])+(loop%2?12:0)),t,.4,.032,.006,0,1);
  if(loop>0||boss){if(b%2==1)hiss(mg,t,.05,.022,6500,5200,.7);if(b==0||b==4)note(mg,'sine',boss?120:95,t,.16,boss?.2:.09,.003,48)}
  if(boss&&(b==2||b==6))hiss(mg,t,.12,.05,1900,1300,.6);
}
function tick(){if(!song||!ac)return;const T=TUNES[song],e=30/T[2];if(next<ac.currentTime-.3)next=ac.currentTime+.08;while(next<ac.currentTime+.35){bar(T,pos++,next,e);next+=e}}
function play(name){ // null stops
  if(!music())name=null;if(name==song)return;song=name;clearInterval(timer);if(!mg&&!name)return;
  try{up();const t=ac.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(.0001,t,.12);if(!name)return;pos=0;next=t+.5;mg.gain.setTargetAtTime(name=='boss'?.42:.5,t+.45,.15);timer=setInterval(tick,90)}catch{}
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
return{play,fx,tone,refresh(){if(!music()){const s=song;play(null);return s}},get song(){return song},render:async(name,sec)=>{ // for checking the sound without speakers
  const OA=window.OfflineAudioContext,keep=ac;ac=null;const A=window.AudioContext;window.AudioContext=function(){const o=new OA(1,22050*sec,22050);o.resume=()=>Promise.resolve();return o};up();window.AudioContext=A;const o=ac;
  if(TUNES[name]){const T=TUNES[name],e=30/T[2];for(let i=0;i*e<sec-.5;i++)bar(T,i,.05+i*e,e)}else FX[name](.02,1);const b=await o.startRendering();ac=keep;mg=null;return Array.from(b.getChannelData(0))}};
}
