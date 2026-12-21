ALTER TABLE songs ADD COLUMN notes TEXT NOT NULL DEFAULT '';

INSERT INTO songs(title,artist,lyrics)
SELECT 'Tua luz','Letra de demonstração','[Verso 1]
Neste lugar nos reunimos
Para cantar em uma só voz

[Refrão]
Tua luz nos guia
Teu amor nos faz caminhar

[Verso 2]
Em cada passo da jornada
Tua presença nos dá paz

[Refrão]
Tua luz nos guia
Teu amor nos faz caminhar

[Ponte]
De coração aberto
Cantamos juntos outra vez

[Final]
Tua luz nos guia
Hoje e para sempre'
WHERE NOT EXISTS (SELECT 1 FROM songs);
