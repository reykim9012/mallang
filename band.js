// 밴드 곡: 재즈, 게임풍, 옛날 신나는 곡. 연주는 audio.js의 band()
// 재즈와 게임풍은 이 앱을 위해 직접 작곡. 옛 곡은 저작권이 끝난 곡(조플린 1902, 오펜바흐 1858, 로시니 1829, 미국 전통곡)을 직접 편곡하고 녹음은 쓰지 않는다
// mel: 음이름, '.' 이어짐, '-' 쉼 / ch: 마디당 cpb개 화음 / bar 마디 칸 수, beat 한 박 칸 수, sw 스윙 정도
// lead2: 두 번째로 돌 때 쓰는 악기
// bs 베이스: 화음 안에서 1 3 5 7 8, a=다음 화음 근음 반음 아래 / cp 화음 치는 자리 / dr 드럼 줄들(k 쿵 s 짝 b 브러시 h 닫힌 하이햇 o 열린 하이햇 r 라이드)
const WALK={bar:8,beat:2,cpb:2,sw:.3,bs:'1.5.1.a.',cp:'x..x....',cs:'ep',dr:'r.rrr.rr ..h...h.'};
const CHIP={bar:8,beat:2,cpb:2,sw:0,bs:'1.8.1.8.',cp:'xxxxxxxx',cs:'arp',dr:'k...k... ..s...s. h.hhh.hh',lead:'chip2'};
const RAG={bar:8,beat:4,cpb:2,sw:0,bs:'1...5...',cp:'..x...x.',cs:'piano',lead:'piano'};
const BAND=[
{...WALK,id:'cat',vol:0.93,lead2:'vibes',g:'jazz',name:'고양이 스윙',desc:'살금살금 걷는 재즈',bpm:168,lead:'mute',
 ch:(a=>`${a} Dm7b5 G7 ${a} Cm6 Cm6 Fm7 Fm7 Bb7 Bb7 Ebmaj7 Ebmaj7 Abmaj7 Abmaj7 Dm7b5 Dm7b5 G7 G7 Cm6 Cm6 G7 G7 ${a} Dm7b5 G7 ${a} Cm6 Cm6`)('Cm6 Cm6 Ab7 G7 Cm6 Cm6'),
 mel:(a=>[a+'C5 Eb5 . G5 . C6 . Bb5|Ab5 . F5 D5 B4 . G4 .',a+'C5 . D5 Eb5 . D5 B4 .|C5 . . - C5 . - -',
  'Ab5 . F5 Ab5 . C6 . Ab5|F5 . D5 F5 . Ab5 . -|G5 . Eb5 G5 . Bb5 . G5|Eb5 . C5 Eb5 . G5 . -|F5 Eb5 D5 F5 . Ab5 . F5|D5 . B4 D5 . F5 . D5|Eb5 . C5 G4 . Eb5 . C5|D5 . . G4 A4 B4 D5 .',
  a+'C5 Eb5 . G5 . C6 . Bb5|Ab5 . F5 D5 B4 . G4 .',a+'C5 . D5 Eb5 . D5 B4 .|C5 . . - C5 . - -'].join('|'))('G4 C5 Eb5 G5 . Eb5 C5 .|Gb5 . F5 Eb5 D5 . B4 .|')},
{...WALK,id:'bossa',vol:0.65,lead2:'vibes',g:'jazz',name:'바닷가 보사노바',desc:'살랑살랑 시원한 곡',bpm:138,cpb:1,sw:0,bs:'1..55..5',cp:'x..x..x.',cs:'gtr',dr:'k..kk..k b..b..b. hhhhhhhh',lead:'flute',
 ch:'Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7 Fmaj7 Fm6 Em7 A7 Dm7 G7 C6 G7',
 mel:'E5 . . D5 . . B4 .|C5 . . . - G4 A4 C5|F5 . . E5 . . C5 .|D5 . . . - A4 B4 D5|G5 . . F#5 . . D5 .|E5 . . C#5 . . A4 .|F5 . E5 . D5 . C5 .|B4 . . . - G4 B4 D5|A5 . . G5 . . E5 .|Ab5 . . G5 . . D5 .|G5 . . E5 . . B4 .|C#5 . . E5 . . G5 .|F5 . A5 . . F5 D5 .|B4 . D5 . . F5 A5 .|G5 . . E5 . . . .|. . - - D5 . D5 .'},
{...WALK,id:'blues',vol:0.92,lead2:'piano',g:'jazz',name:'밤거리 블루스',desc:'색소폰이 나오는 멋진 곡',bpm:136,cpb:1,bs:'1.3.5.a.',lead:'sax',dr:'r.rrr.rr ..b...b. k.......',
 ch:rep('F7 Bb7 F7 F7 Bb7 Bdim7 F7 D7 Gm7 C7 F7 C7',2),
 mel:'- C5 Eb5 F5 . Ab5 F5 .|- C5 D5 F5 . Ab5 F5 .|- C5 Eb5 F5 . C6 . A5|F5 . . . - - - -|- C5 Eb5 F5 . Ab5 F5 .|- B4 D5 F5 . Ab5 F5 .|- C5 F5 A5 . C6 . A5|F#5 . . . A5 . F#5 .|G5 . Bb5 . D6 . Bb5 G5|E5 . G5 . Bb5 . G5 E5|F5 . Eb5 C5 Ab4 A4 C5 .|E5 . - C5 . C5 - -|F5 . F5 Ab5 . A5 . F5|D5 . D5 F5 . Ab5 . F5|C6 . C6 A5 . F5 . Eb5|C5 . . . - Eb5 E5 F5|Ab5 . Ab5 F5 . D5 . Bb4|Ab5 . Ab5 F5 . D5 . B4|A5 . G5 F5 . C5 . A4|C5 . . . F#5 . A5 .|Bb5 A5 G5 F5 D5 . Bb4 .|G5 F5 E5 D5 Bb4 . G4 .|A4 C5 Eb5 F5 . Ab5 A5 .|G5 . - - C5 . E5 .'},
{...WALK,id:'waltz',lead2:'piano',g:'jazz',name:'카페 왈츠',desc:'커피 향 나는 포근한 재즈',bpm:156,bar:6,cpb:1,sw:.22,bs:'1...5.',cp:'..x..x',dr:'r.rrr. ..b.b. k.....',lead:'vibes',
 ch:'Gmaj7 Em7 Am7 D7 Bm7 E7 Am7 D7 Cmaj7 Cm6 Bm7 E7 Am7 D7 G6 D7',
 mel:(a=>a+'|'+a.replace('G5 . . . . .|- - A4 . C5 .','G5 . B5 . D6 .|C6 . A5 . F#5 .'))('B4 . D5 . F#5 .|G5 . . . E5 .|C5 . E5 . G5 .|F#5 . . . . -|D5 . F#5 . A5 .|G#5 . . . E5 .|E5 . G5 . B5 .|A5 . . . F#5 .|G5 . . E5 C5 .|Eb5 . . . A5 .|F#5 . . D5 B4 .|D5 . . . G#5 .|A5 . G5 . E5 .|C5 . D5 . F#5 .|G5 . . . . .|- - A4 . C5 .')+'',},
{...WALK,id:'eswing',vol:0.84,lead2:'sax',g:'jazz',name:'반짝 일렉트로 스윙',desc:'발이 절로 구르는 신나는 재즈',bpm:148,sw:.26,bs:'1.8.5.8.',cp:'..x...x.',cs:'piano',dr:'k.k.k.k. ..s...s. .h.h.h.h',lead:'mute',
 ch:'Am6 Am6 E7 E7 Am6 Am6 E7 E7 Dm6 Dm6 Am6 Am6 B7 B7 E7 E7 Am6 Am6 E7 E7 Am6 Am6 E7 E7 Dm6 Dm6 Am6 Am6 B7 B7 E7 Am6',
 mel:'A4 C5 E5 . A5 . E5 C5|B4 D5 E5 . G#5 . E5 .|A4 C5 E5 . A5 . C6 .|B5 . G#5 E5 . D5 B4 .|D5 F5 A5 . D6 . A5 F5|C5 E5 A5 . C6 . A5 E5|D#5 F#5 A5 . B5 . A5 F#5|G#5 . E5 . - E5 F5 F#5|A5 . A5 F#5 . E5 . C5|B4 . B4 D5 . E5 . G#4|A4 . C5 E5 . A5 . .|G#5 . E5 D5 . B4 . -|F5 . F5 D5 . B4 . A4|E5 . E5 C5 . F#5 . E5|D#5 . F#5 . A5 . F#5 .|E5 . G#5 . A5 . - -'},
{...WALK,id:'funk',lead2:'sax',g:'jazz',name:'둠칫 펑크',desc:'베이스가 둠칫둠칫하는 곡',bpm:106,bar:16,beat:4,cpb:1,sw:.08,bs:'1..1..8.5..7.a..',cp:'..x..x....x..x..',cs:'gtr',dr:'k..k..k...k..... ....s.......s... hhohhhohhhohhhoh',lead:'ep',
 ch:'Em7 A7 Em7 A7 Cmaj7 D7 Em7 B7 Am7 Am7 Em7 Em7 Cmaj7 D7 Em7 B7',
 mel:'E5 - - E5 - - G5 - E5 . D5 B4 . - - -|C#5 - - C#5 - - E5 - C#5 . B4 A4 . - B4 D5|E5 - - E5 - - G5 - A5 . G5 E5 . - - -|G5 . E5 . C#5 . A4 . B4 . C#5 . E5 . - -|B5 . . G5 . . E5 . G5 . . . - E5 G5 -|A5 . . F#5 . . D5 . F#5 . . . - D5 F#5 -|G5 . E5 B4 . E5 G5 . B5 . G5 E5 . D5 E5 .|D#5 . - F#5 . - A5 . B5 . A5 F#5 . D#5 B4 .|C6 . . A5 . . E5 . G5 . A5 . - - - -|- - E5 G5 A5 . C6 . B5 . A5 G5 E5 . - -|B5 . . G5 . . E5 . D5 . E5 . - - - -|- - D5 E5 G5 . B5 . A5 . G5 E5 D5 . - -|E5 . G5 . B5 . . G5 . . E5 . G5 . . .|F#5 . A5 . C6 . . A5 . . F#5 . A5 . . .|B5 B5 - B5 - G5 . E5 . G5 . B5 . - - -|A5 . F#5 . D#5 . B4 . D#5 . F#5 . A5 . B5 .'},
{...CHIP,id:'jump',lead2:'flute',g:'game',name:'폴짝 대모험',desc:'버섯 숲을 폴짝폴짝 뛰는 오락실풍',bpm:184,sw:.12,bs:'1..51.5.',cp:'..x...x.',cs:'gtr',dr:'k..kk.k. ..s...s. h.h.h.hh',
 ch:'F Dm Bb C F Dm Gm C Bb C Am Dm Gm C F F Bb Bb F F G7 G7 C C Bb Bbm F D7 Gm C F F',
 mel:'F5 . C5 . A5 . F5 G5|. Bb5 . A5 G5 . E5 .|F5 . C5 . A5 . F5 .|Bb5 A5 . G5 . E5 G5 .|D5 F5 . Bb5 . C6 G5 .|E5 . A5 C6 . A5 F5 .|G5 . Bb5 D6 . C6 Bb5 G5|F5 . A5 . F5 . - -|D6 . Bb5 . F5 . Bb5 .|C6 . A5 . F5 . A5 .|B5 . G5 . D5 . F5 .|E5 G5 C6 . - C6 Bb5 G5|D6 . . Bb5 Db6 . . Bb5|C6 . A5 . F#5 . A5 .|Bb5 . G5 . E5 . G5 .|F5 . F5 A5 . F5 - -'},
{...CHIP,id:'cave',vol:1.12,lead2:'piano',g:'game',name:'비밀 동굴',desc:'횃불 들고 지하를 헤매는 두근두근한 곡',bpm:160,cpb:1,bs:'1.1.8.1.',cp:'x.x.x.x.',dr:'k.....k. ....s... h.h.h.h.',
 ch:'Dm A7 Bb A7 Dm C Gm A7 Dm A7 Bb C7 Dm C Gm A7',
 mel:'D5 . A4 . D5 . F5 .|E5 . C#5 . A4 . - -|D5 . F5 . Bb5 . A5 .|G5 . E5 . C#5 . - -|F5 . D5 . F5 . A5 .|G5 . E5 . C5 . - -|Bb4 . D5 . G5 . F5 .|E5 . C#5 . A4 . - -|A5 . A5 F5 . D5 . F5|A5 . A5 G5 . E5 . C#5|Bb5 . Bb5 A5 . F5 . D5|C6 . Bb5 A5 . G5 E5 .|F5 . A5 . D6 . A5 .|E5 . G5 . C6 . G5 .|D5 . G5 . Bb5 . G5 .|A5 . G5 E5 C#5 . A4 .'},
{...CHIP,id:'power',lead2:'synth',g:'game',name:'무지개 부스터',desc:'무적이 된 듯 반짝이며 달리는 곡',bpm:176,cpb:1,bs:'1.1.8.8.',cp:'..x...x.',cs:'gtr',dr:'k.k.k.k. ..s...s. hhhhhhhh',
 ch:'C G Am F C G F G Am Em F C Dm Am Bb G',
 mel:'C5 E5 G5 C6 . G5 E5 G5|B4 D5 G5 B5 . G5 D5 G5|A4 C5 E5 A5 . E5 C5 E5|F5 A5 C6 F6 . C6 A5 .|E5 G5 C6 E6 . D6 C6 G5|D5 G5 B5 D6 . C6 B5 G5|A5 . C6 . F5 A5 C6 .|B5 . D6 . G5 B5 D6 .|E6 . C6 . A5 . C6 .|D6 . B5 . G5 . E5 .|F5 . A5 C6 . A5 C6 .|E6 . D6 C6 . G5 - -|D5 F5 A5 D6 . A5 F5 A5|C5 E5 A5 C6 . A5 E5 A5|Bb5 . D6 . F5 . Bb5 .|G5 A5 B5 C6 D6 . - -'},
{...CHIP,id:'neon',lead2:'ep',g:'game',name:'네온 도시',desc:'밤 드라이브 같은 세련된 신스팝',bpm:114,bar:16,beat:4,bs:'1..11.8.1..11.a.',cp:'..x...x...x...x.',cs:'ep',dr:'k...k...k...k... ....s.......s... h.o.h.o.h.o.h.o.',lead:'synth',
 ch:'Fmaj7 Fmaj7 E7 E7 Am7 Am7 Gm7 C7 Fmaj7 Fmaj7 E7 E7 Am7 Am7 Gm7 C7 Dm7 Dm7 Em7 Em7 Fmaj7 Fmaj7 G7 G7 Dm7 Dm7 Em7 Em7 Fmaj7 Fmaj7 E7 E7',
 mel:'- - A5 . . G5 E5 . . . C5 . E5 . G5 .|G#5 . . E5 . . B4 . . . . . - - - -|- - C6 . . B5 G5 . . . E5 . G5 . A5 .|Bb5 . . A5 . . G5 . E5 . . . G5 . E5 .|F5 . A5 . C6 . . A5 . . G5 . E5 . C5 .|D5 . . E5 . . G#5 . B5 . . . - - B5 .|C6 . . B5 . . A5 . G5 . E5 . C5 . D5 .|D5 . . . F5 . . . E5 . . . G5 . Bb5 .|F5 . . . A5 . . . C6 . . A5 . . F5 .|G5 . . . B5 . . . D6 . . B5 . . G5 .|A5 . . C6 . . E6 . . . C6 . A5 . . .|B5 . . . . . D6 . B5 . . . G5 . - -|D6 . C6 . A5 . F5 . A5 . . . C6 . . .|B5 . A5 . G5 . E5 . G5 . . . B5 . . .|C6 . . A5 . . E5 . . . A5 . C6 . E6 .|D6 . . . B5 . . . G#5 . . . E5 . G5 .'},
{...RAG,id:'entertainer',vol:1.25,lead2:'vibes',g:'old',by:'조플린',name:'엔터테이너',desc:'무성영화에 나올 듯한 흥겨운 피아노',bpm:88,tr:0,
 ch:'C C F C C G7 C C C C C C D7 D7 G7 G7 C C F C C G7 C C C C7 F Fm C G7 C C C C C C F F C G7 C C C C D7 D7 G7 G7 C C C C F F C C F Fm C C D7 G7 C C',
 mel:(a=>[a+'|C6 . . . . . D5 D#5|E5 C6 . E5 C6 . E5 C6|. . . . . . A5 G5|F#5 A5 C6 E6 . D6 C6 A5|D6 . . . . . D5 D#5',a+'|C6 . . . . . C6 D6|E6 C6 D6 E6 . C6 D6 C6|E6 C6 D6 E6 . C6 D6 C6|E6 C6 D6 E6 . B5 D6 .|C6 . . . . E5 F5 F#5',
  'G5 . A5 G5 . E5 F5 F#5|G5 . A5 G5 . E5 C5 G4|A4 B4 C5 D5 E5 D5 C5 D5|G4 E5 F5 G5 A5 G5 E5 F5|G5 . A5 G5 . E5 F5 F#5|G5 . A5 G5 . G5 A5 A#5|B5 . B5 . . A5 F#5 D5|G5 . . . . E5 F5 F#5|G5 . A5 G5 . E5 F5 F#5|G5 . A5 G5 . E5 C5 G4|A4 B4 C5 D5 E5 D5 C5 D5|C5 . . . . G4 F#4 G4|C5 . A4 C5 . A4 C5 A4|G4 C5 E5 G5 . E5 C5 G4|A4 . C5 . E5 D5 . C5|. . . . . . D5 D#5'].join('|'))('E5 C6 . E5 C6 . E5 C6|. . . . . C6 D6 D#6|E6 C6 D6 E6 . B5 D6 .')},
{...WALK,id:'saints',vol:0.9,lead2:'sax',g:'old',by:'미국 전통곡',name:'성자들의 행진',desc:'다 같이 걷고 싶은 딕시랜드 재즈',bpm:196,sw:.24,bs:'1...5...',cp:'..x...x.',cs:'piano',dr:'k...k... ..s...ss r.r.r.r.',lead:'mute',
 ch:rep('C C C C C C C C C C C C C C G7 G7 C C C7 C7 C7 C7 F F F Fm C C C G7 C C',2),
 mel:'- - C5 . E5 . F5 .|G5 . . . . . . .|- - C5 . E5 . F5 .|G5 . . . . . . .|- - C5 . E5 . F5 .|G5 . . . E5 . . .|C5 . . . E5 . . .|D5 . . . . . . .|- - E5 . E5 . D5 .|C5 . . . . . C5 .|E5 . . . G5 . . .|G5 . G5 . F5 . . .|- - - - E5 . F5 .|G5 . . . E5 . . .|C5 . . . D5 . . .|C5 . . . . . . .|- - C5 E5 F5 . G5 .|G5 . E5 G5 . A5 . G5|- - C5 E5 F5 . G5 .|A5 . G5 E5 . C5 . -|- - C5 E5 F5 . F#5 .|G5 . A5 G5 . E5 . C5|E5 . D5 C5 . E5 . .|D5 . B4 D5 . F5 . D5|- - E5 . E5 D5 . C5|C5 . Bb4 C5 . E5 . G5|Bb5 . G5 E5 . G5 . .|A5 . A5 G5 F5 . A5 .|C6 . A5 F5 . F5 Ab5 .|G5 . . E5 . . C5 .|E5 . C5 . D5 . B4 .|C5 . E5 C5 . . - -'},
{...RAG,id:'cancan',lead2:'piano',g:'old',by:'오펜바흐',name:'캉캉',desc:'다리를 번쩍번쩍 드는 신나는 춤곡',bpm:150,beat:2,bs:'1.5.1.5.',cp:'.x.x.x.x',dr:'k...k... ..s...s. .h.h.h.h',lead:'brass',
 ch:(a=>`${a} ${a} A7 A7 D D A7 A7 D D G G D D A7 A7 D D ${a}`)('D A7 D D A7 A7 D A7 D A7 D D A7 A7 A7 D'),
 mel:(a=>[a,up(a.replace(/([A-G]#?)6/g,'$15').replace('D5 D5 C#5 B5','D5 D6 C#6 B5')).replace(/7/g,'6'),'A5 . . . E5 . . .|F#5 . A5 . D5 . . .|A5 . . . C#6 . . .|D6 . A5 . F#5 . . .|B5 . G5 . D5 . G5 .|A5 . F#5 . D5 . F#5 .|G5 . E5 . C#5 . E5 .|D5 . F#5 . A5 . D6 .',a].join('|'))('D5 . . . E5 G5 F#5 E5|A5 . A5 . A5 B5 F#5 G5|E5 . E5 . E5 G5 F#5 E5|D5 D6 C#6 B5 A5 G5 F#5 E5|D5 . . . E5 G5 F#5 E5|A5 . A5 . A5 B5 F#5 G5|E5 . E5 . E5 G5 F#5 E5|D5 A5 E5 F#5 D5 . . .')},
{...RAG,id:'tell',vol:0.9,lead2:'flute',g:'old',by:'로시니',name:'빌헬름 텔 서곡',desc:'말 타고 달려가는 경주 같은 곡',bpm:134,bs:'1.5.1.5.',cp:'..xx..xx',cs:'gtr',dr:'k...k... ....s... h.hhh.hh',lead:'brass',
 ch:(a=>`${a} ${a} C#m C#m G#7 G#7 G#7 G#7 C#m C#m A A E E B7 B7 B7 B7 ${a}`)('E E E E E E B7 B7 E E E E E B7 E E'),
 mel:(a=>[a,up(a),'C#5 . C#5 C#5 E5 . C#5 C#5|D#5 . F#5 . G#5 . D#5 D#5|D#5 . D#5 D#5 F#5 . D#5 D#5|E5 . G#5 . C#6 . E5 E5|E5 . E5 E5 A5 . C#5 E5|G#5 . F#5 . E5 . G#5 .|F#5 . F#5 F#5 A5 . F#5 F#5|D#5 . F#5 . B5 . B4 B4',a].join('|'))('B4 . B4 B4 B4 . B4 B4|E5 . F#5 . G#5 . B4 B4|B4 . B4 B4 E5 . G#5 G#5|F#5 . D#5 . B4 . B4 B4|B4 . B4 B4 B4 . B4 B4|E5 . F#5 . G#5 . E5 G#5|B5 . . . . A5 G#5 F#5|E5 . G#5 . E5 . B4 B4')}
].map(s=>({tr:0,dr:'',vol:1,...s,band:1,mel:s.mel.split('|').flatMap(b=>b.trim().split(/\s+/)),ch:s.ch.split(' '),dr:(s.dr||'').split(' ')}));
SONGS.push(...BAND);
// 자동일 때 첫 화면에서 돌아가며 나오는 잔잔한 곡
const MENU=['walk','bossa','waltz','cat','entertainer'];
AUTO.chain.push('cat','blues','jump','cave','eswing');AUTO.cross.push('bossa','waltz','entertainer','cat','neon');AUTO.chosung.push('power','cancan','tell','jump','eswing');AUTO.idiom=['march','walk','detective','mountain','caprice','pathetique','cave','blues','saints','tell','funk','entertainer'];AUTO.slang.push('funk','neon','saints','entertainer','power');
