import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const catalog=readFileSync(new URL('../game/roster.js',import.meta.url),'utf8');
const {Run,STEP,TILE,EVENTS,rides}=vm.runInNewContext(catalog+'\n'+readFileSync(new URL('../game/run.js',import.meta.url),'utf8')+';({Run,STEP,TILE,EVENTS,rides})');
function create(seed=47){
  return new Run(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
}
const audit=process.argv.includes('--qa');
const firstSeed=audit?1001:1;
const summary=[],damage={},visits={},cities={};
let ticks=0;
const start=performance.now();
function simulate(seed,mode){
  const r=create(seed);
  let blocked=0,hit=0,fever=0,n=0,held=false,random=seed+9870;
  let stuck=0,maxStuck=0,finals=0,finalTotal;
  const stats=visits[mode]??={jumps:0,flaps:0,fevers:0,breaks:0,bull:0,limo:0,carpet:0,rocket:0};
  r.sound=name=>{
    if(name==='out'||name==='clear'){finals++;finalTotal=r.total}
    if(name==='fever')stats.fevers++;
    if(name==='jump'||name==='double'){
      stats.jumps++;
      if(r.mount?.ride==='carpet')stats.flaps++;
    }
  };
  for(;n<16000&&!r.end;n++){
    const p=r.p;
    const wall=r.at(p.x+36).y<p.y-8||p.blocked;
    const phone=r.dangers.some(d=>d.kind==='phone'&&d.x>p.x&&d.x-p.x<85);
    const shot=r.dangers.some(d=>d.kind==='shot'&&!d.high&&d.speed>0&&(p.x-d.x)*d.dir>0&&(p.x-d.x)*d.dir<d.speed*.21);
    const beam=r.dangers.find(d=>['beam','tax'].includes(d.kind)&&Math.abs(p.x-d.x)<38);
    const smart=mode==='smart';
    // Generate physical press/release edges. A held Space never repeats by itself.
    const air=p.air||r.mount?.ride==='carpet';
    const wantJump=(p.ground&&(wall||phone||shot))||(!p.ground&&air&&wall&&p.vy>-80);
    const press=smart&&wantJump&&!held;
    let hold=mode==='hold'||(mode==='tap'&&n%65<30);
    if(smart)hold=press||r.mount?.ride==='rocket'||(held&&!p.ground&&p.vy<-100);
    if(mode==='random')hold=n%18?held:((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296)<.5;
    if(hold&&!held)r.jump();
    held=hold;
    const hp=r.hp,market=r.market,ride=r.mount;
    const city=Math.floor(r.t/18)%2?'NY':'Seoul';
    const totals=cities[city]??={steps:0,hits:0,feverSteps:0,stalls:0};
    totals.steps++;
    r.step(STEP,{hold,right:mode!=='idle'&&!(smart&&beam?.x>p.x+10),left:smart&&beam?.x>p.x+10});
    if(ride!==r.mount&&r.mount)stats[r.mount.ride]++;
    if(r.hp<hp){
      hit++;totals.hits++;
      const kind=r.shock?.kind||'unknown';
      const losses=damage[mode]??={};
      losses[kind]=(losses[kind]??0)+1;
    }
    if(r.fever>0)totals.feverSteps++;
    if(p.blocked)totals.stalls++;
    stuck=p.blocked?stuck+1:0;
    maxStuck=Math.max(maxStuck,stuck);
    if(p.blocked)blocked++;
    if(r.fever>0)fever++;
    if(mode==='idle')assert.equal(r.principal,1000000,'idle income');
    assert.ok(Number.isFinite(r.total)&&Number.isFinite(p.y));
    assert.ok(p.y<=r.at(p.x).y+.05,'embedded in wall');
    assert.ok(r.hp>=0&&r.hp<=3);
    assert.equal(r.market,Math.max(market,Math.floor((r.scroll+p.x)/TILE)));
    assert.ok(r.total===r.principal+r.profit);
  }
  assert.ok(r.end);
  assert.equal(finals,1);assert.equal(finalTotal,r.total);
  r.step(STEP,{right:true});assert.equal(finals,1);assert.equal(finalTotal,r.total);
  ticks+=n;stats.breaks+=r.breaks;
  return [r.t,r.total,hit,blocked/120,fever/120,r.peak,maxStuck/120,Number(r.end==='clear')];
}
for(const id of Object.keys(EVENTS)){
  const r=create();r.beginEvent(id);r.p.safe=10;for(let i=0;i<610;i++)r.step(STEP);
  assert.ok(r.event?.id!==id);
}
const a=create();a.hit('chaser');a.hit('phone');assert.equal(a.hp,2);
const b=create();b.chain(30);assert.equal(b.mult,10);b.hit('beam');assert.equal(b.hp,3);assert.equal(b.mult,1);assert.equal(b.total,850000);
const z=create();z.jump();z.step(STEP,{hold:true});assert.ok(z.p.vy<0);z.jump();z.step(STEP);assert.equal(z.p.air,false);
for(const mode of (audit?['idle','hold','tap','random','smart']:['idle','tap','smart'])){
  const list=Array.from({length:32},(_,i)=>simulate(i+firstSeed,mode));
  const median=i=>list.map(a=>a[i]).sort((a,b)=>a-b).slice(15,17).reduce((a,b)=>a+b)/2;
  summary.push({mode,plays:list.length,clears:list.filter(v=>v[7]).length,seconds:+median(0).toFixed(1),
    balance:Math.round(median(1)),hits:median(2),blocked:+median(3).toFixed(1),fever:+median(4).toFixed(1),
    maxBlock:+Math.max(...list.map(v=>v[6])).toFixed(2)});
}
console.log('Seed start',firstSeed,'ticks',ticks,'steps/s',Math.round(ticks*1000/(performance.now()-start)));
console.table(summary);
console.table(damage);
console.table(visits);
console.table(cities);
if(audit){
  const smart=summary.at(-1);
  for(const row of summary.slice(0,3))assert.equal(row.clears,0,row.mode+' bypassed timing');
  assert.ok(smart.clears>0&&smart.seconds>summary.find(s=>s.mode==='random').seconds);
  for(const metric of Object.values(visits.smart))assert.ok(metric>0);
}
// Movement stress: long left holds during invulnerability used to push the ant offscreen.
for(let i=0;i<12;i++){
  const r=create(i+300);let input={};
  for(let j=0;j<16000&&!r.end;j++){
    if(j%50===0){
      input={left:r.r()<.45,right:r.r()<.5,hold:r.r()<.5,down:r.r()<.1};
      if(r.r()<.5)r.jump();
    }
    r.hp=3;r.step(STEP,input);
    assert.ok(r.p.x>0&&r.p.x<=464&&r.p.y<=r.at(r.p.x).y+.01);
  }
  assert.equal(r.end,'clear');
}
console.log('Movement stress passed');

// Regression checks for chart generation, visual spring, contact and meme impacts.
const {spring,reveal,bodyHeight}=vm.runInNewContext('const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+readFileSync(new URL('../game/chart.js',import.meta.url),'utf8')+';({spring,reveal,bodyHeight})');
const c=create(131);
assert.equal(c.speed,0);
assert.ok(c.tiles.length*TILE<640);
const count=c.tiles.length;
assert.equal(reveal(c.tiles[count],0),0);
while(c.tiles.length===count&&c.t<1)c.step(STEP,{right:true});
const opened=c.tiles[count], y=opened.y;
assert.equal(reveal(opened,c.t),0);
assert.equal(reveal(opened,c.t+.21),1);
c.fill();c.fill();assert.equal(c.tiles[count].y,y);
const contact=create();
contact.p.x=62;const before={...contact.p};contact.hit('chaser');
assert.equal(contact.p.x,before.x);assert.equal(contact.p.y,before.y);
assert.ok(contact.p.vy<0&&contact.p.vx>0);
for(let i=0;i<120;i++){
  const x=contact.p.x;contact.step(STEP);
  assert.ok(Math.abs(contact.p.x-x)<4);
}
const jumper=create();jumper.jump();
for(let j=0;j<180;j++){
  jumper.step(STEP,{hold:true});
  if(jumper.p.ground)break;
}
assert.ok(jumper.p.ground);
const landing=jumper.at(jumper.p.x);
assert.ok(landing.depth>3);
assert.ok(spring(landing,landing.pressed+.05)>0);
assert.ok(spring(landing,landing.pressed+.17)<0);
assert.equal(spring(landing,landing.pressed+.4),0);
const signal=create(222);
signal.beginEvent('call');
while(!signal.lifts.length&&signal.t<2)signal.step(STEP);
assert.equal(signal.lifts.length,3);
const first=signal.lifts[0];
assert.ok(first.amount>0);
const tile=signal.tiles[first.i], rate=tile.rate;
for(let j=0;j<40;j++)signal.step(STEP);
assert.ok(tile.y<first.start&&tile.rate!==rate);
const closed=create();closed.finish('out');
const frozen=JSON.stringify(closed);
closed.step(STEP,{right:true});assert.equal(JSON.stringify(closed),frozen);
console.log('Reveal, contact, spring, phone strike and final settlement checks passed');
// Compare half a second of input on the same flat opening. The chart never
// rewinds, even while the ant's world position moves onto an earlier candle.
const steer=(keys)=>{
  const r=create(41),origin=r.p.x;
  for(let i=0;i<60;i++){
    const cursor=r.market,scroll=r.scroll;
    r.step(STEP,keys);
    assert.ok(r.market>=cursor&&r.scroll>=scroll);
  }
  return {travel:r.scroll+r.p.x-origin,x:r.p.x,speed:r.speed,hp:r.hp};
};
const backward=steer({left:true}),idle=steer({}),forward=steer({right:true});
assert.ok(backward.travel<0&&backward.hp===3);
assert.ok(forward.travel>idle.travel&&forward.speed>idle.speed);
assert.ok(forward.travel>Math.abs(backward.travel));
assert.equal(idle.travel,0);
assert.deepEqual(steer({left:true,right:true}),idle);
const coast=create();
for(let i=0;i<60;i++)coast.step(STEP,{left:true});
for(let i=0;i<50;i++)coast.step(STEP,{});
assert.equal(coast.speed,0);
console.table({backward,idle,forward});
const cueLog=[];
const retreat=create();retreat.sound=name=>cueLog.push(name);
assert.ok(!retreat.chase.active&&retreat.chase.x<=-36);
while(retreat.p.x>=130&&retreat.t<1)retreat.step(STEP,{left:true});
assert.ok(retreat.chase.active&&retreat.chase.x===-36);
for(let i=0;i<55;i++)retreat.step(STEP,{right:true});
assert.ok(!retreat.chase.active&&retreat.hp===3);
assert.equal(cueLog.filter(k=>k==='pursuit').length,1);
assert.ok(cueLog.includes('dash')&&cueLog.includes('skid'));
const caught=create();
while(caught.hp===3&&caught.t<2) caught.step(STEP,{left:true});
assert.equal(caught.hp,2);assert.ok(caught.chase.age>.32&&caught.chase.x>-30);
assert.ok(caught.p.x-caught.chase.x<=33);
console.log('Pursuit warning, escape and contact passed');
for(const top of [120,175,224,260,295,306]){
  for(const move of [-96,-55,-9,0,7,31,102]){
    const h=bodyHeight({move},top,1);
    assert.ok(h>=8&&top+h<=347);
    assert.equal(h,bodyHeight({move:-move},top,1));
  }
}
assert.ok(bodyHeight({move:59},220,1)>bodyHeight({move:7},220,1));
assert.equal(create().at(182).y,create().p.y);
console.log('Variable candle bodies and floor clearance passed');
const manual=create(46);
for(let i=0;i<60;i++)manual.step(STEP,{right:true});
const reached=manual.market,earned=manual.profit;
for(let i=0;i<28;i++)manual.step(STEP,{left:true});
const stop=manual.p.x,pan=manual.scroll;
for(let i=0;i<24;i++)manual.step(STEP);
assert.equal(manual.p.x,stop);assert.equal(manual.scroll,pan);
for(let i=0;i<12;i++)manual.step(STEP,{right:true});
assert.equal(manual.market,reached);assert.equal(manual.profit,earned);
console.log('Manual stop, return trip and single settlement passed');
assert.equal(Object.keys(EVENTS).length,58);
const cycle=create();
const seen=new Set();
for(let i=0;i<Object.keys(EVENTS).length;i++){
  cycle.nextEvent=0;cycle.event=null;cycle.events(STEP);
  seen.add(cycle.event.id);
}
assert.equal(seen.size,Object.keys(EVENTS).length);
for(const ride of Object.keys(rides)){
  const r=create();
  r.board(ride);
  assert.equal(r.mount.ride,ride);
  if(ride==='limo'){
    r.hit('tax');assert.equal(r.hp,3);assert.equal(r.total,1000000);assert.equal(r.mount.ride,'limo');
  }else if(ride==='carpet'){
    r.loot=[{x:r.p.x+70,y:r.p.y-42,type:'coin'}];r.step(STEP,{right:true});
    assert.equal(r.loot.length,0);assert.ok(r.total>=1100000);
  }else if(ride==='rocket'){
    r.jump();
    for(let i=0;i<60;i++)r.step(STEP,{hold:true});
    assert.ok(r.at(r.p.x).y-r.p.y>100);
  }else{
    while(r.t<2.2)r.step(STEP,{right:true});
    assert.ok(r.scroll+r.p.x>18*TILE);
  }
}
console.log('Full event rotation and all four ride checks passed');

// Idle, bounce and repeating old candles must not fund the account.
const still=create();
let sawBear=false;
while(!still.end&&still.t<20){
  still.step(STEP);
  if(still.chase.x>0)sawBear=true;
  assert.equal(still.total,1000000);assert.equal(still.principal,1000000);
}
assert.ok(sawBear&&still.end==='out');
const escape=create();
while(escape.chase.x<25&&escape.t<3)escape.step(STEP);
assert.ok(escape.chase.active);
for(let j=0;j<40;j++)escape.step(STEP,{right:true});
assert.ok(!escape.chase.active&&escape.hp===3&&escape.paid>0);
const loop=create();
for(let j=0;j<60;j++)loop.step(STEP,{right:true});
const salary=loop.paid;
for(let j=0;j<36;j++)loop.step(STEP,{left:true});
for(let j=0;j<18;j++)loop.step(STEP,{right:true});
assert.equal(loop.paid,salary);
const stuck=create();
stuck.tiles[6].y=stuck.p.y-50;
while(stuck.hp===3&&stuck.t<4)stuck.step(STEP,{right:true});
assert.equal(stuck.shock?.kind,'chaser');
assert.ok(stuck.paid<3000);
console.log('Idle elimination, no passive income, escape and blocked-wall pursuit passed');
function intercept(rear,high,jump,ride){
  const r=create();r.nextShot=Infinity;r.nextEvent=Infinity;
  if(ride)r.board(ride);
  r.fire('sell',rear,null,high);
  let jumped=false;
  while(r.dangers.length&&r.t<2.5){
    const d=r.dangers[0];
    if(jump&&!jumped&&d.speed&&Math.abs(d.x-r.p.x)<d.speed*.23){r.jump();jumped=true}
    r.step(STEP,{hold:jump,right:!!ride});
  }
  assert.equal(r.dangers.length,0);
  return r;
}
for(const rear of [true,false]){
  assert.equal(intercept(rear,false,false).hp,2);
  const avoided=intercept(rear,false,true);
  assert.equal(avoided.hp,3);
  assert.equal(avoided.passedShots.length,1);
  const flight=avoided.passedShots[0],combo=avoided.combo;
  for(let i=0;i<600&&avoided.passedShots.length;i++){
    const x=flight.x;
    avoided.events(STEP);
    assert.ok((flight.x-x)*(rear?1:-1)>0);
  }
  assert.ok(rear?flight.x>640:flight.x<0);
  assert.equal(avoided.passedShots.length,0);
  assert.equal(avoided.combo,combo);
  assert.equal(avoided.hp,3);
  assert.equal(intercept(rear,true,false).hp,3);
  assert.equal(intercept(rear,true,true).hp,2);
  for(const ride of Object.keys(rides)){
    const r=intercept(rear,false,false,ride);
    assert.equal(r.passedShots.length,0);
    assert.equal(r.breaks,1);assert.equal(r.hp,3);
    assert.ok(r.cruise>215&&r.cruise<=(r.mount?.ride==='bull'?(r.fever?365:320):r.fever?330:285));
  }
}
console.log('Front/rear attack height, timed jumps, ride acceleration and smash checks passed');
const afterRun=create();
for(let i=0;i<68;i++)afterRun.step(STEP,{right:true});
const balance=afterRun.total;
for(let i=0;i<380;i++)afterRun.step(STEP);
assert.equal(afterRun.total,balance);
assert.equal(afterRun.shock?.kind,'chaser');
const heights=[];
for(const held of [false,true]){
  const r=create(),start=r.p.y;
  let height=0;
  r.jump();
  do{r.step(STEP,{hold:held});height=Math.max(height,start-r.p.y)}while(!r.p.ground&&r.t<1);
  heights.push(Math.round(height));
}
assert.ok(heights[0]<36&&heights[1]>48&&heights[1]<55);
const counter=create();
counter.board('bull');counter.beginEvent('call');
while(counter.t<3&& !counter.event?.replyUntil)counter.step(STEP,{right:true});
assert.ok(counter.breaks>0&&counter.event.replyUntil>counter.event.age);
assert.equal(counter.event.reply,'여보세요？ 왜 다시 걸었지？');
console.log('Post-run stop, jump heights and portrait response passed',heights);

// A fatal vertical strike and a breakable projectile can share a physics tick.
const lethal=create();
lethal.hp=1;lethal.board('bull');lethal.mount.left=STEP;
let settled;
lethal.sound=name=>{if(name==='out')settled=lethal.total};
lethal.dangers=[
  {kind:'tax',x:182,age:1,delay:1},
  {kind:'shot',x:182,age:1,delay:1,speed:120,dir:1}
];
lethal.step(STEP,{right:true});
assert.equal(lethal.end,'out');
assert.equal(lethal.total,settled);
assert.equal(lethal.combo,0);assert.equal(lethal.breaks,0);
const volleys=create();
for(const actor of ['bear','pig','reaper']){
  volleys.fire('sell',true);
  const shot=volleys.dangers.pop();
  assert.equal(shot.thrower,actor);
  assert.ok(shot.x>0&&shot.x<volleys.p.x);
  shot.age=shot.delay-STEP;volleys.updateShot(shot,STEP);
  assert.equal(shot.speed,0);
  shot.age=shot.delay;volleys.updateShot(shot,STEP);
  assert.ok(shot.speed>0);
}
volleys.fire('sell',true,EVENTS.call);
assert.equal(volleys.dangers.pop().thrower,null);
volleys.chase.active=true;volleys.fire('sell',true);
assert.equal(volleys.dangers.pop().thrower,null);
console.log('Fatal simultaneous impact and all three rear throwers passed');
