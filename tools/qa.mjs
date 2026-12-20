import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const tools=new URL('./',import.meta.url);
for(const [file,...flags] of [
  ['input-test.mjs'],['player-test.mjs'],['flight-test.mjs'],['chapter-test.mjs'],['walk-test.mjs'],['market-test.mjs'],
  ['sim.mjs'],['sim.mjs','--qa'],['build.mjs','--check']
]){
  const path=fileURLToPath(new URL(file,tools));
  const result=spawnSync(process.execPath,[path,...flags],{stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
console.log('All gameplay checks passed. MAGA.html matches source.');
