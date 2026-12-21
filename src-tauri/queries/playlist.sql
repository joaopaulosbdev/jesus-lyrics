INSERT INTO playlists(name,is_template)
SELECT json_extract(?1,'$.name'),json_extract(?1,'$.template')
WHERE NOT EXISTS(SELECT 1 FROM playlists WHERE name=json_extract(?1,'$.name'));
UPDATE playlists SET is_template=json_extract(?1,'$.template') WHERE name=json_extract(?1,'$.name');
DELETE FROM playlist_items WHERE playlist_id=(SELECT id FROM playlists WHERE name=json_extract(?1,'$.name'));
INSERT INTO playlist_items(playlist_id,position,type,song_id,source,duration_ms,options_json)
SELECT (SELECT id FROM playlists WHERE name=json_extract(?1,'$.name')),
  key,value->>'type',value->>'songId',value->>'source',1000*(value->>'seconds'),value
FROM json_each(?1,'$.items');
