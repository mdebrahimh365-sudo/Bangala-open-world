(()=>{const $=id=>document.getElementById(id);
let money=500,carry=false,time=20,who,ring,tt;const got=new Set();
const PICK={x:0,z:52},DROP={x:0,z:178};
G.spend=n=>money>=n&&(money-=n,true);G.setTime=n=>time={day:20,sunset:100,night:140}[n];
G.toast=t=>{const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200);};
G.achieve=n=>{if(got.has(n))return;got.add(n);G.audio.coin();G.toast(`অর্জন: ${n} (${got.size}/5)`);};
G.initMissions=s=>{who=G.person(0xc8332b,0x283593);who.position.set(PICK.x+3,0,PICK.z+3);s.add(who);
ring=new THREE.Mesh(new THREE.CylinderGeometry(4,4,2,20,1,true),new THREE.MeshBasicMaterial({color:0xf4b820,transparent:true,opacity:.45,side:THREE.DoubleSide}));s.add(ring);};
G.updateMissions=dt=>{const P=G.player,c=P.car,t=carry?DROP:PICK;ring.position.set(t.x,1,t.z);
if(c&&(c.t==='auto'||c.t==='cng')&&Math.hypot(c.x-t.x,c.z-t.z)<6&&Math.abs(c.s)<3){carry=!carry;who.visible=!carry;G.audio.coin();if(!carry){money+=150;G.toast('ভাড়া পেলেন ৳ 150');}else G.toast('বেতুয়া লঞ্চ ঘাটে চলেন ভাই');}
$('money').textContent='৳ '+money;
$('mission').textContent=P.top?'নামতে "কাজ" চাপুন':carry?'যাত্রীকে লঞ্চ ঘাটে নামান':'অটো বা CNG নিয়ে স্কয়ারের দক্ষিণে যাত্রী তুলুন';
[['বাজার ভ্রমণ',-63,35],['লঞ্চ ঘাট দর্শন',0,180],['কলেজ ক্যাম্পাস',70,20],['হাসপাতাল চেনা',70,50]].forEach(a=>{if(Math.hypot(P.x-a[1],P.z-a[2])<10)G.achieve(a[0]);});
drawMap(t);};
const day=new THREE.Color(0x8fd0e8),dusk=new THREE.Color(0xf08a4b),night=new THREE.Color(0x0b1a33);
G.updateSky=(dt,s,sun,amb)=>{time=(time+dt)%180;const p=time/180;
// 0-.45 day, .45-.65 sunset, .65-.92 night, .92-1 dawn
const k=(a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));let n;
if(p<.45){s.background.copy(day);n=0;}else if(p<.57){s.background.copy(day).lerp(dusk,k(.45,.57));n=0;}else if(p<.92){n=k(.57,.66);s.background.copy(dusk).lerp(night,n);}else{n=1-k(.92,1);s.background.copy(day).lerp(night,n);}
s.fog.color.copy(s.background);sun.intensity=.9-.8*n;amb.intensity=.65-.3*n;sun.position.set(40,80-65*k(.4,.62)*(1-k(.92,1)),60);
G.lamps.forEach((m,i)=>{const c=m.userData.glow;if(c===0xdfe6ea)m.emissive.setHSL((time*.15+i*.12)%1,1,.5*n);else m.emissive.setHex(c).multiplyScalar(n);});};
function drawMap(t){const g=$('map').getContext('2d'),X=x=>70+x*.52,Y=z=>18+(z+10)*.55,r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
r(0,0,140,140,'#3f7d46');r(0,Y(188),140,40,'#3d8fa8');r(X(-120),Y(29),125,7,'#555');r(X(-6),Y(35),6,Y(188)-Y(35),'#555');
const dot=(x,z,c,s=4)=>r(X(x)-s/2,Y(z)-s/2,s,s,c);dot(0,0,'#8fd3f4',9);dot(-63,35,'#e67e22',8);dot(70,5,'#fff',7);dot(70,65,'#c8332b',7);
G.cars.forEach(v=>dot(v.x,v.z,'#ddd',3));dot(t.x,t.z,'#f4b820',9);
const P=G.player,h=P.car?P.car.h:P.h;g.save();g.translate(X(P.x),Y(P.z));g.rotate(-h);g.fillStyle='#ff1744';g.beginPath();g.moveTo(0,7);g.lineTo(-5,-5);g.lineTo(5,-5);g.fill();g.restore();}
})();
