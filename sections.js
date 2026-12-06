'use strict';
(function(scope){
 function normalize(section){return String(section??'').trim().toUpperCase().replace(/^SECTION\s*/,'').replace(/[\s_-]+/g,'');}
 function resolve(section,anchors){const key=normalize(section),floor=/^FLOOR(\d+)$/.exec(key);const id=floor?String(Number(floor[1])):key;return anchors.find(a=>normalize(a.id)===id)||null;}
 const premium=s=>/^(FLOOR|VIP|SUITE)/.test(normalize(s));
 const api={normalize,resolve,premium};if(typeof module!=='undefined')module.exports=api;else scope.MSG_SECTIONS=api;
})(typeof window!=='undefined'?window:globalThis);
