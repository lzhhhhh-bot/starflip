'use strict';
const board=$('table'), ctx=board.getContext('2d')
const studs=[[-137,157,33,ice,105],[97,157,33,rose,105],[-20,242,40,lemon,160],[-156,323,28,rose,85],[116,323,28,mint,85]]
const border=[[-250,400],[-250,104],[-238,74],[-186,23],[-144,12],[144,12],[186,23],[238,74],[250,104],[250,553],[204,553],[204,400]]
const rails=[[-250,400,-187,487], [204,400,147,487],[204,108,204,561],[-218,370,-169,430],[172,370,123,430]]
for(let i=1;i<border.length;i++)rails.push([...border[i-1],...border[i]])
const kickers=[[[-210,401],[-162,459],[-100,466]],[[169,401],[122,459],[60,466]]]
for(const k of kickers)for(let i=0;i<3;i++)rails.push([...k[i],...k[(i+1)%3]])
const bumpGate=[[-214,241,-172,202],[177,240,139,201]]
rails.push(...bumpGate)
const ramps=[[-102,372],[63,372]]
const stage=document.createElement('canvas');stage.width=708;stage.height=600
let c=stage.getContext('2d')
function project(x,y,z=0){const f=1/(1.04-y*.00034-z*.00058);return [354+x*f,58+(y*.691-z*.72)*f,f]}
function shape(points,fill,line,w=1,close=true){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 if(close)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function path(p,col,w=2,z=0){shape(p.map(([x,y])=>project(x,y,z)),null,col,w,false)}
function ellipse(x,y,w,h,col,edge='',size=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=size;c.stroke()}
}
function label(text,x,y,size,color,shadow='#09041a',font='Pixel'){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+font
 if(shadow){c.lineWidth=Math.max(2,size/8);c.strokeStyle=shadow;c.strokeText(text,x,y+1)}
 c.fillStyle=color;c.fillText(text,x,y);c.restore()
}
function beam(p,tint,w=1,z=17){
 path(p,'#08071e',w+12,0);path(p,'#221a55',w+10,6);path(p,'#100729',w+8,z)
 c.shadowColor=tint;c.shadowBlur=11;path(p,tint,w+3,z);c.shadowBlur=0;path(p,'#fff7ff',w,z)
}
function block(p,z,base,tint,edge='#16152e'){
 let top=p.map(a=>project(...a,z)),bt=p.map(a=>project(...a,0))
 for(let i=1;i<=p.length;i++)shape([bt[i-1],bt[i%p.length],top[i%p.length],top[i-1]],base,edge,2)
 shape(top,tint,edge,2)
}
function starPath(x,y,r,n=5){
 return Array.from({length:n*2},(_,i)=>[x+sin(i*PI/n)*r*(i%2?.46:1),y-cos(i*PI/n)*r*(i%2?.46:1)])
}
function makeStage(){
 c=stage.getContext('2d');c.clearRect(0,0,708,600);c.lineJoin='round';c.lineCap='round'
 const rim=[[-272,526],[-271,100],[-253,53],[-191,4],[-142,-10],[145,-10],[191,4],[253,53],[271,100],[272,540],[239,592],[135,614],[-134,614],[-234,592]]
 const full=border.slice(0,9).concat([[249,532],[213,575],[112,590],[-118,590],[-218,564],[-250,512]])
 let base=rim.map(([x,y])=>project(x,y,-29))
 shape(base,'#060419','#0a071c',9)
 for(let i=0;i<22;i+=3)shape(rim.map(([x,y])=>project(x,y,-i)),'#1c1543',i===18?'#8452d7':'#352167',3)
 let g=c.createLinearGradient(15,0,678,0)
 ;['#211859','#6553a4','#2a2067','#15153a','#372c87','#15153a','#8263c8','#241655'].forEach((v,i)=>g.addColorStop(i/7,v))
 block(rim,10,'#2e235b',g,'#070b2b')
 shape(rim.map(a=>project(...a,11)),null,'#9879e4',3)
 shape(full.map(a=>project(...a)), '#100e32','#0a061b',12)
 c.save();c.clip()
 const R=rng(710)
 glow(c,317,259,265,sectorColors[run.level][0],.62);glow(c,520,250,183,sectorColors[run.level][1],.5)
 for(let i=0;i<380;i++){
  let x=70+R()*555,y=53+R()*452
  if(i%23===0)shape(starPath(x,y,3+R()*4,4),i%2?'#9672e8':'#498ec0')
  else{c.fillStyle=i%3?'#5c589d':'#8551ba';c.fillRect(x|0,y|0,i%7?1:2,2)}
 }
 for(let i=-6;i<=6;i++)path([[i*48,374],[i*48,645]],'#393073',1)
 for(let y=400;y<641;y+=25)path([[-250,y],[250,y]],'#342961',1)
 if(run.level===0)for(let i=0;i<3;i++){
  c.save();c.translate(332,244);c.rotate(-.22+i*.22)
  ellipse(0,0,197-i*16,97+i*34,null,i===1?'#694087':'#42428b',1.5);c.restore()
 }
 if(run.level===0)for(let i=-2;i<=2;i++){
  let x=-20+i*54;path([[x,59],[x,116]],'#221449',11);path([[x,65],[x,112]],'#b68afb',3)
  for(const y of [59,116]){let [a,b]=project(x,y,4);ellipse(a,b,6,5,'#291f70','#ac91ed',2);ellipse(a,b,2,2,'white')}
 }

 for(let i=-1;i<=1;i+=2){
  let x=-20+i*211
  for(let y=142;y<=352;y+=21){let [X,Y]=project(x,y);shape([[X-5,Y+4],[X,Y-3],[X+5,Y+4]],null,i<0?'#3c8aca':'#a543ac',3,false)}
  for(let j=0;j<3;j++){
   let [X,Y]=project(-20+i*(61+j*10),144+j*17)
   shape([[X-6,Y-3],[X,Y+2],[X+6,Y-3]],null,i===1?rose:mint,3,false)
  }
 }
 for(let y=167;y<=453;y+=30){
  let [X,Y]=project(227,y);shape([[X-8,Y+6],[X,Y-2],[X+8,Y+6]],null,y>400?lemon:'#8b628c',4,false)
 }
 if(run.level===0){
 const [cx,cy]=project(-21,381)
 c.save();c.translate(cx,cy);c.rotate(-.32)
 glow(c,0,0,80,'#9322fc',.75);ellipse(0,0,69,20,'','#7d49b6',6)
 let planet=c.createLinearGradient(0,-39,0,39)
 ;['#ff899c','#f452a5','#a938ca','#4a219e','#140d43'].forEach((v,i)=>planet.addColorStop(i/4,v))
 ellipse(0,0,40,39,planet,'#f997cb',2)
 c.save();c.clip()
 for(const y of [-27,-13,6,23]){c.fillStyle='#57179188';c.fillRect(-51,y,100,4);c.fillStyle='#ff91ee66';c.fillRect(-31,y+5,44,2)}
 c.restore()
 for(const [color,w] of [['#371057',10],['#fa74c1',6],['#ffd9af',2]]){
  c.beginPath();c.ellipse(0,0,70,18,0,-.24,3.38);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 shape(starPath(32,-28,11,4),'white');shape(starPath(-48,17,8,4),mint);c.restore()
 }else drawDeckArt()
 for(let i=0;i<ramps.length;i++){
  const [x,y]=ramps[i],co=i?rose:ice
  block([[x-18,y-20],[x+18,y-20],[x+19,y+20],[x-19,y+20]],6,'#150e3d','#30226a')
  for(let j=0;j<3;j++)path([[x-12,y+14-11*j],[x,y+6-11*j],[x+12,y+14-11*j]],j===2?'white':co,4,7)
 }
 c.restore()
 const outer=border.slice(0,9)
 beam(outer,'#834cff',2,17)
 beam([[-250,101],[-250,400],[-187,487]],ice,2,16)
 beam([[250,104],[250,541],[225,567]],rose,2,16)
 beam([[204,108],[204,400],[147,487]],rose,2,16)
 beam([[204,398],[204,551]],'#975fdb',1,16)
 for(let i=0;i<2;i++){
  let side=i?rose:mint
  const p=kickers[i],m=i?1:-1
  block(p,16,'#120e31',i?'#9c235b':'#1e5894')
  path([...p,p[0]],side,3,17)
  beam([p[0],p[2]],side,2,17)

  beam(i?[[172,370],[123,430]]:[[-218,370],[-169,430]],'#b977ff',1,13)
  for(let j=0;j<16;j++){
   const [X,Y]=project(m*261,118+24*j,12);ellipse(X,Y,4.4,4,'#0b092c')
   ellipse(X,Y,2.3,2.2,j%4===1?'#6856b1':side)
  }
  for(let j=0;j<4;j++){
   let x=m*(123+20*j),y=574-4*j
   path([[x,y],[x+m*10,y-14]],side,5,4)
  }
 }
 for(const [x,y,a,b] of tableSpec.bars)beam([[x,y],[a,b]],x>0?rose:mint,2)
 // The arch carries an inset lamp sign above the playfield.
 c.save();c.translate(0,-24)
 const placard=[[-148,12],[-129,-21],[126,-21],[148,12],[115,48],[-115,48]]
 block(placard,18,'#48205d','#140c29','#f361a9')
 for(let i=0;i<13;i++){let [x,y]=project(-113+i*19,-12,18);ellipse(x,y,2,2,i%2?lemon:'#fc7937')}
 label(tableSpec.title,354,55,27,lemon,'#bb314e')
 for(let s of [-1,1]){
  let x=354+s*110
  shape(starPath(x,55,13),lemon,'#f4555c',2)
  for(let j=0;j<5;j++){let a=354+s*(154+j*17),b=86+j*10;ellipse(a,b,5,5,'#15092b','#674c7e');glow(c,a,b,11,'#ffbf45',.9);ellipse(a,b,3,3,'#ffef97')}
 }
 c.restore()
 for(const [x,y,r] of studs){
  let [X,Y,k]=project(x,y);ellipse(X,Y+6,(r+6)*k,(r+6)*k*.77,'#05051a','#63488a',2)
 }
 for(let i=0;i<8;i++){
  const [x,y]=project(227,550-i*7)
  ellipse(x,y,13,4,'#221048','#7069b6',2)
 }
 beam([[207,545],[245,545]],lemon,1,12)
 addMechanics();buildRails()
}
function bumper(i,hot){
 const [x,y,r,tint,pts]=studs[i],[X,Y,f]=project(x,y,15+hot*7),w=r*f,h=w*.76
 c.save();c.translate(X,Y);c.scale(1+hot*.15,1+hot*.15)
 glow(c,0,0,w*1.92,tint,.39+hot*.52)
 for(let j=12;j>=0;j-=3)ellipse(0,j,w,h,j===6?tint:'#0b122f','#090520',1)
 ellipse(0,0,w,h,'#281d58',tint,4)
 ellipse(0,0,w-6,h-5,tint,'#130c2c',2)
 let g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#fff');g.addColorStop(.31,tint);g.addColorStop(.88,'#340f57')
 ellipse(0,0,w-9,h-7,g,'#412552',2)
 shape(starPath(0,0,w*.46),hot?'white':'#fff9cf','#45184a',2)
 ellipse(-w*.35,-h*.54,5,2,'#ffffffdd')
 for(let a=0;a<6;a++)ellipse(cos(a*PI/3)*(w-2),sin(a*PI/3)*(h-1),2,2,'white')
 c.restore()
}

function paddle(side,upper=false){
 const [x,y,a,b]=upper?upperArm(side):flipper(side),t=upper?lemon:side<0?mint:rose
 const [X,Y,f]=project(x,y,14),[A,B]=project(a,b,14)
 const rot=Math.atan2(B-Y,A-X),len=Math.hypot(A-X,B-Y)
 c.save();c.translate(X,Y);c.rotate(rot)
 if(upper)c.scale(1,.63)
 for(let d=0;d<2;d++){
  c.save();if(d===0)c.translate(0,side<0?8:-8)
  c.beginPath();c.arc(0,0,17,PI*.5,PI*1.5);c.lineTo(len,-10);c.arc(len,0,10,-PI*.5,PI*.5);c.closePath()
  c.fillStyle=d?t:'#3b2862';c.fill();c.lineWidth=3;c.strokeStyle='#100825';c.stroke();c.restore()
 }
 shape([[8,-11],[len,-7],[len+1,1],[5,2]],'#fffde1')
 ellipse(0,0,11,11,'#121337','#e7efff',2);ellipse(0,0,6,6,'#7568ab')
 for(let x=26;x<(upper?45:60);x+=10)shape([[x,-5],[x+7,0],[x,6]],null,'#2c1c56',3,false)
 c.restore()
}
function sphere(b){
 for(let j=0;j<b.tail.length;j++){
  let [x,y,z]=b.tail[j],a=project(x,y,z)
  c.globalAlpha=.45*j/b.tail.length;ellipse(a[0],a[1],b.r*j/b.tail.length,b.r*j/b.tail.length,b.tint)
 }
 c.globalAlpha=1
 const [x,y,s]=project(b.x,b.y,b.z+b.r),[tx,ty]=project(b.x+4,b.y+3),r=b.r*s
 ellipse(tx,ty,r,r*.67,'#09041cbc')
 glow(c,x,y,r*2.8,b.tint,.8)
 let g=c.createRadialGradient(x-r*.4,y-r*.5,r*.08,x,y,r)
 ;['white','#fff',b.tint,'#482f86','#16153f',b.tint].forEach((v,i)=>g.addColorStop(i/5,v))
 ellipse(x,y,r,r,g,'#fffde7',1.6)
}
function draw(now){
 c=ctx;c.clearRect(0,0,708,600);c.save()
 if(shake>0)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
 c.drawImage(stage,0,0)
 for(let i=0;i<studs.length;i++)bumper(i,heat[i])
 for(const v of rocks){
  let [x,y]=v
  const oct=Array.from({length:8},(_,i)=>[x+cos(i*PI/4)*23,y+sin(i*PI/4)*23])
  block(oct,22,'#76103e','#33132c','#ff6955')
  let [X,Y]=project(x,y,22);label('×',X,Y,30,'#ff7947')
 }
 for(let i=0;i<4;i++){
  const on=(Math.floor(now/165)+i)%4===0,[X,Y]=project(...tableSpec.stars[i])
  if(on)glow(c,X,Y,16,'#fffbc6',.65)
 }
 if(mod.save>0)beam([[-79,569],[40,569]],mint,2,4)
 animateMachine(now);if(surge||mod.arms){paddle(-1,true);paddle(1,true)}paddle(-1);paddle(1)
 drawEffects()
 if(!balls.length&&phase==='prep'){
  sphere({x:227,y:480+sin(now/408)*4,z:4,r:14,tint:'#fff5a2',tail:[]})
  for(let i=0;i<Math.min(7,mod.count-1);i++)sphere({x:227,y:448-i*24,z:4,r:10,tint:mint,tail:[]})
 }
 balls.filter(b=>b.age>=0&&!(b.waitUntil>simTime)).sort((a,b)=>a.y-b.y).forEach(sphere)
 for(let p of fx){
  const t=p.life/p.full
  c.globalAlpha=Math.min(1,t*2)
  if(p.txt)label(p.txt,p.x,p.y,p.r,p.col)
  else if(p.ring)ellipse(p.x,p.y,p.r*(1-t),p.r*.74*(1-t),'',p.col,1+t*4)
  else{c.fillStyle=p.col;c.fillRect(p.x,p.y,p.r,p.r)}
 }
 c.globalAlpha=1
 if(phase==='live'){
  const v=Math.max(0,1-simTime/limit)
  c.fillStyle='#181337';c.fillRect(245,562,218,7);c.fillStyle=v<.23?rose:mint;c.fillRect(245,562,218*v,7)
 }
 c.restore()
}
function flipper(dir){
 const n=flips[dir<0?0:1],x=dir<0?-174:134,y=493,ang=.38-n*.94,len=119+mod.long
 return [x,y,x-dir*len*cos(ang),y+len*sin(ang)]
}
function segment(b,p,dir=0){
 const [x,y,a,d]=p,dx=a-x,dy=d-y
 const q=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1)
 const u=b.x-x-q*dx,v=b.y-y-q*dy,dist=Math.hypot(u,v)||.01,D=b.r+(dir?14-q*6:5)
 if(dist>=D)return
 const nx=u/dist,ny=v/dist
 b.x+=nx*(D-dist+.15);b.y+=ny*(D-dist+.15)
 const approach=b.vx*nx+b.vy*ny,up=dir&&held[dir<0?0:1]&&liftAge[dir<0?0:1]<.29&&ny<0
 if(approach>=0&&!up)return
 b.vx-=(dir?1.51:1.79)*Math.min(0,approach)*nx;b.vy-=(dir?1.51:1.79)*Math.min(0,approach)*ny
 if(dir&&up&&b.pad<=0){
  b.vy=-760-155*q;b.vx=clamp(b.vx*.32-dir*(400-540*q),-520,520);b.pad=.2
  reward(b,'flip',55,x+q*dx,y+q*dy)
 }else if(!dir&&approach<-130&&b.wall<=0){
  b.wall=.085;reward(b,'wall',25,b.x,b.y)
 }
}
function emitBall(i=0,spawn=null){
 const a={x:227,y:484,z:0,vx:0,vy:-1000,vz:0,r:mod.r,tint:[lemon,mint,rose,ice,grape][i%5],tail:[],age:-i*.148,pad:0,wall:0,jet:0,bumps:studs.map(()=>0),wait:0,step:0}
 if(spawn)Object.assign(a,{x:spawn.x,y:spawn.y,z:spawn.z,age:1,vx:-spawn.vx+52,vy:-520,jet:.4})
 balls.push(a)
}
function simulate(dt){
 simTime+=dt;wheel+=dt*2.6
 for(let j=0;j<2;j++)liftAge[j]=held[j]?liftAge[j]+dt:0
 for(let j=0;j<2;j++)flips[j]=clamp(flips[j]+(held[j]?12:-10)*dt,0,1)
 for(let b of balls.slice()){
  if(b.waitUntil>simTime)continue
  if(b.repair){b.repair=false;mod.bridge=(mod.bridge||0)+1;signal(-20,533,'霜降',ice)}
  b.age+=dt;b.pad-=dt;b.wall-=dt;b.jet-=dt;b.wait-=dt
  if(b.age<0)continue
  if(!(b.step++%3)){b.tail.push([b.x,b.y,b.z+b.r]);if(b.tail.length>13)b.tail.shift()}
  if(b.ride){ride(b,dt);continue}
  if(b.age<.64){
   const f=b.age/.64
   if(f<.62)b.y=484-383*f/.62
   else{
    let t=(f-.62)/.38
    b.x=227-164*(1-cos(t*PI*.5));b.y=101-68*sin(t*PI)+t*3
    b.z=23*sin(PI*t)
   }
   b.vx=-520+Math.random()*110;b.vy=175+Math.random()*180;continue
  }
  if(steer(b,dt))continue
  fieldForces(b,dt)
  b.vy+=dt*585*mod.gravity*(run.curse===10&&!mod.dispel?1+.78*sin(simTime*4):1);b.x+=b.vx*dt;b.y+=b.vy*dt
  b.vz-=dt*1750;b.z+=b.vz*dt
  if(b.z<0){b.z=0;b.vz=b.vz< -100?-b.vz*.22:0}
  for(const p of rails)segment(b,p)
  if(b.x>190&&b.y<105&&b.vx>0)b.vx*=-1
  if(b.x>192&&b.y>110){b.x=192-b.r;b.vx=-Math.abs(b.vx)}
  if(b.y<23){b.y=24;b.vy=Math.abs(b.vy)}
  if(surge||mod.arms){
   if(surge)surgedField(b,dt)
   if(b.z<24){segment(b,upperArm(-1),-1);segment(b,upperArm(1),1)}
  }
  if(b.ride)continue
  if(b.z<24){
   checkMachine(b,dt)
   for(const [x,y,index,rev] of ramps)if(b.jet<=0&&b.z<24&&b.vy< -40&&Math.abs(x-b.x)<24&&Math.abs(y-b.y)<22){
    if(b.vy< -245){b.ride={index,rev,d:0};tone(260,.75,'triangle',.16,0,1210)}
    else {b.vz=425;b.vy=-480}
    b.jet=.9;reward(b,'jump',180,x,y)
   }
   if(b.ride)continue
   for(let i=0;i<studs.length;i++){
    const [x,y,r,tint,points]=studs[i],dx=b.x-x,dy=b.y-y,l=Math.hypot(dx,dy)||.01,D=b.r+r
    if(l>D||b.bumps[i]>simTime)continue
    const nx=dx/l,ny=dy/l,k=b.vx*nx+b.vy*ny
    b.bumps[i]=simTime+.09
    if(!mod.ghost){
     b.x=x+nx*(D+1);b.y=y+ny*(D+1)
     b.vx+=(-1.9*Math.min(k,0)+63)*nx+(Math.random()-.5)*66;b.vy+=(-1.9*Math.min(k,0)+63)*ny
    }
    heat[i]=1;reward(b,'stud',points,x,y,tint)
   }
   if(!mod.ghost)for(let [x,y] of rocks){
    let dx=b.x-x,dy=b.y-y,D=Math.hypot(dx,dy)||1
    if(D<b.r+23){
     b.x=x+dx*(b.r+24)/D;b.y=y+dy*(b.r+24)/D
     let f=-2*Math.min(0,(dx*b.vx+dy*b.vy)/D)/D
     b.vx+=f*dx;b.vy+=f*dy
     if(b.wait<=0){b.wait=.28;reward(b,'block',0,x,y)}
    }
   }
  }
  if(b.z<29){segment(b,flipper(-1),-1);if(!b.ride)segment(b,flipper(1),1)}
  if(b.y>540&&mod.bridge>0&&Math.abs(b.x+20)<90&&b.vy>0){
   mod.bridge--;b.y=520;b.vy=-808;b.vx=(b.x+20)*-2;reward(b,'save',80,b.x,b.y,ice)
  }
  if(b.y>571&&mod.save){mod.save--;b.vy=-867;b.vx=90-Math.random()*240;b.y=530;b.z=8;reward(b,'save',80,b.x,b.y)}
  if(b.y>625||b.x< -268||b.x>265)balls.splice(balls.indexOf(b),1)
  const speed=Math.hypot(b.vx,b.vy)
  if(speed>975){b.vx*=975/speed;b.vy*=975/speed}
  if(speed<85){b.stuck=(b.stuck||0)+dt;if(b.stuck>.4){b.vx=(Math.random()-.5)*550;b.vy=-640;b.stuck=0}}else b.stuck=0
 }
 if(!balls.length||simTime>=limit)settle()
}
