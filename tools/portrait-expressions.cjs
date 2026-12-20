// Pixel mouth sprites for the team's 96px portraits. Track the speaking poses
// separately so the eyes, fingers and props stay on their original frames.
// Each xy pair is the center in one frame, from left to right in timeline order.
const poses={
  3:['stern',6, '5339 5339 5339 5339 5339 5339 5339 5339'],
  5:['gasp',5,  '4543 4543 4444 4443 4444 4443 4543 4543'],
  9:['smile',6, '5047 4948 4848 4948 5047 4948 5047 5047'],
  10:['stern',7,'4647 4648 4448 4647 4647 4648 4647 4647',2],
  11:['gasp',6, '4945 4945 4845 4845 4845 4845 4945 4945'],
  18:['stern',7,'5051 5051 5051 5051 5051 5051 5051 5051'],
  21:['stern',6,'5652 5652 5552 5652 5652 5651 5552 5552'],
  22:['stern',7,'4551 4551 4350 4350 4350 4350 4551 4551'],
  23:['stern',6,'4448 4548 4547 4647 4646 4646 4547 4448'],
  26:['stern',6,'4451 4451 4451 4452 4552 4650 4451 4451'],
  27:['gasp',6, '4450 4450 4552 4551 4653 4650 4550 4450'],
  28:['stern',6,'4355 4355 4355 4355 4355 4453 4453 4355'],
  30:['smile',5,'4455 4455 4455 4557 4556 4554 4455 4455'],
  32:['stern',6,'4754 4855 4754 5055 4954 4853 4853 4754'],
  35:['stern',7,'4754 4954 4954 5053 5053 4854 4854 4754'],
  36:['gasp',6, '5655 5954 5954 5954 5955 5853 5154 5254'],
  37:['stern',7,'4555 4659 4659 4659 4658 4757 4555 4555'],
  39:['smile',6,'4855 4854 4854 4855 4855 4854 4854 4855'],
  40:['smile',6,'4554 4554 4855 4854 4953 4953 4653 4554',0],
  41:['smile',6,'4756 4756 4856 4755 4854 4854 4754 4755',0],
  44:['smile',6,'6051 6051 6051 6051 6051 6051 6051 6051'],
  45:['stern',7,'6052 5454 5354 5353 5651 5850 5850 6052'],
  46:['stern',7,'5949 5949 5949 5949 5947 5947 5949 5949'],
  48:['stern',6,'5845 5845 5845 5845 5845 5845 5845 5845',0],
  49:['stern',6,'4853 4853 4853 4853 4853 4853 4853 4853',0],
  50:['stern',7,'4853 4953 4853 4856 4856 4854 4853 4853',0],
  51:['stern',7,'5052 5052 5052 5052 5053 5052 5052 5052'],
  52:['smile',7,'4951 4951 4951 4952 4952 4951 4951 4951',0],
  53:['smile',7,'4850 4850 4850 4850 4850 4851 4850 4850',0],
  54:['smile',6,'5054 5053 5052 5053 5053 5053 5053 5054'],
  55:['stern',6,'5055 5054 4954 5053 5053 5053 5053 5055'],
  57:['gasp',6, '5054 5054 5053 5053 5053 5053 5053 5054'],
  58:['stern',6,'5054 5053 5053 5053 5053 5053 5053 5054']
};
const lips={
  stern:['....ppppp....','..pbbbbbbbp..','.bb..ppp..bb.','.p.........p.'],
  gasp: ['....pbbbp....','...pbbbbbp...','...pbbbbbp...','...pbaaabp...','....pbbbp....'],
  smile:['.p.........p.','.bb.......bb.','..pbbbbbbbp..','....ppppp....']
};
module.exports=function expression(key,frame,pixels,width){
  const spec=poses[Number(key.slice(-2))];
  if(!spec||width!==96)return;
  const [mood,radius,track,slope=-1]=spec,point=track.split(' ')[frame];
  if(!point)return;
  const x=Number(point.slice(0,2)),y=Number(point.slice(2));
  const stamp=lips[mood],index=(i,j)=>4*((y+j)*width+x+i);
  // Sample the cheek on the open side of the face for the small skin-tone backing.
  const cheek=(x>=50?-1:1)*(radius+2);
  const samples=[-3,-2,-1,0,1,2].map(j=>index(cheek,j)).sort((a,b)=>pixels[b]-pixels[a]);
  const skin=pixels.slice(samples[1],samples[1]+3);
  const palette={b:[81,42,38],p:[170,91,70],a:[226,115,105]};
  for(let i=-radius-1;i<=radius+1;i++){
    const u=i/radius;
    for(let j=-3;j<=4;j++){
      const a=index(i,j+Math.round(slope*u));
      const glyph=stamp[j+1]?.[Math.round(6+6*u)];
      const color=palette[glyph]||skin;
      const mix=palette[glyph] ? .9 : Math.max(0,Math.min(1,1.85-.7*u*u-.09*(j-.5)**2));
      const shade=palette[glyph]?1:1-.045*Math.abs(u)-.016*j;
      for(let k=0;k<3;k++)pixels[a+k]=Math.round(pixels[a+k]*(1-mix)+color[k]*mix*shade);
    }
  }
};
