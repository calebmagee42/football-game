// The mini season: every club plays the others twice, then the top two meet for the title. Only schedule, table and sums; index.html shows it and plays your games.
// It is one plain object in the saved statistics. games: {w: week 0-5, a, b: clubs, h: the club at home, d: the day, sky: its weather, mine, s: [points a, points b] once it is played}
const Season=(()=>{
const WEEKS=6,shuffle=(L,rnd)=>{for(let i=L.length-1;i>0;i--){const j=rnd()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
// ---------- the calendar ----------
// Day 0 is Sunday, November 7, when week 1 is played. A week's games fall on the Sunday or close to it. It is the league's own calendar and has nothing to do with today's date.
const MON=[['October',31],['November',30],['December',31],['January',31]],DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],FINAL=42;
function date(d){let m=1,n=7+d;while(n>MON[m][1]){n-=MON[m][1];m++}while(n<1){m--;n+=MON[m][1]}const day=DOW[((d%7)+7)%7];return{day,month:MON[m][0],n,short:day.slice(0,3)+', '+MON[m][0].slice(0,3)+' '+n,long:day+', '+MON[m][0]+' '+n}}
// kickoffs: days from the Sunday, part of the day, time on the clock, how often
const KICK=[[0,'midday','1:00 PM',32],[0,'afternoon','4:25 PM',25],[0,'evening','8:20 PM',16],[0,'morning','10:30 AM',6],[-3,'evening','8:15 PM',8],[-1,'afternoon','4:30 PM',7],[1,'evening','8:15 PM',6]];
// what the sky does at each place, like real cities with such homes: the average high on November 7 and on December 19, how often something falls, fog, clouds and the wind in miles an hour.
// 0 a steel town (Pittsburgh), 1 the far north (Minneapolis), 2 a harbor (the coast of Maine), 3 high desert (northern Arizona), 4 the league's own stadium on the plains (Kansas City)
const AIR=[{hi:[54,39],wet:.36,fog:.06,grey:.5,wind:7},{hi:[49,26],wet:.3,fog:.04,grey:.45,wind:8},{hi:[50,36],wet:.35,fog:.15,grey:.35,wind:10},{hi:[56,43],wet:.1,fog:.01,grey:.25,wind:7},{hi:[58,41],wet:.24,fog:.05,grey:.35,wind:9}],DOME=[0,1,0,1,0],HOUR={morning:-11,midday:-2,afternoon:0,evening:-9};
// the weather of one game at a place (-1 is PFL Stadium). Under a roof there is none, and no wind; then w is only what it does outside
function weather(at,d,t,rnd=Math.random){const A=AIR[at<0?4:at],k=Math.max(-.6,Math.min(1.5,d/42)),fog=A.fog*(t==='morning'||t==='evening'?1.6:.4),q=rnd(),f0=A.hi[0]+(A.hi[1]-A.hi[0])*k+HOUR[t]+(rnd()+rnd()+rnd()-1.5)*13,falls=q<A.wet,w=falls?f0-3<=34?'snowy':'rainy':q<A.wet+fog?'foggy':rnd()<A.grey?'cloudy':'sunny';
  let f=f0+({sunny:3,cloudy:-1,rainy:-3,foggy:-3,snowy:-3}[w]);if(w==='snowy')f=Math.min(33,f);if(w==='rainy')f=Math.max(35,f);const inn=DOME[at<0?4:at];return{t,w,f:Math.round(f),at,in:inn,mph:inn?0:Math.round(w==='foggy'?rnd()*4:(rnd()+rnd())*A.wind*(falls?1.15:1)*10)/10,dir:rnd()*6.283}}
function slot(d,rnd){let v=rnd()*100,i=0;while(i<KICK.length-1&&(v-=KICK[i][3])>=0)i++;const[o,t,at]=KICK[i];return{d:d+o,t,at}}
// gives every game its home, day, hour and weather. Seasons saved before there was a calendar get theirs here too
function dress(s,rnd=Math.random){const first={};for(const g of s.games){const k=Math.min(g.a,g.b)+'-'+Math.max(g.a,g.b);if(g.h===undefined)g.h=first[k]===undefined?(rnd()<.5?g.a:g.b):first[k]===g.a?g.b:g.a;first[k]=first[k]??g.h;if(!g.sky){const o=slot(g.w*7,rnd);g.d=o.d;g.at=o.at;g.sky=weather(g.h,o.d,o.t,rnd)}}
  const f=s.final;if(f&&!f.sky){f.h=rnd()<.5?f.a:f.b;f.d=FINAL;f.at='6:30 PM';f.sky=weather(-1,FINAL,'evening',rnd)}return s}
function fresh(side,rnd=Math.random){const o=[0,1,2,3].filter(k=>k!==side),one=shuffle([...o],rnd);let two;do two=shuffle([...o],rnd);while(two[0]===one[2]);       // nobody twice in a row
  const games=[];[...one,...two].forEach((k,w)=>{const[x,y]=o.filter(q=>q!==k);games.push({w,a:side,b:k,mine:1},{w,a:w<3?x:y,b:w<3?y:x})});return dress({id:Date.now(),side,week:0,games,tot:{},used:{},final:null,done:0},rnd)}
const score=(g,k)=>g.a===k?[g.s[0],g.s[1]]:[g.s[1],g.s[0]];
// wins, losses, ties, points for and against, from these games only
function row(games,k){const r={k,w:0,l:0,t:0,pf:0,pa:0,form:[]};for(const g of games)if(g.s&&(g.a===k||g.b===k)){const[x,y]=score(g,k);r.pf+=x;r.pa+=y;x>y?r.w++:x<y?r.l++:r.t++;r.form.push(x>y?'W':x<y?'L':'T')}r.pts=r.w+r.t/2;return r}
// level on wins: the games between the level clubs, then points difference, then points scored
function table(s){const R=[0,1,2,3].map(k=>row(s.games,k)),h=r=>{const L=R.filter(q=>q.pts-q.l===r.pts-r.l).map(q=>q.k),m=row(s.games.filter(g=>L.includes(g.a)&&L.includes(g.b)),r.k);return m.pts-(m.w+m.l+m.t)/2};for(const r of R)r.h=h(r);
  return R.sort((a,b)=>(b.pts-b.l)-(a.pts-a.l)||b.h-a.h||b.pf-b.pa-a.pf+a.pa||b.pf-a.pf||a.k-b.k)}
// 'in' or 'out' of the title game whatever happens, 'win' if a win this week settles it. Clubs that could still end level count as not settled
function fate(s,k){const left=s.games.filter(g=>!g.s);if(!left.length)return table(s).slice(0,2).some(r=>r.k===k)?'in':'out';if(left.length>6)return'';const base=[0,1,2,3].map(q=>{const r=row(s.games,q);return r.pts});let sure=1,hope=0,win=1;
  for(let m=0;m<1<<left.length;m++){const p=[...base];left.forEach((g,i)=>p[m>>i&1?g.a:g.b]++);const o=p.filter((v,q)=>q!==k),ok=o.filter(v=>v>=p[k]).length<2;if(!ok)sure=0;if(o.filter(v=>v>p[k]).length<2)hope=1;const i=left.findIndex(g=>g.w===s.week&&(g.a===k||g.b===k));if(i<0||((m>>i&1)===(left[i].a===k?1:0)&&!ok))win=0}
  return sure?'in':!hope?'out':win?'win':''}
// what the race would look like if club a beat club b (or lost, or tied) this week; and whether losing this week ends a club's season
const after=(s,a,b,x,y)=>({...s,week:s.week+1,games:s.games.map(g=>g.w===s.week&&!g.s&&(g.a===a&&g.b===b||g.a===b&&g.b===a)?{...g,s:g.a===a?[x,y]:[y,x]}:g)});
const brink=(s,k)=>{const g=s.games.find(g=>g.w===s.week&&!g.s&&(g.a===k||g.b===k));return!!g&&fate(s,k)!=='out'&&fate(after(s,k,g.a===k?g.b:g.a,0,1),k)==='out'};
// the season as it stood before the last week was played
const before=s=>({...s,final:null,week:s.week-1,games:s.games.map(g=>g.w===s.week-1?{...g,s:undefined}:g)});
const mine=s=>s.final?s.final.mine?s.final:null:s.games.find(g=>g.mine&&g.w===s.week),other=s=>s.games.find(g=>!g.mine&&g.w===s.week);
// the men's lines, added up over the season, keyed club:slot. swap says which club was team 0 and which team 1
function add(s,p,clubs){const K=['att','cmp','paY','paTD','int','ru','ruY','ruTD','rec','reY','reTD','tk','sk','pick','pbu','retTD','defTD','ret','retY','fg','fgA','xp','xpA','blk'];for(const k in p){const L=s.tot[clubs[+k[0]]+k.slice(1)]||(s.tot[clubs[+k[0]]+k.slice(1)]={});for(const f of K)if(p[k][f])L[f]=(L[f]||0)+p[k][f]}}
// a game you are not in: one of the real computer games between these two clubs, never the same one twice in a season
function sim(s,g,title,rnd=Math.random){const x=Math.min(g.a,g.b),y=Math.max(g.a,g.b),key=x+'-'+y,U=s.used[key]||(s.used[key]=[]),L=RESULTS[key].map((r,i)=>i).filter(i=>!U.includes(i)&&(!title||RESULTS[key][i].s[0]!==RESULTS[key][i].s[1])),i=L[rnd()*L.length|0],r=RESULTS[key][i];U.push(i);g.s=g.a===x?[...r.s]:[r.s[1],r.s[0]];add(s,r.p,[x,y]);return{p:r.p,clubs:[x,y]}}
// your game is over: points for you and for them, and the men's lines. The rest of the week is played too, and after week 6 the title game is set
function played(s,a,b,p,rnd=Math.random){const g=mine(s);if(!g||g.s||s.done)return;g.s=[a,b];add(s,p,[g.a,g.b]);if(s.final){s.done=1;return}
  sim(s,other(s),0,rnd);s.week++;if(s.week>=WEEKS){const[x,y]=table(s).map(r=>r.k),m=x===s.side||y===s.side;s.final=m?{a:s.side,b:x===s.side?y:x,mine:1}:{a:x,b:y};dress(s,rnd)}}
const champ=s=>s.done?s.final.s[0]>s.final.s[1]?s.final.a:s.final.b:-1;
const met=(s,a,b)=>s.games.filter(g=>g.s&&(g.a===a&&g.b===b||g.a===b&&g.b===a)).map(g=>score(g,a));
return{date,weather,dress,slot,after,brink,before,WEEKS,fresh,row,table,fate,mine,other,add,sim,played,champ,met,score}})();
if(typeof module!=='undefined')module.exports=Season;
