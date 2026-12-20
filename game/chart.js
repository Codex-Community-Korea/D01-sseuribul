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
  const tint=c.createLinearGradient(0,62,0,H);
  tint.addColorStop(0,'#07112c12');tint.addColorStop(.5,'#06132d5c');tint.addColorStop(1,'#02071947');
  rect(0,62,W,H-62,tint);
  const phase=((r.cam%40)+40)%40;
  for(let y=120-phase;y<355;y+=40)rect(0,y,591,1,'#c1dcff24');
  for(let j=0;j<W+TILE*3;j+=TILE*3)rect(j-Math.floor(r.scroll%(TILE*3)),62,1,H-62,'#dae5ff0c');
}
function tape(r){
  const current=r.tiles[r.market];
  const up=current.move>=0;
  const shade=up?'#ed243d':'#1066eb';
  const price=70000-Math.round((current.y-240)*25);
  const row=Math.min(317,Math.round(screenY(r,current.y)));
  rect(591,62,49,H-62,'#0a1426');rect(591,62,1,H-62,'#354660');
  const phase=((r.cam%40)+40)%40;
  for(let y=120-phase;y<355;y+=40){
    if(Math.abs(y-row)<15)continue;
    rect(592,y,4,1,'#496181');
    digits((70000-Math.round((r.cam+y-240)*25)).toLocaleString('ko-KR'),636,y,1.08,'#99afc9',38,'right');
  }
  for(let x=0;x<591;x+=5)rect(x,row,2,1,up?'#ff7486':'#70caff');
  box(591,row-9,49,18,ink);rect(593,row-7,47,14,shade);
  digits(price.toLocaleString('ko-KR'),616,row,1.25,'#fff',42,'center');
}

// The top is the landing price. Scale each body by its own movement instead
// of extruding a column down to the bottom of the screen.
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
