import * as T_ from 'three';

const T=T_,$=id=>document.getElementById(id);
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(ren.domElement);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.1,900);scene.fog=new T.Fog(0x8fc8e8,120,450);scene.background=new T.Color();
const size=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=size;size();
const hemi=new T.HemisphereLight(0xcfe8ff,0x40503a,.7),sun=new T.DirectionalLight(0xfff0d0,.9);scene.add(hemi,sun);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.75,metalness:.08});
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:220});
function tex(base,dots,rep){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<5000;i++){g.fillStyle=dots[i%dots.length];g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t}
function mesh(geo,c,x,y,z,p=scene){const m=new T.Mesh(geo,mat(c));m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const cyl=(a,b,h,c,x,y,z,p,n=12)=>mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z,p);
// world
const sea=mesh(new T.PlaneGeometry(1500,1500),0x14607f,0,-1.2,0);sea.rotation.x=-Math.PI/2;sea.castShadow=false;
const ripple=tex('#808080',['#999','#666','#aaa','#555'],90);Object.assign(sea.material,{bumpMap:ripple,bumpScale:.6,roughness:.25,metalness:.35});
const sand=cyl(60,66,2,0xffffff,0,-1.2,0,scene,64);sand.material.map=tex('#d8c28e',['#c9b07a','#e8d6a8','#b89f6c'],14);
const land=cyl(55,57,2,0xffffff,0,-1,0,scene,64);land.material.map=tex('#557f35',['#466b2a','#6d9844','#7b8f45','#3d5f27'],16);
const blades=new T.InstancedMesh(new T.ConeGeometry(.07,.6,3),mat(0x6a9a3c),6000),dm=new T.Object3D();
for(let i=0;i<6000;i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*53;dm.position.set(Math.cos(a)*r,.2,Math.sin(a)*r);dm.rotation.set(Math.random()*.4-.2,a,Math.random()*.4-.2);dm.scale.setScalar(.5+Math.random());dm.updateMatrix();blades.setMatrixAt(i,dm.matrix)}
blades.receiveShadow=true;scene.add(blades);
for(let i=0;i<45;i++){const a=i*2.4,r=34+i*7%19,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<8&&z<0)continue;cyl(.2,.4,3,0x5e4129,x,1.5,z);
 for(let j=0;j<6;j++)mesh(new T.IcosahedronGeometry(1.1+Math.random()*.7,1),[0x2f6b2c,0x3f7f33,0x285a27][j%3],x+Math.random()*2-1,3.4+Math.random()*1.8,z+Math.random()*2-1)}
for(let i=0;i<30;i++){const a=i*1.7,r=56+i%3;mesh(new T.DodecahedronGeometry(.6+i%4*.35),0x7d7a72,Math.cos(a)*r,0,Math.sin(a)*r)}
const skyU={top:{value:new T.Color()},low:{value:new T.Color()},dir:{value:new T.Vector3(0,1,0)}};
const sky=new T.Mesh(new T.SphereGeometry(700,32,16),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,low,dir;varying vec3 v;void main(){float h=pow(max(v.y,0.),.5);float d=max(dot(v,dir),0.);gl_FragColor=vec4(mix(low,top,h)+vec3(1.,.85,.5)*(pow(d,800.)+pow(d,12.)*.25),1.);}'}));scene.add(sky);
const puff=document.createElement('canvas');puff.width=puff.height=128;const pg=puff.getContext('2d'),gr=pg.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'#ffff');gr.addColorStop(1,'#fff0');pg.fillStyle=gr;pg.fillRect(0,0,128,128);
const cloudMat=new T.SpriteMaterial({map:new T.CanvasTexture(puff),transparent:true,opacity:.7,fog:false,depthWrite:false}),clouds=new T.Group();scene.add(clouds);
for(let i=0;i<60;i++){const c=new T.Sprite(cloudMat),a=(i/5|0)*.52;c.position.set(Math.cos(a)*420+(i%5)*22,110+(i%3)*9+(i/5|0)%3*25,Math.sin(a)*420);c.scale.set(70,32,1);clouds.add(c)}
box(5,3,4,0xb5654a,-7,1.5,8);mesh(new T.ConeGeometry(4,2,4),0x5a3a35,-7,4,8).rotation.y=Math.PI/4;
// city, pylons, wires
const windows=[];
for(let i=0;i<40;i++){const x=(i%10)*11-50+i%3*2,z=-175-Math.floor(i/10)*14,h=10+i*13%28;box(8,h,8,[0x8d9bab,0xb9a999,0x6f8292][i%3],x,h/2-1,z);
 for(let y=2;y<h-3;y+=4){const w=box(6,1.6,.3,0x222233,x,y,z+4.1);w.material=new T.MeshBasicMaterial({color:0x222233});windows.push(w)}}
box(130,2,70,0x777d80,0,-2,-196);
const wireMat=new T.LineBasicMaterial({color:0x111111});
const tops=[-30,-75,-120,-165].map(z=>{cyl(.4,1.2,16,0x7d8890,0,7,z,scene,4);box(8,.5,.5,0x7d8890,0,15,z);return z});
for(let i=0;i<3;i++)for(const x of[-3.5,3.5])scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x,15,tops[i]),new T.Vector3(x,12,(tops[i]+tops[i+1])/2),new T.Vector3(x,15,tops[i+1])]),wireMat));
// devices
const KIND={bike:['Pedal bike',60,70],solar:['Solar panel',150,80],wind:['Windmill',300,150],battery:['Battery',250,100],big:['Large turbine',600,350],hydro:['FOSS-01 hydro',350,150],nuke:['MR-250 reactor',50000,600]};
let ac;function beep(f,t=.12,type='sine'){try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+t)}catch(e){}}
const buzz=ms=>navigator.vibrate&&navigator.vibrate(ms);
box(2,2.6,1.2,0x44606e,0,1.3,-24);
let S={money:0,n:0,streak:0,hour:6,store:0,wind:.7,items:[{k:'bike',x:0,z:2,l:1,d:0}]},pedal=false;
try{const v=localStorage.getItem('islandpower3d');if(v)S=JSON.parse(v)}catch(e){}
const objs=[];
function spawn(it){const g=new T.Group();g.position.set(it.x,0,it.z);scene.add(g);const o={it,g};
 if(it.k=='bike'){const ring=x=>mesh(new T.TorusGeometry(.55,.07,8,20),0x222222,x,.65,0,g);o.spin=[ring(-.8),ring(.8)];box(1.6,.1,.1,0xd8342c,0,.9,0,g);box(.1,.8,.1,0xd8342c,-.3,1,0,g);box(.5,.1,.25,0x222222,-.3,1.45,0,g);box(.1,1,.1,0xd8342c,.7,1.1,0,g);box(.1,.1,.8,0x222222,.7,1.6,0,g);box(.8,.6,.7,0x3b6ea5,-1.8,.3,0,g)}
 if(it.k=='solar'){cyl(.1,.1,1.2,0x888888,0,.6,0,g);o.panel=box(3.4,.12,2.2,0x1d3f7a,0,1.4,0,g);o.panel.rotation.x=.45;for(let i=-1;i<2;i++)box(.05,.14,2.2,0xbfd4ee,i*.85,0,0,o.panel)}
 if(it.k!='bike'){const h=it.k=='hydro'?-.6:.2;scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(it.x,h,it.z),new T.Vector3(it.x/2,.08,(it.z-24)/2),new T.Vector3(0,1,-24)]),wireMat))}
 if(it.k=='hydro'){g.position.y=-.7;box(3,.5,2,0xd8a32c,0,0,0,g);o.rotor=cyl(.7,.7,2.2,0x445560,0,0,1.4,g,8);o.rotor.rotation.z=Math.PI/2}
 if(it.k=='nuke'){box(5,1.5,5,0xaab4b8,0,.75,0,g);mesh(new T.SphereGeometry(2,20,12,0,7,0,1.6),0xeef2f4,0,1.5,0,g);box(.6,.3,.2,0x4be0ff,0,1,2.55,g)}
 if(it.k=='big')g.scale.setScalar(1.6);
 if(it.k=='wind'||it.k=='big'){cyl(.2,.5,10,0xf2f5f7,0,5,0,g);o.rotor=new T.Group();o.rotor.position.set(0,10,.5);g.add(o.rotor);for(let i=0;i<3;i++){const b=new T.Group();b.rotation.z=i*2.094;o.rotor.add(b);box(.4,4.5,.1,0xffffff,0,2.3,0,b)}}
 if(it.k=='battery'){box(2.4,1.8,1.4,0xdfe5e8,0,.9,0,g);o.led=box(1.8,.3,.1,0x2fd08a,0,1.3,.73,g)}
 objs.push(o)}
S.items.forEach(spawn);
const out=it=>KIND[it.k][2]*(1+.6*(it.l-1));
const target=()=>100*2**S.n,price=k=>Math.round(KIND[k][1]*1.25**S.items.filter(i=>i.k==k).length);
let note='Walk to the red bike and hold Pedal. Upgrade it to reach 100 kW.',gen=0,near=null;
// build menu
for(const k of['solar','wind','big','hydro','battery','nuke','bike']){const b=document.createElement('button');b.id='m'+k;$('menu').append(b);b.onclick=()=>{
 const c=price(k),x=cam.position.x-Math.sin(yaw)*7,z=cam.position.z-Math.cos(yaw)*7;
 if(S.money<c)note='Not enough money.';else if((k=='hydro'?Math.hypot(x,z)<61||Math.hypot(x,z)>70:Math.hypot(x,z)>52)||S.items.some(i=>Math.hypot(i.x-x,i.z-z)<4))note=k=='hydro'?'Hydro goes in water. Stand at the shore and face the sea.':'No room there. Face an open patch of grass.';
 else{S.money-=c;beep(880,.3);buzz(30);const it={k,x,z,l:1,d:0};S.items.push(it);spawn(it);note=KIND[k][0]+' built.'}$('menu').style.display='none'}}
$('build').onclick=()=>{const m=$('menu');m.style.display=m.style.display=='grid'?'none':'grid'};
$('act').onpointerdown=e=>{if(!near)return;if(near.it.k=='bike'){pedal=true;e.target.setPointerCapture(e.pointerId)}else{near.it.d=0;beep(220,.2,'square');buzz(40);note=near.it.k=='solar'?'Panel washed.':'Turbine repaired.'}};
$('act').onpointerup=$('act').onpointercancel=()=>pedal=false;
$('up').onclick=()=>{if(!near)return;const it=near.it,c=KIND[it.k][1]*it.l;if(it.l>=5)note='Already at top level.';else if(S.money<c)note='Upgrade needs $'+c;else{S.money-=c;it.l++;note=KIND[it.k][0]+' is now level '+it.l}};
// controls
let yaw=0,pitch=0,move=null,look=null;const keys={},cv=ren.domElement;cam.position.set(0,2.2,10);
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};if(e.clientX<innerWidth/2)move=p;else look=p};
cv.onpointermove=e=>{if(move&&e.pointerId==move.id){move.dx=e.clientX-move.x;move.dy=e.clientY-move.y}if(look&&e.pointerId==look.id){yaw-=(e.clientX-look.x)*.006;pitch=Math.max(-1,Math.min(1,pitch-(e.clientY-look.y)*.005));look.x=e.clientX;look.y=e.clientY}};
cv.onpointerup=cv.onpointercancel=e=>{if(move&&e.pointerId==move.id)move=null;if(look&&e.pointerId==look.id)look=null};
onkeydown=e=>keys[e.code]=1;onkeyup=e=>keys[e.code]=0;
// simulation
function step(dh){
 S.hour=(S.hour+dh)%24;S.wind=Math.max(.35,Math.min(1,S.wind+(Math.random()-.5)*dh*.25));
 const day=Math.max(0,Math.sin((S.hour-6)/12*Math.PI));let cap=0,rate=0;gen=0;
 for(const it of S.items){if(it.k=='bike')gen+=pedal&&near&&near.it==it?out(it):0;
  if(it.k=='solar'){it.d=Math.min(1,it.d+dh*.012);gen+=out(it)*day*(1-.7*it.d)}
  if(it.k=='wind'||it.k=='big'){it.d=Math.min(1,it.d+dh*.004);gen+=out(it)*S.wind*(1-.5*it.d)}
  if(it.k=='hydro'||it.k=='nuke')gen+=out(it);
  if(it.k=='battery'){cap+=out(it)*10;rate+=out(it)}}
 const need=target();let supply=gen;
 if(gen>=need)S.store=Math.min(cap,S.store+Math.min(gen-need,rate)*dh);
 else{const d=need-gen;if(d<=rate&&S.store>=d*dh){S.store-=d*dh;supply=need}}
 S.money+=Math.min(supply,need)*dh*.1;
 if(supply>=need-.01){S.streak+=dh;if(S.streak>=24){S.money+=need*3;S.n++;S.streak=0;beep(1320,.8);buzz(200);note='Contract done! Bonus $'+need*3+'. The city now wants '+target()+' kW.'}}
 else{if(S.streak>1)beep(140,.5,'sawtooth');if(S.streak>1)note='Power cut! The 24 hour count restarts.';S.streak=0}
 return supply}
let last=0,saveT=0,hum=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;
 let f=(keys.KeyW|0)-(keys.KeyS|0),s=(keys.KeyD|0)-(keys.KeyA|0);if(move){s=Math.max(-1,Math.min(1,move.dx/50));f=Math.max(-1,Math.min(1,-move.dy/50))}
 const p=cam.position;p.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*9*dt;p.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*9*dt;
 const r=Math.hypot(p.x,p.z);if(r>56){p.x*=56/r;p.z*=56/r}cam.rotation.set(pitch,yaw,0,'YXZ');
 near=null;let best=4.5;for(const o of objs){const d=Math.hypot(o.it.x-p.x,o.it.z-p.z)-(o.it.k=='hydro'?5:0);if(d<best){best=d;near=o}}
 if(!near||near.it.k!='bike')pedal=false;
 const supply=step(dt*.5);if(pedal&&(hum+=dt)>.2){hum=0;beep(90,.18,'triangle')}
 ripple.offset.x+=dt*.03;ripple.offset.y+=dt*.018;clouds.rotation.y+=dt*.004;sky.position.copy(p);
 const a=(S.hour-6)/24*Math.PI*2,l=Math.max(0,Math.min(1,Math.sin(a)*2+.3));
 scene.background.setRGB(.04+.5*l,.07+.71*l,.18+.73*l);scene.fog.color.copy(scene.background);hemi.intensity=.25+.5*l;sun.intensity=l;sun.position.set(Math.cos(a)*70,Math.abs(Math.sin(a))*75+12,30);
 skyU.top.value.setRGB(.02+.18*l,.04+.42*l,.12+.7*l);skyU.low.value.copy(scene.background);skyU.dir.value.set(Math.cos(a),Math.sin(a),-.35).normalize();cloudMat.color.setScalar(.2+.8*l);
 const lit=Math.min(1,supply/target())*windows.length;windows.forEach((w,i)=>w.material.color.setHex((i*37)%windows.length<lit?0xffd873:0x222233));
 for(const o of objs){if(o.rotor){if(o.it.k=='hydro')o.rotor.rotation.x+=dt*3;else o.rotor.rotation.z+=dt*S.wind*4}if(o.panel)o.panel.material.color.setHex(0x1d3f7a).lerp(new T.Color(0x9a8a6a),o.it.d);if(o.spin&&pedal&&o==near)o.spin.forEach(w=>w.rotation.z-=dt*9);if(o.led)o.led.scale.x=Math.max(.05,S.store/(S.items.filter(i=>i.k=='battery').reduce((t,i)=>t+out(i)*10,0)||1))}
 const act=$('act'),up=$('up'),k=near&&near.it.k;const worn=k=='wind'||k=='big';act.hidden=k!='bike'&&k!='solar'&&!worn;up.hidden=!near;
 if(near){act.textContent=k=='bike'?'Hold to pedal':worn?'Repair ('+Math.round(near.it.d*100)+'% worn)':'Wash ('+Math.round(near.it.d*100)+'% dusty)';up.textContent=near.it.l<5?'Upgrade $'+KIND[k][1]*near.it.l:'Top level'}
 for(const k in KIND)$('m'+k).textContent=KIND[k][0]+' $'+price(k);
 $('hud').textContent=`$${Math.floor(S.money)}  |  ${String(S.hour|0).padStart(2,'0')}:00  |  Battery ${Math.round(S.store)} kWh
Contract ${S.n+1}: ${target()} kW, supplying ${Math.round(supply)} kW
Uninterrupted: ${S.streak.toFixed(1)} / 24 hours
${note}`;
 ren.render(scene,cam);
 if((saveT+=dt)>3){saveT=0;try{localStorage.setItem('islandpower3d',JSON.stringify(S))}catch(e){}}}
requestAnimationFrame(loop);
