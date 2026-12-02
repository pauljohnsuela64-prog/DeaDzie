import type {PlayerView} from './multiplayer.ts';
import {type LootState,isItem,INVENTORY_CAPACITY} from './loot.ts';
import {type CombatState,isWeapon,hasWeapon,ZOMBIES} from './combat.ts';
import {type ConstructionState,parsePlacement,RECIPES,STRUCTURE_LIMIT,structureObstacles} from './construction.ts';
import {type RecruitState,AMMO_LIMIT,RECRUIT_LIMIT} from './recruits.ts';
import type {WorldClock} from './clock.ts';
import type {CampaignState} from './campaign.ts';
import {blocked,WORLD_HALF} from './world.ts';
export const SAVE_VERSION=1;
export const MAX_SAVE_BYTES=512_000;
export type WorldSave={version:1;players:PlayerView[];loot:ReturnType<LootState['save']>;combat:ReturnType<CombatState['save']>;clock:ReturnType<WorldClock['save']>;construction:ReturnType<ConstructionState['save']>;recruits:ReturnType<RecruitState['save']>;campaign:ReturnType<CampaignState['save']>;refillElapsed:number;achievements:{id:string;rewards:string[]}[]};
function requireSave(ok:unknown,message:string):asserts ok{if(!ok)throw new Error('Invalid world save: '+message);}
function obj(v:unknown):Record<string,unknown>{requireSave(v!==null&&typeof v==='object'&&!Array.isArray(v),'object expected');return v as Record<string,unknown>;}
function list(v:unknown,limit:number){requireSave(Array.isArray(v)&&v.length<=limit,'invalid list');return v as unknown[];}
function num(v:unknown,min=0,max=1e9){requireSave(typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,'invalid number');return v;}
function int(v:unknown,min=0,max=1e9){const n=num(v,min,max);requireSave(Number.isSafeInteger(n),'invalid integer');return n;}
function str(v:unknown,max=128){requireSave(typeof v==='string'&&v.length>0&&v.length<=max&&!/[\x00-\x1f\x7f]/.test(v),'invalid string');return v;}
function bool(v:unknown){requireSave(typeof v==='boolean','invalid boolean');}
function unique<T>(v:T[]){requireSave(new Set(v).size===v.length,'duplicate identifier');return v;}
function pos(v:Record<string,unknown>){return {x:num(v.x,-WORLD_HALF,WORLD_HALF),z:num(v.z,-WORLD_HALF,WORLD_HALF)};}
function vitals(raw:unknown){const v=obj(raw);for(const k of ['health','hunger','thirst','stamina'])num(v[k],0,100);bool(v.exhausted);}
function combatant(v:Record<string,unknown>){pos(v);str(v.id);vitals(v.vitals);requireSave(isWeapon(v.equipped),'weapon');int(v.kills);num(v.attackCooldown,0,2);num(v.facing,-10,10);bool(v.moving);}
function item(v:unknown){requireSave(isItem(v),'unknown item');}
function serialId(raw:unknown,prefix:string,serial:number){const id=str(raw);requireSave(new RegExp('^'+prefix+'-[1-9][0-9]*$').test(id)&&Number(id.slice(prefix.length+1))<=serial,'invalid serial id');return id;}
function reward(v:unknown){const r=str(v,32);requireSave(/^(?:[1-9]|[1-9][0-9]|100)-Day Survivor$/.test(r),'invalid reward');return r;}
export function parseSave(text:string):WorldSave{requireSave(text.length<=MAX_SAVE_BYTES,'save too large');return validateSave(JSON.parse(text));}
export function validateSave(raw:unknown):WorldSave{
 const d=obj(raw);requireSave(d.version===SAVE_VERSION,'unsupported version');
 const players=list(d.players,4).map(obj);const ids=unique(players.map(p=>{combatant(p);str(p.name,20);bool(p.sprinting);return str(p.id);}));
 const loot=obj(d.loot),ls=int(loot.serial);const spots=(raw:unknown,limit:number)=>{const arr=list(raw,limit).map(obj);unique(arr.map(l=>{pos(l);item(l.item);return serialId(l.id,'loot',ls);}));return arr;};spots(loot.ground,160);spots(loot.refillSpots,160);
 const bags=list(loot.bags,4).map(obj);requireSave(bags.length===ids.length,'missing inventory');unique(bags.map(b=>{const id=str(b.id);requireSave(ids.includes(id),'unknown inventory owner');const stacks=list(b.bag,12).map(obj);let count=0;unique(stacks.map(s=>{item(s.item);count+=int(s.quantity,1,12);return s.item;}));requireSave(count<=INVENTORY_CAPACITY,'inventory overflow');return id;}));
 for(const p of players)requireSave(hasWeapon(p.equipped as PlayerView['equipped'],bags.find(b=>b.id===p.id)!.bag as WorldSave['loot']['bags'][number]['bag']),'equipped weapon not owned');
 const construction=obj(d.construction),cs=int(construction.serial);const structures=list(construction.structures,STRUCTURE_LIMIT).map(obj);unique(structures.map(s=>{const p=parsePlacement(s);requireSave(p,'invalid structure');num(s.health,Number.MIN_VALUE,RECIPES[p.kind].health);return serialId(s.id,'structure',cs);}));
 const obstacles=structureObstacles(structures as unknown as WorldSave['construction']['structures']);for(const p of players)requireSave(!blocked(pos(p),obstacles),'blocked player');
 const c=obj(d.combat);num(c.elapsed,0,1e9);num(c.grace,0,1e9);bool(c.night);int(c.wave);num(c.difficulty,1,2);int(c.killCount);unique(list(c.enemies,18).map(obj).map(z=>{pos(z);requireSave(typeof z.kind==='string'&&Object.prototype.hasOwnProperty.call(ZOMBIES,z.kind),'unknown zombie');num(z.health,Number.MIN_VALUE,ZOMBIES[z.kind as keyof typeof ZOMBIES].health);num(z.facing,-10,10);bool(z.moving);num(z.cooldown,0,2);if(z.nightWave!==undefined)bool(z.nightWave);return str(z.id);}));
 const recruits=list(d.recruits,4).map(obj);unique(recruits.map(n=>{combatant(n);str(n.name,20);requireSave(n.owner===null||(typeof n.owner==='string'&&ids.includes(n.owner)),'unknown recruit owner');requireSave((n.order==='follow'||n.order==='stay'||n.order==='defend'),'unknown order');int(n.shells,0,AMMO_LIMIT);return str(n.id);}));for(const id of ids)requireSave(recruits.filter(n=>n.owner===id&&num(obj(n.vitals).health)>0).length<=RECRUIT_LIMIT,'recruit limit');
 const clock=obj(d.clock),config=obj(clock.config);int(clock.elapsedMs,0,720000000);int(config.daySeconds,1,3600);int(config.nightSeconds,1,3600);
 const campaign=obj(d.campaign),v=obj(campaign.view);int(v.run,1);const target=int(v.targetDays,1,100);int(v.daysSurvived,0,target);requireSave((v.status==='active'||v.status==='victory'||v.status==='defeat'),'unknown campaign status');num(v.resetSeconds,0,8);num(v.difficulty,1,2);int(v.kills);int(v.built);int(v.rescued,0,4);const rescued=unique(list(campaign.rescued,4).map(x=>str(x)));requireSave(rescued.length===v.rescued,'rescue count');const winners=unique(list(v.winners,4).map(x=>str(x)));if(v.status==='victory'){requireSave(v.daysSurvived===target&&winners.length>0&&v.reward===`${target}-Day Survivor`,'invalid victory');}else requireSave(v.reward===null&&winners.length===0,'unexpected victory reward');
 num(d.refillElapsed,0,60000);unique(list(d.achievements,1000).map(obj).map(a=>{unique(list(a.rewards,100).map(reward));return str(a.id);}));
 // Clone the validated JSON so callers cannot mutate live state through the source object.
 return structuredClone(d) as unknown as WorldSave;
}
