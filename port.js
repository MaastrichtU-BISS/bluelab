// Pixel-art port for the BlueLab home page: ships dock, cranes unload, trucks and a train move the boxes.
(function(){

const cv=document.getElementById('port'),main=cv.getContext('2d');
let g=main,W=640,H=360,OX,OY,bgc,spk=[],T=0,paused=false,spd=1;
const L=.5,HZ=3.5,CR='#f05a3c',K=1.5;
const PAL=['#e8833a','#2f9c95','#c8453b','#f2c14e','#3b6fb6','#e9eef2','#7b5ea7','#4a9d5b'];
const HULLS=['#24476b','#8c2f39','#2b5d4f','#3a3f58'];
const CABS=['#f2c14e','#ffffff','#3b6fb6','#e8833a','#c8453b'];
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const R=a=>a[Math.floor(Math.random()*a.length)];
const P=(x,y,z=0)=>[Math.round(OX+(x-y)*8*K),Math.round(OY+(x+y)*4*K-z*8*K)];
const memo={};
function S(c,f){const k=c+f;if(!memo[k]){const n=parseInt(c.slice(1),16);memo[k]=`rgb(${(n>>16)*f|0},${(n>>8&255)*f|0},${(n&255)*f|0})`}return memo[k]}
function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath();g.fill()}
function box(x,y,z,w,d,h,c){
  poly(S(c,.62),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x+w,y+d,z),P(x+w,y,z));
  poly(S(c,.8),P(x,y+d,z+h),P(x+w,y+d,z+h),P(x+w,y+d,z),P(x,y+d,z));
  poly(c,P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h));
}
function cbox(x,y,z,w,d,h,c){
  box(x,y,z,w,d,h,c);
  const r=S(c,.64),n=Math.round(w*4);
  for(let i=1;i<n;i++){const xi=x+w*i/n;seg(r,P(xi,y+d,z+.08),P(xi,y+d,z+h-.06))}
  seg(S(c,.45),P(x+w,y+d/2,z+.06),P(x+w,y+d/2,z+h-.06));
  seg(S(c,.5),P(x+w,y+d*.25,z+h*.5),P(x+w,y+d*.75,z+h*.5));
}
function flat(c,x,y,w,d,z=L){poly(c,P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z))}
function seg(c,a,b){g.strokeStyle=c;g.lineWidth=1;g.beginPath();g.moveTo(a[0]+.5,a[1]+.5);g.lineTo(b[0]+.5,b[1]+.5);g.stroke()}
function ell(c,x,y,rx,ry){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function tank(cx,cy,r,h,c){
  const[a,b]=P(cx,cy,L),rx=r*11.3*K,ry=r*5.66*K,hh=h*8*K;
  ell(S(c,.62),a,b,rx,ry);g.fillStyle=S(c,.62);g.fillRect(a-rx,b-hh,rx*2,hh);
  g.fillStyle=S(c,.82);g.fillRect(a-rx,b-hh,rx,hh);
  ell(c,a,b-hh,rx,ry);ell(S(c,.88),a,b-hh,rx*.55,ry*.55);
}
function tree(x,y){const[a,b]=P(x,y,L);ell('rgba(60,90,60,.18)',a+3,b,7,3);g.fillStyle='#7a5a3a';g.fillRect(a-1,b-6,2,6);ell('#4f9650',a,b-10,6,6);ell('#5aa35a',a-1,b-11,5,4);ell('#7cc26f',a-2,b-13,2,2)}

/* static scene, drawn once into an offscreen canvas */
function buildBg(){
  bgc=document.createElement('canvas');bgc.width=W;bgc.height=H;g=bgc.getContext('2d');seed=11;
  flat('#7fcdf0',-60,18,170,70,0);flat('#8fd6f5',-60,18,170,22,0);flat('#a9e2f8',-60,18,170,2.2,0);
  flat('#e7e2d7',-60,-60,170,78);
  poly('#b7ae9f',P(-60,18,L),P(110,18,L),P(110,18,0),P(-60,18,0));
  for(let x=-60;x<110;x+=2.2)poly('#3d4247',P(x,18,L-.05),P(x+.35,18,L-.05),P(x+.35,18,.05),P(x,18,.05));
  flat('#b4dc98',-60,-60,170,34);
  flat('#dcd6ca',-60,1,170,10);
  flat('#c2b7a5',-60,11.2,170,1.2);
  for(let x=-60;x<110;x+=.7)flat('#8a7a64',x,11.3,.18,1);
  flat('#6b7077',-60,11.5,170,.08);flat('#6b7077',-60,12,170,.08);
  flat('#9aa3ad',-60,12.8,170,2.2);
  for(let x=-60;x<110;x+=2.5)flat('#f4d86e',x,13.86,1.2,.08);
  flat('#d0cabe',-60,15.2,170,2.8);
  flat('#7d7f83',-60,15.52,170,.07);flat('#7d7f83',-60,17.72,170,.07);
  for(let x=-60;x<110;x+=3)flat('#ffffff',x,16.6,1.6,.05);
  for(const y of[3.75,7.05])for(let x=-60;x<110;x+=3)flat('#f7f4ee',x,y,1.6,.06);
  const it=[],add=(k,f)=>it.push([k,f]);
  for(const y of[1.6,2.7,4.9,6,8.2,9.3])for(let x=-16;x<34;x+=2.25){
    if(rnd()<.12)continue;
    const n=1+Math.floor(rnd()*4),cs=Array.from({length:n},()=>PAL[Math.floor(rnd()*PAL.length)]);
    add(x+y+1.5,()=>cs.forEach((c,k)=>cbox(x,y,L+k*.55,2,1,.55,c)));
  }
  add(37+4+3,()=>{
    flat('#a9b3bb',36.6,8.8,7,1.6);
    box(37,4,L,6,5,.3,'#cfd6dc');box(37.4,4.4,L+.3,5.2,4.2,2.6,'#6fb7e0');
    for(let k=1;k<4;k++){const z=L+.3+k*.65;poly('#e9f6fd',P(37.4,8.6,z),P(42.6,8.6,z),P(42.6,8.6,z-.12),P(37.4,8.6,z-.12));poly('#d6eefb',P(42.6,4.4,z),P(42.6,8.6,z),P(42.6,8.6,z-.12),P(42.6,4.4,z-.12))}
    flat('#f4f8fb',37.6,4.6,4.8,3.8,L+2.9);box(38.2,5.2,L+2.9,1.2,1,.4,'#b8c3cb');
  });
  for(let i=0;i<5;i++){const x=-22+i*9.5;add(x+3.75-9+2.75,()=>{
    box(x,-9,L,7.5,5.5,1.7,'#dfe5ea');box(x,-7.1,L+1.7,7.5,1.7,.35,'#a9bccb');
    for(let d=0;d<3;d++){const a=x+.8+d*2.3;poly('#8795a1',P(a,-3.5,L+1.1),P(a+1.3,-3.5,L+1.1),P(a+1.3,-3.5,L),P(a,-3.5,L))}
  })}
  for(const[cx,cy]of[[31,-7.5],[35.5,-7.5],[40,-7.5],[44.5,-7.5],[33.3,-2.8],[37.8,-2.8],[42.3,-2.8]])add(cx+cy,()=>tank(cx,cy,1.7,1.5,'#f6f3ec'));
  const city=['#f2d7c4','#cfe3ef','#f6e7b4','#d9d2e9','#e4efe0','#f5d0d0'];
  for(let y=-24;y<-13;y+=4)for(let x=-34;x<62;x+=4){
    const r=rnd();
    if(r<.22){const tx=x+1+rnd()*2,ty=y+1+rnd()*2;add(tx+ty,()=>tree(tx,ty));continue}
    const h=.7+rnd()*2.4,c=city[Math.floor(rnd()*city.length)];
    add(x+y+3,()=>{box(x,y,L,3,3,h,c);flat(S(c,.9),x+.4,y+.4,2.2,2.2,L+h);for(let z=L+.35;z<L+h-.2;z+=.5)for(let wx=x+.35;wx<x+2.8;wx+=.8){poly(S(c,.55),P(wx,y+3,z+.25),P(wx+.4,y+3,z+.25),P(wx+.4,y+3,z),P(wx,y+3,z));poly(S(c,.45),P(x+3,y+wx-x,z+.25),P(x+3,y+wx-x+.4,z+.25),P(x+3,y+wx-x+.4,z),P(x+3,y+wx-x,z))}});
  }
  for(let i=0;i<170;i++){const x=-50+rnd()*130,y=-58+rnd()*32;add(x+y,()=>tree(x,y))}
  for(let x=33.5;x<47;x+=1.6)add(x+11.5,()=>tree(x,11.5-.9));
  add(30+(-12)+.5,()=>{box(29.6,-12.4,L,1,1,.4,'#b8b0a2');for(let k=0;k<6;k++)box(29.8,-12.2,L+.4+k*.6,.6,.6,.6,k%2?'#ffffff':'#c8453b')});
  it.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
  flat('#9aa3ad',-60,-12.4,92,1.3);for(let x=-60;x<32;x+=2.5)flat('#f4f8fb',x,-11.8,1.1,.06);
  for(let x=-60;x<110;x+=3)box(x,17.8,L,.2,.2,.18,'#4a4f55');
  for(let x=-58;x<110;x+=7.5){box(x,15.3,L,.12,.12,2.6,'#8a929a');box(x-.1,15.2,L+2.6,.45,.3,.12,'#5d656d');const[a,b]=P(x+.1,15.35,L+2.55);g.fillStyle='rgba(255,240,170,.9)';g.fillRect(a-1,b,3,1)}
  [['#c8453b',37],['#3b6fb6',38.6],['#e9eef2',40.2],['#4a9d5b',41.8]].forEach(([c,x])=>{box(x,9,L,1,1.2,.3,c);box(x+.15,9.15,L+.3,.7,.9,.22,S(c,.9));poly('#bfe6fa',P(x+.15,10.05,L+.52),P(x+.85,10.05,L+.52),P(x+.85,10.05,L+.34),P(x+.15,10.05,L+.34))});
  g=main;
  spk=[];seed=5;for(let i=0;i<170;i++)spk.push({x:-40+rnd()*150,y:19+rnd()*52,p:rnd()*6.3});
}

/* moving parts */
const berths=[4,24];
const bayX=(s,i)=>s.x+2.4+i*2.05,rowY=(s,j)=>s.y+.45+j*1.05;
function cargo(){return Array.from({length:6},()=>[0,1].map(()=>Array.from({length:1+Math.floor(Math.random()*2.4)},()=>R(PAL))))}
const ships=[{b:0,x:4,y:20.4,st:'work',hull:HULLS[0],cargo:cargo(),t:0,v:0},{b:1,x:-26,y:26.5,st:'in',hull:HULLS[1],cargo:cargo(),t:0,v:2}];
const cranes=[0,1].flatMap(b=>[0,1].map(k=>{const px=berths[b]+2.35+k*6.15;return{b,k,x:px,px,ty:16.7,hz:HZ,ph:'idle',load:null}}));
let apron=[],road=[],roadT=0,train=null,trainT=3;
const rtgs=[{x:-6,y0:1.25,tx:10,w:0},{x:22,y0:4.55,tx:4,w:0},{x:6,y0:7.85,tx:26,w:0},{x:28,y0:1.25,tx:16,w:1},{x:-12,y0:7.85,tx:0,w:1}];
const workers=Array.from({length:16},(_,i)=>({x:-20+i*4.5,y:15.35+(i%3)*.08,v:(i%2?1:-1)*(.25+.1*(i%3)),c:i%3?'#f28c28':'#f2e04e'}));
const tugs=[{x:-4,y:37.6,tx:2,ty:37.6},{x:-18,y:37.6,tx:-24,ty:37.6}];
const sail={x:40,y:47.5};
const gulls=Array.from({length:11},(_,i)=>({x:i*9-10,y:14+i*3,z:6+i%3,p:i}));
const laneOf=b=>b?15.72:16.66;
const turbines=[[11,38.8],[15.5,41.6],[20,44.4],[7,41.6],[11.5,44.4],[3,44.4]].map(([x,y],i)=>({x,y,a:i*1.3,v:1.1+i*.12}));
const buoys=[[-14,33.1,1],[2,33.1,0],[18,33.1,1],[-6,24.2,0],[34,33.1,0]];
const strad=[{x:-10,v:1.6,c:R(PAL),h:true},{x:20,v:-1.3,c:null,h:false}];
const cars=Array.from({length:7},(_,i)=>({x:-50+i*13,v:(i%2?-1:1)*(2.4+i%3*.4),c:R(CABS)}));
const fisher={x:-20,y:36.1,d:1};
const ferry={x:70};const rv={a:0};const fish=Array.from({length:18},(_,i)=>({x:14+i%6*2.2,y:33.5+Math.floor(i/6)*1.1,p:i}));
const heli={a:0};
let clouds=[{x:60,y:130,s:1},{x:420,y:250,s:1.3},{x:760,y:110,s:.9},{x:240,y:380,s:1.1}];
let pod=null,podT=4,whale=null,whaleT=9,smoke=[];
const remain=(s,k)=>{let n=0;for(let i=k*3;i<k*3+3;i++)for(const r of s.cargo[i])n+=r.length;return n};

function upShip(s,dt){
  const bx=berths[s.b];
  if(s.st==='wait'){if((s.t-=dt)<=0){Object.assign(s,{st:'in',x:-34,y:26.5,cargo:cargo(),hull:R(HULLS),v:2})}}
  else if(s.st==='in'){
    let v=Math.min(2.4,.35+(bx-s.x)*.25);
    const ah=ships.filter(o=>o!==s&&o.st!=='wait'&&o.x>s.x&&o.y>23&&o.y<29.6);
    if(ah.length&&Math.min(...ah.map(o=>o.x))-s.x<19.5)v=0;
    s.v=v;s.x+=v*dt;if(s.x>=bx){s.x=bx;s.v=0;s.st='dock'}
  }
  else if(s.st==='dock'){s.y-=.8*dt;if(s.y<=20.4){s.y=20.4;s.st='work'}}
  else if(s.st==='work'){
    const empty=s.cargo.every(b=>b.every(r=>!r.length));
    const busy=cranes.some(c=>c.b===s.b&&['move','down','up','in'].includes(c.ph));
    if(empty&&!busy){if((s.t+=dt)>1.5){s.t=0;s.st='undock'}}
  }
  else if(s.st==='undock'){
    const block=ships.some(o=>o!==s&&(o.st==='in'||o.st==='out')&&o.x>s.x-21&&o.x<s.x+18&&!(o.st==='out'&&o.x>s.x));
    if(!block){s.y+=.8*dt;if(s.y>=30){s.y=30;s.st='out';s.v=0}}
  }
  else if(s.st==='out'){s.v=Math.min(2.6,s.v+.7*dt);s.x+=s.v*dt;if(s.x>82){s.st='wait';s.t=3+Math.random()*5}}
}
function upCrane(c,dt){
  const s=ships.find(o=>o.b===c.b&&o.st==='work'),lane=laneOf(c.b);
  const mv=(k,t,v)=>{const d=t-c[k];if(Math.abs(d)<=v*dt){c[k]=t;return true}c[k]+=Math.sign(d)*v*dt;return false};
  if(c.ph==='idle'){
    const a=mv('hz',HZ,2),b=mv('ty',lane+.5,3);
    if(!s){mv('x',c.px,2.5);return}
    if(!a||!b)return;
    for(let i=c.k*3;i<c.k*3+3&&c.ph==='idle';i++)for(let j=0;j<2;j++)if(s.cargo[i][j].length){c.tg={i,j};c.s=s;c.ph='move';break}
  }
  else if(c.ph==='move'){const a=mv('x',bayX(c.s,c.tg.i)-.05,2.5),b=mv('ty',rowY(c.s,c.tg.j)+.5,3);if(a&&b)c.ph='down'}
  else if(c.ph==='down'){const st=c.s.cargo[c.tg.i][c.tg.j];if(mv('hz',.9+(st.length-1)*.55,2)){c.load=st.pop();c.ph='up'}}
  else if(c.ph==='up'){if(mv('hz',HZ,2))c.ph='in'}
  else if(c.ph==='in'){if(mv('ty',lane+.5,3))c.ph='wait'}
  else if(c.ph==='wait'){const t=apron.find(t=>t.c===c&&!t.load&&Math.abs(t.x-(c.x-.15))<.02);if(t){c.tr=t;c.ph='drop'}}
  else if(c.ph==='drop'){if(mv('hz',L+.22,2)){c.tr.load=c.load;c.tr.c=null;c.load=null;c.tr=null;c.ph='up2'}}
  else if(c.ph==='up2'){if(mv('hz',HZ,2.2))c.ph='idle'}
}
function update(dt){
  ships.forEach(s=>upShip(s,dt));
  cranes.forEach(c=>upCrane(c,dt));
  for(const c of cranes){
    const s=ships.find(o=>o.b===c.b&&o.st==='work');
    if(!s||!(remain(s,c.k)+(c.load?1:0)))continue;
    if(apron.some(t=>t.c===c&&!t.load))continue;
    const lane=laneOf(c.b),back=apron.filter(t=>t.y===lane).reduce((m,t)=>Math.min(m,t.x),99);
    if(back<-28+3.8)continue;
    apron.push({x:-28,y:lane,dir:1,c,load:null,cab:R(CABS)});
  }
  for(const t of apron){
    const ah=apron.filter(o=>o.y===t.y&&o.x>t.x).reduce((m,o)=>Math.min(m,o.x),1e9);
    let lim=ah-3.6;
    if(t.c&&!t.load){const sx=t.c.x-.15;if(t.x>sx+.05)t.c=null;else lim=Math.min(lim,sx)}
    t.x=Math.max(t.x,Math.min(t.x+4*dt,lim));
  }
  apron=apron.filter(t=>t.x<86);
  if((roadT-=dt)<=0){roadT=.6+Math.random()*1.4;const dir=Math.random()<.5?1:-1;road.push({x:dir>0?-34:80,y:dir>0?13.95:12.95,dir,load:Math.random()<.65?R(PAL):null,cab:R(CABS)})}
  road.forEach(t=>t.x+=t.dir*3.4*dt);road=road.filter(t=>t.x>-40&&t.x<88);
  if(!train){if((trainT-=dt)<=0)train={x:-60,cars:Array.from({length:10},(_,i)=>i?(Math.random()<.85?R(PAL):null):0)}}
  else{train.x+=4.5*dt;if(train.x>110){train=null;trainT=8+Math.random()*6}}
  for(const u of tugs){const dx=u.tx-u.x,dy=u.ty-u.y,d=Math.hypot(dx,dy);if(d<.2){u.tx=-26+Math.random()*29;u.ty=37.4+Math.random()*.6}else{u.x+=dx/d*1.3*dt;u.y+=dy/d*1.3*dt}u.mv=d>=.2}
  for(const r of rtgs){const d=r.tx-r.x;if(Math.abs(d)<.05){if((r.w+=dt)>2.5){r.w=0;r.tx=-12+Math.random()*44}}else r.x+=Math.sign(d)*Math.min(Math.abs(d),1.2*dt)}
  for(const w of workers){w.x+=w.v*dt;if(w.x>48||w.x<-30)w.v*=-1}
  sail.x-=.7*dt;if(sail.x<-36)sail.x=84;
  for(const q of gulls){q.x+=1.1*dt;if(q.x>60)q.x=-30}
  for(const t of turbines)t.a+=t.v*dt;
  for(const c of strad){c.x+=c.v*dt;if(c.x>36||c.x<-18){c.v*=-1;c.c=c.c?null:R(PAL)}}
  for(const c of cars){c.x+=c.v*dt;if(c.x>34)c.x=-58;if(c.x<-58)c.x=34}
  fisher.x+=fisher.d*.45*dt;if(fisher.x>22)fisher.d=-1;if(fisher.x<-26)fisher.d=1;
  ferry.x-=1.5*dt;if(ferry.x<-30)ferry.x=80;rv.a+=dt;
  heli.a+=.22*dt;
  for(const c of clouds){c.x+=9*dt;if(c.x>W+80){c.x=-80;c.y=90+Math.random()*Math.max(200,H-260)}}
  if(!pod){if((podT-=dt)<=0)pod={x:-6+Math.random()*14,y:36.4+Math.random()*.6,t:0}}else if((pod.t+=dt)>3.2){pod=null;podT=5+Math.random()*6}
  if(!whale){if((whaleT-=dt)<=0)whale={x:10+Math.random()*6,y:37+Math.random()*.4,t:0}}else if((whale.t+=dt)>5){whale=null;whaleT=10+Math.random()*10}
  if(Math.random()<dt*3)smoke.push({x:30.1,y:-11.9,z:L+4,t:0});
  for(const p of smoke){p.t+=dt;p.x+=.5*dt;p.z+=.9*dt}smoke=smoke.filter(p=>p.t<4);
}

function drawTruck(t){
  const{x,y}=t;
  if(t.dir>0){box(x,y+.1,L,2.4,.8,.22,'#3d4247');if(t.load)cbox(x+.2,y,L+.22,2,1,.55,t.load);box(x+2.45,y+.05,L,.75,.9,.7,t.cab)}
  else{box(x-.8,y+.05,L,.75,.9,.7,t.cab);box(x,y+.1,L,2.4,.8,.22,'#3d4247');if(t.load)cbox(x+.2,y,L+.22,2,1,.55,t.load)}
}
function drawTrain(){
  for(let i=train.cars.length-1;i>=0;i--){
    const x=train.x-i*2.75;
    if(i===0){box(x,11.45,L,2.5,.7,.95,'#2f9c95');box(x+1.7,11.45,L+.95,.8,.7,.3,'#f2c14e')}
    else{box(x,11.5,L+.1,2.5,.6,.18,'#5b5f66');if(train.cars[i])cbox(x+.25,11.45,L+.28,2,.7,.5,train.cars[i])}
  }
}
function wake(x,y,len){g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<len;k++){const o=(T*3)%1;const[a,b]=P(x-k*.9-o*.9,y+(k%2?.15:-.15)*k*.4,0);g.fillRect(a,b,3,1)}}
function drawShip(s){
  const{x,y}=s,Lh=15,tip=[x+Lh+1.8,y+1.5];
  if(s.v>.3)wake(x,y+1.5,9);
  if(s.st==='work'){for(const[sx,qx]of[[x+.6,x-1.6],[x+14.5,x+16.8]])seg('#4a4f55',P(sx,y+.1,.9),P(qx,17.9,L+.18))}
  box(x,y,0,Lh,3,.9,s.hull);
  poly(S(s.hull,.62),P(x+Lh,y,.9),P(tip[0],tip[1],.9),P(tip[0],tip[1],0),P(x+Lh,y,0));
  poly(S(s.hull,.8),P(x+Lh,y+3,.9),P(tip[0],tip[1],.9),P(tip[0],tip[1],0),P(x+Lh,y+3,0));
  poly('#b8463c',P(x,y+3,.25),P(x+Lh,y+3,.25),P(x+Lh,y+3,0),P(x,y+3,0));
  poly('#b8463c',P(x+Lh,y+3,.25),P(tip[0],tip[1],.25),P(tip[0],tip[1],0),P(x+Lh,y+3,0));
  flat('#c9d2d9',x+.15,y+.15,Lh-.3,2.7,.9);
  poly('#c9d2d9',P(x+Lh-.15,y+.15,.9),P(tip[0]-.3,tip[1],.9),P(x+Lh-.15,y+2.85,.9));
  for(let i=0;i<=6;i++){const hx=x+2.3+i*2.05;seg('#9aa6b0',P(hx,y+.25,.9),P(hx,y+2.75,.9))}
  poly('#ffffff',P(x+2.5,y+3,.72),P(x+Lh-1,y+3,.72),P(x+Lh-1,y+3,.64),P(x+2.5,y+3,.64));
  seg('#59636c',P(x+Lh+.6,y+1.5,.9),P(x+Lh+.6,y+1.5,2.6));{const[a,b]=P(x+Lh+.6,y+1.5,2.6);g.fillStyle=Math.sin(T*3)>0?'#ffffff':'#f05a3c';g.fillRect(a-1,b-1,2,2)}
  box(x+.4,y+.3,.9,1.6,2.4,2.4,'#f3f5f7');
  box(x+.6,y+2.7,2,.9,.35,.3,'#f28c28');
  poly('#2b3a4a',P(x+.4,y+2.7,3.05),P(x+2,y+2.7,3.05),P(x+2,y+2.7,2.8),P(x+.4,y+2.7,2.8));
  poly('#3a4b5c',P(x+2,y+.3,3.05),P(x+2,y+2.7,3.05),P(x+2,y+2.7,2.8),P(x+2,y+.3,2.8));
  box(x+.75,y+1.1,3.3,.7,.7,.9,'#f05a3c');
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)s.cargo[i][j].forEach((c,k)=>cbox(bayX(s,i),rowY(s,j),.9+k*.55,2,1,.55,c));
  if(s.st!=='work'){for(let k=0;k<3;k++){const p=(T*.5+k/3)%1,[a,b]=P(x+1.1-p*1.6,y+1.45,4.3+p*2.4);ell(`rgba(255,255,255,${(.75*(1-p)).toFixed(2)})`,a,b,2+p*3,1.5+p*2)}}
}
function drawTug(u){
  if(u.mv)wake(u.x,u.y+.45,4);
  box(u.x,u.y,0,1.7,.9,.45,'#e8833a');box(u.x+.35,u.y+.2,.45,.7,.5,.45,'#f6f8fa');box(u.x+.5,u.y+.35,.9,.2,.2,.35,'#3d4247');
}
function drawSail(){
  const{x,y}=sail;
  box(x,y,0,2.2,.7,.3,'#ffffff');
  seg('#6b5a46',P(x+1.1,y+.35,.3),P(x+1.1,y+.35,3.4));
  poly('#ffffff',P(x+1.15,y+.35,3.3),P(x+1.15,y+.35,.55),P(x+2.4,y+.35,.55));
  poly('#e3eef5',P(x+1.05,y+.35,3),P(x+1.05,y+.35,.55),P(x+.1,y+.35,.55));
}
function drawIsle(){
  const[a,b]=P(30.85,38.85,0);
  ell('#a9e2f8',a,b+1,42,18);ell('#8f8a80',a,b,33,13);ell('#b0aa9e',a-4,b-3,22,9);
  box(30.4,38.4,.3,.9,.9,3.2,'#ffffff');box(30.4,38.4,1.1,.9,.9,.45,'#c8453b');box(30.4,38.4,2.2,.9,.9,.45,'#c8453b');
  box(30.5,38.5,3.5,.7,.7,.45,'#f2c14e');box(30.45,38.45,3.95,.8,.8,.15,'#3d4247');
  if(Math.sin(T*2.4)>.3){const[c,d]=P(30.85,38.85,3.75);ell('rgba(255,236,150,.55)',c,d,14,6)}
}
function craneLegs(c,y){box(c.x,y,L,.25,.25,3.75,CR);box(c.x+2.05,y,L,.25,.25,3.75,CR);for(const lx of[c.x,c.x+2.05])for(let k=0;k<3;k++)box(lx-.02,y-.02,L+k*.25,.29,.29,.12,k%2?'#2b2f33':'#f2c14e');box(c.x+.25,y,L+3.2,1.8,.25,.22,CR)}
function craneTop(c){
  box(c.x-.1,13.7,L+4.1,2.5,1.4,.8,'#f6f7f8');
  box(c.x,13.6,L+3.75,.25,9.8,.35,CR);box(c.x+2.05,13.6,L+3.75,.25,9.8,.35,CR);
  box(c.x+.25,22.9,L+3.8,1.8,.3,.25,CR);
  box(c.x+.95,15.5,L+4.1,.3,.3,2,CR);
  box(c.x+.15,c.ty-.5,L+3.45,2.2,1,.3,'#3a3f45');
  seg('#2b2f33',P(c.x+.55,c.ty,L+3.45),P(c.x+.55,c.ty,c.hz+.65));
  seg('#2b2f33',P(c.x+1.75,c.ty,L+3.45),P(c.x+1.75,c.ty,c.hz+.65));
  box(c.x+.05,c.ty-.5,c.hz+.55,2,1,.1,'#f2c14e');
  if(c.load)cbox(c.x+.05,c.ty-.5,c.hz,2,1,.55,c.load);
  const top=P(c.x+1.1,15.65,L+6.1);
  seg(S(CR,.7),top,P(c.x+1.1,23.4,L+4.1));seg(S(CR,.7),top,P(c.x+1.1,13.7,L+4.9));
}
function drawGull(q){const[a,b]=P(q.x,q.y,q.z+Math.sin(T*2+q.p)*.3),f=Math.sin(T*9+q.p)>0;g.fillStyle='#ffffff';g.fillRect(a-4,b-(f?1:0),4,1);g.fillRect(a+1,b-(f?1:0),4,1);g.fillStyle='#4d5d6a';g.fillRect(a,b,1,1)}
function drawRTG(r){
  const y0=r.y0,y1=y0+2.75,h=2.9,Y='#f2c14e';
  box(r.x,y0-.15,L,.22,.22,h,Y);box(r.x+1.3,y0-.15,L,.22,.22,h,Y);
  box(r.x,y1,L,.22,.22,h,Y);box(r.x+1.3,y1,L,.22,.22,h,Y);
  box(r.x-.05,y0-.2,L+h,1.6,.3,.28,Y);box(r.x-.05,y1-.05,L+h,1.6,.3,.28,Y);
  box(r.x+.15,y0-.15,L+h+.28,.2,3.1,.2,Y);box(r.x+1.15,y0-.15,L+h+.28,.2,3.1,.2,Y);
  const ty=y0+.6+((Math.sin(T*.6+r.x)+1)/2)*1.4;
  box(r.x+.1,ty,L+h+.48,1.4,.6,.35,'#f6f7f8');
  seg('#2b2f33',P(r.x+.8,ty+.3,L+h+.48),P(r.x+.8,ty+.3,L+2.1));
  box(r.x+.15,y1+.05,L+.2,.5,.12,.12,'#3d4247');
}
function drawWorker(w){const[a,b]=P(w.x,w.y,L),f=Math.floor(T*6+w.x)%2;g.fillStyle='#2b3a4a';g.fillRect(a,b-2,1,2);g.fillRect(a+1,b-2+f,1,2-f);g.fillStyle=w.c;g.fillRect(a,b-5,2,3);g.fillStyle='#f1c9a5';g.fillRect(a,b-6,2,1);g.fillStyle='#ffffff';g.fillRect(a,b-7,2,1)}
function drawFlag(){
  seg('#59636c',P(42.6,8.6,L+2.9),P(42.6,8.6,L+5.4));
  const[a,b]=P(42.6,8.6,L+5.4);
  for(let i=1;i<14;i++){const o=Math.round(Math.sin(T*6-i*.7)*(i/6));g.fillStyle='#5bb8f0';g.fillRect(a+i,b+o,1,7);g.fillStyle='#ffffff';g.fillRect(a+i,b+o+3,1,1)}
}
function drawTurbine(t){
  const[a,b]=P(t.x,t.y,0);ell('rgba(255,255,255,.7)',a,b,6,2);
  box(t.x-.25,t.y-.25,0,.5,.5,.35,'#f2c14e');
  g.fillStyle='#e4e9ee';g.fillRect(a-2,b-80,4,78);g.fillStyle='#ffffff';g.fillRect(a-2,b-80,2,78);
  g.fillStyle='#cfd6dc';g.fillRect(a-3,b-84,7,5);
  for(let k=0;k<3;k++){const an=t.a+k*2.094;const ex=a+Math.cos(an)*30,ey=b-82+Math.sin(an)*30;g.strokeStyle='#ffffff';g.lineWidth=2;g.beginPath();g.moveTo(a,b-82);g.lineTo(ex,ey);g.stroke();g.lineWidth=1;g.strokeStyle='#c8453b';g.beginPath();g.moveTo(a+(ex-a)*.85,b-82+(ey-b+82)*.85);g.lineTo(ex,ey);g.stroke()}
  g.fillStyle='#9aa6b0';g.fillRect(a-1,b-83,2,2);
}
function drawBuoy(u){const[a,b]=P(u[0],u[1],0),bob=Math.round(Math.sin(T*2+u[0])*1),c=u[2]?'#c8453b':'#3f9c5a';
  ell('rgba(255,255,255,.8)',a,b+1,4,1.5);g.fillStyle=c;g.fillRect(a-2,b-7+bob,4,7);g.fillStyle=S(c,.7);g.fillRect(a,b-7+bob,2,7);g.fillStyle='#2b2f33';g.fillRect(a-1,b-10+bob,2,3);
  if(Math.sin(T*3+u[0])>.6){g.fillStyle=u[2]?'#ff8a7a':'#9dffb0';g.fillRect(a-1,b-12+bob,2,2)}}
function drawStrad(c){
  const y=10.35,O='#2f9c95',hh=1.7;
  for(const dx of[0,1.9])for(const dy of[0,.75]){box(c.x+dx,y+dy,L,.15,.15,hh,O);box(c.x+dx-.05,y+dy-.05,L,.25,.25,.15,'#2b2f33')}
  box(c.x,y,L+hh,2.05,.9,.2,O);box(c.x+1.5,y+.1,L+hh+.2,.5,.7,.4,'#f6f7f8');
  if(c.c)cbox(c.x+.05,y+.05,L+.7,1.95,.8,.55,c.c);
  if(Math.sin(T*8)>0){const[a,b]=P(c.x+1,y+.45,L+hh+.6);g.fillStyle='#f2a33c';g.fillRect(a,b,2,2)}
}
function drawCar(c){box(c.x,-11.95+(c.v>0?.35:-.1),L,.9,.45,.28,c.c);box(c.x+.2,-11.9+(c.v>0?.35:-.1),L+.28,.5,.35,.18,'#cfe3ef')}
function drawFisher(){
  const{x,y,d}=fisher,bx=d>0?x:x+2.2,tail=d>0?x:x+2.2;
  for(let k=1;k<6;k++){const[a,b]=P(tail-d*(1+k*.9),y+.4+Math.sin(T*2+k)*.15,0);g.fillStyle='rgba(240,200,120,.9)';g.fillRect(a,b,2,1)}
  for(let k=0;k<4;k++){const[a,b]=P(tail-d*(k*.9+o9()),y+.4+(k%2?.12:-.12),0);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(a,b,3,1)}
  box(x,y,0,2.2,.8,.4,'#3f9c5a');box(d>0?x+1.3:x+.3,y+.15,.4,.6,.5,.5,'#ffffff');
  const mx=d>0?x+.4:x+1.8;seg('#6b5a46',P(mx,y+.4,.4),P(mx,y+.4,2.4));seg('#6b5a46',P(mx,y+.4,2.2),P(mx-d*1.3,y+.4,.6));
  for(let k=0;k<3;k++){const[a,b]=P(tail-d*.5+Math.sin(T+k*2)*1.5,y+Math.cos(T*.8+k)*.6,3+k*.4),f=Math.sin(T*9+k)>0;g.fillStyle='#ffffff';g.fillRect(a-3,b-(f?1:0),3,1);g.fillRect(a+1,b-(f?1:0),3,1)}
}
const o9=()=>(T*3)%1*.9;
function drawPod(){const p=pod;for(let k=0;k<3;k++){const u=(p.t-k*.35)/1.6;if(u<0||u>1)continue;const x=p.x+k*.8+u*3,y=p.y+k*.5,z=Math.sin(Math.PI*u)*1.1,[a,b]=P(x,y,z);
  g.fillStyle='#5d7f99';g.fillRect(a-3,b-1,7,2);g.fillStyle='#8fb0c6';g.fillRect(a-3,b,7,1);g.fillStyle='#5d7f99';g.fillRect(a+(u<.5?3:-4),b-(u<.5?2:0),2,1);g.fillRect(a,b-2,2,1);
  if(u<.12||u>.88){const[c,d]=P(x,y,0);ell('rgba(255,255,255,.9)',c,d,4,1.5)}}}
function drawWhale(){const w=whale,u=w.t/5,up=Math.min(1,Math.sin(Math.PI*u)*2),[a,b]=P(w.x,w.y,0);
  ell('rgba(255,255,255,.75)',a,b+1,16*up+2,4*up+1);ell('#35577a',a,b,13*up,4*up);ell('#4c739a',a-2,b-1,8*up,2*up);
  if(u>.2&&u<.7){const s=(u-.2)/.5;for(let k=0;k<4;k++)ell(`rgba(255,255,255,${(.85*(1-s)).toFixed(2)})`,a+4+(k-1.5)*3*s,b-6-s*18-k*2,2+s*3,2+s*2)}
  if(u>.65&&u<.95){const s=(u-.65)/.3;g.fillStyle='#35577a';g.fillRect(a-12,b-2-s*6,3,4+s*6);g.fillRect(a-16,b-4-s*8,11,3)}}
function drawHeli(){const cx=14+Math.cos(heli.a)*14,cy=6+Math.sin(heli.a)*8,z=5.5+Math.sin(heli.a*3)*.5,[a,b]=P(cx,cy,z),[c,d]=P(cx,cy,L);
  ell('rgba(30,50,70,.16)',c,d,12,4);const f=Math.cos(heli.a)>0?-1:1;
  g.fillStyle='#c8453b';g.fillRect(a-7,b-4,14,8);g.fillStyle=S('#c8453b',.7);g.fillRect(a-7,b+2,14,2);g.fillStyle='#bfe6fa';g.fillRect(f>0?a+2:a-6,b-3,4,4);
  g.fillStyle='#c8453b';g.fillRect(f>0?a-18:a+7,b-2,11,2);g.fillRect(f>0?a-19:a+16,b-6,3,5);
  g.fillStyle='#2b2f33';g.fillRect(a-7,b+5,14,1);g.fillRect(a-5,b+4,1,1);g.fillRect(a+4,b+4,1,1);g.fillRect(a-1,b-6,2,2);
  const r=Math.floor(T*24)%2;g.fillStyle='rgba(40,40,40,.75)';r?g.fillRect(a-18,b-7,36,1):g.fillRect(a-9,b-8,18,1);
  if(Math.sin(T*5)>.5){g.fillStyle='#ff5a4a';g.fillRect(a-1,b+6,2,1)}}
function drawFerry(){const x=ferry.x,y=33.6;wake(x+13,y+.6,-0);
  for(let k=0;k<7;k++){const[a,b]=P(x+12.5+k*.9,y+.6+(k%2?.15:-.15),0);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(a,b,3,1)}
  box(x,y,0,12,2,.8,'#f6f8fa');poly('#2f6fb6',P(x,y+2,.45),P(x+12,y+2,.45),P(x+12,y+2,.25),P(x,y+2,.25));
  box(x+1,y+.2,.8,9.5,1.6,.6,'#ffffff');box(x+2,y+.3,1.4,7,1.4,.5,'#ffffff');
  for(let i=0;i<14;i++){const wx=x+1.3+i*.65;poly('#2b4a6a',P(wx,y+1.8,1.3),P(wx+.4,y+1.8,1.3),P(wx+.4,y+1.8,1.05),P(wx,y+1.8,1.05))}
  for(let i=0;i<9;i++){const wx=x+2.3+i*.7;poly('#2b4a6a',P(wx,y+1.7,1.8),P(wx+.4,y+1.7,1.8),P(wx+.4,y+1.7,1.6),P(wx,y+1.7,1.6))}
  box(x+7.5,y+.7,1.9,.7,.6,.7,'#2f6fb6');box(x+7.5,y+.7,2.4,.7,.6,.2,'#2b2f33');
  for(let i=0;i<6;i++){const[a,b]=P(x+2.5+i*1.1,y+.6,1.9);g.fillStyle=['#f2c14e','#c8453b','#3b6fb6','#ffffff'][i%4];g.fillRect(a,b-2+(Math.floor(T*3+i)%2),1,2)}}
function drawRV(){const x=44,y=18.6;
  box(x,y,0,5.5,1.6,.55,'#e8833a');poly('#ffffff',P(x,y+1.6,.4),P(x+5.5,y+1.6,.4),P(x+5.5,y+1.6,.32),P(x,y+1.6,.32));
  box(x+3.6,y+.2,.55,1.5,1.2,.8,'#ffffff');poly('#2b4a6a',P(x+3.7,y+1.4,1.2),P(x+5,y+1.4,1.2),P(x+5,y+1.4,1),P(x+3.7,y+1.4,1));
  seg('#59636c',P(x+4.3,y+.8,1.35),P(x+4.3,y+.8,2.6));
  const sw=Math.sin(rv.a*.5)*.5;seg('#3d4247',P(x+.3,y+.2,.55),P(x+.1+sw,y+.8,2.1));seg('#3d4247',P(x+.3,y+1.4,.55),P(x+.1+sw,y+.8,2.1));
  const dp=(Math.sin(rv.a*.35)+1)/2;seg('#2b2f33',P(x+.1+sw,y+.8,2.1),P(x-.6,y+.8,.2-dp*.2));
  const[a,b]=P(x-.6,y+.8,0);ell('rgba(255,255,255,.8)',a,b,4,1.5);
  seg('#4a4f55',P(x+.3,y+.1,.55),P(x-.6,17.9,L+.18));seg('#4a4f55',P(x+5.2,y+.1,.55),P(x+6.2,17.9,L+.18));
  if(dp<.35){const[c,d]=P(x+2.5,y+2.9,0);ell('rgba(255,255,255,.75)',c,d+1,9,3);g.fillStyle='#e8833a';g.fillRect(c-7,d-4,14,5);g.fillStyle=S('#e8833a',.7);g.fillRect(c-7,d,14,1);g.fillStyle='#e8833a';g.fillRect(c-2,d-7,5,3);g.fillStyle='#bfe6fa';g.fillRect(c+3,d-3,2,2);g.fillStyle='#3d4247';g.fillRect(c+1,d-10,1,3)}}
function drawFish(){for(const f of fish){const x=f.x+Math.sin(T*.7+f.p)*1.2,y=f.y+Math.cos(T*.5+f.p*.7)*.4,[a,b]=P(x,y,0);g.fillStyle='rgba(40,110,160,.35)';g.fillRect(a,b,3,1);g.fillRect(a+(Math.sin(T*.7+f.p)>0?-1:3),b-1,1,1)}}
function drawClouds(){for(const c of clouds){ell('rgba(40,70,100,.07)',c.x+40,c.y+70,34*c.s,13*c.s);
  const a=c.x,b=c.y;for(const[dx,dy,r]of[[0,0,18],[17,4,14],[-16,5,13],[6,-9,13],[-5,7,15],[28,8,9],[-26,9,8]]){ell('rgba(255,255,255,.62)',a+dx*c.s,b+dy*c.s,r*c.s,r*.62*c.s)}
  for(const[dx,dy,r]of[[0,-2,8],[12,1,6],[-10,2,6]])ell('rgba(255,255,255,.5)',a+dx*c.s,b+dy*c.s,r*c.s,r*.55*c.s)}}
function drawFoam(){g.fillStyle='rgba(255,255,255,.75)';for(let x=-50;x<90;x+=1.3){const o=Math.sin(T*2+x*1.7);if(o>.3){const[a,b]=P(x+o*.3,18.25,0);g.fillRect(a,b,3,1)}}}
function draw(){
  g.drawImage(bgc,0,0);
  g.fillStyle='#ffffff';
  for(const s of spk)if(Math.sin(T*1.7+s.p)>.82){const[a,b]=P(s.x,s.y,0);g.fillRect(a,b,4,1)}
  drawFoam();
  drawFish();
  drawFlag();
  cars.forEach(drawCar);
  for(const p of smoke){const[a,b]=P(p.x,p.y,p.z),r=2+p.t*2.2;ell(`rgba(235,238,242,${(.8*(1-p.t/4)).toFixed(2)})`,a,b,r,r*.8)}
  rtgs.forEach(drawRTG);
  strad.forEach(drawStrad);
  if(train)drawTrain();
  for(const y of[12.95,13.95])road.filter(t=>t.y===y).sort((a,b)=>a.x-b.x).forEach(drawTruck);
  cranes.forEach(c=>craneLegs(c,15.42));
  workers.forEach(drawWorker);
  for(const y of[15.72,16.66])apron.filter(t=>t.y===y).sort((a,b)=>a.x-b.x).forEach(drawTruck);
  cranes.forEach(c=>craneLegs(c,17.68));
  const wet=[...ships.filter(s=>s.st!=='wait').map(s=>[s.y+3,()=>drawShip(s)]),...tugs.map(u=>[u.y+.9,()=>drawTug(u)]),[sail.y+.7,drawSail],[38.85,drawIsle],...turbines.map(t=>[t.y,()=>drawTurbine(t)]),...buoys.map(u=>[u[1],()=>drawBuoy(u)]),[fisher.y+.8,drawFisher],[33.6+2,drawFerry],[18.6+1.6,drawRV],...(pod?[[pod.y+1,drawPod]]:[]),...(whale?[[whale.y,drawWhale]]:[])];
  wet.sort((a,b)=>a[0]-b[0]).forEach(w=>w[1]());
  cranes.forEach(craneTop);
  gulls.forEach(drawGull);
  drawHeli();
  drawClouds();
}
function size(){
  const narrow=cv.parentElement.clientWidth<620;
  W=narrow?540:960;H=narrow?630:540;
  cv.width=W;cv.height=H;if(narrow){OX=W/2-24*K;OY=H/2-148*K}else{OX=W/2-72*K;OY=H/2-156*K}
  buildBg();draw();
}
let lastW=0;
const ro=new ResizeObserver(()=>{const n=cv.parentElement.clientWidth<620;if(n!==lastW){lastW=n;size()}});
lastW=null;ro.observe(cv.parentElement);
size();
for(let i=0;i<40;i++)update(.05);
const pb=document.getElementById('pause'),fb=document.getElementById('fast');
pb.addEventListener('click',()=>{paused=!paused;pb.textContent=paused?'Play':'Pause';pb.setAttribute('aria-pressed',paused)});
fb.addEventListener('click',()=>{spd=spd===1?2:1;fb.setAttribute('aria-pressed',spd===2)});
if(matchMedia('(prefers-reduced-motion: reduce)').matches){paused=true;pb.textContent='Play';pb.setAttribute('aria-pressed','true')}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000)*spd;last=now;if(!paused){T+=dt;update(dt)}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);

})();
