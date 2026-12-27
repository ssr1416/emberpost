// Register synchronously. Only the most recent foreground entry qualifies.
let fromSidebar=false,canReturn=false,sideCheck=0
const localDay=()=>Math.floor((Date.now()+28800000)/86400000)
function receiveLaunch(opts){
 fromSidebar=!!(opts&&opts.launch_from==='homepage'&&opts.location==='sidebar_card')
}
try{if(tt.getLaunchOptionsSync)receiveLaunch(tt.getLaunchOptionsSync())}catch(e){}
function checkSidebar(){
 const ticket=++sideCheck
 canReturn=false
 if(typeof tt.checkScene!=='function'||typeof tt.navigateToScene!=='function')return
 try{
  tt.checkScene({scene:'sidebar',success:r=>{if(ticket!==sideCheck)return;canReturn=!!(r&&r.isExist);dirty=true},
   fail:()=>{if(ticket===sideCheck){canReturn=false;dirty=true}}})
 }catch(e){}
}
function sidebarEntry(){
 if(scene!=='home'||!canReturn)return
 const ready=fromSidebar&&meta.giftDay!==localDay()&&!meta.parcel
 button('sidebar',ready?'领取补给':'侧边栏礼包',264,top,111,34,()=>page('sidebar'),ready?1:0,13)
}
function sidebarPage(){
 if(!canReturn){page('home');return}
 const y=panel('侧边栏礼包',368,()=>page('home'),'每天从首页侧边栏回来，可以领一次补给。')
 spr('box',195,y+164,35)
 text('木材 +4    野莓 +2',195,y+192,18,gold)
 const done=meta.giftDay===localDay()||meta.parcel
 text(meta.parcel?'补给已打包，下次进入关卡时送达。':done?'今天的补给已送达，明天再来吧。':fromSidebar?'已从侧边栏进入，领取后随下一局送达。':'在侧边栏点「大雪封山怎么办」。',195,y+230,14,pale,'center',true,320)
 button('sideAction',done?'返回标题':fromSidebar?'领取补给':'前往首页侧边栏',34,y+267,322,53,()=>{
  if(meta.giftDay===localDay()||meta.parcel){page('home');return}
  if(fromSidebar){
   meta.giftDay=localDay();meta.parcel=true;save();sound('good');dirty=true
   return
  }
  page('home')
  try{tt.navigateToScene({scene:'sidebar',fail:()=>hint('暂时无法跳转，请稍后再试')})}
  catch(e){hint('暂时无法跳转，请稍后再试')}
 },done?0:1,17)
}
function deliverSidebar(){
 if(!meta.parcel)return
 if(s.parcelDay!==meta.giftDay){
  s.parcelDay=meta.giftDay;s.wood+=4;s.berry+=2
  message('侧边栏补给送达    木材 +4   野莓 +2')
 }
 meta.parcel=false
}
