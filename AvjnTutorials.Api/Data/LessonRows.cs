namespace AvjnTutorials.Api.Data
{
    /*
    One class for each table that holds what a lesson shows. Quizzes use the question, option and source ones too.
    database/content/ defines the tables. This first one is content.Subsection: the teaching text and one exercise.
    Its title and parent are in content.Node, under the same NodeId.
    */
    public class SubsectionRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public required string Explanation { get; set; }

        public bool IsBasic { get; set; }

        public required string ExercisePrompt { get; set; }

        public required string StarterCode { get; set; }
    }

    // A code example on a page; a subsection can have several.
    public class CodeExampleRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Title { get; set; }

        public required string Language { get; set; }

        public required string Code { get; set; }

        public string? ExpectedOutput { get; set; }

        // Null when the JSON file doesn't say, and then the answer leaves it out too.
        public bool? IsRunnable { get; set; }
    }

    // A common mistake listed on a page.
    public class PitfallRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    // A hint for the page's exercise.
    public class ExerciseHintRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }
    }

    // A type a subsection lists under "Type definitions".
    public class SubsectionTypeRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public int Position { get; set; }

        // "Namespace.Type": the content.TypeDefinition row that holds the type's name, namespace and language.
        public required string TypeKey { get; set; }

        // Only when this page shows its own code for the type; otherwise TypeDefinition.Code is shown.
        public string? Code { get; set; }
    }

    /*
    A row of content.QuizQuestion: part of a quiz, or one of a subsection's own questions.
    So exactly one of QuizId and SubsectionNodeId is filled in.
    */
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

    // One answer to choose from. IsCorrect marks the right one, or ones.
    public class QuizOptionRow
    {
        public required string TutorialKey { get; set; }

        public required string QuestionId { get; set; }

        public int Position { get; set; }

        public required string Text { get; set; }

        public bool IsCorrect { get; set; }
    }

    // A cited page, stored once however many places cite it.
    public class SourceRow
    {
        public int SourceId { get; set; }

        public required string Url { get; set; }

        public required string Name { get; set; }

        public required string License { get; set; }
    }

    // One citation. NodeId and UsedIn say where: a subsection's lesson page, or a module's quiz or interview file.
    public class SourceUseRow
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public required string UsedIn { get; set; }

        public int Position { get; set; }

        public int SourceId { get; set; }

        /*
        EF's navigation to the cited page, matched on SourceId. The "null!" only quiets the compiler:
        the value is there when a query includes it.
        */
        public SourceRow Source { get; set; } = null!;
    }
}
