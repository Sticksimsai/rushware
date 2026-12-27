// Free prize tickets: wallet connection, entry and following a ticket. No keys, no server.
import {ticketTx,memoOf,parseMemo,b58e,b58d,dayOf,top,tokenDay,tokenPrize} from './rules.mjs';
const RPC=['https://solana-rpc.publicnode.com','https://api.mainnet-beta.solana.com'];let ri=0;
export async function rpc(method,params){let last;for(let i=0;i<RPC.length*2;i++){try{const r=await fetch(RPC[ri],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)}),j=await r.json();if(!r.ok||j.error||!('result'in j))throw Error(j.error?.message||'Solana didn’t answer');return j.result}catch(e){last=e;ri=(ri+1)%RPC.length}}throw last}
// Wallet Standard: Phantom, Solflare, Backpack and others announce themselves.
export const wallets=[];let onWallet=()=>{};
const register=(...ws)=>{for(const w of ws)if(!wallets.includes(w)&&w.features?.['standard:connect']&&w.features['solana:signAndSendTransaction']&&w.chains?.some(c=>c.startsWith('solana:')))wallets.push(w);onWallet();return()=>{}};
addEventListener('wallet-standard:register-wallet',e=>{try{e.detail({register})}catch{}});
dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:{register}}));
export const watchWallets=f=>{onWallet=f;f()};
export async function connect(w,silent=false){const r=await w.features['standard:connect'].connect(silent?{silent}:undefined),a=(r?.accounts||w.accounts).find(a=>a.chains?.some(c=>c.startsWith('solana:'))||b58d(a.address).length===32);if(!a)throw Error('That wallet didn’t share a Solana address');return a}
// One look at the wallet's history gives both its age and today's tickets.
export async function standing(addr,cfg){const h=await rpc('getSignaturesForAddress',[addr,{limit:1000,commitment:'confirmed'}]),now=Date.now()/1000,d=dayOf(now);
  const t=h.filter(s=>!s.err&&s.blockTime&&dayOf(s.blockTime)===d).map(s=>parseMemo(s.memo,cfg)).filter(Boolean),token=t.filter(x=>x.need).length;
  return{used:{free:t.length-token,token},old:h.length>=1000||h.length>0&&now-h.at(-1).blockTime>=cfg.ageDays*86400}}
export async function enter(w,acc,cfg,pickRound,picks,need){
  const bh=(await rpc('getLatestBlockhash',[{commitment:'confirmed'}])).value.blockhash,first=pickRound();
  const [o]=await w.features['solana:signAndSendTransaction'].signAndSendTransaction({account:acc,chain:'solana:mainnet',transaction:ticketTx(acc.address,cfg.marker,bh,memoOf(first,picks,need)),options:{preflightCommitment:'confirmed'}});
  return{first,sig:b58e(o.signature)}}
export async function landed(sig){for(let i=0;i<30;i++){const s=(await rpc('getSignatureStatuses',[[sig]]).catch(()=>null))?.value?.[0];if(s?.err)throw Error('Solana rejected the ticket. Nothing was entered.');if(s&&s.confirmationStatus!=='processed')return true;await new Promise(r=>setTimeout(r,1500))}return false}
export async function load(){const j=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error(u);return r.json()};const cfg=await j('prizes.json'),res=await j(cfg.results).catch(()=>null);
  const fresh=!!res&&Date.now()/1000-res.at<6*3600,left=res?.left??cfg.pot,today=Math.min(left,cfg.day-(res?.days?.[dayOf(Date.now()/1000)]?.paid||0));
  const T=res?.token,token={...T,state:!cfg.token?.open?'tsoon':!fresh?'paused':!T?.open?'tlow':T.date!==dayOf(Date.now()/1000)?'twait':T.left<1?'spent':'open'};
  return{cfg,res,left,today,token,state:!cfg.open?'soon':!fresh?'paused':!res.funded?'unfunded':left<=0?'empty':today<=0?'spent':'open'}}
export {top,tokenDay,tokenPrize};
