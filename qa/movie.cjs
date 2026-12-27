const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events')
let web=fs.readFileSync('大雪封山怎么办_竖屏试玩.html','utf8')
web=web.replace('requestAnimationFrame(frame)','void 0').replace('frame();})();',()=> 'frame();'+fs.readFileSync('qa/drive.js','utf8')+'})();')
fs.writeFileSync('qa/film.html',web)
app.setPath('userData',path.resolve('qa/profile-view'))
app.commandLine.appendSwitch('force-device-scale-factor','2')
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false,width:396,height:704,frame:false,webPreferences:{backgroundThrottling:false}})
 const wc=win.webContents
 wc.on('console-message',e=>{if(e.level==='error')console.log(e.message.slice(0,200))})
 await wc.loadFile(path.resolve('qa/film.html'))
 await new Promise(r=>setTimeout(r,800))
 
 const result=await wc.executeJavaScript('tour.first()')
 if(!result)throw Error('not loaded')
 console.log('actual touch win',JSON.stringify(result))
 if(process.argv.includes('--test'))app.exit()
 const ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','20','-i','-','-stream_loop','-1','-i','design/snow.mp3','-vf','scale=1080:1920:flags=lanczos,setsar=1','-af','afade=t=out:st=22.7:d=1.3','-c:a','aac','-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','18','-shortest','-movflags','+faststart','release/大雪封山怎么办_竖屏实机.mp4'],{stdio:['pipe','inherit','inherit']})
 for(let i=0;i<480;i++){
  let jpg=Buffer.from(await wc.executeJavaScript('tour.film('+i+')'),'base64')
  const id=({23:'01标题',50:'02采木',137:'03救援',214:'04运输',294:'05工坊',327:'06来信',380:'07雪路',430:'08回信'})[i]
  if(id){fs.writeFileSync('release/'+id+'.jpg',jpg);console.log(id)}
  if(!ff.stdin.write(jpg))await once(ff.stdin,'drain')
 }
 ff.stdin.end();let [code]=await once(ff,'close');app.exit(code)
}).catch(e=>{console.error(e.message.slice(0,280));app.exit(1)})
