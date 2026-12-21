SELECT json_group_array(json_object(
  'id',id,'songId',song_id,'title',title,'artist',artist,'playedAt',played_at,
  'source',source,'playlist',playlist
)) AS entries
FROM (
  SELECT * FROM song_history
  WHERE played_at >= ? AND played_at < ?
  ORDER BY played_at DESC, id DESC
);
