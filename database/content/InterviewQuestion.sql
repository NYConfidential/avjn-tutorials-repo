CREATE TABLE [content].[InterviewQuestion]
(
    TutorialKey    varchar(20)   NOT NULL,
    QuestionId     varchar(40)   NOT NULL,
    ModuleNodeId   varchar(30)   NOT NULL,
    TopicNodeId    varchar(30)   NULL,
    Position       int           NOT NULL,
    Question       nvarchar(max) NOT NULL,
    Answer         nvarchar(max) NOT NULL,
    -- The optional code example; all NULL when there is none.
    CodeTitle      nvarchar(200) NULL,
    CodeLanguage   varchar(20)   NULL,
    Code           nvarchar(max) NULL,
    ExpectedOutput nvarchar(max) NULL,
    IsRunnable     bit           NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt      datetime2(0)  NOT NULL CONSTRAINT DF_InterviewQuestion_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt      datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_InterviewQuestion_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo        datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_InterviewQuestion_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_InterviewQuestion PRIMARY KEY (TutorialKey, QuestionId),
    CONSTRAINT FK_InterviewQuestion_Module FOREIGN KEY (TutorialKey, ModuleNodeId) REFERENCES [content].[Module] (TutorialKey, NodeId),
    CONSTRAINT FK_InterviewQuestion_Topic FOREIGN KEY (TutorialKey, TopicNodeId) REFERENCES [content].[Node] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[InterviewQuestion_HIST]));
