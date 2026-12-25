'use strict'
// Each rail is a world-space spline. The first point is its mouth.
// Only rails marked "both" accept shots from the far end too.
const layouts=[
 {
  title:'星环港',brief:'两次传送，点燃引擎',
  help:'从左右箭头都能进入环港轨道。穿过两个蓝粉传送洞累计两次，下一次金星命中会发射一颗僚球。',
  tubes:[{both:true,path:[[-102,382,2],[-103,329,20],[-145,300,58],[-239,293,75],[-263,190,77],[-239,134,76],[-218,95,67],[-159,72,50],[-60,65,38],[18,65,38],[117,72,50],[173,95,67],[194,134,76],[220,190,77],[199,293,75],[104,300,58],[63,329,20],[63,382,2]]}],
  bumpers:[[-137,157,33,ice],[97,157,33,rose],[-20,242,40,lemon],[-156,323,28,rose],[116,323,28,mint]],
  portals:[[-133,233],[93,233]],bars:[[-214,241,-172,202],[177,240,139,201]],
  targets:[[-65,307],[-20,307],[25,307]],pegs:[[-90,178],[50,178],[-96,263],[56,263]],
  stars:[[-101,103],[-47,103],[7,103],[61,103]],blocks:[[-53,156],[13,156],[-20,374]],
  rotors:[[-20,380,49,20,2,1]],ink:'#ffbb50'
 },
 {
  title:'双炉铸城',brief:'双炉各通一次，护甲 +8',
  help:'两条独立熔炉轨道将弹球送回中央。左右炉各通过一次，本轮获得 8 点护甲。两侧活塞会扫过进球线。',
  tubes:[-1,1].map(d=>({path:[[141,383,2],[202,348,35],[220,242,54],[208,144,65],[148,83,51],[93,117,46],[82,195,35],[113,239,5]].map(([x,y,z])=>[-20+x*d,y,z])})),
  bumpers:[[-170,176,28,rose],[130,176,28,ice],[-20,214,36,lemon],[-76,328,27,mint],[36,328,27,rose],[-20,117,23,grape]],
  portals:[],bars:[[-202,290,-179,249],[162,290,139,249],[-56,160,-86,191],[16,160,46,191]],
  targets:[[-174,235],[-43,278],[3,278],[134,235]],pegs:[[-115,262],[75,262],[-129,128],[89,128]],
  stars:[[-174,108],[134,108],[-116,212],[76,212]],blocks:[[-87,125],[47,125],[-20,372]],
  rotors:[],ink:'#ff843e'
 },
 {
  title:'潮汐迷航',brief:'四洞轮转，穿越三次 ×3',
  help:'青色蛇形轨从左下爬升，右上出球。四个漩涡顺时针传送弹球，穿越三次后倍率 ×3。中央潮流每两秒反向。',
  tubes:[{path:[[-138,377,1],[-164,345,25],[-113,324,41],[42,327,43],[99,277,55],[44,227,51],[-99,225,52],[-122,164,56],[-84,112,52],[61,108,52],[129,100,31],[159,164,3]]}],
  bumpers:[[-199,243,28,ice],[153,247,28,mint],[-20,353,35,lemon],[-67,130,24,grape],[30,130,24,ice]],
  portals:[[-184,141],[112,157],[124,349],[-202,342]],
  bars:[[-150,216,-156,246],[104,213,117,244],[71,379,99,345]],
  targets:[[-83,249],[-21,248],[41,249]],pegs:[[-122,154],[74,165],[-85,363],[46,362]],
  stars:[[-110,98],[70,103],[-86,351],[65,354]],blocks:[[-122,272],[80,271],[-20,87]],
  rotors:[[-19,194,36,12,2,-1.25]],ink:mint
 },
 {
  title:'蚀月风轮',brief:'撞响两侧风轮，额外分球',
  help:'两座高架交叉跨越。左入口送往右侧，右入口送往左侧。撞到两侧逆向转动的风轮各一次，额外分出一球。',
  tubes:[-1,1].map(d=>({path:[[127,384,1],[157,343,28],[125,306,47],[0,249,d<0?73:34],[-138,160,55],[-175,99,30],[-112,73,24],[-74,113,2]].map(([x,y,z])=>[-20+x*d,y,z])})),
  bumpers:[[-20,132,35,lemon],[-196,178,27,grape],[156,178,27,ice],[-83,348,26,rose],[43,348,26,mint]],
  portals:[[-208,328],[168,328]],bars:[[-240,244,-205,279],[197,244,163,279]],
  targets:[[-54,289],[14,289],[-20,362]],pegs:[[-81,168],[41,168],[-120,110],[80,110]],
  stars:[[-216,107],[176,107],[-61,231],[21,231]],blocks:[[-139,172],[99,172],[-20,409]],
  rotors:[[-145,249,34,34,3,1.5],[105,249,34,34,3,-1.5]],ink:'#dc86ff'
 },
 {
  title:'雷霆岔道',brief:'按左充盾，按右增幅',
  help:'中央入口接入 Y 形分流器。上轨后在岔口前按住左挡板可获得 6 甲，按右挡板将本次回环由 ×2 提到 ×4。不按会轮流换道。',
  tubes:[-1,1].map(d=>({path:[[0,395,1],[0,354,20],[0,288,38],[73,201,58],[155,138,49],[203,167,32],[195,237,25],[151,271,3]].map(([x,y,z])=>[-20+x*d,y,z])})),
  bumpers:[[-20,129,36,lemon],[-157,181,25,ice],[117,181,25,rose],[-123,306,28,ice],[83,306,28,rose],[-76,373,21,mint],[36,373,21,grape]],
  portals:[],bars:[[-215,270,-176,316],[175,270,136,316],[-105,151,-73,186],[65,151,33,186]],
  targets:[[-175,353],[-80,234],[40,234],[135,353]],pegs:[[-57,302],[17,302],[-200,211],[160,211]],
  stars:[[-190,99],[-80,120],[40,120],[150,99]],blocks:[[-198,159],[158,159],[-20,205]],
  rotors:[],ink:'#61cdff'
 },
 {
  title:'王冠星域',brief:'内环接外冠，召回双球',
  help:'外圈是双向王冠轨，中央入口将球送上内环。两条轨道各跑完一次可召回两颗球。五枚落靶环绕王座，清空后命中金星领 ×5。',
  tubes:[
   {both:true,path:[[-167,375,1],[-218,328,26],[-237,170,42],[-218,87,43],[-145,148,50],[-106,127,56],[-20,44,37],[65,127,56],[105,148,50],[178,87,43],[197,170,42],[178,328,26],[127,375,1]]},
   {path:[[-20,390,1],[-52,328,35],[-113,254,52],[-94,191,47],[-20,167,43],[54,191,47],[73,254,52],[25,327,30],[-20,353,3]]}],
  bumpers:[[-165,154,27,ice],[125,154,27,rose],[-20,242,35,lemon],[-161,312,27,grape],[121,312,27,mint],[-20,104,21,rose]],
  portals:[[-155,235],[115,235]],bars:[[-234,204,-199,235],[191,204,158,235],[-89,384,-126,410],[49,384,86,410]],
  targets:[[-105,192],[65,192],[-94,347],[54,347],[-20,302]],
  pegs:[[-93,242],[53,242],[-69,107],[29,107]],
  stars:[[-204,123],[164,123],[-102,293],[62,293]],blocks:[[-209,277],[169,277],[-20,173]],
  rotors:[[-20,240,52,53,3,-.84]],ink:'#ffd462'
 }
]
const fixedRails=rails.slice(0,-bumpGate.length)
let tableSpec,tracks,goals,portalsHit,portalsReady,lanesHit,routeChoice
function configureTable(level){
 tableSpec=layouts[level]
 const spec=tableSpec
 studs.splice(0,studs.length,...spec.bumpers.map(([x,y,r,t])=>[x,y,r,t,t===lemon?160:r>26?105:85]))
 heat=studs.map(()=>0)
 rails.splice(0,rails.length,...fixedRails,...spec.bars)
 gates=spec.targets.map(([x,y],i)=>[x,y,[mint,lemon,rose,ice,grape][i]])
 wells=spec.portals.map(([x,y],i)=>[x,y,[ice,rose,grape,mint][i]])
 pins=spec.pegs
 drops=gates.map(()=>1)
 tracks=spec.tubes.map(t=>makeTrack(t.path))
 ramps.length=0
 tracks.forEach((track,i)=>{
  if(level===4&&i===1)return
  ramps.push([...track[0].slice(0,2),i,false])
  if(spec.tubes[i].both)ramps.push([...track.at(-1).slice(0,2),i,true])
 })
 goals=0;portalsHit=0;portalsReady=false;lanesHit=0;routeChoice=0;wheel=0
}
function pairBonus(b,i){
 const l=run.level
 if(goals||![1,3,5].includes(l))return
 lanesHit|=1<<i
 if(lanesHit!==3)return
 goals=1
 if(l===1){mod.armor+=8;toast('双炉点燃 · 护甲 +8');showLife()}
 else{for(let n=0;n<(l===3?1:2)&&balls.length<8;n++)emitBall(balls.length,b);toast(l===3?'双轮共鸣 · 分裂一球':'王冠觉醒 · 双球降临')}
 riff([523,784,1046,1568])
}
function zonePins(){
 if(run.level===1)return [-1,1].map(d=>[-20+d*(148+sin(wheel*(surge?3:1.5))*31),355,13])
 if(run.level===4)return [-1,1].map(d=>[-20+d*133,222+sin(wheel*1.8+d)*21,11])
 const pins=[]
 tableSpec.rotors.forEach(([x,y,w,h,n,s],j)=>{
  for(let i=0;i<n;i++){
   const a=rotation(s)+i*TAU/n
   pins.push([x+w*cos(a),y+h*sin(a),9,j])
  }
 })
 if(surge&&(run.level===0||run.level===5)){
  const a=-wheel*1.3,d=run.level===5?95:64
  for(let i=0;i<4;i++)pins.push([-20+cos(a+i*PI/2)*d,242+sin(a+i*PI/2)*d,8])
 }
 return pins
}
function rotation(s){
 if(!surge)return wheel*s
 if(run.level===3)return sin(wheel*.8)*s*2.3
 if(run.level===5)return wheel*s*1.85
 return wheel*s
}
function portalEvent(b){
 if(run.level===0&&!goals&&++portalsHit>=2&&!portalsReady){portalsReady=true;toast('引擎就绪 · 命中金星分球')}
 if(run.level===2&&++portalsHit===3){goals=1;return 3}
 return 1
}
function goldEvent(b){
 if(run.level===0&&portalsReady&&balls.length<8){
  portalsReady=false;goals=1;emitBall(balls.length,b);toast('引擎启动 · 僚球出击')
 }
}
const surges=[
 ['卫星阵','四颗卫星绕金星转动，撞到它们会改变球路。',-207,264,167,264],
 ['过热','活塞提速，中央喷口按节拍向上喷射弹球。',-225,302,184,302],
 ['逆潮','潮流加速，中央水道间歇倒灌，弹球逆重力上浮。',-224,282,185,282],
 ['月蚀','两座风轮反复换向，中心月核持续吸引弹球。',-229,224,189,224],
 ['雷网','电闸间歇闭合，碰到电弧会被弹回。',-146,257,106,257],
 ['禁卫','内圈加速，外圈出现反向运转的第二圈撞针。',-230,263,190,263]
]
let surge=false,reserveOn=false
function upperArm(side){
 const spec=surges[run.level],i=side<0?2:4,x=spec[i],y=spec[i+1],ang=.28-flips[side<0?0:1]*.8
 const len=54+(mod.reach||0)
 return [x,y,x-side*len*cos(ang),y+len*sin(ang)]
}
function surgedField(b,dt){
 const x=b.x+20,y=b.y-240
 if(run.level===1&&Math.abs(x)<42&&b.y>270&&b.y<395&&simTime%2<.55&&!(b.blast>simTime)){
  b.vy=-710;b.vz=255;b.blast=simTime+1;burst(b.x,b.y,lemon,'点火',true)
 }
 if(run.level===2&&Math.abs(x)<115&&simTime%3<1.3)b.vy-=dt*1300
 if(run.level===3){
  const f=dt*670/Math.max(64,Math.hypot(x,y))
  b.vx-=x*f;b.vy-=y*f
 }
 if(run.level===4&&simTime%2.6<1.3&&!mod.ghost&&b.z<22)segment(b,[-84,333,44,333])
}
function reserveLabel(){
 if(phase!=='prep'||!run.reserve)return
 if(!mod.dispel&&run.curse===9)return put('tips','锁球冻结 · 可用解封')
 const n=Math.min(run.reserve,8-mod.count+(reserveOn?mod.released:0))
 put('tips','<button id="unlock"'+(n?'':' disabled')+'>'+('◆'.repeat(run.reserve))+ (n?(reserveOn?' 取消释放':' 释放 '+n+' 球'):' 弹球已满')+'</button>')
 $('unlock').onclick=()=>{if(phase==='prep'&&!modal){reserveOn=!reserveOn;build();riff([440,660,880])}}
}
