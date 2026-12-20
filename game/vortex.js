'use strict';
// Compose in a small pixel buffer so the light stays blocky even on the
// high resolution front canvas. The caller controls growth and opacity.
function drawHeavenVortex(x,y,radius,progress,t){
  if(!(radius>0))return;
  const size=120;
  let buffer=drawHeavenVortex.buffer;
  if(!buffer){
    buffer=document.createElement('canvas');
    buffer.width=264;buffer.height=176;
    drawHeavenVortex.buffer=buffer;
  }
  const g=buffer.getContext('2d');
  const tau=Math.PI*2,time=t+progress*progress*.32;
  g.clearRect(0,0,264,176);
  g.save();
  g.translate(132,88);
  g.rotate(-.18);
  function ellipse(rx,ry,color){
    g.fillStyle=color;g.beginPath();g.ellipse(0,0,rx,ry,0,0,tau);g.fill();
  }
  // A curved ribbon widens as it spirals out. Inner filaments rotate faster.
  function stream(phase,start,end,width,color){
    g.beginPath();
    for(let i=0;i<=42;i++){
      const u=start+(end-start)*i/42;
      const r=23+u*94;
      const a=phase+u*(3.9-1.3*u)-time*2.9;
      g.lineTo(r*Math.cos(a),(.95-.39*u)*r*Math.sin(a));
    }
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  ellipse(114,63,'#39218138');
  ellipse(91,54,'#37137090');
  const hues=['#4e4fff','#8344fa','#bd62ff','#5366ff','#b849fc','#367ffd'];
  for(let j=0;j<6;j++){
    const phase=j*tau/6;
    stream(phase,0,.91,15,'#6633fd33');
    stream(phase,0,.79,6,hues[j]+'9a');
    stream(phase-.05,.09,.58,2,hues[j]);
    stream(phase+.13,.31,.93,1,'#8fcaff88');
    stream(phase+.17,.02,.39,1,'#ffd7ff');
  }
  // Short tangential streaks fall through the same spiral as the dust.
  for(let j=0;j<116;j++){
    const u=1-((j*.618034+time*(.52+j%7*.039))%1);
    const r=23+u*99,a=j*2.4+u*3.2-time*2.9;
    const px=Math.round(Math.cos(a)*r),py=Math.round(Math.sin(a)*r*(1-.41*u));
    g.fillStyle=j%4===0?'#ffe283':j%3===0?'#c6dcff':'#b989ff';
    g.fillRect(px,py,j%5===0?2:1,1);
    if(j%5===0){
      g.fillStyle='#9560ff99';
      g.fillRect(px-Math.round(Math.sin(a)*3),py+Math.round(Math.cos(a)*2),2,1);
    }
  }
  // The far side is lensed above the horizon. The near side crosses in front.
  ellipse(40,39,'#ff822b25');
  ellipse(33,33,'#ffa94b4d');
  ellipse(29,29,'#ff5a17');
  ellipse(28,28,'#ffc230');
  ellipse(26,26,'#fff9b8');
  ellipse(24,24,'#000008');
  function belt(front){
    for(let i=-111;i<=111;i++){
      const d=Math.abs(i),u=1-d/111;
      const lens=1/(1+(i/29)**4);
      const arc=front?7*u+3*lens:-4*u-28*lens;
      const y=Math.round(arc);
      const heat=Math.sin(d*.45+time*16)*.5+.5;
      const h=Math.round((front?4:3)*u+heat);
      g.fillStyle='#ff6c2750';g.fillRect(i,y-h-3,1,2*h+7);
      g.fillStyle=front?'#ff7f23':'#dd671d';g.fillRect(i,y-h,1,h*2+1);
      g.fillStyle='#ffca48';g.fillRect(i,y-(h>>1),1,h+1);
      if(u>.16) {
        g.fillStyle='#fff9ca';g.fillRect(i,y,1,front&&h>2?2:1);
      }
      if(heat>.38&&u>.16){
        g.fillStyle='#ffe98b';g.fillRect(i,y+(front?1:-1)*(h+3),1,1);
      }
    }
  }
  belt(false);belt(true);
  g.restore();
  const k=radius/size;
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(buffer,x-132*k,y-88*k,264*k,176*k);
  c.restore();
}
