CREATE TABLE [content].[QuizOption]
(
    TutorialKey varchar(20)   NOT NULL,
    QuestionId  varchar(40)   NOT NULL,
    Position    int           NOT NULL,
    Text        nvarchar(max) NOT NULL,
    IsCorrect   bit           NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_QuizOption_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_QuizOption_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_QuizOption_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_QuizOption PRIMARY KEY (TutorialKey, QuestionId, Position),
    CONSTRAINT FK_QuizOption_Question FOREIGN KEY (TutorialKey, QuestionId) REFERENCES [content].[QuizQuestion] (TutorialKey, QuestionId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[QuizOption_HIST]));
