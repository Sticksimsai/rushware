import {live,msLeft,connected,findRounds,refresh} from './satrush.mjs';
import {wallets,watchWallets,connect,standing,enter,landed,load,top} from './prize.mjs';
const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=n=>n.toLocaleString('en-GB'),usd=n=>'$'+n.toLocaleString('en-GB',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}),short=a=>a.slice(0,4)+'…'+a.slice(-4);
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const random=()=>{const a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=4294967292);return a[0]%21+1};
const pickSome=n=>{const s=new Set;while(s.size<n)s.add(random());return[...s]};

let tab='free',prizes=null,wallet=null,account=null,status=null,ticket=null,working=false,message='',shown=0;
const picks={free:[2,3,6,8,11,12,13],paid:[2,3,6,8,11,12,13,16,18,21]},paid={wins:3,stake:5};
const size=()=>prizes?.cfg.blocks||7,locked=()=>tab==='free'&&(working||!!ticket);

/* Board */
const spot=k=>{const c=(k-1)%7,r=Math.floor((k-1)/7);return[(c-r)*50,(c+r)*26,c+r]},W=46.5,H=24.2,Z=32;
$('board').innerHTML='<path fill="#dcdcd3" d="M0 8L350 190L200 268L-150 86Z"/>'+Array.from({length:21},(_,i)=>i+1).sort((a,b)=>spot(a)[2]-spot(b)[2]).map(k=>{const[x,y]=spot(k);return`<g class="block" data-block="${k}" role="button" tabindex="0" aria-label="Block ${k}" transform="translate(${x} ${y})"><g class="lift"><path class="left" d="M${-W} 0L0 ${H}V${H+Z}L${-W} ${Z}Z"/><path class="right" d="M${W} 0L0 ${H}V${H+Z}L${W} ${Z}Z"/><path class="top" d="M0 ${-H}L${W} 0L0 ${H}L${-W} 0Z"/><text transform="matrix(.93 .48 -.93 .48 0 0)" y="9">${k}</text></g></g>`}).join('');
const blocks=[...$('board').querySelectorAll('.block')];
function ripple(k){if(calm)return;const[x,y]=spot(k);for(const b of blocks){const[u,v]=spot(+b.dataset.block),d=Math.hypot(u-x,(v-y)*2);if(d)b.firstChild.animate([{translate:'0 0'},{translate:'0 9px'},{translate:'0 -4px'},{translate:'0 0'}],{duration:650,delay:d*1.4,easing:'ease-out'})}}
function toggle(k){if(locked())return;const p=picks[tab],i=p.indexOf(k);if(i>=0)p.splice(i,1);else{if(tab==='free')while(p.length>=size())p.shift();else if(p.length>=20)return;p.push(k)}message='';draw()}
$('board').onclick=e=>{const b=e.target.closest('.block');if(b)toggle(+b.dataset.block)};
$('board').onkeydown=e=>{const b=e.target.closest('.block');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle(+b.dataset.block)}};
$('shuffle').onclick=()=>{picks[tab]=pickSome(tab==='free'?size():picks.paid.length||10);draw()};
$('clear').onclick=()=>{picks[tab]=[];draw()};

/* Drawing the page */
const buttons=(id,list,now,label)=>{$(id).innerHTML=list.map(v=>`<button data-v="${v}" aria-pressed="${v===now}">${label(v)}</button>`).join('')};
function draw(){const p=picks[tab];
  blocks.forEach(b=>{const k=+b.dataset.block,on=p.includes(k);b.setAttribute('class','block'+(on?' on':'')+(shown===k?' won':''));b.setAttribute('aria-pressed',on)});
  $('board').classList.toggle('locked',locked());$('count').textContent=tab==='free'?`${p.length} of ${size()}`:p.length;$('shuffle').disabled=locked();$('clear').disabled=locked()||!p.length;
  document.querySelectorAll('[data-tab]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tab===tab);b.disabled=working||!!ticket&&!ticket.done});
  $('free').hidden=tab!=='free';$('paid').hidden=tab!=='paid';tab==='free'?drawFree():drawPaid();drawWallet()}
function drawPaid(){const n=picks.paid.length,win=n?Math.floor(paid.stake*.95*(21/n)**paid.wins*100+1e-6)/100:0,odds=(21/n)**paid.wins;
  buttons('wins',[2,3,4,5],paid.wins,v=>v);buttons('stake',[1,5,10,25],paid.stake,v=>'$'+v);$('pays').textContent=n?usd(win>=1000?Math.round(win):win):'–';$('odds').textContent=n?`1 in ${odds<10?odds.toFixed(1):num(Math.round(odds))}`:'Pick some blocks'}
for(const id of['wins','stake'])$(id).onclick=e=>{const b=e.target.closest('button');if(b){paid[id]=+b.dataset.v;draw();$(id).querySelector('[aria-pressed=true]').focus()}};
function drawFree(){if(!prizes)return;const{cfg,state,left}=prizes,hits=ticket?.hits||0,max=top(cfg);$('pot').textContent=usd(left);
  $('ladder').innerHTML=Object.entries(cfg.prizes).map(([n,v])=>`<li class="${hits>=n?'got':''}">${n} in a row<span>1 in ${Math.round((21/cfg.blocks)**n)}</span><b>$${v}</b></li>`).join('');
  $('pips').hidden=!ticket;if(ticket)$('pips').innerHTML=Array.from({length:max},(_,i)=>`<i class="${i<hits?'hit':i>hits?'':ticket.done?(ticket.got[i]?'miss':''):'next'}">${ticket.got[i]||i+1}</i>`).join('');
  $('adult-row').hidden=state!=='open'||!!ticket;
  const used=status?.used||0,remain=Math.max(0,cfg.tickets-used),n=picks.free.length;let label,on=false,text='';
  if(ticket?.done){label='Play again';on=true}
  else if(working)label='Check your wallet';
  else if(ticket)label='Ticket running';
  else if(state!=='open'){[label,text]={soon:['Opens soon','Prize tickets aren’t open yet.'],unfunded:['Opens soon','Tickets open once the prize pot is funded.'],paused:['Paused','Paused while results catch up.'],empty:['Pot’s been won','The whole pot has been won.'],spent:['Back tomorrow','Today’s prizes are gone. More at midnight UTC.']}[state]}
  else if(!account){label='Connect wallet';on=true;text=`${cfg.tickets} free tickets a day.`}
  else if(!status)label='Checking your wallet';
  else if(!status.old){label='Wallet is too new';text=`Wallets need ${cfg.ageDays} days of history to win.`}
  else if(!remain){label='No tickets left today';text='You get more at midnight UTC.'}
  else if(n!==cfg.blocks)label=`Pick ${cfg.blocks-n} more`;
  else if(!connected())label='Connecting to Sat Rush';
  else{label='Enter free ticket';text=`${remain} of ${cfg.tickets} tickets left today.`;on=$('adult').checked;if(!on)text='Tick the box below to enter.'}
  $('enter').textContent=label;$('enter').disabled=!on;$('note').textContent=message||text;
  const w=prizes.res?.wins||[];$('winners').hidden=!w.length;$('winner-list').innerHTML=w.slice(-10).reverse().map(x=>`<li><b>${usd(x.usd)}</b><span>${x.hits} in a row</span><span>${short(x.w)}</span>${x.paid?`<a href="https://solscan.io/tx/${encodeURIComponent(x.paid)}">See payment</a>`:'<span>Payment pending</span>'}</li>`).join('')}
function drawRound(){const q=Math.ceil(msLeft()/1000);$('round').textContent=!live.seen?'Connecting to Sat Rush':!connected()?'Lost contact with Sat Rush. Trying again.':`Round ${num(live.id)} ${live.starting?'is starting':q>0?`draws in ${q}s`:'is drawing'}`;
  const last=[...live.won.keys()].sort((a,b)=>b-a).slice(0,20).map(k=>`<i>${live.won.get(k)}</i>`).join('');if(drawRound.last!==last)$('last').innerHTML=drawRound.last=last}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(tab==='paid'&&ticket?.done)forget();draw()});
$('adult').onchange=draw;

/* Wallet */
function drawWallet(){$('wallet').innerHTML=account?esc(short(account.address)):'Connect<span>&nbsp;wallet</span>';$('wallet').classList.toggle('on',!!account)}
const esc=s=>String(s).replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
function menu(open){$('menu').hidden=!open;$('wallet').setAttribute('aria-expanded',open);if(!open)return;
  $('menu').innerHTML=account?'<button data-do="copy">Copy address</button><button data-do="off">Disconnect</button>':wallets.length?wallets.map((w,i)=>`<button data-w="${i}">${/^data:image\//.test(w.icon||'')?`<img src="${esc(w.icon)}" alt="">`:''}${esc(w.name)}</button>`).join(''):`<p>No Solana wallet found in this browser.</p><a href="https://phantom.app/ul/browse/${encodeURIComponent(location.origin+'/')}?ref=${encodeURIComponent(location.origin)}">Open in Phantom app</a><a href="https://phantom.app/download">Get Phantom</a>`;$('menu').querySelector('button,a')?.focus()}
$('wallet').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{if(!$('menu').hidden&&!e.target.closest('.wallet')&&e.target!==$('enter'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('menu').hidden){menu(false);$('wallet').focus()}});
let stopEvents=()=>{};
function signOut(){stopEvents();stopEvents=()=>{};wallet=account=status=null;store.set('rushware-wallet',null);draw()}
async function check(){if(!account||!prizes)return;const a=account.address;try{const s=await standing(a,prizes.cfg);if(account?.address===a)status=s}catch{if(account?.address===a){message='Couldn’t check your wallet. Trying again.';setTimeout(check,5000)}draw();return}message='';draw()}
async function signIn(w,silent){try{account=await connect(w,silent);wallet=w;status=null;message='';store.set('rushware-wallet',w.name);
    stopEvents=w.features['standard:events']?.on('change',({accounts})=>{if(!accounts||working)return;const a=accounts[0];if(!a)signOut();else if(a.address!==account?.address){account=a;status=null;draw();check()}})||(()=>{});draw();check()}
  catch(e){if(!silent){message=/reject|denied|cancel/i.test(e?.message||'')?'Wallet connection cancelled.':'Couldn’t connect that wallet.';draw()}}}
$('menu').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const w=wallets[+b.dataset.w];menu(false);$('wallet').focus();
  if(b.dataset.do==='copy')navigator.clipboard?.writeText(account.address).catch(()=>{});else if(b.dataset.do==='off'){wallet?.features['standard:disconnect']?.disconnect().catch(()=>{});signOut()}else if(w)await signIn(w)};
let tried=false;watchWallets(()=>{const w=!tried&&!account&&wallets.find(w=>w.name===store.get('rushware-wallet'));if(w){tried=true;signIn(w,true)}});

/* Tickets */
const keep=()=>store.set('rushware-ticket',ticket),forget=()=>{ticket=null;message='';shown=0;keep()};
$('enter').onclick=async()=>{if(ticket?.done){forget();draw();check();return}if(!account){menu(true);return}if(working)return;
  working=true;message='';draw();
  try{const mine=[...picks.free],t=await enter(wallet,account,prizes.cfg,()=>live.starting||msLeft()>4e4?live.id:live.id+1,mine);
    ticket={...t,picks:mine,hits:0,got:[],done:false};status.used++;message='Ticket sent. Waiting for Solana.';keep();draw();
    const ok=await landed(t.sig),late=live.id>t.first||live.id===t.first&&!live.starting&&msLeft()<1e4;
    if(ok&&!late){ticket.ok=true;message=''}else{ticket.done=true;message=ok?'Your ticket landed after the round locked, so it doesn’t count.':'Solana hasn’t confirmed this ticket. If it lands late it won’t count.'}keep()}
  catch(e){if(!ticket?.ok){ticket=null;keep()}message=/reject|denied|cancel/i.test(e?.message||'')?'Cancelled. No ticket was used.':e?.message||'That didn’t work. Try again.'}
  working=false;draw()};
let looking=0,looks=0;
async function lookBack(id){if(looking)return;looking=1;try{await findRounds([0,1,2,3,4].map(i=>id+i));if(live.won.has(id))looks=0;else if(++looks>3&&ticket){ticket.done=true;message='You were away too long to show these draws. If the ticket won, it will appear under Winners.';keep();draw()}}catch{}setTimeout(()=>looking=0,2500)}
function follow(){if(!ticket?.ok||ticket.done||!prizes)return;const id=ticket.first+ticket.hits,won=live.won.get(id);
  if(won){const hit=ticket.picks.includes(won),{cfg}=prizes;ticket.got[ticket.hits]=won;shown=won;if(hit)ticket.hits++;message='';
    if(!hit||ticket.hits>=top(cfg)){ticket.done=true;const v=cfg.prizes[ticket.hits];message=v?`${ticket.hits} in a row! That’s up to $${v} in RUSH, once checked and if today’s prizes haven’t run out.`:`Block ${won} won, so your ticket ends at ${ticket.hits} in a row.`}
    keep();draw();ripple(won);return}
  if(live.id>id+4)return lookBack(id);
  const q=Math.ceil(msLeft()/1000);message=live.id<id||live.starting?`You’re in. Starts with round ${num(id)}.`:live.id===id&&q>0?`${ticket.hits?'Hit! ':'You’re in. '}Next draw in ${q}s.`:'Waiting for the draw.';if($('note').textContent!==message)$('note').textContent=message}

/* Start */
let newest=0,fails=0;
async function poll(){let wait;const was=connected();try{wait=await refresh();fails=0;const n=Math.max(0,...live.won.keys());
    if(newest&&n>newest&&!ticket){shown=live.won.get(n);draw();ripple(shown);setTimeout(()=>{if(!ticket){shown=0;draw()}},3500)}newest=n;if(!was)draw()}
  catch{wait=Math.min(3e4,3000*++fails)}drawRound();setTimeout(poll,document.hidden&&!ticket?3e4:wait)}
async function reload(){try{const first=!prizes;prizes=await load();if(first){picks.free.length=Math.min(picks.free.length,size());check()}draw()}catch{if(!prizes)$('note').textContent='The prizes didn’t load. Refresh to try again.'}setTimeout(reload,12e4)}
const old=store.get('rushware-ticket');if(old&&Array.isArray(old.picks)&&Array.isArray(old.got)&&old.first){ticket={...old,ok:true};picks.free=[...old.picks]}
draw();poll();reload();setInterval(()=>{drawRound();follow()},500);
