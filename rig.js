// Draws a jointed pixel player live from numbers. Same helmet, jersey, colours and light as the key animations (animations-v1/rig.py).
const Rig=(()=>{
const W=72,H=56,GX=36,GY=49,rad=Math.PI/180;
const HEAD=['....WWWWWWW.....','..HHHHWWWWWWH...','.HHLLHHHHWWWWH..','.HLLHHHHHHHWWH..','.HLHHHHHHHHHHHH.','.HHHHHHHKKKKKKK.','.HHHHHHKSSKSSKS.','.HHHKHHKSSKSSKSF','.hHHHHHKSSSSSSSF','.hhHHHHFFFFFFFFF','..hhHHHKSSssSSF.','...hhhhhFFFFFFF.'];
const CAP=['...............','...HHHHHHH.....','..HLLHHHHHH....','..HLHHHHHHHH...','..hHHHHHHHHHHH.','..hSSSSSKhhhhh.','..KSSSSKSSKS...','..KSsSSSSSSSS..','...sSSSSSSSS...','...SSSSssSS....','....sSSSSS.....','...............'];
const TORSO=['.JJJJJJJJJJJJ.','JJJJJJJJJJJJJJ','JJJJJJJJJJJJJJ','.JJJJJJJJJJJJ.','.JJJJJJJJJJJJ.','..JJJJJJJJJJJ.','..JJJJJJJJJJJ.','..jjjjjjjjjjj.','..PPPPPPPPPP..'];
const BALL=['.BBBBBB.','BBwwwwBB','BbbbbbbB','.bbbbbb.'];
const DG={1:'62227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717',0:'75557'};
const C={F:'d5dae0',K:'1a1c2c',C:'2f3347',B:'c0672c',b:'8f4420',w:'fff6dc'};
const TEAM={home:{...C,H:'d9482b',h:'a32f24',L:'f58a5c',W:'fff1d6',J:'d9482b',j:'a32f24',N:'fff1d6',T:'fff1d6',P:'fff1d6',O:'d9482b',S:'c98a5b',s:'a5663f'},
riv:{...C,H:'24507a',h:'183656',L:'4f8fc0',W:'f2b632',J:'2a5d8e',j:'183656',N:'f2b632',T:'f2b632',P:'c9d3dc',O:'24507a',S:'8d5a3b',s:'6b4029'},
tide:{...C,H:'22a3a2',h:'14747a',L:'6fd8d2',W:'ffffff',J:'22a3a2',j:'14747a',N:'ffffff',T:'ffffff',P:'e4f3ef',O:'22a3a2',S:'c98a5b',s:'a5663f'},
comet:{...C,H:'5a3590',h:'3a2066',L:'9468cf',W:'ffb52e',J:'5f3a98',j:'3a2066',N:'ffe08a',T:'ffb52e',P:'f0c060',O:'5a3590',S:'8d5a3b',s:'6b4029'}};
// white shirts on the road, over the club's dark pants
TEAM.homeA={...TEAM.home,J:'f8efdc',j:'d8c6a8',N:'b8301e',T:'d9482b',P:'bf3d28',q:'962c22'};TEAM.rivA={...TEAM.riv,J:'f0f5fb',j:'c0d0e2',N:'24507a',T:'2a5d8e',P:'28527c',q:'1b3b5c'};TEAM.tideA={...TEAM.tide,J:'ffffff',j:'c6dcdc',N:'14747a',T:'1f9796',P:'1f9192',q:'14696e'};TEAM.cometA={...TEAM.comet,J:'f6f1fd',j:'cbbde2',N:'5f3a98',T:'6a3fb0',P:'5f3a98',q:'432878'};
TEAM.ref={...C,H:'23252f',h:'14151d',L:'4a4d5c',W:'c98a5b',J:'f4f1e6',j:'d5d0c0',N:'1d1f29',T:'f4f1e6',P:'20222c',O:'20222c',S:'c98a5b',s:'a5663f',V:'f4f1e6',v:'cfc9b8'};
for(const t in TEAM)for(const k in TEAM[t])TEAM[t][k]=[0,2,4].map(i=>parseInt(TEAM[t][k].slice(i,i+2),16)/255);
const SKIN=[['c98a5b','a5663f'],['8d5a3b','6b4029'],['e0a878','b97d52'],['6f4530','543222']].map(q=>{const f=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);return{S:f(q[0]),s:f(q[1])}});
const rot=(v,a)=>{const c=Math.cos(a*rad),s=Math.sin(a*rad);return[v[0]*c+v[1]*s,-v[0]*s+v[1]*c]},add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const memo={};
function epx(g){const h=g.length,w=g[0].length,at=(y,x)=>g[y]?.[x]??'.',o=[];for(let y=0;y<h;y++){const a=[],b=[];for(let x=0;x<w;x++){const p=g[y][x],A=at(y-1,x),R=at(y,x+1),L=at(y,x-1),D=at(y+1,x);
  a.push(L===A&&L!==D&&A!==R?A:p,A===R&&A!==L&&R!==D?R:p);b.push(D===L&&D!==R&&L!==A?L:p,R===D&&R!==A&&D!==L?D:p)}o.push(a,b)}return o}
// rotate a part on its own grid, so its shape never depends on where it lands; stray edge pixels are trimmed
function turned(key,g,ang){const k=key+ang;if(memo[k])return memo[k];if(!ang)return memo[k]=g;
  const big=memo['u'+key]||(memo['u'+key]=epx(epx(epx(g)))),h=g.length,w=g[0].length,n=2*(Math.ceil(Math.hypot(w,h)/2)+1),o=[];
  for(let y=0;y<n;y++){o.push([]);for(let x=0;x<n;x++){const v=rot([x+.5-n/2,n/2-y-.5],-ang);o[y].push(big[Math.floor((h/2-v[1])*8)]?.[Math.floor((v[0]+w/2)*8)]??'.')}}
  for(let p=0;p<2;p++){const kill=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(o[y][x]!=='.'&&[[0,1],[0,-1],[1,0],[-1,0]].filter(([i,j])=>(o[y+i]?.[x+j]??'.')!=='.').length<2)kill.push([y,x]);for(const[y,x]of kill)o[y][x]='.'}
  return memo[k]=o}
function jersey(num,left,bulk){ // heavier players get extra columns of jersey
  const k='j'+num+left+bulk;if(memo[k])return memo[k];
  const g=TORSO.map(r=>{const m=r[6];return bulk<0?[...r.slice(0,6),...r.slice(6-bulk)]:[...r.slice(0,6),...m.repeat(bulk),...r.slice(6)]});
  return memo[k]=g}
const stripes=bulk=>memo['z'+bulk]||(memo['z'+bulk]=jersey('',0,bulk).map(r=>r.map((c,x)=>c==='J'||c==='j'?(x>>1)%2?'N':c:c)));
function digits(num,left){const g=Array.from({length:5},()=>Array(7).fill('.'));[...num].forEach((c,i)=>[...DG[c]].forEach((r,y)=>{for(let x=0;x<3;x++)if(+r>>(2-x)&1){const X=i*4+x;g[y][left?6-X:X]='N'}}));return g}
const lab=new Array(W*H),shd=new Float32Array(W*H);
function draw(p,team,num,left,night,out,shadow){
  lab.fill('');const T=p.skin?{...TEAM[team],...SKIN[p.skin-1]}:TEAM[team],ref=team==='ref',bulk=p.bulk||0,fat=bulk*.17,sw=bulk*.45;
  const put=(m,s,line=true)=>{if(line)for(const i of m.keys()){for(const q of[i+1,i-1,i+W,i-W])if(q>=0&&q<W*H&&!m.has(q)){lab[q]='K';shd[q]=1}}for(const[i,c]of m)if(i>=0&&i<W*H){lab[i]=c;shd[i]=c==='K'?1:s}};
  const id=(x,y)=>x<1||x>=W-1||y<1||y>=H-1?-9e3:y*W+x;
  const stamp=(g,at,shear,s=1)=>{const m=new Map,h=g.length,w=g[0].length,x0=Math.round(GX+at[0]-w/2),y0=Math.round(GY-at[1]-h/2),k=Math.tan(shear*rad);for(let y=0;y<h;y++){const d=Math.round(-(y-(h-1)/2)*k);for(let x=0;x<w;x++)if(g[y][x]!=='.')m.set(id(x0+x+d,y0+y),g[y][x])}put(m,s);return{x0,y0}};
  const cap=(m,a,b,r0,r1,f)=>{const ax=GX+a[0],ay=GY-a[1],bx=GX+b[0],by=GY-b[1],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1e-6,R=Math.max(r0,r1)+1;
    for(let y=Math.floor(Math.min(ay,by)-R);y<=Math.max(ay,by)+R;y++)for(let x=Math.floor(Math.min(ax,bx)-R);x<=Math.max(ax,bx)+R;x++){const t=Math.max(0,Math.min(1,((x+.5-ax)*dx+(y+.5-ay)*dy)/L));if(Math.hypot(x+.5-ax-t*dx,y+.5-ay-t*dy)<=r0+(r1-r0)*t)m.set(id(x,y),f(t))}};
  const joint=(a,b,l,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-6,k=Math.sqrt(Math.max(0,l*l-d*d/4))*s;return[a[0]+dx/2+dy/d*k,a[1]+dy/2-dx/d*k]};
  const t=p.rot+p.lean,pel=[0,p.ph],B=(v,a=t)=>add(pel,rot(v,a)),tt=((t+180)%360+360)%360-180;
  const leg=(hip,f,s)=>{const h=B([hip,-.5],p.rot),an=[f[0],f[1]],k=joint(h,an,4.7,-1),m=new Map;cap(m,h,k,2.3+fat,2.1+fat,()=>'P');cap(m,k,an,2.1+fat*.6,1.7,q=>q<.35?'P':'O');cap(m,add(an,rot([-.6,-.7],f[2])),add(an,rot([2.9,-.8],f[2])),1.35,1.2,()=>'C');put(m,s)};
  const arm=(sh,h,e,s)=>{const a=B([sh,6.6]),b=B(h),j=joint(a,b,4.6,e),m=new Map;cap(m,a,j,2.6+fat,2.1+fat*.7,q=>ref?(Math.floor(q*5)%2?'N':'J'):q<.72?'J':'T');cap(m,j,b,1.8+fat*.5,1.6,()=>'S');cap(m,b,b,ref?1.7:1.9,ref?1.7:1.9,()=>ref?'S':'W');put(m,s)};
  arm(5.5+sw,p.fh,1,.86);leg(2+sw*.4,p.ff,.86);leg(-2-sw*.4,p.nf,1);
  const js=ref?stripes(bulk):jersey(num,left,bulk),at=B([0,4.5]),w=js[0].length,nx=Math.round((w-7)/2+1.4),dg=digits(num,left);
  if(Math.abs(tt)<=22){const o=stamp(js,at,tt),k=Math.tan(tt*rad),m=new Map,x0=Math.round(GX+at[0]-w/2)+nx+Math.round(.5*k);dg.forEach((q,y)=>q.forEach((c,x)=>{if(c!=='.')m.set(id(x0+x,o.y0+2+y),'N')}));put(m,1,false)}
  else{const k='n'+num+left+bulk,g=memo[k]||(memo[k]=js.map((r,y)=>r.map((c,x)=>(dg[y-2]?.[x-nx]??'.')!=='.'?'N':c)));stamp(turned(k,g,Math.round(tt/5)*5),at,0)}
  let ha=p.rot+p.tilt;ha=Math.abs(ha)<13?0:Math.round(ha/5)*5;
  stamp(turned(ref?p.cap?'cw':'c':'h',ref?CAP.map(r=>[...(p.cap?r.replace(/[HL]/g,'V').replace(/h/g,'v'):r)]):HEAD.map(r=>[...r]),ha),add(B([p.hx,9]),rot([0,6.2],p.rot+p.lean*.4)),0);
  if(p.ball==='n')stamp(turned('b',BALL.map(r=>[...r]),-50),add(B(p.nh),[2,2]),0);else if(p.ball){const q=add(B(p.fh),rot([-2.3,2],t));stamp(turned('b',BALL.map(r=>[...r]),Math.round((t-45)/10)*10),q,0);const m=new Map;cap(m,B([6+sw,.9]),B(p.fh),1.6,1.4,()=>'S');cap(m,B(p.fh),B(p.fh),1.9,1.9,()=>'W');put(m,1)}
  arm(-6-sw,p.nh,1,1);
  // light
  const O=out.data,Q=shadow.data,sol=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&lab[y*W+(left?W-1-x:x)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,s=y*W+(left?W-1-x:x),c=lab[s];if(!c){O[i+3]=Q[i+3]=0;continue}
    const v=y-(GY-31),yy=v>0?v:0,k=night?1.05-.3*yy/31:1.12-.38*(x-GX+9)/20*.6-.2*yy/31,m=night?[1.1,1.08,1.14]:[1.29,1.11,1.06],rim=!sol(x-1,y)||!sol(x,y-1),r2=night&&!sol(x+1,y);
    for(let j=0;j<3;j++){let q=T[c][j]*shd[s]*m[j]*k;if(rim)q=q*.4+(night?[.52,.6,.77]:[.94,.61,.27])[j];else if(r2)q=q*.5+[.5,.4,.25][j];q=1.1*(1-Math.exp(-q*1.5));q=q<0?0:q>1?1:q;O[i+j]=255*(q*.62+q*q*(3-2*q)*.38)}
    O[i+3]=255;Q[i]=16;Q[i+1]=18;Q[i+2]=46;Q[i+3]=255}
}
// a loose ball, outlined, for the page to place: rows of colour or nothing
const BC={B:'#d9793a',b:'#96491f',w:'#fff6dc',K:'#1a1c2c'};
function ball(ang){const g=turned('b',BALL.map(r=>[...r]),(Math.round(ang/15)*15%360+360)%360),h=g.length+2,w=g[0].length+2,at=(y,x)=>g[y-1]?.[x-1]??'.',o=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=at(y,x);if(c!=='.')o.push([x-(w>>1),y-(h>>1),BC[c]]);else if([[0,1],[0,-1],[1,0],[-1,0]].some(([i,j])=>at(y+i,x+j)!=='.'))o.push([x-(w>>1),y-(h>>1),BC.K])}return o}
return{W,H,GX,GY,rot,draw,ball}})();
