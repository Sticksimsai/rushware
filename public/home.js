const $=i=>document.getElementById(i),B=21,E=.95,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const usd=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}),big=n=>'$'+Math.round(n).toLocaleString('en-GB'),ct=n=>n<1?(n*100).toFixed(1)+'¢':usd(n);
const MODES=[['Easy',14],['Medium',10],['Bold',7],['Wild',3]],WINS=[2,3,4,5],STK=[1,5,10,25];
const rnd=()=>{const a=new Uint32Array(1),m=Math.floor(2**32/B)*B;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%B+1};
const some=k=>{const s=new Set;while(s.size<k)s.add(rnd());return[...s]};
const S={v:7,mode:'prize',first:0,price:76,phase:'build',hits:0,win:0,out:0,picks:[2,3,6,8,11,12,13],n:3,sound:false,last:[],calc:[28,1,10]};
let roam=0,drawing=false,ac;
const p=()=>S.picks.length/B;
const tone=(f,d=.08,v=.05,y='sine')=>{if(!S.sound||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=y;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};
const A=50,H=26,D=32,q=.93,at=k=>{const c=(k-1)%7,w=Math.floor((k-1)/7);return[(c-w)*A,(c+w)*H,c+w]};
{const X=A*q,Y=H*q;$('board').innerHTML=`<defs><pattern id="ha" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0V5" stroke="#000" stroke-opacity=".12"/></pattern></defs><path fill="#dcdcd3" d="M0 ${8}L350 190L200 268L-150 86Z"/>`+Array.from({length:B},(_,i)=>i+1).sort((a,b)=>at(a)[2]-at(b)[2]).map(k=>{const [x,y,d]=at(k),L=`M${-X} 0L0 ${Y}V${Y+D}L${-X} ${D}Z`;return `<g class="t" data-b="${k}" role="button" tabindex="0" aria-label="Block ${k}" transform="translate(${x} ${y})"><g class="bob" style="animation-delay:${-d*.5}s"><g class="shock"><g class="up"><path class="l" d="${L}"/><path class="r" d="M${X} 0L0 ${Y}V${Y+D}L${X} ${D}Z"/><path fill="url(#ha)" d="${L}"/><path class="top" d="M0 ${-Y}L${X} 0L0 ${Y}L${-X} 0Z"/><text transform="matrix(.93 .48 -.93 .48 0 0)" y="1" style="font-size:23px">${k}</text><text class="o" transform="matrix(.93 .48 -.93 .48 0 0)" y="15"></text></g></g></g></g>`}).join('')+'<g id="fx" pointer-events="none"></g>'}
const T=[...$('board').querySelectorAll('.t')];$('ticks').innerHTML='<i></i>'.repeat(21);const TK=[...$('ticks').children];
function hud(){const k=S.picks.length,lv=busy(),z=S.mode==='prize';roll('hk',k,v=>String(Math.round(v)));roll('hp',k/B*100,v=>Math.round(v)+'%');roll('hx',k?B/k:0,v=>k?v.toFixed(v<9.95?2:1)+'x':'–');TK.forEach((e,i)=>{e.classList.toggle('f',i<k);e.style.transitionDelay=i*8+'ms'});$('cntr').value=k||1;$('cntr').disabled=lv;$('cntr').setAttribute('aria-valuetext',k+' blocks, '+Math.round(k/B*100)+'% a round');for(const i of['shuf','flip','clr'])$(i).disabled=lv||!k;for(const b of T)b.querySelector('.o').textContent=S.picks.includes(+b.dataset.b)?z?'':(B/k).toFixed(1)+'x':z?'':'+4.8%'}
const pctf=v=>Math.round(v*100)+'%',pay2=k=>Z.m?Z.m.tokenPrize(k,S.n,Z.d?.token.state==='open'||Z.d?.token.state==='spent'?Z.d.token:Z.m.tokenDay(100)):0,mny=v=>v>=1000?'$'+Math.round(v).toLocaleString('en-GB'):usd(v);let tipT;
function tip(k){const e=$('tip');clearTimeout(tipT);if(!k||S.phase==='live'||S.mode==='prize'){e.classList.remove('show');return}const n=S.picks.length,on=S.picks.includes(k),m=on?n-1:n+1,b=T.find(t=>+t.dataset.b===k).querySelector('.top').getBoundingClientRect(),w=$('bw').getBoundingClientRect();
 e.innerHTML=`<b>Block ${k}</b><span>Its own odds<em>1 in 21</em></span>`+(m<1?'<span>Your only pick</span>':m>20?'<span>20 blocks is the most</span>':(isL()&&L.tiles?`<span>On Sat Rush now<em>${big(L.tiles[k-1][0])}, ${L.tiles[k-1][1]} miners</em></span>`:'')+`<span>${on?'Drop it':'Add it'}: chance<em>${pctf(n/B)} → ${pctf(m/B)}</em></span><span>Prize<em>${pay2(n)?mny(pay2(n)):'–'} → ${pay2(m)?mny(pay2(m)):'–'}</em></span>`);
 const X=Math.max(0,Math.min(w.width-232,b.left-w.left+b.width/2-116)),H2=e.offsetHeight,up=b.top-w.top-H2-14,Y=up<-150?b.bottom-w.top+30:up;e.style.transform=`translate(${X}px,${Y}px)`;e.classList.add('show')}
function board(){$('board').classList.toggle('lock',busy());for(const b of T){const k=+b.dataset.b,on=S.picks.includes(k);let c='t';if(roam===k)c+=' roam';else if(!roam&&S.win===k)c+=' win'+(on?' on':'');else if(on)c+=S.phase==='done'&&S.out===0?' lost':' on';b.setAttribute('class',c);b.setAttribute('aria-pressed',on)}}
function ripple(k,h){if(calm)return;const [x,y]=at(k);for(const b of T){const n=+b.dataset.b;if(n===k)continue;const [u,v]=at(n),d=Math.hypot(u-x,(v-y)*2);b.querySelector('.shock').animate([{transform:'none'},{transform:`translateY(${h}px)`},{transform:`translateY(${-h/2.5}px)`},{transform:'none'}],{duration:650,delay:d*1.4,easing:'ease-out'})}}
function sparks(k,n){if(calm)return;const [x,y]=at(k);for(let i=0;i<n;i++){const e=document.createElementNS('http://www.w3.org/2000/svg','path'),s=3+Math.random()*5,a=Math.random()*6.28,r=60+Math.random()*180,X=x+Math.cos(a)*r,U=y-70-Math.random()*130;e.setAttribute('d',`M0 ${-s}L${s*1.6} 0L0 ${s}L${-s*1.6} 0Z`);e.setAttribute('fill',['#ff6a13','#0b0b0a','#ffb27f'][i%3]);$('fx').append(e);e.animate([{transform:`translate(${x}px,${y-44}px) scale(.3)`},{transform:`translate(${(x+X)/2}px,${U}px) rotate(200deg)`,offset:.4},{transform:`translate(${X}px,${y+130}px) rotate(500deg)`,opacity:0}],{duration:1000+Math.random()*900,easing:'ease-out'}).onfinish=()=>e.remove()}}
const rs=n=>n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})+' RUSH';
const was={},tk={};
function roll(id,v,f){const a=was[id]??v,t0=performance.now(),n=tk[id]=(tk[id]||0)+1;was[id]=v;if(calm||a===v){$(id).textContent=f(v);return}const go=t=>{if(tk[id]!==n)return;const z=Math.min(1,Math.max(0,(t-t0)/600));$(id).textContent=f(a+(v-a)*(1-(1-z)**4));if(z<1)requestAnimationFrame(go)};go(t0);setTimeout(()=>{if(tk[id]===n)$(id).textContent=f(v)},700)}
let seen=-1;
function climb(){const s=$('climb'),W=s.clientWidth||800,n=S.n,h=S.phase==='build'?0:S.hits,dead=S.phase==='done'&&S.out===0,x=i=>46+(W-92)*i/n,y=i=>158-112*(i/n)**1.5,seg=i=>{const a=x(i),b=x(i+1),m=(a+b)/2;return `M${a} ${y(i)}C${m} ${y(i)} ${m} ${y(i+1)} ${b} ${y(i+1)}`};let g=`<path d="M0 178H${W}" stroke="#d7d7cf"/>`;
 for(let i=0;i<n;i++)g+=i<h?`<path d="${seg(i)}L${x(i+1)} 178L${x(i)} 178Z" fill="#ff6a13" opacity=".16"/><path d="${seg(i)}" fill="none" stroke="#ff6a13" stroke-width="5" stroke-linecap="round" ${i===h-1&&seen!==h?'class="draw" pathLength="1"':''}/>`:`<path d="${seg(i)}" fill="none" stroke="#b9b9b0" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round"/>`;
 if(dead)g+=`<path d="M${x(h)} ${y(h)}C${x(h+.4)} ${y(h)} ${x(h+.35)} 178 ${x(h+.8)} 178" fill="none" stroke="#0b0b0a" stroke-width="5" stroke-linecap="round" class="draw" pathLength="1"/>`;
 for(let i=0;i<=n;i++){const on=i<=h&&S.phase!=='build';if(on&&i===h&&S.phase==='live')g+=`<circle cx="${x(i)}" cy="${y(i)}" r="8" fill="#ff6a13" opacity=".5" class="ping"/>`;g+=`<circle cx="${x(i)}" cy="${y(i)}" r="8" fill="${on?'#ff6a13':'#f2f2ed'}" stroke="#0b0b0a" stroke-width="2.5"/><text class="v" x="${x(i)}" y="${y(i)-18}">${!i?'Free':i<n?(p()?'x'+((1/p())**i).toFixed((1/p())**i<9.95?1:0):'–'):(q=>q?mny(q):'–')(pay2(S.picks.length))}</text><text x="${x(i)}" y="200">${i?i+(i>1?' wins':' win'):'Start'}</text>${i&&p()?`<text x="${x(i)}" y="219" style="fill:#b84300">${(q=>q>=.0995?Math.round(q*100):(q*100).toPrecision(1))(p()**i)}%${W<620?'':' chance'}</text>`:''}`}
 s.innerHTML=g;seen=h}
const seg=(id,a,cur,f)=>$(id).innerHTML=a.map(v=>`<button data-v="${v[1]??v}" aria-pressed="${(v[1]??v)===cur}">${f(v)}</button>`).join('');
function ui(){const k=S.picks.length,ph=S.phase;
 const z=S.mode==='prize';$('pz').hidden=!z;$('play').classList.toggle('pzm',z);$('pb').hidden=z;
 if(!z){const c=p()**S.n,w=pay2(k),t=Z.d?.token;seg('mode',MODES,k,v=>v[0]);seg('wins',WINS,S.n,v=>v);document.querySelectorAll('#mode button,#wins button').forEach(b=>b.disabled=busy());$('cnt').textContent=k+(k===1?' block':' blocks');
  $('payl').textContent=t?.state==='open'?'You could win':'Example prize, with $100 in the pot';if(w)roll('pay',w,mny);else{was.pay=0;tk.pay=(tk.pay||0)+1;$('pay').textContent='–'}
  $('odds').innerHTML=!k?'Pick at least one block':!w?'Under $1.<br>Pick fewer blocks<br>or more wins':`${rs(w/S.price)}<br>Hits about<br><b style="color:var(--ink);font-size:17px">1 in ${(1/c<10?(1/c).toFixed(1):Math.round(1/c).toLocaleString('en-GB'))}</b>`}
$('last').innerHTML=S.last.map(x=>`<i>${x}</i>`).join('');board();hud();if(!z)climb();zbtn();modes();try{localStorage.setItem('rushware10',JSON.stringify({mode:S.mode,picks:S.picks,n:S.n,calc:S.calc}))}catch{}}
/* Free prize tickets */
const Z={m:null,d:null,w:null,acc:null,st:null,run:null,busy:false,msg:''},busy=()=>!!Z.run||Z.busy,running=()=>Z.busy||!!Z.run&&!Z.run.done,ZN=()=>Z.d?.cfg.blocks||7;
const save=()=>{try{Z.run?localStorage.setItem('rushware-ticket',JSON.stringify(Z.run)):localStorage.removeItem('rushware-ticket')}catch{}};
function setMode(m){if(Z.run?.done){Z.run=null;Z.msg='';save();S.win=0}else if(m!==S.mode)Z.msg='';S.mode=m;if(m==='prize'){if(!S.picks.length)S.picks=some(ZN());while(S.picks.length<ZN()){const k=rnd();if(!S.picks.includes(k))S.picks.push(k)}S.picks.length=ZN()}}
const short=a=>a.slice(0,4)+'…'+a.slice(-4);
function zui(){const d=Z.d,c=d?.cfg,R=Z.run;if(!c){$('pzs').textContent='Loading the prizes.';return}
 const o={soon:'Opening soon.',unfunded:'Opens once the pot is funded.',paused:'Paused while results catch up.',empty:'All of it has been won.',spent:'Today’s prizes are gone. More at midnight UTC.',open:'Open now.'}[d.state];
 $('rp').textContent=usd(d.left).replace('.00','');$('rps').textContent='Free to enter. '+o;
 const T=d.token;$('tks').textContent={open:`${usd(T.left)} left to win today. ${usd(T.pool)} in the token pot.`,spent:'Today’s token prizes are gone.'}[T.state]||'Prizes come from the coin’s trading fees.';
 $('pzs').textContent=`Pick ${c.blocks} blocks. Hit ${Math.min(...Object.keys(c.prizes))} live rounds in a row to win.`;
 const hits=R?R.hits:0;$('pips').hidden=!R;if(R){const m=R.need||Z.m.top(c);$('pips').style.gridTemplateColumns=`repeat(${m},1fr)`;$('pips').setAttribute('aria-label',hits+' hits in a row');$('pips').innerHTML=Array.from({length:m},(_,i)=>`<i class="${i<hits?'h':R.done&&i===hits&&R.got[i]?'m':!R.done&&i===hits?'n':''}">${R.got[i]||i+1}</i>`).join('')}
 $('rung').innerHTML=Object.entries(c.prizes).map(([n,v])=>`<li class="${!R?.need&&hits>=n?'got':''}">${n} in a row<span>1 in ${Math.round((B/c.blocks)**n)}</span><b>$${v}</b></li>`).join('');
 const wl=d.res?.wins||[];$('winl').hidden=!wl.length;$('winr').innerHTML=wl.slice(-8).reverse().map(x=>`<li><b>${usd(x.usd)}</b><span>${x.hits} in a row</span><span>${short(x.w)}</span>${x.paid?`<a href="https://solscan.io/tx/${encodeURIComponent(x.paid)}">Paid in RUSH</a>`:'<span>Payment pending</span>'}</li>`).join('');zbtn()}
function zbtn(){const d=Z.d;if(!d)return;const c=d.cfg,R=Z.run,n=S.picks.length,tok=S.mode!=='prize',state=tok?d.token.state:d.state,left=c.tickets-(Z.st?.used[tok?'token':'free']||0);$('adl').hidden=state!=='open'||!!R;drawWallet();
 let h='',msg=Z.msg;const btn=(id,t,off,hot)=>`<button class="cta${hot?' hot':''}" data-z="${id}" ${off?'disabled':''}>${t}</button>`;
 if(R?.done)h=btn('new','Play again');
 else if(R)h='';
 else if(state!=='open')h=btn('x',{tsoon:'Opening soon',tlow:'Pot is filling',twait:'Setting today’s prizes',soon:'Opens soon',unfunded:'Opens soon',paused:'Paused',empty:'Pot’s been won',spent:'Back tomorrow'}[state],1),msg=msg||({tsoon:'$WARE is live. Token rounds open once its fees reach the prize pot.',tlow:'Token rounds open at $25 in the pot.',twait:'New prizes are set just after midnight UTC.',soon:'Prize tickets aren’t open yet.',unfunded:'Tickets open once the prize pot is funded.',paused:'Paused while results catch up.',empty:'The whole pot has been won.',spent:'Today’s prizes are gone. More at midnight UTC.'}[state]);
 else if(!Z.acc){h=btn('c','Connect wallet',Z.busy,1);msg=msg||`${c.tickets} free ${tok?'token round ':''}tickets a day.`}
 else{const why=!Z.st?'Checking your wallet':!Z.st.old?'Wallet is too new':left<=0?'No tickets left today':tok&&!pay2(n)?(n?'Prize is under $1':'Pick some blocks'):!tok&&n!==c.blocks?`Pick ${c.blocks-n} more`:!L.ok?'Connecting to Sat Rush':!$('adult').checked?'Confirm you’re 18 or over':'';h=btn('go',Z.busy?'Check your wallet':why||'Enter free ticket',!!why||Z.busy,1);msg=msg||(!Z.st?'':!Z.st.old?`To keep it fair, wallets need ${c.ageDays} days of history to win.`:`${short(Z.acc.address)}: ${Math.max(0,left)} of ${c.tickets} tickets left today.`)}
 if(zbtn.h!==h){zbtn.h=h;$('pzw').innerHTML=h}if($('pzn').textContent!==msg)$('pzn').textContent=msg}
$('adult').onchange=()=>zbtn();
$('seep').onclick=()=>{if(!running()){setMode('prize');strip();ui();zui()}$('md').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})};
$('pzw').onclick=async e=>{const b=e.target.closest('[data-z]');if(!b||b.disabled||Z.busy)return;const a=b.dataset.z;Z.msg='';
 if(a==='new'){Z.run=null;save();Z.msg='';S.win=0;ui();zui();check();return}if(a==='c'){menu(true);return}
 Z.busy=true;ui();
 try{if(a==='go'){const picks=[...S.picks],need=S.mode==='prize'?0:S.n,t=await Z.m.enter(Z.w,Z.acc,Z.d.cfg,()=>L.pend||lms()>4e4?L.id:L.id+1,picks,need);Z.run={...t,picks,need,usd:need?pay2(picks.length):0,hits:0,got:[],done:false};save();Z.st.used[need?'token':'free']++;Z.msg='Ticket sent. Waiting for Solana to confirm it.';zui();
  const ok=await Z.m.landed(t.sig),late=L.id>t.first||L.id===t.first&&!L.pend&&lms()<LOCK;if(!Z.run)return;if(!ok||late){Z.run.done=true;Z.run.bad=true;Z.msg=ok?'Your ticket reached Solana after the round locked, so it doesn’t count.':'Solana hasn’t confirmed this ticket. If it lands late it won’t count.'}else{Z.run.ok=true;Z.msg=''}save()}}
 catch(x){if(Z.run&&!Z.run.ok){Z.run=null;save()}Z.msg=/reject|denied|cancel/i.test(x?.message||'')?'Cancelled in your wallet. No ticket was used.':(x?.message||'That didn’t work. Try again.')}
 Z.busy=false;ui();zui()};
function zTick(){const R=Z.run;if(!R||R.done||!R.ok)return;const e=R.first+R.hits,n=Z.d?.cfg;if(!n)return;
 if(L.won.has(e)){const w=L.won.get(e),hit=R.picks.includes(w);R.got[R.hits]=w;S.win=w;strip();if(hit){R.hits++;tone(523,.2,.06);sparks(w,26)}else tone(130,.4,.07,'triangle');
  if(!hit||R.hits>=(R.need||Z.m.top(n))){R.done=true;const v=R.need?(R.hits===R.need?R.usd:0):n.prizes[R.hits]||0;Z.msg=v?`${R.hits} in a row! That’s up to ${usd(v)} in RUSH, once the result is checked and if today’s prizes haven’t run out. Winners are listed below.`:`Block ${w} won, so the ticket ends at ${R.hits} in a row.`;if(v){sparks(w,60);bump($('pzn'))}}
  else Z.msg='';save();ui();zui();ripple(w,hit?16:8);return}
 if(L.id>e+4){lookBack2(e);return}
 const q=Math.ceil(lms()/1000),bf=L.id<e||L.id===e&&L.pend;const m=bf?`You’re in. Starts with round ${e.toLocaleString('en-GB')}.`:q>0&&L.id===e?`${R.hits?'Hit! ':'You’re in. '}Round ${e.toLocaleString('en-GB')} draws in ${q}s.`:'Waiting for Sat Rush’s draw.';if(m!==Z.msg){Z.msg=m;$('pzn').textContent=m}}
let lb2=0,lbn=0;async function lookBack2(e){if(lb2)return;lb2=1;try{await rounds([e,e+1,e+2,e+3,e+4]);if(L.won.has(e))lbn=0;else if(++lbn>3&&Z.run){Z.run.done=true;Z.msg='You were away too long to show these draws here. If the ticket won, it will appear in the winners list.';save();ui();zui()}}catch{}setTimeout(()=>lb2=0,2500)}
async function zload(){try{Z.m??=await import('./prize.mjs');Z.d=await Z.m.load();if(!zload.on){zload.on=1;Z.m.watchWallets(seenWallet);try{const q=JSON.parse(localStorage.getItem('rushware-ticket'));if(q&&Array.isArray(q.picks)&&q.first&&Array.isArray(q.got)){if(q.done)Z.msg=`Your last ticket got ${q.hits} in a row.`;q.ok=true;Z.run=q;S.picks=[...q.picks];S.mode=q.need?'live':'prize';if(q.need)S.n=q.need;ui()}}catch{}}zui()}catch{$('rps').textContent='Free to enter. Opening soon.';if(!Z.d)$('pzs').textContent='The prizes didn’t load. Refresh to try again.'}setTimeout(zload,12e4)}
setInterval(zTick,500);
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}},redraw=()=>{ui();zui();drawWallet()};
/* Wallet */
function drawWallet(){$('wallet').innerHTML=Z.acc?esc(short(Z.acc.address)):'Connect<span>&nbsp;wallet</span>';$('wallet').classList.toggle('on',!!Z.acc)}
const esc=s=>String(s).replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
function menu(open){if(!Z.m)return;$('menu').hidden=!open;$('wallet').setAttribute('aria-expanded',open);if(!open)return;
  $('menu').innerHTML=Z.acc?'<button data-do="copy">Copy address</button><button data-do="off">Disconnect</button>':Z.m.wallets.length?Z.m.wallets.map((w,i)=>`<button data-w="${i}">${/^data:image\//.test(w.icon||'')?`<img src="${esc(w.icon)}" alt="">`:''}${esc(w.name)}</button>`).join(''):`<p>No Solana wallet found in this browser.</p><a href="https://phantom.app/ul/browse/${encodeURIComponent(location.origin+'/')}?ref=${encodeURIComponent(location.origin)}">Open in Phantom app</a><a href="https://phantom.app/download">Get Phantom</a>`;$('menu').querySelector('button,a')?.focus()}
$('wallet').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{if(!$('menu').hidden&&!e.target.closest('.wallet')&&!e.target.closest('[data-z=c]'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('menu').hidden){menu(false);$('wallet').focus()}});
let stopEvents=()=>{};
function signOut(){stopEvents();stopEvents=()=>{};Z.w=Z.acc=Z.st=null;store.set('rushware-wallet',null);redraw()}
async function check(){if(!Z.acc||!Z.d)return;const a=Z.acc.address;try{const s=await Z.m.standing(a,Z.d.cfg);if(Z.acc?.address===a)Z.st=s}catch{if(Z.acc?.address===a){Z.msg='Couldn’t check your wallet. Trying again.';setTimeout(check,5000)}redraw();return}if(!Z.run)Z.msg='';redraw()}
async function signIn(w,silent){try{Z.acc=await Z.m.connect(w,silent);Z.w=w;Z.st=null;if(!Z.run)Z.msg='';store.set('rushware-wallet',w.name);
    stopEvents=w.features['standard:events']?.on('change',({accounts})=>{if(!accounts||Z.busy)return;const a=accounts[0];if(!a)signOut();else if(a.address!==Z.acc?.address){Z.acc=a;Z.st=null;redraw();check()}})||(()=>{});redraw();check()}
  catch(e){if(!silent){Z.msg=/reject|denied|cancel/i.test(e?.message||'')?'Wallet connection cancelled.':'Couldn’t connect that wallet.';redraw()}}}
$('menu').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const w=Z.m.wallets[+b.dataset.w];menu(false);$('wallet').focus();
  if(b.dataset.do==='copy')navigator.clipboard?.writeText(Z.acc.address).catch(()=>{});else if(b.dataset.do==='off'){Z.w?.features['standard:disconnect']?.disconnect().catch(()=>{});signOut()}else if(w)await signIn(w)};
let tried=false;const seenWallet=()=>{const w=!tried&&!Z.acc&&Z.m.wallets.find(w=>w.name===store.get('rushware-wallet'));if(w){tried=true;signIn(w,true)};zbtn()};

const bump=e=>{e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')};
/* Sat Rush accounts, read straight from Solana */
const PROG='satRushGBRY2vgapeTAkoxz26vL2cYqyPi6CnBj7Tco',BOARD='FbVd1fsYKpEj1Bzupbjo2VGJyfgLU9aw4r8U5uuR8v6s',A58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const un58=s=>{let n=0n;for(const c of s)n=n*58n+BigInt(A58.indexOf(c));const o=new Uint8Array(32);for(let i=31;i>=0;i--){o[i]=Number(n&255n);n>>=8n}return o},to58=b=>{let n=0n,s='';for(const v of b)n=n*256n+BigInt(v);while(n){s=A58[Number(n%58n)]+s;n/=58n}for(const v of b){if(v)break;s='1'+s}return s};
const FP=2n**255n-19n,mod=a=>((a%FP)+FP)%FP,pw=(b,e)=>{let r=1n;b=mod(b);while(e){if(e&1n)r=r*b%FP;b=b*b%FP;e>>=1n}return r},ED=mod(-121665n*pw(121666n,FP-2n));
const onCurve=b=>{let y=0n;for(let i=31;i>=0;i--)y=y*256n+BigInt(i===31?b[i]&127:b[i]);if(y>=FP)return false;const u=mod(y*y-1n),v=mod(ED*y*y+1n),x2=u*pw(v,FP-2n)%FP;return x2===0n||pw(x2,(FP-1n)/2n)===1n};
const pdas=new Map;async function roundPda(id){if(pdas.has(id))return pdas.get(id);const te=new TextEncoder,idb=new Uint8Array(4);new DataView(idb.buffer).setUint32(0,id,true);for(let b=255;b>=0;b--){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array([...te.encode('round'),...idb,b,...un58(PROG),...te.encode('ProgramDerivedAddress')])));if(!onCurve(h)){const a=to58(h);pdas.set(id,a);return a}}}
const RPC=['https://solana-rpc.publicnode.com','https://api.mainnet-beta.solana.com'],LOCK=1e4,L={id:0,end:0,dur:65e3,pend:false,tiles:null,miners:0,vol:0,won:new Map,ok:0,fail:0,dead:false,old:0,px:0,rpc:0,ms:215,s0:0,t0:0},isL=()=>true,lms=()=>L.end-performance.now(),want=()=>S.first+S.hits,shut=()=>isL()&&(L.id>want()||L.id===want()&&!L.pend&&lms()<LOCK);
const strip=()=>{S.last=[...L.won.keys()].sort((a,b)=>b-a).slice(0,30).map(k=>L.won.get(k))};
async function accts(keys){const b=JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params:[keys,{encoding:'base64',commitment:'confirmed'}]});let last;for(let i=0;i<RPC.length;i++){try{const q=await fetch(RPC[L.rpc],{method:'POST',headers:{'content-type':'application/json'},body:b,signal:AbortSignal.timeout(8000)}),j=await q.json();if(!q.ok||!j.result)throw Error('rpc');return{slot:j.result.context.slot,v:j.result.value.map(a=>a&&a.owner===PROG?new DataView(Uint8Array.from(atob(a.data[0]),c=>c.charCodeAt(0)).buffer):null)}}catch(e){last=e;L.rpc=(L.rpc+1)%RPC.length}}throw last}
const u64=(d,o)=>Number(d.getBigUint64(o,true)),readRounds=(ids,v)=>ids.forEach((id,i)=>{const d=v[i];if(d&&d.byteLength>=404&&d.getUint32(12,true)===id&&d.getUint8(18)===1)learn(id,d.getUint8(17))});
async function rounds(ids){ids=ids.filter(i=>i>0&&!L.won.has(i));if(ids.length)readRounds(ids,(await accts(await Promise.all(ids.map(roundPda)))).v)}
async function price(){try{const j=await(await fetch('https://api.dexscreener.com/latest/dex/tokens/SATqS9DYpLQsM2z51P4QCoqJRHa5wboV4qjJerJRUSH',{signal:AbortSignal.timeout(8000)})).json(),b=(j.pairs||[]).filter(q=>q.chainId==='solana'&&q.baseToken?.address?.endsWith('RUSH')&&+q.priceUsd>0).sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0],px=+b?.priceUsd;if(px>1&&px<1e5){S.price=px;if(!L.px||Math.abs(px/L.px-1)>.004){L.px=px;calc();if(S.phase!=='live')ui()}}}catch{}setTimeout(price,6e4)}
const learn=(id,t)=>{if(Number.isInteger(id)&&Number.isInteger(t)&&t>=0&&t<B&&!L.won.has(id)){L.won.set(id,t+1);return true}return false};
async function poll(){let gap=5000;try{const g0=L.id||0,ids=g0?[g0,g0+1,g0-1,g0-2]:[],q=await accts([BOARD,...await Promise.all(ids.map(roundPda))]),t=performance.now(),b=q.v[0];if(!b||b.byteLength<136)throw Error('board');
  const st=u64(b,16),en=u64(b,24),had=new Set(L.won.keys());L.id=b.getUint32(32,true);
  if(L.s0&&t-L.t0>15e3){const m=(t-L.t0)/(q.slot-L.s0);if(m>120&&m<900)L.ms=.6*L.ms+.4*m;L.s0=q.slot;L.t0=t}else if(!L.s0){L.s0=q.slot;L.t0=t}
  L.pend=!en||en>q.slot+1e5||st>q.slot+1e5;L.dur=b.getUint32(36,true)*L.ms;L.end=L.pend?0:t+(en-q.slot)*L.ms;const first=!L.ok;L.ok=t;L.fail=0;
  readRounds(ids,q.v.slice(1));const a=q.v[1+ids.indexOf(L.id)];if(ids.includes(L.id)&&a&&a.byteLength>=404){L.miners=a.getUint32(24,true);L.vol=u64(a,72)/1e6;L.tiles=Array.from({length:B},(_,i)=>[u64(a,144+i*8)/1e6,a.getUint32(320+i*4,true)])}else if(L.id!==g0){L.miners=0;L.vol=0;L.tiles=null;gap=700}
  if(!L.old){L.old=1;try{await rounds(Array.from({length:30},(_,i)=>L.id-1-i))}catch{L.old=0}}else if(L.id-1>g0+1)await rounds([1,2,3,4,5].map(i=>L.id-i));
  let nw=0;if(g0)for(const k of L.won.keys())if(!had.has(k))nw=Math.max(nw,k);if(nw<L.id-3)nw=0;
  if(isL()&&!(S.phase==='live'&&L.won.has(want()))){strip();if(S.phase==='build'&&nw){const w=L.won.get(nw);S.win=w;ui();ripple(w,8);setTimeout(()=>{if(S.phase==='build'&&S.win===w){S.win=0;board()}},3500)}else $('last').innerHTML=S.last.map(x=>`<i>${x}</i>`).join('')}
  if(first)ui();if(L.pend||lms()<2500)gap=Math.min(gap,1500)}
 catch{L.fail++;gap=Math.min(3e4,3000*L.fail);}
 modes();setTimeout(poll,document.hidden&&S.phase!=='live'?3e4:gap)}
function modes(){const h=[['prize','Free tickets'],['live','Token rounds']].map(([v,n])=>`<button data-m="${v}" aria-pressed="${S.mode===v}" ${running()?'disabled':''}>${n}</button>`).join('');if(h!==modes.h){modes.h=h;$('md').innerHTML=h}lvt()}
function lvt(){const on=isL()&&L.ok&&performance.now()-L.ok<4e4;$('lv').classList.toggle('on',!!on);const q=Math.ceil(lms()/1000);$('lvt').textContent=!L.ok?'Connecting to Sat Rush':!on?'Lost contact with Sat Rush. Trying again.':`Round ${L.id.toLocaleString('en-GB')} · ${L.pend?'starting':q>0?q+'s':'drawing'} ${L.miners?` · ${L.miners} miners · ${big(L.vol)} on Sat Rush`:''}`}
$('md').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||running())return;setMode(b.dataset.m);L.auto=false;S.win=0;if(isL())strip();else S.last=[];ui();modes();zui();$('md').querySelector('[aria-pressed=true]').focus()};
let lvN=0,t0=performance.now();setInterval(()=>{const n=performance.now(),d=Math.min(.3,(n-t0)/1000);t0=n;if(n-lvN>450){lvN=n;lvt()}},50);
const build=()=>{S.phase='build';S.win=0;S.hits=0;S.out=0};
const setPick=(k,on)=>{if(!k||busy())return;if(S.phase==='done')build();const i=S.picks.indexOf(k);if((i>=0)===on)return;if(on){if(S.mode==='prize')while(S.picks.length>=ZN())S.picks.shift();else if(S.picks.length>=20)return;S.picks.push(k)}else S.picks.splice(i,1);tone(300+S.picks.length*22,.09);ui()};
const idOf=e=>+(e.target.closest?.('.t')?.dataset.b||0);let paint=null,ptr='';
$('board').onpointerdown=e=>{ptr=e.pointerType;const k=idOf(e);if(ptr!=='mouse'||e.button||!k||busy())return;e.preventDefault();paint=!S.picks.includes(k);setPick(k,paint);tip(k)};
$('board').onpointerover=e=>{if(e.pointerType!=='mouse')return;const k=idOf(e);if(paint!==null&&k)setPick(k,paint);tip(k)};
$('board').onpointerleave=()=>{if(ptr==='mouse'||!ptr)tip(0)};addEventListener('pointerup',()=>paint=null);addEventListener('pointercancel',()=>paint=null);
$('board').onclick=e=>{const k=idOf(e);if(!k||(e.detail>0&&ptr==='mouse'))return;setPick(k,!S.picks.includes(k));tip(k);clearTimeout(tipT);tipT=setTimeout(()=>tip(0),2600)};
$('board').addEventListener('focusin',e=>{const b=e.target.closest('.t');if(b?.matches(':focus-visible'))tip(+b.dataset.b)});$('board').addEventListener('focusout',()=>tip(0));
const re=f=>()=>{if(busy())return;if(S.phase==='done')build();f();tone(440);ui()};
$('shuf').onclick=re(()=>S.picks=some(S.picks.length));$('flip').onclick=re(()=>{const q=Array.from({length:B},(_,i)=>i+1).filter(k=>!S.picks.includes(k));if(q.length)S.picks=q.slice(0,20)});$('clr').onclick=re(()=>S.picks=[]);
$('cntr').oninput=e=>{const n=+e.target.value;if(busy())return;if(S.phase==='done')build();while(S.picks.length<n){const k=rnd();if(!S.picks.includes(k))S.picks.push(k)}S.picks.length=n;tone(300+n*22,.06);ui()};
$('board').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('board').onclick(e)}};
const pick=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;f(+b.dataset.v);tone(480);ui();$(id).querySelector('[aria-pressed=true]')?.focus()};
pick('mode',v=>S.picks=some(v));pick('wins',v=>S.n=v);


const snd=()=>{$('snd').textContent=S.sound?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',S.sound)};
$('snd').onclick=()=>{S.sound=!S.sound;try{ac??=new AudioContext();ac.resume()}catch{}snd();tone(600)};
$('cac').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(b.dataset.ca);b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected, now copy'}setTimeout(()=>b.textContent='Copy address',2200)};
const TV=[];for(let v=1000;v<1e4;v+=500)TV.push(v);for(let v=1e4;v<3e4;v+=1000)TV.push(v);for(let v=3e4;v<=1e5;v+=2500)TV.push(v);
const BIG=[1000,5000,1e4,15e3,2e4,25e3,3e4,4e4,5e4,6e4,7e4,8e4,9e4,1e5],tape=$('tape'),GC=['#ff6a13','#19c9b8','#ffe23d'],SR=27e4;
const vol=v=>v<1e4?'$'+v/10+'k':'$'+v/1e4+'m';tape.innerHTML=TV.map(v=>BIG.includes(v)?`<i class="big"><b>${vol(v)}</b></i>`:'<i></i>').join('');$('ten').innerHTML='<i></i>'.repeat(10);
$('who').innerHTML=['Paid to winners in RUSH'].map((n,i)=>`<button data-g="${i}"><u style="background:${GC[i]}"></u>${n}<b id="k${i}"></b></button>`).join('');
const bx={cf:0,goal:0,cut:[0,0,0],unit:1000,A:0,hi:-1,run:0,last:0};
function calc(){const [ix,s,z]=S.calc,t=TV[ix],win=t*s*z/10;
 roll('r1',win,big);$('o1').textContent=vol(t);$('r2').textContent=Math.round(win/S.price).toLocaleString('en-GB');roll('k0',win,big);$('o3').textContent=z*10+'%';
 tape.setAttribute('aria-valuemin',TV[0]*100);tape.setAttribute('aria-valuemax',1e7);tape.setAttribute('aria-valuenow',t*100);tape.setAttribute('aria-valuetext',vol(t)+' of trading');
 $('chips').innerHTML=[.5,1,2].map(q=>`<button data-v="${q}" aria-pressed="${q===s}">${q}%</button>`).join('');[...$('ten').children].forEach((e,i)=>e.classList.toggle('f',i<z));$('c3').value=z;
 bx.unit=1000;const c=q=>q>0?Math.max(1,Math.round(q/bx.unit)):0,a=c(win);bx.cut=[a,a,a];bx.goal=a+9;wake()}
const ORDB=[];for(let u=0;u<9;u++)for(let v=0;v<6;v++)ORDB.push([u,v]);ORDB.sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[0]-b[0]);
function paintBox(){const c=$('box'),W=c.clientWidth,H=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!W)return;if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
 const LB=SR/bx.unit/54,LN=Math.max(LB,Math.ceil(bx.cut[2]/54))+.9,want=Math.min(W/15.3,(H-24)/(8.1+LN*.8));bx.A=bx.A?bx.A+(want-bx.A)*.16:want;if(calm||Math.abs(want-bx.A)<.1)bx.A=want;
 const A=bx.A,h=A*.52,D=A*.8,X0=W/2-1.5*A,Y0=H-12-14*h-D,P=(u,v,z)=>[X0+(u-v)*A,Y0+(u+v)*h-h+D-z*D];
 const path=(q,f)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(f){g.closePath();g.fillStyle=f;g.fill()}else g.stroke()};
 path([P(0,0,0),P(9,0,0),P(9,6,0),P(0,6,0)],'#0f0f0e');g.strokeStyle='#2b2b28';g.lineWidth=1;for(let u=0;u<=9;u++)path([P(u,0,0),P(u,6,0)]);for(let v=0;v<=6;v++)path([P(0,v,0),P(9,v,0)]);
 g.strokeStyle='#77776f';g.lineWidth=1.5;path([P(0,0,0),P(0,0,LB)]);path([P(0,6,LB),P(0,0,LB),P(9,0,LB)]);
 const n=Math.min(bx.cut[2],Math.ceil(bx.cf)),S1=['#ff6a13','#19c9b8','#ffe23d'],S2=['#b03f00','#0b7d72','#a88f00'],S3=['#db5200','#12a294','#d3b400'],m=.955;
 for(let i=0;i<n;i++){const q=Math.max(0,Math.min(1,(bx.cf-i)/9));if(!q)continue;const [u,v]=ORDB[i%54],l=Math.floor(i/54),k=i<bx.cut[0]?0:i<bx.cut[1]?1:2,fall=(1-q)**2*A*4,cx=X0+(u-v)*A,cy=Y0+(u+v)*h-l*D-fall,a=A*m,b=h*m,e=D*.97;g.globalAlpha=Math.min(1,q*3)*(bx.hi<0||bx.hi===k?1:.16);
  path([[cx-a,cy],[cx,cy+b],[cx,cy+b+e],[cx-a,cy+e]],S2[k]);path([[cx+a,cy],[cx,cy+b],[cx,cy+b+e],[cx+a,cy+e]],S3[k]);path([[cx,cy-b],[cx+a,cy],[cx,cy+b],[cx-a,cy]],S1[k])}
 g.globalAlpha=1;const G=[P(9,6,0),P(9,0,0),P(9,0,LB),P(9,6,LB)],G2=[P(0,6,0),P(9,6,0),P(9,6,LB),P(0,6,LB)];path(G,'rgba(242,242,237,.05)');path(G2,'rgba(242,242,237,.025)');g.strokeStyle='#d9d9d2';g.lineWidth=2;for(const f of[G,G2]){g.beginPath();f.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke()}path([P(0,6,LB),P(0,0,LB)]);path([P(0,0,LB),P(9,0,LB)]);
 const o=P(9,6,LB),z=A*.62;g.save();g.transform(1,-.52,0,1,o[0]+A*.42,o[1]+A*.2);g.fillStyle='#f2f2ed';g.font=`600 ${z}px "Inter Tight",Inter,sans-serif`;g.fillText('Sat Rush',0,z*1.02);g.fillText('$270,000',0,z*2.1);g.restore();
 g.fillStyle='#a3a39c';g.font='500 15px Inter,sans-serif';g.textAlign='left';const uy=H-22;g.fillStyle='#ff6a13';g.fillRect(4,uy-3,13,13);g.fillStyle='#a3a39c';g.fillText('1 block is $'+bx.unit.toLocaleString('en-GB'),25,uy+9);return want!==bx.A}
function wake(){if(bx.run)return;bx.run=1;bx.last=performance.now();requestAnimationFrame(stepB)}
function stepB(t){const dt=Math.min(.05,Math.max(0,(t-bx.last)/1000));bx.last=t;bx.cf+=(bx.goal-bx.cf)*(1-Math.exp(-dt*5));if(calm||Math.abs(bx.goal-bx.cf)<.06)bx.cf=bx.goal;const more=paintBox();if(bx.cf!==bx.goal||more)requestAnimationFrame(stepB);else bx.run=0}
const TW=14,setIx=i=>{i=Math.max(0,Math.min(TV.length-1,i));if(i===S.calc[0])return;S.calc[0]=i;tone(900,.02,.025,'square');calc()},goIx=(i,b='smooth')=>tape.scrollTo({left:i*TW,behavior:calm?'auto':b});let dr=null;
tape.onscroll=()=>setIx(Math.round(tape.scrollLeft/TW));tape.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button)return;dr={x:e.clientX,l:tape.scrollLeft,v:0,px:e.clientX,pt:e.timeStamp};tape.setPointerCapture(e.pointerId);tape.classList.add('grab')};
tape.onpointermove=e=>{if(!dr)return;const q=Math.max(1,e.timeStamp-dr.pt);dr.v=.7*dr.v+.3*(e.clientX-dr.px)/q;dr.px=e.clientX;dr.pt=e.timeStamp;tape.scrollLeft=dr.l-(e.clientX-dr.x)};
const drop1=()=>{if(!dr)return;let v=calm?0:dr.v;dr=null;const gl=()=>{if(dr)return;v*=.94;if(Math.abs(v)>.06){tape.scrollLeft-=v*16;requestAnimationFrame(gl)}else{goIx(Math.round(tape.scrollLeft/TW));setTimeout(()=>dr||tape.classList.remove('grab'),260)}};gl()};tape.onpointerup=tape.onpointercancel=drop1;
tape.onkeydown=e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key],i=e.key==='Home'?0:e.key==='End'?TV.length-1:k?S.calc[0]+k:null;if(i===null)return;e.preventDefault();goIx(Math.max(0,Math.min(TV.length-1,i)),'auto')};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.calc[1]=+b.dataset.v;tone(520);calc();$('chips').querySelector('[aria-pressed=true]').focus()};$('c3').oninput=e=>{S.calc[2]=+e.target.value;tone(360+e.target.value*30,.05);calc()};
for(const b of $('who').children){const on=()=>{bx.hi=+b.dataset.g;wake()},off=()=>{bx.hi=-1;wake()};b.onpointerenter=b.onfocus=b.onclick=on;b.onpointerleave=b.onblur=off}
new ResizeObserver(wake).observe($('box'));let seenB=false;new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)&&!seenB){seenB=true;if(!calm)bx.cf=0;wake();o.disconnect()}},{threshold:.3}).observe($('box'));
const STEP=[['draw','One block wins','Every round picks one of 21 blocks, and each has the same chance.',[['Each block','1 in 21'],['Live rounds','about 65 seconds']]],['odds','You set the odds','In Token rounds you choose how many blocks. Fewer hits less often, and pays more.',[['3 blocks','14% a round'],['10 blocks','48% a round'],['Free tickets','always 7 blocks']]],['stack','Wins multiply','Every extra win in a row makes the prize bigger.',[['Token rounds','2 to 5 wins'],['Free tickets','3 to 5 wins']]],['miss','One miss ends it','You didn’t stake anything, so you can just try again.',[['Free tickets','3 a day'],['Token rounds','3 a day'],['Tickets lock','10s before a draw']]],['rush','Get paid in RUSH','Prizes are converted at the market price and sent to your wallet.',[['Sent','by hand, from a public wallet'],['Needs','30-day-old wallet']]],['pot','The coin fills the pot','The coin’s trading fees go in, and prizes come out every day.',[['Up for grabs','20% a day'],['One ticket','up to 10%'],['Holding the coin','never needed']]]];
$('steps').innerHTML=STEP.map(([f,h,d,l])=>`<div><video muted loop playsinline preload="none" poster="loop-${f}.jpg" src="loop-${f}.mp4" aria-hidden="true"></video><h3>${h}</h3><p>${d}</p><ul>${l.map(q=>`<li>${q[0]}<b>${q[1]}</b></li>`).join('')}</ul></div>`).join('');
const film=$('film'),CH=[['Rounds',3.6],['Pick blocks',8],['Stack wins',12.7],['No stake',17.9],['Paid in RUSH',25.5],['Token pot',31.8],['',42]];let held=calm;
$('chap').innerHTML=CH.slice(0,6).map((c,i)=>`<button data-i="${i}">${c[0]}<i></i></button>`).join('');const go2=()=>film.play().catch(()=>{});
$('chap').onclick=e=>{const b=e.target.closest('button');if(!b)return;film.currentTime=CH[b.dataset.i][1];held=false;go2()};
$('fp').onclick=()=>{held=!film.paused;held?film.pause():go2()};film.onplay=film.onpause=()=>$('fp').textContent=film.paused?'Play':'Pause';
$('fs').onclick=()=>{film.muted=!film.muted;$('fs').textContent=film.muted?'Turn sound on':'Mute';if(!film.muted){film.currentTime=0;held=false;go2()}};
film.ontimeupdate=()=>{const t=film.currentTime;[...$('chap').children].forEach((b,i)=>{const a=CH[i][1],z=CH[i+1][1],on=t>=a&&t<z;on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');b.lastChild.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-a)/(z-a)))})`})};$('fp').textContent=calm?'Play':'Pause';
const vio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(!on)v.pause();else if(!calm&&!(v===film&&held))v.play().catch(()=>{})}),{threshold:.25});document.querySelectorAll('video').forEach(v=>vio.observe(v));
$('bn').insertAdjacentHTML('afterbegin',Array.from({length:12},(_,i)=>`<i style="left:${(i*37+6)%97}%;animation-delay:${-i*.8}s"></i>`).join(''));
const ro=new ResizeObserver(climb);
try{const q=JSON.parse(localStorage.getItem('rushware10'));if(q&&Array.isArray(q.picks))for(const k of['mode','picks','n','calc'])if(k in q)S[k]=q[k]}catch{}
if(S.mode!=='live')setMode('prize');poll();price();zload();snd();ui();calc();ro.observe($('climb'));goIx(S.calc[0],'auto');