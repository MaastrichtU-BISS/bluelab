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
  it.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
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
const rtgs=[{x:-6,y0:1.25,tx:10,w:0},{x:22,y0:4.55,tx:4,w:0},{x:6,y0:7.85,tx:26,w:0}];
const workers=Array.from({length:9},(_,i)=>({x:-20+i*9,y:15.35+(i%3)*.08,v:(i%2?1:-1)*(.25+.1*(i%3)),c:i%3?'#f28c28':'#f2e04e'}));
const tugs=[{x:-4,y:37,tx:10,ty:39},{x:14,y:41,tx:-8,ty:35}];
const sail={x:40,y:44};
const gulls=Array.from({length:6},(_,i)=>({x:i*9-10,y:14+i*3,z:6+i%3,p:i}));
const laneOf=b=>b?15.72:16.66;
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
  if((roadT-=dt)<=0){roadT=1+Math.random()*2.5;const dir=Math.random()<.5?1:-1;road.push({x:dir>0?-34:80,y:dir>0?13.95:12.95,dir,load:Math.random()<.65?R(PAL):null,cab:R(CABS)})}
  road.forEach(t=>t.x+=t.dir*3.4*dt);road=road.filter(t=>t.x>-40&&t.x<88);
  if(!train){if((trainT-=dt)<=0)train={x:-60,cars:Array.from({length:10},(_,i)=>i?(Math.random()<.85?R(PAL):null):0)}}
  else{train.x+=4.5*dt;if(train.x>110){train=null;trainT=16+Math.random()*12}}
  for(const u of tugs){const dx=u.tx-u.x,dy=u.ty-u.y,d=Math.hypot(dx,dy);if(d<.2){u.tx=-22+Math.random()*40;u.ty=34+Math.random()*8}else{u.x+=dx/d*1.3*dt;u.y+=dy/d*1.3*dt}u.mv=d>=.2}
  for(const r of rtgs){const d=r.tx-r.x;if(Math.abs(d)<.05){if((r.w+=dt)>2.5){r.w=0;r.tx=-12+Math.random()*44}}else r.x+=Math.sign(d)*Math.min(Math.abs(d),1.2*dt)}
  for(const w of workers){w.x+=w.v*dt;if(w.x>48||w.x<-30)w.v*=-1}
  sail.x-=.7*dt;if(sail.x<-36)sail.x=84;
  for(const q of gulls){q.x+=1.1*dt;if(q.x>60)q.x=-30}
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
function draw(){
  g.drawImage(bgc,0,0);
  g.fillStyle='#ffffff';
  for(const s of spk)if(Math.sin(T*1.7+s.p)>.82){const[a,b]=P(s.x,s.y,0);g.fillRect(a,b,4,1)}
  drawFlag();
  rtgs.forEach(drawRTG);
  if(train)drawTrain();
  for(const y of[12.95,13.95])road.filter(t=>t.y===y).sort((a,b)=>a.x-b.x).forEach(drawTruck);
  cranes.forEach(c=>craneLegs(c,15.42));
  workers.forEach(drawWorker);
  for(const y of[15.72,16.66])apron.filter(t=>t.y===y).sort((a,b)=>a.x-b.x).forEach(drawTruck);
  cranes.forEach(c=>craneLegs(c,17.68));
  const wet=[...ships.filter(s=>s.st!=='wait').map(s=>[s.x+8+s.y+1.5,()=>drawShip(s)]),...tugs.map(u=>[u.x+u.y,()=>drawTug(u)]),[sail.x+sail.y,drawSail],[30.8+38.8,drawIsle]];
  wet.sort((a,b)=>a[0]-b[0]).forEach(w=>w[1]());
  cranes.forEach(craneTop);
  gulls.forEach(drawGull);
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
