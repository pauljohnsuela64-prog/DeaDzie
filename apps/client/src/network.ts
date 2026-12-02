import {endpoint,token,saveOnline,type OnlineSave} from './save-storage';
import type {Order} from '../../../packages/shared/src/recruits.ts';
import type {ItemId} from '../../../packages/shared/src/loot.ts';
import type {Placement} from '../../../packages/shared/src/construction.ts';
import {Client, type Room} from '@colyseus/sdk';
import type {Input,WorldView} from '../../../packages/shared/src/multiplayer.ts';
export type Session={code:string;id:string;getWorld:()=>WorldView|null;send:(input:Input)=>void;pickup:(id:string)=>void;drop:(item:string)=>void;consume:(item:string)=>void;equip:(item:string)=>void;attack:()=>void;build:(placement:Placement)=>void;repair:(id:string)=>void;buildResult:()=>string;recruit:(id:string)=>void;command:(id:string,order:Order)=>void;transfer:(id:string,item:ItemId)=>void;recruitResult:()=>string;restart:()=>void;save:()=>void;saveResult:()=>string;leave:()=>Promise<void>;subscribe:(fn:()=>void)=>()=>void;isClosed:()=>boolean};
export async function connect(mode:'create'|'join'|'resume',name:string,code:string,saved?:OnlineSave):Promise<Session>{
  const client=new Client(endpoint);
  const credential=mode==='resume'?saved?.token:token();if(!credential)throw new Error('Missing survivor credential');
  let room:Room;
  if(mode==='resume'&&saved){const options={name:saved.name,token:credential,resumeId:saved.saveId};try{room=await client.joinById(code.trim()||saved.roomCode,options);}catch{room=await client.create('survival',options);}}else if(mode==='create')room=await client.create('survival',{name,token:credential});else room=await client.joinById(code.trim(),{name,token:credential});
  let world:WorldView|null=null,closed=false,result='',recruitMessage='',saveMessage='',remembered=false;
  const listeners=new Set<()=>void>();
  const notify=()=>listeners.forEach(fn=>fn());
  room.onMessage('world',(message:WorldView)=>{if(!closed){if(world&&world.campaign.run!==message.campaign.run){result='';recruitMessage='';}world=message;if(!remembered&&message.saveId){remembered=true;try{saveOnline({saveId:message.saveId,roomCode:room.roomId,token:credential,name:message.players.find(p=>p.id===message.selfId)?.name??name,endpoint,updatedAt:Date.now()});saveMessage='Resume credential stored on this browser';}catch{saveMessage='Browser storage unavailable; resume credential not saved';}}notify();}});
  room.onMessage('build-result',(message:string)=>{if(!closed){result=message;notify();}});
  room.onMessage('recruit-result',(message:string)=>{if(!closed){recruitMessage=message;notify();}});
  room.onMessage('save-result',(message:string)=>{if(!closed){saveMessage=message;notify();}});
  room.onLeave(()=>{closed=true;world=null;notify();});
  room.onError(()=>{closed=true;world=null;notify();void room.leave().catch(()=>{});});
  return {code:room.roomId,get id(){return world?.selfId??room.sessionId;},getWorld:()=>world,send(input){if(!closed)room.send('input',input);},pickup(id){if(!closed)room.send('pickup',id);},drop(item){if(!closed)room.send('drop',item);},consume(item){if(!closed)room.send('consume',item);},equip(item){if(!closed)room.send('equip',item);},attack(){if(!closed)room.send('attack',null);},build(placement){if(!closed)room.send('build',placement);},repair(id){if(!closed)room.send('repair',id);},buildResult:()=>result,recruit(id){if(!closed)room.send('recruit',id);},command(id,order){if(!closed)room.send('command',{id,order});},transfer(id,item){if(!closed)room.send('transfer',{id,item});},recruitResult:()=>recruitMessage,restart(){if(!closed)room.send('restart',null);},save(){if(!closed)room.send('save',null);},saveResult:()=>saveMessage,async leave(){if(!closed){closed=true;world=null;notify();await room.leave();}},subscribe(fn){listeners.add(fn);return()=>{listeners.delete(fn);};},isClosed:()=>closed};
}
