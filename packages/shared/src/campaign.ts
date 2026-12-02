import type {ClockView} from './clock.ts';
export const DEFAULT_CAMPAIGN_DAYS=3, MAX_CAMPAIGN_DAYS=100, DEFEAT_RESET_SECONDS=8;
export function campaignDays(raw:unknown):number{
 const n=typeof raw==='number'||(typeof raw==='string'&&raw.trim())?Number(raw):NaN;
 return Number.isSafeInteger(n)&&n>=1&&n<=MAX_CAMPAIGN_DAYS?n:DEFAULT_CAMPAIGN_DAYS;
}
export type CampaignStatus='active'|'victory'|'defeat';
export type CampaignView={run:number;targetDays:number;daysSurvived:number;status:CampaignStatus;resetSeconds:number;difficulty:number;kills:number;rescued:number;built:number;winners:string[];reward:string|null};
export function nightDifficulty(day:number){return Math.min(2,1+Math.max(0,day-1)*.1);}
export class CampaignState{
 save(){return {view:this.snapshot(),rescued:[...this.rescued]};}
 restore(data:ReturnType<CampaignState['save']>){this.view={...data.view,winners:[...data.view.winners]};this.rescued=new Set(data.rescued);}

 private view:CampaignView;
 private rescued=new Set<string>();
 constructor(days:unknown=DEFAULT_CAMPAIGN_DAYS,run=1){this.view={run,targetDays:campaignDays(days),daysSurvived:0,status:'active',resetSeconds:0,difficulty:1,kills:0,rescued:0,built:0,winners:[],reward:null};}
 get active(){return this.view.status==='active';}
 snapshot():CampaignView{return {...this.view,winners:[...this.view.winners]};}
 recordRescue(id:string){if(this.active){this.rescued.add(id);this.view.rescued=this.rescued.size;}}
 recordBuild(){if(this.active)this.view.built++;}
 update(clock:ClockView,players:readonly {id:string;vitals:{health:number}}[],kills:number){
  if(!this.active||!players.length)return;
  this.view.kills=kills;
  this.view.daysSurvived=Math.min(this.view.targetDays,clock.day-1);
  this.view.difficulty=nightDifficulty(Math.min(clock.day,this.view.targetDays));
  const alive=players.filter(p=>p.vitals.health>0).map(p=>p.id);
  // Defeat takes precedence if the final simulation tick kills the last player.
  if(!alive.length){this.view.status='defeat';this.view.resetSeconds=DEFEAT_RESET_SECONDS;return;}
  if(this.view.daysSurvived>=this.view.targetDays){this.view.status='victory';this.view.winners=alive;this.view.reward=`${this.view.targetDays}-Day Survivor`;}
 }
 advanceReset(seconds:number):boolean{
  if(this.view.status!=='defeat')return false;
  this.view.resetSeconds=Math.max(0,this.view.resetSeconds-Math.round(Math.min(.1,Math.max(0,Number.isFinite(seconds)?seconds:0))*1000)/1000);
  return this.view.resetSeconds<.000001;
 }
}
