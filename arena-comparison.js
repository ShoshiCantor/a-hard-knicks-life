"use strict";
(function(scope){
 // Team primaries are approximate brand colors chosen to stay distinct from Knicks blue.
 const teams={
  'Orlando Magic':{awayDates:['2027-03-28', '2027-03-30'],city:'Orlando',arena:'Kia Center',primary:'#111111'},
  'Chicago Bulls':{awayDates:['2026-10-28', '2026-12-01'],city:'Chicago',arena:'United Center',primary:'#CE1141'},
  'Portland Trail Blazers':{awayDates:['2027-01-04'],city:'Portland',arena:'Moda Center',primary:'#E03A3E'},
  'Atlanta Hawks':{awayDates:['2027-01-22', '2027-04-06'],city:'Atlanta',arena:'State Farm Arena',primary:'#E03A3E'},
  'Utah Jazz':{awayDates:['2026-12-30'],city:'Salt Lake City',arena:'Delta Center',primary:'#4B2D83'},
  'Denver Nuggets':{awayDates:['2027-01-02'],city:'Denver',arena:'Ball Arena',primary:'#0E2240'},
  'Dallas Mavericks':{awayDates:['2027-03-04'],city:'Dallas',arena:'American Airlines Center',primary:'#002B5E'},
  'Toronto Raptors':{awayDates:['2026-11-15', '2026-11-17'],city:'Toronto',arena:'Scotiabank Arena',primary:'#CE1141'},
  'Philadelphia 76ers':{awayDates:['2026-10-30', '2027-02-11'],city:'Philadelphia',arena:'Xfinity Mobile Arena',primary:'#ED174C'},
  'Sacramento Kings':{awayDates:['2027-01-08'],city:'Sacramento',arena:'Golden 1 Center',primary:'#5A2D81'},
  'New Orleans Pelicans':{awayDates:['2026-12-16'],city:'New Orleans',arena:'Smoothie King Center',primary:'#C8102E'},
  'Boston Celtics':{awayDates:['2026-10-23', '2027-01-13'],city:'Boston',arena:'TD Garden',primary:'#007A33'},
  'Indiana Pacers':{awayDates:['2026-11-13'],city:'Indianapolis',arena:'Gainbridge Fieldhouse',primary:'#002D62'}
 };
 // Knicks' game(s) at the opposing arena, shown on the opposing ticket where the date normally sits.
 const mo=['January','February','March','April','May','June','July','August','September','October','November','December'];
 function awayDatesText(list){
  const d=(list||[]).map(x=>{const [y,m,day]=x.split('-').map(Number);return {y,m:m-1,day};});
  if(!d.length)return '';
  if(d.length===1)return mo[d[0].m]+' '+d[0].day+', '+d[0].y;
  const [a,b]=d;
  if(a.y===b.y&&a.m===b.m)return mo[a.m]+' '+a.day+' & '+b.day+', '+a.y;
  if(a.y===b.y)return mo[a.m]+' '+a.day+' & '+mo[b.m]+' '+b.day+', '+a.y;
  return mo[a.m]+' '+a.day+', '+a.y+' & '+mo[b.m]+' '+b.day+', '+b.y;
 }
 const config={durations:[3,3,5,5,7,8,3],source:'Resale asking prices',methodology:'Medians of resale asking prices across each whole arena rather than completed sales, taken from different games with seats not matched',teams,...(scope.MSG_ARENA_CONFIG||{})};
 const scenarios={slight:{label:'Slight premium',ticketPrice:275,opponentArenaMedianPrice:250},multiple:{label:'3.6× the price',ticketPrice:900,opponentArenaMedianPrice:250},extreme:{label:'Large premium',ticketPrice:40000,opponentArenaMedianPrice:250},cheaper:{label:'MSG costs less',ticketPrice:150,opponentArenaMedianPrice:250},equal:{label:'Equal prices',ticketPrice:250,opponentArenaMedianPrice:250},missing:{label:'Missing comparison',ticketPrice:900,opponentArenaMedianPrice:null}};
 const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0,norm=s=>String(s||'').trim().toLowerCase();
 function calculate(msg,other){if(!positive(msg)||!positive(other))return {valid:false};const ratio=msg/other,difference=msg-other,premium=difference/other*100,max=Math.max(msg,other);if(![ratio,difference,premium].every(Number.isFinite))return {valid:false};return {valid:true,ratio,difference,premium,msgFraction:msg/max,otherFraction:other/max,direction:difference>0?'more':difference<0?'less':'equal'};}
 // Builds story rows from the assignment list (single source of truth) and the supplied
 // median comparison. Nothing is invented: unmatched data is reported, never filled in.
 function buildRows(assignments,source,report){
  const rows=[],discrepancies=[],used=new Set();
  for(const a of Array.isArray(assignments)?assignments:[]){
   const sameDate=(source||[]).filter(s=>s&&s.date===a.eventDate),s=sameDate.find(m=>norm(m.opponent)===norm(a.opponent));
   if(sameDate.length&&!s)discrepancies.push({date:a.eventDate,opponent:a.opponent,issue:'Supplied row has a different opponent: '+sameDate.map(m=>m.opponent).join(', ')});
   if(s){used.add(s);
    if(!positive(s.msg_median)){discrepancies.push({date:a.eventDate,opponent:a.opponent,issue:'Supplied MSG median is missing or invalid; comparison not shown'});continue;}
    const away=positive(s.away_median)?s.away_median:null;if(away===null)discrepancies.push({date:a.eventDate,opponent:a.opponent,issue:'Supplied opposing-arena median is missing or invalid'});
    rows.push({eventDate:a.eventDate,opponent:a.opponent,comparisonType:'opponent_arena',assignedPriceType:a.priceType,priceType:'median',section:'ALL',sectionLabel:'ALL SECTIONS',ticketBasis:'msg_median',ticketPrice:s.msg_median,opponentArenaMedianPrice:away});
    continue;
   }
   // No supplied comparison: keep the assignment, show its finalized MSG selection, no ratio.
   const r=(report||[]).find(x=>String(x.event_date||'').slice(0,10)===a.eventDate),pick=a.priceType==='low'?r&&r.cheapest:a.priceType==='high'?r&&r.most_expensive:null;
   if(pick&&positive(pick.price)){discrepancies.push({date:a.eventDate,opponent:a.opponent,issue:'No supplied opposing-arena row; showing the assigned '+a.priceType+' MSG selection with the arena price unavailable'});
    rows.push({eventDate:a.eventDate,opponent:a.opponent,comparisonType:'opponent_arena',assignedPriceType:a.priceType,priceType:a.priceType,section:String(pick.section),ticketBasis:a.priceType==='low'?'report_cheapest':'report_most_expensive',ticketPrice:pick.price,opponentArenaMedianPrice:null});}
   else discrepancies.push({date:a.eventDate,opponent:a.opponent,issue:'No supplied row and no finalized MSG selection; comparison not shown'});
  }
  for(const s of source||[])if(!used.has(s))discrepancies.push({date:s&&s.date,opponent:s&&s.opponent,issue:'Supplied row is not assigned to opponent_arena; ignored'});
  return {rows,discrepancies};
 }
 const fmt=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
 // Ratios keep one decimal below 10× and whole numbers above, so extremes never overflow.
 const ratioText=r=>(r<10?(Math.round(r*10)/10).toFixed(1):Math.round(r).toLocaleString('en-US'))+'×';
 // The shown difference subtracts the shown (cent-rounded) prices, so on-screen arithmetic adds up.
 const cents=v=>Math.round(Number(v.toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2}))*100);
 function describe(row,team){
  const arena=row.opponentArena||team.arena||'their home arena',result=calculate(row.ticketPrice,row.opponentArenaMedianPrice);
  if(!result.valid)return {result,ratio:'',headline:'No '+arena+' price was supplied for this game',detail:'The comparison is pending and no ratio is calculated'};
  const shown=ratioText(result.ratio),diff=fmt(Math.abs(cents(row.ticketPrice)-cents(row.opponentArenaMedianPrice))/100),pct=Math.round(Math.abs(result.premium)).toLocaleString('en-US')+'%';
  if(shown==='1.0×')return {result,ratio:shown,headline:'About the same price as '+arena,detail:diff+' '+(result.direction==='less'?'less':'more')+' than the '+arena+' median'};
  if(result.direction==='less')return {result,ratio:shown,headline:'The Garden costs less this time',detail:diff+' less than the '+arena+' median, or '+pct+' lower'};
  return {result,ratio:shown,headline:'the price for one night at the Garden',detail:diff+' more than the '+arena+' median, a '+pct+' premium'};
 }
 // How many times the pricier ticket costs the cheaper one, from unrounded medians. One decimal.
 const moreText=(a,b)=>(Math.max(a,b)/Math.min(a,b)).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+'×';
 const api={awayDatesText,config,scenarios,calculate,buildRows,describe,ratioText,moreText};if(typeof module!=='undefined'){module.exports=api;return;}scope.MSG_ARENA=api;
 const ease=x=>scope.MSG_NARRATIVE.ease(x);
 let view=null;
 const adapter={prepare(row,slots){
  document.body.classList.add('arena-story');
  const team=config.teams[row.opponent]||{},color=row.opponentColor||team.primary||'#555',arena=row.opponentArena||team.arena||'Opponent home arena',d=describe(row,team),median=row.ticketBasis==='msg_median'||row.illustrative;
  // Shared MSG ticket: an arena-wide median has no single seat, so no section is claimed.
  if(row.sectionLabel)document.getElementById('ticketSection').textContent=row.sectionLabel;
  document.getElementById('ticketCategory').textContent=row.illustrative?'Illustrative '+row.priceType+' selection, not an observed listing':row.ticketBasis==='msg_median'?'Median Asking Price for This Matchup':document.getElementById('ticketCategory').textContent;
  slots.copy.innerHTML='<div class="arena-intro"><div class="story-kicker">HOME COURT, DIFFERENT PRICE</div><h2 class="story-question"></h2></div><article class="opponent-ticket"><div class="ticket-paper"><div class="ticket-head arena-name"></div><div class="ticket-main"><h2 class="ticket-matchup arena-team">New York Knicks @ <span class="arena-team-name"></span></h2><div class="ticket-date arena-city"></div><div class="ticket-section"><span>ALL SECTIONS</span></div><div class="ticket-price arena-price"></div><p class="ticket-category">Median Asking Price for This Matchup</p></div><div class="ticket-stub"><span>ADMIT ONE</span><span class="ticket-barcode" aria-hidden="true"></span></div></div></article>';
  const q=s=>slots.copy.querySelector(s);
  q('.story-question').textContent='What does a typical ticket cost at '+arena+'?';
  q('.arena-name').textContent=arena.toUpperCase();q('.arena-team-name').textContent=row.opponent;q('.arena-team-name').style.color=(scope.MSG_TEAM_COLORS&&scope.MSG_TEAM_COLORS.colorFor(row.opponent))||color;q('.arena-city').textContent=awayDatesText(team.awayDates)||row.opponentCity||team.city||'';
  q('.arena-price').textContent=d.result.valid?fmt(row.opponentArenaMedianPrice):'Unavailable';q('.arena-price').classList.toggle('arena-missing',!d.result.valid);
  q('.opponent-ticket').style.setProperty('--opponent-color',color);
  slots.takeaway.innerHTML='<div class="arena-bars"><div class="arena-col msg"><div class="arena-track"><i></i></div><div class="arena-badge"><strong></strong><span>more expensive</span></div></div><div class="arena-col other"><div class="arena-track"><i></i></div><div class="arena-badge"><strong></strong><span>more expensive</span></div></div></div>';
  const t=s=>slots.takeaway.querySelector(s);
  slots.takeaway.style.setProperty('--opponent-color',color);
  // The pricier ticket carries the label; equal or missing prices carry a plain note instead.
  const res=d.result,badges=[t('.msg .arena-badge'),t('.other .arena-badge')];let show=-1;
  if(res.valid){const same=Math.round(Math.abs(res.premium)*10)===0&&res.direction!=='less'||res.direction==='equal';
   if(same){badges[0].classList.add('note');badges[0].textContent='About the same price';show=0;}
   else{show=res.direction==='more'?0:1;badges[show].querySelector('strong').textContent=moreText(row.ticketPrice,row.opponentArenaMedianPrice);}}
  else{badges[1].classList.add('note');badges[1].textContent='Comparison pending';show=1;}
  badges.forEach((el,i)=>{if(i!==show)el.hidden=true;});
  slots.footer.textContent=(row.illustrative?'Illustrative prices for development preview, ':'')+(median?'':'The MSG ticket is the '+(row.ticketBasis==='report_cheapest'?'lowest':'highest')+' asking price observed over the full collection period');
  view={result:d.result,rows:[t('.msg i'),t('.other i')],show,badges};
 },render(row,s,slots){
  if(!view)return;
  const c=x=>Math.max(0,Math.min(1,x));
  // Phase 3 is the question alone. Phase 4: the opposing ticket slides in, then both bars fill. Phase 5: the label.
  const enter=s.index<4?0:s.index===4?ease(c(s.progress/.3)):1,exit=1-s.exit,show=s.index<4?0:s.index===4?ease(c((s.progress-.2)/.2)):exit,bar=s.index<4?0:s.index===4?ease(c((s.progress-.3)/.7)):1,label=s.index<5?0:s.index===5?ease(c(s.progress*2.5)):1;
  slots.copy.style.opacity=s.index>=3?exit:0;slots.copy.querySelector('.arena-intro').style.opacity=s.index===3?ease(c(s.progress*5))*(1-ease(c((s.progress-.85)/.15))):0;
  const ticket=slots.copy.querySelector('.opponent-ticket');ticket.style.opacity=enter;ticket.style.transform='translateX('+((1-enter)*15)+'vw) rotate('+((1-enter)*5)+'deg)';
  slots.takeaway.style.opacity=show;slots.footer.style.opacity=s.index>=3?exit:0;
  const r=view.result;view.rows[0].style.transform='scaleX('+(r.valid?r.msgFraction*bar:0)+')';view.rows[1].style.transform='scaleX('+(r.valid?r.otherFraction*bar:0)+')';
  view.badges.forEach((el,i)=>{el.style.opacity=i===view.show?label:0;});
 },reset(){document.body.classList.remove('arena-story');view=null;}};
 scope.MSG_COMPARISON_ADAPTERS={...(scope.MSG_COMPARISON_ADAPTERS||{}),opponent_arena:adapter};
})(typeof window!=='undefined'?window:globalThis);
