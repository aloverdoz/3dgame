// Настройки баланса. Имя, калибр, цена, урон, задержка, ёмкость, отдача по вертикали и горизонтали, уровень
export const models=[
 ["АК-74","5,45 × 39",400,31,.1,30,1.3,.51,0],
 ["SCAR-H","7,62 × 51",780,46,.12,20,2.1,.68,2],
 ["M16A4","5,56 × 45",560,32,.09,30,1.08,.38,1],
 ["MP5","9 × 19",350,21,.075,30,.59,.22,0],
 ["АКМ","7,62 × 39",420,39,.11,30,1.86,.75,0],
 ["G36C","5,56 × 45",610,29,.085,30,1.2,.43,1],
 ["AUG A3","5,56 × 45",620,33,.095,30,1.12,.34,2],
 ["РПК-74","5,45 × 39",750,34,.105,45,1.44,.55,2],
 ["M249","5,56 × 45",990,27,.08,100,1.62,.75,4],
 ["СВД","7,62 × 54",880,74,.42,10,3.8,.53,3],
 ["M24","7,62 × 51",920,105,1.15,5,4.55,.59,4],
 ["Сайга-12","12/70",480,88,.43,8,3.92,.93,1],
 ["Glock 17","9 × 19",170,24,.17,17,.92,.49,0],
 ["ПМ","9 × 18",90,28,.2,8,1.27,.48,0],
 ["UMP45",".45 ACP",450,28,.11,25,.89,.41,1],
 ["P90","5,7 × 28",660,19,.067,50,.51,.31,3]
]
export const bags=[[12,0,0],[18,1,200],[26,3,480],[36,6,850]]
export const slotCost={bandage:1,med:2,bomb:2,frag:1,kit:3,hammer:1,wood:.2,stone:.2,iron:.2}
export function used(p){
 return Object.entries(slotCost).reduce((n,[k,v])=>n+Math.ceil((p[k]||0)*v),0)+p.mags.length+Object.values(p.rounds).reduce((n,r)=>n+Math.ceil(r/30),0)
}
export function init(){return {mags:[],rounds:{},pack:0,mods:{},gun:0,clip:0,load:null}}
export function trade(p,key,i=0){
 const m=models[p.gun], lvl=Math.floor(p.xp.reduce((a,b)=>a+b)/300)
 let cost, slots=0, apply
 if(key==='weapon'&&models[i]){
  if(lvl<models[i][8]||p.mags.length)return false
  cost=models[i][2];apply=()=>{p.gun=i;p.mods={}}
 }else if(key==='pack'&&bags[i]&&i>p.pack&&lvl>=bags[i][1]){
  cost=bags[i][2];apply=()=>p.pack=i
 }else if(key==='mag'){
  cost=35;slots=1;apply=()=>p.mags.push({id:p.gun,n:0,type:0})
 }else if(key==='ammo'&&[0,1,2].includes(i)){
  cost=[40,90,65][i];slots=1
  let k=m[1]+':'+i;apply=()=>p.rounds[k]=(p.rounds[k]||0)+30
 }else if(['grip','silencer','optic'].includes(key)&&!p.mods[key]){
  if(key==='grip'&&[12,13].includes(p.gun))return false
  cost=150;apply=()=>p.mods[key]=true
 }else return false
 if(p.cash<cost||used(p)+slots>bags[p.pack][0])return false
 p.cash-=cost;apply();return true
}
export function reload(p,type){
 let k=models[p.gun][1]+':'+type
 let next=p.mags.find(m=>m.id===p.gun&&m.n&&m.type===type&&m!==p.load)
 if(!next)next=p.mags.find(m=>m.id===p.gun&&!m.n)
 if(!next)return false
 if(!next.n){
  if(!p.rounds[k])return false
  next.n=Math.min(p.rounds[k],models[p.gun][5]);next.type=type;p.rounds[k]-=next.n
 }
 p.load=next;p.clip=next.n;return true
}
export function shot(p,armored){
 if(!p.load?.n)return null
 const m=models[p.gun]
 p.clip=--p.load.n
 let factor=p.mods.grip?.72:1
 return {kick:m[6]*factor,drift:(Math.random()*2-1)*m[7]*factor,noise:p.mods.silencer?.4:1,damage:m[3]*(armored?[.7,.95,.48]:[1,.9,1.18])[p.load.type]}
}
