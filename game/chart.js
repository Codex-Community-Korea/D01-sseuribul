'use strict';
// Render only. The physical landing plane stays stable through the spring.
function spring(b,t){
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
function blankCandle(x,t,j,r,progress){
  // Dissolve the quote preview into the approaching candle.
  const distance=x-r.p.x-r.lookAhead;
  const opacity=(1-progress)**2*clamp(1-distance/180,0,1)**1.5;
  if(opacity<=0)return;
  const y=HORIZON+Math.round(Math.sin(t*4+j)*2),w=TILE-2;
  c.save();c.globalAlpha=opacity*.78;
  rect(x+3,y,w-4,25,'#0c204f80');
  rect(x+3,y,w-4,2,'#daeeff');
  sprite(['.xxx.','x...x','....x','..xx.','..x..','.....','..x..'],{x:'#deeaff'},x+TILE/2-5,y+6,2);
  c.restore();
}
function chartGrid(r){
  const tint=c.createLinearGradient(0,90,0,360);
  tint.addColorStop(0,'#08122c18');tint.addColorStop(.46,'#040e2c75');tint.addColorStop(1,'#03081bea');
  rect(0,88,W,272,tint);
  for(let j=0;j<W+TILE;j+=TILE)rect(j-Math.floor(r.scroll%TILE),88,1,256,'#e1edff1c');
  const phase=((r.cam%40)+40)%40;
  for(let y=120-phase;y<360;y+=40){
    rect(0,y,640,1,'#e1edff2a');
    if(Math.abs(y-screenY(r,r.tiles[r.market].y))<18||y>350||y<96)continue;
    rect(599,y-6,41,12,'#0f1c42c9');
    label((70000-Math.round((r.cam+y-240)*25)).toLocaleString('ko-KR'),636,y,8,'#e1efff','right');
  }
}
function tape(r){
  const current=r.tiles[r.market];
  const up=current.move>=0;
  const shade=up?'#ed243d':'#1066eb';
  const price=70000-Math.round((current.y-240)*25);
  const row=Math.min(317,Math.round(screenY(r,current.y)));
  for(let x=0;x<595;x+=5)rect(x,row,2,1,up?'#ff7486':'#70caff');
  box(591,row-9,49,18,ink);rect(593,row-7,47,14,shade);
  label(price.toLocaleString('ko-KR'),616,row,10,'#fff');
  const name=cityIndex(r.t,18)?'NEW YORK':'SEOUL';
  panel(10,89,145,19);
  label(name,17,99,8,'#d8edff','left');
  label('개미전자',88,99,8,white);
  label(up?'▲ 상승':'▼ 하락',149,99,8,up?'#ff8b89':'#6ac2ff','right');
}

// The top is the landing price. Scale each body by its own movement instead
// of extruding a column down to the volume panel.
function bodyHeight(tile,y,progress){
  const amplitude=Math.abs(tile.move);
  const target=clamp(6+amplitude*1.03,10,97);
  return Math.round(clamp(target*(1-(1-progress)**3),8,Math.max(8,347-y)));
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
        c.globalAlpha=reveal(b,r.t)*.92;
        line(last.x,last.y,x,y,color);
      }
      last={x,y};
    }
  }
  c.restore();
}
