INSERT INTO themes(name,style_json) VALUES(json_extract(?1,'$.name'),?1)
ON CONFLICT(name) DO UPDATE SET style_json=excluded.style_json;
INSERT INTO settings(key,value_json) VALUES('active_theme',json_quote(json_extract(?1,'$.name')))
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
