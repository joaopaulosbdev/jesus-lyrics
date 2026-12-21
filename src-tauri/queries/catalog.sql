SELECT json_object(
  'roster',json(coalesce((SELECT value_json FROM settings WHERE key='service_roster'),
    '{"members":[],"roles":[],"services":[]}')),
  'events',json(coalesce((SELECT value_json FROM settings WHERE key='weekly_events'),'[]')),
  'verses',json((SELECT json_group_array(json_object(
    'translation',translation,'book',book,'chapter',chapter,'verse',verse,'text',text
  )) FROM (SELECT * FROM bible_verses ORDER BY translation,book,chapter,verse))),
  'themes',json((SELECT json_group_array(json(style_json)) FROM themes)),
  'active',(SELECT json_extract(value_json,'$') FROM settings WHERE key='active_theme'),
  'lists',json((SELECT json_group_array(json_object(
    'name',p.name,'template',p.is_template,
    'items',json((SELECT json_group_array(json(options_json)) FROM
      (SELECT options_json FROM playlist_items WHERE playlist_id=p.id ORDER BY position)))
  )) FROM playlists p))
)
