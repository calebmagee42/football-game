// The view from behind the kicker: a true perspective camera over the same field. Units are the game's (8 to a yard) in all three directions,
// so size, height and distance on screen all come from one lens. x runs upfield, d across, z up.
const Behind=(()=>{
const OWN=120,GOAL=920,TOP=0,BOT=427,MID=213,BAR=26.7,HALF=24.7,TALL=80,POST=GOAL+80,NEAR=12;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=c=>`rgb(${c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join()})`,lerp=(a,b,t)=>a+(b-a)*t;
const KIT={home:{H:'#d9482b',J:'#d9482b',N:'#fff1d6',P:'#fff1d6',O:'#d9482b',W:'#fff1d6'},riv:{H:'#24507a',J:'#2a5d8e',N:'#f2b632',P:'#c9d3dc',O:'#24507a',W:'#f2b632'},ref:{H:'#f4f1e6',J:'#f4f1e6',N:'#1d1f29',P:'#20222c',O:'#20222c',W:'#c98a5b'}},SKIN=['#c98a5b','#8d5a3b','#e0a878','#6f4530'];
const DG={1:'62227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717',0:'75557'};
const soil={};let noise=null;
// the colour of the ground comes from the painted field, so both moods match the side view
function ground(mood,art){if(soil[mood])return soil[mood];const c=art.getContext('2d'),d=c.getImageData(0,252,1664,30).data,o=[];for(let x=0;x<1664;x++){const s=[0,0,0];for(let y=0;y<30;y++)for(let i=0;i<3;i++)s[i]+=d[(y*1664+x)*4+i];o.push(s.map(v=>v/30))}
  const m=[];for(let b=0;b<24;b++){const a=120*1.6+b*53.33*0+0;m.push(a)}                                      // bands are cut below, away from the painted lines
  const at=x=>o[Math.max(0,Math.min(1663,Math.round(x*1.6)))],band=x=>{if(x<40||x>1000)return at(x<40?20:1020);if(x<OWN)return at(80);if(x>GOAL)return at(960);const b=Math.floor((x-OWN)/40)*40+OWN+20;return mix(at(b-7),at(b+7),.5)};
  return soil[mood]={band}}
function grain(){if(noise)return noise;noise=document.createElement('canvas');noise.width=noise.height=256;const c=noise.getContext('2d'),i=c.createImageData(256,256);let s=7;for(let k=0;k<65536;k++){s=s*48271%2147483647;const v=s/2147483647;i.data[k*4]=i.data[k*4+1]=i.data[k*4+2]=v<.5?0:255;i.data[k*4+3]=Math.abs(v-.5)*2>.45?(v<.5?46:26):0}c.putImageData(i,0,0);return noise}
// cam: x, d, z, tilt (pixels the horizon has moved down); side is -1 when the picture is mirrored for the other team
function lens(cam,VW,VH){const F=VW*.92*(cam.wide||1),HZ=VH*.36+cam.tilt;return{F,HZ,VW,VH,at:(x,d,z=0)=>{const f=Math.max(NEAR,x-cam.x),k=F/f;return[VW/2+cam.side*(d-cam.d)*k,HZ+(cam.z-z)*k,k,x-cam.x]}}}
function field(w,L,cam,o){const{VW,VH,HZ,F}=L,g=ground(o.mood,o.art),night=o.mood==='night',hz=Math.round(HZ);
  const sky=w.createLinearGradient(0,hz-150,0,hz);sky.addColorStop(0,night?'#070914':'#5a4a78');sky.addColorStop(.6,night?'#11162c':'#d98a5c');sky.addColorStop(1,night?'#1b2442':'#ffce86');w.fillStyle=sky;w.fillRect(0,0,VW,Math.max(0,hz+2));
  // the stand behind the end zone, cut from the same crowd, standing 24 yards behind the goal posts
  const far=POST+200,p=L.at(far,MID),k=p[2],hgt=150*k,sw=VW/k*1.5,W=o.art.width;let sx=((cam.d*1.6+400)%600+600)%600;w.imageSmoothingEnabled=false;
  const n=Math.ceil(sw/900);for(let i=0;i<n;i++){const part=Math.min(900,sw-i*900);const x0=i*900/sw*VW,ww=part/sw*VW+1;w.save();if(i&1){w.translate(x0+900/sw*VW,0);w.scale(-1,1);w.drawImage(o.art,sx+900-part,0,part,70,900/sw*VW-ww,p[1]-hgt,ww,hgt)}else w.drawImage(o.art,sx,0,part,70,x0,p[1]-hgt,ww,hgt);w.restore()}
  const base=Math.max(0,Math.floor(p[1]));
  for(let y=base;y<VH;y++){const f=F*cam.z/Math.max(.6,y+.5-HZ),X=cam.x+f,c=g.band(X),haze=Math.min(.42,f/2200);w.fillStyle=css(mix(c,night?[24,34,62]:[255,190,110],haze));w.fillRect(0,y,VW,1);
    const kk=F/f,cell=kk*1.5;if(cell>.7){const sw=Math.min(256,VW/cell),r=((Math.floor(X/1.5)%256)+256)%256;w.globalAlpha=Math.min(1,cell/2)*.8;const s0=((Math.floor(cam.d/1.5)%97)+97)%97;for(let x=0,s=s0;x<VW;x+=sw*cell,s+=61)w.drawImage(grain(),s%(257-sw|0||1),r,sw,1,x,y,sw*cell+1,1);w.globalAlpha=1}}
  // out of bounds is darker rough
  const quad=(x0,d0,x1,d1,col,a=1)=>{if(x1<=cam.x+NEAR)return;x0=Math.max(x0,cam.x+NEAR+1);const P=[L.at(x0,d0),L.at(x0,d1),L.at(x1,d1),L.at(x1,d0)];w.globalAlpha=a;w.fillStyle=col;w.beginPath();for(const q of P)w.lineTo(q[0],q[1]);w.fill();w.globalAlpha=1};
  quad(cam.x,-900,far,TOP,'rgba(20,26,14,1)',.38);quad(cam.x,BOT,far,1340,'rgba(20,26,14,1)',.38);
  const white='#fff4dc',lineX=(x,t,c=white,a=.9)=>{const k=L.at(x,MID)[2],m=Math.max(t,.9/k*Math.max(1,(x-cam.x)/cam.z*.9));quad(x-m/2,TOP,x+m/2,BOT,c,a)};
  for(let x=OWN;x<=GOAL;x+=40)lineX(x,x===OWN||x===GOAL?2.6:1.2);lineX(40,2.6);lineX(POST,2.6);
  for(const d of[TOP,BOT]){const s=d?1:-1;quad(Math.max(40,cam.x),d,POST,d+s*4,white,.92)}
  for(let x=OWN+8;x<GOAL;x+=8){if((x-OWN)%40===0||x<cam.x+20||x>cam.x+420)continue;for(const d of[MID-25,MID+25,TOP+6,BOT-6])quad(x-.6,d-2.6,x+.6,d+2.6,white,.8)}
  for(let y=10;y<=90;y+=10){const x=OWN+y*8;if(x<cam.x+30||x>cam.x+620)continue;const num=String(y>50?100-y:y);for(const top of[1,0]){const d0=top?TOP+58:BOT-58,s=top?1:-1;     // painted to be read from each sideline
      [...num].forEach((ch,i)=>[...DG[ch]].forEach((r,j)=>{for(let c=0;c<3;c++)if(+r>>(2-c)&1){const u=((i*4+c)-3.5)*3.2*-s,v=(j-2.5)*5*-s;quad(x+Math.min(u,u+3.2*-s)+0,d0+v-5*(s>0),x+Math.max(u,u+3.2*-s),d0+v+5*(s<0),white,.82)}}))}}
  if(o.los)quad(o.los-1,TOP,o.los+1,BOT,'#5aaaff',.55);if(o.gain&&o.gain<GOAL)quad(o.gain-1,TOP,o.gain+1,BOT,'#ffd257',.75);
  L.quad=quad}
function posts(w,L,front){const seg=(a,b,c,r)=>{const p=L.at(...a),q=L.at(...b);w.lineCap='round';for(const[col,m]of[['#2a1f0c',2],[c,0]]){w.strokeStyle=col;w.lineWidth=Math.max(1.6,r*p[2])+m;w.beginPath();w.moveTo(p[0],p[1]);w.lineTo(q[0],q[1]);w.stroke()}};
  L.quad(POST-2,MID-HALF,POST+3,MID+HALF,'#101420',.3);seg([POST+8,MID,0],[POST+8,MID,BAR-5],'#c79a1e',2.4);seg([POST+8,MID,BAR-5],[POST,MID,BAR],'#c79a1e',2);
  seg([POST,MID-HALF,BAR],[POST,MID+HALF,BAR],'#ffd23e',1.7);for(const s of[-1,1])seg([POST,MID+s*HALF,BAR],[POST,MID+s*HALF,BAR+TALL],'#ffd23e',1.5)}
// ---------- a jointed man in three dimensions ----------
function man(w,L,p,o){
  const S=1.16,c0=Math.cos(o.yaw),s0=Math.sin(o.yaw),P=(f,r,z)=>[p.x+(f*c0-r*s0)*S,p.d+(f*s0+r*c0)*S,p.z+z*S],kit=KIT[o.team],skin=o.team==='ref'?'#c98a5b':SKIN[(p.skin||1)-1],b=1+Math.max(-.12,Math.min(.4,((p.m||220)-215)/260)),parts=[],add=(a,q,r,c,x)=>parts.push({a,b:q,r:r*S,c,...x});
  const run=Math.min(1,Math.hypot(p.vx,p.vd)/45),ph=(p.phase||0)/8*6.283;let hip=8.4,lean=.6+run*2.6,sh=13.6,feet,hands,head;
  const foot=(u)=>{const s=Math.sin(ph+u),c=Math.cos(ph+u);return[s*5.4*run,Math.max(0,c)*3.6*run]};
  feet=[foot(0),foot(3.14)];hands=[[-feet[0][0]*.75+1.5,3.1,9+run],[-feet[1][0]*.75+1.5,3.1,9+run]];
  if(o.pose==='set'){hip=6.6;lean=6.2;sh=8.8;feet=[[-2.4,0],[1.2,0]];hands=[[8.4,1.6,.8],[4,3.2,5]]}
  else if(o.pose==='ready'){hip=7.4;lean=3.2;sh=12.2;hands=[[3.6,2.6,7],[3.6,2.6,7]]}
  else if(o.pose==='block'){hip=7.2;lean=3.6;sh=12;hands=[[7.6,2.4,11.4],[7.6,2.4,11.4]]}
  else if(o.pose==='hold'){hip=3.6;lean=2.4;sh=8.6;feet=[[-4.4,0],[3.4,0]];hands=[[6,-1,o.u?5:2.6],[5,2.4,5]]}
  else if(o.pose==='kick'){const u=o.u,a=u<.35?lerp(-1.25,-.2,u/.35):u<1?lerp(-.2,1.35,(u-.35)/.65):1.35,l=8.2,down=u>1?Math.min(1,(u-1)*1.4):0;hip=8.4;lean=lerp(1.2,-1.6,Math.min(1,u))+down*2.4;feet=[[lerp(0,1,down),0],[lerp(Math.sin(a)*l,2,down),lerp(Math.max(0,8.4-Math.cos(a)*l),0,down)]];hands=[[lerp(3,-2,u),5.2,12.5],[lerp(-3,3.4,Math.min(1,u)),4.6,12]]}
  else if(o.pose==='punt'){hands=[[6,1.2,8.6],[6,1.2,8.6]];lean=1.8}
  if(p.down){hip=2.4;sh=2.8;lean=5.4;feet=[[-7,.4],[-6,.8]];hands=[[7,3.5,1],[5,3,1]]}
  const side=[-1,1],hp=side.map(s=>P(0,s*1.7*b,hip)),shd=side.map(s=>P(lean,s*3.5*b,sh));
  side.forEach((s,i)=>{const f=feet[i],A=P(f[0],s*2.1*b,f[1]+.9),l=Math.hypot(f[0],hip-f[1]),bend=Math.sqrt(Math.max(0,20-l*l/4)),kx=f[0]/2+bend*.85,K=P(kx,s*2*b,(hip+f[1]+.9)/2+Math.abs(bend)*.12);add(hp[i],K,1.75*b,kit.P);add(K,A,1.3*b,kit.O);add(A,P(f[0]+1.9,s*2.2*b,f[1]+.5),.95,'#2f3347')});
  add(P(0,0,hip+.6),P(lean*.55,0,(hip+sh)/2),2.9*b,kit.J);add(P(lean*.35,0,(hip+sh)/2-.4),P(lean,0,sh-.6),3.25*b,kit.J,{chest:1});add(shd[0],shd[1],1.95*b,kit.J);
  side.forEach((s,i)=>{const h=hands[i],H=P(h[0]+(o.pose==='set'?0:lean*.25),s*h[1],h[2]),E=P((h[0]+lean)/2-1.4,s*(h[1]+3.6*b)/2+s*1.1,(h[2]+sh)/2-1.1);add(shd[i],E,1.35*b,kit.J);add(E,H,1.1*b,skin);add(H,H,1.15,kit.W)});
  const hz=sh+(o.pose==='set'?2.6:3.7)*(p.down?.2:1),hf=lean+(o.pose==='set'?1.9:.5);head=P(hf,0,hz);const nose=P(hf+1.5,0,hz-.3);
  for(const q of parts){const A=L.at(...q.a),B=L.at(...q.b);q.A=A;q.B=B;q.f=(A[3]+B[3])/2}
  const H=L.at(...head),k=H[2];if(H[3]<NEAR+4)return;parts.push({head:1,f:H[3]});parts.sort((a,b)=>b.f-a.f);
  const s=L.at(p.x,p.d,0);w.fillStyle='rgba(14,16,38,.42)';w.beginPath();w.ellipse(s[0]+5*k,s[1],7.6*k,Math.max(1,2.1*k),0,0,7);w.fill();
  const back=Math.cos(o.yaw)>0,lit=o.night?[190,215,255]:[255,214,140];w.lineCap='round';
  const stroke=(A,B,r,c)=>{w.strokeStyle=c;w.lineWidth=r;w.beginPath();w.moveTo(A[0],A[1]);w.lineTo(B[0]+.01,B[1]);w.stroke()};
  const digits=(x,y,u)=>{if(u<.55)return;const n=String(o.num),W=n.length*4-1;w.fillStyle=kit.N;[...n].forEach((ch,i)=>[...DG[ch]].forEach((r,j)=>{for(let q=0;q<3;q++)if(+r>>(2-q)&1)w.fillRect(x+(i*4+q-W/2)*u,y+(j-2.5)*u*1.15,u+.4,u*1.15+.4)}))};
  for(const q of parts){
    if(q.head){const r=2.75*S*k,x=H[0],y=H[1],N=L.at(...nose);w.fillStyle='#1a1c2c';w.beginPath();w.arc(x,y,r+Math.min(1.6,.5+r*.09),0,7);w.fill();w.fillStyle=kit.H;w.beginPath();w.arc(x,y,r,0,7);w.fill();
      if(!back){w.fillStyle=skin;w.beginPath();w.ellipse(x,y+r*.24,r*.62,r*.55,0,0,7);w.fill();if(r>4){w.strokeStyle='#d5dae0';w.lineWidth=Math.max(1,r*.13);for(const v of[.18,.52]){w.beginPath();w.moveTo(x-r*.66,y+r*v);w.lineTo(x+r*.66,y+r*v);w.stroke()}}}
      if(o.team!=='ref'){w.strokeStyle=kit.W;w.lineWidth=r*.34;w.beginPath();w.moveTo(x,y-r*.93);w.quadraticCurveTo(lerp(x,N[0],.1),y-r*.5,x,back?y+r*.75:y-r*.42);w.stroke()}
      w.fillStyle=css([...lit]);w.globalAlpha=.4;w.beginPath();w.arc(x-r*.36,y-r*.4,r*.32,0,7);w.fill();w.globalAlpha=1;continue}
    const r0=q.r*(q.A[2]),r1=q.r*2*(q.A[2]+q.B[2])/2,out=Math.min(1.7,.6+r0*.09)*2,c=hex(q.c);
    stroke(q.A,q.B,r1+out,'#1a1c2c');stroke(q.A,q.B,r1,css(mix(c,[20,16,40],.2)));stroke([q.A[0]-r0*.16,q.A[1]-r0*.14],[q.B[0]-r0*.16,q.B[1]-r0*.14],r1*.74,css(c));if(r0>1.6){w.globalAlpha=.42;stroke([q.A[0]-r0*.5,q.A[1]-r0*.36],[q.B[0]-r0*.5,q.B[1]-r0*.36],Math.max(1,r1*.17),css(mix(c,lit,.75)));w.globalAlpha=1}
    if(q.chest)q.mark=1}
  if(!p.down&&o.pose!=='hold'&&o.team!=='ref'&&(back||o.pose!=='set')){const m=L.at(...P(lean*.72+(back?-3.4:3.4),0,(hip+sh)/2+1.4));digits(m[0],m[1],k*.86)}}
// the football: a spinning oval with laces and a shadow straight below it, which is what tells you how high and how far it is
function ball(w,L,b){const s=L.at(b.x,b.y,0),p=L.at(b.x,b.y,b.h),k=p[2],r=Math.max(1.5,2.9*k);if(p[3]<NEAR)return p;
  w.fillStyle=`rgba(12,14,34,${Math.max(.2,.6-b.h/260)})`;w.beginPath();w.ellipse(s[0],s[1],Math.max(1.8,r*(1+b.h/160)),Math.max(1,r*.36*(1+b.h/160)),0,0,7);w.fill();
  const a=b.ang||0,squash=.62+.38*Math.abs(Math.cos(a));w.save();w.translate(p[0],p[1]);if(b.tee)w.rotate(0);else w.rotate(Math.sin(a*.37)*.5);w.fillStyle='#1a1c2c';w.beginPath();w.ellipse(0,0,r*.66+1,r*squash+1,0,0,7);w.fill();w.fillStyle='#b4602a';w.beginPath();w.ellipse(0,0,r*.66,r*squash,0,0,7);w.fill();
  w.fillStyle='#e08a45';w.beginPath();w.ellipse(-r*.18,-r*squash*.2,r*.3,r*squash*.55,0,0,7);w.fill();if(r>3){w.fillStyle='#fff6dc';if(Math.sin(a)>-.2)w.fillRect(-r*.08,-r*squash*.45,Math.max(1,r*.16),r*squash*.9);w.fillRect(-r*.5,-r*squash*.72,r,Math.max(1,r*.13));w.fillRect(-r*.5,r*squash*.6,r,Math.max(1,r*.13))}w.restore();return p}
return{lens,field,posts,man,ball,BAR,HALF,TALL,POST}})();
