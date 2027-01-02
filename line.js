// Blocking physics. Two big men push on each other; who gives ground comes from weight, strength, leverage and hand fit.
// Moves are real motions with a cost: they knock hands away and burst sideways, but leave the chest open while they happen.
// Units match sim.js: pixels (8 = 1 yard), seconds, pounds. A free defender is handed to the tackle physics in sim.js.
const Line=(()=>{
const DT=Sim.DT,cl=Sim.clamp,len=Math.hypot,sk=v=>(v-70)/30,REACH=16.5;
const SKILL={pb:70,rb:70,str:70,ft:70,aw:70,bd:70, pm:70,fm:70,fs:70,sh:70};
// what each move does: how hard it hits the hands, how fast it goes sideways, how much push is left during it, and how long it takes
const MOVE={
  bull:{name:'Bull rush',kind:'strength',hands:0,burst:0,push:1.4,dur:1.25,lean:f=>1},
  rip:{name:'Rip',kind:'strength',hands:.74,burst:62,push:1,dur:.5,lean:f=>.7+.45*f},
  swim:{name:'Swim',kind:'finesse',hands:.8,burst:74,push:.5,dur:.44,lean:f=>.4+.95*f},
  spin:{name:'Spin',kind:'finesse',hands:.76,burst:86,push:.28,dur:.48,lean:f=>.12+1.3*f}};
const HOLD=.04,PLAIN=.95,WEAR=[.3,1.5],WALL=4,RUN={drive:-14,help:0,shed:1};      // RUN: how the run blocking of a live play differs from the sandbox's
function man(o){return{x:0,d:0,z:0,vx:0,vd:0,vz:0,tx:0,td:0,wx:0,wd:0,phase:0,down:0,downT:0,hitT:-9,face:1,side:0,load:0,legs:1,grip:0,ready:0,fw:.35,G:0,...o}}
function create(set,seed=1){
  set={...SKILL,play:'pass',match:'one',move:'his',bw:310,dw:290,flags:'real',...set};
  let h=Math.imul(seed^0x9e3779b9,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);let s=((h^h>>>16)>>>0)%2147483646+1;const rnd=()=>(s=s*48271%2147483647)/2147483647;
  const pass=set.play==='pass',K=Sim.SKILL,bk={...K,...set},B=[],D=[];
  const addB=(d,num,x=-12)=>B.push(man({role:'ol',num,m:set.bw,x,d,k:bk,face:1,hand:rnd()*2-1,hr:rnd(),lag:.15-.05*sk(set.aw)+.05*rnd()}));
  const addD=(d,num,x=13,lb)=>D.push(man({role:lb?'lb':'dl',num,def:1,m:lb?238:set.dw,x,d,k:{...K,...set,hp:75,pu:lb?74:58},face:-1,hand:rnd()*2-1,lag:.17-.05*sk(set.fs)+.06*rnd(),top:(lb?7.4:6.2)*8*(1+.12*sk(set.fs)),ext:1,
    side0:rnd()<.5?1:-1,next:(pass?.75:1)+.5*rnd(),pick:rnd(),r:rnd}));
  if(set.match==='one'){addB(0,'71');addD(rnd()*6-3,'90')}
  else if(set.match==='double'){addB(-9,'71');addB(10,'64');addD(rnd()*4-2,'90');if(!pass)addD(rnd()*16-8,'58',50,1)}
  else{[-38,-19,0,19,38].forEach((d,i)=>addB(d,['71','64','55','66','72'][i]));[-31,-10,11,31].forEach((d,i)=>addD(d+rnd()*4-2,['93','97','90','91'][i]));if(!pass){addD(-14+rnd()*8,'58',54,1);addD(16+rnd()*8,'52',56,1)}}
  const R=man({role:pass?'qb':'rb',num:pass?'12':'22',m:pass?220:212,x:pass?-26:-64,d:pass?0:0,k:{...K,el:74},face:1,phase:rnd()*8});
  const S=Sim.open({R,tacklers:D,mates:B,pocket:pass,box:[-400,400],goal:1e4,set:{flags:set.flags}},seed);
  for(const T of D){T.want=T.top;T.ready=10}R.want=0;R.wantD=0;
  // everyone starts on a man; whoever is left over helps where the pocket is weakest
  const taken=new Set;for(const T of D.filter(t=>t.role==='dl')){const b=B.filter(b=>!taken.has(b)).sort((a,b)=>Math.abs(a.d-T.d)-Math.abs(b.d-T.d))[0];if(b){b.man=T;taken.add(b);T.main=b}}
  for(const b of B)if(!b.man)b.help=1;
  const eye=()=>.6+.4*rnd(),refs=[{who:'top sideline',x:-20+40*rnd(),d:-(70+40*rnd()),eye:eye()},{who:'bottom sideline',x:-20+40*rnd(),d:70+40*rnd(),eye:eye()},{who:'referee',x:-(95+30*rnd()),d:-20+40*rnd(),eye:eye()}];
  return{t:0,set,pass,S,R,B,D,all:[R,...B,...D],refs,log:[],tags:[],fouls:[],flags:[],result:null,edge:0,press:0,rnd,lane:0,ox:0,od:0}}
const cur0=(e,n)=>e.vx*n.x+e.vd*n.d;
const steer=(b,vx,vd,acc,dt)=>{const x=vx-b.vx,d=vd-b.vd,l=len(x,d),k=l?Math.min(1,acc*dt/l):0;b.vx+=x*k;b.vd+=d*k};
const note=(L,text,kind,who,tag)=>{L.log.push({t:L.t,text,kind});if(who)L.tags.push({t:L.t,who,tag,kind})};
const mine=(L,T)=>L.B.filter(b=>b.on===T&&!b.down);
// the runner looks for the widest gap a few times a second
function read(L){const R=L.R;if(L.t>(L.look||0)){L.look=L.t+.09;const ahead=[...L.D,...L.B].filter(p=>p.x>R.x-2&&p.x<R.x+58);let best=-1e9;
        for(let d=L.od-56;d<=L.od+56;d+=4){let v=-Math.abs(d-R.d)*(L.game?.33:.28)-Math.abs(d-L.od)*(L.game?L.aimK||.11:.06);for(const p of ahead){const g=Math.abs(p.d+p.vd*.25-d),near=1-(p.x-R.x)/75;if(g<13)v-=(13-g)*(p.def?p.ext&&p.eng?1.25:2.1:.95)*near}if(d===L.lane)v+=2.5;if(v>best){best=v;L.lane=d}}}
  return L.lane}
function step(L,cue,push){
  const{S,R,set,pass}=L,dt=DT;L.t+=dt;if(L.dead||L.game&&S.ball){if(!L.dead)stop(L);if(!L.air)Sim.step(S,push);return}L.edge*=1-dt*3;
  // ---- the back: a quarterback drops and waits, a runner reads the widest lane
  if(!L.game&&!S.result&&!S.ball){if(pass){R.want=R.x>-54&&L.t<1.6?-30:0;R.wantD=0}
    else if(L.t>.12){read(L);
      const w=66;R.want=w*(R.x<-18?.86:1);R.wantD=cl((L.lane-R.d)*5,-46,46)}}
  const goal={x:R.x+(pass?0:R.vx*.22),d:R.d+(pass?0:R.vd*.22)};
  // ---- who is on whom
  for(const b of L.B){if(b.down){fallStep(b,dt);continue}if(L.t<b.lag)continue;
    if(!b.on)seek(L,b,goal,dt)}
  // ---- defenders still tied up or not there yet
  for(const T of L.D){if(!T.ext||T.down)continue;if(L.t<T.lag)continue;
    const E=mine(L,T),gx=goal.x-T.x,gd=goal.d-T.d,gl=len(gx,gd)||1,g={x:gx/gl,d:gd/gl},n={x:-g.d,d:g.x};
    if(!E.length){                                                   // no hands on him: he runs at his target
      const lb=T.role==='lb',read=lb?(L.game?(T.read===undefined?.95:T.read):.7):0;if(L.game&&lb&&L.t<=read&&!L.air){steer(T,-7,cl(R.vd*.55,-26,26),150,dt)}   // until he reads the play a linebacker shuffles with the back's first steps
      if(L.t>read){if(L.air&&gl<24){steer(T,0,0,200,dt);T.x+=T.vx*dt;T.d+=T.vd*dt;stride(T,dt,.05);T.eng=0;continue}const wall=L.B.some(b=>!b.down&&b.sure&&!b.on&&b.man===T&&len(b.x-T.x,b.d-T.d)<38)||L.B.some(b=>!b.down&&!(b.lost===T&&L.t<b.lostT+.5)&&(b.man===T||!b.on)&&len(b.x-T.x,b.d-T.d)<30&&(b.x-T.x)*g.x+(b.d-T.d)*g.d>3);if(gl<46&&!wall||gl<15||T.beat&&L.t>T.beat){release(L,T);continue}steer(T,g.x*T.top,g.d*T.top,150*(1+.4*sk(T.k.fs)),dt)}
      T.x+=T.vx*dt;T.d+=T.vd*dt;stride(T,dt,.14);T.eng=0;continue}
    fight(L,T,E,g,n,gl,goal,dt,cue)}
  if(pass&&!S.result)for(const b of L.B){const x=R.x-b.x,d=R.d-b.d,l=len(x,d)||1;if(!b.down&&l<13){const q=L.game?.05:.3;R.x+=x/l*(13-l)*q;R.d+=d/l*(13-l)*q}}   // his own man backs into him
  apart(L);
  for(const b of L.B)if(!b.down){b.x+=b.vx*dt;b.d+=b.vd*dt;stride(b,dt,b.on?.1+.16*b.fw:.08)}
  if(!L.air)Sim.step(S,push||0);
  if(!L.game)finish(L);else if(pass&&!L.press&&L.D.some(T=>!T.ext&&!T.down&&len(T.x-R.x,T.d-R.d)<22))L.press=L.t}
function stride(b,dt,lean){b.phase=(b.phase+Math.max(len(b.vx,b.vd),b.on||b.eng?9:0)*dt/5)%8;const k=Math.min(1,dt*9),v=b.face*lean;b.tx+=(v+(b.rock||0)-b.tx)*k;b.td+=(0-b.td)*k;b.wx=b.wd=0}
function fallStep(b,dt){b.downT+=dt;b.tx+=(b.fallTo-b.tx)*Math.min(1,dt*9);b.vx*=1-dt*5;b.vd*=1-dt*5;b.x+=b.vx*dt;b.d+=b.vd*dt}
// a blocker with no hands on anyone goes to his man, or to the most dangerous free one
function seek(L,b,goal,dt){
  const{pass,set}=L;let T=b.man;const see=.3*(1-.75*sk(b.k.aw));
  if(b.path){                                                        // pullers, lead blockers and a screen: run the track first, unless his man shows up on the way
    const q=b.path[0];if(b.path.length===1&&T&&T.role==='dl'&&!T.down){q.x=T.x-9;q.d=T.d}const x=q.x-b.x,d=q.d-b.d,l=len(x,d)||1;if(l<8||T&&!T.down&&len(T.x-b.x,T.d-b.d)<20)b.path=b.path.length>1&&l<8?b.path.slice(1):null;
    if(b.path){const v=b.top*(b.role==='ol'?1.27:.82);steer(b,x/l*v,d/l*v,260,dt);if(Math.abs(b.vx)>8)b.face=b.vx>0?1:-1;return}}
  if(T&&(T.down||!T.ext&&!(b.sure&&!T.grip&&!T.hit)||b.lost===T&&L.t<(b.lostT||0)+.55))T=null;
  if(!T){if(L.t<(b.think||0))return drift(b,dt,L);
    // help: the free man first, then double the one winning his block
    const ok=L.D.filter(D=>!D.down&&!D.lunge&&!D.hit&&!(b.lost===D&&L.t<b.lostT+.55)&&mine(L,D).length<2),danger=D=>len(D.x-goal.x,D.d-goal.d)+len(D.x-b.x,D.d-b.d)*1.1-(D.ext&&mine(L,D).length?0:22)+(D.role==='lb'&&pass&&!D.rush?99:0);
    T=ok.filter(D=>len(D.x-b.x,D.d-b.d)<(L.game&&!pass&&(b.role!=='ol'||b.far)?(L.ran?90:b.far?80:40):(b.help?46:34)+(L.game&&!pass?RUN.help:0))&&(D.x-goal.x)*(b.x-goal.x)+(D.d-goal.d)*(b.d-goal.d)>0).sort((a,c)=>danger(a)-danger(c))[0];b.think=L.t+Math.max(.06,see);b.man=T||b.man;if(!T)return drift(b,dt,L)}
  const gx=goal.x-T.x,gd=goal.d-T.d,gl=len(gx,gd)||1,q=15,E=mine(L,T);let px=T.x+gx/gl*q,pd=T.d+gd/gl*q;
  if(E.length){const e=E[0],sd=Math.sign((b.d-e.d)||1);px=T.x+gx/gl*12;pd=e.d+sd*13}
  const top=b.role!=='ol'&&!pass?b.top*.92:(pass?34:44)*(1+.18*sk(b.k.ft)),x=px-b.x,d=pd-b.d,l=len(x,d)||1;
  if(pass&&!L.kick&&!E.length&&l>14&&T.x-b.x>13&&L.t<1.1)steer(b,-15,cl(d*6,-top,top),190,dt);            // kick back and square up instead of lunging
  else steer(b,x/l*Math.min(top,l*8),d/l*Math.min(top,l*8),190*(1+.3*sk(b.k.ft)),dt);
  b.face=T.x>b.x-2?1:-1;
  if(len(T.x-b.x,T.d-b.d)<REACH+(E.length?2.5:0)&&(!T.lunge||b.sure&&!T.hit&&!T.grip&&T===b.man))engage(L,b,T,E)}
// nobody to block: stand ready, or in the game run out in front of the ball; a back staying in steps up beside the quarterback
function drift(b,dt,L){if(!L||!L.game||L.air)return steer(b,0,0,120,dt);const R=L.R;let x,d,v;if(L.pass){if(b.role!=='rb')return steer(b,0,0,120,dt);x=R.x+17-b.x;d=R.d+(b.d<R.d?-9:9)-b.d;v=40}else{x=R.x+30-b.x;d=(b.d-R.d)*-.15;v=b.top*.85}
  const l=len(x,d)||1,k=Math.min(v,l*5)/l;steer(b,x*k,d*k,200,dt);if(Math.abs(b.vx)>10)b.face=b.vx>0?1:-1}
function engage(L,b,T,E){
  const{set,pass}=L,u={x:b.x-T.x,d:b.d-T.d},l=len(u.x,u.d)||1;u.x/=l;u.d/=l;
  if(!T.ext){T.ext=1;T.picked=0;T.lunge=0;T.beat=0;note(L,`${b.num} picks up ${T.num}`,'help')}
  b.on=T;b.t0=L.t;b.G=cl(.62+.16*sk(pass?b.k.pb:b.k.rb)+.12*b.hand,.25,1);T.eng=1;
  if(!E.length){                                                      // first contact: low, inside hands and a good get-off carry over
    b.fit=1+.1*sk(pass?b.k.pb:b.k.rb)+.07*b.hand;T.fit=1+.08*sk(Math.max(T.k.pm,pass?0:T.k.sh))+.07*T.hand;
    const vb=b.vx*u.x+b.vd*u.d,vt=T.vx*u.x+T.vd*u.d,v=(vb*b.m+vt*T.m)/(b.m+T.m);T.va=v*.75;T.vl=0;b.fw=pass?.3:.6;T.t0=L.t;
    b.rock=-.12*Math.max(0,vt-20)/40*b.face;L.hits=(L.hits||0)+1;L.bump={t:L.t,x:(b.x+T.x)/2,d:(b.d+T.d)/2,p:Math.abs(vb-vt)};T.next=Math.max(T.next,L.t+.22)}
  else{b.fit=E[0].fit;b.fw=.45;note(L,`Double team on ${T.num}`,'help',b,'Double team')}}
function choose(L,T,b){const want=L.set.move||'his',fw=b.fw,s=T.k;if(want!=='his')return want;
  const r=L.rnd,score={bull:s.pm*(1.22-.75*fw),rip:s.pm*(.72+.32*fw),swim:s.fm*(.6+.55*fw),spin:s.fm*(.32+.95*fw)};let best,top=-1;for(const k in score){const v=score[k]*(.72+.56*r());if(k!==T.last&&v>top){top=v;best=k}}return best}
function fight(L,T,E,g,n,gl,goal,dt,cue){
  const{set,pass}=L,b=E[0],two=E[1],wt=m=>(m/300)**.75;
  // ---- moves: he waits for his moment, then commits
  if(!T.mv&&(L.t>T.next||cue&&T.cued!==cue)){T.cued=cue;const k=choose(L,T,b),M=MOVE[k];let side=T.side0;
    if(two)side=-Math.sign((two.x-b.x)*n.x+(two.d-b.d)*n.d)||1;else{const lat=(b.x-T.x)*n.x+(b.d-T.d)*n.d;if(Math.abs(lat)>1.6)side=-Math.sign(lat)}
    if(k==='spin')side=-side||1;
    T.mv={k,M,t:L.t,side,fw:b.fw,sell:.57+.86*L.rnd()};T.last=k;T.side0=-T.side0;const skl=sk(M.kind==='strength'?T.k.pm:T.k.fm)*(pass?1:.6)+(pass?0:.8*sk(T.k.sh)),def=sk(pass?b.k.pb:b.k.rb);
    for(const e of E)e.G=Math.max(0,e.G-M.hands*M.lean(e.fw)*(1.03+.24*skl-.25*def-.1*e.hand)*(two?.62:1)*(pass?1:.66)*T.mv.sell);
    note(L,`${T.num}: ${M.name.toLowerCase()}`,M.kind,T,M.name)}
  let burst=0,push=1;const mv=T.mv;
  if(mv){const a=(L.t-mv.t)/mv.M.dur;if(a>=1){T.mv=null;T.next=L.t+.5+.45*L.rnd()-.12*sk(T.k.fs);
      if(mv.M.burst&&b.G>.42){T.stone=L.t+.38;note(L,`${b.num} stops the ${mv.M.name.toLowerCase()}`,'block',b,'Stopped it');b.fw=Math.min(.8,b.fw+.1)}}                          // the blocker kept his hands on: the rusher is stood up
    else{push=mv.M.push*(1+.1*sk(mv.M.kind==='strength'?T.k.pm:T.k.fm));burst=mv.M.burst*(1+.15*sk(mv.M.kind==='strength'?T.k.pm:T.k.fm))*mv.side*(.8+.2*mv.sell)*(pass?1.2:1.05)}}
  // ---- the push: whoever has more behind it moves the other man
  const Pd=wt(T.m)*(1+.23*sk(T.k.pm))*T.fit*push*(L.t<(T.stone||0)?.6:1);
  let Pb=0;for(const e of E)Pb+=wt(e.m)*(1+.26*sk(e.k.str))*(1+.14*sk(pass?e.k.pb:e.k.rb))*(e.fit||1)*(.86+.28*e.fw)*(e===b?1:.8)*(.55+.45*Math.min(1,e.G*1.8));
  if(L.game&&pass)Pb*=1-WEAR[0]*cl(L.t-WEAR[1],0,5);                              // nobody can hold a block forever
  const diff=Pd-Pb,lean=mv&&mv.k==='bull'?.92:cl(.34+.55*(Pd/Pb-.75),.2,.85)*(pass?1:1.25);
  for(const e of E)e.fw+=(Math.min(1,lean)-e.fw)*dt*(mv&&mv.k==='bull'?1.9:2.6);
  const vt=cl((pass?L.kick?WALL:8:L.game?RUN.drive:-10)+38*diff,L.game&&pass?-5:-26,36);T.va+=(vt-T.va)*Math.min(1,dt*5);
  L.edge+=(cl(diff*1.6,-1,1)-L.edge)*Math.min(1,dt*8);
  // ---- sideways: his burst against the grip on him
  const grip=Math.min(1,E.reduce((s,e)=>s+e.G,0)),probe=burst?0:7*Math.sin(L.t*3+T.pick*6),tl=(burst+probe)*(1-.8*grip);
  T.vl+=(tl-T.vl)*Math.min(1,dt*(burst?17:6));
  T.vx=g.x*T.va+n.x*T.vl;T.vd=g.d*T.va+n.d*T.vl;T.x+=T.vx*dt;T.d+=T.vd*dt;T.face=goal.x<T.x+4?-1:1;stride(T,dt,.12+.1*cl(diff,0,1));
  // ---- the blockers mirror what they have seen so far, slower when they are leaning
  const react=.15*(1-.38*sk(b.k.aw))*(1-.32*sk(pass?b.k.pb:b.k.rb))*(mv?.55+.45*mv.sell+.35*b.fw:1);
  E.forEach((e,i)=>{const lat=T.vl;e.see=(e.see||0)+(lat-(e.see||0))*Math.min(1,dt/react);
    let px=T.x+g.x*15,pd=T.d+g.d*15;if(E.length>1){const sd=(i?1:-1)*Math.sign(((E[1].x-E[0].x)*n.x+(E[1].d-E[0].d)*n.d)||1);px=T.x+g.x*13+n.x*sd*7.5;pd=T.d+g.d*13+n.d*sd*7.5}
    const x=px-e.x,d=pd-e.d,la=x*g.x+d*g.d,ll=x*n.x+d*n.d,V=30*(1+.24*sk(e.k.ft))*(1.12-.42*e.fw);
    const late=mv&&mv.M.burst&&L.t-mv.t<.09-.085*sk(e.k.aw),want=late?cur0(e,n):cl(ll*5+e.see*.5,-V,V)   // he has to recognise the move first
     ,A=230*(1+.3*sk(e.k.ft))*(1.1-.45*e.fw)*dt,cur=e.vx*n.x+e.vd*n.d,nl=cur+cl(want-cur,-A,A),al=T.va+cl(la*9,-40,40);
    e.vx=g.x*al+n.x*nl;e.vd=g.d*al+n.d*nl;e.face=T.x>e.x-2?1:-1;e.rock=(e.rock||0)*(1-dt*4)+(T.va>16?-.012*e.face*(T.va-16)*dt*4:0);
    const gap=len(e.x-T.x,e.d-T.d);if(gap<18.5)e.G=Math.min(1,e.G+dt*(burst?.25:.95)*(L.game&&pass?1-.2*cl(L.t-2.8,0,4):1)*(1+.4*sk(pass?e.k.pb:e.k.rb)));else e.G=Math.max(0,e.G-dt*3);
    const front=((e.x-T.x)*g.x+(e.d-T.d)*g.d),off=Math.abs((e.x-T.x)*n.x+(e.d-T.d)*n.d);
    // out of position he is only hanging on by his hands, and those slip; a runner going by makes the defender tear loose
    const past=front<5||off>10.5&&front<12.2,by=!pass&&gl<26;
    const open=L.game&&!pass&&(T.role==='db'||T.role==='fs');if(open)e.G-=dt*2.3;                // small men in space do not stay blocked long
    if(past||by)e.G-=dt*(past?(pass?3.4:1.55):.5)*(L.game&&!pass?RUN.shed:1)*(1+.4*sk(pass?Math.max(T.k.pm,T.k.fm):T.k.sh)-.25*sk(pass?e.k.pb:e.k.rb));
    if(e.G<.06&&(past||open||by&&gl<13)||gap>23)lose(L,T,e)});
  // ---- in the run game the second man leaves for the next level once the block is under control
  if(two&&!pass&&!two.down&&two.on===T&&L.t-two.t0>.5+(T.va>2?.3:0)){const lb=L.D.filter(D=>D!==T&&!D.down&&!mine(L,D).length&&D.role==='lb'&&!L.B.some(o=>o!==two&&o.man===D&&!o.on)&&len(D.x-two.x,D.d-two.d)<48+12*sk(two.k.aw)).sort((a,c)=>len(a.x-two.x,a.d-two.d)-len(c.x-two.x,c.d-two.d))[0];if(lb){two.on=null;two.man=lb;two.G=0;T.stone=L.t+.5;T.next=Math.max(T.next,L.t+.7);note(L,`${two.num} climbs to ${lb.num}`,'help',two,'Climbs')}}
  // ---- somebody goes down
  if(!pass&&T.va<-17&&diff<-.5){T.crush=(T.crush||0)+dt;if(T.crush>.7&&b.G>.6){note(L,`${b.num} puts ${T.num} on his back`,'block',b,'Pancake');for(const e of E)e.on=null,e.man=null;T.pancake=1;T.ext=0;T.hit=1;T.free=1;T.tx=-.85*T.face;T.wx=-3*T.face;T.vx=-T.face*18;return}}else T.crush=0;
  if(T.va>25&&b.fw<.75&&diff>.4){b.shove=(b.shove||0)+dt;if(b.shove>.5){b.down=1;b.downT=0;b.on=null;b.fallTo=-1.5*b.face;b.vx=T.vx*.8;b.vd=T.vd*.8;note(L,`${T.num} runs over ${b.num}`,'strength');beaten(L,T,b)}}else b.shove=0;
  if(L.game&&pass)T.crowd=gl<31?(T.crowd||0)+dt:0;                       // blocker backed right into the quarterback: he can reach around
  if(pass&&(gl<17||T.crowd>.7)&&T.ext&&!L.air){for(const e of E){e.on=null;e.lost=T;e.lostT=L.t;e.man=null}if(!L.win)L.win={t:L.t,how:'Bull rush',kind:'strength',lean:0,num:T.num,b:b.num,into:1};T.eng=0;T.mv=null;release(L,T);return}
  if(pass&&gl<31&&!L.press){L.press=L.t;note(L,`The pocket collapses on the quarterback`,'strength')}}
// a blocker who has been beaten lets go, unless his discipline fails him
function lose(L,T,b){
  const risk=HOLD*(L.game?.55:1)*2**((70-b.k.bd)/12.5)*(L.set.flags==='extra'?6:1);
  if(b.G>.02&&!b.held&&b.hr<risk*2.2){if(!b.grab){b.grab=L.t}if(L.t-b.grab<.5){T.va*=.86;T.vl*=.86;if(L.t-b.grab>.2&&!b.foul){b.foul=1;hold(L,b,T)}b.G=.4;return}b.held=1}
  b.on=null;b.lost=T;b.lostT=L.t;b.think=L.t+.3*(1-.6*sk(b.k.aw));b.man=null;b.hr=L.rnd();if(!mine(L,T).length)beaten(L,T,b)}
function beaten(L,T,b){T.mvWon=T.mv?T.mv.k:null;const how=T.mv?MOVE[T.mv.k].name:'Effort';if(!L.win&&(L.pass||L.R.x<T.x-2)){L.win={t:L.t,how,kind:T.mv?T.mv.M.kind:'effort',lean:T.mv?T.mv.fw:0,num:T.num,b:b.num}}note(L,`${T.num} beats ${b.num}`,'win',T,'Beat him');T.wonT=L.t;T.mv=null;T.eng=0;T.beat=L.t+.12;T.next=L.t+.6;const a=len(T.vx,T.vd);T.vl=0}
function release(L,T){T.ext=0;T.eng=0;T.beat=0;T.picked=0;T.lunge=0;T.hit=0;T.missed=0;T.ready=L.S.t;T.want=T.top*(L.game?1:1.06)}
function hold(L,b,T){const px=(b.x+T.x)/2,pd=(b.d+T.d)/2,views=L.refs.map(r=>{const x=r.body?r.body.x:r.x,d=r.body?r.body.d:r.d,vx=px-x,vd=pd-d,l=len(vx,vd);let clear=1;for(const o of L.all){if(o===b||o===T)continue;const t=((o.x-x)*vx+(o.d-d)*vd)/l,off=Math.abs((o.x-x)*vd-(o.d-d)*vx)/l;if(t>0&&t<l-2.5&&off<4.5)clear=0}
    const score=PLAIN*(clear?1:.5)*cl(1.2-l/330,.5,1.1)*r.eye;return{who:r.who,x,d,px,pd,clear,score,saw:score>.62}}),seen=views.some(v=>v.saw),f={t:L.t,name:'Holding',k:'hold',on:'offense',by:views.reduce((a,v)=>v.score>a.score?v:a).who,b,x:px,d:pd,views,seen,why:views.every(v=>!v.clear)?'Every ref was screened by bodies':'Nobody was looking at that block'};L.fouls.push(f);if(seen)L.flags.push(f)}
// two bodies cannot share the same ground
function apart(L){const A=[...L.B,...L.D.filter(T=>T.ext)];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.down||b.down)continue;const x=b.x-a.x,d=b.d-a.d,l=len(x,d)||1,pair=a.on===b||b.on===a,o=(pair?13.5:9.5)-l;if(o<=0)continue;const w=b.m/(a.m+b.m),k=Math.min(1,.35);a.x-=x/l*o*w*k;a.d-=d/l*o*w*k;b.x+=x/l*o*(1-w)*k;b.d+=d/l*o*(1-w)*k}}
function finish(L){const{S,R,pass}=L;if(L.result)return;const r=S.result;
  if(pass){for(const T of L.D)if(!T.ext&&!T.down&&!L.press&&len(T.x-R.x,T.d-R.d)<22)L.press=L.t;
    if(r)L.result={kind:r.kind==='fumble'?'fumble':'sack',t:L.t,by:r.by};else if(L.t>=5)L.result={kind:'held',t:5}}
  else{if(r)L.result={kind:r.kind==='fumble'?'fumble':'stopped',yards:r.x/8,by:r.by};else if(R.x>112)L.result={kind:'open',yards:R.x/8};else if(L.t>7)L.result={kind:'stopped',yards:R.x/8}
    if(!L.contact&&S.contact)L.contact=R.x/8}
  if(L.result)L.result.won=!L.win||L.pass&&L.win.t>2.5}
// ---- a live play in the game: the men are already on the field, each with his own size and skills
function attach(o,seed){let s=seed*48271%2147483647||7;const rnd=()=>(s=s*48271%2147483647)/2147483647;rnd();const eye=()=>.6+.4*rnd();
  const L={game:1,kick:o.kick,t:0,set:{flags:'real'},pass:o.pass,S:o.S,R:o.R,B:o.B,D:o.D,all:o.all,log:[],tags:[],fouls:[],flags:[],result:null,edge:0,press:0,rnd,lane:o.od,ran:!o.pass,ox:o.ox,od:o.od,
    refs:[{who:'top sideline',x:o.ox-20+40*rnd(),d:o.box[0]-4,eye:eye()},{who:'bottom sideline',x:o.ox-20+40*rnd(),d:o.box[1]+4,eye:eye()},{who:'referee',x:o.ox-95-30*rnd(),d:o.od-20+40*rnd(),eye:eye()}]};
  for(const b of o.all)if(!b.def)ready(L,b);else ready(L,b,1);
  const taken=new Set,ol=o.B.filter(b=>b.role==='ol');for(const T of o.D.filter(t=>t.role==='dl')){const b=ol.filter(b=>!taken.has(b)).sort((a,b)=>Math.abs(a.d-T.d)-Math.abs(b.d-T.d))[0];if(b){b.man=T;taken.add(b)}}
  for(const b of o.B)if(!b.man)b.help=1;assign(o,L);return L}
// the play call: a man to block, and the track to him
function assign(o,L){if(L)L.aimK=o.aimK;if(o.assign)for(const[b,a]of o.assign){if(b.on||!o.B.includes(b))continue;b.man=a.man||null;b.path=a.path||null;b.sure=a.man?1:0;b.help=1}}
function ready(L,b,def){const r=L.rnd;Object.assign(b,{fw:.35,G:0,on:null,man:null,path:null,sure:0,far:b.far||0,mv:null,eng:0,lost:null,help:0,think:0,hr:r()});
  if(!def){b.hand=r()*2-1;b.lag=.15-.05*sk(b.k.aw)+.05*r()}else Object.assign(b,{lag:.17-.05*sk(b.k.fs)+.06*r()+(b.hold||0),ext:b.role==='dl'||b.role==='lb'?1:0,beat:0,stone:0,va:0,vl:0,side0:r()<.5?1:-1,next:L.t+(L.pass?.75:1)+.5*r(),pick:r()})}
// the pass was caught: the same men now block for a runner downfield
function turn(L,o){Object.assign(L,{pass:false,air:0,S:o.S,R:o.R,B:o.B,D:o.D,win:null});for(const T of o.D){if(!L.B.some(b=>b.on===T)){T.ext=0;T.eng=0;T.mv=null}T.lag=0}for(const b of o.B){if(!b.on)b.man=null;b.help=1;b.lag=0;b.path=null;b.sure=0}assign(o,L)}
function stop(L){L.dead=1;for(const b of L.B)b.on=b.man=null;for(const T of L.D){T.mv=null;T.eng=0;if(L.S.ball)T.ext=0}}
const flip=(L,b)=>{if(!b.mv||b.mv.k!=='spin')return false;const a=(L.t-b.mv.t)/b.mv.M.dur;return a>.22&&a<.72};
function run(set,seed){const L=create(set,seed);while(!L.result)step(L);return L}
return{WEAR,RUN,attach,turn,stop,read,flip,fallStep,create,step,run,SKILL,MOVE,DT}})();
if(typeof module!=='undefined')module.exports=Line;
