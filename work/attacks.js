// One vocabulary for the keyboard, touch menu, training and live feedback.
export const moves=['Saque','Peito','Cabeça','Coxa','Chapa','Shark','Cabeçada','Rasgada','Pingo','Porrada de meio','Diagonal curta','Paralela','Pingo paraguaio','Shark à esquerda','Shark à direita','Shark curto','Largada de ombro','Voo da Águia']
export const EAGLE=moves.indexOf('Voo da Águia')
export const isShark=n=>n===5||n>=13&&n<=15
export const footAttack=n=>isShark(n)||n===EAGLE
export const shortcuts=['Espaço','Shift + Z','Shift + X','Shift + C','Shift + V','X','Z','F','Z + ↓','Z + ↑','Z + ↓ + ←/→','Z + ←/→','Z + ↓ ↓','X + ←','X + →','X + ↓','C','V']
export const tricks={KeyY:'Simular levantamento'}
export const comboShots=new Map([8,9,10,11,12,13,14,15].map(n=>['Attack'+n,n]))
// The touch buttons, gamepad and network protocol keep their action IDs.
const baseAttacks=[{id:6,key:'KeyX'},{id:5,key:'KeyB'},{id:16,key:'KeyT'},{key:'KeyY',id:EAGLE}]
export const directionalKeys=baseAttacks.map(a=>a.key)
export const attackBindings=new Map(baseAttacks.map(a=>['Key'+(a.shortcut||shortcuts[a.id]),a.key]))
export const aimKey=k=>comboShots.has(k)||directionalKeys.includes(k)||k==='KeyE'||k==='KeyR'
export function arrowVector(keys){
 const h=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 const v=Number(!!keys.ArrowDown)-Number(!!keys.ArrowUp)
 return {h,v}
}
// Classify the target without snapping the cursor to a preset.
export function directedShot(key,x,z,contactX){
 const short=z>=-3.45
 if(key==='KeyB')return short?15:x< -1.2?13:x>1.2?14:5
 const cross=Math.abs(contactX)<.25||x*contactX<0
 if(short)return Math.abs(x)>=1.75&&cross?10:8
 if(Math.abs(x)<=1.15)return 9
 if(!cross&&Math.abs(x)>=1.8&&z<=-4.5)return 11
 return 6
}
export const attacks=[...baseAttacks.slice(0,3),...[8,12,9,10,11,15,13,14].map(id=>({id,key:'Attack'+id})),baseAttacks[3]]
 .map(a=>({...a,label:moves[a.id]||tricks[a.key],shortcut:a.shortcut||shortcuts[a.id]}))

