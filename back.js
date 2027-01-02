// Players seen from behind (or facing us), drawn with the same recipe as rig.js: small hand-made pixel parts, one-pixel dark outline,
// two-tone cloth, warm rim light from the top left. Parts are resized on their own grid (pixel-art scaling, never smoothing),
// so a man far away is a smaller pixel man, not a blurred one.
const Back=(()=>{
const W=132,H=132,GX=66,GY=104;
const REAR=['.....HWWWH.....','...HHHWWWHHH...','..HLLHWWWHHHH..','.HLLHHWWWHHHHH.','.HLHHHWWWHHHHH.','.HHHHHWWWHHHHH.','.HHHHHWWWHHHHh.','.HHHHHWWWHHHHh.','.hHHHHWWWHHHhh.','..hHHHWWWHHhh..','..hhhhhhhhhhh..','....sSSSSSs....'];
const FACE=['....HHWWWHH....','..HHHHWWWHHHH..','.HHLLHWWWHHHHH.','.HLLHHWWWHHHHH.','.HLHHHWWWHHHHh.','.HHKKKKKKKKKHh.','.HHKSSKSKSSKHh.','.hHKSSKSKSSKhh.','.hHFFFFFFFFFhh.','..hFSSsssSSFh..','...FFFFFFFFF...','....hFFFFFh....'];
const CREAR=['...............','....HHHHHHH....','..HHLLHHHHHHH..','..HLLHHHHHHHH..','..HLHHHHHHHHh..','..hHHHHHHHHhh..','..KKhhhhhhhKK..','..KKKSSSSSKKK..','...KSSSSSSSK...','...sSSSSSSSs...','....sSSSSSs....','...............'];
const CFACE=['...............','....HHHHHHH....','..HHLLHHHHHHH..','..HLLHHHHHHHH..','..HHHHHHHHHHh..','.hhhhhhhhhhhhh.','..KSSKSSSKSSK..','..KSSKSSSKSSK..','..sSSSSSSSSSs..','...SSSsssSSS...','....sSSSSSs....','...............'];
const TORSO=['..JJJJJJJJJJJJ..','.JJJJJJJJJJJJJJ.','JJJJJJJJJJJJJJJJ','JJJJJJJJJJJJJJJJ','.JJJJJJJJJJJJJJ.','..JJJJJJJJJJJJ..','..JJJJJJJJJJJJ..','..jjjjjjjjjjjj..','..PPPPPPPPPPPP..'];
const SEAT=['..PPPPPPPP..','.PPPPPPPPPP.','PPPPPqqPPPPP','PPPPPqqPPPPP','.PPPPqqPPPP.','..PPP..PPP..'];
const DG={1:'62227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717',0:'75557'};
const c_=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),X={F:'d5dae0',K:'1a1c2c',C:'2f3347',B:'c0672c',b:'8f4420',w:'fff6dc'};
const T0={home:{H:'d9482b',h:'a32f24',L:'f58a5c',W:'fff1d6',J:'d9482b',j:'a32f24',N:'fff1d6',T:'fff1d6',P:'fff1d6',q:'cdb99c',O:'d9482b'},riv:{H:'24507a',h:'183656',L:'4f8fc0',W:'f2b632',J:'2a5d8e',j:'183656',N:'f2b632',T:'f2b632',P:'c9d3dc',q:'8f9cac',O:'24507a'},
tide:{H:'22a3a2',h:'14747a',L:'6fd8d2',W:'ffffff',J:'22a3a2',j:'14747a',N:'ffffff',T:'ffffff',P:'e4f3ef',q:'a9c9c6',O:'22a3a2'},comet:{H:'5a3590',h:'3a2066',L:'9468cf',W:'ffb52e',J:'5f3a98',j:'3a2066',N:'ffe08a',T:'ffb52e',P:'f0c060',q:'b8862e',O:'5a3590'},
ref:{H:'f4f1e6',h:'cfc9b8',L:'ffffff',W:'c98a5b',J:'f4f1e6',j:'d5d0c0',N:'1d1f29',T:'f4f1e6',P:'2c2f3c',q:'1b1d27',O:'20222c'}};
// white shirts on the road, over the club's dark pants
T0.homeA={...T0.home,J:'f8efdc',j:'d8c6a8',N:'b8301e',T:'d9482b',P:'bf3d28',q:'962c22'};T0.rivA={...T0.riv,J:'f0f5fb',j:'c0d0e2',N:'24507a',T:'2a5d8e',P:'28527c',q:'1b3b5c'};T0.tideA={...T0.tide,J:'ffffff',j:'c6dcdc',N:'14747a',T:'1f9796',P:'1f9192',q:'14696e'};T0.cometA={...T0.comet,J:'f6f1fd',j:'cbbde2',N:'5f3a98',T:'6a3fb0',P:'5f3a98',q:'432878'};
const TEAM={};for(const t in T0){TEAM[t]={};for(const k in{...X,...T0[t]})TEAM[t][k]=c_({...X,...T0[t]}[k])}
const SKIN=[['c98a5b','a5663f'],['8d5a3b','6b4029'],['e0a878','b97d52'],['6f4530','543222']].map(q=>({S:c_(q[0]),s:c_(q[1])}));
const memo={};
function epx(g){const h=g.length,w=g[0].length,at=(y,x)=>g[y]?.[x]??'.',o=[];for(let y=0;y<h;y++){const a=[],b=[];for(let x=0;x<w;x++){const p=g[y][x],A=at(y-1,x),R=at(y,x+1),L=at(y,x-1),D=at(y+1,x);
  a.push(L===A&&L!==D&&A!==R?A:p,A===R&&A!==L&&R!==D?R:p);b.push(D===L&&D!==R&&L!==A?L:p,R===D&&R!==A&&D!==L?D:p)}o.push(a,b)}return o}
// a part at any size and tilt: grown eight times by pixel-art rules, then read back on the grid of the screen
function part(key,g,sx,sy,deg){const k=key+'|'+sx+'|'+sy+'|'+deg;if(memo[k])return memo[k];const h=g.length,w=g[0].length;if(sx===1&&sy===1&&!deg)return memo[k]=g.map(r=>[...r]);
  const big=memo['u'+key]||(memo['u'+key]=epx(epx(epx(g.map(r=>[...r]))))),a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let nw=Math.max(1,Math.round(w*sx)),nh=Math.max(1,Math.round(h*sy));if(deg)nw=nh=2*Math.ceil(Math.hypot(nw,nh)/2);
  const o=[];for(let y=0;y<nh;y++){o.push([]);for(let x=0;x<nw;x++){const u=x+.5-nw/2,v=y+.5-nh/2,U=(deg?u*c+v*s:u)*(deg?1/sx:w/nw)+w/2,V=(deg?-u*s+v*c:v)*(deg?1/sy:h/nh)+h/2;o[y].push(big[Math.floor(V*8)]?.[Math.floor(U*8)]??'.')}}return memo[k]=o}
const withNum=(num,ref)=>memo['t'+num+ref]||(memo['t'+num+ref]=(()=>{const g=TORSO.map(r=>[...r]);if(ref){g.forEach(r=>r.forEach((c,x)=>{if(c==='J'||c==='j')r[x]=(x>>1)%2?'N':c}));return g}
  const n=num.length,w=n*4-1,x0=Math.round(8-w/2);[...num].forEach((c,i)=>[...DG[c]].forEach((r,y)=>{for(let x=0;x<3;x++)if(+r>>(2-x)&1)g[y+2][x0+i*4+x]='N'}));return g})());
const lab=new Array(W*H),shd=new Float32Array(W*H),TILT=.34;      // how far a step upfield lifts a point on screen
// pose, in the rig's own small units: pel [across, up, ahead], chest and head offsets, feet and hands as [across, up, ahead]; ahead is away from the man's back
function draw(p,o,out,shadow){
  lab.fill('');const s=o.s,T={...TEAM[o.team],...SKIN[(o.skin||1)-1]},ref=o.team==='ref',front=o.front?-1:1,fat=(o.bulk||0)*.22;
  const pr=v=>[GX+v[0]*s,GY-(v[1]+v[2]*TILT*front)*s];
  const put=(m,k)=>{for(const i of m.keys())for(const q of[i+1,i-1,i+W,i-W])if(q>=0&&q<W*H&&!m.has(q)){lab[q]='K';shd[q]=1}for(const[i,c]of m)if(i>=0&&i<W*H){lab[i]=c;shd[i]=c==='K'?1:k}};
  const id=(x,y)=>x<1||x>=W-1||y<1||y>=H-1?-9e3:y*W+x,stamp=(g,at,k=1)=>{const m=new Map,h=g.length,w=g[0].length,x0=Math.round(at[0]-w/2),y0=Math.round(at[1]-h/2);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]!=='.')m.set(id(x0+x,y0+y),g[y][x]);put(m,k)};
  const cap=(m,a,b,r0,r1,f)=>{const[ax,ay]=a,[bx,by]=b,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1e-6;r0=Math.max(.72,r0*s);r1=Math.max(.72,r1*s);const R=Math.max(r0,r1)+1;
    for(let y=Math.floor(Math.min(ay,by)-R);y<=Math.max(ay,by)+R;y++)for(let x=Math.floor(Math.min(ax,bx)-R);x<=Math.max(ax,bx)+R;x++){const t=Math.max(0,Math.min(1,((x+.5-ax)*dx+(y+.5-ay)*dy)/L));if(Math.hypot(x+.5-ax-t*dx,y+.5-ay-t*dy)<=r0+(r1-r0)*t)m.set(id(x,y),f(t))}};
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mid=(a,b,l,out_)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(...d),k=Math.sqrt(Math.max(0,l*l-n*n/4));return[a[0]+d[0]/2+out_[0]*k,a[1]+d[1]/2+out_[1]*k,a[2]+d[2]/2+out_[2]*k]};
  const pel=p.pel,ch=add(pel,p.chest),hd=add(ch,p.head),parts=[];
  for(const i of[0,1]){const e=i?1:-1,f=p.feet[i],h=add(pel,[e*2.7,-.4,0]),k=mid(h,f,4.9,p.knee?p.knee[i]:[e*.35,.1,.9]);
    parts.push([(h[2]+f[2])/2+(f[2]>3?2:0),()=>{const m=new Map,toe=add(f,[e*.4,-.3,1.6]);cap(m,pr(h),pr(k),2.7+fat,2.3+fat,()=>'P');cap(m,pr(k),pr(f),2.2+fat*.6,1.8,q=>q<.3?'P':'O');cap(m,pr(f),pr(toe),1.8,1.5,()=>'C');put(m,f[2]>4?.82:1)}]);
    const sh=add(ch,[e*(6.7+fat),2,0]),H_=p.hands[i],hw=p.loose?H_:H_,el=mid(sh,hw,4.7,p.elbow?p.elbow[i]:[e*.8,-.5,-.3]);
    parts.push([(sh[2]+hw[2])/2+(hw[2]>3?1.5:hw[2]<-1?-6:0)-.4,()=>{const m=new Map;cap(m,pr(sh),pr(el),2.6+fat,2.1+fat*.6,q=>ref?(Math.floor(q*5)%2?'N':'J'):q<.75?'J':'T');cap(m,pr(el),pr(hw),1.9+fat*.4,1.7,()=>'S');put(m,i?.9:1);const g=new Map;cap(g,pr(hw),pr(hw),1.9,1.9,()=>ref?'S':'W');put(g,1)}])}
  const sq=p.squash||1,deg=Math.round((p.roll||0)/4)*4,q=v=>Math.round(v*50)/50;
  parts.push([ch[2]*.5+pel[2]*.5,()=>stamp(part('t'+o.num+ref,withNum(o.num||'',ref),q(s*(1+fat*.07)),q(s*sq),deg),pr(add(ch,[0,-.2,0])))]);
  if(p.seat&&!o.front)parts.push([pel[2]-3,()=>stamp(part('seat',SEAT,q(s*(1+fat*.07)),q(s),0),pr(add(pel,[0,.6,0])))]);
  parts.push([hd[2]+(p.duck&&!o.front?4:p.duck?-4:-.5),()=>{const f=!!o.front,g=ref?(f?CFACE:CREAR):f?FACE:REAR;stamp(part((ref?'c':'h')+f,g,q(s),q(s),Math.round((p.nod||0)/4)*4),pr(hd))}]);
  parts.sort((a,b)=>(b[0]-a[0])*front);for(const f of parts)f[1]();
  const O=out.data,Q=shadow&&shadow.data,sol=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&lab[y*W+x],night=o.night,tall=31*s;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=y*W+x,i=n*4,c=lab[n];if(!c){O[i+3]=0;if(Q)Q[i+3]=0;continue}
    const v=(y-(GY-tall))/tall,yy=v>0?v:0,k=night?1.05-.3*yy:1.12-.23*((x-GX)/s+9)/20-.2*yy,m=night?[1.1,1.08,1.14]:[1.29,1.11,1.06],rim=!sol(x-1,y)||!sol(x,y-1),r2=night&&!sol(x+1,y);
    for(let j=0;j<3;j++){let z=T[c][j]*shd[n]*m[j]*k;if(rim)z=z*.4+(night?[.52,.6,.77]:[.94,.61,.27])[j];else if(r2)z=z*.5+[.5,.4,.25][j];z=1.1*(1-Math.exp(-z*1.5));z=z<0?0:z>1?1:z;O[i+j]=255*(z*.62+z*z*(3-2*z)*.38)}
    O[i+3]=255;if(Q){Q[i]=16;Q[i+1]=18;Q[i+2]=46;Q[i+3]=255}}}
// ---------- poses, blended from where the body is in its motion ----------
const mix=(a,b,t)=>a.map((v,i)=>Array.isArray(v)?mix(v,b[i],t):v+(b[i]-v)*t),L=(a,b,t)=>{const o={...(t<.5?a:b)};for(const k of['pel','chest','head','feet','hands'])o[k]=mix(a[k],b[k],t);for(const k of['roll','nod'])o[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*t;o.squash=(a.squash||1)+((b.squash||1)-(a.squash||1))*t;return o};
const P={
 stand:{pel:[0,8.6,0],chest:[0,4.6,0],head:[0,9.2,.3],feet:[[-3.2,1.4,0],[3.2,1.4,0]],hands:[[-9,6.6,.5],[9,6.6,.5]]},
 ready:{pel:[0,7.6,0],chest:[0,4.2,1.5],head:[0,8.6,1.6],feet:[[-4.3,1.4,0],[4.3,1.4,0]],hands:[[-7,7,3.5],[7,7,3.5]]},
 set:{pel:[0,8,0],chest:[0,1.6,5],head:[0,4.6,4.4],feet:[[-4.6,1.4,-1],[4.6,1.4,-3]],hands:[[-7,5.6,6],[5,1.4,10]],squash:.86,seat:1,duck:1},
 push:{pel:[0,8,0],chest:[0,3.6,3],head:[0,7.4,3],feet:[[-4.6,1.4,2],[4.6,1.4,-3]],hands:[[-6,13,9],[6,13,9]]},
 kneel:{pel:[2,4.4,0],chest:[-.6,3.9,1.4],head:[-1.6,8.4,1],feet:[[-3.2,1.4,2],[6,1.4,-3]],hands:[[-9.4,8.4,1.6],[-6,3.4,1.6]],roll:-10,nod:-8,knee:[[-.8,.6,.4],[.7,-.4,.8]]},
 cheer:{pel:[0,8.8,0],chest:[0,4.6,0],head:[0,9.2,-.2],feet:[[-4,1.4,0],[4,1.4,0]],hands:[[-7.6,27,0],[7.6,27,0]],elbow:[[-1,.2,0],[1,.2,0]]},
 slump:{pel:[0,8,0],chest:[0,4.2,.6],head:[0,8,1.6],feet:[[-3.4,1.4,0],[3.4,1.4,0]],hands:[[-7.6,21,1],[7.6,21,1]],elbow:[[-1,.1,-.2],[1,.1,-.2]]},
 good:{pel:[0,8.8,0],chest:[0,4.6,0],head:[0,9.2,0],feet:[[-3,1.4,0],[3,1.4,0]],hands:[[-6.4,29,0],[6.4,29,0]],elbow:[[-.6,0,0],[.6,0,0]]},
 wave:{pel:[0,8.6,0],chest:[0,4.6,0],head:[0,9.2,0],feet:[[-3,1.4,0],[3,1.4,0]],hands:[[4,9,-4],[-4,7,-4]]},
 // the kick: last step, plant with the leg cocked, through the ball, high finish with the opposite arm across
 step:{pel:[-1,8.4,-1],chest:[0,4.5,1.6],head:[0,9,1],feet:[[-3,1.6,4],[4,4.6,-7]],hands:[[-10,10,4],[9,8,-4]],roll:-3},
 cock:{pel:[-2,7.8,-.5],chest:[-.6,4.5,.4],head:[-.2,9,.8],feet:[[-3.6,1.4,2],[5.4,7.4,-8]],hands:[[-14,16,2],[10,9,-3]],roll:-8},
 hit:{pel:[-1.6,8.2,.4],chest:[-.6,4.4,-.4],head:[0,8.8,1.6],feet:[[-3.6,1.4,0],[2.6,2,4]],hands:[[-13,14,2],[10,12,-3]],roll:-7},
 through:{pel:[-1,9.4,.8],chest:[-.4,4.6,-1],head:[.2,9,.8],feet:[[-3.2,2,-.6],[1.2,14,11]],hands:[[-9,15,6],[11,13,-3]],roll:4},
 drop:{pel:[0,8,0],chest:[0,4.4,1.4],head:[0,8.6,1.4],feet:[[-3.4,1.4,2],[3.4,1.4,-1]],hands:[[-4,9.6,6],[4,9.6,6]]}};
const run=(ph,lean=2)=>{const a=ph/8*Math.PI*2,s=Math.sin(a),c=Math.cos(a),up=v=>Math.max(0,v);return{pel:[s*.4,8.2+Math.abs(c)*.9,0],chest:[0,4.4,lean],head:[0,8.8,1.2],feet:[[-2.8,1.5+up(c)*5,s*6.4],[2.8,1.5+up(-c)*5,-s*6.4]],hands:[[-7.6,9.4-s*1.6,-s*5+1],[7.6,9.4+s*1.6,s*5+1]],roll:s*2.5}};
return{W,H,GX,GY,draw,P,run,mix:L}})();
