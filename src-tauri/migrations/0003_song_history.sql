CREATE TABLE song_history (
  id INTEGER PRIMARY KEY,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  played_at TEXT NOT NULL,
  source TEXT NOT NULL CHECK(source IN ('library','playlist','remote')),
  playlist TEXT NOT NULL DEFAULT ''
);
CREATE INDEX song_history_time ON song_history(played_at DESC, id DESC);
