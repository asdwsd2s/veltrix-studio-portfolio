'use strict'
const $=id=>document.getElementById(id)
const L=location.pathname.startsWith('/kz/')?'kz':'ru', t=(ru,kz)=>L==='ru'?ru:kz
document.documentElement.lang=t('ru','kk')
if(L==='kz'){
 document.title='VELTRIX STUDIO — Қазақстанда сайт жасау'
 document.querySelector('meta[name=description]').content='Бизнеске арналған сайттар. 18 демо-жобаны ашып, өз брендіңізді сынаңыз.'
 document.querySelector('[property="og:title"]').content=document.title
}
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walker.nextNode()){
 const n=walker.currentNode
 if(n.data.includes('|'))n.data=t(...n.data.split('|'))
}
$('lang').innerHTML=t('<b>RU</b> / ҚАЗ','RU / <b>ҚАЗ</b>')
$('lang').onclick=()=>{try{localStorage.vx_lang=t('kz','ru')}catch{};location.assign(t('/kz/','/')+location.hash)}
function toggle(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>{toggle(!$('nav').classList.contains('open'));if($('nav').classList.contains('open'))$('nav').firstElementChild.focus()}
$('nav').onclick=()=>toggle(false)
document.addEventListener('click',event=>{
 if(!$('nav').contains(event.target) && event.target!==$('menu')) toggle(false)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){toggle(false);$('menu').focus()}})
const all='forma tau basa mera detail par denta arcade glyanets atelier noir kozha aurora vecher pryad pauza vzglyad sahar'.split(' ').map(id=>works.find(a=>a.id===id))
const WA='https://wa.me/77471551501'
const coverId=a=>a.id+(L==='kz'?'kz':'')
const screen=a=>'/screens/'+coverId(a)+'1440.webp'
const label=(id,s)=>$(id).setAttribute('aria-label',s)
label('prev',t('Предыдущий проект','Алдыңғы жоба'));label('next',t('Следующий проект','Келесі жоба'));label('closeBtn',t('Закрыть','Жабу'))
let slide=0
const slides=[['forma','forma/img/hero.webp'],['vecher','beauty/vecher/img/look-02.jpg'],['mera','mera/img/hero.webp'],['tau','tau/img/dish.webp']]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const hero=$('home'),photo=$('portrait'),lens=$('lens')
let playing=!reduced.matches,visible=true
const duration=10500
const slideBar=document.createElement('div')
slideBar.className='slide-bar'
hero.append(slideBar)
const clock=slideBar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'both'})
clock.onfinish=()=>show(1)
function show(d){
 slide=(slide+d+slides.length)%slides.length
 const [id,path]=slides[slide],a=all.find(b=>b.id===id)
 const old=photo.cloneNode()
 old.style.transform=getComputedStyle(photo).transform
 old.removeAttribute('id');old.className='previous'
 if(!reduced.matches&&d){
 hero.querySelector('.previous')?.remove()
 photo.before(old)
 old.style.zIndex='-1'
 old.animate([{opacity:1},{opacity:0}],{duration:1100}).finished.then(()=>old.remove())
 }
 photo.getAnimations().forEach(x=>x.cancel());if(id==='forma')photo.srcset='/forma-small.webp 720w, /forma/img/hero.webp 1600w';else photo.removeAttribute('srcset');photo.src='/'+path
 hero.dataset.project=id
 if(!reduced.matches)photo.animate([{transform:'scale(1.075)'},{transform:'scale(1)'}],{duration:duration,easing:'linear',id:'zoom'})

 $('currentShot').src=screen(a)
 $('caption').innerHTML='<small>'+a.kind[L]+'</small>'+a.name+' ↗'
 $('featured').onclick=e=>openDemo(a,null,e.currentTarget)
 lens.onclick=()=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches) openDemo(a,null,$('featured'))}

 clock.currentTime=0
 sync()
 if(!reduced.matches){
 
 $('caption').animate([{transform:'translateY(8px)',opacity:0},{opacity:1,transform:'none'}],{duration:450})
 }
}
function sync(){

 for(const animation of photo.getAnimations())if(animation.id==='zoom'){
 if(playing&&visible&&!document.hidden&&!$('viewer').open)animation.play()
 else animation.pause()
 }
 $('play').textContent=playing?'Ⅱ':'▷'
 label('play',playing?t('Пауза','Кідірту'):t('Продолжить','Жалғастыру'))
 if(playing&&visible&&!document.hidden&&!$('viewer').open)clock.play()
 else clock.pause()
}
$('play').onclick=()=>{playing=!playing;sync()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero)
new MutationObserver(sync).observe($('viewer'),{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',sync)
reduced.onchange=()=>{playing=!reduced.matches;sync()}
show(0);sync()
$('prev').onclick=()=>show(-1);$('next').onclick=()=>show(1)
let start
hero.ontouchstart=e=>start=e.touches[0].clientX
hero.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>50)show(dx<0?1:-1)}

$('admin').href='/admin-demo/?lang='+L
const art={forma:'forma/img/p2.webp',par:'beauty/par/img/interior.jpg',detail:'detail/img/hero.webp',mera:'mera/img/fabric.webp',tau:'tau/img/table.webp',basa:'basa/img/look.webp',vecher:'beauty/vecher/img/look-02.jpg',denta:'denta/img/patient.webp',atelier:'atelier/img/hero.jpg',pauza:'beauty/pauza/img/hero.jpg',glyanets:'beauty/glyanets/img/interior.jpg',pryad:'beauty/pryad/img/hero.jpg',vzglyad:'beauty/vzglyad/img/hero-cover.jpg',kozha:'beauty/kozha/img/hero.jpg'}
let expanded=false
$('more').onclick=()=>{
 if(expanded){
 expanded=false;render('');$('filters').firstChild.focus({preventScroll:true});$('works').scrollIntoView();return
 }
 expanded=true
 $('grid').classList.remove('limited')
 $('more').textContent=t('Показать меньше ↑','Азырақ көрсету ↑')
 $('grid').children[6]?.querySelector('button').focus({preventScroll:true})
}
function render(cat){
 const old=new Map([...$('grid').children].map(c=>[c.dataset.project,c.getBoundingClientRect()]))
 const limit=!expanded && !cat
 $('grid').classList.toggle('limited',limit)
 $('more').hidden=!!cat; $('more').textContent=expanded?t('Показать меньше ↑','Азырақ көрсету ↑'):t('Показать все 18 проектов ↓','Барлық 18 жобаны көру ↓')
 $('grid').replaceChildren()
 for(const a of all.filter(a=>!cat||a.cat===cat)){
 const card=document.createElement('article')
 card.dataset.project=a.id
 card.innerHTML=`<button class="shot"><picture><source media="not all" srcset="/screens/${coverId(a)}390.webp"><img loading="lazy" width="1080" height="675" src="${screen(a)}" alt="${t('Открыть','Ашу')} · ${a.name}"></picture></button><h3>${a.name} ↗</h3><p>${a.kind[L]}</p>`
 const shot=card.querySelector('.shot')
 if(a.id==='forma'){
  shot.querySelector('source').media='not all'
  card.classList.add('opening-work')
 }
 if(art[a.id]){
 const backdrop=new Image()
 backdrop.alt='';backdrop.className='scene';backdrop.loading='lazy';backdrop.src='/'+art[a.id]
 shot.prepend(backdrop)
 }
 shot.setAttribute('aria-label',t('Открыть сайт ','Сайтты ашу ')+a.name)
 card.querySelector('p').append(' · '+a.chips[L][0])
 const heading=card.querySelector('h3')
 const link=document.createElement('span');link.className='caption-link'
 link.textContent=a.name;link.onclick=()=>shot.click();heading.replaceChildren(link)
 const mini=document.createElement('img')
 mini.className='mini';mini.alt='';mini.loading='lazy';mini.src='/screens/'+coverId(a)+'390.webp'
 card.querySelector('.shot').append(mini)
 shot.onclick=e=>openDemo(a,null,e.currentTarget)
 const cta=document.createElement('span')
 cta.className='open-site';cta.textContent=t('Открыть сайт ↗','Сайтты ашу ↗');link.append(cta)
 if(!cat&&['par','aurora','sahar'].includes(a.id))card.classList.add('wide')
 $('grid').append(card)
 }
 for(const card of $('grid').children){
 const before=old.get(card.dataset.project),now=card.getBoundingClientRect()
 if(old.size&&!reduced.matches&&now.width){
 const y=before?.width?Math.max(-100,Math.min(100,before.top-now.top)):20
 card.animate([{opacity:.35,transform:'translateY('+y+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.75,.3,1)'})
 }
 }}
for(const cat of ['',...new Set(all.map(a=>a.cat))]){
 const b=document.createElement('button')
 b.textContent=cat?all.find(a=>a.cat===cat).catLabel[L]:t('Все','Барлығы')
 b.append(Object.assign(document.createElement('sup'),{textContent:all.filter(a=>!cat||a.cat===cat).length}))
 b.onclick=()=>{for(const x of $('filters').children)x.setAttribute('aria-pressed',x===b);render(cat)}
 $('filters').append(b)
}
$('filters').firstChild.click()
const form=$('editor'),frame=$('frame'),modal=$('viewer'),output=form.querySelector('output'),fields=form.elements
let current,logo,logoSeq=0
function brandStore(){
 try{const m=JSON.parse(localStorage.vx_tryon_v1||'{}');if(m&&typeof m==='object'&&!Array.isArray(m))return m}catch{}
 return {}
}
function values(){
 const data=Object.fromEntries(new FormData(form))
 try{if(new URL(data.social).protocol!=='https:')data.social=''}catch{data.social=''}
 data.name=data.name.trim()||current.name
 return {...data,logo,monogram:data.name.slice(0,2).toUpperCase()}
}
function apply(brand,preview=true){frame.contentWindow.postMessage({type:'vx:personalize',brand,preview},location.origin)}
function openDemo(a,mode,trigger){
 openerButton=trigger||document.activeElement;current=a;logoSeq++
 const stored=brandStore()[a.id]||{}
 for(const key of ['name','desc','phone','social','accent2','accent'])fields.namedItem(key).value=stored[key]||(key==='accent2'?'#252525':key==='accent'?'#9b5544':key==='name'?a.name:'')
 logo=stored.logo||null;form.querySelector('[type=file]').value='';output.value=''
 $('title').textContent=frame.title=a.name
 $('phone').textContent=mode==='mobile'?'Компьютер':'Телефон';setEditor(mode==='brand');frame.classList.toggle('mobile',mode==='mobile')
 refreshBrand(false);loadDemo($('full').href='/'+a.href.replace('index.html','')+'?lang='+L)
 modal.showModal();$('closeBtn').focus()
}
function requestClose(){
 if(!dirtyBrand||confirm(t('Закрыть без сохранения изменений?','Өзгерістерді сақтамай жабу керек пе?')))modal.close()
}
modal.oncancel=e=>{e.preventDefault();requestClose()}
$('closeBtn').onclick=requestClose
modal.onclose=()=>{logoSeq++;clearTimeout(loadTimer);frame.src='about:blank';openerButton?.focus({preventScroll:true})}
function setEditor(open){
 form.hidden=!open
 $('brand').setAttribute('aria-expanded',String(open))
 $('brand').textContent=open?t('К демо','Демоға'):t('Мой бренд','Менің брендім')
 if(open) form.querySelector('.fields').scrollTop=0;else if(modal.open)requestAnimationFrame(adaptDevice)
}
$('brand').onclick=()=>setEditor(form.hidden)
$('contact').querySelector('.btn').href=WA+'?text='+encodeURIComponent(t('Здравствуйте! Хочу обсудить разработку сайта.','Сәлеметсіз бе! Сайт жасауды талқылағым келеді.'))
$('phone').onclick=()=>{let m=frame.classList.toggle('mobile');$('phone').textContent=m?t('Компьютер','Компьютер'):'Телефон'}
form.oninput=e=>{if(e.target.type!=='file'){refreshBrand(true);apply(values())}}
form.onchange=async e=>{
 if(e.target.type!=='file')return
 const seq=++logoSeq,file=e.target.files[0]
 try{
 if(!file||file.size>6000000)throw Error()
 const prefix=new Uint8Array(await file.slice(0,12).arrayBuffer())
 const magic=String.fromCharCode(...prefix)
 const type=magic.startsWith('\x89PNG\r\n\x1a\n')?'image/png':magic.startsWith('\xff\xd8\xff')?'image/jpeg':magic.startsWith('RIFF')&&magic.endsWith('WEBP')?'image/webp':''
 if(!type||file.type&&file.type!==type)throw Error()
 const img=new Image(),url=URL.createObjectURL(file.slice(0,file.size,type))
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 const canvas=document.createElement('canvas'),ratio=Math.min(1,320/img.width,160/img.height)
 if(seq!==logoSeq)return
 canvas.width=Math.max(1,img.width*ratio);canvas.height=Math.max(1,img.height*ratio)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 logo=canvas.toDataURL('image/png');refreshBrand(true);apply(values())
 }catch(err){console.warn(err.message);output.value=t('Выберите PNG, JPG или WebP до 6 МБ','6 МБ дейін PNG, JPG немесе WebP таңдаңыз')}
}
form.onsubmit=e=>{
 e.preventDefault()
 try{const map=brandStore();map[current.id]=values();localStorage.vx_tryon_v1=JSON.stringify(map);refreshBrand(false);apply(values(),false);output.value=t('Сохранено в браузере','Браузерде сақталды')}
 catch{output.value=t('Не удалось сохранить','Сақтау мүмкін болмады')}
}
form.onreset=e=>{
 try{
 const map=brandStore();delete map[current.id];localStorage.vx_tryon_v1=JSON.stringify(map)
 if(current.id==='forma')sessionStorage.removeItem('vx_brand_forma')
 }catch{e.preventDefault();output.value=t('Нет доступа к хранилищу','Сақтау орны қолжетімсіз');return}
 logoSeq++;logo=null;apply(null,false);setTimeout(()=>{output.value=t('Сброшено','Қалпына келтірілді');fields.namedItem('name').value=current.name});loadDemo($('full').href);setTimeout(()=>refreshBrand(false))}
