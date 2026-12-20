'use strict';
// Render only. The physical landing plane stays stable through the spring.
function spring(b,t){
  const beat=t-b.kick;
  if(beat>=0&&beat<.28)return b.bias*6*Math.sin(beat*24)*Math.exp(-beat*7);
  const age=t-b.pressed;
  return age>=0&&age<.34?b.depth*Math.sin(age*26)*Math.exp(-age*8)*1.48:0;
}
function reveal(b,t){
  return b?.show==null?0:clamp((t-b.show)/.18,0,1);
}
function surface(r,b){
  const f=reveal(b,r.t),idle=HORIZON;
  return idle+(screenY(r,b.y)-idle)*(1-(1-f)**3)+spring(b,r.t);
}
function upcomingTop(r,b,progress){
  return progress?Math.round(surface(r,b)):HORIZON;
}
function blankCandle(x,y,h){
  rect(x,y,TILE,5,'#4b688d');
  rect(x,y,TILE,1,'#adc4df');
}
function chartGrid(r){
  const tint=c.createLinearGradient(0,62,0,H);
  tint.addColorStop(0,'#07112c12');tint.addColorStop(.5,'#06132d5c');tint.addColorStop(1,'#02071947');
  rect(0,62,W,H-62,tint);
  const phase=((r.cam%40)+40)%40;
  for(let y=120-phase;y<355;y+=40)rect(0,y,591,1,'#c1dcff1c');
}
const quote=y=>Math.max(10,70000-Math.round((y-254)*25));
function tape(r){
  // Activity bars for the visible quotes only.
  rect(0,319,591,41,'#071126ce');rect(0,319,591,1,'#425475');
  for(let j=Math.floor(r.scroll/TILE);j<=r.revealed;j++){
    const b=r.tiles[j],x=j*TILE-r.scroll;
    const h=(3+Math.min(25,Math.abs(b.move)*.45))*reveal(b,r.t);
    rect(x+2,347-h,28,h,b.move>=0?'#ff476eaa':'#429bffaa');
  }
  rect(0,347,591,1,'#334a6c');
  label('거래량',8,354,8,'#acf0e4','left');
  const now=sessionMins(r);
  for(let i=0;i<5;i++){
    const point=now-(4-i)*5;
    if(point>=540)label(stampTime(point),92+i*115,354,8,'#b6cbe9');
  }
  const current=r.tiles[r.market];
  const up=current.move>=0;
  const shade=up?'#ff486c':'#429bff';
  const price=quote(current.y);
  const row=Math.min(317,Math.round(screenY(r,current.y)));
  rect(591,62,49,H-62,'#0a1426');rect(591,62,1,H-62,'#354660');
  const phase=((r.cam%40)+40)%40;
  for(let y=120-phase;y<315;y+=40){
    if(Math.abs(y-row)<15)continue;
    rect(592,y,4,1,'#496181');
    digits(quote(r.cam+y).toLocaleString('ko-KR'),636,y,1.08,'#99afc9',38,'right');
  }
  for(let x=0;x<591;x+=5)rect(x,row,2,1,up?'#ff9dad':'#84cfff');
  box(591,row-9,49,18,ink);rect(593,row-7,47,14,shade);
  digits(price.toLocaleString('ko-KR'),616,row,1.25,'#071327',42,'center');
}

// The top is the landing price. Scale each body by its own movement instead
// of extruding a column down to the bottom of the screen.
function bodyHeight(tile,y,progress){
  const amplitude=Math.abs(tile.move);
  const target=clamp(amplitude*.96,8,100);
  return Math.round(clamp(target*(1-(1-progress)**3),8,Math.max(8,317-y)));
}
function averages(r){
  // Trailing means of the revealed landing prices, excluding all future data.
  c.save();
  c.beginPath();c.rect(0,94,W-49,258);c.clip();
  const start=Math.max(0,Math.floor(r.scroll/TILE)-1);
  for(const [period,color] of [[12,'#ff962c'],[5,'#ffde36']]){
    let last=null;
    for(let j=start;j<=r.revealed;j++){
      const b=r.tiles[j],x=(j+.5)*TILE-r.scroll;
      if(x>W+TILE)break;
      const from=Math.max(0,j-period+1);
      let sum=0;
      for(let k=from;k<=j;k++)sum+=r.tiles[k].y;
      const y=screenY(r,sum/(j-from+1));
      if(last){
        c.globalAlpha=reveal(b,r.t)*.74;
        line(last.x,last.y,x,y,color);
      }
      last={x,y};
    }
  }
  c.restore();
}
