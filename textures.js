(()=>{const cache={};
function cv(s,draw){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);return c;}
function speck(g,s,n,cols,r=2){for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*s,Math.random()*s,r,r);}}
const draw={
asphalt:(g,s)=>{g.fillStyle='#3c3f44';g.fillRect(0,0,s,s);speck(g,s,5000,['#2c2e32','#55595f','#474a50']);g.fillStyle='#e8e4d0';g.fillRect(8,0,4,s);g.fillRect(s-12,0,4,s);g.fillStyle='#f4c430';g.fillRect(s/2-3,20,6,s*.5);},
brick:(g,s)=>{g.fillStyle='#c9bba8';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=16)for(let x=-32;x<s;x+=32){g.fillStyle=`hsl(12,55%,${34+Math.random()*12}%)`;g.fillRect(x+(y%32?16:0)+1,y+1,30,14);}},
wall:(g,s)=>{g.fillStyle='#eee';g.fillRect(0,0,s,s);speck(g,s,2500,['#ddd','#fff','#d2d2d2']);g.fillStyle='#26404f';for(let y=40;y<s;y+=96)for(let x=24;x<s;x+=80){g.fillRect(x,y,40,44);g.fillStyle='#8fb8cc';g.fillRect(x+4,y+4,14,36);g.fillRect(x+22,y+4,14,36);g.fillStyle='#26404f';}},
grass:(g,s)=>{g.fillStyle='#4f8a3a';g.fillRect(0,0,s,s);speck(g,s,7000,['#3f7530','#63a046','#77a84a','#6d7f3a']);},
tin:(g,s)=>{for(let x=0;x<s;x+=16){const q=g.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'#666');q.addColorStop(.5,'#ddd');q.addColorStop(1,'#666');g.fillStyle=q;g.fillRect(x,0,16,s);}speck(g,s,300,['#8a5a3c'],3);}};
G.tex=(name,rx=1,ry=1,color=true)=>{const c=cache[name]||(cache[name]=cv(256,draw[name])),t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(color)t.encoding=THREE.sRGBEncoding;return t;};
G.waterNormal=()=>{const t=new THREE.CanvasTexture(cv(128,(g,s)=>{const d=g.createImageData(s,s),k=Math.PI*2/s;for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=(y*s+x)*4;d.data[i]=128+50*Math.cos(k*(3*x+2*y));d.data[i+1]=128+50*Math.cos(k*(5*y-x));d.data[i+2]=235;d.data[i+3]=255;}g.putImageData(d,0,0);}));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(24,8);return t;};
G.pbr=(name,rx,ry,rough=.85,metal=0,bump=.05)=>new THREE.MeshStandardMaterial({map:G.tex(name,rx,ry),bumpMap:G.tex(name,rx,ry,false),bumpScale:bump,roughness:rough,metalness:metal});
})();
