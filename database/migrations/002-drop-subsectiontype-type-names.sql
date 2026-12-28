-- content.TypeDefinition now holds each type's name, namespace and language, so content.SubsectionType drops its
-- copies. A publish can't, because it won't drop a column from a table with rows. The history table loses them too.
IF COL_LENGTH('content.SubsectionType', 'TypeName') IS NOT NULL AND COL_LENGTH('content.TypeDefinition', 'TypeName') IS NOT NULL
BEGIN
    ALTER TABLE content.SubsectionType DROP COLUMN TypeName, Namespace, Language;
END
