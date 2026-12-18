// Observatory: animated 3D views of the five phenomena, plus a probe flight with its own ending for each.
window.Observatory=(()=>{
  const T=window.THREE;if(!T)return null;
  let renderer,scene,cam,canvas,raf=0,running=false,last=0,clock=0,kind=null,parts={},probe=null,camAng=0,onPulse=null;
  const R=Math.random;

  function glowTex(inner,outer){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,inner);g.addColorStop(.2,outer);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)}
  function sprite(tex,size,op=1){const s=new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:op}));s.scale.set(size,size,1);return s}
  function cloudTex(col){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
    for(let i=0;i<40;i++){const px=128+(R()-.5)*120,py=128+(R()-.5)*120,r=30+R()*70,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.12;x.fillStyle=g;x.fillRect(0,0,256,256)}
    return new T.CanvasTexture(c)}
  function stars(n=1600,r=260){const p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*Math.PI*2,b=Math.acos(2*R()-1),d=r*(.7+R()*.3);p.set([d*Math.sin(b)*Math.cos(a),d*Math.cos(b),d*Math.sin(b)*Math.sin(a)],i*3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));return new T.Points(g,new T.PointsMaterial({color:0xdfe6ff,size:1.1,sizeAttenuation:false}))}
  function init(){
    canvas=document.createElement('canvas');canvas.className='obs-canvas';
    renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x03040f);
    cam=new T.PerspectiveCamera(50,1,.1,800);
  }
  function rockGeo(){const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,map=new Map();
    for(let i=0;i<p.count;i++){const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;let f=map.get(k);if(f===undefined){f=.8+R()*.35;map.set(k,f)}p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.8,p.getZ(i)*f)}
    g.computeVertexNormals();return g}

  /* ---------- scenes ---------- */
  const build={
    pulsar(){
      scene.add(new T.AmbientLight(0x404a70,.6));
      const core=new T.Mesh(new T.SphereGeometry(1.2,32,24),new T.MeshBasicMaterial({color:0xe8f6ff}));scene.add(core);
      scene.add(sprite(glowTex('#ffffff','#7fc8ff'),16));
      const axis=new T.Group();axis.rotation.z=.45;scene.add(axis);
      const spin=new T.Group();axis.add(spin);
      const bm=new T.MeshBasicMaterial({color:0x9fdcff,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
      for(const s of [1,-1]){const c=new T.Mesh(new T.ConeGeometry(4.5,60,32,1,true),bm);c.position.y=s*30;c.rotation.z=s>0?Math.PI:0;const tilt=new T.Group();tilt.rotation.x=.55;tilt.add(c);spin.add(tilt)}
      const fm=new T.LineBasicMaterial({color:0x5b7fff,transparent:true,opacity:.35});
      for(let i=0;i<10;i++){const pts=[];for(let t=0;t<=64;t++){const a=t/64*Math.PI*2;const r=6*Math.sin(a)**2;pts.push(new T.Vector3(r*Math.sin(a)*0+r*Math.cos(i/10*Math.PI*2)*Math.abs(Math.sin(a)),r*Math.cos(a)*1.4,r*Math.sin(i/10*Math.PI*2)*Math.abs(Math.sin(a))))}
        axis.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),fm))}
      parts={spin,axis};cam.position.set(0,4,34);
    },
    blackhole(){
      const hole=new T.Mesh(new T.SphereGeometry(3,48,32),new T.MeshBasicMaterial({color:0x000000}));scene.add(hole);
      const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createRadialGradient(256,256,90,256,256,256);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,214,150,1)');g.addColorStop(.45,'rgba(255,120,40,.8)');g.addColorStop(1,'rgba(120,20,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512);
      for(let i=0;i<220;i++){x.strokeStyle=`rgba(40,10,0,${R()*.35})`;x.lineWidth=1+R()*3;x.beginPath();x.arc(256,256,100+R()*150,R()*6,R()*6+.8);x.stroke()}
      const tex=new T.CanvasTexture(c);
      const dm=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
      const disc=new T.Mesh(new T.RingGeometry(3.4,14,128,1),dm);
      const uv=disc.geometry.attributes.uv,pos=disc.geometry.attributes.position;for(let i=0;i<uv.count;i++){uv.setXY(i,pos.getX(i)/28+.5,pos.getY(i)/28+.5)}
      disc.rotation.x=-Math.PI/2.25;scene.add(disc);
      const halo=new T.Mesh(new T.RingGeometry(3.02,3.4,128,1),new T.MeshBasicMaterial({color:0xffc88a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.75}));
      const huv=halo.geometry.attributes.uv,hp=halo.geometry.attributes.position;for(let i=0;i<huv.count;i++)huv.setXY(i,hp.getX(i)/28+.5,hp.getY(i)/28+.5);
      scene.add(halo);scene.add(sprite(glowTex('rgba(255,190,120,.6)','rgba(255,110,40,.25)'),40,.6));
      parts={disc,halo,hole};cam.position.set(0,6,34);
    },
    nebula(){
      const cols=['rgba(255,122,184,1)','rgba(122,140,255,1)','rgba(79,224,192,1)','rgba(255,190,120,1)'];
      const clouds=new T.Group();scene.add(clouds);
      for(let i=0;i<26;i++){const s=sprite(cloudTex(cols[i%4]),22+R()*34,.26);s.position.set((R()-.5)*70,(R()-.5)*36,(R()-.5)*50);s.material.rotation=R()*6;clouds.add(s)}
      const young=new T.Group();scene.add(young);
      for(let i=0;i<14;i++){const s=sprite(glowTex('#ffffff','#bfe6ff'),1.5+R()*2.5);s.position.set((R()-.5)*40,(R()-.5)*22,(R()-.5)*30);young.add(s)}
      parts={clouds,young,newStar:null};cam.position.set(0,0,58);
    },
    binary(){
      scene.add(new T.AmbientLight(0x404a70,.5));
      const pivot=new T.Group();scene.add(pivot);
      const a=new T.Mesh(new T.SphereGeometry(2.4,32,24),new T.MeshBasicMaterial({color:0xffd27a}));a.position.x=-6;pivot.add(a);
      const ag=sprite(glowTex('#fff6d8','#ffb84a'),16);a.add(ag);
      const b=new T.Mesh(new T.SphereGeometry(1.7,32,24),new T.MeshBasicMaterial({color:0x9fd6ff}));b.position.x=6;pivot.add(b);
      const bg=sprite(glowTex('#ffffff','#6fb8ff'),12);b.add(bg);
      const N=700,pp=new Float32Array(N*3),ph=new Float32Array(N);for(let i=0;i<N;i++)ph[i]=R();
      const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pp,3));
      const stream=new T.Points(sg,new T.PointsMaterial({color:0xffb070,size:.35,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));pivot.add(stream);
      parts={pivot,a,b,stream,ph};cam.position.set(0,8,36);
    },
    comet(){
      scene.add(new T.AmbientLight(0x8890a8,.4));const sun=new T.DirectionalLight(0xffffff,1.8);sun.position.set(-20,4,6);scene.add(sun);
      const core=new T.Mesh(rockGeo(),new T.MeshStandardMaterial({color:0x98a4b2,roughness:.95,flatShading:true}));core.scale.setScalar(2);scene.add(core);
      scene.add(sprite(glowTex('rgba(220,245,255,.9)','rgba(140,210,255,.35)'),14,.8));
      const N=1800,p=new Float32Array(N*3),life=new Float32Array(N);for(let i=0;i<N;i++){life[i]=R();}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
      const tail=new T.Points(g,new T.PointsMaterial({color:0xbff3ff,size:.5,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}));scene.add(tail);
      parts={core,tail,life,spray:null};cam.position.set(-8,5,26);
    }
  };
  const step={
    pulsar(dt){parts.spin.rotation.y+=dt*6;const ph=(parts.spin.rotation.y%(Math.PI))/Math.PI;if(onPulse&&ph<.08&&!parts.f){parts.f=1;onPulse()}if(ph>=.08)parts.f=0},
    blackhole(dt){parts.disc.rotation.z+=dt*.35;parts.halo.lookAt(cam.position)},
    nebula(dt){parts.clouds.rotation.y+=dt*.02;parts.clouds.children.forEach((s,i)=>s.material.rotation+=dt*.01*(i%2?1:-1));if(parts.newStar){const s=parts.newStar;s.userData.t+=dt;const k=Math.min(1,s.userData.t/1.5);s.scale.setScalar(2+k*16+Math.sin(clock*3)*.5)}},
    binary(dt){parts.pivot.rotation.y+=dt*.5;const a=parts.a.position,b=parts.b.position,p=parts.stream.geometry.attributes.position;
      for(let i=0;i<parts.ph.length;i++){let t=(parts.ph[i]+=dt*.25);if(t>1)t=parts.ph[i]=0;const sw=Math.sin(t*Math.PI)*2.2;
        p.setXYZ(i,a.x+(b.x-a.x)*t+Math.cos(t*9+i)*.25,Math.sin(t*Math.PI*2)*.6+Math.sin(i)*.15,sw+Math.sin(t*9+i)*.25)}p.needsUpdate=true},
    comet(dt){parts.core.rotation.y+=dt*.15;parts.core.rotation.x+=dt*.05;const p=parts.tail.geometry.attributes.position,L=parts.life;
      for(let i=0;i<L.length;i++){L[i]+=dt*.18;if(L[i]>1)L[i]=0;const t=L[i],spread=.5+t*7,a=i*2.399;p.setXYZ(i,1.5+t*55,Math.cos(a)*spread*((i%7)/7)+t*3,Math.sin(a)*spread*((i%5)/5))}
      p.needsUpdate=true;if(parts.spray){parts.spray.userData.t+=dt;parts.spray.material.opacity=Math.max(0,.9-parts.spray.userData.t*.2);parts.spray.rotation.y+=dt*2}}
  };

  /* ---------- probe ---------- */
  function makeProbe(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xd8dde8,metalness:.6,roughness:.35,emissive:0x222833});
    const body=new T.Mesh(new T.CylinderGeometry(.25,.25,.9,12),m);body.rotation.x=Math.PI/2;g.add(body);
    const pm=new T.MeshStandardMaterial({color:0x2a4fb0,emissive:0x0c1a44,metalness:.3,roughness:.4});
    for(const s of [-1,1]){const pn=new T.Mesh(new T.BoxGeometry(1.4,.04,.5),pm);pn.position.x=s*.9;g.add(pn)}
    const l=new T.Mesh(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:0xff5a3c}));l.position.set(0,.3,.3);l.name='blink';g.add(l);
    const eng=sprite(glowTex('#ffffff','#5cc8ff'),1.4);eng.position.z=.6;g.add(eng);
    if(!scene.getObjectByName('pl')){const li=new T.PointLight(0xffffff,1.2,40);li.name='pl';li.position.set(0,6,30);scene.add(li)}
    return g}
  const PATHS={
    pulsar:t=>{const a=t*Math.PI*1.2;return new T.Vector3(Math.sin(a)*14*(1-t*.4),2-t,30-t*22)},
    blackhole:t=>{const r=24*(1-t)+3.2,a=t*Math.PI*6;return new T.Vector3(Math.cos(a)*r,Math.sin(t*Math.PI)*1.5-t*.5,Math.sin(a)*r)},
    nebula:t=>new T.Vector3(Math.sin(t*3)*6,Math.cos(t*2)*3,50-t*62),
    binary:t=>{const a=t*Math.PI*4;return new T.Vector3(Math.sin(a)*12,Math.sin(a*2)*1.2,Math.sin(a*2)*5+ (t<.1?(1-t*10)*20:0))},
    comet:t=>new T.Vector3(-8+t*8.2,5-t*3.7,24-t*22.3)
  };
  function frame(t){
    if(!running)return;const raw=(t-(last||t))/1000,dt=Math.min(.05,raw);last=t;clock+=dt;
    step[kind]&&step[kind](dt);
    if(probe){probe.t+=Math.min(.5,raw)/probe.dur;const k=Math.min(1,probe.t),p=PATHS[kind](k),q=PATHS[kind](Math.min(1,k+.01));
      probe.o.position.copy(p);probe.o.lookAt(q);probe.o.rotateY(Math.PI);const bl=probe.o.getObjectByName('blink');if(bl)bl.visible=(t%800)<300;
      if(kind==='blackhole'){const s=1+Math.pow(k,4)*3;probe.o.scale.set(1/s,1/s,s);probe.o.children[0].material.color.setRGB(1,1-k*.7,1-k*.8)}
      probe.tick&&probe.tick(k);
      if(k>=1){const done=probe.done;if(kind==='blackhole'||kind==='nebula'){scene.remove(probe.o)}probe=null;finish();done&&done()}}
    if(kind!=='comet'){camAng+=dt*.04;const r=cam.position.length();cam.position.x=Math.sin(camAng)*r*.35;cam.lookAt(0,0,0)}else cam.lookAt(0,0,0);
    renderer.render(scene,cam);raf=requestAnimationFrame(frame);
  }
  function finish(){
    if(kind==='nebula'){const s=sprite(glowTex('#ffffff','#ffe8a8'),2);s.position.set(0,0,-10);s.userData.t=0;scene.add(s);parts.newStar=s}
    if(kind==='comet'){const g=new T.BufferGeometry(),N=300,p=new Float32Array(N*3);for(let i=0;i<N;i++){const a=R()*6.3,h=R()*4;p.set([Math.cos(a)*h*.6+.2,1.4+h,Math.sin(a)*h*.6+1.6],i*3)}g.setAttribute('position',new T.BufferAttribute(p,3));
      const sp=new T.Points(g,new T.PointsMaterial({color:0xeaffff,size:.2,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));sp.userData.t=0;scene.add(sp);parts.spray=sp}
  }
  function size(){if(!canvas||!canvas.parentElement)return;const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  return {
    open(host,k,pulse){
      if(!canvas)init();host.appendChild(canvas);
      if(scene)scene.traverse(o=>{o.geometry?.dispose?.();o.material?.map?.dispose?.();o.material?.dispose?.()});
      scene=new T.Scene();scene.add(stars());kind=k;parts={};probe=null;camAng=0;onPulse=pulse||null;build[k]&&build[k]();size();
      if(!running){running=true;last=0;raf=requestAnimationFrame(frame)}
    },
    launch(dur,tick,done){if(probe||!scene)return false;const o=makeProbe();scene.add(o);probe={o,t:0,dur,tick,done};if(parts.spray){scene.remove(parts.spray);parts.spray=null}return true},
    flying(){return !!probe},
    close(){running=false;cancelAnimationFrame(raf);probe=null},
    resize:size
  };
})();
