// The rules of the game: score, downs, drives and both clocks. No drawing and no physics in here.
// Every team looks upfield in its own direction: 120 is its own goal line, 920 the one it attacks, 8 units a yard. Team 0 is you, team 1 the computer.
const Drive=(()=>{
const OWN=120,GOAL=920,YD=8,QUARTER=180,PLAY=25,KICK=400,FREE=280,TOUCHBACK=280,KICKBACK=400;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=x=>OWN+GOAL-x,ord=n=>['1ST','2ND','3RD','4TH'][n-1];
function fresh(rnd=Math.random){const G={q:1,clock:QUARTER,pc:PLAY,run:0,score:[0,0],first:0,fin:0,over:0,otp:0,card:null,pid:0,to:[3,3],wind:[0,0]};
  const w=(rnd()+rnd())*8*3.9,a=rnd()*6.283;G.wind=[w*Math.cos(a),w*Math.sin(a)];kickoff(G,1);return G}            // wind in units a second: the day's wind. blow() in index.html makes it gust
// the ball is teed up: team kicks it to the other side
function kickoff(G,team,x=KICK){own(G,team,x);G.ko=1}
function own(G,team,x){G.poss=team;G.los=clamp(x,OWN+4,GOAL-4);G.down=1;G.gain=Math.min(GOAL,G.los+80);G.try=0;G.ko=0;G.run=0;G.pc=PLAY;G.tempo=0;G.drive={n:0,from:G.los,clock:0}}
// the ball changes hands. In overtime both teams get it once, then the first lead wins.
function give(G,team,x){own(G,team,x);if(G.q===5){if(G.otp>=2&&G.score[0]!==G.score[1]){G.fin=1;return}G.otp++}}
function half(x,y){return Math.max(x-y*YD,OWN+(x-OWN)/2)}                                                 // a penalty near your own goal line only goes half the distance
function touchdown(G,team){G.score[team]+=6;const last=G.q===4&&G.clock<=0||G.q===5&&G.otp>=2;G.poss=team;G.run=0;G.pc=PLAY;
  if(last&&G.score[team]>G.score[1-team]){G.fin=1;return}
  G.try=1;G.ko=0;G.los=GOAL-16;G.gain=GOAL;G.down=1}
const plural=(n,w)=>n+' '+w+(n===1?'':'S');
// what a finished play does. c.by is the team that ends up with the ball (left out: nobody took it away) and c.x is where, looking upfield for that team.
// Also: td, tb (touchback), safety (by the team in c.by), replay, first, good or miss for a kick at the posts, punt; stop when the clock stops.
// Returns a line for the result panel when a drive has ended.
function apply(G,c){
  const me=G.poss,by=c.by===undefined?me:c.by,it=1-me,X=clamp(c.x||0,OWN+4,GOAL-4);G.pc=PLAY;G.run=0;G.pid++;
  if(G.ko){
    if(c.replay){G.los=X;return''}
    if(c.td){touchdown(G,by);return''}
    if(c.safety){G.score[1-by]+=2;kickoff(G,by,FREE);return''}
    give(G,by,c.tb?c.tb>1?c.tb:KICKBACK:X);return''}
  if(G.try){
    if(c.replay){G.los=X;return''}
    if(c.td&&by===me)G.score[me]+=2;if(c.good)G.score[me]+=1;finish(G,me);return''}
  const d=G.drive,end=x=>'DRIVE: '+plural(d.n,'PLAY')+', '+plural(Math.round((x-d.from)/YD),'YARD');
  if(c.replay){G.los=X;return''}
  if(!c.punt&&!c.good&&!c.miss)d.n++;
  if(c.safety){G.score[1-by]+=2;if(G.q===5)G.fin=1;else kickoff(G,by,FREE);return''}
  if(by===me){
    if(c.td){touchdown(G,me);return end(GOAL)}
    if(c.good){const s=end(G.los);G.score[me]+=3;if(G.q===5&&G.otp>=2&&G.score[me]>G.score[it])G.fin=1;else finish(G,me);return s}
    if(c.miss){const s=end(G.los);give(G,it,Math.max(TOUCHBACK,turn(G.los-56)));return s}
    const first=c.first||c.x>=G.gain;G.los=X;G.run=c.stop?0:1;
    if(first){G.down=1;G.gain=Math.min(GOAL,G.los+80);return''}
    if(++G.down>4){const s=end(G.los);give(G,it,turn(G.los));return'TURNOVER ON DOWNS: '+s}
    return''}
  const s=end(G.los);
  if(c.td){touchdown(G,by);if(G.q===5){G.fin=1;G.try=0}return s}
  give(G,by,c.tb?TOUCHBACK:X);return s}
// points are on the board: that team kicks off. In overtime a finished possession has to be counted here, because the next one starts with a kick.
function finish(G,team){if(G.q===5&&G.otp>=2&&G.score[0]!==G.score[1]){G.fin=1;G.try=0;return}kickoff(G,team)}
function timeout(G,team){if(!G.to[team]||G.try||G.ko)return false;G.to[team]--;G.run=0;G.pc=PLAY;return true}
// roughly what a situation is worth to a team, in points. The computer uses it to accept or decline a penalty.
function value(G,team){const s=G.score[team]-G.score[1-team];let e;if(G.ko)e=-1;else if(G.try)e=.95;else{const to=(G.gain-G.los)/YD;e=-.4+(G.los-OWN)/800*6-(G.down-1)*(.35+.05*Math.min(to,16))-(G.down===4?.6:0)-(to-10)*.05}return s+(G.poss===team?e:-e)}
const after=(G,c)=>{const H=JSON.parse(JSON.stringify(G));apply(H,c);return H};
function delay(G){G.los=clamp(half(G.los,5),OWN+4,GOAL-4);G.pc=PLAY;G.run=0;if(G.ko)G.los=KICK-40;G.card={msg:'DELAY OF GAME',sub:'THE PLAY CLOCK RAN OUT: 5 YARDS BACK'}}
// the defense took too long to call its play: five yards, and a first down only if that is far enough
function late(G){const n=Math.min(5*YD,(GOAL-G.los)/2);G.los+=n;if(!G.try&&G.los>=G.gain){G.down=1;G.gain=Math.min(GOAL,G.los+80)}G.pc=PLAY;G.run=0;G.card={msg:'DELAY OF GAME',sub:'YOUR DEFENSE WAS NOT SET: '+plural(Math.round(n/YD),'YARD')};return Math.round(n/YD)}
// time. Returns 'play' when the play clock runs out and 'quarter' when the quarter does.
function tick(G,dt,playing){
  if(G.fin||G.card)return'';
  const was=G.clock;if(!G.try&&(playing&&playing!=='kick'||G.run))G.clock=Math.max(0,G.clock-dt);
  if(playing)return'';
  G.pc=Math.max(0,G.pc-dt);
  if((G.q===2||G.q===4)&&G.warned!==G.q&&!G.try&&G.clock<=60&&G.clock>0){G.warned=G.q;if(was>60)G.clock=Math.max(G.clock,59.99);G.run=0;return'warning'}
  return G.clock<=0&&!G.try?'quarter':G.pc<=0?'play':''}
const names=G=>'YOU '+G.score[0]+', CPU '+G.score[1];
// between quarters the wind settles somewhere new: hardly at all on a calm day, a good deal on a windy one
function drift(G,rnd=Math.random){if(G.roof)return;const[x,y]=G.wind,m=Math.hypot(x,y)/3.9,b=()=>rnd()+rnd()+rnd()-1.5,a=b()*(.12+.035*m),k=Math.max(.5,1+b()*(.15+.02*m)),c=Math.cos(a)*k,s=Math.sin(a)*k;G.wind=[x*c-y*s,x*s+y*c]}
// the teams change ends for the second half. The picture still runs the same way for you, so it is the stadium and its wind that turn round
const ends=G=>G.q===3||G.q===4?1:0;
function quarter(G,rnd){
  const[a,b]=G.score,s=names(G);
  if(G.must&&G.q===5&&a===b&&!G.fin){G.clock=QUARTER;G.pc=PLAY;G.run=0;G.to=[2,2];drift(G,rnd);kickoff(G,rnd()<.5?0:1);G.more=(G.more||0)+1;G.card={msg:'STILL TIED',sub:G.otp>=2?'THE NEXT SCORE WINS IT':'OVERTIME GOES ON'};return}
  if(G.fin||G.q===5||G.q===4&&a!==b){G.fin=1;G.over=1;G.card={msg:a>b?'YOU WIN':a<b?'YOU LOSE':'TIE GAME',sub:'FINAL: '+s,end:1};return}
  G.clock=QUARTER;G.q++;G.pc=PLAY;G.run=0;drift(G,rnd);
  if(G.q===2||G.q===4){G.card={msg:'END OF THE '+ord(G.q-1),sub:s};return}
  if(G.q===3){G.to=[3,3];kickoff(G,G.first);G.card={msg:'HALFTIME',sub:s+': TEAMS SWITCH ENDS'};return}
  kickoff(G,rnd()<.5?0:1);G.otp=0;G.to=[2,2];G.card={msg:'OVERTIME',sub:'TIED '+a+' TO '+b+': BOTH TEAMS GET THE BALL'}}
const kickYards=G=>Math.round((GOAL-G.los)/YD+17);
const spot=G=>G.try?'THE TRY':place(G.poss,G.los);
function place(team,x){const y=Math.round((x-OWN)/YD);return y===50?'MIDFIELD':(y<50)===(team===0)?'YOUR '+(y<50?y:100-y):'CPU '+(y<50?y:100-y)}
function togo(G){const l=(G.gain-G.los)/YD;return G.gain>=GOAL?'GOAL':l<.5?'INCHES':''+Math.max(1,Math.round(l))}
const downs=G=>G.ko?'KICKOFF':G.try?'THE TRY':ord(G.down)+' AND '+togo(G),time=G=>{const s=Math.ceil(G.clock);return(s/60|0)+':'+String(s%60).padStart(2,'0')},quarterName=G=>G.q>4?'OT':'Q'+G.q;
// ---------- the computer's coach: what to do on this down ----------
// st is the club's style (teams.js): run moves how often it runs, go how bold it is on fourth down, forms and plays what it likes to call
function plan(G,rnd,Book,st){
  const me=G.poss,lead=G.score[me]-G.score[1-me],far=(GOAL-G.los)/YD,fg=far+17,to=(G.gain-G.los)/YD,late=G.q>=4,t=G.clock;
  if(G.ko)return{kick:'ko',onside:late&&lead<0&&(t<45||t<100&&lead<-8)};
  const keep=p=>({form:'tight',play:p,flip:false}),go=w=>to<=1&&!G.try&&rnd()<.4?keep('sneak'):scrimmage(G,rnd,Book,w,st);
  if(!G.try&&late&&lead>0&&t<=(4-G.down+(G.run?1:0)-G.to[1-me])*20&&G.los>OWN+40)return keep('kneel');
  if(G.try)return late&&[-2,-5,1,-10,5].includes(lead)?go(.45):{kick:'xp'};
  if((G.q===2||late&&lead<=0&&lead>=-3)&&t<8&&fg<=58)return{kick:'fg'};
  if(G.down===4){
    if(late&&lead<0&&(t<70&&(lead<-3||fg>57)||t<25&&fg>57))return go(.1);
    if(fg<=55&&!(st&&st.go>0&&to<=2&&far<40&&rnd()<st.go)&&!(late&&lead<-3&&t<100)&&!(to<=1&&far<4&&rnd()<.5))return{kick:'fg'};
    const b=st?st.go:0;if(b>0&&rnd()<b&&to<=(far<60?3.5:1.2)&&far>4&&far<72&&!(late&&lead>0))return go(.5);
    if(!(b<0&&rnd()<-b)&&(to<=1.5&&far<=52||to<=3&&far<45))return go(.5);
    return far<=38&&late&&lead<0?go(.2):{kick:'punt'}}
  let run=G.down===1?.5:to<=2?.68:to<=6?.42:to<=11?.27:.15;if(G.down===3&&to>3)run=to>8?.06:.12;
  if(st)run=clamp(run+st.run*(G.down===3&&to>3?.4:1),.04,.9);if(far<4)run=Math.max(run,.55);if((late||G.q===2)&&t<60&&lead<=0)run*=.25;if(late&&lead>0)run=lead>8||t<90?.82:Math.max(run,.6);if(late&&lead<-8)run*=.4;
  return go(run)}
function scrimmage(G,rnd,Book,run,st){
  const F=st?st.forms:{spread:28,trips:26,ace:24,iform:11,tight:11},want=rnd()<run,far=(GOAL-G.los)/YD,L=[];
  for(const f in F)for(const p of Book.FORMS[f].plays)if(Book.isRun(p)===want){let v=F[f]/Book.FORMS[f].plays.filter(q=>Book.isRun(q)===want).length;
    if(p==='screen')v*=.4;if(st&&st.plays[p])v*=st.plays[p];if(far<12&&['verts','dagger','papost','pacross'].includes(p))v*=.15;if(p==='draw'&&(G.gain-G.los)/YD<4)v*=.2;if(p==='iso'&&(G.gain-G.los)/YD<3)v*=2;L.push([v,f,p])}
  let t=rnd()*L.reduce((a,l)=>a+l[0],0);for(const[v,f,p]of L)if((t-=v)<=0)return{form:f,play:p,flip:rnd()<.5};return{form:'spread',play:'insidezone',flip:false}}
return{names,ends,drift,kickoff,timeout,late,value,after,place,fresh,own,give,apply,tick,quarter,delay,half,plan,spot,downs,time,quarterName,kickYards,turn,OWN,GOAL,QUARTER,PLAY}})();
if(typeof module!=='undefined')module.exports=Drive;
