// Rotating 3D planet for the encyclopedia: procedural textures, clouds, atmosphere glow, rings.
window.Planet3D=(()=>{
  const T=window.THREE;if(!T)return null;
  let renderer,scene,cam,group,raf=0,running=false,canvas,curId=null;
  const cache={};

  /* ---------- noise ---------- */
  function hash(x,y,z,s){let h=(x*374761393+y*668265263+z*2147483647+s*1274126177)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
  function vnoise(x,y,z,s){
    const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi;
    const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
    const l=(a,b,t)=>a+(b-a)*t;
    const c=(dx,dy,dz)=>hash(xi+dx,yi+dy,zi+dz,s);
    return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w);
  }
  function fbm(x,y,z,s,oct=5){let a=.5,f=1,t=0,n=0;for(let i=0;i<oct;i++){t+=a*vnoise(x*f,y*f,z*f,s+i*17);n+=a;a*=.5;f*=2.05}return t/n}
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ---------- looks per world type ---------- */
  const L={
    'Earth-like':{sea:.52,ocean:'#1e4f9a',low:'#3f8a3a',high:'#7f8f4e',ice:.8,clouds:.55,atm:'#7fb8ff'},
    'Garden world':{sea:.44,ocean:'#2a5aa0',low:'#5aa83c',high:'#d47ab0',ice:.92,clouds:.45,atm:'#ffd27a'},
    'Jungle world':{sea:.45,ocean:'#1d5585',low:'#1f6e2e',high:'#4c9a3c',ice:1,clouds:.65,atm:'#9fe6a0'},
    'Ringed earth-like':{sea:.5,ocean:'#204f95',low:'#4a8a48',high:'#9a8f70',ice:.82,clouds:.45,atm:'#8fc8ff',rings:'#d9e6ff',lights:1},
    'Highland world':{sea:.38,ocean:'#2a5b8c',low:'#7a9a52',high:'#c9c2a6',ice:.8,clouds:.35,atm:'#b8d8ff'},
    'Mountain world':{sea:.4,ocean:'#24507f',low:'#5d7a45',high:'#e8e8ee',ice:.75,clouds:.35,atm:'#a8ccff',snowHigh:.68},
    'Island world':{sea:.66,ocean:'#1a9cc8',low:'#e8d79a',high:'#3f9a4a',ice:1,clouds:.45,atm:'#8ee8ff'},
    'Swamp world':{sea:.53,ocean:'#33492c',low:'#55663a',high:'#6e6a45',ice:1,clouds:.6,cloudTint:'#c9d8b0',atm:'#b5d48f'},
    'Tundra world':{sea:.4,ocean:'#2d4b66',low:'#a9b8a6',high:'#e6eef2',ice:.55,clouds:.3,atm:'#cfe4ff'},
    'Cold world':{sea:.45,ocean:'#2b4a6e',low:'#8fa08a',high:'#eef2f6',ice:.6,clouds:.4,atm:'#cfe4ff'},
    'Fungal world':{sea:.48,ocean:'#3b2a5c',low:'#8a4fa8',high:'#4fc9b0',ice:1,clouds:.5,cloudTint:'#e6c9ff',atm:'#d29bff'},
    'Desert world':{sea:.18,ocean:'#6b4a2a',low:'#d8b072',high:'#a8743c',ice:.93,clouds:.12,atm:'#ffd9a0'},
    'Ocean world':{sea:.86,ocean:'#1d5fb0',low:'#e0d8a0',high:'#5a9a50',ice:.86,clouds:.5,atm:'#8fd0ff'},
    'Storm world':{bands:['#7f93b0','#b9c6d8','#5e7290','#d6dfea'],swirl:1.6,clouds:.8,atm:'#c8dcff'},
    'Gas giant':{bands:['#c99a6b','#ead2ad','#a8673f','#f0e2c8','#8a5a3a'],swirl:.9,atm:'#ffd7a8'},
    'Ice giant':{bands:['#5fb2d8','#8fd2ea','#4a98c4','#a9e2f2'],swirl:.35,atm:'#9fe8ff'},
    'Volcanic world':{rock:['#1d1412','#3a2620'],lava:'#ff6a1a',atm:'#ff8a5c'},
    'Iron world':{rock:['#5a3a2e','#8a5a40','#6b6670'],atm:'#9fffd2'},
    'Rocky world':{rock:['#55565e','#8a8b92','#3e3f46'],atm:null},
    'Dwarf planet':{rock:['#b9c3d0','#e4ebf3','#8d98a8'],atm:null},
    'Large moon':{rock:['#6d7078','#9da0a8','#55585f'],domes:1,atm:'#cfe4ff'},
    'Ice world':{ice2:['#cfe6ff','#f2f8ff','#8fc0ea'],cracks:'#3f86c8',atm:'#bfe6ff'},
    'Tidally locked world':{locked:1,atm:'#ffcf9a'}
  };

  function paint(id,type){
    const c=L[type]||L['Earth-like'],W=512,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const ctx=cv.getContext('2d'),img=ctx.createImageData(W,H),d=img.data;
    const cl2=document.createElement('canvas');cl2.width=W;cl2.height=H;const cctx=cl2.getContext('2d'),cimg=cctx.createImageData(W,H),cd=cimg.data;
    let em=null,ed=null;if(c.lava||c.lights){em=document.createElement('canvas');em.width=W;em.height=H;ed=em.getContext('2d').createImageData(W,H)}
    let seed=0;for(const ch of id)seed=(seed*31+ch.charCodeAt(0))|0;seed=Math.abs(seed)%1000;
    const oc=c.ocean&&hex(c.ocean),lo=c.low&&hex(c.low),hi=c.high&&hex(c.high),white=[244,248,255];
    const bands=c.bands&&c.bands.map(hex),rock=c.rock&&c.rock.map(hex),ice2=c.ice2&&c.ice2.map(hex);
    for(let y=0;y<H;y++){
      const lat=(y/H-.5)*Math.PI,cy=Math.sin(lat),cr=Math.cos(lat);
      for(let x=0;x<W;x++){
        const lon=x/W*Math.PI*2,px=cr*Math.cos(lon),pz=cr*Math.sin(lon),py=cy;
        const i=(y*W+x)*4;let col;
        const n=fbm(px*2.2+5,py*2.2,pz*2.2,seed);
        if(bands){
          const w=fbm(px*1.5,py*1.5,pz*1.5,seed+3,4);
          const t=(py*4.5+w*c.swirl*2.2)*1.0;const k=((t%bands.length)+bands.length)%bands.length;
          const a=bands[Math.floor(k)],b=bands[(Math.floor(k)+1)%bands.length];col=mix(a,b,cl((k%1)*1.4-.2,0,1));
          col=mix(col,[255,255,255],cl((fbm(px*8,py*8,pz*8,seed+9,3)-.5)*.5,0,.15));
        }else if(rock){
          const m=fbm(px*4,py*4,pz*4,seed+5,4);col=mix(rock[0],rock[1],cl(n*1.6-.4,0,1));col=mix(col,rock[2]||rock[0],cl((m-.55)*3,0,.7));
          if(c.lava){const v=Math.abs(n-.5);if(v<.03){const g=1-v/.03;col=mix(col,hex(c.lava),g);ed.data[i]=255*g;ed.data[i+1]=110*g;ed.data[i+2]=30*g;ed.data[i+3]=255}else ed.data[i+3]=255}
          if(c.domes&&hash(Math.floor(x/9),Math.floor(y/9),1,seed)>.985)col=[230,240,255];
        }else if(ice2){
          col=mix(ice2[0],ice2[1],cl(n*1.5-.3,0,1));const v=Math.abs(fbm(px*3,py*3,pz*3,seed+7,4)-.5);if(v<.012)col=mix(col,hex(c.cracks),.8);col=mix(col,ice2[2],cl((.45-n)*2,0,.5));
        }else if(c.locked){
          const day=cl((px*1.6)+.5,0,1);const hot=mix([200,110,50],[120,60,30],cl(n*1.5-.3,0,1)),cold=mix([220,232,245],[160,180,205],cl(n*1.5-.3,0,1));
          col=mix(cold,hot,day);const band=1-Math.min(1,Math.abs(px)*7);if(band>0)col=mix(col,[70,130,60],band*cl(n*2-.6,0,1));
          if(ed){}
        }else{
          const lat01=Math.abs(py);
          if(n<c.sea){const dep=cl((c.sea-n)*5,0,1);col=mix(mix(oc,[255,255,255],.12),oc.map(v=>v*.55),dep)}
          else{const h=cl((n-c.sea)/(1-c.sea)*2.2,0,1);col=mix(lo,hi,h);if(c.snowHigh&&n>c.snowHigh)col=mix(col,white,.85)}
          if(lat01>c.ice-(n-.5)*.15)col=mix(col,white,.9);
          if(c.lights&&n>=c.sea&&hash(x,y,3,seed)>.93){ed.data[i]=255;ed.data[i+1]=214;ed.data[i+2]=140;ed.data[i+3]=255}else if(ed)ed.data[i+3]=255;
        }
        d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;
        if(c.clouds){const cn=fbm(px*3.2+11,py*5,pz*3.2,seed+31,5);const a=cl((cn-(1-c.clouds*.62))*3.2,0,1);const ct=c.cloudTint?hex(c.cloudTint):white;cd[i]=ct[0];cd[i+1]=ct[1];cd[i+2]=ct[2];cd[i+3]=a*235}
      }
    }
    ctx.putImageData(img,0,0);
    let emCanvas=null;if(em){em.getContext('2d').putImageData(ed,0,0);emCanvas=em}
    let cloudCanvas=null;if(c.clouds){cctx.putImageData(cimg,0,0);cloudCanvas=cl2}
    return {map:cv,em:emCanvas,clouds:cloudCanvas,cfg:c};
  }

  function glowMat(color){
    return new T.ShaderMaterial({uniforms:{c:{value:new T.Color(color)}},
      vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform vec3 c;varying vec3 vN;void main(){float i=pow(max(0.0,0.62-dot(vN,vec3(0.0,0.0,1.0))),3.2);gl_FragColor=vec4(c*i*1.1,i);}',
      side:T.BackSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  }

  function init(){
    canvas=document.createElement('canvas');canvas.className='planet3d';
    renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,100);cam.position.set(0,0,5);
    scene.add(new T.AmbientLight(0x404a70,.9));
    const sun=new T.DirectionalLight(0xffffff,1.35);sun.position.set(-3,1.6,3.2);scene.add(sun);
    return canvas;
  }
  function build(id,type){
    if(group){scene.remove(group);group.traverse(o=>{o.geometry?.dispose?.();if(o.material){o.material.map?.dispose?.();o.material.dispose?.()}})}
    const tex=cache[id]||(cache[id]=paint(id,type)),c=tex.cfg;
    group=new T.Group();group.rotation.z=.32;
    const map=new T.CanvasTexture(tex.map);
    const mat=new T.MeshPhongMaterial({map,shininess:id==='specula'?140:(c.sea>.6?30:8),specular:new T.Color(id==='specula'?0xffffff:0x223344)});
    if(id==='specula'){mat.color=new T.Color(0xe8f2ff)}
    if(tex.em){mat.emissiveMap=new T.CanvasTexture(tex.em);mat.emissive=new T.Color(0xffffff)}
    const globe=new T.Mesh(new T.SphereGeometry(1,64,48),mat);group.add(globe);
    if(tex.clouds){const cm=new T.Mesh(new T.SphereGeometry(1.018,64,48),new T.MeshPhongMaterial({map:new T.CanvasTexture(tex.clouds),transparent:true,depthWrite:false}));cm.name='clouds';group.add(cm)}
    if(c.atm){const a=new T.Mesh(new T.SphereGeometry(1.12,48,32),glowMat(c.atm));a.name='atm';scene.userData.atm=a;group.add(a)}
    const ringCol=c.rings||(type==='Gas giant'?'#e8c9a0':null);
    if(ringCol){for(const [r1,r2,o] of [[1.35,1.6,.35],[1.64,1.95,.5],[1.98,2.12,.25]]){const r=new T.Mesh(new T.RingGeometry(r1,r2,96),new T.MeshBasicMaterial({color:ringCol,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));r.rotation.x=Math.PI/2.25;group.add(r)}}
    cam.position.z=ringCol?6.6:4.9;
    scene.add(group);curId=id;
  }
  function size(){if(!canvas||!canvas.parentElement)return;const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function frame(){
    if(!running)return;
    if(group){const g=group.children[0];g.rotation.y+=.0035;const cl=group.getObjectByName('clouds');if(cl)cl.rotation.y+=.0047}
    renderer.render(scene,cam);raf=requestAnimationFrame(frame);
  }
  function swatch(type){const c=L[type]||L['Earth-like'];if(c.bands)return[c.bands[1],c.bands[0]];if(c.rock)return[c.rock[1],c.rock[0]];if(c.ice2)return[c.ice2[1],c.ice2[2]];if(c.locked)return['#e0b07a','#9aa8c0'];return c.sea>.6?[c.low,c.ocean]:[c.low,c.ocean]}
  return {
    swatch,
    mount(host,id,type){
      if(!canvas)init();
      host.appendChild(canvas);
      if(curId!==id)build(id,type);
      size();
      if(!running){running=true;raf=requestAnimationFrame(frame)}
    },
    stop(){running=false;cancelAnimationFrame(raf)},
    resize:size
  };
})();
