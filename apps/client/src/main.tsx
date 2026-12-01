import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {startGame, type GameHandle, type Snapshot} from './game';
import '../style.css';
function App(){
  const mount=useRef<HTMLDivElement>(null), game=useRef<GameHandle|null>(null);
  const [status,setStatus]=useState<Snapshot>({x:0,z:13,sprinting:false,moving:false});
  const [error,setError]=useState('');
  useEffect(()=>{
    if(!mount.current)return;
    try{game.current=startGame(mount.current,setStatus,setError);}catch(e){setError(e instanceof Error?e.message:'Unable to start 3D renderer');}
    return()=>{game.current?.dispose();game.current=null;};
  },[]);
  return <main className="game-shell"><header><div><span className="eyebrow">DEVELOPMENT BUILD / 01</span><h1>DeaDzie</h1></div><div className="tag">LOCAL TEST WORLD</div></header>
  <section className="viewport" aria-label="3D game test environment"><div className="canvas-host" ref={mount}/>
    <div className="hud"><div className="eyebrow">SURVIVOR / PROTOTYPE</div><div className="state">{status.sprinting?'SPRINTING':status.moving?'WALKING':'IDLE'}</div><div className="coordinates">X {status.x.toFixed(1)} / Z {status.z.toFixed(1)}</div><div className="inventory">Inventory: empty</div></div>
    <div className="actions"><button onClick={()=>game.current?.reset()} disabled={!!error}>Reset position</button></div>
    {error&&<div className="error" role="alert"><h2>3D preview unavailable</h2><p>{error}</p><p>Enable hardware acceleration in your browser and reload. A WebGL 2 capable browser/GPU is required.</p></div>}
    <div className="map-label">GREYHAVEN / TRAINING GROUNDS</div></section>
  <footer><div><strong>Controls</strong><span>WASD / arrows move · Shift sprint · Q / E or drag to orbit · R reset</span></div><p>Click the scene to focus. Buildings are solid placeholders. Multiplayer, loot and survival stats arrive in later phases.</p></footer></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
