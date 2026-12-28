-- Copies the file fingerprints from the JSON text in content.Tutorial.ContentFiles to content.TutorialFile, one row
-- per file. A publish can't, because it writes no data. So this creates the table, as database/content/TutorialFile.sql
-- declares it, and fills it. It does nothing on a new database, or once ContentFiles is gone.
IF COL_LENGTH('content.Tutorial', 'ContentFiles') IS NOT NULL
BEGIN
    SET XACT_ABORT ON;
    BEGIN TRANSACTION;

    IF OBJECT_ID('content.TutorialFile') IS NULL
    BEGIN
        CREATE TABLE [content].[TutorialFile]
        (
            TutorialKey varchar(20)   NOT NULL,
            FilePath    nvarchar(260) COLLATE Latin1_General_100_CS_AS NOT NULL,
            -- A SHA-256 of the file.
            ContentHash char(64)      NOT NULL,
            -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
            CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_TutorialFile_CreatedAt DEFAULT SYSUTCDATETIME(),
            UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
                CONSTRAINT DF_TutorialFile_UpdatedAt DEFAULT SYSUTCDATETIME(),
            ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
                CONSTRAINT DF_TutorialFile_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
            PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
            CONSTRAINT PK_TutorialFile PRIMARY KEY (TutorialKey, FilePath),
            CONSTRAINT FK_TutorialFile_Tutorial FOREIGN KEY (TutorialKey) REFERENCES [content].[Tutorial] (TutorialKey)
        )
        WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[TutorialFile_HIST]));
    END

    -- In EXEC, because ContentFiles is no longer there once a later script has dropped it.
    EXEC (N'
        INSERT INTO content.TutorialFile (TutorialKey, FilePath, ContentHash)
        SELECT t.TutorialKey, j.[key], j.[value]
        FROM content.Tutorial AS t
        CROSS APPLY OPENJSON(t.ContentFiles) AS j
        WHERE NOT EXISTS (SELECT * FROM content.TutorialFile AS f WHERE f.TutorialKey = t.TutorialKey);');

    COMMIT;
END
