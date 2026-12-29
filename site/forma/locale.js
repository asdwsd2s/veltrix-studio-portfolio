(()=>{
 if(new URLSearchParams(location.search).get('lang')!=='kz')return
 document.documentElement.lang='kk'
 const dict=new Map(window.formaKK)
 function translate(root){
 const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(nodes.nextNode()){
 const n=nodes.currentNode,key=n.data.trim()
 if(dict.has(key)&&!n.parentElement.closest('script,style,svg'))n.data=n.data.replace(key,dict.get(key))
 }
 for(const el of root.querySelectorAll('[alt],[placeholder],[aria-label],[title]'))for(const attr of ['alt','placeholder','aria-label','title']){
 const key=el.getAttribute(attr)
 if(dict.has(key))el.setAttribute(attr,dict.get(key))
 }
 for(const a of root.querySelectorAll('a[href]')){
 const u=new URL(a.href)
 if(u.hostname==='wa.me'){u.searchParams.set('text','Сәлеметсіз бе! ФОРМА бюросының жобасын талқылағым келеді.');a.href=u;continue}if(u.origin!==location.origin)continue
 if(u.pathname==='/index.html')a.href='/kz/'+u.hash
 else{u.searchParams.set('lang','kz');a.href=u}
 }
 }
 translate(document.documentElement)
 const grid=document.querySelector('#grid')
 if(grid)new MutationObserver(()=>translate(grid)).observe(grid,{childList:true})
 const meta=document.querySelector('meta[name="description"]')
 if(meta)meta.content=document.title+' · Алматыдағы интерьер дизайны бюросы'
})()
