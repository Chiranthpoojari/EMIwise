/* Builds the PDF report. Loaded on demand together with jsPDF and jspdf-autotable (see vendor/). */
function buildPdf(o){
  const jspdf=window.jspdf,{jsPDF}=jspdf;
  if(!jsPDF.API.autoTable&&jspdf.applyPlugin)jspdf.applyPlugin(jsPDF);
  const doc=new jsPDF({unit:'mm',format:'a4'});
  const {cur,loc,P,rate,n,mode,sy,sm,base,scen,view,data}=o;
  const nf=new Intl.NumberFormat(loc,{maximumFractionDigits:0}),cf=new Intl.NumberFormat(loc,{notation:'compact',maximumFractionDigits:1});
  const f=v=>nf.format(Math.round(v)),m=v=>cur+' '+f(v);
  const dur=k=>{const a=Math.floor(k/12),b=k%12;return((a?a+'y ':'')+(b||!a?b+'m':'')).trim()};
  const ml=i=>new Date(sy,sm-1+i,1).toLocaleDateString('en',{month:'short',year:'numeric'});
  const teal=[11,110,102],amber=[217,130,43],amberText=[176,96,14],grey=[91,104,102],ink=[20,32,31];
  const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=14;
  const has=scen.tpre>0,saved=Math.max(0,base.ti-scen.ti),pp=scen.rows.filter(r=>r.pp>0);
  let y=18;
  const at=t=>{t.margin={left:M,right:M,top:16,bottom:16};t.startY=y;if(typeof doc.autoTable==='function')doc.autoTable(t);else jspdf.autoTable(doc,t);y=(doc.lastAutoTable?doc.lastAutoTable.finalY:y+20)+8};
  const sec=(t,need)=>{if(y+need>H-18){doc.addPage();y=18}doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(...ink);doc.text(t,M,y);y+=3};
  const ra=(from,extra)=>h=>{h.cell.styles.halign=h.column.index>=from?'right':'left';if(extra)extra(h)};

  doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(...ink);doc.text('EMI Calculator Report',M,y);
  y+=6;doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...grey);
  doc.text('Generated on '+new Date().toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})+'. All amounts in '+cur+'.',M,y);
  y+=10;

  sec('Loan details',40);
  at({theme:'plain',styles:{fontSize:10,cellPadding:1.5,textColor:ink},columnStyles:{0:{textColor:grey,cellWidth:55}},body:[
    ['Loan amount',m(P)],['Interest rate',rate+'% per year'],['Tenure',dur(n)+' ('+n+' months)'],['First EMI month',ml(0)],
    ['After a prepayment',mode==='emi'?'Reduce EMI, keep tenure':'Reduce tenure, keep EMI']]});

  if(has){
    sec('Prepayments',30);
    at({head:[['Month','Prepayment']],body:pp.map(r=>[ml(r.m-1),m(r.pp)]).concat([['Total prepaid',m(scen.tpre)]]),headStyles:{fillColor:teal},styles:{fontSize:10},tableWidth:100,
      didParseCell:ra(1,h=>{if(h.section==='body'&&h.row.index===pp.length)h.cell.styles.fontStyle='bold'})});
  }

  sec('Summary',60);
  const emiNow=mode==='emi'&&has&&scen.emiEnd<scen.emi0-0.5?`${m(scen.emi0)} (then ${m(scen.emiEnd)})`:m(scen.emi0);
  at({head:[['','Without prepayment','With prepayment']],body:[
    ['Monthly EMI',m(base.emi0),emiNow],['Total interest',m(base.ti),m(scen.ti)],['Total payment',m(base.paid),m(scen.paid)],
    ['Loan tenure',dur(base.n),dur(scen.n)],['Debt-free by',ml(base.n-1),ml(scen.n-1)],['Interest saved','-',m(saved)]],
    headStyles:{fillColor:teal},styles:{fontSize:10},columnStyles:{0:{fontStyle:'bold'}},didParseCell:ra(1)});

  sec('Payment breakdown',32);
  const bw=W-2*M,pw=bw*P/scen.paid;
  doc.setFillColor(...teal);doc.rect(M,y,pw,6,'F');doc.setFillColor(...amber);doc.rect(M+pw,y,bw-pw,6,'F');
  y+=12;doc.setFont('helvetica','normal');doc.setFontSize(10);
  doc.setTextColor(...teal);doc.text(`Principal: ${m(P)} (${(P/scen.paid*100).toFixed(1)}%)`,M,y);
  doc.setTextColor(...amberText);doc.text(`Interest: ${m(scen.ti)} (${(scen.ti/scen.paid*100).toFixed(1)}%)`,M+bw/2,y);
  y+=6;doc.setTextColor(...grey);doc.text('Total payment: '+m(scen.paid)+(has?`, including ${m(scen.tpre)} of prepayments`:''),M,y);
  y+=12;

  sec('Outstanding balance',82);
  const x0=M+16,x1=W-M,cy=y+2,ch=55,X=k=>x0+(x1-x0)*k/n,Y=v=>cy+ch*(1-v/P);
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...grey);doc.setDrawColor(223,229,228);doc.setLineWidth(.2);
  for(let i=0;i<=4;i++){const v=P*i/4;doc.line(x0,Y(v),x1,Y(v));doc.text(cf.format(v),x0-2,Y(v)+1,{align:'right'})}
  const step=Math.max(1,Math.ceil(n/12/8));
  for(let k=0;k*12<=n;k+=step)doc.text(k+'y',X(k*12),cy+ch+5,{align:'center'});
  const line=(S,col,dash)=>{doc.setDrawColor(...col);doc.setLineWidth(.6);doc.setLineDashPattern(dash,0);let px=X(0),py=Y(P);
    const segs=S.rows.map(r=>{const qx=X(r.m),qy=Y(r.close),d=[qx-px,qy-py];px=qx;py=qy;return d});
    doc.lines(segs,X(0),Y(P),[1,1],'S',false);doc.setLineDashPattern([],0)};
  line(base,grey,[1.5,1.2]);line(scen,teal,[]);
  y=cy+ch+11;doc.setFontSize(9);doc.setTextColor(...teal);doc.text('With prepayments (solid line)',M,y);
  doc.setTextColor(...grey);doc.text('Without prepayments (dashed line)',M+60,y);
  y+=10;

  sec('Amortization schedule ('+(view==='m'?'monthly':'yearly')+')',30);
  const sum=k=>data.reduce((a,d)=>a+d[k],0);
  at({head:[[view==='m'?'Month':'Year','EMI paid','Principal','Interest','Prepayment','Balance']],
    body:data.map(d=>[d.k,f(d.pay),f(d.pr),f(d.i),d.pp>0?f(d.pp):'-',f(d.c)]),
    foot:[['Total',f(sum('pay')),f(sum('pr')),f(sum('i')),f(sum('pp')),'']],showFoot:'lastPage',
    headStyles:{fillColor:teal},footStyles:{fillColor:[244,246,247],textColor:ink},styles:{fontSize:8.5,cellPadding:1.6},
    didParseCell:ra(1,h=>{if(h.section==='body'&&data[h.row.index].pp>0)h.cell.styles.fillColor=[228,242,240]})});

  const N=doc.internal.getNumberOfPages();
  for(let i=1;i<=N;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...grey);
    doc.text("Estimates assume a fixed rate and monthly reducing-balance interest. Your lender's figures may differ.",M,H-8);
    doc.text(`Page ${i} of ${N}`,W-M,H-8,{align:'right'})}
  return doc;
}
