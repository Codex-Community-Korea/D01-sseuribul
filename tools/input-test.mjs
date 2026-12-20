import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const elements=new Map(),handlers={};
const $=id=>{
  if(!elements.has(id))elements.set(id,{style:{},getBoundingClientRect(){return {left:0,width:640}},setPointerCapture(){}});
  return elements.get(id);
};
const window={addEventListener:(name,fn)=>handlers[name]=fn};
const context={window,document:{},$,HTMLButtonElement:class{},performance,
  requestAnimationFrame(){},audio:{unlock(){},sfx(){}}};
const code=['roster','run','chapter','walk','player','main'].map(name=>readFileSync(new URL('../game/'+name+'.js',import.meta.url),'utf8')).join('\n');
const game=vm.runInNewContext(code.replace('\nloadPlayer();','')+';({advanceGame,get skin(){return skin},get keys(){return keys},get run(){return run},get state(){return state}})',context);
const down=(code,repeat=false)=>handlers.keydown({code,repeat,preventDefault(){}});
const up=code=>handlers.keyup({code});
assert.equal(game.state,'notice');
down('Enter');up('Enter');
assert.equal(game.state,'title');
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.match(page,/id="world"[\s\S]*id="portrait"[\s\S]*id="type"/);
function checkOverlay(){
  assert.equal($('portrait').style.zIndex,$('type').style.zIndex);
}
checkOverlay();
for(const n of [2,3,1]){
  down('Digit'+n);up('Digit'+n);
  assert.equal(game.skin,n-1);
}
down('Enter');up('Enter');
assert.equal(game.state,'chapters');
down('Escape');up('Escape');
down('KeyL');up('KeyL');assert.equal(game.state,'ranks');
down('Escape');up('Escape');assert.equal(game.state,'title');
down('KeyR');up('KeyR');assert.ok(game.run.walk);
checkOverlay();
function manual(run){
  const tick=(n)=>{for(let i=0;i<n;i++)run.step(1/120,game.keys)};
  const start=run.scroll+run.p.x;
  tick(60);
  assert.equal(run.scroll+run.p.x,start);
  assert.equal(run.paid,0);
  down('ArrowRight');tick(60);up('ArrowRight');
  const stop=run.scroll+run.p.x;
  assert.ok(stop-start>80);
  tick(24);assert.equal(run.scroll+run.p.x,stop);
  $('right').onpointerdown({currentTarget:$('right'),pointerId:87});
  tick(10);window.onpointerup({pointerId:87});
  assert.ok(run.scroll+run.p.x>stop);
  assert.ok(!game.keys.right);
}
manual(game.run);
down('KeyP');up('KeyP');$('home').onclick({currentTarget:{blur(){}}});
down('Enter');up('Enter');down('Enter');up('Enter');
assert.ok(game.run.chapter);manual(game.run);
assert.equal(game.state,'playing');
checkOverlay();
const r=game.run;
const step=()=>r.step(1/120,game.keys);
down('ArrowRight');down('KeyD');up('KeyD');
assert.equal(game.keys.right,true);
r.board('rocket');down('Space');step();
window.onpointerup({pointerId:123});
step();assert.equal(r.mount.thrust,true);
down('KeyP');up('KeyP');assert.equal(game.state,'paused');
down('KeyP');up('KeyP');step();
assert.ok(game.keys.right&&game.keys.hold&&r.mount.thrust);
$('world').onpointerdown({target:$('world'),pointerId:8});
up('Space');assert.ok(game.keys.hold);
window.onpointercancel({pointerId:8});
step();assert.equal(r.mount.thrust,false);
r.board('carpet');down('Space');step();
down('Space',true);assert.equal(r.p.buffer,0);
window.onblur();assert.equal(game.state,'paused');
down('KeyP');up('KeyP');step();
assert.ok(!game.keys.right&&!game.keys.hold);
// A 299 ms stall should recover, without processing a long pause in one frame.
const before=r.t;
game.advanceGame(.299);
assert.ok(r.t-before<=.10001);
for(let i=0;i<32;i++)game.advanceGame(1/60);
assert.ok(Math.abs(r.t-before-.299-32/60)<1/120);
game.advanceGame(2);
down('KeyP');up('KeyP');down('KeyP');up('KeyP');
const resumed=r.t;
game.advanceGame(1/60);assert.ok(Math.abs(r.t-resumed-1/60)<.00001);
console.log('Shared controls, pointer cancellation, pause, non-repeat flap and blur passed');
