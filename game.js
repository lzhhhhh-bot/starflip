'use strict'
const heroes=[
 ['绯羽','烈火飞手','每 5 连击，倍率 ×1.5','炎星齐射','焚场 · 飞车 · 不死鸟',rose],
 ['凛','寒锋剑客','挡板回击 ×2，金星加 240','霜刃一闪','御剑 · 破阵 · 冰镜',ice],
 ['星巫','星界术士','第 3 张双发，倍率 ×3','星界爆裂','星门 · 星图 · 时序',grape]
]
const cards=[]
function card(name,cost,art,col,desc,use){cards.push({name,cost,art,col,desc,use})}
card('双子星',1,0,mint,'额外发射|1 颗弹球',m=>m.count++)
card('陨星',1,1,'#ff8f5f','基础分 +300|球体增大',m=>{m.base+=300;m.r+=3})
card('连锁',1,2,grape,'每 4 连击|倍率 ×1.5',m=>m.chain++)
card('光盾',1,3,ice,'护甲 +12|救球 1 次',m=>{m.armor+=12;m.save++})
card('超载',2,4,lemon,'最终倍率|直接 ×4',m=>m.mult*=4)
card('穿星',1,5,grape,'穿透障碍和星柱|星柱分 ×3',m=>{m.ghost=true;m.stud*=3})
card('长翼',1,6,lime,'挡板加长|回击加 240 分',m=>{m.long+=16;m.flip+=240})
card('失重',1,7,mint,'重力减 35%|飞跃加 400 分',m=>{m.gravity*=.65;m.jump+=400})
card('热修',1,8,rose,'发射时回 8 血|基础分 +120',m=>{m.heal+=8;m.base+=120})
card('折射',0,9,lemon,'每次撞墙|额外 +30 分',m=>m.wall+=30)
card('焰分身',1,0,'#ff7e69','第 3 连击时|分裂出 2 球',m=>m.split+=2)
card('流星雨',2,1,rose,'额外发射 3 球|重力 +15%',m=>{m.count+=3;m.gravity*=1.15})
card('共燃',1,4,lemon,'每颗在场弹球|碰撞分 +40%',m=>m.fire+=.4)
card('拔刀',1,6,mint,'挡板回击时|分裂出新球',m=>m.blade+=2)
card('寒星斩',1,7,ice,'前两次金星 ×3|救球 1 次',m=>{m.gold*=3;m.save++})
card('凝霜',1,2,grape,'每次回击|基础分 +600',m=>m.flip+=600)
card('复写',1,5,grape,'重复前张牌|复写牌除外',m=>{if(m.last!==null)applyEffect(m,m.last)})
card('星尘',0,9,rose,'本轮每出一张牌|基础分 +100',m=>m.dust+=100)
card('逆转',1,4,lemon,'每打过一张牌|倍率再 ×1.7',m=>m.mult*=1.7**m.played)
card('奇点',2,5,grape,'每 8 连击|倍率 ×4',m=>m.voids++)
card('跃迁',1,6,mint,'飞跃或救球|倍率 ×2',m=>m.air*=2)
card('反应炉',1,1,'#ff924f','额外发射 1 球|倍率 ×1.6',m=>{m.count++;m.mult*=1.6})
registerCards()
const relics=[['双轨炮','每轮额外发射一球'],['不灭灯芯','每轮自动救球 1 次'],['星图','基础倍率 ×2'],['熔核','每次碰撞加 80 分'],['晶能电池','出牌能量 +1'],['守卫','每轮护甲 +8'],['回声','连锁每 4 击多乘 1.5']]
const lab=[['生命舱','生命上限 +12',5,3],['聚能器','基础分 +100',5,3],['备用电池','每场首轮能量 +1',1,9],['引力臂','挡板延长 6',2,6]]
extendPools()
const moves=curses
const has=i=>run.items.includes(i)
let liftAge=[0,0]
let meta={stars:0,levels:[0,0,0,0],best:0,mute:false,hero:0},run,mod,phase='prep',balls=[],held=[false,false],flips=[0,0],heat=[0,0,0,0,0],rocks=[],fx=[],shake=0,simTime=0,limit=13
let hand=[],used=[],chips=0,mult=1,hits=0,cutTime=0,featured=false,timer=0,modal='',dirty=true,nowTime=0,notice=0,screenDamage=0
try{Object.assign(meta,JSON.parse(localStorage.starflip1||'{}'))}catch{}
function save(){try{localStorage.starflip1=JSON.stringify(meta)}catch{}}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const face=i=>'p'+i+'.webp',put=(id,s)=>$(id).innerHTML=s
const mx=()=>100+run.levels[0]*12+run.bonus,atk=()=>foeIntent().attack,intent=()=>foeIntent().curse
const score=()=>Math.floor(chips*mult*(!mod.dispel&&(run.curse===1||run.curse===4)?.5:1)),damage=()=>Math.max(0,Math.floor(foeDamage(Balance.damage(score()))))
const energy=()=>3+run.power+2*buffs(1)+Number(has(4))+(run.turn===1?run.levels[2]+Number(has(23)):0)-Number(run.curse===5&&!buffs(4))
const maxMult=()=>!mod.dispel&&run.curse===2?6:65536
const iconBtn=(id,s,col,n,extra='')=>put(id,icon(s,col,n)+extra)
function begin(i,n=0){
 closePop();meta.hero=i;meta.path=n;save()
 run={...towerFields(),path:n,cycled:false,power:0,nextPower:0,memory:null,reserve:0,hero:i,turn:1,hp:100+meta.levels[0]*12,levels:meta.levels.slice(),items:[],deck:[...routeOf(i,n)[4]],draw:[],discard:[],total:0,earned:0}
 placeHero()
}
function placeHero(){
 const i=run.hero
 $('face').src=$('jump').src=face(i)
 $('game').style.setProperty('--hero',heroes[i][5])
 put('hero',heroes[i][0]);iconBtn('swap','swap',mint,18,' 联携')
 put('passive',heroes[i][2])
}
function encounter(){
 const l=run.level
 surge=false;configureTable(l);lit.fill(false);makeStage()
 run.enemy=run.vitality=enemyVitality();run.turn=1;run.curse=-1;run.brewed=false;run.loops=run.combos=run.jackpots=0;foeStart()
 if(!run.wins&&run.newCard==null){hand=run.deck.slice(0,5);run.draw=shuffle(run.deck.slice(5))}
 else{run.draw=shuffle(run.deck.slice());if(run.newCard!=null&&run.draw.includes(run.newCard)){run.draw.splice(run.draw.indexOf(run.newCard),1);run.draw.unshift(run.newCard);run.newCard=null}deal()}
 run.discard=[]
 enemyUI()
 prep()
}
function enemyUI(){
 const id=run.node.mob
 $('beast').src=foeArt(id)
 cosmos($('sky'),1+tier())
 const hue=(Math.floor(id/3)*43+id*17)%360
 $('beast').style.filter='hue-rotate('+hue+'deg) drop-shadow(0 0 6px '+(id>=27?lemon:id>=18?rose:grape)+')'
 put('route','第 '+run.floor+' / 45 层 <span>'+types[run.node.type][0]+'</span>')
}
function deal(){
 hand=[]
 while(hand.length<5){
  if(!run.draw.length){run.draw=shuffle(run.discard);run.discard=[]}
  hand.push(run.draw.shift())
 }
}
function prep(resuming=false){
 const nextSurge=run.enemy<=run.vitality*.55
 if(nextSurge&&!surge)toast('二阶段 · '+surges[run.level][0]+' · 上层挡板开启')
 $('beast').className='';$('pilot').classList.remove('ouch')
 surge=nextSurge;reserveOn=false
 if(!resuming){run.power=run.nextPower;run.nextPower=0;run.cycled=false;run.buff={}}
 phase='prep';if(lit.every(Boolean))lit.fill(false);used=[];balls=[];fx=[];hits=0;liftAge=[0,0];flips=[0,0];held=[false,false];simTime=0;featured=false;cutTime=timer=0
 $('cut').className='';$('hit').textContent='';$('triggers').textContent=''
 rocks=[0,4,11].includes(run.curse)?tableSpec.blocks:[]
 build();checkpoint()
}
function build(){
 mod={effects:[],base:run.levels[1]*100,energy:energy(),armor:has(5)?8:0,count:1+Number(has(0)),save:Number(has(1)),long:run.levels[3]*6,chain:Number(has(6)),gravity:run.curse===3?1.45:1,r:12,ghost:false,heal:0,mult:has(2)?2:1,stud:1,flip:0,wall:0,jump:0,air:1,split:0,fire:0,blade:0,gold:1,dust:0,last:null,played:0,voids:0}
 compileHand(mod);setupExtras(mod)
 mod.capacity=energy()+Number(!!mod.dispel&&run.curse===5&&!buffs(4))
 mod.energy+=mod.capacity-energy()
 rocks=!mod.dispel&&[0,4,11].includes(run.curse)?tableSpec.blocks:[]
 mod.long=Math.min(28,mod.long);mod.r=Math.min(18,mod.r);mod.count=Math.min(8,mod.count)
 mod.released=reserveOn&&(mod.dispel||run.curse!==9)?Math.min(run.reserve,8-mod.count):0;mod.count+=mod.released
 chips=mod.base+mod.dust*used.length;mult=Math.min(maxMult(),mod.mult)
 ui()
}
function play(i){
 if(phase!=='prep'||modal)return
 let n=used.indexOf(i)
 if(n!==-1)used.splice(n,1)
 else if(hand[i]===16&&mod.last===null)return toast('先出一张可复写的牌')
 else if(cards[hand[i]].cost>mod.energy)return toast('能量不足 · 点已出牌可撤回')
 else {used.push(i);tone(330+used.length*110,.14,'triangle',.18);tone(960,.05,'square',.03,.06)}
 build()
}
function launch(){
 if(modal||phase!=='prep')return
 if(mod.energy<0)return toast('能量不足，请撤回一张牌')
 if(mod.forecast)return toast('预演后还需出一张牌，或点预演撤回')
 if(used.some((p,n)=>hand[p]===16&&!used.slice(0,n).some(j=>![16,38].includes(hand[j]))))return toast('复写之前需要一张可复写的牌')
 run.reserve-=mod.released
 if(mod.links.size)run.combos++
 phase='live';run.hp=Math.min(mx(),run.hp+mod.heal);limit=(!mod.dispel&&[7,11].includes(run.curse)?9:13)+2*has(26)
 for(let i=0;i<mod.count;i++)emitBall(i)
 startEffects()
 riff([220,330,440,660,880]);tone(90,.36,'sawtooth',.08,0,540)
 ui()
}
function burst(x,y,col,txt,strong){
 let [X,Y]=project(x,y,18)
 const dot=(t,r,obj)=>fx.push({life:t,full:t,x:X,y:Y,r,col,vx:0,vy:0,...obj})
 if(strong)dot(.29,62,{ring:true})
 for(let i=0;i<(strong?17:4);i++){
  const a=Math.random()*TAU,f=60+Math.random()*180
  dot(.14+Math.random()*.26,2+Math.random()*5,{vx:f*cos(a),vy:f*sin(a),col:i%3?col:'#fff'})
 }
 if(txt)dot(.53,strong?24:17,{txt,vy:-95,x:clamp(X,55,650)})
 if(fx.length>420)fx.splice(0,fx.length-420)
}
function reward(b,k,v,x,y,col=mint){
 if(k==='block'){burst(x,y,rose,'封锁',false);tone(95,.12);return}
 const count=['jump','flip','stud','warp','drop','loop','constellation'].includes(k)
 if(count)hits++
 let factor=1,special=''
 if(k==='loop'){factor=b.turbo?4:2;b.turbo=false;special='回环 ×'+factor}
 if(k==='constellation'){special='四星 ×3';factor=3}
 if(k==='warp'){factor=portalEvent(b);special=factor>1?'潮汐 ×3':'传送 +190'}
 if(k==='stud'&&col===lemon)goldEvent(b)
 if(k==='stud'&&col===lemon&&!drops.some(Boolean)){factor=5;run.jackpots++;drops.fill(1);special='奖池 ×5';riff([523,659,784,1046,1318])}
 if(k==='drop'&&!mod.bank&&run.reserve<3){mod.bank=true;run.reserve++;special='锁球 +1'}
 if(k==='jump'||k==='save')factor*=mod.air
 if(k==='jump')v+=mod.jump
 if(k==='wall')v+=mod.wall
 if(k==='stud'){
  if(col===lemon){mod.golds=(mod.golds||0)+1;if(mod.golds<=2)factor*=mod.gold;if(run.hero===1)v+=240}
  v*=mod.stud
 }
 if(k==='flip'){
  if(!mod.parry){mod.parry=true;const guard=(run.hero===1?9:4)+4*has(22);mod.armor+=guard;special='回击 +'+guard+' 甲';showLife()}
  v+=mod.flip
  if(run.hero===1)factor*=2
  if(mod.blade>0&&balls.length<8){mod.blade--;emitBall(balls.length,b)}
 }
 if(count&&hits===3)for(let j=0;j<mod.split&&balls.length<8;j++)emitBall(balls.length,b)
 if(count&&hits%4===0)factor*=1.5**mod.chain
 if(count&&hits%5===0&&run.hero===0)factor*=1.5
 if(count&&hits%8===0)factor*=4**mod.voids
 v=Math.round((v+(has(3)?80:0))*(1+mod.fire*balls.length))
 chips+=v;mult=Math.min(maxMult(),mult*factor)
 const loud=factor>1||k==='jump'||k==='save'
 shake=Math.max(shake,loud?6:k==='stud'?3:1)
 burst(x,y,loud?lemon:col,special||(k==='save'?'救球!':factor>1?'×'+(+factor.toFixed(1)):'+'+v),loud)
 blip(k,hits,loud)
 if(!featured&&score()>=18000*(1+tier())**2){
  featured=true;cutTime=1.15;$('cut').className='show'
  put('call',heroes[run.hero][3]+'<b>'+fmt(score())+'</b>')
  riff([[262,392,523,659,784,1046],[330,494,660,988,1320],[294,349,440,587,698,880]][run.hero],.085)
  tone(180,.65,'triangle',.23,0,45)
 }
 foeHit(b,k,x,y,col)
 react(b,k,x,y,col);runEffects(b,k,x,y)
 dirty=true
}
function settle(){
 if(phase!=='live')return
 phase='strike';timer=.95;balls=[];held=[false,false]
 run.enemy=Math.max(0,run.enemy-damage())
 run.total+=score();meta.best=Math.max(score(),meta.best);save()
 $('beast').className='hurt';put('hit','−'+fmt(damage()))
 shake=12;burst(-20,225,lemon,'',true);tone(245,.45,'sawtooth',.14,0,34)
 ui()
}
function advance(){
 if(phase==='strike'){
  $('beast').className=''
  if(run.enemy<=0)return wonFight()
  phase='counter';timer=1;run.curse=intent()
  screenDamage=Math.max(0,atk()-mod.armor);run.hp=Math.max(0,run.hp-screenDamage)
  foeCounter();$('pilot').classList.add('ouch');$('hit').textContent=''
  tone(180,.34,'square',.07,0,41);ui()
 }else{
  $('pilot').classList.remove('ouch')
  if(run.hp<=0){forget();return finish(false)}
  run.turn++;run.discard.push(...hand);deal();prep()
 }
}
function bar(value,max){return '<div class="bar"><i style="width:'+value/max*100+'%"></i><span>'+fmt(value)+' / '+fmt(max)+'</span></div>'}
function tile(id,k=-1){
 const a=cards[id],u=used.indexOf(k),out=k>=0&&u<0&&a.cost>mod.energy
 return '<button class="card '+(u>=0?'used':out?'out':'')+'" style="--ink:'+a.col+'" data-art="'+id+'" '+(k<0?'':'data-play="'+k+'"')+'><strong><i>'+a.cost+'</i>'+a.name+(run.up.includes(id)?'+':'')+'</strong><canvas width="64" height="40"></canvas><span>'+(id===39&&run.memory!=null?'重放上次记录|'+cards[run.memory].name:a.desc).replace('|','<br>')+'</span>'+(u>=0?'<em>已出 '+(u+1)+'</em>':'')+'</button>'
}
function paintAll(root){root.querySelectorAll('[data-art]').forEach(el=>{const a=cards[el.dataset.art];painting(el.querySelector('canvas'),a.art,a.col)})}
function update(){
 dirty=false
 put('points',fmt(score()));$('points').style.fontSize=score()>=1e9?'25px':score()>=1e8?'29px':score()>=1e6?'36px':'46px'
 $('multi').style.fontSize=mult>=1000?'18px':'24px';$('chips').style.fontSize=chips>=10000?'19px':'24px';put('chips',fmt(chips));put('multi',''+Number(mult.toFixed(2)))
 iconBtn('dmg','sword',rose,20,' 预计伤害 <b>'+fmt(damage())+'</b>')
 if(phase==='live'){
  $('intent').querySelector('b').textContent='−'+atk()
  put('triggers',hits?hits+' HIT':'')
  put('fire',Math.ceil(limit-simTime)+' s · '+balls.length+' 球')
  put('tips',damage()>=run.enemy?'已达斩杀线！':'看准时机点按挡板')
 }
}
function showLife(){
 put('life',icon('heart',rose,24)+bar(run.hp,mx())+(mod.armor?icon('shield',mint,18)+mod.armor:''))
}
function ui(){
 document.body.classList.add('fight')
 const ready=phase==='prep',live=phase==='live'
 iconBtn('wallet','gem',lemon,19,' '+run.gold)
 put('turn','回合 '+run.turn)
 showLife()
 put('monster','<strong>'+(surge?'Ⅱ · ':'')+roster[run.node.mob][0]+'</strong>'+bar(run.enemy,run.vitality))
 put('intent',icon('sword',rose,20)+' '+foeIntent().name+' <b>−'+atk()+'</b><div>特性与对策　›</div>')
 iconBtn('relics','relic',lemon,21,' 背包 '+run.potions.length)
 iconBtn('deck','deck',ice,20,' '+routeOf(run.hero,run.path)[0])
 cardInfo()
 iconBtn('charge','bolt',lemon,26,' 能量 <b>'+mod.energy+' / '+mod.capacity+'</b>')
 put('cells',Array.from({length:mod.capacity},(_,i)=>'<i class="'+(i<mod.energy?'on':'')+'"></i>').join(''))
 put('hand',hand.map((id,k)=>tile(id,k)).join(''));paintAll($('hand'))
 $('hand').classList.toggle('locked',!ready)
 put('tips',ready?(used.length?mod.count+' 球 · 救球 '+mod.save+' 次':'点击手牌强化弹球'):'本轮结算')
 reserveLabel()
 $('fire').disabled=!ready
 put('fire',ready?icon('launch','#431c33',24)+' 发射弹球':phase==='counter'?'敌方行动':'伤害结算')
 put('keys',document.body.classList.contains('mobile')?'点按台面左右侧接球':(ready?'<kbd>空格</kbd> 发射　':'')+'<kbd>A</kbd> <kbd>D</kbd> 挡板')
 put('status',phase==='strike'?'伤害 '+fmt(damage()):phase==='counter'?'生命 −'+screenDamage:run.curse>=0?(mod.dispel?'封锁解除':moves[run.curse]):'')
 if(!live)put('triggers','')
 update()
}

function toast(s){put('toast',s);notice=1.75}
function closePop(){
 modal='';$('pop').hidden=true;held=[false,false];pointers.clear()
}
function pop(id,title,body,can=true){
 document.body.classList.toggle('fight',['prep','live','strike','counter'].includes(phase))
 modal=id;held=[false,false];$('pop').hidden=false
 $('dialog').className='box '+id
 put('dialog','<h2>'+title+'</h2>'+body+(can?'<button data-do="close" class="return">返回</button>':''))
 paintAll($('dialog'));$('dialog').scrollTop=0
}
function select(){
 const rank=meta.maxAsc?'<button data-t="rank">升阶 '+(meta.asc||0)+' / '+meta.maxAsc+'</button>':''
 pop('select','选择弹球手','<div class="heroes">'+heroes.map((a,i)=>'<button data-do="hero'+i+'" style="--t:'+a[5]+'"><img src="'+face(i)+'"><strong>'+a[0]+'</strong><b>'+a[1]+'</b><p>'+a[2]+'</p><small>'+a[4]+'</small></button>').join('')+'</div><nav class="setup"><button data-t="work">'+icon('gem',grape)+' 星核工坊　'+meta.stars+'</button><button data-t="collection">'+icon('deck',mint)+' 解锁图鉴</button>'+rank+'</nav>')
}
function finish(won){
 phase='end'
 if(!won){meta.stars++;run.earned++;save();riff([294,220,165,110],.19)}
 finishBack()
}
function shop(){
 pop('shop','星核工坊　'+icon('gem',grape,26)+meta.stars,'<p>永久强化 · 下一局生效</p>'+lab.map(([n,d,max,cost],i)=>'<button class="upgrade" data-do="buy'+i+'"><b>'+n+' '+meta.levels[i]+'/'+max+'</b>'+d+'<span>'+(meta.levels[i]===max?'已满级':icon('gem',grape)+cost*(1+meta.levels[i]))+'</span></button>').join(''))
}
function back(){
 if(modal==='home'||modal==='map'||modal==='end')return
 if(modal==='overview')return closePop()
 if(phase==='end')return finishBack()
 if(phase==='home')return ['collection','shop','stylepick','confirm'].includes(modal)?select():home()
 if(phase==='map')return mapView()
 if(phase==='room'){
  if(modal===run.room&&run.room!=='loot')return
  return room()
 }
 closePop()
}
function finishBack(){
 pop('end',run.hp>0?'星塔登顶！':'远征结束','<p>第 '+run.floor+' 层 · '+run.wins+' 胜　得分 '+fmt(run.total)+'　星核 +'+run.earned+'</p><p>历史单轮最高 '+fmt(meta.best)+'</p><button data-t="home">返回主菜单</button>',false)
}
function pause(){
 if(!modal)pop('pause','暂停','<p>历史单轮最高分 '+fmt(meta.best)+'</p><button data-do="close">继续游戏</button> <button data-t="home">保存并退出</button>',false)
}
function guide(){
 pop('help','怎么玩','<article><b>'+tableSpec.title+' · '+tableSpec.help+'</b><br>敌人生命降至 55% 后，下轮开启上层挡板，左右键同步控制。'+surges[run.level][1]+'<br>每轮首个落靶锁一颗备用球，上限三颗，下一轮起点发射键上方释放。<br>① 点左上角查看联携。按顺序打出能量允许的牌，点已出的牌可撤回。<br>② 空格或点击发射。按 A / D、方向键或触摸台面两侧，看准来球点按回击，长按只能挡球。每轮首次回击加 4 甲，凛加 9 甲。全部掉球或倒计时结束后结算。<br>③ 清空字母靶再撞金星 ×5，上轨回环 ×2，点亮四星 ×3 并分球。基础分 × 倍率得到分数，高分段的伤害增幅逐渐放缓，参考预计伤害。<br>④ 敌人存活就会反击，并施加一轮限制。双重封锁会落下障碍并减半得分。打败第 45 层的守门人即可登顶。<br>⑤ 进度按轮保存在当前浏览器。地图上的精英和奇遇各有专属遗物。</article>')
}
$('dialog').onclick=e=>{
 const task=e.target.closest('[data-t]')?.dataset.t
 if(task)return towerClick(task)
 const a=e.target.closest('[data-do]')?.dataset.do
 if(!a)return
 const i=Number(a.match(/\d+$/)?.[0])
 if(a==='close')back()
 if(a==='pick')select()
 if(a==='shop')shop()
 if(a.startsWith('hero'))selectPath(i)
 if(a.startsWith('start'))startPath(i)
 if(a==='againCycle')handCycle()
 if(a==='redraft')lootView()
 if(a.startsWith('offer'))editDraft(i)
 if(a.startsWith('buy')){
  let price=lab[i][3]*(meta.levels[i]+1)
  if(meta.levels[i]>=lab[i][2])return
  if(price>meta.stars)return toast('星核不足 · 击败敌人可获得')
  meta.stars-=price;meta.levels[i]++;save();shop();riff([440,660,880])
  iconBtn('wallet','gem',grape,24,' '+meta.stars)
 }
 if(a.startsWith('get'))takeReward('get',i)
}
$('pop').onclick=e=>{if(e.target===$('pop'))back()}
$('choose').onclick=showCombos;$('fire').onclick=launch;$('pause').onclick=pause
$('guide').onclick=guide;$('wallet').onclick=$('lab').onclick=()=>mapView(true)
$('intent').onclick=enemyDetails
$('hand').onclick=e=>{const t=e.target.closest('[data-play]');if(t)play(+t.dataset.play)}
$('buildInfo').onclick=showCombos;$('cycle').onclick=()=>handCycle()
$('deck').onclick=deckPanel;$('relics').onclick=bagPanel
iconBtn('guide','help');iconBtn('pause','pause');iconBtn('lab','lab',mint,21,' 星图');iconBtn('audio',meta.mute?'mute':'sound')
$('audio').onclick=soundPanel
const pointers=new Map(),downKeys=new Set()
function input(){
 for(let j=0;j<2;j++)held[j]=[...pointers.values()].includes(j)||[...downKeys].some(k=>+(/Right|KeyD/.test(k))===j)
}
window.addEventListener('pointerdown',e=>{
 soundOn()
 if(e.target.closest('button'))tone(530,.06,'triangle',.08)
 if(modal||phase!=='live'||e.target.closest('button:not(:disabled):not(.card)'))return
 pointers.set(e.pointerId,Number(e.clientX>innerWidth/2));input()
})
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{pointers.delete(e.pointerId);input()})
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 soundOn()
 if(e.code==='Escape'||e.code==='KeyP')return modal?back():pause()
 if(modal)return
 if(e.code==='Space'){e.preventDefault();launch()}
 if(e.code==='KeyR'&&phase==='prep'&&run.reserve)$('unlock')?.click()
 if(/^Digit[1-5]$/.test(e.code))play(Number(e.code[5])-1)
 if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){downKeys.add(e.code);input()}
})
window.addEventListener('keyup',e=>{downKeys.delete(e.code);input()})
window.addEventListener('blur',()=>{downKeys.clear();pointers.clear();input();if(phase==='live')pause()})
window.addEventListener('resize',()=>{if(run?.room==='fight'&&mod&&phase!=='home')ui()})
let last=performance.now(),lastUI=0
function frame(t){
 let dt=clamp((t-last)/1000,0,.06);last=t
 if(notice>0&&(notice-=dt)<=0)$('toast').textContent=''
 if(modal==='sound'&&run)music()
 if(!modal){
  if(phase==='prep')wheel+=dt*1.2
  music()
  if(cutTime>0){
   cutTime-=dt;dt*=.095
   if(cutTime<=0)$('cut').className=''
  }
  if(phase==='live'){
   const n=Math.ceil(dt*190)
   for(let i=0;i<n&&phase==='live';i++)simulate(dt/n)
   if(t-lastUI>75||dirty){lastUI=t;update()}
  }else if((phase==='strike'||phase==='counter')&&(timer-=dt)<=0)advance()
  shake=Math.max(0,shake-dt*44)
  heat=heat.map(v=>Math.max(0,v-dt*4))
  for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  fx=fx.filter(p=>p.life>0)
  draw(t)
 }
 requestAnimationFrame(frame)
}
home();document.fonts.ready.then(()=>{if(run?.room==='fight'){makeStage();draw(performance.now())}});requestAnimationFrame(frame)
