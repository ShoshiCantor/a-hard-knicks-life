'use strict';
(function(scope){
 // Global section-median scale. Positions allocate detail to the observed bulk
 // ($390–$882 interquartile range); individual listing extremes never enter here.
 const stops=[{price:200,at:0,color:'#17458f'},{price:250,at:.12,color:'#006bb6'},{price:500,at:.38,color:'#419ac4'},{price:1000,at:.62,color:'#f0c88a'},{price:2000,at:.80,color:'#f58426'},{price:5000,at:.94,color:'#d65314'},{price:12000,at:1,color:'#9e330d'}];
 const palette=['#2445a7','#168cc7','#20cbb0','#9cdd58','#f8df48','#f38936','#e3423c','#a81765'];
 const clamp=x=>Math.max(0,Math.min(1,x));
 function normalize(v){if(!(v>0))return 0;for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i];if(v<=b.price)return a.at+(b.at-a.at)*clamp(Math.log(v/a.price)/Math.log(b.price/a.price));}return 1;}
 const linear=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);};
 const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055));
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function colorAt(t){const z=clamp(t)*(palette.length-1),i=Math.min(palette.length-2,Math.floor(z)),p=z-i,x=rgb(palette[i]),y=rgb(palette[i+1]);return x.map((v,k)=>srgb(linear(v)*(1-p)+linear(y[k])*p));}
 for(const stop of stops)stop.color='#'+colorAt(stop.at).map(v=>v.toString(16).padStart(2,'0')).join('');
 const api={version:'section-medians-v4-colorful',palette,stops,normalize,colorAt,colorForPrice:v=>colorAt(normalize(v)),linear};
 if(typeof module!=='undefined')module.exports=api;else scope.MSG_PRICE_SCALE=api;
})(typeof window!=='undefined'?window:globalThis);
