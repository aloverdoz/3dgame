export const difficulty=[
 {delay:.86,sight:47,fire:.065,accuracy:.10,cooldown:.91,movement:.76},
 {delay:.42,sight:80,fire:.12,accuracy:.21,cooldown:.68,movement:1},
 {delay:.20,sight:120,fire:.23,accuracy:.36,cooldown:.42,movement:1.13}
]
// Rendered geometry and collision are generated from the same floor plan.
export function structure(b){
 if(b.type!=="house")return [b]
 let parts=[]
 function add(x,z,w,d,y,h,type){ parts.push({x:b.x+x,z:b.z+z,w,d,y,h,type}) }
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   add(s*4.85,k*9.3,6.3,.4,0,b.h,"wall")
   add(s*7.8,k*6.6,.4,5.4,0,b.h,"wall")
  }
  add(0,s*9.3,3.4,.4,3,b.h-3,"wall")
  add(s*7.8,0,.4,7.8,0,1.04,"sill")
  add(s*7.8,0,.4,7.8,2.4,b.h-2.4,"wall")
  add(s*3.4,s*3,2.5,1.5,0,1.23,"cover")
  add(s*4.8,0,.55,.55,0,b.h,"pillar")
 }
 add(0,0,16,19,b.h,.3,"roof")
 return parts
}
