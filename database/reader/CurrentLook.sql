-- The colors a reader has applied, one row each, as JSON: {"theme":"system","headColor":"", ...}.
CREATE TABLE [reader].[CurrentLook]
(
    ReaderId  int           NOT NULL,
    Look      nvarchar(max) NOT NULL,
    UpdatedAt datetime2(0)  NOT NULL CONSTRAINT DF_CurrentLook_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_CurrentLook PRIMARY KEY (ReaderId),
    CONSTRAINT FK_CurrentLook_Reader FOREIGN KEY (ReaderId) REFERENCES [reader].[Reader] (ReaderId),
    CONSTRAINT CK_CurrentLook_Look CHECK (ISJSON(Look) = 1)
);
