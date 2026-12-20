import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=['roster','run','chapter'].map(p=>readFileSync(new URL('../game/'+p+'.js',import.meta.url),'utf8')).join('\n');
const {ChapterRun,STEP,stageNews,EVENTS,quote,regimes}=vm.runInNewContext(src+';({ChapterRun,STEP,stageNews,EVENTS,quote,regimes})');
for(let s=0;s<3;s++)for(const n of stageNews(s))assert.ok(EVENTS[n.id],String(n.id));
const visitors=new Set();
const saves=[],modes=new Set(),rides=new Set(),villains=new Set();
const r=new ChapterRun(null,()=>{},s=>saves.push(s));
let lastSpeed=0,hits=0,rideSeconds=0,bossWalls=0,lastBoard=-100;
const patterns=new Set();
let segment,checked=0;
function checkPhase(){
  if(!segment||!segment.dir||segment.end-segment.at<3)return;
  assert.ok((segment.close-segment.open)*segment.dir>0,JSON.stringify(segment));
  checked++;
}
const pilot=r=>{
  const p=r.p;
  const shots=r.dangers.filter(d=>d.kind==='shot');
  const eta=d=>d.speed?(p.x-d.x)*d.dir/d.speed:d.delay-d.age+d.travel;
  const urgent=shots.find(d=>eta(d)>-.11&&eta(d)<.31);
  const low=shots.find(d=>!d.high&&eta(d)>0&&eta(d)<.24);
  const tile=r.at(p.x+27);
  const wall=tile.y<p.y-8||p.blocked||tile.wired>r.t||tile.cracked>r.t;
  const target=r.dangers.some(d=>d.lock!=null&&d.delay-d.age<.24&&d.delay>d.age);
  const eye=r.dangers.some(d=>d.kind==='eye'&&d.delay-d.age>0&&d.delay-d.age<.22);
  const trap=r.dangers.some(d=>d.kind==='plant'&&d.landed&&d.x>p.x&&d.x-p.x<r.cruise*.24);
  if(p.ground&&(wall||low||eye||trap||target))r.jump();
  else if(!p.ground&&p.air&&p.vy>-45&&(wall||low||shots.some(d=>d.echo&&eta(d)>.08&&eta(d)<.4)))r.jump();
  return {right:true,hold:true,down:!!urgent?.slide};
};
for(let k=0;k<112000&&!r.end;k++){
  const price=quote(r.tiles[r.market].y);
  if(!segment||segment.at!==r.phaseAt||segment.stage!==r.stage){
    checkPhase();
    segment={stage:r.stage,at:r.phaseAt,open:price,phase:r.phase,dir:regimes[r.phase].dir};
    assert.equal(r.song,segment.dir>0?'up':segment.dir<0?'down':'neutral');
  }
  segment.end=r.t;segment.close=price;
  const keys=pilot(r);
  const hp=r.hp;
  r.step(STEP,keys);
  if(r.hp<hp){console.log('hit',r.t.toFixed(3),r.dangers.map(d=>d.object),r.lastHit);hits++}
  modes.add(r.stage);
  const tile=r.at(r.p.x);
  if(tile.profile)patterns.add(tile.profile);
  if(r.stage===3&&tile.move>8&&!tile.counted){tile.counted=true;bossWalls++}
  if(r.mount){
    rideSeconds+=STEP;
    if(r.mount.started!==lastBoard){
      assert.ok(r.t-lastBoard>=38);
      lastBoard=r.mount.started;
    }
  }
  if(r.dove)visitors.add('dove');
  if(r.chase.active)assert.equal(r.chase.actor,r.stageActor);
  if(r.mount){rides.add(r.mount.ride);lastSpeed=Math.max(lastSpeed,r.cruise)}
  for(const d of r.dangers){
    if(d.boss)villains.add(d.boss);
    if(d.thrower==='falcon')visitors.add('falcon');
    else if(d.thrower)assert.equal(d.thrower,r.stageActor);
  }
  assert.ok(Number.isFinite(r.total)&&Number.isFinite(r.scroll)&&r.p.y<=r.at(r.p.x).y+.01);
  assert.ok(r.hp>=0&&r.hp<=3);
}
console.log('end',r.end,r.t,r.hp,r.perfect,r.total,r.counterNo,hits,lastSpeed,rides,villains);
assert.equal(r.end,'clear');
checkPhase();
assert.ok(checked>=40);
console.log('Directional phases lasting at least 3s',checked);
assert.ok(rideSeconds<90&&rideSeconds>10);
assert.ok(bossWalls>10);
assert.ok(patterns.size>=15);
console.log('Patterns, final walls, mounted seconds',patterns.size,bossWalls,rideSeconds.toFixed(1));
assert.equal(r.t,900);
assert.equal(r.counterNo,13);
assert.equal(modes.size,4);
assert.equal(villains.size,3);
assert.deepEqual(visitors,new Set(['dove','falcon']));
assert.equal(rides.size,4);
assert.ok(lastSpeed>300&&lastSpeed<=355);
assert.deepEqual(saves.map(s=>s?.stage??0),[1,2,3,0]);
for(const save of saves.slice(0,3)){
  const resumed=new ChapterRun(save,()=>{},()=>{});
  assert.equal(resumed.t,save.stage*240);assert.equal(resumed.total,save.total);
  assert.equal(resumed.hp,save.hp);
  for(let i=0;i<1200;i++)resumed.step(STEP,pilot(resumed));
  assert.ok(!resumed.end);
}
const noInput=new ChapterRun(null,()=>{},()=>{});
for(let i=0;i<120*240&&!noInput.end;i++)noInput.step(STEP);
assert.equal(noInput.end,'out');
console.log('Chapter: full run, checkpoints, boss waves, mounts and idle loss passed');
