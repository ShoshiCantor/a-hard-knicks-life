'use strict';
(function(scope){
 // Global section-median scale: one plain log scale from $200 to $12,000.
 // Each legend label sits at log(price/200)/log(60); individual listing extremes never enter here.
 const MIN_PRICE=200,MAX_PRICE=12000,logAt=p=>Math.log(p/MIN_PRICE)/Math.log(MAX_PRICE/MIN_PRICE);
 const stops=[200,500,1000,2000,5000,12000].map(price=>({price,at:logAt(price)}));
 const palette=['#2445a7','#168cc7','#20cbb0','#9cdd58','#f8df48','#f38936','#e3423c','#a81765'];
 const clamp=x=>Math.max(0,Math.min(1,x));
 function normalize(v){if(!(v>0))return 0;for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i];if(v<=b.price)return a.at+(b.at-a.at)*clamp(Math.log(v/a.price)/Math.log(b.price/a.price));}return 1;}
 const linear=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);};
 const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055));
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function colorAt(t){const z=clamp(t)*(palette.length-1),i=Math.min(palette.length-2,Math.floor(z)),p=z-i,x=rgb(palette[i]),y=rgb(palette[i+1]);return x.map((v,k)=>srgb(linear(v)*(1-p)+linear(y[k])*p));}
 for(const stop of stops)stop.color='#'+colorAt(stop.at).map(v=>v.toString(16).padStart(2,'0')).join('');
 const api={version:'section-medians-v5-log',palette,stops,normalize,colorAt,colorForPrice:v=>colorAt(normalize(v)),linear};
 if(typeof module!=='undefined')module.exports=api;else scope.MSG_PRICE_SCALE=api;
})(typeof window!=='undefined'?window:globalThis);
