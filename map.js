const scene=new THREE.Scene(),COL=[],FLOORS=[],ANIM=[];
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,...o});
function add(geo,mat,x,y,z,p=scene){const m=new THREE.Mesh(geo,mat.isTexture?M(0xffffff,{map:mat}):mat);m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d,m,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p,s=20)=>add(new THREE.CylinderGeometry(a,b,h,s),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>add(new THREE.SphereGeometry(r,16,12),m,x,y,z,p);
function wall(x,z,w,d,h,m,y=0){box(w,h,d,m,x,y+h/2,z);COL.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h})}
function floor(x,z,w,d,h,m){box(w,h,d,m,x,h/2,z);FLOORS.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h})}
const white=M(0xeef0f2,{metalness:.3,roughness:.4,side:2}),grey=M(0xc4c6c6),dark=M(0x1c2a3a,{metalness:.6,roughness:.2}),blue=M(0x1747c4,{metalness:.5,roughness:.15,flatShading:true}),red=M(0xa31621),gold=M(0xe0b13a,{metalness:.7,roughness:.3}),black=M(0x151515);
const glass=new THREE.MeshPhysicalMaterial({color:0x7fd0ff,transparent:true,opacity:.25,roughness:.05,metalness:.1,side:2,depthWrite:false});
add(new THREE.PlaneGeometry(240,170),TEX.grass,0,0,-15).rotation.x=-Math.PI/2;
function off(o,n){o.material.polygonOffset=true;o.material.polygonOffsetFactor=-n;o.material.polygonOffsetUnits=-n;return o}
const paint=M(0xf4f4f4),lamp=M(0xffeeaa,{emissive:0xffcc55,emissiveIntensity:0});
off(box(220,.04,9,TEX.road,0,.02,20),1);off(box(9,.05,130,TEX.road,40,.025,0),2);
[[-35,140],[75,60]].forEach(([x,w])=>[14.6,25.4].forEach(z=>box(w,.08,1.8,grey,x,.04,z)));
for(let i=-3;i<=3;i++)off(box(3,.02,.6,paint,-5,.05,20+i*1.2),3);
for(let x=-95;x<90;x+=20){cyl(.08,.1,5,grey,x,2.5,13.2);ball(.22,lamp,x,5.1,13.2)}
const posts=(x,z,h,d)=>[-d,d].forEach(s=>cyl(.1,.1,h,grey,x+s,h/2,z));
for(let x=-105;x<110;x+=8)off(box(3,.02,.25,paint,x,.06,20),3);
function board(t,x,y,z,w=8,bg){const tx=sign(t,bg),n=M(0xffffff,{map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:0});NEON.push(n);box(w,w/6.4,.2,n,x,y,z)}
[['কলেজ রোড →',30,14],['সদর রোড',-45,14],['বেতুয়া লঞ্চ ঘাট ↓',46,50]].forEach(([t,x,z])=>{cyl(.1,.1,3,grey,x,1.5,z);board(t,x,3.4,z,5)});
const NEON=[],SHOPS=[];
function slab(x,z,w,d,h,mat){box(w,.2,d,mat,x,h-.1,z);FLOORS.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h})}
function step(x,z,w,d,h){slab(x,z,w,d,h,grey);COL.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:h-.5,y1:h})}
// Jakob Tower (-18,0)
const TX=-18,DECK=36;
const fin=new THREE.Shape();fin.moveTo(3,0);fin.lineTo(8,0);fin.quadraticCurveTo(3.6,8,3.7,DECK);fin.lineTo(3,DECK);
const finG=new THREE.ExtrudeGeometry(fin,{depth:6,bevelEnabled:false});
[1,-1].forEach(s=>{add(finG,white,TX,0,-3).scale.x=s;COL.push({x0:TX+(s>0?3:-7),x1:TX+(s>0?7:-3),z0:-3,z1:3,y0:0,y1:DECK-1})});
wall(TX,-3.2,7,.4,DECK,grey);
for(let y=8;y<DECK-2;y+=3.6){const b=add(new THREE.CylinderGeometry(3.2,3.2,1,20,1,true,-1.2,2.4),dark,TX,y,.6);b.material.side=2;box(6.4,.25,.5,white,TX,y+.8,3.6)}
add(new THREE.CylinderGeometry(3.6,3.6,1,20,1,false,-1.57,3.14),white,TX,5,3);
box(6,1,.2,sign('জ্যাকব টাওয়ার / JAKOB TOWER','#f4f4f4','#a87b10'),TX,5,6.8);
floor(TX,0,6,6,.1,TEX.tile);
for(let i=1;i<=90;i++){const s=((i-1)*.6)%19.2,e=Math.floor(s/4.8),u=s%4.8-2.4;const [x,z]=[[2.4,-u],[-u,-2.4],[-2.4,u],[u,2.4]][e];step(TX+x,z,1.2,1.2,.1+i*.4)}
[[0,-1.75,10.4,6.9],[2.9,3.45,4.6,3.5],[-4.15,3.45,2.1,3.5],[-2.15,4.3,1.9,1.8]].forEach(([x,z,w,d])=>FLOORS.push({x0:TX+x-w/2,x1:TX+x+w/2,z0:z-d/2,z1:z+d/2,h:36.2}));
const lift=new THREE.Group();lift.position.set(TX,.1,-1);scene.add(lift);
box(2.6,.15,2.6,gold,0,0,0,lift);box(2.6,3,2.6,glass,0,1.5,0,lift);box(2.6,.15,2.6,white,0,3,0,lift);
cyl(6,4,.5,white,TX,DECK-.1,0);cyl(5.8,5.8,.05,TEX.tile,TX,DECK+.17,0);
add(new THREE.CylinderGeometry(5.8,5.8,4,32,1,true),glass,TX,DECK+2.2,0);
add(new THREE.SphereGeometry(6,32,12,0,6.3,0,1.57),glass,TX,DECK+4.2,0).scale.y=.6;
cyl(.1,.1,3,white,TX,DECK+9,0);
for(let i=0;i<12;i++){const a=i*Math.PI/6;box(.15,4,.15,white,TX+Math.sin(a)*5.8,DECK+2.2,Math.cos(a)*5.8)}
add(new THREE.TorusGeometry(5.4,.07,8,40),grey,TX,DECK+1.2,0).rotation.x=1.571;
function palm(x,y,z){cyl(.3,.22,.5,red,x,y+.25,z);cyl(.06,.09,1,M(0x6b4a2b),x,y+1,z);for(let i=0;i<6;i++){const l=ball(.5,M(0x1f7a35),x+Math.sin(i)*.35,y+1.6,z+Math.cos(i)*.35);l.scale.set(.4,.12,1.1);l.rotation.y=i}}
[-1,1].forEach(s=>{palm(TX+s*3.8,DECK+.2,-2.5);cyl(.8,.8,.08,glass,TX+s*2.8,DECK+1,2);cyl(.08,.08,.8,grey,TX+s*2.8,DECK+.6,2);box(.8,.5,.8,black,TX+s*4,DECK+.5,2);box(.2,.9,.8,black,TX+s*4.4,DECK+1,2)});
// Two-storey mosque (10,-3)
floor(10,-3,32,21,1.2,grey);[[10.2,.4],[9.2,.8],[8.2,1.2]].forEach(([z,h])=>{floor(10,z,16,1.2,h,grey);box(8,.05,1.1,red,10,h+.03,z)});
box(29,.05,19,red,10,1.23,-3);
wall(-5,-3,.5,20,13,grey,1.2);wall(25,-3,.5,20,13,grey,1.2);wall(10,-13,30,.5,13,grey,1.2);
wall(.5,7,11,.5,13,grey,1.2);wall(19.5,7,11,.5,13,grey,1.2);wall(10,7,8,.5,5.6,grey,8.6);
slab(10,-9,30,8,7.2,red);slab(-2,1,6,12,7.2,red);slab(22,1,6,12,7.2,red);slab(10,5.5,18,3,7.2,red);
for(let i=1;i<=15;i++){const z=4-(i-.5)*.6,h=1.2+i*.4;floor(2.5,z,2.4,.6,h,grey);COL.push({x0:1.3,x1:3.7,z0:z-.3,z1:z+.3,y0:0,y1:h})}
wall(11.5,-5,15,.15,1,white,7.2);wall(1,-.5,.15,9,1,white,7.2);wall(19,-.5,.15,9,1,white,7.2);wall(11.5,4,15,.15,1,white,7.2);
[6,14].forEach(x=>[-2,-9].forEach(z=>wall(x,z,.7,.7,x?13:6,white,1.2)));
box(5,5,.2,M(0x0d6b4f),10,3.7,-12.65);add(new THREE.TorusGeometry(2.5,.2,8,20,3.14),gold,10,6,-12.5);
box(30.5,.6,20.5,grey,10,14.5,-3);
const arch=new THREE.Shape();arch.moveTo(-3.6,0);arch.lineTo(-3.6,6);arch.quadraticCurveTo(-3.4,8.8,0,10.4);arch.quadraticCurveTo(3.4,8.8,3.6,6);arch.lineTo(3.6,0);arch.lineTo(2.9,0);arch.lineTo(2.9,5.8);arch.quadraticCurveTo(2.7,8,0,9.3);arch.quadraticCurveTo(-2.7,8,-2.9,5.8);arch.lineTo(-2.9,0);
add(new THREE.ExtrudeGeometry(arch,{depth:.9,bevelEnabled:false}),white,10,1.2,6.8).scale.set(1.4,1.25,1);
[-6.5,6.5].forEach(d=>box(1.3,12,.2,blue,10+d,7.4,7.35));
for(let z=-10;z<=4;z+=3.5)[-5.3,25.3].forEach(x=>[4.5,10.5].forEach(y=>box(.1,3,1.4,dark,x,y,z)));
cyl(8,8,1.6,white,10,15.6,-3);add(new THREE.SphereGeometry(7.8,20,10,0,6.3,0,1.75),blue,10,17.7,-3);cyl(.12,.12,3,gold,10,26.8,-3);
[-4,24].forEach(x=>[-12,6].forEach(z=>{cyl(1,1,3,white,x,16.3,z);add(new THREE.SphereGeometry(1.1,12,8),blue,x,18.3,z)}));
board('চরফ্যাশন কেন্দ্রীয় খাসমহল জামে মসজিদ',10,16,7.4,14);
// Stadium behind mosque
off(add(new THREE.PlaneGeometry(34,21),TEX.pitch,8,.08,-35),2).rotation.x=-Math.PI/2;
[-9,25].forEach(x=>{[-3,3].forEach(d=>wall(x,-35+d,.2,.2,2.4,white));box(.2,.2,6,white,x,2.4,-35)});
for(let i=0;i<4;i++){floor(8,-47-i*1.4,34,1.4,.5*(i+1),grey);if(i<3)[-4,20].forEach(x=>floor(x,-23+i*1.4,10,1.4,.5*(i+1),grey))}
for(let i=0;i<10;i++){box(3.4,.15,6,i%2?white:blue,-7.3+i*3.4,5,-49.5);cyl(.08,.08,5,grey,-7.3+i*3.4,2.5,-52.4)}
[-12,28].forEach(x=>wall(x,-36,.4,34,2.5,white));wall(8,-53,40,.4,2.5,white);
wall(-6,-19,12,.4,2.5,white);wall(22,-19,12,.4,2.5,white);board('চরফ্যাশন স্টেডিয়াম',8,4,-19);box(16,.2,.2,grey,8,4,-19.2);
[0,16].forEach(x=>cyl(.15,.15,4,grey,x,2,-19));
// Bazar, college
function shop(x,z,name,c){const k=M(c);floor(x,z,8,7,.15,TEX.tile);wall(x-4,z,.3,7,4,k);wall(x+4,z,.3,7,4,k);wall(x,z+3.5,8,.3,4,k);
box(8.4,.3,7.4,grey,x,4.15,z);box(8,3,7,k,x,5.8,z);box(8.4,.3,7.4,grey,x,7.4,z);[-2,2].forEach(d=>box(1.6,1.5,.1,dark,x+d,5.9,z-3.55));
box(7.6,.5,.4,grey,x,3.75,z-3.4);for(let i=0;i<8;i++)box(1,.08,1.8,i%2?white:red,x-3.5+i,3.3,z-4.2).rotation.x=-.25;
box(5,1,1,M(0x7a5230),x,.6,z+1.6);for(let i=0;i<10;i++)box(.5,.6,.4,M([0xe74c3c,0xf1c40f,0x3498db,0x2ecc71][i%4]),x-3+i*.66,2.2,z+3.1);
board(name,x,4.45,z-3.9,7,['#b3202a','#0a6b3b','#173f8a'][SHOPS.length%3]);SHOPS.push([x,z])}
shop(16,29,'বিসমিল্লাহ হোটেল',0xf0d9a0);shop(26,29,'ফার্মেসি',0xbfe3d0);shop(53,29,'কাপড়ের দোকান',0xe6b0a0);shop(63,29,'টি স্টল',0xc9d98a);shop(73,29,'চরফ্যাশন বাজার',0xa9c7e8);
shop(58,0,'চরফ্যাশন সরকারি কলেজ',0xc96f52);
// Fashion Square & children's park
cyl(6,6,.5,white,-12,.25,37);cyl(5.4,5.4,.1,M(0x2aa7d8),-12,.52,37);cyl(.4,.7,3,white,-12,2,37);
const jet=add(new THREE.ConeGeometry(1.4,2,16,1,true),glass,-12,4,37);ANIM.push(t=>jet.scale.y=1+Math.sin(t*8)*.15);COL.push({x0:-17,x1:-7,z0:32,z1:42,y0:0,y1:1});
board('ফ্যাশন স্কয়ার',-12,6,42);posts(-12,41.8,6,3.6);
const wheel=new THREE.Group();wheel.position.set(-35,8,40);scene.add(wheel);add(new THREE.TorusGeometry(6,.2,8,40),red,0,0,0,wheel);
const cabs=[];for(let i=0;i<8;i++){box(12,.1,.1,grey,0,0,0,wheel).rotation.z=i*Math.PI/8;cabs.push(box(1,1,1,gold,0,0,0))}
ANIM.push(t=>{wheel.rotation.z=t*.3;cabs.forEach((c,i)=>{const a=t*.3+i*Math.PI/4;c.position.set(-35+6*Math.cos(a),7.4+6*Math.sin(a),40)})});
[-1,1].forEach(s=>cyl(.2,.2,9,grey,-35+s*2,4,40).rotation.z=s*.45);
const swing=new THREE.Group();swing.position.set(-24,3.5,40);scene.add(swing);box(.08,3,.08,black,-.6,-1.5,0,swing);box(.08,3,.08,black,.6,-1.5,0,swing);box(1.5,.15,.6,red,0,-3,0,swing);ANIM.push(t=>swing.rotation.x=Math.sin(t*2)*.5);
board('শেখ রাসেল শিশু পার্ক',-30,3,29);posts(-30,28.8,3,3.6);posts(-24,40,3.5,.9);
// Betua Launch Ghat
const wg=new THREE.PlaneGeometry(240,50,60,14);wg.rotateX(-Math.PI/2);add(wg,M(0x3c8fa8,{metalness:.4,roughness:.25,flatShading:true}),0,.2,95);
ANIM.push(t=>{const p=wg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.3+t*2)*.2+Math.cos(p.getZ(i)*.4+t)*.15);p.needsUpdate=true});
floor(30,68,60,5,.6,grey);floor(30,74,3,8,.6,M(0x8a6a44));board('বেতুয়া লঞ্চ ঘাট ও প্রশান্তি পার্ক',30,4,66,12);posts(30,65.8,4,5.5);
COL.push({x0:-120,x1:28.5,z0:71,z1:130,y0:-1,y1:9},{x0:31.5,x1:120,z0:71,z1:130,y0:-1,y1:9});
[12,48].forEach(x=>{const g=new THREE.Group();g.position.set(x,.6,79);scene.add(g);box(16,1.6,6,white,0,0,0,g);[1.8,3.8].forEach(y=>{box(13,1.4,5,dark,0,y-.3,0,g);box(14,.3,5.6,blue,0,y+.6,0,g)});ANIM.push(t=>g.position.y=.6+Math.sin(t+x)*.15)});
[-10,0,66].forEach(x=>{const b=ball(1,M(0x70431f),x,.4,76);b.scale.set(3,.6,1)});
for(let i=0;i<40;i++){const x=-100+i*5.2,z=i%2?-62:56;cyl(.2,.35,5,M(0x6b4a2b),x,2.5,z,scene,6);ball(2,M(0x2c7a34),x,6,z)}
// village tin houses
[[66,-22],[76,-30],[88,-20],[70,-44],[-62,-18],[-76,-28],[-90,-14],[-68,-44]].forEach(([x,z])=>{wall(x,z,5,4,2.6,M(0x9fb0b8,{metalness:.5}));const roof=add(new THREE.ConeGeometry(3.9,1.6,4),M(0x8c3b2e),x,3.4,z);roof.rotation.y=.785;roof.scale.z=.82;box(1,1.8,.1,M(0x4a2f1d),x,.9,z+2.03)});
