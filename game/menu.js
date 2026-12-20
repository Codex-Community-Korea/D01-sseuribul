'use strict';
// One GIF element shared by the attract screen and the live news overlay.
function showPortrait(e,x,y,size){
  if(!e?.portrait){portrait.hidden=true;return}
  const id=e.id+'-'+x;
  if(portrait.dataset.id!==id){
    portrait.dataset.id=id;
    portrait.src=e.portrait;portrait.alt=e.cast;
    Object.assign(portrait.style,{left:x/W*100+'%',top:y/H*100+'%',width:size/W*100+'%',height:size/H*100+'%'});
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
  label(name,x+w/2+6,y+16,13,ink);
}
function secondary(x,y,w,text){
  panel(x,y,w,26,'#1b2c51');label(text,x+w/2,y+13,10,white);
}
function title(t,best){
  city(t*68,t,24);
  const y=290;
  rect(0,0,W,H,'#090d242b');
  c.drawImage(logo,140,19);
  star(148,54,5+Math.round(2*Math.sin(t*3)));star(480,86,5,gold);
  star(457,27,3);star(167,114,3);
  label('MAKE ANT GREAT AGAIN',320,131,14,white,'center',3);
  arcadeButton(231,153,178,'챕터 선택');
  secondary(258,197,124,'120초 도전');
  panel(11,11,142,25,'#182650');trophy(20,16);
  label('BEST',43,24,9,gold,'left');label(won(best),145,24,9,white,'right');
  for(let j=-1;j<21;j++){
    const x=j*TILE-Math.floor(t*76%TILE);
    candle(x,y,TILE,23,(j+Math.floor(t*76/TILE))%7!==2);
    rect(x+4,y+16,TILE-7,1,'#fff5ad75');
  }
  const walk=136+Math.sin(t*.76)*33;
  paintPlayer(walk,y,{pose:'run',face:t%6<2?'glance':'classic',age:t*.67},120);
  for(let i=0;i<4;i++)coin(187+(i*46+184-t*76%184)%184,y-16+Math.sin(t*5+i)*2,t);
  const reel=['kospi','call','family','steps','rates','mars','우린 깐부잖아','reunion'];
  const e=EVENTS[reel[Math.floor(t/6)%reel.length]];
  if(t%6<4.7){
    showPortrait(e,371,207,83);
    speech(e.cast,e.title,'속보','장 시작 전  ·  미리보기',true,456,220,176);
  }else showPortrait(null);
  rect(0,313,W,47,'#080f21');rect(0,313,W,2,'#364674');
  label('SPACE   점프 · 2단 점프       ↓   숙이기 · 급강하       P   일시정지       M   소리',320,329,10,'#f1f4ff');
  label('ENTER   챕터 선택      /      1인 플레이  ·  가상거래',320,349,8,'#9db6dd');
}
function chapterMenu(t,save){
  city(t*16,t,28);rect(0,0,W,H,'#060e28aa');
  label('CHAPTER   01',320,21,10,gold);
  label('검은 월요일',320,49,25,white,'center',4);
  label('15분 생존   /   자동 전진   /   구간마다 자동 저장',320,75,10,'#bbe6ff');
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
    label(meta.skill,cx,y+125,9,meta.tint);
    label(stampTime(i*240)+' — '+stampTime(Math.min(900,(i+1)*240)),cx,y+143,9,'#b3c6ee');
    if(i<3){box(x+138,y+70,15,15,ink);label('▶',x+146,y+77,8,gold)}
    if(save&&i<save.stage)label('완료',x+120,y+14,8,'#79facd');
  }
  arcadeButton(224,268,192,save?'이어하기  '+stampTime(save.stage*240):'장 시작');
  secondary(28,274,84,'타이틀');
  if(save)secondary(477,274,134,'처음부터 도전');
  label(save?'체력 '+save.hp+'   ·   저장 자산 '+won(save.total):'SPACE 점프   ·   ↓ 급강하   ·   터치 화면은 왼쪽을 눌러 숙이기',320,328,10,'#e5efff','center',3);
}
function notice(t){
  city(t*4,t,30);rect(0,0,W,H,'#04091af2');
  for(let x=20;x<620;x+=12){
    rect(x,44,6,3,'#425576');rect(x,314,6,3,'#425576');
  }
  for(const x of [42,598])for(const y of [71,288])star(x,y,4,gold);
  label('M A G A     /     개 장   안 내',320,77,11,gold);
  label('이 게임의 인물과 대사, 시세는',320,118,15,white);
  label('풍자를 위해 각색한 허구입니다.',320,143,15,white);
  label('혹시라도 어떤 인물이 생각나신다면…',320,184,15,'#b5ceef');
  label('당신의 착각입니다!',320,222,28,gold,'center',4);
  arcadeButton(242,262,156,'게임 시작');
}

