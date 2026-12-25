'use strict'
// Effects are applied once when a choice is taken. Relics in these rooms
// always come from the event pool, including paid trades.
const events=[
 ['哑火的救生舱','舱里敲了三声。用手扳开舱盖会烫伤。','徒手救人|-11h r','叫维修队|-25g 14h'],
 ['漏斗街','有人买你口袋里叮当响的备用球，论颗付钱。','交出一球|-1b 45g','买两球|-22g 2b'],
 ['第七块舷窗','窗里映出一座不存在的星港。你看见了自己落下的东西。','翻出窗外|-7h p 23g','敲碎玻璃|-5m r'],
 ['废纸收购站','小机器人用六只手给牌组估价。','卖一张牌|del 18g','拿一张样品|card'],
 ['空轨巡检','夜班巡检员只剩一盏灯。','替他值班|-8h up','归还电池|-1b 16h'],
 ['雨中的唱片摊','这张唱片的背面刻着弹球轨迹。','买下母盘|-44g r','录一段旋律|1e'],
 ['失压花房','玻璃罩碎了，满地都是会发光的种子。','把花移上船|-18g 6m','提炼药剂|p p'],
 ['旧港诊所','医师问你还敢不敢上手术台。','装一颗钢心|-42g 12m','包扎伤口|16h'],
 ['零点天车','钩子上挂着一只密封箱。吊车只吃硬币。','投币打捞|-34g r','爬上吊臂|-6h 2b'],
 ['回声商会','买家想把你的一张牌拿去复印。','让他复印|clone -12g','收取版税|26g'],
 ['分岔信号灯','两段广播都说自己才是真的。','相信左台|1e 1b','相信右台|14h'],
 ['断手的雕像','把球放进掌心，底座似乎会打开。','献上两球|-2b r','捡走碎片|18g'],
 ['边境检查','关员指了指药剂，又指了指罚金栏。','交出药剂|dump 35g','办通行证|-25g up'],
 ['故障投币机','屏幕打出一排问号，底下还有个退币孔。','再赌一把|-15g luck','用力踹它|-4h 31g'],
 ['低温货栈','冷藏库里存着一批未拆封的装备。','砸开冷柜|-10h r','拿走冰芯|1b p'],
 ['列车末班','乘客都睡着了，唯独司机还在添煤。','替他驾驶|30g -4h','在卧铺睡一觉|21h -9g'],
 ['旧日决斗场','沙地里斜插着一把刻有你名字的剑。','拔剑|-9h up 1b','埋好它|5m'],
 ['拆船厂','老板愿意把船壳敲下来的铁拿来锻牌。','折损装甲|-4m up','卖给他废铁|21g'],
 ['落霞浮桥','桥中间的木板松了，下面是铜色的海。','跳下去|-12h r 12g','拉紧绳索|1b 8h'],
 ['纸翼信使','一封寄往塔顶的信，上面没贴邮票。','替它付钱|-15g 2e','读一行暗号|card'],
 ['赤铜炉口','一团滚烫的铁汁正要凝固。','锻造一张牌|-20g up','铸成三颗备用球|3b'],
 ['偷星贼','小贼被堵在角落，交出一只鼓鼓的袋子。','拿走袋子|42g','听他说完|p 1e'],
 ['被遗弃的祭台','石槽里写着，想要带走宝物，先留下记忆。','忘掉一招|del r -7h','打扫尘土|12h'],
 ['无人拍卖行','红桌上陈列着三支过期试剂。','全买下来|-18g p p p','收回押金|15g'],
 ['夜市灯阵','拼出一条正确线路就可以取走奖品。','用一颗球演示|-1b card 16g','接上自己的电源|-8h 2e'],
 ['水下钟楼','钟响了。你还可以让它再响一次。','潜入钟室|-14h r 1e','留在甲板|11h 1b'],
 ['恒星矿坑','早班已经下井了，墙上挂着最后一盏矿灯。','下深井|-8h 57g','只捡矿渣|20g'],
 ['镜面警卫','它一字不漏地重复你的动作。','递给它一张牌|clone','骗走通行牌|-1b 1e 17g'],
 ['漂浮酒馆','菜单只剩两个名字，醒来和忘记。','醒来|-14g p 13h','忘记|-21g del'],
 ['细线马戏团','团长请你帮忙完成最后一场演出。','走钢丝|-6h 1e 25g','出借锁球|-2b 50g'],
 ['轨道图书馆','书中夹着一张你的旧牌谱。','照着重绘|-12g card 1e','用旧书换新书|del card'],
 ['尘封电塔','爬上去的风险很大，但接通后整条街都会亮起来。','亲自登塔|-13h r 1b','提供备用电源|-2b 2e'],
 ['坏掉的许愿井','听说往里面投硬币的人只能听见自己的声音。','丢一枚试试|-1g luck','把井栏修好|-23g 7m'],
 ['赤道天梯','升降机的配重不够。','抛下一张牌|del 1e','买一块配重|-19g 1e 1b'],
 ['无眠棋手','老人推来一张棋谱，落子的位置与你走过的路线相同。','下到天亮|-7h up','认输换指点|-10g card'],
 ['星屑成药','药师需要一支旧药当引子。','帮她配药|dump r','尝一口样品|9h p'],
 ['光帆竞速','赢家能把奖杯拆成零件。','参加比赛|-2b up 18g','卖掉船票|32g'],
 ['临时供氧','氧气表上还有半格，泵站已经停摆。','购买储气罐|-33g 9m','拆开滤芯|p 9g'],
 ['停转的灯塔','守塔人把最后一支火炬塞到你手里。','点燃塔顶|-10h r','带去下座塔|2e'],
 ['三秒停电','仓库的警报突然停了。','抓一只盒子|luck','顺走钥匙|-1b r'],
 ['焰火节','烟花要从你的炮口发射。','借出炮口|-1b 32g','帮忙装填|-4h 1b p'],
 ['旧刃磨坊','炉火正旺，老板只要药剂，拒收黄金。','用药换锻造|dump up','试磨一把|-3h card'],
 ['重力诊室','走进房间的人会比出来时更轻。','调整重力|-3m del 22g','补满药包|-17g p 16h'],
 ['漩涡邮局','你的包裹足足迟到了七年。','支付滞留费|-38g r','拒收包裹|1b 1e'],
 ['新星苗圃','园丁把两颗发光的果子放在秤上。','挑大的|-22g 7m','拿两个小的|2b'],
 ['裂隙行商','他拿起一支药剂嗅了嗅，又递回一张价单。','以物换物|dump card 22g','倾囊购买|-55g r 1e'],
 ['夜航急救','隔壁的客船发出一串急促的求救信号。','送出急救品|dump 8m','牵引返航|-7h 44g'],
 ['焚毁的工坊','一张仍在冒烟的图纸卡在门缝里。','复原机器|-2b r','擦掉灰烬|card 7h'],
 ['塔顶气象站','明日将有一场持续整夜的流星雨。','购买预报|-8g 1e','出售数据|23g 6h'],
 ['会记仇的秤','秤盘上摆着你下一场战斗的代价。','拿生命换准备|-12h up p','拿金币换安稳|-33g 27h'],
 ['引力坟场','无数失落的弹球环绕着一枚古老徽章。','取走徽章|-14h r 2b','捞走弹球|3b 1e']
]
const symbols={h:'生命',g:'金',m:'生命上限',b:'锁球',e:'下轮能量',r:'奇遇遗物',p:'药剂',del:'删随机牌',up:'锻随机牌',clone:'复制一张牌',dump:'交首瓶药',luck:'随机奖',card:'随机牌'}
const parts=code=>code.split(' ').map(s=>[s.replace(/[-0-9]/g,''),parseInt(s)||1])
const translate=code=>parts(code).map(([s,n])=>symbols[s]+(s.length===1&&s!=='r'&&s!=='p'?(n>0?'+':'')+n:'')).join(' · ')
function allowed(code){
 return parts(code).every(([s,n])=>{
  if(s==='h')return run.hp+n>0
  if(s==='g')return run.gold+n>=0
  if(s==='m')return mx()+n>=32
  if(s==='b')return run.reserve+n>=0
  if(s==='dump')return run.potions.length>0
  if(s==='up')return run.deck.some(x=>!run.up.includes(x))
  if(s==='del')return run.deck.length>7
  if(s==='clone'||s==='card')return run.deck.length<20
  return true
 })
}
function eventView(){
 const [name,story,...opts]=events[run.event]
 pop('event',name,topLine()+'<p>'+story+'</p>'+opts.map((o,i)=>{
  const [title,code]=o.split('|')
  return '<button class="trade" data-t="option'+i+'" '+(allowed(code)?'':'disabled')+'>'+title+'<small>'+translate(code)+'</small></button>'
 }).join('')+'<button class="return" data-t="skip">离开</button>',false)
}
function eventChoice(i){
 const code=events[run.event][2+i].split('|')[1]
 if(!allowed(code))return
 const result=[]
 function get(key,n){
  if(key==='luck')return get(...pick([['g',45],['p',1],['r',1],['b',2]]))
  if(key==='r'){
   const id=drawRelics(1,'event')[0]
   if(id==null)return get('g',65)
   run.items.push(id);result.push('奇遇专属 · '+relics[id][0]+'<br>'+relics[id][1]);return
  }
  if(key==='p'){
   if(run.potions.length===3)return get('g',16)
   const id=rollPotion();run.potions.push(id);result.push(potions[id][0]);return
  }
  if(key==='del'){const id=pick(run.deck);run.deck.splice(run.deck.indexOf(id),1);result.push('移除 '+cards[id].name);return}
  if(key==='up'){const id=pick(run.deck.filter(x=>!run.up.includes(x)));upgrade(id);result.push('锻造 '+cards[id].name);return}
  if(key==='card'||key==='clone'){
   const id=pick(key==='card'?cardOffers():run.deck);run.deck.push(id);run.newCard=id;result.push('加入 '+cards[id].name);return
  }
  if(key==='b')run.reserve=clamp(run.reserve+n,0,3)
  if(key==='dump')run.potions.shift()
  if(key==='m'){run.bonus+=n;run.hp=Math.min(mx(),run.hp+Math.max(0,n))}
  if(key==='g')run.gold+=n
  if(key==='h')run.hp=Math.min(mx(),run.hp+n)
  if(key==='e')nextPower(n)
  result.push(translate(n+key))
 }
 for(const p of parts(code))get(...p)
 if(has(19))run.gold+=12
 milestone('event');run.report=result.join('<br>');run.room='report';checkpoint();report()
}
function report(){
 pop('report',events[run.event][0],topLine()+'<p>'+run.report+'</p><button data-t="skip">继续攀登</button>',false)
}
