'use strict';
const $=id=>document.getElementById(id);
const back=$('scene').getContext('2d'), front=$('world').getContext('2d'),type=$('type').getContext('2d');
type.scale(3,3);front.scale(3,3);
front.imageSmoothingEnabled=false;
let c=front;
const ink='#131432', gold='#ffd337', white='#fff8db';
function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function box(x,y,w,h,color,r=2){
  rect(x+r,y,w-r*2,h,color);rect(x,y+r,w,h-r*2,color);
}
function line(x,y,X,Y,color,s=1){
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
  for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,color);
}
function disc(x,y,r,color){
  for(let j=-r;j<=r;j++){
    const w=Math.floor(Math.sqrt(r*r-j*j));
    rect(x-w,y+j,w*2+1,1,color);
  }
}
function label(str,x,y,size=10,color=white,align='center',stroke=0,maxWidth=640){
  const px=Math.round(size*(size<10?1.23:1.14));
  type.font=(px>=10?'700 ':'400 ')+px+'px Galmuri,"Malgun Gothic",sans-serif';
  type.textAlign=align;type.textBaseline='middle';type.lineJoin='round';
  if(stroke){type.lineWidth=stroke;type.strokeStyle=ink;type.strokeText(str,x,y,maxWidth)}
  type.fillStyle=color;type.fillText(str,x,y,maxWidth);
}
function sprite(data,palette,x,y,s=1){
  data.forEach((row,j)=>[...row].forEach((a,i)=>{if(palette[a])rect(x+i*s,y+j*s,s,s,palette[a])}));
}
function star(x,y,s,color=white){
  rect(x-s,y,2*s+1,1,color);rect(x,y-s,1,2*s+1,color);rect(x-1,y-1,3,3,color);
}
function layer(w,h,paint){
  const old=c,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  c=cv.getContext('2d');try{paint()}finally{c=old}return cv;
}
let seed=1245;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const sky=layer(W,H,()=>{
  const grad=c.createLinearGradient(0,0,0,290);
  ['#050b1c','#0d1836','#1b2a54','#393c77','#835683','#d68678'].forEach((v,i)=>grad.addColorStop(i/5,v));
  rect(0,0,W,H,grad);
  for(let i=0;i<46;i++){
    const x=noise()*W,y=noise()*140;
    if(i%12===0)star(x,y,2,'#cbfaff');else rect(x,y,noise()*2+1,1,'#c2eaffaa');
  }
  disc(511,103,26,'#fcf8ce0c');disc(511,103,18,'#fffadf14');
  disc(511,103,13,'#fff1bd');disc(516,98,12,'#172549');
});
const clouds=layer(880,H,()=>{
  function cloud(x,y,w,h){
    for(let k=0;k<12;k++){
      const a=Math.floor(noise()*w),b=Math.ceil(noise()*h*(1-Math.abs(a/w-.5)));
      const d=12+Math.floor(noise()*30);
      box(x+a,y-b,d,b+2,'#b2c9f3',3);
      box(x+a,y-b-3,d,b,'#ffe7d9',3);
      box(x+a,y-b-5,d,Math.max(6,b*.5),'#fff7e1',3);
    }
    for(let j=0;j<5;j++)rect(x+noise()*w-14,y+3+j*2,noise()*w*.7,2,'#ffe2d6');
  }
  cloud(-15,114,80,53);cloud(52,154,112,31);cloud(418,159,120,28);cloud(561,102,112,46);
  cloud(686,126,123,39);cloud(200,189,186,29);
});
function skyline(n){
  return layer(1024,H,()=>{
    for(let x=0;x<1024;){
      const w=Math.floor(12+noise()*(20+n*10));
      const y=Math.floor(232+33*n-noise()*(76+22*n));
      const body=['#323d6c','#1c2c50','#0f1e39'][n];
      const shade=['#29345e','#142446','#09162f'][n];
      const rim=['#4c5079','#39416c','#263652'][n];
      rect(x,y,w,360-y,body);rect(x,y,w,2,rim);
      const side=Math.floor(w*.29);
      rect(x,y,side,360-y,shade);
      if(noise()<.6){
        rect(x+4,y-5,w-9,5,shade);rect(x+6,y-6,w-10,2,rim);
        rect(x+8,y-17,1,12,shade);rect(x+8,y-17,2,2,'#ff787c');
      }
      const hot=noise()<.5;
      for(let j=y+6;j<356;j+=6)for(let i=x+side+2;i<x+w-2;i+=5){
        const lit=noise();
        rect(i,j,3,3,lit<.18?(hot?'#ffbe6e':'#82ebff'):lit>.35?shade:rim);
      }
      x+=w+Math.floor(noise()*4);
    }
  });
}
const blocks=[0,1,2].map(skyline);
function scrollLayer(cv,offset){
  const x=-Math.floor(offset%cv.width);c.drawImage(cv,x,0);if(x+cv.width<W)c.drawImage(cv,x+cv.width,0);
}
// Adjacent tops share the same edge. The dark support spans height changes.
function candle(x,y,w,h,up){
  const body=up?'#21e297':'#ff4169';
  x=Math.round(x);y=Math.round(y);h=Math.max(4,Math.round(h));
  const wick=Math.min(11,3+Math.round(h*.16));
  rect(x+w/2-1,y-wick,2,h+wick*2,body);
  rect(x,y,w-1,h,body);
  rect(x,y,w-1,1,up?'#69ffc0':'#ff85a2');
}
// Bake the two stamped faces once. The six lobes share a single gold rim.
function mintCoin(reverse){
  return layer(44,44,()=>{
    for(let y=0;y<44;y++)for(let x=0;x<44;x++){
      const dx=x-21.5,dy=y-20.5;
      const angle=Math.round((Math.atan2(dy,dx)-.22)*3/Math.PI)*Math.PI/3+.22;
      const edge=Math.hypot(dx,dy)<8?0:Math.hypot(dx-10*Math.cos(angle),dy-10*Math.sin(angle));
      if(edge>11&&Math.hypot(dx,dy)>10)continue;
      const color=edge>9.8?'#74350c':edge>8.4?(dy<0?'#fff6aa':'#ed7800'):
        dy<-10?'#ffeb78':dy<-3?'#ffdb42':dy<6?'#ffc119':dy<14?'#ffa20c':'#f38106';
      rect(x,y,1,1,color);
    }
    c.save();c.translate(22,21);
    c.lineJoin=c.lineCap='round';
    if(reverse){
      // Each bent strand continues into the next at a 60-degree turn.
      c.scale(.085,.085);
      c.beginPath();
      for(let i=0;i<6;i++){
        c.moveTo(0,61);c.lineTo(-106,0);c.lineTo(-106,-88);
        c.bezierCurveTo(-106,-163,-20,-193,30,-142);
        c.rotate(Math.PI/3);
      }
      c.strokeStyle='#9a4706';c.lineWidth=21;c.stroke();
    }else{
      c.beginPath();c.moveTo(-9,-6);c.lineTo(-5,0);c.lineTo(-9,6);
      c.moveTo(1,6);c.lineTo(9,6);
      c.strokeStyle='#bb5d00';c.lineWidth=5.5;c.stroke();
      c.strokeStyle='#fffdec';c.lineWidth=3.4;c.stroke();
    }
    c.restore();
  });
}
const coinFaces=[mintCoin(false),mintCoin(true)];
function coin(x,y,t,s=1,cash=false,slot=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
  if(!cash){
    // Use the candle index, not screen position, so running never spins the coin.
    const offset=((slot*37%92+92)%92)/92;
    const period=2.6+offset*1.6;
    const time=t+offset*period*2;
    const cycle=Math.floor(time/period);
    const progress=clamp(1-((cycle+1)*period-time)/.42,0,1);
    const turn=Math.cos(progress*Math.PI);
    const width=Math.round(3+19*Math.abs(turn));
    const face=(cycle+Number(turn<0))%2;
    c.imageSmoothingEnabled=false;
    c.drawImage(coinFaces[face],-width/2,-11,width,22);
    const sparkle=(time%1.24)/.36;
    if(width===22&&sparkle<1){
      c.globalAlpha*=Math.sin(Math.PI*sparkle);
      star(Math.floor(time/1.24)%2?7:-7,-7,Math.round(4*c.globalAlpha),'#fffde0');
    }
    c.restore();return;
  }
  const w=5+Math.round(2*Math.cos(t*4+x*.003));
  box(-w-1,-9,w*2+2,19,'#76323a',3);box(-w,-8,w*2,17,'#ff9a0f',3);
  box(-w,-8,w*2,14,'#fff47b',3);box(2-w,-6,w*2-4,12,'#ef8d0b',2);
  box(3-w,-5,w*2-6,10,'#ffc118',1);
  rect(-1,-4,2,8,'#fffca0');rect(-3,-1,6,2,white);
  if(Math.sin(t*4+x*.07)>.42)star(-w,-6,3);
  c.restore();
}
function heart(x,y,s=1,on=true){
  sprite(['.ooo.ooo.','orrrorrro','owrrrrrro','orrrrrrro','.orrrrro.','..orrro..','...oro...','....o....'],{o:ink,r:on?'#ff3e59':'#4e5074',w:on?'#fff5da':'#4e5074'},x,y,s);
}
// Opaque contact rows in each 576px cell, excluding soft shadows.
const footRows={
  bear:{chase:440,throw:470,melee:460},
  pig:{chase:500,throw:505,melee:492},
  reaper:{chase:485,throw:470,melee:495}
};
function villain(actor,action,age,x,y){
  const img=images[actor+'_'+action];
  if(!img?.naturalWidth)return;
  const ends=action==='throw'?[140,260,400,480,580]:[140,240,380,460,560];
  const frame=action==='chase'?Math.floor(age/.08)%6:ends.filter(ms=>age*1000>=ms).length;
  const size=actor==='bear'?86:83;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  const px=size*3;
  c.drawImage(scaledImage(img,px*3,px*2),frame%3*px,Math.floor(frame/3)*px,px,px,
    Math.round(x-size/2),Math.round(y-size*footRows[actor][action]/576),size,size);
  c.restore();
}
const letters={
  M:['110000011','111000111','111101111','111111111','110111011','110010011','110000011','110000011','110000011'],
  A:['001111100','011111110','111000111','110000011','110000011','111111111','111111111','110000011','110000011'],
  G:['001111110','011111111','111000011','110000000','110011111','110011111','111000011','011111111','001111110']
};
function panel(x,y,w,h,bg=ink){
  box(x,y,w,h,'#090e27',4);box(x+2,y+2,w-4,h-4,'#475381',3);box(x+3,y+3,w-6,h-6,bg,2);
}
function button(y,name){
  box(239,y,162,37,ink,4);box(242,y+3,156,31,'#d16b1a',3);
  box(242,y+2,156,27,gold,3);rect(246,y+2,148,2,'#fff4a4');
  for(let j=0;j<6;j++)rect(278+j,y+10+j,2,12-2*j,ink);
  label(name,329,y+16,15,ink);
}
function trophy(x,y){
  sprite(['.yyyyyyyyy.','yoayyyyyboy','yoayyyyyboy','.yoyyyyyoy.','..ybyyaby..','....yyy....','.....b.....','....yyy....','...yyyyy...'],{y:gold,b:'#f48b1c',a:'#fff6ba'},x,y,1.5);
}
function controls(playing){
  if(playing){panel(600,322,31,25);rect(610,328,4,13,white);rect(618,328,4,13,white)}
  panel(573,11,25,25);
  rect(579,21,5,5,white);
  for(let j=0;j<4;j++)rect(582+j,21-j,1,5+j*2,white);
  if(audio.muted){
    line(588,21,592,25,'#ff5e66',1);line(588,25,592,21,'#ff5e66',1);
  }else{
    rect(588,21,1,5,white);rect(590,19,1,2,white);rect(591,21,1,5,white);rect(590,26,1,2,white);
  }
  panel(603,11,25,25);
  for(const x of [609,620])for(const y of [17,28]){
    rect(x,y===17?y:y-3,2,5,white);rect(x===609?x:x-3,y,5,2,white);
  }
}
// Compress distant peaks and troughs only. Keep the active jump arc in world units.
function screenY(r,y){
  const dy=y-r.cam;
  const floor=160;
  if(dy<floor)return floor-42*Math.tanh((floor-dy)/42);
  if(dy>276)return 276+20*Math.tanh((dy-276)/20);
  return dy;
}
// Ease tall jumps below the board without pushing the chart off the bottom.
function jumpY(r,y){
  const ceiling=r.mount?136:116;
  return y>=182?y:182-(182-ceiling)*Math.tanh((182-y)/(182-ceiling));
}
function hazard(d,r){
  if(d.kind==='shot')return incoming(d,r);
  const a=d.age-d.delay,x=d.x;
  if(d.kind==='phone'){
    const b=r.at(x);
    const y=(b===r.tiles[Math.floor((x+r.scroll)/TILE)]&&reveal(b,r.t)?surface(r,b):HORIZON)-18;
    const f=clamp(d.age/d.delay,0,1);
    // The throw starts at the handset in the supplied portrait.
    const px=484+(x-484)*f,py=121+(y-121)*f-220*f*(1-f);
    if(a<0){
      for(let i=0;i<5;i++){
        const h=f*i/5;
        rect(484+(x-484)*h,121+(y-121)*h-220*h*(1-h),3,3,gold);
      }
      rect(x-19,y+14,38,4,gold);
      label('!',x,y-8,18,gold,'center',3);
    }
    projectile(d.object,px,py,1,a*6);return;
  }
  if(a<0){
    rect(x-19,80,38,280,'#ff145944');
    for(let j=80;j<360;j+=12){rect(x-20,j,2,7,'#ffcb23');rect(x+19,j,2,7,'#ffcb23')}
    box(x-11,85,22,21,ink);label('!',x,96,16,'#ff5050');
    if(d.kind==='tax'){
      const y=115+(1+a)*105;
      if(d.pattern==='hammer'){
        rect(x-3,y-33,6,35,'#bb7037');box(x-18,y-4,36,19,ink);rect(x-16,y,32,11,'#718caf');
        rect(x-15,y,30,2,white);return;
      }
      disc(x,y,15,ink);disc(x,y,12,'#9e2545');label('세금',x,y,9);
    }
  }else{
    rect(x-20,60,40,310,'#ff165e');rect(x-14,60,28,310,'#ff9d5a');rect(x-8,60,16,310,white);
  }
}
function drawRun(r,t,endAge){
  city(r.scroll,r.chapter?r.travelCity:t);c=back;
  rect(0,0,W,H,'#08122c33');
  chartGrid(r);
  if(r.chapter&&r.stage>=2)rect(0,62,W,298,r.stage===3?'#68032355':'#5a195538');
  if(r.speed>1&&(r.mount||r.fever)){
    for(let n=0;n<28;n++){
      const x=640-((n*173+Math.floor(t*540))%720);
      rect(x,87+n*67%245,18+(n%5)*8,n%3?1:2,n%2?'#ffdd655c':'#9beaff66');
    }
  }
  if(r.event&&!r.event.portrait){
    const up=r.event.trend>0,sgn=up?-1:1;
    const center=128+4*Math.sin(t*6);
    for(let i=0;i<3;i++){
      const y=center+(i-1)*sgn*19;
      for(const side of [-1,1]){
        line(304+side*30,y-sgn*14,304,y,ink,9);
        line(306+side*30,y-sgn*14+2,306,y+2,up?'#ff5366':'#47c9ff',5);
      }
    }
  }
  c=front;
  c.save();type.save();
  type.beginPath();type.rect(0,62,W,H-62);type.clip();
  const sx=Math.round(r.shake*Math.sin(t*97)),sy=Math.round(r.shake*.65*Math.cos(t*134));
  c.translate(sx,sy);type.translate(sx,sy);
  averages(r);
  let lastTop;
  for(let j=Math.floor(r.scroll/TILE);j*TILE-r.scroll<W;j++){
    const b=r.tiles[j],x=Math.round(j*TILE-r.scroll),u=reveal(b,t);
    const y=upcomingTop(r,b,u);
    const h=u?bodyHeight(b,y,u):5;
    if(lastTop!==undefined&&y!==lastTop){
      rect(x-1,Math.min(y,lastTop),2,Math.abs(y-lastTop)+3,'#415578');
      rect(x,Math.min(y,lastTop),1,Math.abs(y-lastTop)+1,'#8496ae');
    }
    lastTop=y;
    if(u<1)blankCandle(x,y,h);
    if(!u)continue;
    c.globalAlpha=u*(2-u);
    candle(x,y,TILE,h,b.move>=0);
    c.globalAlpha=1;
    if(b.glow>t){
      c.globalAlpha=(b.glow-t)*.85;
      rect(x+3,y+2,TILE-6,h-3,b.tint);
      rect(x,y-3,TILE,5,white);
      for(let k=0;k<3;k++)line(x+10,y+5-k*11,x+16,y-k*11,b.tint,2);
      for(let k=0;k<3;k++)line(x+16,y-k*11,x+22,y+5-k*11,b.tint,2);
      c.globalAlpha=1;
    }
    if(b.move>=52&&u>.35){label('▲',x+TILE/2,y+17,11,white,'center',2);label('▲',x+TILE/2,y+26,11,white,'center',2)}
  }
  for(const o of r.loot){
    const x=o.x-r.scroll,tile=r.at(x),ground=tile.y;
    if(o.type!=='cash'&&reveal(tile,t)<.35)continue;
    const y=(reveal(tile,t)?surface(r,tile):HORIZON)+(o.y-ground)+Math.sin(t*6+x*.02)*2;
    if(o.type==='ride'){ridePickup(o.ride,x,y,t);continue}
    if(o.launch&&t<o.launch+.32){
      const h=(t-o.launch)/.32;
      if(h>=0)coin(484+(x-484)*h,121+(y-121)*h-245*h*(1-h),t,1.3,true);
    }else if(o.type==='heart')heart(x-9,y-8,2);
    else coin(x,y,t,o.type==='cash'?1.3:1,o.type==='cash',Math.floor(o.x/TILE));
  }
  tape(r);
  const p=r.p;
  const foot=Math.min(p.y-r.cam,screenY(r,r.at(p.x).y));
  const py=p.ground?surface(r,r.at(p.x)):jumpY(r,foot);
  if(r.chapter&&!r.chase.active)drawBoss(r);
  drawPursuit(r,py);
  if(r.jumpRing&&t-r.jumpRing.t<.24){
    const q=r.jumpRing,h=(t-q.t)/.24;
    c.globalAlpha=1-h;
    for(let i=0;i<44;i++){
      const a=i*Math.PI/22;
      rect(q.x-r.scroll+(9+24*h)*Math.cos(a),jumpY(r,q.y-r.cam)+(3+5*h)*Math.sin(a),4,2,'#adfcff');
    }
    c.globalAlpha=1;
  }
  const frame=playerFrame(r,endAge);
  c.save();
  if(!r.end&&p.safe>0&&Math.floor(t*14)%2===0)c.globalAlpha=.48;
  if(r.mount&&!r.end)rider(r,py,frame);
  else paintPlayer(p.x,py,frame);
  c.restore();
  if(p.blocked)label('SPACE!',Math.max(42,p.x),Math.max(76,py-(r.mount?77:62)),10,gold,'center',3);
  impactStar(r);
  for(const d of r.passedShots)projectile(d.object,d.x,surface(r,d.floor)-d.offset,d.dir,d.angle);
  r.dangers.forEach(d=>hazard(d,r));
  rebound(r);
  for(const f of r.fx){
    type.globalAlpha=c.globalAlpha=Math.min(1,f.life*5);
    if(f.text)label(f.text,f.x,f.y-r.cam,11,f.color,'center',3);
    else rect(f.x,f.y-r.cam,f.size,f.size,f.color);
  }
  c.restore();type.restore();
  if(r.flash>0){c.globalAlpha=r.flash*2;rect(0,0,W,H,r.fever?gold:'#ff2b46');c.globalAlpha=1}
  if(r.hp===1||r.fever){
    const color=r.fever?gold:'#ff3746';
    c.globalAlpha=.6+Math.sin(t*6)*.3;
    for(let i=0;i<2;i++){rect(0,i?H-4:0,W,4,color);rect(i?W-4:0,0,4,H,color)}
    c.globalAlpha=1;
  }
}

// Edge cues track the pursuer's actual hitbox. The bear stays hidden during
// the first warning, then climbs toward the player for the final lunge.
// Step up before a candle edge and drop after crossing it, in chart coordinates.
function enemyFoot(r,x){
  const center=(r.scroll+x)/TILE-.5;
  const u=center-Math.floor(center);
  const a=surface(r,r.at(x-u*TILE)),b=surface(r,r.at(x+(1-u)*TILE));
  const t=clamp((u-(b>a ? .5 : 0))*2,0,1);
  return a+(b-a)*t*t*(3-2*t)-Math.min(5,Math.abs(b-a)*.18)*4*t*(1-t);
}
function drawPursuit(r,py){
  const h=r.chase;
  if(!h.active&&h.x<=-36)return;
  const blink=.76+.23*Math.cos(h.age*27);
  c.save();
  if(h.active){
    c.globalAlpha=blink;
    const edge=c.createLinearGradient(0,0,70,0);
    edge.addColorStop(0,'#ff283d88');edge.addColorStop(1,'#ff283d00');
    rect(0,111,70,216,edge);rect(0,111,3,216,'#ff4254');
    const warningY=clamp(py-82,119,231);
    box(-3,warningY,65,19,ink,3);
    box(-3,warningY+2,63,15,'#ba1c3f',2);
    label(r.stalled>=1.25?'전진하세요!':'!  추격 주의',29,warningY+10,9,'#ffffff','center',0,57);
  }
  c.globalAlpha=1;
  if(h.x>-30){
    const foot=enemyFoot(r,h.x);
    const attack=r.t-h.meleeAt;
    if(attack<.78&&(h.active||r.p.safe>0))villain(h.actor,'melee',attack,h.x,foot);
    else villain(h.actor,'chase',r.t,h.x,foot);
  }
  c.restore();
}
function impactStar(r){
  const effect=r.smashFX&&(!r.shock||r.smashFX.t>r.shock.t)?r.smashFX:r.shock;
  if(!effect)return;
  const a=(r.t-effect.t)/.24;
  if(a<0||a>=1)return;
  const x=effect.x,y=effect.y-r.cam;
  c.save();c.globalAlpha=1-a;
  for(let j=0;j<12;j++){
    const theta=j*Math.PI/6+.18,dirX=Math.cos(theta),dirY=Math.sin(theta);
    const inner=8+32*a,outer=inner+(1-a)*(j%3?11:28);
    line(x+inner*dirX,y+inner*dirY,x+outer*dirX,y+outer*dirY,j%2?'#fffbe5':'#ffb127',2);
  }
  if(a<.25)star(x,y,14,white);
  c.restore();
}
function rideImage(id,x,y,height){
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  paintAsset(id,x,y,height,0);c.restore();
}
function ridePickup(id,x,y,t){
  const bob=Math.sin(5*t)*2;
  box(x-20,y-16+bob,40,32,ink,4);
  box(x-18,y-14+bob,36,28,gold,3);
  box(x-16,y-12+bob,32,24,'#293961',2);
  rideImage(id,x,y+8+bob,16);
  star(x+17,y-12+bob,3);
}
// Team move sheets: eight 512x320 frames, ground at 288, seat anchors per frame.
const mountSeats={
  bull:[228,[120,124,128,124,124,124,124,124],60],
  rocket:[280,[156,156,156,156,156,156,156,156],72],
  carpet:[256,[208,208,204,208,208,208,208,208],56],
  limo:[208,[108,120,124,120,120,112,112,112],66]
};
function rider(r,py,frame){
  const {p,t,mount}=r;
  const id=mount.ride,meta=rides[id];
  const bob=p.ground?Math.sin(r.stride*12)*1.5:0;
  const y=py+bob;
  const shield=mount.left<1?'#ffe27e':'#86f9ff';
  c.save();
  c.globalAlpha=t-r.guardedAt<.18?1:.52+.18*Math.sin(t*(mount.left<1?24:6));
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24+t*.5;
    rect(p.x+50*Math.cos(a),y-32+39*Math.sin(a),3,2,shield);
  }
  c.restore();
  c.save();
  if(id==='rocket'||id==='carpet'){
    const pitch=clamp(p.vy/1700,-.18,.16);
    c.translate(p.x,y-meta.seat);c.rotate(pitch);c.translate(-p.x,meta.seat-y);
  }
  if(id==='rocket'&&mount.thrust){
    const length=17+Math.floor(4*Math.sin(t*58));
    rect(p.x-35-length,y-16,length+8,6,'#ff8138');
    rect(p.x-30-length,y-14,length+3,3,gold);
  }
  if(id==='carpet')for(let i=0;i<5;i++)star(p.x-46+(i*37+Math.floor(t*45))%90,y-6+(i%2)*6,2,gold);
  const sheet=images[id+'Move'];
  if(sheet?.naturalWidth&&(id!=='limo'||images.limoFront.naturalWidth)){
    const [seatX,seatY,h]=mountSeats[id],scale=h/320;
    const col=Math.floor(frame.age/.11)%8;
    const draw=img=>c.drawImage(img,col*512,0,512,320,Math.round(p.x-256*scale),
      Math.round(y-288*scale),Math.round(512*scale),h);
    draw(sheet);
    paintPlayer(p.x+(seatX-256)*scale,y+(seatY[col]-288)*scale,frame,77);
    if(id==='limo')draw(images.limoFront);
  }else{
    if(id!=='limo')rideImage(id,p.x,y,meta.height);
    paintPlayer(p.x+(id==='rocket'?2:-4),y-meta.seat,frame,77);
    if(id==='limo')rideImage(id,p.x,y,meta.height);
  }
  c.restore();
}

// Only the artwork changes. Keep the attack identity through launch and rebound.
const throwFaces={wave:0,candle:0,sell:0,hammer:0,tariff:0,
  bag:1,falseGold:1,chip:1,phone:1,skull:2,scythe:2,rocket:2,rate:2};
const throwSprites=[0,1,2].map(face=>layer(33,33,()=>{
  const danger='#ff183c';
  c.translate(16,16);
  if(face===2){
    const gradient=c.createLinearGradient(-5,-14,3,7);
    ['#ffcc36','#ff614d','#5687f4','#308bff'].forEach((color,i)=>gradient.addColorStop(i/3,color));
    for(const pad of [2,0])for(let x=-14;x<=14;x++){
      const t=Math.abs(x)/14;
      const top=Math.round(-14+26*(1-Math.cos(Math.PI*t))/2);
      const bottom=Math.round(13*(1-Math.cos(Math.PI*t))/2);
      rect(x-pad,top-pad,1+2*pad,bottom-top+1+2*pad,pad?danger:gradient);
    }
    for(let x=-7;x<0;x++){
      const y=Math.round(-14+13*(1-Math.cos(Math.PI*x/14)));
      rect(x,y,1,-y,x<-5?'#3eb5ac':x<-2?'#86c866':'#ffbe45');
    }
  }else{
    const tile=face===1;
    if(tile){
      box(-15,-15,31,31,danger,4);
      rect(-14,-14,29,29,danger);
      rect(-12,-12,25,25,'#d86a42');
      box(-13,-13,27,27,'#d86a42',4);
    }
    const rays=[[-6,-12],[2,-12],[8,-10],[13,-2],[13,3],[10,9],[6,11],[-2,13],[-8,11],[-12,7],[-13,0],[-11,-8]];
    const scale=tile ? .8 : 1;
    for(const pad of tile?[0]:[2,0])for(const [dx,dy] of rays){
      const w=pad+1;
      line(-w,-w,Math.round(dx*scale)-w,Math.round(dy*scale)-w,
        tile?white:pad?danger:'#e5774c',tile?2:2*w+1);
    }
  }
}));
function projectile(kind,x,y,dir=1,angle=0){
  x=Math.round(x);y=Math.round(y);
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle);
  c.drawImage(throwSprites[throwFaces[kind]??0],-16,-16);
  c.restore();
  // Keep the censor strip horizontal even as the object spins.
  rect(x-16,y-2,33,5,'#000');
}
function incoming(d,r){
  const rear=d.dir>0,edge=rear?14:575;
  const first=r.dangers.find(other=>other.boss&&!other.echo&&other.x<r.p.x);
  const y=surface(r,r.at(r.p.x))-(d.slide?38:d.high?70:17);
  if(d.thrower&&!r.chase.active){
    const age=d.age-d.delay+.4;
    if(age<.8){
      const x=age<0?30+age*145:30-Math.max(0,age-.55)*270;
      villain(d.thrower,age<0?'chase':'throw',age<0?r.t:age,x,enemyFoot(r,x));
    }
  }
  const f=clamp(d.age/d.delay,0,1);
  const eta=f<1?d.delay-d.age+(d.travel??(.72-Math.min(120,r.t)*.00125)):(r.p.x-d.x)*d.dir/d.speed;
  const mounted=(r.mount?.left??0)>eta&&(!d.high||d.slide);
  if(eta>0&&!d.echo&&(!d.boss||first===d)){
    const x=d.boss||d.thrower?144:rear?2:300,top=d.boss||d.thrower?87:clamp(y-46,123,270);
    const action=mounted?'격파':d.slide?'숙이기!':d.high?'지상 유지':d.double?'2단 점프':eta>.37?'낮은 공격':'점프!';
    box(x,top,91,21,'#060c21',3);rect(x+2,top+2,87,16,mounted?'#125546':d.high?'#195099':'#ae173e');
    label((rear?'후방 ▶ ':'◀ 전방 ')+action,x+45,top+10,9,white,'center',0,86);
    rect(x+2,top+18,Math.ceil(87*clamp(1-eta/(d.delay+.72),0,1)),2,gold);
  }
  if(f<1){
    if(d.boss)return;
    if(d.source){
      const u=Math.min(1,f*1.32);
      const x=484+(edge-484)*u,h=121+(y-121)*u-166*u*(1-u);
      for(let i=0;i<5;i++){
        const a=Math.max(0,u-.03*i);
        rect(484+(edge-484)*a,121+(y-121)*a-166*a*(1-a),3,3,gold);
      }
      projectile(d.object,x,h,1,u*6.28);
    }
    for(let j=0;j<3;j++){
      const dx=edge+d.dir*(21+14*j+Math.floor(f*30)%12);
      line(dx,y-5,dx+d.dir*5,y,gold,2);line(dx,y+5,dx+d.dir*5,y,gold,2);
    }
    return;
  }
  let flightY=y;
  if(d.thrower||d.boss){
    // Ease from the throwing hand to the attack lane before the collision zone.
    const t=clamp((d.age-d.delay)/.28,0,1);
    const blend=Math.min(1,Math.max(0,(r.p.x-d.x-40)/32))*(1-t)*(1-t);
    flightY+=(enemyFoot(r,d.boss?61:30)-32-y)*blend;
  }
  projectile(d.object,d.x,flightY,d.dir,d.object==='hammer'?d.age*10:0);
}
function rebound(r){
  const shot=r.returnShot;
  if(!shot)return;
  const f=clamp((r.t-shot.t)/.32,0,1),y=shot.y-r.cam;
  const x=shot.x+(484-shot.x)*f,h=y+(121-y)*f-140*f*(1-f);
  star(x-8,h+4,6,gold);projectile(shot.object,x,h,1,f*9);
}
