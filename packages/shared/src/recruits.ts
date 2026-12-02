import {advance,blocked,OBSTACLES,WALK_SPEED,type Vec,type Obstacle} from './world.ts';
import {CombatState,WEAPONS,nearestTarget,isWeapon,weaponAmmo,type Combatant,type Weapon} from './combat.ts';
import {freshVitals} from './survival.ts';
import {lineClear} from './construction.ts';
import type {ItemId,Stack} from './loot.ts';
export const RECRUIT_RANGE=2.5,RECRUIT_LIMIT=2,RECRUIT_SPEED=3.3,AMMO_LIMIT=8;
export const RECRUIT_SPAWNS=[{name:'Mara',x:0,z:7},{name:'Theo',x:0,z:-4},{name:'Rin',x:18,z:7},{name:'Jules',x:-21,z:8}] as const;
export type Order='follow'|'stay'|'defend';
export type RecruitView=Vec & {id:string;name:string;owner:string|null;order:Order;health:number;equipped:Weapon;shells:number;kills:number;facing:number;moving:boolean};
export type RecruitActor=Pick<Combatant,'id'|'x'|'z'|'vitals'>;
type Recruit=Combatant & {name:string;owner:string|null;order:Order;shells:number;facing:number;moving:boolean};
export function recruitReach(actor:Vec,npc:Vec,obstacles:readonly Obstacle[]=OBSTACLES){return Math.hypot(actor.x-npc.x,actor.z-npc.z)<=RECRUIT_RANGE&&lineClear(actor,npc,obstacles);}
export class RecruitState {
 save(){return [...this.npcs.values()].map(n=>({...n,vitals:{...n.vitals}}));}
 restore(data:ReturnType<RecruitState['save']>){this.npcs=new Map(data.map(n=>[n.id,{...n,vitals:{...n.vitals}}]));}

 private npcs=new Map<string,Recruit>();
 constructor(spawns:readonly (Vec & {name:string})[]=RECRUIT_SPAWNS){for(const [i,p] of spawns.entries()){if(blocked(p))continue;const id=`npc-${i+1}`;this.npcs.set(id,{...p,id,owner:null,order:'stay',vitals:freshVitals(),equipped:'fists',shells:0,kills:0,attackCooldown:0,facing:0,moving:false});}}
 snapshot():RecruitView[]{return [...this.npcs.values()].map(n=>({id:n.id,name:n.name,x:n.x,z:n.z,owner:n.owner,order:n.order,health:n.vitals.health,equipped:n.equipped,shells:n.shells,kills:n.kills,facing:n.facing,moving:n.moving}));}
 private target(raw:unknown){return typeof raw==='string'&&raw.length<=40?this.npcs.get(raw):undefined;}
 recruit(actor:RecruitActor,raw:unknown,obstacles:readonly Obstacle[]=OBSTACLES):string{
  const n=this.target(raw);if(actor.vitals.health<=0||!n||n.vitals.health<=0||n.owner!==null)return 'Survivor unavailable';
  if(!recruitReach(actor,n,obstacles))return 'Move closer to the survivor';
  if([...this.npcs.values()].filter(q=>q.owner===actor.id&&q.vitals.health>0).length>=RECRUIT_LIMIT)return 'Recruit limit reached';
  n.owner=actor.id;n.order='follow';return `Recruited ${n.name}`;
 }
 command(actor:RecruitActor,raw:unknown):string{
  if(!raw||typeof raw!=='object')return 'Invalid command';const v=raw as Record<string,unknown>,n=this.target(v.id);
  if(actor.vitals.health<=0||!n||n.owner!==actor.id||n.vitals.health<=0)return 'Survivor unavailable';
  if(v.order!=='follow'&&v.order!=='stay'&&v.order!=='defend')return 'Invalid command';
  n.order=v.order;n.moving=false;return `${n.name}: ${n.order}`;
 }
 transfer(actor:RecruitActor,raw:unknown,spend:(item:ItemId)=>boolean,obstacles:readonly Obstacle[]=OBSTACLES):string{
  if(!raw||typeof raw!=='object')return 'Invalid transfer';const v=raw as Record<string,unknown>,n=this.target(v.id);
  if(actor.vitals.health<=0||!n||n.owner!==actor.id||n.vitals.health<=0)return 'Survivor unavailable';
  if(!recruitReach(actor,n,obstacles))return 'Move closer to the survivor';
  if(v.item==='shell'||v.item==='rifleAmmo'||v.item==='sniperAmmo') {if(weaponAmmo(n.equipped)!==v.item)return 'Equip survivor with a matching weapon first';if(n.shells>=AMMO_LIMIT)return 'Survivor ammunition full';if(!spend(v.item))return 'Item not owned';n.shells++;return `Gave ${v.item} to ${n.name}`;}
  if(!isWeapon(v.item)||v.item==='fists')return 'Invalid transfer';
  if(n.equipped!=='fists')return 'Survivor already armed';
  if(!spend(v.item))return 'Item not owned';n.equipped=v.item;return `Armed ${n.name}`;
 }
 release(owner:string){for(const n of this.npcs.values())if(n.owner===owner){n.owner=null;n.order='stay';n.moving=false;}}
 // Only living recruited NPCs are hostile targets. Unrescued NPCs wait safely until recruited.
 combatants(suspended:ReadonlySet<string>=new Set()):Combatant[]{return [...this.npcs.values()].filter(n=>n.owner!==null&&!suspended.has(n.owner)&&n.vitals.health>0);}
 tick(actors:readonly RecruitActor[],combat:CombatState,seconds:number,obstacles:readonly Obstacle[]=OBSTACLES,suspended:ReadonlySet<string>=new Set()){
  const dt=Number.isFinite(seconds)?Math.max(0,Math.min(.1,seconds)):0;if(!dt)return;
  for(const n of this.npcs.values()){
   n.moving=false;if(n.vitals.health<=0){n.owner=null;n.order='stay';continue;}
   if(n.owner===null||suspended.has(n.owner))continue;const owner=actors.find(p=>p.id===n.owner&&p.vitals.health>0);
   if(!owner){n.owner=null;n.order='stay';continue;}
   if(n.order==='follow') {const d=Math.hypot(owner.x-n.x,owner.z-n.z);if(d>1.8){const scale=Math.min(RECRUIT_SPEED/WALK_SPEED,(d-1.8)/(dt*WALK_SPEED));const next=advance(n,{x:(owner.x-n.x)/d*scale,z:(owner.z-n.z)/d*scale},false,dt,obstacles);n.moving=Math.hypot(next.x-n.x,next.z-n.z)>.0001;if(n.moving)n.facing=Math.atan2(n.x-next.x,n.z-next.z);n.x=next.x;n.z=next.z;}}
   if(n.order==='stay'||combat.safeSeconds>0)continue;
   const target=nearestTarget(n,combat.snapshot(),n.equipped,obstacles);if(!target)continue;
   n.facing=Math.atan2(n.x-target.x,n.z-target.z);const bag:Stack[]=n.equipped==='fists'?[]:[{item:n.equipped,quantity:1}];
   combat.attack(n,bag,()=>{if(n.shells<=0)return false;n.shells--;return true;},obstacles);
  }
 }
}
