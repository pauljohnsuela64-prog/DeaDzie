import {performance} from 'node:perf_hooks';
import {World} from '../packages/shared/src/multiplayer.ts';
const world=new World(()=>.25,undefined,{daySeconds:420,nightSeconds:180},100);
for(let i=0;i<4;i++)world.join(`bench-${i}`,`Benchmark ${i+1}`);
const ticks=6000;let maxMs=0,runChanges=0,previous=world.campaignRun;const t=performance.now();
for(let i=0;i<ticks;i++){
 const start=performance.now();for(let j=0;j<4;j++)world.input(`bench-${j}`,{x:i%120<60?1:-1,z:0,sprint:false});world.tick(50);for(let j=0;j<4;j++)JSON.stringify(world.snapshot(`bench-${j}`));maxMs=Math.max(maxMs,performance.now()-start);if(world.campaignRun!==previous){runChanges++;previous=world.campaignRun;}
}
const elapsed=performance.now()-t;console.log(JSON.stringify({node:process.version,scenario:'single room, 4 players, 6000 ticks, four serialized snapshots per tick; no network or browser',ticks,simulationSeconds:ticks*.05,elapsedMs:Math.round(elapsed),meanMsPerTick:+(elapsed/ticks).toFixed(3),maxMsPerTick:+maxMs.toFixed(3),campaignResets:runChanges},null,2));
