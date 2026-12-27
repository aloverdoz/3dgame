import {structure} from './buildings.js'
export function district(id){
 const radius=320*Math.sqrt(8), blocks=[], roads=[], collision=[], trees=[],links=[]
 let seed=762+id
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function block(type,x,z,h=12,a=0,w=16,d=19){
  const b={type,x,z,w,d,a,h,y:0}
  blocks.push(b)
  const c=Math.cos(a),s=Math.sin(a)
  if(type==='house'){
   for(const p of structure({type,x:0,z:0,h})){
    collision.push({...p,x:x+p.x*c+p.z*s,z:z-p.x*s+p.z*c,a})
   }
  }else if(type==='hangar'){
   for(let sign of [-1,1])collision.push({x:x+sign*w/2,z,w:.6,d,y:0,h})
   collision.push({x,z:z-d/2,w,d:.6,y:0,h})
  }else collision.push(b)
 }
 function route(width,...points){
  for(let n=1;n<points.length;n++){
   let [x,z]=points[n-1],[u,v]=points[n],len=Math.hypot(u-x,v-z)
   roads.push({x:(u+x)/2,z:(v+z)/2,d:len,w:width,a:Math.atan2(u-x,v-z)})
   for(let i=0;i<len;i+=15)links.push([x+(u-x)*i/len,z+(v-z)*i/len,width])
  }
 }
 if(id===0){
  block('church',0,-64,21,0,20,25)
  route(11,[-230,-815],[-172,-480],[-96,-270],[-41,-148],[-36,-74],[-15,-37],[0,-21],[0,40],[50,176],[25,320],[-35,553],[-215,849])
  route(8,[-835,205],[-462,153],[-140,44],[-45,42],[0,40],[106,64],[232,118],[547,153],[818,320])
  route(7,[0,-21],[19,-42],[46,-93],[196,-108],[548,-197],[810,-262])
  for(let i of [-1,1]){
   block('house',23*i,-8,15,.07*i);block('house',31*i,21,9,-.26*i)
   block('house',67*i,-66,12,-.16*i)
   block('house',52*i,-120,18,.4*i)
  }
  for(let i=0;i<42;i++)trees.push([(i%2?1:-1)*(10+random()*54),random()*104-87,5+random()*9])
 }else if(id===1){
  block("arch",38,-131,72,0,128,95)
  block("stack",-58,-128,117,0,12,12)
  for(let i=0;i<5;i++)block("house",-47-i*22,-81,24)
  for(let i=0;i<4;i++)block("house",67+i*22,-40,15)
  for(let i of [-1,1])block("house",i*26,25,12)
  block("tower",-213,-230,90,0,88,88);block("tower",-113,-300,98,0,88,88)
  route(14,[0,-72],[0,120],[58,264],[265,405],[335,752])
  route(13,[-861,-66],[-513,-23],[-315,-34],[0,-26],[206,-13],[485,96],[843,220])
  route(9,[-646,-542],[-378,-280],[-200,-65],[-190,85],[-404,580])
  for(let j=0;j<4;j++)route(9,[147+j*87,-678],[147+j*87,-155],[190+j*87,-20])
 }else{
  route(55,[-92,-844],[-92,844]);route(16,[-344,-11],[13,-11],[248,-49],[385,-213],[515,-566])
  route(9,[0,-689],[0,270],[58,389],[350,765])
  block("control",-39,-92,30,0,10,10)
  block("radar",64,-86,32,0,19,19)
  for(let i=0;i<4;i++)block("hangar",40+51*i,-49,14,0,40,47)
  for(let i=0;i<6;i++)block("hangar",-186-54*i,-65,15,0,40,44)
  for(let i=0;i<4;i++)block("house",34+i*27,31,6)
  for(let i=0;i<5;i++)route(8,[134,-235+i*121],[328,-195+i*112],[623,-350+i*155])
 }
 for(let j=0;j<5;j++){
  const path=[]
  for(let i=0;i<=28;i++){
   let a=i*Math.PI/14,r=(182+144*j)*(1+.08*Math.sin(a*4+j))
   let x=Math.cos(a)*r,z=Math.sin(a)*r
   if((id===1&&z<0&&x<122&&x>-288&&j<=1)||(id===2&&x<5&&x>-415)){if(path.length>1)route(8,...path);path.length=0;continue}
   path.push([x,z])
  }
  if(path.length>1)route(8,...path)
 }
 for(let j=0;j<1900;j++){
  let [x,z,w]=links[Math.floor(random()*links.length)]
  let theta=random()*Math.PI*2,r=35+random()*56
  x+=Math.sin(theta)*r;z+=Math.cos(theta)*r
  if(Math.hypot(x,z)>866||Math.hypot(x,z)<148||id===2&&x<-44&&x>-161)continue
  if(links.some(([u,v,k])=>(x-u)**2+(z-v)**2<(k/2+17)**2))continue
  if(blocks.some(b=>Math.abs(x-b.x)<b.w/2+24&&Math.abs(z-b.z)<b.d/2+26))continue
  if(j<650)block("house",x,z,6+3*Math.floor(random()*(id===2?2:5)),id===2?0:Math.round(theta*5)/5)
  else if(id===0||random()<.18)trees.push([x,z,5+random()*12])
 }
 return {id,radius,blocks,roads,trees,collision}
}
export function localIndex(list){
 let table=new Map()
 for(let b of list){
  let r=(b.w+b.d)*.5+3
  for(let x=Math.floor((b.x-r)/32);x<=Math.floor((b.x+r)/32);x++)
   for(let z=Math.floor((b.z-r)/32);z<=Math.floor((b.z+r)/32);z++){
    let key=x*1024+z
    if(!table.has(key))table.set(key,[])
    table.get(key).push(b)
   }
 }
 return p=>table.get(Math.floor(p.x/32)*1024+Math.floor(p.z/32))||[]
}
