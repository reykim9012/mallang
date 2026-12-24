// 음악 연주와 효과음 (WebAudio, 파일 없음). 곡은 songs.js
const Snd={ctx:null,music:true,sfx:true,playing:false,tempo:1,step:0,next:0,timer:0,
  init(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
      this.sg=c.createGain();this.sg.gain.value=.6;
      const k=this.out=c.createDynamicsCompressor();this.sg.connect(k);k.connect(c.destination);
      const b=this.noiseBuf=c.createBuffer(1,c.sampleRate*.1,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(this.ctx.state!=='running'&&!this.held)this.ctx.resume()},
  tone(out,f,t,len,vol,type='sine',slide){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)},
  tick(t,vol){const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.noiseBuf;f.type='highpass';f.frequency.value=6500;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(this.mg);s.start(t)},
  song:SONGS[0],
  hz(n,tr=0){const m=/([A-G])([#b]?)(\d)/.exec(n);return 440*Math.pow(2,({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[m[1]]+(m[2]==='#'?1:m[2]?-1:0)+(m[3]-4)*12+tr)/12)},
  chord:{C:['C3','E4','G4'],F:['F3','F4','A4'],G:['G3','D4','B4'],Am:['A3','E4','C5'],Dm:['D3','F4','A4'],Em:['E3','G4','B4'],E:['E3','G#4','B4']},
  kick(t){this.tone(this.mg,150,t,.16,.6,'sine',46)},
  snare(t){const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.noiseBuf;f.type='bandpass';f.frequency.value=2100;f.Q.value=.7;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);s.connect(f);f.connect(g);g.connect(this.mg);s.start(t)},
  lead(k,f,t,D=0){const T=(...x)=>this.tone(this.mg,...x);
    if(k==='chip'){T(f,t,.2,.1,'square');T(f,t,.24,.22,'triangle')}
    else if(k==='pluck'){T(f,t,.16,.42,'triangle');T(f*3,t,.05,.08)}
    else if(k==='whistle'){T(f,t,.3,.34);T(f*2,t,.22,.08,'triangle')}
    else if(k==='string'){const d=Math.min(.7,Math.max(.14,D));T(f,t,d,.07,'sawtooth');T(f,t,d,.24,'triangle');T(f*2,t,d*.6,.05)}
    else{T(f,t,Math.min(.8,Math.max(.32,D*.9)),.34,'triangle');T(f*2,t,.18,.1);T(f*4,t,.07,.05)}},
  // 클래식용: 화음 이름을 베이스와 가운데 두 음으로 (반음 번호)
  triad(c){const m=/^([A-G])([#b]?)(m|dim)?$/.exec(c),p={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]?-1:0),q=x=>59+((p+x-59)%12+12)%12;return[43+((p-43)%12+12)%12,q(m[3]?3:4),q(m[3]==='dim'?6:7)]},
  mid(n,tr=0){return 440*Math.pow(2,(n-69+tr)/12)},
  classic(S,s,t,len){const q=s%S.bar,n=S.mel[s%S.mel.length],h=this.triad(S.ch[Math.floor(s/(S.bar/S.cpb))%S.ch.length]);
    if(n!=='.'){let k=1;while(k<16&&S.mel[(s+k)%S.mel.length]==='.')k++;this.lead(S.lead,this.hz(n,S.tr),t,k*len)}
    else if(S.arp){const a=[h[1],h[2],h[0]+24,h[2]][q%4];this.tone(this.mg,this.mid(a,S.tr),t,.1,.1,'triangle')}
    const b=S.bass[q];if(b!=='.')this.tone(this.mg,this.mid(h[0]+(b==='5'?7:b==='8'?12:0),S.tr),t,.16,.36,'triangle');
    if(S.comp[q]==='x')for(const x of[h[1],h[2]])this.tone(this.mg,this.mid(x,S.tr),t,.11,.09,'triangle');
    const d=S.drum[q];if(d==='k')this.kick(t);else if(d==='s')this.snare(t);else if(d==='h')this.tick(t,.05)},
  // 밴드: 스윙·보사노바·펑크·오락실풍 반주
  KIND:{'':[0,4,7],m:[0,3,7],6:[0,4,7,9],m6:[0,3,7,9],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],m7b5:[0,3,6,10],dim7:[0,3,6,9]},
  parse(c){const m=/^([A-G])([#b]?)(.*)$/.exec(c),r={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]?-1:0);return{r:36+((r-4)%12+12)%12+4,k:this.KIND[m[3]]}},
  // 지속음: 부드럽게 시작하고 길이만큼 이어진다. cut=어두운 정도, vib=떨림
  voice(f,t,d,v,type,cut,vib,a=.012){const c=this.ctx,o=c.createOscillator(),g=c.createGain(),e=t+d;o.type=type;o.frequency.setValueAtTime(f,t);
    if(vib&&d>.28){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*vib,t+Math.min(d,.45));l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(e+.06)}
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.linearRampToValueAtTime(v*.7,Math.max(t+a+.01,e-.04));g.gain.linearRampToValueAtTime(.0001,e+.04);
    if(cut){const q=c.createBiquadFilter();q.type='lowpass';q.Q.value=1.2;q.frequency.setValueAtTime(cut*1.7,t);q.frequency.exponentialRampToValueAtTime(cut,t+.12);o.connect(q);q.connect(g)}else o.connect(g);g.connect(this.mg);o.start(t);o.stop(e+.06)},
  noise(t,v,len,type,fr){const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.noiseBuf;s.loop=true;f.type=type;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(this.mg);s.start(t);s.stop(t+len+.02)},
  LV:{flute:.6,piano:1.35,ep:1.5,brass:1.5,synth:1.85}, // 악기마다 가락이 반주보다 살짝 크게 들리도록 맞춘 값
  solo(k,f,t,D,l){const d=Math.max(.07,Math.min(1.6,D*.92)),m=this.LV[k]||1,V=(f,t,d,v,...x)=>this.voice(f,t,d,v*m,...x),T=(f,t,d,v,...x)=>this.tone(this.mg,f,t,d,v*m,...x);
    if(k==='sax'){V(f,t,d,.13,'sawtooth',1500,.007,.03);V(f/2,t,d,.05,'triangle',900,.007,.03);V(f,t,d,.1,'triangle',0,.007,.03)}
    else if(k==='mute'){V(f,t,d*.9,.1,'sawtooth',2300,.006);V(f,t,d*.9,.12,'triangle',0,.006)}
    else if(k==='brass'){V(f,t,d*.85,.1,'sawtooth',2800,.004);V(f*1.004,t,d*.85,.08,'sawtooth',2200,.004);V(f/2,t,d*.85,.07,'triangle')}
    else if(k==='flute'){V(f,t,d,.24,'sine',0,.006,.035);V(f*2,t,d,.04,'sine',0,.006,.035);this.noise(t,.025,.07,'bandpass',3000)}
    else if(k==='vibes'){T(f,t,Math.max(.7,d*1.3),.32);T(f*4,t,.28,.07);T(f*10,t,.05,.03)}
    else if(k==='ep'){T(f,t,Math.max(.3,d),.3);T(f*2,t,.22,.09);T(f*7,t,.06,.05)}
    else if(k==='piano'){T(f,t,Math.max(.32,Math.min(1,d)),.3,'triangle');T(f*2,t,.2,.12);T(f*3,t,.1,.06);T(f/2,t,.25,.08,'triangle')}
    else if(k==='synth'){V(f,t,d,.09,'sawtooth',2600,.005);V(f*1.006,t,d,.09,'sawtooth',2600,.005);V(f,t+l*3,d*.8,.03,'sawtooth',1800)}
    else{V(f,t,Math.min(d,.3),.09,'square',0,.006,.004);T(f,t,.2,.16,'triangle');V(f,t+l*1.5,Math.min(d,.2),.025,'square')}},
  comp(k,ns,t,len,l){if(k==='arp')return ns.concat(ns[0]+12).slice(0,4).forEach((n,i)=>this.tone(this.mg,this.mid(n+12),t+i*l/4,l/4,.035,'square'));
    for(const n of ns){const f=this.mid(n);if(k==='gtr')this.tone(this.mg,f,t,.13,.085,'triangle');else if(k==='piano'){this.tone(this.mg,f,t,.16,.085,'triangle');this.tone(this.mg,f*2,t,.09,.03)}else{this.tone(this.mg,f,t,.42,.085);this.tone(this.mg,f*2,t,.16,.02)}}},
  band(S,s,t,l){const q=s%S.bar,N=S.mel.length,n=S.mel[s%N],w=S.bar/S.cpb,ci=Math.floor(s/w),h=this.parse(S.ch[ci%S.ch.length]),nx=this.parse(S.ch[(ci+1)%S.ch.length]),k=h.k;
    if(n!=='.'&&n!=='-'){let j=1;while(j<16&&S.mel[(s+j)%N]==='.')j++;this.solo(Math.floor(s/N)%2&&S.lead2||S.lead,this.hz(n,S.tr),t,j*l,l)}
    const b=S.bs[q];if(b!=='.'){let m=b==='a'?nx.r-1:h.r+({1:0,3:k[1],5:k[2],7:k[3]??k[2],8:12}[b]);if(b==='a'&&nx.r===h.r)m=h.r+k[2];const f=this.mid(m,S.tr),chip=S.lead==='chip2';this.tone(this.mg,f,t,chip?.15:.3,chip?.3:.46,'triangle');if(!chip)this.tone(this.mg,f*2,t,.09,.09)}
    if(S.cp[q]==='x'){const ns=(k.length>3?[k[1],k[3],k[0]+(S.g==='jazz'&&k[2]===7?2:0)]:k).map(x=>54+((h.r+x+S.tr-54)%12+12)%12).sort((a,b)=>a-b);this.comp(S.cs,ns,t,l*2,l)}
    for(const d of S.dr){const x=d[q];if(x==='k')this.tone(this.mg,130,t,.15,S.lead==='sax'||S.lead==='flute'||S.lead==='vibes'?.22:.5,'sine',48);else if(x==='s')this.snare(t);else if(x==='b')this.noise(t,.09,.13,'bandpass',2600);else if(x==='h')this.noise(t,.05,.045,'highpass',7000);else if(x==='o')this.noise(t,.06,.16,'highpass',6500);else if(x==='r'){this.noise(t,q%4?.032:.045,.22,'highpass',8500);this.tone(this.mg,5200,t,.09,.006)}}},
  loop(){const c=this.ctx,S=this.song;if(!this.playing||!c)return;
    if(this.next<c.currentTime-.3)this.next=c.currentTime+.05;
    while(this.next<c.currentTime+.18){const s=this.step,t=this.next;if(S.band){const l=60/S.bpm/S.beat/(1+(this.tempo-1)*.6);this.band(S,s,t,l);this.next+=l*(s%2?1-S.sw:1+S.sw);this.step++;continue}if(S.classic){const l=60/S.bpm/S.beat/(1+(this.tempo-1)*.6);this.classic(S,s,t,l);this.next+=l;this.step++;continue}const q=s%8,len=60/S.bpm/2/this.tempo,n=S.mel[s%S.mel.length],h=this.chord[S.ch[Math.floor(s/8)%S.ch.length]],r=this.hz(h[0],S.tr);
      if(n!=='.')this.lead(S.lead,this.hz(n,S.tr),t);
      if(S.bass===1)this.tone(this.mg,r*(q%2?2:1),t,.13,.32,'triangle');else if(q%4===0)this.tone(this.mg,r*(q===4?1.5:1),t,.24,.42);
      if(q%4===2||(S.bass===2&&q%4===3)){const v=S.bass===1?.08:.12;this.tone(this.mg,this.hz(h[1],S.tr),t,.12,v,'triangle');this.tone(this.mg,this.hz(h[2],S.tr),t,.12,v,'triangle')}
      const d=S.drum[q];if(d==='k')this.kick(t);else if(d==='s')this.snare(t);if(d==='h'||S.bass===1)this.tick(t,.05);
      const sw=S.bass===1?0:.12;this.next+=len*(s%2?1-sw:1+sw);this.step++}},
  play(id,menu){this.stop();this.song=SONGS.find(x=>x.id===id)||SONGS[0];if(this.held){this.snap={id,menu,step:0,tempo:1};return}this.init();if(!this.ctx)return;this.menu=!!menu;this.mg=this.ctx.createGain();this.mg.gain.value=(menu?.22:.34)*(this.song.vol||1);this.mg.connect(this.out);this.step=0;this.playing=true;this.tempo=1;this.next=this.ctx.currentTime+.08;this.timer=setInterval(()=>this.loop(),50)},
  // 화면을 나가면 멈추고, 돌아오면 듣던 곳부터 잇는다. 나감 신호가 두 번 와도 처음 것만 기억한다
  hold(){if(this.held)return;const p=this.playing?{id:this.song.id,menu:this.menu,step:this.step,tempo:this.tempo}:null;this.stop();this.held=true;this.snap=p;if(this.ctx)this.ctx.suspend()},
  unhold(){if(!this.held)return;const p=this.snap;this.held=false;if(this.ctx)this.ctx.resume();if(p){this.play(p.id,p.menu);this.step=p.step;this.tempo=p.tempo}},
  start(id){if(this.music&&!this.playing)this.play(id||this.song.id)},
  // 곡마다 소리 통로(mg)를 새로 만들고, 멈추면 통째로 끊어 예약된 음까지 바로 사라지게 한다
  stop(){this.playing=this.menu=false;this.snap=null;clearInterval(this.timer);const m=this.mg;if(m){this.mg=null;const t=this.ctx.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.linearRampToValueAtTime(0,t+.04);setTimeout(()=>m.disconnect(),80)}},
  SPEED:[1,1.25,1.5], // 빠르기 세 단계
  fx(k){if(!this.sfx||this.held)return;this.init();if(!this.ctx)return;const t=this.ctx.currentTime+.01,o=this.sg,T=(f,d,l,v,y,s)=>this.tone(o,f,t+d,l,v,y,s);
    if(k==='wrong'){T(523,0,1.3,.5);T(1318,0,.9,.25);T(2217,0,.5,.14);T(262,0,.7,.25,'triangle')} // 땡~
    else if(k==='good'){T(784,0,.16,.4,'triangle');T(1047,.09,.3,.4,'triangle')}
    else if(k==='them'){T(587,0,.16,.3,'triangle');T(494,.1,.25,.3,'triangle')}
    else if(k==='pop'){const n=784*Math.pow(1.0595,Math.min(12,this.pops=(this.pops||0)%13+1));T(n,0,.13,.35,'triangle');T(n*1.5,.06,.2,.3,'triangle')}
    else if(k==='tap')T(900,0,.05,.13);
    else if(k==='tick')T(1200,0,.05,.22,'square');
    else if(k==='count')T(660,0,.15,.4,'triangle');
    else if(k==='go')T(1320,0,.4,.4,'triangle');
    else if(k==='win')[523,659,784,1047,784,1047].forEach((f,i)=>T(f,i*.12,.35,.4,'triangle'));
    else if(k==='lose')[523,466,415,349].forEach((f,i)=>T(f,i*.2,.4,.35,'triangle'));
  }};
