'use strict';
// One art path for live and dodged shots. The banker's three coins share a hitbox.
function enemyShot(actor,x,y,dir,moving=true,angle=0){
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
