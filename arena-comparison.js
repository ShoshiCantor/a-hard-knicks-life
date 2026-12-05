"use strict";
(function(scope){
 const config={durations:[3,2,4,5,7,8,2],source:'Illustrative development values',collectionPeriod:'Not collected — prototype only',methodology:'Selected MSG ticket versus opposing arena median. Seating locations, dates and matchups are not equivalent.',teams:{'Philadelphia 76ers':{city:'Philadelphia',arena:'Xfinity Mobile Arena',primary:'#ED174C',secondary:'#006BB6'}},...(scope.MSG_ARENA_CONFIG||{})};
 const scenarios={slight:{label:'Slight premium',ticketPrice:275,opponentArenaMedianPrice:250},multiple:{label:'3.6× the price',ticketPrice:900,opponentArenaMedianPrice:250},extreme:{label:'Large premium',ticketPrice:40000,opponentArenaMedianPrice:250},cheaper:{label:'MSG costs less',ticketPrice:150,opponentArenaMedianPrice:250},equal:{label:'Equal prices',ticketPrice:250,opponentArenaMedianPrice:250},missing:{label:'Missing comparison',ticketPrice:900,opponentArenaMedianPrice:null}};
 function calculate(msg,other){if(!Number.isFinite(msg)||msg<=0||!Number.isFinite(other)||other<=0)return {valid:false};const ratio=msg/other,difference=msg-other,premium=difference/other*100,max=Math.max(msg,other);if(![ratio,difference,premium].every(Number.isFinite))return {valid:false};return {valid:true,ratio,difference,premium,msgFraction:msg/max,otherFraction:other/max,direction:difference>0?'more':difference<0?'less':'equal'};}
 const api={config,scenarios,calculate};if(typeof module!=='undefined'){module.exports=api;return;}scope.MSG_ARENA=api;
 const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}),number=v=>v.toLocaleString('en-US',{maximumFractionDigits:2});
 let result,team;
 const adapter={prepare(row,slots){
  document.body.classList.add('arena-story');result=calculate(row.ticketPrice,row.opponentArenaMedianPrice);team=config.teams[row.opponent]||{};
  slots.copy.innerHTML='<div class="arena-intro"><div class="story-kicker">HOME COURT. DIFFERENT PRICE.</div><h2 class="story-question">What would it cost to watch this team in their own arena?</h2></div><article class="opponent-ticket"><div class="ticket-paper"><div class="ticket-head arena-name"></div><div class="ticket-main"><h2 class="ticket-matchup arena-team"></h2><div class="ticket-date arena-city"></div><div class="ticket-section">HOME ARENA MEDIAN</div><div class="ticket-price arena-price"></div><p class="ticket-category">Arena-wide comparison benchmark<br>No matching seat or game implied</p></div><div class="ticket-stub">ARENA MEDIAN</div></div></article>';
  const q=s=>slots.copy.querySelector(s);q('.arena-name').textContent=row.opponentArena||team.arena||'Opponent home arena';q('.arena-team').textContent=row.opponent;q('.arena-city').textContent=row.opponentCity||team.city||'Home city not supplied';q('.arena-price').textContent=result.valid?money(row.opponentArenaMedianPrice):'Unavailable';q('.opponent-ticket').style.setProperty('--opponent-color',row.opponentColor||team.primary||'#555');
  slots.takeaway.innerHTML='<div class="arena-bars"><div><span>SELECTED MSG TICKET</span><div class="arena-track"><i class="msg-price-bar"></i></div></div><div><span>OPPOSING ARENA MEDIAN</span><div class="arena-track"><i class="other-price-bar"></i></div></div></div><div class="arena-result"><div class="arena-ratio"></div><div class="arena-difference"><strong></strong><span></span></div></div>';
  slots.takeaway.querySelector('.other-price-bar').style.background=row.opponentColor||team.primary||'#555';
  slots.footer.textContent=(row.illustrative?'ILLUSTRATIVE PRICES · ':'')+(row.dataSource||config.source)+' · '+(row.collectionPeriod||config.collectionPeriod)+'. '+(row.methodology||config.methodology);
  if(row.illustrative){document.getElementById('ticketCategory').textContent='Illustrative '+row.priceType+' selection — not an observed listing';}
 },render(row,s,slots){
  const ease=scope.MSG_NARRATIVE.ease,enter=s.index<3?0:s.index===3?ease((s.progress-.35)/.65):1,exit=1-s.exit,bar=s.index<4?0:s.index===4?ease(s.progress):1,final=s.index>=5;
  slots.copy.style.opacity=s.index>=3?exit:0;slots.copy.querySelector('.arena-intro').style.opacity=s.index===3?1-enter:0;
  const ticket=slots.copy.querySelector('.opponent-ticket');ticket.style.opacity=enter;ticket.style.transform='translateX('+((1-enter)*15)+'vw) rotate('+((1-enter)*5)+'deg)';
  slots.takeaway.style.opacity=s.index>=4?exit:0;slots.footer.style.opacity=s.index>=3?exit:0;
  slots.takeaway.querySelector('.msg-price-bar').style.transform='scaleX('+(result.valid?result.msgFraction*bar:0)+')';slots.takeaway.querySelector('.other-price-bar').style.transform='scaleX('+(result.valid?result.otherFraction*bar:0)+')';
  const ratio=slots.takeaway.querySelector('.arena-ratio'),difference=slots.takeaway.querySelector('.arena-difference');
  slots.takeaway.querySelector('.arena-result').style.opacity=final?ease(s.index===5?s.progress*4:1):0;
  ratio.textContent=result.valid?number(result.ratio)+'×':'—';
  const primary=difference.querySelector('strong'),secondary=difference.querySelector('span');
  primary.textContent=!result.valid?'Opposing arena median unavailable':result.direction==='equal'?'SAME PRICE':money(Math.abs(result.difference))+' '+result.direction.toUpperCase()+' AT MSG';
  secondary.textContent=result.valid?(result.direction==='equal'?'0% premium':number(Math.abs(result.premium))+'% '+(result.direction==='more'?'premium':'lower'))+' · Selected MSG ticket / opposing arena median':'No ratio or premium calculated.';

 },reset(){document.body.classList.remove('arena-story');result=null;team=null;}};
 scope.MSG_COMPARISON_ADAPTERS={...(scope.MSG_COMPARISON_ADAPTERS||{}),opponent_arena:adapter};
})(typeof window!=='undefined'?window:globalThis);
