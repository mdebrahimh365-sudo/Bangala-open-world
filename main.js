const $=id=>document.getElementById(id);
const isDesk=()=>matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>900;
const TIER={low:{pr:1,far:250,f:.4,h:.9,sh:0,npc:35,cap:8,grass:35,an:4},med:{pr:1.1,far:320,f:.85,h:1.5,sh:512,npc:45,cap:8,grass:55,an:8},ultra:{pr:1.5,far:450,f:.8,h:1.5,sh:1024,npc:80,cap:24,grass:90,an:8},max:{pr:2,far:600,f:.5,h:1.6,sh:isDesk()?2048:1024,npc:120,cap:999,grass:200,an:16}};
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false,powerPreference:'default'});const setPR=ren.setPixelRatio.bind(ren);ren.setPixelRatio=v=>{v=Math.max(1,Math.min(v,devicePixelRatio||1,2));if(Math.abs(v-ren.getPixelRatio())>.01)setPR(v)};ren.outputEncoding=THREE.sRGBEncoding;TEXS.forEach(t=>{t.anisotropy=ren.capabilities?ren.capabilities.getMaxAnisotropy():4;t.needsUpdate=true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.domElement.id='gl';document.body.prepend(ren.domElement);ren.setSize(window.innerWidth,window.innerHeight);
ren.domElement.addEventListener('webglcontextlost',()=>showError('WebGL context lost: ফোনের GPU মেমরি শেষ'));
const cam=new THREE.PerspectiveCamera(56,1,.3,240);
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
const coins=[[-18,2],[8,2],[8,-35],[30,68],[16,30],[-21,55],[-18,-.5,36],[8,-51]].map(([x,z,y])=>{const c=cyl(.5,.5,.1,gold,x,(y??(z==68?.6:z==2&&x==8?1.2:z==-51?1.5:0))+1,z);c.rotation.x=1.571;return c});
let ride=myRide;const parked=[myRide,...extra];
let money=500,hp=100,yaw=0,pitch=.38,mode=0,drive=false,speed=0,vy=0,sprint=false,mx=0,my=0,stepT=0,liftTo=null,last=performance.now();
const keys={};let zoomD=0;const ALIAS={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'},playing=()=>document.body.classList.contains('playing');
const tap=id=>{const b=$(id);if(b&&b.onpointerdown)b.onpointerdown({preventDefault(){}});if(b&&b.onpointerup)b.onpointerup({})};
onkeydown=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||!playing())return;const c=ALIAS[e.code]||e.code;if(c=='Space'||c=='Tab'||c=='F11'||ALIAS[e.code])e.preventDefault();
if((c=='KeyF'||c=='F11')&&!e.repeat){$('fs').onclick();return}if(c=='KeyL'&&!e.repeat){lockMouse();return}
if(c=='KeyG'&&!e.repeat){unlock();if($('phone').hidden)$('ph').onclick();else closePop();return}
if((c=='KeyM'||c=='Tab')&&!e.repeat){unlock();if(!$('big').hidden)closeMap();else $('map').onpointerdown();return}
if(paused)return;keys[c]=1;if(c.startsWith('Shift')){if(drive||BT.helm)keys.KeyN=1;else sprint=true}
if(e.repeat)return;if(c=='KeyE')action();if(c=='KeyV'&&drive)$('radio').onclick();if(/^Digit[1-4]$/.test(c)){mode=+c[5]-1;zoomD=0}if(c=='Space'&&!drive&&!BT.helm){if(swimSpot())dive();else if(!BT.on&&!swim&&!rider)jump()}
if(c=='KeyH'&&(drive||BT.helm))tap('b4');if(c=='KeyP'&&!BT.on)tap('b5');if(c=='KeyC')mode=(mode+1)%4};
onkeyup=e=>{const c=ALIAS[e.code]||e.code;keys[c]=0;if(c.startsWith('Shift')){keys.KeyN=0;sprint=false}};
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;sprint=false});
addEventListener('pointerdown',()=>SFX.init());
let jid=null;const joy=$('joy'),knob=joy.firstChild;
function stick(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const m=Math.hypot(x,y),l=Math.max(1,m),k=m<.16?0:Math.min(1,(m-.16)/.84)/m;mx=x*k;my=y*k;knob.style.transform=`translate(${x/l*35}px,${y/l*35}px)`}
joy.onpointerdown=e=>{if(jid!==null)return;jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};joy.onpointermove=e=>{if(e.pointerId==jid)stick(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{jid=null;mx=my=0;knob.style.transform=''};
let look=null;ren.domElement.onpointerdown=e=>{if(look||document.pointerLockElement||e.button==2)return;ren.domElement.setPointerCapture(e.pointerId);look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointermove=e=>{if(!look||look[0]!=e.pointerId)return;const k=$('sen').value*.001;yaw-=(e.clientX-look[1])*k;pitch=Math.max(-.3,Math.min(1.2,pitch+(e.clientY-look[2])*k));look=[e.pointerId,e.clientX,e.clientY]};ren.domElement.onpointerup=ren.domElement.onpointercancel=ren.domElement.onlostpointercapture=e=>{if(look&&look[0]==e.pointerId)look=null};
const nearLift=()=>Math.hypot(me.position.x+18,me.position.z+2.6)<1.8;
function action(){if(CS||liftTo!==null)return;if(window.vanAct&&window.vanAct())return;if(v24Act())return;if(v23Act())return;if(v19Act())return;if(extraAct())return;if(boatAct())return;if(onRide)return rideOff();if(fish)return reel();if(nearHome())return home();if(!drive&&!onRide&&nearWater()&&!nearRide())return cast();if(nearATM())return atm();const near=!drive&&nearRide();if(near)return rideOn(near);
if(drive){const a=ride.rotation.y,q=ride.position;
for(const [u,f] of [[1.9,0],[-1.9,0],[0,-4.5],[0,4.5],[3,0],[-3,0]]){const x=q.x+Math.cos(a)*u+Math.sin(a)*f,z=q.z-Math.sin(a)*u+Math.cos(a)*f,y=floorAt(x,z,q.y);
if(z<69&&z>-175&&Math.abs(x)<200&&!blocked(x,z,y,.35)&&!blocked((x+q.x)/2,(z+q.z)/2,y,.1)){drive=false;speed=gas=brake=0;SFX.door();ride.driver.visible=false;me.visible=true;me.position.set(x,y,z);vy=0;return}}}
else if(nearLift()){lift.position.y=me.position.y;closeAll(),$('floors').hidden=false}
else{const v=[...parked,...traffic.map(o=>o.v)].find(v=>v.position.distanceTo(me.position)<4.5);if(!v)return;
const i=traffic.findIndex(o=>o.v===v);if(i>=0){traffic.splice(i,1);parked.push(v)}
ride=v;drive=true;SFX.door();say(me,'ride');sprint=false;me.visible=false;v.driver.visible=true;yaw=v.rotation.y+Math.PI}}
let grounded=true;function jump(){if(!drive&&!onRide&&grounded){vy=6;SFX.jump()}}
let gas=0,brake=0;
$('b1').onpointerdown=()=>{if(drive||BT.helm)gas=1;else if(swimSpot())dive();else if(!BT.on&&!swim&&!rider)jump()};$('b2').onpointerdown=()=>{if(drive||BT.helm)brake=1;else sprint=true};
$('b1').onpointerup=$('b1').onpointercancel=()=>gas=0;$('b2').onpointerup=$('b2').onpointercancel=()=>{brake=0;sprint=false};
$('b3').onpointerdown=action;$('b4').onpointerdown=()=>BT.helm?SFX.launchHorn():SFX.horn(.25,ride.kind);
$('set').onclick=()=>{const o=$('menu').hidden;closeAll();$('menu').hidden=!o};$('cam').onclick=()=>mode=(mode+1)%4;$('snd').onclick=()=>{SFX.on=!SFX.on;$('snd').textContent=SFX.on?'🔊':'🔇';SFX.init();if(SFX.on)SFX.coin()};
$('q').onchange=e=>{gfx=e.target.value;saver=false;applyGfx();if(!isDesk()&&navigator.deviceMemory<=4&&(gfx=='ultra'||gfx=='max'))toast('৪GB র‍্যাম ফোনে ল্যাগ এড়াতে Low বা Medium রাখার পরামর্শ দেওয়া হলো।')};$('vol').oninput=e=>SFX.vol=+e.target.value;$('time').onchange=e=>{setTime(e.target.value);applyGfx()};
const floorAt=(x,z,y)=>FLOORS.reduce((h,f)=>x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.h<=y+.65?Math.max(h,f.h):h,0);
const overlap=(x,z,y,r,v)=>COL.find(c=>(v||!c.v)&&x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r&&y+.6<c.y1&&y+1.7>c.y0)||FLOORS.find(f=>f.g&&f.h>y+.65&&x>f.x0-r&&x<f.x1+r&&z>f.z0-r&&z<f.z1+r);
const blocked=(x,z,y,r,v)=>!!overlap(x,z,y,r,v);
function ext(o){if(o.userData.ext)return o.userData.ext;const a=o.rotation.y;o.rotation.y=0;o.updateMatrixWorld(true);const s=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());o.rotation.y=a;const hw=Math.max(.45,Math.min(1.4,s.x/2));return o.userData.ext={hw,hl:Math.max(hw,Math.min(4,s.z/2))}}
function probes(o){const e=ext(o),l=e.hl-e.hw,n=Math.max(1,Math.ceil(l/e.hw)),a=o.rotation.y,list=[];for(let i=-n;i<=n;i++)list.push([Math.sin(a)*l*i/n,Math.cos(a)*l*i/n]);return[list,e.hw]}
// push out along the shallowest axis
function unstick(p,ox,oz,r,v){for(let k=0;k<4;k++){const x=p.x+ox,z=p.z+oz,c=overlap(x,z,p.y,r,v);if(!c)return;const [a,b]=[[c.x0-r-x,0],[c.x1+r-x,0],[0,c.z0-r-z],[0,c.z1+r-z]].sort((m,n)=>Math.abs(m[0]+m[1])-Math.abs(n[0]+n[1]))[0];p.x+=a*1.001;p.z+=b*1.001}}
function move(o,dx,dz,r){const p=o.position,car=r>1,[list,pr]=car?probes(o):[[[0,0]],r];list.forEach(([a,b])=>unstick(p,a,b,pr,car));
const hit=(x,z)=>list.some(([a,b])=>blocked(x+a,z+b,p.y,pr,car)),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));
for(let i=0;i<n;i++){const x=Math.max(-200,Math.min(200,p.x+dx/n));if(!hit(x,p.z))p.x=x;const z=Math.max(-175,Math.min(186,p.z+dz/n));if(!hit(p.x,z))p.z=z}}
// v32: wheel spin, body roll, streetlight falloff, grass culling
setTimeout(()=>{// v34: wind, rust, wet road, splashes
const hook=(m,key,fn)=>{const prev=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null;m.onBeforeCompile=q=>{prev&&prev(q);fn(q)};m.customProgramCacheKey=()=>key+!!prev;m.needsUpdate=true};
const sway=(m,key,move)=>hook(m,key,q=>{q.uniforms.cT=CU;q.uniforms.cW=CW;q.vertexShader='uniform float cT,cW;\n'+q.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;\n#endif\n'+move+'mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;')});
const leaf=k=>'mvPosition.xz+=vec2(1.,.35)*sin(cT*1.8+mvPosition.x*.21+mvPosition.z*.13)*cW*'+k+'*position.y*position.y;';
const swayed=new Set();scene.traverse(o=>{const m=o.material;if(!m||swayed.has(m))return;
if(o.isInstancedMesh&&GRASS.includes(o)){swayed.add(m);sway(m,'grass',leaf('.12'))}
else if(o.isInstancedMesh&&m.userData.leaf||o.isInstancedMesh&&m.color&&m.color.g>m.color.r*1.3&&m.color.g>m.color.b*1.2&&!o.geometry.type.startsWith('Sphere')){swayed.add(m);sway(m,'leaf',leaf('.0018'))}
else if(m===wireM||o.isLineSegments&&o!==rain){swayed.add(m);sway(m,'wire','mvPosition.z+=sin(cT*1.8+mvPosition.x*.3)*cW*.04;')}});
const rust=(m,amt)=>m&&hook(m,'rust'+amt,q=>{q.vertexShader='varying vec3 rP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrP=transformed;\n#ifdef USE_INSTANCING\nrP=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif');
q.fragmentShader='varying vec3 rP;float rH(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float rN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(1.,0.);return mix(mix(mix(rH(i),rH(i+e.xyy),f.x),mix(rH(i+e.yxy),rH(i+e.xxy),f.x),f.y),mix(mix(rH(i+e.yyx),rH(i+e.xyx),f.x),mix(rH(i+e.yxx),rH(i+e.xxx),f.x),f.y),f.z);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat rr=smoothstep(.6,.8,rN(rP*vec3(5.,2.2,5.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.08,.03),rr*'+amt+');diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42),step(.91,rN(rP*13.))*'+amt+');')});
rust(window.poleM,'.8');rust(iron,'.7');rust(M(0x9fb0b8),'.65');[0xe0a11b,0x0f7a4a,0x1f9d55].forEach(c=>rust(CP[c],'.4'));
const rm=TEX.road.mm,dry=rm&&{c:rm.color.clone(),m:rm.metalness},rainFx=new THREE.InstancedMesh(new THREE.RingGeometry(.6,1,10).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xcfe0f5,transparent:true,opacity:.45,depthWrite:false}),110),rainPts=Array.from({length:110},(_,i)=>({x:0,y:0,z:0,a:i/110})),sd=new THREE.Object3D();rainFx.frustumCulled=false;scene.add(rainFx);let wetT=0;
ANIM.push(t=>{const dt=Math.max(0,Math.min(.05,t-wetT));wetT=t;const wet=$('time').value=='Rain';if(rm){rm.roughness=wet?.42:1;rm.metalness=wet?.25:dry.m;rm.color.copy(dry.c).multiplyScalar(wet?.6:1)}rainFx.visible=wet&&level>0;if(!rainFx.visible)return;
rainPts.forEach((d,i)=>{d.a+=dt*3;if(d.a>1){d.a%=1;d.x=me.position.x+(Math.random()-.5)*28;d.z=me.position.z+(Math.random()-.5)*28;d.y=floorAt(d.x,d.z,me.position.y)+.085}sd.position.set(d.x,d.y,d.z);sd.scale.setScalar(.04+d.a*.2);sd.updateMatrix();rainFx.setMatrixAt(i,sd.matrix)});rainFx.instanceMatrix.needsUpdate=true});

// v35: crowd variety
npcs.forEach((n,i)=>{n.sp=.7+(i*37%11)/16;const h=.9+(i*53%9)/45,w=.93+(i*29%7)/45;n.h.scale.multiply(new THREE.Vector3(w,h,w))});
// steam, exhaust, road dust
const fumes=Array.from({length:48},()=>{const s=spr(0xffffff,.3,0,-5,0,scene,false);s.life=0;s.visible=false;return s});let fi2=0,emit=0,fT=0;
const puff=(x,y,z,hex,size,life,op,rise)=>{const s=fumes[fi2++%48];s.position.set(x,y,z);s.material.color.set(hex);Object.assign(s,{life,max:life,size,op,rise})};
const POTS=[[-62.7,1.35,29.3],[-108.7,1.35,11.3],[14.5,1.4,30.4],[61.5,1.4,30.4]],was=new Map();
// puddles
const pc=document.createElement('canvas');pc.width=pc.height=64;const pg=pc.getContext('2d');pg.fillStyle='#000';pg.fillRect(0,0,64,64);pg.filter='blur(5px)';pg.fillStyle='#fff';pg.beginPath();pg.ellipse(32,32,22,18,0,0,7);pg.fill();
const pud=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x56646e,metalness:.85,roughness:.16,transparent:true,opacity:.8,depthWrite:false,alphaMap:new THREE.CanvasTexture(pc),polygonOffset:true,polygonOffsetFactor:-5}),90),po=new THREE.Object3D();
for(let i=0;i<90;i++){const R=Math.random,side=(R()<.5?-1:1)*(1.2+R()*2.6);if(i<65)po.position.set(-195+i*6+R()*4,.062,20+side);else po.position.set(40+side,.062,-165+(i-65)*9+R()*5);po.rotation.y=i<65?0:Math.PI/2;po.scale.set(1.2+R()*2.8,1,.5+R()*1.1);po.updateMatrix();pud.setMatrixAt(i,po.matrix)}pud.frustumCulled=false;scene.add(pud);
ANIM.push(t=>{const dt=Math.max(0,Math.min(.05,t-fT));fT=t;const time=$('time').value,wet=time=='Rain';pud.visible=wet;
// 94 cool shadow fill, warm key light
hemi.color.set(time=='Sunset'?0x9fb0ff:time=='Night'?0x6f86c8:0xc2d6ff);hemi.groundColor.set(0x5c5648);sun.color.set(time=='Sunset'?0xff8a45:time=='Night'?0x8899ff:wet?0xdde6ee:0xffe4bc);
emit-=dt;const go=emit<0&&level>0;if(go){emit=.14;POTS.forEach(([x,y,z])=>{if(Math.hypot(me.position.x-x,me.position.z-z)<35)puff(x,y,z,0xf2f2f2,.25,1.6,.35,.6)})}
[...traffic.map(o=>o.v),...(drive?[ride]:[])].forEach(v=>{const p=v.position,o=was.get(v)||{x:p.x,z:p.z,s:0};if(dt)o.s=Math.hypot(p.x-o.x,p.z-o.z)/dt;o.x=p.x;o.z=p.z;was.set(v,o);if(!go||v.kind=='bike'&&o.s<4||p.distanceTo(me.position)>40)return;const a=v.rotation.y,b=v.kind=='bus'?3.8:1.8,x=p.x-Math.sin(a)*b,z=p.z-Math.cos(a)*b;
puff(x+Math.cos(a)*.5,.5,z-Math.sin(a)*.5,0x8a8a8a,.2,.9,.3,.5);if(o.s>4&&v!==ride)puff(x,.25,z,wet?0xcfe6ff:0xc2a67a,.5,.8,.4,wet?.9:.4)});
fumes.forEach(s=>{s.life-=dt;s.visible=s.life>0;if(!s.visible)return;s.position.y+=dt*s.rise;const k=1-s.life/s.max,z=s.size*(1+k*3);s.scale.set(z,z,1);s.material.opacity=s.op*(1-k)})});
// v36: prompts 9,12,18,32,37,51,60,65,76
{const R=(a,b)=>a+Math.random()*(b-a);
// 32 peeling plaster, painted walls only
const peeled=new Set();scene.traverse(o=>{const m=o.material;if(!m||m.map!==TEX.plaster||peeled.has(m))return;peeled.add(m);hook(m,'peel',q=>{q.vertexShader='varying vec3 pP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npP=transformed;');q.fragmentShader='varying vec3 pP;float pH(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float pN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1.,0.)),f.x),mix(pH(i+vec2(0.,1.)),pH(i+1.),f.x),f.y);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 pu=vec2(pP.x+pP.z,pP.y);float pl=smoothstep(.73,.77,pN(pu*.8)*.75+pN(pu*4.)*.25)*(1.-smoothstep(3.,6.,pP.y));float mo=max(step(.86,fract(pP.y*6.)),step(.93,fract(pu.x*2.5+floor(pP.y*6.)*.5)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.22,.065,.035),vec3(.32,.28,.23),mo),pl);')})});
// 37 hand-painted vehicle art
const art=txt=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#10337a';g.fillRect(0,0,256,128);g.strokeStyle='#ffd23f';g.lineWidth=8;g.strokeRect(4,4,248,120);[[40,42],[216,42],[40,96],[216,96]].forEach(([x,y],i)=>{for(let j=0;j<8;j++){g.fillStyle=i%2?'#ff4f81':'#ff8c1a';g.beginPath();g.arc(x+Math.cos(j*.785)*14,y+Math.sin(j*.785)*14,9,0,7);g.fill()}g.fillStyle='#fff176';g.beginPath();g.arc(x,y,9,0,7);g.fill()});for(let j=0;j<11;j++){g.fillStyle=['#12b886','#4dd4ff','#ff4f81'][j%3];g.beginPath();g.ellipse(128+Math.cos(3.14+j*.314)*52,72+Math.sin(3.14+j*.314)*44,7,13,j*.314-1.57,0,7);g.fill()}g.fillStyle='#fff';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(txt,128,104);return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.45})};
const A=[art('মায়ের দোয়া'),art('চরফ্যাশন এক্সপ্রেস'),art('আল্লাহ ভরসা')];
VEHS.forEach((v,i)=>{const bus=v.kind=='bus';if(!bus&&v.kind!='auto'&&v.kind!='cng')return;const m=A[bus?1:i%2*2],W=bus?2.6:1.6,L=bus?7:2.8;[[0,-L/2-.012,3.1416,W-.1],[W/2+.012,0,1.5708,L-.3],[-W/2-.012,0,-1.5708,L-.3]].forEach(([x,z,r,w])=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,.62),m);q.position.set(x,.8,z);q.rotation.y=r;v.body.add(q)})});
// 60 laundry and flower pots at village houses
[[-62,-18],[-76,-28],[-104,-14],[-68,-44],...spots.filter((_,i)=>i%3==0).slice(0,4)].forEach(([x,z])=>{const X=x-4.4;[-1.8,1.8].forEach(d=>{cyl(.05,.05,2.1,M(0x6b4a2b),X,1.05,z+d);pillar(X,z+d,.08,2.1)});box(.02,.02,3.6,M(0x222222),X,2.02,z);[-1.1,0,1.1].forEach((d,i)=>flagCloth(.8,.85,{c:[0xd81b60,0xf9f6ee,0x1e88e5][i]},X,1.58,z+d,scene,1).rotation.y=1.5708);[-2.4,2.4].forEach(d=>{cyl(.2,.14,.32,M(0xa9492f),x+d,.51,z+2.45);ball(.22,M(0x2f7d32),x+d,.82,z+2.45)})});
// 51 stones and gravel
const st=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.09),M(0x97928a,{flatShading:true}),700),so=new THREE.Object3D();for(let i=0;i<700;i++){const s=R(.3,1.4);if(i<500)so.position.set(R(-198,198),.05,(i%2?27.2:12.8)+R(-.5,.5));else so.position.set(40+(i%2?5.6:-5.6)+R(-.5,.5),.05,R(-170,8));so.scale.set(s,s*.6,s);so.rotation.set(R(0,3),R(0,6),0);so.updateMatrix();st.setMatrixAt(i,so.matrix)}st.frustumCulled=false;scene.add(st);
// 65 far background layer
const far=new THREE.MeshBasicMaterial({color:0x4a6670});for(let i=0;i<90;i++){const side=i%3,a=side==0?-228:side==1?228:R(-220,220),b=side==2?-212:R(-190,60),h=R(5,13);if(i%5)add(new THREE.ConeGeometry(R(3,6),h,6),far,a,h/2,b);else box(R(6,11),h,6,far,a,h/2,b)}
[[-120,-214],[150,-214]].forEach(([x,z])=>{cyl(.3,.9,34,far,x,17,z);for(let y=26;y<34;y+=3)box(3,.4,.4,far,x,y,z)});
// 76 animals: cows, goats, dogs, ducks
const beast=(hex,s,x,z)=>{const g=new THREE.Group(),m=M(hex);g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);box(.6,.6,1.3,m,0,.85,0,g);const hd=new THREE.Group();hd.position.set(0,1.05,.65);g.add(hd);box(.34,.34,.45,m,0,.1,.2,hd);[-.14,.14].forEach(d=>box(.06,.2,.06,M(0x3b2b20),d,.34,.1,hd));box(.07,.55,.07,m,0,.8,-.72,g);const legs=[[-.22,-.48],[.22,-.48],[-.22,.48],[.22,.48]].map(([a,b])=>{const l=new THREE.Group();l.position.set(a,.6,b);g.add(l);box(.14,.6,.14,m,0,-.3,0,l);return l});return{g,hd,legs,x,z,t:0,sp:0,d:R(0,6)}};
const herd=[beast(0x8d5a34,1.25,-84,-22),beast(0xd9d2c5,1.2,-96,-36),beast(0x2b2b2b,.65,-72,-37),beast(0xe8e2d4,.6,-57,-27),beast(0x6d4c33,.62,-110,-20),beast(0xb8864e,.55,-18,11),beast(0x4e3a2a,.55,62,11.5)];
const ducks=[0,1,2,3].map(()=>{const g=new THREE.Group(),w=M(0xf7f4ea);scene.add(g);ball(.2,w,0,.08,0,g).scale.set(1,.7,1.4);ball(.11,w,0,.3,.22,g);box(.08,.05,.12,M(0xf59e0b),0,.29,.36,g);return g});
// 9 shop light spill, 18 low water mist
const spill=SHOPS.map(([x,z],i)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(8,6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:dotT,color:[0xffc36b,0xbfe0ff,0xffd9a0][i%3],transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));q.position.set(x,.17,z-4);scene.add(q);return q});
const mist=Array.from({length:18},(_,i)=>{const s=spr(0xdfe8ee,1,i<14?-90+i*16:-58+(i-14)*2,.7,i<14?R(78,110):R(38,46),scene,false);s.scale.set(i<14?14:6,i<14?2.4:1.2,1);return s});
let hT=0;ANIM.push(t=>{const dt=Math.max(0,Math.min(.05,t-hT));hT=t;const time=$('time').value,p=me.position;
mist.forEach((s,i)=>{s.material.opacity=time=='Day'?.05:.13;s.position.x+=Math.sin(t*.1+i)*dt*.3});
spill.forEach(q=>q.visible=lamp.emissiveIntensity>0);if(time=='Night')NEON.forEach((m,i)=>{if(i%7==3)m.emissiveIntensity=Math.random()<.04?.2:1.1});
herd.forEach((a,i)=>{const q=a.g.position,near=Math.hypot(q.x-p.x,q.z-p.z)<3.5;a.t-=dt;if(near){a.d=Math.atan2(q.x-p.x,q.z-p.z);a.sp=2.4;a.t=1}else if(a.t<0){a.t=R(2,6);a.sp=Math.random()<.55?0:.5;a.d=Math.hypot(a.x-q.x,a.z-q.z)>6?Math.atan2(a.x-q.x,a.z-q.z):R(0,6.28)}
if(a.sp){const x=q.x+Math.sin(a.d)*a.sp*dt,z=q.z+Math.cos(a.d)*a.sp*dt;if(blocked(x,z,0,.7))a.d+=1.6;else{q.x=x;q.z=z}}a.g.rotation.y=a.d;a.hd.rotation.x=a.sp?0:.7+Math.sin(t*3+i)*.1;a.legs.forEach((l,j)=>l.rotation.x=a.sp?Math.sin(t*(3+a.sp*3)+(j==1||j==2?3.14:0))*.5:0)});
ducks.forEach((g,i)=>{const a=t*(.16+i*.02)+i*1.7,r=3+i;g.position.set(-55+Math.cos(a)*r,.14+Math.sin(t*2+i)*.02,42+Math.sin(a)*r);g.rotation.y=-a})})}
// v37: prompts 20,35,41,50,56,57,63,84,85
{const R=(a,b)=>a+Math.random()*(b-a);
// 35 glass reflection and smudges
const sm=document.createElement('canvas');sm.width=sm.height=128;const sg=sm.getContext('2d');sg.fillStyle='#222';sg.fillRect(0,0,128,128);for(let i=0;i<14;i++){sg.fillStyle='rgba(190,190,190,.3)';sg.beginPath();sg.ellipse(R(0,128),R(0,128),R(4,18),R(2,8),R(0,3),0,7);sg.fill()}Object.assign(glass,{roughness:.55,roughnessMap:new THREE.CanvasTexture(sm),envMapIntensity:1.6,opacity:.32,needsUpdate:true});
// 41 light through leaves
const leafM=new Set();scene.traverse(o=>{const m=o.material;if(o.isInstancedMesh&&m.emissive&&(m.userData.leaf||m.color.g>m.color.r*1.3&&m.color.g>m.color.b*1.2&&!o.geometry.type.startsWith('Sphere')))leafM.add(m)});
// 56 real goods at the shop fronts
SHOPS.forEach(([x,z],i)=>{const e=i%2?1:-1,X=x+e*3.3,Z=z-3.9;[0,.55].forEach(d=>{cyl(.2,.26,.6,M(0xc9b27c),X-e*d,.45,Z);ball(.19,M([0xf4efe2,0xd98b2b,0x8b2e1f][(i+d*2|0)%3]),X-e*d,.76,Z)});pillar(X-e*.27,Z,.45,.8);
const bx=x-e*3;box(.04,.5,.04,M(0x5d3f24),bx,2.75,Z+.3);for(let j=0;j<14;j++)ball(.07,M(0xf2c531),bx+Math.cos(j*1.4)*.14,2.55-j*.022,Z+.3+Math.sin(j*1.4)*.14).scale.set(1,1.9,1);
for(let j=0;j<8;j++)box(.2,.3,.05,M([0xe53935,0x1e88e5,0xfdd835,0x43a047][(i+j)%4]),x-.9+j*.25,2.85-(j%2)*.04,Z+.35)});
// 63 someone was just here
[[-62,29],[-108,11]].forEach(([x,z])=>{[-.2,.25,.7].forEach(d=>{cyl(.06,.045,.12,M(0xf7f7f2),x+d,.96,z-.05);cyl(.045,.045,.01,M(0xa0662a),x+d,1.025,z-.05)});box(.5,.012,.36,M(0xdcd8cc),x-.5,.52,z-1.3).rotation.y=.4;[0,.22].forEach(d=>box(.13,.05,.32,M(0x1f3a68),x+.6+d,.04,z-1.75).rotation.y=.2-d);
const bm=M(0x20262b),bx=x+2.3;[-.55,.55].forEach(d=>add(new THREE.TorusGeometry(.36,.035,6,18),bm,bx+d,.38,z));box(1.1,.05,.05,bm,bx,.62,z);box(.05,.55,.05,bm,bx+.5,.66,z);box(.28,.07,.12,bm,bx-.25,.82,z);box(.05,.25,.05,bm,bx-.25,.68,z);solid(bx-.95,bx+.95,z-.15,z+.15,1)});
// 57 readable local signs
[[-132,'রিকশা স্ট্যান্ড','#0a6b3b'],[68,'সামনে বাজার, ধীরে চালান','#b3202a'],[108,'এখানে ময়লা ফেলিবেন না','#173f8a'],[-160,'স্বাগতম চরফ্যাশন','#7b2cbf']].forEach(([x,t,c])=>{[-1.3,1.3].forEach(d=>{cyl(.06,.06,2.4,grey,x+d,1.2,12.4);pillar(x+d,12.4,.08,2.4)});board(t,x,2.6,12.4,3.4,c)});
// 50 footprints and wheel tracks on soft ground
const prints=new THREE.InstancedMesh(new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2e2317,transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),160),po=new THREE.Object3D();prints.frustumCulled=false;po.scale.set(0,0,0);po.updateMatrix();for(let i=0;i<160;i++)prints.setMatrixAt(i,po.matrix);scene.add(prints);let pn=0,lx=0,lz=0;
const stamp=(x,z,a,w,l)=>{po.position.set(x,.022,z);po.rotation.y=a;po.scale.set(w,1,l);po.updateMatrix();prints.setMatrixAt(pn++%160,po.matrix);prints.instanceMatrix.needsUpdate=true};
// 20 fireflies and moths at night
const home=[];for(let i=0;i<60;i++)home.push(i<30?[R(-65,-44),R(.5,2),R(32,53),.9]:[R(-120,-55),R(.5,2),R(-45,-8),.9]);LP.slice(4,16).forEach(([x,z])=>{for(let i=0;i<5;i++)home.push([x,4.9,z,.45])});
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(home.length*3,3));const flies=new THREE.Points(fg,new THREE.PointsMaterial({color:0xd8ff7a,size:.14,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));flies.frustumCulled=false;scene.add(flies);
// 84, 85 nature sounds that fade with distance
const note=(f0,f1,dur,vol,at=0,type='sine')=>{const c=SFX.c;if(!c||!SFX.on||vol<.003)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.2);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(SFX.out);o.start(t);o.stop(t+dur+.02)};
let next=3,fT=0;ANIM.push(t=>{const dt=Math.max(0,Math.min(.05,t-fT));fT=t;const p=me.position,time=$('time').value,night=time=='Night';
leafM.forEach(m=>m.emissive.setHex(time=='Day'?0x0b1a04:time=='Sunset'?0x1c1503:0));
const moved=Math.hypot(p.x-lx,p.z-lz);if(moved>(drive?.45:.7)){const a=drive?ride.rotation.y:me.rotation.y,soft=floorAt(p.x,p.z,p.y)<.02&&p.y<.05&&Math.abs(p.z-20)>8&&Math.abs(p.x-40)>6&&Math.abs(p.z+93)>6&&Math.abs(p.x+90)>6;if(soft&&moved<3&&!swim){const sx=Math.cos(a),sz=-Math.sin(a);if(drive)[-.75,.75].forEach(s=>stamp(p.x+sx*s,p.z+sz*s,a,.11,.3));else{const s=pn%2?.14:-.14;stamp(p.x+sx*s,p.z+sz*s,a,.08,.16)}}lx=p.x;lz=p.z}
flies.visible=night;if(night){const q=fg.attributes.position;home.forEach(([x,y,z,r],i)=>q.setXYZ(i,x+Math.sin(t*(.7+i%5*.2)+i)*r,y+Math.sin(t*1.3+i*2)*r*.4,z+Math.cos(t*(.9+i%3*.3)+i)*r));q.needsUpdate=true}
if(t<next||titled||time=='Rain')return;next=t+(night?R(.8,1.8):R(2.5,6));const near=(x,z,d)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/d);
if(night){for(let i=0;i<6;i++)note(4200,4100,.05,.025,i*.08)}else if(Math.random()<.7){const f=R(2200,3200);[0,.14,.28].forEach(d=>note(f,f*R(1.1,1.5),.1,.04,d))}else[0,.35].forEach(d=>note(620,430,.22,.03,d,'sawtooth'));
if(Math.random()<.4)note(150,105,1.1,.12*near(-90,-29,40),.2,'sawtooth');if(Math.random()<.5)[0,.18].forEach(d=>note(520,330,.12,.08*near(-55,42,30),d,'square'))})}

},0);
// breathing and idle sway
function idle(t){[me,...npcs.map(n=>n.h),...cops.filter(c=>!c.van).map(c=>c.h)].forEach((h,i)=>{if(!h.body)return;const p=h.position,still=Math.hypot(p.x-(h.px??p.x),p.z-(h.pz??p.z))<.004;h.px=p.x;h.pz=p.z;h.body.scale.y=1+(still?Math.sin(t*1.9+i)*.015:0);if(still&&!(h===me&&(swim||dance>0))&&Math.abs(h.body.rotation.z)<.04)h.body.rotation.z=Math.sin(t*.8+i*1.7)*.025})}
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const gp=(list,size)=>{const geo=new THREE.BufferGeometry(),pos=[],cl=[],k=new THREE.Color();list.forEach(([x,y,z,h])=>{pos.push(x,y,z);k.set(h);cl.push(k.r,k.g,k.b)});geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));const p=new THREE.Points(geo,new THREE.PointsMaterial({size,map:glowT,vertexColors:true,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(p);return p};
const towerL=[];for(let y=4;y<35;y+=3.5)[-6.2,6.2].forEach(d=>towerL.push([TX+d,y,3.2,y%7<3.5?0x55e0ff:0xffffff]));towerL.push([TX,LV[8]+14,-.5,0xff3344]);
const ledP=gp(towerL,1.6);
const hlM=new THREE.SpriteMaterial({map:glowT,color:0xfff0c8,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending});
ANIM.push(()=>{const on=lamp.emissiveIntensity>0;ledP.visible=on;
VEHS.forEach(g=>{if(!g.hl){const s=new THREE.Box3().setFromObject(g.body).getSize(new THREE.Vector3()),L=g.kind=='bus'?3.55:g.kind=='car'?1.85:g.kind=='micro'?2.15:g.kind=='bike'?.95:1.45;g.hl=(g.kind=='bike'?[0]:[-.55,.55]).map(x=>{const q=new THREE.Sprite(hlM);q.position.set(x,.85,L);q.scale.set(1,1,1);g.body.add(q);return q})}const lit=on&&(g.driver.visible||drive&&g===ride);g.hl.forEach(q=>q.visible=lit)});
if(window.bloomP){bloomP.strength=on?.3:0;bloomP.threshold=.9}});
const lampL=[0,1].map(()=>{const l=new THREE.PointLight(0xffc070,0,14,2);scene.add(l);return l});let lampT=0;
ANIM.push(t=>{const dt=t-lampT;lampT=t;if(dt<=0||dt>.2)return;const ease=1-Math.exp(-8*dt),cl=(v,m)=>Math.max(-m,Math.min(m,v));
VEHS.forEach(g=>{const p=g.position,a=g.rotation.y,l=g.last||(g.last={x:p.x,z:p.z,a,v:0});let d=(p.x-l.x)*Math.sin(a)+(p.z-l.z)*Math.cos(a);if(Math.abs(d)>3)d=0;g.wheels.forEach(w=>w.rotation.x=(w.rotation.x+d/.4)%(Math.PI*2));
const v=d/dt,w=Math.atan2(Math.sin(a-l.a),Math.cos(a-l.a))/dt,roll=cl(v*w*.006,.08);
if(drive&&g===ride)g.body.rotation.x=g.body.rotation.z=0;else if(g.kind=='bike')g.rotation.z+=(-roll*3-g.rotation.z)*ease;else{g.body.rotation.z+=(roll-g.body.rotation.z)*ease;g.body.rotation.x+=(cl(-(v-l.v)/dt*.003,.04)-g.body.rotation.x)*ease}
l.x=p.x;l.z=p.z;l.a=a;l.v=v});
const m=me.position,near=LP.map((q,i)=>[(q[0]-m.x)**2+(q[1]-m.z)**2,i]).sort((x,y)=>x[0]-y[0]);
lampL.forEach((s,n)=>{const i=near[n][1];s.position.set(LP[i][0],4.8,LP[i][1]);s.color.setHex([0xffb860,0xffcf85,0xffe0ad][i%3]);s.intensity=lamp.emissiveIntensity*1.3});
GRASS.forEach(n=>n.visible=Math.abs(n.userData.cx-cam.position.x)<85)});
// v31: mosque shoe rack
let bare=false,wasIn=false;
const shoeBtn=document.createElement('button'),shoeTag=document.createElement('div');shoeBtn.id='shoe';shoeTag.id='barefoot';shoeTag.textContent='🦶 খালি পা';shoeBtn.hidden=shoeTag.hidden=true;document.body.append(shoeBtn,shoeTag);
shoeBtn.onclick=()=>{bare=!bare;toast(bare?'জুতা তাকে রাখা হলো':'জুতা পরা হলো')};
$('menu').addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});
ANIM.push(()=>{const p=me.position,on=!titled&&!CS&&!drive&&!BT.on,inside=on&&p.x>-5&&p.x<25&&p.z>-13&&p.z<6.8&&p.y>1,near=on&&p.x>1&&p.x<22&&p.z>=6.8&&p.z<13;
if(inside&&!wasIn&&!bare){const m='মসজিদে ঢোকার আগে জুতা খুলে নিন';toast(m);SFX.say(m,1)}wasIn=inside;
if(bare&&(drive||Math.hypot(p.x-10,p.z)>35)){bare=false;toast('জুতা পরা হলো')}
shoeBtn.hidden=!(near||inside&&!bare&&p.z>3);shoeBtn.textContent=bare?'জুতা পরুন / Wear Shoes':'জুতা খুলুন / Take Off Shoes';shoeTag.hidden=!bare||titled});
// keep the third-person camera in front of walls and above ground
function camClip(){const p=me.position,c=cam.position,ay=p.y+1.4,N=40;for(let i=1;i<=N;i++){const k=i/N,x=p.x+(c.x-p.x)*k,y=ay+(c.y-ay)*k,z=p.z+(c.z-p.z)*k;if(COL.some(b=>!b.s&&!b.v&&x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2&&y>b.y0&&y<b.y1+.2)){const s=Math.max(.04,(i-1.5)/N);c.set(p.x+(c.x-p.x)*s,ay+(c.y-ay)*s,p.z+(c.z-p.z)*s);break}}if(c.y<.4)c.y=.4}
const mc=$('map').getContext('2d'),md=Math.min(devicePixelRatio||1,3);$('map').width=$('map').height=120*md;mc.scale(md,md);
function minimap(p){const s=.9;mc.setTransform(md,0,0,md,0,0);mc.fillStyle='#4c8c38';mc.fillRect(0,0,120,120);
const X=x=>60+(x-p.x)*s,Z=z=>60+(z-p.z)*s,d=(x,z,w,h,c)=>{mc.fillStyle=c;mc.fillRect(X(x-w/2),Z(z-h/2),w*s,h*s)};
d(0,115,440,90,'#2f86c8');d(35,172.5,50,25,'#e3c887');d(30,74,3,8,'#8a6a44');d(30,156,3,8,'#8a6a44');
BLOCKS.forEach(b=>d(...b));d(0,20,400,10,'#333');d(40,-52,10,235,'#333');d(0,20,400,.8,'#ffd23f');
d(8,-35,34,21,'#9be15d');d(10,-3,30,20,'#1747c4');d(-18,0,10,10,'#fff');d(63,21,9,7,'#e67e22');d(30,68,14,5,'#bbb');d(LN.position.x,LN.position.z,20,8,'#e33');
mc.font='11px sans-serif';mc.textAlign='center';mc.textBaseline='middle';[['🗼',-18,0],['🕌',10,-3],['⚽',8,-35],['🛒',63,21],['⚓',30,68],['🏝',35,172]].forEach(([t,x,z])=>mc.fillText(t,X(x),Z(z)));
if(way){const c=v=>Math.max(10,Math.min(110,v));mc.fillStyle='#ff0';mc.beginPath();mc.arc(c(X(way[0])),c(Z(way[1])),4,0,7);mc.fill()}
rem.forEach(q=>{mc.fillStyle='#1e90ff';mc.beginPath();mc.arc(Math.max(8,Math.min(112,X(q.h.position.x))),Math.max(8,Math.min(112,Z(q.h.position.z))),4,0,7);mc.fill()});if(meet){mc.strokeStyle='#38d6ff';mc.lineWidth=3;mc.beginPath();mc.arc(Math.max(8,Math.min(112,X(meet.x))),Math.max(8,Math.min(112,Z(meet.z))),6,0,7);mc.stroke()}miniRoute(X,Z);mc.save();mc.translate(60,60);mc.rotate(-(drive?ride:me).rotation.y);mc.fillStyle='#ff1744';mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.beginPath();mc.moveTo(0,9);mc.lineTo(-6,-6);mc.lineTo(0,-3);mc.lineTo(6,-6);mc.closePath();mc.fill();mc.stroke();mc.restore()}
function loop(now){requestAnimationFrame(loop);if(saver&&now-drawn<31)return;drawn=now;try{perf(now);if(screenW()!=vw||screenH()!=vh)resize();frame(now)}catch(e){showError(e)}}
function frame(now){let dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;if(paused){if(dirty){dirty=0;ren.render(scene,cam)}return}if(CS){mx=my=gas=brake=0;sprint=false;for(const c in keys)keys[c]=0;if(CS.slow)dt*=.3}if(freeze>0){freeze-=dt;return}
const ix=mx+(keys.KeyD||0)-(keys.KeyA||0),iz=my+(keys.KeyS||0)-(keys.KeyW||0);
if(onRide){}else if(drive){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4;speed+=((g?(ride.top||12)*(1+(tune.e||0)*.15)*(nitro?1.6:1):b?-4:0)-speed)*dt*(b?3:1);if(keys.Space)speed*=Math.exp(-6*dt);
ride.rotation.y-=ix*dt*1.8*Math.max(-1,Math.min(1,speed/5));const px=ride.position.x,pz=ride.position.z,dx=Math.sin(ride.rotation.y)*speed*dt,dz=Math.cos(ride.rotation.y)*speed*dt;
move(ride,dx,dz,1.2);if(Math.hypot(ride.position.x-px,ride.position.z-pz)<Math.hypot(dx,dz)*.5)speed*=.8;
if(ride.position.z>69){ride.position.z=69;speed=0}ride.position.y=floorAt(ride.position.x,ride.position.z,ride.position.y);me.position.copy(ride.position);if(look===null)yaw+=Math.atan2(Math.sin(ride.rotation.y+Math.PI-yaw),Math.cos(ride.rotation.y+Math.PI-yaw))*dt*2}
else if(rider){}
else if(swim){swimStep(dt,ix,iz,t)}
else if(BT.on){boatStep(dt,ix,iz,t)}
else if(liftTo!==null){const d=liftTo-lift.position.y;lift.position.y+=Math.sign(d)*Math.min(Math.abs(d),7*dt);me.position.set(-18,lift.position.y,-2.6);if(Math.abs(d)<.01){me.position.set(-18,liftTo,-.5);liftTo=null;vy=0}}
else{const l=Math.hypot(ix,iz),v=(sprint||keys.ShiftLeft?8:4)*dt*(boost>0?1.5:1);
if(l>.1){const dx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))/Math.max(1,l),dz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))/Math.max(1,l);move(me,dx*v,dz*v,.3);me.rotation.y=Math.atan2(dx,dz);const ph=Math.floor(t*(sprint?13:9)/Math.PI+.5);if(ph!==stepT&&grounded){stepT=ph;const q=me.position;SFX.step(q.y>.1||Math.abs(q.z-20)<6.5||Math.abs(q.x-40)<5.5||Math.abs(q.x+90)<5||Math.abs(q.z+100)<5)}}
const f=floorAt(me.position.x,me.position.z,me.position.y);vy-=18*dt;me.position.y+=vy*dt;grounded=me.position.y<=f;if(grounded){me.position.y=f;vy=0}
walk(me,t*(sprint?13:9),l>.1?.7:0);if(!grounded){me.limbs[0].rotation.x=-.7;me.limbs[0].low.rotation.x=1.2;me.limbs[1].low.rotation.x=.6}
if(punchT>0){punchT-=dt;const L=me.limbs,e=Math.sin((1-Math.max(0,punchT)/.36)*2.7);if(kick){L[1].rotation.x=-1.65*e;L[1].low.rotation.x=1.2*(1-e);me.body.rotation.y=.35*e;L[2].rotation.x=.6*e;L[3].rotation.x=-.9*e}else{me.body.rotation.y=-.65*e;L[2].rotation.x=-1.6*e;L[2].low.rotation.x=-1.5*(1-e);L[3].rotation.x=-.6*e;L[3].low.rotation.x=-1.8*e;L[1].rotation.x=.35*e}}me.rotation.x=sprint&&l>.1?.18:0}
traffic.forEach(o=>{const p=o.v.position,ahead=(me.position.x-p.x)*o.dir,near=Math.abs(me.position.z-p.z)<1.8&&me.position.y<1;
o.v.braking=o.slow>0||near&&ahead>0&&ahead<6;
if(!(near&&ahead>0&&ahead<6))p.x+=o.dir*o.speed*dt*(o.slow>0?(o.slow-=dt,.35):1);else if(Math.random()<dt)SFX.horn(.08);
if(near&&!drive&&!rider&&!CS&&Math.abs(ahead)<2.5){hp=Math.max(0,hp-25);juice(.4,40);freeze=.06;me.position.z+=me.position.z>p.z?2:-2;SFX.horn()}if(p.x*o.dir>195)p.x=-195*o.dir});
combat(dt,t);
coins.forEach(c=>{c.rotation.z+=dt*3;if(c.visible&&c.position.distanceTo(me.position.clone().setY(me.position.y+1))<1.8){c.visible=false;gain(50,10);stats.coins++;SFX.coin();setTimeout(()=>c.visible=true,60000)}});
hp=Math.min(100,hp+dt);ANIM.forEach(f=>f(t));if(onRide)onRide.f(dt,t);
const p=me.position;
if(rain.visible){rain.position.set(p.x,p.y+10-(t*25)%15,p.z)}
const inside=(p.x>-5&&p.x<25&&p.z>-13&&p.z<7)||(Math.abs(p.x+18)<6&&p.z>-4&&p.z<3)||(p.x>27&&p.x<35&&p.z>-12&&p.z<0);
let dist=[inside?3.5:7.5,inside?4.5:13,0,30][mode];if(mode<2&&zoomD)dist=inside?Math.min(4.5,zoomD):zoomD;if(photo)dist=4.5;me.visible=!drive&&mode!=2;
if(mode==2){cam.position.set(p.x,p.y+(drive?1.8:1.85),p.z);cam.lookAt(p.x-Math.sin(yaw)*5,p.y+1.8-pitch*4+1,p.z-Math.cos(yaw)*5)}
else{const a=mode==3?1.45:inside?.15:pitch;cam.position.set(p.x+Math.sin(yaw)*Math.cos(a)*dist,p.y+1.6+Math.sin(a)*dist,p.z+Math.cos(yaw)*Math.cos(a)*dist);cam.lookAt(p.x,p.y+1.2,p.z)}
const loc=Math.hypot(p.x+18,p.z)<10?'জ্যাকব টাওয়ার':p.x>-7&&p.x<27&&p.z>-15&&p.z<12?'খাসমহল জামে মসজিদ':p.z<-18&&Math.abs(p.x-8)<22?'চরফ্যাশন স্টেডিয়াম':p.z>55?'বেতুয়া লঞ্চ ঘাট':Math.abs(p.x-40)<12?'কলেজ রোড':p.z>28&&p.x<0?'ফ্যাশন স্কয়ার':'সদর রোড';
$('loc').textContent=(PINS.find(q=>Math.hypot(q[1]-p.x,q[2]-p.z)<14)||[loc])[0];$('money').textContent='৳ '+Math.floor(money);$('hp').textContent='❤ '+Math.round(hp);fuelTick(dt);
$('b1').textContent=drive?'Gas':'Jump';$('b2').textContent=drive?'Brake':'Sprint';$('b3').textContent=fish?(fish.bite>0?'টানুন!':'অপেক্ষা…'):onRide?'নামুন':nearHome()?'ঘর':nearATM()?'ATM':!drive&&fish?(fish.bite>0?'টানুন!':'অপেক্ষা…'):nearRide()?'চড়ুন':drive?'Exit':nearLift()?'Lift':nearWater()?'মাছ ধরুন':'Enter';$('b4').hidden=!drive;$('b5').hidden=drive;
SFX.update(drive?Math.abs(speed):0,p.z,{kind:drive?ride.kind:'',weather:$('time').value,wanted});gameTick(dt,t);v19Tick(dt,t);netTick(dt,t);v22Tick(dt,t);v23Tick(dt,t);v24Tick(dt);v25Tick(dt,t);v26Tick(dt,t);if((window.mapN=(window.mapN|0)+1)%4==0)minimap(p);sun.position.set(p.x+22,p.y+38,p.z+26);sun.target.position.copy(p);draw(dt);talk(dt)}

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
n.down=2.5;n.flee=4;SFX.hit();juice(.3,40);freeze=.07;const th=n===thief;if(!th)crime();netPunch=.45,say(me,'punch');say(n.h,cops.includes(n)?'police':'hit',cops.includes(n)?.7:1.3);const c=th?0:20+Math.floor(Math.random()*31);money+=c;SFX.coin();toast(th?'ব্যাগ উদ্ধার!':'+৳'+c);
const q=n.h.position;if(!blocked(q.x+fx,q.z+fz,q.y,.3)){q.x+=fx;q.z+=fz;n.x+=fx;n.z+=fz}
for(let i=0;i<8;i++){const m=ball(.07,gold,q.x,q.y+1.5,q.z);sparks.push({m,v:new THREE.Vector3(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(5),t:.35})}};
function combat(dt,t){const p=me.position;
npcs.forEach(n=>{const q=n.h.position;if(n.down>0){n.down-=dt;n.h.rotation.x=-1.5;q.y=n.y+.25;return}n.h.rotation.x=0;
if(n.flee>0){n.flee-=dt;const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||1,dx=x/l*4*dt,dz=z/l*4*dt;if(!blocked(q.x+dx,q.z+dz,q.y,.3)){q.x+=dx;q.z+=dz;n.x+=dx;n.z+=dz}q.y=n.y;n.h.rotation.y=Math.atan2(x,z);walk(n.h,t*13,.8);return}
const nr=!drive&&q.distanceTo(p)<2.2;n.tm=(n.tm??t)+(nr?0:dt*(n.sp||1));if(nr&&!n.met)say(n.h,'near',1.1);n.met=nr;const a=n.r?n.tm*.8/n.r+n.p:0;q.set(n.x+Math.sin(a)*n.r,n.y,n.z+Math.cos(a)*n.r*.3);n.h.visible=q.distanceTo(p)<npcFar&&!n.cull;if(!n.h.visible)return;n.h.detail.visible=q.distanceTo(p)<(window.lite?6:14);n.h.rotation.y=n.r?Math.atan2(Math.cos(a),-Math.sin(a)*.3):(n.y?Math.PI:n.p);if(nr)n.h.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);walk(n.h,n.tm*6+n.p,n.r&&!nr?.5:0)});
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
const PINS=[['জ্যাকব টাওয়ার',-18,8],['খাসমহল জামে মসজিদ',10,13],['চরফ্যাশন স্টেডিয়াম',8,-16],['ফ্যাশন স্কয়ার',-12,29],['বেতুয়া লঞ্চ ঘাট',30,67],['কলেজ',49,-22],['হাসপাতাল',72,-63],['বাস টার্মিনাল',6,-70],['টাউন হল',-45,8],['শেখ রাসেল পার্ক',-23,42],['জিন্নাহগড় রোড',-90,-50],['শশীভূষণ রোড',100,-100],['ফুয়েল স্টেশন',-31,-72],['থানা',-68,11],['বাজার',63,21]];
const big=$('big'),bc=big.firstChild,g=bc.getContext('2d');let sc=1;
function drawMap(){const W=vw,H=vh;bc.width=W*md;bc.height=H*md;g.setTransform(md,0,0,md,0,0);sc=Math.min(W/410,H/380)*mzoom;const OX=W/2-mcx*sc,OZ=H/2+(5-mcz)*sc;

const R=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(OX+(x-w/2)*sc,OZ+(z-d/2-5)*sc,w*sc,d*sc)},T=(s,x,z)=>{g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.font='700 11px "Hind Siliguri"';g.textAlign='center';const a=OX+x*sc,b=OZ+(z-5)*sc-7;g.strokeText(s,a,b);g.fillText(s,a,b)};
R(mcx,mcz,W/sc,H/sc,'#3f7a2e');R(0,125,440,110,'#3c8fa8');R(35,172.5,50,25,'#d8c08a');R(30,156,3,8,'#8a6a44');R(30,74,3,8,'#8a6a44');for(let z=84;z<148;z+=7)R(30,z,1,3.5,'#fff');R(LN.position.x,LN.position.z,18,7,'#e33');R(0,20,400,9,'#555');R(40,-52,9,235,'#555');BLOCKS.forEach(b=>R(...b));R(-18,0,12,6,'#eee');R(10,-3,30,20,'#1747c4');R(8,-36,40,34,'#8d8');R(-4,41,16,14,'#f80');SHOPS.forEach(([x,z])=>R(x,z,8,7,'#c96'));
[...parked,...traffic.map(o=>o.v)].forEach(v=>R(v.position.x,v.position.z,2.5,2.5,'#ff0'));cops.forEach(c=>R(c.h.position.x,c.h.position.z,3,3,'#00f'));
PINS.forEach(([n,x,z])=>{R(x,z,3,3,'#e22');T(n,x,z)});if(way){R(way[0],way[1],4,4,'#ff0');T('GPS',way[0],way[1])}
rem.forEach(q=>{R(q.h.position.x,q.h.position.z,6,6,'#1e90ff');T(q.nick,q.h.position.x,q.h.position.z)});
if(meet){R(meet.x,meet.z,7,7,'#38d6ff');T('📍 মিটিং',meet.x,meet.z)}
mapRoute();g.save();g.translate(OX+me.position.x*sc,OZ+(me.position.z-5)*sc);g.rotate(-(drive?ride:me).rotation.y);g.fillStyle='#f00';g.beginPath();g.moveTo(0,12);g.lineTo(-7,-8);g.lineTo(7,-8);g.fill();g.restore()}
const closeMap=()=>{big.hidden=true;paused=false};
$('map').onpointerdown=()=>{closeAll();paused=true;big.hidden=false;mx=my=gas=brake=0;sprint=false;SFX.update(0,0);drawMap()};$('x').onclick=closeMap;
bc.onpointerdown=e=>{let x=(e.clientX-vw/2)/sc,z=(e.clientY-vh/2)/sc+5;const pin=PINS.find(q=>Math.hypot(q[1]-x,q[2]-z)<9);if(pin)[,x,z]=pin;way=[x,z];$('ft').hidden=false;drawMap()};
$('ft').onclick=()=>{if(wanted||onRide)return toast('এখন যাওয়া যাবে না');if(!way){$('ft').hidden=true;return toast('আগে ম্যাপে একটা জায়গা বেছে নিন')}const [x,z]=way;if(Math.abs(x)>195||z<-170||z>69||blocked(x,z,floorAt(x,z,1),1))return toast('এখানে যাওয়া যাবে না');if(drive)action();if(drive)return;me.position.set(x,floorAt(x,z,1),z);way=null;$('ft').hidden=true;closeMap()};
addEventListener('resize',()=>{if(paused)drawMap()});

// Bengali dialogue
const LINES={near:['আসসালামু আলাইকুম!','কেমন আছেন ভাই?','কিছু বলবেন?'],police:['দাঁড়াও! পালাচ্ছো কোথায়?','এই ছেলে, হাত তোলো!','তুমি এখন পুলিশের নজরে আছো!'],hit:['এই! মারছো কেন?','পুলিশ! পুলিশ! বাঁচাও!','বেয়াদব! দেখে হাঁটতে পারো না?'],car:['হর্ন বাজাও, দেখে চালাও!','রাস্তায় চোখ নেই নাকি?'],punch:['সর সামনে থেকে!','ভালো হয়ে যাও!'],ride:['চলো, ঘুরে আসি চরফ্যাশন!'],free:['যাক, বেঁচে গেলাম!'],tea:['আসুন ভাই, চা-সিঙ্গারা খাবেন?'],shop:['কী লাগবে বলুন?'],bye:['ধন্যবাদ, আবার আসবেন!']};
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
const merry=new THREE.Group();merry.position.set(-31,0,49);scene.add(merry);cyl(2.6,2.6,.3,red,0,.25,0,merry);cyl(.15,.15,3,gold,0,1.7,0,merry);add(new THREE.ConeGeometry(2.8,1,12),blue,0,3.6,0,merry);
for(let i=0;i<4;i++){const x=Math.cos(i*1.57)*1.8,z=Math.sin(i*1.57)*1.8;cyl(.05,.05,2.6,grey,x,1.6,z,merry);ball(.35,white,x,.8,z,merry)}
ANIM.push(t=>merry.rotation.y=t*1.2);
function boat(x,z){const g=new THREE.Group();g.position.set(x,.35,z);scene.add(g);BOATS.push(g);add(geo('hull',()=>{const q=new THREE.Shape();q.moveTo(0,-2);q.quadraticCurveTo(1.6,0,0,2);q.quadraticCurveTo(-1.6,0,0,-2);return new THREE.ExtrudeGeometry(q,{depth:.55,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,.55,0)}),M(0x70431f),0,-.3,0,g);box(1.3,.1,.4,gold,0,.35,0,g);return g}
const sail=(b,ex,ok)=>({x:ex[0],z:ex[2],ex,f(dt){const go=(keys.KeyW||0)-(keys.KeyS||0)-my;b.rotation.y-=(mx+(keys.KeyD||0)-(keys.KeyA||0))*dt*1.5;
const x=b.position.x+Math.sin(b.rotation.y)*go*5*dt,z=b.position.z+Math.cos(b.rotation.y)*go*5*dt;if(ok(x,z)){b.position.x=x;b.position.z=z}me.position.set(b.position.x,.2,b.position.z);me.rotation.y=b.rotation.y;sit()}});
const RIDES=[{x:-35,z:43,ex:[-35,0,43],start(){this.c=cabs.reduce((a,c)=>c.position.y<a.position.y?c:a);this.t=this.n=0},f(dt){const q=this.c.position;me.position.set(q.x,q.y-.4,q.z);sit();this.t+=dt;if(this.t>.45){this.t=0;SFX.tone([523,659,784,1047][this.n++%4],.35,.09)}}},
{x:-41,z:49,ex:[-41,0,51],start(){this.a=.3;this.v=0},f(dt){this.v+=(-6*Math.sin(this.a)-(my*1.8*Math.sign(this.v||1))-this.v*.08)*dt;this.a=Math.max(-1.2,Math.min(1.2,this.a+this.v*dt));swing.rotation.x=this.a;me.position.set(-41,3.1-3*Math.cos(this.a)-.6,48-3*Math.sin(this.a));me.rotation.y=0;sit()}},
{x:-44,z:28,ex:[-37,0,30],start(){this.t=0},f(dt){const t=this.t+=dt;if(t<1.5){me.position.set(-44,t*2,29);me.rotation.y=0;walk(me,t*9,.6)}else if(t<2.8){const k=(t-1.5)/1.3;me.position.set(-43.3+k*k*4.8,3-k*k*2.7,30);me.rotation.y=1.57;sit()}else rideOff()}},
{x:-31,z:51,ex:[-31,0,52],f(dt,t){me.position.set(-31+1.8*Math.cos(t*1.2),.35,49-1.8*Math.sin(t*1.2));me.rotation.y=t*1.2+3.14;sit()}},
sail(boat(-55,45),[-55,0,51],(x,z)=>Math.hypot(x+55,z-42)<6.5),sail(boat(34,76),[31,.6,73],(x,z)=>z>74&&z<115&&Math.abs(x)<200)];
const nearRide=()=>me.position.y<1.5&&RIDES.find(r=>Math.hypot(r.x-me.position.x,r.z-me.position.z)<3.5);
function rideOn(r){if(wanted)return toast('আগে পুলিশ থেকে পালান');onRide=r;vy=0;if(r.start)r.start();SFX.door()}
function rideOff(){me.position.set(...onRide.ex);me.rotation.x=0;onRide=null;SFX.door()}
// save and levels
const KEY='charfasson_v10';let S0={};try{S0=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
for(const k of ['own','wear','badges','stats'])if(S0[k]&&typeof S0[k]!='object')delete S0[k];for(const k of ['money','xp'])if(!Number.isFinite(S0[k]))delete S0[k];
if(S0.money!=null)money=S0.money;let xp=S0.xp||0,day=S0.day;const own=S0.own||{hawaii:1},wear=S0.wear||{o:'hawaii',s:true},badges=S0.badges||{};
function save(){if(window.noSave)return;try{localStorage.setItem(KEY,JSON.stringify({v:18,money:Math.floor(money),xp,day,own,wear,badges,stats}))}catch(e){}}
setInterval(save,3000);addEventListener('pagehide',save);
const lv=()=>1+Math.floor(xp/200);
function gain(m,x){const L=lv();money+=m;xp+=x;if(m)float('+৳'+m+'!');if(x)float('+'+x+' XP');if(lv()>L){float('🎉 LEVEL UP! '+lv());juice(.2,80)}save()}
// phone, shop, style
function closePop(){$('phone').hidden=true;paused=false}
function closeAll(){$('phone').hidden=$('menu').hidden=$('floors').hidden=$('lobby').hidden=$('chat').hidden=$('spin').hidden=big.hidden=true;paused=false}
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
['🚗 শো-রুম',()=>pop('🚗 শো-রুম',CARS.map(c=>[tag(c[0],c[1],c[2]),()=>spawnCar(c)]))],['👕 স্টাইল',style],['📖 গল্প '+(stats.ch||0)+'/5',story],['🏆 প্রোফাইল',profile],['🔧 টিউনিং',tuning],['🛵 গাড়ি ডাকুন',callRide],['🚨 ৯৯৯',sos],['📋 ডেইলি টাস্ক',quests],['🏪 ব্যবসার আয় তুলুন',collect],['👋 সঙ্গী বিদায়',dismiss],['🎡 লাকি স্পিন',spin],['🛑 মিশন বাতিল',endJob]]);
[1,2,3,4,5,6,7].forEach(k=>coins.push(cyl(.5,.5,.1,gold,-20.5,LV[k]+1,4)));[[22,1,7.2],[-4,-21,1.5],[20,-21,1.5],[-40,26.3,0],[-55,53,0],[6,-84,0],[72,-22,0]].forEach(([x,z,y])=>coins.push(cyl(.5,.5,.1,gold,x,y+1,z)));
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
$('job').classList.toggle('trip',!!job.dn);if(job.dn){$('job').innerHTML=`যাত্রী নামবে: ${job.dn} • ${d|0} মি.<progress max="1" value="${Math.max(0,1-d/job.len)}"></progress>`;return}
$('job').innerHTML=`<i style="display:inline-block;transform:rotate(${a}rad)">⬆</i> ${job.name} ${d|0}m ⏱${job.time|0}${d<5&&!drive?' · গাড়িতে উঠুন':''}`}
$('play').addEventListener('click',()=>{const today=new Date().toDateString();if(day!=today){day=today;gain(200,0);notify('🎁 দৈনিক বোনাস: ৳২০০ পেলেন!')}});
// v11
const stats=Object.assign({meters:0,jobs:0,coins:0,atm:''},S0.stats);for(const k of ['meters','jobs','coins','top','fish','ch','food','freeFix','goals'])if(stats[k]!=null&&!Number.isFinite(stats[k]))stats[k]=0;for(const k of ['tune','dq','chest'])if(stats[k]&&typeof stats[k]!='object')delete stats[k];
const nearATM=()=>!drive&&!onRide&&me.position.y<1.5&&Math.hypot(me.position.x-30,me.position.z-13)<3;
function atm(){const today=new Date().toDateString();pop(`🏧 ব্যালেন্স ৳${Math.floor(money)} · গাড়ি ${(stats.meters/1000).toFixed(1)}কিমি · মিশন ${stats.jobs} · কয়েন ${stats.coins}`,[[stats.atm==today?'আজকের বোনাস নেওয়া হয়েছে':'💰 সেভিংস বোনাস ৳১০০',()=>{if(stats.atm!=today){stats.atm=today;gain(100,10);SFX.coin()}}]])}
let photo=false,pose=0;
function setPhoto(v){photo=v;document.body.classList.toggle('photo',v);$('pbar').hidden=!v;if(v){yaw=me.rotation.y;pitch=.12}}
$('pic').onclick=()=>{if(onRide)return toast('আগে নামুন');closeAll();speed=gas=brake=0;setPhoto(true);if(drive)yaw=ride.rotation.y};$('pose').onclick=()=>pose=(pose+1)%4;$('px').onclick=()=>setPhoto(false);
$('shot').onclick=()=>{ren.render(scene,cam);try{const a=document.createElement('a');a.href=ren.domElement.toDataURL('image/png');a.download='charfasson-'+Date.now()+'.png';document.body.append(a);a.click();a.remove();toast('📸 ছবি সেভ হচ্ছে')}catch(e){toast('সেভ হয়নি')}};
let G0={};try{G0=JSON.parse(localStorage.getItem('charfasson_gfx'))||{}}catch(e){}
let gfx={low:'low',med:'med',ultra:'ultra',max:'max',high:'ultra',pc:'max'}[G0.gfx]||(isDesk()?'max':'med'),saver=!!G0.saver,scale=1,npcFar=60,drawn=0,count=0,since=performance.now(),boot=0;
function setScale(){ren.setPixelRatio(TIER[saver?'low':gfx].pr);resize()}
function applyGfx(){const Q=window.Q=TIER[saver?'low':gfx];scale=1;setScale();sun.castShadow=Q.sh>0;cam.far=Q.far;cam.updateProjectionMatrix();npcFar=Q.npc;
$('q').value=gfx;$('ps').textContent='🔋 পাওয়ার সেভার: '+(saver?'চালু':'বন্ধ');fx();try{localStorage.setItem('charfasson_gfx',JSON.stringify({gfx,saver}))}catch(e){}}
$('ps').onclick=()=>{saver=!saver;scale=1;applyGfx()};
function perf(now){if(boot<3&&++boot==3)load(100);count++;if(!ren.shadowMap.autoUpdate&&count%3==0)ren.shadowMap.needsUpdate=true;
if(now-since<1500)return;const fps=count*1000/(now-since);count=0;since=now;const F=$('fps');if(F)F.textContent=Math.round(fps)+' FPS';if(gfx!='auto'||fps<4)return;
if(fps<(saver?24:40)){ren.shadowMap.autoUpdate=false;setScale(scale-.15)}else if(!saver&&fps>55){ren.shadowMap.autoUpdate=true;setScale(scale+.1)}}
// v12 cinematic graphics
const PAL={Day:[0x2f7fd6,0xd3e8f5,0xfff1d6,1,.0062,[22,38,26]],Sunset:[0x3b4a8c,0xffa766,0xff8844,1.05,.0085,[40,15,22]],Night:[0x050a1f,0x1c2c55,0x8899ff,.95,.0095,[-20,30,18]],Rain:[0x56636f,0x98a4ad,0xdde6ee,.95,.013,[15,40,20]]};
const col=h=>({value:new THREE.Color(h)}),dir={value:new THREE.Vector3(22,38,26).normalize()};
const SU={top:col(0x2f7fd6),hor:col(0xbfdcf0),sunC:col(0xfff1d6),dir};
Object.assign(SU,{time:{value:0},cover:{value:.45},night:{value:0}});
const sky=new THREE.Mesh(new THREE.SphereGeometry(120,24,12),new THREE.ShaderMaterial({uniforms:SU,side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 top,hor,sunC,dir;uniform float time,cover,night;varying vec3 d;float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 n=normalize(d);vec3 c=mix(mix(hor,mix(hor,top,.6),smoothstep(0.,.2,n.y)),top,smoothstep(.12,.75,n.y));float s=max(dot(n,dir),0.);c+=sunC*(pow(s,600.)*(1.-night)+.22*pow(s,8.)*(1.-night*.7));vec2 q=n.xz/(max(n.y,0.)+.18)*1.7+vec2(time*.012,time*.005);float v=N(q)*.53+N(q*2.1)*.27+N(q*4.3)*.13+N(q*8.7)*.07;float cl=smoothstep(.95-cover*.8,1.2-cover*.8,v)*smoothstep(0.,.16,n.y);vec3 cc=mix(hor,vec3(1.),.65)*(1.-night*.8)*(1.-smoothstep(.6,.9,cover)*.45)*(.8+.3*N(q*3.))+sunC*pow(s,5.)*.25;vec3 g=n*150.,id=floor(g);float h=H(id.xy+id.z*17.);c+=night*(1.-cl)*step(.988,h)*smoothstep(.24,.06,length(fract(g)-.5))*smoothstep(.04,.3,n.y)*(.8+.3*sin(time*2.+h*900.));c=mix(c,vec3(.93,.94,.88)*(.78+.3*N(n.xz*90.)),night*smoothstep(.99915,.99935,s)*(1.-cl));c+=night*(vec3(.35,.4,.55)*pow(s,300.)*.3+vec3(.09,.055,.025)*(1.-smoothstep(0.,.2,n.y)));vec2 q2=n.xz/(max(n.y,0.)+.35)*3.1+vec2(-time*.007,time*.01);float v2=N(q2*vec2(.6,1.8))*.6+N(q2*vec2(1.4,4.1))*.4;c=mix(c,cc,smoothstep(.55,.85,v2)*smoothstep(.05,.3,n.y)*.45*(1.-night*.7));c=mix(c,cc,cl*.9);gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
const WU={time:{value:0},deep:col(0x0f4f5c),sky:SU.hor,sunC:SU.sunC,dir,fogColor:col(0xbfdcf0),fogDensity:{value:.006},fogNear:{value:1},fogFar:{value:200}};
const WV=[[.35,1,62,.09],[1,.2,34,.1],[.6,1,22,.07],[-.7,.7,15,.05],[.2,-1,12,.03]].map(([x,z,L,A])=>{const l=Math.hypot(x,z),k=6.283/L;return{x:x/l,z:z/l,k,A,s:Math.sqrt(9.8*k)}});
Object.assign(WU,{hq:{value:1},flatw:{value:0},glint:{value:1},env:{value:null},refl:{value:0},amp:{value:1},wind:{value:new THREE.Vector2(1,.3)},rain:{value:0},plan:{value:0},pmap:{value:null},pmat:{value:new THREE.Matrix4()},bw:{value:[0,1,2,3].map(()=>new THREE.Vector4())}});
const shore=z=>{const q=Math.max(0,Math.min(1,(z-70)/10));return q*q*(3-2*q)};
function waveH(x,z,T){let px=x,pz=z,y=0;const n=WU.hq.value?WV.length:2,a=shore(z)*WU.amp.value;for(let j=0;j<3;j++){let dx=0,dz=0;y=0;for(let i=0;i<n;i++){const w=WV[i],f=w.k*(w.x*px+w.z*pz)-w.s*T;dx+=.7*w.A*a*w.x*Math.cos(f);dz+=.7*w.A*a*w.z*Math.cos(f);y+=w.A*a*Math.sin(f)}px=x-dx;pz=z-dz}return y}
const gw=WV.map((w,i)=>`W(vec2(${w.x.toFixed(4)},${w.z.toFixed(4)}),${w.k.toFixed(4)},${w.A.toFixed(3)},${w.s.toFixed(4)},${i<2?'1.':'hq'});`).join('');
const waterMat=pond=>new THREE.ShaderMaterial({uniforms:{...WU,pond:{value:pond}},fog:true,vertexShader:`uniform float time,hq,pond,amp;uniform mat4 pmat;varying vec4 pr;varying vec3 w,N;varying vec2 u;
#include <fog_pars_vertex>
vec3 p,o;float a;
void W(vec2 d,float k,float A,float s,float on){float f=k*dot(d,o.xz)-s*time,H=A*a*on*amp;p.xz+=.7*H*d*cos(f);p.y+=H*sin(f);N.xz-=d*k*H*cos(f);N.y-=.7*k*H*sin(f);}
void main(){u=uv;o=p=(modelMatrix*vec4(position,1.)).xyz;N=vec3(0.,1.,0.);a=mix(smoothstep(70.,80.,o.z),.15,pond);${gw}w=p;pr=pmat*vec4(p,1.);vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform float time,pond,refl,rain,plan,flatw,glint;uniform sampler2D pmap;uniform vec2 wind;uniform vec4 bw[4];varying vec4 pr;uniform vec3 deep,sky,sunC,dir;uniform samplerCube env;varying vec3 w,N;varying vec2 u;
#include <fog_pars_fragment>
void main(){vec2 wm=w.xz-wind*time*.6;vec3 n=normalize(N+vec3(sin(wm.x*2.1+wm.y*.7)*.03,0.,sin(wm.y*2.4-wm.x*.9)*.03)+vec3(cos(w.x*1.3+time*1.7)*.07+cos((w.x+w.z)*2.9-time*2.3)*.04,0.,cos(w.z*1.7+time*1.3)*.07+cos((w.x-w.z)*3.7+time*3.)*.04));vec3 v=normalize(cameraPosition-w),r=reflect(-v,n);r.y=abs(r.y);
float f=pow(1.-max(dot(n,v),0.),4.)*(1.-flatw);vec3 rc=mix(sky,pow(textureCube(env,r).rgb,vec3(.4545)),refl);float dp=pond>.5?1.-smoothstep(.15,.48,length(u-.5)):smoothstep(71.,97.,w.z)*(1.-smoothstep(146.,159.,w.z));vec3 c=mix(mix(vec3(.3,.45,.34),deep,dp),rc,clamp(.1+.9*f,0.,1.));c+=sunC*(pow(max(dot(r,dir),0.),220.)*1.4+pow(max(dot(r,dir),0.),24.)*.12)*glint;
if(plan>0.){vec4 q=pr;q.xy+=n.xz*q.w*.03;c=mix(c,pow(texture2DProj(pmap,q).rgb,vec3(.4545)),plan*(1.-pond)*(.2+.65*f));}
for(int i=0;i<4;i++){vec4 b=bw[i];vec2 g=(w.xz-b.xy)*(i==3?3.:1.),fw=vec2(sin(b.z),cos(b.z));float back=-dot(g,fw),side=abs(dot(g,vec2(fw.y,-fw.x))),dist=length(g),mv=min(b.w/5.,1.);
c+=sky*sin(dist*3.2-time*5.)*exp(-dist*.3)*.1;float vee=(1.-smoothstep(0.,1.1,abs(side-1.6-back*.32)))*step(0.,back)*(1.-smoothstep(4.,30.,back))*mv;c=mix(c,vec3(.93),vee*(.55+.35*sin(back*4.-time*9.)));float ch=(1.-smoothstep(.4,1.8,side))*step(1.,back)*(1.-smoothstep(5.,24.,back))*mv;c=mix(c,vec3(.95),ch*(.4+.4*sin(back*7.-time*12.+side*9.)*sin(side*11.+time*5.)));}
vec2 cell=floor(w.xz*.8),gp=fract(w.xz*.8)-.5;float age=fract(time*1.4+fract(sin(dot(cell,vec2(12.9,78.2)))*437.5));c+=rain*(1.-smoothstep(0.,.06,abs(length(gp)-age*.45)))*(1.-age)*.4;
float e=mix(smoothstep(73.5,70.,w.z),smoothstep(.43,.5,length(u-.5)),pond);c=mix(c,vec3(.92),e*(.5+.5*sin(w.x*3.+w.z*4.+time*3.)));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`});
let cubeRT=null,cubeCam=null;
function capture(){WU.hq.value=level>0?1:0;WU.refl.value=0;if(level<2)return;try{if(!cubeCam){cubeRT=new THREE.WebGLCubeRenderTarget(128);cubeCam=new THREE.CubeCamera(1,300,cubeRT);cubeCam.position.set(-12,5,80)}const hid=[];scene.traverse(o=>{if(o.material&&o.material.uniforms&&o.material.uniforms.pond&&o.visible){o.visible=false;hid.push(o)}});const at=sky.position.clone();sky.position.copy(cubeCam.position);cubeCam.update(ren,scene);sky.position.copy(at);hid.forEach(o=>o.visible=true);WU.env.value=cubeRT.texture;WU.refl.value=.65}catch(e){console.warn(e)}}
const grade=document.createElement('div');grade.id='grade';document.body.append(grade);
ANIM.push(T=>{CU.value=T;CW.value=level?($('time').value=='Rain'?2.4:1):0;BOATS.forEach(q=>{if(q.position.z>70)q.position.y=.35+waveH(q.position.x,q.position.z,T)});const p=LN.position,y=LN.rotation.y,fx_=Math.sin(y),fz=Math.cos(y),H=(a,b)=>waveH(p.x+a,p.z+b,T);p.y=H(0,0)*.5;LN.rotation.order='YXZ';LN.rotation.x=-(H(fx_*8,fz*8)-H(-fx_*8,-fz*8))/24;LN.rotation.z=(H(fz*3,-fx_*3)-H(-fz*3,fx_*3))/12});
const river=waterMat(0),pondMat=waterMat(1);scene.children.forEach(m=>{if(m.geometry===wg)m.material=river;else if(m.material===water)m.material=pondMat;else return;m.receiveShadow=m.castShadow=false});
function surface(m,t,k){if(!m)return;m.map=t;m.normalMap=normalMap(t,k);m.needsUpdate=true}
surface(TEX.road.mm,TEX.road,2.5);if(TEX.road.mm){TEX.road.mm.roughnessMap=TEX.wet;TEX.road.mm.roughness=1}
surface(grey,TEX.concrete,2);surface(M(0x8c3b2e),TEX.tin,3);surface(M(0xb5533c),TEX.brick,3);
[[M(0x8c3b2e),TEX.tin],[M(0xb5533c),TEX.brick],[grey,TEX.concrete]].forEach(([q,x])=>{q.roughnessMap=roughFrom(x,.55,.95);q.roughness=1});
if(TEX.tile.mm)Object.assign(TEX.tile.mm,{roughness:.25,bumpMap:roughFrom(TEX.tile,0,1),bumpScale:.02});
[M(0x8a5a2b),M(0x9c7a55)].forEach(q=>{q.normalMap=normalMap(TEX.wood,1.5);q.needsUpdate=true});
const lane=new THREE.MeshStandardMaterial({color:0x08090a,transparent:true,opacity:.28,roughness:.95}),puddle=new THREE.MeshStandardMaterial({color:0x1a222a,transparent:true,opacity:.55,roughness:.04,metalness:.8});
[-2.6,-1.3,1.3,2.6].forEach(d=>{off(box(400,.004,.55,lane,0,.043,20+d),2);off(box(.55,.004,235,lane,40+d,.048,-52),3)});
[[38,23],[41,48],[39,60],[43,64]].forEach(([x,z])=>off(add(new THREE.CircleGeometry(1.5,20).rotateX(-Math.PI/2),puddle,x,.056,z),4).scale.z=.6);
const cc=M(0xbfbfbf,{roughness:.7});surface(cc,TEX.cc,3);cc.roughnessMap=TEX.wet;[[-95.5,247],[125.5,187]].forEach(([x,w])=>box(w,.3,1.4,cc,x,.15,70.6));
const dotT=tex((g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)},1,64,64);
const spr=(color,size,x,y,z,p=scene,add=true)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(size,size,1);s.position.set(x,y,z);p.add(s);return s};
const glows=[];LP.forEach(([x,z],i)=>glows.push(spr([0xffb860,0xffcf85,0xffe0ad][i%3],3,x,5.1,z)));for(let x=-190;x<135;x+=24)glows.push(spr(0xffcc66,3,x,6,-93));
LV.forEach((y,k)=>[-1,1].forEach(a=>glows.push(spr(k%2?0x33ddff:0xff44aa,1.6,TX+a*6.6,y,3.2))));
const puffs=Array.from({length:24},()=>{const s=spr(0xc2a67a,1,0,-5,0,scene,false);s.life=0;return s});
const rg=new THREE.RingGeometry(.1,.13,10);rg.rotateX(-1.5708);const rings=Array.from({length:30},(_,i)=>{const m=add(rg,new THREE.MeshBasicMaterial({color:0xddeeff,transparent:true,opacity:.5,depthWrite:false}),0,-5,0);m.life=i/30;return m});
const lines=document.createElement('div');lines.id='speed';document.body.append(lines);
let composer=null,bloomOn=false,ck='',pi=0,envRT=null,level=1,tm='Day';
function makeBloom(){try{const rt=ren.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(vw,vh):undefined;composer=new THREE.EffectComposer(ren,rt);[composer.renderTarget1,composer.renderTarget2].forEach(t=>t.texture.encoding=THREE.sRGBEncoding);composer.addPass(new THREE.RenderPass(scene,cam));const b=new THREE.UnrealBloomPass(new THREE.Vector2(vw,vh),.4,.4,.86);b.basic.toneMapped=false;composer.addPass(b);window.bloomP=b}catch(e){console.warn(e);composer=null}}
function makeEnv(){try{if(envRT)envRT.dispose();envRT=null;if(level){const s=new THREE.Scene();s.add(new THREE.Mesh(sky.geometry,sky.material));const g=new THREE.PMREMGenerator(ren);envRT=g.fromScene(s,0,1,200);g.dispose()}scene.environment=envRT?envRT.texture:null}catch(e){console.warn(e);scene.environment=null}}
function fx(){level=saver?0:{low:0,med:1,ultra:2,max:3}[gfx];const v=$('time').value;tm=PAL[v]?v:'Day';const [top,hor,sc,exp,den]=PAL[tm];
SU.top.value.set(top);SU.hor.value.set(hor);SU.sunC.value.set(sc);SU.cover.value={Day:.42,Sunset:.55,Night:.28,Rain:.9}[tm];SU.night.value=tm=='Night'?1:0;makeEnv();capture();grade.dataset.t=level?tm:'';
if(!scene.fog||!scene.fog.isFogExp2){const old=fx.c||hor;scene.fog=new THREE.FogExp2(old,den)}fx.c=hor;ren.toneMappingExposure=exp;if(envRT)hemi.intensity=tm=='Night'?.25:.45;
const n=level==3?2048:1024;sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28});sun.shadow.camera.updateProjectionMatrix&&sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
HM.forEach(m=>{m.normalMap=level?m.n:null;m.needsUpdate=true});bloomOn=level==3&&isDesk();if(bloomOn&&!composer)makeBloom();rain.geometry.setDrawRange&&rain.geometry.setDrawRange(0,[600,1600,2600,3600][level])}
function draw(dt){if((window.idleN=(window.idleN|0)+1)%3==0)idle(performance.now()/1000);if(!scene.fog.isFogExp2)fx();cineCam();if(!CS&&!BT.on&&!titled&&mode<2){camS.lerp(cam.position,1-Math.exp(-(drive?7:11)*dt));if(camS.distanceTo(cam.position)>6)camS.copy(cam.position);cam.position.copy(camS);cam.lookAt(me.position.x,me.position.y+1.2,me.position.z)}else camS.copy(cam.position);if(!titled&&!CS&&!BT.on&&mode<2){camClip();const hh=performance.now()/1000;cam.position.x+=Math.sin(hh*1.1)*.01;cam.position.y+=Math.sin(hh*1.7)*.012}if(titled){const a=performance.now()/9000;cam.position.set(-6+Math.cos(a)*52,24,10+Math.sin(a)*52);cam.lookAt(-6,9,6)}else if(shake>.01){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;shake*=.86}const t=performance.now()/1000,p=me.position,[,hor,,,den,off]=PAL[tm],wetNow=tm=='Rain',dark=wetNow||tm=='Night'||tm=='Sunset',k=Math.min(1,dt*1.5);
WU.time.value=t;if(scene.fog.color.lerp){scene.fog.color.lerp(SU.night.value?SU.hor.value.clone().add(new THREE.Color(.09,.055,.025)):SU.hor.value,k);WU.fogColor.value.copy(scene.fog.color)}scene.fog.density+=((Math.max(den*(window.Q?Q.f:1),(window.Q?Q.h:1.5)/cam.far))-scene.fog.density)*k;WU.fogDensity.value=scene.fog.density;
sky.position.copy(cam.position);sun.position.set(p.x+off[0],p.y+off[1],p.z+off[2]);dir.value.set(...off).normalize();
if(TEX.road.mm)TEX.road.mm.roughness=wetNow?.18:1,TEX.road.mm.metalness=wetNow?.35:0;
glows.forEach(s=>s.visible=dark);pools.forEach(q=>q.visible=dark&&level>0);
winA.emissiveIntensity=tm=='Night'?.85:dark?.5:0;cove.emissiveIntensity=dark?1.15:.3;
const room=ROOMS.find(a=>Math.hypot(a[0]-p.x,a[2]-p.z)<6&&Math.abs(a[1]-p.y)<4);if(room)inner.position.set(room[0],room[1]+2.8,room[2]);inner.intensity=room&&level?(dark?1:.3):0;
[...parked,...traffic.map(o=>o.v)].forEach(v=>{if(!v.lit){const L={bus:3.6,bike:.95,car:1.85,micro:2.15}[v.kind]||1.45;v.lit=[spr(0xfff2c0,1.3,0,.85,L,v),spr(0xff2222,.8,0,.85,-L,v),add(beamG,beamM,0,.85,L,v)];v.lit[2].rotation.x=.08}v.lit[2].visible=dark||!!v.flash&&performance.now()%400<200;if(v.dmg>=3&&Math.random()<.2)v.lit.forEach(s=>s.visible=false);const braking=drive&&v===ride?brake||keys.KeyS||my>.4||speed<-.2:v.braking;v.lit[0].visible=dark;v.lit[1].visible=dark||braking;const z=braking?1.6:.8;v.lit[1].scale.set(z,z,1)});
if(drive&&Math.abs(speed)>4&&level){const s=puffs[pi++%puffs.length],a=ride.rotation.y;s.position.set(p.x-Math.sin(a)*1.6+Math.random()-.5,.25,p.z-Math.cos(a)*1.6+Math.random()-.5);s.material.color.set(wetNow?0xcfe6ff:0xc2a67a);s.life=.7}
puffs.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.position.y+=dt*.6;const z=1.6-s.life;s.scale.set(z,z,1);s.material.opacity=s.life*.6});
rings.forEach(m=>{m.visible=wetNow;m.life+=dt*1.6;if(m.life>1){m.life=0;m.position.set(p.x+Math.random()*24-12,p.y+.1,p.z+Math.random()*24-12)}const z=1+m.life*4;m.scale.set(z,1,z);m.material.opacity=.6*(1-m.life)});
const fast=drive?Math.max(0,Math.min(1,(Math.abs(speed)*3.6-45)/30)):0;cam.fov+=((zm!==null?16:56+fast*14+nitro*14)-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();lines.style.opacity=fast*.7;lines.style.backdropFilter=level>1&&fast?`blur(${fast*2}px)`:'';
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
function respawn(x,z){rider=null;swim=false;me.rotation.x=0;if(onRide)rideOff();if(drive){drive=false;speed=gas=brake=0;ride.driver.visible=false;me.visible=true}fish=null;liftTo=null;sprint=false;bob.visible=line.visible=false;endJob();me.position.set(x,0,z)}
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
function reel(){if(!(fish.bite>0))return stopFishing('তাড়াতাড়ি টানলেন!');const q=Math.random(),[n,v]=q<.05?['সোনালি ইলিশ',600]:q<.2?['ইলিশ',250]:q<.55?['রুই',150]:['চিংড়ি',80];stats.fish=(stats.fish||0)+1;stopFishing('🐟 '+n+' ধরেছেন!');SFX.splash();juice(.3,60);gain(v*(Date.now()<fishx2?2:1),20);if(v==600)golden()}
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
if(at(7.2)&&Math.hypot(q.x,q.z-8.3)<1.4)return[BT.auto?'নিজে চালান':'লঞ্চ চালান',()=>{BT.auto=BT.net=null;BT.v=Math.min(BT.v,4);BT.helm=true;SFX.launchHorn()}];
if(at(4.2)&&q.z>2&&q.z<6&&Math.abs(q.x)>.6&&Math.abs(q.x)<3)return['বিশ্রাম',()=>{hp=100;save();toast('আরামে ঘুমালেন · ❤ ১০০')}];
if(at(4.2)&&q.z>7&&q.z<9)return['ক্যান্টিন',canteen];
if(at(1.2)&&dockAt()&&Math.abs(q.z)<2.5)return['নামুন',()=>{const d=dockAt();LN.position.set(30,0,d[0]);LN.rotation.y=Math.PI/2;BT.auto=BT.net=null;leave();me.position.set(30,.6,d[1]);vy=0;stopFishing()}];
if(at(7.2))return['মাছ ধরুন',cast]}
function boatAct(){if(BT.cine>0)return true;if(fish){reel();return true}if(BT.on){const s=boatSpot();if(s)s[1]();return true}
if(canBoard()){const d=dockAt();if(d==DOCK[0]&&!own.captain){if(!stats.ticket){ticketPop();return true}stats.ticket=0}BT.auto=BT.net=null;BT.on=true;BT.cine=.001;BT.from=me.position.z;LN.position.set(30,0,d[0]);LN.rotation.y=Math.PI/2;BT.pax=d==DOCK[0]?true:BT.pax;SFX.launchHorn();if(d==DOCK[0])setTimeout(()=>SFX.say('যাত্রীবৃন্দ, লঞ্চ এখন কুকরি-মুকরি ঘাটের উদ্দেশ্যে ছাড়ছে!',1),2300);const o=d[0]-82;playCutscene({dur:3.6,sub:d==DOCK[0]?'বেতুয়া লঞ্চ ঘাট → কুকরি-মুকরি রুটে স্বাগতম!':'কুকরি-মুকরি → বেতুয়া ফিরতি যাত্রায় স্বাগতম!',path:[[[4,4,62+o],[30,2,79+o]],[[18,9,56+o],[30,5,82+o]],[[47,13,64+o],[32,5,82+o]]],skip:()=>BT.cine=99});return true}return false}
function boatStep(dt,ix,iz,t){const q=BT.p;if(BT.cine>0){BT.cine+=dt;const k=Math.min(1,BT.cine/3.6),d=dockAt();me.position.set(30,.6+Math.max(0,k-.5)*1.2,BT.from+(d[0]-BT.from)*k);me.rotation.y=Math.atan2(0,d[0]-BT.from);walk(me,t*8,.6);
if(k==1){BT.cine=0;q.set(0,1.2,0);q.x=d==DOCK[0]?2.8:-2.8;BT.face=d==DOCK[0]?-Math.PI/2:Math.PI/2;yaw=d==DOCK[0]?Math.PI:0}return}
if(BT.helm){walk(me,0,0);q.set(0,7.2,8.2);BT.face=0;return}
const l=Math.hypot(ix,iz),h=LN.rotation.y;if(l>.1){const v=(sprint?6:3.5)*dt/Math.max(1,l),wx=(ix*Math.cos(yaw)+iz*Math.sin(yaw))*v,wz=(iz*Math.cos(yaw)-ix*Math.sin(yaw))*v,dx=wx*Math.cos(h)-wz*Math.sin(h),dz=wx*Math.sin(h)+wz*Math.cos(h);
if(!lhit(q.x+dx,q.z,q.y))q.x=Math.max(-3.8,Math.min(3.8,q.x+dx));if(!lhit(q.x,q.z+dz,q.y))q.z=Math.max(-10.8,Math.min(10.8,q.z+dz));BT.face=Math.atan2(dx,dz);const ph=Math.floor(t*9/Math.PI+.5);if(ph!==stepT){stepT=ph;SFX.step(false)}}
q.y+=(lfloor(q.x,q.z,q.y)-q.y)*Math.min(1,dt*14);walk(me,t*9,l>.1?.7:0)}
function boatTick(dt){const t=performance.now()/1000;
if(BT.helm){const g=gas||keys.KeyW||my<-.4,b=brake||keys.KeyS||my>.4,ix=mx+(keys.KeyD||0)-(keys.KeyA||0);BT.v+=((g?9:b?-3:0)-BT.v)*dt*.7;LN.rotation.y-=ix*dt*.6*Math.max(-1,Math.min(1,BT.v/3));helmW.rotation.z+=ix*dt*3}else if(!BT.auto&&!BT.net)BT.v*=1-Math.min(1,dt*.8);
DOCK.forEach(([z])=>{const h=LN.rotation.y,dx=30-LN.position.x,dz=z-LN.position.z,d=Math.hypot(dx,dz);if(d<24&&(dx*Math.sin(h)+dz*Math.cos(h))*BT.v>0){const cap=Math.max(1.2,d*.35);if(Math.abs(BT.v)>cap)BT.v+=(Math.sign(BT.v)*cap-BT.v)*Math.min(1,dt*3)}});
const a=LN.rotation.y,o=LN.position,x=o.x+Math.sin(a)*BT.v*dt,z=o.z+Math.cos(a)*BT.v*dt;
const fits=[-11,0,17].every(k=>{const px=x+Math.sin(a)*k,pz=z+Math.cos(a)*k;return pz>79&&pz<151&&Math.abs(px)<190});if(!BT.auto&&!BT.net){if(fits){o.x=x;o.z=z}else BT.v*=.3}
o.y=Math.sin(t*1.3)*.07;{const w=dockAt()&&Math.abs(BT.v)<1?.4:1;LN.rotation.z=Math.sin(t*.9)*.012*w;LN.rotation.x=Math.sin(t*.7+1)*.006*w}captain.position.x+=((BT.helm?1.6:0)-captain.position.x)*Math.min(1,dt*4);walkers.forEach((h,i)=>{h.position.z=Math.sin(t*.25+i*3)*9;h.rotation.y=Math.cos(t*.25+i*3)>0?0:3.14;walk(h,t*5,.5)});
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
else if(q.y<6.8&&mode!=2){cam.position.set(p.x+Math.sin(yaw)*4,p.y+2.3,p.z+Math.cos(yaw)*4);const c=cam.position.sub(LN.position).applyAxisAngle(UP,-LN.rotation.y);c.x=Math.max(-3.6,Math.min(3.6,c.x));c.z=Math.max(-10.6,Math.min(10.6,c.z));const a=BT.p.clone();a.y+=1.6;for(let i=1;i<=10;i++){const s=a.clone().lerp(c,i/10);if(LC.some(b=>s.x>b.x0-.12&&s.x<b.x1+.12&&s.z>b.z0-.12&&s.z<b.z1+.12&&s.y>b.y0&&s.y<b.y1)){c.lerpVectors(a,c,(i-1)/10);break}}c.applyAxisAngle(UP,LN.rotation.y).add(LN.position);cam.lookAt(p.x,p.y+1.2,p.z)}}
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
function back(){if(CS)$('skip').onclick();else if(!big.hidden)closeMap();else if(!$('phone').hidden)closePop();else if(!$('chat').hidden)closeAll();else if(!$('menu').hidden)$('menu').hidden=true;else if(photo)setPhoto(false);else pause()}
const arm=()=>{if(!armed&&!titled){armed=1;history.pushState({g:1},'')}};$('play').addEventListener('click',arm);addEventListener('pointerdown',arm,true);
addEventListener('popstate',()=>{if(armed){armed=0;back()}});addEventListener('keydown',e=>{if(e.key=='Escape'&&!titled)back()});
window.Capacitor?.Plugins?.App?.addListener('backButton',()=>titled?window.Capacitor.Plugins.App.exitApp():back());
el('button','about','ℹ️ About / Privacy Policy',$('menu')).onclick=()=>{$('menu').hidden=true;pop('চরফ্যাশন ওপেন ওয়ার্ল্ড v32\n\nPrivacy Policy: The game has no account, ads or analytics, and does not ask for your location. Progress, settings and nickname are stored on this device; clearing app data deletes them. In Online mode, your nickname, chat messages, character position and IP address are shared with players in your room, and the PeerJS connection and relay servers receive connection data. If you turn the mic on, your voice is sent live to the players in your room; the game does not record it. PeerJS loads from unpkg. Three.js and fonts load from jsDelivr, cdnjs and Google Fonts, which receive normal web request data such as your IP address. Spoken lines use your device’s text-to-speech engine, which may process text online. Contact: the developer email on the store listing.\n\nCredits: Three.js (MIT), Hind Siliguri (OFL).',[])};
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
if((q.x<-9||q.x>25)&&Math.abs(q.z+35)<2.8&&q.y<2.4){gain(100,30);float('⚽ গোল!');goalScore();SFX.say('গোল! দারুণ!',1.3);[0,.2,.4].forEach(a=>SFX.tone(2300,.15,.2,'square',a));for(let i=0;i<30;i++){const m=ball(.07,[gold,red,blue][i%3],q.x,1,q.z);sparks.push({m,v:new THREE.Vector3(Math.random()*6-3,Math.random()*6,Math.random()*6-3),t:1.2})}q.set(8,.43,-35);kickV=[0,0,0];return}
if(q.x<-9||q.x>25){gStreak=0;q.x=Math.max(-9,Math.min(25,q.x));vx*=-.6}if(q.z<-45.5||q.z>-24.5){q.z=Math.max(-45.5,Math.min(-24.5,q.z));vz*=-.6}q.x&&(fb.rotation.z-=vx*dt*3,fb.rotation.x+=vz*dt*3);kickV=[vx,uy,vz]}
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
const shop=drive&&Math.abs(speed)<1&&(near(-31,-79,8)||near(-18,-86,7));if(shop&&ride.dmg>0&&(stats.freeFix>0?stats.freeFix--:money>=100&&pay(100))){ride.dmg=0;toast('🔧 গাড়ি মেরামত হয়েছে · ৳১০০')}
if(drive&&ride.dmg>=3&&Math.random()<dt*7){const s=smoke[si2++%16],a=ride.rotation.y;s.position.set(ride.position.x+Math.sin(a),1.5,ride.position.z+Math.cos(a));s.life=1.5}
smoke.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.position.y+=dt*.8;const k=2-s.life;s.scale.set(k,k,1);s.material.opacity=s.life*.35});
motes.forEach((m,i)=>{m.position.y=Math.sin(t*.7+i)*.3;m.rotation.y=Math.sin(t*.15+i)*.4;m.material.opacity=night()?.9:.25;m.visible=!saver});leds.visible=night()}
// v20
PINS.push(['কুকরি-মুকরি চর',35,172]);
const mc_=el('button','mclose','✕',$('menu'));mc_.className='cx';$('menu').prepend(mc_);mc_.onclick=closeAll;
ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;toast('গ্রাফিক্স পুনরায় চালু হচ্ছে…');setTimeout(()=>{if(paused&&ren.getContext().isContextLost()){save();location.reload()}},6000)});
ren.domElement.addEventListener('webglcontextrestored',()=>{paused=false;composer=null;bloomOn=false;ck='';dirty=1;applyGfx()});
// v21 multiplayer (PeerJS, host relays)
const rem=new Map(),links=new Map(),muted=new Set(),PID='charfasson-game-';let peer=null,hostL=null,isHost=false,myId='',room='',lastPos=[0,0,0];
const OFFMSG='ইন্টারনেট নেই বা কানেকশন সমস্যা — অফলাইনে খেলুন',status=s=>{$('lst').textContent=s;toast(s)},clean=(s,n)=>String(s??'').slice(0,n);
const netBtns=['💬','👥'].map((t,i)=>{const b=el('button',i?'who':'talk',t,$('top'));$('top').insertBefore(b,$('map'));b.hidden=true;return b});
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.2/dist/peerjs.min.js';s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s);setTimeout(no,12000)});
function drop(id){dropVoice(id);const q=rem.get(id);if(!q)return;scene.remove(q.h);if(q.v)scene.remove(q.v);q.tag.remove();const b=bubbles.get(q.h);if(b){b.el.remove();bubbles.delete(q.h)}rem.delete(id);badge()}
function endNet(msg){voiceEnd();const p=peer;peer=hostL=null;joined=false;clearTimeout(rj);links.clear();[...rem.keys()].forEach(drop);try{p&&p.destroy()}catch(e){}netBtns.forEach(b=>b.hidden=true);document.body.classList.remove('online');$('cp').hidden=$('shr').hidden=$('enter').hidden=true;if(msg)status(msg)}
const badge=()=>netBtns[1].textContent='👥'+(rem.size+1);
function sendAll(m,except){if(isHost)links.forEach((c,id)=>{if(id!==except&&c.open)c.send(m)});else if(hostL&&hostL.open)hostL.send(m)}
function ready(msg){joined=true;netBtns.forEach(b=>b.hidden=false);document.body.classList.add('online');badge();status(msg);$('enter').hidden=!titled;$('cp').hidden=$('shr').hidden=false}
function wire(c){c.on('data',m=>{if(!m||typeof m!=='object')return;const id=isHost?c.peer:clean(m.id,64);if(id===myId)return;if(m.t=='r'||m.t=='f'||m.t=='w')return raceMsg(m,c);if(m.t=='bye'&&!isHost)return endNet('হোস্ট রুম বন্ধ করেছে');if(m.t=='x'){if(isHost)sendAll({t:'x',id},c.peer);return drop(id)}if(isHost)sendAll({...m,id},c.peer);if(m.t=='z')v40Msg(id,m);if(m.t=='s')onState(id,m.s);if(m.t=='c')onChat(id,clean(m.m,80));if(m.t=='p')setPin(m.x,m.z,id);if(m.t=='g'&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&!muted.has(id)){way=[m.x,m.z];notify('🧭 '+(rem.get(id)?.nick||'বন্ধু')+' রুট পিন পাঠিয়েছে')}if(m.t=='h'&&BT.auto){BT.auto=BT.net=null;toast('বন্ধু অটো-সেইল থামিয়েছে')}if(m.t=='k'&&!muted.has(id))burst(m.x,m.y,m.z)});
c.on('close',()=>{if(isHost){if(links.get(c.peer)===c)links.delete(c.peer)}else if(peer&&joined&&c===hostL){toast('পুনরায় সংযোগ হচ্ছে…');tries=0;clearTimeout(rj);rj=setTimeout(rejoin,1500)}})}
async function startNet(host){const code=host?String(1000+Math.random()*9000|0):$('code').value.trim();if(!host&&!/^\d{4}$/.test(code))return status('৪ সংখ্যার কোড লিখুন');endNet();status('সংযোগ হচ্ছে…');
try{await loadPeer();isHost=host;room=code;const p=peer=host?new Peer(PID+code):new Peer();p.on('call',answer);const timer=setTimeout(()=>{if(peer===p&&!joined&&!(host?p.open:hostL&&hostL.open))endNet(OFFMSG)},15000);
p.on('open',id=>{myId=id;if(peer!==p)return;if(host){if(!rem.size)ready('রুম কোড: '+code+' — বন্ধুদের পাঠান')}else if(!hostL){hostL=p.connect(PID+code,{reliable:true});hostL.on('open',()=>{clearTimeout(timer);ready('রুম '+code+' এ যুক্ত হয়েছেন')});wire(hostL)}});
p.on('connection',c=>c.on('open',()=>{if(links.size>=7&&!links.has(c.peer))return c.close();links.set(c.peer,c);wire(c);toast('নতুন বন্ধু যোগ দিল!')}));
p.on('disconnected',()=>setTimeout(()=>{if(peer===p&&!p.destroyed)p.reconnect()},1500));
p.on('error',e=>{if(peer!==p)return;if(e.type=='unavailable-id'){endNet();return startNet(true)}if(e.type=='peer-unavailable')return host||joined?0:endNet('রুম পাওয়া যায়নি');if(!joined&&!(host?p.open:hostL&&hostL.open))endNet(OFFMSG)})}catch(e){endNet(OFFMSG)}}
function onState(id,s){if(!Array.isArray(s))return;const [x,y,z,ry,an,veh,col,nick,boat,ship,pc,ng,px]=s;if(![x,y,z,ry,col].every(Number.isFinite))return;let q=rem.get(id);
if(!q||q.col!==col){if(q)drop(id);else if(rem.size>=7)return;const h=human(col<0?0x16a085:col,false,col<0?'player':'');h.rotation.order='YXZ';h.position.set(x,y,z);const tag=document.createElement('div');tag.className='tag';document.body.append(tag);q={h,tag,col,v:null,kind:''};rem.set(id,q);badge()}
const kind=/^[a-z]{1,10}$/.test(veh)?veh:'';const key=kind?kind+'|'+(pc|0)+'|'+(ng?1:0):'';if(key!==q.kind){if(q.v)scene.remove(q.v);q.v=null;q.kind=key;if(kind)try{q.v=vehicle(kind,0x1e88e5);tuneRemote(q.v,pc|0,ng);q.v.position.set(x,y,z)}catch(e){}}
Object.assign(q,{x,y,z,ry,an,boat,px:typeof px=='string'?px:'',seen:Date.now()});q.nick=q.tag.textContent=clean(nick,14)||'বন্ধু';
if(ship)netShip(ship);}
function onChat(id,text){const q=id?rem.get(id):null,h=id?q&&q.h:me;if(!h||!text||muted.has(id))return;chatLog.push([id,text]);if(chatLog.length>30)chatLog.shift();const old=bubbles.get(h);if(old)old.el.remove();const e=document.createElement('div');e.className='bubble';e.textContent=text;document.body.append(e);bubbles.set(h,{el:e,at:clock+2});notify((q?q.nick:'আপনি')+': '+text)}
function chat(text){text=clean(text,80).trim();if(!text||!peer)return;sendAll({t:'c',id:myId,m:text});onChat('',text);closeAll()}
setInterval(()=>{if(!peer||titled)return;const boat=BT.on?1:0,p=boat?BT.p:me.position,d=Math.hypot(p.x-lastPos[0],p.z-lastPos[2]);lastPos=[p.x,p.y,p.z];const m=me.body.children[0].material;
const an=rider?'ride':netPunch>0?'punch':swim?'swim':drive?'drive':dance>0?'dance':d>.45?'run':d>.05?'walk':'idle';
sendAll({t:'s',id:myId,s:[p.x,p.y,p.z,drive?ride.rotation.y:boat?BT.face:me.rotation.y,an,drive?ride.kind||'cng':'',m===hawaiiMat?-1:m.color.getHex(),$('nick').value,boat,BT.helm||BT.auto&&BT.auto.own?[LN.position.x,LN.position.z,LN.rotation.y,BT.helm?-1:BT.auto.to]:0,drive?tune.c|0:0,drive&&tune.g&&!tune.off?1:0,rider||0]});
rem.forEach((q,id)=>{if(Date.now()-q.seen>45000)drop(id)})},80);
const tv=new THREE.Vector3();
function netTick(dt,t){const k=1-Math.exp(-10*dt);rem.forEach(q=>{const h=q.h;let tx=q.x,ty=q.y,tz=q.z,ry=q.ry;if(q.boat){const w=toW(tx,ty,tz);tx=w.x;ty=w.y;tz=w.z;ry+=LN.rotation.y}
tv.set(tx,ty,tz);if(h.position.distanceTo(tv)>40)h.position.copy(tv);else h.position.lerp(tv,k);h.rotation.y+=Math.atan2(Math.sin(ry-h.rotation.y),Math.cos(ry-h.rotation.y))*k;h.rotation.x=q.an=='swim'?1.3:0;
if(q.v){q.v.position.copy(h.position);q.v.rotation.y=h.rotation.y}h.visible=!q.v;
const run=q.an=='run',move=run||q.an=='walk';walk(h,t*(run?13:9),move?(run?.8:.6):q.an=='swim'?.3:0);
const L=h.limbs,a=q.an=='dance';L[2].rotation.z=a?2.3+Math.sin(t*9)*.5:.08;L[3].rotation.z=a?-2.3+Math.sin(t*9)*.5:-.08;L[3].rotation.x=q.an=='punch'?-1.6:0;if(q.an=='swim'){L[2].rotation.x=-t*5;L[3].rotation.x=-t*5+3.14}
tv.copy(h.position);tv.y+=2.05;const far=tv.distanceTo(cam.position)>80;tv.project(cam);q.tag.style.display=!far&&tv.z<1?'':'none';q.tag.style.left=(tv.x+1)*vw/2+'px';q.tag.style.top=(1-tv.y)*vh/2+'px'})}
const nickBox=$('nick');try{nickBox.value=localStorage.getItem('charfasson_nick')||''}catch(e){}
const named=f=>()=>{if(!$('agree').checked)return status('আগে ব্যবহারের শর্তে টিক দিন');try{localStorage.setItem('charfasson_terms2','1')}catch(e){}nickBox.value=nickBox.value.trim()||'বন্ধু';try{localStorage.setItem('charfasson_nick',nickBox.value)}catch(e){}f()};
$('online').onclick=()=>{try{$('agree').checked=!!localStorage.getItem('charfasson_terms2')}catch(e){}$('tos').hidden=$('agree').checked;$('lobby').hidden=false;$('lst').textContent='';loadPeer().catch(()=>status(OFFMSG))};
$('mk').onclick=named(()=>startNet(true));$('jn').onclick=named(()=>startNet(false));
$('cp').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(room):Promise.reject()).then(()=>status('কোড কপি হয়েছে: '+room)).catch(()=>status('রুম কোড: '+room))};
$('enter').onclick=()=>{$('lobby').hidden=true;$('play').click()};
$('play').addEventListener('click',()=>{$('lobby').hidden=true});
$('lobby').querySelector('.cx').onclick=()=>{$('lobby').hidden=true;if(titled)endNet()};
$('chat').querySelector('.cx').onclick=closeAll;
['বেতুয়া লঞ্চ ঘাটে আসো!','জ্যাকব টাওয়ারে আসো!','চলো লঞ্চে উঠি!','রেস দিবা?','হ্যালো বন্ধু!'].forEach(s=>el('button','',s,$('quick')).onclick=()=>chat(s));
$('send').onclick=()=>{chat($('msg').value);$('msg').value=''};
['nick','code','msg'].forEach(i=>$(i).addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Enter'&&i=='msg')$('send').click()}));
netBtns[0].onclick=()=>{const o=$('chat').hidden;closeAll();$('chat').hidden=!o};
netBtns[1].onclick=()=>pop('👥 রুম '+room+' · '+(rem.size+1)+' জন',[['📋 কোড কপি',()=>$('cp').click()],...[...rem].flatMap(([id,q])=>[[(muted.has(id)?'🔊 আনব্লক ':'🔇 ব্লক ')+q.nick,()=>muted.has(id)?muted.delete(id):muted.add(id)],['⚠️ রিপোর্ট '+q.nick,()=>report(id,q)]]),['🏁 রেস চ্যালেঞ্জ',raceMenu],['🚪 রুম ছাড়ুন',()=>{sendAll({t:isHost?'bye':'x',id:myId});setTimeout(()=>endNet('রুম ছেড়েছেন'),200)}]]);
// v22
let netPunch=0,joined=false,rj=0,tries=0,docked=DOCK[0];const chatLog=[],camS=new THREE.Vector3();
function tuneRemote(v,c,g){if(c>0){const paints=Object.values(CP),m=carPaint(COLORS[c-1]);v.traverse(o=>{if(paints.includes(o.material))o.material=m})}if(g){const n=add(poolG,new THREE.MeshBasicMaterial({map:dotT,color:0x00f0ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),0,.09,0,v);n.scale.set(.45,1,.6)}}
function rejoin(){clearTimeout(rj);if(!peer||isHost||!joined||hostL&&hostL.open)return;if(++tries>30)return endNet('সংযোগ ফিরে পাওয়া যায়নি');
if(peer.destroyed){$('code').value=room;return startNet(false)}
if(peer.disconnected)peer.reconnect();else{const old=hostL;hostL=null;if(old)old.close();const c=hostL=peer.connect(PID+room,{reliable:true});wire(c);c.on('open',()=>{tries=0;clearTimeout(rj);toast('আবার যুক্ত হয়েছেন ✓')})}rj=setTimeout(rejoin,4000)}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!peer||!joined)return;if(peer.disconnected&&!peer.destroyed)peer.reconnect();tries=0;rejoin()});
function report(id,q){muted.add(id);const text=['Charfasson player report','Player: '+q.nick,'ID: '+id,'Room: '+room,'Time: '+new Date().toISOString(),...chatLog.filter(x=>x[0]===id).map(x=>'> '+x[1])].join('\n');
(navigator.share?navigator.share({title:'Player report',text}):navigator.clipboard.writeText(text)).catch(()=>{});notify('ব্লক করা হয়েছে। রিপোর্টটি স্টোর পেজের developer ইমেইলে পাঠান।')}
LINES.horn=['হর্ন দিচ্ছো কেন?','সরে যাচ্ছি!'];
$('b4').addEventListener('pointerdown',()=>{if(!drive||BT.helm)return;const q=ride.position,a=ride.rotation.y;let count=0;traffic.forEach(o=>{if(o.v.position.distanceTo(q)<22)o.slow=2.5});
npcs.forEach(n=>{if(count>2||n===thief||n.aside||n.down>0||n.h.position.distanceTo(q)>10)return;count++;const s=Math.sign((n.h.position.x-q.x)*Math.cos(a)-(n.h.position.z-q.z)*Math.sin(a))||1;n.aside={x:Math.cos(a)*s*1.6,z:-Math.sin(a)*s*1.6,t:0};say(n.h,'horn',1.2)})});
const helper=crew(0xff8f00,-1.7,7.2,7.3,.6);
const splashes=Array.from({length:24},()=>{const s=spr(0xcfe8ff,.3,0,-5,0,scene,false);s.life=0;s.visible=false;return s});
function v22Tick(dt,t){netPunch-=dt;
npcs.forEach(n=>{const a=n.aside;if(!a)return;const was=a.t;a.t+=dt;const f=Math.max(0,Math.min(a.t,.6)-Math.min(was,.6))-Math.max(0,Math.min(a.t,4.6)-Math.max(was,4));n.x+=a.x*f/.6;n.z+=a.z*f/.6;if(a.t>4.6)n.aside=null});
sitters.forEach((h,i)=>{h.body.rotation.y=Math.sin(t*.5+i*2)*.14;h.limbs[2].rotation.x=-.4+Math.sin(t*.9+i)*.09});
helper.limbs[3].rotation.x=Math.sin(t*.4)>.8?-2+Math.sin(t*8)*.3:0;
const d=dockAt();if(!d)docked=null;else if(d!==docked&&Math.abs(BT.v)<2){docked=d;if(BT.on)SFX.say(d==DOCK[0]?'বেতুয়া লঞ্চ ঘাটে স্বাগতম!':'কুকরি-মুকরি চরে স্বাগতম!',1)}
const rain=$('time').value=='Rain',p=me.position;splashes.forEach(s=>{s.life-=dt;if(s.life<=0&&rain&&!saver){s.life=.2+Math.random()*.2;s.position.set(p.x+Math.random()*16-8,p.y+.12,p.z+Math.random()*16-8)}s.visible=rain&&s.life>0;const k=.5-s.life;s.scale.set(k,k*.35,1)})}
// v23
let nitro=0,fuel23=1,esc=0,race=null,bird=2,stop=0,prev=null;stats.chest=stats.chest||{};
const nb=el('button','nitro','🔥'),nbar=el('i','nbar','',nb),eb=el('div','esc'),ebar=el('i','ebar','',eb);nb.hidden=eb.hidden=true;el('b','','পালানো হচ্ছে…',eb);
nb.onpointerdown=e=>{nb.setPointerCapture(e.pointerId);stop=1};nb.onpointerup=nb.onpointercancel=()=>stop=0;
const flames=Array.from({length:14},()=>{const s=spr(0xff8c1a,.45,0,-5,0);s.life=0;s.visible=false;return s});let fk=0;
// bus
const STOPS=[['বাস টার্মিনাল',6,-70],['ফ্যাশন স্কয়ার',-15,29],['বেতুয়া লঞ্চ ঘাট',18,67.5]];
STOPS.forEach(([n,x,z])=>{[-1.4,1.4].forEach(o=>box(.12,2.6,.12,grey,x+o,1.3,z+1));box(3.4,.14,1.5,red,x,2.65,z+.7);box(2.6,.12,.5,blue,x,.55,z+1);board('🚌 '+n,x,3.2,z+1,3)});
const nearStop=()=>foot()&&STOPS.findIndex(s=>near(s[1],s[2],2.6));
function fade(){const f=el('div','','');f.className='fade';setTimeout(()=>f.remove(),1200)}
function busMenu(i){if(wanted)return toast('পুলিশ খুঁজছে — বাসে ওঠা যাবে না');pop('🚌 কোথায় যাবেন? (৳৩০)',STOPS.filter((s,j)=>j!==i).map(([n,x,z])=>[n,()=>{if(pay(30)){fade();respawn(x,z);toast('পৌঁছে গেছেন: '+n)}}]))}
// treasure
const chests=[[-15.5,LV[LV.length-1],1.5],[24,0,-45],[50,.6,178],[15,0,66],[-55,0,52]].map(([x,y,z])=>{const g=new THREE.Group();g.position.set(x,floorAt(x,z,y+.3),z);scene.add(g);box(.8,.45,.55,M(0x7a4a1e),0,.25,0,g);box(.84,.18,.59,gold,0,.55,0,g);box(.1,.3,.6,gold,0,.3,0,g);const s=spr(0xffd23f,1.8,0,.7,0,g);s.material.opacity=.5;g.glow=s;return g});
const nearChest=()=>foot()||!drive&&me.position.y>2?chests.findIndex((c,i)=>!stats.chest[i]&&c.position.distanceTo(me.position)<2.2):-1;
function sparkle(q,m,n){for(let i=0;i<n;i++){const s=ball(.06,m,q.x,q.y+.6,q.z);sparks.push({m:s,v:new THREE.Vector3(Math.random()*4-2,1+Math.random()*4,Math.random()*4-2),t:1.1})}}
function openChest(i){stats.chest[i]=1;const m=400+Math.random()*401|0;gain(m,60);sparkle(chests[i].position,gold,24);SFX.coin();juice(.4,80);float('🎁 গোপন বাক্স! ৳'+m);save()}
function v23Act(){const i=nearChest();if(i>=0){openChest(i);return true}const s=nearStop();if(s!==false&&s>=0){busMenu(s);return true}return false}
// lucky spin
const PRIZES=[['৳২০০',()=>gain(200,0)],['৳৫০০',()=>gain(500,0)],['৳১০০০',()=>gain(1000,0)],['🔧 ফ্রি মেরামত',()=>stats.freeFix=(stats.freeFix||0)+1],['⭐ +২০০ XP',()=>gain(0,200)],['❤ ফুল হেলথ',()=>hp=100]];
const sp=el('div','spin');sp.className='nm';sp.hidden=true;const sx=el('button','','✕',sp);sx.className='cx';sx.onclick=closeAll;el('b','','লাকি স্পিন · দিনে একবার',sp);el('b','','▼',sp);
const wheelEl=el('div','wheel','',sp);PRIZES.forEach(([n],i)=>el('span','',n,wheelEl).style.transform='rotate('+(i*60+30)+'deg)');const go_=el('button','','ঘোরান',sp),res=el('b','','',sp);
function spin(){closeAll();sp.hidden=false;const used=stats.spin===new Date().toDateString();go_.hidden=used;res.textContent=used?'আগামীকাল আবার আসুন':''}
go_.onclick=()=>{if(stats.spin===new Date().toDateString())return;stats.spin=new Date().toDateString();go_.hidden=true;const i=Math.random()*6|0;PRIZES[i][1]();save();wheelEl.style.transform='rotate('+(1800-(i*60+30))+'deg)';setTimeout(()=>{res.textContent='পেলেন: '+PRIZES[i][0];SFX.coin();juice(.2,60)},3100)};
// race
const GOALS=[['বেতুয়া লঞ্চ ঘাট',30,67],['জ্যাকব টাওয়ার',-18,8]];
const flag=add(new THREE.CylinderGeometry(2,2,40,20,1,true),new THREE.MeshBasicMaterial({color:0x00ff88,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),0,20,0);flag.visible=false;
function setRace(d){if(!GOALS[d])return;race={d,far:false,out:false,sent:false,end:Date.now()+180000};flag.position.set(GOALS[d][1],20,GOALS[d][2]);flag.visible=true;way=[GOALS[d][1],GOALS[d][2]];notify('🏁 রেস শুরু! গন্তব্য: '+GOALS[d][0])}
function winner(n){race=null;flag.visible=false;way=null;const t='🏆 প্রথম হয়েছে: '+n+'!';notify(t);float(t);SFX.coin();juice(.3,100)}
function finish(n){if(!race)return;sendAll({t:'w',n});winner(n)}
function raceMsg(m,c){if(m.t=='r'){if(isHost){if(race)return;sendAll({t:'r',d:m.d},c.peer)}setRace(m.d)}else if(m.t=='f'){if(isHost){const q=rem.get(c.peer);if(q)finish(q.nick)}}else if(!isHost)winner(clean(m.n,14))}
function raceMenu(){if(!rem.size)return toast('রুমে কোনো বন্ধু নেই');if(race)return toast('রেস চলছে');pop('🏁 রেস চ্যালেঞ্জ',GOALS.map(([n],d)=>[n,()=>{if(race)return;sendAll({t:'r',d});setRace(d)}]))}
el('button','','🏁 রেস চ্যালেঞ্জ',$('quick')).onclick=()=>{closeAll();raceMenu()};
function golden(){const b=bob.position;for(let i=0;i<10;i++)splash(b.x+Math.random()*3-1.5,b.z+Math.random()*3-1.5);sparkle(me.position,gold,30);float('✨ সোনালি ইলিশ! +৳৬০০');document.body.lastChild.classList.add('gold');navigator.vibrate&&navigator.vibrate([80,50,80,50,200])}
function seen(c){const a=c.h.position,p=me.position,x=p.x-a.x,z=p.z-a.z,d=Math.hypot(x,z);if(d>30||Math.abs(a.y-p.y)>3)return false;for(let i=1;i<d/1.5;i++){const k=i*1.5/d;if(blocked(a.x+x*k,a.z+z*k,p.y,.1))return false}return true}
function v23Tick(dt,t){const p=me.position,on=!titled&&!CS;
const can=on&&drive&&ride.kind!='bus';nb.hidden=!can;const boosting=can&&(stop||keys.KeyN)&&fuel23>0&&Math.abs(speed)>2;nitro=boosting?1:0;fuel23=Math.max(0,Math.min(1,fuel23+(boosting?-.4:.1)*dt));nbar.style.width=fuel23*100+'%';
if(boosting){const a=ride.rotation.y,s=flames[fk++%14];s.position.set(ride.position.x-Math.sin(a)*1.7+Math.random()*.3,.55,ride.position.z-Math.cos(a)*1.7);s.life=.3}
flames.forEach(s=>{s.life-=dt;s.visible=s.life>0;s.material.opacity=Math.max(0,s.life*3)});
const home=p.x>27&&p.x<35&&p.z>-12&&p.z<0,mosque=p.x>-5&&p.x<25&&p.z>-13&&p.z<14,hide=on&&wanted>=2&&(!drive&&(home||mosque)||cops.length>0&&!cops.some(seen));
esc=wanted>=2?Math.max(0,Math.min(1,esc+(hide?dt/8:-dt/4))):0;eb.hidden=!(on&&esc>0);ebar.style.width=esc*100+'%';if(esc>=1){esc=0;wanted=0;gain(100,20);notify('পুলিশের হাত থেকে পালালেন! +৳১০০')}
chests.forEach((c,i)=>{c.visible=!stats.chest[i];c.glow.scale.setScalar(1.6+Math.sin(t*3+i)*.4)});
if(nearChest()>=0)$('b3').textContent='বাক্স খুলুন';else{const s=nearStop();if(s!==false&&s>=0)$('b3').textContent='বাসে যান'}
if(race){if(!peer||Date.now()>race.end){race=null;flag.visible=false;way=null}else{const [,x,z]=GOALS[race.d],d=Math.hypot(p.x-x,p.z-z);if(prev&&Math.hypot(p.x-prev[0],p.z-prev[1])>25&&!race.out){race.out=true;toast('টেলিপোর্ট করায় এই রেসে বাদ')}
if(d>30)race.far=true;if(on&&d<5&&race.far&&!race.out&&!race.sent){race.sent=true;isHost?finish($('nick').value):sendAll({t:'f'})}}}prev=[p.x,p.z];
if(on&&(bird-=dt)<0){const night_=$('time').value=='Night';if(night_&&p.z>35){bird=1.3;[0,.09,.18,.27].forEach(a=>SFX.tone(4200,.05,.025,'sine',a));if(Math.random()<.35)SFX.burst(350,1,.12,'lowpass')}else if($('time').value=='Day'){bird=2+Math.random()*4;const f=2200+Math.random()*1200;[0,.13,.27].forEach((a,i)=>SFX.tone(f+i*260,.1,.04,'sine',a,f+500))}else bird=2}}
// v24 voice + friend play
let vMic=null,spkOn=true,rider=null,meet=null,pinMode=false,fwAt=0,micBusy=false;const vOut=new Map(),vIn=new Map(),vMuted=new Set();
const micBtn=el('button','micb','🎙️',$('top')),spkBtn=el('button','spkb','🎧',$('top'));[micBtn,spkBtn].forEach(b=>{$('top').insertBefore(b,$('map'));b.hidden=true;netBtns.push(b)});micBtn.className='off';
const lowRate={sdpTransform:s=>s.replace('useinbandfec=1','useinbandfec=1;maxaveragebitrate=24000')},NOMIC='মাইক পারমিশন পাওয়া যায়নি — শুধু চ্যাট চালু আছে';
function meter(stream){try{const a=SFX.c.createAnalyser();a.fftSize=256;SFX.c.createMediaStreamSource(stream).connect(a);return{a,d:new Uint8Array(256),hold:0}}catch(e){return null}}
function talking(m){if(!m)return false;m.a.getByteTimeDomainData(m.d);let s=0;for(let i=0;i<256;i++)s+=((m.d[i]-128)/128)**2;if(Math.sqrt(s/256)>.045)m.hold=Date.now()+350;return Date.now()<m.hold}
function dropVoice(id){const o=vOut.get(id),i=vIn.get(id);vOut.delete(id);vIn.delete(id);try{o&&o.close();if(i){i.au.srcObject=null;i.call.close()}}catch(e){}}
function callFriends(){if(!vMic||!peer||!peer.open)return;rem.forEach((q,id)=>{const c=vOut.get(id),s=c&&c.peerConnection&&c.peerConnection.connectionState;if(c&&s!=='failed'&&s!=='closed')return;try{if(c)c.close();vOut.set(id,peer.call(id,vMic.s,lowRate))}catch(e){}})}
function answer(call){try{call.answer(undefined,lowRate);call.on('stream',stream=>{const id=call.peer;const old=vIn.get(id);if(old&&old.call!==call){old.au.srcObject=null;old.call.close()}const au=new Audio();au.autoplay=true;au.srcObject=stream;au.muted=true;au.play().catch(()=>addEventListener('pointerdown',()=>au.play().catch(()=>{}),{once:true}));vIn.set(id,{call,au,m:meter(stream)})})}catch(e){}}
function micOff(){if(vMic)vMic.s.getTracks().forEach(t=>t.stop());vMic=null;vOut.forEach(c=>{try{c.close()}catch(e){}});vOut.clear();micBtn.className='off'}
function voiceEnd(){micOff();[...vIn.keys()].forEach(dropVoice);rider=null}
micBtn.onclick=async()=>{if(micBusy)return;if(vMic){if(ptt)return;micOff();return toast('মাইক বন্ধ')}micBusy=true;const p=peer;try{SFX.init();const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(!p||peer!==p)s.getTracks().forEach(t=>t.stop());else{vMic={s,m:meter(s)};micBtn.className='';micLive(!ptt);callFriends();toast(ptt?'কথা বলতে মাইক বাটন চেপে ধরে রাখুন':'মাইক চালু — বন্ধুরা আপনাকে শুনছে')}}catch(e){toast(NOMIC)}micBusy=false};
spkBtn.onclick=()=>{spkOn=!spkOn;spkBtn.className=spkOn?'':'off';toast(spkOn?'ভয়েস চালু':'ভয়েস বন্ধ')};
setInterval(()=>{if(!peer)return;vIn.forEach((v,id)=>{v.au.muted=!spkOn||!rem.has(id)||vMuted.has(id)||muted.has(id);const on=!v.au.muted&&talking(v.m),q=rem.get(id);if(q)q.tag.classList.toggle('talk',on);const b=document.querySelector('[data-pid="'+id+'"]');if(b)b.classList.toggle('talk',on)});micBtn.classList.toggle('talk',!!vMic&&talking(vMic.m))},100);
setInterval(callFriends,4000);
// players menu + teleport
function tp(id){const q=rem.get(id);if(!q)return;if(wanted)return toast('পুলিশ খুঁজছে — এখন যাওয়া যাবে না');rider=null;leave();const h=q.h.position;respawn(h.x,h.z);if(q.boat){BT.on=true;BT.p.set(q.x,q.y,q.z)}else{me.position.set(h.x+.6,q.y,h.z);swim=q.an=='swim'}vy=0;fade();toast(q.nick+' এর কাছে পৌঁছে গেছেন')}
netBtns[1].onclick=()=>{const list=[...rem];pop('👥 রুম '+room+' · '+(rem.size+1)+' জন',[['📤 Share Invite',invite],['📋 কোড কপি',()=>$('cp').click()],[pttLabel(),togglePtt],...(vMic?[['🔇 আমার মাইক পুরো বন্ধ',micOff]]:[]),...list.flatMap(([id,q])=>[['📍 কাছে যান · '+q.nick,()=>tp(id)],[(vMuted.has(id)?'🔈 আনমিউট ':'🔇 মিউট ')+q.nick,()=>vMuted.has(id)?vMuted.delete(id):vMuted.add(id)],[(muted.has(id)?'✅ আনব্লক ':'⛔ ব্লক ')+q.nick,()=>muted.has(id)?muted.delete(id):muted.add(id)],['⚠️ রিপোর্ট '+q.nick,()=>{vMuted.add(id);report(id,q)}]]),['🏁 রেস চ্যালেঞ্জ',raceMenu],['🚪 রুম ছাড়ুন',()=>{sendAll({t:isHost?'bye':'x',id:myId});setTimeout(()=>endNet('রুম ছেড়েছেন'),200)}]]);
list.forEach(([id,q])=>{const b=[...$('phone').children].find(b=>b.textContent=='📍 কাছে যান · '+q.nick&&!b.dataset.pid);if(b)b.dataset.pid=id})};
// ride with a friend
const seatAt=(v,o)=>{const a=v.rotation.y;o.position.set(v.position.x-Math.sin(a)*.6+Math.cos(a)*.35,v.position.y+.35,v.position.z-Math.cos(a)*.6-Math.sin(a)*.35);o.rotation.y=a;o.limbs.forEach((l,i)=>{l.rotation.x=i<2?-1.5:-.4;l.low.rotation.x=i<2?1.5:-.6})};
const rideable=()=>foot()&&!rider&&[...rem].find(([,q])=>q.an=='drive'&&q.v&&!q.kind.startsWith('bike')&&q.h.position.distanceTo(me.position)<4);
function hopOff(){const q=rem.get(rider);rider=null;me.limbs.forEach(l=>{l.rotation.x=0;l.low.rotation.x=0});if(q){const a=q.h.rotation.y,h=q.h.position,x=h.x+Math.cos(a)*2.2,z=h.z-Math.sin(a)*2.2,free=!blocked(x,z,0,.4);me.position.set(free?x:h.x,0,free?z:h.z)}else me.position.y=0;vy=0}
function v24Act(){if(rider){hopOff();return true}const f=rideable();if(f){rider=f[0];toast('বন্ধুর গাড়িতে উঠেছেন');return true}return false}
// meeting pin
const pinBeam=add(new THREE.CylinderGeometry(.7,.7,120,14,1,true),new THREE.MeshBasicMaterial({color:0x38d6ff,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),0,60,0);pinBeam.visible=false;
function setPin(x,z,id){if(!Number.isFinite(x)||!Number.isFinite(z)||id&&muted.has(id))return;meet={x,z,end:Date.now()+180000};pinBeam.position.set(x,60,z);pinBeam.visible=true;notify('📍 '+(id?rem.get(id)?.nick||'বন্ধু':'আপনি')+': এখানে সবাই আসো!')}
function dropPin(x,z){sendAll({t:'p',id:myId,x,z});setPin(x,z)}
const mapPin=el('button','mpin','📍 মিটিং পিন',big);mapPin.onclick=()=>{pinMode=true;toast('ম্যাপে জায়গায় ট্যাপ করুন')};
bc.addEventListener('pointerdown',e=>{if(!pinMode)return;e.stopImmediatePropagation();pinMode=false;dropPin((e.clientX-vw/2)/sc+mcx,(e.clientY-vh/2)/sc+mcz);drawMap()},true);
// fireworks
const fwPool=Array.from({length:150},()=>{const s=spr(0xffffff,.9,0,-9,0);s.material.fog=false;s.life=0;s.visible=false;s.vel=new THREE.Vector3();return s});let fwi=0;
function burst(x,y,z){if(![x,y,z].every(Number.isFinite))return;const col=pick([0xff3b6b,0x38d6ff,0xffd23f,0x7cff4d,0xc77dff]);for(let i=0;i<50;i++){const s=fwPool[fwi++%150],a=Math.random()*6.283,b=Math.random()*2-1,v=6+Math.random()*4,c=Math.sqrt(1-b*b);s.material.color.setHex(col);s.position.set(x,y,z);s.vel.set(Math.cos(a)*c*v,b*v,Math.sin(a)*c*v);s.life=1.6+Math.random()*.6}SFX.burst(110,1,.9,'lowpass');[.25,.4,.55].forEach(d=>SFX.burst(2500,.12,.25,'highpass',d))}
function fireworks(){if(Date.now()-fwAt<1500)return;fwAt=Date.now();const p=me.position,tower=Math.hypot(p.x+18,p.z)<Math.hypot(p.x-30,p.z-72);const x=(tower?-18:30)+Math.random()*10-5,y=(tower?48:22)+Math.random()*6,z=(tower?0:74)+Math.random()*8-4;sendAll({t:'k',id:myId,x,y,z});burst(x,y,z)}
el('button','','📍 এখানে সবাই আসো!',$('quick')).onclick=()=>{closeAll();dropPin(me.position.x,me.position.z)};
el('button','','🎆 আতশবাজি',$('quick')).onclick=()=>{closeAll();fireworks()};
function v24Tick(dt){mapPin.hidden=!peer;
if(meet&&(Date.now()>meet.end||!peer)){meet=null;pinBeam.visible=false}
fwPool.forEach(s=>{s.life-=dt;s.visible=s.life>0;if(s.visible){s.vel.y-=5*dt;s.vel.multiplyScalar(1-dt*1.1);s.position.addScaledVector(s.vel,dt);s.material.opacity=Math.min(1,s.life)}});
if(rider){const q=rem.get(rider);if(!q||!q.v||q.an!='drive')hopOff();else{seatAt(q.h,me);me.visible=mode!=2;$('b3').textContent='নামুন'}}else if(rideable())$('b3').textContent='বন্ধুর গাড়িতে উঠুন';
rem.forEach(q=>{if(!q.px)return;const d=q.px===myId?(drive?ride:null):rem.get(q.px)?.h;if(d)seatAt(d,q.h)})}
// v25
let ptt=false,prevFuel=fuel,chimeAt=0,gStreak=0;try{ptt=localStorage.getItem('charfasson_ptt')=='1'}catch(e){}
// push-to-talk and invite
const micLive=on=>{if(vMic)vMic.s.getAudioTracks().forEach(t=>t.enabled=on)};
const pttLabel=()=>'🎙️ Push-to-Talk: '+(ptt?'চালু':'বন্ধ');
function togglePtt(){ptt=!ptt;try{localStorage.setItem('charfasson_ptt',ptt?'1':'0')}catch(e){}micLive(!ptt);pttSet.textContent=pttLabel();toast(ptt?'কথা বলতে মাইক বাটন চেপে ধরে রাখুন':'মাইক সবসময় চালু থাকবে (অন করলে)')}
const pttSet=el('button','pttb',pttLabel(),$('menu'));pttSet.onclick=togglePtt;
micBtn.addEventListener('pointerdown',e=>{if(ptt&&vMic){micBtn.setPointerCapture(e.pointerId);micLive(true)}});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>micBtn.addEventListener(n,()=>{if(ptt)micLive(false)}));micBtn.oncontextmenu=e=>e.preventDefault();
function invite(){if(!room)return;const url=location.protocol.startsWith('http')?'\n'+location.href.split(/[?#]/)[0]:'',text='চরফ্যাশন 3D-তে আমার সাথে খেলতে আসো! 🎮\nরুম কোড: '+room+'\n"অনলাইন মাল্টিপ্লেয়ার" চেপে কোড লিখে যোগ দাও।'+url;
const copy=()=>navigator.clipboard.writeText(text).then(()=>status('আমন্ত্রণ কপি হয়েছে')).catch(()=>status('রুম কোড: '+room));
navigator.share?navigator.share({text}).catch(e=>{if(e.name!='AbortError')copy()}):copy()}
$('shr').onclick=invite;
// canteen
function canteen(){const eat=(cost,msg,sec)=>()=>{if(!pay(cost))return;hp=100;if(sec)boost=sec;stats.food=(stats.food||0)+1;save();toast(msg)};
pop('🍽️ লঞ্চ ক্যান্টিন',[['☕ চা-নাস্তা ৳২০',eat(20,'☕ চা-সিঙ্গারা · ❤ ১০০',0)],['🍛 ভাত-মাছ ৳৮০',eat(80,'🍛 ভাত-মাছ · ❤ ১০০ · ⚡ ৯০ সেকেন্ড বুস্ট',90)]])}
// football scoreboard
function goalScore(){stats.goals=(stats.goals||0)+1;gStreak++;let t='⚽ স্কোরবোর্ড · টানা '+gStreak+' · মোট '+stats.goals;if(gStreak>=3){gStreak=0;gain(300,50);float('🎩 হ্যাট-ট্রিক! +৳৩০০');t='🎩 হ্যাট-ট্রিক বোনাস! মোট গোল '+stats.goals}save();toast(t)}
// Jakob Tower light show
LN.rotation.order='YXZ';
const towerLeds=new THREE.Group();scene.add(towerLeds);const ledMats=Array.from({length:11},()=>new THREE.MeshBasicMaterial());
for(let k=0;k<9;k++){const m=ledMats[k];[-6.28,6.28].forEach(x=>[3,-4.25].forEach(z=>box(.14,3.7,.14,m,-18+x,2+k*4,z,towerLeds)));box(12,.1,.1,m,-18,4+k*4,-4.3,towerLeds)}
[[7.05,40.3,9],[5.7,42.8,10]].forEach(([rad,y,i])=>add(new THREE.TorusGeometry(rad,.13,6,40),ledMats[i],-18,y,-.5,towerLeds).rotation.x=Math.PI/2);
function v25Tick(dt,t){const dark=night();towerLeds.visible=dark;if(dark)ledMats.forEach((m,i)=>m.color.setHSL((t*.18+i*.085)%1,1,.55));
$('fuelw').style.display=drive&&fuel<20?'':'none';
if(fuel>prevFuel+.001&&Date.now()>chimeAt){chimeAt=Date.now()+(fuel>=100?0:900);[880,1175,1568].forEach((f,i)=>SFX.tone(f,.14,.18,'sine',i*.08));if(fuel>=100)toast('⛽ ট্যাংক ফুল')}prevFuel=fuel;
if(drive){const v=ride;if(!v.ind){const L={bus:3.6,bike:.95,car:1.85,micro:2.15}[v.kind]||1.45,x=v.kind=='bike'?.3:.75;v.ind=[1,-1].map(s=>[L,-L].map(z=>spr(0xffa000,.65,s*x,.85,z,v)))}
const steer=mx+(keys.KeyD||0)-(keys.KeyA||0),blink=Math.abs(steer)>.6&&Math.abs(speed)>1&&t%.6<.35;v.ind.forEach((side,i)=>side.forEach(s=>s.visible=blink&&(i?steer>0:steer<0)))}
[...parked,...traffic.map(o=>o.v)].forEach(v=>{if(v.ind&&(!drive||v!==ride))v.ind.flat().forEach(s=>s.visible=false)})}
// v32 map: pan, zoom, GPS route
let mcx=0,mcz=5,mzoom=1,pinch=0,track26=0,beat26=0,beatAt=0,netAt=0;const ptrs=new Map();
const RD=(x,z)=>[{r:'a',x:Math.max(-195,Math.min(195,x)),z:20},{r:'b',x:40,z:Math.max(-169,Math.min(65,z))},{r:'c',x:Math.max(-195,Math.min(140,x)),z:-100}].sort((p,q)=>Math.hypot(p.x-x,p.z-z)-Math.hypot(q.x-x,q.z-z))[0];
function routeTo(f,t){if((f[1]>100)!=(t[1]>100)){const n=f[1]>100;return [...routeTo(f,n?[30,158]:[30,68]),...routeTo(n?[30,68]:[30,158],t)]}
if(Math.hypot(t[0]-f[0],t[1]-f[1])<45||f[1]>70||t[1]>70)return[f,t];const a=RD(...f),b=RD(...t),J={ab:[[40,20]],bc:[[40,-100]],ac:[[40,20],[40,-100]]};let k=[a.r,b.r].sort().join(''),mid=a.r==b.r?[]:J[k];if(a.r>b.r)mid=[...mid].reverse();return[f,[a.x,a.z],...mid,[b.x,b.z],t]}
const here=()=>[me.position.x,me.position.z],route=()=>routeTo(here(),way),metres=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)|0;
function stroke(c,pts,X,Z,wd){[['#00e5ff',wd*2.2,.45],['#ffe600',wd,1]].forEach(([col,l,al])=>{c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=l;c.lineJoin=c.lineCap='round';c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));c.stroke()});c.globalAlpha=1}
function miniRoute(X,Z){if(!way)return;stroke(mc,route(),X,Z,2);mc.fillStyle='#e10600';mc.beginPath();mc.arc(Math.max(8,Math.min(112,X(way[0]))),Math.max(8,Math.min(112,Z(way[1]))),4.5,0,7);mc.fill()}
const mt=el('div','mtools','',big),dist=el('b','mdist','',big),tool=(t,f)=>{const b=el('button','',t,mt);b.onclick=f;return b};
const zoomBy=k=>{mzoom=Math.max(.7,Math.min(5,mzoom*k));drawMap()};
tool('＋',()=>zoomBy(1.35));tool('－',()=>zoomBy(1/1.35));tool('📍 আমার অবস্থান',()=>{[mcx,mcz]=here();mzoom=Math.max(mzoom,2);drawMap()});
const clr=tool('রুট মুছুন',()=>{way=null;$('ft').hidden=true;drawMap()}),shp=tool('📤 সবাইকে দেখান',()=>{if(way){sendAll({t:'g',id:myId,x:way[0],z:way[1]});toast('বন্ধুদের ম্যাপে পিন পাঠানো হয়েছে')}});
function mapRoute(){clr.hidden=dist.hidden=!way;shp.hidden=!way||!peer;if(!way)return;const X=x=>vw/2+(x-mcx)*sc,Z=z=>vh/2+(z-mcz)*sc,p=route();stroke(g,p,X,Z,4);dist.textContent='গন্তব্য: '+metres(p)+' মি.';g.fillStyle='#e10600';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(X(way[0]),Z(way[1])-13,8,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(X(way[0])-5,Z(way[1])-8);g.lineTo(X(way[0]),Z(way[1]));g.lineTo(X(way[0])+5,Z(way[1])-8);g.fill()}
function mapTap(cx,cy){let x=(cx-vw/2)/sc+mcx,z=(cy-vh/2)/sc+mcz;const pin=PINS.find(q=>Math.hypot(q[1]-x,q[2]-z)<12/Math.max(1,sc/2));if(pin)[,x,z]=pin;way=[x,z];$('ft').hidden=false;drawMap()}
bc.onpointerdown=null;bc.addEventListener('pointerdown',e=>{bc.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:ptrs.size>0});if(ptrs.size>1){ptrs.forEach(p=>p.moved=true);pinch=0}});
bc.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>9)p.moved=true;
if(ptrs.size>1){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoomBy(d/pinch);pinch=d}else if(p.moved){mcx=Math.max(-200,Math.min(200,mcx-dx/sc));mcz=Math.max(-175,Math.min(190,mcz-dy/sc));drawMap()}});
['pointerup','pointercancel'].forEach(n=>bc.addEventListener(n,e=>{const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);pinch=0;if(p&&!p.moved&&n=='pointerup')mapTap(p.x,p.y)}));
const gpsPin=new THREE.Group();scene.add(gpsPin);add(new THREE.ConeGeometry(.7,2,12),red,0,2,0,gpsPin).rotation.x=Math.PI;ball(.75,red,0,3.4,0,gpsPin);add(new THREE.CylinderGeometry(.15,.15,30,8),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.35,depthWrite:false}),0,18,0,gpsPin);
// auto-sail captain
function sailTo(to){if(!BT.on)return;BT.helm=false;gas=brake=0;const z=DOCK[to][0];if(Math.hypot(LN.position.x-30,LN.position.z-z)<3)return toast('লঞ্চ এই ঘাটেই আছে');BT.auto={to,own:true,gone:0};SFX.launchHorn();toast('ক্যাপ্টেন যাত্রা শুরু করলেন');if(to==1)SFX.say('যাত্রীবৃন্দ, লঞ্চ এখন কুকরি-মুকরি ঘাটের উদ্দেশ্যে ছাড়ছে!',1)}
const turn=(want,k)=>{LN.rotation.y+=Math.atan2(Math.sin(want-LN.rotation.y),Math.cos(want-LN.rotation.y))*k};
function netShip(s){if(BT.helm||BT.cine||!Array.isArray(s)||!s.every(Number.isFinite))return;const to=s[3];if(BT.auto&&BT.auto.own){if(to!==-1)return;BT.auto=null}BT.net={x:Math.max(-190,Math.min(190,s[0])),z:Math.max(79,Math.min(151,s[1])),r:s[2]};BT.auto=to===0||to===1?{to,own:false}:null;netAt=Date.now()}
const bar=el('div','lbar'),sailBtn=el('button','asail','',bar),songBtn=el('button','song','',bar);bar.hidden=true;
sailBtn.onclick=()=>BT.auto?(pop('⚓ অটো-সেইল চলছে',[['থামান',()=>{sendAll({t:'h',id:myId});BT.auto=null;BT.net=null}]])):pop('⚓ ক্যাপ্টেন, কোথায় যাবেন?',[['বেতুয়া লঞ্চ ঘাট',()=>sailTo(0)],['কুকরি-মুকরি ঘাট',()=>sailTo(1)]]);
const SONGS=[[0,2,4,7,4,2,0,-1,2,4,7,9,7,4,2,-1],[7,9,12,9,7,-1,4,7,9,7,4,2,0,-1,2,4],[0,-1,4,-1,7,9,7,-1,5,4,2,-1,0,2,0,-1]];
const songName=()=>songBtn.textContent=track26<3?'🎵 গান '+'১২৩'[track26]:'🔇 গান বন্ধ';songName();songBtn.onclick=()=>{track26=(track26+1)%4;songName()};
const ledMs=[...new Set(leds.children.map(m=>m.material))],ledBase=ledMs.map(m=>m.color.clone());
function v26Tick(dt,t){gpsPin.visible=!!way;if(way){gpsPin.position.set(way[0],0,way[1]);gpsPin.rotation.y=t*2}
const o=LN.position,a=BT.auto;
if(a&&a.own){const z=DOCK[a.to][0],dx=30-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d<.6){o.x=30;o.z=z;LN.rotation.y=Math.PI/2;BT.v=0;BT.auto=null;SFX.launchHorn();toast('লঞ্চ ঘাটে ভিড়েছে')}else{const v=Math.min(6,Math.max(.8,d*.25),1+a.gone*.6),step=Math.min(d,v*dt);o.x+=dx/d*step;o.z+=dz/d*step;a.gone+=step;BT.v=v;turn(d<18||a.gone<12?Math.PI/2:Math.atan2(dx,dz),Math.min(1,dt*1.2))}}
else if(BT.net&&!BT.helm){const k=Math.min(1,dt*8);o.x+=(BT.net.x-o.x)*k;o.z+=(BT.net.z-o.z)*k;turn(BT.net.r,k);if(a)BT.v=4;if(Date.now()-netAt>1500){BT.net=null;BT.auto=null;BT.v=0}}
bar.hidden=!(BT.on&&!BT.cine&&!CS&&!titled);if(!bar.hidden){sailBtn.hidden=BT.helm;sailBtn.textContent=a?'⚓ অটো-সেইল চলছে':'⚓ যাত্রা শুরু করুন';if(a&&Math.abs(BT.p.y-7.2)<.4&&Math.hypot(BT.p.x,BT.p.z-8.3)<1.4)$('b3').textContent='নিজে চালান'}
const sailing=BT.on&&(!!BT.auto||Math.abs(BT.v)>1.2);if(sailing&&track26<3&&!CS&&t>=beatAt){beatAt=t+[.3,.26,.36][track26];const n=SONGS[track26][beat26%16],hz=s=>293.66*2**(s/12);if(n>=0)SFX.tone(hz(n),.32,.07,'triangle');if(beat26%4==0)SFX.tone(hz([0,-5,-7,-5][(beat26>>2)%4])/2,.5,.08,'sine');if(beat26%2)SFX.burst(5000,.04,.05,'highpass');beat26++}
const pulse=sailing&&track26<3&&night()?.35+.65*Math.max(0,1-(1-(beatAt-t)/.3)):1;ledMs.forEach((m,i)=>m.color.copy(ledBase[i]).multiplyScalar(Math.max(.35,Math.min(1,pulse))))}
bake(scene,new Set([...cabs,...coins,beacon,bob,gem,fb,flag,pinBeam,...signs]));applyGfx();load(80);
try{frame(performance.now());window.booted=1}catch(e){showError(e)}
requestAnimationFrame(loop);

// v32: fare bargaining + street events
{ren.shadowMap.type=THREE.PCFSoftShadowMap;PAL.Day[0]=0x3d97ea;PAL.Day[1]=0xd4ecff;PAL.Day[4]*=.3;PAL.Day[3]=1.12;fx();
const npc=(col,kind)=>{const n=human(col,false,kind);shade(n);n.visible=false;return n};
const pax=npc(0x2a9d8f),goon=npc(0x222222),cop=npc(0x1d3461,'police'),van=vehicle('cng',0x1b2a6b);van.visible=false;
const pin=add(new THREE.ConeGeometry(.3,.6,8),new THREE.MeshBasicMaterial({color:0xffd23f}),0,2.8,0,pax);pin.rotation.x=Math.PI;
const SPOTS=[[-30,25.6],[62,14.4],[-80,14.4],[45,46],[105,25.6],[35,-40]],DEST=[['জ্যাকব টাওয়ার',-18,17],['বেতুয়া ঘাট',40,62],['চরফ্যাশন বাজার',68,21],['থানা',-68,17]];
const bus=PINS.find(q=>q[0].includes('বাস'));
let P='off',G='off',pt=3,gt=45,run=0,last=0,fare=0,to=null;
const pick1=a=>a[Math.random()*a.length|0],near=(o,d)=>o.position.distanceTo(ride.position)<d;
const move=(o,x,z,v,dt)=>{const q=o.position,dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz);if(l>.3){const k=Math.min(l,v*dt)/l;q.x+=dx*k;q.z+=dz*k;o.rotation.y=Math.atan2(dx,dz)}return l};
const go=price=>{P='ride';pax.visible=false;const d=Math.hypot(to[1]-ride.position.x,to[2]-ride.position.z);startJob('যাত্রী',[[to[1],to[2]]],45+d/3,price,0,{dn:to[0],len:d})};
const leave=line=>{P='off';pt=20;pax.visible=false;toast(line)};
const siren=()=>{for(let i=0;i<12;i++)setTimeout(()=>SFX.tone(i%2?900:650,.3,.18),i*320)};
const flee=()=>{G='chase';run=7;toast('চাঁদাবাজ: ওই দাঁড়া! পালাস কই?')};
const police=()=>{G='police';run=7;siren();cop.visible=van.visible=true;van.position.set(goon.position.x-20,0,goon.position.z);cop.position.copy(van.position);toast('📞 ৯৯৯: পুলিশ আসছে!')};
const pay=()=>{if(money<400){toast('টাকা নাই!');return flee()}money-=400;save();G='leave';run=4;toast('চাঁদাবাজ: ভালো থাকেন মামা!')};
ANIM.push(t=>{const dt=Math.min(.05,t-last);last=t;pt-=dt;gt-=dt;run-=dt;
if(P=='ask')leave('যাত্রী: থাক মামা, অন্যটা দেখি।');
if(G=='ask')flee();
if(P=='off'&&pt<0&&!job){const sp=pick1(SPOTS);pax.position.set(sp[0],0,sp[1]);pax.visible=true;P='wait';to=pick1(DEST.filter(d=>Math.hypot(d[1]-sp[0],d[2]-sp[1])>35))}
if(P=='wait'){pin.position.y=2.8+Math.sin(t*4)*.2;
if(job){P='off';pt=20;pax.visible=false}else if(drive&&!CS&&!wanted&&G=='off'&&['cng','auto','bike'].includes(ride.kind)&&near(pax,6)&&Math.abs(speed)<8){P='ask';speed=0;fare=Math.round(60+pax.position.distanceTo(new THREE.Vector3(to[1],0,to[2]))*.45);const more=Math.round(fare*1.22);
pop(`যাত্রী: মামা, ${to[0]} যাবেন? ৳ ${fare} দিব!`,[[`রাজি (৳ ${fare})`,()=>go(fare)],[`৳ ${more} দাবি`,()=>Math.random()<.7?go(more):leave('যাত্রী: এত ভাড়া! হেলিকপ্টার নাকি মামা?')],['নিন না / Skip',()=>leave('যাত্রী: আচ্ছা, যান!')]])}}
if(P=='ride'&&!job){P='off';pt=15}
const p=ride.position,zone=(Math.abs(p.z-20)<6&&p.x>8&&p.x<100)||(Math.abs(p.x-40)<6&&p.z>28&&p.z<65)||(bus&&Math.hypot(p.x-bus[1],p.z-bus[2])<18);
if(G=='off'&&gt<0&&drive&&!CS&&!wanted&&zone&&Math.abs(speed)>2&&Math.random()<dt*.15){G='come';run=8;const a=ride.rotation.y,k=speed<0?-9:9;goon.position.set(p.x+Math.sin(a)*k+2,0,p.z+Math.cos(a)*k);goon.visible=true}
if(G=='come'){move(goon,p.x,p.z,4,dt);if(drive&&near(goon,6)){G='ask';speed=0;SFX.hit();pop('চাঁদাবাজ: এই এলাকায় গাড়ি চালাইলে ৳ 400 দিতে হবে!',[['দিয়ে দিন (৳ 400)',pay],['পুলিশে ফোন (999)',police],['দিব না (পালাও / লড়াই)',flee]])}else if(run<0||!drive)G='end'}
if(G=='chase'){move(goon,p.x,p.z,6,dt);if(run<0||!near(goon,45)){G='end';toast('বাঁচা গেল!')}}
if(G=='leave'){goon.position.z+=dt*(goon.position.z<20?-2:2);if(run<0)G='end'}
if(G=='police'){move(van,goon.position.x-3,goon.position.z,11,dt);if(run<5){cop.position.y=0;move(cop,goon.position.x,goon.position.z,6,dt);goon.position.x+=7*dt;goon.rotation.y=1.57}else cop.position.copy(van.position);if(run<0){G='end';gain(100,30);toast('👮 চাঁদাবাজ পালাইছে! নাগরিক বোনাস +৳100')}}
if(G=='end'){G='off';gt=90;goon.visible=cop.visible=van.visible=false}});}

// v32: planar reflection, wakes, wind, adaptive vegetation
surface(TEX.grass.mm,TEX.grass,1.4);
{const rt=new THREE.WebGLRenderTarget(256,256),mc=new THREE.PerspectiveCamera(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),V3=(x,y,z)=>new THREE.Vector3(x,y,z),Y=.2;
let WM=null,n=0,prev=0,fps=45,next=0;const old=[0,1,2,3].map(()=>new THREE.Vector2());
function mirror(){if(!WM){WM=[];scene.traverse(o=>{if(o.material&&o.material.uniforms&&o.material.uniforms.pond)WM.push(o)})}
const W=ren.domElement.width/3|0,H=ren.domElement.height/3|0;if(rt.width!=W||rt.height!=H)rt.setSize(W,H);
const f=V3(0,0,-1).applyQuaternion(cam.quaternion),u=V3(0,1,0).applyQuaternion(cam.quaternion);f.y*=-1;u.y*=-1;mc.position.set(cam.position.x,2*Y-cam.position.y,cam.position.z);mc.up.copy(u);mc.lookAt(f.add(mc.position));mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);
WU.pmat.value.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
const p=new THREE.Plane(V3(0,1,0),-Y).applyMatrix4(mc.matrixWorldInverse),c=new THREE.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),P=mc.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(c.x)+P[8])/P[0],(Math.sign(c.y)+P[9])/P[5],-1,(1+P[10])/P[14]);c.multiplyScalar(2/c.dot(q));P[2]=c.x;P[6]=c.y;P[10]=c.z+.997;P[14]=c.w;
const vis=WM.map(o=>o.visible),at=sky.position.clone(),au=ren.shadowMap.autoUpdate;WM.forEach(o=>o.visible=false);sky.position.copy(mc.position);ren.shadowMap.autoUpdate=false;
ren.setRenderTarget(rt);ren.clear();ren.render(scene,mc);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;sky.position.copy(at);WM.forEach((o,i)=>o.visible=vis[i]);WU.pmap.value=rt.texture}
ANIM.push(t=>{const dt=Math.max(.001,Math.min(.2,t-prev));prev=t;fps+=(1/dt-fps)*.05;const rain=$('time').value=='Rain';SU.time.value=t;
WU.rain.value+=((rain&&level?1:0)-WU.rain.value)*dt;WU.amp.value+=((rain?1.7:$('time').value=='Night'?.75:1)-WU.amp.value)*dt*.5;WU.wind.value.set(Math.cos(t*.03),Math.sin(t*.03)).multiplyScalar(rain?2.2:1);
[LN,...BOATS.slice(0,2),me].forEach((b,i)=>{if(i==3&&!swim){WU.bw.value[3].set(-999,-999,0,0);return}const p=b.position,v=Math.hypot(p.x-old[i].x,p.z-old[i].y)/dt;old[i].set(p.x,p.z);const u=WU.bw.value[i];u.set(p.x,p.z,b.rotation.y,v<40?u.w+(v-u.w)*.1:0)});
const near=level==3&&me.position.z>35;WU.plan.value=near?1:0;if(near&&(n++%3==0||!WU.pmap.value))try{mirror()}catch(e){console.warn(e);ren.setRenderTarget(null);WU.plan.value=0}
if(t>next){next=t+.5;let k=[.25,.55,.8,1][level];if(gfx=='auto')k=fps<28?.3:fps>50?.8:.55;VEG.forEach(v=>{const d=Math.hypot(me.position.x-v.userData.x,me.position.z-v.userData.z);v.count=v.userData.full*k*(d<70?1:d<140?.5:.2)|0})}})}

// v32 "make it realistic": prompts 5,13,24,30,31,43,45,59,78,87,93
{const T=(draw,n=128)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);return new THREE.CanvasTexture(c)};
const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),rn=(a,b)=>a+Math.random()*(b-a);
const dm=(map,opacity)=>new THREE.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const many=(mat,list)=>{const n=new THREE.InstancedMesh(flat,mat,list.length),d=new THREE.Object3D(),k=new THREE.Color();list.forEach(([x,y,z,w,l,r=0,c],i)=>{d.position.set(x,y,z);d.scale.set(w,1,l);d.rotation.y=r;d.updateMatrix();n.setMatrixAt(i,d.matrix);if(c)n.setColorAt(i,k.set(c))});n.frustumCulled=false;scene.add(n)};
const soft=T((g,n)=>{g.shadowColor='#000';g.shadowBlur=20;g.shadowOffsetX=n;g.fillRect(24-n,24,n-48,n-48)});
const AO=[],LIT=[];COL.forEach(b=>{const w=b.x1-b.x0,l=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;if(b.y0>1.3||b.y1-b.y0<1.5)return;AO.push([x,b.y0+.075,z,w+1.2,l+1.2]);
if(!b.y0&&(w>3||l>3))for(let i=0;i<4;i++){const along=w>l,side=Math.random()<.5?-1:1;LIT.push([along?rn(b.x0,b.x1):x+side*(w/2+rn(.15,.7)),.06,along?z+side*(l/2+rn(.15,.7)):rn(b.z0,b.z1),rn(.1,.32),rn(.08,.24),rn(0,6.3),['#c9c2a5','#8a6b3a','#4f7a35','#d8d8d8','#a5523b'][i+(Math.random()*2|0)]])}});
TR.forEach(([x,z])=>AO.push([x,.075,z,3.2,3.2]));for(let x=-195;x<195;x+=20)AO.push([x,.09,13.2,1.1,1.1]);
many(dm(soft,.42),AO);many(new THREE.MeshLambertMaterial({side:2,polygonOffset:true,polygonOffsetFactor:-2}),LIT);
const crack=T((g,n)=>{g.strokeStyle='#0a0a0a';for(let i=0;i<5;i++){let x=n/2,y=n/2;g.lineWidth=rn(.7,2);g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=rn(-6,14)*(i%2?1:-1),y+=rn(-10,10));g.stroke()}});
const patch=T((g,n)=>{g.fillStyle='#111';g.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283,r=n*rn(.33,.48);g.lineTo(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r*.7)}g.fill()});
const road=(count,w,l)=>Array.from({length:count},(_,i)=>i%5<3?[rn(-195,195),.052,rn(16.5,23.5),w,l,rn(0,6.3)]:[rn(37,43),.058,rn(-165,10),w,l,rn(0,6.3)]);
many(dm(crack,.75),road(130,2.8,2.2));many(dm(patch,.3),road(50,2.4,1.8));
const ao=v=>{if(v.userData.ao)return;const q=new THREE.Mesh(flat,dm(soft,.5)),bike=v.kind=='bike';q.scale.set(bike?1.3:3,1,bike?3:4.2);q.position.y=.09;v.add(q);v.userData.ao=1};
[...parked,...traffic.map(o=>o.v)].forEach(ao);
const beamT=T((g,n)=>{const q=g.createLinearGradient(0,0,0,n);q.addColorStop(0,'rgba(255,240,200,.9)');q.addColorStop(1,'rgba(255,240,200,0)');g.filter='blur(7px)';g.fillStyle=q;g.beginPath();g.moveTo(n*.4,6);g.lineTo(n*.6,6);g.lineTo(n*.92,n-8);g.lineTo(n*.08,n-8);g.fill()});
const beam=new THREE.Mesh(flat,dm(beamT,.55));beam.material.blending=THREE.AdditiveBlending;beam.scale.set(6,1,12);scene.add(beam);
const wing=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,.1,1.1,.25,-.25,0,0,-.35,0,0,.1,-1.1,.25,-.25,0,0,-.35],3));
const birdM=new THREE.MeshBasicMaterial({color:0x2a2f36,side:2}),birds=Array.from({length:10},(_,i)=>{const b=new THREE.Mesh(wing,birdM);b.scale.setScalar(.8);scene.add(b);return b});
const ground=scene.children.find(o=>o.isMesh&&o.material.map===TEX.grass&&o.position.z);if(ground){ground.updateMatrix();ground.geometry=ground.geometry.clone().applyMatrix4(ground.matrix);ground.position.set(0,0,0);ground.rotation.set(0,0,0)}
const done=new Set();scene.children.forEach(o=>{const q=o.material;if(!o.isMesh||!q||!q.isMeshStandardMaterial||q.transparent||done.has(q)||q.hasOwnProperty('onBeforeCompile'))return;done.add(q);
q.onBeforeCompile=p=>{p.vertexShader='varying vec3 gW;varying float gUp,gOn;\n'+p.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 gp=vec4(transformed,1.);vec3 gn=objectNormal;\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;gn=mat3(instanceMatrix)*gn;\n#endif\ngW=(modelMatrix*gp).xyz;gUp=abs(normalize(mat3(modelMatrix)*gn).y);gOn=1.-step(.001,length(modelMatrix[3].xyz));');
p.fragmentShader='varying vec3 gW;varying float gUp,gOn;float gH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+vec2(1.,1.)),f.x),f.y);}\n'+p.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat gbig=gN(gW.xz*.11+gW.y*.17)*.65+gN(gW.xz*.47+gW.y*.6)*.35;float gwall=1.-step(.5,gUp);float gdirt=gwall*(1.-smoothstep(0.,1.7,gW.y+gbig*.7-.35));float gstain=gwall*smoothstep(.56,.86,gN(vec2((gW.x+gW.z)*2.2,gW.y*.22)))*.3+gwall*smoothstep(.7,.92,gN(vec2((gW.x+gW.z)*7.,gW.y*.35)))*.16;vec3 gc=diffuseColor.rgb*(.84+.32*gbig)*(1.-gstain);gc=mix(gc,vec3(.09,.065,.04),gdirt*.6);diffuseColor.rgb=mix(diffuseColor.rgb,gc,gOn);')};
q.customProgramCacheKey=()=>'grime';q.needsUpdate=true});
const film=document.createElement('div');film.id='film';document.body.append(film);
film.style.cssText='position:fixed;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.34)),url('+T((g,n)=>{for(let i=0;i<5000;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)';g.fillRect(rn(0,n),rn(0,n),1,1)}}).image.toDataURL()+')';
let prev=0,last2=null,ang=0,spd=0,lean=0,pit=0;
ANIM.push(t=>{const dt=Math.max(.001,Math.min(.1,t-prev));prev=t;const w=$('time').value,cur=drive?ride:null;film.hidden=saver;
if(cur!==last2){if(last2)last2.rotation.x=last2.rotation.z=0;last2=cur;lean=pit=0;if(cur){ao(cur);ang=cur.rotation.y;spd=speed}}
if(cur){const a=cur.rotation.y,turn=Math.atan2(Math.sin(a-ang),Math.cos(a-ang))/dt,bike=cur.kind=='bike',cl=(v,m)=>Math.max(-m,Math.min(m,v)),k=Math.min(1,dt*6);lean+=(cl(turn*speed*(bike?-.018:.004),bike?.38:.07)-lean)*k;pit+=(cl(-(speed-spd)/dt*.004,.04)-pit)*k;ang=a;spd=speed;cur.rotation.order='YXZ';cur.rotation.z=lean;cur.rotation.x=pit;
beam.position.set(cur.position.x+Math.sin(a)*7.5,cur.position.y+.11,cur.position.z+Math.cos(a)*7.5);beam.rotation.y=a}
beam.visible=!!cur&&w!='Day';
birds.forEach((b,i)=>{const a=t*.09+i*.23,r=55+i*2.5;b.visible=w=='Day'||w=='Sunset';b.position.set(Math.cos(a)*r,34+i%4*1.6+Math.sin(t*.6+i*2)*1.2,Math.sin(a)*r-20);b.rotation.y=-a;b.scale.y=Math.sin(t*7+i)*1.6*(Math.sin(t*.7+i)>.3?.25:1)})})}

// v37: PC UI, Ultra PC preset, bazar details, shapla, save backup
{const el=(t,id,txt)=>{const e=document.createElement(t);if(id)e.id=id;if(txt)e.textContent=txt;return e};
$('hud').append(el('span','fps','-- FPS'));
const guide=el('div','guide');document.body.append(guide);
let touched=false;addEventListener('touchstart',()=>touched=true,{passive:true});
setInterval(()=>{const d=isDesk()&&!touched;document.body.classList.toggle('desk',d);if(d)guide.textContent='WASD চলুন · Shift দৌড়/Nitro · Space লাফ/ব্রেক · E '+$('b3').textContent+' · H হর্ন · P/ক্লিক ঘুষি · L/রাইট-ক্লিক মাউস লুক · স্ক্রল জুম · 1-4 ক্যামেরা · F ফুলস্ক্রিন · V রেডিও · G ফোন · Tab ম্যাপ · Esc মেনু'},250);
// mouse click (not drag) = punch
let down=null;const cv=ren.domElement;cv.addEventListener('pointerdown',e=>{down=e.pointerType=='mouse'&&e.button==0?[e.clientX,e.clientY,performance.now()]:null});
cv.addEventListener('pointerup',e=>{if(down&&!paused&&!drive&&!BT.on&&playing()&&!document.body.classList.contains('photo')&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5&&performance.now()-down[2]<300)tap('b5');down=null});
// save backup
const ex=el('button','bkx','💾 Save Backup (Export)'),im=el('button','bki','📂 Restore Save (Import)'),file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;$('menu').append(ex,im,file);
ex.onclick=()=>{save();const raw=localStorage.getItem('charfasson_v10');if(!raw)return toast('সেভ নেই');const text=JSON.stringify({game:'charfasson',save:JSON.parse(raw)});const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='charfasson-save.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);navigator.clipboard&&navigator.clipboard.writeText(text).catch(()=>{});toast('সেভ ব্যাকআপ তৈরি হয়েছে')};
im.onclick=()=>file.click();
file.onchange=async()=>{try{const f=file.files[0];if(!f||f.size>2e5)throw 0;const j=JSON.parse(await f.text()),s=j.save;if(j.game!='charfasson'||!s||!Number.isFinite(s.money)||!Number.isFinite(s.xp)||!['own','wear','badges','stats'].every(k=>!s[k]||typeof s[k]=='object'))throw 0;window.noSave=true;localStorage.setItem('charfasson_v10',JSON.stringify(s));location.reload()}catch(e){window.noSave=false;toast('ভুল সেভ ফাইল')}file.value=''};
// chotpoti van
let vx=-34;for(const x of [-34,-40,-16,2,8])if(!blocked(x,26.9,0,1.2)){vx=x;break}
const Z=26.9,blue=M(0x1565c0),yel=M(0xffd23f),dark=M(0x222222);box(2,.8,1,blue,vx,.85,Z);box(2.2,.1,1.2,yel,vx,1.3,Z);[-.9,.9].forEach(d=>box(.08,1.2,.08,dark,vx+d,1.9,Z));box(2.4,.12,1.4,M(0xc62828),vx,2.55,Z);[-.7,.7].forEach(d=>cyl(.35,.35,.15,dark,vx+d,.35,Z-.55,scene,12).rotation.x=1.571);[-.5,0,.5].forEach(d=>cyl(.2,.14,.22,M(0xd8d8d8),vx+d,1.46,Z,scene,10));
const c=el('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#fff3c4';g.fillRect(0,0,256,64);g.fillStyle='#b71c1c';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('ফুচকা • চটপটি',128,44);
const sign=new THREE.Mesh(new THREE.PlaneGeometry(2,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));sign.position.set(vx,2.9,Z);scene.add(sign);
COL.push({x0:vx-1.1,x1:vx+1.1,z0:Z-.7,z1:Z+.7,y0:0,y1:1.4});const vendor=human(0xffffff,false,'apron');vendor.position.set(vx,0,Z+1.1);vendor.rotation.y=Math.PI;
window.vanAct=()=>{if(drive||Math.hypot(me.position.x-vx,me.position.z-Z)>2.6)return false;if(money<40)toast('টাকা কম (৳৪০)');else{money-=40;hp=Math.min(100,hp+20);SFX.coin();toast('চটপটি খেলেন −৳৪০, ❤ +২০');save()}return true};
// bazar night lights
const pts=[];const string=(x0,x1,z)=>{for(let i=0;i<=12;i++){const k=i/12;pts.push([x0+(x1-x0)*k,3.6-Math.sin(k*Math.PI)*.35,z])}};
string(-28,-4,27.8);string(vx-4,vx+4,27.8);SHOPS.forEach(([x,z])=>string(x-3,x+3,z+2.2));
const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial(),pts.length),d=new THREE.Object3D(),k=new THREE.Color(),wire=[];
pts.forEach((p,i)=>{d.position.set(...p);d.updateMatrix();bulbs.setMatrixAt(i,d.matrix);bulbs.setColorAt(i,k.setHex([0xffd27a,0xff6b6b,0x7dffb0,0x7ac8ff][i%4]));if(i%13)wire.push(...pts[i-1],...p)});bulbs.frustumCulled=false;scene.add(bulbs);
scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(wire,3)),new THREE.LineBasicMaterial({color:0x222222})));
// shapla on village ponds
const ponds=[[-55,42,8],...BLOCKS.filter(b=>b[4]=='#3c8fa8').map(b=>[b[0],b[1],5])],pad=new THREE.CircleGeometry(.42,12,.3,5.9).rotateX(-Math.PI/2),petal=new THREE.ConeGeometry(.07,.28,5),leafM=M(0x2e7d32),whiteM=M(0xfff6fb),heart=M(0xffc107),lil=[];
ponds.forEach(([x,z,r])=>{for(let i=0;i<7;i++){const a=i*2.4,q=r*(.25+(i%4)*.17),G=new THREE.Group();G.position.set(x+Math.cos(a)*q,.14,z+Math.sin(a)*q);G.add(new THREE.Mesh(pad,leafM));if(i%2){for(let n=0;n<6;n++){const t=n*1.047,m=new THREE.Mesh(petal,whiteM);m.position.set(Math.cos(t)*.1,.12,Math.sin(t)*.1);m.rotation.set(Math.sin(t)*.7,0,-Math.cos(t)*.7);G.add(m)}const h=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),heart);h.position.y=.1;G.add(h)}scene.add(G);lil.push(G)}});
ANIM.push(t=>{bulbs.visible=lamp.emissiveIntensity>0;lil.forEach((l,i)=>{const near=Math.abs(l.position.x-me.position.x)+Math.abs(l.position.z-me.position.z)<90;l.visible=near;if(near){l.position.y=.14+Math.sin(t*1.3+i)*.015;l.rotation.y=i+Math.sin(t*.3+i)*.25}})});}

// v38: mouse lock and wheel zoom
const unlock=()=>{document.pointerLockElement&&document.exitPointerLock()};
function lockMouse(){if(document.pointerLockElement)return unlock();const c=ren.domElement;if(!c.requestPointerLock)return;try{const r=c.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}
ren.domElement.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button==2&&playing()&&!paused)lockMouse()});
addEventListener('mousemove',e=>{if(document.pointerLockElement!==ren.domElement||paused)return;const k=$('sen').value*.0006;yaw-=e.movementX*k;pitch=Math.max(-.3,Math.min(1.2,pitch+e.movementY*k))});
ren.domElement.addEventListener('wheel',e=>{if(mode>1||!playing())return;e.preventDefault();zoomD=Math.max(4,Math.min(18,(zoomD||(mode?13:7.5))+Math.sign(e.deltaY)*1.2))},{passive:false});
['set','ph','map','pic'].forEach(i=>$(i).addEventListener('pointerdown',unlock));
// v39: four live graphics tiers
setTimeout(()=>{const cache=new Map(),off=[],paint=new Set(Object.values(CP));let aniso=0;
const tier=()=>saver?'low':gfx;
const oval=p=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.85).rotateX(-Math.PI/2),blobM);b.position.y=.05;p.add(b);return b};
const blobs=[me,...npcs.map(n=>n.h)].map(oval);
const mine=o=>{for(;o;o=o.parent)if(o===me)return true;return false};
const cheap=m=>{if(!m||!m.isMeshStandardMaterial||m.transparent||m===lamp||NEON.includes(m)||m.emissive.getHex()||tier()=='med'&&paint.has(m))return m;let l=cache.get(m);if(!l){l=new THREE.MeshLambertMaterial({color:m.color,map:m.map,side:m.side,vertexColors:m.vertexColors,alphaTest:m.alphaTest,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});cache.set(m,l)}l.color.copy(m.color);return l};
function sweep(){const t=tier(),Q=TIER[t],lite=window.lite=t=='low'||t=='med';
scene.traverse(o=>{if(o.isPointLight&&o!==inner){if(lite&&o.visible){o.visible=false;off.push(o)}return}
if(!o.isMesh||mine(o))return;const u=o.userData;
if(!Array.isArray(o.material)){const std=u.std&&o.material===u.lam?u.std:o.material,want=lite?cheap(std):std;o.material=want;u.std=want===std?null:std;u.lam=want}
if(u.cast){o.castShadow=true;u.cast=0}
if(t=='med'&&o.castShadow){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.y-b.min.y<1.5||o.isInstancedMesh||(u.std||o.material).userData?.noCast){o.castShadow=false;u.cast=1}}
if(o.isInstancedMesh&&o.geometry.type=='PlaneGeometry'&&!GRASS.includes(o)){if(lite&&o.visible){o.visible=false;u.hid=1}else if(!lite&&u.hid){o.visible=true;u.hid=0}}});
if(!lite)off.splice(0).forEach(l=>l.visible=true);
if(t=='med')npcs.forEach(n=>n.h.traverse(o=>{if(o.isMesh&&o.castShadow){o.castShadow=false;o.userData.cast=1}}));
VEHS.forEach(v=>v.driver.detail.visible=!lite);
npcs.map(n=>[n.h.position.distanceToSquared(me.position),n]).sort((a,b)=>a[0]-b[0]).forEach(([,n],i)=>n.cull=i>=Q.cap)}
function look(){const t=tier(),Q=TIER[t],lite=t=='low'||t=='med';
ren.shadowMap.enabled=Q.sh>0;ren.shadowMap.type=t=='med'?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=t!='med';
if(Q.sh){sun.shadow.mapSize.set(Q.sh,Q.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}ren.shadowMap.needsUpdate=true;
ren.toneMapping=t=='low'?THREE.LinearToneMapping:THREE.ACESFilmicToneMapping;
if(t=='low')ren.toneMappingExposure*=.9;if(t=='max')ren.toneMappingExposure*=1.1;
if(lite)hemi.intensity=$('time').value=='Night'?.45:.8;
WU.flatw.value=t=='low'?1:0;WU.glint.value=t=='low'?0:t=='max'?2.2:1;
const an=Math.min(Q.an,ren.capabilities.getMaxAnisotropy());if(an!=aniso){aniso=an;TEXS.forEach(x=>{x.anisotropy=an;if(x.image)x.needsUpdate=true})}
blobs.forEach((b,i)=>b.visible=t=='low'||t=='med'&&i>0);document.body.classList.toggle('lite',t=='low');
scene.traverse(o=>{const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true)})}
const base=applyGfx;applyGfx=()=>{base();sweep();look()};applyGfx();
setInterval(sweep,1000);let f=0;
ANIM.push(()=>{const t=tier();f++;if(t=='med'){ren.shadowMap.autoUpdate=false;if(f%4==0)ren.shadowMap.needsUpdate=true}if(t=='low')SU.time.value=0;GRASS.forEach(g=>g.visible=Math.abs(g.userData.cx-cam.position.x)<TIER[t].grass)})},1500);

// v40: emotes, tag, scores, gifts, ramps, games, photo looks, street life
const EMO={wave:'👋 হাই',dance:'💃 নাচ',laugh:'😂 হাসি',salam:'🙏 সালাম'},emo=new Map(),best={},tagG={it:null,end:0,seen:0,cool:0};
const online=()=>peer&&rem.size>0,nameOf=id=>id===myId?'আপনি':rem.get(id)?.nick||'বন্ধু',humanOf=id=>id===myId?me:rem.get(id)?.h,fromHost=id=>!isHost&&hostL&&id===hostL.peer;
const zsend=o=>{if(online())sendAll({t:'z',id:myId,...o})};
function score(k,pts,who){if(!(pts>(best[k]||0)&&pts<1e5))return;best[k]=pts;if(online())toast('🏆 টপ স্কোর · '+(k=='drift'?'ড্রিফট ':'জাম্প ')+Math.round(pts)+' · '+nameOf(who))}
const paid={};
function v40Msg(id,m){if(muted.has(id))return;const h=humanOf(id);
if(m.k=='emo'&&h&&EMO[m.e])emo.set(h,{e:m.e,t:4});
if(m.k=='score'&&(m.s=='drift'||m.s=='jump'))score(m.s,+m.pts,id);
if(m.k=='pay'&&m.to===myId&&!(Date.now()-paid[id]<2000)){paid[id]=Date.now();gain(100,0);notify(nameOf(id)+' আপনাকে ৳১০০ পাঠিয়েছে')}
if(m.k=='tag'&&fromHost(id)){if(m.it!==tagG.it&&m.left>0)toast('🏃 এখন চোর: '+nameOf(m.it));if(!(m.left>0)){if(tagG.it)toast('⏱ খেলা শেষ! চোর ছিল '+nameOf(m.it));tagG.it=null}else{tagG.it=m.it;tagG.end=Date.now()+m.left*1000;tagG.seen=Date.now()}}
if(m.k=='time'&&fromHost(id)&&['Day','Sunset','Night','Rain'].includes(m.v)&&$('time').value!=m.v){$('time').value=m.v;setTime(m.v);applyGfx();notify('হোস্ট আবহাওয়া বদলেছে')}}
const tagSend=()=>zsend({k:'tag',it:tagG.it,left:Math.max(0,(tagG.end-Date.now())/1000)});
function startTag(){if(!isHost)return toast('শুধু হোস্ট খেলা শুরু করতে পারে');if(!online())return toast('রুমে কোনো বন্ধু নেই');const ids=[myId,...rem.keys()];tagG.it=ids[Math.random()*ids.length|0];tagG.end=Date.now()+120000;tagG.cool=Date.now()+3000;toast('🏃 চোর-পুলিশ শুরু! চোর: '+nameOf(tagG.it));tagSend()}
const tagFoot=id=>id===myId?!drive:!!humanOf(id)?.visible;
function emote(e){emo.set(me,{e,t:4});zsend({k:'emo',e});SFX.coin()}
// quiz and penalty challenge
const QUIZ=[['চরফ্যাশন কোন জেলায়?','ভোলা','বরগুনা','পটুয়াখালী'],['ভোলা কোন বিভাগে?','বরিশাল','খুলনা','চট্টগ্রাম'],['ভোলার পশ্চিম পাশে কোন নদী?','তেঁতুলিয়া','পদ্মা','যমুনা'],['জ্যাকব টাওয়ার কোথায়?','চরফ্যাশন','লালমোহন','মনপুরা'],['ভোলার বিখ্যাত দই কোন দুধে তৈরি?','মহিষের','ছাগলের','ভেড়ার'],['কুকরি-মুকরি কিসের জন্য পরিচিত?','বন ও বন্যপ্রাণী','পাহাড়','মরুভূমি']],solved=new Set();
function quiz(){const left=QUIZ.map((q,i)=>i).filter(i=>!solved.has(i));if(!left.length)return toast('সব প্রশ্নের উত্তর দিয়েছেন 🏅');const i=left[Math.random()*left.length|0],[q,ok,...no]=QUIZ[i];pop('🧠 '+q,[ok,...no].sort(()=>Math.random()-.5).map(a=>[a,()=>{if(a==ok){solved.add(i);gain(100,20);toast('✅ ঠিক! +৳১০০')}else toast('❌ ভুল, আবার চেষ্টা করুন')}]))}
let penAt=0;
function penalty(n=1,g=0){if(n==1&&Date.now()<penAt)return toast('একটু পরে আবার আসুন');pop('⚽ পেনাল্টি '+n+'/3 · গোল '+g,['⬅️ বামে','⬆️ মাঝে','➡️ ডানে'].map((t,d)=>[t,()=>{const goal=Math.random()*3<2&&d!=(Math.random()*3|0),s=g+(goal?1:0);toast(goal?'⚽ গোল!':'🧤 সেভ!');if(n<3)penalty(n+1,s);else{penAt=Date.now()+60000;if(s>=2){gain(250,40);toast('🏆 '+s+'/3 গোল! +৳২৫০')}else toast(s+'/3 · আবার চেষ্টা করুন')}}]))}
const addBtn=(box,t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{closePop();f()};box.append(b)};
const ph0=$('ph').onclick;$('ph').onclick=()=>{ph0();addBtn($('phone'),'🧠 চরফ্যাশন কুইজ',quiz);addBtn($('phone'),'⚽ পেনাল্টি চ্যালেঞ্জ',()=>penalty())};
const pl0=netBtns[1].onclick;netBtns[1].onclick=()=>{pl0();const p=$('phone');addBtn(p,'🏃 চোর-পুলিশ (২ মিনিট)',startTag);rem.forEach((q,id)=>addBtn(p,'💸 ৳১০০ পাঠান '+q.nick,()=>{if(rem.has(id)&&pay(100)){zsend({k:'pay',to:id});save()}}))};
{const bar=document.createElement('div');bar.id='emobar';Object.entries(EMO).forEach(([e,t])=>{const b=document.createElement('button');b.textContent=t.split(' ')[0];b.title=t;b.onclick=()=>emote(e);bar.append(b)});document.body.append(bar)}
// photo looks and drone orbit
const LOOKS=[['🎨 Natural','none'],['🌅 Golden','sepia(.35) saturate(1.35) brightness(1.05)'],['🌴 Vice City','hue-rotate(-18deg) saturate(1.8) contrast(1.15)']];let look40=0,drone=false;
{const f=document.createElement('button'),d=document.createElement('button');f.textContent=LOOKS[0][0];d.textContent='🚁 ড্রোন';f.onclick=()=>{look40=(look40+1)%3;f.textContent=LOOKS[look40][0]};d.onclick=()=>drone=!drone;$('pbar').prepend(f,d)}
$('shot').onclick=()=>{ren.render(scene,cam);const src=ren.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.filter=LOOKS[look40][1];g.drawImage(src,0,0);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='charfasson-'+Date.now()+'.png';document.body.append(a);a.click();a.remove();toast('📸 ছবি সেভ হচ্ছে')};
// ramps, sellers, kites, tag ring
const spot=list=>list.find(([x,z,dx,dz])=>[0,1,2,3,4,5,8,11].every(u=>!blocked(x+dx*u,z+dz*u,0,1.4)))||list[0];
const RAMPS=[[[42,44,0,1],[38,44,0,1],[42,-130,0,-1]],[[-8,-54,1,0],[-8,-16,1,0],[30,-50,0,-1]],[[-60,62,1,0],[-90,58,1,0],[118,22,1,0]]].map(spot).map(([x,z,dx,dz])=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(5,0);sh.lineTo(5,1.2);const geo=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false});geo.rotateY(-Math.PI/2);geo.translate(1.5,0,0);const m=new THREE.Mesh(geo,M(0xe67e22));m.position.set(x,.03,z);m.rotation.y=Math.atan2(dx,dz);m.castShadow=m.receiveShadow=true;scene.add(m);return{x,z,dx,dz,next:0}});
const sellers=[[-19,31],[-19,51]].map(([x,z])=>{const h=human(0xd81b60,false,'');h.position.set(x,0,z);for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),M([0xe53935,0xffd600,0x1e88e5,0x43a047,0x8e24aa][i%5]));b.position.set(Math.sin(i*2.4)*.35,2.5+(i%3)*.28,Math.cos(i*2.4)*.35);h.add(b)}return{h,x}});
const kiteG=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,.9,0,-.6,0,0,.6,0,0,-.6,0,0,0,-.9,0,.6,0,0],3)),tail=new THREE.BufferGeometry().setFromPoints([0,1,2,3,4,5].map(i=>new THREE.Vector3(Math.sin(i*2)*.15,-.9-i*.4,0)));
const kites=[[35,165],[55,175],...BLOCKS.filter(b=>b[4]=='#ad4').slice(0,4)].map(([x,z],i)=>{const k=new THREE.Mesh(kiteG,new THREE.MeshBasicMaterial({color:[0xff1744,0xffea00,0x00e5ff,0xff9100][i%4],side:THREE.DoubleSide}));k.add(new THREE.Line(tail,new THREE.LineBasicMaterial({color:0xffffff})));scene.add(k);return{k,x,z,y:16+i%3*4}});
const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.09,8,28).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff1744}));ring.visible=false;scene.add(ring);
let air=null,drift=0,netT=0;
function v40Tick(dt){const t=performance.now()/1000,now=Date.now(),p=me.position;
emo.forEach((o,h)=>{o.t-=dt;const L=h.limbs,s=Math.sin(t*9);if(o.t<=0||h===me&&(drive||Math.hypot(mx,my)>.1||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)){emo.delete(h);h.body.rotation.x=0;L[2].rotation.z=.08;L[3].rotation.z=-.08;return}
if(o.e=='wave'){L[2].rotation.x=0;L[2].rotation.z=2.5+s*.4}else if(o.e=='dance'){L[2].rotation.z=2.2+s*.6;L[3].rotation.z=-2.2+s*.6;h.body.rotation.y=s*.4}else if(o.e=='laugh'){h.body.rotation.x=-.18+s*.07;L[2].rotation.x=L[3].rotation.x=-.5;L[2].low.rotation.x=L[3].low.rotation.x=-1.6}else{h.body.rotation.x=.12;L[3].rotation.x=-1.1;L[3].rotation.z=.25;L[3].low.rotation.x=-2}});
if(drive&&Math.abs(speed)>7&&Math.abs(mx+(keys.KeyD||0)-(keys.KeyA||0))>.5)drift+=Math.abs(speed)*dt;else if(drift){if(drift>15){score('drift',drift,myId);zsend({k:'score',s:'drift',pts:drift})}drift=0}
if(drive&&!air&&ride.kind!='bus')for(const r of RAMPS){const ax=ride.position.x-r.x,az=ride.position.z-r.z,u=ax*r.dx+az*r.dz,v=ax*r.dz-az*r.dx,fwd=(Math.sin(ride.rotation.y)*r.dx+Math.cos(ride.rotation.y)*r.dz)*Math.sign(speed);if(u>3.6&&u<6&&Math.abs(v)<1.7&&fwd>.7&&Math.abs(speed)>8&&now>r.next){r.next=now+15000;air={v:ride,t:0,d:1.1+Math.abs(speed)*.04};toast('🚀 মেগা জাম্প!');SFX.whoosh()}}
if(air){air.t+=dt;if(!drive||ride!==air.v)air=null;else if(air.t>=air.d){const pts=air.d*100;air=null;juice(.25,60);gain(150,30);toast('🏍️ স্টান্ট বোনাস +৳১৫০');score('jump',pts,myId);zsend({k:'score',s:'jump',pts})}}
sellers.forEach((s,i)=>{const h=s.h;h.visible=h.position.distanceTo(p)<60;if(!h.visible)return;const a=t*.25+i*3;h.position.x=s.x+Math.sin(a)*4;h.rotation.y=Math.cos(a)>0?1.57:-1.57;walk(h,t*6,.4)});
kites.forEach((o,i)=>{o.k.position.set(o.x+Math.sin(t*.7+i)*2.5,o.y+Math.sin(t*1.3+i*2),o.z+Math.cos(t*.5+i)*2);o.k.rotation.set(-.3,Math.sin(t*.4+i)*.5,Math.sin(t*1.7+i)*.25)});
if(!peer){tagG.it=null}else if(isHost){if(tagG.it){if(now>=tagG.end){toast('⏱ খেলা শেষ! চোর ছিল '+nameOf(tagG.it));tagG.end=0;tagSend();tagG.it=null}else{const it=humanOf(tagG.it);if(!it)tagG.it=myId;else if(now>tagG.cool&&tagFoot(tagG.it)){const hit=[myId,...rem.keys()].find(id=>{const h=humanOf(id);return id!==tagG.it&&tagFoot(id)&&h.position.distanceTo(it.position)<1.8});if(hit){tagG.it=hit;tagG.cool=now+3000;toast('🏃 এখন চোর: '+nameOf(hit));tagSend()}}}}
if((netT+=dt)>2){netT=0;zsend({k:'time',v:$('time').value});if(tagG.it)tagSend()}}else if(tagG.it&&now-tagG.seen>6000)tagG.it=null;
const it=tagG.it&&humanOf(tagG.it);ring.visible=!!it;if(it){ring.position.copy(it.position);ring.position.y+=.15;ring.scale.setScalar(1+Math.sin(t*6)*.12)}
if(photo&&drone)yaw+=dt*.35;ren.domElement.style.filter=photo?LOOKS[look40][1]:''}
const draw39=draw;draw=dt=>{v40Tick(dt);let y=null;if(air){y=air.v.position.y;const u=Math.min(1,air.t/air.d);air.v.position.y=y+1.2*(1-u)+14*u*(1-u)*(air.d/2)}draw39(dt);if(y!==null&&air)air.v.position.y=y};

// v41: keep grass tufts off the plaza
setTimeout(()=>{const m=new THREE.Matrix4(),v=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);GRASS.forEach(g=>{for(let i=0;i<g.count;i++){g.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(v.x>-27&&v.x<16&&v.z>26&&v.z<66)g.setMatrixAt(i,zero)}g.instanceMatrix.needsUpdate=true})},1200);

// v42: park ticket guard
{let hasParkTicket=false,warnAt=0;
const g=human(0x1f3a93,false,'');g.position.set(-24.5,0,45.7);g.rotation.y=Math.PI/2;
const navy=M(0x14235c);cyl(.19,.21,.14,navy,0,1.99,0,g);box(.3,.03,.16,navy,0,1.93,.22,g);box(.1,.07,.03,gold,0,1.99,.2,g);
const wood=M(0x7a4a24);box(.9,.85,1.1,wood,-24.6,.43,47.2);box(1.5,.1,1.7,M(0xd81b7a),-24.8,2.55,47.2);[46.5,47.9].forEach(z=>box(.07,2.5,.07,wood,-25.2,1.25,z));
const tx=sign('টিকিট ৳২০','#0b5d43');box(1.3,.35,.06,M(0xffffff,{map:tx}),-24.1,.75,47.2).rotation.y=Math.PI/2;
COL.push({x0:-25.1,x1:-24.1,z0:46.6,z1:47.8,y0:0,y1:1},{x0:-24.8,x1:-24.2,z0:45.4,z1:46,y0:0,y1:1.8});
const speak=t=>{const old=bubbles.get(g);if(old)old.el.remove();const e=document.createElement('div');e.className='bubble';e.textContent=t;document.body.append(e);bubbles.set(g,{el:e,at:clock+2});SFX.say(t,.85)};
const LINES=['এই! টিকিট কই? ২০ টাকা টিকিট না কেটে ভেতরে ঢুকছো কেন?','মামা, আগে টিকিট নেন!'];
const buy=()=>{if(hasParkTicket||!pay(20))return;hasParkTicket=true;btn.hidden=true;SFX.coin();speak('ধন্যবাদ ভাই, ভেতরে যান ও মজা করুন!');save()};
const btn=document.createElement('button');btn.id='ticket';btn.textContent='🎟️ টিকিট কিনুন (৳ 20)';btn.hidden=true;btn.onclick=buy;document.body.append(btn);
const near=()=>!hasParkTicket&&!drive&&me.position.x>-27.2&&Math.hypot(me.position.x+25.5,me.position.z-43)<6.5;
const old=window.vanAct;window.vanAct=()=>{if(near()){buy();return true}return old?old():false};
const d41=draw;draw=dt=>{const o=drive?ride.position:me.position;
if(!hasParkTicket&&!CS&&o.x>-46&&o.x<-27.2&&o.z>29.2&&o.z<52.8){if(onRide)rideOff();const z=Math.max(40.6,Math.min(43.4,o.z));o.x=-25.3;o.z=z;if(drive){speed=0;me.position.copy(o)}
if(Date.now()>warnAt){warnAt=Date.now()+3000;SFX.whistle();speak(LINES[Math.random()*2|0])}}
btn.hidden=!near();d41(dt)};}

// v43: nothing instanced may stand on the Shaheed Minar
setTimeout(()=>{const m=new THREE.Matrix4(),v=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);scene.traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(v.x>-20&&v.x<4&&v.z>49.5&&v.z<66)o.setMatrixAt(i,zero)}o.instanceMatrix.needsUpdate=true})},1300);
