'use strict'
// Board indices are independent of both enemy scaling and route generation.
const acts=['星港废墟','熔铁穹城','月蚀王庭']
const types={
 fight:['战斗','sword','#fee4c6'],elite:['精英','alien','#ff7192'],boss:['巨兽','eclipse','#ffca46'],
 rest:['营火','heart','#ff906b'],shop:['商店','gem','#5effc7'],event:['奇遇','help','#c597ff'],chest:['宝箱','relic','#ffd567']
}
const tier=()=>Math.floor((Math.max(1,run.floor)-1)/15)
const curses=['陨石封路','得分减半','倍率上限 ×6','重力 +45%','双重封锁','能量 −1','挡板缩短','时限 9 秒','星柱失灵','锁球冻结','混乱重力','封路与限时']
const moreRelics=[
 ['维修蜂','每战结束回复 3 血'],['弹簧箱','每战首轮补一颗锁球'],['巡星灯','每战首轮点亮一颗星'],['破阵锤','每战首轮击落一靶'],
 ['返程票','每轮首次出轨再跑一圈'],['映月镜','每轮首次传送或出轨分球'],['碎冰片','每战首轮生成冰桥'],['放大镜','每轮前两秒吸引金星'],
 ['钢缆','提前启用上层挡板'],['磁卡','商店商品打八折'],['赏金章','每战多拿 9 金'],['医疗箱','营火额外回复 16 血'],
 ['航行日志','每次奇遇额外获得 12 金'],['爆破针','每轮首次击中金星破靶'],['潮汐表','每次救球时倍率翻倍'],['旧军徽','每轮首次回击额外加 4 甲'],
 ['空投箱','每场战斗首轮多 1 能量'],['指北针','每轮首次回击直冲金星'],['反物质','每轮撞柱两次后锁球'],['螺旋桨','战斗限时增加 2 秒'],
 ['追星仪','首轮发射一颗球上轨'],['红移石','每轮第 3 连击分裂一球'],['白银沙漏','每轮首次撞柱点一星'],['小王冠','每轮首次落靶连烧一靶'],
 ['收束器','二阶段每轮加 5 护甲'],['零点钥匙','每战第二轮自动解封'],['猎手腰带','精英和巨兽战每轮救球一次']
]
const potions=[
 ['急救剂','回复 24 血'],['星火剂','本轮能量 +2'],['铁壁剂','本轮护甲 +18'],['孵化剂','发射多 2 球'],
 ['破封剂','解掉本轮限制'],['陨铁剂','立即装填 3 颗锁球'],['星砂剂','发射点亮 3 星'],['爆破剂','发射击落 3 靶'],
 ['飞行剂','首球上轨，首次出轨再跑一圈'],['不冻剂','本轮生成两层冰桥'],['蝉蜕剂','本轮救球两次'],['黑洞剂','本轮同时启用磁极与穿星']
]
const buffs=i=>run.buff[i]||0
function passiveEffects(m){
 const first=run.turn===1
 if(first&&has(9))m.spark=(m.spark||0)+1
 if(first&&has(10))m.shot=(m.shot||0)+1
 if(has(11))m.laps=(m.laps||0)+1
 if(has(12))m.mirror=(m.mirror||0)+1
 m.bridge=(m.bridge||0)+buffs(9)*2+Number(first&&has(13))
 m.magnet=(m.magnet||0)+2*has(14)+5*buffs(11)
 if(has(15))m.arms=true
 if(has(20))m.sword=(m.sword||0)+1
 if(has(21))m.air*=2
 if(has(24))m.aim=(m.aim||0)+1
 if(has(25))m.store=(m.store||0)+1
 m.rail=(m.rail||0)+Number(first&&has(27))+buffs(8)
 m.laps=(m.laps||0)+buffs(8)
 if(has(28))m.split++
 if(has(29))m.shine=(m.shine||0)+1
 if(has(30))m.wildfire=(m.wildfire||0)+1
 m.armor+=Number(surge&&has(31))*5+18*buffs(2)
 if(has(32)&&run.turn===2||buffs(4))m.dispel=1
 if(has(33)&&run.node.type!=='fight')m.save++
 m.count+=2*buffs(3);m.save+=2*buffs(10)
 m.spark=(m.spark||0)+3*buffs(6);m.shot=(m.shot||0)+3*buffs(7)
 if(buffs(11))m.ghost=true
}
function nextBoard(){
 if(!run.bag.length){
  run.bag=shuffle([0,1,2,3,4,5])
  if(run.bag[0]===run.level)[run.bag[0],run.bag[1]]=[run.bag[1],run.bag[0]]
 }
 return run.bag.shift()
}
function threat(){
 const a=tier(),local=(run.floor-1)%15
 const hard=run.node.type==='elite',boss=run.node.type==='boss'
 const weight=[1,1.15,.91,1.04][(run.turn-1)%4]
 return Math.round((10+3*a+Math.floor(local/5)+4*hard+6*boss+run.asc)*weight)
}
function enemyVitality(){
 const a=tier(),local=(run.floor-1)%15
 return Math.round((405+130*a+10*local+(run.node.type==='elite'?185:run.node.type==='boss'?400:0))*(1+.045*run.asc))
}
function towerFields(){
 return {floor:0,asc:meta.asc||0,bag:[],level:-1,history:[],gold:90,bonus:0,potions:[0],buff:{},up:[],route:[],events:[],room:'map',wins:0,choice:null}
}
// Three stretches of parallel lanes. A single room connects all lanes on either side.
function actLayout(){
 const rows=[]
 function fork(...lanes){
  shuffle(lanes)
  for(let i=0;i<lanes[0].length;i++)rows.push(lanes.map(lane=>lane[i]))
 }
 function challenge(size){
  const rooms=['fight','elite',pick(['event','shop','fight'])]
  if(size===5)rooms.push('fight',pick(['event','elite','rest']))
  const path=shuffle(rooms)
  if(path[0]==='event'||path[0]==='shop')path.reverse()
  return path
 }
 fork(['fight',...shuffle(['shop','fight'])],['fight',...shuffle(['event',pick(['fight','rest'])])],challenge(3))
 rows.push(['fight'])
 fork(shuffle(['shop','event','fight']),shuffle(['rest','fight','fight']),challenge(3))
 rows.push(['chest'])
 fork(shuffle(['fight','shop','event','fight','event']),shuffle(['fight','rest','event','fight','fight']),challenge(5))
 rows.push(['rest'],['boss'])
 return rows
}
function createAct(){
 const act=run.floor/15,rounds={fight:[],elite:[]}
 run.route=actLayout().map((row,y)=>row.map((type,i)=>{
  let mob=null
  if(type==='boss')mob=27+act*3+pick([0,1,2])
  if(rounds[type]){
   const set=rounds[type],elite=type==='elite'
   if(!set.length)set.push(...shuffle(Array.from({length:elite?3:6},(_,j)=>j+(elite?18+act*3:act*6))))
   mob=set.pop()
  }
  return {x:row.length===1?2:i+1,type,mob,y}
 }))
 run.lane=2;run.seenFoes=[]
}
function connected(from,to){
 return from.x===to.x||run.route[from.y].length===1||run.route[to.y].length===1
}
function choices(){
 if(run.floor>=45)return []
 const y=run.floor%15,row=run.route[y]
 if(y===0)return row
 const from=run.route[y-1].find(n=>n.x===run.lane)
 return row.filter(n=>connected(from,n))
}
// Old five-column saves keep the actual visited rooms and the original guardian.
function narrowLegacyMap(){
 if(!run.route.some(row=>row.length>3))return
 const off=Math.floor((run.floor-(run.room==='map'?0:1))/15)*15
 const done=run.floor-off
 run.route=run.route.map((row,y)=>{
  if(y<done){
   const n=row.find(n=>n.x===run.history[off+y])
   run.history[off+y]=2
   return [{...n,x:2}]
  }
  const shared={3:'fight',7:'chest',13:'rest',14:'boss'}[y]
  if(shared)return [{...(row.find(n=>n.type===shared)||row[0]),x:2}]
  const start=Math.max(0,Math.min(row.length-3,run.lane-1))
  return row.slice(start,start+3).map((n,i)=>({...n,x:i+1}))
 })
 run.lane=2
 if(done)run.node=run.route[done-1][0]
}
function checkpoint(){
 const snap={v:2,run,hand,drops,lit,goals,portalsHit,portalsReady,lanesHit,routeChoice,wheel}
 try{localStorage.setItem('starflipTower',JSON.stringify(snap))}catch{toast('浏览器未允许本地存档')}
}
function saved(){
 try{const s=JSON.parse(localStorage.starflipTower);return s?.v===2?s:null}catch{return null}
}
function forget(){try{localStorage.removeItem('starflipTower')}catch{}}
function restore(){
 const s=saved();if(!s)return home()
 closePop();run=s.run;narrowLegacyMap();placeHero()
 if(run.room==='fight'){
  configureTable(run.level);makeStage();enemyUI()
  hand=s.hand;({drops,lit,goals,portalsHit,portalsReady,lanesHit,routeChoice,wheel}=s)
  prep(true)
 }else room()
}
function newTower(h,n){
 begin(h,n)
 createAct();checkpoint();mapView()
}
function home(){
 const s=saved()
 phase='home'
 pop('home','星轨弹牌','<img class="keyart" src="cover.webp" alt="" fetchpriority="high">'+
 '<div class="coverBrand" aria-hidden="true"><strong>星轨弹牌</strong><span>STARFLIP</span></div>'+
 '<div class="coverMenu"><button data-t="new">'+icon('launch')+'开始游戏</button>'+
 '<button data-t="resume" '+(s?'':'disabled title="暂无存档"')+'>'+icon('deck')+'继续游戏'+
 (s?'<small>'+heroes[s.run.hero][0]+' · 第 '+(s.run.floor+(s.run.room==='map'?1:0))+' 层</small>':'')+'</button></div>',false)
}
function room(){
 phase='room'
 const actions={map:mapView,report,shop:merchant,event:eventView,chest:chestView,rest:camp,loot:lootView}
 actions[run.room]()
}
function complete(){
 if(run.floor===45){milestone('clear');forget();meta.maxAsc=Math.min(10,Math.max(meta.maxAsc||0,run.asc+1));save();return finish(true)}
 if(run.floor%15===0){createAct();run.hp=Math.min(mx(),run.hp+35)}
 run.room='map';run.choice=null;checkpoint();mapView()
}
function goNode(i){
 const node=choices()[i]
 if(!node||run.room!=='map')return
 run.lane=node.x;run.node=node;run.history.push(node.x);run.floor++
 run.choice=null;run.room=node.type
 if(node.type==='fight'||node.type==='elite')run.seenFoes.push(node.mob)
 for(const type of ['fight','elite']){
  const elite=type==='elite',n=elite?3:6
  const pool=Array.from({length:n},(_,i)=>i+(elite?18+3*tier():6*tier()))
  const recent=run.seenFoes.filter(i=>pool.includes(i)).slice(1-n)
  const taken=[]
  for(const other of run.route[run.floor%15]||[])if(other.type===type){
   const good=pool.filter(i=>!recent.includes(i)&&!taken.includes(i))
   if(recent.includes(other.mob)||taken.includes(other.mob))other.mob=pick(good.length?good:pool.filter(i=>!taken.includes(i)&&i!==recent.at(-1)))
   taken.push(other.mob)
  }
 }
 closePop()
 if(['fight','elite','boss'].includes(node.type)){
  run.room='fight';run.level=nextBoard()
  if(has(8))bankBall()
  encounter();return
 }
 if(run.room==='shop')stockShop()
 if(run.room==='rest')run.rested=false
 if(run.room==='event'){
  if(!run.events.length)run.events=shuffle(events.map((_,i)=>i))
  run.event=run.events.pop()
 }
 if(run.room==='chest')run.chest=drawRelics(2)
 checkpoint();room()
}
function topLine(){
 return '<div class="strip">'+icon('heart',rose)+' '+run.hp+'/'+mx()+'　'+icon('gem',lemon)+' '+run.gold+' 金　'+icon('deck',ice)+' '+run.deck.length+'　'+icon('relic',grape)+' '+run.items.length+'</div>'
}
function mapView(viewOnly=false){
 if(!viewOnly)phase='map'
 const off=viewOnly?Math.floor((run.floor-1)/15)*15:Math.floor(run.floor/15)*15
 const a=off/15,next=run.floor-off
 const pos=n=>[238+(n.x-2)*145,568-39*n.y]
 const locked=next>0&&run.route[next-1].length>1
 let split=next
 while(split<15&&run.route[split].length>1)split++
 let lines='',nodes=''
 const options=viewOnly?[]:choices()
 for(const row of run.route)for(const n of row){
  const [x,y]=pos(n),idx=options.indexOf(n),played=run.history[off+n.y]===n.x,active=idx>=0,blocked=locked&&n.y>=next&&n.y<split&&n.x!==run.lane
  for(const to of run.route[n.y+1]||[])if(connected(n,to)){
   let [u,v]=pos(to),visited=played&&run.history[off+to.y]===to.x
   const open=played&&to.y===next
   lines+='<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+(visited?lemon:open?mint:blocked?'#342c56':'#8378b0')+'" stroke-width="'+(visited||open?3:1.5)+'" '+(visited||open?'':'stroke-dasharray="3 4"')+'/>'
  }
  const [name,id,col]=types[n.type]
  nodes+='<button title="'+name+'" aria-label="第'+(off+n.y+1)+'层 '+name+'" '+(active?'data-t="go'+idx+'"':'disabled')+' style="left:'+x+'px;top:'+y+'px;--tone:'+col+'" class="dot '+(active?'open':played?'past':blocked||n.y<next?'dim':'')+'">'+icon(played?'star':id,played?lemon:col,20)+'</button>'
 }
 const rowNos=run.route.map(([n])=>'<small style="top:'+(pos(n)[1]-9)+'px">'+(off+n.y+1)+'</small>').join('')
 const legend=Object.values(types).map(([n,i,col])=>'<span>'+icon(i,col,17)+' '+n+'</span>').join('')
 const fork=options.length>1
 const info=options.map((n,i)=>{
  if(fork){
   const lane=['左路','中路','右路'][n.x-1]
   const stops=run.route.slice(next,split).map(row=>types[row.find(t=>t.x===n.x).type])
   const label=lane+'　'+stops.map(s=>s[0]).join(' → ')
   return '<button class="fork" data-t="go'+i+'" aria-label="'+label+'" title="'+label+'"><b>'+lane+'</b><span>'+stops.map(([,id,color])=>icon(id,color,22)).join('<i>›</i>')+'</span></button>'
  }
  return '<button data-t="go'+i+'">'+icon(types[n.type][1],types[n.type][2])+' '+types[n.type][0]+' <small>'+({shop:'购买 · 精简',event:'选择遭遇',rest:'休整 · 锻牌',chest:'挑选遗物'}[n.type]||roster[n.mob][0])+'</small></button>'
 }).join('')
 pop(viewOnly?'overview':'map','第 '+(a+1)+' 幕　'+acts[a],'<div class="mapwrap"><div class="chart"><svg viewBox="0 0 455 593">'+lines+'</svg>'+nodes+rowNos+'</div><div class="side">'+topLine()+'<h3>'+(viewOnly?'第 '+run.floor+' 层 · '+tableSpec.title:'第 '+(run.floor+1)+' 层 · '+(fork?'选择路线':'继续前进'))+'</h3><div class="roads">'+info+'</div><div class="legend">'+legend+'</div><div class="maptools"><button data-t="deck">牌组</button> <button data-t="bag">背包</button> <button data-t="'+(viewOnly?'resumeGame':'home')+'">'+(viewOnly?'返回球台':'主菜单')+'</button></div><small>升阶 '+run.asc+'　·　'+(viewOnly?'本层进度已保存':fork?'从左到右查看沿途房间':'沿当前路线前进')+'</small></div></div>',false)
}
function upgrade(id){run.up.push(id);milestone('upgrade')}
function startPath(i){
 if(saved())return pop('confirm','开启新远征？','<p>这会覆盖上次的爬塔进度。永久解锁与星核保留。</p><button data-t="replace'+i+'">开启新局</button>',true)
 newTower(Math.floor(i/3),i%3)
}
function enemyDetails(){
 const f=foeIntent()
 pop('enemy',roster[run.node.mob][0],'<div class="habitat"><img class="foePortrait" src="'+foeArt(run.node.mob)+'" alt=""></div><p class="fieldNote">'+fieldNotes[roster[run.node.mob][1]]+'</p><article><b>常驻特性</b><br>'+f.trait+'<b class="nextMove">'+f.name+'　预计攻击 '+f.attack+'</b>'+f.desc+'<br>护甲抵消后预计承受 '+Math.max(0,f.attack-mod.armor)+' 点伤害。</article>')
}
function wonFight(){
 const elite=run.node.type==='elite',boss=run.node.type==='boss'
 for(const key of ['loops','combos','jackpots'])milestone(key.slice(0,-1),run[key])
 milestone('win');milestone('hero'+run.hero);if(elite||boss)milestone(run.node.type)
 run.wins++;const gain=boss?4:elite?2:1
 meta.stars+=gain;run.earned+=gain;save()
 const money=(boss?55:elite?35:18)+(has(17)?9:0)
 run.gold+=money
 run.hp=Math.min(mx(),run.hp+(boss?0:elite?10:7)+3*has(7))
 run.bonusLoot=elite?drawRelics(1,'elite')[0]:boss?drawRelics(1)[0]:null
 if(run.bonusLoot!=null)run.items.push(run.bonusLoot)
 else if(elite||boss)run.gold+=50
 if(run.potions.length<3&&Math.random()<.32)run.potions.push(rollPotion())
 riff([440,554,659,880,1108])
 if(run.floor===45)return complete()
 run.draft={options:cardOffers(),gain,money}
 run.room='loot';checkpoint();room()
}
function lootView(){
 const {options,gain,money}=run.draft,id=run.bonusLoot
 pop('loot','击破！　+'+money+' 金　+'+gain+' 星核',topLine()+(id!=null?'<p class="rare">'+origin(id)+' · '+relics[id].join('　')+'</p>':'')+
 '<p>任选一张，下一战首轮入手。也可以替换旧牌。</p><div class="draft">'+options.map(draftTile).join('')+'</div><button data-t="skip">跳过选牌</button>',false)
 $('dialog').querySelectorAll('.card').forEach(e=>e.dataset.do='offer'+e.dataset.art)
}
function chestView(){
 pop('chest','封存宝箱',topLine()+'<p>挑一件遗物带走</p>'+run.chest.map(id=>'<button class="trade" data-t="take'+id+'">'+relics[id][0]+'<small>'+relics[id][1]+'</small></button>').join('')+'<button class="return" data-t="cash">换取 35 金</button>',false)
}
function deckPanel(mode='see'){
 const hint={see:'加号牌额外触发一次。点击牌名可查看搭配。',remove:'移除一张旧牌，保留至少七张。',forge:'锻造一个牌名，所有同名牌永久多触发一次，本局有效。'}
 pop('pile',routeOf(run.hero,run.path)[0]+' · '+run.deck.length+' 张','<p>'+hint[mode]+'</p><div class="grid">'+run.deck.map(x=>tile(x)).join('')+'</div><div id="pairnote"></div>')
 $('dialog').querySelectorAll('.card').forEach((el,i)=>{
  const id=run.deck[i]
  if(mode==='forge'&&run.up.includes(id))el.disabled=true
  el.onclick=()=>{
   if(mode==='forge'){upgrade(id);return complete()}
   if(mode==='remove'){
    if(run.deck.length<=7||run.gold<45)return
    run.deck.splice(i,1);run.gold-=45;run.pruned=true
    if(run.newCard===id&&!inDeck(id))run.newCard=null
    checkpoint();return merchant()
   }
   const l=linkList(id)[0]
   put('pairnote',l?'搭配'+cards[l[0]].name+'　'+l[1]+' · '+l[2]:cards[id].name+' · '+cards[id].desc.replace('|',''))
  }
 })
}
function camp(){
 const heal=34+16*has(18)
 pop('rest','轨旁营火',topLine()+'<p>只能安排一项</p><button class="trade" data-t="heal">休整<small>回复 '+heal+' 点生命</small></button><button class="trade" data-t="forge">锻牌<small>为一张牌追加触发</small></button><button class="trade" data-t="reload">补给<small>装满锁球槽，下轮多 2 能量</small></button>',false)
}
function stockShop(){
 run.pruned=false
 const inventory=[]
 for(const id of cardOffers())inventory.push({id,kind:'牌',price:35+10*cards[id].cost})
 for(const id of drawRelics(3))inventory.push({id,kind:'普通',price:85})
 for(const id of shuffle(potions.map((_,i)=>i)).slice(0,2))inventory.push({id,kind:'药剂',price:26})
 run.stock=inventory
}
const priceOf=it=>Math.ceil(it.price*(has(16)?.8:1))
function merchant(){
 const html=run.stock.map((it,i)=>{
  const {id,kind,sold}=it,fee=priceOf(it)
  const [n,d]=kind==='普通'?relics[id]:kind==='牌'?[cards[id].name,cards[id].desc.replace('|','')]:potions[id]
  const blocked=kind==='药剂'&&run.potions.length>=3||kind==='牌'&&run.deck.length>=20
  return '<button data-t="pay'+i+'" '+(sold||fee>run.gold||blocked?'disabled':'')+'><small>'+kind+' · '+n+'</small><b>'+(sold?'售罄':blocked?'已满':fee+' 金')+'</b><div>'+d+'</div></button>'
 }).join('')
 pop('merchant','浮空集市',topLine()+'<div class="shelf">'+html+'</div><button data-t="prune" '+(run.pruned||run.gold<45||run.deck.length<=7?'disabled':'')+'>删牌 45 金</button> <button data-t="bag">背包</button> <button data-t="skip">离开</button>',false)
}
function pay(i){
 const it=run.stock[i],fee=priceOf(it)
 if(it.sold||run.gold<fee)return
 if(it.kind==='牌'){if(run.deck.length>=20)return;run.deck.push(it.id);run.newCard=it.id}
 if(it.kind==='普通'){if(it.id>=34||!isRelicOpen(it.id))return;run.items.push(it.id)}
 if(it.kind==='药剂'){if(run.potions.length>=3)return;run.potions.push(it.id)}
 it.sold=true;run.gold-=fee;checkpoint();merchant();riff([440,660])
}
function bagPanel(){
 const ok=phase==='prep'
 const potionRows=run.potions.map((i,k)=>'<button class="trade" data-t="use'+k+'" '+(ok?'':'disabled')+'>'+potions[i][0]+'<small>'+potions[i][1]+'</small></button>').join('')
 pop('bag','随身背包',topLine()+'<p>药剂 '+run.potions.length+' / 3　·　发射前点击使用</p>'+potionRows+'<div class="inventory">'+run.items.map(i=>'<div><b>'+origin(i)+' · '+relics[i][0]+'</b>　'+relics[i][1]+'</div>').join('')+'</div>')
}
function drink(i){
 if(phase!=='prep')return
 const id=run.potions[i]
 if(id===0&&run.hp===mx()||id===5&&run.reserve===3)return toast('已满，无需使用')
 if(id===0)run.hp=Math.min(mx(),run.hp+24)
 if(id===5)run.reserve=3
 run.buff[id]=buffs(id)+1;run.potions.splice(i,1)
 closePop();build();checkpoint();riff([660,880])
}
function towerClick(a){
 const i=Number(a.match(/\d+$/)?.[0])
 if(a==='new')select()
 if(a==='home')home()
 if(a==='rank'){meta.asc=((meta.asc||0)+1)%(meta.maxAsc+1);save();select()}
 if(a==='collection')collectionView()
 if(a==='resume')restore()
 if(a==='resumeGame')closePop()
 if(a==='work')shop()
 if(a==='deck')deckPanel()
 if(a==='bag')bagPanel()
 if(a.startsWith('replace'))newTower(Math.floor(i/3),i%3)
 if(a.startsWith('go'))goNode(i)
 if(a.startsWith('use'))drink(i)
 if(a==='skip')complete()
 if(a==='cash'){run.gold+=35;complete()}
 if(a.startsWith('take')){run.items.push(i);complete()}
 if(a==='heal'){run.hp=Math.min(mx(),run.hp+34+16*has(18));complete()}
 if(a==='reload'){run.reserve=3;nextPower(2);complete()}
 if(a==='forge')deckPanel('forge')
 if(a==='prune')deckPanel('remove')
 if(a.startsWith('pay'))pay(i)
 if(a.startsWith('option'))eventChoice(i)
}
function foeArt(id){return 'enemies/'+roster[id][1]+'.webp'}
