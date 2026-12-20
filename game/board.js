'use strict';
// Seven-row quote digits keep separators and place values steady as prices change.
const glyphs={
  '0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14],
  '2':[14,17,1,2,4,8,31], '3':[30,1,1,14,1,1,30],
  '4':[2,6,10,18,31,2,2], '5':[31,16,16,30,1,1,30],
  '6':[14,16,16,30,17,17,14], '7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14], '9':[14,17,17,15,1,1,14],
  ':':[0,1,1,0,1,1,0], ',':[0,0,0,0,0,1,2], '.':[0,0,0,0,0,1,1],
  '+':[0,0,4,31,4,0,0], '-':[0,0,0,31,0,0,0],
  '%':[25,26,2,4,8,11,19], '₩':[0,17,21,31,21,10,10]
};
function digits(value,x,y,size,color,width,align='left'){
  const chars=[...value.replace('−','-')];
  const span=ch=>ch===','?3:ch===':'||ch==='.'?2:6;
  const count=chars.reduce((n,ch)=>n+span(ch),-1);
  const scale=Math.min(size*1.16,width/count);
  const start=x-(align==='center'?.5:align==='right'?1:0)*scale*count;
  let pos=0;
  type.fillStyle=color;
  const snap=n=>Math.round(n*3)/3;
  for(const ch of chars){
    const w=span(ch)-1;
    glyphs[ch]?.forEach((bits,row)=>{
      for(let i=0;i<w;i++)if(bits&(1<<(w-1-i))){
        const a=start+(pos+i)*scale,b=y+(row-3.5)*scale;
        type.fillRect(snap(a),snap(b),snap(a+scale)-snap(a),snap(b+scale)-snap(b));
      }
    });
    pos+=w+1;
  }
}
function news(e){
  const reply=e.age<e.replyUntil,bonus=!reply&&e.age<e.bonusUntil;
  const good=reply||bonus||e.kind==='bull'||e.kind==='cash';
  const str=reply?e.reply:bonus?'이걸 피하네? 배당금 받아요!':e.title;
  const color=good?'#13b781':'#ff4168';
  const x=402,y=166,w=167;
  type.clearRect(x-2,y-2,w+4,49);
  box(x-2,y-2,w+4,49,'#070d1d',2);
  rect(x,y,w,45,'#fffef4');rect(x,y,w,12,color);
  for(let i=0;i<6;i++)rect(x+78+i,y-1-i,12-i*2,1,'#fffef4');
  label(e.cast,x+5,y+6,8,'#fff','left',1,w-38);
  label(reply?'반격':bonus?'회피':good?'호재':'악재',x+w-5,y+6,8,'#fff','right',1);
  label(str,x+6,y+22,12,'#10182a','left',0,w-12);
  const sub=reply?'반격 성공!  +2 콤보':bonus?'보너스 금화 +30만 원':e.caption;
  label(sub,x+6,y+37,9,good?'#007551':'#bd244f','left',0,w-12);
}
const z2=n=>String(n).padStart(2,'0');
const stampTime=sec=>z2(Math.floor(sec/60))+':'+z2(Math.floor(sec%60));
function sessionMins(r){return 540+Math.floor(390*(r.walk?(r.t%900)/900:r.t/r.duration))}
const lifePattern=[
  '..oooo...oooo..',
  '.orrrro.orrrro.',
  'orwwrrrorrrrrro',
  'orwrrrrrrrrrrro',
  'orrrrrrrrrrrrso',
  'orrrrrrrrrrrsso',
  '.orrrrrrrrrsso.',
  '..orrrrrrrsso..',
  '...orrrrrsso...',
  '....orrrsso....',
  '.....orsso.....',
  '......oso......',
  '.......o.......'
];
const lifeIcons=[
  {o:'#8292af',r:'#121c30',s:'#121c30',w:'#121c30'},
  {o:'#ff8093',r:'#ff304e',s:'#b9093c',w:'#fff6dc'}
].map(colors=>layer(15,13,()=>sprite(lifePattern,colors,0,0)));
function eventCountdown(seconds,boss){
  const n=Math.ceil(seconds),pulse=Math.max(0,1-(n-seconds)*5);
  const x=479,y=(boss?115:73)-Math.round(2*pulse);
  const accent=n===1?'#ff9560':gold;
  box(x-1,y-1,104,30,'#070c1e',3);
  box(x,y,102,28,accent,2);
  box(x+1,y+1,100,26,'#101b33',2);
  label('다음 이벤트',x+9,y+13,9,white,'left',0,53);
  digits(String(n),x+73,y+13,1.8+.4*pulse,accent,14,'center');
  label('초',x+89,y+13,9,accent);
  rect(x+3,y+25,96*seconds/3,2,accent);
}
function hud(r){
  const dim='#aac1dd',gain='#4bf6b6',loss='#ff6582',light='#ecf5ff';
  const pnl=r.profit<0?loss:gain;
  const current=r.tiles[r.market],price=quote(current.y),diff=price-70000;
  const trend=diff<0?loss:gain;
  const remaining=r.walk?r.t:Math.ceil(r.duration-r.t);
  rect(0,0,W,45,'#0f1a2b');rect(0,45,W,17,'#0a1322');rect(0,44,W,1,'#2a3950');
  for(const x of [116,238,354])rect(x,5,1,34,'#304059');
  label('매매 수익률',10,8,8,dim,'left');
  digits((r.roi===0?'+':'')+pct(r),10,22,2.15,pnl,99);
  label(signed(shortWon(r.profit),r.profit),10,37,8,dim,'left');
  label('잔액',124,9,9,dim,'left');
  label('원금 '+shortWon(r.principal),231,9,8,dim,'right',0,80);
  digits(won(r.total),124,28,1.85,r.coinPulse>0?gold:light,106);
  digits(stampTime(remaining),296,18,2.55,light,98,'center');
  const progress=r.walk?'BEST  '+stampTime(walkBest.time):Math.floor(100*r.t/r.duration)+'%  ·  '+(r.stage===3?'FINAL':'STAGE '+(r.stage+1));
  label(progress,296,36,8,gold);
  label('개미전자',364,10,8,dim,'left');
  label(price.toLocaleString('ko-KR')+'   '+signed((diff/700).toFixed(2)+'%',diff),562,10,9,trend,'right',0,114);
  label(r.walk?'랜덤워크':stages[r.stage].name,364,29,12,white,'left',2);
  const next=r.walk?Math.min(r.nextEvent,r.nextVillain):r.chapter&&!r.news.length?Infinity:r.nextEvent;
  const seconds=next-r.t,wait=Math.ceil(seconds);
  const status=r.event?'속보 진행 중':r.fighting?'보스 출현':r.dangers.length?'공격 주의':wait>0&&wait<30?'다음 이벤트 '+wait+'초':'장중 '+stampTime(sessionMins(r));
  label(status,562,29,9,r.dangers.length?gold:dim,'right',0,105);
  for(let i=0;i<3;i++)c.drawImage(lifeIcons[Number(i<r.hp)],2+i*17,46);
  const ride=r.mount?.ride;
  if(ride==='rocket'||ride==='carpet')label(ride==='rocket'?'SPACE 꾹':'SPACE 연타',79,53,8,'#b0e1ff','center',0,54);
  else{
    const jumps=Number(r.p.ground||r.p.coyote>0)+Number(r.p.air);
    for(let i=0;i<2;i++)rect(54+i*8,49,6,8,i<jumps?'#b0e1ff':'#34405b');
    label('점프',80,53,8,dim,'left');
  }
  const o=quote(r.tiles[r.market-1].y);
  const spread=Math.max(25,Math.round(Math.abs(current.move)*3));
  const ticker='O '+o+'   H '+(Math.max(o,price)+spread)+'   L '+Math.max(1,Math.min(o,price)-spread)+'   C '+price;
  label(ticker,111,53,8,current.move>=0?gain:loss,'left',0,211);
  const info=r.mount?rides[ride].name+' 무적 '+(Math.ceil(r.mount.left*10)/10).toFixed(1)+'s':r.stalled>=1.25?'전진 경고!':r.fever?'FEVER '+r.fever.toFixed(1)+'s':r.combo+' COMBO   ×'+r.mult;
  label(info,388,53,9,r.mount&&r.mount.left>=1?'#86f9ff':r.mount||r.fever?gold:white,'center',0,119);
  label('장중 '+stampTime(sessionMins(r)),457,53,8,dim,'left');
  for(const [x,n,color] of [[535,5,'#ffde36'],[579,12,'#ff962c']]){
    rect(x,52,9,2,color);label('MA'+n,x+12,53,8,dim,'left');
  }
  rect(0,60,W,2,'#253449');rect(0,60,W*(r.walk?r.combo/30:r.t/r.duration),2,r.walk?gain:gold);
  const cityTime=r.chapter?r.travelCity:r.t;
  label(cityIndex(cityTime,18)?'NEW YORK  ·  월스트리트':'SEOUL  ·  남산타워',9,72,8,'#c3d6ea','left',2);
  if(r.chapter)chapterHud(r);
  else if(r.t<3.5&&!r.event&&!r.dangers.length)label('→ 전진    ← 후진    SPACE 점프    ↓ 숙이기',320,89,10,white,'center',3);
  if(r.event)news(r.event);
  else if(!r.end&&seconds>0&&seconds<=3)eventCountdown(seconds,r.fighting);
}
function chapterHud(r){
  for(const sec of [240,480,720])rect(W*sec/900,59,2,4,white);
  const stage=stages[r.stage],t=r.local;
  if(r.fighting){
    const final=r.stage===3,n=final?13:6,active=final?['곰 + 은행장','은행장 + 사신','사신 + 곰','전원 합동'][r.subphase-3]:'중간보스';
    panel(263,69,314,39,'#1d1630');
    label(final&&t<12?'FINAL BOSS  /  빌런 합체':stage.boss+'   ·   '+active,273,81,10,stage.tint,'left');
    label((n-r.counterNo)+' / '+n,565,81,9,white,'right');
    const step=294/n;
    for(let i=0;i<n;i++)rect(273+step*i,92,step-2,7,i<n-r.counterNo?'#fa4461':'#483348');
    if(final&&t>=168)label('강제청산 저지 성공!',320,143,18,gold,'center',4);
    else if(final&&t<12)label('최종 결전까지  '+Math.ceil(12-t),320,137,13,white,'center',3);
  }else if(t<3.6||t>=175&&t<180||t>=228){
    const title=t<3.6?'0'+(r.stage+1)+'   '+stage.name:t>=228?'배당 시간   +1 HP':'잠시 후   '+stage.boss;
    label(title,320,88,16,stage.tint,'center',4);
    label(t<3.6?stage.skill+'   /   → 전진':t>=228?'다음 구간 진입 시 저장':'공격 직전 경고를 확인하세요',320,106,9,white,'center',3);
  }
}
function drawBoss(r){
  const t=r.local,final=r.stage===3;
  if(!final&&(t<110||t>=228))return;
  const now=r.dangers.find(d=>d.boss&&!d.echo&&d.age<d.delay+.41);
  const hurt=r.t-r.counterAt;
  const bottom=enemyFoot(r,final?58:52);
  function part(actor,x,y,delay){
    const hot=now?.boss===actor;
    const age=hot?now.age-now.delay+(now.melee?.38:.4):-1;
    const fly=final?clamp((t-168-delay)/2,0,1):0;
    if(fly>=1)return;
    const arrive=final?clamp((t-delay)/1.4,0,1):clamp((t-110)/1.4,0,1);
    x+=hot?9:0;x-=(1-arrive)*150+fly*210;
    y+=enemyFoot(r,x)-bottom;
    if(hurt<.24)x-=Math.sin(hurt*13)*9;
    c.save();c.globalAlpha=now&&!hot?.65:1;
    villain(actor,age>=0?(now.melee?'melee':'throw'):'chase',age>=0?age:r.t,x,y);
    c.restore();
    if(hot&&age<0)star(x+20,y-61,5,gold);
  }
  if(final){
    const y=bottom+6;
    disc(59,y-71,57,'#f6487029');
    part('reaper',61,y-90,2.5);part('pig',60,y-44,1.25);part('bear',55,y,0);
  }else part(r.stageActor,52,bottom,0);
  if(hurt<.32){
    const x=r.p.x-(r.p.x-64)*hurt/.32;
    line(x,bottom-26,x+30,bottom-26,gold,3);star(x,bottom-25,6,white);
  }
}
