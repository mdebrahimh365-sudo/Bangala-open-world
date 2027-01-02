const TEXS=[];
function tex(draw,r=1,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.encoding=THREE.sRGBEncoding;TEXS.push(t);return t}
const noise=(base,dot)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=dot;for(let i=0;i<2500;i++)g.fillRect(Math.random()*w,Math.random()*h,2,2)};
const TEX={grass:tex(noise('#4f8f3a','#3f7a2e'),40),road:tex(noise('#3b3d40','#4b4e52'),4),
tile:tex((g,w)=>{g.fillStyle='#ddd8cc';g.fillRect(0,0,w,w);g.strokeStyle='#aaa';for(let i=0;i<=w;i+=32){g.strokeRect(i,0,32,w);g.strokeRect(0,i,w,32)}},3),
pitch:tex((g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#2f9a3c':'#38a845';g.fillRect(i*64,0,64,h)}g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(10,10,492,300);g.beginPath();g.moveTo(256,10);g.lineTo(256,310);g.moveTo(306,160);g.arc(256,160,50,0,7);g.stroke();g.strokeRect(10,90,70,140);g.strokeRect(432,90,70,140)},1,512,320)};
const sign=(text,bg='#0a6b3b',fg='#fff')=>tex((g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='bold 40px "Hind Siliguri",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2,w-16)},1,512,80);
TEX.paddy=tex(noise('#86b83a','#cfdc5e'),5);
TEX.hawaii=tex((g,w)=>{g.fillStyle='#e8554e';g.fillRect(0,0,w,w);for(let i=0;i<70;i++){const x=Math.random()*w,y=Math.random()*w;g.fillStyle=i%3?'#ffd166':'#2ec4b6';for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*7,y+Math.sin(k*1.26)*7,6,0,7);g.fill()}}},1);
// value-noise surfaces
function vnoise(g,w,a){[8,32,128].forEach((n,i)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');for(let p=0;p<n*n;p++){const v=Math.random()*255|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(p%n,p/n|0,1,1)}g.globalAlpha=a/(i+1);g.drawImage(c,0,0,w,w)});g.globalAlpha=1}
function cracks(g,w,n){g.strokeStyle='rgba(20,20,20,.55)';g.lineWidth=1;for(let i=0;i<n;i++){let x=Math.random()*w,y=Math.random()*w;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=Math.random()*24-12,y+=Math.random()*24-12);g.stroke()}}
const surf=(base,rep,draw,a=.3)=>tex((g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);vnoise(g,w,a);draw(g,w)},rep);
TEX.road=surf('#404246',4,(g,w)=>{g.fillStyle='rgba(0,0,0,.18)';g.fillRect(55,0,30,w);g.fillRect(170,0,30,w);cracks(g,w,16);for(let i=0;i<7;i++){g.fillStyle=i%2?'rgba(15,15,18,.4)':'rgba(120,118,112,.22)';g.fillRect(Math.random()*w,Math.random()*w,14+Math.random()*34,10+Math.random()*26)}g.strokeStyle='rgba(8,8,8,.45)';g.lineWidth=4;for(let i=0;i<3;i++){const x=Math.random()*w,y=Math.random()*w,b=Math.random()*40-20;[0,14].forEach(o=>{g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x+o+b,y+45,x+o+b*.4,y+95);g.stroke()})}});
TEX.concrete=surf('#eceae4',2,(g,w)=>cracks(g,w,4),.2);
TEX.tin=surf('#ddd',3,(g,w)=>{for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,5,w);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+8,0,3,w)}},.2);
TEX.brick=surf('#e4dcd2',3,(g,w)=>{g.fillStyle='#777';for(let y=0;y<w;y+=32){g.fillRect(0,y,w,3);for(let x=(y/32%2)*32;x<w;x+=64)g.fillRect(x,y,3,32)}},.2);
TEX.cc=surf('#c9c7c0',1,(g,w)=>{g.strokeStyle='#555';g.lineWidth=6;for(let x=0;x<w;x+=64)for(let y=0;y<w;y+=64)g.strokeRect(x,y,64,64)});
TEX.wet=tex((g,w)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,w,w);g.fillStyle='#262626';for(let i=0;i<9;i++){g.beginPath();g.ellipse(Math.random()*w,Math.random()*w,8+Math.random()*24,5+Math.random()*12,i,0,7);g.fill()}},3);
TEX.wet.encoding=THREE.LinearEncoding;
function normalMap(t,k){const s=t.image,w=s.width,h=s.height,c=document.createElement('canvas');c.width=w;c.height=h;const d=s.getContext('2d').getImageData(0,0,w,h).data,g=c.getContext('2d'),o=g.createImageData(w,h),H=(x,y)=>d[(((y+h)%h)*w+(x+w)%w)*4]/255;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(H(x-1,y)-H(x+1,y))*k,b=(H(x,y+1)-H(x,y-1))*k,l=Math.hypot(a,b,1),i=(y*w+x)*4;o.data[i]=(a/l+1)*127;o.data[i+1]=(b/l+1)*127;o.data[i+2]=(1/l+1)*127;o.data[i+3]=255}
g.putImageData(o,0,0);const n=new THREE.CanvasTexture(c);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(t.repeat.x,t.repeat.y);TEXS.push(n);return n}
// fabric, skin, hair relief
const bump=(k,draw,a=.5,rep=4)=>normalMap(surf('#888',rep,draw,a),k);
TEX.weaveN=bump(1.2,(g,w)=>{g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<w;i+=4){g.fillRect(i,0,1,w);g.fillRect(0,i,w,1)}g.fillStyle='#222';g.fillRect(64,0,2,w)});
TEX.denimN=bump(1.8,(g,w)=>{g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;for(let i=-w;i<w;i+=6){g.beginPath();g.moveTo(i,0);g.lineTo(i+w,w);g.stroke()}});
TEX.skinN=bump(.6,()=>{},.6,2);
TEX.hairN=bump(2.5,(g,w)=>{for(let i=0;i<w;i+=3){g.fillStyle=`rgba(0,0,0,${Math.random()*.7})`;g.fillRect(i,0,2,w)}},.2,2);
// v14 architecture surfaces
TEX.plaster=surf('#ece8df',1,(g,w)=>{for(let i=0;i<26;i++){const x=Math.random()*w,h=30+Math.random()*120,q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(70,60,45,.3)');q.addColorStop(1,'rgba(70,60,45,0)');g.fillStyle=q;g.fillRect(x,0,2+Math.random()*6,h)}cracks(g,w,3)},.18);
TEX.tile=surf('#eef0ee',3,(g,w)=>{g.strokeStyle='rgba(120,130,140,.4)';for(let i=0;i<9;i++){g.beginPath();g.moveTo(Math.random()*w,0);g.bezierCurveTo(Math.random()*w,80,Math.random()*w,170,Math.random()*w,w);g.stroke()}g.strokeStyle='#999';for(let i=0;i<=w;i+=128){g.strokeRect(i,0,128,w);g.strokeRect(0,i,w,128)}},.12);
TEX.wood=surf('#a8743f',1,(g,w)=>{g.fillStyle='rgba(50,25,5,.3)';for(let y=0;y<w;y+=7)g.fillRect(0,y,w,1+Math.random()*3)});
TEX.rough=surf('#bbb',2,()=>{},.6);TEX.rough.encoding=THREE.LinearEncoding;

TEX.fabric=tex((g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<w;i+=6){g.fillRect(i,0,2,w);g.fillRect(0,i,w,2)}},3);
{const g=TEX.tile.image.getContext('2d');g.strokeStyle='rgba(110,110,130,.35)';for(let i=0;i<18;i++){let x=Math.random()*256,y=Math.random()*256;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=Math.random()*30-10,y+=Math.random()*24-12);g.stroke()}TEX.tile.needsUpdate=true}
function roughFrom(src,lo,hi){const c=document.createElement('canvas');c.width=src.image.width;c.height=src.image.height;const g=c.getContext('2d');g.drawImage(src.image,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const v=(lo+(hi-lo)*(a[i]+a[i+1]+a[i+2])/765)*255;a[i]=a[i+1]=a[i+2]=v}g.putImageData(d,0,0);const r=new THREE.CanvasTexture(c);r.wrapS=r.wrapT=THREE.RepeatWrapping;r.repeat.copy(src.repeat);TEXS.push(r);return r}

{const g=TEX.pitch.image.getContext('2d');g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.ellipse(256,160,238,144,0,0,7);g.stroke();TEX.pitch.needsUpdate=true}

// v41: plaza paving, step brick, castle gradient, spiral column
const PAVE41=tex((g,w,h)=>{g.fillStyle='#b5695a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8%2)*8;x<w;x+=16){g.fillStyle=['#a95f52','#bd7363','#b06a5c','#9c6a62'][Math.random()*4|0];g.fillRect(x,y,15,7)}g.strokeStyle='#8b827c';g.lineWidth=8;g.strokeRect(52,52,152,152);g.strokeStyle='#e6e1d8';g.lineWidth=9;g.strokeRect(0,0,w,h)},1,256,256);
const STEP41=tex((g,w,h)=>{g.fillStyle='#d2b4a4';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*16;x<w;x+=32){g.fillStyle=Math.random()<.5?'#a8493a':'#b75644';g.fillRect(x+1,y+1,30,14)}},1,128,64);
const CASTLE41=tex((g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[[0,'#ffd61f'],[.5,'#ffc414'],[.72,'#ff7a2a'],[.86,'#ec1e79'],[1,'#d5147e']].forEach(c=>q.addColorStop(...c));g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#0000001c';for(let y=0;y<h;y+=20){g.strokeRect(0,y,w,20);for(let x=(y/20%2)*16;x<w;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+20);g.stroke()}}},1,128,256);
const SPIRAL41=tex((g,w,h)=>{g.fillStyle='#ffc414';g.fillRect(0,0,w,h);g.strokeStyle='#b0338f';g.lineWidth=16;for(let y=-h;y<h*2;y+=48){g.beginPath();g.moveTo(0,y);g.lineTo(w,y-48);g.stroke()}},1,64,192);

// v42: rippled teal pond water
const WATER42=tex((g,w,h)=>{g.fillStyle='#0f7f72';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=Math.random()<.5?'#3fb9a6':'#0a655d';g.lineWidth=1+Math.random()*2;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y-4,x+18,y);g.stroke()}},3,128,128);
// v42: keep trees, palms and bananas off the plaza and monument
function clear42(L){for(let i=L.length;i--;){const[x,z]=L[i];if((x>-28&&x<18&&z>25&&z<67)||(x>-22&&x<5&&z>47&&z<73))L.splice(i,1)}}
