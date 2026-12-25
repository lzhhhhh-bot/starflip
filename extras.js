'use strict'
const premium=[
 ['焰轮',1,10,'撞柱三次|召来分身','stud',3,'spawn'],
 ['热启动',1,13,'首次撞墙|转入轨道','wall',1,'track'],
 ['焰羽',1,15,'首次落靶|唤醒火鸟分球','drop',1,'spawn'],
 ['火山',1,11,'首次出轨|引爆两靶','loop',1,'strike',2],
 ['回燃',1,14,'首次救球|再次上轨','save',1,'track'],
 ['焚星',1,12,'连击满七|追击金星','hit',7,'gold'],
 ['雪崩',1,20,'首次回击|生成冰桥','flip',1,'ice'],
 ['流刃',1,16,'每次点星追金|共两次','light',1,'gold',1,2],
 ['断流',1,17,'撞墙四次|剑气破两靶','wall',4,'strike',2],
 ['虚步',1,21,'出轨留残影|共两次','loop',1,'delay',1,2],
 ['逆锋',1,18,'首次救球|破靶并追金','save',1,'riposte'],
 ['藏锋',0,19,'回击两次|补一颗锁球','flip',2,'bank'],
 ['秘星',1,24,'撞墙三次|补亮两星','wall',3,'light',2],
 ['幻月',1,23,'首次落靶|镜像延迟入场','drop',1,'delay'],
 ['时砂',1,27,'首次撞柱|使时间延长 2 秒','stud',1,'time'],
 ['占星',1,25,'首次出轨|全点四星','loop',1,'light',4],
 ['影跃',1,22,'连击满五|开启穿梭','hit',5,'portal'],
 ['永昼',1,26,'每次点星|存一能量至下轮','light',1,'charge',1,2],
 ['逆鳞',1,30,'首次撞柱|生成冰桥','stud',1,'ice'],
 ['爆破锤',1,18,'首次出轨|击落两靶','loop',1,'strike',2],
 ['双响',1,0,'首次回击|弹出分身','flip',1,'spawn'],
 ['裂空',1,13,'击落两靶|直接上轨','drop',2,'track'],
 ['北斗',1,24,'首次回击|补亮两星','flip',1,'light',2],
 ['诱导',1,29,'撞墙两次|直取金星','wall',2,'gold'],
 ['折跃',1,22,'首次回击|开门穿梭','flip',1,'portal'],
 ['回收',0,30,'出轨后锁球|共两次','loop',1,'bank',1,2],
 ['残响',1,21,'连击满六|延迟放出两球','hit',6,'delay',2],
 ['宝瓶',1,8,'连击满八|收获随机药剂','hit',8,'bottle'],
 ['破晓',1,9,'首次点星|直冲高架','light',1,'track'],
 ['极光',1,7,'首次出轨|架桥并补星','loop',1,'aurora']
]
const uniques=[
 ['烬心','首次撞柱释放剑气破靶','stud',1,'strike'],
 ['空天号','首次主动回击进轨','flip',1,'track'],
 ['幻体','首次出轨产生残影','loop',1,'delay'],
 ['锁链锚','前三次撞墙后自动锁球','wall',3,'bank'],
 ['伏兵','首个落靶引出援军','drop',1,'spawn'],
 ['冬将军','首次出轨生成冰桥','loop',1,'ice'],
 ['裂界','第 5 连击打开虫洞','hit',5,'portal'],
 ['红巨星','首次救球后点亮四星','save',1,'light',4],
 ['天狼','首次破靶后追击金星','drop',1,'gold'],
 ['镜刃','首次点星后召唤分身','light',1,'spawn'],
 ['续命环','第 10 连击延长两秒','hit',10,'time'],
 ['天火','第 7 连击触发两道剑气','hit',7,'strike',2],
 ['旧站牌','首次出轨时锁球','loop',1,'bank'],
 ['盲盒','首次四星齐亮时收到药剂','constellation',1,'bottle'],
 ['月犬','第 4 次碰壁会追击金星','wall',4,'gold'],
 ['永夜灯','第 6 连击点亮一星','hit',6,'light'],
 ['静海','首次救球延长两秒','save',1,'time'],
 ['预支券','首次回击为下一轮充能','flip',1,'charge'],
 ['磁鼓','首次救球再次上轨','save',1,'track'],
 ['琥珀','首次传送召来冰桥','warp',1,'ice'],
 ['三色帆','第 3 次撞柱制造延迟分身','stud',3,'delay'],
 ['落日瓶','首次出轨补亮两星','loop',1,'light',2],
 ['天河水','首次破靶生成冰桥并补星','drop',1,'aurora'],
 ['雾中剑','第 8 连击剑气破靶并追金','hit',8,'riposte']
]
function extendPools(){
 relics.push(...moreRelics,...uniques.map(a=>a.slice(0,2)))
 premium.forEach(([n,cost,art,d,k,at,what,q=1,count=1],i)=>{
  const col=[rose,ice,grape,mint,lemon][Math.floor(i/6)]
  card(n,cost,art,col,d,m=>m.effects.push({k,at,what,q,count,progress:0,name:n}))
 })
}
function runEffects(b,k,x,y){
 if(k==='loop')run.loops++
 const isHit=['jump','flip','stud','warp','drop','loop','constellation'].includes(k)
 for(const e of mod.effects){
  if(!e.count||!(k===e.k||e.k==='hit'&&isHit||e.k==='light'&&k==='constellation'))continue
  if(++e.progress<e.at)continue
  e.progress=0;e.count--
  signal(x,y,e.name,grape)
  for(let i=0;i<e.q;i++)switch(e.what){
   case 'charge':nextPower(1);break
   case 'spawn':cloneAt(x,y);break
   case 'delay':cloneAt(x,y,.45+.25*i);break
   case 'ice':mod.bridge++;break
   case 'aurora':mod.bridge++
   case 'light':lightOne(b,x,y);break
   case 'riposte':blastTarget(b,x,y)
   case 'gold':aimAt(b,-1);break
   case 'strike':blastTarget(b,x,y);break
   case 'time':limit=Math.min(19,limit+2);break
   case 'bank':bankBall();break
   case 'track':if(!b.ride)enterTrack(b);break
   case 'portal':if(!b.ride){
    b.x=x>0?-163:126;b.y=311;b.vx=b.x>0?-280:280;b.vy=-440;b.vz=310;b.warp=simTime+1.2
    reward(b,'warp',190,b.x,b.y,grape)
   }break
   case 'bottle':if(!run.brewed&&run.potions.length<3){run.brewed=true;run.potions.push(rollPotion())}break
  }
 }
}
function setupExtras(m){
 passiveEffects(m)
 for(const id of run.items)if(id>=34){
  const [name,,k,at,what,q=1]=uniques[id-34]
  m.effects.push({k,at,what,q,name,count:1,progress:0})
 }
 if(!m.dispel){
  if(run.curse===6)m.long-=24
  if(run.curse===8)m.stud=0
 }
 foeBuild(m)
}
function cardOffers(){
 const all=heroPool().concat(Array.from({length:6},(_,i)=>50+run.hero*6+i))
 const g=[...Array.from({length:10},(_,i)=>40+i),...Array.from({length:12},(_,i)=>68+i)]
 function sample(list,match){
  const usable=list.filter(isCardOpen),missing=usable.filter(n=>!inDeck(n))
  const linked=missing.filter(n=>linkList(n).some(([p])=>inDeck(p)))
  return pick(match&&linked.length?linked:missing.length?missing:usable)
 }
 const a=sample(all,Math.random()<.55),b=sample(g,Math.random()<.45)
 return [a,b,sample([0,1,2,3,4,5,6,7,8,9,19,20,21,...all,...g].filter(x=>x!==a&&x!==b),false)]
}
function drawRelics(n,source='ordinary',except=[]){
 const [a,b]=source==='elite'?[34,46]:source==='event'?[46,58]:[0,34]
 const ids=[]
 for(let i=a;i<b;i++)if(isRelicOpen(i)&&!has(i)&&!except.includes(i))ids.push(i)
 return shuffle(ids).slice(0,n)
}
const origin=id=>id<34?'普通':id<46?'精英专属':'奇遇专属'
const rollPotion=()=>Math.floor(Math.random()*potions.length)
