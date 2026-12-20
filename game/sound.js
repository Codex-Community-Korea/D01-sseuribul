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
      case 'clink':
        tone(1568,1568,.18,.16,'sine');tone(2349,2349,.24,.09,'sine',.018);
        tone(3136,3136,.12,.052,'triangle',.026);break;
      case 'blessing':
        [659,988,1319,1976].forEach((f,i)=>tone(f,f,.79,.13,'triangle',i*.09));break;
      case 'motor':
        tone(73,310,1.05,.13,'sawtooth');tone(160,900,1.2,.12,'triangle');
        for(const d of [.33,.59])for(const f of [370,466])tone(f,f,.16,.075,'square',d);
        tone(280,820,.65,.14,'sawtooth',1.06);break;
      case 'wreck':
        tone(172,27,.42,.62,'sine');tone(1,1,.3,.33,'noise');
        tone(1170,92,.36,.18,'sawtooth');
        for(let j=0;j<7;j++)tone(2700-j*290,310,.13,.06,'triangle',j*.032);
        break;
      case 'gravity':
        // Low beating voices converge as the last stars collapse into the core.
        tone(766,28,1.32,.24,'triangle');tone(160,34,1.34,.31,'sine');
        tone(166,34,1.34,.18,'sine');
        for(let i=0;i<7;i++){
          const phase=i/7;
          tone(880-480*phase,184,.28,.043+.025*phase,'triangle',1.26*(2*phase-phase*phase));
        }
        tone(246,1976,.29,.15,'sine',1.26);break;
      case 'goldRain':{
        // A soft chord per shower. The brighter payout note still requires contact.
        const f=[523,659,784,988,1047][k];
        for(const [at,ratio] of [[0,2],[.069,3],[.16,2.5],[.26,4]]){
          tone(f*ratio,f*ratio*.99,.17,.045,'sine',at);
          tone(f*ratio*1.5,f*ratio,.056,.024,'triangle',at);
        }
        break;
      }
      case 'glory':
        tone(70,29,.44,.6,'sine');tone(1,1,.22,.17,'noise');
        [523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,f,.86,.13,'triangle',i*.06));break;
      case 'guard':
        tone(210,58,.14,.29,'sine');tone(940,1568,.105,.13,'triangle');
        tone(1568,1568,.19,.065,'square',.038);break;
      case 'laserWarn':
        for(const d of [0,.28,.55,.76])tone(840,1160,.086,.105,'square',d);
        tone(132,720,.91,.13,'triangle');break;
      case 'laserFire':
        tone(1710,89,.23,.23,'sawtooth');tone(920,182,.19,.17,'square');
        tone(1,1,.11,.12,'noise');break;
      case 'neutral':
        tone(440,440,.09,.08,'triangle');tone(660,660,.11,.08,'triangle',.1);break;
      case 'liftoff':
        tone(132,38,.27,.52,'sine');tone(200,920,.27,.13,'sawtooth');
        tone(1,1,.14,.14,'noise');break;
      case 'crack':
        tone(142,27,.29,.53,'sine');tone(1,1,.27,.31,'noise');
        for(const d of [.06,.125,.2])tone(240,38,.115,.15,'sawtooth',d);break;
      case 'bullBell':
        tone(93,43,.23,.42,'sine');
        [523,659,784,1047].forEach((f,i)=>tone(f,f,.26,.095,'square',i*.045));break;
      case 'dipBell':case 'selloff':{
        const hard=name==='selloff';
        tone(hard?152:104,31,.38,hard?.62:.33,'sine');
        tone(1,1,.15,hard?.17:.09,'noise');
        tone(392,hard?54:155,.33,.12,'sawtooth');
        if(hard)tone(146,38,.36,.48,'triangle',.14);
        break;
      }
      case 'rear':
        for(const at of [0,.16,.32])tone(290,680,.10,.12,'square',at);
        break;
      case 'duckCue':
      case 'jumpCue':{
        const notes=name==='duckCue'?[932,622,392]:[392,622,932];
        notes.forEach((f,i)=>{
          tone(f,f,.093,.09,'square',i*.112);
          tone(f/2,f/2,.12,.09,'triangle',i*.112);
        });
        break;
      }
      case 'incoming':tone(760,450,.14,.13);tone(720,390,.15,.11,'square',.15);break;
      case 'throw':tone(490,92,.21,.13,'triangle');tone(1,1,.22,.09,'noise');break;
      case 'smash':
        tone(206,35,.26,.49,'sawtooth');tone(1,1,.18,.32,'noise');
        tone(660,1320,.12,.14,'square',.055);tone(1760,1760,.18,.1,'square',.135);break;
      case 'footfall':tone(112,43,.095,.21,'triangle');tone(1,1,.042,.04,'noise');break;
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
  // Original 8-bar chip loops. Melody and bass are MIDI notes, a dot is a rest.
  const songs={
    heaven:{bpm:128,roots:[48,53,45,43,48,53,43,48],
      lead:'C.G.ce.c A.c.e.c. E.A.ce.A G.B.d.G. ceG.ecG. A.ceA.G. BdGBd.e. c.......'},
    title:{bpm:104,roots:[48,45,41,43,48,45,41,43],
      lead:'E.G.A.G. C..EG... A.G.E.D. G...D... E.G.A.c. B.A.G.E. F.E.D.G. C.......'},
    neutral:{bpm:118,roots:[48,40,41,43,45,40,41,43],
      lead:'E...G.E. B...G... F...A.G. D...G... A...E.G. E...G... C...F.A. G...D...'},
    up:{bpm:136,roots:[48,43,45,41,48,40,41,43],
      lead:'CEG.c.GE DGB.d.BG EAc.e.cA FGAc.AG. EGC.G.ce B.GE.BG. AcA.G.FE D.G.B.d.'},
    down:{bpm:112,roots:[45,41,38,40,45,43,41,40],
      lead:'A..E.C.. F..C.A.. D..A.F.E B...G... c..B.A.G D..B.G.. F..E.D.C B.E.....'}
  };
  for(const s of Object.values(songs))s.lead=s.lead.replaceAll(' ','');
  const note={C:72,D:74,E:76,F:77,G:79,A:81,B:83,c:84,d:86,e:88};
  const hz=n=>440*2**((n-69)/12);
  let track='';
  function music(run){
    if(!ctx||muted||ctx.state!=='running')return;
    const key=run?.ascension||run?.gift||run?.t<run?.blessedUntil?'heaven':run?.song||'title';
    if(key!==track){track=key;beat=0;next=ctx.currentTime+.025}
    const s=songs[key],minor=key==='down',home=key==='title';
    next=Math.max(ctx.currentTime,next);
    while(next<ctx.currentTime+.08){
      const b=beat++%128,j=b%16,root=s.roots[b>>4],dt=next-ctx.currentTime;
      const step=15/s.bpm;
      if(key==='heaven'){
        if(!(b%8))for(const n of [0,7,12,19])tone(hz(root+n),hz(root+n),1.2,.075,'sine',dt);
        const f=hz(root+12+[0,7,12,19][b%4]);
        tone(f,f,.36,.035,'triangle',dt);
        const lead=note[s.lead[b>>1]];
        if(!(b%2)&&lead)tone(hz(lead),hz(lead),.36,.053,'square',dt);
        next+=step;continue;
      }
      if(!(b%4)||(!home&&b%8===6)){
        const f=hz(root+(b%8===6?7:0));
        tone(f,f,step*3.4,minor?.25:.2,'triangle',dt);
      }
      if(j===0||j===8||(!home&&(j===6||j===12)))tone(137,39,.17,home?.1:.22,'sine',dt);
      if(j===4||j===12)tone(1,1,.11,home?.028:.068,'noise',dt);
      if(b%4===2||(!home&&b%4===3))tone(1,1,.035,.023,'noise',dt);
      if(!(b%2)){
        const n=note[s.lead[b>>1]];
        if(n){
          const f=hz(n-(minor?12:0));
          tone(f,f,step*(minor?4:2.3),home?.078:.052,home?'triangle':'square',dt);
          tone(f/2,f/2,step*3,.048,'triangle',dt+.035);
        }
      }
      if(b%4===1||run?.fever&&b%2===1){
        const f=hz(root+12+[0,7,12,7][(b>>2)%4]);
        tone(f,f,.16,run?.fever?.06:.032,'square',dt);
      }
      if(run?.hp===1&&b%16===0)sfx('pulse');
      next+=step;
    }
  }
  function toggle(){
    muted=!muted;
    if(bus)bus.gain.setTargetAtTime(muted?0:.5,ctx.currentTime,.01);
    if(!muted)sfx('coin');
  }
  return {unlock,sfx,music,toggle,get track(){return track},get muted(){return muted}};
})();
