import {BUILDINGS,OBSTACLES,SPAWN,WORLD_HALF,PLAYER_RADIUS,blocked,type Vec,type Obstacle} from './world.ts';
import type {ItemId,Stack} from './loot.ts';
export type Cost=Partial<Record<ItemId,number>>;
export const RECIPES={table:{label:'Crafting table',cost:{wood:3,scrap:1},w:1.5,d:1,h:1.05,health:100},wall:{label:'Wooden wall',cost:{wood:2},w:2.4,d:.28,h:2.2,health:120},barricade:{label:'Barricade',cost:{wood:2,scrap:1},w:2.4,d:.65,h:1.25,health:160},shelter:{label:'Shelter module',cost:{wood:4,stone:2},w:3.2,d:3.2,h:2.1,health:220},trap:{label:'Spike trap',cost:{wood:2,stone:1},w:1,d:1,h:.18,health:40},mine:{label:'Game mine',cost:{scrap:2,stone:1},w:.6,d:.6,h:.12,health:30},sentry:{label:'Sentry',cost:{scrap:3,wood:2,stone:1},w:1,d:1,h:1.4,health:140}} as const;
export type StructureKind=keyof typeof RECIPES;
export type Placement=Vec & {kind:StructureKind;rotation:0|1};
export type StructureView=Placement & {id:string;health:number};
export const STRUCTURE_LIMIT=32,BUILD_RANGE=4.5,STATION_RANGE=5.5,REPAIR_RANGE=3.5,REPAIR_AMOUNT=35;
export const isStructure=(v:unknown):v is StructureKind=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(RECIPES,v);
export function parsePlacement(raw:unknown):Placement|null{
 if(!raw||typeof raw!=='object')return null;const v=raw as Record<string,unknown>;
 if(!isStructure(v.kind)||typeof v.x!=='number'||typeof v.z!=='number'||!Number.isFinite(v.x)||!Number.isFinite(v.z)||Math.abs(v.x)>WORLD_HALF||Math.abs(v.z)>WORLD_HALF||!Number.isInteger(v.x*2)||!Number.isInteger(v.z*2)||(v.rotation!==0&&v.rotation!==1))return null;
 return {kind:v.kind,x:v.x,z:v.z,rotation:v.rotation};
}
export function footprint(p:Placement):Obstacle{const r=RECIPES[p.kind];return {x:p.x,z:p.z,w:p.rotation?r.d:r.w,d:p.rotation?r.w:r.d,h:r.h,kind:'wall'};}
export function pieces(p:Placement):Obstacle[]{
 if(p.kind==='trap'||p.kind==='mine')return [];
 if(p.kind!=='shelter')return [footprint(p)];
 // Three solid walls and an open front; quarter-turn rotates the complete module.
 const parts=[{x:-1.46,z:0,w:.28,d:3.2},{x:1.46,z:0,w:.28,d:3.2},{x:0,z:-1.46,w:3.2,d:.28}];
 return parts.map(q=>({x:p.x+(p.rotation?-q.z:q.x),z:p.z+(p.rotation?q.x:q.z),w:p.rotation?q.d:q.w,d:p.rotation?q.w:q.d,h:RECIPES.shelter.h,kind:'wall'}));
}
export function structureObstacles(structures:readonly StructureView[]):Obstacle[]{return [...OBSTACLES,...structures.flatMap(pieces)];}
const overlap=(a:Obstacle,b:Obstacle,pad=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad;
const pointRect=(p:Vec,o:Obstacle,pad:number)=>Math.abs(p.x-o.x)<o.w/2+pad&&Math.abs(p.z-o.z)<o.d/2+pad;
export const distanceTo=(p:Vec,o:Obstacle)=>Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w/2),Math.max(0,Math.abs(p.z-o.z)-o.d/2));
export function lineClear(from:Vec,to:Vec,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
 const d=Math.hypot(to.x-from.x,to.z-from.z);if(!Number.isFinite(d)||d>100)return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++){const f=i/n;if(blocked({x:from.x+(to.x-from.x)*f,z:from.z+(to.z-from.z)*f},obstacles))return false;}return true;
}
export function hasCost(bag:readonly Stack[],cost:Cost):boolean{return Object.entries(cost).every(([item,n])=>bag.some(s=>s.item===item&&s.quantity>=n));}
export function previewPlacement(pos:Vec,yaw:number,kind:StructureKind,rotation:0|1):Placement{return {kind,rotation,x:Math.round((pos.x-Math.sin(yaw)*3.3)*2)/2,z:Math.round((pos.z-Math.cos(yaw)*3.3)*2)/2};}
export function validatePlacement(p:Placement,actor:Vec,bag:readonly Stack[],structures:readonly StructureView[],occupied:readonly Vec[],loot:readonly Vec[]):string|null{
 if(!parsePlacement(p))return 'Invalid placement';
 if(structures.length>=STRUCTURE_LIMIT)return 'World structure limit reached';
 if(Math.hypot(p.x-actor.x,p.z-actor.z)>BUILD_RANGE)return 'Too far away';
 const f=footprint(p);
 if(Math.abs(f.x)+f.w/2>WORLD_HALF-.5||Math.abs(f.z)+f.d/2>WORLD_HALF-.5)return 'Outside building area';
 if([...OBSTACLES,...BUILDINGS].some(o=>overlap(f,o,.65)))return 'Keep clear of existing buildings and obstacles';
 if(structures.some(s=>overlap(f,footprint(s),.04)))return 'Overlaps another structure';
 if([actor,SPAWN,...occupied].some(q=>pointRect(q,f,PLAYER_RADIUS+.15)))return 'Keep clear of players, zombies and reset spawn';
 if(loot.some(q=>pointRect(q,f,.35)))return 'Keep loot accessible';
 if(!lineClear(actor,p,structureObstacles(structures)))return 'Placement is obstructed';
 if(p.kind!=='table'&&!structures.some(s=>s.kind==='table'&&Math.hypot(s.x-actor.x,s.z-actor.z)<=STATION_RANGE&&lineClear(actor,s,structureObstacles(structures.filter(q=>q.id!==s.id)))))return 'Build near a crafting table';
 if(!hasCost(bag,RECIPES[p.kind].cost))return 'Not enough materials';
 return null;
}
export function repairTarget(actor:Vec,structures:readonly StructureView[]):StructureView|undefined{return structures.filter(s=>s.health<RECIPES[s.kind].health&&Math.min(...pieces(s).map(o=>distanceTo(actor,o)))<=REPAIR_RANGE&&lineClear(actor,s,structureObstacles(structures.filter(q=>q.id!==s.id)))).sort((a,b)=>Math.hypot(a.x-actor.x,a.z-actor.z)-Math.hypot(b.x-actor.x,b.z-actor.z))[0];}
export class ConstructionState{
 save(){return {structures:this.snapshot(),serial:this.serial};}
 restore(data:ReturnType<ConstructionState['save']>){this.structures=new Map(data.structures.map(s=>[s.id,{...s}]));this.serial=data.serial;}

 private structures=new Map<string,StructureView>();private serial=0;
 snapshot():StructureView[]{return [...this.structures.values()].map(s=>({...s}));}
 obstacles(exclude?:string){return structureObstacles(this.snapshot().filter(s=>s.id!==exclude));}
 build(raw:unknown,actor:Vec,bag:readonly Stack[],occupied:readonly Vec[],loot:readonly Vec[],spend:(cost:Cost)=>boolean):string{
  const p=parsePlacement(raw);if(!p)return 'Invalid placement';const error=validatePlacement(p,actor,bag,this.snapshot(),occupied,loot);if(error)return error;
  if(!spend(RECIPES[p.kind].cost))return 'Not enough materials';const id=`structure-${++this.serial}`;this.structures.set(id,{...p,id,health:RECIPES[p.kind].health});return `Built ${RECIPES[p.kind].label}`;
 }
 repair(raw:unknown,actor:Vec,spend:(cost:Cost)=>boolean):string{
  if(typeof raw!=='string'||raw.length>40)return 'Invalid repair target';const s=this.structures.get(raw);if(!s||s.health>=RECIPES[s.kind].health)return 'No damage to repair';
  if(Math.min(...pieces(s).map(o=>distanceTo(actor,o)))>REPAIR_RANGE||!lineClear(actor,s,structureObstacles(this.snapshot().filter(q=>q.id!==s.id))))return 'Repair target out of reach';
  if(!spend({wood:1}))return 'Repair requires 1 wood';s.health=Math.min(RECIPES[s.kind].health,s.health+REPAIR_AMOUNT);return `Repaired ${RECIPES[s.kind].label}`;
 }
 damage(id:string,amount:number){const s=this.structures.get(id);if(!s||!Number.isFinite(amount)||amount<=0)return false;s.health=Math.max(0,s.health-amount);if(s.health===0)this.structures.delete(id);return true;}
}
