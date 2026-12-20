'use strict';
// The packed row has eight original poses, with the prop extended in pose 4.
function newsFrame(e,previewTime){
  if(e.age==null)return Math.floor(previewTime*4.5)%8;
  const t=e.age;
  if(t<e.replyUntil)return t<e.replyUntil-.7?5:6;
  let beat=e.liftIcon ? .26 : .48;
  switch(e.skill){
    case 'heart': beat=.24;break;
    case 'laser': beat=1.38+2.06*Math.min((e.volleys??2)-1,Math.floor((t+.14)/2.06));break;
    case 'salvo': {
      const count=e.rockets??3;
      const i=Math.min(count-1,Math.floor((t+.22)/1.31));
      beat=i===count-1?3.02+(count-3)*1.31:.35+i*1.31;
      break;
    }
    case 'boomerang': beat=.35;break;
    case 'earbuds': beat=.86;break;
    case 'hammer': beat=.56;break;
    case 'stamp': beat=.7;break;
    case 'friends': beat=.55+.73*Math.min(3,Math.floor((t+.05)/.73));break;
    case 'duel': if(t>1.9)beat=2.42;break;
    default: if((e.followUp||e.skill==='turn')&&t>secondBeat-.5)beat=secondBeat;
  }
  const delta=t-beat;
  if(delta<0)return clamp(Math.floor((delta+.44)*4/.44),0,3);
  // The pressed button is later in the supplied sequence than the raised props.
  if(e.id==='launch'&&delta<.25)return 6;
  if(e.skill==='hammer')return t<1.55?4:0;
  if(e.afterThrow&&delta>=0)return delta<.14?2:delta<.26?3:delta<.86?4:5;
  if(e.healIcon==='chicken'&&delta>.08)return 7;
  if(e.skill==='phone'||e.skill==='earbuds')return Math.min(7,4+Math.floor(delta/.06));
  if(e.skill==='friends')return delta<.23?4:delta<.36?5:6;
  if(e.skill==='turn'||e.followUp||e.skill==='duel')return delta<.58?4:delta<.95?5:delta<1.28?6:7;
  return delta<.4?4:delta<.68?5:delta<1.08?6:7;
}
function castPose(e,r){
  const left=e.left;
  const laser=e.skill==='laser',size=laser?134:e.duo?160:149;
  const lower=laser||e.lower||left;
  const slide=Math.round(42*(1-clamp(e.age/.22,0,1))**3);
  const y=laser?Math.round(151+43*Math.cos(e.age*Math.PI/1.03)):
    lower?309-size:109;
  const x=left?8-slide:584-size+slide;
  return {x,y,size,left,lower};
}
function showPortrait(e,x,y,size,left=false,previewTime=0,opacity=1){
  if(!e?.portrait){portrait.hidden=true;return}
  const sheet=e.afterThrow&&e.age>=.48&&!e.replyAt?EVENTS[e.afterThrow]:e;
  if(portrait.dataset.id!==e.id||portrait.dataset.sheet!==sheet.id){
    portrait.dataset.id=e.id;
    portrait.dataset.sheet=sheet.id;
    portrait.src=sheet.portrait;portrait.alt='';
  }
  const frame=newsFrame(e,previewTime);
  if(portrait.style.opacity!==String(opacity))portrait.style.opacity=String(opacity);
  if(portrait.dataset.frame!==String(frame)){
    portrait.dataset.frame=String(frame);
    portrait.style.objectPosition=(frame*100/7)+'% center';
  }
  // Hand the visible prop off to the foreground exactly once.
  let mask='none';
  if(e.skill==='hammer'&&frame===4&&e.age>=.78)
    mask='polygon(34% 0,100% 0,100% 100%,0 100%,0 71%,32% 71%,32% 55%,34% 55%)';
  if(e.skill==='boomerang'&&e.age>=.35)mask='polygon(0 0,67% 0,67% 27%,100% 27%,100% 100%,0 100%)';
  if(e.id==='mars'&&e.age>=.26)mask='polygon(0 0,69% 0,69% 34%,100% 34%,100% 100%,0 100%)';
  if(e.id==='stockRocket'&&e.age>=.26)mask='polygon(0 0,69% 0,69% 43%,64% 57%,100% 57%,100% 100%,0 100%)';
  if(e.skill==='sundae'&&e.age>=.48)mask='polygon(0 0,67% 0,67% 49%,100% 49%,100% 100%,0 100%)';
  const pose=[x,y,size,left,mask].join('/');
  if(portrait.dataset.pose!==pose){
    portrait.dataset.pose=pose;
    Object.assign(portrait.style,{left:x/W*100+'%',top:y/H*100+'%',width:size/W*100+'%',height:size/H*100+'%',
      clipPath:mask,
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
function speech(str,x,y,w){
  const accent='#db2948',paper='#fffae4';
  box(x-1,y+2,w+2,59,'#080e2b99',6);
  box(x,y,w,58,ink,5);box(x+2,y+2,w-4,54,paper,4);
  for(let j=0;j<6;j++){
    rect(x-2*j-2,y+30+j*2,4,20-2*j,ink);
    rect(x-2*j,y+32+j*2,4,16-2*j,paper);
  }
  box(x+7,y+6,46,14,accent,2);
  label('속보',x+30,y+13,9,'#fff');
  label('장 시작 전  ·  미리보기',x+w-9,y+13,9,ink,'right',0,w-68);
  rect(x+8,y+24,w-16,1,'#ded5ba');
  label(str,x+w/2,y+39,13,ink,'center',0,w-17);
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
  // Anchor the runner to one contact line and drive the cycle from ground travel.
  const distance=t*108,x=70,y=262;
  const frame=Math.floor(distance/8)%12;
  const feet=[[111,112,112,112,112,112,111,112,112,112,112,112],
    [112,112,112,112,112,112,112,112,111,110,110,111],
    [111,111,111,111,111,111,111,111,111,111,111,111]];
  for(let j=0;j<=21;j++){
    const xx=j*TILE-Math.round(distance%TILE),slot=Math.floor(distance/TILE)+j;
    const up=(slot*7%11)<6;
    rect(xx,y,TILE-1,11,up?'#ed3c61':'#267adc');
    rect(xx,y,TILE-1,2,up?'#ffa6ad':'#90e5ff');
    for(let k=0;k<3;k++)rect(xx+15-k,y+(up?4+k:8-k),2+2*k,2,up?'#a31445':'#124eac');
  }
  const scale=skin===0?1:skin===1?1.23:1.30;
  paintPlayer(x,y+(112-feet[skin][frame])*119*scale/128,{pose:'run',face:'normal',age:(frame+.01)*motions.run.ms/1000},119);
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
    showPortrait(e,165,112,114,false,t);
    speech(e.title,290,143,205);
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
  panel(495,280,134,29,'#283254');trophy(503,286);
  label('L   생존 랭킹',574,295,11,gold);
  rect(0,313,W,47,'#080f21');rect(0,313,W,2,'#364674');
  label('←  →  이동       SPACE  점프 · 2단 점프       ↓  숙이기 · 급강하       P  일시정지       M  소리',320,329,10,'#f1f4ff');
  label('ENTER   챕터 선택      /      R   랜덤워크      /      1인 플레이  ·  가상거래',320,349,8,'#9db6dd');
}
const rankTime=t=>stampTime(t)+'.'+z2(Math.floor(t*100+1e-6)%100);
function rankMenu(t,current){
  city(t*12,t);c=front;
  rect(0,0,W,H,'#060d25a6');
  panel(92,17,456,324,'#111f3a');
  trophy(116,33);
  label('랜덤워크  생존 랭킹',145,42,16,gold,'left',2);
  label('TOP 10',521,43,9,'#b7dbff','right');
  const dim='#a6c4ec';
  rect(110,60,420,21,'#26395b');
  label('순위',143,71,9,dim);
  label('닉네임',232,71,9,dim);
  label('생존시간',335,71,9,dim);
  label('최종자산',510,71,9,dim,'right');
  for(let i=0;i<10;i++){
    const row=walkBest.rows[i],here=current===i+1;
    const y=92+i*18,medal=[gold,'#cde4ff','#ffac80'][i]||dim;
    rect(110,y-9,420,17,here?'#105349':i%2?'#132744':'#0b192e');
    if(here)rect(110,y-9,3,17,'#44ffd6');
    if(i<3){
      rect(123,y-5,5,10,medal);rect(121,y-3,9,6,medal);
      rect(123,y-3,2,3,white);
    }
    label(z2(i+1),146,y,10,medal);
    if(here)label('최근',174,y,8,'#76ffd1');
    label(row?row.nickname:'―',232,y,10,row?white:'#496284','center',0,90);
    label(row?rankTime(row.time):'--:--.--',335,y,10,row?'#88dfff':'#496284','center',0,86);
    label(row?won(row.assets):'―',510,y,10,row?medal:'#496284','right',0,141);
  }
  label(walkBest.rows.length?'생존 시간이 같으면 최종 자산이 많은 순으로 표시합니다':'랜덤워크에서 첫 기록을 남겨 보세요!',320,276,9,dim);
  secondary(124,297,102,'ESC  타이틀');
  arcadeButton(335,293,174,'랜덤워크 시작','#7fcaff');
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
  rect(0,0,W,H,'#000');
  label('이 게임의 인물과 대사, 시세는',320,118,13,'#eeeeef');
  label('풍자를 위해 각색한 허구입니다.',320,142,13,'#eeeeef');
  label('혹시라도 어떤 인물이 생각나신다면…',320,187,13,'#eeeeef');
  label('우연의 일치입니다!',320,215,17,'#ffe5a0');
  label('클릭 또는 Enter로 계속',320,292,10,'#adb1bc');
}
