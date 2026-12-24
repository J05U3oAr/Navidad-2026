import './musica.js'
import { regalos, momentos } from './cartas.js'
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

function show([title,text], label, imageIndex){
  $('#title').textContent = title
  $('#text').textContent = text
  $('#label').textContent = label
  $('#photo').hidden = imageIndex == null
  if(imageIndex != null) $('#photo').style.backgroundPosition = imageIndex*50+'% center'
  modal.showModal()
}
$('#close').onclick = $('#done').onclick = () => modal.close()

gifts.forEach((button,i)=>{
  button.onclick = ()=>{
    button.classList.add('opened')
    show(regalos[i], '✦ Regalo '+(i+1)+' de '+gifts.length+' ✦')
  }
})
momentos.forEach((entry,i)=>{
  const button = document.createElement('button')
  const photo = document.createElement('span')
  photo.style.backgroundPosition = i*50+'% center'
  button.append(photo,entry[0])
  button.onclick = ()=>show(entry,'Momentos mágicos',i)
  $('.album').append(button)
})
