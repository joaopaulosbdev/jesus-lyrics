INSERT INTO settings(key,value_json) VALUES('operator_preferences',json_extract(?1,'$.preferences'))
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
