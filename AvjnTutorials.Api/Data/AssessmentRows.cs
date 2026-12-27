namespace AvjnTutorials.Api.Data
{
    // One class for each table that only the quizzes and interview questions use. database/content/ defines the tables.

    public class QuizRow
    {
        public required string TutorialKey { get; set; }

        public required string QuizId { get; set; }

        public required string ModuleNodeId { get; set; }

        /// <summary>Only in a tutorial that shows each topic's quiz on the topic's page.</summary>
        public string? TopicNodeId { get; set; }

        public int Position { get; set; }

        public required string Title { get; set; }

        public required string Description { get; set; }
    }

    /// <summary>A place a quiz question tests.</summary>
    public class QuizQuestionLinkRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string NodeId { get; set; }
    }

    /// <summary>A row of content.InterviewQuestion. The Code columns are empty when there is no code example.</summary>
    public class InterviewQuestionRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public required string ModuleNodeId { get; set; }

        public string? TopicNodeId { get; set; }

        public int Position { get; set; }

        public required string Question { get; set; }

        public required string Answer { get; set; }

        public string? CodeTitle { get; set; }

        public string? CodeLanguage { get; set; }

        public string? Code { get; set; }

        public string? ExpectedOutput { get; set; }

        public bool? IsRunnable { get; set; }
    }

    public class KeyPointRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    public class FollowUpRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Question { get; set; }

        public required string Answer { get; set; }
    }

    /// <summary>A place an interview question tests.</summary>
    public class InterviewQuestionLinkRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string NodeId { get; set; }
    }
}
