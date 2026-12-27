import {world,ray} from './sim.js'
import {district,localIndex} from './maps.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
for(let map=0;map<3;map++){
 const {collision,...layout}=district(map),grid=localIndex(collision)
 assert.deepEqual(layout,JSON.parse(fs.readFileSync('../native/district'+map+'.json')))
 assert(Math.abs((layout.radius/320)**2-8)<1e-6)
 const w=world(true,{native:true,map,difficulty:1}),p=w.join(0)
const cash=p.cash
w.input(p.id,{action:"buy",i:5});w.tick(.05)
assert.equal(p.cash,cash)
for(let j=0;j<20;j++){w.input(p.id,{f:1,run:true,a:0});w.tick(.05)}
assert(p.vendor&&p.bz>=-4.06)
w.input(p.id,{a:Math.PI,action:"weapon",i:0});w.tick(.05)
assert(!p.owned&&!p.vendor)
w.input(p.id,{a:0});w.tick(.05)
 for(let [action,i] of [['weapon',0],['mag',0],['ammo',1],['wing',0]]){
 w.input(0,{action,i});w.tick(.05)
 }
 for(let i=0;i<122;i++)w.tick(.05)
 assert.equal(p.state,'land')
 assert.equal(w.s.ps.length,100)
 const b=layout.blocks.find(b=>b.type==='house'&&(b.a||map===2))
 const walls=grid(b)
 const entry={x:b.x+Math.sin(b.a)*11,z:b.z+Math.cos(b.a)*11,a:b.a,y:0,v:0}
 assert(!walls.some(c=>ray(entry,c)<14))
 Object.assign(p,entry)
 w.s.ps=[p]
 w.input(0,{f:1})
 for(let i=0;i<32;i++)w.tick(.05)
 assert(Math.hypot(p.x-b.x,p.z-b.z)<2)
 console.log(map,'passed')
}
