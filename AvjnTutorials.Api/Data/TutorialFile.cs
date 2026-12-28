namespace AvjnTutorials.Api.Data
{
    // A row of the content.TutorialFile table: one of the JSON files a tutorial was last synced from.
    public class TutorialFile
    {
        public required string TutorialKey { get; set; }

        public required string FilePath { get; set; }

        // A SHA-256 of the file.
        public required string ContentHash { get; set; }
    }
}
