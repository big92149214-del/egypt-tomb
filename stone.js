/* 材質：開發時輸出雕刻遮罩給離線烘焙；遊戲時直接讀烘好的貼圖 */
const Stone=(()=>{
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const api={rnd,mk,n:0,assets:null,cap:null};
/* 把符號依線條切成區塊，各自上色，像真的壁畫那樣分件敷彩 */
const memo={};
function paint(ch,pal){const key=ch+pal;if(memo[key])return memo[key];const Z=840,o=mk(Z,Z),x=o.getContext('2d',{willReadFrequently:true}),f=mk(Z,Z),y=f.getContext('2d',{willReadFrequently:true});
 for(const[c,font]of[[x,'Eg'],[y,'EgF']]){c.font=`600px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,Z/2,Z/2)}
 const ink=x.getImageData(0,0,Z,Z).data,sil=y.getImageData(0,0,Z,Z).data,lab=new Int32Array(Z*Z),reg=[];
 for(let i=0;i<Z*Z;i++){if(lab[i]||sil[i*4+3]<128||ink[i*4+3]>110)continue;const id=reg.length+1,st=[i];lab[i]=id;let n=0,sy=0,sx=0;while(st.length){const q=st.pop();n++;sy+=q/Z|0;sx+=q%Z;for(const d of[1,-1,Z,-Z]){const r=q+d;if(r>=0&&r<Z*Z&&!lab[r]&&sil[r*4+3]>=128&&ink[r*4+3]<=110){lab[r]=id;st.push(r)}}}reg.push({id,n,y:sy/n/Z,x:sx/n/Z})}
 const cp=ch.codePointAt(0),hum=cp<0x1307a,bird=cp>=0x1313f&&cp<0x13171,mam=cp>=0x130d2&&cp<0x13112,tot=reg.reduce((a,r)=>a+r.n,0)||1,top=Math.min(...reg.filter(r=>r.n>tot*.01).map(r=>r.y),1),big=[...reg].sort((a,b)=>b.n-a.n);
 const C={BL:'#2b5a8a',RD:'#9c3420',GR:'#3c7a5e',YE:'#cf9a3e',BK:'#2a211b',WH:'#e9dfc6',SK:'#9a5230'},main=C[pal]||C.BL,acc=[C.YE,C.RD,C.WH,C.GR,C.BL];
 const col={};reg.forEach((r,i)=>{let c=main;if(hum){c=r.y<top+.035?(cp===0x1305b?C.RD:C.BK):r===big[0]?(r.y>.52?C.WH:C.SK):r.n<tot*.03?C.YE:r.y>.56&&r.n>tot*.1?C.WH:C.SK}else if(bird)c=r===big[0]?main:r.n<tot*.02?C.BK:acc[(i*7+cp)%5];else if(mam)c=r===big[0]?(cp%2?C.YE:C.SK):r.n<tot*.03?C.BK:C.WH;else if(r!==big[0])c=acc[(i*3+cp)%5];col[r.id]=c});
 const out=mk(Z,Z),oc=out.getContext('2d'),d=oc.createImageData(Z,Z);for(let i=0;i<Z*Z;i++){if(sil[i*4+3]<90)continue;const c=lab[i]?col[lab[i]]:(hum?'#5a2415':'#33261c'),v=parseInt(c.slice(1),16);d.data[i*4]=v>>16;d.data[i*4+1]=v>>8&255;d.data[i*4+2]=v&255;d.data[i*4+3]=255}oc.putImageData(d,0,0);return memo[key]=out}
function bake(w,h,draw,o={}){const i=api.n++;if(api.assets)return api.assets[i];const k=o.k||(w*h<160000?1.25:w*h<700000?1.5:2),W=Math.round(w*k),HH=Math.round(h*k);
 const cs=['S','D','P','J','G'].map(()=>mk(W,HH)),[S,D,P,J,G]=cs.map(c=>{const x=c.getContext('2d',{willReadFrequently:true});x.scale(W/w,HH/h);x.fillStyle=x.strokeStyle='#fff';return x});
 const A={S,D,P,J,G,w,h,glyph(ch,x,y,s,col,f){for(const[c,font,st]of[[S,'EgF',0],[D,'Eg',1]]){c.save();c.translate(x,y);if(f)c.scale(-1,1);c.font=`${s}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,0);if(st){c.lineWidth=Math.max(.5,s*.006);c.strokeText(ch,0,0)}c.restore()}
   if(col){const p=Array.isArray(col)?'SK':({'#1f4f86':'BL','#a2331b':'RD','#2f7a5c':'GR','#d59a35':'YE','#2a1a10':'BK','#e6d8b6':'WH','#9c4a24':'SK'}[col]||'BL'),im=paint(ch,p);P.save();P.translate(x,y);if(f)P.scale(-1,1);P.scale(s/600,s/600);P.drawImage(im,-420,-420);P.restore()}},
  text(t,x,y,s,col,font){for(const c of[S,...(col?[P]:[]),...(col==='gold'?[G]:[])]){c.save();c.font=`${s}px ${font||'Cactus'}`;c.textAlign='center';c.textBaseline='middle';if(c===P)c.fillStyle=col==='gold'?'#d8a548':col;c.fillText(t,x,y);if(s>40){c.lineWidth=s*.018;c.strokeStyle=c.fillStyle;c.strokeText(t,x,y)}c.restore()}},
  /* 把符號放進指定的框：自動縮放，站在地面線上 */
  fit(ch,x0,x1,y0,y1,col,f,mid){S.save();S.font='100px EgF';S.textAlign='center';S.textBaseline='middle';const b=S.measureText(ch);S.restore();const L=b.actualBoundingBoxLeft,R=b.actualBoundingBoxRight,U=b.actualBoundingBoxAscent,V=b.actualBoundingBoxDescent,z=Math.min((x1-x0)/(L+R),(y1-y0)/(U+V)),q=(f?-1:1)*(L-R)/2*z;A.glyph(ch,(x0+x1)/2+q,mid?(y0+y1)/2+(U-V)/2*z:y1-V*z,z*100,col,f)},
  band(y,hh,col){P.fillStyle=col;P.fillRect(0,y,w,hh);J.fillRect(0,y,w,1.2);J.fillRect(0,y+hh-1.2,w,1.2)}};
 if(draw)draw(A);api.cap.push({i,W,H:HH,o:{...o,draw:!!draw},m:cs.map(c=>c.toDataURL('image/png'))});const t=mk(4,4);return{map:t,nm:t,em:o.glow?t:null}}
async function load(tick){const man=await(await fetch('tex/manifest.json?v=4')).json(),L=s=>new Promise((r,j)=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>j(new Error(s));m.src=s+'?v=4'}),out=[],big={};
 await Promise.all(man.sheets.map(async s=>{big[s]=await L('tex/'+s);tick()}));
 for(const a of man.items){const cut=(s,r)=>{if(!s)return null;if(!r)return big[s];const c=mk(r[2],r[3]);c.getContext('2d').drawImage(big[s],r[0],r[1],r[2],r[3],0,0,r[2],r[3]);return c};out.push({map:cut(a.c,a.r),nm:cut(a.n,a.r),em:cut(a.e,a.r)})}api.assets=out}
return Object.assign(api,{bake,load})})();
