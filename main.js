(()=>{const $=id=>document.getElementById(id),all=q=>document.querySelectorAll(q);
async function start(){$('play').disabled=true;G.audio.init();
try{await document.fonts.load('700 56px "Hind Siliguri"','চরফ্যাশন');}catch(e){}
const R=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;
const S=new THREE.Scene();S.background=new THREE.Color(0x8fd0e8);S.fog=new THREE.Fog(0x8fd0e8,100,340);
const env=new THREE.Scene();env.add(new THREE.HemisphereLight(0xdcefff,0x6b6a55,1),new THREE.Mesh(new THREE.SphereGeometry(50,16,12),new THREE.MeshBasicMaterial({color:0x9cc4ee,side:THREE.BackSide})));S.environment=new THREE.PMREMGenerator(R).fromScene(env).texture;
const cam=new THREE.PerspectiveCamera(65,1,.3,500),sun=new THREE.DirectionalLight(0xfff1d0,.9),amb=new THREE.HemisphereLight(0xcfe8ff,0x6a5a40,.65);S.add(sun,sun.target,amb);
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:220});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};addEventListener('resize',size);
let paused=false,mode=0,wet=false,sfx=true;
const lift=G.lift;G.lift=()=>{const P=G.player,s=G.interiors.find(o=>!P.car&&Math.hypot(P.x-o.x,P.z-o.z+.3)<2.6);if(!s)return lift();
const tea=s.type==='tea';if(!G.spend(tea?20:100))return G.toast('টাকা কম আছে');G.audio.coin();G.health=Math.min(100,G.health+(tea?25:100));if(tea)G.stamina=100;G.toast(tea?'চা-সিঙ্গারা খেলেন (৳২০)':'মেডকিট নিলেন (৳১০০)');};
G.buildMap(S);G.buildVehicles(S);const me=G.person(0x1565c0,0x37474f);S.add(me);G.initMissions(S);G.initControls();
S.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.receiveShadow=true;o.castShadow=!o.material.transparent&&!(o.scale.y<=.4);}});
const drops=[];for(let i=0;i<900;i++)drops.push(Math.random()*60-30,Math.random()*25,Math.random()*60-30);
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(drops,3));const rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xbfd8ea,size:.14}));rain.visible=false;S.add(rain);
function quality(q){R.setPixelRatio([.75,1,Math.min(devicePixelRatio,1.5)][q]);sun.castShadow=q>0;R.shadowMap.type=q===2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;S.traverse(o=>{if(o.material)o.material.needsUpdate=true;});all('[data-q]').forEach(b=>b.classList.toggle('sel',+b.dataset.q===q));size();}
quality(1);
const volume=()=>G.audio.setVolume(sfx?$('vol').value/100:0);
all('[data-q]').forEach(b=>b.onclick=()=>quality(+b.dataset.q));
all('[data-w]').forEach(b=>b.onclick=()=>{wet=b.dataset.w==='rain';rain.visible=wet;G.setTime(wet?'day':b.dataset.w);});
$('gear').onclick=()=>{paused=true;Object.assign(G.input,{x:0,y:0,gas:false,brake:false});$('modal').style.display='flex';};
$('close').onclick=()=>{paused=false;$('modal').style.display='none';};
$('sfx').onchange=e=>{sfx=e.target.checked;volume();};$('vol').oninput=volume;$('sens').oninput=e=>G.sens=e.target.value/100;
$('camBtn').onclick=()=>{mode=(mode+1)%4;G.toast(['সাধারণ ভিউ','দূরের ভিউ','ফার্স্ট পার্সন','ড্রোন ভিউ'][mode]);};
$('start').style.display='none';
let last=performance.now(),t=0,fn=0,ft=0,prev=0,was=null,hornT=8,grey=new THREE.Color(0x66737d);
(function loop(now){requestAnimationFrame(loop);const raw=Math.max(0,(now-last)/1000),dt=Math.min(.05,raw);last=now;
fn++;ft+=raw;if(ft>.5){$('fps').textContent=$('showfps').checked?Math.round(fn/ft)+' FPS':'';fn=ft=0;}
if(paused){G.audio.engine(null);R.render(S,cam);return;}t+=dt;
const P=G.player,C=G.cam;
G.updateVehicles(dt,G.input);G.updatePlayer(dt,me);G.updateMissions(dt);G.updateSky(dt,S,sun,amb);G.animate(t,dt);
if(wet){S.background.lerp(grey,.7);S.fog.color.copy(S.background);sun.intensity*=.4;rain.position.set(P.x,0,P.z);const a=rg.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-30*dt;a.setY(i,y<0?y+25:y);}a.needsUpdate=true;}
const moving=!P.car&&Math.hypot(G.input.x,G.input.y)>.1;G.stamina=Math.max(0,Math.min(100,G.stamina+dt*(moving?-3:5)));
const s=P.car?P.car.s:0;if(prev>10&&s<0){G.health-=12;G.toast('ধাক্কা লেগেছে!');}prev=s;
if(G.health<=0){G.health=100;G.spend(100);P.car=null;P.top=false;P.x=70;P.z=56;G.toast('হাসপাতালে চিকিৎসা হলো');}
$('hp').value=G.health;$('sp').value=G.stamina;
const inside=!P.car&&G.interiors.find(o=>Math.abs(P.x-o.x)<5.5&&Math.abs(P.z-o.z)<4);if(!!inside!==!!was){G.audio.door();if(was)was.roof.visible=true;if(inside)inside.roof.visible=false;was=inside;}G.indoor=!!inside;
const c=P.car,first=mode===2,pitch=inside&&!first?Math.max(.9,C.pitch):C.pitch,cp=Math.cos(pitch),dx=Math.sin(C.yaw),dz=Math.cos(C.yaw);
me.visible=!c&&!first;
if(first||(P.top&&mode!==3)){const f=c?c.l*.08:.25,x=P.x+(c?Math.sin(c.h)*f:dx*f),z=P.z+(c?Math.cos(c.h)*f:dz*f),y=P.y+(c?(c.t==='bus'?2.5:2.25):2.2);
cam.position.set(x,y,z);cam.lookAt(x+dx*cp*10,y-Math.sin(C.pitch)*10,z+dz*cp*10);}
else if(mode===3){cam.position.set(P.x,P.y+45,P.z-12);cam.lookAt(P.x,P.y,P.z);}
else{const d=inside?5:(c?11+c.l*.5:9)*(mode?2.2:1);cam.position.set(P.x-dx*d*cp,P.y+2+Math.max(.2,Math.sin(pitch))*d,P.z-dz*d*cp);cam.lookAt(P.x,P.y+2,P.z);}
sun.target.position.set(P.x,0,P.z);sun.position.x+=P.x;sun.position.z+=P.z;R.toneMappingExposure=.55+sun.intensity*.55;
hornT-=dt;if(hornT<0){hornT=25;if(P.z>150)G.audio.horn('launch');}
G.audio.engine(c&&c.t,s);G.audio.ambient(P.z,wet);R.render(S,cam);})(last);}
$('play').addEventListener('click',start);})();
