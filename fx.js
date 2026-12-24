// 말랑이 캐릭터, 조각 터짐, 색종이 (그림 파일 없음)
const calm=matchMedia('(prefers-reduced-motion: reduce)');
// 표정: idle, think, happy, sad
const face=(who,mood='idle')=>`<span class="face f${who} m-${mood}"><svg viewBox="0 0 48 44" aria-hidden="true"><path class="bd" d="M24 3C37 3 45 12 45 25c0 12-8 16-21 16S3 37 3 25C3 12 11 3 24 3z"/><g class="ey"><ellipse cx="17" cy="22" rx="2.6" ry="3.4"/><ellipse cx="31" cy="22" rx="2.600" ry="3.4"/></g><g class="eh"><path d="M13.500 23q3.500-4.500 7 0M27.500 23q3.500-4.500 7 0"/></g><path class="mo m1" d="M21 28.500q3 2.500 6 0"/><path class="mo m2" d="M19 27.500q5 8 10 0z"/><path class="mo m3" d="M20.500 31q3.500-3.500 7 0"/><circle class="ck" cx="11.500" cy="28" r="2.800"/><circle class="ck" cx="36.500" cy="28" r="2.800"/></svg></span>`;
const setFace=(el,mood,ms)=>{if(!el)return;const f=el.classList.contains('face')?el:el.querySelector('.face');if(!f)return;const k=[...f.classList].find(c=>c.startsWith('m-'));f.classList.remove(k);void f.offsetWidth;f.classList.add('m-'+mood);clearTimeout(f._t);if(ms)f._t=setTimeout(()=>setFace(f,f.dataset.base||'idle'),ms);else f.dataset.base=mood};
const FX={ps:[],raf:0,PAL:{0:['#a9cdfb','#d6e8ff','#7fb2f5'],1:['#fbb6c4','#ffdde4','#f590a5'],2:['#a9cdfb','#fbb6c4','#a8e6cc','#ffe08a','#cbbcff'],3:['#a8e6cc','#d3f3e6','#7fd4b0'],4:['#cbbcff','#e6dfff','#ab97f0']},
  init(){const c=this.c=document.createElement('canvas');c.id='fx';document.body.append(c);this.g=c.getContext('2d')},
  fit(){const d=Math.min(2,devicePixelRatio||1);if(this.c.width!==innerWidth*d||this.c.height!==innerHeight*d){this.c.width=innerWidth*d;this.c.height=innerHeight*d}this.g.setTransform(d,0,0,d,0,0)},
  add(p){if(this.ps.length<260)this.ps.push(p);if(!this.raf){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.run(t))}},
  run(t){const k=Math.min(3,(t-this.last)/16.7);this.last=t;this.fit();const g=this.g;g.clearRect(0,0,innerWidth,innerHeight);
    this.ps=this.ps.filter(p=>(p.l-=k)>0&&p.y<innerHeight+30);
    for(const p of this.ps){p.vy+=p.gr*k;p.vx*=Math.pow(p.dr,k);p.vy*=Math.pow(p.dr,k);p.x+=(p.vx+(p.sw?Math.sin(p.l/9+p.r)*p.sw:0))*k;p.y+=p.vy*k;p.r+=p.vr*k;
      g.save();g.globalAlpha=Math.min(1,p.l/14);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;const s=p.s;g.beginPath();
      if(p.k===0)g.roundRect(-s/2,-s/2,s,s,s*.3);else if(p.k===1)g.arc(0,0,s/2,0,7);else g.rect(-s/2,-s/4,s*Math.cos(p.l/7),s/2);g.fill();g.restore()}
    if(this.ps.length)this.raf=requestAnimationFrame(t=>this.run(t));else{this.raf=0;g.clearRect(0,0,innerWidth,innerHeight)}},
  burst(el,pal=2,n=16,pw=6){if(calm.matches||!el)return;const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,P=this.PAL[pal];
    for(let i=0;i<n;i++){const a=Math.random()*6.28,v=pw*(.4+Math.random()*.8);this.add({x:x+Math.cos(a)*b.width*.25,y:y+Math.sin(a)*b.height*.25,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,gr:.22,dr:.96,r:a,vr:(Math.random()-.5)*.3,s:6+Math.random()*8,l:32+Math.random()*16,k:i%2,c:P[i%P.length]})}},
  rain(){if(calm.matches)return;const P=this.PAL[2];for(let i=0;i<110;i++)setTimeout(()=>this.add({x:Math.random()*innerWidth,y:-12,vx:0,vy:2+Math.random()*2,gr:.03,dr:.99,sw:1.4,r:Math.random()*6,vr:.05,s:9+Math.random()*7,l:260,k:i%3,c:P[i%5]}),i*22)},
  plus(el,txt,cls=''){if(!el)return;const b=el.getBoundingClientRect(),d=document.createElement('div');d.className='plus '+cls;d.textContent=txt;d.style.left=b.x+b.width/2+'px';d.style.top=b.y+b.height/2+'px';document.body.append(d);setTimeout(()=>d.remove(),1000)},
  stamp(txt,cls=''){document.querySelector('.stamp')?.remove();const d=document.createElement('div');d.className='stamp '+cls;d.textContent=txt;document.body.append(d);setTimeout(()=>d.remove(),850)},
  again(el,c){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}};
FX.init();
