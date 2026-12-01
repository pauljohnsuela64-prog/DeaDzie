import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
import {Client} from '@colyseus/sdk';
async function freePort(){const s=createServer();await new Promise((r,j)=>{s.once('error',j);s.listen(0,'127.0.0.1',r);});const p=s.address().port;await new Promise(r=>s.close(r));return p;}
async function waitFor(fn,ms=5000){const end=Date.now()+ms;while(Date.now()<end){const value=fn();if(value)return value;await delay(30);}throw new Error('Timed out waiting for multiplayer event');}
test('real WebSocket rooms: create, join, move, capacity, isolate and leave',{timeout:35000},async()=>{
 const port=await freePort();const child=spawn(process.execPath,['--experimental-strip-types','apps/server/src/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port)},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
 const rooms=[];
 try{
  await waitFor(()=>output.includes('DEADZIE_READY')||child.exitCode!==null,10000);assert.equal(child.exitCode,null,output);
  const c=new Client(`http://127.0.0.1:${port}`);const a=await c.create('survival',{name:'Alpha'});rooms.push(a);let wa; a.onMessage('world',v=>wa=v);
  const b=await c.joinById(a.roomId,{name:'Bravo'});rooms.push(b);let wb;b.onMessage('world',v=>wb=v);
  await waitFor(()=>wa?.players.length===2&&wb?.players.length===2);const p=wa.players.find(p=>p.id===a.sessionId);assert.equal(p.name,'Alpha');
  for(let i=0;i<5;i++){a.send('input',{x:1,z:0,sprint:false});await delay(55);}
  await waitFor(()=>wb.players.some(q=>q.id===a.sessionId&&Math.hypot(q.x-p.x,q.z-p.z)>.1));
  a.send('input',{x:0,z:0,sprint:false});
  const other=await c.create('survival',{name:'Other'});rooms.push(other);let wo;other.onMessage('world',v=>wo=v);await waitFor(()=>wo?.players.length===1);assert.equal(wo.players[0].name,'Other');assert.notEqual(other.roomId,a.roomId);
  for(const name of ['Charlie','Delta']){const r=await c.joinById(a.roomId,{name});rooms.push(r);r.onMessage('world',()=>{});}
  await waitFor(()=>wa?.players.length===4);await assert.rejects(c.joinById(a.roomId,{name:'Extra'}));await assert.rejects(c.joinById('missing-room',{name:'Extra'}));
  await b.leave();rooms.splice(rooms.indexOf(b),1);await waitFor(()=>wa?.players.length===3);assert.ok(!wa.players.some(q=>q.id===b.sessionId));
 }finally{await Promise.allSettled(rooms.map(r=>r.leave()));child.kill();}
});
