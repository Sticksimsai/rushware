// Sat Rush's live rounds, read straight from Solana. No server.
import {b58d,b58e} from './rules.mjs';
import {rpc} from './prize.mjs';
const PROGRAM='satRushGBRY2vgapeTAkoxz26vL2cYqyPi6CnBj7Tco',BOARD='FbVd1fsYKpEj1Bzupbjo2VGJyfgLU9aw4r8U5uuR8v6s';

// Round addresses are derived from "round" + id. An address is valid only if it is NOT a point on the ed25519 curve.
const P=2n**255n-19n,mod=a=>((a%P)+P)%P,pow=(b,e)=>{let r=1n;for(b=mod(b);e;e>>=1n){if(e&1n)r=r*b%P;b=b*b%P}return r},D=mod(-121665n*pow(121666n,P-2n));
function onCurve(b){let y=0n;for(let i=31;i>=0;i--)y=y*256n+BigInt(i===31?b[i]&127:b[i]);if(y>=P)return false;const x2=mod(y*y-1n)*pow(D*y*y+1n,P-2n)%P;return x2===0n||pow(x2,(P-1n)/2n)===1n}
const cache=new Map;
export async function roundAddress(id){if(cache.has(id))return cache.get(id);const t=new TextEncoder,n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,id,true);
  for(let bump=255;bump>=0;bump--){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array([...t.encode('round'),...n,bump,...b58d(PROGRAM),...t.encode('ProgramDerivedAddress')])));if(!onCurve(h)){cache.set(id,b58e(h));return cache.get(id)}}}

export const live={id:0,ends:0,starting:false,miners:0,usd:0,won:new Map,seen:0};
export const msLeft=()=>live.ends-performance.now();
export const connected=()=>live.seen&&performance.now()-live.seen<4e4;
const u64=(d,o)=>Number(d.getBigUint64(o,true));
let slotMs=215,mark=null;

async function accounts(keys){const r=await rpc('getMultipleAccounts',[keys,{encoding:'base64',commitment:'confirmed'}]);return{slot:r.context.slot,list:r.value.map(a=>a?.owner===PROGRAM?new DataView(Uint8Array.from(atob(a.data[0]),c=>c.charCodeAt(0)).buffer):null)}}
function learn(ids,list){ids.forEach((id,i)=>{const d=list[i];if(d&&d.byteLength>=404&&d.getUint32(12,true)===id&&d.getUint8(18)===1&&d.getUint8(17)<21)live.won.set(id,d.getUint8(17)+1)})}
export async function findRounds(ids){ids=ids.filter(i=>i>0&&!live.won.has(i));if(ids.length)learn(ids,(await accounts(await Promise.all(ids.map(roundAddress)))).list)}

export async function refresh(){const was=live.id,ids=was?[was,was+1,was-1,was-2]:[],r=await accounts([BOARD,...await Promise.all(ids.map(roundAddress))]),now=performance.now(),b=r.list[0];
  if(!b||b.byteLength<136)throw Error('Sat Rush board not readable');
  const start=u64(b,16),end=u64(b,24);live.id=b.getUint32(32,true);
  if(!mark)mark={slot:r.slot,t:now};else if(now-mark.t>15e3){const m=(now-mark.t)/(r.slot-mark.slot);if(m>120&&m<900)slotMs=.6*slotMs+.4*m;mark={slot:r.slot,t:now}}
  live.starting=!end||end>r.slot+1e5||start>r.slot+1e5;live.ends=live.starting?0:now+(end-r.slot)*slotMs;live.seen=now;
  learn(ids,r.list.slice(1));const a=r.list[1+ids.indexOf(live.id)];
  if(ids.includes(live.id)&&a&&a.byteLength>=404){live.miners=a.getUint32(24,true);live.usd=u64(a,72)/1e6}else if(live.id!==was)live.miners=live.usd=0;
  if(!was)await findRounds(Array.from({length:12},(_,i)=>live.id-1-i)).catch(()=>{});else if(live.id>was+2)await findRounds([1,2,3,4,5].map(i=>live.id-i)).catch(()=>{});
  // How long to wait before the next look.
  return live.id!==was&&!live.miners?700:live.starting||msLeft()<2500?1500:5000}
