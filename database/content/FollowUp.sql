CREATE TABLE [content].[FollowUp]
(
    TutorialKey varchar(20)   NOT NULL,
    QuestionId  varchar(40)   NOT NULL,
    Position    int           NOT NULL,
    Question    nvarchar(max) NOT NULL,
    Answer      nvarchar(max) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_FollowUp_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_FollowUp_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_FollowUp_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_FollowUp PRIMARY KEY (TutorialKey, QuestionId, Position),
    CONSTRAINT FK_FollowUp_Question FOREIGN KEY (TutorialKey, QuestionId) REFERENCES [content].[InterviewQuestion] (TutorialKey, QuestionId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[FollowUp_HIST]));
