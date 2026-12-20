// Use project-relative PNG, animated GIF or WebP paths. Rebuild MAGA.html after edits.
const assets={
  bull:'assets/mounts/황소/황소.png',
  limo:'assets/mounts/리무진/리무진.png',
  rocket:'assets/mounts/로켓/로켓.png',
  carpet:'assets/mounts/지폐양탄자/지폐양탄자.png',
  bull_move:'assets/mounts/animations-v1/bull/move.png',
  rocket_move:'assets/mounts/animations-v1/rocket/move.png',
  carpet_move:'assets/mounts/animations-v1/carpet/move.png',
  limo_move:'assets/mounts/animations-v1/limousine/move.png',
  limo_front:'assets/mounts/animations-v1/limousine/foreground.png',
  bear_chase:'assets/villains/bear/chase_sheet.png',
  bear_throw:'assets/villains/bear/throw_sheet.png',
  bear_melee:'assets/villains/bear/melee_sheet.png',
  reaper_chase:'assets/villains/reaper/chase_sheet.png',
  reaper_throw:'assets/villains/reaper/throw_sheet.png',
  reaper_melee:'assets/villains/reaper/melee_sheet.png',
  pig_chase:'assets/villains/pig/chase_sheet.png',
  pig_throw:'assets/villains/pig/throw_sheet.png',
  pig_melee:'assets/villains/pig/melee_sheet.png',
  pigShot:'assets/villains/pig/projectile.png',
  pigTrail:'assets/villains/pig/projectile-trail.png',
  reaperShot:'assets/villains/reaper/projectile.png',
  reaperTrail:'assets/villains/reaper/projectile-trail.png',
  targetDim:'assets/villains/bear/projectile-impact.png',
  targetHot:'assets/villains/bear/projectile-impact-active.png',
  sky:'', far:'', near:'',
  seoulSky:'', seoulFar:'', seoulNear:'',
  nySky:'', nyFar:'', nyNear:''
};
// Resample each mount size and each six-frame villain strip only once.
const scaledArt=new Map();
// Prepare expensive resizes before the first attack, one at a time.
async function warmArt(){
  for(const [key,img] of Object.entries(images)){
    if(!key.includes('_')&&!rides[key])continue;
    try{
      await img.decode();
      if(key.endsWith("_move")||key==="limo_front")continue;
      const sizes=rides[key]?[rides[key].height,16]:[key.startsWith('bear_')?86:83];
      for(const size of sizes){
        const h=size*3*(rides[key]?1:2);
        const w=rides[key]?3*Math.round(size*img.naturalWidth/img.naturalHeight):size*9;
        if(img.naturalWidth===w&&img.naturalHeight===h)continue;
        const id=key+'_'+w+'_'+h;
        if(scaledArt.has(id))continue;
        const sprite=await createImageBitmap(img,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});
        if(scaledArt.has(id))sprite.close();
        else scaledArt.set(id,sprite);
      }
    }catch{ /* older browsers use the synchronous draw path */ }
  }
}
function scaledImage(img,width,height){
  if(img.naturalWidth===width&&img.naturalHeight===height)return img;
  const key=img.dataset.asset+'_'+width+'_'+height;
  if(!scaledArt.has(key)){
    const surface=document.createElement('canvas');
    surface.width=width;surface.height=height;
    const ctx=surface.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,width,height);
    scaledArt.set(key,surface);
  }
  return scaledArt.get(key);
}
const strips={};
const images={};
for(const [name,path] of Object.entries(assets)){
  if(!path)continue;
  const img=new Image();img.dataset.asset=name;img.src=path;images[name]=img;
}
warmArt();
function paintAsset(name,x,base,height,time){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const {frames=1,fps=10}=strips[name]||{};
  const sw=img.naturalWidth/frames,sh=img.naturalHeight,w=Math.round(height*sw/sh);
  const frame=Math.floor(time*fps)%frames,frameW=w*3;
  const art=scaledImage(img,frameW*frames,height*3);
  c.drawImage(art,frame*frameW,0,frameW,height*3,Math.round(x-w/2),Math.round(base-height),w,height);
  return true;
}
function paintBackground(name,offset){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const w=Math.round(img.naturalWidth*H/img.naturalHeight);
  for(let x=-Math.floor(offset%w);x<W;x+=w)c.drawImage(img,x,0,w,H);
  return true;
}
