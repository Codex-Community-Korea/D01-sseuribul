import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Use the same JS realm so the long physics simulation can run at full speed.
const source=['roster','run','walk'].map(k=>readFileSync(new URL('../game/'+k+'.js',import.meta.url),'utf8')).join('\n');
const db=new Map();
const localStorage={getItem:key=>db.get(key),setItem:(key,v)=>db.set(key,v)};
const {RandomWalk,STEP,saveWalk,walkRecords,EVENTS,TILE,regimes}=new Function('localStorage',source+';return {RandomWalk,STEP,saveWalk,walkRecords,EVENTS,TILE,regimes}')(localStorage);
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const r=new RandomWalk(seed(51)),seen=new Set(),actors=new Set();
let prev=null,cycles=0,late=0,rideSeconds=0,lastBoard=-100;
const orders=[];
const tosses=[];
const hats=Object.values(EVENTS).filter(e=>e.cast==='studio').map(e=>e.hat);
assert.equal(hats.length,5);
assert.ok(hats.every(Boolean)&&new Set(hats).size===5);
for(const [seconds,count] of [[0,1],[120,1],[180,2],[420,3]]){
  const warnings=[];
  const test=new RandomWalk(seed(1),s=>{if(s.endsWith('Cue'))warnings.push(s)});
  test.t=seconds;test.nextEvent=test.nextVillain=test.nextBlessing=Infinity;
  test.villainAttack('pig');
  assert.equal(test.dangers.length,count);
  assert.equal(test.level,Math.floor(seconds/60)+1);
  for(const shot of test.dangers){
    assert.ok(shot.delay-(shot.warningAt??0)>.8);
    assert.ok(shot.travel>=.6);
  }
  for(let j=0;j<250;j++){test.p.safe=1;test.step(STEP)}
  assert.deepEqual(warnings,['duckCue','jumpCue','duckCue'].slice(0,count));
}
let trend,checked=0;
for(let i=0;i<120*1850;i++){
  // Isolate longevity from player skill. The death test below uses normal health.
  r.p.safe=1;
  if(!trend||trend.at!==r.phaseAt){
    if(trend?.dir&&r.t-trend.at>=3){
      assert.ok((trend.open-trend.close)*trend.dir>0,JSON.stringify(trend));
      checked++;
    }
    trend={at:r.phaseAt,open:r.entryY,dir:regimes[r.phase].dir};
  }
  trend.close=r.tiles[r.market].y;
  assert.ok(r.p.y-r.cam>=105&&r.p.y-r.cam<=272);
  const p=r.p,wall=p.blocked||r.at(p.x+27).y<p.y-8;
  if(wall&&(p.ground||p.air&&p.vy>-45))r.jump();
  r.step(STEP,{right:true,hold:true});
  if(r.gift){
    assert.ok(!r.event&&!r.mount&&!r.dangers.length&&!r.dove);
    if(r.gift.age===STEP)tosses.push(r.t);
  }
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
assert.ok(checked>=100);
assert.ok(tosses.length>=6&&tosses[0]>=178&&tosses[0]<=185);
for(let i=1;i<tosses.length;i++){
  const gap=tosses[i]-tosses[i-1];
  assert.ok(gap>=240&&gap<=304);
}
console.log('Random Walk Codex offers (seconds)',tosses.map(Math.round));
console.log('Random Walk directional phases',checked);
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
assert.deepEqual(walkRecords().rows,[{time:135,assets:1800000,nickname:'개미'},{time:42,assets:2400000,nickname:'개미'}]);
const tie={t:135,total:1900000};
saveWalk(tie,{...walkRecords(),nickname:'  반등왕  '});assert.equal(tie.rank,1);
assert.equal(walkRecords().rows[0].nickname,'반등왕');
for(let i=0;i<12;i++)saveWalk({t:10+i,total:1500000},walkRecords());
assert.equal(walkRecords().rows.length,10);
assert.equal(walkRecords().rows.at(-1).time,15);
const key=[...db.keys()][0];
db.set(key,JSON.stringify({time:100,assets:5000000}));
assert.deepEqual(walkRecords(),{time:100,assets:5000000,nickname:'개미',rows:[]});
db.set(key,'invalid');assert.equal(walkRecords().rows.length,0);
console.log('Random Walk passed',r.t,seen.size,'memes',actors.size,'villains',r.encounters,'waves, late events',late);
