import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const metal=document.querySelector('#metal'), anatomy=document.querySelector('#anatomy')
const canvas=document.createElement('canvas')
const probe=document.createElement('canvas').getContext('webgl2')
const info=probe?.getExtension('WEBGL_debug_renderer_info')
const software=info&&/swiftshader|llvmpipe|software/i.test(probe.getParameter(info.UNMASKED_RENDERER_WEBGL))
probe?.getExtension('WEBGL_lose_context')?.loseContext()
const context=canvas.getContext('webgl2',{alpha:true,antialias:!software})
if(context)start()
async function start(){
const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
const model=(await new GLTFLoader().loadAsync('/vx.glb')).scene.children[0]
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,300)
const studio=document.createElement('canvas')
studio.width=1024;studio.height=512
const c=studio.getContext('2d')
const g=c.createLinearGradient(0,0,0,512)
for(const [k,color] of [[0,'#fff'],[.21,'#aaa9a5'],[.36,'#222'],[.49,'#fafafa'],[.51,'#111'],[.68,'#191817'],[.81,'#dedbd3'],[1,'#353535']])g.addColorStop(k,color)
c.fillStyle=g;c.fillRect(0,0,1024,512)
for(const x of [20,300,540,890]){c.fillStyle='white';c.fillRect(x,30,70,340);c.fillStyle='#080808';c.fillRect(x+71,0,48,460)}
const env=new T.CanvasTexture(studio)
env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
scene.environment=env;scene.environmentIntensity=2.15
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.15
const loader=new T.TextureLoader(),lang=document.documentElement.lang==='kk'?'kz':'ru'
const grain=loader.load('/titanium.webp')
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1,2.5)
model.traverse(o=>{
 if(o.material?.name==='Titanium'){
 o.material.roughnessMap=grain
 o.material.bumpMap=grain
 o.material.bumpScale=.024
 }
})
for(const [x,y,z,intensity] of [[-5,8,4,3.1],[6,-2,-3,4.6],[3,1,6,.95]]){
 const light=new T.DirectionalLight(0xfff9f0,intensity)
 light.position.set(x,y,z);scene.add(light)
}
scene.add(model)
const target=new T.Vector3()
const rest=model.children.map(o=>[o.position.clone(),o.rotation.z])
const rails=[[-26,0,0,0],[0,-16.4,0,Math.PI/2],[0,16.4,0,-Math.PI/2],[26,0,0,0]]
const plates=new T.Group()
scene.add(plates)
const face=(w,h,src,parent=plates)=>{
 const map=src?loader.load(src,()=>paint()):null
 if(map)map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:map?0xffffff:0xf3ecdf,transparent:true,toneMapped:false,depthWrite:false}))
 parent.add(m);return m
}
const steel=new T.MeshStandardMaterial({color:0x767673,metalness:.92,roughness:.24})
const slab=(w,h,d)=>{
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),steel)
 plates.add(m);return m
}
const display=face(51.6,32.25,'/screens/forma'+lang+'0.webp',model)
display.position.z=.7
const shell=slab(52.6,33.1,1),base=face(52,32.5),wire=face(52,32.5,'/wire.svg')
shell.position.z=-.6
wire.position.z=.1
const layers=[]
let phone,phoneCase
function loadPlates(){
 if(layers.length)return
 for(let i=0;i<3;i++)layers.push(face(52,32.5,'/screens/plate'+lang+i+'.webp'))
 phoneCase=slab(12.8,27.6,1.25)
 phone=face(12,26.8,'/screens/forma'+(lang==='kz'?'kz':'')+'390.webp')
}
let dest,raf=0,age=0,last=0,x=0,y=0,tx=0,ty=0,progress=0,zoom=0,alive=true,quality=software?.78:Math.min(1.5,devicePixelRatio)
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const controller=new AbortController(),opts={signal:controller.signal}
const viewer=document.querySelector('#viewer')
function size(){
 if(!dest)return
 const w=dest.clientWidth,h=dest.clientHeight
 renderer.setPixelRatio(quality);renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 paint()
}
function paint(){
 if(!dest||!alive||document.hidden||viewer.open)return
 const hero=dest===metal
 const smooth=T.MathUtils.smoothstep
 plates.visible=!hero;model.visible=hero
 if(hero){
 const reveal=smooth(age,.22,1.22),fold=smooth(zoom,.025,.41),finish=smooth(zoom,.25,.5)
 display.visible=fold>.36
 display.material.opacity=smooth(fold,.36,.96)
 display.scale.y=Math.max(.002,smooth(fold,.36,.95))
 for(let i=0;i<4;i++){
 const piece=model.children[i],rail=rails[i],origin=rest[i]
 const f=smooth(zoom,.025+i*.014,.37+i*.014)
 piece.position.copy(origin[0])
 piece.position.x+=(i<2?-1:1)*3.2*(1-reveal)
 piece.position.z+=(i%2?1:-1)*4*(1-reveal)
 piece.position.lerp(target.fromArray(rail),f)
 piece.position.z+=Math.sin(f*Math.PI)*(i%2?4:-4)
 piece.rotation.set(.28*(1-reveal)*(1-f),Math.sin(f*Math.PI)*(i%2?1:-1)*.82,(1-f)*origin[1]+f*rail[3])
 piece.scale.set(1-.88*f,1+(i===1||i===2?.53:0)*f,1-.86*f)
 }
 model.rotation.set((.24+y*.26+.08*Math.sin(age*.55))*(1-fold),(-.47+x*.42+.12*Math.sin(age*.61))*(1-fold),(-.14+.04*Math.sin(age*.43))*(1-fold))
 camera.position.z=(116+8*(1-reveal)-14*finish)/Math.min(camera.aspect,1.34)*1.1
 scene.environmentRotation.y=1.1+Math.sin(age*.49)*.45+x*.6+fold*.85
 }else{
 loadPlates()
 const b=smooth(progress,.68,.98)
 camera.position.z=(105-13*b)/Math.min(camera.aspect,1.4)*1.29
 plates.rotation.set(.39*(1-b),-.49*(1-b)-.075,-.105*(1-b))
 plates.position.x=-2*b
 wire.material.opacity=1-smooth(progress,.13,.44)
 layers.forEach((m,i)=>{
 const arrive=smooth(progress,.08+i*.14,.28+i*.14)
 const seat=smooth(progress,.45+i*.07,.66+i*.07)
 m.material.opacity=arrive
 m.position.set((1-arrive)*9,((1-seat)*(1+i)*1.5)-(1-arrive)*7,.22+i*.13+(1-seat)*(3+i*3.8))
 m.rotation.y=(1-seat)*(.08+i*.04)
 })
 phoneCase.visible=phone.visible=b>.001
 phoneCase.position.set(38-14*b,-4,6)
 phone.position.copy(phoneCase.position);phone.position.z+=.655
 phoneCase.scale.setScalar(b);phone.scale.setScalar(b)
 }
 renderer.render(scene,camera)
 dest.classList.add('rendered')
}
let slow=0
function animate(now){
 raf=0
 if(!dest||dest!==metal||document.hidden||!alive||viewer.open)return
 const dt=last?(now-last)/1000:0;last=now
 if(dt>.024&&++slow>=18&&quality>.56){quality=Math.max(.56,quality*.79);slow=0;size()}
 age+=Math.min(dt,.5);x+=(tx-x)*.08;y+=(ty-y)*.08
 paint();raf=requestAnimationFrame(animate)
}
function activate(){
 const next=innerWidth<=900||document.hidden||viewer.open||motion.matches?null:metal.getBoundingClientRect().bottom>0?metal:anatomy.getBoundingClientRect().top<innerHeight&&anatomy.getBoundingClientRect().bottom>0?anatomy:null
 if(next===dest)return
 dest?.classList.remove('rendered');dest=next
 cancelAnimationFrame(raf);last=0
 if(dest){dest.append(canvas);size();if(dest===metal)raf=requestAnimationFrame(animate)}
 else canvas.remove()
}
const triggers=[ScrollTrigger.create({trigger:'#home',start:'top top',end:'bottom top',onUpdate:s=>{zoom=s.progress}}),ScrollTrigger.create({trigger:'.process',start:'top 28%',end:'bottom 64%',onUpdate:s=>{progress=s.progress;paint()}})]
const mo=new MutationObserver(activate)
mo.observe(viewer,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',activate,opts)
motion.addEventListener('change',activate,opts)
window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},opts)
window.addEventListener('scroll',activate,{...opts,passive:true})
window.addEventListener('resize',()=>{activate();size()},opts)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;dest?.classList.remove('rendered')},opts)
canvas.addEventListener('webglcontextrestored',()=>{alive=true;dest=null;activate()},opts)
window.addEventListener('pagehide',e=>{
 if(e.persisted)return
 controller.abort();mo.disconnect();cancelAnimationFrame(raf)
 triggers.forEach(t=>t.kill())
 scene.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}})
 grain.dispose();env.dispose();renderer.dispose()
},opts)
activate()
}
