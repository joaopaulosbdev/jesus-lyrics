INSERT INTO settings(key,value_json) VALUES('service_roster',?)
ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json;
