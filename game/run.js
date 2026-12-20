'use strict';
const HORIZON=224;
const W=640,H=360,TILE=32,START_SPEED=195,DURATION=120, STEP=1/120;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const range=(a,b)=>a+Math.random()*(b-a);
class Run {
  constructor(random=Math.random, sound=()=>{}) {
    this.duration=DURATION;this.r=random; this.sound=sound;
    this.t=0; this.scroll=0; this.cam=254-HORIZON; this.speed=0; this.cruise=START_SPEED;this.axis=0;this.stride=0; this.end='';
    this.chase={x:-36,age:0,active:false,cooldown:0,actor:'bear',count:0,meleeAt:-10};
    this.nextShot=2.4;this.shotCount=0;this.throwCount=0;this.fromRear=true;this.breaks=0;this.returnShot=null;
    this.backAt=this.guardedAt=this.perfectAt=this.healedAt=-10;
    this.motionCue=0;this.coinPulse=0;this.shock=null;
    this.hp=3; this.principal=this.total=1000000; this.paid=0;
    this.combo=0; this.peak=0; this.fever=0; this.mult=1;
    this.p={x:182,y:254,vx:0,vy:0,ground:true,coyote:.09,air:true,buffer:0,
      safe:0,bounce:0,squash:0,blocked:false};
    this.frontier=this.p.x;this.earnedDistance=0;this.stalled=0;
    this.shake=0; this.flash=0; this.freeze=0; this.fx=[];
    this.bag=[];this.mount=null;this.rideNo=0;
    this.revealed=-1;this.lifts=[];this.tiles=[]; this.loot=[]; this.dangers=[]; this.passedShots=[]; this.nextEvent=5+this.r()*2;
    this.event=null; this.lastEvent=''; this.lastAid=-22; this.first=true;
    this.trend=0; this.streak=0; this.market=Math.floor(this.p.x/TILE); this.regime=0;
    this.fill();
  }
  at(x){return this.tiles[Math.max(0,Math.floor((this.scroll+x)/TILE))]??this.tiles.at(-1)}
  get lookAhead(){return clamp(Math.max(this.speed,this.cruise)*.94+26,198,378)}
  fill(force=-1){
    // Draw the next price only as it enters the reaction window. Event
    // impacts can reserve a short stretch in advance, but not expose its neighbors.
    const front=this.p.x+this.lookAhead;
    const last=Math.floor((this.scroll+front)/TILE);
    while(this.tiles.length<=Math.max(last,force)) {
      const i=this.tiles.length, prev=this.tiles.at(-1)?.y??254;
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
      this.tiles.push({y,move,rate,show:null});
      if(this.chapter){this.stageLoot(i,y)}else if(i>=15&&(i-15)%92===0){
        const ride=Object.keys(rides)[this.rideNo++%4];
        this.loot.push({x:(i+.5)*TILE,y:y-23,type:'ride',ride});
      }else if(i>=8&&(i%10<3||this.r()<.09)){
        const heart=this.hp<3&&this.t-this.lastAid>22&&this.r()<.26;
        if(heart)this.lastAid=this.t;
        this.loot.push({x:(i+.5)*TILE,y:y-(i%10===1?54:31),type:heart?'heart':'coin'});
      }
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
  pursue(dt){
    const h=this.chase,p=this.p;
    h.cooldown=Math.max(0,h.cooldown-dt);
    if(h.active&&(p.safe>0||(p.x>159&&this.stalled===0))){
      h.active=false;h.cooldown=.38;
    }
    if(!h.active&&h.cooldown<=0&&p.safe<=0&&(p.x<130||this.stalled>=1.25)){
      h.active=true;h.age=0;h.meleeAt=-10;
      h.actor=this.walk?['bear','pig','reaper'][Math.floor(this.r()*3)]:this.chapter?this.stageActor:['bear','pig','reaper'][h.count++%3];
      this.sound('pursuit');
    }
    if(!h.active){
      if(this.t-h.meleeAt>.55||!p.safe)h.x=Math.max(-36,h.x-dt*270);
      return;
    }
    h.age+=dt;
    if(h.age<.32)return;
    if(p.x-h.x<=75&&this.t-h.meleeAt>=.78)h.meleeAt=this.t;
    h.x=Math.min(p.x-32,h.x+dt*Math.min(185,100+(h.age-.32)*175));
    if(this.t-h.meleeAt>=.38&&this.t-h.meleeAt<.46&&p.x-h.x<=33)this.hit('chaser');
  }
  board(ride){
    this.mount={ride,left:7};
    this.sound('boost');this.burst(this.p.x,this.p.y-16,'#ffda42',20,115);
    this.pop(this.p.x,this.p.y-74,rides[ride].name+' 무적!');
  }
  hit(kind){
    const p=this.p;
    if(p.safe>0)return;
    if(this.mount){
      // One melee swing can overlap for several physics ticks.
      if(this.t-this.guardedAt<.24)return;
      this.guardedAt=this.t;
      this.pop(p.x,p.y-82,'무적!','#71efff');
      this.sound('dodge');this.burst(p.x,p.y-16,'#47f4ff',18,130);
      return;
    }
    const loss=kind==='beam'?.15:kind==='tax'?.09:0;
    if(loss)this.total=Math.round(this.total*(1-loss));
    if(kind!=='beam')this.hp--;
    p.safe=1.5; this.resetCombo(); this.flash=.2; this.shake=9; this.freeze=.08;
    this.shock={t:this.t,x:p.x,y:p.y-19,kind};
    this.sound('hit'); this.burst(p.x,p.y-20,'#ff4658',22,148);
    this.pop(p.x,p.y-52,loss?'-'+Math.round(loss*100)+'%':'-1 HP','#ff748e');
    if(kind==='chaser'){
      // Launch from contact. Keep wall collision and steering during recovery.
      p.bounce=.36;p.vy=-512;p.vx=142;p.ground=false;
      p.coyote=0;p.air=true;p.blocked=false;
    } else {p.vx=-145; p.vy=-190; p.ground=false}
    if(this.hp===0)this.finish('out');
    else if(this.hp===1)this.sound('pulse');
  }
  finish(reason){
    if(this.end)return;
    this.end=reason;this.total=Math.round(this.total);
    this.sound(reason==='out'?'out':'clear');
  }
  jump(){this.p.buffer=.08}
  flight(dt,keys,base){
    const p=this.p,m=this.mount;
    const rocket=m?.ride==='rocket',carpet=m?.ride==='carpet';
    if(!rocket&&!carpet)return false;
    // A held key powers the rocket. Only a new press beats the carpet upwards.
    const thrust=rocket&&!!keys.hold&&!keys.down;
    const tap=p.buffer>0&&!keys.down;
    p.buffer=0;
    if(p.bounce>0||p.safe>1.41){m.thrust=false;return false}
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
      const double=!p.coyote;
      if(double)p.air=false;
      p.buffer=p.coyote=0;p.ground=false;p.vy=double?-321:-394;
      if(double)this.jumpRing={x:p.x+this.scroll,y:p.y,t:this.t};
      this.sound(double?'double':'jump');
      this.burst(p.x,p.y,double?'#81f5ff':'#fff2ca',double?14:7,62);
    }
    p.buffer=Math.max(0,p.buffer-dt);
    const axis=this.axis;
    // Input drives world velocity. The camera only follows earned progress.
    const target=axis>0?this.cruise:axis<0?-175:0;
    if(p.bounce>0)p.vx=126+axis*64;
    else if(p.safe>1.41)p.vx=-120;
    else if(!axis)p.vx=0;
    else{
      if(p.vx*axis<0)p.vx=0;
      p.vx+=clamp(target-p.vx,-4900*dt,4900*dt);
    }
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
        this.burst(p.x,base.y,'#fff4ca',hard?13:6,hard?84:48);
        if(!base.bonus&&base.move>8){base.bonus=true;this.chain()}
      }
      p.y=base.y;p.vy=0;p.ground=true;p.air=true;
    }else p.ground=false;
    // Only intentional, first-time progress pays. A knockback consumes ground
    // without credit, so it cannot be cashed in later by walking back and forth.
    const position=this.scroll+p.x;
    const fresh=Math.max(0,position-this.frontier);
    this.frontier=Math.max(this.frontier,position);
    if(axis>0&&fresh>0&&p.bounce<=0){
      this.earnedDistance+=fresh;this.stalled=0;
    }else this.stalled+=dt;
    this.pursue(dt);
    const follow=this.at(p.x).y-HORIZON;
    this.cam+=(follow-this.cam)*Math.min(1,dt*7.25);
    this.cam=clamp(this.cam,p.y-281,p.y-92);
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
      const progress=Math.min(1,l.age/.18);
      tile.y=l.start-l.amount*(1-(1-progress)**2);
      const delta=tile.y-old;
      for(const item of this.loot)if(Math.floor(item.x/TILE)===l.i)item.y+=delta;
      if(this.at(this.p.x)===tile&&this.p.ground)this.p.y+=delta;
      for(let i=l.i;i<=l.i+1;i++){
        const b=this.tiles[i];
        b.move=this.tiles[i-1].y-b.y;
        if(i>this.market)b.rate=Math.sign(b.move)*(.002+Math.abs(b.move)*.00009);
      }
      return progress<1;
    });
  }
  beginEvent(id){
    const spec=EVENTS[id];
    this.event={...spec,id,age:0,wave:0};
    this.regime=spec.trend?10:0;
    this.lastEvent=id;this.first=false;
    this.sound(spec.pattern==='phone'?'ring':['cash','bull'].includes(spec.kind)?'boost':'alert');
  }
  fire(object,rear,source=null,high=this.shotCount>0&&this.r()<.42){
    this.shotCount++;
    const dir=rear?1:-1;
    const thrower=!this.walk&&!this.chapter&&rear&&!source&&!this.chase.active&&this.p.x>145?
      ['bear','pig','reaper'][this.throwCount++%3]:null;
    if(thrower)object={bear:'sell',pig:'bag',reaper:'skull'}[thrower];
    this.dangers.push({kind:'shot',object,dir,high,thrower,x:thrower?54:rear?-15:607,age:0,
      delay:rear?.86:.68,source, speed:0});
    this.sound(rear?'rear':'incoming');
  }
  dodgeReward(d){
    const e=this.event;
    if(!e||d.source!==e||e.rewarded)return;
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
    this.burst(x,y,'#ffe851',16,154);this.burst(x,y,'#91faff',10,125);
    this.pop(p.x,p.y-72,bonus?'격파! +15만':'격파!','#ffda40');this.sound('smash');
    if(d.source&&this.event===d.source){
      d.source.bonus=bonus;
      this.returnShot={x,y,t:this.t,object:d.object,source:d.source};
    }
  }
  letPass(d){
    // Keep only the visual flight. A dodge must not delay the next attack.
    const phone=d.kind==='phone';
    this.passedShots.push({object:d.object,x:d.x,dir:d.dir??-1,speed:d.speed,
      floor:this.at(phone?d.x:this.p.x),offset:phone?18:d.slide?38:d.high?70:17,
      angle:phone?6*(d.age-d.delay):d.object==='hammer'?10*d.age:0,spin:phone?6:d.object==='hammer'?10:0});
  }
  updateShot(d,dt){
    const p=this.p;
    if(d.age<d.delay){
      if(d.thrower&&this.chase.active){d.thrower=null;d.x=-15}
      return true;
    }
    if(!d.speed){
      // Keep a predictable time to contact even near the left edge.
      d.speed=Math.max(120,Math.abs(d.x-p.x)/(d.travel??(.72-Math.min(this.t,120)*.00125)));
      this.sound('throw');
    }
    d.x+=d.dir*d.speed*dt;
    const dx=(d.x-p.x)*d.dir;
    const height=this.at(p.x).y-p.y;
    const dy=Math.abs(height-(d.high?53:0));
    // A marked low ceiling is exclusive to the chapter. The original shot
    // and mount hitboxes stay the same in both modes.
    const overhead=d.slide&&Math.abs(dx)<18&&!(this.down&&p.ground);
    if(overhead||Math.abs(dx)<(this.mount?39:18)&&dy<(d.high?27:24)){
      if(this.mount)this.smash(d);
      else if(!p.safe)this.hit('shot');
      return false;
    }
    if(Math.abs(dx)<22&&dy<(d.high?39:42))d.close=true;
    if(dx>34){
      this.letPass(d);
      this.chain(d.close?3:1);this.sound('dodge');
      if(d.close)this.perfectAt=this.t;
      this.dodgeReward(d);
      this.pop(p.x,p.y-50,d.close?'PERFECT!':'회피!','#96ffff');
      return false;
    }
    return true;
  }
  events(dt){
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
    if(this.returnShot&&this.t-this.returnShot.t>=.32){
      if(e&&this.returnShot.source===e){
        e.replyUntil=e.age+1.05;
        this.burst(304,this.cam+151,'#ffe481',18,94);this.sound('dodge');
      }
      this.returnShot=null;
    }
    // Leave room before the next portrait's first attack.
    if(!this.chapter&&!e&&this.t>=this.nextShot&&this.nextEvent-this.t>1.95&&!this.chase.active){
      this.fire(this.fromRear?'sell':'tariff',this.fromRear);
      this.fromRear=!this.fromRear;
      this.nextShot=this.t+3.4+this.r()*1.1;
    }
    if(e&&!this.chapter){
      e.age+=dt;
      const reward=e.kind==='cash'||e.kind==='bull';
      if(!e.fired&&e.age>=(reward?.46:1.93)){
        e.fired=true;
        e.rear=e.kind==='phone'||(!this.chase.active&&this.r()<.55);
        if(e.pattern!=='heart')this.fire(e.object,e.rear,e);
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
          this.sound(e.pattern==='gpu'?'dash':'ring');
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
      d.x+=d.dir*d.speed*dt;
      d.angle+=d.spin*dt;
      return d.x>-24&&d.x<W+24;
    });
    this.dangers=this.dangers.filter(d=>{
      if(this.end)return true;
      d.age+=dt;
      if(d.kind==='shot')return this.updateShot(d,dt);
      const a=d.age-d.delay, phone=d.kind==='phone';
      if(a<0)return true;
      if(!d.struck){
        d.struck=true;
        if(phone){
          this.strike(d.x,52);
          if(d.pattern==='gpu')this.loot.push({x:this.scroll+d.x,y:this.at(d.x).y-72,type:'cash'});
        }
        else this.strike(clamp(d.x+180,337,540),d.kind==='beam'?-62:-33);
      }
      if(phone)d.x-=dt*d.speed;
      const dist=Math.abs(d.x-p.x);
      const dy=phone?Math.abs(this.at(d.x).y-18-(p.y-17)):0;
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
          if(d.close)this.perfectAt=this.t;
          this.chain(d.close?3:1); this.sound('dodge');
          this.pop(p.x,p.y-46,d.close?'PERFECT!':'DODGE!','#87ffff');
        }
        return false;
      }
      return true;
    });
  }
  step(dt,keys={}){
    if(this.end)return;
    if(this.freeze>0){this.freeze-=dt;return}
    this.t=Math.min(this.duration,this.t+dt);
    if(this.mount&&(this.mount.left-=dt)<=0){this.mount=null;this.extraJump=false}
    this.shake=Math.max(0,this.shake-30*dt);this.flash=Math.max(0,this.flash-dt);
    if(this.fever>0&&(this.fever-=dt)<=0)this.resetCombo();
    const speedFactor=({1:1,2:1.04,3:1.08,5:1.13,10:1.44})[this.mult];
    const input=Number(!!keys.right)-Number(!!keys.left);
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
    this.cruise+=(targetSpeed-this.cruise)*dt*(bull?13:7);
    this.updateLifts(dt);
    const previousScroll=this.scroll;
    this.move(dt,keys);
    if(this.end)return;
    for(const d of this.dangers)if(d.kind==='tax'||d.kind==='beam')d.x-=this.scroll-previousScroll;
    // Only the first passage of each candle affects the balance.
    const cursor=Math.floor((this.scroll+this.p.x)/TILE);
    while(this.market<cursor){
      const tile=this.tiles[++this.market];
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
    this.loot=this.loot.filter(o=>{
      const x=o.x-this.scroll;
      if(!input&&!keys.hold&&!keys.down&&this.stalled>0)return x>-24;
      if(o.launch&&this.t<o.launch+.32)return true;
      const magnet=this.mount?.ride==='carpet'&&['cash','coin'].includes(o.type);
      const dx=Math.abs(x-p.x),dy=Math.abs(o.y-p.y+18);
      if(o.type==='ride'&&dx<25&&dy<45){this.board(o.ride);return false}
      if((dx<19&&dy<25)||(magnet&&dx<90&&dy<122)){
        if(o.type==='heart'){this.healedAt=this.t;this.hp=Math.min(3,this.hp+1);this.sound('heal');this.pop(x,o.y,'+1 HP','#ff94ad')}
        else{
          this.addCash(o.type==='cash'?300000:100000);this.chain();this.sound('coin',this.combo);
          this.coinPulse=.15;
          // Merge consecutive pickups rather than stacking text over the next jump.
          let toast=this.fx.find(f=>f.pickup&&f.life>.18);
          if(!toast){this.pop(x,o.y,'');toast=this.fx.at(-1);toast.pickup=0}
          toast.pickup+=o.type==='cash'?30:10;
          toast.text='+'+toast.pickup+'만';toast.life=.64;
          toast.x=p.x-16;toast.y=p.y-50;toast.vx=-43;
        }
        this.burst(x,o.y,'#ffe643',8,70);return false;
      }
      return x>-24;
    });
    this.fx=this.fx.filter(f=>{
      f.x+=dt*f.vx; f.y+=dt*f.vy;
      if(!f.text)f.vy+=dt*410;
      return (f.life-=dt)>0;
    });
    if(this.t>=this.duration-1e-8){this.t=this.duration;this.finish('clear')}
  }
}
