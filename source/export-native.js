import icons from "./icons.js"
import {terrain,shop,guns,plans} from "./sim.js"
import {structure} from "./buildings.js"
import {models} from "./armory.js"
import fs from 'node:fs'
fs.writeFileSync('../native/data.json',JSON.stringify({icons,terrain,shop,guns,plans,models,parts:terrain.filter(b=>b.type==='house').flatMap(structure)}))

import {district} from './maps.js'
for(let i=0;i<3;i++){
 const {collision,...layout}=district(i)
 console.log(i,layout.blocks.length,layout.roads.length,collision.length)
 fs.writeFileSync('../native/district'+i+'.json',JSON.stringify(layout))
}
