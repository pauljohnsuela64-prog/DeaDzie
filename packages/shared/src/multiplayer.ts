import {validateSave,type WorldSave} from './persistence.ts';
import {CampaignState,DEFAULT_CAMPAIGN_DAYS,type CampaignView} from './campaign.ts';
import {RecruitState,type RecruitView} from './recruits.ts';
import {WorldClock,DEFAULT_CYCLE,type CycleConfig,type ClockView} from './clock.ts';
import {ConstructionState,type StructureView} from './construction.ts';
import {blocked,SPAWN, type Vec} from './world.ts';
import {LootState,type LootView,type Stack} from './loot.ts';
import {freshVitals,stepSurvivor,consumableEffect,type Vitals} from './survival.ts';
import {CombatState,hasWeapon,type Weapon,type ZombieView} from './combat.ts';
export const MAX_PLAYERS=4;
export const TICK_MS=50;
export const INPUT_TIMEOUT_MS=300;
export type Input={x:number;z:number;sprint:boolean};
export type PlayerView=Vec & {id:string;name:string;facing:number;moving:boolean;sprinting:boolean;vitals:Vitals;equipped:Weapon;kills:number;attackCooldown:number};
export type WorldView={players:PlayerView[];loot:LootView[];inventory:Stack[];zombies:ZombieView[];safeSeconds:number;clock:ClockView;structures:StructureView[];recruits:RecruitView[];campaign:CampaignView;achievements?:string[];selfId?:string;saveId?:string};
const IDLE:Input={x:0,z:0,sprint:false};
export const SPAWNS:readonly Vec[]=[{x:0,z:13},{x:0,z:-9},{x:18,z:0},{x:-21,z:0},{x:5,z:18},{x:-5,z:-14},{x:18,z:17},{x:-18,z:16}];
export function cleanName(value:unknown):string {
  return typeof value==='string'?value.replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,20)||'Survivor':'Survivor';
}
export function parseInput(value:unknown):Input|null {
  if(!value||typeof value!=='object')return null;
  const v=value as Record<string,unknown>;
  if(typeof v.x!=='number'||typeof v.z!=='number'||!Number.isFinite(v.x)||!Number.isFinite(v.z)||typeof v.sprint!=='boolean'||Math.abs(v.x)>1.001||Math.abs(v.z)>1.001)return null;
  const length=Math.max(1,Math.hypot(v.x,v.z));return {x:v.x/length,z:v.z/length,sprint:v.sprint};
}
type Player={view:PlayerView;input:Input;lastInput:number};
export class World {
  private campaign:CampaignState;
  private suspended=new Set<string>();
  private achievements=new Map<string,Set<string>>();
  private activePlayers(){return [...this.players.values()].filter(p=>!this.suspended.has(p.view.id));}
  hasPlayer(id:string){return this.players.has(id);}
  isSuspended(id:string){return this.suspended.has(id);}
  suspend(id:string){const p=this.players.get(id);if(!p)return false;this.suspended.add(id);p.input=IDLE;p.view.moving=false;p.view.sprinting=false;return true;}
  resume(id:string){if(!this.suspended.has(id))return false;this.suspended.delete(id);return true;}
  save():WorldSave{return {version:1,players:[...this.players.values()].map(p=>({...p.view,vitals:{...p.view.vitals},moving:false,sprinting:false})),loot:this.loot.save(),combat:this.combat.save(),clock:this.clock.save(),construction:this.construction.save(),recruits:this.recruits.save(),campaign:this.campaign.save(),refillElapsed:this.refillElapsed,achievements:[...this.achievements].map(([id,rewards])=>({id,rewards:[...rewards]}))};}
  static restore(raw:unknown,random:()=>number=Math.random,suspendAll=false):World{
    const d=validateSave(raw),w=new World(random,undefined,d.clock.config,d.campaign.view.targetDays);
    w.loot.restore(d.loot);w.combat.restore(d.combat);w.clock.restore(d.clock);w.construction.restore(d.construction);w.recruits.restore(d.recruits);w.campaign.restore(d.campaign);w.refillElapsed=d.refillElapsed;
    for(const view of d.players){w.players.set(view.id,{view:{...view,vitals:{...view.vitals},moving:false,sprinting:false},input:IDLE,lastInput:0});if(suspendAll)w.suspended.add(view.id);}
    w.achievements=new Map(d.achievements.map(a=>[a.id,new Set(a.rewards)]));return w;
  }
  private recordRewards(){const c=this.campaign.snapshot();if(c.status==='victory'&&c.reward)for(const id of c.winners){const rewards=this.achievements.get(id)??new Set<string>();rewards.add(c.reward);this.achievements.set(id,rewards);}}
  private cycle:CycleConfig;
  private refillElapsed=0;
  private players=new Map<string,Player>();
  private now=0;
  private random:()=>number;
  private loot:LootState;
  private combat:CombatState;
 private clock:WorldClock;
 private construction=new ConstructionState();
 private recruits=new RecruitState();
  constructor(random:()=>number=Math.random,combat:CombatState=new CombatState(),cycle:CycleConfig=DEFAULT_CYCLE,days:unknown=DEFAULT_CAMPAIGN_DAYS){this.random=random;this.cycle=cycle;this.loot=new LootState(random);this.loot.addConstructionSupplies();this.loot.addExpansionSupplies();this.loot.prepareRefills();this.combat=combat;this.clock=new WorldClock(cycle);this.campaign=new CampaignState(days);}
  join(id:string,name:unknown):PlayerView {
    if(!this.campaign.active)throw new Error('Campaign finished; wait for a new run');
    if(this.players.has(id)||this.players.size>=MAX_PLAYERS)throw new Error('Room full or duplicate player');
    const free=SPAWNS.filter(p=>!blocked(p,this.construction.obstacles())&&[...this.players.values()].every(o=>Math.hypot(p.x-o.view.x,p.z-o.view.z)>2));
    // Fallback scan covers the unlikely case where every predefined spawn is occupied.
    const candidates=free.length?free:Array.from({length:121},(_,i)=>({x:(i%11-5)*5,z:(Math.floor(i/11)-5)*5})).filter(p=>!blocked(p,this.construction.obstacles())&&[...this.players.values()].every(o=>Math.hypot(p.x-o.view.x,p.z-o.view.z)>2));
    const p=candidates[Math.min(candidates.length-1,Math.max(0,Math.floor(this.random()*candidates.length)))];
    if(!p)throw new Error('No safe spawn');
    const view={...p,id,name:cleanName(name),facing:0,moving:false,sprinting:false,vitals:freshVitals(),equipped:'fists' as Weapon,kills:0,attackCooldown:0};
    this.players.set(id,{view,input:IDLE,lastInput:this.now});this.loot.join(id);return {...view,vitals:{...view.vitals}};
  }
  leave(id:string){this.recruits.release(id);this.suspended.delete(id);this.players.delete(id);this.loot.leave(id);if(this.activePlayers().length)this.campaign.update(this.clock.snapshot(),this.activePlayers().map(p=>p.view),this.combat.totalKills);this.recordRewards();}
  pickup(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return false;const p=this.players.get(id);return !!p&&p.view.vitals.health>0&&this.loot.pickup(id,p.view,raw,this.construction.obstacles());}
  drop(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return false;const p=this.players.get(id);if(!p||p.view.vitals.health<=0||!this.loot.drop(id,p.view,raw,this.construction.obstacles()))return false;if(!hasWeapon(p.view.equipped,this.loot.inventory(id)))p.view.equipped='fists';return true;}
  consume(id:string,raw:unknown):boolean{if(!this.campaign.active||this.suspended.has(id))return false;
    const p=this.players.get(id);if(!p)return false;
    const next=consumableEffect(p.view.vitals,raw);
    if(!next||!this.loot.consume(id,raw))return false;
    p.view.vitals=next;return true;
  }
  equip(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return false;const p=this.players.get(id);return !!p&&this.combat.equip(p.view,raw,this.loot.inventory(id));}
  attack(id:string,raw:unknown=null){if(!this.campaign.active||this.suspended.has(id))return false;const p=this.players.get(id);return raw==null&&!!p&&this.combat.attack(p.view,this.loot.inventory(id),ammo=>this.loot.spend(id,ammo),this.construction.obstacles());}
  build(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return 'Campaign finished or survivor disconnected';const p=this.players.get(id);if(!p||p.view.vitals.health<=0)return 'Survivor unavailable';const result=this.construction.build(raw,p.view,this.loot.inventory(id),[...[...this.players.values()].map(q=>q.view),...this.combat.snapshot(),...this.recruits.snapshot().filter(n=>n.health>0)],this.loot.snapshot(),cost=>this.loot.spendMany(id,cost));if(result.startsWith('Built '))this.campaign.recordBuild();return result;}
  repair(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return 'Campaign finished or survivor disconnected';const p=this.players.get(id);if(!p||p.view.vitals.health<=0)return 'Survivor unavailable';return this.construction.repair(raw,p.view,cost=>this.loot.spendMany(id,cost));}
  recruit(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return 'Campaign finished or survivor disconnected';const p=this.players.get(id);const result=p?this.recruits.recruit(p.view,raw,this.construction.obstacles()):'Survivor unavailable';if(result.startsWith('Recruited ')&&typeof raw==='string')this.campaign.recordRescue(raw);return result;}
  command(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return 'Campaign finished or survivor disconnected';const p=this.players.get(id);return p?this.recruits.command(p.view,raw):'Survivor unavailable';}
  transfer(id:string,raw:unknown){if(!this.campaign.active||this.suspended.has(id))return 'Campaign finished or survivor disconnected';const p=this.players.get(id);if(!p)return 'Survivor unavailable';const result=this.recruits.transfer(p.view,raw,item=>this.loot.spend(id,item),this.construction.obstacles());if(!hasWeapon(p.view.equipped,this.loot.inventory(id)))p.view.equipped='fists';return result;}
  input(id:string,raw:unknown):boolean {if(!this.campaign.active||this.suspended.has(id))return false;
    const p=this.players.get(id),input=parseInput(raw);if(!p||!input||p.view.vitals.health<=0)return false;
    p.input=input;p.lastInput=this.now;return true;
  }
  get campaignRun(){return this.campaign.snapshot().run;}
  private resetWorld(){
    const previous=this.campaign.snapshot(),members=[...this.players.values()].map(p=>({id:p.view.id,name:p.view.name}));
    const dormant=new Set(this.suspended);this.suspended.clear();this.players.clear();this.now=0;this.refillElapsed=0;
    this.loot=new LootState(this.random);this.loot.addConstructionSupplies();this.loot.addExpansionSupplies();this.loot.prepareRefills();this.combat=new CombatState();
    this.construction=new ConstructionState();this.recruits=new RecruitState();this.clock=new WorldClock(this.cycle);
    this.campaign=new CampaignState(previous.targetDays,previous.run+1);
    for(const member of members){this.join(member.id,member.name);if(dormant.has(member.id))this.suspend(member.id);}
  }
  restart(id:string,raw:unknown=null){const c=this.campaign.snapshot();if(this.suspended.has(id)||raw!=null||c.status!=='victory'||!this.players.has(id)||(!c.winners.includes(id)&&c.winners.some(w=>this.players.has(w)&&!this.suspended.has(w))))return false;this.resetWorld();return true;}
  // Offline-only convenience. Not exposed as a server message.
  resetPosition(id:string){const p=this.players.get(id);if(!this.campaign.active||!p||p.view.vitals.health<=0||blocked(SPAWN,this.construction.obstacles()))return false;p.view={...p.view,...SPAWN,facing:0,moving:false,sprinting:false};p.input=IDLE;return true;}
  tick(elapsed=TICK_MS){
    // Bound catch-up to avoid large jumps after a stalled event loop.
    const ms=Number.isFinite(elapsed)?Math.max(0,Math.min(elapsed,100)):0;
    if(!this.activePlayers().length)return;
    if(!this.campaign.active){if(this.campaign.advanceReset(ms/1000))this.resetWorld();return;}
    this.now+=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
    for(const p of this.activePlayers()){
      const i=this.now-p.lastInput>INPUT_TIMEOUT_MS?IDLE:p.input;
      const step=stepSurvivor(p.view.vitals,p.view,i,i.sprint,ms/1000,this.construction.obstacles());
      p.view={...p.view,...step.position,vitals:step.vitals,moving:step.moving,sprinting:step.sprinting,facing:step.moving?Math.atan2(-i.x,-i.z):p.view.facing};
    }
    const combatants=this.activePlayers().map(p=>p.view);
    const previousDay=this.clock.snapshot().day;
    const clock=this.clock.tick(ms/1000);
    this.combat.setCampaignDay(clock.day);
    this.recruits.tick(combatants,this.combat,ms/1000,this.construction.obstacles(),this.suspended);
    const allies=[...combatants,...this.recruits.combatants(this.suspended)];
    this.combat.setNight(clock.period==='night',allies,this.construction.obstacles());
    this.combat.tick(allies,ms/1000,this.construction);
    for(const p of this.activePlayers())if(p.view.vitals.health<=0){p.view.moving=false;p.view.sprinting=false;this.recruits.release(p.view.id);}
    this.campaign.update(clock,combatants,this.combat.totalKills);this.recordRewards();
    if(this.campaign.active){
      this.refillElapsed+=ms;
      if(clock.day!==previousDay||this.refillElapsed>=60000){this.loot.replenish(this.construction.obstacles(),clock.day!==previousDay);this.refillElapsed=0;}
    }else for(const p of this.players.values()){p.input=IDLE;p.view.moving=false;p.view.sprinting=false;}
  }
  snapshot(id?:string):WorldView{return {players:this.activePlayers().map(p=>({...p.view,vitals:{...p.view.vitals}})),loot:this.loot.snapshot(),inventory:id?this.loot.inventory(id):[],zombies:this.combat.snapshot(),safeSeconds:this.combat.safeSeconds,clock:this.clock.snapshot(),structures:this.construction.snapshot(),recruits:this.recruits.snapshot(),campaign:this.campaign.snapshot(),achievements:id?[...(this.achievements.get(id)??[])]:[]};}
}
