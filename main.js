const $=id=>document.getElementById(id);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(ren.domElement);
const cam=new THREE.PerspectiveCamera(65,1,.3,400);
const resize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};['resize','orientationchange','fullscreenchange','webkitfullscreenchange'].forEach(n=>(n[0]=='f'||n[0]=='w'?document:window).addEventListener(n,()=>{resize();setTimeout(resize,300)}));resize();
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function go(){const el=document.documentElement;try{if(!fsEl())await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}
$('play').onclick=()=>{SFX.init();go();$('start').hidden=true;document.body.classList.add('playing')};
$('auto').onclick=go;$('fs').onclick=()=>fsEl()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):go();
addEventListener('touchend',()=>SFX.init());oncontextmenu=e=>e.preventDefault();
const hemi=new THREE.HemisphereLight(0xffffff,0x556644,.8),sun=new THREE.DirectionalLight(0xfff1d6,.8);sun.position.set(30,60,40);scene.add(hemi,sun);
const rain=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:3000},(_,i)=>(Math.random()-.5)*(i%3==1?30:50)),3)),new THREE.PointsMaterial({color:0xbbddff,size:.12}));scene.add(rain);
function setTime(n){const [sky,h,s]={Day:[0x9fd4f5,.8,.8],Sunset:[0xf59a62,.6,.6],Night:[0x0b1430,.3,.15],Rain:[0x7d8a96,.6,.25]}[n];scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,60,220);hemi.intensity=h;sun.intensity=s;sun.color.set(n=='Sunset'?0xff8844:0xfff1d6);rain.visible=n=='Rain';lamp.emissiveIntensity=n=='Night'||n=='Rain'?1:0}
setTime('Day');
const me=human(0x0a7d4f);me.position.set(-10,0,14);
const coins=[[-18,2],[8,2],[8,-35],[30,68],[16,30],[-24,35],[-18,-.5,36],[8,-51]].map(([x,z,y])=>{const c=cyl(.5,.5,.1,gold,x,(y??(z==68?.6:z==2&&x==8?1.2:z==-51?1.5:0))+1,z);c.rotation.x=1.571;return c});
let ride=myRide;const parked=[myRide];
let money=500,hp=100,yaw=0,pitch=.3,mode=0,drive=false,speed=0,vy=0,sprint=false,mx=0,my=0,stepT=0,liftTo=null,last=performance.now();
const keys={};onkeydown=e=>{keys[e.code]=1;if(e.code=='KeyE')action();if(e.code=='Space')jump()};onkeyup=e=>keys[e.code]=0;
addEventListener('pointerdown',()=>SFX.init());
let jid=null;const joy=$('joy'),knob=joy.firstChild;
function stick(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.max(1,Math.hypot(x,y));mx=x/l;my=y/l;knob.style.transform=`translate(${mx*35}px,${my*35}px)`}
joy.onpointerdown=e=>{if(jid!==null)return;jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};joy.onpointermove=e=>{if(e.pointerId==jid)stick(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{jid=null;mx=my=0;knob.style.transform=''};
let look=null;ren.domElement.onpointerdown=e=>{if(look)return;ren.domElement.setPointerCapture(e.pointerId);look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointermove=e=>{if(!look||look[0]!=e.pointerId)return;const k=$('sen').value*.001;yaw-=(e.clientX-look[1])*k;pitch=Math.max(-.3,Math.min(1.2,pitch+(e.clientY-look[2])*k));look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointerup=ren.domElement.onpointercancel=ren.domElement.onlostpointercapture=e=>{if(look&&look[0]==e.pointerId)look=null};
const onTop=()=>me.position.y>30,nearLift=()=>Math.hypot(me.position.x+18,me.position.z+1)<2.2;
function action(){if(liftTo!==null)return;
if(drive){const a=ride.rotation.y,q=ride.position;
for(const [u,f] of [[1.9,0],[-1.9,0],[0,-4.5],[0,4.5],[3,0],[-3,0]]){const x=q.x+Math.cos(a)*u+Math.sin(a)*f,z=q.z-Math.sin(a)*u+Math.cos(a)*f,y=floorAt(x,z,q.y);
if(z<69&&z>-64&&Math.abs(x)<108&&!blocked(x,z,y,.35)&&!blocked((x+q.x)/2,(z+q.z)/2,y,.1)){drive=false;speed=gas=brake=0;ride.driver.visible=false;me.visible=true;me.position.set(x,y,z);vy=0;return}}}
else if(nearLift())liftTo=onTop()?.1:36.2;
else{const v=[...parked,...traffic.map(o=>o.v)].find(v=>v.position.distanceTo(me.position)<4.5);if(!v)return;
const i=traffic.findIndex(o=>o.v===v);if(i>=0){traffic.splice(i,1);parked.push(v)}
ride=v;drive=true;sprint=false;me.visible=false;v.driver.visible=true;yaw=v.rotation.y+Math.PI}}
let grounded=true;function jump(){if(!drive&&grounded)vy=6}
let gas=0,brake=0;
$('b1').onpointerdown=()=>{if(drive)gas=1;else jump()};$('b2').onpointerdown=()=>{if(drive)brake=1;else sprint=true};
$('b1').onpointerup=$('b1').onpointercancel=()=>gas=0;$('b2').onpointerup=$('b2').onpointercancel=()=>{brake=0;sprint=false};
$('b3').onpointerdown=action;$('b4').onpointerdown=()=>SFX.horn();
$('set').onclick=()=>$('menu').hidden=!$('menu').hidden;$('cam').onclick=()=>mode=(mode+1)%4;$('snd').onclick=()=>{SFX.on=!SFX.on;$('snd').textContent=SFX.on?'🔊':'🔇'};
$('q').onchange=e=>{ren.setPixelRatio(Math.min(devicePixelRatio,+e.target.value));resize()};$('vol').oninput=e=>SFX.vol=+e.target.value;$('time').onchange=e=>setTime(e.target.value);
const floorAt=(x,z,y)=>FLOORS.reduce((h,f)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.h<=y+.65?Math.max(h,f.h):h,0);
const blocked=(x,z,y,r)=>COL.some(c=>x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r&&y+.6<c.y1&&y+1.7>c.y0);
function move(o,dx,dz,r){const p=o.position;if(!blocked(p.x+dx,p.z,p.y,r))p.x=Math.max(-108,Math.min(108,p.x+dx));if(!blocked(p.x,p.z+dz,p.y,r))p.z=Math.max(-64,Math.min(78,p.z+dz))}
const mc=$('map').getContext('2d');
function minimap(p){mc.fillStyle='#3f7a2e';mc.fillRect(0,0,120,120);const d=(x,z,w,h,c)=>{mc.fillStyle=c;mc.fillRect(60+x-p.x-w/2,60+z-p.z-h/2,w,h)};d(0,20,220,9,'#555');d(40,0,9,130,'#555');d(0,96,240,50,'#3c8fa8');d(-18,0,9,9,'#fff');d(8,0,17,14,'#1747c4');d(8,-36,40,34,'#8d8');d(-12,37,10,10,'#f80');d(p.x,p.z,5,5,'#f00')}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
const ix=mx+(keys.KeyD||0)-(keys.KeyA||0),iz=my+(keys.KeyS||0)-(keys.KeyW||0);
if(drive){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4;speed+=((g?12:b?-4:0)-speed)*dt*(b?3:1);
ride.rotation.y-=ix*dt*1.8*Math.max(-1,Math.min(1,speed/5));const px=ride.position.x,pz=ride.position.z,dx=Math.sin(ride.rotation.y)*speed*dt,dz=Math.cos(ride.rotation.y)*speed*dt;
move(ride,dx,dz,1.2);if(Math.hypot(ride.position.x-px,ride.position.z-pz)<Math.hypot(dx,dz)*.5)speed*=.8;
if(ride.position.z>69){ride.position.z=69;speed=0}ride.position.y=floorAt(ride.position.x,ride.position.z,ride.position.y);me.position.copy(ride.position);if(look===null)yaw+=Math.atan2(Math.sin(ride.rotation.y+Math.PI-yaw),Math.cos(ride.rotation.y+Math.PI-yaw))*dt*2}
else if(liftTo!==null){const d=liftTo-lift.position.y;lift.position.y+=Math.sign(d)*Math.min(Math.abs(d),7*dt);me.position.set(-18,lift.position.y+.1,-1);if(Math.abs(d)<.01){me.position.z=1.5;liftTo=null}}
else{const l=Math.hypot(ix,iz),v=(sprint||keys.ShiftLeft?8:4)*dt;
if(l>.1){const dx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))/Math.max(1,l),dz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))/Math.max(1,l);move(me,dx*v,dz*v,.3);me.rotation.y=Math.atan2(dx,dz);stepT-=dt;if(stepT<0&&grounded){SFX.step();stepT=sprint?.28:.45}}
if(onTop()){const x=me.position.x+18,z=me.position.z,r=Math.hypot(x,z);if(r>5.1){me.position.x=-18+x*5.1/r;me.position.z=z*5.1/r}}
const f=onTop()?36.2:floorAt(me.position.x,me.position.z,me.position.y);vy-=18*dt;me.position.y+=vy*dt;grounded=me.position.y<=f;if(grounded){me.position.y=f;vy=0}
walk(me,t*(sprint?13:9),l>.1?.7:0)}
traffic.forEach(o=>{const p=o.v.position,ahead=(me.position.x-p.x)*o.dir,near=Math.abs(me.position.z-p.z)<1.8&&me.position.y<1;
if(!(near&&ahead>0&&ahead<6))p.x+=o.dir*o.speed*dt;else if(Math.random()<dt)SFX.horn(.08);
if(near&&!drive&&Math.abs(ahead)<2.5){hp=Math.max(10,hp-15);me.position.z+=me.position.z>p.z?2:-2;SFX.horn()}if(p.x*o.dir>108)p.x=-108*o.dir});
npcs.forEach(n=>{const a=t*.8/n.r+n.p,x=n.x+Math.sin(a)*n.r,z=n.z+Math.cos(a)*n.r*.3;n.h.position.set(x,n.y,z);n.h.rotation.y=Math.atan2(Math.cos(a),-Math.sin(a)*.3);walk(n.h,t*6+n.p,.5)});
coins.forEach(c=>{c.rotation.z+=dt*3;if(c.visible&&c.position.distanceTo(me.position.clone().setY(me.position.y+1))<1.8){c.visible=false;money+=50;SFX.coin();setTimeout(()=>c.visible=true,60000)}});
hp=Math.min(100,hp+dt);ANIM.forEach(f=>f(t));
const p=me.position;
if(rain.visible){rain.position.set(p.x,p.y+10-(t*25)%15,p.z)}
const inside=(Math.abs(p.x-8)<8&&Math.abs(p.z)<7)||(Math.abs(p.x+18)<3&&Math.abs(p.z)<3)||onTop();
let dist=[inside?3.5:6,inside?4.5:12,0,30][mode];me.visible=!drive&&mode!=2;
if(mode==2){cam.position.set(p.x,p.y+(drive?1.8:1.85),p.z);cam.lookAt(p.x-Math.sin(yaw)*5,p.y+1.8-pitch*4+1,p.z-Math.cos(yaw)*5)}
else{const a=mode==3?1.45:inside?.15:pitch;cam.position.set(p.x+Math.sin(yaw)*Math.cos(a)*dist,p.y+1.6+Math.sin(a)*dist,p.z+Math.cos(yaw)*Math.cos(a)*dist);cam.lookAt(p.x,p.y+1.5,p.z)}
const loc=Math.hypot(p.x+18,p.z)<10?'জ্যাকব টাওয়ার':Math.abs(p.x-8)<11&&Math.abs(p.z)<11?'খাসমহল জামে মসজিদ':p.z<-18&&Math.abs(p.x-8)<22?'চরফ্যাশন স্টেডিয়াম':p.z>55?'বেতুয়া লঞ্চ ঘাট':Math.abs(p.x-40)<12?'কলেজ রোড':p.z>28&&p.x<0?'ফ্যাশন স্কয়ার':'সদর রোড';
$('loc').textContent=loc;$('money').textContent='৳ '+money;$('hp').textContent='❤ '+Math.round(hp);
$('b1').textContent=drive?'Gas':'Jump';$('b2').textContent=drive?'Brake':'Sprint';$('b3').textContent=drive?'Exit':nearLift()?'Lift':'Enter';$('b4').hidden=!drive;
SFX.update(drive?Math.abs(speed):0,p.z);minimap(p);ren.render(scene,cam)}
requestAnimationFrame(frame);
