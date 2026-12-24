import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const material = (color, specular, shininess) =>
  new T.MeshPhongMaterial({color, specular, shininess})
const pine = material(0x134631, 0x43584a, 50)
const gold = material(0xe99b31, 0xffedbb, 40)
const berry = material(0xb20c23, 0xffc9bd, 80)
const ivory = material(0xffeace, 0xffecbc, 50)
const bulbs = new T.MeshBasicMaterial({color:0xfff4ba})

function mesh(parent, geometry, surface, x=0, y=0, z=0){
  const obj = new T.Mesh(geometry,surface)
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}

function gift(scene,x,width,height,color,ribbon){
  const box = new T.Group()
  scene.add(box)
  box.position.set(x,.56,3.55)
  box.rotation.y = -x*.09
  const block = (w,h,d,y,m) => mesh(box,new RoundedBoxGeometry(w,h,d,2,.04),m,0,y)
  block(width,height,1.15,height/2,color)
  block(width+.06,.22,1.21,height-.07,color)
  block(.22,height+.07,1.24,height/2+.02,ribbon)
  block(width+.08,.035,.19,height+.055,ribbon)
  for(const side of [-1,1]){
    const loop = mesh(box,new T.TorusGeometry(.23,.046,8,32),ribbon,side*.27,height+.2)
    loop.scale.set(1.22,.52,1.8)
    loop.rotation.z = side*.37
  }
  block(.2,.18,.24,height+.16,ribbon)
  return box
}

function tier(i){
  const group = new T.Group()
  const r = 2.64-i*.31
  const profile = [[0,0],[.87,.01],[.96,.06],[1,.18],[1,.3],
    [.98,.39],[.91,.54],[.79,.7],[.69,.77],[0,.78]]
  const body = new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*r,y)),64)
  body.computeVertexNormals()
  mesh(group,body,pine)
  const point = a => {
    const y=.29+.11*Math.cos(4*a+i*1.82)
    const radius=r*(1.014-Math.max(0,y-.3)*.19)+.015
    return new T.Vector3(Math.sin(a)*radius,y,Math.cos(a)*radius)
  }
  const wire = new T.CatmullRomCurve3(Array.from({length:96},(_,j)=>point(j*Math.PI/48)),true)
  mesh(group,new T.TubeGeometry(wire,112,.012,5,true),gold)
  const count = Math.ceil(10*r)
  const lights = []
  for(let j=0;j<count;j++){
    const a = (j+.3*i)*Math.PI*2/count
    const p = point(a)
    if(j%3 === 1){
      const x=p.x+.11*Math.sin(a), z=p.z+.11*Math.cos(a)
      mesh(group,new T.SphereGeometry(.132,20,14),(j+i)%2?berry:gold,x,p.y-.17,z)
      mesh(group,new T.CylinderGeometry(.042,.055,.075,8),gold,x,p.y-.03,z)
    }else{
      lights.push(new T.SphereGeometry(.042,8,6).translate(p.x,p.y,p.z))
    }
  }
  mesh(group,mergeGeometries(lights),bulbs)
  return group
}

function star(){
  const group = new T.Group()
  const rim = Array.from({length:10},(_,i)=>{
    const r=i%2?.32:.7, a=i*Math.PI/5
    return [Math.sin(a)*r,Math.cos(a)*r,0]
  })
  const positions=[]
  for(let i=0;i<10;i++){
    const a=rim[i], b=rim[(i+1)%10]
    positions.push(0,0,.24,...b,...a,0,0,-.24,...a,...b)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.computeVertexNormals()
  mesh(group,geo,gold)
  mesh(group,new T.CylinderGeometry(.04,.075,.48,12),gold,0,-.39)
  return group
}

export function createTree(){
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3,3,3.75,-3.75,.1,50)
  camera.position.set(0,6.15,20)
  camera.lookAt(0,3.75,0)
  scene.add(new T.HemisphereLight(0xfff9eb,0xffd4b4,1.15))
  for(const [x,y,z,power] of [[-5,8,6,2.15],[4,4,-4,2],[5,3,5,.55]]){
    const light=new T.DirectionalLight(0xfff5df,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const gifts=[
    gift(scene,-1.83,1.76,1.06,berry,gold),
    gift(scene,0,1.57,.87,ivory,berry),
    gift(scene,1.83,1.76,1.06,pine,gold)
  ]
  const pieces=Array.from({length:8},(_,i)=>({object:tier(i),y:.61+i*.69}))
  pieces.push({object:star(),y:6.73})
  for(const {object,y} of pieces){
    object.position.y=y
    scene.add(object)
  }
  return {scene,camera,pieces,gifts}
}
