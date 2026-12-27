// Addresses follow the eight physical mailboxes. Each has a second reply.
const postcards=[
 ['东岭','秦老师','学校那扇窗还缺两块木板。','孩子们这几天都挤在前排。','今天最后一排也坐上人了。','小满说，靠窗能看见你下山。','home1'],
 ['西渡口','老佟','船还走不了。等船的六个人，','从下午起就没吃过热的。','粥刚好盛了七碗。','多的一碗，扣在灶台上等你。','home4'],
 ['北坡林场','小满','我姐鹿遥走得急，没带干粮。','你能捎点吃的吗？我拿去给她。','我把吃的裹在她的旧围巾里了。','解开时掉出两颗去年的栗子。','pine'],
 ['石桥','冯木匠','桥面还差一截。要是能捎来材料，','明早孩子们就不用绕山去上学。','桥修好了。第一个过桥的是条狗。','它来回跑了七趟，桥板一声没响。','fence'],
 ['瞭望台','小武','炉门的合页断了。我得一直用脚','抵着门，换班的人明早才到。','总算能把两只脚都搁凳子上了。','南边有雪，你回去走小路。','home3'],
 ['西沟','杜师傅','修雪橇还缺一点料。要是赶得上，','我能顺路把下趟的货带回来。','试了两趟，雪橇不再往左偏了。','我把修车的图样夹在了信里。','sled'],
 ['河湾','阿圆','我答应给守夜的人熬锅果酱。','锅都借来了，就差些野莓。','果酱有点酸，周师傅倒喜欢。','他拿面包把锅底都擦干净了。','berry'],
 ['东岬','陈姨','海上还有一条船。雾太大，','我得把岸边的灯一直点到天亮。','船靠岸了，三个人都回来了。','灯还点着，给你照路。','lamp'],
 ['东岭','校工马叔','书架压塌了一层，词典和地图','在地上摊了三天。能帮个忙吗？','书架钉回去了。收拾地图时，','发现你们邮局还没画上去。','home1'],
 ['西渡口','小佟','爹把船桨借给邻村了。再做一副，','我就能把对岸的牛奶接过来。','早上第一锅奶已经烧开。','你来时记得把上回的瓶子带上。','sled'],
 ['北坡林场','看林人','昨夜雪压塌了狗窝。老黑带着','两只小狗挤在我床底下。','狗窝修好了。小的肯搬过去，','大的那只赖着，还睡我床底下。','pine'],
 ['石桥','孟婶','风一大，桥头的路牌就打转。','外乡人已经绕回我家三趟了。','牌子立住了。今天没人来问路，','倒有点不习惯。','fence'],
 ['瞭望台','值班员乔乔','天线上的冰太厚，底座松了。','山下喊我，我只能听见半句。','昨晚听清了。原来他们一直问，','我织的那双袜子还要不要。','home3'],
 ['西沟','温大夫','出诊箱扣不上了，走两步，','瓶瓶罐罐就往雪里掉。','箱扣很牢。雪化了一点，','还捡回了上周掉的听诊器。','box'],
 ['河湾','小北的爹','我家温室漏风，窗缝大得能','伸进一根手指。苗才刚冒头。','昨晚没冻着。你下次来，','该能尝到头一茬萝卜了。','green'],
 ['东岬','轮机员林叔','船上的小炉子坏了，冷得连','墨水都结了冰。这张是铅笔写的。','墨水化开了，蓝的。','写了这么多年，第一次觉得好看。','fire1']
]
function choices(s){
 let a=(s.sent*3+2+s.id)%8,b=(a+3+(s.days%3))%8,round=(s.sent+Math.floor(s.id/2))%2
 return [a+round*8,b+(1-round)*8]
}
function bundle(s,id){
 let v=baseCost(s),i=id%8
 if([0,2,3].includes(i)){v[0]+=3;v[1]=Math.max(1,v[1]-1);v[2]--}
 else if([1,6].includes(i)){v[2]+=3;v[0]=Math.max(1,v[0]-3)}
 else{v[1]+=2;v[0]=Math.max(1,v[0]-2);v[2]--}
 return v
}
function address(s,id){
 const [x,z]=stops[id%8],r=levels[s.id].dist
 return {x:x*r,z:z*r,k:'mail'}
}
function postage(s){return s.parcel==null?baseCost(s):bundle(s,s.parcel)}
function sorting(s){return delivery(s)&&s.parcel==null}
function chooseMail(s,id){
 if(!sorting(s)||!choices(s).includes(id))return false
 s.parcel=id;return true
}
function shortfall(s,c){
 return ['wood','ore','berry'].map((a,i)=>s[a]<c[i]?'缺'+(c[i]-s[a])+names[a]:'').filter(Boolean).join('、')
}
function reminder(s){
 let n=target(s),i=s.nodes.indexOf(n)
 if(s.withMe)return (crewNames[s.saved]||'旅人')+'跟上了，带回炉边'
 if(s.body<22||s.heat<25)return goal(s)
 if(sorting(s))return '两封来信到了，选一封送'
 if(delivery(s)){
  let q=postcards[s.parcel],left=shortfall(s,postage(s))
  return q[0]+' · '+q[1]+'   '+(left||'送到邮筒旁')
 }
 if(resting(s)||finalWatch(s)||searching(s))return goal(s)
 if(!s.logs)return '走到松树旁，停下砍柴'
 if(!s.fed)return '把木柴带回去，先把火生旺'
 let h=s.nodes[1],j=!h.level||s.saved>=2&&h.level===1&&s.saved<need(s)?1:s.saved<need(s)?-1:3
 if(j===-1){
  let stop=(s.saved+(s.id>=4?s.id:0))%8
  return (crewNames[s.saved]||'有位旅人')+'困在'+postcards[stop][0]+'，去接人'
 }
 if(!cost(s,j))return goal(s)
 let needMore=shortfall(s,cost(s,j)),job=j===1?(h.level?'扩建木屋':'盖木屋'):'修信号塔'
 return job+(needMore?'还'+needMore:i===j&&distance(n,s.p)<2.35?'，材料都齐了':'，去地基旁')
}
const crewNames=['鹿遥','林岚','小北','周师傅']
