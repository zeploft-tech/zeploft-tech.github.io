import {AdditiveBlending,BufferAttribute,BufferGeometry,Color,Group,IcosahedronGeometry,Mesh,MeshBasicMaterial,PerspectiveCamera,Points,Scene,ShaderMaterial,SphereGeometry,TorusGeometry,WebGLRenderer} from "three";
const REDUCE=window.REDUCE;
const canvas=document.getElementById('gl');
let renderer;
try{renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){canvas.remove()}
if(renderer){
const mobile=window.innerWidth<820;
renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile?1.5:2));
const scene=new Scene();
const camera=new PerspectiveCamera(45,1,.1,100);
camera.position.set(0,0,9);
const root=new Group();scene.add(root);

/* core: glowing icosahedron with shader */
const coreMat=new ShaderMaterial({
uniforms:{uTime:{value:0},uA:{value:new Color('#3d6bff')},uB:{value:new Color('#19c6b7')},uC:{value:new Color('#ff5a5f')}},
vertexShader:`uniform float uTime;varying vec3 vN;varying vec3 vP;varying float vD;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
void main(){float d=snoise(normal*1.4+uTime*.35)*.28;vD=d;vec3 p=position+normal*d;vN=normalize(normalMatrix*normal);vP=(modelViewMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*vec4(vP,1.);}`,
fragmentShader:`uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform float uTime;varying vec3 vN;varying vec3 vP;varying float vD;
void main(){vec3 v=normalize(-vP);float f=pow(1.-max(dot(vN,v),0.),2.2);vec3 col=mix(uA,uB,smoothstep(-.25,.25,vD+sin(uTime*.5)*.1));col=mix(col,uC,smoothstep(.18,.3,vD)*.6);col+=f*vec3(.6,.9,1.)*.9;gl_FragColor=vec4(col*(.35+f*1.2),.92);}`,
transparent:true});
const core=new Mesh(new IcosahedronGeometry(1.55,mobile?20:40),coreMat);
root.add(core);
const wire=new Mesh(new IcosahedronGeometry(2.25,2),new MeshBasicMaterial({color:0x5b84ff,wireframe:true,transparent:true,opacity:.14}));
root.add(wire);

/* orbit rings */
const rings=new Group();root.add(rings);
[[2.9,0x19c6b7,.5],[3.4,0x3d6bff,.35],[3.95,0xff5a5f,.22]].forEach(([r,c,o],i)=>{
const m=new Mesh(new TorusGeometry(r,.008,8,200),new MeshBasicMaterial({color:c,transparent:true,opacity:o}));
m.rotation.x=Math.PI/2+(i-1)*.45;m.rotation.y=i*.6;rings.add(m);
const dot=new Mesh(new SphereGeometry(.07,16,16),new MeshBasicMaterial({color:c}));
dot.userData={r,speed:.4+i*.18,ring:m};m.add(dot);
});

/* particles */
const N=mobile?900:2200;
const pos=new Float32Array(N*3),sz=new Float32Array(N);
for(let i=0;i<N;i++){const r=4.5+Math.random()*9,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);pos[i*3]=r*Math.sin(p)*Math.cos(t);pos[i*3+1]=r*Math.sin(p)*Math.sin(t)*.6;pos[i*3+2]=r*Math.cos(p);sz[i]=Math.random()}
const pg=new BufferGeometry();pg.setAttribute('position',new BufferAttribute(pos,3));pg.setAttribute('aS',new BufferAttribute(sz,1));
const pm=new ShaderMaterial({uniforms:{uTime:{value:0},uPR:{value:renderer.getPixelRatio()}},transparent:true,depthWrite:false,blending:AdditiveBlending,
vertexShader:`attribute float aS;uniform float uTime;uniform float uPR;varying float vS;void main(){vS=aS;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(2.+aS*4.)*uPR*(8./-mv.z)*(.7+.3*sin(uTime*2.+aS*20.));gl_Position=projectionMatrix*mv;}`,
fragmentShader:`varying float vS;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 c=mix(vec3(.24,.42,1.),vec3(.1,.78,.72),vS);gl_FragColor=vec4(c,(1.-d*2.)*.8);}`});
const pts=new Points(pg,pm);scene.add(pts);

/* band canvas: simple flowing gradient via second renderer-free 2D */
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
const desk=w>1024,tab=w>620;root.position.x=desk?3.1:(tab?2.2:2.1);root.position.y=desk?0:(tab?1.6:3.4);root.scale.setScalar(desk?1:(tab?.7:.5));}
size();window.addEventListener('resize',size);

const mouse={x:0,y:0,tx:0,ty:0};
window.addEventListener('pointermove',e=>{mouse.tx=e.clientX/window.innerWidth-.5;mouse.ty=e.clientY/window.innerHeight-.5});
let scrollP=0;window.addEventListener('scroll',()=>{scrollP=Math.min(window.scrollY/window.innerHeight,1.2)},{passive:true});

let visible=true;new IntersectionObserver(([e])=>{visible=e.isIntersecting}).observe(canvas);
const t0=performance.now();
function frame(){
const t=(performance.now()-t0)/1000*(REDUCE?.4:1);if(REDUCE){mouse.tx=mouse.ty=0;scrollP=0}
mouse.x+=(mouse.tx-mouse.x)*.05;mouse.y+=(mouse.ty-mouse.y)*.05;
coreMat.uniforms.uTime.value=t;pm.uniforms.uTime.value=t;
core.rotation.y=t*.15+mouse.x*.6;core.rotation.x=mouse.y*.5;
wire.rotation.y=-t*.08;wire.rotation.z=t*.05;
rings.rotation.y=t*.1+mouse.x*.3;rings.rotation.x=mouse.y*.3;
rings.children.forEach(m=>{const d=m.children[0];const a=t*d.userData.speed;d.position.set(Math.cos(a)*d.userData.r,Math.sin(a)*d.userData.r,0)});
pts.rotation.y=t*.02+mouse.x*.15;pts.rotation.x=mouse.y*.1;
camera.position.z=9+scrollP*4;camera.position.y=-scrollP*1.5;camera.lookAt(root.position.x*.4,0,0);
root.rotation.z=scrollP*.6;
renderer.render(scene,camera);
}
/* phones draw at about 30 frames a second: same look, half the work */
let last=0;
function loop(now=0){requestAnimationFrame(loop);if(!visible||document.hidden||(mobile&&now-last<30))return;last=now;frame()}
loop()
if(!window.__introDone){window.__introDone=1;window.__intro&&window.__intro()}
}

/* CTA band: 3D particle wave field */
const bc=document.getElementById('band');
const startBand=()=>{let br;try{br=new WebGLRenderer({canvas:bc,antialias:true,alpha:true})}catch(e){}
if(br){
br.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
const bs=new Scene(),bcam=new PerspectiveCamera(50,1,.1,100);bcam.position.set(0,5.5,11);bcam.lookAt(0,0,0);
const GX=window.innerWidth<820?60:120,GZ=40,arr=new Float32Array(GX*GZ*3);
for(let x=0;x<GX;x++)for(let z=0;z<GZ;z++){const k=(x*GZ+z)*3;arr[k]=(x/(GX-1)-.5)*28;arr[k+1]=0;arr[k+2]=(z/(GZ-1)-.5)*14}
const bg=new BufferGeometry();bg.setAttribute('position',new BufferAttribute(arr,3));
const bmat=new ShaderMaterial({uniforms:{uTime:{value:0},uM:{value:new Color(0,0,0)},uPR:{value:br.getPixelRatio()}},transparent:true,depthWrite:false,blending:AdditiveBlending,
vertexShader:`uniform float uTime;uniform vec3 uM;uniform float uPR;varying float vH;varying float vX;void main(){vec3 p=position;float d=distance(p.xz,uM.xz);float h=sin(p.x*.45+uTime)*.55+cos(p.z*.6+uTime*.8)*.45+sin(d*1.4-uTime*3.)*.9*exp(-d*.25)*uM.y;p.y=h;vH=h;vX=position.x/28.+.5;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(2.2+h*1.2)*uPR*(10./-mv.z);gl_Position=projectionMatrix*mv;}`,
fragmentShader:`varying float vH;varying float vX;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 a=vec3(.24,.42,1.),b=vec3(.1,.78,.72),c=vec3(1.,.35,.37);vec3 col=mix(mix(a,b,vX),c,smoothstep(.6,1.4,vH));gl_FragColor=vec4(col,(1.-d*2.)*(.55+vH*.3));}`});
const field=new Points(bg,bmat);bs.add(field);
const bsz=()=>{const w=bc.clientWidth,h=bc.clientHeight;br.setSize(w,h,false);bcam.aspect=w/h;bcam.updateProjectionMatrix()};bsz();window.addEventListener('resize',bsz);
const tm={x:0,z:0,s:0},cm={x:0,z:0,s:0};
bc.parentElement.addEventListener('pointermove',e=>{const r=bc.getBoundingClientRect();tm.x=((e.clientX-r.left)/r.width-.5)*24;tm.z=((e.clientY-r.top)/r.height-.5)*12;tm.s=1});
bc.parentElement.addEventListener('pointerleave',()=>{tm.s=0});
let bv=false;new IntersectionObserver(([e])=>{bv=e.isIntersecting}).observe(bc);
const b0=performance.now();
function bf(){const t=(performance.now()-b0)/1000*(REDUCE?.35:1);cm.x+=(tm.x-cm.x)*.08;cm.z+=(tm.z-cm.z)*.08;cm.s+=(tm.s-cm.s)*.05;bmat.uniforms.uTime.value=t;bmat.uniforms.uM.value.set(cm.x,cm.s,cm.z);field.rotation.y=Math.sin(t*.1)*.08;br.render(bs,bcam)}
(function bl(){requestAnimationFrame(bl);if(bv&&!document.hidden)bf()})();
}};
/* the band sits far down the page, so it starts only when the visitor gets near it */
if(bc){const near=new IntersectionObserver(([e])=>{if(e.isIntersecting){near.disconnect();startBand()}},{rootMargin:'600px'});near.observe(bc)}
