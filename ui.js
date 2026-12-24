const app=document.getElementById('app'),$=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S=Object.assign({nick:'',level:'easy',tab:'solo',mode:'chain',secs:60,pub:false,song:'auto',music:true,sfx:true},(()=>{try{return JSON.parse(localStorage.mw||'{}')}catch(e){return{}}})());
const save=()=>{try{localStorage.mw=JSON.stringify(S)}catch(e){}Snd.music=S.music;Snd.sfx=S.sfx};save();
const G={chain:{t:'끝말잇기',s:'15초부터 점점 줄어드는 시간'},cross:{t:'십자말',s:'같은 퍼즐을 누가 먼저 푸나'},chosung:{t:'초성게임',s:'같은 초성 낱말을 더 많이 쓰기'},slang:{t:'신조어 퀴즈',s:'요즘 말, 옛날 유행어 뜻 맞히기'},idiom:{t:'고사성어',s:'유비○○? 뒷말과 뜻 맞히기'}};
const IC={chain:'<i>기</i><i>차</i><i class="x"></i><i>표</i>',cross:'<i>가</i><i>로</i><i>세</i><i class="x"></i>',chosung:'<i>ㅅ</i><i>ㄱ</i><i>ㄴ</i><i>ㅁ</i>',slang:'<i>갓</i><i>생</i><i>욜</i><i>로</i>',idiom:'<i>유</i><i>비</i><i>무</i><i>환</i>'};
const I={music:'<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',sfx:'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
// 게임 노래: 게임을 시작할 때와 한 판(퍼즐)이 끝날 때마다 새 곡. 자동이면 최근 3곡은 피한다
let recent=[],menuId=pick(MENU);
function track(){Snd.stop();menuId=pick(MENU.filter(x=>x!==menuId));view.stage=0;const id=S.song==='auto'?pick(AUTO[view.mode].filter(x=>!recent.includes(x))):S.song;Snd.start(id);recent=[...recent,id].slice(-6)}
let room=null,eng=null,me=0,names=['나','컴퓨터'],duel=false,scr='home',P=[],lob={mode:S.mode,level:S.level,secs:S.secs},view=null,list=null,clock=null,ready=false,draft='';
let tt;function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
// 웹 버전을 올린 주소. 넣으면 안드로이드 초대 글에도 링크가 들어간다
const WEB='https://reykim9012.github.io/mallang/';
const vib=n=>{try{window.Android?Android.vib(n):navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let lob0={};
const awake=b=>{try{window.Android?Android.awake(b):window.webAwake&&webAwake(b)}catch(e){}};
const nick=()=>(S.nick||'').trim().slice(0,8)||'친구';
const card=(m,extra='',dis='')=>`<button class="card c-${m} ${extra}" data-g="${m}" ${dis}><span class="ic">${IC[m]}</span><span><b>${G[m].t}</b><small>${G[m].s}</small></span></button>`;
const levels=(l,dis='')=>`<div class="seg" role="group" aria-label="난이도"><button data-l="easy" class="${l==='easy'?'on':''}" ${dis}>초급</button><button data-l="mid" class="${l==='mid'?'on':''}" ${dis}>중급</button></div><p class="note">${l==='easy'?'힌트가 보여요.':'힌트 없이 겨루고, 컴퓨터도 더 강해요.'}</p>`;

/* 온라인 전적 */
const REC=()=>{const r=S.rec=S.rec||{};r.all=r.all||[0,0,0];r.by=r.by||{};r.vs=r.vs||{};return r};
const rate=([w,l])=>w+l?Math.round(w/(w+l)*100):0;
// k: 0 승, 1 패, 2 무. 셋 이상이면 상대별 전적은 등수로 따로 가린다
function record(k){const r=REC(),b=r.by[view.mode]=r.by[view.mode]||[0,0,0],k2=view.rk;r.all[k]++;b[k]++;view.live=false;
  names.forEach((nm,p)=>{if(p===me)return;const n='@'+nm,v=r.vs[n]=r.vs[n]||{r:[0,0,0]};v.r[k2?(k2[me]<k2[p]?0:k2[me]>k2[p]?1:2):k]++;v.t=Date.now()});
  const old=Object.keys(r.vs).sort((a,b)=>r.vs[b].t-r.vs[a].t).slice(30);old.forEach(x=>delete r.vs[x]);save();
  if(room){if(room.host){if(P[0])P[0].r=myRec()}else room.send({rec:myRec()});room.links.forEach(l=>{const q=who(l.id);if(!(l.v>=4)&&k<2&&q&&q.r)q.r[1-k]++});tellP()}}
const wl=r=>`${r[0]}승 ${r[1]}패${r[2]?` ${r[2]}무`:''}`;
const myLv=()=>lvOf(S.xp).l,myRec=()=>[...REC().all.slice(0,2),myLv()];
// 레벨이 생기기 전의 온라인 전적도 경험치로 쳐 준다
if(!Number.isFinite(S.xp)){const [w,l,t]=REC().all;S.xp=w*55+l*20+t*30;save()}
let lvs=[];
const lvBar=v=>`<i class="xb"><i style="transform:scaleX(${v.max?1:v.x/v.n})"></i></i>`;
const lvCard=()=>{const v=lvOf(S.xp);return `<button class="rec lvl" id="lvl">${badge(v.l,'big')}<span><b>Lv.${v.l} ${rankName(v.l)}</b>${lvBar(v)}<small>${emblem(v.l)} · ${v.max?'최고 레벨이에요!':`${v.n-v.x}점 남음`}</small></span></button>`};
function earn(k){const m=view.mode,s=view.score[me]||0,rk=view.rk,n=names.length,good=m==='chain'?view.said||0:m==='chosung'?s:s/10,p=xpFor({solo:!duel,mid:view.level==='mid',short:m==='chosung'&&lob0.secs<60,k,n,beat:rk?rk.filter((x,i)=>i!==me&&x>rk[me]).length:k===0?n-1:0,good,per:{chain:2,cross:2,chosung:1}[m]||3}),a=lvOf(S.xp);S.xp+=p;save();const b=lvOf(S.xp);return{p,b,up:b.l>a.l,rank:rankName(b.l)!==rankName(a.l),kind:kindOf(b.l)!==kindOf(a.l)}}
function rankPage(){stopList();scr='rank';const now=myLv(),cur=Math.floor((now-1)/6);
  app.innerHTML=`<div class="scroll enter"><div class="top"><h2>내 작위</h2><button class="ib" id="out" aria-label="닫기">${I.x}</button></div>${lvCard()}<p class="lab">작위 올라가는 순서</p>${RANKS.map((t,i)=>`<div class="rk ${i===cur?'on':i>cur?'yet':''}">${badge(i*6+1)}${badge(i*6+4)}<span><b>${t}</b><small>Lv.${i*6+1}~${i*6+6} · ${HUES[hueOf(i*6+1)][0]}, ${HUES[hueOf(i*6+4)][0]} ${KINDS[kindOf(i*6+1)]}</small></span>${i===cur?'<em>지금</em>':''}</div>`).join('')}<p class="lab">점수 받는 법</p><table><tr><td>친구와 대결에서 이기면</td><td>+55</td></tr><tr><td>친구와 대결에서 지면</td><td>+20</td></tr><tr><td>넷이서 1등</td><td>+85</td></tr><tr><td>컴퓨터를 이기면 (초급 / 중급)</td><td>+20 / +35</td></tr><tr><td>컴퓨터에게 지면</td><td>+8</td></tr><tr><td>맞힌 만큼 더 받기</td><td>최대 +30</td></tr></table><p class="note">져도 점수는 줄지 않아요. 도중에 나가면 받을 수 없어요. 레벨은 이 기기에만 저장돼요.</p></div>`;$('#out').onclick=home;$('#lvl').onclick=()=>$('.rk.on').scrollIntoView({block:'center',behavior:'smooth'})}
const recCard=()=>{const a=REC().all,n=a[0]+a[1]+a[2],p=rate(a);return `<button class="rec" id="rec"><span class="ring" style="background-image:conic-gradient(var(--sky2) ${p}%,var(--pink) 0)"><span>${n?p+'%':'–'}</span></span><span><b>${n?wl(a):'아직 전적이 없어요'}</b><small>${n?'내 온라인 승률 · 자세히 보기':'친구와 대결하면 승률이 기록돼요'}</small></span></button>`};
function recPage(){stopList();scr='rec';const r=REC(),row=(n,v)=>`<tr><td>${esc(n)}</td><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td>${v[0]+v[1]?rate(v)+'%':'–'}</td></tr>`,hd=t=>`<tr><th>${t}</th><th>승</th><th>패</th><th>무</th><th>승률</th></tr>`,vs=Object.entries(r.vs).sort((a,b)=>b[1].t-a[1].t);
  app.innerHTML=`<div class="scroll enter"><div class="top"><h2>온라인 전적</h2><button class="ib" id="out" aria-label="닫기">${I.x}</button></div>${recCard()}<p class="lab">게임별</p><table>${hd('게임')}${Object.keys(G).map(m=>row(G[m].t,r.by[m]||[0,0,0])).join('')}</table><p class="lab">상대별</p>${vs.length?`<table>${hd('상대')}${vs.map(([n,v])=>row(n.slice(1),v.r)).join('')}</table>`:'<div class="empty">'+face(1)+'첫 대결 상대를 기다리고 있어요</div>'}<p class="note">전적은 이 기기에만 저장돼요. 대결 중에 나가면 패배로 기록됩니다.</p></div>`;$('#out').onclick=home}
/* 노래 고르기 */
let prev='',fast=false;
function musicPage(){const fresh=scr!=='music';scr='music';stopList();if(fresh){prev=Snd.menu?Snd.song.id:'';fast=false}const row=(id,n,d,i)=>`<div class="song g${i} ${S.song===id?'on':''}"><button class="pk" data-id="${id}" aria-pressed="${S.song===id}"><span class="eq ${prev===id?'run':''}"><i></i><i></i><i></i></span><span><b>${n}</b><small>${d}</small></span></button>${id==='auto'?'':`<button class="pv" data-pv="${id}">${prev===id?'멈춤':'듣기'}</button>`}</div>`;
  const y=fresh?0:$('.scroll').scrollTop;
  app.innerHTML=`<div class="scroll ${fresh?'enter':''}"><div class="top"><h2>노래 고르기</h2><button class="ib" id="out" aria-label="닫기">${I.x}</button></div><div class="seg" role="group" aria-label="음악"><button data-m="1" class="${S.music?'on':''}">음악 켜기</button><button data-m="0" class="${S.music?'':'on'}">음악 끄기</button></div><p class="lab">게임에서 나올 노래</p>${row('auto','자동','게임마다, 한 판이 끝날 때마다 곡이 바뀌어요',0)}<p class="lab">통통 튀는 노래</p>${SONGS.filter(s=>!s.classic&&!s.band).map((s,i)=>row(s.id,s.name,s.desc,i%5+1)).join('')}${[['jazz','재즈'],['game','오락실 게임풍'],['old','옛날 신나는 곡']].map(([g,n])=>`<p class="lab">${n}</p>`+SONGS.filter(s=>s.g===g).map((s,i)=>row(s.id,s.name,(s.by?s.by+' · ':'')+s.desc,i%5+1)).join('')).join('')}<p class="lab">긴장감 넘치는 클래식</p>${SONGS.filter(s=>s.classic).map((s,i)=>row(s.id,s.name,s.by+' · '+s.desc,i%5+1)).join('')}<button class="btn g" id="fast">${fast?'원래 빠르기로 듣기':'가장 빠를 때로 듣기'}</button></div>`;
  $('.scroll').scrollTop=y;$('#out').onclick=home;$$('[data-m]').forEach(b=>b.onclick=()=>{S.music=b.dataset.m==='1';if(!S.music){Snd.stop();prev=''}save();if(S.music&&!prev){menu();prev=Snd.song.id}musicPage()});
  const hear=id=>{prev=id;Snd.play(id);Snd.tempo=fast?Snd.SPEED[2]:1};
  $$('.pk').forEach(b=>b.onclick=()=>{S.song=b.dataset.id;S.music=true;save();if(S.song==='auto'){Snd.stop();prev=''}else if(prev!==S.song)hear(S.song);musicPage()});
  $$('.pv').forEach(b=>b.onclick=()=>{if(prev===b.dataset.pv){Snd.stop();prev=''}else hear(b.dataset.pv);musicPage()});
  $('#fast').onclick=()=>{fast=!fast;if(prev)Snd.tempo=fast?Snd.SPEED[2]:1;musicPage()}}
function stopList(){if(list){list.close();list=null}}
const roomInfo=()=>({code:room.code,nick:nick(),mode:lob.mode,level:lob.level,w:myRec()[0],l:myRec()[1],p:P.length,lv:myLv()});
function drawRooms(l){const b=$('#rooms');if(!b)return;const h=l.length?l.map(r=>`<button class="rm c-${r.mode}" data-c="${r.code}">${faceB(1,'idle',r.lv)}<span><b>${esc(r.nick)}</b><small>${G[r.mode].t} · ${r.level==='easy'?'초급':'중급'}${r.w+r.l?` · 승률 ${rate([r.w,r.l])}%`:''} · ${r.p}명 있어요</small></span><em>입장</em></button>`).join(''):`<div class="empty">${face(0,list&&list.up?'idle':'think')}${list&&list.up?'지금 열린 공개방이 없어요. 먼저 만들어 보세요!':'공개방을 찾고 있어요'}</div>`;
  if(b._h===h)return;b._h=h;b.innerHTML=h;$$('[data-c]',b).forEach(x=>x.onclick=()=>join(x.dataset.c))}
const secSeg=(v,dis='')=>`<div class="seg" role="group" aria-label="초성게임 시간">${[15,30,60,90,120].map(n=>`<button data-s="${n}" class="${n===v?'on':''}" ${dis}>${n}초</button>`).join('')}</div>`;

// 결과가 이미 정해졌으면(마지막 판 뒤) 그 결과로, 아니면 주어진 값으로 기록한다
const settle=k=>record(view.fin===undefined?k:view.fin);
const rankOf=sc=>sc.map(x=>1+sc.filter(y=>y>x).length); // 옛 버전 방장은 등수를 보내지 않는다
const decide=v=>{const k=view.rk=v.rank||rankOf(v.score);view.fin=k[me]>1?1:k.filter(x=>x===1).length>1?2:0};
function leave(){talk=[];ready=false;draft='';if(list&&list.info)stopList();if(room&&view&&view.live)settle(1);if(room){room.close();room=null}endGame();duel=false;P=[]}
function endGame(){if(eng){eng.stop();eng=null}clearInterval(clock);clock=null;view=null;if(!Snd.menu)Snd.stop();prev='';awake(false);app.classList.remove('rush');$('.warn',document)?.remove()}

// 메인 화면 음악: 고른 노래(자동이면 말랑 산책)를 작게, 화면을 옮겨도 끊기지 않게
function menu(){if(!S.music)return;const id=S.song==='auto'?menuId:S.song;if(Snd.playing&&Snd.menu&&Snd.song.id===id){Snd.tempo=1;return}Snd.play(id,true)}
function home(){leave();const fresh=scr!=='home';scr='home';menu();if(S.tab!=='duel')stopList();
  app.innerHTML=`<div class="scroll ${fresh?'enter':''}"><div class="top"><h1 class="logo" aria-label="말랑낱말"><i>말</i><i>랑</i><i>낱</i><i>말</i></h1><div class="icons"><button class="ib ${S.music?'':'off'}" data-t="music" aria-label="노래 고르기">${I.music}</button><button class="ib ${S.sfx?'':'off'}" data-t="sfx" aria-label="효과음 켜고 끄기" aria-pressed="${S.sfx}">${I.sfx}</button></div></div>
  <div class="seg"><button data-tab="solo" class="${S.tab==='solo'?'on':''}">혼자 하기</button><button data-tab="duel" class="${S.tab==='duel'?'on':''}">친구와 대결</button></div>
  ${lvCard()}${S.tab==='solo'?`<p class="lab">난이도</p>${levels(S.level)}<p class="lab">초성게임 시간</p>${secSeg(S.secs)}<p class="lab">컴퓨터와 겨룰 게임</p>${Object.keys(G).map(m=>card(m)).join('')}<p class="note">낱말 뜻 일부: 위키낱말사전, 위키백과, 우리말샘 (CC BY-SA)</p>`:
  `${recCard()}<p class="lab">내 이름</p><input class="field" id="nick" maxlength="8" placeholder="상대에게 보일 별명" value="${esc(S.nick)}" autocomplete="off">
   <p class="lab">방 만들기</p><div class="seg" role="group" aria-label="방 종류"><button data-p="0" class="${S.pub?'':'on'}">비밀방</button><button data-p="1" class="${S.pub?'on':''}">공개방</button></div><p class="note" style="margin-bottom:10px">${S.pub?'목록에 별명과 승률이 보이고 누구나 들어올 수 있어요.':'방 번호를 아는 친구만 들어올 수 있어요.'}</p><button class="btn" id="mk">방 만들기</button>
   <p class="lab">방 번호로 들어가기</p><form class="row" id="jn"><input class="field" id="code" inputmode="numeric" maxlength="6" placeholder="방 번호 6자리" autocomplete="off"><button class="btn">들어가기</button></form>
   <p class="lab">열려 있는 공개방</p><div id="rooms"></div>`}</div>`;
  if(S.tab==='duel'){if(!list)list=new Lobby(drawRooms);list.draw()}
  $$('[data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='music')return musicPage();S[b.dataset.t]=!S[b.dataset.t];save();home();Snd.fx('good');toast((b.dataset.t==='music'?'음악':'효과음')+(S[b.dataset.t]?' 켬':' 끔'))});
  $$('[data-tab]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;save();home()});
  $$('[data-l]').forEach(b=>b.onclick=()=>{S.level=b.dataset.l;save();home()});
  $$('[data-s]').forEach(b=>b.onclick=()=>{S.secs=+b.dataset.s;save();home()});$$('[data-p]').forEach(b=>b.onclick=()=>{S.pub=b.dataset.p==='1';save();const y=$('.scroll').scrollTop;home();$('.scroll').scrollTop=y});if($('#rec'))$('#rec').onclick=recPage;$('#lvl').onclick=rankPage;
  $$('[data-g]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.g;save();solo()});
  if($('#nick'))$('#nick').oninput=e=>{S.nick=e.target.value;save()};
  if($('#mk'))$('#mk').onclick=()=>host();
  if($('#jn'))$('#jn').onsubmit=e=>{e.preventDefault();const c=$('#code').value.replace(/\D/g,'');if(c.length!==6)return toast('방 번호 6자리를 넣어 주세요');join(c)};
}
function solo(){stopList();duel=false;me=0;names=['나','컴퓨터'];lvs=[myLv(),0];startGame(S.mode,S.level,S.secs)}

/* 초대 대결 */
// 방 채팅: 대결 방과 결과 화면에서 쓴다. 대화는 저장하지 않고 방을 나가면 사라진다
let talk=[],heardAt={};
const QUICK=['누구세요?','안녕!','준비해 주세요!','잠깐만요','잘하시네요!','한 판 더!'];
const line=m=>{const d=document.createElement('p');d.className=m.s?'sys':m.me?'my':'yo k'+(m.c||1);if(m.n){const n=document.createElement('small');n.textContent=m.n;d.append(n)}const b=document.createElement('span');b.textContent=m.t;d.append(b);return d};
function addTalk(m){talk.push(m);if(talk.length>60)talk.shift();const l=$('.chat .log',document);if(l){l.querySelector('.no')?.remove();l.append(line(m));if(l.children.length>60)l.firstChild.remove();l.scrollTop=l.scrollHeight}return !!l}
// 방장은 받은 말을 나머지 친구에게도 전해 준다. 옛 버전에는 이름을 붙여서 보낸다
function hearTalk(t,l,by){t=String(t).replace(/\s+/g,' ').trim().slice(0,60);const id=room.host?l.id:by||l.id,q=who(id),n=Date.now(),h=heardAt[id]=(heardAt[id]||[]).filter(x=>n-x<5000);if(!t||!q||h.length>=8)return;h.push(n);
  if(room.host)room.links.forEach(x=>{if(x!==l)room.chat(x.v>=4?t:`${q.n}: ${t}`,x,l.id)});
  if(S.mute)return;if(addTalk({t,c:hue(id),n:P.length>2?q.n:''}))Snd.fx('pop');else toast(`${q.n}: ${t}`)}
function sayTalk(t){t=t.replace(/\s+/g,' ').trim().slice(0,60);if(!t||!room||!room.key)return;if(room.host)room.links.forEach(l=>room.chat(t,l,room.id));else room.chat(t);addTalk({me:1,t})}
function chatBox(){const d=document.createElement('section');d.className='chat'+(S.mute?' off':'');d.setAttribute('aria-label','채팅');
  if(!room||!room.key){d.innerHTML='<p class="note">'+(P.length>1?'친구가 새 버전으로 바꾸면 여기서 채팅할 수 있어요.':'')+'</p>';return d}
  d.innerHTML=`<div class="ch"><b>채팅</b><button type="button">${S.mute?'채팅 보기':'가리기'}</button></div>${S.mute?'':`<div class="log" role="log"></div><div class="qk">${QUICK.map(q=>`<button type="button">${q}</button>`).join('')}</div><form class="row"><input class="field" maxlength="60" autocomplete="off" enterkeyhint="send" placeholder="한마디 보내기" aria-label="채팅 입력"><button class="btn">보내기</button></form>`}`;
  $('.ch button',d).onclick=()=>{S.mute=!S.mute;save();d.replaceWith(chatBox())};if(S.mute)return d;
  const l=$('.log',d),f=$('form',d),i=$('input',d);if(talk.length)talk.forEach(m=>l.append(line(m)));else l.innerHTML='<p class="no">인사를 건네 보세요!</p>';requestAnimationFrame(()=>l.scrollTop=l.scrollHeight);
  i.value=draft;let sent='',at=0;$$('.qk button',d).forEach(b=>b.onclick=()=>{if(Date.now()-at<400)return;at=Date.now();sent='';sayTalk(b.textContent)});
  f.onsubmit=e=>{e.preventDefault();const t=i.value;if(!t.trim())return;sent=t.trim();at=Date.now();i.value=draft='';sayTalk(t);i.focus()};$('.btn',f).onpointerdown=e=>e.preventDefault();
  i.oninput=()=>{if(i.value&&i.value===sent&&Date.now()-at<120)i.value='';draft=i.value};return d}
addEventListener('resize',()=>{const l=$('.chat .log',document);if(l)l.scrollTop=l.scrollHeight});
const cbs={chat:hearTalk,net(up){const n=$('#net');if(n&&P.length<2)n.textContent=up?(room&&room.host?'친구를 기다리고 있어요. 초대를 보냈으면 이 화면으로 돌아와 주세요':'방을 찾고 있어요'):'인터넷에 연결하고 있어요'},
  slow(){const n=$('#net');if(n&&P.length<2)n.textContent='방장이 앱을 열면 바로 연결돼요. 번호가 맞는지도 확인해 주세요'},
  gone(l){const q=who(l.id);if(q)q.g=true;tellP();warnUI()},back(l){const q=who(l.id);if(q)q.g=false;tellP();warnUI()},
  kicked(){toast('방장이 내보낸 방이에요');home()},
  lost(why,l){const q=who(l.id),n=q?q.n:'친구';if(room.host){P=P.filter(x=>x!==q);const m=why==='left'?`${n}님이 나갔어요`:`${n}님과 연결이 끊어졌어요`;addTalk({s:1,t:m});toast(m);tellP();warnUI();if(eng&&!eng.over&&l.seat)eng.leave(l.seat,why);readyUI();return}
    room=null;const live=why==='left'&&view&&view.live,two=names.length<3,win=live&&two&&view.fin===undefined;let xp=0;if(live&&(two||view.fin!==undefined)){xp=earn(view.fin??0).p;settle(0)}if(view)view.live=false;const m=win?`${n}님이 나가서 내가 이겼어요!`:why==='kick'?'방장이 나를 방에서 내보냈어요':why==='left'?`${two?n+'님이':'방장이'} 나갔어요`:'방장과 연결이 끊어졌어요';home();toast(m+(xp?` (+${xp}점)`:''))}};
/* 방 사람들: P[0]은 방장. {id,n 이름,r [승,패],rd 준비,g 연결 끊김}. 방장이 바뀔 때마다 모두에게 알린다 */
const who=id=>P.find(x=>x.id===id),others=()=>P.filter(x=>room&&x.id!==room.id),hue=id=>Math.max(1,others().findIndex(x=>x.id===id)+1);
const recIn=r=>Array.isArray(r)?[...r.slice(0,2).map(x=>num(x,99999)),num(r[2],MAXL)]:null;
function tellP(){if(room&&room.host)room.send({ps:P.map(x=>({i:x.id,n:x.n,r:x.r,rd:!!x.rd,g:!!x.g}))})}
function warnUI(){$('.warn',document)?.remove();const g=others().filter(x=>x.g);if(!g.length)return;const d=document.createElement('div');d.className='warn';d.textContent=g.length>1?`친구 ${g.length}명의 연결을 기다리고 있어요`:`${g[0].n}님 연결을 기다리고 있어요`;document.body.append(d)}
// 준비: 손님이 모두 '준비'를 눌러야 방장이 시작할 수 있다. 게임을 바꾸거나 한 판이 끝나면 풀린다(lob.n이 달라진다)
const linkOf=x=>room.links.get(x.id),old=()=>!!room&&!room.host&&!(room.link?.v>=2);   // 1.8 이하에는 준비 버튼이 없다
const waits=()=>others().filter(x=>!x.rd&&linkOf(x)?.v>=2);
const lacks=()=>others().find(x=>{const v=linkOf(x)?.v||0;return lob.mode==='idiom'&&v<3||P.length>2&&v<4}); // 고사성어는 2.1부터, 셋 이상은 2.2부터
const canGo=()=>!!room&&room.host&&P.length>1&&!others().some(x=>x.g)&&!lacks()&&!waits().length;
function goText(t){if(P.length<2)return '친구가 들어오면 시작할 수 있어요';if(canGo())return t;const o=lacks(),w=waits();return o?`${o.n}님이 새 버전으로 바꿔야 할 수 있어요`:w.length>1?`${w.length}명이 더 준비하면 시작할 수 있어요`:w.length?`${w[0].n}님이 준비하면 시작할 수 있어요`:'친구 연결을 기다리고 있어요'}
const readyBtn=()=>old()?'<p class="mut">방장이 시작하면 바로 시작돼요</p>':`<button class="btn ${ready?'rdy':''}" id="rdy" aria-pressed="${ready}">${ready?'준비 완료! (누르면 취소)':'준비'}</button>`;
function setReady(r){if(!room||room.host||ready===r)return;ready=r;const q=who(room.id);if(q)q.rd=r;room.send({rd:r,n:lob.n});readyUI()}
function readyUI(){if(scr==='lobby')return lobby();const a=$('.over.res #ag'),b=$('.over.res #rdy');if(a&&duel){a.textContent=goText('한 판 더');a.classList.toggle('w8',!canGo())}if(b){const t=document.createElement('div');t.innerHTML=readyBtn();const n=t.firstChild;b.className=n.className;b.textContent=n.textContent;b.setAttribute('aria-pressed',ready)}}
function bindReady(){const b=$('#rdy');if(b)b.onclick=()=>{Snd.fx('good');setReady(!ready)}}
function gotReady(d,l){const r=!!d.rd&&d.n===lob.n,q=who(l.id);if(!q||r===!!q.rd)return;q.rd=r;tellP();readyUI();if(r){Snd.fx('good');vib(30);const t=`${q.n}님이 준비했어요`;if(!talk.length||talk[talk.length-1].t!==t)addTalk({s:1,t})}}
function kickAsk(id){const q=who(id);if(!q||$('#kask'))return;const d=document.createElement('div');d.className='over';d.id='kask';d.innerHTML=`<h2>${esc(q.n)}님을 내보낼까요?</h2><p class="mut">방은 그대로예요. 다른 친구가 바로 들어올 수 있어요.</p><button class="btn" id="kno">그냥 두기</button><button class="btn g" id="kyes">내보내기</button>`;
  app.append(d);$('#kno').onclick=()=>d.remove();$('#kyes').onclick=()=>{d.remove();if(!room||!who(id))return;room.kick(id);P=P.filter(x=>x.id!==id);const m=`${q.n}님을 내보냈어요`;addTalk({s:1,t:m});tellP();warnUI();lobby();toast(m)}}
// 공개방은 자리가 있고 대기실에 있을 때만 목록에 올린다
function announce(){const on=room&&room.host&&S.pub&&P.length<MAXP&&scr==='lobby';if(!on){if(list&&list.info)stopList();return}if(!list)list=new Lobby(null);const i=roomInfo();if(JSON.stringify(i)!==JSON.stringify(list.info))list.open(i)}
function meet(n){Snd.fx('good');addTalk({s:1,t:`${n}님이 들어왔어요`})}
function host(){leave();stopList();lob={mode:S.mode,level:S.level,secs:S.secs,n:1};me=0;duel=true;heardAt={};const code=String(100000+rnd(900000));
  room=new Room(code,true,nick(),{...cbs,
    can:o=>scr!=='lobby'&&!$('.over.res')?'play':P.length>1&&!(o.v>=4)?'old':'', // 게임 중에는 못 들어온다. 2.1 이하는 둘일 때만
    join(n,r,l){const base=n;for(let i=2;P.some(x=>x.n===n);i++)n=base.slice(0,7)+i;P.push({id:l.id,n,r:recIn(r)});room.send({lobby:lob},l);meet(n);vib(40);tellP();if(scr==='lobby')lobby();else{readyUI();toast(`${n}님이 들어왔어요`)}},
    data(d,l){if(d.in&&eng&&l.seat)eng.input(l.seat,d.in);if('rd' in d)gotReady(d,l);if(d.rec){const q=who(l.id);if(q)q.r=recIn(d.rec);tellP()}}},myRec());
  P=[{id:room.id,n:nick(),r:myRec()}];lobby()}
const okLob=o=>!!o&&Object.hasOwn(G,o.mode)&&['easy','mid'].includes(o.level);
const num=(v,m)=>Math.max(0,Math.min(m,Math.floor(Number(v))||0));
function tidy(v){if(typeof v!=='object'||typeof v.e!=='string')return false;if(v.score!==undefined){if(!Array.isArray(v.score)||v.score.length!==names.length)return false;v.score=v.score.map(x=>num(x,9999))}
  if(v.rank!==undefined){if(!Array.isArray(v.rank)||v.rank.length!==names.length)return false;v.rank=v.rank.map(x=>num(x,4))}
  if(v.e==='puz'){if(!Array.isArray(v.words)||!v.words.length||v.words.length>30)return false;v.W=num(v.W,12);v.H=num(v.H,12);v.words=v.words.map(o=>({x:num(o.x,12),y:num(o.y,12),d:num(o.d,1),n:num(o.n,40),len:num(o.len,9),h:Number(o.h),clue:String(o.clue),cho:String(o.cho||'')}))}
  if(v.e==='q'){if(!Array.isArray(v.opts)||v.opts.length!==4)return false;v.opts=v.opts.map(x=>String(x).slice(0,40));v.q=String(v.q).slice(0,40);v.a=num(v.a,3);v.i=num(v.i,99);v.kind=num(v.kind,2);v.n=num(v.n,99)}
  return true}
// 방장이 보낸 사람 목록으로 바꾸고, 새로 온 사람과 나간 사람을 채팅에 적는다
function gotP(a){if(!Array.isArray(a)||a.length<2||a.length>MAXP)return;const n=a.map(x=>({id:String(x&&x.i),n:String(x&&x.n||'친구').slice(0,9),r:recIn(x&&x.r),rd:!!(x&&x.rd),g:!!(x&&x.g)}));if(!n.some(x=>x.id===room.id))return;
  const was=P;P=n;n.forEach(x=>{if(!was.some(y=>y.id===x.id))meet(x.n)});was.forEach(x=>{if(!n.some(y=>y.id===x.id))addTalk({s:1,t:`${x.n}님이 나갔어요`})});if(scr==='lobby')lobby()}
function join(code){leave();stopList();me=1;duel=true;heardAt={};talk=[];room=new Room(code,false,nick(),{...cbs,join(n,r,l){P=[{id:l.id,n,r:recIn(r)},{id:room.id,n:nick(),r:myRec()}];meet(n);lobby()},
    full(w){toast(w==='play'?'지금 게임 중인 방이에요. 끝나면 들어갈 수 있어요':w==='old'?'새 버전으로 바꾸면 들어갈 수 있어요':'자리가 다 찬 방이에요');home()},none(){toast('방을 찾지 못했어요. 번호와 인터넷 연결을 확인해 주세요');home()},
    data(d){if(d.ps)gotP(d.ps);if(d.lobby){if(!okLob(d.lobby))return;if(ready&&d.lobby.n!==lob.n){ready=false;if(!d.back)toast('방장이 게임을 바꿔서 준비가 풀렸어요')}lob=d.lobby;if(d.back&&scr==='game'){endGame();$('#ask')?.remove();lobby()}else if(scr==='lobby')lobby()}
      if(d.start&&okLob(d.start)){lob=d.start;ready=false;const ok=Array.isArray(d.names)&&d.names.length>1&&d.names.length<=MAXP&&d.me>0&&d.me<d.names.length;me=ok?Math.floor(d.me):1;names=ok?d.names.map(x=>String(x).slice(0,9)):[P[0].n,nick()];lvs=names.map((_,i)=>i===me?myLv():num(Array.isArray(d.lv)?d.lv[i]:i?0:P[0].r&&P[0].r[2],MAXL));startGame(d.start.mode,d.start.level,d.start.secs)}if(d.ev&&tidy(d.ev)&&!echo(d.ev))onEv(d.ev)}},myRec());lobby()}
const RULE={chain:'돌아가며 이어 말해요. 시간을 두 번 놓치면 탈락!',cross:'사람이 많을수록 판이 커져요.',chosung:'가장 많이 쓴 사람이 이겨요.',slang:'가장 먼저 맞힌 사람만 10점!',idiom:'가장 먼저 맞힌 사람만 10점!'};
function lobby(){const w=P.length<2,fresh=scr!=='lobby'||$('#app-peer')?.dataset.n!==String(w);scr='lobby';menu();announce();const h=room.host,dis=h?'':'disabled',pr=r=>r&&r[0]+r[1]?`승률 ${rate(r)}%`:'첫 대결',had=fresh?[]:$$('.who').map(x=>x.dataset.id);
  const setup=`<p class="lab">${h?'게임을 골라 주세요':'방장이 게임을 고르고 있어요'}</p>${Object.keys(G).map(m=>card(m,m===lob.mode?'sel':'dim',dis)).join('')}${P.length>2?`<p class="note rule">${P.length}명이 하면: ${RULE[lob.mode]}</p>`:''}<p class="lab">난이도</p>${levels(lob.level,dis)}${lob.mode==='chosung'?`<p class="lab">제한 시간</p>${secSeg(lob.secs,dis)}`:''}`;
  const slot=x=>{const mine=x.id===room.id,s=x.g?'연결 중…':x.rd?'준비 완료':x===P[0]?'방장':pr(mine?myRec():x.r),c=mine?0:hue(x.id),lv=mine?myLv():x.r&&x.r[2];return `<div class="pl who k${c} ${x.rd?'ok':''}" data-id="${esc(x.id)}">${faceB(c,fresh?'happy':'idle',lv)}<span><b>${esc(x.n)}</b>${lv?`<small class="lv">Lv.${lv} ${rankName(lv)}</small>`:''}<small>${s}</small></span>${h&&!mine?`<button class="kick" data-x="${esc(x.id)}" aria-label="${esc(x.n)}님 내보내기">${I.x}</button>`:''}</div>`};
  const seats=[...P].sort((a,b)=>(b.id===room.id)-(a.id===room.id)).map(slot).join('')+(P.length<MAXP?`<button class="pl who seat" id="inv"><span><b>+ 초대</b><small>${room.code}</small></span></button>`:'');
  // 채팅을 치는 중에 방장이 설정을 바꿔도 입력하던 글이 사라지지 않게, 채팅창은 두고 위쪽만 새로 그린다
  const keep=!fresh&&!w&&$('.scroll.lob')&&$('#app>.chat'),y0=!fresh&&$('.scroll')?$('.scroll').scrollTop:0,html=`<div class="scroll lob ${fresh?'enter':''}"><i id="app-peer" hidden></i><div class="top"><h2>${w&&!h?'방 들어가기':w?(S.pub?'공개방':'비밀방'):`대결 방 ${P.length}/${MAXP}`}</h2><button class="ib" id="out" aria-label="나가기">${I.x}</button></div>
  ${w?`<div class="code">${room.code}</div>${h?`<button class="btn" id="inv">친구 초대하기</button>`:`<div class="empty">${face(0,'think')}<span id="net"></span></div>`}${h?`<p class="note" id="net" style="text-align:center"></p><p class="note" style="text-align:center">나까지 최대 ${MAXP}명이 함께할 수 있어요</p>`+setup:''}`:
  `<div class="vs seats n${Math.min(MAXP,P.length+1)}">${seats}</div>${setup}<div style="height:16px"></div>${h?`<button class="btn ${canGo()?'':'w8'}" id="go">${esc(goText('대결 시작'))}</button>`:`<div id="go">${readyBtn()}</div>`}`}</div>`;
  if(keep)$('.scroll').outerHTML=html;else{app.innerHTML=html;if(!w)app.append(chatBox())}$('.scroll').scrollTop=y0;
  // 새 버전 친구와 채팅 열쇠가 생기면 채팅창을 다시 만든다
  const cb=$('#app>.chat');if(cb&&room.key&&!S.mute&&!$('.log',cb))cb.replaceWith(chatBox());
  $('#app-peer').dataset.n=String(w);if(!w)$$('.who[data-id]').forEach(e=>{if(e.dataset.id!==room.id&&!had.includes(e.dataset.id)){FX.burst(e,2,26,8);const f=$('.face',e);setFace(f,'happy',1800)}});if(fresh&&!w)$$('.who .face').forEach(f=>setTimeout(()=>f.isConnected&&setFace(f,'idle'),1800));
  bindReady();$$('.kick').forEach(b=>b.onclick=()=>kickAsk(b.dataset.x));cbs.net(room.up);$('#out').onclick=home;
  if($('#inv'))$('#inv').onclick=async()=>{const link=WEB||(window.Android?'':location.origin+location.pathname.replace(/index\.html$/,''));const t=`말랑낱말에서 한판 붙자! ${link?'아래 링크를 누르거나, ':''}앱에서 '친구와 대결'을 누르고 방 번호 ${room.code} 를 넣어 줘.${link?'\n'+link+'#'+room.code:''}`;
    if(window.Android)return Android.share(t);try{if(navigator.share)return await navigator.share({text:t});await navigator.clipboard.writeText(t);toast('초대 글을 복사했어요')}catch(e){}};
  if(h){const ch=(k,v)=>{if(lob[k]===v)return;lob[k]=v;lob.n++;P.forEach(x=>x.rd=false);S[k]=v;save();if(!w){room.send({lobby:lob});tellP()}lobby()};
    $$('[data-g]').forEach(b=>b.onclick=()=>ch('mode',b.dataset.g));$$('[data-l]').forEach(b=>b.onclick=()=>ch('level',b.dataset.l));$$('[data-s]').forEach(b=>b.onclick=()=>ch('secs',+b.dataset.s));if($('#go'))$('#go').onclick=begin}}
function begin(){if(!room||!room.host)return;if(!canGo())return toast(goText(''));lob.n++;P.forEach(x=>x.rd=false);names=P.map(x=>x.n);lvs=P.map((x,i)=>i?(x.r&&x.r[2])||0:myLv());me=0;
  P.forEach((x,i)=>{const l=i&&linkOf(x);if(l){l.seat=i;room.send({start:lob,me:i,names,lv:lvs},l)}});startGame(lob.mode,lob.level,lob.secs);announce();tellP()}

/* 게임 화면 */
function startGame(mode,level,secs){endGame();Snd.stop();scr='game';awake(true);const N=names.length,hp=mode==='chain'&&N>2,seat=[me,...names.map((_,i)=>i).filter(i=>i!==me)];
  lob0={secs};view={mode,level,hp,out:{},score:names.map(()=>hp?2:0),hist:[],dl:0,total:1,sel:0,words:null,live:duel,combo:0,stage:0,ah:[]};track();Snd.pops=0;
  app.innerHTML=`<div class="gh"><div class="gt n${N}${hp?' hp':''}"><button class="ib" id="quit" aria-label="그만하기">${I.x}</button>${seat.map(p=>`<div class="sc k${side(p)}" id="s${p}">${N>2?face(side(p)):faceB(side(p),'idle',lvs[p])}<span class="nm">${N>2?badge(lvs[p]):''}${esc(names[p])}</span><b>${pt(hp?2:0)}</b></div>`).join('')}</div><div class="time"><span id="rd"></span><div class="bar"><i></i></div><em id="tm"></em></div></div>
  ${quiz(mode)?'<div class="stage qs"><p class="era"></p><p class="say"></p><div class="qz"></div><p class="mean"></p></div><div class="opts"></div>':mode==='cross'?'<div class="gw"><div class="grid"></div></div><div class="clue"><button id="pv" aria-label="이전 문제">‹</button><p></p><button id="nx" aria-label="다음 문제">›</button></div><div class="list"></div>':
   `<div class="stage">${mode==='chain'?'<div class="hist"></div>':''}<p class="say"></p><div id="tl"></div>${mode==='chain'?'<p class="mean"></p><p class="combo"></p>':''}<p class="hint"></p><p class="why"></p>${mode==='chosung'?`<div class="cols n${N}">${seat.map(p=>`<div id="c${side(p)}"></div>`).join('')}</div>`:''}</div>`}
  ${quiz(mode)?'':`<form class="ans"><input class="field" id="in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="12" placeholder="낱말을 입력하세요" aria-label="답"><button class="btn">확인</button></form>`}`;
  $('#quit').onclick=()=>quitAsk();
  if(!quiz(mode)){const f=$('.ans'),inp=$('#in');let sent='',at=0,pt,pw='';
  f.onsubmit=e=>{e.preventDefault();const w=inp.value.trim();if(!w)return;sent=w;at=Date.now();inp.value='';act({w,i:view.sel});if(mode==='cross')paint();inp.focus()};
  $('.btn',f).onpointerdown=e=>e.preventDefault();
  inp.oninput=()=>{if(inp.value&&inp.value===sent&&Date.now()-at<120)inp.value='';if(mode==='cross')return paint();
    // 다 친 듯하면 확인을 누르기 전에 미리 찾아 둔다
    clearTimeout(pt);const w=inp.value.trim();if(w.length>1&&w!==pw&&isHangul(w)&&!known(w))pt=setTimeout(()=>{pw=w;send({pre:w})},130)};
  if(mode==='cross'){$('#pv').onclick=()=>move(-1);$('#nx').onclick=()=>move(1);[$('#pv'),$('#nx')].forEach(b=>b.onpointerdown=e=>e.preventDefault());}}
  keys();clock=setInterval(tickClock,100);
  if(!guest())eng=new Engine(mode,level,ev=>{const c=JSON.parse(JSON.stringify(ev));if(duel&&room)room.links.forEach(l=>l.seat&&room.send({ev:c},l));onEv(c)},!duel,secs,N)}
const guest=()=>duel&&me>0;
function send(m){if(guest())room&&room.send({in:m});else eng&&eng.input(0,m)}
// 손님 쪽: 심판(방장)의 답을 기다리지 않고 내 화면에서 먼저 판정해 바로 보여 준다
function act(m){if(!guest())return send(m);const v=view&&ahead(m);send(m);if(v){if(v.e!=='chk')view.ah.push(v.e+':'+(v.w??v.k));if(view.ah.length>30)view.ah.shift();onEv(v)}}
function ahead(m){const w=String(m.w||'').normalize('NFC').replace(/\s/g,'').slice(0,12),no=why=>({e:'bad',p:me,w,why}),V=view;
  if(quiz(V.mode))return V.q&&!V.took&&!V.shut?{e:'pick',p:me,k:m.k,ok:m.k===V.q.a}:null;
  if(!w)return null;
  if(V.mode==='chain'){if(V.turn!==me||!V.word)return null;if(!isHangul(w))return no('한글 낱말만 쓸 수 있어요');if(w.length<2)return no('두 글자 이상이어야 해요');
    if(!linked(V.word,w))return no(`'${heads(V.word[V.word.length-1]).join("' 또는 '")}'(으)로 시작해야 해요`);if(V.hist.some(h=>h.w===w))return no('이미 나온 낱말이에요');return known(w)?{e:'said',p:me,w}:{e:'chk',p:me,w}}
  if(V.mode==='chosung'){if(!V.dl||!V.cho)return null;if(cho(w)!==V.cho)return no('초성이 달라요');if(!isHangul(w))return no('초성 말고 낱말을 써 주세요');
    if($$('.cols span').some(x=>x.textContent===w))return no('이미 나온 낱말이라 점수가 없어요');return known(w)?{e:'cok',p:me,w}:{e:'chk',p:me,w}}
  if(V.mode==='cross'&&V.words&&!V.rest&&V.words.every(o=>Number.isFinite(o.h))){const h=hs(w);if(!V.words.some((o,i)=>V.done[i]<0&&o.h===h))return no(V.done[m.i]>=0?'이미 맞힌 칸이에요':'땡! 다시 해 보세요')}
  return null}
// 먼저 보여 준 결과가 심판에게서 다시 오면 넘기고, 심판 판정이 다르면 되돌린다
function echo(v){if(!view||v.p!==me)return false;const A=view.ah,take=k=>{const i=A.indexOf(k);if(i<0)return false;A.splice(i,1);return true};
  if(['bad','said','cok','pick'].includes(v.e)&&take(v.e+':'+(v.w??v.k))){if(v.score)setScore(v.score);return true}
  if(v.e==='bad'){if(take('said:'+v.w)){view.said--;view.hist=view.hist.filter(h=>h.w!==v.w);hist();$('#tl').innerHTML=tiles(view.word,'',true);view.turn=me;view.dl=view.dl0;turnOn(true)}
    else if(take('cok:'+v.w))$$('#c0 span').find(x=>x.textContent===v.w)?.remove()}
  return false}
function quitAsk(){if($('#ask',document))return;const pz=!duel&&eng&&!eng.over;if(pz)freeze();const d=document.createElement('div');d.className='over';d.id='ask';d.innerHTML=(pz?face(0,'idle')+'<h2>잠시 멈췄어요</h2><p class="mut">계속하면 남은 시간부터 이어져요.</p>':face(0,'sad')+'<h2>그만할까요?</h2>')+(view.live&&view.fin===undefined?'<p class="mut">지금 나가면 패배로 기록돼요.</p>':'')+'<button class="btn">계속하기</button><button class="btn g">나가기</button>';app.append(d);const[a,b]=$$('button',d);a.onclick=()=>{d.remove();thaw();keys()};b.onclick=home}
function choose(k){if(!view||view.held||!view.q||view.took||view.shut||$('#ask'))return;const b=$(`.opts [data-k="${k}"]`);if(!b||b.disabled)return;act({k})}
addEventListener('keydown',e=>{if(view&&quiz(view.mode)&&e.key>='1'&&e.key<='4')choose(e.key-1)});
function setTime(ms){view.dl=performance.now()+ms;view.total=ms;view.lastS=0}
function tickClock(){if(!view||view.held)return;const l=Math.max(0,view.dl-performance.now()),r=view.dl?l/view.total:1,s=Math.ceil(l/1000);
  $('.bar i').style.transform=`scaleX(${view.dl?r:1})`;const hot=!!view.dl&&r<.3;$('.time').classList.toggle('hot',hot);app.classList.toggle('rush',hot&&(view.mode!=='chain'||view.turn===me));$('#tm').textContent=view.dl?(s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+'초'):'';
  // 노래는 세 단계로만 빨라진다. 끝말잇기는 차례 제한 시간(15·10·5초대), 나머지는 남은 시간 기준이고 판 안에서는 느려지지 않는다
  if(view.dl)view.stage=Math.max(view.stage,quiz(view.mode)?((view.q?.i||1)<5?0:view.q.i<8?1:2):view.mode==='chain'?(view.total>10000?0:view.total>5000?1:2):r>2/3?0:r>1/3?1:2);Snd.tempo=Snd.SPEED[view.stage];if(view.dl&&s<=5&&s>0&&s!==view.lastS){view.lastS=s;Snd.fx('tick')}}
const pt=v=>view.hp?(v>0?'♥'.repeat(v):'탈락'):v;
const setScore=s=>{s.forEach((v,i)=>{const b=$('#s'+i+' b');if(!b)return;if(v>view.score[i]&&!view.hp){FX.plus(b,'+'+(v-view.score[i]),'p'+side(i));FX.again(b,'bump')}b.textContent=view.out[i]?'나감':pt(v);if(view.hp&&v<1)$('#s'+i).classList.add('out')});view.score=s};
const all=f=>names.forEach((_,p)=>f(p)),rest=(q,f)=>all(p=>p!==q&&f(p));
const mood=(p,m,ms)=>setFace($('#s'+p),m,ms);
function showMean(w){const e=$('.mean');if(!e)return;view.mw=w;const put=t=>{if(view&&view.mw===w){e.textContent=t;FX.again(e,'in')}},m=meaningNow(w);if(m)return put(m);e.textContent='';meaning(w).then(t=>put(t||'뜻을 찾지 못한 낱말이에요'))}
const sj=p=>duel?names[p]+'님이':'컴퓨터가';
const side=p=>p===me?0:Math.min(3,p<me?p+1:p),pal=p=>[0,1,3,4][side(p)]; // 내 것은 하늘색, 상대는 자리 순서대로 분홍·민트·보라
const tiles=(w,c='',last)=>`<div class="tiles ${c} ${w.length>4?'s':''}">${[...w].map((x,i)=>`<i class="${last&&i===w.length-1?'last':''}">${esc(x)}</i>`).join('')}</div>`;
const say=t=>{$('.say').textContent=t},why=t=>{const y=$('.why');if(y)y.textContent=t};
function banner(big,sub,ms){$('.flash')?.remove();const d=document.createElement('div');d.className='over flash';d.innerHTML=`${face(0,'happy')}<div class="big">${esc(big)}</div><p class="say">${esc(sub)}</p>`;app.append(d);setTimeout(()=>d.remove(),ms)}
const turnOn=b=>{$('.ans')?.classList.toggle('no',!b)};
function onEv(v){if(!view||scr!=='game')return;const mine=v.p===me;if(v.score)setScore(v.score);
  ({round(){if(v.i>1)track();view.hist=[{w:v.word,c:''}];view.combo=0;view.turn=-1;hist();view.dl=0;$('#rd').textContent=v.i+'판';$('#tl').innerHTML=tiles(v.word,'',true);$('.hint').textContent='';$('.combo').textContent='';why('');turnOn(false);say('첫 낱말이에요');$$('.sc').forEach(x=>x.classList.remove('act'));all(p=>mood(p,'idle'));banner(v.i+'판',v.first===me?'내가 먼저 시작해요':`${sj(v.first)} 먼저 시작해요`,2000);showMean(v.word);Snd.fx('count')},
    turn(){view.turn=v.p;view.word=v.word;view.ah=[];setTime(v.time);$$('.sc').forEach(x=>x.classList.toggle('act',x.id==='s'+v.p));mood(v.p,'think');rest(v.p,p=>{if(!$('#s'+p+' .m-happy'))mood(p,'idle')});$('.hint').textContent='';why('');turnOn(mine);const h=v.heads.map(x=>`'${x}'`).join(' 또는 ');say(mine?`내 차례예요. ${h}(으)로 시작!`:`${sj(v.p)} 생각하고 있어요`);if(mine)Snd.fx('go')},
    hint(){if(mine)$('.hint').textContent='힌트  '+v.list.join('  ·  ')},
    said(){if(mine)view.said=(view.said||0)+1;if(mine&&guest()){view.dl0=view.dl;view.dl=0;view.turn=-1;turnOn(false)}$('.stamp',document)?.remove();view.hist.push({w:v.w,c:'h'+side(v.p)});hist();$('#tl').innerHTML=tiles(v.w,'t'+side(v.p),true);showMean(v.w);mood(v.p,'happy',1500);FX.burst($('#tl .last'),pal(v.p),mine?20:12,mine?7:5);view.combo++;const c=$('.combo');c.textContent=view.combo>=3?`${view.combo}번 이어졌어요!`:'';FX.again(c,'x');if(view.combo%5===0){FX.stamp(view.combo+'연속!','ok');FX.burst($('#tl'),2,40,9)}Snd.fx(mine?'good':'them')},
    stuck(){view.dl=0;view.turn=-1;turnOn(false);$$('.sc').forEach(x=>x.classList.remove('act'));$('.hint').textContent='';why('');say(`'${v.heads[0]}'(으)로 시작하는 낱말이 없어요!`)},
    fresh(){view.hist.push({w:v.word,c:''});hist();$('#tl').innerHTML=tiles(v.word,'',true);showMean(v.word);say('새 낱말로 이어 가요');Snd.fx('count')},
    pass(){mood(v.p,'sad');why('컴퓨터: 모르겠어요!')},
    chk(){if(mine)why((v.w?`${v.w}: `:'')+'찾아보는 중… 다른 답을 내도 돼요')},
    bad(){if(mine){Snd.fx('wrong');vib(80);FX.again($('.ans'),'shake');FX.stamp('땡!');mood(me,'sad',1100);if(view.mode==='cross')toast(v.why);else why(`${v.w}: ${v.why.replace(/^땡! /,'')}`)}else{mood(v.p,'sad',1100);FX.plus($('#s'+v.p+' b'),'땡!','p'+side(v.p));if(view.mode==='chain')why(`${duel?names[v.p]+'님':'컴퓨터'} 땡! (${v.w})`)}},
    rend(){Snd.stop();if(v.rank||!view.hp&&Math.max(...v.score)>=2)decide(v);view.dl=0;view.turn=-1;turnOn(false);$('.hint').textContent='';const won=v.lose!==me,L=v.score[v.lose];mood(v.lose,'sad');rest(v.lose,p=>mood(p,'happy'));if(won)FX.burst($('#s'+me),2,44,9);Snd.fx(won?'win':'wrong');say(view.hp?(L?`${won?names[v.lose]+'님이 ':''}시간을 놓쳐서 ♥ 하나를 잃었어요`:won?`${names[v.lose]}님 탈락!`:'아쉽게 탈락이에요'):won?'이번 판은 내가 이겼어요!':'시간이 끝났어요');why(v.ex.length?'이런 낱말이 있었어요: '+v.ex.join(', '):'')},
    puz(){if(v.i>1)track();Object.assign(view,{words:v.words,W:v.W,H:v.H,done:v.words.map(()=>-1),got:v.words.map(()=>''),sel:0,rest:false});setTime(v.time);$('#rd').textContent=`퍼즐 ${v.i}/3`;$('#in').value='';build();$$('.grid button').forEach((b,i)=>b.style.animationDelay=i*18+'ms');banner('퍼즐 '+v.i,'먼저 맞히는 사람이 10점!',1100);Snd.fx('go')},
    ok(){view.done[v.i]=v.p;view.got[v.i]=v.w;Snd.fx(mine?'good':'them');mood(v.p,'happy',1500);if(!mine){vib(25);if(names.length<3)toast(`${sj(v.p)} '${v.w}' 정답!`)}const k=cellsOf(view.words[v.i]);if(v.i===view.sel)move(1,true);else paint();
      k.forEach((c,i)=>{const b=$(`.grid [data-k="${c}"]`);b.style.animationDelay=i*70+'ms';b.classList.add('hit');view.hit=view.hit||{};view.hit[c]=performance.now()+700;setTimeout(()=>b.isConnected&&FX.burst(b,pal(v.p),7,4),i*70+120)})},
    pend(){Snd.stop();if(v.i>=3)decide(v);view.dl=0;view.rest=true;view.got=v.words;paint();const d=v.score[me]-Math.max(...v.score.filter((_,i)=>i!==me));toast(names.length>2&&d<=0?`지금 ${rankOf(v.score)[me]}등이에요`:d>0?`${d}점 앞서고 있어요`:d<0?`${-d}점 뒤지고 있어요`:'동점이에요');if(d>0)FX.burst($('.grid'),2,44,9)},
    cready(){view.dl=0;view.cho=v.cho;$('#rd').textContent=v.secs+'초';$('#tl').innerHTML=tiles(v.cho,'ch');turnOn(false);say('곧 시작해요!');const q=view;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(view===q&&scr==='game'&&!q.dl&&!q.held){banner(String(n),`초성 '${v.cho}' 낱말을 최대한 많이!`,900);Snd.fx('count')}},i*1000))},
    cgo(){$('.flash')?.remove();setTime(v.time);turnOn(true);$('#in').value='';say('낱말을 많이 쓰는 사람이 이겨요');all(p=>mood(p,'think'));FX.stamp('시작!','ok');Snd.fx('go')},
    cok(){const d=document.createElement('span');d.textContent=v.w;$('#c'+side(v.p)).prepend(d);mood(v.p,'happy',900);Snd.fx(mine?'pop':'them');if(mine){why('');FX.burst($('#tl'),0,14,6);const n=$$('#c0 span').length;if(n%5===0)FX.stamp(n+'개!','ok')}},
    clue(){$('.hint').textContent=v.head?`힌트  ${v.head}${v.text?' · '+v.text:''}`:''},
    cend(){Snd.stop();decide(v);view.dl=0;turnOn(false);$('.hint').textContent='';FX.stamp('끝!');Snd.fx('count');say(names.length>2?`내가 쓴 낱말 ${v.score[me]}개, ${view.rk[me]}등!`:`${v.score[me]}개 대 ${v.score[1-me]}개`);why(v.ex.length?'이런 낱말도 있어요: '+v.ex.join(', '):'')},
    qready(){view.dl=0;banner(G[view.mode].t,'먼저 맞히면 10점!',1500);Snd.fx('count')},
    q(){view.q=v;view.took=false;view.shut=false;setTime(v.time);$('.flash')?.remove();$('#rd').textContent=`${v.i}/${v.n}`;all(p=>mood(p,'think'));
      const e=$('.era');const id=view.mode==='idiom';e.textContent=id?['뜻 맞히기','고사성어 맞히기','이어 말하기'][v.kind]:v.old?'추억의 신조어':'요즘 신조어';e.className='era '+(v.old||id&&v.kind<2?'old':'');say(v.kind>1?'뒤에 올 두 글자는?':v.kind?`이 뜻을 가진 ${id?'고사성어는':'신조어는'}?`:'무슨 뜻일까요?');$('.mean').textContent='';
      const z=$('.qz');z.className='qz '+(v.kind===1?'m':'w');$('.opts').classList.toggle('duo',v.kind>1);z.textContent=v.q;FX.again(z,'in');
      $('.opts').innerHTML=v.opts.map((o,i)=>`<button data-k="${i}"><i>${i+1}</i><span>${esc(o)}</span></button>`).join('');
      $$('.opts button').forEach(b=>{b.onpointerdown=e=>{if(e.pointerType!=='mouse'||!e.button){e.preventDefault();choose(+b.dataset.k)}};b.onclick=()=>choose(+b.dataset.k)});Snd.fx('go')},
    cut(){const b=$(`.opts [data-k="${num(v.k,3)}"]`);if(b&&!b.className){b.className='cut';b.disabled=true}},
    pick(){const b=$(`.opts [data-k="${num(v.k,3)}"]`);if(!b)return;if(mine)view.took=true;b.classList.add(v.ok?'ok':'no',mine?'mine':'them');
      if(v.ok){Snd.fx(mine?'good':'them');mood(v.p,'happy',1600);if(mine){vib(25);FX.burst(b,0,30,8);FX.stamp('정답!','ok')}}
      else{mood(v.p,'sad',1300);if(mine){Snd.fx('wrong');vib(80);FX.again(b,'shake');FX.stamp('땡!');$('.opts').classList.add('off');say(duel?'친구의 답을 기다리고 있어요':'컴퓨터가 고르고 있어요')}else FX.plus($('#s'+v.p+' b'),'땡!','p'+side(v.p))}},
    qend(){view.shut=true;view.dl=0;if(v.i>=v.n)decide(v);$('.opts').classList.remove('off');$$('.opts button').forEach((b,i)=>{b.disabled=true;if(i===num(v.a,3))b.classList.add('ok');else b.classList.add('dim')});
      say(v.w===me?'정답! 10점':v.w<0?'아무도 못 맞혔어요':`${sj(v.w)} 먼저 맞혔어요`);if(v.w<0)Snd.fx('count');if(view.q&&view.q.kind>1){const z=$('.qz');z.textContent=v.word;FX.again(z,'in')}$('.mean').textContent=`${v.word}${v.han?`(${String(v.han).slice(0,6)})`:''}: ${v.mean}`;FX.again($('.mean'),'in')},
    gone(){view.out[v.p]=1;const s=$('#s'+v.p);if(s){s.classList.add('out');s.classList.remove('act');$('b',s).textContent='나감';mood(v.p,'sad')}if(guest())toast(`${names[v.p]}님이 나갔어요`)},
    end(){over(v)}
  })[v.e]?.()}
function hist(){$('.hist').innerHTML=view.hist.slice(-8).map(h=>`<span class="${h.c}">${esc(h.w)}</span>`).join('')}
function over(v){view.dl=0;app.classList.remove('rush');decide(v);const wasLive=view.live&&!v.cut,k=view.fin,rk=view.rk,many=names.length>2,g=view.paid?null:earn(k);view.paid=1;if(wasLive)record(k);view.live=false;clearInterval(clock);Snd.stop();$('#in')?.blur();awake(false);const w=k===0,t=k===2;Snd.fx(t?'good':w?'win':'lose');$('#ask')?.remove();
  const box=p=>`<div class="pl k${side(p)}"><small>${many?rk[p]+'등 ':''}${esc(names[p])}</small><b>${view.out[p]?'나감':view.hp?(v.score[p]>0?'생존':'탈락'):v.score[p]}</b></div>`,row=names.map((_,p)=>p).sort((a,b)=>many?rk[a]-rk[b]||(b===me)-(a===me):(b===me)-(a===me));
  const d=document.createElement('div');d.className='over res'+(many?' many':'');d.innerHTML=`${face(0,t?'idle':w?'happy':'sad')}<div class="big">${t?'무승부':w?'승리!':many?rk[me]+'등':'아쉬워요'}</div><p class="mut">${v.cut?'친구와 연결이 끊어져서 전적에는 넣지 않았어요':`${G[view.mode].t} · ${view.level==='easy'?'초급':'중급'}${wasLive?` · 내 전적 ${wl(REC().all)} (승률 ${rate(REC().all)}%)`:''}`}</p>${g?`<div class="xp">${badge(g.b.l)}<span><b>Lv.${g.b.l} ${rankName(g.b.l)}</b>${lvBar(g.b)}</span><em>+${g.p}점</em></div>`:''}<div class="vs">${row.map(box).join('')}</div>
  ${guest()?readyBtn():`<button class="btn ${duel&&!canGo()?'w8':''}" id="ag">${duel?esc(goText('한 판 더')):'한 판 더'}</button>`}${duel&&!guest()?'<div class="row two"><button class="btn g" id="lb">대기실로</button><button class="btn g" id="hm">처음으로</button></div>':'<button class="btn g" id="hm">처음으로</button>'}`;if(duel&&room)d.append(chatBox());app.append(d);if(w)FX.rain();if(g&&g.up)setTimeout(()=>{if(d.isConnected)levelUp(g)},900);
  if($('#ag'))$('#ag').onclick=()=>duel?begin():solo();bindReady();if($('#lb'))$('#lb').onclick=()=>{endGame();lob.n++;P.forEach(x=>x.rd=false);room.send({lobby:lob,back:1});tellP();lobby()};$('#hm').onclick=home}

function levelUp(g){Snd.fx('win');vib(60);FX.rain();const l=g.b.l,d=document.createElement('div');d.className='over flash lup';d.innerHTML=`${badge(l,'huge')}<div class="big">${g.rank?rankName(l)+' 등극!':'레벨 업!'}</div><p class="say">Lv.${l} · ${emblem(l)}</p>`;d.onclick=()=>d.remove();app.append(d);setTimeout(()=>d.remove(),g.rank?3200:2000)}

/* 십자말 판 */
const cellsOf=o=>Array.from({length:o.len},(_,k)=>(o.x+(o.d?0:k))+','+(o.y+(o.d?k:0)));
function build(){const g=$('.grid'),v=view,on={};v.words.forEach((o,i)=>cellsOf(o).forEach((k,j)=>{(on[k]=on[k]||{ws:[]}).ws.push(i);if(!j)on[k].n=o.n}));v.on=on;let h='';
  for(let y=0;y<v.H;y++)for(let x=0;x<v.W;x++){const k=x+','+y;h+=on[k]?`<button data-k="${k}">${on[k].n?`<small>${on[k].n}</small>`:''}<span></span></button>`:'<u></u>'}g.innerHTML=h;
  $$('button',g).forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{const l=on[b.dataset.k].ws,i=l.indexOf(v.sel);const open=l.filter(q=>v.done[q]<0);v.sel=i>=0?l[(i+1)%l.length]:(open[0]??l[0]);$('#in').value='';$('#in').focus();paint()}});
  $('.list').innerHTML=v.words.map((o,i)=>`<button data-i="${i}"><b>${o.d?'세로':'가로'} ${o.n}</b><span>${esc(o.clue)}</span></button>`).join('');
  $$('.list button').forEach(b=>b.onclick=()=>{v.sel=+b.dataset.i;$('#in').value='';paint()});size();paint()}
function size(){if(!view||!view.W)return;const w=$('.gw'),g=$('.grid'),c=Math.floor(Math.max(names.length>2?25:0,Math.min(54,(w.clientWidth-28)/view.W-3,(w.clientHeight-16)/view.H-3)));g.style.gridTemplateColumns=`repeat(${view.W},${c}px)`;g.style.gridAutoRows=c+'px';g.style.fontSize=Math.round(c*.52)+'px';seek()}
// 큰 판이 화면보다 크면 지금 푸는 낱말이 보이게 옮긴다
function seek(){const w=$('.gw'),c=$$('.grid .cur');if(!c.length)return;const a=c[0].getBoundingClientRect(),b=c[c.length-1].getBoundingClientRect(),z=w.getBoundingClientRect();w.scrollLeft+=(a.left+b.right)/2-(z.left+z.right)/2;w.scrollTop+=(a.top+b.bottom)/2-(z.top+z.bottom)/2}
function move(d,open){const v=view,n=v.words.length;let i=v.sel;for(let t=0;t<n;t++){i=(i+d+n)%n;if(v.done[i]<0)break}v.sel=i;$('#in').value='';paint()}
function paint(){const v=view;if(!v||!v.words)return;const ch={},ow={};v.words.forEach((o,i)=>{if(v.got[i])cellsOf(o).forEach((k,j)=>{ch[k]=v.got[i][j];if(ow[k]===undefined||ow[k]===9)ow[k]=v.done[i]<0?9:side(v.done[i])})});
  const cur=v.words[v.sel],cc=cellsOf(cur),ty=[...$('#in').value.trim()];
  $$('.grid button').forEach(b=>{const k=b.dataset.k,j=cc.indexOf(k),t=!ch[k]&&j>=0&&ty[j];b.className=(ow[k]!==undefined?'p'+ow[k]:'')+(j>=0&&!v.rest?' cur':'')+(t?' ty':'')+(v.hit&&v.hit[k]>performance.now()?' hit':'');$('span',b).textContent=ch[k]||t||''});
  if(v.cp!==v.sel){v.cp=v.sel;seek();FX.again($('.clue p'),'in')}$('.clue p').innerHTML=`${esc(cur.clue)}<small>${cur.d?'세로':'가로'} ${cur.n} · ${cur.cho?esc(cur.cho):cur.len+'글자'}</small>`;
  $$('.list button').forEach((b,i)=>b.className=(v.done[i]<0?'':'d'+side(v.done[i]))+(i===v.sel?' cur':''));const c=$('.list .cur');if(c){const l=$('.list');if(c.offsetTop<l.scrollTop+l.offsetTop||c.offsetTop+c.offsetHeight>l.scrollTop+l.offsetTop+l.clientHeight)l.scrollTop=c.offsetTop-l.offsetTop-20}}
addEventListener('resize',size);
/* 안드로이드 연결 */
window.onBack=()=>{if(scr==='home')return false;if($('#kask')){$('#kask').remove();return true}if(scr==='game'&&!$('.over #hm')){if($('#ask')){$('#ask').remove();thaw();keys()}else quitAsk()}else home();return true};
// 혼자 하기는 화면을 나가거나 '그만할까요?'를 띄우면 시간이 멈춘다 (대결은 멈추지 않는다)
const keys=()=>{if(!$('#in'))return;$('#in').focus();try{window.Android&&Android.kb()}catch(e){}};
function freeze(){if(duel||!eng||eng.over||view.held)return;view.held=performance.now();eng.pause()}
function thaw(){if(!view||!view.held||document.hidden)return;if($('#ask'))return;if(view.dl)view.dl+=performance.now()-view.held;view.held=0;eng&&eng.resume()}
let pauseAt=0;window.appPause=()=>{if(pauseAt)return;if(room&&!room.host&&ready)setReady(false); /* 자리를 비우면 준비를 푼다 */pauseAt=Date.now();Snd.hold();appBlur()};
window.appBlur=()=>{if(view&&!duel&&!$('.over #hm')){freeze();quitAsk()}};window.appResume=()=>{if(!pauseAt)return;if(Date.now()-pauseAt>5000){room&&room.wake();list&&list.wake()}pauseAt=0;Snd.unhold()};
document.addEventListener('visibilitychange',()=>document.hidden?appPause():appResume());
document.addEventListener('pointerdown',()=>Snd.init(),{once:true});
if(document.hidden)appPause();
home();
