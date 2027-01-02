// Tackle physics. No clips and no dice: every result comes from momentum, hit height, balance and grip.
// Units: pixels (8 = 1 yard), seconds, pounds. x runs upfield, d is depth toward the viewer, z is height off the ground.
// A body is a leaning mass on two feet: (tx,td) is how far it tips, in radians, along x and d.
const Sim=(()=>{
const lerp=(a,b,t)=>a+(b-a)*t,YD=8,G=220,COM=11,INERTIA=64,DT=1/120,DOWN=1.5;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),len=Math.hypot;
const COMMIT={high:.2,waist:.23,legs:.25};   // how early he has to leave his feet
// how good every defense in the live game is at the tackle itself: a better hold, less stray aim, quicker eyes, feet under him in the open field. The sandboxes keep the old numbers (1, 7, .17, 1.8).
const D={grip:1.3,aim:2.5,eye:.13,feet:2.1,settle:.75};
const GRIP=.95,TIRE=.25,HOLD=51,CUT0=50,CUT=1.12;
const TILT={high:.2,waist:.8,legs:1.32};
function body(o){return{x:0,d:0,z:0,vx:0,vd:0,vz:0,tx:0,td:0,wx:0,wd:0,phase:0,down:0,downT:0,hitT:-9,face:1,side:1,load:0,legs:1,...o}}
// Skills run 40 to 99 and 70 is average. Each one scales a physical quantity (grip, leg drive, aim), never an outcome.
const SKILL={pw:70,bl:70,el:70,bs:70,hp:70,wr:70,pu:70,st:70,di:70,rd:70,cr:70},sk=v=>(v-70)/30;
// Fouls. RISK is how much of a man's possible hand and head placement is illegal at average discipline; 45 discipline is about 4x that, 95 a quarter.
const RISK={mask:.026,collar:.028,head:.105,hip:.006,stiff:.009},loss=(d,S)=>2**((70-d)/12.5)*(S.set.flags==='extra'?6:1);
const FOUL={mask:['Face mask','defense'],collar:['Horse-collar tackle','defense'],head:['Lowering the head','defense'],hip:['Hip-drop tackle','defense'],late:['Late hit','defense'],stiff:['Face mask on the runner','offense']};
// PLAIN is how easy each foul is to notice with a clear view. Helmet and hip-drop fouls are quick and look like normal tackles, so most go uncalled, as in the NFL.
const PLAIN={mask:1.38,collar:1.02,head:.74,hip:.67,late:1.4,stiff:1},NEED=.62;
// three officials near the ball: one on each sideline and the referee trailing the play. Bodies block their view of the exact spot of the foul.
function look(S,k,b){const R=S.R,T=k==='stiff'?S.tacklers.find(T=>T.grip>0)||S.tacklers[0]:b,ux=T.x-R.x,ud=T.d-R.d,l=len(ux,ud)||1,at={mask:[R,6],collar:[R,4],head:[R,5],hip:[R,3],late:[R,4],stiff:[T,-5]}[k],px=at[0].x+ux/l*at[1],pd=at[0].d+ud/l*at[1];
  return S.refs.map(r=>{const x=r.body?r.body.x:R.x+r.x,d=r.body?r.body.d:r.at===undefined?R.d+r.d:r.at,vx=px-x,vd=pd-d,L=len(vx,vd);let clear=1;
    for(const o of S.mates?S.all.concat(S.mates):S.all){if(o.late>0)continue;const t=((o.x-x)*vx+(o.d-d)*vd)/L,off=Math.abs((o.x-x)*vd-(o.d-d)*vx)/L;if(t>0&&t<L-2.5&&off<4.5)clear=0}
    const score=PLAIN[k]*(clear?1:.42)*clamp(1.2-L/330,.5,1.1)*r.eye*(1+.2*sk(S.set.cr));return{who:r.who,x,d,px,pd,clear,eye:r.eye,score,saw:score>NEED}})}
function flag(S,k,b){if(S.fouls.some(f=>f.k===k&&f.b===b))return;const views=look(S,k,b),best=views.reduce((a,v)=>v.score>a.score?v:a),f={k,b,t:S.t,name:FOUL[k][0],on:FOUL[k][1],x:b.x,d:b.d,views,seen:best.saw,by:best.who};S.fouls.push(f);
  if(f.seen)S.flags.push(f);else f.why=views.every(v=>!v.clear)?'Every ref was screened by bodies':!best.clear||best.eye<.76?'The ref with a clear view was looking elsewhere':'It was too quick to spot from there'}
// what the referee does with it: 15 yards from the end of the run, and a defensive foul before the ball changed hands keeps it with the offense
function ruling(S){const r=S.result,f=S.flags.find(f=>f.on==='defense'),o=S.flags.find(f=>f.on==='offense');if(!r||!f&&!o)return null;
  if(f&&o)return{text:'Fouls on both sides offset. Replay the down',yards:0};
  const lost=r.kind==='fumble'&&r.by==='defense';
  if(f)return{text:f.name+'. 15 yards and a first down'+(lost?', and the offense keeps the ball':''),yards:r.yards+15,keep:lost};
  return lost?{text:o.name+'. Declined, the defense has the ball',yards:r.yards}:{text:o.name+'. 15 yards back',yards:r.yards-15}}
// set: {rs,rw,ts,tw (yards/s and lb), angle 0-180, from top/bottom/either, height, style wrap/big/strip, second, skills}, seed picks stride timing and a few inches of aim
function create(set,seed=1){
  set={...SKILL,from:'either',...set};
  let h=Math.imul(seed^0x9e3779b9,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);let s=((h^h>>>16)>>>0)%2147483646+1;   // scrambled, so neighbouring seeds share nothing
  const rnd=()=>(s=s*48271%2147483647)/2147483647;
  const T=.75,vr=set.rs*YD,R=body({k:set,m:set.rw,x:-vr*T,vx:vr,want:vr,phase:rnd()*8,runner:1});
  const tacklers=[];
  const coin=rnd()<.5?1:-1,way=set.from==='top'?1:set.from==='bottom'?-1:coin;                 // 1 comes down the screen, -1 comes up it
  const add=(angle,late,ahead,way)=>{
    const v=set.ts*YD,a=angle*Math.PI/180,ux=-Math.cos(a),ud=Math.sin(a)*way;
    // start so both arrive together; a chaser who is not faster simply starts a stride behind
    let rx=-(ux*v-vr)*T,rd=-ud*v*T;const far=len(rx,rd);
    if(ux>.3&&rx>-16&&Math.abs(rd)<16){rx=-20;rd=-ud*20}else if(far<34){rx*=34/Math.max(far,1);rd*=34/Math.max(far,1)}
    tacklers.push(body({k:set,def:1,m:set.tw,x:R.x+rx+ahead,d:rd,vx:ux*v,vd:ud*v,want:v,phase:rnd()*8,face:ux>.25?1:-1,aim:(rnd()-.5)*7*(1-.65*sk(set.pu)),spot:rnd()*2-1,rip:0,late,grip:0,height:set.height,style:set.style,num:late?'55':'97'}))};
  add(set.angle,0,0,way);if(set.second)add(clamp(set.angle<90?set.angle+75:set.angle-75,0,180),.35,vr*.35,way);R.ball=1;
  for(const T of tacklers){T.hand=rnd();T.drop=rnd();T.slow=rnd();if(T.late){const w=rnd()*.55;T.x+=(vr*.6-T.vx)*w;T.d-=T.vd*w}}   // the second man gets there anywhere from right away to half a second later
  const free=rnd(),refs=[{who:'top sideline',x:-25+70*rnd(),d:-(55+60*rnd()),eye:.6+.4*rnd()},{who:'bottom sideline',x:-25+70*rnd(),d:55+60*rnd(),eye:.6+.4*rnd()},{who:'referee',x:-(60+50*rnd()),d:-35+70*rnd(),eye:.6+.4*rnd()}];
  return{flags:[],fouls:[],refs,free,cutT:-9,t:0,set,R,tacklers,all:[R,...tacklers],contact:0,contactX:0,hits:[],dust:[],over:0,result:null,fight:0,stamina:1,force:0};
}
// a play inside the game: every man is already on the field, with his own weight and skills in k. The play runs until he is down, held up, or the ball is recovered.
function open(o,seed){const s0=create({},seed),S={...s0,open:1,t:10,goal:o.goal,pocket:o.pocket,set:{...SKILL,...o.R.k,flags:'real',cr:70,...o.set},R:o.R,tacklers:o.tacklers,live:o.live,mates:o.mates||[],all:[o.R,...o.tacklers],flags:[],fouls:[],hits:[],dust:[],broke:0,far:o.R.x,startX:o.R.x,box:o.box};
  let h=seed*48271%2147483647||7;S.rnd=()=>(h=h*48271%2147483647)/2147483647;S.rnd();S.refs=s0.refs.map((r,i)=>i<2&&o.box?{...r,at:i?o.box[1]+4:o.box[0]-4}:r);
  o.R.runner=1;o.R.ball=1;o.R.flow=0;for(const T of o.tacklers)arm(S,T,T.ready);return S}
// a fresh try at a tackle: where his hands, helmet and aim will be this time
function arm(S,T,ready){const r=S.rnd;Object.assign(T,{hit:0,lunge:0,missed:0,grip:0,rip:0,free:0,mask:0,collar:0,hip:0,headDown:0,headed:0,aim:(r()-.5)*(S.live?D.aim:7)*(1-.65*sk(T.k.pu)),spot:r()*2-1,hand:r(),drop:r(),slow:r(),pick:r(),ready})}
// how he goes in: a second man rips at the ball or loads up, small men go low on big ones, and from behind he drags
function choose(S,T){const p=T.pick,help=S.tacklers.some(o=>o!==T&&o.grip>0),heavy=S.R.m-T.m>12,behind=(S.R.x-T.x)>6;
  T.style=help?(p<.18+.3*Math.max(0,sk(T.k.st))?'strip':p>.86?'big':'wrap'):p>.93-.08*sk(T.k.hp)?'big':p<.05+.05*sk(T.k.st)?'strip':'wrap';
  const q=(p*7.3)%1;T.height=q<(heavy?.4:.22)?'legs':q<(behind?.93:.66)?'waist':'high';T.picked=1}
const mag=b=>len(b.tx,b.td);
const shoulder=b=>{const m=mag(b),k=m?Math.sin(m)*15/m:0;return{x:b.x+b.tx*k,d:b.d+b.td*k,h:Math.max(3.5,15*Math.cos(m))+b.z}};
// a foot is on the ground for about three quarters of each stride
const support=b=>b.z>.8?0:Math.floor(b.phase)%4===3?.5:1;
function tip(b,dt,dx,dd,strength,hold){
  const m=mag(b);let ax=0,ad=0;
  const g=G/15*(m?Math.sin(Math.min(m,1.57))/m:1)*(hold||1);ax+=g*b.tx;ad+=g*b.td;
  if(!b.down){let cx=-70*(b.tx-dx)-13*b.wx,cd=-70*(b.td-dd)-13*b.wd;const c=len(cx,cd),lim=strength*clamp(1-m/1.05,0,1);if(c>lim){cx*=lim/c;cd*=lim/c}ax+=cx;ad+=cd}
  b.wx+=ax*dt;b.wd+=ad*dt;b.tx+=b.wx*dt;b.td+=b.wd*dt;
  const n=mag(b);
  if(n>=DOWN){const ux=b.tx/n,ud=b.td/n,w=b.wx*ux+b.wd*ud;b.tx=ux*DOWN;b.td=ud*DOWN;
    if(w>0){b.wx-=ux*w*1.2;b.wd-=ud*w*1.2;if(w<1.2){b.wx=b.wd=0}}
    if(!b.down&&b.z<1.5&&!b.runner){b.down=1;b.downW=w;b.vz=Math.min(34,w*5);return w}}
  return 0}
function move(b,dt){b.x+=b.vx*dt;b.d+=b.vd*dt;if(b.z>0||b.vz>0){b.vz-=G*dt;b.z+=b.vz*dt;if(b.z<=0){b.z=0;b.vz=0}}
  if(b.down)b.downT+=dt;if(b.down&&b.z<.5){const v=len(b.vx,b.vd),k=v?Math.max(0,v-(b.crawl?40:b.runner?240:190)*dt)/v:0;b.vx*=k;b.vd*=k}
  b.phase=(b.phase+len(b.vx,b.vd)*dt/5)%8}
// Legs. One rule moves every man on the field, with or without the ball. He gains speed quickly from a standstill and slowly near his top,
// he never goes past his own top speed, and braking or turning uses up grip, so a sharp cut at full speed costs him. Heavy men are slower at all of it.
// grip above 1 is for a cut he planned (a receiver on his route); a man reacting to it gets 1.
const TAU=b=>.4+Math.max(-15,b.m-195)*.0013,gripOf=b=>(240-Math.max(0,b.m-190)*.68)*(1+.1*sk(b.k.ft===undefined?70:b.k.ft));
function gait(b,wx,wd,dt,grip=1){
  const v=len(b.vx,b.vd),w=len(wx,wd),h=v>5?[b.vx/v,b.vd/v]:w?[wx/w,wd/w]:[1,0],dx=wx-b.vx,dd=wd-b.vd,B=gripOf(b)*grip*dt,A=b.top*1.05/TAU(b)*Math.max(0,1-v/(b.top*1.05))*dt;
  let f=dx*h[0]+dd*h[1],s=dd*h[0]-dx*h[1];const k=f<0?Math.min(1,B/(len(f,s)||1)):1;                 // braking and turning share the same grip
  f=f<0?f*k:Math.min(f,A);s=f<0?s*k:clamp(s,-B,B);b.vx+=h[0]*f-h[1]*s;b.vd+=h[1]*f+h[0]*s;const n=len(b.vx,b.vd);if(n>b.top&&n>v){const q=Math.max(b.top,v)/n;b.vx*=q;b.vd*=q}}
// What a man reacts to is what he saw a moment ago, carried on in a straight line. So a cut always buys a step, and a straight run buys nothing.
function note(b,t){const L=b.past||(b.past=[]);if(L.length&&t<=L[L.length-1][0]){if(t<L[L.length-1][0])L.length=0;else return}L.push([t,b.x,b.d,b.vx,b.vd]);if(L.length>90)L.splice(0,30)}
function saw(b,t,lag){const L=b.past;if(!L||!L.length)return{x:b.x,d:b.d,vx:b.vx,vd:b.vd};let i=L.length-1;while(i>0&&L[i][0]>t-lag)i--;const q=L[i],a=t-q[0];return{x:q[1]+q[3]*a,d:q[2]+q[4]*a,vx:q[3],vd:q[4]}}
const lagOf=T=>D.eye-.05*sk(T.k.pu);
// the angle to take: where the runner will be when he can get there, at the speed he really has
function angle(T,r){const x=r.x-T.x,d=r.d-T.d,a=r.vx*r.vx+r.vd*r.vd-T.top*T.top*.92,b=x*r.vx+d*r.vd,c=x*x+d*d;q=b*b-a*c,e=q<0?0:-b+Math.sqrt(q);return e>0?clamp(c/e,0,6):6}
// Where he is really going. Close up a man has to honour every step; from farther off he knows a juke is only a step or two and plays the runner's general direction, so a cut no longer sends everybody off to the sideline.
// flow is the runner's own movement averaged over the last second or so. A long run to the outside still shows up in it, and they go with him.
function drift(R,dt){const k=Math.min(1,dt/.8);if(R.flow){R.flow[0]+=(R.vx-R.flow[0])*k;R.flow[1]+=(R.vd-R.flow[1])*k}else R.flow=[Math.max(R.vx,20),R.vd*.5]}
function read(T,r,R){const f=R.flow;if(!f)return r;const t=len(r.x-T.x,r.d-T.d)/(T.top+Math.max(0,len(r.vx,r.vd)*.6)),w=Math.exp(-Math.max(0,t-.18)/.28),x=lerp(f[0],r.vx,w),d=lerp(f[1],r.vd,w),k=len(r.vx,r.vd)/(len(x,d)||1);return{x:r.x,d:r.d,vx:x*k,vd:d*k}}
function steer(b,vx,vd,acc,dt){const dx=vx-b.vx,dd=vd-b.vd,l=len(dx,dd),k=l?Math.min(1,acc*dt/l):0;b.vx+=dx*k;b.vd+=dd*k}
function step(S,fight){
  const dt=DT,R=S.R,Q=S.set;S.t+=dt;if(S.live){note(R,S.t);drift(R,dt)}if(S.ball){S.fight=0;loose(S,dt);return}
  S.fight=fight&&S.stamina>0&&!R.down?1:0;S.stamina=clamp(S.stamina+(S.fight?-dt/1.6:dt/6),0,1);
  // tacklers
  let load=0,pullX=0,pullD=0,legs=1;
  for(const T of S.tacklers){
    if(T.ext)continue;                                  // still tied up with a blocker: line.js moves him
    if(T.late>0){T.late-=dt;T.x+=T.vx*dt;T.d+=T.vd*dt;T.phase=(T.phase+T.want*dt/5)%8;continue}
    const rel={x:R.x-T.x,d:R.d-T.d},dist=len(rel.x,rel.d)||1,sp=shoulder(T);
    if(S.open&&S.result&&!R.down){T.grip=0;const w=tip(T,dt,0,0,mag(T)>.6?0:14*support(T));if(w)thud(S,T,w);if(!T.down)steer(T,0,0,150,dt);move(T,dt);continue}
    if(S.open&&!T.down&&!T.grip){
      if((T.hit||T.missed)&&!R.down&&mag(T)<.3&&S.t-Math.max(T.hit>1?T.hit:0,T.free||0,T.lunge||0)>.9)arm(S,T,S.t+.1);           // kept his feet: he can come again
      if(!T.hit&&(T.held||S.t<T.ready)){const k=Math.min(1,dt*10);if(T.held)steer(T,T.hx,T.hd,260,dt);else if(S.live){const v=len(T.vx,T.vd);if(v>26)gait(T,T.vx,T.vd,dt);else gait(T,R.vx*.2,clamp(R.vd*.5,-26,26),dt)}else steer(T,R.vx*.75,R.vd*.75,200,dt);T.tx+=((T.held?.18*T.face:0)-T.tx)*k;T.td-=T.td*k;T.wx=T.wd=0;move(T,dt);continue}
      if(!T.hit&&!T.lunge&&dist<46){if(!T.picked)choose(S,T)}else if(!T.hit&&!T.lunge)T.picked=0;
      if(!T.hit&&Math.abs(T.vx)>12)T.face=T.vx>0?1:-1}
    if(!T.hit&&!T.down){
      const closing=Math.max(8,-((R.vx-T.vx)*rel.x+(R.vd-T.vd)*rel.d)/dist),eta=(dist-8)/closing;
      if(R.down){pullUp(S,T,dist,dt);move(T,dt);continue}
      if(!T.lunge&&S.t>.05&&(!S.open||T.picked)&&(S.live?eta<COMMIT[T.height]&&dist<22||dist<11.5:eta<COMMIT[T.height]||dist<17)){T.lunge=S.t;T.headDown=T.style==='big'&&T.height!=='legs'&&T.hand<RISK.head*loss(T.k.di,S);const k=S.live?1:T.style==='big'?1.25:1.1,v=len(T.vx,T.vd)||1;T.vx+=rel.x/dist*v*(k-1);T.vd+=rel.d/dist*v*(k-1)}
      const lead=clamp(eta,0,.9),px=rel.x+R.vx*lead-rel.d/dist*T.aim,pd=rel.d+R.vd*lead+rel.x/dist*T.aim,pl=len(px,pd)||1;
      if(!R.down&&!T.missed&&S.live&&!T.lunge){const r=read(T,saw(R,S.t,lagOf(T)),R),t=angle(T,r),x=r.x+r.vx*t-T.x-rel.d/dist*T.aim,py=clamp(r.d+r.vd*t,S.box?S.box[0]:-1e9,S.box?S.box[1]:1e9),far=T.x>R.x+16&&!S.pocket?Math.max(0,len(rel.x,rel.d)/110-.2)*35:0,d=py+clamp(T.d-py,-far,far)-T.d+rel.x/dist*T.aim,l=len(x,d)||1,
        toward=-(R.vx*rel.x+R.vd*rel.d)/dist/Math.max(20,len(R.vx,R.vd)),w=T.want*(toward>.35&&dist<48?lerp(1,S.set.settle||(S.pocket?.65:D.settle),clamp((toward-.35)*2.5,0,1)):1);   // meeting a runner head on he gathers his feet, so he can go either way with him
        // far defenders keep some of their own lane instead of all running at the same spot, so a cut runs into the next man
        gait(T,x/l*w,d/l*w,dt,dist<60&&!S.pocket?D.feet:1.15)}
      else if(!R.down&&!T.missed){steer(T,px/pl*T.want*(T.lunge&&!S.live?1.1:1),pd/pl*T.want*(T.lunge&&!S.live?1.1:1),T.lunge?(T.height==='high'?150:S.live?110:55)*(1+.9*sk(T.k.pu)):330,dt)}else steer(T,0,0,120,dt);
      const a=T.lunge?TILT[T.height]:.12,v=len(T.vx,T.vd)||1,k=Math.min(1,dt*15);           // he chooses this lean, so it is not a fall yet
      T.tx+=(T.vx/v*a-T.tx)*k;T.td+=(T.vd/v*a-T.td)*k;T.wx=T.wd=0;
      const rs=shoulderAt(R,sp.h),cx=rs.x-sp.x,cd=rs.d-sp.d,gap=len(cx,cd);
      if(!R.down&&gap<7.5)collide(S,T,sp.h,cx/(gap||1),cd/(gap||1),gap);
      else if(T.lunge&&S.t-T.lunge>.55&&!T.missed){T.missed=1;if(T.height==='legs'||T.height==='waist'){T.hit=1}}
    }else{
      const m=mag(T);
      if(T.grip>0){
        illegal(S,T,dt);
        const ra=shoulderAt(R,T.hc),ex=ra.x-sp.x,ed=ra.d-sp.d,sep=len(ex,ed)||1,nx=ex/sep,nd=ed/sep,mu=R.m*T.m/(R.m+T.m);
        const rv=(R.vx-T.vx)*nx+(R.vd-T.vd)*nd;let f=130*(sep-7)+15*rv;                    // arms: a stiff, damped link
        const held=S.t-T.hit,hang=Math.sin(Math.min(m,1.5))*clamp(.35+held*1.4,0,1);
        const pull=Math.max(0,f)*mu;S.force=Math.max(S.force,pull);
        T.grip-=dt*((spinning(S)?S.slip*2:0)+TIRE+Math.max(0,pull/(T.arms*T.m)-1)*3+(S.fight?.2*R.m/T.m*(1+.3*sk(Q.pw)):0)+(R.vx>40?.15:0))/(1+.2*sk(T.k.wr))*clamp(1.15-mag(R)*1.1,.3,1);
        if(!R.down){T.rip+=dt*Math.exp(-((T.spot-.4)**2)*20)*(T.style==='strip'?1:.16)*(1+.8*sk(T.k.st))*(S.fight?1.5:1)*(spinning(S)?2:1);if(T.rip>.62*(1+.6*sk(Q.bs)))return pop(S,-nx,-nd,14,T)}
        const lim=520*mu;const F=clamp(f*mu,-lim,lim);
        R.vx-=F/R.m*nx*dt;R.vd-=F/R.m*nd*dt;T.vx+=F/T.m*nx*dt;T.vd+=F/T.m*nd*dt;
        const tv=-(R.vx-T.vx)*nd+(R.vd-T.vd)*nx,q=clamp(16*tv*mu,-lim,lim);                       // arms on both sides stop him sliding around
        R.vx+=nd*q/R.m*dt;R.vd-=nx*q/R.m*dt;T.vx-=nd*q/T.m*dt;T.vd+=nx*q/T.m*dt;
        T.hc=Math.max(3.5,Math.min(T.hc,sp.h+5));const arm=(T.hc-COM+3)/INERTIA*(F<0?clamp(1-held*1.7,0,1):1);   // they can prop each other up only for a moment
        R.wx-=F/R.m*nx*arm*dt*.55;R.wd-=F/R.m*nd*arm*dt*.55;
        const w=hang*T.m/R.m;load+=w;S.wear=Math.min(3,(S.wear||0)+dt*T.m/R.m*(1-S.fight*.35));pullX-=nx*w;pullD-=nd*w;if(T.hc<7)legs=.2;
        if(R.down&&R.downT>.5)T.grip=.01;if(T.grip<=0){T.grip=0;T.free=S.t}
        const st=R.down||mag(R)>.95?0:13*support(T);const sag=Math.min(1,.4+held*1.3);tip(T,dt,nx*sag,nd*sag,st,mag(R)>.95?1.1:.35);
        if(!T.down){const drive=60*(1+.8*sk(T.k.hp));T.vx+=nx*drive*dt*(m<.95?1:0);T.vd+=nd*drive*dt*(m<.95?1:0);if(m>=.95){const v=len(T.vx,T.vd),k=v?Math.max(0,v-150*dt)/v:0;T.vx*=k;T.vd*=k}}
      }else{const w=tip(T,dt,0,0,14*support(T));if(w)thud(S,T,w);if(!T.down&&m<.8)steer(T,0,0,130,dt)}
      if(T.down&&T.downT<dt*1.5)thud(S,T,T.downW||2);
    }
    move(T,dt)}
  // runner
  if(!load&&S.wear)S.wear=Math.max(0,S.wear-dt*2);R.load=load;R.legs=legs;const m=mag(R),up=clamp(1-m/1.05,0,1),power=(1+S.fight*.6)*(1+.4*sk(Q.pw))*legs/(1+load*2.6);
  if(!R.down){
    apart(S);
    if(arming(S))shove(S,dt);dodge(S);const cut=S.t<S.cutT+.17&&!S.contact;if(R.z<.8)if(S.live&&!S.pocket&&!load&&!cut&&m<.6)gait(R,R.want,R.wantD||0,dt,S.drive?S.drive/200:1.1);else steer(R,R.want+(cut?S.cutX:0),(cut?S.cutD:0)+(R.wantD||0),(130*power*(S.open&&!load?2.4:1)+(cut?420:0)+(load?0:S.drive||0))*up,dt);
    const ft=46*support(R)*up*dt;R.vx+=R.tx*ft;R.vd+=R.td*ft;                                               // stumbling: the feet chase the lean
    const tire=8+17*Math.min(1.5,S.t-S.contact)+Math.max(0,R.vx)*.07;R.wx+=pullX*tire*dt;R.wd+=pullD*tire*dt;   // hanging weight wears him down
    const w=tip(R,dt,R.want?.12:0,0,(S.dive?0:19)*(1+.4*sk(Q.bl))*(1+S.fight*.25)*support(R)*legs/(1+load*1.25)/(1+(S.wear||0)*1.7*(1-.45*sk(Q.bl))));
    // down by contact: his backside (tipping back) or knee and elbow (tipping forward) is on the grass, so the play is dead right there. In the game this holds even if he shook the tackler off first and fell a moment later
    const n=mag(R),back=R.tx<-.35*n;if(n>=(back?.95:1.08)&&R.z<1.5&&(S.open||S.contact)){R.down=1;R.touch=S.t;S.spot=R.x;S.spotD=R.d;for(const T of S.tacklers)if(T.grip>0){if(T.collar&&!S.pocket)flag(S,'collar',T);if(T.hip)flag(S,'hip',T)}R.vz=0;R.z=0;thud(S,R,2)}}
  else{const n=mag(R);tip(R,dt,0,0,0);const k=mag(R);if(k<n&&k>0){R.tx*=n/k;R.td*=n/k}R.vz=0}                      // once down he settles, he never bounces back up
  move(R,dt);
  // the play ends only when the physics says so
  if(S.open){if(!S.result)openEnd(S)}else if(!S.result){
    const y=(R.x-S.contactX)/YD;
    if(R.down)S.result={kind:'down',yards:y,hits:S.hits.length};
    else if(S.contact&&S.t-S.contact>.9&&m<.35&&S.tacklers.every(T=>!T.grip&&(T.hit||T.missed)))S.result={kind:'free',yards:y,hits:S.hits.length};
    else if(!S.contact&&S.t>3.2||S.contact&&S.t-S.contact>3)S.result={kind:S.contact?'standing':'away',yards:S.contact?y:0,hits:S.hits.length};
    if(S.result)S.endT=S.t}
}
// Forward progress (NFL Rule 3): the ball is dead where his advance ended, even if opponents then push or carry him backward. It counts from the hit that starts it.
// If he shakes loose it is forgotten, so ground he gives up by running backward himself is really lost. A receiver hit as he comes down with the ball keeps the spot of the catch.
// How far the front of the ball is ahead of his hips: about a yard when he runs at the goal, and it swings with his body as he falls.
// A touchdown is the ball breaking the plane of the goal line before he is down (NFL Rule 11), not his body getting there.
const nose=R=>{const a=clamp(R.tx,-1.5,1.5);return((R.face<0?-1:1)*8.7*Math.cos(a)+5.2*Math.sin(a))/1.6+1.5};
function openEnd(S){const R=S.R,end=(kind,x)=>{const a=S.adv===undefined?x:Math.max(x,S.adv);S.result={kind,x:a,back:(a-R.x)/YD,d:R.d,hits:S.hits.length};S.endT=S.t};S.far=Math.max(S.far,R.x);
  if(S.live)S.adv=S.contact?Math.max(S.adv===undefined?S.caught&&S.contact-S.caught.t<.35?S.caught.x:-1e9:S.adv,R.x):undefined;
  if(R.down)return end('down',R.x);
  if(S.box&&(R.d<S.box[0]-2||R.d>S.box[1]+2))return end('out',R.x);
  if(S.goal&&R.x+(S.live&&!S.ball?nose(R):0)>=S.goal)return end('score',S.goal);
  const holding=S.tacklers.some(T=>T.grip>0);
  if(S.contact&&!holding&&mag(R)<.35&&S.t-S.contact>.45){S.contact=0;S.push=0;S.broke++}                       // he is loose again
  else if(S.contact&&holding&&S.t-S.contact>3)end('stopped',S.live?R.x:S.far)}                                            // held up: forward progress
// hands in the wrong place only become a foul if he keeps hold and uses them
function illegal(S,T,dt){const R=S.R,held=S.t-T.hit;if(R.down)return;
  if(T.mask){R.wx+=(T.x-R.x>0?1:-1)*2.2*dt;if(held>.16)flag(S,'mask',T)}                                         // turning his head turns the rest of him
  if(T.collar){const l=len(R.x-T.x,R.d-T.d)||1;R.wx-=(R.x-T.x)/l*7*dt;R.wd-=(R.d-T.d)/l*7*dt;if(held>.1&&mag(R)>.7&&!S.pocket)flag(S,'collar',T)}
  if(T.hip&&held>.2){T.vx*=1-dt*4;T.vd*=1-dt*4;R.wx-=(R.x-T.x>0?1:-1)*4*dt}                                     // drops his hips onto the legs
  if(S.fight&&T.hc>11&&T.x>R.x-3){S.push=(S.push||0)+dt;if(S.push>.22&&S.free<RISK.stiff*loss(S.set.rd,S))flag(S,'stiff',R)}}
// after the whistle: how soon he notices, and whether he can still stop
function pullUp(S,T,dist,dt){const R=S.R,after=S.t-R.touch,notice=(.07+.2*T.slow)*Math.min(2.6,2**((70-T.k.di)/25))*(S.set.flags==='extra'?1.5:1),v=len(T.vx,T.vd);
  if(after>notice)steer(T,0,0,300,dt);const k=Math.min(1,dt*(after>notice?9:15)),a=after>notice?0:T.lunge?TILT[T.height]:.12;T.tx+=(T.vx/(v||1)*a-T.tx)*k;T.td+=(T.vd/(v||1)*a-T.td)*k;T.wx=T.wd=0;
  if(dist<9&&v>34){T.hit=S.t;T.hc=5;T.wx=T.vx*.06;T.wd=T.vd*.06;R.vx+=T.vx*.3;R.vd+=T.vd*.3;T.vx*=.4;T.vd*=.4;S.hits.push({T,t:S.t,x:(R.x+T.x)/2,d:R.d,h:6,power:v*T.m/500,rv:v});thud(S,R,2);if(after>(S.open?.36:.28))flag(S,'late',T)}}
// two standing bodies cannot share the same ground
function apart(S){const A=S.all;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.down||b.down||b.late>0||!a.hitT&&!b.hitT||mag(a)>1||mag(b)>1.1)continue;
  if(!(b.hit||a.hit))continue;const dx=b.x-a.x,dd=b.d-a.d,l=len(dx,dd)||1,o=11-l;if(o<=0)continue;const nx=dx/l,nd=dd/l,w=b.m/(a.m+b.m);
  a.x-=nx*o*w*.5;a.d-=nd*o*w*.5;b.x+=nx*o*(1-w)*.5;b.d+=nd*o*(1-w)*.5;const v=(b.vx-a.vx)*nx+(b.vd-a.vd)*nd;if(v<0){a.vx+=nx*v*w;a.vd+=nd*v*w;b.vx-=nx*v*(1-w);b.vd-=nd*v*(1-w)}}}
function shoulderAt(b,h){const m=mag(b),k=m?Math.sin(m)*h/Math.max(.35,Math.cos(m))/m:0;return{x:b.x+clamp(b.tx*k,-15,15),d:b.d+clamp(b.td*k,-15,15)}}
// the runner's cut: a planted foot and a shove across the tackler's path, to the side he is already overrunning
function dodge(S){const R=S.R;if(S.t<(S.spinT||-9)+.5)return;if(S.cutT>=0&&!(S.open&&S.t-S.cutT>.7))return;for(const T of S.tacklers){if(T.late>0||T.hit||T.missed)continue;const x=R.x-T.x,d=R.d-T.d,l=len(x,d),vx=T.vx-R.vx,vd=T.vd-R.vd,c=(vx*x+vd*d)/l;
  if(c>10&&T.lunge&&T.lunge!==T.beat){S.cutT=S.t;T.beat=T.lunge;const cross=vx*d-vd*x,side=S.open&&R.wantD?Math.sign(x*R.wantD)||1:Math.abs(cross)>40?Math.sign(cross):R.phase%8<4?1:-1,v=Math.max(0,S.set.el-CUT0)*CUT;S.cutX=-d/l*side*v*.6;S.cutD=x/l*side*v;return}}}
// Moves the runner chooses (live game only). Each one is a push, a turn or a fall that the same physics then has to live with, and each takes wind he also needs for fighting and the next move.
// juke: a hard step to one side. spin: for a moment a hit lands at a glance and hands slide off, but the ball is loose. arm: a straight arm into the nearest man who comes in high. dive: he throws himself forward, and that is the end of the run.
const MOVES={juke:[.2,.7],spin:[.28,.95],arm:[.22,.8],dive:[0,9]};
function act(S,k,side){const R=S.R,M=MOVES[k];if(R.down||S.result||S.ball||S.pocket||S.dive||S.t<(S.actT||0))return 0;const held=S.tacklers.some(T=>T.grip>0);if(k==='juke'&&held||k==='dive'&&held&&mag(R)>.6)return 0;
  const near=S.tacklers.filter(T=>!T.down&&!T.ext&&!T.hit).sort((a,b)=>len(a.x-R.x,a.d-R.d)-len(b.x-R.x,b.d-R.d))[0],wind=.55+.45*S.stamina;S.stamina=Math.max(0,S.stamina-M[0]);S.actT=S.t+M[1];S.act={k,t:S.t};
  if(k==='juke'){if(!side)side=near?Math.sign(R.d-near.d)||1:1;if(S.box){if(R.d<S.box[0]+14)side=1;if(R.d>S.box[1]-14)side=-1}S.cutT=S.t;S.cutX=-Math.max(0,R.vx)*.25;S.cutD=side*(50+Math.max(0,S.set.el-CUT0)*.9)*wind;S.act.side=side}
  if(k==='spin'){S.spinT=S.t;S.slip=clamp(.36*(1+.3*sk(S.set.el))*wind,.1,.6)}
  if(k==='arm'){S.armT=S.t;S.push_=760*(1+.45*sk(S.set.pw))*wind}
  if(k==='dive'){S.dive=S.t;R.wx+=5.2;R.vx+=16;R.vz=16;R.z=Math.max(R.z,.01)}return 1}
const spinning=S=>S.t<(S.spinT||-9)+.42,arming=S=>S.t<(S.armT||-9)+.55;
function shove(S,dt){const R=S.R;let T=null,b=17;for(const o of S.tacklers){if(o.down||o.ext||o.hit||o.late>0||o.lunge&&o.height==='legs')continue;const l=len(o.x-R.x,o.d-R.d);if(l<b&&o.x>R.x-7){b=l;T=o}}S.armOn=T;if(!T)return;
  const nx=(T.x-R.x)/(b||1),nd=(T.d-R.d)/(b||1),J=S.push_*dt*R.m/T.m;T.vx+=nx*J;T.vd+=nd*J;R.vx-=nx*J*T.m/R.m*.22;R.vd-=nd*J*T.m/R.m*.22}
// the ball comes out when the knock on it beats his hold
function pop(S,nx,nd,Jr,T){const R=S.R;if(S.ball||R.down)return;R.ball=0;const s=T.spot,kick=Math.min(60,20+Jr*.5);
  S.ball={x:R.x+7,d:R.d,z:10,vx:R.vx*.45-nx*kick*.15-nd*s*40,vd:R.vd*.5-nd*kick*.15+(nx<0?-1:1)*s*44,vz:48+Jr*.25,ang:s*3,spin:9+s*8};S.fumbleT=S.t;S.fumbleX=R.x;S.fumbleD=R.d;for(const b of S.tacklers){if(b.grip>0){b.grip=0;b.free=S.t}b.late=0}}
function loose(S,dt){const B=S.ball,own=S.owner;if(own){B.x=own.x;B.d=own.d}
  if(!own){B.vz-=G*dt;B.x+=B.vx*dt;B.d+=B.vd*dt;B.z+=B.vz*dt;B.ang+=B.spin*dt;
    if(B.z<=0){B.z=0;if(B.vz<-14){B.vz*=-.52;const k=Math.cos(B.ang)*-B.vz*.45;B.vx=B.vx*.65+k;B.vd=B.vd*.65+Math.sin(B.ang*1.7)*B.vz*.35;B.spin=-B.spin*.7}   // a pointed ball kicks off at odd angles
      else{B.vz=0;const v=len(B.vx,B.vd),k=v?Math.max(0,v-55*dt)/v:0;B.vx*=k;B.vd*=k;B.spin=B.vx*.12}}}
  const near=S.mates?S.all.concat(S.mates):S.all,crowd=b=>S.open&&near.some(o=>o!==b&&!(o.down&&o.downT>1)&&len(o.x-B.x,o.d-B.d)<34);          // alone with it, a man scoops it up and goes; in a crowd he falls on it
  for(const b of near){const x=B.x-b.x,d=B.d-b.d,l=len(x,d)||1,ready=S.t-S.fumbleT>(b.runner?.65:b.def?.25:.35)&&!own,m=mag(b);
    if(b.down){tip(b,dt,0,0,0);b.crawl=ready&&b.downT>.25&&!b.z;if(b.crawl)steer(b,x/l*24,d/l*24,170,dt)}
    else{const go=ready&&m<.9;if(go){b.face=Math.abs(x)>3?Math.sign(x):b.face;if(!b.dive)steer(b,x/l*62,d/l*62,230,dt);if(!b.dive&&l<15&&B.z<7&&(!S.open||crowd(b))){b.dive=1;b.wx+=x/l*5;b.wd+=d/l*5;b.vx+=x/l*14;b.vd+=d/l*14}}
      tip(b,dt,b.dive?x/l:0,b.dive?d/l:0,b.dive?4:15*support(b));if(b.runner&&mag(b)>1.1&&b.z<1.5){b.down=1;thud(S,b,2)}else if(b.down&&!b.thudded){b.thudded=1;thud(S,b,b.downW||2)}}
    move(b,dt);
    if(ready&&B.z<5){const h=shoulder(b),gap=Math.min(len(B.x-b.x,B.d-b.d),len(B.x-h.x,B.d-h.d));
      if(gap<7&&!S.result){b.secure=(b.secure||0)+dt*(1+.35*sk(b.def?b.k.st:b.k.bs))*(b.down||b.dive?1:.4);B.vx*=1-dt*6;B.vd*=1-dt*6;if(b.secure>.2&&!S.owner){S.owner=b;b.ball=1}}else b.secure=0}}
  if(!own&&!S.result&&S.t-S.fumbleT>5){S.owner=near.reduce((a,b)=>len(B.x-a.x,B.d-a.d)<len(B.x-b.x,B.d-b.d)?a:b);S.owner.ball=1}
  if(S.open&&!S.owner&&!S.result&&S.box&&(B.d<S.box[0]-2||B.d>S.box[1]+2||B.x>S.goal+78)){S.result={kind:'fumble',by:B.x>=S.goal?'defense':'offense',out:1,x:Math.min(S.fumbleX,B.x),d:B.d,hits:S.hits.length};S.endT=S.t}
  if(S.owner&&!S.result){const o=S.owner;S.result={kind:'fumble',by:S.owner.def?'defense':'offense',who:o,scoop:!!S.open&&!o.down&&!o.dive&&mag(o)<.6&&!near.some(p=>p!==o&&!!p.def!==!!o.def&&!p.down&&len(p.x-o.x,p.d-o.d)<26),x:S.owner.x,d:S.owner.d,yards:(S.fumbleX-S.contactX)/YD,hits:S.hits.length};S.endT=S.t}}
function thud(S,b,w){b.thud=S.t;S.dust.push({t:S.t,x:b.x+(b.tx>0?9:-9),d:b.d,n:Math.round(clamp(w*3,5,22))})}
function collide(S,T,h,nx,nd){
  const R=S.R,rv=(T.vx-R.vx)*nx+(T.vd-R.vd)*nd,mu=R.m*T.m/(R.m+T.m),big=T.style==='big',J=Math.max(12,rv)*mu*(big?1.42:T.style==='strip'?.8:1.02)*(1+(big?.2:.08)*sk(T.k.hp));
  const perp=Math.abs((T.vx-R.vx)*nd-(T.vd-R.vd)*nx)/Math.max(20,len(T.vx-R.vx,T.vd-R.vd));   // 0 square, 1 glancing
  const turned=spinning(S),armed=arming(S)&&T.height!=='legs'&&nx<.5,sq=(1-perp*.75)*(turned?1-S.slip*.75:armed?.72:1),Jr=J*sq/R.m,Jt=J*sq/T.m*(1-.2*sk(T.k.hp)),sup=support(R);
  R.vx+=nx*Jr;R.vd+=nd*Jr;T.vx-=nx*Jt;T.vd-=nd*Jt;
  const k=(h-COM+3.6*sup)/INERTIA;const lever=k>0?k*.62:k;const br=1-.22*sk(S.set.bl);R.wx+=nx*Jr*lever*br;R.wd+=nd*Jr*lever*br;                              // high tips him back, low takes the feet out
  const kt=(h-COM*Math.cos(mag(T)))/INERTIA*.8;T.wx-=nx*Jt*kt;T.wd-=nd*Jt*kt;
  if(h>7&&h<13)R.vz+=Jr*(big?.75:.38);if(big&&h>7)T.vz+=Jt*.3;if(R.vz>0)R.z=Math.max(R.z,.01);
  T.hit=S.t;T.hc=clamp(h,3.5,16);const strip=T.style==='strip',W=1+.14*sk(T.k.wr);T.arms=(big?95:strip?230:330)*sq*W;T.grip=big?.12*sq:clamp((strip?.8:GRIP)*sq*W*(S.live?D.grip:1)-(rv>120?.25:0),0,1.3);if(turned||armed)T.grip*=turned?1-S.slip*.6:.7;R.hitT=T.hitT=S.t;R.hitD={x:nx,d:nd,p:Jr};
  if(T.grip>0&&!big&&h>13){const w=loss(T.k.di,S);if(nx<.35)T.mask=T.hand<RISK.mask*w*(strip?1.4:1)*(S.open?.25:1);else T.collar=T.hand<RISK.collar*w*(S.open?.2:1)}   // in the game far more tackles come from behind, so the rate per grab is lower
  if(T.style==='wrap'&&T.height==='waist'&&nx>-.1)T.hip=T.drop<RISK.hip*loss(T.k.di,S);
  if(T.headDown&&rv>70)flag(S,'head',T);
  if(!S.contact){S.contact=S.t;S.contactX=R.x}
  S.hits.push({T,t:S.t,x:(R.x+T.x)/2,d:R.d,h,power:J*sq/210,rv});S.force=Math.max(S.force,J*sq);
  // did he land on the ball? it sits chest high in front, and swings a little looser at one point in every stride
  const on=Math.exp(-(((h-12)/3.8)**2))*Math.exp(-((T.spot-.4)**2)*20)*(.65+.35*Math.max(0,-nx)),swing=1+.25*Math.sin(R.phase*Math.PI/4);
  T.punch=Jr*on*swing*(S.fight?1.25:1)*(turned?1.9:1)*(strip?1.45:1)*(1+.35*sk(T.k.st));if(T.punch>HOLD*(1+.45*sk(S.set.bs)))pop(S,nx,nd,Jr,T)}
function run(set,seed,fight){const S=create(set,seed);while(!S.result||S.R.down&&S.t-S.endT<.9&&S.tacklers.some(T=>!T.hit&&!T.missed))step(S,fight);return S}
return{D,act,spinning,arming,gait,note,saw,gripOf,open,arm,ruling,SKILL,create,step,run,mag,shoulder,shoulderAt,DT,YD,clamp,support}})();
if(typeof module!=='undefined')module.exports=Sim;
