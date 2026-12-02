export type CycleConfig={daySeconds:number;nightSeconds:number};
export type ClockView=CycleConfig & {day:number;period:'day'|'night';elapsedSeconds:number;remainingSeconds:number};
export const DEFAULT_CYCLE:Readonly<CycleConfig>=Object.freeze({daySeconds:420,nightSeconds:180});
export function cycleConfig(day:unknown,night:unknown):CycleConfig{
 const seconds=(raw:unknown,fallback:number)=>{const n=typeof raw==='number'||(typeof raw==='string'&&raw.trim())?Number(raw):NaN;return Number.isSafeInteger(n)&&n>=1&&n<=3600?n:fallback;};
 return {daySeconds:seconds(day,DEFAULT_CYCLE.daySeconds),nightSeconds:seconds(night,DEFAULT_CYCLE.nightSeconds)};
}
export class WorldClock{
 save(){return {elapsedMs:this.elapsedMs,config:{...this.config}};}
 restore(data:ReturnType<WorldClock['save']>){this.elapsedMs=data.elapsedMs;this.config={...data.config};}

 private elapsedMs=0;
 private config:CycleConfig;
 constructor(config:CycleConfig=DEFAULT_CYCLE){this.config=cycleConfig(config.daySeconds,config.nightSeconds);}
 snapshot():ClockView{
  const {daySeconds,nightSeconds}=this.config,cycle=(daySeconds+nightSeconds)*1000;
  const day=Math.floor(this.elapsedMs/cycle)+1,offset=this.elapsedMs%cycle,isDay=offset<daySeconds*1000;
  const elapsedSeconds=(isDay?offset:offset-daySeconds*1000)/1000;
  return {daySeconds,nightSeconds,day,period:isDay?'day':'night',elapsedSeconds,remainingSeconds:Math.max(0,(isDay?daySeconds:nightSeconds)-elapsedSeconds)};
 }
 // Use the same bounded simulation delta as movement and survival. No wall-clock catch-up.
 tick(seconds:number):ClockView{
  if(Number.isFinite(seconds)&&seconds>0)this.elapsedMs+=Math.round(Math.min(.1,seconds)*1000);
  return this.snapshot();
 }
}
export function daylight(c:ClockView):number{
 const length=c.period==='day'?c.daySeconds:c.nightSeconds;
 const edge=Math.min(20,length/4),distance=Math.min(c.elapsedSeconds,c.remainingSeconds);
 const fade=Math.max(0,Math.min(1,distance/edge));
 const smooth=fade*fade*(3-2*fade);
 return c.period==='day'?.32+.68*smooth:.32-.25*smooth;
}
