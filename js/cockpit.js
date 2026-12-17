// Cockpit view for manual flight: stars streaming past, meteors, satellite wrecks and passing ships.
// Pure visuals: nothing here changes the trip. Touching the left or right edge banks the view a little.
window.Cockpit=(()=>{
  const T=window.THREE;if(!T)return null;
  let renderer,scene,cam,canvas,raf=0,running=false,last=0,stars,starPos,objects=[],spawnT={rock:2,wreck:14,ship:9},goal,goalMat;
  let bank=0,bankTarget=0,shake=0,onEvent=()=>{},progress=0;
  const N=700,R=()=>Math.random();

  function init(host){
    canvas=document.createElement('canvas');canvas.className='cockpit-canvas';
    renderer=new T.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x05071a);
    scene=new T.Scene();scene.fog=new T.Fog(0x05071a,60,190);
    cam=new T.PerspectiveCamera(70,1,.1,400);
    scene.add(new T.AmbientLight(0x6070a0,.8));
    const sun=new T.DirectionalLight(0xfff2dd,1.4);sun.position.set(4,6,8);scene.add(sun);
    /* star streaks */
    starPos=new Float32Array(N*6);
    for(let i=0;i<N;i++)resetStar(i,-R()*200);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(starPos,3));
    stars=new T.LineSegments(g,new T.LineBasicMaterial({color:0xdfe8ff,transparent:true,opacity:.9}));
    scene.add(stars);
    /* destination star straight ahead */
    goalMat=new T.SpriteMaterial({map:glowTex('#bfe6ff'),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
    goal=new T.Sprite(goalMat);goal.position.set(0,0,-300);scene.add(goal);
    host.appendChild(canvas);
  }
  function glowTex(c){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,c);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new T.CanvasTexture(cv)}
  function resetStar(i,z){
    const a=R()*Math.PI*2,r=3+R()*60,x=Math.cos(a)*r,y=Math.sin(a)*r*.75,zz=z===undefined?-200-R()*20:z;
    starPos.set([x,y,zz,x,y,zz-1],i*6);
  }
  /* ---------- objects ---------- */
  function rock(){
    const geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const k=.7+R()*.55;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}
    geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:new T.Color().setHSL(.07+R()*.05,.25,.28+R()*.15),roughness:1,flatShading:true}));
    const s=.6+R()*2.4;m.scale.set(s,s*(.7+R()*.5),s);
    return {o:m,spin:new T.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(2),speed:38+R()*30,kind:'rock'};
  }
  function wreck(){
    const g=new T.Group(),metal=new T.MeshStandardMaterial({color:0x9aa3b5,metalness:.7,roughness:.45}),panel=new T.MeshStandardMaterial({color:0x1d3f8f,metalness:.4,roughness:.3,emissive:0x0a1430});
    const body=new T.Mesh(new T.CylinderGeometry(.9,.9,2.6,10),metal);body.rotation.z=Math.PI/2;g.add(body);
    const dish=new T.Mesh(new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/3),metal);dish.position.set(1.6,0,0);dish.rotation.z=-Math.PI/2;g.add(dish);
    for(const s of [-1,1]){const pn=new T.Mesh(new T.BoxGeometry(.08,1.4,3.4),panel);pn.position.set(0,s*1.9,s*.3);pn.rotation.x=s*.5+R()*.6;g.add(pn)}
    const strut=new T.Mesh(new T.BoxGeometry(.12,1.6,.12),metal);strut.position.set(-.6,1.1,.2);strut.rotation.z=.8;g.add(strut);
    const blink=new T.Mesh(new T.SphereGeometry(.12,8,6),new T.MeshBasicMaterial({color:0xff5a3c}));blink.position.set(-1.3,.5,0);blink.name='blink';g.add(blink);
    g.scale.setScalar(1.4+R());
    return {o:g,spin:new T.Vector3(R()*.4,R()*.6,R()*.3),speed:26+R()*10,kind:'wreck'};
  }
  function ship(){
    const g=new T.Group(),hullC=[0xd8dde8,0xe8b04a,0x7ad0c0,0xc77ad8][Math.floor(R()*4)];
    const hull=new T.MeshStandardMaterial({color:hullC,metalness:.5,roughness:.35}),dark=new T.MeshStandardMaterial({color:0x2a3048,metalness:.6,roughness:.4});
    const nose=new T.Mesh(new T.ConeGeometry(.9,3.2,8),hull);nose.rotation.x=-Math.PI/2;nose.position.z=-2.6;g.add(nose);
    const mid=new T.Mesh(new T.CylinderGeometry(.9,1.1,3,8),hull);mid.rotation.x=Math.PI/2;g.add(mid);
    for(const s of [-1,1]){const w=new T.Mesh(new T.BoxGeometry(3.2,.14,1.6),dark);w.position.set(s*1.9,0,.6);w.rotation.z=s*-.12;g.add(w);
      const pod=new T.Mesh(new T.CylinderGeometry(.35,.4,1.8,8),hull);pod.rotation.x=Math.PI/2;pod.position.set(s*3.2,-.1,.8);g.add(pod);
      const fl=new T.Sprite(new T.SpriteMaterial({map:glowTex('#6fd8ff'),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));fl.position.set(s*3.2,-.1,1.9);fl.scale.setScalar(1.6);g.add(fl)}
    const eng=new T.Sprite(new T.SpriteMaterial({map:glowTex('#ff9a4a'),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));eng.position.z=1.8;eng.scale.setScalar(2.6);g.add(eng);
    const win=new T.Mesh(new T.SphereGeometry(.45,12,8),new T.MeshBasicMaterial({color:0x9fe6ff}));win.position.set(0,.55,-1.5);win.scale.set(1,.6,1.4);g.add(win);
    g.scale.setScalar(1.2+R()*.8);
    const side=R()<.5?-1:1;
    return {o:g,speed:14+R()*8,kind:'ship',drift:new T.Vector3(-side*(9+R()*6),(R()-.5)*3,0),side};
  }
  function spawn(kind){
    const it=kind==='rock'?rock():kind==='wreck'?wreck():ship();
    const side=it.side||(R()<.5?-1:1);
    if(kind==='ship'){it.o.position.set(side*40,(R()-.3)*8,-110);it.o.rotation.y=side*-1.1}
    else it.o.position.set((R()-.5)*30+(R()<.35?(R()-.5)*4:0),(R()-.5)*18,-190);
    if(kind==='rock'&&R()<.25)it.o.position.set((R()-.5)*5,(R()-.5)*4,-190); // a close one now and then
    it.passed=false;scene.add(it.o);objects.push(it);
  }
  /* ---------- loop ---------- */
  function frame(t){
    if(!running)return;
    const dt=Math.min(.05,(t-(last||t))/1000);last=t;
    const sp=120;
    for(let i=0;i<N;i++){
      const b=i*6;let z=starPos[b+2]+sp*dt;
      if(z>2){resetStar(i);continue}
      const len=1+sp*.045;starPos[b+2]=z;starPos[b+5]=z-len;
    }
    stars.geometry.attributes.position.needsUpdate=true;
    for(const k in spawnT){spawnT[k]-=dt;if(spawnT[k]<=0){spawn(k);spawnT[k]=k==='rock'?1.6+R()*3:k==='wreck'?18+R()*20:22+R()*25}}
    for(let i=objects.length-1;i>=0;i--){
      const it=objects[i],o=it.o;
      o.position.z+=it.speed*dt;
      if(it.spin){o.rotation.x+=it.spin.x*dt;o.rotation.y+=it.spin.y*dt;o.rotation.z+=it.spin.z*dt}
      if(it.drift)o.position.addScaledVector(it.drift,dt);
      const bl=o.getObjectByName&&o.getObjectByName('blink');if(bl)bl.visible=(t%1000)<400;
      if(!it.passed&&o.position.z>-14){
        it.passed=true;const close=Math.hypot(o.position.x,o.position.y)<6;
        onEvent(it.kind,close);if(close&&it.kind==='rock')shake=.5;
      }
      if(o.position.z>12){scene.remove(o);o.traverse(c=>{c.geometry?.dispose?.();c.material?.dispose?.()});objects.splice(i,1)}
    }
    /* destination grows as the trip ends */
    const g=8+Math.pow(progress,6)*220;goal.scale.set(g,g,1);goalMat.opacity=.5+progress*.5;
    bank+=(bankTarget-bank)*Math.min(1,dt*3);
    shake=Math.max(0,shake-dt);
    cam.position.set(bank*-1.2+(R()-.5)*shake*.4,(R()-.5)*shake*.4+Math.sin(t/1400)*.15,0);
    cam.rotation.z=bank*.25;
    renderer.render(scene,cam);
    raf=requestAnimationFrame(frame);
  }
  function size(){if(!canvas)return;const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  return {
    start(host,cb){if(!canvas)init(host);else if(canvas.parentElement!==host)host.appendChild(canvas);onEvent=cb||onEvent;size();if(!running){running=true;last=0;raf=requestAnimationFrame(frame)}},
    stop(){running=false;cancelAnimationFrame(raf)},
    setProgress(p){progress=p},
    steer(v){bankTarget=v},
    resize:size
  };
})();
