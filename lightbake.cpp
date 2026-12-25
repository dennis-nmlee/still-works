// C++17, OpenMP, Intel Embree 4. Public single-ray ABI subset.
// Build: g++ -O3 -fopenmp -std=c++17 lightbake.cpp -l:libembree4.so.4 -o baker
#include <cstdint>
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cassert>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator*(float v)const{return {x*v,y*v,z*v};}
 V operator*(V v)const{return {x*v.x,y*v.y,z*v.z};}
};
struct alignas(16) Ray{V p;float tnear;V d;float time;float tfar;unsigned mask,id,flags;};
struct alignas(16) Hit{Ray ray; V normal;float u,v;unsigned tri,geom,spare[16];};
extern "C"{
 void* rtcNewDevice(const char*);
 void* rtcNewGeometry(void*,int);
 void* rtcNewScene(void*);
 void* rtcSetNewGeometryBuffer(void*,int,unsigned,int,size_t,size_t);
 void rtcCommitGeometry(void*);
 void rtcCommitScene(void*);
 unsigned rtcAttachGeometry(void*,void*);
 void rtcReleaseScene(void*);
 void rtcReleaseGeometry(void*);
 void rtcReleaseDevice(void*);
 void rtcIntersect1(void*,Hit*,void*);
 void rtcOccluded1(void*,Ray*,void*);
}
void *dev,*scene;
struct Face{V a,b,c,color;};
vector<Face> faces;
void build(){
 unsigned n=0;assert(fread(&n,4,1,stdin));faces.resize(n);assert(fread(faces.data(),sizeof(Face),n,stdin)==n);
 scene=rtcNewScene(dev);
 auto geom=rtcNewGeometry(dev,0);
 auto points=(V*)rtcSetNewGeometryBuffer(geom,1,0,0x9003,sizeof(V),n*3);
 auto indices=(unsigned*)rtcSetNewGeometryBuffer(geom,0,0,0x5003,12,n);
 assert(points&&indices);
 for(unsigned i=0;i<n;i++){
  points[3*i]=faces[i].a;points[3*i+1]=faces[i].b;points[3*i+2]=faces[i].c;
  for(unsigned j=3*i;j<3*i+3;j++)indices[j]=j;
 }
 rtcCommitGeometry(geom);rtcAttachGeometry(scene,geom);rtcReleaseGeometry(geom);rtcCommitScene(scene);
}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V unit(V a){return a*(1.f/sqrtf(1.e-9f+dot(a,a)));}
unsigned char quantize(float x){return (unsigned char)clamp(255*x+.5f,0.f,255.f);}
constexpr int W=96,H=80,D=64,B=384,WIDTH=W*8,ROWS=H*8;
float scale;
V corner,span;
V sun=unit({-.575,.707,.412}),side=unit({.412,0,.575}),up={.406,.707,-.292};
bool lit(V o,V dir){
 Ray ray{o,.0005f,dir,0,scale*3,~0u,0,0};rtcOccluded1(scene,&ray,nullptr);return ray.tfar>=0;
}
constexpr int S=64;
V hemi[2*S],keyLight[2*S];
void directions(){
 for(int j=0;j<2*S;j++){
  float phi=j*2.39996323f,t=(j+.5f)/(2*S),y=1-2*t,r=sqrtf(1-y*y);
  hemi[j]={r*cosf(phi),y,r*sinf(phi)};
  float a=(j%8+.5f)/8-.5f,b=(j/8+.5f)/16-.5f;
  keyLight[j]=unit(sun+side*(a*.69f)+up*(b*.79f));
 }
}
void probes(vector<unsigned char>&image,int pose){
 // Ambient visibility, area-light visibility, and reflected warmth.
 #pragma omp parallel for schedule(dynamic,2)
 for(int zy=0;zy<D*H;zy++){
  int z=zy/H,y=zy%H;
  for(int x=0;x<W;x++){
   V p=corner+span*V{(x+.5f)/W,(y+.5f)/H,(z+.5f)/D};
   float occ=0,shade=0,warm=0;
   for(int j=0;j<S;j++){
    V dir=hemi[j*2];Hit q;q.ray={p,.0001f,dir,0,scale*.45f,~0u,0,0};q.geom=~0u;
    rtcIntersect1(scene,&q,nullptr);
    if(q.geom!=~0u){
     float weight=1/(1+q.ray.tfar*(8.8f/scale));
     V c=faces[q.tri].color;
     float facing=fabsf(dot(unit(q.normal),sun));
     occ+=weight*(1-.23f*c.y);warm+=weight*(c.x-c.z)*(.5f+.5f*facing);
    }else if(dir.y<0){
     float a=.042f/(.2f+p.y/scale*4);occ+=a;warm-=a*.12f;
    }
    shade+=lit(p,keyLight[(j*29)%128]);
   }
   int index=pose*ROWS*3*WIDTH+(z/8*H+y)*WIDTH+z%8*W+x;
   image[index]=quantize(1-occ/S);image[index+ROWS*WIDTH]=quantize(shade/S);image[index+2*ROWS*WIDTH]=quantize(.5f+warm/S*1.6f);
  }
 }
 // A denser ground receiver separates feet from hovering parts.
 #pragma omp parallel for schedule(dynamic,2)
 for(int z=0;z<B;z++)for(int x=0;x<B;x++){
  V p=corner+span*.5f+V{((x+.5f)/B-.5f)*2.35f*scale,0,((z+.5f)/B-.5f)*2.35f*scale};p.y=.0001f;
  float occ=0,shade=0;
  for(int j=0;j<S;j++){
   V dir=hemi[j];Hit q;q.ray={p,.0001f,dir,0,scale*.75f,~0u,0,0};q.geom=~0u;
   rtcIntersect1(scene,&q,nullptr);
   if(q.geom!=~0u)occ+=dir.y*2/(1+q.ray.tfar*6/scale);
   shade+=!lit(p,keyLight[2*j]);shade+=!lit(p,keyLight[2*j+1]);
  }
  image[6*ROWS*WIDTH+z*WIDTH+pose*B+x]=quantize(.51f*shade/(2*S)+.58f*occ/S);
 }
}
int main(){
 assert(fread(&corner,sizeof(V),1,stdin)&&fread(&span,sizeof(V),1,stdin)&&fread(&scale,4,1,stdin));
 dev=rtcNewDevice(nullptr);directions();
 vector<unsigned char>a((ROWS*6+B)*WIDTH);
 for(int i=0;i<2;i++){build();probes(a,i);rtcReleaseScene(scene);}
 rtcReleaseDevice(dev);
 fwrite(a.data(),1,a.size(),stdout);
}
