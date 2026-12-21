PRAGMA foreign_keys = ON;

CREATE TABLE themes (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  style_json TEXT NOT NULL CHECK(json_valid(style_json))
);

CREATE TABLE songs (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT,
  category TEXT,
  lyrics TEXT NOT NULL,
  theme_id INTEGER REFERENCES themes ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX songs_title ON songs(title COLLATE NOCASE);

CREATE TABLE bible_verses (
  translation TEXT NOT NULL,
  book INTEGER NOT NULL CHECK(book > 0),
  chapter INTEGER NOT NULL CHECK(chapter > 0),
  verse INTEGER NOT NULL CHECK(verse > 0),
  text TEXT NOT NULL,
  PRIMARY KEY (translation,book,chapter,verse)
);

CREATE TABLE playlists (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  is_template INTEGER NOT NULL DEFAULT 0 CHECK(is_template IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE playlist_items (
  id INTEGER PRIMARY KEY,
  playlist_id INTEGER NOT NULL REFERENCES playlists ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK(position >= 0),
  type TEXT NOT NULL CHECK(type IN
    ('song','bible','image','video','audio','youtube','announcement','countdown','notice')),
  song_id INTEGER REFERENCES songs ON DELETE RESTRICT,
  theme_id INTEGER REFERENCES themes ON DELETE SET NULL,
  source TEXT,
  duration_ms INTEGER CHECK(duration_ms >= 0),
  start_ms INTEGER NOT NULL DEFAULT 0 CHECK(start_ms >= 0),
  end_ms INTEGER CHECK(end_ms > start_ms),
  options_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(options_json)),
  CHECK((type='song') = (song_id IS NOT NULL)),
  CHECK(type NOT IN ('youtube','image','video','audio') OR coalesce(length(trim(source)),0)>0),
  UNIQUE(playlist_id,position)
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY NOT NULL,
  value_json TEXT NOT NULL CHECK(json_valid(value_json))
);
