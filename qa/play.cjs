const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas')
async function run(host,width,height,top,bottom) {
 const dir=host==='tt'?'douyin':'wechat',atlas=await loadImage(dir+'/art.png')
 let now=1e5,cb={},canvas=createCanvas(1,1),queue,storage={},ok=!1
 let api={createCanvas:()=>canvas,createImage:()=>atlas,getSystemInfoSync:()=>({windowWidth:width,windowHeight:height,pixelRatio:1,safeArea:{bottom:height-bottom}}),getMenuButtonBoundingClientRect:()=>({bottom:top}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=v,createInnerAudioContext:()=>({stop(){},play(){},pause(){}})}
 if(host==='wx')api.getWindowInfo=api.getSystemInfoSync
 for(let n of ['Show','Hide','TouchEnd','TouchStart','TouchCancel','WindowResize'])api['on'+n]=f=>cb[n]=f
 const scope={Date:{now:()=>now},[host]:api,requestAnimationFrame:f=>queue=f}
 let code=fs.readFileSync(dir+'/game.js','utf8')
 assert(!/document\.|window\.|localStorage\.|\brequire\(/.test(code))
 const previous=process.env.PREVIOUS_BUILD
 vm.runInNewContext(previous?fs.readFileSync(previous+'/'+dir+'/game.js','utf8'):code,scope)
 assert(queue);assert(atlas.src==='art.png'||atlas.src)
 const touch=(x,y)=>{cb.TouchStart({touches:[{clientX:x,clientY:y}]});cb.TouchEnd({changedTouches:[{clientX:x,clientY:y}]});now+=40;queue()}
 await new Promise(r=>setTimeout(r,30))
 atlas.onload();queue()
 let ratio=Math.min(width/390,(height-top-bottom)/638),Y=height/ratio-10-bottom/ratio
 touch(width/2,(Y-131)*ratio)
 cb.Hide();cb.Show();now+=100;queue()
 assert.equal(JSON.parse(storage['post.030.short']).id,0)
 console.log(host,width,height,previous?'previous build save created':'unmodified game entry OK')
 let im=await loadImage(dir+'/art.png')
 api.createImage=()=>im
 let src=code.replace('frame();})();','frame();GameGlobal.inspect=(str)=>eval(str);})();')
 scope.GameGlobal={}
 vm.runInNewContext(src,scope);await new Promise(r=>setTimeout(r,30));im.onload()
 const inspect=scope.GameGlobal.inspect
 function frame(){now+=48;queue()}
 function tap(id){
 let b=inspect('hotspots').find(x=>x.id===id)
 if(!b)throw Error('missing '+id+' '+inspect('scene')+' '+inspect('hotspots.map(z=>z.id)'))
 touch(inspect('L')+(b.x+b.w/2)*ratio,(b.y+b.h/2)*ratio)
 }
 const check=n=>{assert.equal(inspect('scene'),n);for(let b of inspect('hotspots'))if(!['play','home'].includes(n))assert(b.y>=top/ratio&&b.y+b.h<=Y+3,n+' '+b.id+' clipped')}
 function checkText(...values){
  const drawn=inspect('(()=>{let a=[],old=c.fillText;c.fillText=(v,...args)=>{a.push(v);old.call(c,v,...args)};try{draw()}finally{c.fillText=old}return a})()')
  for(let v of values)assert(drawn.some(t=>String(t).includes(v)),v+' missing in '+inspect('scene'))
 }
 frame();check('home');checkText('大雪封山','怎么办','接着过日子','第一场雪')
 tap('start');check('play');checkText('第一场雪')
 assert.equal(inspect('s.id'),0)
 for(let id of ['tech','crew','map','book','build']){
  tap(id);check(id);if(id==='build'){tap('shops');check('shops');tap('close')}tap('close')
 }
 tap('pause');check('pause');tap('help');check('help');tap('close');tap('home');tap('routes');check('routes');tap('trail');check('trail');tap('stage4');check('brief');tap('enter');tap('pause');tap('home');tap('routes');tap('route2');tap('pause');tap('home');tap('routes');tap('route0');check('play')
 for(let id of ['short','endless','trail'])assert(storage['post.030.'+id])
 tap('main');for(let i=0;i<45;i++)frame()
 assert(inspect('s.logs')>0)
 cb.Hide();let tm=inspect('s.t');now+=5100;cb.Show();frame();check('pause');assert.equal(tm,inspect('s.t'));tap('resume')
 inspect('s.t=41.99');frame();check('event');tap('opt'+inspect('events[s.evt].slice(3).findIndex(e=>can(s,e[1].map(v=>-v)))'));check('play')
 inspect('s.wood=120;s.berry=50;s.ore=80;s.ink=6;s.workers=3;s.saved=3;');frame();tap('build');tap('shops');tap('shop0');tap('shop1');tap('shop1');tap('shop2');assert.equal(inspect('s.shops.length'),2);tap('close');tap('close')
 tap('crew');tap('job0medic');tap('close');tap('tech');tap('tech0');tap('close')
 inspect('s.t=99.99');frame();check('choice');tap('perk1');check('play')
 tap('pause');tap('home');tap('start')
 assert.equal(inspect('s.staff[0].job'),'medic');assert(inspect('s.tech.includes(0)'));assert.equal(inspect('s.shops.length'),2)
 inspect('s.nodes[3].level=1;s.saved=2;s.sent=0;s.wood=80;s.berry=35;s.ore=30;s.heat=90;s.body=94;s.parcel=null;dest=null;s.p={...loc(s)}');frame()
 assert.equal(inspect('s.sent'),0)
 tap('header');assert(!inspect('dest'))
 tap('main');check('sort');tap('letter0');frame()
 assert.equal(inspect('s.sent'),1)
 const id=inspect('readId')
 assert(JSON.parse(storage['post.030.album']).letters.includes(id))
 tap('reply');check('reply');tap('close');tap('book');tap('album');check('album');tap('read'+id);check('reply');tap('close');tap('close');tap('close')
 tap('pause');tap('home');tap('album');check('album');tap('read'+id);tap('close');tap('close');tap('start');check('play')
 assert.equal(inspect('s.sent'),1)
 inspect('s.hp=0;s.body=0;s.heat=0;s.wood=0;s.p={x:22,z:16};s.nodes[4].level=0');frame()
 check('finish');checkText('没熬过这个冬天')
 tap('home');check('home');checkText('先活下来')
 tap('routes');checkText('雪还没停');tap('short');checkText('第一场雪')
 console.log(host,width,height,'title / resume / endless / loss / first level OK')
 console.log(host,width,height,'layout / economy / events / pause / all slots OK')
}
;(async()=>{for(let h of ['tt','wx'])for(let v of [[390,844,87,34],[320,568,57,10],[430,932,95,34],[768,1024,60,20]])await run(h,...v)})().catch(e=>{console.error(e.message.slice(0,200),e.stack.split('\n').slice(-5).map(l=>l.slice(0,130)));process.exitCode=1})
