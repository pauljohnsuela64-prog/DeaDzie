import { defineConfig, type Plugin, type ViteDevServer, type PreviewServer } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../', import.meta.url));
function health(): Plugin {
  const install = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use('/health', (req,res,next) => {
      if (req.url !== '/' && req.url !== '' && !req.url?.startsWith('/?')) {next();return;}
      res.setHeader('Cache-Control','no-store');
      if (req.method !== 'GET') {res.writeHead(405,{Allow:'GET'}).end();return;}
      res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({status:'ok',project:'DeaDzie',phase:13,version:'1.0.0-rc'}));
    });
  };
  return {name:'deadzie-local-health',configureServer:install,configurePreviewServer:install};
}
export default defineConfig({root,plugins:[health()],server:{host:'127.0.0.1',port:5173,strictPort:true,fs:{allow:[repo],deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.deadzie/**','**/deadzie-saves/**','**/package.json','**/package-lock.json']}},preview:{host:'127.0.0.1',port:5173,strictPort:true},build:{outDir:fileURLToPath(new URL('../../dist',import.meta.url)),emptyOutDir:true}});
