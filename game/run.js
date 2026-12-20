'use strict';
const HORIZON=224;
const W=640,H=360,TILE=32,START_SPEED=195,DURATION=120, STEP=1/120;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const range=(a,b)=>a+Math.random()*(b-a);
// Adjacent changes in candle heights. Short steps are walkable, larger steps require a jump.
const slopes={
  breakout:[-5,6,-4,34,6,7,4,-9,-6,-11,5],
  staircase:[5,7,6,23,7,5,6,4,-8,-11,-5],
  cliff:[-8,-14,-6,-22,-34,-13,5,7,48,5,-7,5,6],
  valley:[-8,-12,-18,-27,-15,5,7,7,40,7,5,6],
  doubleTop:[6,5,38,7,-7,-18,-16,-6,6,4,47,5,-13,-19],
  doubleBottom:[-26,-21,6,7,7,-4,-14,-21,6,7,53,5,6],
  pennant:[-17,6,7,-11,5,-6,6,4,56,6,-6,-5],
  fakeout:[4,7,31,5,-8,-53,-17,-10,7,7,6,4],
  squeeze:[-5,7,-9,6,-4,5,62,5,4,-9,-18],
  waterfall:[-6,-16,-12,-36,-22,-8,4,-16,7,6,32,5,-6],
  shelf:[-9,6,4,43,5,7,-8,6,5,4,27,7,-8,-7],
  whipsaw:[-15,5,7,39,-6,-19,-28,6,4,-11,5,6,28,5,-7],
  rally:[5,6,7,4,32,7,6,5,5,4,7,-7,-6],
  rebound:[-23,-31,-18,5,7,6,57,7,6,5,7,-8],
  flag:[-12,7,5,29,7,-7,-6,-8,4,5,7,6,43,4,6],
  selloff:[-42,-12,4,-7,-21,-18,-6,4,5,33,6,-12]
};
const formations={
  flat:['breakout','doubleTop','valley','pennant','whipsaw'],
  rise:['staircase','flag','shelf','breakout','rally'],
  rally:['rally','squeeze','flag','staircase','shelf'],
  fall:['cliff','waterfall','fakeout','doubleBottom','valley'],
  crash:['selloff','waterfall','cliff','fakeout','doubleBottom'],
  rebound:['rebound','valley','squeeze','rally','flag'],
  chop:['whipsaw','doubleTop','doubleBottom','fakeout','pennant']
};
const impulses={
  stairs:[32,7,7,6,7,6,5,6,7,6],
  launch:[54,7,7,6,5,7,6,-6,7],
  chips:[34,6,5,-8,7,7,7,6,5,-6],
  split:[-26,-12,6,7,38,5,-19,-23],
  rates:[-24,-26,-12,-16,6,-5,7,-12],
  cut:[30,7,7,-8,7,5,6,7],
  wire:[-18,-24,5,-6,7,-16,5,-6],
  crater:[-38,-18,6,-7,7,-12,-14,5],
  recoil:[-16,-14,-8,5,-6,-7,5,-6],
  feint:[27,7,6,4,-6,7,7,7],
  reversal:[-19,-32,-19,-7,5,-6,6,-22]
};
// Persistent world heights. Keep the quote positive on long descents without
// reversing the terrain just to fit a fixed price axis.
function quote(y){
  const z=(254-y)/4200;
  return Math.max(1,Math.round(70000*Math.exp(Math.asinh(z))));
}
const regimes={
  flat:   {dir:0,share:0,label:'횡보장',color:'#b2c0d6'},
  chop:   {dir:0,share:0,label:'급등락',color:'#ffd451'},
  rise:   {dir:1,share:14,label:'상승장',color:'#ff5368'},
  rally:  {dir:1,share:17,label:'불장',color:'#ff743f'},
  rebound:{dir:1,share:16,label:'V자 반등',color:'#ff6860'},
  fall:   {dir:-1,share:14,label:'하락장',color:'#4899ff'},
  crash:  {dir:-1,share:18,label:'대폭락',color:'#359dff'}
};
function screenY(r,y){
  const dy=y-r.cam;
  const floor=160;
  if(dy<floor)return floor-42*Math.tanh((floor-dy)/42);
  if(dy>276)return 276+20*Math.tanh((dy-276)/20);
  return dy;
}
// Ease tall jumps below the board without pushing the chart off the bottom.
function jumpY(r,y){
  const ceiling=r.mount?151:131;
  return y>=182?y:182-(182-ceiling)*Math.tanh((182-y)/(182-ceiling));
}
// A shot owns its screen-space arc from release to exit, even on a cliff.
function aimLane(r,d){
  const ground=screenY(r,r.at(r.p.x).y);
  // At speed the camera settles near the horizon during the time of flight.
  const floor=r.speed>40?clamp(ground,HORIZON-6,HORIZON+6):ground;
  return floor-(d.slide?39:d.high?70:d.kind==='eye'?13:16);
}
function contactHeight(r,y,radius){
  const p=r.p,ground=screenY(r,r.at(p.x).y);
  const foot=p.ground?ground:jumpY(r,Math.min(p.y-r.cam,ground));
  const height=r.down&&p.ground?18:39;
  return y+radius>foot-height&&y-radius<foot-2;
}
function shotHeight(d){
  const q=clamp((d.age-d.delay)/d.duration,0,1);
  if(d.groundEffect){
    const u=Math.min(1,q/.8);
    return d.launchY+(d.lane-d.launchY)*u-4*u*(1-u)*(d.object==='earbuds'?31:23);
  }
  return d.lane-d.arc*Math.sin(Math.min(1,q/.74)*Math.PI);
}
class Run {
  constructor(random=Math.random, sound=()=>{}) {
    this.duration=DURATION;this.r=random; this.sound=sound;
    this.t=0; this.scroll=0; this.cam=254-HORIZON; this.speed=0; this.cruise=START_SPEED;this.axis=0;this.stride=0; this.end='';
    this.resetChase();
    this.nextShot=2.4;this.shotCount=0;this.throwCount=0;this.fromRear=true;this.breaks=0;this.returnShot=null;
    this.backAt=this.guardedAt=this.perfectAt=this.healedAt=-10;
    this.motionCue=0;this.coinPulse=0;this.shock=null;this.pickupAt=-10;
    this.hp=3; this.principal=this.total=1000000; this.paid=0;
    this.combo=0; this.peak=0; this.fever=0; this.mult=1;
    this.p={x:182,y:254,vx:0,vy:0,ground:true,coyote:.09,air:true,buffer:0,
      safe:0,bounce:0,squash:0,blocked:false};
    this.frontier=this.p.x;this.earnedDistance=0;this.stalled=0;
    this.pull=[];this.shake=0; this.flash=0; this.freeze=0; this.fx=[];
    this.bag=[];this.mount=null;this.rideNo=0;
    this.revealed=-1;this.lifts=[];this.tiles=[]; this.loot=[]; this.dangers=[]; this.passedShots=[]; this.nextEvent=5+this.r()*2;
    this.event=null; this.lastEvent=''; this.lastAid=-22; this.first=true;
    this.trend=0; this.streak=0; this.market=Math.floor(this.p.x/TILE); this.regime=0;
    this.resetMarket();
    this.fill();
  }
  at(x){return this.tiles[Math.max(0,Math.floor((this.scroll+x)/TILE))]??this.tiles.at(-1)}
  get lookAhead(){return clamp(Math.max(this.speed,this.cruise)*1.22+39,244,378)}
  fill(force=-1){
    // Draw the next price only as it enters the reaction window. Event
    // impacts can reserve a short stretch in advance, but not expose its neighbors.
    const front=this.p.x+this.lookAhead;
    const last=Math.floor((this.scroll+front)/TILE);
    while(this.tiles.length<=Math.max(last,force)) {
      const i=this.tiles.length, prev=this.tiles.at(-1)?.targetY??this.tiles.at(-1)?.y??254;
      // Historical quotes behind the starting line end at the spawn price.
      // They are visible context only, never included in the opening balance.
      let move=[-42,16,31,-6,-5,6,5,7][i]??0;
      if(this.chapter)move=this.stageMove(i,prev);
      else if(this.walk)move=this.walkMove(i,prev);
      else if(i>=8) {
        if(this.streak<=0){
          this.trend=this.r()<.69?1:-1; this.streak=3+Math.floor(this.r()*6);
        }
        this.streak--;
        const trend=this.regime>0?this.event.trend:this.trend;
        const positive=this.r()<(trend>0?.88:.29);
        const roll=this.r();
        move=positive?(roll<.55?7:roll<.88?31:59):-(roll<.6?26:49);
        if(i<18)move=positive?4+Math.floor(roll*5):-12;
        if(i===18)move=30+Math.floor(roll*14);
        if(i<52&&move>8&&this.tiles.slice(-6).some(b=>b.move>8))move=5;
        if(i>54&&i%33===0&&trend>0)move=72;
        // Leave room for a landing after a major step, especially at fever speed.
        const landingTiles=Math.ceil(this.cruise*.55/TILE);
        if(move>8&&this.tiles.slice(-landingTiles).some(b=>b.move>=30))move=7;
        // Bound local slopes so a jump is never followed by an unreachable wall.
        const earlier=this.tiles[i-5].y;
        move=clamp(move,prev-earlier-123,prev-earlier+123);
        if(this.tiles[i-1].move>48)move=Math.min(move,4);
        if(this.regime>0)this.regime--;
      }
      const y=prev-move;
      const rate=i<8||move===0?0:Math.sign(move)*.22*(.004+Math.abs(move)*.00021+this.r()*.005);
      this.tiles.push({y,move,rate,profile:this.profile,show:null,golden:this.event?.skill==='stairs'&&this.phase==='rise'});
      if(this.chapter)this.stageLoot(i,y);
      else if(this.walk&&this.offerRide(i,y))continue;
      else if(!this.walk&&i>=15&&(i-15)%92===0){
        const ride=Object.keys(rides)[this.rideNo++%4];
        this.loot.push({x:(i+.5)*TILE,y:y-23,type:'ride',ride});
      }else if(i>=8&&(!this.walk||i>this.arcEnd)&&(i%10<3||this.r()<.09)){
        const recovery=this.walk?22+4*(this.level-1):22;
        const heart=this.hp<3&&this.t-this.lastAid>recovery&&this.r()<.26;
        if(heart)this.lastAid=this.t;
        this.loot.push({x:(i+.5)*TILE,y:y-(i%10===1?54:31),type:heart?'heart':'coin'});
      }
      if(this.chapter||this.walk)this.traceCoins(i,move);
    }
    while(this.revealed<last){
      const b=this.tiles[++this.revealed];
      if(b.show===null)b.show=this.t===0?-1:this.t;
    }
  }
  addCash(v){this.principal+=v; this.total+=v}
  get profit(){return this.total-this.principal}
  get roi(){return this.profit/this.principal*100}
  pop(x,y,text,color='#ffe059'){
    this.fx.push({x,y,text,color,life:.72,max:.72,vx:0,vy:-39});
  }
  burst(x,y,color,n=10,force=100){
    for(let i=0;i<n;i++){
      const life=range(.16,.48);
      this.fx.push({x,y,color,life,max:life,vx:range(-force,force),vy:range(-force*1.7,8),size:range(1,4)});
    }
  }
  chain(n=1){
    if(this.fever>0)return;
    this.combo+=n;
    this.peak=Math.max(this.peak,this.combo);
    const was=this.mult;
    this.mult=this.combo>=30?10:this.combo>=20?5:this.combo>=10?3:this.combo>=5?2:1;
    if(was!==this.mult){
      if(this.mult===10){
        this.fever=7; this.shake=5; this.flash=.14;
        this.burst(this.p.x,this.p.y-16,'#ffce33',38,180);
      }
      this.pop(this.p.x,this.p.y-64,this.mult===10?'FEVER ×10':'×'+this.mult+' BOOST');
      this.sound(this.mult===10?'fever':'boost');
    }
  }
  resetCombo(){this.combo=0;this.fever=0;this.mult=1}
  resetChase(){
    this.chase={x:-36,age:0,idle:0,active:false,cooldown:0,actor:'bear',count:0,
      meleeAt:-10,throwAt:-10,hitAt:-10,kickAt:-10,nextStep:0,rushUntil:0,pressure:0};
  }
  startChase(impact=false,actor){
    const h=this.chase;
    if(this.fighting||this.mount||this.t<this.shieldUntil)return;
    if(!h.active){
      if(h.x<=-36&&this.t-h.throwAt>.26){
        const roster=['bear','pig','reaper'];
        h.actor=this.chapter?this.stageActor:roster.includes(actor)?actor:
          roster[this.walk?Math.floor(this.r()*3):h.count++%3];
      }
      h.active=true;h.age=0;h.meleeAt=-10;h.nextStep=this.t;
      this.sound('pursuit');
    }
    if(impact){
      h.pressure=this.t-h.hitAt<5?Math.min(2,h.pressure+1):0;
      h.hitAt=this.t;h.rushUntil=this.t+.52;
      h.meleeAt=-10;
    }
  }
  isRearVillain(d){
    return d.boss||d.thrower&&d.thrower!=='falcon';
  }
  pursue(dt){
    const h=this.chase,p=this.p;
    if(this.fighting){
      if(h.active||h.x>-36)this.resetChase();
      return;
    }
    const forward=this.axis>0&&p.vx>0&&!p.blocked&&p.bounce<=0;
    h.idle=forward||this.mount||p.bounce>0?0:h.idle+dt;
    h.cooldown=Math.max(0,h.cooldown-dt);
    // The same body enters, winds up, releases each shot and falls back.
    // Pre-boss volleys use this body too. Only full fights have a boss formation.
    const shot=this.dangers.find(d=>this.isRearVillain(d)&&
      d.age<d.delay+.24&&d.age>=d.delay-1);
    if(shot){
      h.actor=shot.boss||shot.thrower;
      h.throwAt=this.t+shot.delay-shot.age-dt;
      h.meleeAt=-10;
    }
    const throwing=this.t-h.throwAt<.24;
    const rush=this.t<h.rushUntil;
    if(this.mount||this.t<this.shieldUntil||forward&&!rush){
      h.active=false;
      if(p.bounce<=0)h.meleeAt=-10;
    }else if(!h.active&&h.cooldown<=0&&p.safe<=0&&(p.x<130||h.idle>=1.25)){
      this.startChase();
    }
    if(h.active)h.age+=dt;
    if(throwing){
      // Leave enough space between the hand and the runner for a full dodge.
      const target=Math.max(-16,Math.min(Math.max(40,h.x),p.x-100));
      h.x+=clamp(target-h.x,-300*dt,230*dt);
      return;
    }
    if(!h.active){
      const retreat=this.t-h.kickAt<.55?520:this.t-this.perfectAt<.42?330:148;
      if(this.t-h.meleeAt>.55)h.x=Math.max(-36,h.x-dt*retreat);
      return;
    }
    if(!rush&&h.age<.32)return;
    const gap=p.x-h.x;
    if(h.x>-18&&this.t>=h.nextStep){
      this.sound('footfall');
      h.nextStep=this.t+clamp(gap/530,.105,.29);
    }
    // A hit closes the gap even during invulnerability. Never chain damage.
    if(rush){
      const target=p.x-(86-h.pressure*21);
      h.x+=clamp(target-h.x,0,550*dt);
      h.x=Math.min(p.x-32,h.x);
      return;
    }
    if(p.safe<=0&&gap<=75&&this.t-h.meleeAt>=.78)h.meleeAt=this.t;
    h.x=Math.min(p.x-32,h.x+dt*Math.min(185,100+(h.age-.32)*175));
    if(this.t-h.meleeAt>=.38&&this.t-h.meleeAt<.46&&p.x-h.x<=33)this.hit('chaser');
  }
  perfectDodge(){
    this.perfectAt=this.t;
    const h=this.chase;
    h.active=false;h.meleeAt=-10;h.rushUntil=0;h.cooldown=.45;
    h.hitAt=-10;h.pressure=0;
  }
  board(ride){
    const h=this.chase;
    if(h.x>-36&&!this.fighting){
      h.kickAt=this.t;h.active=false;h.rushUntil=0;h.meleeAt=h.throwAt=-10;
      this.dangers=this.dangers.filter(d=>d.age>=d.delay||!this.isRearVillain(d));
      this.burst(h.x,this.at(h.x).y-30,'#ffda42',12,120);
      this.sound('smash');
    }
    if(this.walk||this.chapter)this.nextRideAt=Math.max(this.nextRideAt,this.t+38);
    this.mount={ride,left:this.chapter||this.walk?5.4:7,started:this.t};
    this.sound('boost');this.burst(this.p.x,this.p.y-16,'#ffda42',20,115);
    this.pop(this.p.x,this.p.y-74,rides[ride].name+' 무적!');
  }
  hit(kind,actor){
    const p=this.p;
    if(this.ascension||p.safe>0)return;
    if(this.mount||this.t<this.shieldUntil){
      // One melee swing can overlap for several physics ticks.
      if(this.t-this.guardedAt<.24)return;
      this.guardedAt=this.t;
      this.pop(p.x,p.y-82,'무적!','#71efff');
      this.sound('guard');this.burst(p.x,p.y-16,'#47f4ff',7,105);
      return;
    }
    if(this.event?.skill==='salvo')this.event.failed=true;
    const loss=kind==='beam'?.15:kind==='tax'?.09:kind==='collapse'?.06:0;
    if(loss){
      // Event losses apply to the whole account. Reduce both portions together
      // so the principal exposed to the next candle can never become negative.
      this.total=Math.round(this.total*(1-loss));
      if(this.bank)this.bank=Math.round(this.bank*(1-loss));
    }
    if(kind!=='beam'&&kind!=='collapse')this.hp--;
    p.safe=1.5;
    if(this.t>=this.blessedUntil)this.resetCombo();
    this.flash=.2; this.shake=9; this.freeze=.08;
    this.shock={t:this.t,x:p.x,y:p.y-19,kind};
    this.sound('hit'); this.burst(p.x,p.y-20,'#ff4658',10,138);
    this.pop(p.x,p.y-52,kind==='tax'?'−9% · 하트 −1':loss?'-'+Math.round(loss*100)+'%':'하트 −1','#ff748e');
    if(kind==='chaser'){
      this.chase.active=false;this.chase.cooldown=.55;
      // Launch from contact. Keep wall collision and steering during recovery.
      p.bounce=.36;p.vy=-512;p.vx=142;p.ground=false;
      p.coyote=0;p.air=true;p.blocked=false;
    } else {
      this.startChase(true,actor);
      p.vx=-145; p.vy=-190; p.ground=false;
    }
    if(this.hp===0)this.finish('out');
    else if(this.hp===1)this.sound('pulse');
  }
  finish(reason){
    if(this.end)return;
    this.end=reason;this.total=Math.round(this.total);
    this.sound(reason==='out'?'out':'clear');
  }
  jump(){
    // Two distinct presses may arrive between animation frames.
    if(this.p.buffer>0)this.p.secondPress=true;
    this.p.buffer=.095;
  }
  steer(direction){
    // Preserve a tap even if keyup arrives before the next simulation tick.
    this.tapAxis=this.lastAxis=direction==='left'?-1:1;
  }
  flight(dt,keys,base){
    const p=this.p,m=this.mount;
    const rocket=m?.ride==='rocket',carpet=m?.ride==='carpet';
    if(!rocket&&!carpet)return false;
    // A held key powers the rocket. Only a new press beats the carpet upwards.
    const thrust=rocket&&!!keys.hold&&!keys.down;
    const tap=p.buffer>0&&!keys.down;
    p.buffer=0;
    p.secondPress=false;
    if(tap||(thrust&&!m.thrust)){
      this.sound(p.ground?'jump':'double');
      p.vy=rocket?-158:-322;
      p.air=false;p.ground=false;p.coyote=0;
    }
    m.thrust=thrust;
    if(keys.down)p.vy=Math.min(770,p.vy+3080*dt);
    else if(thrust)p.vy=Math.max(-230,p.vy-1520*dt);
    else p.vy=Math.min(carpet?345:465,p.vy+(carpet?1090:1520)*dt);
    // Ease into the ceiling. Lower terrain must never teleport a rider down.
    const room=132-(base.y-p.y);
    if(p.vy<0)p.vy=Math.max(p.vy,-Math.max(0,room)*10);
    if(thrust&&room<0)p.vy=Math.min(220,-room*6);
    return true;
  }
  move(dt,keys){
    const p=this.p, oldX=p.x;
    p.bounce=Math.max(0,p.bounce-dt);p.safe=Math.max(0,p.safe-dt);p.squash=Math.max(0,p.squash-dt);
    p.coyote=p.ground?.09:Math.max(0,p.coyote-dt);
    const flying=this.flight(dt,keys,this.at(oldX));
    if(!flying&&p.buffer>0&&(p.coyote>0||p.air)){
      this.jumpAt=this.t;
      const double=!p.coyote;
      if(double)p.air=false;
      p.buffer=p.secondPress&&!double?.095:0;p.secondPress=false;
      p.coyote=0;p.ground=false;p.vy=double?-321:-394;
      if(double)this.jumpRing={x:p.x+this.scroll,y:p.y,t:this.t};
      this.sound(double?'double':'jump');
      this.burst(p.x,p.y,double?'#81f5ff':'#fff2ca',double?14:7,62);
    }
    p.buffer=Math.max(0,p.buffer-dt);
    if(!p.buffer)p.secondPress=false;
    const axis=this.axis;
    // Input drives world velocity. The camera only follows earned progress.
    const target=axis>0?this.cruise:axis<0?-175:0;
    if(axis)p.vx=target;
    else if(p.bounce>0)p.vx=126;
    else if(p.safe>1.41)p.vx=-120;
    else p.vx=0;
    const oldFloor=this.at(oldX);
    let x=clamp(oldX+p.vx*dt,36,464);
    const floor=this.at(x);
    p.blocked=false;
    const stepHeight=x<oldX&&p.ground?80:this.mount?.ride==='bull'&&p.ground?72:8;
    if(floor.y<p.y-stepHeight&&floor!==oldFloor){
      const right=x>oldX;
      const edge=(Math.floor((this.scroll+x)/TILE)+(right?0:1))*TILE-this.scroll;
      x=edge+(right?-.01:.01); p.blocked=true;p.vx=0;
    }
    const advance=x-oldX;
    // Follow the player back through history without rewinding settlements.
    const pan=advance<0?Math.max(-this.scroll,advance*clamp((176-x)/54,0,1)):
      advance*clamp((x-176)/54,0,1);
    this.scroll+=pan;
    p.x=x-pan;
    this.speed=Math.abs(advance)/dt;
    this.stride+=Math.abs(advance)/170;
    this.fill();
    const base=this.at(p.x);
    if(p.ground&&Math.abs(base.y-p.y)<=stepHeight)p.y=base.y;
    const gravity=p.bounce>0?1180:keys.down?3080:p.vy<0&&!keys.hold?2260:1450;
    if(!flying)p.vy=Math.min(770,p.vy+gravity*dt);
    p.y+=p.vy*dt;
    if(p.y>=base.y){
      if(!p.ground||base!==oldFloor){
        base.pressed=this.t;
        base.depth=p.ground?3:clamp(p.vy*.021,4,10);
      }
      if(!p.ground&&p.vy>120){
        const hard=p.vy>540;
        p.squash=hard?.12:.085;
        this.sound(hard?'slam':'land');
        if(hard)this.shake=Math.max(this.shake,1.8);
        this.landingFX={x:this.scroll+p.x,y:base.y,t:this.t,hard};
        if(!base.bonus&&base.move>8){base.bonus=true;this.chain()}
      }
      p.y=base.y;p.vy=0;p.ground=true;p.air=true;
    }else p.ground=false;
    if(p.ground&&(base.cracked>this.t||base.wired>this.t)){
      const fault=base.cracked>this.t;
      base.wired=base.cracked=0;
      this.hit(fault?'collapse':'wire');
    }
    // Only intentional, first-time progress pays. A knockback consumes ground
    // without credit, so it cannot be cashed in later by walking back and forth.
    const position=this.scroll+p.x;
    const fresh=Math.max(0,position-this.frontier);
    this.frontier=Math.max(this.frontier,position);
    if(axis>0&&fresh>0&&p.bounce<=0){
      this.earnedDistance+=fresh;this.stalled=0;
    }else this.stalled+=dt;
    this.pursue(dt);
    const floorY=this.at(p.x).y;
    const ahead=this.at(p.x+(axis<0?-64:80)).y;
    const follow=floorY-HORIZON+clamp((ahead-floorY)*.34,-21,29);
    this.cam+=(follow-this.cam)*Math.min(1,dt*7.25);
    this.cam=clamp(this.cam,p.y-(p.ground?252:271),p.y-(this.mount?128:106));
  }
  // A signal strikes a world-space candle. Move the actual ledges, attached
  // pickups and future returns together. Neither past P&L nor the cursor rewinds.
  strike(x,power){
    const first=Math.floor((this.scroll+x)/TILE);
    if(first<=this.market)return;
    this.fill(first+3);
    const initial=this.tiles[first].move;
    let height=power>0?clamp(power,0,Math.max(0,72-initial)):clamp(power,Math.min(0,-79-initial),0);
    // A falling ledge also increases the step out of the dip.
    if(height<0)for(let j=1;j<4;j++)height=Math.max(height,Math.min(0,3*(this.tiles[first+j].move-72)));
    for(let j=0;j<3;j++){
      const tile=this.tiles[first+j];
      if(tile.show===null)tile.show=this.t;
      this.lifts.push({i:first+j,start:tile.y,amount:height*(3-j)/3,age:-.045*j});
      tile.glow=this.t+.8;tile.tint=power>0?'#ffdf34':'#6cffff';
    }
    this.sound('impact');this.shake=Math.max(this.shake,3);
    this.burst(x,this.cam+clamp(this.tiles[first].y-this.cam,160,310),power>0?'#ffdc39':'#68fdff',16,98);
  }
  updateLifts(dt){
    this.lifts=this.lifts.filter(l=>{
      l.age+=dt;if(l.age<0)return true;
      const tile=this.tiles[l.i],old=tile.y;
      const progress=Math.min(1,l.age/(l.duration??.18));
      tile.y=l.start-l.amount*(1-(1-progress)**2);
      if(progress===1)delete tile.targetY;
      const delta=tile.y-old;
      for(const item of this.loot)if(Math.floor(item.x/TILE)===l.i)item.y+=delta;
      if(this.at(this.p.x)===tile&&this.p.ground)this.p.y+=delta;
      for(let i=l.i;i<=l.i+1&&i<this.tiles.length;i++){
        const b=this.tiles[i];
        b.move=this.tiles[i-1].y-b.y;
        if(i>this.market)b.rate=Math.sign(b.move)*(.002+Math.abs(b.move)*.00009);
      }
      return progress<1;
    });
  }
  resetMarket(){
    this.speedTarget=this.cruise;this.coast=null;
    this.tapAxis=this.lastAxis=0;this.p.secondPress=false;this.jumpAt=-1;
    this.lastWall=2;this.lastDrop=0;this.arcEnd=-1;
    this.path=[];this.recent=[];this.nextRideAt=this.t+(this.walk?28:35);
    this.newsIndex=0;this.attacksByActor={bear:0,pig:0,reaper:0};this.dove=null;
    this.shieldUntil=0;this.pull=[];this.impact=null;this.magnetUntil=0;this.song='neutral';
    this.entryY=254;this.bias=0;this.streakCount=0;this.record=null;this.transitionAt=-10;
    this.highY=this.lowY=254;this.recordAt=-10;
    this.phase='flat';this.phaseAt=this.t;this.phaseUntil=this.t+9;
    this.marketCycle=0;
    this.gift=this.ascension=this.heavenRain=null;this.blessedUntil=0;
    this.nextBlessing=this.walk?178+this.r()*4:this.chapter&&this.stage===0?110:Infinity;
  }
  // Independent clock: cinematics never add survival time or skip a boss cue.
  offerBlessing(dt){
    if(!this.gift){
      if(this.t<this.nextBlessing||this.event||this.mount||this.fighting||this.dangers.length)return;
      if(this.chapter&&this.local>114){this.nextBlessing=Infinity;return}
      this.nextBlessing=this.walk?this.t+240+this.r()*60:Infinity;
      this.gift={age:0,coin:null};
      if(this.walk){
        this.nextEvent=Math.max(this.nextEvent,this.t+4.5);
        this.nextVillain=Math.max(this.nextVillain,this.t+4.5);
      }
      this.sound('blessing');
    }
    const gift=this.gift,p=this.p;
    gift.age+=dt;
    if(gift.age<.26)return;
    // The offer is a single physical pickup. Lock its candle on release,
    // so slowing down or turning around can actually miss it.
    const coin=gift.coin??={x:304,y:156};
    if(gift.age<.64)return;
    if(coin.world==null){
      coin.world=this.scroll+p.x+128+Math.max(0,p.vx)*.5;
      this.sound('throw');
    }
    const x=coin.world-this.scroll,f=clamp((gift.age-.64)/.84,0,1);
    const y=clamp(screenY(this,this.at(x).y)-43,108,249)+Math.sin(gift.age*6)*3;
    coin.x=304+(x-304)*f;
    coin.y=156+(y-156)*f-Math.min(220,4*(Math.min(y,156)-88))*f*(1-f);
    if(f>.55&&Math.abs(coin.x-p.x)<31&&contactHeight(this,coin.y,23))this.ascend();
    else if(gift.age>4.1||x< -27)this.gift=null;
  }
  ascend(){
    const actors=new Set(this.dangers.map(d=>d.thrower||d.boss).filter(Boolean));
    if(this.chase.x>-36)actors.add(this.chase.actor);
    this.ascension={age:0,variant:Math.floor(Math.random()*3),coin:this.gift.coin,actors:[...actors]};
    this.gift=null;this.event=this.mount=this.returnShot=this.dove=null;
    this.shock=this.smashFX=this.landingFX=this.jumpRing=null;
    this.extraJump=false;this.freeze=this.flash=this.shake=0;
    this.dangers=[];this.passedShots=[];this.pull=[];this.fx=[];
    this.resetChase();
    for(const b of this.tiles)b.wired=b.cracked=0;
    this.sound('blessing');
  }
  stepHeaven(dt){
    const a=this.ascension,t=a.age;
    a.age+=dt;
    for(const [at,sound] of [[.35,'gravity'],[1.94,'glory'],[3.24,'blessing'],[4.42,'liftoff']]){
      if(t<at&&a.age>=at)this.sound(sound);
    }
    if(a.age<5.3)return;
    this.ascension=null;
    const p=this.p;
    // Rejoin the last settled candle so reversing during the offer cannot
    // replay a return. Grow the bullish pillar underneath the landing point.
    this.scroll=Math.max(0,this.market*TILE+TILE/2-p.x);
    p.x=this.market*TILE+TILE/2-this.scroll;
    const tile=this.tiles[this.market];
    this.lifts=[];
    for(const b of this.tiles)delete b.targetY;
    const top=this.tiles[this.market-1].y-74;
    for(const item of this.loot)if(Math.floor(item.x/TILE)===this.market)item.y+=top-tile.y;
    Object.assign(tile,{y:top,move:74,golden:true,show:this.t-1,glow:this.t+.9,tint:'#ffce35'});
    Object.assign(p,{y:top,ground:true,air:true,blocked:false,bounce:0,vy:0,vx:0,buffer:0,secondPress:false,squash:.11});
    this.tapAxis=0;this.stalled=0;this.cam=top-HORIZON;this.chase.cooldown=1;
    this.hp=Math.min(3,this.hp+1);this.healedAt=this.t;
    this.shieldUntil=this.t+8;this.magnetUntil=this.blessedUntil=this.t+12;
    this.fever=12;this.mult=10;
    this.nextEvent=Math.max(this.nextEvent,this.blessedUntil);
    if(this.chapter&&this.news.length)this.news[0].at=Math.max(this.news[0].at,this.local+12);
    if(this.walk)this.nextVillain=Math.max(this.nextVillain,this.blessedUntil);
    this.changeMarket('rally',12,true);
    this.updateLifts(1);
    this.heavenRain={wave:0,next:this.t};
    this.rainGold();
    this.landingFX={x:this.scroll+p.x,y:top,t:this.t,hard:true};
    this.shake=7;this.flash=.19;this.sound('glory');
    this.burst(p.x,p.y,'#ffdc56',36,185);
  }
  changeMarket(name,seconds=9,force=false){
    if(this.t<this.blessedUntil&&name!=='rally')return;
    if(this.phase===name&&!force)return;
    const changed=this.phase!==name;
    this.phase=name;this.phaseAt=this.t;this.phaseUntil=this.t+seconds;
    const {dir}=regimes[name];
    const hard=['crash','rally','rebound'].includes(name);
    this.song=dir>0?'up':dir<0?'down':'neutral';
    this.path=[];this.bias=0;this.entryY=this.tiles[this.market].y;
    this.lastWall=this.market-2;this.lastDrop=this.market-1;
    this.streakCount=0;this.record=null;
    // Redirect even the candles already visible. Exclude settled prices, and
    // keep the first three steps walkable so a change cannot trap the player.
    const first=this.market+1;
    const steps=[];
    let y=this.entryY;
    for(let i=first;i<this.tiles.length;i++){
      const j=i-first;
      if(j<3)steps.push(dir?dir*(5+j):[4,-6,4][j]);
      else steps.push(this.marketMove(i,y));
      y-=steps[j];
    }
    this.shiftTape(first,steps);
    if(!changed&&!hard)return;
    this.transitionAt=this.t;
    if(!dir){this.sound('neutral');return}
    const up=dir>0;
    const x=this.p.x+Math.min(128,this.lookAhead*.65);
    this.impact={t:this.t,x,y:this.at(x).y,up,hard};
    this.shake=Math.max(this.shake,hard?5:2.8);
    if(hard)this.freeze=Math.max(this.freeze,.035);
    this.sound(up?'bullBell':hard?'selloff':'dipBell');
    this.burst(x,this.impact.y,up?'#ff9459':'#59caff',hard?22:11,hard?139:84);
  }
  recordCandle(tile){
    const sign=Math.sign(tile.move);
    this.streakCount=sign*(1+(Math.sign(this.streakCount)===sign?Math.abs(this.streakCount):0));
    const extreme=sign>0?tile.y<this.highY:tile.y>this.lowY;
    this.highY=Math.min(this.highY,tile.y);this.lowY=Math.max(this.lowY,tile.y);
    const halt=this.streakCount===-10&&this.phase==='crash';
    if(!halt&&(Math.abs(this.streakCount)!==7||this.t-this.recordAt<4))return;
    this.recordAt=this.t;
    this.record=halt?'서킷브레이커':(sign>0?'7연속 양봉':'7연속 음봉')+(extreme?(sign>0?' · 신고가':' · 신저가'):'');
    if(halt){
      this.freeze=Math.max(this.freeze,.1);this.shake=Math.max(this.shake,4);this.sound('selloff');
    }
  }
  marketClock(){
    if(this.fighting){
      this.changeMarket(['chop','fall','rise','chop'][Math.floor(this.local/8)%4],8);
      return;
    }
    if(this.phase==='crash'&&this.t>=this.phaseUntil){
      this.changeMarket('rebound',4.5);return;
    }
    if(this.event||this.dangers.length||this.t<this.phaseUntil)return;
    if(this.chapter&&(this.local>171||this.nextEvent-this.t<3||this.beats[0]?.at-this.local<4))return;
    const choices=this.walk?['rise','fall','rally','chop','crash','flat']:
      [['rise','flat','rally','fall'],['fall','chop','crash','rise'],['rally','chop','fall','crash']][this.stage];
    const k=this.walk?Math.floor(this.r()*choices.length):this.marketCycle++;
    const phase=choices[k%choices.length];
    this.changeMarket(phase,phase==='crash'?5:8+k%5,true);
  }
  // Protect only the contact beat. A wall must not force a jump into a high shot.
  contactWindow(i){
    const eta=(i*TILE-this.scroll-this.p.x)/this.cruise;
    if(this.walk&&(this.gift||Math.abs(this.nextBlessing+1.6-this.t-eta)<1.1))return true;
    if(this.chapter&&this.beats.some(b=>Math.abs(b.at-this.local-eta)<.72))return true;
    const upcoming=this.chapter?this.throws[0]-this.local:this.nextVillain-this.t;
    if(Math.abs(upcoming+1.55-eta)<.65)return true;
    if(this.dangers.some(d=>{
      const time=d.kind==='plant'?d.delay+d.travel+.72:d.delay+(d.travel||0);
      return Math.abs(time-d.age-eta)<.68;
    }))return true;
    // The tape is revealed more than a second ahead. Reserve the first volley
    // even if the event portrait has not entered the screen yet.
    const firstCue=this.nextEvent-this.t;
    if(!this.event&&firstCue>=0&&Math.abs(firstCue+1.45-eta)<.57)return true;
    const e=this.event;
    if(e&&['fake','earbuds','phone','tax','beam','boomerang','rush'].includes(e.skill)&&Math.abs(e.age+eta-1.94)<.76)return true;
    if(e?.skill==='hammer'&&e.bounces&&Math.abs(e.age+eta-1.55)<=e.bounces*1.05+.5)return true;
    if(e?.skill==='laser'||e?.skill==='salvo'){
      const a=e.age+eta;
      const laser=e.skill==='laser',n=laser?(e.volleys??2):(e.rockets??3)-1;
      for(let j=0;j<n;j++){
        const at=laser?1.38+j*2.06:1.51+j*1.31;
        if(Math.abs(a-at)<(laser||!j?.62:.72))return true;
      }
    }
    return false;
  }
  marketMove(i,prev){
    if(!this.path.length||this.pathPhase!==this.phase){
      const choices=formations[this.phase].filter(k=>!this.recent.includes(k));
      this.profile=i===8?'breakout':choices[Math.floor(this.r()*choices.length)];
      this.recent=[this.profile,...this.recent.slice(0,2)];
      this.path=slopes[this.profile].slice();
      this.pathPhase=this.phase;
    }
    const step=this.path.shift();
    const approach=this.contactWindow(i);
    const spacing=this.walk ? .91-.023*(this.level-1) : .91;
    const space=Math.max(6,Math.ceil(this.cruise*spacing/TILE));
    const since=i-this.lastWall;
    const {dir,share}=regimes[this.phase];
    const strong=this.phase==='crash'||this.phase==='rally';
    const wall=!approach&&since>=space&&i-this.lastDrop>=3;
    // Distribute pullbacks through each 20-candle run. A rebound wall must
    // be paid for by enough preceding decline to stay below the start price.
    let move=step;
    if(dir){
      this.bias+=20-share;
      const correction=this.bias>=20;
      if(correction)this.bias-=20;
      const size=clamp(Math.abs(step),4,7);
      move=dir*(correction?-size:size);
      if(dir>0){
        if(wall&&(step>8||since>=space+6))move=step>8?step:32;
        else if(correction&&step<-12&&!approach&&since>2)move=Math.max(step,-15);
      }else{
        if(!approach&&since>2&&step<-12)move=Math.max(strong?-52:-33,step);
        if(wall&&since>=space+(strong?10:4)&&prev-this.entryY>65)move=strong?24:32;
      }
    }else{
      // Consolidation stays near its own opening price, at any altitude.
      const offset=prev-this.entryY;
      const band=this.phase==='flat'?36:84;
      if(offset<-band&&move>0)move=-Math.min(22,move+6);
      if(offset>band&&move<0)move=7;
      if(wall&&since>=space+7&&offset>-band)move=32;
    }
    if(approach)move=clamp(move,-8,7);
    if(move>8){
      if(!wall&&i!==11)return 7;
      this.lastWall=i;
      const level=this.chapter?this.stage:Math.min(3,Math.floor(this.t/100));
      const power=i===11?34:move+Math.round(this.r()*10-6)+level*2;
      return clamp(power,19,dir<0?36:66);
    }
    if(move<-8&&since<=2)move=-7;
    if(move<-14)this.lastDrop=i;
    return move;
  }
  offerRide(i,y){
    if(this.walk&&this.nextBlessing-this.t<9)return false;
    if(this.gift||this.t<this.blessedUntil||this.t<this.nextRideAt||this.mount||this.event||this.dangers.length||
       this.fighting||this.tiles[i].move>8)return false;
    if(this.chapter&&(this.local>163||this.throws.some(at=>[25,69].includes(at)&&at-this.local>0&&at-this.local<6)))return false;
    const ride=this.walk?Object.keys(rides)[this.rideNo%4]:
      this.stage===1&&this.rideNo%2?'limo':stages[this.stage].ride;
    this.rideNo++;
    this.nextRideAt=this.t+40+Math.floor(this.r()*9);
    this.loot.push({x:(i+.5)*TILE,y:y-23,type:'ride',ride});
    return true;
  }
  traceCoins(i,move){
    if(this.fighting||this.local>=228)return;
    if(i===this.arcEnd){
      if(!this.loot.some(o=>Math.floor(o.x/TILE)===i))this.loot.push({x:(i+.5)*TILE,y:this.tiles[i].y-23,type:'coin'});
      return;
    }
    const rise=move>8;
    if(!rise&&move>-20)return;
    const offsets=rise?[[-2,26],[-1,Math.min(80,move+22)],[0,36]]:[[0,34]];
    const start=i+offsets[0][0];
    this.arcEnd=i+1;
    this.loot=this.loot.filter(o=>o.type!=='coin'||o.launch!=null||o.fallAt!=null||Math.floor(o.x/TILE)<start);
    for(const [dx,height] of offsets){
      const tile=this.tiles[i+dx];
      if(!tile)continue;
      const x=(i+dx+.5)*TILE;
      if(x>this.scroll+this.p.x+24&&!this.loot.some(o=>Math.abs(o.x-x)<18))
        this.loot.push({x,y:tile.y-height,type:'coin'});
    }
  }
  // Schedule one continuous chain. Later candles inherit the displaced height,
  // including those created before the animation has reached the last tile.
  shiftTape(first,moves,shape=''){
    if(!moves.length)return;
    const prev=this.tiles[first-1];
    const start=prev.targetY??prev.y;
    const end=first+moves.length;
    const old=this.tiles[end-1];
    const shift=start-moves.reduce((sum,n)=>sum+n,0)-(old.targetY??old.y);
    this.lifts=this.lifts.filter(l=>l.i<first);
    let y=start;
    for(let i=first;i<this.tiles.length;i++){
      const j=i-first,b=this.tiles[i],move=moves[j];
      if(i<end)y-=move;
      else y=(b.targetY??b.y)+shift;
      b.targetY=y;
      if(i<end){
        if(shape&&b.show===null)b.show=this.t-.2;
        b.golden=shape==='stairs';
        b.wired=shape==='wire'&&j===1?this.t+2.6:0;
        b.cracked=shape==='fracture'&&j<2?this.t+1.12:0;
        b.tint=move>0?'#ffaf56':'#64eaff';
        b.glow=this.t+(shape?.9:.42);
        b.kick=this.t+j*.04;b.bias=move>0?-1:1;
      }
      const delay=shape?.04:.019;
      this.lifts.push({i,start:b.y,amount:b.y-y,age:-Math.min(.48,j*delay),duration:Math.min(.18,(i-this.market)*.065)});
    }
    return start;
  }
  strikeCenter(x){
    const i=Math.max(this.market+2,Math.floor((this.scroll+x)/TILE));
    return (i+.5)*TILE-this.scroll;
  }
  fracture(x,depth=88){
    const first=Math.max(this.market+2,Math.floor((this.scroll+x)/TILE));
    this.fill(first+6);
    const moves=[-.56,-.30,-.21,-.09,.06,-.10].map(k=>Math.round(depth*k));
    const base=this.tiles[first].y;
    this.shiftTape(first,moves,'fracture');
    this.lastDrop=first+5;this.lastWall=first+5;
    this.marketHit(first,base,false,'fracture');
  }
  chartWave(shape,x=this.p.x+126){
    const first=Math.max(this.market+2,Math.floor((this.scroll+x)/TILE));
    const moves=impulses[shape];
    this.fill(first+moves.length);
    const base=this.tiles[first].y;
    this.shiftTape(first,moves,shape);
    this.lastWall=first+moves.length-1;
    this.marketHit(first,base,moves[0]>0,shape);
  }
  marketHit(first,y,up,shape){
    const x=(first+.5)*TILE-this.scroll;
    const hard=['fracture','launch','stairs','reversal'].includes(shape);
    this.impact={t:this.t,x,y,scroll:this.scroll,up,broken:!up,shape,hard};
    this.shake=Math.max(this.shake,hard?8:5);
    this.freeze=Math.max(this.freeze,hard?.079:.043);
    this.sound(up?'liftoff':'crack');
    this.burst(x,y,up?'#ff7854':'#49bfff',hard?29:16,hard?176:122);
    this.burst(x,y,up?'#fff6a2':'#e6fbff',10,135);
  }
  // Direct hits also leave a mark on the chart behind the runner.
  scorch(x,depth){
    const first=Math.floor((this.scroll+x)/TILE);
    for(let j=0;j<3;j++){
      const i=first-j,b=this.tiles[i];
      if(!b||i<1||i>=this.market)continue;
      b.tint='#ff9741';b.glow=this.t+.65;
      this.lifts=this.lifts.filter(l=>l.i!==i);
      this.lifts.push({i,start:b.y,age:-.04*j,amount:-depth*(1-j*.28)});
    }
    this.burst(x,this.at(x).y,'#ff9134',10,110);
  }
  prepareNews(e){
    e.cues=new Set();
    if(this.chapter&&this.local>=228){
      e.skill='dividend';
      if(e.id==='우린 깐부잖아')e.skill='friends';
    }else if(e.id==='우린 깐부잖아')e.skill='friends';
    else if(e.id==='reunion')e.skill='peace';
    else if(e.id==='kospi'||e.id==='steps')e.skill='stairs';
    else if(e.id==='family')e.skill='chips';
    else if(e.id==='mars'||e.cast==='mars'&&e.pattern==='bull')e.skill='mars';
    else if(e.id==='rates')e.skill='duel';
    // Use both sides of the stage. Leave the near side clear for bosses.
    const order=this.newsIndex++;
    // Keep the hand on one side until all shots and rewards have landed.
    e.left=order%2===1&&this.p.x>210&&!this.chase.active&&!(this.chapter&&this.local>=108);
    e.lower=order%3===2;
    if(['laser','hammer','earbuds','salvo','boomerang','gpu','fake','phone','stamp','rush'].includes(e.skill))e.left=false;
    if(e.skill==='laser')e.duration=4.65;
    e.good=['gpu','doubleCut','sundae','cash','heart','friends','peace','stairs','chips','mars','bull','dividend'].includes(e.skill)||e.skill==='rates'&&e.trend>=0;
    if(e.skill==='salvo')e.duration=5.25;
  }
  payLine(e,amount=5,type='cash'){
    for(let j=0;j<amount;j++){
      const x=this.p.x+114+(j+(e.skill==='sundae'?1:0))*36;
      this.fill(Math.floor((this.scroll+x)/TILE));
      this.loot.push({x:this.scroll+x,y:this.at(x).y-26,type,launch:this.t+j*.045,
        prize:e.skill==='chips'?'chip':e.prize,otherHand:e.skill==='chips'&&j%2===1});
    }
  }
  target(e,kind,delay){
    // Stamp the warning on a single world location and scroll it with the tape.
    const x=this.p.x+clamp(this.p.vx,0,this.cruise)*delay;
    this.dangers.push({kind,pattern:e.skill,source:e,x,age:0,delay,lock:delay-.76});
    this.sound('alert');
  }
  playNews(dt){
    const e=this.event;
    if(!e)return;
    e.age+=dt;
    const cue=at=>{
      if(e.age<at||e.cues.has(at))return false;
      e.cues.add(at);return true;
    };
    if(e.skill==='laser'){
      for(let volley=1;volley<=(e.volleys??2);volley++)if(cue(.32+(volley-1)*2.06)){
        this.sound('laserWarn');
        this.dangers.push({kind:'eye',pattern:'laser',age:0,delay:1.06,volley,double:e.double,source:e});
      }
    }
    if(e.skill==='rush'&&cue(.42)){
      this.fire('sedan',false,e,false);
      Object.assign(this.dangers.at(-1),{x:415,delay:1.15,travel:.56});
      this.sound('motor');
    }
    if(e.skill==='boomerang'&&cue(.35)){
      this.fire('rocket',false,e,false);
      Object.assign(this.dangers.at(-1),{turnback:true,delay:1.04,travel:.72});
    }
    if(e.skill==='earbuds'&&cue(.86)){
      this.fire('earbuds',false,e,false);
      Object.assign(this.dangers.at(-1),{x:405,delay:.33,travel:.76,groundEffect:'wire'});
    }
    if(e.skill==='hammer'&&cue(.78)){
      this.sound('throw');
      this.dangers.push({kind:'hammerFall',source:e,age:0,delay:.77,bounce:0,x:this.p.x+112});
    }
    if(e.liftIcon&&cue(.26)){
      // Give the prop a single destination even if the runner changes speed.
      const reach=126+.22*Math.max(0,this.p.vx);
      e.liftX=this.scroll+this.strikeCenter(this.p.x+reach);
    }
    if(cue(.48)){
      const liftTarget=e.liftX==null?undefined:e.liftX-this.scroll;
      const phase=({friends:'rally',peace:'rally',stairs:'rise',chips:'rise',mars:'rally',duel:'chop',
        reverse:'rise',turn:'rise',doubleCut:'rise',sundae:'flat',rates:e.trend<0?'fall':'rise',bull:'rally',swing:'chop',dip:'fall',gpu:'rise',
        cash:'rise',dividend:'flat',heart:'flat',fake:'rise'})[e.skill];
      if(phase)this.changeMarket(phase,({stairs:7,chips:6,mars:6})[e.skill]??8,true);
      if(e.skill==='friends'){this.magnetUntil=this.t+5;this.shieldUntil=this.t+5}

      if(['stairs','chips'].includes(e.skill))this.chartWave(e.skill);
      if(['mars','bull','peace','friends'].includes(e.skill))this.chartWave('launch',liftTarget);
      if(['duel','swing'].includes(e.skill))this.chartWave('split');
      if(['reverse','fake','turn'].includes(e.skill))this.chartWave('feint');
      if(e.skill==='rates')this.chartWave(e.trend<0?'rates':'cut');
      if(e.skill==='doubleCut'){
        e.firstCut=this.scroll+this.p.x+126;
        this.chartWave('cut');
      }
      if(e.skill==='dip')this.chartWave('rates',liftTarget);
      if(e.skill==='sundae'){
        const x=this.p.x+114,worldX=this.scroll+x;
        this.fill(Math.floor(worldX/TILE));
        this.loot=this.loot.filter(o=>!['coin','heart'].includes(o.type)||Math.abs(o.x-worldX)>21);
        this.loot.push({type:'iceCream',x:worldX,y:this.at(x).y-23,launch:this.t,flight:.22});
      }
      if(e.skill==='heart'){
        const full=this.hp===3;
        this.hp=Math.min(3,this.hp+1);this.healedAt=this.t;this.sound('heal');
        this.pop(this.p.x,this.p.y-63,full?'체력 가득':'하트 +1','#ff839d');
      }
      if(e.skill!=='friends'&&(e.good||['reverse','fake'].includes(e.skill)))this.payLine(e,e.skill==='chips'?8:5);

      if(['tax','beam'].includes(e.skill))this.target(e,e.skill,1.47);
      if(e.skill==='fake'||e.skill==='phone'){
        const fake=e.skill==='fake';
        this.fire(fake?'falseGold':e.object,false,e,fake);
        Object.assign(this.dangers.at(-1),{slide:fake,travel:.74,groundEffect:fake?null:'crater'});
      }
    }
    if(e.skill==='friends'){
      for(const at of [.55,1.28,2.01,2.74])if(cue(at)){
        for(let i=0;i<4;i++)this.dropGold(this.p.x+145+i*49,65-i*18,i===1?'cash':'coin');
        e.clinkAt=e.age;this.sound('clink');
      }
    }
    if(['mars','peace','bull'].includes(e.skill)&&cue(1.75))this.payLine(e,7,'coin');
    if(e.skill==='stamp'&&cue(1.30))e.stampX=this.scroll+this.strikeCenter(this.p.x+132);
    if(e.skill==='stamp'&&cue(1.45)){
      this.changeMarket('crash',6,true);
      this.fracture(e.stampX-this.scroll,90);
    }
    if(e.skill==='duel'&&cue(2.42))this.chartWave('chips');
    if(e.skill==='gpu'&&cue(2.1))this.chartWave('chips');
    if(e.skill==='doubleCut'&&cue(secondBeat)){
      this.changeMarket('rise',6,true);
      this.chartWave('cut',Math.max(this.p.x+126,e.firstCut+3*TILE-this.scroll));
    }
    if(['reverse','fake','turn'].includes(e.skill)&&cue(secondBeat)){
      this.changeMarket('fall',6,true);
      this.chartWave('reversal');
    }
    if(e.skill==='salvo'){
      const count=e.rockets??3;
      for(let i=0;i<count-1;i++)if(cue(.35+i*1.31)){
        const high=i%2===1;
        this.fire('rocket',false,e,high);
        Object.assign(this.dangers.at(-1),{slide:high,travel:.68,delay:.48});
      }
      const finale=3.02+(count-3)*1.31;
      if(cue(finale))this.target(e,'drop',1.38);
      if(cue(finale+1.68)&&!e.failed){
        this.addCash(300000);this.sound('boost');this.pop(this.p.x,this.p.y-63,count+'연발 돌파 +30만');
      }
    }
    if(e.age>=e.duration){this.regime=0;this.event=null}
  }
  beginEvent(id){
    const spec=EVENTS[id];
    this.event={...spec,id,age:0,wave:0};
    this.regime=spec.trend?10:0;
    if(this.chapter||this.walk)this.prepareNews(this.event);
    this.lastEvent=id;this.first=false;
    const positive=this.event.good??(spec.trend>=0&&['cash','bull'].includes(spec.kind));
    this.sound(spec.pattern==='phone'||spec.ring?'ring':positive?'boost':'alert');
  }
  fire(object,rear,source=null,high=this.shotCount>0&&this.r()<.42){
    // The reward art is never reused as a hostile projectile.
    if(['chip','card','wafer'].includes(object))return;
    this.shotCount++;
    const dir=rear?1:-1;
    const thrower=!this.walk&&!this.chapter&&rear&&!source&&!this.chase.active&&this.p.x>145?
      ['bear','pig','reaper'][this.throwCount++%3]:null;
    if(thrower)object={bear:'sell',pig:'bag',reaper:'skull'}[thrower];
    const slide=high&&(this.walk||this.chapter);
    this.dangers.push({kind:'shot',object,dir,high,slide,thrower,x:thrower?54:rear?-15:source&&(this.chapter||this.walk)?405:607,age:0,
      delay:rear?.86:.68,source, speed:0});
    this.sound(rear&&this.walk?(slide?'duckCue':'jumpCue'):rear?'rear':'incoming');
  }
  dodgeReward(d){
    const e=this.event;
    if(!e||d.source!==e||e.rewarded||e.skill==='salvo')return;
    e.rewarded=true;e.bonusUntil=e.age+1.1;
    const x=this.p.x+(this.speed>50?this.cruise*.56:65);
    this.loot.push({x:this.scroll+x,y:this.at(x).y-32,type:'cash',launch:this.t});
    this.sound('boost');
  }
  smash(d){
    const p=this.p,x=d.x,y=p.y-19;
    this.breaks++;
    const bonus=this.stalled===0;
    this.chain(2);
    if(bonus){this.addCash(150000);this.coinPulse=.15}
    this.shake=Math.max(5,this.shake);this.freeze=.042;
    this.smashFX={x,y,t:this.t};
    this.burst(x,y,'#ffe851',8,154);this.burst(x,y,'#91faff',5,125);
    this.pop(p.x,p.y-72,bonus?'격파! +15만':'격파!','#ffda40');this.sound('smash');
    if(d.source&&this.event===d.source){
      d.source.bonus=bonus;
      this.returnShot={x,y,t:this.t,object:d.object,source:d.source};
    }
  }
  // Rewards enter from the sky but remain real pickups on the chart.
  dropGold(x,fromY,type='coin'){
    this.fill(Math.floor((this.scroll+x)/TILE));
    this.loot.push({x:this.scroll+x,y:this.at(x).y-25,type,fromY,fallAt:this.t});
  }
  rainGold(){
    const rain=this.heavenRain;
    if(!rain||this.t<rain.next)return;
    // Scatter the showers ahead of the runner. Coins enter the normal
    // pickup/magnet path only after the fall has visibly finished.
    // Interleave high and low rows if the player stops under the shower.
    const row=rain.wave*3%5;
    this.sound('goldRain',rain.wave);
    for(let i=0;i<5;i++){
      const x=this.p.x+69+i*70+row*14;
      this.dropGold(x,50-(rain.wave*13+i*31)%62);
      const item=this.loot.at(-1);
      item.heavenGold=true;
      if((row+i)%2)item.y-=20;
      item.fallDuration=.54+(rain.wave*3+i*5)%7*.04;
    }
    if(++rain.wave>=5)this.heavenRain=null;
    else rain.next+=.53;
  }
  releaseDove(){
    this.dove={age:0,x:-30,y:116,dropped:0};
    this.sound('boost');
  }
  flyDove(dt){
    const bird=this.dove;
    bird.age+=dt;
    bird.x=-30+bird.age*286;
    bird.y=117+Math.sin(bird.age*5)*12;
    if(bird.x>=this.p.x+105+bird.dropped*44&&bird.dropped<5){
      this.dropGold(bird.x,bird.y+13,bird.dropped===2?'cash':'coin');
      bird.dropped++;
    }
    if(bird.x>685)this.dove=null;
  }
  villainAttack(actor){
    if(actor==='falcon'){
      this.fire('talon',true,null,false);
      Object.assign(this.dangers.at(-1),{thrower:actor,mode:'dive',x:40,delay:.72,travel:.68});
      return;
    }
    const sequence={
      bear:['plant','low','pair','high'],
      pig:['high','plant','low','pair'],
      reaper:['pair','high','plant','low']
    };
    const mode=sequence[actor][this.attacksByActor[actor]++%4];
    const item={bear:'candle',pig:'bag',reaper:'skull'}[actor];
    const travel=Math.max(.6,.76-this.t*.00035);
    this.fire(item,true,null,mode==='high');
    const shot=this.dangers.at(-1);
    Object.assign(shot,{thrower:actor,mode,slide:mode==='high',travel,x:60});
    if(mode==='plant'){
      // Land ahead of the runner, then stay attached to this particular candle.
      shot.kind='plant';shot.delay=.78;shot.travel=.46;
    }
    if(mode==='pair'){
      this.dangers.push({...shot,echo:true,delay:shot.delay+.9});
      shot.double=true;
    }
  }
  updatePlant(d,dt){
    if(d.age<d.delay)return true;
    if(d.world==null){
      this.sound('throw');
      d.origin=this.chase.x+22;
      const goal=this.scroll+this.p.x+this.cruise*(d.travel+.72);
      const index=Math.floor(goal/TILE);
      this.fill(index+1);
      d.world=(index+.5)*TILE;
      // Keep the silhouette clear of rewards without taking the coins away.
      for(const o of this.loot)if(o.type==='coin'&&Math.abs(o.x-d.world)<26)
        o.y=Math.min(o.y,this.tiles[index].y-53);
    }
    d.x=d.world-this.scroll;
    if(d.age<d.delay+d.travel)return true;
    const floor=this.at(d.x);
    if(!d.landed){
      d.landed=true;
      this.shake=Math.max(this.shake,2);this.sound('slam');
      this.burst(d.x,floor.y,'#ff713c',9,76);
    }
    if(Math.abs(d.x-this.p.x)<(this.mount?34:19)&&Math.abs(this.p.y-floor.y)<26){
      if(this.mount)this.smash(d);else this.hit('trap',d.thrower);
      return false;
    }
    if(d.x<this.p.x-25){
      // Keep the spent obstacle on the same candle, outside the damage list.
      this.passedShots.push({actor:d.thrower,world:d.world,x:d.x,landed:true});
      this.chain(2);this.sound('dodge');return false;
    }
    return d.age<4;
  }
  letPass(d){
    // Keep only the visual flight. A dodge must not delay the next attack.
    const phone=d.kind==='phone';
    const spin=phone?6:d.object==='earbuds'?7:d.source?0:d.slide?4:8;
    this.passedShots.push({actor:d.boss||d.thrower,object:d.object,x:d.x,dir:d.dir??-1,speed:d.speed,
      y:phone?screenY(this,this.at(d.x).y)-18:d.lane,
      angle:spin*(phone?d.age-d.delay:d.age),spin});
  }
  updateRush(d,dx,dt){
    // The hood sits below the roof. Both use the same fixed lane as the art.
    if(!d.impact&&!d.cleared&&Math.abs(dx)<50){
      const roof=Math.abs(dx)<29;
      if(this.mount||contactHeight(this,d.lane+(roof?0:5),roof?15:8)){
        d.impact=d.age;
        this.sound('wreck');
        const x=d.x-38;
        this.changeMarket('fall',6,true);this.chartWave('crater',x+108);
        this.shake=9;this.freeze=.085;
        this.burst(x,this.cam+d.lane,'#ffe77a',27,181);
        if(this.mount){
          this.breaks++;this.chain(2);d.source.replyUntil=d.source.age+1.1;
        }else this.hit('shot');
        d.speed*=.26;
      }
    }
    if(d.impact){
      d.speed+=dt*720;
      return d.x>-62;
    }
    if(dx>52&&!d.cleared){
      d.cleared=true;this.chain(3);this.perfectDodge();
      this.sound('dodge');this.dodgeReward(d);
    }
    return d.x>-62;
  }
  updateShot(d,dt){
    const p=this.p;
    // Reserve the landing candle at release. Only the viewport can move it.
    if(d.groundEffect&&!d.speed){
      if(d.world==null){
        const i=Math.max(this.market+3,Math.floor((this.scroll+Math.min(405,p.x+186)+Math.max(0,p.vx)*d.delay)/TILE));
        this.fill(i+1);
        d.world=(i+.5)*TILE;
        if(this.tiles[i].show==null)this.tiles[i].show=this.t;
      }
      d.x=d.world-this.scroll;
    }
    if(d.age<d.delay)return true;
    if(d.lane==null){
      if(d.groundEffect){
        // The tape reacts to the prop itself, before its bounce reaches the runner.
        d.landY=this.at(d.x).y;d.launchY=screenY(this,d.landY)-13;
        this.changeMarket('fall',5,true);
        this.chartWave(d.groundEffect,d.x);
        this.impact.contactX=d.x;
        this.burst(d.x,d.landY,'#fff0a3',10,104);
      }
      const actor=d.thrower||d.boss;
      if(!this.fighting&&this.isRearVillain(d))d.x=this.chase.x+22;
      d.lane=aimLane(this,d);
      d.arc=d.mode==='dive'?0:d.object==='earbuds'?31:actor==='pig'?32:actor==='reaper'?12:actor==='bear'?5:0;
      d.duration=d.travel??(.72-Math.min(this.t,120)*.00125);
      if(!d.speed){
        // Start safely outside the runner even when retreating toward the edge.
        if((p.x-d.x)*d.dir<78)d.x=p.x-78*d.dir;
        d.speed=Math.abs(d.x-p.x)/d.duration;
        this.sound('throw');
      }
    }
    // The banker winds up slowly and accelerates into the same contact beat.
    const banker=d.travel&&(d.boss||d.thrower)==='pig';
    const pace=banker? .55+.9*clamp((d.age-d.delay)/d.travel,0,1):1;
    d.x+=d.dir*d.speed*pace*dt;
    const dx=(d.x-p.x)*d.dir;
    if(d.mode==='dive'&&!d.impact&&dx>=-14){
      d.impact=true;this.scorch(p.x-38,36);this.shake=3;this.sound('impact');
    }
    if((d.turnback||d.source?.skill==='salvo')&&!d.impact&&dx>=-14){
      d.impact=true;this.scorch(p.x-42,48);
      this.sound('impact');this.shake=4;
    }
    if(d.object==='sedan')return this.updateRush(d,dx,dt);
    const y=shotHeight(d);
    const radius=d.slide?7:d.thrower==='bear'||d.boss==='bear'?12:9;
    if(Math.abs(dx)<(this.mount?39:18)&&(this.mount||contactHeight(this,y,radius))){
      if(this.mount)this.smash(d);
      else if(!p.safe)this.hit('shot',d.thrower||d.boss);
      return false;
    }
    if(Math.abs(dx)<22&&contactHeight(this,y,radius+14))d.close=true;
    if(dx>34){
      d.speed*=pace;
      this.letPass(d);
      this.chain(d.close?3:1);this.sound('dodge');
      if(d.close)this.perfectDodge();
      this.dodgeReward(d);
      this.pop(p.x,p.y-50,d.close?'PERFECT!':'회피!','#96ffff');
      return false;
    }
    return true;
  }
  events(dt){
    if(this.dove)this.flyDove(dt);
    if(!this.chapter&&!this.event&&this.t>=this.nextEvent){
      if(!this.bag.length)this.bag=Object.keys(EVENTS);
      const last=EVENTS[this.lastEvent];
      let pool=this.bag.filter(id=>EVENTS[id].cast!==last?.cast&&EVENTS[id].kind!==last?.kind);
      if(!pool.length)pool=this.bag.filter(id=>EVENTS[id].cast!==last?.cast);
      if(!pool.length)pool=this.bag;
      const id=this.first?(this.r()<.75?'call':'dividend'):pool[Math.floor(this.r()*pool.length)];
      this.bag.splice(this.bag.indexOf(id),1);
      this.beginEvent(id);
    }
    const e=this.event;
    if(this.returnShot&&this.t-this.returnShot.t>=.4){
      if(e&&this.returnShot.source===e){
        e.replyAt=e.age;e.replyUntil=e.age+1.05;
        this.sound('dodge');
      }
      this.returnShot=null;
    }
    // Leave room before the next portrait's first attack.
    if(!this.chapter&&!e&&this.t>=this.nextShot&&this.nextEvent-this.t>1.95&&!this.chase.active){
      this.fire(this.fromRear?'sell':'tariff',this.fromRear);
      this.fromRear=!this.fromRear;
      this.nextShot=this.t+3.4+this.r()*1.1;
    }
    if(this.walk)this.playNews(dt);
    if(e&&!this.chapter&&!this.walk){
      e.age+=dt;
      const reward=e.kind==='cash'||e.kind==='bull';
      if(!e.fired&&e.age>=(reward?.46:1.93)){
        e.fired=true;
        e.rear=e.kind==='phone'||(!this.chase.active&&this.r()<.55);
        if(!['heart','gpu'].includes(e.pattern)&&!['chip','card','wafer'].includes(e.object))this.fire(e.object,e.rear,e);
      }
      if(e.age>=.65+e.wave*1.18&&e.wave<(e.kind==='cash'?3:1)){
        e.wave++;
        if(e.kind==='cash'||e.kind==='bull'){
          const zone=clamp(this.p.x+210,356,540);
          this.fill(Math.floor((zone+108+this.scroll)/TILE));
          this.strike(zone,e.pattern==='swing'?(e.wave%2?53:-62):e.trend<0?-37:e.kind==='bull'?54:27);
          for(let j=0;j<5;j++){
            const x=zone-108+j*52;
            this.loot.push({x:this.scroll+x,y:this.at(x).y-38-(j%3)*19,type:e.pattern==='heart'&&e.wave===1&&j===2?'heart':'cash',launch:this.t+j*.035});
          }
          this.sound('boost');
        }else if(e.kind==='phone'){
          this.sound('ring');
          this.dangers.push({kind:e.kind,pattern:e.pattern,source:e,object:e.object,x:clamp(this.p.x+290,432,570),delay:.57,age:0,speed:198+this.speed*.32});
        }else{
          this.dangers.push({kind:e.kind,pattern:e.pattern,x:this.p.x,delay:1.05,age:0});
          this.sound('alert');
        }
      }
      if(e.age>=e.duration){
        this.regime=0;this.event=null;
        this.nextShot=this.t+.22;
        this.nextEvent=this.t+(2+this.r()*5)*(this.fever>0?.6:1)*(1-Math.min(this.t,120)/230);
      }
    }
    const p=this.p;
    if(this.passedShots.length)this.passedShots=this.passedShots.filter(d=>{
      if(d.landed){d.x=d.world-this.scroll;return d.x>-26}
      d.x+=d.dir*d.speed*dt;
      d.angle+=d.spin*dt;
      return d.x>(d.object==='rocket'?-45:-24)&&d.x<W+(d.object==='talon'?48:24);
    });
    this.dangers=this.dangers.filter(d=>{
      if(this.end)return true;
      if(d.age<d.warningAt&&d.age+dt>=d.warningAt)this.sound(d.slide?'duckCue':'jumpCue');
      d.age+=dt;
      if(d.kind==='shot')return this.updateShot(d,dt);
      if(d.kind==='plant')return this.updatePlant(d,dt);
      if(d.kind==='eye'){
        const age=d.age-d.delay;
        if(age>=-.26&&d.lane==null){d.lane=aimLane(this,d);d.aimX=p.x}
        if(age<0)return true;
        if(!d.struck){
          d.struck=true;this.sound('laserFire');this.shake=3;
          this.scorch(p.x-36,42);
          if(this.phase!=='fall')this.changeMarket('fall',5,true);
          else this.phaseUntil=Math.max(this.phaseUntil,this.t+5);
          this.chartWave('recoil',p.x+68);
          this.burst(p.x+48,this.at(p.x).y-12,'#ff386a',8,88);
        }
        if(!d.done&&(contactHeight(this,d.lane,5)||d.double&&contactHeight(this,d.lane-16,5))){
          d.done=true;this.hit('laser');
        }
        if(age<.105)return true;
        if(!d.done){this.chain();this.sound('dodge');this.perfectDodge()}
        return false;
      }
      if(d.kind==='hammerFall'){
        if(d.age>=d.delay-.12&&d.targetX==null)d.targetX=this.scroll+this.strikeCenter(d.x);
        if(d.age<d.delay)return true;
        if(!d.bounce)this.changeMarket('crash',5,true);
        const x=d.targetX-this.scroll;
        this.fracture(x,95-d.bounce*16);
        if(d.bounce<(d.source.bounces??0)){
          d.bounce++;d.age=0;d.delay=1.05;
          d.world=d.targetX;d.targetX=null;d.fromY=this.at(x).y;
          d.x=p.x+112;
          return true;
        }
        return false;
      }
      const a=d.age-d.delay, phone=d.kind==='phone';
      if(a<0)return true;
      if(!d.struck){
        d.struck=true;
        if(phone){
          this.strike(d.x,52);
        }
        // The fixed-height arcade simulation only deforms its local ledges.
        else if(!this.chapter&&!this.walk)this.strike(p.x+108,-40);
        else{
          if(d.kind==='drop'){
            this.changeMarket('crash',7,true);
            this.fracture(Math.max(d.x,this.p.x+64),84);
          }else{
            this.changeMarket('fall',6,true);
            this.chartWave(d.kind==='beam'?'rates':'crater',d.x+TILE);
            this.impact.contactX=d.x;
          }
        }
      }
      if(phone)d.x-=dt*d.speed;
      const dist=Math.abs(d.x-p.x);
      const dy=phone?Math.abs(this.at(d.x).y-18-(p.y-17)):Math.max(0,this.at(d.x).y-p.y);
      const width=phone?(this.mount?39:17):26;
      if(!d.done&&dist<width&&dy<24){
        if(phone&&this.mount){this.smash(d);return false}
        d.done=true;this.hit(d.kind);
        if(phone)return false;
      }
      if(!d.done&&dist<width+15&&dy<42)d.close=true;
      if((phone&&d.x<p.x-38)||(!phone&&a>.21)){
        if(!d.done&&!this.end){
          if(phone){this.letPass(d);this.dodgeReward(d)}
          if(d.close)this.perfectDodge();
          this.chain(d.close?3:1); this.sound('dodge');
          this.pop(p.x,p.y-46,d.close?'PERFECT!':'DODGE!','#87ffff');
        }
        return false;
      }
      return true;
    });
  }
  updateCruise(target,dt,bull){
    // Only ease a loss of boost. Stops, turns and collisions still use move().
    if(target<this.speedTarget&&this.cruise>target){
      this.coast={from:this.cruise,elapsed:0};
    }
    this.speedTarget=target;
    if(this.coast&&target<this.cruise){
      const u=Math.min(1,(this.coast.elapsed+=dt)/1.2);
      const fade=u*u*(3-2*u);
      // Follow the current floor, including any boost still active underneath.
      this.cruise=target+(this.coast.from-target)*(1-fade);
      if(u>=1)this.coast=null;
    }else{
      this.coast=null;
      this.cruise+=(target-this.cruise)*dt*(bull?13:7);
    }
  }
  step(dt,keys={}){
    if(this.end)return;
    if(this.ascension){this.stepHeaven(dt);return}
    // Impact accents can linger, but never stall input, air control or collisions.
    this.freeze=Math.max(0,this.freeze-dt);
    this.t=Math.min(this.duration,this.t+dt);
    if(this.mount&&(this.mount.left-=dt)<=0){this.mount=null;this.extraJump=false}
    if(!this.freeze)this.shake=Math.max(0,this.shake-30*dt);
    this.flash=Math.max(0,this.flash-dt);
    if(this.fever>0&&(this.fever-=dt)<=0)this.resetCombo();
    const speedFactor=({1:1,2:1.04,3:1.08,5:1.13,10:1.44})[this.mult];
    const held=keys.left&&keys.right?this.lastAxis:Number(!!keys.right)-Number(!!keys.left);
    const input=this.tapAxis||held||0;
    this.tapAxis=0;
    this.motionCue=Math.max(0,this.motionCue-dt);this.coinPulse=Math.max(0,this.coinPulse-dt);
    if(input&&input!==this.axis&&!this.motionCue){
      this.sound(input===1?'dash':'skid');
      this.motionCue=.24;
    }
    if(input<0&&this.axis>=0)this.backAt=this.t;
    this.down=!!keys.down;
    this.axis=input;
    const bull=this.mount?.ride==='bull';
    const limit=bull?(this.fever>0?365:320):(this.fever>0?330:285);
    const targetSpeed=this.chapter?this.stageSpeed():Math.min(limit,(START_SPEED+Math.min(this.t,450)*.10)*speedFactor*(bull?1.56:this.mount?1.20:1));
    this.updateCruise(targetSpeed,dt,bull);
    if(this.walk||this.chapter)this.marketClock();
    this.updateLifts(dt);
    const previousScroll=this.scroll;
    this.move(dt,keys);
    if(this.end)return;
    for(const d of this.dangers)if(d.kind==='tax'||d.kind==='beam'||d.kind==='drop')d.x-=this.scroll-previousScroll;
    // Only the first passage of each candle affects the balance.
    const cursor=Math.floor((this.scroll+this.p.x)/TILE);
    while(this.market<cursor){
      const tile=this.tiles[++this.market];
      if(this.chapter||this.walk)this.recordCandle(tile);
      if(this.stalled>0)continue;
      const bank=this.bank??0;
      this.total=bank+Math.round((this.total-bank)*(1+tile.rate*this.mult));
      if(this.mult>=3&&Math.abs(tile.rate)>.006){
        const up=tile.rate>0;
        this.pop(184,this.cam+83,(up?'+':'')+(100*tile.rate*this.mult).toFixed(1)+'%',up?'#ff937e':'#7cdfff');
      }
    }
    const pay=Math.round(this.earnedDistance*55000/START_SPEED);
    this.addCash(pay-this.paid); this.paid=pay;
    this.events(dt);
    if(this.end)return;
    const p=this.p;
    this.rainGold();
    this.pull=this.pull.filter(f=>{
      if(this.t-f.t<.245)return true;
      this.pickupAt=this.t;
      return false;
    });
    this.loot=this.loot.filter(o=>{
      const x=o.x-this.scroll;
      if(!input&&!keys.hold&&!keys.down&&this.stalled>0&&this.t>=this.magnetUntil)return x>-24;
      if(o.fallAt!=null&&this.t-o.fallAt<(o.fallDuration??.32))return true;
      if(o.launch&&this.t<o.launch+(o.flight??.32))return true;
      const magnet=(this.mount?.ride==='carpet'||this.t<this.magnetUntil)&&['cash','coin'].includes(o.type);
      const dx=Math.abs(x-p.x),dy=Math.abs(o.y-p.y+18);
      if(o.type==='ride'&&dx<25&&dy<45){
        if(!this.mount)this.board(o.ride);
        return false;
      }
      if((dx<19&&dy<25)||(magnet&&dx<90&&dy<122)){
        if(o.type==='heart'||o.type==='iceCream'){
          const full=this.hp>=3;
          this.healedAt=this.t;this.hp=Math.min(3,this.hp+1);this.sound('heal');
          this.pop(x,o.y,full?'체력 가득':'하트 +1','#ff94ad');
          this.burst(x,o.y,'#ff839d',8,70);
        }
        else{
          this.pull.push({x,slot:Math.floor(o.x/TILE),y:o.y,t:this.t,cash:o.type==='cash',prize:o.prize});
          const payment=(o.type==='cash'?300000:100000)*(this.t<this.blessedUntil?10:1);
          this.addCash(payment);this.chain();this.sound('coin',this.combo);
          this.coinPulse=.15;
          // Merge consecutive pickups rather than stacking text over the next jump.
          let toast=this.fx.find(f=>f.pickup&&f.life>.18);
          if(!toast){this.pop(x,o.y,'');toast=this.fx.at(-1);toast.pickup=0}
          toast.pickup+=payment/10000;
          toast.text='+'+toast.pickup+'만';toast.life=.64;
          toast.x=p.x-16;toast.y=p.y-50;toast.vx=-43;
        }
        return false;
      }
      return x>-24;
    });
    this.fx=this.fx.filter(f=>{
      f.x+=dt*f.vx; f.y+=dt*f.vy;
      if(!f.text)f.vy+=dt*410;
      return (f.life-=dt)>0;
    });
    if((this.walk||this.chapter)&&!this.end)this.offerBlessing(dt);
    if(this.t>=this.duration-1e-8){this.t=this.duration;this.finish('clear')}
  }
}
