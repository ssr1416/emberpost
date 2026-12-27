let clicks=0, guideTimer=0, touched=[], ringX=0, ringY=0
function tap(id){
 let b=hotspots.find(a=>a.id===id)
 if(!b)throw Error('no button '+id+' at '+scene)
 ringX=b.x+b.w/2;ringY=b.y+b.h/2;guideTimer=8
 let q={clientX:L+ringX*R,clientY:ringY*R}
 press({touches:[q]});lift({changedTouches:[q]});clicks++
}
function render(){draw();if(guideTimer>0){c.save();c.scale(pixel,pixel);c.translate(L,0);c.scale(R,R)
 c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.arc(ringX,ringY,24-guideTimer,0,2*pi);c.stroke()
 oval(ringX,ringY,19-guideTimer,19-guideTimer,'rgba(255,248,212,.36)');c.restore();guideTimer--}}
function operate(){
 if(scene==='sort'){tap('letter0');return}
 if(scene==='event'){tap('opt'+events[s.evt].slice(3).findIndex(e=>can(s,e[1].map(v=>-v))));return}
 if(scene==='choice'){tap('perk0');return}
 if(scene==='play'&&!fast&&!dest&&!s.progress){
  if(s.body<30&&s.berry>=2)tap('eat')
  else tap('main')
 }
}
function step(){
 t+=.05
 if(scene==='play')walk(.05)
}
function first(){
 if(!loaded)return false
 localStorage.clear();meta={best:{},gold:{},mute:true,latest:''}
 draw();tap('start');draw();let eventShown=0
 for(let i=0;i<3600&&scene!=='finish';i++){
  if(i%6===0){draw();if(scene==='event')eventShown++;operate()}
  step()
 }
 if(scene!=='finish'||s.over!=='win')throw Error('No victory '+scene+' '+s.t+' '+goal(s)+' '+s.wood+' '+s.saved)
 return {clicks,eventShown,saved:s.saved,delivered:s.sent,night:s.days-1,score:s.score}
}
function setup(id){
 start(id);back();s.wood=70;s.ore=31;s.berry=22;s.saved=need(s);s.workers=3;s.ink=5;s.logs=20;s.fed=true
 for(let i=1;i<=4;i++){s.p={...s.nodes[i]};build(s,i);if(i===1)build(s,i)}
 s.p={x:-.9,z:2.1};cam={...s.p};s.log=[];until=0;logistics(s,.04)
 for(let i=0;i<108;i++)step()
}
function film(i){
 if(i===0){home();localStorage.clear();meta={best:{},gold:{},mute:true,latest:''};dirty=true;t=0}
 if(i===38){tap('start');dirty=true}
 if(i>=47&&i<204&&i%7===0)operate()
 if(i===204){setup(4);s.t=38.2;cam.z=2.9}
 if(i===233)tap('build')
 if(i===244)tap('shops')
 if(i===266)tap('shop0')
 if(i===284)tap('shop2')
 if(i===300){tap('close');draw();tap('close')}
 if(i===305){
  s.caches.slice(0,4).forEach(a=>a.got=true);s.lastEvent=1;s.wood=30;s.berry=20;s.ore=15
  draw();tap('main')
 }
 if(i===355)tap('letter0')
 if(i===409)tap('reply')
 if(i===447){home();localStorage.clear();meta.latest=''}
 step();render()
 return canvas.toDataURL('image/jpeg',.94).split(',')[1]
}
function icon(){
 canvas.width=canvas.height=600
 c.scale(600/512,600/512)
 rect(0,0,512,512,grad(0,512,['#15406c','#53bfd6','#f6fcfb']))
 for(let i=0;i<18;i++)star(27+i*131%478,24+i*65%395,5+i%9,pale)
 for(let i of [0,1])spr('pine',i?469:64,451,116,i?-1:1)
 oval(260,495,370,99,'#cce9f7')
 spr('kid00',256,521,240,-1)
 envelope(203,393,5.15)
 let data=canvas.toDataURL().split(',')[1];resize();return data
}
globalThis.tour={first,film,icon}
