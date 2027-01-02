// v32: r128 crashes if instanced meshes share a material and only some have instanceColor, so all get one
{const IM=THREE.InstancedMesh;THREE.InstancedMesh=class extends IM{constructor(g,m,n){super(g,m,n);this.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3)}}}
const scene=new THREE.Scene(),COL=[],FLOORS=[],ANIM=[],NEON=[],SHOPS=[];
const MCACHE={},GE={},geo=(k,f)=>GE[k]||(GE[k]=f());
const M=(c,o)=>{if(!o&&MCACHE[c])return MCACHE[c];const m=new THREE.MeshStandardMaterial({color:c,roughness:.75,...o});if(m.color&&m.color.convertSRGBToLinear)m.color.convertSRGBToLinear();if(!o)MCACHE[c]=m;return m};
function add(geo,mat,x,y,z,p=scene){const m=new THREE.Mesh(geo,mat.isTexture?mat.mm||(mat.mm=M(0xffffff,{map:mat})):mat);m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d,m,x,y,z,p)=>add(geo([1,w,h,d],()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p,s=12)=>add(geo([2,a,b,h,s],()=>new THREE.CylinderGeometry(a,b,h,s)),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>add(geo([3,r],()=>new THREE.SphereGeometry(r,10,8)),m,x,y,z,p);
function wall(x,z,w,d,h,m,y=0){box(w,h,d,m,x,y+h/2,z);COL.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h})}
function floor(x,z,w,d,h,m){box(w,h,d,m,x,h/2,z);FLOORS.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h,g:1})}
function solid(x0,x1,z0,z1,h=4,v=0){COL.push({x0,x1,z0,z1,y0:0,y1:h,v,s:1})}
function pillar(x,z,r,h){solid(x-r,x+r,z-r,z+r,h)}
const white=M(0xeef0f2,{metalness:.3,roughness:.4,side:2}),grey=M(0xc4c6c6),dark=M(0x1c2a3a,{metalness:.6,roughness:.2}),blue=M(0x1747c4,{metalness:.5,roughness:.15,flatShading:true}),red=M(0xa31621),gold=M(0xe0b13a,{metalness:.7,roughness:.3}),black=M(0x151515);
const glass=new THREE.MeshPhysicalMaterial({color:0x7fd0ff,transparent:true,opacity:.25,roughness:.05,metalness:.1,side:2,depthWrite:false});
add(new THREE.PlaneGeometry(440,270),TEX.grass,0,0,-55).rotation.x=-Math.PI/2;
function off(o,n){o.material.polygonOffset=true;o.material.polygonOffsetFactor=-n;o.material.polygonOffsetUnits=-n;return o}
const paint=M(0xf4f4f4),lamp=M(0xffeeaa,{emissive:0xffcc55,emissiveIntensity:0});
off(box(400,.04,9,TEX.road,0,.02,20),1);off(box(9,.05,235,TEX.road,40,.025,-52),2);
[[-82,234],[122,154]].forEach(([x,w])=>[14.6,25.4].forEach(z=>box(w,.08,1.8,grey,x,.04,z)));
for(let i=-3;i<=3;i++)off(box(3,.02,.6,paint,-5,.05,20+i*1.2),3);
for(let x=-195;x<195;x+=20){}
const posts=(x,z,h,d)=>[-d,d].forEach(s=>cyl(.1,.1,h,grey,x+s,h/2,z));
for(let x=-195;x<200;x+=10)off(box(3,.02,.25,paint,x,.06,20),3);
function board(t,x,y,z,w=8,bg){const tx=sign(t,bg),n=M(0xffffff,{map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:0});NEON.push(n);box(w,w/6.4,.2,n,x,y,z)}
[['কলেজ রোড →',30,14],['সদর রোড',-45,14],['বেতুয়া লঞ্চ ঘাট ↓',46,50]].forEach(([t,x,z])=>{cyl(.1,.1,3,grey,x,1.5,z);board(t,x,3.4,z,5)});
function slab(x,z,w,d,h,mat){box(w,.2,d,mat,x,h-.1,z);FLOORS.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h})}
function step(x,z,w,d,h){slab(x,z,w,d,h,grey);COL.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:h-.5,y1:h})}
// Jakob Tower: floors every 4.5 up to 36
const TX=-18,LV=[0,1,2,3,4,5,6,7,8].map(k=>k*4.5+.2);
function palm(x,y,z){cyl(.3,.22,.5,red,x,y+.25,z);cyl(.06,.09,1,M(0x6b4a2b),x,y+1,z);ball(.6,M(0x1f7a35),x,y+1.7,z).scale.y=.5}
function rail(x,z,w,d,y){const a=w||.1,b=d||.1;box(a,.1,b,grey,x,y+1,z);box(w||.04,.8,d||.04,glass,x,y+.45,z);COL.push({x0:x-a/2,x1:x+a/2,z0:z-b/2,z1:z+b/2,y0:y,y1:y+1})}
const fin=new THREE.Shape();fin.moveTo(6.2,0);fin.lineTo(11.4,0);fin.quadraticCurveTo(6.5,9,6.6,30);fin.quadraticCurveTo(6.7,35,8.4,37);fin.lineTo(6.2,37);
const finG=new THREE.ExtrudeGeometry(fin,{depth:5,bevelEnabled:false});
[1,-1].forEach(s=>{add(finG,white,TX,0,-3).scale.x=s;wall(TX+s*6,-.5,.4,7,36,white)});
wall(TX,-4,12,.4,36,white);
LV.forEach((H,k)=>{if(!k)slab(TX,-.5,12,7,H,TEX.tile);else{slab(TX-1.8,-1.5,8.4,5,H,TEX.tile);slab(TX,2,12,2,H,TEX.tile);
FLOORS.push({x0:TX-3.8,x1:TX+3.8,z0:3,z1:5.1,h:H});const b=add(new THREE.CylinderGeometry(5,5,.2,20,1,false,-1.57,3.14),white,TX,H-.12,3);b.scale.z=.5;
rail(TX,5.1,7.6,0,H);[-1,1].forEach(s=>{rail(TX+s*3.8,4.05,0,2.1,H);rail(TX+s*4.9,3,2.2,0,H)})}
board((k==8?'টপ ডেক ১৬':k?'তলা '+k*2:'লবি')+'',TX-3.6,H+2.6,-3.75,3);
if(k<8){slab(TX+4.2,-3.3,3.6,1.4,H+2.25,grey);for(let i=1;i<=6;i++){step(TX+3.4,1-(i-.5)*.6,1.6,.6,H+i*.375);step(TX+5.15,-2.6+(i-.5)*.6,1.6,.6,H+2.25+i*.375)}}});
const lift=new THREE.Group();lift.position.set(TX,LV[0],-2.6);scene.add(lift);
box(2.6,.15,2.6,gold,0,0,0,lift);box(2.6,3,2.6,glass,0,1.5,0,lift);box(2.6,.15,2.6,white,0,3,0,lift);
const TOP=LV[8];rail(TX+3.4,1,1.6,0,TOP);box(12,4,.1,glass,TX,TOP+2,-3.8);[-1,1].forEach(s=>box(.1,4,7,glass,TX+s*5.9,TOP+2,-.5));

[-1,1].forEach(s=>{palm(TX+s*5,TOP,-3);box(.8,.5,.8,black,TX+s*4.6,TOP+.25,1.5)});cyl(.6,.6,.08,glass,TX-3.2,TOP+.9,1.5);
box(8,1,.2,sign('জ্যাকব টাওয়ার / JAKOB TOWER','#f4f4f4','#a87b10'),TX,4,3.4);
// Two-storey mosque (10,-3)
floor(10,-3,32,21,1.2,white);[[10.2,.4],[9.2,.8],[8.2,1.2]].forEach(([z,h])=>{floor(10,z,16,1.2,h,white);box(8,.05,1.1,red,10,h+.03,z)});
box(29,.05,19,new THREE.MeshStandardMaterial({roughness:.95,map:tex((g,w,h)=>{g.fillStyle='#0b5d43';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=56){g.fillStyle='#d4af37';g.fillRect(0,y,w,4);g.fillRect(0,y+46,w,2);g.strokeStyle='#e8c766';g.lineWidth=2;for(let x=6;x<w;x+=40){g.beginPath();g.moveTo(x,y+42);g.lineTo(x,y+22);g.quadraticCurveTo(x+14,y+2,x+28,y+22);g.lineTo(x+28,y+42);g.stroke()}}},1,640,448)}),10,1.23,-3);
wall(-5,-3,.5,20,13,white,1.2);wall(25,-3,.5,20,13,white,1.2);wall(10,-13,30,.5,13,white,1.2);
wall(.5,7,11,.5,13,white,1.2);wall(19.5,7,11,.5,13,white,1.2);wall(10,7,8,.5,5.6,white,8.6);
slab(10,-9,30,8,7.2,red);slab(-2,1,6,12,7.2,red);slab(22,1,6,12,7.2,red);slab(10,5.5,18,3,7.2,red);
for(let i=1;i<=15;i++){const z=4-(i-.5)*.6,h=1.2+i*.4;floor(2.5,z,2.4,.6,h,white);COL.push({x0:1.3,x1:3.7,z0:z-.3,z1:z+.3,y0:0,y1:h})}
wall(11.5,-5,15,.15,1,white,7.2);wall(1,-.5,.15,9,1,white,7.2);wall(19,-.5,.15,9,1,white,7.2);wall(11.5,4,15,.15,1,white,7.2);
[6,14].forEach(x=>[-2,-9].forEach(z=>wall(x,z,.7,.7,x?13:6,white,1.2)));
box(5,5,.2,M(0x0d6b4f),10,3.7,-12.65);add(new THREE.TorusGeometry(2.5,.2,8,20,3.14),gold,10,6,-12.5);
box(30.5,.6,20.5,grey,10,14.5,-3);
const arch=new THREE.Shape();arch.moveTo(-3.6,0);arch.lineTo(-3.6,6);arch.quadraticCurveTo(-3.4,8.8,0,10.4);arch.quadraticCurveTo(3.4,8.8,3.6,6);arch.lineTo(3.6,0);arch.lineTo(2.9,0);arch.lineTo(2.9,5.8);arch.quadraticCurveTo(2.7,8,0,9.3);arch.quadraticCurveTo(-2.7,8,-2.9,5.8);arch.lineTo(-2.9,0);
add(new THREE.ExtrudeGeometry(arch,{depth:.9,bevelEnabled:false}),white,10,1.2,6.8).scale.set(1.4,1.25,1);
[-6.5,6.5].forEach(d=>box(1.3,12,.2,blue,10+d,7.4,7.35));
for(let z=-10;z<=4;z+=3.5)[-5.3,25.3].forEach(x=>[4.5,10.5].forEach(y=>box(.1,3,1.4,dark,x,y,z)));
cyl(8,8,1.6,white,10,15.6,-3);const cobalt=M(0x0047ab,{metalness:.65,roughness:.1});add(new THREE.SphereGeometry(7.8,32,16,0,6.3,0,1.75),cobalt,10,17.7,-3);cyl(.12,.12,3,gold,10,26.8,-3);
[-4,24].forEach(x=>[-12,6].forEach(z=>{cyl(.6,.8,7,white,x,18.1,z);cyl(1,1,.3,white,x,20,z);add(new THREE.LatheGeometry([[0,-.2],[1,-.1],[1.3,.4],[1,.95],[.4,1.3],[0,1.8]].map(a=>new THREE.Vector2(...a)),16),cobalt,x,21.6,z)}));
board('চরফ্যাশন কেন্দ্রীয় খাসমহল জামে মসজিদ',10,16,7.4,14);
// Stadium behind mosque
off(add(new THREE.PlaneGeometry(34,21),TEX.pitch,8,.08,-35),2).rotation.x=-Math.PI/2;
[-9,25].forEach(x=>{[-3,3].forEach(d=>wall(x,-35+d,.2,.2,2.4,white));box(.2,.2,6,white,x,2.4,-35)});
for(let i=0;i<4;i++){floor(8,-47-i*1.4,34,1.4,.5*(i+1),white);if(i<3)[-4,20].forEach(x=>floor(x,-23+i*1.4,10,1.4,.5*(i+1),white))}
for(let i=0;i<10;i++){cyl(.08,.08,5,grey,-7.3+i*3.4,2.5,-52.4)}
[-12,28].forEach(x=>wall(x,-36,.4,34,2.5,white));wall(8,-53,40,.4,2.5,white);
wall(-6,-19,12,.4,2.5,white);wall(22,-19,12,.4,2.5,white);board('চরফ্যাশন স্টেডিয়াম',8,4,-19);box(16,.2,.2,grey,8,4,-19.2);
[0,16].forEach(x=>cyl(.15,.15,4,grey,x,2,-19));
// Bazar, college
const plasterN=normalMap(TEX.plaster,1.5),painted=c=>{const k=M(c);if(!k.map){k.map=TEX.plaster;k.normalMap=plasterN;k.roughnessMap=TEX.rough;k.roughness=1}return k};
const phys=(c,o)=>{const k=new THREE.MeshPhysicalMaterial({color:c,...o});if(k.color&&k.color.convertSRGBToLinear)k.color.convertSRGBToLinear();return k};
const winA=phys(0x6d8ca6,{metalness:.75,roughness:.07,emissive:0xffc977,emissiveIntensity:0}),winB=phys(0x45617a,{metalness:.75,roughness:.07}),cove=phys(0xffe2b0,{emissive:0xffb45c,emissiveIntensity:.3}),iron=M(0x222a30,{metalness:.7,roughness:.45}),trim=M(0xf3f1ea),wood=M(0xffffff,{map:TEX.wood}),tank=M(0x1d1f22,{roughness:.5});
Object.assign(blue,{metalness:.85,roughness:.08,envMapIntensity:1.3});
function facade(x,z,w,d,y0,y1,f){const fz=z+f*d/2;let n=0;for(let y=y0+1.7;y<y1-.6;y+=3){for(let u=-w/2+1.4;u<=w/2-1.2;u+=2.7){const X=x+u;box(1.4,1.3,.08,n++%3?winA:winB,X,y,fz+f*.02);[-.71,.71].forEach(a=>{box(1.56,.12,.22,trim,X,y+a,fz+f*.1);box(.1,1.4,.22,trim,X+a*1.04,y,fz+f*.1)});box(.06,1.3,.12,trim,X,y,fz+f*.08);box(1.9,.09,.65,grey,X,y+.92,fz+f*.3)}
if(y>4){box(w*.7,.14,.9,grey,x,y-1,fz+f*.45);box(w*.7,.06,.06,iron,x,y-.15,fz+f*.86);for(let u=-w*.35;u<=w*.35;u+=.45)box(.04,.8,.04,iron,x+u,y-.53,fz+f*.86)}}
roof(x,z,w,d,y1);cyl(.07,.07,y1,iron,x+w/2+.1,y1/2,fz-f*.3);box(.4,.55,.9,trim,x-w/2-.2,y1-1.6,z);box(.04,.4,.5,iron,x-w/2-.41,y1-1.6,z)}
function roof(x,z,w,d,y){box(w+.4,.2,d+.4,grey,x,y,z);[-1,1].forEach(a=>{box(w+.4,.7,.2,trim,x,y+.45,z+a*(d/2+.1));box(.2,.7,d,trim,x+a*(w/2+.1),y+.45,z)});box(1.3,.4,1.3,grey,x+w/4,y+.3,z);cyl(.65,.65,1.2,tank,x+w/4,y+1.1,z);cyl(.2,.3,.2,tank,x+w/4,y+1.8,z)}
function shop(x,z,name,c){const k=M(c);floor(x,z,8,7,.15,TEX.tile);wall(x-4,z,.3,7,4,k);wall(x+4,z,.3,7,4,k);wall(x,z+3.5,8,.3,4,k);
box(8.4,.3,7.4,grey,x,4.15,z);painted(c);box(8,3,7,k,x,5.8,z);facade(x,z,8,7,4.3,7.4,-1);
cyl(.22,.22,7.6,iron,x,3.75,z-3.4).rotation.z=1.571;
box(7.6,.06,.15,cove,x,3.9,z+3.2);box(.02,.7,.02,iron,x-1.5,3.6,z);ball(.14,cove,x-1.5,3.2,z);box(1.5,.75,.7,glass,x-2.7,.65,z);box(1.5,.3,.7,wood,x-2.7,.15,z);for(let i=0;i<5;i++)ball(.11,gold,x-3.2+i*.26,.5,z);
[1.5,2.9].forEach((y,j)=>{box(7,.08,.45,wood,x,y-.35,z+3.15);for(let i=0;i<11;i++)box(.34,.4+i%3*.08,.3,M([0xe74c3c,0xf1c40f,0x3498db,0x2ecc71][(i+j)%4]),x-3+i*.6,y-.08,z+3.15)});if(SHOPS.length==3)bench(x+2.4,z-1);for(let i=0;i<8;i++)box(1,.08,1.8,i%2?white:red,x-3.5+i,3.3,z-4.2).rotation.x=-.25;
box(5,1,1,M(0x7a5230),x,.6,z+1.6);for(let i=0;i<10;i++)box(.5,.6,.4,M([0xe74c3c,0xf1c40f,0x3498db,0x2ecc71][i%4]),x-3+i*.66,2.2,z+3.1);
board(name,x,4.42,z-3.65,7,['#b3202a','#0a6b3b','#173f8a'][SHOPS.length%3]);SHOPS.push([x,z])}
shop(16,29,'বিসমিল্লাহ হোটেল',0xf0d9a0);shop(26,29,'ফার্মেসি',0xbfe3d0);shop(53,29,'কাপড়ের দোকান',0xe6b0a0);shop(63,29,'টি স্টল',0xc9d98a);shop(73,29,'চরফ্যাশন বাজার',0xa9c7e8);
shop(83,29,'মুদি দোকান',0xf0c27b);shop(93,29,'মিষ্টি ঘর',0xf2b5d4);
// Fashion Square & children's park

const wheel=new THREE.Group();wheel.position.set(-35,8,40);scene.add(wheel);add(new THREE.TorusGeometry(6,.2,8,40),red,0,0,0,wheel);
const cabs=[];for(let i=0;i<8;i++){box(12,.1,.1,grey,0,0,0,wheel).rotation.z=i*Math.PI/8;cabs.push(box(1,1,1,gold,0,0,0))}
ANIM.push(t=>{wheel.rotation.z=t*.3;cabs.forEach((c,i)=>{const a=t*.3+i*Math.PI/4;c.position.set(-35+6*Math.cos(a),7.4+6*Math.sin(a),40)})});
[-1,1].forEach(s=>cyl(.2,.2,9,grey,-35+s*2,4,40).rotation.z=s*.45);
const swing=new THREE.Group();swing.position.set(-41,3.5,48);scene.add(swing);box(.08,3,.08,black,-.6,-1.5,0,swing);box(.08,3,.08,black,.6,-1.5,0,swing);box(1.5,.15,.6,red,0,-3,0,swing);ANIM.push(t=>swing.rotation.x=Math.sin(t*2)*.5);
posts(-41,48,3.5,.9);
// Betua Launch Ghat
const wg=new THREE.PlaneGeometry(440,110,160,48);wg.rotateX(-Math.PI/2);add(wg,M(0x3c8fa8,{metalness:.4,roughness:.25,flatShading:true}),0,.2,125);
ANIM.push(t=>{return;const p=wg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.3+t*2)*.2+Math.cos(p.getZ(i)*.4+t)*.15);p.needsUpdate=true});
floor(30,68,60,5,.6,grey);floor(30,74,3,8,.6,M(0x8a6a44));board('বেতুয়া লঞ্চ ঘাট ও প্রশান্তি পার্ক',22,3,66,5);posts(22,65.8,3,2.2);
COL.push({x0:-220,x1:28.5,z0:71,z1:160,y0:-1,y1:9},{x0:31.5,x1:220,z0:71,z1:160,y0:-1,y1:9});
const LN=new THREE.Group(),LC=[],LF=[];LN.position.set(30,0,82);LN.rotation.y=Math.PI/2;scene.add(LN);
{const wood=M(0x8a5a2b),glow=M(0xffe0a0,{emissive:0xffb347,emissiveIntensity:1.2}),deck=M(0x9c7a55),bed=M(0x2e6f9e),
B=(w,h,d,m,x,y,z)=>box(w,h,d,m,x,y,z,LN),C=(x,z,w,d,y,h,m)=>{if(m)B(w,h,d,m,x,y+h/2,z);LC.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h})},
F=(x0,x1,z0,z1,h,m=deck)=>{B(x1-x0,.15,z1-z0,m,(x0+x1)/2,h-.08,(z0+z1)/2);LF.push({x0,x1,z0,z1,h})},
stair=(x,z,y)=>{for(let i=0;i<10;i++)F(x,x+1.4,z+i*.5,z+i*.5+.5,y+.3*(i+1),wood)};
B(8,1.4,22,red,0,.45,0);cyl(4.6,4.3,1.4,red,0,.45,13.3,LN,3);cyl(4.6,4.6,.12,deck,0,1.16,13.3,LN,3);
F(-4,4,-11,11,1.2);F(-4,-2.6,-11,11,4.2);F(-1.2,4,-11,11,4.2);F(-2.6,-1.2,-11,-6,4.2);F(-2.6,-1.2,-1,11,4.2);stair(-2.6,-6,1.2);
F(-4,1.2,-11,11,7.2,white);F(2.6,4,-11,11,7.2,white);F(1.2,2.6,-11,-10,7.2,white);F(1.2,2.6,-5,11,7.2,white);stair(1.2,-10,4.2);
[1.2,4.2,7.2].forEach(y=>{[-3.95,3.95].forEach(x=>(y<2?[[-6,10],[6,10]]:[[0,22]]).forEach(([z,d])=>{C(x,z,.1,d,y,1.1);B(.1,.08,d,white,x,y+1.05,z);for(let k=-d/2;k<=d/2;k+=2)B(.07,1.05,.07,white,x,y+.52,z+k)}));
[-11,11].forEach(z=>{C(0,z,8,.1,y,1.1);B(8,.08,.1,white,0,y+1.05,z)});for(let z=-10;z<=10;z+=2.5)[-4,4].forEach(x=>ball(.08,glow,x,y+2.8,z,LN))});
[-3.9,3.9].forEach(x=>[-10,-3,3,10].forEach(z=>B(.14,6,.14,white,x,4.2,z)));
[-1,1].forEach(s=>B(1.4,.12,1.8,wood,s*4.7,.9,0));
for(let z=1.5;z<9;z+=1.6)[-1.8,1.8].forEach(x=>{C(x,z,2,.45,1.2,.5,bed);B(2,.7,.1,bed,x,2,z-.27)});
[[2.8,-3,0xb03a2e],[2.3,-3.3,0x1f618d],[-3,8.8,0x196f3d]].forEach(([x,z,c])=>C(x,z,.55,.4,1.2,.5,M(c)));
[-1,1].forEach(s=>{const x=s*1.8;C(s*3,4,.1,4,4.2,2.85,white);C(s*.6,4,.1,4,4.2,2.85,white);C(x,6,2.4,.1,4.2,2.85,white);
[s*.9,s*2.7].forEach(v=>C(v,2,.6,.1,4.2,2.85,white));B(1.1,2.2,.06,wood,s*2.75,5.3,1.9);B(1.6,.9,.04,dark,x,5.9,5.93);
C(s*2.4,4.6,1,2.2,4.2,.5,wood);B(.95,.18,2.1,bed,s*2.4,4.78,4.6);B(.7,.16,.4,white,s*2.4,4.94,5.35);C(s*.95,5.5,.5,.5,4.2,.6,wood);B(.06,.6,1,black,s*.7,5.9,4);B(1.8,.05,.15,glow,x,6.95,4)});
C(0,9,3,.6,4.2,1,wood);cyl(.18,.22,.35,gold,-.8,5.4,9,LN);[-1,0,1].forEach(x=>ball(.12,glow,x,6.6,9,LN));[-2.6,2.6].forEach(x=>C(x,8,.5,1.8,4.2,.45,wood));
C(0,10,5,.1,7.2,.9,white);[-2.5,2.5].forEach(x=>C(x,8,.1,4,7.2,.9,white));B(5,1.3,.04,glass,0,8.75,10);B(5.4,.15,4.6,blue,0,9.5,8);[-2.5,2.5].forEach(x=>[6,10].forEach(z=>B(.12,2.3,.12,white,x,8.35,z)));
C(0,9.4,2.4,.5,7.2,.9,dark);B(.8,.05,.35,glow,-.6,8.12,9.35);cyl(.25,.25,.05,M(0x0b3,{emissive:0x22ff66}),.6,8.13,9.35,LN);B(.08,.5,.08,gold,1,8.3,9.2);
const n=new THREE.MeshBasicMaterial({map:sign('এমভি তাশরিফ-৪')});[-1,1].forEach(s=>B(.08,1,7,n,s*4.06,.55,0));cyl(.5,.6,2,red,-2,8.2,-8,LN);
const tint=new THREE.MeshStandardMaterial({color:0x0b2233,metalness:.6,roughness:.15,transparent:true,opacity:.88,side:2}),green=M(0x0a7d4f);
[1.2,4.2].forEach(y=>{const panel=(w,d,x,z)=>{B(w,1.1,d,white,x,y+.55,z);B(w*(w<1?.5:1),1.05,d*(d<1?.5:1),tint,x,y+1.62,z);B(w,.75,d,white,x,y+2.52,z);B(w+.04,.18,d+.04,y<2?green:red,x,y+.12,z)};
[-4.05,4.05].forEach(x=>{(y<2?[[-6,10],[6,10]]:[[0,22]]).forEach(([z,d])=>panel(.16,d,x,z));for(let z=-11;z<=11;z+=2.2)if(y>2||Math.abs(z)>1.2)B(.22,3,.22,white,x,y+1.5,z)});[-11.05,11.05].forEach(z=>panel(8.2,.16,0,z))});
bake(LN)}
const helmW=new THREE.Group();helmW.position.set(0,8.2,8.95);LN.add(helmW);add(new THREE.TorusGeometry(.4,.05,6,18),M(0x8a5a2b),0,0,0,helmW);[0,1,2].forEach(i=>box(.85,.05,.05,gold,0,0,0,helmW).rotation.z=i*1.05);
floor(30,156,3,8,.6,M(0x8a6a44));floor(35,172.5,50,25,.6,M(0xd8c08a));board('কুকরি-মুকরি চর ঘাট',42,3,163,5);
[[14,168],[22,180],[42,176],[52,166],[56,181]].forEach(([x,z])=>{cyl(.15,.3,6,M(0x8a6a44),x,3.6,z);for(let i=0;i<6;i++){const l=ball(1,M(0x2c7a34),x+Math.cos(i)*1.3,6.6,z+Math.sin(i)*1.3);l.scale.set(1.6,.15,.45);l.rotation.y=-i}});
COL.push({x0:28.5,x1:31.5,z0:78.3,z1:151.7,y0:-1,y1:9},{x0:-220,x1:10,z0:160,z1:200,y0:-1,y1:9},{x0:60,x1:220,z0:160,z1:200,y0:-1,y1:9},{x0:10,x1:60,z0:185,z1:200,y0:-1,y1:9});
[-10,0,66].forEach(x=>{const b=ball(1,M(0x70431f),x,.4,76);b.scale.set(3,.6,1)});
for(let i=0;i<40;i++){const x=-100+i*5.2,z=i%2?-60:56;if(Math.abs(x-40)<6)continue;cyl(.2,.35,5,M(0x6b4a2b),x,2.5,z,scene,6);ball(2,M(0x2c7a34),x,6,z)}
// village tin houses

// mega map
const BLOCKS=[];
function road(x,z,w,d){off(box(w,.05,d,TEX.road,x,.03,z),2);const h=w>d;off(box(h?w:.2,.02,h?.2:d,gold,x,.07,z),3);[-1,1].forEach(s=>box(h?w:1.5,.08,h?1.5:d,grey,x+(h?0:s*5.2),.04,z+(h?s*5.2:0)));BLOCKS.push([x,z,w,d,'#555'])}
road(-90,-71,9,173);road(-30,-100,340,9);
for(let x=-190;x<135;x+=24){cyl(.1,.12,6,M(0x777777),x,3,-93);ball(.22,lamp,x,6,-93)}
function post(t,x,z){cyl(.1,.1,3,grey,x,1.5,z);board(t,x,3.5,z,7)}
post('জিন্নাহগড় রোড ↑',-82,13);post('শশীভূষণ রোড →',-80,-93.5);post('বাস টার্মিনাল ←',48,-85);
function block(x,z,w,d,h,c,name,f=1){wall(x,z,w,d,h,M(c));painted(c);facade(x,z,w,d,0,h,f);if(name){const W=Math.min(w,11);board(name,x,h+.8+W/12.8,z+f*(d/2+.1),W)}BLOCKS.push([x,z,w,d,'#c96'])}
block(-45,-2,18,10,8,0xe8c9a0,'ব্রজগোপাল টাউন হল');for(let i=0;i<6;i++)cyl(.35,.35,5,white,-52+i*2.8,2.5,3.8);
block(112,33,14,9,11,0xd9b38c,'চরফ্যাশন বাজার মার্কেট',-1);block(130,33,14,9,8,0x9fc5b5,'কাপড় পট্টি',-1);
block(72,-33,26,10,10,0xb5533c,'চরফ্যাশন সরকারি কলেজ');[[52,-40,.4,10],[52,-13,.4,10],[92,-27,.4,38],[72,-46,40,.4]].forEach(a=>wall(...a,1.6,white));
block(72,-72,24,12,9,0xf4f4f4,'চরফ্যাশন হাসপাতাল');box(.6,2.4,.1,red,62,4,-65.8);box(2.4,.6,.1,red,62,4,-65.8);
box(44,.05,24,grey,6,.03,-78);[-14,26].forEach(x=>[-70,-88].forEach(z=>wall(x,z,.4,.4,5,white)));box(42,.3,5,red,6,5,-88);board('চরফ্যাশন বাস টার্মিনাল',6,4.3,-85.4,11);BLOCKS.push([6,-78,44,24,'#999']);
[-35,-27].forEach(x=>[-83,-75].forEach(z=>wall(x,z,.3,.3,4,white)));box(10,.4,10,red,-31,4.2,-79);[-33,-29].forEach(x=>wall(x,-79,.7,.5,1.3,gold));board('পেট্রোল ও CNG স্টেশন',-31,5,-73.8);
function bench(x,z){box(2,.15,.6,M(0x8a5a33),x,.5,z);box(2,.6,.1,M(0x8a5a33),x,.9,z+.3)}
[[-30,34],[-42,34],[8,66],[18,66],[44,66]].forEach(()=>0);
[13,23,39,52].forEach((x,i)=>{cyl(.05,.05,2.4,grey,x,1.8,67);add(new THREE.ConeGeometry(1.6,.7,10),i%2?red:blue,x,3.2,67)});
const water=M(0x2f8fb0,{metalness:.4,roughness:.2});
function pond(x,z,n){cyl(n+.5,n+.5,.06,M(0x8a6a44),x,.03,z);add(new THREE.RingGeometry(.01,n,32,6).rotateX(-Math.PI/2),water,x,.1,z);box(3,.2,2,grey,x,.1,z+n)}
pond(-55,42,8);
const TR=[],BOATS=[];
function tree(x,z){TR.push([x,z]);return;cyl(.15,.25,7,M(0x6b4a2b),x,3.5,z,scene,6);add(new THREE.ConeGeometry(2.3,1.1,7),M(0x2c7a34),x,7.2,z)}
const gable=new THREE.Shape();gable.moveTo(-1.7,0);gable.lineTo(1.7,0);gable.lineTo(0,1.05);const gableG=new THREE.ExtrudeGeometry(gable,{depth:.06,bevelEnabled:false});
function house(x,z){const tin=M(0x9fb0b8),red=M(0x8c3b2e),brick=M(0xb5533c);box(6,.35,5.4,brick,x,.17,z);FLOORS.push({x0:x-3,x1:x+3,z0:z-2.7,z1:z+2.7,h:.35});wall(x,z-.4,5,3.4,2.6,tin,.35);
box(5.8,.08,3.45,red,x,3.3,z+1.15).rotation.x=.45;box(5.8,.08,2.46,red,x,3.5,z-1.5).rotation.x=-.464;box(5.9,.14,.2,iron,x,4.08,z-.4);
[-2.5,2.44].forEach(a=>add(gableG,tin,x+a,2.95,z-.4).rotation.y=1.571);[-2.3,0,2.3].forEach(a=>cyl(.08,.08,2.25,wood,x+a,1.47,z+2.45));box(5,.14,.14,wood,x,2.6,z+2.45);
box(.9,1.8,.08,wood,x-1.1,1.25,z+1.33);box(1.1,.9,.08,winA,x+1.1,1.8,z+1.33);box(1.3,.08,.3,wood,x+1.1,2.3,z+1.45);
for(let u=-3;u<=3;u+=.6)if(Math.abs(u+1.1)>.7)cyl(.05,.05,.9,wood,x+u,.45,z+4,scene,5);[[-2.5,1],[1.3,3.6]].forEach(([a,w])=>[.35,.7].forEach(y=>box(w,.05,.05,wood,x+a,y,z+4)));solid(x-3,x-2,z+3.9,z+4.1,.9);solid(x-.5,x+3.1,z+3.9,z+4.1,.9);solid(x-3,x+3,z-2.7,z+2.7,3,1);BLOCKS.push([x,z,6,5.4,'#a55'])}
[[-62,-18],[-76,-28],[-104,-14],[-68,-44]].forEach(a=>house(...a));
const spots=[];for(let i=0;i<36;i++)spots.push([-190+(i%12)*30,-118-(i/12|0)*18]);[-125,-155,-185].forEach(x=>[-18,-45,-72].forEach(z=>spots.push([x,z])));
spots.forEach(([x,z],i)=>{if(i%3==0){house(x,z);house(x+7,z-3)}else if(i%3==1){off(add(new THREE.PlaneGeometry(20,13),TEX.paddy,x,.05,z),1).rotation.x=-1.571;BLOCKS.push([x,z,20,13,'#ad4'])}else{pond(x,z,5);BLOCKS.push([x,z,10,10,'#3c8fa8'])}tree(x-11,z+4);tree(x+11,z-6)});
// static merge: one draw call per material per area
function bake(root,skip){try{const G={};[...root.children].forEach(m=>{if(!m.isMesh||m.isInstancedMesh||m.geometry===wg||skip&&skip.has(m)||m.material.transparent||m.scale.x*m.scale.y*m.scale.z<0)return;const p=m.position,k=m.material.uuid+(root===scene?'|'+Math.floor(p.x/70)+'|'+Math.floor(p.z/70):'');(G[k]||(G[k]=[])).push(m)});
Object.values(G).forEach(list=>{if(list.length<2)return;const parts=list.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();m.updateMatrix();g.applyMatrix4(m.matrix);return g}),out=new THREE.BufferGeometry(),count=g=>g.attributes.position.array.length/3;
[['position',3],['normal',3],['uv',2]].forEach(([n,z])=>{const a=new Float32Array(parts.reduce((s,g)=>s+count(g)*z,0));let o=0;parts.forEach(g=>{if(g.attributes[n])a.set(g.attributes[n].array,o);o+=count(g)*z});out.setAttribute(n,new THREE.BufferAttribute(a,z))});
const mesh=new THREE.Mesh(out,list[0].material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);list.forEach(m=>root.remove(m))})}catch(e){console.warn(e)}}
wall(30,11,2.4,1.6,2.6,M(0x0d6b4f));box(1,1.6,.1,dark,30,1,11.85);board('চরফ্যাশন ব্যাংক ATM',30,3,11.9,4);
const wireM=new THREE.MeshBasicMaterial({color:0x151515});
function sag(x0,x1,span,ys,z){for(let x=x0;x<x1;x+=span)ys.forEach(y=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.5,1].map(k=>new THREE.Vector3(x+span*k,y-1.6*k*(1-k),z))),8,.025,3),wireM,0,0,0))}
sag(-195,185,20,[4.6,4.95],13.2);sag(-190,122,24,[5.6,5.95],-93);
block(-68,4,12,8,5,0x9db4d6,'চরফ্যাশন থানা');
// safe house
floor(31,-6,8,12,.12,TEX.tile);const hw=painted(0xe9dcc3);[[27,-6,.3,12],[35,-6,.3,12],[31,-12,8,.3],[28.25,0,2.5,.3],[33.75,0,2.5,.3]].forEach(a=>wall(...a,3.6,hw));box(3,.7,.3,hw,31,3.25,0);
roof(31,-6,8,12,3.7);board('🏠 আমার বাড়ি',31,4.88,.1,5);box(4,.12,1,grey,31,3,.6);
const sofa=M(0x2f5d62);wall(28,-7,1.1,3.4,.55,sofa,.1);box(.3,.8,3.4,sofa,27.45,1,-7);[-8.8,-5.2].forEach(z=>box(1.1,.85,.25,sofa,28,.55,z));
box(1.2,.08,1.8,wood,30,.6,-7);[[-.5,-.8],[.5,-.8],[-.5,.8],[.5,.8]].forEach(([a,b])=>box(.08,.5,.08,iron,30+a,.33,-7+b));
box(5,2.6,.1,wood,31.5,1.9,-11.8);box(2.8,1.5,.08,winB,31.5,2,-11.72);box(3,.45,.6,trim,31.5,.4,-11.5);
box(7.6,.06,.12,cove,31,3.5,-11.75);[27.25,34.75].forEach(x=>box(.12,.06,11.4,cove,x,3.5,-6));palm(34.2,.12,-1.2);palm(34.2,.12,-10.5);
box(10,.08,.1,cove,TX,4.25,-3.72);box(10,.08,.1,cove,TX,LV[8]+3.8,-3.7);

// v30: instanced props
const rnd=(a,b)=>a+Math.random()*(b-a);
function inst(g,mat,list,v=.3){const n=new THREE.InstancedMesh(g,mat,list.length),d=new THREE.Object3D(),k=new THREE.Color();list.forEach(([x,z],i)=>{d.position.set(x,0,z);d.scale.setScalar(1+rnd(-v,v)/2);d.rotation.y=v?rnd(0,6.28):0;d.updateMatrix();n.setMatrixAt(i,d.matrix);n.setColorAt(i,k.setScalar(v?rnd(.8,1.15):1))});n.frustumCulled=false;n.castShadow=v>0;n.receiveShadow=true;scene.add(n)}
const up=(g,y,z=0)=>g.translate(0,y,z),C=(a,b,h,n=6)=>new THREE.CylinderGeometry(a,b,h,n),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
{const P=[],N=[],Cl=[],add1=(g,hex)=>{g=g.index?g.toNonIndexed():g;const c=new THREE.Color(hex).convertSRGBToLinear(),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));Cl.push(c.r,c.g,c.b)}};
add1(C(.14,.3,5.6).translate(0,2.8,0),0x6b4a2b);[0,2.1,4.2].forEach((a,i)=>add1(C(.05,.12,2.6).translate(0,1.3,0).rotateZ(.75).rotateY(a).translate(0,3.9+i*.5,0),0x5d3f24));
[[0,7.9,0,1.3,0x3f9a3c],[1.6,6.5,0,1.2,0x2c7a34],[-.9,6.9,1.4,1.15,0x35893a],[-.9,6.6,-1.4,1.2,0x256b2e],[.5,7,-.9,1,0x46a043],[.3,5.9,.9,.9,0x1f5e29],[-1.7,5.9,0,.85,0x2c7a34]].forEach(([x,y,z,r,c])=>add1(new THREE.IcosahedronGeometry(r,1).scale(1,.68,1).translate(x,y,z),c));
const tg=new THREE.BufferGeometry();[['position',P],['normal',N],['color',Cl]].forEach(([k,a])=>tg.setAttribute(k,new THREE.Float32BufferAttribute(a,3)));const tm=M(0xffffff,{vertexColors:true,flatShading:true});tm.userData.leaf=1;clear42(TR);inst(tg,tm,TR)}
const fr=new THREE.Shape();for(let i=0;i<=16;i++){const a=i*Math.PI/8,r=i%2?.4:2.6;fr[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const frG=new THREE.ShapeGeometry(fr).rotateX(-Math.PI/2),fp=frG.attributes.position;for(let i=0;i<fp.count;i++)fp.setY(i,-.12*(fp.getX(i)**2+fp.getZ(i)**2));frG.computeVertexNormals();
const PL=[],BN=[],CC=[],GR=[];for(let x=-198;x<200;x+=11)if(Math.abs(x-30)>16&&Math.abs(x+55)>10){PL.push([x+rnd(-2,2),67.5+rnd(-.8,.8)]);BN.push([x+5+rnd(-1.5,1.5),65.5+rnd(-.9,.9)])}
for(let x=-200;x<200;x+=1.5)if(Math.abs(x-30)>7&&Math.abs(x-34)>3)CC.push([x,71.6]);
spots.forEach(([x,z],i)=>{if(i%3==1)for(let k=0;k<70;k++)GR.push([x+rnd(-9.5,9.5),z+rnd(-6,6)])});
clear42(PL);clear42(BN);inst(up(C(.14,.24,6),3),M(0x8a6a48,{}),PL,.3);inst(up(frG,6.2),M(0x2f8a35,{side:2}),PL,.35);
inst(up(C(.07,.1,7),3.5),M(0x9a8a6a,{}),BN,.25);inst(up(frG.clone().scale(.45,.7,.45),2.2),M(0x3f9a3c,{side:2}),BN,.25);
inst(up(B(1.3,.35,.9),.18),M(0xbfbfbf,{}),CC,.12);inst(up(new THREE.ConeGeometry(.16,.55,3),.3),M(0xa8c83e,{}),GR,.8);
const LP=[];for(let x=-195;x<195;x+=20)LP.push([x+rnd(-.7,.7),13.2+rnd(-.15,.15)]);
inst(up(C(.08,.1,5,8),2.5),window.poleM=M(0x8f949a,{}),LP,0);inst(up(new THREE.SphereGeometry(.2,8,6),5.05),lamp,LP,0);
inst(up(new THREE.LatheGeometry([[.45,0],[.34,.18],[.1,.3],[0,.32]].map(a=>new THREE.Vector2(...a)),10),5.1),M(0x30363d,{side:2}),LP,0);
const BE=[[-30,34],[-42,34],[8,66],[18,66],[44,66]],wd=M(0x8a5a33,{});inst(up(B(2,.15,.6),.5),wd,BE,0);inst(up(B(2,.6,.1),.9,.3),wd,BE,0);
// v30: cloth
const CU={value:0},CW={value:1};
function flagCloth(w,h,o,x,y,z,p=scene,top=0){const mat=M(o.c||0xffffff,{side:2,map:o.map||null});mat.onBeforeCompile=q=>{q.uniforms.cT=CU;q.uniforms.cW=CW;q.vertexShader='uniform float cT,cW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=sin(uv.x*9.+uv.y*3.-cT*5.+position.x)*.2*cW*'+(top?'(1.-uv.y)':'uv.x')+';')};mat.customProgramCacheKey=()=>'cloth'+top;return add(new THREE.PlaneGeometry(w,h,14,5),mat,x,y,z,p)}
const bdT=tex((g,w,h)=>{g.fillStyle='#006a4e';g.fillRect(0,0,w,h);g.fillStyle='#f42a41';g.beginPath();g.arc(w*.45,h/2,h/3,0,7);g.fill()},1,200,120);
[[TX,LV[8]+15,-.5,scene],[72,13,-33,scene],[24,7,-20,scene],[0,10,-10.6,LN]].forEach(([x,y,z,p])=>{cyl(.06,.06,3.4,grey,x,y-.9,z,p);flagCloth(2.5,1.5,{map:bdT},x+1.3,y,z,p)});
[16,26,53,63,73,83,93].forEach((x,i)=>flagCloth(7,1.3,{c:[0xd9483b,0x2a9d8f,0xe9a23b][i%3],map:TEX.fabric},x,3.2,24.9,scene,1).rotation.x=.9);

// v30: gantries, striped median, zebra, bazar arch
{const gan=(x,z,r,front,back)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);[-6.2,6.2].forEach(a=>pillar(x+a*Math.cos(r),z-a*Math.sin(r),.25,6.6));[-6.2,6.2].forEach(a=>cyl(.18,.22,6.6,grey,a,3.3,0,g));[6.6,5.1].forEach(y=>box(12.6,.15,.15,grey,0,y,0,g));[[front,.12,0],[back,-.12,Math.PI]].forEach(([t,d,ry])=>add(new THREE.PlaneGeometry(8,1.25),M(0xffffff,{map:sign(t,'#0b7a3b')}),0,5.85,d,g).rotation.y=ry)};
gan(-45,20,-Math.PI/2,'জ্যাকব টাওয়ার ↑','চরফ্যাশন থানা ↑');gan(27,20,-Math.PI/2,'বেতুয়া লঞ্চ ঘাট →','জ্যাকব টাওয়ার ↑');gan(58,20,-Math.PI/2,'চরফ্যাশন বাজার ↑','বেতুয়া লঞ্চ ঘাট ←');gan(40,38,0,'চরফ্যাশন বাজার →','বেতুয়া লঞ্চ ঘাট ↑');
const Y=[],K=[],Y2=[],K2=[],G=[];let n=0;
for(let x=-195;x<195;x+=1.2,n++){if(Math.abs(x-40)<10||Math.abs(x+5)<4||n%30>26)continue;(n%2?Y:K).push([x,20]);if(n%3==0)G.push([x,20])}
for(let z=-165;z<62;z+=1.2,n++){if(Math.abs(z-20)<10||n%30>26)continue;(n%2?Y2:K2).push([40,z]);if(n%3==0)G.push([40,z])}
const ym=M(0xffc400,{}),km=M(0x141414,{});[[Y,ym,1.2,.55],[K,km,1.2,.55],[Y2,ym,.55,1.2],[K2,km,.55,1.2]].forEach(([l,mt,w,d])=>inst(B(w,.22,d).translate(0,.11,0),mt,l,0));
inst(new THREE.IcosahedronGeometry(.27,1).translate(0,.23,0),M(0x2f8f3a,{flatShading:true}),G,.3);scene.children[scene.children.length-1].position.y=.22;
for(let i=-3;i<=3;i++){[31,49].forEach(x=>off(box(2.6,.02,.6,paint,x,.065,20+i*1.2),3));[11,29].forEach(z=>off(box(.6,.02,2.6,paint,40+i*1.2,.07,z),3))}
const red2=M(0xd62828),yel=M(0xffc400,{});[13.8,26.2].forEach(z=>{for(let i=0;i<6;i++)box(1,.8,1,i%2?yel:red2,47,.4+i*.8,z)});
const a=new THREE.Shape();a.absarc(0,0,6.7,0,Math.PI,false);a.absarc(0,0,5.5,Math.PI,0,true);
add(new THREE.ExtrudeGeometry(a,{depth:.5,bevelEnabled:false,curveSegments:24}).translate(0,0,-.25),red2,47,4.6,20).rotation.y=Math.PI/2;
[[-.3,-1],[.3,1]].forEach(([d,k])=>add(new THREE.PlaneGeometry(10,1.56),M(0xffffff,{map:sign('চরফ্যাশন বাজার — স্বাগতম','#b5179e','#fff')}),47+d,9,20).rotation.y=k*Math.PI/2)}

// v30: landmark detail
{const many=(g,mat,list)=>{const n=new THREE.InstancedMesh(g,mat,list.length),d=new THREE.Object3D();list.forEach(([x,y,z,r=0],i)=>{d.position.set(x,y,z);d.rotation.y=r;d.updateMatrix();n.setMatrixAt(i,d.matrix)});n.frustumCulled=false;n.castShadow=true;scene.add(n)};
const ribs=(x,y,z,r,sy,arc,mat,n)=>{const g=new THREE.Group(),q=new THREE.TorusGeometry(r,.11,5,28,arc);g.position.set(x,y,z);g.scale.y=sy;for(let i=0;i<n;i++)add(q,mat,0,0,0,g).rotation.set(0,i*6.283/n,1.5708-arc);scene.add(g)};
const V=a=>a.map(p=>new THREE.Vector2(...p)),DY=LV[8]+5.6;
const sky2=new THREE.MeshPhysicalMaterial({color:0x58b9f5,metalness:.55,roughness:.04,clearcoat:1,transparent:true,opacity:.86,side:2});sky2.color.convertSRGBToLinear();
add(new THREE.SphereGeometry(7,40,20,0,6.3,0,1.9),sky2,TX,DY,-.5).scale.y=.8;ribs(TX,DY,-.5,7.05,.8,1.9,white,16);
add(new THREE.LatheGeometry(V([[6.1,-1.2],[6.9,-.4],[7.3,0],[6.8,.25]]),40),white,TX,DY-1.7,-.5);
cyl(.12,.45,3,white,TX,DY+6.8,-.5);cyl(.04,.08,3,grey,TX,DY+9.6,-.5);ball(.3,gold,TX,DY+8.3,-.5);
const fp=fin.getPoints(30),fx=y=>{let w=7;fp.forEach(p=>{if(p.x>6.3&&Math.abs(p.y-y)<1.6)w=p.x});return w};
for(let y=3;y<35;y+=2.25){const w=fx(y)-6.45;if(w>.15)[-1,1].forEach(q=>[2.05,-3.05].forEach(z=>box(w,1,.08,dark,TX+q*(6.3+w/2),y,z)));box(11.6,1.3,.08,dark,TX,y,-4.25)}
const paving=new THREE.MeshStandardMaterial({map:TEX.tile,roughness:.6});
off(add(new THREE.CircleGeometry(11.6,48).rotateX(-Math.PI/2),paving,TX,.07,0),2);
const P=[],H=[];for(let i=0;i<64;i++){const q=i*6.283/64,x=Math.sin(q),z=Math.cos(q);if(z>.82)continue;P.push([TX+x*11.4,.5,z*11.4,q]);if(i%2)H.push([TX+x*10.4,.35,z*10.4])}
many(B(.1,1,.1),white,P);many(B(1.14,.1,.08).translate(0,.45,0),white,P);
add(new THREE.TorusGeometry(4.3,.2,8,40,Math.PI),gold,TX,2.4,5.5).scale.y=.5;[-4.3,4.3].forEach(d=>cyl(.16,.2,2.4,gold,TX+d,1.2,5.5));
off(add(new THREE.PlaneGeometry(36,6).rotateX(-Math.PI/2),paving,10,.06,10.6),2);
const cob=M(0x0047ab,{metalness:.65,roughness:.1});ribs(10,17.7,-3,7.86,1,1.6,white,20);
[2.2,3.9,16.1,17.8].forEach(x=>{box(1,10,.14,cob,x,7,7.34);box(.12,10.6,.3,white,x+.65,7.2,7.4)});
const J=[];for(let y=2.4;y<13;y+=.8)for(let i=0;i<6;i++)[-4.4+i*.8,20.4+i*.8].forEach(x=>J.push([x,y,7.3]));
many(new THREE.RingGeometry(.27,.4,4),M(0xd9dee3,{side:2}),J);
const PP=[];for(let x=-4.6;x<25;x+=1.2)PP.push([x,15.2,7],[x,15.2,-13]);many(B(.6,.8,.4),white,PP);
[-5,.9,19.1,25].forEach(x=>box(.7,14,.5,white,x,8.2,7.3));
for(let x=-4;x<=24;x+=1.6)if(x<5||x>15)H.push([x,.35,12.6]);
many(new THREE.IcosahedronGeometry(.5,1),M(0x2f9438,{flatShading:true}),H);
const PL2=[[-4,11],[3,11.4],[17,11.4],[24,11],[-30,6],[-30,-6]];inst(up(C(.14,.24,6),3),M(0x8a6a48,{}),PL2,.2);inst(up(frG.clone(),6.2),M(0x2f8a35,{side:2}),PL2,.25);
const net=new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.45});
[[-9.6,0],[25.6,0]].forEach(([x])=>add(new THREE.BoxGeometry(1.2,2.4,6,3,6,14),net,x,1.2,-35));
const SB=[],SR=[],seat=(x,y,z,i)=>(i%8<4?SB:SR).push([x,y+.2,z]);
for(let j=0;j<4;j++)for(let i=0;i<36;i++)seat(-8+i*.92,.5*(j+1),-47.3-j*1.4,i);
[-1,1].forEach(q=>[0,1].forEach(j=>{const x=q<0?-10-j:26+j;floor(x,-35,1,20,.5*(j+1),white);for(let i=0;i<20;i++)seat(x,.5*(j+1),-44.5+i,i)}));
many(B(.6,.4,.5),M(0x1556c0,{}),SB);many(B(.6,.4,.5),M(0xd32f2f,{}),SR);
const roofG=new THREE.CylinderGeometry(5,5,3.4,12,1,true,1.02,1.1).rotateZ(Math.PI/2),rw=M(0xf5f7fa,{side:2}),rb=M(0x1565c0,{side:2,roughness:.3});
for(let i=0;i<10;i++)add(roofG,i%2?rw:rb,-7.3+i*3.4,1,-50);
[[-12,-19],[28,-19],[-12,-53],[28,-53]].forEach(([x,z])=>{cyl(.15,.3,17,grey,x,8.5,z);box(2.4,1.4,.3,dark,x,17.4,z);const L=[];for(let i=0;i<8;i++)[-.2,.2].forEach(d=>L.push([x-.75+(i%4)*.5,17.1+(i/4|0)*.6,z+d]));many(B(.36,.4,.1),lamp,L)})}

// solid props, fences and vehicle-only doorway guards
TR.forEach(([x,z])=>pillar(x,z,.25,5));PL.forEach(([x,z])=>pillar(x,z,.22,5));BN.forEach(([x,z])=>pillar(x,z,.15,4));LP.forEach(([x,z])=>pillar(x,z,.15,5));
BE.forEach(([x,z])=>solid(x-1,x+1,z-.3,z+.4,1));
[-1,1].forEach(q=>solid(Math.min(TX+q*6.2,TX+q*10.8),Math.max(TX+q*6.2,TX+q*10.8),-3,2));
for(let i=0;i<64;i++){const q=i*6.283/64,x=Math.sin(q),z=Math.cos(q);if(z<=.82)pillar(TX+x*11.4,z*11.4,.45,1.1)}
[13.8,26.2].forEach(z=>pillar(47,z,.5,4.8));[-4.3,4.3].forEach(d=>pillar(TX+d,5.5,.2,2.4));
for(let i=0;i<6;i++)pillar(-52+i*2.8,3.8,.35,5);[-37,-33].forEach(x=>pillar(x,40,.3,7));
SHOPS.forEach(([x,z])=>{solid(x-2.5,x+2.5,z+1.1,z+2.1,1.1);solid(x-4.15,x+4.15,z-3.5,z+3.65,4,1)});
solid(26.85,35.15,-12,0,4,1);solid(-6,26,-13.5,10.8,4,1);
// v31: mosque interior
{const gold2=M(0xd4af37,{metalness:.8,roughness:.3}),wd=M(0x7a4a24),glow=M(0xffd98a,{emissive:0xffb347,emissiveIntensity:1.1}),deep=M(0x083d2c);
box(3,3.6,.1,deep,10,3.05,-12.7);[-1.6,1.6].forEach(d=>cyl(.14,.14,3.6,gold2,10+d,3.05,-12.55));add(new THREE.TorusGeometry(1.6,.14,8,24,Math.PI),gold2,10,4.85,-12.55);
for(let i=0;i<3;i++)box(1.4,.35*(i+1),.55,wd,14.5,1.25+.175*(i+1),-11-i*.55);box(1.4,1.2,.1,wd,14.5,2.9,-12.5);solid(13.8,15.2,-12.6,-10.7,3);
board('الله',5.5,4.2,-12.65,3.4,'#0a6b3b');board('مُحَمَّد',18.5,4.2,-12.65,3.4,'#0a6b3b');
cyl(.04,.04,8,gold2,10,10.2,-2);[[1.5,6.1],[.8,6.8]].forEach(([r,y])=>{add(new THREE.TorusGeometry(r,.07,8,32).rotateX(Math.PI/2),gold2,10,y,-2);for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(.14,glow,10+Math.cos(a)*r,y+.18,-2+Math.sin(a)*r)}});ball(.35,glow,10,6,-2);
const lt=new THREE.PointLight(0xffc27a,.7,20);lt.position.set(10,5.6,-4);scene.add(lt);
const fans=[3,10,17].map(x=>{cyl(.04,.04,.8,iron,x,6.7,-9);const f=new THREE.Group();f.position.set(x,6.3,-9);scene.add(f);for(let i=0;i<3;i++){const h=new THREE.Group();h.rotation.y=i*2.094;f.add(h);box(1.1,.04,.28,wd,.65,0,0,h)}return f});ANIM.push(t=>fans.forEach(f=>f.rotation.y=t*2.5));
// shoe rack
[.15,.55,.95].forEach(y=>box(1.4,.07,.5,wd,19.6,y,9.8));[-.68,.68].forEach(d=>box(.07,1.05,.5,wd,19.6+d,.52,9.8));
for(let i=0;i<8;i++)box(.2,.13,.38,M([0x222222,0x6b3f1d,0x1f3a68][i%3]),19.15+(i%4)*.3,i<4?.25:.65,9.8);board('জুতার তাক',19.6,1.5,9.8,1.8);solid(18.9,20.3,9.55,10.05,1.1)}
// v41: Fashion Square plaza, Shaheed Minar, LED hall, castle gate and park
{const map=t=>M(0xffffff,{map:t}),wall41=map(CASTLE41),steel=M(0xd9dde0,{metalness:.8,roughness:.25}),wht=M(0xf4f3ee),conc=M(0xdedcd5),dark=M(0x1b2226),pink=M(0xd81b7a),yel=M(0xffc414),purple=M(0x7e4bb5),roof=M(0xe5303f),dino=M(0x77807a),green=M(0x2f7d4f);
PAVE41.repeat.set(1,1);const pm=map(PAVE41);[[-27,10,27,34],[-27,10,48,65],[-27,-12,34,48],[4,10,34,48]].forEach(([a,b,c,d])=>{const g=new THREE.PlaneGeometry(b-a,d-c).rotateX(-Math.PI/2).translate((a+b)/2,.075,(c+d)/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/6.2,p.getZ(i)/6);const m=new THREE.Mesh(g,pm);m.receiveShadow=true;scene.add(m)});
// bollards with silver caps
for(let x=-25;x<=9;x+=1.8){cyl(.08,.08,.95,steel,x,.48,28.4,scene,8);ball(.13,steel,x,1.03,28.4);pillar(x,28.4,.1,1.1)}
// teal pond, pipe railing, twin-globe lamps
const water=M(0xffffff,{map:WATER42,metalness:.3,roughness:.15,emissive:0x052b26});box(16,.13,14,water,-4,.16,41);solid(-12.2,4.2,33.8,48.2,1.1);ANIM.push(t=>WATER42.offset.set(t*.025,Math.sin(t*.4)*.06));
const rim=M(0xbfe0da);steel.userData.noCast=rim.userData.noCast=1;
const gt=tex((g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);q.addColorStop(0,'#ffd27acc');q.addColorStop(1,'#ffd27a00');g.fillStyle=q;g.fillRect(0,0,w,h)},1,64,64),gm=new THREE.MeshBasicMaterial({map:gt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const glows=[[-10.5,36],[-4,35.5],[2.5,36],[-10.5,46],[2.5,46],[-4,42]].map(([x,z])=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1.6,4).rotateX(-Math.PI/2),gm);q.position.set(x,.235,z);scene.add(q);return q});
ANIM.push(t=>{const v=document.getElementById('time').value,on=v=='Sunset'||v=='Night';gm.opacity=v=='Night'?.9:.55;glows.forEach((q,i)=>{q.visible=on;q.scale.x=1+Math.sin(t*2.3+i*1.7)*.18})});
[34,48].forEach(z=>box(16.5,.22,.45,rim,-4,.18,z));[-12,4].forEach(x=>box(.45,.22,14,rim,x,.18,41));
[.35,.65,.95,1.15].forEach(y=>{[34,48].forEach(z=>box(16,.06,.06,steel,-4,y,z));[-12,4].forEach(x=>box(.06,.06,14,steel,x,y,41))});
for(let i=0;i<=16;i+=1.6){[34,48].forEach(z=>box(.08,1.15,.08,steel,-12+i,.58,z))}for(let i=1.4;i<14;i+=1.4)[-12,4].forEach(x=>box(.08,1.15,.08,steel,x,.58,34+i));
[[-13,33],[-4,33],[5,33],[-13,49],[5,49]].forEach(([x,z])=>{cyl(.07,.1,3.4,steel,x,1.7,z,scene,8);box(1,.07,.07,steel,x,3.4,z);[-.5,.5].forEach(d=>ball(.22,lamp,x+d,3.25,z));pillar(x,z,.12,3.4)});
// shops along the far edge
[['বাসমতি কাচ্চি',0xe8d9a0],['জুস বার',0x3f8fc4],['ম্যান্স ফ্যাশন',0xd9d2c3],['টাউন হল',0x49a58f]].forEach(([n,c],i)=>{const z=32.5+i*6,h=6+i%2*1.6;box(4,h,5.8,M(c),13.5,h/2,z);solid(11.5,15.5,z-2.9,z+2.9,h);const t=sign(n),m=M(0xffffff,{map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0});NEON.push(m);box(5,.8,.12,m,11.4,3.4,z).rotation.y=-Math.PI/2;box(.08,2.6,3.6,dark,11.48,1.3,z);box(1,.12,5.6,M(c),11,2.85,z);[-1.6,1.6].forEach(d=>box(.08,1.2,1.4,dark,11.48,4.9,z+d))});
// Shaheed Minar: seven wide curved brick steps with white edge trim
const cx=-8,cz=61,brick=map(STEP41),trim=M(0xf1ece2),white42=M(0xf6f5ef,{emissive:0x6b4a22,emissiveIntensity:0});NEON.push(white42);
for(let i=0;i<7;i++){const r=10.4-i*.85,h=.22*(i+1),g=new THREE.CylinderGeometry(r,r,.22,64,1,false,Math.PI/2,Math.PI),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
for(let j=0;j<p.count;j++){if(Math.abs(n.getY(j))>.5)u.setXY(j,p.getX(j)/2,p.getZ(j));else u.setXY(j,Math.atan2(p.getX(j),-p.getZ(j))*r/2,p.getY(j))}add(g,brick,cx,h-.11,cz);box(r*2,.22,.3,brick,cx,h-.11,cz+.14);
add(new THREE.TorusGeometry(r,.035,4,64,Math.PI),trim,cx,h,cz).rotation.x=-Math.PI/2;
for(let k=0;k<10;k++){const d0=k*r/10,d1=(k+1)*r/10,w=Math.sqrt(r*r-((d0+d1)/2)**2);FLOORS.push({x0:cx-w,x1:cx+w,z0:cz-d1,z1:cz-d0,h,g:1})}}
const Y=1.54,P=(w,h,d,x,y,z=62)=>box(w,h,d,white42,cx+x,Y+y,z);box(12,Y,3,brick,cx,Y/2,62.5);FLOORS.push({x0:cx-6,x1:cx+6,z0:61,z1:64,h:Y,g:1});
[-1.65,-.55,.55,1.65].forEach(d=>{P(.38,5.6,.38,d,2.8);P(.38,1.8,.38,d,6.35,61.57).rotation.x=-.52;solid(cx+d-.2,cx+d+.2,61.8,62.2,Y+6)});[2.1,4,5.6].forEach(y=>P(3.7,.16,.22,0,y));P(3.75,.4,.42,0,7.15,61.12);
[-1,1].forEach(q=>[[3,4.3],[4.7,3.1]].forEach(([d,h])=>{[-.45,.45].forEach(e=>P(.3,h,.32,q*d+e,h/2));P(1.22,.32,.34,q*d,h);P(1,.13,.18,q*d,h*.55);solid(cx+q*d-.6,cx+q*d+.6,61.8,62.2,Y+h)}));
add(new THREE.CircleGeometry(2.3,48),M(0xd1132b,{side:THREE.DoubleSide,emissive:0x4a0008}),cx,Y+3.3,62.55);
// wreaths, flower pots and uplight fixtures
const leaf=M(0x2e7d32),bloom=[0xff5252,0xffd54f,0xffffff,0xff80ab].map(c=>M(c));[leaf,...bloom].forEach(m=>m.userData.noCast=1);
[-2.3,0,2.3].forEach(d=>{const w=new THREE.Group();w.position.set(cx+d,Y+.5,61.45);w.rotation.x=.25;scene.add(w);add(new THREE.TorusGeometry(.42,.12,6,18),leaf,0,0,0,w);for(let i=0;i<8;i++)ball(.09,bloom[i%4],Math.cos(i*.785)*.42,Math.sin(i*.785)*.42,-.1,w)});
[-5.4,5.4].forEach(d=>[61.4,63.4].forEach(z=>{cyl(.3,.2,.45,M(0xb5562f),cx+d,Y+.22,z);for(let i=0;i<5;i++)ball(.13,bloom[i%4],cx+d+Math.cos(i*1.26)*.18,Y+.55,z+Math.sin(i*1.26)*.18)}));
[-4.7,-3,-1.1,1.1,3,4.7].forEach(d=>box(.25,.12,.25,lamp,cx+d,Y+.07,61.4));
// white two-storey hall with arched windows and angled LED screen
box(8,8,9,conc,6.5,4,59.5);solid(2.5,10.5,55,64,8);[2.2,5.6].forEach(y=>{[57,59.6,62.2].forEach(z=>{box(.1,1.6,1.5,dark,2.46,y,z);add(new THREE.CircleGeometry(.75,16,0,Math.PI),dark,2.44,y+.8,z).rotation.y=-Math.PI/2});box(.3,.25,9.2,wht,2.5,y-1,59.5)});[3.9,6.5,9.1].forEach(x=>{box(1.5,1.6,.1,dark,x,5.6,54.96);add(new THREE.CircleGeometry(.75,16,0,Math.PI),dark,x,6.4,54.94).rotation.y=Math.PI});box(8.4,.4,9.4,wht,6.5,8.2,59.5);
const led=new THREE.Group();led.position.set(3,6.4,54);led.rotation.y=.62;scene.add(led);box(5.6,4,.5,wht,0,0,0,led);box(5,3.4,.1,M(0x070a0d,{metalness:.4,roughness:.2}),0,0,-.28,led);const lt=tex((g,w,h)=>{g.fillStyle='#071b2e';g.fillRect(0,0,w,h);g.strokeStyle='#35d0ff';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe27a';g.font='bold 92px sans-serif';g.fillText('স্বাগতম',w/2,h*.3,w-50);g.fillStyle='#fff';g.font='bold 48px sans-serif';g.fillText('ফ্যাশন স্কয়ার, চরফ্যাশন',w/2,h*.68,w-50)},1,512,352);add(new THREE.PlaneGeometry(4.8,3.25),new THREE.MeshBasicMaterial({map:lt}),0,0,-.36,led).rotation.y=Math.PI;
// scalloped fence with steel grille
const fence=(x0,z0,x1,z1)=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.max(1,Math.round(L/3)),ry=Math.atan2(-dz,dx),at=k=>[x0+dx*k,z0+dz*k];
for(let i=0;i<=n;i++){const[x,z]=at(i/n);box(.35,2.1,.35,yel,x,1.05,z);box(.42,.4,.42,pink,x,.2,z);ball(.16,purple,x,2.25,z)}
for(let i=0;i<n;i++){const[x,z]=at((i+.5)/n),l=L/n;box(l,.3,.25,yel,x,.4,z).rotation.y=ry;box(l,.2,.27,pink,x,.15,z).rotation.y=ry;const a=add(new THREE.TorusGeometry(l/2,.13,6,18,Math.PI),pink,x,1.75,z);a.rotation.y=ry;a.scale.y=.5;for(let j=1;j<9;j++){const[u,v]=at((i+j/9)/n);box(.05,1.5+Math.sin(j/9*Math.PI)*.6,.05,steel,u,1.3+Math.sin(j/9*Math.PI)*.3,v)}}
solid(Math.min(x0,x1)-.15,Math.max(x0,x1)+.15,Math.min(z0,z1)-.15,Math.max(z0,z1)+.15,2.2)};
fence(-46,29,-27,29);fence(-46,29,-46,53);fence(-46,53,-27,53);fence(-27,29,-27,35.4);fence(-27,48.6,-27,53);
// castle gate
const cren=(x,z,r,y)=>{cyl(r+.18,r+.18,.3,purple,x,y,z,scene,16);for(let i=0;i<10;i++)box(.24,.4,.24,purple,x+Math.cos(i*.628)*r,y+.32,z+Math.sin(i*.628)*r)};
const tower=(x,z,r,h)=>{cyl(r,r*1.05,h,wall41,x,h/2,z,scene,20);cren(x,z,r,h);cyl(r*.75,r*.75,1,yel,x,h+.8,z,scene,16);add(new THREE.ConeGeometry(r*.98,r*2.4,20),roof,x,h+1.3+r*1.2,z);cyl(r*.86,r,.2,pink,x,h+1.4,z,scene,20);ball(.14,gold,x,h+1.35+r*2.4,z);pillar(x,z,r,h)};
tower(-26.8,36.6,1.15,5);tower(-26.8,47.4,1.15,5);tower(-28.4,35.6,.65,6.6);tower(-28.4,48.4,.65,6.6);
[[37.5,39.2],[44.8,46.5]].forEach(([a,b])=>{box(1,4.6,b-a,wall41,-27,2.3,(a+b)/2);solid(-27.5,-26.5,a,b,4.6)});
box(1,1,5.6,M(0xffa21f),-27,4.6,42);for(let z=36;z<=48;z+=.75)box(1.15,.42,.4,purple,-27,5.3,z);
[39.35,44.65].forEach(z=>{cyl(.28,.28,4.6,map(SPIRAL41),-26.4,2.3,z,scene,14);cyl(.4,.4,.25,purple,-26.4,4.6,z);cyl(.42,.46,.3,yel,-26.4,.15,z);ball(.22,gold,-26.4,4.95,z);pillar(-26.4,z,.3,4.6);
const q=z<42?1:-1;for(let i=0;i<6;i++){box(.07,2.4,.07,steel,-27.1,1.2,z+q*(.35+i*.17))}});
[36.6,47.4].forEach(z=>{box(.1,1.1,.7,dark,-25.65,2.5,z);add(new THREE.CircleGeometry(.35,14,0,Math.PI),dark,-25.58,3.05,z).rotation.y=Math.PI/2});
const st=sign('চরফ্যাশন শিশু ও বিনোদন পার্ক','#d5203a'),sm=M(0xffffff,{map:st,emissiveMap:st,emissive:0xffffff,emissiveIntensity:0});NEON.push(sm);box(7,1.1,.15,sm,-26.9,6.4,42).rotation.y=Math.PI/2;[39,45].forEach(z=>box(.1,1,.1,steel,-27,5.5,z));
// dinosaur behind the fence
{const d=new THREE.Group();d.position.set(-30,0,32.6);d.rotation.y=.25;scene.add(d);const part=(r,x,y,z,sx,sy,sz,rz=0)=>{const m=ball(r,dino,x,y,z,d);m.scale.set(sx,sy,sz);m.rotation.z=rz;return m};
part(1,0,2.1,0,1.5,1.15,.9,.4);part(.5,.95,3.1,0,1,2.2,1,-.45);part(.6,1.6,4.25,0,1.35,.85,.8);box(.9,.18,.5,dino,2.05,3.85,0,d).rotation.z=-.25;[-.3,.3].forEach(q=>{ball(.09,dark,1.95,4.45,q,d);cyl(.3,.22,1.7,dino,-.2,.85,q*2,d,8);box(.8,.22,.4,dino,0,.11,q*2,d);cyl(.1,.08,.7,dino,1.15,2.4,q*1.8,d,6).rotation.z=.9});
const t=add(new THREE.ConeGeometry(.6,3,10),dino,-2.4,1.5,0,d);t.rotation.z=1.95;for(let i=0;i<7;i++)add(new THREE.ConeGeometry(.14,.4,5),green,-1.4+i*.4,2.7+i*.2,0,d);solid(-32,-28.4,31.4,33.8,3)}
[39.9,44.1].forEach(z=>solid(-27.25,-26.95,z-.55,z+.55,2.4));
// seesaw, flower beds and benches kept from the old park
{const see=new THREE.Group();see.position.set(-36,.75,51);scene.add(see);box(2,.14,.45,red,-1,0,0,see);box(2,.14,.45,M(0x1976d2),1,0,0,see);cyl(.15,.45,.75,yel,-36,.37,51);ANIM.push(t=>see.rotation.z=Math.sin(t*1.6)*.22);solid(-38,-34,50.7,51.3,1)}
[[-43,43],[-43,52]].forEach(([x,z])=>{box(4,.3,1.4,M(0x6b3f1d),x,.15,z);for(let i=0;i<14;i++)ball(.17,M([0xe91e63,0xffeb3b,0xff5722,0x9c27b0][i%4]),x-1.7+(i%7)*.56,.45,z-.3+(i/7|0)*.55);solid(x-2,x+2,z-.7,z+.7,.8)});
[[-36,45.5],[-31,44.5]].forEach(([x,z])=>{bench(x,z);solid(x-1,x+1,z-.3,z+.4,1)});
// lookout tower ride
cyl(1.2,1.2,.9,pink,-43.4,3.4,33.6,scene,16);cyl(.4,.5,3,yel,-43.4,1.5,33.6);for(let i=0;i<5;i++)cyl(.08,.08,2,yel,-43.4+Math.cos(i*1.256),4.8,33.6+Math.sin(i*1.256));add(new THREE.ConeGeometry(1.7,1.4,10),green,-43.4,6.5,33.6);pillar(-43.4,33.6,1,6)}
// v30: chunked vegetation, rocks, hills, ad banners
// v32: realism details
const GRASS=[];
{const up=new THREE.Object3D(),k=new THREE.Color(),many=(g,mat,l,col)=>{const n=new THREE.InstancedMesh(g,mat,l.length);l.forEach(([x,y,z,r=0,s=1,h=1],i)=>{up.position.set(x,y,z);up.rotation.set(0,r,0);up.scale.set(s,h,s);up.updateMatrix();n.setMatrixAt(i,up.matrix);if(col)n.setColorAt(i,col(k))});n.frustumCulled=false;n.receiveShadow=true;scene.add(n);return n};
// contact shadows
many(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),blobM0(),[...TR.map(([x,z])=>[x,.075,z,0,3.2]),...[...PL,...BN,...LP].map(([x,z])=>[x,.075,z,0,1.3]),...BE.map(([x,z])=>[x,.075,z,0,2.4])]);
// kerbs, drains, worn edge lines
const K=[],W=[],D=[];for(let x=-198;x<198;x+=1){if(Math.abs(x-40)<6||Math.abs(x+5)<3)continue;[15.55,24.45].forEach(z=>K.push([x,.08,z]));[13.45,26.55].forEach(z=>D.push([x,.035,z]));if(x%3&&Math.random()>.12)[16,24].forEach(z=>W.push([x,.066,z+rnd(-.03,.03),0,rnd(.5,1)]))}
many(new THREE.BoxGeometry(.96,.16,.2),M(0xc9c5ba,{}),K,c=>c.setScalar(rnd(.6,1.05)));many(new THREE.BoxGeometry(1,.02,.34),M(0x1d231f,{}),D);many(new THREE.BoxGeometry(1,.012,.12),M(0xe8e4d8,{}),W,c=>c.setScalar(rnd(.45,1)));
// grass clumps, chunked for distance culling
const blade=new THREE.ConeGeometry(.2,.6,4,1,true).translate(0,.3,0),gm=M(0xffffff,{side:2,flatShading:true});
for(let c=-200;c<200;c+=50){const l=[];for(let i=0;i<260;i++){const x=c+rnd(0,50),z=rnd(-175,65);if(Math.abs(z-20)<8||Math.abs(x-40)<7||Math.abs(z+93)<6||Math.abs(z+100)<7||Math.abs(x+90)<7||(x>-32&&x<32&&z>-56&&z<14)||(x>-47&&x<1&&z>28&&z<54)||COL.some(b=>x>b.x0-.5&&x<b.x1+.5&&z>b.z0-.5&&z<b.z1+.5))continue;for(let j=0;j<3;j++)l.push([x+rnd(-.3,.3),0,z+rnd(-.3,.3),rnd(0,6),rnd(.7,1.3),rnd(.5,1.7)])}const n=many(blade,gm,l,k=>k.setHSL(rnd(.19,.31),rnd(.45,.7),rnd(.2,.36)));n.userData.cx=c+25;GRASS.push(n)}
// varied shop tops, balconies, vents, drop wires
const wp=[];SHOPS.forEach(([x,z],i)=>{const h=[0,2.4,1.2,3,0,1.8,2.7][i%7],c=M([0xd8b48a,0x9fbfb0,0xc98f7a,0xb9b3d0][i%4]);if(h){box(3.6,h,4.4,c,x-1.8,7.5+h/2,z+.4);box(3.9,.18,4.7,grey,x-1.8,7.55+h,z+.4);box(1,.9,.06,black,x-1.8,7.4+h/2+.2,z-1.83)}
if(i%3){const w=2.4+i%3*1.4,bx=x+(i%2?-1:1)*(3.8-w/2);box(w,.14,.9,grey,bx,4.55,z-3.95);box(w,.07,.07,black,bx,5.5,z-4.35);for(let u=-w/2;u<=w/2;u+=.4)box(.04,.95,.04,black,bx+u,5.05,z-4.35)}
box(.8,.5,.35,white,x+2.2,5.2+i%2,z-3.7);cyl(.14,.14,.7,grey,x+1+i%3*.5,7.85,z+2);
for(let j=0;j<8;j++)[j,j+1].forEach(n=>{const t=n/8;wp.push(x+rnd(0,.02),6-t*1.4-Math.sin(t*3.14)*.5,13.2+t*12)})});
const wg2=new THREE.BufferGeometry();wg2.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));scene.add(new THREE.LineSegments(wg2,new THREE.LineBasicMaterial({color:0x111111})));
// Bangladeshi roadside: tong tea stall, tube well, brick stacks, litter
const wood=M(0x76502f),tin=M(0x8fa3ad,{metalness:.5,roughness:.5});
[[-62,29],[-108,11]].forEach(([x,z])=>{[-1.3,1.3].forEach(a=>[-.9,.9].forEach(b=>box(.12,2.3,.12,wood,x+a,1.15,z+b)));box(3.2,.08,2.5,tin,x,2.35,z).rotation.x=-.12;box(2.6,.9,.9,wood,x,.45,z+.3);cyl(.2,.25,.35,M(0x999999,{metalness:.9,roughness:.3}),x-.7,1.08,z+.3);for(let i=0;i<5;i++)cyl(.11,.11,.3,[gold,red][i%2],x+i*.28,1.05,z+.2);box(2,.1,.35,wood,x,.45,z-1.3);[-.9,.9].forEach(a=>box(.1,.45,.3,wood,x+a,.22,z-1.3));board('চায়ের টং দোকান',x,2.85,z-1.2,2.8,'#7a3b10');solid(x-1.4,x+1.4,z-.2,z+1,2.3)});
[[-66,29],[-112,-6]].forEach(([x,z])=>{box(1.6,.12,1.6,grey,x,.06,z);cyl(.1,.12,1,M(0x1f6b4a),x,.6,z);box(.08,.08,.9,M(0x1f6b4a),x,1.2,z+.3).rotation.x=-.3;box(.35,.08,.08,M(0x1f6b4a),x+.2,.85,z);pillar(x,z,.2,1.2)});
const br=[],lit=[];[[-74,29],[104,12]].forEach(([x,z])=>{for(let r=0;r<4;r++)for(let i=0;i<5-r;i++)br.push([x+i*.5+r*.25,.1+r*.2,z+rnd(-.08,.08),rnd(-.1,.1)]);solid(x-.3,x+2.3,z-.4,z+.4,.9)});
many(new THREE.BoxGeometry(.48,.19,.6),M(0xa9492f,{}),br,c=>c.setScalar(rnd(.75,1.15)));
for(let i=0;i<260;i++)lit.push([rnd(-198,198),.09,(i%2?13.9:26)+rnd(-.3,.3),rnd(0,6),rnd(.6,1.6)]);many(new THREE.BoxGeometry(.14,.02,.1),M(0xffffff,{}),lit,c=>c.setHSL(rnd(0,1),.45,.55))}
function blobM0(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4})}
const VEG=[];
{const hit=(x,z)=>z>67||Math.abs(z-20)<8||Math.abs(x-40)<7||Math.abs(z+93)<6||(x>-32&&x<32&&z>-56&&z<14)||(x>-46&&x<0&&z>28&&z<52)||Math.hypot(x+55,z-42)<11||COL.some(b=>x>b.x0-1.2&&x<b.x1+1.2&&z>b.z0-1.2&&z<b.z1+1.2)||FLOORS.some(b=>x>b.x0-1&&x<b.x1+1&&z>b.z0-1&&z<b.z1+1)||BLOCKS.some(([a,b,w,d])=>Math.abs(x-a)<w/2+1&&Math.abs(z-b)<d/2+1);
const d=new THREE.Object3D(),k=new THREE.Color();
const chunk=(g,mat,per,lo,hi)=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x0=-200+i*80,z0=-188+j*64,n=new THREE.InstancedMesh(g.clone(),mat,per);let c=0;for(let q=0;q<per;q++){const x=x0+Math.random()*80,z=z0+Math.random()*64;if(hit(x,z))continue;d.position.set(x,0,z);d.scale.setScalar(rnd(lo,hi));d.rotation.y=rnd(0,6.28);d.updateMatrix();n.setMatrixAt(c,d.matrix);n.setColorAt(c++,k.setHSL(rnd(-.02,.02)+.0,0,rnd(.6,1)))}n.count=c;n.userData={full:c,x:x0+40,z:z0+32};n.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(x0+40,1,z0+32),54);scene.add(n);VEG.push(n)}};
chunk(new THREE.ConeGeometry(.16,.55,3).translate(0,.27,0),M(0x5fa83a,{}),240,.6,1.6);
chunk(new THREE.IcosahedronGeometry(.55,0).scale(1,.75,1).translate(0,.3,0),M(0x2f7d32,{flatShading:true}),34,.5,1.5);
const rock=new THREE.DodecahedronGeometry(.45),p=rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.35*Math.sin(x*9+y*7+z*5);p.setXYZ(i,x*f,y*f*.6,z*f)}rock.computeVertexNormals();
const rm=M(0x8d8a80,{flatShading:true,roughness:.95});chunk(rock,rm,10,.3,.9);
const RK=[];for(let x=-200;x<200;x+=1.9)if(Math.abs(x-30)>8&&Math.abs(x+55)>8)RK.push([x+rnd(-.6,.6),rnd(68.4,69.6)]);inst(rock,rm,RK,.9);
const HL=[];for(let z=-180;z<50;z+=24)HL.push([-219,z],[219,z+9]);for(let x=-200;x<=200;x+=26)HL.push([x,-205]);
inst(new THREE.SphereGeometry(16,14,8).scale(1,.32,1),M(0x4c8a3a,{}),HL,.5);
[['নতুন সিম, ফ্রি ইন্টারনেট!','#d00000',-60,26.6],['ইলিশ মেলা — বেতুয়া ঘাট','#0353a4',-86,13],['চরফ্যাশন মিষ্টি ভান্ডার','#7b2cbf',80,13],['কোচিং ভর্তি চলছে','#007f5f',112,26.6]].forEach(([t,bg,x,z])=>{[-2.6,2.6].forEach(a=>cyl(.07,.07,4.4,grey,x+a,2.2,z));flagCloth(5,1.4,{map:sign(t,bg)},x,3.6,z,scene,1)})}
