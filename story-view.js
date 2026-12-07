'use strict';
window.MSG_STORY_VIEW=function(){
 const N=window.MSG_NARRATIVE,$=id=>document.getElementById(id),money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}),one=new Intl.NumberFormat('en-US',{maximumFractionDigits:1,minimumFractionDigits:1}),date=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
 const root=document.createElement('section');root.id='story';root.hidden=true;root.setAttribute('aria-label','Ticket affordability story');
 root.innerHTML=`<article class="admission-ticket" id="admissionTicket"><div class="ticket-paper"><div class="ticket-head">MADISON SQUARE GARDEN</div><div class="ticket-main"><div class="ticket-secondary"><h2 class="ticket-matchup" id="ticketMatchup"></h2><div class="ticket-date" id="ticketDate"></div></div><div class="ticket-section"><span id="ticketSection"></span><span id="ticketPriceType"></span></div><div class="ticket-price" id="ticketPrice"></div><p class="ticket-category" id="ticketCategory"></p></div><div class="ticket-stub ticket-secondary"><span>ADMIT ONE</span><span class="ticket-barcode" aria-hidden="true"></span></div></div></article>
 <div class="story-copy" id="storyCopy"><div class="story-kicker">IT’S A HARD KNICKS LIFE!</div><h2 class="story-question" id="storyQuestion">How long would you have to work to afford this ticket?</h2><div class="wage-benchmark" id="wageBenchmark">NYC MINIMUM WAGE: $17/HOUR</div><div id="laborVisual"><div class="labor-lead"><span class="earnings" id="earnings"></span><span class="earnings-label">earned toward this ticket</span></div><div class="work-grid" id="workGrid"></div><div class="work-key" id="workKey"></div><div class="labor-progress" role="progressbar" aria-label="Earnings toward the ticket" aria-valuemin="0" aria-valuemax="100" id="laborProgress"><div id="laborProgressFill"></div></div><div class="labor-running" id="laborRunning"></div></div></div>
 <div class="takeaway" id="takeaway"><div class="takeaway-hours"><span id="takeawayHours"></span><small>HOURS OF WORK</small></div><div class="takeaway-days" id="takeawayDays"></div><div class="takeaway-category" id="takeawayCategory"></div></div>
 <footer class="story-footer" id="storyFooter"></footer>`;
 document.body.append(root);
 const callout=document.createElement('div');callout.id='sectionCallout';callout.hidden=true;document.body.append(callout);
 let row=null,blocks=[],activeAdapter=null;
 const slots={copy:$('storyCopy'),takeaway:$('takeaway'),footer:$('storyFooter')};
 const templates={copy:slots.copy.innerHTML,takeaway:slots.takeaway.innerHTML,footer:slots.footer.innerHTML};
 function prepare(next,adapter){if(row===next&&adapter===activeAdapter)return;
  if(activeAdapter&&activeAdapter.reset)activeAdapter.reset();
  if(adapter!==activeAdapter)for(const key of Object.keys(slots))slots[key].innerHTML=templates[key];
  activeAdapter=adapter;row=next;
  {const m=$('ticketMatchup'),o=document.createElement('span');o.textContent=next.opponent;o.style.color=window.MSG_TEAM_COLORS.colorFor(next.opponent);m.replaceChildren(o,' @ New York Knicks');}$('ticketDate').textContent=date.format(new Date(next.eventDate+'T12:00:00Z'));
  $('ticketSection').textContent='SECTION '+next.section;$('ticketPriceType').textContent='';$('ticketPrice').textContent=money.format(next.ticketPrice);$('ticketCategory').textContent='Single ticket price for this section';
  callout.textContent='SECTION '+next.section;
  
  if(adapter){adapter.prepare(next,slots);return;}
  const l=N.laborAt(next,1);$('takeawayHours').textContent=l.years>=1?l.years.toFixed(2):one.format(l.totalHours);
  $('takeawayHours').nextElementSibling.textContent=l.years>=1?'YEARS OF FULL-TIME WORK':'HOURS OF WORK';
  $('takeawayDays').textContent=l.years>=1?'Working 40 hours a week for 52 weeks a year to afford one ticket':(l.totalHours>80?one.format(l.weeks)+' workweeks at minimum wage for one ticket':one.format(l.days)+' workdays at minimum wage for one ticket');
  $('takeawayCategory').textContent='';
  // One block is always one 8-hour workday; the grid is sized so every block fits in the window.
  const days=l.totalHours/8,count=Math.max(1,Math.ceil(days-1e-9)),W=Math.min(.43*innerWidth,count>30?850:580),H=.3*innerHeight,cols=Math.max(5,Math.ceil(Math.sqrt(count*.625*W/H))),gap=count>30?3:8,cell=(W-gap*(cols-1))/cols,grid=$('workGrid');
  grid.replaceChildren();grid.style.setProperty('--cols',cols);grid.style.setProperty('--gap',gap+'px');grid.style.maxWidth=W+'px';grid.style.setProperty('--bh',Math.max(6,Math.min(cell*.62,innerHeight*.037))+'px');
  blocks=Array.from({length:count},(_,i)=>{const b=document.createElement('div');b.className='work-block';b.style.setProperty('--capacity',Math.max(0,Math.min(1,days-i)));grid.append(b);return b;});
  $('workKey').textContent='1 block = one 8-hour workday';
  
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
  blocks.forEach((b,i)=>b.style.setProperty('--filled',Math.max(0,Math.min(1,l.hours/8-i))));$('laborProgressFill').style.transform=`scaleX(${l.progress})`;$('laborProgress').setAttribute('aria-valuenow',(l.progress*100).toFixed(1));
  root.dataset.phase=s.phase;
 }
 return {render,reset};
};
