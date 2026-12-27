import {world} from "./sim.js"
import {WebSocketServer} from "ws"
const server=new WebSocketServer({port:Number(process.argv[2]||8796),host:'127.0.0.1'})
const timer=setTimeout(()=>process.exit(),60000)
server.once('connection',client=>{
 clearTimeout(timer)
 let w,id,input={},actions=[]
 client.on('close',()=>process.exit())
 client.on('message',raw=>{
  const u=JSON.parse(raw)
  if(!w){
   w=world(true,{difficulty:u.difficulty,native:true,waitForLaunch:true,map:u.map})
   id=w.join(0,u.profile||undefined).id
   return
  }
  input=u
  if(u.action)actions.push({action:u.action,i:u.i||0})
 })
 setInterval(()=>{
  if(!w)return
  w.input(id,{...input,action:null,...actions.shift()})
  w.tick(.05)
  const ps=w.s.ps.map(({id,x,y,z,t,a,state})=>({id,x,y,z,t,a,state}))
  if(client.bufferedAmount<30000)client.send(JSON.stringify([{...w.s,ps},w.s.ps[id]]))
 },50)
})
