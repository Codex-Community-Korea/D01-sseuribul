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
    this.resetMarket();
    this.tiles.length=8;this.revealed=7;this.loot=[];this.fill();
  }
  pickVillain(){
    if(!this.enemies.length)this.enemies=['pig','bear','reaper','falcon','dove'];
    return this.enemies.splice(Math.floor(this.r()*this.enemies.length),1)[0];
  }
  walkMove(i,prev){
    if(i<8)return 0;
    return this.marketMove(i,prev);
  }
  events(dt){
    if(this.t>=this.nextVillain&&!this.event&&!this.chase.active&&!this.dangers.length){
      const actor=this.pickVillain();
      if(actor==='dove')this.releaseDove();
      else this.villainAttack(actor);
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
    super.step(dt,keys);
    // Limit the capital exposed to compounding on very long runs.
    this.bank=Math.max(this.bank,this.total-5000000);
    // Discard old quotes without resetting the active terrain pattern.
    // Shift world coordinates together so live objects keep their screen positions.
    if(this.scroll>=384*TILE){
      const n=276,dx=n*TILE;
      this.tiles.splice(0,n);this.market-=n;this.revealed-=n;
      this.scroll-=dx;this.frontier-=dx;this.lastWall-=n;this.lastDrop-=n;this.arcEnd-=n;
      for(const d of this.dangers)if(d.world!=null)d.world-=dx;
      if(this.event?.stampX!=null)this.event.stampX-=dx;
      if(this.impact?.scroll!=null)this.impact.scroll-=dx;
      if(this.jumpRing)this.jumpRing.x-=dx;
      for(const q of this.loot)q.x-=dx;
      for(const q of this.lifts)q.i-=n;
    }
  }
}
