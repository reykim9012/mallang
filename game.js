// 게임 진행(심판). 방장 쪽에서만 돌고, 모든 일은 이벤트로 양쪽 화면에 전달된다.
// 끝말잇기 제한 시간(초): 차례가 바뀔 때마다 한 칸씩 줄고 3초에서 멈춘다
const CHAIN_SECS=[15,13,11,10,9,8,7,6,5,4,3];
class Engine{
  constructor(mode,level,emit,bot,secs=60,n=2){const hp=mode==='chain'&&n>2,fill=v=>Array(n).fill(v); // hp: 셋 이상의 끝말잇기는 목숨 두 개로 겨룬다
    Object.assign(this,{mode,n,hp,on:fill(true),gone:fill(false),dead:[],rk:null,level,secs:[15,30,60,90,120].includes(secs)?secs:60,easy:level==='easy',emit,bot,score:fill(hp?2:0),T:new Set(),held:false,busy:fill(0),over:false});
    this.after(200,()=>this[mode]())}
  after(ms,f){const t={f,left:ms};this.T.add(t);if(!this.held)this.arm(t)}
  arm(t){t.at=performance.now();t.id=setTimeout(()=>{this.T.delete(t);if(!this.over)t.f()},t.left)}
  clr(){this.T.forEach(t=>clearTimeout(t.id));this.T.clear()}
  // 혼자 하기 일시정지: 남은 시간을 재 두었다가 그대로 이어 간다
  pause(){if(this.held||this.over)return;this.held=true;const n=performance.now();this.T.forEach(t=>{clearTimeout(t.id);t.left=Math.max(0,t.left-(n-t.at))})}
  resume(){if(!this.held)return;this.held=false;this.T.forEach(t=>this.arm(t))}
  stop(){this.over=true;this.clr()}
  bad(p,w,why){this.emit({e:'bad',p,w,why})}
  // 다음 차례: 탈락했거나 나간 사람은 건너뛴다
  next(p){for(let i=1;i<=this.n;i++){const q=(p+i)%this.n;if(this.on[q])return q}return p}
  // 등수(1부터, 같으면 같은 등수). 나간 사람은 맨 뒤, 목숨 방식은 늦게 탈락할수록 앞
  rank(){const v=this.score.map((s,i)=>this.gone[i]?-1:this.hp&&!this.on[i]?this.dead.indexOf(i):this.hp?99:s);return v.map(x=>1+v.filter(y=>y>x).length)}
  settle(){return this.rk=this.rk||this.rank()}
  finish(cut){const rank=this.settle(),top=rank.filter(x=>x===1).length;this.emit({e:'end',score:this.score,win:top>1?-1:rank.indexOf(1),rank,...(cut?{cut}:{})});this.stop()}
  // 누가 나가면 남은 사람끼리 이어 하고, 혼자 남으면 끝낸다. 연결이 끊긴 것이면(cut) 전적에 넣지 않는다
  leave(p,why){if(this.over||this.gone[p])return;this.gone[p]=true;this.on[p]=false;this.emit({e:'gone',p});if(this.rk)return;
    if(this.gone.filter(x=>!x).length<2)return this.finish(why==='left'?0:1);
    if(this.mode==='chain'){if(this.on.filter(x=>x).length<2)return this.finish();if(this.p===p){this.clr();this.tid++;this.turn(p)}}
    else if(quiz(this.mode)&&this.live&&!this.open.some((o,i)=>o&&this.on[i]))this.qEnd(-1)}
  input(p,m){if(this.over||this.held||!m)return;if(quiz(this.mode))return this.slangIn(p,m.k);const f=x=>String(x||'').normalize('NFC').replace(/\s/g,'').slice(0,12);
    if(m.pre)return this.warm(p,f(m.pre));const w=f(m.w);if(!w)return;this[this.mode+'In'](p,w,m)}
  // 아직 치고 있는 낱말을 미리 찾아 둔다
  warm(p,w){if(w.length<2||!isHangul(w)||known(w))return;if(this.mode==='chain'?p!==this.p||!linked(this.word,w):this.mode!=='chosung'||cho(w)!==this.c)return;ONLINE.word(w)}

  /* 끝말잇기: 둘이면 3판 2선승, 셋 이상이면 시간을 두 번 놓친 사람이 탈락하고 마지막까지 남으면 승리 */
  chain(){this.used=new Set();this.first=this.round?this.next(this.first):rnd(this.n);this.round=(this.round||0)+1;this.turnN=0;
    const w=this.seed();this.used.add(w);this.word=w;this.clr();
    this.emit({e:'round',i:this.round,score:this.score,word:w,first:this.first});this.after(2600,()=>this.turn(this.first))}
  seed(){return pick(XPOOL.filter(([x])=>x.length<4&&!this.used.has(x)&&goods(x,this.used).length>12))[0]}
  async turn(p){if(!this.on[p])p=this.next(p);this.p=p;this.turnN++;const id=this.tid=(this.tid||0)+1,k=this.turnN-1;this.clr();this.late=false;
    this.limit=1000*CHAIN_SECS[Math.min(k,CHAIN_SECS.length-1)];
    this.emit({e:'turn',p,word:this.word,heads:heads(this.word[this.word.length-1]),time:this.limit});
    this.after(this.limit+(p&&!this.bot?1500:150),()=>{if(this.busy[p])this.late=true;else this.lose(p)});
    let c=goods(this.word,this.used);if(!c.length)c=nexts(this.word,this.used);
    if(!c.length){const o=await ONLINE.nexts(this.word);if(this.over||this.tid!==id)return;c=(o||[]).filter(x=>!this.used.has(x))}
    if(this.bot&&p===1)return this.botChain(c);
    if(this.easy&&c.length){const g=shuffle(c.filter(x=>CLUE.has(x))).concat(shuffle(c)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,2);
      this.emit({e:'hint',p,list:g.map(x=>x[0]+cho(x.slice(1)))});this.after(this.limit*.45,()=>this.emit({e:'hint',p,list:[g[0]],full:1}))}}
  // 컴퓨터는 빨리 답하는 대신 자주 틀린다. 초급은 더 자주 틀리고, 차례가 길어질수록 포기도 늘어난다
  gap(a,b){return Math.min(this.limit*.5,a+rnd(b-a))}
  slip(ok){return pick(PLAIN.filter(x=>!ok(x)))}
  botChain(c){const e=this.easy,go=()=>this.after(e?this.gap(900,2300):this.gap(600,1700),f),
      quit=!c.length||Math.random()<(this.limit<=5000?(e?.3:.14):(e?.05:.02)+this.turnN*(e?.012:.006));
    let miss=quit?1:Math.random()<(e?.35:.18)?1:0;if(this.limit<=4000&&!quit)miss=0;
    const f=()=>{if(miss-->0){const u=[...this.used];this.bad(1,Math.random()<.4?pick(u):this.slip(x=>linked(this.word,x)),'땡!');return go()}
      if(quit){this.emit({e:'pass',p:1});return this.after(700,()=>this.lose(1))}
      const known=c.filter(x=>CLUE.has(x));let w=pick(e&&known.length?known:c);
      if(!e)w=shuffle(c).slice(0,4).sort((a,b)=>goods(a).length-goods(b).length).find(x=>nexts(x,this.used).length>2)||w;
      if(!goods(w).length)w=c.find(x=>goods(x).length)||w;
      this.accept(1,w)};go()}
  accept(p,w){this.used.add(w);this.word=w;this.emit({e:'said',p,w});if(nexts(w,this.used).length)return this.turn(this.next(p));
    // 치킨·구름처럼 이을 낱말이 없는 말도 받아 준다. 대신 새 낱말을 내서 다음 사람이 이어 간다
    this.clr();this.tid++;this.p=-1;this.emit({e:'stuck',p,heads:heads(w[w.length-1])});
    this.after(1700,()=>{const n=this.seed();this.used.add(n);this.word=n;this.emit({e:'fresh',p:this.next(p),word:n});this.after(1100,()=>this.turn(this.next(p)))})}
  async chainIn(p,w){if(p!==this.p)return;const id=this.tid;
    if(!isHangul(w))return this.bad(p,w,'한글 낱말만 쓸 수 있어요');if(w.length<2)return this.bad(p,w,'두 글자 이상이어야 해요');
    if(!linked(this.word,w))return this.bad(p,w,`'${heads(this.word[this.word.length-1]).join("' 또는 '")}'(으)로 시작해야 해요`);
    if(this.used.has(w))return this.bad(p,w,'이미 나온 낱말이에요');
    if(known(w))return this.accept(p,w); // 사전에 있으면 그 자리에서 인정
    // 없는 말만 인터넷에 묻는다. 그동안 다른 답을 또 낼 수 있고, 시간이 끝나도 답이 올 때까지 기다려 준다
    this.busy[p]++;this.emit({e:'chk',p,w});let v;try{v=await checkWord(w)}finally{this.busy[p]--}
    if(this.over||this.tid!==id)return;
    if(v===1)return this.accept(p,w);
    this.bad(p,w,v===0?'사전에 없는 낱말이에요':'앱 사전에 없고 인터넷 확인도 안 돼요');if(this.late&&!this.busy[p])this.lose(p)}
  lose(p){this.clr();this.tid++;this.p=-1;if(this.hp){if(--this.score[p]<1){this.on[p]=false;this.dead.push(p)}}else this.score[1-p]++;const fin=this.hp?this.on.filter(x=>x).length<2:Math.max(...this.score)>=2,ex=nexts(this.word,this.used).filter(x=>CLUE.has(x)),ot=goods(this.word,this.used);
    this.emit({e:'rend',lose:p,score:this.score,ex:shuffle(ex.length?ex:ot).slice(0,2),...(fin?{rank:this.settle()}:{})});
    this.after(3500,()=>fin?this.finish():this.chain())}

  /* 십자말: 퍼즐 3개, 먼저 맞힌 사람이 점수. 사람이 많으면 판도 커진다 */
  cross(){this.clr();this.pi=(this.pi||0)+1;this.avoid=this.avoid||new Set();const z=this.z=makeCross(this.avoid,this.n);z.words.forEach(o=>this.avoid.add(o.w));this.done=z.words.map(()=>-1);
    this.limit=(this.easy?200000:150000)*(this.n>2?1.2:1);
    this.emit({e:'puz',i:this.pi,W:z.W,H:z.H,score:this.score,time:this.limit,words:z.words.map(o=>({x:o.x,y:o.y,d:o.d,n:o.n,len:o.w.length,clue:o.clue,h:hs(o.w),cho:this.easy?cho(o.w):''}))});
    this.after(this.limit+200,()=>this.crossEnd());if(this.bot)this.botCross()}
  botCross(){this.after(this.easy?4500+rnd(4500):3000+rnd(3500),()=>{const l=this.done.map((d,i)=>d<0?i:-1).filter(i=>i>=0);if(!l.length)return;
      if(Math.random()>(this.easy?.4:.6)){this.bad(1,this.slip(x=>this.z.words.some(o=>o.w===x)),'땡!');return this.botCross()}
      // 이미 글자가 드러난 낱말부터 푸는 편
      const z=this.z.words,open=new Set();z.forEach((o,i)=>{if(this.done[i]>=0)for(let k=0;k<o.w.length;k++)open.add((o.x+(o.d?0:k))+','+(o.y+(o.d?k:0)))});
      const near=l.filter(i=>[...z[i].w].some((_,k)=>open.has((z[i].x+(z[i].d?0:k))+','+(z[i].y+(z[i].d?k:0)))));
      this.solve(1,pick(near.length?near:l));if(this.done.some(d=>d<0))this.botCross()})}
  crossIn(p,w,m){if(!this.z||this.resting)return;let i=this.done[m.i]===-1&&this.z.words[m.i].w===w?m.i:this.z.words.findIndex((o,k)=>o.w===w&&this.done[k]<0);
    if(i<0)return this.done[m.i]>=0?this.bad(p,w,'이미 맞힌 칸이에요'):this.bad(p,w,'땡! 다시 해 보세요');this.solve(p,i)}
  solve(p,i){this.done[i]=p;this.score[p]+=10;this.emit({e:'ok',p,i,w:this.z.words[i].w,score:this.score});if(this.done.every(d=>d>=0))this.crossEnd()}
  crossEnd(){this.clr();this.resting=true;this.emit({e:'pend',i:this.pi,score:this.score,words:this.z.words.map(o=>o.w),...(this.pi>=3?{rank:this.settle()}:{})});
    this.after(3700,()=>{this.resting=false;this.pi>=3?this.finish():this.cross()})}

  /* 초성게임: 제한 시간 동안 같은 초성의 낱말을 더 많이 쓰기. 먼저 쓴 사람만 점수 */
  chosung(){this.used=new Set();this.live=false;
    const min=this.easy?22:12,l=Object.keys(BYCHO).filter(c=>c.length===2&&BYCHO[c].filter(x=>GOOD.has(x)).length>=min);this.c=pick(l);this.left=shuffle(BYCHO[this.c].filter(x=>GOOD.has(x)));
    this.emit({e:'cready',cho:this.c,secs:this.secs});
    this.after(3000,()=>{this.live=true;this.emit({e:'cgo',time:this.secs*1000});this.after(this.secs*1000+(this.bot?100:900),()=>this.choEnd());
      if(this.easy)this.after(5000,()=>this.choHint());if(this.bot)this.botCho()})}
  choHint(){const l=this.left.filter(x=>!this.used.has(x)),w=l.find(x=>CLUE.has(x))||l.find(x=>meaningNow(x))||l[0];if(!w)return;
    this.hinted=w;this.emit({e:'clue',head:w[0]+cho(w.slice(1)),text:meaningNow(w)});this.after(this.secs<30?5000:10000,()=>{this.left=this.left.filter(x=>x!==w);this.choHint()})}
  botCho(){this.after(this.easy?1900+rnd(2200):1300+rnd(1600),()=>{const l=this.left.filter(x=>!this.used.has(x)),k=l.filter(x=>CLUE.has(x));
      if(!l.length||Math.random()>(this.easy?.4:.5))this.bad(1,this.slip(x=>cho(x)===this.c),'땡!');else this.choOk(1,pick(this.easy&&k.length?k:l));this.botCho()})}
  choOk(p,w){this.used.add(w);this.score[p]++;this.emit({e:'cok',p,w,score:this.score});if(w===this.hinted)this.emit({e:'clue',head:'',text:''})}
  async chosungIn(p,w){if(!this.live)return;
    if(cho(w)!==this.c)return this.bad(p,w,'초성이 달라요');if(!isHangul(w))return this.bad(p,w,'초성 말고 낱말을 써 주세요');
    if(this.used.has(w))return this.bad(p,w,'이미 나온 낱말이라 점수가 없어요');
    if(known(w))return this.choOk(p,w);
    this.emit({e:'chk',p,w});const v=await checkWord(w);if(this.over||!this.live)return;
    if(this.used.has(w))return this.bad(p,w,'상대가 먼저 썼어요');
    v===1?this.choOk(p,w):this.bad(p,w,v?'앱 사전에 없고 인터넷 확인도 안 돼요':'사전에 없는 낱말이에요')}
  choEnd(){this.live=false;this.clr();const l=BYCHO[this.c].filter(x=>!this.used.has(x)&&GOOD.has(x));this.emit({e:'cend',score:this.score,rank:this.settle(),ex:shuffle(l.filter(x=>CLUE.has(x))).concat(shuffle(l)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)});this.after(3700,()=>this.finish())}

  /* 신조어 퀴즈: 10문제. 먼저 맞힌 사람이 10점, 틀리면 그 문제는 더 고를 수 없다 */
  slang(){const seen=Engine.seen=(Engine.seen||[]).slice(-120),f=o=>shuffle(SLANG.filter(x=>x.o===o&&!seen.includes(x.w)));
    this.qs=shuffle([...f(false).slice(0,6),...f(true).slice(0,4)]);seen.push(...this.qs.map(x=>x.w));this.qi=0;this.emit({e:'qready'});this.after(1700,()=>this.ask())}
  /* 고사성어: 뒤 두 글자 잇기 5, 뜻 보고 성어 3, 성어 보고 뜻 2. 초급은 쉬운 말만 나온다 */
  idiom(){const seen=Engine.seenI=(Engine.seenI||[]).slice(-100);this.pool=IDIOMS.filter(x=>!this.easy||x.t==='e');
    this.qs=shuffle(this.pool.filter(x=>!seen.includes(x.w))).slice(0,10);seen.push(...this.qs.map(x=>x.w));this.kinds=shuffle([2,2,2,2,2,1,1,1,0,0]);this.qi=0;this.emit({e:'qready'});this.after(1700,()=>this.ask())}
  idiomQ(s){let k=this.kinds[this.qi-1];if(k<2&&[...s.w].filter(c=>s.m.includes(c)).length>1)k=2;
    const far=shuffle(this.pool.filter(x=>x!==s&&(!s.g||x.g!==s.g))),a=s.w.slice(0,2),b=s.w.slice(2);
    // 가짜 뒷말을 붙였을 때 진짜 있는 말이 되면 안 된다
    if(k===2)return{k,q:a+'○○',o:[b,...[...new Set(far.map(x=>x.w.slice(2)))].filter(e=>e!==b&&!IDIOM_ALSO.has(a+e)&&!known(a+e)).slice(0,3)]};
    return{k,q:k?s.m:s.w,o:[s,...far.slice(0,3)].map(x=>k?x.w:x.m)}}
  slangQ(s){const two=x=>new Set([...x].slice(1).map((c,i)=>x[i]+c)),A=two(s.m);
    // 뜻에 글자가 그대로 들어 있으면(생파=생일 파티) 답이 뻔하므로 낱말을 보여 주고 뜻을 고르게 한다
    const plain=[...s.w].filter(c=>s.m.includes(c)).length*2>=s.w.length,k=plain?0:rnd(2);
    const far=shuffle(SLANG.filter(x=>x!==s&&[...two(x.m)].filter(b=>A.has(b)).length<2)),near=far.filter(x=>x.w.length===s.w.length);
    const o=k?[s.w,...[...near,...far].filter((x,i,l)=>l.indexOf(x)===i).slice(0,3).map(x=>x.w)]:[s.m,...s.f,far[0].m];return{k,o,q:k?s.m:s.w}}
  ask(){const s=this.q=this.qs[this.qi++],{k,o,q}=this.mode==='idiom'?this.idiomQ(s):this.slangQ(s),opts=shuffle(o);
    this.a=opts.indexOf(o[0]);this.cutK=-1;this.open=this.on.map(()=>true);this.live=true;this.limit=this.easy?15000:10000;
    this.emit({e:'q',i:this.qi,n:this.qs.length,kind:k,q,opts,a:this.a,old:!!s.o,time:this.limit,score:this.score});
    this.after(this.limit+(this.bot?150:900),()=>this.qEnd(-1));
    if(this.easy)this.after(this.limit*.45,()=>{if(!this.live)return;const l=[0,1,2,3].filter(i=>i!==this.a&&!this.took.includes(i));if(l.length>1){this.cutK=pick(l);this.emit({e:'cut',k:this.cutK})}});
    this.took=[];if(this.bot)this.after(this.easy?4500+rnd(6000):2800+rnd(4200),()=>this.botPick())}
  botPick(){if(this.live&&this.open[1])this.hit(1,Math.random()<(this.easy?.5:.7)?this.a:pick([0,1,2,3].filter(i=>i!==this.a&&i!==this.cutK&&!this.took.includes(i))))}
  slangIn(p,k){if(this.live&&this.open[p]&&[0,1,2,3].includes(k)&&k!==this.cutK)this.hit(p,k)}
  hit(p,k){this.open[p]=false;this.took.push(k);const ok=k===this.a;if(ok)this.score[p]+=10;this.emit({e:'pick',p,k,ok,score:this.score});
    if(ok||!this.open.some((o,i)=>o&&this.on[i]))this.qEnd(ok?p:-1);else if(this.bot&&p===0)this.after(700,()=>this.botPick())}
  qEnd(w){if(!this.live)return;this.live=false;this.clr();this.emit({e:'qend',w,a:this.a,i:this.qi,n:this.qs.length,word:this.q.w,han:this.q.h||'',mean:this.q.m,score:this.score,...(this.qi>=this.qs.length?{rank:this.settle()}:{})});
    this.after(w<0?3000:2400,()=>this.qi>=this.qs.length?this.finish():this.ask())}
}
