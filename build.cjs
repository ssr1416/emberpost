const fs=require('fs'),es=require('esbuild'),read=f=>fs.readFileSync(f,'utf8')
const assets=['snow','pop','cold','tap','good','stamp','art'],core=['rules','post','base','land','paper','ui'].map(k=>read('src/'+k+'.js')).join('\n'),meta=read('design/sprites.json')
function json(p,d){fs.writeFileSync(p,JSON.stringify(d,null,2))}
for(const dir of ["douyin","wechat"]) fs.mkdirSync(dir,{recursive:true})
for(let host of ['tt','wx','browser']){
 const web=host==='browser',folder=host==='tt'?'douyin':'wechat'
 let files={}
 for(let k of assets){
  let type=k==='art'?'png':'mp3',name=k+'.'+type,data=fs.readFileSync('design/'+name)
  if(!web){fs.writeFileSync(folder+'/'+name,data);if(type==='mp3')fs.rmSync(folder+'/'+k+'.wav',{force:true})}
  files[k]=web?'data:'+(k==='art'?'image/png':'audio/mpeg')+';base64,'+data.toString('base64'):name
 }
 let src=(web?read('src/web.js'):'')+'\nconst api='+host+',art='+meta+',files='+JSON.stringify(files)+';\n'+core
 if(host==='tt'){
  src=read('src/douyin.js')+'\n'+src
   .replace('api.onShow(show);', 'tt.onShow(opts=>{receiveLaunch(opts);show();checkSidebar()});checkSidebar();')
   .replace("button('music',meta.mute", "sidebarEntry();button('music',meta.mute")
   .replace("case 'home':return","case 'home':return;case 'sidebar':return sidebarPage()")
   .replace("save();sound('snow')","deliverSidebar();save();sound('snow')")
 }
 let js=es.transformSync(src,{target:'es2017',format:'iife',charset:'utf8',minifyWhitespace:true}).code
 if(web){
 let h='<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"><title>大雪封山怎么办 · 北境远征</title><style>body{background:radial-gradient(ellipse at center,#316080,#0a2134);display:grid;place-items:center;margin:0;height:100dvh;overflow:hidden}canvas{display:block;touch-action:none;user-select:none;box-shadow:0 0 64px #0b253add}</style><canvas></canvas><script>'+js+'</script></html>'
 fs.writeFileSync('大雪封山怎么办_竖屏试玩.html',h)
 }else{
 fs.writeFileSync(folder+'/game.js',js)
 json(folder+'/game.json',{deviceOrientation:'portrait'})
 let p=folder+'/project.config.json',old=fs.existsSync(p)?JSON.parse(read(p)):{}
 json(p,{projectname:'大雪封山怎么办',description:'大雪封山怎么办',compileType:'game',appid:old.appid||(host==='wx'?'touristappid':''),setting:{es6:true,minified:true,urlCheck:true}})
 }
}
