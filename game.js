import * as THREE from 'three';
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
const SKY=0x8fc4f0;
scene.background=new THREE.Color(SKY);
scene.fog=new THREE.Fog(0xb9d8f0,60,330);
const cam=new THREE.PerspectiveCamera(70,1,0.1,500);
scene.add(cam);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<1?85:70;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xdfefff,0x8a7a60,1.15));
const sun=new THREE.DirectionalLight(0xfff0cc,1.6);sun.position.set(-40,80,-60);scene.add(sun);

// ---------- textures ----------
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const ROADW=18, CH=80;
const roadTex=tex(256,256,(g,w,h)=>{g.fillStyle='#3b3d42';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},.03)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
 g.fillStyle='#e8e8e8';g.fillRect(0,0,6,h);g.fillRect(w-6,0,6,h);
 g.fillStyle='#fff';for(const x of [w/4,w/2,3*w/4]){g.fillRect(x-2,10,4,100);}
 g.fillStyle='#ffd400';g.fillRect(w/2-9,0,3,h);g.fillRect(w/2+6,0,3,h);g.fillStyle='#3b3d42';g.fillRect(w/2-2,0,2,0)},1,1);
const walkTex=tex(64,64,(g,w,h)=>{g.fillStyle='#b9b2a2';g.fillRect(0,0,w,h);g.strokeStyle='#8c8575';g.strokeRect(0,0,w,h);g.fillStyle='#ffd400';g.fillRect(0,0,w,8);g.fillStyle='#222';g.fillRect(0,0,w,3)},1,CH/8);
const seaTex=tex(64,64,(g,w,h)=>{g.fillStyle='#1d7fb5';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(Math.random()*w,Math.random()*h,8+Math.random()*10,1.5)}},8,CH/20);
const facade=(c1)=>tex(128,256,(g,w,h)=>{g.fillStyle=c1;g.fillRect(0,0,w,h);for(let y=40;y<h-10;y+=36)for(let x=10;x<w-10;x+=30){g.fillStyle=Math.random()<.2?'#ffe9a0':'#2b3a4a';g.fillRect(x,y,16,22);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-2,y+22,20,3)}
 g.fillStyle='#222';g.fillRect(0,h-34,w,34);const cols=['#e33','#fc0','#3c6','#39f','#f6a'];for(let x=4;x<w-10;x+=26){g.fillStyle=cols[(Math.random()*5)|0];g.fillRect(x,h-30,20,12);g.fillStyle='#fff';g.fillRect(x+3,h-14,14,10)}},1,1);
const FAC=['#d9c9a8','#c9b79c','#e8dcc0','#b5a58a','#cfd3d6','#d8b9a0'].map(facade);

// ---------- world chunks ----------
const NCH=9; const chunks=[];
const roadGeo=new THREE.PlaneGeometry(ROADW,CH);roadGeo.rotateX(-Math.PI/2);
const matRoad=new THREE.MeshLambertMaterial({map:roadTex});
const matWalk=new THREE.MeshLambertMaterial({map:walkTex});
const matSea=new THREE.MeshLambertMaterial({map:seaTex});
const palmTrunk=new THREE.MeshLambertMaterial({color:0x7a5a38}),palmLeaf=new THREE.MeshLambertMaterial({color:0x2e7d32,side:THREE.DoubleSide});
const leafGeo=new THREE.PlaneGeometry(1.2,5);leafGeo.translate(0,2.5,0);leafGeo.rotateX(-0.5);
function palm(){const g=new THREE.Group();const h=7+Math.random()*3;const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,h,6),palmTrunk);t.position.y=h/2;g.add(t);
 for(let i=0;i<8;i++){const l=new THREE.Mesh(leafGeo,palmLeaf);l.position.y=h;l.rotation.y=i/8*Math.PI*2;l.rotation.x=0;const p=new THREE.Group();p.add(l);p.position.y=h;l.position.y=0;p.rotation.y=i/8*Math.PI*2;l.rotation.z=0;l.rotation.x=0;l.geometry=leafGeo;const hold=new THREE.Group();hold.rotation.x=-1.0;hold.add(l);p.add(hold);g.add(p);l.position.y=0}
 return g}
const lampMat=new THREE.MeshLambertMaterial({color:0x555a60});
function lamp(){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,8,6),lampMat);p.position.y=4;const a=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,.12),lampMat);a.position.set(1.1,8,0);g.add(p,a);return g}
function makeChunk(){
 const g=new THREE.Group();
 const road=new THREE.Mesh(roadGeo,matRoad);g.add(road);
 const wl=new THREE.Mesh(new THREE.PlaneGeometry(6,CH),matWalk);wl.rotation.x=-Math.PI/2;wl.position.set(-ROADW/2-3,.12,0);g.add(wl);
 const wr=wl.clone();wr.position.x=ROADW/2+3;g.add(wr);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,CH),matSea);sea.rotation.x=-Math.PI/2;sea.position.set(ROADW/2+6+200,-1.6,0);g.add(sea);
 const wall=new THREE.Mesh(new THREE.BoxGeometry(.6,1.3,CH),new THREE.MeshLambertMaterial({color:0xcfc8b8}));wall.position.set(ROADW/2+6.3,.7,0);g.add(wall);
 const beach=new THREE.Mesh(new THREE.PlaneGeometry(14,CH),new THREE.MeshLambertMaterial({color:0xe3cf9a}));beach.rotation.x=-Math.PI/2;beach.position.set(ROADW/2+14,-1.55,0);g.add(beach);
 g.userData.dyn=new THREE.Group();g.add(g.userData.dyn);
 populate(g);return g}
function populate(g){
 const d=g.userData.dyn;while(d.children.length)d.remove(d.children[0]);
 // buildings on left
 let z=-CH/2;
 while(z<CH/2){const w=10+Math.random()*10,h=18+Math.random()*34,dp=14;
  const m=new THREE.Mesh(new THREE.BoxGeometry(dp,h,w),new THREE.MeshLambertMaterial({map:FAC[(Math.random()*FAC.length)|0]}));
  m.material.map=m.material.map.clone();m.material.map.needsUpdate=true;m.material.map.repeat.set(w/10,h/22);
  m.position.set(-ROADW/2-6-dp/2,h/2,z+w/2);d.add(m);z+=w+.5}
 // palms on right sidewalk + lamps
 for(let i=0;i<4;i++){const p=palm();p.position.set(ROADW/2+2.2,.1,-CH/2+i*CH/4+Math.random()*5);p.rotation.y=Math.random()*6;d.add(p)}
 for(let i=0;i<3;i++){const l=lamp();l.position.set(-ROADW/2-.8,.1,-CH/2+i*CH/3+8);l.scale.x=1;d.add(l);}
 for(let i=0;i<3;i++){const l=lamp();l.position.set(ROADW/2+.8,.1,-CH/2+i*CH/3+20);l.scale.x=-1;d.add(l)}
 // a few benches/kiosk to feel alive
 if(Math.random()<.5){const k=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.6,2.4),new THREE.MeshLambertMaterial({color:[0xe33,0x39f,0x3c6][(Math.random()*3)|0]}));k.position.set(ROADW/2+4.2,1.4,-CH/2+Math.random()*CH);d.add(k)}
}
for(let i=0;i<NCH;i++){const c=makeChunk();c.position.z=-i*CH+CH;scene.add(c);chunks.push(c)}

// ---------- vehicles ----------
const LANES=[-6.75,-2.25,2.25,6.75];
function car(kind){
 const g=new THREE.Group();const cols=[0xdddddd,0x222222,0xb22,0x2255aa,0xe0b020,0x226644,0x888888,0xffffff];
 const col=cols[(Math.random()*cols.length)|0];
 let L=4.4,W=1.9,H=1.1,cabH=.8;
 if(kind==='bus'){L=11;W=2.6;H=3.1;cabH=0}
 if(kind==='taxi'){L=4.4}
 const bodyMat=new THREE.MeshLambertMaterial({color:kind==='bus'?0xf0f0f0:kind==='taxi'?0xf2c200:col});
 if(kind==='taxi'&&Math.random()<.5)bodyMat.color.set(0x111111);
 const b=new THREE.Mesh(new THREE.BoxGeometry(W,H,L),bodyMat);b.position.y=H/2+.35;g.add(b);
 if(kind==='bus'){const s=new THREE.Mesh(new THREE.BoxGeometry(W+.02,.9,L-.6),new THREE.MeshLambertMaterial({color:0x223344}));s.position.y=H-.3;g.add(s);const st=new THREE.Mesh(new THREE.BoxGeometry(W+.03,.35,L),new THREE.MeshLambertMaterial({color:0xdd2222}));st.position.y=.9;g.add(st)}
 else{const c=new THREE.Mesh(new THREE.BoxGeometry(W-.2,cabH,L*.5),new THREE.MeshLambertMaterial({color:0x1c2630}));c.position.set(0,H+.35+cabH/2-.05,.1);g.add(c)}
 const tl=new THREE.MeshBasicMaterial({color:0xff2020});
 for(const x of [-W/2+.35,W/2-.35]){const t=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.08),tl);t.position.set(x,.75,L/2+.02);g.add(t)}
 const wm=new THREE.MeshLambertMaterial({color:0x111111});
 for(const x of [-W/2,W/2])for(const z of [-L/2+.9,L/2-.9]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,10),wm);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w)}
 g.userData={L,W};return g}
const traffic=[];
function spawnCar(zAhead){
 const r=Math.random();const kind=r<.12?'bus':r<.4?'taxi':'car';
 const c=car(kind);const lane=(Math.random()*4)|0;
 c.userData.lane=lane;c.userData.sp=kind==='bus'?20:18+Math.random()*30; // u/s, all same direction
 c.userData.vx=0;c.userData.passed=false;
 c.position.set(LANES[lane],0,P.z-zAhead);
 // avoid overlap
 for(const o of traffic)if(Math.abs(o.position.x-c.position.x)<3&&Math.abs(o.position.z-c.position.z)<16){c.position.z-=22}
 scene.add(c);traffic.push(c)}

// ---------- bike & rider ----------
const bike=new THREE.Group(); // third-person model, origin at ground under rider
const black=new THREE.MeshLambertMaterial({color:0x151515}),red=new THREE.MeshLambertMaterial({color:0xc2182b}),chrome=new THREE.MeshLambertMaterial({color:0x999999}),skin=new THREE.MeshLambertMaterial({color:0xd9a67a}),jacket=new THREE.MeshLambertMaterial({color:0x1b1b1f}),jeans=new THREE.MeshLambertMaterial({color:0x2c3f66});
const front=new THREE.Group(),rear=new THREE.Group();
function wheel(){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,16),black);t.rotation.z=Math.PI/2;g.add(t);const r=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.3,10),chrome);r.rotation.z=Math.PI/2;g.add(r);return g}
const fw=wheel();fw.position.set(0,.42,-.95);const rw=wheel();rw.position.set(0,.42,.95);rw.children[0].scale.set(1.1,1,1.1);
const frame=new THREE.Mesh(new THREE.BoxGeometry(.35,.4,1.5),red);frame.position.set(0,.8,0);
const tank=new THREE.Mesh(new THREE.BoxGeometry(.5,.35,.7),red);tank.position.set(0,1.1,-.35);
const seat=new THREE.Mesh(new THREE.BoxGeometry(.4,.14,.8),black);seat.position.set(0,1.05,.55);
const fork=new THREE.Mesh(new THREE.BoxGeometry(.1,.95,.1),chrome);fork.position.set(0,.85,-.9);fork.rotation.x=.3;
const bar=new THREE.Mesh(new THREE.BoxGeometry(.8,.07,.07),black);bar.position.set(0,1.25,-.8);
// front assembly pivots around rear axle for wheelie => put everything in a body group
const body=new THREE.Group();body.add(frame,tank,seat,fork,bar,fw,rw);bike.add(body);
body.position.z=-.95;body.children.forEach(c=>c.position.z+=.95); // pivot at rear axle (z=0 local)
// rider (third person)
const rider=new THREE.Group();
const torso=new THREE.Mesh(new THREE.BoxGeometry(.5,.7,.28),jacket);
const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),skin);
const helmet=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10,0,Math.PI*2,0,Math.PI*.6),new THREE.MeshLambertMaterial({color:0x222}));
const legL=new THREE.Mesh(new THREE.BoxGeometry(.2,.75,.22),jeans),legR=legL.clone();
const armL=new THREE.Mesh(new THREE.BoxGeometry(.14,.6,.14),jacket),armR=armL.clone();
const gloveMat=new THREE.MeshLambertMaterial({color:0x3cc34a});
rider.add(torso,head,helmet,legL,legR,armL,armR);
body.add(rider);
const riderBasePos=new THREE.Vector3(0,0,1.5);
let standT=0; // 0 sit, 1 stand
function poseRider(t,tilt){
 // sitting
 const sit={torso:[0,1.65,.55,0.35],head:[0,2.2,.4],legY:.85,legZ:.35,armZ:-.25};
 const sta={torso:[0,2.0,.95,0],head:[0,2.75,.95],legY:1.0,legZ:.95,armZ:-.05};
 const L=(a,b)=>a+(b-a)*t;
 torso.position.set(0,L(1.65,2.0),L(.55,.95));torso.rotation.x=L(.35,0);
 head.position.set(0,L(2.2,2.75),L(.4,.95)+0);helmet.position.copy(head.position);helmet.position.y+=.03;
 for(const [leg,sx] of [[legL,-.22],[legR,.22]]){leg.position.set(sx,L(1.35,1.45),L(.75,.95));leg.rotation.x=L(-.4,0);}
 // arms: sit = on bars; stand = spread out like the video
 for(const [a,sx] of [[armL,-1],[armR,1]]){a.position.set(sx*L(.28,.65),L(1.5,2.2),L(.15,.95));a.rotation.z=sx*L(0,-1.3)*-1;a.rotation.x=L(-.9,0)}
}
bike.add(new THREE.Object3D());
scene.add(bike);
// first-person cockpit attached to camera
const cock=new THREE.Group();cam.add(cock);
const cTank=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.9),new THREE.MeshStandardMaterial({color:0x8e1220,roughness:.35,metalness:.5}));cTank.position.set(0,-.95,-1.6);cTank.rotation.x=.25;cock.add(cTank);
const cBar=new THREE.Mesh(new THREE.BoxGeometry(1.05,.04,.04),black);cBar.position.set(0,-.62,-1.1);cock.add(cBar);
const cDash=new THREE.Mesh(new THREE.BoxGeometry(.36,.12,.08),new THREE.MeshBasicMaterial({color:0x111}));cDash.position.set(0,-.6,-1.25);cock.add(cDash);
const cDisp=new THREE.Mesh(new THREE.PlaneGeometry(.28,.07),new THREE.MeshBasicMaterial({color:0x66ccff}));cDisp.position.set(0,-.59,-1.19);cock.add(cDisp);
for(const sx of [-1,1]){const h=new THREE.Mesh(new THREE.BoxGeometry(.12,.08,.2),new THREE.MeshLambertMaterial({color:0x1a1a1a}));h.position.set(sx*.52,-.63,-1.1);cock.add(h);const a=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.9),new THREE.MeshLambertMaterial({color:0x1b1b1f}));a.position.set(sx*.6,-.75,-.4);a.rotation.y=sx*-.12;cock.add(a)}
const cFW=new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01),black);cock.add(cFW);

// ---------- state ----------
const P={x:LANES[2],z:0,speed:0,steer:0,lean:0,pitch:0,wheelie:0,stand:0,standOn:false,crashT:0,score:0,dist:0,combo:1,comboT:0,over:false};
const MAXV=100; // u/s => shown as 350 km/h
const keys={},touch={l:false,r:false,g:false,b:false,w:false,drag:0};
let running=false;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(k===' ')e.preventDefault();
 if(k==='x'&&running){toggleStand()}if(k==='n')nextSong();if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toggleStand(){P.standOn=!P.standOn;$('bS').classList.toggle('on',P.standOn)}
function bindBtn(id,k){const el=$(id);const on=e=>{e.preventDefault();touch[k]=true;el.classList.add('on')},off=e=>{e.preventDefault();touch[k]=false;el.classList.remove('on')};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off)}
bindBtn('bL','l');bindBtn('bR','r');bindBtn('bG','g');bindBtn('bB','b');bindBtn('bW','w');
$('bS').addEventListener('pointerdown',e=>{e.preventDefault();if(running)toggleStand()});
let dragX=null;
renderer.domElement.addEventListener('pointerdown',e=>{dragX=e.clientX;P._dragBase=e.clientX});
addEventListener('pointermove',e=>{if(dragX!==null){touch.drag=Math.max(-1,Math.min(1,(e.clientX-dragX)/60))}});
addEventListener('pointerup',()=>{dragX=null;touch.drag=0});
if(matchMedia('(pointer:coarse)').matches)$('ctrls').style.display='block';

// ---------- audio ----------
const audio=$('audio');let si=0;const SONGS=window.SONGS||[];let muted=false;
function loadSong(){if(!SONGS.length)return;audio.src=SONGS[si].src;$('song').textContent='🎵 '+SONGS[si].name+(SONGS.length>1?'  ⏭':'')}
function nextSong(){if(!SONGS.length)return;si=(si+1)%SONGS.length;loadSong();audio.play().catch(()=>{})}
$('song').addEventListener('click',nextSong);
$('mute').addEventListener('click',()=>{muted=!muted;audio.muted=muted;$('mute').textContent=muted?'🔇':'🔊'});
loadSong();
// engine sound
let ac,eng,engGain;
function engineStart(){try{ac=new (window.AudioContext||window.webkitAudioContext)();eng=ac.createOscillator();eng.type='sawtooth';engGain=ac.createGain();engGain.gain.value=.025;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=500;eng.connect(f);f.connect(engGain);engGain.connect(ac.destination);eng.start()}catch(e){}}

// ---------- minimap ----------
const mc=$('map').getContext('2d');
function drawMap(){const w=168,h=220;mc.clearRect(0,0,w,h);mc.fillStyle='#0a2a44';mc.fillRect(0,0,w,h);
 mc.strokeStyle='#4af';mc.lineWidth=14;mc.lineCap='round';mc.beginPath();mc.moveTo(w/2,h-10);mc.lineTo(w/2,50);mc.lineTo(w/2+Math.sin(P.dist/400)*40,10);mc.stroke();
 mc.fillStyle='#fff';mc.beginPath();mc.moveTo(w/2,h-30);mc.lineTo(w/2-12,h-6);mc.lineTo(w/2+12,h-6);mc.closePath();mc.fill()}

// ---------- loop ----------
const clock=new THREE.Clock();let flash=0;let shake=0;
function start(){
 $('start').style.display='none';running=true;
 for(const c of traffic)scene.remove(c);traffic.length=0;
 Object.assign(P,{x:LANES[2],z:0,speed:25,steer:0,lean:0,wheelie:0,stand:0,standOn:false,crashT:0,score:0,dist:0,combo:1,comboT:0});
 for(let i=0;i<9;i++)spawnCar(60+i*34);[0,1,3].forEach((l,i)=>{const c=car(i==1?"taxi":"car");c.userData.lane=l;c.userData.sp=22+i*6;c.userData.vx=0;c.userData.passed=false;c.position.set(LANES[l],0,P.z-4+i*9);scene.add(c);traffic.push(c)});
 if(!ac)engineStart();if(ac&&ac.state==='suspended')ac.resume();
 if(SONGS.length)audio.play().catch(()=>{});
}
$('go').addEventListener('click',start);

let last=0;
function loop(){
 requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),.05);
 if(running){update(dt)}else{P.z-=8*dt;}
 render(dt);
}
function update(dt){
 const gas=keys['arrowup']||keys['w']||touch.g,brake=keys['arrowdown']||keys['s']||keys[' ']||touch.b;
 const wantW=keys['shift']||keys['e']||touch.w;
 let st=(keys['arrowright']||keys['d']||touch.r?1:0)-(keys['arrowleft']||keys['a']||touch.l?1:0);
 st+=touch.drag;st=Math.max(-1,Math.min(1,st));
 // variable speed: accelerate while gas held, coast down otherwise
 const accel=(1-P.speed/ (MAXV*1.05))*38+6;
 if(gas&&P.crashT<=0)P.speed+=accel*dt;else P.speed-=(brake?0:6)*dt+ (P.speed>5?0:0);
 if(brake)P.speed-=55*dt;
 P.speed-=P.speed*P.speed*0.00012*dt*60*0.35;
 if(P.crashT>0){P.crashT-=dt}
 P.speed=Math.max(0,Math.min(MAXV,P.speed));
 // wheelie: needs some speed, lifts front
 const wTarget=wantW&&P.speed>18?1:0;P.wheelie+=(wTarget-P.wheelie)*Math.min(1,dt*4);
 if(P.wheelie>.5&&gas)P.speed=Math.min(MAXV,P.speed+4*dt);
 // stand up
 P.stand+=((P.standOn?1:0)-P.stand)*Math.min(1,dt*4);
 // steering
 const sens=(.55+P.speed/MAXV*.6)*(1-.25*P.wheelie);
 const vx=st*13*(P.speed>1?Math.min(1,P.speed/20):0);
 P.x+=vx*dt;P.lean+=(st*(.12+P.speed/MAXV*.25)-P.lean)*Math.min(1,dt*6);
 const edge=ROADW/2+.6; if(P.x<-edge){P.x=-edge;P.speed*=1-dt*3} if(P.x>edge){P.x=edge;P.speed*=1-dt*3}
 P.z-=P.speed*dt;P.dist+=P.speed*dt;P.score+=P.speed*dt*0.1*P.combo*(1+P.wheelie);
 // combo timer
 P.comboT-=dt;if(P.comboT<=0&&P.combo>1){P.combo=1;$('combo').style.opacity=0}
 // traffic
 for(let i=traffic.length-1;i>=0;i--){const c=traffic[i];
  c.position.z-=c.userData.sp*dt;
  const dz=c.position.z-P.z,dx=c.position.x-P.x;
  const hl=c.userData.L/2+1.0,hw=c.userData.W/2+.35;
  if(Math.abs(dz)<hl&&Math.abs(dx)<hw&&P.crashT<=0){ // crash
   P.crashT=1.2;P.speed*=.25;P.combo=1;P.score=Math.max(0,P.score-150);flash=.6;shake=.6;P.standOn=false;$('bS').classList.remove('on');
   c.position.x+=(dx>=0?1:-1)*3;c.userData.vx=(dx>=0?1:-1)*6;P.x-=(dx>=0?1:-1)*1.2;
   c.userData.crashed=true}
  if(c.userData.vx){c.position.x+=c.userData.vx*dt;c.userData.vx*=.95}
  if(!c.userData.passed&&c.position.z>P.z+hl){ // we overtook it
   c.userData.passed=true;
   if(!c.userData.crashed&&Math.abs(dx)<4.2){P.combo=Math.min(8,P.combo+1);P.comboT=3;P.score+=50*P.combo;const cb=$('combo');cb.textContent='x'+P.combo;cb.style.opacity=1}}
  if(c.position.z>P.z+40||c.position.z<P.z-420){scene.remove(c);traffic.splice(i,1)}
 }
 while(traffic.length<10)spawnCar(260+Math.random()*60);
 // recycle chunks
 for(const c of chunks){if(c.position.z-CH/2>P.z+CH){let mn=Math.min(...chunks.map(k=>k.position.z));c.position.z=mn-CH;populate(c)}}
 // engine
 if(eng){eng.frequency.value=55+P.speed*2.6+(gas?20:0);engGain.gain.value=.018+P.speed/MAXV*.03}
 // HUD
 const kmh=Math.round(P.speed/MAXV*350);$('spd').textContent=kmh;
 $('score').textContent=Math.floor(P.score).toLocaleString('en');
 $('gear').textContent=P.speed<2?'N':Math.min(6,1+Math.floor(P.speed/18));
 drawMap();
}
function render(dt){
 const t=performance.now()/1000;
 // lane lines scroll via camera movement (static world); bike model pos
 bike.position.set(P.x,0,P.z);
 bike.rotation.z=-P.lean*1.2;
 body.rotation.x=-P.wheelie*.5; // front up
 fw.children[0].rotation.x+=0;
 poseRider(P.stand,P.lean);
 // first/third person blend: third when standing
 const tp=P.stand;
 rider.visible=tp>.25; bike.visible=tp>.25;
 cock.visible=tp<.25;
 // camera
 const shk=shake>0?(Math.random()-.5)*shake*.25:0;shake=Math.max(0,shake-dt*1.5);
 const fx=P.x,fz=P.z;
 const fpPos=new THREE.Vector3(fx,1.75+shk*.5+P.wheelie*.25,fz+.8);
 const tpPos=new THREE.Vector3(fx*.95,2.7,fz+6);
 cam.position.lerpVectors(fpPos,tpPos,tp);cam.position.x+=shk;
 const look=new THREE.Vector3(fx,1.4+tp*.2,fz-30);
 cam.lookAt(look);
 cam.rotateZ(-P.lean*.9);
 cam.rotateX(P.wheelie*.28*(1-tp)+ (P.crashT>0?Math.sin(t*40)*.03:0));
 // vibration at speed
 cam.position.y+=Math.sin(t*50)*.004*(P.speed/MAXV);
 // speed fov kick
 cam.fov=(innerWidth/innerHeight<1?85:70)+P.speed/MAXV*14;cam.updateProjectionMatrix();
 flash=Math.max(0,flash-dt*1.4);$('flash').style.opacity=flash*.6;
 renderer.render(scene,cam);
}
// idle camera before start
P.speed=0;
bike.position.set(P.x,0,P.z);
loop();
window.__P=P;
if(location.hash.startsWith('#t')){start();keys['arrowup']=true;if(location.hash==='#t2')keys['shift']=true;if(location.hash==='#t3')P.standOn=true}
