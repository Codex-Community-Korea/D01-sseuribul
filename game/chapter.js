'use strict';
// Timestamps are on the play clock. A checkpoint starts with an identical flat runway.
const stages=[
  {name:'여의도 개장',boss:'폭락장의 곰',actor:'bear',tint:'#61edbc',ride:'bull',skill:'점프 · 2단 점프'},
  {name:'월가의 함정',boss:'돼지 은행장',actor:'pig',tint:'#ffce53',ride:'carpet',skill:'점프 · 슬라이딩'},
  {name:'동시 폭락',boss:'청산의 사신',actor:'reaper',tint:'#c6a2ff',ride:'rocket',skill:'2단 점프 · 급강하'},
  {name:'강제청산',boss:'강제청산',actor:'reaper',tint:'#ff647a',skill:'세 빌런 합체전'}
];
const CHAPTER_TIME=900;
const stageKey='maga.d01.mon.checkpoint.v1';
function getCheckpoint(){
  try{
    const s=JSON.parse(localStorage.getItem(stageKey));
    if([1,2,3].includes(s?.stage)&&[1,2,3].includes(s.hp)&&
       ['total','principal','peak','perfect'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0))return s;
  }catch{}
  return null;
}
function persistStage(s){
  try{if(s)localStorage.setItem(stageKey,JSON.stringify(s));else localStorage.removeItem(stageKey)}catch{}
}
function stageSeed(stage){
  let n=3109+stage;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
// Each entry is one impact beat. Warning and wind-up start before the beat.
const combos=[
  [[2,'bear','low'],[5,'bear','wave']],
  [[2,'pig','slide'],[4,'pig','wave'],[5,'pig','slide']],
  [[2,'reaper','low'],[3,'reaper','slide'],[5,'reaper','double']],
  [[2,'bear','wave'],[3,'pig','slide'],[6,'bear','low'],[7,'pig','slide']],
  [[2,'pig','slide'],[4,'pig','wave'],[5,'reaper','slide'],[8,'reaper','low']],
  [[2,'reaper','double'],[4,'bear','wave'],[6,'reaper','low'],[8,'bear','wave']],
  [[2,'bear','wave'],[4,'pig','slide'],[6,'reaper','double'],[7,'reaper','slide'],[8,'bear','low']]
];
const attacks={bear:'candle',pig:'bag',reaper:'skull'};
function stageBeats(stage){
  const list=[];
  function group(start,pattern,count,length){
    for(let j=0;j<count;j++){
      for(const [offset,actor,kind] of combos[pattern]){
        const at=start+j*length+offset;
        list.push({at,actor,kind});
        if(kind==='double')list.push({at:at+.34,actor,kind:'low',echo:true});
      }
    }
  }
  if(stage===3){
    group(12,3,3,12);group(48,4,3,12);group(84,5,3,12);group(120,6,4,12);
  }else{
    for(const t of [113,141,169])group(t,stage,1,8);
    group(180,stage,6,8);
  }
  return list;
}
const headlines=[
  ['kospi','steps','반도체는 잘 굽고 있습니다'],
  ['rates','관세는 제가 정합니다','dividend'],
  ['family','mars','call']
];
function stageNews(stage){
  if(stage===3)return [];
  const tags=[/이재명|이재용|슈카/,/트럼프|파월|저커버그/,/머스크|젠슨 황|리사 수/][stage];
  const reserved=[...headlines.flat(),'reunion','우린 깐부잖아'];
  const pool=Object.keys(EVENTS).filter(id=>tags.test(EVENTS[id].cast)&&!reserved.includes(id)&&id!=='자 여기서 중요한 건 딱 하나예요');
  const ids=headlines[stage];
  return [4,18,32,48,62,76,90,104,122,134,150,162,229].map((at,i)=>({
    at,id:({0:ids[0],3:ids[1],6:ids[2],12:['자 여기서 중요한 건 딱 하나예요','reunion','우린 깐부잖아'][stage]})[i]??pool.shift()
  }));
}
class ChapterRun extends Run{
  constructor(save=null,sound=()=>{},onSave=persistStage){
    super(stageSeed(0),sound);
    this.chapter=true;this.duration=CHAPTER_TIME;this.onSave=onSave;
    this.checkpoint=save;
    this.perfect=save?.perfect??0;
    if(save){
      this.total=save.total;this.hp=save.hp;this.principal=save.principal;this.peak=save.peak;
    }
    this.startStage(save?.stage??0);
  }
  startStage(stage){
    this.earnedDistance=this.paid=0;this.rideNo=0;this.stage=stage;this.stageActor=stages[stage].actor;this.t=stage*240;
    this.r=stageSeed(stage);this.shotCount=0;
    this.bank=Math.max(0,this.total-1000000);
    this.p.x=182;this.p.y=254;this.p.vy=0;this.p.vx=0;this.p.ground=this.p.air=true;
    this.p.safe=this.p.bounce=this.p.buffer=this.p.squash=0;this.p.blocked=false;
    this.scroll=0;this.frontier=182;this.stalled=0;this.cam=254-HORIZON;
    this.market=5;this.revealed=-1;this.tiles=[];this.lifts=[];this.loot=[];this.dangers=[];
    this.chase.active=false;this.chase.x=-36;this.chase.cooldown=0;this.chase.meleeAt=-10;
    this.mount=this.event=this.returnShot=this.jumpRing=null;this.extraJump=false;
    this.fx=[];this.regime=0;this.streak=0;this.resetCombo();
    this.nextBurst=0;this.lastAid=this.t-10;this.counterAt=-20;this.counterNo=0;this.lastHit=-1;
    this.stride=0;this.backAt=this.guardedAt=this.perfectAt=this.healedAt=-10;
    this.beats=stageBeats(stage);this.news=stageNews(stage);this.nextEvent=this.t+(this.news[0]?.at??180);
    this.cruise=this.stageSpeed();this.fill();
  }
  get local(){return this.t-this.stage*240}
  get fighting(){return this.stage===3||(this.local>=180&&this.local<228)}
  get subphase(){return this.stage<3?this.stage:this.local<48?3:this.local<84?4:this.local<120?5:6}
  get travelCity(){return this.stage<2?this.stage*18+2+this.local%15:36+this.local}
  get lookAhead(){return this.chapter?clamp(this.cruise*.86+18,172,365):super.lookAhead}
  stageSpeed(){
    const base=[182,191,201,205][this.stage];
    if(this.mount?.ride==='bull')return this.fever?355:305;
    return Math.min(285,base+(this.local>=48?5:0)+(this.mount?65:0)+(this.fever?34:0));
  }
  stageMove(i,prev){
    if(i<8)return [-42,16,31,-6,-5,6,5,7][i];
    // Keep an even landing zone for scripted shots. Between patterns the
    // quote traces small, walkable waves and a few clearly signalled ledges.
    const k=i%24,cycle=Math.floor(i/24);
    if(this.stage===3||this.local>174||this.beats[0]?.at-this.local<3)
      return clamp(prev-254,-7,7);
    if(this.event?.id==='steps'&&this.event.age<2&&i%4===0)return 16;
    const free=!this.dangers.length&&(!this.event||this.event.age>2.4);
    if(free&&this.local>7&&k===11)return this.stage===2&&cycle%2?65:32;
    if(free&&k===17)return -26;
    const phase=cycle%3;
    const level=254+Math.round(22*Math.sin(i*.31)+16*Math.sin(i*.125+phase));
    return clamp(prev-level,-8,7);
  }
  stageLoot(i,y){
    if(this.stage===3||i<10||this.local>=176&&this.local<228)return;
    const x=(i+.5)*TILE;
    if((i-16)%148===0&&i>=16){
      const ride=this.stage===1&&this.rideNo%2?'limo':stages[this.stage].ride;
      this.rideNo++;this.loot.push({x,y:y-23,type:'ride',ride});
    }else if(i%12<4||this.local>=228){
      const heal=this.hp<3&&this.t-this.lastAid>=38&&this.local<175;
      if(heal)this.lastAid=this.t;
      this.loot.push({x,y:y-23,type:heal?'heart':this.local>=228?'cash':'coin'});
    }
  }
  pursue(dt){
    if(!this.fighting&&this.local<176&&(this.beats[0]?.at??240)-this.local>2)super.pursue(dt);
    else {this.chase.active=false;this.chase.x=-36}
  }
  hit(kind){
    const hp=this.hp;
    super.hit(kind);
    if(this.hp<hp)this.lastHit=this.local;
  }
  dispatch(beat){
    const {actor,kind,at}=beat;
    const slide=kind==='slide';
    const object=slide?(actor==='pig'?'falseGold':'scythe'):kind==='wave'?'wave':attacks[actor];
    this.fire(object,true,null,slide);
    const d=this.dangers.at(-1);
    Object.assign(d,{boss:actor,travel:.62,delay:Math.max(.01,at-this.local-.62),
      slide,double:kind==='double',x:68,echo:beat.echo,melee:kind==='wave'||object==='scythe'});
    this.chase.active=false;this.chase.x=-36;
  }
  stageEvent(dt){
    const item=this.news[0];
    if(item&&this.local>=item.at){
      this.news.shift();this.beginEvent(item.id);
      this.event.caption=item.at===229?'배당 시간 · 잠시 후 체력 회복':
        item.id==='steps'?'황소 탑승 · 상승 계단 돌파':
        item.id==='mars'?'로켓 탑승 · 공중 점프 추가':
        this.event.pattern==='heart'?'긴급 지원 · 보너스 금화':
        this.stage>0&&this.shotCount%2?'높은 공격 · 지상 유지':'낮은 공격 · 점프로 회피';
      this.nextEvent=this.stage*240+(this.news[0]?.at??240);
      if(item.id==='mars')this.board('rocket');
      if(item.id==='steps')this.board('bull');
    }
    const e=this.event;
    if(!e)return;
    e.age+=dt;
    if(e.age>=.75&&!e.fired){
      e.fired=true;
      if(this.local<228&&e.pattern!=='heart'){
        const high=this.stage>0&&this.shotCount%2===1;
        this.fire(e.object,this.shotCount%2===1,e,high);
        this.dangers.at(-1).travel=.72;
      }
      if(e.kind==='cash'||e.kind==='bull'){
        for(let j=0;j<5;j++){
          const x=this.p.x+110+j*36;
          this.loot.push({x:this.scroll+x,y:this.at(x).y-24,type:'cash',launch:this.t+j*.035});
        }
      }
    }
    if(e.age>=e.duration){this.event=null;this.regime=0}
  }
  events(dt){
    this.stageEvent(dt);
    while(this.beats.length&&this.beats[0].at-this.local<=1.55)this.dispatch(this.beats.shift());
    super.events(dt);
    if(this.fighting){
      if(this.stage===3&&this.local>168&&this.local<173&&this.t>=this.nextBurst){
        this.burst(58+Math.random()*60,this.cam+120+Math.random()*92,this.nextBurst%1<.5?'#ffbd40':'#6bffeb',16,123);
        this.nextBurst=this.t+.29;
      }
      const final=this.stage===3, length=final?12:8, start=final?12:180;
      const next=start+this.counterNo*length;
      if(this.counterNo<(final?13:6)&&this.local>=next+length-.85){
        this.counterNo++;this.counterAt=this.t;
        const clean=this.lastHit<next;
        if(clean){this.perfect++;this.addCash(300000)}
        this.pop(this.p.x,this.p.y-60,clean?'반격! +30만':'반격!','#ffdc4f');
        this.burst(91,this.cam+180,'#ffdb4a',18,140);this.sound('smash');
      }
    }
  }
  step(dt,keys={}){
    if(this.end)return;
    super.step(dt,{...keys,right:!keys.left});
    if(!this.end&&this.stage<3&&this.local>=240-1e-8){
      this.hp=Math.min(3,this.hp+1);
      this.checkpoint={stage:this.stage+1,principal:this.principal,total:this.total,
        hp:this.hp,peak:this.peak,perfect:this.perfect};
      this.onSave(this.checkpoint);
      this.startStage(this.stage+1);this.sound('heal');
    }
    if(this.end==='clear')this.onSave(null);
  }
}
