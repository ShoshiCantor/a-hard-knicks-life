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
 const api={config,calculate};if(typeof module!=='undefined'){module.exports=api;return;}scope.MSG_INCOME=api;
 const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}),num=v=>v.toLocaleString('en-US',{maximumFractionDigits:1,minimumFractionDigits:1});
 let marks=[],rowData;
 const adapter={prepare(row,slots){
  rowData=calculate(row.ticketPrice,1,row.annualHouseholdIncome||config.annualIncome);
  slots.copy.innerHTML='<div class="story-kicker">ILLUSTRATIVE PRICE FOR DEVELOPMENT PREVIEW</div><h2 class="story-question income-question">What does this ticket cost a typical New York household?</h2><div class="income-benchmark"></div><div class="income-visual"><div class="income-months"></div><div class="income-year"><i></i></div><div class="income-annual"></div><div class="income-running"></div><div class="income-key"></div></div>';
  slots.copy.querySelector('.story-kicker').textContent=row.illustrative?'ILLUSTRATIVE PRICE FOR DEVELOPMENT PREVIEW':'IT’S A HARD KNICKS LIFE!';
  slots.takeaway.innerHTML='<div class="takeaway-hours income-percent"></div><div class="takeaway-days"></div><div class="takeaway-category income-category"></div>';
  slots.footer.textContent=(config.provisional?'Provisional ':'')+config.referenceYear+' benchmark: '+config.source+'. Household income, not individual earnings. Gross income before taxes, housing, food, transportation and other living expenses.';
  slots.footer.textContent='Provisional NYC median household income of $83,778 a year, gross income before taxes and living expenses, compared with asking prices observed over the full collection period';
  const box=slots.copy.querySelector('.income-months');marks=rowData.consumed.map(()=>{const mark=document.createElement('div');mark.className='income-month';mark.innerHTML='<i></i><b></b>';box.append(mark);return mark;});
  // Illustrative prices never claim to be observed tickets.
  if(row.illustrative){document.getElementById('ticketPriceType').textContent='TEST PRICE';document.getElementById('ticketCategory').textContent='Illustrative ticket price, not an observed listing';}
 },render(row,s,slots){
  const ease=scope.MSG_NARRATIVE.ease,intro=s.index===3,final=s.index>=5;
  const p=s.index<4?0:s.index===4?ease(Math.max(0,(s.progress-.12)/.88)):1;
  const a=calculate(row.ticketPrice,p,rowData.annual),q=sel=>slots.copy.querySelector(sel);
  slots.copy.style.opacity=s.index>=3&&!final?1:0;slots.takeaway.style.opacity=final?(s.index===5?ease(s.progress*3):1-s.exit):0;slots.footer.style.opacity=s.index>=3?1-s.exit:0;
  q('.income-question').style.display=intro&&s.progress<.42?'block':'none';
  const annualIntro=a.multiYear||intro&&s.progress<.65;
  q('.income-benchmark').innerHTML='<strong>'+money(annualIntro?a.annual:a.monthly)+'</strong><span>'+ (annualIntro?'Annual '+config.incomeLabel:'One month of gross household income')+'</span>';
  q('.income-visual').style.opacity=intro?ease((s.progress-.65)/.25):1;
  marks.forEach((mark,i)=>{const v=a.consumed[i];mark.style.display=i>0&&s.index<4?'none':'block';mark.querySelector('i').style.transform='scaleX('+(1-v)+')';const piece=mark.querySelector('b');piece.style.width=(v*100)+'%';piece.style.transform='translate('+(-p*35)+'vw,'+(-p*6)+'vh)';piece.style.opacity=1-p;});
  q('.income-key').textContent='Blue shows gross income remaining and orange shows the ticket cost, with each strip equal to '+a.unitsPerMark+(a.multiYear?' year':' month')+(a.unitsPerMark>1?'s':'')+' of income';
  q('.income-running').innerHTML='<strong>'+money(a.spent)+'</strong> toward one ticket<br><span>'+(a.months<=1?money(a.remaining)+' gross monthly income remaining':num(a.spent/a.unitIncome)+(a.multiYear?' years consumed':' months consumed'))+'</span><br>'+num(a.spent/a.unitIncome*100)+'% of one '+(a.multiYear?'year':'month')+' consumed';
  q('.income-year').style.display=a.annualMode&&!a.multiYear&&s.index>=4?'block':'none';q('.income-year i').style.transform='scaleX('+Math.min(1,a.spent/a.annual)+')';
  q('.income-annual').textContent=a.annualMode&&!a.multiYear?num(a.spent/a.annual*100)+'% of annual household income':'';
  slots.takeaway.querySelector('.income-percent').innerHTML=num(a.annualMode?a.annualPercent:a.monthlyPercent)+'%<small>of '+(a.annualMode?"one year’s":"one month’s")+' median NYC household income</small>';
  slots.takeaway.querySelector('.takeaway-days').textContent=a.multiYear?(a.years>=3.9&&a.years<4?'Nearly four years of household income':a.years.toFixed(2)+' years of household income')+' for one ticket to one game':'All for one ticket to one game';
  const basis=row.illustrative?'an illustrative '+money(row.ticketPrice)+' ticket':row.priceType==='low'?'the lowest observed asking price':row.priceType==='high'?'the highest observed premium asking price':'a representative section median';slots.takeaway.querySelector('.income-category').textContent=a.months>1?num(a.months)+' months of gross household income at '+basis:basis.charAt(0).toUpperCase()+basis.slice(1);
 },reset(){marks=[];}};
 scope.MSG_COMPARISON_ADAPTERS={...(scope.MSG_COMPARISON_ADAPTERS||{}),median_income:adapter};
})(typeof window!=='undefined'?window:globalThis);
