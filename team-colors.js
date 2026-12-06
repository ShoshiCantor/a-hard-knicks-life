'use strict';
// Opponent name color: of each team's brand colors, the one easiest to read on the
// white exhibition background (gold, silver and light colors are avoided). Approximate
// brand values; confirm against official team style guides before final installation.
(function(scope){
 const colors={
  'Atlanta Hawks':'#C8102E','Boston Celtics':'#007A33','Brooklyn Nets':'#000000','Charlotte Hornets':'#00788C',
  'Chicago Bulls':'#CE1141','Cleveland Cavaliers':'#860038','Dallas Mavericks':'#00538C','Denver Nuggets':'#0E2240',
  'Detroit Pistons':'#1D42BA','Golden State Warriors':'#1D428A','Houston Rockets':'#CE1141','Indiana Pacers':'#002D62',
  'Los Angeles Clippers':'#1D428A','Los Angeles Lakers':'#552583','Memphis Grizzlies':'#12173F','Miami Heat':'#98002E',
  'Milwaukee Bucks':'#00471B','Minnesota Timberwolves':'#236192','New Orleans Pelicans':'#0C2340','Oklahoma City Thunder':'#007AC1',
  'Orlando Magic':'#0077C0','Philadelphia 76ers':'#006BB6','Phoenix Suns':'#1D1160','Portland Trail Blazers':'#C8102E',
  'Sacramento Kings':'#5A2D81','San Antonio Spurs':'#000000','Toronto Raptors':'#CE1141','Utah Jazz':'#4B2D83',
  'Washington Wizards':'#002B5C'
 };
 const opponentOf=name=>String(name||'').replace(/^NBA Cup:\s*/i,'').replace(/ at New York Knicks$/i,'').trim();
 const api={colors,opponentOf,colorFor:name=>colors[opponentOf(name)]||''};
 if(typeof module!=='undefined')module.exports=api;else scope.MSG_TEAM_COLORS=api;
})(typeof window!=='undefined'?window:globalThis);
