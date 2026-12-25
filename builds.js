'use strict'
// Starter pairs share the same event rules as later drafts. No build lock.
const paths=[
 ['焚场','撞星柱点火，连烧整排落靶','焚天','一次引火可再多烧一靶',[22,23,0,10,3,1,2,11,42,8]],
 ['飞车','回击冲上高架，出轨放出追球','赤焰列车','追球从另一入口再跑一圈',[24,25,40,3,9,11,41,12,6,2]],
 ['不死鸟','掉球触发重生，救球孵出分身','涅槃','首次救球后再补一颗锁球',[26,27,3,0,2,20,11,12,9,10]],
 ['御剑','回击直取金星，金星射出飞剑破靶','剑雨','飞剑贯穿两枚落靶',[28,29,6,14,3,13,1,15,9,2]],
 ['破阵','回击斩靶，弹球追击剩余靶位','连环斩','追斩击完末靶后直取金星',[30,31,42,6,3,13,14,0,9,46]],
 ['冰镜','架冰桥截球，救球后留下延迟分身','霜降','首次镜像回场时重建一层冰桥',[32,33,20,3,6,13,14,15,0,9]],
 ['星门','穿梭虫洞，在另一端召唤镜像','双界','镜像会直接进入高架',[34,35,17,40,3,16,18,2,0,6]],
 ['星图','用星柱补全星图，点星时击落靶牌','天象','四星齐亮时直取金星',[36,37,44,17,3,16,18,6,0,2]],
 ['时序','把上轮的牌带回来，安排复写顺序','时光回环','额外留一格能量给下一轮',[38,39,0,17,4,16,18,3,41,42]]
]
const links=paths.map(([,,title,note,deck])=>[deck[0],deck[1],title,note]).concat([
 [40,41,'轨道接力','首个回环额外点亮一星'],
 [42,44,'靶心星火','首次落靶触发额外点星'],
 [46,6,'双层长翼','上层挡板也伸长 15 像素'],
 [3,45,'保险箱','首次救球还能锁一球'],
 [48,7,'失重带','逆风时在台面中央产生上升跳跃'],
 [43,2,'金星连锁','首次命中金星时击落一靶'],
 [47,49,'逆境充能','击破封锁后回收一球到锁球槽']
])
function registerCards(){
 const add=(name,cost,art,tint,desc,key,charges=1)=>card(name,cost,art,tint,desc,m=>{m[key]=(m[key]||0)+charges})
 add('引火',1,10,'#ff8f4f','前两次撞柱|引燃附近靶牌','ignite',2)
 add('燎原',1,11,rose,'首次落靶时|连烧下一靶','wildfire')
 add('喷射',1,12,'#ff9761','首次回击|强制冲上轨道','rocket')
 add('追焰',1,13,lemon,'前两次出轨|各放出一球','chaser',2)
 card('余烬',1,14,rose,'救球 1 次|救起时再锁球',m=>{m.save++;m.ember=(m.ember||0)+1})
 add('凤鸣',1,15,'#ff944c','首次救球|分裂出两球','phoenix')
 add('御剑',1,16,ice,'前两次回击|直飞金星','aim',2)
 add('返刃',1,17,mint,'金星剑气破靶|最多 2 次','sword',2)
 add('破军',1,18,ice,'前两次回击|远程击落靶牌','slash',2)
 add('追斩',1,19,lime,'落靶后追击|再追两次','hunt',2)
 add('冰桥',1,20,mint,'架桥拦截|救球 1 次','bridge')
 add('霜影',1,21,ice,'回击或救球|留一延迟分身','echo')
 add('星门',1,22,grape,'首次撞柱|开门穿梭','gate')
 add('镜界',1,23,'#efa2ff','传送或出轨|复制一球','mirror')
 add('引星',1,24,grape,'前两次撞柱|各点亮一星','shine',2)
 add('摘星',1,25,'#ffbc84','每次点星破靶|最多 2 次','harvest',2)
 add('预演',1,26,rose,'下一张牌|追加触发一次','forecast')
 card('残卷',1,27,grape,'重放上轮末牌|无记录点一星',m=>{
  const id=run.memory
  if(id==null)m.spark=(m.spark||0)+1
  else applyEffect(m,id)
 })
 add('引轨',1,12,mint,'发射时送一球|直接上轨','rail')
 add('复线',1,28,ice,'首次出轨|再跑一圈','laps')
 add('飞靶',0,18,'#ffbf53','发射时|击落一靶','shot')
 add('磁极',1,29,rose,'前 5 秒金星|吸引弹球','magnet',5)
 add('星灯',1,25,lemon,'发射时|点亮两星','spark',2)
 add('储能',0,30,mint,'撞柱两次后|锁球一颗','store')
 card('架桥',1,20,lime,'启用上挡板|已有则加长',m=>{if(surge||m.arms)m.reach=(m.reach||0)+15;m.arms=true})
 add('解封',1,31,'#ff9f6c','解除本轮封锁|无封锁则破靶','dispel')
 add('逆风',1,32,mint,'开局两秒|逆转重力','gust',2)
 add('补给',0,33,lemon,'四次连击后|下轮能量 +1','battery')
}
const routeOf=(hero,path)=>paths[hero*3+path]
const copies=new Set([16,38,39])
function applyEffect(m,id){
 m.active.add(id)
 cards[id].use(m)
}
function compileHand(m){
 m.active=new Set()
 m.forecast=0
 m.record=null
 used.forEach((k,i)=>{
  const id=hand[k],double=run.hero===2&&i===2
  m.energy-=cards[id].cost
  const repeats=1+Number(double)+m.forecast+Number(run.up.includes(id))
  m.forecast=0
  for(let n=0;n<repeats;n++)applyEffect(m,id)
  if(double)m.mult*=3
  if(id!==16&&id!==38)m.last=id
  if(!copies.has(id))m.record=id
  m.played++
 })
 m.links=new Set(links.filter(([a,b])=>m.active.has(a)&&m.active.has(b)).map(z=>z[2]))
 if(m.links.has('双层长翼'))m.reach=(m.reach||0)+15
 m.reach=Math.min(27,m.reach||0)
 if(m.dispel&&run.curse===-1)m.shot=(m.shot||0)+m.dispel
 if(m.dispel&&run.curse===3)m.gravity/=1.45
}
const linked=title=>mod.links.has(title)
const spend=key=>mod[key]>0&&!!mod[key]--
const nextPower=n=>{run.nextPower=Math.min(2,run.nextPower+n)}
const bankBall=()=>{if(run.reserve<3){run.reserve++;return true}return false}
function signal(x,y,s,col=lemon){
 burst(x,y,col,s,true)
 tone(780,.105,'triangle',.096,0,1180)
}
function zap(a,b,col){
 if(!a||!b)return
 mod.arcs.push([a[0],a[1],b[0],b[1],col,simTime+.26])
}
function near(list,can,x,y){
 let idx=-1,dist=Infinity
 for(let i=0;i<list.length;i++)if(can(i)){
  const d=Math.hypot(list[i][0]-x,list[i][1]-y)
  if(d<dist){dist=d;idx=i}
 }
 return idx
}
function blastTarget(b,x,y){
 const i=near(gates,i=>drops[i],x,y)
 if(i<0)return false
 const [u,v,col]=gates[i]
 drops[i]=0;zap([x,y],[u,v],col)
 reward(b,'drop',180,u,v,col)
 if(!drops.some(Boolean))signal(u,v,'奖池就绪')
 return true
}
function lightOne(b,x,y){
 const i=near(tableSpec.stars,i=>!lit[i],x,y)
 if(i<0)return false
 const [u,v]=tableSpec.stars[i]
 lit[i]=true;zap([x,y],[u,v],lemon)
 const all=lit.every(Boolean)
 reward(b,all?'constellation':'light',all?440:60,u,v,lemon)
 if(all)cloneAt(u,v)
 return true
}
function cloneAt(x,y,delay=0){
 if(balls.length>=8)return null
 emitBall(balls.length,{x,y,z:3,vx:x< -20?-180:180})
 const copy=balls.at(-1)
 copy.waitUntil=simTime+delay
 copy.tint=delay?ice:grape
 return copy
}
function enterTrack(b,other=false){
 if(!b)return
 let i=near(ramps,()=>true,b.x,b.y)
 if(other)i=(i+1)%ramps.length
 const [x,y,index,rev]=ramps[i]
 zap([b.x,b.y],[x,y],mint)
 Object.assign(b,{ride:{index,rev,d:0},x,y,z:2,jet:.8,age:1,seek:null})
 signal(x,y,'上轨',mint)
 reward(b,'jump',180,x,y)
}
function aimAt(b,idx){
 if(!b||b.ride)return
 const dest=idx<0?studs.find(p=>p[3]===lemon):gates[idx]
 b.seek={dest,idx,until:simTime+.8}
 zap([b.x,b.y],dest,ice)
}
function steer(b,dt){
 if(!b.seek)return false
 let {dest,idx,until}=b.seek
 if(simTime>until||idx>=0&&!drops[idx]){b.seek=null;return false}
 const dx=dest[0]-b.x,dy=dest[1]-b.y,L=Math.hypot(dx,dy)||1
 b.vx=760*dx/L;b.vy=760*dy/L;b.vz=0
 if(L>Math.min(16,b.r+3)){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=30;return true}
 b.z=0;b.seek=null
 if(idx<0){
  b.bumps[studs.indexOf(dest)]=0
  b.vx=-b.vx;b.vy=-b.vy
 }
 return false
}
function startEffects(){
 mod.arcs=[];mod.contacts=0
 if(mod.record!==null)run.memory=mod.record
 if(linked('时光回环'))nextPower(1)
 if(mod.dispel&&run.curse>=0){
  signal(-20,196,'解封',mint)
  if(linked('逆境充能'))bankBall()
 }
 const lead=balls[0]
 for(let i=0;i<mod.shot;i++)blastTarget(lead,227,484)
 for(let i=0;i<mod.spark;i++)lightOne(lead,227,484)
 for(let i=0;i<Math.min(mod.rail||0,balls.length);i++)enterTrack(balls[i],!!(i%2))
}
// Reactions consume charges before sending secondary hits through reward().
function react(b,k,x,y,col){
 if(k==='stud'){
  mod.contacts++
  if(mod.contacts%2===0&&spend('store')&&bankBall())signal(x,y,'储能 +1',mint)
  if(spend('ignite'))blastTarget(b,x,y)
  if(spend('shine'))lightOne(b,x,y)
  if(col===lemon){
   if(spend('sword')){
    blastTarget(b,x,y)
    if(linked('剑雨'))blastTarget(b,x,y)
   }
   if(!mod.resonated&&linked('金星连锁')){mod.resonated=true;blastTarget(b,x,y)}
  }
  if(spend('gate')){
   const out=wells.length?wells[near(wells,()=>true,-40-x,470-y)]:[x< -20?126:-166,316]
   zap([x,y],out,grape)
   Object.assign(b,{x:out[0],y:out[1],z:8,vx:out[0]< -20?355:-355,vy:-530,vz:226,warp:simTime+1.15})
   reward(b,'warp',190,b.x,b.y,grape)
  }
 }
 if(k==='drop'){
  if(spend('wildfire')){
   blastTarget(b,x,y)
   if(linked('焚天'))blastTarget(b,x,y)
  }
  if(linked('靶心星火')&&!mod.lightshot){mod.lightshot=true;lightOne(b,x,y)}
  const idx=near(gates,i=>drops[i],x,y)
  if(idx>=0&&spend('hunt'))aimAt(b,idx)
  if(idx<0&&linked('连环斩'))aimAt(b,-1)
 }
 if(k==='flip'){
  if(spend('slash'))blastTarget(b,x,y)
  if(spend('aim'))aimAt(b,-1)
  if(spend('rocket'))enterTrack(b)
 }
 if(k==='loop'){
  if(spend('chaser')){
   const child=cloneAt(x,y)
   if(child&&linked('赤焰列车'))enterTrack(child,true)
  }
  if(linked('轨道接力')&&!mod.lightRail){mod.lightRail=true;lightOne(b,x,y)}
  if(spend('laps'))enterTrack(b,true)
 }
 if((k==='loop'||k==='warp')&&spend('mirror')){
  const copy=cloneAt(x,y)
  if(copy&&linked('双界'))enterTrack(copy,true)
 }
 if(k==='light'||k==='constellation'){
  if(spend('harvest'))blastTarget(b,x,y)
  if(k==='constellation'&&linked('天象'))aimAt(b,-1)
 }
 if(k==='save'){
  if(spend('ember')&&bankBall())signal(x,y,'余烬锁球')
  if(spend('phoenix')){cloneAt(x-10,y);cloneAt(x+10,y,.14)}
  if(!mod.ashes&&linked('涅槃')){mod.ashes=true;bankBall()}
  if(!mod.insured&&linked('保险箱')){mod.insured=true;bankBall()}
 }
 if((k==='flip'||k==='save')&&spend('echo')){
  const copy=cloneAt(x,y,.58)
  if(copy&&linked('霜降')&&!mod.frost){copy.repair=true;mod.frost=true}
 }
 if(hits>=4&&spend('battery')&&!mod.charged){
  mod.charged=true;nextPower(1+mod.battery);signal(x,y,'下轮充能',mint)
 }
}
function fieldForces(b,dt){
 const gold=studs.find(p=>p[3]===lemon)
 if(simTime<mod.magnet&&b.y<470){
  const dx=gold[0]-b.x,dy=gold[1]-b.y,d=Math.max(55,Math.hypot(dx,dy))
  b.vx+=dt*730*dx/d;b.vy+=dt*730*dy/d
 }
 if(simTime<mod.gust){
  b.vy-=1250*dt
  if(linked('失重带')&&Math.abs(b.x+20)<66&&b.z<2&&b.jet<=0){
   b.vz=390;b.jet=.8;reward(b,'jump',180,b.x,b.y)
  }
 }
}
function drawEffects(){
 if(phase!=='prep'&&phase!=='live')return
 if(mod.bridge>0){
  beam([[-100,548],[60,548]],ice,3,7)
  for(let i=-2;i<=2;i++){
   const [x,y]=project(-20+30*i,548,8)
   shape(starPath(x,y,7,4),'white',ice)
  }
 }
 if(simTime<mod.magnet){
  const [x,y,r]=studs.find(p=>p[3]===lemon),[u,v]=project(x,y,10)
  const size=r+15+sin(simTime*9)*7
  ellipse(u,v,size,size*.76,null,rose,2)
 }
 if(simTime<mod.gust)for(let i=0;i<6;i++){
  const x=-205+i*73,y=441-(simTime*236+i*29)%220
  path([[x-6,y+8],[x,y],[x+6,y+8]],mint,2,6)
 }
 if(phase==='prep'){
  if(mod.rail)for(const [x,y] of ramps){
   const [a,b]=project(x,y,10)
   ellipse(a,b,26,22,null,mint,2)
  }
  return
 }
 for(const [x,y,u,v,color,end] of mod.arcs){
  if(end<=simTime)continue
  const points=[[x,y],[(x+u)*.5+9,(y+v)*.5-6],[u,v]]
  path(points,color,(end-simTime)*18,21);path(points,'#fff',1,21)
 }
}
function selectPath(h){
 const hero=heroes[h]
 pop('stylepick',hero[0]+' · 选择起手流派','<div class="paths">'+[0,1,2].map(n=>{
  const [title,desc,tag,bonus,deck]=routeOf(h,n)
  return '<button data-do="start'+(3*h+n)+'" style="--t:'+hero[5]+'"><strong>'+title+'</strong><div class="duo">'+deck.slice(0,2).map(id=>'<div data-art="'+id+'"><canvas width="64" height="40"></canvas>'+cards[id].name+'</div>').join('')+'</div><p>'+desc+'</p><b>联携 · '+tag+'</b><small>'+bonus+'</small></button>'
 }).join('')+'</div><p>两张核心牌首轮必到手。可在局中混搭其他流派。</p><button data-do="pick">重选角色</button>',false)
}
function inDeck(id){return run.deck.includes(id)}
function linkList(id){
 return links.filter(([a,b])=>a===id||b===id).map(([a,b,t,d])=>[a===id?b:a,t,d])
}
function heroPool(){
 return [10+3*run.hero,11+3*run.hero,12+3*run.hero,...Array.from({length:6},(_,i)=>22+6*run.hero+i)]
}
function cardInfo(){
 const unplayed=hand.filter((id,i)=>!used.includes(i))
 const ready=links.find(([a,b])=>[a,b].every(id=>mod.active.has(id)||unplayed.includes(id)))
 const tags=[...mod.links], active=tags.length>0
 const text=active?tags[0]+(tags.length>1?' +'+(tags.length-1):''):ready?cards[ready[0]].name+' ＋ '+cards[ready[1]].name:routeOf(run.hero,run.path)[0]+' · 查看联携'
 put('buildInfo',(active?'联携 · ':'')+text)
 $('buildInfo').className=active?'synced':''
 $('cycle').disabled=phase!=='prep'||run.cycled||!run.draw.length||used.length===5
 put('cycle',run.cycled?'已换':'换牌 1')
}
function showCombos(){
 const owned=heroPool()
 const available=links.filter(([a])=>a>=40||owned.includes(a))
 pop('combos','联携图谱 · '+heroes[run.hero][0],'<p>同轮打出两张牌即可激活，复写也算。亮色牌名表示已入牌组。</p><div class="pairs">'+available.map(([a,b,t,d])=>'<div class="'+(mod.links.has(t)?'on':'')+'"><b>'+t+'</b><span>'+[a,b].map(i=>'<em class="'+(inDeck(i)?'own':'')+'">'+cards[i].name+'</em>').join(' + ')+'</span><small>'+d+'</small></div>').join('')+'</div>')
}
function handCycle(index=-1){
 if(run.cycled||phase!=='prep'||!run.draw.length)return
 const outgoing=index<0,ids=outgoing?hand:run.draw.slice(0,3)
 pop('cycleview',outgoing?'换掉哪张手牌？':'换入一张牌','<p>'+(outgoing?'选择一张未打出的手牌，再从牌堆顶挑一张。':'换下「'+cards[hand[index]].name+'」并放回牌堆底。')+'</p><div class="draft">'+ids.map(id=>tile(id)).join('')+'</div>'+(outgoing?'':'<button data-do="againCycle">重新选手牌</button>'))
 $('dialog').querySelectorAll('.card').forEach((el,i)=>{
  el.disabled=outgoing&&used.includes(i)
  el.onclick=()=>{
   if(outgoing)return handCycle(i)
   if(run.cycled)return
   run.cycled=true
   run.draw.push(hand[index]);hand[index]=run.draw.splice(i,1)[0]
   closePop();build();checkpoint();riff([440,659])
  }
 })
}
function draftTile(id){
 const pair=linkList(id)[0]
 const note=pair?(inDeck(pair[0])?'可联携 · ':'搭配 · ')+cards[pair[0]].name:id>=40?'机关牌':heroPool().includes(id)?'角色牌':'通用牌'
 return '<div>'+tile(id)+'<small class="'+(pair&&inDeck(pair[0])?'own':'')+'">'+note+'</small></div>'
}
function editDraft(id){
 pop('editdraft','收下「'+cards[id].name+'」','<p>可以直接加牌，也可以点一张旧牌将它替换。新牌下关首轮必到。</p><div class="grid">'+run.deck.map(x=>tile(x)).join('')+'</div><button class="return" data-do="redraft">重选奖励</button> <button class="return" data-do="get'+id+'">直接加入</button>',false)
 $('dialog').querySelectorAll('.card').forEach((el,k)=>el.onclick=()=>{run.deck.splice(k,1);takeReward('get',id)})
}
function takeReward(type,id){
 if(run.deck.length>=20)return toast('最多 20 张，请替换一张')
 run.deck.push(id);run.newCard=id;complete()
}
