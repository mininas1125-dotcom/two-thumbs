/* How-to-play demos: the real game plays itself inside the start card while a hand shows the move.
   The demo keeps its own state and is swapped in and out each frame, so a paused match is never touched. */
const TIP={
hockey:'Drag your striker. Knock the puck into the far goal.',rally:'Slide your paddle. Don’t let the ball past.',sumo:'Hold to charge the way you face. Shove them out.',
trails:'Hold left or right to steer. Don’t touch a line.',snap:'Tap only when the star shows.',fade:'Get three in a row. You only keep three pieces.',
drop:'Tap a column. Line up four before the floor opens.',flip:'Trap rival pieces to flip them. Most squares wins.',chain:'Tap your tiles. Full ones burst and take over.',
boxes:'Tap a line. Close a box to claim it.',heist:'Tap two cards to find matching hats.',dice:'Roll to grow the pot. Bank it before a bomb.',
blitz:'Tap the right answer first.',odd:'Tap the one that’s different.',bonk:'Bonk your rival’s face, never your own.',count:'Tap 1 to 12 in order. Be first.',
rope:'Tap when the marker is in your zone.',pins:'Tap to throw. Don’t hit another pin.',flap:'Tap to flap through the gaps.',sling:'Pull back, let go. Clear your side first.',
bend:'Swipe to shoot. Drag to save.',curl:'Pull back, let go. Stop near the middle.',flick:'Pull back a player to kick the ball in.',slot:'Hold to speed up. Let go for corners.',
tanks:'Hold to drive. Let go to fire.',bomb:'Drag to run. Touch your rival to pass the bomb.',snack:'Drag to move. Grow, then eat your rival.',paint:'Drag to run. Paint more floor than them.',
ice:'Drag to run. Keep moving or you fall in.',blast:'Drag to dodge. Your ship fires by itself.'};
const cell=(i,n,s,ox,oy)=>[ox+(i%n+.5)*s,oy+((i/n|0)+.5)*s];
const own2=(p,a,b)=>p?[W-a,H/2-b]:[a,H/2+b];
/* k: drag follows a thing, hold presses while true, now taps at once, wait moves to the spot and then taps */
const HAND={
hockey:{k:'drag',at:p=>[S.m[p].x,S.m[p].y+(p?-16:16)]},rally:{k:'drag',at:p=>[S.pd[p],p?92:H-92]},blast:{k:'drag',at:p=>[S.sx[p],p?70:H-70]},
sumo:{k:'hold',on:p=>S.f[p].h},tanks:{k:'hold',on:p=>S.t[p].h},slot:{k:'hold',on:p=>S.k[p].h,y:.3},
snap:{k:'now',fn:['press']},rope:{k:'now',fn:['press'],y:.27},pins:{k:'now',fn:['press']},flap:{k:'now',fn:['press']},
blitz:{k:'now',fn:['ans'],at:(p,i)=>own2(p,68+i*112,H/2-80)},odd:{k:'now',fn:['hit'],at:(p,i)=>own2(p,...G.xy(i,H/2))},bonk:{k:'now',fn:['hit'],at:(p,i)=>own2(p,...G.xy(i,H/2))},
count:{k:'now',fn:['hit'],at:(p,i)=>own2(p,52+i%4*85,10+((i/4|0)+.5)*(H/2-34)/3)},
fade:{k:'wait',fn:['place'],at:c=>{const g=G.geo();return cell(c,3,g.s,g.x,g.y)},pre:4},drop:{k:'wait',fn:['go'],at:c=>[36+c*48,H/2-60],pre:9},
flip:{k:'wait',fn:['go'],at:i=>cell(i,6,54,18,H/2-162),pre:7},chain:{k:'wait',fn:['go'],at:i=>cell(i,5,64,20,H/2-192),pre:22},
boxes:{k:'wait',fn:['go'],at:i=>G.pos(i),pre:24},heist:{k:'wait',fn:['go'],at:i=>G.xy(i),pre:14},
dice:{k:'wait',fn:['roll','bank'],at:(_,f)=>own2(S.turn,f==='roll'?96:264,H/2-72)},
trails:{k:'pad'},bomb:{k:'stick'},snack:{k:'stick'},paint:{k:'stick'},ice:{k:'stick'},sling:{k:'pull'},curl:{k:'pull'},flick:{k:'pull'},bend:{k:'swipe'}
};
let D=null;
/* swap the demo's world in, run fn, swap the match back */
function inside(fn){
  const m=mood.slice(),pt=[...ptr],k={S,H,phase,score,tm,bots,lastScorer,starter,x,K,parts,floats,shake,freeze};
  ({S,H,phase,score,tm,bots,lastScorer,starter,parts,floats,shake,freeze}=D.w);mood[0]=D.m[0];mood[1]=D.m[1];ptr.clear();for(const[a,b]of D.p)ptr.set(a,b);D.quiet=true;
  const raw={};for(const f of D.h.fn||(D.h.k==='swipe'?['shoot']:[])){raw[f]=G[f];G[f]=(...a)=>tapped(f,a)}D.raw=raw;
  try{fn()}finally{
    for(const f in raw)G[f]=raw[f];D.w={S,H,phase,score,tm,bots,lastScorer,starter,parts,floats,shake,freeze};D.m=mood.slice();D.p=[...ptr];D.quiet=false;
    ({S,H,phase,score,tm,bots,lastScorer,starter,x,K,parts,floats,shake,freeze}=k);mood[0]=m[0];mood[1]=m[1];ptr.clear();for(const[a,b]of pt)ptr.set(a,b)}
}
const rest=p=>[W/2+64,p?H*(D.h.y||.2):H*(1-(D.h.y||.2))];
const call=(f,a)=>D.raw[f].apply(G,a);
function tapped(f,a){
  const h=D.h;if(h.k==='now'){const p=a[0],q=D.f[p];q.to=h.at?h.at(...a):rest(p);q.tap=.22;q.see=1.2;return call(f,a)}
  if(D.pend)return;const p=S.turn;
  if(h.k==='swipe'){D.pend={f,a,p,t:.5,T:.5};return}
  D.pend={f,a,p,t:.42,T:.42};D.f[p].to=f==='roll'||f==='bank'?h.at(0,f):h.at(a[0]);D.f[p].see=1.1;
}
function demoInit(){mood[0]=mood[1]=0;ptr.clear();D.pend=null;D.pl=null;D.cd=.5;S.tr=null;G.init();phase='play';score=[0,0]}
function demoOpen(){
  const h=HAND[G.id],pull=h.k==='pull';
  D={h,m:[0,0],p:[],pend:null,f:[0,1].map(p=>({x:W/2,y:p?130:430,to:null,tap:0,see:0,on:false})),w:{S:{},H:560,phase:'play',score:[0,0],tm:0,bots:pull?[-1,-1]:[2,h.k==='drag'||h.k==='now'?0:1],lastScorer:0,starter:0,parts:[],floats:[],shake:0,freeze:0}};
  inside(()=>{demoInit();for(let i=0;i<(h.pre||0)*60;i++){demoStep(1/60);if(phase!=='play')demoInit()}parts=[];floats=[]});
}
function demoPull(dt){
  if(D.pl){const o=D.pl;o.t+=dt;const u=Math.min(1,o.t/.6),e=u*u*(3-2*u);o.x=o.sx-o.v[0]*e;o.y=o.sy-o.v[1]*e;if(o.t>.8){G.up(o.p,o.x,o.y,o);ptr.delete(1);D.pl=null;D.cd=.55;D.f[o.p].see=.25}return}
  if((D.cd-=dt)>0||S.go)return;let p=S.turn,d,v;
  if(G.id==='sling'){p=D.n=1-(D.n??1);const l=G.half(p).filter(q=>hyp(q.vx,q.vy)<40);if(!l.length)return;d=pick(l);const Z=hyp(d.x-W/2,d.y-H/2),a=Math.atan2(H/2-d.y,G.gx(S.t+.8+Z/620)-d.x)+rnd(-.05,.05);v=[Math.cos(a)*100,Math.sin(a)*100]}
  else if(G.id==='curl'){d=S.cur;const t=S.t;S.t+=2.2;const X=G.tx();S.t=t;const Z=hyp(X-d.x,H/2-d.y),a=Math.atan2(H/2-d.y,X-d.x)+rnd(-.07,.07),q=(Z*rnd(.97,1.07)*1.05+8)/6;v=[Math.cos(a)*q,Math.sin(a)*q]}
  else{G.bot(p,3);S.go=false;d=S.d.find(q=>q!==S.b&&hyp(q.vx,q.vy)>400);v=[d.vx/7.6,d.vy/7.6];d.vx=d.vy=0}
  D.pl={p,k:d,v,sx:d.x,sy:d.y,x:d.x,y:d.y,t:0};ptr.set(1,D.pl);
}
function demoStep(dt){
  const h=D.h;if(phase==='point'){if((tm-=dt)<=0)demoInit()}
  else{
    if(D.pend){const q=D.pend;q.t-=dt;if(q.t<=0){D.pend=null;if(h.k!=='swipe')D.f[q.p].tap=.22;call(q.f,q.a)}}
    if(h.k==='pull')demoPull(dt);if(phase==='play'){if(freeze>0)freeze-=dt;else G.step(dt)}
  }
  fxStep(dt);
  for(const p of[0,1]){const f=D.f[p];f.tap=Math.max(0,f.tap-dt);f.see-=dt;let sp=16;
    if(h.k==='drag'){f.to=h.at(p);f.see=1;f.on=true;sp=60}
    else if(h.k==='hold'){f.to=rest(p);f.see=1;f.on=!!h.on(p)&&phase==='play'}
    else if(h.k==='now'&&!h.at){f.to=rest(p);f.see=1;f.on=f.tap>0}
    else if(h.k==='pad'){const t=S.s[p].tr;f.on=!!t&&phase==='play';if(t)f.to=[(t>0)!==!!p?W*.75:W*.25,p?43:H-43];f.see=1;f.on?ptr.set(p,{p,x:f.to[0],y:f.to[1]}):ptr.delete(p)}
    else if(h.k==='stick'){const a=[W*.72,p?H*.16:H*.84],b=S.bj[p];f.to=[a[0]+b[0]*38,a[1]+b[1]*38];f.on=true;f.see=1;sp=30;ptr.set(p,{p,sx:a[0],sy:a[1],x:f.x,y:f.y})}
    else if(h.k==='pull'){const o=D.pl;if(o&&o.p===p){f.to=[o.x,o.y];f.see=.3;f.on=true;sp=70}else f.on=false}
    else if(h.k==='swipe'){if(p!==S.s){f.to=[S.kx,G.gy()];f.see=1;f.on=true;sp=60}else if(D.pend){const q=D.pend,u=1-q.t/q.T,s=p?1:-1,[e,m]=q.a;f.to=[S.b.x+150*(m*u+(e-m)*u*u),S.b.y+s*150*u];f.see=.25;f.on=true;sp=u<.1?200:60}else{f.on=false;f.to=[S.b.x,S.b.y];if(!S.f)f.see=.3}}
    else f.on=f.tap>0;
    if(f.to){const k=Math.min(1,sp*dt);f.x+=(f.to[0]-f.x)*k;f.y+=(f.to[1]-f.y)*k}}
}
/* a white glove, pointing up from the player's side */
function hand(f,p){
  if(f.see<=0||phase!=='play')return;x.save();x.globalAlpha=Math.min(1,f.see*4);x.translate(f.x,f.y);if(p)x.rotate(Math.PI);
  if(f.on){x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.arc(0,0,30,0,TAU);x.stroke();x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(0,0,35,0,TAU);x.stroke()}
  x.rotate(-.28);const z=f.on?.92:1.06;x.scale(z,z);x.translate(0,f.on?0:8);x.lineJoin=x.lineCap='round';
  x.beginPath();x.moveTo(-14,64);x.lineTo(-14,4);x.quadraticCurveTo(-14,-12,1,-12);x.quadraticCurveTo(16,-12,16,4);x.lineTo(16,44);x.quadraticCurveTo(26,36,34,46);x.quadraticCurveTo(46,42,52,54);x.quadraticCurveTo(66,54,66,70);x.lineTo(64,96);x.quadraticCurveTo(60,122,34,122);x.lineTo(14,122);x.quadraticCurveTo(-6,122,-18,104);x.lineTo(-40,74);x.quadraticCurveTo(-46,60,-32,56);x.quadraticCurveTo(-24,54,-14,66);x.closePath();
  x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=7;x.stroke();x.fill();x.lineWidth=4;x.beginPath();x.moveTo(34,48);x.lineTo(34,70);x.moveTo(52,56);x.lineTo(52,74);x.stroke();x.restore();
}
function demoFrame(dt){
  const c=[...document.querySelectorAll('canvas.demo')];if(!c.length){D=null;return}
  inside(()=>{for(let n=Math.max(1,Math.round(dt*120));n--;)demoStep(dt/Math.max(1,Math.round(dt*120)));
    const b=bots;for(const e of c){const v=+e.dataset.v,k=e.width/W;x=e.getContext('2d');K=k;bots=c.length>1?[-1,-1]:[-1,1];
      v?x.setTransform(-k,0,0,-k,W*k,H*k):x.setTransform(k,0,0,k,0,0);x.fillStyle=G.bg;x.fillRect(0,0,W,H);x.save();if(shake)x.translate(rnd(-1,1)*shake,rnd(-1,1)*shake);G.draw();
      if(phase==='point'&&G.id!=='snap'){box(20,H/2-36,W-40,72,20,S.msg?INK:COL[lastScorer]);txt(S.msg||NAME[lastScorer]+' scores',W/2,H/2+1,36,S.msg?'#fff':ON[lastScorer],v)}
      fxDraw();hand(D.f[v],v);x.restore()}bots=b});
}
const demoTag=p=>`<canvas class="demo" data-v="${p}" width="${bots[1]<0?264:400}" height="${bots[1]<0?411:622}" role="img" aria-label="Demo of how to play ${G.name}"></canvas>`;
