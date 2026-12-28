/* The Lantern Pass: a season of rewards earned with right answers.
   Every reward is something to wear. Nothing here makes a game easier, and no game is locked. */

// ids must sort in order (s01, s02 ...). The same ids and end dates are in supabase/functions/_shared/pass.js.
const SEASONS=[{id:'s01',name:'Winter Lights',start:'2026-12-28',end:'2027-03-01'}];
const PASS_TIERS=30, PASS_STEP=400;

// Looks that only the pass gives. Hats and scarves are added to the shop's own lists, so the numbers follow on from those.
const PASS_SCARF=[['Ice','pass','#a9dcee','#7fbcd6'],['Plum','pass','#7a3f86','#5b2c66'],['Spun gold','pass','#f5c542','#c98f12']];
const PASS_HAT=[
 ['Earmuffs','pass','<path d="M29 44C29 4 97 4 97 44" fill="none" stroke="#3a4f86" stroke-width="5"/><circle cx="28" cy="46" r="10" fill="#fffdf8"/><circle cx="98" cy="46" r="10" fill="#fffdf8"/><circle cx="28" cy="46" r="5" fill="#a9dcee"/><circle cx="98" cy="46" r="5" fill="#a9dcee"/>'],
 ['Antlers','pass','<path d="M46 25Q34 16 34 3M39 14Q31 14 26 9M80 25Q92 16 92 3M87 14Q95 14 100 9" fill="none" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M42 26q21-9 42 0" fill="none" stroke="#d8513b" stroke-width="5" stroke-linecap="round"/><circle cx="63" cy="22" r="4.500" fill="#f2b23e"/>'],
 ['Stargazer hat','pass','<path d="M44 27Q58 14 66 0q8 3 6 8 7 8 10 19z" fill="#3a3f8f"/><ellipse cx="63" cy="27" rx="38" ry="6.500" fill="#2b2f70"/><path d="M45 25q18 6 36 0" fill="none" stroke="#ffd25e" stroke-width="3.500"/><path d="M64 11l1.500 3.500 3.500 1.500-3.500 1.500L64 21l-1.500-3.500L59 16l3.500-1.500z" fill="#ffd25e"/><circle cx="74" cy="20" r="1.600" fill="#fff"/><circle cx="55" cy="21" r="1.400" fill="#fff"/>'],
 ['Ice crown','pass','<path d="M40 30 36 10l10 9 6-15 11 11L74 4l6 15 10-9-4 20q-23 6-46 0z" fill="#bfe9f7"/><path d="M63 15 74 4l6 15 10-9-4 20q-11 3-23 3z" fill="#8fcbe6"/><circle cx="63" cy="25" r="3.500" fill="#fff"/><circle cx="50" cy="25" r="2.500" fill="#fff"/><circle cx="76" cy="25" r="2.500" fill="#fff"/>'],
 ['Candle crown','pass','<path d="M37 29q26-10 52 0" fill="none" stroke="#3f7d4f" stroke-width="8" stroke-linecap="round"/><path d="M46 22V11M63 19V7M80 22V11" stroke="#fffdf8" stroke-width="5"/><path d="M46 10q-4-4 0-9 4 5 0 9zM63 6q-4-3 0-7 4 4 0 7zM80 10q-4-4 0-9 4 5 0 9z" fill="#ffb52e"/><circle cx="54" cy="25" r="3" fill="#d8513b"/><circle cx="72" cy="25" r="3" fill="#d8513b"/>']];
// name, then the coat's three oranges, its light fur, and its dark paws and ears
const COAT=[['Classic red'],
 ['Arctic','#dfe9f0','#eef4f8','#b9cbd8','#ffffff','#5b6b7c'],
 ['Rose','#d9738c','#e58aa0','#b4506b','#fff0f2','#5a2636'],
 ['Midnight','#39416f','#485187','#272d52','#c9d2f2','#14172e'],
 ['Northern lights','#2f9d94','#45b8a6','#5b4aa8','#eafff6','#2a2158'],
 ['Cinnamon','#9a5a34','#ad6b41','#74401f','#f8e6cf','#3b2013']];
// name, then the lantern's glass, flame and glow
const LIGHT=[['Lamplight'],
 ['Frost','#c9f0ff','#4aa3d8','#9fe0ff'],
 ['Violet star','#dcc6ff','#7b4fd0','#c3a0ff'],
 ['Aurora','#b9f7d2','#1fa37a','#7ff0c0'],
 ['Ember','#ffb48a','#c22f1c','#ff8a5c']];

const COAT_BASE=['#e56a35','#ee7a40','#c4501f','#fff6e8','#4a2620'];
const coatOn=(svg,i)=>{const c=COAT[i|0];return c?.[1]?svg.replace(/#[0-9a-f]{6}/g,x=>{const n=COAT_BASE.indexOf(x);return n<0?x:c[n+1]}):svg};
function lightOn(svg,i){
  const l=LIGHT[i|0];if(!l?.[1])return svg;
  const glow=`<defs><radialGradient id="glow-l${i|0}"><stop offset="0" stop-color="${l[3]}" stop-opacity=".9"/><stop offset="1" stop-color="${l[3]}" stop-opacity="0"/></radialGradient></defs>`;
  return svg.replace(/<svg[^>]*>/,m=>m+glow).replace('url(#glow)',`url(#glow-l${i|0})`).replace('#ffd25e',l[1]).replace('#e8702a',l[2]);
}

// 'h8' is hat 8, 's6' scarf 6, 'c1' coat 1, 'l1' light 1, and '+100' is 100 sparks
const FREE_ROW={2:'+100',4:'h8',7:'+150',12:'l4',17:'+200',22:'c5',26:'+300',30:'h12'};
const PREMIUM_ROW={1:'c1',3:'s6',5:'l1',8:'h9',10:'c2',13:'s7',15:'h10',18:'l2',20:'c3',23:'s8',25:'l3',28:'h11',30:'c4'};
for(let t=1;t<=PASS_TIERS;t++)PREMIUM_ROW[t]??='+100';

const passTier=x=>Math.min(PASS_TIERS,Math.floor((x||0)/PASS_STEP));
const seasonOn=(today,list=SEASONS)=>list.find(s=>s.start<=today&&today<s.end)||null;
const freshPass=id=>({id,x:0,c:[]});
// what is waiting: [row, tier, reward], where row is 'f' for free or 'p' for premium
function passWaiting(bp,premium){
  const out=[],top=passTier(bp?.x);
  for(let t=1;t<=top;t++)for(const[r,row]of[['f',FREE_ROW],['p',PREMIUM_ROW]])
    if(row[t]&&(r=='f'||premium)&&!bp.c.includes(r+t))out.push([r,t,row[t]]);
  return out;
}
function passJoin(a,b){
  if(!a||!b)return a||b||null;
  if(a.id!=b.id)return a.id>b.id?a:b;
  return{id:a.id,x:Math.max(a.x,b.x),c:[...new Set([...a.c,...b.c])]};
}
// moves the save on to the season that is running. Rewards earned but not collected are handed over first
function passRoll(S,season,owned){
  if(!season||S.bp?.id==season.id)return false;
  if(S.bp)passClaim(S,owned.includes(S.bp.id));
  S.bp=freshPass(season.id);return true;
}
function passClaim(S,premium){
  const got=passWaiting(S.bp,premium);
  for(const[r,t,x]of got){
    S.bp.c.push(r+t);
    if(x[0]=='+')S.bs=(S.bs||0)+ +x.slice(1);else if(!S.own.includes(x))S.own.push(x);
  }
  return got;
}

/* ---------- account: sign in by email, the saved game, and which passes were bought ---------- */
function makeAccount(cfg,{storage=localStorage,http=(...a)=>fetch(...a),now=()=>Date.now()}={}){
  const KEY='lamplight1account',on=!!(cfg?.url&&cfg?.key);
  let ses=null,refreshing=null;try{ses=on?JSON.parse(storage.getItem(KEY)||'null'):null}catch{}
  const keep=s=>{ses=s;try{s?storage.setItem(KEY,JSON.stringify(s)):storage.removeItem(KEY)}catch{}};
  const take=d=>keep({at:d.access_token,rt:d.refresh_token,exp:now()+(+d.expires_in||3600)*1000,id:d.user?.id||ses?.id||'',email:d.user?.email||ses?.email||''});
  async function call(path,{method='GET',body,token,head}={}){
    const r=await http(cfg.url+path,{method,headers:{apikey:cfg.key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...head},body:body?JSON.stringify(body):undefined});
    const text=await r.text();let d=null;try{d=text?JSON.parse(text):null}catch{}
    if(!r.ok)throw Object.assign(new Error(d?.msg||d?.message||d?.error||'HTTP '+r.status),{status:r.status});
    return d;
  }
  async function token(){
    if(!ses)throw Object.assign(new Error('Not signed in'),{status:401});
    if(ses.exp-now()>6e4)return ses.at;
    refreshing??=call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ses.rt}}).then(take)
      .catch(e=>{if(e.status>=400&&e.status<500&&e.status!=429)keep(null);throw e}).finally(()=>{refreshing=null});
    await refreshing;return ses.at;
  }
  const authed=async(path,o={})=>call(path,{...o,token:await token()});
  return{on,get in(){return!!ses},get email(){return ses?.email||''},
    sendCode:(email,back)=>call('/auth/v1/otp'+(back?'?redirect_to='+encodeURIComponent(back):''),{method:'POST',body:{email,create_user:true}}),
    async verify(email,code){take(await call('/auth/v1/verify',{method:'POST',body:{type:'email',email,token:code}}))},
    async fromHash(hash){ // the link in the email comes back here with the session in the address
      if(!on||!/^#access_token=/.test(hash))return false;
      const p=new URLSearchParams(hash.slice(1)),at=p.get('access_token'),u=await call('/auth/v1/user',{token:at});
      take({access_token:at,refresh_token:p.get('refresh_token'),expires_in:p.get('expires_in'),user:u});return true},
    signOut(){const t=ses?.at;keep(null);if(t)call('/auth/v1/logout?scope=local',{method:'POST',token:t}).catch(()=>{})},
    passes:async()=>[...new Set((await authed('/rest/v1/pass_purchases?select=season&revoked=is.false')).map(r=>r.season))],
    load:async()=>(await authed('/rest/v1/saves?select=data'))[0]?.data||null,
    save:async data=>{const t=await token();return call('/rest/v1/saves?on_conflict=user_id',{method:'POST',token:t,body:{user_id:ses.id,data},head:{Prefer:'resolution=merge-duplicates,return=minimal'}})},
    checkout:season=>authed('/functions/v1/checkout',{method:'POST',body:{season}})};
}

/* ---------- the page ---------- */
const PASS_CSS=`
.lp{position:relative;overflow:hidden;border-radius:28px;padding:22px 20px 20px;margin-top:4px;color:#fff;background:radial-gradient(120% 70% at 12% 0,#2fb39a66,transparent 60%),radial-gradient(110% 80% at 95% 8%,#8a5fd566,transparent 62%),linear-gradient(#131a40,#27356f 62%,#4a4a8c);box-shadow:0 6px 0 #0d1330}
.lp:before{content:"";position:absolute;inset:0;background:radial-gradient(#fff 1px,transparent 1.600px) 0 0/53px 47px,radial-gradient(#ffffff90 1px,transparent 1.400px) 21px 29px/71px 67px;opacity:.55;-webkit-mask:linear-gradient(#000,transparent 75%);mask:linear-gradient(#000,transparent 75%)}
.lp>*{position:relative}.lp h1{font-size:clamp(34px,10vw,46px)}.lp .when{font-weight:800;font-size:15px;color:#cfe3ff}
.lp .who{width:min(58%,220px);margin:6px auto 0}.lp .who svg{width:100%}.lp .see{text-align:center;font-weight:800;min-height:1.500em}
.lp .lv{display:flex;justify-content:space-between;font-weight:800;margin-top:10px}.lp .track{height:14px;border-radius:9px;background:#ffffff30}.lp .track i{background:linear-gradient(90deg,#ffd25e,#ffb03a);border-radius:9px;transition:width .6s}
.lpt{display:grid;grid-auto-flow:column;grid-template-rows:auto 34px auto;grid-auto-columns:104px;gap:8px 10px;overflow-x:auto;margin:16px -20px 0;padding:6px 20px 14px;scroll-snap-type:x proximity;scrollbar-width:thin}
.lpt .n{display:grid;place-items:center;position:relative;font-weight:800}.lpt .n:before{content:"";position:absolute;left:-5px;right:-5px;height:6px;background:#12383e2e}.lpt .n.on:before{background:#e09a1c}
.lpt .n b{position:relative;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#fffdf8;font-size:15px}.lpt .n.on b{background:#ffd25e}
.lpr{position:relative;border-radius:18px;padding:8px 6px 9px;font-weight:700;font-size:14px;line-height:1.2;text-align:center;min-height:128px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:4px;scroll-snap-align:center}
.lpr svg{width:74px;margin:0 auto}.lpr>*{align-self:center;max-width:100%}.lpr.f{background:var(--paper)}.lpr.p{background:linear-gradient(#2c3672,#46417f);color:#fff}.lpr.none{background:#fffdf84d;pointer-events:none}.lpr small{font-size:13px;font-weight:800}
.lpr.got{opacity:.72}.lpr.ready{box-shadow:0 0 0 3px #ffb52e,0 0 18px #ffb52e99}.lpr.sel{outline:3px solid var(--coral);outline-offset:2px}
.lph{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:18px}.lph b{font:400 21px "Young Serif",Georgia,serif}.lph span{font-weight:700;font-size:15px}
.lpk{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px;margin-top:8px}.lpk i{width:18px;height:18px;border-radius:6px;background:var(--paper)}.lpk i.p{background:#3a3d79;margin-left:12px}
.lpg{background:linear-gradient(#ffdc7a,#f5b331);color:#3a2500;box-shadow:0 5px 0 #a86f0c;width:100%;margin-top:16px}
.lpb{display:flex;width:100%;align-items:center;gap:12px;text-align:left;border-radius:22px;padding:10px 18px 10px 10px;margin-top:16px;color:#fff;background:radial-gradient(90% 140% at 0 0,#2fb39a77,transparent 60%),linear-gradient(100deg,#1a2354,#4a4a8c);box-shadow:0 5px 0 #0d1330}
.lpb svg{width:74px;flex:none}.lpb>span{flex:1}.lpb b{display:block;font:400 21px/1.150 "Young Serif",Georgia,serif}.lpb em{font-style:normal;font-weight:700;font-size:15px}.lpb .track{background:#ffffff33}.lpb .track i{background:#ffd25e}
#ptoast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;background:#1a2354;color:#fff;font-weight:800;border-radius:18px;padding:11px 18px;box-shadow:0 6px 22px #0007;max-width:92vw;text-align:center;pointer-events:none}`;

function makePass(api){
  const {$,E,fox,day,tone}=api,cfg=window.claude?.use?{}:window.LAMPLIGHT||{},OWN='lamplight1passes',DAY=864e5;
  const acct=makeAccount(cfg);
  let owned=[],msg='',look=null,seen='',mail='',busy=false,timer=0,wantBuy=false;
  try{owned=JSON.parse(localStorage.getItem(OWN)||'[]')}catch{}if(!Array.isArray(owned))owned=[];
  const css=document.createElement('style');css.textContent=PASS_CSS;document.head.append(css);
  const S=()=>api.save(),season=()=>seasonOn(day()),premium=()=>owned.includes(S().bp?.id);
  const LISTS={h:api.HAT,s:api.SCARF,c:COAT,l:LIGHT},KIND={h:'hat',s:'scarf',c:'coat',l:'lantern light'};
  const name=x=>x[0]=='+'?x.slice(1)+' sparks':LISTS[x[0]][+x.slice(1)][0];
  const wearing=x=>x[0]=='+'?S().look:{...S().look,[x[0]]:+x.slice(1)};
  const spark=n=>`<svg viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="30" fill="url(#glow)"/><path d="M37 9l7 20 20 8-20 8-7 20-7-20-20-8 20-8z" fill="#ffc63d"/><path d="M37 9l7 20 20 8H37z" fill="#ffe08a"/></svg>`;
  function roll(){if(passRoll(S(),season(),owned))api.keep()}
  function toast(t){$('ptoast')?.remove();const d=document.createElement('div');d.id='ptoast';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),3200)}
  function earn(n){ // called for every reward the quizzes and games pay
    if(!season())return;roll();const b=S().bp,was=passTier(b.x);b.x+=n;const t=passTier(b.x);
    if(t>was)toast(`Lantern Pass: tier ${t} reached!`);
  }
  const daysLeft=s=>Math.max(1,Math.ceil((new Date(s.end+'T00:00')-Date.now())/DAY));
  function banner(){
    const s=season();if(!s)return'';roll();const b=S().bp,t=passTier(b.x),w=passWaiting(b,premium()).length;
    return `<button class="lpb" id="lpb">${fox('happy')}<span><b>Lantern Pass</b><em>${w?`${w} reward${w==1?'':'s'} to collect`:t==PASS_TIERS?'Every tier reached':`${E(s.name)}, tier ${t} of ${PASS_TIERS}`}</em><div class="track"><i style="width:${t==PASS_TIERS?100:(b.x%PASS_STEP)/PASS_STEP*100}%"></i></div></span></button>`;
  }
  function card(r,t,x){
    if(!x)return'<div class="lpr none" aria-hidden="true"></div>';
    const b=S().bp,got=b.c.includes(r+t),open=passTier(b.x)>=t&&(r=='f'||premium()),k=r+t;
    const st=got?'Yours':open?'Collect':r=='p'&&!premium()?'Premium':'Tier '+t;
    return `<button class="lpr ${r} ${got?'got':open?'ready':''} ${seen==k?'sel':''}" data-bp="${k}" aria-label="Tier ${t}, ${r=='f'?'free':'premium'}: ${E(name(x))}, ${st}">${x[0]=='+'?spark():fox('',{s:0,h:0,[x[0]]:+x.slice(1)})}<span>${E(name(x))}</span><small>${st}</small></button>`;
  }
  function page(){
    const s=season(),kid=api.kid();
    if(!s){$('body').innerHTML='<h1>Lantern Pass</h1><p style="margin-top:8px">This season is over. Everything you collected is yours to keep, in My '+api.myName()+'. A new season is on its way.</p><button class="plain" id="pbk" style="width:100%;margin-top:18px">Back to games</button>';api.show();$('pbk').onclick=api.back;return}
    roll();const b=S().bp,t=passTier(b.x),pr=premium(),wait=passWaiting(b,pr),both=pr||!kid,left=$('rail')?.scrollLeft; // children never see an offer to buy
    let cols='';for(let i=1;i<=PASS_TIERS;i++)cols+=card('f',i,FREE_ROW[i])+`<div class="n ${i<=t?'on':''}" id="pt${i}"><b>${i}</b></div>`+(both?card('p',i,PREMIUM_ROW[i]):'');
    const d=daysLeft(s),shown=look||S().look;
    $('body').innerHTML=`<div class="lp"><p class="when">Lantern Pass, ${d} day${d==1?'':'s'} left</p><h1>${E(s.name)}</h1><div class="who" id="pfox">${fox('happy',shown)}</div><p class="see" id="psee" role="status">${seen?E(seeText()):''}</p>
      <div class="lv"><span>Tier ${t}</span><span>${t==PASS_TIERS?'All done!':`${b.x%PASS_STEP} of ${PASS_STEP}`}</span></div><div class="track"><i style="width:${t==PASS_TIERS?100:(b.x%PASS_STEP)/PASS_STEP*100}%"></i></div></div>
      ${wait.length?`<button class="big" id="pcl" style="width:100%;margin-top:16px">Collect ${wait.length} reward${wait.length==1?'':'s'}</button>`:''}
      ${!both?'':pr?'<div class="tell">Premium is on. Thank you for keeping the lamps lit!</div>':offer()}
      ${msg?`<p class="tell" role="status">${E(msg)}</p>`:''}
      <div class="lph"><b>Rewards</b><span>Tap one to try it on</span></div><div class="lpk"><i class="f"></i>Free${both?'<i class="p"></i>Premium':''}</div><div class="lpt" id="rail" style="${both?'':'grid-template-rows:auto 34px'}">${cols}</div>
      <p class="small">Right answers in the quizzes and games fill the pass. It is all for looks: no game is locked, and nothing here makes one easier.${both&&!pr?' Premium is one payment for this season. It does not renew.':''}</p>
      ${acct.on&&!kid?`<div id="pac">${acct.in?`<p class="small">Signed in as ${E(acct.email)}. Your progress is saved to your account.</p><button class="plain" id="pso" style="width:100%;margin-top:10px">Sign out</button>`:'<button class="plain" id="psi" style="width:100%;margin-top:14px">Sign in to save your progress</button>'}</div>`:''}
      <button class="plain" id="pbk" style="width:100%;margin-top:14px">Back to games</button>`;
    api.show();
    const rail=$('rail'),at=$('pt'+Math.max(1,t));rail.scrollLeft=left??Math.max(0,at.offsetLeft-rail.clientWidth/2+40);
    $('pbk').onclick=()=>{look=null;seen='';msg='';api.back()};
    if($('pcl'))$('pcl').onclick=collect;
    if($('pbuy'))$('pbuy').onclick=buy;
    if($('psi'))$('psi').onclick=()=>signIn();
    if($('pso'))$('pso').onclick=()=>{clearTimeout(timer);acct.signOut();setOwned([]);msg='Signed out. Your progress is still on this device.';page()};
    rail.onclick=e=>{const c=e.target.closest('[data-bp]');if(!c)return;const k=c.dataset.bp;
      if(c.classList.contains('ready'))return collect();
      const x=(k[0]=='f'?FREE_ROW:PREMIUM_ROW)[+k.slice(1)];seen=k;look=wearing(x);
      $('pfox').innerHTML=fox('happy',look);$('psee').textContent=seeText();rail.querySelector('.sel')?.classList.remove('sel');c.classList.add('sel');tone(659)};
  }
  const seeText=()=>{const x=(seen[0]=='f'?FREE_ROW:PREMIUM_ROW)[+seen.slice(1)];return x[0]=='+'?`${name(x)} to spend in My ${api.myName()}`:name(x)+(x[0]=='h'?'':' '+KIND[x[0]])};
  const offer=()=>acct.on?`<button class="big lpg" id="pbuy">Get premium${cfg.price?', '+E(cfg.price):''}</button><p class="small" style="margin-top:12px">You get the premium rewards for every tier you have already reached, right away.</p>`:'<div class="tell">The premium rewards open soon. The free ones are ready now.</div>';
  function collect(){
    const got=passClaim(S(),premium());if(!got.length)return;api.keep();tone(523,659,784,1047);
    const wear=got.filter(g=>g[2][0]!='+'),last=wear.at(-1)||got.at(-1);seen=last[0]+last[1];look=wearing(last[2]);
    msg=wear.length?`You got ${wear.map(g=>`${name(g[2])}${g[2][0]=='h'?'':' '+KIND[g[2][0]]}`).join(', ')}. Put ${wear.length==1?'it':'them'} on in My ${api.myName()}.`:`You got ${got.reduce((n,g)=>n+ +g[2].slice(1),0)} sparks.`;page();
  }
  const setOwned=a=>{owned=a;try{localStorage.setItem(OWN,JSON.stringify(a))}catch{}};
  const trouble=e=>e?.status==429?'Too many tries. Wait a minute, then try again.':'That did not work. Check your connection and try again.';
  function signIn(){
    $('body').innerHTML=`<h1>${wantBuy?'First, sign in':'Sign in'}</h1><p style="margin-top:8px">We send a code to your email, so there is no password. Your progress and your pass follow you to any device.</p>
      <form id="pf"><label class="lab" for="pem">Email</label><input class="field" id="pem" type="email" autocomplete="email" required value="${E(mail)}"><p class="small">For adults. Children can play without an account.</p><button class="big" style="width:100%;margin-top:14px">Email me a code</button></form>
      <form id="pf2" hidden><label class="lab" for="pcd">Code from the email</label><input class="field" id="pcd" inputmode="numeric" autocomplete="one-time-code" required><button class="big" style="width:100%;margin-top:14px">Sign in</button></form>
      <p class="tell" id="pms" role="status" hidden></p><button class="plain" id="pbk" style="width:100%;margin-top:14px">Back</button>`;
    api.show();const say=t=>{$('pms').hidden=!t;$('pms').textContent=t};
    const guard=async f=>{if(busy)return;busy=true;try{await f()}catch(e){if($('pms'))say(e.status==403||e.status==400?'That code is not right, or it has run out.':trouble(e))}finally{busy=false}};
    $('pbk').onclick=()=>{wantBuy=false;page()};
    $('pf').onsubmit=e=>{e.preventDefault();guard(async()=>{mail=$('pem').value.trim();await acct.sendCode(mail,location.origin+location.pathname);if(!$('pf2'))return;$('pf').hidden=true;$('pf2').hidden=false;$('pcd').focus();say(`Sent to ${mail}. It can take a minute.`)})};
    $('pf2').onsubmit=e=>{e.preventDefault();guard(async()=>{await acct.verify(mail,$('pcd').value.replace(/\s/g,''));await sync();if(!$('pf2'))return;msg='You are signed in.';if(wantBuy&&!premium()){busy=false;return buy()}wantBuy=false;page()})};
  }
  async function buy(){
    if(!acct.in){wantBuy=true;return signIn()}
    if(busy)return;busy=true;wantBuy=false;
    try{const b=$('pbuy');if(b){b.disabled=true;b.textContent='Opening checkout'}
      await push();const d=await acct.checkout(season().id);if(d?.url)return location.assign(d.url);throw new Error('no url')}
    catch(e){if(e.status==409){await refresh().catch(()=>{});msg='You already have this pass.'}else msg=e.status==401?'Please sign in again.':trouble(e);page()}
    finally{busy=false}
  }
  const refresh=async()=>setOwned(await acct.passes());
  async function sync(){ // bring in the saved game and the purchases. Only the grown-up's game is ever uploaded
    if(!acct.in)return;await refresh();
    if(api.kid())return;const d=await acct.load();if(api.kid())return;if(d)api.merge(d);roll();await push();
  }
  async function push(){if(acct.in&&!api.kid())await acct.save(JSON.parse(JSON.stringify(S()))).catch(()=>{})}
  function saved(){if(!acct.in||api.kid())return;clearTimeout(timer);timer=setTimeout(push,4000)}
  async function start(){ // runs once, after the first page is up
    roll();const q=new URLSearchParams(location.search),back=q.get('pass');
    try{
      if(/^#access_token=/.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname);if(await acct.fromHash(h)){await sync();msg='You are signed in.';page()}return}
      if(back)history.replaceState(null,'',location.pathname);
      if(!acct.in)return;await sync();
      if(back=='thanks'){msg='Thank you! Your pass is being switched on.';page();
        for(let i=0;i<12&&!premium();i++){await new Promise(r=>setTimeout(r,2000));await refresh()}
        msg=premium()?'Premium is on. Collect your rewards!':'Your payment went through, and the pass is taking longer than usual. Open this page again in a few minutes.';if($('rail'))page()}
      else if($('lpb'))api.back();
    }catch{} // offline: the game carries on with what this device knows
  }
  return{earn,banner,page,start,saved};
}
if(typeof module!='undefined')module.exports={SEASONS,PASS_TIERS,PASS_STEP,PASS_HAT,PASS_SCARF,COAT,LIGHT,FREE_ROW,PREMIUM_ROW,passTier,seasonOn,freshPass,passWaiting,passJoin,passRoll,passClaim,coatOn,lightOn,makeAccount};
