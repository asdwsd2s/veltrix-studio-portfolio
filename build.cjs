const f=require('fs')
const html=f.readFileSync('site/index.html','utf8').replace(/Демо-проекты<sup>18<\/sup>\|Демо-жобалар/,'Демо-проекты|Демо-жобалар')
f.writeFileSync('site/index.html',html)
f.writeFileSync('site/studio.js','const works='+JSON.stringify(require('./works.json'))+';\n'+f.readFileSync('main.js','utf8'))
f.writeFileSync('site/robots.txt','User-agent: *\nDisallow: /admin-demo/\n')
f.mkdirSync('dist',{recursive:true})
const changes=[]
for(const path of f.readdirSync('site',{recursive:true})){
 const from='site/'+path,to='dist/'+path,old='../templates-publish/'+path
 if(f.statSync(from).isDirectory()){f.mkdirSync(to,{recursive:true});continue}
 const bytes=f.readFileSync(from)
 f.writeFileSync(to,bytes)
 if(!f.readFileSync(to).equals(bytes))throw Error(path)
 if(!f.existsSync(old)||!f.readFileSync(old).equals(bytes))changes.push(path)
}
f.writeFileSync('changes.txt',changes.join('\n'))
const base = new URL(process.env.SITE_URL || 'https://madebyvelrtix.web.app').origin
const urls = ['/', '/kz/', ...require('./works.json').map(a=>'/'+a.href.replace('index.html',''))]
const schema = {
 '@context':'https://schema.org', '@type':'ProfessionalService',
 name:'VELTRIX STUDIO', url:base+'/', image:base+'/cover.jpg',
 areaServed:'KZ', sameAs:['https://www.instagram.com/veltrixstudio.kz/']
}
f.mkdirSync('dist/kz',{recursive:true})
for(const kz of [false,true]){
 const url=base+(kz?'/kz/':'/')
 const title=kz?'VELTRIX STUDIO — Қазақстанда сайт жасау':'VELTRIX STUDIO — разработка сайтов в Казахстане'
 const description=kz?'Бизнеске арналған сайттар. 18 демо-жобаны ашып, өз брендіңізді сынаңыз.':'Сайты для бизнеса в Казахстане. Откройте 18 интерактивных демо и примерьте свой бренд.'
 const head=`<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${base}/">
<link rel="alternate" hreflang="kk" href="${base}/kz/">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${base}/cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fff6e9">
<link rel="apple-touch-icon" href="/touch.png">
<script type="application/ld+json">${JSON.stringify(schema)}</script>`
 const page=html.replace(/<title>[\s\S]*?(?=<link rel="icon")/,head)
  .replace('lang="ru"',kz?'lang="kk"':'lang="ru"')
  .replace(/>([^<>|]*)\|([^<>|]*)</g,(_,ru,kk)=>'>'+(kz?kk:ru)+'<')
 f.writeFileSync(kz?'dist/kz/index.html':'dist/index.html',page)
}
const entries=urls.map(path=>'<url><loc>'+base+path+'</loc></url>').join('\n')
f.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries+'</urlset>')
f.writeFileSync('dist/robots.txt','User-agent: *\nDisallow: /admin-demo/\nSitemap: '+base+'/sitemap.xml\n')