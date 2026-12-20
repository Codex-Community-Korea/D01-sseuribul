'use strict';
// Keep the decoded nodes alive. Showing an event must never assign a new src.
const portraitImages=new Map();
async function prepareGame(){
  const jobs=[];
  for(const [name,path] of Object.entries(assets)){
    if(path)jobs.push([name,path,img=>{img.dataset.asset=name;images[name]=img}]);
  }
  for(const [name,clip] of Object.entries(motions)){
    jobs.push([name,clip.src,img=>{clip.sheet=img}]);
  }
  for(const event of [...Object.values(EVENTS),herald]){
    jobs.push([event.id,event.portrait,img=>{
      img.id='portrait';img.alt='';img.hidden=true;
      portraitImages.set(event.id,img);
      if(event.hat)studioSheets.set(event.hat,studioSheet(event.hat,img));
    }]);
  }
  let completed=0,next=0;
  async function worker(){
    while(next<jobs.length){
      const [name,path,save]=jobs[next++];
      const img=new Image();
      img.src=path;
      try{
        await img.decode();
        if(!img.naturalWidth||!img.naturalHeight)throw Error('Empty image');
      }catch(error){throw new Error('이미지 준비 실패 · '+name,{cause:error})}
      save(img);
      completed++;
      bootStep(65+30*completed/jobs.length,'이미지 준비 중  '+completed+' / '+jobs.length);
    }
  }
  // Limit concurrent atlas decodes to avoid a spike in memory use.
  const checks=await Promise.allSettled([
    ...Array.from({length:4},worker),
    ...[400,700].map(async weight=>{
      const faces=await document.fonts.load(weight+' 16px Galmuri','개장');
      if(!faces.length)throw Error('Galmuri '+weight);
    })
  ]);
  const failed=checks.find(check=>check.status==='rejected');
  if(failed)throw failed.reason;
  bootStep(97,'차트 여는 중…');
  await warmArt();
  monument=mountain(summits.map(([id])=>portraitImages.get(id)));
  bootStep(100,'개장 준비 완료');
}
