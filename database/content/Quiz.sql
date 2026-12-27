CREATE TABLE [content].[Quiz]
(
    TutorialKey  varchar(20)    NOT NULL,
    QuizId       varchar(40)    NOT NULL,
    ModuleNodeId varchar(30)    NOT NULL,
    TopicNodeId  varchar(30)    NULL,
    Position     int            NOT NULL,
    Title        nvarchar(200)  NOT NULL,
    Description  nvarchar(1000) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt    datetime2(0)   NOT NULL CONSTRAINT DF_Quiz_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt    datetime2(7)   GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_Quiz_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo      datetime2(7)   GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_Quiz_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_Quiz PRIMARY KEY (TutorialKey, QuizId),
    CONSTRAINT FK_Quiz_Module FOREIGN KEY (TutorialKey, ModuleNodeId) REFERENCES [content].[Module] (TutorialKey, NodeId),
    CONSTRAINT FK_Quiz_Topic FOREIGN KEY (TutorialKey, TopicNodeId) REFERENCES [content].[Node] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[Quiz_HIST]));
