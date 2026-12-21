SELECT json_object(
  'catalog',json((#catalog#)),
  'songs',json((SELECT json_group_array(json_object(
    'id',s.id,'title',s.title,'artist',coalesce(s.artist,''),'notes',s.notes,'lyrics',s.lyrics,
    'category',s.category,'theme',t.name,'updated',s.updated_at
  )) FROM songs s LEFT JOIN themes t ON s.theme_id=t.id)),
  'history',json((SELECT json_group_array(json_object(
    'id',id,'songId',song_id,'title',title,'artist',artist,'playedAt',played_at,
    'source',source,'playlist',playlist
  )) FROM song_history))
)
