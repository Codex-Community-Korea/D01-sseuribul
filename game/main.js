'use strict';
const won=n=>(n<0?'−':'')+'₩'+Math.abs(Math.round(n)).toLocaleString('ko-KR');
const shortWon=n=>Math.abs(n)<10000?n.toLocaleString('ko-KR')+'원':Math.abs(n)>=1e8?(n/1e8).toFixed(2)+'억':Math.trunc(n/10000).toLocaleString('ko-KR')+'만';
const signed=(v,n)=>(n>0?'+':'')+v;
const pct=r=>signed(r.roi.toFixed(1)+'%',r.roi);
let portrait=$('portrait');
let state='notice',run,clock=0,best=0,acc=0,keys={},high=false;
const pressed=new Set(),touches=new Map();
function clearControls(){
  pressed.clear();touches.clear();keys={};
  if(run){run.tapAxis=0;run.p.buffer=0;run.p.secondPress=false}
}
function readControls(){
  keys={};
  for(const key of touches.values())keys[key]=true;
  for(const code of pressed)keys[map[code]]=true;
}
try{best=Number(localStorage.getItem('maga.d01.best'))||0}catch{}
function place(id,x,y,w,h){
  const el=$(id);el.hidden=false;
  Object.assign(el.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
}
place('mute',573,11,25,25);place('full',603,11,25,25);
let saved=getCheckpoint(),walkBest=walkRecords();
function action(id,text,x,y,w,h){
  place(id,x,y,w,h);$(id).ariaLabel=text;
}
const nickname=$('nickname'),register=$('register');
function registerName(){
  if(state!=='over'||!run.walk||!run.rank)return;
  walkBest.nickname=nickname.value=rankName(nickname.value);
  walkBest.rows[run.rank-1].nickname=walkBest.nickname;
  storeWalk(walkBest);
}
register.onclick=rankings;
nickname.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();register.onclick();
  }
};
function enter(next){
  if(!nickname.hidden)registerName();
  nickname.hidden=register.hidden=true;
  if(next!=='paused'&&!(state==='paused'&&next==='playing'))clearControls();
  state=next;acc=0;
  $('mute').hidden=$('full').hidden=state==='notice';
  for(const id of ['play','home','pause','extra','portrait','skin','rank'])$(id).hidden=true;
  $('pad').hidden=state!=='playing';
  if(state==='playing')action('pause','일시정지',600,322,31,25);
  if(state==='title'){
    clock=0;
    action('play','매수 시작',164,252,151,34);
    action('skin','캐릭터 변경 · '+skins[skin],10,283,133,26);
    action('extra','랜덤워크',325,252,151,34);
    action('rank','랜덤워크 랭킹',495,280,134,29);
  }
  if(state==='ranks'){
    action('home','타이틀로',124,297,102,26);
    action('play','랜덤워크 시작',335,293,174,34);
  }
  if(state==='chapters'){
    action('play',saved?'이어하기':'장 시작',224,268,192,34);
    action('home','타이틀',28,274,84,26);
    if(saved)action('extra','처음부터 도전',477,274,134,26);
  }
  if(state==='notice')action('play','메인으로',230,275,180,34);
  if(state==='paused'||state==='over'){
    if(state==='over'&&run.walk){
      action('rank','랜덤워크 랭킹',382,292,92,25);
      if(run.rank){
        place('nickname',243,215,134,26);place('register',381,215,71,26);
        nickname.value=walkBest.nickname;
      }
    }
    const y=state==='paused'?196:251;
    action('play',state==='paused'?'계속하기':'다시 도전',239,y,162,37);
    action('home','타이틀로',260,y+41,120,23);
  }
}
function begin(mode,point){
  if(mode==='chapter'){
    saved=point;persistStage(point);
    run=new ChapterRun(point,audio.sfx,s=>{saved=s;persistStage(s)});
  }else run=new RandomWalk(Math.random,audio.sfx);
  audio.sfx('start');enter('playing');
}

function play(){
  audio.unlock();
  if(state==='notice'){enter('title');return}
  if(state==='title')enter('chapters');
  else if(state==='ranks')begin('walk');
  else if(state==='chapters')begin('chapter',saved);
  else if(state==='paused')enter('playing');
  else if(state==='over')begin(run.walk?'walk':'chapter',run.end==='out'?run.checkpoint:null);
}
function rankings(){
  if(state!=='title'&&!(state==='over'&&run.walk))return;
  audio.unlock();enter('ranks');
}
function alternate(){
  audio.unlock();
  if(state==='title')begin('walk');
  else if(state==='chapters')begin('chapter');
}
function pauseGame(){
  if(state==='playing')enter('paused');
  else if(state==='paused')play();
}
function mute(){audio.unlock();audio.toggle();$('mute').ariaLabel=audio.muted?'소리 켜기':'소리 끄기'}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>{});
}
function changeSkin(index=(skin+1)%skins.length){
  skin=index;
  $('skin').ariaLabel='캐릭터 변경 · '+skins[skin];
  audio.sfx('coin',1);
}
for(const [id,action] of Object.entries({play,rank:rankings,skin:()=>changeSkin(),extra:alternate,pause:pauseGame,mute,full:fullscreen,home:()=>enter('title')})){
  $(id).onclick=e=>{e.currentTarget.blur();action()};
}
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',Space:'hold',ArrowUp:'hold',KeyW:'hold'};
window.addEventListener('keydown',e=>{
  if($('game').inert)return;
  if(e.target===nickname||e.target===register||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(k))return;
  if(map[k]||k==='Enter')e.preventDefault();
  if(e.repeat)return;
  if(k==='KeyM')mute();
  else if(k==='KeyF')fullscreen();
  else if(k==='Escape'&&['notice','chapters','ranks'].includes(state)){audio.unlock();enter('title')}
  else if(state==='title'&&/^Digit[123]$/.test(k))changeSkin(Number(k.at(-1))-1);
  else if(k==='KeyL')rankings();
  else if(state==='ranks'&&k==='KeyR')play();
  else if(state==='title'&&k==='KeyR')alternate();
  else if(k==='Escape'||k==='KeyP')pauseGame();
  else if(state!=='playing'&&(k==='Space'||k==='Enter'))play();
  else if(state==='playing'&&map[k]){
    pressed.add(k);readControls();
    if(map[k]==='hold')run.jump();
    if(map[k]==='left'||map[k]==='right')run.steer(map[k]);
  }
});
window.addEventListener('keyup',e=>{if(pressed.delete(e.code))readControls()});
$('world').onpointerdown=e=>{
  if(state==='notice'){audio.unlock();enter('title');return}
  if(state==='playing'){
    const bounds=e.target.getBoundingClientRect();
    const down=bounds&&e.pointerType!=='mouse'&&e.clientX-bounds.left<bounds.width*.38;
    touches.set(e.pointerId,down?'down':'hold');readControls();
    if(!down)run.jump();
    e.target.setPointerCapture(e.pointerId);
  }
};
for(const direction of ['left','right']){
  $(direction).onpointerdown=e=>{
    if(state!=='playing')return;
    touches.set(e.pointerId,direction);readControls();run.steer(direction);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
}
window.onpointerup=window.onpointercancel=window.onlostpointercapture=e=>{
  if(touches.delete(e.pointerId))readControls();
};
function loseFocus(){
  clearControls();
  if(state==='playing')enter('paused');
}
window.onblur=loseFocus;
document.onvisibilitychange=()=>{if(document.hidden)loseFocus()};
function overlay(){
  rect(0,0,W,H,'#080b25b8');
  if(state==='paused'){
    panel(155,74,330,207,'#1b2349');
    label('일시정지',320,109,20,gold);
    label('← 후진   → 전진   SPACE 2단 점프   ↓ 급강하',320,146,11,white,'center',0,308);
    label(run.walk?'랜덤워크  ·  생존 '+stampTime(run.t)+'  /  최고 '+stampTime(walkBest.time):stages[run.stage].name+'  /  '+stampTime(run.t)+'  ·  15:00',320,171,11,'#c7d9ff','center',0,308);
    button(196,'계속하기');label('타이틀로',320,249,11);
  }else{
    panel(142,21,356,316,'#182448');
    if(run.walk)secondary(382,292,92,'L  랭킹 보기');
    label(run.walk?'랜덤워크  ·  '+(run.rank?run.rank+'위':'생존 종료'):run.end==='clear'?'장 마감  ·  완주 성공':'장 마감  ·  체력 소진',320,49,15);
    label(high?'NEW BEST':run.walk?'생존 시간':'최종 자산',320,79,10,gold);
    label(run.walk?rankTime(run.t):won(run.total),320,104,23,gold,'center',0,315);
    rect(173,125,294,1,'#626997');
    const rows=run.walk?[
      ['최장 생존',stampTime(walkBest.time)],['종료 자산',won(run.total)],
      ['최고 종료 자산',won(walkBest.assets)],['빌런 출현',run.encounters+'회'],['최대 콤보',run.peak+' COMBO']
    ]:[['투입 원금',won(run.principal)],['수익금',signed(won(run.profit),run.profit)],['수익률',pct(run)],['생존 시간',run.t.toFixed(1)+'초'],run.chapter?['무피격 반격',run.perfect+' / 31']:['최대 콤보',run.peak+' COMBO']];
    if(run.walk&&run.rank){
      rows.pop();label('닉네임',175,228,11,'#c6d8ff','left');
    }
    rows.forEach(([a,b],i)=>{
      const y=143+i*(run.walk&&run.rank?19:21);
      label(a,175,y,11,'#c6d8ff','left');
      label(b,465,y,12,!run.walk&&(i===1||i===2)?(run.profit>=0?'#ff9498':'#78dcff'):white,'right',0,191);
    });
    button(251,run.chapter&&run.end==='out'&&run.checkpoint?'구간 재도전':'다시 도전');label('타이틀로',320,304,11);
  }
}
let last=performance.now(),knockout=0;
function advanceGame(elapsed){
  // Keep brief stalls on the game clock. Bound work and spread the backlog
  // over subsequent frames instead of replaying a long freeze in one paint.
  acc=Math.min(.5,acc+elapsed);
  const budget=Math.min(12,Math.ceil(elapsed/STEP)+1);
  for(let i=0;i<budget&&acc>=STEP&&!run.end;i++){
    run.step(STEP,keys);acc-=STEP;
  }
}
function frame(now){
  const elapsed=Math.max(0,(now-last)/1000);last=now;
  const dt=Math.min(.1,elapsed);
  if(state==='playing'){
    advanceGame(elapsed);
    if(run.end){
      if(run.walk){
        high=run.t>walkBest.time;walkBest=saveWalk(run,walkBest);
      }else{
        high=run.total>best;best=Math.max(best,run.total);
        try{localStorage.setItem('maga.d01.best',best)}catch{}
      }
      knockout=.85;enter('knockout');
    }else audio.music(run);
  }
  if(state==='knockout'){
    knockout-=dt;
    if(knockout<=0)enter('over');
  }
  front.clearRect(0,0,W,H);type.clearRect(0,0,W,H);
  clock+=dt;
  if(state==='title'||state==='chapters'||state==='ranks')audio.music(null);
  if(state==='title')title(clock,best);
  else if(state==='chapters')chapterMenu(clock,saved);
  else if(state==='ranks')rankMenu(clock,run?.walk?run.rank:0);
  else if(state==='notice')notice(clock);
  else if(run.ascension){
    showPortrait(null);drawHeaven(run);
    if(state==='paused'){type.clearRect(0,0,W,H);overlay()}
  }else {
    if(state==='playing'&&run.event){
      const {x,y,size,left}=castPose(run.event,run);
      const opacity=left&&(run.chase.active||run.p.x<x+size+25) ? .3 : 1;
      showPortrait(run.event,x,y,size,left,0,opacity);
    }else showPortrait(null);
    drawRun(run,run.t,.85-knockout);
    if(state==='playing'&&run.gift)drawBlessing(run.gift);
    if(state==='playing'||state==='knockout')hud(run);
    else {type.clearRect(0,0,W,H);overlay()}
  }
  if(state!=='notice')controls(state==='playing');
  requestAnimationFrame(frame);
}
enter('notice');
async function startWhenReady(){
  try{
    await prepareGame();
  }catch(error){
    console.error('게임 준비 실패',error);
    $('boot').querySelector('small').textContent='게임을 불러오지 못했어요.';
    $('retry').hidden=false;
    $('retry').onclick=()=>location.reload();
    return;
  }
  $('boot').remove();
  $('game').inert=false;
  last=performance.now();
  requestAnimationFrame(frame);
}
requestAnimationFrame(startWhenReady);
