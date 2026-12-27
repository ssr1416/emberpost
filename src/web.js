const el=document.querySelector('canvas')
function fit(){
 let r=Math.min(innerWidth/390,innerHeight/705)
 el.style.width=390*r+'px';el.style.height=Math.min(innerHeight,896*r)+'px'
}
fit()
function point(e){let b=el.getBoundingClientRect();return {clientX:e.clientX-b.left,clientY:e.clientY-b.top}}
let cancel
const browser={
 createCanvas:()=>el,createImage:()=>new Image(),
 createInnerAudioContext:()=>{let a=new Audio();a.stop=()=>{a.pause();a.currentTime=0};a.play=()=>HTMLMediaElement.prototype.play.call(a).catch(()=>{});return a},
 getStorageSync:k=>localStorage.getItem(k),setStorageSync:(k,v)=>localStorage.setItem(k,v),
 getWindowInfo:()=>({windowWidth:el.clientWidth,windowHeight:el.clientHeight,pixelRatio:devicePixelRatio||1}),
 onTouchStart:f=>el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);f({touches:[point(e)]})},
 onTouchEnd:f=>el.onpointerup=e=>f({changedTouches:[point(e)]}),
 onTouchCancel:f=>el.onpointercancel=f,
 onHide:f=>{addEventListener('pagehide',f);document.addEventListener('visibilitychange',()=>{if(document.hidden)f()})},
 onShow:f=>{addEventListener('pageshow',f);document.addEventListener('visibilitychange',()=>{if(!document.hidden)f()})},
 onWindowResize:f=>addEventListener('resize',()=>{fit();f()})
}
