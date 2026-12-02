import {nightDifficulty} from './campaign.ts';
import {advance,blocked,WALK_SPEED,OBSTACLES,type Obstacle,type Vec} from './world.ts';
import type {Stack,ItemId} from './loot.ts';
import {pieces,structureObstacles,distanceTo,lineClear,type ConstructionState} from './construction.ts';
import type {Vitals} from './survival.ts';
export const WEAPONS={fists:{label:'Fists',damage:12,range:1.7,cooldown:.55},bat:{label:'Baseball bat',damage:28,range:2.2,cooldown:.75},pipe:{label:'Metal pipe',damage:24,range:2,cooldown:.65},shotgun:{label:'Shotgun',damage:65,range:10,cooldown:1.2},katana:{label:'Katana',damage:40,range:2.3,cooldown:.8},knife:{label:'Knife',damage:18,range:1.5,cooldown:.4},machete:{label:'Machete',damage:34,range:2.1,cooldown:.7},ak47:{label:'AK-47',damage:36,range:13,cooldown:.45},m4:{label:'M4',damage:32,range:14,cooldown:.4},sniper:{label:'Sniper rifle',damage:85,range:20,cooldown:1.8}} as const;
export type Weapon=keyof typeof WEAPONS;
export function weaponAmmo(w:Weapon):ItemId|null{return w==='shotgun'?'shell':w==='ak47'||w==='m4'?'rifleAmmo':w==='sniper'?'sniperAmmo':null;}
export const ZOMBIES={walker:{health:50,speed:1.55,damage:8,detect:10,cooldown:1.35},runner:{health:65,speed:3.2,damage:12,detect:13,cooldown:1},brute:{health:160,speed:1.15,damage:20,detect:11,cooldown:1.6},hunter:{health:90,speed:3.7,damage:16,detect:16,cooldown:1.1}} as const;
export const ZOMBIE_LABELS:Record<ZombieKind,string>={walker:'Walker',runner:'Runner',brute:'Brute',hunter:'Night Hunter'};
export type ZombieKind=keyof typeof ZOMBIES;
export type ZombieView=Vec & {id:string;kind:ZombieKind;health:number;facing:number;moving:boolean};
export type Combatant=Vec & {id:string;vitals:Vitals;equipped:Weapon;kills:number;attackCooldown:number};
type Enemy=ZombieView & {cooldown:number;nightWave?:boolean};
export const ATTACK_RANGE=1.35;
export const NIGHT_MULTIPLIERS={detect:1.4,speed:1.15,damage:1.25} as const;
export const NIGHT_WAVE_SIZE=6;
export const NIGHT_SPAWNS:readonly Vec[]=[{x:0,z:-31},{x:30,z:0},{x:-30,z:0},{x:0,z:31},{x:30,z:30},{x:-30,z:30},{x:30,z:-30},{x:-30,z:-30},{x:15,z:31},{x:-15,z:31},{x:15,z:-31},{x:-15,z:-31}];
export const GRACE_SECONDS=12;
export const ZOMBIE_SPAWNS:readonly (Vec & {kind:ZombieKind})[]=[{x:-23,z:-23,kind:'walker'},{x:23,z:-17,kind:'runner'},{x:28,z:27,kind:'walker'},{x:-25,z:29,kind:'runner'},{x:0,z:29,kind:'walker'},{x:10,z:-29,kind:'walker'}];
export const isWeapon=(raw:unknown):raw is Weapon=>typeof raw==='string'&&Object.prototype.hasOwnProperty.call(WEAPONS,raw);
export function hasWeapon(weapon:Weapon,bag:readonly Stack[]):boolean{return weapon==='fists'||bag.some(s=>s.item===weapon&&s.quantity>0);}
export function visible(from:Vec,to:Vec,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
 const d=Math.hypot(to.x-from.x,to.z-from.z);if(!Number.isFinite(d)||d>100)return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++){const f=i/n;if(blocked({x:from.x+(to.x-from.x)*f,z:from.z+(to.z-from.z)*f},obstacles))return false;}return true;
}
export function nearestTarget(from:Vec,targets:readonly ZombieView[],weapon:Weapon,obstacles:readonly Obstacle[]=OBSTACLES):ZombieView|undefined{
 let best:ZombieView|undefined,dist:number=WEAPONS[weapon].range;
 for(const z of targets){const d=Math.hypot(z.x-from.x,z.z-from.z);if(z.health>0&&d<=dist&&visible(from,z,obstacles)){best=z;dist=d;}}return best;
}
export class CombatState{
 save(){return {enemies:[...this.enemies.values()].map(z=>({...z})),elapsed:this.elapsed,night:this.night,wave:this.wave,difficulty:this.difficulty,killCount:this.killCount,grace:this.grace};}
 restore(data:ReturnType<CombatState['save']>){this.enemies=new Map(data.enemies.map(z=>[z.id,{...z}]));this.elapsed=data.elapsed;this.night=data.night;this.wave=data.wave;this.difficulty=data.difficulty;this.killCount=data.killCount;this.grace=data.grace;}

 private enemies=new Map<string,Enemy>();
 private elapsed=0;
 private night=false;
 private wave=0;
 private difficulty=1;
 private killCount=0;
 get totalKills(){return this.killCount;}
 setCampaignDay(day:number){this.difficulty=nightDifficulty(day);}
 constructor(spawns:readonly (Vec & {kind:ZombieKind})[]=ZOMBIE_SPAWNS,privateGrace=GRACE_SECONDS){this.grace=privateGrace;for(const [i,p] of spawns.entries()){if(blocked(p))continue;const id=`zombie-${i+1}`;this.enemies.set(id,{...p,id,health:ZOMBIES[p.kind].health,facing:0,moving:false,cooldown:0});}}
 private grace:number;
 get safeSeconds(){return Math.max(0,this.grace-this.elapsed);}
 snapshot():ZombieView[]{return [...this.enemies.values()].map(({cooldown:_,nightWave:__,...z})=>({...z}));}
 setNight(night:boolean,players:readonly Combatant[],obstacles:readonly Obstacle[]=OBSTACLES){
  if(night===this.night)return;
  this.night=night;
  if(!night){for(const [id,z] of this.enemies)if(z.nightWave)this.enemies.delete(id);return;}
  this.wave++;
  const safe=NIGHT_SPAWNS.filter(p=>!blocked(p,obstacles)&&players.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>5)&&[...this.enemies.values()].every(q=>Math.hypot(p.x-q.x,p.z-q.z)>2));
  for(const [i,p] of safe.slice(0,Math.min(12,NIGHT_WAVE_SIZE+Math.floor((this.difficulty-1)*6+1e-6))).entries()){
   const kind:ZombieKind=i===4&&this.difficulty>=1.1?'brute':i===5&&this.difficulty>=1.2?'hunter':i<4?'runner':'walker',id=`night-${this.wave}-${i+1}`;
   this.enemies.set(id,{...p,id,kind,health:ZOMBIES[kind].health,facing:0,moving:false,cooldown:0,nightWave:true});
  }
 }
 equip(p:Combatant,raw:unknown,bag:readonly Stack[]):boolean{if(p.vitals.health<=0||!isWeapon(raw)||!hasWeapon(raw,bag))return false;p.equipped=raw;return true;}
 attack(p:Combatant,bag:readonly Stack[],spendAmmo:(item:ItemId)=>boolean,obstacles:readonly Obstacle[]=OBSTACLES):boolean{
  if(p.vitals.health<=0||p.attackCooldown>0||!hasWeapon(p.equipped,bag))return false;
  const ammo=weaponAmmo(p.equipped);if(ammo&&!spendAmmo(ammo))return false;
  const weapon=WEAPONS[p.equipped];p.attackCooldown=weapon.cooldown;
  const target=nearestTarget(p,this.snapshot(),p.equipped,obstacles);if(!target)return true;
  const z=this.enemies.get(target.id)!;z.health=Math.max(0,z.health-weapon.damage);if(!z.health){this.enemies.delete(z.id);p.kills++;this.killCount++;}return true;
 }
 tick(players:readonly Combatant[],seconds:number,construction?:ConstructionState){
  const dt=Number.isFinite(seconds)?Math.max(0,Math.min(.1,seconds)):0;if(!dt)return;
  const pulse=Math.floor(this.elapsed+dt)>Math.floor(this.elapsed);this.elapsed+=dt;
  if(construction&&this.safeSeconds<=0){
   for(const s of construction.snapshot()){
    if(s.kind!=='trap'&&s.kind!=='mine'&&s.kind!=='sentry')continue;
    if(s.kind==='sentry'&&!pulse)continue;
    const obstacles=construction.obstacles(s.id),range=s.kind==='sentry'?8:s.kind==='mine'?2.4:1.1;
    const targets=this.snapshot().filter(z=>Math.hypot(z.x-s.x,z.z-s.z)<=range&&visible(s,z,obstacles)).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z));
    if(!targets.length)continue;
    const hits=s.kind==='mine'?targets:targets.slice(0,1);
    for(const target of hits){const z=this.enemies.get(target.id);if(!z)continue;z.health=Math.max(0,z.health-(s.kind==='mine'?65:s.kind==='trap'?40:18));if(!z.health){this.enemies.delete(z.id);this.killCount++;}}
    if(s.kind!=='sentry')construction.damage(s.id,s.health);
   }
  }
  for(const p of players)p.attackCooldown=Math.max(0,p.attackCooldown-dt);
  for(const z of this.enemies.values()){
   z.moving=false;z.cooldown=Math.max(0,z.cooldown-dt);if(this.safeSeconds>0)continue;
   const spec=ZOMBIES[z.kind];let target:Combatant|undefined,dist:number=spec.detect*(this.night?NIGHT_MULTIPLIERS.detect*this.difficulty:1);
   const structures=construction?.snapshot()??[],obstacles=structureObstacles(structures);
   for(const p of players){const d=Math.hypot(p.x-z.x,p.z-z.z);if(p.vitals.health>0&&d<=dist&&visible(z,p,obstacles)){target=p;dist=d;}}
   if(!target){
    // A structure may hide a survivor. Attack the first reachable blocking piece, not through static walls.
    const detect=spec.detect*(this.night?NIGHT_MULTIPLIERS.detect*this.difficulty:1);
    const hidden=players.filter(p=>p.vitals.health>0&&Math.hypot(p.x-z.x,p.z-z.z)<=detect&&visible(z,p)).sort((a,b)=>Math.hypot(a.x-z.x,a.z-z.z)-Math.hypot(b.x-z.x,b.z-z.z))[0];
    if(!hidden||!construction)continue;
    const candidates=structures.flatMap(s=>pieces(s).filter(o=>!lineClear(z,hidden,[o])).map(o=>({s,o,d:distanceTo(z,o)}))).sort((a,b)=>a.d-b.d);
    const hit=candidates[0];if(!hit)continue;const {s,o,d}=hit;
    const tx=Math.max(o.x-o.w/2,Math.min(o.x+o.w/2,z.x)),tz=Math.max(o.z-o.d/2,Math.min(o.z+o.d/2,z.z));
    // Check the approach to the near face against all other pieces, excluding only this piece.
    const other=[...OBSTACLES,...structures.flatMap(q=>q.id===s.id?pieces(q).filter(k=>k.x!==o.x||k.z!==o.z||k.w!==o.w||k.d!==o.d):pieces(q))];
    if(!lineClear(z,{x:tx,z:tz},other))continue;
    z.facing=Math.atan2(z.x-tx,z.z-tz);
    if(d<=ATTACK_RANGE){if(z.cooldown<=0){construction.damage(s.id,(z.kind==='brute'?1.5:1)*spec.damage*(this.night?NIGHT_MULTIPLIERS.damage*this.difficulty:1));z.cooldown=spec.cooldown;}continue;}
    const scale=spec.speed*(this.night?NIGHT_MULTIPLIERS.speed*Math.min(1.25,this.difficulty):1)/WALK_SPEED;const next=advance(z,{x:(tx-z.x)/d*scale,z:(tz-z.z)/d*scale},false,dt,obstacles);z.moving=Math.hypot(next.x-z.x,next.z-z.z)>.0001;z.x=next.x;z.z=next.z;continue;
   }
   if(dist>0)z.facing=Math.atan2(z.x-target.x,z.z-target.z);
   if(dist<=ATTACK_RANGE){if(z.cooldown<=0){target.vitals.health=Math.max(0,target.vitals.health-spec.damage*(this.night?NIGHT_MULTIPLIERS.damage*this.difficulty:1));z.cooldown=spec.cooldown;}continue;}
   const scale=spec.speed*(this.night?NIGHT_MULTIPLIERS.speed*Math.min(1.25,this.difficulty):1)/WALK_SPEED;const dir={x:(target.x-z.x)/dist*scale,z:(target.z-z.z)/dist*scale};
   const next=advance(z,dir,false,dt,obstacles);z.moving=Math.hypot(next.x-z.x,next.z-z.z)>.0001;z.x=next.x;z.z=next.z;
  }
 }
}
