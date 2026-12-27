const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas')
;(async()=>{
 let tick=1000,cb={},storage={},next,available=false,jumps=0,launch={},request
 const file=fs.readFileSync('douyin/game.js','utf8')
 assert(file.includes('tt.navigateToScene(')&&file.includes('tt.checkScene('))
 assert(!fs.readFileSync('wechat/game.js','utf8').includes('tt.navigateToScene('))
 const ctx=createCanvas(390,844)
 let im=await loadImage('douyin/art.png')
 const tt={getLaunchOptionsSync:()=>launch,createCanvas:()=>ctx,createImage:()=>im,getSystemInfoSync:()=>({windowWidth:390,windowHeight:844,pixelRatio:1}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=v,checkScene:q=>{assert.equal(q.scene,'sidebar');q.success({isExist:available})},navigateToScene:q=>{assert.equal(q.scene,'sidebar');jumps++;request=q}}
 for(let n of ['Show','Hide','TouchEnd','TouchStart','TouchCancel'])tt['on'+n]=f=>cb[n]=f
 const scope={tt,Date:{now:()=>tick},requestAnimationFrame:f=>next=f,GameGlobal:{}}
 async function boot(){
  im=await loadImage('douyin/art.png')
  vm.runInNewContext(file.replace('frame();})();','frame();GameGlobal.state=()=>({scene,s,hotspots,meta,overlayNote});})();'),scope)
  await new Promise(r=>setTimeout(r,35));im.onload();frame()
 }
 let state=()=>scope.GameGlobal.state(),frame=()=>{tick+=45;next()},button=k=>state().hotspots.find(b=>b.id===k)
 function tap(k){
  let b=button(k);assert(b,k)
  const p={clientX:b.x+b.w/2,clientY:b.y+b.h/2}
  cb.TouchStart({touches:[p]});cb.TouchEnd({changedTouches:[p]});frame()
 }
 await boot();assert(!button('sidebar'));available=true;cb.Show({});frame();tap('sidebar');tap('sideAction');assert.equal(jumps,1);request.fail();frame();assert(state().overlayNote)
 cb.Hide();launch={launch_from:'homepage',location:'sidebar_card'};cb.Show(launch);frame();tap('sidebar');tap('sideAction');assert(state().meta.parcel);tap('sideAction')
 await boot();tap('start');assert.equal(state().s.wood,6);assert.equal(state().s.berry,3)
 tap('pause');tap('home');tap('sidebar');tap('sideAction');tap('start');assert.equal(state().s.wood,6)
 tap('pause');tap('home');tick+=86400000;cb.Show({});frame();tap('sidebar');tap('sideAction');assert.equal(jumps,2);assert(!state().meta.parcel)
 await boot();tap('sidebar');tap('sideAction');assert(state().meta.parcel);tap('sideAction');tap('start');assert.equal(state().s.wood,10)
 console.log('PASS: unsupported host, navigation failure, hot/cold return, latest entry, persisted parcel, same-day deduplication, next day, WeChat isolated.')
})().catch(e=>{console.error(e.message.slice(0,170),e.stack.split('\n').slice(-3).map(x=>x.slice(0,150)));process.exitCode=1})
