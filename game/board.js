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
  const scale=Math.min(size,width/count);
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
  const title=reply?e.reply:bonus?'이걸 피하네? 배당금 받아요!':e.title;
  const caption=reply?(e.bonus?'반격 성공!  +15만 원  ·  +2 콤보':'반격 성공!  +2 콤보'):bonus?'보너스 금화  +30만 원':e.caption;
  speech(e.cast,title,reply?'반송 완료':bonus?'회피 성공':good?'호재':'속보',caption,good,376,69,210);
}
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
function fitText(text,size,width){
  type.font='700 '+size+'px Galmuri';
  return Math.min(size,Math.floor(size*width/type.measureText(text).width*3)/3);
}
const z2=n=>String(n).padStart(2,'0');
const stampTime=sec=>z2(Math.floor(sec/60))+':'+z2(Math.floor(sec%60));
function sessionMins(r){return 540+Math.floor(390*r.t/r.duration)}
function hud(r){
  const dim='#a8c4e2',gain='#ff637a',loss='#65aeff',light='#f2f6ff';
  const pnl=r.profit===0?light:r.profit>0?gain:loss;
  const left=Math.max(0,Math.ceil(r.duration-r.t));
  const price=quote(r.tiles[r.market].y),diff=price-70000,up=diff>=0;
  const marketColor=diff===0?light:up?gain:loss;
  rect(0,0,W,42,'#101a34');rect(0,42,W,18,'#081228');rect(0,41,W,1,'#334967');
  for(const x of [157,272,375,459,536])rect(x,6,1,29,'#324665');
  label('개미전자',10,11,10,light,'left');
  label('KOSPI · 가상',149,11,8,dim,'right');
  digits(price.toLocaleString('ko-KR'),10,28,2.25,marketColor,79);
  label((diff===0?'':up?'▲ ':'▼ ')+Math.abs(diff/700).toFixed(2)+'%',148,28,9,marketColor,'right');
  label('총자산',167,11,8,gold,'left');
  label('원금 '+shortWon(r.principal),265,11,7.5,dim,'right');
  digits(won(r.total),167,28,1.95,r.coinPulse>0?gold:light,98);
  label('수익률',282,11,8,dim,'left');
  label(signed(shortWon(r.profit),r.profit),367,11,8,pnl,'right');
  digits(pct(r),282,28,1.9,pnl,84);
  label(left<=10?'장 마감 임박':'남은 시간',417,10,8,left<=10?gold:dim);
  digits(stampTime(left),417,28,2.2,left<=10?gain:light,74,'center');
  label('체력',498,10,8,dim);
  for(let i=0;i<3;i++)heart(466+i*22,18,2,i<r.hp);
  label(r.fever?'FEVER '+r.fever.toFixed(1)+'s':r.combo+' COMBO',10,51,9,white,'left');
  const charge=r.fever?r.fever/7:r.combo/30;
  for(let i=0;i<15;i++){
    rect(73+5*i,47,4,7,'#2a3c53');
    rect(73+5*i,47,Math.ceil(4*clamp(charge*15-i,0,1)),7,r.fever?gold:'#55e4dc');
  }
  label('×'+r.mult,170,51,10,gold);
  const ride=r.mount?.ride;
  if(ride==='rocket'||ride==='carpet'){
    label(ride==='rocket'?'SPACE 꾹':'SPACE 연타',222,51,8,'#92e4ff');
  }else{
    label('점프',198,51,8,dim,'left');
    const jumps=Number(r.p.ground||r.p.coyote>0)+Number(r.p.air);
    for(let i=0;i<2;i++)rect(222+i*9,47,6,8,i<jumps?'#92e4ff':'#34405b');
  }
  if(r.stalled>=1.25)label(r.chapter?'점프로 벽을 넘으세요':'소득 정지  ·  앞으로 이동',341,51,8,gain);
  else if(r.mount){
    const meta=rides[r.mount.ride];
    label(meta.name+'  ·  '+meta.ability+'  '+r.mount.left.toFixed(1)+'s',335,51,8,gold);
  }else label(r.chapter?(r.stage===3?'FINAL':'STAGE 0'+(r.stage+1))+'  '+stages[r.stage].name:r.event?'속보 진행 중':'다음 속보까지 '+Math.max(0,Math.ceil(r.nextEvent-r.t))+'초',335,51,9,r.chapter?stages[r.stage].tint:dim);
  for(const [x,n,color] of [[438,5,'#ffde36'],[480,12,'#ff962c']]){
    rect(x,50,8,2,color);label('MA'+n,x+11,51,8,dim,'left');
  }
  label('장중 '+stampTime(sessionMins(r)),628,51,9,'#92edcf','right');
  rect(0,60,W,2,'#253449');rect(0,60,W*r.t/r.duration,2,gold);
  if(r.chapter)chapterHud(r);
  else if(r.t<3.5&&!r.event&&r.scroll<50&&r.p.ground)label('→ 달리기    ← 후진    SPACE 2단 점프',320,89,10,white,'center',3);
  if(r.event)news(r.event);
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
    label(t<3.6?stage.skill+'   /   자동 전진':t>=228?'다음 구간 진입 시 저장':'공격 직전 경고를 확인하세요',320,106,9,white,'center',3);
  }
}
function drawBoss(r){
  const t=r.local,final=r.stage===3;
  if(!final&&(t<110||t>=228))return;
  const now=r.dangers.find(d=>d.boss&&!d.echo&&d.age<d.delay+.41);
  const hurt=r.t-r.counterAt;
  const bottom=surface(r,r.at(r.p.x));
  function part(actor,x,y,delay){
    const hot=now?.boss===actor;
    const age=hot?now.age-now.delay+(now.melee?.38:.4):-1;
    const fly=final?clamp((t-168-delay)/2,0,1):0;
    if(fly>=1)return;
    const arrive=final?clamp((t-delay)/1.4,0,1):clamp((t-110)/1.4,0,1);
    x+=hot?9:0;x-=(1-arrive)*150+fly*210;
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
