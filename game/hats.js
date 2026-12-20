'use strict';
// The studio portraits share a 96px grid. Keep the brim above the glasses.
// Each accessory is baked once and follows the filmstrip, including mirroring.
function studioCap(colors,extra){
  const [deep,mid,light,shine]=colors;
  const edge='#17132b',ivory='#fffbea';
  return layer(88,52,()=>{
    c.translate(44,31);
    function oval(x,y,w,h,color){
      for(let j=-h;j<=h;j++){
        const dx=Math.round(w*Math.sqrt(1-j*j/(h*h)));
        rect(x-dx,y+j,dx*2+1,1,color);
      }
    }
    function eye(x,y){
      disc(x,y,6,edge);disc(x,y,5,ivory);disc(x-1,y,3,edge);rect(x-2,y-2,2,2,'#fff');
    }
    function stem(x,y,xx,yy,w,color){
      line(x-(w>>1),y-(w>>1),xx-(w>>1),yy-(w>>1),color,w);
    }
    // Irregular dome, with the far ear flap behind the character's hair.
    for(let j=-12;j<=18;j++){
      const w=Math.round(28*Math.sqrt(Math.max(0,1-((j-13)/25)**2)));
      const l=-w,r=w+2;
      rect(l,j,r-l+1,1,edge);
      if(j>-11)rect(l+2,j,r-l-3,1,deep);
      if(j>-10&&j<16)rect(l+3,j,r-l-7,1,j<0?light:mid);
      if(j>-9&&j<11)rect(r-8,j,4,1,mid);
    }
    box(-28,12,59,9,edge);box(-26,13,55,6,deep);
    rect(-24,13,47,3,light);rect(-21,13,12,2,shine);
    extra({oval,eye,stem,deep,mid,light,shine,edge,ivory});
  });
}
const studioCaps={
  fish:studioCap(['#b84523','#fb7b2c','#ffbd43','#fff09e'],({eye,stem,deep,mid,light,ivory,edge})=>{
    for(const w of [9,6,3])for(const y of [-8,13])
      stem(22,3,37,y,w,w===9?edge:w===6?deep:light);
    for(let x=-7;x<=9;x+=8){
      stem(x,-8,x+3,-14,6,edge);stem(x,-8,x+3,-14,3,mid);
    }
    for(let x=3;x<=13;x+=10){
      stem(x,-6,x+3,2,4,ivory);stem(x+3,2,x,10,4,ivory);
    }
    eye(-15,2);box(-32,6,10,6,edge);rect(-30,7,6,3,'#ff8077');
    stem(-3,6,7,9,5,deep);stem(-3,5,6,7,2,light);
  }),
  crab:studioCap(['#a41f42','#ed3848','#ff7656','#ffc8a2'],({eye,stem,deep,light,mid,edge})=>{
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        stem(side*25,i*6+1,side*(32+i),i*6+4,5,edge);
        stem(side*25,i*6+1,side*(32+i),i*6+4,2,light);
      }
      const x=side*32;
      stem(side*20,5,x,-6,7,edge);stem(side*20,5,x,-6,4,deep);
      disc(x,-10,9,edge);disc(x,-10,7,mid);
      for(let i=0;i<8;i++)rect(x-i+1,-11-i,2*i+1,1,edge);
      rect(x-5,-12,2,5,light);rect(x+4,-11,2,3,light);
      eye(side*10,-10);
    }
    rect(-5,4,10,2,edge);rect(-3,6,6,2,edge);
  }),
  bunny:studioCap(['#a35d9e','#efa5cd','#ffe1ee','#fff'],({oval,edge,ivory,mid})=>{
    for(const side of [-1,1]){
      const x=side*13;
      oval(x,-14,7,14,edge);oval(x,-14,5,12,ivory);oval(x,-15,3,9,mid);
      rect(x-4,3,8,2,edge);rect(x-3,5,6,1,edge);
      oval(x,9,4,2,'#ea6598');
    }
    oval(0,6,3,2,edge);rect(-1,8,2,3,edge);
  }),
  antlers:studioCap(['#9a235d','#e73587','#fa80aa','#ffdbdc'],({stem,edge,ivory})=>{
    for(const s of [-1,1]){
      for(const [w,color] of [[9,edge],[5,'#b96733'],[2,'#ffa959']]){
        stem(s*21,-2,s*35,-12,w,color);
        stem(s*35,-12,s*38,-22,w,color);
        stem(s*29,-8,s*28,-19,w,color);
      }
    }
    disc(-2,2,10,edge);disc(-2,2,8,'#ffb633');disc(-2,2,6,'#f58a20');
    rect(-6,0,9,2,ivory);rect(-3,-3,3,10,ivory);rect(-6,4,9,2,ivory);
  }),
  shark:studioCap(['#215596','#3e95dc','#86dff6','#d9fcff'],({eye,stem,edge,light,ivory})=>{
    for(let j=0;j<16;j++){
      rect(9-j,-24+j,j+2,1,edge);
      if(j>3)rect(12-j,-24+j,j-3,1,light);
    }
    for(const s of [-1,1]){
      eye(s*14,2);stem(s*8,-3,s*20,-7,3,edge);
    }
    box(-26,11,55,9,edge);rect(-24,12,51,6,'#cb2754');
    for(let x=-23;x<25;x+=7)for(let j=0;j<4;j++)rect(x+j,12+j,7-2*j,1,ivory);
  })
};
function drawStudioCap(e,frame,x,y,size,left,opacity){
  const hat=studioCaps[e.hat];
  if(!hat)return;
  const u=e.hat==='crab'?51:e.hat==='bunny'?47:49;
  const down=e.hat==='bunny'&&frame===3||e.hat==='crab'&&frame>=4;
  type.save();
  type.imageSmoothingEnabled=false;type.globalAlpha=opacity;
  type.translate(x+(left?size:0),y);
  type.scale((left?-1:1)*size/96,size/96);
  type.drawImage(hat,u-44,-31+Number(down));
  type.restore();
}
