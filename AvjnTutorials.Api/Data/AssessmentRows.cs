namespace AvjnTutorials.Api.Data
{
    /*
    One class for each table that only the quizzes and interview questions use. database/content/ defines the tables.
    The "required" keyword is for the compiler's null checks; EF fills the properties from the row.
    */
    public class QuizRow
    {
        public required string TutorialKey { get; set; }

        public required string QuizId { get; set; }

        public required string ModuleNodeId { get; set; }

        // Only in a tutorial that shows each topic's quiz on the topic's page.
        public string? TopicNodeId { get; set; }

        public int Position { get; set; }

        public required string Title { get; set; }

        public required string Description { get; set; }
    }

    // A place a quiz question tests.
    public class QuizQuestionLinkRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string NodeId { get; set; }
    }

    // A row of content.InterviewQuestion. The Code columns are empty when there is no code example.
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

    // One point a good answer to an interview question makes.
    public class KeyPointRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    // A question an interviewer might ask next, with its answer.
    public class FollowUpRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Question { get; set; }

        public required string Answer { get; set; }
    }

    // A place an interview question tests.
    public class InterviewQuestionLinkRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string NodeId { get; set; }
    }
}
