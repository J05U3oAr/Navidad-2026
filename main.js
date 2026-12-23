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
