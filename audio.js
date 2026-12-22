window.G={colliders:[],lamps:[]};
G.audio=(()=>{let c,eng,eg,river;
function tone(f,d,type='square',v=.12,at=0){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d);}
function noise(freq){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=freq;g.gain.value=.02;s.connect(f).connect(g).connect(c.destination);s.start();return g;}
return{init(){if(c)return;c=new(window.AudioContext||window.webkitAudioContext)();c.resume();
eng=c.createOscillator();eg=c.createGain();const f=c.createBiquadFilter();f.frequency.value=400;eng.type='sawtooth';eg.gain.value=0;eng.connect(f).connect(eg).connect(c.destination);eng.start();river=noise(500);},
engine(type,s){if(!c)return;const e=type==='auto';eng.frequency.value=(e?180:55)+Math.abs(s)*(e?12:5);eg.gain.value=type?(e?.02:.07):0;},
ambient(z){if(c)river.gain.value=.012+Math.max(0,(z-90)/100)*.09;},
horn(t){if(t==='bus'){tone(220,.6,'sawtooth',.2);tone(277,.6,'sawtooth',.2)}else if(t==='cng'){tone(520,.15);tone(520,.25,'square',.12,.2)}else{tone(880,.12);tone(660,.2,'square',.12,.13)}},
step(){tone(90,.06,'triangle',.15)},coin(){[660,880,1320].forEach((f,i)=>tone(f,.2,'sine',.2,i*.1))}};})();
