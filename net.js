// 초대 대결 연결: 공개 MQTT 중계 서버 여러 곳에 동시에 붙고, 순서와 누락을 직접 맞춘다.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const te=new TextEncoder(),td=new TextDecoder();
class Mqtt{
  constructor(url,topic,onmsg,onup){Object.assign(this,{url,topic,onmsg,onup,up:false,dead:false,wait:300,buf:new Uint8Array(0)});this.open()}
  pkt(h,...parts){const n=parts.reduce((a,p)=>a+p.length,0),l=[];let x=n;do{let b=x%128;x=x>>7;l.push(x?b|128:b)}while(x);const o=new Uint8Array(1+l.length+n);o[0]=h;o.set(l,1);let i=1+l.length;for(const p of parts){o.set(p,i);i+=p.length}return o}
  str(s){const b=te.encode(s),o=new Uint8Array(b.length+2);o[0]=b.length>>8;o[1]=b.length&255;o.set(b,2);return o}
  open(){clearTimeout(this.rt);if(this.dead)return;let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return}w.binaryType='arraybuffer';this.buf=new Uint8Array(0);
    const to=setTimeout(()=>w.close(),9000);
    w.onopen=()=>w.send(this.pkt(0x10,this.str('MQTT'),new Uint8Array([4,2,0,45]),this.str('mw'+Math.random().toString(36).slice(2,14))));
    w.onmessage=e=>{this.seen=Date.now();const d=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+d.length);b.set(this.buf);b.set(d,this.buf.length);this.buf=b;
      for(;;){const b=this.buf;if(b.length<2)return;let n=0,m=1,i=1,c;do{if(i>=b.length)return;c=b[i++];n+=(c&127)*m;m*=128}while(c&128&&i<5);if(b.length<i+n)return;
        const h=b[0]>>4,p=b.slice(i,i+n);this.buf=b.slice(i+n);
        if(h===2){if(p[1]!==0){w.close();return}w.send(this.pkt(0x82,new Uint8Array([0,1]),this.str(this.topic),new Uint8Array([0])))}
        else if(h===9){clearTimeout(to);this.up=true;this.wait=300;this.seen=Date.now();clearInterval(this.ping);this.ping=setInterval(()=>{if(Date.now()-this.seen>50000)return w.close();if(w.readyState===1)w.send(new Uint8Array([0xC0,0]))},20000);this.onup()}
        else if(h===3){const tl=p[0]*256+p[1];try{this.onmsg(JSON.parse(td.decode(p.slice(2+tl))))}catch(e){console.log('bad msg',e.message)}}}};
    w.onclose=()=>{if(this.ws!==w)return;clearTimeout(to);clearInterval(this.ping);const was=this.up;this.up=false;if(was)this.onup();if(!this.dead){this.rt=setTimeout(()=>this.open(),this.wait);this.wait=Math.min(8000,this.wait*1.7)}}}
  pub(o){if(this.up&&this.ws.readyState===1)this.ws.send(this.pkt(0x30,this.str(this.topic),te.encode(JSON.stringify(o))))}
  close(){this.dead=true;clearTimeout(this.rt);clearInterval(this.ping);try{this.ws.close()}catch(e){}}
}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// 이 화면이 켜져 있는 동안만 쓰는 임시 번호: 내보낸 사람이 바로 다시 들어오지 못하게 한다
const CID=Math.random().toString(36).slice(2,12);
// 방: 방장(host)이 기다리고 손님(guest)이 들어온다. 한 방에 최대 4명.
// 손님은 방장하고만 이어지고(links에 하나), 방장은 손님마다 따로 순서·누락·열쇠를 챙긴다.
const MAXP=4;
class Room{
  constructor(code,host,nick,cb,rec){Object.assign(this,{code,host,nick,cb,rec,ban:[],id:Math.random().toString(36).slice(2,12),links:new Map(),closed:false});
    this.m=BROKERS.map(u=>new Mqtt(u,'mallang-word/v1/'+code,o=>this.recv(o),()=>{this.cb.net&&this.cb.net(this.up);if(!this.host&&!this.links.size)this.hello();else if(this.up)this.links.forEach(l=>this.put({k:'hb',got:l.inSeq,q:1},l.id))}));
    this.t0=Date.now();this.iv=setInterval(()=>this.beat(),1500);this.keys()}
  get up(){return this.m.some(x=>x.up)}
  get link(){return this.links.values().next().value}
  get key(){return [...this.links.values()].some(l=>l.key)}
  put(o,to){o={...o,f:this.id};if(to)o.to=to;this.m.forEach(x=>x.pub(o))}
  add(o){const l={id:o.f,v:o.v,u:o.u,seat:0,out:[],inSeq:0,hold:{},last:Date.now(),gone:false};this.links.set(l.id,l);this.setKey(l,o.pk);return l}
  hello(){if(this.kg&&!this.pk)return void this.kg.then(()=>this.links.size||this.closed||this.hello());this.put({k:'join',nick:this.nick,rec:this.rec,pk:this.pk,v:4,u:CID})}
  // 채팅은 공개 중계 서버를 지나므로 두 사람마다 새 열쇠를 만들어(ECDH) 암호화한다(AES-GCM). 방장이 풀어서 나머지에게 다시 잠가 보낸다
  keys(){const c=globalThis.crypto&&crypto.subtle;if(!c)return;this.kg=c.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']).then(k=>{this.kp=k;return c.exportKey('raw',k.publicKey)}).then(b=>{this.pk=b64(b)}).catch(()=>{this.kg=null})}
  setKey(l,p){if(typeof p!=='string'||l.key||!this.kg)return;const c=crypto.subtle;l.key=this.kg.then(()=>c.importKey('raw',un64(p),{name:'ECDH',namedCurve:'P-256'},false,[])).then(q=>c.deriveKey({name:'ECDH',public:q},this.kp.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']));l.key.catch(()=>{l.key=null})}
  chat(t,l=this.link,by){if(!l||!l.key)return;l.cq=(l.cq||Promise.resolve()).then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await l.key,te.encode(t))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);if(!this.closed)this.send({chat:b64(o),by},l)}).catch(()=>{})}
  heard(l,s,by){if(typeof s!=='string'||s.length>800||!l.key)return;l.dq=(l.dq||Promise.resolve()).then(async()=>{const b=un64(s),t=td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await l.key,b.slice(12)));if(!this.closed&&this.links.has(l.id))this.cb.chat(t,l,by)}).catch(()=>{})}
  // l을 주면 그 사람에게만, 안 주면 이어진 모두에게
  send(d,l){for(const x of l?[l]:this.links.values()){const o={k:'d',s:x.out.length+1,d};x.out.push(o);this.put(o,x.id)}}
  recv(o){if(this.closed||!o||typeof o.f!=='string'||o.f===this.id||(o.to&&o.to!==this.id))return;let l=this.links.get(o.f);
    if(this.host&&o.k==='join'){if(o.u&&this.ban.includes(o.u))return this.put({k:'kick'},o.f);
      const first=!l;if(first){const why=this.links.size>=MAXP-1?'max':this.cb.can(o);if(why)return this.put({k:'full',w:why},o.f);l=this.add(o)}
      l.last=Date.now();this.put({k:'ok',nick:this.nick,rec:this.rec,pk:this.pk,v:4},l.id);if(first)this.cb.join(String(o.nick||'친구').slice(0,8),o.rec,l);return}
    if(!this.host&&!this.links.size){if(o.k==='ok'&&o.to===this.id){l=this.add(o);this.cb.join(String(o.nick||'친구').slice(0,8),o.rec,l)}else if(o.k==='full')this.cb.full(o.w);else if(o.k==='kick'&&o.to===this.id)this.cb.kicked();return}
    if(!l)return;l.last=Date.now();if(l.gone){l.gone=false;this.cb.back&&this.cb.back(l)}
    if(o.k==='d'){if(o.s>l.inSeq)l.hold[o.s]=o.d;while(!this.closed&&this.links.has(l.id)&&(l.inSeq+1) in l.hold){const d=l.hold[++l.inSeq];delete l.hold[l.inSeq];if(d&&d.chat)this.heard(l,d.chat,d.by);else if(d)this.cb.data(d,l)}}
    else if(o.k==='hb'){if(o.q)this.put({k:'hb',got:l.inSeq},l.id); // 방금 다시 붙은 상대: 내가 받은 곳까지 바로 알려 준다
      for(let s=o.got+1;s<=l.out.length&&s<=o.got+20;s++){const x=l.out[s-1];if(Date.now()-(x.t||0)>700){x.t=Date.now();this.put({k:'d',s:x.s,d:x.d},l.id)}}}
    else if(o.k==='bye')this.lost('left',l);else if(o.k==='kick'&&!this.host)this.lost('kick',l)}
  beat(){if(this.closed)return;if(!this.host&&!this.links.size){this.hello();const q=Date.now()-this.t0;if(q>180000)this.cb.none();else if(q>7000)this.cb.slow();return}
    for(const l of [...this.links.values()]){this.put({k:'hb',got:l.inSeq},l.id);const q=Date.now()-l.last;
      if(q>7000&&!l.gone){l.gone=true;this.cb.gone&&this.cb.gone(l)}if(q>45000)this.lost('timeout',l)}}
  // 앱이 멈췄다가 돌아왔을 때: 죽은 연결을 버리고 바로 다시 붙는다
  wake(){if(this.closed)return;this.links.forEach(l=>l.last=Date.now());if(!this.links.size)this.t0=Date.now();this.m.forEach(x=>{const o=x.ws;x.wait=1000;x.up=false;clearInterval(x.ping);x.open();try{o.close()}catch(e){}})}
  kick(id){const l=this.links.get(id);if(!l)return;if(l.u)this.ban.push(l.u);this.put({k:'kick'},id);this.links.delete(id)}
  lost(why,l){if(this.closed||!this.links.has(l.id))return;if(this.host)this.links.delete(l.id);else this.close(false);this.cb.lost(why,l)}
  close(bye=true){if(this.closed)return;if(bye){if(this.links.size)this.links.forEach(l=>this.put({k:'bye'},l.id));else if(!this.host)this.put({k:'bye'})}this.closed=true;clearInterval(this.iv);setTimeout(()=>this.m.forEach(x=>x.close()),bye?300:0)}
}

// 공개방 목록: 방장은 3초마다 방을 알리고, 보는 사람은 9초 동안 소식 없는 방을 지운다.
class Lobby{
  constructor(cb){this.rooms=new Map();this.cb=cb;this.info=null;this.m=BROKERS.map(u=>new Mqtt(u,'mallang-word/v1/lobby',o=>this.recv(o),()=>{if(this.info)this.tell();else this.draw()}));this.iv=setInterval(()=>{if(this.info)this.tell();this.draw()},3000)}
  get up(){return this.m.some(x=>x.up)}
  static ok(o){return o&&/^\d{6}$/.test(o.code)&&['chain','cross','chosung','slang','idiom'].includes(o.mode)&&['easy','mid'].includes(o.level)}
  recv(o){if(this.info||!Lobby.ok(o))return;if(o.k==='close')this.rooms.delete(o.code);else if(o.k==='open'){if(!this.rooms.has(o.code)&&this.rooms.size>=40)return;
      const n=x=>Math.max(0,Math.min(99999,Math.floor(Number(x))||0));this.rooms.set(o.code,{code:o.code,mode:o.mode,level:o.level,nick:String(o.nick||'친구').slice(0,8),w:n(o.w),l:n(o.l),p:Math.max(1,Math.min(MAXP,n(o.p)||1)),lv:Math.min(54,n(o.lv)),t:Date.now()})}this.draw()}
  tell(k='open'){this.m.forEach(x=>x.pub({...this.info,k}))}
  open(info){this.info=info;this.tell()}
  draw(){const t=Date.now();for(const [c,r] of this.rooms)if(t-r.t>9000)this.rooms.delete(c);this.cb&&this.cb([...this.rooms.values()])}
  wake(){this.m.forEach(x=>{const o=x.ws;x.up=false;clearInterval(x.ping);x.open();try{o.close()}catch(e){}})}
  close(){if(this.info)this.tell('close');clearInterval(this.iv);this.cb=null;setTimeout(()=>this.m.forEach(x=>x.close()),300)}
}
