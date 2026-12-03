import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
import {nearestLoot} from '../packages/shared/src/loot.ts';
import {Client} from '@colyseus/sdk';
async function freePort(){const s=createServer();await new Promise((r,j)=>{s.once('error',j);s.listen(0,'127.0.0.1',r);});const p=s.address().port;await new Promise(r=>s.close(r));return p;}
async function waitFor(fn,ms=5000){const end=Date.now()+ms;while(Date.now()<end){const value=fn();if(value)return value;await delay(30);}throw new Error('Timed out waiting for multiplayer event');}
test('real WebSocket rooms: create, join, loot, drop, consume, combat, move, capacity, isolate and leave',{timeout:35000},async()=>{
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_DAY_SECONDS:'420',DEADZIE_NIGHT_SECONDS:'180',DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
 const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Alpha'});rooms.push(a);let wa; a.onMessage('world',v=>wa=v);
  const b=await c.joinById(a.roomId,{name:'Bravo'});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2);const p=wa.players.find(p=>p.id===a.sessionId);assert.equal(p.name,'Alpha');
  assert.deepEqual(wa.inventory,[]);assert.deepEqual(wb.inventory,[]);
  for(const item of ['burger','katana','m4','sniperAmmo']){assert.ok(wa.loot.some(l=>l.item===item));assert.ok(wb.loot.some(l=>l.item===item));}
  assert.equal(wa.zombies.length,6);assert.deepEqual(wa.zombies,wb.zombies);
  a.send('equip','shotgun');a.send('attack',{damage:999});await delay(120);
  assert.equal(wa.players.find(q=>q.id===a.sessionId).equipped,'fists');assert.equal(wa.players.find(q=>q.id===a.sessionId).attackCooldown,0);
  a.send('attack',null);await waitFor(()=>wb.players.find(q=>q.id===a.sessionId).attackCooldown>0);
  assert.equal(wb.players.find(q=>q.id===b.sessionId).vitals.health,100);
  const cache=nearestLoot(p,wa.loot);assert.ok(cache,'spawn route has nearby loot');
  const far=wa.loot.find(l=>Math.hypot(l.x-p.x,l.z-p.z)>5);assert.ok(far);
  a.send('pickup',far.id);await delay(160);assert.ok(wa.loot.some(l=>l.id===far.id));assert.deepEqual(wa.inventory,[]);
  a.send('pickup',cache.id);a.send('pickup',cache.id);
  await waitFor(()=>wa.inventory.some(s=>s.item===cache.item)&&!wb.loot.some(l=>l.id===cache.id));
  assert.deepEqual(wa.inventory,[{item:cache.item,quantity:1}]);assert.deepEqual(wb.inventory,[]);
  a.send('drop',cache.item);await waitFor(()=>wa.inventory.length===0&&wb.loot.some(l=>l.id!==cache.id&&l.item===cache.item&&l.x===p.x&&l.z===p.z));

  // Spawn-route caches guarantee bread or water, allowing a deterministic consume test.
  assert.ok(['bread','water'].includes(cache.item));
  const dropped=wb.loot.find(l=>l.id!==cache.id&&l.item===cache.item&&l.x===p.x&&l.z===p.z);
  a.send('pickup',dropped.id);await waitFor(()=>wa.inventory.length===1);
  const key=cache.item==='bread'?'hunger':'thirst';
  await waitFor(()=>wa.players.find(q=>q.id===a.sessionId).vitals[key]<99.9);
  const prev=wa.players.find(q=>q.id===a.sessionId).vitals[key];
  b.send('consume',cache.item);a.send('consume',{item:cache.item,health:999});await delay(120);
  assert.equal(wa.inventory[0].quantity,1);assert.deepEqual(wb.inventory,[]);
  a.send('consume',cache.item);a.send('consume',cache.item);
  await waitFor(()=>wa.inventory.length===0&&wa.players.find(q=>q.id===a.sessionId).vitals[key]>prev);
  await waitFor(()=>wb.players.find(q=>q.id===a.sessionId).vitals[key]>prev);
  assert.ok(wb.players.find(q=>q.id===b.sessionId).vitals[key]<100);
  for(let i=0;i<5;i++){a.send('input',{x:1,z:0,sprint:true});await delay(55);}
  await waitFor(()=>wb.players.find(q=>q.id===a.sessionId).vitals.stamina<100);

  await waitFor(()=>wb.players.some(q=>q.id===a.sessionId&&Math.hypot(q.x-p.x,q.z-p.z)>.1));
  a.send('input',{x:0,z:0,sprint:false});
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);await waitFor(()=>wo?.players.length===1);assert.equal(wo.players[0].name,'Other');assert.notEqual(other.roomId,a.roomId);
  for(const name of ['Charlie','Delta']){const r=await c.joinById(a.roomId,{name});rooms.push(r);r.onMessage('world',()=>{});}
  await waitFor(()=>wa?.players.length===4);await assert.rejects(c.joinById(a.roomId,{name:'Extra'}));await assert.rejects(c.joinById('missing-room',{name:'Extra'}));
  await b.leave();rooms.splice(rooms.indexOf(b),1);await waitFor(()=>wa?.players.length===3);assert.ok(!wa.players.some(q=>q.id===b.sessionId));
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});

test('real WebSocket rooms synchronize dusk, night reinforcements and dawn',{timeout:35000},async()=>{
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_DAY_SECONDS:'4',DEADZIE_NIGHT_SECONDS:'3',DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
 const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Alpha'});rooms.push(a);let wa;a.onMessage('world',v=>wa=v);
  const b=await c.joinById(a.roomId,{name:'Bravo'});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2);
  assert.equal(wa.clock.daySeconds,4);assert.equal(wb.clock.nightSeconds,3);
  await waitFor(()=>wa?.clock.period==='night'&&wb?.clock.period==='night',9000);
  assert.equal(wa.clock.day,wb.clock.day);assert.ok(wa.zombies.length>6);assert.deepEqual(wa.zombies.map(z=>z.id),wb.zombies.map(z=>z.id));
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);await waitFor(()=>wo?.clock);assert.equal(wo.clock.day,1);assert.equal(wo.clock.period,'day');assert.equal(wo.zombies.length,6);
  await waitFor(()=>wa?.clock.day===2&&wa?.clock.period==='day'&&wb?.clock.day===2&&wb?.clock.period==='day',10000);assert.equal(wa.zombies.length,6);assert.equal(wb.zombies.length,6);
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});

test('real WebSocket rooms synchronize construction and atomically debit only the builder',{timeout:35000},async()=>{
 const {canReach}=await import('../packages/shared/src/loot.ts');const {validatePlacement}=await import('../packages/shared/src/construction.ts');
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_DAY_SECONDS:'420',DEADZIE_NIGHT_SECONDS:'180',DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Builder'});rooms.push(a);let wa,result;a.onMessage('world',v=>wa=v);a.onMessage('build-result',v=>result=v);
  const b=await c.joinById(a.roomId,{name:'Friend'});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);b.onMessage('build-result',()=>{});
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2);const p=wa.players.find(p=>p.id===a.sessionId);
  a.send('build',{kind:'table',x:999,z:999,rotation:0});await waitFor(()=>result==='Invalid placement');assert.deepEqual(wa.structures,[]);
  const caches=wa.loot.filter(l=>['wood','scrap'].includes(l.item)&&canReach(p,l));assert.ok(caches.filter(l=>l.item==='wood').length>=3&&caches.some(l=>l.item==='scrap'));
  for(const l of caches)a.send('pickup',l.id);
  await waitFor(()=>wa.inventory.reduce((n,s)=>n+s.quantity,0)===caches.length);
  let placement;for(let x=Math.ceil((p.x-4)*2)/2;x<=p.x+4&&!placement;x+=.5)for(let z=Math.ceil((p.z-4)*2)/2;z<=p.z+4&&!placement;z+=.5){const q={kind:'table',x,z,rotation:0};if(!validatePlacement(q,p,wa.inventory,wa.structures,[...wa.players,...wa.zombies,...wa.recruits.filter(n=>n.health>0)],wa.loot))placement=q;}
  assert.ok(placement);a.send('build',placement);a.send('build',placement);
  await waitFor(()=>wa.structures.length===1&&wb.structures.length===1&&wa.inventory.reduce((n,s)=>n+s.quantity,0)===caches.length-4);
  assert.deepEqual(wa.structures,wb.structures);assert.deepEqual(wb.inventory,[]);assert.equal(wa.structures[0].health,100);
  a.send('repair',wa.structures[0].id);await waitFor(()=>result==='No damage to repair');assert.equal(wa.inventory.reduce((n,s)=>n+s.quantity,0),caches.length-4);
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);await waitFor(()=>wo?.structures);assert.deepEqual(wo.structures,[]);
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});

test('real WebSocket rooms synchronize recruitment, authorize commands and release on leave',{timeout:35000},async()=>{
 const {lineClear}=await import('../packages/shared/src/construction.ts');
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_DAY_SECONDS:'420',DEADZIE_NIGHT_SECONDS:'180',DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Rescuer'});rooms.push(a);let wa,ra;a.onMessage('world',v=>wa=v);a.onMessage('recruit-result',v=>ra=v);
  const b=await c.joinById(a.roomId,{name:'Friend'});rooms.push(b);let wb,rb;b.onMessage('world',v=>wb=v);b.onMessage('recruit-result',v=>rb=v);
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2);assert.equal(wa.recruits.length,4);
  const self=()=>wa.players.find(p=>p.id===a.sessionId);const p=self();
  const n=wa.recruits.filter(n=>lineClear(p,n)).sort((x,y)=>Math.hypot(p.x-x.x,p.z-x.z)-Math.hypot(p.x-y.x,p.z-y.z))[0];assert.ok(n);
  a.send('recruit',n.id);await waitFor(()=>ra==='Move closer to the survivor');
  for(let i=0;i<150;i++){const q=self(),dx=n.x-q.x,dz=n.z-q.z,d=Math.hypot(dx,dz);if(d<2.1)break;a.send('input',{x:dx/d,z:dz/d,sprint:false});await delay(55);}
  a.send('input',{x:0,z:0,sprint:false});assert.ok(Math.hypot(self().x-n.x,self().z-n.z)<2.5);
  a.send('recruit',n.id);await waitFor(()=>wa.recruits.find(q=>q.id===n.id)?.owner===a.sessionId&&wb.recruits.find(q=>q.id===n.id)?.owner===a.sessionId);assert.match(ra,/^Recruited/);
  b.send('command',{id:n.id,order:'stay'});await waitFor(()=>rb==='Survivor unavailable');assert.equal(wb.recruits.find(q=>q.id===n.id).order,'follow');
  b.send('recruit',n.id);await waitFor(()=>rb==='Survivor unavailable');a.send('command',{id:n.id,order:'defend'});await waitFor(()=>wa.recruits.find(q=>q.id===n.id).order==='defend'&&wb.recruits.find(q=>q.id===n.id).order==='defend');
  a.send('transfer',{id:n.id,item:'bat'});await waitFor(()=>ra==='Item not owned');assert.deepEqual(wa.inventory,[]);
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);await waitFor(()=>wo?.recruits);assert.ok(wo.recruits.every(q=>q.owner===null));
  await a.leave();rooms.splice(rooms.indexOf(a),1);await waitFor(()=>wb.recruits.find(q=>q.id===n.id)?.owner===null);assert.equal(wb.recruits.find(q=>q.id===n.id).order,'stay');
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});

test('real WebSocket campaign victory freezes both clients and restart retains roster while isolating other rooms',{timeout:35000},async()=>{
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_DAY_SECONDS:'4',DEADZIE_NIGHT_SECONDS:'3',DEADZIE_CAMPAIGN_DAYS:'1'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Alpha'});rooms.push(a);let wa;a.onMessage('world',v=>wa=v);
  const b=await c.joinById(a.roomId,{name:'Bravo'});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2&&wo?.campaign.run===1);
  a.send('restart',null);await delay(150);assert.equal(wa.campaign.run,1);
  const p=wa.players.find(p=>p.id===a.sessionId),cache=nearestLoot(p,wa.loot);assert.ok(cache);a.send('pickup',cache.id);await waitFor(()=>wa?.inventory.length===1);
  await waitFor(()=>wa?.campaign.status==='victory'&&wb?.campaign.status==='victory',14000);
  assert.deepEqual(wa.campaign,wb.campaign);assert.equal(wa.campaign.daysSurvived,1);assert.equal(wa.campaign.reward,'1-Day Survivor');assert.deepEqual(new Set(wa.campaign.winners),new Set([a.sessionId,b.sessionId]));
  const frozen=wa.players.find(p=>p.id===a.sessionId);a.send('input',{x:1,z:0,sprint:true});a.send('restart',{force:true});await delay(250);assert.equal(wa.campaign.run,1);assert.deepEqual(wa.players.find(p=>p.id===a.sessionId),frozen);
  a.send('restart',null);await waitFor(()=>wa?.campaign.run===2&&wb?.campaign.run===2);
  assert.equal(wa.campaign.status,'active');assert.equal(wb.campaign.daysSurvived,0);assert.deepEqual(wa.inventory,[]);assert.deepEqual(wb.inventory,[]);assert.equal(wa.players.length,2);assert.equal(wa.structures.length,0);assert.equal(wo.campaign.run,1);
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});

// Phase 10 — real server process restart, reserved identity, and private inventory.
import {mkdtemp,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join as pathJoin} from 'node:path';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
test('persistent room resumes after process restart with authenticated survivor and original bag',{timeout:60000},async()=>{
 const dir=await mkdtemp(pathJoin(tmpdir(),'deadzie-network-')),port=await freePort();let child,output='';const rooms=[];
 const stop=async()=>{if(child&&child.exitCode===null&&child.signalCode===null){const done=once(child,'exit');child.kill();await done;}child=undefined;};
 const start=async()=>{output='';child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_SAVE_DIR:dir,DEADZIE_DAY_SECONDS:'420',DEADZIE_NIGHT_SECONDS:'180',DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);};
 const token=randomBytes(32).toString('hex'),otherToken=randomBytes(32).toString('hex');
 try{
  await start();let c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Saved Alpha',token});rooms.push(a);let wa;a.onMessage('world',v=>wa=v);await waitFor(()=>wa?.selfId&&wa?.saveId);
  const id=wa.selfId,saveId=wa.saveId,oldRoom=a.roomId;assert.notEqual(id,a.sessionId);const p=wa.players.find(p=>p.id===id);const cache=nearestLoot(p,wa.loot);assert.ok(cache);
  a.send('pickup',cache.id);await waitFor(()=>wa.inventory.length===1);const inventory=wa.inventory;let saved;a.onMessage('save-result',v=>saved=v);a.send('save',null);await waitFor(()=>saved==='World saved');assert.ok((await readdir(dir)).includes(saveId+'.json'));
  await assert.rejects(c.joinById(oldRoom,{name:'Duplicate',token,resumeId:saveId}));
  await a.leave();rooms.splice(rooms.indexOf(a),1);await stop();await start();c=new Client(`http://127.0.0.1:${port}`);
  await assert.rejects(c.create('survival',{name:'Intruder',token:otherToken,resumeId:saveId}));
  const b=await c.create('survival',{name:'Renamed',token,resumeId:saveId});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);await waitFor(()=>wb?.selfId===id);assert.equal(wb.saveId,saveId);assert.equal(wb.players.find(p=>p.id===id).name,'Saved Alpha');assert.deepEqual(wb.inventory,inventory);assert.ok(!wb.loot.some(l=>l.id===cache.id));assert.equal(wb.campaign.targetDays,100);
  const ally=await c.joinById(b.roomId,{name:'New ally',token:otherToken});rooms.push(ally);let wally;ally.onMessage('world',v=>wally=v);await waitFor(()=>wally?.players.length===2);assert.deepEqual(wally.inventory,[]);assert.deepEqual(wb.inventory,inventory);
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));await stop();await rm(dir,{recursive:true,force:true});}
});

test('release message budget bounds action bursts without starving world snapshots',{timeout:20000},async()=>{
 const port=await freePort(),child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port),DEADZIE_CAMPAIGN_DAYS:'100'},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
 let room;
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  room=await new Client(`http://127.0.0.1:${port}`).create('survival',{name:'Rate test'});let snapshots=0,results=0;room.onMessage('world',()=>snapshots++);room.onMessage('build-result',()=>results++);
  await waitFor(()=>snapshots>0);const before=snapshots;
  for(let i=0;i<100;i++)room.send('build',null);
  await waitFor(()=>results>=24);await delay(250);assert.ok(results<100,'excess actions should not reach world');assert.ok(snapshots>before,'world updates must continue');
  const counted=results;await delay(1100);room.send('build',null);await waitFor(()=>results>counted);
 }finally{if(room)await room.leave().catch(()=>{});child.kill();}
});
