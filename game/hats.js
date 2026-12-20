'use strict';
// Build each 8-pose sheet as one layer. The portrait and its knit cap now
// share the same frame, mirror, alpha and pixel grid, including the brim.
const studioSheets=new Map();
function studioCap(kind){
  const ink='#221a30',white='#fffdf3';
  const [shadow,base,hi,glint]={
    pink:['#9d225e','#e23688','#ff68ac','#ffb0d1'],
    knit:['#816251','#c8a58a','#e9c8a4','#fff0c8'],
    ram:['#9c91ad','#d6d2e7','#fffafa','#ffffff'],
    bear:['#502936','#82402f','#ad6040','#e19258'],
    shark:['#125680','#168bc7','#42c6ee','#a0edff']
  }[kind];
  return layer(96,80,()=>{
    c.translate(48,32);
    function oval(x,y,w,h,color){
      for(let j=-h;j<=h;j++){
        const dx=Math.round(w*Math.sqrt(1-j*j/(h*h)));
        rect(x-dx,y+j,dx*2+1,1,color);
      }
    }
    function eye(x,y,r=3){
      disc(x,y,r,ink);rect(x-1,y-1,2,2,white);
    }
    const pair=[-1,1];
    if(kind==='pink'){
      for(const [x,hue] of [[-14,'#fecc46'],[-6,'#84e7ae'],[4,'#ff6899'],[13,'#76bcff']]){
        line(0,-9,x,-26+Math.abs(x)/3,ink,3);
        line(1,-9,x+1,-25+Math.abs(x)/3,hue,1);
      }
    }else if(kind==='knit'||kind==='bear'){
      for(const s of pair){
        const x=24*s;
        disc(x,-4,9,ink);disc(x,-4,7,hi);disc(x,-3,5,shadow);disc(x,-3,3,'#5c3a34');
      }
      if(kind==='knit'){
        line(-2,-10,-5,-18,ink,4);line(-1,-10,-4,-17,base,2);
      }
    }else if(kind==='shark'){
      for(let j=0;j<16;j++){
        rect(10-j,-23+j,j+2,1,ink);
        if(j>3)rect(13-j,-23+j,j-3,1,base);
      }
      for(const s of pair){
        line(25*s,14,38*s,33,ink,8);
        line(26*s+1,15,38*s+1,34,base,5);
      }
    }
    // The eyebrows slope up towards screen right. Wrap the cuff around
    // the temples and overlap the hair instead of balancing on its top.
    for(let x=-31;x<=31;x++){
      const top=Math.round(14-26*Math.sqrt(1-(x/31)**2));
      const hem=Math.round(23-x*.105+6*(x/31)**2);
      rect(x,top,1,hem-top+1,ink);
      if(Math.abs(x)>29)continue;
      const col=x>22?shadow:x<-20||x>9?base:hi;
      rect(x,top+2,1,hem-top-3,col);
      if((x+30)%4===0&&top<hem-12)rect(x,top+4,1,hem-top-11,base);
      const band=kind==='bear'?'#ffe2a0':hi;
      rect(x,hem-7,1,7,shadow);rect(x,hem-6,1,5,x>23?base:band);
      if((x+31)%4===0)rect(x,hem-6,1,4,x>17?shadow:kind==='bear'?'#e6ae70':base);
    }
    if(kind==='pink'){
      for(const x of [-18,-5]){
        disc(x,3,7,ink);disc(x,3,6,white);eye(x-1,4,4);
      }
      oval(-12,14,9,4,ink);oval(-12,14,7,3,'#ff903b');rect(-17,13,10,1,'#ffec8a');
    }else if(kind==='bear'){
      for(const x of [-17,0])eye(x,4);
      oval(-9,12,9,6,'#ffde9f');oval(-9,9,4,2,ink);
      line(-9,10,-9,14,ink);rect(-13,14,9,1,ink);
    }else if(kind==='ram'){
      for(const s of pair){
        const x=s*26;
        oval(x,-1,9,9,ink);oval(x,-1,7,7,'#965137');
        oval(x+s*2,1,4,4,'#5f332d');
        rect(x-4,-6,3,5,'#cb8460');
      }
      eye(-17,4);eye(0,3);oval(-9,13,9,6,ink);oval(-9,15,7,6,'#ef75a2');
      rect(-10,12,2,5,'#bf4776');rect(-14,13,2,2,'#ffb7d2');
    }else if(kind==='shark'){
      eye(-21,5,2);eye(8,3,2);
      oval(-7,12,14,5,ink);oval(-7,12,12,4,'#ce5367');
      for(let x=-17;x<=3;x+=5)for(let j=0;j<3;j++)rect(x+j,9+j,5-2*j,1,white);
    }else{
      for(let i=0;i<4;i++)rect(-16+i*6,-2,2,14,glint);
    }
  });
}
function studioSheet(kind,img){
  const cap=studioCap(kind);
  return layer(96*8,128,()=>{
    c.drawImage(img,0,32);
    for(let i=0;i<8;i++){
      const x=96*i;
      const center={pink:48,knit:51,ram:47,bear:48,shark:49}[kind];
      const nod=kind==='ram'&&i===3||kind==='knit'&&i>=4;
      c.save();c.beginPath();c.rect(x,0,96,128);c.clip();
      c.drawImage(cap,x+center-48,Number(nod));c.restore();
    }
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,101,0,126);
    fade.addColorStop(0,'#000');fade.addColorStop(.3,'#000e');fade.addColorStop(1,'#0000');
    rect(0,0,768,128,fade);
  });
}
function drawStudio(e,frame,x,y,size,left,opacity){
  let sheet=studioSheets.get(e.hat);
  if(!sheet){
    if(!portrait.complete||portrait.naturalWidth!==768)return;
    sheet=studioSheet(e.hat,portrait);
    studioSheets.set(e.hat,sheet);
  }
  type.save();type.imageSmoothingEnabled=false;type.globalAlpha=opacity;
  type.translate(x+(left?size:0),y);type.scale((left?-1:1)*size/96,size/96);
  type.drawImage(sheet,96*frame,0,96,128,0,-32,96,128);
  type.restore();
}
