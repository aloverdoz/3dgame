import {used,bags,models,slotCost} from './armory.js'
export const names={med:"Медсумка",bandage:"Бинт",kit:"ПШК",hammer:"Молоток",wood:"Дерево",stone:"Бетон",iron:"Железо",frag:"Граната",bomb:"Заряд"}
const ammo=["обычные","бронебойные","экспансивные"]
export function contents(p){
 const rows=[]
 for(const key of Object.keys(slotCost))if(p[key])rows.push({key,name:names[key],n:+p[key]})
 for(const [key,n] of Object.entries(p.rounds))if(n)rows.push({key,name:key.split(':')[0]+" "+ammo[key.split(':')[1]],n,loose:true})
 p.mags.forEach((m,index)=>rows.push({name:models[m.id][0]+" • магазин "+(m.n?m.n+" "+ammo[m.type]:"пуст")+(p.load===m?" (в оружии)":""),n:1,index}))
 return rows
}
export function remove(p,i,all){
 let row=contents(p)[i]
 if(!row)return
 if(row.index!=null){
  row.mag=p.mags.splice(row.index,1)[0]
  if(row.mag===p.load){p.load=null;p.clip=0;p.reload=0;row.name=row.name.replace(" (в оружии)","")}
 }else{
  if(!all)row.n=1
  const obj=row.loose?p.rounds:p
  obj[row.key]-=row.n
  if(p.hand===row.key&&!obj[row.key])p.hand="gun"
 }
 return row
}
export function collect(p,row){
 const copy={...p,mags:p.mags.slice(),rounds:{...p.rounds}}
 if(row.mag)copy.mags.push(row.mag)
 else{
  const obj=row.loose?copy.rounds:copy
  if(["hammer","kit"].includes(row.key)&&obj[row.key])return false
  obj[row.key]=(obj[row.key]||0)+row.n
 }
 if(used(copy)>bags[p.pack][0])return false
 Object.assign(p,copy)
 return true
}
export function pose(p,act,u,dt,now){
 if(p.stance==='slide'){
  if(now>=p.slideEnd)p.stance='crouch'
 }else if(act==='prone')p.stance=p.stance==='prone'?'stand':'prone'
 else if(act==='crouch'){
  if(p.stance==='stand'&&u.run&&(u.f||u.r)&&now>=p.nextSlide){
   p.stance='slide';p.slideEnd=now+.65;p.nextSlide=now+1.6
   p.slideAngle=p.a-Math.atan2(u.r||0,u.f||0)
  }else p.stance=p.stance==='crouch'?'stand':'crouch'
 }
 const height={stand:1.6,crouch:1.03,slide:.65,prone:.38}[p.stance]
 p.eye+=Math.max(-dt*6,Math.min(dt*6,height-p.eye))
 return {stand:u.run?9:6,crouch:3.1,slide:4+13*Math.max(0,p.slideEnd-now),prone:1.55}[p.stance]
}
