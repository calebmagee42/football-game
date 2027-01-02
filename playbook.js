// The playbook: who lines up where, and what each of the 22 men is told to do.
// Distances are yards. "up" is upfield from the line. Across the field, plus is the strong side (toward the bottom of the screen until the play is flipped).
// It holds assignments only. Whether a man wins his job is left to the physics in line.js and sim.js.
const Book=(()=>{
const YD=8,TIGHT=7.3;
// ---------- formations. X and Z are the outside receivers, H the slot, Y and U tight ends, F the fullback, B the back ----------
const FORMS={
  spread:{name:'Shotgun Spread',short:'Spread',gun:1,men:{X:[-1,-20.5],H:[-1.8,-12],Y:[-1.8,11.5],Z:[-1,20.5]},plays:['slantflat','smash','verts','mesh','insidezone','draw']},
  trips:{name:'Shotgun Trips',short:'Trips',gun:1,men:{X:[-1,-20.5],Y:[-1.5,TIGHT],H:[-1.8,13.5],Z:[-1.8,20.5]},plays:['stick','flood','levels','screen','insidezone','outsidezone']},
  ace:{name:'Singleback',short:'Singleback',men:{X:[-1,-20.5],H:[-1.8,-13],Y:[-1.5,TIGHT],Z:[-1.8,20]},plays:['curlflat','dagger','pacross','insidezone','outsidezone','power']},
  iform:{name:'I-Formation',short:'I-Form',men:{X:[-1,-20],Y:[-1.5,TIGHT],Z:[-1.8,19],F:[-4.6,0]},plays:['slantflat','papost','paflood','iso','power','outsidezone']},
  tight:{name:'Two Tight Ends',short:'Two Tight',men:{X:[-1,-20],U:[-1.5,-TIGHT],Y:[-1.5,TIGHT],Z:[-1.8,19]},plays:['curlflat','ycross','boot','duo','power','counter']}};
// ---------- routes: [up, out], where out is toward the man's own sideline ----------
const ROUTE={
  go:[[12,.5],[60,1]],seam:[[10,0],[22,-1.2],[60,-1.5]],hitch:[[6,0],[5,-.4]],slant:[[3,0],[9,-7],[17,-18]],flat:[[1.5,3],[3.2,8],[4,14]],
  stick:[[6.2,0],[5.6,.9]],curl:[[12,0],[10.2,-1.8]],comeback:[[15,0],[12.5,3]],corner:[[11,-.5],[21,8],[32,14]],post:[[12,0],[30,-9],[52,-14]],
  dig:[[12,0],[12.8,-9],[12.8,-30]],deepdig:[[15,0],[15.6,-9],[15.6,-32]],shortin:[[5.5,0],[5.8,-7],[5.8,-28]],sail:[[11,0],[13,7],[14,14]],
  drag:[[2.5,-3],[5,-11],[6,-36]],under:[[2,-3],[4,-11],[5,-36]],cross:[[6,-2],[13,-13],[18,-34]],
  // backs: the side is part of the call
  swing:[[-5,6],[-1,12],[5,16]],check:[[-3,6.5],[3,7],[4,6]],arrow:[[-2,6],[2.5,11],[4,16]],leak:[[-3,7],[2,8.5],[3.5,14]]};
const r=(name,o={})=>({r:name,...o}),BLOCK={block:1};
// ---------- plays ----------
// runs: aim is the landmark, across from the center. how picks the blocking rules further down.
const PLAYS={
  insidezone:{name:'Inside Zone',run:'zone',aim:1.3},
  outsidezone:{name:'Outside Zone',run:'reach',aim:7.4},
  power:{name:'Power',run:'power',aim:3.5},
  counter:{name:'Counter',run:'counter',aim:3.6},
  iso:{name:'Iso',run:'iso',aim:1.6},
  duo:{name:'Duo',run:'duo',aim:.8},
  draw:{name:'Draw',run:'draw',aim:0},
  // the quarterback keeps these two; they are called from the Special tab, out of two tight ends
  sneak:{name:'QB Sneak',run:'sneak',aim:0,keep:1},kneel:{name:'Kneel',run:'kneel',aim:0,keep:1},
  slantflat:{name:'Slant Flat',X:r('slant'),H:r('flat'),Y:r('flat'),Z:r('slant'),F:r('arrow',{side:1}),B:r('check',{side:-1}),in:{iform:{Y:r('seam'),B:BLOCK}}},
  smash:{name:'Smash',X:r('hitch'),H:r('corner'),Y:r('corner'),Z:r('hitch'),B:r('check',{side:1})},
  verts:{name:'Four Verticals',X:r('go'),H:r('seam'),Y:r('seam'),Z:r('go'),B:r('check',{side:-1})},
  mesh:{name:'Mesh',X:r('post'),H:r('under'),Y:r('drag'),Z:r('corner'),B:r('swing',{side:-1})},
  stick:{name:'Stick',X:r('slant'),Y:r('stick'),H:r('flat'),Z:r('go'),B:r('swing',{side:-1})},
  flood:{name:'Flood',X:r('dig'),Y:r('flat'),H:r('sail'),Z:r('go'),B:BLOCK},
  levels:{name:'Levels',X:r('go'),Y:r('seam'),H:r('dig'),Z:r('shortin'),B:r('check',{side:-1})},
  screen:{name:'Back Screen',screen:1,X:r('go'),Y:r('seam'),H:r('post'),Z:r('go'),B:r('leak',{side:-1,wait:.95})},
  curlflat:{name:'Curl Flat',X:r('curl'),H:r('flat'),Z:r('curl'),Y:r('flat'),U:r('flat'),B:r('check',{side:-1}),in:{tight:{B:BLOCK}}},
  dagger:{name:'Dagger',X:r('deepdig'),H:r('seam'),Y:r('drag'),Z:r('comeback'),B:BLOCK},
  ycross:{name:'Y Cross',X:r('dig'),U:r('flat'),Y:r('cross'),Z:r('go'),B:BLOCK},
  pacross:{name:'Fake Crossers',fake:1,X:r('post'),H:r('dig'),Y:BLOCK,Z:r('cross'),B:r('arrow',{side:-1,wait:.75})},
  papost:{name:'Fake Post',fake:1,X:r('deepdig'),Y:r('drag'),Z:r('post'),F:r('arrow',{side:-1,wait:.15}),B:BLOCK},
  paflood:{name:'Fake Flood',fake:1,X:r('post'),Y:r('sail'),Z:r('go'),F:r('arrow',{side:1,wait:.15}),B:BLOCK},
  boot:{name:'Bootleg',fake:-1,boot:1,X:r('comeback'),U:r('flat',{wait:.5}),Y:r('cross'),Z:r('post'),B:BLOCK}};
const isRun=k=>!!PLAYS[k].run;
// ---------- the call: every offensive man's spot and job, in yards from the ball ----------
function call(form,play,flip){
  const f=FORMS[form],p=PLAYS[play],s=flip?-1:1,over=p.in&&p.in[form]||{},men={},side=y=>Math.sign(y)||1;
  // in the shotgun the back stands beside the quarterback, on the far side of where he is going
  men.Q={x:f.gun?-6.75:play==='kneel'?-2:-2.7,y:0};men.B=f.gun?{x:-7,y:(p.run?-1:p.B&&p.B.side||p.fake||1)*s*2.3}:{x:-7.6,y:0};
  if(p.run==='draw')men.B.y=s*2.3;
  for(const k in f.men)men[k]={x:f.men[k][0],y:f.men[k][1]*s};
  for(const k in men){if(k==='Q')continue;const m=men[k],j=over[k]||p[k];
    if(p.run)m.job=k==='B'?'carry':'block';
    else if(!j||j.block)m.job='block';
    else{const o=j.side?j.side*s:side(m.y);m.job='route';m.wait=j.wait||(j.r==='check'?.6:0);m.name=j.r;m.side=o;
      m.route=ROUTE[j.r].map(([up,out])=>({x:up<0||k==='B'||k==='F'?up:up,y:Math.max(-25.2,Math.min(25.2,m.y+out*o))}))}}
  return{form,play,flip:!!flip,f,p,s,men,aim:(p.aim||0)*s,run:p.run||'',fake:p.fake?p.fake*s:0}}
// ---------- the defense ----------
// Four coverages cover most NFL snaps: Cover 3 and Cover 1 with one deep safety, Cover 2 and Cover 4 with two.
// Weights follow recent league rates: about 75% zone and 25% man, a little over half with one deep safety, five rushers on about a third.
const COVERS={
  c3:{name:'Cover 3',w:33,blitz:.3,high:1},c1:{name:'Cover 1',w:24,blitz:.45,high:1},c4:{name:'Cover 4',w:25,blitz:.12},c2:{name:'Cover 2',w:18,blitz:.12},
  c0:{name:'All-Out Blitz',w:0,blitz:1},stop:{name:'Stop the Run',w:0,blitz:0,high:1},
  // for a yard or less: nine men at the line. Goal Line stays wide enough for a run outside, Pinch jams everybody into the middle against a sneak and leaves the edges and the sky open
  goal:{name:'Goal Line',w:0,blitz:0},pinch:{name:'Pinch the Middle',w:0,blitz:0}};
// what you can call on defense: the four coverages, two blitzes with cover behind them, everybody, and a loaded box
const CALLS={c3:{name:'Cover 3',cover:'c3',blitz:false},c2:{name:'Cover 2',cover:'c2',blitz:false},c4:{name:'Cover 4',cover:'c4',blitz:false},man:{name:'Man to Man',cover:'c1',blitz:false},
  zblitz:{name:'Zone Blitz',cover:'c3',blitz:true},mblitz:{name:'Man Blitz',cover:'c1',blitz:true},all:{name:'All-Out Blitz',cover:'c0',blitz:true},stop:{name:'Stop the Run',cover:'stop',blitz:false},goal:{name:'Goal Line',cover:'goal',blitz:false},pinch:{name:'Pinch Middle',cover:'pinch',blitz:false}};
// zones: [up, across, half width, deep]. s is the strong side, w the weak side
const ZONES={
  c3:{CS:[14,17.5,9,1],CW:[14,-17.5,9,1],FS:[16,0,10,1],N:[8,12.5,8],SS:[8,-12.5,8],M:[10,4.5,6],W:[10,-4.5,6],S:[8,12.5,8]},
  c2:{CS:[5,19,7],CW:[5,-19,7],FS:[16,-12.5,14,1],SS:[16,12.5,14,1],N:[10,9.5,6],M:[11.5,0,6],W:[10,-9.5,6],S:[10,9.5,6]},
  c4:{CS:[13,18.5,8,1],CW:[13,-18.5,8,1],FS:[13,-7,8,1],SS:[13,7,8,1],N:[7,12.5,8],M:[9.5,0,7],W:[7,-11.5,8],S:[7,12.5,8]}};
ZONES.stop=ZONES.c3;
// the computer's defense reacts to the down: more two-deep looks when you need a lot, a loaded box when you need a little
// st is the club's style: how much more or less than the league it plays each coverage
function pick(rnd,to=10,down=1,tell,st,far=99,snk=0){const W={};for(const k in COVERS)W[k]=COVERS[k].w;if(st)for(const k in st.cover)W[k]=k==='stop'?W[k]+st.cover[k]:W[k]*st.cover[k];if(tell){const{short:s,deep:d,run:r}=tell;W.c1*=1+1.3*s-.5*d;W.c2*=1+1.1*s+.6*d;W.c3*=1-.4*s;W.c4*=1+1.4*d-.5*s;W.stop+=22*r}if(down>2&&to>=7){W.c4*=1.7;W.c2*=1.6;W.c3*=.8}if(to<=2&&down>1){W.stop=45;W.c1*=1.5;W.c4*=.4;W.c2*=.4}if(down>2&&to>=4&&to<12)W.c0=5;if(to<=1.3&&down>1||far<=2.5){const k=down>2?1.5:1;W.goal=62*k;W.pinch=(to<=1.3?40:12)*k*(1+.5*Math.min(4,snk))}
  let t=rnd()*Object.values(W).reduce((a,b)=>a+b,0);for(const k in W){t-=W[k];if(t<0)return k}return'c3'}
// Lines the defense up against what it sees. Extra tight ends or a fullback bring in a third linebacker (S) for the slot corner (N).
function defend(C,cover,rnd,force,tell,st){
  const zero=cover==='c0',box=cover==='stop',low=cover==='goal'||cover==='pinch'?cover:'';if(zero||low)cover='c1';if(box)cover='c3';const c=COVERS[low||(zero?'c0':box?'stop':cover)],heavy=!C.men.H,s=C.s,M=C.men,near=Object.keys(M).filter(k=>'XZHYU'.includes(k)),top=near.filter(k=>M[k].y<0).sort((a,b)=>M[a].y-M[b].y),bot=near.filter(k=>M[k].y>0).sort((a,b)=>M[b].y-M[a].y);
  const strong=s>0?bot:top,weak=s>0?top:bot,W=k=>M[k].y,D={},press=tell?rnd()<tell.short*.85:0,off=(cover==='c2'?4.5:cover==='c1'?5:7)*(press?.45:1);      // burned underneath too often, the corners walk up: short throws get harder and the deep ball opens behind them
  D.CS={x:off,y:W(strong[0])-s*.6};D.CW={x:off,y:W(weak[0])+s*.6};
  // slot corner over the inside receiver on the side that has the slot; a third linebacker stands over the tight end
  const slot=heavy?'Y':'H',ns=Math.sign(W(slot))||s;
  if(heavy)D.S={x:4.2,y:W('Y')+s*1.2};else D.N={x:press?2.6:4.8,y:W('H')-ns*.8};
  const rot=c.high||zero||low,show=rot&&!box&&!zero&&!low&&rnd()<.35;                              // about a third of the time a one-deep defense lines up as if it had two
  const down=heavy?-s:-ns;                                          // the safety who comes down covers the side without the slot corner
  D.FS=rot&&!show?{x:13.5,y:0}:{x:13.5,y:-down*7};D.SS=rot&&!show?{x:7,y:down*9}:{x:12.5,y:down*7};
  D.M={x:5.2,y:(rnd()-.5)*1+(heavy?s*.6:ns*2)};D.W={x:5.2,y:(heavy?-s*4.2:-ns*2.6)+(rnd()-.5)};
  if(box){D.SS.x=4.6;D.SS.y=down*6.4;D.FS.x=11.5;D.M.x=D.W.x=4.4}
  const blitz=force===undefined?rnd()<c.blitz*(st?st.blitz:1)*(tell?1-.5*tell.short+.4*tell.deep:1):force,who=blitz?(rnd()<.5?'M':'W'):null;
  if(cover==='c1'){
    const left=near.filter(k=>k!==strong[0]&&k!==weak[0]);
    D.CS.man=strong[0];D.CW.man=weak[0];
    if(heavy){D.S.man='Y';D.SS.man=left.find(k=>k!=='Y')||'F'}else{D.N.man='H';D.SS.man=left.find(k=>k!=='H')||'Y';D.SS.x=Math.min(D.SS.x,8);if(!show)D.SS.y=M[D.SS.man].y}
    D.FS.zone=[17,0,15,1];const other=who==='W'?'M':'W',free=other==='W'?'M':'W';D[other].man='B';if(!blitz)D[free].zone=[8.5,0,8]}
  else for(const k in D){const z=ZONES[cover][k];let y=z[1]*s;
    // the pair of underneath men outside follow the slot corner's side; safeties keep the side they lined up on
    if(!heavy&&ns!==s&&!'CSCWFSM'.includes(k)&&'NSSW'.includes(k))y=-y;
    if(k==='FS'&&!c.high)y=-down*Math.abs(z[1]);if(k==='SS')y=down*Math.abs(z[1]);if(k==='N')y=ns*Math.abs(z[1]);if(k==='W'&&!heavy)y=-ns*Math.abs(z[1]);if(k==='M'&&cover==='c3')y=(D.M.y<D.W.y?-1:1)*Math.abs(z[1]);if(k==='W'&&cover==='c3')y=(D.W.y<D.M.y?-1:1)*Math.abs(z[1]);
    D[k].zone=[z[0],y,z[2],z[3]||0]}
  if(zero){                                                                // nobody deep: both linebackers come, and the free safety takes the back
    const o=who==='W'?'M':'W';delete D[o].zone;delete D[o].man;D[o].rush=1;D[o].x=3.4;D.FS={x:8,y:M.B.y,man:'B'}}
  if(who){D[who].rush=1;D[who].x=3.6;delete D[who].zone;delete D[who].man;if(cover==='c3'){const o=who==='M'?'W':'M';D[o].zone=[9,0,8,0]}}
  if(low){                                                                // everybody up: the corners tight on their men, both safeties on the line, both linebackers over the guards
    const inn=low==='pinch',far_=M.Y?W('Y'):W('H'),sd=Math.sign(far_)||s;D.CS.x=D.CW.x=2.2;for(const k of['S','N'])if(D[k]){D[k].x=inn?2.6:2;if(heavy)D[k].y=sd*(inn?7.2:8.6)}
    D.M={x:inn?2.7:2.9,y:sd*(inn?1.5:2.5)};D.W={x:inn?2.7:2.9,y:-sd*(inn?1.5:2.5)};if(inn){D.M.rush=1;D.W.zone=[4,0,6]}else{D.M.zone=[4,sd*4,5];D.W.zone=[4,-sd*4,5]}
    const ss=D.SS.man;D.SS={x:2.4,y:-sd*(inn?6.4:8.2),man:ss};D.FS={x:inn?4.2:5,y:0,man:'B'}}
  return{cover:low||(zero?'c0':box?'stop':cover),name:c.name,blitz:!!who||low==='pinch',heavy,box:box||!!low,low:!!low,men:D}}
// ---------- run blocking rules. Each returns who blocks whom: {man, path, lead} ----------
// line: the five linemen left to right with their spots; dl and lb: the front as it stands
function blocks(C,off,dl,lb,los,mid){
  const s=Math.sign(C.aim)||C.s,at=p=>(p.d-mid)*s,out=new Map,set=(b,o)=>{if(b)out.set(b,o)},OL=off.ol.slice().sort((a,b)=>at(b)-at(a)),ends=dl.slice().sort((a,b)=>at(b)-at(a)),
    TE=[off.Y,off.U].filter(b=>b&&Math.abs(b.d-mid)<70),edge=ends[0],how=C.run==='sneak'?'duo':['draw','kneel'].includes(C.run)?'zone':C.run;
  // OL[0] is the play side tackle, OL[4] the back side one
  const pull=(b,d,man)=>set(b,{path:[{x:los-24,d:lerp(b.d,mid+s*d,.3)},{x:los-23,d:mid+s*d}],man});
  const backers=lb.slice().sort((a,b)=>at(b)-at(a)),fit=(B,T,lean)=>{         // cheapest one-to-one matching
    let best=1e9,ans=null;const go=(i,used,c,m)=>{if(c>=best)return;if(i===T.length){best=c;ans=m;return}for(const b of B)if(!used.has(b)){const u=new Set(used);u.add(b);go(i+1,u,c+Math.abs(at(b)+lean-at(T[i]))**1.4,[...m,b])}};
    go(0,new Set,0,[]);if(ans)ans.forEach((b,i)=>set(b,{man:T[i]}));return ans||[]};
  const rest=(B,LB,down)=>{for(const b of B){if(out.has(b))continue;           // left over: double the nearest lineman, then climb; from the edge, go straight to a linebacker
      const T=dl.filter(t=>[...out.values()].filter(o=>o.man===t).length<2&&(!down||at(t)<at(b)+4)).sort((a,c)=>Math.abs(a.d-b.d)-Math.abs(c.d-b.d))[0];
      if(T&&Math.abs(T.d-b.d)<19&&b.role==='ol')set(b,{man:T,two:1});else{const l=LB.filter(q=>![...out.values()].some(o=>o.man===q)).sort((a,c)=>Math.abs(a.d-b.d)-Math.abs(c.d-b.d))[0];if(l)set(b,{man:l})}}};
  const lead=off.F;
  if(how==='zone'||how==='reach'||how==='duo'||how==='iso'){
    const B=[...OL,...TE];
    if(how==='duo'){                                                    // tight ends or tackles take the ends, the inside three and a tackle double both tackles
      fit(B.filter(b=>TE.includes(b)||b===OL[0]||b===OL[4]),[ends[0],ends[3]],0);const mids=ends.slice(1,3);fit(OL.slice(1,4),mids,0);rest(B,backers)}
    else{const T=ends.slice();if(how==='zone'&&!TE.some(b=>at(b)<0)&&C.f.gun&&!TE.length)T.pop();   // no one left for the back side end: the quarterback's fake holds him
      fit(B,T,how==='reach'?9:how==='iso'?0:5);
      if(lead)set(lead,how==='iso'?{man:backers.slice().sort((a,b)=>Math.abs(at(a)-C.aim*s*YD)-Math.abs(at(b)-C.aim*s*YD))[0]}:{path:[{x:los-14,d:mid+C.aim*YD*.9}],man:backers[0]});rest(B,backers)}
    return out}
  // power and counter: the play side blocks down, someone kicks the end out, someone pulls and leads through the hole
  const g=OL[3],t=OL[4],near=TE.find(b=>at(b)>0),far=TE.find(b=>at(b)<0),play=backers[0],second=backers[1];
  let kick,wrap;
  if(how==='power'){kick=lead||null;wrap=g}else{kick=g;wrap=far||lead||t}
  if(kick===g)pull(g,41,edge);else if(kick)set(kick,{path:[{x:los,d:edge.d}],man:edge});
  if(wrap===g)pull(g,30,play);else if(wrap===t){pull(t,28,near?second:play);if(near)set(near,{man:play})}   // the tight end climbs to the linebacker over the hole, the tackle leads up behind him
  else if(wrap)set(wrap,{path:[{x:los-28,d:lerp(wrap.d,mid+s*28,.55)},{x:los-20,d:mid+s*29}],man:play});
  const stay=[...OL,...TE].filter(b=>!out.has(b)),T=ends.filter(e=>!(kick&&e===edge));
  if(!kick&&near)set(near,{man:edge});
  fit(stay.filter(b=>!out.has(b)),T.filter(e=>![...out.values()].some(o=>o.man===e)),-7);rest(stay,backers.slice(1),1);
  return out}
const lerp=(a,b,t)=>a+(b-a)*t;
return{CALLS,FORMS,PLAYS,ROUTE,COVERS,ZONES,call,defend,pick,blocks,isRun,YD}})();
if(typeof module!=='undefined')module.exports=Book;
