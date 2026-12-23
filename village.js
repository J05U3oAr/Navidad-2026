import * as T from 'three'

export function village(host, reduced) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-10,10,7,-7,.1,100)
  const renderer = new T.WebGLRenderer({antialias:false})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  host.append(renderer.domElement)
  scene.background = new T.Color(0x203462)
  scene.fog = new T.Fog(0x203462,31,46)
  scene.add(new T.HemisphereLight(0xbdd8ff,0xd5a3ce,1.4))
  const moon = new T.DirectionalLight(0xffecd9,1.6)
  moon.position.set(6,10,4)
  scene.add(moon)
  const cube = new T.BoxGeometry()
  const sphere = new T.SphereGeometry(.5,12,10)
  const cone = new T.ConeGeometry(.5,1,10)
  const materials = new Map()
  function shape(parent,geo,color,x,y,z,w,h,d,lit=false) {
    const key = color+'-'+lit
    if (!materials.has(key)) materials.set(key,lit ?
      new T.MeshBasicMaterial({color}) : new T.MeshLambertMaterial({color}))
    const m = new T.Mesh(geo,materials.get(key))
    m.position.set(x,y,z)
    m.scale.set(w,h,d)
    parent.add(m)
    return m
  }
  const white=0xe4eeff, wood=0x663525, gold=0xffcf65, red=0xb51d35
  function light(x,y,z,power) {
    const bulb = new T.PointLight(0xff9738,power,6)
    bulb.position.set(x,y,z)
    scene.add(bulb)
    return bulb
  }
  const fixed = new T.Group()
  scene.add(fixed)
  const box = (...args)=>shape(fixed,cube,...args)
  const ball = (...args)=>shape(fixed,sphere,...args)
  box(0x9bb9e4,0,-.25,0,80,.5,80)
  for(let i=-9;i<=9;i++) {
    ball(0xd3dff1,i*.78,0,.9,1.4,.06,2)
    if(i>=0) ball(0xd3dff1,0,0,i*.8,2,.07,1.5)
  }
  function pine(x,z,s,festive=false) {
    box(wood,x,s*.15,z,s*.12,s*.3,s*.12)
    for(let j=0;j<4;j++){
      const w=s*(.65-j*.105), y=s*(.31+j*.17)
      shape(fixed,cone,0x0d504c,x,y,z,w,s*.41,w)
      shape(fixed,cone,white,x,y+s*.048,z,w*.86,s*.36,w*.86)
      if(festive) for(let k=0;k<28;k++){
        const a=k*Math.PI/14
        ball(k%4?gold:red,x+Math.sin(a)*w*.48,y-s*.16+.09*Math.sin(a*4),z+Math.cos(a)*w*.48,.15,.15,.15,true)
      }
    }
  }
  for(let i=0;i<110;i++){
    const x=i<60?(i%2?1:-1)*(8.6+Math.random()*8):Math.random()*18-9
    pine(x,i<60?Math.random()*24-14:-6-Math.random()*11,2+Math.random()*5)
  }
  pine(0,-2.1,5.2,true)
  const star = new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.21:.46
    star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  shape(fixed,new T.ExtrudeGeometry(star,{depth:.1,bevelEnabled:false}),0xffeb84,0,3.35+2,-2.1,1,1,1,true).rotation.x=-.35
  light(0,2,-.2,12)
  for(const sign of [-1,1]){
    const x=sign*5.35
    box(sign<0?0x984632:0x306373,x,1.36,-2,4.2,2.72,4)
    for(let j=0;j<7;j++) box(wood,x,2.75+j*.23,-2,4.2-j*.6,.24,4)
    for(const side of [-1,1]){
      for(const [y,c] of [[3.38,wood],[3.56,white]])
        box(c,x+side*1.2,y,-2,3.1,.24,4.8).rotation.z=-side*.63
      const wx=x+side*1.37
      box(wood,wx,1.45,.05,1.1,1.4,.2)
      box(gold,wx,1.45,.17,.88,1.13,.1,true)
      box(wood,wx,1.45,.26,.08,1.13,.1)
      box(wood,wx,1.45,.26,.88,.08,.1)
      box(white,wx,.77,.18,1.25,.16,.4)
      for(let j=0;j<10;j++) ball(j%3?gold:0xff6651,x+side*j*.26,4.17-j*.19,.46,.14,.14,.14,true)
    }
    box(wood,x+1.38,3.75,-2.7,.66,2,.72)
    box(white,x+1.38,4.8,-2.7,.78,.16,.82)
    box(0x402438,x,1,.06,1.08,2,.2)
    ball(gold,x+.31,.88,.23,.14,.14,.14,true)
    light(x,1.6,1,14)
    for(const z of [3,6]){
      const lx=sign*(z===3?6.4:3.1)
      box(0x182039,lx,1.1,z,.13,2.2,.13)
      box(gold,lx,2.28,z,.42,.6,.42,true)
      shape(fixed,cone,0x192441,lx,2.75,z,.85,.43,.85)
      light(lx,2,z,10)
    }
    for(let i=0;i<4;i++){
      const bx=sign*(1.3+i*.79)
      box(i%2?red:0x226d68,bx,.32,4,.7,.64,.7)
      box(gold,bx,.33,4,.12,.68,.72)
      box(gold,bx,.33,4,.72,.68,.12)
    }
  }
  // Batch the stationary scenery so the forest costs only a few draw calls.
  const batches = new Map()
  for(const m of fixed.children){
    const key=m.geometry.uuid+m.material.uuid
    if(!batches.has(key)) batches.set(key,[])
    batches.get(key).push(m)
  }
  for(const group of batches.values()){
    const mesh=new T.InstancedMesh(group[0].geometry,group[0].material,group.length)
    group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix)})
    scene.add(mesh)
  }
  scene.remove(fixed)
  function person(girl){
    const p=new T.Group()
    scene.add(p)
    const coat=girl?red:0x223158
    const oval=(...args)=>shape(p,sphere,...args)
    oval(0x7087af,0,.04,0,.97,.05,.69)
    for(const side of [-1,1]){
      oval(0x311f29,side*.16,.22,0,.23,.43,.32)
      oval(coat,side*.31,.68,0,.25,.52,.29)
    }
    oval(coat,0,.64,0,.68,.89,.59)
    oval(girl?white:red,0,.97,0,.68,.23,.65)
    oval(0x49232a,0,1.27,0,.8,.79,.77)
    oval(0xffbc8d,0,1.25,.16,.68,.59,.58)
    for(const side of [-1,1]) oval(0x231826,side*.13,1.28,.43,.06,.09,.06)
    if(girl) {
      oval(0x522828,0,1,-.28,.72,.93,.38)
      oval(white,0,1.55,0,.86,.44,.85)
      oval(white,0,1.84,0,.26,.26,.26)
    } else p.scale.setScalar(1.11)
    return p
  }
  const pair=[person(true),person(false)]
  let dirty=true
  function resize(){
    dirty=true
    const aspect=host.clientWidth/host.clientHeight
    const half=Math.max(6.6,8.8/aspect)
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth,host.clientHeight)
  }
  resize()
  const point = new T.Vector3()
  return {resize, draw(x,z,angle,moving,t,zoom){
    if(!dirty && !moving && zoom===1 && camera.zoom===1) return
    dirty=moving
    camera.position.set(0,17,24)
    camera.lookAt(0,1,1.3)
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    pair.forEach((p,i)=>{
      p.position.set(x+(i-.5)*.85,moving&&!reduced?.1*Math.abs(Math.sin(t*.011+i)):0,z)
      p.rotation.y=angle
    })
    renderer.render(scene,camera)
  },project(x,y,z){
    point.set(x,y,z).project(camera)
    return [(point.x+1)*50,(1-point.y)*50]
  }}
}
