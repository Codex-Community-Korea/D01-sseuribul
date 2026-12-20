import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const files=['roster','run','chapter','walk'].map(k=>readFileSync(new URL('../game/'+k+'.js',import.meta.url),'utf8'));
const {RandomWalk,ChapterRun,EVENTS,STEP,stageNews,TILE}=new Function(files.join('\n')+';return {RandomWalk,ChapterRun,EVENTS,STEP,stageNews,TILE}')();
for(const spec of Object.values(EVENTS)){
  const path=new URL('../'+spec.portrait,import.meta.url);
  assert.ok(existsSync(path),spec.portrait);
  const strip=readFileSync(path);
  assert.equal(strip.readUInt16LE(6),8*strip.readUInt16LE(8),spec.portrait);
  assert.ok(spec.origin.length===2&&spec.origin.every(v=>v>0&&v<100),spec.title);
}
assert.ok(stageNews(2).some(e=>e.id==='launch'));
const make=()=>{
  const run=new RandomWalk(()=>.45);
  run.nextEvent=Infinity;run.loot=[];
  return run;
};
const frames=(r,n,keys={})=>{
  for(let i=0;i<n;i++){
    r.step(STEP,keys);
    const y=r.p.y-r.cam;
    assert.ok(y>=105&&y<=272&&Number.isFinite(r.total));
  }
};
for(const [id,event] of Object.entries(EVENTS))assert.equal(event.id,id,'preview GIF cache key');
// Pursuit uses actual movement, independent of the frontier used for payouts.
{
  const r=make(),steps=[];
  r.sound=name=>{if(name==='footfall')steps.push(r.t)};
  frames(r,235);
  const h=r.chase;
  assert.ok(h.active&&h.x>0&&steps.length);
  r.frontier+=500;
  const x=h.x;
  frames(r,8,{right:true});
  assert.ok(!h.active&&h.x<x&&h.x>-36&&r.stalled>0);
  frames(r,85,{right:true});
  assert.equal(h.x,-36);
}
{
  const r=make(),h=r.chase;
  r.hit('shot','reaper');
  frames(r,52);
  assert.equal(h.actor,'reaper');
  const gap=r.p.x-h.x;
  assert.ok(h.active&&gap<100&&gap>60);
  frames(r,126);
  assert.equal(r.hp,2);
  assert.ok(r.p.x-h.x<=33&&h.meleeAt<0);
  frames(r,5);
  r.hit('trap','reaper');
  frames(r,50);
  assert.ok(r.hp===1&&h.pressure===1&&h.meleeAt<0);
  r.board('bull');
  const x=h.x;
  frames(r,10);
  assert.ok(!h.active&&h.x<x-40);
  frames(r,180);
  assert.equal(h.x,-36);
}
{
  const r=make(),h=r.chase;
  frames(r,242);
  const actor=h.actor;
  r.villainAttack(actor);
  frames(r,75);
  assert.ok(h.active&&h.actor===actor&&h.throwAt>r.t&&h.throwAt-r.t<.4);
  frames(r,30);
  assert.ok(h.throwAt<r.t&&h.meleeAt<0&&r.hp===3);
  frames(r,32);
  const x=h.x;
  r.perfectDodge();
  frames(r,12);
  assert.ok(!h.active&&h.x<x-30);
}
{
  const r=new ChapterRun(null,()=>{},()=>{});
  r.t=179.95;r.news=[];r.throws=[];r.nextBlessing=Infinity;
  r.beats=r.beats.filter(b=>b.at>=180);
  r.hit('shot');
  frames(r,12);
  assert.ok(r.fighting&&!r.chase.active&&r.chase.x===-36);
}
console.log('Pursuit, shared thrower, recovery, ride, perfect dodge and boss handoff passed');
// A positive headline cannot be the source of a damaging object.
for(const spec of Object.values(EVENTS)){
  const r=make(),cues=[];r.pursue=()=>{};r.sound=s=>cues.push(s);r.beginEvent(spec.id);
  const e=r.event;
  assert.equal(cues[0],e.kind==='phone'||e.ring?'ring':e.good?'boost':'alert',spec.title);
  if(e.skill==='turn'){
    frames(r,105);assert.ok(r.impact.up);assert.equal(r.phase,'rise');
    frames(r,220);assert.equal(r.impact.shape,'reversal');assert.equal(r.phase,'fall');
  }
  if(e.skill==='dip'){
    frames(r,100);assert.equal(r.phase,'fall');assert.ok(!r.loot.some(o=>o.launch));
  }
  if(e.good){
    for(let i=0;i<Math.ceil(e.duration/STEP);i++){
      r.step(STEP,{});
      assert.ok(!r.dangers.some(d=>d.source===e),spec.title);
    }
    if(e.prize)assert.equal(r.loot.filter(o=>o.prize===e.prize&&o.type==='cash').length,5);
    if(e.skill==='friends')assert.equal(cues.filter(s=>s==='clink').length,4);
  }
  if(e.cast==='rates'&&e.trend<0){
    assert.equal(e.good,false);frames(r,95);
    assert.equal(r.phase,'fall');assert.equal(r.impact.up,false);
    assert.ok(!r.loot.some(o=>o.launch));
  }
}
const dove=make();dove.releaseDove();dove.pursue=()=>{};
frames(dove,310);
assert.ok(!dove.dove&&!dove.dangers.length);
const gifts=dove.loot.filter(o=>o.fallAt!=null);
assert.equal(gifts.length,5);assert.equal(gifts.filter(o=>o.type==='cash').length,1);
assert.equal(dove.total,1000000);
const friends=make();friends.beginEvent('우린 깐부잖아');friends.pursue=()=>{};
frames(friends,340);
assert.equal(friends.phase,'rally');assert.equal(friends.loot.filter(o=>o.fallAt!=null).length,16);
assert.ok(friends.magnetUntil>friends.t&&friends.shieldUntil>friends.t);
const collect=make();
collect.loot.push({x:collect.p.x,y:collect.p.y-18,type:'coin'});
frames(collect,1,{down:true});
assert.equal(collect.pull.length,1);
assert.equal(collect.total,1100000);
frames(collect,31);
assert.equal(collect.pull.length,0);assert.equal(collect.total,1100000);
for(const r of [make(),new ChapterRun(null,()=>{},()=>{})]){
  if(r.chapter){r.news=[];r.nextEvent=Infinity}
  r.beginEvent('launch');
  frames(r,51);
  const first=r.dangers[0];assert.equal(first.object,'rocket');assert.equal(first.high,false);
  frames(r,168);
  assert.ok(r.dangers.some(d=>d.object==='rocket'&&d.slide));
  frames(r,161);assert.ok(r.dangers.some(d=>d.kind==='drop'));
}
const tax=make();
tax.beginEvent('관세는 제가 정합니다');
frames(tax,196,{right:true});
assert.equal(tax.phase,'crash');assert.equal(tax.impact.shape,'fracture');
assert.ok(tax.phaseUntil-tax.t>5);
tax.fill(tax.market+13);
const hit=Math.floor((tax.impact.scroll+tax.impact.x)/TILE);
const target=i=>tax.tiles[i].targetY??tax.tiles[i].y;
assert.ok(target(hit+5)-target(hit-1)>=95);
assert.ok(Math.abs(target(hit+6)-target(hit+5))<=52);assert.equal(tax.song,'down');
frames(tax,750,{right:true});
assert.equal(tax.phase,'rebound');assert.equal(tax.song,'up');
for(const jump of [false,true]){
  const beam=make(),sounds=[];beam.sound=s=>sounds.push(s);
  beam.beginEvent('차트가 왜 제 멘탈을 따라가죠');
  // Stand on the same floor without a pursuer or ride. Only jumping should evade the beams.
  beam.pursue=()=>{};
  for(let i=0;i<550;i++){
    if(jump&&beam.dangers.some(d=>d.kind==='eye'&&Math.abs(d.delay-d.age-.21)<STEP/2))beam.jump();
    beam.step(STEP,{hold:true});
  }
  assert.deepEqual(sounds.filter(s=>s.startsWith('laser')),['laserWarn','laserFire','laserWarn','laserFire']);
  assert.equal(beam.hp,jump?3:1);
}
for(const spec of Object.values(EVENTS).filter(e=>e.liftIcon)){
  const r=make();r.beginEvent(spec.id);
  frames(r,36,{right:true});
  const x=r.event.liftX;
  frames(r,30,{left:true});
  assert.equal(r.impact.x+r.impact.scroll,x,spec.title);
}
const hammer=make();hammer.beginEvent('오함마 들기');
frames(hammer,210,{right:true});assert.equal(hammer.phase,'crash');assert.ok(hammer.impact.broken);
for(const moving of [true,false]){
  const stamp=make();stamp.beginEvent(Object.keys(EVENTS)[17]);
  frames(stamp,160,{right:moving});
  const x=stamp.event.stampX;
  const y=stamp.at(x-stamp.scroll).y;
  frames(stamp,25,{right:moving});
  assert.equal(stamp.impact.x+stamp.impact.scroll,x);
  assert.equal(stamp.impact.y,y);
}
const wire=make();wire.beginEvent('예의가 없어. 매도 버튼 당장 뽑아');
frames(wire,120);assert.equal(wire.dangers[0].object,'earbuds');
for(const [id,shape] of [['call','crater'],['예의가 없어. 매도 버튼 당장 뽑아','wire']]){
  for(const moving of [true,false])for(const mounted of [true,false]){
    const r=make();r.pursue=()=>{};r.beginEvent(id);
    if(mounted)r.board('bull');
    frames(r,130,{right:moving});
    const shot=r.dangers[0];assert.equal(shot.speed,0);
    assert.notEqual(r.impact?.shape,shape);
    frames(r,30,{right:moving});
    assert.ok(shot.speed>0&&shot.x>r.p.x);
    assert.equal(r.impact.shape,shape);
    assert.equal(r.impact.x+r.impact.scroll,shot.world);
    assert.equal(r.impact.y,shot.landY);
    if(!mounted)r.jump();
    frames(r,135,{hold:true});
    if(mounted){
      assert.ok(r.event.replyAt>0);assert.equal(r.impact.shape,shape);
      assert.equal(r.breaks,1);
    }else{
      assert.equal(r.impact.shape,shape);
      assert.ok(Number.isFinite(r.impact.contactX));
    }
  }
}
for(const actor of ['bear','pig','reaper']){
  const r=make(),modes=new Set();
  for(let j=0;j<4;j++){r.dangers=[];r.villainAttack(actor);modes.add(r.dangers[0].mode)}
  assert.equal(modes.size,4);
}
for(const [id,shape] of [['steps','stairs'],['mars','launch'],['family','chips'],['cut','cut'],['flipOrder','feint'],['데이터를 더 보겠습니다','rates']]){
  const r=make();
  const before=r.tiles.map(b=>b.y);
  r.beginEvent(id);
  frames(r,105);
  assert.equal(r.impact.shape,shape);
  assert.equal(r.mount,null);
  assert.ok(before.some((y,i)=>r.tiles[i].y!==y));
  assert.equal(r.tiles[r.market].y,before[r.market]);
}
// Test one isolated event at each difficulty with no chaser or mount.
for(let level=1;level<=5;level++){
  function atLevel(id){
    const r=make();r.t=(level-1)*60;r.phaseUntil=Infinity;r.pursue=()=>{};
    r.beginEvent(id);assert.equal(r.level,level);
    return r;
  }
  const beam=atLevel('차트가 왜 제 멘탈을 따라가죠');
  let shots=0;
  beam.sound=s=>{if(s==='laserFire')shots++};
  for(let i=0;i<840;i++){
    const eye=beam.dangers.find(d=>d.kind==='eye');
    if(eye){
      assert.equal(eye.double,level>=2);
      if(Math.abs(eye.delay-eye.age-.21)<STEP/2)beam.jump();
    }
    beam.step(STEP,{hold:true});
  }
  assert.equal(shots,level>=4?3:2);assert.equal(beam.hp,3);
  const volley=atLevel('launch'),missiles=new Set();
  for(let i=0;i<1000;i++){
    volley.p.safe=1;volley.step(STEP,{});
    for(const d of volley.dangers)if(d.object==='rocket'||d.kind==='drop')missiles.add(d);
  }
  assert.equal(missiles.size,3+Math.floor(level/2));
  assert.equal(atLevel('toys').event.rockets,3);
  assert.equal(volley.phase,'crash');
  const bounce=atLevel('오함마 들기');
  let hits=0;
  bounce.sound=s=>{if(s==='crack')hits++};
  frames(bounce,510);
  assert.equal(hits,1+Math.floor((level-1)/2));
}
const bird=make();
bird.villainAttack('falcon');
assert.ok(bird.dangers.some(d=>d.mode==='dive'&&d.object==='talon'));
frames(bird,180);
assert.equal(bird.hp,2);
const wall=make();frames(wall,180,{right:true});
assert.ok(wall.p.blocked);
for(const run of [new RandomWalk(()=>.45),new ChapterRun(null,()=>{},()=>{})]){
  for(let i=0;i<60/STEP&&!run.end;i++)run.step(STEP,{right:true});
  assert.equal(run.hp,0,'Holding right alone should not clear the opening minute');
}
const food=make();food.hp=1;food.beginEvent('naeng');frames(food,72);
assert.equal(food.hp,2);
const flip=make();flip.beginEvent('flipOrder');frames(flip,90);
assert.equal(flip.phase,'rise');frames(flip,210);assert.equal(flip.phase,'fall');
const cut=make();cut.beginEvent('cut');frames(cut,90);
assert.ok(cut.event.good&&cut.impact.up);
const firstCut=cut.impact;
frames(cut,210);
assert.equal(cut.phase,'rise');
assert.ok(cut.impact.up&&cut.impact.t>firstCut.t&&cut.impact.x>firstCut.x);
for(const hp of [1,2,3]){
  const ice=make();ice.hp=hp;ice.beginEvent('ice');frames(ice,100);
  assert.equal(ice.hp,hp);
  const cone=ice.loot.find(o=>o.type==='iceCream');
  assert.ok(cone&&!ice.loot.some(o=>o.type==='heart'));
  frames(ice,76,{right:true});
  assert.equal(ice.hp,Math.min(hp+1,3));
  assert.ok(!ice.loot.includes(cone));
}
for(const action of ['hit','jump','ride']){
  const r=make();r.pursue=()=>{};r.beginEvent('myRocket');
  frames(r,100);
  const shot=r.dangers.find(d=>d.turnback);
  assert.ok(shot&&shot.object==='rocket'&&!shot.speed);
  frames(r,125);
  assert.ok(shot.speed>0&&shot.x<405);
  if(action==='jump')r.jump();
  if(action==='ride')r.board('bull');
  frames(r,52,{hold:true});
  assert.equal(r.hp,action==='hit'?2:3);
  if(action==='jump')assert.ok(r.event.rewarded);
  if(action==='ride')assert.equal(r.returnShot?.object,'rocket');
}
// A dodged trap stays on its landing candle until the viewport passes it.
{
  const r=make();r.pursue=()=>{};r.villainAttack('bear');frames(r,165);
  const d=r.dangers[0];assert.ok(d.landed);
  r.scroll=d.world-r.p.x+51;r.fill();r.p.y=r.at(r.p.x).y;r.cam=r.p.y-224;
  frames(r,1);
  const trap=r.passedShots[0];
  assert.ok(trap.landed&&trap.actor==='bear'&&!r.dangers.length);
  const combo=r.combo;
  frames(r,6,{right:true});
  assert.equal(trap.x+r.scroll,d.world);assert.equal(r.combo,combo);
  r.scroll=d.world+60;frames(r,1);assert.equal(r.passedShots.length,0);
}
for(const jump of [true,false]){
  const r=make(),sounds=[];r.pursue=()=>{};r.sound=s=>sounds.push(s);
  r.beginEvent(Object.values(EVENTS).find(e=>e.skill==='rush').id);
  frames(r,221);assert.equal(r.dangers[0].object,'sedan');
  if(jump)r.jump();
  frames(r,100,{hold:jump});
  assert.ok(sounds.includes('motor'));assert.equal(sounds.includes('wreck'),!jump);
  assert.equal(r.hp,jump?3:2);
  if(jump)assert.ok(r.event.rewarded);
  else assert.equal(r.phase,'fall');
}
// Hit feedback must not stall either directional input or queued presses.
{
  const r=make(),p=r.p;
  r.hit('shot');assert.ok(r.shake&&r.freeze&&r.fx.length);
  r.steer('right');r.jump();r.jump();
  frames(r,1);
  assert.ok(p.vx>0&&p.vy<-350&&p.air);
  r.steer('left');frames(r,1,{left:true,right:true});
  assert.ok(p.vx<0&&!p.air&&r.jumpRing&&r.freeze>0);
}
for(const high of [true,false]){
  for(const avoid of [true,false]){
    const r=make();r.pursue=()=>{};
    r.fire('bag',true,null,high);
    const d=r.dangers[0];
    frames(r,105);
    const {lane,speed}=d;
    assert.ok(Number.isFinite(lane)&&speed>0);
    r.cam+=48;r.events(STEP);r.cam-=48;
    assert.equal(d.lane,lane);assert.equal(d.speed,speed);
    frames(r,53);
    if(avoid&&!high)r.jump();
    frames(r,50,{hold:true,down:avoid&&high});
    assert.equal(r.hp,avoid?3:2);
  }
}
// A late-game penalty can exceed all capital exposed to the next candle.
for(const r of [make(),new ChapterRun()]){
  r.total=100000000;r.bank=95000000;
  for(const [kind,rate] of [['beam',.85],['collapse',.94],['tax',.91]]){
    const before=r.total,bank=r.bank;
    r.p.safe=0;r.hit(kind);
    assert.equal(r.total,Math.round(before*rate));
    assert.equal(r.bank,Math.round(bank*rate));
    assert.ok(r.bank>=0&&r.bank<r.total);
  }
}
// The special coin is optional, even with a magnet. A miss grants nothing.
{
  const miss=make();
  miss.nextBlessing=0;miss.hp=2;miss.pursue=()=>{};
  miss.magnetUntil=10;
  frames(miss,135);
  assert.ok(miss.gift.coin&&Number.isFinite(miss.gift.coin.x));
  assert.ok(!miss.gift.coins);
  frames(miss,400);
  assert.ok(!miss.gift&&!miss.ascension);
  assert.equal(miss.hp,2);
  assert.equal(miss.blessedUntil,0);
  assert.ok(!miss.loot.some(o=>o.heavenGold));
}
{
  const r=make();
  for(const item of ['chip','wafer','card'])r.fire(item,false);
  assert.equal(r.dangers.length,0);
  r.nextBlessing=0;r.hp=2;r.pursue=()=>{};
  frames(r,135);assert.ok(r.gift.coin);
  r.tiles[0].wired=80;r.fire('bag',true,null,false);
  for(let i=0;i<160&&!r.ascension;i++)r.step(STEP,{right:true});
  assert.ok(r.ascension);assert.equal(r.dangers.length,0);assert.equal(r.tiles[0].wired,0);
  const start=r.t,balance=r.total;
  r.hit('shot');frames(r,600,{right:true});
  assert.equal(r.hp,2);assert.equal(r.t,start);
  assert.equal(r.blessedUntil,0);
  assert.ok(!r.loot.some(o=>o.heavenGold));
  for(let i=0;i<70&&r.ascension;i++)r.step(STEP);
  assert.ok(!r.ascension&&!r.gift&&r.p.ground);
  assert.equal(r.total,balance);
  assert.equal(r.hp,3);assert.equal(r.phase,'rally');assert.equal(r.mult,10);
  assert.equal(r.shieldUntil,start+8);assert.equal(r.blessedUntil,start+12);
  assert.equal(r.magnetUntil,r.blessedUntil);assert.equal(r.p.y,r.at(r.p.x).y);
  assert.ok(r.at(r.p.x).move>=70);
  r.hit('shot');assert.equal(r.hp,3);
  const rain=new Set(r.loot.filter(o=>o.heavenGold));
  assert.equal(rain.size,5);
  for(let i=0;i<360;i++){
    r.step(STEP);
    for(const o of r.loot)if(o.heavenGold)rain.add(o);
  }
  assert.equal(rain.size,25);
  for(const o of rain)assert.ok(o.type==='coin'&&o.fallAt>=start&&Number.isFinite(o.fromY));
  const before=r.total;
  r.loot=[{...[...rain][0],x:r.scroll+r.p.x+65,y:r.p.y-20}];
  frames(r,1);assert.equal(r.total-before,1000000);
  frames(r,605);r.hit('shot');assert.equal(r.hp,2);
  r.changeMarket('crash',7,true);assert.equal(r.phase,'rally');assert.equal(r.mult,10);
  frames(r,478);assert.equal(r.mult,1);
}
console.log('Input, locked projectiles, crouch, Codex pickup, paused clock and buffs passed');
console.log('Market moves, cast effects, coin settlement and camera checks passed');
