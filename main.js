import './musica.js'
import { regalos, momentos } from './cartas.js'
import illustration from './arbol.png?url'

const $ = selector => document.querySelector(selector)
const modal = $('dialog')
const gifts = [...document.querySelectorAll('.tree button')]
const opened = new Set()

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
    opened.add(i)
    button.classList.add('opened')
    $('#open span').textContent = opened.size===gifts.length ? 'Volver a abrir' : 'Abrir otro regalo'
    show(regalos[i], '✦ Regalo '+(i+1)+' de '+gifts.length+' ✦')
  }
})
let next = 0
$('#open').onclick = ()=>{
  const i = gifts.findIndex((_,index)=>!opened.has(index))
  gifts[i<0 ? next++ % gifts.length : i].click()
}
momentos.forEach((entry,i)=>{
  const button = document.createElement('button')
  const photo = document.createElement('span')
  photo.style.backgroundPosition = i*50+'% center'
  button.append(photo,entry[0])
  button.onclick = ()=>show(entry,'Momentos mágicos',i)
  $('.album').append(button)
})
const links = document.querySelectorAll('nav a')
const observer = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    for(const link of links){
      if(link.hash === '#'+entry.target.id) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
  }
},{rootMargin:'-40% 0px -40% 0px'})
document.querySelectorAll('section').forEach(s=>observer.observe(s))
