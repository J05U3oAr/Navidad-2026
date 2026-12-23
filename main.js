const snow = document.querySelector('#snow')
const ctx = snow.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const flakes = Array.from({length: 145}, () => ({
  x: Math.random(), y: Math.random(), r: .45 + Math.random() ** 3 * 2.3
}))
function snowfall(t) {
  const w = innerWidth, h = innerHeight
  if (snow.width !== w || snow.height !== h) {
    snow.width = w
    snow.height = h
  }
  ctx.clearRect(0,0,w,h)
  for (const {x,y,r} of flakes) {
    ctx.beginPath()
    ctx.fillStyle = 'rgba(255,255,255,' + (.25+x*.55) + ')'
    ctx.arc(x*w+14*Math.sin(t/2200+y*60), (y*h+t*r*.022)%h, r,0,7)
    ctx.fill()
  }
  if (!reduced) requestAnimationFrame(snowfall)
}
snowfall(0)

const music = document.querySelector('#music')
let audio, timer, step = 0
const tune = [76,79,83,86,84,83,79,null,74,78,81,83,81,78,74,null,
  72,76,79,83,81,79,76,74,71,74,78,79,76,null,null,null]
function bell(note, volume) {
  const osc = audio.createOscillator(), gain = audio.createGain()
  const t = audio.currentTime
  osc.frequency.value = 440 * 2 ** ((note-69)/12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(volume,t+.025)
  gain.gain.exponentialRampToValueAtTime(.0001,t+2.5)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(t+2.6)
}
function play() {
  if (step%8 === 0) bell([52,50,48,47][step/8],.045)
  if (tune[step]) bell(tune[step],.055)
  step = (step+1)%tune.length
}
music.onclick = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
    audio.suspend()
  } else {
    audio ??= new AudioContext()
    audio.resume()
    play()
    timer = setInterval(play,460)
  }
  music.setAttribute('aria-pressed',String(Boolean(timer)))
}

import { cartas, final } from './cartas.js'
const $ = selector => document.querySelector(selector)
const game = $('#game'), cover = $('#cover'), modal = $('dialog')
const found = new Set(), keys = new Set()
let world, target, last, entered, frame, x=0, z=5.6, angle=Math.PI
const stops = cartas.map((card,i)=>{
  const button = document.createElement('button')
  button.onclick = ()=>{ target=i }
  $('nav').append(button)
  return button
})
function update(){
  stops.forEach((b,i)=>b.textContent=(found.has(i)?'♥ ':'✦ ')+cartas[i].lugar)
  $('#score').textContent='♥  '+found.size+' / 3'
  if(found.size===3){
    $('#hint').hidden=true
    $('#score').innerHTML='<button class="primary">Leer la carta final</button>'
    $('#score button').onclick=()=>show(final)
  }
}
function show(card){
  keys.clear()
  target=null
  const end=card===final
  const content=$('#content')
  content.innerHTML=end?'<div class="fire"><i></i></div>':'<div class="mark">✦ ♥ ✦</div>'
  const title=document.createElement('h2'), message=document.createElement('p')
  title.textContent=card.titulo
  message.textContent=card.texto
  content.append(title,message)
  const action=document.createElement('button')
  action.className='primary'
  const unlock=!end && found.size===3
  action.textContent=unlock?'Abrir la carta final':end?'Volver a la plaza':'Seguir explorando'
  action.onclick=()=>{
    if(unlock) show(final)
    else modal.close()
  }
  content.append(action)
  if(!modal.open) modal.showModal()
  action.focus()
}
$('#close').onclick=()=>modal.close()
const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
addEventListener('keydown',e=>{
  if(game.hidden||modal.open||!Object.hasOwn(directions,e.key)) return
  e.preventDefault()
  keys.add(e.key)
  target=null
})
addEventListener('keyup',e=>keys.delete(e.key))
addEventListener('blur',()=>keys.clear())
addEventListener('resize',()=>{ if(!game.hidden) world?.resize() })
function tick(t){
  frame=requestAnimationFrame(tick)
  const dt=Math.min((t-last)/1000, target == null ? 0.1 : 0.55)
  last=t
  if(modal.open) return
  let dx=0,dz=0
  for(const key of keys){
    dx+=directions[key][0]
    dz+=directions[key][1]
  }
  if(target!=null){
    dx=cartas[target].x-x
    dz=1.2-z
  }
  const distance=Math.hypot(dx,dz)
  if(distance>.01){
    const scale=Math.min(dt*5/distance,1)
    x=Math.max(-6,Math.min(6,x+dx*scale))
    z=Math.max(.85,Math.min(6,z+dz*scale))
    angle=Math.atan2(dx,dz)
  }
  const zoom=reduced?1:1+.53*Math.max(0,1-(t-entered)/1700)**3
  world?.draw(x,z,angle,distance>.01,t,zoom)
  cartas.forEach((card,i)=>{
    const [left,top]=world?.project(card.x,card.altura,-1.6)??[50,35+i*14]
    stops[i].style.left=left+'%'
    stops[i].style.top=top+'%'
    if(!modal.open && (target===i && distance<.06 || keys.size && Math.hypot(x-card.x,z-1.2)<.52)){
      found.add(i)
      update()
      show(card)
      z=1.95
    }
  })
}
$('#start').onclick=async()=>{
  if(!audio && window.AudioContext) music.click()
  $('#start').disabled=true
  game.hidden=false
  if(!world){
    try{
      const {village}=await import('./village.js')
      world=village($('#world'),reduced)
    }catch(error){
      console.warn(error)
      game.classList.add('flat')
      $('#hint').textContent='Toca un lugar para descubrir su sorpresa'
    }
  }
  world?.resize()
  cover.hidden=true
  $('#start').disabled=false
  update()
  last=entered=performance.now()
  tick(last)
}
$('#home').onclick=()=>{
  cancelAnimationFrame(frame)
  game.hidden=true
  cover.hidden=false
  keys.clear()
  target=null
  x=0
  z=5.6
  angle=Math.PI
}
