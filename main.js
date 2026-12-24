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

gifts.forEach((button,i)=>{
  button.onclick = ()=>{
    button.classList.add('opened')
    show(regalos[i], '✦ Regalo '+(i+1)+' de '+gifts.length+' ✦')
  }
})
const photos = Object.values(import.meta.glob('./fotos/*.webp', {
  eager: true, query: '?url', import: 'default'
}))
const viewer = $('#photo-viewer')
const enlargedPhoto = viewer.querySelector('img')
viewer.querySelector('button').onclick = () => viewer.close()
viewer.addEventListener('click', event => {
  if(event.target === viewer) viewer.close()
})

photos.forEach((url, index) => {
  const button = document.createElement('button')
  const photo = document.createElement('img')
  const label = 'Foto ' + (index + 1) + ' de ' + photos.length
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
  $('.album').append(button)
})
