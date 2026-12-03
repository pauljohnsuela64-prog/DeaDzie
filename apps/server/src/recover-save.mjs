import {SaveStore,isSaveId} from './save-store.mjs';
const [id,confirm]=process.argv.slice(2);
if(!isSaveId(id)||confirm!=='--server-stopped'){console.error('Usage: node --experimental-strip-types apps/server/src/recover-save.mjs <world-id> --server-stopped');process.exitCode=1;}
else{try{new SaveStore().recover(id);console.log('Validated previous checkpoint restored.');}catch{console.error('Recovery failed; inspect backups and save directory.');process.exitCode=1;}}
