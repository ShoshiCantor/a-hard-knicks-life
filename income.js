"use strict";
(function(scope){
 const config={annualIncome:83778,referenceYear:2025,source:'U.S. Census Bureau, American Community Survey',incomeLabel:'NYC median household income',provisional:true,annualThresholdMonths:3,durations:[6,3,5,8,10,8,3],...(scope.MSG_INCOME_CONFIG||{})};
 function calculate(price,progress=1,annual=config.annualIncome){
  if(!Number.isFinite(price)||price<=0||!Number.isFinite(annual)||annual<=0)throw Error('Income and ticket price must be positive');
  const monthly=annual/12,p=Math.max(0,Math.min(1,progress)),spent=price*p,months=price/monthly,annualMode=months>=config.annualThresholdMonths;
  const years=price/annual,multiYear=years>1,unitIncome=multiYear?annual:monthly,units=price/unitIncome;
  const unitsPerMark=Math.max(1,Math.ceil(Math.max(1,units)/12)),count=Math.ceil(Math.max(1,units)/unitsPerMark);
  return {annual,monthly,years,multiYear,unitIncome,spent,remaining:Math.max(0,monthly-spent),months,monthlyPercent:months*100,annualPercent:price/annual*100,annualMode,unitsPerMark,consumed:Array.from({length:count},(_,i)=>Math.max(0,Math.min(1,(spent/unitIncome-i*unitsPerMark)/unitsPerMark)))};
 }
 // One stack is $1,000, so seven blue stacks (about $7,000) stand for one month of income ($6,981.50).
 // Beyond 400 stacks each stack grows so the grid always fits; columns are sized to the window.
 function stacks(price,monthly,boxW=800,boxH=480){
  const base=1000,k=Math.max(1,Math.ceil(price/base/400)),value=base*k,blue=Math.max(1,Math.round(7/k)),total=Math.max(blue,Math.ceil(price/value-1e-9));
  const fills=Array.from({length:total},(_,i)=>Math.max(0,Math.min(1,price/value-i)));
  return {value,blue,total,fills,cols:Math.max(7,Math.ceil(Math.sqrt(total*.7*boxW/boxH)))};
 }
 const api={config,calculate,stacks};if(typeof module!=='undefined'){module.exports=api;return;}scope.MSG_INCOME=api;
 const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}),num=v=>v.toLocaleString('en-US',{maximumFractionDigits:1,minimumFractionDigits:1});
 const symbol='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="incomeStack" viewBox="0 0 100 70"><path d="M6 30h88v30a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="currentColor"/><path d="M6 42h88M6 53h88" stroke="#fff" stroke-width="2.5" opacity=".7"/><rect x="2" y="6" width="96" height="30" rx="4" fill="currentColor" stroke="#fff" stroke-width="2.5"/><circle cx="50" cy="21" r="8" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M14 14v14M86 14v14" stroke="#fff" stroke-width="2.5"/></symbol></svg>';
 let rowData,model;
 const adapter={prepare(row,slots){
  rowData=calculate(row.ticketPrice,1,row.annualHouseholdIncome||config.annualIncome);
  model=stacks(row.ticketPrice,rowData.monthly,Math.min(.43*innerWidth,850),.46*innerHeight);
  const value=Math.round(model.value/100)*100,within=row.ticketPrice<=model.blue*model.value;
  slots.copy.innerHTML=symbol+'<div class="story-kicker"></div><div class="income-intro"><h2 class="story-question income-question">How big of a financial burden is buying a single ticket?</h2><div class="wage-benchmark"></div></div><div class="income-visual"><div class="income-stacks" role="img"></div><div class="income-legend"><span><i class="sw blue"></i>'+(model.blue===7?'7 stacks = one month of median household income':'One month of median household income')+'</span><span class="legend-extra"><i class="sw orange"></i></span><span>1 stack ≈ '+money(value).replace('.00','')+'</span></div></div>';
  slots.copy.querySelector('.story-kicker').textContent=row.illustrative?'ILLUSTRATIVE PRICE FOR DEVELOPMENT PREVIEW':'IT’S A HARD KNICKS LIFE!';
  slots.copy.querySelector('.wage-benchmark').textContent='NYC MEDIAN HOUSEHOLD INCOME: '+money(rowData.annual).replace('.00','')+'/YEAR';
  const grid=slots.copy.querySelector('.income-stacks');grid.style.setProperty('--cols',model.cols);
  grid.setAttribute('aria-label',money(row.ticketPrice)+' shown as '+num(row.ticketPrice/model.value)+' stacks of about '+money(value).replace('.00',''));
  model.fills.forEach((f,i)=>{const cell=document.createElement('div');cell.className='income-stack';const color=within||i>=model.blue?'orange':'blue';
   cell.innerHTML='<svg class="stk-ghost'+(within?' blue':'')+'"><use href="#incomeStack"/></svg>'+(f>0?'<svg class="stk-fill '+color+'" style="--f:'+f+'"><use href="#incomeStack"/></svg>':'');grid.append(cell);});
  slots.copy.querySelector('.legend-extra').append(within?'Spent on this ticket':'Beyond one month');
  slots.takeaway.innerHTML='<div class="takeaway-hours income-percent"></div><div class="takeaway-days"></div>';
  slots.footer.textContent='';
  // Illustrative prices never claim to be observed tickets.
  if(row.illustrative){document.getElementById('ticketPriceType').textContent='TEST PRICE';document.getElementById('ticketCategory').textContent='Illustrative ticket price, not an observed listing';}
 },render(row,s,slots){
  // Static picture: only fades between steps. Question, then stacks, then the percentage takeaway.
  const ease=scope.MSG_NARRATIVE.ease,final=s.index>=5,a=calculate(row.ticketPrice,1,rowData.annual),q=sel=>slots.copy.querySelector(sel);
  slots.copy.style.opacity=s.index>=3&&!final?1:0;slots.takeaway.style.opacity=final?(s.index===5?ease(Math.min(1,s.progress*3)):1-s.exit):0;slots.footer.style.opacity=0;
  q('.income-intro').style.display=s.index===3?'block':'none';q('.income-intro').style.opacity=ease(Math.min(1,s.progress*3));
  q('.income-visual').style.display=s.index>=4?'block':'none';q('.income-visual').style.opacity=s.index===4?ease(Math.min(1,s.progress*4)):1;
  slots.takeaway.querySelector('.income-percent').innerHTML=num(a.annualMode?a.annualPercent:a.monthlyPercent)+'%<small>of '+(a.annualMode?"one year’s":"one month’s")+' median NYC household income</small>';
  slots.takeaway.querySelector('.takeaway-days').textContent=a.multiYear?(a.years>=3.9&&a.years<4?'Nearly four years':a.years.toFixed(2)+' years')+' of household income for one ticket':a.months>1?num(a.months)+' months of household income for one ticket':'For one ticket to one game';
 },reset(){model=null;}};
 scope.MSG_COMPARISON_ADAPTERS={...(scope.MSG_COMPARISON_ADAPTERS||{}),median_income:adapter};
})(typeof window!=='undefined'?window:globalThis);
