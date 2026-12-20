CREATE TABLE IF NOT EXISTS mare6_partidas (
 id text PRIMARY KEY, fim timestamptz NOT NULL DEFAULT now(),
 local_id smallint NOT NULL CHECK(local_id BETWEEN 0 AND 6),
 a integer NOT NULL CHECK(a BETWEEN 0 AND 998),
 b integer NOT NULL CHECK(b BETWEEN 0 AND 998),
 elenco jsonb NOT NULL CHECK(jsonb_array_length(elenco) IN (2,4))
);
