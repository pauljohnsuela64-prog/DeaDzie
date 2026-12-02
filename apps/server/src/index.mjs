import {cycleConfig} from '../../../packages/shared/src/clock.ts';
import { Server, Room } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { World, MAX_PLAYERS, TICK_MS } from '../../../packages/shared/src/multiplayer.ts';
class SurvivalRoom extends Room {
  maxClients=MAX_PLAYERS;
  world=new World(Math.random,undefined,cycleConfig(process.env.DEADZIE_DAY_SECONDS,process.env.DEADZIE_NIGHT_SECONDS));
  async onCreate(){
    await this.setPrivate(true);
    this.onMessage('input',(client,message)=>{this.world.input(client.sessionId,message);});
    this.onMessage('pickup',(client,message)=>{this.world.pickup(client.sessionId,message);});
    this.onMessage('consume',(client,message)=>{this.world.consume(client.sessionId,message);});
    this.onMessage('equip',(client,message)=>{this.world.equip(client.sessionId,message);});
    this.onMessage('attack',(client,message)=>{this.world.attack(client.sessionId,message);});
    this.onMessage('build',(client,message)=>{client.send('build-result',this.world.build(client.sessionId,message));});
    this.onMessage('repair',(client,message)=>{client.send('build-result',this.world.repair(client.sessionId,message));});
    for(const action of ['recruit','command','transfer'])this.onMessage(action,(client,message)=>{client.send('recruit-result',this.world[action](client.sessionId,message));});
    this.onMessage('drop',(client,message)=>{this.world.drop(client.sessionId,message);});
    this.setSimulationInterval(delta=>{
      this.world.tick(delta);
      for(const client of this.clients)client.send('world',this.world.snapshot(client.sessionId));
    },TICK_MS);
  }
  onJoin(client,options){this.world.join(client.sessionId,options?.name);}
  onLeave(client){this.world.leave(client.sessionId);}
}
const port=Number(process.env.PORT??2567);
const host=process.env.HOST??'127.0.0.1';
const server=new Server({transport:new WebSocketTransport({maxPayload:2048})});
server.define('survival',SurvivalRoom);
await server.listen(port,host);
console.log(`DEADZIE_READY ${host}:${port}`);
