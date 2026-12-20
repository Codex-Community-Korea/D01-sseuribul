'use strict';
const $=id=>document.getElementById(id);
const back=$('scene').getContext('2d'), front=$('world').getContext('2d'),type=$('type').getContext('2d');
type.scale(3,3);
let c=front;
const ink='#131432', gold='#ffd337', white='#fff8db';
function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function box(x,y,w,h,color,r=2){
  rect(x+r,y,w-r*2,h,color);rect(x,y+r,w,h-r*2,color);
}
function line(x,y,X,Y,color,s=1){
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
  for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,color);
}
function disc(x,y,r,color){
  for(let j=-r;j<=r;j++){
    const w=Math.floor(Math.sqrt(r*r-j*j));
    rect(x-w,y+j,w*2+1,1,color);
  }
}
function label(str,x,y,size=10,color=white,align='center',stroke=0){
  type.font='900 '+size+'px "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  type.textAlign=align;type.textBaseline='middle';type.lineJoin='round';
  if(stroke){type.lineWidth=stroke;type.strokeStyle=ink;type.strokeText(str,x,y)}
  type.fillStyle=color;type.fillText(str,x,y);
}
function sprite(data,palette,x,y,s=1){
  data.forEach((row,j)=>[...row].forEach((a,i)=>{if(palette[a])rect(x+i*s,y+j*s,s,s,palette[a])}));
}
function star(x,y,s,color=white){
  rect(x-s,y,2*s+1,1,color);rect(x,y-s,1,2*s+1,color);rect(x-1,y-1,3,3,color);
}
function layer(w,h,paint){
  const old=c,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  c=cv.getContext('2d');paint();c=old;return cv;
}
let seed=1245;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const sky=layer(W,H,()=>{
  const grad=c.createLinearGradient(0,0,0,290);
  ['#2348ae','#456fda','#649ff5','#a7d7fc','#ffe5cb','#ffae88'].forEach((v,i)=>grad.addColorStop(i/5,v));
  rect(0,0,W,H,grad);
  for(let i=0;i<115;i++){
    const x=noise()*W,y=noise()*140;
    if(i%12===0)star(x,y,2,'#cbfaff');else rect(x,y,noise()*2+1,1,'#c2eaffaa');
  }
  disc(515,190,66,'#fff6bf24');disc(515,190,56,'#fff6bf35');disc(515,190,47,'#fff6c1');
  for(let i=0;i<6;i++)rect(465,199+i*7,100,i*.67+1,'#ffceae');
});
const clouds=layer(880,H,()=>{
  function cloud(x,y,w,h){
    for(let k=0;k<12;k++){
      const a=Math.floor(noise()*w),b=Math.ceil(noise()*h*(1-Math.abs(a/w-.5)));
      const d=12+Math.floor(noise()*30);
      box(x+a,y-b,d,b+2,'#b2c9f3',3);
      box(x+a,y-b-3,d,b,'#ffe7d9',3);
      box(x+a,y-b-5,d,Math.max(6,b*.5),'#fff7e1',3);
    }
    for(let j=0;j<5;j++)rect(x+noise()*w-14,y+3+j*2,noise()*w*.7,2,'#ffe2d6');
  }
  cloud(-15,114,80,53);cloud(52,154,112,31);cloud(418,159,120,28);cloud(561,102,112,46);
  cloud(686,126,123,39);cloud(200,189,186,29);
});
function skyline(n){
  return layer(1024,H,()=>{
    for(let x=0;x<1024;){
      const w=Math.floor(12+noise()*(20+n*10));
      const y=Math.floor(232+33*n-noise()*(76+22*n));
      const body=['#7b8ed2','#495ca6','#242b69'][n];
      const shade=['#6577c1','#3d478c','#191e4b'][n];
      const rim=['#e1c7e5','#a299df','#576aba'][n];
      rect(x,y,w,360-y,body);rect(x,y,w,2,rim);
      const side=Math.floor(w*.29);
      rect(x,y,side,360-y,shade);
      if(noise()<.6){
        rect(x+4,y-5,w-9,5,shade);rect(x+6,y-6,w-10,2,rim);
        rect(x+8,y-17,1,12,shade);rect(x+8,y-17,2,2,'#ff787c');
      }
      const hot=noise()<.5;
      for(let j=y+6;j<356;j+=6)for(let i=x+side+2;i<x+w-2;i+=5){
        const lit=noise();
        rect(i,j,3,3,lit<.12?(hot?'#ffbe6e':'#82ebff'):lit>.35?shade:rim);
      }
      x+=w+Math.floor(noise()*4);
    }
  });
}
const blocks=[0,1,2].map(skyline);
function scrollLayer(cv,offset){
  const x=-Math.floor(offset%cv.width);c.drawImage(cv,x,0);if(x+cv.width<W)c.drawImage(cv,x+cv.width,0);
}
// A small visual gap separates bodies. Full tile widths remain walkable.
function candle(x,y,w,h,up){
  const [shadow,body,lip,edge]=up?
    ['#b41e45','#ff364f','#ffd4b3','#ff7569']:
    ['#1149b8','#207aff','#ccf8ff','#5edaff'];
  const left=Math.round(x)+3,width=w-6;
  y=Math.round(y);h=Math.round(h);
  rect(left-1,y,width+2,h,ink);
  rect(left,y+1,width,h-2,body);
  rect(left,y+1,width,2,lip);
  rect(left,y+3,2,h-5,edge);
  rect(left+width-2,y+3,2,h-4,shadow);
  rect(left,y+h-3,width,2,shadow);
}
function coin(x,y,t,s=1,cash=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
  const w=5+Math.round(2*Math.cos(t*4+x*.003));
  box(-w-1,-9,w*2+2,19,'#76323a',3);box(-w,-8,w*2,17,'#ff9a0f',3);
  box(-w,-8,w*2,14,'#fff47b',3);box(2-w,-6,w*2-4,12,'#ef8d0b',2);
  box(3-w,-5,w*2-6,10,'#ffc118',1);
  rect(-1,-4,2,8,'#fffca0');if(cash)rect(-3,-1,6,2,white);
  if(Math.sin(t*4+x*.07)>.42)star(-w,-6,3);
  c.restore();
}
function heart(x,y,s=1,on=true){
  sprite(['.ooo.ooo.','orrrorrro','owrrrrrro','orrrrrrro','.orrrrro.','..orrro..','...oro...','....o....'],{o:ink,r:on?'#ff3e59':'#4e5074',w:on?'#fff5da':'#4e5074'},x,y,s);
}
const face=[
'...oo........oo..','..obbo......obbo.','...ooo.....ooo...','.....o.....o.....',
'.....oooooooo....','...oobbhhhhboo...','..obhhbbbbbbbbo..','.obhhbbbbboobboo.',
'.ohhbbbboowwowwo.','.ohbbbboowwwowwo.','.obbbbboowwbowbo.','.obbbbboowwbowbo.',
'.obbbbboowwwowwo.','..obppbbooowowoo.','...oobbbbbbbooo..','.....oooooooo....'];
const palette={o:'#090d28',b:'#29294f',h:'#555781',w:'#fffdfa',p:'#fa7655',r:'#ff3743',y:'#ffc52b'};
function ant(x,y,t,s=1,air=false,squash=0,hurt=false,backing=false){
  const pose=hurt&&assets.hurt?'hurt':air&&assets.jump?'jump':backing&&assets.backstep?'backstep':'run';
  if(paintAsset(pose,x,y,26*s,t))return;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
  const step=Math.floor(t*13)%4;
  const bob=air?-1:step%2;
  function limb(a,b,d,e){
    line(a,b,d,e,palette.o,2);
    box(d-1,e-1,6,4,palette.o,1);rect(d,e,4,2,palette.y);rect(d,e+2,4,1,white);
  }
  const stretch=air?4:backing?[2,0,-2,0][step]:[4,1,-3,1][step];
  limb(-2,-6,stretch,air?-4:-3);limb(-2,-6,-stretch-3,air?-2:step%2?-5:-3);
  c.translate(backing?-1:0,bob+(squash>0?2:0)+(backing&& !air?1:0));
  box(-11,-10,8,7,ink);box(-10,-9,5,4,palette.b,1);rect(-9,-9,3,1,palette.h);
  box(-6,-11,10,8,palette.o);rect(-4,-9,6,4,palette.b);
  rect(-3,-7,4,1,gold);
  const wave=Math.floor(Math.sin(t*13)*1.6);
  line(-6,-13,-13,-14+wave,'#9e2044',4);line(-12,-14+wave,-17,-13+wave,'#ff3743',3);
  line(-6,-13,-13,-14+wave,'#ff3743',3);rect(-16,-14+wave,4,1,'#ffad55');
  sprite(face,palette,-7,-26);
  box(-5,-12,10,3,'#da1739',1);rect(-4,-12,8,1,'#ff693f');
  const hand=air?-14:backing?-11:step===2?-7:-10;
  line(1,-9,6,hand,ink,2);box(5,hand-1,5,5,palette.o,1);rect(6,hand,3,3,white);
  line(-3,-9,-6,-6,ink,2);box(-8,-7,5,4,palette.o,1);rect(-7,-6,3,2,white);
  c.restore();
}
function bear(x,y,t,s=1){
  if(paintAsset('chaser',x,y,16*s,t))return;
  c.save();c.translate(Math.round(x),Math.round(y+Math.sin(13*t)*2));c.scale(s,s);
  sprite([
  '.oooo.......oooo.','orrrroo...oorrrro','orddrrrrorrrrddro','orrrhhhhhhrrrrrro',
  '.orhrrrrrrrrrrro.','orhrrrrrrrrrrrrro','oroorrrrrrrrrrooo','orwyooorrrroooywo',
  'oddwwyooooooywwdo','odddooooyyyoooodo','oddrrryoooooyrrdo','odrrryyyoooyyyyro',
  '.odryoooooooooydo','.oddowowowowowoo.','..oddoooooooodo..','....ooooooooo....'
  ],{o:ink,d:'#982048',r:'#eb3245',h:'#ff8872',y:'#ffb858',w:white},-9,-16);
  c.restore();
}
const letters={
  M:['110000011','111000111','111101111','111111111','110111011','110010011','110000011','110000011','110000011'],
  A:['001111100','011111110','111000111','110000011','110000011','111111111','111111111','110000011','110000011'],
  G:['001111110','011111111','111000011','110000000','110011111','110011111','111000011','011111111','001111110']
};
const logo=layer(360,103,()=>{
  function stamp(pad,dy,color){
    [...'MAGA'].forEach((ch,k)=>letters[ch].forEach((row,j)=>[...row].forEach((b,i)=>{
      if(b==='1')rect(16+k*84+i*8-pad+Math.floor((8-j)*.7),9+j*8-pad+dy,8+pad*2,8+pad*2,color);
    })));
  }
  stamp(6,10,'#101234');stamp(6,4,'#101234');stamp(6,0,'#101234');
  stamp(2,8,'#a52a40');stamp(2,4,'#ee6130');stamp(2,0,'#fff0a5');
  const grad=c.createLinearGradient(0,9,0,81);
  ['#fffdeb','#fff8bd','#ffe979','#ffcc27','#ffad13'].forEach((color,i)=>grad.addColorStop(i/4,color));
  stamp(0,0,grad);
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<4;i++)rect(0,55+i*8,360,2,'#ff651a26');
});
function panel(x,y,w,h,bg=ink){
  box(x,y,w,h,'#090e27',4);box(x+2,y+2,w-4,h-4,'#475381',3);box(x+3,y+3,w-6,h-6,bg,2);
}
function button(y,name){
  box(239,y,162,37,ink,4);box(242,y+3,156,31,'#d16b1a',3);
  box(242,y+2,156,27,gold,3);rect(246,y+2,148,2,'#fff4a4');
  for(let j=0;j<6;j++)rect(278+j,y+10+j,2,12-2*j,ink);
  label(name,329,y+16,15,ink);
}
function trophy(x,y){
  sprite(['.yyyyyyyyy.','yoayyyyyboy','yoayyyyyboy','.yoyyyyyoy.','..ybyyaby..','....yyy....','.....b.....','....yyy....','...yyyyy...'],{y:gold,b:'#f48b1c',a:'#fff6ba'},x,y,1.5);
}
function title(t,best){
  city(t*13,t,8);
  const ys=[276,251,235,254,266,277,258,247,262,282,266,249,233,251,238,219,196,181,205,183,158];
  const shade=c.createLinearGradient(0,166,0,314);
  shade.addColorStop(0,'#06102a00');shade.addColorStop(1,'#060c20ed');
  rect(0,166,W,148,shade);
  for(let i=0;i<ys.length;i++){
    const change=(ys[i-1]??300)-ys[i];
    candle(i*TILE-10,ys[i],TILE,Math.abs(change)+7,change>=0);
  }
  for(let i=0;i<5;i++)coin(228+i*46,222+[0,15,27,19,5][i]+2*Math.sin(t*4+i),t,1.17);
  coin(475,214,t,1.35);coin(516,164,t,1.35);coin(560,143,t,1.35);
  for(let i=0;i<6;i++)rect(132-(t*90+i*7)%45,262-i%3*4,5+i%3*5,2,'#fff2c5');
  ant(154,277,t,3);
  coin(44,202,t,1.12);coin(76,189,t,1.12);
  c.drawImage(logo,140,37);
  star(161,49,5+Math.round(2*Math.sin(t*3)));star(456,109,5);
  star(476,38,3);star(127,134,3);
  label('MAKE ANT GREAT AGAIN',320,148,17,white,'center',4);
  button(171,'게임 시작');
  panel(13,12,144,25,'#182650');trophy(21,17);
  label('BEST',43,25,9,gold,'left');label(won(best),148,25,best>=1e9?8:10,white,'right');
  rect(0,314,W,46,ink);rect(0,314,W,2,'#525787');
  const key=(x,w,str)=>{
    box(x,328,w,20,'#69769b');box(x,327,w,18,'#edf3ff');
    label(str,x+w/2,336,str.length>2?9:12,ink);
  };
  key(70,20,'←');key(94,20,'→');label('좌우 이동',121,337,9,white,'left');
  key(178,54,'SPACE');label('점프 / 2단 점프',235,337,10,white,'left');
  key(335,20,'↓');label('급강하',364,337,10,white,'left');
  key(433,20,'P');label('일시정지',461,337,10,white,'left');
  key(530,20,'M');label('소리',558,337,10,white,'left');
}
function controls(playing){
  if(playing){panel(543,11,25,25);rect(551,18,3,11,white);rect(557,18,3,11,white)}
  panel(573,11,25,25);
  rect(579,21,5,5,white);
  for(let j=0;j<4;j++)rect(582+j,21-j,1,5+j*2,white);
  if(audio.muted){
    line(588,21,592,25,'#ff5e66',1);line(588,25,592,21,'#ff5e66',1);
  }else{
    rect(588,21,1,5,white);rect(590,19,1,2,white);rect(591,21,1,5,white);rect(590,26,1,2,white);
  }
  panel(603,11,25,25);
  for(const x of [609,620])for(const y of [17,28]){
    rect(x,y===17?y:y-3,2,5,white);rect(x===609?x:x-3,y,5,2,white);
  }
}
// Compress distant peaks and troughs only. Keep the active jump arc in world units.
function screenY(r,y){
  const dy=y-r.cam;
  const floor=160;
  if(dy<floor)return floor-42*Math.tanh((floor-dy)/42);
  if(dy>276)return 276+20*Math.tanh((dy-276)/20);
  return dy;
}
function hazard(d,r){
  const a=d.age-d.delay,x=d.x;
  if(d.kind==='phone'){
    const b=r.at(x);
    const y=(b===r.tiles[Math.floor((x+r.scroll)/TILE)]&&reveal(b,r.t)?surface(r,b):HORIZON)-18;
    const f=clamp(d.age/d.delay,0,1);
    // The throw starts at the handset in the supplied portrait.
    const px=253+(x-253)*f,py=157+(y-157)*f-220*f*(1-f);
    if(a<0){
      for(let i=0;i<5;i++){
        const h=f*i/5;
        rect(253+(x-253)*h,157+(y-157)*h-220*h*(1-h),3,3,gold);
      }
      rect(x-19,y+14,38,4,gold);
      label('!',x,y-8,18,gold,'center',3);
    }
    c.save();c.translate(Math.round(px),Math.round(py));c.rotate(a*6);
    if(d.pattern==='gpu'){
      box(-17,-10,34,20,ink);rect(-15,-8,30,15,'#479739');rect(-9,8,17,2,gold);
      for(const fan of [-7,7]){disc(fan,0,6,ink);disc(fan,0,3,'#b3fa8c')}
    }else{
      box(-10,-15,20,30,ink);box(-8,-13,16,26,'#ff465a');rect(-6,-10,12,17,'#663683');
      rect(-1,9,3,2,white);
    }
    c.restore();return;
  }
  if(a<0){
    rect(x-19,80,38,280,'#ff145944');
    for(let j=80;j<360;j+=12){rect(x-20,j,2,7,'#ffcb23');rect(x+19,j,2,7,'#ffcb23')}
    box(x-11,85,22,21,ink);label('!',x,96,16,'#ff5050');
    if(d.kind==='tax'){
      const y=115+(1+a)*105;
      if(d.pattern==='hammer'){
        rect(x-3,y-33,6,35,'#bb7037');box(x-18,y-4,36,19,ink);rect(x-16,y,32,11,'#718caf');
        rect(x-15,y,30,2,white);return;
      }
      disc(x,y,15,ink);disc(x,y,12,'#9e2545');label('세금',x,y,9);
    }
  }else{
    rect(x-20,60,40,310,'#ff165e');rect(x-14,60,28,310,'#ff9d5a');rect(x-8,60,16,310,white);
  }
}
function hud(r){
  panel(10,9,233,49,'#161d45');
  label('총자산',20,24,9,gold,'left');
  label(won(r.total),233,24,15+r.coinPulse*5,r.coinPulse>0?'#ffe55f':white,'right');
  label('원금 '+shortWon(r.principal),20,45,9,'#c9d6fc','left');
  label('손익 '+signed(shortWon(r.profit),r.profit)+'  '+pct(r),232,45,9,r.profit>=0?'#ff9794':'#69ccff','right');
  panel(278,9,84,30);
  const left=Math.max(0,Math.ceil(120-r.t));
  label(String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'),320,25,17,left<=10?'#ff5e5b':white);
  panel(448,10,86,28);
  for(let i=0;i<3;i++)heart(458+24*i,16,2,i<r.hp);
  panel(10,61,145,24);
  label(r.fever?'FEVER':r.combo+' COMBO',18,73,9,white,'left');
  const charge=r.fever?r.fever/7:r.combo/30;
  for(let i=0;i<10;i++){
    rect(74+5*i,69,4,8,'#414e79');
    rect(74+5*i,69,4*clamp(charge*10-i,0,1),8,r.fever?'#ffe662':i<5?'#5cedf5':gold);
  }
  label('×'+r.mult,138,73,11,gold);
  if(r.mount){
    const meta=rides[r.mount.ride];
    panel(10,112,145,30);
    label(meta.name,17,124,9,gold,'left');label(meta.ability,94,124,8);
    rect(17,133,130,3,'#465379');rect(17,133,130*r.mount.left/7,3,gold);
  }
  if(r.t<4.4&&!r.event)label('→ 달리기    ← 후진    SPACE 2단 점프',320,116,11,white,'center',4);
  if(r.fever>0)label('FEVER ×10   '+r.fever.toFixed(1)+'s',320,56,13,gold,'center',3);
  if(r.t>110)label('마감 임박',395,24,10,gold,'center',3);
  if(r.event){
    const e=r.event;
    panel(397,41,233,51);
    label(e.cast,513,52,8,'#94dfff');
    label(e.title,513,66,Math.min(11,218/e.title.length));label(e.caption,513,81,9,gold);
  }
}
function drawRun(r,t){
  city(r.scroll,t);c=back;
  rect(0,0,W,H,'#17225622');
  chartGrid(r);
  if(r.event&&!r.event.portrait){
    const up=r.event.trend>0,sgn=up?-1:1;
    const center=128+4*Math.sin(t*6);
    for(let i=0;i<3;i++){
      const y=center+(i-1)*sgn*19;
      for(const side of [-1,1]){
        line(304+side*30,y-sgn*14,304,y,ink,9);
        line(306+side*30,y-sgn*14+2,306,y+2,up?'#ff5366':'#47c9ff',5);
      }
    }
  }
  c=front;
  c.save();type.save();
  const sx=Math.round(r.shake*Math.sin(t*97)),sy=Math.round(r.shake*.65*Math.cos(t*134));
  c.translate(sx,sy);type.translate(sx,sy);
  speedLines(r);
  averages(r);
  for(let j=Math.floor(r.scroll/TILE);j*TILE-r.scroll<W;j++){
    const b=r.tiles[j],x=j*TILE-r.scroll;
    const u=reveal(b,t);
    if(u<1)blankCandle(x,t,j,r,u);
    if(!u)continue;
    const y=surface(r,b);
    c.globalAlpha=u*(2-u);
    const height=bodyHeight(b,y,u);
    candle(x,y,TILE,height,b.move>=0);
    c.globalAlpha=1;
    if(b.glow>t){
      c.globalAlpha=(b.glow-t)*.85;
      rect(x+3,y+2,TILE-6,height-3,b.tint);
      rect(x,y-3,TILE,5,white);
      for(let k=0;k<3;k++)line(x+10,y+5-k*11,x+16,y-k*11,b.tint,2);
      for(let k=0;k<3;k++)line(x+16,y-k*11,x+22,y+5-k*11,b.tint,2);
      c.globalAlpha=1;
    }
    if(b.move>=70&&u>.35){label('▲',x+TILE/2,y+17,11,white,'center',2);label('▲',x+TILE/2,y+26,11,white,'center',2)}
  }
  tape(r);
  for(const o of r.loot){
    const x=o.x-r.scroll,tile=r.at(x),ground=tile.y;
    if(o.type!=='cash'&&reveal(tile,t)<.35)continue;
    const y=(reveal(tile,t)?surface(r,tile):HORIZON)+(o.y-ground)+Math.sin(t*6+x*.02)*2;
    if(o.type==='ride'){ridePickup(o.ride,x,y,t);continue}
    if(o.launch&&t<o.launch+.32){
      const h=(t-o.launch)/.32;
      if(h>=0)coin(253+(x-253)*h,154+(y-154)*h-245*h*(1-h),t,1.3,true);
    }else if(o.type==='heart')heart(x-9,y-8,2);
    else coin(x,y,t,o.type==='cash'?1.3:1,o.type==='cash');
  }
  const p=r.p;
  const foot=Math.min(p.y-r.cam,screenY(r,r.at(p.x).y));
  const py=p.ground?surface(r,r.at(p.x)):foot;
  drawPursuit(r,py);
  if(r.jumpRing&&t-r.jumpRing.t<.24){
    const q=r.jumpRing,h=(t-q.t)/.24;
    c.globalAlpha=1-h;
    for(let i=0;i<44;i++){
      const a=i*Math.PI/22;
      rect(q.x-r.scroll+(9+24*h)*Math.cos(a),q.y-r.cam+(3+5*h)*Math.sin(a),4,2,'#adfcff');
    }
    c.globalAlpha=1;
  }
  if(!r.mount&&r.axis>0)for(let j=0;j<r.trail.length;j++){
    const q=r.trail[j];c.globalAlpha=.32*(1-j/r.trail.length);
    ant(q.x-r.scroll,q.y-r.cam,r.stride,1.5,!p.ground);
  }
  c.globalAlpha=1;
  if(r.axis<0&&r.speed>5&&p.ground&&!p.blocked){
    for(let i=0;i<4;i++){
      const drift=(t*70+i*7)%27;
      rect(p.x+11+drift,py-2-i%3*3,5-drift*.12,2,'#ffefca');
    }
  }
  if(r.axis>0&&!p.blocked){
    for(let i=0;i<3;i++)rect(p.x-36-((t*126+i*19)%24),py-10-i*6,10+3*i,1,'#fffcdf');
  }
  c.save();
  if(p.safe>0&&Math.floor(t*14)%2===0)c.globalAlpha=.48;
  if(r.mount)rider(r,py);
  else{
    const backing=r.axis<0&&r.speed>0;
    const gait=r.speed<1&&p.ground?.08:backing?(4-r.stride%4):r.stride;
    ant(p.x,py,gait,1.5,!p.ground,p.squash,p.safe>1.15,backing);
  }
  c.restore();
  if(p.blocked)label('SPACE!',Math.max(42,p.x),py-52,10,gold,'center',3);
  impactStar(r);
  r.dangers.forEach(d=>hazard(d,r));
  for(const f of r.fx){
    type.globalAlpha=c.globalAlpha=Math.min(1,f.life*5);
    if(f.text)label(f.text,f.x,f.y-r.cam,11,f.color,'center',3);
    else rect(f.x,f.y-r.cam,f.size,f.size,f.color);
  }
  c.restore();type.restore();
  if(r.flash>0){c.globalAlpha=r.flash*2;rect(0,0,W,H,r.fever?gold:'#ff2b46');c.globalAlpha=1}
  if(r.hp===1||r.fever){
    const color=r.fever?gold:'#ff3746';
    c.globalAlpha=.6+Math.sin(t*6)*.3;
    for(let i=0;i<2;i++){rect(0,i?H-4:0,W,4,color);rect(i?W-4:0,0,4,H,color)}
    c.globalAlpha=1;
  }
}

// Edge cues track the pursuer's actual hitbox. The bear stays hidden during
// the first warning, then climbs toward the ant for the final lunge.
function drawPursuit(r,py){
  const h=r.chase;
  if(!h.active&&h.x<=-36)return;
  const blink=.76+.23*Math.cos(h.age*27);
  c.save();
  if(h.active){
    c.globalAlpha=blink;
    const edge=c.createLinearGradient(0,0,70,0);
    edge.addColorStop(0,'#ff283d88');edge.addColorStop(1,'#ff283d00');
    rect(0,111,70,216,edge);rect(0,111,3,216,'#ff4254');
    const warningY=clamp(py-82,119,231);
    box(-3,warningY,65,19,ink,3);
    box(-3,warningY+2,63,15,'#ba1c3f',2);
    label('!  추격 주의',29,warningY+10,9,'#ffffff');
  }
  c.globalAlpha=1;
  if(h.x>-30){
    const floor=screenY(r,r.at(Math.max(0,h.x)).y);
    const lunge=clamp((h.x+23)/25,0,1);
    const foot=floor+(py-floor)*lunge;
    for(let i=0;i<4;i++)rect(h.x-42,foot-8-i*9,25,2,'#ff7842');
    bear(h.x,foot,r.t*1.3,3);
  }
  c.restore();
}
function impactStar(r){
  if(!r.shock)return;
  const a=(r.t-r.shock.t)/.24;
  if(a<0||a>=1)return;
  const x=r.shock.x,y=r.shock.y-r.cam;
  c.save();c.globalAlpha=1-a;
  for(let j=0;j<12;j++){
    const theta=j*Math.PI/6+.18,dirX=Math.cos(theta),dirY=Math.sin(theta);
    const inner=8+32*a,outer=inner+(1-a)*(j%3?11:28);
    line(x+inner*dirX,y+inner*dirY,x+outer*dirX,y+outer*dirY,j%2?'#fffbe5':'#ffb127',2);
  }
  if(a<.25)star(x,y,14,white);
  c.restore();
}
function speedLines(r){
  const power=r.fever?1:r.speedFX;
  if(power<.04)return;
  c.save();c.globalAlpha=power*(r.fever?.88:.62);
  for(let i=0;i<(r.fever?32:18);i++){
    const x=705-((r.scroll*2.9+i*131)%812),y=87+(i*67)%232;
    if(x>90&&x<509&&y>146&&!r.fever)continue;
    rect(x,y,(14+i%6*6)*power,i%5?1:2,r.fever?'#fff298':'#dcfaff');
  }
  c.restore();
}

function rideImage(id,x,y,height){
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  paintAsset(id,x,y,height,0);c.restore();
}
function ridePickup(id,x,y,t){
  const bob=Math.sin(5*t)*2;
  box(x-20,y-16+bob,40,32,ink,4);
  box(x-18,y-14+bob,36,28,gold,3);
  box(x-16,y-12+bob,32,24,'#293961',2);
  rideImage(id,x,y+8+bob,16);
  star(x+17,y-12+bob,3);
}
function rider(r,py){
  const {p,t,mount}=r;
  const id=mount.ride,meta=rides[id];
  const bob=p.ground?Math.sin(r.stride*12)*1.5:0;
  const y=py+bob;
  if(id==='rocket'&&!p.ground){
    rect(p.x-55,y-14,35,3,'#ff8138');rect(p.x-48,y-11,25,3,gold);
  }
  if(id==='carpet')for(let i=0;i<5;i++)star(p.x-46+(i*37+Math.floor(t*45))%90,y-6+(i%2)*6,2,gold);
  if(id!=='limo')rideImage(id,p.x,y,meta.height);
  ant(p.x+(id==='rocket'?2:-4),y-meta.seat,.08,1.22,true,0,p.safe>1.15);
  if(id==='limo')rideImage(id,p.x,y,meta.height);
}
