'use strict';
// Team sheet layout and timings from 죽창페페/animations.json.
const expressions={classic:0,focus:1,glance:2,up:3,down:4,shock:5,grit:6,tears:7,laugh:8,dizzy:9,profit:10,love:11};
const motions={
  idle:{src:'assets/characters/죽창페페/sheets/idle.png',ms:140,loop:true},
  run:{src:'assets/characters/죽창페페/sheets/run.png',ms:80,loop:true},
  sprint:{src:'assets/characters/죽창페페/sheets/sprint.png',ms:55,loop:true},
  jump:{src:'assets/characters/죽창페페/sheets/jump.png',ms:65,loop:false},
  fall:{src:'assets/characters/죽창페페/sheets/fall.png',ms:80,loop:false},
  flip:{src:'assets/characters/죽창페페/sheets/flip.png',ms:65,loop:false},
  land:{src:'assets/characters/죽창페페/sheets/land.png',ms:60,loop:false},
  duck:{src:'assets/characters/죽창페페/sheets/duck.png',ms:70,loop:false},
  slide:{src:'assets/characters/죽창페페/sheets/slide.png',ms:75,loop:true},
  thrust:{src:'assets/characters/죽창페페/sheets/thrust.png',ms:55,loop:false},
  guard:{src:'assets/characters/죽창페페/sheets/guard.png',ms:75,loop:false},
  hit:{src:'assets/characters/죽창페페/sheets/hit.png',ms:65,loop:false},
  brake:{src:'assets/characters/죽창페페/sheets/brake.png',ms:75,loop:false},
  ride:{src:'assets/characters/죽창페페/sheets/ride.png',ms:110,loop:true},
  cheer:{src:'assets/characters/죽창페페/sheets/cheer.png',ms:95,loop:true},
  knockout:{src:'assets/characters/죽창페페/sheets/knockout.png',ms:100,loop:false}
};
// Decode one large sheet at a time. Cache at the game's pixel resolution.
async function loadPlayer(){
  const order=['run','idle','brake','jump','fall','flip','ride',...Object.keys(motions)];
  for(const key of new Set(order)){
    const clip=motions[key],img=new Image();
    img.src=clip.src;
    try{
      await img.decode();
      const sheet=document.createElement('canvas');
      const div=key==='run'?2:4;
      sheet.width=img.width/div;sheet.height=img.height/div;
      const ctx=sheet.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(img,0,0,sheet.width,sheet.height);
      clip.sheet=sheet;
    }catch(error){console.warn('페페 모션 로드 실패',key,error)}
  }
}
loadPlayer();

function paintPlayer(x,y,{pose,face,age,reverse},size=64){
  const clip=motions[pose].sheet?motions[pose]:motions.run;
  const sheet=clip.sheet;
  if(!sheet)return;
  const frame=Math.floor(Math.max(0,age)*1000/clip.ms);
  const col=reverse?7-frame%8:clip.loop?frame%8:Math.min(7,frame);
  const sw=sheet.width/8,sh=sheet.height/12;
  const [ax,ay]=pose==='ride'?[98,182]:[116,224];
  c.drawImage(sheet,col*sw,expressions[face]*sh,sw,sh,
    Math.round(x-ax*size/256),Math.round(y-ay*size/256),size*9/8,size);
}

function playerFrame(r,endAge=0){
  const {p,t,axis}=r;
  const sinceHit=t-(r.shock?.t??-10);
  const reverse=axis<0&&p.ground;
  const danger=r.dangers.some(d=>!d.done&&Math.abs(p.x-d.x)<85);
  let pose='idle',face='classic';
  if(r.end)return {pose:r.end==='out'?'knockout':'cheer',face:r.end==='out'?'dizzy':'laugh',age:endAge};
  if(r.mount)pose='ride';
  else if(sinceHit<.35)pose='hit';
  else if(t-r.guardedAt<.32)pose='guard';
  else if(!p.ground){
    if(!p.air&&r.jumpRing&&t-r.jumpRing.t<.46)pose='flip';
    else pose=p.vy<0?'jump':'fall';
  }else if(reverse&&t-r.backAt<.16)pose='brake';
  else if(p.blocked)pose='guard';
  else if(p.squash>0)pose='land';
  else if(r.down)pose=r.speed>10?'slide':'duck';
  else if(t-r.perfectAt<.32)pose='thrust';
  else if(r.speed>1)pose=r.mult>=3&&!reverse?'sprint':'run';

  if(sinceHit<.46)face=r.hp===1?'grit':'shock';
  else if(r.chase.active||axis<0)face='glance';
  else if(danger)face='shock';
  else if(p.blocked)face='focus';
  else if(t-r.healedAt<.55)face='love';
  else if(r.fever>0)face='laugh';
  else if(r.coinPulse>0)face='profit';
  else if(r.roi< -5)face='tears';
  else if(!p.ground)face=p.vy<0?'up':'down';
  if(r.lastPose!==pose){r.lastPose=pose;r.poseStart=t}
  let age=t-r.poseStart;
  if(pose==='guard'||pose==='duck')age=Math.min(.22,age);
  if(pose==='land')age*=4;
  if(pose==='brake')age*=2;
  if(pose==='flip')age=(t-r.jumpRing.t)*1.15;
  return {pose,face,age,reverse:reverse&&pose==='run'};
}
