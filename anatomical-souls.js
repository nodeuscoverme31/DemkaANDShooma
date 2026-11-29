import * as T from "three";
let packagePromise;
async function resources(){return packagePromise??=(async()=>{
 const H=await import("https://esm.sh/humanforge@0.8.1/human?external=three");
 const pkg=await H.loadHumanPackage("https://cdn.jsdelivr.net/gh/abdulrehman043/humanforge@v0.5.0/assets/human",{fetch:async url=>{const r=await fetch(url);if(!r.ok)throw Error("Avatar asset "+r.status);return r.arrayBuffer()}});
 return {H,pkg};})().catch(e=>{packagePromise=null;throw e})}
export async function fitLocalPhoto(file,gender){const {pkg}=await resources();const {createSelfieFitter}=await import("https://esm.sh/humanforge@0.8.1/human/selfie?external=three");const fitter=await createSelfieFitter({delegate:"CPU"});try{const r=await fitter.fit(pkg,file,{hints:{gender}});return Object.fromEntries(Object.entries(r.config.detail||{}).filter(([k,v])=>typeof v==="number"&&Number.isFinite(v)).map(([k,v])=>[k,Math.max(-1,Math.min(1,v))]))}finally{fitter.close()}}
export async function loadAnatomicalSouls(souls,details=[]){const {H,pkg}=await resources();
 const results=[];
 for(const [i,s] of souls.entries()){
 const config={...H.DEFAULT_HUMAN,gender:i===0?1:0,detail:details[i]||{}};
 const shape=H.evaluateShape(pkg,config),map=pkg.body.attributes._MH.array,idx=pkg.body.index;
 const geo=new T.BufferGeometry(),p=new Float32Array(map.length*3);
 for(let j=0;j<map.length;j++)for(let k=0;k<3;k++)p[j*3+k]=shape[map[j]*3+k];
 geo.setAttribute("position",new T.BufferAttribute(p,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeBoundingBox();
 const box=geo.boundingBox,center=box.getCenter(new T.Vector3()),factor=66/(box.max.y-box.min.y);
 if(!Number.isFinite(factor)||factor<=0)throw Error("Invalid human geometry");
 const {MeshSurfaceSampler}=await import("three/addons/math/MeshSurfaceSampler.js");
 const mesh=new T.Mesh(geo),sampler=new MeshSurfaceSampler(mesh).build(),v=new T.Vector3(),points=new Float32Array(22000*3);
 for(let j=0;j<22000;j++){sampler.sample(v);v.sub(center).multiplyScalar(factor);points.set([v.x,v.y-6,v.z],j*3)}
 const next=new T.BufferGeometry();next.setAttribute("position",new T.BufferAttribute(points,3));geo.dispose();mesh.material.dispose();results.push([s,next]);
 }
 for(const [s,next] of results){s.body.geometry.dispose();s.body.geometry=next;s.mat.size=.48}
}
