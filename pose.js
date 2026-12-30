// Turns physics into a pose. The key animations are targets here, never clips: each limb blends toward the target that fits
// the body's lean, speed and spin at this instant, then hands reach for what they are really holding.
const Pose=(()=>{
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sm=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},cl=Sim.clamp;
const FEET=[[7,.3,25],[3.5,0,0],[-1.5,0,0],[-6.5,1,-35],[-9.5,4.5,-70],[-6,6,-60],[1.5,5,-20],[6.5,2.5,15]],PH=[8.3,7.4,8.6,9.6];
const NA=[[-9,1],[-8,.5],[-5,.5],[0,3],[2,5],[1,4],[-4,1],[-7.5,.5]],FA=[[13,7],[12,6],[8,2],[4,1],[2,1],[3,1],[8,2],[12,6]];
const cyc=(a,p)=>{const i=Math.floor(p)%8;return mix(a[i],a[(i+1)%8],p-Math.floor(p))};
// falling and lying shapes, from the tackle animations; feet are in body space
const FWD={fly:{nf:[-7,-5,50],ff:[-1,-8,35],nh:[-7,12]},lie:{nf:[-1,-9,60],ff:[3,-9,60],nh:[-3,13]}},BCK={fly:{nf:[4,-7,-15],ff:[9,-4,-25],nh:[-11,12]},lie:{nf:[1,-9,-5],ff:[5,-8,-10],nh:[-4,3]}};
function make(b,S){
  const m=Sim.mag(b),runner=b.runner,speed=Math.hypot(b.vx,b.vd),go=sm(6,45,speed),f=b.face;
  if(m<.3)b.side=0;const sx=Math.abs(b.tx)>.25*Math.abs(b.td)+.03?Math.sign(b.tx):0;if(!b.side||m<.55&&sx)b.side=sx||b.side||(b.runner?-Math.sign(b.hitD?-b.tx||-1:1):f);
  const dir=b.side*f,deg=m*57.3*dir,fall=sm(.5,1.15,m),spin=Math.hypot(b.wx,b.wd),age=S.t-b.hitT,jolt=age>=0&&age<.35?(1-age/.35)*cl((b.hitD?b.hitD.p:30)/70,.2,1.3):0;
  // feet: stride on the ground, trailing and kicking once he leaves it
  const ph=b.phase,run=cyc(FEET,ph),rf=cyc(FEET,ph+4),st=[-4,0,0],sf=[4,0,0];
  const h0=8.4+(cyc(PH.concat(PH).map(v=>[v]),ph)[0]-8.4)*go,stagger=cl(-(dir*m)*9,-7,7)*(1-fall);
  const F=dir>=0?FWD:BCK,rest=b.down?sm(.08,.45,b.downT):0,rigFoot=(q,air)=>{const r=Rig.rot([q[0],q[1]],deg);return[r[0],air+r[1],-q[2]+deg]};
  const pel=h0*(1-fall)+(b.down?5.6:7.4)*fall+(b.lying||0);
  const foot=(g,lie,fly,k)=>{const a=[g[0]-stagger,g[1]+2+jolt*3*k,-g[2]],bb=rigFoot(mix(fly,lie,rest),pel);bb[1]=Math.max(1.6,bb[1]);return mix(a,bb,fall)};
  const nf=foot(mix(st,run,go),F.lie.nf,F.fly.nf,.4),ff=foot(mix(sf,rf,go),F.lie.ff,F.fly.ff,1);
  // hands: pump, then fling against the spin, then settle
  let nh=mix([-8,-1.5],cyc(NA,ph),go),fh=mix([8,-1.5],cyc(FA,ph),go);
  const fling=cl(spin*.16+jolt*.9,0,1)*(1-rest);nh=mix(nh,mix(F.fly.nh,F.lie.nh,rest),Math.max(fall,fling*.85));fh=mix(fh,dir>=0?[4,14]:[9,9],fall);
  if(b.ball)fh=mix([11,3.2],[8.5,3.4],fall);else if(S.ball&&!S.owner&&S.t-S.fumbleT>.2){const x=cl((S.ball.x-b.x)*f,-10,16);fh=mix(fh,Rig.rot([x+2,S.ball.z+3-pel],-deg),.7);nh=mix(nh,Rig.rot([x,S.ball.z+2-pel],-deg),.7);for(const q of[fh,nh]){const l=Math.hypot(q[0],q[1]-6);if(l>13){q[0]*=13/l;q[1]=6+(q[1]-6)*13/l}}}
  let lean=mix([3],[10],go)[0]*(1-fall)-(jolt*9*Math.sign(b.hitD?b.hitD.x*-f:0))*(1-fall);
  const pose={ph:pel,rot:deg*(m>.25?1:m/.25),lean,hx:.5+go-2*fall*(dir>0?1:0),tilt:(dir>0?-24:4)*fall-jolt*14*(b.hitD&&b.hitD.x*f<0?1:-1)*(runner?1:0)+(b.headDown&&!b.free&&b.lunge&&S.t-b.lunge<.5?26:0)+(runner&&!b.down&&S.tacklers.some(T=>T.mask&&T.grip>0)?20*(S.tacklers.find(T=>T.mask).x>b.x?1:-1):0),nf,ff,nh,fh,ball:!!b.ball,bulk:Math.round(cl((b.m-215)/32,-1,3))};
  // a tackler's hands go to the man himself, wherever he has ended up
  if(!runner&&(b.grip>0||b.lunge&&!b.free&&!b.missed&&S.t-(b.hit||S.t)<.3)){
    const R=S.R,a=Sim.shoulderAt(R,b.hc||Sim.shoulder(b).h),up=b.mask?20:b.collar?16:0,reach=o=>{const v=[cl((a.x-b.x)*f+o,-14,24),cl((R.down?7:up&&o>1?up:b.hc||9)+o*.5+(R.z-b.z),1,24)],q=Rig.rot([v[0],v[1]-pel],-(pose.rot+pose.lean)),l=Math.hypot(q[0],q[1]-6),k=l>13?13/l:1;return[q[0]*k,6+(q[1]-6)*k]};
    const k=b.grip>0?1:.7;pose.nh=mix(pose.nh,reach(1),k);pose.fh=mix(pose.fh,reach(4),k)}
  // fighting for yards against a man in front: the free hand goes to his chest, or to his mask when discipline slips
  if(runner&&S.fight&&!b.down){const T=S.tacklers.find(T=>T.grip>0&&T.hc>8&&T.x>b.x-3);if(T){const h=S.flags.some(q=>q.k==='stiff')||S.push>.1&&T.hc>11?19:13,q=Rig.rot([cl(T.x-b.x-1,4,13),h-pel],-(pose.rot+pose.lean)),l=Math.hypot(q[0]+6,q[1]-6),k=l>11?11/l:1;pose.nh=mix(pose.nh,[-6+(q[0]+6)*k,6+(q[1]-6)*k],.9)}}
  return pose}
return{make}})();
