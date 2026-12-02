import type {Order} from '../../../packages/shared/src/recruits.ts';
import type {ItemId} from '../../../packages/shared/src/loot.ts';
import type {Placement} from '../../../packages/shared/src/construction.ts';
import {Client, type Room} from '@colyseus/sdk';
import type {Input,WorldView} from '../../../packages/shared/src/multiplayer.ts';
export type Session={code:string;id:string;getWorld:()=>WorldView|null;send:(input:Input)=>void;pickup:(id:string)=>void;drop:(item:string)=>void;consume:(item:string)=>void;equip:(item:string)=>void;attack:()=>void;build:(placement:Placement)=>void;repair:(id:string)=>void;buildResult:()=>string;recruit:(id:string)=>void;command:(id:string,order:Order)=>void;transfer:(id:string,item:ItemId)=>void;recruitResult:()=>string;leave:()=>Promise<void>;subscribe:(fn:()=>void)=>()=>void;isClosed:()=>boolean};
export async function connect(mode:'create'|'join',name:string,code:string):Promise<Session>{
  const endpoint=import.meta.env.VITE_GAME_SERVER||'http://127.0.0.1:2567';
  const client=new Client(endpoint);
  const room:Room=mode==='create'?await client.create('survival',{name}):await client.joinById(code.trim(),{name});
  let world:WorldView|null=null,closed=false,result='',recruitMessage='';
  const listeners=new Set<()=>void>();
  const notify=()=>listeners.forEach(fn=>fn());
  room.onMessage('world',(message:WorldView)=>{if(!closed){world=message;notify();}});
  room.onMessage('build-result',(message:string)=>{if(!closed){result=message;notify();}});
  room.onMessage('recruit-result',(message:string)=>{if(!closed){recruitMessage=message;notify();}});
  room.onLeave(()=>{closed=true;world=null;notify();});
  room.onError(()=>{closed=true;world=null;notify();void room.leave().catch(()=>{});});
  return {code:room.roomId,id:room.sessionId,getWorld:()=>world,send(input){if(!closed)room.send('input',input);},pickup(id){if(!closed)room.send('pickup',id);},drop(item){if(!closed)room.send('drop',item);},consume(item){if(!closed)room.send('consume',item);},equip(item){if(!closed)room.send('equip',item);},attack(){if(!closed)room.send('attack',null);},build(placement){if(!closed)room.send('build',placement);},repair(id){if(!closed)room.send('repair',id);},buildResult:()=>result,recruit(id){if(!closed)room.send('recruit',id);},command(id,order){if(!closed)room.send('command',{id,order});},transfer(id,item){if(!closed)room.send('transfer',{id,item});},recruitResult:()=>recruitMessage,async leave(){if(!closed){closed=true;world=null;notify();await room.leave();}},subscribe(fn){listeners.add(fn);return()=>{listeners.delete(fn);};},isClosed:()=>closed};
}
