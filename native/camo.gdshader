shader_type spatial;
uniform sampler2D fabric : source_color,repeat_enable,filter_linear_mipmap;
varying vec3 local;
float hash(vec2 p){return fract(sin(dot(p,vec2(151.3,273.8)))*23528.73);}
float field(vec2 p){
 vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),t.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),t.x),t.y);
}
void vertex(){
 local=mat3(MODEL_MATRIX)*VERTEX;
}
void fragment(){
 vec2 uv=vec2(local.x+.63*local.z,local.y+.35*local.z);
 float f=.46*field(uv*20.)+.27*field(uv*47.)+.27*field(uv*128.);
 float t=texture(fabric,uv*4.).b;
 vec3 c=mix(vec3(.126,.118,.074),vec3(.202,.178,.128),smoothstep(.42,.44,f));
 c=mix(c,vec3(.076,.086,.049),smoothstep(.57,.59,f));
 c=mix(c,vec3(.038,.043,.027),smoothstep(.67,.69,f));
 ALBEDO=c*(.34+2.35*t);
 ROUGHNESS=.91;
}
