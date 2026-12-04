import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id);
const MOBILE=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({antialias:!MOBILE,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1.5:2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.domElement.id='c3';document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcce0f2,90,430);
const cam=new THREE.PerspectiveCamera(70,1,0.1,700);scene.add(cam);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const AN=renderer.capabilities.getMaxAnisotropy();
function mk(w,h,fn,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(o.rx)t.repeat.set(o.rx,o.ry||1);t.colorSpace=o.lin?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=AN;return t}
function grain(g,w,h,n,a,s,r){for(let i=0;i<n;i++){const v=(r()*255)|0;g.fillStyle=`rgba(${v},${v},${v},${a*r()})`;g.fillRect(r()*w,r()*h,s,s)}}

// ---------- sky + light ----------
const sunDir=new THREE.Vector3(0.55,0.8,0.7).normalize();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{sunDir:{value:sunDir},time:{value:0}},
 vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vP;uniform vec3 sunDir;uniform float time;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
 void main(){vec3 d=normalize(vP);float y=max(d.y,0.);
  vec3 hor=vec3(.80,.88,.95),zen=vec3(.13,.36,.75);
  vec3 col=mix(hor,zen,pow(y,.42));
  float sd=max(dot(d,normalize(sunDir)),0.);
  col+=vec3(1.,.85,.6)*pow(sd,900.)*8.+vec3(1.,.8,.55)*pow(sd,16.)*.3+vec3(1.,.9,.7)*pow(sd,3.)*.1;
  if(d.y>0.){vec2 uv=d.xz/(d.y+.22)*1.3+vec2(time*.012,0.);float c=fbm(uv*1.5);c=smoothstep(.52,.88,c);
   vec3 cc=mix(vec3(1.),vec3(.72,.77,.84),smoothstep(.5,1.,fbm(uv*3.+4.)));
   col=mix(col,cc,c*.85*smoothstep(0.,.22,d.y));}
  if(d.y<0.)col=hor*.93;
  col=pow(col,vec3(2.2));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,32,16),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),skyMat));
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(envScene,0.02).texture;scene.environmentIntensity=0.75;
scene.add(new THREE.HemisphereLight(0xbcd6ff,0x77695a,0.5));
const sun=new THREE.DirectionalLight(0xfff0d8,3.0);scene.add(sun,sun.target);
sun.castShadow=true;const SM=MOBILE?1024:2048;sun.shadow.mapSize.set(SM,SM);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:10,far:260});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;

// ---------- materials & textures ----------
const CH=72,ROADW=18,ONW=13.5;
function roadTex(lanes){const r=mulberry(lanes*31+7);const pw=lanes*128;
 return mk(pw,512,(g,w,h)=>{g.fillStyle='#3a3b3e';g.fillRect(0,0,w,h);grain(g,w,h,w*h/5,.45,1,r);grain(g,w,h,w*h/30,.25,2,r);
  for(let l=0;l<lanes;l++){const cx=l*128+64;for(const dx of [-21,21]){const gr=g.createLinearGradient(cx+dx-20,0,cx+dx+20,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx+dx-20,0,40,h)}}
  for(let i=0;i<7;i++){const x=r()*w,y=r()*h,pw2=20+r()*60,ph=30+r()*90;g.fillStyle=`rgba(${20+r()*25|0},${20+r()*25|0},${24+r()*25|0},.55)`;g.fillRect(x,y,pw2,ph);g.strokeStyle='rgba(0,0,0,.45)';g.strokeRect(x,y,pw2,ph)}
  for(let i=0;i<6;i++){const x=r()*w,y=r()*h;const gr=g.createRadialGradient(x,y,0,x,y,18+r()*22);gr.addColorStop(0,'rgba(10,10,10,.3)');gr.addColorStop(1,'rgba(10,10,10,0)');g.fillStyle=gr;g.fillRect(x-40,y-40,80,80)}
  g.strokeStyle='rgba(8,8,8,.55)';g.lineWidth=1;for(let i=0;i<9;i++){let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(r()-.5)*18;y+=r()*16;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(236,236,230,.93)';g.fillRect(5,0,5,h);g.fillRect(w-10,0,5,h);
  for(let l=1;l<lanes;l++)for(let k=0;k<3;k++)g.fillRect(l*128-2,k*170.67+12,4,85);
  grain(g,w,h,w*h/12,.35,1,r)},{rx:1,ry:CH/18})}
const asphaltA=roadTex(4),asphaltB=roadTex(3);
const matRoad=new THREE.MeshStandardMaterial({map:asphaltA,bumpMap:asphaltA,bumpScale:.8,roughness:.88,metalness:0});
const matRoadB=new THREE.MeshStandardMaterial({map:asphaltB,bumpMap:asphaltB,bumpScale:.8,roughness:.88,metalness:0});
const walkTex=(()=>{const r=mulberry(5);return mk(256,256,(g,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=150+r()*40|0;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(x*32,y*32,32,32)}grain(g,w,h,6000,.25,1,r);g.strokeStyle='rgba(40,38,34,.7)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}},{rx:2.5,ry:CH/2.4})})();
const matWalk=new THREE.MeshStandardMaterial({map:walkTex,bumpMap:walkTex,bumpScale:1.2,roughness:.9});
const curbStripe=mk(128,16,(g,w,h)=>{g.fillStyle='#e8b923';g.fillRect(0,0,w,h);g.fillStyle='#1b1b1b';g.fillRect(64,0,64,h);grain(g,w,h,600,.3,1,mulberry(3))},{rx:CH/3,ry:1});
const matCurbS=new THREE.MeshStandardMaterial({map:curbStripe,roughness:.8}),matConc=new THREE.MeshStandardMaterial({color:0x9a968c,roughness:.9});
const hedgeTex=mk(128,128,(g,w,h)=>{const r=mulberry(11);g.fillStyle='#244d22';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){const v=r();g.fillStyle=v<.5?`rgba(60,110,40,${.4+r()*.5})`:`rgba(10,40,10,${.4+r()*.5})`;g.fillRect(r()*w,r()*h,2+r()*3,2+r()*3)}},{rx:CH/2,ry:1});
const matHedge=new THREE.MeshStandardMaterial({map:hedgeTex,bumpMap:hedgeTex,bumpScale:2,roughness:1});
const stoneTex=mk(256,128,(g,w,h)=>{const r=mulberry(9);g.fillStyle='#cfc8b6';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=190+r()*30|0;g.fillStyle=`rgb(${v},${v-6},${v-20})`;g.fillRect(x*64+(y%2)*32,y*32,62,30)}grain(g,w,h,3000,.25,1,r)},{rx:CH/4,ry:1});
const matWall=new THREE.MeshStandardMaterial({map:stoneTex,bumpMap:stoneTex,bumpScale:1.5,roughness:.9});
const sandTex=mk(128,128,(g,w,h)=>{const r=mulberry(21);g.fillStyle='#b9ad92';g.fillRect(0,0,w,h);grain(g,w,h,5000,.3,2,r)},{rx:3,ry:CH/10});
const matSand=new THREE.MeshStandardMaterial({map:sandTex,roughness:1});
const seaN=(()=>{const N=256,hgt=new Float32Array(N*N);const r=mulberry(77);const waves=[];for(let i=0;i<9;i++)waves.push([(r()*6|0)+2,(r()*6|0)+1,r()*6.28,.5+r()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const w of waves)v+=Math.sin((x*w[0]+y*w[1])*6.2832/N+w[2])*w[3];hgt[y*N+x]=v}
 return mk(N,N,(g)=>{const im=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=hgt[y*N+(x+1)%N]-hgt[y*N+(x+N-1)%N],dy=hgt[((y+1)%N)*N+x]-hgt[((y+N-1)%N)*N+x];let nx=-dx*.5,ny=-dy*.5,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*N+x)*4;im.data[i]=(nx/l*.5+.5)*255;im.data[i+1]=(ny/l*.5+.5)*255;im.data[i+2]=(nz/l*.5+.5)*255;im.data[i+3]=255}g.putImageData(im,0,0)},{lin:true,rx:40,ry:CH/6})})();
const matSea=new THREE.MeshStandardMaterial({color:0x1c6c86,roughness:.12,metalness:.1,normalMap:seaN,normalScale:new THREE.Vector2(.55,.55),envMapIntensity:1.3});
const matConcRough=new THREE.MeshStandardMaterial({color:0xb8b4aa,roughness:1,flatShading:true});
const matRoof=new THREE.MeshStandardMaterial({color:0x8b877e,roughness:1});
const matMetal=new THREE.MeshStandardMaterial({color:0x4a4f55,roughness:.5,metalness:.8});
const matLamp=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2cc,emissiveIntensity:1.2});
const matBark=(()=>{const t=mk(64,128,(g,w,h)=>{const r=mulberry(4);g.fillStyle='#7b6446';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=7){g.fillStyle=`rgba(40,28,15,${.35+r()*.3})`;g.fillRect(0,y,w,3);g.fillStyle='rgba(180,150,110,.25)';g.fillRect(0,y+3,w,1)}grain(g,w,h,800,.3,1,r)},{rx:3,ry:5});return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:3,roughness:1})})();
const frondTex=mk(128,256,(g,w,h)=>{const r=mulberry(8);g.clearRect(0,0,w,h);g.strokeStyle='#3b6a2a';g.lineWidth=3;g.beginPath();g.moveTo(64,256);g.lineTo(64,0);g.stroke();
 for(let y=250;y>6;y-=4){const L=(1-y/256)*0+Math.sin((y/256)*Math.PI)*58;const sh=y/256;g.strokeStyle=r()<.5?'#2f6a22':'#3f7d2a';g.lineWidth=2.2;for(const s of [-1,1]){g.beginPath();g.moveTo(64,y);g.lineTo(64+s*L,y+L*.55+8);g.stroke()}}},{});
frondTex.premultiplyAlpha=false;
const matFrond=new THREE.MeshStandardMaterial({map:frondTex,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});

// ---------- building facades ----------
const SHOP=['صيدلية','سوبر ماركت','كشري','مكتبة','ملابس','كافيه','مطعم','فول وطعمية','موبايلات','حلواني','مخبز','عصائر'];
const PAL=['#d8c8a8','#cbb48f','#dbbba6','#bdbfc0','#b3bec6','#cfa86c','#e6e0d2','#bc7f60'];
function facade(v){const W=512,H=1024,fh=H/6;const r=mulberry(v*977+13);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const bc=document.createElement('canvas');bc.width=W;bc.height=H;const b=bc.getContext('2d');
 g.fillStyle=PAL[v%8];g.fillRect(0,0,W,H);b.fillStyle='#808080';b.fillRect(0,0,W,H);
 grain(g,W,H,9000,.07,2,r);
 for(let i=0;i<50;i++){g.fillStyle=`rgba(60,50,40,${.03+r()*.05})`;g.fillRect(r()*W,r()*H,20+r()*60,30+r()*120)}
 const bal=v%3!==0,arch=v%2===0;const bw=W/3;
 for(let i=0;i<6;i++){const y0=i*fh;
  g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,y0,W,7);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,y0+7,W,6);b.fillStyle='#c0c0c0';b.fillRect(0,y0,W,7);
  if(i<5){for(let k=0;k<3;k++){const cx=bw*(k+.5),ww=76,wh=100,wx=cx-ww/2,wy=y0+fh*.2;
    const gs=g.createLinearGradient(0,wy,0,wy+wh);gs.addColorStop(0,'rgba(60,50,40,0)');gs.addColorStop(1,'rgba(50,40,30,.14)');g.fillStyle=gs;g.fillRect(cx-ww*.35,wy+wh,ww*.7,fh*.6);
    if(v%4===1||r()<.2){const col=r()<.5?'#5a7a52':'#7b5a3c';for(const sx of [wx-26,wx+ww+4]){g.fillStyle=col;g.fillRect(sx,wy,22,wh);g.fillStyle='rgba(0,0,0,.35)';for(let y=wy+4;y<wy+wh;y+=7)g.fillRect(sx,y,22,2)}}
    const path=(c,x,y,w,h)=>{c.beginPath();if(arch){c.moveTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.lineTo(x,y+h)}else c.rect(x,y,w,h);c.closePath()};
    g.fillStyle='#e9e7e1';path(g,wx-5,wy-5,ww+10,wh+10);g.fill();b.fillStyle='#707070';path(b,wx-5,wy-5,ww+10,wh+10);b.fill();
    const gl=g.createLinearGradient(wx,wy,wx+ww,wy+wh);if(r()<.3){gl.addColorStop(0,'#232a31');gl.addColorStop(1,'#101418')}else{gl.addColorStop(0,'#b7d0e4');gl.addColorStop(.45,'#6f93b0');gl.addColorStop(.5,'#c8dbe9');gl.addColorStop(.58,'#3d556b');gl.addColorStop(1,'#1f2d3a')}
    g.fillStyle=gl;path(g,wx,wy,ww,wh);g.fill();b.fillStyle='#303030';path(b,wx,wy,ww,wh);b.fill();
    if(r()<.35){g.fillStyle=`hsla(${r()*360|0},40%,75%,.8)`;g.fillRect(wx,wy+ww/2*0,ww*(.3+r()*.4),wh)}
    g.fillStyle='#e9e7e1';g.fillRect(cx-1.5,wy,3,wh);g.fillRect(wx,wy+wh*.42,ww,3);
    g.fillStyle='#d8d3c6';g.fillRect(wx-9,wy+wh+4,ww+18,7);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(wx-9,wy+wh+11,ww+18,5);b.fillStyle='#b0b0b0';b.fillRect(wx-9,wy+wh+4,ww+18,7);
    if(bal){const sy=wy+wh+12;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(cx-68,sy+12,136,10);g.fillStyle='#cfc9bb';g.fillRect(cx-66,sy,132,12);b.fillStyle='#e0e0e0';b.fillRect(cx-66,sy,132,12);
     g.fillStyle='#2b2b2d';b.fillStyle='#c0c0c0';g.fillRect(cx-66,sy-34,132,4);b.fillRect(cx-66,sy-34,132,4);for(let x=cx-64;x<cx+66;x+=9){g.fillRect(x,sy-34,2,34);b.fillRect(x,sy-34,2,34)}}
    else if(r()<.25){g.fillStyle='#dcdcd8';g.fillRect(cx+ww/2-12,wy+wh+16,46,30);g.fillStyle='#8a8a86';for(let y=wy+wh+22;y<wy+wh+44;y+=5)g.fillRect(cx+ww/2-8,y,38,2);g.fillStyle='rgba(60,50,40,.18)';g.fillRect(cx+ww/2-8,wy+wh+46,36,50);b.fillStyle='#c8c8c8';b.fillRect(cx+ww/2-12,wy+wh+16,46,30)}
   }}
  else{for(let s=0;s<2;s++){const sx=s*256;
    if(r()<.3){g.fillStyle='#8d9296';g.fillRect(sx+10,y0+64,236,fh-70);g.fillStyle='rgba(0,0,0,.35)';for(let y=y0+66;y<y0+fh-8;y+=6)g.fillRect(sx+10,y,236,2);b.fillStyle='#a0a0a0';b.fillRect(sx+10,y0+64,236,fh-70)}
    else{const gl=g.createLinearGradient(0,y0+64,0,y0+fh);gl.addColorStop(0,'#7da1b9');gl.addColorStop(1,'#1b2630');g.fillStyle='#1d1d1f';g.fillRect(sx+6,y0+58,244,fh-58);g.fillStyle=gl;g.fillRect(sx+12,y0+66,232,fh-72);
     for(let k=0;k<8;k++){g.fillStyle=`hsl(${r()*360|0},55%,${40+r()*25}%)`;g.fillRect(sx+18+k*28,y0+fh-48+r()*14,20,30)}b.fillStyle='#404040';b.fillRect(sx+12,y0+66,232,fh-72)}
    const sc=['#c0392b','#1e6fb5','#2e8b57','#e0a800','#7d3c98','#f2f2f2'][r()*6|0];g.fillStyle=sc;g.fillRect(sx+6,y0+24,244,36);b.fillStyle='#b8b8b8';b.fillRect(sx+6,y0+24,244,36);
    g.fillStyle=(sc==='#f2f2f2'||sc==='#e0a800')?'#111':'#fff';g.font='bold 24px Tahoma,Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(SHOP[r()*SHOP.length|0],sx+128,y0+43);
    if(r()<.55){g.fillStyle='#b5301f';g.beginPath();g.moveTo(sx+4,y0+60);g.lineTo(sx+252,y0+60);g.lineTo(sx+262,y0+84);g.lineTo(sx-6,y0+84);g.fill();g.fillStyle='rgba(255,255,255,.85)';for(let x=sx+6;x<sx+256;x+=24){g.beginPath();g.moveTo(x,y0+60);g.lineTo(x+12,y0+60);g.lineTo(x+14,y0+84);g.lineTo(x+2,y0+84);g.fill()}}}
   const gd=g.createLinearGradient(0,y0+fh*.6,0,y0+fh);gd.addColorStop(0,'rgba(30,25,20,0)');gd.addColorStop(1,'rgba(30,25,20,.35)');g.fillStyle=gd;g.fillRect(0,y0+fh*.6,W,fh*.4)}}
 const map=new THREE.CanvasTexture(cv),bump=new THREE.CanvasTexture(bc);for(const t of [map,bump]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN}map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map,bumpMap:bump,bumpScale:2.2,roughness:.88,metalness:0})}
const FACADES=[];for(let i=0;i<6;i++)FACADES.push(facade(i));
const bgeo={};function bGeo(w,fl){const k=w+'_'+fl;if(bgeo[k])return bgeo[k];const H=fl*3.4,D=14;const g=new THREE.BoxGeometry(D,H,w);const uv=g.attributes.uv;
 const sc=[[w/10,fl/6],[w/10,fl/6],[1,1],[1,1],[D/10,fl/6],[D/10,fl/6]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const ix=f*4+i;uv.setXY(ix,uv.getX(ix)*sc[f][0],uv.getY(ix)*sc[f][1])}
 g.translate(0,H/2,0);return bgeo[k]=g}
const FMATS=FACADES.map(f=>[f,f,matRoof,matRoof,f,f]);
const boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(1,1,1,12);

// ---------- palms, lamps, props ----------
function bendTrunk(g,h){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;p.setX(i,p.getX(i)+Math.sin(y*2.2)*.5*y)}g.computeVertexNormals();return g}
const palmTrunkG=bendTrunk(new THREE.CylinderGeometry(.2,.34,8.5,10,8).translate(0,4.25,0),8.5);
const palmCrownG=(()=>{const parts=[];const r=mulberry(99);for(let i=0;i<13;i++){const g=new THREE.PlaneGeometry(1.5,5.6,1,8);const p=g.attributes.position;for(let k=0;k<p.count;k++){const out=p.getY(k)+2.8,x=p.getX(k)*(1-out*.06);p.setXYZ(k,x,out*.55-out*out*.115,out)}g.rotateY(i/13*Math.PI*2+r()*.4);g.rotateX((r()-.5)*.1);g.translate(0,8.5+.35,0);g.computeVertexNormals();parts.push(g)}return mergeGeometries(parts)})();
function makePalm(){const g=new THREE.Group();const t=new THREE.Mesh(palmTrunkG,matBark),c=new THREE.Mesh(palmCrownG,matFrond);t.castShadow=c.castShadow=true;g.add(t,c);return g}
const lampBodyG=(()=>{const a=[];const pole=new THREE.CylinderGeometry(.09,.14,9,8).translate(0,4.5,0);a.push(pole);const ar=new THREE.BoxGeometry(2.8,.1,.1).translate(0,9,0);a.push(ar);a.push(new THREE.BoxGeometry(.4,.4,.4).translate(0,.2,0));return mergeGeometries(a)})();
const lampHeadG=mergeGeometries([new THREE.BoxGeometry(.9,.12,.34).translate(1.5,8.92,0),new THREE.BoxGeometry(.9,.12,.34).translate(-1.5,8.92,0)]);
function makeLamp(){const g=new THREE.Group();const a=new THREE.Mesh(lampBodyG,matMetal),h=new THREE.Mesh(lampHeadG,matLamp);a.castShadow=true;g.add(a,h);return g}
const signTex=(t,bg)=>mk(256,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#fff';g.font='bold 36px Tahoma,Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(t,w/2,h/2-12);g.font='bold 26px Tahoma,Arial';g.fillText('◀  ٥ كم',w/2,h/2+28)},{});
const signMats=[signTex('كورنيش الإسكندرية','#0b6b3a'),signTex('المنتزه','#0b6b3a'),signTex('بحري','#124a9c')].map(t=>new THREE.MeshStandardMaterial({map:t,roughness:.5,side:THREE.DoubleSide}));
const zebraTex=mk(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(240,240,235,.9)';for(let x=6;x<w;x+=16)g.fillRect(x,0,9,h);grain(g,w,h,800,.5,1,mulberry(5))},{});
const matZebra=new THREE.MeshStandardMaterial({map:zebraTex,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
const rockG=new THREE.IcosahedronGeometry(1,0);

// ---------- world chunks ----------
const NCH=MOBILE?6:8;const chunks=[];
const curbMats=[matCurbS,matCurbS,matConc,matConc,matConc,matConc];
const pgeo=(w,l)=>new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2);
const G={road:pgeo(ROADW,CH),on:pgeo(ONW,CH),walkR:pgeo(5.65,CH),walkL:pgeo(6,CH),sea:pgeo(420,CH),slope:pgeo(11,CH).rotateZ(-.27),
 med:new THREE.BoxGeometry(3,.2,CH),hedge:new THREE.BoxGeometry(1.6,.9,CH),curb:new THREE.BoxGeometry(.35,.2,CH),wall:new THREE.BoxGeometry(.5,1,CH),cap:new THREE.BoxGeometry(.8,.12,CH),zA:pgeo(ROADW,3.4),zB:pgeo(ONW,3.4)};
const tankG=new THREE.CylinderGeometry(1,1,1,14);
function makeChunk(){const g=new THREE.Group();const u=g.userData={};
 const add=(geo,mat,x,y,z,cast,recv)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!!cast;m.receiveShadow=recv!==false;g.add(m);return m};
 add(G.road,matRoad,0,0,0);add(G.on,matRoadB,-18.75,0,0);
 add(G.med,matConc,-10.5,.1,0);add(G.hedge,matHedge,-10.5,.65,0,true);
 add(G.curb,curbMats,9.175,.1,0);add(G.curb,curbMats,-25.675,.1,0);
 add(G.walkR,matWalk,12.175,.2,0);add(G.walkL,matWalk,-28.5,.2,0);
 add(G.wall,matWall,15.25,.7,0,true);add(G.cap,matWall,15.25,1.26,0,true);
 add(G.slope,matSand,20.5,-1.32,0);add(G.sea,matSea,235,-2.9,0,false,false);
 u.rocks=new THREE.InstancedMesh(rockG,matConcRough,26);u.rocks.receiveShadow=true;u.rocks.frustumCulled=false;g.add(u.rocks);
 u.palmsR=[];u.palmsM=[];for(let i=0;i<3;i++){const p=makePalm();g.add(p);u.palmsR.push(p);const q=makePalm();g.add(q);u.palmsM.push(q)}
 u.lamps=[];for(const [x,z] of [[-10.5,-18],[-10.5,18],[14.6,-9],[14.6,27]]){const l=makeLamp();l.position.set(x,x>0?.2:.2,z);if(x>0)l.rotation.y=Math.PI/2*0;g.add(l);u.lamps.push(l)}
 u.sign=new THREE.Group();const pole=new THREE.Mesh(cylG,matMetal);pole.scale.set(.05,3.6,.05);pole.position.y=1.8;pole.castShadow=true;const plate=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),signMats[0]);plate.position.set(0,3.4,0);plate.rotation.y=Math.PI/2;u.sign.add(pole,plate);u.sign.userData.plate=plate;u.sign.position.set(9.8,.2,0);g.add(u.sign);
 u.kiosk=new THREE.Group();{const b=new THREE.Mesh(boxG,new THREE.MeshStandardMaterial({color:0xe9e5da,roughness:.7}));b.scale.set(2.6,2.6,3.2);b.position.y=1.5;b.castShadow=true;const rf=new THREE.Mesh(boxG,new THREE.MeshStandardMaterial({color:0x2f5d3a,roughness:.7}));rf.scale.set(3.4,.2,4);rf.position.y=2.9;rf.castShadow=true;const w=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.2),new THREE.MeshStandardMaterial({color:0x1a2530,roughness:.1,metalness:.5}));w.position.set(-1.31,1.7,0);w.rotation.y=-Math.PI/2;u.kiosk.add(b,rf,w);u.kiosk.position.set(12.5,.2,0);g.add(u.kiosk)}
 u.zA=add(G.zA,matZebra,0,.03,0,false);u.zB=add(G.zB,matZebra,-18.75,.03,0,false);
 u.slots=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(bGeo(10,6),FMATS[0]);m.receiveShadow=false;const pent=new THREE.Mesh(boxG,matRoof);const tank=new THREE.Mesh(cylG,new THREE.MeshStandardMaterial({color:0x3a6ea5,roughness:.5,metalness:.3}));g.add(m,pent,tank);u.slots.push({m,pent,tank})}
 populate(g);return g}
const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_qq=new THREE.Quaternion(),_s=new THREE.Vector3(),_c=new THREE.Color();
function populate(c){const u=c.userData;const Rr=Math.random;
 for(const s of u.slots){s.m.visible=s.pent.visible=s.tank.visible=false}
 let z=-CH/2,i=0;
 while(i<8){const rem=CH/2-z;const opts=[10,20,30].filter(w=>w<=rem);if(!opts.length)break;const w=opts[(Rr()*opts.length)|0];const fl=[6,6,12,12,18][(Rr()*5)|0];const s=u.slots[i++];
  const setb=Rr()*1.6,H=fl*3.4,x=-31.5-setb-7;s.m.geometry=bGeo(w,fl);s.m.material=FMATS[(Rr()*6)|0];s.m.position.set(x,0,z+w/2);s.m.visible=true;
  if(Rr()<.6){s.pent.visible=true;s.pent.scale.set(7,3,w*.6);s.pent.position.set(x,H+1.5,z+w/2)}
  if(Rr()<.45){s.tank.visible=true;s.tank.scale.set(1.2,1.6,1.2);s.tank.position.set(x+2,H+(s.pent.visible?3.8:.8),z+w/2+(Rr()-.5)*w*.4)}
  z+=w+(Rr()<.12?5:0)}
 u.palmsR.forEach((p,k)=>{p.position.set(10.7+Rr()*.5,.2,-CH/2+k*24+4+Rr()*14);p.rotation.y=Rr()*6.28;const s=.85+Rr()*.35;p.scale.set(s,s,s)});
 u.palmsM.forEach((p,k)=>{p.position.set(-10.5,.2,-CH/2+k*24+10+Rr()*8);p.rotation.y=Rr()*6.28;const s=.85+Rr()*.35;p.scale.set(s,s,s)});
 u.sign.visible=Rr()<.45;u.sign.position.z=(Rr()-.5)*50;u.sign.userData.plate.material=signMats[(Rr()*3)|0];
 u.kiosk.visible=Rr()<.35;u.kiosk.position.z=(Rr()-.5)*40;
 u.zA.visible=Rr()<.25;u.zA.position.z=(Rr()-.5)*50;u.zB.visible=u.zA.visible;u.zB.position.z=u.zA.position.z;
 for(let k=0;k<26;k++){const x=16.8+Rr()*8,sc=.7+Rr()*1.1;_p.set(x,.2-(x-15)*.277+sc*.25,(Rr()-.5)*CH);_qq.setFromEuler(new THREE.Euler(Rr()*3,Rr()*3,Rr()*3));_s.set(sc*1.3,sc*.8,sc*1.2);_m.compose(_p,_qq,_s);u.rocks.setMatrixAt(k,_m);u.rocks.setColorAt(k,_c.setHSL(.1,.05,.5+Rr()*.25))}
 u.rocks.instanceMatrix.needsUpdate=true;u.rocks.instanceColor.needsUpdate=true}
for(let i=0;i<NCH;i++){const c=makeChunk();c.position.z=-i*CH+CH;scene.add(c);chunks.push(c)}

// ---------- vehicles ----------
function ext(pts,W,L,bev=.05){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));
 const d=Math.max(.05,W-2*bev);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:1});g.translate(-L/2,0,-d/2);g.rotateY(-Math.PI/2);g.computeVertexNormals();return g}
const glassMat=new THREE.MeshStandardMaterial({color:0x0c131a,metalness:.95,roughness:.05,envMapIntensity:1.6});
const paintC={};const paint=c=>paintC[c]||(paintC[c]=new THREE.MeshPhysicalMaterial({color:c,metalness:.55,roughness:.36,clearcoat:1,clearcoatRoughness:.05}));
const tireMat=new THREE.MeshStandardMaterial({color:0x101010,roughness:.92}),rimMat=new THREE.MeshStandardMaterial({color:0xc4c8cc,metalness:1,roughness:.22});
const tailMat=new THREE.MeshStandardMaterial({color:0x4a0000,emissive:0xff1212,emissiveIntensity:1.8,roughness:.3}),headMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4d8,emissiveIntensity:1.4,roughness:.2});
const plastic=new THREE.MeshStandardMaterial({color:0x17171a,roughness:.75});
const plateTex=[0,1,2,3].map(i=>mk(128,32,(g,w,h)=>{const r=mulberry(i+40);g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);g.fillStyle='#1b4f9c';g.fillRect(0,0,w,7);g.fillStyle='#111';g.font='bold 17px Tahoma,Arial';g.textAlign='center';g.textBaseline='middle';const d='٠١٢٣٤٥٦٧٨٩';let s='';for(let k=0;k<4;k++)s+=d[r()*10|0];g.fillText(s+' '+'أبجد'[r()*4|0],w/2,19)},{}));
const plateMats=plateTex.map(t=>new THREE.MeshStandardMaterial({map:t,roughness:.5}));
const T={sedan:{L:4.5,W:1.82,lower:[[.12,.28],[0,.5],[.05,.8],[.95,.92],[1.5,.95],[3.7,.98],[4.4,.98],[4.5,.78],[4.46,.45],[4.32,.28]],glass:[[1.35,.93],[1.95,1.44],[2.95,1.44],[3.7,.97]],roof:[[1.9,1.42],[3.0,1.42],[3.05,1.5],[1.85,1.5]],wr:.32,ty:.86},
 hatch:{L:3.9,W:1.7,lower:[[.1,.28],[0,.5],[.05,.78],[.85,.9],[1.3,.93],[3.7,.96],[3.9,.8],[3.86,.45],[3.72,.28]],glass:[[1.2,.91],[1.75,1.43],[3.0,1.43],[3.72,.95]],roof:[[1.72,1.41],[3.02,1.41],[3.08,1.5],[1.65,1.5]],wr:.3,ty:.86},
 mini:{L:5.2,W:1.95,lower:[[.25,.3],[0,.6],[0,1.05],[.35,1.2],[5.1,1.2],[5.2,.9],[5.15,.45],[5,.3]],glass:[[.45,1.15],[.9,1.95],[5.05,1.95],[5.1,1.15]],roof:[[.85,1.92],[5.1,1.92],[5.1,2.06],[.8,2.06]],wr:.34,ty:.95},
 bus:{L:11,W:2.5,lower:[[.3,.4],[0,.7],[0,1.3],[11,1.3],[11,.5],[10.8,.4]],glass:[[.1,1.25],[.25,3.0],[10.9,3.0],[10.95,1.25]],roof:[[.1,2.95],[10.95,2.95],[10.95,3.15],[.1,3.15]],wr:.5,ty:1.0}};
for(const k in T){const t=T[k];t.gLower=ext(t.lower,t.W,t.L);t.gGlass=ext(t.glass,t.W-.3,t.L,.03);t.gRoof=ext(t.roof,t.W-.26,t.L,.03);
 const wz=k==='bus'?[-3.4,3.4]:[-(t.L/2-.85),t.L/2-.85],ws=[],rs=[];for(const z of wz)for(const x of [-1,1]){ws.push(new THREE.CylinderGeometry(t.wr,t.wr,.24,20).rotateZ(Math.PI/2).translate(x*(t.W/2-.08),t.wr,z));rs.push(new THREE.CylinderGeometry(t.wr*.62,t.wr*.62,.26,12).rotateZ(Math.PI/2).translate(x*(t.W/2-.08),t.wr,z))}
 t.gTires=mergeGeometries(ws);t.gRims=mergeGeometries(rs);
 const tl=[],hl=[];for(const x of [-1,1]){tl.push(new THREE.BoxGeometry(k==='bus'?.4:.34,.13,.06).translate(x*(t.W/2-.3),t.ty,t.L/2+.02));hl.push(new THREE.BoxGeometry(.3,.12,.06).translate(x*(t.W/2-.32),.68,-t.L/2-.02))}
 t.gTail=mergeGeometries(tl);t.gHead=mergeGeometries(hl);t.gBump=mergeGeometries([new THREE.BoxGeometry(t.W-.1,.2,.1).translate(0,.4,t.L/2+.01),new THREE.BoxGeometry(t.W-.1,.2,.1).translate(0,.4,-t.L/2-.01)]);}
const CARCOL=[0xe8e8e8,0xc9ccd0,0x16181b,0x1d3557,0x8c1b20,0x4a4f55,0xe9e6df,0x2d4a3a,0xb7b7b2];
function makeCar(kind){const t=T[kind==='taxi'?'sedan':kind],g=new THREE.Group();
 let col=CARCOL[(Math.random()*CARCOL.length)|0];if(kind==='taxi')col=0xf2b705;if(kind==='mini')col=0xf3f3f0;if(kind==='bus')col=0x1f4f9c;
 const add=(geo,mat,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;g.add(m);return m};
 add(t.gLower,paint(col));add(t.gGlass,glassMat);add(t.gRoof,paint(kind==='taxi'?0x151515:kind==='bus'?0xf2f2f2:col));add(t.gTires,tireMat);add(t.gRims,rimMat,false);add(t.gTail,tailMat,false);add(t.gHead,headMat,false);add(t.gBump,plastic,false);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(.5,.125),plateMats[(Math.random()*4)|0]);pl.position.set(0,.62,t.L/2+.07);g.add(pl);
 if(kind==='taxi'){const s=new THREE.Mesh(boxG,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffe9a0,emissiveIntensity:.6}));s.scale.set(.5,.14,.2);s.position.set(0,1.58,.2);g.add(s)}
 g.userData={L:t.L,W:t.W};return g}

// ---------- bike & rider ----------
const matRed=new THREE.MeshPhysicalMaterial({color:0xb3121f,metalness:.5,roughness:.3,clearcoat:1,clearcoatRoughness:.04}),matBlack=new THREE.MeshStandardMaterial({color:0x121214,roughness:.5,metalness:.3}),matSteel=new THREE.MeshStandardMaterial({color:0xb9bdc2,metalness:1,roughness:.25});
const matJacket=new THREE.MeshStandardMaterial({color:0x1c1d21,roughness:.55,metalness:.1}),matJeans=new THREE.MeshStandardMaterial({color:0x2a3d63,roughness:.85}),matHelmet=new THREE.MeshPhysicalMaterial({color:0x0e0e10,metalness:.3,roughness:.25,clearcoat:1}),matGlove=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:.6});
const bike=new THREE.Group(),pivot=new THREE.Group(),body=new THREE.Group(),steer=new THREE.Group();
bike.add(pivot);pivot.position.set(0,.33,.7);pivot.add(body);body.position.set(0,-.33,-.7);
const P_=(geo,mat,x,y,z,sx=1,sy=1,sz=1,par=body)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;par.add(m);return m};
const sphG=new THREE.SphereGeometry(1,16,12);
function wheelMesh(par,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);const t=new THREE.Mesh(new THREE.TorusGeometry(.265,.075,12,28).rotateY(Math.PI/2),tireMat);t.castShadow=true;const rim=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,18).rotateZ(Math.PI/2),matSteel);const dsc=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.025,18).rotateZ(Math.PI/2),matBlack);dsc.position.x=.07;g.add(t,rim,dsc);par.add(g);return g}
const rearW=wheelMesh(body,0,.33,.7);
steer.position.set(0,0,-.55);body.add(steer);const frontW=wheelMesh(steer,0,.33,-.17);
const _y=new THREE.Vector3(0,1,0),_v=new THREE.Vector3();
function seg(m,a,b,l0){_v.subVectors(b,a);const L=_v.length();m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_y,_v.multiplyScalar(1/L));m.scale.y=L/l0}
const forkG=new THREE.CylinderGeometry(.028,.028,1,8);
for(const x of [-.09,.09]){const f=P_(forkG,matSteel,0,0,0,1,1,1,steer);seg(f,new THREE.Vector3(x,.33,-.17),new THREE.Vector3(x,1.0,.1),1)}
P_(sphG,matRed,0,.98,-.1,.2,.2,.36,steer);P_(sphG,headMat,0,1.0,-.43,.1,.08,.04,steer);
const hb=P_(new THREE.CylinderGeometry(.017,.017,.7,8).rotateZ(Math.PI/2),matBlack,0,1.13,.2,1,1,1,steer);
for(const x of [-.36,.36])P_(sphG,matBlack,x,1.27,-.05,.045,.03,.02,steer);
P_(boxG,matBlack,0,.5,0,.26,.34,.55);P_(sphG,matRed,0,1.0,-.2,.2,.15,.4);P_(boxG,matBlack,0,.93,.5,.28,.1,.62);P_(boxG,matRed,0,.98,.92,.22,.14,.5);P_(boxG,tailMat,0,1.0,1.18,.14,.04,.04);
for(const x of [-.1,.1])P_(boxG,matSteel,x,.38,.4,.05,.09,.75);
{const ex=P_(cylG,matSteel,0,0,0,.055,1,.055);seg(ex,new THREE.Vector3(.18,.35,.2),new THREE.Vector3(.2,.62,.98),1)}
scene.add(bike);
// rider
const rd=new THREE.Group();body.add(rd);
const capG=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10);
const R_={torso:new THREE.Mesh(capG(.17,.3),matJacket),uaL:new THREE.Mesh(capG(.055,.2),matJacket),uaR:new THREE.Mesh(capG(.055,.2),matJacket),faL:new THREE.Mesh(capG(.05,.18),matJacket),faR:new THREE.Mesh(capG(.05,.18),matJacket),thL:new THREE.Mesh(capG(.085,.3),matJeans),thR:new THREE.Mesh(capG(.085,.3),matJeans),shL:new THREE.Mesh(capG(.065,.3),matJeans),shR:new THREE.Mesh(capG(.065,.3),matJeans)};
for(const k in R_){R_[k].castShadow=true;rd.add(R_[k])}
const helmet=new THREE.Mesh(sphG,matHelmet);helmet.scale.set(.14,.15,.16);helmet.castShadow=true;rd.add(helmet);
const visor=new THREE.Mesh(new THREE.SphereGeometry(1.03,16,10,Math.PI*1.5-.9,1.8,.95,.7),glassMat);helmet.add(visor);
const gloveL=new THREE.Mesh(sphG,matGlove),gloveR=new THREE.Mesh(sphG,matGlove),bootL=new THREE.Mesh(boxG,matBlack),bootR=new THREE.Mesh(boxG,matBlack);gloveL.scale.setScalar(.06);gloveR.scale.setScalar(.06);bootL.scale.set(.1,.1,.26);bootR.scale.set(.1,.1,.26);rd.add(gloveL,gloveR,bootL,bootR);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const SIT={hip:V(.11,1.02,.5),knee:V(.24,.82,-.02),foot:V(.2,.42,.38),sh:V(.2,1.55,.1),el:V(.34,1.3,-.12),hand:V(.3,1.13,-.12),head:V(0,1.8,-.02)};
const STA={hip:V(.12,1.85,.44),knee:V(.14,1.42,.42),foot:V(.13,.98,.45),sh:V(.22,2.42,.44),el:V(.58,2.40,.44),hand:V(.98,2.36,.42),head:V(0,2.78,.44)};
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c2=new THREE.Vector3(),_d=new THREE.Vector3();
const lp=(k,t,s)=>_a.copy(SIT[k]).lerp(STA[k],t);
function poseRider(t){
 const P1=(k,sx)=>{const v=SIT[k].clone().lerp(STA[k],t);v.x*=sx;return v};
 const hipM=P1('hip',0),shM=P1('sh',0);hipM.x=0;shM.x=0;
 seg(R_.torso,hipM,shM,.64);R_.torso.scale.x=1.35;R_.torso.scale.z=.85;
 for(const [s,ua,fa,th,sh,gl,bt] of [[-1,R_.uaL,R_.faL,R_.thL,R_.shL,gloveL,bootL],[1,R_.uaR,R_.faR,R_.thR,R_.shR,gloveR,bootR]]){
  const sho=P1('sh',s),el=P1('el',s),ha=P1('hand',s),hip=P1('hip',s),kn=P1('knee',s),fo=P1('foot',s);
  seg(ua,sho,el,.31);seg(fa,el,ha,.28);gl.position.copy(ha);seg(th,hip,kn,.47);seg(sh,kn,fo,.43);bt.position.copy(fo).add(_d.set(0,-.04,-.05))}
 const hd=P1('head',0);hd.x=0;helmet.position.copy(hd)}

// ---------- first-person cockpit ----------
const cock=new THREE.Group();cam.add(cock);
const dashC=document.createElement('canvas');dashC.width=256;dashC.height=128;const dg=dashC.getContext('2d');const dashT=new THREE.CanvasTexture(dashC);dashT.colorSpace=THREE.SRGBColorSpace;
function drawDash(kmh,gear,rpm){dg.fillStyle='#05090d';dg.fillRect(0,0,256,128);dg.fillStyle='#0c1a24';dg.fillRect(4,4,248,120);
 for(let i=0;i<16;i++){dg.fillStyle=i/16<rpm?(i>12?'#ff3b30':'#38d6ff'):'#12303c';dg.fillRect(12+i*15,10,11,18)}
 dg.fillStyle='#8be9ff';dg.font='bold 64px Impact,Arial';dg.textAlign='center';dg.textBaseline='middle';dg.fillText(String(kmh),118,72);dg.font='bold 16px Arial';dg.fillStyle='#6aa';dg.fillText('km/h',118,106);dg.font='bold 34px Arial';dg.fillStyle='#ffd400';dg.fillText(String(gear),224,70);dg.font='12px Arial';dg.fillText('GEAR',224,100);dashT.needsUpdate=true}
drawDash(0,'N',0);
const C_=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);cock.add(m);return m};
C_(sphG,matRed,0,-.95,-1.0,.36,.17,.55);
C_(new THREE.CylinderGeometry(.018,.018,1.0,10).rotateZ(Math.PI/2),matBlack,0,-.6,-.88);
C_(boxG,matBlack,0,-.52,-1.0,.36,.12,.08).rotation.x=.5;
const dash=C_(new THREE.PlaneGeometry(.32,.16),new THREE.MeshBasicMaterial({map:dashT,toneMapped:false}),0,-.5,-.955);dash.rotation.x=-.5-Math.PI*0+(-.0);dash.rotation.x=-.08;dash.position.y=-.5;
for(const s of [-1,1]){
 C_(new THREE.CylinderGeometry(.024,.024,.16,10).rotateZ(Math.PI/2),matBlack,s*.46,-.6,-.88);
 const gl=C_(sphG,matGlove,s*.4,-.6,-.88,.06,.05,.07);for(let k=0;k<4;k++)C_(capG(.012,.04),matGlove,s*.4,-.665-k*.0,-.84+k*.0,1,1,1).position.set(s*(.36+k*.0),-.64+k*-.012,-.86-k*.0);
 const fa=new THREE.Mesh(capG(.055,.5),matJacket);cock.add(fa);seg(fa,new THREE.Vector3(s*.5,-1.05,-.2),new THREE.Vector3(s*.4,-.62,-.86),.6);
 C_(new THREE.CylinderGeometry(.008,.008,.28,6),matBlack,s*.52,-.46,-.88);
 const mr=C_(sphG,matBlack,s*.55,-.3,-.92,.1,.07,.03);mr.rotation.set(-.3,-s*.6,0);
 const mg=C_(sphG,new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.02}),s*.55,-.3,-.9,.085,.058,.01);mg.rotation.set(-.3,-s*.6,0);
 C_(new THREE.CylinderGeometry(.03,.03,.6,8),matSteel,s*.17,-.85,-.9).rotation.x=.3;
}

// ---------- traffic ----------
const LANES=[-6.75,-2.25,2.25,6.75],ONL=[-14.25,-18.75,-23.25];
const P={x:LANES[2],z:0,speed:0,lean:0,wheelie:0,stand:0,standOn:false,crashT:0,score:0,dist:0,combo:1,comboT:0,steerV:0};
const traffic=[],oncoming=[];
const pickKind=()=>{const r=Math.random();return r<.1?'bus':r<.25?'mini':r<.5?'taxi':r<.75?'sedan':'hatch'};
function spawnCar(zAhead){const kind=pickKind(),c=makeCar(kind);const lane=(Math.random()*4)|0;
 c.userData.sp=kind==='bus'?20:18+Math.random()*30;c.userData.vx=0;c.userData.passed=false;c.userData.crashed=false;
 c.position.set(LANES[lane],0,P.z-zAhead);
 for(const o of traffic)if(Math.abs(o.position.x-c.position.x)<3&&Math.abs(o.position.z-c.position.z)<16)c.position.z-=24;
 scene.add(c);traffic.push(c)}
function spawnOn(zAhead){const kind=pickKind(),c=makeCar(kind);c.rotation.y=Math.PI;c.userData.sp=-(22+Math.random()*16);
 c.position.set(ONL[(Math.random()*3)|0],0,P.z-zAhead);for(const o of oncoming)if(Math.abs(o.position.x-c.position.x)<3&&Math.abs(o.position.z-c.position.z)<20)c.position.z-=30;
 scene.add(c);oncoming.push(c)}

// ---------- input ----------
const keys={},touch={l:false,r:false,g:false,b:false,w:false,drag:0};let running=false;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(k===' ')e.preventDefault();if(k==='x'&&running)toggleStand();if(k==='n')nextSong();if(k.startsWith('arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toggleStand(){P.standOn=!P.standOn;$('bS').classList.toggle('on',P.standOn)}
function bindBtn(id,k){const el=$(id);const on=e=>{e.preventDefault();touch[k]=true;el.classList.add('on')},off=e=>{e.preventDefault();touch[k]=false;el.classList.remove('on')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off)}
bindBtn('bL','l');bindBtn('bR','r');bindBtn('bG','g');bindBtn('bB','b');bindBtn('bW','w');
$('bS').addEventListener('pointerdown',e=>{e.preventDefault();if(running)toggleStand()});
let dragX=null;renderer.domElement.addEventListener('pointerdown',e=>{dragX=e.clientX});
addEventListener('pointermove',e=>{if(dragX!==null)touch.drag=Math.max(-1,Math.min(1,(e.clientX-dragX)/60))});
addEventListener('pointerup',()=>{dragX=null;touch.drag=0});
if(MOBILE)$('ctrls').style.display='block';

// ---------- audio ----------
const audio=$('audio');let si=0;const SONGS=window.SONGS||[];let muted=false;
function loadSong(){if(!SONGS.length)return;audio.src=SONGS[si].src;$('song').textContent='🎵 '+SONGS[si].name+(SONGS.length>1?'  ⏭':'')}
function nextSong(){if(!SONGS.length)return;si=(si+1)%SONGS.length;loadSong();audio.play().catch(()=>{})}
$('song').addEventListener('click',nextSong);$('mute').addEventListener('click',()=>{muted=!muted;audio.muted=muted;$('mute').textContent=muted?'🔇':'🔊'});loadSong();
let ac,eng,engGain;
function engineStart(){try{ac=new (window.AudioContext||window.webkitAudioContext)();eng=ac.createOscillator();eng.type='sawtooth';engGain=ac.createGain();engGain.gain.value=.02;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=500;eng.connect(f);f.connect(engGain);engGain.connect(ac.destination);eng.start()}catch(e){}}
const mc=$('map').getContext('2d');
function drawMap(){const w=168,h=220;mc.clearRect(0,0,w,h);mc.fillStyle='#0a2a44';mc.fillRect(0,0,w,h);mc.strokeStyle='#4af';mc.lineWidth=14;mc.lineCap='round';mc.beginPath();mc.moveTo(w/2,h-10);mc.lineTo(w/2,50);mc.lineTo(w/2+Math.sin(P.dist/400)*40,10);mc.stroke();mc.fillStyle='#fff';mc.beginPath();mc.moveTo(w/2,h-30);mc.lineTo(w/2-12,h-6);mc.lineTo(w/2+12,h-6);mc.closePath();mc.fill()}

// ---------- game ----------
const MAXV=125;const clock=new THREE.Clock();let flash=0,shake=0,frameN=0;
function start(){$('start').style.display='none';running=true;
 for(const c of traffic.concat(oncoming))scene.remove(c);traffic.length=0;oncoming.length=0;
 Object.assign(P,{x:LANES[2],z:0,speed:25,lean:0,wheelie:0,stand:0,standOn:false,crashT:0,score:0,dist:0,combo:1,comboT:0});
 for(let i=0;i<8;i++)spawnCar(60+i*36);
 [[0,'taxi'],[1,'hatch'],[3,'sedan']].forEach(([l,k],i)=>{const c=makeCar(k);c.userData.sp=22+i*6;c.userData.vx=0;c.userData.passed=false;c.userData.crashed=false;c.position.set(LANES[l],0,P.z-4+i*9);scene.add(c);traffic.push(c)});
 for(let i=0;i<5;i++)spawnOn(20+i*55);
 if(!ac)engineStart();if(ac&&ac.state==='suspended')ac.resume();if(SONGS.length)audio.play().catch(()=>{})}
$('go').addEventListener('click',start);
function update(dt){
 const gas=keys['arrowup']||keys['w']||touch.g,brake=keys['arrowdown']||keys['s']||keys[' ']||touch.b,wantW=keys['shift']||keys['e']||touch.w;
 let st=(keys['arrowright']||keys['d']||touch.r?1:0)-(keys['arrowleft']||keys['a']||touch.l?1:0);st=Math.max(-1,Math.min(1,st+touch.drag));
 const accel=(1-P.speed/(MAXV*1.05))*38+6;
 if(gas&&P.crashT<=0)P.speed+=accel*dt;else P.speed-=6*dt;if(brake)P.speed-=55*dt;
 P.speed-=P.speed*P.speed*0.0000045*dt*60;if(P.crashT>0)P.crashT-=dt;P.speed=Math.max(0,Math.min(MAXV,P.speed));
 P.wheelie+=((wantW&&P.speed>18?1:0)-P.wheelie)*Math.min(1,dt*4);if(P.wheelie>.5&&gas)P.speed=Math.min(MAXV,P.speed+4*dt);
 P.stand+=((P.standOn?1:0)-P.stand)*Math.min(1,dt*4);
 const vx=st*13*(P.speed>1?Math.min(1,P.speed/20):0);P.x+=vx*dt;P.steerV+=(st-P.steerV)*Math.min(1,dt*8);
 P.lean+=(st*(.12+P.speed/MAXV*.25)-P.lean)*Math.min(1,dt*6);
 const edge=ROADW/2+.5;if(P.x<-edge){P.x=-edge;P.speed*=1-dt*3}if(P.x>edge){P.x=edge;P.speed*=1-dt*3}
 P.z-=P.speed*dt;P.dist+=P.speed*dt;P.score+=P.speed*dt*.1*P.combo*(1+P.wheelie);
 P.comboT-=dt;if(P.comboT<=0&&P.combo>1){P.combo=1;$('combo').style.opacity=0}
 for(let i=traffic.length-1;i>=0;i--){const c=traffic[i];c.position.z-=c.userData.sp*dt;const dz=c.position.z-P.z,dx=c.position.x-P.x,hl=c.userData.L/2+.9+Math.abs(P.speed-c.userData.sp)*dt,hw=c.userData.W/2+.35;
  if(Math.abs(dz)<hl&&Math.abs(dx)<hw&&P.crashT<=0){P.crashT=1.2;P.speed*=.25;P.combo=1;P.score=Math.max(0,P.score-150);flash=.6;shake=.6;P.standOn=false;$('bS').classList.remove('on');c.userData.vx=(dx>=0?1:-1)*6;P.x-=(dx>=0?1:-1)*1.2;c.userData.crashed=true}
  if(c.userData.vx){c.position.x+=c.userData.vx*dt;c.userData.vx*=.95}
  if(!c.userData.passed&&c.position.z>P.z+hl){c.userData.passed=true;if(!c.userData.crashed&&Math.abs(dx)<4.2){P.combo=Math.min(8,P.combo+1);P.comboT=3;P.score+=50*P.combo;const cb=$('combo');cb.textContent='x'+P.combo;cb.style.opacity=1}}
  if(c.position.z>P.z+40||c.position.z<P.z-520){scene.remove(c);traffic.splice(i,1)}}
 while(traffic.length<10)spawnCar(340+Math.random()*60);
 for(let i=oncoming.length-1;i>=0;i--){const c=oncoming[i];c.position.z-=c.userData.sp*dt;if(c.position.z>P.z+45||c.position.z<P.z-560){scene.remove(c);oncoming.splice(i,1)}}
 while(oncoming.length<6)spawnOn(360+Math.random()*120);
 for(const c of chunks)if(c.position.z-CH/2>P.z+CH){c.position.z=Math.min(...chunks.map(k=>k.position.z))-CH;populate(c)}
 if(eng){eng.frequency.value=55+P.speed*2.6+(gas?20:0);engGain.gain.value=.018+P.speed/MAXV*.03}
 const kmh=Math.round(P.speed/MAXV*500);$('spd').textContent=kmh;$('score').textContent=Math.floor(P.score).toLocaleString('en');drawMap();
 if(frameN%3===0)drawDash(kmh,P.speed<2?'N':Math.min(6,1+Math.floor(P.speed/18)),Math.min(1,(P.speed%18)/18*.6+P.speed/MAXV*.4))}
const fpPos=new THREE.Vector3(),tpPos=new THREE.Vector3(),look=new THREE.Vector3();
function render(dt){frameN++;const t=performance.now()/1000;
 skyMat.uniforms.time.value=t;seaN.offset.x+=dt*.004;seaN.offset.y-=dt*.012;
 bike.position.set(P.x,0,P.z);bike.rotation.z=-P.lean*1.2;pivot.rotation.x=P.wheelie*.55;steer.rotation.y=-P.steerV*.3;poseRider(P.stand);
 const tp=P.stand;bike.visible=tp>.25;cock.visible=tp<.25;
 const shk=shake>0?(Math.random()-.5)*shake*.25:0;shake=Math.max(0,shake-dt*1.5);
 fpPos.set(P.x,1.78+P.wheelie*.15,P.z+.35);tpPos.set(P.x*.95,3.3,P.z+6.2);
 cam.position.lerpVectors(fpPos,tpPos,tp);cam.position.x+=shk;cam.position.y+=Math.sin(P.dist*1.7)*.012*Math.min(1,P.speed/40)+Math.sin(t*47)*.004*(P.speed/MAXV);
 look.set(P.x,1.5+tp*.6,P.z-30);cam.lookAt(look);cam.rotateZ(-P.lean*.9);cam.rotateX(P.wheelie*.3*(1-tp)+(P.crashT>0?Math.sin(t*40)*.03:0));
 const base=innerWidth/innerHeight<1?85:68;cam.fov=base+P.speed/MAXV*14;cam.updateProjectionMatrix();
 sun.position.set(P.x+45,70,P.z+55);sun.target.position.set(P.x,0,P.z-10);sky.position.copy(cam.position);
 flash=Math.max(0,flash-dt*1.4);$('flash').style.opacity=flash*.6;renderer.render(scene,cam)}
let last=0;function loop(){requestAnimationFrame(loop);if(window.__rec)return;const dt=Math.min(clock.getDelta(),.05);if(running)update(dt);else P.z-=6*dt;render(dt)}
bike.visible=false;
$('loading').style.display='none';loop();
window.__P=P;window.__start=start;
if(location.hash.startsWith('#rec')){window.__rec=true;window.__step=(dt,inp)=>{Object.assign(keys,inp);update(dt);render(dt)}}
