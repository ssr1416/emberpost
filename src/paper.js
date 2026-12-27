// Postal stationery, drawn at native canvas resolution.
const paperInk='#233f48',carmine='#ad4032',teal='#24665e',paperCream='#fff5dc'
let liftNote=null,readId=-1,replyBack='play',freshUntil=0
const collection=()=>meta.letters||[]
function stationery(x,y,w,h){
 rr(x,y+4,w,h,8,'rgba(3,27,41,.34)')
 rr(x,y,w,h,8,grad(y,y+h,['#fff9e8','#ffefcf']),'#dcbf91')
 for(let j=0;j<w-18;j+=17)poly([x+5+j,y+7,x+9+j,y+2,x+20+j,y+2,x+16+j,y+7],j%2?'#447788':'#d56049')
}
function seal(x,y,r,place,col=carmine){
 c.save();c.translate(x,y);c.rotate(-.19);c.scale(r/32,r/32)
 for(let a of [31,28]){c.beginPath();c.arc(0,0,a,0,2*pi);c.strokeStyle=col;c.lineWidth=a===31?2.2:.9;c.stroke()}
 poly([-20,5,-11,-6,-7,-3,1,-15,8,-5,11,-9,20,5,-20,5],col,true,1.6)
 poly([-4,-8,1,-5,4,-10],col,true,1.5)
 star(-14,-13,3,col);star(13,-15,2,col);text(place,0,14,10,col,'center',true,38);c.restore()
}
function postageArt(id,x,y,r=1){
 c.save();c.translate(x,y);c.scale(r,r)
 let k=postcards[id][6],f=id<8?'#b2d5d3':'#ffce91'
 rect(-23,-25,46,50,'#fffef2')
 for(let i=-18;i<=18;i+=6)for(let j of [-1,1]){
  oval(i,j*25,1.55,1.55,'#d7c79e');oval(j*23,i,1.55,1.55,'#d7c79e')
 }
 rect(-19,-21,38,42,f);poly([-19,6,0,-7,19,6,19,21,-19,21],'#eff6ec')
 spr(k,0,8,43/art[k][1],1,false);text(('0'+(id+1)).slice(-2),0,15,9,ink)
 c.restore()
}
function mailSort(){
 let y=panel('今天先送哪封？',548,back,inventory())
 choices(s).forEach((id,i)=>{
  let z=y+88+i*215,q=postcards[id],a=bundle(s,id),miss=shortfall(s,a),ready=!miss
  stationery(26,z,338,204);postageArt(id,326,z+42)
  text(q[0]+'  /  '+q[1],43,z+31,18,paperInk,'left',true,245)
  text('约 '+Math.round(distance(s.p,address(s,id)))+' 米'+(id%8===5?'     随信附一张图纸':'')+(collection().includes(id)?'    已收录':''),43,z+54,12,teal,'left')
  for(let j=0;j<2;j++){
   text(q[2+j],43,z+82+j*24,15,paperInk,'left',false,300)
   rect(43,z+95+j*24,302,1,'#d6d8c6')
  }
  text(costLine(a),43,z+145,15,paperInk,'left')
  text(miss||'包裹已备齐',43,z+173,13,miss?carmine:teal,'left',true,178)
  const accept=()=>{if(chooseMail(s,id)){back();go(target(s));save();sound('stamp');until=0}}
  button('letter'+i,ready?'送去'+q[0]:'接信备货',230,z+137,119,46,accept,ready?2:0,15)
 })
 text('另一封交给邻站的邮差。',195,y+527,12,lightBlue,'center',false)
}
function openReply(id,from){
 readId=id;replyBack=from;freshUntil=0;page('reply')
}
function readReply(){
 let y=middle()-196,q=postcards[readId]
 hotspots=[];rect(0,0,W,H,'rgba(2,27,44,.7)')
 stationery(21,y,348,391);postageArt(readId,315,y+66,1.48)
 for(let i=0;i<3;i++){let a=[];for(let j=0;j<60;j++)a.push(258+j,y+69+i*6+2*Math.sin(j/6));poly(a,'#546b6d',true,1)}
 text(q[0]+'寄来的信',43,y+45,21,paperInk,'left')
 text('送给翻山来的邮差',44,y+76,14,teal,'left')
 for(let i=0;i<4;i++)rect(43,y+157+i*39,302,1,'#bdd0c9')
 for(let j=0;j<2;j++)text(q[j+4],44,y+139+j*39,17,paperInk,'left',false,302)
 text(q[1],334,y+255,17,paperInk,'right');seal(91,y+252,39,q[0])
 button('close',replyBack==='album'?'放回信册':'收好，继续赶路',59,y+316,272,49,()=>page(replyBack),2,17)
}
function mailAlbum(){
 let have=collection(),y=panel('回信册    '+have.length+' / 16',530,()=>page(s?'book':'home'),have.length?'点亮的邮票可以翻看。灰色邮戳还在等回信。':'送到第一件包裹后，来这里拆回信。')
 stationery(26,y+89,338,416)
 postcards.forEach(([place,name],id)=>{
  let x=73+81*(id%4),z=y+141+99*Math.floor(id/4)
  if(have.includes(id)){
   postageArt(id,x,z,1.18);text(name,x,z+39,13,teal)
   zone(x-37,z-40,74,92,()=>openReply(id,'album'),'read'+id)
  }else{
   seal(x,z,25,place,'#aa9d80');text(name,x,z+39,12,'#776a51','center',false)
  }
 })
}
function timber(x,y){
 for(let [a,b] of [[0,-5],[-5,2],[5,2]]){
  rr(x+a-7,y+b-4,14,8,4,'#aa5c33')
  oval(x+a-3,y+b,4,4,'#f6c579');oval(x+a-3,y+b,1.7,1.8,'#be7946')
 }
}
function dock(m){
 rect(28,m+91,334,.8,'#3e6371')
 ;[['build','建设','home1'],['crew','派工','kid10'],['tech','研究','box'],['map','地图','map'],['book',claimable(s)?'交付':'邮路','letter']].forEach(([id,v,k],j)=>{
  let x=53+71*j,y=m+111
  if(k==='letter')envelope(x,y,.69)
  else if(k==='map'){
   poly([x-13,y-7,x-5,y-10,x+4,y-6,x+13,y-9,x+13,y+7,x+4,y+10,x-5,y+6,x-13,y+9],'#f9dfa8')
   poly([x-5,y-10,x+4,y-6,x+4,y+10,x-5,y+6],'#d1ad7a')
   oval(x+5,y-3,3.4,3.4,carmine)
  }else spr(k,x,y+9,(j===0?44:33)/art[k][1],1,false)
  text(v,x,y+22,13,j===4&&claimable(s)?gold:pale)
  zone(x-34,m+93,68,56,()=>page(id),id)
 })
}
