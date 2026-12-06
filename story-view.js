'use strict';
window.MSG_STORY_VIEW=function(){
 const N=window.MSG_NARRATIVE,$=id=>document.getElementById(id),money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}),one=new Intl.NumberFormat('en-US',{maximumFractionDigits:1,minimumFractionDigits:1}),date=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
 const root=document.createElement('section');root.id='story';root.hidden=true;root.setAttribute('aria-label','Ticket affordability story');
 root.innerHTML=`<article class="admission-ticket" id="admissionTicket"><div class="ticket-paper"><div class="ticket-head">MADISON SQUARE GARDEN</div><div class="ticket-main"><div class="ticket-secondary"><h2 class="ticket-matchup" id="ticketMatchup"></h2><div class="ticket-date" id="ticketDate"></div></div><div class="ticket-section"><span id="ticketSection"></span><span id="ticketPriceType"></span></div><div class="ticket-price" id="ticketPrice"></div><p class="ticket-category" id="ticketCategory"></p></div><div class="ticket-stub ticket-secondary"><span>ADMIT ONE</span><span class="ticket-barcode" aria-hidden="true"></span></div></div></article>
 <div class="story-copy" id="storyCopy"><div class="story-kicker">IT’S A HARD KNICKS LIFE!</div><h2 class="story-question" id="storyQuestion">How long would you have to work to afford this ticket?</h2><div class="wage-benchmark" id="wageBenchmark">NYC MINIMUM WAGE: $17/HOUR</div><div id="laborVisual"><div class="labor-lead"><span class="earnings" id="earnings"></span><span class="earnings-label">earned toward this ticket</span></div><div class="work-grid" id="workGrid"></div><div class="work-key" id="workKey"></div><div class="labor-progress" role="progressbar" aria-label="Earnings toward the ticket" aria-valuemin="0" aria-valuemax="100" id="laborProgress"><div id="laborProgressFill"></div></div><div class="labor-running" id="laborRunning"></div></div></div>
 <div class="takeaway" id="takeaway"><div class="takeaway-hours"><span id="takeawayHours"></span><small>HOURS OF WORK</small></div><div class="takeaway-days" id="takeawayDays"></div><div class="takeaway-category" id="takeawayCategory"></div></div>
 <footer class="story-footer" id="storyFooter">Based on NYC minimum wage of $17/hour. Before taxes and living expenses.</footer>`;
 document.body.append(root);
 const callout=document.createElement('div');callout.id='sectionCallout';callout.hidden=true;document.body.append(callout);
 let row=null,blocks=[],activeAdapter=null;
 const slots={copy:$('storyCopy'),takeaway:$('takeaway'),footer:$('storyFooter')};
 const templates={copy:slots.copy.innerHTML,takeaway:slots.takeaway.innerHTML,footer:slots.footer.innerHTML};
 function prepare(next,adapter){if(row===next&&adapter===activeAdapter)return;
  if(activeAdapter&&activeAdapter.reset)activeAdapter.reset();
  if(adapter!==activeAdapter)for(const key of Object.keys(slots))slots[key].innerHTML=templates[key];
  activeAdapter=adapter;row=next;
  $('ticketMatchup').textContent=next.opponent+' @ New York Knicks';$('ticketDate').textContent=date.format(new Date(next.eventDate+'T12:00:00Z'));
  $('ticketSection').textContent='SECTION '+next.section;$('ticketPriceType').textContent=next.priceType.toUpperCase();$('ticketPrice').textContent=money.format(next.ticketPrice);$('ticketCategory').textContent=N.categories[next.priceType];
  callout.textContent='SECTION '+next.section;
  if(!next.anchor)$('ticketCategory').textContent+=' · Section location unavailable';
  if(adapter){adapter.prepare(next,slots);return;}
  const l=N.laborAt(next,1);$('takeawayHours').textContent=l.years>=1?l.years.toFixed(2):one.format(l.totalHours);
  $('takeawayHours').nextElementSibling.textContent=l.years>=1?'YEARS OF FULL-TIME WORK':'HOURS OF WORK';
  $('takeawayDays').textContent=l.years>=1?'40 hours a week. 52 weeks a year. One ticket.':(l.totalHours>80?one.format(l.weeks)+' workweeks. One ticket.':one.format(l.days)+' workdays. One ticket.');
  $('takeawayCategory').textContent=N.categories[next.priceType]+'.';
  $('workGrid').replaceChildren();blocks=l.fills.map((_,i)=>{const b=document.createElement('div');b.className='work-block';b.style.setProperty('--capacity',l.capacities[i]);$('workGrid').append(b);return b;});
  const hours=l.blockHours;$('workKey').textContent='Each block = '+l.unitsPerBlock+' '+l.unit+(l.unitsPerBlock>1?'s':'')+' · '+money.format(hours*next.hourlyWage)+(hours===8?' / 8 hours':hours===40?' / 40 hours':' / '+hours+' hours');
  
 }
 function reset(){if(activeAdapter&&activeAdapter.reset)activeAdapter.reset();row=null;root.hidden=true;callout.hidden=true;document.body.classList.remove('story-active');document.body.style.setProperty('--arena-ui',1);}
 function render(next,s,origin,adapter=null){
  if(!next||!s){if(row)reset();return;}
  prepare(next,adapter);root.hidden=false;document.body.classList.add('story-active');
  const p=s.ticket;root.style.setProperty('--story-presence',p);document.body.style.setProperty('--arena-ui',1-Math.max(s.focus*.85,p));
  root.style.setProperty('--ticket-detail',s.index>=3?.43:1);
  callout.hidden=!next.anchor||!(s.index===1||s.index===2&&s.progress<.35);callout.style.left=origin.x+'px';callout.style.top=origin.y+'px';callout.style.opacity=s.focus;
  // Read the untransformed CSS box: a transformed rect cannot serve as an origin.
  const ticket=$('admissionTicket'),cx=ticket.offsetLeft+ticket.offsetWidth/2,cy=ticket.offsetTop+ticket.offsetHeight/2;
  ticket.style.transform=`translate(${(origin.x-cx)*(1-p)}px,${(origin.y-cy)*(1-p)}px) scale(${.045+.955*p}) rotate(${(1-p)*-9}deg)`;
  ticket.style.opacity=p;
  if(adapter){adapter.render(next,s,slots);root.dataset.phase=s.phase;return;}
  const comparing=s.index>=3,final=s.index>=5;
  $('storyCopy').style.opacity=comparing&&!final?(s.index===3?N.ease(s.progress):1):0;
  $('storyQuestion').style.display=s.index===4?'none':'block';
  $('laborVisual').style.opacity=s.index===4?1:0;
  $('takeaway').style.opacity=final?(s.index===5?N.ease(Math.min(1,s.progress*3)):1-s.exit):0;
  $('storyFooter').style.opacity=comparing?1-s.exit:0;
  const l=N.laborAt(next,s.labor);$('earnings').textContent=money.format(l.earned);const large=l.years>=1?(l.hours/2080).toFixed(2)+' years of full-time work':l.weeks>2?one.format(l.hours/40)+' workweeks':null,scaleBlend=large?N.ease((s.labor-.12)/.16):0; $('laborRunning').innerHTML='<span style="opacity:'+(1-scaleBlend)+'">'+one.format(l.hours)+' hours worked</span><span style="opacity:'+scaleBlend+'">'+(large||'')+'</span>';
  blocks.forEach((b,i)=>b.style.setProperty('--filled',l.fills[i]));$('laborProgressFill').style.transform=`scaleX(${l.progress})`;$('laborProgress').setAttribute('aria-valuenow',(l.progress*100).toFixed(1));
  root.dataset.phase=s.phase;
 }
 return {render,reset};
};
