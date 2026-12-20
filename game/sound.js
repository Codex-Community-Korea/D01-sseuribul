'use strict';
const audio=(()=>{
  let ctx,bus,noiseBuffer,next=0,beat=0,muted=false;
  function unlock(){
    if(!ctx&&window.AudioContext){
      ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=.5;
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-13;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.13;
      bus.connect(limiter).connect(ctx.destination);
      noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*.32,ctx.sampleRate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
  }
  function tone(f,end,d,v,w='square',delay=0){
    if(!ctx||muted)return;
    const now=ctx.currentTime+delay,g=ctx.createGain(),n=w==='noise';
    const o=n?ctx.createBufferSource():ctx.createOscillator();
    if(n)o.buffer=noiseBuffer;
    else{o.type=w;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+d)}
    g.gain.setValueAtTime(.00001,now);g.gain.linearRampToValueAtTime(v,now+.005);
    g.gain.exponentialRampToValueAtTime(.0001,now+d);
    o.connect(g).connect(bus);o.start(now);o.stop(now+d+.01);
  }
  function sfx(name,k=0){
    switch(name){
      case 'rear':
        for(const at of [0,.16,.32])tone(290,680,.10,.12,'square',at);
        break;
      case 'incoming':tone(760,450,.14,.13);tone(720,390,.15,.11,'square',.15);break;
      case 'throw':tone(490,92,.21,.13,'triangle');tone(1,1,.22,.09,'noise');break;
      case 'smash':
        tone(206,35,.26,.49,'sawtooth');tone(1,1,.18,.32,'noise');
        tone(660,1320,.12,.14,'square',.055);tone(1760,1760,.18,.1,'square',.135);break;
      case 'pursuit':
        for(const wait of [0,.15]){
          tone(261,146,.16,.17,'square',wait);
          tone(105,49,.19,.36,'triangle',wait);
        }break;
      case 'dash':tone(98,460,.19,.2,'triangle');tone(1,1,.13,.067,'noise');break;
      case 'skid':tone(530,94,.19,.075,'sawtooth');tone(1,1,.115,.095,'noise');break;
      case 'slam':tone(154,38,.19,.44,'sine');tone(1,1,.094,.14,'noise');break;
      case 'jump':tone(250,830,.2,.14);tone(170,400,.09,.17,'triangle');break;
      case 'double':tone(430,1330,.18,.12);tone(720,1600,.18,.09,'square',.05);break;
      case 'land':tone(115,38,.1,.32,'triangle');tone(1,1,.045,.06,'noise');break;
      case 'coin':{
        const f=[659,784,880,988,1175,1318][k%6];
        tone(f,f,.07,.12);tone(f*1.5,f*1.5,.23,.11,'square',.055);break;
      }
      case 'dodge':tone(1270,490,.09,.085,'sine');tone(1,1,.14,.075,'noise');break;
      case 'ring':for(let i=0;i<4;i++){tone(784,784,.11,.09,'square',i*.16);tone(988,988,.11,.08,'square',i*.16+.07)}break;
      case 'alert':tone(580,385,.2,.12,'sawtooth');tone(580,385,.2,.11,'sawtooth',.22);break;
      case 'impact':tone(97,44,.24,.38,'triangle');tone(1,1,.12,.15,'noise');tone(300,840,.13,.09);break;
      case 'hit':tone(1,1,.28,.39,'noise');tone(160,29,.39,.42,'sawtooth');tone(90,20,.42,.48,'sine');break;
      case 'pulse':tone(101,45,.18,.48,'sine');tone(95,44,.2,.41,'sine',.18);break;
      default:{
        const notes=({boost:[523,784,1046],fever:[392,523,659,784,1046,1568],heal:[659,784,1318],
          start:[392,523,659,1046],clear:[523,659,784,1046,784,1046,1568],out:[440,392,329,261,196,98]})[name]||[660];
        notes.forEach((f,i)=>tone(f,f,.26,.13,'square',i*(name==='out'?.18:.075)));
      }
    }
  }
  function music(run){
    if(!ctx)return;
    if(run.chapter){
      const tick=Math.floor(run.t*8);
      if(run.audioTick===tick)return;
      run.audioTick=tick;beat=tick;next=ctx.currentTime;
    }else if(next>ctx.currentTime+.05)return;
    next=Math.max(next,ctx.currentTime);
    const delay=next-ctx.currentTime,b=beat++%64;
    const root=[130.81,110,87.31,98][b>>4];
    const fever=run.fever>0;
    if(b%2===0)tone(root,root,.19,.15,'triangle',delay);
    if(b%4===0)tone(126,39,.14,.24,'sine',delay);
    if(b%8===4)tone(1,1,.095,.09,'noise',delay);
    if(b%2)tone(1,1,.045,.035,'noise',delay);
    const n=[0,7,12,7,16,0,12,19,16,12,7,0,12,7,19,12][b%16];
    if(fever||b%4!==1)tone(root*2*2**(n/12),root*2*2**(n/12),.15,fever?.054:.033,'square',delay);
    if(run.hp===1&&b%8===0)sfx('pulse');
    next+=fever?.104:.134-.008*Math.min(1,run.speed/200);
  }
  function toggle(){
    muted=!muted;
    if(bus)bus.gain.setTargetAtTime(muted?0:.5,ctx.currentTime,.01);
    if(!muted)sfx('coin');
  }
  return {unlock,sfx,music,toggle,get muted(){return muted}};
})();
