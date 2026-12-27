/* Two Thumbs: 24 more duels. Loaded after the engine in index.html and before the home screen is drawn. */
/* ---------- extra sounds ---------- */
Object.assign(SF,{
  shot:()=>{tone(700,.12,'square',.1,160);hiss(.05,.15,'highpass',2500)},
  boom:()=>{hiss(.8,.8,'lowpass',1400,70);tone(90,.6,'sine',.9,28);tone(160,.3,'sawtooth',.2,40)},
  roll:()=>{for(let i=0;i<6;i++)hiss(.03,.35,'bandpass',rnd(1400,2600),0,i*.075)},
  splat:()=>{hiss(.16,.35,'lowpass',900,200);tone(320,.12,'sine',.25,110)},
  skid:()=>hiss(.3,.16,'bandpass',2600,1300),
  chomp:()=>{tone(260,.05,'square',.12,520);tone(520,.05,'square',.1,260,.05)},
  crack:()=>{hiss(.05,.3,'highpass',2600);hiss(.09,.2,'bandpass',1500,500,.03)},
  tock:v=>tone(v||700,.04,'square',.1)
});
/* ---------- helpers ---------- */
const hold=p=>held[p]>0||key(p,'u');
/* draw in player p's own half: y 0 is the middle of the screen, y h is their edge */
function side(p,fn){x.save();if(p){x.translate(W,H/2);x.rotate(Math.PI)}else x.translate(0,H/2);fn(H/2);x.restore()}
const loc=(p,X,Y)=>p?[W-X,H/2-Y]:[X,Y-H/2];
const newTurn=ck=>{S.turn=starter;starter=1-starter;S.ck=ck;S.bt=rnd(.6,1)};
const passTurn=ck=>{S.turn=1-S.turn;S.ck=ck;S.bt=rnd(.5,.9)};
const mine=()=>phase==='play'&&bots[S.turn]<0;
function clock(dt,auto){if(bots[S.turn]>=0)return;const o=Math.ceil(S.ck);S.ck-=dt;if(S.ck<3&&Math.ceil(S.ck)!==o)sfx('tick');if(S.ck<=0)auto()}
function turnBar(top,bot,max,word){const t=S.turn,y=t?top-19:bot+19;x.save();x.translate(W/2,y);if(t&&bots[1]<0)x.rotate(Math.PI);
  box(-95,-14,190,28,14,t?INK:'#fff');const w=bots[t]>=0?190:Math.max(28,190*cl(S.ck/max,0,1));box(-95,-14,w,28,14,COL[t]);txt(word||(bots[t]>=0?'Thinking':'Your turn'),0,1,18,ON[t]);x.restore()}
function pill(s,X,Y,c=INK,f='#fff',z=18){if(c===YEL)f=INK;x.font=z+'px "Lilita One",sans-serif';const w=x.measureText(s).width+22;box(X-w/2,Y-z*.75,w,z*1.5,z*.75,c);txt(s,X,Y+1,z,f)}
/* virtual stick: drag anywhere on your side */
function joy(p){
  if(bots[p]>=0)return S.bj?S.bj[p]:[0,0];
  let a=key(p,'r')-key(p,'l'),b=key(p,'d')-key(p,'u');
  for(const o of ptr.values())if(o.p===p){let dx=o.x-o.sx,dy=o.y-o.sy;const d=hyp(dx,dy);if(d>42){o.sx=o.x-dx/d*42;o.sy=o.y-dy/d*42}if(d>5){a=dx/26;b=dy/26}}
  const d=hyp(a,b);return d>1?[a/d,b/d]:[a,b];
}
function sticks(){for(const o of ptr.values()){x.globalAlpha=.35;disc(o.sx,o.sy,42,'#fff');x.globalAlpha=.8;disc(o.x,o.y,18,COL[o.p]);x.globalAlpha=1}}
/* pull back and let go */
function grab(o,list,X,Y,R=46){let b=R;for(const d of list){const q=hyp(d.x-X,d.y-Y);if(q<b){b=q;o.k=d}}}
function pull(o){let a=o.sx-o.x,b=o.sy-o.y;const d=hyp(a,b),m=Math.min(d,110);return d<10?null:[a/d*m,b/d*m,m]}
function pullDraw(){for(const o of ptr.values())if(o.k){const v=pull(o);x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(o.k.x,o.k.y,o.k.r+5,0,TAU);x.stroke();if(!v)continue;
  for(let i=1;i<7;i++){x.globalAlpha=1-i*.12;disc(o.k.x+v[0]*i*.34,o.k.y+v[1]*i*.34,6-i*.5,i%2?'#fff':COL[o.p])}x.globalAlpha=1}}
const fling=(d,v,k)=>{d.vx=v[0]*k;d.vy=v[1]*k;sfx('dash')};
/* sliding discs; true while anything moves */
function slide(ds,dt,f,yw){let mv=false;const q=Math.pow(f,dt);
  for(const d of ds){if(!d.vx&&!d.vy)continue;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=q;d.vy*=q;if(hyp(d.vx,d.vy)<8)d.vx=d.vy=0;else mv=true;
    if(d.x<d.r||d.x>W-d.r){d.vx=(d.x<d.r?.85:-.85)*Math.abs(d.vx);d.x=cl(d.x,d.r,W-d.r);sfx('wall',Math.abs(d.vx)*2)}
    if(yw&&!yw(d)&&(d.y<d.r||d.y>H-d.r)){d.vy=(d.y<d.r?.85:-.85)*Math.abs(d.vy);d.y=cl(d.y,d.r,H-d.r);sfx('wall',Math.abs(d.vy)*2)}}
  for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){const a=ds[i],b=ds[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,r=a.r+b.r;if(d>=r)continue;
    const nx=dx/d,ny=dy/d,ma=a.r*a.r,mb=b.r*b.r,o=r-d;a.x-=nx*o*mb/(ma+mb);a.y-=ny*o*mb/(ma+mb);b.x+=nx*o*ma/(ma+mb);b.y+=ny*o*ma/(ma+mb);
    const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const J=-1.92*v/(1/ma+1/mb);a.vx-=J/ma*nx;a.vy-=J/ma*ny;b.vx+=J/mb*nx;b.vy+=J/mb*ny;if(v<-30){sfx('hit',-v);burst(a.x+nx*a.r,a.y+ny*a.r,4,['#fff',SUN],-v*.3,.3)}mv=true}}
  return mv}
const shape=(X,Y,r,n,q,c,a=0)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<n*2;i++){const s=i%2?r*q:r,b=a+i*Math.PI/n-Math.PI/2;x.lineTo(X+Math.cos(b)*s,Y+Math.sin(b)*s)}x.closePath();x.fill()};
const star=(X,Y,r,c='#ffb400')=>shape(X,Y,r,5,.46,c);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
/* walkers in an arena */
function walk(o,p,sp,dt,r){const[a,b]=joy(p);o.vx=a*sp;o.vy=b*sp;o.x=cl(o.x+o.vx*dt,r,W-r);o.y=cl(o.y+o.vy*dt,r,H-r);if(hyp(a,b)>.2)o.a=Math.atan2(b,a)}
Object.assign(POW,{zoom:'Turbo',splat:'Paint bomb',heal:'Fresh ice',triple:'Triple shot',fix:'Repair'});
const T0=(f,a)=>[f(a[0],a[1],a[2],0),f(a[3],a[4],a[5],1)].join('');
const bgr=c=>`<rect width="160" height="96" fill="${c}"/>`;
const PINK='#e0499a',TEAL='#19a7a0';

const BOMBV=[.7,.83,.88,.94]; // hot bomb bot speed by level

/* a playing card; both=true prints the number for each side of the phone */
function card(X,Y,w,h,v,c,both,a=0){x.save();x.translate(X,Y);x.rotate(a);box(-w/2+2,-h/2+5,w,h,11,'#3b0d0a55');box(-w/2,-h/2,w,h,11,c);box(-w/2+4,-h/2+4,w-8,h-8,8,PAPER);
  const num=(y,z,rot)=>{x.save();x.translate(0,y);if(rot)x.rotate(Math.PI);if(v)txt(v,0,1,z,INK);else star(0,0,z*.5,PINK);if(v===6||v===9)box(-z*.24,z*.42,z*.48,3.5,1.5,INK);x.restore()};
  if(both){num(h*.24,h*.38);num(-h*.24,h*.38,1);box(-w/2+12,-1.5,w-24,3,1.5,'#e3cfa6')}else num(-2,h*.5);x.restore()}

games.push(
/* ===================== BRAIN ===================== */
{id:'drop',c:'Brain',name:'Trapdoor four',goal:2,bg:'#17a398',how:'Drop pieces and line up four. Every eighth drop the floor opens and the bottom row falls out.',keys:'mouse',
 init(){S.b=Array(42).fill(0);S.n=0;S.a=null;S.sh=0;S.line=null;newTurn(10)},
 row(b,c){for(let r=5;r>=0;r--)if(!b[r*7+c])return r;return-1},
 at(b,r,c,v){for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[r*7+c];for(const s of[1,-1])for(let k=1;k<4;k++){const R=r+dr*k*s,C=c+dc*k*s;if(R<0||R>5||C<0||C>6||b[R*7+C]!==v)break;l.push(R*7+C)}if(l.length>3)return l}return null},
 go(c){if(S.a||c<0||c>6)return;const r=this.row(S.b,c);if(r<0)return;S.a={c,r,p:S.turn,y:-1,v:0};S.ck=10},
 tap(X,Y){if(mine())this.go(Math.floor((X-12)/48))},
 land(){const{c,r,p}=S.a;S.a=null;S.b[r*7+c]=p+1;sfx('place',p);S.n++;let l=this.at(S.b,r,c,p+1),w=p;
  if(!l&&S.n%8===0){S.b=Array(7).fill(0).concat(S.b.slice(0,35));S.sh=1;sfx('crash');jolt(9);say('Trapdoor!',W/2,H/2,p,SUN,38);
   for(const q of[p,1-p])for(let i=0;i<42&&!l;i++)if(S.b[i]===q+1){l=this.at(S.b,i/7|0,i%7,q+1);if(l)w=q}}
  if(l){S.line=l;point(w)}else if(!S.b.slice(0,7).includes(0))point(-1);else passTurn(10)},
 nm(b,v,d,al,be){let any=false;for(const c of[3,2,4,1,5,0,6]){const r=this.row(b,c);if(r<0)continue;any=true;b[r*7+c]=v;const s=this.at(b,r,c,v)?100+d:d?-this.nm(b,3-v,d-1,-be,-al):(3-Math.abs(3-c))*.1;b[r*7+c]=0;if(s>al)al=s;if(al>=be)break}return any?al:0},
 bot(L){const v=S.turn+1;let b=-1e9,m=3;for(let c=0;c<7;c++){const r=this.row(S.b,c);if(r<0)continue;S.b[r*7+c]=v;const s=(this.at(S.b,r,c,v)?200:-this.nm(S.b,3-v,[0,1,3,5][L],-1e4,1e4))+rnd(0,[60,3,.6,.2][L])-Math.abs(3-c)*.15;S.b[r*7+c]=0;if(s>b){b=s;m=c}}return m},
 step(dt){S.sh=Math.max(0,S.sh-dt*4);if(S.a){S.a.v+=60*dt;S.a.y+=S.a.v*dt;if(S.a.y>=S.a.r)this.land();return}
  if(bots[S.turn]>=0){if((S.bt-=dt)<=0)this.go(this.bot(bots[S.turn]))}else clock(dt,()=>{const o=[0,1,2,3,4,5,6].filter(c=>this.row(S.b,c)>=0);this.go(pick(o))})},
 draw(){const y=H/2-144;big('#0e7d74',1);box(6,y-6,348,300,20,'#0b5e58');const pc=(c,r,v,w)=>face(36+c*48,y+24+r*48,19,v-1,v>1?Math.PI/2:-Math.PI/2);
  for(let i=0;i<42;i++){const l=S.line&&S.line.includes(i);disc(36+i%7*48,y+24+(i/7|0)*48,21,l?SUN:'#084a45')}
  for(let i=0;i<42;i++)if(S.b[i])pc(i%7,(i/7|0)-S.sh,S.b[i]);if(S.a)pc(S.a.c,Math.max(-.6,S.a.y),S.a.p+1);
  const n=8-S.n%8;for(let i=0;i<8;i++)box(12+i*42.4,y+297,38,7,3,i<n?(n<3?RED:SUN):'#084a45');if(phase==='play')turnBar(y-4,y+306,10)},
 art:f=>bgr('#17a398')+[0,1,2,3,4].map(i=>`<circle cx="${24+i*28}" cy="22" r="11" fill="#0b5e58"/>`).join('')+f(24,54,12,0)+f(52,54,12,0)+f(80,54,12,0)+f(108,54,12,1)+f(136,54,12,1)+`<path d="M0 74H52L66 94H0zM160 74H108L94 94H160z" fill="${SUN}"/>`},

{id:'flip',c:'Brain',name:'Flip side',goal:1,aim:'Most territory wins.',bg:'#8f1d18',how:'Trap rival pieces between yours to flip them. Star squares count as three.',keys:'mouse',
 init(){S.b=Array(36).fill(0);S.b[14]=S.b[21]=2;S.b[15]=S.b[20]=1;S.fl=Array(36).fill(0);const g=pick([[7,28],[10,25],[2,33],[12,23],[8,27]]);S.g=g;newTurn(12)},
 fl(b,i,v){if(b[i])return[];const o=[],r=i/6|0,c=i%6;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++){if(!a&&!d)continue;const l=[];let R=r+a,C=c+d;while(R>=0&&R<6&&C>=0&&C<6&&b[R*6+C]===3-v){l.push(R*6+C);R+=a;C+=d}if(l.length&&R>=0&&R<6&&C>=0&&C<6&&b[R*6+C]===v)o.push(...l)}return o},
 mv(b,v){const o=[];for(let i=0;i<36;i++)if(this.fl(b,i,v).length)o.push(i);return o},
 sum(b,v){let n=0;for(let i=0;i<36;i++)if(b[i]===v)n+=S.g.includes(i)?3:1;return n},
 put(b,i,v){const n=b.slice();for(const k of this.fl(b,i,v))n[k]=v;n[i]=v;return n},
 ev(b,v){const w=i=>{const r=i/6|0,c=i%6,e=(r%5?0:1)+(c%5?0:1);return e>1?12:e?2.5:(r===1||r===4)&&(c===1||c===4)?-3:1};let s=0;for(let i=0;i<36;i++)if(b[i])s+=(b[i]===v?1:-1)*(w(i)+(S.g.includes(i)?3:0));return s},
 nm(b,v,d,al,be){const m=this.mv(b,v);if(!d||!m.length)return this.ev(b,v);for(const i of m){const s=-this.nm(this.put(b,i,v),3-v,d-1,-be,-al);if(s>al)al=s;if(al>=be)break}return al},
 go(i){const v=S.turn+1,f=this.fl(S.b,i,v);if(!f.length)return;S.b=this.put(S.b,i,v);f.forEach((k,n)=>S.fl[k]=1+n*.12);S.fl[i]=.6;sfx('place',S.turn);setTimeout(()=>sfx('pad',f.length*2),90);if(f.length>4){jolt(5);say(f.length+' flipped!',W/2,H/2,S.turn,SUN,34)}
  if(this.mv(S.b,3-v).length)passTurn(12);else if(this.mv(S.b,v).length){say('Go again!',W/2,H/2,S.turn,'#fff',32);S.ck=12;S.bt=1}else{const a=this.sum(S.b,1),b=this.sum(S.b,2);point(a===b?-1:a>b?0:1)}},
 tap(X,Y){if(!mine())return;const c=Math.floor((X-18)/54),r=Math.floor((Y-H/2+162)/54);if(c>=0&&c<6&&r>=0&&r<6)this.go(r*6+c)},
 bot(L){const v=S.turn+1,m=this.mv(S.b,v);if(!L)return pick(m);let b=-1e9,k=m[0];for(const i of m){const s=(L===1?this.fl(S.b,i,v).length:-this.nm(this.put(S.b,i,v),3-v,L===2?1:3,-1e4,1e4))+rnd(0,.5);if(s>b){b=s;k=i}}return k},
 step(dt){for(let i=0;i<36;i++)S.fl[i]=Math.max(0,S.fl[i]-dt*4);if(bots[S.turn]>=0){if((S.bt-=dt)<=0)this.go(this.bot(bots[S.turn]))}else clock(dt,()=>this.go(pick(this.mv(S.b,S.turn+1))))},
 draw(){const y=H/2-162;box(12,y-6,336,336,18,'#4f0f0c');const m=mine()?this.mv(S.b,S.turn+1):[];
  for(let i=0;i<36;i++){const X=18+i%6*54,Y=y+(i/6|0)*54;box(X+2,Y+2,50,50,9,(i%6+(i/6|0))%2?'#f7e3c0':'#e8c999');if(S.g.includes(i))star(X+27,Y+28,24,'#19a7a0');if(m.includes(i))disc(X+27,Y+27,8,INK+'44');
   if(S.b[i]){const f=S.fl[i],q=Math.abs(1-2*Math.min(1,f));x.save();x.translate(X+27,Y+27);x.scale(Math.max(.08,f>1?1:q),1);const v=f>.5?3-S.b[i]:S.b[i];face(0,0,20,(f===.6?S.b[i]:v)-1,v>1?Math.PI/2:-Math.PI/2);x.restore();if(S.g.includes(i))star(X+42,Y+42,9,SUN)}}
  pill(this.sum(S.b,1),W-40,H-24,YEL);x.save();x.translate(40,24);if(bots[1]<0)x.rotate(Math.PI);pill(this.sum(S.b,2),0,0,RED);x.restore();if(phase==='play')turnBar(y-6,y+330,12)},
 art:f=>bgr('#8f1d18')+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${13+i%4*34}" y="${14+(i/4|0)*34}" width="32" height="32" rx="6" fill="${i%2^(i/4|0)?'#f7e3c0':'#e8c999'}"/>`).join('')+f(29,30,12,0)+f(63,30,12,1)+f(97,30,12,1)+f(131,30,12,0)+f(63,64,12,0)+f(97,64,12,1)},

{id:'chain',c:'Brain',name:'Chain pop',goal:2,bg:'#3a180e',how:'Add a dot to an empty or own tile. Full tiles burst and convert their neighbours. Volcano tiles burst at two.',keys:'mouse',
 init(){S.o=Array(30).fill(-1);S.d=Array(30).fill(0);S.n=0;S.w=0;S.pop=Array(30).fill(0);const k=pick([[11,18],[12,17],[7,22],[13,16]]);S.v=k;S.run=false;newTurn(10)},
 nb(i){const r=i/5|0,c=i%5,o=[];if(r)o.push(i-5);if(r<5)o.push(i+5);if(c)o.push(i-1);if(c<4)o.push(i+1);return o},
 cap(i){return S.v.includes(i)?2:this.nb(i).length},
 wave(o,d,p){const f=[];for(let i=0;i<30;i++)if(d[i]>=this.cap(i))f.push(i);for(const i of f){d[i]=Math.max(0,d[i]-this.cap(i));if(!d[i])o[i]=-1}for(const i of f)for(const k of this.nb(i)){d[k]++;o[k]=p}return f},
 go(i){const p=S.turn;if(S.run||S.o[i]===1-p)return;S.o[i]=p;S.d[i]++;S.pop[i]=1;S.n++;S.run=true;S.w=.14;S.k=0;sfx('place',p)},
 tap(X,Y){if(!mine())return;const c=Math.floor((X-20)/64),r=Math.floor((Y-H/2+192)/64);if(c>=0&&c<5&&r>=0&&r<6)this.go(r*5+c)},
 bot(L){const p=S.turn,ev=(o,d)=>{let s=0;for(let i=0;i<30;i++)if(o[i]>=0){const c=this.cap(i),risk=o[i]===p&&this.nb(i).some(k=>o[k]===1-p&&d[k]>=this.cap(k)-1);s+=(o[i]===p?1:-1)*(d[i]+1)-(risk?d[i]+1:0)+(o[i]===p&&d[i]===c-1&&!risk?.8:0)}return s};
  const run=(i,q,O,D)=>{const o=O.slice(),d=D.slice();o[i]=q;d[i]++;for(let k=0;k<50&&this.wave(o,d,q).length;k++)if(!o.includes(1-q))break;return[o,d]};
  const m=[];for(let i=0;i<30;i++)if(S.o[i]!==1-p)m.push(i);if(!L&&Math.random()<.6)return pick(m);let b=-1e9,k=m[0];
  for(const i of m){const[o,d]=run(i,p,S.o,S.d);let s=S.n>1&&!o.includes(1-p)?1e4:ev(o,d);if(L>2&&s<1e4){let w=1e9;for(let j=0;j<30;j++)if(o[j]!==p){const[a,c]=run(j,1-p,o,d);w=Math.min(w,a.includes(p)?ev(a,c):-1e4)}s=w}s+=rnd(0,[4,3,.9,.4][L]);if(s>b){b=s;k=i}}return k},
 step(dt){for(let i=0;i<30;i++)S.pop[i]=Math.max(0,S.pop[i]-dt*5);
  if(S.run){if((S.w-=dt)>0)return;const p=S.turn,f=this.wave(S.o,S.d,p);if(f.length){S.k++;S.w=.17;sfx('pad',S.k*2);for(const i of f){S.pop[i]=1;burst(52+i%5*64,H/2-160+(i/5|0)*64,7,[COL[p],'#fff',SUN],190,.4)}jolt(Math.min(10,1+S.k));if(S.k===4)say('Chain!',W/2,H/2,p,SUN,40);if(S.k===9)say('Massive!',W/2,H/2,p,PINK,44)}
   if(S.n>1&&!S.o.includes(1-p)){S.run=false;return point(p)}if(!f.length||S.k>60){S.run=false;passTurn(10)}return}
  if(bots[S.turn]>=0){if((S.bt-=dt)<=0)this.go(this.bot(bots[S.turn]))}else clock(dt,()=>{const m=[];for(let i=0;i<30;i++)if(S.o[i]!==1-S.turn)m.push(i);this.go(pick(m))})},
 draw(){const y=H/2-192;for(let i=0;i<30;i++){const X=20+i%5*64,Y=y+(i/5|0)*64,o=S.o[i],n=S.d[i],v=S.v.includes(i),hot=n===this.cap(i)-1;box(X+2,Y+2,60,60,13,v?'#a3491d':'#623422');if(v){shape(X+32,Y+32,25,8,.72,'#ff8a3c55')}
   if(o>=0&&n){const w=hot?Math.sin(performance.now()/60+i)*1.3:0,r=23+S.pop[i]*7;disc(X+32+w,Y+32,r,COL[o]);const P=n===1?[[0,0]]:n===2?[[-8,0],[8,0]]:n===3?[[0,-8],[-8,6],[8,6]]:[[-7,-7],[7,-7],[-7,7],[7,7]];for(const q of P)disc(X+32+w+q[0],Y+32+q[1],5.2,ON[o])}}
  if(phase==='play'&&!S.run)turnBar(y,y+384,10)},
 art:()=>bgr('#3a180e')+[0,1,2,3,4,5].map(i=>`<rect x="${22+i%3*40}" y="${9+(i/3|0)*40}" width="37" height="37" rx="9" fill="#623422"/>`).join('')+`<circle cx="41" cy="28" r="14" fill="${YEL}"/><circle cx="35" cy="28" r="4" fill="${INK}"/><circle cx="47" cy="28" r="4" fill="${INK}"/><circle cx="121" cy="68" r="14" fill="${RED}"/><circle cx="121" cy="68" r="4" fill="#fff"/><path d="M81 40l7 14 16-5-7 14 14 9-16 3 1 16-15-9-14 9 1-16-16-3 14-9-7-14 16 5z" fill="${SUN}"/>`},

{id:'boxes',c:'Brain',name:'Treasure boxes',goal:1,aim:'Most treasure wins.',bg:'#4a2415',how:'Draw one line a turn. Close a box to claim it and go again. Gems are worth three, skulls cost two.',keys:'mouse',
 init(){S.e=Array(40).fill(-1);S.b=Array(16).fill(-1);S.v=Array(16).fill(1);const q=shuf([...Array(16).keys()]);S.v[q[0]]=S.v[q[1]]=3;S.v[q[2]]=-2;S.sc=[0,0];S.pop=0;newTurn(10)},
 ed:i=>{const r=i/4|0,c=i%4;return[r*4+c,r*4+4+c,20+r*5+c,21+r*5+c]},
 pos(i){return i<20?[24+(i%4+.5)*78,H/2-156+(i/4|0)*78]:[24+(i-20)%5*78,H/2-156+(((i-20)/5|0)+.5)*78]},
 cnt(e,b){return this.ed(b).filter(k=>e[k]>=0).length},
 gain(e,k){const f=e.slice();f[k]=0;let g=0,n=0;for(let b=0;b<16;b++)if(this.ed(b).includes(k)&&this.cnt(f,b)===4){g+=S.v[b];n++}return[g,n,f]},
 go(k){if(S.e[k]>=0)return;const p=S.turn;S.e[k]=p;S.last=k;sfx('tock',p?620:760);let n=0;for(let b=0;b<16;b++)if(S.b[b]<0&&this.cnt(S.e,b)===4){S.b[b]=p;n++;S.sc[p]+=S.v[b];const X=63+b%4*78,Y=H/2-117+(b/4|0)*78;burst(X,Y,12,[COL[p],SUN,'#fff'],190,.5);sfx(S.v[b]<0?'foul':S.v[b]>1?'item':'pop');if(S.v[b]!==1)say(S.v[b]>0?'+3':'-2',X,Y,p,S.v[b]>0?SUN:'#fff',34)}
  if(!S.e.includes(-1))return point(S.sc[0]>S.sc[1]?0:1);if(n){S.ck=10;S.bt=.55}else passTurn(10)},
 tap(X,Y){if(!mine())return;let b=36,k=-1;for(let i=0;i<40;i++)if(S.e[i]<0){const[a,c]=this.pos(i),d=hyp(a-X,c-Y);if(d<b){b=d;k=i}}if(k>=0)this.go(k)},
 bot(L){const o=[];for(let i=0;i<40;i++)if(S.e[i]<0)o.push(i);if(!L&&Math.random()<.5)return pick(o);let b=-1e9,m=o[0];
  for(const k of o){let[g,n,f]=this.gain(S.e,k),s=g*3+n*.5;if(!n&&L){let loss=0,go=true;while(go){go=false;for(let i=0;i<40;i++)if(f[i]<0){const[a,c]=this.gain(f,i);if(c&&(a>0||L<3)){loss+=a;f[i]=0;go=true;break}}if(L===1)break}s-=loss*2}s+=rnd(0,.4);if(s>b){b=s;m=k}}return m},
 step(dt){if(bots[S.turn]>=0){if((S.bt-=dt)<=0)this.go(this.bot(bots[S.turn]))}else clock(dt,()=>{const o=[];for(let i=0;i<40;i++)if(S.e[i]<0)o.push(i);this.go(pick(o))})},
 draw(){const y=H/2-156;for(let b=0;b<16;b++){const X=24+b%4*78,Y=y+(b/4|0)*78,o=S.b[b],v=S.v[b];box(X+7,Y+7,64,64,12,o<0?'#6e3d27':COL[o]+'44');if(o>=0)face(X+39,Y+40,19,o,-Math.PI/2);
    if(v===3){const q=o<0?0:22,z=o<0?1:.5;x.save();x.translate(X+39+q,Y+39+q);x.scale(z,z);poly('#19c3bd',-18,-6,-9,-17,9,-17,18,-6,0,18);poly('#8ff0ea',-9,-6,-4,-17,9,-17,6,-6);x.restore()}
    if(v===-2){const q=o<0?0:22,z=o<0?1:.5;x.save();x.translate(X+39+q,Y+39+q);x.scale(z,z);disc(0,-3,16,'#efe2cf');box(-8,6,16,12,3,'#efe2cf');disc(-6,-3,4.5,INK);disc(6,-3,4.5,INK);x.restore()}}
  for(let i=0;i<40;i++){const[a,b]=this.pos(i),h=i<20,o=S.e[i],c=o<0?'#8f583c':COL[o],t=i===S.last?12:o<0?5:9;h?box(a-34,b-t/2,68,t,t/2,c):box(a-t/2,b-34,t,68,t/2,c)}
  for(let i=0;i<25;i++)disc(24+i%5*78,y+(i/5|0)*78,8,PAPER);pill(S.sc[0],W-34,H-22,YEL);x.save();x.translate(34,22);if(bots[1]<0)x.rotate(Math.PI);pill(S.sc[1],0,0,RED);x.restore();if(phase==='play')turnBar(y-10,y+322,10)},
 art:f=>bgr('#4a2415')+`<rect x="50" y="18" width="60" height="60" rx="8" fill="${YEL}44"/>`+f(80,50,18,0)+`<path d="M50 18H110V78" stroke="${YEL}" stroke-width="8" fill="none"/><path d="M50 18V78H110M110 18H160M110 78H160" stroke="${RED}" stroke-width="8" fill="none"/>`+[[50,18],[110,18],[50,78],[110,78]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="8" fill="#fff8e3"/>`).join('')+'<path d="M20 38l8-9h12l8 9-14 17z" fill="#19c3bd" transform="translate(-8 6)"/>'},

{id:'heist',c:'Brain',name:'Hat heist',goal:1,aim:'Most pairs wins.',bg:'#6b2c12',how:'Find matching hats. The pink thief pair steals one of your rival’s pairs. Miss three and two cards swap places.',keys:'mouse',
 init(){S.c=shuf([...Array(20).keys()].map(i=>i>>1));S.st=Array(20).fill(0);S.f=[];S.sc=[0,0];S.m=0;S.w=0;S.mem=[{},{}];S.sw=null;newTurn(8)},
 xy:i=>[36+i%4*76+30,H/2-210+(i/4|0)*85+37],
 go(i){if(S.w>0||S.sw||S.st[i]||S.f.length>1)return;S.st[i]=1;S.f.push(i);sfx('flip');for(const p of[0,1])if(Math.random()<[.35,.6,.82,.97][Math.max(0,bots[p])])S.mem[p][i]=S.c[i];S.ck=8;S.bt=.6;if(S.f.length>1)S.w=.75},
 tap(X,Y){if(!mine())return;for(let i=0;i<20;i++){const[a,b]=this.xy(i);if(Math.abs(X-a)<37&&Math.abs(Y-b)<42)return this.go(i)}},
 bot(){const p=S.turn,m=S.mem[p],o=[...Array(20).keys()].filter(i=>!S.st[i]),k=o.filter(i=>i in m);if(S.f.length){const t=k.find(i=>m[i]===S.c[S.f[0]]);return t??pick(o.filter(i=>!(i in m)).length?o.filter(i=>!(i in m)):o)}
  for(const i of k)if(k.some(j=>j!==i&&m[j]===m[i]))return i;const u=o.filter(i=>!(i in m));return pick(u.length?u:o)},
 step(dt){if(S.sw){S.sw.t+=dt*2;if(S.sw.t>=1){const{a,b}=S.sw;[S.c[a],S.c[b]]=[S.c[b],S.c[a]];for(const m of S.mem){const t=m[a];if(b in m)m[a]=m[b];else delete m[a];if(t!=null)m[b]=t;else delete m[b]}S.sw=null}return}
  if(S.w>0){if((S.w-=dt)<=0){const[a,b]=S.f,p=S.turn;S.f=[];if(S.c[a]===S.c[b]){S.st[a]=S.st[b]=2+p;S.sc[p]++;S.lm=p;sfx('item');for(const i of[a,b]){const[X,Y]=this.xy(i);burst(X,Y,12,[COL[p],SUN,'#fff'],200,.5)}
     if(S.c[a]===9&&S.sc[1-p]){S.sc[1-p]--;S.sc[p]++;say('Stolen!',W/2,H/2,p,PINK,42);jolt(8)}
     if(S.st.every(q=>q>1))point(S.sc[0]===S.sc[1]?S.lm:S.sc[0]>S.sc[1]?0:1);S.ck=8;S.bt=.6}
    else{S.st[a]=S.st[b]=0;sfx('tock',240);if(++S.m%3===0){const o=shuf([...Array(20).keys()].filter(i=>!S.st[i]));if(o.length>3){S.sw={a:o[0],b:o[1],t:0};sfx('dash');say('Swap!',W/2,H/2,p,'#fff',30)}}passTurn(8)}}return}
  if(bots[S.turn]>=0){if((S.bt-=dt)<=0)this.go(this.bot())}else clock(dt,()=>{if(S.f.length){S.st[S.f[0]]=0;S.f=[]}passTurn(8)})},
 draw(){for(let i=0;i<20;i++){let[a,b]=this.xy(i);const s=S.st[i],c=S.c[i];if(S.sw&&(i===S.sw.a||i===S.sw.b)){const[u,v]=this.xy(i===S.sw.a?S.sw.b:S.sw.a),t=S.sw.t;a=a+(u-a)*t;b=b+(v-b)*t}
   if(s>1){x.globalAlpha=.3;box(a-34,b-38,68,76,12,COL[s-2]);x.globalAlpha=1;continue}
   box(a-34,b-35,68,76,12,'#3b0d0a44');box(a-34,b-38,68,76,12,s?(c===9?'#ffb8dc':PAPER):RED);if(!s){star(a,b,20,YEL);continue}
   if(c===9){face(a,b+8,19,1,0,0,4);box(a-15,b+1,30,8,4,INK);disc(a-7,b+5,3,'#fff');disc(a+7,b+5,3,'#fff')}else if(c<8)face(a,b+10,18,0,-1,0,c+1);else face(a,b+10,18,1,-1,0,3)}
  const y=H/2-214;pill(S.sc[0],W-30,H-20,YEL);x.save();x.translate(30,20);if(bots[1]<0)x.rotate(Math.PI);pill(S.sc[1],0,0,RED);x.restore();if(phase==='play')turnBar(y+2,y+418,8)},
 art:f=>bgr('#6b2c12')+[0,1,2,3].map(i=>`<rect x="${12+i*35}" y="${i%2?26:14}" width="31" height="54" rx="7" fill="${i===1||i===2?PAPER:RED}"/>`).join('')+f(62,56,11,0)+f(97,44,11,0)+`<path d="M54 46l8-20 8 20zM89 34l8-20 8 20z" fill="${TEAL}"/>`},

{id:'dice',c:'Brain',name:'Greedy dice',goal:1,aim:'First to bank 50 wins.',bg:'#4a2012',how:'Keep rolling to grow the pot, then bank it. A bomb loses the pot. Doubles double it.',keys:'mouse',
 init(){S.sc=[0,0];S.pot=0;S.d=[3,5];S.r=0;S.b=0;newTurn(9)},
 bt:h=>({y:h-104,h:62}),
 roll(){if(S.r>0||S.b>0)return;S.r=.55;S.ck=9;sfx('roll')},
 bank(){if(S.r>0||S.b>0||!S.pot)return;const p=S.turn;S.sc[p]+=S.pot;say('+'+S.pot,W/2,p?H*.3:H*.7,p,SUN,46);S.pot=0;sfx('coin');if(S.sc[p]>=50)return point(p);passTurn(9)},
 down(p,X,Y){if(!mine()||p!==S.turn)return;const[a,b]=loc(p,X,Y),g=this.bt(H/2);if(b>g.y-8&&b<g.y+g.h+8)a<W/2?this.roll():this.bank()},
 step(dt){if(S.b>0){if((S.b-=dt)<=0)passTurn(9);return}
  if(S.r>0){if(Math.random()<dt*22)S.d=[1+Math.random()*6|0,1+Math.random()*6|0];if((S.r-=dt)<=0){const a=1+Math.random()*6|0,b=1+Math.random()*6|0;S.d=[a,b];if(a===1||b===1){S.pot=0;S.b=1.1;sfx('boom');jolt(12);burst(W/2,H/2,30,[INK,'#ff8a3c',SUN],320,.7);say('Boom!',W/2,S.turn?H*.3:H*.7,S.turn,'#fff',44)}
    else{S.pot+=a+b;sfx('place',0);if(a===b){S.pot*=2;sfx('item');say('Pot doubled!',W/2,S.turn?H*.3:H*.7,S.turn,SUN,32)}S.bt=rnd(.6,1)}}return}
  const L=bots[S.turn];if(L>=0){if((S.bt-=dt)<=0){const me=S.sc[S.turn],op=S.sc[1-S.turn],t=me+S.pot>=50?0:L>2?(op>38?50-me:21+(op-me)/6):[7,12,17][L];S.pot>=t&&S.pot?this.bank():this.roll()}}else clock(dt,()=>S.pot?this.bank():this.roll())},
 die(X,Y,n,a){x.save();x.translate(X,Y);x.rotate(a);box(-33,-29,70,70,16,'#3b0d0a44');box(-35,-35,70,70,16,'#fff');if(n===1){disc(0,3,19,INK);x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(8,-14);x.quadraticCurveTo(14,-26,22,-22);x.stroke();star(24,-23,8,'#ff8a3c');disc(-6,-3,5,'#fff')}else for(const[q,w]of{2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n])disc(q*18,w*18,6.5,INK);x.restore()},
 draw(){box(24,H/2-58,W-48,116,30,'#2e120a');const w=S.r>0;for(const i of[0,1])this.die(W/2+(i?96:-96),H/2,S.d[i],w?performance.now()/70+i:i?.12:-.1);disc(W/2,H/2,42,SUN);txt(S.pot,W/2,H/2+2,40,INK,S.turn&&bots[1]<0);
  for(const p of[0,1])side(p,h=>{const g=this.bt(h),on=phase==='play'&&S.turn===p;x.globalAlpha=on?1:.35;box(18,g.y+5,156,g.h,18,'#3b0d0a55');box(186,g.y+5,156,g.h,18,'#3b0d0a55');box(18,g.y,156,g.h,18,COL[p]);box(186,g.y,156,g.h,18,S.pot?SUN:'#d9b7a0');txt('Roll',96,g.y+32,30,ON[p]);txt('Bank '+(S.pot||''),264,g.y+32,28,INK);x.globalAlpha=1;
   box(18,h-28,W-36,14,7,'#2e120a');box(18,h-28,Math.max(14,(W-36)*Math.min(1,S.sc[p]/50)),14,7,COL[p]);txt(S.sc[p],W/2,h-21,16,!p&&S.sc[p]>24?INK:'#fff');if(on&&bots[p]<0){box(18,g.y-14,Math.max(8,324*S.ck/9),6,3,'#fff')}})},
 art:()=>bgr('#4a2012')+`<g transform="rotate(-12 52 48)"><rect x="24" y="20" width="56" height="56" rx="12" fill="#fff"/><circle cx="40" cy="36" r="6" fill="${INK}"/><circle cx="52" cy="48" r="6" fill="${INK}"/><circle cx="64" cy="60" r="6" fill="${INK}"/></g><g transform="rotate(14 112 48)"><rect x="84" y="20" width="56" height="56" rx="12" fill="#fff"/><circle cx="110" cy="52" r="17" fill="${INK}"/><path d="M118 36q6-10 13-6" stroke="${INK}" stroke-width="5" fill="none"/><circle cx="131" cy="29" r="6" fill="#ff8a3c"/></g>`},

{id:'blitz',c:'Brain',name:'Brain blitz',goal:5,bg:'#0f7c8c',how:'Sums, sizes and counting. Tap the right answer first. A wrong tap gives the point away.',keys:'mouse',
 init(){const t=Math.random()*5|0,R=(a,b)=>a+Math.random()*(b-a+1)|0;let q,a,o;S.st=[];
  if(t===0){const m=R(6,29),n=R(4,19);q=m+' + '+n;a=m+n}else if(t===1){const m=R(14,45),n=R(3,13);q=m+' - '+n;a=m-n}else if(t===2){const m=R(3,9),n=R(3,9);q=m+' x '+n;a=m*n}
  else if(t===3){a=R(5,11);q='How many stars?';for(let i=0;i<a;i++){let k,n=0;do k=[rnd(-46,46),rnd(-46,46)];while(n++<60&&(hyp(...k)>48||S.st.some(s=>hyp(s[0]-k[0],s[1]-k[1])<21)));S.st.push(k)}}
  else{const b=Math.random()<.5;q=b?'Biggest?':'Smallest?';const s=new Set();while(s.size<3)s.add(R(12,98));o=[...s];a=b?Math.max(...o):Math.min(...o)}
  if(!o){const s=new Set([a]);while(s.size<3){const v=a+pick([-10,-3,-2,-1,1,2,3,10]);if(v>0)s.add(v)}o=shuf([...s])}
  S.q=q;S.a=a;S.o=o;S.ch=[-1,-1];S.t=0;S.bt=[0,1].map(p=>[3.4,2.3,1.5,1][Math.max(0,bots[p])]*rnd(.75,1.35))},
 ans(p,i){if(phase!=='play'||S.ch[p]>=0)return;S.ch[p]=i;if(S.o[i]===S.a){sfx('star');point(p)}else{sfx('foul');point(1-p)}},
 down(p,X,Y){const[a,b]=loc(p,X,Y),h=H/2;if(b>h-122&&b<h-38)this.ans(p,cl(Math.floor((a-12)/112),0,2))},
 step(dt){S.t+=dt;for(const p of[0,1])if(bots[p]>=0&&(S.bt[p]-=dt)<=0&&phase==='play'){const g=S.o.indexOf(S.a);this.ans(p,Math.random()<[.75,.88,.95,.98][bots[p]]?g:(g+1)%3)}},
 draw(){box(0,H/2-3,W,6,0,'#0a5a66');disc(W/2+3,H/2+6,64,'#3b0d0a44');disc(W/2,H/2,64,PAPER);if(S.st.length)for(const s of S.st)star(W/2+s[0],H/2+s[1],11);else{face(W/2-24,H/2,20,0,0,0);face(W/2+24,H/2,20,1,Math.PI,0)}
  for(const p of[0,1])side(p,h=>{const c=(64+h-122)/2+2;txt(S.q,W/2,c,Math.min(38,h-196),'#fff');S.o.forEach((o,i)=>{const X=12+i*112,ch=S.ch[p]===i,ok=phase!=='play'&&o===S.a;box(X+4,h-111,104,66,18,'#3b0d0a55');box(X+4,h-116,104,66,18,ok?SUN:ch?'#8b8399':COL[p]);txt(o,X+56,h-82,32,ok?INK:ch?'#fff':ON[p])});for(let i=0;i<goalOf(this);i++)disc(W/2-40+i*20,h-22,6,i<score[p]?SUN:'#0a5a66')})},
 art:()=>bgr('#0f7c8c')+`<text x="80" y="44" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="34" fill="#fff">7 x 8</text>`+['54','56','58'].map((t,i)=>`<rect x="${14+i*46}" y="56" width="40" height="28" rx="8" fill="${i===1?SUN:YEL}"/><text x="${34+i*46}" y="77" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="19" fill="${INK}">${t}</text>`).join('')},

/* ===================== QUICK ===================== */
{id:'odd',c:'Quick',name:'Odd hat out',goal:5,bg:'#ffe8c4',how:'One face is different. Spot it on your side and tap it first. A wrong tap locks you for a second.',keys:'mouse',
 init(){S.k=Math.random()*4|0;S.i=Math.random()*12|0;S.h=1+Math.random()*8|0;do S.h2=Math.random()*9|0;while(S.h2===S.h);S.p=Math.random()*2|0;S.l=[0,0];S.bt=[0,1].map(p=>[3.6,2.5,1.65,1.1][Math.max(0,bots[p])]*rnd(.7,1.4))},
 xy:(i,h)=>[45+i%4*90,h*.2+(i/4|0)*(h*.29)+8],
 hit(p,i){if(phase!=='play'||S.l[p]>0)return;if(i===S.i)point(p);else{S.l[p]=1;sfx('foul')}},
 down(p,X,Y){const[a,b]=loc(p,X,Y),h=H/2;let m=60,k=-1;for(let i=0;i<12;i++){const[u,v]=this.xy(i,h),d=hyp(u-a,v-b);if(d<m){m=d;k=i}}if(k>=0)this.hit(p,k)},
 step(dt){for(const p of[0,1]){S.l[p]-=dt;if(bots[p]>=0&&(S.bt[p]-=dt)<=0)this.hit(p,S.i)}},
 draw(){box(0,H/2-4,W,8,0,'#d79a62');for(const p of[0,1])side(p,h=>{x.globalAlpha=S.l[p]>0?.4:1;for(let i=0;i<12;i++){const[u,v]=this.xy(i,h),o=i===S.i,k=o?S.k:-1;if(phase==='point'&&o)disc(u,v-4,36,SUN);face(u,v,h>300?22:18,k===1?1-S.p:S.p,k===2?Math.PI:0,k===3?Math.PI:0,k===0?S.h2:S.h)}x.globalAlpha=1;for(let i=0;i<goalOf(this);i++)disc(W/2-40+i*20,h-14,6,i<score[p]?INK:'#d79a62')})},
 art:f=>bgr('#ffe8c4')+f(34,36,14,0)+f(80,36,14,0)+f(126,36,14,0)+f(34,74,14,0)+`<circle cx="80" cy="72" r="22" fill="${SUN}"/>`+f(80,74,14,1)+f(126,74,14,0)+[[34,36],[80,36],[126,36],[34,74],[126,74]].map(q=>`<path d="M${q[0]-7} ${q[1]-11}l7-14 7 14z" fill="${TEAL}"/>`).join('')},

{id:'bonk',c:'Quick',name:'Bonk',goal:2,aim:'First to 12 bonks wins the round. Two rounds win.',bg:'#7a4a2b',how:'Bonk your rival’s face when it pops up. Leave your own colour alone. Gold pops up for both: fastest hand gets three.',keys:'mouse',
 init(){S.h=[0,1].map(()=>Array(6).fill(null));S.c=[0,0];S.t=0;S.n=.5;S.gn=rnd(4,6);S.bk=[];S.st=[0,0]},
 xy:(i,h)=>[W*(1+2*(i%3))/6,h*(i<3?.37:.73)],
 hit(p,i){const m=S.h[p][i];if(phase!=='play'||S.st[p]>0)return;const[a,b]=this.xy(i,H/2),X=p?W-a:a,Y=p?H/2-b:H/2+b;S.bk.push({x:X,y:Y,t:.2});if(!m)return sfx('tock',200);
  if(m.k===2){S.h[1-p][i]=null;S.c[p]+=3;say('+3',X,Y,p,SUN,40);sfx('item')}else if(m.k){S.c[p]=Math.max(0,S.c[p]-2);S.st[p]=.5;say('-2',X,Y,p,'#fff',32);sfx('foul')}else{S.c[p]++;sfx('bump',200)}
  S.h[p][i]=null;burst(X,Y,10,[m.k===2?SUN:COL[m.k?p:1-p],'#fff'],220,.4);if(S.c[p]>=12)point(p)},
 down(p,X,Y){const[a,b]=loc(p,X,Y),h=H/2;for(let i=0;i<6;i++){const[u,v]=this.xy(i,h);if(hyp(u-a,v-b)<50)return this.hit(p,i)}},
 step(dt){S.t+=dt;for(const b of S.bk)b.t-=dt;S.bk=S.bk.filter(b=>b.t>0);const life=Math.max(.75,1.35-S.t*.02);
  const add=(p,i,k)=>{const L=bots[p];S.h[p][i]={k,t:life*(k===2?1.1:1),l:life,b:L>=0&&(k!==1?Math.random()<[.62,.78,.9,.97][L]:Math.random()<[.16,.08,.03,.01][L])?[.72,.55,.42,.31][L]*rnd(.8,1.3):99}};
  if((S.n-=dt)<=0){S.n=Math.max(.36,.72-S.t*.012);const i=Math.random()*6|0;if(!S.h[0][i]&&!S.h[1][i]){const k=Math.random()<.24?1:0;add(0,i,k);add(1,i,k);sfx('tock',500)}}
  if((S.gn-=dt)<=0){S.gn=rnd(5,8);const i=Math.random()*6|0;add(0,i,2);add(1,i,2);sfx('star')}
  for(const p of[0,1]){S.st[p]-=dt;for(let i=0;i<6;i++){const m=S.h[p][i];if(!m)continue;m.t-=dt;m.b-=dt;if(m.b<=0){m.b=99;this.hit(p,i);if(phase!=='play')return}else if(m.t<=0)S.h[p][i]=null}}},
 draw(){box(0,H/2-4,W,8,0,'#54301a');for(const p of[0,1])side(p,h=>{for(let i=0;i<6;i++){const[u,v]=this.xy(i,h),m=S.h[p][i];x.fillStyle='#43240f';x.beginPath();x.ellipse(u,v+18,46,20,0,0,TAU);x.fill();if(m){const e=Math.min(1,(m.l*1.1-m.t+.02)*9,m.t*9);x.save();x.beginPath();x.rect(u-60,v-90,120,108);x.ellipse(u,v+18,46,20,0,0,Math.PI);x.clip();if(m.k===2){const Y=v+50-e*50;disc(u,Y,30,'#0f8f7f');disc(u-2,Y-3,27,SUN);star(u,Y,18,'#fff')}else face(u,v+56-e*56,29,m.k?p:1-p,Math.PI/2,0,0);x.restore()}}
   if(S.st[p]>0)txt('Ouch',W/2,h*.55,40,'#fff');box(24,h-18,W-48,10,5,'#54301a');box(24,h-18,Math.max(10,(W-48)*Math.min(1,S.c[p]/12)),10,5,COL[p])});
  for(const b of S.bk){x.globalAlpha=b.t*5;shape(b.x,b.y,52-b.t*90,9,.6,'#fff');x.globalAlpha=1}},
 art:f=>bgr('#7a4a2b')+`<ellipse cx="50" cy="74" rx="34" ry="13" fill="#43240f"/><ellipse cx="118" cy="74" rx="34" ry="13" fill="#43240f"/>`+f(50,52,22,1)+`<circle cx="118" cy="50" r="22" fill="${SUN}"/><path d="M118 34l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/><path d="M20 87h60M88 87h60" stroke="#7a4a2b" stroke-width="12"/>`},

{id:'count',c:'Quick',name:'Number rush',goal:2,bg:'#4a2012',how:'Tap 1 to 12 in order before your rival. When you reach 7, their board gets scrambled.',keys:'mouse',
 init(){const o=shuf([...Array(12).keys()].map(i=>i+1));S.o=[o.slice(),o.slice()];S.n=[1,1];S.l=[0,0];S.sp=[0,0];S.bt=[0,1].map(p=>rnd(.8,1.4))},
 hit(p,i){if(phase!=='play'||S.l[p]>0||S.o[p][i]<S.n[p])return;if(S.o[p][i]!==S.n[p]){S.l[p]=.7;return sfx('foul')}S.n[p]++;sfx('pad',S.n[p]);if(S.n[p]===13)return point(p);
  if(S.n[p]===7){S.o[1-p]=shuf(S.o[1-p]);S.sp[1-p]=1;say('Scrambled!',W/2,p?H*.75:H*.25,1-p,SUN,38);sfx('dash')}},
 down(p,X,Y){const[a,b]=loc(p,X,Y),h=H/2,g=(h-34)/3;if(b<6)return;this.hit(p,cl(Math.floor((b-10)/g),0,2)*4+cl(Math.floor((a-10)/85),0,3))},
 step(dt){for(const p of[0,1]){S.l[p]-=dt;S.sp[p]=Math.max(0,S.sp[p]-dt*3);const L=bots[p];if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[1.35,1,.74,.54][L]*rnd(.7,1.3);this.hit(p,S.o[p].indexOf(S.n[p]))}}},
 draw(){for(const p of[0,1])side(p,h=>{const g=(h-34)/3;S.o[p].forEach((v,i)=>{const X=10+i%4*85,Y=10+(i/4|0)*g,done=v<S.n[p];x.save();x.translate(X+42.5,Y+g/2);x.rotate(S.sp[p]*3);if(!done)box(-38,-g/2+9,76,g-9,16,'#3b0d0a55');box(-38,-g/2+4,76,g-9,16,done?'#63301e':S.l[p]>0?'#8b8399':i%2?COL[p]:p?'#ff6a57':'#ffd95e');if(!done)txt(v,0,0,34,ON[p]);x.restore()});box(14,h-16,W-28,8,4,'#2e120a');box(14,h-16,Math.max(8,(W-28)*(S.n[p]-1)/12),8,4,SUN)})},
 art:()=>bgr('#4a2012')+[3,1,4,2,6,5].map((n,i)=>`<rect x="${16+i%3*44}" y="${10+(i/3|0)*40}" width="40" height="35" rx="9" fill="${n===1?SUN:i%2?RED:YEL}"/><text x="${36+i%3*44}" y="${36+(i/3|0)*40}" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="24" fill="${n===1||i%2===0?INK:'#fff'}">${n}</text>`).join('')},

{id:'cards',c:'Quick',name:'Card storm',goal:2,bg:'#0f6b5c',how:'No turns, just speed. Tap a card that is one higher or one lower than a middle pile. Stars go on anything. Four quick cards in a row freeze your rival. First to get rid of 15 cards wins.',keys:'mouse',
 init(){const d=()=>{const q=[];for(let i=0;i<14;i++)q.push(1+i%9);q.push(0);return shuf(q)};S.dk=[d(),d()];S.h=S.dk.map(q=>q.splice(0,5));S.c=[1+Math.random()*9|0,1+Math.random()*9|0];S.sh=S.c.slice();S.fl=[];S.fz=[0,0];S.no=[0,0];S.bad=[-1,-1];S.cb=[0,0];S.ct=[0,0];S.idle=[0,0];S.st=0;S.dl=[0,0];S.bt=[0,1].map(()=>rnd(.9,1.5));S.sw=0},
 fits:(v,c)=>v===0||c===0||Math.abs(v-c)===1||Math.abs(v-c)===8,
 slot:(p,i)=>{const a=40+i*70,b=H/2-64;return p?[W-a,H/2-b]:[a,H/2+b]},
 pile:i=>[W/2+(i?58:-58),H/2],
 can(p){return S.h[p].findIndex(v=>v!=null&&(this.fits(v,S.c[0])||this.fits(v,S.c[1])))},
 left:p=>S.dk[p].length+S.h[p].filter(v=>v!=null).length,
 hit(p,i){const v=S.h[p][i];if(phase!=='play'||v==null||S.fz[p]>0||S.no[p]>0||S.sw>0)return;const k=[0,1].filter(j=>this.fits(v,S.c[j]));
  if(!k.length){S.no[p]=.45;S.bad[p]=i;S.cb[p]=0;return sfx('foul')}
  const j=k.length>1&&S.h[p].some((u,n)=>n!==i&&u!=null&&this.fits(u,S.c[0]))?1:k[0],[a,b]=this.slot(p,i),[X,Y]=this.pile(j);S.c[j]=v;S.fl.push({a,b,X,Y,t:0,v,p,j});S.h[p][i]=S.dk[p].length?S.dk[p].pop():null;S.dl[p]=1;S.idle[p]=0;
  S.cb[p]=S.ct[p]>0?S.cb[p]+1:1;S.ct[p]=1.5;sfx('pad',S.cb[p]*2+3);
  if(S.cb[p]===4){S.cb[p]=0;S.fz[1-p]=1.3;sfx('star');jolt(8);say('Storm!',W/2,p?H*.36:H*.64,p,SUN,42)}
  if(!this.left(p))point(p);else if(this.left(p)===3){say('3 left!',W/2,p?H*.64:H*.36,1-p,'#fff',30);sfx('match')}},
 down(p,X,Y){let m=62,k=-1;for(let i=0;i<5;i++){const[a,b]=this.slot(p,i),d=hyp((a-X)*1.25,(b-Y)*.8);if(d<m){m=d;k=i}}if(k>=0)this.hit(p,k)},
 step(dt){for(const f of S.fl)if((f.t+=dt/.13)>=1){f.d=1;S.sh[f.j]=f.v;burst(f.X,f.Y,6,[COL[f.p],'#fff'],150,.3)}S.fl=S.fl.filter(f=>!f.d);
  if(S.sw>0){if((S.sw-=dt)<=0)S.sh=S.c.slice();return}
  for(const p of[0,1]){S.fz[p]-=dt;S.no[p]-=dt;S.ct[p]-=dt;S.idle[p]+=dt;const L=bots[p];if(L>=0&&S.fz[p]<=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[1.75,1.2,.82,.56][L]*rnd(.7,1.35);const o=[0,1,2,3,4].filter(i=>S.h[p][i]!=null&&(this.fits(S.h[p][i],S.c[0])||this.fits(S.h[p][i],S.c[1])));
    if(o.length){const n=i=>S.h[p].filter((u,q)=>q!==i&&u!=null&&this.fits(u,S.h[p][i])).length-(S.h[p][i]===0?1.5:0);this.hit(p,L>1?o.sort((a,b)=>n(b)-n(a))[0]:pick(o));if(phase!=='play')return}}}
  if(this.can(0)<0&&this.can(1)<0){if((S.st+=dt)>.7){S.st=0;S.sw=.45;let n=0;do S.c=[1+Math.random()*9|0,1+Math.random()*9|0];while(this.can(0)<0&&this.can(1)<0&&n++<40);S.idle=[0,0];S.ct=[0,0];sfx('roll');say('New piles!',W/2,H/2,0,'#fff',28)}}else S.st=0},
 draw(){box(W/2-112,H/2-64,224,128,24,'#0b5347');for(const j of[0,1]){const[a,b]=this.pile(j),f=S.sw>0?Math.abs(Math.cos(S.sw/.45*Math.PI)):1;x.save();x.translate(a,b);x.scale(Math.max(.06,f),1);card(0,0,76,108,S.sw>.22?S.sh[j]:S.sw>0?S.c[j]:S.sh[j],'#fff',true,j?.04:-.04);x.restore()}
  for(const p of[0,1])for(let i=0;i<5;i++){const v=S.h[p][i];if(v==null)continue;const[a,b]=this.slot(p,i),ok=this.fits(v,S.c[0])||this.fits(v,S.c[1]),hint=bots[p]<0&&S.idle[p]>3.5&&i===this.can(p)&&S.sw<=0,s=p?-1:1;card(a+(S.no[p]>0&&S.bad[p]===i?Math.sin(S.no[p]*60)*5:0),b-(hint?s*Math.abs(Math.sin(performance.now()/200))*10:0),64,90,v,COL[p],false,p?Math.PI:0);if(S.fz[p]>0){x.globalAlpha=.7;box(a-32,b-45,64,90,11,'#a9e4ff');x.globalAlpha=1}}
  for(const f of S.fl){const e=Math.min(1,f.t);card(f.a+(f.X-f.a)*e,f.b+(f.Y-f.b)*e,70,99,f.v,COL[f.p],false,(f.p?Math.PI:0)*(1-e)+e*.3)}
  for(const p of[0,1])side(p,h=>{pill(this.left(p)+' left',W-48,h-126,COL[p],'#fff',17);if(S.fz[p]>0)txt('Frozen',W/2,h-126,28,'#fff');else for(let i=0;i<4;i++)disc(22+i*17,h-126,6,i<(S.ct[p]>0?S.cb[p]:0)?SUN:'#0b5347')})},
 art:()=>bgr('#0f6b5c')+[[36,54,-14,4,YEL],[68,46,-4,5,'#fff'],[100,46,6,6,'#fff'],[130,54,15,7,RED]].map(q=>`<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})"><rect x="-19" y="-27" width="38" height="54" rx="7" fill="${q[4]}"/><rect x="-16" y="-24" width="32" height="48" rx="5" fill="${PAPER}"/><text y="11" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="31" fill="${INK}">${q[3]}</text></g>`).join('')+'<path d="M84 6l-9 15h8l-4 13 13-17h-8l5-11z" fill="#25cdb4"/>'},

{id:'rope',c:'Quick',name:'Rope rumble',goal:2,bg:'#5fae3c',how:'Tap when the marker crosses your bright zone. Dead centre pulls double. A bad tap makes you slip.',keys:'up arrow or W',
 init(){S.r=0;S.t=0;S.z=[.3,.7].map(()=>rnd(.25,.75));S.l=[0,0];S.m=0;S.d=1;S.g=[null,null];S.k=[0,0]},
 press(p){if(phase!=='play'||S.l[p]>0)return;const d=Math.abs(S.m-S.z[p]),s=p?-1:1;if(d<.12){const w=d<.045;S.r+=s*(w?34:18);S.k[p]=1;S.z[p]=rnd(.18,.82);sfx(w?'star':'pad',6);if(w)say('Perfect!',W/2,p?H*.22:H*.78,p,SUN,28);burst(W/2,H/2+S.r,8,['#fff',COL[p]],160,.4)}else{S.r-=s*13;S.l[p]=.5;sfx('skid')}},
 step(dt){S.t+=dt;S.m+=S.d*(.75+S.t*.03)*dt;if(S.m>1||S.m<0){S.d*=-1;S.m=cl(S.m,0,1)}
  for(const p of[0,1]){S.l[p]-=dt;S.k[p]=Math.max(0,S.k[p]-dt*4);const L=bots[p];if(L>=0){if(S.g[p]?.z!==S.z[p]||S.g[p].d!==S.d)S.g[p]={z:S.z[p],d:S.d,go:Math.random()<[.4,.58,.74,.9][L],e:rnd(-1,1)*[.15,.115,.085,.06][L]};const g=S.g[p];if(g.go&&(S.m-(S.z[p]+g.e))*S.d>=0&&(S.m-(S.z[p]+g.e))*S.d<.06){g.go=false;this.press(p)}}}
  if(S.r>105)point(0);if(S.r<-105)point(1)},
 draw(){box(0,H/2-105,W,4,0,'#fff');box(0,H/2+101,W,4,0,'#fff');box(0,H/2-101,W,202,0,'#74c44d');x.strokeStyle='#c98a4b';x.lineWidth=11;x.lineCap='butt';x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();x.strokeStyle='#9c6430';x.lineWidth=3;x.beginPath();for(let y=((S.r%16)+16)%16-16;y<H;y+=16){x.moveTo(W/2-5,y);x.lineTo(W/2+5,y+8)}x.stroke();
  for(const p of[0,1]){const y=H/2+S.r+(p?-1:1)*(78+S.k[p]*12);face(W/2+(S.l[p]>0?rnd(-3,3):0),y,30,p,p?Math.PI/2:-Math.PI/2)}poly(PINK,W/2-20,H/2+S.r-9,W/2+20,H/2+S.r,W/2-20,H/2+S.r+9);
  for(const p of[0,1])side(p,h=>{const y=h-52,w=W-48;box(20,y-4,W-40,44,16,INK);box(24+w*(S.z[p]-.12),y,w*.24,36,8,COL[p]);box(24+w*(S.z[p]-.045),y,w*.09,36,4,SUN);box(24+w*S.m-4,y-9,8,54,4,'#fff')})},
 art:f=>bgr('#5fae3c')+`<path d="M0 48H160" stroke="#c98a4b" stroke-width="9"/><path d="M80 0V96" stroke="#fff" stroke-width="4"/>${f(32,46,21,0)}${f(128,46,21,1)}<path d="M80 38l0 20 14-10z" fill="${PINK}"/>`},

{id:'pins',c:'Quick',name:'Pinwheel panic',goal:3,bg:'#2a9d8f',how:'Take turns to throw a pin into the wheel. Hit another pin and you lose the point. Hit the star and your rival throws twice.',keys:'up arrow or W',
 init(){S.w=0;S.v=1.5;S.pn=[0,2.1,4.2].map(a=>({a:a+rnd(-.3,.3),p:-1}));S.st=rnd(0,TAU);S.f=null;S.x=1;S.n=0;newTurn(4);S.ch=rnd(2,4);S.bi=null},
 press(p){if(p===S.turn&&phase==='play'&&!S.f){S.f={t:0,p};sfx('dash')}},
 rel:p=>(p?-Math.PI/2:Math.PI/2),
 step(dt){S.w+=S.v*dt;if((S.ch-=dt)<=0){S.ch=rnd(1.6,3.6);S.v=(Math.random()<.5?-1:1)*rnd(1.2,1.7+S.n*.12)}
  const p=S.turn;if(S.f){S.f.t+=dt/.15;if(S.f.t>=1){S.f=null;const a=this.rel(p)-S.w;if(S.pn.some(q=>Math.abs(angd(q.a-a))<.2)){sfx('crash');burst(W/2,H/2+(p?-84:84),24,['#fff',COL[p]],320,.7);return point(1-p)}
    S.pn.push({a,p});S.n++;sfx('place',p);jolt(3);if(S.st!=null&&Math.abs(angd(S.st-a))<.24){S.st=null;S.x=1;sfx('item');say('Star! Rival throws twice',W/2,H/2,p,SUN,24);passTurn(4);S.x=2}else if(--S.x<=0){passTurn(4);S.x=1}else{S.ck=4;S.bt=.5}if(S.st==null&&Math.random()<.3)S.st=rnd(0,TAU);S.bi=null}return}
  const L=bots[p];if(L>=0){if((S.bt-=dt)<=0){S.bi??=Math.random()<[.16,.08,.035,.012][L];const a=this.rel(p)-S.w-S.v*.15,g=Math.min(...S.pn.map(q=>Math.abs(angd(q.a-a))));S.bw=(S.bw||0)+dt;if(S.bi||g>Math.max(.215,[.3,.33,.36,.36][L]-S.bw*.03)||S.bw>6){S.bw=0;this.press(p)}}}else clock(dt,()=>this.press(p))},
 draw(){big('#1f7d72',1);const cx=W/2,cy=H/2;x.save();x.translate(cx,cy);x.rotate(S.w);for(const q of S.pn){x.save();x.rotate(q.a);box(70,-3.5,46,7,3,'#e9eef2');disc(120,0,11,q.p<0?INK:COL[q.p]);x.restore()}
  disc(4,6,76,'#3b0d0a33');disc(0,0,76,'#8a4b12');disc(0,0,68,'#f6c177');for(let i=0;i<8;i++){x.save();x.rotate(i*TAU/8);poly(i%2?'#ffe2a0':'#f0a64a',0,0,66,-26,68,0,66,26);x.restore()}disc(0,0,20,'#8a4b12');if(S.st!=null){x.save();x.rotate(S.st);star(74,0,17,'#fff');star(74,0,12);x.restore()}x.restore();
  for(const p of[0,1])side(p,h=>{const on=S.turn===p,t=S.f&&S.f.p===p?S.f.t:0,y=(h-46)+(84-(h-46))*t;x.globalAlpha=on?1:.3;box(W/2-3.5,y-34,7,46,3,'#e9eef2');disc(W/2,y+16,13,COL[p]);x.globalAlpha=1;if(on&&phase==='play'&&bots[p]<0){box(W/2+28,h-44,8,34,4,'#1f7d72');const g=34*S.ck/4;box(W/2+28,h-10-g,8,Math.max(4,g),4,SUN)}if(on&&S.x>1)pill('Two throws',W/2-92,h-26,COL[p],'#fff',16)})},
 art:()=>bgr('#2a9d8f')+[20,95,150,215,300].map((a,i)=>`<g transform="translate(80 48) rotate(${a})"><rect x="26" y="-2.5" width="24" height="5" fill="#e9eef2"/><circle cx="52" r="7" fill="${i%2?RED:YEL}"/></g>`).join('')+'<circle cx="80" cy="48" r="32" fill="#8a4b12"/><circle cx="80" cy="48" r="27" fill="#f6c177"/><path d="M80 48L80 21A27 27 0 0 1 104 36zM80 48L104 62A27 27 0 0 1 80 75zM80 48L56 62A27 27 0 0 1 56 36z" fill="#ffe2a0"/><circle cx="80" cy="48" r="9" fill="#8a4b12"/>'},

{id:'flap',c:'Quick',name:'Flap rivals',goal:3,bg:'#fff1d0',how:'Tap to flap through the gates. Catch a star to squeeze your rival’s next gate. Last one flying wins.',keys:'up arrow or W',
 init(){S.y=[0,1].map(()=>H*.2);S.v=[0,0];S.g=[];S.t=0;S.n=0;S.dx=0;S.sq=[0,0];S.be=[0,0];S.fl=[0,0]},
 press(p){if(phase==='play'){S.v[p]=-255;S.fl[p]=1;sfx('tock',p?420:520)}},
 step(dt){const h=H/2-8;S.t+=dt;const sp=125+S.t*3.2;S.dx+=sp*dt;if(S.dx>=S.n*190){S.n++;const c=rnd(78,h-78);S.g.push({x:W+40,c,s:Math.random()<.4,q:[0,0],got:[0,0],e:[0,1].map(p=>rnd(-1,1)*[40,30,22,16][Math.max(0,bots[p])])})}
  for(const g of S.g){g.x-=sp*dt;for(const p of[0,1])if(!g.in&&g.x<W-60&&S.sq[p]){g.q[p]=1;S.sq[p]=0}if(g.x<W-60)g.in=1}S.g=S.g.filter(g=>g.x>-50);
  const dead=[0,0];for(const p of[0,1]){S.v[p]+=820*dt;S.y[p]+=S.v[p]*dt;S.fl[p]=Math.max(0,S.fl[p]-dt*5);if(S.y[p]<14){S.y[p]=14;S.v[p]=0}if(S.y[p]>h-14)dead[p]=1;
   for(const g of S.g){const k=g.q[p]?40:58;if(Math.abs(g.x-84)<34&&Math.abs(S.y[p]-g.c)>k-13)dead[p]=1;if(g.s&&!g.got[p]&&Math.abs(g.x-84)<20&&Math.abs(S.y[p]-g.c)<30){g.got[p]=1;S.sq[1-p]=1;sfx('item')}}
   if(bots[p]>=0){const g=S.g.find(g=>g.x>84-36),t=(g?g.c+g.e[p]*(g.q[p]?.75:1):h/2)+15;if(S.y[p]>t&&S.v[p]>-40)this.press(p)}}
  if(dead[0]||dead[1]){sfx('crash');for(const p of[0,1])if(dead[p])burst(p?W-84:84,p?H/2-S.y[p]:H/2+S.y[p],26,[COL[p],'#fff'],300,.7);point(dead[0]&&dead[1]?-1:dead[0]?1:0)}},
 draw(){for(const p of[0,1])side(p,h=>{x.save();x.beginPath();x.rect(0,0,W,h);x.clip();x.fillStyle=p?'#ffd3c4':'#fff1d0';x.fillRect(0,0,W,h);for(let i=0;i<4;i++){const X=((i*130-S.dx*.3)%520+520)%520-70;disc(X,50+i%2*60,24,'#ffffff99');disc(X+26,56+i%2*60,18,'#ffffff99')}
   txt(score[p],W-34,h-36,40,p?'#f2a48d':'#e6c06f');for(const g of S.g){const k=g.q[p]?40:58,c=g.q[p]?PINK:'#7a4322',e=g.q[p]?'#ffb8dc':'#b97a4e';for(const[t,z]of[[-30,g.c-k],[g.c+k,h+30]]){box(g.x-20,t,40,z-t,18,c);for(let u=t+12;u<z-14;u+=22)box(g.x-20,u,40,7,0,e)}if(g.s&&!g.got[p])star(g.x,g.c,15)}
   const y=S.y[p],w=S.fl[p];x.fillStyle=p?'#9c1310':'#c98500';x.beginPath();x.ellipse(70,y+2-w*8,13,7,-.5-w,0,TAU);x.fill();face(84,y,15,p,0,0);box(0,h-8,W,10,0,INK);x.restore()});box(0,H/2-3,W,6,0,INK)},
 art:f=>bgr('#fff1d0')+`<path d="M0 48H160V96H0z" fill="#ffd3c4"/><rect x="96" y="0" width="20" height="10" rx="4" fill="#7a4322"/><rect x="96" y="38" width="20" height="10" rx="4" fill="#7a4322"/><rect x="44" y="48" width="20" height="12" fill="${PINK}"/><rect x="44" y="84" width="20" height="12" fill="${PINK}"/><path d="M0 48H160" stroke="${INK}" stroke-width="4"/>`+f(58,24,14,0)+f(100,72,14,1)},

/* ===================== SPORT ===================== */
{id:'sling',c:'Sport',name:'Gap shot',goal:2,bg:'#dcb98a',how:'Pull back a puck and let go. Shoot every puck through the moving gap to clear your side first.',keys:'mouse',
 init(){S.d=[];for(const p of[0,1])for(let i=0;i<5;i++){const y=H/2+(p?-1:1)*(H*.27+(i%2)*46);S.d.push({x:52+i*64,y,vx:0,vy:0,r:16})}S.t=0;S.bt=[1,1]},
 gx:t=>W/2+Math.sin(t*.8)*95,half(p){return S.d.filter(d=>p?d.y<H/2:d.y>=H/2)},
 down(p,X,Y,o){grab(o,this.half(p),X,Y)},up(p,X,Y,o){if(phase!=='play'||!o.k)return;const v=pull(o);if(v&&(p?o.k.y<H/2:o.k.y>=H/2))fling(o.k,v,7)},
 step(dt){S.t+=dt;const m=H/2,g=this.gx(S.t),k=36;
  for(const p of[0,1]){const L=bots[p];if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[1.9,1.25,.85,.6][L]*rnd(.8,1.2);const o=this.half(p).filter(d=>hyp(d.vx,d.vy)<60);if(o.length){const d=pick(o),D=hyp(d.x-g,d.y-m),q=this.gx(S.t+D/620)-d.x,a=Math.atan2(m-d.y,q)+rnd(-1,1)*[.3,.17,.1,.06][L];d.vx=Math.cos(a)*720;d.vy=Math.sin(a)*720;sfx('dash')}}}
  for(const d of S.d)d.up=d.y<m;slide(S.d,dt,.42,()=>false);
  for(const d of S.d)if(Math.abs(d.y-m)<d.r+6&&Math.abs(d.x-g)>k-d.r*.7){const s=d.up?-1:1;d.y=m+s*(d.r+6);if(d.vy*s<0){d.vy*=-.8;sfx('wall',Math.abs(d.vy))}}
   else if(Math.abs(d.y-m)<20&&hyp(d.vx,d.vy)<30)d.vy=(d.up?-1:1)*60;
  const a=this.half(0).length;if(!a)point(0);else if(a===10)point(1);else if(S.t>75)point(a===5?-1:a<5?0:1)},
 draw(){big('#c9a26d');const g=this.gx(S.t),m=H/2;for(const d of S.d){disc(d.x+2,d.y+5,d.r,'#3b0d0a33');disc(d.x,d.y,d.r,'#6b3f1c');disc(d.x-1,d.y-2,d.r-2.5,'#ff8a3c');disc(d.x-1,d.y-2,d.r*.45,'#ffd0a3')}
  box(-10,m-5,g-36+10,16,6,'#3b0d0a33');box(g+36,m-5,W,16,6,'#3b0d0a33');box(-10,m-8,g-36+10,16,6,INK);box(g+36,m-8,W,16,6,INK);disc(g-38,m,10,SUN);disc(g+38,m,10,SUN);pullDraw();for(const p of[0,1])side(p,h=>pill(this.half(p).length+' left',46,h-20,COL[p],'#fff',16))},
 art:()=>bgr('#dcb98a')+`<path d="M80 0V30M80 66V96" stroke="${INK}" stroke-width="12"/><circle cx="80" cy="30" r="7" fill="${SUN}"/><circle cx="80" cy="66" r="7" fill="${SUN}"/>`+[[24,26],[36,70],[62,48],[110,24],[134,56],[108,76]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="12" fill="#6b3f1c"/><circle cx="${q[0]-1}" cy="${q[1]-2}" r="10" fill="#ff8a3c"/>`).join('')},

{id:'bend',c:'Sport',name:'Penalty bend',goal:4,bg:'#57b04a',how:'Swipe to shoot. Curve your swipe to bend the ball. The keeper drags to save. Hit the star for two goals.',keys:'mouse',
 init(){S.s=S.s==null?starter:1-S.s;S.kx=W/2;S.tx=W/2;S.b={x:W/2,y:S.s?H*.3:H*.7};S.f=null;S.ck=6;S.bt=rnd(.7,1.4);S.turn=S.s;S.sx=pick([-78,78]);S.tr=[];S.e=0},
 gy(){return S.s?H-50:50},
 shoot(e,m){const D=Math.abs(this.gy()-S.b.y),v=600,T=D/v;S.f={x0:S.b.x,y0:S.b.y,v:S.s?v:-v,m,a:2*v*(e-m)/T,t:0,T,l:S.b.x+D*e};S.e=0;S.ke=rnd(-1,1)*[130,100,78,62][Math.max(0,bots[1-S.s])];sfx('hit',600);buzz(15)},
 down(p,X,Y,o){o.q=[[X,Y]]},move(p,X,Y,o){(o.q||=[]).push([X,Y]);if(p!==S.s)S.tx=X},
 drag(p,X){if(p!==S.s)S.tx=X},
 up(p,X,Y,o){if(phase!=='play'||p!==S.s||S.f||bots[p]>=0||!o.q)return;const s=S.s?1:-1,a=o.q[0],m=o.q[o.q.length>>1],dy=(Y-a[1])*s,my=(m[1]-a[1])*s;if(dy<28)return;const e=cl((X-a[0])/dy,-.9,.9);this.shoot(e,cl(my>8?(m[0]-a[0])/my:e,-1.5,1.5))},
 step(dt){const k=1-S.s,L=bots[k];if(L>=0){if(S.f){S.e+=dt;if(S.e>[.34,.3,.27,.24][L])S.tx=S.f.l+S.ke}else S.tx=W/2+Math.sin(performance.now()/500)*50}
  const d=key(k,'r')-key(k,'l');if(d&&L<0)S.tx=S.kx+d*40;S.kx+=cl(cl(S.tx,W/2-105,W/2+105)-S.kx,-300*dt,300*dt);
  if(!S.f){if(bots[S.s]>=0){if((S.bt-=dt)<=0){const l=bots[S.s],t=(S.kx>W/2?-1:1)*rnd(62,98)*(Math.random()<[.4,.7,.88,.96][l]?1:-.6)+rnd(-1,1)*[45,28,16,10][l],e=t/Math.abs(this.gy()-S.b.y);this.shoot(e,e-Math.sign(e)*rnd(0,[.1,.3,.7,1][l]))}}else clock(dt,()=>this.shoot(rnd(-.2,.2),0));return}
  const f=S.f;f.t+=dt;S.b.x=f.x0+Math.abs(f.v)*f.t*f.m+.5*f.a*f.t*f.t;S.b.y=f.y0+f.v*f.t;S.tr.push(S.b.x,S.b.y);if(f.t>=f.T){const X=S.b.x;
   if(Math.abs(X-S.kx)<43){sfx('bump',260);burst(X,S.b.y,16,['#fff',COL[k]],260,.5);point(-1,1,'Saved!')}else if(Math.abs(X-W/2)<116){const st=Math.abs(X-W/2-S.sx)<24;if(st)say('Star goal!',W/2,H/2+90,S.s,SUN,36);point(S.s,st?2:1)}else{sfx('foul');point(-1,1,'Missed')}}},
 draw(){const y=this.gy(),s=S.s?1:-1;for(let i=0;i<9;i++)if(i%2)box(0,i*H/9,W,H/9,0,'#4fa342');big('#458f3a');x.strokeStyle='#ffffffaa';x.lineWidth=4;x.strokeRect(50,Math.min(y,y-s*110),W-100,110);
  x.strokeStyle='#ffffff88';x.lineWidth=2;x.beginPath();for(let i=0;i<=12;i++){x.moveTo(W/2-116+i*19.3,y);x.lineTo(W/2-116+i*19.3,y+s*34)}for(let i=1;i<4;i++){x.moveTo(W/2-116,y+s*i*11);x.lineTo(W/2+116,y+s*i*11)}x.stroke();x.strokeStyle='#fff';x.lineWidth=8;x.lineJoin='round';x.beginPath();x.moveTo(W/2-116,y);x.lineTo(W/2-116,y+s*36);x.lineTo(W/2+116,y+s*36);x.lineTo(W/2+116,y);x.stroke();
  star(W/2+S.sx,y+s*17,16);const k=1-S.s;box(S.kx-40,y-7,80,14,7,COL[k]);disc(S.kx-40,y,9,'#fff');disc(S.kx+40,y,9,'#fff');face(S.kx,y,22,k,Math.atan2(S.b.y-y,S.b.x-S.kx));
  if(!S.f)face(W/2,S.b.y-s*52,24,S.s,Math.atan2(s,0));for(let i=0;i<S.tr.length;i+=2){x.globalAlpha=i/S.tr.length*.4;disc(S.tr[i],S.tr[i+1],9,'#fff')}x.globalAlpha=1;disc(S.b.x+3,S.b.y+5,13,'#3b0d0a33');disc(S.b.x,S.b.y,13,'#fff');shape(S.b.x,S.b.y,7,5,.8,INK,S.f?S.f.t*12:0);
  if(phase==='play'&&!S.f)for(const p of[0,1])side(p,h=>{if(bots[p]<0)pill(p===S.s?'Swipe to shoot':'Drag to save',W/2,p===S.s?h*.4+82:h*.62,COL[p],'#fff',19)})},
 art:f=>bgr('#57b04a')+`<path d="M24 34V8H136V34" stroke="#fff" stroke-width="7" fill="none"/>`+f(62,34,16,1)+`<path d="M60 88Q132 74 118 28" stroke="#fff" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/><circle cx="118" cy="24" r="10" fill="#fff"/><circle cx="118" cy="24" r="4.5" fill="${INK}"/>`},

{id:'curl',c:'Sport',name:'Bullseye slide',goal:4,bg:'#fff1d9',how:'Pull back and slide three stones each. The target keeps moving. Every stone closer than your rival’s best scores.',keys:'mouse',
 init(){S.d=[];S.t=rnd(0,9);S.n=0;S.go=false;S.cur=null;newTurn(8);this.next()},
 tx(){return W/2+Math.sin(S.t*.45)*75},
 next(){S.cur={x:W/2,y:S.turn?62:H-62,vx:0,vy:0,r:18,p:S.turn};S.d.push(S.cur)},
 down(p,X,Y,o){if(p===S.turn&&!S.go&&S.cur&&bots[p]<0)o.k=S.cur},up(p,X,Y,o){if(phase!=='play'||o.k!==S.cur||S.go)return;const v=pull(o);if(v){fling(S.cur,v,6);S.go=true}},
 step(dt){S.t+=dt;const c=this.tx();
  if(!S.go){const L=bots[S.turn],d=S.cur;if(L>=0){if((S.bt-=dt)<=0){const T=S.t;S.t+=1.5;const X=this.tx();S.t=T;const D=hyp(X-d.x,H/2-d.y)*(1+rnd(-1,1)*[.24,.14,.08,.045][L]),a=Math.atan2(H/2-d.y,X-d.x)+rnd(-1,1)*[.2,.11,.06,.035][L],v=D*1.05+8;d.vx=Math.cos(a)*v;d.vy=Math.sin(a)*v;S.go=true;sfx('dash')}}else clock(dt,()=>{d.vy=(S.turn?1:-1)*rnd(180,300);S.go=true});return}
  const mv=slide(S.d,dt,.35);S.d=S.d.filter(d=>d.y>-20&&d.y<H+20);if(mv)return;S.go=false;if(++S.n<6){passTurn(8);this.next();return}
  const q=[0,1].map(p=>S.d.filter(d=>d.p===p).map(d=>hyp(d.x-c,d.y-H/2)).sort((a,b)=>a-b)),b=q.map(l=>l[0]??1e9);if(Math.min(...b)>118)return point(-1,1,'Nobody close');const w=b[0]<b[1]?0:1;point(w,q[w].filter(v=>v<b[1-w]&&v<118).length)},
 draw(){big('#eccb98',1);const c=this.tx(),y=H/2;for(const[r,k]of[[118,'#19a7a0'],[88,'#fff'],[58,'#7a4322'],[26,'#fff']])disc(c,y,r,k);disc(c,y,8,INK);let best=null,bd=119;for(const d of S.d){if(d===S.cur&&!S.go)continue;const q=hyp(d.x-c,d.y-y);if(q<bd){bd=q;best=d}}
  if(best){x.strokeStyle=SUN;x.lineWidth=5;x.beginPath();x.arc(best.x,best.y,24,0,TAU);x.stroke()}for(const d of S.d)face(d.x,d.y,d.r,d.p,Math.atan2(y-d.y,c-d.x));pullDraw();
  for(const p of[0,1])side(p,h=>{const n=3-Math.floor((S.n+(p===S.turn?1:0)+(S.d.length?0:0))/2);if(phase==='play'&&p===S.turn&&!S.go&&bots[p]<0){box(20,h-14,Math.max(8,120*S.ck/8),7,4,COL[p])}for(let i=0;i<Math.max(0,Math.min(3,n));i++)disc(24+i*20,h-30,7,COL[p])})},
 art:f=>bgr('#fff1d9')+`<circle cx="80" cy="48" r="44" fill="#19a7a0"/><circle cx="80" cy="48" r="33" fill="#fff"/><circle cx="80" cy="48" r="22" fill="#7a4322"/><circle cx="80" cy="48" r="10" fill="#fff"/>`+f(68,40,13,0)+f(108,66,13,1)+f(24,70,13,0)},

{id:'flick',c:'Sport',name:'Flick football',goal:2,bg:'#3fa35b',how:'Flick one player a turn to knock the ball into the far goal. Every fourth turn the ball catches fire and goals count double.',keys:'mouse',
 init(){S.d=[];for(const p of[0,1]){const f=v=>p?v:H-v;for(const[a,b]of[[W/2,60],[W*.25,150],[W*.75,150]])S.d.push({x:a,y:f(b),vx:0,vy:0,r:21,p})}S.b={x:W/2,y:H/2,vx:0,vy:0,r:13,p:-1};S.d.push(S.b);S.go=false;S.n=0;S.turn=1-lastScorer;S.ck=8;S.bt=1},
 fire:()=>S.n%4===3,
 down(p,X,Y,o){if(p===S.turn&&!S.go&&bots[p]<0)grab(o,S.d.filter(d=>d.p===p),X,Y)},up(p,X,Y,o){if(phase!=='play'||!o.k||S.go||p!==S.turn)return;const v=pull(o);if(v){fling(o.k,v,7.6);S.go=true}},
 bot(p,L){const b=S.b,gy=p?H+10:-10;let m=null,bs=-9;for(const d of S.d)if(d.p===p){const gx=W/2+rnd(-30,30),a=Math.atan2(gy-b.y,gx-b.x),hx=b.x-Math.cos(a)*(d.r+b.r-3),hy=b.y-Math.sin(a)*(d.r+b.r-3),t=Math.atan2(hy-d.y,hx-d.x),s=Math.cos(angd(t-a))-(L<1?rnd(0,1.5):0)-hyp(hx-d.x,hy-d.y)/900;if(s>bs){bs=s;m=[d,t]}}
  const[d,t]=m,a=(bs<0?Math.atan2(b.y-d.y,b.x-d.x):t)+rnd(-1,1)*[.17,.1,.055,.03][L];d.vx=Math.cos(a)*790;d.vy=Math.sin(a)*790;S.go=true;sfx('dash')},
 step(dt){const p=S.turn;if(!S.go){if(bots[p]>=0){if((S.bt-=dt)<=0)this.bot(p,bots[p])}else clock(dt,()=>{const d=pick(S.d.filter(d=>d.p===p)),a=Math.atan2(S.b.y-d.y,S.b.x-d.x);d.vx=Math.cos(a)*420;d.vy=Math.sin(a)*420;S.go=true});return}
  if(this.fire()&&Math.random()<dt*40)burst(S.b.x,S.b.y,1,['#ff8a3c',SUN,RED],70,.5);
  const mv=slide(S.d,dt,.3,d=>d===S.b&&Math.abs(d.x-W/2)<72-d.r*.5);const w=S.b.y<-12?0:S.b.y>H+12?1:-1;if(w>=0)return point(w,this.fire()?2:1);
  if(!mv){S.go=false;if(++S.n>23)return point(-1);passTurn(8);if(this.fire()){say('Fire ball!',W/2,H/2,S.turn,SUN,36);sfx('item')}}},
 draw(){for(let i=0;i<8;i++)if(i%2)box(0,i*H/8,W,H/8,0,'#389650');big('#2f8246');x.strokeStyle='#ffffff99';x.lineWidth=4;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.moveTo(W/2+50,H/2);x.arc(W/2,H/2,50,0,TAU);x.stroke();x.strokeRect(W/2-100,-6,200,76);x.strokeRect(W/2-100,H-70,200,76);box(W/2-72,-8,144,18,8,RED);box(W/2-72,H-10,144,18,8,YEL);
  for(const d of S.d){if(d===S.b)continue;if(phase==='play'&&!S.go&&d.p===S.turn){x.globalAlpha=.5+Math.sin(performance.now()/160)*.3;disc(d.x,d.y,d.r+6,'#fff');x.globalAlpha=1}face(d.x,d.y,d.r,d.p,Math.atan2(S.b.y-d.y,S.b.x-d.x))}const b=S.b,f=this.fire();if(f)shape(b.x,b.y,21,9,.7,'#ff8a3c',performance.now()/200);disc(b.x+2,b.y+4,b.r,'#3b0d0a33');disc(b.x,b.y,b.r,'#fff');shape(b.x,b.y,7,5,.8,f?RED:INK,(b.x+b.y)/14);pullDraw();
  if(phase==='play'&&!S.go&&bots[S.turn]<0)side(S.turn,h=>{box(12,h-16,Math.max(8,70*S.ck/8),8,4,'#fff')})},
 art:f=>bgr('#3fa35b')+`<path d="M80 0V96" stroke="#ffffff99" stroke-width="4"/><circle cx="80" cy="48" r="24" fill="none" stroke="#ffffff99" stroke-width="4"/><rect x="0" y="24" width="8" height="48" fill="${YEL}"/><rect x="152" y="24" width="8" height="48" fill="${RED}"/>`+f(36,28,14,0)+f(48,70,14,0)+f(124,34,14,1)+`<path d="M84 26l5 10 11-3-3 11 10 5-10 5 3 11-11-3-5 10-5-10-11 3 3-11-10-5 10-5-3-11 11 3z" fill="#ff8a3c"/><circle cx="84" cy="49" r="10" fill="#fff"/><circle cx="84" cy="49" r="4.5" fill="${RED}"/>`},

/* ===================== ACTION ===================== */
{id:'tanks',c:'Action',name:'Ricochet tanks',goal:3,bg:'#b06a3c',how:'You spin on the spot. Hold to drive, let go to fire. Shells bounce, and yours can hit you too.',keys:'up arrow or W',
 init(){pows();S.it=null;S.t=[{x:W/2,y:H-70,a:-Math.PI/2},{x:W/2,y:70,a:Math.PI/2}].map(t=>({...t,a:t.a+rnd(-1,1),h:0,cd:0,s:1}));S.s=[];const m=H/2;S.w=pick([[[W/2-50,m-14,100,28],[24,m-120,60,26],[W-84,m+94,60,26]],[[60,m-60,28,120],[W-88,m-60,28,120],[W/2-16,m-16,32,32]],[[W/2-60,m-90,26,70],[W/2+34,m+20,26,70],[20,m+60,60,24],[W-80,m-84,60,24]]]);S.b=[{t:1},{t:1}];S.T=0},
 rc(o,r){let n=null;for(const[a,b,w,h]of S.w){const X=cl(o.x,a,a+w),Y=cl(o.y,b,b+h),dx=o.x-X,dy=o.y-Y,d=hyp(dx,dy);if(d>=r)continue;if(d>.01){o.x=X+dx/d*r;o.y=Y+dy/d*r;n=[dx/d,dy/d]}else{o.y=o.y<b+h/2?b-r:b+h+r;n=[0,o.y<b?-1:1]}}
  if(o.x<r){o.x=r;n=[1,0]}if(o.x>W-r){o.x=W-r;n=[-1,0]}if(o.y<r){o.y=r;n=[0,1]}if(o.y>H-r){o.y=H-r;n=[0,-1]}return n},
 see(a,b){for(let i=1;i<20;i++){const X=a.x+(b.x-a.x)*i/20,Y=a.y+(b.y-a.y)*i/20;if(S.w.some(w=>X>w[0]-6&&X<w[0]+w[2]+6&&Y>w[1]-6&&Y<w[1]+w[3]+6))return false}return true},
 /* bot looks along its shell's path, bounces included */
 sim(t,o,n){const s={x:t.x+Math.cos(t.a)*24,y:t.y+Math.sin(t.a)*24,vx:Math.cos(t.a)*8,vy:Math.sin(t.a)*8};let k=0;for(let i=0;i<120;i++){s.x+=s.vx;s.y+=s.vy;const q=this.rc(s,5);if(q){if(++k>n)return 0;const v=s.vx*q[0]+s.vy*q[1];if(v<0){s.vx-=2*v*q[0];s.vy-=2*v*q[1]}}if(hyp(s.x-o.x,s.y-o.y)<16)return 1;if(i>8&&hyp(s.x-t.x,s.y-t.y)<20)return-1}return 0},
 step(dt){S.T+=dt;S.t.forEach((t,p)=>{const L=bots[p],o=S.t[1-p];let h=hold(p);if(L>=0){const b=S.b[p];if((b.g=(b.g||0)-dt)>0||L>1&&t.h&&b.g>-.9&&this.sim(t,o,3)<0)h=true;else{h=false;if(L>1&&t.cd<=0&&S.s.some(s=>(s.p!==p||s.t>.3)&&hyp(s.x-t.x,s.y-t.y)<(L>2?95:65)&&(t.x-s.x)*s.vx+(t.y-s.y)*s.vy>0)&&Math.random()<dt*(L>2?14:7))b.g=.22;if((b.t-=dt)<=0){const v=this.see(t,o),d=Math.abs(angd(Math.atan2(o.y-t.y,o.x-t.x)-t.a));if(L>1?this.sim(t,o,L>2?3:1)>0:v&&d<[.24,.15][L]){b.g=.03;b.t=[1.1,.75,.45,.25][L]}else if(!v&&Math.random()<dt*(L>1?.7:2.2)||Math.random()<dt*(L>1?.12:.35)){b.g=rnd(.25,.6);b.t=.1}}}}
   t.cd-=dt;if(h){t.x+=Math.cos(t.a)*108*dt;t.y+=Math.sin(t.a)*108*dt;if(Math.random()<dt*14)burst(t.x-Math.cos(t.a)*16,t.y-Math.sin(t.a)*16,1,['#cf9468'],40,.4)}else t.a+=t.s*2.5*dt;
   if(t.h&&!h&&t.cd<=0){t.cd=.35;S.s.push({x:t.x+Math.cos(t.a)*24,y:t.y+Math.sin(t.a)*24,vx:Math.cos(t.a)*265,vy:Math.sin(t.a)*265,p,n:0,t:0});t.s*=-1;sfx('shot');burst(t.x+Math.cos(t.a)*28,t.y+Math.sin(t.a)*28,6,['#fff',SUN],140,.25)}t.h=h;this.rc(t,17)});
  const[a,b]=S.t,d=hyp(b.x-a.x,b.y-a.y)||1;if(d<34){const k=(34-d)/2/d;a.x-=(b.x-a.x)*k;a.y-=(b.y-a.y)*k;b.x+=(b.x-a.x)*k;b.y+=(b.y-a.y)*k}
  for(const s of S.s){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const n=this.rc(s,5);if(n){const v=s.vx*n[0]+s.vy*n[1];if(v<0){s.vx-=2*v*n[0];s.vy-=2*v*n[1]}s.n++;sfx('wall',300);burst(s.x,s.y,3,['#fff'],90,.25)}
   S.t.forEach((t,p)=>{if(phase==='play'&&hyp(t.x-s.x,t.y-s.y)<20&&(s.p!==p||s.t>.25)){sfx('boom');jolt(12);burst(t.x,t.y,36,[COL[p],SUN,'#ff8a3c',INK],340,.9);t.dead=1;s.n=9;point(1-p)}})}S.s=S.s.filter(s=>s.n<4);if(S.T>60)point(-1)},
 draw(){big('#965329',1);for(const[a,b,w,h]of S.w){box(a+3,b+7,w,h,7,'#3b0d0a33');box(a,b,w,h,7,'#4f2712');box(a+4,b+3,w-8,h-10,5,'#74401f')}
  S.t.forEach((t,p)=>{if(t.dead)return;x.save();x.translate(t.x,t.y);x.rotate(t.a);box(-17,-14,40,34,8,'#3b0d0a33');box(-19,-18,38,9,4,INK);box(-19,9,38,9,4,INK);box(-17,-13,34,26,7,p?'#9c1310':'#c98500');box(6,-4.5,26,9,3,INK);x.restore();face(t.x,t.y,12,p,t.a)});for(const s of S.s){disc(s.x,s.y,6,INK);disc(s.x,s.y,3.5,s.p?'#ff8a7a':'#ffe07a')}},
 art:f=>bgr('#b06a3c')+`<rect x="68" y="30" width="24" height="44" rx="5" fill="#4f2712"/><path d="M50 60L96 12L124 40" stroke="${INK}" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round" fill="none"/>`+[[34,72,-45,'#c98500'],[130,48,200,'#9c1310']].map(q=>`<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})"><rect x="-19" y="-18" width="38" height="8" rx="4" fill="${INK}"/><rect x="-19" y="10" width="38" height="8" rx="4" fill="${INK}"/><rect x="-17" y="-13" width="34" height="26" rx="7" fill="${q[3]}"/><rect x="6" y="-4" width="26" height="8" fill="${INK}"/></g>`).join('')+f(34,72,11,0)+f(130,48,11,1)},

{id:'bomb',c:'Action',name:'Hot bomb',goal:3,bg:'#3f1c10',how:'Drag anywhere on your side to run. Touch your rival to pass the bomb before it blows.',keys:'arrow keys or WASD',
 init(){S.o=[{x:W/2,y:H*.76,a:0},{x:W/2,y:H*.24,a:0}];S.h=lastScorer;S.f=rnd(7,12);S.T=S.f;S.im=.8;S.tk=0;S.bj=[[0,0],[0,0]];S.bt=[0,0];const m=H/2;S.c=pick([[[W/2,m,34]],[[90,m,26],[W-90,m,26]],[[W/2,m-95,24],[W/2,m+95,24],[70,m,20],[W-70,m,20]]])},
 step(dt){S.f-=dt;S.im-=dt;if((S.tk-=dt)<=0){S.tk=cl(S.f/S.T*.75,.1,.75);sfx('tock',S.f<2?1100:780)}
  S.o.forEach((o,p)=>{const L=bots[p],e=S.o[1-p],c=S.h===p;if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[.55,.38,.24,.13][L];let b=-1e9,m=[0,0];for(let i=0;i<16;i++){const a=i*TAU/16,X=o.x+Math.cos(a)*55,Y=o.y+Math.sin(a)*55;let s=(c?-1:1)*hyp(X-e.x-(c?e.vx||0:0)*.2,Y-e.y-(c?e.vy||0:0)*.2);if(X<18||X>W-18||Y<18||Y>H-18)s-=c?10:70;if(!c)s-=hyp(X-W/2,(Y-H/2)*.8)*.32;for(const q of S.c)if(hyp(X-q[0],Y-q[1])<q[2]+20)s-=60;s+=rnd(0,[55,34,18,6][L]);if(s>b){b=s;m=[Math.cos(a),Math.sin(a)]}}S.bj[p]=m.map(v=>v*BOMBV[L])}
   walk(o,p,c?(S.im>.35?70:188):165,dt,20);for(const q of S.c){const dx=o.x-q[0],dy=o.y-q[1],d=hyp(dx,dy)||1;if(d<q[2]+20){o.x=q[0]+dx/d*(q[2]+20);o.y=q[1]+dy/d*(q[2]+20)}}});
  const[a,b]=S.o,d=hyp(a.x-b.x,a.y-b.y)||1;if(d<42){if(S.im<=0){S.h=1-S.h;S.im=.95;S.f=Math.max(S.f,2); /* the new carrier is slowed for a moment and always has time to hit back */sfx('bump',240);jolt(5);buzz(25);say('Yours!',S.o[S.h].x,S.o[S.h].y,S.h,'#fff',26)}const k=(42-d)/2/d,dx=a.x-b.x,dy=a.y-b.y;a.x=cl(a.x+dx*k,20,W-20);a.y+=dy*k;b.x=cl(b.x-dx*k,20,W-20);b.y-=dy*k}
  if(S.f<=0){const o=S.o[S.h];sfx('boom');jolt(18);burst(o.x,o.y,70,[INK,'#ff8a3c',SUN,'#fff'],460,1);point(1-S.h)}},
 draw(){big('#5a3120');for(const q of S.c){disc(q[0]+3,q[1]+6,q[2],'#3b0d0a55');disc(q[0],q[1],q[2],PINK);disc(q[0],q[1],q[2]*.6,'#ffb8dc')}S.o.forEach((o,p)=>{if(S.h===p){const u=S.f/S.T;x.globalAlpha=.35;disc(o.x,o.y,30+Math.sin(performance.now()/(30+u*120))*5,u<.3?RED:'#ff8a3c');x.globalAlpha=1}face(o.x,o.y,20,p,Math.atan2(S.o[1-p].y-o.y,S.o[1-p].x-o.x))});
  if(phase==='play'||phase==='count'){const o=S.o[S.h],r=14+(1-S.f/S.T)*6,s=S.h&&bots[1]<0?-1:1,y=o.y-s*36;disc(o.x,y,r,INK);disc(o.x-4,y-4,3.5,'#fff');star(o.x+r*.7,y-r,6+Math.random()*4,pick([SUN,'#ff8a3c']))}sticks()},
 art:f=>bgr('#3f1c10')+`<circle cx="104" cy="70" r="15" fill="${PINK}"/>`+f(50,58,21,0)+f(128,30,18,1)+`<circle cx="50" cy="24" r="16" fill="${INK}"/><circle cx="45" cy="19" r="4" fill="#fff"/><path d="M60 11q6-8 13-4" stroke="#c98a4b" stroke-width="4" fill="none"/><path d="M74 0l2 6 6 1-5 4 2 6-6-3-5 4 1-6-5-4 6-1z" fill="${SUN}"/>`},

{id:'snack',c:'Action',name:'Snack attack',goal:3,bg:'#fff1d9',how:'Drag to move and eat candy to grow. Get clearly bigger than your rival, then gobble them up.',keys:'arrow keys or WASD',
 init(){pows();S.o=[{x:W/2,y:H*.8,a:0,m:16},{x:W/2,y:H*.2,a:0,m:16}];S.f=[];for(let i=0;i<20;i++)this.food();S.t=32;S.bj=[[0,0],[0,0]];S.bt=[0,0]},
 food(){S.f.push({x:rnd(14,W-14),y:rnd(14,H-14),c:pick([PINK,TEAL,'#ff8a3c','#7a5cff']),r:Math.random()<.12?9:5.5})},
 big:p=>S.o[p].m>S.o[1-p].m*1.13,
 step(dt){S.t-=dt;powStep(dt,['zoom'],o=>S.o.findIndex(q=>hyp(q.x-o.x,q.y-o.y)<q.m+15),110);
  S.o.forEach((o,p)=>{const L=bots[p],e=S.o[1-p];if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[.4,.24,.13,.07][L];let b=-1e9,m=[0,0];const D=hyp(e.x-o.x,e.y-o.y);for(let i=0;i<16;i++){const a=i*TAU/16,c=Math.cos(a),d=Math.sin(a);let s=0;for(const f of S.f){const X=f.x-o.x,Y=f.y-o.y,q=hyp(X,Y)+8;s+=Math.max(0,(X*c+Y*d)/q)**3*f.r*60/q/q}const u=((e.x-o.x)*c+(e.y-o.y)*d)/D;if(this.big(p))s+=u*[.5,1.5,4,7][L]*(D<220?1:.4);if(this.big(1-p)&&D<150)s-=u*[2,5,12,20][L];const X=o.x+c*40,Y=o.y+d*40;if(X<o.m||X>W-o.m||Y<o.m||Y>H-o.m)s-=3;s+=rnd(0,[2,.8,.25,.05][L]);if(s>b){b=s;m=[c,d]}}S.bj[p]=m.map(v=>v*[.75,.87,.95,1][L])}
   walk(o,p,(has(p,'zoom')?250:172)*Math.pow(16/o.m,.45),dt,o.m*.8);for(const f of S.f)if(hyp(f.x-o.x,f.y-o.y)<o.m+2){f.e=1;o.m=Math.sqrt(o.m*o.m+f.r*f.r*.75);sfx('chomp');burst(f.x,f.y,4,[f.c],90,.3)}});
  S.f=S.f.filter(f=>!f.e);while(S.f.length<20)this.food();const[a,b]=S.o,d=hyp(a.x-b.x,a.y-b.y)||1;
  for(const p of[0,1])if(this.big(p)&&d<S.o[p].m*.95){const v=S.o[1-p];sfx('boom');jolt(12);burst(v.x,v.y,40,[COL[1-p],'#fff'],320,.8);S.eat=1-p;return point(p)}
  if(!this.big(0)&&!this.big(1)&&d<a.m+b.m){const k=(a.m+b.m-d)/2/d,X=a.x-b.x,Y=a.y-b.y;a.x+=X*k;a.y+=Y*k;b.x-=X*k;b.y-=Y*k}
  if(S.t<=0)point(Math.abs(a.m-b.m)<.3?-1:a.m>b.m?0:1)},
 draw(){big('#f0d2a0');for(const f of S.f){disc(f.x,f.y,f.r,f.c);disc(f.x-f.r*.3,f.y-f.r*.3,f.r*.35,'#fff')}powDraw();const q=S.o[0].m<S.o[1].m?[0,1]:[1,0];for(const p of q){const o=S.o[p];if(phase==='point'&&S.eat===p)continue;if(this.big(p)&&phase==='play'){x.globalAlpha=.3;disc(o.x,o.y,o.m+7+Math.sin(performance.now()/90)*3,SUN);x.globalAlpha=1}face(o.x,o.y,o.m,p,o.a)}pill(Math.ceil(Math.max(0,S.t)),24,H/2,INK,'#fff',18);sticks();if(phase!=='point')S.eat=null},
 art:f=>bgr('#fff1d9')+[[20,22,PINK],[42,14,TEAL],[136,20,'#7a5cff'],[146,74,'#ff8a3c'],[88,84,TEAL],[14,76,'#ff8a3c']].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${q[2]}"/>`).join('')+f(62,50,32,0)+f(122,52,15,1)},

{id:'paint',c:'Action',name:'Paint party',goal:2,aim:'Most paint after 20 seconds takes the round. Two rounds win.',bg:'#fffaf0',how:'Drag to run and paint the floor. Grab bubbles for a giant splat.',keys:'arrow keys or WASD',
 init(){pows();S.ni=2;S.gr=Math.ceil(H/15);S.g=new Int8Array(24*S.gr).fill(-1);S.o=[{x:W/2,y:H*.82,a:0},{x:W/2,y:H*.18,a:0}];S.t=20;S.bj=[[0,0],[0,0]];S.bt=[0,0];S.n=[0,0]},
 spray(p,X,Y,r){for(let j=Math.max(0,(Y-r)/15|0);j<=Math.min(S.gr-1,(Y+r)/15|0);j++)for(let i=Math.max(0,(X-r)/15|0);i<=Math.min(23,(X+r)/15|0);i++)if(hyp(i*15+7.5-X,j*15+7.5-Y)<r)S.g[j*24+i]=p},
 step(dt){const o0=Math.ceil(S.t);S.t-=dt;if(S.t<4&&Math.ceil(S.t)!==o0)sfx('tick');powStep(dt,['splat'],o=>S.o.findIndex(q=>hyp(q.x-o.x,q.y-o.y)<36),150);
  S.o.forEach((o,p)=>{if(has(p,'splat')){S.pw[p].splat=0;S.ni=rnd(2.5,4);this.spray(p,o.x,o.y,85);sfx('splat');jolt(8);burst(o.x,o.y,50,[COL[p]],380,.8)}
   const L=bots[p];if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[.5,.3,.18,.12][L];let b=-1e9,m=[0,0];for(let i=0;i<16;i++){const a=i*TAU/16,c=Math.cos(a),d=Math.sin(a);let s=Math.cos(a-o.a)*.6;for(let k=22;k<[70,110,150,180][L];k+=16)for(const w of[-14,0,14]){const X=o.x+c*k-d*w,Y=o.y+d*k+c*w;if(X<0||X>=W||Y<0||Y>=H){s-=.3;continue}const g=S.g[(Y/15|0)*24+(X/15|0)];s+=(g===p?0:g<0?1:1.5)*24/(k+10)}if(S.it&&L)s+=((S.it.x-o.x)*c+(S.it.y-o.y)*d)/hyp(S.it.x-o.x,S.it.y-o.y)*[0,.6,1.4,2.2][L];s+=rnd(0,[2.5,1.2,.5,.2][L]);if(s>b){b=s;m=[c,d]}}S.bj[p]=m.map(v=>v*[.76,.88,.96,1][L])}
   walk(o,p,185,dt,18);this.spray(p,o.x,o.y,23)});const[a,b]=S.o,d=hyp(a.x-b.x,a.y-b.y)||1;if(d<38){const k=(38-d)/2/d,X=a.x-b.x,Y=a.y-b.y;a.x+=X*k;a.y+=Y*k;b.x-=X*k;b.y-=Y*k;if(Math.random()<dt*8)sfx('bump',90)}
  S.n=[0,0];for(const v of S.g)if(v>=0)S.n[v]++;if(S.t<=0)point(S.n[0]===S.n[1]?-1:S.n[0]>S.n[1]?0:1)},
 draw(){for(const p of[0,1]){x.fillStyle=p?'#f26a5e':'#ffcb2e';x.beginPath();for(let i=0;i<S.g.length;i++)if(S.g[i]===p){const X=i%24*15,Y=(i/24|0)*15;x.moveTo(X+18,Y+7.5);x.arc(X+7.5,Y+7.5,11,0,TAU)}x.fill()}
  powDraw();S.o.forEach((o,p)=>face(o.x,o.y,19,p,o.a));const s=S.n[0]+S.n[1]||1,f=S.n[0]/s,h=H-60;box(8,30,12,h,6,INK);box(10,32,8,(h-4)*(1-f),4,RED);box(10,32+(h-4)*(1-f),8,(h-4)*f,4,YEL);pill(Math.ceil(Math.max(0,S.t)),W-26,H/2,S.t<4?RED:INK,'#fff',20);sticks()},
 art:f=>bgr('#fffaf0')+`<path d="M-6 80C30 96 40 40 78 56S60 100 20 104zM-6 40q30-20 60 6t-20 30q-40 10-40-36z" fill="#ffcb2e"/><path d="M170 10C120-6 124 50 92 40S96-10 130-8zM166 50q-30 0-34 20t38 30z" fill="#f26a5e"/>`+f(76,58,17,0)+f(98,34,17,1)},

{id:'ice',c:'Action',name:'Thin ice',goal:3,bg:'#14527a',how:'Drag to run. Ice breaks behind you, so never stop. Bubbles freeze new ice. Last one dry wins.',keys:'arrow keys or WASD',
 init(){pows();S.rn=Math.floor(H/51.4);S.y0=(H-S.rn*51.4)/2;S.g=Array(7*S.rn).fill(0);S.o=[{x:W/2,y:H-S.y0-26,a:0},{x:W/2,y:S.y0+26,a:0}];S.bj=[[0,0],[0,0]];S.bt=[0,0];S.wt=.8},
 cell(X,Y){const c=Math.floor(X/51.43),r=Math.floor((Y-S.y0)/51.4);return c<0||c>6||r<0||r>=S.rn?-1:r*7+c},
 ok(i){return i>=0&&S.g[i]<.6},
 room(i,l){const q=[i],s=new Set(q);while(q.length&&s.size<l){const k=q.shift(),c=k%7;for(const n of[k-7,k+7,c?k-1:-1,c<6?k+1:-1])if(n>=0&&n<S.g.length&&S.g[n]===0&&!s.has(n)){s.add(n);q.push(n)}}return s.size},
 step(dt){S.wt-=dt;powStep(dt,['heal'],o=>S.o.findIndex(q=>hyp(q.x-o.x,q.y-o.y)<36),90);
  S.g=S.g.map((v,i)=>{if(v>0&&v<1){const n=v+dt/.72;if(n>=1){sfx('crack');burst((i%7+.5)*51.4,S.y0+((i/7|0)+.5)*51.4,6,['#d8f3ff','#8fd3f4'],110,.5)}return n}return v});const out=[0,0];
  S.o.forEach((o,p)=>{if(S.pw[p].heal>0){S.pw[p].heal=0;const i=this.cell(o.x,o.y);for(let r=-1;r<2;r++)for(let c=-1;c<2;c++){const k=i+r*7+c;if(k>=0&&k<S.g.length&&Math.abs(k%7-i%7)<2)S.g[k]=0}}
   const L=bots[p];if(L>=0&&(S.bt[p]-=dt)<=0){S.bt[p]=[.24,.15,.09,.06][L];let b=-1e9,m=[0,0];for(let i=0;i<16;i++){const a=i*TAU/16,c=Math.cos(a),d=Math.sin(a);let s=Math.cos(a-o.a)*1.2;for(let k=12;k<[45,75,110,130][L];k+=11){const X=o.x+c*k,Y=o.y+d*k,q=this.cell(X,Y);if(X<14||X>W-14||Y<S.y0+10||Y>H-S.y0-10||!this.ok(q)){s-=(140-k)*.16;break}s+=S.g[q]===0?1:-.2}if(L>1){const q=this.cell(o.x+c*56,o.y+d*56);if(q>=0&&S.g[q]===0)s+=this.room(q,20)*.35}s+=rnd(0,[6,3,1,.3][L]);if(s>b){b=s;m=[c,d]}}S.bj[p]=m}
   walk(o,p,158,dt,14);const i=this.cell(o.x,cl(o.y,S.y0+1,H-S.y0-1));if(S.wt<0){if(i>=0&&S.g[i]===0){S.g[i]=.01;sfx('tock',320)}if(i>=0&&S.g[i]>=1)out[p]=1}});
  const[a,b]=S.o,d=hyp(a.x-b.x,a.y-b.y)||1;if(d<36){const k=(36-d)/2/d*1.4,X=a.x-b.x,Y=a.y-b.y;a.x+=X*k;a.y+=Y*k;b.x-=X*k;b.y-=Y*k}
  if(out[0]||out[1]){for(const p of[0,1])if(out[p]){S.o[p].wet=1;burst(S.o[p].x,S.o[p].y,34,['#fff','#8fd3f4'],280,.8)}sfx('splat');point(out[0]&&out[1]?-1:out[0]?1:0)}},
 draw(){for(let i=0;i<S.g.length;i++){const v=S.g[i],X=i%7*51.43,Y=S.y0+(i/7|0)*51.4;if(v>=1)continue;const s=v*3,w=v>0?Math.sin(performance.now()/25+i)*v*2:0;box(X+2+s+w,Y+4+s,47-s*2,47-s*2,10,'#5aa9c9');box(X+2+s+w,Y+1+s,47-s*2,45-s*2,10,v>0?'#b5def0':'#e6f8ff');if(v>0){x.strokeStyle='#5aa9c9';x.lineWidth=2.5;x.beginPath();x.moveTo(X+10,Y+14);x.lineTo(X+24,Y+24);x.lineTo(X+20,Y+38);x.moveTo(X+24,Y+24);x.lineTo(X+40,Y+20);x.stroke()}}
  big('#1450782e');powDraw();S.o.forEach((o,p)=>{if(!o.wet)face(o.x,o.y,18,p,o.a);else{disc(o.x,o.y,12,'#8fd3f4');disc(o.x,o.y,7,'#14527a')}});sticks()},
 art:f=>bgr('#14527a')+[0,1,2,3,5,7,8,9].map(i=>`<rect x="${3+i%4*39}" y="${3+(i/4|0)*39}" width="36" height="35" rx="8" fill="${i===5||i===7?'#b5def0':'#e6f8ff'}"/>`).join('')+f(60,58,15,0)+f(138,56,15,1)+'<path d="M46 46l10 6-4 10M126 44l10 8-6 10" stroke="#5aa9c9" stroke-width="3" fill="none"/>'},

{id:'blast',c:'Action',name:'Blaster brawl',goal:2,aim:'Five hits sink a ship. Two rounds win.',bg:'#260b09',how:'Drag to dodge. Your ship fires by itself. Shoot bubbles for triple shots and repairs, and mind the meteors.',keys:'left and right arrows, or A and D',
 init(){pows();S.sx=[W/2,W/2];S.tx=[W/2,W/2];S.hp=[5,5];S.s=[];S.m=[];S.cd=[.5,.5];S.mt=1;S.hu=[0,0];S.dt=0;S.st=[...Array(30)].map(()=>[rnd(0,W),rnd(0,H),rnd(.8,2)]);S.be=[0,0]},
 drag(p,X){S.tx[p]=X},y:p=>p?56:H-56,
 step(dt){S.dt+=dt;powStep(dt,['triple','fix'],o=>{const s=S.s.find(s=>hyp(s.x-o.x,s.y-o.y)<24);if(s){s.d=1;return s.p}return-1},60);
  if((S.mt-=dt)<=0){S.mt=rnd(1.4,2.6);const l=Math.random()<.5,r=rnd(15,26);S.m.push({x:l?-30:W+30,y:H/2+rnd(-90,90),vx:(l?1:-1)*rnd(35,80),vy:rnd(-12,12),r,h:r>20?3:2,a:0})}
  for(const p of[0,1]){if(S.pw[p].fix>0){S.pw[p].fix=0;S.hp[p]=Math.min(5,S.hp[p]+1)}S.hu[p]-=dt;let sp=430;const L=bots[p];
   if(L>=0){sp=[95,150,215,290][L];let t=S.sx[1-p]+S.be[p];if(Math.random()<dt*1.5)S.be[p]=rnd(-1,1)*[90,60,35,20][L];if(S.it&&L)t=S.it.x;for(const s of S.s)if(s.p!==p&&(p?s.vy<0:s.vy>0)){const T=Math.abs(this.y(p)-s.y)/Math.abs(s.vy),X=s.x+s.vx*T;if(T<[.3,.5,.75,.95][L]&&Math.abs(X-S.sx[p])<30){t=S.sx[p]+(X>S.sx[p]?-70:70);if(t<20)t=S.sx[p]+80;if(t>W-20)t=S.sx[p]-80;break}}S.tx[p]=t}
   else{const d=key(p,'r')-key(p,'l');if(d)S.tx[p]=S.sx[p]+d*30}S.sx[p]+=cl(cl(S.tx[p],22,W-22)-S.sx[p],-sp*dt,sp*dt);
   if((S.cd[p]-=dt)<=0){S.cd[p]=.42;const v=p?340:-340;for(const a of has(p,'triple')?[-70,0,70]:[0])S.s.push({x:S.sx[p],y:this.y(p)+(p?24:-24),vx:a,vy:v,p});sfx('tock',p?900:1000)}}
  for(const m of S.m){m.x+=m.vx*dt;m.y+=m.vy*dt;m.a+=dt}
  for(const s of S.s){s.x+=s.vx*dt;s.y+=s.vy*dt;for(const m of S.m)if(!s.d&&hyp(m.x-s.x,m.y-s.y)<m.r+4){s.d=1;m.h--;burst(s.x,s.y,4,['#b9a7d6','#fff'],110,.3);if(m.h<=0){m.d=1;sfx('crash');burst(m.x,m.y,18,['#8f7bb5','#5d4a86'],200,.6)}}
   const e=1-s.p;if(!s.d&&S.hu[e]<=0&&Math.abs(s.y-this.y(e))<18&&Math.abs(s.x-S.sx[e])<22){s.d=1;S.hp[e]--;S.hu[e]=.6;sfx('bump',260);jolt(7);buzz(20);burst(s.x,s.y,16,[COL[e],'#fff',SUN],240,.5);if(S.hp[e]<=0){sfx('boom');burst(S.sx[e],this.y(e),50,[COL[e],SUN,'#ff8a3c'],380,1);return point(s.p)}}}
  S.s=S.s.filter(s=>!s.d&&s.y>-10&&s.y<H+10);S.m=S.m.filter(m=>!m.d&&m.x>-50&&m.x<W+50)},
 draw(){for(const s of S.st)disc(s[0],s[1],s[2],'#ffffff77');for(const m of S.m){shape(m.x,m.y,m.r,6,.82,'#5d4a86',m.a);shape(m.x-2,m.y-2,m.r*.78,6,.82,'#8f7bb5',m.a);disc(m.x+4,m.y+3,m.r*.2,'#5d4a86')}powDraw();for(const s of S.s)box(s.x-3,s.y-9,6,18,3,s.p?'#ff8a7a':'#ffe07a');
  for(const p of[0,1]){if(S.hp[p]<=0)continue;const y=this.y(p),X=S.sx[p];if(S.hu[p]>0&&S.hu[p]*16%2<1)continue;x.save();x.translate(X,y);if(p)x.rotate(Math.PI);poly('#cfd6e6',-26,18,-10,-6,-6,16);poly('#cfd6e6',26,18,10,-6,6,16);poly(p?'#9c1310':'#c98500',0,-30,15,14,-15,14);poly('#ff8a3c',-7,16,7,16,0,24+Math.random()*10);x.restore();face(X,y+(p?-1:1)*2,12,p,p?Math.PI/2:-Math.PI/2)}
  for(const p of[0,1])side(p,h=>{for(let i=0;i<5;i++)box(18+i*20,h-16,16,8,4,i<S.hp[p]?COL[p]:'#5a2a22');txt(score[p],W-24,h-18,24,'#fff')})},
 art:f=>bgr('#260b09')+[[20,16],[60,8],[100,20],[140,10],[30,82],[90,88],[150,70]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.8" fill="#fff"/>`).join('')+`<path d="M56 34L20 52L56 70L50 52z" fill="#cfd6e6" transform="rotate(180 38 52)"/><path d="M66 48L26 34V62z" fill="#c98500"/><path d="M104 38l26-14v28z" fill="#9c1310" transform="translate(6 4)"/><circle cx="86" cy="66" r="13" fill="#8f7bb5"/><rect x="70" y="45" width="16" height="6" rx="3" fill="#ffe07a"/><rect x="88" y="38" width="16" height="6" rx="3" fill="#ff8a7a"/>`+f(38,48,10,0)+f(128,42,10,1)}
);
