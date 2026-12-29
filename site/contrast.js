(()=>{
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 const cache=new Map()
 function rgba(value){
  if(!cache.has(value)){
   ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1)
   const [r,g,b,a]=ctx.getImageData(0,0,1,1).data
   cache.set(value,[r,g,b,a/255])
  }
  return cache.get(value)
 }
 const blend=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3]))
 function lum(rgb){
  return [0,1,2].reduce((v,i)=>{
   const x=rgb[i]/255
   return v+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  },.05)
 }
 function ratio(a,b){const n=lum(a)/lum(b);return Math.max(n,1/n)}
 const sheet=document.createElement('style')
 sheet.textContent='[data-vx-ink]{color:var(--vx-ink)!important;-webkit-text-fill-color:currentColor!important}'
 document.head.append(sheet)
 const fixed=new Set()
 let palette=[],pending
 function check(){
  for(const el of fixed){el.removeAttribute('data-vx-ink');el.style.removeProperty('--vx-ink')}
  fixed.clear()
  if(!palette.length)return
  const match=c=>palette.some(p=>[0,1,2].every(i=>Math.abs(c[i]-p[i])<3))
  const surfaces=new WeakMap()
  function surface(el){
   if(!el)return {rgb:[255,255,255],changed:false}
   if(surfaces.has(el))return surfaces.get(el)
   const css=getComputedStyle(el),color=rgba(css.backgroundColor)
   const under=color[3]<1?surface(el.parentElement):null
   const result={rgb:under?blend(color,under.rgb):color,changed:(color[3]>0&&match(color))||under?.changed}
   surfaces.set(el,result)
   return result
  }
  const changes=[]
  for(const el of document.body.querySelectorAll('*')){
   if(el.matches('script,style,svg,option,template,noscript')||!([...el.childNodes].some(n=>n.nodeType===3&&n.data.trim())||el.matches('input,textarea,select')))continue
   const css=getComputedStyle(el),fg=rgba(css.color),bg=surface(el)
   if(!fg[3]||(!match(fg)&&!bg.changed))continue
   const color=blend(fg,bg.rgb)
   if(ratio(color,bg.rgb)>=5.5)continue
   const target=lum(bg.rgb)>.229?0:255
   let next=color
   for(let n=1;n<=24&&ratio(next,bg.rgb)<5.6;n++)next=color.map(x=>Math.round(x+(target-x)*n/24))
   changes.push([el,'rgb('+next.join(',')+')'])
  }
  for(const [el,value] of changes){
   el.style.setProperty('--vx-ink',value);el.setAttribute('data-vx-ink','');fixed.add(el)
  }
 }
 function schedule(){cancelAnimationFrame(pending);pending=requestAnimationFrame(check)}
 window.vxContrast=brand=>{
  palette=[brand?.accent,brand?.accent2].filter(x=>/^#[a-f0-9]{6}$/i.test(x)).map(rgba)
  schedule()
 }
 let settle
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.data?.type!=='vx:personalize')return
  window.vxContrast(e.data.brand)
  clearTimeout(settle);settle=setTimeout(schedule,480)
 })
 new MutationObserver(records=>{
  if(palette.length&&records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1)))schedule()
 }).observe(document.body,{childList:true,subtree:true})
})()
