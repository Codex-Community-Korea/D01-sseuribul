'use strict';
// Team atlas metadata from 죽창페페_스크린샷/animations.json.
const expressions={normal:0,up:1,down:2,surge:3,crash:4,burning:8,invincible:9};
const motions={
  run:{src:'assets/characters/죽창페페_스크린샷/sheets/run.png',frames:12,ms:80,loop:true},
  sprint:{src:'assets/characters/죽창페페_스크린샷/sheets/sprint.png',frames:12,ms:60,loop:true},
  crouch:{src:'assets/characters/죽창페페_스크린샷/sheets/crouch.png',frames:8,ms:65,loop:false},
  rise:{src:'assets/characters/죽창페페_스크린샷/sheets/rise.png',frames:8,ms:65,loop:false},
  fall:{src:'assets/characters/죽창페페_스크린샷/sheets/fall.png',frames:8,ms:65,loop:false},
  land:{src:'assets/characters/죽창페페_스크린샷/sheets/land.png',frames:8,ms:65,loop:false},
  hit:{src:'assets/characters/죽창페페_스크린샷/sheets/hit.png',frames:8,ms:70,loop:false},
  knockdown:{src:'assets/characters/죽창페페_스크린샷/sheets/knockdown.png',frames:12,ms:85,loop:false},
  double_jump:{src:'assets/characters/죽창페페_스크린샷/sheets/double_jump.png',frames:8,ms:65,loop:false},
  idle:{src:'assets/characters/죽창페페_스크린샷/sheets/idle.png',frames:8,ms:125,loop:true},
  jump:{src:'assets/characters/죽창페페_스크린샷/sheets/jump.png',frames:8,ms:65,loop:false},
  flip:{src:'assets/characters/죽창페페_스크린샷/sheets/flip.png',frames:12,ms:65,loop:false},
  duck:{src:'assets/characters/죽창페페_스크린샷/sheets/duck.png',frames:8,ms:70,loop:false},
  slide:{src:'assets/characters/죽창페페_스크린샷/sheets/slide.png',frames:8,ms:65,loop:true},
  thrust:{src:'assets/characters/죽창페페_스크린샷/sheets/thrust.png',frames:8,ms:55,loop:false},
  guard:{src:'assets/characters/죽창페페_스크린샷/sheets/guard.png',frames:8,ms:75,loop:false},
  brake:{src:'assets/characters/죽창페페_스크린샷/sheets/brake.png',frames:8,ms:75,loop:false},
  ride:{src:'assets/characters/죽창페페_스크린샷/sheets/ride.png',frames:8,ms:110,loop:true},
  cheer:{src:'assets/characters/죽창페페_스크린샷/sheets/cheer.png',frames:8,ms:95,loop:true},
  turnaround:{src:'assets/characters/죽창페페_스크린샷/sheets/turnaround.png',frames:8,ms:65,loop:false},
  reverse_run:{src:'assets/characters/죽창페페_스크린샷/sheets/reverse_run.png',frames:12,ms:80,loop:true},
  air_dash:{src:'assets/characters/죽창페페_스크린샷/sheets/air_dash.png',frames:8,ms:55,loop:false},
};
// Retain only used columns and decode the large sheets one at a time.
async function loadPlayer(){
  const order=['run','rise','fall','crouch','double_jump','ride','jump','land','reverse_run','turnaround'];
  for(const pose of new Set([...order,...Object.keys(motions)])){
    const clip=motions[pose],img=new Image();
    img.src=clip.src;
    try{
      await img.decode();
      const scale=pose==='run'?1:pose==='ride'?21/32:3/4;
      const sheet=document.createElement('canvas');
      sheet.width=clip.frames*288*scale;sheet.height=7*256*scale;
      const ctx=sheet.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      // Pack only the seven expressions used by the game from the 12-row atlas.
      Object.values(expressions).forEach((row,index)=>{
        ctx.drawImage(img,0,row*256,clip.frames*288,256,0,index*256*scale,sheet.width,256*scale);
      });
      clip.sheet=sheet;
      img.removeAttribute('src');
      await new Promise(resolve=>setTimeout(resolve,0));
    }catch(error){console.warn('페페 모션 로드 실패',pose,error)}
  }
}
loadPlayer();
function paintPlayer(x,y,{pose,face,age},size=87){
  const clip=motions[pose].sheet?motions[pose]:motions.run;
  if(!clip.sheet)return;
  const frame=Math.floor(Math.max(0,age)*1000/clip.ms);
  const col=clip.loop?frame%clip.frames:Math.min(clip.frames-1,frame);
  const sw=clip.sheet.width/clip.frames,sh=clip.sheet.height/7,unit=size/256;
  c.drawImage(clip.sheet,col*sw,Object.keys(expressions).indexOf(face)*sh,sw,sh,
    Math.round(x-116*unit),Math.round(y-(pose==='ride'?178:224)*unit),288*unit,size);
}
function playerFrame(r,endAge=0){
  const {p,t,axis}=r;
  const reverse=axis<0&&p.ground;
  let pose='idle';
  if(r.end)return {pose:r.end==='out'?'knockdown':'cheer',face:r.end==='out'?'crash':'surge',age:endAge};
  if(r.mount)pose='ride';
  else if(t-(r.shock?.t??-10)<.35)pose='hit';
  else if(t-(r.counterAt??-10)<.32)pose='thrust';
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
