const CP={};function carPaint(c){if(!CP[c]){CP[c]=new THREE.MeshPhysicalMaterial({color:c,metalness:.65,roughness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35});if(CP[c].color.convertSRGBToLinear)CP[c].color.convertSRGBToLinear()}return CP[c]}
let skin;
const HM=[],human3=(color,n,o)=>{const m=new THREE.MeshPhysicalMaterial({color,metalness:0,envMapIntensity:.3,normalMap:n,...o});if(m.color&&m.color.convertSRGBToLinear)m.color.convertSRGBToLinear();m.n=n;HM.push(m);return m};
const SKINS=[0xb97a50,0xa96d45,0xc68b62,0x9a603c].map(c=>human3(c,TEX.skinN,{roughness:.64,clearcoat:.08,clearcoatRoughness:.72,envMapIntensity:.42})),hairM=human3(0x17100c,TEX.hairN,{roughness:.42}),iris=human3(0x2a1608,null,{roughness:.04,envMapIntensity:1}),shadeM=human3(0x07090c,null,{roughness:.08,metalness:.6,clearcoat:1,envMapIntensity:1.2});
const MC={},cloth=(c,map)=>human3(c,c==0x3d5a80||c==0x333a45?TEX.denimN:TEX.weaveN,{roughness:.92,...(map&&{map})}),mat=c=>c.isTexture?c.cm||(c.cm=cloth(0xffffff,c)):MC[c]||(MC[c]=cloth(c));
const GC={},sph=r=>GC[r]||(GC[r]=new THREE.SphereGeometry(r,14,10));
const lathe=a=>new THREE.LatheGeometry(a.map(([x,y])=>new THREE.Vector2(x,y)),14);
const TORSO=lathe([[.001,0],[.17,0],[.15,.17],[.19,.33],[.26,.5],[.24,.58],[.09,.65],[.001,.66]]),TUNIC=lathe([[.001,0],[.26,0],[.2,.3],[.16,.45],[.19,.6],[.001,.62]]),SKIRT=lathe([[.001,0],[.34,0],[.24,.4],[.16,.95],[.001,.96]]);
const CAP=new THREE.SphereGeometry(.172,16,8,0,6.3,0,1.75);
const blob=(r,m,x,y,z,p,a,b,c)=>{const o=add(sph(r),m,x,y,z,p);o.scale.set(a,b,c);return o};
function limb(p,m,x,y,r,leg){const j=new THREE.Group(),k=new THREE.Group(),L=leg?.43:.32;j.position.set(x,y,0);p.add(j);ball(r*1.12,m,0,0,0,j);cyl(r*1.1,r*.8,L,m,0,-L/2,0,j,10);k.position.y=-L;j.add(k);const lm=leg?m:skin;ball(r*.82,lm,0,0,0,k);cyl(r*.88,r*.55,L,lm,0,-L/2,0,k,10);
if(leg){blob(.08,white,0,-L+.02,.06,k,1,.75,1.9);box(.15,.04,.31,black,0,-L-.02,.06,k)}else{blob(.052,skin,0,-L-.04,0,k,.75,1.25,.6);ball(.022,skin,0,-L-.02,.04,k)}j.low=k;j.rotation.order='ZXY';return j}
function createHuman(shirt,pj,kind){const g=new THREE.Group(),n=Object.keys(MC).length+scene.children.length,s=mat(kind=='player'?TEX.hawaii:shirt),woman=kind=='saree',pants=mat(kind=='uniform'||kind=='police'?0x14213d:woman?shirt:kind=='player'?0x3d5a80:0x333a45),body=new THREE.Group(),head=new THREE.Group(),d=new THREE.Group();skin=SKINS[n%4];
g.add(body);add(TORSO,s,0,.9,0,body).scale.z=.66;blob(.165,pants,0,.9,0,body,1.05,.75,.72);box(.34,.055,.235,black,0,.95,0,body);box(.07,.05,.02,gold,0,.95,.125,body);
cyl(.062,.085,.16,skin,0,1.58,0,body,10);head.position.y=1.76;body.add(head);head.add(d);
blob(.155,skin,0,0,0,head,.93,1.13,.98);blob(.09,skin,0,-.085,.045,head,1.1,.75,1);
[-1,1].forEach(a=>{blob(.035,skin,a*.148,0,0,d,.5,1.1,.8);blob(.022,white,a*.052,.022,.138,d,1.3,.8,.5);ball(.009,iris,a*.052,.022,.152,d);box(.06,.012,.02,black,a*.053,.058,.145,d)});
box(.028,.07,.04,skin,0,-.012,.155,d).rotation.x=-.3;
box(.062,.016,.012,mat(0x8a3b36),0,-.075,.14,d);
/* subtle anatomical face details: ears, eyelids, brows and cheek structure */
[-1,1].forEach(a=>{
  blob(.028,skin,a*.158,-.012,.002,d,.72,1.25,.75);
  box(.062,.012,.012,hairM,a*.052,.067,.143,d).rotation.z=a*-.10;
  blob(.038,skin,a*.092,-.035,.105,d,1.15,.62,.45);
  blob(.012,white,a*.052,.022,.157,d,1.1,.72,.35);
});
blob(.018,skin,0,-.055,.158,d,.8,.7,.55);
box(.044,.009,.008,mat(0x713b35),0,-.084,.151,d);
if(kind=='player'){const S=g.shades=new THREE.Group();head.add(S);[-1,1].forEach(a=>box(.082,.048,.02,shadeM,a*.055,.024,.165,S));box(.04,.01,.01,black,0,.038,.17,S)}
if(pj){cyl(.135,.155,.09,white,0,.14,-.01,head,14);add(TUNIC,s,0,.42,0,body).scale.z=.7}
else if(kind=='police'){cyl(.17,.155,.09,mat(0x10204a),0,.14,0,head,14);box(.2,.02,.11,black,0,.1,.15,head);ball(.025,gold,0,.14,.17,head);ball(.03,gold,-.12,1.37,.17,body)}
else{add(CAP,hairM,0,.012,-.012,head).rotation.x=-.35;const h=n%3;if(woman){blob(.1,hairM,0,-.02,-.17,head,1,1,.9);blob(.13,hairM,0,-.06,-.07,head,1.25,1.3,.7)}else if(h==1)blob(.1,hairM,.05,.14,.02,head,1.3,.55,1.3);else if(h==2)[-1,0,1].forEach(a=>ball(.06,hairM,a*.075,.14,.06-Math.abs(a)*.03,head))}
if(woman){if(n%2){add(SKIRT,s,0,.08,0,body).scale.z=.75;box(.13,.85,.05,gold,.05,1.2,.17,body).rotation.z=.62}else{add(TUNIC,s,0,.5,0,body).scale.z=.7;box(.4,.09,.05,gold,0,1.43,.16,body).rotation.z=-.15}}
else{[-1,1].forEach(a=>box(.1,.045,.03,kind=='player'?white:s,a*.06,1.53,.11,body).rotation.z=a*.55);if(kind=='player')blob(.05,skin,0,1.47,.13,body,.7,1.5,.4);for(let i=0;i<3;i++)ball(.012,white,0,1.36-i*.11,.165-i*.022,body);if(kind=='uniform')box(.045,.3,.02,mat(0x9b1b30),0,1.33,.17,body)}
if(kind=='apron')box(.3,.62,.03,white,0,.93,.18,body);
g.limbs=[limb(g,pants,-.105,.9,.093,1),limb(g,pants,.105,.9,.093,1),limb(body,s,.295,1.42,.066),limb(body,s,-.295,1.42,.066)];g.limbs[2].rotation.z=.08;g.limbs[3].rotation.z=-.08;
g.body=body;g.detail=d;scene.add(g);return g}
const human=(...a)=>{const h=createHuman(...a),b=h.body,t=b.children[0];t.scale.x*=1.14;t.scale.z=.76;
h.limbs.forEach(l=>l.traverse(m=>{if(m.isMesh){m.scale.x*=1.22;m.scale.z*=1.22}}));b.children.forEach(m=>{if(m.isMesh&&Math.abs(m.position.y-1.58)<.01)m.scale.set(1.25,1,1.25)});
[-1,1].forEach(s=>ball(.095,t.material,s*.21,1.41,0,b).scale.set(1.15,.85,.95));return h};
function walk(h,t,a){h.limbs.forEach((l,i)=>{const v=Math.sin(t+(i%2)*Math.PI)*a;l.rotation.x=v;l.low.rotation.x=i<2?Math.max(0,v)*1.5+Math.max(0,Math.cos(t+(i%2)*Math.PI))*a*.4:-.2-a*.8});h.body.rotation.y=Math.sin(t)*a*.18;h.body.rotation.z=Math.sin(t)*a*.05;h.detail.rotation.y=Math.sin(t*.5)*a*.025;const drop=Math.min(...[0,1].map(i=>{const L=h.limbs[i],v=L.rotation.x;return .9-.43*Math.cos(v)-.47*Math.cos(v+L.low.rotation.x)}));h.limbs[0].position.y=h.limbs[1].position.y=.9-drop;h.body.position.y=-drop;h.body.scale.z=a?1:1+Math.sin(performance.now()/550+h.position.x)*.018}
// two-bone IK: s=1 arm, s=-1 leg
function reach(j,a,b,dx,dy,dz,s){const r=Math.hypot(dx,dy),D=Math.min(a+b-.001,Math.max(Math.abs(a-b)+.001,Math.hypot(r,dz))),al=Math.acos((a*a+D*D-b*b)/(2*a*D)),be=Math.PI-Math.acos((a*a+b*b-D*D)/(2*a*b));j.rotation.x=Math.atan2(-dz,r)+s*al;j.rotation.z=Math.atan2(dx,-dy);j.low.rotation.x=-s*be}
function seat(g,d,x,hip,z,s,hx,hy,hz,fy,fz){g.add(d);const y=hip-.9*s;d.position.set(x,y,z);d.scale.setScalar(s);d.grip={x,hx,hy,hz,fy,fz};
d.limbs.forEach((j,i)=>{const leg=i<2,side=(leg?i:i==2)?1:-1,tx=side*(leg?.2:hx),ty=leg?fy:hy,tz=leg?fz:hz;reach(j,leg?.43:.32,leg?.47:.36,tx/s-j.position.x,(ty-y)/s-j.position.y,(tz-z)/s,leg?-1:1)});
cyl(.03,.03,hx*2+.12,black,x,hy,hz,g,8).rotation.z=1.571;cyl(.03,.03,.34,black,x,hy-.17,hz,g,8);box(.62,.05,.22,black,x,fy-.03,fz,g);box(.46,.1,.42,black,x,hip-.13,z-.04,g)}
const VEHS=[],blobT=tex((g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');g.clearRect(0,0,w,w);g.fillStyle=r;g.fillRect(0,0,w,w)},1,64,64),blobM=new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
function vwheel(g,x,z){const w=new THREE.Group();w.position.set(x,.4,z);g.add(w);cyl(.4,.4,.25,black,0,0,0,w,14).rotation.z=1.571;box(.27,.5,.08,grey,0,0,0,w);box(.27,.08,.5,grey,0,0,0,w);(g.wheels=g.wheels||[]).push(w)}
function rig(g){const body=new THREE.Group();g.children.filter(c=>!g.wheels.includes(c)).forEach(c=>body.add(c));g.add(body);g.body=body;const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()),p=new THREE.Mesh(new THREE.PlaneGeometry(s.x+.7,s.z+.5).rotateX(-Math.PI/2),blobM);p.position.y=.07;g.add(p);VEHS.push(g);return g}
function vehicle(type,color){const g=new THREE.Group(),m=carPaint(color);scene.add(g);
if(type=='micro'||type=='car'){const c=type=='car',L=c?3.6:4.2;box(1.8,c?.55:.8,L,m,0,.75,0,g);box(1.7,c?.55:1,c?1.7:3.2,glass,0,c?1.3:1.65,-.3,g);box(1.72,.1,c?1.4:3.3,m,0,c?1.6:2.2,-.3,g);
if(c)box(1.7,.08,.4,black,0,1.2,-1.65,g);else box(1.82,.2,L,gold,0,.85,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>vwheel(g,s*.9,e*(L/2-.6))));
const d=human(0x3b6ea5);c?seat(g,d,.35,1,0,.62,.2,1.12,.32,.8,.35):seat(g,d,.35,1.3,.9,.72,.2,1.45,1.25,1.1,1.3);g.driver=d;g.kind=type;bake(g);return rig(g)}
const bus=type=='bus',bike=type=='bike',L=bus?7:bike?1.8:2.8,W=bus?2.6:bike?.3:1.6;
box(W,bike?.4:.8,L,m,0,.8,0,g);
if(!bike){box(W,.2,L,m,0,bus?3:2.3,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>box(.1,bus?2:1.3,.1,m,s*(W/2-.05),bus?2:1.65,e*(L/2-.05),g)));if(bus)box(W+.02,.9,L-.6,glass,0,2,0,g)}
(bike?[[0,1],[0,-1]]:[[-1,1],[1,1],[-1,-1],[1,-1]]).forEach(([s,e])=>vwheel(g,s*W/2,e*(L/2-.4)));
const d=human(0x3b6ea5);if(bike)seat(g,d,0,1.1,-.25,.9,.28,1.3,.2,.5,.1);else if(bus)seat(g,d,-.6,1.45,2.4,.9,.25,1.7,2.85,1.24,2.9);else seat(g,d,0,1.36,L/2-1,.9,.25,1.62,L/2-.55,1.24,L/2-.45);
g.driver=d;g.kind=type;bake(g);return rig(g)}
const traffic=[['auto',0x138a3e],['cng',0x1f9d55],['bike',0xc0392b],['bus',0xe0a11b],['auto',0x2b59c3],['cng',0x0f7a4a]].map(([t,c],i)=>{const v=vehicle(t,c),dir=i%2?1:-1;v.position.set(-90+i*32,0,20+dir*2.2);v.rotation.y=dir*Math.PI/2;return{v,dir,speed:5+i%3*2}});
const myRide=vehicle('auto',0xd63031);myRide.position.set(-4,0,14);myRide.rotation.y=1.571;myRide.driver.visible=false;
const npcs=[];const cols=[0xffffff,0xd35400,0x8e44ad,0x16a085,0xc0392b,0xf1c40f,0x2c3e70,0x7f8c5a,0xe58fa8,0x6d4c41,0x1abcde];
function npc(x,z,r,y,pj,c){const kind=r==0&&y==.15?'apron':!pj&&x>45&&z<-15?'uniform':!pj&&npcs.length%3==1?'saree':'';const h=human(kind=='uniform'?0xffffff:c??cols[npcs.length%cols.length],pj,kind);npcs.push({h,x,z,r,y,p:npcs.length*1.7})}
for(let i=0;i<6;i++)npc(1+i*3,12+i%2,2,0,true,i%2?0xffffff:0xdfe8d8);
for(let i=0;i<12;i++)npc(-60+i*10,i%2?26:14,4,0);
npc(-19,1.5,1,.1);npc(-21,1.5,.8,36.2);npc(-20,-1,.8,36.2);npc(8,-35,7,.1);npc(12,-38,5,.1);npc(30,68,8,.6);
SHOPS.forEach(([x,z])=>{npc(x,z+2.6,0,.15,false);npc(x-1.2,z-4.6,0,0,false);npc(x+.2,z-4.6,0,0,true)});
for(let i=0;i<5;i++)npc(58+i*6,-22,2,0);[[-45,10],[-30,35],[-40,33],[6,-74],[60,-60],[20,66],[-90,-40],[-60,-106],[112,25]].forEach(([x,z])=>npc(x,z,2,0));
const extra=[-6,4,14].map(x=>{const b=vehicle('bus',0xd35400);b.position.set(x,0,-78);b.driver.visible=false;return b});

const crew=(c,x,y,z,ry,sit)=>{const h=human(c,false,'');LN.add(h);h.position.set(x,y-(sit?.4:0),z);h.rotation.y=ry;if(sit)h.limbs.forEach((l,i)=>{l.rotation.x=i<2?-1.5:-.4;l.low.rotation.x=i<2?1.5:-.6});return h};
const sitters=[[-2.2,1.5],[-1.4,3.1],[1.5,3.1],[2.2,4.7],[-1.8,6.3],[1.8,7.9]].map(([x,z],i)=>crew(cols[i%6],x,1.2,z,0,true));
const walkers=[-3.4,3.4].map(x=>crew(0x16a085,x,1.2,0,0));crew(0xd35400,0,4.2,9.7,3.14);
const captain=crew(0xf5f5f5,0,7.2,8.3,0);cyl(.17,.18,.11,M(0x10204a),0,1.94,0,captain);box(.22,.03,.14,black,0,1.89,.17,captain);
