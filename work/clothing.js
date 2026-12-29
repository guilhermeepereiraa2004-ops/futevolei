import * as T from 'three'

// Rigid decorations used to take one draw per piece in both the main and
// shadow passes. Give each vertex 100% weight on its original parent bone.
// The body already uploads these exact transforms for every pose.
export function rigidClothing(body,bones,materials,legs){
 const parts=[],indices=[]
 let count=0
 bones.forEach((bone,j)=>{
  for(const mesh of bone.children.slice()){
   if(!mesh.isMesh||!materials.includes(mesh.material))continue
   const {index,attributes}=mesh.geometry
   for(const i of index.array)indices.push(i+count)
   mesh.updateMatrix()
   parts.push({mesh,j,start:count,thigh:legs.some(l=>l.thigh===bone)})
   count+=attributes.position.count
   bone.remove(mesh)
  }
 })
 const geometry=new T.BufferGeometry()
 const attribute=(name,size,Type=Float32Array)=>{
  const value=new T.BufferAttribute(new Type(count*size),size)
  geometry.setAttribute(name,value)
  return value
 }
 const position=attribute('position',3),normal=attribute('normal',3),color=attribute('color',3)
 const joints=attribute('skinIndex',4,Uint8Array),weights=attribute('skinWeight',4,Uint8Array)
 geometry.setIndex(indices)
 const clothing=new T.SkinnedMesh(geometry,new T.MeshStandardMaterial({
  vertexColors:true,roughness:materials[0].roughness
 }))
 clothing.name='Uniforme'
 clothing.bind(body.skeleton,body.bindMatrix)
 clothing.boundingSphere=body.boundingSphere
 clothing.frustumCulled=false
 clothing.castShadow=true
 body.parent.add(clothing)
 const local=new T.Matrix4(),normals=new T.Matrix3(),v=new T.Vector3()
 let previous
 function fit(ratio){
  for(const {mesh,j,start,thigh} of parts){
   const src=mesh.geometry.attributes,tint=mesh.material.color
   const reshape=previous===undefined||thigh&&ratio!==previous
   if(reshape){
    if(thigh){mesh.scale.y=ratio;mesh.updateMatrix()}
    local.copy(body.skeleton.boneInverses[j]).invert().multiply(mesh.matrix)
    normals.getNormalMatrix(local)
   }
   for(let i=0;i<src.position.count;i++){
    const k=start+i
    color.setXYZ(k,tint.r,tint.g,tint.b)
    if(!reshape)continue
    v.fromBufferAttribute(src.position,i).applyMatrix4(local).toArray(position.array,k*3)
    v.fromBufferAttribute(src.normal,i).applyNormalMatrix(normals).toArray(normal.array,k*3)
    joints.setX(k,j);weights.setX(k,1)
   }
  }
  if(previous!==ratio)position.needsUpdate=normal.needsUpdate=true
  color.needsUpdate=true
  previous=ratio
 }
 fit(1)
 return fit
}
