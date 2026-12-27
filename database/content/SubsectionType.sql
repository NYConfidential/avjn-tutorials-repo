-- A type a subsection lists under "Type definitions".
CREATE TABLE [content].[SubsectionType]
(
    TutorialKey varchar(20)   NOT NULL,
    NodeId      varchar(30)   NOT NULL,
    Position    int           NOT NULL,
    TypeKey     nvarchar(200) COLLATE Latin1_General_100_CS_AS NOT NULL,
    TypeName    nvarchar(200) NOT NULL,
    Namespace   nvarchar(200) NULL,
    Language    varchar(20)   NOT NULL,
    -- Only where the subsection has its own code; otherwise TypeDefinition.Code is shown.
    Code        nvarchar(max) NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_SubsectionType_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_SubsectionType_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_SubsectionType_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_SubsectionType PRIMARY KEY (TutorialKey, NodeId, Position),
    CONSTRAINT FK_SubsectionType_Subsection FOREIGN KEY (TutorialKey, NodeId) REFERENCES [content].[Subsection] (TutorialKey, NodeId),
    CONSTRAINT FK_SubsectionType_TypeDefinition FOREIGN KEY (TutorialKey, TypeKey) REFERENCES [content].[TypeDefinition] (TutorialKey, TypeKey)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[SubsectionType_HIST]));
