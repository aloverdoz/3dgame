import {world,ray} from './sim.js'
import {structure,difficulty} from './buildings.js'
import assert from 'node:assert/strict'
const walls=structure({type:'house',x:32,z:32,h:5})
const line=(x,z,a)=>Math.min(...walls.map(b=>ray({x,z,y:0,a,v:0},b)))
assert.equal(line(32,32,0),Infinity)
assert.equal(line(31,31,-Math.PI/2),Infinity)
assert(line(35,32,0)<10)
for(let d=0;d<3;d++){
 let w=world(true,{native:true,difficulty:d}),p=w.join(0)
 for(let i=0;i<60;i++)w.tick(.05)
 assert.equal(w.s.ps.filter(q=>q.bot).length,99)
 const bot=w.s.ps.find(q=>q.bot)
 assert(bot.brain<=difficulty[d].delay*1.41)
 w.s.ps=[p]
 Object.assign(p,{state:'land',x:32,z:44,a:0})
 w.input(0,{f:1})
 for(let i=0;i<44;i++)w.tick(.05)
 assert(p.z<33&&p.z>30.4)
 w.input(0,{r:1})
 for(let i=0;i<40;i++)w.tick(.05)
 console.log(p.x,p.z)
 assert(p.x>38.87&&p.x<=39.18)
 console.log('Difficulty',d,'OK')
}
