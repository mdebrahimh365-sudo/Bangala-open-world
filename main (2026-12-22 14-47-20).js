(()=>{const $=id=>document.getElementById(id);
async function start(){$('play').disabled=true;G.audio.init();
try{await document.fonts.load('700 56px "Hind Siliguri"','চরফ্যাশন');}catch(e){}
const R=new THREE.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,1.5);R.setPixelRatio(ratio);
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color(0x8fd0e8);S.fog=new THREE.Fog(0x8fd0e8,100,340);
const env=new THREE.Scene(),sky=new THREE.SphereGeometry(50,24,16),col=[],p=sky.attributes.position;
for(let i=0;i<p.count;i++){const y=p.getY(i)/50,c=y>0?new THREE.Color(0xdcefff).lerp(new THREE.Color(0x3f7fd0),y):new THREE.Color(0x6b6a55);col.push(c.r,c.g,c.b);}
sky.setAttribute('color',new THREE.Float32BufferAttribute(col,3));env.add(new THREE.Mesh(sky,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
S.environment=new THREE.PMREMGenerator(R).fromScene(env).texture;
const cam=new THREE.PerspectiveCamera(65,1,.5,500),sun=new THREE.DirectionalLight(0xfff1d0,.9),amb=new THREE.HemisphereLight(0xcfe8ff,0x6a5a40,.65);S.add(sun,sun.target,amb);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:220});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};addEventListener('resize',size);size();
G.buildMap(S);G.buildVehicles(S);const me=G.person(0x1565c0,0x37474f);S.add(me);G.initMissions(S);G.initControls();
S.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.receiveShadow=true;o.castShadow=!o.material.transparent&&!(o.scale.y<=.4);}});
$('start').style.display='none';
let last=performance.now(),t=0,frames=0,sum=0;
(function loop(now){requestAnimationFrame(loop);const raw=Math.max(0,(now-last)/1000),dt=Math.min(.05,raw);last=now;t+=dt;
sum+=raw;if(++frames===90){if(sum/frames>.024&&ratio>.8){ratio-=.2;R.setPixelRatio(ratio);size();}else if(sum/frames>.03)sun.castShadow=false;frames=sum=0;}
G.updateVehicles(dt,G.input);G.updatePlayer(dt,me);G.updateMissions(dt);G.updateSky(dt,S,sun,amb);G.animate(t,dt);
const P=G.player,C=G.cam,d=P.car?11+P.car.l*.5:P.top?3:9,cp=Math.cos(C.pitch);
sun.target.position.set(P.x,0,P.z);sun.position.x+=P.x;sun.position.z+=P.z;R.toneMappingExposure=.55+sun.intensity*.55;
if(P.top){cam.position.set(P.x,P.y+2.8,P.z);cam.lookAt(P.x+Math.sin(C.yaw)*cp*10,P.y+2.8-Math.sin(C.pitch)*10,P.z+Math.cos(C.yaw)*cp*10);}
else{cam.position.set(P.x-Math.sin(C.yaw)*d*cp,P.y+2+Math.max(.2,Math.sin(C.pitch))*d,P.z-Math.cos(C.yaw)*d*cp);cam.lookAt(P.x,P.y+2,P.z);}
G.audio.engine(P.car&&P.car.t,P.car?P.car.s:0);G.audio.ambient(P.z);R.render(S,cam);})(last);}
$('play').addEventListener('click',start);})();
