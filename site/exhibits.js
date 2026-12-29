// This timeline is shared between the live gallery and the HyperFrames compositions.
window.exhibit=function(id,box,imgs){
 const tl=gsap.timeline({paused:true,defaults:{ease:'power3.inOut'}})
 const [hero,listing,action]=imgs
 const panel=id==='basa'||id==='mera'
 const ux={forma:[22,66],tau:[26,65],basa:[13,73],mera:[87,17],denta:[44,68],detail:[86,47]}
 const [x,y]=ux[id]
 tl.to(hero,{opacity:1,duration:.24},0)
 .fromTo(box,{transformPerspective:1200,rotationY:-5,rotationX:2},{rotationY:0,rotationX:0,duration:1.28},0)
 .to(hero,{yPercent:-16,duration:.86},.95)
 .fromTo(listing,{opacity:1,yPercent:100},{opacity:1,yPercent:0,immediateRender:false,duration:.86},.95)
 if(panel){
 const shade=action.cloneNode()
 box.appendChild(shade)
 tl.set(shade,{clipPath:'inset(0 40% 0 0)'},2.65)
 .to(shade,{opacity:1,duration:.52},2.65)
 .fromTo(action,{opacity:1,xPercent:41,clipPath:'inset(0 0 0 59%)'},{xPercent:0,opacity:1,duration:.69,immediateRender:false},2.67)
 .to(action,{xPercent:41,duration:.54},5.35)
 .to(shade,{opacity:0,duration:.52},5.35)
 }else if(id==='detail'){
 tl.fromTo(action,{opacity:1,clipPath:'inset(0 0 0 100%)'},{opacity:1,clipPath:'inset(0 0 0 0%)',duration:1.8,immediateRender:false},2.28)
 }else if(id==='tau'){
 const menu=action.cloneNode()
 box.appendChild(menu)
 tl.set(menu,{clipPath:'inset(29% 27% 28% 27%)'},2.58)
 .to(listing,{filter:'brightness(.32)',duration:.42},2.48)
 .fromTo(menu,{scale:.82,yPercent:8},{scale:1,yPercent:0,opacity:1,duration:.57,immediateRender:false},2.58)
 .to(action,{opacity:1,duration:.32},3.06)
 .to(menu,{opacity:0,duration:.18},3.42)
 }else{
 tl.fromTo(action,{opacity:1,clipPath:'circle(0% at '+x+'% '+y+'%)'},{opacity:1,clipPath:'circle(135% at '+x+'% '+y+'%)',immediateRender:false,duration:1.04},2.57)
 }
 tl.to([listing,action],{opacity:0,duration:.6},5.65)
 .to(hero,{opacity:0,duration:.6,yPercent:0},5.65)
 .to(box,{rotationX:0,rotationY:0,clearProps:'transform',duration:.24},6.01)
 return tl
}
