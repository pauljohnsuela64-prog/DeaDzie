import {cycleConfig} from '../../../packages/shared/src/clock.ts';
import { Server, Room } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { World, MAX_PLAYERS, TICK_MS } from '../../../packages/shared/src/multiplayer.ts';
import {randomUUID} from 'node:crypto';
import {SaveStore,playerIdentity,isSaveId} from './save-store.mjs';
import {MessageBudget,MAX_ACTIVE_ROOMS} from './release-policy.mjs';
const store=new SaveStore(),activeSaves=new Map();
class SurvivalRoom extends Room {
 maxClients=MAX_PLAYERS;
 world=new World(Math.random,undefined,cycleConfig(process.env.DEADZIE_DAY_SECONDS,process.env.DEADZIE_NIGHT_SECONDS),process.env.DEADZIE_CAMPAIGN_DAYS);
 identities=new Map();budgets=new Map();saveId=randomUUID();persistent=false;saveElapsed=0;reserved=false;
 persist(){if(!this.persistent||!this.reserved)return 'Persistence unavailable for this room';try{store.write(this.saveId,this.world);return 'World saved';}catch(e){console.error('World save failed:',e.message);return 'Save failed; previous checkpoint retained';}}
 async onCreate(options={}){
  if(activeSaves.size>=MAX_ACTIVE_ROOMS)throw new Error('Server room capacity reached');
  const id=playerIdentity(options.token);
  if(options.resumeId!==undefined){
   if(!id||!isSaveId(options.resumeId)||activeSaves.has(options.resumeId))throw new Error('Saved world unavailable or already active');
   let saved;try{saved=store.load(options.resumeId);}catch{throw new Error('Saved world unavailable or corrupt');}
   if(!saved.players.some(p=>p.id===id))throw new Error('Saved survivor unavailable');
   this.world=World.restore(saved,Math.random,true);this.saveId=options.resumeId;this.persistent=true;
  }else if(id)this.persistent=true;
  activeSaves.set(this.saveId,this);this.reserved=true;
  await this.setPrivate(true);
  const identity=(c,kind)=>this.budgets.get(c.sessionId)?.allow(kind)?this.identities.get(c.sessionId):undefined;
  for(const action of ['restart','input','pickup','consume','equip','attack','drop'])this.onMessage(action,(client,message)=>{const id=identity(client,action==='input'?'input':'action');if(id)this.world[action](id,message);});
  for(const action of ['build','repair'])this.onMessage(action,(client,message)=>{const id=identity(client,'action');if(id)client.send('build-result',this.world[action](id,message));});
  for(const action of ['recruit','command','transfer'])this.onMessage(action,(client,message)=>{const id=identity(client,'action');if(id)client.send('recruit-result',this.world[action](id,message));});
  this.onMessage('save',(client,message)=>{if(message===null&&identity(client,'action')){// Limit manual writes to one per second per room.
   if(Date.now()-(this.lastManualSave??0)<1000)return;this.lastManualSave=Date.now();client.send('save-result',this.persist());}});
  this.setSimulationInterval(delta=>{
   this.world.tick(delta);this.saveElapsed+=Math.min(100,Math.max(0,delta));
   if(this.persistent&&this.saveElapsed>=5000){this.saveElapsed=0;const status=this.persist();for(const c of this.clients)c.send('save-result',status);}
   for(const client of this.clients){const id=this.identities.get(client.sessionId);if(id)client.send('world',{...this.world.snapshot(id),selfId:id,...(this.persistent?{saveId:this.saveId}:{})});}
  },TICK_MS);
 }
 onJoin(client,options={}){
  const authenticated=playerIdentity(options.token),id=authenticated??client.sessionId;
  if(options.token!==undefined&&!authenticated)throw new Error('Invalid survivor credential');
  if(options.resumeId!==undefined&&(options.resumeId!==this.saveId||!authenticated||!this.world.hasPlayer(id)))throw new Error('Saved survivor unavailable');
  if(this.world.hasPlayer(id)){if(!authenticated||!this.world.resume(id))throw new Error('Survivor already connected');}
  else this.world.join(id,options.name);
  this.identities.set(client.sessionId,id);this.budgets.set(client.sessionId,new MessageBudget());
  if(authenticated){this.persistent=true;this.persist();}
 }
 onLeave(client){const id=this.identities.get(client.sessionId);if(!id)return;this.identities.delete(client.sessionId);this.budgets.delete(client.sessionId);if(id.startsWith('player-'))this.world.suspend(id);else this.world.leave(id);this.persist();}
 onDispose(){if(this.reserved&&activeSaves.get(this.saveId)===this){this.persist();activeSaves.delete(this.saveId);this.reserved=false;}}
}
const port=Number(process.env.PORT??2567),host=process.env.HOST??'127.0.0.1';
const server=new Server({transport:new WebSocketTransport({maxPayload:2048})});
server.define('survival',SurvivalRoom);
await server.listen(port,host);
console.log(`DEADZIE_READY ${host}:${port}`);
