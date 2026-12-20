'use strict';
// Random Walk has its own records. It never reads or writes the chapter checkpoint.
const walkKey='maga.d01.walk.v1';
const walkLevel=t=>1+Math.min(7,Math.floor(t/60));
const rankOrder=(a,b)=>b.time-a.time||b.assets-a.assets;
function rankName(value){
  if(typeof value!=='string')return '개미';
  return Array.from(value.normalize('NFC').replace(/[\p{C}]/gu,'').trim()).slice(0,8).join('')||'개미';
}
function storeWalk(records){
  try{localStorage.setItem(walkKey,JSON.stringify(records))}catch{}
}
function walkRecords(){
  const valid=v=>Number.isFinite(v?.time)&&v.time>=0&&Number.isSafeInteger(v.assets)&&v.assets>=0;
  try{
    const v=JSON.parse(localStorage.getItem(walkKey));
    // Prior versions stored two independent maxima, never combine them into a run.
    if(valid(v)){
      const rows=Array.isArray(v.rows)?v.rows.filter(valid).map(({time,assets,nickname})=>({time,assets,nickname:rankName(nickname)})):[];
      return {time:v.time,assets:v.assets,nickname:rankName(v.nickname),rows:rows.sort(rankOrder).slice(0,10)};
    }
  }catch{}
  return {time:0,assets:0,rows:[]};
}
function saveWalk(r,prev){
  const nickname=rankName(prev.nickname);
  const entry={time:Math.floor(r.t*100)/100,assets:r.total,nickname};
  const rows=[...prev.rows,entry].sort(rankOrder).slice(0,10);
  r.rank=rows.indexOf(entry)+1;
  const next={time:Math.max(prev.time,r.t),assets:Math.max(prev.assets,r.total),rows,nickname};
  storeWalk(next);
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
  get level(){return walkLevel(this.t)}
  prepareNews(e){
    super.prepareNews(e);
    // Snapshot the difficulty before telegraphing. Never change a volley mid-air.
    const lv=Math.min(5,this.level);
    if(e.skill==='laser'){
      e.double=lv>=2;
      e.volleys=lv>=4?3:2;
      e.duration=4.65+(e.volleys-2)*2.06;
    }
    if(e.skill==='salvo'){
      e.rockets=e.id==='toys'?3:3+Math.floor(lv/2);
      e.duration=5.25+(e.rockets-3)*1.31;
    }
    if(e.skill==='hammer'){
      e.bounces=Math.floor((lv-1)/2);
      e.duration=Math.max(e.duration,2.3+e.bounces*1.05);
    }
  }
  pickVillain(){
    if(!this.enemies.length)this.enemies=['pig','bear','reaper','falcon','dove'];
    return this.enemies.splice(Math.floor(this.r()*this.enemies.length),1)[0];
  }
  walkMove(i,prev){
    if(i<8)return 0;
    return this.marketMove(i,prev);
  }
  villainAttack(actor){
    const first=this.dangers.length;
    super.villainAttack(actor);
    const shot=this.dangers[first],lv=this.level;
    // Keep dives and planted traps separate. Telegraph each change of height.
    if(lv<3||shot.mode==='dive'||shot.mode==='plant')return;
    if(lv===3&&!shot.double)return;
    const count=lv===8||(lv>=6&&shot.double)?3:2;
    const gap=1.08-(lv-3)*.04;
    shot.double=true;
    for(let j=1;j<count;j++){
      const high=j%2?!shot.high:shot.high;
      this.dangers[first+j]={...shot,high,slide:high,echo:true,
        delay:shot.delay+j*gap,warningAt:j*gap};
    }
  }
  events(dt){
    // Reserve the stage for the coin toss without cancelling a live attack.
    const until=this.nextBlessing-this.t;
    if(until<=6)this.nextEvent=Math.max(this.nextEvent,this.nextBlessing+4.5);
    if(until<=4)this.nextVillain=Math.max(this.nextVillain,this.nextBlessing+4.5);
    const pressure=(this.level-1)/7;
    if(this.t>=this.nextVillain&&!this.event&&!this.dangers.length&&!this.gift){
      this.pendingVillain??=this.pickVillain();
    }
    if(this.pendingVillain&&this.t>=this.nextVillain&&(this.chase.x<=-36&&!this.chase.active||this.pendingVillain===this.chase.actor)){
      const actor=this.pendingVillain;
      this.pendingVillain=null;
      if(actor==='dove')this.releaseDove();
      else this.villainAttack(actor);
      this.encounters++;
      this.nextVillain=Infinity;
      const last=this.dangers.at(-1);
      const clear=last?.kind==='plant'?4.1:last?last.delay+last.travel+.55:2.65;
      const interval=6-Math.min(this.t,420)*.006-.9*pressure+this.r()*(3-2*pressure);
      this.nextEvent=this.t+Math.max(clear,interval);
    }
    const active=this.event;
    super.events(dt);
    if(active&&!this.event){
      this.nextShot=Infinity;
      this.nextEvent=Infinity;
      this.nextVillain=this.t+3.2-Math.min(this.t,420)*.004-.65*pressure+this.r()*(2-1.3*pressure);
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
      for(const d of this.dangers){
        if(d.world!=null)d.world-=dx;
        if(d.targetX!=null)d.targetX-=dx;
      }
      if(this.event?.liftX!=null)this.event.liftX-=dx;
      if(this.gift?.coin?.world!=null)this.gift.coin.world-=dx;
      for(const d of this.passedShots)if(d.landed)d.world-=dx;
      if(this.event?.stampX!=null)this.event.stampX-=dx;
      if(this.event?.firstCut!=null)this.event.firstCut-=dx;
      if(this.impact?.scroll!=null)this.impact.scroll-=dx;
      if(this.jumpRing)this.jumpRing.x-=dx;
      for(const q of this.loot)q.x-=dx;
      for(const q of this.lifts)q.i-=n;
    }
  }
}
