import {mkdirSync,statSync,readFileSync,writeFileSync,renameSync,unlinkSync,openSync,fsyncSync,closeSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID,createHash} from 'node:crypto';
import {parseSave,MAX_SAVE_BYTES} from '../../../packages/shared/src/persistence.ts';
export const isSaveId=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const playerIdentity=token=>typeof token==='string'&&/^[a-f0-9]{64}$/.test(token)?'player-'+createHash('sha256').update(token).digest('hex'):null;
export class SaveStore{
 constructor(directory=process.env.DEADZIE_SAVE_DIR||join(homedir(),'.deadzie','saves')){this.directory=resolve(directory);}
 path(id){if(!isSaveId(id))throw new Error('Invalid save identifier');return join(this.directory,id+'.json');}
 load(id){const file=this.path(id);if(statSync(file).size>MAX_SAVE_BYTES)throw new Error('Save too large');const bytes=readFileSync(file);if(bytes.length>MAX_SAVE_BYTES)throw new Error('Save too large');return parseSave(bytes.toString('utf8'));}
 write(id,world){const file=this.path(id),data=JSON.stringify(world.save());if(Buffer.byteLength(data)>MAX_SAVE_BYTES)throw new Error('Save too large');parseSave(data);mkdirSync(this.directory,{recursive:true,mode:0o700});const temp=join(this.directory,`.${id}.${randomUUID()}.tmp`);let fd;
  try{fd=openSync(temp,'wx',0o600);writeFileSync(fd,data,'utf8');fsyncSync(fd);closeSync(fd);fd=undefined;renameSync(temp,file);}finally{if(fd!==undefined)closeSync(fd);try{unlinkSync(temp);}catch(e){if(e.code!=='ENOENT')throw e;}}
 }
}
