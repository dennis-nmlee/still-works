// Two views of one assembly share the same vertex positions, including the edge fillets.
export const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in mat4 model;
layout(location=6) in vec4 size;
layout(location=7) in vec4 colour;
layout(location=8) in vec4 data;
layout(location=9) in vec4 uv;
uniform mat4 camera, light;
out vec3 pos, coord, N, L, tangent;
flat out vec4 col;
flat out vec3 finish;
out vec2 st;
void main(){
 vec3 n=normal, p=vertex*size.xyz;
 float k=data.z,r=size.w;
 if(k==0.0)p+=r*(normal-vertex);
 if(k==1.0){
   float radius=vertex.y>0.0?size.z:size.x;
   p.xz=vertex.xz*(radius-r)+r*normal.xz;
   p.y=vertex.y*(size.y-r)+r*normal.y;
   n.y+=length(n.xz)*(size.x-size.z)/max(.001,2.0*size.y);
 }
 if(k==2.0)n/=max(vec3(.00001),size.xyz);
 if(k==3.0)p+=r*(normal-vertex);
 pos=(model*vec4(p,1.)).xyz;coord=p;N=mat3(model)*normalize(n);
 tangent=mat3(model)[0];col=colour;finish=data.xyz;
 st=uv.xy+uv.zw*(.5+.5*vertex.xy*vec2(1.,-1.));
 gl_Position=camera*vec4(pos,1.);L=(light*vec4(pos,1.)).xyz*.5+.5;
}`
export const fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 pos,coord,N,L,tangent;
flat in vec4 col;
flat in vec3 finish;
in vec2 st;
out vec4 frag;
uniform sampler2D env,grain,face;
uniform sampler2DShadow depth;
uniform vec3 eye,centre;
uniform vec2 pixel;
uniform float scale;
uniform bool simple;
const vec3 sun=vec3(-.575,.707,.412);
const float PI=3.141592654;
float power5(float a){float b=a*a;return b*b*a;}
vec3 probe(vec3 v,float rough){
 vec2 uv=vec2(.5+atan(v.x,v.z)/(2.*PI),acos(clamp(v.y,-1.,1.))/PI);
 vec3 rgb=textureLod(env,uv,clamp(rough*7.5,0.,7.)).rgb;
 return (exp2(rgb*9.80769)-1.)*.125;
}
float blocked(vec3 n){
 if(any(lessThan(L,vec3(0.)))||any(greaterThan(L,vec3(1.))))return 1.;
 float v=0.,bias=.00032+.00065*(1.-abs(dot(n,sun)));
 if(simple)return texture(depth,vec3(L.xy,L.z-bias));
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  v+=texture(depth,vec3(L.xy+vec2(float(i),float(j))*pixel,L.z-bias));
 }
 return v/9.;
}
vec3 varnish(vec3 base,vec3 F,float metal,float a,vec3 n,vec3 v,vec3 l,vec3 energy,float rad){
 vec3 h=normalize(v+l);
 float nl=max(0.,dot(n,l)),nv=max(.05,dot(n,v)),nh=max(0.,dot(n,h)),hv=max(.0,dot(h,v));
 float b=min(1.,a*a+rad),b2=b*b;
 float denom=nh*nh*(b2-1.)+1.,D=b2/(PI*denom*denom);
 float k=(a+1.)*(a+1.)*.125;
 vec3 schlick=F+(1.-F)*power5(1.-hv);
 float G=1./(4.*mix(nv,1.,k)*mix(nl,1.,k));
 return (base*(1.-metal)*(1.-schlick)/PI+D*G*schlick)*nl*energy;
}
void main(){
 vec3 n=normalize(N),v=normalize(eye-pos);
 float type=finish.y;
 if(finish.z==5.){
   vec4 glyph=texture(face,st);if(glyph.a<.28)discard;
   frag=vec4(col.rgb*(.81+.19*max(0.,dot(n,sun))),1.);return;
 }
 float visibility=blocked(n);
 if(type==8.){
   if(n.y<.95)discard;
   vec2 p=(pos.xz-centre.xz)/scale;
   float ao=exp(-dot(p*vec2(2.3,3.7),p*vec2(2.3,3.7)));
   float contact=clamp(.53*(1.-visibility)+.6*ao,0.,.83);
   frag=vec4(.026,.018,.011,contact);return;
 }
 vec2 u=vec2(coord.x+.47*coord.z,coord.y+.64*coord.z);
 vec3 a=texture(grain,u*.18).rgb,b=texture(grain,u*.052).rgb;
 float patina=b.x*.49+a.y*.25+.26*texture(grain,u*.016).z;
 float grainline=texture(grain,u*vec2(.015,.58)).x;
 vec3 base=pow(col.rgb,vec3(2.2));
 float metal=col.a,rough=finish.x,alpha=1.;
 float variation=patina-.5;
 if(type==1.){
   float wear=clamp(variation*.5+(grainline-.5)*.21,-.25,.27);
   rough=clamp(rough+wear,.12,.78);
   base*=.94+wear*1.20;
   vec3 t=normalize(cross(n,tangent)+vec3(.0001));
   n=normalize(n+.066*(grainline-.5)*t+.029*(a-.5));
 }else if(type==4.){
   float growth=texture(grain,u*vec2(.027,.32)).b;
   base*=.78+.25*sin(32.*u.y+5.*b.g+u.x*.8)+.55*(growth-.27)+variation*.67;
   rough+=variation*.1;
   n=normalize(n+.023*(a-.5));
 }else{
   float textureAmount=type==2.?.29:type==7.?.26:type==6.?.08:.043;
   n=normalize(n+textureAmount*(a-.5));
   base*=1.+textureAmount*variation;
   if(type==7.)base*=.92+.085*(cos(u.x*280.)+cos(u.y*260.));
 }
 vec3 f=mix(vec3(type==3.?.063:.041),base,metal);
 vec3 R=reflect(-v,n);
 float ndv=clamp(dot(n,v),0.,1.);
 vec3 fres=f+(max(vec3(1.-rough),f)-f)*power5(1.-ndv);
 vec3 room=probe(R,rough);
 // Broad warm window, cooler card, narrow strip of rim light.
 vec3 lit=varnish(base,f,metal,rough,n,v,sun,vec3(3.17,2.86,2.48),.095)*(.075+.925*visibility);
 lit+=varnish(base,f,metal,rough,n,v,normalize(vec3(.86,.18,.43)),vec3(.61,.71,.82),.076);
 lit+=varnish(base,f,metal,rough,n,v,normalize(vec3(-.28,.62,-.88)),vec3(1.64,1.27,.86),.054);
 float occlusion=(.52+.48*visibility)*(.68+.32*smoothstep(.0,.34,pos.y));
 vec3 diffuse=mix(vec3(.205,.154,.10),vec3(.58,.62,.65),.5*n.y+.5);
 lit+=occlusion*((.36+diffuse*.58)*base*(1.-metal)*.72+(room*1.15+diffuse*.35)*fres);
 if(type==5.){
   if(dot(n,v)<0.)discard;
   alpha=clamp(.04+.54*power5(1.-ndv)+.043*dot(lit,vec3(.333)),.045,.48);
   lit=mix(lit,room*.89+.08,.65);
 }
 vec3 display=lit*(2.33*lit+.035)/(lit*(2.15*lit+.59)+.15);
 frag=vec4(pow(clamp(display,0.,1.),vec3(.454545)),alpha);
}`
export const depthFrag=`#version 300 es
precision highp float;
void main(){}`
