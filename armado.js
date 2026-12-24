import { WebGLRenderer } from 'three'
import { createTree } from './arbol.js'

export function mountTree(host,showIllustration){
  const renderer = new WebGLRenderer({alpha:true,antialias:true})
  const {scene,camera,pieces,gifts}=createTree()
  const giftButtons=[...host.querySelectorAll('button')]
  const canvas=renderer.domElement
  canvas.setAttribute('aria-hidden','true')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const duration=460, stagger=345, bounce=200
  const giftStagger=250
  const giftsStart=(pieces.length-1)*stagger+duration+bounce
  const total=giftsStart+(gifts.length-1)*giftStagger+duration+bounce
  const drops=[
    ...pieces.map(({object,y},i)=>({object,y,start:i*stagger,turn:i%2?1:-1})),
    ...gifts.map((object,i)=>({
      object,y:object.position.y,start:giftsStart+i*giftStagger,
      turn:i%2?1:-1,button:giftButtons[i]
    }))
  ].map(drop=>({...drop,rotation:drop.object.rotation.y}))
  let frame, previous, elapsed=0, visible=false
  const render=()=>renderer.render(scene,camera)
  function draw(){
    for(const {object,y,start,rotation,turn,button} of drops){
      const age=elapsed-start
      button?.classList.toggle('landed',age>=duration)
      object.visible=age>=0
      if(!object.visible) continue
      const t=Math.min(age/duration,1)
      const rebound=Math.min(1,Math.max(0,(age-duration)/bounce))
      // Accelerate under gravity, then settle after one small bounce.
      const lift=(6.81-y)*(1-t*t)+.32*rebound*(1-rebound)
      const entrance=Math.min(1,t/.38)
      object.scale.setScalar(entrance*entrance*(3-2*entrance))
      object.position.y=y+lift
      object.rotation.y=rotation+turn*.68*(1-t)
    }
    render()
  }
  function tick(now){
    if(previous!=null) elapsed=Math.min(total,elapsed+Math.min(90,now-previous))
    previous=now
    draw()
    if(elapsed<total) frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    previous=null
    if(!visible || document.hidden || reduced.matches){
      elapsed=reduced.matches ? total : 0
      draw()
    }else if(elapsed<total){
      frame=requestAnimationFrame(tick)
    }
  }
  function resize(){
    const width=Math.round(host.clientWidth*Math.min(devicePixelRatio,2))
    renderer.setSize(width,Math.round(width*1.25),false)
    render()
  }
  resize()
  sync()
  host.prepend(canvas)
  host.classList.add('ready')
  // Exclude the sticky header from the visible part of the page.
  const header=document.querySelector('header')
  let observer
  const sizes=new ResizeObserver(entries=>{
    if(entries.some(entry=>entry.target===host)) resize()
    if(entries.some(entry=>entry.target===header)){
      observer?.disconnect()
      observer=new IntersectionObserver(changes=>{
        for(const entry of changes){
          visible=entry.isIntersecting
          sync()
        }
      },{rootMargin:'-'+header.offsetHeight+'px 0px 0px'})
      observer.observe(host)
    }
  })
  sizes.observe(header)
  sizes.observe(host)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  canvas.addEventListener('webglcontextlost',()=>{
    host.classList.remove('ready')
    canvas.remove()
    showIllustration()
    cancelAnimationFrame(frame)
    sizes.disconnect()
    observer?.disconnect()
    document.removeEventListener('visibilitychange',sync)
    reduced.removeEventListener('change',sync)
  })
}
