const levels=[
 {name:'第一场雪',desc:'跟着路标找回两位旅人。',need:2,day:100,drain:.62,seed:21,dist:1},
 {name:'风切峡湾',desc:'长路与短昼，带三位旅人回家。',need:3,day:85,drain:.79,seed:78,dist:1.18},
 {name:'白昼尽头',desc:'寒潮来得更早，救出四位旅人。',need:4,day:75,drain:.91,seed:92,dist:1.34},
 {name:'雪还没停',desc:'无尽模式。救更多人，守更久。',need:Infinity,day:85,drain:.8,seed:333,dist:1.15}
]
const routeNames=['灯塔湾','旧林场','松鸦坡','断桥溪','灰鲸港','流冰滩','白桦林','北斗峰','星落谷','极夜岬','风琴岛','最后一盏灯']
const notes=['第一封信写着：码头的灯灭了，还有船没回来。','林场账本最后一页，夹着几片没变色的松针。','孩子们在松树上挂了红布条，怕你找不到路。','桥塌了。对岸的人用煤油灯打出平安的信号。','港口第一次收到内陆寄来的苹果。','潮水把药箱冲回岸边。里面还干着。','桦树皮上的名字，一笔一画都描得很重。','天线又响了，有人隔着山哼歌。','新来的邮差说，她小时候也在这里等过信。','极夜里，大家把门前的灯一盏接一盏点亮。','海风吹过废弃的管道，像很远的汽笛。','整条雪线都回了信。最后一封，写的是你的名字。']
routeNames.forEach((name,i)=>levels.push({name,desc:notes[i],need:3+Math.floor(i/4),day:100,drain:.79+i*.047,seed:821+i*941,dist:1.05+i*.024}))
const nights=s=>s.id===3?Infinity:s.id<3?s.id+1:6
const roles={wood:'伐木工',ore:'矿工',berry:'采集员',keeper:'司炉员',medic:'医护员'}
const research=[
 ['长柄斧','每次伐木多 2 木材',1,-1],['双层货架','采集队每趟多运 2 份',2,0],
 ['保温炉衬','炉火消耗降低 24%',1,-1],['暖气管道','建筑周围 3 米可取暖',2,2],
 ['测绘仪','探索半径扩大 4 米',1,-1],['雪橇','护送不再减速，工人提速 35%',2,4]
]
const ruins=['废矿车','旧邮袋','林场遗箱','补给雪橇','勘探帐篷','电报箱']
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const names={wood:'木材',berry:'野莓',ore:'铁矿',fire:'邮炉',house:'木屋',mill:'锯木场',tower:'信号塔',cook:'暖汤铺',ruin:'遗留物资',sos:'求救信号',mail:'山间邮筒'}
const stops=[[13,-8],[-14,9],[-12,-11],[14,10],[2,-14],[-16,0],[1,14],[16,-1]]
const mail=['鹿遥把斧子扛走了。她去砍柴。','林岚要了把镐，说去看看矿坑。','小北拎起篮子，去南坡摘野莓。','周师傅接过火钳。今晚他守炉。']
const perks=[['雪地靴','移动速度提高 18%'],['夹棉外套','外出失温减慢 26%'],['林场手套','每次伐木多得 2 份'],['铜制风箱','炉火消耗降低 18%'],['救援补给','立即获得 10 木材、5 铁矿、6 野莓']]
function makeGame(id=0){
 let L=levels[id],seed=L.seed,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let nodes=[],add=(k,x,z)=>nodes.push({k,x,z,level:0,cd:0})
 add('fire',0,0);add('house',-5,-3);add('mill',5,-3.5);add('tower',.5,-6);add('cook',6,3.4)
 for(let [k,x,z] of [['wood',-3.7,2.1],['wood',-6.7,2.9],['wood',7.5,-.6],['berry',3,2.7],['ore',-3,-6],['ore',-8,.1],['berry',-7,-5],['wood',-1,6.3],['wood',3.6,-7]])add(k,x,z)
 for(let i=0;i<172;i++){
  let x=rand()*48-24,z=rand()*38-19,q={x,z}
  if(pads.some(a=>distance(a,q)<2.68)||Math.hypot(x,z)<6.7||nodes.some(n=>distance(q,n)<2.55)||stops.some(([a,b])=>Math.hypot(x-a*L.dist,z-b*L.dist)<2.4))continue
  add(['wood','wood','ore','wood','berry'][i%5],x,z)
 }
 let caches=[]
 for(let j=0;j<6;j++){
  let opts=[]
  for(let r=0;r<35;r++){
   let ang=(j+.1+rand()*.8)*Math.PI/3
   let q={x:Math.cos(ang)*(14+rand()*8),z:Math.sin(ang)*(12+rand()*6),k:'ruin',label:ruins[j],got:false}
   q.space=Math.min(...nodes.map(n=>distance(n,q)),...stops.map(([x,z])=>Math.hypot(x*L.dist-q.x,z*L.dist)))
   opts.push(q)
  }
  caches.push(opts.sort((a,b)=>b.space-a.space)[0])
 }
 let state={id,parcel:null,receipts:[],shops:[],grow:0,trade:0,evt:-1,lastEvent:-1,deck:[],side:false,nodes,caches,seen:Array(25*20).fill(0),survey:'',staff:[],tech:[],ink:0,trips:0,drop:0,freight:[0,0,0],outposts:[],t:0,sent:0,wood:2,berry:1,ore:0,heat:82,body:100,hp:100,saved:0,withMe:false,p:{x:-1.6,z:1.45},perks:[0,0,0,0,0],days:1,pick:null,over:'',cut:-1,progress:0,workers:0,work:0,meal:0,log:[],score:0,job:'wood',fed:false,logs:0}
 reveal(state);return state
}
function letters(s){return s.id===3?0:s.id<3?2+s.id:6}
function delivery(s){return (s.id<4||s.sent<s.days&&found(s)>=Math.min(s.sent+1,4))&&s.saved>=need(s)&&s.nodes[3].level&&s.sent<letters(s)}
function finalWatch(s){return s.nodes[3].level&&s.saved>=need(s)&&s.sent>=letters(s)}
function baseCost(s){
 if(s.id<4)return [5+2*s.id,2+s.id,3+s.id].map(q=>s.shops.includes(3)?q-1:q)
 let tier=Math.floor((s.id-4)/4),j=(s.sent+s.id)%3
 return [7+tier*2+(j===0?6:0),3+tier+(j===1?4:0),4+tier+(j===2?4:0)].map(q=>s.shops.includes(3)?q-1:q)
}
function loc(s){if(s.parcel!=null&&delivery(s))return address(s,s.parcel);if(s.id>=4&&s.saved>=need(s)&&s.nodes[3].level||delivery(s)){
 let [x,z]=stops[(s.sent*3+2+s.id)%8],f=levels[s.id].dist;return {x:x*f,z:z*f,k:'mail'}
}let [x,z]=stops[(s.saved+(s.id>=4?s.id:0))%stops.length],f=levels[s.id].dist;return {x:x*f,z:z*f,k:'sos'}}
// Each express request is optional. Its reward only affects this stop.
const requests=[
 ['雾里的灯塔','把邮炉升至 2 级，送 5 铁矿给守塔人。',[0,5,0],s=>s.nodes[0].level>=1,3,'雾散了一点，第一条船进港了。'],
 ['林场的清单','建锯木场，捐出 20 木材修补木栈道。',[20,0,0],s=>s.nodes[2].level,2,'他们在新栈道上刻下了你的名字。'],
 ['孩子的红围巾','让医护员值班，留 8 份野莓给孩子们。',[0,0,8],s=>s.staff.some(a=>a.job==='medic'&&!a.bag),1,'门前多了一排小脚印。围巾挂在门把手上。'],
 ['溪岸驿站','在距邮炉至少 10 米处建前哨，再交 8 木材。',[8,0,0],s=>s.outposts.some(a=>Math.hypot(a.x,a.z)>=10),0,'断桥的两岸，今晚都有了火光。'],
 ['码头晚餐','开暖汤铺，给水手们留 12 野莓。',[0,0,12],s=>s.nodes[4].level,1,'水手们一边喝汤一边讲起海上的星星。'],
 ['冰下药箱','找齐六处遗址，再交 5 铁矿修好药箱。',[0,5,0],s=>found(s)===6,0,'药箱里还有一封没来得及投递的家书。'],
 ['白桦木料','让居民累计运回 36 木材，再捐 16 木材。',[16,0,0],s=>s.freight[0]>=36,3,'新校舍终于有了屋顶。'],
 ['峰顶中继','建好信号塔并研究测绘仪，交 10 铁矿。',[0,10,0],s=>s.nodes[3].level&&s.tech.includes(4),0,'断了三年的电台又能收到山谷的天气预报了。'],
 ['星落急件','研究雪橇，备好 10 木材、6 野莓。',[10,0,6],s=>s.tech.includes(5),2,'急件在天亮前送到了，信封上还沾着雪。'],
 ['极夜守灯人','给营地派司炉员，邮炉升至 3 级，交 12 木材。',[12,0,0],s=>s.staff.some(a=>a.job==='keeper'&&!a.bag)&&s.nodes[0].level>=2,3,'这一夜，灯芯一次也没灭。'],
 ['风琴的簧片','累计运回 30 铁矿，交 12 铁矿修风琴。',[0,12,0],s=>s.freight[1]>=30,1,'熟悉的曲子响了起来，门外的人跟着唱了起来。'],
 ['北境接力','点亮三座前哨，交 12 木材、8 铁矿、8 野莓。',[12,8,8],s=>s.outposts.length===3,4,'沿着三盏灯，一支新邮队从山口走了出来。']
]
function claimable(s){
 const q=requests[s.id-4]
 return !!(q&&!s.side&&q[3](s)&&can(s,q[2]))
}
function claim(s){
 if(!claimable(s))return false
 const [,,[w,o,b],,bonus]=requests[s.id-4]
 s.wood-=w;s.ore-=o;s.berry-=b;s.side=true;s.ink++
 s.perks[bonus]++
 if(bonus===4){s.wood+=10;s.ore+=5;s.berry+=6}
 return true
}
function weather(s){
 let day=levels[s.id].day,r=s.t%day
 let start=s.id<4?.68:[.76,.67,.6,.73,.55,.63][(s.days+s.id-5)%6]
 return {storm:r>=day*start,remaining:Math.ceil((r<day*start?day*start:day)-r),phase:r/day,start}
}
function radius(s){return 3.5+s.nodes[0].level*1.04}
function can(s,c){return s.wood>=c[0]&&s.ore>=c[1]&&s.berry>=c[2]}
function cost(s,i){
 let n=s.nodes[i],l=n.level
 if(i===0)return l<3?[6+l*4,2+l*2,0]:null
 if(i===1)return l<2?[6+4*l,2*l,0]:null
 if(i===2)return !l?[8,3,0]:null
 if(i===3)return !l?[12,7,3]:null
 if(i===4)return !l?[5,1,4]:null
}
function need(s){return levels[s.id].need}
function target(s){
 let a=s.nodes
 if(s.withMe||s.body<22||s.heat<25&&s.wood&&distance(s.p,a[0])>2.29)return a[0]
 if(s.heat<25&&!s.wood)return near(s,'wood')
 if(finalWatch(s)){
  if(s.days<=nights(s)&&s.wood<6)return near(s,'wood')
  return a[0]
 }
 if(searching(s))return nextCache(s)
 if(resting(s))return s.wood<6?near(s,'wood'):a[0]
 if(sorting(s))return a[0]
 if(delivery(s)){
  let c=postage(s)
  for(let [j,k] of ['wood','ore','berry'].entries())if(s[k]<c[j])return near(s,k)
  return loc(s)
 }
 if(!s.fed&&s.logs)return a[0]
 if(!s.logs)return near(s,'wood')
 let i=!a[1].level||s.saved>=2&&a[1].level===1&&s.saved<need(s)?1:s.saved<need(s)?-1:3
 if(i===-1)return loc(s)
 let c=cost(s,i);if(!c)return a[i]
 for(let [j,k] of ['wood','ore','berry'].entries())if(s[k]<c[j])return near(s,k)
 return a[i]
}
function near(s,k){return s.nodes.filter(n=>n.k===k&&!n.cd).sort((a,b)=>distance(a,s.p)-distance(b,s.p))[0]||s.nodes[0]}
function goal(s){
 if(s.withMe)return '带旅人回邮炉旁'
 if(s.body<22)return '回到炉边取暖'
 if(s.heat<25)return '炉火告急，带木材回炉边'
 if(finalWatch(s))return s.days>nights(s)?'回到邮炉旁交班':s.wood<6?'备足 6 木材，守过寒夜':'货送完了，回炉边守夜'
 if(searching(s))return '去旧物资箱找邮戳  '+found(s)+'/4'
 if(resting(s))return s.wood<6?'备 6 木材，等待下批邮件':'今天的信送完了，回炉边歇脚'
 if(delivery(s))return '送补给 '+s.sent+'/'+letters(s)+'　木'+postage(s)[0]+' 铁'+postage(s)[1]+' 莓'+postage(s)[2]
 if(!s.logs)return '靠近松树，停下自动采木'
 if(!s.fed)return '带木材回炉边，自动添柴'
 if(!s.nodes[1].level)return '建木屋，安置旅人'
 if(s.saved>=2&&s.nodes[1].level===1&&s.saved<need(s))return '升级木屋，增加床位'
 if(s.saved<need(s))return '跟随橙色路标，寻找旅人'
 return '修好信号塔，接通邮路'
}
function notify(s,m,tone='ok'){s.log.push([m,tone]);if(s.log.length>6)s.log.shift()}
function checkWin(s){if(finalWatch(s)&&s.days>nights(s)&&distance(s.p,s.nodes[0])<2.35&&s.heat>0){s.over='win';s.score=Math.max(1,Math.floor(1000+(s.side?500:0)+s.hp*5+s.heat*3-s.t*1.5))}}
function build(s,i){
 if(s.over||s.pick||i<0||i>4)return
 let c=cost(s,i),n=s.nodes[i]
 if(!c)return
 if(distance(s.p,n)>2.4)return notify(s,'先走到'+names[n.k]+'旁','warn')
 if(!can(s,c))return notify(s,shortfall(s,c),'warn')
 s.wood-=c[0];s.ore-=c[1];s.berry-=c[2];n.level++
 if(i===0)s.heat=100
 if(i===1)s.workers=Math.min(s.saved,n.level*2)
 notify(s,names[n.k]+(i===0||n.level>1?'已升级':'已建成'),'build');checkWin(s)
}
function feed(s,auto=false){
 if(distance(s.p,s.nodes[0])>2.35)return
 if(!s.wood||s.heat>97)return
 let qty=auto?1:Math.min(s.wood,Math.ceil((100-s.heat)/24))
 s.wood-=qty;s.heat=Math.min(100,s.heat+24*qty);s.fed=true
 notify(s,'添柴  −'+qty+' 木材','fire')
}
function eat(s){
 if(s.berry<2)return notify(s,'需要 2 份野莓','warn')
 if(s.body>=99&&s.hp>=99)return notify(s,'现在很暖和','ok')
 s.berry-=2;s.body=Math.min(100,s.body+32);s.hp=Math.min(100,s.hp+18);notify(s,'野莓补充了体力','food')
}
function perk(s,i){if(!s.pick||!s.pick.includes(i))return;s.perks[i]++;if(i===4){s.wood+=10;s.ore+=5;s.berry+=6}s.pick=null;notify(s,perks[i][0],'build')}
function tick(s,dt,dx=0,dz=0){
 if(s.pick||s.over||s.evt>=0)return
 let L=levels[s.id],w=weather(s),storm=w.storm,d=Math.hypot(dx,dz),f=s.nodes[0],p=s.p
 checkWin(s);if(s.over)return
 s.t+=dt
 if(Math.floor(s.t/L.day)+1>s.days){
  let j=(s.days++*3+s.id)%5;s.pick=[j,(j+1)%5,(j+2)%5];return
 }
 if(!storm&&weather(s).storm)notify(s,'暴风雪来了，留意体温！','warn')
 if(d>0){
  let v=dt*5.6*(1+.18*s.perks[0])*(s.withMe&&!s.tech.includes(5)?.83:1)*(storm?.85:1)/Math.max(1,d)
  p.x=clamp(p.x+v*dx,-24,24);p.z=clamp(p.z+v*dz,-19.5,19.5)
 }
 reveal(s);logistics(s,dt);economy(s,dt)
 let dist=distance(p,f)
 s.heat=Math.max(0,s.heat-dt*L.drain*(storm?(s.shops.includes(2)?1.3:2.15):1)*(s.tech.includes(2)?.76:1)*.82**s.perks[3]*(s.id===3?1+(s.days-1)*.15:1))
 if(dist<2.3&&(s.heat<=65||!s.fed&&s.logs>0))feed(s,true)
 let warm=(dist<=radius(s)||s.tech.includes(3)&&s.nodes.slice(1,5).some(n=>n.level&&distance(n,p)<3)||s.outposts.some(n=>distance(n,p)<3.6))&&s.heat>0
 s.body=clamp(s.body+dt*(warm?21:-(storm?7:2.45)*.74**s.perks[1]*(s.nodes[3].level?.75:1)),0,100)
 s.hp=clamp(s.hp+dt*((s.heat<=0?-4:0)+(s.body<=0?-7:warm?2:0)),0,100)
 if(s.hp===0){s.over='lost';return}
 if(s.parcel!=null&&delivery(s)&&distance(p,loc(s))<1.95&&can(s,postage(s))){
  let [a,b,c]=postage(s);s.wood-=a;s.ore-=b;s.berry-=c;s.sent++;if(s.sent%2===0)s.ink++
  if(!s.receipts)s.receipts=[];s.receipts.push(s.parcel);if(s.parcel%8===5)s.ink++;s.parcel=null;notify(s,'信已送达','rescue')
 }
 if(s.withMe&&dist<2.35){
  s.saved++;s.withMe=false;if(s.saved<=4)s.ink++;s.workers=Math.min(s.saved,2*s.nodes[1].level)
  notify(s,s.saved<=4?mail[s.saved-1]:'又接回一人，屋里还挤得下。','rescue');checkWin(s)
 }else if(!s.withMe&&s.saved<need(s)&&distance(p,loc(s))<1.85&&s.nodes[1].level&&(s.saved<2||s.nodes[1].level===2)){
  s.withMe=true;notify(s,['“我的斧子还在。带路吧。”','“慢点儿，我鞋里全是雪。”','“等一下，篮子差点忘了。”','“炉子还烧着吗？”'][s.saved]||'“能跟上，走吧。”','rescue')
 }
 
 
 if(s.nodes[4].level&&s.berry>=2&&(s.body<40||s.hp<65))eat(s)
 let best=1.95,j=-1
 for(let i=5;i<s.nodes.length;i++){
  let n=s.nodes[i];n.cd=Math.max(0,n.cd-dt);if(n.cd)continue
  let r=distance(n,p);if(r<best){j=i;best=r}
 }
 if(j!==s.cut||d>.1)s.progress=0
 s.cut=j
 if(j!==-1&&d<=.1){
  let n=s.nodes[j],k=n.k
  s.progress+=dt/(k==='berry'?.55:k==='ore'?1.25:1)
  if(s.progress>=1){
   let q=k==='wood'?5+2*s.perks[2]+(s.tech.includes(0)?2:0):k==='ore'?4:5
   s[k]+=q;n.cd=k==='wood'?33:42;s.progress=0
   if(k==='wood')s.logs+=q
   notify(s,'+'+q+' '+names[k],k)
  }
 }
}
function found(s){return s.caches.filter(a=>a.got).length}
function resting(s){return s.id>=4&&s.sent>=s.days&&s.sent<6}
function searching(s){return s.id>=4&&!resting(s)&&s.saved>=need(s)&&s.nodes[3].level&&found(s)<Math.min(s.sent+1,4)}
function nextCache(s){return s.caches.filter(a=>!a.got).sort((a,b)=>distance(a,s.p)-distance(b,s.p))[0]}
function visible(s,p){return !!s.seen[clamp(Math.floor((p.z+20)/2),0,19)*25+clamp(Math.floor((p.x+25)/2),0,24)]}
function reveal(s){
 let r=7+(s.tech.includes(4)?4:0)+(s.nodes[3].level?2:0),hash=[Math.round(s.p.x),Math.round(s.p.z),r].join(',')
 if(hash===s.survey)return
 s.survey=hash
 for(let j=0;j<500;j++){
  let x=(j%25)*2-24,z=Math.floor(j/25)*2-19
  if(Math.hypot(x,z)<9||Math.hypot(x-s.p.x,z-s.p.z)<=r)s.seen[j]=1
 }
}
function learn(s,i){
 let t=research[i];if(!t||s.tech.includes(i)||s.ink<t[2]||t[3]!==-1&&!s.tech.includes(t[3]))return false
 s.ink-=t[2];s.tech.push(i);reveal(s);notify(s,'研究完成 · '+t[0],'build');return true
}
function place(s,i,x,z,apply=true){
 x=Math.round(x);z=Math.round(z)
 if(![1,2,3,4,5].includes(i)||!Number.isFinite(x+z))return '选址无效'
 let p={x,z}
 if(Math.abs(x)>23||Math.abs(z)>18||!visible(s,p))return '请先探索此处'
 if(i!==5&&Math.hypot(x,z)>10+2*s.nodes[0].level)return '超出营地范围，升级邮炉可扩建'
 if(i===5&&(s.outposts.length>=3||!can(s,[7,2,0])))return '前哨上限 3 座，每座需要 7 木材和 2 铁矿'
 if(pads.some(a=>distance(p,a)<3)||s.nodes.some((n,j)=>j!==i||i===5?distance(n,p)<(j<5?3.45:1.86):false)||s.caches.some(n=>distance(n,p)<2)||s.outposts.some(n=>distance(n,p)<3.2))return '与建筑、遗址或资源过近'
 if(stops.some(([a,b])=>Math.hypot(x-a*levels[s.id].dist,z-b*levels[s.id].dist)<2.5))return '需要给邮路留出空间'
 if(apply){
  if(i===5){s.wood-=7;s.ore-=2;s.outposts.push(p)}
  else Object.assign(s.nodes[i],p)
  notify(s,i===5?'取暖前哨已点亮':'营地布局已更新','build')
 }
 return ''
}
function changeJob(s,i,k){
 let a=s.staff[i]
 if(!a||!Object.prototype.hasOwnProperty.call(roles,k))return
 a.job=k
 if(!a.bag){a.stop=-1;a.wait=0}
}
function logistics(s,dt){
 for(let [i,c] of s.caches.entries()){
  if(!c.got&&distance(c,s.p)<1.9){
   c.got=true;s.ink+=1
   let [w,o,b]=[[1,8,0],[3,3,3],[12,0,0],[5,1,5],[3,2,6],[2,6,2]][i]
   s.wood+=w;s.ore+=o;s.berry+=b;notify(s,c.label+' · 图纸 +1　木'+w+' 铁'+o+' 莓'+b,'rescue')
  }
 }
 while(s.staff.length<s.workers){
  let j=s.staff.length
  s.staff.push({x:0,z:1.7,angle:0,walk:false,stop:-1,job:['wood','ore','berry','keeper'][j],bag:null,wait:0})
 }
 for(let [i,a] of s.staff.entries()){
  let home=a.bag?.type==='wood'&&s.nodes[2].level?s.nodes[2]:a.bag?.type==='berry'&&s.nodes[4].level?s.nodes[4]:s.nodes[0]
  let special=a.job==='keeper'||a.job==='medic'
  if(!special&&!a.bag&&(a.stop<5||s.nodes[a.stop].cd||!visible(s,s.nodes[a.stop]))){
   a.wait=0;let best=Infinity;a.stop=-1
   for(let j=5;j<s.nodes.length;j++){
    let n=s.nodes[j]
    if(n.cd||n.k!==a.job||!visible(s,n)||s.staff.some(b=>b!==a&&b.stop===j))continue
    let d=distance(a,n);if(d<best){best=d;a.stop=j}
   }
  }
  let dest=a.bag?home:special?(a.job==='medic'?s.nodes[1]:s.nodes[0]):s.nodes[a.stop]||s.nodes[1]
  let r=distance(dest,a),speed=(weather(s).storm?1.32:2.05)*(s.tech.includes(5)?1.35:1)
  a.walk=r>1.15
  if(a.walk){
   a.angle=Math.atan2(dest.x-a.x,dest.z-a.z)
   a.x+=Math.sin(a.angle)*dt*speed;a.z+=Math.cos(a.angle)*dt*speed;continue
  }
  if(a.bag){
   let k=a.bag.type,q=a.bag.q+(k==='wood'&&s.nodes[2].level?3:k==='berry'&&s.nodes[4].level?2:0)
   s[k]+=q;s.freight[['wood','ore','berry'].indexOf(k)]+=q;s.trips++
   a.bag=null;a.wait=0;continue
  }
  a.wait+=dt
  if(special){
   if(a.job==='keeper'&&s.heat<=46&&s.wood){s.wood--;s.heat+=24}
   if(a.job==='medic'&&a.wait>6&&s.berry&&s.hp<95){s.berry--;s.hp=Math.min(100,s.hp+12);a.wait=0}
  }else if(a.stop>=5&&a.wait>=3.2){
   let n=s.nodes[a.stop];if(!n.cd){n.cd=24;a.bag={type:n.k,q:(n.k==='wood'?4:3)+(s.tech.includes(1)?2:0)}}
   a.wait=0;a.stop=-1
  }
 }
}

const pads=[{x:-4,z:6.45},{x:4,z:6.45}]
const shops=[
 ['温室','green',[8,3,1],'每 18 秒收获 3 份野莓'],
 ['熔炼坊','forge',[9,1,0],'手动用 4 木材换 3 铁矿'],
 ['风车','wind',[8,5,0],'风暴期间炉火消耗降低约 40%'],
 ['驿站','relay',[10,5,3],'每批补给少交 1 木、1 铁、1 莓']
]
function charge(s,c){
 if(!can(s,c))return false
 s.wood-=c[0];s.ore-=c[1];s.berry-=c[2];return true
}
function shop(s,i){
 if(s.shops.length===2||s.shops.includes(i)||!shops[i]||!charge(s,shops[i][2]))return false
 s.shops.push(i);return true
}
function smelt(s){
 if(!s.shops.includes(1)||!charge(s,[4,0,0]))return false
 s.ore+=3;return true
}
const events=[
 ['山口有人敲门','“还剩半车铁矿，能换点柴火吗？”','sled',['拿木材换铁矿',[-4,6,0]],['分享晚餐，换图纸',[0,0,-3,1]],['收下见面礼',[1,0,1]]],
 ['巡诊箱','箱盖上贴了张纸条，温大夫说只许拿一样。','box',['包扎伤口',[0,0,0,0,48]],['带回图纸',[0,0,0,1]],['熬一锅热汤',[0,0,3,0,0,35]]],
 ['废矿车','刨开雪一看，车斗里居然还有半车矿。','ore',['拆卸铁轨',[0,4,0]],['修好矿车',[-5,8,0]],['拆车取暖',[6,0,0]]],
 ['邻站捎来口信','“要煤、要柴，还是吃的？雪橇只剩一个空位。”','wind',['给炉子加煤',[0,0,0,0,0,0,52]],['留下备用木柴',[7,0,0]],['分给值班居民',[0,0,5,0,16]]],
 ['隔壁站的老徐','“鞋都湿透了。能替我跑一趟西沟吗？”','kid30',['帮忙寄包裹',[-3,-2,0,2]],['请他喝汤',[4,3,-2]],['借他地图',[0,1,2]]],
 ['雪地里一抹红','拨开树枝，底下还藏着几串没冻坏的野莓。','berry',['摘下野莓',[0,0,6]],['锯下枯枝',[6,0,0]],['用工具整枝',[6,-2,6]]],
 ['河面开裂了','箱子越漂越远，伸手只够捞回一件。','box',['干燥的木料',[8,0,0]],['勘探笔记',[0,0,0,1]],['矿石样本',[0,4,0]]],
 ['借宿一晚','“明早赶路。给点干粮？这两张图纸归你。”','home3',['分享燃料',[-6,0,0,2]],['分享口粮',[0,0,-4,2]],['一起看极光',[0,0,0,0,28,28]]]
]
const items=['wood','ore','berry','ink','hp','body','heat']
function economy(s,dt){
 if(s.shops.includes(0)&&(s.grow+=dt)>=18){s.grow-=18;s.berry+=3;notify(s,'温室丰收  +3 野莓')}
 if(s.days!==s.lastEvent&&s.t%levels[s.id].day>levels[s.id].day*.42){
  if(!s.deck.length)s.deck=events.map((e,i)=>i)
  s.evt=s.deck.splice(Math.floor(Math.random()*s.deck.length),1)[0];s.lastEvent=s.days
 }
}
function settle(s,i){
 if(s.evt<0)return false
 let opt=events[s.evt][3+i]
 if(!opt||!can(s,opt[1].map(v=>-v)))return false
 opt[1].forEach((d,j)=>s[items[j]]=Math.min(j>3?100:Infinity,s[items[j]]+d))
 s.evt=-1;notify(s,opt[0],'rescue');return true
}
