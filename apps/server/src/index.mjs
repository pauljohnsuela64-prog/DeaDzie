import { Server, Room } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { World, MAX_PLAYERS, TICK_MS } from '../../../packages/shared/src/multiplayer.ts';
class SurvivalRoom extends Room {
  maxClients=MAX_PLAYERS;
  world=new World();
  async onCreate(){
    await this.setPrivate(true);
    this.onMessage('input',(client,message)=>{this.world.input(client.sessionId,message);});
    this.setSimulationInterval(delta=>{
      this.world.tick(delta);
      this.broadcast('world',this.world.snapshot());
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
