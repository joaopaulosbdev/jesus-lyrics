INSERT INTO songs(title,artist,lyrics,notes)
SELECT value->>'title',value->>'artist',value->>'lyrics',value->>'notes'
FROM json_each(?1,'$.songs') ORDER BY key;
