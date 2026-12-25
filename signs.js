// Signs and symbols. Every picture is drawn here. A row is [name, what it means, one more fact, drawing].
// Only ADD at the end of a list: progress is kept by position.
const SG=(()=>{
const I='#12383e',Y='#ffd25e',W='#fffdf8',RD='#d8432c',B='#2f6fb8',G='#2f8a4e',O='#ef8a2c';
const L=(d,w=7,c=I)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F=(d,c=I)=>`<path d="${d}" fill="${c}"/>`;
const C=(x,y,r,c=I)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const K=(x,y,r,w=7,c=I)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const X=(t,s=70,y=0,c=I,x=50)=>`<text x="${x}" y="${50+s*.35+y}" font-size="${s}" text-anchor="middle" fill="${c}" font-weight="700" font-family="system-ui,'Noto Sans','Segoe UI Symbol','Apple Symbols',sans-serif">${t}</text>`;
const bx=(x,y,w,h,r=4,s=7,f='none',c=I)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${s}"/>`;
const T=(s,t)=>`<g transform="${t}">${s}</g>`;
const dia=s=>`<rect x="18" y="18" width="64" height="64" rx="7" transform="rotate(45 50 50)" fill="${Y}" stroke="${I}" stroke-width="4"/>${s}`;
const ban=s=>C(50,50,44,W)+s+K(50,50,42,8,RD)+L('M21 21L79 79',8,RD);
const tri=s=>`<path d="M50 10L94 86H6Z" fill="${Y}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>${s}`;
const ghs=s=>`<rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)" fill="${W}" stroke="${RD}" stroke-width="6"/>${s}`;
const sq=(s,c=B)=>`<rect x="6" y="6" width="88" height="88" rx="12" fill="${c}"/>${s}`;
const man=(x,y,s=1,c=I)=>T(C(0,-24,7,c)+F('M-9 -14h18l3 24h-6v24h-4v-20h-4v20h-4v-24h-6z',c),`translate(${x} ${y}) scale(${s})`);
const tub='M10 28L18 84H82L90 28', wave='M12 34q9.500 9 19 0t19 0t19 0t19 0';
const iron='M12 78H90L82 38H40', no=L('M14 14L86 86M86 14L14 86',6,RD);
const flame='M50 12C56 30 76 38 74 62C73 78 62 88 50 88C37 88 26 78 26 63C26 52 34 46 36 36C42 40 44 46 44 50C50 42 52 28 50 12Z';
const bolt='M56 10L28 54H47L42 90L73 42H53Z';
const gear=(()=>{let d='';for(let i=0;i<8;i++){const a=i*Math.PI/4,p=(r,o)=>`${(50+r*Math.cos(a+o)).toFixed(1)} ${(50+r*Math.sin(a+o)).toFixed(1)}`;d+=(i?'L':'M')+p(30,-.28)+'L'+p(42,-.18)+'L'+p(42,.18)+'L'+p(30,.28)}return d+'Z'})();
const poly=(n,r=40,o=-Math.PI/2)=>'M'+[...Array(n)].map((_,i)=>`${(50+r*Math.cos(o+i*2*Math.PI/n)).toFixed(1)} ${(50+r*Math.sin(o+i*2*Math.PI/n)).toFixed(1)}`).join('L')+'Z';
const shape=d=>`<path d="${d}" fill="#8ec5b5" stroke="${I}" stroke-width="5" stroke-linejoin="round"/>`;
const speaker='M12 38H28L50 20V80L28 62H12Z';
const staff=[26,38,50,62,74].map(y=>L(`M6 ${y}H94`,2)).join('');
const head=(x,y,f=1)=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="9" transform="rotate(-20 ${x} ${y})" fill="${f?I:'none'}" stroke="${I}" stroke-width="5"/>`;
const morse=s=>{const w=[...s].reduce((a,c)=>a+(c=='.'?12:32),0)+(s.length-1)*10,k=Math.min(1,92/w);let x=50-w*k/2,o='';for(const c of s){const q=(c=='.'?12:32)*k;o+=`<rect x="${x}" y="${50-6*k}" width="${q}" height="${12*k}" rx="${6*k}" fill="${I}"/>`;x+=q+10*k}return o};
const brl=n=>[1,2,3,4,5,6].map(i=>{const x=i<4?36:64,y=22+((i-1)%3)*28;return n.includes(i)?C(x,y,10):K(x,y,8,2,'#8aa3a3')}).join('');
const cloud='M28 60a16 16 0 0 1 2-32a22 22 0 0 1 42 4a14 14 0 0 1 0 28Z';
const part=s=>L('M4 50H26M74 50H96',5)+s;

return [
{id:'web',name:'Apps and websites',group:'Screens',q:[
["Hamburger menu","Opens a hidden menu","The three lines look like a bun, a patty and a bun.",L('M18 28H82M18 50H82M18 72H82',9)],
["Chevron","Opens a dropdown, or shows there is more","A chevron is any V shape. It can point down, up or sideways.",L('M22 38L50 66L78 38',10)],
["Kebab menu","More options, stacked upright","Three dots on a stick, like meat on a skewer.",C(50,22,9)+C(50,50,9)+C(50,78,9)],
["Meatballs menu","More options, in a flat row","It does the same job as the kebab, but lies on its side.",C(22,50,9)+C(50,50,9)+C(78,50,9)],
["Waffle menu","Shows all of your apps","It is also called an app launcher.",[20,50,80].flatMap(x=>[20,50,80].map(y=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="3" fill="${I}"/>`)).join('')],
["Gear","Opens the settings","Some people call it a cog.",F(gear)+C(50,50,13,W)],
["Magnifying glass","Searches","With a plus inside, it often means zoom in.",K(42,42,25,9)+L('M61 61L84 84',11)],
["Breadcrumbs","Shows where you are in a website","It is named after the trail in Hansel and Gretel.",X('Home › Hats',17)+L('M8 68H92',3)],
["Toggle switch","Turns something on or off","Unlike a checkbox, it usually works right away.",`<rect x="10" y="30" width="80" height="40" rx="20" fill="${G}"/>`+C(70,50,15,W)],
["Checkbox","Picks as many as you like","Square boxes usually let you choose more than one.",bx(18,18,64,64,8,8)+L('M33 51L46 64L69 36',9)],
["Radio button","Picks only one from a list","It is named after old car radios, where pressing one button popped the others out.",K(50,50,32,8)+C(50,50,16)],
["Spinner","Something is loading","It tells you that work is going on, but not how long it will take.",K(50,50,32,9,'#c4d5d2')+L('M50 18A32 32 0 0 1 82 50',9)],
["Pagination dots","Shows which slide you are on","The set of sliding pictures is called a carousel.",C(20,50,7,'#a9bdbb')+C(40,50,10)+C(60,50,7,'#a9bdbb')+C(80,50,7,'#a9bdbb')],
["Paperclip","Attaches a file","It comes from clipping an extra page to a letter.",L('M70 34L40 66a9 9 0 0 1-13-13L62 18a15 15 0 0 1 22 22L46 78a22 22 0 0 1-31-31L46 16',6)],
["Floppy disk","Saves your work","Most people now know this disk only as a save button.",F('M14 14H74L86 26V86H14Z')+F('M30 14H66V38H30ZM26 54H74V86H26Z',W)],
["Funnel","Filters a list","It lets only the things you want through.",F('M10 16H90L60 52V84L40 74V52Z')],
["Bell","Shows notifications","A dot or number on it is called a badge.",F('M50 12C30 12 26 30 26 46C26 62 16 66 16 72H84C84 66 74 62 74 46C74 30 70 12 50 12Z')+C(50,82,9)],
["Tooltip","A small hint about something on the screen","It often appears when you hover a mouse over a button.",`<path d="M8 22H92V62H60L50 78L40 62H8Z" fill="${I}"/>`+X('Save',24,-8,W)]]},
{id:'keys',name:'Keyboards and computers',group:'Screens',q:[
["Power","Turns a device on or off","It joins a 1 for on and a 0 for off.",L('M31 26A34 34 0 1 0 69 26M50 10V48',9)],
["Shift","Types capital letters","On old typewriters, this key really shifted the metal parts.",L('M50 12L88 50H68V86H32V50H12Z',6)],
["Caps lock","Keeps typing capitals until you turn it off","It is a shift arrow with a bar under it.",L('M50 8L86 42H68V64H32V42H14ZM32 82H68',6)],
["Enter","Starts a new line, or says go","It is also called return, from the carriage return of a typewriter.",L('M84 20V56H18M36 36L16 56L36 76',9)],
["Backspace","Deletes what is before the cursor","The delete key on many keyboards removes what comes after it.",L('M34 20H92V80H34L8 50ZM50 38L74 62M74 38L50 62',6)],
["Tab","Jumps to the next box or stop","Its name is short for tabulator, a tool for lining up columns.",L('M8 34H78M62 18L78 34L62 50M90 16V52M92 70H22M38 54L22 70L38 86M10 52V88',6)],
["Command","A shortcut key on Mac keyboards","The same looped square marks places of interest on signs in Scandinavia.",L('M36 36H64V64H36ZM36 36H24A12 12 0 1 1 36 24ZM64 36V24A12 12 0 1 1 76 36ZM64 64H76A12 12 0 1 1 64 76ZM36 64V76A12 12 0 1 1 24 64Z',6)],
["USB","A plug for connecting devices","The tips are a circle, a square and an arrow.",L('M50 84V18M50 62L28 48V38M50 70L74 54V42',6)+F('M50 6L60 22H40Z')+C(50,86,9)+C(28,34,7)+`<rect x="67" y="28" width="14" height="14" fill="${I}"/>`],
["Wi-Fi","A wireless internet signal","More arcs filled in means a stronger signal.",L('M10 40A58 58 0 0 1 90 40M25 56A36 36 0 0 1 75 56M39 70A16 16 0 0 1 61 70',8)+C(50,83,6)],
["Eject","Pushes out a disc, or safely removes a drive","",F('M50 16L88 60H12ZM12 70H88V84H12Z')],
["At sign","Goes between a name and a mail address","Its nicknames around the world include snail, monkey tail and, in Hebrew, strudel.",X('@',74)],
["Ethernet","A wired network connection","",L('M34 26L10 50L34 74M66 26L90 50L66 74',8)+C(36,50,6)+C(50,50,6)+C(64,50,6)],
["Padlock","The page or file is locked or encrypted","On a website, it shows a private connection. It doesn't prove the site is honest.",L('M30 46V32a20 20 0 0 1 40 0V46',9)+F('M18 46H82V88H18Z')+C(50,64,6,W)],
["Hourglass","Please wait","",L('M22 12H78M22 88H78M28 12C28 38 46 42 46 50C46 58 28 62 28 88M72 12C72 38 54 42 54 50C54 58 72 62 72 88',6)+F('M36 84C40 72 60 72 64 84Z')]]},
{id:'media',name:'Players and cameras',group:'Screens',q:[
["Play","Starts it","The triangle points the way the tape used to move.",F('M24 12L84 50L24 88Z')],
["Pause","Stops for a moment, and keeps your place","",F('M20 14H42V86H20ZM58 14H80V86H58Z')],
["Stop","Ends it","",F('M18 18H82V82H18Z')],
["Record","Starts recording","Red has meant recording since the days of tape machines.",C(50,50,32,RD)],
["Fast forward","Speeds ahead","",F('M10 18L50 50L10 82ZM50 18L90 50L50 82Z')],
["Rewind","Goes back","",F('M90 18L50 50L90 82ZM50 18L10 50L50 82Z')],
["Skip to next","Jumps to the next one","The bar at the end is what makes it different from fast forward.",F('M14 16L66 50L14 84ZM70 16H84V84H70Z')],
["Shuffle","Plays in a mixed-up order","",L('M8 28H26C48 28 48 72 70 72H88M8 72H26C48 72 48 28 70 28H88M76 16L90 28L76 40M76 60L90 72L76 84',7)],
["Repeat","Plays it again","With a small 1 in it, only one song repeats.",L('M12 46V40A12 12 0 0 1 24 28H84M70 12L86 28L70 44M88 54V60A12 12 0 0 1 76 72H16M30 56L14 72L30 88',7)],
["Mute","Turns the sound off","",F(speaker)+L('M62 38L86 62M86 38L62 62',8)],
["Closed captions","Shows the words on screen","Captions include sounds such as laughter. Subtitles often give only the speech.",bx(8,20,84,60,10,7)+X('CC',38)],
["Flash","Lights up a dark photo","",F(bolt)],
["Self-timer","Waits a few seconds before the photo","",K(50,56,32,8)+L('M50 56V36M40 10H60M50 10V22',8)],
["Close-up mode","Focuses on something very near","The flower is there because people love to photograph them. It is also called macro.",[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="24" rx="11" ry="15" transform="rotate(${a} 50 42)" fill="${I}"/>`).join('')+C(50,42,8,Y)+L('M50 62V92M50 86C62 86 70 80 72 70',6)],
["Aspect or crop","Trims the edges of a picture","It comes from a real tool with two L-shaped pieces.",L('M28 8V72H92M8 28H72V92',9)]]},
{id:'road',name:'Road signs',group:'Getting around',q:[
["Stop sign","Come to a full stop","Drivers can tell it by its eight sides, even from behind or under snow.",`<path d="${poly(8,46,Math.PI/8)}" fill="${RD}" stroke="${W}" stroke-width="3"/>`+X('STOP',25,0,W)],
["Yield, or give way","Let the others go first","It is the only common sign that is a triangle pointing down.",`<path d="M8 14H92L50 88Z" fill="${W}" stroke="${RD}" stroke-width="12" stroke-linejoin="round"/>`],
["No entry","Do not drive in here","",C(50,50,44,RD)+`<rect x="20" y="41" width="60" height="18" fill="${W}"/>`],
["No U-turn","Do not turn around here","",ban(L('M38 74V44A14 14 0 0 1 66 44V56',8)+F('M54 54H78L66 70Z'))],
["No parking","Do not leave your car here","This is the North American style. Many countries use a blue circle with a red slash.",ban(X('P',56))],
["Roundabout","Cars circle around the middle","In places that drive on the right, traffic moves counterclockwise.",dia(L('M50 29A21 21 0 0 1 70 56',6)+L('M64 66A21 21 0 0 1 32 61',6)+L('M29 52A21 21 0 0 1 41 31',6)+F('M61 52L79 55L67 68ZM36 72L25 58L41 55ZM36 23L50 30L38 41Z'))],
["Slippery road","The road may be slick","It matters most when the road is wet or icy.",dia(F('M34 30H66L70 48H30Z')+L('M36 54C28 62 44 68 34 78M64 54C56 62 72 68 62 78',5))],
["Lanes merge","Two lanes of traffic join into one","",dia(L('M52 78V26M66 74C66 58 54 56 52 44',7)+F('M52 16L64 34H40Z'))],
["Pedestrian crossing","People may be walking across","",dia(C(52,25,7)+L('M52 36L48 54L60 66L62 78M48 54L38 76M52 38L66 48M51 38L38 50',6))],
["Railroad crossing","Trains cross the road here","The X shape is called a crossbuck.",T(`<rect x="4" y="41" width="92" height="18" fill="${W}" stroke="${I}" stroke-width="4"/>`,'rotate(35 50 50)')+T(`<rect x="4" y="41" width="92" height="18" fill="${W}" stroke="${I}" stroke-width="4"/>`,'rotate(-35 50 50)')],
["Steep hill","The road drops sharply","A percent on the sign tells you how steep. 10% means down 10 for every 100 along.",dia(F('M22 48L76 66V70H22Z')+T(F('M-13 -9H7L13 0V7H-13Z')+C(-7,8,4)+C(7,8,4),'translate(50 46) rotate(18)'))],
["Traffic lights ahead","Get ready for a signal","",dia(`<rect x="38" y="22" width="24" height="56" rx="6" fill="${I}"/>`+C(50,33,7,RD)+C(50,50,7,O)+C(50,67,7,'#4cc46a'))],
["Two-way traffic","Cars come from both directions","",dia(L('M39 74V36M61 26V64',7)+F('M39 22L50 40H28ZM61 78L72 60H50Z'))],
["Dead end","The road doesn't go through","This T shape is used in many countries. In North America it is often written in words.",sq(L('M50 88V42',12,W)+L('M30 32H70',14,RD))],
["Winding road","There are several curves ahead","",dia(L('M44 78C44 62 62 62 56 48C50 38 40 40 46 28',7)+F('M50 14L58 32L38 30Z'))]]},
{id:'dash',name:'Car dashboard lights',group:'Getting around',q:[
["Check engine","The engine or exhaust system has a fault","If it flashes, ease off and get help soon. Driving on can ruin expensive parts.",L('M28 36H40V28H34M40 28H56M48 28V36H64L74 46H82V40H90V72H82V66H74L66 76H38L28 66V36M28 50H14M14 40V62',6,O)],
["Oil pressure","The oil pressure is too low","Stop safely and turn the engine off. A few minutes can destroy it.",L('M12 40L26 46V70H66L88 44L64 52L52 44H26M38 44V34M30 34H48',6,RD)+F('M90 56C95 64 94 70 90 70C86 70 85 64 90 56Z',RD)],
["Battery","The battery isn't charging","The cause is often the alternator or its belt, rather than the battery.",bx(10,34,80,46,4,6,'none',RD)+L('M22 34V24H36V34M64 34V24H78V34M22 56H36M64 56H78M71 49V63',6,RD)],
["Engine too hot","The coolant temperature is too high","Pull over and let it cool. Never open a hot radiator cap.",L('M50 12V54M50 18H64M50 30H64M50 42H64',6,RD)+C(50,62,10,RD)+L('M10 70q8 8 16 0t10 2M64 72q8 6 14-2t12 2M10 86q10 8 20 0t20 0t20 0t20 0',5,RD)],
["Low tire pressure","A tire needs air","Cold mornings can set it off, since air shrinks when it cools.",L('M28 18C8 40 14 66 26 78H74C86 66 92 40 72 18M32 78V88M44 78V88M56 78V88M68 78V88M50 28V52',6,O)+C(50,64,5,O)],
["ABS","The anti-lock brakes have a fault","Normal braking usually still works, but the wheels could lock on a slippery road.",K(50,50,28,6,O)+L('M14 24A44 44 0 0 0 14 76M86 24A44 44 0 0 1 86 76',6,O)+X('ABS',21,0,O)],
["Brake warning","The parking brake is on, or the brakes have a problem","If the parking brake is off and it stays lit, don't drive.",K(50,50,28,6,RD)+L('M14 24A44 44 0 0 0 14 76M86 24A44 44 0 0 1 86 76M50 34V54',6,RD)+C(50,65,4.5,RD)],
["Seat belt","Someone isn't buckled up","",C(50,20,11,RD)+L('M28 86V52Q28 38 42 38H58Q72 38 72 52V86M32 42L70 78',7,RD)],
["Airbag","The airbag system has a fault","The airbags might not open in a crash, so have it checked.",C(28,24,9,RD)+L('M26 40L32 66H58L70 84M26 40L14 70L24 86',7,RD)+C(62,44,17,RD)],
["High beams","The brightest headlights are on","The light is blue. Dim them when another car is coming.",F('M50 20C82 22 92 38 92 50C92 62 82 78 50 80Z',B)+L('M8 24H40M8 41H40M8 59H40M8 76H40',6,B)],
["Low beams","The normal headlights are on","The lines slant down, because the light points at the road.",F('M50 20C82 22 92 38 92 50C92 62 82 78 50 80Z',G)+L('M40 22L10 32M40 39L10 49M40 56L10 66M40 73L10 83',6,G)],
["Rear defroster","Clears the back window","The rectangle is the back window. A curved shape means the front one.",bx(10,20,80,58,6,6)+L('M30 66q-7-8 0-16t0-16M50 66q-7-8 0-16t0-16M70 66q-7-8 0-16t0-16',5)],
["Low fuel","It's time to fill up","A small arrow beside the pump shows which side the fuel cap is on.",F('M16 88V18Q16 12 22 12H52Q58 12 58 18V88Z',O)+`<rect x="24" y="22" width="26" height="20" fill="${W}"/>`+L('M58 48H66Q72 48 72 56V70A7 7 0 0 0 86 70V36L72 22',6,O)],
["Hazard lights","All the turn signals are flashing","Use them when you are stopped somewhere dangerous.",`<path d="M50 14L92 84H8Z" fill="none" stroke="${RD}" stroke-width="7" stroke-linejoin="round"/><path d="M50 40L70 73H30Z" fill="none" stroke="${RD}" stroke-width="6" stroke-linejoin="round"/>`],
["Windshield washer","Sprays the front window","If this light is on, the washer fluid is low.",L('M10 44Q50 12 90 44L78 78Q50 60 22 78ZM50 66V34M50 34Q40 24 30 34M50 34Q60 24 70 34',6)]]},
{id:'maps',name:'Maps and outdoors',group:'Getting around',q:[
["Compass rose","Shows north, south, east and west","Old mapmakers thought it looked like a flower.",F('M50 6L60 40L94 50L60 60L50 94L40 60L6 50L40 40Z')+C(50,50,6,W)],
["Contour lines","Show height. Close together means steep","Every point on one line is at the same height.",L('M50 10C80 10 94 34 90 54C86 80 62 92 40 88C14 84 6 58 14 38C20 20 34 10 50 10Z',4)+L('M52 26C70 26 78 42 74 56C70 70 56 76 42 72C28 68 24 54 30 42C34 32 42 26 52 26Z',4)+L('M52 42C60 42 62 50 58 56C52 62 42 58 42 52C42 46 46 42 52 42Z',4)],
["Scale bar","Shows how far a distance on the map really is","It still works if the map is made bigger or smaller.",`<rect x="8" y="46" width="21" height="12" fill="${I}"/><rect x="50" y="46" width="21" height="12" fill="${I}"/>`+L('M8 46H92V58H8Z',4)+X('0',18,-18,I,10)+X('5 km',18,-18,I,78)],
["Star in a circle","A capital city","Smaller towns are usually plain dots.",K(50,50,40,6)+F(poly(5,30).replace(/L/g,' ').slice(0,0)+'M50 20L58 41L80 41L62 55L69 77L50 63L31 77L38 55L20 41L42 41Z')],
["Location pin","The exact place","The point at the bottom marks the spot.",F('M50 92C36 70 20 56 20 38A30 30 0 0 1 80 38C80 56 64 70 50 92Z',RD)+C(50,38,11,W)],
["Railway line","Trains run here","",L('M6 50H94',6)+L([14,30,46,62,78].map(x=>`M${x+4} 36V64`).join(''),5)],
["Campsite","You can pitch a tent here","",sq(F('M50 24L84 78H16Z',W)+F('M50 48L64 78H36Z','#6b4a2f'),'#6b4a2f')],
["Peak or summit","The top of a mountain","The number beside it is the height above sea level.",F('M50 22L82 78H18Z')+X('842',18,-38,I,78)],
["Dash and dot line","A border between countries or states","",L('M8 60L32 52',6)+C(43,48,4)+L('M54 45L74 38',6)+C(84,34,4)],
["Trailhead or hiking","A walking path starts here","",sq(C(54,20,8,W)+L('M52 34L46 54L60 66L62 84M46 54L34 82M52 36L66 48M72 38V84',6,W)+L('M42 34L36 52',9,W),'#6b4a2f')],
["Wavy blue lines","Water, such as a river or lake","",L('M8 32q14-14 28 0t28 0t28 0M8 54q14-14 28 0t28 0t28 0M8 76q14-14 28 0t28 0t28 0',7,B)],
["Bridge","A road or path crosses over","",L('M8 34H92M8 66H92',6)+L('M8 34L0 24M92 34L100 24M8 66L0 76M92 66L100 76',6)],
["Lighthouse","A tower with a light that guides ships","",F('M38 90L44 38H56L62 90Z',RD)+F('M42 56H58L59 68H41Z',W)+F('M42 24H58V38H42ZM50 12L62 24H38Z')+L('M34 30L12 22M34 34L12 42M66 30L88 22M66 34L88 42',5,O)]]},
{id:'place',name:'Public places',group:'Out and about',q:[
["Wheelchair access","People using wheelchairs can get in","It is called the International Symbol of Access.",sq(C(42,20,8,W)+L('M42 32V56H62L72 78H80M42 42H60',7,W)+L('M34 48A20 20 0 1 0 60 72',7,W))],
["Information","You can ask for help here","",sq(C(50,26,8,W)+L('M42 44H50V76M40 76H60',9,W))],
["Restrooms","Toilets are here","",sq(man(30,58,1,W)+T(C(0,-24,7,W)+F('M-6 -14h12l10 28h-9v20h-5v-20h-4v20h-5v-20h-9z',W),'translate(70 58)')+L('M50 18V84',4,W))],
["Elevator, or lift","Rides up and down between floors","",sq(bx(22,40,56,46,2,4,'none',W)+man(40,72,.55,W)+man(60,72,.55,W)+F('M36 14L46 30H26ZM64 30L74 14H54Z',W))],
["Escalator","Moving stairs","",sq(L('M16 78H34L70 40H86',9,W)+man(48,36,.7,W))],
["Emergency exit","The way out in an emergency","The running figure was designed in Japan, and is now used all over the world.",sq(`<rect x="56" y="16" width="30" height="68" fill="${W}"/>`+C(44,26,7,W)+L('M42 38L36 54L48 62L46 80M36 54L26 68L14 66M42 40L56 48M40 40L26 44',6,W),G)],
["No smoking","You may not smoke here","",ban(`<rect x="18" y="50" width="46" height="11" fill="${I}"/>`+L('M70 52V60M76 52V60M70 42C70 34 78 36 76 28',4))],
["First aid","Medical help or supplies are here","Green with a white cross is the international standard for it.",sq(F('M40 20H60V40H80V60H60V80H40V60H20V40H40Z',W),G)],
["Baggage claim","Pick up your suitcases here","",sq(F('M18 40H82V80H18Z',W)+L('M38 38V24H62V38',7,W)+L('M34 42V78M66 42V78',4,B))],
["Lost and found","Lost things are kept here","",sq(L('M24 26A13 13 0 1 1 38 44V54',7,W)+C(38,66,4.5,W)+F('M58 42H84V74H58Z',W)+L('M64 42V34H78V42',5,W))],
["Hearing loop","Helps people who use hearing aids","It sends the sound straight to a hearing aid that has a T setting.",sq(L('M32 42A18 18 0 0 1 68 42C68 56 54 58 54 70A9 9 0 0 1 38 74M42 44A8 8 0 0 1 58 44',7,W)+L('M20 84L80 18',5,W))],
["Drinking water","The water is safe to drink","",sq(L('M26 34H58V46M36 34V22M28 22H44',8,W)+F('M42 58H72L68 84H46Z',W))],
["Pharmacy","Medicine is sold here","A green cross is used across much of Europe.",F('M36 8H64V36H92V64H64V92H36V64H8V36H36Z',G)],
["Quiet, please","Keep your voice down","",sq(F('M30 34C30 16 70 16 70 40C70 48 78 54 74 58L70 60C72 72 66 74 58 72V86H30Z',W)+L('M78 44V74',7,O))],
["Baby changing","A table for changing a baby","",sq(C(26,46,9,W)+F('M38 40H66Q76 40 80 52L70 58H38Z',W)+L('M12 70H88M22 70V84M78 70V84',7,W))]]},
{id:'safe',name:'Warnings and hazards',group:'Out and about',q:[
["Radiation","There is radioactive material","The shape is called a trefoil. It was first drawn in 1946 in California.",tri(C(50,62,5)+[0,120,240].map(a=>`<path d="M45.500 54.200L39 43A22 22 0 0 1 61 43L54.500 54.200A9 9 0 0 0 45.500 54.200Z" transform="rotate(${a} 50 62)" fill="${I}"/>`).join(''))],
["High voltage","You could get an electric shock","",tri(T(F(bolt),'translate(24 32) scale(.52)'))],
["Flammable","It catches fire easily","",ghs(T(F(flame)+L('M28 96H72',6),'translate(20 17) scale(.6)'))],
["Oxidizer","It makes fires burn stronger","It is a flame over a circle. It feeds a fire with oxygen.",ghs(T(F(flame),'translate(27 10) scale(.46)')+K(50,63,12,5))],
["Toxic","It can poison you, even in small amounts","",ghs(T(F('M50 10C28 10 18 24 18 40C18 52 26 56 30 60V72H70V60C74 56 82 52 82 40C82 24 72 10 50 10Z')+C(37,42,8,W)+C(63,42,8,W)+F('M50 52L55 60H45Z',W)+L('M16 78L84 100M84 78L16 100',8),'translate(26 19) scale(.48)'))],
["Corrosive","It burns skin and eats through metal","The picture shows drops falling on a hand and on a bar.",ghs(L('M34 30L46 36M54 36L66 30',6)+F('M42 42L45 50H39ZM58 42L61 50H55Z')+F('M24 58H46V64H40L37 60L34 64H24ZM54 62C58 54 74 54 76 58V64H54Z'))],
["Harms the environment","It is dangerous to fish and water life","The picture shows a dead tree and a dead fish.",ghs(L('M36 66V34M36 44L28 36M36 50L44 40M24 66H72',5)+F('M48 58C54 48 66 48 70 56L78 50V64L70 58C66 66 54 66 48 58Z')+C(54,56,1.8,W))],
["Gas under pressure","The container could burst if heated","",ghs(T(F('M-24 -7H10Q18 -7 20 -3H26V3H20Q18 7 10 7H-24Q-28 0 -24 -7Z'),'translate(50 50) rotate(-35)'))],
["Explosive","It can blow up","",ghs(C(50,58,10)+L('M50 40V28M38 46L28 36M62 46L72 36M34 58H26M66 58H74M40 70L34 76M60 70L66 76',5))],
["Wet floor","You could slip","",tri(C(56,38,5)+L('M54 46L46 58L58 64L68 60M46 58L36 72M54 47L40 46M30 78H70',5))],
["Wear eye protection","Put on safety glasses","A blue circle means that you must do it.",C(50,50,44,B)+C(50,46,26,W)+F('M22 38H78V50Q68 58 54 50H46Q32 58 22 50Z')],
["Wear a hard hat","Put on a helmet here","",C(50,50,44,B)+F('M26 48A24 24 0 0 1 74 48H82V55H18V48Z',W)+F('M30 59H70Q68 80 50 80Q32 80 30 59Z',W)],
["Fire extinguisher","A tool for putting out small fires is here","Red squares mark fire equipment.",sq(F('M36 38Q36 30 48 30Q60 30 60 38V84H36Z',W)+L('M48 30V20H64M48 22L30 34V48',6,W)+T(F(flame,W),'translate(62 46) scale(.32)'),RD)],
["Defibrillator, or AED","A machine that can restart a heart","It speaks to you and tells you what to do, so anybody can use it.",sq(F('M50 82C18 60 14 42 22 30C30 20 44 22 50 34C56 22 70 20 78 30C86 42 82 60 50 82Z',W)+T(F(bolt,G),'translate(29 28) scale(.42)'),G)],
["General warning","Be careful, there's some kind of danger","",tri(L('M50 38V60',9)+C(50,74,5.5))]]},
{id:'wash',name:'Laundry labels',group:'At home',q:[
["Wash tub","It can go in the washing machine","A number inside is the hottest water it can take.",L(tub,6)+L(wave,5)],
["Hand wash","Wash it gently by hand","",L(tub,6)+L(wave,5)+L('M40 72V54M48 70V48M56 70V48M64 72V54M40 72Q52 80 64 72M40 66L32 60',5)],
["Do not wash","Keep it away from water","It usually needs dry cleaning.",L(tub,6)+L(wave,5)+no],
["Bleach","Any bleach is fine","",L('M50 12L90 84H10Z',7)],
["Do not bleach","Keep bleach away from it","",L('M50 12L90 84H10Z',7)+no],
["Non-chlorine bleach only","Use only a gentler, oxygen bleach","It is the bleach triangle with two slanted lines.",L('M50 12L90 84H10ZM46 38L24 80M58 46L40 80',6)],
["Tumble dry","It can go in the dryer","One dot inside means low heat, and two mean normal heat.",bx(10,10,80,80,3,6)+K(50,50,30,6)],
["Tumble dry, low heat","Use the dryer on low","",bx(10,10,80,80,3,6)+K(50,50,30,6)+C(50,50,6)],
["Do not tumble dry","Keep it out of the dryer","Heat could shrink it.",bx(10,10,80,80,3,6)+K(50,50,30,6)+no],
["Line dry","Hang it up to dry","",bx(10,10,80,80,3,6)+L('M10 14Q50 46 90 14',5)],
["Dry flat","Lay it on a flat surface","Heavy knits stretch if you hang them wet.",bx(10,10,80,80,3,6)+L('M28 50H72',7)],
["Drip dry","Hang it up without wringing it","",bx(10,10,80,80,3,6)+L('M32 28V72M50 28V72M68 28V72',7)],
["Iron","You can iron it","More dots mean more heat, from one to three.",L(iron+'M40 38V28H82M12 78C12 58 26 54 84 54',6)],
["Do not iron","Keep the iron away","",L(iron+'M40 38V28H82M12 78C12 58 26 54 84 54',6)+no],
["Dry clean","Take it to a dry cleaner","Letters inside tell the cleaner which cleaning fluid to use.",K(50,50,38,7)]]},
{id:'pack',name:'Packages and recycling',group:'At home',q:[
["Recycling loop","It can be recycled, or was made from recycled material","It was designed by a student, Gary Anderson, for a contest in 1970.",[0,120,240].map(a=>T(L('M35 32L46 14H56L66 31',8,G)+F('M74 24L70 44L52 34Z',G),`rotate(${a} 50 52)`)).join('')],
["Number in a triangle","Which type of plastic it is","It doesn't promise that your town will recycle it. Number 1 is PET, used for water bottles.",L('M50 12L88 78H12Z',6)+X('1',34,8)],
["This way up","Keep the arrows pointing up","",L('M32 74V24M68 74V24M16 40L32 22L48 40M52 40L68 22L84 40M14 88H86',8)],
["Fragile","It breaks easily, so handle it with care","",F('M26 10H74Q74 48 54 54V80H70V90H30V80H46V54Q26 48 26 10Z')+L('M52 10L44 24L56 30L48 44',4,W)],
["Keep dry","Don't let it get wet","",F('M50 24C22 24 10 44 10 54C18 46 28 46 34 54C40 46 46 46 50 52C54 46 60 46 66 54C72 46 82 46 90 54C90 44 78 24 50 24Z')+L('M50 50V82Q50 90 40 88M50 24V18',6)+L('M20 8V16M38 4V12M62 4V12M80 8V16',4,B)],
["Crossed-out bin","Don't throw it in the trash","It is on batteries and electronics, which need special recycling.",L('M24 28H76L70 78H30ZM18 28H82M40 28V18H60V28',6)+C(66,84,7)+L('M14 12L86 88M86 12L14 88',5)],
["Glass and fork","It is safe to use with food","",F('M14 12H46Q46 42 34 46V78H44V88H16V78H26V46Q14 42 14 12Z')+L('M62 12V32Q62 42 72 42Q82 42 82 32V12M72 12V88',6)],
["Open jar with 12M","Use it within 12 months of opening","You will find it on creams and makeup.",bx(20,42,60,46,6,6)+L('M18 28L74 12',9)+X('12M',24,14)],
["Estimated sign","The amount inside is right on average","The letter e is used on packages sold in Europe.",X('℮',84)],
["Barcode","A scanner reads it to find the product","The lines stand for the numbers printed below.",[8,14,22,32,37,46,56,61,70,78,88].map((x,i)=>`<rect x="${x}" y="14" width="${[3,5,3,2,6,3,2,6,3,6,4][i]}" height="60" fill="${I}"/>`).join('')+X('0 12345 6',14,36)],
["Flame on a label","Keep it away from fire","",tri(T(F(flame),'translate(25 33) scale(.5)'))],
["Do not stack","Don't put anything on top","",bx(22,54,56,34,2,6)+bx(30,18,40,26,2,6)+no],
["Keep away from heat","Don't leave it in the sun","",bx(24,56,52,32,2,6)+C(30,26,10,O)+L('M30 6V10M12 26H16M17 13L20 16M46 26H50M43 13L40 16M56 14L84 42',5,O)]]},
{id:'math',name:'Math symbols',group:'Numbers and letters',q:[
["Not equal","The two sides are different","",X('≠',86)],["Approximately equal","Nearly the same","",X('≈',86)],["Less than or equal to","It can be smaller or the same","",X('≤',86)],
["Infinity","It goes on without end","It was first used for this by John Wallis in 1655. The shape is called a lemniscate.",X('∞',90)],["Pi","A circle's distance around, divided by its width","It is about 3.14159, and its digits never end or repeat in a pattern.",X('π',90)],
["Square root","What number times itself gives this?","",X('√',90)],["Sigma","Add all of these up","It is the Greek capital S, for sum.",X('Σ',84)],["Integral","The total built up under a curve","It is a stretched-out S, also for sum.",X('∫',90)],
["Therefore","So this follows","",X('∴',90)],["Because","The reason is","It is the therefore sign upside down.",X('∵',90)],["Element of","This belongs to the set","",X('∈',86)],["Union","Everything in either set","",X('∪',86)],["Intersection","Only what is in both sets","",X('∩',86)],
["Empty set","A set with nothing in it","",X('∅',84)],["Plus or minus","Either added or taken away","It is often used for a margin of error.",X('±',88)],["Factorial","Multiply by every whole number down to 1","4! is 4 × 3 × 2 × 1, which is 24.",X('n!',74)],
["Delta","The change in something","",X('Δ',84)],["Perpendicular","The lines meet at a right angle","",X('⊥',84)],["Parallel","The lines never meet","",X('∥',84)],["For all","It is true for every one","It is an upside-down A, for all.",X('∀',84)]]},
{id:'punct',name:'Punctuation and print',group:'Numbers and letters',q:[
["Ampersand","And","It grew out of the Latin word et, written as one shape.",X('&amp;',84)],["Ellipsis","Words left out, or a trailing thought","",X('…',90,-16)],["Em dash","A strong break in a sentence","It is about as wide as a letter M.",X('—',84)],
["Semicolon","Joins two complete, related sentences","",X(';',90)],["Asterisk","Look for a note at the bottom","Its name means little star.",X('*',110,22)],["Tilde","About, or a wavy accent","On an n, it makes the sound in the Spanish word mañana.",X('~',100)],
["Pilcrow","The start of a new paragraph","",X('¶',80)],["Section sign","A numbered part of a law","",X('§',80)],["Interrobang","A question and a shout in one","An advertising man, Martin Speckter, invented it in 1962.",X('‽',84)],
["Octothorpe","A number, or a hashtag","It is also called the pound sign, hash or number sign.",X('#',84)],["Caret","Insert something here","In some math, it means to the power of.",X('^',110,26)],["Copyright","Someone owns the rights to this work","",X('©',80)],
["Registered trademark","The brand name is officially registered","TM can be used without registering.",X('®',80)],["Dagger","A second footnote, after the asterisk","It is also called an obelus or obelisk.",X('†',84)],["Guillemets","Quotation marks in French and other languages","",X('« »',56)],
["Backslash","Separates folders on Windows","The one in web addresses leans the other way.",X('\\\\'.slice(1),84)],["Umlaut","Two dots that change a vowel's sound","It is common in German.",X('ü',84)],["Cedilla","Makes a c sound like an s","You see it in the French word façade.",X('ç',84)],
["Square brackets","Words added by an editor","",X('[ ]',70)],["Bullet","One item in a list","",C(24,30,7)+C(24,54,7)+C(24,78,7)+L('M42 30H84M42 54H84M42 78H84',5)]]},
{id:'greek',name:'Greek letters',group:'Numbers and letters',q:[
["Alpha","The first letter. It can also mean the leader","Alpha and beta together gave us the word alphabet.",X('α',88,-8)],["Beta","An early version for testing","",X('β',80,-4)],["Gamma","The strongest kind of ray","Gamma rays carry more energy than X-rays.",X('γ',84,-10)],
["Theta","An unknown angle","",X('θ',84)],["Lambda","Wavelength, in physics","",X('λ',84)],["Mu","One millionth, as in a micrometer","",X('μ',84,-10)],["Rho","Density, in physics","It looks like a p but sounds like an r.",X('ρ',84,-10)],["Small sigma","Standard deviation, or how spread out data is","",X('σ',88,-8)],
["Phi","The golden ratio, about 1.618","",X('φ',80,-8)],["Psi","Psychology, or a wave in quantum physics","",X('Ψ',80)],["Omega","The last letter. As a unit, ohms","",X('Ω',80)],["Epsilon","A very small amount","",X('ε',90,-8)],["Eta","Efficiency, in engineering","It looks like an n.",X('η',84,-10)],["Tau","Two times pi, to some math fans","",X('τ',90,-8)]]},
{id:'money',name:'Money around the world',group:'Numbers and letters',q:[
["Dollar","United States, Canada, Australia and others","",X('$',84)],["Euro","Germany, France, Italy and others","",X('€',84)],["Pound","United Kingdom","The shape is a fancy L, for the Latin word libra.",X('£',84)],["Yen or yuan","Japan and China","",X('¥',84)],
["Rupee","India","It was chosen in a contest in 2010.",X('₹',84)],["Shekel","Israel","It joins the first letters of the Hebrew words shekel chadash.",X('₪',80)],["Won","South Korea","",X('₩',80)],["Ruble","Russia","",X('₽',84)],["Lira","Turkey","",X('₺',84)],
["Naira","Nigeria","",X('₦',80)],["Baht","Thailand","",X('฿',84)],["Dong","Vietnam","",X('₫',84)],["Peso","The Philippines","",X('₱',84)],["Hryvnia","Ukraine","",X('₴',84)],["Bitcoin","No country. It exists only on computers","",X('₿',84)],["Cent","One hundredth of a dollar","",X('¢',84)]]},
{id:'morse',name:'Morse code',group:'Codes',q:[['E','.'],['T','-'],['I','..'],['M','--'],['S','...'],['O','---'],['A','.-'],['N','-.'],['R','.-.'],['K','-.-'],['H','....'],['L','.-..'],['D','-..'],['W','.--'],['U','..-'],['G','--.']].map(([a,b])=>['The letter '+a,'',{E:'It is the shortest code, because E is the most common letter in English.',S:'SOS is three dots, three dashes, three dots.',O:'SOS was chosen because it is easy to send and hear. It doesn\'t stand for any words.',K:'Radio operators send K to mean go ahead.'}[a]||'A dash lasts as long as three dots.',morse(b)])},
{id:'braille',name:'Braille letters',group:'Codes',q:[['A',[1]],['B',[1,2]],['C',[1,4]],['D',[1,4,5]],['E',[1,5]],['F',[1,2,4]],['G',[1,2,4,5]],['H',[1,2,5]],['I',[2,4]],['J',[2,4,5]],['K',[1,3]],['L',[1,2,3]]].map(([a,b])=>['The letter '+a,'',{A:'Louis Braille was a teenager when he created this system in the 1820s.',K:'K to T are the same as A to J, with one more dot at the bottom left.'}[a]||'Every letter fits under one fingertip, in a cell of six dots.',brl(b)])},
{id:'music',name:'Music notes',group:'Arts and play',q:[
["Whole note","Held for four beats","",head(50,50,0)],["Half note","Held for two beats","",head(42,72,0)+L('M54 68V16',5)],["Quarter note","Held for one beat","",head(42,72)+L('M54 68V16',5)],["Eighth note","Held for half a beat","The curved tail is called a flag.",head(40,74)+L('M52 70V14C56 30 74 32 70 52',5)],["Beamed eighth notes","Two half-beat notes joined together","",head(26,74)+head(70,68)+L('M38 70V22M82 64V16',5)+L('M38 24L82 18',11)],
["Sharp","Play it a half step higher","",L('M38 14V88M62 10V84',5)+L('M24 42L78 32M24 68L78 58',9)],["Flat","Play it a half step lower","",L('M34 8V84C60 72 70 56 58 48C50 42 38 50 34 58',7)],["Natural","Cancels a sharp or flat","",L('M36 8V66L64 58M64 92V34L36 42',6)],
["Quarter rest","One beat of silence","",F('M42 10L62 36C54 44 54 50 66 64C50 58 42 66 54 86C34 76 34 60 48 58L34 40C44 32 46 24 42 10Z')],["Fermata","Hold it longer than written","Musicians sometimes call it a bird's eye.",L('M14 66A36 36 0 0 1 86 66',8)+C(50,62,7)],["Repeat sign","Go back and play it again","",staff+L('M80 26V74',9)+L('M66 26V74',3)+C(54,44,4)+C(54,56,4)],
["Crescendo","Get louder little by little","",L('M88 26L12 50L88 74',6)],["Decrescendo","Get softer little by little","",L('M12 26L88 50L12 74',6)],["Forte","Play it loudly","",X('<tspan font-style="italic" font-family="Georgia,serif">f</tspan>',90)],["Piano","Play it softly","The instrument was first called a pianoforte, because it could play soft and loud.",X('<tspan font-style="italic" font-family="Georgia,serif">p</tspan>',90,-12)],
["Tie","Joins two notes into one long one","",head(22,40)+head(78,40)+L('M22 60Q50 84 78 60',6)],["Staccato","Play it short and crisp","It is the dot under or over the note.",head(42,58)+L('M54 54V8',5)+C(42,82,6)]]},
{id:'chess',name:'Cards and chess',group:'Arts and play',q:[
["Spades","A black card suit, like a pointed leaf","",F('M50 8C60 30 88 44 86 62C84 78 64 80 56 66C56 80 60 88 66 92H34C40 88 44 80 44 66C36 80 16 78 14 62C12 44 40 30 50 8Z')],["Clubs","A black card suit, like a clover","",C(50,28,18)+C(28,58,18)+C(72,58,18)+F('M46 50H54C54 74 58 86 66 92H34C42 86 46 74 46 50Z')],["Hearts","A red card suit, like love","",F('M50 88C14 62 8 44 16 28C26 12 44 18 50 34C56 18 74 12 84 28C92 44 86 62 50 88Z',RD)],["Diamonds","A red card suit with four points","",F('M50 8L82 50L50 92L18 50Z',RD)],
["King","Moves one square in any direction","If it can't escape an attack, that is checkmate.",L('M50 6V26M40 15H60',6)+F('M28 88H72V80H28ZM32 76H68L78 46Q66 34 50 46Q34 34 22 46Z')+F('M42 42L50 24L58 42Z')],["Queen","Moves any distance in any direction","She is the most powerful piece.",F('M28 88H72V80H28ZM32 76H68L84 30L64 52L50 20L36 52L16 30Z')+C(16,27,5)+C(50,16,5)+C(84,27,5)],["Rook","Moves in straight lines","It is also called a castle.",F('M26 88H74V78H66V44H74V16H62V26H56V16H44V26H38V16H26V44H34V78H26Z')],
["Bishop","Moves only on diagonals","It always stays on the color where it began.",F('M26 88H74V78H60L56 62H62V54H38V62H44L40 78H26ZM50 14C32 28 32 44 40 50H60C68 44 68 28 50 14Z')+C(50,11,5)+L('M50 40L58 28',4,W)],["Knight","Moves in an L shape","It is the only piece that can jump over others.",F('M28 88H76V78H70C74 44 66 20 42 16L40 8L32 18C26 26 20 40 14 50L24 60L40 50C46 58 32 66 32 78H28Z')+C(38,30,3.5,W)],["Pawn","Moves forward and captures on the diagonal","If it gets all the way across, it can become another piece.",C(50,28,16)+F('M40 42H60L66 74H72V88H28V74H34Z')]]},
{id:'shape',name:'Shapes and their names',group:'Arts and play',q:[
["Pentagon","Five sides","",shape(poly(5))],["Hexagon","Six sides","Bees build their honeycomb in this shape.",shape(poly(6))],["Heptagon","Seven sides","",shape(poly(7))],["Octagon","Eight sides","",shape(poly(8,42,Math.PI/8))],["Rhombus","Four equal sides, tilted","",shape('M50 8L82 50L50 92L18 50Z')],["Parallelogram","Two pairs of parallel sides, leaning over","",shape('M28 24H94L72 76H6Z')],["Trapezoid","Only one pair of parallel sides is needed","In British English it is called a trapezium.",shape('M30 24H70L92 76H8Z')],
["Ellipse","A stretched circle","The planets travel around the Sun in this shape.",`<ellipse cx="50" cy="50" rx="42" ry="26" fill="#8ec5b5" stroke="${I}" stroke-width="5"/>`],["Crescent","A curved shape like a thin moon","",shape('M62 10A42 42 0 1 0 62 90A50 50 0 0 1 62 10Z')],["Semicircle","Half of a circle","",shape('M8 68A42 42 0 0 1 92 68Z')],["Right triangle","A triangle with one square corner","",shape('M18 14V84H88Z')+L('M18 70H32V84',4)],["Isosceles triangle","A triangle with two equal sides","",shape('M50 8L78 90H22Z')],
["Cylinder","A solid like a can","",shape('M20 24V76A30 12 0 0 0 80 76V24')+`<ellipse cx="50" cy="24" rx="30" ry="12" fill="#bfe0d3" stroke="${I}" stroke-width="5"/>`],["Cone","A solid with a round base and one point","",shape('M50 8L84 76A34 12 0 0 1 16 76Z')+L('M16 76A34 12 0 0 1 84 76',3)],["Cube","A solid with six square faces","",shape('M50 8L88 28V72L50 92L12 72V28Z')+L('M12 28L50 48L88 28M50 48V92',5)],["Pyramid","A solid with a flat base and sides that meet at a point","",shape('M50 10L92 70L58 90L8 74Z')+L('M50 10L58 90',5)],["Sector","A slice of a circle, like pizza","",shape('M20 86L30 12A74 74 0 0 1 88 58Z')],["Spiral","A curve that winds out from the middle","",L('M50 50C50 44 60 44 60 52C60 64 40 66 38 50C36 32 66 28 72 48C78 74 40 86 26 62C14 36 40 12 64 18',6)]]},
{id:'weather',name:'Weather symbols',group:'Science and nature',q:[
["Cold front","Cold air is pushing in","The triangles point the way the cold air is moving.",L('M4 40Q50 24 96 40',5,B)+F('M12 38L30 34L25 58ZM42 32H60L51 56ZM72 34L90 39L76 58Z',B)],["Warm front","Warm air is moving in","It often brings hours of steady, light rain.",L('M4 60Q50 48 96 60',5,RD)+F('M14 57A10 10 0 0 1 34 54ZM41 53A10 10 0 0 1 61 53ZM68 54A10 10 0 0 1 88 58Z',RD)],
["High pressure","Usually calm, clear weather","",X('H',90,0,B)],["Low pressure","Often cloudy, wet or windy","",X('L',90,0,RD)],["Sunny","Clear skies","",C(50,50,20,O)+L([0,45,90,135,180,225,270,315].map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return`M${50+30*c} ${50+30*s}L${50+42*c} ${50+42*s}`}).join(''),6,O)],["Partly cloudy","Some sun and some cloud","",C(66,32,17,O)+T(F(cloud,'#8fa6ad'),'translate(-4 18)')],
["Rain","Drops of water are falling","",F(cloud,'#6d868e')+L('M32 70L26 86M50 70L44 86M68 70L62 86',6,B)],["Snow","Frozen flakes are falling","A snowflake nearly always has six sides or arms.",L('M50 8V92M14 29L86 71M86 29L14 71M50 24L40 14M50 24L60 14M50 76L40 86M50 76L60 86',6,B)],["Thunderstorm","Lightning and thunder","Count the seconds after a flash. Five seconds is about a mile, and three about a kilometer.",F(cloud,'#6d868e')+T(F(bolt,O),'translate(30 50) scale(.46)')],["Fog","A cloud down at the ground","",L('M14 24H76M24 42H88M12 60H72M28 78H86',8,'#6d868e')],
["Hurricane","A huge spinning storm","It is called a typhoon or cyclone in other parts of the world.",C(50,50,22,RD)+F('M50 28C62 14 76 10 90 12C76 18 70 30 72 50ZM50 72C38 86 24 90 10 88C24 82 30 70 28 50Z',RD)+C(50,50,9,W)],["Wind","Moving air","",L('M10 38H62A13 13 0 1 0 50 24M10 54H80A13 13 0 1 1 68 70M10 70H46A9 9 0 1 1 38 82',6)],["Rising temperature","It's getting warmer","",L('M40 60V18A10 10 0 0 0 20 18V60A18 18 0 1 0 40 60Z',5)+C(30,74,10,RD)+L('M30 74V34',6,RD)+L('M72 74V24M56 40L72 22L88 40',7)]]},
{id:'space',name:'Planets and the sky',group:'Science and nature',q:[
["The Sun","The star at the center","Astronomers have used this dot in a circle for hundreds of years.",K(50,50,36,7)+C(50,50,7)],["The Moon","Goes around the Earth","",F('M62 10A42 42 0 1 0 62 90A50 50 0 0 1 62 10Z')],["Mercury","The closest planet to the Sun","",K(50,42,18,6)+L('M30 10A20 16 0 0 0 70 10M50 60V92M36 78H64',6)],["Venus","The hottest planet","The same sign stands for female.",K(50,34,24,7)+L('M50 58V92M34 76H66',7)],["Earth","Our own planet","The lines are the equator and a meridian.",K(50,50,36,7)+L('M14 50H86M50 14V86',6)],["Mars","The red planet","The same sign stands for male.",K(40,60,26,7)+L('M59 41L86 14M64 14H86V36',7)],
["Jupiter","The biggest planet","",L('M24 26C30 8 56 10 50 34C46 50 32 60 20 66H80M66 16V90',7)],["Saturn","The planet with the brightest rings","",L('M40 10V74M24 24H58M40 50C50 34 72 38 70 56C68 70 58 74 62 86C66 92 74 88 74 84',7)],["Uranus","The planet that spins on its side","",L('M24 14V58M76 14V58M24 36H76M50 14V66',6)+K(50,77,11,6)],["Neptune","The farthest planet from the Sun","The sign is a trident.",L('M20 16V34C20 66 80 66 80 34V16M50 14V92M34 76H66M12 24L20 14L28 24M42 22L50 12L58 22M72 24L80 14L88 24',6)]]},
{id:'circuit',name:'Electricity and circuits',group:'Science and nature',q:[
["Resistor","Slows the flow of electricity","In Europe it is often drawn as a plain box.",L('M4 50H20L26 34L38 66L50 34L62 66L74 34L80 50H96',5)],["Capacitor","Stores a charge for a short time","",L('M4 50H42M58 50H96M42 24V76M58 24V76',6)],["Battery cell","Pushes electricity around","The longer line is the positive side.",L('M4 50H44M58 50H96M44 20V80',5)+L('M58 36V64',9)],["Open switch","The path is broken, so nothing flows","",L('M4 60H28M72 60H96M28 60L66 32',6)+C(28,60,6)+C(72,60,6)],["Lamp","Lights up","",part(K(50,50,24,5)+L('M33 33L67 67M67 33L33 67',5))],["Ground, or earth","A safe path into the earth","",L('M50 8V48M18 48H82M30 64H70M42 80H58',7)],
["Diode","Lets electricity flow only one way","The triangle points the way it flows.",L('M4 50H32M68 50H96M68 26V74',6)+F('M32 26L68 50L32 74Z')],["LED","A diode that gives off light","LED stands for light-emitting diode.",L('M4 60H32M68 60H96M68 38V82',6)+F('M32 38L68 60L32 82Z')+L('M50 32L62 14M53 14H62V23M68 34L80 16M71 16H80V25',4)],["Fuse","Melts to protect the circuit","",bx(24,36,52,28,3,5)+L('M4 50H96',5)],["Ammeter","Measures current","It goes in line with the circuit.",part(K(50,50,24,5)+X('A',30))],["Voltmeter","Measures voltage","It goes across the part you are testing.",part(K(50,50,24,5)+X('V',30))],["Motor","Turns electricity into movement","",part(K(50,50,24,5)+X('M',28))],["AC, or alternating current","The flow keeps changing direction","This is what comes from wall outlets.",K(50,50,40,5)+L('M24 50C32 22 44 22 50 50C56 78 68 78 76 50',7)]]}
]})();
const pic=(s,x='')=>`<svg class="sg" viewBox="0 0 100 100" aria-hidden="true" ${x}>${s}</svg>`;
