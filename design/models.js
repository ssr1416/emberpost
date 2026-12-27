import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const TAU=Math.PI*2, white=0xfff9eb,ice=0xddefff,dark=0x253445,iron=0x445572,oak=0x974d2c,log=0xb1693f,cut=0xffc977,red=0xe44125,lit=0xffc352
export function makeView(canvas){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,8,-8,.1,110)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 scene.background=null
 const sun=new T.DirectionalLight(0xffeaca,2.5),ambient=new T.HemisphereLight(0xfffaff,0xadceff,1.34)
 scene.add(sun,ambient,sun.target);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-21,right:21,top:22,bottom:-22,near:.2,far:85});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;sun.shadow.bias=-.00024;sun.shadow.radius=2
 const fireLight=new T.PointLight(0xff7926,9,8,1.65);fireLight.position.set(0,1.8,.54);scene.add(fireLight)
 let seed=38,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const flat=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.96}),light=new T.MeshBasicMaterial({vertexColors:true})
 function mesh(p,g,x,y,z,color,bright=false,rx=0,ry=0,rz=0){
  let q=new T.Mesh(g,bright?light:flat);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.userData.tint=color;p.add(q);return q
 }
 const box=(p,x,y,z,w,h,d,col,ry=0,rz=0,rx=0,b=false)=>mesh(p,new T.BoxGeometry(w,h,d),x,y,z,col,b,rx,ry,rz)
 const cyl=(p,x,y,z,r,h,col,t=r,b=false,N=10,rx=0,rz=0)=>mesh(p,new T.CylinderGeometry(t,r,h,N),x,y,z,col,b,rx,0,rz)
 const ball=(p,x,y,z,r,col,h=r,d=r,b=false)=>{let q=mesh(p,new T.DodecahedronGeometry(r,0),x,y,z,col,b);q.scale.set(1,h/r,d/r);return q}
 const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function bake(root){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(),list=[[],[]]
  root.traverse(q=>{if(!q.isMesh)return
   let a=q.geometry.index?q.geometry.toNonIndexed():q.geometry
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,q.matrixWorld));a.deleteAttribute('uv')
   const count=a.attributes.position.count,clr=new T.Color(q.userData.tint),arr=new Float32Array(count*3)
   for(let i=0;i<count;i++)clr.toArray(arr,3*i)
   a.setAttribute('color',new T.BufferAttribute(arr,3));list[+(q.material===light)].push(a)
  })
  root.clear()
  list.forEach((l,i)=>{if(!l.length)return;let q=new T.Mesh(mergeGeometries(l),i?light:flat);q.castShadow=!i;q.receiveShadow=!i;root.add(q)})
  return root
 }
 function tree(p,x,z,size){
  let a=group(p,x,0,z);a.scale.setScalar(size);a.rotation.y=rand()*5
  cyl(a,0,.62,0,.195,1.24,oak,.135)
  for(let i=0;i<4;i++){
   let r=1.08-.188*i,y=1.25+i*.63
   cyl(a,0,y,0,r,1.36,[0x145061,0x166164,0x23716f,0x327771][i],.025,false,8)
   cyl(a,0,y+.14,0,r*.965,1.24,ice,.024,false,8)
   for(let j=0;j<4;j++){let t=j*1.57+i*.78;ball(a,r*.75*Math.cos(t),y-.35,r*.75*Math.sin(t),r*.23,ice,r*.21)}
  }
 }
 function ore(p){
  for(let i=0;i<5;i++){let x=.54*Math.cos(i*2),z=.48*Math.sin(i*2),r=.42+rand()*.3
   ball(p,x,r*.41,z,r,0x596580,r*.92);ball(p,x,r*.94,z,r*.83,ice,r*.38)
   box(p,x,r*.66,z+.38,.14,.32,.15,0x79baba,.2,.55)
  }
 }
 function bush(p){
  for(let i=0;i<5;i++){let x=.49*Math.cos(i*1.4),z=.46*Math.sin(i*1.4);ball(p,x,.37,z,.56,0x295c57);ball(p,x,.7,z,.43,ice,.21)
   for(let j=0;j<4;j++)ball(p,x+.3*Math.cos(j*1.7),.75+rand()*.18,z+.32*Math.sin(j*1.7),.113,0xe43b42)}
 }
 function flag(p,x,z,h,color){
  cyl(p,x,h/2,z,.05,h,oak);ball(p,x,h,z,.083,cut)
  box(p,x+.34,h-.26,z,.68,.38,.05,color);box(p,x+.25,h-.26,z+.035,.22,.085,.035,white)
 }
 function lamp(p,x,z){
  cyl(p,x,.78,z,.056,1.56,dark);cyl(p,x,.22,z,.14,.44,iron)
  cyl(p,x,1.64,z,.17,.36,lit,.17,true,6);cyl(p,x,1.91,z,.26,.21,dark,.045,false,6);ball(p,x,2,z,.13,ice,.08)
 }
 function stove(p,l){
  cyl(p,0,.09,0,1.68,.22,0x6a6971,1.59,false,14)
  for(let j=0;j<14;j++){let t=j*TAU/14;box(p,1.4*Math.cos(t),.25,1.4*Math.sin(t),.32,.25,.56,j%2?0x695e57:0x514c48,-t)}
  cyl(p,0,.54,0,1.04,.67,dark,.91);cyl(p,0,1.24,0,.92,1.21,red,.81)
  for(let y of [.48,.78,1.75])cyl(p,0,y,0,.98,.106,y===.78?dark:cut)
  for(let j=0;j<8;j++){let t=j*TAU/8;box(p,.87*Math.sin(t),1.2,.87*Math.cos(t),.34,.57,.075,lit,t,0,0,true)}
  box(p,0,.91,.96,1.01,1.06,.23,0x452e25)
  box(p,0,.87,1.09,.76,.78,.09,0xff641c,0,0,0,true)
  for(let x of [-.3,0,.3])box(p,x,.86,1.16,.053,.87,.05,dark)
  cyl(p,0,1.96,0,1.26,.42,0x36516a,.64);cyl(p,0,2.12,0,1.04,.25,ice,.56)
  cyl(p,0,2.66+l*.21,0,.45,1.12+l*.42,dark,.41)
  for(let j=0;j<=l;j++)cyl(p,0,2.46+j*.43,0,.47,.14,cut)
  cyl(p,0,3.15+l*.42,0,.56,.19,red);cyl(p,0,3.26+l*.42,0,.44,.03,lit,.42,true)
  for(let x of [-1.05,1.05]){cyl(p,x,.94,0,.13,1.31,cut);cyl(p,x,1.51,0,.2,.16,iron)}
 }
 function site(p,k){
  for(let x of [-1,1])for(let z of [-.86,.86]){box(p,x,.21,z,.13,.44,.13,log);box(p,x,.45,z,.16,.07,.16,ice)}
  for(let z of [-.86,.86])box(p,0,.12,z,2,.09,.12,log)
  for(let x of [-1,1])box(p,x,.12,0,.12,.09,1.72,log)
  for(let j=0;j<3;j++)box(p,-.44,.14+j*.11,0,.32,.11,1.47,cut)
  flag(p,-1,-.86,1.5,k===1?red:0x358998)
 }
 function house(p,k,l){
  if(!l){site(p,k);return}
  if(k===3){
   for(let j of [-1,1])for(let h of [-1,1])box(p,j*.59,2,h*.59,.22,4.3,.22,oak,0,j*.16,-h*.16)
   for(let y of [.5,1.9,3.5]){box(p,0,y,0,2.05-y*.18,.18,2.05-y*.18,log);box(p,0,y+.1,0,2.09-y*.18,.066,2.09-y*.18,ice)}
   cyl(p,0,4.14,0,.64,1,lit,.64,true,8);cyl(p,0,4.92,0,1.08,.74,red,.06,false,8);flag(p,0,0,6.1,red);return
  }
  let h=1.6+(l-1)*.55
  box(p,0,h/2,0,2.6,h,2.05,k===2?0x557279:oak)
  for(let y=.28;y<h;y+=.28)box(p,0,y,0,2.65,.06,2.1,0x71432e)
  box(p,0,.6,1.06,.63,1.2,.12,0x343942);box(p,0,.7,1.14,.51,.98,.07,0x844229)
  for(let x of [-.87,.87]){
   box(p,x,.95,1.1,.59,.67,.16,dark);box(p,x,.95,1.19,.48,.54,.05,lit,0,0,0,true)
   box(p,x,.95,1.23,.043,.56,.045,oak);box(p,x,.95,1.23,.49,.05,.045,oak)
   box(p,x,.62,1.21,.66,.073,.24,ice)
  }
  for(let j of [-1,1]){
   box(p,0,h+.39,.68*j,3.24,.23,1.76,k===4?0xb34836:0x315467,0,0,j*.55)
   box(p,0,h+.55,.72*j,3.31,.2,1.75,white,0,0,j*.55)
   box(p,0,h+.25+j*.08,0,2.61,.6,1.2,log)
  }
  box(p,.92,h+.8,-.26,.39,1.22,.44,iron);box(p,.92,h+1.42,-.26,.51,.13,.58,white)
  box(p,0,.12,1.4,1.03,.23,.62,log)
  if(k===2)for(let j=0;j<5;j++){let x=-1.4+j%3*.32,z=1.47,y=j<3?.17:.44;cyl(p,x,y,z,.165,.85,oak,.165,false,7,1.57);cyl(p,x,y,z+.44,.138,.02,cut,.138,false,7,1.57)}
  if(k===4)for(let j=-3;j<=3;j++)box(p,.35*j,1.53,1.33,.35,.16,.65,j%2?red:white,0,0,.25)
 }
 function doll(p,color,main=false){
  let head=group(p,0,0,0)
  cyl(head,0,.69,0,.419,.69,color,.296,false,9);cyl(head,0,.426,0,.431,.117,0x493032)
  ball(head,0,1.35,-.03,.51,color,.51,.49);ball(head,0,1.33,.191,.452,white,.435,.36)
  ball(head,0,1.322,.31,.366,0xffbd81,.342,.285)
  for(let j of [-1,1]){ball(head,j*.139,1.342,.575,.047,dark,.074,.036);ball(head,j*.224,1.24,.52,.069,0xec8263,.035,.045)
   cyl(head,j*.38,.765,.036,.138,.48,color,.162,false,8,0,j*.24);ball(head,j*.449,.528,.083,.147,dark)}
  cyl(head,0,.996,0,.397,.161,main?0xfbb138:0xfcddab)
  box(head,.24,.824,.335,.18,.343,.075,0xfbbb40,-.22,-.23)
  cyl(head,0,1.676,.017,.443,.144,color);ball(head,0,1.91,0,.133,white)
  box(head,0,.88,-.385,.651,.72,.348,oak);box(head,0,1.04,-.579,.57,.23,.045,cut);box(head,0,.935,-.61,.096,.196,.04,iron)
  if(main){box(head,0,1.75,.405,.27,.143,.066,white);box(head,0,1.75,.442,.09,.065,.02,red)}
  bake(head)
  let legs=[-1,1].map(j=>{let a=group(p,j*.18,.336,0);box(a,0,-.156,0,.24,.28,.24,dark);box(a,0,-.245,.049,.26,.16,.34,0x472f31);return bake(a)})
  return {p,head,legs}
 }
 if(location.hash==='#logo'){
  renderer.setSize(1024,1024,false)
  sun.shadow.mapSize.set(2048,2048)
  fireLight.intensity=0;let forest=group(scene);let d=group(scene)
  doll(d,red,true);d.rotation.y=-.38
  for(let j of [-1,1])tree(forest,j*.91,-.54,.43)
  box(forest,0,-.04,0,8,.08,8,ice);bake(forest)
  const sky=document.createElement('canvas');sky.width=sky.height=600
  const g=sky.getContext('2d')
  g.scale(sky.width/512,sky.height/512)
  const bg=g.createLinearGradient(0,0,0,512);bg.addColorStop(0,'#135086');bg.addColorStop(1,'#83e4ff')
  g.fillStyle=bg;g.fillRect(0,0,512,512)
  for(let i=0;i<30;i++){g.fillStyle='white';g.beginPath();g.arc(21+(i*63)%490,18+(i*117)%370,i%4+1,0,TAU);g.fill()}
  const h=1.14;Object.assign(camera,{left:-h,right:h,top:h,bottom:-h})
  camera.position.set(0,9,22);camera.lookAt(0,1.02,0);camera.updateProjectionMatrix()
  renderer.render(scene,camera);g.drawImage(canvas,0,0,512,512)
  g.translate(214,390);g.rotate(-.09)
  g.fillStyle='#ffebaf';g.strokeStyle='#7a3c24';g.lineWidth=6;g.beginPath();g.roundRect(-89,-58,178,116,12);g.fill();g.stroke()
  g.beginPath();g.moveTo(-86,-51);g.lineTo(0,6);g.lineTo(86,-51);g.strokeStyle='#d88434';g.stroke()
  g.fillStyle='#df4627';g.beginPath();g.arc(0,5,21,0,TAU);g.fill()
  console.log('save:icon|'+sky.toDataURL().split(',')[1]);return
 }
 const N=232, sheet=document.createElement('canvas')
 sheet.width=N*8;sheet.height=N*6
 let c=sheet.getContext('2d'),data={},idx=0
 sun.position.set(-6,11,6);fireLight.intensity=0
 renderer.setSize(N,N,false)
 function add(name,w,fn,angle=.35,tilt=.76){
  let pivot=group(scene);fn(pivot);pivot.rotation.y=angle
  if(!name.startsWith('kid'))bake(pivot)
  Object.assign(camera,{left:-w/2,right:w/2,top:w*.715,bottom:-w*.285})
  camera.position.set(0,22*Math.sin(tilt),22*Math.cos(tilt));camera.lookAt(0,0,0);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  c.drawImage(canvas,idx%8*N,Math.floor(idx/8)*N);data[name]=[idx++,w]
  scene.remove(pivot)
 }
 add('pine',5.1,p=>tree(p,0,0,1))
 add('ore',3.6,ore)
 add('berry',3.2,bush)
 for(let i=0;i<4;i++)add('fire'+i,5.9,p=>stove(p,i),-.38)
 add('site',3.8,p=>site(p,1))
 for(let i=1;i<5;i++)add('home'+i,i===3?7:5.8,p=>house(p,i,1),i%2?.39:-.46)
 add('loft',6,p=>house(p,1,2))
 add('lamp',3,p=>lamp(p,0,0))
 add('post',4,p=>{cyl(p,0,.65,0,.13,1.3,oak);box(p,0,1.43,0,1.3,.88,.89,red);box(p,0,1.9,0,1.4,.18,1,ice);box(p,0,1.55,.46,.9,.15,.05,dark);flag(p,.6,-.2,2.7,red)})
 add('box',3.6,p=>{box(p,0,.58,0,1.6,1,1.3,oak);box(p,0,1.1,0,1.67,.18,1.38,cut);for(let j of [-1,1])box(p,j*.52,.64,0,.14,1.2,1.46,iron);box(p,0,.68,.73,.45,.44,.1,lit);box(p,0,1.28,0,.63,.08,.48,white)})
 add('sled',3.6,p=>{for(let j of [-1,1])box(p,0,.17,.46*j,1.88,.18,.11,iron);box(p,0,.32,0,1.85,.12,1.14,oak);box(p,0,.7,0,1.38,.72,.98,cut);for(let j of [-1,1])box(p,.4*j,.72,0,.14,.76,1,red)})
 add('fence',4,p=>{for(let i of [-1,1]){box(p,1.3*i,.46,0,.18,.95,.17,oak);box(p,1.3*i,.95,0,.2,.12,.2,ice);box(p,0,.5+i*.17,0,3,.18,.12,log)}},0)
 add('green',5.6,p=>{box(p,0,.21,0,3,.44,2.1,oak);cyl(p,0,.53,0,1,2.95,0x3cd7b4,1,false,10,0,1.57);for(let j of [-1,0,1])cyl(p,j*1.41,.53,0,1.08,.1,white,1.08,false,10,0,1.57);box(p,0,1.5,0,3,.14,.73,ice);for(let j=-3;j<=3;j++)ball(p,j*.4,.54,1.1,.26,0x348546);box(p,0,.84,1.3,.75,.16,.18,red)})
 add('forge',5.7,p=>{box(p,0,.61,0,2.8,1.25,2,iron);for(let j of [-1,1]){cyl(p,j*.76,1.93,0,.5,1.93,oak,.32);cyl(p,j*.76,2.85,0,.47,.24,dark);cyl(p,j*.76,3,0,.32,.11,lit,.32,true);box(p,j*.75,.52,1.02,.78,.63,.1,lit,0,0,0,true)}box(p,0,1.26,0,3,.2,2.1,cut)})
 add('wind',6.4,p=>{cyl(p,0,1.36,0,1,2.73,white,.6);cyl(p,0,3,0,.8,.66,red,.04);for(let i=0;i<4;i++){let a=.49+i*1.57;box(p,Math.sin(a)*.79,2.74+Math.cos(a)*.79,.86,.3,1.58,.14,log,0,-a)}ball(p,0,2.74,.99,.27,red);box(p,0,.51,1,.56,1,.16,oak)},-.35)
 add('relay',6,p=>{house(p,2,1);flag(p,-1.06,1.12,3.92,red);box(p,0,1.51,1.35,1.18,.66,.14,red);box(p,0,1.52,1.45,.7,.4,.04,white)})
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  add('kid'+i+j,3.05,p=>{let a=doll(p,[0xf44923,0x268b80,0xe6638d,0xf3a523,0x476bcc][i],i===0);if(j>0)a.legs.forEach((q,k)=>q.rotation.x=(j%2?1:-1)*(k?1:-1)*.69)},[.29,1.03,1.03,2.54,2.54][j],.39)
 }
 console.log('save:'+JSON.stringify(data)+'|'+sheet.toDataURL().split(',')[1])
}
makeView(document.createElement('canvas'))
