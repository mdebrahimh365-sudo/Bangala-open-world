const TEXS=[];
function tex(draw,r=1,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.encoding=THREE.sRGBEncoding;TEXS.push(t);return t}
const noise=(base,dot)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=dot;for(let i=0;i<2500;i++)g.fillRect(Math.random()*w,Math.random()*h,2,2)};
const TEX={grass:tex(noise('#4f8f3a','#3f7a2e'),40),road:tex(noise('#3b3d40','#4b4e52'),4),
tile:tex((g,w)=>{g.fillStyle='#ddd8cc';g.fillRect(0,0,w,w);g.strokeStyle='#aaa';for(let i=0;i<=w;i+=32){g.strokeRect(i,0,32,w);g.strokeRect(0,i,w,32)}},3),
pitch:tex((g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#2f9a3c':'#38a845';g.fillRect(i*64,0,64,h)}g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(10,10,492,300);g.beginPath();g.moveTo(256,10);g.lineTo(256,310);g.moveTo(306,160);g.arc(256,160,50,0,7);g.stroke();g.strokeRect(10,90,70,140);g.strokeRect(432,90,70,140)},1,512,320)};
const sign=(text,bg='#0a6b3b',fg='#fff')=>tex((g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='bold 40px "Hind Siliguri",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2,w-16)},1,512,80);
TEX.paddy=tex(noise('#86b83a','#cfdc5e'),5);
TEX.hawaii=tex((g,w)=>{g.fillStyle='#e8554e';g.fillRect(0,0,w,w);for(let i=0;i<70;i++){const x=Math.random()*w,y=Math.random()*w;g.fillStyle=i%3?'#ffd166':'#2ec4b6';for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*7,y+Math.sin(k*1.26)*7,6,0,7);g.fill()}}},1);
