// 레벨·작위·배지. 경험치(S.xp)는 혼자 하기와 대결에서 똑같이 쌓이고 줄지 않는다. 기기에만 저장된다.
// 54단계: 모양 3가지(발바닥, 별, 왕관) × 색 6가지 × 3단계. 작위는 6레벨마다 바뀐다
const RANKS=['평민','기사','남작','자작','백작','후작','공작','왕','황제'],KINDS=['발바닥','별','왕관'],HUES=[['노랑','#ffd45e','#a87808'],['초록','#83d9ab','#1f7a50'],['파랑','#86b8fa','#2a5fa8'],['빨강','#f98d9b','#a8324a'],['검정','#565664','#1f1f28'],['무지개','','#6a4fb0']];
const MAXL=54,needXp=l=>40+12*l;
function lvOf(xp){let l=1;xp=Math.max(0,Math.floor(Number(xp))||0);while(l<MAXL&&xp>=needXp(l)){xp-=needXp(l);l++}return{l,x:xp,n:needXp(l),max:l===MAXL}}
const kindOf=l=>Math.floor((l-1)/18),hueOf=l=>Math.floor((l-1)/3)%6,rankName=l=>RANKS[Math.floor((l-1)/6)],emblem=l=>`${HUES[hueOf(l)][0]} ${KINDS[kindOf(l)]} ${(l-1)%3+1}단계`;
const SHAPE=['<path d="M12 11.300c3.300 0 6.500 3.100 6.500 6.200 0 2.300-1.800 3.200-3.400 3.200-1.200 0-2-.6-3.100-.6s-1.900.6-3.100.6c-1.600 0-3.400-.9-3.400-3.200 0-3.100 3.200-6.200 6.500-6.200z"/><ellipse cx="4.700" cy="10.800" rx="2" ry="2.600" transform="rotate(-24 4.700 10.800)"/><ellipse cx="9.200" cy="6.300" rx="2.100" ry="2.900" transform="rotate(-7 9.200 6.300)"/><ellipse cx="14.800" cy="6.300" rx="2.100" ry="2.900" transform="rotate(7 14.800 6.300)"/><ellipse cx="19.300" cy="10.800" rx="2" ry="2.600" transform="rotate(24 19.300 10.800)"/>',
  '<path d="M12 2.600l2.900 6 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z"/>',
  '<path d="M3 8.200l4.700 3.700L12 4.800l4.300 7.100L21 8.200l-1.700 11.300H4.700z"/><circle cx="3" cy="7.400" r="1.500"/><circle cx="12" cy="4" r="1.700"/><circle cx="21" cy="7.400" r="1.500"/>'];
// 무지개는 색을 나눈 조각으로 그린다. (SVG 그러데이션은 일부 기기의 화면 처리에서 문제를 일으켜 쓰지 않는다)
const RB=['#ff8fa0','#ffd45e','#83d9ab','#86b8fa','#b79bf7'],poly=(c,p)=>`<path fill="${RB[c]}" d="M${p}z"/>`;
const RAIN=[SHAPE[0].match(/<[^>]+\/>/g).map((x,i)=>x.replace(/^<(\w+)/,`<$1 fill="${RB[[4,0,1,2,3][i]]}"`)).join(''),
  ['12 12L9.100 8.600 12 2.600 14.900 8.600','14.900 8.600L21.500 9.500 16.700 14.100 12 12','16.700 14.100L17.900 20.700 12 17.500 12 12','12 17.500L6.100 20.700 7.300 14.100 12 12','7.300 14.100L2.500 9.500 9.100 8.600 12 12'].map((d,i)=>poly(i,d)).join(''),
  ['3 8.200L7.700 11.900 7.700 19.500 4.700 19.500','7.700 11.900L12 4.800 12 19.500 7.700 19.500','12 4.800L16.300 11.900 16.300 19.500 12 19.500','16.300 11.900L21 8.200 19.300 19.500 16.300 19.500'].map((d,i)=>poly(i,d)).join('')+SHAPE[2].match(/<circle[^>]+\/>/g).map((x,i)=>x.replace('<circle',`<circle fill="${RB[[0,4,3][i]]}"`)).join('')];
const badge=(l,cls='')=>{if(!(l>=1))return'';const h=HUES[hueOf(l)],k=kindOf(l);return `<span class="bdg b${k} ${cls}" role="img" aria-label="${rankName(l)}"><svg viewBox="-1 -1 26 ${cls?29:26}"><g fill="#fff" stroke="#fff" stroke-width="4.500" stroke-linejoin="round">${SHAPE[k]}</g>${h[1]?'':RAIN[k]}<g fill="${h[1]||'none'}" stroke="${h[2]}" stroke-width="1.300" stroke-linejoin="round">${SHAPE[k]}</g>${k===2?`<circle cx="12" cy="15" r="1.900" fill="#fff" stroke="${h[2]}" stroke-width=".8"/>`:''}${cls?[0,1,2].map(i=>`<circle cx="${7+i*5}" cy="25.500" r="1.500" fill="${i<=(l-1)%3?h[2]:'#d5d5dd'}"/>`).join(''):''}</svg></span>`};
const faceB=(c,mood,l)=>face(c,mood).replace(/<\/span>$/,badge(l)+'</span>');
/* 한 판에 받는 점수. 대결: 기본 20 + 이긴 사람 수×15 + 1등 20. 혼자: 이기면 20(중급 35), 비기면 12, 지면 8.
   여기에 맞힌 만큼 더하고(최대 30), 하나도 못 맞혔으면 5점만 준다 */
function xpFor({solo,mid,short,k,n,beat,good,per}){const base=solo?(k===0?(mid?35:20):k===2?12:8)*(short?.6:1):20+beat*15+(k===0?20:0);return good>0?Math.round(base+Math.min(30,good*per)):5}
