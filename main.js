const $=id=>document.getElementById(id);
const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.outputEncoding=THREE.sRGBEncoding;TEXS.forEach(t=>{t.anisotropy=ren.capabilities?ren.capabilities.getMaxAnisotropy():4;t.needsUpdate=true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.domElement.id='gl';document.body.prepend(ren.domElement);ren.setSize(window.innerWidth,window.innerHeight);
ren.domElement.addEventListener('webglcontextlost',()=>showError('WebGL context lost: ফোনের GPU মেমরি শেষ'));
const cam=new THREE.PerspectiveCamera(65,1,.3,240);
let vw=0,vh=0;const screenW=()=>Math.round(window.visualViewport?visualViewport.width:innerWidth),screenH=()=>Math.round(window.visualViewport?visualViewport.height:innerHeight);
const resize=()=>{vw=screenW();vh=screenH();const st=document.documentElement.style;st.setProperty('--vw',vw+'px');st.setProperty('--vh',vh+'px');ren.setSize(vw,vh);cam.aspect=vw/vh;cam.updateProjectionMatrix()};['resize','orientationchange','fullscreenchange','webkitfullscreenchange'].forEach(n=>(n[0]=='f'||n[0]=='w'?document:window).addEventListener(n,()=>{resize();setTimeout(resize,300)}));resize();
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function go(){const el=document.documentElement;try{if(!fsEl())await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}
$('play').onclick=()=>{SFX.init();go();$('start').hidden=true;document.body.classList.add('playing')};
$('auto').onclick=go;$('fs').onclick=()=>fsEl()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):go();
addEventListener('touchend',()=>SFX.init());oncontextmenu=e=>e.preventDefault();
const hemi=new THREE.HemisphereLight(0xffffff,0x556644,.8),sun=new THREE.DirectionalLight(0xfff1d6,.8);sun.position.set(30,60,40);scene.add(hemi,sun);
const drops=[];for(let i=0;i<1800;i++){const x=Math.random()*50-25,y=Math.random()*20-10,z=Math.random()*50-25;drops.push(x,y,z,x+.05,y-.7,z)}
const rain=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(drops,3)),new THREE.LineBasicMaterial({color:0xbbd4ee,transparent:true,opacity:.55}));scene.add(rain);
function setTime(n){const [sky,h,s]={Day:[0x7fc8ff,.75,1.3],Sunset:[0xff8fa3,.6,1],Night:[0x1b1248,.35,.2],Rain:[0x7d8a96,.65,.35]}[n];scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,60,220);hemi.intensity=h;sun.intensity=s;sun.color.set(n=='Sunset'?0xff8844:0xfff1d6);rain.visible=n=='Rain';NEON.forEach(m=>m.emissiveIntensity=n=='Night'?1.1:0);lamp.emissiveIntensity=n=='Night'||n=='Rain'?1:0}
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
function action(){if(liftTo!==null)return;if(onRide)return rideOff();if(nearATM())return atm();const near=!drive&&nearRide();if(near)return rideOn(near);
if(drive){const a=ride.rotation.y,q=ride.position;
for(const [u,f] of [[1.9,0],[-1.9,0],[0,-4.5],[0,4.5],[3,0],[-3,0]]){const x=q.x+Math.cos(a)*u+Math.sin(a)*f,z=q.z-Math.sin(a)*u+Math.cos(a)*f,y=floorAt(x,z,q.y);
if(z<69&&z>-175&&Math.abs(x)<200&&!blocked(x,z,y,.35)&&!blocked((x+q.x)/2,(z+q.z)/2,y,.1)){drive=false;speed=gas=brake=0;SFX.door();ride.driver.visible=false;me.visible=true;me.position.set(x,y,z);vy=0;return}}}
else if(nearLift()){lift.position.y=me.position.y;$('floors').hidden=false}
else{const v=[...parked,...traffic.map(o=>o.v)].find(v=>v.position.distanceTo(me.position)<4.5);if(!v)return;
const i=traffic.findIndex(o=>o.v===v);if(i>=0){traffic.splice(i,1);parked.push(v)}
ride=v;drive=true;SFX.door();say(me,'ride');sprint=false;me.visible=false;v.driver.visible=true;yaw=v.rotation.y+Math.PI}}
let grounded=true;function jump(){if(!drive&&!onRide&&grounded){vy=6;SFX.jump()}}
let gas=0,brake=0;
$('b1').onpointerdown=()=>{if(drive)gas=1;else jump()};$('b2').onpointerdown=()=>{if(drive)brake=1;else sprint=true};
$('b1').onpointerup=$('b1').onpointercancel=()=>gas=0;$('b2').onpointerup=$('b2').onpointercancel=()=>{brake=0;sprint=false};
$('b3').onpointerdown=action;$('b4').onpointerdown=()=>SFX.horn(.25,ride.kind);
$('set').onclick=()=>$('menu').hidden=!$('menu').hidden;$('cam').onclick=()=>mode=(mode+1)%4;$('snd').onclick=()=>{SFX.on=!SFX.on;$('snd').textContent=SFX.on?'🔊':'🔇';SFX.init();if(SFX.on)SFX.coin()};
$('q').onchange=e=>{gfx=e.target.value;scale=1;applyGfx()};$('vol').oninput=e=>SFX.vol=+e.target.value;$('time').onchange=e=>{setTime(e.target.value);applyGfx()};
const floorAt=(x,z,y)=>FLOORS.reduce((h,f)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.h<=y+.65?Math.max(h,f.h):h,0);
const blocked=(x,z,y,r)=>COL.some(c=>x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r&&y+.6<c.y1&&y+1.7>c.y0);
function move(o,dx,dz,r){const p=o.position;if(!blocked(p.x+dx,p.z,p.y,r))p.x=Math.max(-200,Math.min(200,p.x+dx));if(!blocked(p.x,p.z+dz,p.y,r))p.z=Math.max(-175,Math.min(78,p.z+dz))}
const mc=$('map').getContext('2d'),md=Math.min(devicePixelRatio||1,3);$('map').width=$('map').height=120*md;mc.scale(md,md);
function minimap(p){mc.fillStyle='#3f7a2e';mc.fillRect(0,0,120,120);const d=(x,z,w,h,c)=>{mc.fillStyle=c;mc.fillRect(60+x-p.x-w/2,60+z-p.z-h/2,w,h)};d(0,20,400,9,'#555');d(40,-52,9,235,'#555');d(0,96,440,50,'#3c8fa8');BLOCKS.forEach(b=>d(...b));d(-18,0,9,9,'#fff');d(10,-3,30,20,'#1747c4');if(way){const c=v=>Math.max(8,Math.min(112,v));mc.fillStyle='#ff0';mc.fillRect(c(60+way[0]-p.x)-4,c(60+way[1]-p.z)-4,8,8)}d(8,-36,40,34,'#8d8');d(-12,37,10,10,'#f80');d(p.x,p.z,5,5,'#f00')}
function loop(now){requestAnimationFrame(loop);if(saver&&now-drawn<31)return;drawn=now;try{perf(now);if(screenW()!=vw||screenH()!=vh)resize();frame(now)}catch(e){showError(e)}}
function frame(now){const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;if(paused)return;
const ix=mx+(keys.KeyD||0)-(keys.KeyA||0),iz=my+(keys.KeyS||0)-(keys.KeyW||0);
if(onRide){}else if(drive){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4;speed+=((g?ride.top||12:b?-4:0)-speed)*dt*(b?3:1);
ride.rotation.y-=ix*dt*1.8*Math.max(-1,Math.min(1,speed/5));const px=ride.position.x,pz=ride.position.z,dx=Math.sin(ride.rotation.y)*speed*dt,dz=Math.cos(ride.rotation.y)*speed*dt;
move(ride,dx,dz,1.2);if(Math.hypot(ride.position.x-px,ride.position.z-pz)<Math.hypot(dx,dz)*.5)speed*=.8;
if(ride.position.z>69){ride.position.z=69;speed=0}ride.position.y=floorAt(ride.position.x,ride.position.z,ride.position.y);me.position.copy(ride.position);if(look===null)yaw+=Math.atan2(Math.sin(ride.rotation.y+Math.PI-yaw),Math.cos(ride.rotation.y+Math.PI-yaw))*dt*2}
else if(liftTo!==null){const d=liftTo-lift.position.y;lift.position.y+=Math.sign(d)*Math.min(Math.abs(d),7*dt);me.position.set(-18,lift.position.y,-2.6);if(Math.abs(d)<.01){me.position.set(-18,liftTo,-.5);liftTo=null;vy=0}}
else{const l=Math.hypot(ix,iz),v=(sprint||keys.ShiftLeft?8:4)*dt;
if(l>.1){const dx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))/Math.max(1,l),dz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))/Math.max(1,l);move(me,dx*v,dz*v,.3);me.rotation.y=Math.atan2(dx,dz);const ph=Math.floor(t*(sprint?13:9)/Math.PI+.5);if(ph!==stepT&&grounded){stepT=ph;const q=me.position;SFX.step(q.y>.1||Math.abs(q.z-20)<6.5||Math.abs(q.x-40)<5.5||Math.abs(q.x+90)<5||Math.abs(q.z+100)<5)}}
const f=floorAt(me.position.x,me.position.z,me.position.y);vy-=18*dt;me.position.y+=vy*dt;grounded=me.position.y<=f;if(grounded){me.position.y=f;vy=0}
walk(me,t*(sprint?13:9),l>.1?.7:0);if(!grounded){me.limbs[0].rotation.x=-.7;me.limbs[0].low.rotation.x=1.2;me.limbs[1].low.rotation.x=.6}
if(punchT>0){punchT-=dt;const L=me.limbs;if(kick){L[1].rotation.x=-1.5;L[1].low.rotation.x=.15;me.body.rotation.y=.3;L[2].rotation.x=.5;L[3].rotation.x=-.8}else{me.body.rotation.y=-.55;L[2].rotation.x=-1.55;L[2].low.rotation.x=0;L[3].rotation.x=-.6;L[3].low.rotation.x=-1.8;L[1].rotation.x=.3}}me.rotation.x=sprint&&l>.1?.18:0}
traffic.forEach(o=>{const p=o.v.position,ahead=(me.position.x-p.x)*o.dir,near=Math.abs(me.position.z-p.z)<1.8&&me.position.y<1;
if(!(near&&ahead>0&&ahead<6))p.x+=o.dir*o.speed*dt;else if(Math.random()<dt)SFX.horn(.08);
if(near&&!drive&&Math.abs(ahead)<2.5){hp=Math.max(10,hp-15);me.position.z+=me.position.z>p.z?2:-2;SFX.horn()}if(p.x*o.dir>195)p.x=-195*o.dir});
combat(dt,t);
coins.forEach(c=>{c.rotation.z+=dt*3;if(c.visible&&c.position.distanceTo(me.position.clone().setY(me.position.y+1))<1.8){c.visible=false;gain(50,10);stats.coins++;SFX.coin();setTimeout(()=>c.visible=true,60000)}});
hp=Math.min(100,hp+dt);ANIM.forEach(f=>f(t));if(onRide)onRide.f(dt,t);
const p=me.position;
if(rain.visible){rain.position.set(p.x,p.y+10-(t*25)%15,p.z)}
const inside=(p.x>-5&&p.x<25&&p.z>-13&&p.z<7)||(Math.abs(p.x+18)<6&&p.z>-4&&p.z<3);
let dist=[inside?3.5:7.5,inside?4.5:13,0,30][mode];if(photo)dist=4.5;me.visible=!drive&&mode!=2;
if(mode==2){cam.position.set(p.x,p.y+(drive?1.8:1.85),p.z);cam.lookAt(p.x-Math.sin(yaw)*5,p.y+1.8-pitch*4+1,p.z-Math.cos(yaw)*5)}
else{const a=mode==3?1.45:inside?.15:pitch;cam.position.set(p.x+Math.sin(yaw)*Math.cos(a)*dist,p.y+1.6+Math.sin(a)*dist,p.z+Math.cos(yaw)*Math.cos(a)*dist);cam.lookAt(p.x,p.y+1.2,p.z)}
const loc=Math.hypot(p.x+18,p.z)<10?'জ্যাকব টাওয়ার':p.x>-7&&p.x<27&&p.z>-15&&p.z<12?'খাসমহল জামে মসজিদ':p.z<-18&&Math.abs(p.x-8)<22?'চরফ্যাশন স্টেডিয়াম':p.z>55?'বেতুয়া লঞ্চ ঘাট':Math.abs(p.x-40)<12?'কলেজ রোড':p.z>28&&p.x<0?'ফ্যাশন স্কয়ার':'সদর রোড';
$('loc').textContent=(PINS.find(q=>Math.hypot(q[1]-p.x,q[2]-p.z)<14)||[loc])[0];$('money').textContent='৳ '+Math.floor(money);$('hp').textContent='❤ '+Math.round(hp);fuelTick(dt);
$('b1').textContent=drive?'Gas':'Jump';$('b2').textContent=drive?'Brake':'Sprint';$('b3').textContent=onRide?'নামুন':nearATM()?'ATM':!drive&&nearRide()?'চড়ুন':drive?'Exit':nearLift()?'Lift':'Enter';$('b4').hidden=!drive;$('b5').hidden=drive;
SFX.update(drive?Math.abs(speed):0,p.z,{kind:drive?ride.kind:'',weather:$('time').value,wanted});gameTick(dt,t);minimap(p);sun.position.set(p.x+22,p.y+38,p.z+26);sun.target.position.copy(p);draw(dt);talk(dt)}

// shadows and tone
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,far:160});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun.target);
const shade=o=>o.traverse(c=>{if(c.isMesh){c.castShadow=!c.material.transparent;c.receiveShadow=true}});shade(scene);
// combat and police
let kick=false,paused=false,way=null,punchT=0,wanted=0,cool=0,crashT=0;const cops=[],sparks=[];
function toast(s){$('toast').textContent=s;setTimeout(()=>$('toast').textContent='',1500)}
function crime(){wanted=Math.min(3,wanted+1);cool=20;copTalk=0}
$('b5').onpointerdown=()=>{if(drive||punchT>0)return;punchT=.3;kick=!kick;SFX.whoosh();const p=me.position,fx=Math.sin(me.rotation.y),fz=Math.cos(me.rotation.y);
const n=[...npcs,...cops.filter(c=>!c.van)].find(n=>{const q=n.h.position,x=q.x-p.x,z=q.z-p.z;return !(n.down>0)&&Math.abs(q.y-p.y)<1&&Math.hypot(x,z)<2.2&&x*fx+z*fz>0});if(!n)return;
n.down=2.5;n.flee=4;SFX.hit();crime();say(me,'punch');say(n.h,cops.includes(n)?'police':'hit',cops.includes(n)?.7:1.3);const c=20+Math.floor(Math.random()*31);money+=c;SFX.coin();toast('+৳'+c);
const q=n.h.position;if(!blocked(q.x+fx,q.z+fz,q.y,.3)){q.x+=fx;q.z+=fz;n.x+=fx;n.z+=fz}
for(let i=0;i<8;i++){const m=ball(.07,gold,q.x,q.y+1.5,q.z);sparks.push({m,v:new THREE.Vector3(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(5),t:.35})}};
function combat(dt,t){const p=me.position;
npcs.forEach(n=>{const q=n.h.position;if(n.down>0){n.down-=dt;n.h.rotation.x=-1.5;q.y=n.y+.25;return}n.h.rotation.x=0;
if(n.flee>0){n.flee-=dt;const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||1,dx=x/l*4*dt,dz=z/l*4*dt;if(!blocked(q.x+dx,q.z+dz,q.y,.3)){q.x+=dx;q.z+=dz;n.x+=dx;n.z+=dz}q.y=n.y;n.h.rotation.y=Math.atan2(x,z);walk(n.h,t*13,.8);return}
const a=n.r?t*.8/n.r+n.p:0;q.set(n.x+Math.sin(a)*n.r,n.y,n.z+Math.cos(a)*n.r*.3);n.h.visible=q.distanceTo(p)<npcFar;n.h.detail.visible=q.distanceTo(p)<14;n.h.rotation.y=n.r?Math.atan2(Math.cos(a),-Math.sin(a)*.3):(n.y?Math.PI:n.p);walk(n.h,t*6+n.p,n.r?.5:0)});
crashT-=dt;if(drive&&crashT<0&&Math.abs(speed)>3&&[...parked,...traffic.map(o=>o.v)].some(v=>v!==ride&&v.position.distanceTo(ride.position)<2.6)){speed*=-.3;crashT=2;SFX.hit();crime()}
const need=wanted+(wanted>1?1:0);
while(cops.length<need){const van=cops.length==2||(wanted>1&&!cops.some(c=>c.van)),h=van?vehicle('cng',0x1b2a6b):human(0x1d3461,false,'police');if(van){box(.5,.25,.3,red,-.3,2.5,0,h);box(.5,.25,.3,blue,.3,2.5,0,h)}shade(h);h.position.set(Math.max(-195,Math.min(195,p.x+(p.x>0?-1:1)*(28+cops.length*4))),0,p.z);cops.push({h,van})}
while(cops.length>need)scene.remove(cops.pop().h);
let near=99;cops.forEach(c=>{const q=c.h.position,x=p.x-q.x,z=p.z-q.z,l=Math.hypot(x,z)||1;near=Math.min(near,l);
if(c.down>0){c.down-=dt;c.h.rotation.x=-1.5;return}c.h.rotation.x=0;c.h.rotation.y=Math.atan2(x,z);const reach=c.van?2.6:1.2;
if(l>reach){const v=(c.van?8:4.5)*dt;move(c.h,x/l*v,z/l*v,c.van?1.2:.3);q.y=floorAt(q.x,q.z,q.y);if(!c.van)walk(c.h,t*12,.8)}else if(Math.abs(p.y-q.y)<1.5)hp-=12*dt});
if(wanted){cool-=dt*(near>25?3:1);if(cool<=0){wanted--;cool=15;if(!wanted)say(me,'free')}if(hp<=20){money=Math.max(0,money-100);wanted=0;hp=100;if(drive)action();p.set(30,0,12);toast('গ্রেফতার! জরিমানা ৳১০০')}}
$('star').textContent=wanted?'★'.repeat(wanted)+'☆'.repeat(3-wanted):'';
for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t-=dt;s.m.position.addScaledVector(s.v,dt);if(s.t<0){scene.remove(s.m);sparks.splice(i,1)}}
if(way&&Math.hypot(way[0]-p.x,way[1]-p.z)<4){way=null;toast('পৌঁছে গেছেন')}}
// full map
const PINS=[['জ্যাকব টাওয়ার',-18,8],['খাসমহল জামে মসজিদ',10,13],['চরফ্যাশন স্টেডিয়াম',8,-16],['ফ্যাশন স্কয়ার',-12,29],['বেতুয়া লঞ্চ ঘাট',30,67],['কলেজ',49,-22],['হাসপাতাল',72,-63],['বাস টার্মিনাল',6,-70],['টাউন হল',-45,8],['শেখ রাসেল পার্ক',-30,33],['জিন্নাহগড় রোড',-90,-50],['শশীভূষণ রোড',100,-100],['ফুয়েল স্টেশন',-31,-72],['বাজার',63,21]];
const big=$('big'),bc=big.firstChild,g=bc.getContext('2d');let sc=1;
function drawMap(){const W=vw,H=vh;bc.width=W*md;bc.height=H*md;g.setTransform(md,0,0,md,0,0);sc=Math.min(W/410,H/275);
const R=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(W/2+(x-w/2)*sc,H/2+(z-d/2+40)*sc,w*sc,d*sc)},T=(s,x,z)=>{g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.font='700 11px "Hind Siliguri"';g.textAlign='center';const a=W/2+x*sc,b=H/2+(z+40)*sc-7;g.strokeText(s,a,b);g.fillText(s,a,b)};
R(0,-40,W/sc,H/sc,'#3f7a2e');R(0,96,440,50,'#3c8fa8');R(0,20,400,9,'#555');R(40,-52,9,235,'#555');BLOCKS.forEach(b=>R(...b));R(-18,0,12,6,'#eee');R(10,-3,30,20,'#1747c4');R(8,-36,40,34,'#8d8');R(-12,37,12,10,'#f80');SHOPS.forEach(([x,z])=>R(x,z,8,7,'#c96'));
[...parked,...traffic.map(o=>o.v)].forEach(v=>R(v.position.x,v.position.z,2.5,2.5,'#ff0'));cops.forEach(c=>R(c.h.position.x,c.h.position.z,3,3,'#00f'));
PINS.forEach(([n,x,z])=>{R(x,z,3,3,'#e22');T(n,x,z)});if(way){R(way[0],way[1],4,4,'#ff0');T('GPS',way[0],way[1])}
g.save();g.translate(W/2+me.position.x*sc,H/2+(me.position.z+40)*sc);g.rotate(-(drive?ride:me).rotation.y);g.fillStyle='#f00';g.beginPath();g.moveTo(0,12);g.lineTo(-7,-8);g.lineTo(7,-8);g.fill();g.restore()}
const closeMap=()=>{big.hidden=true;paused=false};
$('map').onpointerdown=()=>{paused=true;big.hidden=false;mx=my=gas=brake=0;sprint=false;SFX.update(0,0);drawMap()};$('x').onclick=closeMap;
bc.onpointerdown=e=>{let x=(e.clientX-vw/2)/sc,z=(e.clientY-vh/2)/sc-40;const pin=PINS.find(q=>Math.hypot(q[1]-x,q[2]-z)<9);if(pin)[,x,z]=pin;way=[x,z];$('ft').hidden=false;drawMap()};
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
function goFloor(k){liftTo=LV[k];$('floors').hidden=true}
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
if(S0.money!=null)money=S0.money;let xp=S0.xp||0,day=S0.day;const own=S0.own||{hawaii:1},wear=S0.wear||{o:'hawaii',s:true},badges=S0.badges||{};
function save(){try{localStorage.setItem(KEY,JSON.stringify({money:Math.floor(money),xp,day,own,wear,badges,stats}))}catch(e){}}
setInterval(save,3000);addEventListener('pagehide',save);
const lv=()=>1+Math.floor(xp/200);
function gain(m,x){const L=lv();money+=m;xp+=x;if(lv()>L)toast('🎉 লেভেল '+lv());save()}
// phone, shop, style
function closePop(){$('phone').hidden=true;paused=false}
function pop(title,items){const el=$('phone');el.textContent='';const h=document.createElement('b');h.textContent=title;el.append(h);
items.concat([['✕ বন্ধ']]).forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{closePop();if(f)f()};el.append(b)});el.hidden=false;paused=true;mx=my=gas=brake=0;sprint=false;SFX.update(0,0)}
function buy(id,price){if(own[id])return true;if(money<price){toast('টাকা কম!');return false}money-=price;own[id]=1;save();return true}
const tag=(id,name,price)=>name+(own[id]?' ✓':' ৳'+price),spawned={};
const CARS=[['vip','VIP ইজিবাইক',800,'auto',0x8e24aa,15],['sport','150cc স্পোর্টস বাইক',2000,'bike',0xff1744,22],['turbo','টার্বো CNG',1500,'cng',0x00c853,18],['police','পুলিশ কার',5000,'cng',0x10204a,20],['micro','লাল-হলুদ মাইক্রোবাস',3000,'micro',0xd32f2f,17],['car','টার্বো স্পোর্টস কার',8000,'car',0xff6f00,26]];
function spawnCar([id,,price,type,col,top]){if(drive||onRide)return toast('আগে নামুন');const p=me.position,s=[[3,0],[-3,0],[0,3],[0,-3]].map(([a,b])=>[p.x+a,p.z+b]).find(([x,z])=>p.y<.4&&z<69&&!blocked(x,z,0,1.2));
if(!s)return toast('খোলা জায়গায় যান');if(!buy(id,price))return;let v=spawned[id];if(!v){v=spawned[id]=vehicle(type,col);v.top=top;v.driver.visible=false;shade(v);parked.push(v)}v.position.set(s[0],0,s[1])}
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
function mark(){const [x,z]=job.pts[job.i];way=[x,z];beacon.position.set(x,9,z);beacon.visible=true;fare.visible=!!job.fare&&!job.i;fare.position.set(x+1.2,0,z)}
function startJob(name,pts,time,pay,foot=0,extra){job={name,pts,time,pay,foot,i:0,...extra};mark();toast(name+' শুরু!')}
function endJob(){job=way=null;beacon.visible=fare.visible=false;$('job').textContent=''}
const TOUR=[['টাওয়ার টপ ডেক',-18,0,8,36],['খাসমহল মসজিদ',10,-3,12,0],['স্টেডিয়াম',8,-35,12,0],['প্রশান্তি পার্ক',14,66,8,0],['লঞ্চ ঘাট',30,68,5,0]];
$('ph').onclick=()=>pop(`📱 লেভেল ${lv()} · ৳${Math.floor(money)}`,[
['🚕 যাত্রী ৳১৫০-৩০০',()=>startJob('যাত্রী',[pick([[-12,29],[49,-22],[63,21]]),pick([[30,63],[6,-70]])],70,150+Math.random()*150|0,0,{fare:1})],
['🍛 ফুড ডেলিভারি ৳২০০+',()=>startJob('ফুড',[[16,23],pick([[-45,10],[65,-63],[-12,29],[49,-22]])],60,200,1,{bonus:2})],
['🏁 রেস ৳৫০০',()=>startJob('রেস',[[40,0],[40,-60],[40,-96],[40,-30],[40,18],[44,48],[30,63]],50,500)],
['🗺️ ভ্রমণ '+Object.keys(badges).length+'/5',()=>toast('বাকি: '+(TOUR.filter(s=>!badges[s[0]]).map(s=>s[0]).join(', ')||'নেই 🏅'))],
['🚗 শো-রুম',()=>pop('🚗 শো-রুম',CARS.map(c=>[tag(c[0],c[1],c[2]),()=>spawnCar(c)]))],['👕 স্টাইল',style],['🛑 মিশন বাতিল',endJob]]);
[1,2,3,4,5,6,7].forEach(k=>coins.push(cyl(.5,.5,.1,gold,-20.5,LV[k]+1,4)));[[22,1,7.2],[-4,-21,1.5],[20,-21,1.5],[-42,30,0],[-55,53,0],[6,-84,0],[72,-22,0]].forEach(([x,z,y])=>coins.push(cyl(.5,.5,.1,gold,x,y+1,z)));
coins.slice(-14).forEach(c=>{c.rotation.x=1.571;shade(c)});
function gameTick(dt){const p=me.position,L=me.limbs;if(drive)stats.meters+=Math.abs(speed)*dt;L[2].rotation.z=.08;L[3].rotation.z=-.08;
if(photo&&pose){if(pose==1){L[2].rotation.z=2.6;L[2].low.rotation.x=-.4}else if(pose==2){L[2].rotation.x=L[3].rotation.x=-.5;L[2].low.rotation.x=L[3].low.rotation.x=-1.9}else{L[2].rotation.z=2.3;L[3].rotation.z=-2.3}}
TOUR.forEach(([n,x,z,r,y])=>{if(!badges[n]&&p.y>=y&&Math.hypot(x-p.x,z-p.z)<r){badges[n]=1;const all=Object.keys(badges).length==5;gain(all?1200:200,50);toast('🏅 '+n+(all?' · সব ঘোরা শেষ!':''));SFX.coin()}});
$('lvl').textContent='⭐'+lv()+' ('+xp%200+'/200)';if(!job)return;
job.time-=dt;if(job.time<0){toast('সময় শেষ!');return endJob()}
const [x,z]=job.pts[job.i],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
if(d<5&&p.y<2&&(drive||job.i<job.foot)){SFX.coin();if(++job.i<job.pts.length)return mark();const pay=job.pay+Math.round(job.time*(job.bonus||0));gain(pay,100);stats.jobs++;toast('✅ +৳'+pay);return endJob()}
const a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
$('job').innerHTML=`<i style="display:inline-block;transform:rotate(${a}rad)">⬆</i> ${job.name} ${d|0}m ⏱${job.time|0}${d<5&&!drive?' · গাড়িতে উঠুন':''}`}
$('play').addEventListener('click',()=>{const today=new Date().toDateString();if(day!=today){day=today;gain(200,0);pop('🎁 দৈনিক বোনাস: ৳২০০ পেলেন!',[])}});
// v11
const stats=Object.assign({meters:0,jobs:0,coins:0,atm:''},S0.stats);
const nearATM=()=>!drive&&!onRide&&me.position.y<1.5&&Math.hypot(me.position.x-30,me.position.z-13)<3;
function atm(){const today=new Date().toDateString();pop(`🏧 ব্যালেন্স ৳${Math.floor(money)} · গাড়ি ${(stats.meters/1000).toFixed(1)}কিমি · মিশন ${stats.jobs} · কয়েন ${stats.coins}`,[[stats.atm==today?'আজকের বোনাস নেওয়া হয়েছে':'💰 সেভিংস বোনাস ৳১০০',()=>{if(stats.atm!=today){stats.atm=today;gain(100,10);SFX.coin()}}]])}
let photo=false,pose=0;
function setPhoto(v){photo=v;document.body.classList.toggle('photo',v);$('pbar').hidden=!v;if(v){yaw=me.rotation.y;pitch=.12}}
$('pic').onclick=()=>drive||onRide?toast('আগে নামুন'):setPhoto(true);$('pose').onclick=()=>pose=(pose+1)%4;$('px').onclick=()=>setPhoto(false);
$('shot').onclick=()=>{ren.render(scene,cam);try{const a=document.createElement('a');a.href=ren.domElement.toDataURL('image/png');a.download='charfasson-'+Date.now()+'.png';document.body.append(a);a.click();a.remove();toast('📸 ছবি সেভ হচ্ছে')}catch(e){toast('সেভ হয়নি')}};
let G0={};try{G0=JSON.parse(localStorage.getItem('charfasson_gfx'))||{}}catch(e){}
let gfx=G0.gfx||'auto',saver=!!G0.saver,scale=1,npcFar=60,drawn=0,count=0,since=performance.now(),boot=0;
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
bloomOn=level>1;if(bloomOn&&!composer)makeBloom();rain.geometry.setDrawRange&&rain.geometry.setDrawRange(0,[600,1600,2600,3600][level])}
function draw(dt){if(!scene.fog.isFogExp2)fx();const t=performance.now()/1000,p=me.position,[,hor,,,den,off]=PAL[tm],wetNow=tm=='Rain',dark=wetNow||tm=='Night',k=Math.min(1,dt*1.5);
WU.time.value=t;if(scene.fog.color.lerp){scene.fog.color.lerp(SU.hor.value,k);WU.fogColor.value.copy(scene.fog.color)}scene.fog.density+=((saver?den*1.6:den)-scene.fog.density)*k;WU.fogDensity.value=scene.fog.density;
sky.position.copy(cam.position);sun.position.set(p.x+off[0],p.y+off[1],p.z+off[2]);dir.value.set(...off).normalize();
if(TEX.road.mm)TEX.road.mm.roughness=wetNow?.4:1;
glows.forEach(s=>s.visible=dark);
[...parked,...traffic.map(o=>o.v)].forEach(v=>{if(!v.lit){const L={bus:3.6,bike:.95,car:1.85,micro:2.15}[v.kind]||1.45;v.lit=[spr(0xfff2c0,1.3,0,.85,L,v),spr(0xff2222,.8,0,.85,-L,v)]}const braking=drive&&v===ride&&(brake||keys.KeyS);v.lit[0].visible=dark;v.lit[1].visible=dark||braking;const z=braking?1.6:.8;v.lit[1].scale.set(z,z,1)});
if(drive&&Math.abs(speed)>4&&level){const s=puffs[pi++%puffs.length],a=ride.rotation.y;s.position.set(p.x-Math.sin(a)*1.6+Math.random()-.5,.25,p.z-Math.cos(a)*1.6+Math.random()-.5);s.material.color.set(wetNow?0xcfe6ff:0xc2a67a);s.life=.7}
puffs.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.position.y+=dt*.6;const z=1.6-s.life;s.scale.set(z,z,1);s.material.opacity=s.life*.6});
rings.forEach(m=>{m.visible=wetNow;m.life+=dt*1.6;if(m.life>1){m.life=0;m.position.set(p.x+Math.random()*24-12,p.y+.1,p.z+Math.random()*24-12)}const z=1+m.life*4;m.scale.set(z,1,z);m.material.opacity=.6*(1-m.life)});
const fast=drive?Math.max(0,Math.min(1,(Math.abs(speed)*3.6-50)/30)):0;cam.fov+=(65+fast*14-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();lines.style.opacity=fast*.7;
if(bloomOn&&composer){try{const key=vw+','+vh+','+ren.getPixelRatio();if(key!=ck){ck=key;composer.setPixelRatio(ren.getPixelRatio());composer.setSize(vw,vh)}composer.render(dt)}catch(e){console.warn(e);composer=null;bloomOn=false}}else ren.render(scene,cam)}
bake(scene,new Set([...cabs,...coins,beacon]));applyGfx();load(80);
try{frame(performance.now());window.booted=1}catch(e){showError(e)}
requestAnimationFrame(loop);
