import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('HTML identifies phase and mounts client',async()=>{const s=await readFile(new URL('../apps/client/index.html',import.meta.url),'utf8');assert.match(s,/DeaDzie \| Phase 13/);assert.match(s,/id="root"/);assert.match(s,/\/src\/main.tsx/);});
test('responsive stylesheet exists',async()=>{const s=await readFile(new URL('../apps/client/style.css',import.meta.url),'utf8');assert.match(s,/color-scheme/);assert.match(s,/@media/);});
test('required documents exist',async()=>{for(const file of ['ROADMAP','GAME_DESIGN','ARCHITECTURE','PROGRESS','TESTING','ASSET_LICENSES','PHASE_01','PHASE_02','PHASE_03','PHASE_04','PHASE_05','PHASE_06','PHASE_07','PHASE_08','PHASE_09','PHASE_10','PHASE_11','PHASE_12','PHASE_13','DEPLOYMENT','RELEASE_CHECKLIST'])assert.ok((await readFile(new URL(`../docs/${file}.md`,import.meta.url),'utf8')).length>50);});
