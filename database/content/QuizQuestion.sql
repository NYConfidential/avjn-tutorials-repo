-- A question belongs to a quiz, or is one of a subsection's own quick questions.
CREATE TABLE [content].[QuizQuestion]
(
    TutorialKey      varchar(20)   NOT NULL,
    QuestionId       varchar(40)   NOT NULL,
    QuizId           varchar(40)   NULL,
    SubsectionNodeId varchar(30)   NULL,
    Position         int           NOT NULL,
    Kind             varchar(10)   NOT NULL,
    Prompt           nvarchar(max) NOT NULL,
    Code             nvarchar(max) NULL,
    Language         varchar(20)   NULL,
    Explanation      nvarchar(max) NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt        datetime2(0)  NOT NULL CONSTRAINT DF_QuizQuestion_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt        datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_QuizQuestion_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo          datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_QuizQuestion_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_QuizQuestion PRIMARY KEY (TutorialKey, QuestionId),
    CONSTRAINT FK_QuizQuestion_Quiz FOREIGN KEY (TutorialKey, QuizId) REFERENCES [content].[Quiz] (TutorialKey, QuizId),
    CONSTRAINT FK_QuizQuestion_Subsection FOREIGN KEY (TutorialKey, SubsectionNodeId) REFERENCES [content].[Subsection] (TutorialKey, NodeId),
    CONSTRAINT CK_QuizQuestion_Owner CHECK ((QuizId IS NULL AND SubsectionNodeId IS NOT NULL) OR (QuizId IS NOT NULL AND SubsectionNodeId IS NULL)),
    CONSTRAINT CK_QuizQuestion_Kind CHECK (Kind IN ('single', 'multiple', 'trueFalse', 'output', 'bug'))
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[QuizQuestion_HIST]));
