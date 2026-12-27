CREATE TABLE [content].[CodeExample]
(
    TutorialKey    varchar(20)   NOT NULL,
    NodeId         varchar(30)   NOT NULL,
    Position       int           NOT NULL,
    Title          nvarchar(200) NOT NULL,
    Language       varchar(20)   NOT NULL,
    Code           nvarchar(max) NOT NULL,
    ExpectedOutput nvarchar(max) NULL,
    -- NULL when the file doesn't say.
    IsRunnable     bit           NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt      datetime2(0)  NOT NULL CONSTRAINT DF_CodeExample_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt      datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_CodeExample_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo        datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_CodeExample_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_CodeExample PRIMARY KEY (TutorialKey, NodeId, Position),
    CONSTRAINT FK_CodeExample_Subsection FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Subsection] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[CodeExample_HIST]));
