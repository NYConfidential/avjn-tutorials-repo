-- The fingerprint of each JSON file a tutorial was last synced from, to name what differs from the files.
-- database/sync/Sync.cs writes it. FilePath is relative to avjn-tutorials and case-sensitive, as paths are on the site.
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
