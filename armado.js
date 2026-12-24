import { WebGLRenderer } from 'three'
import { createTree } from './arbol.js'

export function mountTree(host,control,showIllustration){
  const renderer = new WebGLRenderer({alpha:true,antialias:true})
  const {scene,camera,pieces}=createTree()
  const canvas=renderer.domElement
  canvas.setAttribute('aria-hidden','true')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const duration=460, stagger=345, bounce=200
  const total=(pieces.length-1)*stagger+duration+bounce
  let frame, previous, elapsed=0, visible=false
  const render=()=>renderer.render(scene,camera)
  function label(){
    const playing=elapsed<total
    control.setAttribute('aria-label',playing?'Terminar de armar el árbol':'Volver a armar el árbol')
    control.title=control.getAttribute('aria-label')
    control.classList.toggle('playing',playing)
  }
  function draw(){
    pieces.forEach(({object,y},index)=>{
      const age=elapsed-index*stagger
      object.visible=age>=0
      if(!object.visible) return
      const t=Math.min(age/duration,1)
      const rebound=Math.min(1,Math.max(0,(age-duration)/bounce))
      // Accelerate under gravity, then settle after one small bounce.
      const lift=(6.81-y)*(1-t*t)+.32*rebound*(1-rebound)
      const entrance=Math.min(1,t/.38)
      object.scale.setScalar(entrance*entrance*(3-2*entrance))
      object.position.y=y+lift
      object.rotation.y=(index%2?1:-1)*.68*(1-t)
    })
    render()
  }
  function tick(now){
    if(previous!=null) elapsed=Math.min(total,elapsed+Math.min(90,now-previous))
    previous=now
    draw()
    if(elapsed<total) frame=requestAnimationFrame(tick)
    else label()
  }
  function sync(){
    cancelAnimationFrame(frame)
    previous=null
    if(visible && !document.hidden && elapsed<total) frame=requestAnimationFrame(tick)
  }
  function setTime(time){
    elapsed=time
    label()
    draw()
    sync()
  }
  function resize(){
    const width=Math.round(host.clientWidth*Math.min(devicePixelRatio,2))
    renderer.setSize(width,Math.round(width*1.25),false)
    render()
  }
  control.onclick=()=>setTime(elapsed<total?total:0)
  if(reduced.matches) elapsed=total
  resize()
  setTime(elapsed)
  host.prepend(canvas)
  host.classList.add('ready')
  control.hidden=false
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    sync()
  })
  observer.observe(host)
  new ResizeObserver(resize).observe(host)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',()=>{if(reduced.matches) setTime(total)})
  canvas.addEventListener('webglcontextlost',()=>{
    host.classList.remove('ready')
    canvas.remove()
    showIllustration()
    control.hidden=true
    visible=false
    observer.disconnect()
    sync()
  })
}
