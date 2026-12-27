const canvas=api.createCanvas(),c=canvas.getContext('2d'),img=api.createImage(),W=390,pi=Math.PI
let L=0,H=800,R=1,top=16,bottom=0,pixel=1,t=0,hotspots=[],dirty=true,loaded=false,loadError=false,hidden=false,active=true,failSave=false
let scene='home',s=null,slotKey='',dest=null,cam={x:0,z:0},moving=false,face=1,away=false,fast=false,toast='',until=0,saved=0,mouse=null,tab=0,selected=0,basePage='home',nextId=0,homeBack='home',rafTime=0,bodyY=0,stepNo=0,overlayNote='',noteUntil=0
const ink='#123c52',deep='#112e43',gold='#ffc15e',pale='#effaff',lightBlue='#c1dfe9',redUI='#f56a4f',mint='#71ddc5'
function resize(){
 let info=api.getWindowInfo?api.getWindowInfo():api.getSystemInfoSync(),w=info.windowWidth||info.screenWidth,h=info.windowHeight||info.screenHeight
 let a=info.safeArea||{},cap={}
 try{cap=api.getMenuButtonBoundingClientRect()||{}}catch(e){}
 pixel=clamp(info.pixelRatio||1,1,2)
 R=Math.min(w/W,(h-(cap.bottom||a.top||0)-(h-(a.bottom||h)))/638);if(!(R>0))R=w/W
 L=(w-W*R)/2;H=h/R;top=Math.max(14,(cap.bottom||a.top||0)/R+7);bottom=clamp((h-(a.bottom||h))/R,0,52)+10
 canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)
 dirty=true
}
const storeKey='post.030.'
function read(k,d){try{let r=api.getStorageSync(storeKey+k);return r?JSON.parse(r):d}catch(e){return d}}
function write(k,v){try{api.setStorageSync(storeKey+k,JSON.stringify(v))}catch(e){failSave=true}}
let meta=read('album',{best:{},gold:{},mute:false,latest:'',skin:0}),tracks={}
function sound(k){
 if(meta.mute||hidden)return
 try{
  let a=tracks[k]
  if(!a){a=tracks[k]=api.createInnerAudioContext();a.src=files[k];a.loop=k==='snow';a.volume=a.loop?.19:.5}
  if(!a.loop&&a.currentTime>0)a.stop();a.play()
 }catch(e){}
}
function silence(){for(let k of Object.keys(tracks))try{tracks[k].pause()}catch(e){}}
function save(){
 if(s&&!s.over&&slotKey){write(slotKey,s);saved=t}
 write('album',meta)
}
function pause(){if(scene==='play'){scene='pause';fast=false}save()}
function hide(){hidden=true;mouse=null;pause();silence()}
function show(){hidden=false;rafTime=0;resize();if(scene!=='home')sound('snow')}
function message(v){toast=v;until=t+1.9;dirty=true}
function hint(v){overlayNote=v;noteUntil=t+2.1;dirty=true}
function go(n,range){dest={x:n.x,z:n.z,r:range==null?(n.k==='fire'?1.62:n.k?1.02:.08):range};fast=false}
function page(p){scene=p;fast=false;mouse=null;overlayNote='';selected=0;dirty=true}
const back=()=>page('play')
function home(){save();s=null;slotKey='';page('home')}
function slot(id){return id<3?'short':id===3?'endless':'trail'}
function ask(id){if(!read(slot(id),null))return start(id);homeBack=scene;nextId=id;page('confirm')}
function start(id,resume=false){
 let key=slot(id)
 s=resume?read(key,null):makeGame(id)
 if(!s||s.id!==id||!s.nodes){s=null;return hint('存档不可用，请新开一局')}
 liftNote=null;prints.length=0;freshUntil=0;readId=-1;slotKey=key;meta.latest=key;dest=null;until=0;moving=false;cam={...s.p};away=false;face=1;tab=0
 page(s.evt>=0?'event':s.pick?'choice':id>=4&&!resume?'brief':'play')
 save();sound('snow')
}
function finish(){
 let win=s.over==='win'
 meta.best[s.id]=Math.max(meta.best[s.id]||0,s.id===3?s.saved:s.score)
 if(win&&s.side)meta.gold[s.id]=1
 write(slotKey,null);meta.latest='';save();page('finish');sound(win?'good':'cold')
}
function walk(dt){
 let dx=0,dz=0
 if(dest){let d=distance(dest,s.p)
  if(d<=dest.r)dest=null
  else{let a=Math.min(1,d/(dt*5.6*(1+.18*s.perks[0])))/d;dx=(dest.x-s.p.x)*a;dz=(dest.z-s.p.z)*a}
 }
 moving=!!(dx||dz)
 if(moving){face=dx<0?-1:1;away=dz<-.45;fast=false}
 if(!(resting(s)||finalWatch(s))||distance(s.p,s.nodes[0])>2.35||!s.wood&&s.heat<35)fast=false
 let sentBefore=s.sent
 for(let j=0;j<(fast?6:1);j++)tick(s,dt,dx,dz)
 if(moving&&(!prints.length||distance(prints[prints.length-1],s.p)>.55)){
  prints.push({x:s.p.x,z:s.p.z,a:Math.atan2(dz*19.5,dx*27),at:t})
  if(prints.length>32)prints.shift()
 }
 if(s.sent!==sentBefore){
  readId=s.receipts[s.receipts.length-1]
  if(!meta.letters)meta.letters=[]
  if(!meta.letters.includes(readId))meta.letters.push(readId)
  freshUntil=t+7;dest=null;save()
 }
 cam.x+=(s.p.x-cam.x)*Math.min(1,dt*9);cam.z+=(s.p.z-cam.z)*Math.min(1,dt*9)
 if(s.over)return finish()
 if(s.pick||s.evt>=0){page(s.pick?'choice':'event');sound('good');save();return}
 if(s.log.length){
  let [m,k]=s.log.pop();s.log=[]
  if(['wood','ore','berry'].includes(k))liftNote={m,at:t}
  else if(m!=='信已送达')message(m)
  sound(s.sent!==sentBefore?'stamp':['rescue','build'].includes(k)?'good':k==='warn'?'cold':'pop')
 }
 if(t-saved>4)save()
}
function zone(x,y,w,h,fn,id){hotspots.push({x,y,w,h,fn,id})}
function hit(x,y){for(let i=hotspots.length-1;i>=0;i--){let a=hotspots[i];if(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)return a}}
function coords(q){return {x:((q.clientX==null?q.pageX:q.clientX)-L)/R,y:(q.clientY==null?q.pageY:q.clientY)/R}}
function press(e){
 if(!loaded||hidden||!e.touches.length||mouse)return
 const q=coords(e.touches[0])
 mouse={...q,hit:hit(q.x,q.y),scene};dirty=true
}
function lift(e){
 let m=mouse;mouse=null
 if(!m||!m.hit||m.scene!==scene||hidden)return
 let q=e.changedTouches&&e.changedTouches.length?coords(e.changedTouches[0]):m
 if(distance2(q,m)>23||['header','footer'].includes(m.hit.id))return
 sound('tap');dirty=true;overlayNote='';m.hit.fn(m.x,m.y)
 if(s&&(scene!=="play"||m.scene!=="play"))save()
}
function distance2(q,m){return Math.hypot(q.x-m.x,q.y-m.y)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function grad(y,b,colors){let g=c.createLinearGradient(0,y,0,b);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function rr(x,y,w,h,r,f,line='',lw=1){
 r=Math.min(w*.5,h*.5,r);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();c.fillStyle=f;c.fill()
 if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
}
function oval(x,y,rx,ry,f){
 c.save();c.translate(x,y);c.scale(rx,ry);c.beginPath();c.arc(0,0,1,0,pi*2);c.fillStyle=f;c.fill();c.restore()
}
function glow(x,y,d,color){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,166,64,0)');rect(x-d,y-d,2*d,2*d,g)}
function poly(a,f,stroke=false,w=2){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(stroke){c.strokeStyle=f;c.lineWidth=w;c.stroke()}else{c.closePath();c.fillStyle=f;c.fill()}}
function text(v,x,y,size=14,color=pale,align='center',bold=true,max=370,outline=0){
 c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px sans-serif';c.textAlign=align;c.textBaseline='middle'
 v=String(v);let n=c.measureText(v).width
 if(n>max)c.font=(bold?'bold ':'')+(size*max/n).toFixed(1)+'px sans-serif'
 if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(v,x,y+1)}
 c.fillText(v,x,y+1)
}
function button(id,label,x,y,w,h,fn,style=0,size=15){
 let down=mouse&&mouse.hit&&mouse.hit.id===id
 let [f,b,l,fg]=[ ['#28556c','#102f43','#48768b',pale],['#ffb33a','#ae5124','#fff4ac','#542d18'],['#257f79','#14485a','#71dbca','#edfff8'],['#234459','#173849','#395b6e','#afc4d1'],['#f5f3dd','#9db8bb','#ffffff',ink] ][style]
 let r=Math.min(h/2,14);rr(x,y+3,w,h,r,b);if(down)y+=2
 rr(x,y,w,h,r,style===1?grad(y,y+h,['#ffdf79','#ffb135']):f,l,1.2)
 text(label,x+w/2,y+h/2,size,fg,'center',true,w-12)
 if(fn)zone(x,y,w,h+3,fn,id)
}
function spr(k,x,y,u,flip=1,shade=true){
 let info=art[k];if(!info)return
 let [i,w]=info,d=w*u
 if(shade)oval(x+u*.18,y+u*.04,d*.265,d*.084,'rgba(38,73,101,.21)')
 c.save();c.translate(x,y);c.scale(flip,1);c.drawImage(img,(i%8)*232,Math.floor(i/8)*232,232,232,-d*.5,-d*.715,d,d);c.restore()
}
function star(x,y,r,col){poly([x,y-r,x+r*.26,y-r*.24,x+r,y,x+r*.26,y+r*.24,x,y+r,x-r*.26,y+r*.24,x-r,y,x-r*.26,y-r*.24],col)}
function envelope(x,y,u){
 c.save();c.translate(x,y);c.scale(u,u)
 rr(-18,-12,36,25,4,'#fff1bf','#95512d',1.4);poly([-17,-10,0,2,17,-10],'#dc9a51',true,2);oval(0,2,4,4,'#ec563a');c.restore()
}
