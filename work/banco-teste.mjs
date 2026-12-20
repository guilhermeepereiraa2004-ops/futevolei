import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import {schema,insert,ranking,args,neonURL} from './resultados.mjs'
const db=new PGlite()
try{
 await db.exec(schema)
 await db.exec(schema)
 const g={id:'jogo-1',site:1,score:[7,2],players:[{nick:'Titular',team:0,pts:3},{nick:'Visitante',team:1,pts:1}]}
 await db.query(insert,args(g));await db.query(insert,args(g))
 assert.deepEqual((await db.query(ranking)).rows,[{nick:'Titular',pontos:3},{nick:'Visitante',pontos:1}])
 g.id='jogo-2';g.players.push({nick:'Parceiro',team:0,pts:3},{nick:'Amigo',team:1,pts:1})
 await db.query(insert,args(g))
 const top=(await db.query(ranking)).rows
 assert.equal(top.length,4);assert.equal(top[0].pontos,6)
 assert.throws(()=>neonURL('postgres://demo:demo@localhost/test?sslmode=require'))
 console.log('PostgreSQL local OK. Duelo, duplas, ranking e repetição do resultado.')
}finally{await db.close()}
