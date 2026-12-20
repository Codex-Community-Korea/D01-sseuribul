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
  const body=up?'#ff4568':'#328cff';
  x=Math.round(x);y=Math.round(y);h=Math.max(4,Math.round(h));
  const wick=Math.min(11,3+Math.round(h*.16));
  rect(x+w/2-1,y-wick,2,h+wick*2,body);
  rect(x,y,w-1,h,body);
  rect(x,y,w-1,1,up?'#ff91a5':'#84dcff');
}
// Bake the two stamped faces once. The six lobes share a single gold rim.
function knot(scale,color){
  c.save();c.scale(scale,scale);c.lineJoin=c.lineCap='round';c.beginPath();
  for(let i=0;i<6;i++){
    c.moveTo(0,61);c.lineTo(-106,0);c.lineTo(-106,-88);
    c.bezierCurveTo(-106,-163,-20,-193,30,-142);
    c.rotate(Math.PI/3);
  }
  c.strokeStyle=color;c.lineWidth=21;c.stroke();c.restore();
}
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
      knot(.085,'#9a4706');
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
const conePixels=[
  '...ooo.ooo...','..owrrorero..','..orrrrrrro..','...orrrrro...',
  '..oworrrowo..','.owwworowwwo.','owwppwowwpwwo','owpppppppppwo',
  'oppwwpppwwppo','.oooyoooyooo.','...oybybyo...','...obybybo...',
  '....oybyo....','....obybo....','.....oyo.....','......o......'
];
const coneColors={o:'#391c37',w:'#fffde3',p:'#ff9dbb',r:'#fa3159',e:'#ff7d8a',y:'#ffd976',b:'#c86c24'};
function iceCream(x,y){
  const prev=c;c=type;
  sprite(conePixels,coneColors,x-13,y-16,2);
  c=prev;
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
function drawMarketImpact(r,t){
  const impact=r.impact;
  if(!impact)return;
  const age=t-impact.t;
  if(age>1.42)return;
  const x=impact.scroll==null?impact.x:impact.x-(r.scroll-impact.scroll);
  const {up,hard}=impact,color=up?'#ff455b':'#309cff',glint=up?'#ffdf69':'#9beaff';
  const y=screenY(r,impact.y);
  c.save();
  c.beginPath();c.rect(0,62,591,257);c.clip();
  if(impact.contactX!=null&&age<.24){
    const start=impact.contactX-(r.scroll-impact.scroll);
    const edge=start+(x-start)*Math.min(1,age/.14);
    for(let j=0;j<5;j++){
      const px=edge-j*5,py=surface(r,r.at(px));
      rect(px,py-4-j%2*3,5,3,j%2?white:glint);
    }
  }
  if(impact.shape){
    // Two expanding pixel shock fronts stay on the candle that took the hit.
    for(const delay of [0,.105]){
      const f=(age-delay)/.48;
      if(f<0||f>=1)continue;
      const radius=(hard?122:82)*(1-(1-f)**3);
      c.globalAlpha=(1-f)*.95;
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24;
        const xx=x+Math.round(Math.cos(a)*radius/3)*3;
        const yy=y+Math.round(Math.sin(a)*radius*.14)*3;
        rect(xx-3,yy-1,7,3,delay?color:glint);
      }
    }
    for(let j=0;j<6;j++){
      const f=(age-j*.04)/.43;
      if(f<0||f>=1)continue;
      const cx=x+j*TILE,cy=surface(r,r.at(cx));
      const reach=Math.round((hard?79:54)*Math.sin(f*Math.PI));
      c.globalAlpha=(1-f)*.85;
      if(up){
        for(let k=-1;k<=1;k++){
          const h=reach*(k?.6:1);
          rect(cx+8*k-2,cy-h,4,h,color);
          rect(cx+8*k-1,cy-h,2,h,glint);
          star(cx+8*k,cy-h,3,white);
        }
      }else{
        let u=cx,v=cy-reach;
        for(let k=1;k<=5;k++){
          const xx=cx+(k===5?0:k%2?6:-6),yy=cy-reach*(1-k/5);
          line(u,v,xx,yy,color,5);line(u,v,xx,yy,white,2);
          u=xx;v=yy;
        }
      }
    }
    c.globalAlpha=1;
  }
  if(age<.42){
    const k=age/.42;
    c.globalAlpha=(1-k)*(hard?.23:.11);
    rect(0,62,591,257,color);
    c.globalAlpha=1-k;
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a);
      const dist=10+Math.sqrt(k)*(hard?76:45);
      const span=dist+(1-k)*(i%2?12:28);
      line(x+dx*dist,y+dy*dist*.57,x+dx*span,y+dy*span*.57,i%2?white:glint,2);
    }
  }
  if(impact.shape&&age<.58){
    const k=age/.58;
    for(let j=0;j<3;j++){
      const x0=x+j*TILE;
      const top=surface(r,r.at(x0));
      const h=14+24*Math.sin(Math.PI*k);
      c.globalAlpha=(1-k)*.9;
      for(const side of [-1,1])line(x0+side*8,top-8-h*.5,x0,top-8-(up?h:0),glint,3);
    }
    c.globalAlpha=1;
  }
  if(impact.broken&&age<.7){
    for(let i=0;i<6;i++){
      const q=(age-i*.05)/.39;
      if(q<0||q>=1)continue;
      const cx=x+i*TILE,cy=surface(r,r.at(cx));
      c.globalAlpha=1-q;
      for(let j=-1;j<=1;j++){
        const xx=cx+j*(6+q*22),yy=cy-4-q*(j===0?80:51)+q*q*50;
        rect(xx-4,yy,9,7,'#2687ff');rect(xx-4,yy,9,2,'#dcffff');
      }
    }
    const time=age/.7;
    c.globalAlpha=1-time*time;
    for(let j=0;j<26;j++){
      const vx=(j*67%181)-83,vy=42+j*43%124;
      const xx=x+vx*time,yy=y-vy*time+135*time*time;
      c.save();c.translate(xx,yy);c.rotate((j%2?-1:1)*time*7);
      rect(-4,-3,6+j%7,3+j%6,j%3?'#288aff':'#ff4d68');
      rect(-4,-3,6+j%7,1,'#bef8ff');c.restore();
    }
  }
  c.restore();
}
function drawAttraction(r,py){
  for(const f of r.pull){
    const q=clamp((r.t-f.t)/.245,0,1),k=q*q;
    const lift=4*q*(1-q),s=(1-.82*q)*(f.cash?1.2:1);
    const x=f.x+(r.p.x-f.x)*k+lift*8;
    const y=(f.y-r.cam)*(1-k)+(py-(r.mount?41:18))*k-lift*17;
    rect(x+3,y-4,2,2,white);rect(x-5,y+4,2,2,gold);
    if(f.prize){c.save();c.translate(x,y);c.scale(s*.7,s*.7);projectile(f.prize,0,0);c.restore()}
    else coin(x,y,r.t,s,f.cash,f.slot);
  }
}
function stampTariff(r){
  const age=r.event.age;
  if(age<.7||age>2.3)return;
  const q=clamp((age-.7)/.75,0,1);
  const hand=propPoint(r.event,r),target=r.event.stampX==null?r.p.x+132:r.event.stampX-r.scroll;
  const f=Math.min(1,q/.68),scale=.32+.68*f;
  const x=hand.x+(target-hand.x)*(1-(1-f)**2);
  const floor=surface(r,r.at(target));
  const peak=Math.min(floor-30,Math.max(144,floor-76));
  const bottom=f<1?hand.y+8+(peak-hand.y-8)*f*(2-f):peak+(floor-peak)*((q-.68)/.32)**2;
  const prev=c;c=type;c.save();c.globalAlpha=clamp((2.3-age)*3,0,1);
  if(age<1.69){
    c.save();c.translate(x,bottom);c.rotate(-.42*(1-f));c.scale(scale,scale);
    box(-13,-48,26,23,ink,4);box(-10,-45,20,17,'#fb4b49',3);
    rect(-6,-42,8,3,'#ffcb87');rect(-6,-30,12,14,'#b02b37');
    box(-35,-20,70,21,ink,3);rect(-32,-17,64,9,'#ee4c48');
    rect(-32,-8,64,6,'#ffe4a8');c.restore();
  }
  if(age>=1.45){
    box(x-41,bottom-29,82,29,'#680a26');rect(x-39,bottom-27,78,25,'#ff4338');
    rect(x-37,bottom-25,74,21,'#fff1ba');label('관세 25%',x,bottom-14,13,'#ce1830');
  }
  c.restore();c=prev;
}
// All portrait effects share the same coordinate space and mirror with the GIF.
function propPoint(e,r,otherHand=false){
  const pose=castPose(e,r),[u,v]=e.origin;
  return {x:pose.x+pose.size*(pose.left!==otherHand?100-u:u)/100,y:pose.y+pose.size*v/100};
}
function newsAccent(e,r,py){
  const age=e.age;
  const pulse=age-(e.replyAt??e.clinkAt??-10);
  if(pulse>=0&&pulse<.34){
    const {x,y}=propPoint(e,r),f=pulse/.34,prev=c;c=type;
    for(let j=0;j<9;j++){
      const a=j*2*Math.PI/9,radius=8+f*33;
      star(x+radius*Math.cos(a),y+radius*Math.sin(a),Math.round(4*(1-f)),j%2?white:gold);
    }
    c=prev;
  }
  if(age<.2||age>1.18)return;
  const {x,y}=propPoint(e,r);
  const prev=c;c=type;c.save();
  c.beginPath();c.rect(0,110,590,199);c.clip();
  if(e.skill==='heart'&&age<.55){
    // The effect reaches the player on the automatic heal beat, unlike the cone pickup.
    const f=clamp((age-.2)/.28,0,1);
    const xx=x+(r.p.x-x)*f,yy=y+(py-41-y)*f-100*f*(1-f);
    if(f<.64&&e.healIcon==='chicken'){
      line(xx,yy,xx+9,yy+7,white,4);disc(xx+10,yy+9,3,white);
      disc(xx-3,yy-3,9,ink);disc(xx-3,yy-3,7,'#d86926');rect(xx-8,yy-7,7,3,gold);
    }else if(f<.64&&e.healIcon==='noodles'){
      for(let j=0;j<3;j++)line(xx-6+j*6,yy-9,xx-4+j*6,yy-5,white,2);
      box(xx-11,yy,22,7,ink);rect(xx-8,yy+1,16,5,'#7cafef');
      rect(xx-11,yy-3,22,4,white);rect(xx-8,yy-2,16,2,gold);
    }else heart(xx-9,yy-8,2);
  }else if(e.liftIcon&&age>=.26&&age<.48){
    // Meet the first affected candle on the same tick as chartWave.
    const f=(age-.26)/.22,tx=e.liftX-r.scroll;
    const ty=surface(r,r.at(tx)),dir=tx>x?1:-1;
    const xx=x+(tx-x)*f,yy=Math.max(120,y+(ty-y)*f-118*f*(1-f));
    if(e.liftIcon==='planet'){
      disc(xx,yy,11,ink);disc(xx,yy,9,'#ff724b');
      rect(xx-7,yy-4,8,3,'#ffb45c');rect(xx,yy+2,7,3,'#b94131');
      star(xx-dir*15,yy+6,3,gold);
    }else if(e.liftIcon==='loss')projectile('candle',xx,yy);
    else projectile('rocket',xx,yy,dir,Math.atan2(ty-y-118+236*f,Math.abs(tx-x)));
  }else if(age<.72&&!e.liftIcon&&!['laser','hammer','boomerang'].includes(e.skill)){
    const s=Math.round(Math.sin((age-.2)*Math.PI/.52)*6);
    star(x,y,s,e.good?gold:'#ff6442');
    if(e.skill==='chips'){
      const other=propPoint(e,r,true);star(other.x,other.y,s,gold);
    }
  }
  c.restore();c=prev;
}
function eyeBeam(d,r){
  const p=castPose(d.source,r),a=d.age-d.delay;
  const level=d.lane??aimLane(r,d);
  const active=a>=0,hot=d.lane!=null;
  const color=hot?'#ff284e':'#ffb445';
  const prev=c;c=type;c.save();
  const charge=clamp((d.age-.32)/.74,0,1);
  if(!active){
    const pulse=Math.floor(d.age*9)%2;
    box(268,113,104,22,'#30071d');
    box(270,115,100,18,pulse?'#ff193a':'#860b28');
    label('WARNING',320,124,12,pulse?'#fff':'#ff9182','center',1);
    rect(270,134,100*charge,2,'#fff37f');
  }
  // Both lanes clear in one timed jump.
  const join=391;
  for(const u of [.37,.505]){
    const lane=d.double&&u===.37?level-16:level;
    const x=p.x+u*p.size,y=p.y+p.size*.45;
    if(!active&&charge>0)for(let k=0;k<7;k++){
      const angle=k*6.28/7+charge*4,dist=4+(1-charge)*19;
      rect(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist,2,2,k%2?white:'#ff3356');
    }
    const radius=active?7:2+Math.round(4*charge);
    disc(x,y,radius,color);star(x,y,radius+2,white);
    if(active){
      line(x,y,join,lane,color,5);line(x,y,join,lane,white,2);
    }else for(let j=0;j<21;j++){
      const q=j/21;rect(x+(join-x)*q,y+(lane-y)*q,3,2,color);
    }
  }
  for(let j=0;j<(d.double?2:1);j++){
    const lane=level-j*16;
    if(active){
      rect(0,lane-6,join+3,14,'#ff164b88');rect(0,lane-3,join+3,8,color);
      rect(0,lane-1,join+3,4,white);star(join,lane,12,'#fff282');
    }else{
      for(let j=0;j<join;j+=12)rect(j,lane,hot?8:4,2,color);
      const x=d.aimX??r.p.x;
      for(const s of [-1,1])rect(x+s*18,lane-5,2,12,color);
    }
  }
  c.restore();c=prev;
}
function hammerFall(d,r){
  const hand=propPoint(d.source,r),u=clamp(d.age/d.delay,0,1);
  const x=d.targetX==null?d.x:d.targetX-r.scroll,y=surface(r,r.at(x));
  // Raise the head over the grip, pause, then accelerate down into the chart.
  const lift=Math.min(1,u/.36),swing=clamp((u-.44)/.56,0,1)**2;
  let gx=hand.x,gy=hand.y;
  const dx=x-gx,dy=y-21-gy;
  const endAngle=Math.atan2(dy,dx)-(dy>0?2*Math.PI:0);
  const windup=-1.67+.19*lift;
  let angle=windup+(endAngle-windup)*swing;
  // The shaft extends during the downswing, keeping the grip in the original fist.
  let length=52+10*lift+(Math.hypot(dx,dy)-62)*swing;
  const prev=c;c=type;c.save();
  if(d.bounce){
    const start=screenY(r,d.fromY);
    const hx=(d.world-r.scroll)*(1-u)+x*u;
    const hy=Math.max(121,start+(y-start)*u-320*u*(1-u));
    angle=Math.PI*(1+2*u);length=60;
    gx=hx-60*Math.cos(angle);gy=hy-60*Math.sin(angle);
    rect(x-15,y-3,30,3,'#ff354c');
    star(x,y-9,4+Math.sin(26*u)*2,gold);
  }
  for(let i=1;i<=7;i++){
    const a=angle+i*.11;
    if(swing>.04)rect(gx+length*Math.cos(a),gy+length*Math.sin(a),7,4,'#ffda7b99');
  }
  c.translate(gx,gy);c.rotate(angle);
  const start=d.bounce?-7:9;
  rect(start,-6,length-start+4,12,ink);rect(start,-4,length-start,8,'#ab512d');
  rect(start,-4,length-start,2,'#ffd274');
  c.translate(length-60,0);
  box(50,-23,22,46,ink,3);rect(53,-20,16,40,'#6b7395');
  rect(53,-20,4,40,'#d5e4ff');rect(53,13,16,5,'#ff9443');
  c.restore();c=prev;
  for(let k=-1;k<=1;k++)rect(x+k*12-5,y-4,10,3,'#ff6645');
}
function swoop(d,r){
  const a=d.age-d.delay,y=d.lane??aimLane(r,d);
  const rise=80*clamp(-a/d.delay,0,1)**2;
  drawFalcon(d.x+Math.min(0,a)*105,y-16-rise,.36-d.travel+a);
  if(a<0)for(let j=0;j<10;j++)rect(40+(r.p.x-40)*j/10,y,5,3,'#ffba52');
}
function planted(d,r){
  const a=d.age-d.delay,origin=d.origin??r.chase.x+22;
  const ground=enemyFoot(r,origin-22);
  if(a<0){star(origin,ground-50,5,gold);return}
  const q=clamp(a/d.travel,0,1),floor=surface(r,r.at(d.x));
  const x=origin+(d.x-origin)*q,y=ground-45+(floor-ground+29)*q-272*q*(1-q);
  if(q<1){
    const marker=q>.65?images.targetHot:images.targetDim;
    if(marker.naturalWidth)c.drawImage(marker,Math.round(d.x)-18,Math.round(floor)-11);
    else rect(d.x-17,floor-3,34,3,'#ff3157');
  }
  else{
    rect(x-18,floor-3,36,3,'#fb2547');
    for(let j=0;j<3;j++)rect(x-15+j*13,floor-5-4*Math.sin(r.t*10+j),3,3,'#ff985b');
  }
  const angle=Math.atan2(floor-ground+29-272*(1-2*q),d.x-origin);
  if(!enemyShot(d.thrower,x,y,1,q<1,angle))projectile(d.object,x,y,1,q*6.28);
}
function aimEffect(d,r,a){
  const x=d.x,y=surface(r,r.at(x)),locked=d.age>=d.lock;
  const color=locked?'#ff4659':'#ffdb56';
  if(x<-28||x>604)return;
  if(a<0){
    rect(x-26,108,52,199,'#ff374428');
    for(let j=108;j<307;j+=12){rect(x-26,j,2,7,color);rect(x+24,j,2,7,color)}
    for(const k of [-1,1])line(x+k*10,y-14,x,y-4,color,3);
  }
  const top=clamp(y,136,300),k=clamp(1+a/.56,0,1);
  if(d.source?.landing&&a<0&&k===0){
    const hand=propPoint(d.source,r),f=clamp(d.age/(d.delay-.56),0,1);
    const prev=c;c=type;
    const facing=hand.x>x?-1:1;
    const angle=-Math.PI/2+facing*Math.PI*(.25*(1-f)-f**3);
    projectile('rocket',hand.x+(x-hand.x)*f,hand.y+(84-hand.y)*f*(2-f),1+.7*f,angle);
    c=prev;
  }
  if(k>0&&a<0){
    const yy=84+(top-103)*k*k;
    c.save();c.translate(x,yy);
    c.scale(1.28,1.28);projectile('rocket',0,0,1,Math.PI/2,r.t);c.restore();
  }
  if(a>=0)star(x,top-5,18,'#ffaf35');
}
function hazard(d,r){
  if(d.thrower==='falcon')return swoop(d,r);
  if(d.kind==='eye')return eyeBeam(d,r);
  if(d.kind==='hammerFall')return hammerFall(d,r);
  if(d.kind==='plant')return planted(d,r);
  if(d.object==='sedan')return sedan(d,r);
  if(d.kind==='shot')return incoming(d,r);
  const a=d.age-d.delay,x=d.x;
  if(d.kind==='drop'||d.source?.landing)return aimEffect(d,r,a);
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
    const y=surface(r,r.at(x));
    rect(x-22,y-18,44,20,'#ff165e');rect(x-16,y-15,32,14,'#ff9d5a');
    star(x,y-9,19,white);
  }
}
function drawRun(r,t,endAge){
  city(r.scroll,r.chapter?r.travelCity:t);c=back;
  rect(0,0,W,H,'#08122c33');
  chartGrid(r);
  if(r.chapter&&r.stage>=2&&!regimes[r.phase].dir)rect(0,62,W,298,'#5a195538');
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
  // The portrait and speech overlays sit above both chart and world canvases.
  back.save();back.translate(sx,sy);
  c=back;
  let lastTop;
  for(let j=Math.floor(r.scroll/TILE);j*TILE-r.scroll<W;j++){
    const b=r.tiles[j],x=Math.round(j*TILE-r.scroll),u=reveal(b,t);
    c=back;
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
    if(b.golden){
      rect(x,y,TILE-1,5,'#f69210');rect(x,y,TILE-1,2,'#fff49b');
      if(Math.sin(t*5+j)>.45)star(x+7,y-2,3,gold);
    }
    c.globalAlpha=1;
    if(b.glow>t){
      c.globalAlpha=(b.glow-t)*.85;
      rect(x+3,y+2,TILE-6,h-3,b.tint);
      rect(x,y-3,TILE,5,white);
      const d=b.bias?-b.bias:Math.sign(b.move);
      for(let k=0;k<3;k++){
        line(x+10,y+d*(5-k*11),x+16,y-d*k*11,b.tint,2);
        line(x+16,y-d*k*11,x+22,y+d*(5-k*11),b.tint,2);
      }
      c.globalAlpha=1;
    }
    if(b.cracked>t||b.wired>t)c=front;
    if(b.cracked>t){
      rect(x,y-3,TILE,4,'#ff592a');
      for(let n=0;n<3;n++){
        const xx=x+4+n*10;
        line(xx,y,xx+5,y+5,ink,3);line(xx+5,y+5,xx+1,y+10,ink,2);
        if((Math.floor(13*t)+n)%3===0)star(xx,y-6,3,gold);
      }
    }
    if(b.wired>t){
      rect(x,y-2,TILE,4,'#ff4635');
      for(let i=0;i<4;i++){
        const bend=(i%2?1:-1)*Math.sin(23*t)*4;
        line(x+i*8,y-8+bend,x+i*8+8,y-8-bend,ink,4);
        line(x+i*8,y-8+bend,x+i*8+8,y-8-bend,'#8bfaff',2);
      }
      star(x+4,y-12,3+2*Math.sin(t*19),gold);
    }
    if(b.move>=52&&u>.35&&(!r.event||Math.abs(x-r.p.x)<128)){label('▲',x+TILE/2,y+17,11,white,'center',2);label('▲',x+TILE/2,y+26,11,white,'center',2)}
  }
  back.restore();c=front;
  for(const o of r.loot){
    const x=o.x-r.scroll,tile=r.at(x),ground=tile.y;
    if(o.fallAt==null&&o.type!=='cash'&&o.type!=='iceCream'&&reveal(tile,t)<.35)continue;
    const y=(reveal(tile,t)?surface(r,tile):HORIZON)+(o.y-ground)+Math.sin(t*6+x*.02)*2;
    if(o.fallAt!=null&&t-o.fallAt<(o.fallDuration??.32)){
      const q=(t-o.fallAt)/(o.fallDuration??.32);
      const yy=o.fromY+(y-o.fromY)*q*q;
      if(yy>65)coin(x,yy,t,1.2,o.type==='cash',Math.floor(o.x/TILE));
      continue;
    }
    if(o.type==='ride'){ridePickup(o.ride,x,y,t);continue}
    if(o.type==='iceCream'){
      const u=clamp((t-o.launch)/o.flight,0,1);
      if(u<1&&r.event){
        const {x:sx,y:sy}=propPoint(r.event,r);
        iceCream(sx+(x-sx)*u,sy+(y-sy)*u-156*u*(1-u));
      }else iceCream(x,y);
      continue;
    }
    if(o.launch&&t<o.launch+.32){
      const h=(t-o.launch)/.32;
      if(h>=0){
        if(r.event){
          const {x:sx,y:sy}=propPoint(r.event,r,o.otherHand);
          const prev=c;c=type;
          const arc=r.event.duo?32:128;
          const xx=sx+(x-sx)*h,yy=Math.max(118,sy+(y-sy)*h-arc*h*(1-h));
          if(!o.prize||o.prize==='card'&&h<.36){
            // The coin spray passes behind the face. The actual prop stays in front.
            if(!o.prize)c=prev;
            coin(xx,yy,t,1.2,true);
          }
          else projectile(o.prize,xx,yy,1,h*Math.PI*2);
          c=prev;
        }else coin(x,y,t,1.3,true);
      }
    }else if(o.type==='heart')heart(x-9,y-8,2);
    else if(o.prize)projectile(o.prize,x,y);
    else coin(x,y,t,o.type==='cash'?1.3:1,o.type==='cash',Math.floor(o.x/TILE));
  }
  drawMarketImpact(r,t);
  if(r.event?.skill==='friends'&&r.event.age>.48){
    // A curtain of banknotes behind the playable gold drops.
    const age=r.event.age-.48;
    c.save();c.globalAlpha=.82*clamp((3.72-age)*2,0,1);
    for(let i=0;i<35;i++){
      const f=age*(.49+i%4*.075)+i*.117;
      if(f<1&&age<.2)continue;
      const x=14+i*137%543+Math.sin(f*6.28)*11,y=68+(f%1)*238;
      c.save();c.translate(x,y);c.rotate(Math.sin(i+f*6.28)*.65);
      rect(-8,-4,16,8,'#09513a');rect(-7,-3,14,6,'#77eca5');
      rect(-5,-2,10,4,'#28aa70');disc(0,0,2,'#fff8ac');c.restore();
    }
    c.restore();
  }
  if(r.dove)drawDove(r.dove.x,r.dove.y,t);
  if(r.event?.skill==='stamp')stampTariff(r);
  tape(r);
  const p=r.p;
  const foot=Math.min(p.y-r.cam,screenY(r,r.at(p.x).y));
  const py=p.ground?surface(r,r.at(p.x)):jumpY(r,foot);
  if(r.fighting)drawBoss(r);
  else drawPursuit(r,py);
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
  drawAttraction(r,py);
  contactEffects(r,py,endAge);
  if(r.event)newsAccent(r.event,r,py);
  for(const d of r.passedShots){
    if(d.landed){
      enemyShot(d.actor,d.x,surface(r,r.at(d.x))-16,1,false,0,true);
      continue;
    }
    const y=d.y;
    if(d.object==='talon')drawFalcon(d.x,y-15,.6);
    else if(!enemyShot(d.actor,d.x,y,d.dir))projectile(d.object,d.x,y,d.dir,d.angle,t);
  }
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
  const close=r.p.x-h.x<=78;
  const attack=r.t-h.meleeAt,release=r.t-h.throwAt;
  c.save();
  if(h.active){
    c.globalAlpha=.76+.23*Math.cos(h.age*(close?31:17));
    const width=close?118:61;
    const edge=c.createLinearGradient(0,0,width,0);
    edge.addColorStop(0,close?'#ff143ea8':'#ff283d66');edge.addColorStop(1,'#ff283d00');
    rect(0,63,width,258,edge);rect(0,63,3,258,'#ff4254');
    const warningY=clamp(py-97,119,204);
    box(3,warningY,66,19,ink,3);
    box(5,warningY+2,62,15,close?'#f31a39':'#ba1c3f',2);
    label(close?'!!  위험':'!  추격 주의',36,warningY+10,9,'#ffffff','center',0,57);
  }
  c.globalAlpha=1;
  if(h.x>-36){
    const kick=clamp((r.t-h.kickAt)/.5,0,1);
    const foot=enemyFoot(r,h.x)-36*Math.sin(kick*Math.PI);
    if(kick<1){
      c.translate(h.x,foot-34);c.rotate(-kick*2.6);c.translate(-h.x,34-foot);
    }
    if(release>=-.4&&release<.24)villain(h.actor,'throw',release+.4,h.x,foot);
    else if(attack<.72)villain(h.actor,'melee',attack,h.x,foot);
    else villain(h.actor,'chase',r.t,h.x,foot);
  }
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
// 512 x 320 source cells, 110 ms each. The contact baseline is row 288.
const mountSeats={
  bull:[228,[120,124,128,124,124,124,124,124],.203],
  rocket:[280,[156,156,156,156,156,156,156,156],.225],
  carpet:[256,[208,208,204,208,208,208,208,208],.208],
  limo:[208,[108,120,124,120,120,112,112,112],.212]
};
function rider(r,py,frame){
  const {p,t,mount}=r;
  const id=mount.ride,meta=rides[id];
  const y=py;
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
  const index=Math.floor((t-mount.started)/.11)%8;
  frame={...frame,age:index*.11+.001};
  const [seatX,seatY,k]=mountSeats[id];
  const layerAt=img=>{
    if(!img?.naturalWidth)return false;
    c.drawImage(img,index*512,0,512,320,p.x-256*k,y-288*k,512*k,320*k);
    return true;
  };
  if(id==='bull'&&p.ground&&r.speed>0){
    for(let j=0;j<5;j++){
      const u=(t*3.5+j/5)%1;
      rect(p.x-27-u*39,y-3-9*u,6-u*4,3,j%2?'#ffdd90':'#ff8b38');
    }
  }
  if(layerAt(images[id+'_move'])){
    const seated=id==='bull'||id==='rocket';
    const dx=seated?-14:0;
    const dy=id==='limo'?8:id==='rocket'?7:id==='bull'?2:0;
    const ax=p.x+(seatX-256+dx)*k,ay=y+(seatY[index]-288+dy)*k;
    c.save();
    if(seated){
      c.translate(ax,ay);
      c.rotate(id==='rocket'?.18:.08);
      c.translate(-ax,-ay);
    }
    paintPlayer(ax,ay,frame,90);
    c.restore();
    if(id==='limo')layerAt(images.limo_front);
  }else{
    rideImage(id,p.x,y,meta.height);paintPlayer(p.x,y-meta.seat,frame,90);
  }
  c.restore();
}

function projectile(kind,x,y,dir=1,angle=0,age=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);c.rotate(angle);
  if(kind==='earbuds'){
    c.lineCap='round';c.lineJoin='round';
    for(const [size,color] of [[5,'#fff1ce'],[3,'#100f1a']]){
      c.beginPath();c.moveTo(-12,-10);c.bezierCurveTo(-18,1,6,5,-1,15);
      c.bezierCurveTo(-8,22,-9,7,2,3);c.quadraticCurveTo(17,0,12,-11);
      c.lineWidth=size;c.strokeStyle=color;c.stroke();
    }
    for(const x of [-12,12]){
      disc(x,-10,6,white);disc(x,-10,5,'#0a0d1a');rect(x-2,-13,3,2,'#9faac6');
    }
  }else if(kind==='wave'){
    for(let i=-15;i<=13;i+=7){
      const h=17-Math.abs(i)*.7;
      rect(i,-h,6,h+10,'#c03739');rect(i,-h,5,h+4,'#ff923a');rect(i,-h,5,5,'#ffef7b');
    }
  }else if(kind==='candle'){
    rect(-2,-16,4,32,'#bafaff');rect(-9,-11,18,22,ink);rect(-7,-9,14,18,'#1786ff');rect(-7,-9,14,3,'#65f5ff');
  }else if(kind==='falseGold'){
    for(const off of [-15,0,15]){
      disc(off,0,10,ink);disc(off,0,9,'#ff2246');disc(off,0,6,gold);
      line(off-4,-4,off+3,3,ink,2);line(off-4,3,off+3,-4,ink,2);
    }
  }else if(kind==='scythe'){
    for(let i=0;i<25;i++){
      const j=i-12;
      rect(j,Math.round(j*j*.055)-3,2,6,'#a45bff');rect(j,Math.round(j*j*.055)-4,2,3,'#fff0ff');
    }
  }else if(kind==='skull'){
    disc(0,-2,12,ink);disc(0,-2,10,white);rect(-6,5,12,6,white);
    for(const side of [-1,1]){disc(side*4,-3,3,ink);rect(side*2,7,1,4,ink)}
  }else if(kind==='bag'){
    disc(0,2,12,ink);disc(0,2,10,'#e18019');disc(0,1,8,gold);
    rect(-5,-12,10,5,'#ffb220');rect(-5,-8,10,2,'#9d3422');
    rect(-1,-4,2,10,'#974712');rect(-4,0,8,2,'#974712');
  }else if(kind==='rocket'){
    // The jet is light only. The body and its porthole mark the damage lane.
    const flicker=Math.floor(age*19)%4;
    for(let i=0;i<8;i++){
      const width=11+2*(4-Math.abs(i-4))+flicker;
      rect(-18-width,4-i, width+2,1,'#ff5320');
    }
    rect(-34-flicker,-2,16+flicker,4,'#ffb321');
    rect(-29,-1,11,2,'#fff8bb');rect(-40+flicker,4,3,2,'#ffb727');
    rect(-41-flicker,-4,3,2,'#ff7626');
    box(-21,-8,10,16,'#170d29');rect(-19,-6,5,12,'#68637e');rect(-19,-4,5,3,'#dfedfb');
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      for(let i=0;i<12;i++){
        const h=14-Math.floor(i*i/21);
        rect(-19+i,4,2,h-3,'#220e27');
        if(i>0)rect(-19+i,5,1,h-6,i<4?'#b41935':'#ff3c34');
      }
      c.restore();
    }
    box(-16,-11,29,22,'#241029',3);box(-14,-9,26,18,'#ffd9ac',2);
    rect(-14,-7,26,11,'#fff7da');rect(-14,5,24,3,'#ebad75');
    rect(-15,-9,4,18,'#e8292b');rect(-14,-7,2,6,'#ff8970');
    for(let i=0;i<14;i++){
      const h=10-Math.floor(i*i/18);
      rect(8+i,-h,2,2*h+1,'#2b1126');
      if(i<12)rect(8+i,2-h,1,2*h-3,'#f8282a');
    }
    rect(10,-6,5,2,'#ff9e85');rect(15,-4,3,2,'#fff2cc');
    disc(-2,0,8,'#461433');disc(-2,0,7,'#db292b');disc(-2,0,6,'#151c45');
    disc(-2,0,5,'#1266b1');disc(-3,-1,4,'#23caff');
    rect(-6,-2,2,3,'#fff');rect(-5,-4,4,2,'#fff');rect(0,2,2,1,'#96f5ff');
  }else if(kind==='wafer'){
    disc(0,0,12,ink);disc(0,0,11,gold);disc(0,0,9,'#8973e6');
    for(let i=-6;i<=6;i+=4)for(let j=-6;j<=6;j+=4){
      if(i*i+j*j<=50)rect(i-1,j-1,3,3,i+j<0?'#bcfaff':'#dab0ff');
    }
    star(-7,-7,3,white);
  }else if(kind==='chip'){
    box(-11,-11,22,22,ink);box(-10,-10,20,20,gold);
    for(let i=-6;i<=6;i+=4){rect(i,-12,2,24,gold);rect(-12,i,24,2,gold)}
    rect(-8,-8,16,16,'#136852');rect(-5,-5,10,10,'#72f4c2');rect(-4,-4,6,2,white);
  }else if(kind==='card'){
    for(let i=-10;i<=10;i+=5)rect(i,-11,3,22,gold);
    box(-15,-10,30,20,ink);rect(-13,-8,26,16,'#69c530');rect(-10,-6,20,12,'#135547');
    for(const dx of [-5,5]){disc(dx,0,5,ink);disc(dx,0,3,'#90c4cd');disc(dx,0,1,ink)}
  }else if(kind==='hammer'){
    c.rotate(-.7);rect(-3,-7,6,23,ink);rect(-2,-6,4,20,'#ee8532');
    box(-13,-13,26,14,ink,2);rect(-11,-11,22,10,'#77869f');rect(-11,-11,22,3,white);
  }else if(kind==='phone'){
    box(-10,-15,20,30,ink);box(-8,-13,16,26,'#ff465a');rect(-6,-10,12,17,'#663683');
    rect(-1,9,3,2,white);rect(-4,-8,2,7,'#d6affe');
  }else if(kind==='tariff'){
    box(-11,-13,22,26,ink,2);rect(-9,-11,18,22,'#fff3bd');
    for(const j of [-8,-4,0])rect(-7,j,13,2,'#72394d');
    rect(0,3,7,6,'#fc4259');
  }else{
    box(-14,-12,28,24,ink,4);box(-12,-10,24,20,'#d92c52',3);
    if(kind==='rate'){
      line(-5,6,5,-6,white,2);disc(-5,-4,2,white);disc(5,4,2,white);
    }else{
      rect(-2,-7,4,9,white);
      for(let i=0;i<7;i++)rect(i-7,i,15-2*i,1,white);
    }
  }
  c.restore();
}
function incoming(d,r){
  if(d.age<d.warningAt)return;
  const rear=d.dir>0,edge=d.x;
  const y=d.lane??aimLane(r,d);
  const startAt=d.warningAt??0;
  const f=clamp((d.age-startAt)/(d.delay-startAt),0,1);
  if(f<1){
    if(d.groundEffect){
      if(d.world!=null){
        const ground=surface(r,r.at(edge));
        rect(edge-13,ground-3,26,3,'#ff554b');
      }
    }else if(!d.echo||d.warningAt){
      const start=rear?86:r.p.x+32,stop=rear?r.p.x-29:400;
      c.save();c.globalAlpha=.38+.32*f;
      for(let x=start;x<stop;x+=13)rect(x,y,7,2,'#ffae59');
      c.restore();
    }
    if(d.source){
      const {x:sx,y:sy}=propPoint(d.source,r);
      const prev=c;c=type;
      for(let j=4;j>=0;j--){
        const u=Math.max(0,f-j*.046);
        if(d.turnback){
          // Turn at the right edge and meet the horizontal collision lane tangent to it.
          const a=1-u,bend=592,top=Math.max(117,sy-38);
          const xx=a*a*a*sx+3*a*u*bend+u*u*u*edge;
          const yy=a*a*a*sy+3*a*a*u*top+u*u*(3-2*u)*y;
          const angle=Math.atan2(a*a*(top-sy)+2*a*u*(y-top),a*a*(bend-sx)+u*u*(edge-bend));
          if(j)rect(xx,yy,3,3,gold);else projectile(d.object,xx,yy,1,angle,d.age);
          continue;
        }
        const target=d.groundEffect?screenY(r,r.at(edge).y)-13:y;
        const xx=sx+(edge-sx)*u,yy=sy+(target-sy)*u-155*u*(1-u);
        if(j)rect(xx,yy,3,3,gold);
        else if(d.object==='rocket')projectile('rocket',xx,yy,-1,Math.atan2(y-sy-155+310*u,sx-edge)*(1-u),d.age);
        else projectile(d.object,xx,yy,1,u*6.28);
      }
      c=prev;
    }else if(f>.6)star(edge,y,Math.round(3+4*f),'#ff8d50');
    return;
  }
  const actor=d.boss||d.thrower;
  const yy=shotHeight(d);
  if(enemyShot(actor,d.x,yy,d.dir))return;
  if(actor==='reaper'){
    for(let j=1;j<=4;j++)rect(d.x-d.dir*(12+j*6),yy+(j%2)*4,6-j,3,'#bc82fa');
  }
  if(d.source){
    const prev=c;c=type;
    const angle=d.groundEffect?Math.min(1,(d.age-d.delay)/d.duration/.8)*Math.PI*2:0;
    projectile(d.object,d.x,yy,d.dir,angle,d.age);c=prev;
  }else projectile(d.object,d.x,yy,d.dir,d.age*(d.slide?4:8));
}
function rebound(r){
  const shot=r.returnShot;
  if(!shot)return;
  const f=clamp((r.t-shot.t)/.4,0,1),y=shot.y-r.cam;
  const hand=propPoint(shot.source,r);
  const x=shot.x+(hand.x-shot.x)*f,h=Math.max(119,y+(hand.y-y)*f-140*f*(1-f));
  const prev=c;c=type;
  star(x-8,h+4,6,gold);projectile(shot.object,x,h,1,f*9);
  c=prev;
}
