(()=>{const $=id=>document.getElementById(id);
const I=G.input={x:0,y:0,gas:false,brake:false};
const P=G.player={x:5,z:17,y:0,vy:0,h:Math.PI,car:null,top:false,walk:0};
G.cam={yaw:Math.PI,pitch:.35,idle:9};
G.person=(shirt,lungi)=>{const g=new THREE.Group(),limb=(x,y,w,l,c)=>{const p=new THREE.Group();p.position.set(x,y,0);G.box(p,w,l,w,c,0,-l/2,0);g.add(p);return p;};
G.box(g,.7,.9,.4,shirt,0,1.45,0);G.box(g,.45,.45,.45,0xc68642,0,2.15,0);G.box(g,.5,.18,.5,0x151515,0,2.42,0);
g.limbs=[limb(-.18,1,.28,1,lungi),limb(.18,1,.28,1,lungi),limb(-.48,1.85,.2,.85,0xc68642),limb(.48,1.85,.2,.85,0xc68642)];return g;};
function hold(id,down,up){const b=$(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);b.classList.add('on');down();});
['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,()=>{b.classList.remove('on');up&&up();}));}
function jump(){if(!P.car&&!P.top&&P.y<=0)P.vy=7;}
function enter(){if(P.top)return;if(P.car){const c=P.car;if(Math.abs(c.s)>4)return G.toast('আগে গাড়ি থামান');
for(const side of[1,-1]){const x=c.x+Math.cos(c.h)*side*(c.l*.4+1),z=c.z-Math.sin(c.h)*side*(c.l*.4+1);if(!G.hit(x,z,.5)){P.x=x;P.z=z;P.car=null;c.s=0;return;}}return G.toast('এখানে নামার জায়গা নেই');}
const c=G.cars.find(v=>Math.hypot(v.x-P.x,v.z-P.z)<v.l/2+2.5);if(c){c.path=null;P.car=c;G.cam.yaw=c.h;}else G.toast('কাছে কোনো গাড়ি নেই');}
G.lift=()=>{if(P.car)return;if(P.top){P.top=false;P.x=0;P.z=10;P.y=0;}else if(Math.hypot(P.x,P.z-7)<4){P.top=true;P.x=0;P.z=5.8;P.y=44.3;G.achieve('টাওয়ারের চূড়ায়');}else G.toast('জ্যাকব টাওয়ারের গেটে যান');};
G.initControls=()=>{const st=$('stick'),kn=$('knob');let sid=null;
const move=e=>{if(e.pointerId!==sid)return;const r=st.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}I.x=x;I.y=-y;kn.style.transform=`translate(${x*40}px,${y*40}px)`;};
st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);move(e);});st.addEventListener('pointermove',move);
['pointerup','pointercancel'].forEach(n=>st.addEventListener(n,()=>{sid=null;I.x=I.y=0;kn.style.transform='';}));
const look=$('look');let lid=null,lx,ly;
look.addEventListener('pointerdown',e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;look.setPointerCapture(lid);});
look.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;G.cam.yaw-=(e.clientX-lx)*.006*G.sens;G.cam.pitch=Math.max(-.1,Math.min(1.2,G.cam.pitch+(e.clientY-ly)*.004*G.sens));lx=e.clientX;ly=e.clientY;G.cam.idle=0;});
['pointerup','pointercancel'].forEach(n=>look.addEventListener(n,()=>lid=null));
hold('gas',()=>I.gas=true,()=>I.gas=false);hold('brake',()=>I.brake=true,()=>I.brake=false);
hold('jump',jump);hold('enter',enter);hold('act',G.lift);hold('horn',()=>G.audio.horn(P.car&&P.car.t));
const key=(e,on)=>{const k=e.key.toLowerCase();if(k==='w')I.gas=on,I.y=on?1:0;if(k==='s')I.brake=on,I.y=on?-1:0;if(k==='a')I.x=on?-1:0;if(k==='d')I.x=on?1:0;if(on&&!e.repeat){if(k==='f')enter();if(k==='e')G.lift();if(k===' ')jump();if(k==='h')G.audio.horn()}};
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false);};
let stepT=0;
G.updatePlayer=(dt,mesh)=>{const c=P.car,C=G.cam;C.idle+=dt;let speed=0;
if(c){P.x=c.x;P.z=c.z;P.y=0;if(C.idle>2){const d=Math.atan2(Math.sin(c.h-C.yaw),Math.cos(c.h-C.yaw));C.yaw+=d*dt*3;}}
else{speed=Math.min(1,Math.hypot(I.x,I.y));if(speed>.1){const s=Math.sin(C.yaw),k=Math.cos(C.yaw),dx=s*I.y-k*I.x,dz=k*I.y+s*I.x;P.h=Math.atan2(dx,dz);
const nx=P.x+dx*(G.stamina>10?8:4)*dt,nz=P.z+dz*(G.stamina>10?8:4)*dt;
if(P.top){if(Math.hypot(nx,nz)<6.3&&Math.hypot(nx,nz)>4){P.x=nx;P.z=nz;}}else{if(!G.hit(nx,P.z,.4))P.x=nx;if(!G.hit(P.x,nz,.4))P.z=nz;}
stepT+=dt*speed;if(stepT>.32&&P.y<=0){stepT=0;G.audio.step(P.x,P.z);}P.walk+=dt*10*speed;}
if(!P.top){P.vy-=20*dt;P.y=Math.max(0,P.y+P.vy*dt);if(!P.y)P.vy=0;}}
mesh.visible=!c;mesh.position.set(P.x,P.y,P.z);mesh.rotation.y=P.h;
const sw=speed>.1?Math.sin(P.walk)*.7:0;mesh.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3)?sw:-sw);};})();
