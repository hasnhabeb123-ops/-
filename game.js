import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const COLS=10,ROWS=18,PATH_K=1.2;
const ROUTES_BASE=[[[0,1],[8,1],[8,4],[1,4],[1,7],[8,7],[8,10],[3,10],[3,12]],[[0,2],[2,2],[2,10],[4,10],[4,2],[6,2],[6,10],[8,10],[8,12]],[[0,6],[3,6],[3,1],[7,1],[7,9],[1,9],[1,12]],[[0,11],[5,11],[5,7],[1,7],[1,3],[8,3],[8,12]],[[0,4],[2,4],[2,10],[5,10],[5,2],[8,2],[8,12]],[[0,8],[5,8],[5,5],[2,5],[2,1],[7,1],[7,12]],[[0,1],[4,1],[4,6],[9,6],[9,10],[2,10],[2,12]],[[0,10],[2,10],[2,3],[6,3],[6,8],[9,8],[9,12]],[[0,6],[4,6],[4,2],[8,2],[8,9],[3,9],[3,12]],[[0,3],[6,3],[6,6],[1,6],[1,9],[5,9],[5,12]]];
const ROUTES=ROUTES_BASE.map(r=>r.map(([x,y])=>[x,Math.round(y*(ROWS-1)/12)]));
const THEMES=['الغابة','الوادي','البركان','الجليد','الصحراء','المستنقع','القلعة','الخرائب','السماء','العالم المظلم'];
const WAVE_PATTERN=[6,8,7,10,9,12,8,11,13,15];let stageGems=0;
const STAGES=Array.from({length:100},(_,i)=>({n:'المستوى '+(i+1)+' · '+THEMES[Math.floor(i/5)%THEMES.length],level:i+1,waves:Math.min(22,WAVE_PATTERN[i%10]+Math.floor(i/10)),hp:1+i*.105,rw:1+i*.018,m:100+Math.floor(i/5)*12,wp:ROUTES[i%ROUTES.length]}));
const BONUS=Array.from({length:10},(_,k)=>({n:'مرحلة الوحش '+(k+1)+' · الوحوش',bonus:true,k,waves:2,hp:(1+((k+1)*10-1)*.105)*1.5,rw:1+((k+1)*10-1)*.018,wp:ROUTES[(k*3+1)%ROUTES.length]}));
const LEVEL_COLORS=[0x6cf0c4,0xffd166,0xff665f];
const TT=[
 {n:'برج الرماة',cost:50,r:2.8,rate:.52,dmg:10,icon:'🏹',color:0x55d6a6,kind:'archer'},
 {n:'مدفع ثقيل',cost:95,r:2.9,rate:1.25,dmg:27,icon:'💣',color:0xffc857,kind:'cannon'},
 {n:'برج القناص',cost:140,r:4.8,rate:2.45,dmg:82,icon:'🎯',color:0x66b8ff,kind:'sniper'},
 {n:'برج الصقيع',cost:115,r:2.65,rate:1.05,dmg:12,icon:'❄️',color:0x7be8ff,kind:'frost'},
 {n:'برج السم',cost:125,r:2.8,rate:.85,dmg:9,icon:'☠️',color:0x9be34c,kind:'poison'},
 {n:'برج البرق',cost:165,r:3.2,rate:1.05,dmg:24,icon:'⚡',color:0xd9a5ff,kind:'lightning'},
 {n:'برج اللهب',cost:150,r:2.45,rate:.32,dmg:8,icon:'🔥',color:0xff784f,kind:'flame'},
 {n:'برج البلور',cost:180,r:3.4,rate:1.35,dmg:35,icon:'💎',color:0x6cf0e2,kind:'crystal'},
 {n:'برج الحراس',cost:130,r:2.6,rate:.7,dmg:16,icon:'🛡️',color:0xe3c17b,kind:'guardian'},
 {n:'برج المدارات',cost:205,r:3.0,rate:.62,dmg:21,icon:'🌀',color:0xff7ec5,kind:'orbital'},
 {n:'برج التنين',cost:240,r:3.3,rate:1.45,dmg:56,icon:'🐉',color:0xff525f,kind:'dragon'},
 {n:'برج النبض',cost:190,r:3.5,rate:1.1,dmg:32,icon:'🟣',color:0xc56bff,kind:'pulse'}
];

// === Jungle Siege audio: offline procedural SFX and controls ===
let jsAudio=null,jsMuted=localStorage.getItem('jsAudioMuted')==='1',jsVolume=Math.max(0,Math.min(1,Number(localStorage.getItem('jsAudioVol')||'.55')));
function audioCtx(){if(!jsAudio)jsAudio=new (window.AudioContext||window.webkitAudioContext)();if(jsAudio.state==='suspended')jsAudio.resume();return jsAudio}
function tone(freq,dur,wave='sine',vol=.12,slide=0){try{const c=audioCtx(),o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(freq,c.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),c.currentTime+dur);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*jsVolume),c.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+dur+.03)}catch(e){}}
function jsSound(type){if(jsMuted)return;const sounds={wave:()=>{tone(440,.13,'triangle',.1);setTimeout(()=>tone(660,.22,'triangle',.12),120)},win:()=>{tone(523,.18,'triangle');setTimeout(()=>tone(659,.18,'triangle'),140);setTimeout(()=>tone(784,.3,'triangle'),280)},lose:()=>{tone(330,.22,'sawtooth',.09,-90);setTimeout(()=>tone(220,.3,'sawtooth',.08,-60),180)},buy:()=>{tone(620,.08,'sine');setTimeout(()=>tone(880,.12,'sine'),90)},archer:()=>tone(760,.08,'triangle',.07,-180),cannon:()=>tone(100,.22,'sawtooth',.14,45),sniper:()=>tone(1200,.12,'square',.08,-600),frost:()=>tone(900,.16,'sine',.08,-320),poison:()=>tone(260,.16,'triangle',.08,80),lightning:()=>tone(170,.18,'sawtooth',.12,900),flame:()=>tone(160,.11,'sawtooth',.11,100),crystal:()=>tone(880,.14,'sine',.08,450),guardian:()=>tone(240,.12,'triangle',.08,120),orbital:()=>tone(460,.13,'sine',.08,320),dragon:()=>tone(90,.25,'sawtooth',.14,80),pulse:()=>tone(350,.15,'sine',.1,500),spawn:()=>tone(240,.07,'triangle',.04,160),gem:()=>{tone(880,.1,'sine',.09);setTimeout(()=>tone(1200,.16,'sine',.1),100)},upgrade:()=>{tone(460,.12,'triangle',.09);setTimeout(()=>tone(720,.16,'triangle',.1),120)},ability:()=>{tone(300,.1,'sawtooth',.09,300);setTimeout(()=>tone(650,.18,'triangle',.1),100)},build:()=>{tone(280,.1,'triangle',.08);setTimeout(()=>tone(440,.13,'triangle',.1),100)},select:()=>tone(500,.045,'sine',.035),button:()=>tone(420,.035,'sine',.025)};sounds[type]?.()}
function jsAudioPanel(){if(document.getElementById('js-audio-panel'))return;const p=document.createElement('div');p.id='js-audio-panel';p.style.cssText='position:fixed;z-index:9999;right:10px;bottom:10px;background:#10251cdd;color:#fff;border:1px solid #6dc99a;border-radius:12px;padding:8px 10px;display:flex;align-items:center;gap:8px;font:14px sans-serif';p.innerHTML='<button id="js-audio-toggle" style="border:0;border-radius:8px;padding:6px 9px;background:#286c4e;color:white"></button><input id="js-audio-slider" aria-label="volume" type="range" min="0" max="1" step=".05" style="width:85px">';document.body.appendChild(p);const b=p.querySelector('button'),r=p.querySelector('input');function refresh(){b.textContent=jsMuted?'🔇':'🔊';r.value=jsVolume;r.disabled=jsMuted}b.onclick=()=>{jsMuted=!jsMuted;localStorage.setItem('jsAudioMuted',jsMuted?'1':'0');audioCtx();refresh()};r.oninput=()=>{jsVolume=Number(r.value);localStorage.setItem('jsAudioVol',String(jsVolume))};refresh()}
document.addEventListener('pointerdown',()=>{try{audioCtx();jsAudioPanel()}catch(e){}},{once:true});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b&&!b.disabled&&!b.closest('#js-audio-panel'))jsSound('button')},{capture:true});

const ET=[
 {n:'الوحل الصغير',hp:28,s:1.05,rew:7,color:0x65dc9a,r:.24,shape:'slime'},
 {n:'العدّاء',hp:22,s:2.05,rew:8,color:0xffb66e,r:.19,shape:'runner'},
 {n:'المدرّع',hp:95,s:.62,rew:14,color:0x8c9aa4,r:.31,shape:'tank',ability:'armor'},
 {n:'المعالج',hp:54,s:.78,rew:15,color:0x7dffdf,r:.25,shape:'healer',ability:'heal'},
 {n:'حامل الدرع',hp:70,s:.78,rew:14,color:0x64b8ff,r:.27,shape:'shield',ability:'shield'},
 {n:'المنقسم',hp:48,s:.9,rew:13,color:0xc8e86b,r:.26,shape:'split',ability:'split'},
 {n:'المتجدّد',hp:62,s:.7,rew:13,color:0x64bd5c,r:.26,shape:'regen',ability:'regen'},
 {n:'الخفّاش الطائر',hp:35,s:1.5,rew:12,color:0x9b83ff,r:.23,shape:'bat',ability:'evasive'},
 {n:'الشبح',hp:45,s:1.15,rew:14,color:0xb4c6ff,r:.25,shape:'ghost',ability:'stealth'},
 {n:'المفجّر',hp:58,s:1.0,rew:16,color:0xff6b48,r:.29,shape:'bomb',ability:'bomb'},
 {n:'جليدي',hp:80,s:.72,rew:17,color:0x7be8ff,r:.29,shape:'ice',ability:'frost'},
 {n:'قائد السرعة',hp:65,s:.82,rew:18,color:0xffdf69,r:.27,shape:'horn',ability:'haste'},
 {n:'سامّ',hp:68,s:.8,rew:18,color:0x9be34c,r:.28,shape:'poison',ability:'poison'},
 {n:'الومضة',hp:48,s:1.05,rew:18,color:0xffedbd,r:.22,shape:'blink',ability:'dash'},
 {n:'فارس الحديد',hp:155,s:.52,rew:23,color:0x8995a6,r:.34,shape:'knight',ability:'armor'},
 {n:'حارس الهالة',hp:100,s:.65,rew:22,color:0xe08cff,r:.3,shape:'aura',ability:'protect'},
 {n:'الطفيلي',hp:75,s:.9,rew:20,color:0xf58cbe,r:.28,shape:'leech',ability:'regen'},
 {n:'الحفّار',hp:88,s:.85,rew:21,color:0xb88962,r:.3,shape:'burrow',ability:'evasive'},
 {n:'البلّوري',hp:125,s:.62,rew:24,color:0x8bfff3,r:.32,shape:'crystal',ability:'shield'},
 {n:'اللص الذهبي',hp:42,s:1.7,rew:32,color:0xffd166,r:.22,shape:'gold'},
 {n:'التنين الصغير',hp:145,s:.78,rew:28,color:0xff795e,r:.33,shape:'dragon',ability:'fire'},
 {n:'مستحضر الظلال',hp:160,s:.58,rew:30,color:0x8d71c9,r:.34,shape:'necromancer',ability:'summon'},
 {n:'العملاق',hp:360,s:.38,rew:55,color:0xb98aff,r:.43,shape:'giant',ability:'armor'},
 {n:'ملك الوحوش',hp:650,s:.48,rew:100,color:0xff416a,r:.48,shape:'king',ability:'boss'}
];
const $=id=>document.getElementById(id),cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setClearColor(0x17251c,1);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x17251c);
const camera=new THREE.OrthographicCamera(-4,4,5.5,-5.5,.1,100);camera.up.set(0,0,-1);camera.position.set(COLS/2,17,ROWS/2+10);camera.lookAt(COLS/2,0,ROWS/2);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
scene.add(new THREE.HemisphereLight(0xdaf8e4,0x33472d,2.1));const sun=new THREE.DirectionalLight(0xfff1d2,2.2);sun.position.set(-5,16,-6);scene.add(sun);
const ground=new THREE.Group();scene.add(ground);const towerGroup=new THREE.Group();scene.add(towerGroup);const enemyGroup=new THREE.Group();scene.add(enemyGroup);const shotGroup=new THREE.Group();scene.add(shotGroup);const fxGroup=new THREE.Group();scene.add(fxGroup);
const mat=(color,roughness=.9,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats={grass:[mat(0x28563a),mat(0x2d603e),mat(0x315b3a)],road:mat(0x806443),roadEdge:mat(0x604b35),tile:mat(0x416c45),leaf:mat(0x1f6a3b),leaf2:mat(0x2f8249),trunk:mat(0x795135),stone:mat(0x6d7b70),gold:mat(0xffd166),white:mat(0xf3f7e8),dark:mat(0x233127),hp:mat(0x60e08a),red:mat(0xff7185)};
const TERRAIN_PALETTES=[[0x28563a,0x2d603e,0x315b3a,0x806443,0x604b35,0x1f6a3b,0x2f8249],[0x48704a,0x557d50,0x648957,0xa58a60,0x806947,0x2b7040,0x4a9654],[0x4b352c,0x68402d,0x7b4a31,0x4e4140,0x342b2b,0x8b3929,0xc45b32],[0x8eb8bf,0x9fcbd0,0x6d9ca8,0xc0d1d0,0x718d98,0x427e8d,0x63a4b2],[0xb5a05b,0xc6ae69,0xd5bd7b,0x9b7950,0x745a3d,0x777c3a,0x9b9a43],[0x31564a,0x3c6652,0x4b7255,0x625a43,0x403b2d,0x23513d,0x39744b],[0x657c63,0x71866a,0x839477,0x8a8779,0x555d55,0x3d6b47,0x578352],[0x58576b,0x65627b,0x77718b,0x777078,0x494752,0x45476e,0x6268a0],[0x5a9da0,0x69afb0,0x82c1bd,0x9a997d,0x686c68,0x317b85,0x4a9aa2],[0x282c3e,0x33364b,0x3b3b55,0x4c414e,0x2b2834,0x302747,0x4d3768]];
const geo={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.36,.43,.18,8),sphere:new THREE.SphereGeometry(1,8,6),cone:new THREE.ConeGeometry(.42,.55,7),smallCone:new THREE.ConeGeometry(.25,.34,6),barrel:new THREE.CylinderGeometry(.09,.12,.72,7),rod:new THREE.CylinderGeometry(.035,.035,.62,5),ring:new THREE.TorusGeometry(.42,.035,5,14)};
let C=32,pts=[],cum=[],total=0,road=new Set(),stage=STAGES[0],si=0,prog=0;
try{prog=Number(localStorage.getItem('td-prog'))||0}catch{}
let modeProgress={survival:0,challenge:0,boss:0};try{modeProgress=Object.assign(modeProgress,JSON.parse(localStorage.getItem('td-mode-progress')||'{}'))}catch{}
const saveModeProgress=()=>{try{localStorage.setItem('td-mode-progress',JSON.stringify(modeProgress))}catch{}};
const modeRoute=(r,m)=>r.map(([x,y])=>m==='survival'?[COLS-1-x,y]:m==='challenge'?[x,ROWS-1-y]:[COLS-1-x,ROWS-1-y]);
const MODE_STAGES={survival:Array.from({length:30},(_,i)=>({...STAGES[i],n:'البقاء · المنطقة '+(i+1),waves:999,hp:1+i*.13,rw:1+i*.025,wp:modeRoute(ROUTES[i%ROUTES.length],'survival')})),challenge:Array.from({length:30},(_,i)=>({...STAGES[i],n:'التحدي · التحدي '+(i+1),waves:6+Math.floor(i/4),hp:1+i*.12,rw:1+i*.02,wp:modeRoute(ROUTES[i%ROUTES.length],'challenge')})),boss:Array.from({length:30},(_,i)=>({...STAGES[i],n:'الزعماء · الزعيم '+(i+1),waves:5,hp:1+i*.16,bossHp:1+i*.06,rw:1+i*.03,wp:modeRoute(ROUTES[i%ROUTES.length],'boss')}))};
let gems=0,abilityStock=[0,0,0,0],bonusDone=[];
try{gems=Number(localStorage.getItem('td-gems'))||0;abilityStock=JSON.parse(localStorage.getItem('td-abil')||'[0,0,0,0]');bonusDone=JSON.parse(localStorage.getItem('td-bonus')||'[]')}catch{}
if(!Array.isArray(abilityStock)||abilityStock.length!==4)abilityStock=[0,0,0,0];
if(!Array.isArray(bonusDone))bonusDone=[];
const saveMeta=()=>{try{localStorage.setItem('td-gems',String(gems));localStorage.setItem('td-abil',JSON.stringify(abilityStock));localStorage.setItem('td-bonus',JSON.stringify(bonusDone))}catch{}};
// v0.1.2 persistent progression systems (kept separate from the v0.0.9 save keys).
const readJSON=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};
let extra=readJSON('js-extra-v1',{coins:0,units:{infantry:0,archer:0,swords:0},unitLv:1,perm:0,ach:{kills:0,wins:0,boss:0,clean:0},claimed:{},daily:''});
if(!extra||typeof extra!=='object')extra={coins:0,units:{infantry:0,archer:0,swords:0},unitLv:1,perm:0,ach:{kills:0,wins:0,boss:0,clean:0},claimed:{},daily:''};
extra.units=extra.units||{infantry:0,archer:0,swords:0};extra.ach=extra.ach||{kills:0,wins:0,boss:0,clean:0};extra.claimed=extra.claimed||{};
extra.unitPoints=Number.isFinite(extra.unitPoints)?extra.unitPoints:0;
extra.unitLevels=extra.unitLevels||{infantry:1,archer:1,swords:1};
extra.unitSpecializations=extra.unitSpecializations||{};
const saveExtra=()=>{try{localStorage.setItem('js-extra-v1',JSON.stringify(extra))}catch{}};
let soldiers=[],soldierMeshes=[],unitBuild=null,gameMode='campaign',modeWave=0,bossRewarded=false,sessionKills=0,panelFromHome=false;
const UNIT={infantry:{name:'مشاة',icon:'🪖',cost:65,hp:95,range:1.55,dmg:13,rate:.8},archer:{name:'رامٍ',icon:'🏹',cost:85,hp:55,range:3.3,dmg:17,rate:1.15},swords:{name:'مبارز',icon:'⚔️',cost:75,hp:125,range:1.2,dmg:24,rate:1.05}};
for(const k of Object.keys(UNIT))extra.unitLevels[k]=Math.max(1,Math.min(5,Number(extra.unitLevels[k])||1));

const GEM_W=[32,26,20,12,7,3];
function gemRoll(){let r=Math.random()*100,a=0;for(let i=0;i<6;i++){a+=GEM_W[i];if(r<a)return i+1}return 1}
function showOv(){const e=$('s');if(stageGems>0&&!stage.bonus)e.textContent+=' · 💎 ربحت '+stageGems;$('ov').style.display='flex'}
function toast(t){const el=$('gemToast');el.textContent=t;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),2200)}
const maxLives=()=>gameMode==='challenge'?2:gameMode==='boss'?5:10;
let towers=[],enemies=[],shots=[],money=150,lives=10,lifeLostThisStage=false,challengeBreaches=0,wave=0,leaderCooldown=0,spawnQ=[],spawnT=0,active=false,speed=1,build=null,sel=null,mv=null,over=false,last=0,tm=0,intermissionTimer=0;
let towerMeshes=new Map(),enemyMeshes=new Map(),shotMeshes=new Map(),tileMeshes=[],decor=[];
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
function setMap(WP){const f=WP[0],l=WP[WP.length-1];const entry=f[0]===0?[-1,f[1]]:f[0]===COLS-1?[COLS,f[1]]:f[1]===0?[f[0],-1]:f[1]===ROWS-1?[f[0],ROWS]:[-1,f[1]];const exit=l[1]===ROWS-1?[l[0],ROWS]:l[1]===0?[l[0],-1]:l[0]===0?[-1,l[1]]:l[0]===COLS-1?[COLS,l[1]]:[l[0],ROWS];pts=[entry,...WP,exit].map(p=>[p[0]+.5,p[1]+.5]);cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));total=cum.at(-1);road=new Set();for(let i=1;i<WP.length;i++){const[a,b]=WP[i-1],[x,y]=WP[i],dx=Math.sign(x-a),dy=Math.sign(y-b);let cx=a,cy=b;while(cx!==x||cy!==y){road.add(cx+','+cy);cx+=dx;cy+=dy}road.add(x+','+y)}}
function pos(d){let i=1;while(i<pts.length-1&&cum[i]<d)i++;const k=(d-cum[i-1])/(cum[i]-cum[i-1]);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k]}
function clearGroup(g){while(g.children.length){const o=g.children[g.children.length-1];g.remove(o);o.traverse?.(m=>{if(m.geometry && !Object.values(geo).includes(m.geometry))m.geometry.dispose()})}}
function addMesh(g,geometry,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=false;m.receiveShadow=false;g.add(m);return m}
function makeTree(x,z,scale=1){const g=new THREE.Group();g.position.set(x,0,z);addMesh(g,geo.cyl,mats.trunk,0,.22*scale,0,.62*scale,2.6*scale,.62*scale);addMesh(g,geo.cone,mats.leaf,0,.65*scale,0,1.5*scale,1.5*scale,1.5*scale);addMesh(g,geo.cone,mats.leaf2,-.12*scale,.98*scale,.06*scale,1.1*scale,1.2*scale,1.1*scale);ground.add(g);decor.push(g)}
function buildWorld(){const pal=TERRAIN_PALETTES[Math.floor(si/5)%TERRAIN_PALETTES.length];mats.grass.forEach((m,i)=>m.color.setHex(pal[i]));mats.road.color.setHex(pal[3]);mats.roadEdge.color.setHex(pal[4]);mats.leaf.color.setHex(pal[5]);mats.leaf2.color.setHex(pal[6]);clearGroup(ground);clearGroup(towerGroup);clearGroup(enemyGroup);clearGroup(shotGroup);clearGroup(fxGroup);decor=[];towerMeshes.clear();enemyMeshes.clear();shotMeshes.clear();
 const floor=addMesh(ground,new THREE.BoxGeometry(COLS,.18,ROWS),mat(0x23452e),COLS/2,-.14,ROWS/2,COLS,1,ROWS);floor.visible=false;addMesh(ground,geo.box,mats.grass[0],COLS/2,-.2,ROWS/2,60,.1,60);
 for(let x=0;x<COLS;x++)for(let z=0;z<ROWS;z++){const onRoad=road.has(x+','+z);const tile=addMesh(ground,geo.box,onRoad?mats.road:mats.grass[(x+z)%mats.grass.length],x+.5,-.06,z+.5,.97,.12,.97);if(onRoad){addMesh(ground,geo.box,mats.roadEdge,x+.5,-.125,z+.5,.98,.035,.98);if((x*3+z)%4===0)addMesh(ground,geo.box,mats.roadEdge,x+.5,-.045,z+.5,.18,.018,.18)}}
 // Forest decorations stay away from the path and buildable cells.
 for(let x=0;x<COLS;x++)for(let z=0;z<ROWS;z++){if(!road.has(x+','+z)&&((x*13+z*7+si*5)%11===0)){const near=road.has((x+1)+','+z)||road.has((x-1)+','+z)||road.has(x+','+(z+1))||road.has(x+','+(z-1));if(!near)makeTree(x+.5+(((x+z)%3)-1)*.16,z+.5+(((x*2+z)%3)-1)*.14,.45+((x+z)%3)*.08)}}
 // Landmark dressing: an ancient skull shrine, cascading water and mossy rock clusters.
 const skullGroup=new THREE.Group();skullGroup.position.set(COLS-.85,0,ROWS-.75);skullGroup.rotation.y=-.35;
 const bone=mat(0xb7c4a5),socket=mat(0x1c2925),mossRock=mat(0x46564b);
 addMesh(skullGroup,new THREE.SphereGeometry(.43,10,8),bone,0,.28,0,1.18,.82,.78);
 for(const x of [-.18,.18])addMesh(skullGroup,new THREE.SphereGeometry(.065,7,5),socket,x,.35,-.29);
 addMesh(skullGroup,new THREE.BoxGeometry(.2,.12,.08),bone,0,.12,-.34);
 for(let i=0;i<4;i++)addMesh(skullGroup,geo.cone,bone,-.24+i*.16,.04,-.33,.35,.55,.35);
 ground.add(skullGroup);decor.push(skullGroup);
 const water=new THREE.MeshStandardMaterial({color:0x63d8ef,roughness:.2,metalness:.12,transparent:true,opacity:.78});
 const waterfall=addMesh(ground,new THREE.BoxGeometry(.22,1.25,.06),water,.18,.58,ROWS-.9);waterfall.rotation.z=.12;
 for(let i=0;i<4;i++){const rock=addMesh(ground,geo.sphere,mossRock,.42+i*.18,.1,ROWS-1.2+(i%2)*.24,.34,.24,.3);rock.rotation.z=i*.4}
 // soft entrance and exit markers
 if(gameMode==='survival'){const cx=COLS/2,cz=ROWS/2;const core=addMesh(ground,new THREE.CylinderGeometry(1.05,1.25,.28,12),mat(0x315e58),cx,.08,cz);addMesh(ground,new THREE.CylinderGeometry(.68,.82,.22,10),mat(0x62e8c1),cx,.28,cz);addMesh(ground,new THREE.SphereGeometry(.38,12,8),mat(0xb9fff0),cx,.72,cz);addMesh(ground,geo.ring,mat(0x75f2d0),cx,.22,cz,1.65,1,1.65).rotation.x=Math.PI/2;}else{const start=pts[0],end=pts[pts.length-1];addMesh(ground,new THREE.CylinderGeometry(.27,.27,.08,12),mat(0x63e5a7),start[0],.02,start[1],1,1,1);addMesh(ground,new THREE.CylinderGeometry(.3,.3,.08,12),mat(0xff7185),end[0],.02,end[1],1,1,1);}
 syncTowerMeshes();syncEnemyMeshes();syncShotMeshes();
}
function makeTower(t){
 const g=new THREE.Group();g.position.set(t.x+.5,0,t.y+.5);g.userData.tower=t;g.userData.level=t.l;
 const lv=t.l,accent=TT[t.k].color;
 if(lv>=4){addMesh(g,geo.ring,mat(0x8be9ff),0,.28,0,1.52,1,1.52)}
 if(lv>=5){addMesh(g,geo.ring,mat(0xffd166),0,.36,0,1.78,1,1.78);addMesh(g,geo.cone,mat(0xffd166),0,2.72,0,.42,.65,.42)}
 // Large, distinct silhouettes: archer watchtower, wheeled cannon, and tall sniper nest.
 if(t.k===0){
  addMesh(g,new THREE.CylinderGeometry(.48,.54,.18,8),mat(0x63452d),0,.1,0);
  addMesh(g,new THREE.CylinderGeometry(.34,.4,.58,7),mat(0x8a5b35),0,.43,0);
  for(const [x,z] of [[-.24,-.24],[.24,-.24],[-.24,.24],[.24,.24]]) addMesh(g,geo.box,mat(0xc99b58),x,.82,z,.075,.58,.075);
  addMesh(g,new THREE.BoxGeometry(.68,.11,.68),mat(0xd6b16b),0,1.12,0);
  addMesh(g,new THREE.CylinderGeometry(.18,.23,.28,7),mat(0x8f633f),0,1.32,0);
  addMesh(g,geo.sphere,mat(0xffd1a0),0,1.55,-.04,.22,.23,.22);
  addMesh(g,geo.cone,mat(0x238755),0,1.78,0,.88,.85,.88);
  const bow=addMesh(g,geo.rod,mat(0xf5d7a0),.2,1.42,-.17,.9,.65,.7);bow.rotation.z=.75;
  addMesh(g,geo.rod,mat(0x493222),.16,1.42,-.16,.08,.85,.08);
  if(lv>=2){addMesh(g,new THREE.BoxGeometry(.78,.12,.78),mat(0x55d6a6),0,1.96,0);addMesh(g,geo.cone,mat(0x3ebc88),0,2.2,0,1.1,.85,1.1)}
  if(lv>=3){addMesh(g,geo.cone,mat(0xffd166),0,2.48,0,.55,.8,.55);addMesh(g,geo.ring,mat(0xffd166),0,.22,0,1.3,1,1.3)}
 }else if(t.k===1){
  addMesh(g,new THREE.CylinderGeometry(.5,.56,.2,10),mat(0x554638),0,.12,0);
  addMesh(g,new THREE.BoxGeometry(.72,.3,.72),mat(0x76634b),0,.39,0);
  // wheels are visible from the overhead camera
  for(const x of [-.37,.37]){const wh=addMesh(g,new THREE.CylinderGeometry(.22,.22,.12,10),mat(0x292d2a),x,.42,0,1,1,1);wh.rotation.z=Math.PI/2;addMesh(g,new THREE.CylinderGeometry(.09,.09,.125,8),mat(0xc39b55),x,.42,0,1,1,1).rotation.z=Math.PI/2}
  addMesh(g,new THREE.CylinderGeometry(.25,.28,.28,9),mat(0x59625c),0,.66,0);
  const barrel=addMesh(g,new THREE.CylinderGeometry(.16,.2,.92,9),mat(0x303b38),0,.78,-.42);barrel.rotation.x=Math.PI/2;g.userData.barrel=barrel;
  addMesh(g,new THREE.TorusGeometry(.18,.055,6,12),mat(0xffc857),0,.78,-.84);
  addMesh(g,geo.sphere,mat(0xffc857),0,.99,.04,.17,.12,.17);
  if(lv>=2){addMesh(g,geo.box,mat(0xc98b37),0,.98,.12,.68,.12,.5);addMesh(g,geo.ring,mat(0xffdf80),0,.22,0,1.35,1,1.35)}
  if(lv>=3){addMesh(g,geo.cone,mat(0xff6b48),0,1.2,.1,.55,.75,.55);addMesh(g,geo.sphere,mat(0xff8c42),0,1.45,.1,.16,.16,.16)}
 }else if(t.k===2){
  addMesh(g,new THREE.CylinderGeometry(.43,.5,.2,8),mat(0x3c5b72),0,.12,0);
  addMesh(g,new THREE.CylinderGeometry(.31,.36,.85,7),mat(0x4d86a5),0,.61,0);
  for(const [x,z] of [[-.23,-.23],[.23,-.23],[-.23,.23],[.23,.23]])addMesh(g,geo.box,mat(0x8edbff),x,.65,z,.065,.9,.065);
  addMesh(g,new THREE.BoxGeometry(.64,.1,.64),mat(0x6ab8de),0,1.08,0);
  const scope=addMesh(g,new THREE.CylinderGeometry(.09,.12,1.08,7),mat(0x263c4d),0,1.35,-.43);scope.rotation.x=Math.PI/2;g.userData.barrel=scope;
  addMesh(g,geo.sphere,mat(0x7be8ff),0,1.62,-.04,.16,.16,.16);
  if(lv>=2){addMesh(g,geo.box,mat(0x6cf0c4),0,1.86,0,.82,.1,.82);addMesh(g,geo.cone,mat(0x66b8ff),0,2.1,0,.8,.7,.8)}
  if(lv>=3){addMesh(g,geo.cone,mat(0xffd166),0,2.42,0,.48,.75,.48);addMesh(g,geo.ring,mat(0x7be8ff),0,.22,0,1.35,1,1.35)}
 }else{
  const def=TT[t.k],base=mat(0x34463c),bright=mat(def.color),metal=mat(0x59665c);
  addMesh(g,new THREE.CylinderGeometry(.48,.58,.22,9),mat(0x6d7968),0,.12,0);
  if(t.k===3){addMesh(g,new THREE.CylinderGeometry(.34,.42,.6,7),base,0,.48,0);for(let i=0;i<3;i++){let q=addMesh(g,geo.cone,bright,Math.cos(i*2.094)*.19,.95,Math.sin(i*2.094)*.19,.62,1.35,.62);q.rotation.z=(i-1)*.24}}
  else if(t.k===4){addMesh(g,new THREE.CylinderGeometry(.34,.42,.55,8),base,0,.42,0);addMesh(g,new THREE.CylinderGeometry(.4,.4,.12,10),bright,0,.73,0);addMesh(g,geo.sphere,bright,0,.85,0,.32,.2,.32);for(let i=0;i<4;i++){let q=addMesh(g,geo.cone,bright,Math.cos(i*1.57)*.38,1.03,Math.sin(i*1.57)*.38,.45,.7,.45);q.rotation.z=Math.cos(i*1.57)*.5}}
  else if(t.k===5){addMesh(g,new THREE.CylinderGeometry(.28,.38,.8,7),metal,0,.5,0);addMesh(g,geo.sphere,bright,0,1.12,0,.25,.32,.25);for(let i=0;i<3;i++){let q=addMesh(g,geo.rod,bright,Math.cos(i*2.094)*.27,1.52,Math.sin(i*2.094)*.27,.8,1.6,.8);q.rotation.z=Math.cos(i*2.094)*.55}addMesh(g,geo.ring,bright,0,1.13,0,1.15,1,1.15)}
  else if(t.k===6){addMesh(g,new THREE.CylinderGeometry(.38,.48,.7,8),base,0,.48,0);addMesh(g,new THREE.CylinderGeometry(.27,.34,.18,8),bright,0,.91,0);addMesh(g,geo.cone,bright,0,1.24,0,.8,1.3,.8);addMesh(g,geo.sphere,mat(0xffd166),0,1.35,0,.16,.2,.16)}
  else if(t.k===7){addMesh(g,new THREE.CylinderGeometry(.35,.45,.55,6),metal,0,.4,0);for(let i=0;i<5;i++){let q=addMesh(g,geo.cone,bright,Math.cos(i*1.257)*.2,.98+(i%2)*.16,Math.sin(i*1.257)*.2,.56,.95+(i%2)*.25,.56);q.rotation.z=(i-2)*.11}}
  else if(t.k===8){addMesh(g,new THREE.BoxGeometry(.62,.85,.48),metal,0,.62,0);addMesh(g,geo.sphere,mat(0xffe8ad),0,1.2,-.04,.24,.23,.24);for(const x of [-.42,.42])addMesh(g,new THREE.BoxGeometry(.22,.75,.12),bright,x,.7,-.03);addMesh(g,geo.cone,bright,0,1.55,0,.6,.75,.6)}
  else if(t.k===9){addMesh(g,new THREE.CylinderGeometry(.3,.4,.45,8),base,0,.35,0);for(let i=0;i<3;i++){let q=addMesh(g,geo.ring,bright,0,.9+i*.22,0,1+i*.14,1,1+i*.14);q.rotation.set(i*.8,0,i*.55)}addMesh(g,geo.sphere,mat(0xfff0fa),0,1.25,0,.22,.22,.22)}
  else {addMesh(g,new THREE.CylinderGeometry(.36,.5,.55,7),base,0,.4,0);addMesh(g,geo.sphere,bright,0,.86,0,.38,.35,.4);addMesh(g,geo.cone,bright,-.2,1.15,-.1,.55,.8,.55);addMesh(g,geo.cone,bright,.2,1.15,-.1,.55,.8,.55);addMesh(g,geo.cone,mat(0xffd166),0,1.43,-.15,.32,.65,.32)}
  if(lv>=2){addMesh(g,new THREE.CylinderGeometry(.53,.53,.1,12),bright,0,.25,0);addMesh(g,geo.ring,bright,0,.2,0,1.35,1,1.35);addMesh(g,geo.cone,bright,0,1.65,0,.5,.65,.5)}
  if(lv>=3){addMesh(g,geo.ring,mat(0xffd166),0,1.05,0,1.55,1,1.55);addMesh(g,geo.cone,mat(0xffd166),0,2.05,0,.42,.8,.42);addMesh(g,geo.sphere,mat(0xffffff),0,1.8,0,.13,.13,.13)}
 }
 for(let i=0;i<lv;i++){const ring=addMesh(g,geo.ring,mat(LEVEL_COLORS[Math.min(lv-1,2)]),0,.22+i*.055,0,1+i*.13,1,1+i*.13);ring.rotation.x=Math.PI/2}
 const marker=addMesh(g,new THREE.TorusGeometry(.48,.055,6,20),mat(0x6cf0c4),0,.08,0,1,1,1);marker.rotation.x=Math.PI/2;marker.visible=false;g.userData.marker=marker;
 const range=new THREE.Mesh(new THREE.TorusGeometry(1,.045,8,128),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.95,depthTest:false}));range.rotation.x=Math.PI/2;range.position.y=.065;range.scale.set(TT[t.k].r,TT[t.k].r,1);range.visible=false;range.renderOrder=20;g.add(range);g.userData.rangeRing=range;
 towerGroup.add(g);towerMeshes.set(t,g);return g}

function syncTowerMeshes(){for(const [t,g] of towerMeshes){if(!towers.includes(t)){towerGroup.remove(g);towerMeshes.delete(t)}}for(const t of towers){const old=towerMeshes.get(t);if(!old||old.userData.level!==t.l){if(old){towerGroup.remove(old);towerMeshes.delete(t)}makeTower(t)}}for(const [t,g] of towerMeshes){g.position.set(t.x+.5,0,t.y+.5);g.userData.marker.visible=t===sel||t===mv;g.userData.marker.material.color.setHex(mv===t?0xffd166:0x6cf0c4);g.userData.rangeRing.visible=t===sel;g.userData.rangeRing.scale.set(stat(t).r,stat(t).r,1);}}
function makeEnemy(e){
 const g=new THREE.Group(),cfg=ET[e.k],body=mat(cfg.color),dark=mat(0x26313b),eye=mat(0xfff3bd),accent=mat(0xffffff);
 const orb=(x,y,z,r,m=body,sx=1,sy=1,sz=1)=>addMesh(g,new THREE.SphereGeometry(r,8,6),m,x,y,z,sx,sy,sz);
 const horn=(x,z,sc=1)=>{const h=addMesh(g,geo.cone,mat(0xeee0bf),x,.58,z,.55*sc,.8*sc,.55*sc);h.rotation.z=x<0?.25:-.25};
 const eyes=()=>{orb(-.09,.39,-.17,.045,eye);orb(.09,.39,-.17,.045,eye);orb(-.09,.39,-.205,.022,dark);orb(.09,.39,-.205,.022,dark)};
 switch(cfg.shape){
 case 'slime':orb(0,.22,0,cfg.r,body,1.15,.82,1.05);eyes();orb(0,.12,-.1,.07,accent,.8,.3,.5);break;
 case 'runner':orb(0,.24,0,cfg.r,body,.72,1.25,.7);eyes();for(let z of [-.13,.13])addMesh(g,geo.cone,body,0,.04,z,.45,.8,.45);break;
 case 'tank':case 'knight':case 'giant':case 'king':orb(0,.34,0,cfg.r,body,1.1,1.15,1);addMesh(g,geo.box,cfg.shape==='king'?mat(0x65233c):dark,0,.37,-.02,.72,.62,.7);eyes();for(let x of [-.26,.26])addMesh(g,geo.box,mat(0x65717d),x,.22,.02,.22,.55,.24);horn(-.18,.02,1.1);horn(.18,.02,1.1);if(cfg.shape==='king'){addMesh(g,geo.cone,mat(0xffd166),-.2,.85,0,.55,.85,.55);addMesh(g,geo.cone,mat(0xffd166),0,.95,0,.55,1,.55);addMesh(g,geo.cone,mat(0xffd166),.2,.85,0,.55,.85,.55)}break;
 case 'healer':orb(0,.3,0,cfg.r,body,1,1.2,1);eyes();addMesh(g,geo.box,mat(0xf4fff9),0,.42,-.26,.11,.55,.09);addMesh(g,geo.box,mat(0xf4fff9),0,.42,-.26,.4,.12,.09);addMesh(g,geo.ring,mat(0x7dffdf),0,.75,0,1.15,1,1.15).rotation.x=Math.PI/2;break;
 case 'shield':orb(0,.3,0,cfg.r,body);eyes();addMesh(g,new THREE.CylinderGeometry(.28,.34,.12,7),mat(0x376a9b),-.2,.32,-.16,.9,1.2,.3);addMesh(g,geo.ring,mat(0x9be7ff),0,.35,0,1.35,1,1.35).rotation.x=Math.PI/2;break;
 case 'split':orb(0,.25,0,cfg.r,body,1.2,.8,1);for(let x of [-.18,.18]){orb(x,.42,-.06,.1,body);orb(x,.44,-.14,.035,eye)}break;
 case 'regen':orb(0,.3,0,cfg.r,body,1,1.15,1);eyes();for(let a=0;a<5;a++)addMesh(g,geo.cone,mat(0xb6ff75),Math.cos(a*1.25)*.24,.48,Math.sin(a*1.25)*.24,.4,.5,.4);break;
 case 'bat':orb(0,.28,0,cfg.r,body,.8,1,.8);for(let x of [-1,1])addMesh(g,geo.cone,body,x*.25,.3,0,1.5,.55,.3).rotation.z=x*.4;eyes();horn(-.1,-.04,.5);horn(.1,-.04,.5);break;
 case 'ghost':orb(0,.35,0,cfg.r,body,.9,1.2,.9);orb(-.09,.4,-.17,.06,eye);orb(.09,.4,-.17,.06,eye);for(let x of [-.16,0,.16])addMesh(g,geo.cone,body,x,.06,.02,.5,.55,.5);break;
 case 'bomb':orb(0,.29,0,cfg.r,body);addMesh(g,geo.cyl,mat(0x323b36),0,.53,0,.5,.65,.5);addMesh(g,geo.cone,mat(0xffd166),.08,.73,0,.3,.5,.3);eyes();break;
 case 'ice':orb(0,.3,0,cfg.r,body,.9,1.1,.9);for(let a=0;a<6;a++){const h=addMesh(g,geo.cone,mat(0xd9fbff),Math.cos(a*Math.PI/3)*.22,.52,Math.sin(a*Math.PI/3)*.22,.45,.7,.45);h.rotation.z=Math.cos(a*Math.PI/3)*.4}eyes();break;
 case 'horn':orb(0,.32,0,cfg.r,body);eyes();horn(-.18,0,1.1);horn(.18,0,1.1);addMesh(g,geo.ring,mat(0xfff0a3),0,.32,0,1.4,1,1.4).rotation.x=Math.PI/2;break;
 case 'poison':orb(0,.28,0,cfg.r,body,1.1,1,1);eyes();for(let x of [-.2,0,.2])orb(x,.56,0,.1,mat(0xd4ff59));break;
 case 'blink':orb(0,.28,0,cfg.r,body,.75,1.3,.75);eyes();addMesh(g,geo.cone,mat(0xfff2bf),0,.62,0,.8,.65,.8);break;
 case 'aura':orb(0,.3,0,cfg.r,body);eyes();for(let r of [1.05,1.35])addMesh(g,geo.ring,mat(0xf1a8ff),0,.22,0,r,1,r).rotation.x=Math.PI/2;break;
 case 'leech':orb(0,.3,0,cfg.r,body,.8,1.25,.8);for(let x of [-.15,0,.15])addMesh(g,geo.cone,mat(0xffd0e8),x,.55,0,.45,.75,.45);eyes();break;
 case 'burrow':orb(0,.22,0,cfg.r,body,1.2,.65,1.2);addMesh(g,geo.cone,mat(0x795135),0,.45,0,.7,.8,.7);eyes();break;
 case 'crystal':orb(0,.3,0,cfg.r,body,.9,1.1,.9);for(let a=0;a<5;a++){const c=addMesh(g,geo.cone,mat(0xd7ffff),Math.cos(a*1.26)*.2,.55,Math.sin(a*1.26)*.2,.5,.95,.5);c.rotation.z=Math.cos(a*1.26)*.35}break;
 case 'gold':orb(0,.3,0,cfg.r,body,.9,1.05,.9);addMesh(g,geo.cone,mat(0xfff1a0),0,.57,0,.9,.8,.9);eyes();break;
 case 'dragon':orb(0,.3,0,cfg.r,body,1.15,1,1);horn(-.18,-.08,.7);horn(.18,-.08,.7);for(let x of [-1,1])addMesh(g,geo.cone,mat(0xffb15b),x*.3,.38,.05,1.4,.7,.45).rotation.z=x*.5;eyes();break;
 case 'necromancer':orb(0,.32,0,cfg.r,body,.9,1.15,.9);addMesh(g,geo.cone,mat(0x33264f),0,.73,0,1.3,1.2,1.3);addMesh(g,geo.rod,mat(0xd4a6ff),.33,.5,.02,.7,1.2,.7);orb(.33,.9,.02,.1,mat(0xd4a6ff));eyes();break;
 default:orb(0,.35,0,cfg.r,body,1.1,1.2,1.1);eyes();horn(-.2,0);horn(.2,0);
 }
 if(e.isBoss){const bossColors=[0xff416a,0x66d9ff,0xb58cff,0xffa64d,0x70e0a0,0xf26eae,0xe8e8f0,0xd9c35b,0x8ed7d0,0xff765e];const bc=mat(bossColors[e.bossVariant||0]);addMesh(g,geo.ring,bc,0,.82,0,1.18,.12,1.18);addMesh(g,geo.cone,bc,-.34,.9,0,.65,1.2,.65);addMesh(g,geo.cone,bc,.34,.9,0,.65,1.2,.65);if((e.bossVariant||0)%2===1)addMesh(g,geo.box,bc,0,.48,.28,1.25,.18,.18)}const hpBg=addMesh(g,geo.box,mat(0x17251c),0,1.08,0,.68,.065,.1);const hp=addMesh(g,geo.box,mats.hp,0,1.09,-.005,.66,.07,.08);g.userData.hp=hp;g.userData.hpBg=hpBg;
 g.scale.setScalar(1.28);enemyGroup.add(g);enemyMeshes.set(e,g);return g}

function syncEnemyMeshes(){for(const [e,g] of enemyMeshes){if(!enemies.includes(e)){enemyGroup.remove(g);enemyMeshes.delete(e)}}for(const e of enemies)if(!enemyMeshes.has(e))makeEnemy(e)}
function makeShot(b){const g=new THREE.Group(),color=mat(b.c),size=.09+.025*b.l,k=b.k||0;if(k===0){addMesh(g,new THREE.CylinderGeometry(.025,.045,.42,5),color,0,0,0);g.rotation.x=Math.PI/2}else if(k===1){addMesh(g,new THREE.SphereGeometry(size*1.45,8,6),color,0,0,0);const glow=addMesh(g,new THREE.SphereGeometry(size*2.1,6,4),mat(0xffa64d),0,0,0);glow.material.transparent=true;glow.material.opacity=.28}else if(k===3){addMesh(g,geo.cone,color,0,0,0,.65,1.6,.65);g.rotation.x=Math.PI/2}else if(k===5||k===8){addMesh(g,geo.cone,color,0,0,0,.55,1.8,.55);g.rotation.z=Math.PI/2}else if(k===6||k===10){addMesh(g,new THREE.SphereGeometry(size*1.6,7,5),color,0,0,0);addMesh(g,geo.cone,mat(0xffd166),0,.06,0,.55,1.5,.55)}else if(k===11){addMesh(g,new THREE.SphereGeometry(size*2.2,9,7),color,0,0,0);const ring=addMesh(g,geo.ring,mat(0xffffff),0,0,0,1.4,1,1.4);ring.rotation.x=Math.PI/2}else if(k===9){addMesh(g,geo.ring,color,0,0,0,.55,1,.55);g.rotation.x=Math.PI/2}else{addMesh(g,geo.sphere,color,0,0,0,size*1.2,size*1.2,size*1.2);if(b.l>=2){const halo=addMesh(g,geo.ring,mat(0xffffff),0,0,0,.75,1,.75);halo.rotation.x=Math.PI/2}}shotGroup.add(g);shotMeshes.set(b,g);return g}
function syncShotMeshes(){for(const [b,g] of shotMeshes){if(!shots.includes(b)){shotGroup.remove(g);shotMeshes.delete(b)}}for(const b of shots)if(!shotMeshes.has(b))makeShot(b)}
function fit(){
 const landscape=innerWidth>innerHeight;document.body.classList.toggle('landscape',landscape);
 const battle=document.body.classList.contains('battle-landscape')&&landscape;
 const availW=Math.max(220,innerWidth-14);const ids=['hud','waveControls','bar','soldierDeck','abilityBar','intermission','sel'];
 if(battle){
  /* ULTRA 0.2: the battlefield takes the whole screen; the orthographic frustum follows the screen aspect so nothing is stretched */
  const w=Math.max(200,Math.floor(innerWidth)),h=Math.max(150,Math.floor(innerHeight));
  $('wrap').style.width=w+'px';$('wrap').style.height=h+'px';cv.style.width=w+'px';cv.style.height=h+'px';renderer.setSize(w,h,false);
  /* ULTRA 0.3: the board fills ~97% of the width and ~94% of the height. The camera tilt is derived from the screen aspect so tiles stay square (no stretching, no cropped cells). */
  const aspect=w/h,halfW=(ROWS/2)/.97;let halfH=halfW/aspect;
  let sinF=2*halfH*.94/COLS;
  if(sinF>.97)sinF=.97;
  if(sinF<.5){sinF=.5;halfH=COLS*sinF/(2*.94);}
  const cosF=Math.sqrt(1-sinF*sinF),camD=25,hw=halfH*aspect;
  camera.left=-hw;camera.right=hw;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();camera.up.set(0,1,0);camera.position.set(COLS/2+camD*cosF,camD*sinF,ROWS/2);camera.lookAt(COLS/2,0,ROWS/2);
 }else if(landscape){
  const w=Math.floor(Math.min(innerWidth*.72,innerHeight*.94*ROWS/COLS));
  const h=Math.floor(w*COLS/ROWS);
  $('wrap').style.width=w+'px';$('wrap').style.height=h+'px';cv.style.width=w+'px';cv.style.height=h+'px';renderer.setSize(w,h,false);
  camera.left=-ROWS/2;camera.right=ROWS/2;camera.top=COLS/2;camera.bottom=-COLS/2;camera.updateProjectionMatrix();camera.up.set(0,1,0);camera.position.set(COLS/2+18,17,ROWS/2);camera.lookAt(COLS/2,0,ROWS/2);
  for(const id of ids)$(id).style.width='100%';
 }else{
  let used=0;for(const id of ids){const el=$(id);if(el&&getComputedStyle(el).display!=='none')used+=el.getBoundingClientRect().height}
  const gap=Math.max(0,ids.length-1)*5;const safe=(parseFloat(getComputedStyle(document.body).paddingTop)||0)+(parseFloat(getComputedStyle(document.body).paddingBottom)||0);
  const availH=Math.max(180,innerHeight-used-gap-safe-10);const h=Math.floor(Math.min(availH,availW*ROWS/COLS));const w=Math.floor(h*COLS/ROWS);
  $('wrap').style.width=w+'px';$('wrap').style.height=h+'px';cv.style.width=w+'px';cv.style.height=h+'px';renderer.setSize(w,h,false);
  camera.left=-COLS/2;camera.right=COLS/2;camera.top=ROWS/2;camera.bottom=-ROWS/2;camera.updateProjectionMatrix();camera.up.set(0,0,-1);camera.position.set(COLS/2,17,ROWS/2+10);camera.lookAt(COLS/2,0,ROWS/2);
  for(const id of ids)$(id).style.width=Math.min(availW,760)+'px';
 }
 placeHeart();
}
function placeHeart(){try{const h=$('heartHud');if(!h||!pts.length)return;const bl=document.body.classList.contains('battle-landscape')&&innerWidth>innerHeight;const p=pts[pts.length-1];let pz=p[1];if(pz<0)pz=.45;else if(bl&&pz>ROWS)pz=ROWS-.35;const v=new THREE.Vector3(p[0],0,pz);camera.updateMatrixWorld(true);v.project(camera);const w=parseFloat(cv.style.width)||cv.clientWidth,hh=parseFloat(cv.style.height)||cv.clientHeight;let x=(v.x*.5+.5)*w,y=(-v.y*.5+.5)*hh;x=Math.max(34,Math.min(w-34,x));y=Math.max(16,Math.min(hh-16,y));h.style.left=x+'px';h.style.top=y+'px';if(!bl){const ls=$('leaderSkill');if(ls){if(x<w*.5){ls.style.left='auto';ls.style.right='8px'}else{ls.style.left='8px';ls.style.right='auto'}}}}catch(e){}}
window.addEventListener('resize',fit);
function reset(){pendingAbilityTarget=null;stageGems=0;lifeLostThisStage=false;towers=[];enemies=[];shots=[];soldiers=[];soldierMeshes.forEach(m=>{enemyGroup.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})});soldierMeshes=[];unitBuild=null;bossRewarded=false;sessionKills=0;money=(stage.bonus||gameMode==='boss')?300:150;lives=gameMode==='challenge'?10:maxLives();challengeBreaches=0;wave=0;leaderCooldown=0;spawnQ=[];spawnT=0;active=false;intermissionTimer=0;$('intermission').style.display='none';speed=1;build=null;sel=null;mv=null;over=false;$('ov').style.display='none';$('nw').classList.remove('speed-mode');$('nw').textContent='▶ بدء الجولة 1';buildWorld();ui()}
function startWave(){if(active||over)return;jsSound('wave');intermissionTimer=0;$('intermission').style.display='none';fit();wave++;{const rp=$('wv').parentElement;if(rp){rp.classList.remove('pop');void rp.offsetWidth;rp.classList.add('pop')}}spawnQ=[];if(stage.bonus){const n=9+wave*5;for(let i=0;i<n;i++)spawnQ.push(10+Math.floor(Math.random()*13));spawnQ.push(23);if(wave===stage.waves)spawnQ.push(22,22);active=true;spawnT=0;ui();return}const unlocked=Math.min(ET.length-(gameMode==='boss'?1:0),(gameMode==='survival'||gameMode==='challenge')?4+Math.floor(wave/2):4+Math.floor((si+1)/2));const count=gameMode==='challenge'?Math.max(8,Math.floor(7+wave*1.45)):gameMode==='survival'?Math.min(90,7+Math.min(wave,40)*2+Math.floor(si/4)):7+wave*2+Math.floor(si/4);for(let i=0;i<count;i++){let k;if(gameMode!=='boss'&&i===count-1&&(wave%3===0||wave===stage.waves))k=Math.min(23,Math.floor(si/2)+5);else if(i%7===6)k=Math.floor(Math.random()*Math.min(unlocked,16));else k=Math.floor(Math.random()*unlocked);spawnQ.push(k)}if(wave===stage.waves&&gameMode!=='boss'){spawnQ.push(Math.min(23,Math.floor(si/2)+5));if(si>=15)spawnQ.push(23);else if(gameMode==='campaign'&&(si+1)%10===0)spawnQ.push(23)}if(gameMode==='boss')spawnQ.push(23);active=true;spawnT=0;ui()}
function end(win){pendingAbilityTarget=null;renderAbilityBar();$('gm').textContent='خريطة المستويات';jsSound(win?'win':'lose');over=true;saveMeta();if(win){bumpDailyOnly('wins');if(gameMode==='campaign'&&!stage.bonus){extra.ach.wins=(extra.ach.wins||0)+1;bumpAchievement('campaignWins');markUniqueAchievement('campaign',si)}else if(gameMode==='boss')markUniqueAchievement('boss',si);else if(gameMode==='challenge')markUniqueAchievement('challenge',si);if(!lifeLostThisStage){extra.ach.clean=(extra.ach.clean||0)+1;bumpAchievement('noDamageWins')}extra.coins+=25+Math.floor((si+1)/5)*5;extra.unitPoints=(extra.unitPoints||0)+((stage.bonus||gameMode==='boss')?3:1);saveExtra();saveMeta();refreshHomeProfile();toast((stage.bonus||gameMode==='boss')?'🏆 +3 نقاط تطوير للجنود':'🏆 +1 نقطة تطوير للجنود')}const next=$('next');
 if(gameMode==='survival'||gameMode==='challenge'){if(gameMode==='challenge'){$('t').textContent='انتهى وضع التحدي';$('s').textContent='صمدت '+wave+' جولات وقتلت '+sessionKills+' وحشاً؛ وصل '+challengeBreaches+' وحوش إلى النهاية. سجل محاولتك وجرّب خريطة جديدة.';$('next').style.display='none';showOv();ui();return}extra.coins+=Math.max(10,wave*4);saveExtra();{const sb=modeProgress.survBest=modeProgress.survBest||{};if(wave>(sb[si]||0))sb[si]=wave;saveModeProgress()}$('t').textContent='انتهى طور البقاء';$('s').textContent='صمدت '+wave+' جولة · مكافأتك '+Math.max(10,wave*4)+' عملة إضافية · أفضل صمود محفوظ';$('next').style.display='none';showOv();ui();return}if(gameMode!=='campaign'){if(win&&Number(modeProgress[gameMode]||0)<si+1){modeProgress[gameMode]=si+1;saveModeProgress()}const max=MODE_STAGES[gameMode].length-1;$('t').textContent=win?'انتصار في '+stage.n+'!':'انتهت المحاولة';$('s').textContent=win?(si<max?'انفتحت المرحلة التالية ضمن هذا الطور.':'أنهيت جميع مراحل هذا الطور!'):(gameMode==='challenge'&&lives<=0?'نفدت القلوب الاثنين في طور التحدي. جرّب توزيعاً أفضل ثم أعد المحاولة.':'وصلت للجولة '+wave+'؛ جرّب توزيعاً أفضل ثم أعد المحاولة.');$('next').style.display=win&&si<max?'block':'none';$('next').onclick=()=>playMode(Math.min(si+1,max));$('gm').textContent='خريطة '+({challenge:'التحدي',boss:'الزعماء'}[gameMode]||'البقاء');showOv();ui();return}if(stage.bonus){let reward=0;if(win&&!bonusDone.includes(stage.k)){reward=30+Math.floor(Math.random()*41);gems+=reward;bonusDone.push(stage.k);saveMeta()}
  $('t').textContent=win?'هزمت الوحوش! 👹':'انتهت المحاولة';
  $('s').textContent=win?(reward?'ربحت '+(reward+stageGems)+' 💎':'سبق أن أنهيتها؛ الجائزة تُمنح مرة واحدة فقط.'):'الوحوش كانت أقوى. يمكنك المحاولة مرة أخرى أو متابعة المستويات.';
  const nx=(stage.k+1)*10;next.style.display=win&&nx<STAGES.length?'block':'none';next.onclick=()=>play(Math.min(nx,STAGES.length-1));showOv();ui();return}
 $('t').textContent=win?'فزت بالمستوى '+(si+1)+'! 🎉':'انتهت المحاولة';
 if(win&&prog<si+1){prog=Math.min(si+1,STAGES.length);try{localStorage.setItem('td-prog',String(prog))}catch{}}
 if(win){try{const relics=Number(localStorage.getItem('td-relics')||0)+Math.max(1,Math.floor((si+1)/5)+1);localStorage.setItem('td-relics',String(relics));}catch{}}
 const last=si>=STAGES.length-1;next.style.display=win&&!last?'block':'none';next.onclick=()=>play(Math.min(si+1,STAGES.length-1));
 $('s').textContent=win?(last?'أسطورة! أنهيت كل المستويات!':'انفتح المستوى '+(si+2)+'!'+((si+1)%10===0?' وانفتحت مرحلة وحش اختيارية 👹 على الخريطة.':'')):'وصلت للجولة '+wave+'. غيّر توزيع الأبراج وطوّرها وحاول من جديد.';
 showOv()}
const stat=t=>({dmg:TT[t.k].dmg*(1+.62*(t.l-1))*(1+(extra.perm||0)*.08),r:TT[t.k].r+.22*(t.l-1),rate:TT[t.k].rate*Math.pow(.9,t.l-1)});const upCost=t=>Math.round(TT[t.k].cost*(.72+.28*t.l));
function useLeaderSkill(){
 if(over||$('lm').style.display==='flex'||leaderCooldown>0)return;
 const targets=enemies.filter(e=>!e.dead);
 if(!targets.length){$('hint').textContent='لا يوجد أعداء حالياً؛ احتفظ بقدرة القائد للجولة القادمة';return}
 for(const e of targets){let damage=Math.max(24,ET[e.k].hp*.42),cfg=ET[e.k];if(cfg.ability==='armor')damage*=.58;if(cfg.ability==='evasive')damage*=.78;if(cfg.ability==='shield'&&e.shieldHp>0){const blocked=Math.min(e.shieldHp,damage*.65);e.shieldHp-=blocked;damage-=blocked}if(enemies.some(o=>o!==e&&!o.dead&&ET[o.k].ability==='protect'&&Math.hypot(o.x-e.x,o.y-e.y)<1.65))damage*=.68;e.hp-=damage;e.heroSlow=2.2;if(e.hp<=0&&!e.dead){e.dead=true;const bounty=Math.round(ET[e.k].rew*stage.rw);money+=bounty;sessionKills++;extra.ach.kills=(extra.ach.kills||0)+1;bumpAchievement('kills');bumpAchievement('goldCollected',bounty);if(ET[e.k].ability==='gold'){money+=15;bumpAchievement('goldCollected',15)}if(e.isBoss){bumpAchievement('bossKills');if(!bossRewarded){bossRewarded=true;gems+=25;stageGems+=25;money+=100;bumpAchievement('goldCollected',100);extra.ach.boss=(extra.ach.boss||0)+1;toast('👑 هزمت الزعيم! +25 💎 +100 🪙');saveMeta();saveExtra()}}if(ET[e.k].ability==='split'&&!e.splitDone){e.splitDone=true;for(let j=0;j<2;j++)enemies.push({k:j,d:Math.max(0,e.d-.12),hp:ET[j].hp*.65,max:ET[j].hp*.65,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}if(ET[e.k].ability==='summon'){for(let j=0;j<2;j++)enemies.push({k:1,d:Math.max(0,e.d-.18),hp:ET[1].hp,max:ET[1].hp,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}}}
 const defeated=targets.filter(e=>e.dead).length;
 leaderCooldown=22;
 $('hint').textContent='⚔️ ضربة القائد! أصابت '+targets.length+' أعداء وأبطأتهم';
 ui();draw3d();
}
$('leaderSkill').onclick=useLeaderSkill;
function update(dt){
 if(intermissionTimer>0&&!active&&!over){intermissionTimer=Math.max(0,intermissionTimer-dt/Math.max(speed,1));updateIntermission();if(intermissionTimer<=0)startWave()}
 if(leaderCooldown>0)leaderCooldown=Math.max(0,leaderCooldown-dt);
 if(spawnQ.length){spawnT-=dt;if(spawnT<=0){const k=spawnQ.shift(),cfg=ET[k],isBoss=k===23&&(stage.bonus||gameMode==='boss'||gameMode==='survival'||(gameMode==='campaign'&&(si+1)%10===0)),bossScale=isBoss?(gameMode==='boss'?1:1.8+Math.floor(si/10)*.22):1,waveHpScale=gameMode==='survival'?1+Math.min(wave-1,45)*.08:gameMode==='challenge'?1+.24*(wave-1)+Math.pow(Math.max(0,wave-1)/10,1.12): (isBoss&&gameMode==='boss'?1+.10*(wave-1):1+.24*(wave-1)),stageHpScale=isBoss&&gameMode==='boss'?(stage.bossHp||stage.hp):stage.hp,hp=cfg.hp*waveHpScale*stageHpScale*bossScale;const edge=Math.floor(Math.random()*4),spawnPoint=edge===0?[-.4,Math.random()*ROWS]:edge===1?[COLS+.4,Math.random()*ROWS]:edge===2?[Math.random()*COLS,-.4]:[Math.random()*COLS,ROWS+.4];enemies.push({k,d:0,hp,max:hp,x:gameMode==='survival'?spawnPoint[0]:0,y:gameMode==='survival'?spawnPoint[1]:0,id:Math.random(),t:0,healT:0,shieldHp:(cfg.ability==='shield'||isBoss)?hp*(gameMode==='boss'&&isBoss?.18:.3):0,splitDone:false,isBoss,bossVariant:Math.floor(si/10)%10,bossHeal:0});jsSound('spawn');spawnT=Math.max(.22,.62-si*.004)}}
 for(const e of enemies){if(e.dead)continue;const cfg=ET[e.k];e.t+=dt;let move=cfg.s*PATH_K*(gameMode==='challenge'?1+Math.min(1.2,Math.max(0,wave-1)*.025):1);
 if(e.heroSlow>0){move*=.28;e.heroSlow=Math.max(0,e.heroSlow-dt)}
 if(cfg.ability==='dash'&&Math.floor(e.t/2)%2===1)move*=2.2;if(cfg.ability==='haste')move*=1.05;
 if(gameMode==='survival'){const dx=COLS/2-e.x,dy=ROWS/2-e.y,dist=Math.hypot(dx,dy)||1;e.x+=dx/dist*move*dt;e.y+=dy/dist*move*dt;e.d+=move*dt;}else{e.d+=move*dt;[e.x,e.y]=pos(Math.min(e.d,total));}
 if((cfg.ability==='regen'||e.isBoss)&&e.hp<e.max){const healRate=e.isBoss?(gameMode==='boss'?.008:.018):.035;e.hp=Math.min(e.max,e.hp+e.max*healRate*dt)}
 if(e.isBoss&&e.shieldHp<=0&&e.t-(e.bossHeal||0)>(gameMode==='boss'?18:14)){e.bossHeal=e.t;e.shieldHp=e.max*(gameMode==='boss'?.04:.08)}
 if(cfg.ability==='heal'&&e.t-(e.healT||0)>1.2){e.healT=e.t;for(const other of enemies)if(other!==e&&!other.dead&&Math.hypot(other.x-e.x,other.y-e.y)<1.8)other.hp=Math.min(other.max,other.hp+other.max*.08)}
 if((gameMode==='survival'?Math.hypot(e.x-COLS/2,e.y-ROWS/2)<=1.2:e.d>=total)&&!e.dead){e.dead=true;if(gameMode==='challenge'){challengeBreaches+=cfg.ability==='bomb'?2:1;lives=Math.max(0,10-challengeBreaches);if(challengeBreaches>=10){lifeLostThisStage=true;ui();end(false);return}}else lives-=cfg.ability==='bomb'?2:1;lifeLostThisStage=true;ui();if(gameMode!=='challenge'&&lives<=0){end(false);return}}
 }
 soldiers=soldiers.filter(u=>!u.dead);
 soldierMeshes=soldiers.map(u=>u.mesh).filter(Boolean);
 for(const t of towers){let slow=1;for(const e of enemies){const a=ET[e.k].ability,dist=Math.hypot(e.x-t.x-.5,e.y-t.y-.5);if((a==='frost'||a==='poison')&&dist<1.55)slow=Math.min(slow,.58)}t.cd-=dt*slow;let best=null;const st=stat(t);for(const e of enemies){if(e.dead)continue;const cfg=ET[e.k];if(cfg.ability==='stealth'&&e.t%4>2.2)continue;if(Math.hypot(e.x-t.x-.5,e.y-t.y-.5)<=st.r){const p=t.priority||'first';if(!best){best=e}else if(p==='boss'){if((e.isBoss&&!best.isBoss)||(e.isBoss===best.isBoss&&e.d>best.d))best=e}else if((p==='first'&&e.d>best.d)||(p==='last'&&e.d<best.d)||(p==='strong'&&e.max>best.max)||(p==='weak'&&e.hp<best.hp))best=e}}if(best){t.aim=Math.atan2(-(best.x-(t.x+.5)),-(best.y-(t.y+.5)));if(t.cd<=0){jsSound(TT[t.k].kind);shots.push({x:t.x+.5,y:t.y+.5,e:best,tx:best.x,ty:best.y,dmg:st.dmg,spl:t.k===1||t.k===6||t.k===11,c:TT[t.k].color,l:t.l,k:t.k});t.cd=st.rate}}}
 // Soldier combat is reserved for the dedicated soldiers mode.
 for(const b of shots){if(b.e.dead&&!b.spl){b.gone=true;continue}const tx=b.spl?b.tx:b.e.x,ty=b.spl?b.ty:b.e.y,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy),m=9*dt;if(d<=m){const hit=b.spl?enemies.filter(e=>!e.dead&&Math.hypot(e.x-tx,e.y-ty)<=(b.k===11?1.65:1.25)):(b.e.dead?[]:[b.e]);for(const e of hit){let damage=b.dmg,cfg=ET[e.k];if(cfg.ability==='armor')damage*=.58;if(cfg.ability==='evasive')damage*=.78;if(cfg.ability==='shield'&&e.shieldHp>0){const blocked=Math.min(e.shieldHp,damage*.65);e.shieldHp-=blocked;damage-=blocked}if(enemies.some(o=>o!==e&&!o.dead&&ET[o.k].ability==='protect'&&Math.hypot(o.x-e.x,o.y-e.y)<1.65))damage*=.68;e.hp-=damage;if(e.hp<=0&&!e.dead){e.dead=true;money+=Math.round(cfg.rew*stage.rw);sessionKills++;extra.ach.kills=(extra.ach.kills||0)+1;bumpAchievement('kills');bumpAchievement('goldCollected',Math.round(cfg.rew*stage.rw));if(e.isBoss){bumpAchievement('bossKills');if(!bossRewarded){bossRewarded=true;gems+=25;stageGems+=25;money+=100;extra.ach.boss=(extra.ach.boss||0)+1;bumpAchievement('goldCollected',100);toast('👑 هزمت الزعيم! +25 💎 +100 🪙');saveMeta();saveExtra()}}if(cfg.ability==='split'&&!e.splitDone){e.splitDone=true;for(let j=0;j<2;j++)enemies.push({k:j,d:Math.max(0,e.d-.12),hp:ET[j].hp*.65,max:ET[j].hp*.65,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}if(cfg.ability==='summon'){for(let j=0;j<2;j++)enemies.push({k:1,d:Math.max(0,e.d-.18),hp:ET[1].hp,max:ET[1].hp,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}if(cfg.ability==='gold'){money+=15;bumpAchievement('goldCollected',15);}ui()}}b.gone=true}else{b.x+=dx/d*m;b.y+=dy/d*m}}
 enemies=enemies.filter(e=>!e.dead);shots=shots.filter(b=>!b.gone);if(active&&!spawnQ.length&&!enemies.length){active=false;money+=25+wave*6;bumpAchievement('goldCollected',25+wave*6);bumpAchievement('wavesCleared');if(gameMode!=='challenge'){const gg=gemRoll();gems+=gg;stageGems+=gg;saveMeta();jsSound('gem')}else if(wave%10===0){const block=Math.floor(wave/10),reward=block*5;gems+=reward;stageGems+=reward;saveMeta();jsSound('gem');toast('🏆 صمدت '+wave+' جولة · +'+reward+' 💎')}else{saveMeta();toast('✅ انتهت الجولة '+wave)}if(wave>=stage.waves&&gameMode!=='survival'&&gameMode!=='challenge'){$('intermission').style.display='none';end(true)}else{intermissionTimer=15;$('intermission').style.display='flex';renderSoldierDeck();updateIntermission();fit()}ui()}
}
function draw3d(){syncTowerMeshes();syncEnemyMeshes();syncShotMeshes();soldiers.forEach((u,i)=>{if(soldierMeshes[i]){soldierMeshes[i].position.x=u.x+.5;soldierMeshes[i].position.z=u.y+.5;soldierMeshes[i].rotation.y=Math.sin(tm*3+i)*.08;const ratio=Math.max(0,Math.min(1,u.hp/u.max));if(u.hpBarFill){u.hpBarFill.scale.x=.52*ratio;u.hpBarFill.position.x=-(.52*(1-ratio))/2;u.hpBarFill.material.color.setHex(ratio>.5?0x37d8f4:ratio>.22?0x6cbcff:0x987bff)}}});for(const [t,g] of towerMeshes){g.rotation.y=(t.aim||0);g.userData.rangeRing.visible=t===sel;g.userData.rangeRing.scale.set(stat(t).r,stat(t).r,1);const marker=g.userData.marker;marker.visible=t===sel||t===mv;if(t===sel){marker.material.color.setHex(0x6cf0c4);marker.scale.setScalar(1.03+Math.sin(tm*4)*.025)}else if(t===mv){marker.material.color.setHex(0xffd166)}}for(const [e,g] of enemyMeshes){g.position.set(e.x,0,e.y);g.rotation.y=Math.sin(tm*3+e.d)*.12;if(ET[e.k].ability==='stealth')g.visible=e.t%4<2.2;else g.visible=true;if(ET[e.k].ability==='shield')g.scale.setScalar(e.shieldHp>0?1.04:1);if(e.isBoss){g.scale.setScalar(1.48);g.rotation.y=Math.sin(tm*1.7)*.2;}const ratio=Math.max(0,e.hp/e.max);g.userData.hp.scale.x=Math.max(.01,.56*ratio);g.userData.hp.position.x=-(.56*(1-ratio))/2;g.userData.hp.material.color.setHex(ratio>.5?0x60e08a:ratio>.25?0xffd166:0xff7185)}for(const [b,g] of shotMeshes){g.position.set(b.x,.48,b.y);g.position.y=.42+Math.sin(tm*15+b.x)*.04}renderer.render(scene,camera)}
function ui(){renderSoldierDeck();const skill=$('leaderSkill');if(skill){skill.disabled=leaderCooldown>0;skill.textContent=leaderCooldown>0?'⚔️ القائد '+Math.ceil(leaderCooldown)+'ث':'⚔️ ضربة القائد'}$('lv').textContent=lives;$('wv').textContent=wave>0?'جولة '+wave:'';{const rp=$('wv').parentElement;if(rp)rp.style.display=wave>0?'':'none'}$('mn').textContent=Math.floor(money);$('gemCount').textContent=gems;if($('homeGems'))$('homeGems').textContent=gems;TT.forEach((t,i)=>{const b=$('tower-'+i);if(b){b.classList.toggle('on',build===i);b.disabled=money<t.cost&&build!==i;if(window.__jungleChosenTowers){const allowed=window.__jungleChosenTowers.includes(i);b.classList.toggle('tower-hidden',!allowed);b.hidden=!allowed;b.style.display=allowed?'':'none';}else{b.hidden=false;b.style.display='';}}});$('nw').style.display=active?'none':'block';$('nw').textContent=intermissionTimer>0?'▶ بدء الجولة التالية':'▶ بدء الجولة '+(wave+1);$('nw').title=stage.bonus?'مرحلة الوحش':stage.n;const speeds=$('speedChoices');if(speeds){speeds.style.display=active?'flex':'none';speeds.querySelectorAll('[data-speed]').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.speed)===speed)})}$('hint').textContent=active?'الجولة شغّالة — يمكنك بناء الدفاعات وتطويرها أثناء الهجوم':'اختر دفاعًا ثم اضغط على خانة أرض فاضية بجانب الطريق';$('nw').disabled=over;const s=$('sel');if(mv){s.innerHTML='<span>اضغط على خانة أرض فاضية لنقل البرج</span><button id="cx">إلغاء</button>';$('cx').onclick=()=>{mv=null;ui();draw3d()}}else if(sel){const c=upCost(sel),max=sel.l>=5;s.innerHTML='<span>'+TT[sel.k].n+' · المستوى '+sel.l+' · الهدف: '+({first:'الأقرب للنهاية',last:'الأبعد',strong:'الأقوى',weak:'الأضعف',boss:'الزعماء أولاً'}[sel.priority||'first'])+'</span><button class="priority" id="pr">تغيير الهدف</button><button class="upgrade" id="up" '+(max||money<c?'disabled':'')+'>'+(max?'أعلى مستوى':'ترقية '+c+' 🪙')+'</button><button class="move" id="mv">نقل</button><button class="sell" id="sl">بيع +'+Math.floor(sel.inv/2)+' 🪙</button>';$('pr').onclick=()=>{const order=['first','strong','weak','last','boss'];sel.priority=order[(order.indexOf(sel.priority||'first')+1)%order.length];ui();draw3d()};$('up').onclick=()=>{if(sel&&sel.l<5&&money>=c){money-=c;sel.inv+=c;sel.l++;bumpAchievement('towerUpgrades');if(sel.l===5)bumpAchievement('maxTower');syncTowerMeshes();ui();draw3d()}};$('mv').onclick=()=>{mv=sel;build=null;ui();draw3d()};$('sl').onclick=()=>{money+=Math.floor(sel.inv/2);bumpAchievement('goldCollected',Math.floor(sel.inv/2));towers=towers.filter(q=>q!==sel);sel=null;syncTowerMeshes();ui();draw3d()}}else s.innerHTML='<span>'+(build!==null?'اضغط على خانة فاضية لبناء '+TT[build].n:'الدفاعات بالأعلى · طوّر الأبراج بالذهب حتى المستوى الخامس')+'</span>';$('sel').classList.toggle('act',!!sel||build!==null||!!mv);syncTowerMeshes()}
function cellFromEvent(ev){const r=cv.getBoundingClientRect();pointer.x=((ev.clientX-r.left)/r.width)*2-1;pointer.y=-(((ev.clientY-r.top)/r.height)*2-1);raycaster.setFromCamera(pointer,camera);const hit=new THREE.Vector3();if(!raycaster.ray.intersectPlane(groundPlane,hit))return{x:-1,y:-1};return{x:Math.floor(hit.x),y:Math.floor(hit.z)}}
cv.addEventListener('pointerdown',ev=>{ev.preventDefault();try{audioCtx();jsAudioPanel()}catch(e){}if(over||$('lm').style.display==='flex')return;const {x,y}=cellFromEvent(ev);if(x<0||x>=COLS||y<0||y>=ROWS)return;if(pendingAbilityTarget===1||pendingAbilityTarget===3){resolveMeteorTarget(x,y);return}if(unitBuild){unitBuild=null;return}const t=towers.find(t=>t.x===x&&t.y===y);if(mv){if(!t&&!road.has(x+','+y)){mv.x=x;mv.y=y;mv.pop=1}sel=mv;mv=null;ui();draw3d();return}if(t){sel=t;jsSound('select');build=null}else if(build!==null&&!road.has(x+','+y)&&money>=TT[build].cost){money-=TT[build].cost;jsSound('build');const n={x,y,k:build,l:1,cd:0,inv:TT[build].cost,aim:0,priority:'first'};towers.push(n);bumpAchievement('towersBuilt');sel=null;build=null;syncTowerMeshes();draw3d()}else sel=null;ui();draw3d()});
const towerDeck=$('towerDeck');TT.forEach((t,i)=>{const b=document.createElement('button');b.id='tower-'+i;b.innerHTML='<span class="ico">'+t.icon+'</span><span>'+t.n+'</span><span class="sub">'+t.cost+' 🪙</span>';b.onclick=()=>{build=build===i?null:i;sel=null;mv=null;ui();draw3d()};towerDeck.appendChild(b)});$('nw').onclick=()=>{if(over||active)return;startWave()};document.querySelectorAll('#speedChoices [data-speed]').forEach(b=>b.onclick=()=>{speed=Math.max(1,Math.min(5,Number(b.dataset.speed)||1));ui()});$('go').onclick=()=>gameMode!=='campaign'?playMode(si):(stage.bonus?playBonus(stage.k):play(si));$('mb').onclick=()=>{if(gameMode==='challenge'){if(inGame&&!over){$('lm').style.display='flex';$('lm').querySelector('h2').textContent='🎯 التحدي · إيقاف مؤقت';$('lm').querySelector('p').textContent='وضع التحدي لا يحتوي على قائمة خرائط. يمكنك العودة للمعركة أو إنهاء المحاولة.';$('stageList').innerHTML='';$('closeMap').textContent='↩️ العودة للمعركة';$('leaveToHome').textContent='🏠 إنهاء المحاولة والعودة';}else{return}}else openMap()};$('closeMap').onclick=closeMapScreen;$('leaveToHome').textContent='🏠 العودة إلى الرئيسية';$('leaveToHome').onclick=()=>{if(gameMode==='challenge'&&inGame&&!over){over=true;active=false;spawnQ=[];intermissionTimer=0;pendingAbilityTarget=null;renderAbilityBar();saveMeta();$('t').textContent='انتهت محاولة التحدي';$('s').textContent='صمدت '+wave+' جولات · قتلت '+sessionKills+' وحشاً · الاختراقات '+challengeBreaches+'/10. مكافآت الجواهر عن كل 10 جولات محفوظة.';$('next').style.display='none';$('gm').textContent='العودة إلى الرئيسية';$('ov').style.display='flex';toast('تم إنهاء محاولة التحدي وحفظ السكور والجواهر');}battleOrientation(false);$('lm').style.display='none';active=false;intermissionTimer=0;speed=1;pendingAbilityTarget=null;renderAbilityBar();inGame=false;refreshHomeProfile();$('splash').style.display='flex';};$('gm').onclick=()=>{openMap();$('leaveToHome').textContent='🏠 العودة إلى الرئيسية';};
let inGame=false;
function battleOrientation(on){document.body.classList.toggle("battle-landscape",!!on);try{if(window.AndroidGame&&AndroidGame.setBattleOrientation)AndroidGame.setBattleOrientation(!!on);else if(on&&screen.orientation&&screen.orientation.lock)screen.orientation.lock("landscape").catch(()=>{});else if(!on&&screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}}
function closeMapScreen(){$('lm').style.display='none';if(!inGame){battleOrientation(false)}if(!inGame){refreshHomeProfile();$('splash').style.display='flex'}}
function openMap(){
 if(gameMode==='challenge'){if(inGame&&!over){$('lm').style.display='flex';$('lm').querySelector('h2').textContent='🎯 التحدي · إيقاف مؤقت';$('lm').querySelector('p').textContent='وضع التحدي لا يحتوي على قائمة خرائط. يمكنك العودة للمعركة أو إنهاء المحاولة.';$('stageList').innerHTML='';$('closeMap').textContent='↩️ العودة للمعركة';$('leaveToHome').textContent='🏠 إنهاء المحاولة والعودة';return;}else{return}}
 const list=$('stageList');list.innerHTML='';{const mg=$('mapGems');if(mg)mg.textContent=gems}
 if(gameMode==='campaign'){
  $('lm').querySelector('h2').textContent='🗺️ خريطة المستويات';$('lm').querySelector('p').innerHTML='تقدمك في الحملة · 💎 <b id="mapGems">'+gems+'</b>';
  STAGES.forEach((st,i)=>{const ok=i<=prog,b=document.createElement('button');b.className='stage '+(i<prog?'done':'')+(ok?'':' lock');b.disabled=!ok;b.innerHTML='<b>'+(ok?(i<prog?'✅ ':'🌿 '):'🔒 ')+'المستوى '+(i+1)+'</b><small>'+st.n.split(' · ')[1]+' · '+st.waves+' جولات</small>';b.onclick=()=>play(i);list.appendChild(b);
   if((i+1)%10===0&&(i+1)/10<=BONUS.length){const k=(i+1)/10-1,ok2=prog>=i+1,done=bonusDone.includes(k),bb=document.createElement('button');bb.className='stage bonus'+(done?' done':'')+(ok2?'':' lock');bb.disabled=!ok2;bb.innerHTML='<b>'+(ok2?'👹 ':'🔒 ')+'مرحلة الوحش '+(k+1)+' (اختيارية)</b><small>شوطان · تبدأ بـ 300 🪙 · '+(done?'✅ تم استلام الجائزة':'جائزة 30–70 💎')+'</small>';bb.onclick=()=>playBonus(k);list.appendChild(bb)}});
 }else{
  const names={survival:'🌊 خريطة البقاء',challenge:'🎯 خريطة التحدي',boss:'👑 خريطة الزعماء'};const p=Number(modeProgress[gameMode]||0);$('lm').querySelector('h2').textContent=names[gameMode]||'خريطة الطور';$('lm').querySelector('p').innerHTML='تقدم مستقل لهذا الطور · 💎 <b id="mapGems">'+gems+'</b>';
  MODE_STAGES[gameMode].forEach((st,i)=>{const ok=i<=p,b=document.createElement('button');b.className='stage '+(i<p?'done':'')+(ok?'':' lock');b.disabled=!ok;b.innerHTML='<b>'+(i<p?'✅ ':ok?'🌿 ':'🔒 ')+st.n+'</b><small>'+(st.waves>=999?'∞ جولات'+((modeProgress.survBest&&modeProgress.survBest[i])?' · أفضل '+modeProgress.survBest[i]:''):st.waves+' جولات')+' · خريطة خاصة</small>';b.onclick=()=>playMode(i);list.appendChild(b)});
 }
 $('lm').style.display='flex';const cur=list.querySelector('.stage:not(.lock):not(.done)');if(cur)cur.scrollIntoView({block:'center'});
}
let chosenTowers=new Set(), boughtAbilities=new Set();
const abilityCosts=[5,6,4,5], abilityNames=['❄️ جليد','☄️ نيزك','💚 علاج','⚡ صاعقة'];
let pendingAbilityTarget=null;
function useAbility(i){
 if(over||!abilityStock[i]||$('lm').style.display==='flex')return;
 if(i===1||i===3){if(!enemies.some(e=>!e.dead)){toast('لا يوجد أعداء لاستهدافهم');return}pendingAbilityTarget=i;renderAbilityBar();toast(i===1?'☄️ اختر مكان سقوط النيزك على الخريطة':'⚡ اختر مكان الصاعقة على الخريطة');return}
 const kill=e=>{if(!e.dead){e.dead=true;const bounty=Math.round(ET[e.k].rew*stage.rw);money+=bounty;sessionKills++;extra.ach.kills=(extra.ach.kills||0)+1;bumpAchievement('kills');bumpAchievement('goldCollected',bounty);if(ET[e.k].ability==='gold'){money+=15;bumpAchievement('goldCollected',15)}if(e.isBoss)bumpAchievement('bossKills')}};
 const hurt=d=>enemies.forEach(e=>{if(e.dead)return;e.hp-=d;if(e.hp<=0)kill(e)});
 if(i===0){if(!enemies.length)return;enemies.forEach(e=>{e.heroSlow=4.5})}
 else if(i===2){if(lives>=maxLives())return;lives=Math.min(maxLives(),lives+3)}
 else{if(!enemies.length)return;hurt(45)}
 jsSound('ability');bumpAchievement('abilitiesUsed');abilityStock[i]--;saveMeta();renderAbilityBar();ui();draw3d()}
function resolveMeteorTarget(x,y){
 if(pendingAbilityTarget!==1&&pendingAbilityTarget!==3)return false;
 const ability=pendingAbilityTarget,radius=ability===1?2.6:1.9,damage=ability===1?80:45,targets=enemies.filter(e=>!e.dead&&Math.hypot(e.x-x-.5,e.y-y-.5)<=radius);
 if(!targets.length){toast('ما في أعداء ضمن منطقة الضربة؛ اختر مكاناً أقرب أو ألغِ الاستهداف');renderAbilityBar();return true}
 const kill=e=>{if(!e.dead){e.dead=true;const bounty=Math.round(ET[e.k].rew*stage.rw);money+=bounty;sessionKills++;extra.ach.kills=(extra.ach.kills||0)+1;bumpAchievement('kills');bumpAchievement('goldCollected',bounty);if(ET[e.k].ability==='gold'){money+=15;bumpAchievement('goldCollected',15)}if(e.isBoss){bumpAchievement('bossKills');if(!bossRewarded){bossRewarded=true;gems+=25;stageGems+=25;money+=100;bumpAchievement('goldCollected',100);extra.ach.boss=(extra.ach.boss||0)+1;toast('👑 هزمت الزعيم! +25 💎 +100 🪙');saveMeta();saveExtra()}}if(ET[e.k].ability==='split'&&!e.splitDone){e.splitDone=true;for(let j=0;j<2;j++)enemies.push({k:j,d:Math.max(0,e.d-.12),hp:ET[j].hp*.65,max:ET[j].hp*.65,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}if(ET[e.k].ability==='summon'){for(let j=0;j<2;j++)enemies.push({k:1,d:Math.max(0,e.d-.18),hp:ET[1].hp,max:ET[1].hp,x:e.x,y:e.y,t:0,healT:0,shieldHp:0,splitDone:true})}}};
 targets.forEach(e=>{let hit=damage,cfg=ET[e.k];if(cfg.ability==='armor')hit*=.58;if(cfg.ability==='evasive')hit*=.78;if(cfg.ability==='shield'&&e.shieldHp>0){const blocked=Math.min(e.shieldHp,hit*.65);e.shieldHp-=blocked;hit-=blocked}if(enemies.some(o=>o!==e&&!o.dead&&ET[o.k].ability==='protect'&&Math.hypot(o.x-e.x,o.y-e.y)<1.65))hit*=.68;e.hp-=hit;if(e.hp<=0)kill(e)});
 pendingAbilityTarget=null;abilityStock[ability]--;bumpAchievement('abilitiesUsed');jsSound('ability');saveMeta();renderAbilityBar();ui();draw3d();toast((ability===1?'☄️ النيزك':'⚡ الصاعقة')+' أصابت '+targets.length+' أعداء');return true
}
function renderAbilityBar(){const bar=$('abilityBar');bar.innerHTML='';abilityNames.forEach((n,i)=>{const b=document.createElement('button');b.textContent=(pendingAbilityTarget===i?'🎯 ':'')+n+' ×'+abilityStock[i];b.disabled=!abilityStock[i];b.onclick=()=>useAbility(i);bar.appendChild(b)});if(pendingAbilityTarget!==null){const c=document.createElement('button');c.textContent='✖ إلغاء الاستهداف';c.onclick=()=>{pendingAbilityTarget=null;renderAbilityBar();toast('تم إلغاء القدرة')};bar.appendChild(c)}bar.style.display=abilityStock.some(n=>n>0)||pendingAbilityTarget!==null?'flex':'none'}
function renderPrep(){const grid=$('prepTowers');grid.innerHTML='';TT.forEach((t,i)=>{const b=document.createElement('button');b.className=chosenTowers.has(i)?'chosen':'';b.innerHTML=`<span style="font-size:21px">${t.icon}</span><br>${t.n}<br><small>${t.cost} 🪙</small>`;b.onclick=()=>{if(chosenTowers.has(i))chosenTowers.delete(i);else if(chosenTowers.size<4)chosenTowers.add(i);else{$('prepCount').textContent='اختر 4 فقط؛ شيل واحد أولًا';return}renderPrep()};grid.appendChild(b)});$('prepCount').textContent=`الدفاعات المختارة: ${chosenTowers.size} / 4`;$('prepMoney').textContent='💎 جواهرك: '+gems;document.querySelectorAll('#prepAbilities button').forEach((b,i)=>{b.innerHTML=abilityNames[i]+'<br><small>'+abilityCosts[i]+' 💎 · عندك '+abilityStock[i]+'</small>';b.classList.toggle('bought',abilityStock[i]>0)})}
function showPrep(){window.__jungleChosenTowers=null;TT.forEach((t,i)=>{const b=$('tower-'+i);if(b){b.hidden=false;b.style.display='';b.classList.remove('tower-hidden')}});chosenTowers=new Set([0,1,2,3]);document.querySelector('#prep p').textContent=stage.bonus?'👹 مرحلة الوحش: اختر 4 دفاعات، وتبدأ بـ 300 ذهبية.':gameMode==='boss'?'👑 وضع الزعماء: 5 أشواط، 5 قلوب، وتبدأ بـ 300 ذهبية.':'اختر 4 دفاعات فقط. تبدأ كل مباراة بـ 150 ذهبية.';renderPrep();$('prep').style.display='block'}
document.querySelectorAll('#prepAbilities button').forEach((b)=>{b.onclick=()=>{const i=Number(b.dataset.a);if(gems<abilityCosts[i]){$('prepMoney').textContent='جواهرك ما بتكفي 💎 ('+gems+')';return}gems-=abilityCosts[i];abilityStock[i]++;saveMeta();jsSound('gem');renderPrep()}});
$('prepStart').onclick=()=>{if(chosenTowers.size!==4){$('prepCount').textContent='لازم تختار 4 دفاعات بالضبط';return}$('prep').style.display='none';window.__jungleChosenTowers=[...chosenTowers];reset();if(gameMode==='challenge'){lives=10;challengeBreaches=0;ui()}money=(stage.bonus||gameMode==='boss')?300:150;TT.forEach((t,i)=>{const b=$('tower-'+i);if(b){const allowed=chosenTowers.has(i);b.classList.toggle('tower-hidden',!allowed);b.hidden=!allowed;b.style.display=allowed?'':'none';}});renderAbilityBar();ui()};
$('prepCancel').onclick=()=>{$('prep').style.display='none';pendingAbilityTarget=null;inGame=false;active=false;intermissionTimer=0;speed=1;battleOrientation(false);openMap();$('splash').style.display='none'};
function playBonus(k){battleOrientation(true);bumpDailyOnly('plays');inGame=true;si=(k+1)*10-1;stage=BONUS[k];setMap(stage.wp);$('lm').style.display='none';reset();fit();showPrep()}
function play(i){battleOrientation(true);bumpDailyOnly('plays');inGame=true;si=i;stage=STAGES[i];setMap(stage.wp);$('lm').style.display='none';reset();fit();showPrep()}
function playMode(i){battleOrientation(true);bumpDailyOnly('plays');inGame=true;si=i;if(gameMode==='survival'){stage={...MODE_STAGES.survival[0],n:'الدفاع عن النواة · ساحة',waves:999,hp:1,rw:1,wp:[]};pts=[];cum=[0];total=0;road=new Set()}else if(gameMode==='challenge'){const challengeRouteTemplates=[[[0,1],[9,1],[9,3],[1,3],[1,5],[8,5],[8,7],[0,7],[0,9],[9,9],[9,11],[2,11],[2,13],[8,13],[8,15],[3,15],[3,17]],[[0,2],[8,2],[8,4],[1,4],[1,6],[9,6],[9,8],[2,8],[2,10],[7,10],[7,12],[0,12],[0,14],[9,14],[9,16],[4,16],[4,17]],[[0,1],[6,1],[6,3],[0,3],[0,5],[9,5],[9,7],[3,7],[3,9],[8,9],[8,11],[1,11],[1,13],[7,13],[7,15],[2,15],[2,17]],[[0,3],[9,3],[9,5],[2,5],[2,7],[7,7],[7,9],[0,9],[0,11],[8,11],[8,13],[3,13],[3,15],[9,15],[9,17]],[[0,2],[7,2],[7,4],[0,4],[0,6],[8,6],[8,8],[1,8],[1,10],[9,10],[9,12],[2,12],[2,14],[8,14],[8,16],[4,16],[4,17]]];const baseRoute=challengeRouteTemplates[Math.floor(Math.random()*challengeRouteTemplates.length)];const flipX=Math.random()<.5;const route=baseRoute.map(([x,y])=>[flipX?COLS-1-x:x,y]);stage={...MODE_STAGES.challenge[0],n:'التحدي · محاولة جديدة',waves:999,hp:1,rw:1,m:150,wp:route};setMap(route)}else{stage=MODE_STAGES[gameMode][i];setMap(stage.wp)}$('lm').style.display='none';reset();fit();showPrep()}


// Dedicated soldier row: select a unit, then place it on an unoccupied path tile.
function renderSoldierDeck(){const deck=$('soldierDeck');if(deck){deck.innerHTML='';deck.style.display='none'}unitBuild=null}
function updateIntermission(){const el=$('intermissionText');if(el)el.textContent='⏳ الجولة التالية خلال '+Math.ceil(intermissionTimer)+' ثانية — استعد للجولة التالية';}
$('earlyWave').onclick=()=>{if(intermissionTimer>0&&!active){startWave()}};

// Unit placement and progression UI. Placement uses the same map pointer as towers.
function placeUnit(type,x,y){toast('نشر الجنود غير متاح في هذا الطور');unitBuild=null;return false}
function showPanel(title,html){$('extraTitle').textContent=title;$('extraBody').innerHTML=html;$('extraPanel').classList.add('open')}
function shopPanel(){showPanel('🛒 متجر الجواهر التجريبي',`<p class="extraNote">رصيدك الحالي: <b>${gems} 💎</b><br>المتجر تجريبي بالكامل؛ الضغط على شراء يضيف الجواهر للتجربة فقط ولا يسحب أي أموال.</p><div class="extraRow"><span>💎 80 جوهرة <small>حزمة المستكشف</small></span><button data-demo-gem="80">$0.99 · شراء تجريبي</button></div><div class="extraRow"><span>💎 450 جوهرة <small>حزمة المغامر</small></span><button data-demo-gem="450">$4.99 · شراء تجريبي</button></div><div class="extraRow"><span>💎 1,000 جوهرة <small>حزمة المحارب</small></span><button data-demo-gem="1000">$9.99 · شراء تجريبي</button></div><div class="extraRow"><span>💎 2,500 جوهرة <small>حزمة الملك</small></span><button data-demo-gem="2500">$19.99 · شراء تجريبي</button></div><p class="extraNote">لا توجد بوابة دفع حقيقية أو عملية مالية. هذه المحاكاة لا تخصم أي مبلغ.</p>`);$('extraBody').querySelectorAll('[data-demo-gem]').forEach(b=>b.onclick=()=>{const amount=Number(b.dataset.demoGem)||0;if(!amount)return;gems+=amount;saveMeta();shopPanel();toast('💎 تمت إضافة '+amount+' جوهرة تجريبياً')})}
const UNIT_SPECIALIZATIONS={
 infantry:[{id:'guardian',name:'حارس',desc:'تركيز على التحمل وحماية الصف الأمامي',bonus:'صحة أعلى'},{id:'vanguard',name:'طليعة',desc:'مقاتل هجومي لاقتحام خطوط العدو',bonus:'ضرر أعلى'}],
 archer:[{id:'marksman',name:'قنّاص',desc:'تخصص إصابة الأهداف القوية من بعيد',bonus:'مدى وضرر أعلى'},{id:'volley',name:'رامي السهام',desc:'تخصص ضغط هجومي متواصل',bonus:'سرعة هجوم أعلى'}],
 swords:[{id:'duelist',name:'مبارز',desc:'مقاتل سريع للمواجهات الفردية',bonus:'سرعة وضرر أعلى'},{id:'bulwark',name:'درع',desc:'مقاتل ثقيل يصمد في المقدمة',bonus:'صحة أعلى'}]
};
function unitCombatStats(type){
 const base=UNIT[type];if(!base)return null;
 const level=Math.max(1,Math.min(5,Number(extra.unitLevels[type])||1));
 const spec=extra.unitSpecializations[type]||'';
 const stats={...base,hp:Math.round(base.hp*(1+.12*(level-1))),dmg:Math.round(base.dmg*(1+.10*(level-1))),rate:+(base.rate*(1+.06*(level-1))).toFixed(2),range:base.range,level,specialization:spec};
 if(type==='infantry'){if(spec==='guardian')stats.hp=Math.round(stats.hp*1.3);if(spec==='vanguard')stats.dmg=Math.round(stats.dmg*1.25)}
 if(type==='archer'){if(spec==='marksman'){stats.range=+(stats.range*1.22).toFixed(2);stats.dmg=Math.round(stats.dmg*1.18)}if(spec==='volley')stats.rate=+(stats.rate*1.3).toFixed(2)}
 if(type==='swords'){if(spec==='duelist'){stats.rate=+(stats.rate*1.25).toFixed(2);stats.dmg=Math.round(stats.dmg*1.12)}if(spec==='bulwark')stats.hp=Math.round(stats.hp*1.3)}
 return stats;
}

function unitsPanel(){
 const cards=Object.entries(UNIT).map(([k,v])=>{
  const lv=Math.max(1,Math.min(5,Number(extra.unitLevels[k])||1)),selected=extra.unitSpecializations[k]||'',stats=unitCombatStats(k);
  const choices=UNIT_SPECIALIZATIONS[k].map(o=>`<button class="extraChoice ${selected===o.id?'active':''}" data-special-unit="${k}" data-special="${o.id}" ${lv<3?'disabled':''}><b>${o.name}</b><small>${o.desc}</small><em>${o.bonus}</em></button>`).join('');
  return `<section class="extraUnit"><div class="extraUnitHead"><strong>${v.icon} ${v.name}</strong><small>المستوى ${lv}/5 · ${lv<3?'التخصص يفتح بالمستوى 3':selected?UNIT_SPECIALIZATIONS[k].find(o=>o.id===selected)?.name:'اختر تخصصاً'}</small></div><div class="extraStats">❤️ ${stats.hp} صحة <span>⚔️ ${stats.dmg} ضرر</span><span>🎯 ${stats.range} مدى</span><span>⚡ ${stats.rate} هجوم/ث</span></div><div class="extraChoiceGrid">${choices}</div></section>`
 }).join('');
 showPanel('🪖 قيادة الجيش',`<p class="extraNote">تجهيزات وتخصصات الجنود الدائمة. اختر تخصصاً لكل فئة بعد وصولها للمستوى 3. نشر الجنود والقتال ضمن طور الجيش المستقل ما زالا قيد التطوير.</p>${cards}<div class="extraRow"><span>⭐ نقاط التطوير المتاحة: <b>${extra.unitPoints}</b></span><button id="unitUpgradeOpen">تطوير الفئات</button></div>`);
 $('extraBody').querySelectorAll('[data-special-unit]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.specialUnit,id=b.dataset.special,lv=Number(extra.unitLevels[k])||1;
  if(lv<3)return toast('ارفع مستوى هذه الفئة إلى 3 أولاً');
  extra.unitSpecializations[k]=id;saveExtra();unitsPanel();toast('تم اعتماد تخصص '+UNIT_SPECIALIZATIONS[k].find(o=>o.id===id).name);
 });
 $('unitUpgradeOpen').onclick=()=>unitUpgradePanel();
}
function unitUpgradePanel(){
 let chosen=window.__jsChosenUnit||'infantry';
 const render=()=>{
  const cfg=UNIT[chosen],lv=Math.max(1,Math.min(5,Number(extra.unitLevels[chosen])||1)),next=lv<5,can=next&&extra.unitPoints>=1;
  const benefits=['مقاتل يدافع عن المسارات','زيادة الصحة','زيادة الضرر','زيادة سرعة الهجوم','تحسينات إضافية'];
  showPanel('🪖 تطوير الجنود',`<div class="unitUpgradeHero"><div class="unitHeroArt">${cfg.icon}</div><div class="unitHeroText"><strong>${cfg.name}</strong><small>جنود ${cfg.name} يقاتلون على المسار ويتصدون للأعداء.</small></div></div><div class="unitPointsCard"><span>⭐ نقاط التطوير المتاحة</span><strong>${extra.unitPoints}</strong></div><div class="unitUpgradeCards">${Object.entries(UNIT).map(([k,v])=>{const n=Math.max(1,Math.min(5,Number(extra.unitLevels[k])||1));return `<button class="unitUpgradeChoice ${k===chosen?'active':''}" data-choice="${k}"><span class="unitChoiceIcon">${v.icon}</span><b>${v.name}</b><small>المستوى ${n}/5</small>${n>=5?'<em>MAX</em>':''}</button>`}).join('')}</div><div class="unitLevelTrack">${[1,2,3,4,5].map(n=>`<div class="unitLevelCard ${n<=lv?'reached':''} ${n===lv?'current':''}"><div class="unitLevelIcon">${cfg.icon}</div><b>المستوى ${n}</b><small>${n===lv?'(حالي)':n<lv?'مكتمل':'+'+(n-lv)+' ترقية'}</small></div>`).join('')}</div><div class="unitUpgradeInfo"><b>تطوير ${cfg.name}</b><p>${next?'كل ترقية تزيد من قوة الجندي (الصحة والضرر وسرعة الهجوم).':'وصل هذا الجندي إلى أقصى مستوى.'}</p><small>المستوى ${lv} من 5</small></div><button id="unitUpgradeBuy" class="unitUpgradeBuy" ${can?'':'disabled'}>${lv>=5?'🏆 المستوى الأقصى':can?'⬆ ترقية إلى المستوى '+(lv+1)+' · (1 ⭐)':'⭐ تحتاج نقطة تطوير'}</button><p class="extraNote unitUpgradeFoot">التطوير دائم ويعمل في جميع أطوار اللعب. تحصل على نقطة عند الفوز بالمراحل و3 نقاط عند الفوز بمرحلة الوحش.</p>`);
  $('extraBody').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{chosen=b.dataset.choice;window.__jsChosenUnit=chosen;render()});
  const buy=$('unitUpgradeBuy');if(buy)buy.onclick=()=>{if(lv>=5||extra.unitPoints<1)return;jsSound('upgrade');extra.unitPoints--;extra.unitLevels[chosen]=lv+1;bumpAchievement('soldierUpgrades');saveExtra();render();toast('⭐ تم تطوير '+cfg.name+' إلى المستوى '+(lv+1))};
 };
 window.__jsChosenUnit=chosen;render();
}

function modesPanel(){showPanel('🎮 أوضاع اللعب الأخرى',`<p class="extraNote">اختر طوراً مستقلاً عن خريطة المستويات.</p><div class="extraRow"><span>🛡️ الدفاع عن النواة <small>ساحة بلا مسار؛ جولات مستمرة حتى نفاد القلوب</small></span><button data-mode="survival">اختيار</button></div><div class="extraRow"><span>🎯 وضع التحدي <small>مسار طبيعي؛ تتغير الخريطة عند كل محاولة · جولات لا نهائية حتى 10 اختراقات</small></span><button data-mode="challenge">اختيار</button></div><div class="extraRow"><span>👑 الزعماء <small>مواجهة زعيم في نهاية كل جولة</small></span><button data-mode="boss">اختيار</button></div><p class="extraNote">الطور المحدد حالياً: ${{survival:'الدفاع عن النواة',challenge:'التحدي',boss:'الزعماء',campaign:'وضع المستويات'}[gameMode]}</p>`);$('extraBody').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{gameMode=b.dataset.mode;$('extraPanel').classList.remove('open');toast('تم اختيار طور '+({survival:'الدفاع عن النواة',challenge:'التحدي',boss:'الزعماء'}[gameMode]));panelFromHome=false;if(gameMode==='survival'||gameMode==='challenge'){playMode(0)}else{openMap()}})}

// === Daily + lifetime achievements (v0.0.4) ===
// Definitions are intentionally data-driven so the first milestones can be rebalanced later.
const DAILY_POOL={
easy:[
{id:'d_e1',name:'بداية المعركة',desc:'العب مرحلة واحدة',metric:'plays',target:1,reward:3},
{id:'d_e2',name:'صياد الوحوش',desc:'اقتل 10 أعداء',metric:'kills',target:10,reward:3},
{id:'d_e3',name:'جامع الذهب',desc:'اجمع 100 ذهب',metric:'gold',target:100,reward:3},
{id:'d_e4',name:'أول انتصار',desc:'اربح مرحلة واحدة',metric:'wins',target:1,reward:3},
{id:'d_e5',name:'بناء الدفاعات',desc:'ابنِ 3 أبراج',metric:'towers',target:3,reward:3},
{id:'d_e6',name:'تعزيز الجيش',desc:'اشترِ جندياً واحداً',metric:'soldiers',target:1,reward:3},
{id:'d_e7',name:'قدرة خارقة',desc:'استخدم قدرة واحدة',metric:'abilities',target:1,reward:3},
{id:'d_e8',name:'لا تستسلم',desc:'أنه 5 موجات',metric:'waves',target:5,reward:3},
{id:'d_e9',name:'تنظيف الطريق',desc:'اقتل 20 عدواً',metric:'kills',target:20,reward:3},
{id:'d_e10',name:'حارس الغابة',desc:'أنه موجة واحدة',metric:'waves',target:1,reward:3}
],
medium:[
{id:'d_m1',name:'قائد المعركة',desc:'اربح مرحلتين',metric:'wins',target:2,reward:5},
{id:'d_m2',name:'صائد محترف',desc:'اقتل 50 عدواً',metric:'kills',target:50,reward:5},
{id:'d_m3',name:'ثروة المحارب',desc:'اجمع 300 ذهب',metric:'gold',target:300,reward:5},
{id:'d_m4',name:'جيش متكامل',desc:'اشترِ 3 جنود',metric:'soldiers',target:3,reward:5},
{id:'d_m5',name:'ترسانة قوية',desc:'طوّر الأبراج مرتين',metric:'towerUpgrades',target:2,reward:5},
{id:'d_m6',name:'سيد القدرات',desc:'استخدم 5 قدرات',metric:'abilities',target:5,reward:5},
{id:'d_m7',name:'صمود الأبطال',desc:'اربح مرحلة دون خسارة قلب',metric:'cleanWins',target:1,reward:5},
{id:'d_m8',name:'كاسر الموجات',desc:'أنه 5 موجات',metric:'waves',target:5,reward:5},
{id:'d_m9',name:'قاتل العمالقة',desc:'اقتل زعيماً واحداً',metric:'bosses',target:1,reward:5},
{id:'d_m10',name:'انتصار متتالٍ',desc:'اربح 3 مراحل',metric:'wins',target:3,reward:5}
],
hard:[
{id:'d_h1',name:'مذبحة الوحوش',desc:'اقتل 150 عدواً',metric:'kills',target:150,reward:10},
{id:'d_h2',name:'سيد الذهب',desc:'اجمع 700 ذهب',metric:'gold',target:700,reward:10},
{id:'d_h3',name:'جيش لا يقهر',desc:'اشترِ 8 جنود',metric:'soldiers',target:8,reward:10},
{id:'d_h4',name:'مهندس الحرب',desc:'طوّر الأبراج 3 مرات',metric:'towerUpgrades',target:3,reward:10},
{id:'d_h5',name:'سيد المعارك',desc:'اربح 5 مراحل',metric:'wins',target:5,reward:10},
{id:'d_h6',name:'صائد الزعماء',desc:'اقتل زعيمين',metric:'bosses',target:2,reward:10},
{id:'d_h7',name:'قوة خارقة',desc:'استخدم 15 قدرة',metric:'abilities',target:15,reward:10},
{id:'d_h8',name:'دفاع أسطوري',desc:'اربح مرحلة دون خسارة قلب',metric:'cleanWins',target:1,reward:10},
{id:'d_h9',name:'محطم الموجات',desc:'أنه 10 موجات',metric:'waves',target:10,reward:10},
{id:'d_h10',name:'يوم بلا هزيمة',desc:'اربح 3 مراحل دون خسارة قلب',metric:'cleanWins',target:3,reward:10}
]};
const BIG_ACHIEVEMENTS=[
{id:'b01',name:'أول خطوة',desc:'اربح أول مرحلة',metric:'campaignWins',target:1,reward:100,group:'التقدم والفوز'},
{id:'b02',name:'محارب ناشئ',desc:'اربح 5 مراحل',metric:'campaignWins',target:5,reward:150,group:'التقدم والفوز'},
{id:'b03',name:'بطل الغابة',desc:'اربح 10 مراحل',metric:'campaignWins',target:10,reward:200,group:'التقدم والفوز'},
{id:'b04',name:'أسطورة المعارك',desc:'اربح 20 مرحلة',metric:'campaignWins',target:20,reward:300,group:'التقدم والفوز'},
{id:'b05',name:'لا يعرف الهزيمة',desc:'اربح 30 مرحلة',metric:'campaignWins',target:30,reward:400,group:'التقدم والفوز'},
{id:'b06',name:'فاتح الأراضي',desc:'افتح 5 خرائط في الحملة',metric:'mapsUnlocked',target:5,reward:150,group:'التقدم والفوز'},
{id:'b07',name:'مستكشف الغابة',desc:'افتح 10 خرائط في الحملة',metric:'mapsUnlocked',target:10,reward:250,group:'التقدم والفوز'},
{id:'b08',name:'سيد الخرائط',desc:'افتح 20 خريطة في الحملة',metric:'mapsUnlocked',target:20,reward:400,group:'التقدم والفوز'},
{id:'b09',name:'ملك الغابة',desc:'افتح جميع خرائط الحملة',metric:'mapsUnlocked',target:100,reward:700,group:'التقدم والفوز'},
{id:'b10',name:'المنتصر الأعظم',desc:'أكمل خرائط الحملة الـ100',metric:'campaignCompleted',target:100,reward:1000,group:'التقدم والفوز'},
{id:'b11',name:'أول دماء',desc:'اقتل 100 عدو',metric:'kills',target:100,reward:100,group:'القتال'},
{id:'b12',name:'صياد محترف',desc:'اقتل 500 عدو',metric:'kills',target:500,reward:150,group:'القتال'},
{id:'b13',name:'مذبحة كبرى',desc:'اقتل 1,000 عدو',metric:'kills',target:1000,reward:200,group:'القتال'},
{id:'b14',name:'آلة قتل',desc:'اقتل 2,500 عدو',metric:'kills',target:2500,reward:300,group:'القتال'},
{id:'b15',name:'إعصار الموت',desc:'اقتل 5,000 عدو',metric:'kills',target:5000,reward:400,group:'القتال'},
{id:'b16',name:'مدمر الجيوش',desc:'اقتل 10,000 عدو',metric:'kills',target:10000,reward:600,group:'القتال'},
{id:'b17',name:'لا رحمة',desc:'اقتل 20,000 عدو',metric:'kills',target:20000,reward:800,group:'القتال'},
{id:'b18',name:'أسطورة القتال',desc:'اقتل 30,000 عدو',metric:'kills',target:30000,reward:1000,group:'القتال'},
{id:'b19',name:'إبادة الوحوش',desc:'اقتل 50,000 عدو',metric:'kills',target:50000,reward:1500,group:'القتال'},
{id:'b20',name:'الموت المتجسد',desc:'اقتل 100,000 عدو',metric:'kills',target:100000,reward:2000,group:'القتال'},
{id:'b21',name:'مهندس الدفاع',desc:'ابنِ 10 أبراج',metric:'towersBuilt',target:10,reward:100,group:'الأبراج والجنود'},
{id:'b22',name:'حارس المملكة',desc:'ابنِ 50 برجاً',metric:'towersBuilt',target:50,reward:150,group:'الأبراج والجنود'},
{id:'b23',name:'ترسانة الحرب',desc:'ابنِ 100 برج',metric:'towersBuilt',target:100,reward:250,group:'الأبراج والجنود'},
{id:'b24',name:'سيد الأبراج',desc:'طوّر برجاً إلى المستوى الخامس',metric:'maxTower',target:1,reward:200,group:'الأبراج والجنود'},
{id:'b25',name:'مهندس أسطوري',desc:'نفّذ 20 ترقية للأبراج',metric:'towerUpgrades',target:20,reward:400,group:'الأبراج والجنود'},
{id:'b26',name:'قائد الجنود',desc:'اشترِ 25 جندياً',metric:'soldiersBought',target:25,reward:150,group:'الأبراج والجنود'},
{id:'b27',name:'جيش عظيم',desc:'اشترِ 100 جندي',metric:'soldiersBought',target:100,reward:250,group:'الأبراج والجنود'},
{id:'b28',name:'جيش أسطوري',desc:'اشترِ 250 جندياً',metric:'soldiersBought',target:250,reward:400,group:'الأبراج والجنود'},
{id:'b29',name:'تدريب النخبة',desc:'طوّر الجنود 10 مرات',metric:'soldierUpgrades',target:10,reward:300,group:'الأبراج والجنود'},
{id:'b30',name:'القائد الأعلى',desc:'وصل بكل أنواع الجنود إلى أقصى مستوى',metric:'maxSoldiers',target:1,reward:700,group:'الأبراج والجنود'},
{id:'b31',name:'أول قاتل زعماء',desc:'اقتل أول زعيم',metric:'bossKills',target:1,reward:150,group:'الزعماء والتحديات'},
{id:'b32',name:'صائد العمالقة',desc:'اقتل 5 زعماء',metric:'bossKills',target:5,reward:250,group:'الزعماء والتحديات'},
{id:'b33',name:'محطم الزعماء',desc:'اقتل 10 زعماء',metric:'bossKills',target:10,reward:400,group:'الزعماء والتحديات'},
{id:'b34',name:'رعب الزعماء',desc:'اقتل 25 زعيماً',metric:'bossKills',target:25,reward:600,group:'الزعماء والتحديات'},
{id:'b35',name:'قاتل الأساطير',desc:'اقتل 50 زعيماً',metric:'bossKills',target:50,reward:1000,group:'الزعماء والتحديات'},
{id:'b36',name:'اختبار القوة',desc:'أكمل خريطة زعماء واحدة',metric:'bossMapsCompleted',target:1,reward:200,group:'الزعماء والتحديات'},
{id:'b37',name:'سيد الزعماء',desc:'أكمل 5 خرائط زعماء',metric:'bossMapsCompleted',target:5,reward:400,group:'الزعماء والتحديات'},
{id:'b38',name:'ملك الزعماء',desc:'أكمل 15 خريطة زعماء',metric:'bossMapsCompleted',target:15,reward:700,group:'الزعماء والتحديات'},
{id:'b39',name:'تحدي القوة',desc:'أكمل 10 مراحل تحدي',metric:'challengeMapsCompleted',target:10,reward:500,group:'الزعماء والتحديات'},
{id:'b40',name:'أسطورة التحدي',desc:'أكمل جميع مراحل التحدي الـ30',metric:'challengeMapsCompleted',target:30,reward:1000,group:'الزعماء والتحديات'},
{id:'b41',name:'جامع الثروة',desc:'اجمع 1,000 ذهب',metric:'goldCollected',target:1000,reward:100,group:'المهارات والولاء'},
{id:'b42',name:'الثري الكبير',desc:'اجمع 10,000 ذهب',metric:'goldCollected',target:10000,reward:200,group:'المهارات والولاء'},
{id:'b43',name:'مليونير الغابة',desc:'اجمع 50,000 ذهب',metric:'goldCollected',target:50000,reward:500,group:'المهارات والولاء'},
{id:'b44',name:'سيد القدرات',desc:'استخدم 100 قدرة',metric:'abilitiesUsed',target:100,reward:200,group:'المهارات والولاء'},
{id:'b45',name:'قوة لا تنتهي',desc:'استخدم 500 قدرة',metric:'abilitiesUsed',target:500,reward:400,group:'المهارات والولاء'},
{id:'b46',name:'صمود أسطوري',desc:'أكمل 10 مراحل دون خسارة قلب',metric:'noDamageWins',target:10,reward:300,group:'المهارات والولاء'},
{id:'b47',name:'بطل الصمود',desc:'أكمل 25 مرحلة دون خسارة قلب',metric:'noDamageWins',target:25,reward:600,group:'المهارات والولاء'},
{id:'b48',name:'مواظب',desc:'سجّل الدخول في 7 أيام مختلفة',metric:'loginDays',target:7,reward:150,group:'المهارات والولاء'},
{id:'b49',name:'وفيّ للغابة',desc:'سجّل الدخول في 30 يوماً مختلفاً',metric:'loginDays',target:30,reward:400,group:'المهارات والولاء'},
{id:'b50',name:'أسطورة الوفاء',desc:'سجّل الدخول في 100 يوم مختلف',metric:'loginDays',target:100,reward:1000,group:'المهارات والولاء'}
];
const localDayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function ensureAchievementData(){
 extra.stats=extra.stats||{};
 ['kills','campaignWins','towersBuilt','towerUpgrades','maxTower','soldiersBought','soldierUpgrades','bossKills','bossMapsCompleted','challengeMapsCompleted','goldCollected','abilitiesUsed','noDamageWins','campaignCompleted'].forEach(k=>extra.stats[k]=Math.max(0,Number(extra.stats[k])||0));
 extra.completedCampaign=Array.isArray(extra.completedCampaign)?extra.completedCampaign:[];
 extra.completedBoss=Array.isArray(extra.completedBoss)?extra.completedBoss:[];
 extra.completedChallenge=Array.isArray(extra.completedChallenge)?extra.completedChallenge:[];
 extra.loginDays=Array.isArray(extra.loginDays)?extra.loginDays:[];
 extra.bigClaims=extra.bigClaims||{};
}
ensureAchievementData();
extra.stats.kills=Math.max(extra.stats.kills,Number(extra.ach.kills)||0);extra.stats.campaignWins=Math.max(extra.stats.campaignWins,Number(extra.ach.wins)||0);extra.stats.bossKills=Math.max(extra.stats.bossKills,Number(extra.ach.boss)||0);extra.stats.noDamageWins=Math.max(extra.stats.noDamageWins,Number(extra.ach.clean)||0);
if(!extra.completedCampaign.length&&prog>0)extra.completedCampaign=Array.from({length:Math.min(100,prog)},(_,i)=>i);
if(!extra.completedBoss.length&&Number(modeProgress.boss)>0)extra.completedBoss=Array.from({length:Math.min(30,Number(modeProgress.boss))},(_,i)=>i);
if(!extra.completedChallenge.length&&Number(modeProgress.challenge)>0)extra.completedChallenge=Array.from({length:Math.min(30,Number(modeProgress.challenge))},(_,i)=>i);
extra.stats.campaignCompleted=extra.completedCampaign.length;extra.stats.bossMapsCompleted=extra.completedBoss.length;extra.stats.challengeMapsCompleted=extra.completedChallenge.length;
function makeDailyRecord(day){
 const pick=a=>a[Math.floor(Math.random()*a.length)].id;
 return {date:day,selected:[pick(DAILY_POOL.easy),pick(DAILY_POOL.medium),pick(DAILY_POOL.hard)],progress:{},claimed:{},loginClaimed:false};
}
function ensureDailyRecord(){
 const today=localDayKey();
 if(!extra.dailyTasks||extra.dailyTasks.date!==today){
  extra.dailyTasks=makeDailyRecord(today);
  if(!extra.loginDays.includes(today))extra.loginDays.push(today);
  extra.stats.loginDays=extra.loginDays.length;saveExtra();return true;
 }
 return false;
}
ensureDailyRecord();
function achievementStat(key){
 const s=extra.stats||{};
 if(key==='mapsUnlocked')return Math.max(0,Math.min(100,(Number(prog)||0)+1));
 if(key==='maxSoldiers')return ['infantry','archer','swords'].every(k=>Number(extra.unitLevels[k])>=5)?1:0;
 if(key==='campaignCompleted')return extra.completedCampaign.length;
 if(key==='bossMapsCompleted')return extra.completedBoss.length;
 if(key==='challengeMapsCompleted')return extra.completedChallenge.length;
 return Number(s[key])||0;
}
function bumpAchievement(key,amount=1){
 ensureDailyRecord();extra.stats[key]=Math.max(0,(Number(extra.stats[key])||0)+amount);
 const map={kills:'kills',goldCollected:'gold',towersBuilt:'towers',soldiersBought:'soldiers',towerUpgrades:'towerUpgrades',soldierUpgrades:'soldierUpgrades',abilitiesUsed:'abilities',bossKills:'bosses',noDamageWins:'cleanWins',wavesCleared:'waves'};
 if(map[key])extra.dailyTasks.progress[map[key]]=(Number(extra.dailyTasks.progress[map[key]])||0)+amount;
 saveExtra();
}
function markUniqueAchievement(kind,index){
 const key=kind==='campaign'?'completedCampaign':kind==='boss'?'completedBoss':'completedChallenge';
 if(!extra[key].includes(index)){extra[key].push(index);extra.stats[kind==='campaign'?'campaignCompleted':kind==='boss'?'bossMapsCompleted':'challengeMapsCompleted']=extra[key].length;saveExtra()}
}
function bumpDailyOnly(metric,amount=1){ensureDailyRecord();extra.dailyTasks.progress[metric]=(Number(extra.dailyTasks.progress[metric])||0)+amount;saveExtra()}
function dailyProgress(metric){return Number(extra.dailyTasks.progress[metric])||0}
function dailyById(id){for(const a of Object.values(DAILY_POOL)){const found=a.find(x=>x.id===id);if(found)return found}return null}
function claimDaily(id){
 ensureDailyRecord();const a=dailyById(id),r=extra.dailyTasks;if(!a||r.claimed[id])return;
 if(dailyProgress(a.metric)<a.target)return toast('لسه ما اكتمل الإنجاز');
 r.claimed[id]=true;gems+=a.reward;saveExtra();saveMeta();refreshHomeProfile();jsSound('gem');achDaily();refreshAchievementBadges();
}
function claimDailyLogin(){
 ensureDailyRecord();const r=extra.dailyTasks;if(r.loginClaimed)return;
 r.loginClaimed=true;gems+=10;saveExtra();saveMeta();refreshHomeProfile();jsSound('gem');achDaily();toast('💎 +10 جواهر لتسجيل الدخول');refreshAchievementBadges();
}
function dailyCard(a,level){
 const p=Math.min(a.target,dailyProgress(a.metric)),done=p>=a.target,claimed=!!extra.dailyTasks.claimed[a.id];
 return '<div class="achievementCard '+level+'"><div class="achievementTop"><b>'+a.name+'</b><span>💎 '+a.reward+'</span></div><p>'+a.desc+'</p><div class="achievementProgress"><i style="width:'+Math.min(100,p/a.target*100)+'%"></i></div><div class="achievementBottom"><small>'+p.toLocaleString('en-US')+' / '+a.target.toLocaleString('en-US')+'</small><button data-daily-claim="'+a.id+'" '+(!done||claimed?'disabled':'')+'>'+(claimed?'تم الاستلام':done?'استلام 💎':'قيد التقدم')+'</button></div></div>';
}
function dailyReadyCount(){ensureDailyRecord();const r=extra.dailyTasks;return (r.loginClaimed?0:1)+r.selected.map(dailyById).filter(a=>a&&dailyProgress(a.metric)>=a.target&&!r.claimed[a.id]).length}
function bigReadyCount(){return BIG_ACHIEVEMENTS.filter(a=>!extra.bigClaims[a.id]&&achievementStat(a.metric)>=a.target).length}
function refreshAchievementBadges(){
 const home=$('homeAch');if(home)home.classList.toggle('ach-notify',dailyReadyCount()+bigReadyCount()>0);
}
function achHub(){
 const b=bigReadyCount()>0,d=dailyReadyCount()>0;
 showPanel('🏆 الإنجازات','<button class="hubBtn '+(b?'ach-notify':'')+'" id="hubBig"><i>🏆</i><span>الإنجازات الكبرى<small>50 إنجازاً دائماً ومكافآت من 100 جوهرة</small></span></button><button class="hubBtn '+(d?'ach-notify':'')+'" id="hubDaily"><i>📅</i><span>الإنجازات اليومية<small>3 إنجازات متغيرة + تسجيل الدخول الثابت</small></span></button>');
 $('hubBig').onclick=achBig;$('hubDaily').onclick=achDaily;
}
function achDaily(){
 ensureDailyRecord();const r=extra.dailyTasks,chosen=r.selected.map(dailyById).filter(Boolean);
 const login='<div class="achievementCard login"><div class="achievementTop"><b>تسجيل الدخول اليومي</b><span>💎 10</span></div><p>افتح اللعبة مرة واحدة كل يوم لتحصل على مكافأتك</p><div class="achievementBottom"><small>'+(r.loginClaimed?'تم استلام مكافأة اليوم':'مكافأة اليوم جاهزة')+'</small><button id="dailyLoginClaim" '+(r.loginClaimed?'disabled':'')+'>'+(r.loginClaimed?'تم الاستلام':'استلام 10 💎')+'</button></div></div>';
 const html='<p class="extraNote">تتجدد الإنجازات يومياً عند منتصف الليل حسب توقيت جهازك. إنجاز واحد من كل مستوى.</p>'+login+
 '<div class="achievementSection '+((!r.loginClaimed)||chosen.some(a=>a.id.startsWith('d_e')&&dailyProgress(a.metric)>=a.target&&!r.claimed[a.id])?'ach-notify':'')+'"><h3>🟢 سهل · 3 جواهر</h3>'+dailyCard(chosen.find(a=>a.id.startsWith('d_e')),'easy')+'</div>'+
 '<div class="achievementSection '+(chosen.some(a=>a.id.startsWith('d_m')&&dailyProgress(a.metric)>=a.target&&!r.claimed[a.id])?'ach-notify':'')+'"><h3>🟡 متوسط · 5 جواهر</h3>'+dailyCard(chosen.find(a=>a.id.startsWith('d_m')),'medium')+'</div>'+
 '<div class="achievementSection '+(chosen.some(a=>a.id.startsWith('d_h')&&dailyProgress(a.metric)>=a.target&&!r.claimed[a.id])?'ach-notify':'')+'"><h3>🔴 صعب · 10 جواهر</h3>'+dailyCard(chosen.find(a=>a.id.startsWith('d_h')),'hard')+'</div>'+
 '<p class="extraNote">إجمالي المكافآت اليومية الممكنة: 28 جوهرة.</p><button class="achievementBack" id="achBack">رجوع</button>';
 showPanel('📅 الإنجازات اليومية',html);
 $('dailyLoginClaim').onclick=claimDailyLogin;$('extraBody').querySelectorAll('[data-daily-claim]').forEach(b=>b.onclick=()=>claimDaily(b.dataset.dailyClaim));$('achBack').onclick=achHub;
 refreshAchievementBadges();
}
function achBig(){
 const ready=BIG_ACHIEVEMENTS.filter(a=>!extra.bigClaims[a.id]&&achievementStat(a.metric)>=a.target);
 const rest=BIG_ACHIEVEMENTS.filter(a=>!ready.includes(a));
 const renderList=list=>list.map(a=>{
  const p=Math.min(a.target,achievementStat(a.metric)),done=p>=a.target,claimed=!!extra.bigClaims[a.id];
  return '<div class="achievementCard big"><div class="achievementTop"><b>'+a.name+'</b><span>💎 '+a.reward+'</span></div><p>'+a.desc+'</p><div class="achievementProgress"><i style="width:'+Math.min(100,p/a.target*100)+'%"></i></div><div class="achievementBottom"><small>'+p.toLocaleString('en-US')+' / '+a.target.toLocaleString('en-US')+'</small><button data-big-claim="'+a.id+'" '+(!done||claimed?'disabled':'')+'>'+(claimed?'تم الاستلام':done?'استلام 💎':'قيد التقدم')+'</button></div></div>';
 }).join('');
 let html='<p class="extraNote">50 إنجازاً دائماً. كل إنجاز يمنح 100 جوهرة أو أكثر، وتبقى مكافآته محفوظة بعد الاستلام.</p><div class="achievementSummary">المكتمل: '+BIG_ACHIEVEMENTS.filter(a=>extra.bigClaims[a.id]).length+' / 50</div>';
 if(ready.length)html+='<div class="achReadyList">'+renderList(ready)+'</div><div class="achDivider" aria-label="فاصل الإنجازات">- - - - - - - - - - - - - -</div>';
 html+='<div class="achRestList">'+renderList(rest)+'</div><button class="achievementBack" id="achBack">رجوع</button>';showPanel('🏆 الإنجازات الكبرى',html);
 $('extraBody').querySelectorAll('[data-big-claim]').forEach(b=>b.onclick=()=>{
  const a=BIG_ACHIEVEMENTS.find(x=>x.id===b.dataset.bigClaim);
  if(!a||extra.bigClaims[a.id]||achievementStat(a.metric)<a.target)return;
  extra.bigClaims[a.id]=true;gems+=a.reward;saveExtra();saveMeta();refreshHomeProfile();jsSound('gem');achBig();toast('💎 +'+a.reward+' جوهرة');refreshAchievementBadges();
 });
 $('achBack').onclick=achHub;refreshAchievementBadges();
}
function legacyAchievementRemoved(){/* superseded by v0.0.4 */}
 $('openShop').onclick=shopPanel;$('openUnits').onclick=unitsPanel;$('openModes').onclick=modesPanel;$('openTasks').onclick=achHub;
let dailyClockCheck=0;function loop(ts){requestAnimationFrame(loop);if(ts-dailyClockCheck>1000){dailyClockCheck=ts;if(ensureDailyRecord()&&$('extraPanel').classList.contains('open')&&$('extraTitle').textContent.includes('اليومية'))achDaily()}const dt=Math.min(.05,(ts-last)/1000||0)*speed;last=ts;tm=ts/1000;if(!over&&$('lm').style.display!=='flex')update(dt);draw3d()}
addEventListener('resize',()=>{fit();draw3d()});
function refreshHomeProfile(){const wins=Math.max(0,Number(extra.ach.wins)||0),playerLevel=1+Math.floor(wins/5),xp=wins%5;const h=$('homeLevel'),f=$('homeXPFill'),t=$('homeXPText'),g=$('homeGems');if(h)h.textContent=playerLevel;if(f)f.style.width=(xp/5*100)+'%';if(t)t.textContent=xp+' / 5 انتصارات';if(g)g.textContent=Number(gems)||0;}
try{(function(){const wrap=$('wrap');if(!wrap)return;const coin=$('coinHud');if(coin){coin.removeAttribute('style');coin.className='ov-badge';wrap.appendChild(coin)}const hp=$('lv')&&$('lv').parentElement;if(hp){hp.id='heartHud';hp.className='ov-badge';wrap.appendChild(hp)}const rp=$('wv')&&$('wv').parentElement;if(rp){rp.id='roundHud';rp.className='ov-badge';while(rp.firstChild&&rp.firstChild!==$('wv'))rp.removeChild(rp.firstChild);rp.style.display='none';wrap.appendChild(rp)}const mb=$('mb');if(mb)wrap.appendChild(mb)})()}catch(e){console.error(e)}
$('homeLevels').onclick=()=>{panelFromHome=false;$('splash').style.display='none';gameMode='campaign';openMap()};
 $('homeModes').onclick=()=>{panelFromHome=true;$('splash').style.display='none';modesPanel()};
 $('homeUnits').onclick=()=>{panelFromHome=false;$('splash').style.display='none';if(window.__launchSoldierArena)window.__launchSoldierArena()};
 $('homeShop').onclick=()=>{panelFromHome=true;$('splash').style.display='none';shopPanel()};
 $('homeAch').onclick=()=>{panelFromHome=true;$('splash').style.display='none';achHub()};
 $('homeGemPlus').onclick=()=>{panelFromHome=true;$('splash').style.display='none';shopPanel()};
 $('homeExit').onclick=()=>{if(window.AndroidGame&&typeof window.AndroidGame.exitApp==='function'){window.AndroidGame.exitApp();return;}try{window.close()}catch(e){}setTimeout(()=>toast('لإغلاق اللعبة من الموقع، أغلق تبويب المتصفح. داخل التطبيق يخرج هذا الزر مباشرة.'),180)};
 $('homeModes').onkeydown=e=>{if(e.key==='Enter')$('homeModes').click()};
 document.querySelectorAll('.jp-hs[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();panelFromHome=true;$('splash').style.display='none';modesPanel()});
 $('homeSettings').onclick=()=>{panelFromHome=true;$('splash').style.display='none';showPanel('⚙️ الإعدادات',`<p class="extraNote">JUNGLE SIEGE v0.0.4</p><div class="extraRow"><span>اتجاه اللعب المفضل</span><b>أفقي عند تدوير الهاتف</b></div><div class="extraRow"><span>بيانات التقدم</span><b>محفوظة على هذا الجهاز</b></div>`)};
 $('extraClose').onclick=()=>{$('extraPanel').classList.remove('open');if(panelFromHome){refreshHomeProfile();$('splash').style.display='flex';panelFromHome=false}};

try{setMap(stage.wp);fit();reset();refreshHomeProfile();refreshAchievementBadges();$('lm').style.display='none';$('loading').style.display='none'; requestAnimationFrame(loop)}catch(err){console.error(err);$('loading').innerHTML='<b>تعذّر تشغيل عالم 3D</b><small>افتح الملف مع اتصال بالإنترنت ومتصفح حديث يدعم WebGL.</small>';}