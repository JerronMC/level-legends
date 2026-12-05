import http from 'http';import fs from 'fs';import path from 'path';import cr from 'crypto';import {fileURLToPath} from 'url';import {WebSocketServer} from 'ws';import {createCore} from './core.js';
const dir=path.dirname(fileURLToPath(import.meta.url)),F=process.env.DATA_FILE||path.join(dir,'data.json'),AK=process.env.ADMIN_KEY||'';
const rnd=n=>cr.randomBytes(n).toString('hex'),hs=async(p,s)=>cr.scryptSync(p,s,32).toString('hex');
let dirty=0;const sv=()=>{dirty=1},save=()=>fs.writeFileSync(F,JSON.stringify(core.DB));
const core=createCore({hs,rnd,sv,flush:save,getAK:()=>AK});
try{Object.assign(core.DB,JSON.parse(fs.readFileSync(F)))}catch(e){}
setInterval(()=>{if(dirty){dirty=0;fs.writeFile(F,JSON.stringify(core.DB),()=>{})}},5000);
const srv=http.createServer((q,r)=>{const f={'/':'index.html','/index.html':'index.html','/logo.png':'logo.png'}[q.url.split('?')[0]];if(f)return fs.readFile(path.join(dir,f),(e,d)=>{r.writeHead(200,{'Content-Type':f.endsWith('png')?'image/png':'text/html'});r.end(d)});r.end('ok')});
new WebSocketServer({server:srv,maxPayload:4096}).on('connection',w=>core.conn(w));
setInterval(()=>core.bc({t:'on',n:core.on.size}),15000);
process.on('SIGTERM',()=>{try{save()}catch(e){}process.exit()});
srv.listen(process.env.PORT||3000);
