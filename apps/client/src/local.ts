import {loadOffline,saveOffline} from './save-storage.ts';
import {World} from '../../../packages/shared/src/multiplayer.ts';
import {cycleConfig} from '../../../packages/shared/src/clock.ts';
import type {Session} from './network';
export type LocalSession=Session & {tick:(ms:number)=>boolean;resetPosition:()=>boolean};
// No socket in practice mode. The same World used on the server owns all mutations.
export function createLocalSession(day:unknown,night:unknown,days:unknown,resume=false):LocalSession{
 const world=resume?World.restore(loadOffline()):new World(Math.random,undefined,cycleConfig(day,night),days),id='local';
 if(resume&&!world.hasPlayer(id))throw new Error('Offline survivor missing');
 if(!resume){world.join(id,'Survivor');world.resetPosition(id);}
 let closed=false,buildMessage='',recruitMessage='',accumulator=0,saveElapsed=0,saveMessage='';
 function save(){try{saveOffline(world.save());saveMessage='World saved on this browser';}catch{saveMessage='Save failed; previous checkpoint retained';}}
 const pagehide=()=>save();if(typeof window!=='undefined')window.addEventListener('pagehide',pagehide);if(!resume)save();else saveMessage='Checkpoint restored';
 return {id,code:'offline',getWorld:()=>closed?null:world.snapshot(id),send:input=>{world.input(id,input);},save,saveResult:()=>saveMessage,tick:ms=>{if(closed||!Number.isFinite(ms)||ms<=0)return false;let stepped=false;const run=world.campaignRun;accumulator+=Math.min(100,Math.max(0,ms));while(accumulator>=50){world.tick(50);accumulator-=50;saveElapsed+=50;stepped=true;}if(world.campaignRun!==run||saveElapsed>=5000){saveElapsed=0;save();}if(world.campaignRun!==run){buildMessage='';recruitMessage='';}return stepped;},resetPosition:()=>world.resetPosition(id),pickup:item=>{world.pickup(id,item);},drop:item=>{world.drop(id,item);},consume:item=>{world.consume(id,item);},equip:item=>{world.equip(id,item);},attack:()=>{world.attack(id);},build:p=>{buildMessage=world.build(id,p);},repair:s=>{buildMessage=world.repair(id,s);},buildResult:()=>buildMessage,recruit:n=>{recruitMessage=world.recruit(id,n);},command:(n,order)=>{recruitMessage=world.command(id,{id:n,order});},transfer:(n,item)=>{recruitMessage=world.transfer(id,{id:n,item});},recruitResult:()=>recruitMessage,restart:()=>{if(world.restart(id)){buildMessage='';recruitMessage='';save();}},leave:async()=>{if(!closed){save();closed=true;if(typeof window!=='undefined')window.removeEventListener('pagehide',pagehide);}},subscribe:()=>()=>{},isClosed:()=>closed};
}
