let openerButton,loadTimer,original=false,dirtyBrand=false
const waiting=$('waiting'),compare=$('compare')
function refreshBrand(dirty){dirtyBrand=dirty;
 original=false
 compare.textContent=t('Показать оригинал','Түпнұсқаны көру')
 compare.setAttribute('aria-pressed','false')
 for(const input of form.querySelectorAll('[type=color]'))input.previousElementSibling.textContent=input.value.toUpperCase()
 $('logoPreview').hidden=!logo
 if(logo)$('logoPreview').src=logo
 if(dirty)output.value=t('Есть несохранённые изменения','Сақталмаған өзгерістер бар')
}
for(const pair of [['#9b5544','#252525'],['#315646','#172720'],['#35558a','#202438'],['#b78c54','#42302a'],['#232323','#535353']]){
 const b=document.createElement('button')
 b.type='button';b.ariaLabel=pair.join(' / ')
 b.style.background='linear-gradient(115deg,'+pair.join(' 50%,')+' 51%)'
 b.onclick=()=>{fields.accent.value=pair[0];fields.accent2.value=pair[1];refreshBrand(true);apply(values())}
 $('swatches').append(b)
}
compare.onclick=()=>{
 original=!original;apply(original?null:values())
 compare.setAttribute('aria-pressed',original)
 compare.textContent=original?t('Вернуть мой бренд','Брендімді қайтару'):t('Показать оригинал','Түпнұсқаны көру')
 if(innerWidth<=900)setEditor(false)
}
function failDemo(){
 waiting.hidden=false
 waiting.firstChild.textContent=t('Не удалось загрузить сайт','Сайт жүктелмеді')
 $('retry').hidden=false
}
$('retry').onclick=()=>loadDemo($('full').href)
function loadDemo(url){
 clearTimeout(loadTimer)
 waiting.hidden=false;$('retry').hidden=true
 waiting.style.backgroundImage='linear-gradient(#1119,#1119),url('+screen(current)+')'
 waiting.firstChild.textContent=t('Загрузка…','Жүктелуде…')
 frame.style.visibility='hidden'
 frame.onerror=failDemo
 frame.onload=()=>{
 if(!modal.open||frame.contentDocument?.URL==='about:blank')return
 clearTimeout(loadTimer)
 const doc=frame.contentDocument
 if(!doc?.body?.innerText.trim()||doc.title.includes('404')||doc.title.includes('Error response'))return failDemo()
 doc.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented)requestClose()
 if(e.key==='Tab'){
 const nodes=tabStops(doc)
 if(!nodes.length||!e.shiftKey&&doc.activeElement===nodes.at(-1)||e.shiftKey&&doc.activeElement===nodes[0]){
 e.preventDefault();(e.shiftKey?tabStops(modal).at(-1):$('desktop')).focus()
 }
 }
 })
 waiting.hidden=true;frame.style.visibility=''
 if(original)apply(null);else if(dirtyBrand)apply(values())
 }
 loadTimer=setTimeout(failDemo,14000)
 frame.src=url
}
const tabStops=root=>[...root.querySelectorAll('a[href],button,input,textarea,select,[tabindex]')].filter(x=>x.tabIndex>=0&&x.getClientRects().length&&!x.disabled&&getComputedStyle(x).visibility==='visible')
modal.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const nodes=tabStops(modal),current=document.activeElement
 if((e.shiftKey&&current===nodes[0])||(!e.shiftKey&&current===nodes.at(-1))){
 const inner=frame.clientWidth&&waiting.hidden&&frame.contentDocument?tabStops(frame.contentDocument):[]
 e.preventDefault();(e.shiftKey?(inner.at(-1)||nodes.at(-1)):(inner[0]||nodes[0])).focus()
 }
})
$('phone').addEventListener('click',()=>{$('phone').setAttribute('aria-pressed',frame.classList.contains('mobile'));if(innerWidth<=900)setEditor(false)})
const atelier=window.__timelines.atelier
const priceDemo=$('try-price')
function demoReset(){
 document.querySelector('.studio-scene').classList.remove('manual');$('demo-result').textContent=''
 priceDemo.textContent=t('Изменить цену','Бағаны өзгерту')
 $('demo-state').textContent=''
}
$('replay').onclick=()=>{demoReset();reduced.matches?atelier.pause(5):atelier.restart()}
priceDemo.onclick=()=>{
 const box=document.querySelector('.studio-scene')
 if(!box.classList.contains('manual')){
 atelier.pause(0)
 box.classList.add('manual')
 $('demo-price').value=72000
 $('demo-price').focus({preventScroll:true})
 priceDemo.textContent=t('Сохранить','Сақтау')
 }else{
 if(!$('demo-price').reportValidity())return
 const price=Number($('demo-price').value).toLocaleString('ru-RU')+' ₸'
 $('demo-state').textContent='✓ '+t('Сохранено в демо','Демода сақталды')
 $('demo-result').textContent=price
 }
}
$('demo-price').oninput=()=>{$('demo-state').textContent=''}
$('demo-price').onkeydown=e=>{if(e.key==='Enter')priceDemo.click()}
const dock=document.querySelector('header').cloneNode(true)
dock.id='dock';dock.querySelectorAll('[id]').forEach(el=>el.id='dock-'+el.id)
document.body.append(dock)
const menu=$('dock-menu'),links=$('dock-nav')
$('dock-lang').onclick=$('lang').onclick
menu.setAttribute('aria-controls',links.id)
function menuOpen(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>{menuOpen(!links.classList.contains('open'));if(links.classList.contains('open'))links.children[1].focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){menuOpen(false);menu.focus()}})
document.addEventListener('click',e=>{if(e.target!==menu)menuOpen(false)})
document.addEventListener('focusin',e=>{if(!dock.contains(e.target))menuOpen(false);if(!document.querySelector('#home header').contains(e.target))toggle(false)})
function updateDock(){
 dock.hidden=hero.getBoundingClientRect().bottom>90
 if(dock.hidden){menuOpen(false);return}
 let id='works'
 for(const target of ['works','tools','steps','contact'])if($(target).getBoundingClientRect().top<innerHeight*.38)id=target
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)id='contact'
 for(const a of links.children)if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
}
addEventListener('scroll',updateDock,{passive:true});updateDock()
const clips=new Map()
const reveals=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
 reveals.unobserve(e.target);e.target.dataset.seen="1"
 if(!reduced.matches)e.target.animate([{clipPath:'inset(0 0 14% 0)',translate:'0 3%'},{clipPath:'inset(0)',translate:'0 0'}],{duration:780,easing:'cubic-bezier(.22,.7,.25,1)'})
 }
})
const near=new Set(),pending=new WeakSet()
const featuredTours=new Set(['forma','tau','basa','mera','detail','denta'])
let activeTour=null,queued=false,requested=null,stopped=null
function tourLabel(card,status){
 const button=card?.querySelector('.tour-play')
 if(!button)return
 const title=status==='playing'?t('Пауза','Кідірту'):status==='loading'?t('Загрузка','Жүктелуде'):status==='error'?t('Повторить','Қайталау'):t('Смотреть превью','Алдын ала көру')
 button.textContent=status==='playing'?'Ⅱ':status==='loading'?'…':status==='error'?'↻':'▶'
 button.setAttribute('aria-label',title+' · '+card.querySelector('h3').innerText.split('\n')[0])
}
function attachPlay(card){
 if(card.querySelector('.tour-play'))return
 const button=document.createElement('button')
 button.type='button';button.className='tour-play'
 card.append(button);tourLabel(card,'play')
 button.onclick=()=>{
  if(activeTour===card&&clips.has(card)){
   requested=null;stopped=card;clips.get(card).pause()
   activeTour=null;tourLabel(card,'play');return
  }
  stopped=null;requested=card;near.add(card)
  if(activeTour===card&&!pending.has(card))activeTour=null
  chooseTour()
 }
}
function readyImage(img){
 return new Promise((resolve,reject)=>{
  if(img.complete)return img.naturalWidth?resolve():reject()
  img.onload=resolve;img.onerror=reject
 })
}
async function prepareTour(card){
 if(pending.has(card))return
 pending.add(card)
 const id=card.dataset.project,box=card.querySelector('picture'),special=featuredTours.has(id)
 const imgs=(special?[0,1,2]:['-tour']).map(i=>{
  const img=new Image()
  img.src='/screens/'+id+L+i+'.webp'
  img.className='take';img.alt=''
  return img
 })
 try{await Promise.all(imgs.map(readyImage))}catch{
  pending.delete(card);tourLabel(card,'error');card.classList.remove('showcase');return
 }
 if(!card.isConnected)return
 box.append(...imgs)
 const key='tour-'+id
 let tl
 if(special){
  Object.assign(box.dataset,{compositionId:key,width:1280,height:800,start:0,duration:6.25})
  tl=window.exhibit(id,box,imgs)
 }else{
  tl=gsap.timeline({paused:true})
  tl.fromTo(imgs[0],{yPercent:100,opacity:1},{yPercent:0,duration:1.15,ease:'power3.inOut'},.45)
    .to(imgs[0],{scale:1.08,duration:2.4,ease:'none'},1.6)
    .to(imgs[0],{yPercent:100,opacity:0,duration:.85,ease:'power2.inOut'},4)
 }
 tl.repeat(-1).repeatDelay(.9)
 window.__timelines[key]=tl
 clips.set(card,tl)
 if(activeTour===card){tl.play();tourLabel(card,'playing')}
}
function chooseTour(){
 queued=false
 let next=null,distance=Infinity
 if(!document.hidden&&!modal.open){
 for(const card of near){
  const r=card.querySelector('.shot').getBoundingClientRect()
  const visible=Math.min(innerHeight,r.bottom)-Math.max(60,r.top)
  if(!r.width||visible<Math.min(r.height,innerHeight-60)*.25)continue
  if(card===requested){next=card;break}
  if(reduced.matches||navigator.connection?.saveData)continue
  const score=Math.abs((r.top+r.bottom-innerHeight-60)/2)
  if(score<distance){next=card;distance=score}
 }
 }
 if(next===stopped)next=null
 if(next===activeTour)return
 if(activeTour){clips.get(activeTour)?.pause(0);activeTour.classList.remove('showcase');tourLabel(activeTour,'play')}
 activeTour=next
 if(!next)return
 next.classList.add('showcase')
 if(clips.has(next)){clips.get(next).play();tourLabel(next,'playing')}
 else {tourLabel(next,'loading');prepareTour(next)}
}
function queueTour(){if(!queued){queued=true;requestAnimationFrame(chooseTour)}}
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting)near.add(target);else{
 near.delete(target)
 if(requested===target)requested=null
 if(stopped===target){stopped=null;target.classList.remove('showcase')}
 }
 queueTour()
})
function observeCards(){
 observer.disconnect();near.clear();reveals.disconnect()
 for(const el of document.querySelectorAll('#grid article:not(.opening-work) .shot:not([data-seen])'))reveals.observe(el)
 for(const [el,tl] of clips)if(!el.isConnected){tl.kill();clips.delete(el);delete window.__timelines['tour-'+el.dataset.project]}
 for(const el of $('grid').children){attachPlay(el);observer.observe(el)}
 queueTour()
}
new MutationObserver(observeCards).observe($('grid'),{childList:true})
new MutationObserver(chooseTour).observe(modal,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',chooseTour)
reduced.addEventListener('change',chooseTour)
window.addEventListener('scroll',queueTour,{passive:true})
window.addEventListener('resize',queueTour)
observeCards()

if(!reduced.matches){
 gsap.registerPlugin(ScrollTrigger)
 gsap.fromTo('.peaks',{scale:1.13,yPercent:-5},{scale:1.02,yPercent:0,ease:'none',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'bottom bottom',scrub:.7}})
 const wide=gsap.matchMedia()
 wide.add('(min-width:901px)',()=>{
  const move=gsap.timeline({scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.28}})
  move.to('#metal',{y:()=>innerHeight*.27,scale:1.08,duration:.68,ease:'power1.inOut'},0)
   .to('#home .reel',{autoAlpha:0,duration:.16},.29)
   .to('#home .intro h1',{yPercent:-32,duration:.54,ease:'power2.in'},0)
   .to('#metal',{clipPath:'inset(0 0 100% 0)',duration:.25},.75)
 })
 gsap.from('.portfolio-heading h2',{clipPath:'inset(0 100% 0 0)',scrollTrigger:{trigger:'#works',start:'top 92%',end:'top 66%',scrub:.32}})
 gsap.from('.studio-scene',{clipPath:'inset(0 0 0 24%)',scrollTrigger:{trigger:'#tools',start:'top 90%',end:'top 34%',scrub:.35}})
 gsap.fromTo('.opening-work .shot',{clipPath:'inset(8% 14%)'},{clipPath:'inset(0% 0%)',scrollTrigger:{trigger:'#works',start:'top 85%',end:'top 10%',scrub:.45}})
 if(!navigator.connection?.saveData&&!matchMedia('(max-width:900px)').matches&&!(navigator.deviceMemory<4)){
 const ready=()=>{if(!document.hidden)import('/stage.js').catch(()=>{})};if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true})
 }
}


function adaptDevice(){
 const small=innerWidth<=900
 if(small&&!frame.dataset.narrow&&modal.open)frame.classList.add('mobile')
 frame.dataset.narrow=small?'yes':''
 const mobile=frame.classList.contains('mobile');$('desktop').setAttribute('aria-pressed',!mobile)
 frame.classList.toggle('computer',small&&!mobile)
 $('phone').textContent='Телефон'
 $('phone').setAttribute('aria-pressed',String(mobile))
 const ratio=frame.parentElement.clientWidth/1280
 frame.style.transform=small&&!mobile?'scale('+ratio+')':''
 frame.style.height=small&&!mobile?frame.parentElement.clientHeight/ratio+'px':''
}
window.addEventListener('resize',adaptDevice)
$('phone').addEventListener('click',adaptDevice)
new MutationObserver(()=>{if(modal.open){frame.dataset.narrow='';adaptDevice()}}).observe(modal,{attributes:true,attributeFilter:['open']})
