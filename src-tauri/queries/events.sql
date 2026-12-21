INSERT INTO settings(key,value_json) VALUES('weekly_events',?1)
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
