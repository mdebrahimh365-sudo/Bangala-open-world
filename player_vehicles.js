const skin=M(0xb97a50);
const MC={},mat=c=>MC[c]||(MC[c]=M(c));
function limb(p,m,x,y,len,r,leg){const j=new THREE.Group(),k=new THREE.Group();j.position.set(x,y,0);p.add(j);cyl(r*1.15,r*.85,len/2,m,0,-len/4,0,j,8);k.position.y=-len/2;j.add(k);cyl(r*.85,r*.65,len/2,leg?m:skin,0,-len/4,0,k,8);
if(leg)box(.15,.11,.3,white,0,-len/2,.06,k);else ball(r*.85,skin,0,-len/2,0,k);j.low=k;return j}
function human(shirt,pj,kind){const g=new THREE.Group(),s=mat(shirt),pants=mat(kind=='uniform'||kind=='police'?0x14213d:kind=='saree'?shirt:0x2b3a55);
cyl(.29,.18,.62,s,0,1.21,0,g,10).scale.z=.65;box(.37,.07,.24,black,0,.9,0,g);cyl(.07,.08,.14,skin,0,1.56,0,g,8);ball(.17,skin,0,1.76,0,g);ball(.18,black,0,1.83,-.035,g).scale.set(1,.72,1.05);
if(pj){cyl(.21,.3,.55,s,0,.68,0,g,10);cyl(.14,.17,.1,white,0,1.96,0,g,10)}
if(kind=='saree'){cyl(.2,.38,.9,s,0,.48,0,g,12);box(.14,.75,.06,gold,.08,1.22,.17,g).rotation.z=.6}
if(kind=='apron')box(.3,.65,.04,white,0,.95,.2,g);
if(kind=='police')cyl(.2,.2,.1,mat(0x10204a),0,1.96,0,g);
if(kind=='player'){box(.27,.06,.04,black,0,1.79,.165,g);[-1,1].forEach(a=>box(.12,.05,.05,white,a*.07,1.5,.14,g).rotation.z=a*.5)}
g.limbs=[limb(g,pants,-.11,.9,.84,.095,1),limb(g,pants,.11,.9,.84,.095,1),limb(g,s,.34,1.45,.64,.07),limb(g,s,-.34,1.45,.64,.07)];scene.add(g);return g}
function walk(h,t,a){h.limbs.forEach((l,i)=>{const v=Math.sin(t+(i%2)*Math.PI)*a;l.rotation.x=v;l.low.rotation.x=i<2?Math.max(0,v)*1.3:-a*.6})}
function vehicle(type,color){const g=new THREE.Group(),m=M(color,{metalness:.4,roughness:.35});scene.add(g);
const bus=type=='bus',bike=type=='bike',L=bus?7:bike?1.8:2.8,W=bus?2.6:bike?.3:1.6;
box(W,bike?.4:.8,L,m,0,.8,0,g);
if(!bike){box(W,.2,L,m,0,bus?3:2.3,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>box(.1,bus?2:1.3,.1,m,s*(W/2-.05),bus?2:1.65,e*(L/2-.05),g)));if(bus)box(W+.02,.9,L-.6,glass,0,2,0,g)}
(bike?[[0,1],[0,-1]]:[[-1,1],[1,1],[-1,-1],[1,-1]]).forEach(([s,e])=>cyl(.4,.4,.25,black,s*W/2,.4,e*(L/2-.4),g,14).rotation.z=1.571);
const d=human(0x3b6ea5);g.add(d);d.position.set(0,bus?.3:0,bike?-.1:L/2-1);d.scale.setScalar(.9);d.limbs[0].rotation.x=d.limbs[1].rotation.x=-1.4;d.limbs[2].rotation.x=d.limbs[3].rotation.x=-1.1;d.limbs[0].low.rotation.x=d.limbs[1].low.rotation.x=1.4;d.limbs[2].low.rotation.x=d.limbs[3].low.rotation.x=-.3;add(new THREE.TorusGeometry(.22,.03,6,12),black,0,1.35,L/2-.5,g);d.position.y-=.1;
g.driver=d;return g}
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
