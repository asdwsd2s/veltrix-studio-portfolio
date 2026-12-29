$('phone').onclick=()=>frame.classList.add('mobile')
$('desktop').onclick=()=>{
 frame.classList.remove('mobile')
 if(innerWidth<=900)setEditor(false)
 adaptDevice()
}
for(const el of document.querySelectorAll('[data-example]'))el.onclick=()=>openDemo(all.find(a=>a.id===el.dataset.example),null,el)
$('copyContact').onclick=async()=>{
 const out=document.querySelector('.copyline output')
 try{await navigator.clipboard.writeText('+77471551501');out.textContent=t('Скопировано','Көшірілді')}
 catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.copyline span'));getSelection().removeAllRanges();getSelection().addRange(range);out.textContent=t('Скопируйте выделенный номер','Белгіленген нөмірді көшіріңіз')}
}
for(const el of [$('lang'),$('dock-lang')])el.setAttribute('aria-label',t('RU / ҚАЗ — Қазақша','RU / ҚАЗ — Русский'))
$('demo-price').setAttribute('aria-label',t('Новая цена в тенге','Жаңа баға, теңге'))
$('full').setAttribute('aria-label',t('Открыть в новой вкладке','Жаңа қойындыда ашу'))
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)requestClose()
})


const brandName=fields.namedItem('name'),brandPhone=fields.namedItem('phone')
function validateBrand(){
 brandName.setCustomValidity(brandName.value.trim()?'':t('Введите название','Атауын жазыңыз'))
 const digits=brandPhone.value.replace(/\D/g,'')
 brandPhone.setCustomValidity(!brandPhone.value||(/^[+()0-9 .-]+$/.test(brandPhone.value)&&digits.length>=7&&digits.length<=15)?'':t('Введите от 7 до 15 цифр','7–15 цифр енгізіңіз'))
}
form.addEventListener('input',validateBrand)
form.addEventListener('reset',()=>setTimeout(validateBrand))
modal.addEventListener('close',()=>{brandName.setCustomValidity('');brandPhone.setCustomValidity('')})
