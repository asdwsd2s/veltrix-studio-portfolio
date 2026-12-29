(() => {
  const scene = document.querySelector('[data-composition-id="atelier"]')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  if (!window.gsap) return
  const timeline = gsap.timeline({paused:true,defaults:{ease:'power3.inOut'}})
  window.__timelines = window.__timelines || {}
  window.__timelines.atelier = timeline
  timeline
    .from('.sample-editor',{yPercent:18,rotation:-5,duration:.8},0)
    .to('.price-input span',{yPercent:-100,duration:.42},1.05)
    .to('.sample-save',{scale:.94,duration:.18,yoyo:true,repeat:1},1.95)
    .to('.sample-save span',{yPercent:-100,duration:.48},3.05)
    .to('.price-strip span',{yPercent:-100,duration:.52},2.4)
    .to('.sample-product',{rotation:0,xPercent:3,duration:.75},2.45)
    .to('.atelier-photo',{scale:1.035,duration:5,ease:'none'},0)
  let onScreen=false
  function syncScene(){
    if(scene.classList.contains('manual'))return
    if(media.matches)timeline.pause(5)
    else if(onScreen && !document.hidden && !document.querySelector('dialog[open]'))timeline.play()
    else timeline.pause()
  }
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting
    if(!scene.classList.contains('manual')&&!onScreen && !media.matches)timeline.pause(0)
    syncScene()
  },{threshold:.28}).observe(scene)
  document.addEventListener('visibilitychange',syncScene)
  new MutationObserver(syncScene).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']})
  media.addEventListener('change',syncScene)
  if(media.matches)return
  const title=document.querySelector('.wordmark')
  title.setAttribute('aria-label',title.textContent)
  const letters=Array.from(title.textContent,character=>{
    const letter=document.createElement('span')
    letter.setAttribute('aria-hidden','true')
    letter.textContent=character
    return letter
  })
  title.replaceChildren(...letters)
  gsap.from(letters,{yPercent:108,rotation:6,stagger:.02,duration:.48,ease:'power4.out',clearProps:'transform'})
  gsap.from('#home h1 em',{clipPath:'inset(0 100% 0 0)',delay:.14,duration:.55,ease:'power3.out'})
})()
