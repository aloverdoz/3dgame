import {pose,contents} from './field.js'
import {used} from './armory.js'
// Coordinates in the hangar frame, independent of the team's flight origin.
const obstacles=[[-5.84,-5.7,4.92,2.6],[-6.9,-10,5.9,3],[6.52,-11,4,2.55],[3.12,-6,.62,.62],[-3.11,-13,.62,.62]]
function walkable(x,z){
 return Math.abs(x)<8.7&&Math.abs(z)<24.9&&!obstacles.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+.34&&Math.abs(z-cz)<d/2+.34)
}
export function hangar(p,action,u,dt,now){
 const speed=pose(p,action,u,dt,now)
 const sliding=p.stance==="slide"
 const a=sliding?p.slideAngle:p.a
 const f=sliding?1:u.f||0,r=sliding?0:u.r||0
 const d=speed*dt/Math.max(1,Math.hypot(f,r))
 const x=p.bx+d*(r*Math.cos(a)-f*Math.sin(a)),z=p.bz-d*(r*Math.sin(a)+f*Math.cos(a))
 if(walkable(x,p.bz))p.bx=x
 if(walkable(p.bx,z))p.bz=z
 const dx=-5.68-p.bx,dz=-6.34-p.bz
 p.vendorDistance=Math.hypot(dx,dz)
 p.vendor=p.vendorDistance<=3.55&&p.bz>-4.4&&(-Math.sin(p.a)*dx-Math.cos(p.a)*dz)>.57*p.vendorDistance&&Math.abs(p.v)<.85
}
export function refreshBag(p){
 p.items=contents(p)
 p.slots=used(p)
}
