import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const script=['roster','run'].map(name=>readFileSync(new URL('../game/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {Run,STEP}=vm.runInNewContext(script+';({Run,STEP})');
function testRun(ride){
  const r=new Run(()=>.5);
  if(ride)r.board(ride);
  return r;
}
function step(r,n,keys={}){
  for(let i=0;i<n;i++)r.step(STEP,keys);
}
const height=r=>r.at(r.p.x).y-r.p.y;
const hold={hold:true};
const rocket=testRun('rocket');
rocket.jump();
step(rocket,36,hold);
const ascent=height(rocket);
step(rocket,80,hold);
assert.ok(ascent>55&&height(rocket)>128&&height(rocket)<=132);
step(rocket,24);
assert.ok(rocket.p.vy>0&&height(rocket)<115);
rocket.jump();step(rocket,2,hold);
assert.ok(rocket.p.vy<0);
step(rocket,10,{hold:true,down:true});
assert.ok(rocket.p.vy>0);
rocket.mount.left=STEP;
step(rocket,70,hold);
assert.ok(!rocket.mount&&rocket.p.ground);
const carried=testRun('rocket');
step(carried,12,hold);
assert.ok(height(carried)>15);
const heldCarpet=testRun('carpet');
heldCarpet.jump();step(heldCarpet,90,hold);
assert.ok(heldCarpet.p.ground,'Holding space should not repeat flaps');
const carpet=testRun('carpet');for(let j=0;j<6;j++){
  carpet.jump();step(carpet,1);
  assert.ok(carpet.p.vy<0);
  step(carpet,32);
  assert.ok(!carpet.p.ground&&height(carpet)<=132.01);
}
step(carpet,72);
assert.ok(carpet.p.ground);
for(const ride of ['bull','limo',null]){
  const r=testRun(ride);
  r.jump();step(r,25,hold);r.jump();step(r,16,hold);
  const vy=r.p.vy;
  r.jump();step(r,1,hold);
  assert.ok(!r.p.air&&r.p.vy>vy,'Ground rides still stop at two jumps');
}
const normal=testRun(),fast=testRun(),boosted=testRun('bull');
fast.chain(30);boosted.chain(30);
for(const r of [normal,fast,boosted])step(r,70,{right:true});
assert.ok(Math.abs(normal.speed-195)<1);
assert.ok(fast.speed>normal.speed*1.4&&fast.speed<290);
assert.ok(boosted.speed>355&&boosted.speed<=365.01);
assert.ok(boosted.lookAhead/boosted.speed>=1);
const feverSpeed=fast.speed;fast.fever=STEP;step(fast,60);
assert.ok(fast.cruise<201&&fast.mult===1);
console.log('Flight, flaps, dismount, ground rides, fever and recovery passed');
console.log('Speed at 0.58s (base, fever, fever + ride)',[normal.speed,feverSpeed,boosted.speed].map(Math.round));

const bull=testRun('bull');
step(bull,90,{right:true});
assert.ok(bull.cruise>300);
const scroll=bull.scroll,paid=bull.paid,market=bull.market;
step(bull,100,{left:true});
assert.ok(scroll-bull.scroll>32&&bull.p.x>110);
assert.equal(bull.market,market);
assert.equal(bull.paid,paid);
console.log('Bull sprint, reverse camera and single payment passed');
for(const ride of ['bull','limo','rocket','carpet']){
  const r=testRun(ride);
  r.chain(10);
  for(const kind of ['chaser','tax','beam','phone','shot']){
    r.hit(kind);r.hit(kind);
    assert.equal(r.hp,3);
    assert.equal(r.total,1000000);
    assert.equal(r.combo,10);
    assert.equal(r.mount.ride,ride);
    assert.equal(r.p.bounce,0);
    assert.equal(r.freeze,0);
    step(r,32);
  }
  r.mount.left=STEP;
  step(r,1);
  assert.equal(r.mount,null);
  r.hit('tax');
  assert.equal(r.hp,2);
  assert.equal(r.total,910000);
}
console.log('All four mounts block damage until dismount');
