/* =====================================================================
   REAL: 실사풍 그리기 층 (real.html 에만 들어감)
   땅(높낮이·질감) · 바다(반사·깊이) · 하늘(구름·해) · 진짜 그림자 · 나무(가지+잎 송이) · 후처리
   그림 파일 없이 전부 코드로 그림. 기기 성능에 따라 3단계(높음 2 · 보통 1 · 가벼움 0)로 자동 조절
   ===================================================================== */
function realQ0(){if(realQ0.v===undefined){const f=(/[?&]q=(high|mid|low)/.exec(location.search)||[])[1];realQ0.f=f;realQ0.ph=matchMedia("(pointer:coarse)").matches||Math.min(innerWidth,innerHeight)<620;realQ0.v=f?{high:2,mid:1,low:0}[f]:(realQ0.ph?0:1);}return realQ0.v;}
function realFlat(g){const n=g.toNonIndexed();n.computeVertexNormals();return n;}// 지붕처럼 각진 면은 면마다 따로 빛을 받게
/* 건물·소품 재질: 꼭짓점에서만 빛을 계산하는 가벼운 방식(예전과 같은 무게) + 색을 실제 밝기 값으로 */
function realMat(c,o){o=o||{};const p={};for(const k in o)if(k!=="_roof"&&k!=="flatShading")p[k]=o[k];
  const m=new THREE.MeshLambertMaterial(Object.assign({color:c},p));m.color.convertSRGBToLinear();m.userData.real=1;if(o._roof)m.userData.roof=1;
  if(REAL&&REAL.dress)REAL.dress(m);else(realMat.wait=realMat.wait||[]).push(m);return m;}
var REAL=(function(){
const R={},T0=performance.now();let Q=realQ0();const forced=realQ0.f,PHN=realQ0.ph;// PHN: 폰(작은 무늬·잔디 포기 없음)
const V3=THREE.Vector3,lin=h=>new THREE.Color(h).convertSRGBToLinear();
/* ---------- noise + texture tools ---------- */
function srand(s){let v=s>>>0||1;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};}
const rr=srand(20261218);
function ph(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function pn(x,y,per){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),m=k=>((k%per)+per)%per;
  return (ph(m(xi),m(yi))*(1-u)+ph(m(xi+1),m(yi))*u)*(1-v)+(ph(m(xi),m(yi+1))*(1-u)+ph(m(xi+1),m(yi+1))*u)*v;}
function pf(u,v,per,oct){let s=0,a=.5,f=1,n=0;for(let o=0;o<oct;o++){s+=a*pn(u*per*f,v*per*f,per*f);n+=a;a*=.5;f*=2;}return s/n;}
const wn=(x,z,s)=>pf((x+300)/(s*64),(z+300)/(s*64),64,3);// 넓은 무늬(세계 좌표)
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function mkc(n,m){const c=document.createElement("canvas");c.width=n;c.height=m||n;return c;}
function tex(c,srgb,rep){const t=new THREE.CanvasTexture(c);if(rep!==false)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHN?2:4;if(srgb)t.encoding=THREE.sRGBEncoding;return t;}
function pix(N,fn){const c=mkc(N),x=c.getContext("2d"),im=x.createImageData(N,N),d=im.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,v=fn(i/N,j/N,i,j);d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=v.length>3?v[3]:255;}x.putImageData(im,0,0);return c;}
function nrm(N,hf,st){const A=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)A[j*N+i]=hf(i/N,j/N,i,j);
  return tex(pix(N,(u,v,i,j)=>{const l=A[j*N+(i+N-1)%N],r=A[j*N+(i+1)%N],up=A[((j+N-1)%N)*N+i],dn=A[((j+1)%N)*N+i];let nx=-(r-l)*st,ny=(dn-up)*st;const m=Math.hypot(nx,ny,1);return [(nx/m*.5+.5)*255,(ny/m*.5+.5)*255,(1/m*.5+.5)*255];}),false);}
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const TN=PHN?256:512,TX={};
TX.noise=tex(pix(256,(u,v)=>[pf(u,v,8,4)*255,pf(u+.37,v+.11,8,4)*255,pf(u+.71,v+.53,16,3)*255,pf(u+.19,v+.83,16,3)*255]),false);
{const c=pix(TN,(u,v)=>{const g=pf(u,v,6,4),g2=pf(u+.3,v+.6,48,2);return mul(mixc([52,88,34],[104,142,58],g),.84+.34*g2);}),x=c.getContext("2d"),N=TN,k=N/512;
  for(let i=0;i<(PHN?4000:15000);i++){const bx=rr()*N,by=rr()*N,len=(4+rr()*8)*k,a=(rr()-.5)*1.1;x.strokeStyle=`hsla(${72+rr()*38},${34+rr()*24}%,${22+rr()*30}%,.75)`;x.lineWidth=(.9+rr()*.9)*k;
    for(const ox of [0,bx<14?N:bx>N-14?-N:null])for(const oy of [0,by<14?N:by>N-14?-N:null]){if(ox===null||oy===null)continue;x.beginPath();x.moveTo(bx+ox,by+oy);x.lineTo(bx+ox+Math.sin(a)*len,by+oy-Math.cos(a)*len);x.stroke();}}
  TX.grassC=tex(c,true);}
TX.sandC=tex(pix(TN,(u,v,i,j)=>{const g=pf(u,v,5,4),s=ph(i,j);return mul(mixc([206,186,142],[236,222,184],g),.93+.11*s);}),true);
TX.rockC=tex(pix(TN,(u,v)=>{const g=pf(u,v,5,4),r=1-Math.abs(pf(u+.2,v+.4,9,3)*2-1),st=.5+.5*Math.sin((v*26+pf(u,v,4,3)*7)*3.1);return mul(mixc([84,80,72],[176,168,152],g*.6+r*.4),.86+.14*st);}),true);
{const pk=(u,v)=>{const row=Math.floor(v*8),fu=((u*8+(row%2)*.5)%1+1)%1,fv=(v*8)%1;return [fu,fv,Math.floor(u*8+(row%2)*.5),row];},hf=(u,v)=>{const [fu,fv]=pk(u,v);return (fu<.05||fv<.05)?0:1;};
  TX.paveC=tex(pix(TN,(u,v,i,j)=>{const [fu,fv,cx,cy]=pk(u,v),t=ph(cx+2,cy+4);return (fu<.05||fv<.05)?[150,143,130]:mul(mixc([196,186,168],[222,214,198],t),.94+.09*ph(i,j));}),true);}
TX.barkC=tex(pix(128,(u,v)=>{const g=pf(u*3,v*.4,10,4);return mul(mixc([62,46,34],[118,92,68],g),.9);}),true);
TX.waterN=nrm(PHN?256:512,(u,v)=>{const a=pf(u,v,6,4),b=1-Math.abs(pf(u+.5,v+.2,10,3)*2-1);return a*.6+b*b*.4;},9);
/* ---------- 땅 높이: 가운데는 예전과 같은 평지(0.9), 물가는 모래사장으로 완만하게 잠김 ---------- */
function landH0(x,z){let h=SEABED;const r=rhoAt(x,z);
  if(r<1.5){let m;if(r<=.9)m=.9;else if(r<=1.03)m=.9-1.58*sm(.9,1.03,r);else m=-.68+(SEABED+.68)*sm(1.03,1.5,r);h=m;
    if(r<.92)for(const o of OREUM){const d=Math.hypot(x-o[0],z-o[1]);if(d<o[2]){const b=.9+o[2]*.62*(1-sm(o[2]*.36,o[2],d));if(b>h)h=b;}}}
  for(const I of ISLES){const dx=x-I.x,dz=z-I.z,lim=I.r*2.5;if(dx>lim||dx<-lim||dz>lim||dz<-lim)continue;const ri=rhoI(I,x,z);if(ri>=1.5)continue;
    let m;if(I===DC)m=beachH(ri);else if(ri<=.88)m=.9;else if(ri<=1.03)m=.9-1.58*sm(.88,1.03,ri);else m=-.68+(SEABED+.68)*sm(1.03,1.5,ri);if(m>h)h=m;}
  return h;}
function landH(x,z){const h=landH0(x,z);return h<-1.3?h+(wn(x,z,9)-.5)*.7*sm(-1.3,-2.6,h):h;}
R.landH=landH;
R.landY=function(x,z){if(onBridge(x,z))return 1.01;if(onPier(x,z))return PIER.top;const h=landH0(x,z);if(h>.9+1e-3)return h;if(h>=.9-1e-6)return groundAt(x,z);return h>SEA_Y-.5?h:null;};
/* ---------- 하늘 ---------- */
const SU={tSk:{value:TX.noise},sunD:{value:new V3(-.6,.62,.4).normalize()},zen:{value:new V3(.085,.26,.62)},hor:{value:new V3(.5,.68,.88)},glow:{value:new V3(1,.85,.6)},cloudL:{value:new V3(1.2,1.16,1.08)},cloudD:{value:new V3(.62,.68,.78)},disk:{value:1},ct:{value:0}};
const SKY_GL=`uniform vec3 sunD,zen,hor,glow,cloudL,cloudD;uniform float disk,ct;uniform sampler2D tSk;
float fb(vec2 p){return texture2D(tSk,p*.115).r*.62+texture2D(tSk,p*.31+.37).g*.38;}
vec3 skyCol(vec3 d,float dk,float cl){float h=max(d.y,0.);vec3 c=mix(hor,zen,pow(h,.46));float cs=max(dot(d,sunD),0.);c+=glow*(pow(cs,5.)*.22+pow(cs,48.)*.55);c+=glow*smoothstep(.99955,.9998,cs)*26.*dk;
  if(cl>.5&&d.y>.015){vec2 p=d.xz/(d.y+.09)*1.25+vec2(3.+ct,1.);float k=smoothstep(.52,.72,fb(p)),sh=fb(p+sunD.xz*.35);c=mix(c,mix(cloudD,cloudL,smoothstep(.62,.3,sh)),k*smoothstep(.015,.16,d.y)*.86);}
  return mix(c,mix(hor*.86,hor*.25,smoothstep(0.,-.35,d.y)),step(d.y,0.));}`;
function skyMat(dk){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:Object.assign({dk:{value:dk}},SU),
  vertexShader:`varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vd;uniform float dk;${SKY_GL}void main(){gl_FragColor=vec4(skyCol(normalize(vd),dk*disk,1.),1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`});}
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,24,16),skyMat(1));sky.frustumCulled=false;sky.renderOrder=-10;sky.userData.rl=1;sky.material.userData.real=1;sky.layers.enable(1);scene.add(sky);
const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40,24,16),skyMat(0)));
let pmrem=null,envRT=null;const envUsers=[];
function bakeEnv(){if(PHN)return;if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);const tm=renderer.toneMapping,oe=renderer.outputEncoding,old=envRT;envRT=pmrem.fromScene(envScene,0,.1,100);renderer.toneMapping=tm;renderer.outputEncoding=oe;
  envUsers.forEach(m=>{m.envMap=envRT.texture;m.needsUpdate=true;});if(old)old.dispose();}
/* ---------- 재질 다듬기: 벽에 잔 무늬, 지붕에 기와 줄, 바닥 돌 무늬 ---------- */
const GRAIN_V=["#include <common>","#include <common>\nvarying vec3 vWp;"],GRAIN_P=["#include <project_vertex>","#include <project_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif"];
R.dress=function(m){if(m.userData.dressed||!m.isMeshLambertMaterial||m.vertexColors||m.transparent)return;const roof=m.userData.roof,pave=m.userData.pave,grain=!PHN;if(!roof&&!pave&&!grain)return;m.userData.dressed=1;
  m.onBeforeCompile=s=>{s.uniforms.tNz={value:TX.noise};if(pave)s.uniforms.tPv={value:TX.paveC};
    s.vertexShader=s.vertexShader.replace(GRAIN_V[0],GRAIN_V[1]).replace(GRAIN_P[0],GRAIN_P[1]);
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;uniform sampler2D tNz;"+(pave?"uniform sampler2D tPv;":"")).replace("#include <map_fragment>",`#include <map_fragment>
      vec3 gN=normalize(cross(dFdx(vWp),dFdy(vWp)));`+(grain?`vec3 gw=abs(gN);gw/=(gw.x+gw.y+gw.z);
      float gr=texture2D(tNz,vWp.yz*.9).r*gw.x+texture2D(tNz,vWp.xz*.9).r*gw.y+texture2D(tNz,vWp.xy*.9).r*gw.z;float g2=texture2D(tNz,vWp.xz*.07+vWp.y*.05).g;
      diffuseColor.rgb*=(.84+.3*gr)*(.9+.2*g2);`:"")+(roof?`
      vec3 tt=normalize(cross(vec3(0.,1.,0.),gN)+vec3(1e-4,0.,0.));float tc=dot(vWp,tt)*7.,tr=vWp.y*8.;diffuseColor.rgb*=(.74+.26*abs(sin(3.14159*tc)))*mix(.66,1.,smoothstep(0.,.3,fract(tr)));`:"")+(pave?`
      diffuseColor.rgb*=sRGBToLinear(texture2D(tPv,vWp.xz*.42)).rgb*1.08;`:""));};
  m.customProgramCacheKey=()=>"g"+(grain?1:0)+(roof?1:0)+(pave?1:0);};
/* 예전 재질(가벼운 빛 계산)을 새 빛 계산용으로 바꿈: 색을 실제 밝기 값으로 고치고, 그림자를 주고받게 함 */
let glass=null;
function fixTex(t){if(t&&t.encoding!==THREE.sRGBEncoding){t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;}}
function conv(m){if(!m||m.userData.real)return m;
  if(m===WIN&&!PHN){if(!glass){glass=new THREE.MeshStandardMaterial({color:lin(0x5b7f97),roughness:.07,metalness:.72,emissive:lin(0xffc45e),emissiveIntensity:0,envMapIntensity:1.5});glass.userData.real=1;envUsers.push(glass);if(envRT)glass.envMap=envRT.texture;}return glass;}// 유리창만 하늘이 비치는 재질
  if(m.color)m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear();fixTex(m.map);fixTex(m.emissiveMap);m.userData.real=1;m.needsUpdate=true;return m;}
function linAttr(a){const v=a.array;for(let i=0;i<v.length;i++){const c=v[i];v[i]=c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);}a.needsUpdate=true;}
const _ws=new V3();
function adopt(){scene.updateMatrixWorld();scene.traverse(o=>{if(o.userData.rl)return;if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;o.userData.rl=1;
    if(Array.isArray(o.material))o.material=o.material.map(conv);else o.material=conv(o.material);
    const g=o.geometry;if(g&&g.attributes&&g.attributes.color&&!g.userData.lin){g.userData.lin=1;linAttr(g.attributes.color);}
    if(o.isInstancedMesh&&o.instanceColor&&!o.userData.linI){o.userData.linI=1;linAttr(o.instanceColor);}
    if(o.isMesh&&!o.userData.noSh){const mt=Array.isArray(o.material)?o.material[0]:o.material;if(g&&!g.boundingSphere)g.computeBoundingSphere();o.getWorldScale(_ws);const rad=(g&&g.boundingSphere?g.boundingSphere.radius:1)*Math.max(Math.abs(_ws.x),Math.abs(_ws.y),Math.abs(_ws.z));
      o.receiveShadow=!mt.isMeshBasicMaterial;o.castShadow=!mt.transparent&&!mt.isMeshBasicMaterial&&mt.opacity>=1&&(rad>.11||o.isInstancedMesh);if(rad>.7||o.isInstancedMesh)o.layers.enable(1);}});}// 아주 작은 조각은 그림자를 안 만들고, 큰 것만 물에 비침
/* 길·광장 바닥은 돌 무늬 */
[pathMat,M(0xe9dcc0),M(0xd8d2c6)].forEach(m=>{m.userData.pave=1;m.color.setRGB(1,1,1);});
(realMat.wait||[]).forEach(R.dress);realMat.wait=[];
/* ---------- 땅 그물 ---------- */
const TC=[-10,-8],TSZ=150;
{const N=PHN?150:270,g=new THREE.PlaneGeometry(TSZ,TSZ,N,N);g.rotateX(-Math.PI/2);g.translate(TC[0],0,TC[1]);const p=g.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)p.setY(i,landH(p.getX(i),p.getZ(i)));g.computeVertexNormals();const nr=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=wn(x,z,5),sl=1-nr.getY(i),onDC=rhoI(DC,x,z)<1.5,hill=y>.95;
    let rock=hill||onDC?0:sm(.2,.42,sl)*(y>-.3?.55:.35),sand=onDC?1:1-sm(.35,.78,y+(n-.5)*.2);if(y<-1.6&&wn(x+50,z,14)>.6)rock=Math.max(rock,.75);if(!onDC&&y<.6&&y>-.9&&wn(x,z+40,7)>.66)rock=Math.max(rock,.7);
    sand*=(1-rock);col[i*3]=sand;col[i*3+1]=Math.max(0,1-rock-sand);col[i*3+2]=rock;}
  g.setAttribute("color",new THREE.BufferAttribute(col,3));g.userData.lin=1;g.deleteAttribute("uv");
  /* 물이 완전히 가리는 깊은 바닥은 따로 떼어, 물속에 들어갔을 때만 그림 */
  const ix=g.index.array,sh=[],dp=[],cut=SEA_Y-2.3;for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];(p.getY(a)>cut||p.getY(b)>cut||p.getY(c)>cut?sh:dp).push(a,b,c);}
  const gd=g.clone();g.setIndex(sh);gd.setIndex(dp);gd.userData.lin=1;
  const m=new THREE.MeshLambertMaterial({vertexColors:true});m.userData.real=1;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:TX.grassC},tS:{value:TX.sandC},tR:{value:TX.rockC},tNz:{value:TX.noise}});
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;").replace("#include <project_vertex>","#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;uniform sampler2D tG,tS,tR,tNz;").replace("#include <color_fragment>","")
      .replace("#include <map_fragment>",`vec2 tuv=vWp.xz*.36;vec4 mz=texture2D(tNz,vWp.xz*.024);float mac=mz.r,mac2=mz.b;
        vec3 gc=${PHN?"sRGBToLinear(texture2D(tG,tuv)).rgb":"mix(sRGBToLinear(texture2D(tG,tuv)).rgb,sRGBToLinear(texture2D(tG,tuv*.27+.4)).rgb,.5)"};gc*=mix(vec3(.62,.72,.5),vec3(1.24,1.12,.9),mac)*mix(.82,1.12,mac2);gc=mix(gc,vec3(dot(gc,vec3(.3,.6,.1))),.2)*.9;
        vec3 w3=vColor/(vColor.r+vColor.g+vColor.b+1e-4);vec3 tc=gc*w3.g+sRGBToLinear(texture2D(tS,tuv*.7)).rgb*mix(.9,1.06,mac2)*w3.r+sRGBToLinear(texture2D(tR,tuv*.42)).rgb*w3.b;
        float wet=smoothstep(${(SEA_Y+.55).toFixed(2)},${(SEA_Y+.02).toFixed(2)},vWp.y);tc*=mix(1.,.6,wet*(w3.r+w3.b*.5));diffuseColor.rgb*=tc;`);};
  const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.rl=1;scene.add(mesh);R.land=mesh;
  const deep=new THREE.Mesh(gd,m);deep.userData.rl=1;deep.visible=false;scene.add(deep);R.deep=deep;}
/* ---------- 바다: 깊이에 따라 색이 바뀌고, 하늘과 섬이 비치고, 물가에 거품 ---------- */
const DEPM=SEA_Y-SEABED;let rtR=null;
const WU=Object.assign({tD:{value:null},tN:{value:TX.waterN},tZ:{value:TX.noise},tR:{value:null},useR:{value:0},camP:{value:camera.position},res:{value:new THREE.Vector2(1,1)},t:{value:0},dim:{value:1},under:{value:0},fogC:{value:new V3(1,1,1)},fogNF:{value:new THREE.Vector2(150,330)}},SU);
{const TS=PHN?256:512,c=pix(TS,(u,v)=>{const d=Math.max(0,Math.min(1,(SEA_Y-landH(TC[0]-TSZ/2+TSZ*u,TC[1]-TSZ/2+TSZ*v))/DEPM))*255;return [d,d,d];}),dt=new THREE.CanvasTexture(c);dt.flipY=false;dt.minFilter=dt.magFilter=THREE.LinearFilter;dt.generateMipmaps=false;WU.tD.value=dt;
  const mat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:WU,defines:{},
    vertexShader:`varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform sampler2D tD,tN,tZ,tR;uniform vec3 camP,fogC;uniform vec2 res,fogNF;uniform float t,useR,dim,under;varying vec3 wp;${SKY_GL}
      void main(){vec2 uv=vec2((wp.x-(${(TC[0]-TSZ/2).toFixed(1)}))/${TSZ.toFixed(1)},(wp.z-(${(TC[1]-TSZ/2).toFixed(1)}))/${TSZ.toFixed(1)});float d=1.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)d=texture2D(tD,uv).r;float dm=d*${DEPM.toFixed(2)};
        float dist=length(camP-wp);float calm=mix(.3,1.,smoothstep(.06,.9,dm));float st=mix(.5,.13,smoothstep(30.,260.,dist))*calm;
        vec3 a=texture2D(tN,wp.xz*.063+vec2(t*.011,t*.006)).xyz*2.-1.,b=texture2D(tN,wp.xz*.16-vec2(t*.013,-t*.009)).xyz*2.-1.;
        #ifdef WFULL
        vec3 c3=texture2D(tN,wp.xz*.48+vec2(.37,t*.02)).xyz*2.-1.;
        #else
        vec3 c3=vec3(b.y,a.x,1.)*.6;
        #endif
        vec3 n=normalize(vec3((a.x+b.x*.8+c3.x*.5)*st,1.,(a.y+b.y*.8+c3.y*.5)*st));vec3 V=normalize(camP-wp);
        if(under>.5){float k=pow(max(dot(-V,n),0.),2.);gl_FragColor=vec4(mix(vec3(.02,.2,.28),vec3(.35,.8,.85),k)*dim,.85);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          return;}
        float F=.02+.98*pow(1.-max(dot(V,n),0.),5.);vec3 refl;
        vec3 rd=reflect(-V,n);rd.y=abs(rd.y)+.02;
        #ifdef WFULL
        if(useR>.5){vec2 suv=gl_FragCoord.xy/res;suv.y=1.-suv.y;suv+=n.xz*.045;refl=texture2D(tR,clamp(suv,.002,.998)).rgb;}else refl=skyCol(normalize(rd),0.,1.);
        #else
        refl=skyCol(normalize(rd),0.,0.);
        #endif
        vec3 body=mix(vec3(.07,.50,.47),vec3(.008,.085,.17),1.-exp(-dm*.9))*1.25*dim;body+=vec3(0.,.035,.03)*max(dot(n,sunD),0.)*dim;
        vec4 fq=texture2D(tZ,wp.xz*.16+vec2(t*.01,0.));float fz=fq.r;
        #ifdef WFULL
        float fz2=texture2D(tZ,wp.xz*.7).g,fpat=texture2D(tZ,wp.xz*.037+.6).b;
        #else
        float fz2=fq.g,fpat=fq.b;
        #endif
        vec3 col=mix(body,refl,F);vec3 Hh=normalize(sunD+V);col+=glow*pow(max(dot(n,Hh),0.),480.)*30.*disk;
        float foam=smoothstep(.11,.0,dm-fz*.07)*(.5+.6*fz2)+smoothstep(.72,1.,sin(dm*20.-t*1.3+fz*7.))*smoothstep(.7,.08,dm)*.3*fz2*step(.012,dm);foam*=mix(.2,1.,smoothstep(.3,.62,fpat));foam=clamp(foam,0.,1.);
        col=mix(col,vec3(1.75)*dim,foam);float al=clamp(1.-exp(-dm*2.4),0.,1.);al=max(max(al,F),foam);if(d<=0.)al=0.;
        col=mix(col,fogC,smoothstep(fogNF.x,fogNF.y,dist));
        gl_FragColor=vec4(col,al);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
  const w=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),mat);w.rotation.x=-Math.PI/2;w.position.y=SEA_Y;w.userData.rl=1;w.userData.real=1;mat.userData.real=1;w.renderOrder=2;scene.add(w);R.sea=w;R.seaMat=mat;}
/* ---------- 나무: 굽은 줄기 + 갈라진 가지 + 가지 끝마다 잔가지·잎 송이 ---------- */
function sprayTex(N,o){const c=mkc(N),a=mkc(N),x=c.getContext("2d"),y=a.getContext("2d"),Rn=srand(o.seed),k=N/384;
  x.fillStyle=`hsl(${(o.h0+o.h1)/2},${o.sat}%,${(o.l0+o.l1)/2-3}%)`;x.fillRect(0,0,N,N);y.fillStyle="#000";y.fillRect(0,0,N,N);
  const line=(x0,y0,x1,y1,w,col)=>{[x,y].forEach((g,gi)=>{g.lineWidth=w*k*(o.tw||1);g.strokeStyle=gi?"#fff":col;g.lineCap="round";g.beginPath();g.moveTo(x0*k,y0*k);g.lineTo(x1*k,y1*k);g.stroke();});};
  const leaf=(px,py,ang,r,l,h)=>{const asp=o.round||(.32+Rn()*.31);[x,y].forEach((g,gi)=>{g.fillStyle=gi?"#fff":`hsl(${h},${o.sat}%,${l}%)`;g.beginPath();g.ellipse(px*k,py*k,r*k,r*k*asp,ang,0,6.283);g.fill();});};
  for(let i=0;i<14;i++){const A=(Rn()-.5)*3.9,tx=192+Math.sin(A)*(50+Rn()*94),ty=222-Math.cos(A)*(66+Rn()*103);line(192,318,tx,ty,2.1,o.twig||"#57432a");
    for(let j=0;j<7;j++){const Bq=A+(Rn()-.5)*2.9,p=tx+Math.sin(Bq)*34,q=ty-Math.cos(Bq)*31;line(tx,ty,p,q,1.4,o.twig2||"#665631");
      for(let n=0;n<(o.nl||8);n++){const d=Bq+(Rn()-.5)*4.3,t=5+Rn()*19;leaf(p+t*Math.sin(d),q-t*Math.cos(d),d-1.6,(o.r0||5)+Rn()*(o.r1||9),o.l0+Rn()*(o.l1-o.l0)-(q-160)*.05,o.h0+Rn()*(o.h1-o.h0));}}}
  return [tex(c,true,false),tex(a,false,false)];}
function leafMat(tx,o){const m=new THREE.MeshLambertMaterial(Object.assign({map:tx[0],alphaMap:tx[1],alphaTest:.35,side:THREE.DoubleSide,vertexColors:true},o||{}));m.shadowSide=THREE.DoubleSide;m.userData.real=1;
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("( gl_FrontFacing ) ? vIndirectFront : vIndirectBack","vIndirectFront").replace("( gl_FrontFacing ) ? vLightFront : vLightBack","vLightFront");};// 잎 앞뒤가 같은 밝기
  m.customProgramCacheKey=()=>"leafL";m.userData.depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaMap:tx[1],alphaTest:.35,side:THREE.DoubleSide});return m;}
function treeGeo(h,r,o){const Rn=srand(o.seed),LP=[],LN=[],LU=[],LC=[],LI=[],WP=[],WN=[],WUv=[],WI=[];let lv=0,wv=0;
  function limb(a,b,r0,r1,n){const ax=b.clone().sub(a),len=ax.length();ax.normalize();const u=new V3(1,0,0);if(Math.abs(ax.x)>.9)u.set(0,0,1);u.cross(ax).normalize();const v=ax.clone().cross(u);
    for(let i=0;i<=n;i++){const t=i/n*6.283,dir=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t)),p0=a.clone().addScaledVector(dir,r0),p1=b.clone().addScaledVector(dir,r1);WP.push(p0.x,p0.y,p0.z,p1.x,p1.y,p1.z);WN.push(dir.x,dir.y,dir.z,dir.x,dir.y,dir.z);WUv.push(i/n*2,0,i/n*2,len*1.1);}
    for(let i=0;i<n;i++){const q=wv+i*2;WI.push(q,q+2,q+1,q+2,q+3,q+1);}wv+=(n+1)*2;}
  function spray(p,w,hh,ang,slope,nr,sh){const u=new V3(Math.cos(ang),0,Math.sin(ang)).multiplyScalar(w*.5),v=new V3(-Math.sin(ang)*Math.sin(slope),Math.cos(slope),Math.cos(ang)*Math.sin(slope)).multiplyScalar(hh*.5);
    [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].forEach(([e,f,uu,vv])=>{LP.push(p.x+u.x*e+v.x*f,p.y+u.y*e+v.y*f,p.z+u.z*e+v.z*f);LN.push(nr.x,nr.y,nr.z);LU.push(uu,vv);LC.push(sh[0],sh[1],sh[2]);});LI.push(lv,lv+1,lv+2,lv,lv+2,lv+3);lv+=4;}
  const bush=!!o.bush,O=new V3(0,0,0),crook=new V3((Rn()-.5)*.08*h,h*.36,(Rn()-.5)*.08*h),top=new V3(.04*h,h*.79,-.04*h),cc=new V3(0,h*(bush?.4:.64),0),vr=o.vr||0;
  if(!bush){limb(O,crook,h*.034,h*.022,PHN?6:9);limb(crook,top,h*.022,h*.007,PHN?5:7);}
  const nb=bush?6:(o.nb||14);
  for(let j=0;j<nb;j++){const a=j*2.4+Rn()*.76,q=(j+.5)/nb,k=Math.sqrt(1-q)*(.56+Rn()*.41),cen=new V3(Math.cos(a)*k*r,(bush?.2+.4*q:(o.y0||.513)+(o.y1||.365)*q)*h,Math.sin(a)*k*r);
    if(!bush){const joint=crook.clone().lerp(cen,.48);joint.y+=h*(Rn()-.6)*.138;limb(crook,joint,h*.011,h*.007,5);limb(joint,cen,h*.007,h*.002,4);}
    const n=bush?5:(o.ns||8);
    for(let i=0;i<n;i++){const b=i*2.4+Rn()*.55,c=2*(i+.5)/n-1,d=Math.sqrt(1-c*c),dir=new V3(Math.cos(b)*d,c,Math.sin(b)*d),p=cen.clone().addScaledVector(dir,r*(.183+Rn()*.194));
      const out=p.clone().sub(cc).normalize(),nr=out.clone().multiplyScalar(.7).addScaledVector(dir,.3).add(new V3(0,.3,0)).normalize(),lum=(.5+.3*q+.2*(out.y*.5+.5)+Rn()*.14)*(bush?.92:1);
      spray(p,r*(.59+.34*Rn()),r*(.63+.35*Rn()),b+1.571,Math.asin(c),nr,[lum*(1+vr),lum,lum*(1.08-vr)]);}}
  const mk=(P,N,U,C,I)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));if(C)g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.userData.lin=1;return g;};
  return {leaf:mk(LP,LN,LU,LC,LI),wood:WP.length?mk(WP,WN,WUv,null,WI):null};}
const SPN=PHN?256:512,SG=sprayTex(SPN,{seed:7,h0:74,h1:114,l0:22,l1:46,sat:46,nl:9}),SG2=sprayTex(SPN,{seed:17,h0:62,h1:100,l0:26,l1:50,sat:50,nl:9}),SBL=sprayTex(SPN,{seed:27,h0:334,h1:350,l0:78,l1:94,sat:56,round:.82,r0:3.4,r1:4.6,nl:15,tw:.55,twig:"#5a4334",twig2:"#6b5244"});
const MG=leafMat(SG),MG2=leafMat(SG2),MBL=leafMat(SBL),BARK=new THREE.MeshLambertMaterial({map:TX.barkC});BARK.userData.real=1;
const KIND={};
function mkKind(name,nv,h,r,mat,o){KIND[name]=[];for(let i=0;i<nv;i++){const t=treeGeo(h*(1+(i-1)*.07),r*(1+(i-1)*.05),Object.assign({},o,{seed:o.seed+i*37,vr:(i-1)*.06}));KIND[name].push({crown:t.leaf,mat,trunk:t.wood});}}
const dense=PHN?7:10;
mkKind("oak",PHN?2:3,3.9,1.55,MG,{seed:101,nb:PHN?11:15,ns:dense});mkKind("zel",PHN?2:3,4.9,1.4,MG2,{seed:202,y0:.5,y1:.39,nb:PHN?12:17,ns:dense});mkKind("cherry",2,3.1,1.5,MBL,{seed:303,y0:.47,y1:.33,nb:PHN?11:15,ns:dense});mkKind("shrub",2,.8,.55,MG2,{seed:404,bush:true});
const VEG=[];
function plant(kind,list){const vs=KIND[kind];vs.forEach((K,v)=>{const L=list.filter((e,i)=>i%vs.length===v),n=L.length;if(!n)return;const cm=new THREE.InstancedMesh(K.crown,K.mat,n),tm=K.trunk?new THREE.InstancedMesh(K.trunk,BARK,n):null,d=new THREE.Object3D(),c=new THREE.Color();
    L.forEach(([x,z,s],i)=>{d.position.set(x,landH(x,z)-.03,z);d.rotation.set(0,rr()*6.283,0);d.scale.set(s*(.92+rr()*.16),s*(.9+rr()*.25),s*(.92+rr()*.16));d.updateMatrix();cm.setMatrixAt(i,d.matrix);if(tm)tm.setMatrixAt(i,d.matrix);const q=.8+rr()*.3;c.setRGB(q*(.94+rr()*.12),q,q*(.9+rr()*.14));cm.setColorAt(i,c);});
    [cm,tm].forEach(m=>{if(!m)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.rl=1;m.userData.linI=1;m.layers.enable(1);scene.add(m);VEG.push(m);});cm.customDepthMaterial=K.mat.userData.depth;});}
{const L={oak:[],zel:[],cherry:[]};TREE.forEach(([x,z,s],i)=>{L[i%6===2?"cherry":i%3===0?"zel":"oak"].push([x,z,s*1.02]);});plant("oak",L.oak);plant("zel",L.zel);plant("cherry",L.cherry);
  const S=[];for(let i=0;i<4000&&S.length<(PHN?60:150);i++){const x=TC[0]+(rr()-.5)*TSZ,z=TC[1]+(rr()-.5)*TSZ;if(Math.abs(landH0(x,z)-.9)>1e-3)continue;const main=rhoAt(x,z)<.88;if(main?!clearSpot(x,z):!(ISLES.some(I=>I!==DC&&rhoI(I,x,z)<.84)&&!ZONES.some(q=>Math.hypot(x-q.x,z-q.z)<5.6)&&!onPath(x,z)&&!BRIDGES.some(b=>bridgeDist(b,x,z).d<2.6)))continue;
    if(TREE.some(([a,b])=>Math.hypot(a-x,b-z)<1.5)||wn(x,z,11)<.5)continue;S.push([x,z,.8+rr()*.7]);}
  plant("shrub",S);}
/* 바위(물가) */
{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.5*pf((x+2)/4+.1*y,(z+2)/4+.13*y,4,3)+.12*pf((x+y+2)/4,(z-y+2)/4,12,2);p.setXYZ(i,x*k,y*k*.72,z*k);}g.computeVertexNormals();g.attributes.uv.array.forEach((v,i,a)=>a[i]=v*3);
  const rm=new THREE.MeshLambertMaterial({color:lin(0xb9b4aa),map:TX.rockC}),N=PHN?40:90,im=new THREE.InstancedMesh(g,rm,N),d=new THREE.Object3D();rm.userData.real=1;let k=0;
  for(let i=0;i<60000&&k<N;i++){const x=TC[0]+(rr()-.5)*TSZ,z=TC[1]+(rr()-.5)*TSZ,y=landH0(x,z);if(y<-1.1||y>.45||rhoI(DC,x,z)<1.5||BRIDGES.some(b=>bridgeDist(b,x,z).d<2.4)||(pierDist(x,z).t>-.2&&pierDist(x,z).t<1.3&&Math.abs(pierDist(x,z).s)<3))continue;if(wn(x,z+40,7)<.55)continue;
    const s=.14+Math.pow(rr(),2.4)*.6;d.position.set(x,y-.18*s,z);d.rotation.set(rr()*.5,rr()*6.283,rr()*.5);d.scale.set(s*(.9+rr()*.7),s*(.45+rr()*.35),s*(.8+rr()*.5));d.updateMatrix();im.setMatrixAt(k++,d.matrix);}
  im.count=k;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.rl=1;scene.add(im);}
/* 잔디 포기: 걸을 때 가까운 곳만 보임(칸으로 나눠 둠) */
const TUFT=[];
if(!PHN){const N=128,c=mkc(N),a=mkc(N),x=c.getContext("2d"),y=a.getContext("2d"),Rn=srand(3);x.fillStyle="hsl(92,42%,30%)";x.fillRect(0,0,N,N);y.fillStyle="#000";y.fillRect(0,0,N,N);
  for(let k=0;k<46;k++){const x0=N*(.18+Rn()*.64),h=N*(.45+Rn()*.52),bend=(Rn()-.5)*N*.5;[x,y].forEach((g,gi)=>{g.strokeStyle=gi?"#fff":`hsl(${78+Rn()*30},${36+Rn()*20}%,${24+Rn()*24}%)`;g.lineWidth=gi?4.4:3.6;g.lineCap="round";g.beginPath();g.moveTo(x0,N);g.quadraticCurveTo(x0+bend*.2,N-h*.6,x0+bend,N-h);g.stroke();});}
  const tm=leafMat([tex(c,true,false),tex(a,false,false)],{alphaTest:.5}),P=[],Nn=[],U=[],C=[],I=[];let vi=0;
  for(let k=0;k<3;k++){const an=k*1.047,cx=Math.cos(an)*.11,cz=Math.sin(an)*.11;[[-1,0,0,0],[1,0,1,0],[1,1,1,1],[-1,1,0,1]].forEach(([e,f,uu,vv])=>{P.push(cx*e,f*.17,cz*e);Nn.push(0,1,0);U.push(uu,vv);const s=f?1.05:.55;C.push(s,s,s);});I.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}
  const tg=new THREE.BufferGeometry();tg.setAttribute("position",new THREE.Float32BufferAttribute(P,3));tg.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));tg.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));tg.setAttribute("color",new THREE.Float32BufferAttribute(C,3));tg.setIndex(I);tg.userData.lin=1;
  const CELL=15,cells=new Map(),want=70000,d=new THREE.Object3D(),col=new THREE.Color();let made=0;
  for(let i=0;i<want*6&&made<want;i++){const x=TC[0]+(rr()-.5)*TSZ,z=TC[1]+(rr()-.5)*TSZ;if(Math.abs(landH0(x,z)-.9)>1e-3||rhoI(DC,x,z)<1.1)continue;if(onPath(x,z)||Math.hypot(x-HX,z-HZ)<7.6||Math.hypot(x-JC.x,z-JC.z)<6.6||ZONES.some(q=>Math.hypot(x-q.x,z-q.z)<5.2))continue;
    const key=Math.floor(x/CELL)+"/"+Math.floor(z/CELL);let cl=cells.get(key);if(!cl)cells.set(key,cl={m:[],c:[],x:(Math.floor(x/CELL)+.5)*CELL,z:(Math.floor(z/CELL)+.5)*CELL});
    const s=.7+rr();d.position.set(x,.88,z);d.rotation.y=rr()*6.283;d.scale.set(s,s*(.7+rr()*.7),s);d.updateMatrix();cl.m.push(d.matrix.clone());const mac=.72+.5*wn(x,z,11);cl.c.push(mac*(.62+rr()*.2),mac*(.7+rr()*.18),mac*.5);made++;}
  cells.forEach(cl=>{const im=new THREE.InstancedMesh(tg,tm,cl.m.length);cl.m.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceColor=new THREE.BufferAttribute(new Float32Array(cl.c),3);im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;im.visible=false;im.userData.rl=1;im.userData.linI=1;im.userData.c=[cl.x,cl.z];scene.add(im);TUFT.push(im);});}
/* ---------- 빛·그림자 ---------- */
{const c=THREE.ShaderChunk.shadowmap_pars_fragment,i=c.indexOf("#if defined( SHADOWMAP_TYPE_PCF )"),j=c.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )");// 보통·가벼움 단계: 그림자 가장자리 계산을 17번에서 5번으로 줄임
  if(i>0&&j>i)THREE.ShaderChunk.shadowmap_pars_fragment=c.slice(0,i)+`#if defined( SHADOWMAP_TYPE_PCF )
			vec2 ts = vec2( 1.0 ) / shadowMapSize * shadowRadius * .75;
			shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) * 2.0 + texture2DCompare( shadowMap, shadowCoord.xy + vec2( ts.x, ts.y * .4 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( - ts.x * .4, ts.y ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( - ts.x, - ts.y * .4 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( ts.x * .4, - ts.y ), shadowCoord.z ) ) * ( 1.0 / 6.0 );
		`+c.slice(j);}
scene.add(sun.target);sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;sun.shadow.radius=2;
let shN=0,shKey="";
function fitShadow(force){const size=PHN?1024:2048;if(!sun.castShadow)return;if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  let cx,cz,half;if(walking){cx=player.root.position.x;cz=player.root.position.z;half=24;}else{cx=rig.tx;cz=rig.tz;half=Math.min(92,Math.max(26,rig.dist*.62));cx=Math.max(-40,Math.min(24,cx));cz=Math.max(-36,Math.min(26,cz));if(half>60){cx=-9;cz=-6;}}
  const tx=half*2/size*8;cx=Math.round(cx/tx)*tx;cz=Math.round(cz/tx)*tx;const key=cx+"/"+cz+"/"+half;
  if(key!==shKey||force){shKey=key;const c=sun.shadow.camera;c.left=-half;c.right=half;c.top=half;c.bottom=-half;c.near=10;c.far=330;c.updateProjectionMatrix();sun.target.position.set(cx,0,cz);sun.position.copy(SU.sunD.value).multiplyScalar(170).add(sun.target.position);sun.shadow.bias=-.0004;sun.shadow.normalBias=half/size*2.2+.012;renderer.shadowMap.needsUpdate=true;}
  renderer.shadowMap.autoUpdate=false;if(++shN%(Q===2?(walking?1:2):PHN?(walking?3:4):(walking?2:rig.dist>80?5:3))===0)renderer.shadowMap.needsUpdate=true;}// 그림자는 몇 장에 한 번만 다시 그림
/* ---------- 후처리(높음 단계): 구석 그늘 · 빛 번짐 · 색 다듬기 · 계단 현상 줄이기 ---------- */
const fsS=new THREE.Scene(),fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fm=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
function pass(m,t){fsQ.material=m;renderer.setRenderTarget(t||null);renderer.render(fsS,fsC);}
let rt=null,rtA=null,rtA2=null,rtB1=null,rtB2=null,rtL=null,PW=0,PH=0;const PU={P:{value:new THREE.Matrix4()},Pi:{value:new THREE.Matrix4()},tDepth:{value:null}};
const DEPGL=`uniform sampler2D tDepth;uniform mat4 P,Pi;vec3 vp(vec2 uv){vec4 v=Pi*vec4(uv*2.-1.,texture2D(tDepth,uv).x*2.-1.,1.);return v.xyz/v.w;}`;
const mAO=fm(`varying vec2 vUv;uniform vec2 res;${DEPGL}
  void main(){if(texture2D(tDepth,vUv).x>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(vUv);vec2 px=1./res;
    vec3 pr=vp(vUv+vec2(px.x,0.)),pl=vp(vUv-vec2(px.x,0.)),pu=vp(vUv+vec2(0.,px.y)),pd=vp(vUv-vec2(0.,px.y));
    vec3 dx=abs(pr.z-p.z)<abs(p.z-pl.z)?pr-p:p-pl,dy=abs(pu.z-p.z)<abs(p.z-pd.z)?pu-p:p-pd;vec3 n=normalize(cross(dx,dy));
    float rn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;vec3 rv=vec3(cos(rn),sin(rn),0.);vec3 t=normalize(rv-n*dot(rv,n)),b=cross(n,t);
    float occ=0.,Rr=clamp(-p.z*.035,.45,2.2);for(int i=0;i<12;i++){float fi=float(i),a=fi*2.399963+rn,rr=sqrt((fi+.5)/12.),hh=sqrt(1.-rr*rr);vec3 sp=p+(t*cos(a)*rr+b*sin(a)*rr+n*hh)*Rr*mix(.2,1.,(fi+.5)/12.);
      vec4 q=P*vec4(sp,1.);vec2 uv2=q.xy/q.w*.5+.5;float sz=-vp(uv2).z,df=-sp.z-sz;occ+=step(.03*Rr,df)*smoothstep(0.,1.,Rr/abs(-p.z-sz+1e-4));}
    gl_FragColor=vec4(vec3(1.-occ/12.),1.);}`,Object.assign({res:{value:new THREE.Vector2(1,1)}},PU));
const mBl=fm(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 res;${DEPGL}void main(){float z0=-vp(vUv).z,s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 uv=vUv+vec2(float(i),float(j))/res;float k=step(abs(-vp(uv).z-z0),.06*z0+.2);s+=texture2D(tA,uv).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,1.)),1.);}`,Object.assign({tA:{value:null},res:{value:new THREE.Vector2(1,1)}},PU));
const mBr=fm(`varying vec2 vUv;uniform sampler2D tC;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=min(texture2D(tC,vUv+vec2(float(i),float(j))*px*1.4).rgb,vec3(40.));c/=9.;float l=dot(c,vec3(.2126,.7152,.0722));gl_FragColor=vec4(c*smoothstep(1.7,3.4,l),1.);}`,{tC:{value:null},px:{value:new THREE.Vector2()}});
const mGa=fm(`varying vec2 vUv;uniform sampler2D tC;uniform vec2 dir;void main(){vec3 c=texture2D(tC,vUv).rgb*.227;c+=(texture2D(tC,vUv+dir*1.38).rgb+texture2D(tC,vUv-dir*1.38).rgb)*.316;c+=(texture2D(tC,vUv+dir*3.23).rgb+texture2D(tC,vUv-dir*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{tC:{value:null},dir:{value:new THREE.Vector2()}});
const mFin=fm(`varying vec2 vUv;uniform sampler2D tC,tA,tB,tDepth;uniform float expo,under,fx;
  void main(){vec3 c=texture2D(tC,vUv).rgb;if(texture2D(tDepth,vUv).x<.99999)c*=mix(1.,texture2D(tA,vUv).r,.88*fx);c+=texture2D(tB,vUv).rgb*.5*fx;c*=expo;c=mix(c,c*vec3(.45,.8,.95),under);
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.2);c=pow(c,vec3(1./2.2));vec2 q=vUv-.5;c*=1.-dot(q,q)*.26;gl_FragColor=vec4(c,1.);}`,
  {tC:{value:null},tA:{value:null},tB:{value:null},tDepth:{value:null},expo:{value:.78},under:{value:0},fx:{value:1}});
const mFx=fm(`varying vec2 vUv;uniform sampler2D tC;uniform vec2 px;uniform float gr,under;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
  void main(){vec3 m=texture2D(tC,vUv).rgb;float a=L(texture2D(tC,vUv+vec2(-1.,-1.)*px).rgb),b=L(texture2D(tC,vUv+vec2(1.,-1.)*px).rgb),c=L(texture2D(tC,vUv+vec2(-1.,1.)*px).rgb),d=L(texture2D(tC,vUv+vec2(1.,1.)*px).rgb),e=L(m);
    float mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));vec2 dr=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float rc=1./(min(abs(dr.x),abs(dr.y))+max((a+b+c+d)*.03125,.0078125));dr=clamp(dr*rc,-8.,8.)*px;
    vec3 r1=.5*(texture2D(tC,vUv+dr*(1./3.-.5)).rgb+texture2D(tC,vUv+dr*(2./3.-.5)).rgb),r2=r1*.5+.25*(texture2D(tC,vUv-dr*.5).rgb+texture2D(tC,vUv+dr*.5).rgb);float lb=L(r2);vec3 o=(lb<mn||lb>mx)?r1:r2;
    if(gr>.5){o=mix(o,o*vec3(.62,.88,.97),under);float l=dot(o,vec3(.2126,.7152,.0722));o=mix(vec3(l),o,1.4);vec2 q=vUv-.5;o*=1.-dot(q,q)*.2;}gl_FragColor=vec4(o,1.);}`,{tC:{value:null},px:{value:new THREE.Vector2()},gr:{value:0},under:{value:0}});
function mkRT(w,h,o){return new THREE.WebGLRenderTarget(Math.max(2,w),Math.max(2,h),Object.assign({type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},o||{}));}
function buildRT(){[rt,rtA,rtA2,rtB1,rtB2,rtL,rtR].forEach(t=>t&&t.dispose());rt=rtA=rtA2=rtB1=rtB2=rtL=rtR=null;const v=renderer.getDrawingBufferSize(new THREE.Vector2());PW=v.x;PH=v.y;if(Q<1)return;
  if(Q===1){rtL=mkRT(PW,PH,{type:THREE.UnsignedByteType,depthBuffer:true});rtL.texture.encoding=THREE.sRGBEncoding;mFx.uniforms.tC.value=rtL.texture;mFx.uniforms.px.value.set(1/PW,1/PH);return;}// 보통 단계: 화면 한 장에 바로 그리고 계단 현상만 다듬음
  rt=mkRT(PW,PH,{depthBuffer:true});rt.depthTexture=new THREE.DepthTexture(PW,PH,THREE.UnsignedIntType);const hw=PW>>1,hh=PH>>1,full=Q===2,sz=(w,h)=>full?mkRT(w,h):mkRT(2,2);rtA=sz(hw,hh);rtA2=sz(hw,hh);rtB1=sz(PW>>2,PH>>2);rtB2=sz(PW>>2,PH>>2);rtL=mkRT(PW,PH,{type:THREE.UnsignedByteType});rtR=full?mkRT(hw,hh,{depthBuffer:true}):mkRT(2,2);
  PU.tDepth.value=rt.depthTexture;mAO.uniforms.res.value.set(hw,hh);mBl.uniforms.res.value.set(hw,hh);mBl.uniforms.tA.value=rtA.texture;mBr.uniforms.tC.value=rt.texture;mBr.uniforms.px.value.set(1/PW,1/PH);
  mFin.uniforms.tC.value=rt.texture;mFin.uniforms.tA.value=rtA2.texture;mFin.uniforms.tB.value=rtB1.texture;mFin.uniforms.tDepth.value=rt.depthTexture;mFx.uniforms.tC.value=rtL.texture;mFx.uniforms.px.value.set(1/PW,1/PH);WU.tR.value=rtR.texture;}
/* ---------- 단계 적용 ---------- */
let expo=.78,isUnder=false,wasHdr=null,resK=1;const EXK=()=>Q===2?1:Q===1?.99:.72;const DPR=()=>Math.min(devicePixelRatio||1,Q?1.25:1.5)*resK;
function touchAll(){scene.traverse(o=>{const m=o.material;if(m){if(Array.isArray(m))m.forEach(k=>k.needsUpdate=true);else m.needsUpdate=true;}});}
function applyQ(){const hdr=Q===2;renderer.setPixelRatio(DPR());renderer.setSize(innerWidth,innerHeight);
  if(hdr){renderer.toneMapping=THREE.NoToneMapping;renderer.outputEncoding=THREE.LinearEncoding;}else{renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;}
  renderer.toneMappingExposure=expo*EXK();buildRT();mFin.uniforms.fx.value=1;mFx.uniforms.gr.value=hdr?0:1;
  const full=Q===2;if(!!R.seaMat.defines.WFULL!==full){if(full)R.seaMat.defines.WFULL="";else delete R.seaMat.defines.WFULL;R.seaMat.needsUpdate=true;}
  if(hdr!==wasHdr){wasHdr=hdr;touchAll();}// 그리기 방식이 바뀔 때만 재질을 다시 준비
  if(!envRT&&!PHN)bakeEnv();shKey="";}
R.resize=function(){if(Q>=1)buildRT();};
/* 처음에 몇 장을 실제로 그려 걸린 시간을 재고 단계를 정함(화면을 다 그릴 때까지 기다려서 재므로 정확함) */
let draw=null;
function bench(n){const gl=renderer.getContext(),px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}return (performance.now()-t)/n;}
function autoTier(){if(forced)return;const log=[],keep=Object.assign({},rig),ic=introClouds.visible;
  Object.assign(rig,overview());placeCamera();camera.updateMatrixWorld();introClouds.visible=false;// 섬 전체가 보이는 가장 무거운 장면으로, 첫 화면 구름은 빼고 잼
  draw();draw();draw();let c=Math.min(bench(3),bench(3));log.push(Q+":"+c.toFixed(1));
  if(!PHN&&c<12.5){Q=2;applyQ();draw();draw();const c2=Math.min(bench(3),bench(3));log.push("2:"+c2.toFixed(1));if(c2>20){Q=1;applyQ();}else c=c2;}
  while(c>25&&resK>.62){const k=resK;resK=Math.max(.6,resK*.82);applyQ();draw();c=bench(3);log.push("x"+resK.toFixed(2)+":"+c.toFixed(1));if(resK===k)break;}// 그래도 느리면 화면을 조금 덜 선명하게
  if(c>36){sun.castShadow=false;touchAll();log.push("noshadow");}
  Object.assign(rig,keep);placeCamera();camera.updateMatrixWorld();introClouds.visible=ic;shKey="";R.benchLog=log.join(" ");}
/* 쓰는 도중 계속 버벅이면(1초에 27장 아래가 3.5초 이어지면) 한 단계씩 낮춤. 다시 올리지는 않음 */
const WQ={n:0,t0:0};
function stepDown(){if(Q===2){Q=1;applyQ();}else if(resK>.62){resK=Math.max(.6,resK*.82);applyQ();}else if(sun.castShadow){sun.castShadow=false;touchAll();}}
R.watch=function(raw,t){if(forced||document.hidden)return;// 주소에 ?q= 로 단계를 정하면 자동 조절을 끔(시험용)
  if(raw>.3||!WQ.t0){WQ.t0=t+(WQ.t0?1500:6000);WQ.n=0;return;}if(t<WQ.t0)return;WQ.n++;const el=t-WQ.t0;if(el<3500)return;const fps=WQ.n/el*1000;WQ.n=0;WQ.t0=t+3000;if(fps<27){if(bench(3)>30)stepDown();else WQ.t0=t+20000;}};// 느려 보여도 실제로 그리는 시간이 짧으면(창이 가려져 쉬는 중) 그대로 둠
/* ---------- 시각에 따른 하늘·빛 ---------- */
const C3=(a,b,c,k)=>new V3(a,b,c).multiplyScalar(k===undefined?1:k);let lastSkyKey="";
R.sky=function(p){const n=p.night||0,wN=Math.min(1,Math.max(0,(n-.55)/.45)),wT=Math.min(1,n/.55)*(1-wN),wD=1-wN-wT,mix3=(d,t,q)=>d.clone().multiplyScalar(wD).addScaledVector(t,wT).addScaledVector(q,wN);
  const sc=lin(p.sc),sd=new V3(p.sx,p.sy,p.sz).normalize();SU.sunD.value.copy(sd);
  SU.zen.value.copy(mix3(C3(.085,.26,.62),C3(.10,.17,.44),C3(.006,.012,.04)));SU.hor.value.copy(mix3(C3(.5,.68,.88),C3(.98,.55,.3),C3(.03,.05,.12)));
  SU.glow.value.set(sc.r,sc.g,sc.b).multiplyScalar(wD*1+wT*1.25+wN*.35);SU.cloudL.value.copy(mix3(C3(1.2,1.16,1.08),C3(1.25,.78,.55),C3(.09,.11,.19)));SU.cloudD.value.copy(mix3(C3(.62,.68,.78),C3(.42,.36,.5),C3(.03,.04,.08)));SU.disk.value=1-wN*.75;
  sun.color.copy(sc);sun.intensity=2.7*wD+2.4*wT+.8*wN;hemi.color.copy(lin(p.hs));hemi.groundColor.copy(lin(p.hg));hemi.intensity=.62*wD+.5*wT+.3*wN;
  expo=.74*wD+.84*wT+1.3*wN;renderer.toneMappingExposure=expo*EXK();mFin.uniforms.expo.value=expo;WU.dim.value=wD+.62*wT+.12*wN;
  {const f=SU.hor.value;airFog.color.setRGB(f.x*.95,f.y*.95,f.z*.95);waterFog.color.convertSRGBToLinear();}
  if(glass)glass.emissiveIntensity=n*2.6;
  const key=[wD.toFixed(2),wT.toFixed(2),sd.x.toFixed(2),sd.y.toFixed(2)].join();if(key!==lastSkyKey){lastSkyKey=key;bakeEnv();}shKey="";};
R.under=function(u){isUnder=u;WU.under.value=u?1:0;mFin.uniforms.under.value=mFx.uniforms.under.value=u?1:0;sky.visible=!u;R.deep.visible=u;};
/* ---------- 한 장 그리기 ---------- */
let fN=0,inited=false,rN=0;const rc=new THREE.PerspectiveCamera(),fwd=new V3(),lastCam=new THREE.Matrix4();
let fpsT=0,fpsE=0;
draw=function(){const ts=performance.now()/1000;WU.t.value=reduce?0:ts;SU.ct.value=reduce?0:ts*.004;sky.position.copy(camera.position);
  if(scene.fog){const f=scene.fog;WU.fogC.value.set(f.color.r,f.color.g,f.color.b);WU.fogNF.value.set(f.near,f.far);}
  fitShadow();
  if(TUFT.length){const on=walking&&Q>0&&!isUnder,px=camera.position.x,pz=camera.position.z;for(const m of TUFT)m.visible=on&&Math.hypot(m.userData.c[0]-px,m.userData.c[1]-pz)<(Q>1?46:34);}
  if(Q<1){renderer.setRenderTarget(null);renderer.render(scene,camera);return;}
  const v=renderer.getDrawingBufferSize(new THREE.Vector2());if(v.x!==PW||v.y!==PH)buildRT();WU.res.value.set(PW,PH);
  if(Q===1){renderer.setRenderTarget(rtL);renderer.clear();renderer.render(scene,camera);pass(mFx,null);return;}
  const doR=!isUnder&&camera.position.y>SEA_Y+.2;WU.useR.value=doR?1:0;
  const moved=!lastCam.equals(camera.matrixWorld);lastCam.copy(camera.matrixWorld);
  if(doR&&(moved||++rN%3===0)){rc.copy(camera);rc.layers.set(1);camera.getWorldDirection(fwd);rc.position.set(camera.position.x,2*SEA_Y-camera.position.y,camera.position.z);rc.up.set(0,1,0);rc.lookAt(rc.position.x+fwd.x,rc.position.y-fwd.y,rc.position.z+fwd.z);rc.updateMatrixWorld();
    const tv=TUFT.map(m=>m.visible);TUFT.forEach(m=>m.visible=false);R.sea.visible=false;sky.position.copy(rc.position);const nu=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(rtR);renderer.clear();renderer.render(scene,rc);renderer.shadowMap.needsUpdate=nu;R.sea.visible=true;TUFT.forEach((m,i)=>m.visible=tv[i]);sky.position.copy(camera.position);}
  renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camera);
  {PU.P.value.copy(camera.projectionMatrix);PU.Pi.value.copy(camera.projectionMatrixInverse);pass(mAO,rtA);pass(mBl,rtA2);pass(mBr,rtB1);
    for(let i=0;i<2;i++){mGa.uniforms.tC.value=rtB1.texture;mGa.uniforms.dir.value.set((1+i)/(PW>>2),0);pass(mGa,rtB2);mGa.uniforms.tC.value=rtB2.texture;mGa.uniforms.dir.value.set(0,(1+i)/(PH>>2));pass(mGa,rtB1);}}
  pass(mFin,rtL);pass(mFx,null);};
R.render=function(){{const n=performance.now();if(fpsT){const d=n-fpsT;if(d<300)fpsE=fpsE?fpsE*.95+(1000/d)*.05:1000/d;}fpsT=n;}
  if(!inited){inited=true;adopt();applyQ();R.sky(SKY.cur);autoTier();}else if(++fN%90===0)adopt();
  draw();};
R.q=()=>Q;R.ms=Math.round(performance.now()-T0);R.stat=()=>({tier:Q,fps:Math.round(fpsE),init:R.ms,bench:R.benchLog,res:resK,shadow:sun.castShadow,px:renderer.getPixelRatio(),w:PW,h:PH});R.ev=c=>eval(c);window.__real=R;
return R;})();
