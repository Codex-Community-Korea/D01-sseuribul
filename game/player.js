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
// Bounds of all 96 source cells for each motion, including a transparent margin.
// Corners are aligned to the downsample ratio. Restore the margin on draw so
// the 288 x 256 rig, pivots and display dimensions never change.
const trim={
  idle:[52,44,248,228],sprint:[40,44,260,228],jump:[40,40,256,228],
  fall:[44,32,256,228],flip:[32,16,256,240],land:[52,48,268,228],
  duck:[56,52,272,228],slide:[56,80,260,228],thrust:[32,48,284,228],
  guard:[20,32,224,228],hit:[16,12,248,228],brake:[28,36,236,228],
  ride:[32,32,256,224],cheer:[48,4,240,228],knockout:[40,24,248,228]
};
async function loadPlayer(){
  const order=['run','idle','jump','ride','fall','flip','land','sprint',...Object.keys(motions)];
  for(const key of new Set(order)){
    const clip=motions[key],img=new Image();
    img.src=clip.src;
    try{
      await img.decode();
      if(key==='run'){clip.sheet=img;continue}
      const sheet=document.createElement('canvas');
      const ratio=key==='ride'?21/32:3/4;
      const [l,t,r,b]=trim[key],w=r-l,h=b-t,sw=w*ratio,sh=h*ratio;
      sheet.width=sw*8;sheet.height=sh*12;
      // Always sample at the same origin. Fractional texel rounding on a
      // large atlas can otherwise shift the outline between animation frames.
      const cell=document.createElement('canvas');
      cell.width=288*ratio;cell.height=256*ratio;
      const sample=cell.getContext('2d',{willReadFrequently:true});
      sample.imageSmoothingEnabled=false;
      const ctx=sheet.getContext('2d');
      let since=performance.now();
      for(let row=0;row<12;row++){
        for(let col=0;col<8;col++){
          sample.clearRect(0,0,cell.width,cell.height);
          sample.drawImage(img,col*288,row*256,288,256,0,0,cell.width,cell.height);
          ctx.drawImage(cell,l*ratio,t*ratio,sw,sh,col*sw,row*sh,sw,sh);
        }
        if(performance.now()-since>6){
          await new Promise(resolve=>setTimeout(resolve,0));
          since=performance.now();
        }
      }
      clip.bounds=[l,t,w,h];
      clip.sheet=sheet;
      img.removeAttribute('src');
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
  const [l,t,w,h]=clip.bounds??[0,0,288,256],unit=size/256;
  c.drawImage(sheet,col*sw,expressions[face]*sh,sw,sh,
    Math.round(x-ax*unit)+l*unit,Math.round(y-ay*unit)+t*unit,w*unit,h*unit);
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
  else if(t-(r.counterAt??-10)<.32)pose='thrust';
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
