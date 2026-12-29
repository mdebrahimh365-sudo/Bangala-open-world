const $=id=>document.getElementById(id);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false,powerPreference:'default'});const setPR=ren.setPixelRatio.bind(ren);ren.setPixelRatio=v=>{v=Math.min(v,devicePixelRatio||1,1.75);if(Math.abs(v-ren.getPixelRatio())>.01)setPR(v)};ren.outputEncoding=THREE.sRGBEncoding;TEXS.forEach(t=>{t.anisotropy=ren.capabilities?ren.capabilities.getMaxAnisotropy():4;t.needsUpdate=true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.domElement.id='gl';document.body.prepend(ren.domElement);ren.setSize(window.innerWidth,window.innerHeight);
ren.domElement.addEventListener('webglcontextlost',()=>showError('WebGL context lost: ফোনের GPU মেমরি শেষ'));
const cam=new THREE.PerspectiveCamera(65,1,.3,240);
let vw=0,vh=0,dirty=0;const screenW=()=>Math.round(window.visualViewport?visualViewport.width:innerWidth),screenH=()=>Math.round(window.visualViewport?visualViewport.height:innerHeight);
const resize=()=>{dirty=1;vw=screenW();vh=screenH();const st=document.documentElement.style;st.setProperty('--vw',vw+'px');st.setProperty('--vh',vh+'px');ren.setSize(vw,vh);cam.aspect=vw/vh;cam.updateProjectionMatrix()};['resize','orientationchange','fullscreenchange','webkitfullscreenchange'].forEach(n=>(n[0]=='f'||n[0]=='w'?document:window).addEventListener(n,()=>{resize();setTimeout(resize,300)}));resize();
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function go(){const el=document.documentElement;try{if(!fsEl())await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}
$('play').onclick=()=>{SFX.init();go();$('start').hidden=true;document.body.classList.add('playing')};
$('auto').onclick=go;$('fs').onclick=()=>fsEl()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):go();
addEventListener('touchend',()=>SFX.init());oncontextmenu=e=>e.preventDefault();
const hemi=new THREE.HemisphereLight(0xffffff,0x556644,.8),sun=new THREE.DirectionalLight(0xfff1d6,.8);sun.position.set(30,60,40);scene.add(hemi,sun);
const drops=[];for(let i=0;i<1800;i++){const x=Math.random()*50-25,y=Math.random()*20-10,z=Math.random()*50-25;drops.push(x,y,z,x+.05,y-.7,z)}
const rain=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(drops,3)),new THREE.LineBasicMaterial({color:0xbbd4ee,transparent:true,opacity:.55}));scene.add(rain);
function setTime(n){const [sky,h,s]={Day:[0x7fc8ff,.75,1.3],Sunset:[0xff8fa3,.6,1],Night:[0x1b1248,.35,.2],Rain:[0x7d8a96,.65,.35]}[n];scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,60,220);hemi.intensity=h;sun.intensity=s;sun.color.set(n=='Sunset'?0xff8844:0xfff1d6);rain.visible=n=='Rain';NEON.forEach(m=>m.emissiveIntensity=n=='Night'?1.1:n=='Sunset'?.6:0);lamp.emissiveIntensity=n=='Night'||n=='Rain'?1:0}
setTime('Day');
const me=human(0x0a9d8f,false,'player');me.rotation.order='YXZ';me.position.set(-10,0,14);me.rotation.y=Math.PI;
const coins=[[-18,2],[8,2],[8,-35],[30,68],[16,30],[-24,35],[-18,-.5,36],[8,-51]].map(([x,z,y])=>{const c=cyl(.5,.5,.1,gold,x,(y??(z==68?.6:z==2&&x==8?1.2:z==-51?1.5:0))+1,z);c.rotation.x=1.571;return c});
let ride=myRide;const parked=[myRide,...extra];
let money=500,hp=100,yaw=0,pitch=.38,mode=0,drive=false,speed=0,vy=0,sprint=false,mx=0,my=0,stepT=0,liftTo=null,last=performance.now();
const keys={};onkeydown=e=>{keys[e.code]=1;if(e.code=='KeyE')action();if(e.code=='Space')jump()};onkeyup=e=>keys[e.code]=0;
addEventListener('pointerdown',()=>SFX.init());
let jid=null;const joy=$('joy'),knob=joy.firstChild;
function stick(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.max(1,Math.hypot(x,y));mx=x/l;my=y/l;knob.style.transform=`translate(${mx*35}px,${my*35}px)`}
joy.onpointerdown=e=>{if(jid!==null)return;jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};joy.onpointermove=e=>{if(e.pointerId==jid)stick(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{jid=null;mx=my=0;knob.style.transform=''};
let look=null;ren.domElement.onpointerdown=e=>{if(look)return;ren.domElement.setPointerCapture(e.pointerId);look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointermove=e=>{if(!look||look[0]!=e.pointerId)return;const k=$('sen').value*.001;yaw-=(e.clientX-look[1])*k;pitch=Math.max(-.3,Math.min(1.2,pitch+(e.clientY-look[2])*k));look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointerup=ren.domElement.onpointercancel=ren.domElement.onlostpointercapture=e=>{if(look&&look[0]==e.pointerId)look=null};
const nearLift=()=>Math.hypot(me.position.x+18,me.position.z+2.6)<1.8;
function action(){if(CS||liftTo!==null)return;if(v19Act())return;if(extraAct())return;if(boatAct())return;if(onRide)return rideOff();if(fish)return reel();if(nearHome())return home();if(!drive&&!onRide&&nearWater()&&!nearRide())return cast();if(nearATM())return atm();const near=!drive&&nearRide();if(near)return rideOn(near);
if(drive){const a=ride.rotation.y,q=ride.position;
for(const [u,f] of [[1.9,0],[-1.9,0],[0,-4.5],[0,4.5],[3,0],[-3,0]]){const x=q.x+Math.cos(a)*u+Math.sin(a)*f,z=q.z-Math.sin(a)*u+Math.cos(a)*f,y=floorAt(x,z,q.y);
if(z<69&&z>-175&&Math.abs(x)<200&&!blocked(x,z,y,.35)&&!blocked((x+q.x)/2,(z+q.z)/2,y,.1)){drive=false;speed=gas=brake=0;SFX.door();ride.driver.visible=false;me.visible=true;me.position.set(x,y,z);vy=0;return}}}
else if(nearLift()){lift.position.y=me.position.y;closeAll(),$('floors').hidden=false}
else{const v=[...parked,...traffic.map(o=>o.v)].find(v=>v.position.distanceTo(me.position)<4.5);if(!v)return;
const i=traffic.findIndex(o=>o.v===v);if(i>=0){traffic.splice(i,1);parked.push(v)}
ride=v;drive=true;SFX.door();say(me,'ride');sprint=false;me.visible=false;v.driver.visible=true;yaw=v.rotation.y+Math.PI}}
let grounded=true;function jump(){if(!drive&&!onRide&&grounded){vy=6;SFX.jump()}}
let gas=0,brake=0;
$('b1').onpointerdown=()=>{if(drive||BT.helm)gas=1;else if(swimSpot())dive();else if(!BT.on&&!swim)jump()};$('b2').onpointerdown=()=>{if(drive||BT.helm)brake=1;else sprint=true};
$('b1').onpointerup=$('b1').onpointercancel=()=>gas=0;$('b2').onpointerup=$('b2').onpointercancel=()=>{brake=0;sprint=false};
$('b3').onpointerdown=action;$('b4').onpointerdown=()=>BT.helm?SFX.launchHorn():SFX.horn(.25,ride.kind);
$('set').onclick=()=>{const o=$('menu').hidden;closeAll();$('menu').hidden=!o};$('cam').onclick=()=>mode=(mode+1)%4;$('snd').onclick=()=>{SFX.on=!SFX.on;$('snd').textContent=SFX.on?'🔊':'🔇';SFX.init();if(SFX.on)SFX.coin()};
$('q').onchange=e=>{gfx=e.target.value;scale=1;applyGfx()};$('vol').oninput=e=>SFX.vol=+e.target.value;$('time').onchange=e=>{setTime(e.target.value);applyGfx()};
const floorAt=(x,z,y)=>FLOORS.reduce((h,f)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.h<=y+.65?Math.max(h,f.h):h,0);
const blocked=(x,z,y,r)=>COL.some(c=>x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r&&y+.6<c.y1&&y+1.7>c.y0);
function move(o,dx,dz,r){const p=o.position;if(!blocked(p.x+dx,p.z,p.y,r))p.x=Math.max(-200,Math.min(200,p.x+dx));if(!blocked(p.x,p.z+dz,p.y,r))p.z=Math.max(-175,Math.min(186,p.z+dz))}
const mc=$('map').getContext('2d'),md=Math.min(devicePixelRatio||1,3);$('map').width=$('map').height=120*md;mc.scale(md,md);
function minimap(p){const s=.9;mc.setTransform(md,0,0,md,0,0);mc.fillStyle='#4c8c38';mc.fillRect(0,0,120,120);
const X=x=>60+(x-p.x)*s,Z=z=>60+(z-p.z)*s,d=(x,z,w,h,c)=>{mc.fillStyle=c;mc.fillRect(X(x-w/2),Z(z-h/2),w*s,h*s)};
d(0,115,440,90,'#2f86c8');d(35,172.5,50,25,'#e3c887');d(30,74,3,8,'#8a6a44');d(30,156,3,8,'#8a6a44');
BLOCKS.forEach(b=>d(...b));d(0,20,400,10,'#333');d(40,-52,10,235,'#333');d(0,20,400,.8,'#ffd23f');
d(8,-35,34,21,'#9be15d');d(10,-3,30,20,'#1747c4');d(-18,0,10,10,'#fff');d(63,21,9,7,'#e67e22');d(30,68,14,5,'#bbb');d(LN.position.x,LN.position.z,20,8,'#e33');
mc.font='11px sans-serif';mc.textAlign='center';mc.textBaseline='middle';[['🗼',-18,0],['🕌',10,-3],['⚽',8,-35],['🛒',63,21],['⚓',30,68],['🏝',35,172]].forEach(([t,x,z])=>mc.fillText(t,X(x),Z(z)));
if(way){const c=v=>Math.max(10,Math.min(110,v));mc.fillStyle='#ff0';mc.beginPath();mc.arc(c(X(way[0])),c(Z(way[1])),4,0,7);mc.fill()}
mc.save();mc.translate(60,60);mc.rotate(-(drive?ride:me).rotation.y);mc.fillStyle='#ff1744';mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.beginPath();mc.moveTo(0,9);mc.lineTo(-6,-6);mc.lineTo(0,-3);mc.lineTo(6,-6);mc.closePath();mc.fill();mc.stroke();mc.restore()}
function loop(now){requestAnimationFrame(loop);if(saver&&now-drawn<31)return;drawn=now;try{perf(now);if(screenW()!=vw||screenH()!=vh)resize();frame(now)}catch(e){showError(e)}}
function frame(now){let dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;if(paused){if(dirty){dirty=0;ren.render(scene,cam)}return}if(CS){mx=my=gas=brake=0;sprint=false;for(const c in keys)keys[c]=0;if(CS.slow)dt*=.3}if(freeze>0){freeze-=dt;return}
const ix=mx+(keys.KeyD||0)-(keys.KeyA||0),iz=my+(keys.KeyS||0)-(keys.KeyW||0);
if(onRide){}else if(drive){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4;speed+=((g?(ride.top||12)*(1+(tune.e||0)*.15):b?-4:0)-speed)*dt*(b?3:1);
ride.rotation.y-=ix*dt*1.8*Math.max(-1,Math.min(1,speed/5));const px=ride.position.x,pz=ride.position.z,dx=Math.sin(ride.rotation.y)*speed*dt,dz=Math.cos(ride.rotation.y)*speed*dt;
move(ride,dx,dz,1.2);if(Math.hypot(ride.position.x-px,ride.position.z-pz)<Math.hypot(dx,dz)*.5)speed*=.8;
if(ride.position.z>69){ride.position.z=69;speed=0}ride.position.y=floorAt(ride.position.x,ride.position.z,ride.position.y);me.position.copy(ride.position);if(look===null)yaw+=Math.atan2(Math.sin(ride.rotation.y+Math.PI-yaw),Math.cos(ride.rotation.y+Math.PI-yaw))*dt*2}
else if(swim){swimStep(dt,ix,iz,t)}
else if(BT.on){boatStep(dt,ix,iz,t)}
else if(liftTo!==null){const d=liftTo-lift.position.y;lift.position.y+=Math.sign(d)*Math.min(Math.abs(d),7*dt);me.position.set(-18,lift.position.y,-2.6);if(Math.abs(d)<.01){me.position.set(-18,liftTo,-.5);liftTo=null;vy=0}}
else{const l=Math.hypot(ix,iz),v=(sprint||keys.ShiftLeft?8:4)*dt*(boost>0?1.5:1);
if(l>.1){const dx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))/Math.max(1,l),dz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))/Math.max(1,l);move(me,dx*v,dz*v,.3);me.rotation.y=Math.atan2(dx,dz);const ph=Math.floor(t*(sprint?13:9)/Math.PI+.5);if(ph!==stepT&&grounded){stepT=ph;const q=me.position;SFX.step(q.y>.1||Math.abs(q.z-20)<6.5||Math.abs(q.x-40)<5.5||Math.abs(q.x+90)<5||Math.abs(q.z+100)<5)}}
const f=floorAt(me.position.x,me.position.z,me.position.y);vy-=18*dt;me.position.y+=vy*dt;grounded=me.position.y<=f;if(grounded){me.position.y=f;vy=0}
walk(me,t*(sprint?13:9),l>.1?.7:0);if(!grounded){me.limbs[0].rotation.x=-.7;me.limbs[0].low.rotation.x=1.2;me.limbs[1].low.rotation.x=.6}
if(punchT>0){punchT-=dt;const L=me.limbs,e=Math.sin((1-Math.max(0,punchT)/.36)*2.7);if(kick){L[1].rotation.x=-1.65*e;L[1].low.rotation.x=1.2*(1-e);me.body.rotation.y=.35*e;L[2].rotation.x=.6*e;L[3].rotation.x=-.9*e}else{me.body.rotation.y=-.65*e;L[2].rotation.x=-1.6*e;L[2].low.rotation.x=-1.5*(1-e);L[3].rotation.x=-.6*e;L[3].low.rotation.x=-1.8*e;L[1].rotation.x=.35*e}}me.rotation.x=sprint&&l>.1?.18:0}
traffic.forEach(o=>{const p=o.v.position,ahead=(me.position.x-p.x)*o.dir,near=Math.abs(me.position.z-p.z)<1.8&&me.position.y<1;
if(!(near&&ahead>0&&ahead<6))p.x+=o.dir*o.speed*dt;else if(Math.random()<dt)SFX.horn(.08);
if(near&&!drive&&!CS&&Math.abs(ahead)<2.5){hp=Math.max(0,hp-25);juice(.4,40);freeze=.06;me.position.z+=me.position.z>p.z?2:-2;SFX.horn()}if(p.x*o.dir>195)p.x=-195*o.dir});
combat(dt,t);
coins.forEach(c=>{c.rotation.z+=dt*3;if(c.visible&&c.position.distanceTo(me.position.clone().setY(me.position.y+1))<1.8){c.visible=false;gain(50,10);stats.coins++;SFX.coin();setTimeout(()=>c.visible=true,60000)}});
hp=Math.min(100,hp+dt);ANIM.forEach(f=>f(t));if(onRide)onRide.f(dt,t);
const p=me.position;
if(rain.visible){rain.position.set(p.x,p.y+10-(t*25)%15,p.z)}
const inside=(p.x>-5&&p.x<25&&p.z>-13&&p.z<7)||(Math.abs(p.x+18)<6&&p.z>-4&&p.z<3)||(p.x>27&&p.x<35&&p.z>-12&&p.z<0);
let dist=[inside?3.5:7.5,inside?4.5:13,0,30][mode];if(photo)dist=4.5;me.visible=!drive&&mode!=2;
if(mode==2){cam.position.set(p.x,p.y+(drive?1.8:1.85),p.z);cam.lookAt(p.x-Math.sin(yaw)*5,p.y+1.8-pitch*4+1,p.z-Math.cos(yaw)*5)}
else{const a=mode==3?1.45:inside?.15:pitch;cam.position.set(p.x+Math.sin(yaw)*Math.cos(a)*dist,p.y+1.6+Math.sin(a)*dist,p.z+Math.cos(yaw)*Math.cos(a)*dist);cam.lookAt(p.x,p.y+1.2,p.z)}
const loc=Math.hypot(p.x+18,p.z)<10?'জ্যাকব টাওয়ার':p.x>-7&&p.x<27&&p.z>-15&&p.z<12?'খাসমহল জামে মসজিদ':p.z<-18&&Math.abs(p.x-8)<22?'চরফ্যাশন স্টেডিয়াম':p.z>55?'বেতুয়া লঞ্চ ঘাট':Math.abs(p.x-40)<12?'কলেজ রোড':p.z>28&&p.x<0?'ফ্যাশন স্কয়ার':'সদর রোড';
$('loc').textContent=(PINS.find(q=>Math.hypot(q[1]-p.x,q[2]-p.z)<14)||[loc])[0];$('money').textContent='৳ '+Math.floor(money);$('hp').textContent='❤ '+Math.round(hp);fuelTick(dt);
$('b1').textContent=drive?'Gas':'Jump';$('b2').textContent=drive?'Brake':'Sprint';$('b3').textContent=fish?(fish.bite>0?'টানুন!':'অপেক্ষা…'):onRide?'নামুন':nearHome()?'ঘর':nearATM()?'ATM':!drive&&fish?(fish.bite>0?'টানুন!':'অপেক্ষা…'):nearRide()?'চড়ুন':drive?'Exit':nearLift()?'Lift':nearWater()?'মাছ ধরুন':'Enter';$('b4').hidden=!drive;$('b5').hidden=drive;
SFX.update(drive?Math.abs(speed):0,p.z,{kind:drive?ride.kind:'',weather:$('time').value,wanted});gameTick(dt,t);v19Tick(dt,t);minimap(p);sun.position.set(p.x+22,p.y+38,p.z+26);sun.target.position.copy(p);draw(dt);talk(dt)}

// shadows and tone
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,far:160});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun.target);
const shade=o=>o.traverse(c=>{if(c.isMesh){c.castShadow=!c.material.transparent;c.receiveShadow=true}});shade(scene);
// combat and police
let kick=false,paused=false,way=null,punchT=0,wanted=0,cool=0,crashT=0;const cops=[],sparks=[];
function toast(s){$('toast').textContent=s;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').textContent='',1500)}
function crime(){wanted=Math.min(3,wanted+1);cool=20;copTalk=0}
$('b5').onpointerdown=()=>{if(drive||punchT>0)return;punchT=.36;kick=!kick;SFX.whoosh();const p=me.position,fx=Math.sin(me.rotation.y),fz=Math.cos(me.rotation.y);
const n=[...npcs,...cops.filter(c=>!c.van)].find(n=>{const q=n.h.position,x=q.x-p.x,z=q.z-p.z;return !(n.down>0)&&Math.abs(q.y-p.y)<1&&Math.hypot(x,z)<2.2&&x*fx+z*fz>0});if(!n)return;
n.down=2.5;n.flee=4;SFX.hit();juice(.3,40);freeze=.07;const th=n===thief;if(!th)crime();say(me,'punch');say(n.h,cops.includes(n)?'police':'hit',cops.includes(n)?.7:1.3);const c=th?0:20+Math.floor(Math.random()*31);money+=c;SFX.coin();toast(th?'ব্যাগ উদ্ধার!':'+৳'+c);
const q=n.h.position;if(!blocked(q.x+fx,q.z+fz,q.y,.3)){q.x+=fx;q.z+=fz;n.x+=fx;n.z+=fz}
for(let i=0;i<8;i++){const m=ball(.07,gold,q.x,q.y+1.5,q.z);sparks.push({m,v:new THREE.Vector3(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(5),t:.35})}};
function combat(dt,t){const p=me.position;
npcs.forEach(n=>{const q=n.h.position;if(n.down>0){n.down-=dt;n.h.rotation.x=-1.5;q.y=n.y+.25;return}n.h.rotation.x=0;
if(n.flee>0){n.flee-=dt;const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||1,dx=x/l*4*dt,dz=z/l*4*dt;if(!blocked(q.x+dx,q.z+dz,q.y,.3)){q.x+=dx;q.z+=dz;n.x+=dx;n.z+=dz}q.y=n.y;n.h.rotation.y=Math.atan2(x,z);walk(n.h,t*13,.8);return}
const a=n.r?t*.8/n.r+n.p:0;q.set(n.x+Math.sin(a)*n.r,n.y,n.z+Math.cos(a)*n.r*.3);n.h.visible=q.distanceTo(p)<npcFar;n.h.detail.visible=q.distanceTo(p)<14;n.h.rotation.y=n.r?Math.atan2(Math.cos(a),-Math.sin(a)*.3):(n.y?Math.PI:n.p);walk(n.h,t*6+n.p,n.r?.5:0)});
crashT-=dt;if(drive&&crashT<0&&Math.abs(speed)>3&&[...parked,...traffic.map(o=>o.v)].some(v=>v!==ride&&v.position.distanceTo(ride.position)<2.6)){if(Math.abs(speed)>8)freeze=.08;speed*=-.3;crashT=2;ride.dmg=(ride.dmg||0)+1;SFX.hit();juice(.5,40);crime()}
const need=wanted+(wanted>1?1:0);
while(cops.length<need){const van=cops.length==2||(wanted>1&&!cops.some(c=>c.van)),h=van?vehicle('cng',0x1b2a6b):human(0x1d3461,false,'police');if(van){box(.5,.25,.3,red,-.3,2.5,0,h);box(.5,.25,.3,blue,.3,2.5,0,h)}shade(h);h.position.set(Math.max(-195,Math.min(195,p.x+(p.x>0?-1:1)*(28+cops.length*4))),0,p.z);cops.push({h,van})}
while(cops.length>need)scene.remove(cops.pop().h);
let near=99;cops.forEach(c=>{const q=c.h.position,x=p.x-q.x,z=p.z-q.z,l=Math.hypot(x,z)||1;near=Math.min(near,l);
if(c.down>0){c.down-=dt;c.h.rotation.x=-1.5;return}c.h.rotation.x=0;c.h.rotation.y=Math.atan2(x,z);const reach=c.van?2.6:1.2;
if(l>reach){const v=(c.van?8:4.5)*dt;move(c.h,x/l*v,z/l*v,c.van?1.2:.3);q.y=floorAt(q.x,q.z,q.y);if(!c.van)walk(c.h,t*12,.8)}else if(!CS&&Math.abs(p.y-q.y)<1.5)hp-=12*dt});
if(wanted){cool-=dt*(near>25?3:1);if(cool<=0){wanted--;cool=15;if(!wanted)say(me,'free')}if(hp<=20&&!CS)downCut('BUSTED — গ্রেপ্তার! থানায় জরিমানা ৳১০০',-68,11,()=>{hp=100;money=Math.max(0,money-100);wanted=0})}
$('star').textContent=wanted?'★'.repeat(wanted)+'☆'.repeat(3-wanted):'';
for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t-=dt;s.m.position.addScaledVector(s.v,dt);if(s.t<0){scene.remove(s.m);sparks.splice(i,1)}}
if(way&&Math.hypot(way[0]-p.x,way[1]-p.z)<4){way=null;toast('পৌঁছে গেছেন')}}
// full map
const PINS=[['জ্যাকব টাওয়ার',-18,8],['খাসমহল জামে মসজিদ',10,13],['চরফ্যাশন স্টেডিয়াম',8,-16],['ফ্যাশন স্কয়ার',-12,29],['বেতুয়া লঞ্চ ঘাট',30,67],['কলেজ',49,-22],['হাসপাতাল',72,-63],['বাস টার্মিনাল',6,-70],['টাউন হল',-45,8],['শেখ রাসেল পার্ক',-30,33],['জিন্নাহগড় রোড',-90,-50],['শশীভূষণ রোড',100,-100],['ফুয়েল স্টেশন',-31,-72],['থানা',-68,11],['বাজার',63,21]];
const big=$('big'),bc=big.firstChild,g=bc.getContext('2d');let sc=1;
function drawMap(){const W=vw,H=vh;bc.width=W*md;bc.height=H*md;g.setTransform(md,0,0,md,0,0);sc=Math.min(W/410,H/380);
const R=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(W/2+(x-w/2)*sc,H/2+(z-d/2-5)*sc,w*sc,d*sc)},T=(s,x,z)=>{g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.font='700 11px "Hind Siliguri"';g.textAlign='center';const a=W/2+x*sc,b=H/2+(z-5)*sc-7;g.strokeText(s,a,b);g.fillText(s,a,b)};
R(0,5,W/sc,H/sc,'#3f7a2e');R(0,125,440,110,'#3c8fa8');R(35,172.5,50,25,'#d8c08a');R(30,156,3,8,'#8a6a44');R(30,74,3,8,'#8a6a44');for(let z=84;z<148;z+=7)R(30,z,1,3.5,'#fff');R(LN.position.x,LN.position.z,18,7,'#e33');R(0,20,400,9,'#555');R(40,-52,9,235,'#555');BLOCKS.forEach(b=>R(...b));R(-18,0,12,6,'#eee');R(10,-3,30,20,'#1747c4');R(8,-36,40,34,'#8d8');R(-12,37,12,10,'#f80');SHOPS.forEach(([x,z])=>R(x,z,8,7,'#c96'));
[...parked,...traffic.map(o=>o.v)].forEach(v=>R(v.position.x,v.position.z,2.5,2.5,'#ff0'));cops.forEach(c=>R(c.h.position.x,c.h.position.z,3,3,'#00f'));
PINS.forEach(([n,x,z])=>{R(x,z,3,3,'#e22');T(n,x,z)});if(way){R(way[0],way[1],4,4,'#ff0');T('GPS',way[0],way[1])}
g.save();g.translate(W/2+me.position.x*sc,H/2+(me.position.z-5)*sc);g.rotate(-(drive?ride:me).rotation.y);g.fillStyle='#f00';g.beginPath();g.moveTo(0,12);g.lineTo(-7,-8);g.lineTo(7,-8);g.fill();g.restore()}
const closeMap=()=>{big.hidden=true;paused=false};
$('map').onpointerdown=()=>{closeAll();paused=true;big.hidden=false;mx=my=gas=brake=0;sprint=false;SFX.update(0,0);drawMap()};$('x').onclick=closeMap;
bc.onpointerdown=e=>{let x=(e.clientX-vw/2)/sc,z=(e.clientY-vh/2)/sc+5;const pin=PINS.find(q=>Math.hypot(q[1]-x,q[2]-z)<9);if(pin)[,x,z]=pin;way=[x,z];$('ft').hidden=false;drawMap()};
$('ft').onclick=()=>{if(wanted||onRide)return toast('এখন যাওয়া যাবে না');const [x,z]=way;if(Math.abs(x)>195||z<-170||z>69||blocked(x,z,floorAt(x,z,1),1))return toast('এখানে যাওয়া যাবে না');if(drive)action();if(drive)return;me.position.set(x,floorAt(x,z,1),z);way=null;$('ft').hidden=true;closeMap()};
addEventListener('resize',()=>{if(paused)drawMap()});

// Bengali dialogue
const LINES={police:['দাঁড়াও! পালাচ্ছো কোথায়?','এই ছেলে, হাত তোলো!','তুমি এখন পুলিশের নজরে আছো!'],hit:['এই! মারছো কেন?','পুলিশ! পুলিশ! বাঁচাও!','বেয়াদব! দেখে হাঁটতে পারো না?'],car:['হর্ন বাজাও, দেখে চালাও!','রাস্তায় চোখ নেই নাকি?'],punch:['সর সামনে থেকে!','ভালো হয়ে যাও!'],ride:['চলো, ঘুরে আসি চরফ্যাশন!'],free:['যাক, বেঁচে গেলাম!'],tea:['আসুন ভাই, চা-সিঙ্গারা খাবেন?'],shop:['কী লাগবে বলুন?'],bye:['ধন্যবাদ, আবার আসবেন!']};
const bubbles=new Map(),bv=new THREE.Vector3();let clock=0,inShop=-1,copTalk=0,carTalk=0;
function say(h,key,pitch=1){const old=bubbles.get(h);if(old&&clock-old.at<3)return;if(old)old.el.remove();const l=LINES[key],text=l[Math.random()*l.length|0],el=document.createElement('div');el.className='bubble';el.textContent=text;document.body.append(el);bubbles.set(h,{el,at:clock});SFX.say(text,pitch)}
function carShout(range){const q=(drive?ride:me).position,n=npcs.find(n=>n.h.position.distanceTo(q)<range);if(n&&clock>carTalk){say(n.h,'car',1.3);carTalk=clock+4}}
function talk(dt){clock+=dt;
bubbles.forEach((b,h)=>{if(clock-b.at>3){b.el.remove();bubbles.delete(h);return}bv.copy(h===me?me.position:h.position);bv.y+=2.4;bv.project(cam);b.el.style.display=bv.z<1?'':'none';b.el.style.left=(bv.x+1)*vw/2+'px';b.el.style.top=(1-bv.y)*vh/2+'px'});
copTalk-=dt;if(wanted&&copTalk<0){const c=cops.find(c=>c.h.position.distanceTo(me.position)<45);if(c){say(c.h,'police',.7);copTalk=6}}
if(drive&&Math.abs(speed)>3)carShout(3.5);
const i=drive?-1:SHOPS.findIndex(([x,z])=>Math.abs(me.position.x-x)<4&&Math.abs(me.position.z-z)<3.5);
if(i!==inShop){const [x,z]=SHOPS[i<0?inShop:i],k=npcs.find(n=>Math.hypot(n.x-x,n.z-z-2.6)<1);if(k)say(k.h,i<0?'bye':i==0||i==3?'tea':'shop',1.15);inShop=i}}
$('b4').addEventListener('pointerdown',()=>carShout(12));
$('play').addEventListener('click',()=>{try{if('speechSynthesis' in window)speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}});
$('voice').onclick=()=>{SFX.voice=!SFX.voice;$('voice').textContent='🗣️ কথা: '+(SFX.voice?'চালু':'বন্ধ');try{if(!SFX.voice&&'speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}};
// floor selector and fuel
function goFloor(k){liftTo=LV[k];$('floors').hidden=true;liftCut()}
['G',2,4,6,8,10,12,14,'Top','✕'].forEach((n,k)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>k<9?goFloor(k):$('floors').hidden=true;$('floors').append(b)});
let fuel=100;function fuelTick(dt){if(!drive)return;fuel=Math.max(0,fuel-Math.abs(speed)*dt*.1);if(!fuel)speed=Math.max(-3,Math.min(3,speed));
if(Math.hypot(ride.position.x+31,ride.position.z+79)<8&&Math.abs(speed)<1&&fuel<100&&money>0){fuel=Math.min(100,fuel+25*dt);money=Math.max(0,money-10*dt)}$('hp').textContent+=' ⛽'+Math.round(fuel)}
// v10: rides
let onRide=null;
const sit=()=>{me.limbs.forEach((l,i)=>{l.rotation.x=i<2?-1.5:-.5;l.low.rotation.x=i<2?1.5:-.5});me.body.rotation.y=0;me.rotation.x=0};
box(1.4,.2,1.4,red,-44,2.9,30);[-.6,.6].forEach(d=>cyl(.08,.08,3,grey,-44+d,1.5,29.4));box(5.5,.12,1,blue,-40.9,1.65,30).rotation.z=-.51;
const merry=new THREE.Group();merry.position.set(-18,0,47);scene.add(merry);cyl(2.6,2.6,.3,red,0,.25,0,merry);cyl(.15,.15,3,gold,0,1.7,0,merry);add(new THREE.ConeGeometry(2.8,1,12),blue,0,3.6,0,merry);
for(let i=0;i<4;i++){const x=Math.cos(i*1.57)*1.8,z=Math.sin(i*1.57)*1.8;cyl(.05,.05,2.6,grey,x,1.6,z,merry);ball(.35,white,x,.8,z,merry)}
ANIM.push(t=>merry.rotation.y=t*1.2);
function boat(x,z){const g=new THREE.Group();g.position.set(x,.35,z);scene.add(g);ball(1,M(0x70431f),0,0,0,g).scale.set(.85,.4,2);box(1.3,.1,.4,gold,0,.35,0,g);return g}
const sail=(b,ex,ok)=>({x:ex[0],z:ex[2],ex,f(dt){const go=(keys.KeyW||0)-(keys.KeyS||0)-my;b.rotation.y-=(mx+(keys.KeyD||0)-(keys.KeyA||0))*dt*1.5;
const x=b.position.x+Math.sin(b.rotation.y)*go*5*dt,z=b.position.z+Math.cos(b.rotation.y)*go*5*dt;if(ok(x,z)){b.position.x=x;b.position.z=z}me.position.set(b.position.x,.2,b.position.z);me.rotation.y=b.rotation.y;sit()}});
const RIDES=[{x:-35,z:43,ex:[-35,0,43],start(){this.c=cabs.reduce((a,c)=>c.position.y<a.position.y?c:a);this.t=this.n=0},f(dt){const q=this.c.position;me.position.set(q.x,q.y-.4,q.z);sit();this.t+=dt;if(this.t>.45){this.t=0;SFX.tone([523,659,784,1047][this.n++%4],.35,.09)}}},
{x:-24,z:41,ex:[-24,0,43],start(){this.a=.3;this.v=0},f(dt){this.v+=(-6*Math.sin(this.a)-(my*1.8*Math.sign(this.v||1))-this.v*.08)*dt;this.a=Math.max(-1.2,Math.min(1.2,this.a+this.v*dt));swing.rotation.x=this.a;me.position.set(-24,3.1-3*Math.cos(this.a)-.6,40-3*Math.sin(this.a));me.rotation.y=0;sit()}},
{x:-44,z:28,ex:[-37,0,30],start(){this.t=0},f(dt){const t=this.t+=dt;if(t<1.5){me.position.set(-44,t*2,29);me.rotation.y=0;walk(me,t*9,.6)}else if(t<2.8){const k=(t-1.5)/1.3;me.position.set(-43.3+k*k*4.8,3-k*k*2.7,30);me.rotation.y=1.57;sit()}else rideOff()}},
{x:-18,z:50,ex:[-18,0,50.5],f(dt,t){me.position.set(-18+1.8*Math.cos(t*1.2),.35,47-1.8*Math.sin(t*1.2));me.rotation.y=t*1.2+3.14;sit()}},
sail(boat(-55,45),[-55,0,51],(x,z)=>Math.hypot(x+55,z-42)<6.5),sail(boat(34,76),[31,.6,73],(x,z)=>z>74&&z<115&&Math.abs(x)<200)];
const nearRide=()=>me.position.y<1.5&&RIDES.find(r=>Math.hypot(r.x-me.position.x,r.z-me.position.z)<3.5);
function rideOn(r){if(wanted)return toast('আগে পুলিশ থেকে পালান');onRide=r;vy=0;if(r.start)r.start();SFX.door()}
function rideOff(){me.position.set(...onRide.ex);me.rotation.x=0;onRide=null;SFX.door()}
// save and levels
const KEY='charfasson_v10';let S0={};try{S0=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
for(const k of ['own','wear','badges','stats'])if(S0[k]&&typeof S0[k]!='object')delete S0[k];for(const k of ['money','xp'])if(!Number.isFinite(S0[k]))delete S0[k];
if(S0.money!=null)money=S0.money;let xp=S0.xp||0,day=S0.day;const own=S0.own||{hawaii:1},wear=S0.wear||{o:'hawaii',s:true},badges=S0.badges||{};
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:18,money:Math.floor(money),xp,day,own,wear,badges,stats}))}catch(e){}}
setInterval(save,3000);addEventListener('pagehide',save);
const lv=()=>1+Math.floor(xp/200);
function gain(m,x){const L=lv();money+=m;xp+=x;if(m)float('+৳'+m+'!');if(x)float('+'+x+' XP');if(lv()>L){float('🎉 LEVEL UP! '+lv());juice(.2,80)}save()}
// phone, shop, style
function closePop(){$('phone').hidden=true;paused=false}
function closeAll(){$('phone').hidden=$('menu').hidden=$('floors').hidden=big.hidden=true;paused=false}
function pop(title,items){closeAll();const el=$('phone');el.textContent='';const h=document.createElement('b');h.textContent=title;el.append(h);
[['✕']].concat(items).forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{closePop();if(f)f()};el.append(b)});el.children[1].className='cx';el.prepend(el.children[1]);el.hidden=false;el.scrollTop=0;paused=true;mx=my=gas=brake=0;sprint=false;SFX.update(0,0)}
function buy(id,price){if(own[id])return true;if(money<price){toast('টাকা কম!');return false}money-=price;own[id]=1;save();return true}
const tag=(id,name,price)=>name+(own[id]?' ✓':' ৳'+price),spawned={};
const CARS=[['vip','VIP ইজিবাইক',800,'auto',0x8e24aa,15],['sport','150cc স্পোর্টস বাইক',2000,'bike',0xff1744,22],['turbo','টার্বো CNG',1500,'cng',0x00c853,18],['police','পুলিশ কার',5000,'cng',0x10204a,20],['micro','লাল-হলুদ মাইক্রোবাস',3000,'micro',0xd32f2f,17],['car','টার্বো স্পোর্টস কার',8000,'car',0xff6f00,26]];
function spawnCar([id,,price,type,col,top]){if(drive||onRide)return toast('আগে নামুন');const p=me.position,s=[[3,0],[-3,0],[0,3],[0,-3]].map(([a,b])=>[p.x+a,p.z+b]).find(([x,z])=>p.y<.4&&z<69&&!blocked(x,z,0,1.2));
if(!s)return toast('খোলা জায়গায় যান');const fresh=!own[id];if(!buy(id,price))return;let v=spawned[id];if(!v){v=spawned[id]=vehicle(type,col);v.top=top;v.driver.visible=false;shade(v);parked.push(v)}v.position.set(s[0],0,s[1]);if(fresh)showCut(v)}
const OUTFITS=[['hawaii','হাওয়াইয়ান শার্ট',0],['tshirt','টি-শার্ট',300,0x2980b9],['punjabi','পাঞ্জাবি',600,0xf4f1e8],['jacket','জ্যাকেট',1000,0x1c1c24]];
const hawaiiMat=me.body.children[0].material;let shirtMat=hawaiiMat;
const tunic=add(TUNIC,hawaiiMat,0,.42,0,me.body);tunic.scale.z=.7;const zip=box(.02,.5,.02,gold,0,1.25,.18,me.body);
function dress(){const o=OUTFITS.find(o=>o[0]==wear.o)||OUTFITS[0],next=o[3]?mat(o[3]):hawaiiMat;me.traverse(c=>{if(c.material===shirtMat)c.material=next});shirtMat=next;tunic.visible=o[0]=='punjabi';zip.visible=o[0]=='jacket';me.shades.visible=wear.s;shade(me);save()}
dress();
function style(){pop('👕 স্টাইল',OUTFITS.map(([id,n,p])=>[tag(id,n,p),()=>{if(buy(id,p)){wear.o=id;dress()}}]).concat([[tag('shades','সানগ্লাস',200),()=>{if(buy('shades',200)){wear.s=!wear.s;dress()}}]]))}
// missions
let job=null;const pick=a=>a[Math.random()*a.length|0];
const beacon=add(new THREE.CylinderGeometry(1.5,1.5,18,16,1,true),new THREE.MeshBasicMaterial({color:0xffe000,transparent:true,opacity:.35,depthWrite:false,side:2}),0,9,0);beacon.visible=false;
const fare=createHuman(0xf1c40f,false,'');fare.visible=false;shade(fare);
function mark(){const [x,z]=job.pts[job.i];way=[x,z];beacon.position.set(x,(job.pts[job.i][2]||0)+9,z);beacon.visible=true;fare.visible=!!job.fare&&!job.i;fare.position.set(x+1.2,0,z)}
function startJob(name,pts,time,pay,foot=0,extra){job={name,pts,time,pay,foot,i:0,...extra};mark();toast(name+' শুরু!')}
function endJob(){job=way=null;beacon.visible=fare.visible=false;$('job').textContent=''}
const TOUR=[['টাওয়ার টপ ডেক',-18,0,8,36],['খাসমহল মসজিদ',10,-3,12,0],['স্টেডিয়াম',8,-35,12,0],['প্রশান্তি পার্ক',14,66,8,0],['লঞ্চ ঘাট',30,68,5,0]];
$('ph').onclick=()=>pop(`📱 লেভেল ${lv()} · ৳${Math.floor(money)}`,[
['🚕 যাত্রী ৳১৫০-৩০০',()=>startJob('যাত্রী',[pick([[-12,29],[49,-22],[63,21]]),pick([[30,63],[6,-70]])],70,150+Math.random()*150|0,0,{fare:1})],
['🍛 ফুড ডেলিভারি ৳২০০+',()=>startJob('ফুড',[[16,23],pick([[-45,10],[65,-63],[-12,29],[49,-22]])],60,200,1,{bonus:2})],
['🏁 রেস ৳৫০০',()=>startJob('রেস',[[40,0],[40,-60],[40,-96],[40,-30],[40,18],[44,48],[30,63]],50,500)],
['🗺️ ভ্রমণ '+TOUR.filter(s=>badges[s[0]]).length+'/5',()=>toast('বাকি: '+(TOUR.filter(s=>!badges[s[0]]).map(s=>s[0]).join(', ')||'নেই 🏅'))],
['🚗 শো-রুম',()=>pop('🚗 শো-রুম',CARS.map(c=>[tag(c[0],c[1],c[2]),()=>spawnCar(c)]))],['👕 স্টাইল',style],['📖 গল্প '+(stats.ch||0)+'/5',story],['🏆 প্রোফাইল',profile],['🔧 টিউনিং',tuning],['🛵 গাড়ি ডাকুন',callRide],['🚨 ৯৯৯',sos],['📋 ডেইলি টাস্ক',quests],['🏪 ব্যবসার আয় তুলুন',collect],['👋 সঙ্গী বিদায়',dismiss],['🛑 মিশন বাতিল',endJob]]);
[1,2,3,4,5,6,7].forEach(k=>coins.push(cyl(.5,.5,.1,gold,-20.5,LV[k]+1,4)));[[22,1,7.2],[-4,-21,1.5],[20,-21,1.5],[-42,30,0],[-55,53,0],[6,-84,0],[72,-22,0]].forEach(([x,z,y])=>coins.push(cyl(.5,.5,.1,gold,x,y+1,z)));
coins.slice(-14).forEach(c=>{c.rotation.x=1.571;shade(c)});
let faced=0;function gameTick(dt){const p=me.position,L=me.limbs;extras(dt);boatTick(dt);skidTick(dt);v18Tick(dt);
const turn=Math.atan2(Math.sin(me.rotation.y-faced),Math.cos(me.rotation.y-faced));faced=me.rotation.y;me.rotation.z+=((onRide?0:Math.max(-.13,Math.min(.13,-turn*2.5)))-me.rotation.z)*Math.min(1,dt*8);
$('speedo').hidden=!drive;if(drive){const k=Math.abs(speed)*3.6;$('kmh').textContent=k|0;$('arc').setAttribute('stroke-dasharray',Math.min(1,k/100)*126+' 126')}if(drive)stats.meters+=Math.abs(speed)*dt;L[2].rotation.z=.08;L[3].rotation.z=-.08;
if(photo&&pose){if(pose==1){L[2].rotation.z=2.6;L[2].low.rotation.x=-.4}else if(pose==2){L[2].rotation.x=L[3].rotation.x=-.5;L[2].low.rotation.x=L[3].low.rotation.x=-1.9}else{L[2].rotation.z=2.3;L[3].rotation.z=-2.3}}
TOUR.forEach(([n,x,z,r,y])=>{if(!badges[n]&&p.y>=y&&Math.hypot(x-p.x,z-p.z)<r){badges[n]=1;const all=TOUR.every(s=>badges[s[0]]);gain(all?1200:200,50);toast('🏅 '+n+(all?' · সব ঘোরা শেষ!':''));SFX.coin()}});
$('lvl').textContent='⭐'+lv()+' ('+xp%200+'/200)';if(!job)return;
if(!CS)job.time-=dt;if(job.time<0){toast('সময় শেষ!');return endJob()}
const [x,z]=job.pts[job.i],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
const Y=job.pts[job.i][2];if(d<(Y?2.5:5)&&(Y?Math.abs(p.y-Y)<1:p.y<2)&&(drive||job.i<job.foot||job.thief)&&(!job.thief||thief.down>0)){SFX.coin();if(++job.i<job.pts.length)return mark();const pay=job.pay+Math.round(job.time*(job.bonus||0));gain(pay,100);stats.jobs++;juice(.2,80);if(job.story!=null){job.fresh=job.story>=(stats.ch||0);stats.ch=Math.max(stats.ch||0,job.story+1);if(job.thief)wanted=0;if(job.story==4)badges["VIP ট্রফি"]=1}toast('✅ +৳'+pay);const {story:st,fresh}=job;endJob();if(st!=null)victory(st,fresh);return}
const a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
$('job').innerHTML=`<i style="display:inline-block;transform:rotate(${a}rad)">⬆</i> ${job.name} ${d|0}m ⏱${job.time|0}${d<5&&!drive?' · গাড়িতে উঠুন':''}`}
$('play').addEventListener('click',()=>{const today=new Date().toDateString();if(day!=today){day=today;gain(200,0);notify('🎁 দৈনিক বোনাস: ৳২০০ পেলেন!')}});
// v11
const stats=Object.assign({meters:0,jobs:0,coins:0,atm:''},S0.stats);for(const k of ['meters','jobs','coins','top','fish','ch','food'])if(stats[k]!=null&&!Number.isFinite(stats[k]))stats[k]=0;for(const k of ['tune','dq'])if(stats[k]&&typeof stats[k]!='object')delete stats[k];
const nearATM=()=>!drive&&!onRide&&me.position.y<1.5&&Math.hypot(me.position.x-30,me.position.z-13)<3;
function atm(){const today=new Date().toDateString();pop(`🏧 ব্যালেন্স ৳${Math.floor(money)} · গাড়ি ${(stats.meters/1000).toFixed(1)}কিমি · মিশন ${stats.jobs} · কয়েন ${stats.coins}`,[[stats.atm==today?'আজকের বোনাস নেওয়া হয়েছে':'💰 সেভিংস বোনাস ৳১০০',()=>{if(stats.atm!=today){stats.atm=today;gain(100,10);SFX.coin()}}]])}
let photo=false,pose=0;
function setPhoto(v){photo=v;document.body.classList.toggle('photo',v);$('pbar').hidden=!v;if(v){yaw=me.rotation.y;pitch=.12}}
$('pic').onclick=()=>drive||onRide?toast('আগে নামুন'):setPhoto(true);$('pose').onclick=()=>pose=(pose+1)%4;$('px').onclick=()=>setPhoto(false);
$('shot').onclick=()=>{ren.render(scene,cam);try{const a=document.createElement('a');a.href=ren.domElement.toDataURL('image/png');a.download='charfasson-'+Date.now()+'.png';document.body.append(a);a.click();a.remove();toast('📸 ছবি সেভ হচ্ছে')}catch(e){toast('সেভ হয়নি')}};
let G0={};try{G0=JSON.parse(localStorage.getItem('charfasson_gfx'))||{}}catch(e){}
let gfx=['auto','low','med','high','ultra'].includes(G0.gfx)?G0.gfx:'auto',saver=!!G0.saver,scale=1,npcFar=60,drawn=0,count=0,since=performance.now(),boot=0;
function setScale(v){scale=Math.max(.5,Math.min(1,v));ren.setPixelRatio(Math.min(devicePixelRatio||1,2)*scale);resize()}
function applyGfx(){setScale(saver?.6:{low:.6,med:.8,high:1,ultra:1,auto:scale}[gfx]);sun.castShadow=!saver&&gfx!='low';ren.shadowMap.autoUpdate=true;cam.far=saver?130:240;cam.updateProjectionMatrix();scene.fog.near=saver?40:60;scene.fog.far=saver?125:220;npcFar=saver?35:gfx=='low'?45:60;
$('q').value=gfx;$('ps').textContent='🔋 পাওয়ার সেভার: '+(saver?'চালু':'বন্ধ');fx();try{localStorage.setItem('charfasson_gfx',JSON.stringify({gfx,saver}))}catch(e){}}
$('ps').onclick=()=>{saver=!saver;scale=1;applyGfx()};
function perf(now){if(boot<3&&++boot==3)load(100);count++;if(!ren.shadowMap.autoUpdate&&count%3==0)ren.shadowMap.needsUpdate=true;
if(now-since<1500)return;const fps=count*1000/(now-since);count=0;since=now;if(gfx!='auto'||fps<4)return;
if(fps<(saver?24:40)){ren.shadowMap.autoUpdate=false;setScale(scale-.15)}else if(!saver&&fps>55){ren.shadowMap.autoUpdate=true;setScale(scale+.1)}}
// v12 cinematic graphics
const PAL={Day:[0x2f7fd6,0xbfdcf0,0xfff1d6,1,.0062,[22,38,26]],Sunset:[0x3b4a8c,0xffa766,0xff8844,1.05,.0085,[40,15,22]],Night:[0x050a1f,0x1c2c55,0x8899ff,.95,.0095,[-20,30,18]],Rain:[0x56636f,0x98a4ad,0xdde6ee,.95,.013,[15,40,20]]};
const col=h=>({value:new THREE.Color(h)}),dir={value:new THREE.Vector3(22,38,26).normalize()};
const SU={top:col(0x2f7fd6),hor:col(0xbfdcf0),sunC:col(0xfff1d6),dir};
const sky=new THREE.Mesh(new THREE.SphereGeometry(120,24,12),new THREE.ShaderMaterial({uniforms:SU,side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 top,hor,sunC,dir;varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(hor,top,pow(max(n.y,0.),.5));float s=max(dot(n,dir),0.);c+=sunC*(pow(s,600.)+.22*pow(s,8.));gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
const WU={time:{value:0},deep:col(0x0f4f5c),sky:SU.hor,sunC:SU.sunC,dir,fogColor:col(0xbfdcf0),fogDensity:{value:.006},fogNear:{value:1},fogFar:{value:200}};
const waterMat=pond=>new THREE.ShaderMaterial({uniforms:{...WU,pond:{value:pond}},fog:true,vertexShader:`uniform float time;varying vec3 w;varying vec2 u;
#include <fog_pars_vertex>
void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.3+time*2.)*.06+cos(p.z*.4+time)*.05;w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform float time,pond;uniform vec3 deep,sky,sunC,dir;varying vec3 w;varying vec2 u;
#include <fog_pars_fragment>
void main(){vec3 n=normalize(vec3(-(cos(w.x*1.3+time*1.7)*.12+cos((w.x+w.z)*2.9-time*2.3)*.07),1.,-(cos(w.z*1.7+time*1.3)*.12+cos((w.x-w.z)*3.7+time*3.)*.06)));vec3 v=normalize(cameraPosition-w);
float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 c=mix(deep,sky,clamp(f+.12,0.,1.))+sunC*pow(max(dot(reflect(-dir,n),v),0.),160.);
float e=mix(smoothstep(73.5,70.,w.z),smoothstep(.43,.5,length(u-.5)),pond);c=mix(c,vec3(.92),e*(.5+.5*sin(w.x*3.+w.z*4.+time*3.)));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});
const river=waterMat(0),pondMat=waterMat(1);scene.children.forEach(m=>{if(m.geometry===wg)m.material=river;else if(m.material===water)m.material=pondMat;else return;m.receiveShadow=m.castShadow=false});
function surface(m,t,k){if(!m)return;m.map=t;m.normalMap=normalMap(t,k);m.needsUpdate=true}
surface(TEX.road.mm,TEX.road,2.5);if(TEX.road.mm){TEX.road.mm.roughnessMap=TEX.wet;TEX.road.mm.roughness=1}
surface(grey,TEX.concrete,2);surface(M(0x8c3b2e),TEX.tin,3);surface(M(0xb5533c),TEX.brick,3);
const cc=M(0xbfbfbf,{roughness:.7});surface(cc,TEX.cc,3);cc.roughnessMap=TEX.wet;[[-95.5,247],[125.5,187]].forEach(([x,w])=>box(w,.3,1.4,cc,x,.15,70.6));
const dotT=tex((g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)},1,64,64);
const spr=(color,size,x,y,z,p=scene,add=true)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(size,size,1);s.position.set(x,y,z);p.add(s);return s};
const glows=[];for(let x=-195;x<195;x+=20)glows.push(spr(0xffcc66,3,x,5.1,13.2));for(let x=-190;x<135;x+=24)glows.push(spr(0xffcc66,3,x,6,-93));
LV.forEach((y,k)=>[-1,1].forEach(a=>glows.push(spr(k%2?0x33ddff:0xff44aa,1.6,TX+a*6.6,y,3.2))));
const puffs=Array.from({length:24},()=>{const s=spr(0xc2a67a,1,0,-5,0,scene,false);s.life=0;return s});
const rg=new THREE.RingGeometry(.1,.13,10);rg.rotateX(-1.5708);const rings=Array.from({length:30},(_,i)=>{const m=add(rg,new THREE.MeshBasicMaterial({color:0xddeeff,transparent:true,opacity:.5,depthWrite:false}),0,-5,0);m.life=i/30;return m});
const lines=document.createElement('div');lines.id='speed';document.body.append(lines);
let composer=null,bloomOn=false,ck='',pi=0,envRT=null,level=1,tm='Day';
function makeBloom(){try{const rt=ren.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(vw,vh):undefined;composer=new THREE.EffectComposer(ren,rt);[composer.renderTarget1,composer.renderTarget2].forEach(t=>t.texture.encoding=THREE.sRGBEncoding);composer.addPass(new THREE.RenderPass(scene,cam));const b=new THREE.UnrealBloomPass(new THREE.Vector2(vw,vh),.4,.4,.86);b.basic.toneMapped=false;composer.addPass(b)}catch(e){console.warn(e);composer=null}}
function makeEnv(){try{if(envRT)envRT.dispose();envRT=null;if(level){const s=new THREE.Scene();s.add(new THREE.Mesh(sky.geometry,sky.material));const g=new THREE.PMREMGenerator(ren);envRT=g.fromScene(s,0,1,200);g.dispose()}scene.environment=envRT?envRT.texture:null}catch(e){console.warn(e);scene.environment=null}}
function fx(){level=saver?0:{low:0,med:1,auto:1,high:2,ultra:3}[gfx];const v=$('time').value;tm=PAL[v]?v:'Day';const [top,hor,sc,exp,den]=PAL[tm];
SU.top.value.set(top);SU.hor.value.set(hor);SU.sunC.value.set(sc);makeEnv();
if(!scene.fog||!scene.fog.isFogExp2){const old=fx.c||hor;scene.fog=new THREE.FogExp2(old,den)}fx.c=hor;ren.toneMappingExposure=exp;if(envRT)hemi.intensity=tm=='Night'?.25:.45;
const n=level==3?2048:1024;sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28});sun.shadow.camera.updateProjectionMatrix&&sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
HM.forEach(m=>{m.normalMap=level?m.n:null;m.needsUpdate=true});bloomOn=level>1;if(bloomOn&&!composer)makeBloom();rain.geometry.setDrawRange&&rain.geometry.setDrawRange(0,[600,1600,2600,3600][level])}
function draw(dt){if(!scene.fog.isFogExp2)fx();cineCam();if(titled){const a=performance.now()/9000;cam.position.set(-6+Math.cos(a)*52,24,10+Math.sin(a)*52);cam.lookAt(-6,9,6)}else if(shake>.01){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;shake*=.86}const t=performance.now()/1000,p=me.position,[,hor,,,den,off]=PAL[tm],wetNow=tm=='Rain',dark=wetNow||tm=='Night'||tm=='Sunset',k=Math.min(1,dt*1.5);
WU.time.value=t;if(scene.fog.color.lerp){scene.fog.color.lerp(SU.hor.value,k);WU.fogColor.value.copy(scene.fog.color)}scene.fog.density+=((saver?den*1.6:den)-scene.fog.density)*k;WU.fogDensity.value=scene.fog.density;
sky.position.copy(cam.position);sun.position.set(p.x+off[0],p.y+off[1],p.z+off[2]);dir.value.set(...off).normalize();
if(TEX.road.mm)TEX.road.mm.roughness=wetNow?.18:1,TEX.road.mm.metalness=wetNow?.35:0;
glows.forEach(s=>s.visible=dark);pools.forEach(q=>q.visible=dark&&level>0);
winA.emissiveIntensity=tm=='Night'?.85:dark?.5:0;cove.emissiveIntensity=dark?1.15:.3;
const room=ROOMS.find(a=>Math.hypot(a[0]-p.x,a[2]-p.z)<6&&Math.abs(a[1]-p.y)<4);if(room)inner.position.set(room[0],room[1]+2.8,room[2]);inner.intensity=room&&level?(dark?1:.3):0;
[...parked,...traffic.map(o=>o.v)].forEach(v=>{if(!v.lit){const L={bus:3.6,bike:.95,car:1.85,micro:2.15}[v.kind]||1.45;v.lit=[spr(0xfff2c0,1.3,0,.85,L,v),spr(0xff2222,.8,0,.85,-L,v),add(beamG,beamM,0,.85,L,v)];v.lit[2].rotation.x=.08}v.lit[2].visible=dark||!!v.flash&&performance.now()%400<200;const braking=drive&&v===ride&&(brake||keys.KeyS);v.lit[0].visible=dark;v.lit[1].visible=dark||braking;const z=braking?1.6:.8;v.lit[1].scale.set(z,z,1)});
if(drive&&Math.abs(speed)>4&&level){const s=puffs[pi++%puffs.length],a=ride.rotation.y;s.position.set(p.x-Math.sin(a)*1.6+Math.random()-.5,.25,p.z-Math.cos(a)*1.6+Math.random()-.5);s.material.color.set(wetNow?0xcfe6ff:0xc2a67a);s.life=.7}
puffs.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.position.y+=dt*.6;const z=1.6-s.life;s.scale.set(z,z,1);s.material.opacity=s.life*.6});
rings.forEach(m=>{m.visible=wetNow;m.life+=dt*1.6;if(m.life>1){m.life=0;m.position.set(p.x+Math.random()*24-12,p.y+.1,p.z+Math.random()*24-12)}const z=1+m.life*4;m.scale.set(z,1,z);m.material.opacity=.6*(1-m.life)});
const fast=drive?Math.max(0,Math.min(1,(Math.abs(speed)*3.6-45)/30)):0;cam.fov+=((zm!==null?16:65+fast*14)-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();lines.style.opacity=fast*.7;lines.style.backdropFilter=level>1&&fast?`blur(${fast*2}px)`:'';
if(bloomOn&&composer){try{const key=vw+','+vh+','+ren.getPixelRatio();if(key!=ck){ck=key;composer.setPixelRatio(ren.getPixelRatio());composer.setSize(vw,vh)}composer.render(dt)}catch(e){console.warn(e);composer=null;bloomOn=false}}else ren.render(scene,cam)}
// v14 home and night lighting
const nearHome=()=>!drive&&!onRide&&me.position.y<1&&Math.hypot(me.position.x-31,me.position.z+6)<3;
function home(){pop('🏠 আমার ঘর',[['😴 বিশ্রাম ৳০',()=>{hp=100;save();toast('স্বাস্থ্য ১০০%')}],['🌗 দিন / রাত',()=>{const v=$('time').value=$('time').value=='Night'?'Day':'Night';setTime(v);applyGfx()}],['💾 সেভ',()=>{save();toast('সেভ হয়েছে')}]])}
const inner=new THREE.PointLight(0xffc27a,0,13);scene.add(inner);
const ROOMS=[...SHOPS.map(([x,z])=>[x,0,z]),[31,0,-6],[TX,0,0],[TX,LV[8],0]];
const poolM=new THREE.MeshBasicMaterial({map:dotT,color:0xffb655,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}),poolG=new THREE.PlaneGeometry(9,9);poolG.rotateX(-1.5708);
const pools=[];for(let x=-195;x<195;x+=20)pools.push(add(poolG,poolM,x,.11,15));for(let x=-190;x<135;x+=24)pools.push(add(poolG,poolM,x,.11,-95));pools.forEach(q=>{q.mm=1});
// v15
let titled=true,shake=0,freeze=0,fl=0,fish=null,radio=false,beatT=0,beatI=0;
$('play').addEventListener('click',()=>titled=false);
function juice(s,v){shake=s;try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}}
function float(t){const d=document.createElement('b');d.className='fl';d.textContent=t;d.style.top=16+(fl++%4)*7+'%';document.body.append(d);setTimeout(()=>d.remove(),1400)}
function respawn(x,z){swim=false;me.rotation.x=0;if(onRide)rideOff();if(drive){drive=false;speed=gas=brake=0;ride.driver.visible=false;me.visible=true}fish=null;liftTo=null;sprint=false;bob.visible=line.visible=false;endJob();me.position.set(x,0,z)}
function ending(a,b){const e=$('end');e.textContent=a+' — '+b;e.hidden=false;paused=true;SFX.update(0,0);setTimeout(()=>{e.hidden=true;paused=false},2600)}
npc(0,-300,0,0,false,0x111111);const thief=npcs[npcs.length-1];shade(thief.h);
const CH=[['প্রথম উপার্জন',()=>[[-12,29],[63,21]],90,300,0,{fare:1}],['গরম খাবার',()=>[[16,23],[49,-22]],60,400,1],['চোর ধরো',()=>[[-18,12]],120,600,0,{thief:1}],['বেতুয়া রেস',()=>[[40,0],[40,18],[44,48],[30,63]],45,800,0],
['টাওয়ার চ্যালেঞ্জ',()=>[1,3,5,7,8].map(k=>[TX-2,k<8?4:1,LV[k]]),180,1200,5]];
function story(){pop('📖 গল্প',CH.slice(0,(stats.ch||0)+1).map(([n,pts,t,pay,foot,o],i)=>[(i+1)+'. '+n+' ৳'+pay,()=>{if(o&&o.thief){thief.x=-18;thief.z=12;thief.down=0;thief.h.position.set(-18,0,12)}startJob(n,pts(),t,pay,foot,{...o,story:i});chapterCut(n)}]))}
function profile(){const B=[['Tower Climber',badges['টাওয়ার টপ ডেক']],['Bazar King',stats.jobs>=10],['Speed Demon',stats.top>=70],['Master Angler',stats.fish>=10],['VIP Trophy',badges['VIP ট্রফি']]];
pop(`🏆 লেভেল ${lv()} · ${xp} XP\nমিশন ${stats.jobs} · কয়েন ${stats.coins} · মাছ ${stats.fish||0}\nগাড়ি ${(stats.meters/1000).toFixed(1)} কিমি\n${B.map(([n,ok])=>(ok?'🏅 ':'🔒 ')+n).join('  ')}`,[])}
// tuning
const tune=stats.tune||(stats.tune={v:0}),COLORS=[0xd50000,0x2962ff,0x00c853,0xffd600,0x6200ea,0x111111];
function upgrade(cost,fn){if(money<cost)return toast('টাকা কম!');money-=cost;fn();tune.v++;save();float('🔧 আপগ্রেড!')}
function tuning(){const e=tune.e||0;pop('🔧 আপনার চালানো গাড়ি টিউন করুন',[['🎨 রং বদল ৳২০০',()=>upgrade(200,()=>tune.c=((tune.c||0)%COLORS.length)+1)],[tune.g?'💡 নিয়ন অন/অফ':'💡 নিয়ন ৳৫০০',()=>tune.g?(tune.off=!tune.off,tune.v++,save()):upgrade(500,()=>tune.g=1)],[e<3?`⚙️ ইঞ্জিন Lv${e+1} ৳${700*(e+1)}`:'⚙️ ইঞ্জিন সর্বোচ্চ',()=>e<3&&upgrade(700*(e+1),()=>tune.e=e+1)]])}
function applyTune(v){v.tuned=tune.v;const paints=Object.values(CP);if(tune.c){const m=carPaint(COLORS[tune.c-1]);v.traverse(c=>{if(paints.includes(c.material))c.material=m})}
if(tune.g&&!v.neon){v.neon=add(poolG,new THREE.MeshBasicMaterial({map:dotT,color:0x00f0ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),0,.09,0,v);v.neon.scale.set(.45,1,.6)}}
// fishing
const nearWater=()=>{const p=me.position,d=Math.hypot(p.x+55,p.z-42);return p.y<1.2&&(p.z>66&&p.z<79||d>7&&d<11.5||p.z>152)};
const bob=add(new THREE.SphereGeometry(.18,8,6),M(0xff2a2a),0,-5,0),line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffffff}));scene.add(line);bob.visible=line.visible=false;line.frustumCulled=false;
const gem=add(new THREE.OctahedronGeometry(.45),gold,0,-5,0);gem.visible=false;
function cast(){const p=me.position,river=p.z>60,x=river?p.x:p.x+(-55-p.x)*.6,z=river?(p.z>150?p.z-5:Math.max(p.z+5,75)):p.z+(42-p.z)*.6;me.rotation.y=Math.atan2(x-p.x,z-p.z);bob.position.set(x,.3,z);
line.geometry.setAttribute('position',new THREE.Float32BufferAttribute([p.x,p.y+1.5,p.z,x,.3,z],3));bob.visible=line.visible=true;fish={t:2+Math.random()*4,bite:0,x:p.x,z:p.z};SFX.whoosh()}
function stopFishing(msg){fish=null;bob.visible=line.visible=false;if(msg)toast(msg)}
function reel(){if(!(fish.bite>0))return stopFishing('তাড়াতাড়ি টানলেন!');const q=Math.random(),[n,v]=q<.2?['ইলিশ',250]:q<.55?['রুই',150]:['চিংড়ি',80];stats.fish=(stats.fish||0)+1;stopFishing('🐟 '+n+' ধরেছেন!');SFX.splash();juice(.3,60);gain(v*(Date.now()<fishx2?2:1),20)}
$('radio').onclick=()=>{radio=!radio;$('radio').textContent=radio?'🎵 চালু':'🎵'};
function extras(dt){const p=me.position,s5=!!job&&job.story==4;gem.visible=s5;if(s5){const [x,z,y]=job.pts[job.i];gem.position.set(x,y+1.3,z);gem.rotation.y+=dt*3}
$('b3').classList.toggle('bite',!!fish&&fish.bite>0);
if(hp<1&&!CS)downCut('WASTED — হাসপাতালে ভর্তি · বিল ৳৫০',72,-62,()=>{hp=100;money=Math.max(0,money-50);wanted=0})
if(fish){if(Math.hypot(p.x-fish.x,p.z-fish.z)>1||drive)stopFishing();else if(fish.bite>0){fish.bite-=dt;bob.position.y=.12+Math.sin(performance.now()/40)*.08;if(fish.bite<=0)stopFishing('মাছ ফস্কে গেল')}else if((fish.t-=dt)<0){fish.bite=1.6;SFX.splash();juice(0,120);toast('মাছ টোপ গিলেছে!')}}
if(job&&job.thief){const q=thief.h.position;if(!(thief.down>0))thief.flee=Math.hypot(q.x-p.x,q.z-p.z)<18?1:0;thief.x=Math.max(-190,Math.min(190,thief.x));thief.z=Math.max(-170,Math.min(60,thief.z));job.pts=[[thief.h.position.x,thief.h.position.z]];way=job.pts[0];beacon.position.set(way[0],9,way[1])}else{thief.x=0;thief.z=-300;thief.flee=0;thief.h.visible=false}
if(drive){stats.top=Math.max(stats.top||0,Math.abs(speed)*3.6);if(ride.tuned!==tune.v)applyTune(ride);if(radio&&(beatT-=dt)<0){beatT=.24;SFX.beat(beatI++)}}
[...parked,...traffic.map(o=>o.v)].forEach(v=>{if(v.neon)v.neon.visible=!tune.off&&$('time').value!='Day'})}
const BT={on:false,helm:false,v:0,p:new THREE.Vector3(),face:0,cine:0,pax:false},UP=new THREE.Vector3(0,1,0),DOCK=[[82,76],[148,155]];
const foam=Array.from({length:30},()=>spr(0xffffff,1,0,-5,0,scene,false));let fi=0;
const lfloor=(x,z,y)=>LF.reduce((h,f)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.h<=y+.65?Math.max(h,f.h):h,1.2),lhit=(x,z,y)=>LC.some(c=>x>c.x0-.25&&x<c.x1+.25&&z>c.z0-.25&&z<c.z1+.25&&y+.6<c.y1&&y+1.7>c.y0);
const toW=(x,y,z)=>new THREE.Vector3(x,y,z).applyAxisAngle(UP,LN.rotation.y).add(LN.position);
const dockAt=()=>DOCK.find(d=>Math.hypot(LN.position.x-30,LN.position.z-d[0])<12);
const canBoard=()=>!BT.on&&!drive&&!onRide&&Math.abs(me.position.x-30)<3&&me.position.z>70&&dockAt()&&Math.abs(me.position.z-dockAt()[1])<5;
function leave(){BT.on=BT.helm=false;BT.v=0;document.body.classList.remove('photo')}
$('ft').addEventListener('click',leave,true);
function boatSpot(){const q=BT.p,at=y=>Math.abs(q.y-y)<.3;
if(BT.helm)return['হাল ছাড়ুন',()=>{BT.helm=false;gas=brake=0}];
if(at(7.2)&&Math.hypot(q.x,q.z-8.3)<1.4)return['লঞ্চ চালান',()=>{BT.helm=true;SFX.launchHorn()}];
if(at(4.2)&&q.z>2&&q.z<6&&Math.abs(q.x)>.6&&Math.abs(q.x)<3)return['বিশ্রাম',()=>{hp=100;save();toast('আরামে ঘুমালেন · ❤ ১০০')}];
if(at(4.2)&&q.z>7&&q.z<9)return['চা ৳২০',()=>{if(money<20)return toast('টাকা কম!');money-=20;hp=100;save();SFX.coin();toast('☕ চা-সিঙ্গারা · ❤ ১০০')}];
if(at(1.2)&&dockAt()&&Math.abs(q.z)<2.5)return['নামুন',()=>{const d=dockAt();LN.position.set(30,0,d[0]);LN.rotation.y=Math.PI/2;leave();me.position.set(30,.6,d[1]);vy=0;stopFishing()}];
if(at(7.2))return['মাছ ধরুন',cast]}
function boatAct(){if(BT.cine>0)return true;if(fish){reel();return true}if(BT.on){const s=boatSpot();if(s)s[1]();return true}
if(canBoard()){const d=dockAt();if(d==DOCK[0]&&!own.captain){if(!stats.ticket){ticketPop();return true}stats.ticket=0}BT.on=true;BT.cine=.001;BT.from=me.position.z;LN.position.set(30,0,d[0]);LN.rotation.y=Math.PI/2;BT.pax=d==DOCK[0]?true:BT.pax;SFX.launchHorn();if(d==DOCK[0])setTimeout(()=>SFX.say('যাত্রীবৃন্দ, লঞ্চ এখন কুকরি-মুকরি ঘাটের উদ্দেশ্যে ছাড়ছে!',1),2300);const o=d[0]-82;playCutscene({dur:3.6,sub:d==DOCK[0]?'বেতুয়া লঞ্চ ঘাট → কুকরি-মুকরি রুটে স্বাগতম!':'কুকরি-মুকরি → বেতুয়া ফিরতি যাত্রায় স্বাগতম!',path:[[[4,4,62+o],[30,2,79+o]],[[18,9,56+o],[30,5,82+o]],[[47,13,64+o],[32,5,82+o]]],skip:()=>BT.cine=99});return true}return false}
function boatStep(dt,ix,iz,t){const q=BT.p;if(BT.cine>0){BT.cine+=dt;const k=Math.min(1,BT.cine/3.6),d=dockAt();me.position.set(30,.6+Math.max(0,k-.5)*1.2,BT.from+(d[0]-BT.from)*k);me.rotation.y=Math.atan2(0,d[0]-BT.from);walk(me,t*8,.6);
if(k==1){BT.cine=0;q.set(0,1.2,0);q.x=d==DOCK[0]?2.8:-2.8;BT.face=d==DOCK[0]?-Math.PI/2:Math.PI/2;yaw=d==DOCK[0]?Math.PI:0}return}
if(BT.helm){walk(me,0,0);q.set(0,7.2,8.2);BT.face=0;return}
const l=Math.hypot(ix,iz),h=LN.rotation.y;if(l>.1){const v=(sprint?6:3.5)*dt/Math.max(1,l),wx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))*v,wz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))*v,dx=wx*Math.cos(h)-wz*Math.sin(h),dz=wx*Math.sin(h)+wz*Math.cos(h);
if(!lhit(q.x+dx,q.z,q.y))q.x=Math.max(-3.8,Math.min(3.8,q.x+dx));if(!lhit(q.x,q.z+dz,q.y))q.z=Math.max(-10.8,Math.min(10.8,q.z+dz));BT.face=Math.atan2(dx,dz);const ph=Math.floor(t*9/Math.PI+.5);if(ph!==stepT){stepT=ph;SFX.step(false)}}
q.y+=(lfloor(q.x,q.z,q.y)-q.y)*Math.min(1,dt*14);walk(me,t*9,l>.1?.7:0)}
function boatTick(dt){const t=performance.now()/1000;
if(BT.helm){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4,ix=mx+(keys.KeyD||0)-(keys.KeyA||0);BT.v+=((g?9:b?-3:0)-BT.v)*dt*.7;LN.rotation.y-=ix*dt*.6*Math.max(-1,Math.min(1,BT.v/3));helmW.rotation.z+=ix*dt*3}else BT.v*=1-Math.min(1,dt*.8);
const a=LN.rotation.y,o=LN.position,x=o.x+Math.sin(a)*BT.v*dt,z=o.z+Math.cos(a)*BT.v*dt;
const fits=[-11,0,17].every(k=>{const px=x+Math.sin(a)*k,pz=z+Math.cos(a)*k;return pz>79&&pz<151&&Math.abs(px)<190});if(fits){o.x=x;o.z=z}else BT.v*=.3;
o.y=Math.sin(t*1.3)*.07;captain.position.x+=((BT.helm?1.6:0)-captain.position.x)*Math.min(1,dt*4);walkers.forEach((h,i)=>{h.position.z=Math.sin(t*.25+i*3)*9;h.rotation.y=Math.cos(t*.25+i*3)>0?0:3.14;walk(h,t*5,.5)});
if(Math.abs(BT.v)>1){const s=foam[fi++%30];s.position.set(o.x-Math.sin(a)*12+Math.random()*5-2.5,.45,o.z-Math.cos(a)*12+Math.random()*5-2.5);s.life=1.4}
foam.forEach(s=>{s.life-=dt;s.visible=s.life>0;const k=2.4-s.life;s.scale.set(k,k*.5,1);s.material.opacity=s.life*.5});
const d=dockAt();if(BT.on&&BT.pax&&d==DOCK[1]&&Math.abs(BT.v)<2){BT.pax=false;gain(500,100);juice(.2,80);toast('যাত্রী পৌঁছে দিলেন! +৳৫০০')}
if(!BT.on){if(canBoard()&&!fish)$('b3').textContent='লঞ্চে উঠুন';return}
if(!BT.cine){const w=toW(BT.p.x,BT.p.y,BT.p.z);me.position.copy(w);me.rotation.y=a+BT.face;if(BT.helm)me.visible=true}
if(fish){fish.x=me.position.x;fish.z=me.position.z;const e=toW(BT.p.x<0?-7:7,0,BT.p.z);e.y=.3;bob.position.x=e.x;bob.position.z=e.z;line.geometry.setFromPoints([me.position.clone().setY(me.position.y+1.5),bob.position])}
const s=boatSpot();$('b3').textContent=fish?(fish.bite>0?'টানুন!':'অপেক্ষা…'):s?s[0]:'—';$('b1').textContent=BT.helm?'Gas':'Jump';$('b2').textContent=BT.helm?'Brake':'Sprint';$('b4').hidden=!BT.helm;$('b5').hidden=true;$('loc').textContent='এমভি তাশরিফ-৪';
if(BT.helm){$('speedo').hidden=false;$('kmh').textContent=Math.abs(BT.v*3.6)|0}SFX.update(Math.abs(BT.v),o.z,{kind:BT.helm?'launch':'',weather:$('time').value,wanted})}
function boatCam(){if(!BT.on)return;const o=LN.position,q=BT.p,p=me.position;
if(BT.cine>0){const k=Math.min(1,BT.cine/3.6);cam.position.set(2+k*42,7+k*5,58+k*6+(o.z-82));cam.lookAt(30,4,o.z)}
else if(BT.helm){cam.position.copy(toW(0,17,-30));cam.lookAt(toW(0,6,8))}
else if(Math.abs(q.y-4.2)<.4&&q.z>2&&q.z<6&&Math.abs(q.x)>.6&&Math.abs(q.x)<3){cam.position.copy(toW(Math.sign(q.x)*1.8,6.7,2.15));cam.lookAt(p.x,p.y+.8,p.z)}
else if(q.y<6.8&&mode!=2){cam.position.set(p.x+Math.sin(yaw)*4,p.y+2.3,p.z+Math.cos(yaw)*4);const c=cam.position.sub(LN.position).applyAxisAngle(UP,-LN.rotation.y);c.x=Math.max(-3.6,Math.min(3.6,c.x));c.z=Math.max(-10.6,Math.min(10.6,c.z));c.applyAxisAngle(UP,LN.rotation.y).add(LN.position);cam.lookAt(p.x,p.y+1.2,p.z)}}
// v17 cutscene engine
let CS=null,si=0;const V=a=>new THREE.Vector3(...a);
function playCutscene(c){if(CS)endCut();if(c.path)c.curve=[0,1].map(i=>new THREE.CatmullRomCurve3(c.path.map(p=>V(p[i]))));c.t0=performance.now();CS=c;document.body.classList.add('photo');$('cine').hidden=false;$('sub').textContent=c.sub||'';c.guard=setTimeout(()=>CS===c&&endCut(),(c.dur+4)*1000)}
function endCut(){const c=CS;if(!c)return;CS=null;clearTimeout(c.guard);$('cine').hidden=true;document.body.classList.remove('photo');mx=my=gas=brake=0;sprint=false;jid=look=null;knob.style.transform='';try{c.onEnd&&c.onEnd()}catch(e){showError(e)}}
$('skip').onclick=()=>{if(CS){CS.skip&&CS.skip();endCut()}};
function cineCam(){if(!CS)return boatCam();const c=CS,k=Math.min(1,(performance.now()-c.t0)/1000/c.dur),s=k*k*(3-2*k);let a,b;if(c.curve){a=c.curve[0].getPoint(s);b=c.curve[1].getPoint(s)}else[a,b]=c.cam(s).map(V);cam.position.copy(a);cam.lookAt(b);me.visible=!drive;if(c.done?c.done():k>=1)endCut()}
function notify(t){const d=document.createElement('div');d.className='notify';d.textContent='📱 '+t;document.body.append(d);juice(0,60);SFX.tone(880,.15,.2);SFX.tone(1320,.25,.2,'sine',.15);setTimeout(()=>d.remove(),4200)}
function intro(){const p=me.position,a=[p.x+Math.sin(yaw)*Math.cos(pitch)*7.5,p.y+1.6+Math.sin(pitch)*7.5,p.z+Math.cos(yaw)*Math.cos(pitch)*7.5];
playCutscene({dur:6,sub:'স্বাগতম চরফ্যাশনে!',path:[[[-18,72,42],[-18,30,0]],[[-34,40,32],[-18,22,0]],[[6,17,38],[10,6,0]],[a,[p.x,p.y+1.2,p.z]]],onEnd:()=>{if(stats.atm!=new Date().toDateString())notify('ATM-এ ৳১০০ সেভিংস বোনাস তৈরি আছে!')}})}
$('play').addEventListener('click',intro);
function liftCut(){const to=liftTo;if(to-lift.position.y<4)return;playCutscene({dur:(to-lift.position.y)/7+.3,sub:'জ্যাকব টাওয়ার · গ্লাস লিফট',cam:()=>[[-31,lift.position.y+6,-19],[-18,lift.position.y+1,-2]],done:()=>liftTo===null,skip:()=>{lift.position.y=to;me.position.set(-18,to,-.5);liftTo=null;vy=0}})}
function showCut(v){const q=v.position;v.flash=1;SFX.coin();for(let i=0;i<24;i++){const m=ball(.05,gold,q.x+Math.random()*3-1.5,.5+Math.random()*2,q.z+Math.random()*3-1.5);sparks.push({m,v:V([0,Math.random()*.6,0]),t:1+Math.random()*3})}
playCutscene({dur:4.5,sub:'নতুন গাড়ি আপনার! ✨',cam:k=>{const a=k*6.283;return[[q.x+Math.sin(a)*6,q.y+2.4,q.z+Math.cos(a)*6],[q.x,q.y+1,q.z]]},onEnd:()=>v.flash=0})}
function heroCut(sub,onEnd){const o=drive?ride:me,q=o.position,a=o.rotation.y+.5;playCutscene({dur:3.2,sub,onEnd,cam:k=>{const d=8-k*4.5;return[[q.x+Math.sin(a)*d,q.y+3-k,q.z+Math.cos(a)*d],[q.x,q.y+1.3,q.z]]}})}
function victory(st,fresh){SFX.coin();setTimeout(()=>SFX.coin(),350);heroCut('🎉 মিশন সম্পন্ন! '+CH[st][0],()=>{if(fresh&&CH[st+1])notify('নতুন অধ্যায় খুলেছে: '+CH[st+1][0])})}
function chapterCut(n){const [x,z,y=0]=job.pts[job.i];playCutscene({dur:2.6,sub:n+(job.thief?' — চোর পালাচ্ছে! 👊':''),cam:k=>[[x+16-k*7,y+13-k*6,z+16-k*7],[x,y+1,z]]})}
function downCut(sub,x,z,done){const q=me.position.clone();playCutscene({dur:3.4,slow:1,sub,cam:k=>{const a=yaw+k*2.4,d=3+k*11;return[[q.x+Math.sin(a)*d,q.y+2+k*9,q.z+Math.cos(a)*d],[q.x,q.y+1,q.z]]},onEnd:()=>{done();respawn(x,z);const f=document.createElement('div');f.className='fade';document.body.append(f);setTimeout(()=>f.remove(),1200)}})}
const skG=new THREE.PlaneGeometry(.16,.8);skG.rotateX(-Math.PI/2);
const skids=Array.from({length:90},()=>{const m=add(skG,new THREE.MeshBasicMaterial({color:0x050505,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}),0,-5,0);m.visible=false;m.life=0;return m});
const beamG=new THREE.ConeGeometry(1.5,8,14,1,true);beamG.rotateX(-Math.PI/2);beamG.translate(0,0,4);
const beamM=new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function skidTick(dt){skids.forEach(m=>{if(m.life>0){m.life-=dt;m.material.opacity=Math.min(.6,m.life*.15);m.visible=m.life>0}});
if(!drive||CS||Math.abs(speed)<5||ride.position.y>.4)return;const turn=Math.abs(mx+(keys.KeyD||0)-(keys.KeyA||0));if(!(brake||keys.KeyS||my>.4||turn>.65&&Math.abs(speed)>8))return;
const a=ride.rotation.y,q=ride.position;(ride.kind=='bike'?[0]:[-.7,.7]).forEach(o=>{const m=skids[si++%90],x=q.x+Math.cos(a)*o-Math.sin(a),z=q.z-Math.sin(a)*o-Math.cos(a);m.position.set(x,.09,z);m.rotation.y=a;m.life=5;m.visible=true});
const s=puffs[pi++%puffs.length];s.position.set(q.x-Math.sin(a)*1.5,.3,q.z-Math.cos(a)*1.5);s.life=.9}
// v18
let boost=0,evT=40,fishx2=0,zm=null,qT=0,armed=0;const night=()=>$('time').value=='Night'||$('time').value=='Sunset';
const el=(t,id,txt='',p=document.body)=>{const e=document.createElement(t);e.id=id;e.textContent=txt;p.append(e);return e};
const flash=el('i','flash'),zb=el('button','zoom','🔭 দূরবীন'),ev=el('button','ev');zb.hidden=ev.hidden=true;
function unzoom(){if(zm!==null){mode=zm;zm=null;zb.textContent='🔭 দূরবীন'}}
zb.onclick=()=>{if(zm!==null)return unzoom();zm=mode;mode=2;pitch=.8;zb.textContent='✕ জুম বন্ধ'};
const puddles=Array.from({length:40},(_,i)=>{const m=add(new THREE.CircleGeometry(.5+Math.random(),14),new THREE.MeshStandardMaterial({color:0x22303a,metalness:.9,roughness:.04,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}),i<28?-100+i*7+Math.random()*4:38+Math.random()*4,.08,i<28?17+Math.random()*6:-80+i%12*7);m.rotation.x=-1.5708;m.scale.y=.55;return m});
const sl=new THREE.Group();sl.position.set(0,10,8.5);LN.add(sl);cyl(.25,.3,.5,white,0,-.2,0,sl);const slb=add(beamG,beamM,0,0,0,sl);slb.scale.set(2.5,2.5,4.5);slb.rotation.x=.25;
box(2,2.4,1.4,blue,25,1.8,69.5);box(2.3,.2,1.7,red,25,3.1,69.5);board('টিকেট কাউন্টার',25,3.6,69.5,3);COL.push({x0:24,x1:26,z0:68.8,z1:70.2,y0:0,y1:4});
const CARTS=[[-8,26.9,'ফুচকা',30],[-24,26.9,'চা-সিঙ্গারা',20]];CARTS.forEach(([x,z,n])=>{box(1.6,.7,.9,red,x,.85,z);box(1.7,.1,1,gold,x,1.25,z);[-.6,.6].forEach(o=>cyl(.3,.3,.15,black,x+o,.3,z+.5).rotation.x=1.571);cyl(.04,.04,1.6,grey,x,2,z);cyl(.05,1.3,.45,gold,x,2.9,z);board(n+' মামা',x,2.3,z+.5,2);const h=human(0xf1c40f,false,'');h.position.set(x,0,z+1);h.rotation.y=3.14});
const nearCart=()=>!drive&&!onRide&&me.position.y<1&&CARTS.find(([x,z])=>Math.hypot(me.position.x-x,me.position.z-z)<2.2);
const nearTicket=()=>!drive&&!BT.on&&Math.hypot(me.position.x-25,me.position.z-68)<2.5;
function pay(n){if(money<n){toast('টাকা কম!');return false}money-=n;save();SFX.coin();return true}
function ticketPop(){pop(own.captain?'🎫 ক্যাপ্টেন পাস আছে':stats.ticket?'🎫 টিকেট কাটা আছে':'🎫 লঞ্চ টিকেট কাউন্টার',own.captain?[]:[['এক যাত্রার টিকেট ৳৫০',()=>{if(!stats.ticket&&pay(50)){stats.ticket=1;toast('টিকেট নিন, লঞ্চে উঠুন')}}],['ক্যাপ্টেন পাস (আজীবন) ৳৫০০',()=>{if(pay(500))own.captain=1}]])}
function extraAct(){const c=nearCart();if(c){if(pay(c[3])){boost=45;hp=Math.min(100,hp+30);stats.food=(stats.food||0)+1;float('⚡ বুস্ট ৪৫ সেকেন্ড')}return true}if(nearTicket()){ticketPop();return true}return false}
function callRide(){if(drive||onRide||BT.on||me.position.y>.4||me.position.z>66)return toast('রাস্তার কাছে গিয়ে ডাকুন');const go=c=>{const p=me.position,s=[[3,0],[-3,0],[0,3],[0,-3]].map(([a,b])=>[p.x+a,p.z+b]).find(([x,z])=>!blocked(x,z,0,1.2));if(!s)return toast('খোলা জায়গায় যান');if(!pay(100))return;c?spawnCar(c):myRide.position.set(s[0],0,s[1]);toast('গাড়ি হাজির!')};
pop('🛵 কোন গাড়ি? (৳১০০)',[['আমার অটো',()=>go()],...CARS.filter(c=>own[c[0]]).map(c=>[c[1],()=>go(c)])])}
function sos(){pop('🚨 ৯৯৯ জরুরি সেবা',[['⭐ ওয়ান্টেড মুছুন · জরিমানা ৳৩০০',()=>{if(wanted&&pay(300))wanted=0}],['🚑 অ্যাম্বুলেন্স ৳১৫০',()=>{if(hp<100&&pay(150)){hp=100;toast('চিকিৎসা সম্পন্ন · ❤ ১০০')}}]])}
const QS=[['jobs','২টি মিশন শেষ করুন',2],['coins','৩টি কয়েন কুড়ান',3],['fish','২টি মাছ ধরুন',2],['meters','৫০০ মিটার গাড়ি চালান',500],['food','একবার স্ট্রিট ফুড খান',1]];
function daily(){const day=new Date().toDateString();if(!stats.dq||stats.dq.day!==day){const n=Math.floor(Date.now()/864e5),ids=[0,1,2].map(i=>(n+i)%5);stats.dq={day,ids,base:ids.map(i=>stats[QS[i][0]]||0),paid:0}}const d=stats.dq;return d.ids.map((i,k)=>[QS[i][1],Math.min(QS[i][2],Math.floor((stats[QS[i][0]]||0)-d.base[k])),QS[i][2]])}
function quests(){const q=daily();pop('📋 আজকের ৩টি টাস্ক · পুরস্কার ৳১০০০\n'+q.map(([n,a,b])=>(a>=b?'✅ ':'⬜ ')+n+' ('+a+'/'+b+')').join('\n'),[])}
let evGo=null,evOff=0;ev.onclick=()=>{ev.hidden=true;if(evGo&&!job&&!CS&&!BT.on)evGo()};
function worldEvent(){const [t,f]=pick([['VIP যাত্রী বেতুয়া ঘাটে যাবে (+৳৪০০)',()=>startJob('VIP যাত্রী',[[-12,29],[30,65]],120,400,0,{fare:1})],['বাজারে চোর ধরুন (+৳৫০০)',()=>{thief.x=63;thief.z=21;thief.down=0;thief.h.position.set(63,0,21);startJob('বাজারের চোর',[[63,21]],120,500,0,{thief:1})}],['নদীতে বড় মাছের ঝাঁক (২ মিনিট ২x)',()=>{fishx2=Date.now()+120000;way=[30,68];toast('ঘাটে গিয়ে মাছ ধরুন!')}]]);evGo=f;ev.textContent='📍 '+t+' · গ্রহণ করুন';ev.hidden=false;evOff=12;SFX.tone(988,.3,.2)}
function v18Tick(dt){const p=me.position,on=!titled&&!CS;
if(on){if(boost>0&&(boost-=dt)<=0)toast('বুস্ট শেষ');if((evT-=dt)<0){evT=100;if(!job&&!BT.on)worldEvent()}if(!ev.hidden&&(evOff-=dt)<0)ev.hidden=true;
if((qT-=dt)<0){qT=1;const q=daily();if(!stats.dq.paid&&q.every(([,a,b])=>a>=b)){stats.dq.paid=1;gain(1000,100);notify('ডেইলি টাস্ক সম্পন্ন! +৳১০০০')}}}
const top=!CS&&!drive&&p.y>35&&Math.hypot(p.x+18,p.z)<9;zb.hidden=!top;if(!top)unzoom();
const c=nearCart();if(c)$('b3').textContent=c[2];else if(nearTicket())$('b3').textContent='টিকেট';
const wet=$('time').value=='Rain';puddles.forEach(m=>m.visible=wet);if(wet&&on&&Math.random()<dt*.07){flash.className='';void flash.offsetWidth;flash.className='go';SFX.thunder(.6+Math.random()*1.6)}
sl.visible=night();sl.rotation.y=Math.sin(performance.now()/1700)*.6}
function safeHouse(){endJob();leave();wanted=0;respawn(31,-3)}
function pause(){pop('⏸ বিরতি',[['▶ চালিয়ে যান'],['⚙️ সেটিংস',()=>$('menu').hidden=false],['🗺️ ম্যাপ',()=>$('map').onpointerdown()],['🏠 সেফ হাউস থেকে শুরু',safeHouse],['🚪 টাইটেলে ফিরুন',()=>{save();location.reload()}]])}
function back(){if(CS)$('skip').onclick();else if(!big.hidden)closeMap();else if(!$('phone').hidden)closePop();else if(!$('menu').hidden)$('menu').hidden=true;else if(photo)setPhoto(false);else pause()}
const arm=()=>{if(!armed&&!titled){armed=1;history.pushState({g:1},'')}};$('play').addEventListener('click',arm);addEventListener('pointerdown',arm,true);
addEventListener('popstate',()=>{if(armed){armed=0;back()}});addEventListener('keydown',e=>{if(e.key=='Escape'&&!titled)back()});
window.Capacitor?.Plugins?.App?.addListener('backButton',()=>titled?window.Capacitor.Plugins.App.exitApp():back());
el('button','about','ℹ️ About / Privacy Policy',$('menu')).onclick=()=>{$('menu').hidden=true;pop('চরফ্যাশন ওপেন ওয়ার্ল্ড v20\n\nPrivacy Policy: The game has no account, ads or analytics, and does not ask for your location. Progress and settings are stored only on this device; clearing app data deletes them. Three.js and fonts load from jsDelivr, cdnjs and Google Fonts, which receive normal web request data such as your IP address. Spoken lines use your device’s text-to-speech engine, which may process text online. Contact: the developer email on the store listing.\n\nCredits: Three.js (MIT), Hind Siliguri (OFL).',[])};
el('button','safe','🛟 গ্রাফিক্স রিসেট / Safe Mode',$('menu')).onclick=()=>{gfx=$('q').value='low';saver=true;scale=1;try{localStorage.setItem('charfasson_gfx',JSON.stringify({gfx,saver}))}catch(e){}applyGfx();toast('Safe Mode চালু')};
// v19
let swim=false,dance=0,kickV=[0,0,0],bizT=0,fightT=0,smokeT=0,si2=0,pal=null;stats.till=stats.till||0;
const near=(x,z,d)=>Math.hypot(me.position.x-x,me.position.z-z)<d,foot=()=>!drive&&!onRide&&!BT.on&&!swim&&me.position.y<1.2,pondD=(x,z)=>Math.hypot(x+55,z-42);
const wet=(x,z)=>pondD(x,z)<7||z>71.5&&z<159.5&&!(Math.abs(x-30)<1.7&&(z<78.2||z>151.8));
const swimSpot=()=>foot()&&(pondD(me.position.x,me.position.z)<10.5||me.position.z>68&&me.position.z<71.6||me.position.z>156&&me.position.z<160.5);
function splash(x,z){const s=foam[fi++%30];s.position.set(x,.4,z);s.life=1.4}
function dive(){const p=me.position,pond=pondD(p.x,p.z)<11,x=pond?-55+(p.x+55)*.5:p.x,z=pond?42+(p.z-42)*.5:p.z<110?73:154;p.set(x,0,z);swim=true;stopFishing();for(let i=0;i<8;i++)splash(x+Math.random()*2-1,z+Math.random()*2-1);SFX.splash()}
function swimStep(dt,ix,iz,t){const p=me.position,l=Math.hypot(ix,iz),v=(sprint?4:2.5)*dt/Math.max(1,l);if(l>.1){const dx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))*v,dz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))*v;p.x=Math.max(-195,Math.min(195,p.x+dx));p.z+=dz;me.rotation.y=Math.atan2(dx,dz);if((smokeT-=dt)<0){smokeT=.35;splash(p.x,p.z);SFX.burst(450,.25,.25)}}
if(!wet(p.x,p.z)){swim=false;me.rotation.x=0;if(pondD(p.x,p.z)<12){const k=8.6/pondD(p.x,p.z);p.x=-55+(p.x+55)*k;p.z=42+(p.z-42)*k}else p.z=p.z<110?69.8:p.z>159?161:p.z<110?69.8:157;if(p.z>=161)p.x=Math.max(11,Math.min(59,p.x));p.y=.6;vy=0;SFX.splash();return}
p.y=.05+Math.sin(t*2.5)*.08;walk(me,t*6,.3);me.rotation.x=1.3;me.limbs[2].rotation.x=-t*5;me.limbs[3].rotation.x=-t*5+Math.PI}
// business
const BIZ=[['tea','বাজার চা স্টল',1500,150,66,27],['garage','অটো গ্যারেজ',3000,300,-18,-86]];
const signs=BIZ.map(([id,n,c,i,x,z])=>{box(2.6,2,1.6,id=='tea'?red:blue,x,1,z);COL.push({x0:x-1.3,x1:x+1.3,z0:z-.8,z1:z+.8,y0:0,y1:3});board(n,x,2.5,z,3.2);const g=box(2.2,.45,.1,new THREE.MeshBasicMaterial({map:sign('✅ Owned','#0a7d32')}),x,3.2,z);g.visible=false;return g});
function collect(){if(stats.till<1)return toast('এখনো আয় জমেনি');const m=stats.till;stats.till=0;gain(m,10);SFX.coin()}
const nearBiz=()=>foot()&&BIZ.find(b=>near(b[4],b[5],3.5));
// companion
const SPOTS=[[-10,31],[49,-25]],friends=SPOTS.map(([x,z],i)=>{const h=human(i?0x8e44ad:0x16a085,false,'');h.position.set(x,0,z);return h});
const nearFriend=()=>!pal&&foot()&&friends.find(h=>near(h.position.x,h.position.z,2.5));
function dismiss(){if(!pal)return toast('কোনো সঙ্গী নেই');const i=friends.indexOf(pal);pal.position.set(SPOTS[i][0],0,SPOTS[i][1]);pal.rotation.x=0;pal.visible=true;pal=null}
function palStep(dt,t){if(!pal)return;const p=me.position,q=pal.position;pal.visible=!swim;
if(drive){const a=ride.rotation.y,back=ride.kind=='bike'?.65:.55,side=ride.kind=='bike'?0:.35;q.set(ride.position.x-Math.sin(a)*back+Math.cos(a)*side,ride.position.y+.35,ride.position.z-Math.cos(a)*back-Math.sin(a)*side);pal.rotation.y=a;pal.limbs.forEach((l,i)=>{l.rotation.x=i<2?-1.5:-.4;l.low.rotation.x=i<2?1.5:-.6})}
else if(BT.on){q.copy(p);q.x+=.8}else{const x=p.x-q.x,z=p.z-q.z,d=Math.hypot(x,z);if(d>18||Math.abs(p.y-q.y)>1.5)q.set(p.x-1,p.y,p.z-1);else if(d>1.8){const v=Math.min(d-1.8,6*dt);move(pal,x/d*v,z/d*v,.25);q.y=floorAt(q.x,q.z,q.y)}pal.rotation.y=Math.atan2(x,z);walk(pal,t*11,d>1.9?.7:0)}
fightT-=dt;if(fightT<0&&!drive){const c=cops.find(c=>!c.van&&!(c.down>0)&&c.h.position.distanceTo(q)<5);if(c){fightT=3;c.down=2.5;SFX.hit();say(pal,'punch')}}}
// football
const fb=ball(.35,white,8,.43,-35);for(let i=0;i<6;i++)ball(.1,black,Math.cos(i*1.05)*.3,Math.sin(i*2.1)*.2,Math.sin(i*1.05)*.3,fb);
function ballStep(dt){const p=me.position,q=fb.position;let dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(!drive&&p.y<1&&d<.9&&d>.01){const f=sprint?14:8;kickV=[dx/d*f,sprint?4:2,dz/d*f];SFX.burst(300,.1,.8)}
let [vx,uy,vz]=kickV;uy-=12*dt;q.x+=vx*dt;q.y+=uy*dt;q.z+=vz*dt;if(q.y<.43){q.y=.43;uy=uy<-1.5?-uy*.6:0}const k=1-Math.min(1,dt*.9);vx*=k;vz*=k;
if((q.x<-9||q.x>25)&&Math.abs(q.z+35)<2.8&&q.y<2.4){gain(100,30);float('⚽ গোল!');SFX.say('গোল! দারুণ!',1.3);[0,.2,.4].forEach(a=>SFX.tone(2300,.15,.2,'square',a));for(let i=0;i<30;i++){const m=ball(.07,[gold,red,blue][i%3],q.x,1,q.z);sparks.push({m,v:new THREE.Vector3(Math.random()*6-3,Math.random()*6,Math.random()*6-3),t:1.2})}q.set(8,.43,-35);kickV=[0,0,0];return}
if(q.x<-9||q.x>25){q.x=Math.max(-9,Math.min(25,q.x));vx*=-.6}if(q.z<-45.5||q.z>-24.5){q.z=Math.max(-45.5,Math.min(-24.5,q.z));vz*=-.6}q.x&&(fb.rotation.z-=vx*dt*3,fb.rotation.x+=vz*dt*3);kickV=[vx,uy,vz]}
// roadblock, smoke, atmosphere
const roadBlock=new THREE.Group();scene.add(roadBlock);roadBlock.visible=false;{const v=vehicle('cng',0x1b2a6b);v.driver.visible=false;v.position.set(0,0,-2.4);roadBlock.add(v);for(let i=0;i<5;i++)add(new THREE.ConeGeometry(.35,.9,10),M(0xff6a00),0,.45,i*1.1-.4,roadBlock)}
const smoke=Array.from({length:16},()=>{const s=spr(0x777777,1,0,-5,0,scene,false);s.life=0;s.visible=false;return s});
for(let x=-195;x<195;x+=20){const s=spr(0xffaa44,6.5,x,5.1,13.2);s.material.opacity=.22;glows.push(s)}
const motes=[[-30,35],[14,66],[-90,-40]].map(([x,z])=>{const a=new Float32Array(120);for(let i=0;i<120;i+=3){a[i]=Math.random()*18-9;a[i+1]=.4+Math.random()*2.5;a[i+2]=Math.random()*14-7}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:dotT,size:.16,color:0xd8ff66,transparent:true,depthWrite:false}));m.position.set(x,0,z);scene.add(m);return m});
const leds=new THREE.Group();LN.add(leds);[[1.05,0xff2d95],[4.05,0x00e5ff],[7.05,0x7cff4d]].forEach(([y,c])=>{const m=new THREE.MeshBasicMaterial({color:c});[-4.05,4.05].forEach(x=>box(.06,.09,22,m,x,y,0,leds))});
const em=el('button','emote','💃'),em2=el('button','dbtn','💃',$('pbar'));em.hidden=true;em.onclick=em2.onclick=()=>{dance=4;SFX.coin()};
function v19Act(){if(swim)return true;if(nearFriend()){pal=nearFriend();toast('সঙ্গী আপনার সাথে চলছে!');say(pal,'ride');return true}const b=nearBiz();if(b){const [id,n,cost]=b;if(own[id])collect();else if(pay(cost)){own[id]=1;save();float('🏪 '+n+' এখন আপনার!')}return true}return false}
function v19Tick(dt,t){const p=me.position;
BIZ.forEach(([id],i)=>signs[i].visible=!!own[id]);if(!CS&&!titled&&(bizT+=dt)>180){bizT=0;const m=BIZ.reduce((s,b)=>s+(own[b[0]]?b[3]:0),0);if(m){stats.till=Math.min(3000,stats.till+m);notify('ব্যবসার আয় ৳'+stats.till+' জমেছে')}}
if(stats.till&&BIZ.some(b=>own[b[0]]&&near(b[4],b[5],3.5)))collect();
ballStep(dt);palStep(dt,t);
const b=nearBiz();if(b)$('b3').textContent=own[b[0]]?'আয় নিন':'কিনুন ৳'+b[2];if(nearFriend())$('b3').textContent='সঙ্গী নিন';if(swim){$('b3').textContent='সাঁতার';$('b1').textContent='—'}else if(swimSpot())$('b1').textContent='ঝাঁপ';
em.hidden=!(near(-18,0,14)||BT.on&&BT.p.y>6.8);if(dance>0){dance-=dt;const L=me.limbs;L[2].rotation.z=2.3+Math.sin(t*9)*.5;L[3].rotation.z=-2.3+Math.sin(t*9)*.5;L[0].rotation.x=Math.max(0,Math.sin(t*9))*-.7;L[1].rotation.x=Math.max(0,-Math.sin(t*9))*-.7;me.body.rotation.y=dance>0?Math.sin(t*5)*.7:0}
if(wanted>=3){if(!roadBlock.visible){const dir=Math.sin((drive?ride:me).rotation.y)<0?-1:1;roadBlock.position.set(Math.max(-190,Math.min(190,p.x+dir*35)),0,20);roadBlock.visible=true}if(drive&&near(roadBlock.position.x,19.5,3)&&Math.abs(speed)>2){speed*=-.4;ride.dmg=(ride.dmg||0)+2;SFX.hit();juice(.5,60)}}else roadBlock.visible=false;
const shop=drive&&Math.abs(speed)<1&&(near(-31,-79,8)||near(-18,-86,7));if(shop&&ride.dmg>0&&money>=100&&pay(100)){ride.dmg=0;toast('🔧 গাড়ি মেরামত হয়েছে · ৳১০০')}
if(drive&&ride.dmg>=3&&Math.random()<dt*7){const s=smoke[si2++%16],a=ride.rotation.y;s.position.set(ride.position.x+Math.sin(a),1.5,ride.position.z+Math.cos(a));s.life=1.5}
smoke.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.position.y+=dt*.8;const k=2-s.life;s.scale.set(k,k,1);s.material.opacity=s.life*.35});
motes.forEach((m,i)=>{m.position.y=Math.sin(t*.7+i)*.3;m.rotation.y=Math.sin(t*.15+i)*.4;m.material.opacity=night()?.9:.25;m.visible=!saver});leds.visible=night()}
// v20
PINS.push(['কুকরি-মুকরি চর',35,172]);
const mc_=el('button','mclose','✕',$('menu'));mc_.className='cx';$('menu').prepend(mc_);mc_.onclick=closeAll;
ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;toast('গ্রাফিক্স পুনরায় চালু হচ্ছে…');setTimeout(()=>{if(paused&&ren.getContext().isContextLost()){save();location.reload()}},6000)});
ren.domElement.addEventListener('webglcontextrestored',()=>{paused=false;composer=null;bloomOn=false;ck='';dirty=1;applyGfx()});
bake(scene,new Set([...cabs,...coins,beacon,bob,gem,fb,...signs]));applyGfx();load(80);
try{frame(performance.now());window.booted=1}catch(e){showError(e)}
requestAnimationFrame(loop);
