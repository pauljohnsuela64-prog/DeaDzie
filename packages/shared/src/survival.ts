import {advance,OBSTACLES,type Obstacle,type Vec} from './world.ts';
import {ITEMS,isItem,type ItemId} from './loot.ts';
export type Vitals={health:number;hunger:number;thirst:number;stamina:number;exhausted:boolean};
export const SURVIVAL={hungerPerSecond:.2,thirstPerSecond:.3,sprintDrain:18,staminaRecovery:12,exhaustionRecovery:25,starvationDamage:3,dehydrationDamage:5,breadRestore:35,waterRestore:45,recoveryPerSecond:.2,recoveryNeeds:75} as const;
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
export const freshVitals=():Vitals=>({health:100,hunger:100,thirst:100,stamina:100,exhausted:false});
export function consumableEffect(v:Vitals,item:unknown):Vitals|null{
  if(v.health<=0)return null;
  if(!isItem(item))return null;
  const food:Partial<Record<ItemId,number>>={bread:35,burger:50,pizza:45,fruit:25};
  const drink:Partial<Record<ItemId,number>>={water:45,cola:30,beer:15};
  if(food[item]&&v.hunger<100)return {...v,hunger:clamp(v.hunger+food[item]!)};
  if(drink[item]&&v.thirst<100)return {...v,thirst:clamp(v.thirst+drink[item]!)};
  return null;
}
export function isConsumable(item:ItemId):boolean{return ITEMS[item].category==='food'||ITEMS[item].category==='drink';}
// Same bounded movement and needs simulation on the authoritative server and in offline practice.
export function stepSurvivor(v:Vitals,pos:Vec,dir:Vec,wantsSprint:boolean,seconds:number,obstacles:readonly Obstacle[]=OBSTACLES){
  const dt=Number.isFinite(seconds)?Math.max(0,Math.min(.1,seconds)):0;
  const next={...v};
  if(next.health<=0||!dt)return {vitals:next,position:{...pos},moving:false,sprinting:false};
  const hungerTime=next.hunger/SURVIVAL.hungerPerSecond,thirstTime=next.thirst/SURVIVAL.thirstPerSecond;
  next.hunger=clamp(next.hunger-SURVIVAL.hungerPerSecond*dt);
  next.thirst=clamp(next.thirst-SURVIVAL.thirstPerSecond*dt);
  next.health=clamp(next.health-SURVIVAL.starvationDamage*Math.max(0,dt-hungerTime)-SURVIVAL.dehydrationDamage*Math.max(0,dt-thirstTime));
  if(next.health<=0)return {vitals:next,position:{...pos},moving:false,sprinting:false};
  const sprint=wantsSprint&&!next.exhausted&&next.stamina>0;
  const position=advance(pos,dir,sprint,dt,obstacles);
  const moving=Math.hypot(position.x-pos.x,position.z-pos.z)>.0001;
  const sprinting=moving&&sprint;
  // Slow recovery rewards resting with adequate supplies; never revives a dead survivor.
  if(!moving&&next.hunger>=SURVIVAL.recoveryNeeds&&next.thirst>=SURVIVAL.recoveryNeeds)next.health=clamp(next.health+SURVIVAL.recoveryPerSecond*dt);
  next.stamina=clamp(next.stamina+(sprinting?-SURVIVAL.sprintDrain:SURVIVAL.staminaRecovery)*dt);
  if(next.stamina<=0)next.exhausted=true;
  else if(next.stamina>=SURVIVAL.exhaustionRecovery)next.exhausted=false;
  return {vitals:next,position,moving,sprinting};
}
