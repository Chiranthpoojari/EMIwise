const $=id=>document.getElementById(id);
const LOC={INR:'en-IN',USD:'en-US',EUR:'en-IE',GBP:'en-GB'};
let cur='INR',pre=[],sel=null,view='m',uid=0,D=null;
const money=v=>new Intl.NumberFormat(LOC[cur],{style:'currency',currency:cur,maximumFractionDigits:0}).format(Math.round(v));
const compact=v=>new Intl.NumberFormat(LOC[cur],{style:'currency',currency:cur,notation:'compact',maximumFractionDigits:1}).format(v);
const dur=m=>{const y=Math.floor(m/12),k=m%12;return ((y?y+'y ':'')+(k||!y?k+'m':'')).trim()};
const mlabel=(sy,sm,i)=>new Date(sy,sm-1+i,1).toLocaleDateString('en',{month:'short',year:'numeric'});
const addM=(s,k)=>{const [y,m]=s.split('-').map(Number),d=new Date(y,m-1+k,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const tile=(k,v,s,c)=>`<div class="tile ${c||''}"><div class="k">${k}</div><div class="v">${v}</div>${s?`<div class="s">${s}</div>`:''}</div>`;

function sim(P,rate,n,mode,map){
  const r=rate/1200,pm=(b,k)=>r===0?b/k:b*r*Math.pow(1+r,k)/(Math.pow(1+r,k)-1);
  let emi=pm(P,n),bal=P,rows=[],ti=0,paid=0,tpre=0;const emi0=emi;
  for(let m=1;m<=n&&bal>0.005;m++){
    const open=bal,int=open*r;
    const pay=m===n?open+int:Math.min(emi,open+int);
    const prin=pay-int;
    bal=open-prin;
    const pp=Math.max(0,Math.min(map[m]||0,bal));
    bal-=pp;if(bal<0.005)bal=0;
    if(mode==='emi'&&pp>0&&bal>0&&m<n)emi=pm(bal,n-m);
    ti+=int;paid+=pay+pp;tpre+=pp;
    rows.push({m,int,prin,pay,pp,close:bal});
  }
  return {rows,emi0,emiEnd:emi,ti,paid,tpre,n:rows.length};
}

function renderPre(){
  $('pre').innerHTML=pre.map(p=>`<div class="prow" data-id="${p.id}"><label>Month<input type="month" data-k="ym" value="${p.ym}"></label><label>Amount<input type="number" inputmode="decimal" min="0" data-k="amt" value="${p.amt}"></label><button class="x" type="button" aria-label="Remove prepayment" data-del="${p.id}">✕</button></div>`).join('')||'<p class="muted">No prepayments yet. Add one to see the impact.</p>';
}

function update(){
  cur=$('cur').value;
  $('ten-range').max=$('unit').value==='y'?50:600;
  $('ten').max=$('unit').value==='y'?50:600;
  const P=+$('amt').value,rate=+$('rate').value,t=+$('ten').value,mode=$('mode').value;
  const n=Math.round($('unit').value==='y'?t*12:t);
  const e=!(P>0)?'Enter a loan amount greater than zero.':!(rate>=0&&rate<=100)?'Enter an interest rate between 0 and 100.':!(n>=1&&n<=600)?'Tenure must be between 1 month and 50 years.':!$('start').value?'Pick the first EMI month.':'';
  $('err').textContent=e;$('res').hidden=!!e;
  ['amt-range','rate-range','ten-range'].forEach((rid,i)=>{const source=['amt','rate','ten'][i];if($(rid))$(rid).value=$(source).value;});
  if(e)return;
  const [sy,sm]=$('start').value.split('-').map(Number);
  const map={};let bad=0,late=0;
  pre.forEach(p=>{const a=+p.amt;if(!(a>0)||!p.ym)return;const [y,m]=p.ym.split('-').map(Number),i=(y-sy)*12+(m-sm)+1;if(i<1||i>=n){bad++;return}map[i]=(map[i]||0)+a});
  const recurringAmount=Math.max(0,+$('recurring-amount').value||0);
  const recurringStart=Math.max(1,Math.floor(+$('recurring-start').value||1));
  const recurringStep=$('recurring-frequency').value==='y'?12:1;
  if(recurringAmount>0){for(let i=recurringStart;i<n;i+=recurringStep)map[i]=(map[i]||0)+recurringAmount;}
  const base=sim(P,rate,n,'tenure',{}),scen=sim(P,rate,n,mode,map);
  Object.keys(map).forEach(i=>{if(+i>scen.n)late++});
  $('warn').textContent=[bad?`${bad} prepayment${bad>1?'s fall':' falls'} outside the loan period and ${bad>1?'are':'is'} ignored.`:'',late?`${late} prepayment${late>1?'s come':' comes'} after the loan is already repaid.`:''].join(' ').trim();
  if(sel===null)sel=Math.min(60,n);
  sel=Math.min(sel,n);$('sl').max=n;$('sl').value=sel;
  D={P,n,sy,sm,base,scen};

  const saved=Math.max(0,base.ti-scen.ti),ms=base.n-scen.n,has=scen.tpre>0;
  $('banner').textContent=has?`Extra repayments of ${money(scen.tpre)} save ${money(saved)} in interest`+(ms>0?` and clear the loan ${dur(ms)} sooner.`:mode==='emi'?` and lower your EMI to ${money(scen.emiEnd)}.`:'.'):'Add a lump-sum or recurring extra payment to see how much interest you could save.';
  const emiSub=mode==='emi'&&has&&scen.emiEnd<scen.emi0-0.5?`${money(scen.emiEnd)} after prepayments`:'';
  $('tiles').innerHTML=tile('Monthly EMI',money(scen.emi0),emiSub)+tile('Total interest',money(scen.ti),has?`was ${money(base.ti)}`:'')+tile('Interest saved',money(saved),'','good')+tile('Total payment',money(scen.paid),has?`was ${money(base.paid)}`:'')+tile('Loan tenure',dur(scen.n),has?`was ${dur(base.n)}`:'')+tile('Debt-free by',mlabel(sy,sm,scen.n-1),'');

  const pp=P/scen.paid*100;
  $('bd').innerHTML=`<svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Principal ${pp.toFixed(0)} percent, interest ${(100-pp).toFixed(0)} percent"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--c2)" stroke-width="6"/><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--c1)" stroke-width="6" stroke-dasharray="${pp.toFixed(2)} ${(100-pp).toFixed(2)}" transform="rotate(-90 21 21)"/><text x="21" y="20" text-anchor="middle" class="dl">Total paid</text><text x="21" y="25.6" text-anchor="middle" class="dv">${compact(scen.paid)}</text></svg>
  <ul class="leg"><li><i style="background:var(--c1)"></i><div>Principal<b>${money(P)}</b></div><em>${pp.toFixed(1)}%</em></li><li><i style="background:var(--c2)"></i><div>Interest<b>${money(scen.ti)}</b></div><em>${(100-pp).toFixed(1)}%</em></li><li><i style="background:var(--muted)"></i><div>Total payment<b>${money(scen.paid)}</b></div></li>${has?`<li><div>${money(scen.tpre)} of the principal is repaid through prepayments.</div></li>`:''}</ul>`;

  drawChart();renderMarker();renderSched();
}

function drawChart(){
  const {P,n,base,scen}=D,W=640,H=290,L=60,R=12,T=12,B=28;
  const X=m=>L+(W-L-R)*m/n,Y=v=>T+(H-T-B)*(1-v/P);
  D.X=X;D.Y=Y;
  const path=S=>'M'+[0,...S.rows.map(r=>r.m)].map((m,i)=>(i?'L':'')+X(m).toFixed(1)+' '+Y(i?S.rows[i-1].close:P).toFixed(1)).join('');
  let g='';
  for(let i=0;i<=4;i++){const v=P*i/4,y=Y(v).toFixed(1);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" class="gl"/><text x="${L-6}" y="${(+y+3.5).toFixed(1)}" text-anchor="end" class="ax">${compact(v)}</text>`}
  const step=Math.max(1,Math.ceil(n/12/6));
  for(let k=0;k*12<=n;k+=step)g+=`<text x="${X(k*12).toFixed(1)}" y="${H-8}" text-anchor="middle" class="ax">${k}y</text>`;
  $('chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Outstanding balance over the loan term, with and without prepayments">${g}<path class="ar" d="${path(scen)}L${X(scen.n).toFixed(1)} ${Y(0).toFixed(1)}L${X(0).toFixed(1)} ${Y(0).toFixed(1)}Z"/><path class="ln0" d="${path(base)}"/><path class="ln1" d="${path(scen)}"/><line id="mk" class="mk" y1="${T}" y2="${H-B}"/><circle id="d0" r="4" fill="var(--muted)"/><circle id="d1" r="5" fill="var(--c1)"/></svg>`;
}

function renderMarker(){
  const {P,base,scen,sy,sm}=D,m=sel,b=S=>m===0?P:m>S.n?0:S.rows[m-1].close;
  const b1=b(scen),b0=b(base),x=D.X(m);
  ['x1','x2'].forEach(a=>$('mk').setAttribute(a,x));
  [['d0',b0],['d1',b1]].forEach(([id,v])=>{$(id).setAttribute('cx',x);$(id).setAttribute('cy',D.Y(v))});
  $('when').textContent=m===0?'At the start of the loan':`After EMI ${m} (${mlabel(sy,sm,m-1)}), ${dur(m)} into the loan`;
  $('bal').innerHTML=tile('Balance with prepayments',money(b1))+tile('Balance without prepayments',money(b0))+tile('Principal repaid',Math.round((P-b1)/P*100)+'%',`${money(P-b1)} of ${money(P)}`);
}

function schedData(){
  const {scen,sy,sm}=D;
  let data=[];
  if(view==='m')data=scen.rows.map(r=>({k:mlabel(sy,sm,r.m-1),pay:r.pay,pr:r.prin,i:r.int,pp:r.pp,c:r.close}));
  else{const g={};scen.rows.forEach(r=>{const y=new Date(sy,sm-1+r.m-1,1).getFullYear();let o=g[y];if(!o){o=g[y]={k:y,pay:0,pr:0,i:0,pp:0,c:0};data.push(o)}o.pay+=r.pay;o.pr+=r.prin;o.i+=r.int;o.pp+=r.pp;o.c=r.close})}
  return data;
}

function renderSched(){
  const {scen,sy,sm}=D,nf=new Intl.NumberFormat(LOC[cur],{maximumFractionDigits:0});
  $('unitnote').textContent='Amounts in '+money(0).replace(/[\d\s.,\u00a0]/g,'')+'. Rows with a prepayment are highlighted.';
  const data=schedData();
  const sum=f=>data.reduce((a,d)=>a+d[f],0),f=v=>nf.format(Math.round(v));
  $('sched').innerHTML=`<table><thead><tr><th>${view==='m'?'Month':'Year'}</th><th>EMI paid</th><th>Principal</th><th>Interest</th><th>Prepayment</th><th>Balance</th></tr></thead><tbody>${data.map(d=>`<tr${d.pp>0?' class="pp"':''}><td>${d.k}</td><td>${f(d.pay)}</td><td>${f(d.pr)}</td><td>${f(d.i)}</td><td>${d.pp>0?f(d.pp):'-'}</td><td>${f(d.c)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td>${f(sum('pay'))}</td><td>${f(sum('pr'))}</td><td>${f(sum('i'))}</td><td>${f(sum('pp'))}</td><td></td></tr></tfoot></table>`;
}

['amt','rate','ten','unit','start','cur','mode','recurring-amount','recurring-frequency','recurring-start'].forEach(id=>$(id).addEventListener('input',update));
$('sl').addEventListener('input',e=>{sel=+e.target.value;renderMarker()});
['pointerdown','pointermove'].forEach(ev=>$('chart').addEventListener(ev,e=>{
  const s=$('chart').querySelector('svg');if(!s||!D)return;
  const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*640;
  sel=Math.max(0,Math.min(D.n,Math.round((x-60)/(640-72)*D.n)));
  $('sl').value=sel;renderMarker();
}));
$('pre').addEventListener('input',e=>{const row=e.target.closest('.prow');if(!row)return;const p=pre.find(q=>q.id==row.dataset.id);p[e.target.dataset.k]=e.target.value;update()});
$('pre').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;pre=pre.filter(q=>q.id!=b.dataset.del);renderPre();update()});
$('add').addEventListener('click',()=>{
  const last=pre.length&&pre[pre.length-1].ym?pre[pre.length-1].ym:$('start').value;
  pre.push({id:uid++,ym:addM(last,12),amt:Math.max(10000,Math.round((+$('amt').value||0)/10/10000)*10000)});
  renderPre();update();
});
[['vm','m'],['vy','y']].forEach(([id,v])=>$(id).addEventListener('click',()=>{view=v;$('vm').setAttribute('aria-pressed',v==='m');$('vy').setAttribute('aria-pressed',v==='y');if(D)renderSched()}));


// Keep numeric fields and their companion sliders in sync.
[['amt','amt-range'],['rate','rate-range'],['ten','ten-range']].forEach(([field,range])=>{
  $(range).addEventListener('input',()=>{$(field).value=$(range).value;update();});
  $(field).addEventListener('input',()=>{if($(field).value!=='')$(range).value=$(field).value;});
});

// Shareable calculator state: all user-entered assumptions are encoded in the URL.
function makeShareUrl(){
  const q=new URLSearchParams();
  ['amt','rate','ten','unit','start','cur','mode','recurring-amount','recurring-frequency','recurring-start'].forEach(id=>q.set(id,$(id).value));
  q.set('pre',JSON.stringify(pre.map(({ym,amt})=>({ym,amt}))));
  const url=new URL(location.href);url.search=q.toString();return url.toString();
}
$('share').addEventListener('click',async()=>{
  const button=$('share'),original=button.textContent;
  try{await navigator.clipboard.writeText(makeShareUrl());button.textContent='Link copied';}
  catch(e){button.textContent='Copy unavailable';}
  setTimeout(()=>button.textContent=original,1800);
});

// CSV export uses the same monthly/yearly view currently selected on screen.
$('csv').addEventListener('click',()=>{
  if(!D)return;
  const rows=[['Period','EMI paid','Principal','Interest','Extra payments','Closing balance'],...schedData().map(d=>[d.k,d.pay.toFixed(2),d.pr.toFixed(2),d.i.toFixed(2),d.pp.toFixed(2),d.c.toFixed(2)])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='emi-amortization-schedule.csv';a.click();URL.revokeObjectURL(url);
});

// Manual theme preference; the stylesheet already defines both data-theme palettes.
const themeButton=$('theme-toggle');
function setTheme(theme){document.documentElement.dataset.theme=theme;themeButton.textContent=theme==='dark'?'☀':'☾';themeButton.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');}
const storedTheme=localStorage.getItem('emiwise-theme');
setTheme(storedTheme|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
themeButton.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(next);localStorage.setItem('emiwise-theme',next);});
$('year').textContent=new Date().getFullYear();

const now=new Date();
const defaultStart=now.getMonth()===11?(now.getFullYear()+1)+'-01':now.getFullYear()+'-'+String(now.getMonth()+2).padStart(2,'0');
$('start').value=defaultStart;

// Restore shared settings after defaults are set, so URL values take precedence.
const sharedQuery=new URLSearchParams(location.search);
['amt','rate','ten','unit','start','cur','mode','recurring-amount','recurring-frequency','recurring-start'].forEach(id=>{if(sharedQuery.has(id)&&$(id))$(id).value=sharedQuery.get(id);});
if(sharedQuery.has('pre')){
  try{
    const parsed=JSON.parse(sharedQuery.get('pre'));
    if(Array.isArray(parsed))pre=parsed.filter(p=>p&&p.ym&&Number(p.amt)>0).map(p=>({id:uid++,ym:String(p.ym),amt:Number(p.amt)}));
  }catch(e){console.warn('Ignoring invalid shared prepayment data');}
}else{
  pre=[{id:uid++,ym:addM($('start').value,12),amt:500000}];
}
renderPre();update();

const loadJs=src=>new Promise((ok,no)=>{const t=document.createElement('script');t.src=src;t.onload=ok;t.onerror=()=>no(new Error('Could not load '+src));document.head.appendChild(t)});
let pdfReady=null;
$('pdf').addEventListener('click',async()=>{
  const b=$('pdf'),label=b.textContent;
  if(!D)return;
  b.disabled=true;b.textContent='Preparing PDF...';
  try{
    pdfReady=pdfReady||(async()=>{for(const f of ['vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js','pdf.js'])await loadJs(f)})();
    await pdfReady;
    buildPdf({cur,loc:LOC[cur],P:D.P,rate:+$('rate').value,n:D.n,mode:$('mode').value,sy:D.sy,sm:D.sm,base:D.base,scen:D.scen,view,data:schedData()}).save('emi-calculator-report.pdf');
    b.textContent=label;
  }catch(e){console.error(e);pdfReady=null;b.textContent='Could not create PDF';setTimeout(()=>{b.textContent=label},2500)}
  b.disabled=false;
});
