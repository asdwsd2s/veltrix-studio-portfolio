import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
global.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const alloy=new T.MeshStandardMaterial({name:'Titanium',metalness:.92,roughness:.48,color:0x979692})
const polished=new T.MeshStandardMaterial({name:'DiamondCut',metalness:1,roughness:.135,color:0xeae9e6})
const inlay=new T.MeshStandardMaterial({name:'Graphite',metalness:.82,roughness:.38,color:0x232221})
// Cross section of the milled billet. Raised crown, polished shoulder and recessed side seam.
const profile=[[-4.55,2.8],[-4.47,3.22],[-4.2,3.59],[-3.82,3.76],[-3.18,3.89],[-1.55,4.06],[0,4.12],[1.55,4.06],[3.18,3.89],[3.82,3.76],[4.2,3.59],[4.47,3.22],[4.55,2.8],[4.55,.2],[4.42,.05],[4.42,-.45],[4.55,-.6],[4.55,-2.85],[4.42,-3.25],[3.87,-3.7],[-3.87,-3.7],[-4.42,-3.25],[-4.55,-2.85],[-4.55,-.6],[-4.42,-.45],[-4.42,.05],[-4.55,.2]]
const group=new T.Group()
for(let i=0;i<4;i++){
 const geo=new T.BufferGeometry(),p=[],uv=[],indices=[[],[],[]],N=profile.length
 const levels=[[-1,.82],[-.994,.91],[-.98,.98],...Array.from({length:17},(_,j)=>[(j/8-1)*.958,1]),[.98,.98],[.994,.91],[1,.82]]
 for(const [t,r] of levels){
 const angle=(i%2?1:-1)*(.16*t+.1*Math.sin(t*Math.PI))
 for(const [x,z] of profile){
 const a=(x*Math.cos(angle)-z*Math.sin(angle))*r,b=(z*Math.cos(angle)+x*Math.sin(angle))*r
 p.push(a,t*17,b+1.05*(1-t*t));uv.push((a+5)/10,(t+1)/2)
 }
 }
 for(let j=1;j<levels.length;j++)for(let k=0;k<N;k++){
 const a=(j-1)*N+k,b=(j-1)*N+(k+1)%N
 const m=j<4||j>levels.length-4?1:k>=3&&k<9?0:[12,13,14,15,16,19,22,23,24,25,26].includes(k)?2:1
 indices[m].push(a,b,a+N,b,b+N,a+N)
 }
 const end=(levels.length-1)*N
 for(let k=1;k<N-1;k++)indices[2].push(0,k+1,k,end,end+k,end+k+1)
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices.flat());geo.computeVertexNormals()
 let start=0
 indices.forEach((array,m)=>{geo.addGroup(start,array.length,m);start+=array.length})
 const mesh=new T.Mesh(geo,[alloy,polished,inlay]);mesh.name=['Vleft','Vright','Xunder','Xover'][i]
 mesh.position.fromArray([[-21,0,-1],[-9,0,1],[13,0,-4.4],[13,0,4.4]][i])
 mesh.rotation.z=[.372,-.372,-.55,.55][i]
 group.add(mesh)
}
fs.writeFileSync('site/vx.glb',Buffer.from(await new GLTFExporter().parseAsync(group,{binary:true})))
