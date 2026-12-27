-- The places a question tests; the first is its label on the page.
CREATE TABLE [content].[InterviewQuestion_Link]
(
    TutorialKey varchar(20) NOT NULL,
    QuestionId  varchar(40) NOT NULL,
    Position    int         NOT NULL,
    NodeId      varchar(30) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0) NOT NULL CONSTRAINT DF_InterviewQuestion_Link_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7) GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_InterviewQuestion_Link_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7) GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_InterviewQuestion_Link_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_InterviewQuestion_Link PRIMARY KEY (TutorialKey, QuestionId, Position),
    CONSTRAINT FK_InterviewQuestion_Link_Question FOREIGN KEY (TutorialKey, QuestionId) REFERENCES [content].[InterviewQuestion] (TutorialKey, QuestionId),
    CONSTRAINT FK_InterviewQuestion_Link_Node FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Node] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[InterviewQuestion_Link_HIST]));
