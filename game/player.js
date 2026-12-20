'use strict';
// Team atlas metadata from 죽창페페_스크린샷/animations.json.
const expressions={normal:0,up:1,down:2,surge:3,crash:4,burning:8,invincible:9};
const motions={
  run:{src:'assets/playable/run.png',frames:12,ms:80,loop:true},
  sprint:{src:'assets/playable/sprint.png',frames:12,ms:60,loop:true},
  crouch:{src:'assets/playable/crouch.png',frames:8,ms:65,loop:false},
  rise:{src:'assets/playable/rise.png',frames:8,ms:65,loop:false},
  fall:{src:'assets/playable/fall.png',frames:8,ms:65,loop:false},
  land:{src:'assets/playable/land.png',frames:8,ms:65,loop:false},
  hit:{src:'assets/playable/hit.png',frames:8,ms:70,loop:false},
  knockdown:{src:'assets/playable/knockdown.png',frames:12,ms:85,loop:false},
  double_jump:{src:'assets/playable/double_jump.png',frames:8,ms:65,loop:false},
  idle:{src:'assets/playable/idle.png',frames:8,ms:125,loop:true},
  jump:{src:'assets/playable/jump.png',frames:8,ms:65,loop:false},
  flip:{src:'assets/playable/flip.png',frames:12,ms:65,loop:false},
  duck:{src:'assets/playable/duck.png',frames:8,ms:70,loop:false},
  slide:{src:'assets/playable/slide.png',frames:8,ms:65,loop:true},
  thrust:{src:'assets/playable/thrust.png',frames:8,ms:55,loop:false},
  guard:{src:'assets/playable/guard.png',frames:8,ms:75,loop:false},
  brake:{src:'assets/playable/brake.png',frames:8,ms:75,loop:false},
  ride_seated:{src:'assets/playable/ride_seated.png',frames:8,ms:110,loop:true},
  ride_stand:{src:'assets/playable/ride_stand.png',frames:8,ms:110,loop:true},
  ride_window:{src:'assets/playable/ride_window.png',frames:8,ms:110,loop:true},
  cheer:{src:'assets/playable/cheer.png',frames:8,ms:95,loop:true},
  turnaround:{src:'assets/playable/turnaround.png',frames:8,ms:65,loop:false},
  reverse_run:{src:'assets/playable/reverse_run.png',frames:12,ms:80,loop:true},
  air_dash:{src:'assets/playable/air_dash.png',frames:8,ms:55,loop:false},
};
const skins=['죽창 페페','개미 페페','턱시도 페페'];
let skin=0;
const riderAnchors={
  ride_seated:[[105,197],[110,196],[107,192]],
  ride_window:[[105,196],[110,195],[109,191]],
  ride_stand:[[119,223],[124,223],[124,223]]
};
const faceOrder=Object.keys(expressions);
async function loadPlayer(){
  const order=['run','jump','fall','crouch','rise','double_jump',...Object.keys(riderAnchors)];
  for(const pose of new Set([...order,...Object.keys(motions)])){
    const clip=motions[pose],img=new Image();
    img.src=clip.src;
    try{await img.decode();clip.sheet=img}
    catch(error){console.warn('페페 모션 로드 실패',pose,error)}
  }
}
loadPlayer();
function paintPlayer(x,y,{pose,face,age},size=87){
  if(!motions[pose]?.sheet)pose='run';
  const clip=motions[pose];
  size*=(skin===0?1:skin===1?1.23:1.30);
  if(!clip.sheet)return;
  const frame=Math.floor(Math.max(0,age)*1000/clip.ms);
  const col=clip.loop?frame%clip.frames:Math.min(clip.frames-1,frame);
  const anchor=riderAnchors[pose]?.[skin];
  const row=anchor?skin:skin*faceOrder.length+faceOrder.indexOf(face);
  const [ax,ay]=anchor||[116,224],unit=size/256;
  c.drawImage(clip.sheet,col*144,row*128,144,128,
    Math.round(x-ax*unit),Math.round(y-ay*unit),288*unit,size);
}
function playerFrame(r,endAge=0){
  const {p,t,axis}=r;
  const reverse=axis<0&&p.ground;
  let pose='idle';
  if(r.end)return {pose:r.end==='out'?'knockdown':'cheer',face:r.end==='out'?'crash':'surge',age:endAge};
  if(r.mount)pose=r.mount.ride==='carpet'?'ride_stand':r.mount.ride==='limo'?'ride_window':'ride_seated';
  else if(r.shock&&t-r.shock.t<.35&&(t===r.shock.t||!axis&&r.shock.t>=(r.jumpAt??-1)))pose='hit';
  else if(p.ground&&t-(r.counterAt??-10)<.32)pose='thrust';
  else if(!p.ground){
    if(!p.air&&r.jumpRing&&t-r.jumpRing.t<.56)pose='double_jump';
    else if(p.bounce>0)pose='flip';
    else if(r.down)pose='air_dash';
    else pose=p.vy<0?'jump':'fall';
  }else if(reverse&&t-r.backAt<.15)pose='turnaround';
  else if(p.blocked)pose='guard';
  else if(p.squash>0)pose='land';
  else if(r.down)pose=r.speed>10?'slide':'duck';
  else if(t-r.perfectAt<.32)pose='thrust';
  else if(r.speed>1)pose=reverse?'reverse_run':r.mult>=3?'sprint':'run';
  else if(['run','sprint','reverse_run'].includes(r.lastPose))pose='brake';
  else if(r.lastPose==='brake'&&t-r.poseStart<.16)pose='brake';
  const move=r.at(p.x).move;
  const face=r.mount||p.safe>0||t<r.shieldUntil?'invincible':r.fever>0?'burning':move>=30?'surge':move<=-30?'crash':
    move>0?'up':move<0?'down':'normal';
  if(r.lastPose!==pose){r.lastPose=pose;r.poseStart=t}
  let age=t-r.poseStart;
  if(pose==='guard'||pose==='duck')age=Math.min(.22,age);
  if(['turnaround','brake','land'].includes(pose))age*=3.5;
  if(pose==='double_jump')age=(t-r.jumpRing.t)*1.5;
  return {pose,face,age};
}
