(()=>{const mats={},moving=[],palms=[];
G.mat=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.45,metalness:.2}));
let soft,hard;
function rounded(){const s=new THREE.Shape(),a=.42;s.moveTo(-a,-.5);s.lineTo(a,-.5);s.quadraticCurveTo(.5,-.5,.5,-a);s.lineTo(.5,a);s.quadraticCurveTo(.5,.5,a,.5);s.lineTo(-a,.5);s.quadraticCurveTo(-.5,.5,-.5,a);s.lineTo(-.5,-a);s.quadraticCurveTo(-.5,-.5,-a,-.5);
const g=new THREE.ExtrudeGeometry(s,{depth:.9,bevelEnabled:true,bevelSize:.02,bevelOffset:-.02,bevelThickness:.05,bevelSegments:2,curveSegments:3});g.translate(0,0,-.45);return g;}
G.box=(p,w,h,d,c,x,y,z)=>{const plain=typeof c!=='object';const m=new THREE.Mesh(plain?soft||(soft=rounded()):hard||(hard=new THREE.BoxGeometry(1,1,1)),plain?G.mat(c):c);m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m;};
G.cyl=(p,rt,rb,h,c,x,y,z,n=20)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),typeof c==='object'?c:G.mat(c));m.position.set(x,y,z);p.add(m);return m;};
function glow(c){const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.3,emissive:0});m.userData.glow=c;G.lamps.push(m);return m;}
function solid(x,z,w,d){G.colliders.push({x,z,w:w/2,d:d/2});}
function sign(p,text,x,y,z,bg,w=9){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(8,8,496,112);g.fillStyle='#fff';g.font='700 56px "Hind Siliguri",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,68,480);
const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);p.add(m);}
function road(s,pts,w,mat,y){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],y,p[1]))),n=60,v=[],uv=[],nm=[],ix=[],len=c.getLength();
for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),ox=-t.z*w/2,oz=t.x*w/2;v.push(p.x+ox,y,p.z+oz,p.x-ox,y,p.z-oz);uv.push(0,i/n*len/10,1,i/n*len/10);nm.push(0,1,0,0,1,0);if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));g.setIndex(ix);s.add(new THREE.Mesh(g,mat));}
function building(s,x,z,w,h,d,tex,color,name,bg,tin){const wall=G.pbr(tex,w/8,h/6);wall.color.set(color).convertSRGBToLinear();G.box(s,w,h,d,wall,x,h/2,z);solid(x,z,w,d);
const f=z<35?1:-1,fz=z+f*(d/2+.1);
if(tin){const r=G.pbr('tin',4,1,.4,.6);[-1,1].forEach(k=>{G.box(s,w+1,.15,d*.6,r,x,h+.9,z+k*d*.27).rotation.x=k*.35;});}else{G.box(s,w+.8,.4,d+.8,0x8d8f91,x,h+.2,z);G.box(s,2,1.4,2,0x2d6a8f,x+w*.3,h+1,z);}
G.box(s,w*.35,2.4,.2,glow(0xffd27a),x,1.2,fz);G.box(s,w,.2,1.6,0xc8332b,x,2.9,fz+f*.6).rotation.x=f*.18;if(name)sign(s,name,x,Math.min(h-.8,4.3),fz+f*.15,bg,w*.9);}
function tree(s,x,z,palm){const h=palm?8:3.5;G.cyl(s,.18,.4,h,0x6b4a2e,x,h/2,z,8);const top=new THREE.Group();top.position.set(x,h,z);s.add(top);
if(palm){const leaf=G.mat(0x2e8b3d);for(let i=0;i<8;i++){const a=new THREE.Group();a.rotation.y=i*.785;const l=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),leaf);l.scale.set(2.4,.08,.45);l.position.set(2.1,-.4,0);l.rotation.z=-.35;a.add(l);top.add(a);}palms.push(top);}
else[[0,1.3,0,2],[1.1,.6,.4,1.4],[-1,.7,-.5,1.5]].forEach((q,i)=>{const b=new THREE.Mesh(new THREE.IcosahedronGeometry(q[3],1),G.mat(i?0x3c8c38:0x2f7332));b.position.set(q[0],q[1],q[2]);top.add(b);});solid(x,z,.7,.7);}
function lamp(s,x,z){G.cyl(s,.08,.14,6,0x3a3f44,x,3,z,8);G.box(s,1.2,.2,.4,glow(0xfff2b0),x+.4,6,z);}
function openShop(s,x,z,color,name,type){const wall=G.pbr('tin',2,1,.7,.2);wall.color.set(color).convertSRGBToLinear();
const part=(w,h,d,px,pz,y=h/2,col=true)=>{G.box(s,w,h,d,wall,px,y,pz);if(col)solid(px,pz,w,d);};
part(11,4.5,.3,x,z-4);part(.3,4.5,8,x-5.5,z);part(.3,4.5,8,x+5.5,z);part(3.8,4.5,.3,x-3.6,z+4);part(3.8,4.5,.3,x+3.6,z+4);part(3.4,1.2,.3,x,z+4,3.9,false);
G.box(s,11,.1,8,G.pbr('brick',5,4),x,.08,z);const roof=G.box(s,12,.3,9,G.pbr('tin',4,1,.4,.6),x,4.7,z);sign(s,name,x,4,z+4.3,'#0b5d8a',9);
G.box(s,4,1.1,.8,0x6d4c2f,x,.55,z-1.6);solid(x,z-1.6,4,.8);const k=G.person(0xffffff,0x1e6b4a);k.position.set(x,0,z-2.8);s.add(k);
for(let y=1.6;y<4;y+=.9){G.box(s,9,.08,.6,0x8d6e48,x,y,z-3.6);for(let i=-4;i<=4;i++)G.cyl(s,.2,.2,.5,[0xc8332b,0x1e8a4a,0xf4b820,0x1565c0][(i+4)%4],x+i,y+.3,z-3.6,10);}
if(type==='tea'){[-3.5,3.5].forEach(o=>{G.box(s,1.6,.12,1.2,0x8b5a2b,x+o,1,z+1);G.cyl(s,.1,.1,1,0x333333,x+o,.5,z+1);[-1.1,1.1].forEach(q=>G.box(s,.6,.6,.6,0xc8332b,x+o+q,.3,z+1));solid(x+o,z+1,1.6,1.2);});
for(let i=-3;i<=3;i++)G.cyl(s,0,.18,.25,0xd99a3d,x+i*.4,1.3,z-1.6,4);}else G.box(s,.3,1,.1,0x1e8a4a,x+4,2.6,z+4.25),G.box(s,1,.3,.1,0x1e8a4a,x+4,2.6,z+4.26);
G.interiors.push({x,z,type,roof});}
function roadSigns(s){[['সদর রোড ←',-24,45],['বেতুয়া লঞ্চ ঘাট ↓',9,60],['জিন্নাহগড় →',48,44],['শশীভূষণ ↓',-9,100],['দক্ষিণ আইচা ↓',9,150]].forEach(([t,x,z])=>{G.cyl(s,.1,.1,4,0x9a9a92,x,2,z,8);sign(s,t,x,4.4,z,'#0a6b3a',6.5);});}
function mosque(s){const x=36,z=-30,white=0xf2efe6;building(s,x,z-4,14,6,9,'wall',white);
const dome=(px,py,pz,r)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,6.29,0,1.57),G.mat(0x1e8a4a));d.position.set(px,py,pz);s.add(d);};dome(x,6.4,z-4,3.5);
[-8,8].forEach(o=>{G.cyl(s,.6,.8,13,white,x+o,6.5,z-4);dome(x+o,13,z-4,1);solid(x+o,z-4,1.6,1.6);});
[[x-10,z+2,.4,16],[x+10,z+2,.4,16],[x-6.5,z+10,7,.4],[x+6.5,z+10,7,.4]].forEach(([px,pz,w,d])=>{G.box(s,w,1.6,d,white,px,.8,pz);solid(px,pz,w,d);});
G.box(s,20,.1,13,G.pbr('brick',8,5),x,.08,z+4);sign(s,'খাসমহল জামে মসজিদ',x,4,z+.8,'#0b5d3a',10);}
G.buildMap=s=>{roadSigns(s);mosque(s);building(s,72,-30,18,7,11,'wall',0x9fc4e8,'চরফ্যাশন থানা','#1a2f6b');
G.box(s,320,1,340,G.pbr('grass',40,42,.95),0,-.5,25);
const tar=G.pbr('asphalt',1,1,.8),brick=G.pbr('brick',1,3,.9),walk=G.pbr('brick',20,1,.9);
road(s,[[-120,35],[0,35],[120,35]],12,tar,.04);road(s,[[0,35],[0,110],[0,187]],12,tar,.05);
road(s,[[-6,110],[-35,104],[-48,125],[-75,116],[-90,95],[-125,85]],4,brick,.06);
G.cyl(s,21,21,.1,G.pbr('asphalt',5,5),0,.05,35,48);
[-1,1].forEach(k=>{G.box(s,90,.2,2.4,walk,k*68,.1,35+k*7.4);G.box(s,90,.2,2.4,walk,k*68,.1,35-k*7.4);});
for(let x=-105;x<=105;x+=30){G.cyl(s,.18,.22,8,0x9a9a92,x,4,27,8);G.box(s,30,.04,.04,0x111111,x+15,7.6,27);}
// Fashion Square fountain
G.cyl(s,10,10.3,.5,G.pbr('brick',12,1),0,.25,35,48);G.cyl(s,4.2,4.4,.8,0xd8d2c4,0,.6,35,32);
const water=new THREE.MeshPhysicalMaterial({color:0x2a7f9e,roughness:.08,metalness:.5,clearcoat:1,normalMap:G.waterNormal()});moving.push(water.normalMap);
G.cyl(s,3.7,3.7,.1,water,0,1.02,35,32);G.cyl(s,.4,.8,2.4,0xd8d2c4,0,2,35);
const spray=[];for(let i=0;i<150;i++){const a=Math.random()*6.28,r=Math.random()*2.5;spray.push(Math.cos(a)*r,3.4-r*r*.35,35+Math.sin(a)*r);}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(spray,3));G.spray=new THREE.Points(sg,new THREE.PointsMaterial({color:0xdff6ff,size:.16}));s.add(G.spray);
sign(s,'ফ্যাশন স্কয়ার',0,1.6,45.4,'#1e8a4a',6);
for(let i=0;i<6;i++){const a=i*Math.PI/3+.4,x=Math.cos(a)*8,z=35+Math.sin(a)*8;i%2?lamp(s,x,z):tree(s,x,z);}
for(let x=-100;x<=100;x+=25)if(Math.abs(x)>15)lamp(s,x,43);for(let z=65;z<170;z+=25)lamp(s,8,z);
// Jacob Tower: 16 floors
const glass=new THREE.MeshPhysicalMaterial({color:0x2f7fc4,roughness:.06,metalness:.85,clearcoat:1,transparent:true,opacity:.88});
for(let i=0;i<16;i++){const y=i*2.75,r=5.6-i*.16;G.cyl(s,r-.16,r,2.5,glass,0,y+1.25,0,24);G.cyl(s,r+.2,r+.2,.25,glow(0xdfe6ea),0,y+2.62,0,24);}
for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),n=Math.sin(a);const leg=G.cyl(s,.18,.18,44.2,0xe8ecef,c*4.9,22,n*4.9,8);leg.rotation.set(-n*.055,0,c*.055);}
G.cyl(s,7,5,.8,0xcfd8dc,0,43.9,0,32);const rail=new THREE.Mesh(new THREE.TorusGeometry(6.6,.08,8,48),G.mat(0x90a4ae));rail.rotation.x=Math.PI/2;rail.position.y=45.4;s.add(rail);
for(let i=0;i<20;i++){const a=i*Math.PI/10;G.cyl(s,.05,.05,1.2,0x90a4ae,Math.cos(a)*6.6,44.8,Math.sin(a)*6.6,6);}
G.cyl(s,.06,.3,9,0xc8332b,0,52,0);const cap=new THREE.Mesh(new THREE.SphereGeometry(1.2,24,16),glass);cap.scale.y=1.4;cap.position.set(6.2,2,-3);s.add(cap);G.capsule=cap;
G.box(s,3,3.4,.4,glow(0xf4b820),0,1.7,6);sign(s,'জ্যাকব টাওয়ার',0,5,6.6,'#0b3b3c');solid(0,0,11,11);
// Sheikh Russel Park
road(s,[[-12,-6],[-25,-20],[-38,-16],[-48,-32]],3,walk,.07);
[-18,-8].forEach(x=>G.cyl(s,.4,.5,5,0xc8332b,x,2.5,4));sign(s,'শেখ রাসেল শিশু পার্ক',-13,5.6,4,'#1e8a4a',11);
const wheel=new THREE.Group();wheel.position.set(-40,8,-30);s.add(wheel);wheel.add(new THREE.Mesh(new THREE.TorusGeometry(6,.18,8,40),G.mat(0xe67e22)));
for(let i=0;i<8;i++){const a=i*.785;G.box(wheel,12,.1,.1,0xeeeeee,0,0,0).rotation.z=a;G.box(wheel,1.2,1,1.2,i%2?0x1565c0:0xf4b820,Math.cos(a)*6,Math.sin(a)*6,0);}G.wheel=wheel;
for(let i=0;i<7;i++)tree(s,-55+i*8,-45,i%2);
// Sadar Road bazar
const shops=['চরফ্যাশন বাজার','বিসমিল্লাহ হোটেল','ইসলামী ব্যাংক','মেডিকেল হল','চা-সিঙ্গারা'],cols=[0xf1ddb0,0xa9dccd,0xf6b870,0xdfe9f0,0xf5a39b];
for(let i=0;i<10;i++){const k=i%5,x=-35-k*14,z=i<5?21:50,tin=i%3===1;if(i===1||i===3)openShop(s,x,z,cols[k],shops[k],i===1?'tea':'med');else building(s,x,z,11,tin?5:7+k%3*2,8,'wall',cols[k],shops[k],i%2?'#c8332b':'#0b5d8a',tin);}
building(s,70,5,30,10,14,'wall',0xf3e3c3,'চরফ্যাশন সরকারি কলেজ','#7a1f1f');building(s,70,65,26,8,14,'wall',0xffffff,'উপজেলা হাসপাতাল','#c8332b');
building(s,36,8,16,8,12,'brick',0xffffff,'ব্রজগোপাল টাউন হল','#0b3b3c');
for(let i=0;i<8;i++){const x=(i%2?-1:1)*(22+(i%4)*4),z=68+i*14;building(s,x,z,7,3.5,6,'tin',i%3?0xd9a08a:0x9fc6e0,null,null,true);}
const paddy=G.pbr('grass',4,4);paddy.color.set(0xd4ff70).convertSRGBToLinear();
for(let x=55;x<=130;x+=25)for(let z=95;z<=165;z+=23){G.box(s,23,.2,21,paddy,x,.05,z);G.box(s,23,.4,.6,0x8d6e48,x,.2,z+11);}
[[-70,90],[-95,140]].forEach(p=>{G.cyl(s,17,17,.2,0x8d6e48,p[0],.08,p[1],32);G.cyl(s,15,15,.2,water,p[0],.12,p[1],32);for(let i=0;i<8;i++)tree(s,p[0]+Math.cos(i*.8)*20,p[1]+Math.sin(i*.8)*20,i%2);});
// Betua ghat
G.box(s,320,.2,90,water,0,.1,240);const cc=G.pbr('wall',1,1,.95);cc.map=cc.bumpMap=null;cc.color.set(0x8c8a84);
for(let x=-148;x<=148;x+=4)if(Math.abs(x)>8){G.box(s,3.6,.7,3.6,cc,x,.35,189.5).rotation.x=.2;}
G.box(s,14,.4,16,G.pbr('brick',4,4),0,.3,192);sign(s,'বেতুয়া লঞ্চ ঘাট',-12,4,180,'#0b5d8a',12);
for(let x=-140;x<=140;x+=14)if(Math.abs(x)>20)tree(s,x,184,true);
[[-30,'এমভি তাশরিফ'],[28,'এমভি কর্ণফুলী']].forEach(([x,name])=>{const h=new THREE.Shape();h.moveTo(-17,-5);h.lineTo(11,-5);h.quadraticCurveTo(19,0,11,5);h.lineTo(-17,5);
const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(h,{depth:3,bevelSize:.4,bevelThickness:.4}),G.mat(0x1d4e89));hull.rotation.x=-Math.PI/2;hull.position.set(x,.4,206);s.add(hull);
[4.8,7.8].forEach((y,d)=>{G.box(s,26-d*4,2.4,8.4-d,0xf4f4f0,x-2,y,206);for(let i=-12+d*2;i<=8-d*2;i+=2.6)G.box(s,1.5,1.1,.15,glow(0xffd27a),x+i,y,201.7+d*.5);G.box(s,27-d*4,.2,9-d,0xc8332b,x-2,y+1.35,206);});
G.cyl(s,.8,.9,3,0xc8332b,x+3,10.4,206);sign(s,name,x-2,2,200.4,'#c8332b');});
for(let i=0;i<5;i++){const x=-95+i*45+(i>1?15:0),b=new THREE.Mesh(new THREE.SphereGeometry(1,16,8,0,6.29,1.57,1.57),G.mat(0x6d4c2f));b.scale.set(4,1.2,1.3);b.position.set(x,1.1,198+i%2*8);s.add(b);
const hood=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2.6,16,1,true,0,Math.PI),new THREE.MeshStandardMaterial({color:0xb08d57,side:THREE.DoubleSide}));hood.rotation.z=Math.PI/2;hood.position.set(x,1,198+i%2*8);s.add(hood);}
};
G.animate=(t,dt)=>{moving.forEach(n=>n.offset.set(t*.03,t*.05));palms.forEach((p,i)=>p.rotation.z=Math.sin(t*1.4+i)*.05);G.wheel.rotation.z+=dt*.25;
G.spray.scale.y=1+Math.sin(t*9)*.03;const c=G.capsule;c.position.y+=((G.player.top?44:2)-c.position.y)*Math.min(1,dt*2);};
})();
