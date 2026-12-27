-- What only a module has, from curriculum.json.
CREATE TABLE [content].[Module]
(
    TutorialKey   varchar(20)   NOT NULL,
    NodeId        varchar(30)   NOT NULL,
    ContentFile   nvarchar(200) NULL,
    QuizFile      nvarchar(200) NULL,
    InterviewFile nvarchar(200) NULL,
    TopicPractice bit           NOT NULL CONSTRAINT DF_Module_TopicPractice DEFAULT 0,
    OutlineOnly   bit           NOT NULL CONSTRAINT DF_Module_OutlineOnly DEFAULT 0,
    CheckedOn     date          NULL,
    -- Goes up by one when anything inside changes; ChangedAt says when (UTC).
    ContentVersion int          NOT NULL CONSTRAINT DF_Module_ContentVersion DEFAULT 1,
    ChangedAt     datetime2(0)  NOT NULL CONSTRAINT DF_Module_ChangedAt DEFAULT SYSUTCDATETIME(),
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt     datetime2(0)  NOT NULL CONSTRAINT DF_Module_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt     datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_Module_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo       datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_Module_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_Module PRIMARY KEY (TutorialKey, NodeId),
    CONSTRAINT FK_Module_Node FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Node] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[Module_HIST]));
