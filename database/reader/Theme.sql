-- A theme a reader saved under a name of their own. Its colors are in reader.ThemeColor.
CREATE TABLE [reader].[Theme]
(
    ThemeId     int          IDENTITY(1, 1) NOT NULL,
    ReaderId    int          NOT NULL,
    Name        nvarchar(30) NOT NULL,
    -- NULL: the theme suits both.
    Scheme      varchar(5)   NULL,
    Part        varchar(10)  NOT NULL CONSTRAINT DF_Theme_Part DEFAULT 'headers',
    Kind        varchar(6)   NOT NULL,
    Angle       smallint     NOT NULL,
    -- Where a radial gradient starts, and its size; other kinds don't use them.
    RadialStart varchar(6)   NOT NULL CONSTRAINT DF_Theme_RadialStart DEFAULT 'left',
    RadialSize  tinyint      NOT NULL CONSTRAINT DF_Theme_RadialSize DEFAULT 50,
    -- The last three are for headings; a background doesn't use them. Saturation is the slider the app calls Strength.
    Strength    tinyint      NOT NULL CONSTRAINT DF_Theme_Strength DEFAULT 55,
    Fade        tinyint      NOT NULL CONSTRAINT DF_Theme_Fade DEFAULT 70,
    Saturation  tinyint      NOT NULL CONSTRAINT DF_Theme_Saturation DEFAULT 50,
    SortOrder   int          NOT NULL CONSTRAINT DF_Theme_SortOrder DEFAULT 0,
    UpdatedAt   datetime2(0) NOT NULL CONSTRAINT DF_Theme_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Theme PRIMARY KEY (ThemeId),
    CONSTRAINT UQ_Theme_Name UNIQUE (ReaderId, Name),
    CONSTRAINT FK_Theme_Reader FOREIGN KEY (ReaderId) REFERENCES [reader].[Reader] (ReaderId),
    CONSTRAINT CK_Theme_Scheme CHECK (Scheme IN ('light', 'dark')),
    CONSTRAINT CK_Theme_Part CHECK (Part IN ('headers', 'background')),
    CONSTRAINT CK_Theme_Kind CHECK (Kind IN ('solid', 'linear', 'radial')),
    CONSTRAINT CK_Theme_Angle CHECK (Angle BETWEEN 0 AND 360),
    CONSTRAINT CK_Theme_RadialStart CHECK (RadialStart IN ('left', 'middle', 'right')),
    CONSTRAINT CK_Theme_RadialSize CHECK (RadialSize BETWEEN 10 AND 90),
    CONSTRAINT CK_Theme_Amounts CHECK (Strength <= 100 AND Fade <= 100 AND Saturation <= 100)
);
