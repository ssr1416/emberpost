const rng=Math.random
for(let seed of [13,115,60]){
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let id=0;id<16;id++){
  let s=makeGame(id),i=0
  while(!s.over&&s.t<(id===3?790:800)&&i++<17000){
   if(sorting(s))assert(chooseMail(s,choices(s)[s.sent%2]))
  if(s.pick){perk(s,s.pick[1]);continue}
   if(s.evt>=0){if(!settle(s,2))assert(settle(s,0));continue}
   if(s.body<35&&s.berry>=2)eat(s)
   let n=target(s),r=distance(n,s.p),j=s.nodes.indexOf(n)
   if(j>0&&j<5&&r<2&&cost(s,j)&&can(s,cost(s,j)))build(s,j)
   let v=r>1.02?1/r:0
   tick(s,.055,v*(n.x-s.p.x),v*(n.z-s.p.z))
   if(i%263===0)s=JSON.parse(JSON.stringify(s))
  }
  if(id===3)assert(s.saved>=6)
  else assert(s.over==='win','failed '+id+' '+goal(s)+' '+s.t)
 }
}
console.log('45 campaign / 3 endless runs passed')
for(let i=0;i<8;i++)for(let j=0;j<3;j++){
 let s=makeGame();s.evt=i;s.wood=60;s.ore=60;s.berry=60;assert(settle(s,j));assert(!settle(s,j))}
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
 let s=makeGame();s.wood=s.ore=s.berry=100
 assert(shop(s,i)&&shop(s,j));assert(!shop(s,0));assert(!shop(s,j))
 if(i===0){let n=s.berry;economy(s,18);assert(s.berry===n+3)}
 if(s.shops.includes(1)){let n=s.wood;assert(smelt(s)&&s.wood===n-4)}
 if(s.shops.includes(2)){s.t=70;let f=s.heat;tick(s,.05);assert(f-s.heat<.045)}
 if(s.shops.includes(3))assert(postage(s)[0]===4)
}
console.log('24 event choices, 6 construction pairs passed')
for(let id=4;id<16;id++){
 let s=makeGame(id),steps=0
 while(!s.over&&s.t<820){
  if(s.evt>=0){if(!settle(s,2))assert(settle(s,0));continue}
  if(sorting(s))assert(chooseMail(s,choices(s)[s.sent%2]))
  if(s.pick){perk(s,s.pick.includes(4)?4:s.pick[0]);continue}
  if(s.body<42&&s.berry>=2)eat(s)
  let n=target(s)
  if(!s.side&&resting(s)&&s.days>=2&&s.body>38&&s.heat>40){
   const j={4:0,5:2,8:4,13:0}[id]
   if(j!==undefined&&s.nodes[j].level<(id===13?2:1)&&can(s,cost(s,j))){
    n=s.nodes[j]
    if(distance(n,s.p)<2.1)build(s,j)
   }
   if(id===6||id===13)changeJob(s,2,id===6?'medic':'keeper')
   if(id===9)n=s.caches.find(c=>!c.got)||n
   if(id===11||id===12)learn(s,4)
   if(id===12)learn(s,5)
   if(id===7||id===15){
    for(let x=-18;x<=18;x++)for(let z=-13;z<=13;z++){
     if(Math.hypot(x,z)>=10&&s.outposts.length<(id===7?1:3))place(s,5,x,z)
    }
   }
   if(claim(s))console.log(id,requests[id-4][0],s.days)
  }
  let r=distance(n,s.p),j=s.nodes.indexOf(n)
  if(j>0&&j<5&&r<2&&cost(s,j)&&can(s,cost(s,j)))build(s,j)
  let v=r>1.22?1/r:0
  tick(s,.06,v*(n.x-s.p.x),v*(n.z-s.p.z))
  if(steps++%571===0)s=JSON.parse(JSON.stringify(s))
 }
 assert(s.over==='win'&&s.side&&s.score>500,'gold '+id+' '+s.over+' '+s.side)
}
console.log('12 gold routes PASS')

const records=new Set()
for(let level=0;level<16;level++)for(let n=0;n<letters({id:level});n++){
 const state=makeGame(level)
 state.days=n+1;state.sent=n;state.nodes[3].level=1;state.saved=need(state);state.caches.forEach(c=>c.got=true)
 for(let id of choices(state)){
  let s=JSON.parse(JSON.stringify(state));records.add(id)
  assert(chooseMail(s,id));assert(!chooseMail(s,id))
  let [a,b,c]=postage(s);s.p=loc(s);s.wood=a-1;s.ore=b;s.berry=c
  tick(s,.001)
  assert.equal(s.sent,n)
  s.wood++;s=JSON.parse(JSON.stringify(s))
  tick(s,.001);tick(s,.001)
  assert.equal(s.sent,n+1)
  assert.equal(s.receipts[0],id)
  assert.equal(s.wood+s.ore+s.berry,0)
 }
}
assert.equal(records.size,16)
console.log('16 replies reachable, both choices per round, exact costs / insufficient supplies / save and resume / no duplicate charges passed')
