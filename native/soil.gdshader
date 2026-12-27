shader_type spatial;
uniform sampler2D gravel : source_color,repeat_enable,filter_linear_mipmap_anisotropic;
uniform sampler2D overlay : source_color,repeat_enable,filter_linear_mipmap;
uniform sampler2D grain : hint_normal,repeat_enable,filter_linear_mipmap;
uniform vec3 tint : source_color;
uniform float urban;
varying vec3 pos;
void vertex(){pos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 uv=pos.xz;
 vec3 a=texture(gravel,uv*.15).rgb;
 vec3 b=texture(overlay,(uv*mat2(vec2(.8,-.6),vec2(.6,.8)))*.082).rgb;
 float k=texture(overlay,uv*.0043).r;
 float j=texture(gravel,uv*.009).r;
 float d=smoothstep(.04,.31,k+j*.43);
 vec3 dirt=mix(a,b,.12+d*.53)*(.72+min(.52,j*1.7));
 vec2 f=abs(fract(uv*.2)-.5);
 float seam=1.-.52*smoothstep(.495,.499,max(f.x,f.y));
 ALBEDO=dirt*tint*mix(1.,seam,urban);
 NORMAL_MAP=texture(grain,uv*.15).rgb;
 ROUGHNESS=.86;
}
