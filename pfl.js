// The PFL broadcast: every picture of the show, painted on one coarse grid (three game units to a pixel).
// Nothing here knows the rules of the game. index.html decides what is shown and when (section "the broadcast").
const Pfl=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,P=3;
// the clubs in order: Embers, Northmen, Tides, Comets. Letter of their drawings, banner, shirt, and five colors of paper
const ID='ENTC',BAN=['#8a3020','#24507a','#12646e','#4a2c7a'],SHIRT=['#d9482b','#4f8fc0','#36b3b0','#a06fe0'],PAPER=[['#d9482b','#f58a5c','#fff1d6','#ffd9bd','#a32f24'],['#4f8fc0','#2a5d8e','#f2b632','#ffe08a','#bfe6ff'],['#36b3b0','#1f8088','#d8f2ee','#ffffff','#8fe0da'],['#a06fe0','#5f3a98','#ffb52e','#ffe08a','#e0603a']];
const TIMES=['morning','midday','afternoon','evening'],SKIES=['sunny','cloudy','rainy','foggy','snowy'];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},lo=mk(1,1),w=lo.getContext('2d'),tmp=mk(80,104),o=tmp.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>1-(1-clamp(u,0,1))**3,rnd=i=>{const n=Math.sin(i*127.1+11.7)*43758.5453;return n-Math.floor(n)},PI=Math.PI;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,k)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const box=(q,x,y,a,b,k)=>{q.fillStyle=k;q.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
const disc=(q,cx,cy,rx,ry,k)=>{q.fillStyle=k;for(let y=Math.ceil(-ry);y<=ry;y++){const s=Math.round(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));q.fillRect(Math.round(cx)-s,Math.round(cy)+y,2*s+1,1)}};
let sheet=null;const im=new Image(),ready=new Promise(ok=>{im.onload=()=>{sheet=im;ok()};im.onerror=ok});im.src='cast.png';
// one drawing from the picture sheet; dark is how much of the light is still off
function put(q,name,i,x,y,{dark=0,tint='8,10,28',k=1}={}){if(!sheet)return;const[t,W,H]=CAST[name];x=Math.round(x);y=Math.round(y);if(!dark){q.drawImage(sheet,i*W,t,W,H,x,y,W*k,H*k);return}
  if(tmp.width<W||tmp.height<H){tmp.width=Math.max(tmp.width,W);tmp.height=Math.max(tmp.height,H)}o.globalCompositeOperation='source-over';o.clearRect(0,0,tmp.width,tmp.height);o.drawImage(sheet,i*W,t,W,H,0,0,W,H);o.globalCompositeOperation='source-atop';o.fillStyle=`rgba(${tint},${dark})`;o.fillRect(0,0,W,H);q.imageSmoothingEnabled=false;q.drawImage(tmp,0,0,W,H,x,y,W*k,H*k)}
function canvas(name,i=0){const[t,W,H]=CAST[name],c=mk(W,H);c.setAttribute('aria-hidden','true');ready.then(()=>{if(sheet)c.getContext('2d').drawImage(sheet,i*W,t,W,H,0,0,W,H)});return c}
// pictures that do not change are painted once; the last few are kept
const kept=new Map(),still=(key,W,H,f)=>{let c=kept.get(key);if(!c){if(kept.size>14)kept.delete(kept.keys().next().value);c=mk(W,H);f(c.getContext('2d'));kept.set(key,c)}return c};
const glow=(x,y,r,col,a)=>{const q=w.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);w.fillStyle=q;w.fillRect(x-r,y-r,2*r,2*r)};
// ---------- sky and weather ----------
const DAY={morning:['#5b86c4','#86a6d2','#b9bfd8','#f0c4b4','#ffdcae'],midday:['#2f7cc8','#4a94d8','#6bace4','#93c6ee','#bfe0f4'],afternoon:['#3f6cae','#7b8fb8','#c9a48e','#f0b06a','#ffd58a'],evening:['#0b1030','#161a48','#2c2560','#54306e','#8f466a']};
const GREY={sunny:['#ffffff',0],cloudy:['#98a3b5',.55],rainy:['#5d6a82',.78],foggy:['#b7bfc9',.8],snowy:['#a7b4c8',.7]};
const colors=S=>{const[g_,k]=GREY[S.w],g=S.t==='evening'?mix(g_,'#141a38',.72):g_;return DAY[S.t].map(c=>mix(c,g,k))};
const LIGHT={morning:'#ffe2d0',midday:'#ffffff',afternoon:'#ffd6a0',evening:'#5b67a6'},DULL={sunny:'#ffffff',cloudy:'#ccd1dc',rainy:'#9aa6bd',foggy:'#d4dae2',snowy:'#dde5f0'};
const lampsOn=S=>S.t==='evening'||S.w==='rainy'||S.w==='foggy'||S.w==='snowy';
function heaven(q,W,h,S){const C=colors(S);for(let y=0;y<h;y++)for(let x=0;x<W;x+=1){const v=y/h*4.6-.3,i=clamp(Math.floor(v+((x+y)%2?.14:-.14)+.5),0,4);q.fillStyle=C[i];q.fillRect(x,y,1,1)}
  if(S.t==='evening'&&S.w==='sunny'){for(let i=0;i<46;i++)box(q,rnd(i)*W,rnd(i+90)*h*.6,1,1,i%4?'#7f8cc8':'#f0f4ff');disc(q,W*.84,15,6,6,'#f4efd8');disc(q,W*.84+3,13,5,5,C[0])}
  if(S.w==='sunny'&&S.t!=='evening'){const[x,y]={morning:[W*.13,h*.62],midday:[W*.8,12],afternoon:[W*.88,h*.5]}[S.t],c=S.t==='midday'?['#fff6c8','#fffdf0']:['#ffdf9a','#fff3cc'];disc(q,x,y,9,9,mix(c[0],C[2],.45));disc(q,x,y,7,7,c[0]);disc(q,x,y,5,5,c[1])}}
function cloud(S,i){const big=S.w!=='sunny',W=big?64:44,H=big?24:16;return still('cloud'+S.t+S.w+i%4,W,H,q=>{const C=colors(S),d=S.t==='evening',t=S.w==='rainy'?[mix(C[1],'#2a3248',.55),mix(C[1],'#2a3248',.3),mix(C[1],'#c8d2e0',d?.08:.2)]:d?[mix(C[1],'#101430',.3),mix(C[2],'#8a7fb0',.2),mix(C[2],'#c0b0d0',.32)]:[mix(C[1],'#8d9ab4',.55),mix(C[3],'#ffffff',.5),mix(C[3],'#ffffff',.85)];
  const B=[];for(let k=0;k<(big?8:5);k++)B.push([8+rnd(i*9+k)*(W-18),H-6-rnd(i*7+k)*(H*.35),5+rnd(i+k*3)*(big?6:3)]);for(const[x,y,r]of B)disc(q,x,y+1,r+1,r*.8,t[0]);for(const[x,y,r]of B)disc(q,x,y-1,r,r*.7,t[1]);for(const[x,y,r]of B)disc(q,x-1,y-3,r*.65,r*.4,t[2]);q.clearRect(0,H-2,W,2)})}
function clouds(W,h,u,S){const n={sunny:3,cloudy:10,rainy:13,foggy:4,snowy:9}[S.w];for(let i=0;i<n;i++){const c=cloud(S,i),v=(calm?0:u*(1.2+rnd(i)*1.6)),x=((rnd(i+40)*(W+80)*1.7+i*W/n+v)%(W+80)+W+80)%(W+80)-70,y=S.w==='rainy'||S.w==='cloudy'||S.w==='snowy'?rnd(i+70)*h*.42-9:4+rnd(i+70)*h*.35;w.drawImage(c,Math.round(x),Math.round(y))}}
// rain, snow and fog over a picture. near 0 to 1 is how close it falls
function falls(q,W,H,u,S,{ground=H,k=1}={}){if(!S)return;const t=calm?1:u;
  if(S.w==='rainy'){q.fillStyle=S.t==='evening'?'rgba(170,190,235,.5)':'rgba(214,226,244,.55)';for(let i=0;i<90*k;i++){const s=rnd(i),y=(rnd(i+300)*H+t*(150+s*90))%(H+8)-8,x=((rnd(i+600)*(W+40)-y*.22+t*6)%(W+20)+W+20)%(W+20)-5;q.fillRect(Math.round(x),Math.round(y),1,s>.6?5:3);q.fillRect(Math.round(x)-1,Math.round(y)+(s>.6?5:3),1,s>.6?3:2)}
    q.fillStyle='rgba(220,232,250,.5)';for(let i=0;i<14*k;i++){const e=Math.floor(t*7+i*.37),x=rnd(e*3.1+i*17)*W,y=ground+rnd(e*1.7+i*5)*(H-ground);if(ground<H)q.fillRect(Math.round(x)-1,Math.round(y),3,1)}}
  if(S.w==='snowy')for(let i=0;i<95*k;i++){const s=rnd(i),y=(rnd(i+300)*H+t*(13+s*17))%(H+4)-2,x=((rnd(i+600)*W+Math.sin(t*.9+i)*(3+s*4)-t*4)%W+W)%W,z=s>.82?2:1;q.fillStyle=s>.4?'#ffffff':'#c9d6ea';q.fillRect(Math.round(x),Math.round(y),z,z)}
  if(S.w==='foggy'){const c=S.t==='evening'?'120,130,170':'214,220,228';for(let i=0;i<9;i++){const y=H*(.12+i*.1),x=((rnd(i+5)*W*2+t*(3+rnd(i)*5)*(i%2?1:-1))%(W*2)+W*2)%(W*2)-W*.5,r=W*(.3+rnd(i+9)*.2),g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${c},.3)`);g.addColorStop(1,`rgba(${c},0)`);q.save();q.translate(x,y);q.scale(1,.24);q.fillStyle=g;q.fillRect(-r,-r,2*r,2*r);q.restore()}}}
const grade=(q,W,H,S,y=0)=>{q.globalCompositeOperation='multiply';q.fillStyle=LIGHT[S.t];q.fillRect(0,y,W,H-y);q.fillStyle=DULL[S.w];q.fillRect(0,y,W,H-y);q.globalCompositeOperation='source-over'};
// ---------- the stadium from outside ----------
const ARENA=(W,H)=>({cx:Math.round(W/2),top:36,R:Math.min(100,W*.43),rim:9,base:Math.round(H*.645)});
function outside(W,H,S){return still('out'+W+H+S.t+S.w,W,H,q=>{const{cx,top,R,rim,base}=ARENA(W,H),snow=S.w==='snowy',wet=S.w==='rainy',C=colors(S);
  const body=mk(W,H),b=body.getContext('2d'),far=mix('#6a7ea0',C[3],.55),near=mix('#4d6386',C[3],.25);
  for(let x=0;x<W;x++){const h=7+Math.sin(x*.035)*4+Math.sin(x*.011+2)*5;box(b,x,base-5-h,1,h+6,far);if(snow)box(b,x,base-5-h,1,2,'#eef3fa')}
  for(let x=-3,i=0;x<W;i++){const a=7+rnd(i)*9|0,h=(8+rnd(i+20)*19)*(Math.abs(x-cx)<R*.9?.5:1)|0;box(b,x,base-4-h,a,h+5,near);box(b,x,base-4-h,1,h+5,mix(near,'#ffffff',.15));for(let y=base-h;y<base-4;y+=3)for(let c=x+2;c<x+a-1;c+=3)if(rnd(c*3+y)<.4)box(b,c,y,1,1,S.t==='evening'?'#ffd98a':mix(near,'#dbe6f4',.4));if(snow)box(b,x,base-4-h,a,1,'#f4f8ff');x+=a+(rnd(i+50)*3|0)}
  // plaza
  const gr=snow?['#e9eff8','#d6e0ee','#f8fbff']:['#5f8f4a','#527f40','#6fa257'],pv=snow?['#d9e2ee','#c8d3e2']:['#c8b79a','#b3a185'];for(let y=base-2;y<H;y++)for(let x=0;x<W;x++){const v=rnd(x*3.3+y*71.7);box(b,x,y,1,1,v<.2?gr[1]:v<.9?gr[0]:gr[2])}
  for(let y=base+4;y<H;y++){const k=(y-base)/(H-base),a=14+k*56;box(b,cx-a,y,2*a,1,(y-base)%5===0?pv[1]:pv[0]);for(let i=-4;i<5;i++)box(b,cx+i*a/4.5,y,1,1,pv[1])}
  box(b,0,base+4,W,3,pv[0]);box(b,0,base+7,W,1,pv[1]);if(wet)for(let i=0;i<9;i++)disc(b,cx+(rnd(i)-.5)*100,base+12+rnd(i+4)*(H-base-14),4+rnd(i+8)*6,1.3,'#8fa3c4');
  // light towers stand behind
  for(const d of[-.8,-.42,.42,.8]){const x=Math.round(cx+d*R),y=Math.abs(d)>.6?15:9;box(b,x,y,2,top+10-y,'#4a5268');box(b,x-8,y-4,18,9,'#3a4156')}
  // the far side of the bowl, seen over the rim
  disc(b,cx,top+1,R,rim,'#3a4156');const fans=['#d9482b','#4f8fc0','#f2d9b0','#8a3020','#24507a','#c9923a','#5d4a44','#3c3448'];for(let y=-rim+1;y<3;y++){const s=R*.97*Math.sqrt(1-(y/rim)**2);for(let x=-s;x<s;x+=2)box(b,cx+x,top+1+y,1,1,fans[rnd(x*1.3+y*57)*8|0])}
  // the near wall, rounder toward the ends
  const stone='#d8b48a',brick='#a85c3c';for(let x=-R|0;x<=R;x++){const v=Math.sqrt(1-Math.min(1,(x/R)**2)),y0=top+1+Math.round(rim*v),y1=base-2+Math.round(7*v),l=clamp((S.t==='afternoon'?1:-1)*x/R*.35+.1,-.25,.35),sh=c=>l>0?mix(c,'#ffe9c0',l*.7):mix(c,'#3a2a3c',-l*1.3);box(b,cx+x,y0,1,y1-y0,sh(brick));box(b,cx+x,y0,1,3,sh(stone));box(b,cx+x,y0+3,1,1,sh('#6b3a2c'));const m=Math.round((y1-y0)*.52);box(b,cx+x,y0+m,1,2,sh(stone));box(b,cx+x,y0+m+2,1,1,sh('#6b3a2c'));box(b,cx+x,y1-2,1,2,sh('#8a7a6a'));if(snow)box(b,cx+x,y0-1,1,2,'#ffffff')}
  for(let i=-13;i<=13;i++){const a=i/14*PI/2,x=R*Math.sin(a),v=Math.cos(a),y0=top+1+Math.round(rim*v),y1=base-2+Math.round(7*v),m=Math.round((y1-y0)*.52),n=Math.max(1,Math.round(3*v));box(b,cx+x-n/2,y0+2,n,y1-y0-2,mix(stone,'#7a5a50',.2+.4*(1-v)));
    const a2=(i+.5)/14*PI/2,x2=R*Math.sin(a2),v2=Math.cos(a2),p=Math.round(6*v2);if(i<13&&p>0)for(const[yy,h]of[[y0+6,m-8],[y0+m+5,y1-y0-m-8]]){box(b,cx+x2-p/2,yy+1,p,h-1,'#2a1f2e');if(p>2)box(b,cx+x2-p/2+1,yy,p-2,1,'#2a1f2e');box(b,cx+x2-p/2,yy+h-1,p,1,'#57384a')}}
  // the gate, the league shield and the two club banners
  const gy=top+2+rim;box(b,cx-22,gy-9,44,base+6-gy+8,'#c69f78');box(b,cx-22,gy-9,44,2,snow?'#ffffff':'#efd3a8');box(b,cx-22,gy-9,1,base+6-gy+8,'#efd3a8');box(b,cx+21,gy-9,1,base+6-gy+8,'#8a6650');box(b,cx-13,base-11,26,16,'#1d1626');box(b,cx-11,base-13,22,2,'#1d1626');for(let i=-12;i<13;i+=5)box(b,cx+i,base-11,1,16,'#6b4a48');
  // trees
  const leaf=snow?['#c9d6e6','#f4f8ff','#9fb1c9']:S.t==='afternoon'?['#4f7a34','#7fa84a','#375a28']:['#3f7238','#63994c','#2b5229'];for(const[x,s]of[[9,1],[25,.8],[W-10,1.05],[W-27,.8]]){box(b,x,base-6,2,13,'#5a3a2a');disc(b,x,base-12,8*s,9*s,leaf[2]);disc(b,x-1,base-13,7*s,7*s,leaf[0]);disc(b,x-2,base-16,4*s,3*s,leaf[1])}
  const cut=mk(W,H);cut.getContext('2d').drawImage(body,0,0);grade(b,W,H,S);b.globalCompositeOperation='destination-in';b.drawImage(cut,0,0);q.drawImage(body,0,0)})}
function stadium(W,H,u,S,sides=[0,1]){const{cx,top,R,rim,base}=ARENA(W,H),on=lampsOn(S),eve=S.t==='evening',t=calm?0:u,dim=q=>mix(mix(q,'#101638',eve?.45:0),'#7d8799',{sunny:0,cloudy:.15,rainy:.35,foggy:.45,snowy:.15}[S.w]);
  w.drawImage(still('sky'+W+H+S.t+S.w,W,H,q=>heaven(q,W,base,S)),0,0);clouds(W,base,u+40,S);w.drawImage(outside(W,H,S),0,0);
  put(w,'gate',0,cx-16,top+rim-9);for(const[i,d]of[[0,-1],[1,1]]){const x=cx+d*38-13;box(w,x,top+rim+3,26,29,dim(BAN[sides[i]]));box(w,x,top+rim+3,26,1,dim('#f2b632'));box(w,x,top+rim+31,26,1,dim('#f2b632'));put(w,'mini',sides[i],x+1,top+rim+5,{dark:eve?.25:0})}
  for(let i=-5;i<=5;i++){const a=i/6*PI/2,x=Math.round(cx+R*Math.sin(a)),y=top+Math.round(rim*Math.cos(a))-9;if(Math.abs(i)<2)continue;box(w,x,y,1,10,dim('#e8dcc4'));for(let k=0;k<6;k++)box(w,x+1+k,y+Math.round(Math.sin(t*6+k*.9+i)*.8),1,4,dim(SHIRT[sides[i%2?0:1]]))}
  // fans walk in
  for(let i=0;i<26;i++){const s=rnd(i),z=rnd(i+30),y=base+7+z*(H-base-12),from=i%2?-1:1,go=((t*(.016+s*.014)+rnd(i+60))%1),x=cx+from*(1-go)*(W*.5)*(.5+z*.6)+(s-.5)*18*go,yy=y*(1-go*.8)+(base+5)*go*.8,st=calm?0:Math.floor(t*6+i)%2,col=dim(i%3===0?'#e8dcc4':SHIRT[sides[i%3-1]]);if(go>.97)continue;
    box(w,x,yy-7,2,2,dim(['#c98a5b','#8d5a3b','#e0a878','#6f4530'][i%4]));box(w,x-.5,yy-5,3,3,col);box(w,x,yy-2,1,st?2:1,dim('#2a2440'));box(w,x+1,yy-2,1,st?1:2,dim('#2a2440'));if(S.w==='rainy'){const c=dim(['#f2b632','#d9482b','#4f8fc0','#e8dcc4'][i%4]);box(w,x-2,yy-10,6,1,c);box(w,x-3,yy-9,8,1,c);box(w,x+1,yy-8,1,2,'#3a3448')}}
  w.globalCompositeOperation='lighter';
  if(on){const f=eve?1:.55;for(const d of[-.8,-.42,.42,.8]){const x=Math.round(cx+d*R),y=Math.abs(d)>.6?15:9;w.fillStyle=`rgba(255,246,214,${f})`;for(let r=0;r<2;r++)for(let c=0;c<5;c++)w.fillRect(x-7+c*3.4|0,y-2+r*4,2,2);glow(x+1,y,26,'200,215,255',.5*f);glow(x+1,y,9,'255,250,230',.6*f)}
    glow(cx,top,R*.9,'255,225,160',eve?.3:.12);if(eve){for(let i=-12;i<13;i++){const a=(i+.5)/14*PI/2,x=cx+R*Math.sin(a),v=Math.cos(a);if(Math.abs(i+.5)>3.5)for(const y of[top+rim*v+9,top+rim*v+27])glow(x,y,5,'255,190,90',.34*v)}glow(cx,base-3,24,'255,200,110',.55)}}
  if(S.w==='sunny'&&!eve){const[x,y]={morning:[W*.13,base*.62],midday:[W*.8,12],afternoon:[W*.88,base*.5]}[S.t];glow(x,y,S.t==='midday'?46:80,S.t==='midday'?'255,250,220':'255,200,120',.5)}
  w.globalCompositeOperation='source-over';if(S.w==='foggy'){w.fillStyle=eve?'rgba(70,78,118,.28)':'rgba(208,214,222,.34)';w.fillRect(0,0,W,H)}falls(w,W,H,u,S,{ground:base+6})}
// ---------- inside: crowd, turf, lamps ----------
function bowl(W,H,gr,S){return still('bowl'+W+H+gr+S.t+S.w,W,H,q=>{const eve=S.t==='evening',top=Math.max(10,gr-40),snow=S.w==='snowy';heaven(q,W,top+2,S);const col=['#8a3020','#24507a','#d9c3a0','#5a4130','#4f6a94','#a84a34','#3a3346','#c9923a'],b=mk(W,H),p=b.getContext('2d');
  box(p,0,top,W,gr-top,'#34384e');for(let r=0,y=top+3;y<gr-3;r++,y+=3)for(let x=r%2;x<W;x+=3){if(Math.abs(y-(top+gr)/2)<2)continue;const i=r*997+x;box(p,x,y,2,1,col[rnd(i)*8|0]);box(p,x,y-1,1,1,rnd(i+.5)<.5?'#c0906a':'#6b4a3a')}
  box(p,0,top,W,1,'#8a93ae');box(p,0,(top+gr)/2,W,1,'#8a93ae');box(p,0,gr-3,W,3,'#22304e');box(p,0,gr-1,W,1,'#c9923a');
  for(let y=gr;y<H;y++)for(let x=0;x<W;x++){const v=rnd(x*3.7+y*91.3);box(p,x,y,1,1,snow&&rnd((x>>2)*5.1+(y>>1)*33.7)+v*.35>.98?'#e4ecf6':v<.3?'#3b7a3a':v<.78?'#468a42':'#58a04e')}
  for(let i=0;i<11;i++){const d=(i-5)*34;for(let y=gr+1;y<H;y++)box(p,W/2+d*(1+(y-gr)/24),y,1,1,snow?'#ffffff':'#cfe6cc')}
  p.globalCompositeOperation='source-atop';p.globalCompositeOperation='multiply';p.fillStyle=eve?'#8f9ccc':LIGHT[S.t];p.fillRect(0,top,W,H-top);p.fillStyle=mix(DULL[S.w],'#ffffff',.3);p.fillRect(0,top,W,H-top);q.drawImage(b,0,0,W,H)})}
function flashes(W,y0,y1,u,a){if(calm)return;for(let i=0;i<7;i++){const e=Math.floor(u*9)+i*13;if(rnd(e*.37)<a){const x=rnd(e)*W|0,y=y0+rnd(e+5)*(y1-y0)|0;w.fillStyle='rgba(200,215,255,.3)';w.fillRect(x-1,y-1,3,3);w.fillStyle='#f4f8ff';w.fillRect(x,y,1,1)}}}
const PTS=(x,y)=>[x,y];
function lamp(x,y,on,len=30){box(w,x-1,y+5,2,len,'#1a2038');box(w,x-10,y-5,20,10,'#1a2038');for(let r=0;r<3;r++)for(let c=0;c<6;c++)box(w,x-9+c*3,y-4+r*3,2,2,on>.85?'#fffbe8':on>0?'#c9c4a8':'#4a5270')}
function beams(x,y,d,on,u,H){if(on<=0)return;const sw=calm?0:Math.sin(u*.6+x)*3;w.save();w.globalCompositeOperation='lighter';const r=w.createRadialGradient(x,y,1,x,y,30);r.addColorStop(0,`rgba(235,235,255,${.7*on})`);r.addColorStop(.3,`rgba(150,170,255,${.24*on})`);r.addColorStop(1,'rgba(90,110,220,0)');w.fillStyle=r;w.fillRect(x-30,y-30,60,60);
  for(let i=0;i<3;i++){const q=w.createLinearGradient(x,y,x+d*(30+i*23),H);q.addColorStop(0,`rgba(190,205,255,${.18*on})`);q.addColorStop(1,'rgba(120,140,230,0)');w.fillStyle=q;w.beginPath();const a=d*(16+i*33)+sw;w.moveTo(x-4,y);w.lineTo(x+4,y);w.lineTo(x+a+20,H);w.lineTo(x+a-7,H);w.fill()}w.restore()}
function smoke(W,foot,u,a,front){for(let i=0;i<(front?11:15);i++){const s=rnd(i+(front?50:0)),v=calm?0:u*(2+s*4)*(i%2?1:-1),x=((s*977+v)%(W+60)+W+60)%(W+60)-30,y=foot-(front?0:8)-rnd(i+7)*(front?3:10),r=9+rnd(i+3)*10;glow(x,y,r,'160,178,220',.14*a)}}
const shadow=(x,y)=>{w.fillStyle='rgba(6,8,18,.45)';w.fillRect(x+25,y+100,35,3);w.fillRect(x+21,y+101,43,1)};
const blink=q=>{const b=q%3.7;return b>2.9&&b<2.97||b>3.06&&b<3.13?2:b>=2.97&&b<=3.06?3:0};
// ---------- the scenes ----------
const SCENE={
  // the league: spokes of light, and the shield drops in, lands with a flash and catches the light
  league(W,H,u){const cx=W/2,cy=46,turn=calm?0:u*.22;w.drawImage(still('dark'+W+H,W,H,q=>{for(let y=0;y<H;y++)box(q,0,y,W,1,mix('#10183c','#070918',y/H))}),0,0);
    w.fillStyle='#1a2856';for(let i=0;i<14;i++){const a=i/14*2*PI+turn;w.beginPath();w.moveTo(cx,cy);w.lineTo(cx+Math.cos(a)*400,cy+Math.sin(a)*400);w.lineTo(cx+Math.cos(a+.2)*400,cy+Math.sin(a+.2)*400);w.fill()}
    w.globalCompositeOperation='lighter';glow(cx,cy,90,'90,130,255',.45);w.globalCompositeOperation='source-over';const t=u-.3,k=calm?1:t<0?0:t<.09?3:t<.18?2:1;
    if(k){const sh=!calm&&t>.18&&t<.42?Math.round((rnd(Math.floor(u*50))-.5)*5):0;put(w,'pfl',0,cx-36*k+sh,cy+2-38*k,{k});const s=(u-1.1)/.55;if(!calm&&s>0&&s<1&&sheet){const[T,A,B]=CAST.pfl;if(tmp.width<A)tmp.width=A;o.globalCompositeOperation='source-over';o.clearRect(0,0,tmp.width,tmp.height);o.drawImage(sheet,0,T,A,B,0,0,A,B);o.globalCompositeOperation='source-in';o.fillStyle='rgba(0,0,0,0)';const g=o.createLinearGradient(0,0,0,1);o.globalCompositeOperation='source-atop';const im_=o;for(let y=0;y<B;y++){im_.fillStyle='rgba(255,255,255,.62)';im_.fillRect(Math.round(-20+s*(A+40)-y*.35+12),y,9,1)}w.drawImage(tmp,0,0,A,B,Math.round(cx-36),cy-36,A,B)}}
    if(!calm)for(let i=0;i<34;i++){const a=rnd(i)*2*PI,v=40+rnd(i+9)*90,q=u-.48;if(q<0||q>1.3)break;const r=30+v*q*(1-q*.35);w.fillStyle=i%3?'#ffd257':'#fff6d0';w.globalAlpha=clamp(1.3-q,0,1);w.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.7+q*q*22),1+(i%4===0),1+(i%4===0))}w.globalAlpha=1;
    const f=calm?0:clamp(1-Math.abs(u-.5)/.16,0,1);if(f){w.fillStyle=`rgba(244,247,255,${f*.9})`;w.fillRect(0,0,W,H)}},
  // one club: its colors cut in from the side, the badge lands
  badge(W,H,u,{i}){const C=[['#8a3020','#a03a26','#561a12'],['#24507a','#2c5f8e','#143250'],['#12545e','#1a6a72','#0a3540'],['#4a2c7a','#5c3a94','#2c1a4e']][i],s=calm?1:ease(u/.18);box(w,0,0,W,H,'#0a0c1c');const d=i%2?1:-1;w.fillStyle=C[0];w.fillRect(d<0?0:W-W*s,0,W*s,H);
    w.fillStyle=C[1];for(let k=0;k<5;k++){const x=k*W/4-(calm?0:u*26)-20;w.beginPath();w.moveTo(x+40,0);w.lineTo(x+62,0);w.lineTo(x+22,H);w.lineTo(x,H);if(s>=1)w.fill()}w.fillStyle=C[2];w.fillRect(0,H-16,W,16);box(w,0,H-17,W,1,'#f2b632');
    const k=calm||u>.24?1:u>.14?2:0,cx=Math.round(W*.3),cy=Math.round(H*.46);if(k){disc(w,cx,cy+33,25,3,C[2]);put(w,'logos',i,cx-28*k,cy-28*k,{k})}const f=calm?0:clamp(1-Math.abs(u-.24)/.08,0,1);if(f){w.fillStyle=`rgba(255,255,255,${f*.55})`;w.fillRect(0,0,W,H)}},
  // the clubs of the league, in one row with the same gap between them and at both edges
  wall(W,H,u){const n=4,D=44,y=Math.round(H*.4-D/2);box(w,0,0,W,H,'#0c1230');for(let k=0;k<n;k++){const gap=(W-n*D)/(n+1),x=Math.round(gap+k*(D+gap)),t=u-.1-k*.18;if(!calm&&t<0)continue;
    w.globalCompositeOperation='lighter';glow(x+D/2,y+D/2,38,['255,120,70','110,180,255','90,230,220','190,130,255'][k],calm?.4:.35+.5*clamp(1-t/.4,0,1));w.globalCompositeOperation='source-over';put(w,'mid',k,x,y)}},
  stadium(W,H,u,{sky,sides}){stadium(W,H,u,sky,sides)},
  // the booth: the field through the glass, the desk, two men with headsets
  booth(W,H,u,{sky,who,talk,hand,late}){const gl=52,cx=W/2,eve=sky.t==='evening';w.drawImage(bowl(W,gl+6,38,sky),0,0);flashes(W,8,34,u,.16);falls(w,W,gl+4,u,sky,{k:.6});
    w.drawImage(still('room'+W+H,W,H,q=>{box(q,0,0,W,5,'#171427');box(q,0,5,W,1,'#3a3556');for(const x of[0,Math.round(W*.26),Math.round(W*.74)-3,W-4]){box(q,x,0,4,H,'#1f1b33');box(q,x,0,1,H,'#3a3556')}box(q,0,gl,W,H-gl,'#2a2340');box(q,0,gl,W,2,'#57497a');for(let x=6;x<W;x+=14)box(q,x,gl+3,1,H-gl,'#231d36')}),0,0);
    box(w,0,6,W,gl-6,'rgba(160,190,255,.05)');for(const[x,a]of[[W*.12,16],[W*.4,26],[W*.63,20]]){w.fillStyle='rgba(220,232,255,.07)';w.beginPath();w.moveTo(x+a,6);w.lineTo(x+a+14,6);w.lineTo(x+14-6,gl);w.lineTo(x-6,gl);w.fill()}
    w.globalCompositeOperation='lighter';glow(cx,0,80,eve?'150,160,255':'255,226,170',.22);w.globalCompositeOperation='source-over';
    const gap=Math.min(44,W*.17),dy=H*.66-60|0;for(const[n,d]of[['gus',-1],['deke',1]]){const me=who===n,m=me&&talk&&!calm?[0,1,2,1][Math.floor(u*9)%4]:0,b=blink(u+(d+1)*1.3),f=m?hand&&me?m+4:m:b?b+1:0,bob=calm?0:Math.sin(u*1.7+d)>.55?1:0;put(w,n,f,cx+d*gap-31,dy-(me&&talk?bob:0)+(bob&&!me?0:0),{dark:me||!who?0:.16})}
    const y=Math.round(H*.66)-9;w.drawImage(still('desk'+W+H+y,W,H,q=>{box(q,0,y,W,H-y,'#3a2a3c');box(q,0,y,W,1,'#ffcf7a');box(q,0,y+1,W,3,'#a86a3c');box(q,0,y+4,W,1,'#4e2f2c');for(const d of[-1,1]){const x=Math.round(cx+d*(gap+46))-11;box(q,x,y-12,22,14,'#12101e');box(q,x+1,y-11,20,11,'#1f4a5c');box(q,x+3,y-9,9,1,'#8fd6e0');box(q,x+3,y-6,13,1,'#4f9aae');box(q,x+3,y-4,6,1,'#f2b632');const m=Math.round(cx+d*(gap-21));box(q,m,y-3,6,4,'#e8e2d4');box(q,m,y-3,1,4,'#ffffff');box(q,m+(d>0?-2:6),y-2,2,2,'#b9b0a0')}put(q,'gate',0,cx-16,y-31);box(q,cx-9,y-1,18,2,'#a86a3c')}),0,0);if(!sheet)kept.delete('desk'+W+H+y)},
  // a quarterback in his stadium: the lights come on, then he does
  star(W,H,u,{k,sky,pic='qb'+ID[k]}){const ft=Math.round(H*.815),gr=ft-9,x=Math.round(W*.3-44),y=ft-102,L=clamp((u-.3)/.12,0,1),R_=clamp((u-.7)/.12,0,1),fl=(a,t0)=>a*(u-t0<.35&&!calm?(Math.sin((u-t0)*70)>-.3?1:.35):1),l=calm?1:fl(L,.3),r=calm?1:fl(R_,.7),lit=(l+r)/2,face=calm?1:clamp((u-1.35)/.1,0,1),day=sky.t!=='evening';
    w.drawImage(bowl(W,H,gr,sky),0,0);w.fillStyle=`rgba(5,6,18,${.9-.3*lit-(day?.2:.22)*face})`;w.fillRect(0,0,W,H);flashes(W,gr-32,gr-4,u,u>.9&&u<2.4?.6:.14);lamp(22,10,l,gr-54);lamp(W-46,10,r,gr-54);beams(22,10,1,l,u,H);beams(W-46,10,-1,r,u,H);smoke(W,ft,u,lit);shadow(x,y);
    const q=u-1.35,b=q>0&&!calm?blink(q):0;put(w,pic,b||(calm||q<0?0:Math.floor(q/.55)%2),x,y,{dark:.96-.2*lit-.76*face});smoke(W,ft,u,lit,1);falls(w,W,H,u,sky,{k:.6});
    const f=calm?0:clamp(1-Math.abs(u-1.35)/.16,0,1);if(f){w.fillStyle=`rgba(240,244,255,${f*.85})`;w.fillRect(0,0,W,H)}},
  // midfield. st: wait, up (the coin is in the air), down (close on the turf), won
  toss(W,H,u,{sky,sides,st,t,face,won}){const ft=Math.round(H*.8),gr=ft-9,cx=Math.round(W/2),sp=Math.min(74,W*.31);
    if(st==='down'||st==='won'&&t<1.1&&!calm){                               // the coin spins down on the grass
      const v=st==='won'?9:t;w.drawImage(still('turf'+W+H+sky.t+sky.w,W,H,q=>{for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){const n=rnd(x*3.1+y*17.3);box(q,x,y,3,3,n<.33?'#3b7a3a':n<.72?'#468a42':n<.93||sky.w!=='snowy'&&n<.9?'#58a04e':sky.w==='snowy'?'#e4ecf6':'#6ab35c')}for(let x=W*.5-5;x<W*.5+5;x++)box(q,x,0,1,H,x%3?'#e6f2e0':'#cfe2ca');grade(q,W,H,{t:sky.t==='evening'?'midday':sky.t,w:sky.w})}),0,0);
      const hop=v<.34?Math.abs(Math.cos(v/.34*PI/2))*70:v<.72?Math.sin((v-.34)/.38*PI)*24:v<.96?Math.sin((v-.72)/.24*PI)*8:0,sq=v<1?Math.abs(Math.cos(v*17)):clamp(.45+.55*ease((v-1)/.5)+(v<1.5?Math.sin(v*40)*.06:0),.1,1),f=v<.8?Math.cos(v*17)>0?face:1-face:face,cy=Math.round(H*.43),h=Math.max(3,Math.round(61*sq));
      w.fillStyle='rgba(8,14,20,.45)';disc(w,cx+3+hop*.3,cy+4+hop*.5,30,Math.max(2,30*sq),'rgba(8,14,20,.4)');const[T,A,B]=CAST.coin;if(sheet){if(h<61){w.fillStyle='#7a4f0c';disc(w,cx,cy-hop+Math.min(4,Math.round((1-sq)*5)),30,Math.max(1,h/2),'#7a4f0c')}w.drawImage(sheet,f*A,T,A,B,cx-30,Math.round(cy-h/2-hop),A,h)}
      if(st==='won'){w.globalCompositeOperation='lighter';glow(cx,cy,70,'255,220,130',.5*clamp(1-t,0,1));w.globalCompositeOperation='source-over'}falls(w,W,H,u,sky,{k:.5});const fl=st==='won'?clamp(1-t/.16,0,1):0;if(fl){w.fillStyle=`rgba(255,250,230,${fl*.8})`;w.fillRect(0,0,W,H)}return}
    const T_=1.7,v=st==='up'?clamp(t/T_,0,1):0,hi=st==='up'?Math.sin(Math.min(1,v*1.02)*PI*.56)*190:0,pan=Math.round(Math.max(0,H*.36-(ft-58-hi))),rise=w;
    const Bw=bowl(W,H,gr,sky),C=colors(sky);if(pan){box(rise,0,0,W,H,C[0]);if(sky.t==='evening')for(let i=0;i<60;i++)box(rise,rnd(i+7)*W,((rnd(i+70)*240+pan*.7)%240)-20,1,1,i%4?'#7f8cc8':'#f0f4ff');for(let i=0;i<5;i++){const c=cloud(sky,i);rise.drawImage(c,Math.round(rnd(i+3)*W*1.1-30),Math.round(-30-i*34+pan*.85))}}
    w.drawImage(Bw,0,pan);if(!pan)flashes(W,gr-32,gr-4,u,st==='won'?.7:.25);lamp(18,10+pan,1,gr-54);lamp(W-18,10+pan,1,gr-54);if(sky.t==='evening'||sky.w!=='sunny'){beams(18,10+pan,1,.7,u,H+pan);beams(W-18,10+pan,-1,.7,u,H+pan)}
    const A=[['qb'+ID[sides[0]],cx-sp],['qb'+ID[sides[1]],cx+sp]],y=ft-102+pan;A.forEach(([n,x],i)=>{const win=st==='won'&&won===i,b=calm?0:blink(u+i*1.7);shadow(x-42,y);put(w,n,win?4+(calm?0:Math.floor(u*5)%2):b||(calm?0:Math.floor(u/.6+i*.5)%2),x-42,y-(win&&!calm?Math.round(Math.abs(Math.sin(u*9))*4):0),{dark:st==='won'&&won!==i?.35:0})});
    shadow(cx-42,y);put(w,'ref',st==='wait'?1:st==='up'?2:0,cx-42,y);const[T,N]=CAST.toss,c=(x,yy,ang)=>{if(!sheet)return;const k=Math.max(.12,Math.abs(Math.cos(ang))),h=Math.round(N*k),f=Math.cos(ang)>0?0:1;box(w,x-10,yy,21,0,'#000');w.drawImage(sheet,f*N,T,N,N,Math.round(x-N/2),Math.round(yy-h/2),N,h)};
    if(st==='wait'){const yy=y+53-(calm?0:Math.round(Math.abs(Math.sin(u*3))*3));w.globalCompositeOperation='lighter';glow(cx+25,yy,20,'255,215,110',.5);w.globalCompositeOperation='source-over';c(cx+25,yy,0)}
    if(st==='up'){const yy=y+44-hi,slow=v<.45?v*40:18+(v-.45)*14;if(!calm)for(let i=1;i<6;i++){w.fillStyle=`rgba(255,215,110,${.32-i*.05})`;w.fillRect(Math.round(cx+14-4),Math.round(yy+i*7*(1-v)),8,5)}w.globalCompositeOperation='lighter';glow(cx+14,yy,34,'255,220,120',.65);w.globalCompositeOperation='source-over';c(cx+14,yy,slow)}
    falls(w,W,H,u,sky,{k:.7})},
  // the winner: his helmet is up, his teammates jump behind him, paper comes down
  party(W,H,u,{k,sky,men}){const ft=Math.round(H*.83),gr=ft-15,cx=Math.round(W/2);w.drawImage(bowl(W,H,gr,sky),0,0);flashes(W,gr-34,gr-4,u,.8);lamp(18,10,1,gr-54);lamp(W-18,10,1,gr-54);beams(18,10,1,.8,u,H);beams(W-18,10,-1,.8,u,H);
    const hop=(i,h)=>calm?0:Math.round(Math.abs(Math.sin(u*(5.2+rnd(i))+i*1.9))*h);men.forEach((c,i)=>{const d=i%2?1:-1,x=cx+d*(34+(i>>1)*27),j=hop(i,7),y=ft-4-(i>>1)*2;w.fillStyle='rgba(6,8,18,.4)';w.fillRect(x-7,y-1,14,2);w.drawImage(c,x-(c.width>>1),y-c.height-j)});
    const j=hop(9,4),y=ft-98;shadow(cx-42,y);put(w,'qb'+ID[k],4+(calm?0:Math.floor(u*4)%2),cx-42,y-j);
    const C=PAPER[k];for(let i=0;i<110;i++){const s=rnd(i),t=calm?i*.07:u,yy=(rnd(i+200)*(H+20)+t*(16+s*18))%(H+20)-10,x=((rnd(i+500)*W+Math.sin(t*1.6+i)*6)%W+W)%W;if(!calm&&u<1.6&&yy>u*80)continue;const z=Math.sin(t*6+i);w.fillStyle=C[i%5];w.fillRect(Math.round(x),Math.round(yy),z>0?2:1,z>.3?1:2)}
    falls(w,W,H,u,sky,{k:.6});const f=calm?0:clamp(1-u/.25,0,1);if(f){w.fillStyle=`rgba(255,250,235,${f*.9})`;w.fillRect(0,0,W,H)}}
};
// paint one scene and stretch it over the game's canvas
function paint(g,VW,VH,Z,name,u,data={}){const W=Math.ceil(VW/P),H=Math.ceil(VH/P);if(lo.width!==W||lo.height!==H){lo.width=W;lo.height=H;kept.clear()}w.globalAlpha=1;w.globalCompositeOperation='source-over';w.imageSmoothingEnabled=false;SCENE[name](W,H,u,data);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.imageSmoothingEnabled=false;g.drawImage(lo,0,0,W*P*Z,H*P*Z)}
// ---------- the weather of a game ----------
const WARM={sunny:70,cloudy:60,rainy:54,foggy:49,snowy:27},HOUR={morning:-7,midday:3,afternoon:5,evening:-5};
function sky(R=Math.random,t,k){t=t||TIMES[R()*4|0];k=k||SKIES[Math.min(4,[.34,.58,.76,.88].filter(v=>R()>v).length)];return{t,w:k,f:Math.round(WARM[k]+HOUR[t]+R()*6-3)}}
const held=new Map(),keep=(key,W,H,f)=>{let c=held.get(key);if(!c){c=mk(W,H);f(c.getContext('2d',{willReadFrequently:true}));held.set(key,c)}return c};
return{keep,paint,canvas,ready,falls,sky,lampsOn,TIMES,SKIES,calm}})();
