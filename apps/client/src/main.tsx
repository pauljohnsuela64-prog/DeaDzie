import {WorldClock} from '../../../packages/shared/src/clock.ts';
import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {startGame,type GameHandle,type Snapshot} from './game';
import {connect,type Session} from './network';
import {ITEMS,INVENTORY_CAPACITY,inventoryCount} from '../../../packages/shared/src/loot.ts';
import {freshVitals,isConsumable} from '../../../packages/shared/src/survival.ts';
import {WEAPONS,isWeapon} from '../../../packages/shared/src/combat.ts';
import '../style.css';
function Game({session,onExit}:{session?:Session;onExit:()=>void}){
  const mount=useRef<HTMLDivElement>(null),game=useRef<GameHandle|null>(null);
  const [status,setStatus]=useState<Snapshot>({x:0,z:13,sprinting:false,moving:false,inventory:[],vitals:freshVitals(),equipped:'fists',kills:0,attackCooldown:0,zombieCount:0,safeSeconds:0,clock:new WorldClock().snapshot()});
  const [error,setError]=useState('');const [,refresh]=useState(0);
  useEffect(()=>{
    if(!mount.current)return;
    const unsub=session?.subscribe(()=>refresh(v=>v+1));
    try{game.current=startGame(mount.current,setStatus,setError,session);}catch(e){setError(e instanceof Error?e.message:'Unable to start 3D renderer');}
    return()=>{unsub?.();game.current?.dispose();game.current=null;};
  },[session]);
  const players=session?.getWorld()?.players??[];
  const dead=status.vitals.health<=0;const disabled=!!error||dead||!!session?.isClosed()||!!(session&&!players.some(p=>p.id===session.id));
  const clock=status.clock;const remaining=Math.ceil(clock.remainingSeconds);const clockText=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
  const bars=['health','hunger','thirst','stamina'] as const;
  return <main className="game-shell"><header><div><span className="eyebrow">DEVELOPMENT BUILD / 06</span><h1>DeaDzie</h1></div><div className="tag">{session?`ROOM ${session.code} · ${players.length}/4`:'LOCAL TEST WORLD'}</div></header>
  <section className="viewport" aria-label="3D game test environment"><div className="canvas-host" ref={mount}/>
    <div className="hud"><div className="eyebrow">SURVIVOR / PROTOTYPE</div><div className="state">{dead?'DEAD':status.sprinting?'SPRINTING':status.moving?'WALKING':'IDLE'}</div><div className="coordinates">{session&&!players.some(p=>p.id===session.id)?'Waiting for spawn…':`X ${status.x.toFixed(1)} / Z ${status.z.toFixed(1)}`}</div><div className="vitals">{bars.map(key=><div className={`vital ${key}`} key={key}><label htmlFor={`vital-${key}`}><span>{key}</span><span>{Math.ceil(status.vitals[key])}/100</span></label><progress id={`vital-${key}`} value={status.vitals[key]} max={100}/></div>)}{status.vitals.exhausted&&!dead&&<div className="vital-warning">Exhausted — recover to 25 stamina</div>}{!dead&&(status.vitals.hunger<=0||status.vitals.thirst<=0)&&<div className="vital-warning" role="status">{status.vitals.hunger<=0?'Starving':''}{status.vitals.hunger<=0&&status.vitals.thirst<=0?' · ':''}{status.vitals.thirst<=0?'Dehydrated':''} — losing health</div>}</div><div className="combat-panel"><strong>Combat</strong><div>{WEAPONS[status.equipped].label} · {status.kills} kills · {status.zombieCount} remaining</div>{status.safeSeconds>0&&<div>Preparation: {Math.ceil(status.safeSeconds)}s</div>}{status.equipped==='shotgun'&&<div>Shells: {status.inventory.find(s=>s.item==='shell')?.quantity??0}</div>}<div className="stack-actions"><button disabled={disabled||status.equipped==='fists'} onClick={()=>game.current?.equip('fists')}>Fists</button><button disabled={disabled||status.attackCooldown>0||(status.equipped==='shotgun'&&!status.inventory.some(s=>s.item==='shell'))} onClick={()=>game.current?.attack()}>Attack</button></div><div>{status.target?`${status.target.kind==='walker'?'Walker':'Runner'} · ${status.target.health} HP`: 'No target in range'}</div></div><div className="inventory"><strong>Inventory {inventoryCount(status.inventory)}/{INVENTORY_CAPACITY}</strong>{status.inventory.length===0?<div>Empty</div>:status.inventory.map(stack=><div className="stack" key={stack.item}><span>{ITEMS[stack.item].label} ×{stack.quantity}</span><div className="stack-actions">{isConsumable(stack.item)&&<button onClick={()=>game.current?.consume(stack.item)} disabled={disabled||(stack.item==='bread'?status.vitals.hunger>=100:status.vitals.thirst>=100)}>{stack.item==='bread'?'Eat':'Drink'}</button>}{isWeapon(stack.item)&&<button onClick={()=>{if(isWeapon(stack.item))game.current?.equip(stack.item);}} disabled={disabled||status.equipped===stack.item}>{status.equipped===stack.item?'Equipped':'Equip'}</button>}<button aria-label={`Drop one ${ITEMS[stack.item].label}`} onClick={()=>game.current?.drop(stack.item)} disabled={disabled}>Drop</button></div></div>)}</div>{session&&<div className="roster">{players.map(p=><div key={p.id}>{p.name}{p.id===session.id?' (you)':''}{p.vitals.health<=0?' — dead':''}</div>)}</div>}</div>
    <div className={`world-clock ${clock.period}`} aria-label="World clock"><strong>DAY {clock.day} · {clock.period==='day'?'DAYLIGHT':'NIGHT'}</strong><span>{clockText} until {clock.period==='day'?'nightfall':'dawn'}</span><progress aria-label="Current period elapsed" value={clock.elapsedSeconds} max={clock.period==='day'?clock.daySeconds:clock.nightSeconds}/><small>{clock.period==='night'?'Danger: more aggressive zombies':'Scavenge and prepare'}</small></div>
    <div className="actions">{!session&&<button onClick={()=>game.current?.reset()} disabled={disabled}>Reset position</button>}<button onClick={onExit}>Leave world</button></div>
    {error&&<div className="error" role="alert"><h2>3D preview unavailable</h2><p>{error}</p><p>Enable hardware acceleration and reload.</p></div>}
    {session?.isClosed()&&<div className="error" role="alert"><h2>Connection lost</h2><p>Return to the menu to create or join a new room.</p><button onClick={onExit}>Back to menu</button></div>}
    {dead&&!error&&!session?.isClosed()&&<div className="error" role="alert"><h2>You did not survive</h2><p>{session?'Your survivor can no longer move or use items. Other players may continue. Campaign reset and victory rules arrive in Phase 09.':'Return to the menu and start a fresh practice world.'}</p><button onClick={onExit}>Back to menu</button></div>}
    {!dead&&status.nearby&&!session?.isClosed()&&<div className="pickup-prompt">{inventoryCount(status.inventory)>=INVENTORY_CAPACITY?'Inventory full — drop an item':`F — Pick up ${ITEMS[status.nearby.item].label}`}</div>}
    <div className="map-label">GREYHAVEN / ABANDONED VILLAGE</div></section>
  <footer><div><strong>Controls</strong><span>WASD / arrows move · Shift sprint · Q / E or drag to orbit · F pick up · Space attack{!session?' · R reset':''}</span></div><p>Click the scene to focus. {session?'The server controls movement and collisions.':'Offline practice mode.'} Explore the open doorways and collect glowing loot. Eat bread and drink water from your inventory. Sprinting drains stamina. Equip a weapon from inventory; Space attacks the nearest visible zombie in range. Shotgun uses one shell per shot.</p></footer></main>;
}
function App(){
  const [name,setName]=useState('Survivor'),[code,setCode]=useState(''),[session,setSession]=useState<Session>(),[mode,setMode]=useState<'menu'|'solo'|'online'>('menu'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function enter(action:'create'|'join'){
    if(busy)return;setBusy(true);setError('');
    try{const result=await connect(action,name,code);setSession(result);setMode('online');}catch(e){setError(e instanceof Error?e.message:'Unable to connect');}finally{setBusy(false);}
  }
  function exit(){if(session)void session.leave().catch(()=>{});setSession(undefined);setMode('menu');setError('');}
  if(mode!=='menu')return <Game session={session} onExit={exit}/>;
  return <main className="lobby"><span className="eyebrow">DEVELOPMENT BUILD / 06</span><h1>DeaDzie</h1><p>Survive the day. Endure the night.</p><section className="lobby-panel"><h2>Private multiplayer</h2><label htmlFor="name">Survivor name</label><input id="name" maxLength={20} value={name} onChange={e=>setName(e.target.value)} disabled={busy}/><button disabled={busy} onClick={()=>void enter('create')}>Create room</button><label htmlFor="code">Friend's room code (case sensitive)</label><input id="code" maxLength={64} value={code} onChange={e=>setCode(e.target.value)} disabled={busy}/><button disabled={busy||!code.trim()} onClick={()=>void enter('join')}>Join room</button>{busy&&<p role="status">Connecting…</p>}{error&&<p role="alert" className="lobby-error">{error} — Check the room code and whether the game server is running.</p>}<button disabled={busy} onClick={()=>setMode('solo')}>Offline practice</button><small>Up to four players. Rooms exist only while the server runs and at least one player remains.</small></section></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
