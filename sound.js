'use strict'
// Original tracker scores. Each row is a bar of 16 ticks. Dashes sustain, dots rest.
const tunes=[
 ['星海发射台',126,[45,41,48,43,45,41,43,40],
 ['E-G-A..CE-D-C...','A-G-E.C.A---..CD','E.G.C-G-E.G-.ED.','D--.B.G.D---..CD','E-A-C..ED-C-A.G.','F-E-C.A.G-A---..','B.D.G--.D-G.D.B.','E---B..DE---....']],
 ['熔核追击',154,[38,38,34,36,38,41,36,33],
 ['D.D.A.D.F-A-G.F.','D.D.A.D.C-..A-G.','F.F.D..F.A-F-D..','G-C.G-C.G-A-G-E.','D.A.D.A.F---G-A-','C.C.F.A.C..FG-F.','E.G.C-G.E-D-C-G.','A--.E-A.C-A-E...']],
 ['终焉王座',142,[40,43,45,41,40,36,38,35],
 ['E--BE-G-A--.G-E.','G-.BD-G-..A-G-D.','A--CE-A-G--.E-C.','F.C.F.A.C---.AF.','B--GE-G-B--.A-G.','E--GC-E-G--.E-C.','D.A.D.F.A-F.D-A.','B---..F.B---....']]
]
let ac,bus,noise,beat=0,nextBeat=0,currentTune=-1,lastTap=-1
function soundOn(){
 if(meta.mute)return
 try{
  if(!ac){
   ac=new AudioContext()
   bus=ac.createDynamicsCompressor()
   bus.threshold.value=-16;bus.knee.value=5;bus.ratio.value=7;bus.attack.value=.002;bus.release.value=.15;bus.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate)
   const buf=noise.getChannelData(0)
   let seed=0x314,v=1
   for(let i=0;i<buf.length;i++){
    if(!(i%4)){seed=(seed>>1)|(((seed^(seed>>1))&1)<<14);v=seed&1?1:-1}
    buf[i]=v
   }
  }
  if(ac.state==='suspended')ac.resume()
 }catch{ac=null}
}
function tone(hz,d=.12,type='triangle',volume=.12,wait=0,end=0,bgm=false){
 if(!ac||meta.mute||(!bgm&&meta.noFX))return
 const t=ac.currentTime+wait,o=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain()
 if(type==='noise'){o.buffer=noise;o.playbackRate.value=hz}
 else{
  o.type=type;o.frequency.setValueAtTime(hz,t)
  if(end)o.frequency.exponentialRampToValueAtTime(end,t+d)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.004)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02)
}
const freq=m=>440*2**((m-69)/12)
function riff(notes,s=.075){notes.forEach((n,i)=>tone(n,.19,'square',.057,i*s))}
function music(){
 if(!ac||meta.mute||meta.noBGM)return
 const id=meta.track??Math.floor(run.level/2)
 if(currentTune!==id){beat=0;nextBeat=0;currentTune=id}
 const [name,bpm,basses,lead]=tunes[id]
 const step=15/bpm
 if(nextBeat<ac.currentTime-.15)nextBeat=ac.currentTime
 while(nextBeat<ac.currentTime+.095){
  const k=beat%16,row=(beat>>4)%8,section=(beat>>7)%4,note=lead[row][k],root=basses[row]
  const w=Math.max(0,nextBeat-ac.currentTime)
  const play=(f,d,v='square',gain=.028,delay=0,end=0)=>tone(f,d,v,gain,w+delay,end,true)
  if('CDEFGAB'.includes(note)){
   const pos='CDEFGAB'.indexOf(note)
   const key=72+[0,2,4,5,7,9,11][pos]-(pos>3?12:0)+(section===2?12:0)
   const hold=lead[row].slice(k+1).match(/^-*/)[0].length
   if(section!==3||k%2===0)play(freq(key),step*(1.55+hold*.92),'square',.033)
   if(section===1||section===3)play(freq(key-12),step*1.6,'square',.014,step*.78)
  }
  if(k%2===0)play(freq(root+(k===6||k===14?7:k%4?12:0)),step*2.4,'triangle',.131)
  if(k%2===1&&section!==0)play(freq(root+12+[0,7,12,7,0,7,12,19][k>>1]),step*1.1,'square',.011)
  if(k===0||k===8||k===(id===1?10:6))play(146,.18,'triangle',.21,0,38)
  if(k%8===4){play(.65,.115,'noise',.049);play(200,.12,'triangle',.09,0,105)}
  else if(k%4===2||id===1&&k%2)play(2,.047,'noise',.016)
  beat++;nextBeat+=step
 }
}
function blip(k,hits,loud){
 if(!ac||meta.mute||meta.noFX)return
 if(ac.currentTime-lastTap<.045&&!loud)return
 lastTap=ac.currentTime
 const voice=[60,64,67,69,72,76,79,81],p=freq(voice[hits%8]+Math.min(12,Math.floor(hits/8)*3))
 if(k==='wall'||k==='pin'){tone(k==='pin'?1320:462,.055,'triangle',.09,0,220);return}
 if(k==='warp'){tone(1650,.21,'square',.058,0,175);tone(175,.21,'square',.05,.15,1540)}
 else if(k==='drop'){tone(.85,.08,'noise',.07);riff([p,p*1.5,p*2],.04)}
 else if(k==='flip'){tone(.55,.075,'noise',.05);tone(115,.16,'square',.068,0,465)}
 else if(k==='constellation'||k==='loop')riff([523,659,784,1046,1318,1568],.045)
 else if(k==='save')riff([1046,784,1046,1568],.047)
 else{tone(p,.125,'square',.05);tone(p*2,.17,'triangle',.062,.018)}
 if(loud)tone(p*1.5,.19,'triangle',.087,.035)
}
function soundPanel(){
 const row=(tag,n,d)=>'<button class="row" data-sound="'+tag+'">'+n+'　'+d+'</button>'
 pop('sound','声音设置',row('mute','总开关',meta.mute?'静音':'开')+row('noBGM','背景音乐',meta.noBGM?'关':'开')+row('noFX','弹球音效',meta.noFX?'关':'开')+'<p>曲目 · 默认每两关换曲</p>'+['自动切换',...tunes.map(s=>s[0])].map((n,i)=>row(i-1,n,(meta.track??-1)===i-1?'◀':'')).join(''))
 $('dialog').querySelectorAll('[data-sound]').forEach(el=>el.onclick=()=>{
  const key=el.dataset.sound
  if(Number.isFinite(+key)){meta.track=+key===-1?null:+key;meta.noBGM=meta.mute=false;currentTune=-1}
  else {meta[key]=!meta[key];if(key!=='mute'&&!meta[key])meta.mute=false}
  save();soundOn();tone(784);soundPanel();iconBtn('audio',meta.mute?'mute':'sound')
 })
}
