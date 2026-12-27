namespace AvjnTutorials.Api.Data
{
    // One class for each table that holds what a lesson shows. Quizzes use the question, option and source ones too. database/content/ defines the tables.

    /// <summary>A row of content.Subsection: the teaching text and the one exercise.</summary>
    public class SubsectionRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public required string Explanation { get; set; }

        public bool IsBasic { get; set; }

        public required string ExercisePrompt { get; set; }

        public required string StarterCode { get; set; }
    }

    public class CodeExampleRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Title { get; set; }

        public required string Language { get; set; }

        public required string Code { get; set; }

        public string? ExpectedOutput { get; set; }

        public bool? IsRunnable { get; set; }
    }

    public class PitfallRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    public class ExerciseHintRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    /// <summary>A type a subsection lists under "Type definitions".</summary>
    public class SubsectionTypeRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string TypeName { get; set; }

        public string? Namespace { get; set; }

        public required string Language { get; set; }

        public string? Code { get; set; }
    }

    /// <summary>A row of content.QuizQuestion: part of a quiz, or one of a subsection's own questions.</summary>
    public class QuizQuestionRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public string? QuizId { get; set; }

        public string? SubsectionNodeId { get; set; }

        public int Position { get; set; }

        public required string Kind { get; set; }

        public required string Prompt { get; set; }

        public string? Code { get; set; }

        public string? Language { get; set; }

        public string? Explanation { get; set; }
    }

    public class QuizOptionRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }

        public bool IsCorrect { get; set; }
    }

    public class SourceRow
    {
        public int SourceId { get; set; }

        public required string Url { get; set; }

        public required string Name { get; set; }

        public required string License { get; set; }
    }

    public class SourceUseRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public required string UsedIn { get; set; }

        public int Position { get; set; }

        public int SourceId { get; set; }

        public SourceRow Source { get; set; } = null!;
    }
}
