-- Moves TypeName, Namespace and Language from content.SubsectionType to content.TypeDefinition: this adds the columns
-- there and fills them, in today's rows and in the history. A publish can't, because it writes no data and won't add a
-- required column to a table with rows. It does nothing on a new database, or once the columns are there.
IF COL_LENGTH('content.SubsectionType', 'TypeName') IS NOT NULL AND COL_LENGTH('content.TypeDefinition', 'TypeName') IS NULL
BEGIN
    SET XACT_ABORT ON;
    BEGIN TRANSACTION;

    ALTER TABLE content.TypeDefinition ADD TypeName nvarchar(200) NULL, Namespace nvarchar(200) NULL, Language varchar(20) NULL;

    -- Each of the rest is in EXEC, because the columns don't exist yet when the script is read.
    EXEC (N'
        UPDATE d SET d.TypeName = s.TypeName, d.Namespace = s.Namespace, d.Language = s.Language
        FROM content.TypeDefinition AS d
        CROSS APPLY (SELECT TOP (1) TypeName, Namespace, Language FROM content.SubsectionType
                     WHERE TutorialKey = d.TutorialKey AND TypeKey = d.TypeKey ORDER BY NodeId) AS s;

        -- A type no subsection lists goes by its key, in the language of its tutorial.
        UPDATE d SET d.TypeName = d.TypeKey, d.Language = t.CodeLanguage
        FROM content.TypeDefinition AS d
        JOIN content.Tutorial AS t ON t.TutorialKey = d.TutorialKey
        WHERE d.TypeName IS NULL;');

    -- Old versions can only be changed, and the columns made required, while history is switched off.
    ALTER TABLE content.TypeDefinition SET (SYSTEM_VERSIONING = OFF);

    EXEC (N'
        UPDATE h SET h.TypeName = d.TypeName, h.Namespace = d.Namespace, h.Language = d.Language
        FROM content.TypeDefinition_HIST AS h
        JOIN content.TypeDefinition AS d ON d.TutorialKey = h.TutorialKey AND d.TypeKey = h.TypeKey;

        UPDATE h SET h.TypeName = h.TypeKey, h.Language = t.CodeLanguage
        FROM content.TypeDefinition_HIST AS h
        JOIN content.Tutorial AS t ON t.TutorialKey = h.TutorialKey
        WHERE h.TypeName IS NULL;

        ALTER TABLE content.TypeDefinition ALTER COLUMN TypeName nvarchar(200) NOT NULL;
        ALTER TABLE content.TypeDefinition ALTER COLUMN Language varchar(20) NOT NULL;
        ALTER TABLE content.TypeDefinition_HIST ALTER COLUMN TypeName nvarchar(200) NOT NULL;
        ALTER TABLE content.TypeDefinition_HIST ALTER COLUMN Language varchar(20) NOT NULL;');

    ALTER TABLE content.TypeDefinition SET (SYSTEM_VERSIONING = ON (HISTORY_TABLE = content.TypeDefinition_HIST));

    COMMIT;
END
