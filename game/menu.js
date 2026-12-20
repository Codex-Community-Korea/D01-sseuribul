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
const logo=layer(360,103,()=>{
  function stamp(pad,dy,color){
    [...'MAGA'].forEach((ch,k)=>letters[ch].forEach((row,j)=>[...row].forEach((b,i)=>{
      if(b==='1')rect(16+k*84+i*8-pad+Math.floor((8-j)*.7),9+j*8-pad+dy,8+pad*2,8+pad*2,color);
    })));
  }
  stamp(6,10,'#101234');stamp(6,4,'#101234');stamp(6,0,'#101234');
  stamp(2,8,'#a52a40');stamp(2,4,'#ee6130');stamp(2,0,'#fff0a5');
  const grad=c.createLinearGradient(0,9,0,81);
  ['#fffdeb','#fff8bd','#ffe979','#ffcc27','#ffad13'].forEach((color,i)=>grad.addColorStop(i/4,color));
  stamp(0,0,grad);
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<4;i++)rect(0,55+i*8,360,2,'#ff651a26');
});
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
  label(name,x+58,y+12,9,ink,'left');
  const s=fitText(str,12,w-17);
  label(str,x+8,y+29,s,ink,'left');
  rect(x+8,y+38,w-16,1,'#ded5ba');
  label(sub,x+8,y+46,9,accent,'left');
}
// Keep the button targets still while the chart moves behind them.
const logoLight=layer(360,103,()=>{});
function titleLogo(t){
  const y=5+Math.round(2*Math.sin(t*1.7));
  c.drawImage(logo,169,y,302,86);
  const beam=(t%5.6)*214-110;
  if(beam<460){
    const g=logoLight.getContext('2d');
    g.clearRect(0,0,360,103);
    g.globalCompositeOperation='source-over';
    g.drawImage(logo,0,0);
    g.globalCompositeOperation='source-in';
    const shine=g.createLinearGradient(beam,0,beam+78,28);
    for(const [x,a] of [[0,0],[.26,.18],[.39,.78],[.56,.78],[.58,.23],[.72,.35],[1,0]])
      shine.addColorStop(x,'rgba(255,255,217,'+a+')');
    g.fillStyle=shine;g.fillRect(0,0,360,103);
    c.save();c.globalCompositeOperation='screen';
    c.drawImage(logoLight,169,y,302,86);c.restore();
  }
  star(184,28+y,4+Math.round(2*Math.sin(t*3)));star(453,66+y,4,gold);
  label('MAKE ANTS GREAT AGAIN',320,93,13,white,'center',3);
}
function tickerWalk(t){
  const heights=[286,286,280,275,286,291,287,269,269,274,284,294,286,277,270,278];
  const top=i=>heights[(i%heights.length+heights.length)%heights.length];
  const pos=t*1.45,offset=Math.floor(pos);
  const x=74+Math.sin(t*.6)*23;
  const u=pos+x/TILE,step=Math.floor(u),phase=u-step;
  const hopping=top(step)-top(step+1)>7;
  for(let j=-1;j<=21;j++){
    const i=offset+j,xx=Math.round((i-pos)*TILE),y=top(i);
    const h=Math.abs(y-top(i-1))+11;
    candle(xx+1,y,29,h,y<top(i-1));
    if(i%3===1&&i>step)coin(xx+15,y-19+Math.sin(t*4+i)*2,t);
  }
  const jump=hopping?clamp((phase-.14)/.86,0,1):0;
  const f=hopping?jump:clamp((phase-.79)*5,0,1);
  const feet=top(step)+(top(step+1)-top(step))*f-4*jump*(1-jump)*32;
  const pose=jump>0?(jump<.5?'rise':'fall'):hopping&&phase<.14?'jump_prepare':'run';
  paintPlayer(x,feet,{pose,face:'normal',age:pose==='run'?t*.53:pose==='jump_prepare'?phase*2.25:(jump%0.5)*.64},89);
}
function title(t,best){
  const phase=t%28;
  const mix=clamp(Math.min(phase-17,28-phase)/1.4,0,1);
  if(mix>0)city(t*15,t,28);
  c.save();c.imageSmoothingEnabled=false;
  c.globalAlpha=1-mix;
  c.drawImage(monument,-5+Math.round(4*Math.sin(t*.31)),-2,650,319);
  c.restore();
  if(mix>0)rect(0,0,W,314,'rgba(6,11,32,'+(mix*.22)+')');
  titleLogo(t);
  panel(11,11,142,25,'#182650');trophy(20,16);
  label('BEST',43,24,9,gold,'left');label(won(best),145,24,9,white,'right');
  if(mix===1){
    const reel=['kospi','call','family','steps','rates','mars','우린 깐부잖아','reunion'];
    const e=EVENTS[reel[(Math.floor(t/28)*2+Number(phase>22.5))%reel.length]];
    showPortrait(e,165,112,114);
    speech(e.cast,e.title,'속보','장 시작 전  ·  미리보기',true,290,143,205);
  }else showPortrait(null);
  tickerWalk(t);
  box(124,230,392,73,'#070e25f5',6);
  label('챕터 01 · 검은 월요일',200,242,9,gold);
  label('무한 생존',334,242,9,'#a8f6ff');
  label('수동 러너',454,242,9,'#c3d8ff');
  arcadeButton(134,252,132,'매수 시작');
  arcadeButton(271,252,126,'랜덤워크','#7fcaff');
  secondary(402,256,104,'120초 도전');
  label('랜덤워크 최고 기록    '+stampTime(walkBest.time)+'   /   '+won(walkBest.assets),320,296,8,'#ffe5a2');
  rect(0,313,W,47,'#080f21');rect(0,313,W,2,'#364674');
  label('←  →  이동       SPACE  점프 · 2단 점프       ↓  숙이기 · 급강하       P  일시정지       M  소리',320,329,10,'#f1f4ff');
  label('ENTER   챕터 선택      /      R   랜덤워크      /      1인 플레이  ·  가상거래',320,349,8,'#9db6dd');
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
  label('M A G A     /     시 작 전   안 내',320,77,11,gold);
  label('이 게임의 인물과 대사, 시세는',320,118,15,white);
  label('풍자를 위해 각색한 허구입니다.',320,143,15,white);
  label('혹시라도 어떤 인물이 생각나신다면…',320,184,15,'#b5ceef');
  label('당신의 착각입니다!',320,222,28,gold,'center',4);
  arcadeButton(242,262,156,'메인으로');
}
