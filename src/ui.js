let modalY=0
function costLine(a){return a.map((v,i)=>v?['木','铁','莓'][i]+v:'').filter(Boolean).join('  ')}
function deltaLine(a){return a.map((v,i)=>v?['木','铁','莓','图纸','生命','体温','炉火'][i]+(v>0?'+':'')+v:'').filter(Boolean).join('   ')}
function panel(name,h,exit,sub=''){
 hotspots=[];rect(0,0,W,H,'rgba(7,29,48,.62)')
 let y=modalY=Math.round(middle()-h/2)
 rr(13,y+5,364,h,23,'#102d42');rr(13,y,364,h,23,grad(y,y+h,['#214f67','#102f44']),'#6697ab',1.5)
 text(name,32,y+33,21,'#fff5d4','left',true,275)
 if(exit)button('close','×',321,y+12,42,37,exit,0,22)
 if(sub)text(sub,32,y+68,13,lightBlue,'left',false,324)
 return y
}
function row(id,title,desc,y,fn,style=0,k=null,h=62){
 let x=k?90:45
 rr(29,y,332,h,13,style===1?'#226f70':style===2?'#203e51':'#2d5770',style===1?mint:'#47718a')
 if(k)spr(k,60,y+h*.68,Math.min(13,57/art[k][1]))
 text(title,x,y+h*.33,15,style===2?lightBlue:pale,'left',true,330-x)
 text(desc,x,y+h*.69,12.5,style===1?'#ccffdb':gold,'left',false,334-x)
 if(fn){text('›',345,y+h*.5,21,lightBlue);zone(29,y,332,h,fn,id)}
}
function inventory(){return '木材 '+s.wood+'    铁矿 '+s.ore+'    野莓 '+s.berry+'    图纸 '+s.ink}
function hud(){
 let w=weather(s),y=top,b=H-bottom,n=target(s),i=s.nodes.indexOf(n),d=distance(n,s.p),nearFire=distance(s.nodes[0],s.p)<2.3
 let m=b-153,readyToRead=sorting(s)&&s.heat>=25&&s.body>=22
 zone(0,0,W,y+110,()=>{},'header')
 zone(0,m,W,H-m,()=>{},'footer')
 button('pause','Ⅱ',14,y,41,39,()=>{pause();dirty=true},0)
 rr(63,y,313,42,15,deep)
 ;['sled','ore','berry','fire0'].forEach((k,j)=>{
  let x=80+j*77
  if(!j)timber(x,y+21);else spr(k,x,y+27,j===3?9:10,1,false);text([s.wood,s.ore,s.berry,Math.ceil(s.heat)+'%'][j],x+19,y+21,15,j===3?gold:pale,'left',true,42)})
 stationery(15,y+49,360,63)
 text(levels[s.id].name+'   第'+s.days+'天',29,y+70,12,teal,'left')
 text(w.remaining+'秒后'+(w.storm?'天亮':'起风雪'),305,y+70,12,carmine,'right')
 text(reminder(s),29,y+93,16,paperInk,'left',true,282)
 seal(343,y+83,22,readyToRead?'来信':'雪线')
 zone(15,y+49,360,63,()=>readyToRead?page('sort'):go(n),'task')
 if(t<freshUntil&&s.body>=22&&s.heat>=25){
  button('reply',postcards[readId][1]+'收到了包裹     拆回信  ›',48,m-50,294,40,()=>openReply(readId,'play'),4,15)
 }else if(s.id===0&&s.t<8&&!s.logs&&t>=until){
  rr(32,m-48,326,36,14,deep)
  text('鹿遥的电报   “我在东岭，林岚还在渡口。”',195,m-30,14,paperCream)
 }else if(t<until){rr(38,m-42,314,30,15,'rgba(19,56,74,.94)');text(toast,195,m-27,13,'#ffdf9c','center',true,298)}
 rr(11,m,368,152,22,'rgba(13,46,65,.97)','#6992a6')
 for(let j=0;j<2;j++){
  let x=26+j*116,v=j?s.body:s.hp
  text(j?'体温':'生命',x,m+18,12,pale,'left');rr(x+32,m+14,69,8,4,'#092538');rr(x+32,m+14,.69*v,8,4,j?'#6de3f3':'#ff846a')
 }
 text('救援 '+s.saved+(s.id===3?'':' / '+need(s)),356,m+18,13,gold,'right')
 button('eat','吃莓',24,m+36,60,44,()=>eat(s),0,14)
 button('heat',nearFire?'添柴':'回炉',90,m+36,66,44,()=>nearFire?(s.heat>97?message('炉火已经足够旺'):!s.wood?message('没有木材，先去砍树'):feed(s)):go(s.nodes[0]),0,14)
 let label=({wood:'去砍树',ore:'去采矿',berry:'摘野莓',sos:'去接旅人',mail:'去送补给',ruin:'找回邮戳',fire:'返回邮炉'}[n.k]||'前往'+names[n.k]),doIt=()=>go(n)
 if(readyToRead){label='拆开来信';doIt=()=>page('sort')}
 else if(dest&&moving&&Math.hypot(dest.x-n.x,dest.z-n.z)<.1){
  label='停下脚步';doIt=()=>{dest=null}
 }
 else if(nearFire&&(finalWatch(s)||resting(s))&&s.days<=nights(s)&&s.wood>=6){label=fast?'恢复常速':'加速守夜 ×6';doIt=()=>fast=!fast}
 else if(i>0&&i<5&&d<2.35&&cost(s,i)){label=(n.level?'升级':'建造')+names[n.k];doIt=()=>build(s,i)}
 else if(i>=5&&d<1.95){label=({wood:'正在砍柴',berry:'正在摘野莓',ore:'正在采矿'})[n.k];doIt=()=>{dest=null}}
 else if(n===s.nodes[0]&&d<2.2){label='炉边休整';doIt=()=>feed(s)}
 button('main',label,163,m+36,201,44,doIt,1,17)
 dock(m)
}
function routes(){
 let y=panel('选择邮路',547,home,'各模式独立保存，选中已有进度可继续。')
 ;['short','trail','endless'].forEach((k,i)=>{
 let v=read(k,null)
 row('route'+i,['短途救援  ·  3 关','北境远征  ·  12 站',levels[3].name+'  ·  无尽'][i],v?'接着过日子  ·  '+levels[v.id].name+'  第 '+v.days+' 天':['从第一间木屋开始','每站六夜，收集金邮戳','一夜比一夜冷，挑战最高救援数'][i],y+92+i*105,()=>v?start(v.id,true):i===2?ask(3):page(i?'trail':'short'),v?1:0,['home1','home3','fire2'][i],74)
 })
 button('short','短途选关',29,y+411,159,42,()=>page('short'))
 button('trail','远征选站',201,y+411,159,42,()=>page('trail'))
 button('endless','重开「雪还没停」 ·  最高救援 '+(meta.best[3]||0)+' 人',29,y+467,332,43,()=>ask(3))
}
function screens(){
 let y
 switch(scene){
 case 'home':return
 case 'sort':return mailSort()
 case 'reply':return readReply()
 case 'album':return mailAlbum()
 case 'routes':return routes()
 case 'short':
  y=panel('短途救援',381,()=>page('routes'),'先学会生火，再接回旅人。')
  levels.slice(0,3).forEach((a,i)=>row('short'+i,a.name+(meta.best[i]?'   已通关':''),a.desc,y+88+i*91,()=>ask(i),meta.best[i]?1:0,'fire'+i,77));break
 case 'trail':
  y=panel('北境远征',539,()=>page('routes'),'金邮戳  '+Object.keys(meta.gold).length+' / 12    ·    完成支线并通关即可获得')
  routeNames.forEach((a,i)=>{let id=i+4;button('stage'+id,(meta.gold[id]?'★ ':meta.best[id]?'✓ ':'')+a,30+i%2*169,y+92+~~(i/2)*71,161,57,()=>ask(id),meta.gold[id]?1:meta.best[id]?2:0)});break
 case 'confirm':
  y=panel('替换原有进度？',233,()=>page(homeBack),'本模式的旧进度将被覆盖，邮戳和最高分会保留。')
  button('yes','开始 · '+levels[nextId].name,30,y+99,330,48,()=>start(nextId),1)
  button('no','保留原进度',30,y+159,330,45,()=>page(homeBack));break
 case 'help':
  y=panel('值守手册',492,()=>page(basePage),'点击金色行动键，跟着橙色箭头出发。')
  ;[['采集与生火','点树木、铁矿、野莓，走近停下就能采集。','pine'],['接人回家','建好木屋，找到旅人，带到邮炉旁。','kid00'],['修塔与投递','修好塔，选一封信，带齐物资到邮筒旁。','post'],['营地分工','派工让居民运货，建设里可选两座工坊。','wind'],['熬过风暴','随时回炉取暖，吃野莓恢复体温和生命。','fire1']].forEach(([a,b,k],i)=>row('hint',a,b,y+87+i*76,null,0,k,67));break
 case 'brief':
  y=panel(levels[s.id].name,384,null,notes[s.id-4])
  text('接回 '+need(s)+' 人，修好信号塔，寻找 4 处遗址。',32,y+108,14,pale,'left')
  text('守过六夜，送六批补给。每天解锁一批，可补送。',32,y+134,14,pale,'left',false,319)
  row('task','可选委托 · '+requests[s.id-4][0],requests[s.id-4][1],y+172,null,0,null,79)
  text('在「邮路」交付委托，通关后收下金邮戳。',195,y+275,13,gold)
  button('enter','接下这封信',33,y+307,324,51,back,1,17);break
 case 'pause':
  y=panel('暂停值守',431,back,levels[s.id].name+'  ·  第 '+s.days+' 天   /   '+(failSave?'存档写入失败':'本局进度已保存'))
  ;[['resume','接着过日子',back],['music',meta.mute?'开启声音':'关闭声音',music],['help','查看手册',()=>{basePage='pause';page('help')}],['retry','重新开始',()=>ask(s.id)],['home','保存并返回标题',home]].forEach(([id,a,f],i)=>button(id,a,31,y+93+i*63,328,48,f,i?0:1));break
 case 'finish':{
  let won=s.over==='win'
  y=panel(won?s.side?'收到金邮戳！':'邮路通了！':'没熬过这个冬天',411,null,levels[s.id].name+'    接回 '+s.saved+' 人    投递 '+s.sent+' 批    '+(s.id===3?'纪录 '+meta.best[3]+' 人':s.score+' 分'))
  spr(won?'post':'fire0',195,y+181,39)
  text(won?s.side?requests[s.id-4][5]:s.receipts&&s.receipts.length?postcards[s.receipts[s.receipts.length-1]][1]+'的信收在回信册里。':'今晚，邮局的床铺都睡满了。':s.heat<=0?'炉火熄灭了。下次留些木材给司炉员。':'体温过低。用野莓补给，或在路上建前哨。',195,y+221,14,gold,'center',true,321)
  button('again',won?s.id===15?'查看邮戳':s.id===2?'开启北境远征':'下一站':'再试一次',30,y+261,330,51,()=>won?(s.id===15||s.id===2?page('trail'):ask(s.id+1)):start(s.id),1)
  button('home','返回标题',30,y+328,330,46,home);break}
 case 'event':{
  const e=events[s.evt]
  y=panel(e[0],449,null,e[1]);spr(e[2],195,y+159,Math.min(31,106/art[e[2]][1]))
  text(inventory(),195,y+185,13,gold)
  e.slice(3).forEach(([a,d],i)=>row('opt'+i,a,deltaLine(d),y+208+i*74,()=>{if(settle(s,i))back();else hint('物资不足，请换一项')},can(s,d.map(v=>-v))?0:2));break}
 case 'choice':
  y=panel('清晨补给',362,null,'第 '+s.days+' 天    ·    挑一样带上')
  s.pick.forEach((a,i)=>row('perk'+i,perks[a][0],perks[a][1],y+90+i*83,()=>{perk(s,a);back()},0,['sled','kid10','pine','fire1','box'][a],71));break
 default:camp()
 }
}
function camp(){
 let y
 switch(scene){
 case 'build':
  y=panel('营地建设',549,back,inventory())
  s.nodes.slice(0,5).forEach((a,i)=>{
   let v=cost(s,i),ready=v&&can(s,v),near=distance(a,s.p)<2.39
   let f=()=>{if(!v)return hint('已经建成');if(!ready){let k=['wood','ore','berry'].find((k,j)=>s[k]<v[j]);go(nearRes(k));back();return}
    if(near){build(s,i);back()}else{go(a);back();message('走近后再点「建设」确认')}}
   row('site'+i,names[a.k]+'   '+(!v?'已建成':!ready?'去采集':!near?'前往地基':i&& !a.level?'建造':'升级'),(v?costLine(v)+'  ·  ':'')+['扩大供暖','每级安置两人','每趟木材 +3','开通邮路','采莓 +2，自动进食'][i],y+89+i*72,f,ready?1:0,i?'home'+i:'fire0')
  })
  button('shops','专属工坊    '+s.shops.length+' / 2    ›',29,y+462,332,55,()=>page('shops'),1);break
 case 'shops':
  y=panel('专属工坊  '+s.shops.length+'/2',511,()=>page('build'),inventory())
  shops.forEach(([a,k,v,b],i)=>{let has=s.shops.includes(i)
   row('shop'+i,a+'  '+(has?i===1?'点击炼铁':'已运营':costLine(v)),b,y+92+i*83,()=>{
    if(has)return hint(i===1?smelt(s)?'铁矿 +3，木材 −4':'需要 4 木材':'正在运营')
    if(shop(s,i)){sound('good');hint(a+'建成')}else hint(s.shops.length>=2?'本局工坊已满':'库存不足')
   },has?1:0,k,74)})
  text('每局只能建两座，建好后本局不能替换。',195,y+460,14,gold);break
 case 'crew':
  y=panel('居民派工',522,back,'已运回 '+s.trips+' 趟。货物送回后入库，最多 4 人常驻。')
  if(!s.staff.length){spr('kid10',195,y+254,53);text('先建木屋，接回第一位旅人。',195,y+318,16,gold)}
  s.staff.forEach((a,i)=>{
   let z=y+103+i*89
   text(['鹿遥','林岚','小北','周师傅'][i]+'     '+(a.bag?'运回'+names[a.bag.type]:a.walk?'赶路中':'值守中'),32,z,14,gold,'left')
   Object.keys(roles).forEach((k,j)=>button('job'+i+k,roles[k],29+j*67,z+16,62,39,()=>changeJob(s,i,k),a.job===k?2:0,13))
  });text('司炉消耗木材，医护消耗野莓。',195,y+488,13,lightBlue);break
 case 'tech':
  y=panel('图纸研究所',536,back,'库存 '+s.ink+' 张   ·   救援、探索或每两次投递可得图纸')
  research.forEach(([a,b,v,k],i)=>{
   let has=s.tech.includes(i),lock=k>=0&&!s.tech.includes(k)
   row('tech'+i,a+'   '+(has?'已掌握':lock?'先学'+research[k][0]:v+' 张图纸'),b,y+87+i*72,()=>{if(!learn(s,i))hint(has?'已掌握':lock?'请先学前一项':'图纸不足');else sound('good')},has?1:lock?2:0)
  });break
 case 'book':{
  y=panel(levels[s.id].name,467,back,s.parcel==null?inventory():postcards[s.parcel][1]+'的包裹    '+costLine(postage(s)))
  button('album','回信册',236,y+12,77,37,()=>page('album'),2,14)
  let req=requests[s.id-4]
  ;[['救回旅人',s.saved,need(s)],['完成投递',s.sent,letters(s)],['守过寒夜',s.days-1,nights(s)],['回收遗址',found(s),6]].forEach(([a,b,n],i)=>{
   let z=y+108+41*i;text(a,33,z,14,pale,'left');text(b+' / '+(!n?'—':n===Infinity?'∞':n),353,z,15,gold,'right');rr(130,z-4,134,8,4,deep);rr(130,z-4,134*Math.min(1,b/(n||1)),8,4,mint)})
  if(req){row('aid','可选委托 · '+req[0],s.side?req[5]:req[1],y+265,null,0,null,82)
   button('give',s.side?'已交付，通关得金邮戳':'交付物资   ·   回礼 '+perks[req[4]][0],30,y+371,330,51,()=>{if(claim(s)){sound('good');save()}else hint(s.side?'委托已完成':'尚未满足条件')},claimable(s)?1:0)}
  else{spr('post',195,y+370,36);text(levels[s.id].desc,195,y+400,14,gold)}
  break}
 case 'map':atlas();break
 }
}
function nearRes(k){return near(s,k)}
function atlas(){
 let y=panel('探索地图',566,back,selected===5?'前哨需要 7 木材、2 铁矿，已建 '+s.outposts.length+' / 3':selected?'点击探索过的空地搬迁。白色圆圈内可选址。':'点击地图前往，或选择下方建筑进行搬迁。')
 let cx=195,cy=y+227,r=6.55
 rect(cx-25*r,cy-20*r,50*r,40*r,'#152e44')
 for(let i=0;i<500;i++)if(s.seen[i])rect(cx+(i%25*2-25)*r,cy+(~~(i/25)*2-20)*r,2*r-.45,2*r-.45,'#3d6578')
 c.beginPath();c.arc(cx,cy,(10+s.nodes[0].level*2)*r,0,pi*2);c.strokeStyle='#c8dcde';c.lineWidth=1;c.stroke()
 function mark(a,k,col){text(k,cx+r*a.x,cy+r*a.z,13,col)}
 for(let n of s.nodes.slice(5))if(visible(s,n)&&!n.cd)mark(n,n.k==='wood'?'▲':n.k==='ore'?'■':'●',n.k==='wood'?mint:n.k==='ore'?pale:'#f3797a')
 for(let a of s.caches)if(!a.got&&visible(s,a))mark(a,'◆',gold)
 for(let [j,a] of s.nodes.slice(0,5).entries()){oval(cx+r*a.x,cy+r*a.z,10,10,j===selected?'#c87336':deep);mark(a,'炉屋锯塔汤'[j],pale)}
 s.outposts.forEach(a=>mark(a,'火',gold));s.shops.forEach((k,j)=>mark(pads[j],'工',gold))
 let n=target(s);mark(n,'★',gold);oval(cx+s.p.x*r,cy+s.p.z*r,6,6,'#fff');oval(cx+s.p.x*r,cy+s.p.z*r,4,4,redUI)
 zone(cx-25*r,cy-20*r,50*r,40*r,(x,z)=>{
  let a={x:clamp(Math.round((x-cx)/r),-24,24),z:clamp(Math.round((z-cy)/r),-19,19)}
  if(!selected){go(a);back()}else{let v=place(s,selected,a.x,a.z);if(v)hint(v);else{selected=0;dest=null;sound('good');save();hint('已更新营地')}}
 },'maparea')
 text('★ 目标    ◆ 遗址    ▲ 木    ■ 铁    ● 莓    红点为你',195,y+383,12,pale)
 ;['行走','木屋','锯木场','信号塔','暖汤铺','建前哨'].forEach((v,j)=>button('map'+j,v,30+j%3*112,y+410+~~(j/3)*56,105,43,()=>selected=j,j===selected?1:0))
 text('邮炉升级可扩大范围。前哨可建在圈外。',195,y+536,12,lightBlue)
}
function draw(){
 hotspots=[]
 c.save();c.scale(pixel,pixel);rect(0,0,canvas.width/pixel,canvas.height/pixel,deep);c.translate(L,0);c.scale(R,R);c.beginPath();c.rect(0,0,W,H);c.clip();c.lineJoin='round';c.lineCap='round'
 if(!loaded){text(loadError?'素材未加载，请重新打开':'正在点亮山谷…',195,H/2);c.restore();return}
 if(s){sceneWorld();if(scene==='play')hud()}else title()
 if(scene!=='play')screens()
 if(t<noteUntil&&overlayNote||failSave){rr(29,H-bottom-49,332,40,15,'#ad4c2e');text(failSave?'本机无法保存，请检查存储空间':overlayNote,195,H-bottom-29,14,pale,'center',true,318)}
 c.restore()
}
function frame(){
 let now=Date.now(),ms=now-rafTime
 if(!hidden&&(dirty||ms>=31)){
  let dt=rafTime?clamp(ms*.001,0,.07):0;rafTime=now;t+=dt
  if(loaded&&scene==='play')walk(dt)
  if(dirty||scene==='play'||scene==='home'||!loaded||overlayNote&&t<noteUntil+.12)draw()
  dirty=false
 }
 requestAnimationFrame(frame)
}
resize()
api.onTouchStart(press);api.onTouchEnd(lift);api.onTouchCancel(()=>{mouse=null;dirty=true})
api.onShow(show);api.onHide(hide)
if(api.onWindowResize)api.onWindowResize(resize)
img.onload=()=>{loaded=true;dirty=true}
img.onerror=()=>{loadError=true;dirty=true}
img.src=files.art
frame()
