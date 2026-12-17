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
    scene=new T.Scene();scene.fog=new T.Fog(0x05071a,110,210);
    cam=new T.PerspectiveCamera(70,1,.1,400);
    scene.add(new T.AmbientLight(0x8890a8,.35));
    const sun=new T.DirectionalLight(0xfff4e6,1.9);sun.position.set(5,6,6);scene.add(sun);
    const rim=new T.DirectionalLight(0x7fa8ff,.7);rim.position.set(-6,-2,-8);scene.add(rim);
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
  /* ---------- asteroids: solid, grey, cratered ---------- */
  function hash(x,y,z,k){let h=(x*374761393+y*668265263+z*1440662683+k*1274126177)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
  function vn(x,y,z,k){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf),l=(a,b,t)=>a+(b-a)*t,c=(a,b,d)=>hash(xi+a,yi+b,zi+d,k);
    return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w)}
  function fbm(x,y,z,k,o){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*vn(x*f,y*f,z*f,k+i*7);n+=a;a*=.5;f*=2.1}return t/n}
  function rockGeo(seed){
    /* weld the icosphere so neighbouring faces share vertices: the surface stays closed when displaced */
    const src=new T.IcosahedronGeometry(1,4),sp=src.attributes.position,map=new Map(),pos=[],idx=[];
    for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),key=`${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
      let j=map.get(key);if(j===undefined){j=pos.length/3;map.set(key,j);pos.push(x,y,z)}idx.push(j)}
    src.dispose();
    const rnd=(()=>{let s=seed*9301+49297;return()=>(s=(s*16807)%2147483647)/2147483647})();
    const craters=Array.from({length:6+Math.floor(rnd()*6)},()=>{const a=rnd()*Math.PI*2,b=Math.acos(2*rnd()-1);return{c:[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],r:.16+rnd()*.3,d:.09+rnd()*.12}});
    const stretch=[1,.72+rnd()*.25,.8+rnd()*.25],col=[],n=pos.length/3;
    for(let i=0;i<n;i++){
      const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
      let r=1+(fbm(x*1.3+seed,y*1.3,z*1.3,seed,3)-.5)*.7+(fbm(x*3.5,y*3.5,z*3.5,seed+3,4)-.5)*.26;
      let shade=0;
      for(const k of craters){const dot=x*k.c[0]+y*k.c[1]+z*k.c[2],ang=Math.acos(Math.max(-1,Math.min(1,dot)))/k.r;
        if(ang<1){r-=k.d*(1-ang*ang);shade-=.1*(1-ang)}else if(ang<1.35){r+=k.d*.35*(1-(ang-1)/.35)}}
      pos[i*3]=x*r*stretch[0];pos[i*3+1]=y*r*stretch[1];pos[i*3+2]=z*r*stretch[2];
      const g=.3+(fbm(x*6,y*6,z*6,seed+11,3)-.5)*.3+shade+(rnd()-.5)*.03;col.push(g,g*.98,g*.95);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
    return geo;
  }
  let ROCKS=null,rockMat=null;
  function rock(){
    if(!ROCKS){ROCKS=[1,2,3,4,5,6].map(rockGeo);rockMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0})}
    const m=new T.Mesh(ROCKS[Math.floor(R()*ROCKS.length)],rockMat);
    const s=1+R()*2.6;m.scale.setScalar(s);m.rotation.set(R()*6,R()*6,R()*6);
    return {o:m,spin:new T.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(.9),speed:34+R()*22,kind:'rock',shared:true};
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
    /* keep every object clear of the ship's path: it passes beside, above or below, never through */
    const size=kind==='rock'?it.o.scale.x*1.6:kind==='wreck'?it.o.scale.x*4:6;
    if(kind==='ship'){
      /* ships cross well above or below the flight path */
      const up=R()<.5?1:-1;it.o.position.set(side*40,up*(9+R()*6),-110);it.o.rotation.y=side*-1.1;it.drift.y=0;
    }else{
      const close=kind==='rock'&&R()<.3,minR=size+(close?2.5:6),a=R()*Math.PI*2,r=minR+R()*(close?2:16);
      it.o.position.set(Math.cos(a)*r,Math.sin(a)*r*.8,-190);
      if(Math.hypot(it.o.position.x,it.o.position.y)<minR){it.o.position.y=Math.sign(it.o.position.y||1)*minR}
    }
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
    for(const k in spawnT){spawnT[k]-=dt;if(spawnT[k]<=0){spawn(k);spawnT[k]=k==='rock'?2.2+R()*3.5:k==='wreck'?18+R()*20:22+R()*25}}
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
      if(o.position.z>12){scene.remove(o);if(!it.shared)o.traverse(c=>{c.geometry?.dispose?.();c.material?.dispose?.()});objects.splice(i,1)}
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
