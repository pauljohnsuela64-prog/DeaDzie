import {BUILDINGS,blocked,OBSTACLES,type Obstacle,type Vec} from './world.ts';
export const ITEMS={bread:{label:'Bread',category:'food',color:0xd9a15f},water:{label:'Water',category:'drink',color:0x57b7ec},bat:{label:'Baseball bat',category:'weapon',color:0xb8a079},pipe:{label:'Metal pipe',category:'weapon',color:0xa5b5bd},shotgun:{label:'Shotgun',category:'weapon',color:0x65748b},shell:{label:'Shotgun shell',category:'ammo',color:0xe2a34f},wood:{label:'Wood',category:'material',color:0x93653c},stone:{label:'Stone',category:'material',color:0x9fa3a1},scrap:{label:'Scrap metal',category:'material',color:0x90a9ad}} as const;
export type ItemId=keyof typeof ITEMS;
export type Stack={item:ItemId;quantity:number};
export type LootView=Vec & {id:string;item:ItemId};
export const INVENTORY_CAPACITY=12;
export const PICKUP_RANGE=1.65;
export function isItem(value:unknown):value is ItemId{return typeof value==='string'&&Object.prototype.hasOwnProperty.call(ITEMS,value);}
export function inventoryCount(stacks:readonly Stack[]):number{return stacks.reduce((n,s)=>n+s.quantity,0);}
export function canReach(from:Vec,to:Vec,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
  const d=Math.hypot(to.x-from.x,to.z-from.z);
  if(!Number.isFinite(d)||d>PICKUP_RANGE)return false;
  const steps=Math.max(1,Math.ceil(d/.12));
  for(let i=0;i<=steps;i++){const f=i/steps;if(blocked({x:from.x+(to.x-from.x)*f,z:from.z+(to.z-from.z)*f},obstacles))return false;}
  return true;
}
export function nearestLoot(from:Vec,loot:readonly LootView[],obstacles:readonly Obstacle[]=OBSTACLES):LootView|undefined{
  let best:LootView|undefined,distance=Infinity;
  for(const l of loot){const d=Math.hypot(l.x-from.x,l.z-from.z);if(d<distance&&canReach(from,l,obstacles)){best=l;distance=d;}}
  return best;
}
export const ROAD_LOOT_ANCHORS:readonly Vec[]=[{x:0,z:13},{x:0,z:-9},{x:18,z:0},{x:-21,z:0},{x:5,z:18},{x:-5,z:-14},{x:18,z:17},{x:-18,z:16}];
const kinds=Object.keys(ITEMS) as ItemId[];
function choose<T>(items:readonly T[],random:()=>number):T{return items[Math.min(items.length-1,Math.max(0,Math.floor(random()*items.length)))];}
export class LootState{
 save(){return {ground:this.snapshot(),bags:[...this.bags].map(([id,bag])=>({id,bag:bag.map(s=>({...s}))})),serial:this.serial,refillSpots:this.refillSpots.map(s=>({...s}))};}
 restore(data:ReturnType<LootState['save']>){this.ground=new Map(data.ground.map(l=>[l.id,{...l}]));this.bags=new Map(data.bags.map(b=>[b.id,b.bag.map(s=>({...s}))]));this.serial=data.serial;this.refillSpots=data.refillSpots.map(l=>({...l}));}

  private ground=new Map<string,LootView>();
  private bags=new Map<string,Stack[]>();
  private serial=0;
  private refillSpots:LootView[]=[];
  constructor(random:()=>number=Math.random){
    // Each building has two distinct randomized interior spots; outdoor caches are near spawn routes.
    for(const [buildingIndex,b] of BUILDINGS.entries()){
      const spots=[{x:b.x-b.w*.22,z:b.z-b.d*.22},{x:b.x+b.w*.22,z:b.z-b.d*.22},{x:b.x-b.w*.22,z:b.z+b.d*.22},{x:b.x+b.w*.22,z:b.z+b.d*.22}].filter(p=>!blocked(p));
      for(let i=0;i<2&&spots.length;i++){const p=choose(spots,random);spots.splice(spots.indexOf(p),1);this.add(p,i===0?(['bat','pipe','shotgun','shell','shell'] as const)[buildingIndex]:choose(kinds,random));}
    }
    for(const [index,p] of ROAD_LOOT_ANCHORS.entries()){const candidates=[{x:p.x+.85,z:p.z},{x:p.x-.85,z:p.z},{x:p.x,z:p.z+.85},{x:p.x,z:p.z-.85}].filter(q=>canReach(p,q));if(candidates.length)this.add(choose(candidates,random),index%2===0?'bread':'water');}
  }
  private add(p:Vec,item:ItemId){const id=`loot-${++this.serial}`;this.ground.set(id,{id,item,x:p.x,z:p.z});}
  // Dedicated material caches on clear outdoor spawn routes, beyond the original nearby supply.
  addConstructionSupplies(){
    for(const p of ROAD_LOOT_ANCHORS){
      const materials:ItemId[]=['wood','wood','wood','wood','scrap','stone','stone'];
      const spots:Vec[]=[];
      for(const radius of [1.45,2.8,4.2])for(let i=0;i<16;i++){const q={x:p.x+Math.cos(i*Math.PI/8)*radius,z:p.z+Math.sin(i*Math.PI/8)*radius};if(!blocked(q)&&!BUILDINGS.some(b=>Math.abs(q.x-b.x)<b.w/2+.5&&Math.abs(q.z-b.z)<b.d/2+.5)&&this.snapshot().every(l=>Math.hypot(l.x-q.x,l.z-q.z)>.65)&&spots.every(s=>Math.hypot(s.x-q.x,s.z-q.z)>.65))spots.push(q);}
      for(const item of materials){const q=spots.shift();if(q)this.add(q,item);}
    }
  }
  // Capture initial caches once. Replenish only vacant original locations;
  // blocked or occupied locations are skipped, and dropped items are preserved.
  prepareRefills(){this.refillSpots=this.snapshot();}
  replenish(obstacles:readonly Obstacle[],dawn=false){
    for(const l of this.refillSpots){
      if(!dawn&&l.item!=='bread'&&l.item!=='water'&&l.item!=='shell')continue;
      if(this.ground.size>=160)break;
      if(blocked(l,obstacles)||[...this.ground.values()].some(q=>Math.hypot(q.x-l.x,q.z-l.z)<.55))continue;
      this.add(l,l.item);
    }
  }
  join(id:string){if(!this.bags.has(id))this.bags.set(id,[]);}
  leave(id:string){this.bags.delete(id);}
  inventory(id:string):Stack[]{return (this.bags.get(id)??[]).map(s=>({...s}));}
  snapshot():LootView[]{return [...this.ground.values()].map(l=>({...l}));}
  pickup(id:string,pos:Vec,raw:unknown,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
    if(typeof raw!=='string'||raw.length>40)return false;
    const bag=this.bags.get(id),loot=this.ground.get(raw);
    if(!bag||!loot||inventoryCount(bag)>=INVENTORY_CAPACITY||!canReach(pos,loot,obstacles))return false;
    // One synchronous operation: no await between checking and deleting.
    this.ground.delete(raw);
    const stack=bag.find(s=>s.item===loot.item);if(stack)stack.quantity++;else bag.push({item:loot.item,quantity:1});return true;
  }
  consume(id:string,raw:unknown):boolean{
    if(raw!=='bread'&&raw!=='water')return false;
    return this.spend(id,raw);
  }
  spend(id:string,raw:ItemId):boolean{
    const bag=this.bags.get(id);if(!bag)return false;
    const index=bag.findIndex(s=>s.item===raw);if(index<0)return false;
    if(--bag[index].quantity===0)bag.splice(index,1);return true;
  }
  spendMany(id:string,cost:Partial<Record<ItemId,number>>):boolean{
    const bag=this.bags.get(id);if(!bag)return false;
    const entries=Object.entries(cost) as [ItemId,number][];
    if(!entries.every(([item,n])=>isItem(item)&&Number.isInteger(n)&&n>0&&bag.some(s=>s.item===item&&s.quantity>=n)))return false;
    for(const [item,n] of entries)for(let i=0;i<n;i++)this.spend(id,item);return true;
  }
  drop(id:string,pos:Vec,raw:unknown,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
    const bag=this.bags.get(id);if(!bag||this.ground.size>=160||!isItem(raw)||!Number.isFinite(pos.x)||!Number.isFinite(pos.z)||blocked(pos,obstacles))return false;
    const index=bag.findIndex(s=>s.item===raw);if(index<0)return false;
    if(--bag[index].quantity===0)bag.splice(index,1);this.add(pos,raw);return true;
  }
}
