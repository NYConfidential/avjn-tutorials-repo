-- content.TutorialFile now holds the file fingerprints, so content.Tutorial drops its ContentFiles column. A publish
-- can't, because it won't drop a column from a table with rows. The history table loses it too.
IF COL_LENGTH('content.Tutorial', 'ContentFiles') IS NOT NULL AND OBJECT_ID('content.TutorialFile') IS NOT NULL
BEGIN
    ALTER TABLE content.Tutorial DROP COLUMN ContentFiles;
END
