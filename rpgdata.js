// Lantern Quest data. Saves store the ids, so never rename or reuse one.
const RPG={
skin:['#efe8df','#ee7a40','#d9a05c','#8a4f33','#4b5168'], // fur
hairCol:['#4a2f20','#9a6330','#e79a1c','#ffd25e','#5fb88a','#8a6ad0','#3fa7c4'], // eyes
hair:['Sleek','Tuft','Mane','Earring','Tall ears'],
// id: name, kind, damage, seconds a swing, reach, colour, price (0 = can't be bought), level needed, note
weapons:{
 w0:['Wooden sword','sword',5,.28,48,'#b98650',0,1,'A gift from Wren. Better than a stick.'],
 w1:["Town guard's sword",'sword',10,.28,50,'#d5dee2',120,2,'Plain, straight and honest.'],
 w2:['Twin needles','dagger',9,.17,40,'#9fd6d2',260,4,'Very fast, very close.'],
 w3:['Harvest axe','axe',20,.4,52,'#c9d2d6',500,6,'Slow to lift, hard to stop.'],
 w8:['Quill of truth','rapier',17,.19,56,'#f4f0e2',0,1,'Won from the Ink Wyrm. Fast, with extra magic on every hit.'],
 w4:['Harbour spear','spear',20,.31,76,'#a9c6d6',800,9,'Keeps trouble at a distance.'],
 w9:["Captain's cutlass",'sword',25,.26,54,'#f2c24b',0,1,'Won from Captain Hollow.'],
 w5:['Stonebreaker','hammer',41,.52,56,'#8d97a3',1200,12,'Sends anything flying.'],
 w6:['Silver rapier','rapier',27,.2,58,'#eef4f7',1600,14,'Quick and elegant.'],
 w7:['Moon scythe','scythe',43,.38,68,'#c9c2f0',2300,17,'A wide, sweeping arc.'],
 w10:['Star hammer','hammer',56,.5,60,'#ffe08a',0,1,'Won from the Fallen Star.'],
 w11:['The First Lantern','sword',64,.26,64,'#ffd25e',0,1,'The light that started it all.']},
// name, health, defence, main, dark, trim, price, level, note
armour:{
 a0:['Travel tunic',0,0,'#3f8a80','#2c655d','#ffe2ab',0,1,'Patched at both elbows.'],
 a1:['Padded coat',30,2,'#b4565f','#863f48','#ffe2ab',150,2,'Warm and a bit lumpy.'],
 a2:["Ranger's leathers",60,5,'#6b7f46','#4b5b2f','#d9a67a',400,5,'Quiet in the woods.'],
 a4:["Scholar's robes",80,6,'#4c5fa5','#364580','#f2c24b',700,8,'Right answers restore more health.'],
 a3:['Chain and cloak',110,9,'#9aa7b0','#6d7a84','#d8432c',900,9,'It jingles when you jump.'],
 a5:["Knight's plate",180,16,'#d5dee2','#98a5ae','#3a4f86',1700,13,'Polished every morning.'],
 a6:['Starwoven mail',260,22,'#2f3a78','#212a5a','#ffe08a',2800,18,'Threaded with real starlight.'],
 a7:['Dawn armour',330,28,'#ffb56b','#d9803a','#fffdf8',0,1,'Given only to a Keeper of the Lamps.']},
// name, price, level, note
charms:{
 c0:['Lucky acorn',200,2,'More critical hits.'],c1:["Merchant's ring",350,4,'30% more coins.'],c2:['Moss locket',500,6,'Slowly heals you.'],c3:['Feather boots',700,8,'Run faster and jump higher.'],
 c4:["Reader's glasses",900,10,'Strikes out one wrong answer.'],c5:['Heartstring',1400,14,'Your hits heal you a little.'],c6:['Owl feather',0,1,'20% more experience.'],c7:['Ember stone',0,1,'12% more damage.']},
pets:{
 p0:['Ember the fox cub',0,'Bites nearby monsters.'],p1:['Hoot the owl',450,'Fetches coins and slowly refills your magic.'],p2:['Smudge the gloomling',0,'Spits little shadow bolts.'],p3:['Pebble the turtle',800,'Blocks a hit every few seconds.'],p4:['Cinder the dragon',0,'Breathes fire. A small amount.']},
// name, magic cost, level, note
spells:[['Firefly',20,1,'A bright bolt that flies through everything.'],['Healing light',45,4,'Gives back a third of your health.'],['Frost ring',35,7,'Hurts and freezes everything close by.'],['Thunder',50,12,'Strikes every monster you can see.']],
// the store: name, price, note, colour. The first three are used any time, the rest at a question
items:{
 hp:['Berry potion',40,'Gives back half your health.','#e5533b'],mp:['Blue fizz',30,'Refills your magic.','#4f97e0'],atk:['Pepper tonic',70,'Hit half again as hard for 20 seconds.','#e79a1c'],
 swap:['Page turner',60,'Swaps the question for a different one.','#5a4fa0'],cut:['Candle snuffer',50,'Takes away one wrong answer. On step-by-step lamps, it does the next step for you.','#23636a'],safe:['Second chance',90,'Your next wrong answer does not count.','#23803c']},
// monsters in each district
foes:{market:['blob','boar'],hearth:['blob','boar','moth'],scholars:['blob','imp','moth'],harbour:['blob','imp','boar'],wood:['boar','moth','golem'],star:['moth','imp','golem'],arts:['imp','boar','blob','moth'],garden:['golem','imp','moth','boar']},
tint:{market:['#2b2f55','#464c80'],hearth:['#5a2b38','#8a4550'],scholars:['#1f2a4d','#3d4f8a'],harbour:['#17434f','#2f7485'],wood:['#27402f','#47704f'],star:['#3a2a66','#6650a3'],arts:['#54244a','#8a4079'],garden:['#23263f','#454a78']},
boss:{
 market:{n:'The Coin Toad',pat:['lob','slam','roll'],gift:['c','c7'],pet:'p2',
  pre:['Mine, mine, all mine! Every coin in the square!','He was the town banker once, {me}. He forgot what money is for.'],post:['Oh. I kept it all in a heap, and nobody could buy bread.','Take this ember stone. And please, tell them the bank opens at nine.']},
 hearth:{n:'Old Kettlehead',pat:['roll','rain','lob'],gift:['a','a2'],
  pre:['WHO LET THE FIRE GO OUT? WHO?','That is Marta from the bakery. She only gets this loud when she is worried.'],post:['I was so afraid of burning things that I stopped cooking at all.','Sit down. You look thin. And take these leathers, they were my son\'s.']},
 scholars:{n:'The Ink Wyrm',pat:['fan','rain','lob'],gift:['w','w8'],
  pre:['Words, words, I ate them all, and still I am empty.','It swallowed the whole library. Reading is not the same as eating, big fellow.'],post:['I remember now. You have to read them slowly.','I would like to give one back. Take my quill.']},
 harbour:{n:'Captain Hollow',pat:['charge','lob','summon'],gift:['w','w9'],
  pre:['No ship leaves! No ship lands! There is nothing out there!','He lost his map in a storm, and after that he lost the world.'],post:['There are so many places. How did I forget them?','My cutlass is yours. I will need both hands for the wheel.']},
 wood:{n:'The Thorn Stag',pat:['charge','slam','rain'],gift:['c','c6'],pet:'p4',
  pre:['...','He guards the wood. The dark has grown right over him. Cut it away gently, if you can.'],post:['The thorns fall. Small white flowers open where they were.','Something is hatching in the moss. I think it has chosen you.']},
 star:{n:'The Fallen Star',pat:['fan','rain','roll'],gift:['w','w10'],
  pre:['I burned for a billion years and nobody ever asked me how.','Then let us ask. That is what questions are for.'],post:['You wanted to know. That is all I wanted too.','Take a piece of me. It is heavy. Mind your toes.']},
 arts:{n:'The Maestro',pat:['fan','summon','lob'],gift:['a','a5'],
  pre:['Perfect. It must be PERFECT. Again! From the beginning!','He has played the same bar for a hundred nights.'],post:['There was a wrong note in it. It was the best part.','Wear this on stage. It catches the light beautifully.']},
 garden:{n:'The Great Gloom',pat:['fan','charge','rain','slam','lob','summon'],gift:['w','w11'],armour:'a7',
  pre:['You light them, and I put them out. That is all I know how to do.','{me}, listen to him. He never learned. No one ever stopped to teach him.'],post:["I can't read. I was ashamed, so I made it dark, so nobody else could either.",'Then come and sit by the lamp, {me} said. We will start with the letter A.','And that is how the town got its first night school. Keeper of the Lamps, this armour is yours.']}},
intro:{
 market:['You must be {me}. I am Wren, the last lamplighter, and my knees are not what they were.','The Great Gloom has put out the lamps. When a lamp goes dark, people forget what they knew.','Take this sword. Fight what you must. Every lamp you reach will light for you. Answer its question too, and it pays you back.'],
 hearth:['Hearth Lane has gone cold. People have forgotten how to cook, how to mend, how to look after each other.'],
 scholars:['The library was the first to go quiet. Watch the inklings. They throw things from far away.'],
 harbour:['Mind the water, and mind your footing on the rafts. The captain was a kind man once.'],
 wood:['Greenwood does not like visitors after dark. The stone ones are slow, but do not stand close when they raise their arms.'],
 star:['You will feel lighter up on Star Hill. Jump gently, or you will meet the Moon.'],
 arts:['Listen. The same eight notes, over and over. Something is very wrong at the theatre.'],
 garden:['This is where it started. The Quiet Garden. He is in there, {me}. I will be right behind you.']},
// side quests: id, who, title, words, counter, how many, coins, prize, chapter needed
quests:[
 ['q1','Wren','First sparks','Show me you can swing that thing. Clear out ten monsters.','kills',10,60,'',0],
 ['q2','Bram','The forge is hungry','Improve any weapon once. I will teach you to answer the metal.','forge',1,80,'',0],
 ['q3','Pip','Golden acorns','The squirrels hid them in high places. Bring me five.','acorns',5,90,'',0],
 ['q4','Wren','Use your head','Answer eight questions rightly out on the trail.','right',8,100,'',0],
 ['q5','Marta','Locked away','The Gloom keeps townsfolk in cages. Free three of them.','cages',3,140,'',0],
 ['q6','Bram','Tusks for a handle','Boars. Eight of them. You know why.','boar',8,160,'',0],
 ['q7','Pip','A feathered friend','Open six treasure chests, and an owl I know may take an interest.','chests',6,60,'p1',1],
 ['q8','Wren','Not a scratch','Finish a trail without being hit once. Rolling helps.','clean',1,250,'',1],
 ['q9','Bram','A proper edge','Improve your weapons five times in all.','forge',5,280,'',1],
 ['q10','Marta','Moths in the pantry','They get into the flour. Swat fifteen.','moth',15,240,'',1],
 ['q11','Wren','A lit street','Answer thirty questions rightly out on the trail.','right',30,320,'',2],
 ['q12','Pip','Ink stains','Twelve inklings, please. They drew on my turtle.','imp',12,320,'',2],
 ['q13','Marta','Everyone home','Free twelve townsfolk from their cages.','cages',12,420,'c2',2],
 ['q14','Bram','Big rocks','Break ten stone golems. Bring a heavy weapon.','golem',10,480,'',4],
 ['q15','Pip','Hoarder','Find fifteen golden acorns.','acorns',15,420,'',3],
 ['q16','Wren','Old friends','Help four of the lost ones remember who they are.','boss',4,600,'c4',3],
 ['q17','Bram','Master smith','Improve your weapons twelve times in all.','forge',12,800,'',4],
 ['q18','Wren','Hundred lights','Answer one hundred questions rightly out on the trail.','right',100,1200,'',4],
 ['q19','Marta','Quiet nights','Clear out two hundred monsters.','kills',200,1000,'c5',4],
 ['q20','Wren','Keeper of the Lamps','Bring light back to all eight districts.','boss',8,2000,'',6]],
folk:{Wren:{sk:4,hs:0,hc:4,a:'a4'},Bram:{sk:3,hs:1,hc:0,a:'a2'},Pip:{sk:2,hs:3,hc:2,a:'a0'},Marta:{sk:0,hs:4,hc:1,a:'a1'}},
/* ---------- the deeper rules ---------- */
type:{sword:'slash',dagger:'slash',axe:'slash',scythe:'slash',rapier:'pierce',spear:'pierce',hammer:'crush'},
typeName:{slash:'Slashing',pierce:'Piercing',crush:'Crushing',fire:'Fire',frost:'Frost',storm:'Storm',light:'Light'},
stam:{dagger:6,rapier:8,sword:11,spear:13,scythe:16,axe:19,hammer:23},
stag:{dagger:7,rapier:9,sword:13,spear:14,scythe:18,axe:24,hammer:36},
// how much each kind of damage counts for, how much it takes to knock a monster off balance, and what the field guide says
foe:{
 blob:{n:'Gloom',w:{slash:1.4,crush:.5,fire:1.6},po:40,tip:'Soft and springy. Heavy things just bounce off it.'},
 moth:{n:'Gloom moth',w:{pierce:1.5,crush:.65,storm:1.7},po:28,tip:'It hangs still for a moment before it dives. Its wings carry a charge.'},
 boar:{n:'Thornback',w:{slash:.8,crush:1.3,frost:1.7},po:60,tip:'All the thorns are at the front. Let it run past you, or get behind it.'},
 imp:{n:'Inkling',w:{pierce:1.2,light:1.7,fire:1.2},po:38,tip:'Its bubble shrugs off steel. Magic, gadgets and its own ink all pop it.'},
 golem:{n:'Stone golem',w:{slash:.35,pierce:.5,crush:1.7,storm:.5,frost:1.4},po:90,tip:'Swords chip. Hammers and blasts crack. Watch for raised arms.'}},
bossRule:{
 market:{w:{crush:.6,pierce:1.35,frost:1.4},tip:'He opens his mouth wide before he throws. He will swallow anything that lands in it.',trick:'blast'},
 hearth:{w:{slash:.6,crush:1.4,frost:1.7,fire:.2},tip:'She is hot iron. Cold makes iron brittle, and iron cracks when you strike it hard.',trick:'frost'},
 scholars:{w:{slash:1.1,pierce:1.35,crush:.7,fire:1.5},tip:'Its ink flies slowly. Swing at the right moment and send it home.',trick:'return'},
 harbour:{w:{slash:.8,pierce:1.2,crush:1.2,storm:1.6},tip:'He fences by the book. Raise your guard just as he reaches you, and he loses his footing.',trick:'guard'},
 wood:{w:{slash:1.3,crush:.7,fire:1.7},tip:'He never looks where he is running. Stand near the edge, then do not be there.',trick:'wall'},
 star:{w:{slash:.7,crush:1.3,storm:1.5,light:.3},tip:'It throws its own light at you. It would hate to have it back.',trick:'return'},
 arts:{w:{pierce:1.3,crush:1.1,light:1.5},tip:'Everything is in time. When you guard on the beat, he drops the baton.',trick:'guard'},
 garden:{w:{},tip:'He hardens against whatever hurt him last. Each time you break his shield, try a different kind of weapon.',trick:'change'}},
gems:{fire:['Ember gem','#ff6a3a','Sets monsters alight. In armour, burns whatever touches you.'],frost:['Frost gem','#8fdcff','Three quick hits freeze them. In armour, chills whatever touches you.'],storm:['Storm gem','#ffd84a','Jumps to a second monster. In armour, stamina returns faster.'],light:['Light gem','#fff3c4','Breaks wards and refills magic. In armour, slowly heals you.']},
// gadgets: name, seconds between uses, how you get it, what it does (left for the player to work out)
tools:{bomb:['Thunder acorn',4,'market2','Lands, thinks about it, then goes off. Old rocks do not like it.'],boom:['Boomerang',1.4,'hearth2','Finds things that are far away or up high, and comes back.'],hook:['Vine hook',1.2,'scholars2','Grabs what your hands cannot reach. Not everything it grabs is a branch.'],bait:['Humming lure',11,'wood2','Monsters cannot help going to look at it. That leaves their backs to you.']},
// skills: branch, name, cost, what it does. Each needs the one before it
skills:[
 ['Blade',[['b1','Finisher',1,'The third hit of a combo lands 40% harder.'],['b2','Sharp eye',1,'8% more critical hits.'],['b3','Deep breath',2,'30 more stamina.'],['b4','Giant slayer',2,'35% more damage to monsters that are off balance.'],['b5','Whirlwind',3,'Charged hits strike on both sides and reach further.']]],
 ['Guard',[['g1','Iron will',1,'12% more health.'],['g2','Steady hands',1,'More time to land a perfect guard.'],['g3','Riposte',2,'After a perfect guard, your next hit does two and a half times the damage.'],['g4','Falling star',2,'Press Guard in the air to crash down. Counts as crushing.'],['g5','Second wind',3,'Once a trail, a blow that would finish you leaves you standing.']]],
 ['Lantern',[['l1','Bright mind',1,'Spells cost a fifth less.'],['l2','Gem lore',1,'Gems are 40% stronger.'],['l3','Tinkerer',2,'Gadgets are ready a third sooner.'],['l4','Scholar\'s eye',2,'See every weakness without having to find it.'],['l5','Overflow',3,'Spells hit 40% harder.']]]],
// what each suit of armour does beyond its numbers
perk:{a0:'Rolling costs half as much.',a1:'Guarding costs half as much.',a2:'Hits from behind do 40% more.',a4:'Right answers restore more health.',a3:'Monsters that touch you lose their balance.',a5:'You cannot be knocked back, and guarding stops everything.',a6:'Magic refills by itself.',a7:'Monsters off balance drop hearts when they fall.'},
path:{w:{keen:['Keen edge','10% more critical hits'],heavy:['Heavy head','Knocks monsters off balance half as fast again']},a:{hard:['Hardened','A quarter more defence'],light:['Light weave','25 more stamina']}}
};
