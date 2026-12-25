// Both ramps feed one reversible, banked skyway. Distance is measured along its 3D spline.
const splineKeys=[[-102,382,2],[-103,329,20],[-145,300,58],[-239,293,75],[-263,190,77],[-239,134,76],[-218,95,67],[-159,72,50],[-60,65,38],[18,65,38],[117,72,50],[173,95,67],[194,134,76],[220,190,77],[199,293,75],[104,300,58],[63,329,20],[63,382,2]]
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
const length3D=skyway.at(-1)[3]
const gates=[[-65,307,mint],[-20,307,lemon],[25,307,rose]]
const wells=[[-133,233,ice],[93,233,rose]]
const pins=[[-90,178],[50,178],[-96,263],[56,263]]
const sectorColors=[['#433484','#6931a9'],['#a23223','#99235a'],['#125476','#128858'],['#512398','#84266f'],['#0a5198','#592abc'],['#80355d','#99652c']]
let drops=[1,1,1],lit=[false,false,false,false],wheel=0,railLayer=document.createElement('canvas')
railLayer.width=708;railLayer.height=600
function buildRails(){
 const saved=c;c=railLayer.getContext('2d');c.clearRect(0,0,708,600);c.lineJoin='round';c.lineCap='round'
 const strip=(offset,h=0)=>skyway.map(([x,y,z],i)=>{
  const [u,v]=skyway[Math.min(skyway.length-1,i+1)],[a,b]=skyway[Math.max(0,i-1)]
  const f=offset/Math.hypot(u-a,v-b)
  return project(x+(v-b)*f,y-(u-a)*f,z+h)
 })
 const trace=(p,col,w)=>shape(p,null,col,w,false)
 for(let i of [18,43,67,104,127,152]){
  let [x,y,z]=skyway[i]
  const [X,Y]=project(x,y)
  ellipse(X,Y,12,8,'#10081d','#8463aa',2)
  for(const [a,w,color] of [[0,14,'#130826'],[-3,4,'#a390be'],[4,3,'#583875']])trace([project(x+a,y,0),project(x+a,y,z-4)],color,w)
 }
 trace(strip(0,-13),'#08031cb3',34);trace(strip(0,-5),'#281a48',30)
 trace(strip(0),'#140e2ec2',25)
 for(const s of [-1,1]){
  const a=strip(s*12),b=strip(s*12,4)
  trace(a,'#21172e',8);trace(a,'#7a427f',6);trace(b,'#ffad54',4);trace(b,'#fff5bc',1.6)
  trace(strip(s*6),'#8e6eb1',1.8)
 }
 const left=strip(-12),right=strip(12)
 for(let i=2;i<skyway.length;i+=4){
  trace([left[i],right[i]],'#a879aa99',2)
  for(const p of [left[i],right[i]])ellipse(p[0],p[1],2.2,2.2,'#fff7ba','#9e4343')
 }
 for(let j=0;j<2;j++){
  const i=j?139:30,[x,y,z]=skyway[i],[X,Y]=project(x,y,z+4)
  c.save();c.translate(X,Y);c.rotate(j?-.64:.64)
  shape([[-37,-9],[-29,-15],[29,-15],[37,-9],[32,11],[-32,11]],'#18113a',j?rose:mint,2)
  label('LOOP',0,-1,17,lemon);c.restore()
 }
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
 for(let i=0;i<3;i++){
  const [x,y,t]=gates[i],[X,Y]=project(x,y)
  ellipse(X,Y+4,21,8,'#060717','#8278ad',2)
  path([[x-10,y],[x+10,y]],t,3,1)
 }
 for(let i=0;i<3;i++){
  const [X,Y]=project(-20+(i-1)*44,444)
  shape([[X-18,Y-9],[X+18,Y-9],[X+11,Y+9],[X-11,Y+9]],'#1b1336','#8963aa',2)
 }
 const [X,Y]=project(-20,459)
 label('JACKPOT',X,Y+9,16,'#f4c1fc')
}
function animateMachine(now){
 const t=now/1000
 for(let i=0;i<4;i++){
  const [X,Y]=project(-101+i*54,103,1)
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
  label('WARP',X,Y+1,13,'#fff','#12092b')
 }
 for(let i=0;i<3;i++){
  const [x,y,col]=gates[i]
  const [X,Y]=project(-20+(i-1)*44,444)
  shape(starPath(X,Y,8),drops[i]?'#685185':lemon)
  if(!drops[i])continue
  const p=[[x-16,y-6],[x+16,y-6],[x+16,y+7],[x-16,y+7]]
  block(p,21,'#261633',col,'#100821')
  const [a,b]=project(x,y+8,11)
  label('ABC'[i],a,b,16,col);ellipse(a,b-14,4,2,'white')
 }
 if(!drops.some(Boolean)){
  const [X,Y]=project(-20,241,38)
  glow(c,X,Y,75,lemon,.6+sin(t*8)*.2)
  label('×5',X,Y-39,22,lemon)
 }
 for(const [x,y] of spinnerPins())pinAt(x,y,9,'#ff80c5')
 c.drawImage(railLayer,0,0)
 for(let i=0;i<2;i++){
  const [x,y]=ramps[i]
  for(let j=0;j<3;j++){let [a,b]=project(x,y+26-j*13,6);shape([[a-11,b+4],[a,b-3],[a+11,b+4]],null,j===Math.floor(t*5)%3?'white':i?rose:mint,4,false)}
 }
 for(let i=0;i<16;i++){
  const [x,y,z]=skyway[(i*10+Math.floor(t*29))%skyway.length]
  const [X,Y]=project(x,y,z+1)
  ellipse(X,Y,3.8,3.2,i%3?'#ffc343':'white')
 }
}
function spinnerPins(){
 return [-1,1].map(k=>[-20+49*k*cos(wheel),380+20*k*sin(wheel)])
}
function ride(b,dt){
 const r=b.ride
 r.d+=dt*1120
 const p=r.rev?length3D-r.d:r.d
 let j=skyway.findIndex(a=>a[3]>=p)
 if(j<1||r.d>=length3D){
  b.ride=null;b.x=r.rev?-102:63;b.y=382;b.z=3;b.vx=r.rev?160:-160;b.vy=390;b.vz=255;b.jet=.9
  reward(b,'loop',320,b.x,b.y,lemon)
  return
 }
 const a=skyway[j-1],v=skyway[j],u=(p-a[3])/(v[3]-a[3])
 ;[b.x,b.y,b.z]=[0,1,2].map(i=>a[i]+(v[i]-a[i])*u)
 if(r.d>length3D/2&&!r.ding){r.ding=true;riff([440,659,880,1318],.045)}
}
function checkMachine(b){
 if(b.z>24)return
 for(let i=0;i<4;i++)if(!lit[i]&&b.y<121&&Math.abs(b.x+101-i*54)<26){
  lit[i]=true;const all=lit.every(Boolean)
  reward(b,all?'constellation':'light',all?440:60,b.x,b.y,lemon)
  if(all&&balls.length<8)emitBall(balls.length,b)
 }
 for(let i=0;i<3;i++){
  const [x,y,col]=gates[i]
  if(drops[i]&&Math.abs(b.x-x)<15+b.r&&Math.abs(b.y-y)<7+b.r){
   drops[i]=0
   if(!mod.ghost){b.vy=(b.y<y?-1:1)*Math.max(370,Math.abs(b.vy));b.vx*=.84}
   reward(b,'drop',180,x,y,col)
   if(!drops.some(Boolean))toast('全靶击破！命中金星 ×5')
   break
  }
 }
 for(let i=0;i<2;i++){
  let [x,y,col]=wells[i]
  if(!(b.warp>simTime)&&Math.hypot(b.x-x,b.y-y)<21){
   b.warp=simTime+1.15;reward(b,'warp',190,x,y,col)
   b.x=wells[1-i][0];b.y=y;b.z=6;b.vx=i?415:-415;b.vy=-495;b.vz=275
   burst(b.x,y,col,'',true)
  }
 }
 if(mod.ghost)return
 function repel(x,y,r,spin){
  const dx=b.x-x,dy=b.y-y,L=Math.hypot(dx,dy)||1
  if(L>b.r+r)return
  const nx=dx/L,ny=dy/L,dp=nx*b.vx+ny*b.vy
  b.x=x+nx*(b.r+r+.4);b.y=y+ny*(b.r+r+.4)
  if(dp>=0)return
  const force=-1.96*dp+(spin?120:35)
  b.vx+=nx*force;b.vy+=ny*force
  if(spin)b.vx+=y>380?-135:135
  if(!(b.pin>simTime)){b.pin=simTime+.13;reward(b,spin?'spin':'pin',spin?80:35,x,y,spin?rose:ice)}
 }
 for(const [x,y] of pins)repel(x,y,8,false)
 for(const [x,y] of spinnerPins())repel(x,y,9,true)
}
