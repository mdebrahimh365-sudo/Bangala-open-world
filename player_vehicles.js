const skin=M(0xb97a50);
function limb(p,m,x,y,len,r){const j=new THREE.Group();j.position.set(x,y,0);p.add(j);ball(r*1.25,m,0,0,0,j);cyl(r,r*.8,len,m,0,-len/2,0,j,8);ball(r,skin,0,-len,0,j);return j}
function human(shirt,panjabi){const g=new THREE.Group(),s=M(shirt),p=M(0x26344d);
cyl(.24,.2,.65,s,0,1.2,0,g,12);ball(.24,s,0,1.5,0,g).scale.y=.5;if(panjabi)cyl(.21,.3,.45,s,0,.73,0,g,12);
ball(.19,skin,0,1.82,0,g);ball(.2,black,0,1.9,-.03,g).scale.y=.6;
g.limbs=[limb(g,p,-.12,.88,.82,.09),limb(g,p,.12,.88,.82,.09),limb(g,s,.31,1.46,.62,.07),limb(g,s,-.31,1.46,.62,.07)];scene.add(g);return g}
function walk(h,t,a){h.limbs.forEach((l,i)=>l.rotation.x=Math.sin(t+(i%2)*Math.PI)*a)}
function vehicle(type,color){const g=new THREE.Group(),m=M(color,{metalness:.4,roughness:.35});scene.add(g);
const bus=type=='bus',bike=type=='bike',L=bus?7:bike?1.8:2.8,W=bus?2.6:bike?.3:1.6;
box(W,bike?.4:.8,L,m,0,.8,0,g);
if(!bike){box(W,.2,L,m,0,bus?3:2.3,0,g);[-1,1].forEach(s=>[-1,1].forEach(e=>box(.1,bus?2:1.3,.1,m,s*(W/2-.05),bus?2:1.65,e*(L/2-.05),g)));if(bus)box(W+.02,.9,L-.6,glass,0,2,0,g)}
(bike?[[0,1],[0,-1]]:[[-1,1],[1,1],[-1,-1],[1,-1]]).forEach(([s,e])=>cyl(.4,.4,.25,black,s*W/2,.4,e*(L/2-.4),g,14).rotation.z=1.571);
const d=human(0x3b6ea5);g.add(d);d.position.set(0,bus?.3:0,bike?-.1:L/2-1);d.scale.setScalar(.9);d.limbs[0].rotation.x=d.limbs[1].rotation.x=-1.4;d.limbs[2].rotation.x=d.limbs[3].rotation.x=-1.1;d.position.y-=.1;
g.driver=d;return g}
const traffic=[['auto',0x138a3e],['cng',0x1f9d55],['bike',0xc0392b],['bus',0xe0a11b],['auto',0x2b59c3],['cng',0x0f7a4a]].map(([t,c],i)=>{const v=vehicle(t,c),dir=i%2?1:-1;v.position.set(-90+i*32,0,20+dir*2.2);v.rotation.y=dir*Math.PI/2;return{v,dir,speed:5+i%3*2}});
const myRide=vehicle('auto',0xd63031);myRide.position.set(-4,0,14);myRide.rotation.y=1.571;myRide.driver.visible=false;
const npcs=[];const cols=[0xffffff,0xd35400,0x8e44ad,0x16a085,0xc0392b,0xf1c40f];
function npc(x,z,r,y,pj,c){const h=human(c??cols[npcs.length%6],pj);npcs.push({h,x,z,r,y,p:npcs.length*1.7})}
for(let i=0;i<6;i++)npc(1+i*3,12+i%2,2,0,true,i%2?0xffffff:0xdfe8d8);
for(let i=0;i<12;i++)npc(-60+i*10,i%2?26:14,4,0);
npc(-19,1.5,1,.1);npc(-15,0,1,36.2);npc(-21,-1,1,36.2);npc(8,-35,7,.1);npc(12,-38,5,.1);npc(30,68,8,.6);
SHOPS.forEach(([x,z])=>{npc(x,z+2.6,0,.15,false);npc(x-1.2,z-4.6,0,0,false);npc(x+.2,z-4.6,0,0,true)});
