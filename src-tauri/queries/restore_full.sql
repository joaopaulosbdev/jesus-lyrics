CREATE TEMP TABLE jl_restore AS SELECT json(?1) AS data;
DELETE FROM playlist_items;
DELETE FROM playlists;
DELETE FROM song_history;
DELETE FROM songs;
DELETE FROM themes;
DELETE FROM bible_verses;

INSERT INTO themes(name,style_json)
SELECT value->>'name',value FROM jl_restore,json_each(data,'$.catalog.themes');

INSERT INTO songs(id,title,artist,lyrics,notes,category,updated_at,theme_id)
SELECT s.value->>'id',s.value->>'title',s.value->>'artist',s.value->>'lyrics',s.value->>'notes',
       s.value->>'category',s.value->>'updated',t.id
FROM jl_restore,json_each(data,'$.songs') s LEFT JOIN themes t ON t.name=(s.value->>'theme');

INSERT INTO song_history(id,song_id,title,artist,played_at,source,playlist)
SELECT value->>'id',value->>'songId',value->>'title',value->>'artist',
       value->>'playedAt',value->>'source',value->>'playlist'
FROM jl_restore,json_each(data,'$.history');

INSERT INTO bible_verses(translation,book,chapter,verse,text)
SELECT value->>'translation',value->>'book',value->>'chapter',value->>'verse',value->>'text'
FROM jl_restore,json_each(data,'$.catalog.verses');

INSERT INTO playlists(id,name,is_template)
SELECT p.key+1,p.value->>'name',p.value->>'template' FROM jl_restore,json_each(data,'$.catalog.lists') p;

INSERT INTO playlist_items(playlist_id,position,type,song_id,source,duration_ms,options_json)
SELECT p.key+1,i.key,i.value->>'type',i.value->>'songId',i.value->>'source',1000*(i.value->>'seconds'),i.value
FROM jl_restore,json_each(data,'$.catalog.lists') p,json_each(p.value,'$.items') i;

INSERT OR REPLACE INTO settings(key,value_json)
SELECT 'active_theme',json_quote(json_extract(data,'$.catalog.active')) FROM jl_restore
UNION ALL SELECT 'service_roster',json_extract(data,'$.catalog.roster') FROM jl_restore
UNION ALL SELECT 'weekly_events',json_extract(data,'$.catalog.events') FROM jl_restore
UNION ALL SELECT 'operator_preferences',json_extract(data,'$.preferences') FROM jl_restore;
DROP TABLE jl_restore;
