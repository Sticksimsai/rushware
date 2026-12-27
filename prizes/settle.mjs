// Settles prize tickets. Reads tickets from Solana and winning blocks from Sat Rush, then writes public/results.json.
// It holds no keys and moves no money. Run: node prizes/settle.mjs
import {readFile,writeFile,rename} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {parseMemo,score,prizeFor,dayOf,inTime,top,tokenDay,tokenPrize} from '../public/rules.mjs';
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
  const R={v:1,cursor:null,payCursor:null,queue:[],wins:[],days:{},credit:{},entered:0,tdays:{},tcursor:null,...structuredClone(old||{})},now=io.now(),max=top(cfg);
  const rounds=new Map,keep=r=>{if(r)rounds.set(r.id,{opened:Date.parse(r.started_at)/1000,drawn:Date.parse(r.settled_at)/1000,won:Number.isInteger(r.winning_tile)&&r.settled_at?r.winning_tile+1:undefined})};
  const list=await io.recent();list.forEach(keep);const newest=Math.max(...list.map(r=>r.id));
  const need=async id=>{if(!rounds.has(id)&&id<=newest)keep(await io.round(id));return rounds.get(id)};

  // 1. New tickets, oldest first.
  const sigs=await newSigs(io,cfg.marker,R.cursor);
  for(const s of sigs){const t=!s.err&&parseMemo(s.memo,cfg);
    if(t){const tx=await getTx(io,s.signature);if(!tx)throw Error('Ticket not readable yet: '+s.signature);
      const w=tx.transaction.message.accountKeys.find(k=>k.signer)?.pubkey;if(w&&!tx.meta?.err)R.queue.push({...t,w,sig:s.signature,t:tx.blockTime})}
    R.cursor=s.signature}

  const free=()=>R.wins.filter(x=>x.kind!=='token'),given=()=>free().reduce((n,x)=>n+x.usd,0);
  // Prize winners need a wallet that was already in use before the ticket.
  const known=async t=>{const h=await io.rpc('getSignaturesForAddress',[t.w,{limit:1000,before:t.sig}]);return h.length>=1000||h.length>0&&t.t-h.at(-1).blockTime>=cfg.ageDays*86400};

  // 2. Settle in the order tickets were entered. An undecided ticket holds the line, so the budget is always spent in order.
  let px=0;
  while(R.queue.length){const t=R.queue[0],stale=now-t.t>86400;
    if(t.first>newest+10){R.queue.shift();continue}
    const a=await need(t.first);if(!(a&&a.drawn)){if(stale){R.queue.shift();continue}break}
    if(!inTime(t.t,a)){R.queue.shift();continue}
    const won=new Map;let s;for(let i=0;i<(t.need||max);i++){const r=await need(t.first+i);if(r?.won===undefined)break;won.set(t.first+i,r.won);if(!t.picks.includes(r.won))break}
    s=score(t,won,cfg);if(!s.done&&!stale)break;
    R.queue.shift();const d=dayOf(t.t);
    if(t.need){ // Token round: all the wins or nothing, from that day's token money.
      const D=R.tdays[d];if(!D||(D.by[t.w]||0)>=cfg.tickets)continue;const full=tokenPrize(t.picks.length,t.need,D);if(!full)continue;
      D.by[t.w]=(D.by[t.w]||0)+1;R.entered++;if(!s.done||s.hits<t.need)continue;
      const usd=Math.floor(Math.min(full,D.day-D.paid)*100+1e-6)/100;if(!(usd>0)||!await known(t))continue;
      px||=await io.price(RUSH);D.paid=Math.round((D.paid+usd)*100)/100;R.wins.push({kind:'token',w:t.w,sig:t.sig,first:t.first,picks:t.picks,hits:s.hits,t:t.t,usd,rush:Math.ceil(usd/px*1e6)/1e6,px,paid:null});continue}
    const D=R.days[d]??={paid:0,by:{}};
    if((D.by[t.w]||0)>=cfg.tickets)continue;D.by[t.w]=(D.by[t.w]||0)+1;R.entered++;
    if(!s.done)continue;
    let usd=Math.min(prizeFor(s.hits,cfg),cfg.day-D.paid,cfg.pot-given());usd=Math.floor(usd*100+1e-6)/100;if(!(usd>0))continue;
    if(!await known(t))continue;
    px||=await io.price(RUSH);D.paid=Math.round((D.paid+usd)*100)/100;
    R.wins.push({w:t.w,sig:t.sig,first:t.first,picks:t.picks,hits:s.hits,t:t.t,usd,rush:Math.ceil(usd/px*1e6)/1e6,px,paid:null})}
  for(const m of[R.days,R.tdays])for(const d of Object.keys(m).sort().slice(0,-3))delete m[d];

  // 3. Payouts and balances, read from the public wallets. The token pot can share the free pot's wallet or have its own.
  const tw=cfg.token?.wallet||'',walletOf=x=>x.kind==='token'?tw:cfg.treasury;
  const pay=async(wallet,cur)=>{for(const s of await newSigs(io,wallet,R[cur])){const due=()=>R.wins.filter(x=>!x.paid&&walletOf(x)===wallet);
      if(!s.err&&due().length){const tx=await getTx(io,s.signature);if(!tx)throw Error('Payout not readable yet: '+s.signature);
        if(tx.transaction.message.accountKeys.some(k=>k.signer&&k.pubkey===wallet)){const sum=(l,w)=>(l||[]).filter(b=>b.mint===RUSH&&b.owner===w).reduce((n,b)=>n+ +b.uiTokenAmount.uiAmountString,0);
          for(const w of new Set(due().map(x=>x.w))){const g=sum(tx.meta.postTokenBalances,w)-sum(tx.meta.preTokenBalances,w),k=wallet+w;if(!(g>0))continue;let c=(R.credit[k]||0)+g;for(const x of due())if(x.w===w&&x.t<=s.blockTime&&c>=x.rush*.995){c-=x.rush;x.paid=s.signature}R.credit[k]=Math.max(0,c)}}}
      R[cur]=s.signature}};
  const holds=async wallet=>{const bal=async m=>(await io.rpc('getTokenAccountsByOwner',[wallet,{mint:m},{encoding:'jsonParsed'}])).value.reduce((n,a)=>n+ +a.account.data.parsed.info.tokenAmount.uiAmountString,0);
    const sol=(await io.rpc('getBalance',[wallet])).value/1e9,rush=await bal(RUSH),usdc=await bal(USDC);
    return Math.round((usdc+(rush?rush*(px||=await io.price(RUSH)):0)+(sol?sol*await io.price(WSOL):0))*100)/100};
  R.funded=false;R.balance=null;let owedFree=0;
  if(cfg.treasury){await pay(cfg.treasury,'payCursor');R.balance=await holds(cfg.treasury);owedFree=cfg.pot-free().reduce((n,x)=>n+(x.paid?x.usd:0),0);R.funded=R.balance>=owedFree*.9}
  R.token={open:false,pool:0};
  if(cfg.token?.open&&tw){const same=tw===cfg.treasury;if(!same)await pay(tw,'tcursor');
    const owed=R.wins.reduce((n,x)=>n+(x.kind==='token'&&!x.paid?x.usd:0),0),pool=Math.max(0,Math.round(((same?R.balance-owedFree:await holds(tw))-owed)*100)/100),d=dayOf(now);
    if(!R.tdays[d]){const v=tokenDay(pool);if(v)R.tdays[d]={...v,paid:0,by:{}}}
    const D=R.tdays[d];R.token={open:!!D,pool,...(D&&{date:d,day:D.day,unit:D.unit,left:Math.round((D.day-D.paid)*100)/100})}}
  R.left=Math.round((cfg.pot-given())*100)/100;R.at=Math.round(now);return R}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const dir=new URL('../public/',import.meta.url),out=process.argv[2]?pathToFileURL(process.argv[2]):new URL('results.json',dir);
  const cfg=JSON.parse(await readFile(new URL('prizes.json',dir))),old=await readFile(out,'utf8').then(JSON.parse,e=>{if(e.code==='ENOENT')return null;throw e});
  const r=await settle(cfg,old,live(process.env.RPC_URL)),tmp=new URL(out.href+'.tmp');
  await writeFile(tmp,JSON.stringify(r));await rename(tmp,out);
  if(cfg.token?.open)console.log(`Token pot: $${r.token.pool}. ${r.token.open?`Up to $${r.token.day} today.`:'Needs $25 to open.'}`);
  const due=r.wins.filter(x=>!x.paid);
  console.log(`${r.entered} tickets counted, ${r.wins.length} winners, $${r.left} left in the pot, ${r.queue.length} waiting on draws.`);
  if(cfg.treasury)console.log(`Pot wallet holds about $${r.balance}. ${r.funded?'Funded.':'NOT FUNDED: the site keeps tickets closed until it is topped up.'}`);else console.log('No pot wallet set in public/prizes.json yet.');
  if(due.length){console.log('\nTo pay:');for(const x of due)console.log(`  ${x.rush} RUSH ($${x.usd})  ->  ${x.w}  from the ${x.kind==='token'?'token':'free'} pot`)}}
