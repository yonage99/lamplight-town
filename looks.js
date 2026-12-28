/* Who you play as, and what they wear. Characters cost sparks once and are then yours; the one you pick is your hero in every game.
   Saves keep list numbers, so only add to the ends of these lists. */

// name, price, then the colours: body, head, shade, light, dark (paws and ears). A coat from the Lantern Pass replaces the colours.
// ear, tail and sn (how long the snout is) shape the 3D figure; the drawings below shape the flat one
const ANIMAL=[
 {n:'Fox',p:0,ear:'fox',tail:'fox',sn:1},
 {n:'Bunny',p:400,c:['#d9cdc4','#ece2da','#b9a99e','#fffaf4','#e3a29c'],ear:'long',tail:'puff',sn:.45},
 {n:'Cat',p:400,c:['#737b8c','#868fa0','#545b6b','#f6f3ee','#3b3f4c'],ear:'cat',tail:'thin',sn:.4},
 {n:'Puppy',p:500,c:['#cf9656','#e0ab6c','#9a6432','#fff3df','#6b4326'],ear:'flop',tail:'short',sn:.8},
 {n:'Panda',p:800,c:['#2f323e','#fffdf8','#1f2129','#fffdf8','#262831'],ear:'round',tail:'nub',sn:.5},
 {n:'Frog',p:800,c:['#5cb85a','#74cd69','#3f9646','#ecf8c4','#2f7a40'],ear:'none',tail:'none',sn:.3},
 {n:'Monkey',p:1000,c:['#8a5a3a','#9c6a46','#683f26','#f5d6b0','#4a2a1a'],ear:'side',tail:'thin',sn:.45},
 {n:'Koala',p:1000,c:['#8d98a8','#a4afbd','#6c7686','#f6f8fa','#4d5562'],ear:'big',tail:'nub',sn:.35},
 {n:'Turtle',p:1200,c:['#7cbf6a','#92d27d','#5a9a4e','#f5e9b6','#3f7a48'],ear:'none',tail:'nub',sn:.5},
 {n:'Penguin',p:1500,c:['#2f4468','#3a5480','#22334f','#fffdf8','#f2a02e'],ear:'none',tail:'nub',sn:0},
 {n:'Tiger',p:2000,c:['#ee9234','#f6a645','#c8701e','#fff6e4','#3a2418'],ear:'round',tail:'thin',sn:.55},
 {n:'Lion',p:2500,c:['#dc9c3c','#eeb856','#a8682a','#fff0d0','#7a4a20'],ear:'round',tail:'tuft',sn:.6},
 {n:'Dragon',p:4000,c:['#3f9aa0','#54b6b2','#2b6d76','#fbe6a8','#f2b23e'],ear:'horn',tail:'spike',sn:.9}
];
const animalOf=k=>ANIMAL[k?.a|0]||ANIMAL[0];

const MORE_SCARF=[['Tangerine',150,'#f08a34','#c8661c'],['Mint',200,'#7fd4b4','#55b092'],['Lavender',200,'#b49ae0','#8f74c0'],['Cherry',200,'#e03a4a','#b0242f'],['Bubblegum',250,'#ff8ac0','#e0609c'],['Ocean',250,'#2f8fd0','#1f6ba4'],['Charcoal',300,'#4a4e5a','#31343e'],['Royal purple',400,'#6a3fb0','#4d2a86']];
const MORE_HAT=[
 ['Bow',250,'<path d="M63 18 43 7q-6 11 0 23zM63 18 83 7q6 11 0 23z" fill="#ff7ab0"/><path d="M63 18 47 13v11zM63 18l16-5v11z" fill="#e0508c"/><circle cx="63" cy="18" r="6" fill="#ffb0d0"/>'],
 ['Party hat',250,'<path d="M45 28 63 2l18 26q-18 7-36 0z" fill="#4fb0e0"/><path d="M52 18l21-1 5 7-30 1z" fill="#ffd25e"/><circle cx="63" cy="4" r="5" fill="#ff6a8a"/><circle cx="58" cy="13" r="2" fill="#fff"/><circle cx="67" cy="27" r="2" fill="#fff"/>'],
 ['Baseball cap',350,'<path d="M40 28C40 5 86 5 86 28z" fill="#3a78d0"/><path d="M82 21q22 0 27 9-14 4-29-1z" fill="#2a5aa4"/><path d="M63 11v17" stroke="#2a5aa4" stroke-width="2"/><circle cx="63" cy="10" r="3" fill="#ffd25e"/>'],
 ['Chef hat',450,'<path d="M43 20q-13-2-7-12 6-7 14-3 5-6 13-5t13 5q9-4 14 3 6 10-7 12z" fill="#fffdf8"/><path d="M43 18h40v11q-20 6-40 0z" fill="#e8eef0"/>'],
 ['Pirate hat',700,'<path d="M28 27q8-4 12-17 23-15 46 0 4 13 12 17-35 11-70 0z" fill="#2a2d3a"/><path d="M28 27q35 11 70 0" fill="none" stroke="#f2b23e" stroke-width="3"/><circle cx="63" cy="14" r="5.500" fill="#fffdf8"/><path d="M54 24l18-5M54 19l18 5" stroke="#fffdf8" stroke-width="3" stroke-linecap="round"/><circle cx="61" cy="14" r="1.400" fill="#2a2d3a"/><circle cx="65" cy="14" r="1.400" fill="#2a2d3a"/>'],
 ['Headphones',800,'<path d="M27 48C24 2 102 2 99 48" fill="none" stroke="#31343e" stroke-width="6"/><rect x="18" y="38" width="15" height="25" rx="7" fill="#ff6a4a"/><rect x="93" y="38" width="15" height="25" rx="7" fill="#ff6a4a"/>'],
 ['Wizard hat',900,'<path d="M43 26Q56 14 57 1q14 5 13 10 10 6 14 15z" fill="#6a3fb0"/><ellipse cx="63" cy="27" rx="39" ry="7" fill="#4d2a86"/><path d="M44 23q19 7 38 0v4q-19 7-38 0z" fill="#ffd25e"/><circle cx="65" cy="14" r="2.500" fill="#ffd25e"/><circle cx="57" cy="19" r="1.700" fill="#fff"/>'],
 ['Top hat',1000,'<path d="M44 27V3q19-5 38 0v24z" fill="#2a2d3a"/><ellipse cx="63" cy="27" rx="33" ry="6" fill="#1d1f28"/><path d="M44 18q19 6 38 0v7q-19 6-38 0z" fill="#d8513b"/>'],
 ['Viking helmet',1200,'<path d="M42 24Q24 22 22 3q10 10 23 11zM84 24q18-2 20-21-10 10-23 11z" fill="#fff3dc"/><path d="M40 29C40 5 86 5 86 29z" fill="#9aa8b8"/><path d="M39 25q24 8 48 0v6q-24 8-48 0zM60 8h6v20h-6z" fill="#d9a441"/>'],
 ['Halo',2000,'<ellipse cx="63" cy="9" rx="24" ry="6" fill="none" stroke="#ffe08a" stroke-width="5"/><ellipse cx="63" cy="8" rx="24" ry="6" fill="none" stroke="#fffdf0" stroke-width="1.500"/>'],
 ['Star tiara',3000,'<path d="M37 29q26-12 52 0" fill="none" stroke="#ffd25e" stroke-width="5" stroke-linecap="round"/><path d="M63 1l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1z" fill="#ffe45e"/><path d="M44 13l2.500 4.500 5 .8-3.700 3.500.9 5-4.700-2.500-4.700 2.500.9-5-3.700-3.500 5-.8zM82 13l2.500 4.500 5 .8-3.700 3.500.9 5-4.700-2.500-4.700 2.500.9-5-3.700-3.500 5-.8z" fill="#8fe0ff"/>']
];

/* ---------- the flat drawing ---------- */
// drawn in the fox's own colours; the character's colours, or a coat, are swapped in afterwards
const FB='#e56a35',FH='#ee7a40',FS='#c4501f',FL='#fff6e8',FD='#4a2620';
const two=f=>f(1)+`<g transform="translate(126 0) scale(-1 1)">${f(-1)}</g>`; // the same thing on both sides of the face
const rope=(w=9)=>`<path d="M42 126C6 134 0 104 16 90" fill="none" stroke="${FB}" stroke-width="${w}" stroke-linecap="round"/>`;
const muzzle=`<ellipse cx="63" cy="67" rx="21" ry="14" fill="${FL}"/>`;
const DRAW={
 Fox:{tail:`<path d="M42 130C6 134-4 100 12 80c3 10 8 14 16 14 12 0 22 14 24 30z" fill="${FB}"/><path d="M12 80c3 10 8 14 16 14-4 6-12 8-20 6 0-8 1-14 4-20z" fill="${FL}"/>`,
  ears:`<path d="M30 36 28 6q18 4 26 18zM96 36 98 6Q80 10 72 24z" fill="${FB}"/><path d="M35 28 34 14q9 3 13 10zM91 28l1-14q-9 3-13 10z" fill="${FD}"/>`,face:`<path d="M25 52c10-3 26 2 38 18 12-16 28-21 38-18 0 14-22 30-38 30S25 66 25 52z" fill="${FL}"/>`},
 Bunny:{tail:`<circle cx="34" cy="120" r="12" fill="${FL}"/>`,ears:two(()=>`<path d="M34 38C12 2 34-6 52 27z" fill="${FB}"/><path d="M36 30C24 8 34 3 46 25z" fill="${FD}"/>`),face:muzzle+`<path d="M59 77h8v7h-8z" fill="#fff"/>`},
 Cat:{tail:rope(9),ears:`<path d="M29 40 27 11q17 3 27 15zM97 40l2-29Q82 14 72 26z" fill="${FB}"/><path d="M34 31l-1-12q9 3 14 9zM92 31l1-12q-9 3-14 9z" fill="#f0a8a4"/>`,face:muzzle,over:`<path d="M36 66l-17-3M36 71l-16 3M90 66l17-3M90 71l16 3" stroke="#fffdf8" stroke-width="2" stroke-linecap="round"/><path d="M63 23v10M53 25l2 8M73 25l-2 8" stroke="${FS}" stroke-width="4" stroke-linecap="round"/>`},
 Puppy:{tail:`<path d="M42 126C18 128 12 112 18 100" fill="none" stroke="${FB}" stroke-width="11" stroke-linecap="round"/>`,face:muzzle+`<circle cx="76" cy="49" r="13" fill="${FL}"/>`,over:two(()=>`<path d="M41 24C16 20 6 58 21 74 34 72 32 48 43 34z" fill="${FS}"/>`)},
 Panda:{tail:`<circle cx="36" cy="122" r="9" fill="${FL}"/>`,ears:two(()=>`<circle cx="34" cy="27" r="12" fill="${FB}"/>`),face:two(()=>`<ellipse cx="48" cy="51" rx="10" ry="12" transform="rotate(28 48 51)" fill="${FB}"/>`),pale:1},
 Frog:{ears:two(()=>`<circle cx="36" cy="38" r="14" fill="${FH}"/><circle cx="36" cy="39" r="9.500" fill="#fffdf8"/>`),face:`<path d="M28 62q35 24 70 0-6 20-35 20T28 62z" fill="${FL}"/>`,ex:[36,90,40],nose:`<circle cx="58" cy="57" r="1.600" fill="${FD}"/><circle cx="68" cy="57" r="1.600" fill="${FD}"/><path d="M44 66q19 13 38 0" fill="none" stroke="${FD}" stroke-width="3" stroke-linecap="round"/>`},
 Monkey:{tail:`<path d="M42 126C2 134-6 98 10 90q14-3 10 10" fill="none" stroke="${FB}" stroke-width="8" stroke-linecap="round"/>`,ears:two(()=>`<circle cx="23" cy="50" r="13" fill="${FB}"/><circle cx="23" cy="50" r="7.500" fill="${FL}"/>`),face:two(()=>`<circle cx="50" cy="50" r="15" fill="${FL}"/>`)+`<ellipse cx="63" cy="66" rx="25" ry="15" fill="${FL}"/>`,nose:`<ellipse cx="59" cy="64" rx="1.700" ry="2.300" fill="${FD}"/><ellipse cx="67" cy="64" rx="1.700" ry="2.300" fill="${FD}"/>`},
 Koala:{tail:`<circle cx="36" cy="122" r="8" fill="${FL}"/>`,ears:two(()=>`<circle cx="26" cy="34" r="18" fill="${FB}"/><circle cx="27" cy="36" r="10.500" fill="${FL}"/>`),face:`<ellipse cx="63" cy="72" rx="18" ry="9" fill="${FL}"/>`,nose:`<rect x="55" y="51" width="16" height="21" rx="8" fill="#2c2f38"/><ellipse cx="60" cy="56" rx="2" ry="3" fill="#fff" opacity=".5"/>`},
 Turtle:{tail:`<path d="M30 126 8 132l20-16z" fill="${FB}"/><ellipse cx="50" cy="107" rx="39" ry="30" fill="#8a5a34"/><ellipse cx="50" cy="105" rx="32" ry="24" fill="#b07a42"/><path d="M20 100l14-6 4 14-12 10zM30 88l12-4 2 8-10 2z" fill="#8a5a34" opacity=".7"/>`,face:muzzle,nose:`<circle cx="59" cy="62" r="1.500" fill="${FD}"/><circle cx="67" cy="62" r="1.500" fill="${FD}"/>`},
 Penguin:{tail:`<path d="M42 128 22 136l14-20z" fill="${FB}"/><path d="M40 90C20 100 20 118 28 126q12-6 16-20z" fill="${FS}"/>`,face:two(()=>`<ellipse cx="49" cy="53" rx="16" ry="18" fill="${FL}"/>`)+`<ellipse cx="63" cy="69" rx="24" ry="12" fill="${FL}"/>`,nose:`<path d="M51 62q12-9 24 0-4 12-12 12T51 62z" fill="#f2a02e"/><path d="M52 63q11 5 22 0" fill="none" stroke="#c8741a" stroke-width="2"/>`,mouth:0},
 Tiger:{tail:rope(10)+`<path d="M8 100l12 4M8 114l12-3M22 124l5-9" stroke="${FD}" stroke-width="4"/>`,ears:two(()=>`<circle cx="35" cy="27" r="12" fill="${FB}"/><circle cx="36" cy="28" r="6" fill="${FL}"/>`),face:muzzle,over:`<path d="M63 22v13M52 24l2 9M74 24l-2 9M27 45l11 3M26 56l10 0M99 45l-11 3M100 56l-10 0" stroke="${FD}" stroke-width="4" stroke-linecap="round"/>`},
 Lion:{tail:rope(7)+`<circle cx="17" cy="88" r="9" fill="${FS}"/>`,ears:Array.from({length:14},(_,i)=>`<circle cx="${(63+Math.sin(i*.4488)*37).toFixed(1)}" cy="${(51-Math.cos(i*.4488)*31).toFixed(1)}" r="13" fill="${FS}"/>`).join('')+two(()=>`<circle cx="33" cy="27" r="9" fill="${FB}"/>`),face:muzzle},
 Dragon:{tail:`<path d="M46 130C2 138-4 104 14 86c2 14 14 22 34 22z" fill="${FB}"/><path d="M14 86 4 78l-2 14zM4 104l-9 2 8 8z" fill="${FD}"/><path d="M42 92C28 68 14 66 4 70c8 6 8 14 6 20 8-2 12 2 14 8 6-2 12 0 16 6z" fill="${FS}"/>`,ears:two(()=>`<path d="M40 30Q24 20 28 3q12 6 24 20z" fill="${FD}"/><path d="M27 46 12 38l4 16z" fill="${FB}"/>`),face:`<ellipse cx="63" cy="67" rx="23" ry="14" fill="${FL}"/>`,nose:`<circle cx="57" cy="62" r="2" fill="${FS}"/><circle cx="69" cy="62" r="2" fill="${FS}"/>`,over:`<path d="M63 18l6 9H57zM63 28l4 7h-8z" fill="${FD}"/>`}
};
function drawAnimal(m,k,sc,hat){
  const an=animalOf(k),d=DRAW[an.n],[xl,xr,y]=d.ex||[50,76,50],ink=d.pale?'#ffffff':'#2c1a16';
  const arc=(x,s)=>`M${x-5} ${y-(s>0?1:0)}q5 ${s} 10 0`;
  const eyes=m=='happy'||m=='soft'?`<path d="${arc(xl,m=='soft'?5:-7)}${arc(xr,m=='soft'?5:-7)}" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/>`
    :`<g class="eye">${[xl,xr].map(x=>`${d.pale?`<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`:''}<circle cx="${x}" cy="${y}" r="4.500" fill="#2c1a16"/><circle cx="${x+1.5}" cy="${y-1.5}" r="1.500" fill="#fff"/>`).join('')}</g>`;
  return `<svg viewBox="0 0 140 142" role="img" aria-label="A small ${an.n.toLowerCase()} holding a lantern"><ellipse cx="66" cy="136" rx="50" ry="5" fill="#0b343a" opacity=".22"/>${d.tail||''}
  <path d="M38 134c-4-26 4-54 25-54s31 28 27 54z" fill="${FB}"/><path d="M52 134c-3-20 1-40 11-40s15 20 12 40z" fill="${FL}"/><path d="M79 86c9 10 14 30 11 48H80c3-18 3-34-1-48z" fill="${FS}"/>
  <path d="M84 98q14 2 23 0" stroke="${FS}" stroke-width="9" stroke-linecap="round"/><ellipse cx="50" cy="133" rx="10" ry="5" fill="${FD}"/><ellipse cx="77" cy="133" rx="10" ry="5" fill="${FD}"/>${d.ears||''}
  <path d="M63 20c24 0 38 14 38 32 0 14-22 30-38 30S25 66 25 52c0-18 14-32 38-32z" fill="${FH}"/>${d.face}${d.over||''}
  ${eyes}${d.nose||'<ellipse cx="63" cy="66" rx="5.500" ry="4" fill="#2c1a16"/>'}${d.nose?'':'<path d="M57 73q6 5 12 0" fill="none" stroke="#2c1a16" stroke-width="2.500" stroke-linecap="round"/>'}<circle cx="39" cy="61" r="5" fill="#f7a68c" opacity=".8"/><circle cx="87" cy="61" r="5" fill="#f7a68c" opacity=".8"/>
  <path d="M40 80q23 13 46 0l2 9q-25 13-50 0z" fill="${sc[2]}"/><path d="M46 90l-4 20 11 1 2-18z" fill="${sc[3]}"/><!--hat-->
  <circle cx="113" cy="112" r="26" fill="url(#glow)"/><path d="M106 101q7-10 14 0" fill="none" stroke="#12383e" stroke-width="2.500"/><rect x="103" y="101" width="20" height="4" rx="2" fill="#12383e"/><rect x="105" y="105" width="16" height="17" fill="#ffd25e"/><path d="M113 109q5 6 0 10-5-4 0-10z" fill="#e8702a"/><rect x="103" y="122" width="20" height="4" rx="2" fill="#12383e"/></svg>`;
}
const coloursOf=k=>COAT[k?.c|0]?.[1]?COAT[k.c|0].slice(1):animalOf(k).c||null; // body, head, shade, light, dark; nothing for a plain fox
const inColour=(svg,k)=>{const c=coloursOf(k);return c?svg.replace(/#[0-9a-f]{6}/g,x=>{const n=COAT_BASE.indexOf(x);return n<0?x:c[n]}):svg};
