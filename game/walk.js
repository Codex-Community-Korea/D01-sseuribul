'use strict';
// Random Walk has its own records. It never reads or writes the chapter checkpoint.
const walkKey='maga.d01.walk.v1';
function walkRecords(){
  try{
    const v=JSON.parse(localStorage.getItem(walkKey));
    if(Number.isFinite(v?.time)&&v.time>=0&&Number.isSafeInteger(v.assets)&&v.assets>=0)return v;
  }catch{}
  return {time:0,assets:0};
}
function saveWalk(r,prev){
  const next={time:Math.max(prev.time,r.t),assets:Math.max(prev.assets,r.total)};
  try{localStorage.setItem(walkKey,JSON.stringify(next))}catch{}
  return next;
}
class RandomWalk extends Run{
  constructor(random=Math.random,sound=()=>{}){
    super(random,sound);
    this.walk=true;
    this.duration=Infinity;
    this.encounters=0;
    this.nextShot=Infinity;
    this.nextEvent=4+this.r()*1.5;
    this.nextVillain=Infinity;
    this.first=false; // draw from the entire meme roster from the first event
    this.enemies=[];
    this.bank=0;
    this.lastWall=6;
  }
  pickVillain(){
    if(!this.enemies.length)this.enemies=['pig','bear','reaper'];
    return this.enemies.splice(Math.floor(this.r()*this.enemies.length),1)[0];
  }
  walkMove(i,prev){
    // Keep a clear runway leading up to both kinds of encounter.
    const until=Math.min(this.nextEvent,this.nextVillain)-this.t;
    if(this.event||this.dangers.length||until<2.5)return clamp(prev-254,-6,6);
    if(i-this.lastWall>8&&this.r()<.13&&prev>228){
      this.lastWall=i;
      return this.t>60&&this.r()<.23?61:31;
    }
    return clamp(prev-254+Math.floor(this.r()*59)-29,-18,7);
  }
  events(dt){
    if(this.t>=this.nextVillain&&!this.event&&!this.chase.active&&!this.dangers.length){
      const actor=this.pickVillain();
      const slide=actor==='pig'||actor==='reaper'&&this.r()<.45;
      const item=actor==='pig'?'falseGold':actor==='bear'?(this.r()<.5?'wave':'candle'):slide?'scythe':'skull';
      this.fire(item,true,null,slide);
      const shot=this.dangers.at(-1);
      Object.assign(shot,{thrower:actor,slide,travel:Math.max(.56,.76-this.t*.0005),x:60});
      this.encounters++;
      this.nextVillain=Infinity;
      this.nextEvent=this.t+Math.max(3.8,6-this.t*.006)+this.r()*3;
    }
    const active=this.event;
    super.events(dt);
    if(active&&!this.event){
      this.nextShot=Infinity;
      this.nextEvent=Infinity;
      this.nextVillain=this.t+Math.max(1.6,3.2-this.t*.004)+this.r()*2;
    }
  }
  step(dt,keys={}){
    if(this.end)return;
    super.step(dt,{...keys,right:true,left:false});
    // Limit the capital exposed to compounding on very long runs.
    this.bank=Math.max(this.bank,this.total-5000000);
    // Discard old quotes in whole periods of the 92-tile pickup cycle.
    // Shift world coordinates together so live objects keep their screen positions.
    if(this.scroll>=384*TILE){
      const n=276,dx=n*TILE;
      this.tiles.splice(0,n);this.market-=n;this.revealed-=n;
      this.scroll-=dx;this.frontier-=dx;this.lastWall-=n;
      if(this.jumpRing)this.jumpRing.x-=dx;
      for(const q of this.loot)q.x-=dx;
      for(const q of this.lifts)q.i-=n;
    }
  }
}
