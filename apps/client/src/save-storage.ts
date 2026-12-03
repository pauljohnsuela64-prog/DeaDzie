import {parseSave,MAX_SAVE_BYTES,type WorldSave} from '../../../packages/shared/src/persistence.ts';
const OFFLINE_KEY='deadzie.offline.v1';
const ONLINE_PREFIX='deadzie.online.v1.';
export function resolveEndpoint(config:unknown, origin?:string):string {
 if(config==='same-origin'){if(!origin||!/^https?:\/\//.test(origin))throw new Error('Same-origin server requires HTTP(S)');return origin;}
 return typeof config==='string'&&config.trim()?config.trim():'http://127.0.0.1:2567';
}
export const endpoint=resolveEndpoint(import.meta.env?.VITE_GAME_SERVER,typeof location==='undefined'?undefined:location.origin);
export type OnlineSave={saveId:string;roomCode:string;token:string;name:string;endpoint:string;updatedAt:number};
export function offlineExists(){try{return localStorage.getItem(OFFLINE_KEY)!==null;}catch{return false;}}
export function loadOffline():WorldSave{const data=localStorage.getItem(OFFLINE_KEY);if(!data)throw new Error('No offline checkpoint found');return parseSave(data);}
export function saveOffline(data:WorldSave){const raw=JSON.stringify(data);if(raw.length>MAX_SAVE_BYTES)throw new Error('Save too large');parseSave(raw);localStorage.setItem(OFFLINE_KEY,raw);}
export function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');}
export function saveOnline(record:OnlineSave){localStorage.setItem(ONLINE_PREFIX+record.token,JSON.stringify(record));}
export function listOnline():OnlineSave[]{const result:OnlineSave[]=[];try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith(ONLINE_PREFIX))continue;try{const r=JSON.parse(localStorage.getItem(key)??'null') as OnlineSave;if(r&&r.endpoint===endpoint&&typeof r.name==='string'&&/^[a-f0-9]{64}$/.test(r.token)&&typeof r.saveId==='string'&&typeof r.roomCode==='string'&&Number.isFinite(r.updatedAt))result.push(r);}catch{/* Ignore malformed credential records. */}}}catch{/* Storage unavailable. */}return result.sort((a,b)=>b.updatedAt-a.updatedAt);}
