'use strict'
function makeTrack(splineKeys){
const skyway=[]
for(let a=0;a<splineKeys.length-1;a++)for(let i=0;i<10;i++){
 const t=i/10,arr=[-1,0,1,2].map(k=>splineKeys[clamp(a+k,0,splineKeys.length-1)])
 const point=arr[0].map((_,j)=>{
  const [p,q,r,s]=arr.map(z=>z[j]);return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*q-3*r+s-p)))
 })
 const prev=skyway.at(-1)
 point.push(prev?prev[3]+Math.hypot(...point.map((v,j)=>v-prev[j])):0)
 skyway.push(point)
}

 const end=splineKeys.at(-1),prev=skyway.at(-1)
 skyway.push([...end,prev[3]+Math.hypot(...end.map((n,i)=>n-prev[i]))])
 return skyway
}
let gates,wells,pins
const sectorColors=[['#433484','#6931a9'],['#a23223','#99235a'],['#125476','#128858'],['#512398','#84266f'],['#0a5198','#592abc'],['#80355d','#99652c']]
let drops=[1,1,1],lit=[false,false,false,false],wheel=0,railLayer=document.createElement('canvas')
railLayer.width=708;railLayer.height=600
function buildRails(){
 const saved=c;c=railLayer.getContext('2d');c.clearRect(0,0,708,600);c.lineJoin='round';c.lineCap='round'
 tracks.forEach((skyway,index)=>{
 const light=run.level===4?(index?rose:mint):index?'#ff7cc7':tableSpec.ink
 const strip=(offset,h=0)=>skyway.map(([x,y,z],i)=>{
  const [u,v]=skyway[Math.min(skyway.length-1,i+1)],[a,b]=skyway[Math.max(0,i-1)]
  const f=offset/(Math.hypot(u-a,v-b)||1)
  return project(x+(v-b)*f,y-(u-a)*f,z+h)
 })
 const trace=(p,col,w)=>shape(p,null,col,w,false)
 for(let i=15;i<skyway.length-8;i+=28){
  let [x,y,z]=skyway[i]
  const [X,Y]=project(x,y)
  ellipse(X,Y,12,8,'#10081d','#8463aa',2)
  for(const [a,w,color] of [[0,14,'#130826'],[-3,4,'#a390be'],[4,3,'#583875']])trace([project(x+a,y,0),project(x+a,y,z-4)],color,w)
 }
 trace(strip(0,-13),'#08031cb3',34);trace(strip(0,-5),'#281a48',30)
 trace(strip(0),'#140e2ec2',25)
 for(const s of [-1,1]){
  const a=strip(s*12),b=strip(s*12,4)
  trace(a,'#21172e',8);trace(a,'#7a427f',6);trace(b,light,4);trace(b,'#fff5ee',1.4)
  trace(strip(s*6),'#8e6eb1',1.8)
 }
 const left=strip(-12),right=strip(12)
 for(let i=2;i<skyway.length;i+=4){
  trace([left[i],right[i]],'#a879aa99',2)
  for(const p of [left[i],right[i]])ellipse(p[0],p[1],2.2,2.2,'#fff7ba','#9e4343')
 }
 if(run.level===0)for(let j=0;j<2;j++){
  const i=j?139:30,[x,y,z]=skyway[i],[X,Y]=project(x,y,z+4)
  c.save();c.translate(X,Y);c.rotate(j?-.64:.64)
  shape([[-37,-9],[-29,-15],[29,-15],[37,-9],[32,11],[-32,11]],'#18113a',j?rose:mint,2)
  label('LOOP',0,-1,17,lemon);c.restore()
 }
 })
 c=saved
}
function pinAt(x,y,rad,col){
 const [X,Y]=project(x,y,5)
 ellipse(X,Y+5,rad+2,rad*.9,'#070624','#5a498f',1)
 ellipse(X,Y,rad,rad,col,'#191532',2)
 ellipse(X,Y-2,rad*.68,rad*.68,'#442164','#c6c2ff',1)
 ellipse(X-2,Y-4,2.5,2,'white')
}
function addMechanics(){
 for(let s of [-1,1]){
  const x=-20+s*207
  const [X,Y]=project(x,330)
  c.save();c.translate(X,Y);c.rotate(s*.22)
  for(let k=0;k<6;k++)shape([[-11,-51+k*14],[10,-51+k*14],[10,-45+k*14],[-11,-45+k*14]],k%3===run.level%3?(s<0?mint:rose):'#3a2d67','#110623',2)
  c.restore()
  for(let j=0;j<7;j++){
   let [x1,y1]=project(-20+s*(100+j*14),512+j*6,3)
   ellipse(x1,y1,5,4,'#171433','#716594',1.6)
   ellipse(x1,y1-1,2.6,2,j%2?'#ab5dff':s<0?mint:rose)
  }
  for(let j=0;j<3;j++){
   let [u,v]=project(-20+s*(116+j*22),460-j*12,18)
   pinAt(-20+s*(116+j*22),460-j*12,5,s<0?mint:rose)
  }
 }
 for(const p of pins)pinAt(...p,8,lemon)
 for(const [x,y,col] of wells){
  const [X,Y]=project(x,y,3)
  for(const [r,t] of [[34,'#080821'],[31,'#8076b9'],[28,'#1e1553'],[22,col],[19,'#0c041d']])ellipse(X,Y,r,r*.74,t)

 }
 for(let i=0;i<gates.length;i++){
  const [x,y,t]=gates[i],[X,Y]=project(x,y)
  ellipse(X,Y+4,21,8,'#060717','#8278ad',2)
  path([[x-10,y],[x+10,y]],t,3,1)
 }
 for(let i=0;i<gates.length;i++){
  const [X,Y]=project(-20+(i-(gates.length-1)/2)*36,444)
  shape([[X-18,Y-9],[X+18,Y-9],[X+11,Y+9],[X-11,Y+9]],'#1b1336','#8963aa',2)
 }
 const [X,Y]=project(-20,459)
 label('JACKPOT',X,Y+9,16,'#f4c1fc')
}
function animateMachine(now){
 const t=now/1000
 c.drawImage(railLayer,0,0)
 for(let i=0;i<ramps.length;i++){
  const [x,y]=ramps[i]
  for(let j=0;j<3;j++){let [a,b]=project(x,y+26-j*13,6);shape([[a-11,b+4],[a,b-3],[a+11,b+4]],null,j===Math.floor(t*5)%3?'white':i?rose:mint,4,false)}
 }
 for(const skyway of tracks)for(let i=0;i<skyway.length-1;i+=10){
  const [x,y,z]=skyway[(i+Math.floor(t*29))%skyway.length]
  const [X,Y]=project(x,y,z+1)
  ellipse(X,Y,3.8,3.2,i%3?tableSpec.ink:'white')
 }
 if(surge){
  if(run.level===1){
   for(let i=-1;i<=1;i++){
    const x=-20+i*19,y=394-simTime%2*100
    if(simTime%2<.55)path([[x,399],[x,y-32]],i?rose:lemon,6,5)
   }
  }
  if(run.level===2&&simTime%3<1.3)
   for(let i=-2;i<=2;i++){
    const x=-20+i*40,y=380-170*(simTime%1.3)
    path([[x-8,y+9],[x,y],[x+8,y+9]],mint,3,6)
   }
  if(run.level===4){
   const live=simTime%2.6<1.3
   path(Array.from({length:17},(_,i)=>[-84+i*8,333+(live?sin(i*12+t*42)*6:0)]),live?mint:'#7974a7',live?4:1,12)
  }
 }

 for(let i=0;i<4;i++){
  const [X,Y]=project(...tableSpec.stars[i],1)
  shape(starPath(X,Y,10),lit[i]?lemon:'#443058',lit[i]?'#fff7b0':'#ca75a8',2)
  if(lit[i])glow(c,X,Y,24,lemon,.55)
 }
 for(const [x,y,col] of wells){
  const [X,Y]=project(x,y,5)
  for(let i=0;i<11;i++){
   const a=t*3+i*TAU/11
   ellipse(X+25*cos(a),Y+18*sin(a),2,2,i%2?col:'#fff')
   ellipse(X+1.5*i*cos(a+i*.52),Y+i*sin(a+i*.52),1.9,1.9,col)
  }
  if(run.level===2){
   const dir=y>200?-1:1
   const up=x<0?(y>200?-1:0):(y>200?0:1)
   c.save();c.translate(X,Y);c.rotate(up?up*PI/2:dir<0?PI:0)
   shape([[-10,-3],[1,-3],[1,-9],[12,0],[1,9],[1,3],[-10,3]],'white','#0d112f',1)
   c.restore()
  }else label('WARP',X,Y+1,13,'#fff','#12092b')
 }
 for(let i=0;i<gates.length;i++){
  const [x,y,col]=gates[i]
  const [X,Y]=project(-20+(i-(gates.length-1)/2)*36,444)
  shape(starPath(X,Y,8),drops[i]?'#685185':lemon)
  if(!drops[i])continue
  const p=[[x-16,y-6],[x+16,y-6],[x+16,y+7],[x-16,y+7]]
  block(p,21,'#261633',col,'#100821')
  const [a,b]=project(x,y+8,11)
  label('ABCDE'[i],a,b,16,col);ellipse(a,b-14,4,2,'white')
 }
 if(!drops.some(Boolean)){
  const [X,Y]=project(...studs.find(p=>p[3]===lemon).slice(0,2),38)
  glow(c,X,Y,75,lemon,.6+sin(t*8)*.2)
  label('×5',X,Y-39,22,lemon)
 }
 drawMovers()
 tableReadout()
}
function ride(b,dt){
 const r=b.ride
 r.d+=dt*(run.level===4&&!r.fork?138:1120)
 if(run.level===4&&!r.fork&&r.d>=94){
  r.index=held[0]!==held[1]?Number(held[1]):routeChoice
  routeChoice=1-r.index;r.fork=true
 }
 const skyway=tracks[r.index],length3D=skyway.at(-1)[3]
 const p=r.rev?length3D-r.d:r.d
 let j=skyway.findIndex(a=>a[3]>=p)
 if(j<1||r.d>=length3D){
  const [x,y]=r.rev?skyway[0]:skyway.at(-1)
  b.ride=null;b.x=x;b.y=y;b.z=3;b.vx=clamp((-20-x)*1.9,-300,300);b.vy=390;b.vz=255;b.jet=.9
  if(run.level===4&&r.index===0){mod.armor=Math.min(48,mod.armor+6);showLife();toast('左轨充盾 · 护甲 +6')}
  if(run.level===4&&r.index===1)b.turbo=true
  reward(b,'loop',320,b.x,b.y,lemon)
  if(run.level===1||run.level===5)pairBonus(b,r.index)
  return
 }
 const a=skyway[j-1],v=skyway[j],u=(p-a[3])/(v[3]-a[3])
 ;[b.x,b.y,b.z]=[0,1,2].map(i=>a[i]+(v[i]-a[i])*u)
 if(r.d>length3D/2&&!r.ding){r.ding=true;riff([440,659,880,1318],.045)}
}
function checkMachine(b,stepTime){
 if(b.z>24)return
 if(run.level===2&&b.y>160&&b.y<365)b.vx+=Math.sign(sin(simTime*PI/2))*(surge?460:215)*stepTime
 for(let i=0;i<4;i++)if(!lit[i]&&Math.hypot(b.x-tableSpec.stars[i][0],b.y-tableSpec.stars[i][1])<b.r+15){
  lit[i]=true;const all=lit.every(Boolean)
  reward(b,all?'constellation':'light',all?440:60,b.x,b.y,lemon)
  if(all&&balls.length<8)emitBall(balls.length,b)
 }
 for(let i=0;i<gates.length;i++){
  const [x,y,col]=gates[i]
  if(drops[i]&&Math.abs(b.x-x)<15+b.r&&Math.abs(b.y-y)<7+b.r){
   drops[i]=0
   if(!mod.ghost){b.vy=(b.y<y?-1:1)*Math.max(370,Math.abs(b.vy));b.vx*=.84}
   reward(b,'drop',180,x,y,col)
   if(!drops.some(Boolean))toast('全靶击破！命中金星 ×5')
   break
  }
 }
 for(let i=0;i<wells.length;i++){
  let [x,y,col]=wells[i]
  if(!(b.warp>simTime)&&Math.hypot(b.x-x,b.y-y)<21){
   b.warp=simTime+1.15;reward(b,'warp',190,x,y,col)
   const target=wells[(i+1)%wells.length]
   b.x=target[0];b.y=target[1];b.z=6;b.vx=b.x< -20?415:-415;b.vy=-495;b.vz=275
   burst(b.x,y,col,'',true)
  }
 }
 if(mod.ghost)return
 function repel(x,y,r,spin,group){
  const dx=b.x-x,dy=b.y-y,L=Math.hypot(dx,dy)||1
  if(L>b.r+r)return
  const nx=dx/L,ny=dy/L,dp=nx*b.vx+ny*b.vy
  b.x=x+nx*(b.r+r+.4);b.y=y+ny*(b.r+r+.4)
  if(dp>=0)return
  const force=-1.96*dp+(spin?120:35)
  b.vx+=nx*force;b.vy+=ny*force
  if(spin){b.vx+=y>380?-135:135;if(run.level===3)pairBonus(b,group)}
  if(!(b.pin>simTime)){b.pin=simTime+.13;reward(b,spin?'spin':'pin',spin?80:35,x,y,spin?rose:ice)}
 }
 for(const [x,y] of pins)repel(x,y,8,false)
 for(const [x,y,r,g] of zonePins())repel(x,y,r,true,g)
}
function drawMovers(){
 const ink=tableSpec.ink
 for(const [x,y,w,h,n,s] of tableSpec.rotors){
  for(let i=0;i<n;i++){
   const a=rotation(s)+i*TAU/n
   const tip=[x+w*cos(a),y+h*sin(a)]
   if(run.level===0||run.level===5){
    const [u,v,f]=project(x,y,2)
    ellipse(u,v,w*f,h*f*.79,null,'#ff98e0aa',2)
   }else{
    const l=[x+cos(a+.8)*w*.46,y+sin(a+.8)*h*.46]
    block([[x,y],l,tip,[x+cos(a-.14)*w*.68,y+sin(a-.14)*h*.68]],9,'#110e2c',i%2?'#9446da':'#6559ce',ink)
   }
  }
  if(run.level!==0&&run.level!==5)pinAt(x,y,7,ink)
 }
 for(const [x,y,r] of zonePins()){
  if(run.level===1||run.level===4){
   const from=run.level===1?[x<0?-228:186,y]:[x,176]
   path([from,[x,y]],'#08071d',16,7);path([from,[x,y]],'#7b5671',10,7)
   path([from,[x,y]],'#ffc6a1',3,7)
   const [u,v]=project(x,y,8)
   ellipse(u,v,r+3,r+1,'#261533',ink,3)
  }
  pinAt(x,y,r,run.level===0?'#ff80c5':ink)
 }
 if(run.level===2){
  for(let s of [-1,1])for(let k=0;k<3;k++){
   const x=-20+s*(110+k*13),dx=sin(simTime*PI/2)<0?-6:6
   path([[x,289],[x+dx,297],[x,305]],mint,3,2)
  }
 }
}
function drawDeckArt(){
 const l=run.level, ink=tableSpec.ink
 c.save()
 const [a,b]=project(-20,270)
 c.translate(a,b)
 c.scale(1,.81)
 function rim(x,y,r,n,off=0){
  const points=Array.from({length:n},(_,i)=>[x+cos(i*TAU/n+off)*r,y+sin(i*TAU/n+off)*r])
  shape(points,'#120f2d91',ink+'70',2)
 }
 if(l===1){
  for(const s of [-1,1]){
   const x=s*161
   for(let y=-176;y<99;y+=20)
    shape([[x-42,y],[x+42,y-8],[x+42,y+5],[x-42,y+13]],'#602335','#cd4e38',2)
   for(const y of [-96,38]){
    const p=Array.from({length:48},(_,j)=>[x+cos(j*PI/24)*(j%4>1?73:63),y+sin(j*PI/24)*(j%4>1?73:63)])
    shape(p,'#572249','#b85a43',3);ellipse(x,y,48,48,'#2a1836','#ff8c47',2)
    for(let i=0;i<8;i++)ellipse(x+cos(i*PI/4)*55,y+sin(i*PI/4)*55,3,3,'#ffa45c')
   }
  }
  for(let i=0;i<3;i++){
   const s=1-i*.28;c.save();c.translate(0,136);c.scale(s,s)
   shape([[-26,5],[-38,-29],[-24,-17],[-14,-63],[-5,-42],[9,-86],[19,-28],[33,-47],[26,-2],[5,9]],['#ae253d','#ff653c','#ffc056'][i]);c.restore()
  }
 }else if(l===2){
  for(let j=-15;j<16;j++){
   const p=Array.from({length:46},(_,k)=>[k*12-270,j*16+12*sin(k*.45+j*.18)])
   shape(p,null,j%4?'#185c76':'#318b98',j%4?1:3,false)
  }
  for(let s of [-1,1]){
   for(let i=0;i<4;i++)ellipse(160*s,55,87-15*i,87-15*i,'#0b1a3140',i%2?'#328faa':'#206377',2)
  }
 }else if(l===3){
  glow(c,0,0,188,'#f974ec',.65)
  ellipse(0,0,132,132,'#e875c8','#fff4db',3);ellipse(0,-13,126,127,'#19162d')
  for(let k=0;k<36;k++){
   let f=k*PI/18
   shape([[cos(f)*142,sin(f)*142],[cos(f)*(k%3?151:174),sin(f)*(k%3?151:174)]],null,ink,3,false)
  }
  for(let s of [-1,1])rim(145*s,-21,64,8,PI/8)
 }else if(l===4){
  for(let s of [-1,1]){
   c.save();c.scale(s,1)
   for(let j=0;j<7;j++){
    const x=j*21+30
    shape([[x,-157],[x,-98],[x+49,-50],[x+49,62],[x+84,97],[x+84,190]],null,j%2?'#473e8c':'#2a67a5',3,false)
    ellipse(x,-157,5,5,'#142453',ink,2)
   }
   shape([[70,-68],[126,-105],[106,-59],[150,-51],[68,51],[95,-21],[62,-20]],'#2778bb','#55b0ca',2)
   c.restore()
  }
 }else{
  glow(c,0,0,242,'#dd452d',.54)
  for(let i=0;i<5;i++)rim(0,0,195-i*27,10,i*.33)
  for(let i=0;i<28;i++){
   const f=i*PI/14
   shape(starPath(cos(f)*161,sin(f)*161,i%2?4:8,4),i%2?'#c96565':'#ffd06a')
  }
  shape([[-93,34],[-123,-92],[-64,-53],[0,-146],[64,-53],[123,-92],[93,34]],'#963d58','#fbb961',5)
  shape([[-76,22],[-91,-49],[-42,-14],[0,-93],[42,-14],[91,-49],[76,22]],'#4f1b44','#e07856',3)
 }
 c.restore()
}
function tableReadout(){
 const l=run.level,ink=tableSpec.ink
 let tip=tableSpec.brief
 if(l===4){
  const split=balls.find(b=>b.ride&&!b.ride.fork)
  tip=split?'现在按左加盾 / 按右 ×4':'左轨 +6 甲  ·  右轨 ×4'
 }else if(goals)tip=['僚球已出击','双炉已充盾','潮汐已增幅','双轮已分球','','王冠已觉醒'][l]
 else if(portalsReady)tip='击中金星发射僚球'
 else if(l===0||l===2)tip+=' '+portalsHit+'/'+(l===0?2:3)
 else if(lanesHit)tip=l===5?(lanesHit===1?'还差内环':'还差外冠'):(lanesHit===1?'还差右侧':'还差左侧')
 if(surge&&phase==='prep')tip=surges[l][0]+' · 上层挡板已开启'
 for(let i=0;i<3;i++){
  let x=354+(i-1)*22
  ellipse(x,553,7,6,'#130e32','#745088',1.3)
  if(run.reserve>i){ellipse(x,553,5,4,reserveOn?mint:lemon);ellipse(x-2,551,2,1,'white')}
 }
 const w=Math.max(100,tip.length*9+7)
 shape([[354-w,525],[363-w,515],[345+w,515],[354+w,525],[346+w,542],[362-w,542]],'#0c0b22',ink,1.5)
 label(tip,354,529,16,goals?mint:'#fff8dd')
}
