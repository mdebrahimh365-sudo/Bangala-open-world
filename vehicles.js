(()=>{
const spec={auto:{max:14,c:0x1565c0,w:2,l:3},cng:{max:18,c:0x1e8a4a,w:2,l:3},bike:{max:26,c:0xc8332b,w:.7,l:2.2},bus:{max:15,c:0xe67e22,w:3,l:8},pickup:{max:20,c:0x607d8b,w:2.4,l:4.5}};
const A=[[-100,32],[-16,32],[0,19],[16,32],[100,32],[100,38],[16,38],[0,51],[-16,38],[-100,38]],B=[[3,58],[3,168],[-3,168],[-3,58]];
function mesh(t){const g=new THREE.Group(),v=spec[t],b=G.box,wheel=(x,z,r)=>{G.cyl(g,r,r,.3,0x111111,x,r,z).rotation.z=Math.PI/2;};
if(t==='bike'){b(g,.4,.5,1.6,v.c,0,.9,0);b(g,.3,.2,.8,0x222222,0,1.25,-.3);b(g,1,.1,.1,0x333333,0,1.55,.7);wheel(0,.85,.45);wheel(0,-.85,.45);return g;}
const x=v.w/2,z=v.l/2-.6;[-x,x].forEach(a=>wheel(a,-z,.5));if(t==='auto'||t==='cng')wheel(0,z+.2,.45);else[-x,x].forEach(a=>wheel(a,z,.5));
b(g,v.w,1,v.l,v.c,0,1,0);
if(t==='bus'){b(g,3,1.3,8,0x9fd8ef,0,2.2,0);b(g,3.1,.4,8.1,v.c,0,3,0);for(let i=-3;i<=3;i+=2)b(g,3.1,1.3,.25,v.c,0,2.2,i);}
else if(t==='pickup'){b(g,2.3,1.2,1.6,v.c,0,2.1,.9);b(g,2.1,.6,.1,0x9fd8ef,0,2.3,1.75);}
else{[-x+.1,x-.1].forEach(a=>[-1.3,.8].forEach(c=>b(g,.12,1.4,.12,0x222222,a,2.2,c)));b(g,v.w+.1,.25,2.6,t==='cng'?0xf4d03f:0xc8332b,0,3,-.2);b(g,1.7,.3,.7,0x3e2723,0,1.6,-.8);}
return g;}
G.cars=[];
function add(s,t,x,z,h,path,wp){const m=mesh(t);s.add(m);const v={t,m,x,z,h,s:0,path,wp,...spec[t]};m.position.set(x,0,z);m.rotation.y=h;G.cars.push(v);return v;}
G.buildVehicles=s=>{add(s,'auto',13,45,-1.57);add(s,'cng',-13,46,1.57);add(s,'bike',8,20,0);add(s,'pickup',-30,29,1.57);
add(s,'bus',-80,32,1.57,A,1);add(s,'cng',60,32,1.57,A,4);add(s,'auto',60,38,-1.57,A,6);add(s,'bike',3,90,0,B,1);add(s,'auto',-3,130,3.14,B,3);};
G.hit=(x,z,r,self)=>Math.abs(x)>150||z<-140||z>(Math.abs(x)<7?199:187)||G.colliders.some(c=>Math.abs(x-c.x)<c.w+r&&Math.abs(z-c.z)<c.d+r)||G.cars.some(v=>v!==self&&Math.hypot(x-v.x,z-v.z)<r+v.l*.4);
G.updateVehicles=(dt,inp)=>{const P=G.player;for(const v of G.cars){
if(v===P.car){const throttle=inp.gas?1:inp.brake?-1:0;
v.s+=throttle*(throttle*v.s<0?28:11)*dt;if(!throttle)v.s*=1-dt*.9;v.s=Math.max(-6,Math.min(v.max,v.s));
v.h-=inp.x*dt*2*Math.max(-1,Math.min(1,v.s/6));
const nx=v.x+Math.sin(v.h)*v.s*dt,nz=v.z+Math.cos(v.h)*v.s*dt;
if(G.hit(nx,nz,v.w*.6,v))v.s*=-.25;else{v.x=nx;v.z=nz;}}
else if(v.path){const p=v.path[v.wp],dx=p[0]-v.x,dz=p[1]-v.z,d=Math.hypot(dx,dz);if(d<1.5){v.wp=(v.wp+1)%v.path.length;continue;}
v.h=Math.atan2(dx,dz);const fx=dx/d,fz=dz/d;
const blocked=[...G.cars,P].some(o=>{if(o===v||(o===P&&P.car))return false;const ax=o.x-v.x,az=o.z-v.z,f=ax*fx+az*fz;return f>0&&f<v.l/2+4&&Math.abs(ax*fz-az*fx)<1.8;});
v.s=blocked?0:v.max*.45;v.x+=fx*v.s*dt;v.z+=fz*v.s*dt;}
else v.s=0;
v.m.position.set(v.x,0,v.z);v.m.rotation.y=v.h;}};})();
