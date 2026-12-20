'use strict';
// Draw the landmark strips once. Near and distant buildings move at separate speeds.
function cityIndex(time,period){return Math.floor(time/period)%2}
function pixelPoly(points,color){
  const ys=points.map(p=>p[1]);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
    const cuts=[];
    points.forEach(([x1,y1],i)=>{
      const [x2,y2]=points[(i+1)%points.length];
      if((y1>y)!==(y2>y))cuts.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)));
    });
    cuts.sort((a,b)=>a-b);
    for(let j=0;j<cuts.length;j+=2)rect(cuts[j],y,cuts[j+1]-cuts[j],1,color);
  }
}
function namsan(){
  const deep='#33437b',pale='#fff0cd';
  rect(90,114,9,71,deep);rect(93,114,5,71,'#aaaedd');rect(96,115,2,65,pale);
  rect(93,47,2,65,deep);rect(92,67,5,29,'#edf0f3');
  for(let i=0;i<4;i++)rect(92,67+i*8,5,4,'#fa4d4b');
  rect(88,89,13,12,deep);rect(91,91,8,4,pale);
  for(const [y,w] of [[97,24],[101,30],[114,24],[118,16],[135,15]]){
    box(94-w/2,y,w,5,deep,1);rect(96-w/2,y,w-3,2,'#ffd6b5');
  }
  rect(81,105,26,9,deep);
  for(let i=83;i<107;i+=4)rect(i,106,3,5,i<94?'#7aa0cd':'#ff995c');
  for(let x=0;x<240;x+=3){
    const h=157+Math.abs(90-x)*.42+Math.sin(x/14)*4;
    rect(x,h,3,130,'#306883');rect(x,h+6+noise()*7,3,110,'#214875');
    if(noise()>.42)rect(x,h-3,3,6,'#35767a');
  }
  line(0,166,85,143,deep);
  for(const x of [22,54]){
    const y=162-Math.floor(x*.27);
    rect(x,y,2,6,deep);box(x-4,y+5,10,8,deep,1);rect(x-3,y+6,8,3,'#ffe6c4');rect(x-3,y+10,8,2,'#ff6461');
  }
}
function lotte(){
  for(let y=55;y<300;y++){
    const v=(y-55)/180,w=5+Math.floor(v*23-v*v*5);
    rect(541-w,y,w*2,1,'#384783');
    rect(542-w,y,w-1,1,'#588cc4');rect(541,y,w-1,1,'#a0cae6');
    for(let j=1;j<w;j+=4){
      rect(541-j,y,1,1,'#96c7e9');rect(541+j,y,1,1,'#788ec4');
    }
    if(y%5===0)rect(542-w,y,w*2-2,1,'#e8e6eb8a');
    if(y<89){const gap=Math.ceil((89-y)*.1);rect(541-gap,y,2*gap,1,'#add4fd')}
    rect(540+w,y,2,1,'#ffecb4');
  }
  line(535,55,538,51,'#334375',2);line(545,55,544,50,'#fcdfac',2);
}
function palace(x,y){
  c.save();c.translate(x,y);
  const roof='#182f54';
  for(let k=0;k<2;k++){
    const w=34+k*13,h=k*25;
    rect(-w+9,h+6,w*2-18,23,'#9d3d3b');
    for(let j=13-w;j<w-10;j+=10){
      rect(j,h+10,7,13,'#285560');rect(j+1,h+12,5,8,'#ffbc73');
      rect(j+3,h+12,1,9,roof);rect(j-2,h+9,1,14,'#fd8670');
    }
    rect(-w+3,h+5,w*2-6,5,'#287371');
    for(let j=5-w;j<w-5;j+=5)rect(j,h+6,2,2,'#ffdc90');
    pixelPoly([[-w-6,h-4],[-w+4,h],[-w+18,h-10],[w-18,h-10],[w-4,h],[w+6,h-4],[w-1,h+5],[w-9,h+6],[-w+9,h+6],[-w+1,h+5]],roof);
    for(let j=17-w;j<=w-17;j+=4)line(j,h-9,Math.round(j*1.38),h+1,'#435579');
    rect(-w+16,h-11,2*w-32,2,'#67849b');
    rect(-w+6,h+4,2*w-12,1,'#ffc77a');
  }
  rect(-40,48,80,7,'#adb7c8');rect(-46,55,92,8,'#737999');
  rect(-46,63,92,55,'#565887');
  for(let j=0;j<10;j++)for(let i=-45;i<40;i+=10)rect(i+(j%2)*4,63+j*5,9,4,'#8588aa');
  for(let i=-30;i<=30;i+=30){box(i-8,64,17,35,'#22284b',4);rect(i-8,73,17,26,'#22284b')}
  c.restore();
}
function empire(){
  const deep='#2f2d5c';
  rect(92,37,2,48,'#413860');rect(91,52,4,29,deep);rect(89,65,8,18,'#ef9b68');
  for(const [w,y] of [[14,76],[22,84],[30,97],[40,139],[50,165],[66,188]]){
    rect(93-w/2,y,w,300-y,deep);
    rect(93-w/2,y,w-3,3,'#efa876');
    for(let i=2;i<w-1;i+=4){
      rect(93-w/2+i,y+3,2,300-y,i<w/2?'#6d547d':'#c4776f');
      for(let j=y+5;j<300;j+=6)if(noise()>.58)rect(93-w/2+i-1,j,1,3,'#ffdc79');
    }
  }
  star(93,36,2,'#ff925c');
}
function liberty(){
  const edge='#153b55',dark='#205969',mid='#359687',light='#80d3ab',sun='#ffedb3';
  c.save();c.translate(515,139);
  const poly=pixelPoly;
  // Crown, neck and face, raised torch, tablet and draped robe.
  poly([[-17,63],[-11,31],[-16,20],[-28,-9],[-29,-31],[-21,-31],[-18,-11],[-6,5],[7,6],[14,16],[22,20],[18,32],[10,35],[17,61],[20,69],[-20,69]],edge);
  poly([[-26,-28],[-22,-28],[-20,-9],[-6,8],[-11,17],[-26,-9]],light);
  poly([[-23,-30],[-21,-29],[-18,-9],[-8,3],[-11,9],[-23,-9]],mid);
  poly([[-16,64],[-9,29],[-14,15],[-16,1],[-7,7],[7,8],[14,18],[9,30],[15,65]],mid);
  poly([[-15,6],[-7,12],[9,10],[-11,29],[-8,17]],light);
  poly([[-5,27],[10,14],[5,26],[-1,31],[-7,64],[-12,64]],dark);
  poly([[4,27],[10,26],[14,63],[3,59]],dark);
  poly([[-3,35],[1,29],[0,65],[-7,65]],light);
  line(-11,35,-16,63,light,2);line(3,40,7,62,mid,2);
  poly([[8,12],[19,6],[24,23],[11,30]],edge);
  poly([[10,13],[18,9],[21,22],[13,26]],light);
  rect(16,20,6,4,mid);
  rect(-5,-5,10,16,dark);box(-8,-14,16,19,edge,3);box(-6,-10,11,14,mid);
  rect(-5,-8,5,9,light);rect(-5,-6,3,2,edge);rect(1,-6,3,2,edge);rect(-2,0,4,1,dark);
  for(let i=-3;i<=3;i++){
    const rad=i*.46;
    const tip=[Math.round(Math.sin(rad)*21),-10-Math.round(Math.cos(rad)*20)];
    poly([[-3,-11],tip,[3,-11],[0,-7]],dark);
  }
  box(-9,-15,18,5,light,1);rect(-8,-11,16,2,dark);
  for(let i=-6;i<=6;i+=4)rect(i,-14,2,3,edge);
  rect(-27,-40,5,15,edge);rect(-26,-40,2,13,light);
  rect(-31,-40,13,4,edge);rect(-32,-42,15,3,light);
  disc(-25,-48,13,'#ffcb6044');disc(-25,-48,6,'#ff9a2c');
  poly([[-29,-43],[-29,-48],[-25,-53],[-26,-58],[-20,-50],[-22,-43]],sun);
  for(const [w,y] of [[41,64],[33,69],[38,77],[46,93],[54,99]]){
    rect(-Math.floor(w/2),y,w,21,'#363558');rect(-Math.floor(w/2),y,w,3,'#bb7866');
    for(let i=4;i<w-3;i+=6)rect(i-Math.floor(w/2),y+4,3,16,'#695065');
  }
  rect(-27,118,54,56,'#363558');
  c.restore();
}
function bridge(){
  const iron='#362b56';
  for(const x of [195,396]){
    rect(x-12,155,26,145,iron);rect(x-13,153,28,4,'#b87069');
    for(let k=-9;k<10;k+=12){box(x+k,163,8,33,'#b96670',3);rect(x+k,165,1,29,'#ffbf85')}
    rect(x,140,1,15,iron);rect(x+1,141,8,4,'#fc7764');
    for(const sign of [-1,1])for(let i=0;i<101;i++){
      const y=192-36*((100-i)/100)**2;
      rect(x+i*sign,y,1,2,iron);
      if(i%7===0)rect(x+i*sign,y,1,204-y,iron);
    }
  }
  rect(0,201,640,7,iron);
  for(let x=0;x<640;x+=10)rect(x,200,2,2,'#ffd890');
}
const sunset=layer(W,H,()=>{
  const grad=c.createLinearGradient(0,0,0,244);
  ['#221d61','#6940a2','#df608f','#ff966d','#ffdb91'].forEach((color,i)=>grad.addColorStop(i/4,color));
  rect(0,0,W,H,grad);
  for(let j=0;j<135;j++)rect(noise()*W,noise()*116,noise()*2+1,1,'#fff4ceb5');
  disc(442,144,61,'#ffc78444');disc(442,144,47,'#ffdf93');disc(442,144,41,'#fff7be');
  for(let i=0;i<6;i++)rect(390,147+i*6,110,i*.6+1,'#ffa476');
});
const landmarks=[
  layer(640,H,()=>{namsan();lotte();palace(432,174)}),
  layer(640,H,()=>{empire();bridge();liberty()})
];
function skylineScene(k,offset,time,running){
  const prefix=k?'ny':'seoul';
  if(paintBackground(prefix+'Sky',0)){
    paintBackground(prefix+'Far',offset*.12);
    paintBackground(prefix+'Near',offset*.32);
    return;
  }
  c.drawImage(k?sunset:sky,0,0);
  c.save();c.globalAlpha=k?.20:.085;
  scrollLayer(clouds,time*2.8);c.restore();
  scrollLayer(blocks[0],offset*.06);
  if(k)rect(0,156,W,210,'#cc585982');
  const shift=Math.round(10*Math.sin(offset*.0008));
  if(running)c.drawImage(landmarks[k],0,0,300,360,shift-150,0,300,360);
  c.drawImage(landmarks[k],0,0,300,360,shift+(running?101:0),0,300,360);
  c.drawImage(landmarks[k],300,0,340,360,300+shift,0,340,360);
  c.save();c.translate(0,66);
  scrollLayer(blocks[1],offset*.16);scrollLayer(blocks[2],offset*.32);c.restore();
  if(k)rect(0,213,W,150,'#3511474b');
  else rect(0,0,W,H,'#07112d2b');
}
const blendLayer=layer(W,H,()=>{});
function city(offset,time,period=18){
  c=back;c.imageSmoothingEnabled=false;
  if(paintBackground('sky',0)){
    paintBackground('far',offset*.12);paintBackground('near',offset*.32);
  }else{
    const k=cityIndex(time,period),fade=clamp((time%period)/1.1,0,1);
    if(time>=period&&fade<1){
      skylineScene(1-k,offset,time,period===18);
      c=blendLayer.getContext('2d');c.imageSmoothingEnabled=false;skylineScene(k,offset,time,period===18);c=back;
      c.globalAlpha=fade;c.drawImage(blendLayer,0,0);c.globalAlpha=1;
    }else skylineScene(k,offset,time,period===18);
  }
  c=front;c.imageSmoothingEnabled=false;
}
