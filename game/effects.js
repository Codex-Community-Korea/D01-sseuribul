'use strict';
// Side profile painted at native game resolution. The nose is on the left.
const sedanBody=layer(96,40,()=>{
  function fillRows(rows,color){
    for(const [y,l,r,h] of rows)rect(l,y,r-l,h,color);
  }
  fillRows([[2,43,68,2],[4,36,75,2],[6,32,79,3],[9,26,84,3],[12,19,89,3],
    [15,9,94,3],[18,5,95,3],[21,2,95,5],[26,0,96,6],[32,3,93,3]],'#0b0b21');
  fillRows([[4,43,67,2],[6,36,74,2],[8,32,78,3],[11,26,83,3],[14,21,88,3],
    [16,12,92,3],[19,7,93,3],[22,4,93,5],[27,2,94,4],[31,5,91,2]],'#fcfcff');
  fillRows([[6,43,66,2],[8,36,72,3],[11,31,77,3],[14,27,81,2]],'#142239');
  fillRows([[7,44,51,2],[9,38,45,2],[11,35,41,2],[13,31,37,2],[8,60,68,2],[10,63,72,2],[12,68,75,2]],'#4a769d');
  rect(53,6,3,10,'#090d24');rect(29,14,6,4,'#091124');
  rect(8,22,83,2,'#d5e9fa');rect(5,26,87,6,'#aec6e0');rect(26,30,45,3,'#507096');
  rect(7,20,11,3,'#16203c');rect(4,22,10,2,'#c3faff');rect(9,20,8,1,'#fff');
  rect(2,28,8,2,'#1f233a');rect(83,18,11,4,'#940f37');rect(87,18,7,2,'#ff3457');
  for(const x of [49,68])rect(x,19,5,1,'#52627f');
  rect(38,19,9,1,'#e31931');rect(39,21,7,1,'#da0a29');rect(41,22,3,3,'#da0a29');rect(42,24,1,4,'#ba0c2a');
  for(const x of [20,76]){
    disc(x,30,9,'#080c1b');disc(x,30,6,'#58627d');disc(x,30,5,'#182039');
    rect(x-1,29,3,3,'#e1efff');
  }
});
function sedan(d,r){
  const a=d.age-d.delay,wind=a<0,bump=d.impact?d.age-d.impact:0;
  const x=d.x+(wind?270*(1-clamp(d.age/.5,0,1))**3:0);
  const y=d.lane??aimLane(r,d);
  const pulse=wind&&(Math.abs(a+.7)<.09||Math.abs(a+.41)<.09);
  const old=c;c=type;c.save();
  c.translate(Math.round(x),Math.round(y));
  if(bump){
    c.translate(0,-Math.sin(clamp(bump/.54,0,1)*Math.PI)*19);
    c.rotate(.29*Math.sin(Math.min(1,bump/.48)*Math.PI*2));
  }
  if(wind){
    for(let j=0;j<7;j++){
      const v=(j*.15+d.age*2)%1;
      disc(38+v*20,12-v*12,Math.round(2+v*4),'#c6d7ff88');
    }
    for(let j=0;j<7;j++)rect(-45-j*9,1-j,10,3+2*j,pulse?'#c3f5ffbc':'#7ee9ff49');
  }
  c.drawImage(sedanBody,-48,-22);
  for(const wx of [-28,28])for(let j=0;j<5;j++){
    const angle=j*1.257-(wind?0:a*29);
    rect(wx+Math.cos(angle)*4-1,7+Math.sin(angle)*4,2,2,'#aec3dc');
  }
  if(pulse)star(-40,0,10,'#eeffff');
  if(bump&&bump<.37){
    const q=bump/.37;
    for(let j=0;j<17;j++){
      const angle=j*2.4;
      rect(-43+Math.cos(angle)*q*52,Math.sin(angle)*q*43+q*q*23,4,3,j%2?'#ffe774':'#e1f6ff');
    }
    star(-43,0,Math.round(26*(1-q)),'#fff8da');
  }
  c.restore();c=old;
}
// Spikes, hot seams and a striped base distinguish planted hazards from prizes.
function ironBall(x,y,moving,spent,angle){
  c.save();c.translate(Math.round(x),Math.round(y));
  const hot=spent?'#738198':'#ff2938',glow=spent?'#a9bac9':'#ffe58e';
  if(!moving){
    rect(-16,10,32,6,'#0b1024');
    for(let j=-15;j<14;j+=7)for(let i=0;i<4;i++)rect(j+i,14-i,4,1,spent?'#505c76':'#ffbf24');
  }else if(!spent){
    c.save();c.rotate(angle);
    rect(-27,-4,19,9,'#ca183666');rect(-22,-2,16,5,'#ff642c');c.restore();
  }
  for(let i=0;i<8;i++){
    if(!moving&&i===2)continue;
    c.save();c.rotate(i*Math.PI/4);
    rect(-4,-12,9,5,'#0c0918');rect(-3,-14,7,3,'#0c0918');rect(-1,-16,3,3,'#0c0918');
    rect(-2,-12,5,4,'#7a829c');rect(-1,-14,3,3,'#acb8cb');rect(-1,-13,1,4,'#fff');c.restore();
  }
  disc(0,0,12,'#100a20');disc(0,0,10,hot);disc(0,0,9,'#242344');
  rect(-6,-7,11,2,'#5b5f7d');rect(-7,-6,4,2,'#9da6c1');
  rect(-9,-2,19,7,'#0b0b19');
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)rect(s*(7-2*j)-1,j-2,3,4,hot);
    rect(s*4-1,0,3,2,glow);
  }
  rect(-4,6,9,1,hot);c.restore();
}
// One art path for live and dodged shots. The banker's three coins share a hitbox.
function enemyShot(actor,x,y,dir,moving=true,angle=0,spent=false){
  if(actor==='bear'){ironBall(x,y,moving,spent,angle);return true}
  if(!actor)return false;
  const shot=images[actor+'Shot'],trail=images[actor+'Trail'];
  if(!shot?.naturalWidth)return false;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
  if(moving&&trail?.naturalWidth){
    c.save();c.rotate(angle);c.drawImage(trail,1-trail.width,-5);c.restore();
  }
  if(actor==='pig'){
    for(const side of [-1,1])c.drawImage(shot,-7+side*6,-10,14,13);
  }
  c.drawImage(shot,-(shot.width>>1),-(shot.height>>1)+(actor==='pig'?3:0));
  c.restore();
  return true;
}

// Bake short bursts onto the same logical pixel grid as the candles. No game RNG.
const burstFrames={};
for(const [kind,colors] of Object.entries({
  hit:['#ef214d','#ff8455','#fff8d6'],
  smash:['#f28518','#ffe74b','#fffef0'],
  guard:['#098fc9','#56f5ff','#f0ffff']
})){
  burstFrames[kind]=Array.from({length:12},(_,frame)=>layer(105,105,()=>{
    const [edge,light,core]=colors,u=frame/12,out=1-(1-u)**3;
    const shield=kind==='guard',radius=(shield?19:7)+(shield?19:27)*out;
    c.translate(52,52);
    // The centre opens quickly so the landing point stays readable during hit-stop.
    if(!shield&&frame<5){
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9+.19,l=(i%3===0?31:20)*(1-frame/5);
        for(const [size,col] of [[5,edge],[3,light],[1,core]]){
          const k=(size-1)/2;
          line(-k,-k,l*Math.cos(a)-k,l*Math.sin(a)-k,col,size);
        }
      }
      disc(0,0,10-2*frame,core);
    }
    if(frame<10){
      const segments=shield?6:4;
      for(let i=0;i<segments;i++){
        const a=i*2*Math.PI/segments+.18+u*.45;
        const length=(.93-u*.85)*2*Math.PI/segments;
        for(let j=0;j<length;j+=.024){
          const dx=Math.cos(a+j),dy=Math.sin(a+j);
          const width=frame<4?3:frame<7?2:1;
          rect((radius+1)*dx,(radius+1)*dy,width,width,edge);
          rect(radius*dx,radius*dy,width,width,j<length*.32?core:light);
        }
      }
    }
    for(let i=0;i<11;i++){
      const a=i*2.4+.14,d=9+(29+i%4*3)*out,dx=Math.cos(a),dy=Math.sin(a);
      const x=d*dx,y=d*dy+u*u*7;
      if(frame>8+i%4)continue;
      const len=(1-u)*(4+i%3*3);
      line(x,y,x-len*dx,y-len*dy,i%2?edge:light,frame<7?2:1);
      if(frame<7&&i%3===0)star(x,y,2,core);
      else rect(x,y,1,1,core);
    }
  }));
}
function impactBurst(kind,x,y,age){
  const img=burstFrames[kind][Math.floor(age*36)];
  if(img)c.drawImage(img,Math.round(x)-52,Math.round(y)-52);
}
function contactEffects(r,feet,endAge){
  const now=r.t+(r.end?endAge:0),x=r.p.x;
  const landing=r.landingFX;
  if(landing&&now-landing.t<.24){
    const u=(now-landing.t)/.24,px=landing.x-r.scroll,y=screenY(r,landing.y);
    for(const side of [-1,1]){
      const dist=(landing.hard?31:17)*(1-(1-u)**2);
      const sx=px+side*(7+dist);
      line(sx,y-1,sx-side*dist*(1-u),y-1,'#ffe7af',2);
      for(let i=0;i<(landing.hard?3:2);i++){
        const radius=Math.round(((landing.hard?6:4)-i)*(1-u));
        if(!radius)continue;
        const cx=sx-side*i*5,cy=y-radius-u*(i+2)*3;
        disc(cx,cy,radius,'#ad99a5');
        disc(cx,cy-1,radius-1,'#fff0cd');
      }
    }
  }
  const pickup=now-r.pickupAt;
  if(pickup<.22){
    const u=pickup/.22;
    for(const side of [-1,1]){
      star(x+side*(14+6*u),feet-19+side*7-12*u,Math.ceil(4*(1-u)),side>0?gold:white);
    }
  }
  const hit=r.shock,smash=r.smashFX;
  if(hit)impactBurst('hit',hit.x,jumpY(r,hit.y+19-r.cam)-19,now-hit.t);
  if(smash)impactBurst('smash',smash.x,jumpY(r,smash.y+19-r.cam)-19,now-smash.t);
  impactBurst('guard',x,feet-20,now-r.guardedAt);
}
