import {Mesh} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Bake rigid parts into their common parent's space. Only use for meshes
// sharing the same material, shadow flags, and visibility for their lifetime.
export function joinFixed(parts){
 const {parent,material,castShadow,receiveShadow}=parts[0]
 const geometry=mergeGeometries(parts.map(part=>{
  part.updateMatrix()
  return part.geometry.clone().applyMatrix4(part.matrix)
 }))
 const combined=new Mesh(geometry,material)
 combined.castShadow=castShadow
 combined.receiveShadow=receiveShadow
 combined.matrixAutoUpdate=false
 parent.remove(...parts)
 parent.add(combined)
 return combined
}
