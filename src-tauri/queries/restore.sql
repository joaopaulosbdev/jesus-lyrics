INSERT INTO themes(name,style_json)
SELECT json_extract(value,'$.name'),value FROM json_each(?1,'$.themes') WHERE 1
ON CONFLICT(name) DO UPDATE SET style_json=excluded.style_json;
INSERT INTO settings(key,value_json) VALUES('active_theme',json_quote(json_extract(?1,'$.active')))
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
INSERT INTO settings(key,value_json) VALUES('operator_preferences',json_extract(?1,'$.preferences'))
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
