'use strict';
// Pure, clock-driven comparison model. No timers and no mutations to price data.
(function(scope){
 const PHASES=['establish','focus','ticket','question','labor','takeaway','return'];
 // Minimum wage uses the same pacing as the household-income story.
 const DEFAULT_DURATIONS=[6,3,5,5,10,8,3];
 const S=typeof module!=='undefined'?require('./sections.js'):scope.MSG_SECTIONS;
 const categories={low:'Lowest observed asking price',median:'Representative section median',high:'Highest observed premium asking price'};
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 function opponentOf(name){return name.replace(/^NBA Cup:\s*/i,'').replace(/ at New York Knicks$/i,'').trim().toLowerCase();}
 function join(games,rows,anchors){
  const byGame=new Map(),errors=[],warnings=[];
  for(const r of Array.isArray(rows)?rows:[]){
   if(!r||typeof r!=='object'){errors.push({error:'Invalid comparison row'});continue;}
   const matches=games.map((g,i)=>({g,i})).filter(x=>x.g.eventDate===r.eventDate);
   let error=matches.length!==1?'Date does not uniquely match a game':null;
   const m=matches[0];
   if(!error&&opponentOf(m.g.eventName)!==String(r.opponent).trim().toLowerCase())error='Opponent does not match';
   if(!error&&byGame.has(m.i))error='More than one comparison assigned';
   if(!error&&(!categories[r.priceType]||!Number.isFinite(r.ticketPrice)||r.ticketPrice<=0))error='Invalid ticket';
   if(!error&&r.comparisonType==='minimum_wage'&&r.hourlyWage!==17)error='Unexpected wage benchmark';
   if(!error&&r.comparisonType==='median_income'&&(!Number.isFinite(r.annualHouseholdIncome)||r.annualHouseholdIncome<=0))error='Invalid household income benchmark';
   if(!error&&r.comparisonType==='opponent_arena'&&r.opponentArenaMedianPrice!==null&&!(Number.isFinite(r.opponentArenaMedianPrice)&&r.opponentArenaMedianPrice>0))error='Invalid opponent arena price';
   if(error){errors.push({date:r.eventDate,opponent:r.opponent,error});continue;}
   const anchor=r.sectionLabel?null:S.resolve(r.section,anchors);if(!anchor&&!r.sectionLabel)warnings.push({date:r.eventDate,section:r.section,warning:'Section location unavailable; no highlight or leader line'});
   byGame.set(m.i,Object.freeze({...r,section:String(r.section),anchor}));
  }
  return {byGame,errors,warnings};
 }
 function createTimeline(games,byGame,implemented,durations=DEFAULT_DURATIONS,turn=18,fade=1.5,durationsByType={}){
  if(durations.length!==PHASES.length||!durations.every(x=>Number.isFinite(x)&&x>=.5))throw Error('Each phase needs at least 0.5 seconds');
  for(const values of Object.values(durationsByType))if(values.length!==PHASES.length||!values.every(x=>Number.isFinite(x)&&x>=.5))throw Error('Invalid comparison timings');
  const gameDurations=games.map((g,i)=>[...(durationsByType[byGame.get(i)?.comparisonType]||durations)]);
  const storyLength=durations.reduce((a,b)=>a+b,0),starts=[],lengths=[];let total=0;
  games.forEach((g,i)=>{starts.push(total);const r=byGame.get(i),length=r&&implemented.has(r.comparisonType)?gameDurations[i].reduce((a,b)=>a+b,0):turn;lengths.push(length);total+=length+fade;});
  function stateAt(seconds){let t=((seconds%total)+total)%total,game=0;if(t<1e-8||total-t<1e-8)t=0;while(game<games.length-1&&t+1e-9>=starts[game+1])game++;const within=Math.max(0,t-starts[game]),length=lengths[game];return {game,next:(game+1)%games.length,within,length,angle:Math.min(within/length,1)*2*Math.PI,blend:within<length?0:ease((within-length)/fade),transition:within>=length};}
  return {stateAt,starts,lengths,total,gameDurations,durations:[...durations],storyLength};
 }
 function storyAt(seconds,durations=DEFAULT_DURATIONS){
  let start=0,phase=PHASES.length-1;
  for(let i=0;i<PHASES.length;i++){if(seconds<start+durations[i]){phase=i;break;}if(i<PHASES.length-1)start+=durations[i];}
  const progress=clamp((seconds-start)/durations[phase]);
  const focus=phase<1?0:phase===1?ease(progress):phase===6?1-ease(progress):1;
  const ticket=phase<2?0:phase===2?ease(progress):phase===6?1-ease(progress):1;
  return {phase:PHASES[phase],index:phase,progress,focus,ticket,labor:phase<4?0:phase===4?clamp(progress):1,exit:phase===6?ease(progress):0};
 }
 function laborAt(row,progress){
  const cents=Math.round(row.ticketPrice*100),earnedCents=Math.min(cents,Math.round(cents*clamp(progress))),earned=earnedCents/100;
  const hours=earned/row.hourlyWage,totalHours=row.ticketPrice/row.hourlyWage;
  const unitHours=totalHours<=8?1:totalHours<=80?8:totalHours<2080?40:2080,unit=unitHours===1?'hour':unitHours===8?'workday':unitHours===40?'workweek':'work year';
  const totalUnits=totalHours/unitHours;
  // Max 30 marks, including extreme future values. Every partial mark is proportional.
  const unitsPerBlock=Math.max(1,Math.ceil(totalUnits/30)),blockHours=unitHours*unitsPerBlock,count=Math.ceil(totalHours/blockHours);
  const fills=Array.from({length:count},(_,i)=>clamp((hours-i*blockHours)/blockHours));
  const capacities=Array.from({length:count},(_,i)=>clamp((totalHours-i*blockHours)/blockHours));
  return {earned,hours,totalHours,progress:earnedCents/cents,unit,unitHours,unitsPerBlock,blockHours,fills,capacities,days:totalHours/8,weeks:totalHours/40,years:totalHours/2080,weeklyIncomePercent:row.ticketPrice/(row.hourlyWage*40)*100};
 }
 // High tickets outside FLOOR/VIP/SUITE seating never claim to be premium.
 function categoryFor(row){return row.priceType==='high'&&!S.premium(row.section)?'Highest observed asking price':categories[row.priceType];}
 function correct(corrections,date,name){return (corrections||[]).find(c=>c.from.eventDate===date&&c.from.eventName===name);}
 function applySchedule(games,corrections){return games.map(g=>{const c=correct(corrections,g.eventDate,g.eventName);return c&&(!c.eventId||c.eventId===g.eventId)?{...g,eventDate:c.to.eventDate,eventName:c.to.eventName,originalEventDate:g.eventDate,originalEventName:g.eventName}:g;});}
 function applyReport(report,corrections){return (report||[]).map(r=>{const c=correct(corrections,String(r.event_date).slice(0,10),r.event_name);return c?{...r,event_date:c.to.eventDate+String(r.event_date).slice(10),event_name:c.to.eventName,original_event_date:r.event_date,original_event_name:r.event_name}:r;});}
 const api={PHASES,DEFAULT_DURATIONS,categories,categoryFor,applySchedule,applyReport,join,createTimeline,storyAt,laborAt,ease};
 if(typeof module!=='undefined')module.exports=api;else scope.MSG_NARRATIVE=api;
})(typeof window!=='undefined'?window:globalThis);
