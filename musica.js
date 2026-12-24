const music = document.querySelector('#music')
let audio, timer, step = 0
const musicLevel = 0.33
const tune = [76,79,83,86,84,83,79,null,74,78,81,83,81,78,74,null,
  72,76,79,83,81,79,76,74,71,74,78,79,76,null,null,null]
function bell(note, volume) {
  const osc = audio.createOscillator(), gain = audio.createGain()
  const t = audio.currentTime
  osc.frequency.value = 440 * 2 ** ((note-69)/12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(volume*musicLevel,t+.025)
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


