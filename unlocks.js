'use strict'
// Discovery opens an item in its own pool. It never inserts one into the current deck.
const discoveryNames={
 hero0:'绯羽胜场',hero1:'凛胜场',hero2:'星巫胜场',win:'战斗胜利',elite:'击败精英',
 boss:'击败守门人',event:'完成奇遇',upgrade:'锻造卡牌',loop:'完成回环',
 jackpot:'触发奖池',combo:'联携回合',clear:'登顶星塔'
}
const discoveryRules={card:new Map(),relic:new Map()}
function setMilestones(kind,first,key,steps){
 steps.forEach((goal,i)=>discoveryRules[kind].set(first+i,{key,goal,token:kind+':'+(first+i)}))
}
for(let h=0;h<3;h++)setMilestones('card',53+6*h,'hero'+h,[1,5,15])
for(const [kind,first,goals] of [
 ['card',71,[['win',3],['loop',6],['jackpot',3],['combo',10],['upgrade',2],['boss',1],['elite',5],['win',40],['clear',1]]],
 ['relic',24,[['win',2],['combo',3],['upgrade',1],['loop',12],['boss',3],['jackpot',12]]]
])goals.forEach(([key,goal],i)=>setMilestones(kind,first+i,key,[goal]))
setMilestones('relic',38,'elite',[1,2,3,5,7,9,12,16])
setMilestones('relic',52,'event',[1,2,4,6,9,12])
const discoveryTrack=Object.fromEntries(Object.keys(discoveryNames).map(key=>[key,
 [...discoveryRules.card.values(),...discoveryRules.relic.values()].filter(rule=>rule.key===key)
]))
function discoveryOpen(rule){return !rule||(meta.progress?.[rule.key]||0)>=rule.goal}
function isCardOpen(id){return discoveryOpen(discoveryRules.card.get(id))}
function isRelicOpen(id){return discoveryOpen(discoveryRules.relic.get(id))}
function unreadUnlockCount(){return meta.discoveries?.length||0}
let discoveriesPending=0
function milestone(key,value=1){
 if(!Object.hasOwn(discoveryTrack,key)||!Number.isSafeInteger(value)||value<1)return
 const track=discoveryTrack[key]
 meta.progress??={}
 const before=meta.progress[key]||0
 // Stop writing high-frequency counters to localStorage once the final reward is earned.
 const after=Math.min(before+value,Math.max(...track.map(r=>r.goal)))
 if(after>before){
  meta.progress[key]=after
  const unlocked=track.filter(r=>r.goal>before&&r.goal<=after)
  if(unlocked.length){
   meta.discoveries??=[]
   meta.discoveries.push(...unlocked.map(r=>r.token))
   discoveriesPending+=unlocked.length
  }
  save()
 }
 if(discoveriesPending&&!['combo','loop','jackpot'].includes(key)&&typeof toast==='function'){
  toast('图鉴解锁 ＋'+discoveriesPending)
  discoveriesPending=0
 }
}
function discoveryCardOwner(id){
 for(const [first,last,size] of [[10,19,3],[22,40,6],[50,68,6]]){
  if(id>=first&&id<last)return Math.floor((id-first)/size)
 }
 return 3
}
const discoveryCSS=`<style>
#dialog.collection{width:969px;padding:22px 26px}
#dialog.collection h2{margin:0 0 13px}
#dialog.collection .return{margin-top:14px}
#journal{font-size:19px}
#journal nav{display:flex;justify-content:center;align-items:center;gap:11px;min-height:46px}
#journal nav+nav{margin-top:7px}
#journal button{font-size:19px;line-height:24px;padding:8px 15px}
#journal button[aria-pressed=true]{color:#141728;background:var(--mint);border-color:#defefa;box-shadow:inset 0 -4px #39a6a2,0 4px #090622}
#journal button:disabled{opacity:.43}
#journal .entries{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:13px 0}
#journal .entry{display:grid;grid-template-columns:74px 1fr;gap:10px;align-items:center;text-align:left;padding:9px 12px;height:119px;border:2px solid #534679;background:#14132e;border-radius:6px}
#journal .entry.new{border-color:var(--gold)}
#journal .art{display:grid;place-items:center;height:50px;border:2px solid var(--edge);background:#201c48}
#journal canvas{width:69px;height:44px}
#journal .locked .art{filter:saturate(.5) brightness(.75)}
#journal .head,#journal .foot{display:flex;gap:5px;align-items:center;justify-content:space-between}
#journal .head{font-size:20px;color:#fff7df}
#journal .desc{font-size:16px;color:#dfdcff;line-height:18px;height:38px;display:flex;align-items:center}
#journal .foot,#journal .head small,#journal .note{color:var(--dim);font-size:16px}
#journal .note{margin-bottom:7px}
#journal .foot b{color:var(--mint)}
#journal .head em{color:var(--gold);font-size:16px;font-style:normal}
#journal .locked .foot{color:var(--gold)}
#journal .line{height:4px;background:#362f5c;margin-top:4px}
#journal .line i{display:block;height:100%;background:var(--mint)}
#journal .locked .line i{background:var(--gold)}
.mobile #dialog.collection{width:682px;padding:21px}
.mobile #journal .entries{grid-template-columns:1fr;gap:8px}
.mobile #journal .entry{grid-template-columns:104px 1fr;height:123px;gap:16px}
.mobile #journal .art{height:68px}
.mobile #journal canvas{width:100px;height:62px}
.mobile #journal .desc,.mobile #journal .head small,.mobile #journal .foot,.mobile #journal .note{font-size:20px;line-height:26px}
.mobile #journal .head{font-size:24px}
.mobile #journal button{font-size:22px;line-height:32px}
</style>`
function collectionView(){
 const fresh=new Set(meta.discoveries||[])
 discoveriesPending=0
 if($('toast').textContent.startsWith('图鉴解锁'))$('toast').textContent=''
 const categories={card:['绯羽','凛','星巫','通用'],relic:['普通','精英专属','事件专属']}
 function entry(kind,id){
  const card=kind==='card',rule=discoveryRules[kind].get(id),obj=card?cards[id]:relics[id]
  const group=card?discoveryCardOwner(id):id<34?0:id<46?1:2
  const open=discoveryOpen(rule),recent=fresh.has(rule?.token),v=rule?Math.min(meta.progress?.[rule.key]||0,rule.goal):0
  const fraction=rule?v/rule.goal:1
  const tag=categories[kind][group]+(card?' · '+obj.cost+' 能量':'遗物')
  const name=card?obj.name:obj[0],desc=card?obj.desc.replaceAll('|',' '):obj[1]
  const art=card?'<div class="art" data-art="'+id+'"><canvas width="64" height="40"></canvas></div>':'<div class="art">'+icon(['relic','skull','help'][group],['#ffd766','#ff8497','#c396ff'][group],34)+'</div>'
  const foot='<span>'+(rule?discoveryNames[rule.key]+'　'+v+' / '+rule.goal:'初始可用')+'</span>'+(open?'<b>已解锁</b>':'待解锁')
  const html='<div class="entry '+(open?'':'locked ')+(recent?'new':'')+'">'+art+'<div><div class="head"><strong>'+name+'</strong>'+(recent?'<em>新</em>':'')+'<small>'+tag+'</small></div><div class="desc">'+desc+'</div><div class="foot">'+foot+'</div><div class="line"><i style="width:'+fraction*100+'%"></i></div></div></div>'
  return {kind,group,open,recent,fraction,html,token:rule?.token}
 }
 const catalog=[...cards.map((_,i)=>entry('card',i)),...relics.map((_,i)=>entry('relic',i))]
 const totals=kind=>catalog.filter(o=>o.kind===kind&&o.open).length+' / '+catalog.filter(o=>o.kind===kind).length
 const goals=catalog.filter(o=>o.token).sort((a,b)=>Number(b.recent)-Number(a.recent)||Number(a.open)-Number(b.open)||b.fraction-a.fraction)
 let tab='goals',group=-1,page=0
 function tabBtn(kind,key,label,on){return '<button data-'+kind+'="'+key+'" aria-pressed="'+on+'">'+label+'</button>'}
 function show(){
  const data=tab==='goals'?goals:catalog.filter(o=>o.kind===tab&&(group<0||o.group===group))
  const last=Math.max(0,Math.ceil(data.length/6)-1),visible=data.slice(page*6,page*6+6)
  const tabs=[['goals','解锁进度'],['card','卡牌 '+totals('card')],['relic','遗物 '+totals('relic')]].map(([k,label])=>tabBtn('tab',k,label,tab===k)).join('')
  const filters=tab==='goals'?'':('<nav>'+['全部',...categories[tab]].map((s,i)=>tabBtn('group',i-1,s,group===i-1)).join('')+'</nav>')
  const pager='<nav><button data-page="-1" '+(!page?'disabled':'')+'>上一页</button><span>'+(page+1)+' / '+(last+1)+'</span><button data-page="1" '+(page===last?'disabled':'')+'>下一页</button></nav>'
  pop('collection','星塔图鉴',discoveryCSS+'<section id="journal"><nav>'+tabs+'</nav>'+filters+'<div class="entries">'+visible.map(o=>o.html).join('')+'</div><div class="note">进度跨局保留 · 解锁后加入对应掉落池 · 商店只卖普通遗物</div>'+pager+'</section>')
  if(visible.some(o=>o.recent)){
   meta.discoveries=meta.discoveries.filter(token=>!visible.some(o=>o.token===token))
   save()
  }
  $('journal').onclick=e=>{
   const el=e.target.closest('button')
   if(!el||el.disabled)return
   if(el.dataset.tab){tab=el.dataset.tab;group=-1;page=0}
   if(el.dataset.group!=null){group=Number(el.dataset.group);page=0}
   if(el.dataset.page)page=Math.max(0,Math.min(last,page+Number(el.dataset.page)))
   show()
  }
 }
 show()
}
