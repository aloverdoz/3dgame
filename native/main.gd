extends Node3D
const D = "182435"
const M = "374758"
const L = "94acb6"
const W = "dae8e0"
const O = "fb692b"
const A = "ffc54c"
const C = "51faff"
const teams=["43ffa9","489aff","ff484e","ffd540"]
var cam=Camera3D.new()
var hud=Control.new()
var batches={}
var shapes={}
var data=JSON.parse_string(FileAccess.get_file_as_string("res://data.json"))
var gun=Node3D.new()
var hand=Node3D.new()
var troops=[]
var socket=WebSocketPeer.new()
var state={}
var me={}
var yaw=0.0
var pitch=0.0
var review=OS.get_cmdline_user_args().has("--review")
var mode=0
var root=Node3D.new()
var counter=0.0
var command=""
var index=0
var zone=Node3D.new()
var fort=Node3D.new()
var map_on=false
var menu=true
var last_stamp=""
func piece(p,s,c,k=0,r=Vector3.ZERO):
 if outfit and k!=3:k=mapped(k,6)
 if !batches.has(k): batches[k]=[]
 batches[k].append([Transform3D(Basis.from_euler(r)*Basis.from_scale(s),p),Color(c)])
func post(x,y,z,w,h,d,c,k=0,rot=0.0):
 piece(Vector3(x,y,z),Vector3(w,h,d),c,k,Vector3(0,rot,0))
func beam(a,b,w,c,k=0):
 var diff=b-a
 var q=Quaternion(Vector3.UP,diff.normalized())
 piece((a+b)*0.5,Vector3(w,diff.length(),w),c,k,q.get_euler())
func bake(node):
 for k in batches:
  var m=MultiMesh.new()
  m.transform_format=MultiMesh.TRANSFORM_3D
  m.use_colors=true
  m.mesh=shapes[k]
  m.instance_count=batches[k].size()
  for i in m.instance_count:
   m.set_instance_transform(i,batches[k][i][0])
   m.set_instance_color(i,batches[k][i][1])
  var obj=MultiMeshInstance3D.new()
  obj.multimesh=m
  node.add_child(obj)
 batches.clear()
func text3(txt,pos,size,ang=0.0,c=W):
 var t=Label3D.new()
 t.text=txt
 t.font_size=96
 t.pixel_size=size/96
 t.outline_size=0
 t.modulate=Color(c)
 t.position=pos
 t.rotation.y=ang
 root.add_child(t)
func _ready():
 seed(977)
 add_child(root)
 add_child(cam)
 cam.add_child(gun)
 add_child(fort)
 add_child(zone)
 cam.near=0.025
 cam.far=12000
 cam.fov=73
 cam.current=true
 var canvas=CanvasLayer.new()
 add_child(canvas)
 canvas.add_child(hud)
 hud.draw.connect(display)
 for k in 8:
  var mat=StandardMaterial3D.new()
  mat.vertex_color_use_as_albedo=true
  mat.roughness=0.87
  if k==3: mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
  var shape
  if k==6: shape=bevel()
  elif k==7:
   shape=SphereMesh.new()
   shape.radial_segments=9
   shape.rings=5
  elif k==0 or k==3: shape=BoxMesh.new()
  else:
   shape=CylinderMesh.new()
   shape.radial_segments=[0,8,6,0,96,7][k]
   shape.height=1
   shape.top_radius=[0,.5,.012,0,.5,.42][k]
   shape.bottom_radius=.5
  if k==6:shape.surface_set_material(0,mat)
  else:shape.material=mat
  shapes[k]=shape
 var env=Environment.new()
 env.background_mode=Environment.BG_SKY
 env.sky=Sky.new()
 var sky=ShaderMaterial.new()
 sky.shader=preload("res://horizon.gdshader")
 env.sky.sky_material=sky
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color("a7c3ff")
 env.ambient_light_energy=.63
 env.fog_enabled=true
 env.fog_light_color=Color("647dad")
 env.fog_density=.0017
 env.fog_sky_affect=.07
 env.fog_sun_scatter=.3
 env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
 env.tonemap_exposure=0.86
 env.tonemap_white=4
 env.adjustment_enabled=true
 env.adjustment_contrast=1.07
 env.adjustment_saturation=1.08
 cam.environment=env

 sun.rotation_degrees=Vector3(-29,-56,0)
 sun.light_color=Color("ffdfaa")
 sun.light_energy=1.05
 sun.shadow_enabled=true
 sun.directional_shadow_max_distance=145
 sun.shadow_bias=.045
 add_child(sun)
 initialize_maps()
 bake(root)
 rifle()
 bake(gun)
 gun.add_child(hand)
 hands()
 bake(hand)
 for i in 100:
  var guy=Node3D.new()
  add_child(guy)
  soldier(teams[i%4])
  bake(guy)
  guy.visible=false
  troops.append(guy)
 circle(40,A)
 post(0,45,0,.28,90,.28,A,3)
 bake(zone)
 extras()
 if review: capture()
 else:
  cam.position=Vector3(0,150,180)
  hud.queue_redraw()
func circle(radius,col):
 for i in 100:
  var a=TAU*i/100
  post(radius*sin(a),.13,radius*cos(a),radius*.064,.14,.18,col,3,a)
  if i%5==0: post(radius*sin(a),1.2,radius*cos(a),.11,2.4,.11,col,3)
const TITLES=["ЧЕРНОБЫЛЬ","ЧАЭС","ЗОНА 51"]
const TERRAIN=["concrete_wall_004","worn_cracked_plaster","factory_brick","rusty_painted_metal","metal_plate","denim_fabric_03","fabric_leather_01","road_damaged","grass_path_2","coast_sand_rocks_02","cracked_concrete_wall","corrugated_iron_02","pine_bark","hangar_concrete_floor","rough_concrete"]
const DENSITY=[4.,3.,2.8,2.4,.85,.39,.61,8.,13.,17.,3.,3.,2.,6.,4.]
var map_id=0
var layout={}
var cache={}
var loaded=-1
var sun=DirectionalLight3D.new()
var prop_cache={}
var actors=[]
var layer=0
var buildlist={}
var outfit=0
var point=Vector3.ZERO
func rawtex(path):
 var im=Image.load_from_file(path)
 im.generate_mipmaps()
 return ImageTexture.create_from_image(im)
func material(j):
 if cache.has(j):return cache[j]
 var mt=StandardMaterial3D.new()
 mt.vertex_color_use_as_albedo=true
 var name_="res://mats/"+TERRAIN[j]
 mt.albedo_texture=rawtex(name_+"_diff.jpg")
 mt.normal_enabled=true
 mt.normal_texture=rawtex(name_+"_nor_gl.jpg")
 mt.normal_scale=1.48
 mt.roughness_texture=rawtex(name_+"_rough.jpg")
 mt.roughness_texture_channel=BaseMaterial3D.TEXTURE_CHANNEL_RED
 mt.metallic=.55 if j in [3,4,11] else .06
 mt.uv1_triplanar=true
 mt.uv1_world_triplanar=j not in [5,6]
 mt.uv1_scale=Vector3.ONE/DENSITY[j]
 mt.texture_filter=BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
 cache[j]=mt
 return mt
func mapped(k,j):
 var idx=100+10*j+k
 if !shapes.has(idx):
  var sh=shapes[k].duplicate()
  if k==6:sh.surface_set_material(0,material(j))
  else:sh.material=material(j)
  shapes[idx]=sh
 return idx
func slab(x,y,z,w,h,d,j,tint="ffffff",rot=Vector3.ZERO,k=0):
 piece(Vector3(x,y,z),Vector3(w,h,d),tint,mapped(k,j),rot)
func skin(a,b,w,j,c="ffffff"):
 var diff=b-a
 var q=Quaternion(Vector3.UP,diff.normalized())
 piece((a+b)*.5,Vector3(w,diff.length(),w),c,mapped(1,j),q.get_euler())
func prop(n,p,s,angle=0.0,variant=-1):
 if !prop_cache.has(n):
  var document=GLTFDocument.new()
  var model=GLTFState.new()
  if document.append_from_file("res://props/"+n+"/"+n+".gltf",model)!=OK:return
  prop_cache[n]=document.generate_scene(model)
 var instance
 if variant>=0:
  var source=prop_cache[n].get_child(variant)
  instance=source.duplicate()
 else:instance=prop_cache[n].duplicate()
 root.add_child(instance)
 instance.position=p
 instance.rotate_y(angle)
 instance.scale*=s
func initialize_maps():
 kitshape()
 var leaf=QuadMesh.new()
 var mat=StandardMaterial3D.new()
 mat.vertex_color_use_as_albedo=true
 mat.albedo_texture=rawtex("res://mats/leaf.png")
 mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
 mat.alpha_scissor_threshold=.43
 mat.uv1_scale=Vector3(.442,.943,1)
 mat.cull_mode=BaseMaterial3D.CULL_DISABLED
 mat.roughness=1
 leaf.material=mat
 shapes[40]=leaf
func tree(x,z,h):
 var p=Vector3(x,0,z)
 var trunk=Vector3(.24,h*.78,.21)
 skin(p,p+trunk,.032*h,12)
 for j in 9:
  var a=j*2.4
  var twig=Vector3(cos(a)*h*.18,h*(.42+.055*j),sin(a)*h*.18)
  skin(p+trunk*(.3+.059*j),p+twig,.011*h,12)
  for m in 4:
   var tip=twig+Vector3(randf_range(-.65,.65),randf_range(-.3,.9),randf_range(-.72,.72))
   var sc=h*.265
   piece(p+tip,Vector3(sc*.64,sc,1),["b7a448","cca347","688333","a0ac4d"][m],40,Vector3(randf_range(-1.35,1.35),randf()*6,randf()*6))
func arch(x,z,r,depth,count):
 for j in count:
  var u=PI*(j+.5)/count
  var a=Vector3(0,0,u-PI/2)
  slab(x+cos(u)*r,sin(u)*r,z,r*PI/count*1.018,.57,depth,11,"e0ebfc",a)
  for s in [-1,1]:
   post_arc(x,z+s*depth*.5,r,u,count,"7d939a",.8)
   post_arc(x,z+s*depth*.5,r-1.42,u,count,"c0c6c5",.24)
   if count>25:
    post_arc(x,z+s*depth*.5,r-3,u,count,D,.65)
    beam(Vector3(x+cos(u)*r,sin(u)*r,z+s*depth*.5),Vector3(x+cos(u+PI/count)*(r-3),sin(u+PI/count)*(r-3),z+s*depth*.5),.22,L)
 if count>25:
  for i in range(-31,32):
   var xx=i*2.
   var h=sqrt(r*r-xx*xx)-.7
   slab(x+xx,h*.5,z,2.05,h,depth-.8,11,"bcc6cf")
   post(x+xx,h*.5,z+depth*.5-.34,.17,h,.18,"4b565f")
  for i in range(1,8):
   var y=i*7
   post(x,y,z+depth*.5-.12,2*sqrt(r*r-y*y)-4,.38,.48,"607181")
func post_arc(x,z,r,u,n,c,size):
 piece(Vector3(x+cos(u)*r,sin(u)*r,z),Vector3(r*PI/n*1.025,size,size),c,0,Vector3(0,0,u-PI/2))
func landmark(b):
 var x=b.x
 var z=b.z
 if b.type=="arch":
  arch(x,z,64,95,54)
  slab(x,6,z+49,71,12,4,0)
  text3("Ч А Е С    /    04",Vector3(x,7,z+51.1),4.4,0,"e4dcbd")
 elif b.type=="hangar":
  arch(x,z,20,47,24)
  for i in range(-9,10):
   var h=sqrt(400-i*i*4)
   slab(x+i*2,h/2,z-23,2,h,1,11)
  for s in [-1,1]:
   slab(x+s*15,6,z+23,9.8,12,.64,11)
   post(x+s*10,6,z+23.4,.34,12,.42,A)
   for i in 10:post(x+s*15,i*1.2,z+23.38,9.8,.11,.14,M)
  post(x,13.4,z+23,27,3,1,D)
  text3("HANGAR   /   "+str(int(x/51)+10),Vector3(x,13.4,z+23.62),1.87)
  for j in range(-3,4):
   post(x,11.8,z+j*6,32,.24,.31,D)
   post(x,11.6,z+j*6,9,.12,.19,"ffedc5",3)
 elif b.type=="church":
  slab(x,6,z,19,12,24,1,"e6d6a5")
  for s in [-1,1]:
   piece(Vector3(x+s*5,13.6,z),Vector3(11,.63,26),"30494a",0,Vector3(0,0,-.35*s))
   for j in range(-2,3):
    post(x+s*9.61,6,z+j*4, .52,12,.6,W)
    post(x+j*4,6,z+s*12.01,.71,12,.52,W)
    post(x+j*4,6,z+s*12.34,1.1,4,.21,D)
    post(x+j*4,6,z+s*12.54,.12,4,.13,W)
   for y in [1,9,11.7]:post(x,y,z,20,.43,25,W)
  for pos in [Vector3(x,13,z-2),Vector3(x,10,z+10),Vector3(x-6,11,z+8),Vector3(x+6,11,z+8)]:
   var r=3.9 if pos.x==0 else 1.65
   var h=10 if pos.z>z and pos.x==0 else 5
   piece(pos+Vector3.UP*h*.5,Vector3(2*r,h,2*r),"ebe5c6",1)
   for i in 8:
    var a=i*PI/4
    piece(pos+Vector3(sin(a)*r,h*.55,cos(a)*r),Vector3(r*.41,h*.6,.24),D,0,Vector3(0,a,0))
   piece(pos+Vector3.UP*h,Vector3(2*r+.6,.53,2*r+.6),W,1)
   piece(pos+Vector3.UP*(h+r*.54),Vector3(r*2.33,r*1.6,r*2.33),"b28535",7)
   piece(pos+Vector3.UP*(h+r*1.33),Vector3(r*1.95,r*1.65,r*1.95),"dbad49",2)
   piece(pos+Vector3.UP*(h+2.23*r),Vector3(.18,2.6,.18),A)
   piece(pos+Vector3.UP*(h+2.43*r),Vector3(1.63,.18,.18),A)
 elif b.type=="stack":
  slab(x,54,z,11,108,11,4,"999998",Vector3.ZERO,1)
  for i in 14:
   post(x,6+i*7.9,z,13,1,13,D,1)
   post(x,7+i*7.9,z,13,.24,13,O,1)
   for j in 8:
    var a=TAU*j/8
    var u=Vector3(x+cos(a)*7,2+i*7.9,z+sin(a)*7)
    var c="b54d29" if i%2 else W
    piece(u,Vector3(.62,8,.62),c)
    beam(u-Vector3.UP*4,Vector3(x+cos(a+.785)*7,u.y+4,z+sin(a+.785)*7),.38,c)
 elif b.type=="tower":
  for i in 24:
   var r=58+31*pow((i-16.)/16.,2)
   slab(x,2+i*4,z,r,4.4,r,0,"d7c8b3",Vector3.ZERO,4)
 elif b.type=="control":
  slab(x,13,z,9,26,10,0)
  for y in [5,10,15,20,24]:post(x,y,z,10,.63,11,"765f47")
  post(x,26,z,16,2,16,D,1)
  post(x,28,z,15.8,3,15.8,"274659",1)
  for j in 16:post(x+7.82*sin(j*TAU/16),28,z+7.82*cos(j*TAU/16),.24,3.8,.24,L)
  post(x,30,z,17,1,17,W,1)
  for i in 5:post(x+i-2,33,z, .14,6+i,.14,D)
 elif b.type=="radar":
  for s in [-1,1]:
   for k in [-1,1]:
    post(x+7*s,10,z+7*k,.93,20,.93,L)
    beam(Vector3(x+7*s,0,z+7*k),Vector3(x-7*s,20,z+7*k),.52,D)
    beam(Vector3(x+7*s,0,z+7*k),Vector3(x+7*s,20,z-7*k),.52,D)
  post(x,20,z,23,1.1,23,M,1)
  post(x,29,z,22,22,22,"edf1ed",7)
func tenement(b,detail):
 var x=b.x
 var z=b.z
 var h=b.h
 var style=posmod(int(abs(x+z)*1.3),3)
 var outer=2 if map_id==0 and style!=2 else (1 if map_id==0 else 0)
 var tone=["f2efda","c9c4ac","fffcef"][style]
 var panel=["617b74","913d2f","717a7a"][style] if map_id==0 else ["34556a","9a4026","cbbe97"][style]
 for s in [-1,1]:
  slab(0,(h+3)*.5,s*9.31,16,h-3,.42,outer,tone)
  slab(s*7.8,(h+2.4)*.5,0,.4,h-2.4,19,outer,tone)
  slab(s*7.8,.52,0,.4,1.04,8,10)
  for t in [-1,1]:
   slab(s*4.85,1.5,t*9.3,6.3,3,.44,outer,tone)
   slab(s*7.8,1.2,t*6.6,.4,2.4,5.4,outer,tone)
  slab(3.4*s,.615,s*3,2.5,1.23,1.5,4)
  slab(s*4.8,h*.5,0,.55,h,.55,10)
  slab(s*8.01,1,0,.6,.16,8,0)
  slab(0,3.14,s*9.89,4.52,.23,1.92,10)
  if !detail:
   for j in range(4,int(h),3):
    post(0,j+.4,s*9.59,14.4,1.54,.12,"283438")
    post(s*8.05,j+.4,0,.12,1.54,17,"283438")
   continue
  for t in [-1,1]:
   slab(t*1.83,1.53,s*9.67,.31,3,.29,10)
   slab(t*4.94,.39,s*9.6,6,.76,.19,10)
   slab(t*5.13,1.91,s*9.6,2.92,1.5,.1,11)
   post(t*5.13,2.74,s*9.7,3.24,.15,.41,M)
   post(t*5.13,1.11,s*9.7,3.24,.15,.41,M)
   for i in [-1,1]:post(t*5.13+i*1.48,1.91,s*9.7,.11,1.74,.22,D)
  post(s*7.52,h*.5,9.78,.16,h,.16,"634939",1)
  for j in range(4,int(h),3):
   var y=j+.58
   for k in range(-2,3):
    var col=["344149","172328","4d6061","263739","1a232b"][posmod(k+j+style,5)]
    var u=k*2.99
    var g=s*9.60
    post(u,y,g,2.18,1.88,.18,"272828")
    post(u,y,g+s*.1,1.89,1.66,.08,col)
    post(u,y,g+s*.16,.096,1.75,.066,"b6ad98")
    post(u,y+.36,g+s*.16,1.97,.087,.07,"b6ad98")
    post(u,y-.96,g+s*.13,2.27,.13,.46,"dad2b7")
    post(s*8.09,y,u*1.19,.15,1.95,2.47,col)
    post(s*8.23,y,u*1.19,.18,1.95,.11,L)
    post(s*8.14,y-1,u*1.19,.42,.13,2.67,W)
    if map_id==0 and abs(k)==1:
     slab(u,y-1.11,s*10.31,3.01,.22,1.71,10)
     slab(u,y-.62,s*11,2.88,.87,.1,11,panel)
     post(u,y-.056,s*11,3.04,.077,.085,D)
     for t in [-1,1]:
      post(u+t*1.4,y-.55,s*11,.07,1.13,.07,M)
      post(u+t*1.4,y-.056,s*10.33,.07,.09,1.32,M)
    elif map_id>0:
     post(u,y-1.33,s*9.63,3.03,.49,.25,panel)
   for k in [-1,1]:
    if map_id!=0 or j%2==0:
     hull(s*8.36,y-.41,k*4.41,.84,.86,1.5,"b6b5a0")
     for q in range(7):post(s*8.79,y-.7+q*.087,k*4.41,.06,.035,1.18,D)
  for k in range(1,int(h),2):post(7.52*s,k,9.78,.25,.074,.25,D)
  post(s*4.72,2.91,0,.23,.13,17.4,M)
  post(s*4.72,2.84,0,.21,.03,3,"fff8c5",3)
  for k in [-1,1]:
   for i in range(3):post(s*7.25,2.8+.16*i,k*4.5,.13,.14,8.85,"855032",1)
  slab(s*4,h+1,2,2.46,2,3.3,2)
  post(s*4,h+2.05,2,2.72,.27,3.45,D)
  post(s*4,h+3.68,2,.08,4,.08,D)
  for i in range(5):post(s*4,h+4.41+i*.24,2,2.4,.046,.048,M)
  if map_id==1:
   post(s*7.64,h*.5,9.94,.32,h,.39,O)
   post(s*7.64,h*.5,-9.94,.32,h,.39,O)
 slab(0,h+.1,0,16.9,.45,19.7,10)
 slab(0,.026,0,16,.049,19,13)
func stream(pos,force=false):
 if !force and point.distance_to(pos)<42:return
 point=pos
 var ids={}
 for i in layout.blocks.size():
  var b=layout.blocks[i]
  if b.type!="house":continue
  var r=Vector2(pos.x-b.x,pos.z-b.z).length()
  if r>620:continue
  var near=r<128
  var code=i*2+int(near)
  ids[code]=true
  if buildlist.has(code):continue
  var n=Node3D.new()
  root.add_child(n)
  n.position=Vector3(b.x,0,b.z)
  n.rotation.y=b.a
  buildlist[code]=n
  tenement(b,near)
  bake(n)
  if near:
   sign3(n,["ВХІД","БЛОК","UNIT"][map_id]+"   "+str(i+1),Vector3(0,3.59,9.64),.4,"fff5cf")
 for code in buildlist.keys():
  if !ids.has(code):
   buildlist[code].queue_free()
   buildlist.erase(code)
func panel(mesh,pts):
 for i in range(1,pts.size()-1):
  tri(mesh,pts[0],pts[i],pts[i+1])
  tri(mesh,pts[0],pts[i+1],pts[i])
func wing(node,pts,thickness,color):
 var mesh=SurfaceTool.new()
 mesh.begin(Mesh.PRIMITIVE_TRIANGLES)
 var top=[]
 for v in pts:top.append(v+thickness)
 panel(mesh,pts)
 panel(mesh,top)
 for i in pts.size():
  var k=(i+1)%pts.size()
  panel(mesh,[pts[i],pts[k],top[k],top[i]])
 var obj=MeshInstance3D.new()
 obj.mesh=mesh.commit()
 var mat=StandardMaterial3D.new()
 mat.albedo_color=Color(color)
 mat.roughness=.54
 mat.metallic=.24
 obj.material_override=mat
 node.add_child(obj)
func jet(x,z,rot):
 var obj=Node3D.new()
 root.add_child(obj)
 obj.position=Vector3(x,.08,z)
 obj.rotation.y=rot
 for s in [-1,1]:
  wing(obj,[Vector3(.32*s,1.96,-4.78),Vector3(6.7*s,1.72,1.64),Vector3(6.6*s,1.71,2.52),Vector3(s*1,1.85,3.54)],Vector3.UP*.14,"546570")
  wing(obj,[Vector3(s*1.1,1.89,3.59),Vector3(s*4.44,1.96,5.25),Vector3(s*4.27,1.94,6.45),Vector3(s*.87,1.83,6.6)],Vector3.UP*.11,"3b4650")
  wing(obj,[Vector3(s*1.1,1.94,2.08),Vector3(s*2.08,4.68,4.4),Vector3(s*2.1,4.59,5.93),Vector3(s*1.14,1.92,5.3)],Vector3.RIGHT*.133*s,"303e49")
  beam(Vector3(s*2.132,4.54,4.35),Vector3(s*2.16,4.48,5.94),.121,A)
  beam(Vector3(s*1.96,4.06,5.53),Vector3(s*1.73,3.38,4.45),.09,W)
  beam(Vector3(s*1.95,4.06,5.27),Vector3(s*1.72,3.38,4.19),.084,W)
  beam(Vector3(6.64*s,1.789,1.13),Vector3(6.64*s,1.794,2.82),.11,D,1)
  post(s*6.66,1.82,1.26,.084,.085,.36,C if s==1 else O,3)
  hull(s*1.07,1.71,.66,1.24,1.05,7.36,"495963")
  hull(s*1.07,1.73,-3.04,1.04,.89,.16,"0f141a")
  beam(Vector3(.81*s,1.87,-1),Vector3(.81*s,1.87,4.88),1.46,"4f5c69",1)
  for j in 9:
   beam(Vector3(.81*s,1.87,4.73+j*.106),Vector3(.81*s,1.87,4.85+j*.106),1.38-.036*j,"2c3032" if j%2 else D,1)
  for j in 9:
   hull(1.17*s,2.303,-.51+.15*j,.53,.083,.086,D)
  post(s*1.66,1.61,-2.61,.043,.15,.41,A)
  for j in 8:post(s*1.693,1.91,-2.27+j*.057,.021,.111,.023,D)
  beam(Vector3(s*1.34,.455,1.2),Vector3(s*.97,1.62,1.44),.141,L,1)
  beam(Vector3(s*1.23,.54,1.15),Vector3(s*1.24,1.59,2.52),.096,M,1)
  beam(Vector3(s*1.2,.426,1.2),Vector3(s*1.51,.426,1.2),.844,"131919",1)
  beam(Vector3(s*1.496,.426,1.2),Vector3(s*1.52,.426,1.2),.42,L,1)
  beam(Vector3(s*1.518,.426,1.2),Vector3(s*1.54,.426,1.2),.23,M,1)
  hull(s*1.65,1.04,1.3,.064,.66,.85,"5b6568")
  for j in 2:
   var xx=s*(3.28+j*1.38)
   hull(xx,1.62,1,.083,.57,1.74,M)
   beam(Vector3(xx,1.31,-.5),Vector3(xx,1.31,2.47),.26,L,1)
   piece(Vector3(xx,1.31,-.73),Vector3(.255,.5,.255),D,2,Vector3(-PI/2,0,0))
   post(xx,1.33,2.21,.055,.59,.56,D)
 beam(Vector3(0,1.86,-4.2),Vector3(0,1.8,4.88),1.81,"576370",1)
 piece(Vector3(0,1.85,-6.14),Vector3(1.81,4.3,1.81),"758492",2,Vector3(-PI/2,0,0))
 beam(Vector3(0,1.85,-8.17),Vector3(0,1.85,-8.71),.029,D,1)
 piece(Vector3(0,2.39,-2.63),Vector3(1.42,1.25,4.65),"485765",7,Vector3(.101,0,0))
 piece(Vector3(0,2.545,-3.11),Vector3(1.31,1.33,3.42),"18232e",7,Vector3(.124,0,0))
 for j in [-1,1]:
  beam(Vector3(j*.55,2.58,-4),Vector3(j*.59,2.76,-1.74),.074,"485863")
  beam(Vector3(j*.59,2.76,-1.74),Vector3(0,3,-1.97),.082,M)
 post(0,.891,-4.8,.14,1.41,.14,L)
 beam(Vector3(0,.63,-4.75),Vector3(0,1.22,-3.8),.093,D,1)
 beam(Vector3(-.11,.34,-4.8),Vector3(.11,.34,-4.8),.68,"15191c",1)
 beam(Vector3(-.121,.34,-4.8),Vector3(.121,.34,-4.8),.37,L,1)
 bake(obj)
func airfield():
 for j in 10:
  var x=-121+j*15
  slab(x,1.1,-142,14.61,2.24,5.3,11)
  for s in [-1,1]:post(x+s*7,1.1,-139.2,.45,2.22,.19,D)
 for i in range(40):
  var z=i*11.-207
  for s in [-1,1]:
   post(-92+s*26,.18,z,.12,.38,.12,M)
   post(-92+s*26,.36,z,.14,.23,.14,A,3)
   post(-92+s*13,.068,z,.48,.033,6.26,"181b1a")
 for i in range(6):
  var x=-26+i*7
  for j in [1,2]:post(x,.07,10+j*.53,6.99,.016,.15,A)
 for j in 11:
  var x=11+j*6
  post(x,.064,5,.23,.012,9.37,A)
  slab(x,.49,9.63,5.75,.97,.45,10)
  post(x,.74,9.87,5.61,.27,.11,"b24e22")
 for j in [-1,1]:
  for i in 12:
   var x=39+j*11
   post(x,.078,-36+i*2.48,.21,.03,1.31,A)
 for i in range(9):
  var x=26+i*.95
  piece(Vector3(x,.098,-12),Vector3(.38,.05,1.22),A,0,Vector3(0,.58,0))
 for i in range(8):
  var x=-21+i*9
  var z=53 if i%2 else 66
  slab(x,1.44,z,7,2.88,12,11,"afa389")
  post(x,2.96,z,7.35,.27,12.23,"504742")
 for j in 4:
  var x=-56+j*12
  slab(x,5,-122,10,10,10,0,"c4af97",Vector3.ZERO,1)
  post(x,9,-122,10.22,.69,10.22,O,1)
  post(x,10,-122,10.84,.49,10.84,D,1)
 prop("old_military_compressor",Vector3(31,.088,-17),1.47,.36)
 prop("old_military_crate",Vector3(33,.075,-10),1.16,.52)
func prepare(which):
 if loaded==which:return
 if loaded!=-1:
  for child in root.get_children():child.free()
  buildlist.clear()
 map_id=which
 loaded=which
 layout=JSON.parse_string(FileAccess.get_file_as_string("res://district%d.json"%which))
 seed(29413+which)
 var radius=layout.radius
 var env=cam.environment
 env.fog_light_color=Color(["909a90","7b939f","977c68"][which])
 env.ambient_light_color=Color(["d3ddf2","bed1e8","e1dbcf"][which])
 env.ambient_light_energy=.48
 env.tonemap_mode=Environment.TONE_MAPPER_ACES
 env.tonemap_exposure=.891
 env.adjustment_contrast=1.02
 env.adjustment_saturation=.94
 sun.rotation_degrees=Vector3(-32,-36 if which==0 else -53,0)
 sun.light_color=Color(["ffdc9e","fff2d6","ffd29f"][which])
 sun.light_energy=1.22
 ground(radius,which)
 piece(Vector3(0,-210,0),Vector3(radius*2,418,radius*2),"455468",2,Vector3(PI,0,0))
 for j in 97:
  var a=TAU*j/97
  var r=randf_range(1380,1800)
  var ht=randf_range(130,470) if which==2 else randf_range(60,186)
  piece(Vector3(sin(a)*r,-45,cos(a)*r),Vector3(535,ht,432),"a16d52" if which==2 else "3b584b",5,Vector3(randf_range(-.71,.71),a,randf_range(-.51,.51)))
 for i in layout.roads.size():
  var road=layout.roads[i]
  var a=road.a
  var v=Vector3(0,a,0)
  var m=Basis.from_euler(v)
  var h=(i%20)*.001
  var p=Vector3(road.x,h,road.z)
  slab(p.x,h-.055,p.z,road.w,.108,road.d+.29*road.w,7 if road.w<20 else 13,"ffffff",v)
  if p.length()>450:continue
  for k in [-1,1]:
   var edge=p+m*Vector3(k*(road.w*.5-.3),.015,0)
   piece(edge,Vector3(.126,.012,road.d),"e8dbbd",0,v)
   if road.w<18:
    piece(p+m*Vector3(k*(road.w*.5+.64),.023,0),Vector3(1.65,.095,road.d),"a6a090",0,v)
  for j in range(-int(road.d/2),int(road.d/2),7):
   piece(p+m*Vector3(0,.026,j),Vector3(.14 if road.w<20 else .82,.015,2.57),"d8cda3",0,v)
 scatter()
 for b in layout.blocks:
  if b.type!="house":landmark(b)
 for a in layout.trees:
  if Vector2(a[0],a[1]).length()<375:tree(a[0],a[1],a[2])
 if which==0:
  for i in 28:
   tree((-1 if i%2 else 1)*randf_range(6.7,10.8),randf_range(-29,46),randf_range(7,15))
  for i in 5:prop("street_lamp_01",Vector3(6.3,.07,32-i*14),1.4,PI*.5)
  for k in [-1,1]:
   for i in range(16):
    var p=Vector3(k*randf_range(6.17,11.43),.02,randf_range(-35,28))
    prop("shrub_02",p,randf_range(.66,1.55),i,i%4)
 elif which==1:
  industry()
  for s in [-1,1]:
   for i in 9:
    var z=63-i*15
    for j in [-1,1]:slab(s*12+j*1.2,2.52,z,.47,5.2,.52,10)
    slab(s*12,5.21,z,3.51,.44,.72,0)
    for j in [-1,1]:
     post(s*12+j*.64,6,z,.9,1,1,"907855",1)
     skin(Vector3(s*12+j*.64,6,z),Vector3(s*12+j*.64,6,z-15),.95,3)
  for i in range(7):prop("street_lamp_01",Vector3(-8,0,39-i*18),1.3)
 else:
  airfield()
  slab(79,-.009,-41,205,.055,137,13,"c8c0af")
  bake(root)
  for j in 3:jet(39+j*48,-17+3*j,2.66+j*.27)
  for j in 12:
   post(16+j*4,.051,-1,2,.022,.18,A)
   post(-7,.06,4*j-42,.19,.021,2,A)
 for j in range(68):
  var x=[6.32,7.88,10.0][which]*(-1 if j%2 else 1)+randf_range(-.56,1.35)
  prop("grass_medium_01",Vector3(x,.06,randf_range(-26,22)),randf_range(.76,1.63),j,j%6)
 prop("old_military_compressor",Vector3(-7.3,.097,3.9),1.32,.54)
 prop("old_military_crate",Vector3(-4.3,.075,4.4),1.53,.1)
 prop("old_military_crate",Vector3(-4.15,.576,4.35),1.35,.61)
 bake(root)
 stream(Vector3.ZERO,true)

func ground(radius,which):
 var shader=ShaderMaterial.new()
 var j=[8,14,9][which]
 shader.shader=preload("res://soil.gdshader")
 shader.set_shader_parameter("gravel",material(j).albedo_texture)
 shader.set_shader_parameter("grain",material(j).normal_texture)
 shader.set_shader_parameter("overlay",material([12,13,14][which]).albedo_texture)
 shader.set_shader_parameter("tint",Color(["8c995f","757b7c","edb680"][which]))
 shader.set_shader_parameter("urban",1. if which==1 else 0.)
 var mesh=CylinderMesh.new()
 mesh.radial_segments=128
 mesh.height=1
 mesh.material=shader
 shapes[51]=mesh
 post(0,-1.035,0,2*radius+3,2,2*radius+3,W,51)
func industry():
 for s in [-1,1]:
  for j in 17:
   var z=63-8*j
   for i in [0]:
    var x=s*(16+i*10)
    slab(x,1.81,z,.19,3.8,.19,3)
    for k in 6:post(x,1.12+.474*k,z-4,.044,.039,8,"433d36")
    slab(x,.52,z-4,.26,1.11,8,10,"aaa59d")
   for k in [-1,1]:
    post(s*12+k*.65,6,z,.26,1.16,1.16,"695744",1)
    for q in 2:
     var p=Vector3(s*8.26,0,z+q*4)
     piece(p+Vector3.UP*.43,Vector3(.32,.82,3.95),"9a9587",mapped(6,10))
     piece(p+Vector3.UP*.72,Vector3(.38,.14,3.69),"bd7627",0)
  for j in 11:
   var x=s*(129+randf()*70)
   var z=-80-randf()*110
   var h=randf_range(12,21)
   slab(x,h/2,z,12,h,12,11,"c7cac8",Vector3.ZERO,1)
   post(x,h,z,12.4,.51,12.4,M,1)
   post(x,h+.5,z,12,1.42,12,"704f39",2)
   post(x,h*.75,z,12.21,.86,12.21,"82543e",1)
  for i in 4:
   var x=s*56
   var z=31+i*30
   slab(x,3,z,14,6,21,11)
   slab(x,6.35,z,14.7,.74,22,10)
   for k in range(10):post(x+s*7.04,3,z+2*k-9,.31,5.6,.24,M)
 for i in 6:
  var x=-76+i*26
  var z=-47
  for s in [-1,1]:
   slab(x+8*s,4.2,z,1.2,8.4,1.2,0)
   beam(Vector3(x+8*s,8.4,z),Vector3(x-8*s,11.3,z),.31,M)
  slab(x,9.78,z,26.06,2.54,3.31,11,"818586")
  post(x,9.87,z+1.71,25.89,.76,.14,"344652")
  for k in range(8):post(x-12+3.32*k,9.87,z+1.82,.095,.8,.14,L)
  post(x,8.45,z+1.73,26,.36,.15,"87573d")
  skin(Vector3(x-13,11.62,z),Vector3(x+13,11.62,z),.86,3)
 for i in range(-2,3):
  var x=i*8.
  slab(x,3.43,-71,7.99,6.86,8,0,"a6a9a7")
  slab(x,2.2,-66.87,5.1,4.5,.19,11,"766b54")
  post(x,4.68,-66.6,5.6,.19,.19,A)
 for j in range(4):
  var x=24+j*23
  slab(x,6,-58,17,12,14,0,"b4b1a3")
  slab(x,12.11,-58,18,.55,15,3)
  for y in range(2,12,3):post(x,y,-50.6,15,1.82,.35,"282f36")
  for k in range(10):post(x-7+k*1.51,6,-50.36,.16,12,.21,L)
 for i in range(4):
  var v=Vector3(-29,0,19+i)
  prop("old_military_crate",v,1.52,i*.3)
 prop("old_military_compressor",Vector3(-22.2,.12,18.42),1.25,1.2)
 lamp(root,Vector3(-24.4,2.8,19.5),"e59d6c",4.41,8.)
 lamp(root,Vector3(-29,2.6,20),"97c6eb",3.77,6.)
 for j in 1:
  slab(-21.75,1.42,16.04+j*.04,3.8,2.84,.36,11,"999e9e")
  for i in 4:
   post(-23.1+i*.89,1.46,16.31,.84,2.23,.09,"364752")
   for k in 6:
    post(-23.1+i*.89,.66+.087*k,16.39,.68,.045,.066,D)
   post(-23.1+i*.89,2.04,16.4,.51,.28,.13,D)
   post(-23.1+i*.89,2.04,16.48,.43,.21,.03,"8ab6a9",3)
  post(-21.75,2.81,16.49,3.96,.11,.08,"ffcd76",3)
 sign3(root,"БЛОК   /   02",Vector3(-26,4.92,15.98),.59,"ded0a4")
 for j in 3:
  skin(Vector3(-33,3.58+j*.23,16.16),Vector3(-20,3.58+j*.23,16.16),.176,3)
 for s in [-1,1]:
  post(-26+s*1.93,1.48,16.08,.29,2.96,.29,"c77d27")
  for i in 8:post(-26+s*1.93,.16+i*.36,16.09,.31,.16,.31,D)
  post(-26+s*1.93,.071,20,.102,.016,8,"d9b752")

func indoors(x,z):
 for b in layout.blocks:
  if absf(x-b.x)>b.w+b.d or absf(z-b.z)>b.w+b.d:continue
  var v=Vector2(x-b.x,z-b.z).rotated(b.a)
  if absf(v.x)<=b.w*.5+1 and absf(v.y)<=b.d*.5+1:return true
 return false
func scatter():
 var rng=RandomNumberGenerator.new()
 rng.seed=28974223
 for j in 170:
  var a=rng.randf()*TAU
  var d=rng.randf_range(86,472)
  var p=Vector3(sin(a)*d,0,cos(a)*d)
  if map_id==2:
   if p.x<-146 or p.x>249:
    for k in 4:
     var size=rng.randf_range(5,42)
     piece(p+Vector3(rng.randf_range(-6,6),-.6,rng.randf_range(-6,6)),Vector3(size,size*.39,size*.82),"ba7048",5,Vector3(.3,a,.09))
  else:
   if map_id==1 and d<165:continue
   for k in range(9):
    var dx=rng.randf_range(-28,28)
    var dz=rng.randf_range(-28,28)
    var h=rng.randf_range(4,17)
    var t=p+Vector3(dx,0,dz)
    if abs(t.x)<20:continue
    piece(t+Vector3(0,h*.36,0),Vector3(.43,h*.71,.48),"453a2b",1)
    for m in 3:
     var c=["263726","303e29","343d26","303b2b"][rng.randi()%4]
     piece(t+Vector3(m-1,h*(.53+.12*m),0),Vector3(h*(.83-.18*m),h*.65,h*(.78-.14*m)),c,2,Vector3(.01,m,.06))
 for i in 320:
  var x=rng.randf_range(7.5,35)*(1 if i%2 else -1)
  var z=rng.randf_range(-95,47)
  var h=rng.randf_range(.13,.5)
  if map_id==2 and x>=0 or indoors(x,z):continue
  for j in 13:
   var dx=rng.randf_range(-.32,.32)
   piece(Vector3(x+dx,h*.36,z+rng.randf_range(-.38,.38)),Vector3(.045,h,.072),["787139","96915c","6b743a"][j%3],2,Vector3(dx,j,rng.randf_range(-.6,.6)))
func bevel():
 var surf=SurfaceTool.new()
 surf.begin(Mesh.PRIMITIVE_TRIANGLES)
 var rings=[]
 for k in 4:
  var r=.43 if k==0 or k==3 else .5
  var h=[-.5,-.41,.41,.5][k]
  var arr=[]
  for a in [Vector2(-1,-.74),Vector2(-.74,-1),Vector2(.74,-1),Vector2(1,-.74),Vector2(1,.74),Vector2(.74,1),Vector2(-.74,1),Vector2(-1,.74)]:
   arr.append(Vector3(a.x*r,h,a.y*r))
  rings.append(arr)
 for j in 8:
  var l=(j+1)%8
  for k in 3:
   var a=rings[k][j]
   var b=rings[k][l]
   var c=rings[k+1][l]
   var d=rings[k+1][j]
   tri(surf,a,b,c)
   tri(surf,c,d,a)
  tri(surf,Vector3(0,.5,0),rings[3][j],rings[3][l])
  tri(surf,Vector3(0,-.5,0),rings[0][l],rings[0][j])
 return surf.commit()
func tri(surf,a,b,c):
 var n=(c-a).cross(b-a).normalized()
 for pt in [a,b,c]:
  surf.set_normal(n)
  surf.add_vertex(pt)
func hull(x,y,z,w,h,d,c,rot=Vector3.ZERO):
 piece(Vector3(x,y,z),Vector3(w,h,d),c,6,rot)
func kitshape():
 var cloth=ShaderMaterial.new()
 cloth.shader=preload("res://camo.gdshader")
 cloth.set_shader_parameter("fabric",rawtex("res://mats/denim_fabric_03_diff.jpg"))
 for i in [1,6,7]:
  var mesh=shapes[i].duplicate()
  if i==6:mesh.surface_set_material(0,cloth)
  else:mesh.material=cloth
  shapes[70+i]=mesh
 for i in [81,87]:
  var lens=StandardMaterial3D.new()
  lens.albedo_color=Color("89543a")
  lens.roughness=.114
  lens.metallic=.61
  var g=shapes[i-80].duplicate()
  g.material=lens
  shapes[i]=g
func suit(x,y,z,w,h,d,k=7,rot=Vector3.ZERO):
 piece(Vector3(x,y,z),Vector3(w,h,d),"ffffff",70+k,rot)
func joint(a,b,w,c,j=1):
 beam(a,b,w,c,j)
func soldier(c):
 var black="282d30"
 var rubber="444641"
 var nylon="746a4e"
 var trim="928265"
 var green="5d6550"
 var dark="414439"
 for s in [-1,1]:
  var ankle=Vector3(s*.191,.119,s*.192)
  var knee=Vector3(s*.159,.499,s*.146-.125)
  var hip=Vector3(s*.106,.91,s*.036)
  var foot=ankle+Vector3(s*.017,0,-.049)
  var tilt=Vector3(0,-.23*s,0)
  piece(foot-Vector3.UP*.071,Vector3(.158,.081,.303),black,6,tilt)
  piece(foot-Vector3.UP*.024,Vector3(.153,.132,.297),rubber,6,tilt)
  piece(ankle+Vector3.UP*.04,Vector3(.141,.206,.187),nylon,6,tilt)
  for j in 5:piece(ankle+Vector3(0,.068-.014*j,-.088-.004*j),Vector3(.109,.006,.02),black,0,tilt)
  joint(ankle+Vector3.UP*.094,knee,.141,W,71)
  joint(knee,hip,.201,W,71)
  piece(knee,Vector3(.184,.193,.18),W,77)
  for j in range(5):
   piece(knee.lerp(ankle,.15+j*.097),Vector3(.171,.086,.174),W,77,Vector3(s*.34,.15,j%3*.17))
  piece(knee+Vector3(0,0,-.081),Vector3(.153,.176,.085),dark,6)
  piece(knee+Vector3(0,.011,-.11),Vector3(.131,.125,.061),nylon,6)
  for j in 3:piece(knee+Vector3(0,.032-j*.022,-.143),Vector3(.077,.006,.009),dark)
  for t in [.26,.61]:piece(hip.lerp(knee,t),Vector3(.225,.037,.239),rubber,1)
  var leg=hip.lerp(knee,.41)
  piece(leg+Vector3(s*.099,.009,0),Vector3(.087,.174,.179),W,76)
  piece(leg+Vector3(s*.113,.078,0),Vector3(.083,.059,.179),green,6)
 suit(0,.91,.01,.429,.31,.324)
 suit(0,1.229,-.028,.45,.67,.316,6,Vector3(-.14,0,0))
 hull(0,1.009,0,.477,.096,.367,dark)
 hull(0,1.011,-.182,.087,.065,.028,black)
 for s in [-1,1]:
  hull(s*.227,1.016,0,.118,.145,.164,nylon)
  hull(s*.231,1.068,-.006,.125,.053,.174,green)
  for i in 3:hull(s*.176,1.207+i*.062,.174,.11,.041,.14,dark)
 # Layered plate carrier and webbing
 hull(0,1.287,-.06,.477,.442,.361,green,Vector3(-.13,0,0))
 hull(0,1.322,-.197,.398,.333,.143,nylon,Vector3(-.17,0,0))
 hull(0,1.269,.209,.41,.526,.229,dark)
 suit(0,1.284,.283,.381,.46,.206,6)
 hull(0,1.23,.359,.304,.212,.08,green)
 for j in 4:
  hull(0,1.13+j*.047,.404,.298,.021,.01,trim)
 for j in 5:
  hull(0,1.207+j*.048,-.271-j*.006,.373,.027,.014,green)
  for i in 7:post(-.159+i*.052,1.211+j*.048,-.28-j*.006,.004,.03,.004,trim)
 hull(0,1.412,-.305,.191,.069,.021,black)
 for i in 3:piece(Vector3(-.05+i*.05,1.41,-.321),Vector3(.022,.035,.009),c,3,Vector3(0,0,.44))
 for s in [-1,1]:
  hull(.165*s,1.476,-.169,.076,.157,.194,dark,Vector3(-.51,0,.18*s))
  hull(.162*s,1.457,-.265,.082,.043,.034,trim)
 for j in 3:
  var x=-.121+j*.121
  hull(x,1.214,-.299,.105,.161,.064,black,Vector3(.03,0,.06))
  suit(x,1.167,-.294,.121,.156,.114,6)
  for i in 3:post(x,1.13+i*.04,-.354,.107,.019,.009,nylon)
  hull(x,1.233,-.355,.019,.073,.011,dark)
 # Helmet, respirator, goggles and headset
 post(0,1.537,-.108,.238,.155,.254,black,1)
 piece(Vector3(0,1.677,-.12),Vector3(.262,.336,.282),dark,7)
 suit(0,1.784,-.102,.337,.252,.362,7)
 post(0,1.748,-.119,.354,.047,.378,rubber,1)
 hull(0,1.745,-.248,.313,.052,.163,green)
 hull(0,1.817,-.272,.088,.084,.027,black,Vector3(-.32,0,0))
 hull(0,1.823,-.288,.057,.048,.024,nylon)
 hull(0,1.686,-.239,.299,.11,.133,black)
 for s in [-1,1]:
  var ang=Vector3(-.12,-.28*s,.082*s)
  hull(.067*s,1.693,-.288,.148,.081,.058,"131c22",ang)
  piece(Vector3(.066*s,1.69,-.299),Vector3(.145,.076,.058),W,87,ang)
  piece(Vector3(.065*s,1.71,-.319),Vector3(.114,.007,.008),"eeb46d",0,ang)
  hull(.157*s,1.789,-.12,.025,.054,.182,green,Vector3(.15,0,-.28*s))
  for j in 4:hull(.171*s,1.794-j*.005,-.186+j*.04,.013,.014,.021,dark)
  hull(.146*s,1.663,-.094,.068,.142,.133,black)
  hull(.172*s,1.661,-.104,.057,.124,.116,nylon)
  post(.195*s,1.662,-.121,.019,.058,.081,dark)
  beam(Vector3(.119*s,1.665,-.173),Vector3(.055*s,1.562,-.235),.028,green)
  hull(.076*s,1.607,-.229,.089,.092,.116,dark,Vector3(.19,.35*s,0))
  beam(Vector3(.077*s,1.598,-.267),Vector3(.092*s,1.595,-.291),.075,black,1)
  for j in 4:hull(.092*s,1.573+j*.013,-.296,.046,.006,.01,nylon)
 hull(0,1.599,-.263,.113,.113,.117,rubber,Vector3(-.33,0,0))
 for j in 4:hull(0,1.57+j*.014,-.329+j*.006,.069,.007,.01,black)
 beam(Vector3(-.17,1.65,-.12),Vector3(-.134,1.535,-.287),.011,D,1)
 beam(Vector3(-.134,1.535,-.287),Vector3(-.078,1.54,-.304),.014,D,1)
 # Arms, articulated gloves, low ready
 for s in [-1,1]:
  var shoulder=Vector3(.259*s,1.432,-.07)
  var elbow=Vector3(.35*s,1.156,-.099 if s==1 else -.25)
  var wrist=Vector3(.107,1.214,-.44) if s==1 else Vector3(-.171,1.229,-.61)
  piece(shoulder,Vector3(.204,.216,.247),W,77)
  beam(shoulder,elbow,.179,W,71)
  joint(shoulder.lerp(elbow,.24),shoulder.lerp(elbow,.43),.201,c,1)
  joint(shoulder.lerp(elbow,.42),shoulder.lerp(elbow,.46),.197,black,1)
  var patch=shoulder.lerp(elbow,.25)+Vector3(.034*s,0,-.1)
  piece(patch,Vector3(.125,.098,.031),dark,6,Vector3(.13,-.29*s,.18*s))
  piece(patch+Vector3(0,0,-.023),Vector3(.071,.018,.01),c,3)
  piece(patch+Vector3(0,0,-.024),Vector3(.018,.064,.01),c,3)
  piece(elbow,Vector3(.189,.163,.185),W,77)
  joint(elbow,wrist,.153,W,71)
  for i in 5:
   piece(elbow.lerp(wrist,.14+i*.139),Vector3(.171,.158,.092),W,77,Vector3(0,.37*s,.33))
  joint(wrist.lerp(elbow,.32),wrist,.143,dark,1)
  joint(wrist.lerp(elbow,.25),wrist.lerp(elbow,.17),.161,nylon,1)
  piece(wrist,Vector3(.104,.116,.153),rubber,6)
  for j in 4:
   piece(wrist+Vector3(.018*s,.05-j*.028,-.057),Vector3(.092,.026,.067),black,6,Vector3(.23,0,.02))
 # Carbine, oriented across chest
 var a=Vector3(.215,1.342,-.336)
 var b=Vector3(-.47,1.18,-.839)
 var aim=Basis.looking_at(b-a)
 for part in [[.12,.058,.121,.234,dark],[.375,.083,.115,.297,black],[.61,.075,.09,.204,green],[.736,.047,.054,.098,M],[.808,.034,.034,.182,black]]:
  piece(a-aim.z*part[0],Vector3(part[1],part[2],part[3]),part[4],6,aim.get_euler())
 for j in 11:
  piece(a-aim.z*(.521+j*.017),Vector3(.082,.109,.009),dark,6,aim.get_euler())
 for part in [[.268,.079,.061,.084,.104,D],[.411,-.135,.059,.201,.105,black],[.313,-.084,.053,.137,.064,nylon]]:
  piece(a-aim.z*part[0]+aim.y*part[1],Vector3(part[2],part[3],part[4]),part[5],6,aim.get_euler())
 for j in 3:
  var pt=a-aim.z*(.438+j*.014)-aim.y*(.084+j*.054)
  joint(pt+aim.x*.034,pt-aim.x*.034,.012,M)
 beam(a-aim.z*.862,a-aim.z*1.005,.053,black,1)
 for j in 8:
  piece(a-aim.z*(.298+j*.019)+aim.y*.064,Vector3(.083,.017,.007),M,6,aim.get_euler())
 for s in [-1,1]:
  var n=aim.x*s
  for j in 4:
   var p=a-aim.z*(.33+j*.045)+n*.042
   beam(p,p+n*.006,.012,L,1)
  for j in 5:
   var p=a-aim.z*(.24+j*.032)+n*.046-aim.y*.023
   piece(p,Vector3(.006,.011,.021),nylon,0,aim.get_euler())
  for i in 3:
   var p=Vector3(s*.207,1.677-.016*i,-.102)
   piece(p,Vector3(.012,.009,.061),black,6)
  hull(s*.125,1.758,-.251,.032,.034,.031,L)
  hull(s*.124,1.758,-.269,.013,.012,.008,black)
  for j in 3:
   hull(s*.224,1.09+j*.043,-.19,.084,.013,.07,green)
 for j in 4:
  hull(.137,1.262-j*.028,-.483,.075,.014,.026,nylon)
  hull(.162,1.261-j*.028,-.477,.024,.021,.027,dark)
func glider():
 for s in [-1,1]:
  var d=Vector3(.535*s,-.214,-.575)
  beam(Vector3(.31*s,-.59,.05),d,.183,"283747",1)
  beam(d+Vector3(-.035*s,-.055,.084),d,.19,O,1)
  hull(d.x,d.y,d.z,.187,.095,.185,D,Vector3(.1,-.32*s,.29*s))
  hull(d.x,d.y+.042,d.z,.155,.046,.136,M,Vector3(.1,-.32*s,.29*s))
  for j in 4:
   var x=d.x+(.057-j*.036)*s
   hull(x,d.y+.022-j*.011,d.z-.119,.039,.043,.115,"273542",Vector3(.19,-.24*s,.05))
   hull(x+.012*s,d.y+.028-j*.011,d.z-.098,.036,.018,.036,"56626a")
  hull(d.x-.096*s,d.y-.03,d.z-.019,.051,.056,.125,D,Vector3(0,.63*s,0))
  hull(d.x-.026*s,d.y+.026,d.z+.133,.147,.053,.106,D,Vector3(.43,.11*s,0))
  hull(d.x-.026*s,d.y+.049,d.z+.144,.116,.026,.067,C,Vector3(.43,.11*s,0))
  for j in 10:
   beam(Vector3(.86*s,-.51,-.26),Vector3((.61+.022*j)*s,-.28-j*.026,-.426),.044,O if j<3 else M,1)
func station():
 # Platform and service hangar
 post(0,-.52,0,49,1,55,D)
 for i in range(-5,6):
  for j in range(-6,7):
   hull(i*4,.014,j*4,3.988,.085,3.989,"394555" if (i+j)%3 else "455363")
 for s in [-1,1]:
  post(3.2*s,.068,-5,.148,.016,34,A)
  post(3.46*s,.068,-5,.041,.016,34,W)
  post(5*s,.069,-5,1.1,.018,32,D)
  for j in 55:post(5*s,.085,-20+j*.562,1.03,.024,.094,M)
  for j in range(-3,4):
   var z=j*6
   hull(10*s,4,z,1.56,8,1.78,"222d3b")
   hull(10*s,2,z,1.78,4,2,O)
   beam(Vector3(10*s,6,z),Vector3(6*s,10,z),1.25,M)
   beam(Vector3(10*s,6,z+.41),Vector3(6*s,10,z+.41),.55,O)
   beam(Vector3(9*s,6,z),Vector3(6*s,9,z),.14,"fff5c3",3)
   post(0,10,z,20,.72,.92,D)
   post(0,9.58,z,8,.074,.46,"fff9df",3)
   post(9.033*s,2.88,z,.09,1.57,.14,"ffd275",3)
  post(11*s,4,0,.49,9,38,M)
  post(8*s,8.5,0,.54,.67,37,D)
  for j in 5:post(s*(3+j),9.33,0,.33,.32,37,"6f5641",1)
  for j in 14:
   piece(Vector3(3.79*s,.077,-16+j*1.9),Vector3(.34,.028,.81),A,0,Vector3(0,.52*s,0))
 post(0,10.6,0,23,1,38,"172032")
 post(0,7.23,-17.98,20,2,.61,D)
 post(0,6.18,-17.6,18,.14,.12,C,3)
 for s in [-1,1]:
  post(s*6,7.29,-17.63,5.3,1.39,.12,O)
  for i in 8:piece(Vector3(s*(4.17+i*.54),7.26,-17.53),Vector3(.28,1.31,.1),D,0,Vector3(0,0,-.38*s))
 # Cargo wall and quartermaster's workbench
 for j in 3:
  hull(-6.9,1.25+j*2.52,-10,5.9,2.5,2.6,"203545")
  for i in 13:post(-9.45+i*.417,1.27+j*2.52,-8.65,.296,2.28,.19,"40546a")
  post(-6.9,j*2.52+.1,-8.5,5.87,.15,.22,O)
 hull(-5.83,3.72,-6,4.78,.85,.67,D)
 post(-5.83,3.266,-6,4.33,.06,.41,"ffd998",3)
 for s in [-1,1]:post(-5.83+s*2.15,1.69,-6,.19,3.41,.2,O)
 hull(-5.84,.566,-5.27,4.8,1.09,1.41,"2c3b4a")
 hull(-5.84,1.129,-5.27,4.91,.145,1.48,L)
 for i in 3:
  hull(-7.3+1.5*i,.56,-4.58,1.35,.86,.115,M)
  post(-7.3+1.5*i,.852,-4.51,.85,.049,.038,C,3)
 hull(-6.95,1.55,-5.09,1.02,.64,.18,D)
 post(-6.95,1.55,-4.99,.92,.54,.029,"114352",3)
 for j in 6:post(-7.31+.054*j,1.75-j*.077,-4.961,.104+j*.097,.028,.018,C,3)
 for i in range(6):
  var x=5.52+2*(i%2)
  var y=.81+1.57*(i/2)
  hull(x,y,-11,1.99,1.54,2.23,M)
  hull(x,y,-9.876,1.79,1.3,.09,D)
  for j in [-1,1]:post(x+j*.689,y,-9.784,.16,1.46,.17,O)
  post(x,y+.22,-9.76,.49,.21,.068,A)
 for j in 3:
  var x=-2.5+j*2.5
  beam(Vector3(x-.82,.099,-9),Vector3(x,.099,-9.75),.1,teams[0],3)
  beam(Vector3(x+.82,.099,-9),Vector3(x,.099,-9.75),.1,teams[0],3)
func sign3(node,txt,p,h,c):
 var t=Label3D.new()
 t.text=txt
 t.font_size=96
 t.pixel_size=h/96
 t.outline_size=0
 t.modulate=Color(c)
 t.shaded=false
 t.position=p
 node.add_child(t)
func rifle(model=0,grip=true,silencer=true,scope=true):
 outfit=1
 var wood="cd9c72"
 var casing="303947"
 if model==1: casing="c7a46c"
 if model!=0: wood=casing
 var short=model==3
 var len1=.16 if short else .27
 # Ствольная коробка, крышка и опорная планка
 hull(0,0,0,.088,.106,.34,casing)
 hull(0,.045,.005,.084,.052,.34,D)
 for s in [-1,1]:
  post(s*.045,.015,0,.009,.038,.29,M)
  post(s*.047,-.022,.03,.008,.012,.17,D)
  for j in 4:
   piece(Vector3(s*.051,.02,.12-.065*j),Vector3(.012,.008,.012),L,1,Vector3(0,0,PI/2))
 post(0,.065,0,.074,.021,.34,M)
 for j in 18:post(0,.079,.157-.018*j,.077,.011,.011,D)
 hull(0,-.013,-.17-len1/2,.095,.102,len1,wood)
 hull(0,.038,-.18-len1/2,.069,.061,len1,wood)
 for j in 6:
  post(0,.02,-.209-.019*j,.097,.012,.012,D)
 for z in [-.18,-.16-len1]:
  post(0,0,z,.102,.136,.021,D)
 beam(Vector3(0,0,-.17),Vector3(0,0,-.31-len1),.044,D,1)
 beam(Vector3(0,.052,-.17),Vector3(0,.052,-.21-len1),.031,M,1)
 post(0,.045,-.25-len1,.022,.126,.024,D)
 post(0,.098,-.25-len1,.006,.02,.01,A,3)
 if silencer:
  beam(Vector3(0,0,-.3-len1),Vector3(0,0,-.53-len1),.072,D,1)
  for j in 6:beam(Vector3(0,0,-.33-len1-.014*j),Vector3(0,0,-.336-len1-.014*j),.076,M,1)
 if grip: piece(Vector3(0,-.14,-.27),Vector3(.064,.19,.068),D,1,Vector3(.18,0,0))
 if scope:
  post(0,.096,.014,.101,.027,.12,D)
  for s in [-1,1]:
   post(.046*s,.135,.01,.014,.069,.069,M)
   piece(Vector3(.037*s,.174,.01),Vector3(.015,.041,.069),M,0,Vector3(0,0,s*.62))
   post(.048*s,.115,.049,.008,.017,.007,C,3)
  hull(0,.187,.01,.067,.013,.07,M)
  for s in [-1,1]:
   beam(Vector3(.047*s,.13,-.025),Vector3(.069*s,.13,-.025),.051,D,1)
   beam(Vector3(.069*s,.13,-.025),Vector3(.072*s,.13,-.025),.034,L,1)
   for j in 5:post(.048*s,.143,.029-j*.011,.004,.013,.006,D)
   hull(.049*s,-.013,.018,.014,.026,.172,D)
   for j in 8:post(.057*s,-.013,.084-j*.012,.004,.009,.006,L)
  post(0,.143,.01,.005,.005,.004,O,3)
 for i in 7:
  var curve=.0028*i*i if model==0 else .004*i
  piece(Vector3(0,-.069-.031*i,-.091-curve),Vector3(.066,.046,.114),"273240",0,Vector3(.124*i if model==0 else .1,0,0))
 piece(Vector3(0,-.13,.098),Vector3(.071,.19,.083),D,0,Vector3(-.32,0,0))
 post(0,-.102,.015,.022,.014,.101,D)
 post(0,-.079,-.027,.023,.049,.015,D)
 piece(Vector3(0,-.078,.009),Vector3(.013,.042,.016),L,0,Vector3(-.25,0,0))
 for j in 3:
  post(0,.01,.09-.028*j,.112,.006,.02,A,3)
 post(0,-.008,.27,.078,.083,.22,wood)
 post(0,-.04,.411,.08,.146,.11,wood)
 post(0,-.04,.478,.086,.155,.029,D)
 outfit=0
func hands():
 beam(Vector3(-.39,-.32,.19),Vector3(-.071,-.1,-.28),.122,W,71)
 beam(Vector3(-.14,-.146,-.18),Vector3(-.083,-.106,-.26),.146,"41392d",1)
 post(-.044,-.08,-.28,.109,.114,.126,D,1)
 for j in 4:
  piece(Vector3(-.052,-.012-j*.021,-.284),Vector3(.047,.025,.116),"514b3e",6,Vector3(.11,.18,.12))
func outpost():
 post(0,1,0,2,2,2,M)
 for i in [-1,1]:
  for j in [-1,1]:post(i*.94,1,j*.94,.22,2.24,.22,O)
 post(0,1.9,0,2.12,.15,2.12,teams[0],3)
 post(0,1.12,1.04,1.34,.88,.12,D)
 for j in 5:post(-.42,1.36-j*.09,1.115,.33+j*.08,.042,.02,C,3)
 post(0,3.8,0,.13,7.6,.13,D)
 post(1.3,6.6,0,2.52,1.35,.067,teams[0])
 post(.39,6.6,.05,.22,1.35,.05,D)
 post(0,7.71,0,.21,.23,.21,O,3)
 for j in 3:beam(Vector3(-1.3,3+j*.6,0),Vector3(1.3,3+j*.6,0),.09,L)
 for i in [-1,1]:
  for j in [-1,1]:
   var p=Vector3(6+i*1.8,0,-5+j*1.8)
   piece(p+Vector3(0,2.5,0),Vector3(.28,5,.28),M)
   beam(p,p+Vector3(-i*3.6,4.7,0),.157,"b37640")
   beam(p,p+Vector3(0,4.7,-j*3.6),.157,"b37640")
   piece(p+Vector3(0,5.6,0),Vector3(.13,1.2,.13),O)
  post(6,6,-5+i*1.8,3.72,.1,.1,A)
  post(6+i*1.8,6,-5,.1,.1,3.72,A)
 post(6,4.89,-5,4,.34,4,D)
 post(6,5,-5,4.1,.1,4.1,teams[0],3)
 for i in 14:post(5, .31*i+.4,-3,.74,.1,.11,L)
 for i in [-1,1]:post(5+i*.41,2.5,-3,.09,5,.09,A)
 for j in 4:
  for i in 9:
   piece(Vector3(-5+.79*i+.33*(j%2),.16+j*.299,2.7),Vector3(.98,.335,.73),"99825e" if (i+j)%3 else "beab81",5,Vector3(0,.09*i,0))
 circle(40,teams[0])
var home=Node3D.new()
var wings=Node3D.new()
var flash=Node3D.new()
var effects=Node3D.new()
var bag_open=false
var bag_page=0
var suppress_fire=false
var medical=Node3D.new()
var roll=Node3D.new()
var loot_root=Node3D.new()
var loot_stamp=""
var shop_open=false
var selected=1
var botnames=["ЛЁГКАЯ","СРЕДНЯЯ","ТЯЖЁЛАЯ"]
var user=0
var action_list=[]
var token=""
var started=false
var message=""
var shot_until=0
var menu_tab=0
var duration=0
func lamp(node,p,c,energy,r):
 var bulb=OmniLight3D.new()
 node.add_child(bulb)
 bulb.position=p
 bulb.omni_range=r
 bulb.light_color=Color(c)
 bulb.light_energy=energy
func render_loot():
 var stamp=JSON.stringify(state.get("loot",[]))
 if stamp==loot_stamp:return
 loot_stamp=stamp
 for n in loot_root.get_children():n.queue_free()
 for row in state.loot:
  var x=row.x
  var z=row.z
  var y=row.y+.22
  hull(x,y,z,.51,.28,.37,"746441")
  post(x,y+.14,z,.49,.032,.35,A,3)
  for a in [-1,1]:post(x+a*.136,y,z,.05,.32,.4,D)
 bake(loot_root)
func extras():
 add_child(loot_root)
 cam.add_child(medical)
 cam.add_child(roll)
 medical.position=Vector3(.191,-.159,-.44)
 roll.position=medical.position
 for holder in [medical,roll]:
  holder.rotation=Vector3(-.25,-.3,-.17)
  beam(Vector3(.19,-.24,.39),Vector3(.063,-.098,.023),.117,W,71)
  hull(.063,-.085,.024,.094,.093,.126,D)
  if holder==medical:
   hull(0,0,0,.261,.18,.108,"617040")
   hull(0,0,.051,.172,.143,.032,"465732")
   for side in [-1,1]:hull(side*.098,0,.001,.02,.189,.126,D)
   post(0,0,.071,.104,.027,.01,W)
   post(0,0,.071,.027,.104,.011,W)
  else:
   beam(Vector3(-.073,.012,0),Vector3(.073,.012,0),.109,"d7d4be",1)
   for i in range(-4,5):beam(Vector3(i*.016,.012,0),Vector3(i*.016+.004,.012,0),.113,"aaa793",1)
   hull(0,.01,0,.048,.11,.115,"c4aa7e")
  bake(holder)
  holder.visible=false
 add_child(home)
 cam.add_child(wings)
 gun.add_child(flash)
 add_child(effects)
 glider()
 bake(wings)
 lamp(home,Vector3(-5.4,2.94,-4.5),"ffcb90",4,6)
 lamp(home,Vector3(1,4,-2),"a8f3ff",3,10)
 lamp(home,Vector3(3,3,-10),"ffa444",4,8)
 lamp(cam,Vector3(-.43,.2,-.33),"d6e5f4",.47,2.4)
 station()
 bake(home)
 sign3(home,"СНАБЖЕНИЕ",Vector3(-5.83,3.72,-5.64),.436,A)
 sign3(home,"01",Vector3(-5.83,6.53,-8.34),2.37,W)
 sign3(home,"ВЫЛЕТ",Vector3(0,7.23,-17.61),.86,W)
 sign3(home,"SECTOR   /   07",Vector3(6.5,4,-9.6),.32,A)
 var guy=Node3D.new()
 home.add_child(guy)
 soldier(teams[0])
 bake(guy)
 guy.position=Vector3(-5.68,.17,-6.34)
 guy.rotation.y=PI
 for j in 2:
  var sentry=Node3D.new()
  home.add_child(sentry)
  soldier(teams[0])
  bake(sentry)
  sentry.position=Vector3(3.12-j*6.23,.1,-6-j*7)
  sentry.rotation.y=1.94 if j==0 else -.63
 for j in 35:
  var ang=TAU*j/35
  beam(Vector3(0,0,-.8),Vector3(cos(ang)*randf_range(.01,.085),sin(ang)*randf_range(.01,.085),randf_range(-1.09,-.87)),.009,O if j%2 else "fff5b4",3)
 bake(flash)
 var light=OmniLight3D.new()
 flash.add_child(light)
 light.position=Vector3(-.05,.14,-.91)
 light.light_color=Color("ff9422")
 light.light_energy=3.0
 light.omni_range=3.4
 flash.visible=false
 wings.visible=false
func configure():
 var b=me.state=="base"
 var fly=me.state=="air"
 mode=1 if b else 2 if fly else 3
 wings.visible=fly
 var held=me.get("hand","gun")
 gun.visible=mode==3 and held=="gun"
 roll.visible=mode==3 and held=="bandage"
 medical.visible=mode==3 and held=="med"
 home.visible=b
 cam.environment.fog_density=.00077 if b or fly else .0029
 cam.fov=78 if fly else 68
 cam.rotation=Vector3(pitch,yaw,0)
 gun.position=Vector3(.229,-.222,-.482)
 gun.rotation=Vector3(.01,.28,-.183)
 wings.rotation.z=-.118
 hud.queue_redraw()
func capture():
 menu=false
 me={"cash":4000,"clip":24,"hp":92,"gun":0,"state":"land","t":0,"left":22}
 state={"score":[75,42,61,57]}
 var which=int(OS.get_cmdline_user_args()[1])
 prepare(which)
 zone.visible=false
 for i in [0,4,8]:
  troops[i].visible=true
  troops[i].position=Vector3(-1.36 if i==0 else 2+i/4.,.052,5 if i==0 else -i*1.35)
  troops[i].rotation.y=PI-.14 if i==0 else -.26
 configure()
 var areas=[
 [[8,19,53,-2,7,-50,58],[.9,1.71,11,-.35,1.49,-26,68],[-2.42,1.62,6.69,-1.03,1.38,4.93,35]],
 [[83,32,58,-14,29,-96,57],[2,1.75,17,-8,17,-70,67],[-25.12,1.41,23,-25.72,1.71,14.4,72]],
 [[-80,27,58,14,9,-65,56],[4,1.79,14,29,6,-41,68],[27,2.31,-6,39,2.2,-17,45]]]
 for j in 3:
  var id=which*3+j+1
  if OS.get_cmdline_user_args().size()>2 and !str(id) in OS.get_cmdline_user_args().slice(2):continue
  var v=areas[which][j]
  cam.position=Vector3(v[0],v[1],v[2])
  cam.look_at(Vector3(v[3],v[4],v[5]))
  cam.fov=v[6]
  gun.visible=j==1
  hud.visible=j==1
  cam.environment.fog_density=.00185 if j==0 else .00198
  zone.position=Vector3(0,0,-41)
  await photo(id)
 get_tree().quit()
func photo(i):
 for n in 2:await RenderingServer.frame_post_draw
 get_viewport().get_texture().get_image().save_png("/workspace/shots/%d.png"%i)
const ink="09131fed"
const faint="c2d4d8"
func rect(x,y,w,h,c):
 hud.draw_rect(Rect2(x,y,w,h),Color(c))
func label(x,y,txt,size=16,c=W):
 hud.draw_string(ThemeDB.fallback_font,Vector2(x,y),str(txt),HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(c))
func keycap(x,y,k,txt):
 rect(x,y,36,32,A)
 label(x+9,y+22,k,16,D)
 label(x+46,y+22,txt,15)
func display():
 if menu:
  rect(0,0,1440,810,"0a1a28cc")
  label(107,201,"ОБЛАЧНЫЙ РУБЕЖ",61)
  label(110,262,"ТРЕНИРОВКА    /    99 БОТОВ",22,A)
  for i in 3:
   rect(110,310+i*62,440,51,A if i==selected else ink)
   label(130,343+i*62,str(i+1)+"     "+botnames[i],20,D if i==selected else W)
  label(663,262,"КАРТА     /     ←     →",22,A)
  for i in 3:
   rect(663,310+i*62,440,51,A if i==map_id else ink)
   label(686,343+i*62,TITLES[i],20,D if i==map_id else W)
  label(110,561,"ENTER    /    Начать матч",24)
  label(110,618,message,16,A)
  return
 if me.is_empty():return
 if mode==1:
  base_ui()
 elif mode==2:
  rect(44,40,283,68,ink)
  label(63,68,"ПОДЛЁТ   /   ОСТРОВ  07",16,A)
  label(63,93,"ВЫСОТА     "+str(roundi(cam.position.y))+" м",16)
  rect(566,692,308,63,ink)
  label(588,720,"ДО ВЫСАДКИ",14,faint)
  rect(588,732,255,4,M)
  rect(588,732,255*clampf(1-me.left/float(me.get("duration",180)),0,1),4,A)
  label(752,723,"%02d:%02d"%[int(me.left/60),int(me.left)%60],21,A)
  for s in [-1,1]:
   for i in 11:
    var w=25 if i%5==0 else 10
    rect(720+s*440,300+i*21,w,2,"e6f4f9cc")
 else:
  rect(34,30,224,43,ink)
  label(53,58,TITLES[map_id],18,A)
  rect(471,30,498,53,ink)
  for i in 4:
   var x=481+122*i
   rect(x,33,112,4,teams[i])
   label(x+12,66,["МЛ","ЛЗ","КР","ЯН"][i],15,teams[i])
   label(x+55,68,str(int(state.score[i])),24)
  rect(613,88,214,34,ink)
  label(635,111,"ЗОНА   /   "+str(int(cam.position.distance_to(zone.position)))+" м      + 1",15,A)
  rect(38,701,249,74,ink)
  rect(38,701,4,74,teams[0])
  label(59,736,"+  "+str(int(me.hp)),24)
  label(160,733,"МАЛАХИТ",14,teams[0])
  for i in 10:rect(59+i*21,749,18,8,teams[0] if i*10<me.hp else M)
  rect(1126,701,273,74,ink)
  label(1148,732,data.models[int(me.gun)][0],20)
  label(1148,756,data.models[int(me.gun)][1]+"  /  "+["ОБ","БП","ЭК"][int(me.get("roundType",1))],14,A)
  label(1282,752,"%02d"%int(me.clip),38)
  label(1341,751,"/  "+str(int(data.models[int(me.gun)][5])),17,faint)
  for i in [-1,1]:
   rect(720+i*10-3,404,7,2,W)
   rect(719,405+i*10-3,2,7,W)
  rect(719,404,2,2,O)
 if mode==3 and !review and me.state=="land":
  var pose={"stand":"СТОЯ","crouch":"СИДЯ","prone":"ЛЁЖА","slide":"ПОДКАТ"}
  rect(38,657,367,35,ink)
  label(51,681,pose.get(me.stance,"")+"   •   C  Присед   Ctrl  Лечь  Tab  Рюкзак",15,A)
  if me.hand!="gun":
   rect(1012,699,391,79,ink)
   label(1028,728,("БИНТ" if me.hand=="bandage" else "МЕДСУМКА")+" ×"+str(int(me[me.hand])),19,teams[0])
   label(1028,757,"ЛКМ  Себе    F  Союзнику    1  Оружие",16)
  else:
   rect(1118,654,290,36,ink)
   label(1135,678,"5  Лечение      Y  Боеприпасы",15)
  if me.get("allyHP",-1)>=0:label(628,475,"F   Союзник   "+str(int(me.allyHP))+" HP",17,teams[0])
  if me.get("nearItem","")!="":label(564,569,"Q   Подобрать   "+me.nearItem,18,A)
  if me.hold>0:
   rect(586,510,268,8,D)
   rect(586,510,268*me.hold/me.need,8,teams[0])
 if bag_open or shop_open:
  shop_ui()
  return
 if message!="":label(515,660,message,18,A)
var server_pid=-1
var local_port=8796
var connecting=0
var next_try=0
var joined=false
var previous_shots=0
var prev_state=""
var profile={}
var smoke=OS.get_cmdline_user_args().has("--smoke")
var check_step=0
var last_fx=0.0
var base_target=Vector3.ZERO
var icons={}
var buttons=[]
var cursor=Vector2(-1,-1)
var hint=""
const white="f7f6ec"
const muted="a9b9c9"
const ui_panel="121e29f5"
const mint="67efb3"
func picture(id,x,y,w,h):
 if !icons.has(id):
  if !data.icons.has(id):return
  var img=Image.new()
  if img.load_svg_from_string(data.icons[id])!=OK:return
  icons[id]=ImageTexture.create_from_image(img)
 var scale_icon=minf(w/160.,h/60.)
 hud.draw_texture_rect(icons[id],Rect2(x+w*.5-80*scale_icon,y+h*.5-30*scale_icon,160*scale_icon,60*scale_icon),false)
func hit(x,y,w,h,act="",idx=0):
 var area=Rect2(x,y,w,h)
 if act!="":buttons.append([area,act,idx])
 return area.has_point(cursor)
func outline(x,y,w,h,color):
 hud.draw_rect(Rect2(x,y,w,h),Color(color),false,2)
func ready_to_go():
 if !me.owned:return "Выбери оружие"
 if me.mags.is_empty():return "Купи магазин"
 if !me.clip and !me.rounds.values().any(func(n):return n>0):return "Купи патроны"
 return ""
func base_ui():
 if shop_open or bag_open:return
 rect(36,32,280,76,ink)
 rect(36,32,4,76,mint)
 label(57,62,"БАЗА   /   МАЛАХИТ",19,white)
 label(57,89,"БЕЗОПАСНАЯ ЗОНА",14,mint)
 rect(1180,32,224,76,ink)
 label(1198,63,str(int(me.cash))+" ₽",23,A)
 label(1198,89,"TAB    Рюкзак    %d / %d"%[me.slots,capacity()],15,white)
 var pos=home.to_global(Vector3(-5.68,2.4,-6.34))
 var anchor=cam.unproject_position(pos)
 if cam.is_position_behind(pos):anchor.x=0 if cam.to_local(pos).x<0 else 1440
 var x=clampf(anchor.x,154,1286)
 var y=clampf(anchor.y,153,590)
 var arrow="‹  " if anchor.x<154 else "›  " if anchor.x>1286 else ""
 if me.vendor:
  rect(572,501,296,58,ink)
  keycap(586,514,"E","Открыть магазин")
 else:
  rect(x-122,y-32,244,42,ink)
  label(x-105,y-5,arrow+"ТОРГОВЕЦ    •    %d м"%ceili(me.vendorDistance),17,A)
  hud.draw_colored_polygon(PackedVector2Array([Vector2(x-8,y+13),Vector2(x+8,y+13),Vector2(x,y+21)]),Color(A))
 rect(718,403,4,4,white)
 rect(36,686,494,88,ink)
 label(55,718,"WASD   Движение       SHIFT   Бег       TAB   Снаряжение",15,white)
 label(55,751,"Подойди к стойке снабжения" if !me.vendor else "Нажми E для покупки снаряжения",18,A)
 rect(945,686,459,88,ink)
 var missing=ready_to_go()
 label(965,718,"ГОТОВ К ВЫЛЕТУ" if missing=="" else "ДЛЯ ВЫЛЕТА    /    "+missing,17,mint if missing=="" else A)
 label(965,751,"F    Костюм-крыло          H    Вертолёт",17,white if missing=="" else muted)
func capacity():
 return [12,18,26,36][int(me.pack)]
func rows_with_icons():
 var rows=[]
 for j in me.get("items",[]).size():
  var item=me.items[j]
  var id=item.get("key","mag")
  var count=int(item.n)
  var size=1
  if item.has("loose"):
   id="ammo"+id.right(1)
   size=30
  if id in ["wood","stone","iron"]:size=5
  while count>0:
   rows.append([id,item.name,j,mini(count,size)])
   count-=size
   for extra in {"med":1,"bomb":1,"kit":2}.get(id,0):rows.append([id,item.name,j,0,extra+2,3 if id=="kit" else 2])
 return rows
func equipment():
 rect(910,110,488,610,ui_panel)
 label(934,148,"ЭКИПИРОВКА",18,white)
 if me.get("heli",false) or me.get("fast",false):
  picture("fast" if me.get("fast",false) else "heli",1160,111,105,47)
  label(1261,147,"Груз ×"+str(int(me.cargo)),14,mint)
 var m=data.models[int(me.gun)]
 rect(932,164,443,86,"243443")
 picture("gun"+str(int(me.gun)) if me.owned else "",939,169,196,74)
 label(1143,199,m[0] if me.owned else "Нет оружия",21,white)
 label(1143,226,m[1] if me.owned else "Основной слот",15,muted)
 var gear=["armor","camo","grip","silencer","optic","pack"]
 for i in 6:
  var k=gear[i]
  var on=me.get(k,false) or me.mods.has(k) or k=="pack"
  var x=933+i*75
  rect(x,260,67,53,"2e4751" if on else "1b2b38")
  if on:picture(k,x-22,262,111,46)
  else:label(x+26,293,"+",19,M)
  if hit(x,260,67,53):hint=["Броня","Маскхалат","Рукоятка","Глушитель","Прицел","Рюкзак"][i]+("  •  Надето" if on else "  •  Пусто")
 label(934,347,"РЮКЗАК",18,white)
 label(1261,347,"%02d  /  %02d"%[me.slots,capacity()],19,mint)
 rect(933,359,442,4,M)
 rect(933,359,442.*me.slots/capacity(),4,mint)
 var rows=rows_with_icons()
 for i in capacity():
  var x=933+i%6*75
  var y=378+i/6*54
  var full=i<rows.size()
  var h=hit(x,y,68,48,"drop" if full and bag_open and mode==3 else "",rows[i][2] if full else 0)
  rect(x,y,68,48,"344b5a" if full else "1d2c39")
  if full:
   var row=rows[i]
   if row[3]>0:
    picture(row[0],x-16 if row[0]!="silencer" else x,y+2,100,41)
    if row[3]>1:
     rect(x+37,y+28,31,20,ink)
     label(x+40,y+43,str(row[3]),13,white)
   else:label(x+19,y+30,"%d/%d"%[row[4],row[5]],15,mint)
   rect(x,y+46,68,2,mint)
   if h:
    outline(x,y,68,48,A)
    hint=row[1]+"   •   "+str(int(me.items[row[2]].n))+" шт."
  else:label(x+6,y+17,str(i+1),11,"607485")
func catalog():
 var rows=[]
 if menu_tab==0:
  for i in [0,3,4,12,13,2,5,11,14,1,6,7,9,15,8,10]:
   var m=data.models[i]
   rows.append(["weapon",i,m[0],m[2],"gun"+str(i),m[1]+"    •    Урон "+str(int(m[3]))+"    •    Магазин "+str(int(m[5])),m[8]])
 elif menu_tab==1:
  var gun_model=data.models[int(me.gun)]
  rows.append(["mag",0,"Магазин",35,"mag",gun_model[0]+"   •   "+str(int(gun_model[5]))+" мест   •   1 слот",0])
  for i in 3:rows.append(["ammo",i,["Обычные","Бронебойные","Экспансивные"][i]+" ×30",[40,90,65][i],"ammo"+str(i),gun_model[1]+"    •    30 патронов    •    1 слот",0])
  for i in 3:rows.append([["grip","silencer","optic"][i],0,["Рукоятка","Глушитель","Коллиматор"][i],150,["grip","silencer","optic"][i],"На оружие",0])
 elif menu_tab==2:
  for i in [5,6,7,8,9,11]:
   var it=data.shop[i] if i!=5 else ["Бинт +25","bandage",25]
   rows.append(["buy",i,it[0],it[2],it[1],{5:"Лечение • 1 слот",6:"Лечение и реанимация • 2 слота",7:"Граната • 1 слот",8:"Взрывчатка • 2 слота",9:"Слот брони",11:"Слот маскировки"}[i],0])
  for i in range(1,4):rows.append(["pack",i,"Рюкзак "+str([12,18,26,36][i]),[0,200,480,850][i],"pack","Увеличивает вместимость",[0,1,3,6][i]])
 else:
  for i in [0,1,2,3,4,12,13,14]:
   var it=data.shop[i]
   rows.append(["buy",i,it[0],it[2],it[1],"Транспорт" if i>=12 else "Строительство    •    "+("3 слота" if i==1 else "1 слот"),0])
 return rows
func shop_ui():
 buttons.clear()
 hint=""
 rect(0,0,1440,810,"07131edc")
 label(44,68,"СНАБЖЕНИЕ" if shop_open else "ИНВЕНТАРЬ",36,white)
 label(932,66,"БАЛАНС",15,muted)
 label(1028,69,str(int(me.cash))+" ₽",26,A)
 rect(1260,34,136,50,A if hit(1260,34,136,50,"close") else M)
 label(1274,66,"Закрыть   ×",17,white)
 equipment()
 if shop_open:
  for i in 4:
   var x=44+i*214
   var h=hit(x,110,207,48,"tab",i)
   rect(x,110,207,48,A if i==menu_tab else M if h else ui_panel)
   label(x+14,141,str(i+1)+"    "+["Оружие","Патроны и обвесы","Снаряжение","Техника и стройка"][i],16,D if i==menu_tab else white)
  var level=floori(me.xp.reduce(func(a,b):return a+b,0)/300.)
  var rows=catalog()
  for i in rows.size():
   var r=rows[i]
   var x=44+i%4*214
   var y=170+i/4*117
   var lock_text=""
   if r[6]>level:lock_text="Ур. "+str(int(r[6]))
   elif r[0]=="weapon" and me.owned:lock_text="Выбрано" if int(me.gun)==r[1] else "Слот занят"
   elif menu_tab==1 and !me.owned:lock_text="Нет оружия"
   elif me.mods.has(r[0]) or (r[0]=="pack" and me.pack>=r[1]) or (r[4] in ["armor","camo","hammer","kit","fast","heli"] and me.get(r[4],false)):lock_text="Куплено"
   elif r[0]=="grip" and int(me.gun) in [12,13]:lock_text="Несовместимо"
   elif me.cash<r[3]:lock_text="Мало денег"
   var h=hit(x,y,207,110,r[0] if lock_text=="" else "",r[1])
   rect(x,y,207,110,"354b57" if h else "213342f9" if lock_text=="" else ui_panel)
   picture(r[4],x+9,y+22,189,63)
   if lock_text!="":rect(x,y,207,110,"08131e66")
   label(x+12,y+23,r[2],16,white if lock_text=="" else muted)
   label(x+12,y+99,str(int(r[3]))+" ₽",16,A if lock_text=="" else muted)
   label(x+207-12-ThemeDB.fallback_font.get_string_size(lock_text,HORIZONTAL_ALIGNMENT_LEFT,-1,13).x,y+99,lock_text,13,muted)
   if h:
    outline(x,y,207,110,A)
    hint=r[2]+"    /    "+r[5]
  var missing=ready_to_go()
  var starter=!me.owned
  var h=hit(44,647,849,73,"starter" if starter else "tab" if missing!="" else "close",1)
  rect(44,647,849,73,"ffda83" if h else A)
  label(62,678,"БЫСТРЫЙ СТАРТ    /    475 ₽" if starter else "К БОЕПРИПАСАМ   →" if missing!="" else "ГОТОВО    /    ЗАКРЫТЬ МАГАЗИН",20,D)
  label(62,704,"АК-74   +   магазин   +   30 обычных патронов" if starter else "F   Вылет в костюме-крыле после закрытия" if missing=="" else missing,16,D)
  if starter:picture("gun0",660,650,210,65)
 else:
  rect(44,110,849,610,ui_panel)
  label(68,150,"СОДЕРЖИМОЕ РЮКЗАКА",21,white)
  label(638,149,"СТР.  "+str(bag_page+1)+"   /   КОЛЕСО",15,muted)
  var items=me.get("items",[])
  bag_page=clampi(bag_page,0,maxi(0,ceili(items.size()/8.)-1))
  for j in 8:
   var i=bag_page*8+j
   if i>=items.size():break
   var it=items[i]
   var id=it.get("key","mag")
   if it.has("loose"):id="ammo"+id.right(1)
   var y=172+j*58
   var h=hit(64,y,808,53,"drop" if mode==3 else "",i)
   rect(64,y,808,53,M if h else "223442")
   picture(id,73,y+1,136,51)
   label(220,y+34,it.name,18,white)
   label(773,y+34,"× "+str(int(it.n)),18,mint)
   if h and mode==3:hint="ЛКМ   Выбросить 1      ПКМ   Выбросить всю стопку"
  if items.is_empty():label(68,225,"Здесь появятся предметы после покупки у торговца.",19,muted)
  label(68,680,"ЛКМ    Выбросить 1       ПКМ    Всю стопку       Q    Подобрать" if mode==3 else "Выбрасывать вещи можно после высадки на остров.",17,A)
 rect(44,735,1352,49,ink)
 label(61,767,hint if hint!="" else ("ЛКМ    Купить       1–4    Разделы       TAB    Инвентарь       ESC    Закрыть" if shop_open else "TAB    Закрыть      5    Взять бинт или медсумку      1    Оружие"),16,white)
 if message!="":label(904,767,message,14,A)
func launch():
 socket.inbound_buffer_size=8388608
 socket.max_queued_packets=1024
 if started:return
 prepare(map_id)
 started=true
 local_port=16880+OS.get_process_id()%13000
 var path=ProjectSettings.globalize_path("res://")
 var runtime="node"
 if smoke and OS.get_environment("CF_TEST_DIR")!="":path=OS.get_environment("CF_TEST_DIR")
 if OS.has_feature("windows") or OS.has_feature("template"):
  path=OS.get_executable_path().get_base_dir()
 if OS.has_feature("windows"):
  path=OS.get_executable_path().get_base_dir()
  runtime=path.path_join("node.exe")
 server_pid=OS.create_process(runtime,[path.path_join("bots.cjs"),str(local_port)])
 if server_pid<0:
  message="Не удалось запустить симуляцию"
  started=false
  hud.queue_redraw()
  return
 connecting=Time.get_ticks_msec()+12000
 next_try=Time.get_ticks_msec()+350
 message="Подключение…"
 hud.queue_redraw()
func _exit_tree():
 for n in prop_cache.values():n.free()
 if server_pid>0 and OS.is_process_running(server_pid):OS.kill(server_pid)
func enqueue(act,i=0):
 action_list.append({"action":act,"i":i})
func _input(e):
 if review:return
 if e is InputEventKey and e.pressed and !e.echo:
  var k=e.physical_keycode
  if menu:
   if k>=KEY_1 and k<=KEY_3:selected=k-KEY_1
   if k==KEY_LEFT:map_id=posmod(map_id-1,3)
   if k==KEY_RIGHT:map_id=(map_id+1)%3
   if k==KEY_ENTER:launch()
   hud.queue_redraw()
   return
  if k==KEY_ESCAPE:
   suppress_fire=true
   Input.mouse_mode=Input.MOUSE_MODE_CAPTURED if bag_open or shop_open else Input.MOUSE_MODE_VISIBLE
   bag_open=false
   shop_open=false
   return
  if k==KEY_TAB and (mode==1 or me.state=="land"):
   buttons.clear()
   shop_open=false
   suppress_fire=true
   bag_open=!bag_open
   bag_page=0
   Input.mouse_mode=Input.MOUSE_MODE_VISIBLE if bag_open else Input.MOUSE_MODE_CAPTURED
   return
  if bag_open:return
  if mode==1:
   if k==KEY_E and (shop_open or me.get("vendor",false)):
    buttons.clear()
    shop_open=!shop_open
    menu_tab=0
    Input.mouse_mode=Input.MOUSE_MODE_VISIBLE if shop_open else Input.MOUSE_MODE_CAPTURED
    return
   if shop_open:
    if k>=KEY_1 and k<=KEY_4:menu_tab=k-KEY_1
   elif k==KEY_H:enqueue("fly")
   elif k==KEY_F:enqueue("wing")
   elif k==KEY_C:enqueue("crouch")
   elif k==KEY_CTRL:enqueue("prone")
  elif mode==3:
   var keys={KEY_5:"medical",KEY_1:"gun",KEY_Q:"take",KEY_CTRL:"prone",KEY_C:"crouch",KEY_R:"reload",KEY_G:"grenade",KEY_X:"bomb",KEY_F:"heal",KEY_E:"use",KEY_T:"supply",KEY_H:"hq",KEY_B:"build",KEY_V:"plan",KEY_Y:"type",KEY_ENTER:"give"}
   if keys.has(k):enqueue(keys[k])
 if shop_open or bag_open:
  if e is InputEventMouseMotion:
   cursor=e.position
   hud.queue_redraw()
  if e is InputEventMouseButton and e.pressed:
   if bag_open and e.button_index==MOUSE_BUTTON_WHEEL_UP:bag_page-=1
   if bag_open and e.button_index==MOUSE_BUTTON_WHEEL_DOWN:bag_page+=1
   for button in buttons:
    if !button[0].has_point(e.position):continue
    var act=button[1]
    if e.button_index==MOUSE_BUTTON_RIGHT and act=="drop":enqueue("stack",button[2])
    if e.button_index!=MOUSE_BUTTON_LEFT:return
    if act=="close":
     suppress_fire=true
     shop_open=false
     bag_open=false
     Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
    elif act=="tab":menu_tab=button[2]
    else:enqueue(act,button[2])
    break
   hud.queue_redraw()
  return
 if e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_LEFT:
  if mode==3 and Input.mouse_mode==Input.MOUSE_MODE_CAPTURED and me.get("hand","gun")!="gun":
   suppress_fire=true
   enqueue("self")
   return
  if menu:
   if e.position.x>110 and e.position.x<550 and e.position.y>=310 and e.position.y<496:
    selected=int((e.position.y-310)/62)
    hud.queue_redraw()
   elif e.position.x>=663 and e.position.x<1103 and e.position.y>=310 and e.position.y<496:
    map_id=int((e.position.y-310)/62)
    hud.queue_redraw()
   elif e.position.y>505:launch()
  else:Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
 if e is InputEventMouseMotion and Input.mouse_mode==Input.MOUSE_MODE_CAPTURED and !shop_open:
  yaw-=e.relative.x*.002
  pitch=clampf(pitch-e.relative.y*.002,-1.45,1.45)
func send_input():
 var u={"a":yaw,"v":pitch,"f":int(Input.is_physical_key_pressed(KEY_W))-int(Input.is_physical_key_pressed(KEY_S)),"r":int(Input.is_physical_key_pressed(KEY_D))-int(Input.is_physical_key_pressed(KEY_A)),"fire":Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) and Input.mouse_mode==Input.MOUSE_MODE_CAPTURED,"e":Input.is_physical_key_pressed(KEY_E),"run":Input.is_physical_key_pressed(KEY_SHIFT)}
 if not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):suppress_fire=false
 if suppress_fire or bag_open or me.get("hand","gun")!="gun":u.fire=false
 if bag_open or shop_open:
  u.e=false
  u.f=0
  u.r=0
  u.run=false
 if smoke and mode==1 and !me.get("vendor",false):
  u.f=1
  u.run=true
 if !action_list.is_empty():u.merge(action_list.pop_front())
 if smoke and mode==3:u.fire=true
 socket.send_text(JSON.stringify(u))
func forts():
 var stamp=JSON.stringify(state.bs)
 if stamp==last_stamp:return
 last_stamp=stamp
 for item in fort.get_children():item.queue_free()
 for b in state.bs:
  var col=teams[int(b.t)] if b.t>=0 else M
  if b.kind==-1:
   hull(b.x,1,b.z,2,2,2,M)
   post(b.x,1.84,b.z,2.1,.14,2.1,col,3)
   post(b.x,3,b.z,.15,6,.15,D)
   post(b.x+.84,5.5,b.z,1.6,.89,.08,col)
   if b.t==me.t:
    for i in 72:
     var a=TAU*i/72
     post(b.x+40*sin(a),.12,b.z+40*cos(a),3.48,.06,.12,col,3,a)
  elif b.kind==1 and b.stage==3:
   for s in [-1,1]:
    for j in [-1,1]:
     post(b.x+s*1.8,2.5,b.z+j*1.8,.34,5,.34,M)
     beam(Vector3(b.x+s*1.8,0,b.z+j*1.8),Vector3(b.x-s*1.8,4.6,b.z+j*1.8),.19,O)
   post(b.x,4.85,b.z,4,.3,4,col)
  elif b.kind==0 and b.stage==3:
   for j in 4:
    for k in 4:hull(b.x+(k-1.5)*.75,.15+j*.3,b.z,.78,.316,.96,"937659")
  elif !b.get("open",false):
   hull(b.x,b.h*.5,b.z,b.w,b.h,b.d,M)
   post(b.x,b.h,b.z,b.w+.03,.07,b.d+.03,col,3)
  if b.kind>=0 and b.stage<3:
   var s=1 if b.hits else -1
   for r in [-.78,.78]:piece(Vector3(b.x+s*b.w*.36,b.h+.13,b.z+s*b.d*.36),Vector3(.68,.08,.096),A,3,Vector3(0,0,r))
 bake(fort)
func sync_frame():
 var st=me.state
 if st!=prev_state:
  bag_open=false
  previous_shots=me.shots
  prev_state=st
  yaw=me.a
  pitch=0
  shop_open=false
  if st=="base":
   home.position=Vector3(me.x,500,me.z)
   home.rotation.y=0
   yaw=0
   pitch=0
   Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
  if st=="air":
   Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
   pitch=-.238
   for part in gun.get_children():
    if part!=hand and part!=flash:part.queue_free()
   rifle(int(me.gun),me.mods.has("grip"),me.mods.has("silencer"),me.mods.has("optic"))
   bake(gun)
  if smoke:print("SMOKE ",st," ",me.clip)
 if st=="base":
  base_target=home.to_global(Vector3(me.bx,me.eye+.085,me.bz))
  if cam.position.distance_to(base_target)>4:cam.position=base_target
 else:
  cam.position=Vector3(me.x,me.y+(.46 if st=="down" else me.get("eye",1.6)),me.z)
 if shop_open and !me.get("vendor",false):
  shop_open=false
  Input.mouse_mode=Input.MOUSE_MODE_CAPTURED
 if st=="land":stream(cam.position)
 zone.position=Vector3(state.zone.x,0,state.zone.z)
 if me.shots>previous_shots:
  previous_shots=me.shots
  pitch=clampf(pitch+deg_to_rad(me.kick),-1.45,1.45)
  yaw+=deg_to_rad(me.drift)
  shot_until=Time.get_ticks_msec()+66
 for q in state.ps:
  var guy=troops[int(q.id)]
  guy.visible=q.id!=me.id and q.state in ["land","down"] and st!="base"
  if guy.visible:
   guy.position=Vector3(q.x,q.y,q.z)
   guy.rotation=Vector3(0,q.a,1.57 if q.state=="down" else 0.0)
 for obj in effects.get_children():obj.queue_free()
 for f in state.fx:
  var pos=Vector3(f.x,f.y,f.z)
  if f.has("r"):piece(pos,Vector3.ONE*f.life*7,O,7)
  else:beam(pos,pos+Basis.from_euler(Vector3(f.v,f.a,0))*Vector3.FORWARD*minf(32,f.len),.023,A,3)
 bake(effects)
 forts()
 render_loot()
 message=me.get("msg","") if me.until>state.clock else ""
 if st=="down":message="Ранение   /   "+str(ceili(me.wait))+" с     ENTER   На базу"
 if st=="land" and me.clip==0:message="R   Перезарядить    /    Y   Сменить тип патронов"
 if state.win>=0:message="Матч завершён"
 configure()
 if smoke and OS.get_cmdline_user_args().has("--ui-check"):
  check_ui()
  return
 if smoke:
  if check_step==0 and me.get("vendor",false):
   for action in [["weapon",0],["mag",0],["ammo",1],["wing",0]]:enqueue(action[0],action[1])
   check_step=1
  if me.shots>0:
   print("SMOKE SUCCESS ",me.shots)
   get_tree().quit()
func _process(dt):
 if review:return
 if smoke and !started:launch()
 if !started:return
 var now=Time.get_ticks_msec()
 socket.poll()
 if socket.get_ready_state()==WebSocketPeer.STATE_CLOSED:
  if joined or now>connecting:
   message="Симуляция отключена"
   menu=true
   joined=false
   started=false
   hud.queue_redraw()
  elif now>=next_try:
   socket=WebSocketPeer.new()
   socket.inbound_buffer_size=8388608
   socket.max_queued_packets=1024
   socket.connect_to_url("ws://127.0.0.1:"+str(local_port))
   next_try=now+450
  return
 if socket.get_ready_state()!=WebSocketPeer.STATE_OPEN:return
 if !joined:
  joined=true
  socket.send_text(JSON.stringify({"difficulty":selected,"map":map_id}))
 if socket.get_available_packet_count():
  var buf
  while socket.get_available_packet_count():buf=socket.get_packet()
  var packet=JSON.parse_string(buf.get_string_from_utf8())
  state=packet[0]
  me=packet[1]
  menu=false
  sync_frame()
 if menu:return
 if mode==1:
  cam.position=cam.position.lerp(base_target,1-exp(-27*dt))
  hud.queue_redraw()
 counter+=dt
 if counter>=.05:
  send_input()
  counter=0
 cam.rotation=Vector3(pitch,yaw,0)
 flash.visible=now<shot_until and !me.mods.has("silencer")
 if mode==3:
  var aim=Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) and me.hand=="gun" and !bag_open
  var slide=me.stance=="slide"
  if slide:cam.rotation.z=-.064
  cam.fov=49 if aim else 68
  gun.position=Vector3(0,-.143,-.47) if aim else Vector3(.229,-.222,-.482)
  gun.rotation=Vector3.ZERO if aim else Vector3(.01,.28,-.183)
  if slide:gun.rotation.z=-.48
  if me.reload>0:gun.rotation.x=-.48

var checking=false
func check_ui():
 if checking or !me.get("vendor",false):return
 checking=true
 await photo(21)
 var e=InputEventKey.new()
 e.pressed=true
 e.physical_keycode=KEY_E
 _input(e)
 await photo(22)
 var click=InputEventMouseButton.new()
 click.pressed=true
 click.button_index=MOUSE_BUTTON_LEFT
 click.position=Vector2(335,680)
 _input(click)
 while !me.owned:await get_tree().process_frame
 click.position=Vector2(490,125)
 _input(click)
 await photo(23)
 click.position=Vector2(312,225)
 _input(click)
 while !me.med:await get_tree().process_frame
 e.physical_keycode=KEY_TAB
 _input(e)
 await photo(24)
 get_tree().quit()
