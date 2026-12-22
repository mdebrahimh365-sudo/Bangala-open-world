(()=>{const mats={};
G.mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const boxG=new THREE.BoxGeometry(1,1,1);
G.box=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(boxG,typeof c==='object'?c:G.mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m;};
G.cyl=(p,rt,rb,h,c,x,y,z,n=10)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),typeof c==='object'?c:G.mat(c));m.position.set(x,y,z);p.add(m);return m;};
function glow(c){const m=new THREE.MeshLambertMaterial({color:c,emissive:0});m.userData.glow=c;G.lamps.push(m);return m;}
function solid(x,z,w,d){G.colliders.push({x,z,w:w/2,d:d/2});}
function sign(p,text,x,y,z,bg,w=9){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(8,8,496,112);g.fillStyle='#fff';g.font='700 56px "Hind Siliguri",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,68,480);
const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));m.position.set(x,y,z);p.add(m);}
function building(s,x,z,w,h,d,c,roof,name,bg){G.box(s,w,h,d,c,x,h/2,z);G.box(s,w+1,.6,d+1,roof,x,h+.3,z);solid(x,z,w,d);
const f=z<35?1:-1;G.box(s,w*.3,2.4,.2,glow(0xffd27a),x,1.2,z+f*(d/2+.1));if(name)sign(s,name,x,h-1,z+f*(d/2+.2),bg,w*.9);}
function tree(s,x,z,palm){const h=palm?7:3;G.cyl(s,.25,.4,h,0x7a5230,x,h/2,z,6);if(palm)for(let i=0;i<6;i++){const l=G.box(s,4,.15,.9,0x2e8b3d,x+Math.cos(i)*1.7,h-.2,z+Math.sin(i)*1.7);l.rotation.set(0,-i,-.3);}else G.cyl(s,0,2.2,4,0x2f7d32,x,h+1.5,z,8);solid(x,z,.7,.7);}
function lamp(s,x,z){G.cyl(s,.12,.12,5,0x333333,x,2.5,z,6);G.box(s,.8,.4,.8,glow(0xfff2b0),x,5.1,z);}
G.buildMap=s=>{
G.box(s,320,1,340,0x5c9e4a,0,-.5,25);
G.box(s,240,.1,12,0x444a50,0,.02,35);G.box(s,12,.1,150,0x444a50,0,.03,112);
G.cyl(s,21,21,.1,0x444a50,0,.05,35,32);G.cyl(s,10,10,.4,0x8fbf6a,0,.2,35,32);sign(s,'ফ্যাশন স্কয়ার',0,3,35,'#1e8a4a');
for(let i=0;i<6;i++){const a=i*Math.PI/3+.4,x=Math.cos(a)*8,z=35+Math.sin(a)*8;i%2?lamp(s,x,z):tree(s,x,z);G.box(s,2.4,.5,.8,0xc8332b,x*.6,.7,35+(z-35)*.6);}
for(let x=-100;x<=100;x+=25)if(Math.abs(x)>15)lamp(s,x,43);for(let z=65;z<170;z+=25)lamp(s,8,z);
// Jakob Tower
for(let i=0;i<8;i++){const y=i*5.5,r=6-i*.35;G.cyl(s,r-.3,r,4.8,new THREE.MeshLambertMaterial({color:0x8fd3f4,transparent:true,opacity:.75}),0,y+2.4,0,8);G.cyl(s,r+.4,r+.4,.7,glow(0xdfe6ea),0,y+5.15,0,8);}
G.cyl(s,7,6,.6,0xb0bec5,0,44,0,16);for(let i=0;i<20;i++){const a=i*Math.PI/10;G.box(s,.15,1.2,.15,0x222222,Math.cos(a)*6.6,44.9,Math.sin(a)*6.6);}
G.cyl(s,.1,.4,9,0xc8332b,0,51,0);G.box(s,3,3.4,.4,glow(0xf4b820),0,1.7,6);sign(s,'জ্যাকব টাওয়ার',0,5,6.6,'#0b3b3c');solid(0,0,11,11);
// Bazar
const shops=['চরফ্যাশন বাজার','হোটেল','ফার্মেসি','মুদি দোকান','চায়ের দোকান'],cols=[0xe8d8a8,0x9ad0c2,0xf2a65a,0xd9e4ec,0xf28b82];
for(let i=0;i<10;i++){const k=i%5,x=-35-k*14,z=i<5?21:50;building(s,x,z,11,5,8,cols[k],i%2?0x8a9ba8:0xa0522d,shops[k],i%2?'#c8332b':'#0b5d8a');}
building(s,70,5,30,10,14,0xf3e3c3,0xa03a2e,'চরফ্যাশন সরকারি কলেজ','#7a1f1f');
building(s,70,65,26,8,14,0xffffff,0x1e8a4a,'উপজেলা হাসপাতাল','#c8332b');
for(let i=0;i<8;i++){const x=(i%2?-1:1)*(22+(i%4)*4),z=68+i*14;building(s,x,z,7,3.5,6,0xb7c4cc,i%3?0x8b3a2b:0x2d6a8f);}
for(let x=55;x<=130;x+=25)for(let z=95;z<=165;z+=23){G.box(s,23,.15,21,(x+z)%2?0x9ccc3c:0x7cb342,x,.05,z);G.box(s,23,.4,.6,0x8d6e48,x,.2,z+11);}
[[-70,90],[-95,140]].forEach(p=>{G.cyl(s,17,17,.2,0x8d6e48,p[0],.08,p[1],24);G.cyl(s,15,15,.2,0x3d8fa8,p[0],.12,p[1],24);for(let i=0;i<8;i++)tree(s,p[0]+Math.cos(i*.8)*20,p[1]+Math.sin(i*.8)*20,i%2);});
// Betua ghat
G.box(s,320,.2,90,0x5b8c8a,0,.1,240);G.box(s,142,1,4,0x9c7a50,-79,.3,190);G.box(s,142,1,4,0x9c7a50,79,.3,190);G.box(s,14,.4,16,0x8d6e63,0,.3,192);
sign(s,'বেতুয়া লঞ্চ ঘাট',-12,4,180,'#0b5d8a',12);
for(let x=-140;x<=140;x+=14)if(Math.abs(x)>20)tree(s,x,186,true);
[-30,28].forEach(x=>{G.box(s,30,3,10,0x1d4e89,x,1.7,205);G.box(s,26,3,9,0xffffff,x,4.7,205);G.box(s,20,2.5,8,0xf1f1f1,x,7.4,205);for(let i=-11;i<=11;i+=3.7)G.box(s,1.6,1.2,.2,glow(0xffd27a),x+i,4.8,200.4);G.cyl(s,.8,.8,3,0xc8332b,x+5,10,205);sign(s,x<0?'এমভি চরফ্যাশন':'এমভি ভোলা',x,2,199.9,'#c8332b');});
for(let i=0;i<5;i++){const x=-95+i*45+(i>1?15:0);G.box(s,7,1,2.2,0x6d4c2f,x,.6,198+i%2*8);G.cyl(s,1.1,1.1,3,0xc9a66b,x,1.4,198+i%2*8).rotation.z=Math.PI/2;}
};})();
