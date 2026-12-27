shader_type sky;
float hash(vec2 p){return fract(sin(dot(p,vec2(134.7,218.9)))*43528.73);}
float field(vec2 p){
 vec2 a=floor(p), t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),t.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),t.x),t.y);
}
void sky(){
 vec3 d=EYEDIR;
 float h=max(.0,d.y);
 vec3 sun=normalize(vec3(-.48,.24,-1.));
 float l=clamp(dot(d,sun),0.,1.);
 vec3 sky=mix(vec3(.99,.52,.33),vec3(.11,.38,.55),smoothstep(.0,.32,h));
 sky=mix(sky,vec3(.019,.084,.24),smoothstep(.22,.85,h));
 vec2 p=d.xz/max(h,.025)*vec2(.65,1.9);
 float n=.5*field(p)+.275*field(p*2.15)+.15*field(p*4.18)+.075*field(p*9.);
 sky=mix(sky,vec3(1.,.83,.72),smoothstep(.48,.79,n)*.65*smoothstep(.04,.18,h));
 sky+=vec3(1.,.53,.22)*(.36*pow(l,8.)+.7*pow(l,90.)+2.8*smoothstep(.998,.9983,l));
 COLOR=mix(vec3(.19,.35,.48),sky,smoothstep(-.38,.015,d.y));
}
