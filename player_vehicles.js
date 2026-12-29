const CP={};function carPaint(c){if(!CP[c]){CP[c]=new THREE.MeshPhysicalMaterial({color:c,metalness:.65,roughness:.3,clearcoat:1,clearcoatRoughness:.08});if(CP[c].color.convertSRGBToLinear)CP[c].color.convertSRGBToLinear()}return CP[c]}
const skin=M(0xb97a50);
const MC={},mat=c=>c.isTexture?M(0xffffff,{map:c}):MC[c]||(MC[c]=M(c));
const GC={},sph=r=>GC[r]||(GC[r]=new THREE.SphereGeometry(r,14,10));
const lathe=a=>new THREE.LatheGeometry(a.map(([x,y])=>new THREE.Vector2(x,y)),14);
const TORSO=lathe([[.001,0],[.17,0],[.15,.17],[.19,.33],[.26,.5],[.24,.58],[.09,.65],[.001,.66]]),TUNIC=lathe([[.001,0],[.26,0],[.2,.3],[.16,.45],[.19,.6],[.001,.62]]),SKIRT=lathe([[.001,0],[.34,0],[.24,.4],[.16,.95],[.001,.96]]);
const CAP=new THREE.SphereGeometry(.172,16,8,0,6.3,0,1.75);
const blob=(r,m,x,y,z,p,a,b,c)=>{const o=add(sph(r),m,x,y,z,p);o.scale.set(a,b,c);return o};
function limb(p,m,x,y,r,leg){const j=new THREE.Group(),k=new THREE.Group(),L=leg?.43:.32;j.position.set(x,y,0);p.add(j);ball(r*1.12,m,0,0,0,j);cyl(r*1.1,r*.8,L,m,0,-L/2,0,j,10);k.position.y=-L;j.add(k);const lm=leg?m:skin;ball(r*.82,lm,0,0,0,k);cyl(r*.88,r*.55,L,lm,0,-L/2,0,k,10);
if(leg){blob(.08,white,0,-L+.01,.06,k,1,.75,1.9);box(.15,.04,.31,black,0,-L-.04,.06,k)}else{blob(.052,skin,0,-L-.04,0,k,.75,1.25,.6);ball(.022,skin,0,-L-.02,.04,k)}j.low=k;return j}
function createHuman(shirt,pj,kind){const g=new THREE.Group(),n=Object.keys(MC).length+scene.children.length,s=mat(kind=='player'?TEX.hawaii:shirt),woman=kind=='saree',pants=mat(kind=='uniform'||kind=='police'?0x14213d:woman?shirt:kind=='player'?0x3d5a80:0x333a45),body=new THREE.Group(),head=new THREE.Group(),d=new THREE.Group();
g.add(body);add(TORSO,s,0,.9,0,body).scale.z=.66;blob(.165,pants,0,.9,0,body,1.05,.75,.72);box(.34,.055,.235,black,0,.95,0,body);box(.07,.05,.02,gold,0,.95,.125,body);
cyl(.062,.085,.16,skin,0,1.58,0,body,10);head.position.y=1.76;body.add(head);head.add(d);
blob(.155,skin,0,0,0,head,.93,1.13,.98);blob(.09,skin,0,-.085,.045,head,1.1,.75,1);
[-1,1].forEach(a=>{blob(.035,skin,a*.148,0,0,d,.5,1.1,.8);blob(.022,white,a*.052,.022,.138,d,1.3,.8,.5);ball(.009,black,a*.052,.022,.152,d);box(.06,.012,.02,black,a*.053,.058,.145,d)});
box(.028,.07,.04,skin,0,-.012,.155,d).rotation.x=-.3;box(.06,.014,.012,mat(0x8a3b36),0,-.075,.14,d);
if(kind=='player'){const S=g.shades=new THREE.Group();head.add(S);[-1,1].forEach(a=>box(.082,.048,.02,black,a*.055,.024,.165,S));box(.04,.01,.01,black,0,.038,.17,S)}
if(pj){cyl(.135,.155,.09,white,0,.14,-.01,head,14);add(TUNIC,s,0,.42,0,body).scale.z=.7}
else if(kind=='police'){cyl(.17,.155,.09,mat(0x10204a),0,.14,0,head,14);box(.2,.02,.11,black,0,.1,.15,head);ball(.025,gold,0,.14,.17,head);ball(.03,gold,-.12,1.37,.17,body)}
else{add(CAP,black,0,.012,-.012,head).rotation.x=-.35;const h=n%3;if(woman){blob(.1,black,0,-.02,-.17,head,1,1,.9);blob(.13,black,0,-.06,-.07,head,1.25,1.3,.7)}else if(h==1)blob(.1,black,.05,.14,.02,head,1.3,.55,1.3);else if(h==2)[-1,0,1].forEach(a=>ball(.06,black,a*.075,.14,.06-Math.abs(a)*.03,head))}
if(woman){if(n%2){add(SKIRT,s,0,.08,0,body).scale.z=.75;box(.13,.85,.05,gold,.05,1.2,.17,body).rotation.z=.62}else{add(TUNIC,s,0,.5,0,body).scale.z=.7;box(.4,.09,.05,gold,0,1.43,.16,body).rotation.z=-.15}}
else{[-1,1].forEach(a=>box(.1,.045,.03,kind=='player'?white:s,a*.06,1.53,.11,body).rotation.z=a*.55);if(kind=='player')blob(.05,skin,0,1.47,.13,body,.7,1.5,.4);for(let i=0;i<3;i++)ball(.012,white,0,1.36-i*.11,.165-i*.022,body);if(kind=='uniform')box(.045,.3,.02,mat(0x9b1b30),0,1.33,.17,body)}
if(kind=='apron')box(.3,.62,.03,white,0,.93,.18,body);
g.limbs=[limb(g,pants,-.105,.9,.093,1),limb(g,pants,.105,.9,.093,1),limb(body,s,.295,1.42,.066),limb(body,s,-.295,1.42,.066)];g.limbs[2].rotation.z=.08;g.limbs[3].rotation.z=-.08;
g.body=body;g.detail=d;scene.add(g);return g}
const human=createHuman;
function walk(h,t,a){h.limbs.forEach((l,i)=>{const v=Math.sin(t+(i%2)*Math.PI)*a;l.rotation.x=v;l.low.rotation.x=i<2?Math.max(0,v)*1.5+Math.max(0,Math.cos(t+(i%2)*Math.PI))*a*.4:-.2-a*.8});h.body.rotation.y=Math.sin(t)*a*.18;h.body.rotation.z=Math.sin(t)*a*.05;h.body.position.y=Math.abs(Math.cos(t))*a*.05}
function vehicle(type,color){const g=new THREE.Group(),m=carPaint(color);scene.add(g);
if(type=='micro'||type=='car'){const c=type=='car',L=c?3.6:4.2;box(1.8,c?.55:.8,L,m,0,.75,0,g);box(1.7,c?.55:1,c?1.7:3.2,glass,0,c?1.3:1.65,-.3,g);box(1.72,.1,c?1.4:3.3,m,0,c?1.6:2.2,-.3,g);
if(c)box(1.7,.08,.4,black,0,1.2,-1.65,g);else box(1.82,.2,L,gold,0,.85,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>cyl(.4,.4,.25,black,s*.9,.4,e*(L/2-.6),g,14).rotation.z=1.571));
const d=human(0x3b6ea5);g.add(d);d.position.set(.35,-.05,c?0:.9);d.scale.setScalar(.72);[0,1].forEach(i=>{d.limbs[i].rotation.x=-1.5;d.limbs[i].low.rotation.x=1.4});g.driver=d;g.kind=type;bake(g);return g}
const bus=type=='bus',bike=type=='bike',L=bus?7:bike?1.8:2.8,W=bus?2.6:bike?.3:1.6;
box(W,bike?.4:.8,L,m,0,.8,0,g);
if(!bike){box(W,.2,L,m,0,bus?3:2.3,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>box(.1,bus?2:1.3,.1,m,s*(W/2-.05),bus?2:1.65,e*(L/2-.05),g)));if(bus)box(W+.02,.9,L-.6,glass,0,2,0,g)}
(bike?[[0,1],[0,-1]]:[[-1,1],[1,1],[-1,-1],[1,-1]]).forEach(([s,e])=>cyl(.4,.4,.25,black,s*W/2,.4,e*(L/2-.4),g,14).rotation.z=1.571);
const d=human(0x3b6ea5);g.add(d);d.position.set(0,bus?.3:0,bike?-.1:L/2-1);d.scale.setScalar(.9);d.limbs[0].rotation.x=d.limbs[1].rotation.x=-1.4;d.limbs[2].rotation.x=d.limbs[3].rotation.x=-1.1;d.limbs[0].low.rotation.x=d.limbs[1].low.rotation.x=1.4;d.limbs[2].low.rotation.x=d.limbs[3].low.rotation.x=-.3;add(new THREE.TorusGeometry(.22,.03,6,12),black,0,1.35,L/2-.5,g);d.position.y-=.1;
g.driver=d;g.kind=type;bake(g);return g}
const traffic=[['auto',0x138a3e],['cng',0x1f9d55],['bike',0xc0392b],['bus',0xe0a11b],['auto',0x2b59c3],['cng',0x0f7a4a]].map(([t,c],i)=>{const v=vehicle(t,c),dir=i%2?1:-1;v.position.set(-90+i*32,0,20+dir*2.2);v.rotation.y=dir*Math.PI/2;return{v,dir,speed:5+i%3*2}});
const myRide=vehicle('auto',0xd63031);myRide.position.set(-4,0,14);myRide.rotation.y=1.571;myRide.driver.visible=false;
const npcs=[];const cols=[0xffffff,0xd35400,0x8e44ad,0x16a085,0xc0392b,0xf1c40f];
function npc(x,z,r,y,pj,c){const kind=r==0&&y==.15?'apron':!pj&&x>45&&z<-15?'uniform':!pj&&npcs.length%3==1?'saree':'';const h=human(kind=='uniform'?0xffffff:c??cols[npcs.length%6],pj,kind);npcs.push({h,x,z,r,y,p:npcs.length*1.7})}
for(let i=0;i<6;i++)npc(1+i*3,12+i%2,2,0,true,i%2?0xffffff:0xdfe8d8);
for(let i=0;i<12;i++)npc(-60+i*10,i%2?26:14,4,0);
npc(-19,1.5,1,.1);npc(-21,1.5,.8,36.2);npc(-20,-1,.8,36.2);npc(8,-35,7,.1);npc(12,-38,5,.1);npc(30,68,8,.6);
SHOPS.forEach(([x,z])=>{npc(x,z+2.6,0,.15,false);npc(x-1.2,z-4.6,0,0,false);npc(x+.2,z-4.6,0,0,true)});
for(let i=0;i<5;i++)npc(58+i*6,-22,2,0);[[-45,10],[-30,35],[-40,33],[6,-74],[60,-60],[20,66],[-90,-40],[-60,-106],[112,25]].forEach(([x,z])=>npc(x,z,2,0));
const extra=[-6,4,14].map(x=>{const b=vehicle('bus',0xd35400);b.position.set(x,0,-78);b.driver.visible=false;return b});
