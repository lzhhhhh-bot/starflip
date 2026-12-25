'use strict'
// A move combines a next-turn table hazard, a counterplay condition, and a
// distinct consequence on failure. The move clock advances only on retaliation.
// [name, sprite family, passive rule, [move, hazard, counter, consequence, power %] ...]
const roster=[
 ['碎晶蝠',0,'碎晶翅：先撞两次星柱可消掉 26 点护盾。',
  ['回音索敌',0,'flip','tooth',80],['雨晶坠落',3,'aim','blind',105],['折光俯冲',1,'chain','tear',110]],
 ['齿轮犬',1,'咬合：连续碰墙会给敌人蓄力，主动回击清空，至多 +5 攻击。',
  ['弹簧撞角',3,'drop','jaw',90],['链齿钳击',6,'star','weight',100],['逆行冲锋',0,'flip','surge',110]],
 ['暮光祭司',2,'暮光：每点亮一星，攻击降低 2，至多降低 6。',
  ['黯星祷词',1,'star','mist',90],['法力枯井',5,'stud','halo',85],['暮色献祭',8,'aim','drain',105]],
 ['偷灯怪',0,'掐灯：本轮未点星，反击后会熄灭一盏已亮的星灯。',
  ['拨灯换影',8,'spark','snuff',90],['深巷剪影',1,'trick','knife',110],['藏灯匿迹',3,'chain','mist',90]],
 ['锈甲犀',1,'锈甲：每枚还竖着的落靶减伤 9。击中金星则改为伤害 +30。',
  ['铁屑扬尘',6,'chain','shell',88],['锈犁拓道',0,'aim','armor',100],['全甲突袭',4,'drop','claw',105]],
 ['缚影者',2,'缚影：同时发射越多球，攻击越高，每多一球 +2，封顶 +6。',
  ['缚星绳结',9,'flip','pick',92],['半影封缄',1,'solo','shrink',104],['束魂低语',5,'drop','drain',90]],
 ['铜翼猎手',0,'掠空：没有飞跃或回环时伤害降低 15%，完成回环后伤害 +20。',
  ['铜羽封喉',7,'light','tear',95],['巡天标记',0,'flip','haste',82],['高空伏杀',3,'sky','knife',116]],
 ['沸炉巨像',1,'炉心：每次撞金星升温 2 攻，至多 +8，跑完一圈可永久熄火。',
  ['炽铁弹雨',0,'stars','burn',88],['炉渣洪流',3,'multi','claw',95],['汽压过载',11,'sky','surge',100]],
 ['空镜法师',2,'空镜：每轮首次救球会映出 32 点护盾。触发传送或回环可击碎。',
  ['棱镜迷雾',1,'mirror','prism',85],['镜面反镀',8,'flip','shield',91],['对称囚笼',5,'solo','hush',100]],
 ['烟尘鸦',0,'烟幕：本轮前 5 秒内取得 6 连击可中断俯冲，攻击 −6。',
  ['煤灰乱舞',10,'chain','blind',87],['烟柱轰鸣',7,'stud','jaw',109],['风切掠空',1,'fast','haste',97]],
 ['轨道破坏者',1,'断轨：开场架起 60 点路障。完成一次回环或飞跃可永久拆毁。',
  ['炸桥指令',0,'sky','claw',96],['路基沉降',6,'targets','rise',100],['封闭匝道',4,'mirror','armor',94]],
 ['织网者',2,'蛛丝：首次碰墙后会削减 20 点伤害，回击两次可撕开蛛网。',
  ['陷落蛛巢',5,'parry','pick',88],['金丝织笼',2,'aim','shield',95],['缠足绞索',0,'trick','bind',107]],
 ['白夜蝠',0,'昼夜：奇数轮回击两次、偶数轮撞两次金星，可令反击伤害减半。',
  ['昼伏夜袭',7,'parry','burn',110],['苍白振翅',3,'gold','chill',93],['夜巡飞刃',5,'wings','dart',93]],
 ['黄金卫士',1,'金漆：首撞金星前护盾 70。金星每再中一次，伤害额外 +8，至多 +40。',
  ['铸币重锤',6,'gold','coin',106],['黄金禁区',11,'targets','pick',90],['御库戒严',9,'combo','plate',97]],
 ['梦魇司祭',2,'恶梦：连打同张收尾牌会做噩梦，敌人攻击 +7。换张牌收尾即可。',
  ['噩梦潮汐',1,'cheap','hush',99],['遗忘咒印',5,'combo','mist',88],['幻梦收割',9,'light','drain',108]],
 ['深空潜行者',0,'隐匿：未命中左右两翼前减伤 42。两侧各命中一座星柱即可现身。',
  ['星尘剥离',9,'wings','ember',89],['潜影穿梭',7,'sky','flee',112],['深空奇袭',10,'parry','knife',108]],
 ['地核狱卒',1,'牢笼：首次救球前先完成 8 连击，冲破牢笼，额外造成 48 点伤害。',
  ['地火震荡',11,'combo','weight',100],['锁链禁锢',4,'gold','bind',84],['铁蹄践踏',5,'safe','surge',120]],
 ['缄默星官',2,'禁言：打出第 4 张牌会封印星柱得分。只用 3 张或更少可避开。',
  ['天幕封印',8,'cheap','toll',85],['无声裁决',2,'trick','hush',100],['界碑降落',11,'stars','knife',106]],
 // Elite hunters
 ['猎星者',0,'追猎：每轮选中一侧。奇数轮命中左星柱、偶数轮命中右星柱，可打断 8 点攻击。',
  ['霰星齐射',7,'wings','snuff',105],['猎印压制',5,'star','claw',90],['追光弩炮',1,'fast','quiver',105]],
 ['铁幕指挥官',1,'布阵：开场护盾 90。每打落一靶摧毁 30，跨轮保留。',
  ['构筑壁垒',3,'targets','plate',77],['镇压重炮',6,'parry','surge',118],['铁幕行军',4,'gold','jaw',96]],
 ['堕光术士',2,'倒置：有备用锁球时，术士在反击后治疗 22。提前释放或打完回环阻止。',
  ['堕光坠击',5,'multi','bolt',91],['失色天幕',1,'aim','empty',94],['暗星降生',8,'mirror','halo',114]],
 ['双头夜枭',0,'双生：每轮左右挡板各回击一次可击退一头，反击伤害 −10。',
  ['左翼剃刀',10,'left','tear',100],['右翼暴风',6,'right','haste',103],['双月同蚀',4,'cross','snuff',108]],
 ['黑炉统领',1,'积热：随回合升温，每轮 +3 攻，封顶 +12。落靶两次可冷却清零。',
  ['灌铅升温',11,'targets','burn',95],['封闭风门',6,'cheap','plate',83],['引爆炉心',3,'fast','armor',115]],
 ['摄魂者',2,'魂锁：若本轮有救球，反击后偷取 1 颗锁球。点亮两星即可保住。',
  ['摄魂折返',5,'stars','knife',92],['剪断命线',9,'parry','bind',104],['寄魂晶体',1,'mirror','halo',110]],
 ['断翼亲王',0,'断翼：首次动用上层挡板回击可令其永久破防，后续伤害 +45。',
  ['暗羽陨落',7,'targets','blind',105],['废翼新生',10,'aim','drain',96],['裂天风暴',5,'sky','haste',101]],
 ['黑曜战车',1,'变速：每 4 次碰墙攻击 +2，上限 +10。触发救球或回环可卸掉加速。',
  ['重甲辗压',11,'trick','shrink',97],['攻城冲锋',6,'safe','claw',112],['引擎爆燃',4,'mirror','burn',90]],
 ['暮色先知',2,'占卜：预言下一次的出牌数与本轮相同。应验时减伤 70，改变出牌数即可。',
  ['预言迷宫',8,'multi','mist',89],['失落经文',2,'combo','snuff',105],['焚星审判',5,'stars','burn',118]],
 // Guardians. Each alternates four moves and has a second-phase rule.
 ['漆夜蝠后',0,'蝠群：左、右两翼各抵挡 35 伤害，撞对应星柱击散。二阶段每剩一翼再加 4 攻。',
  ['蝠群遮月',8,'wings','blind',82],['血月觅食',9,'drop','feast',112],['暗夜扫翼',6,'cross','tear',97],['蝠后尖啸',1,'combo','surge',122]],
 ['星港领主',1,'税关：每轮收走 1 颗备用球，击落一靶免税。二阶段有缴税记录时攻击 +6。',
  ['征收过路税',0,'multi','pick',89],['禁航通牒',7,'sky','plate',93],['水闸倾泻',3,'combo','bind',113],['港防齐射',4,'targets','knife',126]],
 ['雾灯先知',2,'雾灯：每点亮一星可破去 20 护盾，共 80。二阶段未点星会让攻击额外 +5。',
  ['熄灯令下',1,'stars','snuff',90],['迷途雾障',8,'gold','hide',92],['星尘倒灌',10,'star','weight',106],['灯塔焚寂',5,'wings','starve',123]],
 ['焚风翼王',0,'热风：每次反击点燃一层，后续每层加 3 攻，最多四层。回环可灭火，二阶段每次点燃两层。',
  ['旋翼升温',3,'sky','burn',87],['斑斓火尾',11,'chain','blind',108],['飞火倒卷',10,'trick','jaw',100],['灰烬旋风',6,'mirror','fire',120]],
 ['熔炉大公',1,'熔钢：开局护盾 120，回击熔掉 20，金星熔掉 10。二阶段反击后补回 30。',
  ['铸铁护心',6,'aim','anvil',80],['炉心鼓风',4,'fast','haste',110],['岩浆冲击',3,'gold','melt',104],['天火淬炼',11,'parry','slag',120]],
 ['镜海使徒',2,'反照：若沿用上轮收尾牌，将反射 6 攻。二阶段每次反照还会回复 28 生命。',
  ['潮镜幻身',1,'cheap','shield',88],['折光潮涌',8,'mirror','mirror',97],['颠倒海面',10,'stars','hush',108],['深渊映月',2,'multi','blind',116]],
 ['噬月天灾',0,'月相：奇数轮减伤 60，偶数轮攻击 +7。完成回环抵消月相，二阶段改为回环两次。',
  ['朔月吞星',7,'mirror','nova',94],['盈月狂袭',5,'light','flare',110],['残月天坠',10,'targets','fall',94],['天蚀终曲',11,'wings','moon',120]],
 ['终焉巨兽',1,'双角：左右各挡 48 伤害，左右挡板各回击一次可击破对应角。二阶段每存一角加 4 攻。',
  ['荒原断层',11,'left','quake',95],['巨角挑飞',6,'right','lunge',114],['铁骨再造',0,'cross','plate',90],['万钧碾压',4,'parry','surge',127]],
 ['星蚀魔皇',2,'星蚀：每完成一种仪式削减 3 攻，包括回环、金星、击落两靶。二阶段缺一项仪式就减伤 24。',
  ['皇星敕令',5,'gold','oath',96],['众星噤声',9,'targets','snuff',101],['寰宇倒转',10,'sky','pick',114],['群星葬礼',2,'ritual','drain',121]]
]

// A counter condition disarms the special effect. The base strike and curse remain.
const foeCounters={
 flip:['主动回击',s=>s.flip],aim:['撞金星',s=>s.gold],chain:['达到 6 连击',s=>s.combo>=6],
 drop:['击落一靶',s=>s.drop],star:['点一星',s=>s.light],stud:['撞柱三次',s=>s.stud>=3],
 spark:['点星或打金星',s=>s.light+s.gold],trick:['联携出牌',s=>mod.links.size],
 solo:['仅发一球',s=>mod.count===1],light:['点星或回环',s=>s.light+s.loop],
 sky:['飞跃或回环',s=>s.jump+s.loop],stars:['点亮两星',s=>s.light>=2],
 multi:['发射至少两球',s=>mod.count>1],mirror:['传送或回环',s=>s.warp+s.loop],
 fast:['前 5 秒达 6 连击',s=>s.fast],targets:['击落两靶',s=>s.drop>=2],
 parry:['主动回击两次',s=>s.flip>=2],gold:['两次金星',s=>s.gold>=2],
 wings:['撞左右两侧星柱',s=>s.wing===3],combo:['达到 10 连击',s=>s.combo>=10],
 cheap:['至多出两张牌',()=>mod.played<=2],safe:['前 8 连击不救球',s=>s.safe],
 left:['左挡回击',s=>s.hand&1],right:['右挡回击',s=>s.hand&2],cross:['左右挡板各回击',s=>s.hand===3],
 ritual:['完成两种仪式',s=>foeRitual(s)>=2]
}
const foeEffects={
 tooth:'本击 +4',blind:'下轮失去首个救球',tear:'本击压制 4 甲',jaw:'下轮挡板缩短 9',
 weight:'下轮重力增 20%',surge:'下次攻击 +6',mist:'下轮撞柱分数减半',
 halo:'下轮减伤 32',drain:'敌回复 24 血',snuff:'熄灭一盏灯',knife:'本击 +6',
 shell:'下轮减伤 45',armor:'下轮削减 6 甲',claw:'本击压制 6 甲',pick:'夺走一颗锁球',
 shrink:'下轮球径 −2',haste:'下轮重力增 35%',burn:'下次攻击 +4',shield:'下轮减伤 24',
 hush:'下轮治疗减半',bind:'下轮禁用冰桥',plate:'下轮减伤 55',
 rise:'复位一枚落靶',prism:'下轮多发一球减伤 12，最多减 48',mirror:'下轮每次救球减伤 15，最多减 45',
 toll:'下轮每张牌减伤 10',chill:'下轮关上层挡板（非二阶段）',coin:'下轮未打金星减伤 42',
 ember:'下轮每 6 连击反击 +1，最多 +5',bolt:'敌按未亮星数每颗回复 9',flee:'下轮未飞跃减伤 36',
 slag:'熔炉护盾再补 22',moon:'下轮每颗备用球加 2 攻',dart:'下轮每打出一张牌攻击 +1',
 oath:'皇帝下轮免疫首个仪式',quiver:'下轮未命中两翼攻击 +5',empty:'下轮抹去开局基础分',
 feast:'敌按所剩血量回复 6%',starve:'下轮未点星减伤 44',nova:'按亮星数每盏加 2 攻',
 flare:'下轮未回环攻击 +6',fire:'下轮禁用预置点星',hide:'下轮未传送或回环减伤 45',
 quake:'下轮碰壁基础分归零',anvil:'下轮未回击减伤 60',melt:'下轮失去一半初始护甲',
 lunge:'未击破的角每只追加 3 攻',fall:'下轮弹球半径增大 4'
}
function foeStart(){
 run.foe={effect:null,heat:0,broken:false,paid:false,armor:run.node.mob===31?120:90,prevCard:-1,prevCount:-1}
}
function foeBuild(m){
 if(m.foeStats)return
 const s=m.foeStats={flip:0,drop:0,gold:0,wall:0,stud:0,loop:0,jump:0,warp:0,save:0,light:0,combo:0,wing:0,hand:0,fast:false,safe:false,broken:false,pace:0}
 if(!run.foe)return
 const effect=run.foe.effect
 if(effect==='armor')m.armor=Math.max(0,m.armor-6)
 if(effect==='blind')m.save=Math.max(0,m.save-1)
 if(effect==='mist')m.stud*=.5
 if(effect==='hush')m.heal=Math.floor(m.heal/2)
 if(effect==='jaw')m.long-=9
 if(effect==='shrink')m.r=Math.max(8,m.r-2)
 if(effect==='weight')m.gravity*=1.20
 if(effect==='haste')m.gravity*=1.35
 if(effect==='bind')m.bridge=0
 if(effect==='chill')m.arms=false
 if(effect==='empty')m.base=m.dust=0
 if(effect==='fire')m.spark=0
 if(effect==='quake')m.wall=-25
 if(effect==='melt')m.armor=Math.floor(m.armor*.5)
 if(effect==='fall')m.r=Math.min(18,m.r+4)
 if(run.node.mob===17&&m.played>=4)m.stud=0
 s.repeated=m.record!=null&&run.foe.prevCard===m.record
}
function foeHit(b,k,x,y,col){
 const s=mod.foeStats
 if(!s)return
 if(['stud','save','warp','jump','flip','loop','drop','wall'].includes(k))s[k]++
 if(k==='light'||k==='constellation')s.light++
 if(k==='stud'){
  if(col===lemon)s.gold++
  else s.wing|=x< -20?1:2
 }
 if(k==='flip'){
  s.hand|=x< -20?1:2;s.pace=0
  if(y<350)s.broken=true
 }
 if(k==='wall')s.pace=Math.min(5,s.pace+1)
 s.combo=hits
 if(hits>=6&&simTime<=5)s.fast=true
 if(hits>=8&&!s.save)s.safe=true
}
function foeRitual(s){return Number(s.loop>0)+Number(s.gold>0)+Number(s.drop>=2)}
function foeMove(){
 const entry=roster[run.node.mob]
 return entry[3+(run.turn-1)%(entry.length-3)]
}
function foeIntent(){
 const [name,curse,condition,effect,power]=foeMove()
 const [goal,check]=foeCounters[condition],s=mod.foeStats,f=run.foe,id=run.node.mob
 const avoided=!!check(s)
 let attack=Math.round(threat()*power/100)
 if(f.effect==='surge')attack+=6
 if(f.effect==='burn')attack+=4
 if(f.effect==='ember')attack+=Math.min(5,Math.floor(s.combo/6))
 if(f.effect==='moon')attack+=run.reserve*2
 if(f.effect==='dart')attack+=mod.played
 if(f.effect==='quiver'&&s.wing!==3)attack+=5
 if(f.effect==='flare'&&!s.loop)attack+=6
 switch(id){
 case 1:attack+=s.pace;break
 case 2:attack-=Math.min(6,s.light*2);break
 case 5:attack+=Math.min(6,(mod.count-1)*2);break
 case 7:if(!f.broken&&!s.loop)attack+=Math.min(8,s.gold*2);break
 case 9:if(s.fast)attack-=6;break
 case 12:if((run.turn%2?s.flip:s.gold)>=2)attack=Math.floor(attack/2);break
 case 14:if(s.repeated)attack+=7;break
 case 18:if(s.wing&(run.turn%2?1:2))attack-=8;break
 case 21:if(s.hand===3)attack-=10;break
 case 22:if(s.drop<2)attack+=3*f.heat;break
 case 25:if(!s.save&&!s.loop)attack+=2*Math.min(5,Math.floor(s.wall/4));break
 case 27:if(surge)attack+=4*((s.wing&1?0:1)+(s.wing&2?0:1));break
 case 28:if(surge&&f.paid)attack+=6;break
 case 29:if(surge&&!s.light)attack+=5;break
 case 30:if(!s.loop)attack+=3*f.heat;break
 case 32:if(s.repeated)attack+=6;break
 case 33:if(run.turn%2===0&&s.loop<(surge?2:1))attack+=7;break
 case 34:if(surge)attack+=4*((s.hand&1?0:1)+(s.hand&2?0:1));break
 case 35:attack-=3*Math.max(0,foeRitual(s)-Number(f.effect==='oath'));break
 }
 if(!avoided){
  if(effect==='tooth')attack+=4
  if(effect==='knife')attack+=6
  if(effect==='nova')attack+=lit.filter(Boolean).length*2
  if(effect==='lunge')attack+=3*((s.hand&1?0:1)+(s.hand&2?0:1))
  if(effect==='tear'||effect==='claw')attack+=Math.min(mod.armor,effect==='tear'?4:6)
 }
 const desc='下轮'+curses[curse]+'。'+foeEffects[effect]+'，'+goal+'可破'+(avoided?'（已破）':'')+'。'
 return {attack:Math.max(0,attack),curse,name,desc,trait:roster[id][2]}
}
function foeDamage(raw){
 const s=mod.foeStats,f=run.foe
 if(!s||!f||!raw)return raw
 let d=raw
 switch(run.node.mob){
 case 0:if(s.stud<2)d-=26;break
 case 4:d+=s.gold?30:-9*drops.filter(Boolean).length;break
 case 6:d=s.loop?d+20:s.jump?d:Math.floor(d*.85);break
 case 8:if(s.save&&!s.loop&&!s.warp)d-=32;break
 case 10:if(!f.broken&&!s.loop&&!s.jump)d-=60;break
 case 11:if(s.wall&&s.flip<2)d-=20;break
 case 13:d+=s.gold?Math.min(40,8*(s.gold-1)):-70;break
 case 15:if(s.wing!==3)d-=42;break
 case 16:if(s.safe)d+=48;break
 case 19:d-=Math.max(0,f.armor-s.drop*30);break
 case 24:if(f.broken||s.broken)d+=45;break
 case 26:if(mod.played===f.prevCount)d-=70;break
 case 27:d-=35*((s.wing&1?0:1)+(s.wing&2?0:1));break
 case 29:d-=Math.max(0,80-s.light*20);break
 case 31:d-=Math.max(0,f.armor-s.flip*20-s.gold*10);break
 case 33:if(run.turn%2&&s.loop<(surge?2:1))d-=60;break
 case 34:d-=48*((s.hand&1?0:1)+(s.hand&2?0:1));break
 case 35:if(surge)d-=24*(3-foeRitual(s));break
 }
 d-=({shield:24,halo:32,shell:45,plate:55}[f.effect]||0)
 switch(f.effect){
 case 'prism':d-=Math.min(48,(mod.count-1)*12);break
 case 'mirror':d-=Math.min(45,s.save*15);break
 case 'toll':d-=mod.played*10;break
 case 'coin':if(!s.gold)d-=42;break
 case 'flee':if(!s.jump)d-=36;break
 case 'starve':if(!s.light)d-=44;break
 case 'hide':if(!s.warp&&!s.loop)d-=45;break
 case 'anvil':if(!s.flip)d-=60;break
 }
 // Guard cannot erase all progress on a weak launch.
 return Math.max(Math.ceil(raw*.4),d)
}
function foeCounter(){
 const [,,condition,effect]=foeMove()
 const s=mod.foeStats,f=run.foe
 function heal(n){run.enemy=Math.min(run.vitality,run.enemy+n)}
 function steal(){run.reserve=Math.max(0,run.reserve-1)}
 function snuff(){const i=lit.indexOf(true);if(i>=0)lit[i]=false}
 f.prevCard=mod.record;f.prevCount=mod.played
 f.effect=foeCounters[condition][1](s)?null:effect
 if(f.effect==='drain')heal(24)
 if(f.effect==='pick')steal()
 if(f.effect==='snuff')snuff()
 if(f.effect==='rise'){const i=drops.indexOf(0);if(i>=0)drops[i]=1}
 if(f.effect==='bolt')heal(9*lit.filter(v=>!v).length)
 if(f.effect==='feast')heal(Math.ceil(run.enemy*.06))
 switch(run.node.mob){
 case 3:if(!s.light)snuff();break
 case 7:if(s.loop)f.broken=true;break
 case 10:if(s.loop||s.jump)f.broken=true;break
 case 19:f.armor=Math.max(0,f.armor-s.drop*30);break
 case 20:if(run.reserve&&!s.loop)heal(22);break
 case 22:f.heat=s.drop>=2?0:Math.min(4,f.heat+1);break
 case 23:if(s.save&&s.light<2)steal();break
 case 24:if(s.broken)f.broken=true;break
 case 28:if(!s.drop&&run.reserve){steal();f.paid=true}break
 case 30:f.heat=s.loop?0:Math.min(4,f.heat+(surge?2:1));break
 case 31:f.armor=Math.min(120,Math.max(0,f.armor-20*s.flip-10*s.gold)+(surge?30:0)+(f.effect==='slag'?22:0));break
 case 32:if(s.repeated&&surge)heal(28);break
 }
}
