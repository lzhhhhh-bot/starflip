'use strict';
const $=id=>document.getElementById(id), PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos,
 clamp=(v,min,max)=>Math.min(max,Math.max(min,v)),fmt=n=>Math.floor(n).toLocaleString('en-US'),pick=a=>a[0|Math.random()*a.length],
 rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const mint='#52fff2',rose='#ff468f',lemon='#ffdb58',ice='#56bcff',grape='#bf83ff',lime='#8eff86';
const icons={
 help:'M3 2h10v1h1v1h1v9h-1v1h-1v1H3v-1H2v-1H1V4h1V3h1z M5 5v2h2V6h2v1H8v1H7v2h2V9h1V8h1V5h-1V4H6v1z M7 11v2h2v-2z',
 pause:'M2 2h5v12H2zM10 2h5v12h-5z',sound:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
 mute:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
 swap:'M1 4h9V1h2v2h2v2h2v1h-2v2h-2V6H1zM15 12H6v3H4v-2H2v-2H0v-1h2V8h2v2h11z',
 heart:'M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h1V3h1z',
 bolt:'M8 0h6l-4 6h5L4 16l2-7H1z',sword:'M12 1h3v4l-7 7-1-1-4 4-2-2 4-4-3-3h3l6 6v3l-3-3z',
 deck:'M2 1h10v2H4v10H2zM5 4h10v12H5z M10 6L7 10l3 4 3-4z',
 shield:'M8 0L15 3v6h-1v2h-2v2l-4 3-4-3v-2H2V9H1V3zM8 3v10l4-4V5z',
 launch:'M2 1h3v2h3v2h3v2h3v2h-3v2H8v2H5v2H2z',gem:'M2 2h12v2h2v3l-8 9-8-9V4h2zM3 4v2h3V4zm5 0v2h5V4zm-4 4 4 5-2-5z',
 lab:'M3 1h10v2h-2v3l5 7v2H0v-2l5-7V3H3zM7 3v4L5 9h6L9 7V3z M4 11v2h2v-2z',
 relic:'M5 1h6v2h3v2h2v6h-2v2h-3v2H5v-2H2v-2H0V5h2V3h3zM8 3l-1 4-4 1 4 1 1 4 1-4 4-1-4-1z',
 skull:'M4 1h8v1h2v2h1v7h-3v4h-2v-2H9v2H7v-2H6v2H4v-4H1V4h1V2h2zM3 5v4h4V6zM13 5 9 6v3h4z',
 star:'M6 1h4v4h6v3h-2v2h-2v5H9v-2H7v2H4v-5H2V8H0V5h6z',back:'M9 1H6v2H4v2H2v2H0v2h2v2h2v2h2v2h3v-3H7v-2H5V9h10V7H5V6h2V4h2z'
};
function icon(id,c='currentColor',n=20){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 16 16" fill="'+c+'" shape-rendering="crispEdges"><path fill-rule="evenodd" d="'+icons[id]+'"/></svg>'}
function pixel(c){
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)},
 dot=(x,y,col)=>rect(x,y,1,1,col),
 line=(x,y,a,b,col,w=1)=>{let n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)));for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,col)},
 circle=(x,y,r,col)=>{for(let j=-r;j<=r;j++){let v=Math.floor(Math.sqrt(r*r-j*j));rect(x-v,y+j,2*v+1,1,col)}},
 star=(x,y,r,col)=>{for(let i=-r;i<=r;i++){let v=Math.floor((r-Math.abs(i))**2/r*.72);rect(x-v,y+i,2*v+1,1,col)}},
 poly=(p,col)=>{for(let y=0;y<=c.canvas.height;y++){let xs=[];for(let i=0;i<p.length;i+=2){let j=(i+2)%p.length;if((p[i+1]>y)!=(p[j+1]>y))xs.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]))}xs.sort((a,b)=>a-b);for(let j=0;j<xs.length;j+=2)rect(xs[j],y,Math.round(xs[j+1])-Math.round(xs[j])+1,1,col)}}
 return {rect,dot,line,circle,star,poly}
}
function glow(c,x,y,r,col,alpha=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function cosmos(el,local=0){
 const w=el.width,h=el.height,c=el.getContext('2d'),{rect,line,star,dot,circle}=pixel(c),R=rng(391+local)
 rect(0,0,w,h,local?'#171135':'#070820')
 const p=local===2?'#ff5143':local===3?'#196bf7':'#9b38f8'
 glow(c,w*.52,h*.64,w*.65,p,local?.72:.21)
 for(let i=0;i<160;i++){
  let x=R()*w,y=h*(.43+.28*sin(x/w*7+.4)+(R()-.5)*.42)
  glow(c,x,y,R()*h*.21+3,i%3?p:'#326bff',local?.14:.065)
 }
 for(let i=0;i<w*h*.006;i++){
  let x=R()*w,y=R()*h,col=pick(['#686099','#6467ac','#565292','#ab89fc','#b6d9ff'])
  if(i%36)dot(x,y,col);else star(x,y,1+Math.floor(R()*2),col)
 }
 if(local){
  for(let i=0;i<2;i++)for(let x=0;x<w;){let a=Math.floor(3+R()*10),b=Math.floor(h*(.71+R()*.27+i*.08))
   rect(x,b,a,h,i?'#090924':'#261154');if(i%3===0)line(x+2,b,x+2,b-R()*7,'#29174c')
   for(let j=x+1;j<x+a-1;j+=3)for(let k=b+1;k<h;k+=4)if(R()<.36)rect(j,k,1,2,i?'#ec468d':grape)
   x+=a+1}
 }else{
  for(let i=0;i<18;i++){let x=R()*w,y=R()*h;line(x,y,x-6,y+3,'#454980');star(x-6,y+3,1,'#a2beef')}
  for(const [x,y] of [[.018*w,h*.25],[w*.97,h*.8],[w*.23,h*.03]]){glow(c,x,y,14,'#534fff');star(x,y,3,'#96acff');dot(x,y,'white')}
 }
}
function logo(){
 const {line,poly,star,circle}=pixel($('comet').getContext('2d'))
 ;[rose,'#fa713a',lemon].forEach((v,i)=>line(4+i*2,35-i*7,32,20-i*6,v,4))
 circle(34,20,17,'#393072');circle(34,20,15,'#91a7e4');circle(35,18,13,'#effbff');circle(37,16,10,'#56c5ee')
 poly([33,4,37,15,49,16,40,23,43,34,33,28,23,35,26,23,17,16,29,15],'#ed6138')
 poly([33,4,37,14,47,16,39,21,41,31,33,25,25,31,27,21,19,16,30,14],lemon)
 star(45,7,5,'white');star(14,37,3,mint)
}
function painting(el,type,tint){
 const c=el.getContext('2d'),{rect,dot,line,star,circle,poly}=pixel(c),r=rng(77+type),dark='#130f30',hi='#fff7d0'
 rect(0,0,64,40,dark);glow(c,33,23,33,tint,.47)
 for(let i=0;i<62;i++)dot(r()*64,r()*40,i%3?tint:hi)
 function orb(x,y,n,color){
  circle(x,y,n+1,dark);circle(x,y,n,color);circle(x-1,y-1,n-1,hi);circle(x,y+1,n-2,color);circle(x+1,y+2,Math.max(1,n-4),'#6a2176');star(x-2,y-3,2,'white')
 }
 if(type===0){
  for(const [x,y,n] of [[46,16,8],[18,14,7],[30,28,9]]){line(x,y,x-8,39,tint,3);orb(x,y,n,tint)}
 }else if(type===1){
  for(let t=0;t<90;t++)dot(32+sin(t)*t/3,20+cos(t)*t/5,'#ff7331')
  poly([2,34,19,20,8,19,31,10,26,6,54,8,60,21,30,35,32,30,14,37,20,31],'#ed2446')
  poly([12,30,29,18,21,18,50,8,54,23,23,34,29,28],'#ff8b16')
  circle(44,19,10,lemon);circle(44,19,7,hi);star(43,18,6,'white')
 }else if(type===2){
  for(let i=0;i<3;i++){
   let x=i===0?32:i===1?16:48,y=i===0?4:17
   poly([x,y,x+8,y+8,x,y+17,x-8,y+8],hi);poly([x,y+2,x+6,y+8,x,y+15,x-6,y+8],tint)
   poly([x,y+5,x+4,y+8,x,y+13],'#9645c9')
  }line(21,19,28,15,tint);line(37,15,43,19,tint)
 }else if(type===3){
  poly([13,5,32,9,51,5,49,24,32,38,15,24],dark)
  poly([15,7,32,11,49,7,47,23,32,35,17,23],tint)
  poly([18,10,32,14,46,10,44,22,32,32,20,22],'#3447ab')
  poly([32,14,46,10,44,22,32,32],'#1e2967');star(32,20,9,hi)
 }else if(type===4){
  for(let i=0;i<4;i++){let x=11+i*13;line(x,36,x+22,0,tint,2)}
  poly([31,3,46,3,34,16,48,14,19,38,27,23,15,24],dark)
  poly([33,4,43,4,30,19,44,16,23,34,30,21,19,22],lemon);line(24,19,33,6,hi,2)
 }else if(type===5){
  for(let i=0;i<4;i++){let w=8+i*4;for(let a=0;a<TAU;a+=.02)dot(32+cos(a)*w,20+sin(a)*w*.58-cos(a)*w*.52,i%2?hi:tint)}
  circle(32,20,9,dark);star(34,17,5,tint)
 }else if(type===6){
  line(10,33,27,9,hi,3);line(28,9,41,30,hi,3);line(41,30,54,9,tint,3);orb(28,10,7,tint);orb(43,29,6,tint)
 }else if(type===7){
  for(let i=0;i<6;i++){const a=i*PI/3;line(32,20,32+sin(a)*16,20+cos(a)*16,hi,2);star(32+sin(a)*10,20+cos(a)*10,4,tint)}
  star(32,20,6,hi)
 }else if(type===8){
  poly([15,11,23,12,26,5,32,5,37,11,42,6,49,7,53,16,48,24,32,36,15,23,12,16],rose);star(32,19,9,hi);star(21,14,3,'white')
 }else{
  for(let i=0;i<8;i++){line(32,22,32+cos(i*.785)*20,22+sin(i*.785)*16,tint,2)}
  circle(32,21,12,tint);circle(32,21,10,dark);star(32,21,9,hi);star(32,21,4,lemon)
 }
 star(6,7,2,hi);star(57,33,2,hi)
}
function fit(){
 let mobile=innerWidth/innerHeight<1.12
 const w=mobile?700:1320,h=mobile?1240:820,z=Math.min(innerWidth/w,innerHeight/h)
 document.body.classList.toggle('mobile',mobile)
 $('game').style.transform='translate(-50%,-50%) scale('+z+')'
 $('space').width=Math.ceil(innerWidth/2);$('space').height=Math.ceil(innerHeight/2);cosmos($('space'))
}
fit();logo();window.addEventListener('resize',fit)
