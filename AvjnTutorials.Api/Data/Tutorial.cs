namespace AvjnTutorials.Api.Data
{
    // A row of the content.Tutorial table, only the columns the API uses.
    public class Tutorial
    {
        public required string TutorialKey { get; set; }

        public int SortOrder { get; set; }

        public required string Title { get; set; }

        public required string Description { get; set; }

        // These two come from the top of the tutorial's curriculum.json.
        public int CurriculumVersion { get; set; }

        public required string CurriculumTitle { get; set; }

        // A hash of the JSON files the tutorial was last synced from; null until then.
        public string? ContentHash { get; set; }

        // Each of those files with its hash, as JSON; null until then.
        public string? ContentFiles { get; set; }
    }
}
