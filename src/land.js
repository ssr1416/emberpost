const prints=[]
const middle=()=>top+(H-top-bottom)*.5
function snow(storm=false){
 for(let j=0;j<(storm?134:48);j++){let x=((j*157+t*(storm?130:7)*(1+j%3)+Math.sin(j*.5+t)*8)%420)-12,y=(j*97+t*(storm?132:18)*(1+(j%5)/5))%(H+10)-5
 if(storm)poly([x,y,x+12,y+8],'rgba(235,252,255,.56)',true,1.3)
 else oval(x,y,1+j%3*.49,1+j%3*.49,'rgba(255,255,255,.76)')}
}
function sky(){
 let y=middle()-25
 rect(0,0,W,H,grad(0,y+40,['#0e3053','#236590','#72ceed','#fff4da']))
 for(let j=0;j<25;j++)star(9+j*83%365,26+(j*57)%(y-60),1.6+j%3,'rgba(233,254,255,'+(.55+.36*Math.sin(t+j))+')')
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
 let x=82*i-48-j*36,b=y+j*30,h=65+Math.sin(i*5+j*68)*43
 poly([x-100,b,x,b-h,x+83,b],['#66a9ca','#377fa6','#296689'][j]);poly([x-52,b-h*.48,x,b-h,x+38,b-h*.55,x+10,b-h*.58,x-8,b-h*.44,x-13,b-h*.63],'#d5f3fa')
 }
 rect(0,y+4,W,H-y,grad(y,H,['#bfdeed','#f6f3e8','#86b7d5','#1d4966']))
 for(let i=0;i<21;i++)spr('pine',i*22-25,y+13+12*Math.sin(i),10+4*(i%3))
 oval(220,y+74,265,85,'#d1e8ef')
 for(let i of [0,1,2]){spr('pine',i*26-6,y+76-i*14,29+i*5);spr('pine',389-i*19,y+79-i*15,34-i*4)}
 spr('home1',81,y+79,41);spr('home3',309,y+26,32)
 spr('lamp',132,y+94,39);glow(131,y+45,36,'rgba(255,193,76,.85)')
 glow(247,y+82,122,'rgba(255,170,70,.85)');spr('fire1',248,y+91,42)
 smoke(248,y-24,1.2)
 spr('fence',321,y+120,36);spr('pine',391,y+146,50)
 spr('box',83,y+142,35);spr('kid00',173,y+154+Math.sin(t*3)*1.5,72,-1);envelope(145,y+106,1.25)
 spr('pine',-14,y+219,60);spr('pine',390,y+251,52)
 rect(0,y+119,W,H-y-119,grad(y+119,y+305,['rgba(26,62,85,0)','rgba(19,54,78,.89)','#143850']))
 snow()
}
function smoke(x,y,r){
 for(let j=0;j<6;j++){let a=(t*.46+j/6)%1;oval(x+30*a*a*r,y-49*a*r,(4+a*8)*r,(4+a*7)*r,'rgba(255,251,244,'+(.52*(1-a))+')')}
}
function title(){
 sky()
 // Keep both lines clear of the host capsule, sound button and sidebar reward.
 let y=top+Math.max(84,Math.min(134,(H-top-bottom)*.133))
 let titleName='大雪封山怎么办'
 for(let [line,dy,size,color] of [[titleName.slice(0,4),0,59,'#fffaf0'],[titleName.slice(4),60,54,'#ffcf62']]){
  text(line,195,y+dy+5,size,'#0b2c44','center',true,304,9)
  text(line,195,y+dy,size,color,'center',true,304,5)
 }
 for(let x of [103,170,226,301]){
  oval(x,y-26,12,3.2,'#fcffff');oval(x-6,y-28,5,2.6,'#fcffff')
 }
 for(let side of [-1,1]){
  for(let j=-1;j<=1;j++){
   let a=[]
   for(let k=0;k<38;k++)a.push(195+side*(98+k),y+61+5*j+Math.sin(k/6)*1.6)
   poly(a,'#d2ebed',true,1.5)
  }
  star(195+side*146,y+61,5,'#fff4cd')
 }
 let d=H-bottom-158,v=meta.latest&&read(meta.latest,null)
 button('start',v?'接着过日子':'先活下来',65,d,260,56,()=>v?start(v.id,true):ask(0),1,22)
 button('routes','选择邮路',65,d+70,126,42,()=>page('routes'),0)
 button('album','回信册  '+collection().length+'/16',199,d+70,126,42,()=>page('album'),0)
 text(v?levels[v.id].name+'   ·   第 '+v.days+' 天':'山路封了，东岭和渡口还有人没回来。',195,d+139,13,'#e3f6ff')
 button('music',meta.mute?'静音':'声音',16,top,57,34,music,0,13)
}
function music(){meta.mute=!meta.mute;if(meta.mute)silence();else sound('snow');write('album',meta)}
function sceneWorld(){
 let y0=middle()+2,u=27,uz=19.5,px=x=>195+(x-cam.x)*u,py=z=>y0+(z-cam.z)*uz
 let w=weather(s),p=s.p,fx=px(0),fy=py(0),n=target(s),tx=px(n.x),ty=py(n.z),objs=[],tag=[]
 rect(0,0,W,H,grad(0,H,['#80afcc','#d6edf3','#b4d5e6']))
 zone(0,0,W,H,(x,y)=>go({x:clamp((x-195)/u+cam.x,-24,24),z:clamp((y-y0)/uz+cam.z,-19,19)}),'land')
 for(let i=0;i<390;i++){
  let x=px(Math.sin(i*421)*27),y=py(Math.cos(i*37)*23)
  if(x<-40||x>430||y<0||y>H)continue
  if(i%4===0)oval(x,y,11+i%26,5+i%8,'rgba(248,255,255,.26)')
  else{oval(x,y,3,1.6,'#94b7c7');oval(x+2,y-1,2,1,'#fff')}
 }
 // Frost at the edge of the explored area.
 for(let j=0;j<500;j++){
  if(s.seen[j])continue
  let x=px((j%25)*2-24),y=py(~~(j/25)*2-19)
  if(x<-58||x>W+58||y<-42||y>H+42)continue
  oval(x+9*Math.sin(j*7.6),y+11*Math.cos(j*4.2),59,41,'rgba(67,133,167,.046)')
  if(j%3===0)oval(x+10,y-2,46,22,'rgba(249,253,255,.13)')
 }
 for(let j=1;j<=4;j++){
  let h=s.nodes[j]
  for(let e=0;e<15;e++)oval(px(h.x*e/15+Math.cos(e)*.14),py(h.z*e/15),13,7,'rgba(145,176,192,.44)')
 }
 if(s.heat>0){let r=radius(s)
 oval(fx,fy,r*u,r*uz,'rgba(255,229,180,.6)');oval(fx,fy,r*u-2,r*uz-2,'rgba(255,241,217,.56)');glow(fx,fy,r*u,'rgba(255,165,55,.87)')}
 for(let [index,a] of prints.entries()){
  let strength=clamp(1-(t-a.at)/(w.storm?2.8:11),0,1)
  if(!strength)continue
  c.save();c.translate(px(a.x),py(a.z));c.rotate(a.a)
  let off=index%2?3:-3
  oval(0,off+1,4.2,2.5,'rgba(255,255,248,'+.7*strength+')')
  oval(0,off,4,2.1,'rgba(48,91,119,'+.52*strength+')')
  c.restore()
 }
 function obj(k,h,size,fn,lab,order=0,flip=1,off=0){
  let x=px(h.x),y=py(h.z);if(x<-100||x>490||y<-30||y>H+175)return
  objs.push({k,x,y,size,h,fn,order,flip,off});if(lab)tag.push([lab,x,y-size*(k==='site'?1.75:k==='home3'?4.9:2.8),fn])
 }
 for(let i=0;i<80;i++){let j=(i%20)*2.7-25,k=~~(i/20)
  obj('pine',k<2?{x:j,z:k?21.5:-20.9}:{x:k===2?25.3:-25.6,z:j},31+i%7*2)}
 for(let h of s.nodes.slice(5)){
  if(!visible(s,h))continue
  if(h.cd){oval(px(h.x),py(h.z),6,4,h.k==='wood'?'#ad7a51':'#92b2bf');continue}
  obj(h.k==='wood'?'pine':h.k,h,25,()=>go(h))
 }
 for(let j=0;j<5;j++){let h=s.nodes[j],k=!j?'fire'+h.level:h.level?j===1&&h.level===2?'loft':'home'+j:'site'
  obj(k,h,27,()=>go(h),j&&(!h.level&&h===n||distance(h,p)<2.25)?names[h.k]:'')}
 pads.forEach((a,i)=>{let b=s.shops[i];if(b!=null)obj(shops[b][1],a,26,()=>page('shops'));else if(s.saved>0){oval(px(a.x),py(a.z),24,14,'#86adbd');text('+',px(a.x),py(a.z)-1,24);zone(px(a.x)-22,py(a.z)-19,44,38,()=>page('shops'),'add')}})
 for(let a of s.outposts){oval(px(a.x),py(a.z),97,70,'rgba(255,209,104,.35)');obj('fire0',a,16)}
 for(let a of s.caches)if(!a.got&&visible(s,a))obj('box',a,27,()=>go(a),a===n?'':a.label)
 for(let v of [-1,1]){obj('lamp',{x:v*2.54,z:-1.12},23);obj('fence',{x:v*4,z:4.8},24)}
 let to=loc(s)
 if(s.withMe){
  let q=prints[prints.length-3]
  obj('kid'+(1+s.saved%4)+(moving?1+~~(t*7)%2:0),q&&distance(q,p)<2&&distance(q,p)>.64?q:{x:p.x-face*1.19,z:p.z+.68},21,null,'',0,face)
 }
 else if(delivery(s)&&!sorting(s)||s.saved<need(s))obj(delivery(s)?'post':'kid'+(1+s.saved%4)+'0',to,27,()=>go(to))
 s.staff.forEach((a,i)=>{
 let f=Math.sin(a.angle||0)<0?-1:1
 if(a.bag)obj('sled',{x:a.x-f*.94,z:a.z+.35},16)
 obj('kid'+(i+1)+(a.walk?(Math.cos(a.angle)<-.5?3:1)+~~(t*7)%2:0),a,20,null,'',1,f)})
 if(dest){let x=px(dest.x),y=py(dest.z);for(let j=0;j<11;j++){let r=(j+t*3)%11/11;oval(px(p.x)*(1-r)+x*r,py(p.z)*(1-r)+y*r,2.7,2,'#5488ab')}}
 if(distance(p,n)>1.96){oval(tx,ty,33,21,'#e68436');oval(tx,ty,30,18,'#ffdf91')}
 oval(px(p.x),py(p.z),20,12,'#fff');oval(px(p.x),py(p.z),17,10,'#92afbb')
 obj('kid0'+(moving?(away?3:1)+~~(t*9)%2:0),p,27,null,'',2,face,moving?Math.sin(t*23)*2:0)
 objs.sort((a,b)=>a.y-b.y||a.order-b.order)
 for(let a of objs){
  if(a.h===p)continue
  let cover=a.h!==p&&a.y>py(p.z)&&a.y-py(p.z)<80&&Math.abs(a.x-px(p.x))<35
  if(cover)c.globalAlpha=.67
  spr(a.k,a.x,a.y+a.off,a.size,a.flip);c.globalAlpha=1
  if(a.fn)zone(a.x-25,a.y-(a.k==='pine'?72:47),50,a.k==='pine'?84:59,a.fn,a.k)
 }
 if(s.heat)smoke(fx,fy-62-8*s.nodes[0].level,.69)
 if(w.phase>w.start-.13){
   let strength=clamp((w.phase-w.start+.13)*8,0,1)
   rect(0,0,W,H,'rgba(19,48,99,'+.49*strength+')')
   if(s.heat>0)glow(fx,fy,133,'rgba(255,141,56,.49)')
   for(let a of objs)if(['home1','home2','home4','loft','forge','relay'].includes(a.k))glow(a.x,a.y-10,38,'rgba(255,161,51,.5)')
  }
 for(let a of objs)if(a.k==='lamp'||a.k.startsWith('fire'))glow(a.x,a.y-a.size*(a.k==='lamp'?1.16:.8),a.k==='lamp'?22:35,'rgba(255,166,56,.56)')
 let hero=objs.find(a=>a.h===p)
 if(hero)spr(hero.k,hero.x,hero.y+hero.off,hero.size,hero.flip,false)
 snow(w.storm)
 for(let [v,x,y,f] of tag)if(y>top+110&&y<H-bottom-173&&Math.abs(x-px(p.x))+Math.abs(y-py(p.z)+29)>54){
  rr(x-34,y-11,68,22,9,'#234a60');text(v,x,y,11);zone(x-36,y-15,72,30,f,'tag')}
 if(distance(p,n)>1.93&&(!sorting(s)||s.body<22||s.heat<25)){
  let x=clamp(tx,32,358),y=clamp(ty-(n.k==='wood'?90:61),top+133,H-bottom-173)+Math.sin(t*5)*3
  oval(x,y,15,15,'#fff4ce');oval(x,y,13,13,'#eb732a')
  c.save();c.translate(x,y);if(Math.hypot(x-tx,y-ty)>94)c.rotate(Math.atan2(ty-y,tx-x)-pi/2)
  poly([-7,-3,0,4,7,-3],'white',true,3);c.restore()
  zone(x-19,y-19,38,38,()=>go(n),'tip')
 }
 if(liftNote&&t-liftNote.at<1.1){
  let e=(t-liftNote.at)/1.1,x=px(p.x),y=py(p.z)-73-e*21
  c.globalAlpha=Math.min(1,4*(1-e));rr(x-40,y-12,80,24,12,deep)
  text(liftNote.m,x,y,13,gold);c.globalAlpha=1
 }
 if(s.progress>0){rr(px(p.x)-27,py(p.z)-65,54,8,4,deep);rr(px(p.x)-25,py(p.z)-63,50*s.progress,4,2,gold)}
}
