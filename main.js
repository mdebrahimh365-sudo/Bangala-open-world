(()=>{const $=id=>document.getElementById(id);
async function start(){$('play').disabled=true;G.audio.init();
try{await document.fonts.load('700 56px "Hind Siliguri"','চরফ্যাশন');}catch(e){}
const R=new THREE.WebGLRenderer({canvas:$('game'),antialias:devicePixelRatio<2,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const S=new THREE.Scene();S.background=new THREE.Color(0x8fd0e8);S.fog=new THREE.Fog(0x8fd0e8,90,320);
const cam=new THREE.PerspectiveCamera(65,1,.5,500),sun=new THREE.DirectionalLight(0xfff1d0,.9),amb=new THREE.AmbientLight(0xffffff,.65);S.add(sun,amb);
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};addEventListener('resize',size);size();
G.buildMap(S);G.buildVehicles(S);const me=G.person(0x1565c0,0x37474f);S.add(me);G.initMissions(S);G.initControls();
$('start').style.display='none';
let last=performance.now();
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
G.updateVehicles(dt,G.input);G.updatePlayer(dt,me);G.updateMissions(dt);G.updateSky(dt,S,sun,amb);
const P=G.player,C=G.cam,d=P.car?11+P.car.l*.5:P.top?3:9,cp=Math.cos(C.pitch);
if(P.top){cam.position.set(P.x,P.y+2.8,P.z);cam.lookAt(P.x+Math.sin(C.yaw)*cp*10,P.y+2.8-Math.sin(C.pitch)*10,P.z+Math.cos(C.yaw)*cp*10);}
else{cam.position.set(P.x-Math.sin(C.yaw)*d*cp,P.y+2+Math.max(.2,Math.sin(C.pitch))*d,P.z-Math.cos(C.yaw)*d*cp);cam.lookAt(P.x,P.y+2,P.z);}
G.audio.engine(P.car&&P.car.t,P.car?P.car.s:0);G.audio.ambient(P.z);R.render(S,cam);})(last);}
$('play').addEventListener('click',start);})();
