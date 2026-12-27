// Prize-ticket rules. The website and the settle script both run this file, so they can't disagree.
const A='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function b58d(s){let n=0n;for(const c of s){const i=A.indexOf(c);if(i<0)throw Error('Not a Solana address');n=n*58n+BigInt(i)}const o=[];while(n){o.push(Number(n&255n));n>>=8n}for(const c of s){if(c!=='1')break;o.push(0)}return Uint8Array.from(o.reverse())}
export function b58e(b){let n=0n,s='';for(const v of b)n=n*256n+BigInt(v);while(n){s=A[Number(n%58n)]+s;n/=58n}for(const v of b){if(v)break;s='1'+s}return s}
const SYS=new Uint8Array(32),MEMO='MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';
export const memoOf=(first,picks)=>`rw1|${first}|${[...picks].sort((a,b)=>a-b).join('.')}`;

// A ticket is one transaction with one signer: send yourself 0 SOL, tagged with the
// Rushware marker address so it can be found, plus a memo holding the round and picks.
export function ticketTx(player,marker,blockhash,memo){const m=new TextEncoder().encode(memo),k=a=>{const b=b58d(a);if(b.length!==32)throw Error('Not a Solana address');return b};
  if(m.length>100)throw Error('Memo too long');
  return Uint8Array.from([1,...new Uint8Array(64),1,0,3,4,...k(player),...k(marker),...SYS,...k(MEMO),...k(blockhash),2,
    2,3,0,0,1,12,2,0,0,0,0,0,0,0,0,0,0,0, 3,1,0,m.length,...m])}

// Reads "[31] rw1|193700|1.2.3" as Solana reports it. Anything malformed is not a ticket.
export function parseMemo(s,cfg){const m=/^(?:\[\d+\] )?rw1\|(\d{1,9})\|([\d.]{1,62})$/.exec(s||'');if(!m)return null;
  const picks=m[2].split('.').map(Number);
  if(picks.length!==cfg.blocks||new Set(picks).size!==picks.length||picks.some(p=>!Number.isInteger(p)||p<1||p>21))return null;
  return{first:+m[1],picks}}
export const top=cfg=>Math.max(...Object.keys(cfg.prizes).map(Number));
export const prizeFor=(hits,cfg)=>cfg.prizes[hits]||0;
// won: round id -> winning block (1-21). Hits count from the first round until a miss.
export function score(t,won,cfg){const n=top(cfg);let hits=0;for(let i=0;i<n;i++){const w=won.get(t.first+i);if(w===undefined)return{done:false,hits,need:t.first+i};if(!t.picks.includes(w))return{done:true,hits,miss:w};hits++}return{done:true,hits}}
export const dayOf=sec=>new Date(sec*1000).toISOString().slice(0,10);
// In time: on Solana 10 seconds or more before the first draw, and no more than 10 minutes before the round opens.
export const inTime=(sec,round)=>sec<=round.drawn-10&&sec>=round.opened-600;
