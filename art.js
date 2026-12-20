// Pixel art for BlueLab: indexed-palette scenes animated by colour cycling; on the home cover the port also moves.
(function(){
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const hx=(x,y)=>{let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const fl=Math.floor;
function vn(x,s){const i=fl(x),f=x-i,u=f*f*(3-2*f);return hx(i,s)*(1-u)+hx(i+1,s)*u}
function vn2(x,y,s){const xi=fl(x),yi=fl(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),o=s*57;return(hx(xi+o,yi)*(1-u)+hx(xi+1+o,yi)*u)*(1-v)+(hx(xi+o,yi+1)*(1-u)+hx(xi+1+o,yi+1)*u)*v}
const rgb=h=>{const v=parseInt(h.slice(1),16);return[v>>16,v>>8&255,v&255]};
class Sc{
  constructor(w=320,h=180){this.w=w;this.h=h;this.b=new Uint16Array(w*h);this.pal=[];this.cyc=[]}
  c(h){this.pal.push(rgb(h));return this.pal.length-1}
  list(a){const s=this.pal.length;a.forEach(h=>this.c(h));return s}
  ramp(st,n){const s=this.pal.length,cs=st.map(rgb);for(let i=0;i<n;i++){const t=i/(n-1)*(cs.length-1),k=Math.min(cs.length-2,fl(t)),f=t-k;this.pal.push(cs[k].map((v,j)=>Math.round(v+(cs[k+1][j]-v)*f)))}return s}
  cycle(s,l,r){this.cyc.push([s,l,r])}
  set(x,y,i){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.b[y*this.w+x]=i}
  poly(pts,fn){let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const n=pts.length,f=typeof fn==='function';for(let y=Math.max(0,Math.ceil(y0));y<=Math.min(this.h-1,fl(y1));y++){const xs=[];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.max(0,Math.round(xs[k]));x<Math.min(this.w,Math.round(xs[k+1]));x++)this.b[y*this.w+x]=f?fn(x,y):fn}}
  ell(cx,cy,rx,ry,fn){const f=typeof fn==='function';for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)this.set(x,y,f?fn(x,y):fn)}
  dith(x,y,s,n,t){t=Math.max(0,Math.min(.9999,t))*(n-1);const i=fl(t);this.set(x,y,s+Math.min(n-1,i+((t-i)>bay(x,y)?1:0)))}
  rect(x,y,w,h,i){for(let b=0;b<h;b++)for(let a=0;a<w;a++)this.set(x+a,y+b,i)}
  line(x0,y0,x1,y1,fn){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;this.set(x,y,typeof fn==='function'?fn(k):fn)}}
}
function mount(sc,cv){
  const ctx=cv.getContext('2d'),img=ctx.createImageData(sc.w,sc.h),u=new Uint32Array(img.data.buffer),lut=new Uint32Array(1024);
  return(t,dt)=>{
    if(sc.frame)sc.frame(dt||0,t);
    const p=sc.pal.map(c=>c);
    for(const[s,l,r]of sc.cyc){const pos=t*r,k=fl(pos),f=pos-k;for(let j=0;j<l;j++){const a=sc.pal[s+(((j-k)%l)+l)%l],b=sc.pal[s+(((j-k-1)%l)+l)%l];p[s+j]=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}}
    for(let i=0;i<p.length;i++)lut[i]=(255<<24|(p[i][2]|0)<<16|(p[i][1]|0)<<8|(p[i][0]|0))>>>0;
    for(let i=0;i<u.length;i++)u[i]=lut[sc.b[i]];
    ctx.putImageData(img,0,0);
  };
}

function reef(){
  const s=new Sc();
  const W=s.ramp(['#58c8dc','#2f8fc0','#17508f','#0a2347'],12);
  const SH=s.list(['#6fd3e0','#86e0e8','#a4ecee','#86e0e8','#6fd3e0','#5cc6da','#52bcd4','#5cc6da']);s.cycle(SH,8,5);
  const SP=s.list(['#c9f6f6','#86e0e8','#5cc6da','#5cc6da','#ffffff','#86e0e8','#5cc6da','#a4ecee']);s.cycle(SP,8,7);
  const SN=s.list(['#2a6a9e','#2a6a9e','#2a6a9e','#9fe8f0','#2a6a9e','#3f86b4']);s.cycle(SN,6,2);
  const R=s.ramp(['#7a5aa0','#3b2a5c','#141a3a','#0a1028'],7);
  const O=s.ramp(['#ffc470','#f2883a','#b3411e','#6a2216'],6);
  const PU=s.ramp(['#d9a0f0','#8a55c0','#3f2470'],5);
  const YE=s.ramp(['#fff0a0','#e8b93a','#8a5a1e'],5);
  const HU=s.c('#081428'),KE=s.c('#7a2430'),CA=s.c('#cfdbe2'),GR=s.c('#f2c14e'),GD=s.c('#a87a1e'),PK=s.c('#f0709a'),PK2=s.c('#a83a6a'),FI=s.c('#0c2a50'),FO=s.c('#ffa04a'),KG=s.c('#1f7a5a'),KG2=s.c('#3fae7a'),DK=s.c('#3a0f0c');
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    s.dith(x,y,W,12,y/180+(vn2(x/60,y/40,1)-.5)*.08);
    const u=x+y*.5,fr=(((u/41+Math.sin(u/70)*.4)%1)+1)%1;
    if(y>8&&y<128&&fr<.3&&bay(x,y)<(1-y/128)*.75)s.set(x,y,SH+(fl(u*.15+y*.06)&7));
    if(y<9||(y<14&&bay(x,y)<(14-y)/6))s.set(x,y,SP+((x*5+y*3+fl(Math.sin(x*.31+y*1.7)*2.5)+16)&7));
  }
  for(let i=0;i<170;i++)s.set(hx(i,1)*320,55+hx(i,2)*120,SN+i%6);
  const fh=x=>fl(150-16*vn(x/45,3)-7*vn(x/12,4));
  for(let x=0;x<320;x++){const f=fh(x);for(let y=f;y<180;y++)s.dith(x,y,R,7,y===f?0:(y-f)/42+.16+(hx(x,y)-.5)*.12)}
  for(const kx of[8,14,182,262,300]){const f=fh(kx),h=34+hx(kx,9)*22;for(let k=0;k<h;k++){const xo=Math.sin(k*.2+kx)*3;s.set(kx+xo,f-k,KG);if(k%2)s.set(kx+xo+1,f-k,KG2);if(k%7===3){s.set(kx+xo+2,f-k,KG2);s.set(kx+xo+3,f-k-1,KG)}}}
  function br(x,y,a,len,d){for(let i=0;i<len;i++){x+=Math.cos(a);y+=Math.sin(a);s.set(x,y,d>1?PK:PK2);if(d>2)s.set(x+1,y,PK2)}if(d>0){br(x,y,a-.5,len*.72,d-1);br(x,y,a+.45,len*.72,d-1)}}
  br(105,fh(105),-1.57,11,4);br(194,fh(194),-1.5,8,3);br(308,fh(308),-1.7,7,3);
  function tube(cx,w,h,ramp,n){const base=fh(cx)+2;for(let y=0;y<h;y++){const rib=y%5===0,wid=w*(.75+.25*Math.sin(y/h*2.6+.4))+(rib?.6:0);for(let x=-wid;x<=wid;x++)s.dith(Math.round(cx+x),base-y,ramp,n,(x/wid+1)/2*.85+.06+(rib?.12:0))}
    const ty=base-h,rx=w*.79,ry=Math.max(1.6,rx*.36);for(let dy=-ry;dy<=ry;dy++)for(let dx=-rx;dx<=rx;dx++){const e=(dx/rx)**2+(dy/ry)**2;if(e<=1)s.set(cx+dx,ty+dy,e>.55?ramp:DK)}return ty}
  tube(26,8,15,O,6);tube(60,6,22,PU,5);tube(72,4,14,PU,5);tube(140,5,16,YE,5);tube(151,7,24,YE,5);tube(288,6,18,PU,5);
  const ty0=fh(228)+2-30,rx=186,ry=ty0-30;
  const LC=s.list(['#bff3ee','#d9fbe6','#fff6c8','#d9fbe6']);s.cycle(LC,4,5);
  const RY=s.c('#f2c14e'),RY2=s.c('#c9962e'),RD=s.c('#1a2440'),RD2=s.c('#39486e'),RG=s.c('#bfe9ff'),RO=s.c('#e8873a'),RL=s.list(['#ffffff','#fff6c0','#ffffff','#ffe680']);s.cycle(RL,4,6);
  for(let y=ry;y<ty0+8;y++)for(let x=rx+18;x<250;x++){const dx=x-(rx+17),dy=y-(ry+9),an=Math.atan2(dy,dx),di=Math.hypot(dx,dy);if(an>.28&&an<1.02&&di<58&&((x+y)&1)===0&&bay(x>>1,y>>1)<1.1-di/60)s.set(x,y,LC+(fl(di/5)&3))}
  const ty=tube(228,13,30,O,6);
  const YS=s.ramp(['#fff2a0','#f7cf45','#d99a25','#8f5f1c'],6),cx0=rx,cy0=ry+5;
  s.rect(cx0-8,cy0+8,20,1,RD);s.rect(cx0-6,cy0+6,1,2,RD);s.rect(cx0+8,cy0+6,1,2,RD);
  s.rect(cx0-23,cy0-4,2,9,RD);s.rect(cx0-21,cy0-1,3,3,RO);s.rect(cx0-25,cy0-5,2,3,RD2);s.rect(cx0-25,cy0+3,2,3,RD2);
  for(let y=-7;y<=7;y++)for(let x=-19;x<=17;x++){const e=(x/19)**2+(y/7)**2;if(e<=1)s.dith(cx0+x,cy0+y,YS,6,.12+(y+7)/14*.8+(e>.8?.12:0))}
  s.rect(cx0-6,cy0-11,9,5,YS+1);s.rect(cx0-6,cy0-11,9,1,YS);s.rect(cx0+1,cy0-11,2,5,YS+3);s.rect(cx0-3,cy0-14,1,3,RD);s.rect(cx0-4,cy0-15,3,1,RO);
  s.ell(cx0+12,cy0-1,6,5,RG);s.ell(cx0+12,cy0-1,4.2,3.4,s.c('#7fcbe8'));s.rect(cx0+10,cy0-4,3,1,RL);s.set(cx0+9,cy0-3,RL);s.rect(cx0+11,cy0,2,2,RD);
  for(const px of[-10,-2])s.ell(cx0+px,cy0-1,2.6,2.6,(x,y)=>(Math.hypot(x-cx0-px,y-cy0+1)>1.6?YS+4:RG));
  s.rect(cx0-16,cy0+1,26,1,RO);
  s.rect(cx0+16,cy0+3,3,2,RL);s.rect(cx0+15,cy0+5,2,1,RL+1);
  s.line(cx0+10,cy0+6,cx0+20,cy0+12,RD2);s.line(cx0+20,cy0+12,cx0+26,cy0+11,RD2);s.set(cx0+27,cy0+10,RY);s.set(cx0+27,cy0+12,RY);
  for(let k=0;k<7;k++){s.set(cx0-27-k*3+(k&1),cy0-1-k*2,SP+k);if(k%2)s.set(cx0-28-k*3,cy0-k*2,SP+k+2)}
  const fish=(x,y,c)=>{[[0,0],[1,0],[2,0],[3,0],[-1,-1],[-1,1],[1,-1]].forEach(([a,b])=>s.set(x+a,y+b,c))};
  for(let i=0;i<14;i++)fish(74+hx(i,7)*70,46+hx(i,8)*32,FI);
  for(let i=0;i<5;i++)fish(252+hx(i,17)*40,88+hx(i,18)*26,FO);
  return s;
}

function night(){
  const s=new Sc(),H=120;
  const SK=s.ramp(['#040920','#0b1640','#1b2f6b','#3d5a9e'],10);
  const TW=s.list(['#ffffff','#8fa3d9','#4a5f9e','#8fa3d9','#dfe8ff','#6f84c2']);s.cycle(TW,6,2.5);
  const ST=s.c('#c9d6ff'),ST2=s.c('#7f93cf');
  const LK=s.list(['#2c4688','#2c4688','#2c4688','#2c4688','#2c4688','#2c4688','#33509a','#7f9be0','#fff0b0','#7f9be0']);s.cycle(LK,10,9);
  const N1=s.c('#fff6d6'),N2=s.c('#ff8f7f'),N3=s.c('#8fc8ff');
  const BM=s.list(['#132458','#132458','#132458','#132458','#132458','#132458','#132458','#132458','#132458','#40588f','#e9e6a8','#40588f']);s.cycle(BM,12,4);
  const SEA=s.ramp(['#1b2f6b','#0b1640','#040920'],7);
  const G=s.list(['#1b2f6b','#24407f','#2f4a8f','#24407f','#1b2f6b','#16285c','#7f9be0','#24407f']);s.cycle(G,8,5);
  const GW=s.list(['#3a3a6b','#6b5a6b','#e9d99a','#6b5a6b','#3a3a6b','#24407f','#fff0b0','#8f7f7a']);s.cycle(GW,8,6);
  const RK=s.c('#05081a'),RK2=s.c('#0d1433'),TWH=s.c('#d9dfee'),TSH=s.c('#8f9ac0'),TR=s.c('#b8433f'),TRS=s.c('#7a2a35');
  const LA=s.list(['#fff6c0','#ffe680','#fff6c0','#ffffff']);s.cycle(LA,4,4);
  const SHP=s.c('#070c22'),LR=s.c('#ff5a4a'),LG=s.c('#5aff9a'),LW=s.c('#ffffff');
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    if(y<H){s.dith(x,y,SK,10,Math.pow(y/H,1.6));
      const dx=x-44,dy=y-47,an=Math.atan2(dy,dx),di=Math.hypot(dx,dy);
      if(x>47&&an>-.5&&an<.28&&((x+y)&1)===0&&bay(x>>1,y>>1)<1-di/330)s.set(x,y,BM+Math.min(11,fl((an+.5)/.78*12)));
    }else{const d=(y-H)/60,cell=3+((y-H)>>3),cx=fl(x/cell);s.dith(x,y,SEA,7,d);
      if(hx(cx+y*13,y)<.3)s.set(x,y,G+((cx+y)&7));
      if(Math.abs(x-44)<5+(y-H)*.12&&hx(cx+y*7,y+99)<.55)s.set(x,y,GW+((cx+y*3)&7));}
  }
  for(let i=0;i<170;i++){const x=hx(i,11)*320,y=hx(i,12)*(H-8),r=hx(i,13);s.set(x,y,r<.3?TW+i%6:r<.6?ST2:ST)}
  const pts=[[120,30],[160,18],[205,34],[250,22],[285,48],[230,66],[175,62],[140,80]],ed=[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,1],[6,7],[5,4]];
  ed.forEach(([a,b],e)=>s.line(pts[a][0],pts[a][1],pts[b][0],pts[b][1],k=>LK+((k>>1)+e*3)%10));
  pts.forEach(([x,y],i)=>{const c=[N1,N2,N3][i%3];s.rect(x-1,y-1,3,3,c);s.set(x-2,y,c);s.set(x+2,y,c);s.set(x,y-2,c);s.set(x,y+2,c);s.set(x,y,N1)});
  for(let x=0;x<104;x++){const top=fl(H+5-32*Math.exp(-(((x-42)/30)**2))-6*vn(x/9,5));for(let y=top;y<H+9-fl(4*vn(x/7,8));y++)s.set(x,y,y===top?RK2:RK)}
  for(let y=56;y<94;y++){const hw=4+(y-56)*.06,st=fl((y-56)/9)%2;for(let x=-hw;x<=hw;x++)s.set(44+x,y,x>hw*.3?(st?TRS:TSH):(st?TR:TWH))}
  s.rect(40,53,9,3,RK2);for(let y=46;y<53;y++)s.rect(42,y,5,1,LA+(y&3));s.rect(41,44,7,2,RK2);s.rect(43,42,3,2,RK2);s.set(44,41,RK2);
  s.rect(236,H-3,40,3,SHP);s.rect(266,H-8,6,5,SHP);s.rect(240,H-6,22,3,SHP);s.set(268,H-9,LW);s.set(237,H-4,LR);s.set(275,H-4,LG);
  return s;
}

function dawn(){
  const s=new Sc(),H=104,SX=205;
  const SK=s.ramp(['#27347f','#5a4a9a','#a8609a','#f0876b','#ffc878','#ffe9a8'],14);
  const CL=s.ramp(['#4a3f86','#8a5596','#e87f7a','#ffb88a'],6);
  const SUN=s.c('#fff6d0'),SUN2=s.c('#ffe08a');
  const SEA=s.ramp(['#ffb88a','#d97a86','#7a5aa0','#2f3f8c','#182660'],12);
  const GL=s.list(['#fff6d0','#ffc878','#f0876b','#c8688a','#ffd98a','#f0876b','#ffeab0','#d9788a']);s.cycle(GL,8,6);
  const WV=s.list(['#3a4a96','#4a5aa6','#7a66b0','#4a5aa6','#3a4a96','#2f3f8c','#a880b8','#3a4a96']);s.cycle(WV,8,4);
  const WW=s.list(['#e8907f','#f0a08a','#ffc8a0','#f0a08a','#e8907f','#d97a86','#ffe0b8','#e8907f']);s.cycle(WW,8,4);
  const HL=s.c('#3a2f70'),HL2=s.c('#54448c'),HO=s.c('#e8873a'),HO2=s.c('#b9622b'),RIM=s.c('#f6e2c4'),MA=s.c('#5a3a2b'),SA=s.c('#ffffff'),SA2=s.c('#f3d3d0'),SA3=s.c('#c89ab8'),GU=s.c('#2a2560');
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    if(y<H){const di=Math.hypot(x-SX,(y-(H-2))*1.15);s.dith(x,y,SK,14,Math.pow(y/H,1.25)+.22*Math.exp(-di/38));
      if(y>20&&y<94){const n=vn2(x/46,y/5,3)+.25*vn2(x/13,y/3,4);if(n>.8)s.dith(x,y,CL,6,(y-20)/66+(n-.8)*.9)}
      if(di<20)s.set(x,y,di<16||bay(x,y)<.5?SUN:SUN2);
    }else{const d=(y-H)/(180-H),cell=2+fl(d*9),cx=fl(x/cell);s.dith(x,y,SEA,12,Math.pow(d,.6));
      const gw=6+(y-H)*.34,ga=Math.abs(x-SX);if(ga<gw*1.5&&hx(cx,y)<.62*Math.min(1,(gw*1.5-ga)/(gw*.8))){s.set(x,y,GL+((cx+y)&7))}
      else if(hx(cx+y*11,y)<.16+d*.16)s.set(x,y,(d<.22?WW:WV)+((cx+y)&7));}
  }
  for(let x=0;x<160;x++){const top=fl(H-2-9*vn(x/30,6)*Math.max(0,1-x/160));for(let y=top;y<H;y++)s.set(x,y,y===top?HL2:HL)}
  for(const cx of[26,50,74]){const b=H-6;s.line(cx,b,cx,b-17,HL);s.line(cx+6,b,cx+6,b-17,HL);s.line(cx-5,b-17,cx+15,b-17,HL);s.line(cx+3,b-23,cx+15,b-17,HL);s.line(cx+3,b-23,cx-5,b-17,HL);s.line(cx+3,b-17,cx+3,b-23,HL);s.line(cx+11,b-17,cx+11,b-11,HL2)}
  s.rect(92,H-5,26,3,HL);s.rect(110,H-9,5,4,HL);
  const bx=112,by=132;
  for(let k=137;k<152;k++){const xo=Math.round(Math.sin(k*.9)*2);for(let x=-11;x<=11;x++)if(bay(x+40,k)<.55-(k-137)/28)s.set(bx+x+xo,k,x<-1?SA3:HO2)}
  for(let y=98;y<by;y++)s.set(bx,y,MA);
  for(let y=100;y<130;y++){const w=(y-100)*.62;for(let x=1;x<=w+1;x++)s.set(bx+x,y,x>w-1?SA3:(y%6===5?SA2:SA))}
  for(let y=106;y<130;y++){const w=(y-106)*.45;for(let x=1;x<=w+1;x++)s.set(bx-x,y,x>w-1?SA3:SA2)}
  for(let r=0;r<5;r++)for(let x=-15+r;x<=17-r*2;x++)s.set(bx+x,by+r,r===0?RIM:r<3?HO:HO2);
  for(const[gx,gy]of[[150,50],[163,44],[242,58],[60,40]])[[-2,0],[-1,-1],[0,0],[1,-1],[2,0]].forEach(([a,b])=>s.set(gx+a,gy+b,GU));
  return s;
}

function town(){
  const s=new Sc(),WL=113;
  const SK=s.ramp(['#161a4a','#3a3478','#8a4f8a','#d9707a','#f7a86b','#ffd28a'],14);
  const FAR=s.c('#3f2f66'),FARL=s.c('#54407a'),MID=s.c('#221a44'),NEAR=s.c('#130f2a'),RED=s.c('#6a2038'),REDL=s.c('#963650');
  const WN=s.list(['#ffd27a','#ffb84f','#ffe7a8','#f2a56b','#ffd27a','#6a4a55']);s.cycle(WN,6,.7);
  const BR=s.ramp(['#b39ab0','#6b5a80','#3a2f58','#1c1838'],6);
  const LP=s.list(['#fff0b0','#ffd27a','#fff0b0','#ffffff']);s.cycle(LP,4,3);
  const RV=s.ramp(['#f7a86b','#c8687f','#6a4a8a','#2a2a66','#12163f'],12);
  const RF=s.list(['#3a3478','#4a4488','#8a5f9a','#4a4488','#3a3478','#2a2a66','#d98a9a','#3a3478']);s.cycle(RF,8,4);
  const RW=s.list(['#ffd27a','#f2a56b','#c8687f','#f2a56b','#ffe7a8','#c8687f','#ffd27a','#8a4f8a']);s.cycle(RW,8,6);
  const lamps=[0,46,92,138,184,230,276,319];
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    if(y<WL){let t=Math.pow(y/108,1.3);const n=vn2(x/50,y/4,2);if(y>14&&y<80&&n>.74)t-=.1+(n-.74)*.5;s.dith(x,y,SK,14,t)}
    else{const d=(y-WL)/(180-WL),cell=2+fl(d*8),cx=fl(x/cell);s.dith(x,y,RV,12,Math.pow(d,.7)+(y<WL+8?.25*(1-(y-WL)/8):0));
      if(hx(cx+y*5,y)<.25+d*.1)s.set(x,y,RF+((cx+y)&7));
      for(const L of lamps)if(Math.abs(x-L)<2+(y-WL)*.08&&hx(cx+y*3,y+7)<.6)s.set(x,y,RW+((cx+y*3)&7));}
  }
  for(let x=0;x<320;x++){const top=fl(80-6*hx(fl(x/7),21)-4*hx(fl(x/19),22));for(let y=top;y<100;y++)s.set(x,y,FAR)}
  function tower(cx,w,top,sp,c,cl){for(let y=top;y<100;y++)for(let x=-w;x<=w;x++)s.set(cx+x,y,x<-w*.3?cl:c);for(let k=0;k<sp;k++){const ww=w*(1-k/sp);for(let x=-ww;x<=ww;x++)s.set(cx+x,top-1-k,x<-ww*.3?cl:c)}s.set(cx,top-sp-1,c);s.set(cx,top-sp-2,c)}
  tower(96,4,54,13,FAR,FARL);tower(112,4,54,13,FAR,FARL);tower(140,4,44,15,RED,REDL);tower(236,5,60,9,FAR,FARL);tower(282,3,66,10,FAR,FARL);
  const mt=x=>fl(90-8*hx(fl(x/9),23)-3*hx(fl(x/4),24));
  for(let x=0;x<320;x++){const top=mt(x)-Math.max(0,3-Math.abs((x%9)-4));for(let y=top;y<100;y++)s.set(x,y,MID)}
  for(let cx=0;cx<80;cx++)for(let cy=20;cy<25;cy++){const x0=cx*4+1,y0=cy*4+1;if(y0>mt(x0)+2&&y0<97&&hx(cx,cy+50)<.34){const c=WN+fl(hx(cx,cy)*6);s.rect(x0,y0,2,2,c)}}
  for(let y=98;y<WL+1;y++)for(let x=0;x<320;x++){
    const k=Math.round((x-23)/46),ax=23+46*k,e=((x-ax)/19)**2+((y-WL)/9)**2;
    if(y>=104&&e<1){s.dith(x,y,RV,12,.3+(y-104)/40);continue}
    s.dith(x,y,BR,6,y===98?0:y<101?.2:.42+(y-101)/30+(hx(x>>1,y>>1)-.5)*.2+(e<1.25?.25:0));
  }
  lamps.forEach((L,i)=>{s.rect(L,91,1,7,NEAR);s.set(L,90,LP+i%4);s.set(L-1,90,LP+(i+1)%4);s.set(L+1,90,LP+(i+1)%4);s.set(L,89,LP+(i+2)%4)});
  for(let x=0;x<320;x++){const top=fl(172-3*vn(x/23,31));for(let y=top;y<180;y++)s.set(x,y,NEAR)}
  for(let x=14;x<320;x+=38){s.rect(x,166,3,7,NEAR);s.rect(x-1,165,5,2,NEAR)}
  for(let r=0;r<4;r++)for(let x=200+r;x<236-r;x++)s.set(x,164+r,r===0?BR+1:NEAR);s.rect(214,160,8,4,NEAR);s.set(217,161,WN);
  return s;
}

function port(){
  const s=new Sc(),H=118;
  const SK=s.ramp(['#16225f','#2f4a9a','#5f8fc8','#a9c4d8','#f2c79a','#ffe6b8'],14);
  const CLD=s.ramp(['#2a3a80','#5a5a9a','#c8848a','#f7b890'],6);
  const FAR=s.c('#4a66a8'),FAR2=s.c('#3a5296');
  const BL=s.list(['#3a5296','#3a5296','#3a5296','#3a5296','#fff6c0','#c9cfe6']);s.cycle(BL,6,1.5);
  const QT=s.c('#5a6496'),QF=s.c('#262d5c'),QF2=s.c('#1a2048');
  const CRN=s.c('#b8433f'),CRD=s.c('#6a2038'),CRL=s.c('#e8705a');
  const AV=s.list(['#6a2038','#6a2038','#ff5a4a','#ffb0a0','#ff5a4a','#6a2038']);s.cycle(AV,6,3);
  const FLD=s.list(['#fff6c0','#ffe680','#fff6c0','#ffffff']);s.cycle(FLD,4,4);
  const HULL=s.c('#121c46'),HULL2=s.c('#1c2a5e'),BOOT=s.c('#8f2f3a'),DECK=s.c('#39457a');
  const SUP=s.c('#c9cfe6'),SUP2=s.c('#8f9ac6'),FUN=s.c('#e8873a'),FUN2=s.c('#b9622b');
  const WN=s.list(['#ffd27a','#ffb84f','#ffe7a8','#f2a56b','#ffd27a','#5a5a80']);s.cycle(WN,6,.8);
  const BOX=['#d9703a','#2f8f95','#b8433f','#e0b050','#3b5fa8','#c9cfe0','#7b5ea7','#4a8f5b'].map(h=>{const c=rgb(h);const a=s.pal.length;s.pal.push(c);s.pal.push(c.map(v=>Math.round(v*.68)));return a});
  const SEA=s.ramp(['#f2c79a','#a9b4d0','#5f7fc0','#2a3f8a','#101a4a'],12);
  const RF=s.list(['#3a56a0','#4a66b0','#8fa8d8','#4a66b0','#3a56a0','#2a3f8a','#f2d0a8','#3a56a0']);s.cycle(RF,8,4);
  const RFW=s.list(['#e8b890','#f2c79a','#ffe6b8','#f2c79a','#e8b890','#c8a8b0','#ffffff','#e8b890']);s.cycle(RFW,8,4);
  const RW=s.list(['#ffe680','#f2c79a','#c8848a','#f2c79a','#fff6c0','#c8848a','#ffe680','#5f7fc0']);s.cycle(RW,8,6);
  const WK=s.list(['#ffffff','#c9d6f0','#8fa8d8','#c9d6f0','#ffffff','#8fa8d8']);s.cycle(WK,6,5);
  const TUG=s.c('#e8873a'),TUG2=s.c('#b9622b'),TUGW=s.c('#f3f5fa'),DK=s.c('#0c1230'),GU=s.c('#1a2560'),BUOY=s.c('#c8453b');
  const cranes=[70,132,194],floods=[64,96,126,158,188,220];
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    if(y<H){s.dith(x,y,SK,14,Math.pow(y/H,1.15));
      if(y>12&&y<96){const n=vn2(x/52,y/5,7)+.25*vn2(x/14,y/3,8);if(n>.8)s.dith(x,y,CLD,6,(y-12)/80+(n-.8)*.9)}}
    else{const d=(y-H)/(180-H),cell=2+fl(d*9),cx=fl(x/cell);
      const sh=x>44&&x<272&&y<H+26?.5*(1-(y-H)/26):0;
      s.dith(x,y,SEA,12,Math.pow(d,.65)+sh);
      if(hx(cx+y*11,y)<.2+d*.14)s.set(x,y,(d<.18&&!sh?RFW:RF)+((cx+y)&7));
      for(const L of floods)if(Math.abs(x-L)<1.5+(y-H)*.09&&hx(cx+y*3,y+5)<.55)s.set(x,y,RW+((cx+y*3)&7));}
  }
  for(let x=0;x<320;x++){const top=fl(111-5*vn(x/38,41)-(x>250?4*vn(x/9,42):0));for(let y=top;y<H;y++)s.set(x,y,y===top?FAR:FAR2)}
  for(const tx of[262,278,296,311]){s.line(tx,108,tx,88,FAR);[-.4,1.7,3.8].forEach(a=>s.line(tx,88,tx+Math.cos(a)*8,88+Math.sin(a)*8,FAR))}
  s.rect(302,100,2,9,FAR);s.set(302,99,BL);s.set(303,99,BL+3);
  for(let x=0;x<262;x++)for(let y=104;y<H;y++)s.set(x,y,y<106?QT:(x%14===0?QF2:QF));
  for(let r=0;r<3;r++)for(let x=0;x<258;x+=11){if(hx(x,r+60)<.2+r*.22)continue;const b=BOX[fl(hx(x,r+70)*8)];s.rect(x,99-r*5,10,5,b);s.rect(x,103-r*5,10,1,b+1);for(let k=2;k<10;k+=2)s.rect(x+k,100-r*5,1,3,b+1)}
  for(const cx of cranes){
    for(const lx of[cx-7,cx+7]){s.rect(lx,40,2,64,CRN);s.rect(lx+1,40,1,64,CRD)}
    s.rect(cx-7,58,16,2,CRN);s.rect(cx-7,84,16,2,CRD);s.line(cx-6,84,cx+7,60,CRD);
    s.rect(cx-20,38,60,3,CRN);s.rect(cx-20,40,60,1,CRD);
    s.line(cx,22,cx-18,38,CRL);s.line(cx,22,cx+38,38,CRL);s.rect(cx,22,1,16,CRN);
    s.rect(cx-10,33,9,5,SUP);s.rect(cx-10,37,9,1,SUP2);
    const tr=cx+12+fl(hx(cx,3)*20);s.rect(tr,41,5,2,DK);s.line(tr+2,43,tr+2,43+18+fl(hx(cx,4)*12),DK);
    const hy=43+18+fl(hx(cx,4)*12),b=BOX[fl(hx(cx,5)*8)];s.rect(tr-3,hy,11,5,b);s.rect(tr-3,hy+4,11,1,b+1);
    s.set(cx,21,AV+(cx&3));s.set(cx,20,AV+((cx+1)&3));
  }
  for(const L of floods){s.rect(L,92,1,12,DK);s.set(L,91,FLD+(L&3));s.set(L-1,91,FLD+((L+1)&3));s.set(L+1,91,FLD+((L+2)&3))}
  for(let x=48;x<270;x++){const bow=x>250?(x-250)*.55:0,stern=x<54?(54-x)*.8:0;for(let y=fl(101+stern);y<H-fl(bow);y++)s.set(x,y,y>H-4?BOOT:(y<103?HULL2:HULL))}
  s.rect(52,100,214,1,DECK);
  s.rect(56,78,22,22,SUP);s.rect(72,78,6,22,SUP2);s.rect(54,84,26,1,SUP2);s.rect(54,92,26,1,SUP2);s.rect(60,72,12,6,SUP);s.rect(68,72,4,6,SUP2);
  s.rect(62,62,7,10,FUN);s.rect(67,62,2,10,FUN2);s.rect(62,62,7,2,DK);
  for(let wy=80;wy<98;wy+=4)for(let wx=58;wx<71;wx+=3)s.set(wx,wy,hx(wx,wy)<.7?WN+fl(hx(wx,wy+9)*6):SUP2);
  s.rect(61,74,9,1,DK);
  for(let c=0;c<14;c++){const x=84+c*12,n=1+fl(hx(c,90)*4);for(let r=0;r<n;r++){const b=BOX[fl(hx(c,r+91)*8)];s.rect(x,95-r*5,11,5,b);s.rect(x,99-r*5,11,1,b+1);for(let k=2;k<11;k+=2)s.rect(x+k,96-r*5,1,3,b+1)}}
  s.line(262,100,262,90,DK);s.set(262,89,AV+2);
  const tx=18,ty=146;
  for(let k=0;k<26;k++){const yy=ty+3+fl(k/7);s.set(tx-2-k,yy+(k%3?0:1),WK+k%6);if(k%2)s.set(tx-3-k,yy-1,WK+(k+2)%6)}
  for(let r=0;r<4;r++)for(let x=r;x<22-r;x++)s.set(tx+x,ty+r,r<2?TUG:TUG2);
  s.rect(tx+6,ty-6,8,6,TUGW);s.rect(tx+12,ty-6,2,6,SUP2);s.set(tx+8,ty-4,WN);s.set(tx+10,ty-4,WN+2);s.rect(tx+9,ty-10,2,4,DK);s.rect(tx+21,ty,1,2,DK);
  s.rect(292,150,3,5,BUOY);s.rect(293,146,1,4,DK);s.set(293,145,AV+2);
  for(let k=0;k<5;k++)s.set(290+k+(k&1),156,WK+k);
  for(const[gx,gy]of[[232,30],[246,24],[30,52],[284,60]])[[-2,0],[-1,-1],[0,0],[1,-1],[2,0]].forEach(([a,b])=>s.set(gx+a,gy+b,GU));
  return s;
}

function crew(){
  const s=new Sc(),H=96;
  const SK=s.ramp(['#7fc4ee','#a9dbf6','#d2eefb','#f1fbff','#fff3cf'],12);
  const CL=s.ramp(['#ffffff','#eaf6fd','#cfe6f5'],4);
  const SEA=s.ramp(['#bfe6f2','#7cc6de','#3f9cc4','#236fa6','#184f86'],12);
  const WV=s.list(['#5fb4d6','#8fd2e8','#e6f8ff','#8fd2e8','#5fb4d6','#3f9cc4','#c9eefa','#5fb4d6']);s.cycle(WV,8,4);
  const RP=s.list(['#ffffff','#c9eefa','#8fd2e8','#5fb4d6','#8fd2e8','#c9eefa']);s.cycle(RP,6,5);
  const HO=s.c('#e8873a'),HO2=s.c('#b9622b'),RIM=s.c('#f6e2c4'),IN=s.c('#8a4a22'),OAR=s.c('#f3e2c0'),OAR2=s.c('#c9a877');
  const SKIN=[s.c('#c98f62'),s.c('#b97a4e'),s.c('#a8683f')],HAIR=s.c('#231a1c'),SH=[s.c('#3c6e4f'),s.c('#d9c8a6'),s.c('#5b6770')];
  const LAND=s.c('#8fb8c9'),LAND2=s.c('#a9cbd8'),LH=s.c('#ffffff'),LH2=s.c('#e0593f'),GU=s.c('#5b7a99'),FL2=s.c('#ffffff'),NLR=s.c('#ae1c28'),NLB=s.c('#21468b'),SHD=s.c('#1b4f7d');
  for(let y=0;y<180;y++)for(let x=0;x<320;x++){
    if(y<H){s.dith(x,y,SK,12,Math.pow(y/H,1.1));
      if(y>10&&y<70){const n=vn2(x/40,y/7,5)+.3*vn2(x/12,y/3,6);if(n>.82)s.dith(x,y,CL,4,(y-10)/60*.8+(n-.82))}
    }else{const d=(y-H)/(180-H),cell=2+fl(d*9),cx=fl(x/cell);s.dith(x,y,SEA,12,Math.pow(d,.7));
      if(hx(cx+y*13,y)<.13+d*.15)s.set(x,y,WV+((cx+y)&7));}
  }
  for(let x=200;x<320;x++){const top=fl(H-2-10*vn(x/26,9)*Math.min(1,(x-200)/60));for(let y=top;y<H;y++)s.set(x,y,y===top?LAND2:LAND)}
  s.rect(286,H-24,4,16,LH);s.rect(286,H-19,4,3,LH2);s.rect(286,H-12,4,3,LH2);s.rect(285,H-26,6,2,LH2);
  for(const[gx,gy]of[[60,34],[74,28],[228,40]])[[-2,0],[-1,-1],[0,0],[1,-1],[2,0]].forEach(([a,b])=>s.set(gx+a,gy+b,GU));
  const bg=s.b.slice(),bx=160,wl=128;
  s.frame=(dt,t)=>{
    s.b.set(bg);
    const ph=t*1.6,sw=Math.sin(ph),bob=Math.round(Math.sin(t*1.1)*.8),y0=wl+bob;
    for(let k=0;k<14;k++){const w=46-k*2;for(let x=-w;x<=w;x++)if(bay(x+90,k)<.5-k/30)s.set(bx+x+Math.round(Math.sin(k*.8+t)*1.5),wl+7+k,SHD)}
    for(let r=0;r<7;r++){const l=-48+r*3,rt=52-r*2;for(let x=l;x<=rt;x++)s.set(bx+x,y0-4+r,r===0?RIM:r<2?IN:r<5?HO:HO2)}
    s.rect(bx+52,y0-6,3,3,RIM);s.rect(bx-50,y0-6,3,3,RIM);
    s.line(bx-49,y0-6,bx-49,y0-21,IN);{const wv=Math.sin(t*3)>0?1:0;for(let x=0;x<9;x++){const d=(x>4?wv:0);s.rect(bx-48+x,y0-21+d,1,2,NLR);s.rect(bx-48+x,y0-19+d,1,2,FL2);s.rect(bx-48+x,y0-17+d,1,2,NLB)}}
    [-24,0,24].forEach((ox,i)=>{
      const lean=Math.round(sw*2),px=bx+ox+lean;
      s.rect(px-3,y0-13,7,9,SH[i]);s.rect(px-2,y0-19,5,5,SKIN[i]);s.rect(px-2,y0-20,5,2,HAIR);if(i===1)s.rect(px-3,y0-19,1,4,HAIR);
      const hx0=px+4,hy0=y0-9,ex=bx+ox+18-sw*12,ey=y0+6-Math.max(0,Math.cos(ph))*7;
      s.line(px+1,y0-11,hx0,hy0,SKIN[i]);
      s.line(hx0,hy0,ex,ey,k=>k%5<4?OAR:OAR2);s.rect(Math.round(ex)-1,Math.round(ey),3,2,OAR);
      if(ey>y0+3)for(let a=-5;a<=5;a++)if(hx(a+i*7,fl(t*6))<.6)s.set(ex+a,y0+7+(Math.abs(a)>3?1:0),RP+((a+5)%6));
    });
    for(let x=-50;x<=54;x+=2)s.set(bx+x+(fl(t*3)&1),y0+3,RP+((x+60)%6));
    for(let k=0;k<26;k++)s.set(bx-52-k*2,y0+3+(k%3===0?1:0),RP+(k%6));
  };
  s.frame(0,0);
  return s;
}
function home(narrow){
  const W=narrow?360:640,HT=narrow?420:360,s=new Sc(W,HT),OX=narrow?W/2-24:248,OY=narrow?HT/2-148:24,L=.5;
  const P=(x,y,z=0)=>[Math.round(OX+(x-y)*8),Math.round(OY+(x+y)*4-z*8)];
  const cm={};const C=h=>{if(cm[h]==null){const c=rgb(h);cm[h]=s.pal.length;s.pal.push(c,c.map((v,i)=>(v*.8*.88+[70,70,130][i]*.12)|0),c.map((v,i)=>(v*.6*.78+[50,50,120][i]*.22)|0))}return cm[h]};
  const WAT=s.ramp(['#b4ebf0','#62c4dc','#2a8cc4','#175a9c','#0f3a78'],12);
  const RF=s.list(['#3f9fd0','#52b0da','#8fd8ea','#52b0da','#3f9fd0','#2a8cc4','#e6fbff','#3f9fd0']);s.cycle(RF,8,4);
  const GL=s.list(['#fff6d0','#ffe08a','#8fd8ea','#62c4dc','#ffffff','#ffd27a','#8fd8ea','#fff0b0']);s.cycle(GL,8,6);
  const WK=s.list(['#ffffff','#d6f3fa','#9fdcec','#d6f3fa','#ffffff','#9fdcec']);s.cycle(WK,6,5);
  const AV=s.list(['#7a2430','#7a2430','#ff5a4a','#ffc0b0','#ff5a4a','#7a2430']);s.cycle(AV,6,3);
  const BY=s.list(['#1f6a45','#1f6a45','#6affa0','#d0ffe0','#6affa0','#1f6a45']);s.cycle(BY,6,3);
  const LH=s.list(['#f2c14e','#f2c14e','#fff6c0','#ffffff','#fff6c0','#f2c14e']);s.cycle(LH,6,2);
  const GLS=s.list(['#6fb7e0','#86c6ea','#a9dcf6','#e9f8ff','#a9dcf6','#86c6ea','#6fb7e0','#5fa6d0']);s.cycle(GLS,8,3);
  const FLG=s.list(['#5bb8f0','#7fccf6','#a6e0fb','#7fccf6','#5bb8f0','#4aa4dc']);s.cycle(FLG,6,7);
  const GRD=s.ramp(['#f3ead8','#e6dac6','#d2c4b4'],3),YRD=s.ramp(['#ddd3c2','#cdc1b0','#b8aca0'],3),GRN=s.ramp(['#c4e39a','#9ccf7c','#6fae66','#4f8f5a'],5);
  const ROAD=s.ramp(['#a3a9b8','#8f96a8','#7c8296'],3),APR=s.ramp(['#e0d6c4','#d2c8b6','#bfb4a6'],3),RAILB=s.ramp(['#bfb29a','#a99c86'],2);
  const TK=s.ramp(['#fffaf0','#f3e9da','#d2c6cc','#938cb4'],6),TR=s.ramp(['#a8e07a','#62b05c','#3d8752','#2a5f4f'],5);
  const SH=s.c('#5a5f8c'),WALL=s.c('#9a8f8c'),WALL2=s.c('#3a3f55'),SLP=s.c('#8a7a64'),RAIL=s.c('#5d6270'),YEL=s.c('#f4d86e'),WHT=s.c('#fbf8f0'),DKL=s.c('#2b2f3a'),TRK=s.c('#6a4f3a'),GU=s.c('#3d4d6a'),ROCK=s.c('#8f8a80'),ROCK2=s.c('#b3ac9e'),SHLW=s.c('#c8f1f5');
  const PAL=['#e8833a','#2f9c95','#c8453b','#f2c14e','#3b6fb6','#e9eef2','#7b5ea7','#4a9d5b'],CR='#f05a3c';
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[fl(rnd()*a.length)];
  const tex=(r,n,den)=>(x,y)=>r+(hx(x>>1,y>>1)<den?1:0)+(n>2&&hx(x>>2,(y>>2)+9)<den*.5?1:0);
  const box=(x,y,z,w,d,h,hex)=>{const c=C(hex);s.poly([P(x+w,y,z+h),P(x+w,y+d,z+h),P(x+w,y+d,z),P(x+w,y,z)],c+2);s.poly([P(x,y+d,z+h),P(x+w,y+d,z+h),P(x+w,y+d,z),P(x,y+d,z)],c+1);s.poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c)};
  const seg=(i,a,b)=>s.line(a[0],a[1],b[0],b[1],i);
  const cbox=(x,y,z,w,d,h,hex)=>{box(x,y,z,w,d,h,hex);const c=C(hex),n=Math.round(w*4);for(let i=1;i<n;i++){const xi=x+w*i/n;seg(c+2,P(xi,y+d,z+.1),P(xi,y+d,z+h-.12))}seg(c+1,P(x+w,y+d/2,z+.08),P(x+w,y+d/2,z+h-.1))};
  const flat=(fn,x,y,w,d,z=L)=>s.poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],fn);
  const shade=(x,y,w,d,h)=>{const a=h*.75,b=h*.22,f=(px,py)=>((px+py)&1)?SH:s.b[py*W+px];s.poly([P(x+w,y,L),P(x+w+a,y+b,L),P(x+w+a,y+d+b,L),P(x+w,y+d,L)],f);s.poly([P(x,y+d,L),P(x+w,y+d,L),P(x+w+a,y+d+b,L),P(x+a,y+d+b,L)],f)};
  const tank=(cx,cy,r,h)=>{const[a,b]=P(cx,cy,L),rx=r*11.3,ry=r*5.66,hh=h*8,f=(x)=>(x-a+rx)/(2*rx);
    for(let y=b-hh;y<=b+ry;y++)for(let x=fl(a-rx);x<=a+rx;x++){const e=((x-a)/rx)**2;if(y<=b||e+((y-b)/ry)**2<=1)if(y>=b-hh||true)s.dith(x,fl(y),TK,6,.15+f(x)*.85)}
    s.ell(a,b-hh,rx,ry,TK);s.ell(a,b-hh,rx*.6,ry*.6,TK+1);s.ell(a+1,b-hh,rx*.2,ry*.2,TK+2)};
  const tree=(x,y)=>{const[a,b]=P(x,y,L);s.ell(a+4,b+1,5,2,(px,py)=>((px+py)&1)?SH:s.b[py*W+px]);s.rect(a,b-5,1,6,TRK);for(let dy=-5;dy<=4;dy++)for(let dx=-5;dx<=5;dx++)if(dx*dx+dy*dy*1.3<=24)s.dith(a+dx,b-9+dy,TR,5,.5+(dx*.07+dy*.09)+(hx(a+dx,b+dy)-.5)*.3)};
  // sea
  for(let y=0;y<HT;y++)for(let x=0;x<W;x++){
    const t=y/HT*.75+(1-x/W)*.22+(vn2(x/70,y/30,2)-.5)*.1;s.b[y*W+x]=0;s.dith(x,y,WAT,12,t);
    const cell=3+fl(y/80),cx=fl((x+y*2)/cell/2);
    if(hx(cx+y*17,y)<.15)s.set(x,y,RF+((cx+y)&7));
    const g=.7*Math.exp(-(((x-W*.27)/120)**2)-(((y-HT*.88)/46)**2));if(g>.05&&hx(cx+y*5,y+3)<g)s.set(x,y,GL+((cx+y*3)&7));
  }
  flat(SHLW,-60,18,170,1.4,0);flat((x,y)=>((x+y)&1)?SHLW:s.b[y*W+x],-60,19.4,170,1.6,0);
  // land
  flat(tex(GRD,3,.1),-60,-60,170,78);
  flat((x,y)=>{const t=vn2(x/26,y/12,5)*.7+hx(x,y)*.3;const v=t*4,i=fl(v);return GRN+Math.min(4,i+((v-i)>bay(x,y)?1:0))},-60,-60,170,34);
  flat(tex(YRD,3,.14),-60,1,170,10);
  flat(tex(RAILB,2,.25),-60,11.2,170,1.2);for(let x=-60;x<110;x+=.7)seg(SLP,P(x,11.3,L),P(x,12.3,L));seg(RAIL,P(-60,11.5,L),P(110,11.5,L));seg(RAIL,P(-60,12.05,L),P(110,12.05,L));
  flat(tex(ROAD,3,.12),-60,12.8,170,2.2);for(let x=-60;x<110;x+=2.5)seg(YEL,P(x,13.9,L),P(x+1.2,13.9,L));
  flat(tex(APR,3,.12),-60,15.2,170,2.8);seg(RAIL,P(-60,15.52,L),P(110,15.52,L));seg(RAIL,P(-60,17.72,L),P(110,17.72,L));for(let x=-60;x<110;x+=3)seg(WHT,P(x,16.6,L),P(x+1.6,16.6,L));
  for(const y of[3.75,7.05])for(let x=-60;x<110;x+=3)seg(WHT,P(x,y,L),P(x+1.6,y,L));
  flat(tex(ROAD,3,.12),-60,-12.4,92,1.3);for(let x=-60;x<32;x+=2.5)seg(WHT,P(x,-11.75,L),P(x+1.1,-11.75,L));
  s.poly([P(-60,18,L),P(110,18,L),P(110,18,0),P(-60,18,0)],(x,y)=>WALL);
  for(let x=-60;x<110;x+=2.2)s.poly([P(x,18,L-.05),P(x+.4,18,L-.05),P(x+.4,18,.05),P(x,18,.05)],WALL2);
  for(let x=-50;x<92;x+=.45){const[a,b]=P(x,18.2+hx(x*10|0,7)*.25,0);s.set(a,b,WK+fl(hx(x*10|0,3)*6));if(hx(x*10|0,4)<.4)s.set(a+1,b,WK+fl(hx(x*10|0,5)*6))}
  // land items
  const it=[],add=(k,f,sh)=>it.push([k,f,sh]);
  for(const y of[1.6,2.7,4.9,6,8.2,9.3])for(let x=-16;x<34;x+=2.25){if(rnd()<.1)continue;const n=1+fl(rnd()*4),cs=Array.from({length:n},()=>pick(PAL));add(x+y+1.5,()=>cs.forEach((c,k)=>cbox(x,y,L+k*.55,2,1,.55,c)),[x,y,2,1,n*.55])}
  add(37+4+3,()=>{flat(tex(ROAD,3,.1),36.6,8.8,7,1.6);box(37,4,L,6,5,.3,'#cfd6dc');box(37.4,4.4,L+.3,5.2,4.2,2.6,'#6fb7e0');
    s.poly([P(37.4,8.6,L+2.9),P(42.6,8.6,L+2.9),P(42.6,8.6,L+.3),P(37.4,8.6,L+.3)],(x,y)=>((y>>1)%3===0)?C('#e9f6fd'):GLS+(((x>>2)+(y>>1))&7));
    s.poly([P(42.6,4.4,L+2.9),P(42.6,8.6,L+2.9),P(42.6,8.6,L+.3),P(42.6,4.4,L+.3)],(x,y)=>((y>>1)%3===0)?C('#cfe6f5')+1:GLS+(((x>>2)+(y>>1)+4)&7));
    flat(C('#f4f8fb'),37.6,4.6,4.8,3.8,L+2.9);box(38.2,5.2,L+2.9,1.2,1,.4,'#b8c3cb');
    seg(DKL,P(42.6,8.6,L+2.9),P(42.6,8.6,L+5.6));const[a,b]=P(42.6,8.6,L+5.6);for(let i=1;i<15;i++){const o=Math.round(Math.sin(i*.7)*(i/7));for(let k=0;k<7;k++)s.set(a+i,b+o+k,k===3?WHT:FLG+(i+k)%6)}
  },[37.4,4.4,5.2,4.2,2.9]);
  for(let i=0;i<5;i++){const x=-22+i*9.5;add(x+3.75-9+2.75,()=>{box(x,-9,L,7.5,5.5,1.7,'#e6e9ee');box(x,-7.1,L+1.7,7.5,1.7,.35,'#a9bccb');for(let k=0;k<7;k++)seg(C('#e6e9ee')+1,P(x+.5+k,-9,L+1.72),P(x+.5+k,-7.1,L+1.72));for(let d=0;d<3;d++){const a=x+.8+d*2.3;s.poly([P(a,-3.5,L+1.1),P(a+1.3,-3.5,L+1.1),P(a+1.3,-3.5,L),P(a,-3.5,L)],(px,py)=>(py&1)?C('#8795a1'):C('#8795a1')+1)}},[x,-9,7.5,5.5,1.7])}
  for(const[cx,cy]of[[31,-7.5],[35.5,-7.5],[40,-7.5],[44.5,-7.5],[33.3,-2.8],[37.8,-2.8],[42.3,-2.8]])add(cx+cy,()=>tank(cx,cy,1.7,1.5),[cx-1.2,cy-1.2,2.4,2.4,1.5]);
  const city=['#f2d7c4','#cfe3ef','#f6e7b4','#d9d2e9','#e4efe0','#f5d0d0'];
  for(let y=-24;y<-13;y+=4)for(let x=-34;x<62;x+=4){const r=rnd();if(r<.22){const tx=x+1+rnd()*2,ty=y+1+rnd()*2;add(tx+ty,()=>tree(tx,ty));continue}
    const h=.7+rnd()*2.6,c=pick(city);add(x+y+3,()=>{box(x,y,L,3,3,h,c);flat(C(c)+1,x+.4,y+.4,2.2,2.2,L+h);box(x+.8,y+.8,L+h,.7,.7,.25,'#b8c3cb');
      for(let z=L+.3;z<L+h-.25;z+=.5)for(let wx=.35;wx<2.7;wx+=.8){const lit=hx((x+wx)*9|0,z*9|0)<.25;s.poly([P(x+wx,y+3,z+.28),P(x+wx+.42,y+3,z+.28),P(x+wx+.42,y+3,z),P(x+wx,y+3,z)],lit?GLS+fl(hx(x*7|0,z*5|0)*8):C(c)+2);s.poly([P(x+3,y+wx,z+.28),P(x+3,y+wx+.42,z+.28),P(x+3,y+wx+.42,z),P(x+3,y+wx,z)],DKL)}},[x,y,3,3,h])}
  for(let i=0;i<190;i++){const x=-50+rnd()*130,y=-58+rnd()*32;add(x+y,()=>tree(x,y))}
  for(let x=33.5;x<47;x+=1.6)add(x+10.6,()=>tree(x,10.6));
  add(30-12+.5,()=>{box(29.6,-12.4,L,1,1,.4,'#b8b0a2');for(let k=0;k<6;k++)box(29.8,-12.2,L+.4+k*.6,.6,.6,.6,k%2?'#ffffff':'#c8453b')},[29.8,-12.2,.6,.6,4]);
  it.forEach(a=>a[2]&&shade(...a[2]));
  it.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
  [['#c8453b',37],['#3b6fb6',38.6],['#e9eef2',40.2],['#4a9d5b',41.8]].forEach(([c,x])=>{box(x,9,L,1,1.2,.3,c);box(x+.15,9.15,L+.3,.7,.9,.22,'#cfe3ef')});
  for(let i=0;i<8;i++){const x=-50+i*11.5+rnd()*4,up=i%2;box(x,-11.95+(up?.35:-.1),L,.9,.45,.28,pick(PAL));box(x+.2,-11.9+(up?.35:-.1),L+.28,.5,.35,.18,'#cfe3ef')}
  // RTGs
  for(const[rx,y0]of[[-6,1.25],[22,4.55],[6,7.85],[28,1.25],[-12,7.85]]){const y1=y0+2.75,h=2.9,Y='#f2c14e';for(const[ax,ay]of[[rx,y0-.15],[rx+1.3,y0-.15]])box(ax,ay,L,.25,.25,h,Y);box(rx-.05,y0-.2,L+h,1.6,.3,.28,Y);box(rx+.15,y0-.15,L+h+.28,.25,3.1,.2,Y);box(rx+1.1,y0-.15,L+h+.28,.25,3.1,.2,Y);box(rx+.1,y0+1.2,L+h+.48,1.4,.6,.35,'#f6f7f8');seg(DKL,P(rx+.8,y0+1.5,L+h+.48),P(rx+.8,y0+1.5,L+2.1));for(const[ax,ay]of[[rx,y1],[rx+1.3,y1]])box(ax,ay,L,.25,.25,h,Y);box(rx-.05,y1-.05,L+h,1.6,.3,.28,Y)}
  for(let x=-58;x<110;x+=7.5){seg(DKL,P(x,15.3,L),P(x,15.3,L+2.6));const[a,b]=P(x,15.3,L+2.6);s.rect(a-1,b,4,1,DKL);s.set(a+1,b+1,LH+3)}
  const bg=s.b.slice();
  const R=a=>a[fl(Math.random()*a.length)],HULLS=['#24476b','#8c2f39','#2b5d4f','#3a3f58'],CABS=['#f2c14e','#ffffff','#3b6fb6','#e8833a','#c8453b'],HZ=3.5;
  [...HULLS,...CABS,...PAL,CR,'#3d4247','#5b5f66','#2f9c95','#b8463c','#c9d2d9','#f3f5f7','#f28c28','#f05a3c','#2b2f33','#f6f7f8','#3a3f45','#f6f8fa','#2f6fb6','#3f9c5a','#e3eef5','#cfd6dc','#e4e9ee','#f2e04e','#f1c9a5','#cfe3ef'].forEach(C);
  const berths=[4,24],bayX=(o,i)=>o.x+2.4+i*2.05,rowY=(o,j)=>o.y+.45+j*1.05;
  const cargo=()=>Array.from({length:6},()=>[0,1].map(()=>Array.from({length:1+fl(Math.random()*2.4)},()=>R(PAL))));
  const ships=[{b:0,x:4,y:20.4,st:'work',hull:HULLS[0],cargo:cargo(),t:0,v:0},{b:1,x:-26,y:26.5,st:'in',hull:HULLS[1],cargo:cargo(),t:0,v:2}];
  const cranes=[0,1].flatMap(b=>[0,1].map(k=>{const px=berths[b]+2.35+k*6.15;return{b,k,x:px,px,ty:16.7,hz:HZ,ph:'idle',load:null}}));
  let apron=[],road=[],roadT=0,train=null,trainT=3,T=0;
  const workers=Array.from({length:16},(_,i)=>({x:-20+i*4.5,y:15.35+(i%3)*.08,v:(i%2?1:-1)*(.25+.1*(i%3)),c:i%3?'#f28c28':'#f2e04e'}));
  const tugs=[{x:-4,y:37.6,tx:2,ty:37.6},{x:-18,y:37.6,tx:-24,ty:37.6}],sail={x:40,y:47.5},ferry={x:70},fisher={x:-20,y:36.1,d:1};
  const gulls=Array.from({length:11},(_,i)=>({x:i*9-10,y:14+i*3,z:6+i%3,p:i}));
  const turb=[[11,38.8],[15.5,41.6],[20,44.4],[7,41.6],[11.5,44.4],[3,44.4]].map(([x,y],i)=>({x,y,a:i*1.3,v:1.1+i*.12}));
  const cars=Array.from({length:7},(_,i)=>({x:-50+i*13,v:(i%2?-1:1)*(2.4+i%3*.4),c:R(CABS)}));
  const laneOf=b=>b?15.72:16.66,remain=(o,k)=>{let n=0;for(let i=k*3;i<k*3+3;i++)for(const r of o.cargo[i])n+=r.length;return n};
  function upShip(o,dt){const bx=berths[o.b];
    if(o.st==='wait'){if((o.t-=dt)<=0)Object.assign(o,{st:'in',x:-34,y:26.5,cargo:cargo(),hull:R(HULLS),v:2})}
    else if(o.st==='in'){let v=Math.min(2.4,.35+(bx-o.x)*.25);const ah=ships.filter(q=>q!==o&&q.st!=='wait'&&q.x>o.x&&q.y>23&&q.y<29.6);if(ah.length&&Math.min(...ah.map(q=>q.x))-o.x<19.5)v=0;o.v=v;o.x+=v*dt;if(o.x>=bx){o.x=bx;o.v=0;o.st='dock'}}
    else if(o.st==='dock'){o.y-=.8*dt;if(o.y<=20.4){o.y=20.4;o.st='work'}}
    else if(o.st==='work'){const empty=o.cargo.every(b=>b.every(r=>!r.length)),busy=cranes.some(c=>c.b===o.b&&['move','down','up','in'].includes(c.ph));if(empty&&!busy){if((o.t+=dt)>1.5){o.t=0;o.st='undock'}}}
    else if(o.st==='undock'){const block=ships.some(q=>q!==o&&(q.st==='in'||q.st==='out')&&q.x>o.x-21&&q.x<o.x+18&&!(q.st==='out'&&q.x>o.x));if(!block){o.y+=.8*dt;if(o.y>=30){o.y=30;o.st='out';o.v=0}}}
    else if(o.st==='out'){o.v=Math.min(2.6,o.v+.7*dt);o.x+=o.v*dt;if(o.x>82){o.st='wait';o.t=3+Math.random()*5}}}
  function upCrane(c,dt){const o=ships.find(q=>q.b===c.b&&q.st==='work'),lane=laneOf(c.b);
    const mv=(k,t,v)=>{const d=t-c[k];if(Math.abs(d)<=v*dt){c[k]=t;return true}c[k]+=Math.sign(d)*v*dt;return false};
    if(c.ph==='idle'){const a=mv('hz',HZ,2),b=mv('ty',lane+.5,3);if(!o){mv('x',c.px,2.5);return}if(!a||!b)return;for(let i=c.k*3;i<c.k*3+3&&c.ph==='idle';i++)for(let j=0;j<2;j++)if(o.cargo[i][j].length){c.tg={i,j};c.s=o;c.ph='move';break}}
    else if(c.ph==='move'){const a=mv('x',bayX(c.s,c.tg.i)-.05,2.5),b=mv('ty',rowY(c.s,c.tg.j)+.5,3);if(a&&b)c.ph='down'}
    else if(c.ph==='down'){const st=c.s.cargo[c.tg.i][c.tg.j];if(mv('hz',.9+(st.length-1)*.55,2)){c.load=st.pop();c.ph='up'}}
    else if(c.ph==='up'){if(mv('hz',HZ,2))c.ph='in'}
    else if(c.ph==='in'){if(mv('ty',lane+.5,3))c.ph='wait'}
    else if(c.ph==='wait'){const t=apron.find(t=>t.c===c&&!t.load&&Math.abs(t.x-(c.x-.15))<.02);if(t){c.tr=t;c.ph='drop'}}
    else if(c.ph==='drop'){if(mv('hz',L+.22,2)){c.tr.load=c.load;c.tr.c=null;c.load=null;c.tr=null;c.ph='up2'}}
    else if(c.ph==='up2'){if(mv('hz',HZ,2.2))c.ph='idle'}}
  function update(dt){T+=dt;ships.forEach(o=>upShip(o,dt));cranes.forEach(c=>upCrane(c,dt));
    for(const c of cranes){const o=ships.find(q=>q.b===c.b&&q.st==='work');if(!o||!(remain(o,c.k)+(c.load?1:0)))continue;if(apron.some(t=>t.c===c&&!t.load))continue;const lane=laneOf(c.b),back=apron.filter(t=>t.y===lane).reduce((m,t)=>Math.min(m,t.x),99);if(back<-28+3.8)continue;apron.push({x:-28,y:lane,dir:1,c,load:null,cab:R(CABS)})}
    for(const t of apron){const ah=apron.filter(q=>q.y===t.y&&q.x>t.x).reduce((m,q)=>Math.min(m,q.x),1e9);let lim=ah-3.6;if(t.c&&!t.load){const sx=t.c.x-.15;if(t.x>sx+.05)t.c=null;else lim=Math.min(lim,sx)}t.x=Math.max(t.x,Math.min(t.x+4*dt,lim))}
    apron=apron.filter(t=>t.x<86);
    if((roadT-=dt)<=0){roadT=.6+Math.random()*1.4;const dir=Math.random()<.5?1:-1;road.push({x:dir>0?-34:80,y:dir>0?13.95:12.95,dir,load:Math.random()<.65?R(PAL):null,cab:R(CABS)})}
    road.forEach(t=>t.x+=t.dir*3.4*dt);road=road.filter(t=>t.x>-40&&t.x<88);
    if(!train){if((trainT-=dt)<=0)train={x:-60,cars:Array.from({length:10},(_,i)=>i?(Math.random()<.85?R(PAL):null):0)}}else{train.x+=4.5*dt;if(train.x>110){train=null;trainT=8+Math.random()*6}}
    for(const u of tugs){const dx=u.tx-u.x,dy=u.ty-u.y,d=Math.hypot(dx,dy);if(d<.2){u.tx=-26+Math.random()*29;u.ty=37.4+Math.random()*.6}else{u.x+=dx/d*1.3*dt;u.y+=dy/d*1.3*dt}u.mv=d>=.2}
    for(const w of workers){w.x+=w.v*dt;if(w.x>48||w.x<-30)w.v*=-1}
    sail.x-=.7*dt;if(sail.x<-36)sail.x=84;ferry.x-=1.5*dt;if(ferry.x<-30)ferry.x=80;
    fisher.x+=fisher.d*.45*dt;if(fisher.x>22)fisher.d=-1;if(fisher.x<-26)fisher.d=1;
    for(const q of gulls){q.x+=1.1*dt;if(q.x>60)q.x=-30}for(const t of turb)t.a+=t.v*dt;
    for(const c of cars){c.x+=c.v*dt;if(c.x>34)c.x=-58;if(c.x<-58)c.x=34}}
  const truck=(t)=>{const{x,y}=t;if(t.dir>0){box(x,y+.1,L,2.4,.8,.22,'#3d4247');if(t.load)cbox(x+.2,y,L+.22,2,1,.55,t.load);box(x+2.45,y+.05,L,.75,.9,.7,t.cab)}else{box(x-.8,y+.05,L,.75,.9,.7,t.cab);box(x,y+.1,L,2.4,.8,.22,'#3d4247');if(t.load)cbox(x+.2,y,L+.22,2,1,.55,t.load)}};
  const legs=(c,y)=>{box(c.x,y,L,.25,.25,3.75,CR);box(c.x+2.05,y,L,.25,.25,3.75,CR);for(const lx of[c.x,c.x+2.05])for(let k=0;k<3;k++)box(lx-.03,y-.03,L+k*.25,.31,.31,.13,k%2?'#2b2f33':'#f2c14e');box(c.x+.25,y,L+3.2,1.8,.25,.22,CR)};
  const wake=(x,y,len,dir=1)=>{const o=(T*3)%1;for(let k=0;k<len;k++){const[a,b]=P(x-dir*(k+o)*.8,y+(k%2?.18:-.18)*k*.45,0);s.rect(a,b,3,1,WK+k%6);if(k%3===0)s.rect(a+1,b+1,2,1,WK+(k+2)%6)}};
  const ship=o=>{const{x,y}=o,Lh=15,tip=[x+Lh+1.8,y+1.5],h=C(o.hull);if(o.v>.3){wake(x,y+1.5,16);wake(x+Lh,y+3.2,7);wake(x+Lh,y-.2,7)}
    if(o.st==='work')for(const[sx,qx]of[[x+.6,x-1.6],[x+14.5,x+16.8]])seg(DKL,P(sx,y+.1,.9),P(qx,17.9,L+.18));
    box(x,y,0,Lh,3,.9,o.hull);s.poly([P(x+Lh,y,.9),P(tip[0],tip[1],.9),P(tip[0],tip[1],0),P(x+Lh,y,0)],h+2);s.poly([P(x+Lh,y+3,.9),P(tip[0],tip[1],.9),P(tip[0],tip[1],0),P(x+Lh,y+3,0)],h+1);
    const bt=C('#b8463c')+1;s.poly([P(x,y+3,.25),P(x+Lh,y+3,.25),P(x+Lh,y+3,0),P(x,y+3,0)],bt);s.poly([P(x+Lh,y+3,.25),P(tip[0],tip[1],.25),P(tip[0],tip[1],0),P(x+Lh,y+3,0)],bt);
    flat(C('#c9d2d9'),x+.15,y+.15,Lh-.3,2.7,.9);s.poly([P(x+Lh-.15,y+.15,.9),P(tip[0]-.3,tip[1],.9),P(x+Lh-.15,y+2.85,.9)],C('#c9d2d9'));
    seg(WHT,P(x+2.5,y+3,.68),P(x+Lh-1,y+3,.68));seg(DKL,P(x+Lh+.6,y+1.5,.9),P(x+Lh+.6,y+1.5,2.6));{const[a,b]=P(x+Lh+.6,y+1.5,2.6);s.rect(a-1,b-1,2,2,AV+2)}
    box(x+.4,y+.3,.9,1.6,2.4,2.4,'#f3f5f7');for(let z=1.3;z<3;z+=.5){seg(GLS+fl(z*4)%8,P(x+.5,y+2.7,z),P(x+1.9,y+2.7,z));seg(DKL,P(x+2,y+.5,z),P(x+2,y+2.5,z))}
    box(x+.6,y+2.7,2,.9,.35,.3,'#f28c28');box(x+.75,y+1.1,3.3,.7,.7,.9,'#f05a3c');box(x+.75,y+1.1,4.2,.7,.7,.15,'#2b2f33');
    for(let i=0;i<6;i++)for(let j=0;j<2;j++)o.cargo[i][j].forEach((c,k)=>cbox(bayX(o,i),rowY(o,j),.9+k*.55,2,1,.55,c));
    if(o.st!=='work')for(let k=0;k<3;k++){const p=(T*.5+k/3)%1,[a,b]=P(x+1.1-p*1.6,y+1.45,4.5+p*2.4),r=2+p*3;s.ell(a,b,r,r*.7,(px,py)=>bay(px,py)<.85-p*.7?WHT:s.b[py*W+px])}};
  const rvessel=()=>{const x=44,y=18.6;seg(DKL,P(x+.3,y+.1,.55),P(x-.6,17.9,L+.18));seg(DKL,P(x+5.2,y+.1,.55),P(x+6.2,17.9,L+.18));box(x,y,0,5.5,1.6,.55,'#e8833a');seg(WHT,P(x,y+1.6,.36),P(x+5.5,y+1.6,.36));box(x+3.6,y+.2,.55,1.5,1.2,.8,'#ffffff');seg(DKL,P(x+4.3,y+.8,1.35),P(x+4.3,y+.8,2.6));const sw=Math.sin(T*.5)*.5;seg(DKL,P(x+.3,y+.2,.55),P(x+.1+sw,y+.8,2.1));seg(DKL,P(x+.3,y+1.4,.55),P(x+.1+sw,y+.8,2.1));seg(DKL,P(x+.1+sw,y+.8,2.1),P(x-.6,y+.8,.2));
    if(Math.sin(T*.35)<.3){const[c,d]=P(x+2.5,y+2.9,0),e=C('#e8833a');s.ell(c,d+1,10,3,WK+1);s.rect(c-7,d-4,14,5,e);s.rect(c-7,d,14,1,e+2);s.rect(c-2,d-7,5,3,e);s.rect(c+3,d-3,2,2,GLS+3);s.rect(c-3,d-3,2,2,GLS+6);s.rect(c+1,d-10,1,3,DKL)}};
  const isle=()=>{const[a,b]=P(30.85,38.85,0);s.ell(a,b+1,44,19,(x,y)=>((x+y)&1)?SHLW:WK+2);s.ell(a,b,34,13,(x,y)=>ROCK+(hx(x>>1,y>>1)<.3?1:0));s.ell(a-4,b-3,22,8,ROCK2);box(30.4,38.4,.3,.9,.9,3.2,'#ffffff');box(30.4,38.4,1.1,.9,.9,.45,'#c8453b');box(30.4,38.4,2.2,.9,.9,.45,'#c8453b');const[c,d]=P(30.5,38.5,3.5);s.rect(c-5,d-4,11,5,LH);s.rect(c-3,d-3,7,3,LH+3);box(30.45,38.45,3.95,.8,.8,.15,'#3d4247')};
  const buoys=[[-14,33.1,1],[2,33.1,0],[18,33.1,1],[-6,24.2,0],[40,25,1],[52,33.1,0]];
  s.frame=(dt,t)=>{
    s.b.set(bg);if(dt>0)update(Math.min(.05,dt));
    for(const c of cars){const u=c.v>0;box(c.x,-11.95+(u?.35:-.1),L,.9,.45,.28,c.c);box(c.x+.2,-11.9+(u?.35:-.1),L+.28,.5,.35,.18,'#cfe3ef')}
    if(train)for(let i=train.cars.length-1;i>=0;i--){const x=train.x-i*2.75;if(i===0){box(x,11.45,L,2.5,.7,.95,'#2f9c95');box(x+1.7,11.45,L+.95,.8,.7,.3,'#f2c14e')}else{box(x,11.5,L+.1,2.5,.6,.18,'#5b5f66');if(train.cars[i])cbox(x+.25,11.45,L+.28,2,.7,.5,train.cars[i])}}
    for(const y of[12.95,13.95])road.filter(q=>q.y===y).sort((a,b)=>a.x-b.x).forEach(truck);
    cranes.forEach(c=>legs(c,15.42));
    for(const w of workers){const[a,b]=P(w.x,w.y,L),f=fl(T*6+w.x)%2;s.rect(a,b-2,1,2,DKL);s.rect(a+1,b-2+f,1,2-f,DKL);s.rect(a,b-5,2,3,C(w.c));s.rect(a,b-6,2,1,C('#f1c9a5'));s.rect(a,b-7,2,1,WHT)}
    for(const y of[15.72,16.66])apron.filter(q=>q.y===y).sort((a,b)=>a.x-b.x).forEach(truck);
    cranes.forEach(c=>legs(c,17.68));
    const wet=[[19,rvessel],[38.85,isle]];
    for(const o of ships)if(o.st!=='wait')wet.push([o.y+3,()=>ship(o)]);
    wet.push([35.6,()=>{const x=ferry.x,y=33.6;wake(x+12.5,y+1,9,-1);box(x,y,0,12,2,.8,'#f6f8fa');seg(C('#2f6fb6'),P(x,y+2,.4),P(x+12,y+2,.4));box(x+1,y+.2,.8,9.5,1.6,.6,'#ffffff');box(x+2,y+.3,1.4,7,1.4,.5,'#ffffff');for(let i=0;i<14;i++){const wx=x+1.3+i*.65;seg(GLS+i%8,P(wx,y+1.8,1.15),P(wx+.4,y+1.8,1.15))}for(let i=0;i<9;i++){const wx=x+2.3+i*.7;seg(DKL,P(wx,y+1.7,1.7),P(wx+.4,y+1.7,1.7))}box(x+7.5,y+.7,1.9,.7,.6,.7,'#2f6fb6')}]);
    for(const u of tugs)wet.push([u.y+.9,()=>{if(u.mv)wake(u.x,u.y+.45,6);box(u.x,u.y,0,1.7,.9,.45,'#e8833a');box(u.x+.35,u.y+.2,.45,.7,.5,.45,'#f6f8fa');box(u.x+.5,u.y+.35,.9,.25,.25,.35,'#3d4247')}]);
    wet.push([36.9,()=>{const{x,y,d}=fisher,tl=d>0?x:x+2.2;wake(tl,y+.4,5,d);box(x,y,0,2.2,.8,.4,'#3f9c5a');box(d>0?x+1.3:x+.3,y+.15,.4,.6,.5,.5,'#ffffff');const mx=d>0?x+.4:x+1.8;seg(TRK,P(mx,y+.4,.4),P(mx,y+.4,2.4));seg(TRK,P(mx,y+.4,2.2),P(mx-d*1.3,y+.4,.6))}]);
    wet.push([sail.y+.7,()=>{const{x,y}=sail;box(x,y,0,2.2,.7,.3,'#ffffff');seg(TRK,P(x+1.1,y+.35,.3),P(x+1.1,y+.35,3.4));s.poly([P(x+1.15,y+.35,3.3),P(x+1.15,y+.35,.55),P(x+2.4,y+.35,.55)],WHT);s.poly([P(x+1.05,y+.35,3),P(x+1.05,y+.35,.55),P(x+.1,y+.35,.55)],C('#e3eef5')+1)}]);
    for(const q of turb)wet.push([q.y,()=>{const[a,b]=P(q.x,q.y,0);s.ell(a,b,6,2,WK+1);box(q.x-.25,q.y-.25,0,.5,.5,.35,'#f2c14e');s.rect(a-1,b-80,2,78,WHT);s.rect(a+1,b-80,2,78,C('#e4e9ee')+1);s.rect(a-3,b-84,7,5,C('#cfd6dc'));for(let k=0;k<3;k++){const an=q.a+k*2.094,ex=a+Math.cos(an)*30,ey=b-82+Math.sin(an)*30;s.line(a,b-82,ex,ey,WHT);s.line(a+1,b-82,ex+1,ey,WHT);s.line(a+(ex-a)*.85,b-82+(ey-b+82)*.85,ex,ey,C('#c8453b'))}}]);
    for(const[bx,by,r]of buoys)wet.push([by,()=>{const[a,b0]=P(bx,by,0),b=b0+Math.round(Math.sin(T*2+bx)),c=C(r?'#c8453b':'#3f9c5a');s.ell(a,b0+1,4,1.5,WK+1);s.rect(a-2,b-7,4,7,c);s.rect(a,b-7,2,7,c+2);s.rect(a-1,b-10,2,3,DKL);s.rect(a-1,b-12,2,2,r?AV+2:BY+2)}]);
    wet.sort((a,b)=>a[0]-b[0]).forEach(w=>w[1]());
    for(const c of cranes){box(c.x-.1,13.7,L+4.1,2.5,1.4,.8,'#f6f7f8');box(c.x,13.6,L+3.75,.25,9.8,.35,CR);box(c.x+2.05,13.6,L+3.75,.25,9.8,.35,CR);box(c.x+.25,22.9,L+3.8,1.8,.3,.25,CR);box(c.x+.95,15.5,L+4.1,.3,.3,2,CR);
      box(c.x+.15,c.ty-.5,L+3.45,2.2,1,.3,'#3a3f45');seg(DKL,P(c.x+.55,c.ty,L+3.45),P(c.x+.55,c.ty,c.hz+.65));seg(DKL,P(c.x+1.75,c.ty,L+3.45),P(c.x+1.75,c.ty,c.hz+.65));box(c.x+.05,c.ty-.5,c.hz+.55,2,1,.1,'#f2c14e');if(c.load)cbox(c.x+.05,c.ty-.5,c.hz,2,1,.55,c.load);
      const top=P(c.x+1.1,15.65,L+6.1);seg(C(CR)+2,top,P(c.x+1.1,23.4,L+4.1));seg(C(CR)+2,top,P(c.x+1.1,13.7,L+4.9));s.rect(top[0]-1,top[1]-2,2,2,AV+(fl(c.px)&3))}
    for(const q of gulls){const[a,b]=P(q.x,q.y,q.z+Math.sin(T*2+q.p)*.3),f=Math.sin(T*9+q.p)>0?1:0;s.rect(a-4,b-f,4,1,WHT);s.rect(a+1,b-f,4,1,WHT);s.set(a,b,GU)}
  };
  for(let i=0;i<40;i++)update(.05);
  return s;
}

const scenes={case:reef,links:night,pilot:dawn,workshop:town,harbour:port,crew:crew};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function run(cv,make){
  const box=cv.parentElement,pb=box.querySelector('.pause'),fb=box.querySelector('.fast');
  let draw,paused=reduce,spd=1,T=0,last=performance.now(),seen=true;
  const build=()=>{const sc=make();cv.width=sc.w;cv.height=sc.h;draw=mount(sc,cv);draw(T,0)};
  build();
  const sync=()=>{if(pb){pb.textContent=paused?'Play':'Pause';pb.setAttribute('aria-pressed',paused)}};sync();
  if(pb)pb.addEventListener('click',()=>{paused=!paused;sync()});
  if(fb)fb.addEventListener('click',()=>{spd=spd===1?2:1;fb.setAttribute('aria-pressed',spd===2)});
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(cv);
  function loop(now){const dt=Math.min(.1,(now-last)/1000)*spd;last=now;if(seen&&!paused){T+=dt;draw(T,dt)}requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  return build;
}
const pc=document.getElementById('port');
if(pc){let nar=pc.parentElement.clientWidth<620;const rebuild=run(pc,()=>home(nar));new ResizeObserver(()=>{const n=pc.parentElement.clientWidth<620;if(n!==nar){nar=n;rebuild()}}).observe(pc.parentElement)}
document.querySelectorAll('canvas[data-art]').forEach(cv=>{const f=scenes[cv.dataset.art];if(!f)return;if(cv.hasAttribute('data-still')){const sc=f();cv.width=sc.w;cv.height=sc.h;mount(sc,cv)(2,0)}else run(cv,f)});
})();
