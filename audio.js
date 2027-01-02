const SFX={vol:.85,on:true,voice:true,
init(){try{if(!this.c){const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.out=c.createGain();this.out.connect(c.destination);this.out.gain.value=this.vol;
const b=this.buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3+w*.12}
this.river=this.src('lowpass',600);this.breeze=this.src('bandpass',800);this.rain=this.src('highpass',1800);
const lp=this.lp=c.createBiquadFilter(),g=this.eg=c.createGain();g.gain.value=0;lp.connect(g).connect(this.out);this.o1=this.osc(lp);this.o2=this.osc(lp);
this.lfo=c.createOscillator();this.ld=c.createGain();this.ld.gain.value=0;this.lfo.connect(this.ld).connect(g.gain);this.lfo.start();
this.sg=c.createGain();this.sg.gain.value=0;this.sg.connect(this.out);this.siren=this.osc(this.sg)}
if(this.c.state!='running')this.c.resume();const s=this.c.createBufferSource();s.buffer=this.c.createBuffer(1,1,22050);s.connect(this.c.destination);s.start()}catch(e){console.warn(e)}},
osc(to){const o=this.c.createOscillator();o.connect(to);o.start();return o},
src(type,f){const c=this.c,s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=this.buf;s.loop=true;l.type=type;l.frequency.value=f;g.gain.value=0;s.connect(l).connect(g).connect(this.out);s.start();return g},
burst(f,d,v,type='lowpass',at=0){if(!this.c)return;const c=this.c,t=c.currentTime+at,s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=this.buf;l.type=type;l.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(g).connect(this.out);s.start(t,Math.random());s.stop(t+d+.02)},
tone(f,d,v,type='sine',at=0,to=f){if(!this.c)return;const c=this.c,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d)},
step(hard){if(hard){this.burst(1100,.05,.35);this.burst(300,.06,.6)}else{this.burst(220+Math.random()*100,.07,1);this.burst(700,.05,.12)}},
horn(v=.2,k){if(k=='bus'){this.tone(233,.9,v,'sawtooth');this.tone(294,.9,v,'sawtooth')}else if(k=='auto'||k=='bike'){[0,.18].forEach(a=>this.tone(880,.12,v,'square',a))}else{this.tone(415,.4,v,'square');this.tone(523,.4,v*.7,'square')}},
coin(){this.burst(3000,.05,.3,'highpass');this.tone(1319,.25,.25,'sine',.04);this.tone(1760,.4,.25,'sine',.12)},
whoosh(){this.burst(900,.18,.5,'bandpass')},
hit(){this.burst(900,.12,.9);this.tone(160,.15,.6,'sine',0,60)},
jump(){this.tone(220,.18,.25,'sine',0,440)},
door(){this.burst(700,.12,.7);this.tone(110,.12,.4,'square',.1,70)},
update(speed,z,s={}){const c=this.c;if(!c)return;const t=c.currentTime,set=(p,v)=>p.setTargetAtTime(v,t,.1),on=this.on&&s.weather,w=s.weather;
set(this.out.gain,this.on?this.vol:0);
const E={auto:[240,40,'sine',0,3000,.12],cng:[75,8,'sawtooth',14,800,.22],bike:[100,18,'sawtooth',28,1600,.18],bus:[55,6,'sawtooth',9,600,.35]}[{launch:'bus',micro:'bus',car:'bike'}[s.kind]||s.kind];
if(E){const f=E[0]+speed*E[1];this.o1.type=this.o2.type=E[2];set(this.o1.frequency,f);set(this.o2.frequency,f*2.02);this.lfo.frequency.value=E[3]||1;set(this.lp.frequency,E[4])}
const v=E?E[5]*(.6+speed/20):0;set(this.eg.gain,v);set(this.ld.gain,E&&E[3]?v*.6:0);
set(this.river.gain,on&&z>35?Math.min(.5,(z-35)/60)*(1+Math.sin(t*1.3)*.4):0);set(this.breeze.gain,on&&w=='Day'?.05:0);set(this.rain.gain,on&&w=='Rain'?.35:0);
set(this.sg.gain,s.wanted?.09:0);this.siren.frequency.value=(t%1<.5)?650:900;
if(on&&w=='Day'&&Math.random()<.006){const f=2200+Math.random()*1200;[0,.12].forEach(a=>this.tone(f,.09,.07,'sine',a,f*1.3))}
if(on&&w=='Night'&&Math.random()<.04)[0,.05,.1].forEach(a=>this.tone(4200,.03,.04,'sine',a));
if(on&&z>55&&Math.random()<.0008)this.horn(.12,'bus')}};
['touchstart','touchend','pointerdown','pointerup','click'].forEach(n=>addEventListener(n,()=>SFX.init(),{capture:true,passive:true}));
SFX.voice=true;SFX.say=function(text,pitch){if(!this.voice||!this.on)return;try{
const tts=window.Capacitor?.Plugins?.TextToSpeech;
if(tts){if(this.n>1)return;this.n=(this.n||0)+1;this.q=(this.q||Promise.resolve()).then(()=>tts.speak({text,lang:'bn-BD',pitch,volume:this.vol})).catch(()=>{}).then(()=>this.n--);return}
if(!('speechSynthesis' in window))return;const S=window.speechSynthesis;if(S.pending)return;const u=new SpeechSynthesisUtterance(text),v=S.getVoices(),find=p=>v.find(x=>x.lang.replace('_','-').startsWith(p)),bn=find('bn-BD')||find('bn-IN')||find('bn');
u.lang=bn?bn.lang:'bn-BD';if(bn)u.voice=bn;u.pitch=pitch;u.volume=this.vol;S.speak(u)}catch(e){console.warn(e)}};
SFX.splash=function(){this.burst(1500,.3,.6,'bandpass');this.burst(500,.45,.6)};
SFX.beat=function(i){if(i%8==0||i%8==5)this.tone(120,.16,.3,'sine',0,50);if(i%2)this.burst(6000,.03,.08,'highpass');if(i%8==4)this.burst(1800,.1,.18,'bandpass');const n=[262,0,330,392,0,440,392,0,294,0,330,262,0,220,0,0][i%16];if(n)this.tone(n,.28,.08,'triangle')};

SFX.launchHorn=function(){[0,1.2].forEach((a,i)=>[98,123,147].forEach(f=>this.tone(f,i?1.8:1,.28,'sawtooth',a,f*.96)))};
SFX.thunder=function(d){[0,.35,.9].forEach((a,i)=>this.burst(220-i*60,1.1,1-i*.2,'lowpass',d+a))};

// v42: ticket guard whistle
SFX.whistle=()=>[0,.18].forEach(d=>SFX.tone(2100,.14,.25,'square',d));
