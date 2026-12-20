import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Use the same JS realm so the long physics simulation can run at full speed.
const source=['roster','run','walk'].map(k=>readFileSync(new URL('../game/'+k+'.js',import.meta.url),'utf8')).join('\n');
const db=new Map();
const localStorage={getItem:key=>db.get(key),setItem:(key,v)=>db.set(key,v)};
const {RandomWalk,STEP,saveWalk,walkRecords,EVENTS,TILE}=new Function('localStorage',source+';return {RandomWalk,STEP,saveWalk,walkRecords,EVENTS,TILE}')(localStorage);
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const r=new RandomWalk(seed(51)),seen=new Set(),actors=new Set();
let prev=null,cycles=0,late=0,rideSeconds=0,lastBoard=-100;
const orders=[];
for(let i=0;i<120*1850;i++){
  // Isolate longevity from player skill. The death test below uses normal health.
  r.p.safe=1;
  const p=r.p,wall=p.blocked||r.at(p.x+27).y<p.y-8;
  if(wall&&(p.ground||p.air&&p.vy>-45))r.jump();
  r.step(STEP,{right:true,hold:true});
  if(r.mount){
    rideSeconds+=STEP;
    if(lastBoard!==r.mount.started){
      assert.ok(r.t-lastBoard>=38);
      lastBoard=r.mount.started;
    }
  }
  if(r.event&&prev!==r.event){
    seen.add(r.event.id);prev=r.event;
    if(r.t>900)late++;
  }
  if(r.dove&&orders.length<r.encounters)orders.push('dove');
  for(const d of r.dangers)if(d.thrower){
    assert.ok(!r.event);
    actors.add(d.thrower);
    if(orders.length<r.encounters)orders.push(d.thrower);
  }
  if(r.market<160&&cycles===0&&r.earnedDistance>384*TILE)cycles++;
  assert.equal(r.end,'');
  assert.equal(r.market,Math.floor((r.scroll+r.p.x)/TILE));
  assert.ok(r.tiles.length<420&&Number.isSafeInteger(r.total)&&r.total>=0);
}
assert.ok(rideSeconds<r.t*.16&&rideSeconds>0);
console.log('Random Walk mounted fraction', (rideSeconds/r.t).toFixed(3));
assert.ok(cycles>0,'expected recycled quotes');
assert.ok(r.t>1800&&late>20,'expected regular events past 30 minutes');
assert.equal(actors.size,4);
assert.equal(seen.size,Object.keys(EVENTS).length);
for(let i=0;i+4<orders.length;i+=5)assert.equal(new Set(orders.slice(i,i+5)).size,5);
const other=new RandomWalk(seed(90));
for(let j=0;j<7200&&!other.end;j++)other.step(STEP);
assert.equal(other.end,'out');
const end=other.t;other.step(STEP);assert.equal(other.t,end);
saveWalk({t:135,total:1800000},walkRecords());
saveWalk({t:42,total:2400000},walkRecords());
assert.equal(walkRecords().time,135);
assert.equal(walkRecords().assets,2400000);
assert.equal(db.size,1);
console.log('Random Walk passed',r.t,seen.size,'memes',actors.size,'villains',r.encounters,'waves, late events',late);
