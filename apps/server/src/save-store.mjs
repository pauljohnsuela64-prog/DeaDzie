import {mkdirSync,statSync,readFileSync,writeFileSync,renameSync,unlinkSync,openSync,fsyncSync,closeSync,readdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID,createHash} from 'node:crypto';
import {parseSave,MAX_SAVE_BYTES} from '../../../packages/shared/src/persistence.ts';
export const isSaveId=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const playerIdentity=token=>typeof token==='string'&&/^[a-f0-9]{64}$/.test(token)?'player-'+createHash('sha256').update(token).digest('hex'):null;
function readValidated(file){if(statSync(file).size>MAX_SAVE_BYTES)throw new Error('Save too large');const bytes=readFileSync(file);if(bytes.length>MAX_SAVE_BYTES)throw new Error('Save too large');const text=bytes.toString('utf8');parseSave(text);return text;}
function atomicWrite(directory,file,data){const temp=join(directory,`.${randomUUID()}.tmp`);let fd;try{fd=openSync(temp,'wx',0o600);writeFileSync(fd,data,'utf8');fsyncSync(fd);closeSync(fd);fd=undefined;renameSync(temp,file);}finally{if(fd!==undefined)closeSync(fd);try{unlinkSync(temp);}catch(e){if(e.code!=='ENOENT')throw e;}}}
export class SaveStore{
 constructor(directory=process.env.DEADZIE_SAVE_DIR||join(homedir(),'.deadzie','saves'),limit=128){this.directory=resolve(directory);this.limit=limit;}
 path(id){if(!isSaveId(id))throw new Error('Invalid save identifier');return join(this.directory,id+'.json');}
 backupPath(id){return this.path(id)+'.bak';}
 load(id){return parseSave(readValidated(this.path(id)));}
 loadBackup(id){return parseSave(readValidated(this.backupPath(id)));}
 write(id,world){const file=this.path(id),data=JSON.stringify(world.save());if(Buffer.byteLength(data)>MAX_SAVE_BYTES)throw new Error('Save too large');parseSave(data);mkdirSync(this.directory,{recursive:true,mode:0o700});
  if(existsSync(file)){// Do not overwrite a corrupted primary or its last known-good backup silently.
   const previous=readValidated(file);if(previous===data)return;atomicWrite(this.directory,this.backupPath(id),previous);
  }else if(readdirSync(this.directory).filter(n=>n.endsWith('.json')&&isSaveId(n.slice(0,-5))).length>=this.limit)throw new Error('Save capacity reached');
  atomicWrite(this.directory,file,data);
 }
 // Operator-only recovery. Stop the server first; never restore a live world on disk.
 recover(id){const raw=readValidated(this.backupPath(id));atomicWrite(this.directory,this.path(id),raw);return parseSave(raw);}
}
