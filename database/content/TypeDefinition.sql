-- A type, once per tutorial: its declaration (types.json) and what it is for (descriptions.json).
-- TypeKey is "Namespace.Type". It is case-sensitive, as type names are.
CREATE TABLE [content].[TypeDefinition]
(
    TutorialKey varchar(20)   NOT NULL,
    TypeKey     nvarchar(200) COLLATE Latin1_General_100_CS_AS NOT NULL,
    -- NULL for what the compiler generates; SubsectionType then holds the code.
    Code        nvarchar(max) NULL,
    Description nvarchar(max) NULL,
    -- When the row first appeared, and when it last changed (UTC). Old versions move to the history table by themselves.
    CreatedAt   datetime2(0)  NOT NULL CONSTRAINT DF_TypeDefinition_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt   datetime2(7)  GENERATED ALWAYS AS ROW START HIDDEN NOT NULL
        CONSTRAINT DF_TypeDefinition_UpdatedAt DEFAULT SYSUTCDATETIME(),
    ValidTo     datetime2(7)  GENERATED ALWAYS AS ROW END HIDDEN NOT NULL
        CONSTRAINT DF_TypeDefinition_ValidTo DEFAULT CONVERT(datetime2(7), '9999-12-31 23:59:59.9999999'),
    -- The type's name, namespace and language. They come last, where database/migrations adds them.
    TypeName    nvarchar(200) NOT NULL,
    Namespace   nvarchar(200) NULL,
    Language    varchar(20)   NOT NULL,
    PERIOD FOR SYSTEM_TIME (UpdatedAt, ValidTo),
    CONSTRAINT PK_TypeDefinition PRIMARY KEY (TutorialKey, TypeKey),
    CONSTRAINT FK_TypeDefinition_Tutorial FOREIGN KEY (TutorialKey) REFERENCES [content].[Tutorial] (TutorialKey)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = [content].[TypeDefinition_HIST]));
