// One record per completed round. All values come through parameters.
export const schema=`CREATE TABLE IF NOT EXISTS mare6_partidas (
 id text PRIMARY KEY, fim timestamptz NOT NULL DEFAULT now(),
 local_id smallint NOT NULL CHECK(local_id BETWEEN 0 AND 6),
 a integer NOT NULL CHECK(a BETWEEN 0 AND 998),
 b integer NOT NULL CHECK(b BETWEEN 0 AND 998),
 elenco jsonb NOT NULL CHECK(jsonb_array_length(elenco) IN (2,4))
)`
export const insert=`INSERT INTO mare6_partidas (id,local_id,a,b,elenco) VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT(id) DO NOTHING`
export const args=g=>[g.id,g.site,...g.score,JSON.stringify(g.players)]
export const ranking=`SELECT p->>'nick' AS nick, sum((p->>'pts')::integer)::int AS pontos
 FROM mare6_partidas CROSS JOIN LATERAL jsonb_array_elements(elenco) p
 GROUP BY 1 ORDER BY 2 DESC,1 ASC LIMIT 10`
export function neonURL(raw){
 const u=new URL(raw)
 if(!['postgres:','postgresql:'].includes(u.protocol)||!u.hostname.endsWith('.neon.tech')||!u.password||!['require','verify-full'].includes(u.searchParams.get('sslmode')))throw Error('Use a conexão TLS do Neon.')
 return raw
}
