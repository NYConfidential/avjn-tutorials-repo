-- The teaching content of a subsection, with its one exercise.
CREATE TABLE [content].[Subsection]
(
    TutorialKey    varchar(20)   NOT NULL,
    NodeId         varchar(30)   NOT NULL,
    Explanation    nvarchar(max) NOT NULL,
    IsBasic        bit           NOT NULL CONSTRAINT DF_Subsection_IsBasic DEFAULT 0,
    ExercisePrompt nvarchar(max) NOT NULL,
    StarterCode    nvarchar(max) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt      datetime2(0)  NOT NULL CONSTRAINT DF_Subsection_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt      datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_Subsection_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo        datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_Subsection_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_Subsection PRIMARY KEY (TutorialKey, NodeId),
    CONSTRAINT FK_Subsection_Node FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Node] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[Subsection_HIST]));
