/**
 * GLSL for the particle cloud.
 *
 * Simplex noise: Ian McEwan / Ashima Arts, MIT licence.
 * https://github.com/ashima/webgl-noise
 */

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`

export const vertexShader = /* glsl */ `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute float aRand;
uniform float uMix;    // 0..1 blend between the two forms
uniform float uTime;
uniform float uSize;   // particle size in world units
uniform float uPx;     // pixels per world unit at distance 1
uniform float uFocus;  // distance of the focal plane from the camera
uniform float uVel;    // smoothed scroll speed, 0..1
uniform float uWave;   // 0..1 strength of the rolling swell (wave field scene)
uniform float uRadial; // 1 = morph ripples out from the centre instead of sweeping upward
uniform vec3 uMouse;   // cursor position in the cloud's local space
uniform vec3 uColA;
uniform vec3 uColB;
varying vec3 vCol;
varying float vA;
${NOISE}
void main(){
  // The morph sweeps through the form from bottom to top, each particle
  // slightly out of step with its neighbours.
  float order=mix(clamp(.5+aFrom.y*.32,0.,1.),clamp(length(mix(aFrom,aTo,.5).xz)*.6,0.,1.),uRadial);
  float t=clamp(uMix*1.95-order*.55-aRand*.4,0.,1.);
  t=t*t*t*(t*(6.*t-15.)+10.);
  vec3 p=mix(aFrom,aTo,t);
  float burst=sin(t*3.14159);

  // Rolling swell along the wave field's surface normal (the field is tilted .61 rad).
  float wz=dot(p,vec3(0.,-.573,.82));
  p+=vec3(0.,.82,.573)*uWave*(sin(p.x*2.6+uTime*1.05)*.1+sin(wz*3.7-uTime*.8+p.x*1.2)*.08);

  // Organic drift at rest, a swirl of turbulence in mid-morph.
  vec3 q=p*1.35+vec3(0.,uTime*.11,aRand*.6);
  vec3 flow=vec3(snoise(q),snoise(q+vec3(31.4,0.,7.1)),snoise(q+vec3(0.,17.3,3.1)));
  p+=flow*(.02+burst*.46*(.4+aRand)+abs(uVel)*.1)+vec3(-p.z,.25*sin(aRand*20.),p.x)*burst*.6;

  // The cursor pushes nearby particles aside.
  vec3 dm=p-uMouse;
  float dl=length(dm);
  p+=normalize(dm+vec3(1e-4))*smoothstep(.6,0.,dl)*.24;

  vec4 mv=modelViewMatrix*vec4(p,1.);
  float depth=-mv.z;
  float coc=abs(depth-uFocus);                                  // depth of field
  float wave=pow(max(0.,sin(p.y*2.4+p.x*.8-uTime*1.25)),12.);   // travelling band of light
  float tw=.62+.38*sin(uTime*1.6+aRand*50.);                    // twinkle
  float big=step(.985,aRand);                                   // a few larger sparks

  gl_PointSize=uSize*(.55+aRand*.9+big*2.6)*(1.+coc*1.25+wave*.6)*uPx/depth;
  vCol=mix(uColA,uColB,clamp(.5+p.y*.42+flow.x*.25+big*.5+wave*.6,0.,1.));
  vA=tw*(.55+big*.45)*(1.+wave*1.5)/(1.+coc*coc*2.4);
  gl_Position=projectionMatrix*mv;
}
`

export const fragmentShader = /* glsl */ `
precision mediump float;
uniform float uOp;
varying vec3 vCol;
varying float vA;
void main(){
  float d=length(gl_PointCoord-.5);
  float a=smoothstep(.5,0.,d);
  a=a*a*a+smoothstep(.12,0.,d)*.6;
  gl_FragColor=vec4(vCol,a*vA*uOp);
}
`
