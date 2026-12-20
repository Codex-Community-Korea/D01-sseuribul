'use strict';
// One GIF element shared by the attract screen and the live news overlay.
function showPortrait(e,x,y,size){
  if(!e?.portrait){portrait.hidden=true;return}
  const id=e.id+'-'+x;
  if(portrait.dataset.id!==id){
    portrait.dataset.id=id;
    portrait.src=e.portrait;portrait.alt=e.cast;
    Object.assign(portrait.style,{left:x/W*100+'%',top:y/H*100+'%',width:size/W*100+'%',height:size/H*100+'%'});
  }
  portrait.hidden=false;
}
function arcadeButton(x,y,w,name,color='#29dda1'){
  box(x,y+3,w,34,'#080f22',4);box(x,y,w,34,ink,4);
  box(x+2,y+2,w-4,30,'#fff2ab',3);
  box(x+3,y+3,w-6,28,'#13634d',2);
  rect(x+4,y+4,w-8,23,color);rect(x+6,y+4,w-12,2,'#ffffff8a');
  rect(x+5,y+24,w-10,3,'#0b162432');
  for(let j=0;j<6;j++)rect(x+15+j,y+10+j,2,12-2*j,ink);
  label(name,x+w/2+6,y+16,13,ink);
}
function secondary(x,y,w,text){
  panel(x,y,w,26,'#1b2c51');label(text,x+w/2,y+13,10,white);
}
function wordmark(){
  const words=['Make','Ants','Great','Again'];
  type.save();type.font='700 28px Galmuri';
  const widths=words.map(w=>type.measureText(w.slice(1)).width);
  let x=Math.round((W-4*49-3*12-widths.reduce((a,b)=>a+b,0))/2);
  type.textBaseline='alphabetic';type.textAlign='left';
  const cool=type.createLinearGradient(0,46,0,84);
  cool.addColorStop(0,'#ffffff');cool.addColorStop(.76,'#d0e8ff');cool.addColorStop(1,'#6696dc');
  for(let k=0;k<words.length;k++){
    const ch=words[k][0],tail=words[k].slice(1);
    const stamp=(pad,dx,dy,color)=>letters[ch].forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')rect(x+i*5+dx-pad,35+j*5+dy-pad,5+pad*2,5+pad*2,color);
    });
    stamp(2,2,5,'#050818');stamp(1,1,4,'#663200');stamp(1,1,2,'#bf6304');
    const gradient=c.createLinearGradient(0,35,0,80);
    for(const [p,col] of [[0,'#ffffc7'],[.12,'#ffed78'],[.49,'#ffde4a'],[.5,'#ffbe19'],[1,'#ff9412']])gradient.addColorStop(p,col);
    stamp(0,0,0,gradient);
    rect(x-2,91,49,6,'#110d18');rect(x,92,45,3,'#c87500');rect(x,92,45,1,'#fff481');
    type.lineJoin='round';type.strokeStyle='#060c1f';type.lineWidth=3;
    type.strokeText(tail,x+50,80);type.fillStyle='#36577e';type.fillText(tail,x+50,82);
    type.fillStyle=cool;type.fillText(tail,x+49,79);
    x+=Math.round(49+widths[k]+12);
  }
  type.restore();
}
function entry(y,name,primary){
  const h=primary?42:37;
  box(198,y-2,244,h+5,'#040817',3);
  rect(201,y,238,h,primary?'#885611':'#163e67');
  rect(201,y,238,h-5,primary?'#ffe699':'#75dffe');
  rect(203,y+2,234,h-9,primary?'#006345':'#0b233e');
  rect(205,y+4,230,h-13,primary?'#0ab473':'#15538a');
  rect(205,y+4,230,Math.floor((h-13)/2),primary?'#16cb86':'#2066a5');
  rect(205,y+4,230,2,primary?'#65f3b2':'#78c7ef');
  for(let j=0;j<18;j++)rect(212+j*12,y+h-4,1,3,'#08102666');
  const cy=y+h/2-2;
  if(primary){
    rect(258,cy-11,2,22,ink);rect(253,cy-7,12,14,ink);rect(255,cy-5,8,10,white);
    rect(258,cy-5,2,10,'#94f8c6');
  }else label('∞',243,cy,19,'#b0f6ff','center',2);
  label(name,330,cy,primary?19:15,white,'center',2.8);
}
function title(t,best){
  city(t*28,2+t%14,24);
  rect(0,0,W,H,'#03091783');
  for(let i=0;i<70;i++){
    const x=7+i*157%627,y=4+i*53%134;
    if(i%11===0)star(x,y,Math.round(1.5+Math.sin(t*3+i)),gold);
    else rect(x,y,1,1,i%3?'#8795b9':'#fff');
  }
  wordmark();
  label('개미를 다시 위대하게',320,112,15,'#ffdc68','center',3);
  label('주식 밈 롤러코스터 생존 액션',320,129,9,'#d8e6ff','center',2);
  entry(151,'챕터 입장',true);entry(200,'랜덤워크 모드',false);
  label('ENTER  챕터   ·   R  랜덤워크   ·   SPACE  점프',320,249,9,white,'center',2.5);
  label('최장 생존  '+stampTime(walkBest.time)+'     최고 종료 자산  '+won(walkBest.assets),320,265,9,gold,'center',2.5);
  secondary(267,278,106,'120초 도전');
  const y=316,offset=Math.floor(t*72);
  paintPlayer(126+Math.sin(t*.8)*17,y,{pose:'run',face:t%6<1.6?'glance':'classic',age:t*.64},120);
  const reel=['다시 위대하게','kospi','call','family','steps','rates','mars','우린 깐부잖아','reunion'];
  const e=EVENTS[reel[Math.floor(t/6)%reel.length]];
  if(t%6<5.1){
    showPortrait(e,493,215,101);
    const width=clamp(e.title.length*9+16,72,154);
    const x=Math.min(630-width,544-width/2);
    box(x+2,190,width,20,'#f54569',2);
    box(x,188,width,20,'#070f20',2);rect(x+2,190,width-4,16,'#fffef7');
    for(let i=0;i<5;i++)rect(539+i,206+i,10-2*i,1,'#fffef7');
    label(e.title,x+width/2,198,fitText(e.title,10,width-12),ink);
  }else showPortrait(null);
  rect(0,y,W,H-y,'#050c1b');
  for(let i=-1;i<31;i++){
    const x=i*22-offset%22,k=i+Math.floor(offset/22),up=k%5<2||k%7===3;
    const col=up?'#24df9b':'#ff486e';
    rect(x,y,21,9,col);rect(x,y,21,1,'#ffffff99');
    for(let j=0;j<3;j++)rect(x+9-j,y+(up?3+j:5-j),2+j*2,1,up?'#a4ffdb':'#b92a54');
    const v=4+(k*73%11);
    rect(x+1,357-v,18,v,up?'#143c39':'#3d1c30');
    rect(x+9,331,1,12,col+'78');rect(x+5,333+k%4,9,4,col+'78');
  }
  rect(0,327,W,1,'#264061');
  label('게임 내 가상 지표   ·   등장인물과 대사는 풍자를 위해 각색했습니다',320,350,8,'#fff1a1','center',2);
}
function chapterMenu(t,save){
  city(t*16,t,28);rect(0,0,W,H,'#060e28aa');
  label('CHAPTER   01',320,21,10,gold);
  label('검은 월요일',320,49,25,white,'center',4);
  label('15분 생존   /   자동 전진   /   구간마다 자동 저장',320,75,10,'#bbe6ff');
  for(let i=0;i<4;i++){
    const x=23+150*i,y=93,meta=stages[i],cx=x+72,active=(save?.stage??0)===i;
    box(x,y+3,143,157,'#060b22',5);box(x,y,143,156,active?gold:'#495e8d',5);
    box(x+2,y+2,139,152,'#101b38',4);
    rect(x+4,y+4,135,89,['#17344b','#443348','#2b2751','#431f3a'][i]);
    for(let j=0;j<12;j++)rect(x+7+j*11,y+89-(j*13%30),8,4+j*13%30,'#0c112752');
    label(i===3?'FINAL':'STAGE 0'+(i+1),cx,y+14,10,meta.tint);
    if(i<3)villain(meta.actor,'chase',t,cx,y+89);
    else {
      for(let j=0;j<3;j++){
        c.save();c.translate(cx+(j-1)*36,y+(j===1?70:87));c.scale(.72,.72);
        villain(['bear','reaper','pig'][j],'chase',t,0,0);c.restore();
      }
    }
    label(meta.name,cx,y+107,12,white);
    label(meta.skill,cx,y+125,9,meta.tint);
    label(stampTime(i*240)+' — '+stampTime(Math.min(900,(i+1)*240)),cx,y+143,9,'#b3c6ee');
    if(i<3){box(x+138,y+70,15,15,ink);label('▶',x+146,y+77,8,gold)}
    if(save&&i<save.stage)label('완료',x+120,y+14,8,'#79facd');
  }
  arcadeButton(224,268,192,save?'이어하기  '+stampTime(save.stage*240):'장 시작');
  secondary(28,274,84,'타이틀');
  if(save)secondary(477,274,134,'처음부터 도전');
  label(save?'체력 '+save.hp+'   ·   저장 자산 '+won(save.total):'SPACE 점프   ·   ↓ 급강하   ·   터치 화면은 왼쪽을 눌러 숙이기',320,328,10,'#e5efff','center',3);
}
function notice(t){
  city(t*4,t,30);rect(0,0,W,H,'#04091af2');
  for(let x=20;x<620;x+=12){
    rect(x,44,6,3,'#425576');rect(x,314,6,3,'#425576');
  }
  for(const x of [42,598])for(const y of [71,288])star(x,y,4,gold);
  label('M A G A     /     시 작 전   안 내',320,77,11,gold);
  label('이 게임의 인물과 대사, 시세는',320,118,15,white);
  label('풍자를 위해 각색한 허구입니다.',320,143,15,white);
  label('혹시라도 어떤 인물이 생각나신다면…',320,184,15,'#b5ceef');
  label('당신의 착각입니다!',320,222,28,gold,'center',4);
  arcadeButton(242,262,156,'메인으로');
}
