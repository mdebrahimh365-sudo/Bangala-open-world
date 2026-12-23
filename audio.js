const SFX={vol:.7,on:true,
init(){if(this.c){this.c.resume();return}const c=this.c=new (window.AudioContext||webkitAudioContext)();this.out=c.createGain();this.out.gain.value=this.vol;this.out.connect(c.destination);
const b=this.buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
this.river=this.noise(500,true);this.eng=c.createOscillator();this.eng.type='triangle';this.engG=c.createGain();this.engG.gain.value=0;this.eng.connect(this.engG).connect(this.out);this.eng.start()},
noise(f,loop){const c=this.c,s=c.createBufferSource(),lp=c.createBiquadFilter(),g=c.createGain();s.buffer=this.buf;s.loop=loop;lp.type='lowpass';lp.frequency.value=f;g.gain.value=0;s.connect(lp).connect(g).connect(this.out);s.start(0,Math.random());return{s,g}},
step(){if(!this.c)return;const t=this.c.currentTime,n=this.noise(220+Math.random()*100);n.g.gain.setValueAtTime(0,t);n.g.gain.linearRampToValueAtTime(.5,t+.008);n.g.gain.exponentialRampToValueAtTime(.001,t+.06);n.s.stop(t+.07)},
tone(f,d,v,type='sine'){if(!this.c)return;const c=this.c,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.out);o.start();o.stop(t+d)},
horn(v=.15){this.tone(392,.35,v,'triangle');this.tone(494,.35,v,'triangle')},
coin(){this.tone(988,.15,.2);setTimeout(()=>this.tone(1319,.3,.2),80)},
update(speed,z){if(!this.c)return;this.out.gain.value=this.on?this.vol:0;this.eng.frequency.value=55+speed*6;this.engG.gain.value=speed>.1?.06:0;this.river.g.gain.value=Math.max(0,(z-45)/40)*.3}};
SFX.hit=function(){if(!this.c)return;const t=this.c.currentTime,n=this.noise(900);n.g.gain.setValueAtTime(.7,t);n.g.gain.exponentialRampToValueAtTime(.001,t+.12);n.s.stop(t+.13);this.tone(110,.12,.3)};
SFX.voice=true;SFX.say=function(text,pitch){if(!this.voice||!this.on)return;try{
const tts=window.Capacitor?.Plugins?.TextToSpeech;
if(tts){if(this.n>1)return;this.n=(this.n||0)+1;this.q=(this.q||Promise.resolve()).then(()=>tts.speak({text,lang:'bn-BD',pitch,volume:this.vol})).catch(()=>{}).then(()=>this.n--);return}
if(!('speechSynthesis' in window))return;const S=window.speechSynthesis;if(S.pending)return;const u=new SpeechSynthesisUtterance(text),v=S.getVoices(),find=p=>v.find(x=>x.lang.replace('_','-').startsWith(p)),bn=find('bn-BD')||find('bn-IN')||find('bn');
u.lang=bn?bn.lang:'bn-BD';if(bn)u.voice=bn;u.pitch=pitch;u.volume=this.vol;S.speak(u)}catch(e){console.warn(e)}};
