-- One tutorial, from src/app/tutorials.json and the top of its curriculum.json.
CREATE TABLE [content].[Tutorial]
(
    TutorialKey       varchar(20)    NOT NULL,
    SortOrder         int            NOT NULL,
    Title             nvarchar(200)  NOT NULL,
    Description       nvarchar(1000) NOT NULL,
    CodeLanguage      varchar(20)    NOT NULL,
    TopicPractice     bit            NOT NULL CONSTRAINT DF_Tutorial_TopicPractice DEFAULT 0,
    CurriculumVersion int            NOT NULL,
    CurriculumTitle   nvarchar(200)  NOT NULL,
    PromptAudience    nvarchar(1000) NOT NULL,
    PromptSubject     nvarchar(200)  NOT NULL,
    PromptStack       nvarchar(200)  NOT NULL,
    PromptCosts       nvarchar(500)  NOT NULL,
    -- Goes up by one when anything inside changes; ChangedAt says when (UTC).
    ContentVersion    int            NOT NULL CONSTRAINT DF_Tutorial_ContentVersion DEFAULT 1,
    ChangedAt         datetime2(0)   NOT NULL CONSTRAINT DF_Tutorial_ChangedAt DEFAULT SYSUTCDATETIME(),
    -- A SHA-256 of the JSON files the tutorial was last synced from; NULL until then. database/sync/Sync.cs writes it.
    ContentHash       char(64)       NULL,
    -- The same files one by one, as JSON: each path with its SHA-256, to name what differs.
    ContentFiles      nvarchar(max)  NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt         datetime2(0)   NOT NULL CONSTRAINT DF_Tutorial_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt         datetime2(7)   GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_Tutorial_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo           datetime2(7)   GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_Tutorial_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_Tutorial PRIMARY KEY (TutorialKey)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[Tutorial_HIST]));
