'use strict';
// Trace the spiral from the white core out to the two fine upper tails.
// Keep dust on fixed tracks between frames so it streams rather than flickers.
function galaxyTrack(points){
  const curve=[];
  for(let i=0;i+6<points.length;i+=6){
    const [x,y,ax,ay,bx,by,ex,ey]=points.slice(i,i+8);
    for(let j=0;j<180;j++){
      const t=j/180,s=1-t;
      curve.push([s*s*s*x+3*s*t*(s*ax+t*bx)+t*t*t*ex,
                  s*s*s*y+3*s*t*(s*ay+t*by)+t*t*t*ey]);
    }
  }
  return curve;
}
const galaxyArms=[
  galaxyTrack([0,0, -16,-10,-2,-31,17,-34, 61,-41,76,26,33,46,
    -10,68,-63,39,-65,0, -67,-67,17,-93,68,-49,
    142,19,65,132,-33,101, -113,76,-136,-53,-94,-129,
    -69,-174,-11,-199,40,-204]),
  galaxyTrack([0,0, 12,19,-14,30,-31,17, -60,-5,-30,-56,9,-65,
    69,-77,117,-14,94,41, 64,112,-50,123,-88,52,
    -134,-38,-72,-183,90,-177]),
  galaxyTrack([0,0, 24,-6,42,18,14,41, -29,76,-115,20,-99,-74,
    -93,-144,-37,-182,73,-179])
];
const galaxyDust=(()=>{
  let state=618;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  return Array.from({length:1840},(_,i)=>{
    const arm=i<900?0:i<1480?1:2;
    const width=random()<.84?5:16;
    return {arm,u:random(),dx:(random()+random()-1)*width,dy:(random()+random()-1)*width,
      phase:random()*6.28,speed:.08+random()*.09,power:random()**5,tint:i%7===0?1:i%4===0?2:0};
  });
})();
function softLight(rgb){
  return layer(64,64,()=>{
    const glow=c.createRadialGradient(32,32,0,32,32,32);
    for(const [r,a] of [[0,1],[.08,.77],[.21,.35],[.44,.13],[.7,.044],[1,0]]){
      glow.addColorStop(r,'rgba('+rgb+','+a+')');
    }
    c.fillStyle=glow;c.fillRect(0,0,64,64);
  });
}
const glints=['228,236,255','255,207,176','136,179,255'].map(softLight);
const starColors=['#e9f2ff','#ffe1c8','#add2ff'];
function drawHeavenVortex(x,y,v){
  c.save();c.translate(x,y);
  c.globalCompositeOperation='lighter';
  c.imageSmoothingEnabled=true;
  const grow=1-(1-unit(v/.24))**3,collapse=unit((v-.80)/.2)**2;
  const scale=grow*(1-collapse);
  c.globalAlpha=.14*grow;
  c.drawImage(glints[2],-300,-330,600,600);
  for(let i=0;i<154;i++){
    c.globalAlpha=.21+.17*Math.sin(i*3.7+v*4);
    rect(i*277%647-323,i*i*53%379-216,1,1,'#cdddff');
  }
  c.save();
  c.rotate(.36-.63*v-1.6*collapse);
  c.scale(scale,scale);
  for(const p of galaxyDust){
    const track=galaxyArms[p.arm];
    const u=(1+p.u-v*p.speed-.18*collapse)%1;
    const index=u*track.length,k=Math.floor(index),f=index-k;
    const a=track[k],b=track[Math.min(k+1,track.length-1)];
    const px=a[0]+(b[0]-a[0])*f+p.dx,py=a[1]+(b[1]-a[1])*f+p.dy;
    const shine=(.62+.38*Math.sin(p.phase+v*12))*(.15+.85*p.power);
    const light=shine*unit((1-u)*7)*(p.arm===0?1:.82);
    if(light>.18){
      const s=4+light*13;
      c.globalAlpha=light*.56;
      c.drawImage(glints[p.tint],px-s,py-s,s*2,s*2);
    }
    c.globalAlpha=Math.min(1,light*2);
    const w=.52+1.28*light;
    c.fillStyle=starColors[p.tint];
    c.fillRect(px-w/2,py-w/2,w,w);
    if(light>.76){
      c.fillRect(px-.3,py-4,.6,8);c.fillRect(px-3,py-.3,6,.6);
    }
  }
  c.restore();
  const pulse=1+.1*Math.sin(v*17),flare=unit((v-.75)*4)**3;
  for(const size of [88,32,9]){
    const radius=size*pulse*grow+flare*170;
    c.globalAlpha=(size===88 ? .53 : 1)*grow;
    c.drawImage(glints[0],-radius,-radius,radius*2,radius*2);
  }
  c.restore();
  if(v>.91){
    c.save();
    c.globalAlpha=unit((v-.91)/.09)**2;
    rect(0,0,W,H,'#f0f6ff');
    c.restore();
  }
}
