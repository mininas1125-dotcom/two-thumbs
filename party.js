/* Party mode: lose a duel, do a forfeit straight away. The winner is the judge. */
let party=null;
const goalOf=g=>party?Math.max(1,Math.ceil(g.goal/2)):g.goal;
const aimOf=g=>party&&g.goal>1?(goalOf(g)>1?`First to ${goalOf(g)}.`:'One round decides it.'):g.aim||`First to ${g.goal}.`;
/* [text, seconds]; no seconds means it lasts through the next duel */
const DARE=[
['Dance with no music',15,1],['Do your best chicken impression',10],['Walk like a model across the room and back',20,1],['Talk like a robot until time runs out',20],
['Do a slow-motion replay of how you just lost',15,1],['Sing Happy Birthday to your rival',20],['Be a statue. No moving, no laughing',20,1],['Act out an animal until your rival guesses it',30,1],
['Read the news about your terrible defeat',20],['Do five star jumps, counting out loud',15],['Make three different animal noises',10],['Be a waiter and take your rival’s order',20],
['Laugh like a film villain',8],['Say the alphabet backwards, as far as you can',20],['Say “red lorry, yellow lorry” five times, fast',12],['Give your rival three real compliments',20,1],
['Pull your ugliest face and hold it',8,1],['Sing everything you say, opera style',15],['Tell a joke. If nobody laughs, tell another',30],['Describe your day using only sound effects',15],
['Bow and say “You are the master” three times',10],['Keep a straight face while your rival tries to make you laugh',20],['Play air guitar like a rock star',12,1],['Invent a secret handshake with your rival',20,1],
['Do an impression of someone you both know',15],['Sell the nearest object like a TV advert',20],['Moonwalk',10,1],['Say your name backwards, then introduce yourself',10],
['Stare at your rival without blinking',12,1],['Be a cat that wants attention',12],
['Mime being stuck in a glass box',12,1],['Draw your rival’s face in the air with your nose',12,1],['Tell a story using only your eyebrows',15,1],['Act out making breakfast, with no words',20,1],
['Use your other hand',0,1],['Use only your little finger',0,1],['Keep one eye closed',0,1],['Hum the whole time'],['Say “meow” after every point'],['No talking and no laughing',0,1],
['Keep your tongue out',0,1],['Cheer for your rival at every point'],['Commentate like a sports presenter'],['Call your rival “Boss”'],['Play standing up',0,1]];
const FINALE=[['Make up a song about how great your rival is',30],['Give your losing speech, like at an award show',30],['Dance while your rival points out the moves',30,1],['Be your rival’s butler',60,1],['Do an impression of your rival',30],['Act out your saddest silent movie scene',30,1]];
const dares=()=>P.quiet?DARE.filter(d=>d[2]):DARE;
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pt=(k,t,c='')=>`<button data-pt="${k}" class="${c}">${t}</button>`;
/* one card each, facing its player; f(p) gives the inside */
function halves(f){show([1,0].map(p=>`<div class="card pc ${p?'r flip':''}">${f(p)}</div>`).join(''))}
function partyDeal(final){
  const L=party;if(final)return shuf(FINALE.filter(d=>!P.quiet||d[2])).slice(0,3);
  if(L.deck.length<4)L.deck=shuf([...dares(),...P.own_f.map(t=>[t,20])]);return L.deck.splice(-3);
}
function partyStart(goal){P.own_f=P.own_f||[];cup=null;party={s:[0,0],goal,q:[],deck:[],note:null,done:[0,0],no:[0,0]};partyNext()}
function partyNext(){if(!party.q.length)party.q=shuf(games.slice());party.jobDone=null;start(party.q.pop())}
const partyNote=p=>party?.note&&party.note.p===p?`<p class="note">This duel: ${esc(party.note.t)}</p>`:'';
const tally=p=>`<p class="ps">${party.s[p]} : ${party.s[1-p]}</p>`;
function partyAfter(w){
  const L=party;L.w=w;L.note=null;L.s[w]++;L.final=L.s[w]>=L.goal;L.cards=partyDeal(L.final);L.swap=!L.final;sfx('match');
  halves(p=>L.final?(p===w?`<h3>You win the party!</h3>${tally(p)}<p>Pick their grand finale</p><div class="cards">${L.cards.map((c,i)=>pt('pick'+i,esc(c[0]),'big')).join('')}</div>`:`<h3>Party over</h3>${tally(p)}<p>Your rival is choosing your finale</p>`)
    :p===w?`<h3>You win!</h3>${tally(p)}<p>First to ${L.goal}. You’re the judge now.</p>`:`<h3>You lost. Pick a card</h3><div class="cards">${L.cards.map((c,i)=>pt('pick'+i,'?','back')).join('')}</div>`);
}
function partyCard(){
  const L=party,[t,s]=L.card,w=L.w;halves(p=>p===w?`<p>${s?'They must do this now':'All through the next duel, they must'}</p><h3>${esc(t)}</h3>${s?`<div class="row">${pt('go','Start '+s+' seconds','ok')}</div>`:`<div class="row">${pt('deal','Deal','ok')}</div>`}`
    :`<p>${s?'Do it now':'All through the next duel'}</p><h3>${esc(t)}</h3>${L.swap?`<div class="row">${pt('swap','Swap once')}</div>`:''}`);
}
function partyTimer(){
  const L=party,s=L.card[1],end=performance.now()+s*1000;let o=s+1;sfx('go');
  halves(p=>`<h3>${esc(L.card[0])}</h3><div class="clock"><b>${s}</b><u><s></s></u></div>${p===L.w?`<div class="row">${pt('yes','They did it','ok')}${pt('no','Chickened out')}</div>`:'<p>Go go go!</p>'}`);
  clearInterval(L.iv);L.iv=setInterval(()=>{if(party!==L)return clearInterval(L.iv);const r=Math.max(0,(end-performance.now())/1000),n=Math.ceil(r);
    for(const b of ov.querySelectorAll('.clock b'))b.textContent=n||'Time!';for(const b of ov.querySelectorAll('.clock s'))b.style.width=r/s*100+'%';
    if(n!==o){o=n;if(n&&n<4)sfx('count');else if(n)sfx('tick');else sfx('match')}if(!n)clearInterval(L.iv)},100);
}
function partyJudge(ok){
  const L=party,l=1-L.w;clearInterval(L.iv);if(ok){L.done[l]++;sfx('win');confetti(l)}else{L.no[l]++;sfx('lose');if(!L.final)L.s[L.w]++}
  if(L.final)return partyEnd();
  if(!ok&&L.s[L.w]>=L.goal){L.final=true;L.cards=partyDeal(true);L.swap=false;return halves(p=>p===L.w?`<h3>That point wins it!</h3>${tally(p)}<p>Pick their grand finale</p><div class="cards">${L.cards.map((c,i)=>pt('pick'+i,esc(c[0]),'big')).join('')}</div>`:`<h3>Chickening out cost you the party</h3>${tally(p)}<p>Your rival is choosing your finale</p>`)}
  halves(p=>`<h3>${ok?(p===l?'Brave! Well done':'Applause, please'):(p===l?'Chicken!':'Free point for you')}</h3>${tally(p)}${p===L.w?`<div class="row">${pt('next','Next duel','ok')}</div>`:''}`);
}
function partyEnd(){
  const L=party;halves(p=>`<h3>${p===L.w?'Party champion':'What a sport'}</h3>${tally(p)}<p>Forfeits done: ${L.done[p]}<br>Chickened out: ${L.no[p]}</p>${p===L.w?`<div class="row"><button data-act="home">All games</button>${pt('share','Share')}${pt('again','New party','ok')}</div>`:''}`);
}
function partyTap(b){
  const k=b.dataset.pt,L=party;if(!L)return;
  if(k.startsWith('pick')){L.card=L.cards[+k[4]];sfx('item');jolt(8);return partyCard()}
  if(k==='swap'){L.swap=false;const o=L.cards.filter(c=>c!==L.card);L.card=pick(o);sfx('flip');return partyCard()}
  if(k==='go')return partyTimer();
  if(k==='deal'){L.note={p:1-L.w,t:L.card[0]};L.done[1-L.w]++;return partyNext()}
  if(k==='yes'||k==='no')return partyJudge(k==='yes');
  if(k==='next')return partyNext();if(k==='again'){adBreak();return partyStart(L.goal)}
  if(k==='share'){const l=1-L.w,t=`I won ${L.s[L.w]} : ${L.s[l]} at Thumb Dare. My rival did ${L.done[l]} forfeit${L.done[l]===1?'':'s'}${L.no[l]?` and chickened out of ${L.no[l]}`:''}. Who’s next?`;
    if(APP)return tell('share',{text:t});const u=location.href.split('#')[0];if(navigator.share)return navigator.share({text:t,url:u}).catch(()=>{});navigator.clipboard?.writeText(t+' '+u).then(()=>b.textContent='Copied').catch(()=>{})}
}
/* set-up screen */
function partyList(){$('pl').innerHTML=P.own_f.map((t,i)=>`<li><span>${esc(t)}</span><button data-rm="${i}" aria-label="Remove ${esc(t)}">Remove</button></li>`).join('')}
