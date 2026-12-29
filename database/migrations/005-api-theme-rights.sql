-- The API saves the owner's themes, so its user needs rights on those tables: see ThemesController.cs. A publish can't
-- give them, as that user exists only in Azure. Where there is no such user, such as on a PC, this does nothing.
IF DATABASE_PRINCIPAL_ID(N'avjn-tutorials-api') IS NOT NULL AND OBJECT_ID(N'reader.GroupOrder') IS NOT NULL
BEGIN
    GRANT SELECT, INSERT ON [reader].[Reader] TO [avjn-tutorials-api];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [reader].[Theme] TO [avjn-tutorials-api];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [reader].[ThemeColor] TO [avjn-tutorials-api];
    GRANT SELECT, INSERT, UPDATE ON [reader].[CurrentLook] TO [avjn-tutorials-api];
    GRANT SELECT, INSERT, UPDATE, DELETE ON [reader].[GroupOrder] TO [avjn-tutorials-api];
END;
