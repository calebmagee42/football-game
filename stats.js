// The book: what every player and team did in one game. It only counts and sums; index.html tells it what happened.
// Kept as plain numbers on the game itself, so it is saved and resumed along with it. Teams are 0 (you) and 1 (the computer); players are keyed by team and roster number.
const Box=(()=>{
const TEAM=()=>({plays:0,first:0,third:0,thirdOk:0,to:0,pen:0,penY:0,top:0,punts:0});
const fresh=()=>({q:[[0,0,0,0,0],[0,0,0,0,0]],t:[TEAM(),TEAM()],p:{}});
// add({...}) to a man's line
function add(B,team,num,o){const k=team+':'+num,L=B.p[k]||(B.p[k]={});for(const f in o)L[f]=(L[f]||0)+o[f]}
const men=(B,team)=>Object.keys(B.p).filter(k=>+k[0]===team).map(k=>({num:k.slice(2),s:B.p[k]}));
const sum=(B,team,f)=>men(B,team).reduce((a,m)=>a+(m.s[f]||0),0);
function totals(B,team){const S=f=>sum(B,team,f),o={...B.t[team],passY:S('paY')-S('lostY'),rushY:S('ruY'),cmp:S('cmp'),att:S('att'),car:S('ru'),sacked:S('sacked'),sacks:S('sk'),tk:S('tk')};o.yards=o.passY+o.rushY;return o}
const clock=s=>{s=Math.round(s);return(s/60|0)+':'+String(s%60).padStart(2,'0')},per=(a,b)=>b?a/b:0;
// one row for each thing worth comparing: name, what to print for each team, and the two sizes for the bar. less: the smaller number is the better one
function compare(B){const T=[totals(B,0),totals(B,1)],r=(n,say,size,less)=>({n,say:T.map(say),size:T.map(size||say),less:!!less});
  return[r('Total yards',t=>t.yards),r('Passing yards',t=>t.passY),r('Rushing yards',t=>t.rushY),r('Yards per play',t=>per(t.yards,t.plays).toFixed(1),t=>per(t.yards,t.plays)),r('First downs',t=>t.first),
    r('Third downs',t=>t.thirdOk+' of '+t.third,t=>per(t.thirdOk,t.third)),r('Sacks',t=>t.sacks),r('Turnovers',t=>t.to,0,1),r('Penalties',t=>t.pen+', '+t.penY+' yd',t=>t.penY,1),{...r('Missed calls',t=>t.miss||0),even:1},r('Time with the ball',t=>clock(t.top),t=>t.top)]}
const n_=(n,w)=>n+' '+w+(n===1?'':'s');
// the lines worth reading for one team: everyone who threw, and the best of the rest
function leaders(B,team){const M=men(B,team),best=(f,by,n)=>M.filter(m=>m.s[f]).sort((a,b)=>(b.s[by]||0)-(a.s[by]||0)||b.s[f]-a.s[f]).slice(0,n),x=(v,w)=>v?', '+v+' '+w:'',L=[];
  const put=(name,A,f)=>{if(A.length)L.push({name,rows:A.map(m=>({num:m.num,line:f(m.s)}))})};
  put('Passing',best('att','att',2),s=>(s.cmp||0)+' of '+s.att+', '+(s.paY||0)+' yd'+x(s.paTD,'TD')+x(s.int,'INT'));
  put('Rushing',best('ru','ruY',2),s=>s.ru+' for '+(s.ruY||0)+' yd'+x(s.ruTD,'TD'));
  put('Receiving',best('rec','reY',3),s=>s.rec+' for '+(s.reY||0)+' yd'+x(s.reTD,'TD'));
  put('Defense',M.map(m=>({...m,w:(m.s.tk||0)+2*(m.s.sk||0)+4*(m.s.pick||0)+(m.s.pbu||0)+5*(m.s.blk||0)})).filter(m=>m.w).sort((a,b)=>b.w-a.w).slice(0,3),s=>[s.tk&&n_(s.tk,'tackle'),s.sk&&n_(s.sk,'sack'),s.pick&&s.pick+' INT',s.pbu&&s.pbu+' broken up',s.blk&&n_(s.blk,'blocked kick')].filter(Boolean).join(', '));
  put('Kicking',best('ka','ka',1),s=>[s.fgA?'FG '+(s.fg||0)+' of '+s.fgA:'',s.xpA?'XP '+(s.xp||0)+' of '+s.xpA:''].filter(Boolean).join(', '));
  put('Returns',best('ret','retY',1),s=>s.ret+' for '+(s.retY||0)+' yd'+x(s.retTD,'TD'));
  return L}
// the man of the half for one team: what he did, weighed, and up to three numbers worth putting on a card
function star(B,team){const v=s=>(s.paY||0)*.045+(s.paTD||0)*5-(s.int||0)*3+((s.ruY||0)+(s.reY||0))*.1+(s.rec||0)*.3+((s.ruTD||0)+(s.reTD||0))*6+(s.tk||0)*.75+(s.sk||0)*3.2+(s.pick||0)*6+(s.pbu||0)*1.3+(s.retY||0)*.05+(s.retTD||0)*7+(s.fg||0)*2.4+(s.blk||0)*6;
  const m=men(B,team).map(m=>({...m,v:v(m.s)})).filter(m=>m.v>0).sort((a,b)=>b.v-a.v)[0];if(!m)return null;const s=m.s,o=(w,n,say,one)=>({w,n,say:n===1&&one||say}),L=[];
  if(s.att)L.push(o(9,(s.cmp||0)+'/'+s.att,'passes'),o(10,s.paY||0,'passing yards','passing yard'));if(s.paTD)L.push(o(11,s.paTD,s.ruTD||s.reTD?'passing TD':'touchdowns',s.ruTD||s.reTD?'passing TD':'touchdown'));
  if(s.ruTD||s.reTD||s.retTD)L.push(o(12,(s.ruTD||0)+(s.reTD||0)+(s.retTD||0),'touchdowns','touchdown'));
  if(s.reY>0)L.push(o(7+s.reY/50,s.reY,'receiving yards','receiving yard'));if(s.rec)L.push(o(4,s.rec,'catches','catch'));if(s.ruY>0)L.push(o(7+s.ruY/50,s.ruY,'rushing yards','rushing yard'));if(s.ru>1)L.push(o(3,s.ru,'carries'));
  if(s.blk)L.push(o(12.5,s.blk,'blocked kicks','blocked kick'));if(s.pick)L.push(o(13,s.pick,'interceptions','interception'));if(s.sk)L.push(o(10.5,s.sk,'sacks','sack'));if(s.tk)L.push(o(6,s.tk,'tackles','tackle'));if(s.pbu)L.push(o(5,s.pbu,'passes broken up','pass broken up'));if(s.retY>0)L.push(o(5+s.retY/40,s.retY,'return yards','return yard'));if(s.fg)L.push(o(8,s.fg,'field goals','field goal'));
  const A=L.sort((a,b)=>b.w-a.w).filter((n,i)=>!i||!/(receiving|rushing|return) yard/.test(n.say)||n.n>9);return{num:m.num,v:m.v,nums:A.slice(0,3)}}
return{fresh,add,men,sum,totals,compare,leaders,clock,star}})();
if(typeof module!=='undefined')module.exports=Box;
