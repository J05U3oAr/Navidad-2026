import './musica.js'
import { regalos } from './cartas.js'
import illustration from './arbol.png?url'

const $ = selector => document.querySelector(selector)
const modal = $('dialog')
const gifts = [...document.querySelectorAll('.tree button')]

function showIllustration(){
  const image=$('.tree img')
  image.src=illustration
  $('.tree').classList.add('illustrated')
}
import('./armado.js')
  .then(({mountTree})=>mountTree($('.tree'),showIllustration))
  .catch(error=>{
    showIllustration()
    console.warn('Se muestra la versión ilustrada del árbol.',error)
  })

function show([title,text], label){
  $('#title').textContent = title
  $('#text').textContent = text
  $('#label').textContent = label
  modal.showModal()
}
$('#close').onclick = $('#done').onclick = () => modal.close()

const openLetter = $('#abrir-carta')
const letter = $('#mensaje-carta')
openLetter.onclick = () => {
  openLetter.disabled = true
  openLetter.classList.add('abierto')
  const revealLetter = () => {
    openLetter.setAttribute('aria-expanded','true')
    letter.hidden = false
    letter.focus({preventScroll:true})
  }
  const [animation] = $('.sobre-hoja').getAnimations()
  if(animation) animation.finished.then(revealLetter, revealLetter)
  else revealLetter()
}

gifts.forEach((button,i)=>{
  button.onclick = ()=>{
    button.classList.add('opened')
    show(regalos[i], '✦ Regalo '+(i+1)+' de '+gifts.length+' ✦')
  }
})
const photos = import.meta.glob(['./fotos/*.webp', '!./fotos/foto-07.webp'], {
  eager: true, query: '?url', import: 'default'
})
const albums = [
  { container: $('#album-solo'), photoIds: [5, 11, 15, 16, 17, 18, 20, 21, 23, 24, 25, 26, 27] },
  { container: $('#album-juntos'), photoIds: [1, 2, 3, 4, 6, 8, 9, 10, 12, 13, 14, 19, 22] }
]
const viewer = $('#photo-viewer')
const enlargedPhoto = viewer.querySelector('img')
viewer.querySelector('button').onclick = () => viewer.close()
viewer.addEventListener('click', event => {
  if(event.target === viewer) viewer.close()
})

for(const {container, photoIds} of albums){
  photoIds.forEach((id, index) => {
    const file = 'foto-' + String(id).padStart(2, '0') + '.webp'
    const url = photos['./fotos/' + file]
    const button = document.createElement('button')
    const photo = document.createElement('img')
    const label = 'Foto ' + (index + 1) + ' de ' + photoIds.length
    button.type = 'button'
    button.setAttribute('aria-label', 'Ampliar ' + label.toLowerCase())
    photo.src = url
    photo.alt = ''
    photo.loading = 'lazy'
    photo.decoding = 'async'
    button.append(photo)
    button.onclick = () => {
      enlargedPhoto.src = url
      enlargedPhoto.alt = label
      viewer.showModal()
    }
    container.append(button)
  })
}
