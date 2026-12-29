-- The order a reader put the swatches of a color or theme group in: a row per group they rearranged.
CREATE TABLE [reader].[GroupOrder]
(
    ReaderId  int           NOT NULL,
    -- The app's name for the group, such as "Blues" or "headers light themes 2".
    GroupKey  nvarchar(80)  NOT NULL,
    -- A JSON list of the swatches, first to last.
    Items     nvarchar(max) NOT NULL,
    UpdatedAt datetime2(0)  NOT NULL CONSTRAINT DF_GroupOrder_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_GroupOrder PRIMARY KEY (ReaderId, GroupKey),
    CONSTRAINT FK_GroupOrder_Reader FOREIGN KEY (ReaderId) REFERENCES [reader].[Reader] (ReaderId),
    CONSTRAINT CK_GroupOrder_Items CHECK (ISJSON(Items) = 1)
);
