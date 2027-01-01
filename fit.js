// Condition: how tired and how beaten up every man is. Only numbers in here; index.html says who ran, who was hit and how long the team rested.
// Two separate things, as in the college game: stamina comes back between plays, wear and tear stays for the game and heals only a little at the breaks.
// Kept on the game itself (G.fit), keyed by team and roster number, so it is saved and resumed along with it.
const Fit=(()=>{
const PARTS=['head','arms','body','legs'],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sk=v=>(v-70)/30;
// stamina and toughness, 40 to 99, 70 is average
const STA={12:80,64:70,71:66,55:74,66:68,81:84,22:78,88:74,90:70,97:58,58:78,93:64,24:88,31:82,20:84,33:80,72:72,28:84,52:80,54:84,85:72,27:84,44:78,87:72,50:76},
  TOU={12:72,64:80,71:82,55:78,66:84,81:60,22:74,88:80,90:74,97:86,58:76,93:80,24:66,31:68,20:62,33:82,72:80,28:80,52:84,54:76,85:80,27:74,44:88,87:82,50:82};
// who comes off the bench for him: a little worse at everything
const BENCH={12:10,64:65,71:74,55:62,66:67,72:79,81:18,22:14,88:84,85:89,87:80,28:25,44:46,90:92,97:98,58:94,93:96,24:38,31:37,20:39,33:36,27:30,52:45,54:48,50:47},FIRST={};for(const k in BENCH)FIRST[BENCH[k]]=+k;
const of=(G,t,num)=>{const A=G.fit||(G.fit={}),k=t+':'+num;return A[k]||(A[k]={e:100,cap:100,w:[0,0,0,0],out:0})};
// p is the man himself when the team has a roster (teams.js); who finds him
const sta=(n,p)=>p?p.sta:STA[n]||STA[FIRST[n]]-4||70,tou=(n,p)=>p?p.tou:TOU[n]||TOU[FIRST[n]]-4||70,api={who:()=>null},bench=(t,n)=>{const p=api.who(t,n);return p?!p.start:!!FIRST[n]};
// he used up this much on one play. What it takes out of him for good is small, and a well conditioned man pays less of both
function spend(G,t,num,cost){const F=of(G,t,num),c=cost*(1-.35*sk(sta(num,api.who(t,num))));F.cap=Math.max(62,F.cap-c*.06);F.e=Math.max(5,Math.min(F.cap,F.e)-c)}
// time between plays, in seconds of game time. Men who are not on the field get their wind back much sooner
function rest(G,sec,on){const A=G.fit||{};for(const k in A){const F=A[k];F.e=Math.min(F.cap,F.e+(on.has(k)?sec*REST*(1+.15*sk(sta(k.slice(2),api.who(k[0],k.slice(2))))):7+sec*1.6))}}
const REST=.95;
// a hit: where it landed and how hard (25 is an ordinary one). Returns an injury, or nothing
function hit(G,t,num,part,force,rnd,pid){const F=of(G,t,num),i=PARTS.indexOf(part),k=tou(num,api.who(t,num)),was=F.w[i];F.w[i]=Math.min(100,was+force/25*2.8*(1-.45*sk(k)));
  if(bench(t,num)||F.out||rnd()>HURT*Math.min(3,force/25)*(1+3.2*was/50)*(1-.5*sk(k))*(1+.6*tired(F)))return null;
  const long=rnd()<(part==='head'?.7:.2),what={head:['HEAD'],arms:['SHOULDER','HAND','ELBOW'],body:['RIBS','BACK'],legs:['ANKLE','KNEE','HAMSTRING']}[part],q=what[rnd()*what.length|0],n=long?0:5+(rnd()*12|0);
  F.out=long?-1:pid+n;F.hurt=q;F.w[i]=Math.min(100,F.w[i]+15);return{t,num,what:q,plays:n}}
const HURT=.0019;
const away=(F,pid)=>!!F&&(F.out===-1||F.out>pid);
// 0 while he has his wind, 1 when he has nothing left. Nothing at all happens above 70.
const tired=F=>cl((70-F.e)/50,0,1),worn=(F,i)=>cl((F.w[i]-25)/75,0,1);
// does he start this play? Out with an injury, or so tired that the coach gives him a breather until he has his wind back. Quarterbacks and linemen play through being tired
function starts(G,t,num,role){const F=of(G,t,num);if(away(F,G.pid))return false;F.out=F.out===-1?-1:0;if(role==='qb'||role==='ol')return true;if(F.e<46)F.rest=1;if(F.e>72)F.rest=0;return!F.rest}
// what it does to him: points off his skills, and a share of his top speed
function effect(G,t,num){const F=of(G,t,num),d=tired(F),[h,a,b,l]=[0,1,2,3].map(i=>worn(F,i)),o={top:1-.06*d-.05*l,all:-9*d};
  return{...o,pw:-10*b,bl:-8*l,el:-10*l,bs:-10*a,ac:-12*a,arm:-10*a,hn:-10*a,wr:-9*a,hp:-8*b,pu:-8*l,str:-9*b,ft:-8*l,pb:-5*a,rb:-5*b,qa:-9*h,aw:-9*h,cv:-7*h-5*l,rt:-7*l,pm:-7*b,fm:-6*a,fs:-7*l,sh:-6*a}}
function breath(G,half){const A=G.fit||{};for(const k in A){const F=A[k];F.cap=Math.min(100,F.cap+(half?(100-F.cap)*.45:1.5));F.e=half?F.cap:Math.min(F.cap,F.e+30);F.w=F.w.map(v=>v*(half?.78:.95))}}
return Object.assign(api,{STA,TOU,PARTS,BENCH,FIRST,of,sta,tou,spend,rest,hit,tired,worn,starts,away,effect,breath})})();
if(typeof module!=='undefined')module.exports=Fit;
