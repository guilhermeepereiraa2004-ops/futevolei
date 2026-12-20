export const pairs=['Felipe / Indio','Gui BSB / Tavinho','Michel / Sandrey','Arthur / Dudu','Beguinha / Iago Porto','Pedrinho / Renan Magnago','Giovane / Davi','Murilo / Preto Mágico','Marcola / Tavinho BA','Vitinho / Rafa Longo','Brisa / Neguebinha','Matteus / Paulinho','Juka / Bryan','Dudu Andrade / Scarpelli','Amaury / Nykolas','Biel / Thierry']
export const events=[
 ['Resenha do bairro',6,0,90],['Copa amadora',3,0,160],['Desafio intermediário',2,0,280],['Estação Open',1,2,460],['Brasil Open',0,4,700],['TAFC',3,1,950],['Masters de Miami',5,0,1250],['Mundial',4,3,1850]]
export const attrs=['Recepção','Levantamento','Cabeceio','Shark','Impulsão','Velocidade','Defesa','Precisão']
export const clean=x=>String(x||'').replace(/[^\p{L}\p{M}0-9 ._-]/gu,'').trim().slice(0,14)
export const player=i=>({name:i?'Davi':'Caio',alias:'',cm:180,build:0,tone:i%4,color:0,curls:i%2?0:1,beard:0,gear:0,ink:i%2?0:1,kit:0,suit:0,left:0,cheer:i%2,skills:[80,80,80,80,80,80,80,80]})
const blank=()=>({duo:[player(0),player(1)],event:0,round:0,coins:0,stars:0,points:0,world:0,won:0,played:0,season:1,partner:0,log:[]})
const key='mare.circuito.4'
export function loadCareer(){
 try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data&&data.duo?.length===2&&events[data.event]){
 for(let p of data.duo){p.name=clean(p.name)||'Atleta';p.alias=clean(p.alias)}
 return data
 }
 }catch{}
 return blank()
}
export function save(data){
 try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
export function reward(data,win){
 const [name,,cup,prize]=events[data.event],final=!cup||data.round===2
 const advance=win&&final
 const sponsor=data.won>=5?350:data.won>=2?120:0
 const cash=Math.round(prize*(win?final?3:1:.25))+sponsor
 const points=win?(final?prize:Math.round(prize*.35)):15
 data.played++;data.coins+=cash;data.stars+=win?3:1;data.points+=points
 if(data.event>=6)data.world+=points
 data.log.unshift([name,win,cash,points]);data.log.length=Math.min(5,data.log.length)
 if(advance){data.won++;data.event=(data.event+1)%events.length;if(!data.event)data.season++}
 data.round=win&&!final?data.round+1:0
 return 'R$ '+cash+' em prêmios e patrocínio · +'+points+' no ranking · +'+(win?3:1)+' de treino'
}
