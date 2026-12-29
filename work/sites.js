// Venue IDs are part of room snapshots. Keep the remaining IDs stable.
export const places=Object.freeze({
 0:'Copacabana · pôr do sol',
 2:'Ipanema · manhã',
 3:'Salvador · Barra',
 4:'Dubai · arena',
 5:'Miami Beach',
 6:'Clube · fim de tarde'
})
export function siteId(value){
 if(value===1)return 6 // Retired venue in older rooms.
 return Number.isInteger(value)&&Object.hasOwn(places,value)?value:0
}
