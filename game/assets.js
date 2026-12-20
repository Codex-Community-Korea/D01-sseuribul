// Use project-relative PNG, animated GIF or WebP paths. Rebuild MAGA.html after edits.
const assets={
  bull:'assets/mounts/황소/황소.png',
  limo:'assets/mounts/리무진/리무진.png',
  rocket:'assets/mounts/로켓/로켓.png',
  carpet:'assets/mounts/지폐양탄자/지폐양탄자.png',
  bear_chase:'assets/villains/bear/chase_sheet.png',
  bear_throw:'assets/villains/bear/throw_sheet.png',
  bear_melee:'assets/villains/bear/melee_sheet.png',
  reaper_chase:'assets/villains/reaper/chase_sheet.png',
  reaper_throw:'assets/villains/reaper/throw_sheet.png',
  reaper_melee:'assets/villains/reaper/melee_sheet.png',
  pig_chase:'assets/villains/pig/chase_sheet.png',
  pig_throw:'assets/villains/pig/throw_sheet.png',
  pig_melee:'assets/villains/pig/melee_sheet.png',
  sky:'', far:'', near:'',
  seoulSky:'', seoulFar:'', seoulNear:'',
  nySky:'', nyFar:'', nyNear:''
};
const strips={};
const images={};
for(const [name,path] of Object.entries(assets)){
  if(!path)continue;
  const img=new Image();img.src=path;images[name]=img;
}
function paintAsset(name,x,base,height,time){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const {frames=1,fps=10}=strips[name]||{};
  const sw=img.naturalWidth/frames,sh=img.naturalHeight,w=Math.round(height*sw/sh);
  c.drawImage(img,Math.floor(time*fps)%frames*sw,0,sw,sh,Math.round(x-w/2),Math.round(base-height),w,height);
  return true;
}
function paintBackground(name,offset){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const w=Math.round(img.naturalWidth*H/img.naturalHeight);
  for(let x=-Math.floor(offset%w);x<W;x+=w)c.drawImage(img,x,0,w,H);
  return true;
}
