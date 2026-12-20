'use strict';
// One GIF element shared by the attract screen and the live news overlay.
function castPose(e,r){
  const left=e.left&&r.p.x>195&&!r.chase.active;
  const laser=e.skill==='laser',size=laser?143:e.cast.includes('&')?160:149;
  const lower=laser||e.lower||left;
  const slide=Math.round(42*(1-clamp(e.age/.22,0,1))**3);
  const y=laser?Math.round(139+29*Math.cos(e.age*Math.PI/1.03)):
    lower?309-size:66;
  const x=left?8-slide:584-size+slide;
  return {x,y,size,left,lower};
}
function showPortrait(e,x,y,size,left=false){
  if(!e?.portrait){portrait.hidden=true;return}
  if(portrait.dataset.id!==e.id){
    portrait.dataset.id=e.id;
    portrait.src=e.portrait;portrait.alt=e.cast;
  }
  const pose=[x,y,size,left].join('/');
  if(portrait.dataset.pose!==pose){
    portrait.dataset.pose=pose;
    Object.assign(portrait.style,{left:x/W*100+'%',top:y/H*100+'%',width:size/W*100+'%',height:size/H*100+'%',
      transform:left?'scaleX(-1)':'none',filter:'drop-shadow(0 3px 0 #050d21a0)'});
  }
  portrait.hidden=false;
}
function arcadeButton(x,y,w,name,color='#29dda1'){
  box(x,y+3,w,34,'#080f22',4);box(x,y,w,34,ink,4);
  box(x+2,y+2,w-4,30,'#fff2ab',3);
  box(x+3,y+3,w-6,28,'#13634d',2);
  rect(x+4,y+4,w-8,23,color);rect(x+6,y+4,w-12,2,'#ffffff8a');
  rect(x+5,y+24,w-10,3,'#0b162432');
  for(let j=0;j<6;j++)rect(x+15+j,y+10+j,2,12-2*j,ink);
  label(name,x+w/2+6,y+16,13,ink,'center',0,w-38);
}
function secondary(x,y,w,text){
  panel(x,y,w,26,'#1b2c51');label(text,x+w/2,y+13,10,white);
}
// Keep the faces, copper bevels and shadows in individual pixel layers.
const titleLetters=[...'MAGA'].map(ch=>layer(96,106,()=>{
  function stamp(pad,dx,dy,color){
    letters[ch].forEach((row,j)=>[...row].forEach((b,i)=>{
      if(b==='1')rect(7+i*8-pad+Math.floor((8-j)*.7)+dx,7+j*8-pad+dy,8+pad*2,8+pad*2,color);
    }));
  }
  for(let j=14;j>=0;j-=2)stamp(5,j>>1,j,'#080c20');
  for(let j=11;j>=1;j--)stamp(2,j>>1,j,j>7?'#89342b':j>4?'#c15419':'#f3911a');
  stamp(2,0,0,'#ffe79b');
  const grad=c.createLinearGradient(0,7,0,79);
  ['#fffde1','#fff4a8','#ffe572','#ffc92d','#ffac12'].forEach((color,i)=>grad.addColorStop(i/4,color));
  stamp(0,0,grad);
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<4;i++)rect(0,48+i*8,96,2,'#ff651a29');
}));
function speech(name,str,tag,sub,good,x,y,w){
  const accent=good?'#db2948':'#175ed0',paper='#fffae4';
  box(x-1,y+2,w+2,59,'#080e2b99',6);
  box(x,y,w,58,ink,5);box(x+2,y+2,w-4,54,paper,4);
  for(let j=0;j<6;j++){
    rect(x-2*j-2,y+30+j*2,4,20-2*j,ink);
    rect(x-2*j,y+32+j*2,4,16-2*j,paper);
  }
  box(x+7,y+6,46,13,accent,2);
  label(tag,x+30,y+12.5,9,'#fff');
  label(name,x+58,y+12,9,ink,'left',0,w-64);
  label(str,x+8,y+29,12,ink,'left',0,w-17);
  rect(x+8,y+38,w-16,1,'#ded5ba');
  label(sub,x+8,y+46,9,accent,'left');
}
// Keep the button targets still while the chart moves behind them.
const logoLight=layer(96,106,()=>{});
function titleLogo(t){
  const shine=logoLight.getContext('2d'),beam=(t%5.6)*206-94;
  c.save();c.imageSmoothingEnabled=false;
  titleLetters.forEach((letter,i)=>{
    const a=t*2.25-i*.85,x=168+i*76,y=5+Math.round(Math.sin(a)*3);
    const offset=beam-i*91;
    c.globalAlpha=.42;c.drawImage(letter,x+3,13,78,84);
    c.globalAlpha=1;c.drawImage(letter,x,y,78,84);
    if(offset>-80&&offset<100){
      shine.globalCompositeOperation='source-over';shine.clearRect(0,0,96,106);shine.drawImage(letter,0,0);
      shine.globalCompositeOperation='source-in';
      const g=shine.createLinearGradient(offset,0,offset+62,18);
      for(const [u,v] of [[0,0],[.34,.24],[.42,.85],[.62,.85],[.65,.2],[1,0]])
        g.addColorStop(u,'rgba(255,255,224,'+v+')');
      shine.fillStyle=g;shine.fillRect(0,0,96,86);
      c.drawImage(logoLight,x,y,78,84);
    }
  });
  c.restore();
  star(175,34+Math.round(Math.sin(t*2)*4),4+Math.round(2*Math.sin(t*3)));star(468,66,4,gold);
  label('MAKE ANTS GREAT AGAIN',320,95,13,white,'center',3);
}
function tickerWalk(t){
  const heights=[286,286,280,275,286,291,287,269,269,274,284,294,286,277,270,278];
  const top=i=>heights[(i%heights.length+heights.length)%heights.length];
  const pos=t*1.45,offset=Math.floor(pos);
  const x=68+Math.sin(t*.6)*(skin===1?10:21);
  const u=pos+x/TILE,step=Math.floor(u),phase=u-step;
  const hopping=top(step)-top(step+1)>7;
  for(let j=-1;j<=21;j++){
    const i=offset+j,xx=Math.round((i-pos)*TILE),y=top(i);
    const h=Math.abs(y-top(i-1))+11;
    candle(xx+1,y,29,h,y<top(i-1));
    if(i%3===1&&i>step)coin(xx+15,y-19+Math.sin(t*4+i)*2,t,1,false,i);
  }
  const jump=hopping?clamp((phase-.14)/.86,0,1):0;
  const f=hopping?jump:clamp((phase-.79)*5,0,1);
  const feet=top(step)+(top(step+1)-top(step))*f-4*jump*(1-jump)*32;
  const pose=jump>0?(jump<.5?'rise':'fall'):hopping&&phase<.14?'crouch':'run';
  paintPlayer(x,Math.min(feet,282),{pose,face:'normal',age:pose==='run'?t*.53:pose==='crouch'?phase*2.25:(jump%0.5)*.64},119);
}
function title(t,best){
  const phase=t%18;
  const mix=clamp(Math.min(phase-6,18-phase)/1.4,0,1);
  if(mix>0)city(t*15,t,28);
  c.save();c.imageSmoothingEnabled=false;
  c.globalAlpha=1-mix;
  c.drawImage(monument,-5+Math.round(4*Math.sin(t*.31)),-2,650,319);
  c.restore();
  if(mix>0)rect(0,0,W,314,'rgba(6,11,32,'+(mix*.22)+')');
  titleLogo(t);
  panel(11,11,142,25,'#182650');trophy(20,16);
  label('BEST',43,24,9,gold,'left');label(won(best),145,24,9,white,'right',0,68);
  if(mix===1){
    const reel=['kospi','call','family','steps','rates','mars','우린 깐부잖아','reunion'];
    const e=EVENTS[reel[(Math.floor(t/18)*2+Number(phase>12))%reel.length]];
    showPortrait(e,165,112,114);
    speech(e.cast,e.title,'속보','장 시작 전  ·  미리보기',true,290,143,205);
  }else showPortrait(null);
  tickerWalk(t);
  panel(10,283,133,26,'#152449');
  label('1 2 3',19,296,8,gold,'left');
  label(skins[skin],87,296,10,white,'center',2,65);
  label('▶',131,296,9,gold);
  box(154,230,332,73,'#070e25f5',6);
  label('챕터 01 · 검은 월요일',239,242,9,gold);
  label('무한 생존',400,242,9,'#a8f6ff');
  arcadeButton(164,252,151,'매수 시작');
  arcadeButton(325,252,151,'랜덤워크','#7fcaff');
  label('랜덤워크 최고 기록    '+stampTime(walkBest.time)+'   /   '+won(walkBest.assets),320,296,8,'#ffe5a2');
  rect(0,313,W,47,'#080f21');rect(0,313,W,2,'#364674');
  label('←  →  이동       SPACE  점프 · 2단 점프       ↓  숙이기 · 급강하       P  일시정지       M  소리',320,329,10,'#f1f4ff');
  label('ENTER   챕터 선택      /      R   랜덤워크      /      1인 플레이  ·  가상거래',320,349,8,'#9db6dd');
}
function chapterMenu(t,save){
  city(t*16,t,28);rect(0,0,W,H,'#060e28aa');
  label('CHAPTER   01',320,21,10,gold);
  label('검은 월요일',320,49,25,white,'center',4);
  label('15분 생존   /   → 전진   /   구간마다 자동 저장',320,75,10,'#bbe6ff');
  for(let i=0;i<4;i++){
    const x=23+150*i,y=93,meta=stages[i],cx=x+72,active=(save?.stage??0)===i;
    box(x,y+3,143,157,'#060b22',5);box(x,y,143,156,active?gold:'#495e8d',5);
    box(x+2,y+2,139,152,'#101b38',4);
    rect(x+4,y+4,135,89,['#17344b','#443348','#2b2751','#431f3a'][i]);
    for(let j=0;j<12;j++)rect(x+7+j*11,y+89-(j*13%30),8,4+j*13%30,'#0c112752');
    label(i===3?'FINAL':'STAGE 0'+(i+1),cx,y+14,10,meta.tint);
    if(i<3)villain(meta.actor,'chase',t,cx,y+89);
    else {
      for(let j=0;j<3;j++){
        c.save();c.translate(cx+(j-1)*36,y+(j===1?70:87));c.scale(.72,.72);
        villain(['bear','reaper','pig'][j],'chase',t,0,0);c.restore();
      }
    }
    label(meta.name,cx,y+107,12,white);
    label(meta.skill,cx,y+125,9,meta.tint,'center',0,134);
    label(stampTime(i*240)+' — '+stampTime(Math.min(900,(i+1)*240)),cx,y+143,9,'#b3c6ee');
    if(i<3){box(x+138,y+70,15,15,ink);label('▶',x+146,y+77,8,gold)}
    if(save&&i<save.stage)label('완료',x+120,y+14,8,'#79facd');
  }
  arcadeButton(224,268,192,save?'이어하기  '+stampTime(save.stage*240):'장 시작');
  secondary(28,274,84,'타이틀');
  if(save)secondary(477,274,134,'처음부터 도전');
  label(save?'♥'.repeat(save.hp)+'♡'.repeat(3-save.hp)+'   ·   저장 자산 '+won(save.total):'→ 누르면 전진   ·   ← 후진   ·   SPACE 점프   ·   ↓ 급강하',320,328,10,'#e5efff','center',3);
}
function notice(t){
  city(t*4,t,30);rect(0,0,W,H,'#04091af2');
  for(let x=20;x<620;x+=12){
    rect(x,44,6,3,'#425576');rect(x,314,6,3,'#425576');
  }
  for(const x of [42,598])for(const y of [71,288])star(x,y,4,gold);
  label('M A G A     /     시 작 전   안 내',320,77,11,gold);
  label('이 게임의 인물과 대사, 시세는',320,118,15,white);
  label('풍자를 위해 각색한 허구입니다.',320,143,15,white);
  label('혹시라도 어떤 인물이 생각나신다면…',320,184,15,'#b5ceef');
  label('우연의 일치입니다!',320,222,28,gold,'center',4);
  arcadeButton(242,262,156,'메인으로');
}
