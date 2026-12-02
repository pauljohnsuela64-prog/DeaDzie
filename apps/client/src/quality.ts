/** Presentation only: never changes simulation time or authoritative state. */
export type Quality='auto'|'low'|'balanced'|'high';
export type Level=Exclude<Quality,'auto'>;
export const QUALITY_KEY='deadzie.graphics.v1';
export const PROFILES={low:{pixelRatio:.75,shadows:false,fogDay:44,fogNight:28,animatedLoot:false},balanced:{pixelRatio:1,shadows:true,fogDay:68,fogNight:34,animatedLoot:true},high:{pixelRatio:1.5,shadows:true,fogDay:92,fogNight:40,animatedLoot:true}} as const;
export function parseQuality(raw:unknown):Quality{return raw==='low'||raw==='balanced'||raw==='high'||raw==='auto'?raw:'auto';}
export function readQuality():Quality{try{return parseQuality(localStorage.getItem(QUALITY_KEY));}catch{return 'auto';}}
export function writeQuality(value:Quality){try{localStorage.setItem(QUALITY_KEY,parseQuality(value));}catch{/* Settings are optional. */}}
export function pixelRatio(level:Level,dpr:number){return Math.min(Number.isFinite(dpr)&&dpr>0?dpr:1,PROFILES[level].pixelRatio);}
export type GraphicsStatus={preset:Quality;level:Level;fps:number|null;drawCalls:number};
const levels:Level[]=['low','balanced','high'];
export class QualityController{
 preset:Quality;level:Level;fps:number|null=null;
 private ms=0;private frames=0;private slow=0;private fast=0;
 constructor(preset:Quality='auto'){this.preset=parseQuality(preset);this.level=this.preset==='auto'?'balanced':this.preset;}
 select(value:Quality){this.preset=parseQuality(value);this.level=this.preset==='auto'?'balanced':this.preset;this.resetSamples();}
 resetSamples(){this.ms=0;this.frames=0;this.fast=0;this.slow=0;this.fps=null;}
 /** Real frame intervals, not clamped simulation delta. Hidden gaps reset samples. */
 sample(ms:number):boolean{
  if(!Number.isFinite(ms)||ms<=0)return false;
  if(ms>1000){this.resetSamples();return false;}
  this.ms+=ms;this.frames++;if(this.ms<1000)return false;
  this.fps=Math.round(this.frames*1000/this.ms);this.ms=0;this.frames=0;
  if(this.preset!=='auto')return false;
  this.slow=this.fps<38?this.slow+1:0;this.fast=this.fps>=58?this.fast+1:0;
  const index=levels.indexOf(this.level);let next=index;
  if(this.slow>=3)next=Math.max(0,index-1);else if(this.fast>=8)next=Math.min(2,index+1);
  if(next===index)return false;
  this.level=levels[next];this.slow=0;this.fast=0;return true;
 }
}
