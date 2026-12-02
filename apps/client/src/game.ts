import {RecruitState,recruitReach,type RecruitView,type Order} from '../../../packages/shared/src/recruits.ts';
import {WorldClock,cycleConfig,daylight,type ClockView} from '../../../packages/shared/src/clock.ts';
import * as T from 'three';
import {ConstructionState,RECIPES,pieces,previewPlacement,validatePlacement,structureObstacles,repairTarget,type StructureKind,type StructureView,type Placement} from '../../../packages/shared/src/construction.ts';
import {movement,OBSTACLES,BUILDINGS,SPAWN,type Obstacle} from '../../../packages/shared/src/world.ts';
import {LootState,ITEMS,nearestLoot,type LootView,type Stack,type ItemId} from '../../../packages/shared/src/loot.ts';
import {freshVitals,stepSurvivor,consumableEffect,type Vitals} from '../../../packages/shared/src/survival.ts';
import {CombatState,WEAPONS,ZOMBIES,hasWeapon,nearestTarget,type Combatant,type Weapon,type ZombieView} from '../../../packages/shared/src/combat.ts';
import type {Session} from './network';
export type Snapshot={x:number;z:number;sprinting:boolean;moving:boolean;inventory:Stack[];vitals:Vitals;nearby?:LootView;equipped:Weapon;kills:number;attackCooldown:number;zombieCount:number;safeSeconds:number;clock:ClockView;target?:ZombieView;structures:StructureView[];buildKind:StructureKind|null;buildError:string|null;buildMessage:string;repairable?:StructureView;recruits:RecruitView[];recruitMessage:string;reachableRecruits:string[]};
export type GameHandle={reset:()=>void;drop:(item:ItemId)=>void;consume:(item:ItemId)=>void;equip:(item:Weapon)=>void;attack:()=>void;selectBuild:(kind:StructureKind|null)=>void;rotateBuild:()=>void;build:()=>void;repair:()=>void;recruit:(id:string)=>void;command:(id:string,order:Order)=>void;transfer:(id:string,item:ItemId)=>void;dispose:()=>void};
const material=(color:number)=>new T.MeshStandardMaterial({color,roughness:1});
export function startGame(host:HTMLDivElement,onState:(s:Snapshot)=>void,onError:(s:string)=>void,session?:Session):GameHandle{
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.setClearColor(0xa5b6aa);renderer.outputColorSpace=T.SRGBColorSpace;
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Game scene: focus to use keyboard controls');host.append(canvas);
  const scene=new T.Scene();scene.background=new T.Color(0xa5b6aa);scene.fog=new T.Fog(0xa5b6aa,33,92);
  const camera=new T.PerspectiveCamera(57,1,.1,110);
  const ambient=new T.HemisphereLight(0xe8f0db,0x424c37,2.1);scene.add(ambient);
  const daySky=new T.Color(0xa5b6aa),nightSky=new T.Color(0x17243c),sky=new T.Color();
  const sun=new T.DirectionalLight(0xffe2b4,2.7);sun.position.set(-18,30,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:90});sun.shadow.normalBias=.035;scene.add(sun);
  const mats={grass:material(0x71805a),road:material(0x777b70),dirt:material(0x91866b),concrete:material(0x999688),wall:material(0x727c65),roof:material(0x464c43),door:material(0x554b39),glass:material(0x344b4c),wood:material(0x69513b),leaves:material(0x435d3c),leaves2:material(0x546b42),crate:material(0x91744d),coat:material(0x6b7257),pants:material(0x353a35),skin:material(0xd2ab88),boots:material(0x292c28),accent:material(0xc5b17b),walker:material(0x697d40),runner:material(0xa04e3e),infected:material(0x9abf78)};
  function box(parent:T.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,m:T.Material,shadow=true){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
  box(scene,68,.2,68,0,-.11,0,mats.grass,false);
  box(scene,6,.025,68,0,.01,0,mats.road,false);box(scene,68,.025,5,0,.012,0,mats.road,false);
  for(const x of [-7,7])for(const z of [-9,8])box(scene,6,.02,9,x,.017,z,mats.dirt,false);
  for(let z=-31;z<34;z+=5){if(Math.abs(z)>3)box(scene,.12,.02,2.2,0,.029,z,mats.accent,false);}
  for(let x=-31;x<34;x+=5){if(Math.abs(x)>4)box(scene,2.2,.02,.12,x,.03,0,mats.accent,false);}
  const blockers:T.Mesh[]=[];
  function obstacle(o:Obstacle){
    const group=new T.Group();group.position.set(o.x,0,o.z);scene.add(group);
    if(o.kind==='tree'){
      blockers.push(box(group,o.w,2.8,o.d,0,1.4,0,mats.wood));
      for(const [r,h,y] of [[2,3,2.8],[1.5,2.5,4.2],[.9,1.8,5.3]]){const m=new T.Mesh(new T.ConeGeometry(r,h,6),y>4?mats.leaves2:mats.leaves);m.position.y=y;m.castShadow=true;group.add(m);}return;
    }
    blockers.push(box(group,o.w,o.h,o.d,0,o.h/2,0,o.kind==='crate'?mats.crate:o.kind==='wall'?mats.wall:mats.concrete));
  }
  for(const b of BUILDINGS){
    box(scene,b.w,.08,b.d,b.x,.04,b.z,mats.concrete,false);
    box(scene,1.8,.06,.8,b.x,.03,b.z+b.d/2,mats.wood,false);
  }
  OBSTACLES.forEach(obstacle);
  // Roofless cutaway buildings keep the third-person camera readable indoors.
  const lootGeometry=new T.BoxGeometry(.34,.26,.34), markerGeometry=new T.OctahedronGeometry(.13);
  const lootMaterials=Object.fromEntries(Object.entries(ITEMS).map(([id,item])=>[id,material(item.color)])) as Record<ItemId,T.MeshStandardMaterial>;
  const markerMaterial=new T.MeshBasicMaterial({color:0xffde85});
  const lootModels=new Map<string,T.Group>();
  function syncLoot(items:LootView[],now:number){
    const seen=new Set<string>();
    for(const item of items){seen.add(item.id);let model=lootModels.get(item.id);if(!model){
      model=new T.Group();model.position.set(item.x,.18,item.z);
      const mesh=new T.Mesh(lootGeometry,lootMaterials[item.item]);mesh.castShadow=true;model.add(mesh);
      const marker=new T.Mesh(markerGeometry,markerMaterial);marker.position.y=.56;model.add(marker);scene.add(model);lootModels.set(item.id,model);
    }model.rotation.y=now*.0015;model.children[1].position.y=.58+Math.sin(now*.003)*.08;}
    for(const [id,model] of lootModels)if(!seen.has(id)){scene.remove(model);lootModels.delete(id);}
  }
  const soloLoot=session?undefined:new LootState();soloLoot?.join('local');soloLoot?.addConstructionSupplies();
  const soloConstruction=session?undefined:new ConstructionState();
  const soloRecruits=session?undefined:new RecruitState();
  const recruitsNow=()=>session?session.getWorld()?.recruits??[]:soloRecruits?.snapshot()??[];
  let recruitMessage='';
  const structuresNow=()=>session?session.getWorld()?.structures??[]:soloConstruction?.snapshot()??[];
  const obstaclesNow=()=>structureObstacles(structuresNow());
  const lootNow=()=>session?session.getWorld()?.loot??[]:soloLoot?.snapshot()??[];
  const bagNow=()=>session?session.getWorld()?.inventory??[]:soloLoot?.inventory('local')??[];

  // Low perimeter markers communicate the simulation boundary without blocking the camera.
  for(let i=-32;i<=32;i+=4){for(const [x,z] of [[i,-33.9],[i,33.9],[-33.9,i],[33.9,i]])box(scene,.24,.7,.24,x,.35,z,mats.wood);}
  const player=new T.Group();scene.add(player);player.visible=!session;
  box(player,.55,.73,.34,0,1.08,0,mats.coat);box(player,.35,.39,.34,0,1.65,0,mats.skin);box(player,.37,.12,.36,0,1.88,0,mats.pants);
  box(player,.3,.44,.23,0,1.07,.23,mats.wood);
  function limb(x:number,y:number,width:number,height:number,m:T.Material){const g=new T.Group();g.position.set(x,y,0);player.add(g);box(g,width,height,width,0,-height/2,0,m);return g;}
  const legs=[limb(-.15,.73,.22,.62,mats.pants),limb(.15,.73,.22,.62,mats.pants)];
  legs.forEach(l=>box(l,.25,.15,.32,0,-.62,-.05,mats.boots));
  const arms=[limb(-.39,1.38,.18,.56,mats.coat),limb(.39,1.38,.18,.56,mats.coat)];
  legs.forEach((l,i)=>l.name=`leg-${i}`);arms.forEach((a,i)=>a.name=`arm-${i}`);
  // Visible held equipment is cloned with remote avatars; each clone owns visibility state.
  const hand=arms[1];
  const bat=box(hand,.12,.75,.12,0,-.53,-.14,mats.wood);bat.name='held-bat';bat.visible=false;
  const pipe=box(hand,.12,.65,.12,0,-.51,-.14,mats.concrete);pipe.name='held-pipe';pipe.visible=false;
  const gun=box(hand,.16,.16,.86,0,-.48,-.43,mats.pants);gun.name='held-shotgun';gun.visible=false;
  function showWeapon(model:T.Group,weapon:Weapon){for(const id of ['bat','pipe','shotgun']){const mesh=model.getObjectByName(`held-${id}`);if(mesh)mesh.visible=weapon===id;}}
  const others=new Map<string,{model:T.Group;label:T.Sprite;texture:T.CanvasTexture;gait:number}>();
  function removeOther(id:string,map=others){const entry=map.get(id);if(!entry)return;scene.remove(entry.model);entry.texture.dispose();(entry.label.material as T.SpriteMaterial).dispose();map.delete(id);}
  function addOther(id:string,name:string,map=others){
    const model=player.clone(true);model.visible=true;scene.add(model);
    const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=64;const ctx=labelCanvas.getContext('2d')!;
    ctx.fillStyle='#18231c';ctx.fillRect(0,0,256,64);ctx.font='bold 24px sans-serif';ctx.fillStyle='#f0e8c5';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,128,32,244);
    const texture=new T.CanvasTexture(labelCanvas);texture.colorSpace=T.SRGBColorSpace;
    const label=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:true}));label.position.y=2.35;label.scale.set(2.5,.625,1);model.add(label);
    const entry={model,label,texture,gait:0};map.set(id,entry);return entry;
  }
  const npcModels=new Map<string,{model:T.Group;label:T.Sprite;texture:T.CanvasTexture;gait:number}>();
  function syncRecruits(npcs:RecruitView[],dt:number){
    const seen=new Set<string>();for(const n of npcs){seen.add(n.id);let entry=npcModels.get(n.id);
      if(!entry){entry=addOther(n.id,`NPC · ${n.name}`,npcModels);entry.model.position.set(n.x,0,n.z);}else entry.model.position.lerp(new T.Vector3(n.x,0,n.z),Math.min(1,dt*18));
      entry.label.material.color.set(n.health<=0?0x9a9a9a:n.owner===null?0xffdc85:0x9af0c2);
      showWeapon(entry.model,n.equipped);entry.model.rotation.y=n.facing;entry.model.rotation.z=n.health<=0?Math.PI/2:0;
      entry.gait=n.moving&&n.health>0?entry.gait+dt*8:0;
      for(let i=0;i<2;i++){const l=entry.model.getObjectByName(`leg-${i}`),a=entry.model.getObjectByName(`arm-${i}`);if(l)l.rotation.x=Math.sin(entry.gait)*(i===0?1:-1)*.48;if(a)a.rotation.x=Math.sin(entry.gait)*(i===0?-1:1)*.36;}
    }for(const id of npcModels.keys())if(!seen.has(id))removeOther(id,npcModels);
  }
  const soloCombat=session?undefined:new CombatState();
  const soloClock=new WorldClock(cycleConfig(import.meta.env.VITE_DAY_SECONDS,import.meta.env.VITE_NIGHT_SECONDS));
  const waitingClock=new WorldClock().snapshot();
  const clockNow=()=>session?session.getWorld()?.clock??waitingClock:soloClock.snapshot();
  const soloFighter:Combatant={...SPAWN,id:'local',vitals:freshVitals(),equipped:'fists',kills:0,attackCooldown:0};
  let equipped:Weapon='fists',kills=0,attackCooldown=0;
  const zombieNow=()=>session?session.getWorld()?.zombies??[]:soloCombat?.snapshot()??[];
  const zombieModels=new Map<string,{model:T.Group;bar:T.Mesh;legs:T.Group[];gait:number}>();
  const healthMat=new T.MeshBasicMaterial({color:0xd85545});
  function removeZombie(id:string){const e=zombieModels.get(id);if(!e)return;scene.remove(e.model);e.model.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});zombieModels.delete(id);}
  function syncZombies(zombies:ZombieView[],dt:number){
    const seen=new Set<string>();for(const z of zombies){seen.add(z.id);let e=zombieModels.get(z.id);
      if(!e){const model=new T.Group(),coat=mats[z.kind];scene.add(model);model.position.set(z.x,0,z.z);
        box(model,.59,.75,.39,0,1.08,0,coat);box(model,.39,.42,.38,0,1.67,0,mats.infected);box(model,.25,.07,.05,0,1.67,-.2,mats.pants);
        const legs=[-.16,.16].map(x=>{const g=new T.Group();g.position.set(x,.73,0);model.add(g);box(g,.24,.7,.25,0,-.35,0,mats.pants);return g;});
        for(const x of [-.4,.4])box(model,.19,.19,.66,x,1.28,-.24,mats.infected);
        const bar=box(model,.9,.09,.07,0,2.07,0,healthMat,false);e={model,bar,legs,gait:0};zombieModels.set(z.id,e);
      }else e.model.position.lerp(new T.Vector3(z.x,0,z.z),Math.min(1,dt*18));
      e.model.rotation.y=z.facing;e.bar.scale.x=Math.max(.02,z.health/ZOMBIES[z.kind].health);e.gait=z.moving?e.gait+dt*(z.kind==='runner'?12:6):0;e.legs.forEach((l,i)=>l.rotation.x=Math.sin(e.gait)*(i===0?1:-1)*.48);
    }for(const id of zombieModels.keys())if(!seen.has(id))removeZombie(id);
  }
  // Structures render from authoritative snapshots, using the same collision pieces as simulation.
  const builtModels=new Map<string,{model:T.Group;solid:T.Mesh[];roof?:T.Mesh;bar:T.Mesh}>();
  const builtMaterial=material(0x936c45),tableMaterial=material(0x795334),barMaterial=new T.MeshBasicMaterial({color:0x9bc56b});
  const validGhost=new T.MeshBasicMaterial({color:0x8fe28d,transparent:true,opacity:.38,depthWrite:false}),invalidGhost=new T.MeshBasicMaterial({color:0xe77d71,transparent:true,opacity:.38,depthWrite:false});
  let ghost:T.Group|null=null,ghostKey='',buildKind:StructureKind|null=null,buildRotation:0|1=0,buildMessage='';
  function destroyModel(model:T.Group){scene.remove(model);model.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});}
  function removeBuilt(id:string){const e=builtModels.get(id);if(!e)return;destroyModel(e.model);for(const mesh of e.solid){const i=blockers.indexOf(mesh);if(i>=0)blockers.splice(i,1);}builtModels.delete(id);}
  function syncStructures(items:StructureView[]){
    const seen=new Set<string>();for(const s of items){seen.add(s.id);let entry=builtModels.get(s.id);
      if(!entry){const model=new T.Group();scene.add(model);const solid=pieces(s).map(o=>box(model,o.w,o.h,o.d,o.x,o.h/2,o.z,s.kind==='table'?tableMaterial:builtMaterial));blockers.push(...solid);
        // A cutaway roof remains visible outside, but is hidden near the player to preserve camera readability.
        const roof=s.kind==='shelter'?box(model,3.35,.16,3.35,s.x,2.22,s.z,builtMaterial):undefined;
        const bar=box(model,1.1,.08,.08,s.x,RECIPES[s.kind].h+.3,s.z,barMaterial,false);entry={model,solid,roof,bar};builtModels.set(s.id,entry);
      }
      entry.bar.scale.x=s.health/RECIPES[s.kind].health;entry.bar.visible=s.health<RECIPES[s.kind].health;
      if(entry.roof)entry.roof.visible=Math.hypot(position.x-s.x,position.z-s.z)>4;
    }for(const id of builtModels.keys())if(!seen.has(id))removeBuilt(id);
  }
  function buildPreview(){if(!buildKind||vitals.health<=0||(session&&!hasSpawn))return null;
    const placement=previewPlacement(position,yaw,buildKind,buildRotation),occupied=[...(session?.getWorld()?.players??[position]),...zombieNow(),...recruitsNow().filter(n=>n.health>0)];
    return {placement,error:validatePlacement(placement,position,bagNow(),structuresNow(),occupied,lootNow())};
  }
  function syncGhost(){const p=buildPreview(),key=p?JSON.stringify(p.placement)+String(!!p.error):'';if(key===ghostKey)return;ghostKey=key;if(ghost){destroyModel(ghost);ghost=null;}if(!p)return;
    ghost=new T.Group();scene.add(ghost);for(const o of pieces(p.placement))box(ghost,o.w,o.h,o.d,o.x,o.h/2,o.z,p.error?invalidGhost:validGhost,false);
  }
  function selectBuild(kind:StructureKind|null){buildKind=kind;buildMessage='';canvas.focus({preventScroll:true});}
  function rotateBuild(){buildRotation=buildRotation===0?1:0;canvas.focus({preventScroll:true});}
  function build(){const p=buildPreview();if(!p)return;if(p.error){buildMessage=p.error;return;}if(session)session.build(p.placement);else if(soloConstruction&&soloLoot){buildMessage=soloConstruction.build(p.placement,position,bagNow(),[...zombieNow(),...recruitsNow().filter(n=>n.health>0)],lootNow(),cost=>soloLoot.spendMany('local',cost));}canvas.focus({preventScroll:true});}
  function repair(){if(vitals.health<=0||(session&&!hasSpawn))return;const s=repairTarget(position,structuresNow());if(!s){buildMessage='No damaged structure in reach';return;}if(session)session.repair(s.id);else if(soloConstruction&&soloLoot)buildMessage=soloConstruction.repair(s.id,position,cost=>soloLoot.spendMany('local',cost));canvas.focus({preventScroll:true});}
  let lastSent=0,hasSpawn=false,vitals=soloFighter.vitals;
  let position={...SPAWN},yaw=0, facing=0, gait=0, last=performance.now(), report=0, frame=0, disposed=false, dragging=false, pointer=-1;
  const keys=new Set<string>();const supported=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyR','KeyF','Space','KeyB','KeyT']);
  const pressed=(...codes:string[])=>codes.some(code=>keys.has(code));
  const clear=()=>{keys.clear();dragging=false;pointer=-1;session?.send({x:0,z:0,sprint:false});};
  function collect(){if(vitals.health<=0||(session&&!hasSpawn))return;const item=nearestLoot(position,lootNow(),obstaclesNow());if(item){if(session)session.pickup(item.id);else soloLoot?.pickup('local',position,item.id,obstaclesNow());}}
  function drop(item:ItemId){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.drop(item);else {soloLoot?.drop('local',position,item,obstaclesNow());if(!hasWeapon(soloFighter.equipped,bagNow()))soloFighter.equipped='fists';equipped=soloFighter.equipped;}canvas.focus({preventScroll:true});}
  function consume(item:ItemId){if(vitals.health<=0||(session&&!hasSpawn))return;
    if(session)session.consume(item);else{const next=consumableEffect(vitals,item);if(next&&soloLoot?.consume('local',item))vitals=next;}canvas.focus({preventScroll:true});}
  function equip(item:Weapon){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.equip(item);else if(soloCombat?.equip(soloFighter,item,bagNow()))equipped=soloFighter.equipped;canvas.focus({preventScroll:true});}
  function attack(){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.attack();else{Object.assign(soloFighter,position,{vitals});soloCombat?.attack(soloFighter,bagNow(),()=>soloLoot?.spend('local','shell')??false,obstaclesNow());equipped=soloFighter.equipped;kills=soloFighter.kills;attackCooldown=soloFighter.attackCooldown;}canvas.focus({preventScroll:true});}
  function recruit(id:string){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.recruit(id);else if(soloRecruits){Object.assign(soloFighter,position,{vitals});recruitMessage=soloRecruits.recruit(soloFighter,id,obstaclesNow());}canvas.focus({preventScroll:true});}
  function command(id:string,order:Order){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.command(id,order);else if(soloRecruits){Object.assign(soloFighter,position,{vitals});recruitMessage=soloRecruits.command(soloFighter,{id,order});}canvas.focus({preventScroll:true});}
  function transfer(id:string,item:ItemId){if(vitals.health<=0||(session&&!hasSpawn))return;if(session)session.transfer(id,item);else if(soloRecruits&&soloLoot){Object.assign(soloFighter,position,{vitals});recruitMessage=soloRecruits.transfer(soloFighter,{id,item},i=>soloLoot.spend('local',i),obstaclesNow());if(!hasWeapon(soloFighter.equipped,bagNow()))soloFighter.equipped='fists';equipped=soloFighter.equipped;}canvas.focus({preventScroll:true});}
  function combatSnapshot(){const zombies=zombieNow();return {recruits:recruitsNow(),reachableRecruits:recruitsNow().filter(n=>recruitReach(position,n,obstaclesNow())).map(n=>n.id),recruitMessage:session?.recruitResult()||recruitMessage,structures:structuresNow(),buildKind,buildError:buildPreview()?.error??null,buildMessage:session?.buildResult()||buildMessage,repairable:repairTarget(position,structuresNow()),clock:clockNow(),equipped,kills,attackCooldown,zombieCount:zombies.length,safeSeconds:session?session.getWorld()?.safeSeconds??0:soloCombat?.safeSeconds??0,target:vitals.health>0?nearestTarget(position,zombies,equipped,obstaclesNow()):undefined};}
  function reset(){if(session||vitals.health<=0)return;position={...SPAWN};yaw=0;facing=0;gait=0;keys.clear();onState({x:position.x,z:position.z,moving:false,sprinting:false,inventory:bagNow(),vitals:{...vitals},nearby:nearestLoot(position,lootNow(),obstaclesNow()),...combatSnapshot()});canvas.focus({preventScroll:true});}
  function down(e:KeyboardEvent){if(!supported.has(e.code)||document.activeElement!==canvas||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(e.code==='KeyR'&&!e.repeat){reset();return;}if(e.code==='Space'){if(!e.repeat)attack();return;}if(e.code==='KeyB'){if(!e.repeat)build();return;}if(e.code==='KeyT'){if(!e.repeat)rotateBuild();return;}if(e.code==='KeyF'){if(!e.repeat)collect();return;}keys.add(e.code);}
  function up(e:KeyboardEvent){keys.delete(e.code);}
  function pointerDown(e:PointerEvent){if(e.button!==0)return;canvas.focus({preventScroll:true});dragging=true;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);}
  function pointerMove(e:PointerEvent){if(dragging&&e.pointerId===pointer)yaw-=e.movementX*.006;}
  function pointerEnd(e:PointerEvent){if(e.pointerId===pointer){dragging=false;pointer=-1;}}
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);canvas.addEventListener('blur',clear);canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);canvas.addEventListener('lostpointercapture',pointerEnd);
  const contextLost=(e:Event)=>{e.preventDefault();clear();cancelAnimationFrame(frame);onError('Graphics context lost. Reload the page to restart.');};canvas.addEventListener('webglcontextlost',contextLost);
  const target=new T.Vector3(),desired=new T.Vector3(),ray=new T.Raycaster();
  scene.updateMatrixWorld(true);
  function tick(now:number){if(disposed)return;const dt=Math.min(Math.max((now-last)/1000,0),.05);last=now;
    yaw+=(Number(pressed('KeyQ'))-Number(pressed('KeyE')))*dt*1.8;
    const dir=movement(Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown')),Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft')),yaw);
    let sprint=pressed('ShiftLeft','ShiftRight'),moving=false;
    if(session){
      if(now-lastSent>=50&&!session.isClosed()){session.send({...dir,sprint});lastSent=now;}
      const world=session.getWorld();const self=world?.players.find(p=>p.id===session.id);
      if(self){equipped=self.equipped;kills=self.kills;attackCooldown=self.attackCooldown;vitals={...self.vitals};position={x:self.x,z:self.z};facing=self.facing;moving=self.moving;sprint=self.sprinting;player.visible=true;hasSpawn=true;}
      else {player.visible=false;hasSpawn=false;}
      const seen=new Set<string>();
      for(const p of world?.players??[]){if(p.id===session.id)continue;seen.add(p.id);let entry=others.get(p.id);
        if(!entry){entry=addOther(p.id,p.name);entry.model.position.set(p.x,0,p.z);}else{entry.model.position.lerp(new T.Vector3(p.x,0,p.z),Math.min(1,dt*18));}
        showWeapon(entry.model,p.equipped);entry.model.rotation.y=p.facing;entry.model.rotation.z=p.vitals.health<=0?Math.PI/2:0;
        entry.gait=p.moving?entry.gait+dt*(p.sprinting?13:8):0;
        for(let i=0;i<2;i++){const l=entry.model.getObjectByName(`leg-${i}`),a=entry.model.getObjectByName(`arm-${i}`);if(l)l.rotation.x=Math.sin(entry.gait)*(i===0?1:-1)*.48;if(a)a.rotation.x=i===1&&p.attackCooldown>WEAPONS[p.equipped].cooldown*.65&&p.vitals.health>0?-1.2:Math.sin(entry.gait)*(i===0?-1:1)*.36;}
      }
      for(const id of others.keys())if(!seen.has(id))removeOther(id);
      if(!hasSpawn){moving=false;sprint=false;}
    }else{const step=stepSurvivor(vitals,position,dir,sprint,dt,obstaclesNow());vitals=step.vitals;moving=step.moving;sprint=step.sprinting;position=step.position;if(moving)facing=Math.atan2(-dir.x,-dir.z);Object.assign(soloFighter,position,{vitals});const clock=soloClock.tick(dt);if(soloCombat&&soloRecruits){soloRecruits.tick([soloFighter],soloCombat,dt,obstaclesNow());const allies=[soloFighter,...soloRecruits.combatants()];soloCombat.setNight(clock.period==='night',allies,obstaclesNow());soloCombat.tick(allies,dt,soloConstruction);if(vitals.health<=0)soloRecruits.release('local');}equipped=soloFighter.equipped;kills=soloFighter.kills;attackCooldown=soloFighter.attackCooldown;if(vitals.health<=0){moving=false;sprint=false;}}
    const light=daylight(clockNow());
    sky.copy(nightSky).lerp(daySky,light);scene.background=sky;
    if(scene.fog instanceof T.Fog){scene.fog.color.copy(sky);scene.fog.near=12+21*light;scene.fog.far=40+52*light;}
    ambient.intensity=.55+1.55*light;sun.intensity=.15+2.55*light;
    syncRecruits(recruitsNow(),dt);syncZombies(zombieNow(),dt);syncStructures(structuresNow());syncGhost();
    const visibleLoot=lootNow();syncLoot(visibleLoot,now);
    if(moving)gait+=dt*(sprint?13:8);else gait=0;
    showWeapon(player,equipped);player.position.set(position.x,0,position.z);player.rotation.y=facing;player.rotation.z=vitals.health<=0?Math.PI/2:0;
    legs.forEach((l,i)=>l.rotation.x=Math.sin(gait)*(i===0?1:-1)*.48);arms.forEach((a,i)=>a.rotation.x=Math.sin(gait)*(i===0?-1:1)*.36);
    if(attackCooldown>WEAPONS[equipped].cooldown*.65&&vitals.health>0)arms[1].rotation.x=-1.2;
    target.set(position.x,1.45,position.z);desired.set(position.x+Math.sin(yaw)*7.2,4.9,position.z+Math.cos(yaw)*7.2);
    const offset=desired.clone().sub(target);ray.set(target,offset.clone().normalize());ray.far=offset.length();const hit=ray.intersectObjects(blockers,false)[0];if(hit)desired.copy(target).addScaledVector(ray.ray.direction,Math.max(.6,hit.distance-.4));
    camera.position.copy(desired);camera.lookAt(target);renderer.render(scene,camera);
    if(now-report>100){onState({x:position.x,z:position.z,moving,sprinting:moving&&sprint,inventory:bagNow(),vitals:{...vitals},nearby:vitals.health<=0||(session&&!hasSpawn)?undefined:nearestLoot(position,visibleLoot,obstaclesNow()),...combatSnapshot()});report=now;}
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return {reset,drop,consume,equip,attack,selectBuild,rotateBuild,build,repair,recruit,command,transfer,dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);canvas.removeEventListener('blur',clear);canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerEnd);canvas.removeEventListener('pointercancel',pointerEnd);canvas.removeEventListener('lostpointercapture',pointerEnd);canvas.removeEventListener('webglcontextlost',contextLost);for(const id of others.keys())removeOther(id);for(const id of npcModels.keys())removeOther(id,npcModels);for(const id of zombieModels.keys())removeZombie(id);for(const id of builtModels.keys())removeBuilt(id);if(ghost)destroyModel(ghost);builtMaterial.dispose();tableMaterial.dispose();barMaterial.dispose();validGhost.dispose();invalidGhost.dispose();healthMat.dispose();for(const model of lootModels.values())scene.remove(model);lootModels.clear();lootGeometry.dispose();markerGeometry.dispose();Object.values(lootMaterials).forEach(m=>m.dispose());markerMaterial.dispose();scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});Object.values(mats).forEach(m=>m.dispose());sun.shadow.map?.dispose();renderer.dispose();canvas.remove();}};
}
