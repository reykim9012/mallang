// 직접 작곡한 노래들. mel: 8분음표 128칸(16마디), ch: 마디별 화음, tr: 반음 올림
// lead 음색 bell/chip/pluck/whistle, bass 0=느긋 1=질주 2=행진, drum: k 쿵 s 짝 h 칫 (한 마디 8칸)
const SONGS=[
{id:'walk',name:'말랑 산책',desc:'느긋하고 포근한 곡',bpm:112,tr:0,lead:'bell',bass:0,drum:'h.h.h.h.',
 ch:'C C F G C Am Dm C F C F G F C G C',
 mel:`E5 G5 . G5 A5 G5 E5 .|C5 D5 E5 . G5 . . .|F5 A5 . A5 G5 F5 E5 .|D5 E5 F5 . D5 . . .|E5 G5 . G5 A5 G5 C6 .|B5 A5 G5 . E5 . . .|F5 E5 D5 . G5 . B4 .|C5 . E5 . C5 . . .|A5 . C6 . A5 G5 F5 .|G5 . E5 . C5 . . .|F5 . A5 . G5 F5 E5 .|D5 E5 D5 . G4 . . .|A5 . C6 . D6 C6 A5 .|G5 A5 G5 E5 C5 . . .|D5 . F5 . E5 . D5 .|C5 . G5 . C6 . . .`},
{id:'jelly',name:'통통 젤리',desc:'통통 튀는 신나는 곡',bpm:138,tr:0,lead:'chip',bass:0,drum:'k.s.k.sh',
 ch:'C Am F G C Am Dm G F G Em Am F G C C',
 mel:`C5 . E5 G5 . E5 G5 .|A5 . E5 C5 . E5 A5 .|F5 . A5 C6 . A5 F5 .|G5 A5 G5 F5 D5 . B4 .|C5 . E5 G5 . E5 C6 .|A5 . C6 A5 . E5 C5 .|D5 F5 A5 . F5 D5 F5 .|G5 . B5 . D6 . G5 .|A5 A5 . C6 A5 . F5 .|B5 B5 . D6 B5 . G5 .|G5 G5 . B5 G5 . E5 .|A5 . C6 . E6 . A5 .|F5 G5 A5 . C6 . A5 .|G5 A5 B5 . D6 . B5 .|C6 . G5 . E5 . G5 .|C6 . . C6 . . . .`},
{id:'race',name:'씽씽 질주',desc:'달리는 듯 빠른 곡',bpm:158,tr:2,lead:'chip',bass:1,drum:'khshkhsh',
 ch:'Am F C G Am F G G F G C Am F G Am Am',
 mel:`A5 . A5 B5 C6 . B5 A5|F5 . A5 . C6 . A5 .|G5 . E5 G5 C6 . G5 .|B5 A5 G5 . D5 . G5 .|A5 . A5 B5 C6 . D6 C6|A5 . F5 A5 C6 . F6 .|D6 . B5 . G5 A5 B5 .|D6 . . D6 . D6 D6 .|C6 . . A5 . . F5 A5|D6 . . B5 . . G5 B5|E6 . . C6 . . G5 C6|E6 D6 C6 B5 A5 . E5 .|F5 A5 C6 . F6 . C6 .|G5 B5 D6 . G6 . D6 .|E6 . C6 . A5 . C6 .|A5 . A5 . A5 . . .`},
{id:'detective',name:'두근두근 탐정',desc:'살금살금 긴장되는 곡',bpm:126,tr:0,lead:'pluck',bass:2,drum:'k.h.s.hh',
 ch:'Am Am Dm E Am Am E Am F C Dm E F Dm E Am',
 mel:`A4 . C5 . E5 . C5 .|A4 C5 E5 . A5 . E5 .|D5 . F5 . A5 . F5 .|E5 . G#5 . B5 . . .|C6 . B5 A5 . E5 . C5|A5 . E5 . C5 D5 E5 .|G#5 . E5 . B4 . D5 .|C5 . A4 . A4 . . .|F5 . F5 A5 . F5 . C5|E5 . E5 G5 . E5 . C5|D5 . F5 . D5 E5 F5 .|E5 . B4 . E5 . G#5 .|A5 . F5 . C5 . F5 .|D5 F5 A5 . F5 . D5 .|E5 . G#5 B5 . G#5 E5 .|A5 . E5 . A5 . . .`},
{id:'march',name:'솜사탕 행진',desc:'놀이공원 같은 밝은 곡',bpm:128,tr:5,lead:'whistle',bass:2,drum:'k.s.k.ss',
 ch:'C F C G C F G C Am Em F C Dm G C C',
 mel:`G5 . E5 . C5 . E5 .|F5 . A5 . F5 . . .|E5 F5 G5 . E5 . C5 .|D5 . G4 . B4 . D5 .|G5 . E5 . C5 . G5 .|A5 . C6 . A5 . F5 .|G5 F5 D5 . B4 . D5 .|C5 . E5 . C5 . . .|A5 . . E5 A5 . C6 .|B5 . . G5 E5 . G5 .|A5 . . F5 C5 . F5 .|G5 . E5 . C5 . . .|D5 E5 F5 . A5 . F5 .|G5 A5 B5 . D6 . B5 .|C6 . G5 . E5 . C5 .|C5 . C5 . C5 . . .`}
].map(s=>({...s,mel:s.mel.split('|').flatMap(b=>b.trim().split(/\s+/)),ch:s.ch.split(' ')}));
// 자동일 때 게임마다 어울리는 곡 중에서 골라 튼다
const AUTO={chain:['jelly','detective'],cross:['walk','march','detective'],chosung:['race','jelly']};
