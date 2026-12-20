'use strict';
// Draw this scene once at native game resolution. Use the same team sprites
// as the events, with a fixed granite palette and light from the western sky.
const summits=[
  ['mars',151,125,34,5,95,102],
  ['steps',260,100,43,2,116,140],
  ['dividend',378,94,39,4,127,135],
  ['AI가 다했다. 그래픽카드나 받아라',491,120,44,3,119,128]
];
const granite=['#20213c','#3a3857','#56516b','#786b7c','#a08a89','#c6a58e','#e9c49a','#ffdfa9','#fff0c1'];
function ridgeSky(){
  const grad=c.createLinearGradient(0,0,0,235);
  ['#101734','#332b60','#995175','#f28760','#ffcf7c'].forEach((tone,i)=>grad.addColorStop(i/4,tone));
  rect(0,0,W,H,grad);
  for(let j=0;j<100;j++)rect(noise()*W,noise()*112,1,1,'#fff3cb99');
  for(let r=88;r>40;r-=10)disc(63,160,r,'#ffb15813');
  disc(63,160,40,'#ffeeb3');
  for(let i=0;i<52;i++){
    const x=noise()*W,y=66+noise()*110;
    for(let j=0;j<4;j++)rect(x-12*j,y+2*j,14+noise()*68,2,j===3?'#ffc27d88':'#a1527566');
  }
  for(let i=0;i<3;i++){
    let v=0;
    for(let x=0;x<W;x+=2){
      v=v*.94+noise()*5-2.5;
      const y=176+i*25+19*Math.cos(x*.036+i*4)+v;
      rect(x,y,2,H-y,['#ae5867','#793f63','#482f58'][i]);
    }
  }
}
function crag(cx,top,w){
  const left=Math.floor(cx-w);
  for(let i=0;i<w*2;i+=2){
    const a=(i-w)/w;
    const y=top+Math.abs(a)*52+Math.sin(i*.11)*5+noise()*4;
    const tone=clamp(Math.floor(3-a*2+Math.cos(i*.24)+noise()*2),0,6);
    for(let j=0;y+j<314;j+=3){
      const x=left+i+Math.round((j*.2)*a);
      const shade=clamp(tone-Math.floor(j/36)+(noise()>.88?1:0),0,7);
      rect(x,y+j,4,4,granite[shade]);
    }
  }
}
function carve(img,[,cx,top,sx,sy,sw,sh]){
  const width=118,h=Math.round(width*sh/sw);
  const source=layer(width,h,()=>c.drawImage(img,sx*img.width/200,sy*img.height/200,
    sw*img.width/200,sh*img.height/200,0,0,width,h));
  // Local file URLs can draw team GIFs but may not read their pixels.
  let pixels;
  try{pixels=source.getContext('2d').getImageData(0,0,width,h).data}
  catch(err){
    if(err.name!=='SecurityError')throw err;
    const relief=layer(width,h,()=>{
      c.filter='grayscale(1) contrast(1.18) sepia(.42)';
      c.drawImage(source,0,0);c.filter='none';
      c.globalCompositeOperation='source-atop';
      const light=c.createLinearGradient(0,0,width,h);
      light.addColorStop(0,'#ffe5b233');light.addColorStop(1,'#27204688');
      rect(0,0,width,h,light);
      c.globalCompositeOperation='destination-in';
      const edge=c.createLinearGradient(0,h*.78,0,h);
      edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0');
      rect(0,0,width,h,edge);
    });
    c.drawImage(relief,cx-width/2,top);return;
  }
  for(let x=0;x<width;x++){

    for(let y=0;y<h;y++){
      const i=4*(x+y*width);
      if(pixels[i+3]<124)continue;
      const u=x/width,v=y/h;
      if(v>.72&&Math.abs(u-.5)>.5-(v-.72)*.8)continue;
      const light=(pixels[i]*.28+pixels[i+1]*.6+pixels[i+2]*.12)/255;
      const grain=((x*71+y*13+x*y*7)%29)/29;
      const shade=0.7+light*6.9+(0.5-u)*2.7+grain*.48-Math.max(0,v-.8)*10;
      if(v>.84)c.globalAlpha=clamp((1-v)*6.25,0,1);
      rect(cx-width/2+x,top+y,1,1,granite[clamp(Math.floor(shade),0,8)]);
      c.globalAlpha=1;

    }

  }
}
function mountain(imgs){
  return layer(W,314,()=>{
    ridgeSky();
    crag(318,132,245);
    crag(130,176,91);crag(507,177,85);
    for(const [,x,y] of summits)crag(x,y+18,73);
    for(const i of [0,3,1,2])if(imgs[i])carve(imgs[i],summits[i]);
    for(let i=0;i<24;i++)crag(30+i*26,260-22*Math.sin(i*.137)+noise()*20,25+noise()*22);
    const fade=c.createLinearGradient(0,202,0,302);
    fade.addColorStop(0,'#100e2900');fade.addColorStop(1,'#090f23');
    rect(0,202,W,112,fade);
    for(let x=0;x<W;x+=3){
      const y=281+14*Math.sin(x*.027)+noise()*18;
      const h=5+noise()*22;
      for(let i=0;i<h;i+=2)rect(x-i*.2,y+i,1+i*.4,2,'#0b1126');
      rect(x,y+h,2,40,'#0b1126');
    }
  });
}
let monument=mountain([]);
Promise.all(summits.map(async ([id])=>{
  const img=new Image();img.src=EVENTS[id].portrait;
  try{await img.decode();return img}catch{return null}
})).then(imgs=>{monument=mountain(imgs)});
function notice(){
  rect(0,0,W,H,'#070c1b');
  star(320,82,6,gold);
  label('이 게임은 풍자를 위해 만든 창작물입니다.',320,125,15,white);
  label('등장인물은 모두 허구의 캐릭터입니다.',320,163,13,'#d0daee');
  label('실제 인물을 떠올리게 하는 대사와 사건도 게임을 위해 지어냈습니다.',320,186,11,'#d0daee');
  label('게임 속 시세와 수익률은 가상입니다.',320,219,11,'#ffdf95');
  panel(239,266,162,32);
  label('클릭 또는 ENTER로 계속',320,282,10,white);
}
