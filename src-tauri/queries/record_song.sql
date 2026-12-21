INSERT INTO song_history(song_id,title,artist,played_at,source,playlist)
SELECT entry->>'songId', entry->>'title', entry->>'artist', entry->>'playedAt',
       entry->>'source', entry->>'playlist'
FROM (SELECT ? AS entry);
