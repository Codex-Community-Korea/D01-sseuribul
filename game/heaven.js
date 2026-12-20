'use strict';
const herald={id:'glory',portrait:'assets/characters/극락/강림-후광.gif'};
// The herald always shows the terminal face. Reserve the two-sided gold
// currency for the playable reward after touchdown.
const codexFace=layer(64,64,()=>{
  disc(32,32,31,'#24145f');disc(32,31,30,'#9382ff');
  disc(32,30,28,'#dcfcff');disc(32,30,26,'#242465');
  for(const [rise,shade] of [[2,'#181654'],[0,'#5863ff'],[-2,'#7d86ff']]){
    for(let j=0;j<6;j++){
      const a=.22+j*Math.PI/3;
      disc(32+Math.round(11*Math.cos(a)),31+rise+Math.round(11*Math.sin(a)),12,shade);
    }
  }
  for(const [dy,color] of [[2,'#3335ad'],[0,'#ffffff']]){
    line(20,21+dy,25,29+dy,color,4);line(25,29+dy,20,37+dy,color,4);
    rect(32,37+dy,13,4,color);
  }
});
function specialCoin(x,y,t){
  c.save();c.translate(Math.round(x),Math.round(y));
  disc(0,0,35+Math.round(2*Math.sin(t*10)),'#b383ff30');
  disc(0,0,29,'#c4acff66');
  c.imageSmoothingEnabled=false;
  c.drawImage(codexFace,-24,-24,48,48);
  star(16,-17,5+Math.round(2*Math.cos(t*9)));
  star(-19,12,3+Math.round(2*Math.sin(t*10)),'#abfaff');
  c.restore();
}
function drawBlessing(g){
  const t=g.age,f=clamp(t/.42,0,1),fade=clamp((1.8-t)*2,0,1);
  const y=65-92*(1-f)**2+3*Math.sin(t*5);
  if(fade){
    showPortrait(herald,280,y,300,false,0,fade);
    // Standalone 3:2 GIF, unlike the regular 8-pose square sheets.
    portrait.style.height=200/H*100+'%';
  }
  c=front;c.save();c.globalAlpha=fade;
  for(let i=-5;i<=5;i++){
    const x=423+i*29*f;
    rect(x,62,9,147+Math.sin(t*6+i)*20,'#ffe56f26');
    line(423+i*7,62,x,208,'#ffea8d66',3);
  }
  for(let i=0;i<4;i++)rect(423-(178-14*i)*f,63+i*2,(356-28*i)*f,2,['#ff9e1c','#ffcb40','#fff393','#fff'][i]);
  c.restore();c=type;c.save();c.globalAlpha=fade;
  for(let i=0;i<31;i++)star(261+i*67%325,70+((i*79+t*35)%162),i%3+1,i%2?'#fff6b6':gold);
  if(g.coin){
    c.globalAlpha=clamp((4.1-t)*5,0,1)*clamp((t-.26)*8,0,1);
    specialCoin(g.coin.x,g.coin.y,t);
  }
  c.restore();c=front;
}
const unit=x=>clamp(x,0,1);
const turn=Math.PI*2;
function vortex(r,a){
  const t=a.age,v=unit((t-.34)/1.41),open=unit(v*5)*unit((1-v)*5);
  const cx=320,cy=169;
  for(let i=0;i<160;i++){
    const angle=i*2.4+v*2,rad=(i*43+410*(1-v))%391;
    rect(cx+rad*Math.cos(angle),cy+rad*.68*Math.sin(angle),1+i%2,1,i%4?'#755cc9':'#ffdaff');
  }
  if(open>0)drawHeavenVortex(cx,cy,230*open,v,t);
  // Each object orbits independently before crossing the event horizon.
  function pull(x,y,lag,draw){
    const q=unit((v-lag)/(.98-lag)),d=1-q*q;
    if(d<.035)return;
    const angle=-q*q*6.4,dx=x-cx,dy=y-cy;
    c.save();c.translate(cx+d*(dx*Math.cos(angle)-dy*Math.sin(angle)),cy+d*(dy*Math.cos(angle)+dx*Math.sin(angle)));
    c.rotate(angle);c.scale(d,d);draw();c.restore();
  }
  for(let i=0;i<r.tiles.length;i++){
    const x=i*TILE-r.scroll,b=r.tiles[i];
    if(x<-TILE||x>W)continue;
    const y=screenY(r,b.y);
    pull(x+16,y,i%6*.048,()=>candle(-16,0,TILE,Math.min(70,Math.abs(b.move)),b.move>0));
  }
  for(const o of r.loot){
    const x=o.x-r.scroll;
    if(x>0&&x<W)pull(x,screenY(r,o.y),.09,()=>coin(0,0,t));
  }
  const absorb=unit(v*4);
  if(absorb<1){
    c.save();c.translate(cx,cy);c.scale(1-absorb,1-absorb);specialCoin(0,0,t);c.restore();
  }
  const actors=a.actors.length?a.actors:[r.stageActor||'bear'];
  actors.forEach((actor,i)=>pull(52+i*72,245,.18,()=>actor==='falcon'?drawFalcon(0,0,.6):villain(actor,'chase',t,0,0)));
  pull(r.p.x,jumpY(r,r.p.y-r.cam),.39,()=>paintPlayer(0,0,{pose:'fall',face:'crash',age:t}));
}
function cloudBank(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  for(const [off,color] of [[11,'#c8a5ea'],[5,'#ffe1cf'],[0,'#fffbef']]){
    for(const [l,w,h] of [[-80,160,11],[-70,140,21],[-57,66,32],[-46,42,40],[10,45,27]]){
      rect(l,off-h,w,h,color);
    }
  }
  c.restore();
}
// A pixel feather fan, pivoted at the shoulder. The outer plumes lead each beat.
const wing=layer(93,84,()=>{
  function plume(x,y,len,slope,thickness){
    for(let i=0;i<len;i++){
      const u=i/len,tip=Math.round(7*u*u*u);
      const top=Math.round(y+u*slope-tip),w=Math.round(thickness*(1-u*u));
      rect(x+i,top-2,1,w+5,'#6652a2');
      rect(x+i,top,1,w+2,'#b0bcff');
      rect(x+i,top,1,w,'#dfedff');
      rect(x+i,top,1,Math.ceil(.74*w),'#fffdf6');
    }
  }
  for(let j=4;j>=0;j--)plume(4,33+j*6,85-j*11,-23+j*9,14-j);
  plume(1,36,56,-13,15);plume(2,39,44,-1,14);plume(4,44,29,5,12);
});
function wings(t,scale){
  for(const side of [-1,1]){
    c.save();c.scale(side*scale,scale);c.rotate(-.24+.35*Math.sin(t*12));
    c.drawImage(wing,5,-41);c.restore();
  }
}
function fireStars(x,y,t){
  if(t<0||t>1.1)return;
  for(let j=0;j<22;j++){
    const angle=j*turn/22,d=(j%2?114:174)*t;
    const px=x+d*Math.cos(angle),py=y+d*Math.sin(angle)+68*t*t;
    star(px,py,Math.round(4*(1-t)),j%2?'#fff':'#ffda33');
  }
}
function drawHeaven(r){
  const a=r.ascension,t=a.age;
  c=front;
  if(t<1.87){
    if(t<.34){
      drawRun(r,r.t+t*.1,0);
      c=front;
      const q=(t/.34)**2;
      specialCoin(a.coin.x+(320-a.coin.x)*q,a.coin.y+(169-a.coin.y)*q-35*Math.sin(q*Math.PI),t);
      rect(0,0,W,H,'#5926be38');star(r.p.x,jumpY(r,r.p.y-r.cam)-22,Math.round(70*t));
      return;
    }
    rect(0,0,W,H,'#08031d');
    vortex(r,a);
    c.globalAlpha=unit((t-1.46)*4);rect(0,0,W,H,'#010010');c.globalAlpha=1;
    return;
  }
  const u=t-1.94,birth=unit(u/.33),rise=unit((u-.21)/.93),land=unit((t-4.42)/.88);
  const colors=['#8167e4','#a383ed','#c79cf3','#e9b6ee','#ffcfdb','#ffdeba','#ffedba','#fff6ce'];
  colors.forEach((color,i)=>rect(0,i*45,W,45,color));
  const sx=320,sy=140;
  for(let i=0;i<20;i++){
    const theta=i*turn/20+t*.15;
    c.fillStyle='#fff3c148';c.beginPath();c.moveTo(sx,sy);
    for(const z of [theta,theta+.102])c.lineTo(sx+400*Math.cos(z),sy+400*Math.sin(z));
    c.fill();
  }
  const scroll=rise*690+Math.max(0,u)*43-260*land*land;
  for(let i=0;i<28;i++){
    const x=(i*163)%760-60,y=((i*57+scroll)%527)-60;
    if(Math.abs(x-sx)>108||y>230)cloudBank(x,y,.58+i%5*.23);
  }
  for(let j=0;j<66;j++){
    const x=(j*137)%W,y=(j*79+scroll*1.73)%H;
    if(rise<1)rect(x,y,2,17+j%31,'#fffcebba');
    else star(x,y,1+j%3,j%3?'#fff':'#fff567');
  }
  if(u<.38){
    c.globalAlpha=1-unit(u/.38);rect(0,0,W,H,'#010010');c.globalAlpha=1;
    for(let j=0;j<35;j++){
      const rad=birth*270,dx=Math.cos(j*2.4),dy=Math.sin(j*2.4);
      line(320+dx*rad*.2,180+dy*rad*.2,320+dx*rad,180+dy*rad,j%2?gold:white,3);
    }
  }
  const flight=unit((t-3)/1.42);
  const finish=320+(r.p.x-320)*land;
  const x=finish+[44,-91,76][a.variant]*Math.sin(flight*turn);
  const y=192+88*Math.sin(rise*Math.PI)+11*rise-18*Math.sin(flight*Math.PI)+21*land*land-72*Math.sin(Math.PI*land);
  if(land){
    for(let i=-5;i<=12;i++){
      const top=H-136*land+Math.abs(i)*27,px=r.p.x+i*34;
      candle(px-16,top,34,170,true);rect(px-16,top,33,3,'#fff0ae');
    }
  }
  for(let i=0;i<5;i++)fireStars(112+i*100,143+(i%2)*81,t-3.08-i*.27);
  if(u>0){
    const flip=flight>0&&flight<.67;
    const pose=flip?(a.variant===1?'double_jump':'flip'):rise<1?'rise':land>.5?'fall':'cheer';
    const age=flip?flight*(a.variant===2?2.34:1.17)%.78:Math.max(0,u);
    const size=(154-67*land)*birth;
    c.save();c.translate(x,y-size*.24);
    wings(t,birth*(1-land*.56));
    const halo=-size*.34;
    for(const [dy,color] of [[2,'#d57b16'],[0,'#fff36b'],[-1,'#fff']]){
      c.beginPath();c.ellipse(0,halo+dy,21,4,0,0,turn);c.strokeStyle=color;c.lineWidth=2;c.stroke();
    }
    c.restore();
    paintPlayer(x,y,{pose,face:'surge',age},size);
  }
  if(t>3.01){
    label('✦  C O D E X  ✦',320,26,11,'#fff6b4','center',3);
    label('극 락',320,57,27,gold,'center',5);
    label('극 락',320,55,27,white);
    if(t>4.45)label('귀환 중',320,292,14,white,'center',4);
  }
}
