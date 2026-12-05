import {createCore} from './core.js';
let AK='',ST,last={},tm=0;
const hx=u=>[...new Uint8Array(u)].map(b=>b.toString(16).padStart(2,'0')).join(''),rnd=n=>hx(crypto.getRandomValues(new Uint8Array(n)));
const hs=async(p,s)=>{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);return hx(await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(s),iterations:30000,hash:'SHA-256'},k,256))};
const sv=()=>{if(!tm)tm=setTimeout(flush,3000)};
const core=createCore({hs,rnd,sv,flush:()=>flush(),getAK:()=>AK}),DB=core.DB;
async function flush(){tm=0;const o={};for(const[n,u]of Object.entries(DB.users)){const j=JSON.stringify(u);if(last[n]!==j){last[n]=j;o['u:'+n]=u}}
for(const n of Object.keys(last))if(!Object.hasOwn(DB.users,n)){delete last[n];await ST.delete('u:'+n)}
const{users,...meta}=DB;o.meta=meta;const k=Object.keys(o);for(let i=0;i<k.length;i+=100)await ST.put(Object.fromEntries(k.slice(i,i+100).map(x=>[x,o[x]])))}
async function load(){const m=await ST.get('meta');if(m)Object.assign(DB,m);const l=await ST.list({prefix:'u:'});for(const[k,u]of l){DB.users[k.slice(2)]=u;last[k.slice(2)]=JSON.stringify(u)}}
export class Game{constructor(s,env){AK=env.ADMIN_KEY||'';ST=s.storage;s.blockConcurrencyWhile(load);setInterval(()=>core.bc({t:'on',n:core.on.size}),15000)}
async fetch(r){if(r.headers.get('Upgrade')!='websocket')return new Response('Level Legends server online');const[c,w]=Object.values(new WebSocketPair());w.accept();core.conn(w);return new Response(null,{status:101,webSocket:c})}}
export default{fetch:(r,e)=>e.GAME.get(e.GAME.idFromName('main')).fetch(r)};
