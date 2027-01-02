
/* ---------- Rules. No page code in here. ----------
   A spark runs round the loop. Every card it passes activates, and cards can activate each other.
   Points and mult build up all brew long. At the end of each lap, points x mult is added to the score. */
const FAM={e:'Ember',t:'Tide',r:'Root',m:'Moon',v:'Venom',i:'Frost',n:'Necro',h:'Holy',w:'Wild'},FAMS='etrmvinh'.split(''),SLOTS=12,CAP=30;
const s_=(n,w)=>n+' '+w+(n===1?'':'s'),times=n=>n===1?'':n===2?' twice':` ${n} times`,higher=L=>L>1?`. A × card is copied ${L-1} level${L>2?'s':''} higher instead`:'';
// Copying skips over other copying cards, so two of them can't chase each other
const COPIES=['petal','dream','homun','masq','parrot','shovel'];
// copying a x card adds the two stacks together. Multiplying them (14 petals on 10 scales = 140 scales) is what made runs endless
let MULC=null;const isMul=id=>(MULC??=new Set(Object.keys(CARD).filter(k=>/×/.test(CARD[k].d(2,{}))))).has(id);
function copy(x,i,L,c,way){let j=x[way](i),g=0;while(j!=null&&COPIES.includes(x.G.loop[j].id)&&g++<SLOTS)j=x[way](j);const o=j!=null&&x.G.loop[j];if(o&&!COPIES.includes(o.id))CARD[o.id].fx(x,i,asLevel(o,L),c)}
// a copy acts like the card it copies, at this level
function asLevel(o,L){return isMul(o.id)?L+o.n-1:L*o.n}
// hear(x,me,L,i,dep) runs whenever any card i activates. end(x,me,L) runs at the end of every lap.
// L is the card's strength: how many are stacked, doubled by some runes. fx may queue other cards with x.go(slot).
const CARD={
 cinder:{n:'Cinder',f:'e',c:0,d:L=>`+${12*L} points`,fx:(x,i,L)=>x.pt(12*L)},
 chilli:{n:'Chilli',f:'e',c:0,d:L=>`+${2*L} mult`,fx:(x,i,L)=>x.mu(2*L)},
 firesalt:{n:'Fire salt',f:'e',c:1,d:L=>`+${L} mult for each Ember card in your loop`,fx:(x,i,L)=>x.mu(L*x.all('e').length)},
 keg:{n:'Powder keg',f:'e',c:1,d:L=>`+${10*L} points. Every 3rd time, it blows: activates the cards beside it${times(L)}`,fx:(x,i,L,c)=>{x.pt(10*L);if(x.cnt[c.k]%3===0)for(let k=0;k<L;k++){x.go(x.prev(i));x.go(x.next(i))}}},
 scale:{n:'Dragon scale',f:'e',c:2,d:L=>`×${+(1+.15*L).toFixed(2)} mult`,fx:(x,i,L)=>x.tm(1+.15*L)},
 phoenix:{n:'Phoenix',f:'e',c:2,d:L=>`+${5*L} mult. The first time each lap, activates every other Ember card`,fx:(x,i,L,c)=>{x.mu(5*L);if(x.lapCnt[c.k]===1)x.all('e').forEach(j=>j!==i&&x.go(j))}},
 dew:{n:'Dew',f:'t',c:0,d:L=>`+${6*L} points, and ${4*L} more each time it is activated this brew`,fx:(x,i,L,c)=>x.pt(6*L+4*L*(x.cnt[c.k]-1))},
 brine:{n:'Brine',f:'t',c:0,d:L=>`+${4*L} points for each card in your loop`,fx:(x,i,L)=>x.pt(4*L*x.ring.length)},
 frog:{n:'Frog leg',f:'t',c:0,d:L=>`Activates the next card${times(L)}`,fx:(x,i,L)=>{for(let k=0;k<L;k++)x.go(x.next(i))}},
 pearl:{n:'Pearl',f:'t',c:1,d:L=>`+${8*L} points. Also earns a coin, up to ${2*L} each brew`,fx:(x,i,L,c)=>{x.pt(8*L);if(x.cnt[c.k]<=2*L){x.coin++;x.say('coin')}}},
 ink:{n:'Squid ink',f:'t',c:1,d:L=>`+${3*L} points for each reaction so far this lap`,fx:(x,i,L)=>x.pt(3*L*x.lapN)},
 eye:{n:'Kraken eye',f:'t',c:2,d:L=>`+${5*L} mult. The first time each lap, activates every other Tide card`,fx:(x,i,L,c)=>{x.mu(5*L);if(x.lapCnt[c.k]===1)x.all('t').forEach(j=>j!==i&&x.go(j))}},
 mandrake:{n:'Mandrake',f:'r',c:0,d:L=>`+${20*L} points`,fx:(x,i,L)=>x.pt(20*L)},
 toadstool:{n:'Toadstool',f:'r',c:0,d:L=>`+${6*L} points and +${L} mult`,fx:(x,i,L)=>{x.pt(6*L);x.mu(L)}},
 moss:{n:'Moss',f:'r',c:1,d:(L,c)=>`+${(8+(c?.b||0))*L} points. Gains +${s_(L,'point')} for good each time it is activated`,fx:(x,i,L,c)=>{x.pt((8+(c.b||0)+(x.grow[c.k]||0))*L);x.grow[c.k]=(x.grow[c.k]||0)+1}},
 honey:{n:'Honey',f:'r',c:1,hear:(x,me,L,i)=>x.beside(me,i)&&x.mu(2*L),d:L=>`+${5*L} points. Also gives +${2*L} mult whenever a card beside it is activated`,fx:(x,i,L)=>x.pt(5*L)},
 ginseng:{n:'Ginseng',f:'r',c:1,d:L=>`+${15*L} points, or +${75*L} on the last lap`,fx:(x,i,L)=>x.pt((x.lap===x.laps?75:15)*L)},
 vine:{n:'Loop vine',f:'r',c:2,d:L=>`+${5*L} mult. Adds ${s_(L,'extra lap')} to every brew`,fx:(x,i,L)=>x.mu(5*L)},
 moth:{n:'Moth dust',f:'m',c:0,d:L=>`+${L} mult, or +${3*L} if a Moon card was activated just before it`,fx:(x,i,L)=>x.mu((x.was==='m'||x.was==='w'?3:1)*L)},
 petal:{n:'Moon petal',f:'m',c:0,d:L=>`Copies the card before it${times(L)}${higher(L)}`,fx:(x,i,L,c)=>copy(x,i,L,c,'prev')},
 bat:{n:'Bat wing',f:'m',c:1,d:L=>`+${L} mult. Flies across and activates the opposite card${times(L)}`,fx:(x,i,L)=>{x.mu(L);const j=x.opp(i);if(j!=null)for(let k=0;k<L;k++)x.go(j)}},
 bone:{n:'Bone dust',f:'m',c:1,d:L=>`+${2*L} mult. The first time on the last lap, ×${1+.5*L} mult instead`,fx:(x,i,L,c)=>{if(x.lap===x.laps&&!x.once[c.k]){x.once[c.k]=1;x.tm(1+.5*L)}else x.mu(2*L)}},
 star:{n:'Stardust',f:'w',c:1,d:L=>`+${10*L} points and +${L} mult. Counts as every family`,fx:(x,i,L)=>{x.pt(10*L);x.mu(L)}},
 bellows:{n:'Bellows',f:'e',c:0,d:L=>`+${L} mult. Also gives +${15*L} points whenever the card after it is activated`,fx:(x,i,L)=>x.mu(L),hear:(x,me,L,i)=>i!==me&&i===x.next(me)&&x.pt(15*L)},
 match:{n:'Match',f:'e',c:0,d:L=>`+${6*L} mult the first time each lap, then +${L}`,fx:(x,i,L,c)=>x.mu((x.lapCnt[c.k]===1?6:1)*L)},
 firefly:{n:'Firefly',f:'e',c:0,d:L=>`+${L} mult times the lap you're on. The more laps, the better`,fx:(x,i,L)=>x.mu(L*x.lap)},
 fuse:{n:'Fuse',f:'e',c:1,d:L=>`Burns ahead: activates the next two cards${times(L)}`,fx:(x,i,L)=>{for(let k=0;k<L;k++){const a=x.next(i),b=a==null?null:x.next(a);x.go(a);if(b!==i)x.go(b)}}},
 lava:{n:'Lava stone',f:'e',c:2,d:L=>`+${2*L} points for each mult you have`,fx:(x,i,L)=>x.pt(Math.floor(2*L*x.M))},
 comet:{n:'Comet',f:'e',c:2,d:L=>`+${4*L} mult. Also activates by itself after every 6th reaction`,fx:(x,i,L)=>x.mu(4*L),hear:(x,me,L,i)=>i!==me&&x.n%6===0&&x.go(me)},
 shell:{n:'Seashell',f:'t',c:0,d:L=>`+${8*L} points, times its place in the chain`,fx:(x,i,L)=>x.pt(8*L*x.chain)},
 ice:{n:'Ice shard',f:'t',c:1,d:L=>`+${10*L} points. The first time each lap, it cracks: activates the cards beside it${times(L)}`,fx:(x,i,L,c)=>{x.pt(10*L);if(x.lapCnt[c.k]===1)for(let k=0;k<L;k++){x.go(x.prev(i));x.go(x.next(i))}}},
 rain:{n:'Rain cloud',f:'t',c:1,d:L=>`+${5*L} points, and +${10*L} more whenever any other Tide card is activated`,fx:(x,i,L)=>x.pt(5*L),hear:(x,me,L,i)=>i!==me&&x.is(i,'t')&&x.pt(10*L)},
 coral:{n:'Coral',f:'t',c:1,d:(L,c)=>`+${(10+(c?.b||0))*L} points. Gains +${6*L} points for good after every brew`,fx:(x,i,L,c)=>{x.pt((10+(c.b||0))*L);x.grow[c.k]=6}},
 eel:{n:'Electric eel',f:'t',c:1,d:L=>`+${2*L} mult. Zaps over one card and activates the one after${times(L)}`,fx:(x,i,L)=>{x.mu(2*L);const a=x.next(i),b=a==null?null:x.next(a);if(b!==i)for(let k=0;k<L;k++)x.go(b)}},
 whirl:{n:'Whirlpool',f:'t',c:2,d:L=>`+${20*L} points. After the last lap, the ladle goes back the other way${times(L)}`,fx:(x,i,L)=>x.pt(20*L)},
 acorn:{n:'Acorn',f:'r',c:0,d:L=>`+${8*L} points on lap 1, and double that on every lap after`,fx:(x,i,L)=>x.pt(8*L*2**(Math.min(40,x.lap)-1))},
 pumpkin:{n:'Pumpkin',f:'r',c:0,d:L=>`+${50*L} points, but only every 2nd time`,fx:(x,i,L,c)=>x.cnt[c.k]%2===0?x.pt(50*L):x.say('Growing')},
 nettle:{n:'Nettle',f:'r',c:0,d:L=>`+${L} mult, or +${3*L} if the next card is also Root`,fx:(x,i,L)=>{const j=x.next(i);x.mu((j!=null&&x.is(j,'r')?3:1)*L)}},
 ivy:{n:'Ivy',f:'r',c:1,d:L=>`+${5*L} points, and +${6*L} more for each rune in your loop`,fx:(x,i,L)=>x.pt(5*L+6*L*x.runes)},
 clover:{n:'Clover',f:'r',c:1,d:L=>`+${7*L} points. Every 7th reaction in your loop gives +${7*L} mult`,fx:(x,i,L)=>x.pt(7*L),hear:(x,me,L)=>x.n%7===0&&x.mu(7*L)},
 apple:{n:'Golden apple',f:'r',c:2,d:L=>`×${+(1+.15*L).toFixed(2)} points`,fx:(x,i,L)=>x.tp(1+.15*L)},
 owl:{n:'Night owl',f:'m',c:0,d:L=>`+${L} mult, or +${5*L} on the last lap`,fx:(x,i,L)=>x.mu((x.lap===x.laps?5:1)*L)},
 raven:{n:'Raven',f:'m',c:1,d:L=>`+${L} mult. Activates the card before it, up to ${3*L} times a lap`,fx:(x,i,L,c)=>{x.mu(L);if(x.lapCnt[c.k]<=3*L)x.go(x.prev(i))}},
 ghost:{n:'Ghost',f:'m',c:1,d:L=>`+${2*L} mult. At the end of every lap, it comes back to activate ${L>1?L+' more times':'again'}`,fx:(x,i,L)=>x.mu(2*L),end:(x,me,L)=>{for(let k=0;k<L;k++)x.go(me)}},
 web:{n:'Spider web',f:'m',c:1,d:L=>`+${L} mult, and +${L} more whenever one card activates another`,fx:(x,i,L)=>x.mu(L),hear:(x,me,L,i,dep)=>dep>0&&x.mu(L)},
 dream:{n:'Dreamcatcher',f:'m',c:1,d:L=>`Copies the card after it${times(L)}${higher(L)}`,fx:(x,i,L,c)=>copy(x,i,L,c,'next')},
 moonstone:{n:'Moonstone',f:'m',c:2,d:L=>`×${(1+.02*L).toFixed(2)} mult, and stronger the later it is in a chain`,fx:(x,i,L)=>x.tm(1+.02*L*x.chain)},
 bubble:{n:'Soap bubble',f:'t',c:1,d:L=>`+${12*L} points. Raises your chain limit by ${8*L}`,fx:(x,i,L)=>x.pt(12*L)},
 flip:{n:'Trick coin',f:'e',c:1,d:L=>`50% chance of +${8*L} mult, otherwise +${L}`,fx:(x,i,L)=>x.roll(.5)?x.mu(8*L):x.mu(L)},
 wish:{n:'Wishbone',f:'m',c:1,d:L=>`+${2*L} mult. 35% chance to activate the cards beside it${times(L)}`,fx:(x,i,L)=>{x.mu(2*L);if(x.roll(.35)){x.say('Wish!');for(let k=0;k<L;k++){x.go(x.prev(i));x.go(x.next(i))}}}},
 rabbit:{n:'Rabbit',f:'r',c:1,d:L=>`+${12*L} points. While it's in your loop, every chance is ${15*L}% better`,fx:(x,i,L)=>x.pt(12*L)},
 flask:{n:'Leaky flask',f:'w',c:1,d:L=>`+${10*L} points, and drips ${s_(2*L,'extra drop')} into the pot. Counts as every family`,fx:(x,i,L)=>{x.pt(10*L);x.more+=2*L}},
 slime:{n:'Slime',f:'w',c:1,d:L=>`+${5*L} points and +${L} mult for each family in your loop. Counts as every family`,fx:(x,i,L)=>{const n=FAMS.filter(f=>x.ring.some(j=>j!==i&&x.is(j,f))).length;x.pt(5*L*n);x.mu(L*n)}},
 homun:{n:'Homunculus',f:'w',c:2,d:L=>`Copies the card before it and the card after it${times(L)}${higher(L)}. Counts as every family`,fx:(x,i,L,c)=>{copy(x,i,L,c,'prev');copy(x,i,L,c,'next')}},
 // Venom builds poison. At the end of every lap, poison gives that much mult, and it stays for the next lap.
 shade:{n:'Nightshade',f:'v',c:0,d:L=>`+${3*L} poison`,fx:(x,i,L)=>x.po(3*L)},
 viper:{n:'Viper',f:'v',c:0,d:L=>`+${5*L} poison when the ladle hits it, but only +${L} when another card does`,fx:(x,i,L)=>x.po((x.dep?1:5)*L)},
 puffer:{n:'Pufferfish',f:'v',c:1,d:L=>`+${L} poison, then +${3*L} points for each poison you have`,fx:(x,i,L)=>{x.po(L);x.pt(3*L*x.v)}},
 leech:{n:'Leech',f:'v',c:1,d:L=>`Drinks a tenth of your points, and turns it into +${4*L} poison`,fx:(x,i,L)=>{x.tp(.9);x.po(4*L)}},
 scorpion:{n:'Scorpion',f:'v',c:1,d:L=>`Stings with a third of your poison, for +${3*L} mult each. That poison is used up`,fx:(x,i,L)=>{const u=Math.floor(x.v/3);x.v-=u;x.mu(3*L*u)}},
 stink:{n:'Stink bomb',f:'v',c:1,d:L=>`+${L} poison. At the very end of the brew it bursts: +${L}% mult for each poison you have`,fx:(x,i,L)=>x.po(L),end:(x,me,L)=>{if(x.lap===x.laps&&x.v)x.tm(1+.01*L*x.v)}},
 cobra:{n:'King cobra',f:'v',c:2,d:L=>`The first time each lap, ×${+(1+.5*L).toFixed(1)} poison. After that, +${2*L}`,fx:(x,i,L,c)=>{if(x.lapCnt[c.k]===1){const a=Math.ceil(x.v*.5*L);x.po(Math.max(2*L,a))}else x.po(2*L)}},
 widow:{n:'Black widow',f:'v',c:2,d:L=>`+${3*L} poison. At the end of every lap, poison counts ${s_(L,'extra time')}`,fx:(x,i,L)=>x.po(3*L),bite:1},
 // Frost likes it quiet. A quiet turn is when the spark lights a card and no more than one other card activates.
 snow:{n:'Snowflake',f:'i',c:0,d:L=>`+${30*L} points when the ladle hits it, but only +${15*L} when another card does`,fx:(x,i,L)=>x.pt((x.dep?15:30)*L)},
 frostb:{n:'Frostbite',f:'i',c:0,d:L=>`+${L} mult for each card not activated yet this lap`,fx:(x,i,L,c)=>x.mu(L*x.ring.filter(j=>!x.lapCnt[x.G.loop[j].k]).length)},
 hail:{n:'Hailstone',f:'i',c:0,d:L=>`+${9*L} points for every lap still to go, counting this one`,fx:(x,i,L)=>x.pt(9*L*(x.laps-x.lap+1))},
 glacier:{n:'Mammoth tusk',f:'i',c:1,d:L=>`+${12*L} points, and +${10*L} more for each quiet turn so far`,fx:(x,i,L)=>x.pt(12*L+10*L*x.qt)},
 snowman:{n:'Snowman',f:'i',c:1,d:L=>`+${9*L} mult, but it melts: ${2*L} less each time it is activated in the same lap`,fx:(x,i,L,c)=>x.mu(Math.max(0,11-2*x.lapCnt[c.k])*L)},
 penguin:{n:'Penguin',f:'i',c:1,d:L=>`Huddles up: +${3*L} mult for each Frost card in an unbroken row with it`,fx:(x,i,L)=>{const r=x.ring,at=r.indexOf(i);let n=1;for(const s of[1,-1])for(let k=1;k<r.length&&n<r.length&&x.is(r[(at+s*k+r.length*2)%r.length],'i');k++)n++;x.mu(3*L*n)}},
 sled:{n:'Sled',f:'i',c:1,d:L=>`+${6*L} points. The next card the ladle hits is ${L===1?'twice':L+1+' times'} as strong`,fx:(x,i,L)=>{x.pt(6*L);x.boost=Math.max(x.boost,L)}},
 aurora:{n:'Bottled aurora',f:'i',c:2,d:L=>`×${+(1+.06*L).toFixed(2)} mult after every quiet turn`,fx:(x,i,L)=>x.say('Glows'),quiet:(x,me,L)=>x.tm(1+.06*L)},
 yeti:{n:'Yeti',f:'i',c:2,d:L=>`+${4*L} mult. If most turns in a lap were quiet, ×${+(1+.5*L).toFixed(1)} mult at the end of it`,fx:(x,i,L)=>x.mu(4*L),end:(x,me,L)=>x.lapQt*2>x.ring.length&&x.tm(1+.5*L)},
 toast:{n:'Burnt toast',f:'e',c:0,d:L=>`+${4*L} mult, but it burns up a twentieth of your points`,fx:(x,i,L)=>{x.tp(.95);x.mu(4*L)}},
 volcano:{n:'Volcano',f:'e',c:2,d:L=>`+${3*L} mult. Erupts once, on the last lap: +${L} mult for every 50 points you have`,fx:(x,i,L,c)=>{if(x.lap===x.laps&&!x.once[c.k]){x.once[c.k]=1;x.say('Eruption!');x.mu(Math.floor(L*x.P/50))}else x.mu(3*L)}},
 jelly:{n:'Jellyfish',f:'t',c:1,d:L=>`+${7*L} points for each different card activated this lap`,fx:(x,i,L)=>x.pt(7*L*Object.keys(x.lapCnt).length)},
 crab:{n:'Crab',f:'t',c:1,d:L=>`+${8*L} points. Shuffles sideways and activates the card beside it with fewer reactions this lap`,fx:(x,i,L)=>{x.pt(8*L);const a=x.prev(i),b=x.next(i),n=j=>x.lapCnt[x.G.loop[j].k]||0;if(a!=null)x.go(n(b)<=n(a)?b:a)}},
 turnip:{n:'Turnip',f:'r',c:0,d:L=>`+${8*L} points for its place in the loop. In the 5th space, that is +${40*L}`,fx:(x,i,L)=>x.pt(8*L*(i+1))},
 fairy:{n:'Fairy ring',f:'r',c:2,d:L=>`+${15*L} points, or ×${+(1+.2*L).toFixed(1)} points if the cards beside it are from the same family`,fx:(x,i,L)=>{const a=x.prev(i),b=x.next(i);if(a!=null&&a!==b&&FAMS.some(f=>x.is(a,f)&&x.is(b,f)))x.tp(1+.2*L);else x.pt(15*L)}},
 tarot:{n:'Tarot card',f:'m',c:1,d:L=>`Draws one of three each time: +${45*L} points, +${6*L} mult, or +${3*L} poison`,fx:(x,i,L)=>{const k=x.draw(3);k?k===1?x.mu(6*L):x.po(3*L):x.pt(45*L)}},
 grave:{n:'Gravestone',f:'m',c:1,d:L=>`+${2*L} mult, and +${2*L} more for each card you have sold or replaced this run, up to 8`,fx:(x,i,L)=>x.mu(2*L*(1+Math.min(8,x.G.sold||0)))},
 duck:{n:'Rubber duck',f:'w',c:0,d:L=>`+${7*L} points. Every 5th time, it gives +${12*L} mult. Counts as every family`,fx:(x,i,L,c)=>{x.pt(7*L);if(x.cnt[c.k]%5===0){x.say('Squeak!');x.mu(12*L)}}},
 eclipse:{n:'Eclipse',f:'m',c:2,d:L=>`+${5*L} mult. The first time each lap, activates every other Moon card`,fx:(x,i,L,c)=>{x.mu(5*L);if(x.lapCnt[c.k]===1)x.all('m').forEach(j=>j!==i&&x.go(j))}},
 // ---- Ember burns hotter the longer Ember cards activate in a row. x.heat is that streak
 torch:{n:'Torch',f:'e',c:0,d:L=>`+${2*L} mult for every Ember card in a row so far, up to 8`,fx:(x,i,L)=>x.mu(2*L*Math.min(8,x.heat))},
 wick:{n:'Long wick',f:'e',c:0,d:L=>`+${3*L} mult, or +${14*L} if it is the first card activated in a lap`,fx:(x,i,L)=>x.mu((x.lapN===1?14:3)*L)},
 brazier:{n:'Brazier',f:'e',c:1,d:L=>`+${3*L} mult. After 3 Ember cards in a row, ×${+(1+.1*L).toFixed(2)} mult too`,fx:(x,i,L)=>{x.mu(3*L);if(x.heat>3)x.tm(1+.1*L)}},
 pyre:{n:'Pyre',f:'e',c:1,d:L=>`Burns a quarter of your points, for +${L} mult for every 30 burned, up to +${25*L}`,fx:(x,i,L)=>{const u=x.P*.25;x.tp(.75);x.mu(L*Math.min(25,Math.floor(u/30)))}},
 salam:{n:'Salamander',f:'e',c:2,d:L=>`×${+(1+.03*L).toFixed(2)} mult, and that much more for every Ember card in a row, up to 8`,fx:(x,i,L)=>x.tm(1+.03*L*(1+Math.min(8,x.heat)))},
 // ---- Tide wants one long chain
 drift:{n:'Driftwood',f:'t',c:0,d:L=>`+${5*L} points for each card in the longest chain of this brew`,fx:(x,i,L)=>x.pt(5*L*x.longest)},
 pool:{n:'Starfish',f:'t',c:0,d:L=>`+${6*L} points, or +${26*L} when another card activates it`,fx:(x,i,L)=>x.pt((x.dep?26:6)*L)},
 anchor:{n:'Anchor',f:'t',c:1,d:L=>`+${L} mult for each card in the chain so far`,fx:(x,i,L)=>x.mu(L*x.chain)},
 geyser:{n:'Sea sponge',f:'t',c:1,d:L=>`+${8*L} points. Soaks up reactions, and every 12th one of a lap squeezes out +${130*L} more`,fx:(x,i,L)=>x.pt(8*L),hear:(x,me,L)=>x.lapN%12===0&&x.pt(130*L)},
 trident:{n:'Trident',f:'t',c:2,d:L=>`+${15*L} points. The first ${L===1?'time':L+' times'} each lap, activates the next three cards`,fx:(x,i,L,c)=>{x.pt(15*L);if(x.lapCnt[c.k]<=L){let j=i;for(let k=0;k<3;k++){j=x.next(j);if(j==null||j===i)break;x.go(j)}}}},
 // ---- Root is patient. It gets better for good
 bean:{n:'Magic bean',f:'r',c:0,d:(L,c)=>`+${14*L} points. Levels up by itself after every 4 brews${c?.age?` (${4-c.age%4} to go)`:''}`,fx:(x,i,L)=>x.pt(14*L),ripe:4},
 potato:{n:'Potato',f:'r',c:0,d:L=>`+${14*L} points, and +${14*L} more for each empty space in your loop`,fx:(x,i,L)=>x.pt(14*L*(1+x.G.open-x.ring.length))},
 oak:{n:'Old oak',f:'r',c:1,d:L=>`+${10*L} points, and +${5*L} more for each brew you have beaten this run`,fx:(x,i,L)=>x.pt(10*L+5*L*(x.G.done||0))},
 truffle:{n:'Truffle',f:'r',c:1,d:L=>`+${12*L} points. 25% chance to dig up +${60*L} more and a coin, up to 3 coins each brew`,fx:(x,i,L,c)=>{x.pt(12*L);if(x.roll(.25)){x.pt(60*L);if((x.once[c.k]=(x.once[c.k]||0)+1)<4){x.coin++;x.say('coin')}}}},
 tree:{n:'World tree',f:'r',c:2,d:L=>`×${+(1+.02*L).toFixed(2)} points for every level on your strongest card, up to 10`,fx:(x,i,L)=>x.tp(1+.02*L*Math.min(10,Math.max(...x.ring.map(j=>x.G.loop[j].n))))},
 // ---- Moon is tricks: copies, luck and the last lap
 twin:{n:'Twin moons',f:'m',c:0,d:L=>`+${2*L} mult, or +${7*L} if the cards beside it are from the same family`,fx:(x,i,L)=>{const a=x.prev(i),b=x.next(i);x.mu((a!=null&&a!==b&&FAMS.some(f=>x.is(a,f)&&x.is(b,f))?7:2)*L)}},
 thirteen:{n:'Unlucky thirteen',f:'m',c:0,d:L=>`+${L} mult. Every 13th reaction in your loop gives +${13*L}`,fx:(x,i,L)=>x.mu(L),hear:(x,me,L)=>x.n%13===0&&x.mu(13*L)},
 masq:{n:'Masquerade',f:'m',c:1,d:L=>`Copies a random card in your loop${times(L)}${higher(L)}`,fx:(x,i,L,c)=>{const l=x.ring.filter(j=>j!==i&&!COPIES.includes(x.G.loop[j].id));if(l.length){const o=x.G.loop[l[x.draw(l.length)]];x.say(CARD[o.id].n);CARD[o.id].fx(x,i,asLevel(o,L),c)}}},
 clock:{n:'Midnight clock',f:'m',c:1,d:L=>`+${2*L} mult. When the last lap starts, activates every Moon card${times(L)}`,fx:(x,i,L)=>x.mu(2*L),dawn:(x,me,L)=>{if(x.lap===x.laps)for(let k=0;k<Math.min(3,L);k++)x.all('m').forEach(j=>x.go(j))}},
 hare:{n:'Moon hare',f:'m',c:1,d:L=>`+${3*L} mult. 35% chance to hop and activate again`,fx:(x,i,L)=>{x.mu(3*L);if(x.roll(.35))x.go(i)}},
 shadow:{n:'Shadow',f:'m',c:2,d:L=>`+${4*L} mult. At the end of every lap, activates the most recent card ${s_(2*L,'more time')}`,fx:(x,i,L)=>x.mu(4*L),end:(x,me,L)=>{if(x.lastI!=null)for(let k=0;k<Math.min(12,2*L);k++)x.go(x.lastI)}},
 // ---- Venom stacks one number, and it stays
 mold:{n:'Mold',f:'v',c:0,d:L=>`+${L} poison times the lap you're on`,fx:(x,i,L)=>x.po(L*x.lap)},
 hemlock:{n:'Hemlock',f:'v',c:0,d:L=>`+${L} poison for each Venom card in your loop`,fx:(x,i,L)=>x.po(L*x.all('v').length)},
 toad:{n:'Spitting toad',f:'v',c:0,d:L=>`+${16*L} points and +${2*L} poison`,fx:(x,i,L)=>{x.pt(16*L);x.po(2*L)}},
 rust:{n:'Rusty nail',f:'v',c:0,d:L=>`+${L} poison, and +${2*L} more whenever the card after it is activated`,fx:(x,i,L)=>x.po(L),hear:(x,me,L,i)=>i!==me&&i===x.next(me)&&x.po(2*L)},
 spore:{n:'Spores',f:'v',c:0,d:L=>`+${L} poison. They spread: +${4*L} more at the start of every lap`,fx:(x,i,L)=>x.po(L),dawn:(x,me,L)=>x.po(4*L)},
 wasp:{n:'Wasp',f:'v',c:1,d:L=>`+${2*L} poison. Every 2nd time, it stings a random Venom card and activates it${times(L)}`,fx:(x,i,L,c)=>{x.po(2*L);const l=x.all('v').filter(j=>j!==i);if(x.cnt[c.k]%2===0&&l.length)for(let k=0;k<L;k++)x.go(l[x.draw(l.length)])}},
 gas:{n:'Swamp gas',f:'v',c:1,d:L=>`Gives ${L===1?'half':L*50+'%'} of your poison as mult right now, and uses none up`,fx:(x,i,L)=>x.mu(Math.floor(x.v*.5*L))},
 plague:{n:'Plague rat',f:'v',c:1,d:L=>`+${L} poison. Also +${L} whenever a card is activated again in the same lap`,fx:(x,i,L)=>x.po(L),hear:(x,me,L,i)=>x.lapCnt[x.G.loop[i].k]>1&&x.po(L)},
 bella:{n:'Belladonna',f:'v',c:1,d:L=>`+${2*L} poison. With 30 poison or more, +${10*L} mult too`,fx:(x,i,L)=>{x.po(2*L);if(x.v>=30)x.mu(10*L)}},
 fungus:{n:'Creeping fungus',f:'v',c:1,d:(L,c)=>`+${(2+(c?.b||0))*L} poison. Gains +${L} poison for good after every brew`,fx:(x,i,L,c)=>{x.po((2+(c.b||0))*L);x.grow[c.k]=1}},
 hydra:{n:'Hydra',f:'v',c:2,d:L=>`+${2*L} poison, and twice as much each time it is activated in the same lap, up to +${32*L}`,fx:(x,i,L,c)=>x.po(2*L*2**Math.min(4,x.lapCnt[c.k]-1))},
 basil:{n:'Basilisk',f:'v',c:2,d:L=>`+${3*L} poison. Every brew starts with ${Math.min(60,15*L)}% of the poison your last one ended with`,fx:(x,i,L)=>x.po(3*L),born:(x,me,L)=>x.po(Math.floor((x.G.lastV||0)*Math.min(.6,.15*L)))},
 // ---- Frost takes its time
 icicle:{n:'Icicle',f:'i',c:0,d:L=>`+${2*L} mult, or +${10*L} if the last turn was quiet`,fx:(x,i,L)=>x.mu((x.lastQ?10:2)*L)},
 cocoa:{n:'Hot cocoa',f:'i',c:0,d:L=>`+${15*L} points. On the first lap, +${10*L} mult too`,fx:(x,i,L)=>{x.pt(15*L);if(x.lap===1)x.mu(10*L)}},
 pond:{n:'Ice skate',f:'i',c:0,d:L=>`+${4*L} points for each turn of the ladle so far this brew`,fx:(x,i,L)=>x.pt(4*L*x.turns)},
 mitten:{n:'Warm mittens',f:'i',c:1,d:L=>`+${5*L} mult. Other cards can't activate the cards beside it`,fx:(x,i,L)=>x.mu(5*L)},
 fisher:{n:'Frozen fish',f:'i',c:1,d:L=>`+${10*L} points. Every 4th quiet turn gives +${80*L} points, and a coin up to 3 each brew`,fx:(x,i,L)=>x.pt(10*L),quiet:(x,me,L)=>{if(x.qt%4===0){x.pt(80*L);if(x.qt<=12){x.coin++;x.say('coin')}}}},
 igloo:{n:'Earmuffs',f:'i',c:1,d:L=>`+${6*L} mult. Muffles your first ${L===1?'loud turn':L+' loud turns'} each lap, so ${L===1?'it counts':'they count'} as quiet`,fx:(x,i,L)=>x.mu(6*L),calm:1},
 walrus:{n:'Walrus',f:'i',c:1,d:L=>`Only gets up once a lap, for +${22*L} mult`,fx:(x,i,L,c)=>x.lapCnt[c.k]===1?x.mu(22*L):x.say('Zzz')},
 polar:{n:'Polar bear',f:'i',c:1,d:L=>`Sleeps through two laps. After that, +${26*L} mult`,fx:(x,i,L)=>x.lap>2?x.mu(26*L):x.say('Zzz')},
 blizz:{n:'Snowball',f:'i',c:2,d:L=>`Every quiet turn in a row gives +${2*L} mult more than the one before`,fx:(x,i,L)=>x.say('Rolls'),quiet:(x,me,L)=>x.mu(2*L*Math.min(40,x.qs))},
 heart:{n:'Frozen heart',f:'i',c:2,d:L=>`×${+(1+.2*L).toFixed(2)} mult when the ladle hits it. Other cards can't wake it`,fx:(x,i,L)=>x.dep?x.say('Frozen'):x.tm(1+.2*L)},
 avalan:{n:'Avalanche',f:'i',c:2,d:L=>`+${5*L} mult. Comes down once, on the last lap: ×${+(1+.03*L).toFixed(2)} mult for every quiet turn so far, up to 50`,fx:(x,i,L,c)=>{x.mu(5*L);if(x.lap===x.laps&&!x.once[c.k]){x.once[c.k]=1;x.say('Avalanche!');x.tm(1+.03*L*Math.min(50,x.qt))}}},
 // ---- Wild ties a mixed loop together
 dough:{n:'Sourdough',f:'w',c:0,d:L=>`+${8*L} points for each family activated this lap. Counts as every family`,fx:(x,i,L)=>x.pt(8*L*Object.keys(x.famL).length)},
 parrot:{n:'Parrot',f:'w',c:1,d:L=>`Mimics the last card activated: gives ${L===1?'the same':L===2?'twice the':L+' times the'} points and mult. Counts as every family`,fx:(x,i,L)=>{const g=x.gave;if(g){x.pt(g[0]*L);x.mu(g[1]*L)}}},
 patch:{n:'Patchwork',f:'w',c:1,d:L=>`+${10*L} points, or +${10*L} points and +${6*L} mult if the cards beside it are from different families. Counts as every family`,fx:(x,i,L)=>{x.pt(10*L);const a=x.prev(i),b=x.next(i);if(a!=null&&a!==b&&CARD[x.G.loop[a].id].f!==CARD[x.G.loop[b].id].f)x.mu(6*L)}},
 skey:{n:'Skeleton key',f:'w',c:1,d:L=>`+${3*L} mult. The first time each lap, activates one card from every family. Counts as every family`,fx:(x,i,L,c)=>{x.mu(3*L);if(x.lapCnt[c.k]===1)for(const f of FAMS){const j=x.ring.find(j=>j!==i&&CARD[x.G.loop[j].id].f===f);if(j!=null)x.go(j)}}},
 rainbow:{n:'Rainbow',f:'w',c:2,d:L=>`×${+(1+.04*L).toFixed(2)} mult for every family in your loop. Counts as every family`,fx:(x,i,L)=>x.tm(1+.04*L*FAMS.filter(f=>x.ring.some(j=>CARD[x.G.loop[j].id].f===f)).length)},
 // ---- Necro raises skeletons and gives up cards. x.raise(n), x.sac(slot), x.sk
 nskull:{n:'Skull',f:'n',c:0,d:L=>`+${14*L} points. Raises ${s_(L,'skeleton')} the first time each lap`,fx:(x,i,L,c)=>{x.pt(14*L);if(x.lapCnt[c.k]===1)x.raise(L)}},
 femur:{n:'Femur',f:'n',c:0,d:L=>`+${2*L} mult, and +${L} more for each skeleton`,fx:(x,i,L)=>x.mu(L*(2+x.sk))},
 nail:{n:'Coffin nail',f:'n',c:0,d:L=>`+${15*L} points, or +${45*L} once a card was sacrificed this brew`,fx:(x,i,L)=>x.pt((x.sacs?45:15)*L)},
 dirt:{n:'Grave dirt',f:'n',c:0,d:L=>`+${14*L} points, and +${6*L} more for each card sold or replaced this run, up to 10`,fx:(x,i,L)=>x.pt(14*L+6*L*Math.min(10,x.G.sold||0))},
 bcandle:{n:'Black candle',f:'n',c:0,d:L=>`+${3*L} mult, and +${4*L} more for each candle you have lost`,fx:(x,i,L)=>x.mu(L*(3+4*Math.max(0,3-x.G.candles)))},
 worm:{n:'Grave worm',f:'n',c:0,d:L=>`+${L} mult, and +${L} more each time it is activated in a brew, up to +${20*L}`,fx:(x,i,L,c)=>x.mu(L*Math.min(20,x.cnt[c.k]))},
 hound:{n:'Bone hound',f:'n',c:0,d:L=>`+${3*L} mult, and +${4*L} more for each skeleton raised this lap`,fx:(x,i,L)=>x.mu(L*(3+4*x.rl))},
 urn:{n:'Urn',f:'n',c:0,d:L=>`+${3*L} mult, and +${4*L} more for each empty space or sacrificed card in your loop`,fx:(x,i,L)=>x.mu(L*(3+4*(x.G.open-x.ring.length+x.ndead())))},
 ribs:{n:'Ribcage',f:'n',c:1,d:L=>`+${20*L} points. Raises ${s_(2*L,'skeleton')} the first time each lap`,fx:(x,i,L,c)=>{x.pt(20*L);if(x.lapCnt[c.k]===1)x.raise(2*L)}},
 knife:{n:'Ritual knife',f:'n',c:1,d:L=>`The first time it is activated, sacrifices the card after it for ×${+(1.5+.3*L).toFixed(1)} mult. Then +${4*L} mult`,fx:(x,i,L,c)=>{if(!x.once[c.k]&&x.sac(x.next(i),i)){x.once[c.k]=1;x.tm(1.5+.3*L)}else x.mu(4*L)}},
 vfang:{n:'Vampire fang',f:'n',c:1,d:L=>`Drinks a tenth of your points, and gives +${L} mult for every 12 it drank, up to +${20*L}`,fx:(x,i,L)=>{const u=x.P*.1;x.tp(.9);x.mu(L*Math.min(20,Math.floor(u/12)))}},
 cdoll:{n:'Curse doll',f:'n',c:1,d:L=>`+${9*L} mult. Curses the opposite card, making it half as strong`,fx:(x,i,L)=>x.mu(9*L),curse:1},
 zombie:{n:'Zombie hand',f:'n',c:1,d:L=>`+${4*L} mult. When the last lap starts, pulls every sacrificed card back into the loop`,fx:(x,i,L)=>x.mu(4*L),dawn:(x,me,L)=>{if(x.lap===x.laps)x.back(0)}},
 shovel:{n:'Shovel',f:'n',c:1,d:L=>`+${10*L} points. The first time each lap, digs up a card you sold this run and uses it${times(L)}`,fx:(x,i,L,c)=>{x.pt(10*L);const g=(x.G.tomb||[]).filter(t=>CARD[t[0]]&&!COPIES.includes(t[0]));if(x.lapCnt[c.k]===1&&g.length){const t=g[x.draw(g.length)];x.say(CARD[t[0]].n);CARD[t[0]].fx(x,i,asLevel({id:t[0],n:t[1]},L),c)}}},
 coffin:{n:'Coffin',f:'n',c:1,d:L=>`The first time it is activated, it sacrifices itself and raises ${s_(3*L,'skeleton')}`,fx:(x,i,L)=>{if(x.sac(i,i))x.raise(3*L);else x.mu(2*L)}},
 ncrow:{n:'Carrion crow',f:'n',c:1,d:L=>`+${3*L} mult. Swoops in whenever a card is sacrificed: +${15*L} mult, then it activates again`,fx:(x,i,L)=>x.mu(3*L),sac:(x,me,L)=>{x.mu(15*L);x.go(me)}},
 phyl:{n:'Phylactery',f:'n',c:2,d:L=>`+${7*L} mult. When you would lose a candle, this loses a level instead, and breaks at the last one`,fx:(x,i,L)=>x.mu(7*L)},
 nbook:{n:'Book of the dead',f:'n',c:2,d:L=>`+${5*L} mult. When the last lap starts, every sacrificed card rises again and is activated ${s_(2*L,'time')}`,fx:(x,i,L)=>x.mu(5*L),dawn:(x,me,L)=>{if(x.lap===x.laps)x.back(Math.min(8,2*L))}},
 bdragon:{n:'Bone dragon',f:'n',c:2,d:L=>`+${4*L} mult. At the end of every lap, ×${+(1+.06*L).toFixed(2)} mult, and that much more for each skeleton, up to 24`,fx:(x,i,L)=>x.mu(4*L),end:(x,me,L)=>x.sk&&x.tm(1+.06*L*Math.min(24,x.sk))},
 scythe:{n:'Reaper\'s scythe',f:'n',c:2,d:L=>`+${4*L} mult. When the last lap starts, sacrifices every card that isn't Necro. The first gives ×${+(1+.3*L).toFixed(1)} mult, and each one after adds as much again`,fx:(x,i,L)=>x.mu(4*L),dawn:(x,me,L)=>{if(x.lap===x.laps){let n=0;for(const j of x.ring)if(!x.is(j,'n')&&x.sac(j,me))n++;if(n)x.tm(1+.3*L*n)}}},
 // ---- Holy saves up blessings, then spends them. x.bless(slot,n), x.smite(slot), x.bl
 water:{n:'Holy water',f:'h',c:0,d:L=>`+${10*L} points. Blesses the next card`,fx:(x,i,L)=>{x.pt(10*L);x.bless(x.next(i),1)}},
 acandle:{n:'Altar candle',f:'h',c:0,d:L=>`+${2*L} mult for each candle you still have lit`,fx:(x,i,L)=>x.mu(2*L*x.G.candles)},
 beads:{n:'Prayer beads',f:'h',c:0,d:L=>`+${12*L} points, times the lap you're on`,fx:(x,i,L)=>x.pt(12*L*x.lap)},
 bread:{n:'Shared bread',f:'h',c:0,d:L=>`+${16*L} points. The first time each lap, blesses the card before it`,fx:(x,i,L,c)=>{x.pt(16*L);if(x.lapCnt[c.k]===1)x.bless(x.prev(i),1)}},
 wfeather:{n:'White feather',f:'h',c:0,d:L=>`+${3*L} mult, or +${8*L} when it is blessed`,fx:(x,i,L)=>x.mu(x.holy?4*L:3*L)},
 incense:{n:'Incense',f:'h',c:0,d:L=>`+${2*L} mult, and +${2*L} more for each blessed card in your loop`,fx:(x,i,L)=>x.mu(2*L*(1+x.ring.filter(j=>x.bl[j]>0).length))},
 dove:{n:'Dove',f:'h',c:0,d:L=>`+${2*L} mult. Blesses a random card`,fx:(x,i,L)=>{x.mu(2*L);x.bless(x.ring[x.draw(x.ring.length)],1)}},
 pilgrim:{n:'Pilgrim\'s shell',f:'h',c:0,d:L=>`+${10*L} points, and +${6*L} more for each kind of stop you have made this run`,fx:(x,i,L)=>x.pt(10*L+6*L*(x.G.been||[]).length)},
 hbell:{n:'Chapel bell',f:'h',c:1,d:L=>`+${15*L} points. The first time each lap, blesses every Holy card`,fx:(x,i,L,c)=>{x.pt(15*L);if(x.lapCnt[c.k]===1)x.all('h').forEach(j=>x.bless(j,1))}},
 wing:{n:'Angel wing',f:'h',c:1,d:L=>`+${4*L} mult. When blessed, blesses the cards beside it`,fx:(x,i,L)=>{x.mu(4*L);if(x.holy){x.bless(x.prev(i),1);x.bless(x.next(i),1)}}},
 hammer:{n:'Silver hammer',f:'h',c:1,d:L=>`+${3*L} mult. Smites with the blessings on the cards beside it: +${12*L} mult for each`,fx:(x,i,L)=>{x.mu(3*L);const n=x.smite(x.prev(i))+(x.ring.length>2?x.smite(x.next(i)):0);if(n){x.say('Smite!');x.mu(12*L*n)}}},
 halo:{n:'Halo',f:'h',c:1,d:L=>`+${5*L} mult. While it is in your loop, every blessing lasts for one more use`,fx:(x,i,L)=>x.mu(5*L),halo:1},
 hymn:{n:'Hymn book',f:'h',c:1,d:L=>`+${2*L} mult. Every 3rd blessing used gives +${14*L} mult`,fx:(x,i,L)=>x.mu(2*L),used:(x,me,L)=>x.used%3===0&&x.mu(14*L)},
 stained:{n:'Stained glass',f:'h',c:1,d:L=>`+${15*L} points for each family in your loop`,fx:(x,i,L)=>x.pt(15*L*FAMS.filter(f=>x.ring.some(j=>x.is(j,f))).length)},
 choirb:{n:'Choir',f:'h',c:1,d:L=>`+${3*L} mult for each different Holy card activated this lap`,fx:(x,i,L)=>x.mu(3*L*x.all('h').filter(j=>x.lapCnt[x.G.loop[j].k]).length)},
 aegis:{n:'Aegis',f:'h',c:1,d:L=>`+${5*L} mult. Bosses can't weaken or block this card or the ones beside it`,fx:(x,i,L)=>x.mu(5*L)},
 angel:{n:'Guardian angel',f:'h',c:2,d:L=>`+${7*L} mult. Once a night, a brew that reaches ${Math.max(50,85-5*L)}% of its target still counts`,fx:(x,i,L)=>x.mu(7*L)},
 sunb:{n:'Sunburst',f:'h',c:2,d:L=>`+${4*L} mult. The first time each lap, smites with every blessing in your loop: ×${+(1+.06*L).toFixed(2)} mult, and that much more for each, up to 24`,fx:(x,i,L,c)=>{x.mu(4*L);if(x.lapCnt[c.k]===1){let n=0;for(const j of x.ring)n+=x.smite(j);if(n){x.say('Smite!');x.tm(1+.06*L*Math.min(24,n))}}}},
 relic:{n:'Saint\'s relic',f:'h',c:2,d:L=>`+${8*L} mult. Beat a boss with ${Math.max(1.5,3-.5*L)} times its target and it relights a candle`,fx:(x,i,L)=>x.mu(8*L)},
 judge:{n:'Judgment',f:'h',c:2,d:L=>`+${5*L} mult. At the end of every lap, activates every blessed card${times(Math.min(3,L))}`,fx:(x,i,L)=>x.mu(5*L),end:(x,me,L)=>{for(let k=0;k<Math.min(3,L);k++)x.ring.filter(j=>x.bl[j]>k).forEach(j=>x.go(j))}},
};
// Runes go on a card, up to 3, and the same rune can stack
const RUNE={
 echo:{n:'Echo rune',c:0,d:'Activates one extra time when the ladle hits it'},
 edge:{n:'Edge rune',c:0,d:'+1 mult'},
 weight:{n:'Weight rune',c:0,d:'+10 points'},
 link:{n:'Link rune',c:1,pr:1,d:'40% chance to activate the next card. Two on one card make it 70%, three 95%'},
 back:{n:'Back rune',c:1,pr:1,d:'40% chance to activate the card before it. Two on one card make it 70%, three 95%'},
 boil:{n:'Boil rune',c:0,d:'Raises your chain limit by 5'},
 spiral:{n:'Spiral rune',c:2,d:'Adds one lap to every brew'},
 fate:{n:'Fate rune',c:0,d:'Every chance in your loop is 10% better'},
 gild:{n:'Gilded rune',c:1,pr:2,d:'25% chance of ×1.2 mult. Two on one card make it 50%, three 75%'},
 wake:{n:'Dawn rune',c:0,d:'Also activates at the start of every lap'},
 coin:{n:'Coin rune',c:0,d:'Earns 1 coin every brew'},
 wild:{n:'Prism rune',c:1,d:'This card counts as every family, and gives +5 points'},
 crown:{n:'Crown rune',c:2,d:'×1.08 mult'},
 drip:{n:'Drip rune',c:0,d:'Drips one extra drop into the pot'},
 surge:{n:'Surge rune',c:0,d:'+4 mult the first time this card is activated each lap'},
 deep:{n:'Deep rune',c:0,d:'+2 points for each reaction so far this lap'},
 beacon:{n:'Beacon rune',c:0,d:'The cards beside it give +8 points when activated'},
 iron:{n:'Iron rune',c:0,d:'Bosses can\'t weaken or block this card. Also +6 points'},
 dusk:{n:'Dusk rune',c:0,d:'On the last lap, activates 2 extra times when the ladle hits it'},
 tower:{n:'Tower rune',c:1,d:'+1 mult for each card stacked here'},
 bridge:{n:'Bridge rune',c:1,d:'The first time each lap, activates the opposite card'},
 sprout:{n:'Sprout rune',c:1,d:'+1 point. Gains +1 point for good each time this card is activated'},
 kin:{n:'Kin rune',c:2,d:'The first time each lap, activates every other card of its family'},
 sol:{n:'Sun rune',c:2,d:'×1.08 points'},
 venomr:{n:'Venom rune',c:0,d:'+1 poison'},
 late:{n:'Night rune',c:0,d:'+7 points times the lap you are on'},
 tag:{n:'Price tag',c:0,d:'This card sells for 6 more coins. The tag comes off for good when you sell it'},
 chill:{n:'Chill rune',c:0,d:'+8 mult when the ladle hits this card and it is a quiet turn'},
 greed:{n:'Greed rune',c:1,d:'+1 mult for every 4 coins you hold'},
 lone:{n:'Lone rune',c:1,d:'Twice as strong if no other card in your loop is from its family'},
 heavy:{n:'Lead rune',c:1,d:'Twice as strong, but other cards can\'t activate it'},
 magnet:{n:'Magnet rune',c:1,d:'If no other card activates this one during a lap, it activates itself at the end'},
 shatter:{n:'Glass rune',c:2,d:'Three times as strong, but it has a 1 in 6 chance to break after every brew'},
 amp:{n:'Giant rune',c:2,d:'Doubles everything written on this card'},
 flame:{n:'Flame rune',c:0,d:'+1 mult for every Ember card in a row so far'},
 wave:{n:'Wave rune',c:0,d:'+4 points for each card in the chain so far'},
 opener:{n:'Morning rune',c:0,d:'+30 points on the first lap'},
 stackr:{n:'Ladder rune',c:0,d:'+5 points for each level of this card'},
 hushr:{n:'Snow rune',c:0,d:'+18 points when the ladle hits this card'},
 boner:{n:'Bone rune',c:0,d:'+1 mult for each skeleton'},
 blessr:{n:'Bless rune',c:0,d:'This card starts every lap blessed'},
 vow:{n:'Vow rune',c:0,d:'+1 mult for each candle you still have lit'},
 pairr:{n:'Twin rune',c:1,d:'+4 mult if the next card is from the same family'},
 patchr:{n:'Patch rune',c:1,d:'+30 points if the cards beside it are from different families'},
 toxic:{n:'Toxic rune',c:1,d:'+1 poison, and +1 more for every 15 poison you have'},
 soulr:{n:'Soul rune',c:1,pr:3,d:'30% chance to raise a skeleton. Two on one card make it 55%, three 80%'},
 smiter:{n:'Smite rune',c:1,d:'When this card uses a blessing, +12 mult'},
 blood:{n:'Blood rune',c:1,d:'+3 mult for each candle you have lost'},
 againr:{n:'Encore rune',c:2,pr:4,d:'20% chance to activate again. Two on one card make it 35%, three 50%'},
 finale:{n:'Finale rune',c:2,d:'The first time on the last lap, ×1.4 mult'},
};
// Trinkets work on everything. The same one can stack: N is how many you have.
const TRK={
 ladle:{n:'Brass ladle',c:0,d:N=>`Every brew starts with +${5*N} mult`,start:(x,N)=>x.mu(5*N)},
 mortar:{n:'Cracked mortar',c:0,d:N=>`Every brew starts with +${60*N} points`,start:(x,N)=>x.pt(60*N)},
 candle:{n:'Red candle',c:0,d:N=>`Ember cards give +${N} mult when activated`,on:(x,N,i)=>x.is(i,'e')&&x.mu(N)},
 bottle:{n:'Sea bottle',c:0,d:N=>`Tide cards give +${12*N} points when activated`,on:(x,N,i)=>x.is(i,'t')&&x.pt(12*N)},
 gnome:{n:'Garden gnome',c:0,d:N=>`Root cards give +${12*N} points when activated`,on:(x,N,i)=>x.is(i,'r')&&x.pt(12*N)},
 charm:{n:'Moon charm',c:0,d:N=>`Moon cards give +${N} mult when activated`,on:(x,N,i)=>x.is(i,'m')&&x.mu(N)},
 bell:{n:'Echo bell',c:1,d:N=>`+${2*N} mult whenever one card activates another`,on:(x,N,i,dep)=>dep>0&&x.mu(2*N)},
 abacus:{n:'Abacus',c:1,d:N=>`Every 10th reaction gives ×${+(1+.2*N).toFixed(1)} mult`,on:(x,N)=>x.n%10===0&&x.tm(1+.2*N)},
 coil:{n:'Copper coil',c:1,d:N=>`When a chain reaches 5 cards, ×${+(1+.25*N).toFixed(2)} mult`,on:(x,N)=>x.chain===5&&x.tm(1+.25*N)},
 glass:{n:'Hourglass',c:1,d:N=>`${s_(N,'extra lap')} in every brew`},
 cat:{n:'Lucky paw',c:0,d:N=>`Activates the first card in your loop${N>1?` ${N} extra times`:' one extra time'} each lap`,lap:(x,N)=>{for(let k=0;k<N;k++)x.go(x.ring[0])}},
 ball:{n:'Crystal ball',c:1,d:N=>`The last lap starts with ×${1+.5*N} mult`,lap:(x,N)=>x.lap===x.laps&&x.tm(1+.5*N)},
 pig:{n:'Piggy jar',c:0,d:N=>`+${2*N} coins after every brew`},
 scales:{n:'Coin scales',c:1,d:N=>`Every brew starts with +${2*N} mult for each 3 coins you hold`,start:(x,N)=>x.mu(2*N*Math.floor(x.G.coins/3))},
 teeth:{n:'Jar of teeth',c:1,d:(N,t)=>`Every brew starts with +${N*(2+(t?.v||0))} mult. Gains ${2*N} more after every brew`,start:(x,N,t)=>x.mu(N*(2+(t.v||0)))},
 vials:{n:'Twin vials',c:1,d:N=>`Cards with a rune give +${N} mult and +${6*N} points when activated`,on:(x,N,i)=>{if(x.G.loop[i].rn.length){x.mu(N);x.pt(6*N)}}},
 thin:{n:'Plain flask',c:0,d:N=>`Cards with no rune give +${10*N} points when activated`,on:(x,N,i)=>{if(!x.G.loop[i].rn.length)x.pt(10*N)}},
 broom:{n:'Old broom',c:1,d:N=>`Every lap starts with +${6*N} mult for every empty space in your loop`,lap:(x,N)=>x.mu(6*N*(x.G.open-x.ring.length))},
 prism:{n:'Prism',c:1,d:N=>`Every lap, ×${+(1+.25*N).toFixed(2)} mult if you have four or more families`,lap:(x,N)=>FAMS.filter(f=>x.all(f).length).length>3&&x.tm(1+.25*N)},
 spoon:{n:'Gold spoon',c:2,d:N=>`Overbrewing gives ×${2+N} mult, and happens every ${Math.max(12,CAP-6*N)} reactions in a chain`},
 compass:{n:'Compass',c:0,d:N=>`Every lap starts with +${3*N} mult`,lap:(x,N)=>x.mu(3*N)},
 lantern:{n:'Lantern',c:0,d:N=>`Every lap starts with +${35*N} points`,lap:(x,N)=>x.pt(35*N)},
 feather:{n:'Goose feather',c:0,d:N=>`Common cards give +${10*N} points when activated`,on:(x,N,i)=>CARD[x.G.loop[i].id].c===0&&x.pt(10*N)},
 purse:{n:'Old purse',c:0,max:2,d:N=>`Everything in the market costs ${s_(N,'coin')} less`},
 ticket:{n:'Market pass',c:0,max:1,d:()=>'Your first reroll after every brew is free'},
 sock:{n:'Lucky sock',c:0,d:N=>`Every 3rd potion in a brew earns ${s_(N,'coin')}`,pot:(x,N)=>{if(x.potions%3===0&&x.potions<=30){x.coin+=N;x.say('coin')}}},
 net:{n:'Fishing net',c:1,max:1,d:()=>'You get four free cards to choose from, not three'},
 penny:{n:'Lucky penny',c:0,d:N=>`Every chance is ${20*N}% better, so a 40% chance becomes ${40+8*N}%`},
 shoe:{n:'Horseshoe',c:1,d:(N,t)=>`Every chance is ${N*(10+(t?.v||0))}% better. Gains ${3*N}% more after every brew`},
 blackcat:{n:'Black cat',c:1,d:N=>`Bad luck pays: whenever a chance misses, +${3*N} mult`,miss:(x,N)=>x.mu(3*N)},
 cookie:{n:'Fortune cookie',c:1,d:N=>`Every card has a ${12*N}% chance to activate again`,on:(x,N,i)=>{if(x.roll(.12*N,1))x.go(i)}},
 slots:{n:'Slot machine',c:2,d:N=>`Every card has a ${8*N}% chance to hit the jackpot for ×1.25 mult`,on:(x,N)=>{if(x.roll(.08*N,1))x.tm(1.25)}},
 vat:{n:'Bigger pot',c:0,d:N=>`Raises your chain limit by ${10*N}`},
 cup:{n:'Bottomless cup',c:2,d:(N,t)=>`Raises your chain limit by ${N*(10+(t?.v||0))}. Gains ${4*N} more after every brew that overbrews`},
 windup:{n:'Wind-up key',c:1,d:N=>`Your first ${N===1?'overbrew':N+' overbrews'} in every brew ${N===1?'adds':'each add'} a lap`},
 drum:{n:'Tin drum',c:1,d:N=>`Every 5th reaction gives +${5*N} mult`,on:(x,N)=>x.n%5===0&&x.mu(5*N)},
 kettle:{n:'Small kettle',c:1,max:3,d:N=>`Potions only need ${FULL-N} drops, not ${FULL}`},
 cork:{n:'Champagne cork',c:0,d:N=>`Every potion also gives +${3*N} mult`,pot:(x,N)=>x.mu(3*N)},
 funnel:{n:'Funnel',c:1,d:N=>`Cards activated by another card drip ${s_(N,'extra drop')}`,on:(x,N,i,dep)=>{if(dep>0)x.more+=N}},
 recipe:{n:'Family recipe',c:1,d:N=>`Potions start ${N===1?'one step':N+' steps'} stronger`},
 label:{n:'Blank label',c:2,max:1,d:()=>'A Strange mix also counts as a Dragonfire, a Deep tonic and a Moonshine'},
 quill:{n:'Quill',c:1,d:N=>`Stacked cards give +${2*N} mult when activated`,on:(x,N,i)=>x.G.loop[i].n>1&&x.mu(2*N)},
 dice:{n:'Loaded dice',c:1,d:N=>`Every 6th reaction activates that card ${N>1?`${N} more times`:'again'}`,on:(x,N,i)=>{if(x.n%6===0)for(let k=0;k<N;k++)x.go(i)}},
 skull:{n:'Tiny skull',c:1,d:N=>`Every brew starts with +${12*N} mult for each candle you have lost`,start:(x,N)=>x.mu(12*N*(3-x.G.candles))},
 mask:{n:'Boss mask',c:1,d:N=>`Boss brews start with ×${1+N} mult, after your other trinkets`,late:1,start:(x,N)=>x.G.rd===2&&x.tm(1+N)},
 silk:{n:'Silk thread',c:1,d:N=>`Cards activated by another card give +${15*N} points`,on:(x,N,i,dep)=>dep>0&&x.pt(15*N)},
 omap:{n:'Old map',c:1,d:N=>`Every brew starts with +${2*N} mult for each different card in your loop`,start:(x,N)=>x.mu(2*N*new Set(x.ring.map(i=>x.G.loop[i].id)).size)},
 anvil:{n:'Anvil',c:1,d:N=>`Every brew starts with +${3*N} mult for each rune in your loop`,start:(x,N)=>x.mu(3*N*x.runes)},
 battery:{n:'Lightning jar',c:1,d:N=>`Every lap starts with ×${+(1+.15*N).toFixed(2)} mult`,lap:(x,N)=>x.tm(1+.15*N)},
 fork:{n:'Tuning fork',c:1,d:N=>`When the same family is activated twice in a row, +${2*N} mult`,on:(x,N,i)=>x.was&&x.is(i,x.was)&&x.mu(2*N)},
 kite:{n:'Paper kite',c:1,d:N=>`When the family changes from one reaction to the next, +${12*N} points and +${N} mult`,on:(x,N,i)=>{if(x.was&&!x.is(i,x.was)){x.pt(12*N);x.mu(N)}}},
 tiara:{n:'Tiara',c:2,d:N=>`Rare cards give ×${+(1+.08*N).toFixed(2)} mult when activated`,on:(x,N,i)=>CARD[x.G.loop[i].id].c===2&&x.tm(1+.08*N)},
 cracker:{n:'Firecracker',c:2,d:N=>`At the start of the last lap, activates every card${N>1?` ${N} times`:''}`,lap:(x,N)=>{if(x.lap===x.laps)for(let k=0;k<N;k++)x.ring.forEach(j=>x.go(j))}},
 chalice:{n:'Chalice',c:2,d:N=>`×${+(1+.2*N).toFixed(1)} points at the end of every lap`,end:(x,N)=>x.tp(1+.2*N)},
 doll:{n:'Rag doll',c:2,max:1,d:()=>'When your last candle would go out, this saves you. 75% of the time it burns up, otherwise you keep it'},
 fang:{n:'Snake fang',c:0,d:N=>`Every brew starts with +${3*N} poison`,start:(x,N)=>x.po(3*N)},
 icecube:{n:'Ice cube',c:0,d:(N,t)=>`Every brew starts with +${N*(20-2*(t?.v||0))} mult. It melts a little after every brew, and is gone after ten`,start:(x,N,t)=>x.mu(N*(20-2*(t.v||0)))},
 chicken:{n:'Rubber chicken',c:0,d:N=>`Every lap, a 50% chance of +${12*N} mult. It honks`,lap:(x,N)=>{if(x.roll(.5)){x.say('Honk!');x.mu(12*N)}}},
 postcard:{n:'Postcards',c:0,d:N=>`Every brew starts with +${3*N} mult for each kind of stop you have made this run`,start:(x,N)=>x.mu(3*N*(x.G.been||[]).length)},
 tipjar:{n:'Tip jar',c:0,d:N=>`Beating a brew with a twist pays ${3*N} more coins`},
 antidote:{n:'Antidote',c:1,d:N=>`At the end of every lap, also +${6*N} points for each poison you have`,bite:(x,N)=>x.pt(6*N*x.v)},
 globe:{n:'Snow globe',c:1,d:N=>`Every quiet turn gives +${3*N} mult and +${20*N} points`,quiet:(x,N)=>{x.mu(3*N);x.pt(20*N)}},
 metro:{n:'Metronome',c:1,d:N=>`If every card is activated exactly once in a lap, ×${+(1+.3*N).toFixed(1)} mult at the end of it`,end:(x,N)=>x.ring.length>2&&x.ring.every(j=>x.lapCnt[x.G.loop[j].k]===1)&&x.tm(1+.3*N)},
 umbrella:{n:'Umbrella',c:1,d:N=>`Cards that a boss weakens or blocks give +${3*N} mult`},
 spyglass:{n:'Spyglass',c:1,max:1,d:()=>'From the next night, you pick from three bosses, not two'},
 boots:{n:'Hiking boots',c:1,max:1,d:()=>'On the map, you can go to any stop in the next row'},
 calendar:{n:'Calendar',c:1,d:N=>`Every 3rd brew starts with ×${1+N} mult`,late:1,start:(x,N)=>(x.G.tries||0)%3===2&&x.tm(1+N)},
 plate:{n:'Small plate',c:1,d:N=>`If your loop has six cards or fewer, every lap starts with ×${+(1+.3*N).toFixed(1)} mult`,lap:(x,N)=>x.ring.length<7&&x.tm(1+.3*N)},
 vane:{n:'Weather vane',c:1,d:N=>`Brews with a twist start with ×${1+N} mult`,late:1,start:(x,N)=>x.G.tw&&x.G.rd<2&&x.tm(1+N)},
 opal:{n:'Opal',c:2,d:N=>`The first card the ladle hits each lap is ${2*N+1} times as strong`,lap:(x,N)=>{x.boost=Math.max(x.boost,2*N);x.say('Shines')}},
 egg:{n:'Dragon egg',c:2,d:(N,t)=>(t?.v||0)>=5?`Hatched! Every lap starts with ×${+(1+.6*N).toFixed(1)} mult`:`Hatches after you beat ${s_(5-(t?.v||0),'more brew')}. Then every lap starts with ×${+(1+.6*N).toFixed(1)} mult`,lap:(x,N,t)=>(t.v||0)>=5&&x.tm(1+.6*N)},
 mirror:{n:'Mirror',c:2,d:N=>`At the start of each lap, activates your last card ${s_(2*N,'time')}`,lap:(x,N)=>{for(let k=0;k<2*N;k++)x.go(x.ring.at(-1))}},
 // ---- one shelf of new trinkets for each family
 ember:{n:'Live coal',c:0,d:N=>`The first Ember card activated each lap gives +${9*N} mult`,on:(x,N,i)=>{if(x.is(i,'e')&&!x.lapO.coal){x.lapO.coal=1;x.mu(9*N)}}},
 matchbox:{n:'Matchbox',c:0,d:N=>`Every lap starts with +${N} mult for each Ember card in your loop`,lap:(x,N)=>x.mu(N*x.all('e').length)},
 hotplate:{n:'Hot plate',c:1,d:N=>`Your count of Ember cards in a row starts every lap at ${3*N}, not 0`,lap:(x,N)=>{x.heat=Math.max(x.heat,3*N)}},
 furnace:{n:'Furnace',c:2,d:N=>`When 8 Ember cards are activated in a row, ×${+(1+.15*N).toFixed(2)} mult, and again every 8 after that`,on:(x,N,i)=>x.heat>0&&x.heat%8===0&&x.is(i,'e')&&x.tm(1+.15*N)},
 conch:{n:'Conch',c:0,d:N=>`The 3rd card in every chain gives +${30*N} points`,on:(x,N)=>x.chain===3&&x.pt(30*N)},
 sail:{n:'Patched sail',c:1,d:N=>`At the end of every lap, +${N} mult for each card in your longest chain`,end:(x,N)=>x.mu(N*x.longest)},
 rudder:{n:'Wheel',c:1,d:N=>`When a chain reaches 8 cards, +${100*N} points`,on:(x,N)=>x.chain===8&&x.pt(100*N)},
 pump:{n:'Bilge pump',c:2,d:N=>`When a chain reaches 12 cards, ×${+(1+.3*N).toFixed(1)} mult`,on:(x,N)=>x.chain===12&&x.tm(1+.3*N)},
 can:{n:'Watering can',c:1,d:N=>`Cards that gain something for good gain ${N===1?'twice':N+1+' times'} as much`},
 compost:{n:'Compost',c:0,d:N=>`Every lap starts with +${4*N} points for each level of every card in your loop`,lap:(x,N)=>x.pt(4*N*x.ring.reduce((a,j)=>a+x.G.loop[j].n,0))},
 basket:{n:'Wicker basket',c:0,d:N=>`After a brew, +${s_(N,'coin')} for every 2 Root cards in your loop`},
 treering:{n:'Tree ring',c:2,d:N=>`Every lap starts with ×${+(1+.02*N).toFixed(2)} points for each brew you have beaten, up to 20`,lap:(x,N)=>x.tp(1+.02*N*Math.min(20,x.G.done||0))},
 phase:{n:'Moon phases',c:0,d:N=>`Every 2nd lap starts with +${10*N} mult`,lap:(x,N)=>x.lap%2===0&&x.mu(10*N)},
 pendulum:{n:'Pendulum',c:1,d:N=>`The last lap starts with +${6*N} mult for each Moon card in your loop`,lap:(x,N)=>x.lap===x.laps&&x.mu(6*N*x.all('m').length)},
 inkpad:{n:'Ink pad',c:1,d:N=>`Cards that copy another card also give +${6*N} mult`,on:(x,N,i)=>['petal','dream','homun','masq','parrot'].includes(x.G.loop[i].id)&&x.mu(6*N)},
 bmirror:{n:'Black mirror',c:2,d:N=>`On the last lap, every ${Math.max(2,5-N)}${[,,'nd','rd','th'][Math.max(2,5-N)]} reaction activates that card again`,on:(x,N,i)=>{if(x.lap===x.laps&&x.lapN%Math.max(2,5-N)===0)x.go(i)}},
 syringe:{n:'Syringe',c:0,d:N=>`Every lap starts with +${3*N} poison`,lap:(x,N)=>x.po(3*N)},
 ampoule:{n:'Ampoule',c:1,d:N=>`Every potion also gives +${3*N} poison`,pot:(x,N)=>x.po(3*N)},
 leaky:{n:'Leaky pipe',c:1,d:N=>`Whenever a Venom card is activated, +${N} points for each poison you have`,on:(x,N,i)=>x.is(i,'v')&&x.pt(N*x.v)},
 toxcrown:{n:'Toxic crown',c:2,d:N=>`The last lap starts with ×${+(1+.25*N).toFixed(2)} poison`,lap:(x,N)=>{if(x.lap===x.laps)x.po(Math.ceil(x.v*.25*N))}},
 scarf:{n:'Wool scarf',c:0,d:N=>`The first quiet turn each lap gives +${12*N} mult`,quiet:(x,N)=>{if(x.lapQt===1)x.mu(12*N)}},
 skates:{n:'Roller skates',c:1,max:3,d:N=>`The first ${s_(2*N,'card')} the ladle hits each lap are twice as strong`,turn:(x,N,t,at)=>{if(at<2*N)x.boost=Math.max(x.boost,1)}},
 thermo:{n:'Thermometer',c:1,d:N=>`If a lap has 5 quiet turns or more, ×${+(1+.2*N).toFixed(1)} mult at the end of it`,end:(x,N)=>x.lapQt>4&&x.tm(1+.2*N)},
 icecrown:{n:'Ice crown',c:2,d:N=>`Every 8th quiet turn gives ×${+(1+.2*N).toFixed(1)} mult`,quiet:(x,N)=>x.qt%8===0&&x.tm(1+.2*N)},
 flute:{n:'Bone flute',c:0,d:N=>`Whenever you raise a skeleton, +${5*N} mult`,rise:(x,N)=>x.mu(5*N)},
 robe:{n:'Black robe',c:0,d:N=>`Every brew starts with ${s_(2*N,'skeleton')}`,start:(x,N)=>x.raise(2*N)},
 glantern:{n:'Grave lantern',c:0,d:N=>`Every brew starts with +${3*N} mult for each card sold or replaced this run, up to 10`,start:(x,N)=>x.mu(3*N*Math.min(10,x.G.sold||0))},
 skcup:{n:'Cracked skull cup',c:1,d:N=>`At the end of every lap, each skeleton also gives +${2*N} mult`,end:(x,N)=>x.mu(2*N*x.sk)},
 souljar:{n:'Soul jar',c:1,d:N=>`Every sacrifice gives +${20*N} mult`,sac:(x,N)=>x.mu(20*N)},
 spade:{n:'Gravedigger\'s boots',c:1,d:N=>`Every sacrifice also raises ${s_(N,'skeleton')}`,sac:(x,N)=>x.raise(N)},
 contract:{n:'Blood contract',c:2,d:N=>`Every brew starts with ×${+(1+.75*N).toFixed(2)} mult for each candle you have lost`,late:1,start:(x,N)=>{const n=Math.max(0,3-x.G.candles);if(n)x.tm(1+.75*N*n)}},
 bcrown:{n:'Crown of bones',c:2,max:2,d:N=>`You can have ${12*(N+1)} skeletons, not 12`},
 rosary:{n:'Wooden rosary',c:0,d:N=>`At the start of every lap, blesses your first ${N===1?'card':N+' cards'}`,lap:(x,N)=>x.ring.slice(0,N).forEach(j=>x.bless(j,1))},
 alms:{n:'Collection plate',c:0,d:N=>`Every 5th blessing used earns a coin, up to ${3*N} each brew`,used:(x,N)=>{if(x.used%5===0&&x.used<=15*N){x.coin++;x.say('coin')}}},
 censer:{n:'Censer',c:0,d:N=>`Every blessing used gives +${3*N} mult`,used:(x,N)=>x.mu(3*N)},
 votive:{n:'Votive candle',c:1,d:N=>`Every lap starts with +${14*N} mult while all your candles are lit`,lap:(x,N)=>x.G.candles>=(x.G.maxc||3)&&x.mu(14*N)},
 choirr:{n:'Choir robe',c:1,max:2,d:N=>`Blessed cards are ${N+2} times as strong, not twice`},
 font:{n:'Stone font',c:1,d:N=>`Whenever a card is blessed, +${15*N} points`,blessed:(x,N)=>x.pt(15*N)},
 gchal:{n:'Golden grail',c:2,max:1,d:()=>'Every potion blesses every card in your loop',pot:x=>x.ring.forEach(j=>x.bless(j,1))},
 staff:{n:'Pilgrim\'s staff',c:2,max:1,d:()=>'Beating a boss relights a candle'},
 // ---- and some that work with anything
 tophat:{n:'Top hat',c:0,d:N=>`Your first and last cards give +${5*N} mult when activated`,on:(x,N,i)=>(i===x.ring[0]||i===x.ring.at(-1))&&x.mu(5*N)},
 bucket:{n:'Tin bucket',c:0,d:N=>`Uncommon cards give +${12*N} points when activated`,on:(x,N,i)=>CARD[x.G.loop[i].id].c===1&&x.pt(12*N)},
 seven:{n:'Lucky seven',c:0,d:N=>`Every 7th reaction gives +${50*N} points`,on:(x,N)=>x.n%7===0&&x.pt(50*N)},
 nest:{n:'Bird nest',c:0,d:N=>`Every brew starts with +${N} mult for every 3 reactions in your last one, up to +${30*N}`,start:(x,N)=>x.mu(N*Math.min(30,Math.floor((x.G.lastN||0)/3)))},
 gears:{n:'Gearbox',c:1,d:N=>`Every lap starts with +${4*N} mult, times the lap you're on`,lap:(x,N)=>x.mu(4*N*x.lap)},
 scroll:{n:'Old scroll',c:1,d:N=>`Cards with three runes give ×${+(1+.06*N).toFixed(2)} mult when activated`,on:(x,N,i)=>x.G.loop[i].rn.length>2&&x.tm(1+.06*N)},
 barbell:{n:'Barbell',c:1,d:N=>`Cards at level 4 or more give ×${+(1+.05*N).toFixed(2)} mult when activated`,on:(x,N,i)=>x.G.loop[i].n>3&&x.tm(1+.05*N)},
 passport:{n:'Passport',c:1,d:N=>`The first time each family is activated in a lap, +${7*N} mult`,on:(x,N,i)=>{const f=CARD[x.G.loop[i].id].f;if(x.famL[f]===1)x.mu(7*N)}},
 comb:{n:'Honeycomb',c:1,d:N=>`If every card in your loop is from one family, every lap starts with ×${+(1+.35*N).toFixed(2)} mult`,lap:(x,N)=>x.ring.length>2&&FAMS.some(f=>x.ring.every(j=>x.is(j,f)))&&x.tm(1+.35*N)},
 medal:{n:'Medal',c:2,d:N=>`At the end of every lap, activates your strongest card ${s_(2*N,'more time')}`,end:(x,N)=>{const l=x.ring.filter(j=>!x.dead[j]);if(l.length){const b=l.reduce((a,j)=>x.G.loop[j].n>x.G.loop[a].n?j:a);for(let k=0;k<2*N;k++)x.go(b)}}},
};
// Every card that activates drips into the pot in its family's colour. A full pot makes a potion.
// Half the drops or more from one family decides which. K is how many of that potion you've made this brew.
const FULL=6;
const POT={
 e:{n:'Dragonfire',pic:'pe',when:'Half or more Ember',d:K=>`+${4*K} mult`,up:'+4 mult more each time you make it in one brew',fx:(x,K)=>x.mu(4*K)},
 t:{n:'Deep tonic',pic:'pt',when:'Half or more Tide',d:K=>`+${40*K} points`,up:'+40 points more each time you make it in one brew',fx:(x,K)=>x.pt(40*K)},
 r:{n:'Wildgrowth',pic:'pr',when:'Half or more Root',d:K=>`+${20*K} points, and once a lap it activates your first card`,up:'+20 points more each time you make it in one brew',fx:(x,K)=>{x.pt(20*K);if(!x.wild&&x.ring.length){x.wild=1;x.say('Activates your first card');x.go(x.ring[0])}}},
 m:{n:'Moonshine',pic:'pm',when:'Half or more Moon',d:()=>'×1.08 mult',up:'Always the same, but it multiplies',fx:x=>x.tm(1.08)},
 v:{n:'Witch\'s bane',pic:'pv',when:'Half or more Venom',d:K=>`+${3*K} poison`,up:'+3 poison more each time you make it in one brew',fx:(x,K)=>x.po(3*K)},
 i:{n:'Frostwine',pic:'pi',when:'Half or more Frost',d:K=>`+${25*K} points, and the next card the ladle hits is twice as strong`,up:'+25 points more each time you make it in one brew',fx:(x,K)=>{x.pt(25*K);x.boost=Math.max(x.boost,1)}},
 n:{n:'Grave wine',pic:'pn',when:'Half or more Necro',d:K=>`Raises ${s_(K,'skeleton')}, and +${2*K} mult`,up:'One more skeleton each time you make it in one brew',fx:(x,K)=>{x.raise(K);x.mu(2*K)}},
 h:{n:'Sacred wine',pic:'ph',when:'Half or more Holy',d:K=>`Blesses ${s_(K+1,'random card')}`,up:'One more card each time you make it in one brew',fx:(x,K)=>{for(let k=0;k<Math.min(12,K+1);k++)x.bless(x.ring[x.draw(x.ring.length)],1)}},
 w:{n:'Strange mix',pic:'pw',when:'A real mix, with no family at half',d:K=>`+${2*K} mult and +${25*K} points`,up:'Stronger each time you make it in one brew',fx:(x,K)=>{x.mu(2*K);x.pt(25*K)}},
};
const BOSS={
 cold:{n:'The Frost Widow',d:'Ember cards are half as strong',wk:'e'},dry:{n:'The Dust Baron',d:'Tide cards are half as strong',wk:'t'},
 salt:{n:'The Salt Priest',d:'Root cards are half as strong',wk:'r'},sun:{n:'The Sun Knight',d:'Moon cards are half as strong',wk:'m'},
 hasty:{n:'The Hasty Duke',d:'One lap fewer',laps:-1},deaf:{n:'The Echo Eater',d:'Your chain limit is halved',lh:1},
 blank:{n:'The Rubbing Monk',d:'Runes only work half the time',rp:.5},thief:{n:'The Pickpocket',d:'Trinkets only work half the time',tp:.5},
 weak:{n:'The Teetotaller',d:'Added mult is halved',half:1},clog:{n:'The Plumber',d:'Your first card does nothing',clog:1},
 apoth:{n:'The Apothecary',d:'Venom cards are half as strong',wk:'v'},stove:{n:'The Stove Queen',d:'Frost cards are half as strong',wk:'i'},
 libr:{n:'The Librarian',d:'Only the first 15 reactions of each lap count',lapcap:15},contra:{n:'The Contrarian',d:'The ladle goes backwards, and the last lap pays half',rev:1,lasthalf:1},
 miser:{n:'The Miser',d:'Added points are halved',halfp:1},well:{n:'The Dry Well',d:'The pot makes no potions',nopot:1},
 paladin:{n:'The Paladin',d:'Necro cards are half as strong',wk:'n'},fallen:{n:'The Fallen Angel',d:'Holy cards are half as strong',wk:'h'},
 gravek:{n:'The Gravekeeper',d:'You can have only 3 skeletons',sk:3,own:'n'},heretic:{n:'The Heretic',d:'Cards can\'t be blessed on the first two laps',nobl:1,own:'h'},
};
const FINAL={n:'The Moon King',d:'Moons sit over your spaces and turn every lap. One lap can only break one of his phases',ring:1};
// The Moon King's moons. Each one sits over a space and changes whatever card is in it
const MOONS={d:{n:'New moon',d:'The card does nothing',bad:1},h:{n:'Half moon',d:'The card is half as strong',bad:1},m:{n:'Cloudy moon',d:'Runes on the card do nothing',bad:1},f:{n:'Full moon',d:'The card is twice as strong'}},
 // on: how much of the ring has a moon. turn: how many spaces it moves each lap. cut: the share of the target that ends the phase
 PHASE=[{on:{d:1,h:1,m:1,f:1},turn:1,cut:.01},{on:{d:3,h:2,m:2,f:1},turn:2,cut:.12},{on:{d:5,h:4,m:2,f:1},turn:3,cut:1}],
 // the moons of a phase, one for every open space, after it has turned k times. The same until you brew, so it can be planned around
 moonsOf=(G,ph,k=0)=>{const P=PHASE[ph],n=G.open,l=Object.keys(P.on).flatMap(m=>Array(Math.max(1,Math.round(P.on[m]*n/SLOTS))).fill(m));while(l.length>n)l.splice(l.indexOf('h')<0?0:l.indexOf('h'),1);while(l.length<n)l.push(ph===2?'h':null);
  let s=hashS(`${G.seed}|${G.night}|moons${ph}`);const r=mul(s);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}const t=k*P.turn%n;return l.map((_,i)=>l[(i-t+n)%n])};
/* ---------- Progress that lasts between runs: levels, pots and pot parts ---------- */
// What each level adds to the pool. Anything not listed is there from the start.
const PACKS=[,,'rabbit fate cork puffer glacier flame bcandle ember conch alms','raven drum feather chill volcano wick scarf phase wave','fuse boil silk scorpion snowman urn basket pool nest','ghost wake ball jelly antidote bucket vow stackr opener','flip gild blackcat greed penguin hushr pilgrim matchbox potato','rain battery ticket leech globe glantern syringe compost pendulum','ivy tower anvil crab tag can passport oak gas bella','clover dice purse boots grave comb aegis sail clock','eel bridge funnel lone stink spade cdoll patch blood','coral sprout teeth aurora tipjar vfang gears barbell masq','web fork omap heavy tarot wing choirb inkpad leaky','pumpkin dusk skull calendar font igloo plague skey','phoenix kin quill widow hymn polar pairr fisher','ice sock recipe magnet pyre patchr zombie rudder stained','wish shoe cookie metro skcup choirr toxic skates','slime wild prism yeti brazier geyser thermo scroll','firefly mask net spyglass mitten shovel ampoule smiter','bubble beacon cup fairy soulr truffle fungus votive','eye kite scales plate hotplate souljar gchal toxcrown','bone cracker broom vane medal angel basil salam finale','dream deep mirror cobra relic judge tree againr','ginseng sol chalice umbrella avalan heart staff hydra','flask comet label shatter nbook sunb bdragon phyl','lava amp slots opal furnace pump shadow bcrown','moonstone tiara spoon egg blizz scythe rainbow icecrown','whirl apple homun trident bmirror contract treering'].map(p=>p?p.split(' '):[]);
const UNLOCK={};PACKS.forEach((p,l)=>p&&p.forEach(id=>UNLOCK[id]=l));
const open_=(G,id)=>G.lvl==null||(UNLOCK[id]||1)<=G.lvl;
const xpFor=l=>Math.min(160,74+6*l); // to get from level l to l+1
function levelOf(xp){let l=1;while(xp>=xpFor(l)){xp-=xpFor(l);l++}return{l,into:xp,need:xpFor(l)}}
const runXp=G=>{const d=G.done||0;return G.last==null?0:Math.max(20,10*d+15*Math.floor(d/3)+(d>=24?60:0))},runGl=G=>{const d=G.done||0;return G.last==null?0:Math.round((5+3*d+5*Math.floor(d/3))*(1+.2*(G.heat||0)))};
const POTS_={
 iron:{n:'Old iron pot',l:1,d:'Every brew starts with +3 mult'},
 copper:{n:'Copper kettle',l:3,d:'Potions need one drop fewer'},
 glass:{n:'Glass still',l:7,d:'Every chance is 30% better'},
 clay:{n:'Clay crock',l:12,d:'Your chain limit is 15 higher'},
 gold:{n:'Golden cauldron',l:18,d:'Start with 8 more coins, and savings pay up to 10'},
 moon:{n:'Moon bowl',l:24,d:'One extra lap every brew, but targets are 3 times higher'},
};
/* ---------- The map. A night is a road of nine steps: two stops and a brew, three times over, and the last brew is the boss. Roads are fixed, so where you turn matters. ---------- */
const ROAD=['stop','stop','brew','stop','stop','brew','stop','stop','boss'];
// What can be waiting at a stop. go() may leave a choice of gifts in G.gift.
// something that lasts for the rest of the night. Several can add up.
const tonight=(G,o)=>{const b=G.nite&&G.nite.n===G.night?{...G.nite}:{n:G.night};for(const k in o)b[k]=+((b[k]||0)+o[k]).toFixed(2);G.nite=b};
// w: how often a stop turns up. The better it is on average, the lower the number
const STOP={
 road:{n:'Open road',pic:'boots',d:'Nothing here but a nice walk. Look where it leads',w:0},
 door:{n:'A lit door',pic:'lantern',d:'Somebody is home. Who knows who',w:0,go:G=>visit(G)},
 stall:{n:'Night market',pic:'purse',d:'The market opens for your next brew',w:1.9,go:G=>{G.shop.open=1}},
 forge:{n:'Forge',pic:'anvil',d:'Three of your cards, at random. Make one stronger',w:.8,go:G=>{const l=shuf([...mine(G)]).slice(0,3);if(l.length)G.gift={k:'forge',t:'Which card should be stronger?',ids:l.map(c=>c.k)}}},
 library:{n:'Library',pic:'recipe',d:'Pick one of three runes, free',w:.6,go:G=>gift(G,'runes','Pick a rune',r=>r<.55?0:r<.9?1:2)},
 attic:{n:'Attic',pic:'kite',d:'Pick one of three trinkets, free',w:.6,go:G=>gift(G,'trs','Pick a trinket',r=>r<.65?0:r<.95?1:2)},
 grove:{n:'Grove',pic:'acorn',d:'Pick a family. Your next three free card picks are all from it',w:2,go:G=>{const p=shuf(FAMS.filter(f=>Object.keys(CARD).filter(k=>CARD[k].f===f&&open_(G,k)).length>3)).slice(0,3);G.gift={k:'fam',t:'Which family do you want more of?',ids:p}}},
 vault:{n:'Old vault',pic:'pig',d:'5 coins, just lying there',w:3,go:G=>{G.coins+=5}},
 spring:{n:'Hot spring',pic:'whirl',d:'One extra lap in your next brew',w:1.2,go:G=>{G.tw={lap:(G.tw?.lap||0)+1}}},
 shrine:{n:'Shrine',pic:'candle',d:'Relights a candle, or 6 coins if they are all lit',w:0.8,go:G=>{if(G.candles<(G.maxc||3))G.candles++;else G.coins+=6}},
 carver:{n:'Rune carver',pic:'carver',d:'Pick one of your runes and get a second copy',w:0.8,can:G=>runesIn(G).length>1,go:G=>{const l=runesIn(G);if(!l.length){G.coins+=4;return'You have no runes to copy, so the carver gives you 4 coins.'}G.gift={k:'copyr',t:'Which rune should be copied?',ids:l}}},
 polisher:{n:'Trinket polisher',pic:'polisher',d:'Three of your trinkets, at random. Make one stronger',w:0.65,can:G=>trksUp(G).length>1,go:G=>{const l=shuf([...trksUp(G)]).slice(0,3);if(!l.length){G.coins+=4;return'You have no trinket to polish, so you get 4 coins.'}G.gift={k:'polish',t:'Which trinket should be stronger?',ids:l}}},
 puller:{n:'Rune puller',pic:'puller',d:'Take a rune off one of your cards. It goes in your bag, ready to use again',w:.5,can:G=>runed(G).length>0,go:G=>{const l=runed(G);if(!l.length){G.coins+=4;return'None of your cards has a rune, so you get 4 coins.'}G.gift={k:'pull',t:'Which card should lose a rune?',ids:l.map(c=>c.k)}}},
 graveyard:{n:'Graveyard',pic:'grave',d:'Dig up one of the cards you sold this run, one level higher',w:.8,can:G=>(G.tomb||[]).length>0,go:G=>{const l=[...new Set((G.tomb||[]).map(t=>t[0]))].filter(k=>CARD[k]);if(!l.length){G.coins+=4;return'Nobody is buried here, but you find 4 coins.'}G.gift={k:'dig',t:'Which card do you dig up?',ids:shuf(l).slice(0,3)}}},
 chapel:{n:'Chapel',pic:'hbell',d:'Every card starts your next brew blessed',w:1,go:G=>{G.pray=1}},
 garden:{n:'Herb garden',pic:'can',d:'Pick one of three common cards, already level 3',w:.9,go:G=>{const l=shuf(ofR(G,CARD,0)).slice(0,3);G.gift={k:'herb',t:'Which one do you pick?',ids:l}}},
 // stops with a catch
 swamp:{n:'Sticky swamp',pic:'swamp',good:'12 coins from the mud',bad:'Targets are 60% higher tonight',w:1.1,hz:1,go:G=>{G.coins+=12;tonight(G,{q:.6});return'You wade out with 12 coins and very wet socks.'}},
 idol:{n:'Cursed idol',pic:'idol',good:G=>`Pick one of three ${ofR(G,TRK,2).length>2?'rare trinkets':'trinkets, uncommon or better'}`,bad:'Targets are doubled tonight',w:.3,hz:1,go:G=>{tonight(G,{q:1});gift(G,'trs','The idol grins. Pick a trinket',()=>2)}},
 altar:{n:'Candle altar',pic:'altar',good:G=>`Pick one of three ${ofR(G,RUNE,2).length>2?'rare runes':'runes, uncommon or better'}`,bad:'It costs a candle, unless it is your last',w:.3,hz:1,go:G=>{if(G.candles<2)return'The altar will not take your last candle.';G.candles--;gift(G,'runes','The altar takes a candle. Pick a rune',()=>2)}},
 thorns:{n:'Thorny path',pic:'thorns',bad:'You lose 4 coins on the way through',good:'Nothing here, but look where it leads',w:1,hz:1,go:G=>{const n=Math.min(4,G.coins);G.coins-=n;return n?`Ouch. The thorns took ${s_(n,'coin')}.`:'Ouch. At least you had no coins to lose.'}},
 gremlin:{n:'Gremlin nest',pic:'gremlin',good:'They leave 14 coins behind',bad:'They break one of your trinkets',w:0.9,hz:1,can:G=>G.tr.length>0,go:G=>{if(!G.tr.length){return'The gremlins find nothing to break, and sulk.'}const t=pick(G.tr);if(--t.n<1)G.tr.splice(G.tr.indexOf(t),1);G.coins+=14;return`Crunch. There goes a ${TRK[t.id].n}. You find 14 coins.`}},
 meadow:{n:'Sleepy meadow',pic:'meadow',good:'Relights a candle, or 10 coins if they are all lit',bad:'You oversleep: one lap fewer tonight',w:0.9,hz:1,go:G=>{tonight(G,{laps:-1});if(G.candles<(G.maxc||3)){G.candles++;return'A lovely nap. One of your candles is lit again.'}G.coins+=10;return'A lovely nap. You wake up with 10 coins in your pocket.'}},
 crows:{n:'Crow tree',pic:'raven',good:'Their nest has 12 coins in it',bad:'They steal a rune off one of your cards, at random',w:.8,hz:1,can:G=>runed(G).length>0,go:G=>{const l=runed(G);if(!l.length)return'The crows look you over. You have no runes on your cards, so they keep their coins.';const c=pick(l),r=c.rn.splice(Math.floor(RND()*c.rn.length),1)[0];G.coins+=12;return`Caw! They took the ${RUNE[r].n} off your ${CARD[c.id].n}. You find 12 coins in the nest.`}},
 woods:{n:'Dark woods',pic:'ivy',good:'9 coins somebody dropped',bad:'Your chain limit is 10 lower tonight',w:.9,hz:1,go:G=>{G.coins+=9;tonight(G,{limit:-10});return'You find 9 coins between the roots. Your chain limit is 10 lower tonight.'}},
 // trades: always something for something, and you can always say no
 pact:{n:'Candle pact',pic:'bcandle',good:G=>`Pick one of three ${ofR(G,TRK,2).length>2?'rare trinkets':'trinkets, uncommon or better'}`,bad:'It costs one of your candles, never your last',w:.55,td:1,can:G=>G.candles>1,go:G=>trade(G,'pact')},
 pawn:{n:'Pawn shop',pic:'scale',good:'You get one that is a rarity higher',bad:'Hand over one of your trinkets',w:.45,td:1,can:G=>pawnable(G).length>0,go:G=>trade(G,'pawn')},
 toll:{n:'Toll bridge',pic:'bridge',good:'Make any one of your cards stronger',bad:G=>`The toll is ${tollOf(G)} coins`,w:.8,td:1,go:G=>trade(G,'toll')},
 lender:{n:'Moneylender',pic:'purse',good:'12 coins, right now',bad:'Targets are 50% higher tonight',w:.9,td:1,go:G=>trade(G,'lender')},
 glass:{n:'Hourglass',pic:'calendar',good:'Pick one of three runes, uncommon or better',bad:'It costs a lap: one fewer in every brew tonight',w:.8,td:1,go:G=>trade(G,'glass')},
};
// Everyone who used to turn up at random has a home on the map
const HOME={merchant:'Sells a trinket and a card you can look at first',witch:'Can make a card stronger, or a lot stronger if you are lucky',rat:'Has something shiny to swap for coins',gambler:'Will bet you some or all of your coins',sage:'Gives you a rune, on a card he picks',ghost:'Can relight a candle for 8 coins, or bring you luck tonight',storm:'Two extra laps tonight, if you dare: targets go up too',taxman:'Wants money. You can pay, argue, or offer a drink',kitten:'Feed it and it may bring you a card',chest:'Probably treasure, possibly teeth',cook:'Trades one of your cards for a rare one',smith:'Raises your chain limit',rain:'Potions need fewer drops tonight, or 4 coins',necro:'Trades a rare Necro card for one of your candles, or buys a card from you',priest:'Can relight a candle, bless your cards tonight, or give you a Holy card',bard:'Pays you for the brews you have beaten, or adds a lap tonight'};
const homes=()=>{for(const k in HOME)STOP['v_'+k]??={n:VISIT[k].n,face:k,d:HOME[k],w:{witch:.35,smith:.4,sage:.45,merchant:.5,chest:.5}[k]||.75,vis:1,go:G=>visit(G,k)}};
const tollOf=G=>G.night>4?14:8,pawnable=G=>G.tr.filter(t=>TRK[t.id].c<2&&ofR(G,TRK,TRK[t.id].c+1).length);
const runed=G=>mine(G).filter(c=>c.rn.length),runesIn=G=>[...new Set([...mine(G).flatMap(c=>c.rn),...(G.pouch||[])])].filter(k=>k!=='tag'),trksUp=G=>G.tr.filter(t=>!(TRK[t.id].max&&t.n>=TRK[t.id].max)).map(t=>t.id);
// A twist changes one brew. Most stops have none.
const TWIST={
 grudge:{n:'Grudge match',d:()=>'The target is doubled. Beat it to pick one of three trinkets, uncommon or better',q:1,win:1,w:1},
 fest:{n:'Festival',d:f=>`${FAM[f]} cards are twice as strong`,good:1},
 drizzle:{n:'Drizzle',d:()=>'Potions need 2 fewer drops',need:-2,good:1},
 stars:{n:'Lucky stars',d:()=>'Every chance is 50% better',luck:.5,good:1},
 fog:{n:'Thick fog',d:()=>'Your chain limit is halved, but cards the ladle hits are twice as strong',lh:1,spark:2},
 gale:{n:'Strong wind',d:()=>'The ladle goes backwards, with one extra lap',rev:1,laps:1},
 rush:{n:'Rush hour',d:()=>'One lap fewer, but every lap pays double',laps:-1,lapx:2},
 long:{n:'Long evening',d:()=>'Two extra laps, but added mult is halved',laps:2,half:1},
 hush:{n:'Quiet night',d:()=>'Runes only work half the time, but the target is 40% lower',rp:.5,q:-.4},
 gold:{n:'Gold rush',d:()=>'Every 8 reactions pay a coin, up to 8. The target is 30% higher',gold:1,q:.3},
 steep:{n:'Steep climb',d:()=>'The target is 60% higher. Beat it for 9 extra coins',q:.6,pay:9},
 slow:{n:'Cold start',d:()=>'The first lap pays nothing, and the rest pay half as much again',slow:1},
 bless:{n:'Blessed night',d:()=>'Every card starts every lap blessed',allbl:1,good:1},
 risen:{n:'The dead walk',d:()=>'You start with 6 skeletons',sk0:6,good:1},
 frost:{n:'Hard frost',d:()=>'Cards can\'t activate each other, but every card is three times as strong',frz:1,spark:3},
 fumes:{n:'Bad air',d:()=>'You start with 20 poison, but potions need 2 more drops',po0:20,need:2},
 dark:{n:'Blackout',d:()=>'Trinkets only work half the time. Beat it for 9 extra coins',tp:.5,pay:9},
};
const PRIZE={runes:['Pick a rune','Pick one of three runes, uncommon or better'],trs:['Pick a trinket','Pick one of three trinkets, uncommon or better'],cards:['Pick a card','Pick one of three cards, uncommon or better'],coins:['12 coins','12 coins']};
// ids that share a rarity roll, without repeats
function gift(G,k,t,rr){const set=k==='runes'?RUNE:k==='trs'?TRK:CARD,ids=[];let g=0;while(ids.length<3&&g++<200){const p=ofR(G,set,rr(RND())).filter(i=>!ids.includes(i));if(p.length)ids.push(pick(p))}
 // not enough of that rarity unlocked yet: fill up with the next best
 for(const c of[1,0])while(ids.length<3){const p=ofR(G,set,c).filter(i=>!ids.includes(i));if(!p.length)break;ids.push(pick(p))}if(ids.length)G.gift={k,t,ids}}
// the stops that can relight a candle, and how often each is the one that turns up
const LIGHT={shrine:.45,meadow:.35,v_ghost:.12,v_priest:.15};
const MIX_={fr:.36,td:.17,hz:.3,vis:.17},kindOf=k=>(S=>S.hz?'hz':S.td?'td':S.vis?'vis':'fr')(STOP[k]);
function makeMap(G){dealCurse(G);const hot=G.heat||0;G.map={n:G.night,at:[],rows:seeded(G,'map'+G.night,()=>{const free=!G.daily&&!G.goal,heavy=['grudge','steep','dark'];
 const all_=[];
 // first what kind of stop it is, then which one. So how many there are of each kind doesn't change how often it turns up
 const pool_=(r,used,safe)=>Object.keys(STOP).filter(k=>{const S=STOP[k];return S.w&&!LIGHT[k]&&!used.includes(k)&&!(safe&&S.hz)&&!(S.vis&&all_.includes(k))&&!(k==='stall'&&r<2)&&!((k==='altar'||k==='pact')&&free&&G.candles<2)&&!(S.can&&k!=='pact'&&(!free||!S.can(G)))}),
  roll=(r,used,safe)=>{const MIX=hot?{...MIX_,hz:MIX_.hz*1.5}:MIX_,p=pool_(r,used,safe),K=Object.keys(MIX).filter(f=>p.some(k=>kindOf(k)===f)&&used.filter(k=>kindOf(k)===f).length<(f==='fr'?9:2));let x=RND()*K.reduce((a,f)=>a+MIX[f],0);const f=K.find(f=>(x-=MIX[f])<0)||K[0],q=p.filter(k=>kindOf(k)===f),wt=k=>STOP[k].w*(all_.includes(k)?.3:1);x=RND()*q.reduce((a,k)=>a+wt(k),0);const s=q.find(k=>(x-=wt(k))<0)||q[0];used.push(s);all_.push(s);return s};
 const stops=(r,N)=>{const used=[];return Array.from({length:N},()=>({s:roll(r,used)}))};
 const brews=(r,N)=>{const used=G.night===1&&r===2?heavy.slice():[];return Array.from({length:N},()=>{const n={w:1},x=RND(),p=Object.keys(TWIST).filter(k=>!used.includes(k));if(x<(hot>3?.9:.6)){n.t=x<.12&&!used.includes('grudge')?'grudge':pick(p.filter(k=>k!=='grudge'&&!(hot>3&&TWIST[k].good&&RND()<.7)));used.push(n.t);if(n.t==='fest'){const own=free?[...new Set(mine(G).map(c=>CARD[c.id].f).filter(f=>f!=='w'))]:[];n.f=pick(own.length&&RND()<.6?own:FAMS)}}return n})};
 // a boss that switches off a family only turns up if you play that family
 const fam=f=>!free||mine(G).some(c=>CARD[c.id].f===f),pool=shuf(Object.keys(BOSS).filter(k=>k!==G.boss&&(!BOSS[k].wk||fam(BOSS[k].wk))&&(!BOSS[k].own||fam(BOSS[k].own)))),pr=shuf(Object.keys(PRIZE));
 const last=G.night===NIGHTS?[{b:'final',p:pr[0]}]:Array.from({length:trk(G,'spyglass')&&!G.daily?3:2},(_,i)=>({b:pool[i],p:pr[i],b2:hot>6?pool[i+4]:undefined}));
 // Straight rows. A brew always forks in two, and after that every road stays its own road until the next brew, so picking one means something
 const H=ROAD.length,B=last.length,s0=RND()<.5?3:4,wide=ROAD.map((k,r)=>k==='boss'?B:k==='brew'?3:r?r===1&&s0===3&&RND()<.5?3:4:s0),lane={1:[2],2:[1,3],3:[0,2,4],4:[0,1.33,2.67,4]},
  join=(a,z)=>a===z?[...Array(a)].map((_,i)=>[i]):z===1?Array.from({length:a},()=>[0]):a===3&&z===4?[[0],[1,2],[3]]:z===3?[[0],[1],[1],[2]]:a===3?[[0],[0,1],[1]]:[[0],[0],[1],[1]],
  best={L:wide.map(w=>lane[w]),go:wide.slice(0,-1).map((w,r)=>ROAD[r]==='brew'?[[0,1],[1,2],[2,3]]:join(w,wide[r+1]))};
 const rows=ROAD.map((k,r)=>k==='boss'?last:k==='brew'?brews(r,3):stops(r,best.L[r].length));
 // four nights in five, exactly one stop can relight a candle. It takes the place of another stop, never the market
 if(RND()<.8){let x=RND();const k=Object.keys(LIGHT).find(k=>(x-=LIGHT[k])<0)||'shrine',at=shuf([1,3,4,6,7].flatMap(r=>rows[r].map((_,i)=>[r,i]))).filter(([r,i])=>rows[r][i].s!=='stall')[0];if(at)rows[at[0]][at[1]]={s:k}}
 // at every fork at least one road has no hazard on it, all the way to the next brew, and no road has two in a row. First try the same stops in another order, and only then take a hazard out
 [0,3,6].forEach(r=>{const W=r?best.go[r-1]:[[...rows[r].keys()]],hz=n=>STOP[n.s].hz,ok=()=>rows[r].every((n,i)=>!hz(n)||best.go[r][i].every(j=>!hz(rows[r+1][j])))&&W.every(c=>c.some(i=>!hz(rows[r][i])&&best.go[r][i].some(j=>!hz(rows[r+1][j]))));
  for(let q=0;!ok();q++){if(q<24){rows[r]=shuf([...rows[r]]);rows[r+1]=shuf([...rows[r+1]])}else{const R=rows[r].some(hz)&&RND()<.5||!rows[r+1].some(hz)?r:r+1,l=rows[R],n=pick(l.filter(hz));if(n.s==='meadow')n.s='shrine';else n.s=roll(R,l.map(o=>o.s),1)}}});
 // heat 1: turn a few more stops into hazards, as long as every fork still has a way round
 if(hot){let add=3;for(const[r,i]of shuf([0,1,3,4,6,7].flatMap(r=>rows[r].map((_,i)=>[r,i])))){if(!add)break;const was=rows[r][i].s,b=r-r%3;if(STOP[was].hz||LIGHT[was]||was==='stall')continue;const l=Object.keys(STOP).filter(k=>STOP[k].hz&&!LIGHT[k]&&!rows[r].some(n=>n.s===k)&&(k!=='altar'||!free||G.candles>1)&&!(STOP[k].can&&(!free||!STOP[k].can(G))));if(!l.length)continue;rows[r][i].s=pick(l);
  const hz=n=>STOP[n.s].hz,W=b?best.go[b-1]:[[...rows[b].keys()]];if(rows[b].every((n,i)=>!hz(n)||best.go[b][i].every(j=>!hz(rows[b+1][j])))&&W.every(c=>c.some(i=>!hz(rows[b][i])&&best.go[b][i].some(j=>!hz(rows[b+1][j])))))add--;else rows[r][i].s=was}}
 // heat 6: at one fork a night there is no way around a hazard
 if(hot>5){const r=pick([1,4,7]),l=shuf(Object.keys(STOP).filter(k=>STOP[k].hz&&k!=='meadow'&&(k!=='altar'||!free||G.candles>1)&&!(STOP[k].can&&(!free||!STOP[k].can(G)))));let z=0;rows[r].forEach((n,i)=>{if(!STOP[n.s].hz)rows[r][i]={s:l[z++%l.length]}})}
 best.L.forEach((a,r)=>a.forEach((c,i)=>{const o=rows[r][i],_=0;if(r<H-1)o.to=best.go[r][i];o.x=+(10+20*c).toFixed(1);o.y=0}));
 return rows})}}
// put someone who is already part way through a night on the right step
function standAt(G,brews){const m=G.map;m.at=[];let c=pick([...m.rows[0].keys()]);for(let r=0;r<=(brews?m.rows.flatMap((l,i)=>l[0].s?[]:[i])[brews-1]:-1);r++){m.at.push(c);c=m.rows[r].to?m.rows[r].to[0]:0;if(m.rows[r][m.at[r]].to)c=pick(m.rows[r][m.at[r]].to)}}
// which spots of the next row can be reached from here
const reach=(G,r=G.map.at.length)=>{const m=G.map;if(!m.rows[r])return[];const all=[...m.rows[r].keys()];return!r||trk(G,'boots')?all:m.rows[r-1][m.at[r-1]].to};
function travel(G,c){const m=G.map,r=m.at.length;if(!G.way||G.gift||G.ev||G.full||!reach(G).includes(c))return false;const n=m.rows[r][c],lap=G.tw?.lap;m.at.push(c);
 if(n.b){G.way=0;G.tw=null;if(n.b!=='final')G.boss=n.b;G.boss2=n.b2;G.prize=n.p;if(lap)G.nite={...(G.nite&&G.nite.n===G.night?G.nite:{}),n:G.night,laps:(nite(G,'laps')||0)+lap}}
 else if(n.w){G.way=0;G.tw=n.t||lap?{k:n.t,f:n.f,lap}:null}
 else{G.been=[...new Set([...(G.been||[]),n.s])];if(STOP[n.s].hz)G.roads=(G.roads||0)+1;const g=STOP[n.s].go;delete G.heard;if(g)seeded(G,`stop${G.night}.${r}.${c}`,()=>{const t=g(G);if(typeof t==='string')G.heard=t})}
 return true}
// take gift number i. Returns what to say.
function take(G,i){const g=G.gift,id=g&&g.ids[i];if(id==null||g.k==='trade'&&!tradeOk(G,id))return'';G.gift=null;if(g.k==='trade')return swap_(G,id);
 if(g.k==='forge'){const c=mine(G).find(c=>c.k===id),n=G.night>4?2:1;c.n+=n;return`Your ${CARD[c.id].n} is now level ${c.n}.`}
 if(g.k==='fam'){G.lean={f:id,n:3};if(!G.shop.picked)seeded(G,`lean${G.night}.${G.rd}`,()=>{G.shop.cards=some(G,CARD,trk(G,'net')?4:3)});return`${FAM[id]} it is.`}
 if(g.k==='copyr'){G.pouch=[...(G.pouch||[]),id];return`A second ${RUNE[id].n} is in your bag.`}
 // first the card, then which of its runes
 if(g.k==='pull'){const c=mine(G).find(c=>c.k===id),l=[...new Set(c.rn)];G.gift={k:'pull2',c:c.k,t:`Which rune comes off your ${CARD[c.id].n}?`,ids:l};return l.length>1?'':take(G,0)}
 if(g.k==='pull2'){const c=mine(G).find(c=>c.k===g.c);c.rn.splice(c.rn.indexOf(id),1);G.pouch=[...(G.pouch||[]),id];return`The ${RUNE[id].n} is off your ${CARD[c.id].n} and in your bag.`}
 if(g.k==='dig'){const t=(G.tomb||[]).filter(t=>t[0]===id).sort((a,b)=>b[1]-a[1])[0],n=(t?t[1]:1)+1;G.tomb=(G.tomb||[]).filter(q=>q!==t);const w=giveC(G,id,n-1);return`${CARD[id].n} is back at level ${n}. ${w}.`}
 if(g.k==='herb'){const w=giveC(G,id,2);return`You picked ${CARD[id].n}, level 3. ${w}.`}
 if(g.k==='polish'){giveT(G,id);return`Your ${TRK[id].n} is now level ${trk(G,id)}.`}
 if(g.k==='runes'){G.pouch=[...(G.pouch||[]),id];return`The ${RUNE[id].n} is in your bag.`}
 if(g.k==='trs'){giveT(G,id);return`The ${TRK[id].n} is on your shelf.`}
 return`You took ${CARD[id].n}. ${giveC(G,id)}.`}
/* ---------- Curses: from heat 2 every night brings one, and it lasts for the whole night ---------- */
const CURSE={luck:{n:'Bad luck',d:'Every chance is 25% lower',luck:-.25},damp:{n:'Damp runes',d:'Runes fail 1 time in 5',rp:.8},dust:{n:'Dusty shelf',d:'Trinkets fail 1 time in 5',tp:.8},leak:{n:'Leaky pot',d:'Potions need 1 more drop',need:1},
 heavy:{n:'Heavy ladle',d:'Your chain limit is 8 lower',lim:-8},cold:{n:'Cold pot',d:'The first lap scores nothing',l1:0},price:{n:'High prices',d:'Everything in the market costs 2 coins more',cost:2},dim:{n:'Dim light',d:'The last lap scores a quarter less',ll:.75}},
 cursesOf=G=>G.cu&&G.cu.n===G.night?G.cu.l:[],curseN=h=>h>9?3:h>7?2:h>1?1:0,
 dealCurse=G=>{const n=G.hard>1?Math.min(G.night<2?1:9,curseN(G.heat||0)):0;if(n)G.cu={n:G.night,l:seeded(G,'curse'+G.night,()=>shuf(Object.keys(CURSE)).slice(0,n))};else delete G.cu};
/* ---------- Heat: win a game to unlock a hotter one. Each level keeps everything before it. ---------- */
const HMAX=10;
const HOTS=['','More hazards on the map','Every night has a curse','Everything in the market costs 1 coin more','Most brews have a twist, and good ones are rare','You start with two candles, not three','Once a night, every road ahead has a hazard on it','Every boss has two rules','Two curses a night, after the first night','One lap fewer against every boss, from night 3','Three curses a night, after the first night, and the Moon King starts in his second phase'];
const RANK=['Rusty','Copper','Silver','Gold'],ROOM=[2,2,3,4];
// base: what the part always does, by rank. Rusty parts do nothing until you add modifiers.
const PART={
 lid:{n:'lid',k:'limit',base:[0,3,6,10]},rim:{n:'rim',k:'potion',base:[0,1,2,4]},belly:{n:'belly',k:'points',base:[0,40,80,150]},
 legs:{n:'legs',k:'coins',base:[0,1,2,4]},burner:{n:'burner',k:'mult',base:[0,3,6,10]},
};
// v: how much each modifier level is worth
const MOD={
 mult:{v:1,d:v=>`+${v} mult at the start of a brew`},points:{v:15,d:v=>`+${v} points at the start of a brew`},limit:{v:1,d:v=>`+${v} chain limit`},
 luck:{v:.02,d:v=>`Chances ${Math.round(v*100)}% better`},coins:{v:1,d:v=>`+${v} coins at the start of a run`},potion:{v:.5,d:v=>`+${v} mult from every potion`},
 over:{v:3,d:v=>`+${v} mult from every overbrew`},last:{v:.02,d:v=>`Last lap starts with ×${(1+v).toFixed(2)} mult`},
 e:{v:4,d:v=>`Ember cards give +${v} points`},t:{v:4,d:v=>`Tide cards give +${v} points`},r:{v:4,d:v=>`Root cards give +${v} points`},m:{v:4,d:v=>`Moon cards give +${v} points`},v:{v:4,d:v=>`Venom cards give +${v} points`},i:{v:4,d:v=>`Frost cards give +${v} points`},n:{v:4,d:v=>`Necro cards give +${v} points`},h:{v:4,d:v=>`Holy cards give +${v} points`},
};
const newMeta=()=>({v:1,xp:0,gl:10,pot:'iron',parts:Object.fromEntries(Object.keys(PART).map(k=>[k,{r:0,m:[null,null]}])),offer:null});
const gearOf=M=>{const g={};for(const k in PART){const p=M.parts[k];g[PART[k].k]=(g[PART[k].k]||0)+PART[k].base[p.r];for(const m of p.m)if(m)g[m.k]=+((g[m.k]||0)+MOD[m.k].v*m.l).toFixed(2)}return g};
const upCost=m=>3+2*m.l,fillCost=5,rollCost=p=>6+4*p.m.filter(m=>m&&m.pin).length,scrapV=p=>4+4*p.r,findCost=18,pickCost=30;
const rollMod=p=>{const have=p.m.filter(Boolean).map(m=>m.k);return{k:pick(Object.keys(MOD).filter(k=>!have.includes(k))),l:1+(RND()<.3)+(RND()<.1)}};
// A found part comes with some modifiers. One in four can take over the ones you already have.
function findPart(night,want){const k=want||pick(Object.keys(PART)),x=RND()*10+night,rk=x<6?1:x<12?2:3,p={r:rk,m:Array(ROOM[rk]).fill(null)};for(let i=0;i<rk;i++)p.m[i]=rollMod(p);return{k,p,keep:RND()<.25}}
function takePart(M){const o=M.offer;if(!o)return;if(o.keep){const old=M.parts[o.k].m.filter(Boolean),m=Array(ROOM[o.p.r]).fill(null);old.slice(0,m.length).forEach((x,i)=>m[i]=x);for(const x of o.p.m.filter(Boolean)){const j=m.indexOf(null);if(j>=0&&!m.some(y=>y&&y.k===x.k))m[j]=x}o.p.m=m}M.parts[o.k]=o.p;M.offer=null}
// Pay out what a run has earned since it was last paid. Returns what changed, for the end screen.
function payRun(M,G){const x=runXp(G),g=runGl(G),dx=x-(G.px||0),dg=g-(G.pg||0),a=levelOf(M.xp);if(dx<=0)return null;G.px=x;G.pg=g;M.xp+=dx;M.gl+=dg;const b=levelOf(M.xp);let bonus=0;for(let l=a.l+1;l<=b.l;l++)bonus+=l<PACKS.length?5:20;M.gl+=bonus;
 const items=[],pots=[];for(let l=a.l+1;l<=b.l;l++){items.push(...(PACKS[l]||[]));for(const k in POTS_)if(POTS_[k].l===l)pots.push(k)}
 if(!M.offer&&(G.done||0)>=3)M.offer=findPart(G.night);return{dx,dg:dg+bonus,from:a,to:b,items,pots}}
const NIGHTS=8,BIG=1e300,BASE=[3000,20000,4e5,8e6,5e8,1.6e12,2e17,3e22],BASE2=[3000,15000,2e5,1e6,1e7,8e7,1e9,1e10],OLD_=[1200,8000,75000,1.2e6,6e7,1.2e10,8e12,8e15];
// All chance goes through RND. In a daily brew it is reset from the date before each thing that is dealt, so everyone sees the same offers whatever they chose before.
let RND=Math.random;
const mul=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const seeded=(G,key,f)=>{if(!G.daily)return f();const old=RND;RND=mul(hashS(G.daily+'|'+key));try{return f()}finally{RND=old}};
const pick=a=>a[Math.floor(RND()*a.length)];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(RND()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// tonight's rules: the boss, a second boss when it is hot, and any twist on this brew
const both=(a,b)=>{const o={...a};for(const k in b)if(['n','d','good','w','win'].includes(k))continue;else o[k]=['laps','q','need','luck','pay'].includes(k)?(o[k]||0)+b[k]:k==='cap'?Math.min(o.cap||99,b.cap):k==='no'||k==='wk'?(o[k]||'')+b[k]:k==='rp'||k==='tp'?(o[k]??1)*b[k]:b[k];return o};
const twistOf=G=>G.tw&&G.tw.k&&G.rd<2?{...TWIST[G.tw.k],n:TWIST[G.tw.k].n,d:TWIST[G.tw.k].d(G.tw.f)}:null;
// tonight's curses go on top of whatever the brew already has. Chances to work multiply, everything else adds up
const rule=G=>{const R=rule0(G),L=cursesOf(G),b9=G.heat>8&&G.rd===2&&G.night>2&&!G.goal;if(!L.length&&!b9)return R;const o={...R};if(b9)o.laps=(o.laps||0)-1;for(const k of L){const c=CURSE[k];for(const f of['luck','need','lim','cost'])if(c[f])o[f]=(o[f]||0)+c[f];for(const f of['rp','tp'])if(c[f])o[f]=(o[f]??1)*c[f];if(c.l1===0)o.l1=0;if(c.ll)o.ll=c.ll}return o};
const rule0=G=>{if(G.rd<2){const t=twistOf(G),l=G.tw&&G.tw.lap;if(!t)return l?{laps:1}:{};if(G.tw.k==='fest')t.fest=G.tw.f;if(l)t.laps=(t.laps||0)+1;return t}
 const a=G.night===NIGHTS?FINAL:BOSS[G.boss],b=BOSS[G.boss2];return b&&b!==a?{...both(a,b),n:a.n,d:`${a.d}. Also, ${b.d[0].toLowerCase()+b.d.slice(1)}`}:a};
const nice=q=>{const m=10**Math.max(0,Math.floor(Math.log10(q))-1);return Math.round(q/m)*m};
// every heat makes the targets climb faster, gently at first and steeply by the end. The first night is never harder
const HEATUP=1.5,heatQ=G=>{const h=G.heat||0;if(G.hard>1)return h?HEATUP**(h*((Math.min(G.night,NIGHTS)-1)**2/14+Math.max(0,Math.min(G.night,20)-NIGHTS)/2)):1;return(h>0?1.5:1)*(h>2&&G.rd===2?2:1)*(h>7?1.3**(Math.min(G.night,20)-1):1)};
// after the Moon King every night is a bigger jump than the last: about 9 more zeros, then 14, 18, 22
const past=(k,B=BASE)=>Math.min(BIG,B[NIGHTS-1]*10**(7*k+2.2*k*k));
// a run that started before 4.4 finishes with the targets it started with
const before=G=>8**Math.min(5,Math.max(0,G.night-3))*(G.night<=NIGHTS?OLD_[G.night-1]:OLD_[NIGHTS-1]*6**(G.night-NIGHTS)*1.6**((G.night-NIGHTS)**2))*[1,1.7,1.7][G.rd];
const quota=G=>G.goal||Math.min(BIG,nice((G.hard?(B=>G.night<=NIGHTS?B[G.night-1]:past(G.night-NIGHTS,B))(G.hard>1?BASE2:BASE)*[1,1.8,2.2][G.rd]:before(G))*(G.pot==='moon'?3:1)*(1+nite(G,'q')+(rule(G).q||0))*heatQ(G)));
const trk=(G,id)=>G.tr.find(t=>t.id===id)?.n||0;
const power=c=>c.n*2**c.rn.filter(r=>r==='amp'||r==='heavy').length*3**c.rn.filter(r=>r==='shatter').length;
const lapsOf=G=>{const R=rule(G);// 3 laps to start with, and one more on nights 3, 5 and 7
 return Math.max(1,3+Math.min(3,Math.floor((G.night-1)/2))+(R.norune?0:runesOf(G,'spiral'))+(G.pot==='moon'?1:0)+nite(G,'laps')+(R.laps||0)+(R.notrk?0:trk(G,'glass'))+G.loop.reduce((a,c)=>a+(c&&c.id==='vine'?(R.norune?c.n:power(c)):0),0))};
const mk=(G,id)=>({k:G.uid++,id,n:1,rn:[]});
function newRun(M,daily,heat){const G={v:2,hard:2,daily:daily||undefined,seed:0,night:1,rd:0,boss:'',coins:5,candles:3,open:5,loop:Array(SLOTS).fill(null),tr:[],uid:1,phase:'build',roll:2,lastWin:null,last:null,best:0,most:0,pay:null};
 if(M){G.lvl=globalThis.document?.querySelector?.('meta[name=beta]')?null:levelOf(M.xp).l;G.pot=M.pot;G.gear=gearOf(M);G.coins+=Math.floor(G.gear.coins||0)+(M.pot==='gold'?8:0)}G.seed=seeded(G,'seed0',()=>RND()*2**31|0);if(heat){G.heat=heat;if(heat>4){G.candles=2;G.maxc=2}}
 newBoss(G);stock(G);G.bag=[null,null,null];makeMap(G);G.way=1;G.draft={lock:[0,0,0],left:1};hand(G);return G}
// Random, but always a hand that can score something and never one that wins the night by itself
const hand=G=>seeded(G,'hand'+G.draft.left,()=>hand0(G));
function hand0(G){const lock=G.draft.lock,keep=[0,1,2].map(i=>lock[i]&&G.loop[i]?G.loop[i].id:null),pool=c=>Object.keys(CARD).filter(k=>CARD[k].c===c&&open_(G,k)),was=G.loop.slice(0,3).map(c=>c?.id);let best=null,gap=1e9;
 for(let t=0;t<250;t++){const ids=[...keep];for(let i=0;i<3;i++)while(!ids[i]){const k=pick(pool(RND()<.75?0:1));if(!ids.includes(k)&&!was.includes(k))ids[i]=k}
  ids.forEach((id,i)=>G.loop[i]=mk(G,id));const s=run(G).score,d=s<700?700-s:s>3500?s-3500:0;if(d<gap){gap=d;best=ids}if(!d)break}
 best.forEach((id,i)=>G.loop[i]=mk(G,id))}
function newBoss(G){seeded(G,'boss'+G.night,()=>{let b;do b=pick(Object.keys(BOSS));while(b===G.boss);G.boss=b})}
// How long one chain can get. It grows by 5 a night, and items push it further.
const each=(G,id,f)=>G.loop.reduce((a,c)=>a+(c&&c.id===id?f(c):0),0),runesOf=(G,id)=>G.loop.reduce((a,c)=>a+(c?c.rn.filter(r=>r===id).length:0),0);
const nite=(G,k)=>G.nite&&G.nite.n===G.night&&G.nite[k]||0;
const gv=(G,k)=>G.gear&&G.gear[k]||0,needOf=G=>Math.max(3,FULL-(rule(G).notrk?0:trk(G,'kettle'))-(G.pot==='copper'?1:0)-nite(G,'need')+(rule(G).need||0));
const limitOf=G=>{const R=rule(G),cup=G.tr.find(t=>t.id==='cup'),pw=c=>R.norune?c.n:power(c);if(R.cap)return R.cap;
 return Math.max(4,Math.ceil((R.lh?.5:1)*Math.min(250,(R.lim||0)+CAP+5*(G.night-1)-(G.hard===1&&G.heat>4?10:0)+gv(G,'limit')+(G.pot==='clay'?15:0)+nite(G,'limit')+(G.lim||0)+each(G,'bubble',c=>8*pw(c))+(R.norune?0:5*runesOf(G,'boil'))+(R.notrk?0:10*trk(G,'vat')+(cup?cup.n*(10+(cup.v||0)):0)))))};
// Luck makes every chance better by a share: 0.2 turns 40% into 48%.
const luckOf=G=>{const R=rule(G),s=G.tr.find(t=>t.id==='shoe');return nite(G,'luck')+(R.luck||0)+gv(G,'luck')+(G.pot==='glass'?.3:0)+(R.notrk?0:.2*trk(G,'penny')+(s?s.n*(10+(s.v||0))/100:0))+each(G,'rabbit',c=>.15*(R.norune?c.n:power(c)))+(R.norune?0:.1*runesOf(G,'fate'))};
const ODDS={link:[0,.4,.7,.95],back:[0,.4,.7,.95],gild:[0,.25,.5,.75],soulr:[0,.3,.55,.8],againr:[0,.2,.35,.5]};
const oddsOf=(G,c,id)=>ODDS[id][Math.min(3,c.rn.filter(r=>r===id).length)]*(1+luckOf(G));
// Is tonight's rule switching this card off right now?
// the spaces bad moons can't touch: a card with an Iron rune, and an Aegis with the cards beside it
const phase0=G=>G.heat>9?1:0;
const moonSafe=G=>{const r=G.loop.map((c,i)=>c?i:-1).filter(i=>i>=0),n=r.length,s=new Set;r.forEach((i,k)=>{const c=G.loop[i];if(c.rn.includes('iron')&&!rule(G).norune)s.add(i);if(c.id==='aegis')[i,r[(k+1)%n],r[(k+n-1)%n]].forEach(j=>s.add(j))});return s};
const blocked=(G,i)=>{const R=rule(G),c=G.loop[i];return!!c&&!(!R.norune&&c.rn.includes('iron'))&&(!!(R.no&&R.no.includes(CARD[c.id].f))||!!(R.clog&&i===G.loop.findIndex(Boolean)))};
// the card straight across the pot from i, or the nearest one to it if that space is empty
// With an odd number of spaces two of them are equally far. Then it takes the one that sends something back across, so the pair always point at each other.
const across=(ring,i,n,back)=>{let b=null,bd=0;for(let k=1;k<n;k++){const j=(i+k)%n,d=Math.min(k,n-k);if(ring.includes(j)&&(d>bd||d===bd&&back&&back(j)&&!back(b))){b=j;bd=d}}return b},
 sendsBack=(G,nr)=>j=>G.loop[j].id==='bat'||!nr&&G.loop[j].rn.includes('bridge');
// runs that began before 4.17 keep the slower fade they started with
const FADE=3,fadeOf=G=>G.hard>1?FADE:5;
function run(G,fast){
 let sd=(G.seed||G.uid*7919)|0;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const R=rule(G),E=fast?{push(){},length:0}:[],ring=G.loop.map((c,i)=>c?i:-1).filter(i=>i>=0),rn=(i,id)=>R.norune||tl&&tl[i]==='m'?0:G.loop[i].rn.filter(r=>r===id).length;
 let tl=null,ph=phase0(G),tn=0;
 const T=R.notrk?[]:G.tr.map(t=>({D:TRK[t.id],t}));
 const cap=limitOf(G),luck=luckOf(G),step=R.notrk||!trk(G,'spoon')?CAP:Math.max(12,CAP-6*trk(G,'spoon')),om=(G.hard>1?1.5:2)+(R.notrk?0:trk(G,'spoon'));
 const need=needOf(G),fd=fadeOf(G),rk=()=>!(R.rp<1)||rnd()<R.rp,tk=()=>!(R.tp<1)||rnd()<R.tp,wk=i=>!!R.wk&&R.wk.includes(CARD[G.loop[i].id].f)&&!G.loop[i].rn.includes('iron')&&!guard.has(i);
 let gp=0,gm=0,pot=[],P=0,M=1,log=[],q=[],score=0;
 const x={G,ring,v:0,vmax:0,qt:0,heat:0,lapO:{},famL:{},turns:0,qs:0,lastQ:0,lastI:null,gave:null,sk:0,rl:0,sacs:0,dead:{},bl:{},holy:0,used:0,hal:{},
  // skeletons: at the end of every lap each one gives +8 points and +2 mult, and activates a card, starting from your first
  ev:[],who:null,  raise(n){const m=Math.min(R.sk??99,12*(1+(R.notrk?0:trk(G,'bcrown'))))-x.sk;n=Math.max(0,Math.min(n,m));if(!n)return;x.sk+=n;x.rl+=n;x.say(n===1?'Skeleton!':n+' skeletons!');for(const a of T)if(a.D.rise)for(let k=0;k<n;k++)a.D.rise(x,a.t.n)},
  // a sacrificed card does nothing for the rest of the brew. The last one standing is safe
  sac(j,by){if(j==null||x.dead[j]||ring.filter(i=>!x.dead[i]).length<2)return 0;x.dead[j]=1;x.ev.push({k:'sac',i:j,by});x.sacs++;x.say(CARD[G.loop[j].id].n+' is gone');for(const i of ring){const H=CARD[G.loop[i].id].sac;if(H&&!off(i)&&!x.dead[i])H(x,i,pw(i))}for(const a of T)if(a.D.sac)a.D.sac(x,a.t.n);return 1},
  ndead:()=>Object.keys(x.dead).length,back(n){const l=Object.keys(x.dead).map(Number);x.dead={};if(l.length)x.say('They rise!');for(const j of l)for(let k=0;k<n;k++)x.go(j)},
  // blessings: up to 3 wait on a card, and each makes it twice as strong once
  bless(j,n){if(j==null||x.dead[j]||R.nobl&&x.lap<3)return;const b=Math.min(3,(x.bl[j]||0)+n);if(b===(x.bl[j]||0))return;x.bl[j]=b;x.ev.push({k:'bls',i:j,by:x.who,n:b});x.say('Blessed');for(const a of T)if(a.D.blessed)a.D.blessed(x,a.t.n)},
  spend(j,n){n=Math.min(n,x.bl[j]||0);if(n<1)return;x.bl[j]-=n;for(let k=0;k<n;k++){x.used++;for(const i of ring){const H=CARD[G.loop[i].id].used;if(H&&!off(i)&&!x.dead[i])H(x,i,pw(i))}for(const a of T)if(a.D.used)a.D.used(x,a.t.n)}},
  smite(j){const n=j==null?0:x.bl[j]||0;if(n){x.ev.push({k:'smt',i:x.who??j,from:j,n});x.spend(j,n)}return n},
  dep:0,boost:0,lapDep:0,sets:0,mulS:1,by:{},hit:{},
  po(n){if(n){x.v=Math.min(1e9,x.v+n);x.vmax=Math.max(x.vmax,x.v);log.push(['v',n])}},draw:n=>Math.floor(rnd()*n),get P(){return P},more:0,full:0,cut:0,mile:0,
  // how many times a chance comes up. Past 100% it is certain, and the rest can hit twice.
  roll(p,quiet){p*=1+luck;let n=Math.floor(p);if(rnd()<p-n)n++;if(!n&&!quiet)for(const a of T)if(a.D.miss)a.D.miss(x,a.t.n);return Math.min(3,n)},made:{},potions:0,cnt:{},lapCnt:{},grow:{},sprout:{},runes:R.norune?0:G.loop.reduce((a,c)=>a+(c?c.rn.length:0),0),get M(){return M},once:{},lap:0,laps:lapsOf(G),lapN:0,n:0,chain:0,coin:0,was:'',overs:0,longest:0,
  pt(v){if(v){if(R.halfp)v=Math.ceil(v/2);gp+=v;P=Math.min(BIG,P+v);log.push(['p',v])}},mu(v){if(v){if(R.half)v/=2;gm+=v;M=Math.min(BIG,M+v);log.push(['m',v])}},tp(v){v=x.fade(v);P=Math.min(BIG,Math.floor(P*v));log.push(['y',+v.toFixed(2)])},beside:(a,b)=>a!==b&&(x.prev(a)===b||x.next(a)===b),
  opp:i=>across(ring,i,G.open,sendsBack(G,R.norune)),
  // a x bonus is at full strength the first FADE times it activates in a brew, then slowly fades. Every card, rune and trinket keeps its own count
  src:'',tmN:{},fade(v){if(v<=1)return v;const n=x.tmN[x.src]=(x.tmN[x.src]||0)+1;return n<=fd?v:1+(v-1)*fd/n},
  tm(v){v=x.fade(v);M=Math.min(BIG,M*v);if(v>1&&v<1.005)return;log.push(['x',+v.toFixed(2)])},say(t){log.push([t,1])},
  go(j){if(j!=null)q.push(j)},
  next:i=>ring.length>1?ring[(ring.indexOf(i)+1)%ring.length]:null,prev:i=>ring.length>1?ring[(ring.indexOf(i)-1+ring.length)%ring.length]:null,
  is:(i,f)=>{const F=CARD[G.loop[i].id].f;return F===f||F==='w'||rn(i,'wild')>0},all:f=>ring.filter(i=>x.is(i,f))};
 const put=o=>{if(log.length||(o.k!=='trk'&&o.k!=='aura'))E.push({...o,log,P,M,V:x.v});log=[];mark()};
 // tells the screen who is blessed, who is silent and how many skeletons there are
 const mark=()=>{if(fast){x.ev.length=0;return}for(const e of x.ev.splice(0))E.push({...e,log:[],P,M});const g=x.sk+'|'+Object.keys(x.dead)+'|'+Object.entries(x.bl);if(g===(x.sig??'0||'))return;x.sig=g;E.push({k:'st',sk:x.sk,d:Object.keys(x.dead).map(Number),b:{...x.bl},log:[],P,M})};
 function drip(f,n){if(R.nopot)return;while(n-->0&&x.potions<400){pot.push(f);if(pot.length>=need){
   const c={e:0,t:0,r:0,m:0,v:0,i:0,n:0,h:0};pot.forEach(k=>k!=='w'&&c[k]++);const w=pot.length-FAMS.reduce((a,k)=>a+c[k],0),top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
   const t=c[top]&&(c[top]+w)*2>=need?top:'w',plus=R.notrk?0:trk(G,'recipe');pot=[];x.potions++;
   for(const y of t==='w'&&!R.notrk&&trk(G,'label')?['w','e','t','m']:[t]){const K=(x.made[y]=(x.made[y]||0)+1)+plus;x.src='p'+y;POT[y].fx(x,K);if(y===t)x.mu(gv(G,'potion'));put({k:'pot',t:y,K})}
   for(const a of T)tr('pot',a)}}}
 const guard=new Set(ring.filter(i=>G.loop[i].id==='aegis').flatMap(i=>[i,x.prev(i),x.next(i)])),mitt=new Set(ring.filter(i=>G.loop[i].id==='mitten').flatMap(i=>[x.prev(i),x.next(i)])),halo=ring.some(i=>G.loop[i].id==='halo'),cursed=new Set(ring.filter(i=>G.loop[i].id==='cdoll').map(i=>x.opp(i))),robe=R.notrk?0:trk(G,'choirr'),calm=ring.reduce((a,i)=>a+(CARD[G.loop[i].id].calm?G.loop[i].n:0),0);
 // the Moon King: the moons over the spaces this lap. An Iron rune or an Aegis keeps the bad ones off
 const safe=R.ring?moonSafe(G):0,moons=()=>{if(R.ring)tl=moonsOf(G,ph,tn).map((m,i)=>m&&MOONS[m].bad&&safe.has(i)?null:m)},mx=i=>tl?tl[i]==='h'?.5:tl[i]==='f'?2:1:1;
 const off=i=>!rn(i,'iron')&&!guard.has(i)&&(tl&&tl[i]==='d'||(R.no&&R.no.includes(CARD[G.loop[i].id].f))||(R.clog&&i===ring[0])),
  own=ring.map(i=>CARD[G.loop[i].id].f),pwr={};for(const i of ring)pwr[i]=(R.norune?G.loop[i].n:power(G.loop[i]))*(rn(i,'lone')&&own.filter(f=>f===CARD[G.loop[i].id].f).length===1?2**rn(i,'lone'):1)*(R.fest&&x.is(i,R.fest)?2:1)*(wk(i)?.5:1);
 const pw=i=>tl&&tl[i]==='m'?G.loop[i].n:pwr[i];moons();
 const tr=(k,a,...z)=>{if(a.D[k]&&tk()){x.src='t'+a.t.id;a.D[k](x,a.t.n,...z);put({k:'trk',id:a.t.id})}};
 const full=()=>{if(!x.full){x.full=1;x.cut++;E.push({k:'full',log:[],P,M})}};
 function fire(i,dep,from){
  if(x.chain>=cap||x.n>=6000){full();return}
  const c=G.loop[i],D=CARD[c.id];if(dep&&(R.frz||rn(i,'heavy')||mitt.has(i)&&from!==i))return;if(x.dead[i]){put({k:'fizz',i});return}
  if(off(i)){const u=R.notrk?0:trk(G,'umbrella');if(u)x.mu(3*u);put({k:'fizz',i});return}
  if(R.lapcap&&x.lapN>=R.lapcap){if(!x.shh){x.shh=1;put({k:'fizz',i})}return}
  if(dep){x.sets++;x.lapDep++;x.hit[c.k]=1}
  x.chain++;x.n++;x.lapN++;x.cnt[c.k]=(x.cnt[c.k]||0)+1;x.lapCnt[c.k]=(x.lapCnt[c.k]||0)+1;x.longest=Math.max(x.longest,x.chain);
  const old=q;q=[];x.more=0;
  x.heat=D.f==='e'||x.is(i,'e')?x.heat+1:0;x.famL[D.f]=(x.famL[D.f]||0)+1;x.holy=x.bl[i]>0?1:0;if(wk(i)&&!R.notrk&&trk(G,'umbrella'))x.mu(3*trk(G,'umbrella'));gp=gm=0;x.who=i;x.dep=dep;x.src='c'+c.k;
  const bs=x.holy?2+robe:1;D.fx(x,i,pw(i)*(cursed.has(i)?.5:1)*mx(i)*bs*(dep?1:x.mulS*(R.spark||1)),c);
  if(x.holy){x.src='b'+c.k;if(halo&&!x.hal[i])x.hal[i]=1;else{x.hal[i]=0;x.spend(i,1)}if(rn(i,'smiter'))x.mu(12*rn(i,'smiter'))}
  if(D.f!=='w'||c.id!=='parrot')x.gave=[gp,gm];x.lastI=i;
  if(D.f!=='w')x.pt(gv(G,D.f));
  const one=x.lapCnt[c.k]===1;
  if(!R.norune&&!(tl&&tl[i]==='m'))for(const r of c.rn){if(!rk())continue;x.src=r+c.k;if(r==='edge')x.mu(1);if(r==='weight')x.pt(10);if(r==='wild')x.pt(5);if(r==='crown')x.tm(1.08);if(r==='sol')x.tp(1.08);if(r==='surge'&&one)x.mu(4);if(r==='deep')x.pt(2*x.lapN);if(r==='iron')x.pt(6);if(r==='tower')x.mu(c.n);if(r==='venomr')x.po(1);if(r==='late')x.pt(7*x.lap);if(r==='greed')x.mu(Math.floor(G.coins/4));
   if(r==='flame')x.mu(x.heat);if(r==='wave')x.pt(4*x.chain);if(r==='opener'&&x.lap===1)x.pt(30);if(r==='stackr')x.pt(5*c.n);if(r==='hushr'&&!dep)x.pt(18);if(r==='boner')x.mu(x.sk);if(r==='vow')x.mu(G.candles);if(r==='toxic')x.po(1+Math.floor(x.v/15));if(r==='blood')x.mu(3*Math.max(0,3-G.candles));
   if(r==='pairr'){const j=x.next(i);if(j!=null&&x.is(j,D.f))x.mu(4)}if(r==='patchr'){const a=x.prev(i),b=x.next(i);if(a!=null&&a!==b&&CARD[G.loop[a].id].f!==CARD[G.loop[b].id].f)x.pt(30)}if(r==='finale'&&x.lap===x.laps&&!x.once['f'+c.k]){x.once['f'+c.k]=1;x.tm(1.4**rn(i,'finale'))}
   if(r==='bridge'&&one)x.go(x.opp(i));if(r==='kin'&&one)x.all(D.f==='w'?'e':D.f).forEach(j=>j!==i&&x.go(j));if(r==='sprout'){x.sprout[c.k]=(x.sprout[c.k]||0)+1;x.pt((c.g||0)+x.sprout[c.k])}
   }
  if(!R.norune&&!(tl&&tl[i]==='m')){const w=(id,f)=>{const k=rn(i,id);if(k&&rk()){const h=x.roll(ODDS[id][Math.min(3,k)]);if(h){x.say({link:'Link!',back:'Back!',againr:'Encore!',soulr:'Dig!'}[id]||'Lucky!');for(let z=0;z<h;z++)f()}}};w('soulr',()=>x.raise(1));w('againr',()=>x.go(i));w('link',()=>x.go(x.next(i)));w('back',()=>x.go(x.prev(i)));w('gild',()=>{x.src='g'+c.k;x.tm(1.2)})}
  if(R.gold&&x.n%8===0&&x.n<=64){x.coin++;x.say('coin')}
  put({k:'card',i,dep,from,ch:x.chain});
  for(const j of ring){const H=CARD[G.loop[j].id].hear;if(H&&!off(j)&&!x.dead[j]){x.src='h'+G.loop[j].k;H(x,j,pw(j),i,dep);put({k:'aura',i:j})}
   const b=rn(j,'beacon');if(b&&x.beside(j,i)&&!off(j)){x.pt(8*b);put({k:'aura',i:j})}}
  for(const a of T)tr('on',a,i,dep);
  {const n=Math.min(12,1+x.more+rn(i,'drip'));E.push({k:'drip',i,f:D.f,n,d:[...pot,...Array(n).fill(D.f)].slice(0,need).join(''),log:[],P,M});drip(D.f,n)}
  x.was=D.f;
  // every 30 reactions in one chain boils over, once per lap for each mark
  if(!R.cap&&x.chain%step===0&&x.chain/step>x.mile){x.mile=x.chain/step;x.overs++;x.src='over';x.tm(om);if(!R.notrk&&x.overs<=trk(G,'windup')){x.laps++;x.say('+1 lap')}x.mu(gv(G,'over'));put({k:'over',m:x.mile});for(const a of T)tr('over',a)}
  const mine=q;q=old;for(const j of mine){if(x.chain>=cap){full();break}fire(j,dep+1,i)}}
 const burst=list=>{for(const j of list){x.chain=0;x.full=0;fire(j,0)}};
 x.mu(gv(G,'mult')+(G.pot==='iron'?3:0));x.pt(gv(G,'points'));if(log.length)E.push({k:'gear',log,P,M});log=[];
 const order=R.rev?[...ring].reverse():ring;
 for(const a of T)if(!a.D.late)tr('start',a,a.t);for(const a of T)if(a.D.late)tr('start',a,a.t);
 if(R.po0)x.po(R.po0);if(R.sk0)x.raise(R.sk0);if(G.pray||nite(G,'pray'))ring.forEach(j=>x.bless(j,1));if(log.length)E.push({k:'gear',log,P,M,V:x.v});log=[];
 for(const j of ring){const H=CARD[G.loop[j].id].born;if(H&&!off(j)){x.src='n'+G.loop[j].k;H(x,j,pw(j));put({k:'aura',i:j})}}
 for(x.lap=1;x.lap<=x.laps;x.lap++){x.lapN=0;x.lapCnt={};x.mile=0;x.wild=0;x.lapDep=0;x.lapQt=0;x.hit={};x.shh=0;x.lapO={};x.famL={};x.rl=0;let loud=0;if(x.lap===x.laps&&gv(G,'last')){x.tm(1+gv(G,'last'));E.push({k:'gear',log,P,M});log=[]}E.push({k:'lap',lap:x.lap,laps:x.laps,log:[],P,M});if(R.ring){moons();E.push({k:'moon',ph,tn,t:moonsOf(G,ph,tn),log:[],P,M})}
  for(const a of T)if(a.D.lap){x.src='t'+a.t.id;q=[];a.D.lap(x,a.t.n,a.t);put({k:'trk',id:a.t.id});const l=q;q=[];burst(ring.length?l:[])}
  for(const i of ring)if(R.allbl||rn(i,'blessr')){x.bless(i,Math.max(R.allbl?1:0,rn(i,'blessr')));put({k:'aura',i})}
  for(const j of ring){const H=CARD[G.loop[j].id].dawn;if(H&&!off(j)&&!x.dead[j]){q=[];x.src='d'+G.loop[j].k;H(x,j,pw(j));put({k:'aura',i:j});const l=q;q=[];burst(l)}}
  for(const i of ring)for(let k=0;k<rn(i,'wake');k++)burst([i]);
  for(const[at,i]of order.entries()){E.push({k:'spark',i,log:[],P,M});x.turns++;for(const a of T)if(a.D.turn)a.D.turn(x,a.t.n,a.t,at);const n0=x.n,k=1+Array(rn(i,'echo')).fill().filter(rk).length+(x.lap===x.laps&&rn(i,'dusk')&&rk()?2*rn(i,'dusk'):0);x.mulS=1+x.boost;x.boost=0;burst(Array(k).fill(i));x.mulS=1;
   // a quiet turn: the spark lit its card and no more than one other activated
   x.lastQ=0;if(x.n-n0<=k+1||loud++<calm){x.qt++;x.lapQt++;x.qs++;x.lastQ=1;if(rn(i,'chill')){x.mu(8*rn(i,'chill'));put({k:'aura',i})}for(const j of ring){const H=CARD[G.loop[j].id].quiet;if(H&&!off(j)&&!x.dead[j]){x.src='q'+G.loop[j].k;H(x,j,pw(j));put({k:'aura',i:j})}}for(const a of T)tr('quiet',a)}else x.qs=0}
  for(const i of ring)if(rn(i,'magnet')&&!off(i)&&!x.hit[G.loop[i].k])burst(Array(rn(i,'magnet')).fill(i));
  if(x.lap===x.laps)for(const w of ring)if(G.loop[w].id==='whirl'&&!off(w))for(let k=0;k<pw(w);k++)for(const i of [...ring].reverse()){E.push({k:'spark',i,log:[],P,M});burst([i])}
  for(const j of ring){const H=CARD[G.loop[j].id].end;if(H&&!off(j)&&!x.dead[j]){q=[];x.src='e'+G.loop[j].k;H(x,j,pw(j));const l=q;q=[];burst(l)}}
  // every skeleton activates one card, going round from the first
  if(x.sk){const l=ring.filter(j=>!x.dead[j]);if(l.length){x.say(x.sk===1?'A skeleton digs':x.sk+' skeletons dig');put({k:'aura',i:l[0]});for(let z=0;z<x.sk;z++){x.pt(8);x.mu(2);burst([l[z%l.length]])}}}
  if(x.v>0){const b=1+ring.reduce((a,j)=>a+(CARD[G.loop[j].id].bite&&!off(j)?pw(j):0),0);x.mu(x.v*b);put({k:'venom',n:x.v,b});for(const a of T)if(a.D.bite)for(let z=0;z<Math.min(20,b);z++)tr('bite',a)}
  for(const a of T){q=[];tr('end',a);const l=q;q=[];burst(l)}
  let got=Math.min(BIG,Math.floor(P*M*(R.lapx||1)*(R.slow?x.lap===1?0:1.5:1)*(R.lasthalf&&x.lap===x.laps?.5:1)*(R.l1===0&&x.lap===1&&x.laps>1?0:1)*(R.ll&&x.lap===x.laps?R.ll:1)));
  // one lap can only break one of the Moon King's phases, so nobody skips the fight
  if(R.ring&&ph<2)got=Math.min(got,Math.max(0,Math.ceil(quota(G)*PHASE[ph].cut)-score));score=Math.min(BIG,score+got);E.push({k:'end',got,score,log:[],P,M});if(R.ring){tn++;if(ph<2&&x.lap<x.laps&&score>=quota(G)*PHASE[ph].cut){ph++;tn=0;E.push({k:'phase',ph,log:[],P,M})}}}
 if(!R.norune)ring.forEach(i=>x.coin+=rn(i,'coin'));
 return{E,score,ph,n:x.n,coin:x.coin,grow:x.grow,sprout:x.sprout,made:x.made,potions:x.potions,need,cap,om,step,cut:x.cut,overs:x.overs,longest:x.longest,laps:x.laps,poison:x.vmax,quiet:x.qt,sets:x.sets,cnt:x.cnt,pv:x.v,skel:x.sk,used:x.used,sacs:x.sacs}}
/* ---------- Visitors: between nights someone may knock. t: what they say, o: choices. can() greys one out, go() does it and returns what happened. ---------- */
const spot=G=>[...Array(G.open).keys()].find(i=>!G.loop[i]),mine=G=>[...G.loop,...(G.bag||[])].filter(Boolean),ofR=(G,S,c)=>Object.keys(S).filter(k=>S[k].c===c&&open_(G,k)&&!(S[k].max&&trk(G,k)>=S[k].max));
const giveT=(G,id)=>{const t=G.tr.find(t=>t.id===id);if(t&&TRK[id].max&&t.n>=TRK[id].max)return;t?t.n++:G.tr.push({id,n:1})};
const giveC=(G,id,x=0)=>{const own=mine(G).find(c=>c.id===id);if(own){own.n+=1+x;return'It stacked on yours'}const nw=()=>{const c=mk(G,id);c.n=1+x;return c},i=spot(G);if(i!=null){G.loop[i]=nw();return'It is in your loop'}const j=G.bag.indexOf(null);if(j>=0){G.bag[j]=nw();return'It is in your bag'}G.full={id,n:1+x};return'You had to make room for it'},
 noRoom=(G,id)=>spot(G)==null&&!G.bag.includes(null)&&!mine(G).some(c=>c.id===id);
// The trades. Every choice is a little note of what it is: w which trade, p what you get, a or c what you give
const some3=l=>shuf([...l]).slice(0,3),upTo=(G,S)=>{const l=some3(ofR(G,S,2));return l.length>2?l:[...l,...some3(ofR(G,S,1))].slice(0,3)},
 TRADE={
 pact:['One of your candles for one of these, or nothing at all.',G=>upTo(G,TRK).map(p=>({w:'pact',p}))],
 pawn:['Hand over one of yours and get something a rarity higher, or keep what you have.',G=>{const got=[];return some3(pawnable(G)).map(t=>{const l=ofR(G,TRK,TRK[t.id].c+1),q=l.filter(k=>!got.includes(k)),p=pick(q.length?q:l);got.push(p);return{w:'pawn',a:t.id,p}})}],
 toll:['Pay the toll to make one of your cards stronger, or take the long way round for free.',G=>mine(G).map(c=>({w:'toll',c:c.k,$:tollOf(G)}))],
 lender:['12 coins right now, and a harder night. Or nothing at all.',()=>[{w:'lender'}]],
 glass:['One lap of your time for one of these runes, or nothing at all.',G=>{const a=[];for(const c of[0,1,2]){const l=ofR(G,RUNE,RND()<.85?1:2).filter(k=>!a.includes(k)),q=l.length?l:[...ofR(G,RUNE,1),...ofR(G,RUNE,2)].filter(k=>!a.includes(k));if(q.length)a.push(pick(q))}return a.map(p=>({w:'glass',p}))}]},
 trade=(G,k)=>{G.gift={k:'trade',t:TRADE[k][0],ids:[{no:1},...TRADE[k][1](G)]}},
 // is it still there, and can you pay for it
 tradeHas=(G,x)=>x.w==='toll'?mine(G).some(c=>c.k===x.c):x.w==='pawn'?trk(G,x.a)>0:true,tradeOk=(G,x)=>tradeHas(G,x)&&(x.w==='toll'?G.coins>=x.$:x.w==='pact'?G.candles>1:true);
function swap_(G,x){if(x.no)return'You say no and walk on. Nothing changes.';
 if(x.w==='pact'){G.candles--;giveT(G,x.p);return`You gave a candle. The ${TRK[x.p].n} is on your shelf.`}
 if(x.w==='pawn'){const t=G.tr.find(t=>t.id===x.a);if(--t.n<1)G.tr.splice(G.tr.indexOf(t),1);giveT(G,x.p);return`You gave your ${TRK[x.a].n}. The ${TRK[x.p].n} is on your shelf.`}
 if(x.w==='toll'){const c=mine(G).find(c=>c.k===x.c);G.coins-=x.$;c.n++;return`You paid ${x.$} coins. Your ${CARD[c.id].n} is now level ${c.n}.`}
 if(x.w==='lender'){G.coins+=12;tonight(G,{q:.5});return'You got 12 coins. Targets are 50% higher tonight.'}
 tonight(G,{laps:-1});G.pouch=[...(G.pouch||[]),x.p];return`The ${RUNE[x.p].n} is in your bag. Your brews have one lap fewer tonight.`}
const VISIT={
 merchant:{n:'A traveling merchant',t:'Finest goods, barely cursed! One night only, my friend.',set:G=>({a:pick(ofR(G,TRK,2).length?ofR(G,TRK,2):ofR(G,TRK,1)),b:pick(ofR(G,CARD,2))}),
  o:[{l:(G,d)=>`Buy the ${TRK[d.a].n} for 8 coins`,s:(G,d)=>TRK[d.a].d(trk(G,d.a)+1),pic:d=>d.a,can:G=>G.coins>=8,go:(G,d)=>{G.coins-=8;giveT(G,d.a);return`The ${TRK[d.a].n} is on your shelf.`}},
     {l:(G,d)=>`Buy the ${CARD[d.b].n} card for 7 coins`,s:(G,d)=>CARD[d.b].d(1),pic:d=>d.b,can:G=>G.coins>=7,go:(G,d)=>{G.coins-=7;return`You bought ${CARD[d.b].n}. ${giveC(G,d.b)}.`}},
     {l:()=>'Just looking',s:()=>'Keep your coins',go:()=>'"Your loss!" He is gone before you blink.'}]},
 witch:{n:'A wandering witch',t:'I can make one of your cards stronger. It might tickle.',set:G=>({i:pick(mine(G)).k}),
  o:[{l:(G,d)=>`Let her work on your ${CARD[mine(G).find(c=>c.k===d.i)?.id||'frog'].n}`,s:()=>'It goes up a level',up:1,go:(G,d)=>{const c=mine(G).find(c=>c.k===d.i)||mine(G)[0];c.n++;return`Your ${CARD[c.id].n} is now level ${c.n}.`}},
     {l:()=>'Ask her to try harder',s:()=>'Half the time it goes up three levels. The other half, nothing',up:3,go:(G,d)=>{const c=mine(G).find(c=>c.k===d.i)||mine(G)[0];if(RND()<.5){c.n+=3;return`It worked! Your ${CARD[c.id].n} is now level ${c.n}.`}return'There was a loud pop, a funny smell, and nothing else.'}}]},
 rat:{n:'A very large rat',t:'Squeak. (It would like to come in. It has brought something shiny.)',set:G=>({a:pick(ofR(G,TRK,0))}),
  o:[{l:(G,d)=>`Swap 3 coins of cheese for its ${TRK[d.a].n}`,s:(G,d)=>TRK[d.a].d(trk(G,d.a)+1),pic:d=>d.a,can:G=>G.coins>=3,go:(G,d)=>{G.coins-=3;giveT(G,d.a);return`The ${TRK[d.a].n} is yours. The rat looks smug.`}},
     {l:()=>'Shoo it away',s:()=>'It drops 2 coins as it runs',go:G=>{G.coins+=2;return'You found 2 coins on the floor.'}}]},
 gambler:{n:'A masked gambler',t:'Heads you win, tails I do. What could be fairer?',set:()=>({}),
  o:[{l:G=>`Bet half your coins (${Math.floor(G.coins/2)})`,s:()=>'Half the time you win that much, half the time you lose it',can:G=>G.coins>=2,go:G=>{const b=Math.floor(G.coins/2);if(RND()<.5){G.coins+=b;return`Heads! You win ${b} coins.`}G.coins-=b;return`Tails. You lose ${b} coins.`}},
     {l:G=>`Bet it all (${G.coins})`,s:()=>'One time in three, you triple it',can:G=>G.coins>=2,go:G=>{if(RND()<1/3){const b=G.coins*2;G.coins+=b;return`Unbelievable. You win ${b} coins!`}G.coins=0;return'The gambler tips their hat and leaves with everything.'}},
     {l:()=>'Walk away',s:()=>'The only sure thing',go:()=>'"Smart," they say. You can hear the grin.'}]},
 sage:{n:'An old alchemist',t:'I carved these runes in my youth. My eyes are gone now. Would you carry one for me?',set:G=>({a:pick(ofR(G,RUNE,1)),b:pick(ofR(G,RUNE,2))}),
  o:['a','b'].map(k=>({l:(G,d)=>`Take the ${RUNE[d[k]].n}`+(k==='b'?' for 6 coins':''),s:(G,d)=>RUNE[d[k]].d+'. He picks the card',pic:d=>d[k],can:G=>mine(G).some(c=>c.rn.length<3)&&(k==='a'||G.coins>=6),go:(G,d)=>{if(k==='b')G.coins-=6;const c=pick(mine(G).filter(c=>c.rn.length<3));c.rn.push(d[k]);return`He pressed the ${RUNE[d[k]].n} into your ${CARD[c.id].n}.`}})).concat([{l:()=>'Politely decline',s:()=>'He gives you 2 coins for your time',go:G=>{G.coins+=2;return'You have 2 more coins.'}}])},
 ghost:{n:'A cold little ghost',t:'Your candles are so pretty. May I sit by them a while?',set:()=>({}),
  o:[{l:()=>'Let it stay for 8 coins of candle wax',s:G=>G.candles<3?'Relights one of your candles':'All your candles are lit, so nothing to relight',can:G=>G.candles<3&&G.coins>=8,go:G=>{G.coins-=8;G.candles++;return'One of your candles flickers back to life.'}},
     {l:()=>'Ask it to haunt the pot tonight',s:()=>'Every chance is 40% better for one night',go:G=>{tonight(G,{luck:.4});return'The pot giggles. Luck is on your side tonight.'}}]},
 storm:{n:'A storm at the window',t:'KRAKOOM. The lightning wants in, and it sounds impatient.',set:()=>({}),
  o:[{l:()=>'Open the window',s:()=>'Two extra laps tonight, but targets are 60% higher',go:G=>{tonight(G,{laps:2,q:.6});return'The pot is crackling. Two extra laps tonight.'}},
     {l:()=>'Shut it tight',s:()=>'Nothing happens',go:()=>'The storm sulks off to bother somebody else.'}]},
 taxman:{n:'The tax collector',t:'You appear to be brewing without a permit. How would you like to settle this?',set:()=>({}),
  o:[{l:G=>`Pay the fine (${Math.max(3,Math.floor(G.coins*.3))} coins)`,s:()=>'And that is the end of it',can:G=>G.coins>=3,go:G=>{G.coins-=Math.max(3,Math.floor(G.coins*.3));return'He stamps a form and leaves, slightly disappointed.'}},
     {l:()=>'"What permit?"',s:()=>'Targets are 40% higher tonight',go:G=>{tonight(G,{q:.4});return'He writes something down. Targets are higher tonight.'}},
     {l:()=>'Offer him a taste',s:()=>'Half the time he forgets why he came and leaves 6 coins. Otherwise he takes 6',go:G=>{if(RND()<.5){G.coins+=6;return'He hiccups, giggles, and leaves 6 coins on the counter.'}G.coins=Math.max(0,G.coins-6);return'He did not like it. He helped himself to your coins.'}}]},
 kitten:{n:'A stray kitten',t:'Mew? (Soot is pretending not to care.)',set:G=>({a:pick(ofR(G,CARD,1))}),
  o:[{l:()=>'Feed it for 4 coins',s:()=>'It might bring you a present',can:G=>G.coins>=4,go:(G,d)=>{G.coins-=4;return`It ran off and came back with a card: ${CARD[d.a].n}. ${giveC(G,d.a)}.`}},
     {l:()=>'Give it a scratch behind the ears',s:()=>'It is free',go:G=>{G.coins+=1;return'It purrs, and coughs up a coin. Lovely.'}}]},
 chest:{n:'A chest nobody ordered',t:'It was on the doorstep. It is humming.',set:G=>({a:pick(ofR(G,TRK,2).concat(ofR(G,TRK,1)))}),
  o:[{l:()=>'Open it',s:G=>G.candles>1?'Probably treasure. Possibly not. It could cost you a candle':'Probably treasure. Possibly not',go:(G,d)=>{if(RND()<.65){giveT(G,d.a);return`Inside was a ${TRK[d.a].n}!`}if(G.candles>1){G.candles--;return'It was full of wind. One of your candles blew out.'}G.coins=Math.max(0,G.coins-5);return'It bit you, and ate some of your coins.'}},
     {l:()=>'Sell it unopened',s:()=>'5 coins, no questions asked',go:G=>{G.coins+=5;return'Somebody else can find out.'}}]},
 cook:{n:'A hungry cook',t:'My soup is boring. Lend me a card and I will send you back something better.',set:G=>{const l=G.loop.filter(Boolean),c=pick(l);return{i:c.k,b:pick(ofR(G,CARD,2).filter(k=>k!==c.id))}},
  o:[{l:(G,d)=>`Trade your ${CARD[G.loop.find(c=>c&&c.k===d.i)?.id||'frog'].n} for a ${CARD[d.b].n}`,s:(G,d)=>CARD[d.b].d(1)+'. Runes stay on',sw:1,pic:d=>d.b,can:(G,d)=>G.loop.some(c=>c&&c.k===d.i),go:(G,d)=>{const i=G.loop.findIndex(c=>c&&c.k===d.i),o=G.loop[i],c=mk(G,d.b);c.rn=o.rn;c.n=Math.max(1,Math.ceil(o.n/2));G.loop[i]=c;return`${CARD[d.b].n} took its place in your loop${c.n>1?`, level ${c.n}`:''}.`}},
     {l:()=>'Keep your cards',s:()=>'He leaves you a tip of 3 coins',go:G=>{G.coins+=3;return'You have 3 more coins.'}}]},
 smith:{n:'The potsmith',t:'That pot of yours is holding you back. Let me have a go at it.',set:()=>({}),
  o:[{l:()=>'Widen it for 6 coins',s:()=>'Your chain limit is 12 higher for the rest of this run',can:G=>G.coins>=6,go:G=>{G.coins-=6;G.lim=(G.lim||0)+12;return'Clang, clang. Your chain limit is 12 higher.'}},
     {l:()=>'A quick fix, for free',s:()=>'Your chain limit is 15 higher, tonight only',go:G=>{tonight(G,{limit:15});return'It will hold till morning.'}}]},
 rain:{n:'A dripping stranger',t:'It has been raining in my hood for nine years. May I wring it out over your pot?',set:()=>({}),
  o:[{l:()=>'Be my guest',s:()=>'Potions need 2 fewer drops tonight',go:G=>{tonight(G,{need:2});return'The pot is nearly full already. Potions need fewer drops tonight.'}},
     {l:()=>'Offer a towel',s:()=>'You get 4 coins',go:G=>{G.coins+=4;return'Dry at last. You are 4 coins richer.'}}]},
 necro:{n:'A polite necromancer',t:'Good evening. I deal in the recently departed. Have you anything dying to meet me?',set:G=>{const l=mine(G).filter(c=>c.n===1),p=ofR(G,CARD,2).filter(k=>CARD[k].f==='n');return{i:pick(l.length?l:mine(G)).k,b:pick(p.length?p:ofR(G,CARD,1).filter(k=>CARD[k].f==='n'))}},
  o:[{l:(G,d)=>`Give him a candle for a level 2 ${CARD[d.b].n}`,s:(G,d)=>CARD[d.b].d(2),pic:d=>d.b,can:G=>G.candles>1,go:(G,d)=>{G.candles--;const w=giveC(G,d.b,1);return`He pockets the flame. ${CARD[d.b].n} is yours. ${w}.`}},
     {l:(G,d)=>`Let him bury your ${CARD[mine(G).find(c=>c.k===d.i)?.id||'frog'].n} for 9 coins`,s:()=>'The card is gone, but it counts as sold, so Necro cards can use it',can:(G,d)=>G.loop.filter(Boolean).length>3&&mine(G).some(c=>c.k===d.i),go:(G,d)=>{const c=mine(G).find(c=>c.k===d.i),i=G.loop.indexOf(c);if(i>=0)G.loop[i]=null;else G.bag[G.bag.indexOf(c)]=null;G.pouch=[...(G.pouch||[]),...c.rn.filter(r=>r!=='tag')];G.sold=(G.sold||0)+1;G.tomb=[...(G.tomb||[]),[c.id,c.n]].slice(-12);G.coins+=9;return`A short, tasteful ceremony. You have 9 more coins.`}},
     {l:()=>'Wish him a good night',s:()=>'He tips you 2 coins for your manners',go:G=>{G.coins+=2;return'"Until we meet again," he says. He sounds sure of it.'}}]},
 priest:{n:'A holy sister',t:'I saw your light from the road. Shall we make it a little brighter?',set:G=>({a:pick(ofR(G,CARD,1).filter(k=>CARD[k].f==='h'))}),
  o:[{l:()=>'Light a candle with her for 6 coins',s:G=>G.candles<(G.maxc||3)?'Relights one of your candles':'All your candles are lit, so nothing to relight',can:G=>G.candles<(G.maxc||3)&&G.coins>=6,go:G=>{G.coins-=6;G.candles++;return'One of your candles burns again, a little taller than before.'}},
     {l:()=>'Ask her to bless your cards',s:()=>'Every card starts every brew blessed, tonight only',go:G=>{tonight(G,{pray:1});return'She hums something old. Your cards are blessed tonight.'}},
     {l:(G,d)=>`Accept her ${CARD[d.a].n}`,s:(G,d)=>CARD[d.a].d(1),pic:d=>d.a,go:(G,d)=>`She presses ${CARD[d.a].n} into your hands. ${giveC(G,d.a)}.`}]},
 bard:{n:'A bard with one song',t:'I will sing of your greatest brew! It only has the one verse, mind.',set:()=>({}),
  o:[{l:G=>'Listen to the end',s:G=>`Earn a coin for every 2 brews you have beaten (${Math.floor((G.done||0)/2)})`,go:G=>{const c=Math.floor((G.done||0)/2);G.coins+=c;return`The crowd throws ${s_(c,'coin')}. Most of them at you.`}},
     {l:()=>'Dance to it',s:()=>'One extra lap tonight',go:G=>{tonight(G,{laps:1});return'Even the ladle is tapping its feet. One extra lap tonight.'}}]},
};
function visit(G,who){const at=G.night+'.'+G.map.at.length;seeded(G,'visit'+at,()=>{const k=who||pick(Object.keys(VISIT).filter(k=>!(G.met||[]).includes(k)));G.met=[...(G.met||[]),k].slice(-9);G.ev={k,d:{}}});seeded(G,'visitset'+at,()=>{G.ev.d=VISIT[G.ev.k].set(G)})}
function answer(G,i){const o=VISIT[G.ev.k].o[i];if(!o||G.ev.r||(o.can&&!o.can(G,G.ev.d)))return false;seeded(G,'answer'+G.night+'.'+(G.map?.at.length||0),()=>{G.ev.r=o.go(G,G.ev.d)});return true}
homes();
// The daily brew: same date, same cards, same shops, same bosses and same visitors for everyone. Everything is unlocked and pot parts don't count.
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const newDaily=day=>newRun(null,day);
function brew(G){G.saved=0;const r=run(G),q=quota(G),ang=G.loop.find(c=>c&&c.id==='angel'),near=ang&&r.score<q&&G.angel!==G.night&&!G.goal&&r.score>=q*Math.max(.5,.85-.05*power(ang)),win=r.score>=q||!!near;
 G.lastV=r.pv;G.pray=0;G.angeled=0;if(near){G.angel=G.night;G.angeled=1}for(const c of G.loop)if(c&&CARD[c.id].ripe){c.age=(c.age||0)+1;if(c.age%CARD[c.id].ripe===0)c.n++}
 const lit=()=>{if(G.candles<(G.maxc||3))G.candles++};if(win&&G.rd===2&&!G.goal){const rl=G.loop.find(c=>c&&c.id==='relic');if(rl&&r.score>=q*Math.max(1.5,3-.5*power(rl)))lit();if(trk(G,'staff'))lit()}
 for(const c of G.loop)if(c&&r.sprout[c.k])c.g=Math.min(1e6,(c.g||0)+r.sprout[c.k]);
 for(const c of G.loop)if(c&&r.grow[c.k])c.b=Math.min(1e6,(c.b||0)+r.grow[c.k]*(1+trk(G,'can')));
 G.tries=(G.tries||0)+1;G.seed=seeded(G,'seed'+G.tries,()=>RND()*2**31|0);G.rolls=0;
 for(const t of G.tr){if(t.id==='shoe')t.v=(t.v||0)+3;if(t.id==='cup'&&r.overs)t.v=(t.v||0)+4}
 for(const t of G.tr)if(t.id==='teeth')t.v=(t.v||0)+2;
 const pay=[];if(win)pay.push(['Target beaten',[4,5,7][G.rd]]);else pay.push(['Missed the target',3]);
 const tw=rule(G),hadTw=!!twistOf(G);if(win&&tw.pay)pay.push([tw.n,tw.pay]);if(win&&hadTw&&!tw.good&&!tw.pay&&!tw.win)pay.push([tw.n,3]);if(win&&hadTw){G.twb=(G.twb||0)+1;if(trk(G,'tipjar'))pay.push(['Tip jar',3*trk(G,'tipjar')])}
 const it=Math.min(G.pot==='gold'?10:5,Math.floor(G.coins/5));if(it)pay.push(['Savings',it]);if(r.coin)pay.push(['Loop',r.coin]);if(trk(G,'pig'))pay.push(['Piggy jar',2*trk(G,'pig')]);if(trk(G,'basket')){const n=trk(G,'basket')*Math.floor(G.loop.filter(c=>c&&['r','w'].includes(CARD[c.id].f)).length/2);if(n)pay.push(['Wicker basket',n])}
 if(!G.shop.picked){pay.push(['No card taken',2])}
 G.coins+=pay.reduce((a,p)=>a+p[1],0);G.pay=pay;G.last=r.score;G.made=r.made;G.lastN=r.n;G.lastWin=win;G.best=Math.max(G.best,r.score);G.most=Math.max(G.most,r.n);
 G.broke=[];for(const c of G.loop)if(c)c.rn=c.rn.filter((r,j)=>r!=='shatter'||seeded(G,`glass${G.tries}.${c.k}.${j}`,RND)>=1/6||(G.broke.push(CARD[c.id].n),false));
 for(const t of [...G.tr]){if(t.id==='icecube'&&(t.v=(t.v||0)+1)>9)G.tr=G.tr.filter(q=>q!==t);if(t.id==='egg'&&win)t.v=(t.v||0)+1}
 const prize=win&&G.rd===2?G.prize:null,grudge=win&&tw.win;
 if(win){G.done=(G.done||0)+1;G.tw=null;if(!G.goal)G.way=1;if(G.rd===2){G.boss2=G.prize=null;if(G.night===NIGHTS)G.phase='won';G.rd=0;G.night++;G.open=Math.min(SLOTS,G.open+1);newBoss(G);makeMap(G);if(G.phase!=='won'){if(prize==='coins')pay.push(['Boss prize',12]),G.coins+=12;else if(prize)seeded(G,'prize'+G.night,()=>gift(G,prize,PRIZE[prize][0],r=>r<.72?1:2));}}else{G.rd++;if(!G.goal&&(!G.map||G.map.n!==G.night)){makeMap(G);standAt(G,G.rd)}}}
 if(grudge)seeded(G,'grudge'+G.night+G.rd,()=>gift(G,'trs','You won the grudge match. Pick a trinket',r=>r<.6?1:2));
 const ph=!win&&G.loop.find(c=>c&&c.id==='phyl');if(ph){G.saved=2;if(--ph.n<1){G.loop[G.loop.indexOf(ph)]=null;G.pouch=[...(G.pouch||[]),...ph.rn.filter(r=>r!=='tag')]}}
 if(!win&&!ph&&--G.candles<=0){const d=G.tr.find(t=>t.id==='doll');if(d){G.candles=1;d.n=1;if(seeded(G,'doll'+G.tries,RND)<.25)G.saved=3;else{G.saved=1;G.tr=G.tr.filter(t=>t!==d)}}else G.phase='over'}
 if(G.phase!=='over'){G.roll=trk(G,'ticket')?0:2;stock(G)}
 return r}
const leanOf=(G,set,i)=>set!==CARD||!G.lean||!(G.lean.n>0)||CARD[i].f===G.lean.f||CARD[i].f==='w';
const rar=G=>{const r=RND(),n=Math.min(G.night,8);return r<.6-.04*n?0:r<.92-.02*n?1:2};
// with twice as many cards, the ones you own would turn up half as often. So they weigh more
const lean1=(G,p)=>{const own=new Set(mine(G).map(c=>c.id)),f=new Set(mine(G).map(c=>CARD[c.id].f)),w=p.map(k=>own.has(k)?4:f.has(CARD[k].f)?1.6:1);let x=RND()*w.reduce((a,b)=>a+b,0);return p[w.findIndex(v=>(x-=v)<0)]??p[0]};
const some=(G,set,k)=>{const o=[];let g=0;while(o.length<k&&g++<300){const c=rar(G),p=Object.keys(set).filter(i=>set[i].c===c&&open_(G,i)&&leanOf(G,set,i)&&!o.includes(i)&&!(set[i].max&&trk(G,i)>=set[i].max));if(p.length)o.push(set===CARD?lean1(G,p):pick(p))}return o.map(id=>({id}))};
function stock(G,again){G.rolls=again?(G.rolls||0)+1:0;seeded(G,`shop${G.night}.${G.rd}.${G.candles}.${G.rolls}`,()=>stock0(G,again))}
function stock0(G,again){if(!again&&G.lean&&G.lean.n>0&&G.shop&&G.tries)G.lean.n--;G.shop={cards:again&&G.shop.picked?[]:some(G,CARD,trk(G,'net')?4:3),runes:some(G,RUNE,2),trs:some(G,TRK,3),picked:again?G.shop.picked:0,open:again?1:+(G.rd===0||G.lastWin===false)};
 // three offers in a row without a rare, and the next one has one for certain. Not in a daily, where offers must match for everyone.
 if(!G.daily&&!G.goal){const S=G.shop,all=[...S.cards.map(o=>CARD[o.id].c),...(S.open?[...S.runes.map(o=>RUNE[o.id].c),...S.trs.map(o=>TRK[o.id].c)]:[])];if(all.includes(2))G.dry=0;else if((G.dry=(G.dry||0)+1)>=3&&!(G.lean&&G.lean.n>0)){const T=S.cards.length&&(!S.open||RND()<.5)?[S.cards,CARD]:[S.trs,TRK],p=Object.keys(T[1]).filter(k=>T[1][k].c===2&&open_(G,k)&&!(T[1][k].max&&trk(G,k)>=T[1][k].max));if(p.length){T[0][Math.floor(RND()*T[0].length)]={id:pick(p)};G.dry=0}}}}
const RC=[3,5,8],TC=[4,6,9],
 // a rune costs one more coin for every copy you already have
 copies=(G,id)=>[...G.loop,...(G.bag||[])].reduce((a,c)=>a+(c?c.rn.filter(r=>r===id).length:0),0)+(G.pouch||[]).filter(r=>r===id).length,
 cost=(G,k,id)=>k==='cards'?0:(k==='runes'?copies(G,id):0)+Math.max(1,(k==='runes'?RC[RUNE[id].c]:TC[TRK[id].c])-trk(G,'purse')+(G.heat>2?1:0)+(rule(G).cost||0));
const sellV=c=>1+c.n+CARD[c.id].c+6*c.rn.filter(r=>r==='tag').length;
// runes come back to you when their card goes
const unrune=(G,c)=>{G.pouch=[...(G.pouch||[]),...c.rn.filter(r=>r!=='tag')];c.rn=[];G.sold=(G.sold||0)+1;G.tomb=[...(G.tomb||[]),[c.id,c.n]].slice(-12)};
/* ---------- Achievements. c: g = the game as the fire was lit, G = after, r = what the brew did, L = cards that were lit, win ---------- */
const ids_=c=>c.L.map(x=>x.id),famsOf=c=>new Set(c.L.map(x=>CARD[x.id].f).filter(f=>f!=='w')),nTr=c=>c.g.tr.reduce((a,t)=>a+t.n,0);
const ZOO=['frog','eel','bat','owl','raven','moth','firefly','rabbit','viper','puffer','leech','scorpion','cobra','widow','penguin','crab','jelly','duck','yeti'];
const ACH={
 first:{n:'Something smells good',d:'Beat your first brew',pic:'ladle',t:c=>c.win},
 boss1:{n:'Not so scary',d:'Beat a boss',pic:'mask',t:c=>c.win&&c.g.rd===2},
 night5:{n:'Night owl',d:'Reach night 5',pic:'owl',t:c=>c.G.night>=5},
 won:{n:'Moon landing',d:'Beat the Moon King',pic:'moonstone',t:c=>c.G.phase==='won'},
 million:{n:'Seven digits',d:'Score a million in one brew',pic:'pig',t:c=>c.r.score>=1e6},
 trillion:{n:'Is that a phone number?',d:'Score a trillion in one brew',pic:'slots',t:c=>c.r.score>=1e12},
 silly:{n:'Not a real number',d:'Score 1e30 or more in one brew',pic:'abacus',t:c=>c.r.score>=1e30},
 over3:{n:'Boiling over',d:'Overbrew three times in one brew',pic:'vat',t:c=>c.r.overs>=3},
 chain:{n:'And another, and another',d:'Reach a chain of 60',pic:'fuse',t:c=>c.r.longest>=60},
 bar:{n:'Last orders',d:'Make 15 potions in one brew',pic:'bottle',t:c=>c.r.potions>=15},
 quiet:{n:'Shh',d:'From night 3 on, beat a brew where no card activates another',pic:'snow',t:c=>c.win&&c.g.night>=3&&c.r.sets===0},
 cold:{n:'The cold shoulder',d:'Take 15 quiet turns in one brew',pic:'glacier',t:c=>c.r.quiet>=15},
 toxic:{n:'Do not drink',d:'Reach 150 poison',pic:'viper',t:c=>c.r.poison>=150},
 pure:{n:'Purist',d:'Beat a boss with five or more cards, all from one family',pic:'candle',t:c=>c.win&&c.g.rd===2&&c.L.length>=5&&famsOf(c).size===1&&!c.L.some(x=>CARD[x.id].f==='w')},
 six:{n:'Family reunion',d:'Brew with six families in your loop at once',pic:'prism',t:c=>famsOf(c).size>=6},
 solo:{n:'One-card wonder',d:'From night 2 on, beat a brew with a single card',pic:'thin',t:c=>c.win&&c.g.night>=2&&c.L.length===1},
 noTr:{n:'No frills',d:'Beat a brew on night 4 or later with no trinkets',pic:'broom',t:c=>c.win&&c.g.night>=4&&!c.g.tr.length},
 big:{n:'Big friendly giant',d:'Get one card to level 8',pic:'scale',t:c=>c.L.some(x=>x.n>=8)},
 dressed:{n:'Overdressed',d:'Put three of the same rune on one card',pic:'crown',t:c=>c.L.some(x=>x.rn.length===3&&new Set(x.rn).size===1)},
 rich:{n:'Dragon behavior',d:'Hold 40 coins at once',pic:'scales',t:c=>c.G.coins>=40},
 brave:{n:'Thrill seeker',d:'Beat 5 brews with a twist in one run',pic:'vane',t:c=>(c.G.twb||0)>=5},
 walk:{n:'The scenic route',d:'Stop at 10 hazards in one run',pic:'thorns',t:c=>(c.G.roads||0)>=10},
 people:{n:'People person',d:'Meet 5 visitors in one run',pic:'cookie',t:c=>(c.G.met||[]).length>=5},
 grudge:{n:'It was personal',d:'Win a grudge match',pic:'anvil',t:c=>c.win&&c.g.tw?.k==='grudge'&&c.g.rd<2},
 candle1:{n:'By candlelight',d:'Beat a boss on your last candle',pic:'match',t:c=>c.win&&c.g.rd===2&&c.g.candles===1},
 close:{n:'Call it skill',d:'Beat a target with less than 3% to spare',pic:'feather',t:c=>c.win&&c.r.score<c.q*1.03},
 ouch:{n:'So close it hurts',d:'Miss a target by less than 3%',pic:'grave',t:c=>!c.win&&c.r.score>=c.q*.97},
 zero:{n:'It was unplugged',d:'Score exactly zero',pic:'kettle',t:c=>c.r.score===0},
 zoo:{n:'Unlicensed zoo',d:'Brew with 5 different animals in your loop',pic:'penguin',t:c=>new Set(ids_(c).filter(i=>ZOO.includes(i))).size>=5},
 quack:{n:'Quack',d:'Activate a Rubber duck 25 times in one brew',pic:'duck',t:c=>c.L.some(x=>x.id==='duck'&&c.r.cnt[x.k]>=25)},
 brekky:{n:'Breakfast of champions',d:'Brew with Burnt toast, Honey and a Golden apple in your loop',pic:'toast',t:c=>['toast','honey','apple'].every(i=>ids_(c).includes(i))},
 frogs:{n:'Frog choir',d:'Get a Frog leg to level 5. Where are you getting these legs?',pic:'frog',t:c=>c.L.some(x=>x.id==='frog'&&x.n>=5)},
 mirror:{n:'Tacocat',d:'Brew with a loop of five or more cards whose names read the same both ways round',pic:'mirror',t:c=>{const a=ids_(c);return a.length>=5&&a.join()===[...a].reverse().join()}},
 lucky7:{n:'Lucky sevens',d:'Make exactly 77 reactions in one brew',pic:'clover',t:c=>c.r.n===77},
 doll:{n:'Not today',d:'Be saved by a Rag doll',pic:'doll',t:c=>!!c.G.saved},
 honk:{n:'Honk',d:'Own three Rubber chickens at once. Why',pic:'chicken',t:c=>c.g.tr.some(t=>t.id==='chicken'&&t.n>=3)},
 hoard:{n:'This shelf is full',d:'Own 15 trinkets at once',pic:'purse',t:c=>nTr(c)>=15},
 egg:{n:"It's a girl!",d:'Hatch a Dragon egg',pic:'egg',t:c=>c.g.tr.some(t=>t.id==='egg'&&(t.v||0)>=5)},
 daily:{n:'Daily grind',d:'Beat a brew in the daily',pic:'calendar',t:c=>c.win&&!!c.g.daily},
 heat1:{n:'Turn it up',d:'Win on heat 1 or more',pic:'lava',t:c=>c.G.phase==='won'&&c.g.heat>=1},
 heat4:{n:'Out of the frying pan',d:'Win on heat 4 or more',pic:'volcano',t:c=>c.G.phase==='won'&&c.g.heat>=4},
 tune:{n:'Play it by ear',d:'The title screen has been humming to you this whole time. Hum some of it back',pic:'bell',t:()=>false},
 encore:{n:'Encore',d:'The song has five parts you can play back to it. Find them all',pic:'chalice',t:()=>false},
 recipe:{n:'The recipe on the wall',d:'Keep the vampires out. Turn up the heat, twice. Then two bits of green. It all goes in the pot at home',pic:'ladle',t:()=>false},
 heat8:{n:'Into the fire',d:'Win on heat 8',pic:'phoenix',t:c=>c.G.phase==='won'&&c.g.heat>=8},
};
