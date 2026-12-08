'use strict';
(() => {
const T=window.THREE, source=window.MSG_DATA, mapping=window.MSG_MAPPING, model=window.MSG_MODEL;
const corrections=window.MSG_SCHEDULE_CORRECTIONS||[],games=window.MSG_NARRATIVE.applySchedule(source.games,corrections),priceReport=window.MSG_NARRATIVE.applyReport(window.MSG_PRICE_REPORT||[],corrections), anchors=mapping.mapping, COUNT=games.length, TURN=source.rotationSeconds, FADE=1.5, PERIOD=TURN+FADE;
const SCALE=window.MSG_PRICE_SCALE, MIN=SCALE.stops[0].price, MAX=SCALE.stops.at(-1).price, TEX_SIZE=512, EXTENT=.108;
const status=document.getElementById('status');
const fmt=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const dateFmt=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
function positive(x){return typeof x==='number' && Number.isFinite(x) && x>0;}
const normalize=SCALE.normalize;
function smooth(x){return x*x*(3-2*x);}
// Background: warm gray #AEA693 by default; ?bg=RRGGBB tries another shade (see grays.html).
const BG=(()=>{const v=new URLSearchParams(location.search).get('bg');return /^[0-9a-f]{6}$/i.test(v||'')?'#'+v:'#aea693';})();document.documentElement.style.setProperty('--bg',BG);
// Light backgrounds get dark text (whichever of white or near-black text has more contrast).
{const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4);},n=parseInt(BG.slice(1),16),L=.2126*lin(n>>16)+.7152*lin(n>>8&255)+.0722*lin(n&255);document.documentElement.classList.toggle('light-bg',(L+.05)/.0566>1.05/(L+.05));}
const N=window.MSG_NARRATIVE;
const arenaBuild=window.MSG_ARENA.buildRows(window.MSG_ARENA_ASSIGNMENTS||[],window.MSG_ARENA_SOURCE||[],priceReport);
const comparisonJoin=N.join(games,[...(window.MSG_COMPARISONS||[]),...arenaBuild.rows],anchors);
const markerJoin=window.MSG_MARKERS.join(games,priceReport,anchors);let priceMarkers;
// Synthetic rows exist only behind both explicit development flags.
const incomeParams=new URLSearchParams(location.search),incomePreview=incomeParams.get('dev')==='1'&&incomeParams.get('comparison')==='median_income';
if(incomePreview){const i=Math.max(0,Math.min(COUNT-1,(Number(incomeParams.get('game'))||1)-1)),g=games[i],testPrice=Number(incomeParams.get('price'))||1500;
 if([200,500,1500,5000,10000,40000].includes(testPrice))comparisonJoin.byGame.set(i,Object.freeze({eventDate:g.eventDate,opponent:g.eventName.replace(/^NBA Cup:\s*/i,'').replace(/ at New York Knicks$/i,''),comparisonType:'median_income',section:'112',anchor:anchors.find(a=>a.id==='112'),priceType:'median',ticketPrice:testPrice,illustrative:true}));
}

const arenaPreview=incomeParams.get('dev')==='1'&&incomeParams.get('comparison')==='opponent_arena';
if(arenaPreview){const raw=Number(incomeParams.get('game')||1)-1,i=Number.isInteger(raw)&&raw>=0&&raw<COUNT?raw:0,g=games[i],scenario=window.MSG_ARENA.scenarios[incomeParams.get('scenario')]||window.MSG_ARENA.scenarios.multiple;
 comparisonJoin.byGame.set(i,Object.freeze({eventDate:g.eventDate,opponent:g.eventName.replace(/^NBA Cup:\s*/i,'').replace(/ at New York Knicks$/i,''),comparisonType:'opponent_arena',section:'112',anchor:anchors.find(a=>a.id==='112'),priceType:'median',...scenario,illustrative:true}));
}
// Add future comparison renderers here. Unimplemented assignments use the arena loop.
const customAdapters=window.MSG_COMPARISON_ADAPTERS||{};
const comparisonRenderers=new Map([['minimum_wage',null],...Object.keys(customAdapters).map(type=>[type,null])]);
let narrativeDurations=[...(incomePreview?window.MSG_INCOME.config.durations:arenaPreview?window.MSG_ARENA.config.durations:N.DEFAULT_DURATIONS)];
let timeline=N.createTimeline(games,comparisonJoin.byGame,new Set(comparisonRenderers.keys()),narrativeDurations,TURN,FADE,{median_income:window.MSG_INCOME.config.durations,opponent_arena:window.MSG_ARENA.config.durations});
function stateAt(seconds){return timeline.stateAt(seconds);}
let sectionMarker=null,storyView=null,focusSamples=[],focusTargets=new Map(),focusMasks=new Map();
const baseCameraPosition=new T.Vector3(.22,-.27,.25),baseTarget=new T.Vector3(0,0,.022);
// Palette sampled in sRGB. The same lookup is used by the legend and all games.
const bytes=new Uint8Array(256*4),cssStops=[];
for(let i=0;i<256;i++){const rgb=SCALE.colorAt(i/255);for(let k=0;k<3;k++)bytes[i*4+k]=Math.round(SCALE.linear(rgb[k])*255);bytes[i*4+3]=255;cssStops.push('rgb('+rgb.join(',')+') '+(i/255*100)+'%');}
document.getElementById('scale').style.background='linear-gradient(90deg,'+cssStops.join(',')+')';
const palette=new T.DataTexture(bytes,256,1,T.RGBAFormat);palette.minFilter=palette.magFilter=T.LinearFilter;palette.needsUpdate=true;
for(const v of [200,500,1000,2000,5000,12000]){const el=document.createElement('span');el.style.left=normalize(v)*100+'%';el.textContent=v>=1000?'$'+(v/1000)+'k':'$'+v;document.getElementById('ticks').append(el);}
// Preserve observed medians. Impute only a visual scalar for absent entries.
const visualValues=games.map(g=>anchors.map(a=>{
 if(positive(g.sections[a.id]))return normalize(g.sections[a.id]);
 let near=anchors.map((b,i)=>({i,d:(a.x-b.x)**2+(a.y-b.y)**2,b})).filter(x=>x.b.band===a.band&&positive(g.sections[x.b.id]));
 if(!near.length)near=anchors.map((b,i)=>({i,d:(a.x-b.x)**2+(a.y-b.y)**2,b})).filter(x=>positive(g.sections[x.b.id]));
 near.sort((a,b)=>a.d-b.d);let total=0,sum=0;
 for(const n of near.slice(0,3)){const w=1/Math.max(n.d,1e-9);total+=w;sum+=w*normalize(g.sections[n.b.id]);}
 return total?sum/total:.5;
}));
const nearest=new Uint8Array(TEX_SIZE*TEX_SIZE*4),weights=new Float32Array(TEX_SIZE*TEX_SIZE*4);
function buildWeights(){
 for(let row=0;row<TEX_SIZE;row++)for(let col=0;col<TEX_SIZE;col++){
  const x=(col+.5)/TEX_SIZE*EXTENT*2-EXTENT,y=(row+.5)/TEX_SIZE*EXTENT*2-EXTENT;
  const dist=[Infinity,Infinity,Infinity,Infinity],ids=[0,0,0,0];
  for(let k=0;k<anchors.length;k++){const a=anchors[k],d=(a.x-x)**2+(a.y-y)**2;if(d>=dist[3])continue;let j=3;while(j>0&&d<dist[j-1]){dist[j]=dist[j-1];ids[j]=ids[j-1];j--;}dist[j]=d;ids[j]=k;}
  const offset=(row*TEX_SIZE+col)*4;let sum=0;
  for(let k=0;k<4;k++){nearest[offset+k]=ids[k];const w=1/Math.pow(dist[k]+2e-7,2);weights[offset+k]=w;sum+=w;}
  for(let k=0;k<4;k++)weights[offset+k]/=sum;
 }
}
const fields=new Map();
function fieldFor(game){
 if(fields.has(game))return fields.get(game);
 const vals=visualValues[game],a=new Uint8Array(TEX_SIZE*TEX_SIZE);
 for(let p=0;p<a.length;p++){let n=0;for(let j=0;j<4;j++)n+=weights[p*4+j]*vals[nearest[p*4+j]];a[p]=Math.round(n*255);}
 const tx=new T.DataTexture(a,TEX_SIZE,TEX_SIZE,T.RedFormat);tx.minFilter=tx.magFilter=T.LinearFilter;tx.generateMipmaps=false;tx.needsUpdate=true;fields.set(game,tx);return tx;
}
function decode(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Float32Array(u.buffer);}
let renderer,scene,camera,root,uniforms,frame=0,elapsed=0,running=true,last=performance.now(),shown=-1;
let initial=new URLSearchParams(location.search);let initialGame=Number(initial.get('game')||1)-1;
if(!Number.isInteger(initialGame)||initialGame<0||initialGame>=COUNT)initialGame=0;
elapsed=timeline.starts[initialGame]+(Number(initial.get('offset'))||0);running=initial.get('paused')!=='1';
function heatMaterial(){
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:0,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec2 vSectionUV;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 localSeat=vec4(position,1.0);\n#ifdef USE_INSTANCING\nlocalSeat=instanceMatrix*localSeat;\n#endif\nvSectionUV=(localSeat.xy+vec2(0.108))/0.216;');
  shader.fragmentShader='uniform sampler2D heatCurrent;uniform sampler2D heatNext;uniform sampler2D heatPalette;uniform float heatBlend;uniform sampler2D focusMask;uniform float focusStrength;varying vec2 vSectionUV;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat priceScalar=mix(texture2D(heatCurrent,vSectionUV).r,texture2D(heatNext,vSectionUV).r,heatBlend);\nvec3 sectionColor=texture2D(heatPalette,vec2(priceScalar,0.5)).rgb;\nfloat selected=texture2D(focusMask,vSectionUV).r;sectionColor=mix(sectionColor,sectionColor*0.12,focusStrength*(1.0-selected));sectionColor=mix(sectionColor,vec3(1.0,0.48,0.12),focusStrength*selected*0.65);diffuseColor.rgb=sectionColor;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sectionColor*0.11;');
 };
 mat.customProgramCacheKey=()=> 'msg-price-surface-v2-focus';return mat;
}
function createScene(){
 renderer=new T.WebGLRenderer({canvas:document.getElementById('view'),antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setClearColor(BG);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;
 scene=new T.Scene();root=new T.Group();scene.add(root);sectionMarker=new T.Mesh(new T.RingGeometry(.0022,.0031,48),new T.MeshBasicMaterial({color:0xf58426,transparent:true,depthTest:false,side:T.DoubleSide}));sectionMarker.renderOrder=100;sectionMarker.visible=false;scene.add(sectionMarker);
 // Match the first fixed-angle turntable, with Z remaining up throughout.
 camera=new T.OrthographicCamera(-.15,.15,.15,-.15,.001,10);camera.up.set(0,0,1);camera.position.set(.22,-.27,.25);camera.lookAt(0,0,.022);
 const ambient=new T.HemisphereLight(0xdce9ff,0x303942,1.25);ambient.position.set(0,0,1);scene.add(ambient);
 const key=new T.DirectionalLight(0xffffff,1.65);key.position.set(.12,-.20,.35);scene.add(key);
 const fill=new T.DirectionalLight(0xc6dfff,.45);fill.position.set(-.2,.1,.15);scene.add(fill);
 uniforms={heatCurrent:{value:fieldFor(initialGame)},heatNext:{value:fieldFor((initialGame+1)%COUNT)},heatPalette:{value:palette},heatBlend:{value:0},focusMask:{value:fieldFor(initialGame)},focusStrength:{value:0}};
 const heat=heatMaterial(),neutral=new T.MeshStandardMaterial({color:0x3a4653,roughness:.9,side:T.DoubleSide});
 const loader=new T.TextureLoader(),mats=model.materials.map(m=>{
  const material=new T.MeshStandardMaterial({color:new T.Color(...m.color),roughness:.8,side:T.DoubleSide});
  if(m.texture&&window.MSG_TEXTURES[m.texture]){material.map=loader.load(window.MSG_TEXTURES[m.texture]);material.map.colorSpace=T.SRGBColorSpace;material.map.wrapS=material.map.wrapT=T.RepeatWrapping;}
  return material;
 });
 const geometries=model.meshes.map(m=>m.parts.map(p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(decode(p.position),3));g.setAttribute('normal',new T.BufferAttribute(decode(p.normal),3));g.setAttribute('uv',new T.BufferAttribute(decode(p.uv),2));return g;}));
 let instances=0;
 for(const b of model.batches){const resource=model.meshes[b.mesh],matrices=decode(b.matrices);
  const floorChair=b.tag==='cancha'&&/^Group#(2|4|10|11|12)$/.test(resource.name);
  const colored=['sector 0','sector 100','sector 200','sector 300','asientos_'].includes(b.tag)||floorChair;
  for(let k=0;k<resource.parts.length;k++){
   const p=resource.parts[k],baseMat=b.tag==='cancha'?(mats[p.material]||neutral):neutral;
   const mesh=new T.InstancedMesh(geometries[b.mesh][k],colored?heat:baseMat,b.count);
   mesh.instanceMatrix.array.set(matrices);mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;mesh.name=b.tag+' / '+resource.name;mesh.userData.colored=colored;root.add(mesh);
  }instances+=b.count;
 }
 window.MSG_DIAGNOSTICS={arenaDiscrepancies:arenaBuild.discrepancies,comparisonErrors:comparisonJoin.errors,instances,sourceMeshes:model.meshes.length,mappedSections:anchors.length,unplaced:mapping.unplacedDatasetSections,range:[MIN,MAX],rotationSeconds:TURN,boundarySeconds:FADE,cycleSeconds:timeline.total,valuesUnmodified:true,comparisonGames:comparisonJoin.byGame.size,comparisonErrors:comparisonJoin.errors,comparisonWarnings:comparisonJoin.warnings,markerErrors:markerJoin.errors,markerGames:markerJoin.byGame.size,priceScale:SCALE.stops};
 // Bound every transformed mesh, including architecture, before placing text.
 root.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(root);
 arenaBounds={radius:0,zMin:box.min.z,zMax:box.max.z};
 const point=new T.Vector3(),matrix=new T.Matrix4();
 for(const mesh of root.children){if(!mesh.isInstancedMesh)continue;mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox;
 for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);if(mesh.userData.colored){const center=b.getCenter(new T.Vector3()).applyMatrix4(matrix);focusSamples.push(center);}for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){point.set(x,y,z).applyMatrix4(matrix);arenaBounds.radius=Math.max(arenaBounds.radius,Math.hypot(point.x,point.y));}}}
 priceMarkers=window.MSG_MARKERS.create();storyView=window.MSG_STORY_VIEW();comparisonRenderers.set('minimum_wage',storyView);
 for(const [type,adapter] of Object.entries(customAdapters))comparisonRenderers.set(type,{render:(row,state,origin)=>storyView.render(row,state,origin,adapter)});
 resize();window.addEventListener('resize',resize);
}
let viewW=1,viewH=1,arenaBounds,counterLayoutKey="";
function resize(){const small=innerWidth<=700,w=innerWidth,h=innerHeight,aspect=w/h;viewW=w;viewH=h;renderer.setSize(w,h);const half=Math.max(.07/.68,.15/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();document.getElementById('orbitSvg').setAttribute('viewBox',`0 0 ${w} ${h}`);}
function sectionStats(g){const a=Object.values(g.sections).filter(positive).sort((a,b)=>a-b),n=a.length;return n?{min:a[0],median:n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2,max:a[n-1],count:n}:null;}
function orbitPoints(angle){const out=[],center=Math.atan2(.27,-.22);for(let i=0;i<=80;i++){const t=center+1.22-i/80*2.44-angle;out.push(new T.Vector3(.116*Math.cos(t),.116*Math.sin(t),.052));}return out;}
// A projected cylinder encloses the geometry at EVERY rotation. Its enclosing
// ellipse plus a full text-height clearance keeps glyphs off the model, front and back.
function captionEnvelope(bounds,camera,w,h,font){
 const scale=h/(camera.top-camera.bottom),direction=new T.Vector3();camera.getWorldDirection(direction);
 const vertical=Math.abs(direction.z),upZ=Math.sqrt(1-vertical*vertical);
 const a=bounds.radius*w/(camera.right-camera.left),b=Math.max(1,bounds.radius*scale*vertical),d=(bounds.zMax-bounds.zMin)/2*upZ*scale;
 const center=new T.Vector3(0,0,(bounds.zMin+bounds.zMax)/2).project(camera);
 return {cx:(center.x+1)*w/2,cy:(1-center.y)*h/2,rx:a*Math.sqrt(1+d/b)+font*1.6+12,ry:b+d+font*1.6+12};
}
function updateOrbit(s){}
function updateLabels(s){
 if(shown!==s.game){shown=s.game;const g=games[s.game];document.getElementById('gameCounter').textContent=(s.game+1)+'/'+COUNT;document.getElementById('matchup').textContent=g.eventName;document.getElementById('gameNumber').textContent='GAME '+String(s.game+1).padStart(2,'0')+' / '+COUNT;
 const opp=document.getElementById('shoshiOpponent');opp.textContent=g.eventName.replace(/^NBA Cup:\s*/i,'').replace(/ at New York Knicks$/i,'');opp.style.color=window.MSG_TEAM_COLORS.colorFor(g.eventName);document.getElementById('shoshiDate').textContent=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(g.eventDate+'T12:00:00Z'));
 const time=document.getElementById('gameDate');time.dateTime=g.eventDate;time.textContent=dateFmt.format(new Date(g.eventDate+'T12:00:00Z'));const caption=g.eventName.replace(' at ',' @ ')+'  |  '+time.textContent;document.getElementById('gameCaption').textContent=caption;document.getElementById('captionAccessible').textContent=caption;document.getElementById('gameSelect').value=String(s.game);const preview=document.getElementById('previewGame');if(preview){preview.value=String(s.game);devScrub.max=timeline.lengths[s.game];}updateTable();}
 document.getElementById('phase').textContent=s.transition?'TRANSITIONING TO GAME '+String(s.next+1).padStart(2,'0'):'';
 document.body.dataset.game=String(s.game+1);document.body.dataset.phase=s.transition?'transition':'rotation';
}
function updateTable(){const g=games[Math.max(0,shown)],ids=[...new Set([...anchors.map(a=>a.id),...Object.keys(g.sections)])].sort((a,b)=>Number(a)-Number(b)),unplaced=new Set(mapping.unplacedDatasetSections),tbody=document.getElementById('prices');tbody.replaceChildren();
 for(const id of ids){const tr=document.createElement('tr'),valid=positive(g.sections[id]);for(const text of [id,valid?fmt.format(g.sections[id]):'No median',unplaced.has(id)?'Unplaced':!valid?'Color blended':(id==='204'||id==='412')?'Approx. alias':'Overlay aligned']){const td=document.createElement('td');td.textContent=text;tr.append(td);}tbody.append(tr);}
}
function maskFor(section){
 if(focusMasks.has(section))return focusMasks.get(section);
 const id=anchors.findIndex(a=>a.id===section),a=new Uint8Array(TEX_SIZE*TEX_SIZE);
 for(let p=0;p<a.length;p++){let weight=0;for(let j=0;j<4;j++)if(nearest[p*4+j]===id)weight+=weights[p*4+j];a[p]=Math.round(Math.min(1,weight*1.5)*255);}
 const tx=new T.DataTexture(a,TEX_SIZE,TEX_SIZE,T.RedFormat);tx.minFilter=tx.magFilter=T.LinearFilter;tx.needsUpdate=true;focusMasks.set(section,tx);return tx;
}
function targetFor(row){
 if(focusTargets.has(row.section))return focusTargets.get(row.section);
 const a=row.anchor;if(!a)return null;let best=null,distance=Infinity;
 for(const p of focusSamples){const d=(p.x-a.x)**2+(p.y-a.y)**2;if(d<distance){distance=d;best=p;}}
 const target=best?best.clone():new T.Vector3(a.x,a.y,.025);focusTargets.set(row.section,target);return target;
}
function updateNarrative(s){
 const row=comparisonJoin.byGame.get(s.game),handler=row&&comparisonRenderers.get(row.comparisonType);
 const active=handler&&!s.transition,story=active?N.storyAt(s.within,timeline.gameDurations[s.game]):null;
 // Every frame derives from one clock. Seeking or crossing a game boundary resets all effects.
 camera.position.copy(baseCameraPosition);camera.zoom=1;camera.lookAt(baseTarget);uniforms.focusStrength.value=0;sectionMarker.visible=false;
 if(active){
  const local=targetFor(row),world=(local||baseTarget).clone().applyAxisAngle(new T.Vector3(0,0,1),-s.angle);
  const target=baseTarget.clone().lerp(world,(local?story.focus:0)*.82),offset=target.clone().sub(baseTarget);
  camera.position.add(offset);camera.lookAt(target);camera.zoom=1+(local?story.focus:0)*.75;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(local)uniforms.focusMask.value=maskFor(row.anchor.id);uniforms.focusStrength.value=local?story.focus:0;sectionMarker.visible=!!local&&(story.index===1||story.index===2);sectionMarker.position.copy(world);sectionMarker.quaternion.copy(camera.quaternion);sectionMarker.material.opacity=story.focus*(1-story.ticket);
  const screen=world.project(camera);handler.render(row,story,{x:(screen.x+1)*viewW/2,y:(1-screen.y)*viewH/2});
 }else{if(storyView)storyView.reset();camera.updateProjectionMatrix();camera.updateMatrixWorld();}
 // A future lighting bridge can subscribe to the same game/blend/section state.
 window.MSG_EXHIBITION_STATE={game:s.game,eventDate:games[s.game].eventDate,nextGame:s.next,angle:s.angle,blend:s.blend,comparisonType:active?row.comparisonType:null,section:active?row.section:null,phase:story?story.phase:'arena',focus:row?.anchor&&story?story.focus:0,sectionMapped:!!row?.anchor,priceScaleVersion:SCALE.version};
 // High/low labels hold for the whole heatmap frame on every game, however short its
 // establish phase is, and leave together with the matchup header as focus begins.
 // Arena-comparison games keep them until the ticket arrives and never bring them back.
 const enter=N.ease(s.within/.5),arenaStory=active&&row.comparisonType==='opponent_arena';
 const presence=s.transition?0:!story?enter:arenaStory?(story.index<=1?enter:story.index===2?enter*(1-story.ticket):0):(story.index===0?enter:story.index===1?enter*(1-story.focus):story.index===6?N.ease((story.exit-.65)/.35):0);
 priceMarkers.render(markerJoin.byGame.get(s.game),presence,r=>{const local=targetFor(r);if(!local)return null;const v=local.clone().applyAxisAngle(new T.Vector3(0,0,1),-s.angle).project(camera);return {x:(v.x+1)*viewW/2,y:(1-v.y)*viewH/2};});
 if(window.MSG_LIGHTING&&typeof window.MSG_LIGHTING.update==='function')window.MSG_LIGHTING.update(window.MSG_EXHIBITION_STATE);
}
// ?capture=1: a video exporter drives the clock frame by frame with MSG_CAPTURE(seconds).
if(initial.get('capture')==='1'){document.documentElement.classList.add('capture');window.MSG_CAPTURE=t=>{running=false;elapsed=t;cancelAnimationFrame(frame);last=performance.now();render(last);cancelAnimationFrame(frame);return {total:timeline.total,game:stateAt(t).game};};window.MSG_CAPTURE_TOTAL=()=>timeline.total;}
function render(now){const dt=(now-last)/1000;last=now;if(running&&!document.hidden)elapsed+=Math.max(0,dt);const s=stateAt(elapsed);root.rotation.z=-s.angle;uniforms.heatCurrent.value=fieldFor(s.game);uniforms.heatNext.value=fieldFor(s.next);uniforms.heatBlend.value=s.blend;updateLabels(s);
 // Layout uses the original camera so footer and counter do not wander during a zoom.
 camera.position.copy(baseCameraPosition);camera.zoom=1;camera.lookAt(baseTarget);camera.updateProjectionMatrix();updateOrbit(s);
 updateNarrative(s);renderer.render(scene,camera);if(devScrub)devScrub.value=s.within;frame=requestAnimationFrame(render);}
function seek(index){elapsed=timeline.starts[((index%COUNT)+COUNT)%COUNT];last=performance.now();wake();}
function pause(){running=!running;document.getElementById('pause').textContent=running?'Pause':'Play';last=performance.now();wake();}
function togglePanel(){const p=document.getElementById('panel');p.hidden=!p.hidden;wake();}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});wake();}
let idle;function wake(){document.body.classList.add('awake');clearTimeout(idle);idle=setTimeout(()=>document.body.classList.remove('awake'),3500);}
document.getElementById('prev').onclick=()=>seek(stateAt(elapsed).game-1);document.getElementById('next').onclick=()=>seek(stateAt(elapsed).game+1);document.getElementById('pause').onclick=pause;document.getElementById('pause').textContent=running?'Pause':'Play';document.getElementById('details').onclick=togglePanel;document.getElementById('closePanel').onclick=togglePanel;document.getElementById('full').onclick=full;
const select=document.getElementById('gameSelect');games.forEach((g,i)=>{const o=document.createElement('option');o.value=i;o.textContent=String(i+1).padStart(2,'0')+' · '+g.eventDate+' · '+g.eventName;select.append(o);});select.onchange=()=>seek(Number(select.value));
document.addEventListener('mousemove',wake,{passive:true});document.addEventListener('touchstart',wake,{passive:true});document.addEventListener('visibilitychange',()=>{last=performance.now();});
document.addEventListener('keydown',e=>{if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();pause();}else if(e.key==='ArrowRight'){e.preventDefault();seek(stateAt(elapsed).game+1);}else if(e.key==='ArrowLeft'){e.preventDefault();seek(stateAt(elapsed).game-1);}else if(e.key.toLowerCase()==='f')full();else if(e.key.toLowerCase()==='d')togglePanel();else if(e.key==='Escape')document.getElementById('panel').hidden=true;});
// Preview tools are opt-in and absent from normal exhibition playback.
let devScrub=null;
if(initial.get('dev')==='1'){
 const dev=document.createElement('details');dev.id='storyDev';dev.open=true;
 dev.innerHTML='<summary>Development preview</summary><div><select id="previewGame" aria-label="Preview game"></select> <button id="replayStory">Replay</button> <button id="pauseStory">Pause / play</button></div><input id="storyScrub" type="range" min="0" max="27" step="0.05" aria-label="Story time"><div id="timingFields"></div><button id="applyTiming">Apply timings</button><span id="timingStatus"></span>';
 document.body.append(dev);
 const mode=document.createElement('select');mode.setAttribute('aria-label','Comparison preview');mode.innerHTML='<option value="">Production assignments</option>'+[200,500,1500,5000,10000,40000].map(v=>'<option value="'+v+'">Illustrative household income · $'+v.toLocaleString()+'</option>').join('')+Object.entries(window.MSG_ARENA.scenarios).map(([key,item])=>'<option value="arena:'+key+'">Illustrative arena · '+item.label+'</option>').join('');
 mode.value=incomePreview?String(Number(incomeParams.get('price'))||1500):arenaPreview?'arena:'+(incomeParams.get('scenario')||'multiple'):'';
 mode.onchange=()=>{const url=new URL(location.href);url.searchParams.set('game',document.getElementById('previewGame').value*1+1);url.searchParams.delete('offset');url.searchParams.delete('price');url.searchParams.delete('scenario');if(mode.value.startsWith('arena:')){url.searchParams.set('comparison','opponent_arena');url.searchParams.set('scenario',mode.value.slice(6));}else if(mode.value){url.searchParams.set('comparison','median_income');url.searchParams.set('price',mode.value);}else url.searchParams.delete('comparison');location.href=url.href;};dev.append(mode);
 const pick=document.getElementById('previewGame');games.forEach((g,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+' · '+g.eventDate+' · '+g.eventName;pick.append(o);});pick.value=initialGame;
 devScrub=document.getElementById('storyScrub');devScrub.max=timeline.lengths[initialGame];pick.onchange=()=>{seek(Number(pick.value));devScrub.max=timeline.lengths[Number(pick.value)];document.querySelectorAll('#timingFields input').forEach((input,i)=>input.value=timeline.gameDurations[Number(pick.value)][i]);};
 document.getElementById('replayStory').onclick=()=>{seek(Number(pick.value));running=true;document.getElementById('pause').textContent='Pause';};document.getElementById('pauseStory').onclick=pause;
 devScrub.oninput=()=>{running=false;elapsed=timeline.starts[Number(pick.value)]+Number(devScrub.value);document.getElementById('pause').textContent='Play';};
 N.PHASES.forEach((phase,i)=>{const label=document.createElement('label');label.textContent=phase;const input=document.createElement('input');input.type='number';input.min='.5';input.step='.5';input.value=timeline.gameDurations[initialGame][i];input.dataset.phase=i;label.append(input);document.getElementById('timingFields').append(label);});
 document.getElementById('applyTiming').onclick=()=>{try{const durations=[...document.querySelectorAll('#timingFields input')].map(x=>Number(x.value));const next=N.createTimeline(games,comparisonJoin.byGame,new Set(comparisonRenderers.keys()),durations,TURN,FADE);narrativeDurations=durations;timeline=next;window.MSG_TEST.timeline=timeline;seek(Number(pick.value));devScrub.max=timeline.lengths[Number(pick.value)];document.getElementById('timingStatus').textContent=' Applied for this preview';}catch(e){document.getElementById('timingStatus').textContent=e.message;}};
}
window.MSG_TEST={timeline,comparisonJoin,captionEnvelope,sectionStats,orbitPoints,stateAt,normalize,visualValues,buildWeights,fieldFor,paletteBytes:bytes,raw:source,anchors,constants:{TURN,FADE,PERIOD,COUNT,MIN,MAX},getState:()=>({...stateAt(elapsed),elapsed,running,renderCalls:renderer?renderer.info.render.calls:0,triangles:renderer?renderer.info.render.triangles:0})};
setTimeout(()=>{try{buildWeights();createScene();last=performance.now();status.hidden=true;wake();requestAnimationFrame(render);}catch(e){status.id='errors';status.textContent='Unable to start the 3D view: '+e.message;console.error(e);}},30);
})();
