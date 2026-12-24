// 한글 도구, 사전, 십자말 생성기
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const isHangul=s=>/^[가-힣]+$/.test(s);
const cho=s=>[...s].map(c=>{const n=c.charCodeAt(0)-0xAC00;return n<0||n>11171?c:CHO[Math.floor(n/588)]}).join('');
const quiz=m=>m==='slang'||m==='idiom'; // 보기 네 개 중에 고르는 게임
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
// 두음법칙: 이 글자로 끝났을 때 이어 쓸 수 있는 첫 글자들
function heads(c){
  const n=c.charCodeAt(0)-0xAC00,ini=Math.floor(n/588),v=Math.floor(n%588/28),t=n%28,out=[c];
  const mk=i=>String.fromCharCode(0xAC00+i*588+v*28+t), y=[2,3,6,7,12,17,20].includes(v); // ㅑㅒㅕㅖㅛㅠㅣ
  if(ini===5) out.push(mk(y?11:2)); else if(ini===2&&y) out.push(mk(11));
  return out;
}
const CLUE=new Map(CLUES), GOOD=new Set([...CLUE.keys(),...PLAIN]), DICT=new Set([...GOOD,...ALSO]);
const BYHEAD={},BYCHO={};
for(const w of DICT){(BYHEAD[w[0]]=BYHEAD[w[0]]||[]).push(w);const c=cho(w);(BYCHO[c]=BYCHO[c]||[]).push(w)}
const nexts=(w,used)=>heads(w[w.length-1]).flatMap(h=>BYHEAD[h]||[]).filter(x=>!used||!used.has(x));
const goods=(w,used)=>nexts(w,used).filter(x=>GOOD.has(x));
// 사이트를 거치지 않고 바로 판정할 수 있는 낱말(앱 사전 + 위키낱말사전 명사 목록)
const NOUN=new Set(typeof NOUNS!=='undefined'?NOUNS:[]),known=w=>DICT.has(w)||NOUN.has(w);
const hs=w=>{let h=7;for(const c of w)h=h*31+c.charCodeAt(0)|0;return h};
const linked=(prev,w)=>heads(prev[prev.length-1]).includes(w[0]);
// 온라인 사전(위키낱말사전, 없으면 위키백과) 확인. 1=명사, 0=없음, -1=확인 불가
const ONLINE={cache:new Map(),
  async get(q,site='wiktionary',ms=3500){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
    try{const r=await fetch(`https://ko.${site}.org/w/api.php?`+new URLSearchParams({action:'query',format:'json',origin:'*',prop:'categories',cllimit:'max',...q}),{signal:c.signal});
      if(!r.ok) throw 0;return Object.values(((await r.json()).query||{}).pages||{})}finally{clearTimeout(t)}},
  noun:p=>(p.categories||[]).some(c=>/명사/.test(c.title)),
  // 두 곳을 동시에 묻고 1.5초 안에 끝낸다. 치는 동안 미리 물어 두면(warm) 확인을 누를 때 답이 와 있다
  word(w){if(this.cache.has(w))return this.cache.get(w);
    const q=[this.get({titles:w,redirects:'1'},'wikipedia',1500).then(l=>l.some(p=>!('missing' in p)&&!(p.categories||[]).some(c=>/출생|사망|살아있는|음반|노래|싱글|텔레비전|방송|영화|웹툰|등장인물|기업|동음이의/.test(c.title))))];q.push(this.get({titles:w},'wiktionary',1500).then(l=>l.some(this.noun)));
    const p=new Promise(r=>{let n=0,bad=0;const end=()=>{if(++n===q.length)r(bad?-1:0)};q.forEach(x=>x.then(v=>v?r(1):end(),()=>{bad++;end()}))});
    this.cache.set(w,p);p.then(v=>{if(v<0)this.cache.delete(w)});return p},
  // 이 낱말 뒤에 이을 수 있는 온라인 낱말들. 확인 불가면 null
  async nexts(w){try{const out=[];for(const h of heads(w[w.length-1])){const p=await this.get({generator:'allpages',gapprefix:h,gaplimit:'50'});
      out.push(...p.filter(x=>x.title.length>1&&x.title.length<6&&isHangul(x.title)&&this.noun(x)).map(x=>x.title))}return out}catch(e){return null}}};
// 낱말 뜻: 직접 쓴 풀이 → 앱에 담은 사전 → 온라인 사전
const cleanWiki=s=>s.replace(/<ref[\s\S]*?(<\/ref>|\/>)|<[^>]+>/g,'').replace(/\{\{[^{}]*\}\}/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'{2,}/g,'').replace(/\s+/g,' ').replace(/^[ :*#.]+|[ :*#.]+$/g,'');
const cut=s=>s.length>80?s.slice(0,78).replace(/ [^ ]*$/,'')+'…':s;
const meanCache=new Map();
function meaningNow(w){return CLUE.get(w)||(typeof MEANS!=='undefined'&&Object.hasOwn(MEANS,w)&&MEANS[w])||meanCache.get(w)||''}
async function meaning(w){const m=meaningNow(w);if(m||meanCache.has(w))return m;let out='';
  try{const p=(await ONLINE.get({prop:'revisions',rvprop:'content',rvslots:'main',titles:w}))[0];let t=p&&p.revisions?p.revisions[0].slots.main['*']:'';
    const k=t.search(/===+\s*명사/);if(k>=0)t=t.slice(k);
    for(const l of t.split('\n')){const x=/^#(?![:*#])\s*(.+)/.exec(l)||/^\*\s*'''[\d\-. ]+'''\s*(.+)/.exec(l);if(x){const c=cleanWiki(x[1]);if((c.match(/[가-힣]/g)||[]).length>=3){out=cut(c);break}}}
    if(!out){const q=(await ONLINE.get({prop:'extracts',exintro:'1',explaintext:'1',exsentences:'1',redirects:'1',titles:w},'wikipedia'))[0];if(q&&q.extract)out=cut(q.extract.replace(/\([^)]*\)/g,'').replace(/\s+/g,' ').trim())}
    meanCache.set(w,out)}catch(e){}return out}
async function checkWord(w){return known(w)?1:ONLINE.word(w)}

// 십자말 만들기: {W,H,words:[{w,clue,x,y,d,n}]}  d 0=가로 1=세로
const XPOOL=CLUES.filter(([w])=>w.length>=2&&w.length<=5);
const XBY={};XPOOL.forEach(([w])=>new Set(w).forEach(c=>(XBY[c]=XBY[c]||[]).push(w)));
function tryCross(S,T,target,avoid){
  const g={},K=(x,y)=>x+','+y,ws=[],used=new Set();let x0=0,x1=0,y0=0,y1=0;
  const fits=(w,x,y,d)=>{const L=w.length,dx=d?0:1,dy=d?1:0;let hit=0;
    const nx0=Math.min(x0,x),nx1=Math.max(x1,x+dx*(L-1)),ny0=Math.min(y0,y),ny1=Math.max(y1,y+dy*(L-1));
    if(nx1-nx0>=S||ny1-ny0>=T||g[K(x-dx,y-dy)]||g[K(x+dx*L,y+dy*L)])return 0;
    for(let i=0;i<L;i++){const X=x+dx*i,Y=y+dy*i,c=g[K(X,Y)];
      if(c){if(c.c!==w[i]||c.d[d])return 0;hit++}
      else if(g[K(X+dy,Y+dx)]||g[K(X-dy,Y-dx)])return 0}
    return hit};
  const put=(w,x,y,d)=>{for(let i=0;i<w.length;i++){const X=x+(d?0:i),Y=y+(d?i:0),k=K(X,Y);(g[k]=g[k]||{c:w[i],d:[0,0],x:X,y:Y}).d[d]=1;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}ws.push({w,x,y,d});used.add(w)};
  const f=pick(XPOOL.filter(([w])=>w.length>=3&&!avoid.has(w)))[0];put(f,0,0,rnd(2));
  for(let t=0;t<target*7&&ws.length<target;t++){
    const c=pick(Object.values(g));if(c.d[0]&&c.d[1])continue;const d=c.d[0]?1:0;
    for(const w of shuffle(XBY[c.c]||[]).slice(0,14)){if(used.has(w)||avoid.has(w))continue;let ok=0;
      for(let i=0;i<w.length&&!ok;i++)if(w[i]===c.c&&fits(w,c.x-(d?0:i),c.y-(d?i:0),d)){put(w,c.x-(d?0:i),c.y-(d?i:0),d);ok=1}
      if(ok)break}}
  return {W:x1-x0+1,H:y1-y0+1,words:ws.map(o=>({...o,x:o.x-x0,y:o.y-y0,clue:CLUE.get(o.w)}))};
}
// 사람 수에 맞춘 판 크기: 가로 칸, 세로 칸, 낱말 수
const XSIZE={2:[8,8,9],3:[10,9,14],4:[11,10,18]};
function makeCross(avoid=new Set(),men=2){const [S,T,target]=XSIZE[men]||XSIZE[2];
  // 여러 판을 만들어 낱말이 많고 긴 낱말이 섞인 판을 고른다
  let best=null,bs=-1;for(let i=0;i<60;i++){const p=tryCross(S,T,target,avoid),L=p.words.map(o=>o.w.length),v=p.words.length*10+L.filter(n=>n>2).length*3-Math.abs(p.W-p.H);if(v>bs){bs=v;best=p}}
  best.words.sort((a,b)=>a.y-b.y||a.x-b.x||a.d-b.d);let n=0,last='';
  best.words.forEach(o=>{const k=o.x+','+o.y;if(k!==last)n++;last=k;o.n=n});return best;
}
