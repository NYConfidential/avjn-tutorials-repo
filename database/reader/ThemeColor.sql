-- A saved theme's colors, in their order along the gradient: one when solid, else two or three.
CREATE TABLE [reader].[ThemeColor]
(
    ThemeId  int     NOT NULL,
    Position tinyint NOT NULL,
    Color    char(7) NOT NULL,
    CONSTRAINT PK_ThemeColor PRIMARY KEY (ThemeId, Position),
    CONSTRAINT FK_ThemeColor_Theme FOREIGN KEY (ThemeId) REFERENCES [reader].[Theme] (ThemeId) ON DELETE CASCADE,
    CONSTRAINT CK_ThemeColor_Position CHECK (Position BETWEEN 1 AND 3),
    CONSTRAINT CK_ThemeColor_Color CHECK (Color LIKE '#[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')
);
