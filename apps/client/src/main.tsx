import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {startGame,type GameHandle,type Snapshot} from './game';
import {connect,type Session} from './network';
import {ITEMS,INVENTORY_CAPACITY,inventoryCount} from '../../../packages/shared/src/loot.ts';
import '../style.css';
function Game({session,onExit}:{session?:Session;onExit:()=>void}){
  const mount=useRef<HTMLDivElement>(null),game=useRef<GameHandle|null>(null);
  const [status,setStatus]=useState<Snapshot>({x:0,z:13,sprinting:false,moving:false,inventory:[]});
  const [error,setError]=useState('');const [,refresh]=useState(0);
  useEffect(()=>{
    if(!mount.current)return;
    const unsub=session?.subscribe(()=>refresh(v=>v+1));
    try{game.current=startGame(mount.current,setStatus,setError,session);}catch(e){setError(e instanceof Error?e.message:'Unable to start 3D renderer');}
    return()=>{unsub?.();game.current?.dispose();game.current=null;};
  },[session]);
  const players=session?.getWorld()?.players??[];
  return <main className="game-shell"><header><div><span className="eyebrow">DEVELOPMENT BUILD / 03</span><h1>DeaDzie</h1></div><div className="tag">{session?`ROOM ${session.code} · ${players.length}/4`:'LOCAL TEST WORLD'}</div></header>
  <section className="viewport" aria-label="3D game test environment"><div className="canvas-host" ref={mount}/>
    <div className="hud"><div className="eyebrow">SURVIVOR / PROTOTYPE</div><div className="state">{status.sprinting?'SPRINTING':status.moving?'WALKING':'IDLE'}</div><div className="coordinates">{session&&!players.some(p=>p.id===session.id)?'Waiting for spawn…':`X ${status.x.toFixed(1)} / Z ${status.z.toFixed(1)}`}</div><div className="inventory"><strong>Inventory {inventoryCount(status.inventory)}/{INVENTORY_CAPACITY}</strong>{status.inventory.length===0?<div>Empty</div>:status.inventory.map(stack=><div className="stack" key={stack.item}><span>{ITEMS[stack.item].label} ×{stack.quantity}</span><button aria-label={`Drop one ${ITEMS[stack.item].label}`} onClick={()=>game.current?.drop(stack.item)} disabled={!!error||session?.isClosed()}>Drop</button></div>)}</div>{session&&<div className="roster">{players.map(p=><div key={p.id}>{p.name}{p.id===session.id?' (you)':''}</div>)}</div>}</div>
    <div className="actions">{!session&&<button onClick={()=>game.current?.reset()} disabled={!!error}>Reset position</button>}<button onClick={onExit}>Leave world</button></div>
    {error&&<div className="error" role="alert"><h2>3D preview unavailable</h2><p>{error}</p><p>Enable hardware acceleration and reload.</p></div>}
    {session?.isClosed()&&<div className="error" role="alert"><h2>Connection lost</h2><p>Return to the menu to create or join a new room.</p><button onClick={onExit}>Back to menu</button></div>}
    {status.nearby&&!session?.isClosed()&&<div className="pickup-prompt">{inventoryCount(status.inventory)>=INVENTORY_CAPACITY?'Inventory full — drop an item':`F — Pick up ${ITEMS[status.nearby.item].label}`}</div>}
    <div className="map-label">GREYHAVEN / ABANDONED VILLAGE</div></section>
  <footer><div><strong>Controls</strong><span>WASD / arrows move · Shift sprint · Q / E or drag to orbit · F pick up{!session?' · R reset':''}</span></div><p>Click the scene to focus. {session?'The server controls movement and collisions.':'Offline practice mode.'} Explore the open doorways and collect glowing loot. Food and weapons are collectible only; survival and combat come later.</p></footer></main>;
}
function App(){
  const [name,setName]=useState('Survivor'),[code,setCode]=useState(''),[session,setSession]=useState<Session>(),[mode,setMode]=useState<'menu'|'solo'|'online'>('menu'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function enter(action:'create'|'join'){
    if(busy)return;setBusy(true);setError('');
    try{const result=await connect(action,name,code);setSession(result);setMode('online');}catch(e){setError(e instanceof Error?e.message:'Unable to connect');}finally{setBusy(false);}
  }
  function exit(){if(session)void session.leave().catch(()=>{});setSession(undefined);setMode('menu');setError('');}
  if(mode!=='menu')return <Game session={session} onExit={exit}/>;
  return <main className="lobby"><span className="eyebrow">DEVELOPMENT BUILD / 03</span><h1>DeaDzie</h1><p>Survive the day. Endure the night.</p><section className="lobby-panel"><h2>Private multiplayer</h2><label htmlFor="name">Survivor name</label><input id="name" maxLength={20} value={name} onChange={e=>setName(e.target.value)} disabled={busy}/><button disabled={busy} onClick={()=>void enter('create')}>Create room</button><label htmlFor="code">Friend's room code (case sensitive)</label><input id="code" maxLength={64} value={code} onChange={e=>setCode(e.target.value)} disabled={busy}/><button disabled={busy||!code.trim()} onClick={()=>void enter('join')}>Join room</button>{busy&&<p role="status">Connecting…</p>}{error&&<p role="alert" className="lobby-error">{error} — Check the room code and whether the game server is running.</p>}<button disabled={busy} onClick={()=>setMode('solo')}>Offline practice</button><small>Up to four players. Rooms exist only while the server runs and at least one player remains.</small></section></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
