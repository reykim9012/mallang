// 웹 버전 전용: 키보드에 화면 맞추기, 소리 켜기, 화면 꺼짐 방지, 뒤로 가기, 초대 링크, 홈 화면 안내
{
const root=document.documentElement,vv=window.visualViewport,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const alone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
const fit=()=>{if(!vv)return;app.style.height=vv.height+'px';app.style.transform=vv.offsetTop>1?`translateY(${vv.offsetTop}px)`:'';root.classList.toggle('kb',innerHeight-vv.height>120);if(scrollY)scrollTo(0,0);size()};
if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);fit()}
// 브라우저는 첫 터치 뒤에만 소리를 허락한다. 전화 등으로 끊겨도 다음 터치에 되살린다
for(const e of['touchend','click','keydown'])document.addEventListener(e,()=>{if(!Snd.ctx||Snd.ctx.state!=='running')Snd.init()},{capture:true,passive:true});
let lock=null,want=false;const hold=async()=>{try{if(want&&!lock&&navigator.wakeLock&&!document.hidden){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null;if(!want)lock.release()}}catch(e){lock=null}};
window.webAwake=b=>{want=b;if(b)hold();else if(lock)lock.release()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)hold()});
history.replaceState({r:0},'');history.pushState({r:1},'');
addEventListener('popstate',e=>{if(e.state&&e.state.r===1)return;if(onBack())history.pushState({r:1},'');else history.back()});
// 상대가 시작한 게임은 자판이 저절로 안 열리므로 입력칸에 안내를 보인다
document.addEventListener('focusin',e=>{if(e.target.id==='in')e.target.placeholder='낱말을 입력하세요'});
document.addEventListener('focusout',e=>{if(e.target.id==='in')e.target.placeholder='여기를 눌러 입력하세요'});
// 초대 링크: 주소#방번호 (방 번호는 서버로 전송되지 않는다)
const invited=()=>{const m=/^#(\d{6})$/.exec(location.hash);if(!m)return;history.replaceState(history.state,'',location.pathname+location.search);if(scr==='game'){toast('게임이 끝난 뒤에 초대 링크를 다시 눌러 주세요');return}
  S.tab='duel';home();const d=document.createElement('form');d.className='over';d.id='invite';d.innerHTML=face(1,'happy')+`<h2>친구가 대결을 신청했어요!</h2><p class="mut">방 번호 ${m[1]}</p><input class="field" maxlength="8" placeholder="상대에게 보일 별명" aria-label="별명" autocomplete="off"><button class="btn">대결하러 가기</button><button type="button" class="btn g">다음에</button>`;
  app.append(d);const i=d.querySelector('input');i.value=S.nick;d.onsubmit=e=>{e.preventDefault();S.nick=i.value.trim();save();i.blur();join(m[1])};d.querySelector('.g').onclick=()=>d.remove()};
addEventListener('hashchange',invited);
// 아이폰 사파리: 홈 화면에 추가 안내 (닫으면 다시 안 보임)
if(ios&&!alone&&!localStorage.tip){const t=document.createElement('div');t.className='tip';t.innerHTML='<span>아래 <b>공유</b> 버튼에서 <b>홈 화면에 추가</b>를 누르면 앱처럼 쓸 수 있어요</span><button aria-label="안내 닫기">×</button>';t.querySelector('button').onclick=()=>{localStorage.tip=1;t.remove()};document.body.append(t);
  new MutationObserver(()=>t.hidden=scr!=='home'||!!document.getElementById('invite')).observe(app,{childList:true})}
invited();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
