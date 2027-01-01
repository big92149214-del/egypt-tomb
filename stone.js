/* 石材烘焙：把符號刻進石頭，再加上風化、裂縫、剝落的顏料 */
const Stone=(()=>{
const N=512,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
function fbm(oct,base){const o=new Float32Array(N*N);let amp=1,tot=0;for(let k=0;k<oct;k++){const c=base<<k,g=new Float32Array(c*c).map(()=>rnd());
 for(let y=0;y<N;y++){const fy=y*c/N,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0*c,b=(y0+1)%c*c;for(let x=0;x<N;x++){const fx=x*c/N,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%c;
  const p=g[a+x0]+(g[a+x1]-g[a+x0])*sx,q=g[b+x0]+(g[b+x1]-g[b+x0])*sx;o[y*N+x]+=(p+(q-p)*sy)*amp}}tot+=amp;amp*=.55}
 for(let i=0;i<o.length;i++)o[i]/=tot;return o}
const big=fbm(6,4),mid=fbm(5,9),fine=fbm(3,64);
const at=(n,x,y)=>n[((y&511)<<9)+(x&511)];
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
function blur(src,w,h,r){if(r<1)return src;let a=src;for(let pass=0;pass<2;pass++){const b=new Float32Array(w*h),c=new Float32Array(w*h),d=2*r+1;
 for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){b[y*w+x]=s/d;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){c[y*w+x]=s/d;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}a=c}return a}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* draw(api)：S 剪影凹刻、D 細節刻線、P 顏料、J 接縫 */
function bake(w,h,draw,o={}){o={depth:1,worn:.5,flake:.5,tone:[196,152,98],dark:[120,82,46],crack:1,rough:1,round:7,edge:0,scale:1,...o};
 const cs=['S','D','P','J'].map(()=>mk(w,h)),[S,D,P,J]=cs.map(c=>c.getContext('2d',{willReadFrequently:true}));for(const c of[S,D,J]){c.fillStyle=c.strokeStyle='#fff'}
 const A={S,D,P,J,w,h,glyph(ch,x,y,s,col,f){for(const[c,font,st]of[[S,'EgF',0],[D,'Eg',1],[P,'EgF',2]]){if(st===2&&!col)continue;c.save();c.translate(x,y);if(f)c.scale(-1,1);c.font=`${s}px ${font}`;c.textAlign='center';c.textBaseline='middle';
   if(st===2){if(Array.isArray(col)){const g=c.createLinearGradient(0,-s*.5,0,s*.5);col.forEach((q,i)=>{g.addColorStop(i/col.length,q);g.addColorStop(Math.min(1,(i+1)/col.length-.002),q)});c.fillStyle=g}else c.fillStyle=col}
   c.fillText(ch,0,0);if(st===1){c.lineWidth=Math.max(1,s*.016);c.strokeText(ch,0,0)}c.restore()}},
  text(t,x,y,s,col){for(const c of[S,...(col?[P]:[])]){c.save();c.font=`900 ${s}px "Noto Serif TC","Noto Serif CJK TC","Songti TC",serif`;c.textAlign='center';c.textBaseline='middle';if(c===P)c.fillStyle=col;c.fillText(t,x,y);c.restore()}},
  band(y,hh,col){P.fillStyle=col;P.fillRect(0,y,w,hh);J.fillRect(0,y,w,2);J.fillRect(0,y+hh-2,w,2)}};
 if(draw)draw(A);
 const gs=c=>{const d=c.getImageData(0,0,w,h).data,f=new Float32Array(w*h);for(let i=0;i<f.length;i++)f[i]=d[i*4+3]/255;return f};
 const s0=gs(S),s1=blur(s0,w,h,1),s2=blur(s0,w,h,o.round),d1=gs(D),j1=blur(gs(J),w,h,1),pd=P.getImageData(0,0,w,h).data,H=new Float32Array(w*h);
 const ox=rnd()*512|0,oy=rnd()*512|0,map=mk(w,h),nm=mk(w,h),mc=map.getContext('2d'),nc=nm.getContext('2d'),md=mc.createImageData(w,h),nd=nc.createImageData(w,h),car=new Float32Array(w*h),k=o.scale;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=(x*k|0)+ox,Y=(y*k|0)+oy,b=at(big,X,Y),m=at(mid,X+90,Y+40),f=at(fine,X,Y),cr=Math.abs(at(big,X+200,Y+333)-.5),
   ero=1-o.worn*ss(.46,.66,at(mid,X+300,Y+170)),c=s1[i]*(1.25-s2[i]*.85)*ero;car[i]=c;
  let z=b*3.2+m*1.5+f*.55*o.rough-c*2.5*o.depth-d1[i]*.75*ero*o.depth-j1[i]*2.2;if(o.crack)z-=(1-ss(0,.0065,cr))*1.5*o.crack*ss(.5,.6,at(mid,X+10,Y+222));
  const chip=ss(.69,.75,at(mid,X+410,Y+77));z-=chip*.9;
  if(o.edge){const e=Math.min(x,y,w-1-x,h-1-y)+(m-.5)*o.edge*1.8;z-=(1-ss(0,o.edge,e))*4}H[i]=z;
  let t=.52+.48*ss(.3,.72,b*.6+m*.4),R=o.dark[0]+(o.tone[0]-o.dark[0])*t,G=o.dark[1]+(o.tone[1]-o.dark[1])*t,B=o.dark[2]+(o.tone[2]-o.dark[2])*t;
  const pa=pd[i*4+3]/255;if(pa>0){const gy=(pd[i*4]+pd[i*4+1]+pd[i*4+2])/3;for(let j=0;j<3;j++)pd[i*4+j]=pd[i*4+j]*.78+gy*.14;const q=pa*ss(o.flake-.05,o.flake+.07,at(mid,X+300,Y+170)*.0+1-at(mid,X+300,Y+170)*.8-at(fine,X+50,Y)*.2+.13)*(.62+.3*f)*(1-chip*.8);R+=(pd[i*4]*.86-R)*q;G+=(pd[i*4+1]*.86-G)*q;B+=(pd[i*4+2]*.86-B)*q}
  const sh=(1-.52*c)*(1-.5*d1[i]*ero)*(1-.6*j1[i])*(.8+.34*f)*(.9+.15*b)*(1-.07*ss(.54,.74,at(big,X+120,Y+60)));md.data[i*4]=R*sh;md.data[i*4+1]=G*sh;md.data[i*4+2]=B*sh;md.data[i*4+3]=255}
 const st=.95;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const l=H[y*w+(x+w-1)%w],r=H[y*w+(x+1)%w],u=H[(y+h-1)%h*w+x],d=H[(y+1)%h*w+x];let a=(l-r)*st,b=(d-u)*st,q=1/Math.sqrt(a*a+b*b+1);nd.data[i*4]=128+a*q*127;nd.data[i*4+1]=128+b*q*127;nd.data[i*4+2]=128+q*127;nd.data[i*4+3]=255}
 mc.putImageData(md,0,0);nc.putImageData(nd,0,0);let em;if(o.glow){em=mk(w,h);const e=em.getContext('2d'),ed=e.createImageData(w,h);for(let i=0;i<car.length;i++){const v=Math.min(255,car[i]*190+s2[i]*60);ed.data[i*4]=ed.data[i*4+1]=ed.data[i*4+2]=v;ed.data[i*4+3]=255}e.putImageData(ed,0,0)}
 return{map,nm,em}}
/* 打光後輸出成 CSS 背景 */
function css(t){const w=t.map.width,h=t.map.height,c=mk(w,h),x=c.getContext('2d');x.drawImage(t.map,0,0);const d=x.getImageData(0,0,w,h),n=t.nm.getContext('2d').getImageData(0,0,w,h).data;for(let i=0;i<d.data.length;i+=4){const l=.55+((n[i]-128)*-.5+(n[i+1]-128)*.7)/127*1.1+.55*(n[i+2]-128)/127;for(let j=0;j<3;j++)d.data[i+j]*=l}x.putImageData(d,0,0);return`url(${c.toDataURL('image/jpeg',.8)})`}
return{bake,css,rnd,mk,big,N}})();
