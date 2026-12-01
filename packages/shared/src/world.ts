export type Vec = {x:number;z:number};
export type Obstacle = {x:number;z:number;w:number;d:number;h:number;kind:'house'|'shed'|'tree'|'crate'|'wall'};
export const WORLD_HALF=34;
export const PLAYER_RADIUS=0.36;
export const SPAWN:Vec={x:0,z:13};
export const WALK_SPEED=4.5;
export const RUN_SPEED=7.5;
export type Building = Obstacle & {kind:'house'|'shed'};
export const BUILDINGS:readonly Building[]=[
  {x:-10,z:-9,w:8,d:7,h:4,kind:'house'}, {x:11,z:-10,w:7,d:8,h:4,kind:'house'},
  {x:-11,z:8,w:6,d:6,h:3.4,kind:'house'}, {x:11,z:7,w:5,d:5,h:2.8,kind:'shed'},
  {x:0,z:-19,w:10,d:5,h:3.6,kind:'shed'}
];
export const DOOR_WIDTH=1.8;
export function buildingWalls(b:Building):Obstacle[]{
  const t=.24,h=2.25,side=(b.w-DOOR_WIDTH)/2;
  return [
    {x:b.x-b.w/2+t/2,z:b.z,w:t,d:b.d,h,kind:'wall'},
    {x:b.x+b.w/2-t/2,z:b.z,w:t,d:b.d,h,kind:'wall'},
    {x:b.x,z:b.z-b.d/2+t/2,w:b.w,d:t,h,kind:'wall'},
    ...[-1,1].map(sign=>({x:b.x+sign*(DOOR_WIDTH/2+side/2),z:b.z+b.d/2-t/2,w:side,d:t,h,kind:'wall' as const}))
  ];
}
export const OBSTACLES:readonly Obstacle[]=[
  ...BUILDINGS.flatMap(buildingWalls),
  {x:-5,z:2,w:2,d:1.2,h:1.1,kind:'crate'},
  {x:6,z:-1,w:1.8,d:1.5,h:1.2,kind:'crate'}, {x:-17,z:2,w:1,d:10,h:1.5,kind:'wall'},
  ...[[-25,-22],[-20,-12],[-26,0],[-22,17],[-29,25],[23,-24],[26,-11],[21,3],[27,16],[19,23],[-8,26],[5,27],[-15,-27],[13,-27],[-29,-10],[29,5]].map(([x,z])=>({x,z,w:.9,d:.9,h:5,kind:'tree' as const}))
];
export function blocked(p:Vec,obstacles:readonly Obstacle[]=OBSTACLES):boolean {
  if(Math.abs(p.x)>WORLD_HALF-PLAYER_RADIUS||Math.abs(p.z)>WORLD_HALF-PLAYER_RADIUS)return true;
  return obstacles.some(o=>{const dx=Math.max(Math.abs(p.x-o.x)-o.w/2,0), dz=Math.max(Math.abs(p.z-o.z)-o.d/2,0);return dx*dx+dz*dz<PLAYER_RADIUS*PLAYER_RADIUS;});
}
export function movement(forward:number,right:number,yaw:number):Vec {
  const length=Math.max(1,Math.hypot(forward,right));
  return {x:(-Math.sin(yaw)*forward+Math.cos(yaw)*right)/length,z:(-Math.cos(yaw)*forward-Math.sin(yaw)*right)/length};
}
// Pure simulation; no renderer or browser state. Substeps prevent tunneling.
export function advance(p:Vec,dir:Vec,sprint:boolean,seconds:number,obstacles:readonly Obstacle[]=OBSTACLES):Vec {
  if(![p.x,p.z,dir.x,dir.z,seconds].every(Number.isFinite)||seconds<=0)return {...p};
  const length=Math.max(1,Math.hypot(dir.x,dir.z));
  const distance=Math.min(seconds,.1)*(sprint?RUN_SPEED:WALK_SPEED);
  const steps=Math.max(1,Math.ceil(distance/.12));
  const dx=dir.x/length*distance/steps,dz=dir.z/length*distance/steps;
  let next={...p};
  for(let i=0;i<steps;i++){
    const a={x:next.x+dx,z:next.z};if(!blocked(a,obstacles))next=a;
    const b={x:next.x,z:next.z+dz};if(!blocked(b,obstacles))next=b;
  }
  return next;
}
