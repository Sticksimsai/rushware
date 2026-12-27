// Settles prize tickets. Reads tickets from Solana and winning blocks from Sat Rush, then writes public/results.json.
// It holds no keys and moves no money. Run: node prizes/settle.mjs
import {readFile,writeFile,rename} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {parseMemo,score,prizeFor,dayOf,inTime,top} from '../public/rules.mjs';
const RUSH='SATqS9DYpLQsM2z51P4QCoqJRHa5wboV4qjJerJRUSH',USDC='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',WSOL='So11111111111111111111111111111111111111112';
const wait=ms=>new Promise(r=>setTimeout(r,ms));

export function live(rpcUrl){const urls=[rpcUrl,'https://api.mainnet-beta.solana.com','https://solana-rpc.publicnode.com'].filter(Boolean);
  const get=async(u,o)=>{const r=await fetch(u,{...o,signal:AbortSignal.timeout(20000)});if(r.status===404)return null;if(!r.ok)throw Error(`${u} answered ${r.status}`);return r.json()};
  return{now:()=>Date.now()/1000,
    async rpc(method,params){let last;for(let i=0;i<urls.length*3;i++){try{const j=await get(urls[i%urls.length],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});if(!j||j.error)throw Error(method+': '+(j?.error?.message||'no answer'));return j.result}catch(e){last=e;await wait(600*(i+1))}}throw last},
    async recent(){return(await get('https://api.satrush.io/api/v1/rounds?limit=100')).data},
    async round(id){return(await get('https://api.satrush.io/api/v1/rounds/'+id))?.data||null},
    async price(mint){const j=await get('https://api.dexscreener.com/latest/dex/tokens/'+mint);const b=(j?.pairs||[]).filter(p=>p.chainId==='solana'&&p.baseToken?.address===mint&&+p.priceUsd>0).sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0];if(!b)throw Error('No price for '+mint);return+b.priceUsd}}}

async function newSigs(io,addr,until){const out=[];let before;for(;;){const q=await io.rpc('getSignaturesForAddress',[addr,{limit:1000,commitment:'finalized',...(until&&{until}),...(before&&{before})}]);out.push(...q);if(q.length<1000)break;before=q.at(-1).signature}return out.reverse()}
const getTx=(io,s)=>io.rpc('getTransaction',[s,{encoding:'jsonParsed',commitment:'finalized',maxSupportedTransactionVersion:0}]);

export async function settle(cfg,old,io){
  const R={v:1,cursor:null,payCursor:null,queue:[],wins:[],days:{},credit:{},entered:0,...structuredClone(old||{})},now=io.now(),max=top(cfg);
  const rounds=new Map,keep=r=>{if(r)rounds.set(r.id,{opened:Date.parse(r.started_at)/1000,drawn:Date.parse(r.settled_at)/1000,won:Number.isInteger(r.winning_tile)&&r.settled_at?r.winning_tile+1:undefined})};
  const list=await io.recent();list.forEach(keep);const newest=Math.max(...list.map(r=>r.id));
  const need=async id=>{if(!rounds.has(id)&&id<=newest)keep(await io.round(id));return rounds.get(id)};

  // 1. New tickets, oldest first.
  const sigs=await newSigs(io,cfg.marker,R.cursor);
  for(const s of sigs){const t=!s.err&&parseMemo(s.memo,cfg);
    if(t){const tx=await getTx(io,s.signature);if(!tx)throw Error('Ticket not readable yet: '+s.signature);
      const w=tx.transaction.message.accountKeys.find(k=>k.signer)?.pubkey;if(w&&!tx.meta?.err)R.queue.push({...t,w,sig:s.signature,t:tx.blockTime})}
    R.cursor=s.signature}

  // 2. Settle in the order tickets were entered. An undecided ticket holds the line, so the budget is always spent in order.
  let px=0;
  while(R.queue.length){const t=R.queue[0],stale=now-t.t>86400;
    if(t.first>newest+10){R.queue.shift();continue}
    const a=await need(t.first);if(!(a&&a.drawn)){if(stale){R.queue.shift();continue}break}
    if(!inTime(t.t,a)){R.queue.shift();continue}
    const won=new Map;let s;for(let i=0;i<max;i++){const r=await need(t.first+i);if(r?.won===undefined)break;won.set(t.first+i,r.won);if(!t.picks.includes(r.won))break}
    s=score(t,won,cfg);if(!s.done&&!stale)break;
    R.queue.shift();const d=dayOf(t.t),D=R.days[d]??={paid:0,by:{}};
    if((D.by[t.w]||0)>=cfg.tickets)continue;D.by[t.w]=(D.by[t.w]||0)+1;R.entered++;
    if(!s.done)continue;
    let usd=Math.min(prizeFor(s.hits,cfg),cfg.day-D.paid,cfg.pot-R.wins.reduce((n,x)=>n+x.usd,0));usd=Math.floor(usd*100+1e-6)/100;if(!(usd>0))continue;
    // Prize winners need a wallet that was already in use before the ticket.
    const h=await io.rpc('getSignaturesForAddress',[t.w,{limit:1000,before:t.sig}]);
    if(h.length<1000&&!(h.length&&t.t-h.at(-1).blockTime>=cfg.ageDays*86400))continue;
    px||=await io.price(RUSH);D.paid=Math.round((D.paid+usd)*100)/100;
    R.wins.push({w:t.w,sig:t.sig,first:t.first,picks:t.picks,hits:s.hits,t:t.t,usd,rush:Math.ceil(usd/px*1e6)/1e6,px,paid:null})}
  for(const d of Object.keys(R.days).sort().slice(0,-3))delete R.days[d];

  // 3. Payouts and balance, read from the public pot wallet.
  R.funded=false;R.balance=null;
  if(cfg.treasury){
    for(const s of await newSigs(io,cfg.treasury,R.payCursor)){if(!s.err&&R.wins.some(x=>!x.paid)){const tx=await getTx(io,s.signature);if(!tx)throw Error('Payout not readable yet: '+s.signature);
        if(tx.transaction.message.accountKeys.some(k=>k.signer&&k.pubkey===cfg.treasury)){const sum=(l,w)=>(l||[]).filter(b=>b.mint===RUSH&&b.owner===w).reduce((n,b)=>n+ +b.uiTokenAmount.uiAmountString,0);
          for(const w of new Set(R.wins.filter(x=>!x.paid).map(x=>x.w))){const g=sum(tx.meta.postTokenBalances,w)-sum(tx.meta.preTokenBalances,w);if(!(g>0))continue;let c=(R.credit[w]||0)+g;for(const x of R.wins)if(x.w===w&&!x.paid&&x.t<=s.blockTime&&c>=x.rush*.995){c-=x.rush;x.paid=s.signature}R.credit[w]=Math.max(0,c)}}}
      R.payCursor=s.signature}
    const bal=async m=>(await io.rpc('getTokenAccountsByOwner',[cfg.treasury,{mint:m},{encoding:'jsonParsed'}])).value.reduce((n,a)=>n+ +a.account.data.parsed.info.tokenAmount.uiAmountString,0);
    const sol=(await io.rpc('getBalance',[cfg.treasury])).value/1e9,rush=await bal(RUSH),usdc=await bal(USDC);
    R.balance=Math.round((usdc+(rush?rush*(px||=await io.price(RUSH)):0)+(sol?sol*await io.price(WSOL):0))*100)/100;
    const spent=R.wins.reduce((n,x)=>n+(x.paid?x.usd:0),0);R.funded=R.balance>=(cfg.pot-spent)*.9}
  R.left=Math.round((cfg.pot-R.wins.reduce((n,x)=>n+x.usd,0))*100)/100;R.at=Math.round(now);return R}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const dir=new URL('../public/',import.meta.url),out=process.argv[2]?pathToFileURL(process.argv[2]):new URL('results.json',dir);
  const cfg=JSON.parse(await readFile(new URL('prizes.json',dir))),old=await readFile(out,'utf8').then(JSON.parse,e=>{if(e.code==='ENOENT')return null;throw e});
  const r=await settle(cfg,old,live(process.env.RPC_URL)),tmp=new URL(out.href+'.tmp');
  await writeFile(tmp,JSON.stringify(r));await rename(tmp,out);
  const due=r.wins.filter(x=>!x.paid);
  console.log(`${r.entered} tickets counted, ${r.wins.length} winners, $${r.left} left in the pot, ${r.queue.length} waiting on draws.`);
  if(cfg.treasury)console.log(`Pot wallet holds about $${r.balance}. ${r.funded?'Funded.':'NOT FUNDED: the site keeps tickets closed until it is topped up.'}`);else console.log('No pot wallet set in public/prizes.json yet.');
  if(due.length){console.log('\nTo pay, from the pot wallet:');for(const x of due)console.log(`  ${x.rush} RUSH ($${x.usd})  ->  ${x.w}`)}}
