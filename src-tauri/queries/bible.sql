DELETE FROM bible_verses WHERE translation=json_extract(?1,'$.name');
INSERT INTO bible_verses(translation,book,chapter,verse,text)
SELECT json_extract(?1,'$.name'),value->>'book',value->>'chapter',value->>'verse',value->>'text'
FROM json_each(?1,'$.verses');
