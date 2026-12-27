CREATE TABLE [content].[ExerciseHint]
(
    TutorialKey varchar(20)   NOT NULL,
    NodeId      varchar(30)   NOT NULL,
    Position    int           NOT NULL,
    Text        nvarchar(max) NOT NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_ExerciseHint_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_ExerciseHint_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_ExerciseHint_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_ExerciseHint PRIMARY KEY (TutorialKey, NodeId, Position),
    CONSTRAINT FK_ExerciseHint_Subsection FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Subsection] (TutorialKey, NodeId)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[ExerciseHint_HIST]));
