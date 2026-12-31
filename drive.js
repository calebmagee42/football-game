// The rules of the game: score, downs, drives and both clocks. No drawing and no physics in here.
// Every team looks upfield in its own direction: 120 is its own goal line, 920 the one it attacks, 8 units a yard. Team 0 is you, team 1 the computer.
const Drive=(()=>{
const OWN=120,GOAL=920,YD=8,QUARTER=180,PLAY=25,KICKOFF=360,TOUCHBACK=280,FREE=400;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=x=>OWN+GOAL-x,ord=n=>['1ST','2ND','3RD','4TH'][n-1];
function fresh(){const G={q:1,clock:QUARTER,pc:PLAY,run:0,score:[0,0],first:0,fin:0,over:0,otp:0,card:null,pid:0};own(G,0,KICKOFF);return G}
function own(G,team,x){G.poss=team;G.los=clamp(x,OWN+4,GOAL-4);G.down=1;G.gain=Math.min(GOAL,G.los+80);G.try=0;G.run=0;G.pc=PLAY;G.drive={n:0,from:G.los,clock:0}}
// the ball changes hands. In overtime both teams get it once, then the first lead wins.
function give(G,team,x){own(G,team,x);if(G.q===5){G.otp++;if(G.otp>=2&&G.score[0]!==G.score[1])G.fin=1}}
function half(x,y){return Math.max(x-y*YD,OWN+(x-OWN)/2)}                                                 // a penalty near your own goal line only goes half the distance
function touchdown(G,team){G.score[team]+=6;const last=G.q===4&&G.clock<=0||G.q===5&&G.otp>=1;G.poss=team;G.run=0;G.pc=PLAY;
  if(last&&G.score[team]>G.score[1-team]){G.fin=1;return}
  G.try=1;G.los=GOAL-16;G.gain=GOAL;G.down=1}
const plural=(n,w)=>n+' '+w+(n===1?'':'S');
// what a finished play does. c: x where the ball is now, and one of td, replay, safety, lost, inc, int, punt, good, miss, first; stop when the clock stops.
// Returns a line for the result panel when a drive has ended.
function apply(G,c){
  const me=G.poss,it=1-me;G.pc=PLAY;G.run=0;G.pid++;
  if(G.try){
    if(c.replay){G.los=clamp(c.x,OWN+4,GOAL-4);return''}
    if(c.td)G.score[me]+=2;if(c.good)G.score[me]+=1;give(G,it,KICKOFF);return c.td?'TWO POINTS':''}
  const d=G.drive,end=()=>'DRIVE: '+plural(d.n,'PLAY')+', '+plural(Math.round(((c.td?GOAL:G.los)-d.from)/YD),'YARD');
  if(c.replay){G.los=clamp(c.x,OWN+4,GOAL-4);return''}
  if(!c.punt&&!c.good&&!c.miss)d.n++;
  if(c.td){const s=end();touchdown(G,me);return s}
  if(c.good){const s=end();G.score[me]+=3;if(G.q===5&&G.otp>=1&&G.score[me]>G.score[it])G.fin=1;else give(G,it,KICKOFF);return s}
  if(c.safety){G.score[it]+=2;if(G.q===5)G.fin=1;else give(G,it,FREE);return''}
  if(c.lost&&!c.int&&c.x<=OWN){touchdown(G,it);if(G.q===5){G.fin=1;G.try=0}return'TOUCHDOWN FOR THE DEFENSE'}
  if(c.lost||c.punt){const s=end();give(G,it,c.x>=GOAL?TOUCHBACK:turn(c.x));return s}
  if(c.miss){const s=end();give(G,it,Math.max(TOUCHBACK,turn(G.los-56)));return s}
  const first=c.first||c.x>=G.gain;G.los=clamp(c.x,OWN+4,GOAL-4);G.run=c.stop?0:1;
  if(first){G.down=1;G.gain=Math.min(GOAL,G.los+80);return''}
  if(++G.down>4){const s=end();give(G,it,turn(G.los));return'TURNOVER ON DOWNS: '+s}
  return''}
function delay(G){G.los=clamp(half(G.los,5),OWN+4,GOAL-4);G.pc=PLAY;G.run=0;G.card={msg:'DELAY OF GAME',sub:'THE PLAY CLOCK RAN OUT: 5 YARDS BACK'}}
// time. Returns 'play' when the play clock runs out and 'quarter' when the quarter does.
function tick(G,dt,playing){
  if(G.fin||G.card)return'';
  if(!G.try&&(playing||G.run))G.clock=Math.max(0,G.clock-dt);
  if(playing)return'';
  G.pc=Math.max(0,G.pc-dt);
  return G.clock<=0&&!G.try?'quarter':G.pc<=0?'play':''}
function names(G){return['YOU '+G.score[0]+', CPU '+G.score[1]]}
function quarter(G,rnd){
  const[a,b]=G.score,s=names(G)[0];
  if(G.fin||G.q===5||G.q===4&&a!==b){G.fin=1;G.over=1;G.card={msg:a>b?'YOU WIN':a<b?'YOU LOSE':'TIE GAME',sub:'FINAL: '+s,end:1};return}
  G.clock=QUARTER;G.q++;G.pc=PLAY;G.run=0;
  if(G.q===2||G.q===4){G.card={msg:'END OF THE '+ord(G.q-1),sub:s};return}
  if(G.q===3){own(G,1-G.first,KICKOFF);G.card={msg:'HALFTIME',sub:s};return}
  own(G,rnd()<.5?0:1,KICKOFF);G.otp=0;G.card={msg:'OVERTIME',sub:'TIED '+a+' TO '+b+': BOTH TEAMS GET THE BALL'}}
const kickYards=G=>Math.round((GOAL-G.los)/YD+17);
function spot(G){if(G.try)return'THE TRY';const y=Math.round((G.los-OWN)/YD);return y===50?'MIDFIELD':(y<50)===(G.poss===0)?'YOUR '+(y<50?y:100-y):'CPU '+(y<50?y:100-y)}
function togo(G){const l=(G.gain-G.los)/YD;return G.gain>=GOAL?'GOAL':l<.5?'INCHES':''+Math.max(1,Math.round(l))}
const downs=G=>G.try?'THE TRY':ord(G.down)+' AND '+togo(G),time=G=>{const s=Math.ceil(G.clock);return(s/60|0)+':'+String(s%60).padStart(2,'0')},quarterName=G=>G.q>4?'OT':'Q'+G.q;
// ---------- the computer's coach: what to do on this down ----------
function plan(G,rnd,Book){
  const me=G.poss,lead=G.score[me]-G.score[1-me],far=(GOAL-G.los)/YD,fg=far+17,to=(G.gain-G.los)/YD,late=G.q>=4,t=G.clock;
  const go=w=>scrimmage(G,rnd,Book,w);
  if(G.try)return late&&[-2,-5,1,-10,5].includes(lead)?go(.45):{kick:'xp'};
  if((G.q===2||late&&lead<=0&&lead>=-3)&&t<8&&fg<=58)return{kick:'fg'};
  if(G.down===4){
    if(late&&lead<0&&(t<70&&(lead<-3||fg>57)||t<25&&fg>57))return go(.1);
    if(fg<=55&&!(late&&lead<-3&&t<100)&&!(to<=1&&far<4&&rnd()<.5))return{kick:'fg'};
    if(to<=1.5&&far<=52||to<=3&&far<45)return go(.5);
    return far<=38&&late&&lead<0?go(.2):{kick:'punt'}}
  let run=G.down===1?.5:to<=2?.68:to<=6?.42:to<=11?.27:.15;if(G.down===3&&to>3)run=to>8?.06:.12;
  if(far<4)run=Math.max(run,.55);if((late||G.q===2)&&t<60&&lead<=0)run*=.25;if(late&&lead>0)run=lead>8||t<90?.82:Math.max(run,.6);if(late&&lead<-8)run*=.4;
  return go(run)}
function scrimmage(G,rnd,Book,run){
  const F={spread:28,trips:26,ace:24,iform:11,tight:11},want=rnd()<run,far=(GOAL-G.los)/YD,L=[];
  for(const f in F)for(const p of Book.FORMS[f].plays)if(Book.isRun(p)===want){let v=F[f]/Book.FORMS[f].plays.filter(q=>Book.isRun(q)===want).length;
    if(p==='screen')v*=.4;if(far<12&&['verts','dagger','papost','pacross'].includes(p))v*=.15;if(p==='draw'&&(G.gain-G.los)/YD<4)v*=.2;if(p==='iso'&&(G.gain-G.los)/YD<3)v*=2;L.push([v,f,p])}
  let t=rnd()*L.reduce((a,l)=>a+l[0],0);for(const[v,f,p]of L)if((t-=v)<=0)return{form:f,play:p,flip:rnd()<.5};return{form:'spread',play:'insidezone',flip:false}}
return{fresh,own,give,apply,tick,quarter,delay,half,plan,spot,downs,time,quarterName,kickYards,turn,OWN,GOAL,QUARTER,PLAY}})();
if(typeof module!=='undefined')module.exports=Drive;
