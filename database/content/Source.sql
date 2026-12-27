-- A cited page. The same address is cited under different names, so all three columns make it unique.
CREATE TABLE [content].[Source]
(
    SourceId int           IDENTITY(1, 1) NOT NULL,
    Url      nvarchar(400) COLLATE Latin1_General_100_CS_AS NOT NULL,
    Name     nvarchar(200) COLLATE Latin1_General_100_CS_AS NOT NULL,
    License  nvarchar(100) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt datetime2(0)  NOT NULL CONSTRAINT DF_Source_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_Source_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo   datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_Source_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_Source PRIMARY KEY (SourceId),
    CONSTRAINT UQ_Source UNIQUE (Url, Name, License)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[Source_HIST]));
