const {app,BrowserWindow}=require('electron'),fs=require('fs')
app.setPath('userData',require('path').resolve('qa/profile'))
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false})
 win.webContents.on('console-message',e=>{
 if(!e.message.startsWith('save:'))return console.log(e.message.slice(0,180))
 const [meta,img]=e.message.slice(5).split('|')
 if(meta==='icon'){fs.writeFileSync('release/大雪封山怎么办图标.png',Buffer.from(img,'base64'));app.exit(0);return}
 fs.writeFileSync('design/art.png',Buffer.from(img,'base64'));fs.writeFileSync('design/sprites.json',meta);app.exit(0)})
 await win.loadFile(require('path').resolve('qa/bake.html'),{hash:process.argv.includes('--logo')?'logo':''})
})
setTimeout(()=>app.exit(1),20000)
