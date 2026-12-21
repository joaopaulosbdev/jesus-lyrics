SELECT coalesce((SELECT value_json FROM settings WHERE key='operator_preferences'),'{}');
