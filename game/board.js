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
  const reply=e.age<e.replyUntil;
  const bonus=!reply&&e.age<e.bonusUntil;
  const good=reply||bonus||['bull','cash'].includes(e.kind);
  const title=reply?e.reply:bonus?'이걸 피하네? 배당금 받아요!':e.title;
  const caption=reply?(e.bonus?'반격 성공!  +15만 원  ·  +2 콤보':'반격 성공!  +2 콤보'):bonus?'보너스 금화  +30만 원':e.caption;
  const accent=good?'#ff687c':'#65b0ff';
  const x=383,y=68,w=203;
  box(x-2,y-2,w+4,54,'#080f22',3);
  rect(x,y,w,49,'#fffcf1');rect(x,y,w,13,accent);
  for(let j=0;j<8;j++){
    rect(x-j-2,y+21+j,2,16-2*j,'#080f22');
    rect(x-j,y+21+j,2,16-2*j,'#fffcf1');
  }
  label(e.cast,x+6,y+7,8,'#0b1830','left');
  label(reply?'반송 완료':bonus?'회피 성공':good?'호재 ▲':'돌발 속보',x+w-6,y+7,8,'#0b1830','right');
  label(title,x+7,y+24,Math.min(11,188/title.length),'#0a1426','left');
  label(caption,x+7,y+40,9,good?'#b32643':'#1858af','left');
}
function hud(r){
  const dim='#a0b7d1',gain='#ff6177',loss='#65acff',light='#ecf5ff';
  const pnl=r.profit===0?light:r.profit>0?gain:loss;
  const left=Math.max(0,Math.ceil(DURATION-r.t));
  const current=r.tiles[r.market],up=current.move>=0;
  const marketColor=up?gain:loss;
  const city=cityIndex(r.t,18)?'NEW YORK':'SEOUL';
  rect(0,0,W,42,'#0e192b');rect(0,42,W,18,'#091120');rect(0,41,W,1,'#293e57');
  for(const x of [170,269,367,459,536])rect(x,6,1,29,'#2a3c53');
  label('총자산',12,11,9,gold,'left');
  label('원금 '+shortWon(r.principal),161,11,8,dim,'right');
  digits(won(r.total),12,27,2.45,r.coinPulse>0?gold:light,149);
  label('수익률',181,11,8,dim,'left');
  label(signed(shortWon(r.profit),r.profit),260,11,8,pnl,'right');
  digits(pct(r),181,27,2,pnl,79);
  label(left<=10?'마감 임박':'남은 시간',318,10,8,left<=10?gold:dim);
  digits(String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'),318,27,2.35,left<=10?gain:light,79,'center');
  label(city,377,11,8,dim,'left');
  label(up?'▲ 상승':'▼ 하락',449,11,8,marketColor,'right');
  label('개미전자',377,27,10,light,'left');
  label('LONG',449,27,8,gold,'right');
  label('체력',498,10,8,dim);
  for(let i=0;i<3;i++)heart(466+i*22,18,2,i<r.hp);

  label(r.fever?'FEVER '+r.fever.toFixed(1)+'s':r.combo+' COMBO',12,51,9,white,'left');
  const charge=r.fever?r.fever/7:r.combo/30;
  for(let i=0;i<15;i++){
    rect(76+5*i,47,4,7,'#2a3c53');
    rect(76+5*i,47,Math.ceil(4*clamp(charge*15-i,0,1)),7,r.fever?gold:'#55e4dc');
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
  if(r.stalled>=1.25)label('소득 정지  ·  앞으로 이동',341,51,8,gain);
  else if(r.mount){
    const meta=rides[r.mount.ride];
    label(meta.name+'  ·  가속 + 격파  ·  '+meta.ability+'  '+r.mount.left.toFixed(1)+'s',341,51,7.5,gold);
  }else label(r.event?'속보 진행 중':'다음 속보까지 '+Math.max(0,Math.ceil(r.nextEvent-r.t))+'초',339,51,8,dim);
  for(const [x,n,color] of [[445,5,'#ffde36'],[494,12,'#ff962c']]){
    rect(x,50,10,2,color);label('MA'+n,x+14,51,8,dim,'left');
  }
  digits(Math.floor(r.t*100/DURATION)+'%',625,51,1.15,light,48,'right');
  rect(0,60,W,2,'#253449');rect(0,60,W*r.t/DURATION,2,gold);
  if(r.t<3.5&&!r.event&&r.scroll<50&&r.p.ground)label('→ 달리기    ← 후진    SPACE 2단 점프',320,89,10,white,'center',3);
  if(r.event)news(r.event);
}
