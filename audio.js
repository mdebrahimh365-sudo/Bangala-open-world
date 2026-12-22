window.G={colliders:[],lamps:[],interiors:[],sens:1,stamina:100,health:100};
G.audio=(()=>{let c,out,eng,eg,filt,lfo,lg,river,town,rain,vol=.8;
function tone(f,d,type='square',v=.12,at=0){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d);}
function noise(type,freq,v,loop=true){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=loop;f.type=type;f.frequency.value=freq;g.gain.value=v;s.connect(f).connect(g).connect(out);s.start();return{g,s};}
const api={init(){if(!c){c=new(window.AudioContext||window.webkitAudioContext)();out=c.createGain();out.gain.value=vol;out.connect(c.destination);
eng=c.createOscillator();eg=c.createGain();filt=c.createBiquadFilter();lfo=c.createOscillator();lg=c.createGain();eg.gain.value=lg.gain.value=0;eng.connect(filt).connect(eg).connect(out);lfo.type='square';lfo.connect(lg).connect(eg.gain);eng.start();lfo.start();
river=noise('lowpass',500,.01).g;town=noise('bandpass',260,.012).g;rain=noise('highpass',1800,0).g;}if(c.state!=='running')c.resume();},
setVolume(v){vol=v;if(out)out.gain.value=v;},
engine(t,s){if(!c)return;const a=Math.abs(s),p={auto:['sine',240,22,.05,0],cng:['sawtooth',65,5,.07,14],bike:['sawtooth',90,9,.05,28],bus:['square',38,2.5,.06,9],pickup:['sawtooth',55,4,.06,18]}[t];
if(!p){eg.gain.value=lg.gain.value=0;return;}eng.type=p[0];eng.frequency.value=p[1]+a*p[2];filt.frequency.value=t==='auto'?1500:350+a*30;eg.gain.value=p[3];lfo.frequency.value=p[4]+a*2;lg.gain.value=p[4]?p[3]*.6:0;},
ambient(z,wet){if(!c)return;river.gain.value=.008+Math.max(0,(z-90)/100)*.1*(1+.5*Math.sin(c.currentTime*1.3));town.gain.value=z<80?.02:.004;rain.gain.value=wet?.07:0;},
horn(t){const h=(f,d,at=0,v=.12,w='square')=>tone(f,d,w,v,at);
if(t==='bus'){h(233,.8,0,.2,'sawtooth');h(294,.8,0,.2,'sawtooth');}else if(t==='launch'){h(110,2,0,.25,'sawtooth');h(147,2,0,.2,'sawtooth');}else if(t==='cng'){h(520,.12);h(660,.12,.15);h(520,.25,.3);}else{h(1500,.08,0,.1,'triangle');h(1500,.3,.12,.1,'triangle');}},
step(x=0,z=0){if(!c)return;const road=Math.abs(z-35)<9||(Math.abs(x)<7&&z>35),tile=G.indoor;tone(tile?190:road?110:75,.05,'triangle',tile?.12:.16);if(!road&&!tile){const n=noise('lowpass',900,.05,false);n.s.stop(c.currentTime+.06);}},
door(){tone(160,.15,'sawtooth',.1);tone(110,.2,'sawtooth',.08,.12);},
coin(){[1320,1760].forEach((f,i)=>tone(f,.35,'sine',.2,i*.09));tone(2640,.2,'triangle',.08,.18);}};
['pointerdown','touchend','keydown'].forEach(n=>addEventListener(n,()=>api.init(),{passive:true}));return api;})();
