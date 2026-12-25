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
uniform sampler2D env,grain,face,receiver;
uniform highp sampler3D chamber;
uniform vec3 corner,extents,travel;
vec3 sampleField(vec3 n){
 vec3 q=(pos+n*travel.z*.0126-corner)/extents;
 if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return vec3(.73,.84,.5);
 q.z=clamp(q.z/2.,.004,.496);
 vec3 a=texture(chamber,q).xyz;
 return mix(a,texture(chamber,q+vec3(0.,0.,.5)).xyz,travel.x);
}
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
   vec4 glyph=texture(face,st,-.34);if(glyph.a<.28)discard;
   frag=vec4(col.rgb*(.81+.19*max(0.,dot(n,sun))),1.);return;
 }
 float visibility=blocked(n);
 if(type==8.){
   if(n.y<.95)discard;
   vec2 p=(pos.xz-centre.xz)/scale;
   float ao=exp(-dot(p*vec2(2.3,3.7),p*vec2(2.3,3.7)));
   vec2 hit=.5+(pos.xz-corner.xz-extents.xz*.5)/(travel.z*2.35);
   vec2 g=texture(receiver,hit).rg;
   float matte=mix(g.r,g.g,travel.x);
   float edge=1.-smoothstep(.43,.5,max(abs(hit.x-.5),abs(hit.y-.5)));
   float contact=clamp(mix(.27*(1.-visibility)+.53*ao,.89*matte*edge+.095*(1.-visibility)+.1*ao,travel.y),0.,.93);
   frag=vec4(.026,.018,.011,contact);return;
 }
 vec3 field=sampleField(n);
 float ambient=clamp((field.x-.12)*1.55,0.,1.);
 float warmth=(field.z-.5)*travel.y;
 float live=visibility;
 visibility=mix(.34+.66*visibility,.105+.18*visibility+.715*field.y,travel.y);
 vec2 u=vec2(coord.x+.47*coord.z,coord.y+.64*coord.z);
 vec3 a=texture(grain,u*.21).rgb,b=texture(grain,u*.038).rgb;
 float patina=b.x*.49+a.y*.25+.26*texture(grain,u*.016).z;
 float grainline=texture(grain,u*vec2(.015,.58)).x;
 vec3 base=pow(col.rgb,vec3(2.2));
 float metal=col.a,rough=finish.x,alpha=1.;
 float variation=patina-.5;
 if(type==1.){
   float wear=clamp(variation*.55+(grainline-.5)*.19,-.25,.27);
   float lines=texture(grain,u*vec2(.004,.315)).y;
   float cut=smoothstep(.735,.95,lines)*smoothstep(.4,.84,b.r);
   float polish=smoothstep(.21,.85,b.z);
   rough+=.04-.06*polish-.09*cut;
   base*=.82+.36*polish+cut*.55;
   rough=clamp(rough+wear,.12,.78);
   base*=.94+wear*1.20;
   vec3 t=normalize(cross(n,tangent)+vec3(.0001));
   n=normalize(n+.049*(grainline-.5)*t+.018*(a-.5)+.05*cut*t);
 }else if(type==4.){
   float growth=texture(grain,u*vec2(.027,.32)).b;
   float grainArc=29.*u.y+.97*u.x+2.9*b.g+6.*texture(grain,u*.009).x;
   base*=.63+.097*sin(grainArc)+.057*sin(3.*grainArc)+.28*(growth-.48)+variation*.51;
   rough+=variation*.1;
   n=normalize(n+.023*(a-.5));
 }else{
   float textureAmount=type==2.?.143:type==7.?.173:type==6.?.072:.022;
   if(type==3.){
    float speck=smoothstep(.68,.93,a.z)*smoothstep(.4,.8,b.z);
    base=base*(.99+.22*variation)+vec3(.023,.014,.006)*speck;
    rough+=.12*(b.g-.45);
   }
   n=normalize(n+textureAmount*(a-.5));
   base*=1.+textureAmount*variation;
   if(type==7.)base*=.92+.085*(cos(u.x*280.)+cos(u.y*260.));
 }
 vec3 f=mix(vec3(type==3.?.063:.041),base,metal);
 vec3 R=reflect(-v,n);
 float ndv=clamp(dot(n,v),0.,1.);
 vec3 fres=f+(max(vec3(1.-rough),f)-f)*power5(1.-ndv);
 vec3 room=probe(R,rough);
 // Two rectangular sources subtend the same angles as the window and white card
 // in the stamp scene. They roll across the turned and burnished profiles.
 vec3 right=normalize(vec3(.412,0.,.575));
 vec3 up=cross(right,sun);
 float feather=.025+rough*rough*.79;
 float window=(1.-smoothstep(.305-feather,.305+feather,abs(dot(R,right))))*(1.-smoothstep(.382-feather,.382+feather,abs(dot(R,up))))*smoothstep(.35,.79,dot(R,sun));
 float rim=(1.-smoothstep(.123-feather,.123+feather,abs(dot(R,normalize(vec3(-.32,0.,.95))))))*(1.-smoothstep(.5-feather,.5+feather,abs(R.y-.19)))*smoothstep(.33,.82,R.x);
 float strip=(1.-smoothstep(.028-feather,.028+feather,abs(R.y-.68)))*smoothstep(.03,.57,R.z);
 room+= (window*vec3(3.4,2.98,2.45)*visibility+rim*vec3(2.26,2.33,2.51)+strip*vec3(1.38,1.21,.98))*(1.-rough)*(1.-rough);
 // Broad warm window, cooler card, narrow strip of rim light.
 vec3 lit=varnish(base,f,metal,rough,n,v,sun,vec3(3.17,2.86,2.48),.095)*(.075+.925*visibility);
 lit+=varnish(base,f,metal,rough,n,v,normalize(vec3(.86,.18,.43)),vec3(.61,.71,.82),.076);
 lit+=varnish(base,f,metal,rough,n,v,normalize(vec3(-.28,.62,-.88)),vec3(1.64,1.27,.86),.054);
 float occlusion=mix((.58+.42*live)*(.7+.3*smoothstep(.0,.34,pos.y)),(.13+.87*ambient*ambient)*(.84+.16*smoothstep(.0,.18,pos.y)),travel.y);
 vec3 diffuse=mix(vec3(.205,.154,.10),vec3(.58,.62,.65),.5*n.y+.5);
 lit+=occlusion*((.36+diffuse*.58)*base*(1.-metal)*.72+(room*1.15+diffuse*.35)*fres);
 lit*=(.49+.51*occlusion)*vec3(1.026+.42*warmth,1.,.966-.54*warmth);
 if(type==5.){
   if(dot(n,v)<0.)discard;
   vec2 t=abs(R.xy+vec2(.52,-.42));
   float pane=(1.-smoothstep(.175,.249,t.x))*(1.-smoothstep(.264,.34,t.y))*smoothstep(.21,.59,R.z)*(.24+.76*smoothstep(.0,.029,t.x)*smoothstep(.0,.021,t.y));
   alpha=clamp(.028+.47*power5(1.-ndv)+.42*pane+.085*window+.12*rim+.06*strip+.024*dot(lit,vec3(.333)),.028,.62);
   lit+=pane*vec3(.96,1.16,1.29);
   lit=mix(lit,room*.89+.06,.33);
 }
 lit=max(vec3(0.),lit);
 // Soft highlight roll-off preserves differences between nickel and old brass.
 vec3 display=lit*(1.97*lit+.106)/(lit*(2.16*lit+.63)+.15);
 display=display*.98+.002;
 frag=vec4(pow(clamp(display,0.,1.),vec3(.454545)),alpha);
}`
export const depthFrag=`#version 300 es
precision highp float;
void main(){}`
