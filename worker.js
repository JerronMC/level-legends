let AK='',ST,last={},tm=0;
let DB={users:{},codes:{},ann:[],motd:'',maint:false,ev:{xp:1,coin:1}};
const on=new Map();let q1=[],rooms={};
const hx=u=>[...new Uint8Array(u)].map(b=>b.toString(16).padStart(2,'0')).join(''),rnd=n=>hx(crypto.getRandomValues(new Uint8Array(n)));
const hs=async(p,s)=>{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);return hx(await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(s),iterations:30000,hash:'SHA-256'},k,256))};
const sv=()=>{if(!tm)tm=setTimeout(flush,3000)};
async function flush(){tm=0;const o={};for(const[n,u]of Object.entries(DB.users)){const j=JSON.stringify(u);if(last[n]!==j){last[n]=j;o['u:'+n]=u}}
for(const n of Object.keys(last))if(!Object.hasOwn(DB.users,n)){delete last[n];await ST.delete('u:'+n)}
const{users,...meta}=DB;o.meta=meta;const k=Object.keys(o);for(let i=0;i<k.length;i+=100)await ST.put(Object.fromEntries(k.slice(i,i+100).map(x=>[x,o[x]])))}
async function load(){const m=await ST.get('meta');if(m)Object.assign(DB,m);const l=await ST.list({prefix:'u:'});for(const[k,u]of l){DB.users[k.slice(2)]=u;last[k.slice(2)]=JSON.stringify(u)}}
const D=[['Slime Forest',1,30,4,8,5,'Forest Slime','King Slime'],['Forgotten Cave',10,90,10,20,12,'Cave Bat','Cave Troll'],['Skeleton Ruins',20,220,22,45,25,'Skeleton Guard','Bone Lord'],['Shadow Castle',35,500,40,90,50,'Shadow Beast','Dark Knight'],['Frozen Kingdom',50,1100,70,180,95,'Ice Golem','Frost Witch'],['Magma Depths',75,2400,120,350,180,'Lava Demon','Infernal Guardian'],['Cursed Cathedral',100,5200,200,700,350,'Cursed Monk','Fallen Bishop'],["Dragon's Nest",150,11000,340,1400,700,'Drake','Ancient Dragon'],['Abyssal Realm',200,24000,560,2800,1400,'Abyss Wraith','Abyssal Reaper'],['Ancient God Temple',300,52000,900,5600,2800,'Divine Sentinel','Divine Titan']];
const I={wood:{n:'Wooden Sword',t:'w',v:5,p:50},iron:{n:'Iron Sword',t:'w',v:15,p:300},steel:{n:'Steel Sword',t:'w',v:40,p:1500},shadow:{n:'Shadow Blade',t:'w',v:120,p:8000},frost:{n:'Frost Blade',t:'w',v:300,p:40000},slayer:{n:'Dragon Slayer',t:'w',v:800,p:200000},divine:{n:'Divine Sword',t:'w',v:2500,p:1000000},leather:{n:'Leather Armor',t:'a',v:60,p:60},chain:{n:'Chain Mail',t:'a',v:250,p:400},plate:{n:'Plate Armor',t:'a',v:1000,p:2500},mythril:{n:'Mythril Armor',t:'a',v:5000,p:60000},slime:{n:'Slime Pet',t:'p',k:'c',v:.05,p:500},wolf:{n:'Wolf Pet',t:'p',k:'x',v:.05,p:1500},phoenix:{n:'Phoenix Pet',t:'p',k:'x',v:.15,p:30000},dragon:{n:'Baby Dragon',t:'p',k:'c',v:.2,p:150000}};
const need=l=>Math.floor(50*Math.pow(l,1.5));
const bon=u=>{let w=0,a=0,x=0,c=0;for(const i of u.inv){const t=I[i];if(!t)continue;if(t.t=='w')w=Math.max(w,t.v);else if(t.t=='a')a=Math.max(a,t.v);else if(t.k=='x')x=Math.max(x,t.v);else c=Math.max(c,t.v)}return{w,a,x,c}};
const hp=u=>100+u.lvl*25+bon(u).a,atk=u=>8+u.lvl*4+bon(u).w;
const addxp=(u,x)=>{u.exp+=x;while(u.lvl<1000&&u.exp>=need(u.lvl)){u.exp-=need(u.lvl);u.lvl++}if(u.lvl>=1000)u.exp=0};
const fresh=()=>({lvl:1,exp:0,coins:0,ce:0,kills:0,bosses:0,dun:0,dk:0,dl:0,ds:0,inv:[],wins:0,losses:0,play:0});
const pub=u=>({name:u.name,lvl:u.lvl,exp:u.exp,need:need(u.lvl),coins:u.coins,kills:u.kills,bosses:u.bosses,dun:u.dun,badges:u.badges,inv:u.inv,wins:u.wins,losses:u.losses,play:u.play,hp:hp(u),atk:atk(u),nb:u.dk%10==9,fl:u.dk%10+1,cu:u.cu||[0,0,0,0],dr:u.dl!=Math.floor(Date.now()/864e5),ds:u.ds||0});
const snd=(w,o)=>w.readyState==1&&w.send(JSON.stringify(o)),bc=o=>on.forEach(w=>snd(w,o));
const kick=(n,s)=>{const w=on.get(n);if(w){snd(w,{t:'kick',s});w.close()}};
const me=(w,u,x)=>snd(w,Object.assign({t:'me',p:pub(u)},x));
const rv=r=>({id:r.id,host:r.host,d:r.d,mem:r.mem.map(x=>x.u),on:r.on,hp:r.hp,mx:r.mx}),rb=(r,o)=>r.mem.forEach(x=>snd(x,o));
function duel(a,b){const s={a,b,h:{[a.u]:hp(DB.users[a.u]),[b.u]:hp(DB.users[b.u])}};a.m=b.m=s;for(const[x,y]of[[a,b],[b,a]])snd(x,{t:'duel',opp:pub(DB.users[y.u]),h:s.h})}
function endDuel(s,win){if(s.over)return;s.over=1;const lo=s.a===win?s.b:s.a,W=DB.users[win.u],L=DB.users[lo.u];const c=Math.round(30+L.lvl*5),x=Math.round(20+L.lvl*8);W.wins++;W.coins+=c;W.ce+=c;addxp(W,x);L.losses++;win.m=lo.m=null;[win,lo].forEach(z=>{snd(z,{t:'duelend',win:win.u,c:z===win?c:0,x:z===win?x:0});if(DB.users[z.u])me(z,DB.users[z.u])});sv()}
function endRoom(r,win){if(r.over)return;r.over=1;clearTimeout(r.to);delete rooms[r.id];const d=D[r.d];r.mem.forEach(x=>{x.r=null;const u=DB.users[x.u];let c=0,xp=0;const ok=win&&r.on;if(ok){c=Math.round(d[5]*12*DB.ev.coin);xp=Math.round(d[4]*12*DB.ev.xp);u.coins+=c;u.ce+=c;addxp(u,xp);u.bosses++;u.dun=Math.max(u.dun,r.d+1)}snd(x,{t:'rend',win:!!ok,c,x:xp});me(x,u)});sv()}
function leave(w){q1=q1.filter(x=>x!==w);if(w.m)endDuel(w.m,w.m.a===w?w.m.b:w.m.a);const r=rooms[w.r];if(r){if(r.host===w.u)endRoom(r,0);else{r.mem=r.mem.filter(x=>x!==w);w.r=null;if(!r.mem.length)endRoom(r,0);else rb(r,{t:'room',r:rv(r)})}}}
function swing(w,u,m){const n=Date.now();if(n-(w.lh||0)<400)return;w.lh=n;const hv=m.heavy&&n-(w.lv||0)>=2500;if(hv)w.lv=n;let d=atk(u)*(hv?1.8:1)*(.85+Math.random()*.3);const c=Math.random()<.1;if(c)d*=2;return[Math.max(1,Math.round(d)),c]}
const T=a=>{if(!Object.hasOwn(DB.users,a.n))throw'No such player';return DB.users[a.n]},N=v=>Math.max(0,Math.min(1e12,Math.floor(+v)||0));
const A={
ban:a=>{const u=T(a);if(u.name=='Jerron')throw'No';u.banned=String(a.v||'Banned').slice(0,80);u.tok='';kick(u.name,'Banned: '+u.banned);return'Banned'},
unban:a=>{delete T(a).banned;return'Unbanned'},
reset:a=>{const u=T(a);Object.assign(u,fresh());return'Reset'},
kick:a=>{T(a);kick(a.n,String(a.v||'Kicked'));return'Kicked'},
freeze:a=>{T(a).frozen=1;return'Frozen (cannot earn or duel)'},unfreeze:a=>{delete T(a).frozen;return'Unfrozen'},
setlevel:a=>{const u=T(a);u.lvl=Math.max(1,Math.min(1000,N(a.v)));u.exp=0;return'Level '+u.lvl},
setcoins:a=>{T(a).coins=N(a.v);return'ok'},givecoins:a=>{T(a).coins+=N(a.v);return'ok'},
takecoins:a=>{const u=T(a);u.coins=Math.max(0,u.coins-N(a.v));return'ok'},givexp:a=>{addxp(T(a),N(a.v));return'ok'},
setkills:a=>{T(a).kills=N(a.v);return'ok'},setbosses:a=>{T(a).bosses=N(a.v);return'ok'},setdungeon:a=>{T(a).dun=Math.min(10,N(a.v));return'ok'},
giveitem:a=>{const u=T(a);if(!Object.hasOwn(I,a.v))throw'Item ids: '+Object.keys(I);if(!u.inv.includes(a.v))u.inv.push(a.v);return'ok'},
removeitem:a=>{const u=T(a);u.inv=u.inv.filter(x=>x!==a.v);return'ok'},clearinv:a=>{T(a).inv=[];return'ok'},
addbadge:a=>{const u=T(a),b=String(a.v||'').slice(0,20);if(!b)throw'Badge?';if(!u.badges.includes(b))u.badges.push(b);return'ok'},
removebadge:a=>{const u=T(a);u.badges=u.badges.filter(x=>x!==a.v);return'ok'},clearbadges:a=>{T(a).badges=[];return'ok'},
rename:a=>{const u=T(a),n=String(a.v||'');if(u.name=='Jerron'||!/^[A-Za-z0-9_]{3,16}$/.test(n)||Object.hasOwn(DB.users,n))throw'Bad/taken name';kick(u.name,'Renamed');delete DB.users[u.name];u.name=n;DB.users[n]=u;return'ok'},
setpass:async a=>{const u=T(a);u.salt=rnd(8);u.hash=await hs(String(a.v||''),u.salt);u.tok='';return'ok'},
deleteuser:a=>{const u=T(a);if(u.name=='Jerron')throw'No';kick(u.name,'Deleted');delete DB.users[u.name];return'Deleted'},
whois:a=>{const{hash,salt,tok,...r}=T(a);return JSON.stringify(r)},
note:a=>{T(a).notes=String(a.v||'').slice(0,200);return'ok'},notes:a=>T(a).notes||'(none)',
pm:a=>{const w=on.get(a.n);if(!w)throw'Offline';snd(w,{t:'msg',s:'Admin: '+String(a.v||'').slice(0,120)});return'Sent'},
announce:a=>{const s=String(a.v||'').slice(0,160);DB.ann.push(s);DB.ann=DB.ann.slice(-20);bc({t:'msg',s:'ANNOUNCEMENT: '+s});return'Sent'},
clearann:()=>{DB.ann=[];return'ok'},motd:a=>{DB.motd=String(a.v||'').slice(0,120);return'ok'},
createcode:a=>{const[c,x,mx,i]=String(a.v||'').split(','),k=String(a.n||'').toUpperCase();if(!/^[A-Z0-9]{3,16}$/.test(k))throw'n=CODE v=coins,xp,maxUses,itemId';DB.codes[k]={c:N(c),x:N(x),max:N(mx)||1,i:i||'',used:[]};return'Created '+k},
deletecode:a=>{delete DB.codes[String(a.n).toUpperCase()];return'ok'},listcodes:()=>JSON.stringify(DB.codes),wipecodes:()=>{DB.codes={};return'ok'},
giveall:a=>{on.forEach((w,n)=>{const u=DB.users[n];u.coins+=N(a.v);me(w,u)});return on.size+' players'},
xpevent:a=>{DB.ev.xp=Math.min(10,Math.max(1,+a.v||1));return'XP x'+DB.ev.xp},coinevent:a=>{DB.ev.coin=Math.min(10,Math.max(1,+a.v||1));return'Coins x'+DB.ev.coin},
endevents:()=>{DB.ev={xp:1,coin:1};return'ok'},
maint:a=>{DB.maint=a.v=='on';if(DB.maint)on.forEach((w,n)=>n!='Jerron'&&kick(n,'Maintenance'));return'maintenance '+DB.maint},
kickall:()=>{on.forEach((w,n)=>n!='Jerron'&&kick(n,'Server restart'));return'ok'},
users:()=>Object.keys(DB.users).join(', '),online:()=>[...on.keys()].join(', '),
search:a=>Object.keys(DB.users).filter(n=>n.toLowerCase().includes(String(a.v||'').toLowerCase())).join(', '),
stats:()=>JSON.stringify({users:Object.keys(DB.users).length,online:on.size,rooms:Object.keys(rooms).length,queue:q1.length,ev:DB.ev,maint:DB.maint}),
rooms:()=>JSON.stringify(Object.values(rooms).map(rv)),
closeroom:a=>{const r=rooms[String(a.v||'').toUpperCase()];if(!r)throw'No room';endRoom(r,0);return'Closed'},
resetlb:()=>{Object.values(DB.users).forEach(u=>{u.kills=0;u.bosses=0;u.ce=0});return'Leaderboard stats reset'},
save:()=>{flush();return'Saved'},
resetwins:a=>{const u=T(a);u.wins=u.losses=0;return'ok'},setplay:a=>{T(a).play=N(a.v);return'ok'},
listbanned:()=>Object.values(DB.users).filter(u=>u.banned).map(u=>u.name+': '+u.banned).join('; ')||'none',
cancelqueue:()=>{q1.forEach(w=>snd(w,{t:'msg',s:'Queue cancelled'}));q1=[];return'ok'}};
function login(w,u){const o=on.get(u.name);if(o&&o!==w){snd(o,{t:'kick',s:'Logged in elsewhere'});leave(o);o.u=null;o.close()}w.u=u.name;on.set(u.name,w);w.lp=Date.now();snd(w,{t:'ok',p:pub(u),D,I,k:u.tok,n:on.size,ann:DB.ann.slice(-5),motd:DB.motd,adm:u.name=='Jerron'?Object.keys(A):0});sv()}
async function H(w,m){
if(m.t=='reg'||m.t=='login'||m.t=='tok'){if(w.u)return;const n=String(m.u||'');
 if(DB.maint&&n!='Jerron')throw'Maintenance';
 if(!/^[A-Za-z0-9_]{3,16}$/.test(n))throw'Name: 3-16 letters, digits, _';
 if(m.t=='reg'){const p=String(m.p||'');if(p.length<4||p.length>64)throw'Password 4-64 chars';
  if(Object.keys(DB.users).some(k=>k.toLowerCase()==n.toLowerCase()))throw'Name taken';
  if(n.toLowerCase()=='jerron'&&(!AK||p!==AK||n!='Jerron'))throw'Reserved name';
  const salt=rnd(8);DB.users[n]=Object.assign({name:n,salt,hash:await hs(p,salt),tok:rnd(16),badges:n=='Jerron'?['Admin','Developer']:[],created:Date.now(),notes:''},fresh())}
 else{if(!Object.hasOwn(DB.users,n))throw'Wrong name or password';const u=DB.users[n];
  if(m.t=='login'){if(await hs(String(m.p||''),u.salt)!==u.hash)throw'Wrong name or password';u.tok=rnd(16)}
  else if(!u.tok||u.tok!==m.k)throw'Session expired'}
 const u=DB.users[n];if(u.banned)throw'Banned: '+u.banned;return login(w,u)}
const u=w.u&&DB.users[w.u];if(!u)throw'Login first';
switch(m.t){
case'ping':{const n=Date.now();u.play+=Math.min(40,Math.round((n-w.lp)/1000));w.lp=n;snd(w,{t:'on',n:on.size});sv();break}
case'kill':{if(u.frozen)throw'Account frozen';const d=D[m.d];if(!d||u.lvl<d[1])throw'Locked';const n=Date.now(),b=u.dk%10==9;if(n-(w.lk||0)<(b?2500:700))break;w.lk=n;const tr=Math.random()<.03,k=bon(u),x=Math.round(d[4]*(b?8:1)*DB.ev.xp*(1+k.x)),c=Math.round(d[5]*(b?8:1)*DB.ev.coin*(1+k.c)*(tr?10:1)),lv=u.lvl;u.dk++;u.kills++;if(b){u.bosses++;u.dun=Math.max(u.dun,m.d+1)}u.coins+=c;u.ce+=c;addxp(u,x);me(w,u,{r:{x,c,b,tr,up:u.lvl>lv}});sv();break}
case'buy':{if(!Object.hasOwn(I,m.id))throw'No item';const i=I[m.id];if(u.inv.includes(m.id))throw'Already owned';if(u.coins<i.p)throw'Not enough coins';u.coins-=i.p;u.inv.push(m.id);me(w,u);snd(w,{t:'msg',s:'Bought '+i.n});sv();break}
case'code':{const k=String(m.c||'').toUpperCase(),c=Object.hasOwn(DB.codes,k)&&DB.codes[k];if(!c)throw'Invalid code';if(c.used.includes(u.name)||c.used.length>=c.max)throw'Code unavailable';c.used.push(u.name);u.coins+=c.c;u.ce+=c.c;addxp(u,c.x);if(c.i&&I[c.i]&&!u.inv.includes(c.i))u.inv.push(c.i);me(w,u);snd(w,{t:'msg',s:'Code redeemed'});sv();break}
case'lb':{const k={lvl:'lvl',coins:'ce',kills:'kills',bosses:'bosses',dun:'dun',play:'play'}[m.k]||'lvl';snd(w,{t:'lb',rows:Object.values(DB.users).filter(x=>!x.banned).sort((a,b)=>b[k]-a[k]||b.lvl-a.lvl).slice(0,20).map(x=>({n:x.name,v:x[k],l:x.lvl,b:x.badges,cu:x.cu||[0,0,0,0]}))});break}
case'q1':{if(w.m||w.r||q1.includes(w))break;if(u.frozen)throw'Frozen';const o=q1.shift();if(o)duel(o,w);else{q1.push(w);snd(w,{t:'q'})}break}
case'q0':case'rl':leave(w);break;
case'hit':{const s=w.m;if(!s||s.over)break;const k=swing(w,u,m);if(!k)break;const o=s.a===w?s.b:s.a;let[dm,c]=k;if(o.dg>Date.now())dm=Math.max(1,Math.round(dm*.3));s.h[o.u]-=dm;const out={t:'d',h:s.h,by:w.u,dm,cr:c};snd(s.a,out);snd(s.b,out);if(s.h[o.u]<=0)endDuel(s,w);break}
case'dg':{const n=Date.now();if(n-(w.ld||0)>=1500){w.ld=n;w.dg=n+500}break}
case'rm':{if(w.r||w.m)throw'Busy';const d=+m.d;if(!D[d]||u.lvl<D[d][1])throw'Level too low';let id;do id=rnd(2).toUpperCase();while(rooms[id]);rooms[id]={id,host:u.name,d,mem:[w],on:0,hp:0,mx:0};w.r=id;snd(w,{t:'room',r:rv(rooms[id])});break}
case'rj':{if(w.r||w.m)throw'Busy';const r=rooms[String(m.id||'').toUpperCase()];if(!r||r.on||r.mem.length>=4)throw'Room unavailable';if(u.lvl<D[r.d][1])throw'Level too low';r.mem.push(w);w.r=r.id;rb(r,{t:'room',r:rv(r)});break}
case'rs':{const r=rooms[w.r];if(!r||r.host!==u.name||r.on)break;r.on=1;r.mx=r.hp=D[r.d][2]*8*r.mem.length;r.to=setTimeout(()=>endRoom(r,0),180000);rb(r,{t:'room',r:rv(r)});break}
case'rh':{const r=rooms[w.r];if(!r||!r.on||r.over||u.frozen)break;const k=swing(w,u,m);if(!k)break;r.hp-=k[0];rb(r,{t:'rd',hp:Math.max(0,r.hp),by:u.name,dm:k[0]});if(r.hp<=0)endRoom(r,1);break}
case'code2':break;
case'cu':{const c=m.cu,L=[8,6,8,4];if(!Array.isArray(c)||c.length!=4||c.some((v,i)=>!Number.isInteger(v)||v<0||v>=L[i]))throw'Bad look';u.cu=c;me(w,u);sv();break}
case'daily':{const d=Math.floor(Date.now()/864e5);if(u.dl==d)throw'Already claimed today';u.ds=u.dl==d-1?(u.ds||0)%7+1:1;u.dl=d;const c=Math.round(100*u.ds*(1+u.lvl/10)),x=Math.round(50*u.ds*(1+u.lvl/10));u.coins+=c;u.ce+=c;addxp(u,x);me(w,u);snd(w,{t:'msg',s:'Daily day '+u.ds+': +'+c+' coins, +'+x+' XP'});sv();break}
case'adm':{if(u.name!='Jerron')throw'Forbidden';if(!Object.hasOwn(A,m.c))throw'Unknown command';const a=m.a||{};snd(w,{t:'admr',s:String(await A[m.c](a,w))});if(Object.hasOwn(DB.users,a.n)&&on.get(a.n))me(on.get(a.n),DB.users[a.n]);sv();break}}}

function conn(w){w.c=0;const iv=setInterval(()=>w.c=0,1000);
const cl=()=>{clearInterval(iv);if(w.u&&on.get(w.u)===w){leave(w);on.delete(w.u)}};
w.addEventListener('close',cl);w.addEventListener('error',cl);
w.addEventListener('message',async e=>{if(++w.c>25)return;let m;try{m=JSON.parse(e.data)}catch(x){return}try{await H(w,m)}catch(x){snd(w,{t:'err',s:String(x.message||x)})}})}
export class Game{constructor(s,env){AK=env.ADMIN_KEY||'';ST=s.storage;s.blockConcurrencyWhile(load);setInterval(()=>bc({t:'on',n:on.size}),15000)}
async fetch(r){if(r.headers.get('Upgrade')!='websocket')return new Response('Level Legends server online');const[c,w]=Object.values(new WebSocketPair());w.accept();conn(w);return new Response(null,{status:101,webSocket:c})}}
export default{fetch:(r,e)=>e.GAME.get(e.GAME.idFromName('main')).fetch(r)};
