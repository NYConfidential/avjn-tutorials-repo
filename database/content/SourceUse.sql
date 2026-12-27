-- Where a page is cited: a subsection, or a module's quiz or interview file.
CREATE TABLE [content].[SourceUse]
(
    TutorialKey varchar(20) NOT NULL,
    NodeId      varchar(30) NOT NULL,
    UsedIn      varchar(10) NOT NULL,
    Position    int         NOT NULL,
    SourceId    int         NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0) NOT NULL CONSTRAINT DF_SourceUse_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7) GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_SourceUse_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7) GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_SourceUse_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_SourceUse PRIMARY KEY (TutorialKey, NodeId, UsedIn, Position),
    CONSTRAINT FK_SourceUse_Node FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Node] (TutorialKey, NodeId),
    CONSTRAINT FK_SourceUse_Source FOREIGN KEY (SourceId) REFERENCES [content].[Source] (SourceId),
    CONSTRAINT CK_SourceUse_UsedIn CHECK (UsedIn IN ('lesson', 'quizzes', 'interview'))
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[SourceUse_HIST]));
