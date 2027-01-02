// The field from behind the kicker, one low-resolution picture. Grass, chalk, end zone and stands are read straight from the game's own field art,
// so the colours and the size of a pixel are the same; only where each pixel sits comes from the camera.
const Scene=(()=>{
const GOAL=920,OWN=120,MID=213.5,HALFW=213.5,POST=GOAL+80,BACK=POST+190,BAR=26.7,HALF=24.7,TALL=80,SKY=230;
// camera: a fixed height behind the spot. k = screen pixels per game unit at that distance
const lens=(c,W)=>({at:(x,d,h=0)=>{const f=Math.max(8,x-c.x),k=c.F/f;return[W/2+(d-MID)*k,c.hz+(c.z-h)*k,k]},c,W});
const hash=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const DG={1:'62227',2:'71747',3:'71717',4:'55711',5:'74717',0:'75557'};
function bake(art,c,W,H,o){const L=lens(c,W),cv=document.createElement('canvas'),HH=H+SKY;cv.width=W;cv.height=HH;const g=cv.getContext('2d',{willReadFrequently:true}),night=o.night;
  const a=document.createElement('canvas');a.width=art.width;a.height=art.height;const ag=a.getContext('2d',{willReadFrequently:true});ag.drawImage(art,0,0);const A=ag.getImageData(0,0,art.width,art.height).data,AW=art.width;
  const im=g.createImageData(W,HH),P=im.data,base=Math.round(L.at(BACK,MID)[1])+SKY,top=base-78;
  const set=(x,y,r,gg,b)=>{const i=(y*W+x)*4;P[i]=r;P[i+1]=gg;P[i+2]=b;P[i+3]=255},px=(u,v)=>(v*AW+u)*4;
  // sky: a few flat bands with a checkered step between them
  const S=(night?['0b1026','0f1733','141f42','1a2850','22335e']:['4a3f73','6b4a7a','94597a','c26f6c','e8935c','ffbf73']).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
  for(let y=0;y<base;y++)for(let x=0;x<W;x++){const t=Math.pow(Math.min(1,y/(top-4)),1.15)*(S.length-1),n=Math.floor(t),f=t-n,q=[.2,.7,.95,.45][(y&1)*2+(x&1)],k=S[Math.min(S.length-1,n+(f>q*.55+.35?1:0))];set(x,y,...k);if(o.at===1||o.at===3){const v=(Math.abs(x-W/2)/(40+y*.9)%1+1)%1<.12?1.35:1,q=o.at===1?[62,92,134]:[66,56,104],z=(.55+.45*y/base)*v*((x+y)%2?1.03:.97);set(x,y,q[0]*z,q[1]*z,q[2]*z)}else if(night&&hash(x,y)>.9988)set(x,y,200,215,255)}
  if(!night&&o.at!==1&&o.at!==3)for(let i=0;i<9;i++){const cx=hash(i,5)*W*1.2-W*.1,cy=30+hash(i,9)*(top-80),w=26+hash(i,3)*50;for(let r=0;r<4;r++){const ww=Math.round(w*(1-Math.abs(r-1.6)*.3)),x0=Math.round(cx-ww/2+(hash(i,r)-.5)*14);for(let x=x0;x<x0+ww;x++){const y=Math.round(cy)+r;if(x>=0&&x<W&&y>0&&y<top-20){const i_=(y*W+x)*4,b=r===3?[255,186,120]:r===0?[150,96,128]:[196,122,122];for(let j=0;j<3;j++)P[i_+j]=b[j]}}}}
  // stands and trees: the game's own strip, pixel for pixel. The tree line gets its round tops back.
  const U0=Math.round((AW-W)/2)+17,u=x=>((x+U0)%AW+AW)%AW,crown=new Int16Array(W).fill(0);
  for(let i=0;i<W/9;i++){const cx=hash(i,21)*W,r=9+hash(i,22)*12,up=hash(i,23)*9;for(let x=Math.max(0,Math.ceil(cx-r));x<Math.min(W,cx+r);x++)crown[x]=Math.max(crown[x],Math.round(Math.sqrt(r*r-(x-cx)**2)*.9+up-2))}
  if(o.at!==undefined)crown.fill(74);
  const dip=new Int16Array(W);for(let i=0;i<W/11;i++){const cx=hash(i,41)*W,r=7+hash(i,42)*8;for(let x=Math.max(0,Math.ceil(cx-r));x<Math.min(W,cx+r);x++)dip[x]=Math.max(dip[x],Math.round(12-Math.sqrt(r*r-(x-cx)**2)*.9))}if(o.at!==undefined)dip.fill(-999);
  for(let x=0;x<W;x++)for(let y=top-crown[x];y<base;y++){let v=y-top;if(o.at!==undefined){const d=v<0?(v+74)%37:9,rail=v<0&&d<2;let q=px(u(x+(v<0?431:0)),v<0?31+((v%35)+35)%35:Math.min(83,v)),k=rail?1:v<0?(night?.82:.78):1;rail?set(x,y,...(d?[70,64,92]:[196,178,146]).map(c=>c*(night?.55:1))):set(x,y,A[q]*k,A[q+1]*k,A[q+2]*k);continue}const o_=v>=0&&night?px(u(x),v):-1,tr=v<dip[x]&&!(o_>=0&&A[o_]+A[o_+1]+A[o_+2]>400);const lift=v===dip[x]||v===dip[x]+1?1.3:v===dip[x]-1?.6:1;if(tr)v=3+(v+crown[x])%24;let s=px(u(tr?x+431:x),Math.max(0,Math.min(83,v)));for(let j=1;tr&&night&&j<9&&A[s]+A[s+1]+A[s+2]>330;j++)s=px(u(x+431+j*23),v);const edge=tr&&(y<=top-crown[x]+1||x&&y<top-crown[x-1]+1),k=edge?(night?1.5:1.45):lift;if(A[s]+A[s+1]+A[s+2]<70&&tr&&!night)s=px(u(x),6);set(x,y,Math.min(255,A[s]*k),Math.min(255,A[s+1]*k),Math.min(255,A[s+2]*k))}
  // the ground: which stripe, line or number lies under each pixel, painted with grass grain at the game's own size
  const bandU=(n)=>{const b=((n%2)+2)%2;return 192+64*(b?5:4)+6},num=(X,d)=>{for(let y=10;y<=90;y+=10){const x=OWN+y*8;if(Math.abs(X-x)>13)continue;for(const s of[1,-1]){const v=s*(d-MID)+0,dd=(141-v)/3.1;if(dd<-3||dd>3)continue;const n=String(y>50?100-y:y),w=(X-x)*s/3.3;const col=Math.floor(w+3.5),row=Math.floor((dd+3)/1.2);if(col<0||col>6||col===3||row<0||row>4)continue;const ch=n[col>3?1:0],bit=2-(col%4);if(+DG[ch][row]>>bit&1)return 1}}return 0};
  for(let y=base;y<HH;y++){const k=(y+.5-SKY-c.hz)/c.z,f=c.F/k,X=c.x+f,f2=c.F/((y+1.5-SKY-c.hz)/c.z),dx=f-f2,near=Math.min(1,k/2.4),haze=Math.max(0,.34-k*.2);
    for(let x=0;x<W;x++){const d=MID+(x+.5-W/2)/k,out=Math.abs(d-MID)>HALFW,h=hash(x,y),rag=(h-.5)*.8/k,inEnd=X>GOAL&&X<POST&&!out,own=X<OWN&&X>40&&!out;
      const on=(p,t)=>Math.abs(X+rag*dx*k*.4-p)<Math.max(t,dx*.55),side=(p,t)=>Math.abs(d-p+rag)<Math.max(t,.55/k);let white=0;
      if(!out||Math.abs(d-MID)<HALFW+4){const m=Math.round((X-OWN)/40)*40+OWN;if(m>=OWN&&m<=GOAL&&!out&&on(m,m===GOAL||m===OWN?2.4:1.1))white=1;if(on(POST,2.4))white=1;if(X<POST&&(side(MID-HALFW-2,2.6)||side(MID+HALFW+2,2.6)))white=1;
        if(!white&&!out&&X>OWN&&X<GOAL){const yd=Math.round((X-OWN)/8)*8+OWN;if((yd-OWN)%40&&k>.75&&on(yd,.7)&&[MID-25,MID+25,MID-207,MID+207].some(q=>Math.abs(d-q)<2.6))white=1;else if(num(X,d))white=1}}
      if(o.los&&!out&&!white&&Math.abs(X-o.los)<Math.max(1,dx*.5)){const q=night?[96,170,255]:[122,184,240];set(x,y,...q);continue}
      let uu,vv;const gx=x+Math.floor(y/37)*13,gy=y;
      if(inEnd!==!!o.home&&(inEnd||own)){uu=1480+gx%104;vv=100+gy%280}else if(inEnd||own){uu=68+gx%110;vv=100+gy%280}else if(out||X>POST){uu=4+gx%52;vv=100+gy%280}else{const n=Math.floor((X-OWN)/40);uu=bandU(n)+gx%50;vv=148+gy%66}
      let s=px(uu,vv),stripe=inEnd||own||out||X>POST?1:Math.floor((X-OWN)/40)&1?1.07:.9,r=A[s],q=A[s+1],b=A[s+2];if(!white&&!inEnd&&!own&&!out&&X<POST&&r>205&&b>150){s=px(uu,(vv+3));r=A[s];q=A[s+1];b=A[s+2]}
      if(white&&h<.93){const e=h*34;r=night?226-e*.5:250-e*.6;q=night?232-e*.5:240-e;b=night?238-e*.4:214-e*1.4;const q2=Math.min(.45,Math.max(0,1.25-k)*.8),t=night?[78,140,84]:[134,160,58];r+=(t[0]-r)*q2;q+=(t[1]-q)*q2;b+=(t[2]-b)*q2}
      // far grass loses its grain and warms toward the light, near grass keeps full contrast
      if(!white){const m=inEnd?(night?[52,96,150]:[72,120,160]):null;if(!inEnd){const t=night?[78,140,84]:[134,160,58];for(const[j,v]of[r,q,b].entries()){const z=v+(t[j]-v)*haze*1.6;if(j===0)r=z;else if(j===1)q=z;else b=z}}}
      const mid=1-Math.abs(x-W/2)/(W/2)*.0,low=y-SKY>H-26?1-(y-SKY-H+26)/26*.16:1;const sh=white?low:low*stripe;set(x,y,Math.min(255,r*sh),Math.min(255,q*sh),Math.min(255,b*sh))}}
  g.putImageData(im,0,0);
  // a band of shade where the stands meet the grass
  g.fillStyle='rgba(16,18,46,.34)';g.fillRect(0,base,W,2);g.fillStyle='rgba(16,18,46,.18)';g.fillRect(0,base+2,W,2);return cv}
// uprights: gold bars with a dark edge and a lit left side, a padded post and two ribbons that show the wind
function posts(w,L,t,wind,night,lit){const[x0,y0,k]=L.at(POST,MID,0),yb=Math.round(L.at(POST,MID,BAR)[1]),yt=Math.round(L.at(POST,MID,BAR+TALL)[1]),xl=Math.round(L.at(POST,MID-HALF)[0]),xr=Math.round(L.at(POST,MID+HALF)[0]),x=Math.round(x0),y=Math.round(y0),n=k>1.15?3:2;
  const D='#2a1a1c',G=night?'#e8c23c':'#f2b632',Hi=lit?'#fffbe0':night?'#fff3b0':'#ffe58a',Lo=night?'#a37a1e':'#b87420',f=(a,b,c,d,e)=>{w.fillStyle=e;w.fillRect(a,b,c,d)};
  w.fillStyle='rgba(16,18,46,.38)';w.fillRect(x-2,y-1,Math.round(18*k),2);
  const v=(X,a,b)=>{f(X-1,a-1,n+2,b-a+2,D);f(X,a,n,b-a,G);f(X,a,1,b-a,Hi);if(n>2)f(X+n-1,a,1,b-a,Lo)};
  v(x-(n>>1),yb,y);v(xl-(n>>1),yt,yb+n);v(xr-(n>>1),yt,yb+n);f(xl-1,yb-1,xr-xl+2,n+2,D);f(xl-(n>>1),yb,xr-xl+n,n,G);f(xl-(n>>1),yb,xr-xl+n,1,Hi);
  f(xl-(n>>1),yt,1,yb-yt,Hi);f(xr-(n>>1),yt,1,yb-yt,Hi);f(x-(n>>1),yb+n,n,1,Lo);
  const ph=Math.round(15*k),pw=Math.max(5,Math.round(5.4*k)),pl=x-(pw>>1);f(pl-1,y-ph-1,pw+2,ph+2,'#1a1c2c');f(pl,y-ph,pw,ph,night?'#2a5d8e':'#2f6aa0');f(pl,y-ph,1,ph,night?'#9db7ff':'#ffce86');f(pl+pw-1,y-ph,1,ph,'#183656');
  for(const X of[xl,xr]){const s=wind[1],a=Math.min(1,Math.abs(s)/40),l=Math.round(5+3*k);for(let i=0;i<l;i++){const X2=X+(n>>1)*Math.sign(s||1)+Math.round(Math.sign(s)*i*a),Y2=yt-1+Math.round(i*(1-a)*1+Math.sin(t*9+i*.9+X)*(.4+a)*(i/l));f(X2,Y2,1,2,i%4<2?'#ff6a3c':'#ffd257')}}}
// the ball: an egg turning end over end, white rings, dark edge
function ball(w,x,y,k,ang,up){const rx=Math.max(1,1.75*k),q=Math.abs(Math.cos(ang)),ry=Math.max(1,(1.75+1.45*(up?1:q))*k),X=Math.round(x),Y=Math.round(y),inn=(i,j)=>(i/(rx+.2))**2+(j/(ry+.2))**2<=1,R=Math.ceil(ry)+1;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(inn(i,j)){let c='#c0672c';if(i<-rx*.3&&j<ry*.2)c='#ee9550';else if(i>rx*.35||j>ry*.6)c='#8f4420';if(rx>=2.4&&ry>rx*1.25&&Math.abs(Math.abs(j)-ry*.58)<.6)c='#fff6dc';if(rx>=2.4&&i===0&&Math.abs(j)<ry*.35)c='#fff6dc';if(rx<1.6&&j<0)c='#ee9550';w.fillStyle=c}else if(inn(i-1,j)||inn(i+1,j)||inn(i,j-1)||inn(i,j+1))w.fillStyle='#1a1c2c';else continue;w.fillRect(X+i,Y+j,1,1)}}
function shade(w,x,y,rx,a){x=Math.round(x);y=Math.round(y);rx=Math.max(1,Math.round(rx));const ry=Math.max(1,Math.round(rx*.38));w.fillStyle=`rgba(16,18,46,${a})`;for(let j=-ry;j<=ry;j++){const q=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.4))**2)));w.fillRect(x-q,y+j,2*q+1,1)}}
return{lens,bake,posts,ball,shade,hash,GOAL,OWN,MID,POST,BACK,BAR,HALF,TALL,SKY}})();
